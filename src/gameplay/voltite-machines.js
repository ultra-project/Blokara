// Machines de voltite (suite de src/gameplay/voltite.js) : comparateur, entonnoir, distributeur,
// lanceur, coffre piégé, rails détecteur et déclencheur, cible, ampoules en cuivre, crochet et fil de
// détente.
//
//  - Comparateur : sa sortie (devant) recopie le courant reçu derrière, ou mesure le remplissage du
//    bloc à contenu placé derrière (directement ou à travers un bloc plein). Les côtés (fil, répéteur,
//    comparateur, bloc de voltite) le retiennent : en mode comparaison, il s'éteint si un côté est plus
//    fort ; en mode soustraction (clic droit, plot avant allumé), il retire le courant des côtés.
//  - Entonnoir : toutes les 8 ticks, il pousse un objet vers le bloc à contenu visé par son bec, puis
//    en tire un du bloc au-dessus (ou ramasse les objets posés dessus). Alimenté, il se bloque.
//  - Distributeur et lanceur : au front montant du courant, une case au hasard part par la bouche. Le
//    lanceur lâche l'objet (ou le range dans le bloc à contenu devant lui) ; le distributeur s'en sert :
//    flèches tirées, seaux vidés ou remplis, dynamite allumée, briquet, poudre d'os, œufs d'apparition.
//  - Coffre piégé : alimente tout autour (et fortement le bloc dessous) tant qu'il est ouvert.
//  - Rail détecteur : alimenté sous un wagonnet. Rail déclencheur : alimenté, il fait descendre le
//    passager du wagonnet qui passe dessus.
//  - Cible : une flèche plantée l'alimente 1 s, d'autant plus fort que le tir est proche du centre.
//  - Ampoule en cuivre : chaque front montant du courant l'allume ou l'éteint ; la patine baisse sa
//    lumière (15, 12, 8, 4).
//  - Crochet et fil de détente : une ficelle tendue entre deux crochets face à face (40 blocs au
//    plus) ; quand quelqu'un passe sur le fil, les deux crochets s'alimentent.
import { registerShape, registerPlacement, registerUse, registerScheduledTick, resetShapeCache, useBlock } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BASES, withState, isLiquid } from '../world/blocks.js';
import { DIRS6, OPPOSITE6, isWire, DIR_NAMES, modelBoxes } from '../world/mesher.js';
import { lookFacing, currentWorld } from './blocks-behaviors.js';
import { getItem, maxStack } from '../items/items.js';
import { smeltResult, fuelValue } from './crafting.js';
import { INGREDIENTS } from './potions.js';
import { CONTAINER_TYPES } from './BlockEntities.js';
import {
  powerFrom, inputPower, isConductor, emitPower, setPowerState, schedule, neighbor, sideOf, one, lookFacing6,
  onVoltiteFrame, pressPlate, ignite, explosiveKey,
} from './voltite.js';
import { events } from '../events.js';

const def = (num) => BLOCK_DEFS[num];
const AIR = BLOCK.AIR;
const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];
const posKey = (x, y, z) => `${x},${y},${z}`;
const now = (world) => world.simulation?.tickCount ?? 0;

/** Entités de bloc du monde courant (coffres, fourneaux…), ou celles passées par les tests. */
let testEntities = null;
export function setMachineBlockEntities(be) { testEntities = be; }
const blockEntities = () => testEntities ?? globalThis.blokara?.player?.blockEntities ?? globalThis.blokara?.blockEntities ?? null;

/** Contenu (entité de bloc) du bloc en (x, y, z), créé au besoin ; null si ce n'est pas un bloc à contenu. */
export function containerAt(world, x, y, z) {
  const num = world.getBlock(x, y, z);
  if (!CONTAINER_TYPES[num]) return null;
  return blockEntities()?.ensure(x, y, z, num) ?? null;
}

// --- Comparateur -----------------------------------------------------------------------------------------

/** Remplissage d'un contenu en courant 0..15 (vide : 0 ; une seule chose : au moins 1). */
export function fullness(be) {
  const slots = be?.slots;
  if (!slots?.length) return 0;
  let sum = 0, any = false;
  for (const s of slots) if (s) { sum += s.count / maxStack(s.id); any = true; }
  return any ? Math.floor(1 + (sum / slots.length) * 14) : 0;
}

/** Mesures d'autres blocs (gâteau, composteur… dans les lots suivants) : clé → (world, x, y, z, num) → 0..15. */
export const COMPARATOR_READERS = {};

function readBlock(world, x, y, z) {
  const num = world.getBlock(x, y, z);
  const d = def(num);
  if (!d) return null;
  if (COMPARATOR_READERS[d.key]) return COMPARATOR_READERS[d.key](world, x, y, z, num);
  if (CONTAINER_TYPES[num]) return fullness(containerAt(world, x, y, z));
  return null;
}

/** Courant que reçoit l'arrière du comparateur, et s'il mesure un contenu (il se relit alors souvent). */
function comparatorRear(world, x, y, z, facing) {
  const back = OPPOSITE6[facing];
  const [bx, by, bz] = neighbor(world, x, y, z, back);
  let power = powerFrom(world, x, y, z, back);
  const direct = readBlock(world, bx, by, bz);
  if (direct !== null) return { power: Math.max(power, direct), reads: true };
  // À travers un bloc plein : le contenu juste derrière.
  if (power < 15 && isConductor(world.getBlock(bx, by, bz))) {
    const [cx, cy, cz] = neighbor(world, bx, by, bz, back);
    const behind = readBlock(world, cx, cy, cz);
    if (behind !== null) return { power: Math.max(power, behind), reads: true };
  }
  return { power, reads: false };
}

/** Courant d'un côté du comparateur : seulement les fils, répéteurs, comparateurs et blocs de voltite. */
function sideInput(world, x, y, z, k) {
  const [nx, ny, nz] = neighbor(world, x, y, z, k);
  const n = world.getBlock(nx, ny, nz);
  const d = def(n);
  if (!d) return 0;
  if (isWire(n)) return d.state.power;
  if (d.key === 'bloc_voltite') return 15;
  if (d.model === 'repeater' || d.model === 'comparator') return emitPower(world, nx, ny, nz, n, OPPOSITE6[k]);
  return 0;
}

const SIDES_OF = { n: ['e', 'w'], s: ['e', 'w'], e: ['n', 's'], w: ['n', 's'] };

/** Sortie d'un comparateur selon son mode. */
export function comparatorOutput(mode, rear, side) {
  if (mode === 'subtract') return Math.max(0, rear - side);
  return rear >= side ? rear : 0;
}

registerScheduledTick('comparateur_voltite', ({ world, x, y, z, num }) => {
  const st = def(num).state;
  const rear = comparatorRear(world, x, y, z, st.facing);
  const side = Math.max(...SIDES_OF[st.facing].map((k) => sideInput(world, x, y, z, k)));
  const power = comparatorOutput(st.mode, rear.power, side);
  if (power !== st.power) setPowerState(world, x, y, z, withState(num, { power }));
  // Un contenu change sans prévenir ses voisins : on le relit toutes les demi-secondes.
  if (rear.reads) schedule(world, x, y, z, 10);
});

registerUse('comparateur_voltite', ({ world, x, y, z, num }) => {
  const mode = def(num).state.mode === 'compare' ? 'subtract' : 'compare';
  world.setBlock(x, y, z, withState(num, { mode }));
  schedule(world, x, y, z, 1);
  events.emit('voltite:click', { x, y, z });
  return true;
});

// --- Transferts d'objets -------------------------------------------------------------------------------

const same = (a, b) => a && b && a.id === b.id && (a.damage ?? 0) === (b.damage ?? 0) && !a.ench && !b.ench && !a.contents && !b.contents;

/** Cases d'un contenu où un objet peut entrer, selon le côté d'arrivée ('down' : par le dessus). */
function insertSlots(be, stack, from) {
  if (be.type === 'mannequin' || be.type === 'balise') return [];
  if (be.type === 'fourneau') {
    if (from === 'down') return smeltResult(stack.id) ? [0] : [];
    return fuelValue(stack.id) > 0 ? [1] : [];
  }
  if (be.type === 'alambic') {
    if (from === 'down') return INGREDIENTS.has(stack.id) ? [3] : [];
    if (stack.id === 'poudre_flambeur') return [4];
    return getItem(stack.id)?.kind === 'potion' ? [0, 1, 2] : [];
  }
  return be.slots.map((_, i) => i);
}

/** Cases d'où un entonnoir placé dessous peut tirer. */
function extractSlots(be) {
  if (be.type === 'fourneau') return [2];
  if (be.type === 'alambic' || be.type === 'mannequin') return [];
  return be.slots.map((_, i) => i);
}

/** Range un exemplaire de `stack` dans `be` (côté d'arrivée `from`). Rend true si c'est fait. */
export function insertOne(be, stack, from = 'down') {
  const one1 = { ...stack, count: 1 };
  const slots = insertSlots(be, stack, from);
  const limit = be.type === 'alambic' && slots[0] === 0 ? 1 : maxStack(stack.id);
  for (const i of slots) {
    const s = be.slots[i];
    if (same(s, one1) && s.count < limit) { s.count++; return true; }
  }
  for (const i of slots) if (!be.slots[i]) { be.slots[i] = one1; return true; }
  return false;
}

/** Retire un exemplaire de la case `i`. */
function takeOne(be, i) {
  const s = be.slots[i];
  const out = { ...s, count: 1 };
  s.count--;
  if (s.count <= 0) be.slots[i] = null;
  return out;
}

// --- Entonnoir ------------------------------------------------------------------------------------------

export const HOPPER_TICKS = 8;

/** Un pas d'entonnoir : pousse un objet vers son bec, puis en tire un d'au-dessus. Rend ce qui a bougé. */
export function hopperStep(world, x, y, z) {
  const num = world.getBlock(x, y, z);
  const st = def(num).state;
  const self = containerAt(world, x, y, z);
  if (!self) return 0;
  let moved = 0;
  // 1. Pousser vers le bloc visé.
  const [tx, ty, tz] = neighbor(world, x, y, z, st.facing);
  const target = containerAt(world, tx, ty, tz);
  if (target) {
    const from = st.facing === 'down' ? 'down' : OPPOSITE6[st.facing];
    for (let i = 0; i < self.slots.length; i++) {
      const s = self.slots[i];
      if (s && insertOne(target, s, from === 'up' ? 'down' : from)) { takeOne(self, i); moved++; break; }
    }
  }
  // 2. Tirer du bloc au-dessus, ou ramasser ce qui est posé dessus.
  const above = containerAt(world, x, y + 1, z);
  if (above) {
    for (const i of extractSlots(above)) {
      const s = above.slots[i];
      if (s && insertOne(self, s, 'up')) { takeOne(above, i); moved++; break; }
    }
  } else {
    const items = globalThis.blokara?.entities?.items ?? [];
    for (const it of items) {
      const p = it.position;
      if (it.removed || !p || p.x < x || p.x >= x + 1 || p.z < z || p.z >= z + 1 || p.y < y + 0.6 || p.y > y + 1.9) continue;
      const stack = it.stack;
      while (stack.count > 0 && insertOne(self, stack, 'up')) { stack.count--; moved++; }
      if (stack.count <= 0) it.removed = true;
      break;
    }
  }
  return moved;
}

registerScheduledTick('entonnoir', ({ world, x, y, z, num }) => {
  const powered = inputPower(world, x, y, z) > 0;
  if (powered !== def(num).state.powered) world.setBlock(x, y, z, withState(num, { powered }));
  if (powered) return; // bloqué : le prochain changement de courant le réveille
  hopperStep(world, x, y, z);
  schedule(world, x, y, z, HOPPER_TICKS);
});

// --- Distributeur et lanceur --------------------------------------------------------------------------

const DISPENSE_ACTIONS = {};
/** Ce que fait le distributeur d'un objet ; rend true s'il a consommé l'exemplaire (sinon il est lâché). */
export function registerDispense(id, fn) { DISPENSE_ACTIONS[id] = fn; }

function spitItem(world, x, y, z, facing, stack) {
  const d = DIRS6[facing];
  const entities = globalThis.blokara?.entities;
  const px = x + 0.5 + d[0] * 0.7, py = y + 0.5 + d[1] * 0.7 - (d[1] === 0 ? 0.15 : 0), pz = z + 0.5 + d[2] * 0.7;
  entities?.spawnItem?.(px, py, pz, stack, { velocity: { x: d[0] * 3 + (Math.random() - 0.5) * 0.4, y: d[1] * 3 + 1, z: d[2] * 3 + (Math.random() - 0.5) * 0.4 } });
  events.emit('dispenser:drop', { x, y, z, facing, id: stack.id });
}

const placeLiquid = (world, x, y, z, key) => {
  const here = world.getBlock(x, y, z);
  if (here !== AIR && !isLiquid(here) && !def(here)?.replaceable) return false;
  if (!world.setBlock(x, y, z, BLOCK_DEFS[BASES[key].first].num)) return false;
  events.emit('block:place', { x, y, z, num: world.getBlock(x, y, z), by: 'dispenser', world });
  return true;
};
registerDispense('seau_eau', (c) => placeLiquid(c.world, c.tx, c.ty, c.tz, 'eau') && c.replace({ id: 'seau', count: 1 }));
registerDispense('seau_lave', (c) => placeLiquid(c.world, c.tx, c.ty, c.tz, 'lave') && c.replace({ id: 'seau', count: 1 }));
registerDispense('seau', (c) => {
  const d = def(c.world.getBlock(c.tx, c.ty, c.tz));
  if (!d?.liquid || d.state.level || d.state.falling) return false;
  const full = d.key === 'eau' ? 'seau_eau' : d.key === 'lave' ? 'seau_lave' : null;
  if (!full || !c.world.setBlock(c.tx, c.ty, c.tz, AIR)) return false;
  return c.replace({ id: full, count: 1 });
});
registerDispense('fleche', (c) => {
  const entities = globalThis.blokara?.entities;
  if (!entities?.dispenseArrow) return false;
  const d = DIRS6[c.facing];
  entities.dispenseArrow({ x: c.x + 0.5 + d[0] * 0.7, y: c.y + 0.5 + d[1] * 0.7, z: c.z + 0.5 + d[2] * 0.7 }, { x: d[0], y: d[1] + 0.1, z: d[2] });
  events.emit('dispenser:shoot', { x: c.x, y: c.y, z: c.z });
  return true;
});
registerDispense('dynamite', (c) => {
  if (c.world.getBlock(c.tx, c.ty, c.tz) !== AIR || !c.world.setBlock(c.tx, c.ty, c.tz, BLOCK.DYNAMITE)) return false;
  ignite(c.world, c.tx, c.ty, c.tz);
  return true;
});
registerDispense('briquet', (c) => {
  const n = c.world.getBlock(c.tx, c.ty, c.tz);
  if (explosiveKey(n)) { ignite(c.world, c.tx, c.ty, c.tz); return c.keep(); }
  const entities = globalThis.blokara?.entities;
  if (n === AIR && entities?.ignite) { entities.ignite(c.tx, c.ty, c.tz); return c.keep(); }
  return c.keep(); // le briquet reste dans le distributeur, même s'il n'allume rien
});
const GROWABLE = new Set(['cross', 'crop', 'bamboo', 'cactus']);
registerDispense('poudre_os', (c) => {
  const num = c.world.getBlock(c.tx, c.ty, c.tz);
  const d = def(num);
  if (!d || !(GROWABLE.has(d.model) || d.key === 'bloc_herbe' || d.key.startsWith('pousse_'))) return c.keep();
  const fake = { heldItem: getItem('poudre_os'), creative: true, sneaking: false, inventory: null, world: c.world };
  useBlock({ world: c.world, player: fake, x: c.tx, y: c.ty, z: c.tz, num });
  return true;
});

/** Le distributeur (ou le lanceur) en (x, y, z) envoie une case au hasard. Rend l'objet envoyé, ou null. */
export function dispense(world, x, y, z, rng = Math.random) {
  const num = world.getBlock(x, y, z);
  const d = def(num);
  const be = containerAt(world, x, y, z);
  if (!be) return null;
  const full = be.slots.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
  if (!full.length) { events.emit('voltite:click', { x, y, z, fail: true }); return null; }
  const i = full[Math.floor(rng() * full.length)];
  const stack = be.slots[i];
  const facing = d.state.facing;
  const [tx, ty, tz] = neighbor(world, x, y, z, facing);
  // Lanceur devant un bloc à contenu : il y range l'objet.
  if (d.key === 'lanceur') {
    const target = containerAt(world, tx, ty, tz);
    if (target) return insertOne(target, stack, OPPOSITE6[facing]) ? takeOne(be, i) : null;
    spitItem(world, x, y, z, facing, takeOne(be, i));
    return stack;
  }
  const egg = getItem(stack.id)?.spawns;
  let replaced = null, kept = false;
  const ctx = {
    world, x, y, z, tx, ty, tz, facing, stack,
    replace: (st) => { replaced = st; return true; },
    keep: () => { kept = true; return true; },
  };
  const action = egg ? () => !!globalThis.blokara?.entities?.spawnFromEgg?.(egg, tx + 0.5, ty, tz + 0.5, null) : DISPENSE_ACTIONS[stack.id];
  if (action && action(ctx)) {
    const used = { ...stack, count: 1 };
    if (kept) return used;
    if (replaced && stack.count === 1) be.slots[i] = replaced;
    else {
      takeOne(be, i);
      if (replaced && !insertOne(be, replaced, 'n')) spitItem(world, x, y, z, facing, replaced);
    }
    return used;
  }
  const out = takeOne(be, i);
  spitItem(world, x, y, z, facing, out);
  return out;
}

for (const key of ['distributeur', 'lanceur']) {
  registerScheduledTick(key, ({ world, x, y, z, num }) => {
    const powered = inputPower(world, x, y, z) > 0;
    const st = def(num).state;
    if (powered === st.triggered) return;
    world.setBlock(x, y, z, withState(num, { triggered: powered }));
    if (powered) dispense(world, x, y, z);
  });
}

// --- Coffre piégé -----------------------------------------------------------------------------------------

/** Coffres piégés ouverts ("x,y,z" → entité de bloc). */
const openTrapped = new Map();
events.on('container:open', (e) => {
  const world = e.world ?? currentWorld();
  if (!world || def(e.num)?.key !== 'coffre_piege') return;
  // Grand coffre piégé : les deux moitiés émettent tant que l'écran est ouvert.
  for (const h of e.halves ?? [e]) {
    openTrapped.set(posKey(h.x, h.y, h.z), e.be);
    const num = world.getBlock(h.x, h.y, h.z);
    if (!def(num).state.powered) setPowerState(world, h.x, h.y, h.z, withState(num, { powered: true }));
    schedule(world, h.x, h.y, h.z, 10);
  }
});
registerScheduledTick('coffre_piege', ({ world, x, y, z, num }) => {
  const k = posKey(x, y, z);
  const be = openTrapped.get(k);
  const screen = globalThis.blokara?.screen;
  if (be && screen?.isOpen && screen.be === be) { schedule(world, x, y, z, 10); return; }
  openTrapped.delete(k);
  if (def(num).state.powered) setPowerState(world, x, y, z, withState(num, { powered: false }));
});

// --- Rails -------------------------------------------------------------------------------------------------

registerScheduledTick('rail_declencheur', ({ world, x, y, z, num }) => {
  const powered = inputPower(world, x, y, z) > 0;
  if (powered !== def(num).state.powered) world.setBlock(x, y, z, withState(num, { powered }));
});

onVoltiteFrame(({ world, entities }) => {
  for (const v of entities?.vehicles ?? []) {
    if (v.removed || v.type !== 'wagonnet' || !v.position) continue;
    const x = Math.floor(v.position.x), y = Math.floor(v.position.y + 0.1), z = Math.floor(v.position.z);
    const d = def(world.getBlock(x, y, z));
    if (d?.key === 'rail_detecteur') pressPlate(world, x, y, z);
    else if (d?.key === 'rail_declencheur' && d.state.powered && v.rider) v.rider.dismount?.();
  }
});

// --- Cible ------------------------------------------------------------------------------------------------

/** Courant d'une cible touchée en `hit` (coordonnées monde) sur la face d'où vient le tir `dir`. */
export function targetPower(x, y, z, hit, dir) {
  const fx = hit.x - x - 0.5, fy = hit.y - y - 0.5, fz = hit.z - z - 0.5;
  // Distance au centre de la face touchée (l'axe le plus parcouru par la flèche est ignoré).
  const ax = Math.abs(dir.x), ay = Math.abs(dir.y), az = Math.abs(dir.z);
  const off = ax >= ay && ax >= az ? Math.max(Math.abs(fy), Math.abs(fz))
    : ay >= az ? Math.max(Math.abs(fx), Math.abs(fz)) : Math.max(Math.abs(fx), Math.abs(fy));
  return Math.max(1, Math.min(15, Math.ceil(15 * (1 - Math.min(1, off / 0.5)))));
}
export const TARGET_TICKS = 20;
events.on('arrow:stuck', (e) => {
  const world = currentWorld();
  if (!world) return;
  const num = world.getBlock(e.x, e.y, e.z);
  if (def(num)?.key !== 'cible') return;
  const power = targetPower(e.x, e.y, e.z, e.hit, e.dir);
  setPowerState(world, e.x, e.y, e.z, withState(num, { power }));
  world.simulation?.cancelTick?.(e.x, e.y, e.z);
  schedule(world, e.x, e.y, e.z, TARGET_TICKS);
  events.emit('voltite:click', { x: e.x, y: e.y, z: e.z });
});
registerScheduledTick('cible', ({ world, x, y, z, num }) => {
  if (def(num).state.power) setPowerState(world, x, y, z, withState(num, { power: 0 }));
});

// --- Ampoules en cuivre ---------------------------------------------------------------------------------

function bulbTick({ world, x, y, z, num }) {
  const st = def(num).state;
  const powered = inputPower(world, x, y, z) > 0;
  if (powered === st.powered) return;
  // Front montant : bascule. Front descendant : rien (elle garde son état).
  const lit = powered ? !st.lit : st.lit;
  world.setBlock(x, y, z, withState(num, { powered, lit }));
  if (lit !== st.lit) events.emit('voltite:click', { x, y, z });
}
for (const b of Object.values(BASES)) if (b.key.startsWith('ampoule_cuivre')) registerScheduledTick(b.key, bulbTick);

// --- Crochet et fil de détente ---------------------------------------------------------------------------

/** Portée d'un fil de détente entre deux crochets. */
export const TRIPWIRE_MAX = 40;
const axisOf = (k) => (k === 'e' || k === 'w' ? 'x' : 'z');

/** Fil tendu devant un crochet : ses cases, et s'il finit sur un crochet qui lui fait face. */
export function hookLine(world, x, y, z, facing) {
  const d = DIRS6[facing];
  const cells = [];
  for (let i = 1; i <= TRIPWIRE_MAX + 1; i++) {
    const cx = x + d[0] * i, cz = z + d[2] * i;
    const n = world.getBlock(cx, y, cz);
    const nd = def(n);
    if (nd?.key === 'fil_detente' && nd.state.axis === axisOf(facing)) { cells.push([cx, y, cz, n]); continue; }
    if (nd?.key === 'crochet' && nd.state.facing === OPPOSITE6[facing] && cells.length) return { cells, complete: true, end: [cx, y, cz] };
    break;
  }
  return { cells, complete: false, end: null };
}

registerScheduledTick('crochet', ({ world, x, y, z, num }) => {
  const st = def(num).state;
  const line = hookLine(world, x, y, z, st.facing);
  const powered = line.complete && line.cells.some(([, , , n]) => def(n).state.powered);
  if (powered !== st.powered) {
    setPowerState(world, x, y, z, withState(num, { powered }));
    events.emit('voltite:click', { x, y, z });
  }
});

/** Réveille les crochets aux deux bouts du fil qui passe par (x, y, z). */
function wakeHooks(world, x, y, z, axis) {
  const dirs = axis === 'x' ? ['e', 'w'] : ['n', 's'];
  for (const k of dirs) {
    const d = DIRS6[k];
    for (let i = 1; i <= TRIPWIRE_MAX + 1; i++) {
      const cx = x + d[0] * i, cz = z + d[2] * i;
      const nd = def(world.getBlock(cx, y, cz));
      if (nd?.key === 'fil_detente') continue;
      if (nd?.key === 'crochet') schedule(world, cx, y, cz, 1);
      break;
    }
  }
}
for (const name of ['voltite:pressed', 'voltite:released']) {
  events.on(name, (e) => {
    const d = def(e.num);
    if (d?.key === 'fil_detente') wakeHooks(e.world, e.x, e.y, e.z, d.state.axis);
  });
}
// Couper le fil (ou le casser) réveille aussi les crochets.
events.on('block:break', (e) => {
  const d = def(e.num);
  const world = e.world ?? currentWorld();
  if (d?.key === 'fil_detente' && world) wakeHooks(world, e.x, e.y, e.z, d.state.axis);
});

onVoltiteFrame(({ world, player, entities }) => {
  const trip = (p) => {
    if (!p) return;
    const x = Math.floor(p.x), y = Math.floor(p.y + 0.05), z = Math.floor(p.z);
    if (def(world.getBlock(x, y, z))?.key === 'fil_detente') pressPlate(world, x, y, z);
  };
  if (player && !player.dead && !player.flying && !player.creativeFlying) trip(player.position);
  for (const m of entities?.mobs ?? []) if (m.alive !== false) trip(m.position);
});

// --- Pose -------------------------------------------------------------------------------------------------

registerPlacement('comparator', (ctx) => one(ctx, withState(ctx.num, { facing: lookFacing(ctx.yaw), power: 0, mode: 'compare' })));
// Entonnoir : le bec vers le bloc visé (sur le côté), sinon vers le bas.
registerPlacement('hopper', (ctx) => {
  const side = sideOf(ctx.face);
  return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: side ? OPPOSITE6[side] : 'down', powered: false }) }];
});
// Distributeur, lanceur : la bouche vers le poseur.
registerPlacement('dispenser', (ctx) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: OPPOSITE6[lookFacing6(ctx.yaw, ctx.player?.pitch ?? 0)], triggered: false }) }]);
// Crochet : seulement contre un mur ; le fil part devant lui.
registerPlacement('hook', (ctx) => {
  const side = sideOf(ctx.face);
  return side ? one(ctx, withState(ctx.num, { facing: side, powered: false })) : null;
});
// Fil de détente : dans l'axe des crochets ou des fils voisins, sinon dans le sens du regard.
registerPlacement('tripwire', (ctx) => {
  const { world, x, y, z } = ctx;
  let axis = null;
  for (const k of DIR_NAMES) {
    const d = DIRS6[k];
    const nd = def(world.getBlock(x + d[0], y, z + d[2]));
    if ((nd?.key === 'crochet' && nd.state.facing === OPPOSITE6[k]) || (nd?.key === 'fil_detente' && nd.state.axis === axisOf(k))) { axis = axisOf(k); break; }
  }
  axis ??= axisOf(lookFacing(ctx.yaw));
  return one(ctx, withState(ctx.num, { axis, powered: false }));
});

// --- Formes -----------------------------------------------------------------------------------------------

registerShape('comparator', { collision: () => [B(0, 0, 0, 16, 2, 16)] });
registerShape('hopper', { collision: () => [B(0, 10, 0, 16, 16, 16), B(4, 4, 4, 12, 10, 12)] });
registerShape('dispenser', { collision: () => [B(0, 0, 0, 16, 16, 16)] });
registerShape('target', { collision: () => [B(0, 0, 0, 16, 16, 16)] });
registerShape('hook', { selection: (n) => modelBoxes(def(n)).map((b) => b.slice(0, 6)) });
registerShape('tripwire', { selection: () => [B(0, 0, 0, 16, 2, 16)] });
resetShapeCache();
