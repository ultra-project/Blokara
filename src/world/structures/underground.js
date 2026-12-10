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
  const { pieces, chests } = growGalleries(gen, rng, cx, cy, cz);
  for (const ch of chests) ch.structure = 'mine';
  return { kind: 'mine', cx, cy, cz, x0: cx - MINE_EXTENT, z0: cz - MINE_EXTENT, x1: cx + MINE_EXTENT, z1: cz + MINE_EXTENT, pieces, chests };
}

/**
 * Salle centrale en (cx, cy, cz) et réseau de galeries qui en partent dans les quatre directions,
 * se ramifient (jusqu'à `max` galeries) et restent dans l'étendue MINE_EXTENT autour du centre.
 * opts.rails : rails au milieu des galeries ; opts.ores : filons visibles dans les parois.
 */
export function growGalleries(gen, rng, cx, cy, cz, opts = {}) {
  const max = opts.max ?? 26;
  const pieces = [room(cx, cy, cz)];
  const chests = [];
  const queue = DIRS.map(([dx, dz]) => ({ x: cx + dx * 4, z: cz + dz * 4, y: cy, dx, dz, depth: 0 }));
  let count = 0;
  while (queue.length && count < max) {
    const s = queue.shift();
    count++;
    let len = 8 + 4 * int(rng, 5);
    // La mine reste dans son étendue maximale.
    const ex = s.x + s.dx * len, ez = s.z + s.dz * len;
    if (Math.abs(ex - cx) > MINE_EXTENT - 2 || Math.abs(ez - cz) > MINE_EXTENT - 2) {
      len = Math.min(len, MINE_EXTENT - 2 - Math.max(Math.abs(s.x - cx), Math.abs(s.z - cz)));
      if (len < 4) continue;
    }
    const c = corridor(gen, s.x, s.y, s.z, s.dx, s.dz, len, mulberry32(Math.floor(rng() * 4294967296)), opts);
    pieces.push(c);
    if (c.chest) chests.push(c.chest);
    if (s.depth >= 4) continue;
    // Embranchements au bout de la galerie : tout droit, à gauche, à droite.
    const x = s.x + s.dx * len, z = s.z + s.dz * len;
    for (const [dx, dz, p] of [[s.dx, s.dz, 0.6], [-s.dz, s.dx, 0.45], [s.dz, -s.dx, 0.45]]) {
      if (rng() < p) queue.push({ x: x + dx, z: z + dz, y: s.y, dx, dz, depth: s.depth + 1 });
    }
  }
  return { pieces, chests };
}

/**
 * Filons visibles : par amas de 2×2×2, une petite part de la pierre (ou de l'ardoisombre) d'une paroi
 * devient du minerai, choisi selon la profondeur. Fonction pure de la position : déterministe.
 */
export function oreAt(x, y, z, old, seed, chance) {
  if (old !== K.PIERRE && old !== K.ARDOISOMBRE) return old;
  const cell = hash2D((x >> 1) * 31 + (y >> 1), z >> 1, seed);
  if (cell >= chance || hash2D(x * 31 + y, z, seed + 1) > 0.7) return old;
  const pick = hash2D((x >> 1) + 977, (z >> 1) * 13 + (y >> 1), seed + 2);
  const table = y >= 48 ? VEIN_HIGH : y >= 0 ? VEIN_MID : VEIN_DEEP;
  let ore = table[table.length - 1][0];
  for (const [id, acc] of table) if (pick < acc) { ore = id; break; }
  return old === K.ARDOISOMBRE ? DEEP_ORE[ore] ?? ore : ore;
}
// [minerai, probabilité cumulée]
const VEIN_HIGH = [[K.MINERAI_CHARBON, 0.55], [K.MINERAI_FER, 0.8], [K.MINERAI_CUIVRE, 1]];
const VEIN_MID = [[K.MINERAI_CHARBON, 0.3], [K.MINERAI_FER, 0.62], [K.MINERAI_CUIVRE, 0.8], [K.MINERAI_OR, 0.9], [K.MINERAI_LAPIS, 0.96], [K.MINERAI_VOLTITE, 1]];
const VEIN_DEEP = [[K.MINERAI_FER, 0.3], [K.MINERAI_OR, 0.48], [K.MINERAI_LAPIS, 0.6], [K.MINERAI_VOLTITE, 0.85], [K.MINERAI_DIAMANT, 1]];
const DEEP_ORE = {
  [K.MINERAI_CHARBON]: K.MINERAI_CHARBON_ARDOISOMBRE, [K.MINERAI_FER]: K.MINERAI_FER_ARDOISOMBRE,
  [K.MINERAI_CUIVRE]: K.MINERAI_CUIVRE_ARDOISOMBRE, [K.MINERAI_OR]: K.MINERAI_OR_ARDOISOMBRE,
  [K.MINERAI_LAPIS]: K.MINERAI_LAPIS_ARDOISOMBRE, [K.MINERAI_VOLTITE]: K.MINERAI_VOLTITE_ARDOISOMBRE,
  [K.MINERAI_DIAMANT]: K.MINERAI_DIAMANT_ARDOISOMBRE,
};

/** Une colonne est-elle assez profonde pour une galerie dont le plafond est en `top` ? */
const deepEnough = (h, top) => top < h - SURFACE_GAP;

function carveCell(w, x, y, z) {
  const o = w.get(x, y, z);
  if (o === K.EAU || o === K.LAVE || o < 0) return;
  w.set(x, y, z, 0);
}

export function room(cx, cy, cz) {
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
function corridor(gen, x, y, z, dx, dz, len, rng, opts = {}) {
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
          if (opts.ores && v !== 0) {
            // Parois de la galerie (de part et d'autre) : filons visibles.
            const [px, pz] = at(u, v * 2);
            for (let yy = y; yy <= y + 2; yy++) w.set(px, yy, pz, oreAt(px, yy, pz, w.get(px, yy, pz), seed, opts.ores));
          }
          if (opts.rails && v === 0 && u > 0 && u < len - 1 && w.get(wx, y, wz) === 0) {
            w.set(wx, y, wz, withState(K.RAIL, { shape: dx !== 0 ? 'ew' : 'ns' }));
          }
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
/** Espèces des générateurs de créatures des donjons. */
export const DUNGEON_SPAWNS = ['zombie', 'zombie', 'squelette', 'araignee'];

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
      // Le générateur de créatures, au milieu de la salle (src/gameplay/epreuves.js).
      if (w.inside(cx, cz)) w.set(cx, y, cz, K.GENERATEUR_CREATURES);
    },
  };
  const spawners = [{ x: cx, y, z: cz, block: 'generateur_creatures', mob: DUNGEON_SPAWNS[seed % DUNGEON_SPAWNS.length] }];
  return { kind: 'donjon', cx, cy: y, cz, x0: piece.x0, z0: piece.z0, x1: piece.x1, z1: piece.z1, pieces: [piece], chests, spawners };
}
