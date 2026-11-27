// Générateur de la Fournaise (cahier des charges §3.6) : Y 0 à 127, sol et plafond de roche-mère,
// cavernes par bruit 3D, océan de lave à Y = 31. Version de base : relief, lave, quelques minerais
// et la pierre lumineuse au plafond. (Biomes, structures et végétation : voir le chantier Fournaise.)
import { SimplexNoise, hash2D, mulberry32 } from './noise.js';
import { BLOCK } from './blocks.js';
import { CHUNK_SIZE as S, blockIndex } from './constants.js';

export const NETHER_FLOOR = 0;
export const NETHER_CEILING = 127;
export const LAVA_LEVEL = 31;

export class NetherGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.density = new SimplexNoise(this.seed + 101);
    this.detail = new SimplexNoise(this.seed + 102);
    this.dimension = 'fournaise';
  }

  /** Densité : > 0 = roche. Plus dense près du sol et du plafond, cavernes au milieu. */
  solidAt(x, y, z) {
    const n = this.density.noise3D(x * 0.018, y * 0.035, z * 0.018) * 0.75
      + this.detail.noise3D(x * 0.06, y * 0.09, z * 0.06) * 0.25;
    const floor = Math.max(0, (36 - y) / 14);
    const ceil = Math.max(0, (y - 100) / 14);
    return n + floor * floor + ceil * ceil - 0.18 > 0;
  }

  getHeight() {
    return LAVA_LEVEL;
  }

  getBiome() {
    return 'desert_fournaise';
  }

  getBiome3D() {
    return 'desert_fournaise';
  }

  fillChunk(cx, cz, data) {
    const ox = cx * S, oz = cz * S;
    const rng = mulberry32((this.seed ^ Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ 0x5eed) >>> 0);
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = ox + lx, z = oz + lz;
        for (let y = NETHER_FLOOR; y <= NETHER_CEILING; y++) {
          let id = 0;
          const bedrockFloor = y === 0 || (y < 4 && hash2D(x * 7 + y, z, this.seed) < (4 - y) / 4);
          const bedrockCeil = y === NETHER_CEILING || (y > 123 && hash2D(x, z * 13 + y, this.seed) < (y - 123) / 4);
          if (bedrockFloor || bedrockCeil) id = BLOCK.ROCHE_MERE;
          else if (this.solidAt(x, y, z)) id = BLOCK.ROCHE_ARDENTE;
          else if (y <= LAVA_LEVEL) id = BLOCK.LAVE;
          data[blockIndex(lx, y, lz)] = id;
        }
      }
    }
    // Minerais et pierre lumineuse sous les plafonds.
    for (let t = 0; t < 16; t++) this.vein(data, rng, 10 + rng() * 107, BLOCK.MINERAI_QUARTZ_ARDENT, 8);
    for (let t = 0; t < 10; t++) this.vein(data, rng, 10 + rng() * 107, BLOCK.MINERAI_OR_ARDENT, 6);
    for (let t = 0; t < 6; t++) {
      const x = Math.floor(rng() * S), z = Math.floor(rng() * S);
      for (let y = 120; y > 40; y--) {
        if (data[blockIndex(x, y, z)] === 0 && data[blockIndex(x, y + 1, z)] === BLOCK.ROCHE_ARDENTE) {
          this.blob(data, x, y, z, rng, BLOCK.PIERRE_LUMINEUSE);
          break;
        }
      }
    }
  }

  vein(data, rng, yStart, id, size) {
    let x = Math.floor(rng() * S), z = Math.floor(rng() * S), y = Math.round(yStart);
    for (let n = 0; n < size; n++) {
      if (x >= 0 && x < S && z >= 0 && z < S && y > 4 && y < 123 && data[blockIndex(x, y, z)] === BLOCK.ROCHE_ARDENTE) {
        data[blockIndex(x, y, z)] = id;
      }
      const d = Math.floor(rng() * 6);
      if (d === 0) x++; else if (d === 1) x--; else if (d === 2) z++; else if (d === 3) z--; else if (d === 4) y++; else y--;
    }
  }

  blob(data, x0, y0, z0, rng, id) {
    for (let n = 0; n < 24; n++) {
      const x = x0 + Math.floor(rng() * 5) - 2, z = z0 + Math.floor(rng() * 5) - 2, y = y0 - Math.floor(rng() * 4);
      if (x < 0 || x >= S || z < 0 || z >= S) continue;
      if (data[blockIndex(x, y, z)] === 0) data[blockIndex(x, y, z)] = id;
    }
  }
}
