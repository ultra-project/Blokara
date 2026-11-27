// Citadelle de la Fournaise (cahier des charges §3.5) : ponts et couloirs en briques ardentes
// suspendus au-dessus de la lave, carrefours, salles des verrues (verrue ardente sur sable des
// âmes), salles des flambeurs et coffres. Le plan est une fonction pure de la seed et de la région.
//
// Chaque pièce est décrite dans son repère : u le long de sa direction (dx, dz), v sur le côté.
// Un tronçon de pont dont le relief naturel couvre le tablier devient un couloir fermé (murs,
// plafond, fenêtres à barreaux) : la décision dépend du relief naturel (gen.naturalSolid), pas des
// blocs écrits, donc identique pour tous les chunks.
import { BLOCK, withState } from '../../blocks.js';
import { mulberry32 } from '../../noise.js';
import { int, regionSeed, put, clear, pillarDown, cellHash, overlaps } from './common.js';

export const CITADELLE_REGION = 336; // 21 chunks
export const CITADELLE_EXTENT = 112;
const CHANCE = 0.8;
const MAX_PIECES = 36;

const K = BLOCK;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/** Barrière orientée le long de l'axe (dx, dz) : raccordée devant et derrière. */
function fenceAlong(dx, dz) {
  return dx !== 0
    ? withState(K.BARRIERE_BRIQUES_ARDENTES, { east: true, west: true })
    : withState(K.BARRIERE_BRIQUES_ARDENTES, { north: true, south: true });
}

/** Repère d'une pièce : (u, v) d'une colonne monde. */
function frame(ax, az, dx, dz) {
  const px = -dz, pz = dx;
  return {
    u: (x, z) => (x - ax) * dx + (z - az) * dz,
    v: (x, z) => (x - ax) * px + (z - az) * pz,
    at: (u, v) => [ax + dx * u + px * v, az + dz * u + pz * v],
  };
}

function boxOf(ax, az, dx, dz, u0, u1, v0, v1) {
  const f = frame(ax, az, dx, dz);
  const [x0, z0] = f.at(u0, v0), [x1, z1] = f.at(u1, v1);
  return { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) };
}

export function planCitadelle(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 31, rx, rz));
  if (rng() >= CHANCE) return null;
  const M = CITADELLE_EXTENT;
  const cx = rx * CITADELLE_REGION + M / 2 + int(rng, CITADELLE_REGION - M);
  const cz = rz * CITADELLE_REGION + M / 2 + int(rng, CITADELLE_REGION - M);
  const y = 46 + int(rng, 22);
  const pieces = [], chests = [];
  const add = (p) => { pieces.push(p); return p; };
  const free = (b) => pieces.every((p) => !overlaps(p, b, 0))
    && b.x0 >= cx - M && b.x1 <= cx + M && b.z0 >= cz - M && b.z1 <= cz + M;

  add(crossing(gen, cx, y, cz));
  const queue = DIRS.map(([dx, dz]) => ({ x: cx + dx * 5, z: cz + dz * 5, dx, dz, depth: 0 }));
  while (queue.length && pieces.length < MAX_PIECES) {
    const s = queue.shift();
    let len = 10 + int(rng, 16);
    let b = boxOf(s.x, s.z, s.dx, s.dz, 0, len - 1, -2, 2);
    while (len >= 6 && !free(b)) { len -= 3; b = boxOf(s.x, s.z, s.dx, s.dz, 0, len - 1, -2, 2); }
    if (len < 6) continue;
    add(bridge(gen, s.x, y, s.z, s.dx, s.dz, len));
    const ex = s.x + s.dx * len, ez = s.z + s.dz * len;
    const roll = rng();
    if (s.depth < 3 && roll < 0.5) {
      const c = crossing(gen, ex + s.dx * 4, y, ez + s.dz * 4);
      if (free(c)) {
        add(c);
        for (const [dx, dz] of DIRS) {
          if (dx === -s.dx && dz === -s.dz) continue;
          if (rng() < 0.72) queue.push({ x: c.cx + dx * 5, z: c.cz + dz * 5, dx, dz, depth: s.depth + 1 });
        }
        continue;
      }
    }
    // Bout de pont : une salle, sinon un balcon.
    const kind = roll < 0.75 ? 'verrues' : 'flambeurs';
    const half = kind === 'verrues' ? 6 : 5;
    const room = kind === 'verrues'
      ? wartRoom(gen, ex, y, ez, s.dx, s.dz, rng)
      : blazeRoom(gen, ex + s.dx * half, y, ez + s.dz * half, rng);
    if (free(room)) {
      add(room);
      if (room.chest) chests.push(room.chest);
    } else add(balcony(ex - s.dx, y, ez - s.dz, s.dx, s.dz));
  }
  // Au moins un coffre : sinon, un coffre au centre du premier carrefour.
  if (!chests.length) chests.push({ x: cx + 3, y: y + 1, z: cz + 3 });
  for (const c of chests) { c.loot = 'citadelle'; c.structure = 'citadelle'; }
  const chestSet = chests;
  pieces.push({
    x0: cx - M, z0: cz - M, x1: cx + M, z1: cz + M, marker: true,
    build(w) { for (const c of chestSet) if (w.inside(c.x, c.z)) put(w, c.x, c.y, c.z, K.COFFRE); },
  });
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of pieces) if (!p.marker) { x0 = Math.min(x0, p.x0); z0 = Math.min(z0, p.z0); x1 = Math.max(x1, p.x1); z1 = Math.max(z1, p.z1); }
  pieces[pieces.length - 1].x0 = x0; pieces[pieces.length - 1].z0 = z0;
  pieces[pieces.length - 1].x1 = x1; pieces[pieces.length - 1].z1 = z1;
  return { kind: 'citadelle', cx, cy: y, cz, x0, z0, x1, z1, pieces, chests };
}

/** Le relief naturel recouvre-t-il le tablier en (x, z) ? Le pont devient alors un couloir. */
const covered = (gen, x, y, z) => gen.naturalSolid(x, y + 3, z) || gen.naturalSolid(x, y + 5, z);

/** Arche sous le tablier : piliers tous les 8 blocs, voûte qui remonte entre eux. */
function underside(w, x, y, z, u, v) {
  const d = Math.abs(((u + 4) % 8 + 8) % 8 - 4); // 0 au pilier, 4 au milieu de l'arche
  if (d === 4 && Math.abs(v) === 2) return;
  if (d === 0) pillarDown(w, x, y - 1, z, K.BRIQUES_ARDENTES);
  else for (let k = 1; k <= Math.max(1, 4 - d); k++) put(w, x, y - k, z, K.BRIQUES_ARDENTES);
}

function bridge(gen, ax, y, az, dx, dz, len) {
  const f = frame(ax, az, dx, dz);
  const b = boxOf(ax, az, dx, dz, 0, len - 1, -2, 2);
  const fence = fenceAlong(dx, dz);
  return {
    ...b,
    build(w) {
      const cover = new Map();
      w.each(b.x0, b.z0, b.x1, b.z1, (x, z) => {
        const u = f.u(x, z), v = f.v(x, z);
        let enclosed = cover.get(u);
        if (enclosed === undefined) {
          const [mx, mz] = f.at(u, 0);
          enclosed = covered(gen, mx, y, mz);
          cover.set(u, enclosed);
        }
        put(w, x, y, z, K.BRIQUES_ARDENTES);
        underside(w, x, y, z, u, v);
        const edge = Math.abs(v) === 2;
        if (enclosed) {
          for (let k = 1; k <= 4; k++) {
            if (!edge) clear(w, x, y + k, z);
            else put(w, x, y + k, z, (k === 2 || k === 3) && u % 4 === 2 ? fence : K.BRIQUES_ARDENTES);
          }
          put(w, x, y + 5, z, K.BRIQUES_ARDENTES);
        } else {
          for (let k = 1; k <= 3; k++) clear(w, x, y + k, z);
          if (edge) put(w, x, y + 1, z, fence);
        }
      });
    },
  };
}

/** Carrefour de 9×9 : piliers aux coins, barrières sauf au milieu des côtés, petites tourelles. */
function crossing(gen, cx, y, cz) {
  const enclosed = covered(gen, cx, y, cz);
  return {
    cx, cz, x0: cx - 4, z0: cz - 4, x1: cx + 4, z1: cz + 4,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const u = x - cx, v = z - cz;
        const au = Math.abs(u), av = Math.abs(v);
        const edge = au === 4 || av === 4;
        const opening = (au === 4 && av <= 2) || (av === 4 && au <= 2);
        put(w, x, y, z, K.BRIQUES_ARDENTES);
        put(w, x, y - 1, z, K.BRIQUES_ARDENTES);
        if (au >= 3 && av >= 3) pillarDown(w, x, y - 2, z, K.BRIQUES_ARDENTES);
        for (let k = 1; k <= 5; k++) clear(w, x, y + k, z);
        if (enclosed) {
          if (edge && !opening) for (let k = 1; k <= 5; k++) put(w, x, y + k, z, K.BRIQUES_ARDENTES);
          put(w, x, y + 6, z, K.BRIQUES_ARDENTES);
        } else if (au === 4 && av === 4) {
          for (let k = 1; k <= 3; k++) put(w, x, y + k, z, K.BRIQUES_ARDENTES);
          put(w, x, y + 4, z, K.FEU);
        } else if (edge && !opening) {
          put(w, x, y + 1, z, au === 4 ? fenceAlong(0, 1) : fenceAlong(1, 0));
        }
      });
    },
  };
}

/** Balcon au bout d'un pont : garde-corps en barrières. */
function balcony(ax, y, az, dx, dz) {
  const f = frame(ax, az, dx, dz);
  const b = boxOf(ax, az, dx, dz, 0, 0, -2, 2);
  const fence = fenceAlong(-dz, dx);
  return {
    ...b,
    build(w) {
      w.each(b.x0, b.z0, b.x1, b.z1, (x, z) => {
        if (Math.abs(f.v(x, z)) <= 2) { put(w, x, y, z, K.BRIQUES_ARDENTES); put(w, x, y + 1, z, fence); }
      });
    },
  };
}

/**
 * Salle des verrues (13×13, entrée côté pont) : bacs de sable des âmes où pousse la verrue
 * ardente, coffre au fond, fenêtres à barreaux.
 */
function wartRoom(gen, ax, y, az, dx, dz, rng) {
  const f = frame(ax, az, dx, dz);
  const b = boxOf(ax, az, dx, dz, 0, 12, -6, 6);
  const [chx, chz] = f.at(11, 0);
  const seed = Math.floor(rng() * 1e9);
  const fenceU = fenceAlong(-dz, dx), fenceV = fenceAlong(dx, dz);
  return {
    ...b,
    chest: { x: chx, y: y + 1, z: chz },
    build(w) {
      w.each(b.x0, b.z0, b.x1, b.z1, (x, z) => {
        const u = f.u(x, z), v = f.v(x, z);
        const wall = u === 0 || u === 12 || Math.abs(v) === 6;
        const corner = (u === 0 || u === 12) && Math.abs(v) === 6;
        put(w, x, y, z, K.BRIQUES_ARDENTES);
        put(w, x, y - 1, z, K.BRIQUES_ARDENTES);
        if (corner || (wall && u % 4 === 0 && Math.abs(v) === 6)) pillarDown(w, x, y - 2, z, K.BRIQUES_ARDENTES);
        else if (u === 6 && v === 0) pillarDown(w, x, y - 2, z, K.BRIQUES_ARDENTES);
        for (let k = 1; k <= 6; k++) {
          if (!wall) { clear(w, x, y + k, z); continue; }
          const door = u === 0 && Math.abs(v) <= 1 && k <= 3;
          const window = (k === 3 || k === 4) && !corner && ((u === 12 && Math.abs(v) % 3 === 1) || (Math.abs(v) === 6 && u % 3 === 2));
          if (door) clear(w, x, y + k, z);
          else put(w, x, y + k, z, window ? (u === 12 ? fenceU : fenceV) : K.BRIQUES_ARDENTES);
        }
        put(w, x, y + 7, z, K.BRIQUES_ARDENTES);
        // Bacs : deux rangées le long de chaque mur latéral.
        const bed = Math.abs(v) >= 3 && Math.abs(v) <= 4 && u >= 3 && u <= 10;
        if (bed) {
          put(w, x, y, z, K.SABLE_AMES);
          const age = Math.min(3, Math.floor(cellHash(x, y, z, seed) * 5));
          put(w, x, y + 1, z, withState(K.CULTURE_VERRUE_ARDENTE, { age }));
        } else if (Math.abs(v) === 5 && u >= 2 && u <= 11) {
          put(w, x, y + 1, z, withState(K.DALLE_BRIQUES_ARDENTES, { type: 'bottom' }));
        } else if (Math.abs(v) === 2 && u >= 3 && u <= 10) {
          put(w, x, y + 1, z, withState(K.DALLE_BRIQUES_ARDENTES, { type: 'bottom' }));
        }
      });
    },
  };
}

/** Salle des flambeurs (11×11) : plateforme ouverte, estrade centrale entourée de barrières, feux. */
function blazeRoom(gen, cx, y, cz, rng) {
  const hasChest = rng() < 0.6;
  return {
    x0: cx - 5, z0: cz - 5, x1: cx + 5, z1: cz + 5,
    chest: hasChest ? { x: cx + 4, y: y + 1, z: cz - 4 } : null,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const u = x - cx, v = z - cz, au = Math.abs(u), av = Math.abs(v);
        const ring = Math.max(au, av);
        put(w, x, y, z, K.BRIQUES_ARDENTES);
        put(w, x, y - 1, z, K.BRIQUES_ARDENTES);
        if ((au === 5 || au === 0) && (av === 5 || av === 0)) pillarDown(w, x, y - 2, z, K.BRIQUES_ARDENTES);
        for (let k = 1; k <= 5; k++) clear(w, x, y + k, z);
        if (ring === 5) {
          if (au === 5 && av === 5) { put(w, x, y + 1, z, K.BRIQUES_ARDENTES); put(w, x, y + 2, z, K.BRIQUES_ARDENTES); put(w, x, y + 3, z, K.FEU); }
          else if (!(av <= 1 && au === 5) && !(au <= 1 && av === 5)) put(w, x, y + 1, z, au === 5 ? fenceAlong(0, 1) : fenceAlong(1, 0));
        }
        if (ring <= 1) put(w, x, y + 1, z, K.BRIQUES_ARDENTES);
        if (ring === 0) put(w, x, y + 2, z, K.BRIQUES_ARDENTES);
        if (ring === 2 && (au === av)) { put(w, x, y + 1, z, fenceAlong(1, 0)); put(w, x, y + 2, z, fenceAlong(1, 0)); }
      });
    },
  };
}
