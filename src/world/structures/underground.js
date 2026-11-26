// Structures souterraines (cahier des charges §3.5) : mines abandonnées et donjons.
import { BLOCK, withState } from '../blocks.js';
import { mulberry32, hash2D } from '../noise.js';
import { int, regionSeed } from './common.js';

const K = BLOCK;

// --- Mines abandonnées ---------------------------------------------------------------------------

export const MINE_REGION = 160;   // 10 chunks
export const MINE_EXTENT = 84;    // distance max (X ou Z) entre le centre et un bloc de la mine
const MINE_CHANCE = 0.5;
const SURFACE_GAP = 8;            // pas de galerie à moins de 8 blocs du sol
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/**
 * Plan de la mine de la région (rx, rz), ou null : une salle centrale et un réseau de galeries
 * étayées (3×3) qui se ramifient. Fonction pure de la seed.
 */
export function planMine(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 2, rx, rz));
  if (rng() >= MINE_CHANCE) return null;
  const cx = rx * MINE_REGION + int(rng, MINE_REGION);
  const cz = rz * MINE_REGION + int(rng, MINE_REGION);
  let cy = -40 + int(rng, 72);
  const surface = gen.getHeight(cx, cz);
  if (cy > surface - 24) cy = surface - 24;
  if (cy < -50) return null;
  const pieces = [room(cx, cy, cz)];
  const chests = [];
  const queue = DIRS.map(([dx, dz]) => ({ x: cx + dx * 4, z: cz + dz * 4, y: cy, dx, dz, depth: 0 }));
  let count = 0;
  while (queue.length && count < 26) {
    const s = queue.shift();
    count++;
    let len = 8 + 4 * int(rng, 5);
    // La mine reste dans son étendue maximale.
    const ex = s.x + s.dx * len, ez = s.z + s.dz * len;
    if (Math.abs(ex - cx) > MINE_EXTENT - 2 || Math.abs(ez - cz) > MINE_EXTENT - 2) {
      len = Math.min(len, MINE_EXTENT - 2 - Math.max(Math.abs(s.x - cx), Math.abs(s.z - cz)));
      if (len < 4) continue;
    }
    const c = corridor(gen, s.x, s.y, s.z, s.dx, s.dz, len, mulberry32(Math.floor(rng() * 4294967296)));
    pieces.push(c);
    if (c.chest) chests.push(c.chest);
    if (s.depth >= 4) continue;
    // Embranchements au bout de la galerie : tout droit, à gauche, à droite.
    const x = s.x + s.dx * len, z = s.z + s.dz * len;
    for (const [dx, dz, p] of [[s.dx, s.dz, 0.6], [-s.dz, s.dx, 0.45], [s.dz, -s.dx, 0.45]]) {
      if (rng() < p) queue.push({ x: x + dx, z: z + dz, y: s.y, dx, dz, depth: s.depth + 1 });
    }
  }
  for (const ch of chests) ch.structure = 'mine';
  return { kind: 'mine', cx, cy, cz, x0: cx - MINE_EXTENT, z0: cz - MINE_EXTENT, x1: cx + MINE_EXTENT, z1: cz + MINE_EXTENT, pieces, chests };
}

/** Une colonne est-elle assez profonde pour une galerie dont le plafond est en `top` ? */
const deepEnough = (h, top) => top < h - SURFACE_GAP;

function carveCell(w, x, y, z) {
  const o = w.get(x, y, z);
  if (o === K.EAU || o === K.LAVE || o < 0) return;
  w.set(x, y, z, 0);
}

function room(cx, cy, cz) {
  return {
    x0: cx - 3, z0: cz - 3, x1: cx + 3, z1: cz + 3,
    carve(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        if (!deepEnough(w.height(x, z), cy + 3)) return;
        for (let y = cy; y <= cy + 3; y++) carveCell(w, x, y, z);
        if (w.get(x, cy - 1, z) === 0 || w.get(x, cy - 1, z) === K.LAVE) w.set(x, cy - 1, z, K.TERRE);
      });
    },
    decorate() {},
  };
}

/** Galerie de `len` blocs depuis (x, y, z) dans la direction (dx, dz), 3 de large et 3 de haut. */
function corridor(gen, x, y, z, dx, dz, len, rng) {
  // Coordonnées : u le long, v en travers (−1..1).
  const at = (u, v) => [x + dx * u - dz * v, z + dz * u + dx * v];
  const [ax, az] = at(0, -1), [bx, bz] = at(len - 1, 1);
  const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz);
  const seed = Math.floor(rng() * 4294967296);
  // Coffre éventuel, contre une paroi entre deux étais.
  let chest = null;
  if (rng() < 0.22) {
    const u = 4 * int(rng, Math.max(1, len >> 2)) + 1, v = rng() < 0.5 ? -1 : 1;
    const [cx, cz] = at(Math.min(u, len - 1), v);
    if (deepEnough(gen.getHeight(cx, cz), y + 2)) chest = { x: cx, y, z: cz, loot: 'mine' };
  }
  return {
    x0, z0, x1, z1, chest,
    carve(w) {
      w.each(x0, z0, x1, z1, (wx, wz) => {
        if (!deepEnough(w.height(wx, wz), y + 2)) return;
        for (let yy = y; yy <= y + 2; yy++) carveCell(w, wx, yy, wz);
      });
    },
    decorate(w) {
      for (let u = 0; u < len; u++) {
        for (let v = -1; v <= 1; v++) {
          const [wx, wz] = at(u, v);
          if (!w.inside(wx, wz) || !deepEnough(w.height(wx, wz), y + 2)) continue;
          // Plancher : pont de planches au-dessus des grottes.
          const below = w.get(wx, y - 1, wz);
          if (below === 0 || below === K.LAVE || below === K.EAU) w.set(wx, y - 1, wz, K.PLANCHES_CHENE);
          const r = hash2D(wx * 7 + y, wz, seed);
          if (u % 4 === 2) {
            // Étai : deux poteaux et une poutre.
            if (v !== 0) { w.set(wx, y, wz, K.BARRIERE_CHENE); w.set(wx, y + 1, wz, K.BARRIERE_CHENE); }
            w.set(wx, y + 2, wz, K.PLANCHES_CHENE);
            continue;
          }
          if (u % 4 === 3 && v !== 0 && r < 0.07) {
            // Torche (rare) contre la paroi, juste après un étai ; elle regarde vers la galerie.
            const facing = dx !== 0 ? (v * dx > 0 ? 'n' : 's') : (v * dz > 0 ? 'e' : 'w');
            w.set(wx, y + 1, wz, withState(K.TORCHE, { facing }));
            continue;
          }
          // Toiles d'araignée, plus nombreuses au plafond.
          if (r > 0.96 || (v !== 0 && r > 0.93 && hash2D(wx, wz * 3 + y, seed) < 0.5)) w.set(wx, y + 2 - (r > 0.985 ? 1 : 0), wz, K.TOILE);
        }
      }
      if (chest && w.inside(chest.x, chest.z)) w.set(chest.x, chest.y, chest.z, K.COFFRE);
    },
  };
}

// --- Donjons -------------------------------------------------------------------------------------

export const DUNGEON_REGION = 96;   // 6 chunks
const DUNGEON_CHANCE = 0.45;

/** Donjon de la région (rx, rz), ou null : salle en pierre taillée moussue, 1 ou 2 coffres. */
export function planDungeon(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 3, rx, rz));
  if (rng() >= DUNGEON_CHANCE) return null;
  const hx = 2 + int(rng, 2), hz = 2 + int(rng, 2);   // demi-tailles intérieures (5 ou 7)
  const cx = rx * DUNGEON_REGION + 8 + int(rng, DUNGEON_REGION - 16);
  const cz = rz * DUNGEON_REGION + 8 + int(rng, DUNGEON_REGION - 16);
  const y = -50 + int(rng, 86);
  if (y + 6 > gen.getHeight(cx, cz) - 10) return null;
  const x0 = cx - hx, x1 = cx + hx, z0 = cz - hz, z1 = cz + hz;
  const seed = Math.floor(rng() * 4294967296);
  // Coffres contre les murs (milieu d'un côté, décalé au hasard).
  const chests = [];
  const n = 1 + (rng() < 0.5 ? 1 : 0);
  const sides = [0, 1, 2, 3];
  for (let i = 0; i < n; i++) {
    const s = sides.splice(int(rng, sides.length), 1)[0];
    const off = int(rng, 3) - 1;
    const p = s === 0 ? [x0, cz + off] : s === 1 ? [x1, cz + off] : s === 2 ? [cx + off, z0] : [cx + off, z1];
    chests.push({ x: p[0], y, z: p[1], loot: 'donjon', structure: 'donjon' });
  }
  const piece = {
    x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const wall = x < x0 || x > x1 || z < z0 || z > z1;
        for (let yy = y - 1; yy <= y + 4; yy++) {
          const r = hash2D(x * 13 + yy, z, seed);
          const shell = r < 0.6 ? K.PIERRE_MOUSSUE_TAILLEE : K.PIERRE_TAILLEE;
          if (yy === y - 1 || yy === y + 4) { w.set(x, yy, z, shell); continue; }
          if (wall) {
            // Les murs ne bouchent pas les grottes qui traversent : ouvertures naturelles.
            if (w.get(x, yy, z) !== 0) w.set(x, yy, z, shell);
            continue;
          }
          const corner = (x === x0 || x === x1) && (z === z0 || z === z1);
          w.set(x, yy, z, corner && yy >= y + 2 && r < 0.5 ? K.TOILE : 0);
        }
      });
      for (const c of chests) if (w.inside(c.x, c.z)) w.set(c.x, c.y, c.z, K.COFFRE);
    },
  };
  return { kind: 'donjon', cx, cy: y, cz, x0: piece.x0, z0: piece.z0, x1: piece.x1, z1: piece.z1, pieces: [piece], chests };
}
