// Trésors enfouis : un coffre caché sous le sable des plages, deux blocs sous la surface, une fois par
// région (quand la région a une plage). Rien ne le signale : il faut la carte au trésor
// (src/gameplay/cartes.js) pour savoir où creuser.
import { SEA_LEVEL } from '../constants.js';
import { BLOCK } from '../blocks.js';
import { mulberry32 } from '../noise.js';
import { int, regionSeed } from './common.js';

export const TREASURE_REGION = 288;
const TREASURE_CHANCE = 0.7;
const TRIES = 28;

/** Plan du trésor de la région (rx, rz), ou null : { cx, cz, top, x0, z0, x1, z1, chests, pieces }. */
export function planTreasure(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 41, rx, rz));
  if (rng() >= TREASURE_CHANCE) return null;
  for (let i = 0; i < TRIES; i++) {
    const x = rx * TREASURE_REGION + 8 + int(rng, TREASURE_REGION - 16);
    const z = rz * TREASURE_REGION + 8 + int(rng, TREASURE_REGION - 16);
    const h = gen.getHeight(x, z);
    // Une plage : juste au-dessus de la mer, avec de l'eau à quelques pas.
    if (h <= SEA_LEVEL || h > SEA_LEVEL + 4) continue;
    let wet = false;
    for (const [dx, dz] of [[6, 0], [-6, 0], [0, 6], [0, -6]]) if (gen.getHeight(x + dx, z + dz) < SEA_LEVEL) wet = true;
    if (!wet) continue;
    const y = h - 2;
    const chests = [{ x, y, z, loot: 'tresor', structure: 'tresor' }];
    return {
      cx: x, cz: z, top: h, x0: x, z0: z, x1: x, z1: z, chests,
      pieces: [{
        x0: x, z0: z, x1: x, z1: z,
        build(w) {
          if (!w.inside(x, z)) return;
          w.set(x, y, z, BLOCK.COFFRE);
          // Sable tassé au-dessus et autour : le coffre ne flotte jamais dans une poche d'air.
          for (const [dx, dy, dz] of [[0, 1, 0], [0, 2, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]]) {
            if (w.inside(x + dx, z + dz) && w.get(x + dx, y + dy, z + dz) === 0) w.set(x + dx, y + dy, z + dz, BLOCK.SABLE);
          }
        },
      }],
    };
  }
  return null;
}
