// Outils communs aux structures : écriture limitée au chunk en cours et petites aides.
//
// RÈGLE DE DÉTERMINISME : le plan d'une structure (positions, tailles, matériaux, coffres) est une
// fonction pure de la seed et de sa région ; il est calculé à partir du seul relief « naturel »
// (gen.sample), jamais des blocs déjà écrits. À la construction, chaque chunk n'écrit que ses
// propres colonnes, et ne lit que ces mêmes colonnes : le résultat ne dépend pas de l'ordre de
// génération des chunks.
import { BLOCK_DEFS } from '../blocks.js';
import { CHUNK_SIZE as S, MIN_Y, MAX_Y, blockIndex } from '../constants.js';

/** Blocs que l'on peut remplacer par une fondation : air, liquides, plantes, feuilles, neige. */
export const LOOSE = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) {
  if (d.num === 0 || d.liquid || d.replaceable || d.pattern === 'leaves' || d.solid === false) LOOSE[d.num] = 1;
}

/** Écrivain d'un chunk : coordonnées monde, tout ce qui sort du chunk est ignoré. */
export class ChunkWriter {
  constructor(ctx) {
    this.gen = ctx.gen;
    this.data = ctx.data;
    this.heights = ctx.heights;
    this.x0 = ctx.ox; this.z0 = ctx.oz;
    this.x1 = ctx.ox + S - 1; this.z1 = ctx.oz + S - 1;
  }
  inside(x, z) {
    return x >= this.x0 && x <= this.x1 && z >= this.z0 && z <= this.z1;
  }
  get(x, y, z) {
    if (!this.inside(x, z) || y < MIN_Y || y > MAX_Y) return -1;
    return this.data[blockIndex(x - this.x0, y, z - this.z0)];
  }
  set(x, y, z, num) {
    if (!this.inside(x, z) || y <= MIN_Y || y > MAX_Y) return;
    this.data[blockIndex(x - this.x0, y, z - this.z0)] = num;
  }
  /** Hauteur naturelle du sol (identique à gen.getHeight, mais lue dans le tableau du chunk). */
  height(x, z) {
    if (this.inside(x, z)) return this.heights[(x - this.x0) * S + (z - this.z0)];
    return this.gen.getHeight(x, z);
  }
  /** La boîte [x0..x1]×[z0..z1] touche-t-elle le chunk ? */
  touches(x0, z0, x1, z1) {
    return x1 >= this.x0 && x0 <= this.x1 && z1 >= this.z0 && z0 <= this.z1;
  }
  /** Appelle fn(x, z) pour chaque colonne de la boîte qui est dans le chunk. */
  each(x0, z0, x1, z1, fn) {
    const ax = Math.max(x0, this.x0), bx = Math.min(x1, this.x1);
    const az = Math.max(z0, this.z0), bz = Math.min(z1, this.z1);
    for (let x = ax; x <= bx; x++) for (let z = az; z <= bz; z++) fn(x, z);
  }
  /** Remplit vers le bas, sous y inclus, tant que le bloc est « meuble » (au plus `max` blocs). */
  foundation(x, y, z, num, max = 12) {
    if (!this.inside(x, z)) return;
    for (let k = 0; k < max; k++) {
      const o = this.get(x, y - k, z);
      if (o < 0 || !LOOSE[o]) break;
      this.set(x, y - k, z, num);
    }
  }
}

export const int = (rng, n) => Math.floor(rng() * n);

/** Graine entière d'une région (kind distingue villages, mines, donjons). */
export function regionSeed(seed, kind, rx, rz) {
  let h = (Math.imul(rx, 0x27d4eb2d) ^ Math.imul(rz, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1) ^ Math.imul(kind, 0x85ebca6b)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}
