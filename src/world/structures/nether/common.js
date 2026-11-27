// Aides communes aux structures de la Fournaise (écriture limitée au chunk : voir ../common.js).
import { BLOCK_DEFS } from '../../blocks.js';
import { hash2D } from '../../noise.js';

export { int, regionSeed } from '../common.js';

/** Bornes d'écriture : jamais dans la roche-mère du sol (Y 0) ni du plafond (Y 127). */
export const Y_MIN = 1, Y_MAX = 126;

/** Cases « vides » pour une fondation : air, liquides, plantes, feu. */
const LOOSE = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) if (d.num === 0 || d.liquid || d.solid === false) LOOSE[d.num] = 1;
export const isLoose = (n) => n < 0 || LOOSE[n] === 1;

export function put(w, x, y, z, num) {
  if (y >= Y_MIN && y <= Y_MAX) w.set(x, y, z, num);
}

/** Vide une case (la roche-mère reste). */
export function clear(w, x, y, z) {
  if (y >= Y_MIN && y <= Y_MAX) w.set(x, y, z, 0);
}

/** Pilier vers le bas depuis y (inclus) tant que la case est vide (air, lave, plante). */
export function pillarDown(w, x, y, z, num, max = 96) {
  if (!w.inside(x, z)) return;
  for (let k = 0; k < max && y - k >= Y_MIN; k++) {
    const o = w.get(x, y - k, z);
    if (!isLoose(o)) break;
    w.set(x, y - k, z, num);
  }
}

/** Valeur pseudo-aléatoire stable d'une case de structure (0..1). */
export function cellHash(x, y, z, salt) {
  return hash2D(x * 73 + y * 1031, z * 151 - y * 7, salt);
}

/** Boîtes (x0, z0, x1, z1) qui se chevauchent, avec une marge ? */
export function overlaps(a, b, m = 0) {
  return a.x0 - m <= b.x1 && a.x1 + m >= b.x0 && a.z0 - m <= b.z1 && a.z1 + m >= b.z0;
}
