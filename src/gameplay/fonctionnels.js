// Blocs fonctionnels (lot 3) : pose orientée, formes et clic droit.
//
//  - Pupitre : on y pose un livre (clic droit) ; main vide, on le reprend.
//  - Chaudron : seaux d'eau et de lave, fioles (une fiole d'eau = un tiers du chaudron).
//  - Tourne-disque : on y glisse un disque, il joue ; un second clic l'éjecte.
//  - Cloche : sonne au clic droit et quand une flèche la touche.
//  - Feu de camp : cuit jusqu'à 4 aliments crus posés dessus (30 s), les rend cuits à côté. La pelle
//    l'éteint, le briquet le rallume. Allumé, il brûle qui marche dessus.
//  - Bougies : jusqu'à 4 de la même couleur dans une case ; le briquet les allume, la main vide les éteint.
//  - Bibliothèque sculptée : 6 emplacements de livres, remplis ou vidés un à un.
// Les écrans (tailleur de pierre, meule, enclume, table de forge) sont dans stations.js.
import { registerShape, registerPlacement, registerUse, registerBreak, registerScheduledTick, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { modelBoxes, OPPOSITE } from '../world/mesher.js';
import { lookFacing, canSurvive, currentWorld } from './blocks-behaviors.js';
import { smeltResult } from './crafting.js';
import { getItem } from '../items/items.js';
import { containerAt, COMPARATOR_READERS } from './voltite-machines.js';
import { events } from '../events.js';

const def = (num) => BLOCK_DEFS[num];
const one = (ctx, num) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num }];

/** Cuisson d'un aliment au feu de camp, en ticks (30 s). */
export const CAMPFIRE_COOK_TICKS = 600;
const CAMPFIRE_STEP = 20;
export const BOOKSHELF_SLOTS = 6;

// --- Pose ---------------------------------------------------------------------------------------

// Stations et cloche : tournées vers le joueur.
for (const model of ['stonecutter', 'grindstone', 'anvil', 'lectern', 'bell']) {
  registerPlacement(model, (ctx) => one(ctx, withState(ctx.num, { facing: OPPOSITE[lookFacing(ctx.yaw)] })));
}

/** Nom de la face visée (6 directions), ou 'up'. */
function face6(face) {
  if (!face) return 'up';
  if (face.y > 0) return 'up';
  if (face.y < 0) return 'down';
  if (face.x > 0) return 'e';
  if (face.x < 0) return 'w';
  return face.z > 0 ? 's' : 'n';
}
// Paratonnerre, baguette lumineuse : dans l'axe de la face visée.
registerPlacement('rod', (ctx) => one(ctx, withState(ctx.num, { facing: face6(ctx.face) })));

// Bougies : une de plus dans la case si c'est la même couleur ; sinon, posée seule sur un support.
registerPlacement('candle', (ctx) => {
  const here = ctx.world.getBlock(ctx.x, ctx.y, ctx.z);
  const target = ctx.target && ctx.world.getBlock(ctx.target.x, ctx.target.y, ctx.target.z);
  for (const [n, pos] of [[target, ctx.target], [here, ctx]]) {
    if (def(n)?.key === def(ctx.num).key && def(n).state.count < 4) {
      return [{ x: pos.x, y: pos.y, z: pos.z, num: withState(n, { count: def(n).state.count + 1 }) }];
    }
  }
  const num = withState(ctx.num, { count: 1, lit: false });
  return canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z) ? one(ctx, num) : null;
});

// --- Formes -------------------------------------------------------------------------------------

// Les flammes et les liquides ne bloquent pas ; le reste suit les boîtes du modèle.
const SOFT = new Set(['flame', 'water', 'lava', 'wick']);
const solidBoxes = (n) => modelBoxes(def(n)).filter((b) => !SOFT.has(b[6])).map((b) => b.slice(0, 6));
const box = (...b) => () => [b.map((v) => v / 16)];
registerShape('stonecutter', { collision: box(0, 0, 0, 16, 9, 16) });
registerShape('grindstone', { collision: solidBoxes });
registerShape('anvil', { collision: solidBoxes });
registerShape('lectern', { collision: box(0, 0, 0, 16, 15, 16), selection: solidBoxes });
registerShape('cauldron', { collision: solidBoxes, selection: box(0, 0, 0, 16, 16, 16) });
registerShape('bell', { collision: solidBoxes });
registerShape('campfire', { collision: box(0, 0, 0, 16, 7, 16) });
registerShape('candle', { collision: solidBoxes });
registerShape('rod', { collision: solidBoxes });
registerShape('conduit', { collision: solidBoxes });
registerShape('beacon', { collision: box(0, 0, 0, 16, 16, 16) });
registerShape('shellbox', { collision: box(0, 0, 0, 16, 16, 16) });
resetShapeCache();

// --- Outils ---------------------------------------------------------------------------------------

const held = (player) => player?.selectedStack ?? null;
const heldItem = (player) => player?.heldItem ?? (held(player) ? getItem(held(player).id) : null);

function consume(player, n = 1) {
  if (player && !player.creative) player.inventory.removeFrom(player.selected, n);
}

/** Remplace l'objet tenu par `id` (seau rempli, vidé…), ou en donne un de plus si la pile en a plusieurs. */
function swapHeld(player, id) {
  if (!player || player.creative) return;
  const s = held(player);
  if (s && s.count > 1) {
    player.inventory.removeFrom(player.selected, 1);
    const left = player.inventory.add(id, 1);
    if (left) drop(player, player.position.x, player.position.y + 1, player.position.z, id);
  } else player.inventory.set(player.selected, { id, count: 1 });
}

function drop(player, x, y, z, id, count = 1) {
  const g = globalThis.blokara;
  const p = player ?? g?.player;
  if (p?.spawnDrop) p.spawnDrop(x, y, z, { id, count });
  else g?.entities?.spawnItem?.(x, y, z, { id, count });
}

const isBook = (id) => id === 'livre' || id === 'livre_enchante' || id === 'livre_ecrit';
const isDisc = (item) => item?.kind === 'disc' || /^disque_/.test(item?.key ?? '');

// --- Pupitre ----------------------------------------------------------------------------------------

registerUse('pupitre', ({ world, player, x, y, z, num }) => {
  const st = def(num).state;
  const s = held(player);
  if (!st.livre && s && isBook(s.id)) {
    world.setBlock(x, y, z, withState(num, { livre: true }));
    consume(player);
    events.emit('lectern:book', { x, y, z, put: true });
    return true;
  }
  if (st.livre && !s) {
    world.setBlock(x, y, z, withState(num, { livre: false }));
    drop(player, x + 0.5, y + 1.1, z + 0.5, 'livre');
    events.emit('lectern:book', { x, y, z, put: false });
    return true;
  }
  return st.livre; // le pupitre garni ne laisse pas poser contre lui par erreur
});
registerBreak('pupitre', ({ player, x, y, z, num }) => {
  if (def(num).state.livre) drop(player, x + 0.5, y + 0.5, z + 0.5, 'livre');
});
COMPARATOR_READERS.pupitre = (world, x, y, z, num) => (def(num).state.livre ? 15 : 0);

// --- Chaudron ----------------------------------------------------------------------------------------

/** Effet d'un objet tenu sur le chaudron : { num, give, consume } ou null s'il ne se passe rien. */
export function cauldronUse(num, id) {
  const st = def(num).state;
  const empty = st.level === 0 && !st.lave;
  switch (id) {
    case 'seau_eau':
      return { num: withState(num, { level: 3, lave: false }), give: 'seau' };
    case 'seau_lave':
      return empty ? { num: withState(num, { level: 0, lave: true }), give: 'seau' } : null;
    case 'seau':
      if (st.lave) return { num: withState(num, { level: 0, lave: false }), give: 'seau_lave' };
      if (st.level === 3) return { num: withState(num, { level: 0 }), give: 'seau_eau' };
      return null;
    case 'fiole':
      return !st.lave && st.level > 0 ? { num: withState(num, { level: st.level - 1 }), give: 'fiole_eau' } : null;
    case 'fiole_eau':
      return !st.lave && st.level < 3 ? { num: withState(num, { level: st.level + 1 }), give: 'fiole' } : null;
    default:
      return null;
  }
}

registerUse('chaudron', ({ world, player, x, y, z, num }) => {
  const s = held(player);
  const r = s && cauldronUse(num, s.id);
  if (!r) return false;
  world.setBlock(x, y, z, r.num);
  swapHeld(player, r.give);
  events.emit('player:splash', { x: x + 0.5, y: y + 0.8, z: z + 0.5, small: true });
  events.emit('cauldron:use', { x, y, z, from: num, to: r.num, id: s.id });
  return true;
});
COMPARATOR_READERS.chaudron = (world, x, y, z, num) => (def(num).state.lave ? 3 : def(num).state.level);

// --- Tourne-disque ----------------------------------------------------------------------------------

registerUse('tourne_disque', ({ world, player, x, y, z, num }) => {
  const be = containerAt(world, x, y, z);
  if (!be) return false;
  const inside = be.slots[0];
  if (inside) {
    be.slots[0] = null;
    world.setBlock(x, y, z, withState(num, { disque: false }));
    drop(player, x + 0.5, y + 1.1, z + 0.5, inside.id, inside.count);
    events.emit('jukebox:stop', { x, y, z });
    return true;
  }
  const item = heldItem(player);
  if (!isDisc(item)) return false;
  be.slots[0] = { id: held(player).id, count: 1 };
  consume(player);
  world.setBlock(x, y, z, withState(num, { disque: true }));
  events.emit('jukebox:play', { x, y, z, id: be.slots[0].id });
  return true;
});

// --- Cloche -------------------------------------------------------------------------------------------

export function ringBell(world, x, y, z) {
  events.emit('note:play', { x, y, z, note: 6, instrument: 'cloche' });
  events.emit('bell:ring', { x, y, z });
}
registerUse('cloche', ({ world, x, y, z }) => { ringBell(world, x, y, z); return true; });
events.on('arrow:stuck', (e) => {
  const w = currentWorld();
  if (w && def(w.getBlock(e.x, e.y, e.z))?.key === 'cloche') ringBell(w, e.x, e.y, e.z);
});

// --- Feu de camp ----------------------------------------------------------------------------------

/** Ce que donne `id` cuit au feu de camp (les aliments seulement), ou null. */
export function campfireResult(id) {
  if (getItem(id)?.kind !== 'food') return null;
  const out = smeltResult(id);
  const outId = typeof out === 'string' ? out : out?.id;
  return outId && getItem(outId)?.kind === 'food' ? outId : null;
}

const isCampfire = (num) => def(num)?.model === 'campfire';
const isShovel = (item) => item?.tool?.type === 'pelle';

registerUse('campfire', ({ world, player, x, y, z, num }) => {
  const st = def(num).state;
  const item = heldItem(player);
  if (st.lit !== false && isShovel(item)) {
    world.setBlock(x, y, z, withState(num, { lit: false }));
    player?.useDurability?.(player.selected, 1);
    events.emit('campfire:out', { x, y, z });
    return true;
  }
  if (st.lit === false && item?.kind === 'igniter') {
    world.setBlock(x, y, z, withState(num, { lit: true }));
    player?.useDurability?.(player.selected, 1);
    world.simulation?.scheduleTick(x, y, z, CAMPFIRE_STEP);
    events.emit('campfire:lit', { x, y, z, soul: def(num).key === 'feu_de_camp_ames' });
    return true;
  }
  const s = held(player);
  if (!s || !campfireResult(s.id)) return true; // pas d'écran de coffre sur un feu de camp
  return addToCampfire(world, x, y, z, s.id) ? (consume(player), true) : true;
});

/** Pose un aliment cru sur le feu de camp ; false s'il est plein. */
export function addToCampfire(world, x, y, z, id) {
  const be = containerAt(world, x, y, z);
  if (!be) return false;
  const i = be.slots.findIndex((s) => !s);
  if (i < 0) return false;
  be.slots[i] = { id, count: 1 };
  be.cook ??= [0, 0, 0, 0];
  be.cook[i] = 0;
  world.simulation?.scheduleTick(x, y, z, CAMPFIRE_STEP);
  return true;
}

/** Fait avancer la cuisson de `ticks` ; rend les aliments cuits (à lâcher à côté). */
export function stepCampfire(be, ticks) {
  const done = [];
  be.cook ??= [0, 0, 0, 0];
  be.slots.forEach((s, i) => {
    if (!s) return;
    be.cook[i] = (be.cook[i] ?? 0) + ticks;
    if (be.cook[i] < CAMPFIRE_COOK_TICKS) return;
    const out = campfireResult(s.id);
    be.slots[i] = null;
    be.cook[i] = 0;
    if (out) done.push(out);
  });
  return done;
}

for (const key of ['feu_de_camp', 'feu_de_camp_ames']) {
  registerScheduledTick(key, ({ world, x, y, z, num }) => {
    if (!isCampfire(num) || def(num).state.lit === false) return;
    const be = containerAt(world, x, y, z);
    if (!be) return;
    for (const id of stepCampfire(be, CAMPFIRE_STEP)) drop(null, x + 0.5, y + 0.6, z + 0.5, id);
    if (be.slots.some(Boolean)) world.simulation?.scheduleTick(x, y, z, CAMPFIRE_STEP);
  });
}

// --- Bougies ----------------------------------------------------------------------------------------

registerUse('candle', ({ world, player, x, y, z, num }) => {
  const st = def(num).state;
  const item = heldItem(player);
  if (!st.lit && item?.kind === 'igniter') {
    world.setBlock(x, y, z, withState(num, { lit: true }));
    player?.useDurability?.(player.selected, 1);
    return true;
  }
  if (st.lit && !held(player)) {
    world.setBlock(x, y, z, withState(num, { lit: false }));
    return true;
  }
  return false;
});

// --- Bibliothèque sculptée ------------------------------------------------------------------------

registerUse('bibliotheque_sculptee', ({ world, player, x, y, z, num }) => {
  const n = def(num).state.livres;
  const s = held(player);
  if (s && isBook(s.id) && n < BOOKSHELF_SLOTS) {
    world.setBlock(x, y, z, withState(num, { livres: n + 1 }));
    consume(player);
    return true;
  }
  if (!s && n > 0) {
    world.setBlock(x, y, z, withState(num, { livres: n - 1 }));
    drop(player, x + 0.5, y + 0.5, z + 0.5, 'livre');
    return true;
  }
  return false;
});
registerBreak('bibliotheque_sculptee', ({ player, x, y, z, num }) => {
  const n = def(num).state.livres;
  if (n > 0) drop(player, x + 0.5, y + 0.5, z + 0.5, 'livre', n);
});
COMPARATOR_READERS.bibliotheque_sculptee = (world, x, y, z, num) => def(num).state.livres;
