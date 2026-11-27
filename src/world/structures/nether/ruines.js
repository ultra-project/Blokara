// Ruines de portail (cahier des charges §3.5) : cadre d'obsidienne de 4×5 incomplet, en partie
// remplacé par de l'obsidienne pleureuse, dalle de pierre noire et de magma, blocs tombés, coffre.
import { BLOCK } from '../../blocks.js';
import { mulberry32 } from '../../noise.js';
import { int, regionSeed, put, clear, pillarDown, cellHash, isLoose } from './common.js';

export const RUINES_REGION = 144; // 9 chunks
export const RUINES_EXTENT = 6;
const CHANCE = 0.4;
const R = 5;

const K = BLOCK;

export function planRuines(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 33, rx, rz));
  if (rng() >= CHANCE) return null;
  const cx = rx * RUINES_REGION + 8 + int(rng, RUINES_REGION - 16);
  const cz = rz * RUINES_REGION + 8 + int(rng, RUINES_REGION - 16);
  const box = { x0: cx - R, z0: cz - R, x1: cx + R, z1: cz + R };
  if (gen.structures.overlapsKind('citadelle', box, 4) || gen.structures.overlapsKind('vestige_bastion', box, 4)) return null;
  const floor = gen.floorAt(cx, cz, 7);
  if (floor < 0) return null;
  const y = floor; // le sol ; le cadre commence au-dessus
  const axis = rng() < 0.5 ? 'x' : 'z';
  const seed = Math.floor(rng() * 1e9);
  const tilt = rng() < 0.3; // cadre à moitié enfoui
  const chest = { x: axis === 'x' ? cx + 1 : cx + 3, y: y + 1, z: axis === 'x' ? cz + 3 : cz + 1, loot: 'ruines_portail', structure: 'ruines_portail' };
  const piece = {
    ...box,
    build(w) {
      w.each(box.x0, box.z0, box.x1, box.z1, (x, z) => {
        const u = x - cx, v = z - cz;
        const d = Math.hypot(u, v);
        const h = cellHash(x, 1, z, seed);
        // Dalle : pierre noire, briques de pierre noire, magma, sur le sol de la colonne.
        if (d <= 3.2 || (d <= R && h < 0.55 - (d - 3.2) * 0.25)) {
          const top = findTop(w, x, y, z);
          if (top >= 0) {
            const mat = h < 0.12 ? K.MAGMA : h < 0.45 ? K.PIERRE_NOIRE : h < 0.5 ? K.PIERRE_NOIRE_DOREE : K.BRIQUES_PIERRE_NOIRE;
            put(w, x, top, z, mat);
            if (top < y) pillarDown(w, x, y, z, K.PIERRE_NOIRE, y - top);
          } else {
            put(w, x, y, z, K.PIERRE_NOIRE);
            pillarDown(w, x, y - 1, z, K.ROCHE_ARDENTE, 12);
          }
          for (let k = 1; k <= 6; k++) if (!isLoose(w.get(x, y + k, z)) && d <= 3.2) clear(w, x, y + k, z);
        }
        // Blocs tombés du cadre.
        if (d > 2.5 && d <= 4.5 && h > 0.93) put(w, x, y + 1, z, h > 0.97 ? K.OBSIDIENNE_PLEUREUSE : K.OBSIDIENNE);
        // Cadre 4×5 dans le plan `axis`, intérieur vide.
        const along = axis === 'x' ? u : v, across = axis === 'x' ? v : u;
        if (across !== 0 || along < -1 || along > 2) return;
        const sink = tilt ? 1 : 0;
        for (let j = 0; j < 5; j++) {
          const yy = y + 1 + j - sink;
          const frame = along === -1 || along === 2 || j === 0 || j === 4;
          if (!frame) { clear(w, x, yy, z); continue; }
          const hb = cellHash(x, yy, z, seed + 1);
          if (hb < 0.28 && j > 0) clear(w, x, yy, z);
          else put(w, x, yy, z, hb < 0.5 ? K.OBSIDIENNE_PLEUREUSE : K.OBSIDIENNE);
        }
      });
      if (w.inside(chest.x, chest.z)) put(w, chest.x, chest.y, chest.z, K.COFFRE);
    },
  };
  return { kind: 'ruines_portail', cx, cy: y, cz, ...box, pieces: [piece], chests: [chest] };
}

/** Sol de la colonne près de y (premier bloc plein sous de l'air, entre y + 2 et y - 4), ou -1. */
function findTop(w, x, y, z) {
  for (let yy = y + 2; yy >= y - 4; yy--) if (!isLoose(w.get(x, yy, z)) && isLoose(w.get(x, yy + 1, z))) return yy;
  return -1;
}
