// Mobilier (lot 3b) : pancartes, pancartes suspendues, étagères, bannières, coussins, pot de fleurs,
// vase décoré, tableau, cadres, échafaudage, botte et lit de paille.
//
//  - Pancartes : posées au sol (tournées vers le joueur) ou contre un mur ; l'écran d'écriture s'ouvre à
//    la pose et au clic droit (événement « sign:edit », écouté par main.js).
//  - Cadre : clic droit avec un objet, il l'expose ; main vide, on le reprend.
//  - Étagère : trois objets exposés, posés et repris un à un.
//  - Pot de fleurs : une fleur, une pousse ou un champignon ; main vide, on la reprend.
//  - Tableau : un motif tiré de la position, sur un mur.
//  - Échafaudage : on y grimpe comme à une échelle. Lit de paille : on y dort comme dans un lit.
// Le dessin du texte, des objets et des tableaux est dans src/render/blockDecor.js.
import { registerShape, registerPlacement, registerUse, registerBreak, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS, BASES, withState } from '../world/blocks.js';
import { modelBoxes, OPPOSITE } from '../world/mesher.js';
import { lookFacing } from './blocks-behaviors.js';
import { containerAt } from './voltite-machines.js';
import { useBed } from './simulation-hooks.js';
import { events } from '../events.js';

const def = (num) => BLOCK_DEFS[num];
const one = (ctx, num) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num }];
const SIGNS = new Set(['sign', 'hanging_sign']);

/** Direction horizontale de la face visée, ou null (dessus, dessous). */
function sideOf(face) {
  if (!face || face.y) return null;
  if (face.x) return face.x > 0 ? 'e' : 'w';
  return face.z > 0 ? 's' : 'n';
}
function face6(face) {
  if (!face) return 'up';
  if (face.y) return face.y > 0 ? 'up' : 'down';
  return sideOf(face);
}
const toward = (ctx) => OPPOSITE[lookFacing(ctx.yaw)];

// --- Pose ---------------------------------------------------------------------------------------

// Pancartes et bannières : contre la face visée d'un mur, sinon debout et tournées vers le joueur.
for (const model of ['sign', 'banner']) {
  registerPlacement(model, (ctx) => {
    const side = sideOf(ctx.face);
    if (side) return one(ctx, withState(ctx.num, { facing: side, mur: true }));
    if (ctx.face?.y < 0) return null;
    return one(ctx, withState(ctx.num, { facing: toward(ctx), mur: false }));
  });
}
for (const model of ['hanging_sign', 'shelf', 'vase']) registerPlacement(model, (ctx) => one(ctx, withState(ctx.num, { facing: toward(ctx) })));
registerPlacement('frame', (ctx) => one(ctx, withState(ctx.num, { facing: face6(ctx.face) })));

/** Motif d'un tableau selon sa position (toujours le même au même endroit). */
export function paintingMotif(x, y, z) {
  let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) % 8;
}
registerPlacement('painting', (ctx) => {
  const side = sideOf(ctx.face);
  if (!side) return null; // seulement sur un mur
  return one(ctx, withState(ctx.num, { facing: side, motif: paintingMotif(ctx.x, ctx.y, ctx.z) }));
});

// Pancarte posée par le joueur : on écrit tout de suite.
events.on('block:place', (e) => {
  if (e.by !== 'player' || !SIGNS.has(def(e.num)?.model)) return;
  events.emit('sign:edit', { x: e.x, y: e.y, z: e.z });
});

// --- Formes ---------------------------------------------------------------------------------------

const boxes = (n) => modelBoxes(def(n)).map((b) => b.slice(0, 6));
const box = (...b) => () => [b.map((v) => v / 16)];
for (const model of ['sign', 'hanging_sign', 'banner', 'painting', 'frame']) registerShape(model, { collision: () => [], selection: boxes });
registerShape('shelf', { collision: boxes });
registerShape('cushion', { collision: box(1, 0, 1, 15, 5, 15) });
registerShape('pot', { collision: boxes });
registerShape('vase', { collision: box(4, 0, 4, 12, 15, 12) });
registerShape('scaffold', { collision: () => [], selection: box(0, 0, 0, 16, 16, 16) });
registerShape('straw_bed', { collision: box(0, 0, 0, 16, 5, 16) });
resetShapeCache();

// --- Clic droit ------------------------------------------------------------------------------------

const held = (player) => player?.selectedStack ?? null;
function consume(player) {
  if (player && !player.creative) player.inventory.removeFrom(player.selected, 1);
}
function drop(player, x, y, z, stack) {
  const g = globalThis.blokara;
  const p = player ?? g?.player;
  if (p?.spawnDrop) p.spawnDrop(x, y, z, stack);
  else g?.entities?.spawnItem?.(x, y, z, stack);
}

for (const model of SIGNS) {
  registerUse(model, ({ x, y, z }) => { events.emit('sign:edit', { x, y, z }); return true; });
}

/** Pose l'objet tenu dans la première case vide (true) ; sinon, main vide, reprend le dernier posé. */
function showcase({ world, player, x, y, z }) {
  const be = containerAt(world, x, y, z);
  if (!be) return false;
  const s = held(player);
  if (s) {
    const i = be.slots.findIndex((v) => !v);
    if (i < 0) return true;
    const { count: _c, ...rest } = s;
    be.slots[i] = { ...rest, count: 1 };
    consume(player);
    events.emit('decor:change', { x, y, z });
    return true;
  }
  for (let i = be.slots.length - 1; i >= 0; i--) {
    if (!be.slots[i]) continue;
    drop(player, x + 0.5, y + 0.5, z + 0.5, be.slots[i]);
    be.slots[i] = null;
    events.emit('decor:change', { x, y, z });
    return true;
  }
  return false;
}
registerUse('frame', showcase);
registerUse('shelf', showcase);

registerUse('pot', ({ world, player, x, y, z, num }) => {
  const st = def(num).state;
  const s = held(player);
  const plants = BASES[def(num).key]?.states?.plante ?? [];
  if (st.plante === 'vide' && s && plants.includes(s.id)) {
    world.setBlock(x, y, z, withState(num, { plante: s.id }));
    consume(player);
    return true;
  }
  if (st.plante !== 'vide' && !s) {
    world.setBlock(x, y, z, withState(num, { plante: 'vide' }));
    drop(player, x + 0.5, y + 0.6, z + 0.5, { id: st.plante, count: 1 });
    return true;
  }
  return false;
});
registerBreak('pot', ({ player, x, y, z, num }) => {
  const p = def(num).state.plante;
  if (p && p !== 'vide') drop(player, x + 0.5, y + 0.5, z + 0.5, { id: p, count: 1 });
});

registerUse('straw_bed', (ctx) => { useBed(ctx); return true; });
