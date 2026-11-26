import { SimplexNoise, hash2D, mulberry32 } from './noise.js';
import { BLOCK } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y, SEA_LEVEL, blockIndex } from './constants.js';

/**
 * Générateur déterministe (cahier des charges §3) : même seed = même monde, bloc pour bloc.
 * Étapes : relief (continentalité, érosion, crêtes) -> biomes (température, humidité)
 * -> remplissage pierre/ardoisombre/roche-mère -> grottes (fromage + spaghetti) -> minerais -> arbres.
 * Ne dépend pas du navigateur : utilisable dans un Worker et dans les tests Node.
 */

// Spline continentalité -> hauteur de base.
const CONTINENT_SPLINE = [
  [-1.0, 22], [-0.45, 30], [-0.2, 48], [-0.06, 58], [0.0, 64], [0.12, 69], [0.35, 82], [1.0, 105],
];

function spline(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    if (x <= x1) {
      const [x0, y0] = points[i - 1];
      const t = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return points[points.length - 1][1];
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// Minerais (§3.4) : plage Y, pic, tentatives par chunk, taille de veine.
const ORES = [
  { id: BLOCK.MINERAI_CHARBON, deep: BLOCK.MINERAI_CHARBON_ARDOISOMBRE, min: 0, max: 320, peak: 96, tries: 20, size: 10 },
  { id: BLOCK.MINERAI_FER, deep: BLOCK.MINERAI_FER_ARDOISOMBRE, min: -64, max: 72, peak: 16, tries: 10, size: 7 },
  { id: BLOCK.MINERAI_FER, deep: BLOCK.MINERAI_FER_ARDOISOMBRE, min: 80, max: 320, peak: 232, tries: 8, size: 7 },
  { id: BLOCK.MINERAI_OR, deep: BLOCK.MINERAI_OR_ARDOISOMBRE, min: -64, max: 32, peak: -16, tries: 4, size: 6 },
  { id: BLOCK.MINERAI_DIAMANT, deep: BLOCK.MINERAI_DIAMANT_ARDOISOMBRE, min: -64, max: 16, peak: -59, tries: 4, size: 5, airExposed: 0.5 },
];

// Poches de roches décoratives dans la pierre.
const ROCK_BLOBS = [
  { id: BLOCK.GRANITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.DIORITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.ANDESITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.GRAVIER, min: -40, max: 100, tries: 2, radius: 2.4 },
  { id: BLOCK.TERRE, min: 0, max: 100, tries: 2, radius: 2.4 },
];

const CAVE_STEP_XZ = 4;
const CAVE_STEP_Y = 8;
const GX = S / CAVE_STEP_XZ + 1;          // 5
const GY = H / CAVE_STEP_Y + 1;           // 49

export class TerrainGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    const s = this.seed;
    this.continent = new SimplexNoise(s + 1);
    this.erosion = new SimplexNoise(s + 2);
    this.ridges = new SimplexNoise(s + 3);
    this.hills = new SimplexNoise(s + 4);
    this.temperature = new SimplexNoise(s + 5);
    this.humidity = new SimplexNoise(s + 6);
    this.cheese = new SimplexNoise(s + 7);
    this.spagA = new SimplexNoise(s + 8);
    this.spagB = new SimplexNoise(s + 9);
    this.surface = new SimplexNoise(s + 10);
  }

  /** Hauteur du sol (dernier bloc plein) en (x, z) monde. */
  getHeight(x, z) {
    const c = this.continent.fbm2D(x * 0.0016, z * 0.0016, 4) * 1.4 + 0.1;
    const e = (this.erosion.fbm2D(x * 0.0022 + 300, z * 0.0022, 3) + 1) / 2; // 0 escarpé .. 1 plat
    const base = spline(CONTINENT_SPLINE, c);
    const hills = this.hills.fbm2D(x * 0.011, z * 0.011, 4) * (4 + 9 * (1 - e)) * smooth(-0.1, 0.05, c);
    const r = this.ridges.fbm2D(x * 0.0045, z * 0.0045, 4);
    const ridged = (1 - Math.abs(r)) ** 2;
    const mountain = ridged * 150 * smooth(0.0, 0.35, c) * smooth(0.65, 0.2, e);
    const h = base + hills + mountain;
    return Math.max(MIN_Y + 8, Math.min(MAX_Y - 24, Math.floor(h)));
  }

  getBiome(x, z, height = this.getHeight(x, z)) {
    if (height < SEA_LEVEL - 3) return 'ocean';
    if (height <= SEA_LEVEL + 1) return 'plage';
    if (height > SEA_LEVEL + 70) return 'montagnes';
    const t = this.temperature.fbm2D(x * 0.0016 + 100, z * 0.0016, 2) * 1.3 - (height - SEA_LEVEL) / 400;
    const hu = this.humidity.fbm2D(x * 0.0016 - 100, z * 0.0016, 2);
    if (t < -0.33) return 'plaines_enneigees';
    if (t > 0.22 && hu < 0.05) return 'desert';
    if (hu > 0.12) return 'foret';
    return 'plaines';
  }

  /** Remplit `data` (Uint8Array CHUNK_SIZE² × CHUNK_HEIGHT) pour le chunk (cx, cz). */
  fillChunk(cx, cz, data) {
    const ox = cx * S;
    const oz = cz * S;
    const heights = new Int16Array(S * S);
    const biomes = new Array(S * S);
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const h = this.getHeight(ox + lx, oz + lz);
        heights[lx * S + lz] = h;
        biomes[lx * S + lz] = this.getBiome(ox + lx, oz + lz, h);
      }
    }

    const caves = this.sampleCaveGrids(ox, oz);

    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const wx = ox + lx, wz = oz + lz;
        const height = heights[lx * S + lz];
        const biome = biomes[lx * S + lz];
        const col = (lx * S + lz) * H;
        const subDepth = 3 + Math.floor(hash2D(wx, wz, this.seed + 11) * 2);
        const underwater = height < SEA_LEVEL;
        // Les grottes ne percent pas le fond des océans (l'eau ne coule pas encore).
        const carveTop = underwater ? height - 6 : height;

        for (let y = MIN_Y; y <= Math.max(height, SEA_LEVEL); y++) {
          const i = col + (y - MIN_Y);
          let id;
          if (y > height) {
            id = BLOCK.EAU;
          } else if (y < MIN_Y + 5 && (y === MIN_Y || hash2D(wx * 31 + y, wz, this.seed) < (MIN_Y + 5 - y) / 5)) {
            id = BLOCK.ROCHE_MERE;
          } else {
            const depth = height - y;
            if (depth === 0) id = this.surfaceBlock(biome, wx, wz, height);
            // Zones enneigées : 3 blocs de neige, pour que les côtés des marches et des falaises
            // basses soient blancs eux aussi, pas seulement le dessus.
            else if (depth <= 3 && this.isSnowy(biome, height)) id = BLOCK.BLOC_NEIGE;
            else if (depth <= subDepth) id = this.subSurfaceBlock(biome, wx, wz, height);
            else if (y < 0 || (y < 8 && hash2D(wx, wz * 17 + y, this.seed + 3) < (8 - y) / 8)) id = BLOCK.ARDOISOMBRE;
            else id = BLOCK.PIERRE;

            if (y <= carveTop && this.isCave(caves, lx, y, lz, height - y)) {
              id = y < -54 ? BLOCK.LAVE : 0;
            }
          }
          data[i] = id;
        }
      }
    }

    const rng = mulberry32((this.seed ^ Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663)) >>> 0);
    this.placeRocks(data, rng);
    this.placeOres(data, rng);
    this.decorate(cx, cz, data, heights, biomes);
  }

  surfaceBlock(biome, x, z, height) {
    switch (biome) {
      case 'ocean': {
        const n = this.surface.noise2D(x * 0.05, z * 0.05);
        if (height > SEA_LEVEL - 8 && n > 0.45) return BLOCK.ARGILE;
        return n < -0.2 ? BLOCK.GRAVIER : BLOCK.SABLE;
      }
      case 'plage': return BLOCK.SABLE;
      case 'desert': return this.surface.noise2D(x * 0.02, z * 0.02) > 0.35 ? BLOCK.SABLE_ROUGE : BLOCK.SABLE;
      case 'plaines_enneigees': return BLOCK.BLOC_NEIGE;
      case 'montagnes':
        if (height > 175) return BLOCK.BLOC_NEIGE;
        if (height > 150) return BLOCK.PIERRE;
        return BLOCK.BLOC_HERBE;
      default: return BLOCK.BLOC_HERBE;
    }
  }

  isSnowy(biome, height) {
    return biome === 'plaines_enneigees' || (biome === 'montagnes' && height > 175);
  }

  subSurfaceBlock(biome, x, z, height) {
    switch (biome) {
      case 'ocean':
      case 'plage': return BLOCK.SABLE;
      case 'desert': return BLOCK.GRES;
      case 'montagnes': return height > 150 ? BLOCK.PIERRE : BLOCK.TERRE;
      default: return BLOCK.TERRE;
    }
  }

  /** Bruits de grottes échantillonnés sur une grille grossière puis interpolés (bien plus rapide). */
  sampleCaveGrids(ox, oz) {
    const n = GX * GX * GY;
    const cheese = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n);
    for (let gx = 0; gx < GX; gx++) {
      for (let gz = 0; gz < GX; gz++) {
        for (let gy = 0; gy < GY; gy++) {
          const x = ox + gx * CAVE_STEP_XZ, z = oz + gz * CAVE_STEP_XZ, y = MIN_Y + gy * CAVE_STEP_Y;
          const k = (gx * GX + gz) * GY + gy;
          cheese[k] = this.cheese.noise3D(x * 0.018, y * 0.03, z * 0.018);
          a[k] = this.spagA.noise3D(x * 0.03, y * 0.045, z * 0.03);
          b[k] = this.spagB.noise3D(x * 0.03, y * 0.045, z * 0.03);
        }
      }
    }
    return { cheese, a, b };
  }

  isCave(grids, lx, y, lz, depthBelowSurface) {
    const fx = lx / CAVE_STEP_XZ, fz = lz / CAVE_STEP_XZ, fy = (y - MIN_Y) / CAVE_STEP_Y;
    const x0 = Math.floor(fx), z0 = Math.floor(fz), y0 = Math.min(GY - 2, Math.floor(fy));
    const tx = fx - x0, tz = fz - z0, ty = fy - y0;
    const lerp3 = (g) => {
      const at = (x, z, yy) => g[(x * GX + z) * GY + yy];
      const c00 = at(x0, z0, y0) * (1 - tx) + at(x0 + 1, z0, y0) * tx;
      const c10 = at(x0, z0 + 1, y0) * (1 - tx) + at(x0 + 1, z0 + 1, y0) * tx;
      const c01 = at(x0, z0, y0 + 1) * (1 - tx) + at(x0 + 1, z0, y0 + 1) * tx;
      const c11 = at(x0, z0 + 1, y0 + 1) * (1 - tx) + at(x0 + 1, z0 + 1, y0 + 1) * tx;
      return (c00 * (1 - tz) + c10 * tz) * (1 - ty) + (c01 * (1 - tz) + c11 * tz) * ty;
    };
    // Grottes "spaghetti" : intersection de deux surfaces de bruit -> tunnels.
    const sa = lerp3(grids.a), sb = lerp3(grids.b);
    if (sa * sa + sb * sb < 0.0045) return true;
    // Grottes "fromage" : grandes cavités, seulement en profondeur.
    if (depthBelowSurface > 12 && y < 40) {
      const c = lerp3(grids.cheese);
      const threshold = 0.5 + Math.max(0, (y - 0) / 40) * 0.2;
      if (c > threshold) return true;
    }
    return false;
  }

  placeRocks(data, rng) {
    for (const r of ROCK_BLOBS) {
      for (let t = 0; t < r.tries; t++) {
        const cx = rng() * S, cz = rng() * S, cy = r.min + rng() * (r.max - r.min);
        const rad = r.radius * (0.7 + rng() * 0.6);
        this.blob(data, cx, cy, cz, rad, (old) => (old === BLOCK.PIERRE ? r.id : old));
      }
    }
  }

  placeOres(data, rng) {
    for (const ore of ORES) {
      for (let t = 0; t < ore.tries; t++) {
        const y = triangular(rng(), ore.min, ore.max, ore.peak);
        let x = Math.floor(rng() * S), z = Math.floor(rng() * S), yy = Math.round(y);
        for (let n = 0; n < ore.size; n++) {
          if (x >= 0 && x < S && z >= 0 && z < S && yy > MIN_Y && yy < MAX_Y) {
            const i = blockIndex(x, yy, z);
            const old = data[i];
            const target = old === BLOCK.PIERRE ? ore.id : old === BLOCK.ARDOISOMBRE ? ore.deep : 0;
            if (target && !(ore.airExposed && touchesAir(data, x, yy, z) && rng() < ore.airExposed)) {
              data[i] = target;
            }
          }
          // Marche aléatoire pour former une veine.
          const d = Math.floor(rng() * 6);
          if (d === 0) x++; else if (d === 1) x--; else if (d === 2) z++;
          else if (d === 3) z--; else if (d === 4) yy++; else yy--;
        }
      }
    }
  }

  blob(data, cx, cy, cz, rad, replace) {
    const r2 = rad * rad;
    for (let x = Math.max(0, Math.floor(cx - rad)); x <= Math.min(S - 1, Math.ceil(cx + rad)); x++) {
      for (let z = Math.max(0, Math.floor(cz - rad)); z <= Math.min(S - 1, Math.ceil(cz + rad)); z++) {
        for (let y = Math.max(MIN_Y + 5, Math.floor(cy - rad)); y <= Math.min(MAX_Y, Math.ceil(cy + rad)); y++) {
          const dx = x - cx, dy = (y - cy) * 1.3, dz = z - cz;
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const i = blockIndex(x, y, z);
          data[i] = replace(data[i]);
        }
      }
    }
  }

  /** Arbres : entièrement contenus dans le chunk (un arbre ne déborde pas encore sur le voisin). */
  decorate(cx, cz, data, heights, biomes) {
    const ox = cx * S, oz = cz * S;
    for (let lx = 2; lx < S - 2; lx++) {
      for (let lz = 2; lz < S - 2; lz++) {
        const i = lx * S + lz;
        const h = heights[i];
        const biome = biomes[i];
        if (h <= SEA_LEVEL || h > MAX_Y - 12) continue;
        const ground = data[blockIndex(lx, h, lz)];
        // Aucun arbre sur la neige (cahier : rien ne pousse dans les biomes enneigés).
        if (ground !== BLOCK.BLOC_HERBE) continue;
        if (data[blockIndex(lx, h + 1, lz)] !== 0) continue;
        const density = biome === 'foret' ? 0.05 : biome === 'plaines' ? 0.005
          : biome === 'montagnes' ? 0.008 : 0;
        if (hash2D(ox + lx, oz + lz, this.seed) < density) {
          if (ground === BLOCK.BLOC_HERBE) data[blockIndex(lx, h, lz)] = BLOCK.TERRE;
          this.placeTree(data, lx, h + 1, lz, hash2D(ox + lx, oz + lz, this.seed + 99));
        }
      }
    }
  }

  placeTree(data, x, y, z, r) {
    const trunk = 4 + Math.floor(r * 3);
    for (let i = 0; i < trunk; i++) data[blockIndex(x, y + i, z)] = BLOCK.BUCHE_CHENE;
    const top = y + trunk;
    for (let dy = -2; dy <= 1; dy++) {
      const radius = dy === 1 ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (Math.abs(dx) === radius && Math.abs(dz) === radius && dy !== 0) continue;
          const i = blockIndex(x + dx, top + dy, z + dz);
          if (data[i] === 0) data[i] = BLOCK.FEUILLES_CHENE;
        }
      }
    }
    data[blockIndex(x, top + 1, z)] = BLOCK.FEUILLES_CHENE;
  }
}

/** Distribution triangulaire entre min et max, de mode `peak`. */
function triangular(u, min, max, peak) {
  const f = (peak - min) / (max - min);
  return u < f ? min + Math.sqrt(u * (max - min) * (peak - min)) : max - Math.sqrt((1 - u) * (max - min) * (max - peak));
}

function touchesAir(data, x, y, z) {
  const n = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [dx, dy, dz] of n) {
    const nx = x + dx, ny = y + dy, nz = z + dz;
    if (nx < 0 || nx >= S || nz < 0 || nz >= S || ny < MIN_Y || ny > MAX_Y) continue;
    if (data[blockIndex(nx, ny, nz)] === 0) return true;
  }
  return false;
}
