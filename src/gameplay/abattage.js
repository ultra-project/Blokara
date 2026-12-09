// Abattage : quand le joueur casse, à la hache, la bûche la plus basse d'un tronc, tout l'arbre
// (bûches reliées et feuillage qui en dépend) se détache, bascule et se brise tout seul.
//
// Ce module ne fait que la partie « monde » : trouver l'arbre, le retirer de la grille, et rendre
// les objets récoltés. L'animation (chute, impact, éclatement bloc par bloc) est dans
// render/treeFall.js : elle s'abonne à `tree:fell` et rend chaque bloc à l'endroit où il se brise
// (event.deliver). Sans animation (tests, rendu coupé), tout est rendu tout de suite sur place.
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { MIN_Y } from '../world/constants.js';
import { events } from '../events.js';
import { harvestDrops } from './crafting.js';
import { fortuneDrops } from './enchanting.js';

/** Bûches d'arbres vivants (pas les bûches écorcées ni le bois « six faces » des constructions). */
export function isTreeLog(num) {
  const def = BLOCK_DEFS[num];
  if (!def || num === 0) return false;
  const k = def.key;
  return (k.startsWith('buche_') && !k.startsWith('buche_ecorcee_')) || k === 'tige_carmin' || k === 'tige_biscornue';
}

/** Feuillage qui tombe avec l'arbre. */
export function isTreeLeaf(num) {
  const def = BLOCK_DEFS[num];
  if (!def || num === 0) return false;
  return def.pattern === 'leaves' || def.key.startsWith('feuilles_') || def.key === 'bloc_verrue_ardente' || def.key === 'bloc_verrue_biscornue' || def.key === 'lumichampi';
}

/** Écart horizontal maximal d'une bûche au pied de l'arbre. */
export const MAX_REACH = 9;
/** Distance maximale (en feuilles) d'une feuille à la bûche la plus proche. */
export const LEAF_DISTANCE = 6;
export const MAX_LOGS = 260;
export const MAX_BLOCKS = 1800;
/** En dessous de ce nombre de feuilles, ce n'est pas un arbre (pilier de bûches d'une maison…). */
export const MIN_LEAVES = 3;

const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// Bûches : voisines directes, plus les diagonales à niveau ou vers le haut (branches d'acacia).
const NLOG = [];
for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
  if (!dx && !dy && !dz) continue;
  const straight = (dx !== 0) + (dy !== 0) + (dz !== 0) === 1;
  if (straight || dy >= 0) NLOG.push([dx, dy, dz]);
}

/**
 * L'arbre dont on vient de casser la bûche (x, y, z), ou null si ce n'était pas son pied.
 * `world` : { getBlock }. La case (x, y, z) est déjà vide ; `num` est la bûche qui y était.
 * Retourne { logs: [{x,y,z,num}], leaves: [{x,y,z,num}] }.
 */
export function findTree(world, x, y, z, num) {
  if (!isTreeLog(num)) return null;
  // La partie la plus basse : rien de ligneux dessous, une bûche juste au-dessus.
  if (isTreeLog(world.getBlock(x, y - 1, z))) return null;
  const k = (a, b, c) => `${a},${b},${c}`;
  const logs = new Map();
  const queue = [];
  const seed = (a, b, c) => {
    const id = world.getBlock(a, b, c);
    if (!isTreeLog(id) || logs.has(k(a, b, c))) return;
    logs.set(k(a, b, c), { x: a, y: b, z: c, num: id });
    queue.push(logs.get(k(a, b, c)));
  };
  seed(x, y + 1, z);
  if (!logs.size) return null;
  // Tronc 2 × 2 : les autres bûches du pied, au même niveau.
  for (const [dx, , dz] of NLOG.filter((d) => d[1] === 0)) seed(x + dx, y, z + dz);
  for (let i = 0; i < queue.length; i++) {
    const b = queue[i];
    for (const [dx, dy, dz] of NLOG) {
      const a = b.x + dx, c = b.y + dy, e = b.z + dz;
      if (c < y || Math.max(Math.abs(a - x), Math.abs(e - z)) > MAX_REACH) continue;
      if (logs.has(k(a, c, e))) continue;
      const id = world.getBlock(a, c, e);
      if (!isTreeLog(id)) continue;
      // Une bûche qui descend sous le pied appartient à autre chose (arbre voisin, construction).
      if (c === y && isTreeLog(world.getBlock(a, c - 1, e))) return null;
      logs.set(k(a, c, e), { x: a, y: c, z: e, num: id });
      if (logs.size > MAX_LOGS) return null;
      queue.push(logs.get(k(a, c, e)));
    }
  }

  // Feuillage : parcours en largeur depuis les bûches, jusqu'à LEAF_DISTANCE feuilles. Les couronnes
  // voisines se mêlent : on refait le même parcours depuis les bûches des autres arbres rencontrés,
  // et chaque feuille revient au tronc le plus proche (égalité : à l'arbre abattu).
  const own = new Map(); // case -> distance à nos bûches
  const cand = new Map(); // case -> feuille
  const foreign = new Map(); // bûches d'autres arbres qui touchent le feuillage
  const front = [...logs.values()].map((b) => ({ x: b.x, y: b.y, z: b.z, d: 0 }));
  for (let i = 0; i < front.length; i++) {
    const b = front[i];
    if (b.d >= LEAF_DISTANCE) continue;
    for (const [dx, dy, dz] of N6) {
      const a = b.x + dx, c = b.y + dy, e = b.z + dz;
      const key = k(a, c, e);
      if (c < MIN_Y || own.has(key) || logs.has(key) || key === k(x, y, z)) continue;
      const id = world.getBlock(a, c, e);
      if (isTreeLog(id)) { foreign.set(key, { x: a, y: c, z: e }); continue; }
      if (!isTreeLeaf(id)) continue;
      own.set(key, b.d + 1);
      cand.set(key, { x: a, y: c, z: e, num: id });
      front.push({ x: a, y: c, z: e, d: b.d + 1 });
      if (logs.size + cand.size > MAX_BLOCKS) return null;
    }
  }
  const theirs = new Map();
  const back = [...foreign.values()].map((b) => ({ ...b, d: 0 }));
  for (let i = 0; i < back.length; i++) {
    const b = back[i];
    if (b.d >= LEAF_DISTANCE) continue;
    for (const [dx, dy, dz] of N6) {
      const key = k(b.x + dx, b.y + dy, b.z + dz);
      if (!cand.has(key) || theirs.has(key)) continue;
      theirs.set(key, b.d + 1);
      back.push({ x: b.x + dx, y: b.y + dy, z: b.z + dz, d: b.d + 1 });
    }
  }
  const leaves = new Map();
  for (const [key, leaf] of cand) if (!(theirs.get(key) < own.get(key))) leaves.set(key, leaf);
  if (leaves.size < MIN_LEAVES) return null;
  return {
    logs: [...logs.values()],
    leaves: [...leaves.values()],
  };
}

/** Le joueur tient-il une hache ? */
export function holdsAxe(player) {
  return player?.heldItem?.tool?.type === 'hache';
}

/**
 * Appelé par Player.breakTarget juste après la casse de (x, y, z). Fait tomber l'arbre si c'était
 * le pied d'un tronc et que le joueur tient une hache. Retourne l'arbre abattu, ou null.
 */
export function fellTree(player, x, y, z, num) {
  if (!holdsAxe(player)) return null;
  const world = player.world;
  const tree = findTree(world, x, y, z, num);
  if (!tree) return null;
  const blocks = [...tree.logs, ...tree.leaves];
  for (const b of blocks) world.setBlock(b.x, b.y, b.z, BLOCK.AIR);

  const creative = !!player.creative;
  const held = player.heldItem;
  const stack = player.selectedStack;
  const slot = player.selected;
  if (!creative) {
    // La hache s'use à chaque bûche abattue ; le bûcheron se fatigue.
    player.useDurability?.(slot, tree.logs.length);
    player.vitals?.addExhaustion?.(0.005 * tree.logs.length);
  }
  const delivered = new Uint8Array(blocks.length);
  /** Rend le bloc n° i (objets récoltés) à l'endroit où il s'est brisé. */
  const deliver = (i, px, py, pz) => {
    if (delivered[i]) return;
    delivered[i] = 1;
    if (creative) return;
    const b = blocks[i];
    const drops = fortuneDrops(harvestDrops(b.num, held, stack), BLOCK_DEFS[b.num].key, stack);
    for (const s of drops) player.spawnDrop?.(px, py, pz, s);
    if (drops.length) events.emit('block:harvested', { x: b.x, y: b.y, z: b.z, num: b.num, key: BLOCK_DEFS[b.num].key });
  };
  const dx = x + 0.5 - (player.position?.x ?? x), dz = z + 0.5 - (player.position?.z ?? z - 1);
  const len = Math.hypot(dx, dz) || 1;
  const e = {
    world, base: { x, y, z }, logs: tree.logs.length, blocks,
    dir: { x: dx / len, z: dz / len }, claimed: false, deliver,
  };
  events.emit('tree:fell', e);
  if (!e.claimed) blocks.forEach((b, i) => deliver(i, b.x + 0.5, b.y + 0.5, b.z + 0.5));
  return tree;
}
