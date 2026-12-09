// Générateur de la Fournaise (cahier des charges §3.6) : Y 0 à 127, sol et plafond de roche-mère,
// grandes cavernes et falaises par bruit 3D, océan de lave à Y = 31, cinq biomes, minerais (§3.4),
// pierre lumineuse sous les plafonds, chutes de lave, champignons géants et structures.
//
// Étapes de fillChunk :
//   1. relief : densité 3D calculée sur une grille grossière (4 × 4 × 4 blocs, alignée sur le monde)
//      puis interpolée ; roche-mère ; lave sous Y 31 ;
//   2. sols et plafonds selon le biome (champylium, sable et terre des âmes, basalte…), mares de
//      lave des deltas, piliers de basalte, petite végétation, feux ;
//   3. minerais (quartz et or ardents, scories anciennes), gravier, magma ;
//   4. grappes de pierre lumineuse, chutes de lave ;
//   5. structures (citadelle, vestige de bastion, ruines de portail) ;
//   6. champignons géants (tige, chapeau en bloc de verrue, lumichampis).
//
// DÉTERMINISME : tout ce qui déborde d'un chunk (structures, champignons géants, grappes de
// pierre lumineuse, piliers) est décidé par une fonction pure de la seed et d'une case de grille
// monde ; le relief « naturel » d'une position se calcule sans générer le chunk (naturalSolid).
// Chaque chunk n'écrit que ses propres colonnes et ne lit que celles-ci.
import { SimplexNoise, hash2D, mulberry32 } from './noise.js';
import { BLOCK, BLOCK_DEFS, withState } from './blocks.js';
import { CHUNK_SIZE as S, blockIndex } from './constants.js';
import { NetherStructures } from './structures/nether/index.js';

export const NETHER_FLOOR = 0;
export const NETHER_CEILING = 127;
export const LAVA_LEVEL = 31;

/** Identifiants des biomes de la Fournaise et leurs noms (écran de débogage F3). */
export const NETHER_BIOMES = ['desert_fournaise', 'vallee_ames', 'foret_carmin', 'foret_biscornue', 'deltas_basalte'];
export const NETHER_BIOME_NAMES_FR = {
  desert_fournaise: 'Désert de la Fournaise',
  vallee_ames: 'Vallée des âmes',
  foret_carmin: 'Forêt carmin',
  foret_biscornue: 'Forêt biscornue',
  deltas_basalte: 'Deltas de basalte',
};

const DESERT = 0, VALLEE = 1, CARMIN = 2, BISCORNUE = 3, DELTAS = 4;

// Position de chaque biome dans le plan des deux bruits de biome, et réglages du relief :
// open = part de vide des cavernes, floor/amp = sol moyen et relief du sol, ceil = plafond moyen.
const BIOME_POINTS = [
  { a: 0.0, b: 0.0, open: 0.1, floor: 30, amp: 12, ceil: 100 },     // désert
  { a: -0.42, b: -0.34, open: 0.22, floor: 34, amp: 5, ceil: 104 }, // vallée : larges, sol plat
  { a: 0.42, b: -0.3, open: 0.14, floor: 33, amp: 9, ceil: 101 },   // forêt carmin
  { a: 0.32, b: 0.42, open: 0.14, floor: 33, amp: 9, ceil: 101 },   // forêt biscornue
  { a: -0.38, b: 0.4, open: 0.08, floor: 35, amp: 7, ceil: 98 },    // deltas : sol bosselé
];

// Grille grossière du relief.
const GX = 4, GY = 4, NY = 128 / GY + 1; // 33 niveaux : Y 0, 4, … 128

const K = BLOCK;
const LAVA_FALL = withState(BLOCK.LAVE, { falling: true });
const AIR = 0;

/** Blocs naturels que les minerais et les poches peuvent remplacer. */
const HOST = new Uint8Array(BLOCK_DEFS.length);
HOST[K.ROCHE_ARDENTE] = 1;
/** Blocs « vides » au-dessus desquels on reconnaît un sol (air, plantes, feu). */
const OPEN = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) if (d.num === 0 || (d.solid === false && !d.liquid)) OPEN[d.num] = 1;
/** Blocs solides du terrain (pas les liquides ni les plantes). */
const SOLID = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) if (d.solid && d.fullCube) SOLID[d.num] = 1;

export class NetherGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.dimension = 'fournaise';
    this.density = new SimplexNoise(this.seed + 101);
    this.detail = new SimplexNoise(this.seed + 102);
    this.floorN = new SimplexNoise(this.seed + 103);
    this.ceilN = new SimplexNoise(this.seed + 104);
    this.biomeA = new SimplexNoise(this.seed + 105);
    this.biomeB = new SimplexNoise(this.seed + 106);
    this.patch = new SimplexNoise(this.seed + 107);
    this.grid = new Map();
    this.structures = new NetherStructures(this);
  }

  // --- Biomes ------------------------------------------------------------------------------------

  /** Coordonnées (a, b) du point (x, z) dans le plan des biomes. */
  biomeCoords(x, z) {
    // Léger gauchissement : des frontières moins rondes.
    const wx = x + this.patch.noise2D(x * 0.02, z * 0.02) * 14;
    const wz = z + this.patch.noise2D(z * 0.02 + 40, x * 0.02 - 40) * 14;
    const a = this.biomeA.fbm2D(wx / 210, wz / 210, 2);
    const b = this.biomeB.fbm2D(wx / 210, wz / 210, 2);
    return [a, b];
  }

  biomeIndex(x, z) {
    const [a, b] = this.biomeCoords(x, z);
    let best = 0, bd = Infinity;
    for (let i = 0; i < BIOME_POINTS.length; i++) {
      const p = BIOME_POINTS[i];
      const d = (a - p.a) ** 2 + (b - p.b) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  getBiome(x, z) {
    return NETHER_BIOMES[this.biomeIndex(Math.floor(x), Math.floor(z))];
  }

  getBiome3D(x, y, z) {
    return this.getBiome(x, z);
  }

  /** Réglages du relief en (x, z), mélangés entre biomes voisins (pas de marche aux frontières). */
  terrainParams(x, z) {
    const [a, b] = this.biomeCoords(x, z);
    let sw = 0, open = 0, floor = 0, amp = 0, ceil = 0;
    for (const p of BIOME_POINTS) {
      const w = Math.exp(-((a - p.a) ** 2 + (b - p.b) ** 2) / 0.02);
      sw += w; open += p.open * w; floor += p.floor * w; amp += p.amp * w; ceil += p.ceil * w;
    }
    if (sw < 1e-9) return BIOME_POINTS[0];
    return { open: open / sw, floor: floor / sw, amp: amp / sw, ceil: ceil / sw };
  }

  // --- Relief ------------------------------------------------------------------------------------

  /** Densités de la colonne de grille (gx, gz) aux 33 niveaux (> 0 = roche). Mise en cache. */
  gridColumn(gx, gz) {
    const key = gx * 100003 + gz;
    let col = this.grid.get(key);
    if (col) return col;
    if (this.grid.size > 6000) this.grid.clear();
    col = new Float32Array(NY);
    const x = gx * GX, z = gz * GX;
    const p = this.terrainParams(x, z);
    const floorY = p.floor + this.floorN.fbm2D(x / 70, z / 70, 2) * p.amp;
    const ceilY = p.ceil + this.ceilN.noise2D(x / 50, z / 50) * 9;
    for (let j = 0; j < NY; j++) {
      const y = j * GY;
      let d = this.density.noise3D(x * 0.0125, y * 0.024, z * 0.0125) * 0.68
        + this.detail.noise3D(x * 0.04, y * 0.065, z * 0.04) * 0.32 - p.open;
      if (y < floorY) d += (floorY - y) * 0.07;
      if (y > ceilY) d += (y - ceilY) * 0.06;
      col[j] = d;
    }
    this.grid.set(key, col);
    return col;
  }

  /**
   * Densités interpolées de la colonne (x, z) pour les 128 niveaux, dans `out` (Float32Array(128)).
   * Même calcul que naturalSolid : le résultat est identique bloc par bloc.
   */
  columnDensity(x, z, out) {
    const gx = Math.floor(x / GX), gz = Math.floor(z / GX);
    const fx = (x - gx * GX) / GX, fz = (z - gz * GX) / GX;
    const c00 = this.gridColumn(gx, gz), c10 = this.gridColumn(gx + 1, gz);
    const c01 = this.gridColumn(gx, gz + 1), c11 = this.gridColumn(gx + 1, gz + 1);
    let prev = bilerp(c00[0], c10[0], c01[0], c11[0], fx, fz);
    for (let j = 0; j < NY - 1; j++) {
      const next = bilerp(c00[j + 1], c10[j + 1], c01[j + 1], c11[j + 1], fx, fz);
      for (let k = 0; k < GY; k++) out[j * GY + k] = prev + (next - prev) * (k / GY);
      prev = next;
    }
    return out;
  }

  /** Roche naturelle en (x, y, z) (avant décorations et structures) ? Fonction pure. */
  naturalSolid(x, y, z) {
    if (y <= 0 || y >= NETHER_CEILING) return true;
    const gx = Math.floor(x / GX), gz = Math.floor(z / GX);
    const fx = (x - gx * GX) / GX, fz = (z - gz * GX) / GX;
    const j = Math.floor(y / GY), k = y - j * GY;
    const c00 = this.gridColumn(gx, gz), c10 = this.gridColumn(gx + 1, gz);
    const c01 = this.gridColumn(gx, gz + 1), c11 = this.gridColumn(gx + 1, gz + 1);
    const prev = bilerp(c00[j], c10[j], c01[j], c11[j], fx, fz);
    const next = bilerp(c00[j + 1], c10[j + 1], c01[j + 1], c11[j + 1], fx, fz);
    return prev + (next - prev) * (k / GY) > 0;
  }

  /**
   * Premier sol naturel de la colonne au-dessus de la lave (Y ≥ minY) avec `clear` blocs d'air
   * au-dessus : Y du bloc de sol, ou -1. Fonction pure.
   */
  floorAt(x, z, clear = 4, minY = LAVA_LEVEL + 1, maxY = 118) {
    const col = this.columnDensity(x, z, SCRATCH);
    for (let y = minY; y < maxY; y++) {
      if (!(col[y] > 0) || col[y + 1] > 0) continue;
      let ok = true;
      for (let k = 2; k <= clear && ok; k++) if (col[y + k] > 0) ok = false;
      if (ok) return y;
    }
    return -1;
  }

  /** Hauteur de référence : premier sol au-dessus de la lave, sinon le niveau de la lave. */
  getHeight(x, z) {
    const y = this.floorAt(Math.floor(x), Math.floor(z), 3);
    return y < 0 ? LAVA_LEVEL : y;
  }

  /** Structures dont l'emprise contient (x, z) : ['citadelle'], ['vestige_bastion']… */
  structuresAt(x, z) {
    return this.structures.namesAt(Math.floor(x), Math.floor(z));
  }

  // --- Chunk -------------------------------------------------------------------------------------

  fillChunk(cx, cz, data) {
    const ox = cx * S, oz = cz * S;
    const seed = this.seed;
    const biomes = new Uint8Array(S * S);
    const col = SCRATCH;
    // 1. Relief.
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = ox + lx, z = oz + lz;
        biomes[lx * S + lz] = this.biomeIndex(x, z);
        this.columnDensity(x, z, col);
        const base = blockIndex(lx, 0, lz);
        for (let y = NETHER_FLOOR; y <= NETHER_CEILING; y++) {
          let id;
          if (y === 0 || y === NETHER_CEILING
            || (y < 4 && hash2D(x * 7 + y, z, seed) < (4 - y) / 4)
            || (y > 123 && hash2D(x, z * 13 + y, seed) < (y - 123) / 4)) id = K.ROCHE_MERE;
          else if (col[y] > 0) id = K.ROCHE_ARDENTE;
          else id = y <= LAVA_LEVEL ? K.LAVE : AIR;
          data[base + y] = id;
        }
      }
    }
    const rng = mulberry32((seed ^ Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ 0x5eed) >>> 0);
    // 2. Sols, plafonds et petite végétation selon le biome.
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) this.decorateColumn(data, lx, lz, ox + lx, oz + lz, biomes[lx * S + lz]);
    }
    this.lavaPools(data, ox, oz, biomes);
    this.basaltPillars(data, ox, oz);
    // 3. Minerais, gravier, magma (cahier des charges §3.4).
    for (let t = 0; t < 14; t++) this.vein(data, rng, 10 + rng() * 107, K.MINERAI_QUARTZ_ARDENT, 9);
    for (let t = 0; t < 8; t++) this.vein(data, rng, 10 + rng() * 107, K.MINERAI_OR_ARDENT, 7);
    // Scories anciennes : rares, Y 8 à 119, surtout autour de Y 15.
    if (rng() < 0.55) this.vein(data, rng, 8 + (rng() + rng() + rng()) / 3 * 14, K.SCORIES_ANCIENNES, 2 + Math.floor(rng() * 2));
    if (rng() < 0.25) this.vein(data, rng, 8 + rng() * 111, K.SCORIES_ANCIENNES, 1);
    for (let t = 0; t < 2; t++) this.vein(data, rng, 26 + rng() * 14, K.GRAVIER, 22);
    for (let t = 0; t < 3; t++) this.vein(data, rng, 26 + rng() * 10, K.MAGMA, 9);
    if (rng() < 0.5) this.vein(data, rng, 32 + rng() * 60, K.SABLE_AMES, 18);
    // 4. Pierre lumineuse sous les plafonds, chutes de lave.
    this.glowstone(data, ox, oz);
    if (rng() < 0.14) this.lavaFall(data, rng);
    // 5. Structures (chaque chunk écrit la partie qui le touche).
    this.structures.place({ gen: this, data, heights: null, ox, oz });
    // 6. Champignons géants des forêts.
    this.hugeFungi(data, ox, oz);
  }

  /** Sols (blocs avec de l'air au-dessus) et petite végétation d'une colonne. */
  decorateColumn(data, lx, lz, x, z, biome) {
    const base = blockIndex(lx, 0, lz);
    const seed = this.seed;
    const pn = this.patch.noise2D(x * 0.045, z * 0.045);
    for (let y = 120; y > LAVA_LEVEL - 4; y--) {
      const id = data[base + y];
      if (id !== K.ROCHE_ARDENTE || data[base + y + 1] !== AIR) continue;
      // (x, y, z) : sol de roche ardente à l'air libre.
      const h = hash2D(x * 31 + y, z * 17 - y, seed + 7);
      const above = base + y + 1;
      switch (biome) {
        case DESERT:
          if (pn > 0.45) { data[base + y] = K.SABLE_AMES; if (y > 1 && data[base + y - 1] === K.ROCHE_ARDENTE) data[base + y - 1] = K.SABLE_AMES; }
          else if (y <= LAVA_LEVEL + 3 && pn < -0.35) data[base + y] = K.GRAVIER;
          else if (h < 0.006 && y > LAVA_LEVEL) data[above] = K.FEU;
          break;
        case VALLEE: {
          const soil = pn > -0.1 ? K.SABLE_AMES : K.TERRE_AMES;
          for (let k = 0; k < 3 && y - k > 0; k++) if (data[base + y - k] === K.ROCHE_ARDENTE) data[base + y - k] = soil;
          if (soil === K.TERRE_AMES && h < 0.012 && y > LAVA_LEVEL) data[above] = K.FEU_AMES;
          break;
        }
        case CARMIN:
          data[base + y] = K.CHAMPYLIUM_CARMIN;
          if (y > LAVA_LEVEL) {
            if (h < 0.11) data[above] = K.RACINES_CARMIN;
            else if (h < 0.15) data[above] = K.CHAMPIGNON_CARMIN;
            else if (h < 0.155) data[above] = K.CHAMPIGNON_BISCORNU;
            else if (h < 0.17) data[above] = K.LIANES_PLEUREUSES;
          }
          if (pn > 0.55 && h > 0.6) data[base + y] = K.BLOC_VERRUE_ARDENTE;
          break;
        case BISCORNUE:
          data[base + y] = K.CHAMPYLIUM_BISCORNU;
          if (y > LAVA_LEVEL) {
            if (h < 0.1) data[above] = K.RACINES_BISCORNUES;
            else if (h < 0.13) data[above] = K.CHAMPIGNON_BISCORNU;
            else if (h < 0.134) data[above] = K.CHAMPIGNON_CARMIN;
            else if (h < 0.2) data[above] = K.POUSSES_BISCORNUES;
            else if (h < 0.215) for (let k = 0; k < 1 + Math.floor(h * 400) % 4 && data[above + k] === 0; k++) data[above + k] = K.LIANES_TORTUEUSES;
          }
          break;
        case DELTAS: {
          const top = pn > 0.25 ? K.PIERRE_NOIRE : K.BASALTE;
          for (let k = 0; k < 2 && y - k > 0; k++) if (data[base + y - k] === K.ROCHE_ARDENTE) data[base + y - k] = top;
          if (h < 0.03) data[base + y] = K.MAGMA;
          break;
        }
        default: break;
      }
    }
    // Deltas : les parois aussi sont en basalte et pierre noire, par bandes.
    if (biome === DELTAS) {
      for (let y = LAVA_LEVEL - 6; y < 118; y++) {
        if (data[base + y] !== K.ROCHE_ARDENTE) continue;
        const v = this.patch.noise2D(x * 0.08 + y * 0.11, z * 0.08);
        if (v > 0.2) data[base + y] = K.BASALTE;
        else if (v < -0.45) data[base + y] = K.PIERRE_NOIRE;
      }
    }
  }

  /** Mares de lave des deltas : un sol de basalte entouré de bords solides devient de la lave. */
  lavaPools(data, ox, oz, biomes) {
    for (let lx = 1; lx < S - 1; lx++) {
      for (let lz = 1; lz < S - 1; lz++) {
        if (biomes[lx * S + lz] !== DELTAS) continue;
        const x = ox + lx, z = oz + lz;
        if (this.patch.noise2D(x * 0.13 + 50, z * 0.13) < 0.15) continue;
        const base = blockIndex(lx, 0, lz);
        for (let y = 100; y > LAVA_LEVEL; y--) {
          const id = data[base + y];
          if (!(id === K.BASALTE || id === K.PIERRE_NOIRE || id === K.MAGMA) || data[base + y + 1] !== AIR) continue;
          // Bords : les quatre voisins à cette hauteur sont pleins (ou déjà de la lave) et le fond aussi.
          let ok = SOLID[data[base + y - 1]] === 1;
          for (const [dx, dz] of N4) {
            const n = data[blockIndex(lx + dx, y, lz + dz)];
            if (!(SOLID[n] === 1 || n === K.LAVE)) { ok = false; break; }
          }
          if (ok) data[base + y] = K.LAVE;
        }
      }
    }
  }

  /** Piliers de basalte (deltas, vallée) : grille de 8×8, chaque chunk écrit ses colonnes. */
  basaltPillars(data, ox, oz) {
    const C = 8, R = 2;
    for (let gx = Math.floor((ox - R) / C); gx <= Math.floor((ox + S - 1 + R) / C); gx++) {
      for (let gz = Math.floor((oz - R) / C); gz <= Math.floor((oz + S - 1 + R) / C); gz++) {
        const hseed = this.seed + 901;
        const roll = hash2D(gx, gz, hseed);
        const px = gx * C + Math.floor(hash2D(gx, gz, hseed + 1) * C);
        const pz = gz * C + Math.floor(hash2D(gx, gz, hseed + 2) * C);
        const b = this.biomeIndex(px, pz);
        const chance = b === DELTAS ? 0.55 : b === VALLEE ? 0.16 : 0;
        if (roll >= chance) continue;
        const height = 4 + Math.floor(hash2D(gx, gz, hseed + 3) * (b === DELTAS ? 18 : 12));
        const radius = hash2D(gx, gz, hseed + 4) < 0.3 ? 1.6 : 1.0;
        for (let x = px - R; x <= px + R; x++) {
          for (let z = pz - R; z <= pz + R; z++) {
            const lx = x - ox, lz = z - oz;
            if (lx < 0 || lx >= S || lz < 0 || lz >= S) continue;
            const d = Math.hypot(x - px, z - pz);
            if (d > radius + 0.3) continue;
            const hh = Math.round(height * (1 - d / (radius + 1.2)) * (0.75 + 0.5 * hash2D(x, z, hseed + 5)));
            const base = blockIndex(lx, 0, lz);
            // Du premier sol au-dessus de la lave vers le haut, jusqu'au plafond éventuel.
            let y0 = -1;
            for (let y = LAVA_LEVEL; y < 100; y++) {
              if (SOLID[data[base + y]] === 1 && OPEN[data[base + y + 1]] === 1) { y0 = y + 1; break; }
            }
            if (y0 < 0) continue;
            for (let y = y0; y < y0 + hh && y < 120; y++) {
              if (OPEN[data[base + y]] !== 1) break;
              data[base + y] = K.BASALTE;
            }
          }
        }
      }
    }
  }

  /** Grappes de pierre lumineuse sous les plafonds (grille de 12×12, colonnes indépendantes). */
  glowstone(data, ox, oz) {
    const C = 12, R = 3;
    for (let gx = Math.floor((ox - R) / C); gx <= Math.floor((ox + S - 1 + R) / C); gx++) {
      for (let gz = Math.floor((oz - R) / C); gz <= Math.floor((oz + S - 1 + R) / C); gz++) {
        const hseed = this.seed + 701;
        if (hash2D(gx, gz, hseed) >= 0.5) continue;
        const px = gx * C + Math.floor(hash2D(gx, gz, hseed + 1) * C);
        const pz = gz * C + Math.floor(hash2D(gx, gz, hseed + 2) * C);
        // Plafond naturel au-dessus du centre (air dessous, roche dessus), entre Y 45 et 120.
        const ceil = this.ceilingAt(px, pz);
        if (ceil < 0) continue;
        for (let x = px - R; x <= px + R; x++) {
          for (let z = pz - R; z <= pz + R; z++) {
            const lx = x - ox, lz = z - oz;
            if (lx < 0 || lx >= S || lz < 0 || lz >= S) continue;
            const d = Math.hypot(x - px, z - pz);
            if (d > R + 0.4) continue;
            const hc = hash2D(x * 3 + gx, z * 5 + gz, hseed + 3);
            if (d > 0.5 && hc < 0.2 + d * 0.12) continue;
            const len = Math.max(1, Math.round((1 - d / (R + 1)) * (2 + hc * 5)));
            const base = blockIndex(lx, 0, lz);
            // Première case d'air sous la roche, près du plafond du centre.
            for (let y = Math.min(124, ceil + 3); y > ceil - 6; y--) {
              if (data[base + y] === AIR && SOLID[data[base + y + 1]] === 1) {
                for (let k = 0; k < len && data[base + y - k] === AIR; k++) data[base + y - k] = K.PIERRE_LUMINEUSE;
                break;
              }
            }
          }
        }
      }
    }
  }

  /** Y du dernier bloc d'air sous un plafond naturel au-dessus de (x, z), ou -1. Fonction pure. */
  ceilingAt(x, z) {
    const col = this.columnDensity(x, z, SCRATCH);
    for (let y = 119; y > 45; y--) if (!(col[y] > 0) && col[y + 1] > 0 && !(col[y - 1] > 0) && !(col[y - 2] > 0)) return y;
    return -1;
  }

  /** Chute de lave : une source dans un plafond, puis une colonne de lave qui tombe jusqu'au sol. */
  lavaFall(data, rng) {
    const lx = 1 + Math.floor(rng() * 14), lz = 1 + Math.floor(rng() * 14);
    const base = blockIndex(lx, 0, lz);
    for (let y = 118; y > 50; y--) {
      if (data[base + y] !== AIR || !SOLID[data[base + y + 1]]) continue;
      const src = y + 1;
      // La source est enfermée (sauf dessous) : elle ne déborde pas sur les côtés.
      if (!SOLID[data[base + src + 1]]) return;
      for (const [dx, dz] of N4) if (!SOLID[data[blockIndex(lx + dx, src, lz + dz)]]) return;
      data[base + src] = K.LAVE;
      let yy = y;
      while (yy > LAVA_LEVEL && data[base + yy] === AIR) data[base + yy--] = LAVA_FALL;
      return;
    }
  }

  /** Champignons géants des forêts carmin et biscornue (grille de 7×7). */
  hugeFungi(data, ox, oz) {
    const C = 7, R = 4;
    for (let gx = Math.floor((ox - R) / C); gx <= Math.floor((ox + S - 1 + R) / C); gx++) {
      for (let gz = Math.floor((oz - R) / C); gz <= Math.floor((oz + S - 1 + R) / C); gz++) {
        const f = this.fungusAt(gx, gz);
        if (f) this.growFungus(data, ox, oz, f);
      }
    }
  }

  /** Champignon géant de la case (gx, gz), ou null : { x, y, z, h, r, carmin }. Fonction pure. */
  fungusAt(gx, gz) {
    const C = 7, hseed = this.seed + 801;
    if (hash2D(gx, gz, hseed) >= 0.48) return null;
    const x = gx * C + 1 + Math.floor(hash2D(gx, gz, hseed + 1) * (C - 2));
    const z = gz * C + 1 + Math.floor(hash2D(gx, gz, hseed + 2) * (C - 2));
    const b = this.biomeIndex(x, z);
    if (b !== CARMIN && b !== BISCORNUE) return null;
    const big = hash2D(gx, gz, hseed + 3) < 0.12;
    const h = (big ? 10 : 5) + Math.floor(hash2D(gx, gz, hseed + 4) * (big ? 8 : 5));
    const y = this.floorAt(x, z, h + 3);
    if (y < 0) return null;
    if (this.structures.blocksTree(x, z, 4)) return null;
    return { x, y: y + 1, z, h, r: big ? 3 : 2, carmin: b === CARMIN, seed: hash2D(gx, gz, hseed + 5) };
  }

  growFungus(data, ox, oz, f) {
    const stem = f.carmin ? K.TIGE_CARMIN : K.TIGE_BISCORNUE;
    const cap = f.carmin ? K.BLOC_VERRUE_ARDENTE : K.BLOC_VERRUE_BISCORNUE;
    const put = (x, y, z, num, force = false) => {
      const lx = x - ox, lz = z - oz;
      if (lx < 0 || lx >= S || lz < 0 || lz >= S || y < 1 || y > 125) return;
      const i = blockIndex(lx, y, lz);
      if (force ? !SOLID[data[i]] || data[i] === cap : OPEN[data[i]] === 1) data[i] = num;
    };
    const top = f.y + f.h;
    for (let y = f.y; y < top; y++) put(f.x, y, f.z, stem, true);
    // Sol sous la tige : champylium.
    const lx = f.x - ox, lz = f.z - oz;
    if (lx >= 0 && lx < S && lz >= 0 && lz < S) {
      const i = blockIndex(lx, f.y - 1, lz);
      if (data[i] === K.ROCHE_ARDENTE) data[i] = f.carmin ? K.CHAMPYLIUM_CARMIN : K.CHAMPYLIUM_BISCORNU;
    }
    // Chapeau : dôme plein en haut, bord pendant irrégulier ; lumichampis contre la face interne.
    const capH = Math.max(2, Math.round(f.h / 3));
    for (let y = top - capH; y <= top; y++) {
      const level = top - y; // 0 = sommet
      const r = level === 0 ? f.r - 1 : f.r;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const corner = Math.abs(dx) === r && Math.abs(dz) === r;
          if (corner && (level === 0 || r > 1)) continue;
          const x = f.x + dx, z = f.z + dz;
          const edge = Math.max(Math.abs(dx), Math.abs(dz)) === r;
          const hh = hash2D(x * 13 + y, z * 7 - y, this.seed + 811);
          if (level === 0 || edge) {
            // Bord : le bas du chapeau est déchiqueté.
            if (level === capH && hh < 0.45) continue;
            put(x, y, z, cap);
            if (edge && level === capH && hh > 0.8) put(x, y - 1, z, cap);
          } else if (hh < 0.12 && level === 1) {
            put(x, y, z, K.LUMICHAMPI);
          } else if (level === 1 && hh < 0.5) {
            put(x, y, z, cap);
          }
        }
      }
    }
    // Lumichampis accrochés sous le bord.
    for (const [dx, dz] of N4) {
      if (hash2D(f.x + dx * 5, f.z + dz * 5, this.seed + 821 + Math.floor(f.seed * 100)) < 0.45) {
        put(f.x + dx * (f.r - 1), top - capH, f.z + dz * (f.r - 1), K.LUMICHAMPI);
      }
    }
  }

  vein(data, rng, yStart, id, size) {
    let x = Math.floor(rng() * S), z = Math.floor(rng() * S), y = Math.round(yStart);
    for (let n = 0; n < size; n++) {
      if (x >= 0 && x < S && z >= 0 && z < S && y > 4 && y < 123) {
        const i = blockIndex(x, y, z);
        if (HOST[data[i]] === 1) data[i] = id;
      }
      const d = Math.floor(rng() * 6);
      if (d === 0) x++; else if (d === 1) x--; else if (d === 2) z++; else if (d === 3) z--; else if (d === 4) y++; else y--;
    }
  }
}

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SCRATCH = new Float32Array(128);

function bilerp(a, b, c, d, fx, fz) {
  return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
}
