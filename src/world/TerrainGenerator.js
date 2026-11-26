import { SimplexNoise, hash2D } from './noise.js';
import { BLOCK } from './blocks.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from './constants.js';

export const SEA_LEVEL = 32;

/**
 * Génère le contenu d'un chunk de manière déterministe à partir d'une seed.
 * Pipeline : continentalité -> relief (collines/montagnes) -> biomes
 * (par température / humidité) -> grottes 3D -> décoration (arbres).
 */
export class TerrainGenerator {
  constructor(seed = 1337) {
    this.seed = seed;
    this.continent = new SimplexNoise(seed + 1);
    this.hills = new SimplexNoise(seed + 2);
    this.mountains = new SimplexNoise(seed + 3);
    this.detail = new SimplexNoise(seed + 4);
    this.temperature = new SimplexNoise(seed + 5);
    this.humidity = new SimplexNoise(seed + 6);
    this.caves = new SimplexNoise(seed + 7);
  }

  /** Hauteur du sol en (x, z) monde. */
  getHeight(x, z) {
    // Grandes masses : océans vs terres.
    const c = this.continent.fbm2D(x * 0.0018, z * 0.0018, 3);
    // Relief doux.
    const h = this.hills.fbm2D(x * 0.012, z * 0.012, 4) * 8;
    // Montagnes : bruit redressé (ridged) pour des crêtes marquées.
    const mRaw = this.mountains.fbm2D(x * 0.004, z * 0.004, 4);
    const ridged = 1 - Math.abs(mRaw);
    const mountainMask = Math.max(0, c - 0.1) * 2; // montagnes seulement à l'intérieur des terres
    const m = ridged * ridged * 55 * Math.min(1, mountainMask);
    const d = this.detail.noise2D(x * 0.08, z * 0.08) * 1.5;

    let height = SEA_LEVEL + 2 + c * 22 + h + m + d;
    return Math.max(4, Math.min(CHUNK_HEIGHT - 2, Math.floor(height)));
  }

  getBiome(x, z, height) {
    const t = this.temperature.fbm2D(x * 0.002 + 100, z * 0.002, 2); // -1 froid, +1 chaud
    const hu = this.humidity.fbm2D(x * 0.002 - 100, z * 0.002, 2);
    const altitudeChill = (height - SEA_LEVEL) / 60;
    const temp = t - altitudeChill;

    if (height <= SEA_LEVEL + 1) return 'beach';
    if (temp < -0.35) return 'snow';
    if (temp > 0.35 && hu < -0.1) return 'desert';
    if (hu > 0.3) return 'forest';
    return 'plains';
  }

  isCave(x, y, z) {
    if (y < 3) return false;
    const n = this.caves.noise3D(x * 0.045, y * 0.07, z * 0.045);
    const n2 = this.caves.noise3D(x * 0.045 + 50, y * 0.07, z * 0.045 + 50);
    // Intersection de deux "tunnels" -> grottes en forme de vers.
    return Math.abs(n) < 0.08 && Math.abs(n2) < 0.08;
  }

  /**
   * Remplit `data` (Uint8Array taille CHUNK_SIZE*CHUNK_HEIGHT*CHUNK_SIZE)
   * pour le chunk (cx, cz). Retourne aussi les hauteurs pour la déco.
   */
  fillChunk(cx, cz, data, index) {
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    const heights = new Int16Array(CHUNK_SIZE * CHUNK_SIZE);
    const biomes = new Array(CHUNK_SIZE * CHUNK_SIZE);

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = ox + lx;
        const wz = oz + lz;
        const height = this.getHeight(wx, wz);
        const biome = this.getBiome(wx, wz, height);
        heights[lx * CHUNK_SIZE + lz] = height;
        biomes[lx * CHUNK_SIZE + lz] = biome;

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          let id = BLOCK.AIR;
          if (y === 0) id = BLOCK.BEDROCK;
          else if (y <= height) {
            if (y === height) id = this.surfaceBlock(biome, height);
            else if (y > height - 4) id = this.subSurfaceBlock(biome);
            else id = BLOCK.STONE;

            if (id !== BLOCK.BEDROCK && y > 1 && y < height - 1 && this.isCave(wx, y, wz)) {
              id = BLOCK.AIR;
            }
          } else if (y <= SEA_LEVEL) {
            id = BLOCK.WATER;
          }
          data[index(lx, y, lz)] = id;
        }
      }
    }

    this.decorate(cx, cz, data, index, heights, biomes);
  }

  surfaceBlock(biome, height) {
    switch (biome) {
      case 'beach': return height < SEA_LEVEL ? BLOCK.GRAVEL : BLOCK.SAND;
      case 'desert': return BLOCK.SAND;
      case 'snow': return BLOCK.SNOW;
      default: return BLOCK.GRASS;
    }
  }

  subSurfaceBlock(biome) {
    switch (biome) {
      case 'beach':
      case 'desert': return BLOCK.SAND;
      default: return BLOCK.DIRT;
    }
  }

  /** Arbres (uniquement si tout l'arbre tient dans le chunk, pour rester simple). */
  decorate(cx, cz, data, index, heights, biomes) {
    const ox = cx * CHUNK_SIZE;
    const oz = cz * CHUNK_SIZE;
    for (let lx = 2; lx < CHUNK_SIZE - 2; lx++) {
      for (let lz = 2; lz < CHUNK_SIZE - 2; lz++) {
        const i = lx * CHUNK_SIZE + lz;
        const biome = biomes[i];
        const h = heights[i];
        if (h <= SEA_LEVEL + 1 || h > CHUNK_HEIGHT - 10) continue;
        if (data[index(lx, h, lz)] !== BLOCK.GRASS && data[index(lx, h, lz)] !== BLOCK.SNOW) continue;

        const density = biome === 'forest' ? 0.045 : biome === 'plains' ? 0.006 : biome === 'snow' ? 0.012 : 0;
        if (hash2D(ox + lx, oz + lz, this.seed) < density) {
          this.placeTree(data, index, lx, h + 1, lz, hash2D(ox + lx, oz + lz, this.seed + 99));
        }
      }
    }
  }

  placeTree(data, index, x, y, z, r) {
    const trunk = 4 + Math.floor(r * 3);
    for (let i = 0; i < trunk; i++) data[index(x, y + i, z)] = BLOCK.LOG;
    const top = y + trunk;
    for (let dy = -2; dy <= 1; dy++) {
      const radius = dy === 1 ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (Math.abs(dx) === radius && Math.abs(dz) === radius && dy !== 0) continue; // coins arrondis
          const px = x + dx, py = top + dy, pz = z + dz;
          if (py >= CHUNK_HEIGHT) continue;
          if (data[index(px, py, pz)] === BLOCK.AIR) data[index(px, py, pz)] = BLOCK.LEAVES;
        }
      }
    }
    data[index(x, top + 1, z)] = BLOCK.LEAVES;
  }
}
