// Mannequin d'armurier : un support de bois sur un socle de pierre lisse, haut de deux blocs, qui
// expose une armure complète.
//
//  - Pose : sur un dessus porteur, avec une case libre au-dessus ; il se tourne vers le joueur, par
//    seizièmes de tour (entité de bloc : `yaw`).
//  - Clic droit avec une pièce d'armure : elle va sur le mannequin (et la pièce qu'il portait à cet
//    endroit revient dans la main).
//  - Clic droit main vide : on reprend la pièce visée (casque en haut, bottes en bas) ; s'il ne porte
//    rien, il change de pose (six poses, enchaînées en douceur par src/render/mannequins.js).
//  - Cassé : il tombe en morceaux et lâche son armure.
// Les pièces sont rangées dans l'entité de bloc de la moitié basse (4 cases : tête, torse, jambes, pieds).
import { registerShape, registerPlacement, registerUse, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { freeAt, topSupport } from './blocks-behaviors.js';
import { containerAt } from './voltite-machines.js';
import { getItem } from '../items/items.js';
import { ARMOR_SLOTS } from '../player/armor.js';
import { events } from '../events.js';

/** Poses : bras et jambes en radians (x : vers l'avant, z : écartés), tête et buste. */
export const POSES = [
  { name: 'droit' },
  { name: 'salut', armR: [-2.6, 0, -0.15], head: [-0.15, 0, 0] },
  { name: 'garde', armL: [-1.35, 0.35, 0.1], armR: [-1.45, -0.3, -0.1], legL: [-0.25, 0, 0], legR: [0.25, 0, 0] },
  { name: 'marche', armL: [0.6, 0, 0], armR: [-0.6, 0, 0], legL: [-0.5, 0, 0], legR: [0.5, 0, 0], head: [0, 0.2, 0] },
  { name: 'victoire', armL: [-2.9, 0, 0.35], armR: [-2.9, 0, -0.35], head: [-0.3, 0, 0], torso: [-0.05, 0, 0] },
  { name: 'repos', armL: [0.1, 0, 0.35], armR: [0.1, 0, -0.35], legL: [0, 0, 0.12], legR: [0, 0, -0.12], head: [0.25, -0.35, 0.08], torso: [0.04, 0, 0] },
];

export const YAW_STEP = Math.PI / 8;
const TAU = Math.PI * 2;

/** Orientation du mannequin posé par un joueur qui regarde selon `yaw` : face à lui, par seizièmes de tour. */
export function snapYaw(yaw) {
  const a = Math.round(yaw / YAW_STEP) * YAW_STEP;
  return ((a % TAU) + TAU) % TAU;
}

const isMannequin = (num) => BLOCK_DEFS[num]?.model === 'mannequin';

/** Position de la moitié basse (celle qui porte l'entité de bloc). */
export function lowerOf(num, x, y, z) {
  return BLOCK_DEFS[num]?.state?.half === 'upper' ? [x, y - 1, z] : [x, y, z];
}

/** Case (0 tête … 3 pieds) où va la pile, ou -1 si ce n'est pas une pièce d'armure. */
export function slotFor(stack) {
  const slot = stack ? getItem(stack.id)?.armor?.slot : null;
  return slot ? ARMOR_SLOTS.indexOf(slot) : -1;
}

/**
 * Habille le mannequin avec `stack` (une pièce d'armure). Rend la pièce qu'il portait à cet endroit
 * (ou null) et la case, ou null si la pile ne s'y met pas.
 */
export function dressMannequin(be, stack) {
  const i = slotFor(stack);
  if (i < 0 || !be?.slots) return null;
  const { count: _c, ...rest } = stack;
  const previous = be.slots[i] ?? null;
  be.slots[i] = { ...rest, count: 1 };
  return { slot: i, previous };
}

/** Case visée selon la hauteur du clic au-dessus du socle (blocs) : casque, plastron, jambières, bottes. */
export function slotAtHeight(h) {
  if (h >= 1.45) return 0;
  if (h >= 0.85) return 1;
  if (h >= 0.3) return 2;
  return 3;
}

/**
 * Reprend une pièce : celle visée à la hauteur `h` si elle est là, sinon la plus haute portée.
 * Rend { slot, stack } ou null si le mannequin ne porte rien.
 */
export function undressMannequin(be, h = null) {
  if (!be?.slots) return null;
  let i = h === null ? -1 : slotAtHeight(h);
  if (i < 0 || !be.slots[i]) i = be.slots.findIndex(Boolean);
  if (i < 0) return null;
  const stack = be.slots[i];
  be.slots[i] = null;
  return { slot: i, stack };
}

/** Pose suivante (main vide, mannequin nu). */
export function nextPose(be) {
  be.pose = ((be.pose ?? 0) + 1) % POSES.length;
  return be.pose;
}

// --- Pose et forme ----------------------------------------------------------------------------------

registerPlacement('mannequin', (ctx) => {
  const { world, x, y, z } = ctx;
  if (!freeAt(world, x, y + 1, z) || !topSupport(world.getBlock(x, y - 1, z))) return null;
  const lower = withState(ctx.num, { half: 'lower' });
  return [{ x, y, z, num: lower }, { x, y: y + 1, z, num: withState(lower, { half: 'upper' }) }];
});

// On le traverse presque (seul le socle arrête), mais on le vise sur toute sa hauteur.
registerShape('mannequin', {
  collision: (num) => (BLOCK_DEFS[num].state.half === 'lower' ? [[1 / 16, 0, 1 / 16, 15 / 16, 1 / 16, 15 / 16]] : []),
  selection: (num) => (BLOCK_DEFS[num].state.half === 'lower'
    ? [[3 / 16, 0, 3 / 16, 13 / 16, 1, 13 / 16]]
    : [[3 / 16, 0, 3 / 16, 13 / 16, 15 / 16, 13 / 16]]),
});
resetShapeCache();

// Posé par le joueur : il se tourne vers lui.
events.on('block:place', (e) => {
  if (!isMannequin(e.num) || BLOCK_DEFS[e.num].state.half !== 'lower') return;
  const g = globalThis.blokara;
  const world = e.world ?? g?.player?.world ?? g?.world;
  if (!world) return;
  const be = containerAt(world, e.x, e.y, e.z);
  if (!be) return;
  const yaw = e.by === 'player' ? g?.player?.yaw : undefined;
  be.yaw = yaw === undefined ? 0 : snapYaw(yaw);
  be.pose = be.pose ?? 0;
  events.emit('mannequin:place', { x: e.x, y: e.y, z: e.z, yaw: be.yaw });
});

// Cassé (par le joueur, une explosion, un piston…) : il lâche son armure.
events.on('block:break', (e) => {
  if (!isMannequin(e.num)) return;
  const [x, y, z] = lowerOf(e.num, e.x, e.y, e.z);
  const g = globalThis.blokara;
  const bes = g?.player?.blockEntities ?? g?.blockEntities;
  const be = bes?.get?.(x, y, z);
  if (!be) return; // l'autre moitié, déjà traitée
  const gear = be.slots?.map((s) => s ?? null) ?? [null, null, null, null];
  events.emit('mannequin:break', { x, y, z, yaw: be.yaw ?? 0, pose: be.pose ?? 0, gear, by: e.by });
  be.slots?.forEach((s, i) => {
    if (!s) return;
    const p = g?.player;
    if (p?.spawnDrop) p.spawnDrop(x + 0.5, y + 0.3 + (3 - i) * 0.4, z + 0.5, s);
    else g?.entities?.spawnItem?.(x + 0.5, y + 0.5, z + 0.5, s);
    be.slots[i] = null;
  });
  bes.map?.delete?.(bes.key(x, y, z));
});

// Frappé (pendant qu'on le casse) : il vacille, du côté opposé au joueur.
events.on('block:hit', (e) => {
  if (!isMannequin(e.num)) return;
  const [x, y, z] = lowerOf(e.num, e.x, e.y, e.z);
  const p = globalThis.blokara?.player?.position;
  events.emit('mannequin:hit', { x, y, z, dx: p ? x + 0.5 - p.x : 0, dz: p ? z + 0.5 - p.z : 1 });
});

const metalOf = (id) => !/cuir/.test(id ?? '');

// --- Clic droit ---------------------------------------------------------------------------------------

registerUse('mannequin', ({ world, player, x, y, z, num }) => {
  const [lx, ly, lz] = lowerOf(num, x, y, z);
  if (!isMannequin(world.getBlock(lx, ly, lz))) return false;
  const be = containerAt(world, lx, ly, lz);
  if (!be) return false;
  const held = player?.selectedStack ?? null;
  const at = { x: lx, y: ly, z: lz };
  if (held) {
    const done = dressMannequin(be, held);
    if (!done) return false; // autre objet : on peut poser contre
    if (!player.creative) {
      if (held.count > 1) {
        player.inventory.removeFrom(player.selected, 1);
        if (done.previous) giveBack(player, done.previous, lx, ly, lz);
      } else {
        player.inventory.set(player.selected, done.previous ? { ...done.previous } : null);
      }
    }
    events.emit('mannequin:dress', { ...at, slot: done.slot, id: held.id, swapped: !!done.previous, metal: metalOf(held.id) });
    return true;
  }
  const hit = player?.target?.hit;
  const h = hit ? (y - ly) + hit.y - 1 / 16 : null;
  const taken = undressMannequin(be, h);
  if (taken) {
    if (player?.inventory) player.inventory.set(player.selected, { ...taken.stack });
    events.emit('mannequin:undress', { ...at, slot: taken.slot, id: taken.stack.id, metal: metalOf(taken.stack.id) });
    return true;
  }
  const pose = nextPose(be);
  events.emit('mannequin:pose', { ...at, pose });
  return true;
});

function giveBack(player, stack, x, y, z) {
  const { id, count = 1, damage = 0, ench = null, ...extra } = stack;
  const left = player.inventory.add(id, count, damage, ench, Object.keys(extra).length ? extra : null);
  if (left > 0 && player.spawnDrop) player.spawnDrop(x + 0.5, y + 1, z + 0.5, { ...stack, count: left });
}
