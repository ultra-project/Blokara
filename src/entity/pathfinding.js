// Recherche de chemin A* sur la grille de blocs (cahier des charges §8.6).
// Un nœud = le bloc où se trouvent les pieds. Déplacements : marche (8 directions, sans couper les coins),
// saut d'un bloc, chute de 3 blocs au plus, nage (coûteuse). La lave est interdite.
// Les blocs non cubiques comptent d'après leurs boîtes de collision exactes : on marche sur une dalle
// basse (nœud « surélevé »), on ne passe ni sur ni par-dessus une barrière (1,5 bloc de haut).
import { SOLID, LIQUID, IS_LAVA, blockTop } from './blockReader.js';

const BLOCKED = 0, GROUND = 1, SWIM = 2, OPEN = 3;
const RANGE = 48;             // rayon maximal autour du départ
const SPAN = RANGE * 2 + 1;
const YSPAN = 128;
const WATER_COST = 8;
const JUMP_COST = 1;          // en plus du pas
const DROP_COST = 0.5;        // par bloc de chute
const SQRT2 = Math.SQRT2;

const DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

/** Type du nœud (x, y, z) pour une créature haute de `h` blocs. */
function classify(reader, x, y, z, h) {
  const feet = reader.get(x, y, z);
  if (IS_LAVA[feet]) return BLOCKED;
  const top = blockTop(feet);
  if (top > 0.5) return BLOCKED;
  for (let i = 1; i < h; i++) {
    const id = reader.get(x, y + i, z);
    if (SOLID[id] || IS_LAVA[id]) return BLOCKED;
  }
  if (top > 0) return GROUND; // dalle basse, tapis : on se tient dessus
  if (LIQUID[feet]) return SWIM;
  const below = blockTop(reader.get(x, y - 1, z));
  if (below > 1) return BLOCKED; // barrière ou muret en dessous : il dépasse dans ce bloc
  if (below >= 0.9) return GROUND;
  return OPEN;
}

/** Hauteur du sol dans le bloc des pieds (0, ou le haut d'une dalle basse). */
const floorOffset = (reader, x, y, z) => blockTop(reader.get(x, y, z));

/**
 * @param reader  BlockReader (ou objet avec get(x, y, z))
 * @param start   { x, y, z } entiers : bloc des pieds
 * @param goal    { x, y, z } entiers
 * @param opts    height (blocs, défaut 2), maxNodes (nœuds développés, défaut 200), maxDrop (défaut 3),
 *                reach (distance horizontale à laquelle le but est atteint, défaut 0)
 * @returns { path, reached, expanded } — `path` exclut le départ ; s'il est partiel (`reached` faux),
 *          il mène au nœud exploré le plus proche du but.
 */
export function findPath(reader, start, goal, opts = {}) {
  const h = Math.max(1, Math.ceil(opts.height ?? 2));
  const maxNodes = opts.maxNodes ?? 200;
  const maxDrop = opts.maxDrop ?? 3;
  const reach = opts.reach ?? 0;
  const sx = start.x, sy = start.y, sz = start.z;
  const gx = goal.x, gy = goal.y, gz = goal.z;

  const keyOf = (x, y, z) => ((x - sx + RANGE) * SPAN + (z - sz + RANGE)) * YSPAN + (y - sy + YSPAN / 2);
  const inRange = (x, y, z) =>
    Math.abs(x - sx) <= RANGE && Math.abs(z - sz) <= RANGE && Math.abs(y - sy) < YSPAN / 2;
  const heuristic = (x, y, z) => {
    const dx = Math.abs(x - gx), dz = Math.abs(z - gz);
    return (Math.max(dx, dz) + (SQRT2 - 1) * Math.min(dx, dz) + Math.abs(y - gy) * 0.5) * 1.2;
  };
  const isGoal = (x, y, z) => {
    if (Math.abs(y - gy) > 1) return false;
    const dx = x - gx, dz = z - gz;
    return reach > 0 ? dx * dx + dz * dz <= reach * reach : dx === 0 && dz === 0;
  };

  const types = new Map();
  const type = (x, y, z) => {
    const k = keyOf(x, y, z);
    let t = types.get(k);
    if (t === undefined) { t = classify(reader, x, y, z, h); types.set(k, t); }
    return t;
  };

  // Tas binaire sur f ; un nœud = { x, y, z, g, f, parent }.
  const heap = [];
  const push = (n) => {
    let i = heap.length;
    heap.push(n);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= n.f) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = n;
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++;
        if (heap[c].f >= last.f) break;
        heap[i] = heap[c];
        i = c;
      }
      heap[i] = last;
    }
    return top;
  };

  const best = new Map(); // clé -> meilleur g connu
  const closed = new Set();
  const first = { x: sx, y: sy, z: sz, g: 0, f: heuristic(sx, sy, sz), parent: null };
  push(first);
  best.set(keyOf(sx, sy, sz), 0);
  let closest = first, closestH = first.f;
  let expanded = 0, found = null;

  const visit = (from, x, y, z, cost) => {
    if (!inRange(x, y, z)) return;
    const k = keyOf(x, y, z);
    if (closed.has(k)) return;
    const g = from.g + cost;
    const known = best.get(k);
    if (known !== undefined && known <= g) return;
    best.set(k, g);
    push({ x, y, z, g, f: g + heuristic(x, y, z), parent: from });
  };

  while (heap.length > 0) {
    const n = pop();
    const nk = keyOf(n.x, n.y, n.z);
    if (closed.has(nk)) continue;
    closed.add(nk);
    if (isGoal(n.x, n.y, n.z)) { found = n; break; }
    const hn = n.f - n.g;
    if (hn < closestH) { closestH = hn; closest = n; }
    if (++expanded > maxNodes) break;

    const { x, y, z } = n;
    const here = n === first ? GROUND : type(x, y, z); // le départ est toujours considéré comme un appui
    for (let d = 0; d < 8; d++) {
      const dx = DIRS[d][0], dz = DIRS[d][1];
      const nx = x + dx, nz = z + dz;
      const t = type(nx, y, nz);
      if (d >= 4) {
        // Diagonale : seulement à plat, et sans frôler un coin.
        if (t !== GROUND && t !== SWIM) continue;
        const a = type(nx, y, z), b = type(x, y, nz);
        if (a === BLOCKED || b === BLOCKED || a === OPEN || b === OPEN) continue;
        visit(n, nx, y, nz, SQRT2 + (t === SWIM ? WATER_COST : 0));
        continue;
      }
      if (t === GROUND) visit(n, nx, y, nz, 1);
      else if (t === SWIM) {
        // On flotte : le nœud est à la surface (2 blocs plus haut au maximum).
        let wy = y;
        while (wy - y < 2 && LIQUID[reader.get(nx, wy + 1, nz)] && type(nx, wy + 1, nz) === SWIM) wy++;
        visit(n, nx, wy, nz, 1 + WATER_COST);
      } else if (t === OPEN) {
        for (let drop = 1; drop <= maxDrop; drop++) {
          const tt = type(nx, y - drop, nz);
          if (tt === OPEN) continue;
          if (tt === GROUND) visit(n, nx, y - drop, nz, 1 + drop * DROP_COST);
          else if (tt === SWIM) visit(n, nx, y - drop, nz, 1 + drop * DROP_COST + WATER_COST);
          break;
        }
      } else if (here !== OPEN) {
        // Bloqué : saut d'un bloc s'il y a la place au-dessus de la tête.
        if (SOLID[reader.get(x, y + h, z)]) continue;
        const up = type(nx, y + 1, nz);
        // Une dalle posée sur l'obstacle le rend trop haut (1,5 bloc), sauf depuis une autre dalle.
        if (up === GROUND && floorOffset(reader, nx, y + 1, nz) - floorOffset(reader, x, y, z) > 0.3) continue;
        if (up === GROUND) visit(n, nx, y + 1, nz, 1 + JUMP_COST);
        else if (up === SWIM) visit(n, nx, y + 1, nz, 1 + JUMP_COST + WATER_COST);
      }
    }
  }

  const end = found ?? closest;
  const path = [];
  for (let n = end; n && n.parent; n = n.parent) path.push({ x: n.x, y: n.y, z: n.z });
  path.reverse();
  return { path, reached: found !== null, expanded };
}
