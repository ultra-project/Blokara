// Mécanismes de voltite (l'équivalent des circuits du jeu de référence) : fil de voltite, torche,
// levier, boutons, plaques de pression, lampe, répéteur, observateur, pistons (normal et collant),
// capteur de jour, dynamite, porte et trappe en fer, bloc musical. Les portes, trappes et portillons
// en bois s'ouvrent aussi au courant.
//
// COURANT (0 à 15)
//  - Sources : bloc de voltite (15), levier et bouton enfoncés, plaque pressée, torche allumée,
//    répéteur et observateur allumés (vers leur sortie seulement), capteur de jour (selon le soleil).
//  - Fil : prend le courant le plus fort qu'il reçoit et le transmet aux fils raccordés en perdant 1
//    par bloc (15 blocs de portée). Il alimente le bloc sous lui et ce vers quoi il pointe (ses bras ;
//    un fil sans bras pointe partout, un bras seul file tout droit).
//  - Blocs pleins opaques : « fortement » alimentés par un levier ou un bouton fixé dessus, une plaque
//    posée dessus, une torche dessous, un répéteur ou un observateur qui pointe dedans ; ils alimentent
//    alors tous les mécanismes et fils autour d'eux. Un fil qui y pointe les alimente « faiblement » :
//    seuls les mécanismes (lampe, piston, porte…) le sentent, pas les fils.
//  - La torche s'éteint quand son support est alimenté (inverseur). Le répéteur redonne 15, dans un
//    seul sens, avec 1 à 4 crans de retard (clic droit pour régler).
//
// MOTEUR : chaque changement réveille les mécanismes à deux blocs ou moins (`wakeAround`) par un tick
// programmé ; le mécanisme relit son courant à ce tick. Les fils d'un même réseau sont recalculés
// d'un coup (parcours du réseau, puis propagation du plus fort au plus faible).
import {
  registerShape, registerPlacement, registerUse, registerNeighborUpdate, registerScheduledTick,
  registerRandomTick, resetShapeCache,
} from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT, withState, isLiquid } from '../world/blocks.js';
import { modelBoxes, wireMask, wirePointing, isWire, occludes, DIRS6, OPPOSITE6, DIR_NAMES, CONN } from '../world/mesher.js';
import { lookFacing, canSurvive, currentWorld } from './blocks-behaviors.js';
import { blockDrops } from './crafting.js';
import { dayTicks } from './simulation-hooks.js';
import { events } from '../events.js';
import { EXPLOSIVES, EXPLOSIVE_BLOCKS } from '../entity/explosives.js';

const SIDES = ['n', 'e', 's', 'w', 'up', 'down'];
const AIR = BLOCK.AIR;
const def = (num) => BLOCK_DEFS[num];
const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];

/** Portée d'un réseau de fils (au-delà, le reste attend le tick suivant). */
const MAX_NETWORK = 4096;
/** Blocs poussés par un piston, au plus. */
export const PUSH_LIMIT = 12;
/** Mèche de la dynamite, en ticks (4 s). */
export const FUSE_TICKS = 80;
/** Durée d'appui d'un bouton, en ticks : 1 s pour la pierre, 1,5 s pour le bois. */
export const BUTTON_TICKS = { bouton_pierre: 20, bouton_bois: 30 };
export const buttonTicks = (d) => BUTTON_TICKS[d.key] ?? (d.tool === 'hache' ? 30 : 20);

// --- Tables ----------------------------------------------------------------------------------------

/** Boutons et plaques de chaque matière (pierre, pierre noire, chaque bois, or, fer). */
const BUTTONS = new Set(), PLATES = new Set();
for (let n = 0; n < BLOCK_COUNT; n++) {
  if (def(n).model === 'button') BUTTONS.add(def(n).key);
  if (def(n).model === 'plate') PLATES.add(def(n).key);
}
const SOURCE_KEYS = new Set(['bloc_voltite', 'levier', 'torche_voltite', 'repeteur_voltite', 'observateur', 'capteur_jour',
  'comparateur_voltite', 'cible', 'coffre_piege', 'crochet', 'rail_detecteur', ...BUTTONS, ...PLATES]);
const IS_SOURCE = new Uint8Array(BLOCK_COUNT);
for (let n = 0; n < BLOCK_COUNT; n++) if (SOURCE_KEYS.has(def(n).key) || def(n).model === 'wire') IS_SOURCE[n] = 1;

/** Bloc conducteur : cube plein opaque (la voltite elle-même est une source, pas un conducteur). */
export function isConductor(num) {
  const d = def(num);
  return !!d && occludes(num) && d.solid && !IS_SOURCE[num];
}

/** Côté du support d'un levier, d'un bouton ou d'une torche (posé au sol : dessous). */
export const attachSide = (facing) => (facing === 'floor' ? 'down' : OPPOSITE6[facing]);

export function neighbor(world, x, y, z, k) {
  const d = DIRS6[k];
  return [x + d[0], y + d[1], z + d[2]];
}

// --- Courant ---------------------------------------------------------------------------------------

/** Courant que la source `num` en (x, y, z) envoie à son voisin du côté `k`. */
export function emitPower(world, x, y, z, num, k) {
  if (!IS_SOURCE[num]) return 0;
  const d = def(num), st = d.state;
  if (d.model === 'wire') {
    if (k === 'down') return st.power;
    if (k === 'up' || st.power === 0) return 0;
    const mask = wireMask((dx, dy, dz) => world.getBlock(x + dx, y + dy, z + dz));
    return wirePointing(mask) & CONN[k] ? st.power : 0;
  }
  switch (d.key) {
    case 'bloc_voltite': return 15;
    case 'torche_voltite': return st.lit && k !== attachSide(st.facing) ? 15 : 0;
    case 'repeteur_voltite': return st.powered && k === st.facing ? 15 : 0;
    case 'observateur': return st.powered && k === OPPOSITE6[st.facing] ? 15 : 0;
    case 'capteur_jour': case 'cible': return st.power;
    case 'comparateur_voltite': return k === st.facing ? st.power : 0;
    // Levier, boutons, plaques (les plaques pondérées donnent un courant selon le poids), crochet,
    // coffre piégé ouvert, rail détecteur sous un wagonnet.
    default: return st.power ?? (st.powered ? 15 : 0);
  }
}

/** Courant « fort » que la source `num` envoie dans le bloc plein voisin du côté `k`. */
function strongPower(num, k) {
  const d = def(num), st = d.state;
  if (d.model === 'button' || d.model === 'lever' || d.model === 'hook') return st.powered && k === attachSide(st.facing) ? 15 : 0;
  if (d.model === 'plate') return k === 'down' ? st.power ?? (st.powered ? 15 : 0) : 0;
  switch (d.key) {
    case 'torche_voltite': return st.lit && k === 'up' ? 15 : 0;
    case 'comparateur_voltite': return k === st.facing ? st.power : 0;
    case 'coffre_piege': case 'rail_detecteur': return st.powered && k === 'down' ? 15 : 0;
    case 'repeteur_voltite': return st.powered && k === st.facing ? 15 : 0;
    case 'observateur': return st.powered && k === OPPOSITE6[st.facing] ? 15 : 0;
    default: return 0;
  }
}

/**
 * Courant d'un bloc conducteur en (x, y, z) : le plus fort reçu de ses voisins. `forWire` : seulement
 * le courant fort (un fil ne prend pas le courant qu'un autre fil a mis dans un bloc).
 */
export function conductorPower(world, x, y, z, forWire = false) {
  let p = 0;
  for (const k of SIDES) {
    const [nx, ny, nz] = neighbor(world, x, y, z, k);
    const n = world.getBlock(nx, ny, nz);
    if (!IS_SOURCE[n]) continue;
    const back = OPPOSITE6[k];
    let v = strongPower(n, back);
    if (!forWire && isWire(n)) v = Math.max(v, emitPower(world, nx, ny, nz, n, back));
    if (v > p) { p = v; if (p >= 15) return 15; }
  }
  return p;
}

/** Courant qu'un mécanisme en (x, y, z) reçoit de son côté `k`. */
export function powerFrom(world, x, y, z, k) {
  const [nx, ny, nz] = neighbor(world, x, y, z, k);
  const n = world.getBlock(nx, ny, nz);
  if (n <= 0) return 0;
  if (IS_SOURCE[n]) return emitPower(world, nx, ny, nz, n, OPPOSITE6[k]);
  if (isConductor(n)) return conductorPower(world, nx, ny, nz, false);
  return 0;
}

/** Courant le plus fort reçu par un mécanisme, tous côtés confondus (sauf `except`). */
export function inputPower(world, x, y, z, except = null) {
  let p = 0;
  for (const k of SIDES) {
    if (k === except) continue;
    const v = powerFrom(world, x, y, z, k);
    if (v > p) { p = v; if (p >= 15) return 15; }
  }
  return p;
}

// --- Fil -------------------------------------------------------------------------------------------

/** Fils raccordés à celui de (x, y, z) : même hauteur, une marche au-dessus ou en dessous. */
function wireLinks(world, x, y, z) {
  const out = [];
  const covered = occludes(world.getBlock(x, y + 1, z));
  for (const k of DIR_NAMES) {
    const d = DIRS6[k];
    const sx = x + d[0], sz = z + d[2];
    const side = world.getBlock(sx, y, sz);
    if (isWire(side)) out.push([sx, y, sz]);
    else if (occludes(side)) { if (!covered && isWire(world.getBlock(sx, y + 1, sz))) out.push([sx, y + 1, sz]); }
    else if (isWire(world.getBlock(sx, y - 1, sz))) out.push([sx, y - 1, sz]);
  }
  return out;
}

/** Courant qu'un fil reçoit d'autre chose que des fils. */
function wireInput(world, x, y, z) {
  let p = 0;
  for (const k of SIDES) {
    const [nx, ny, nz] = neighbor(world, x, y, z, k);
    const n = world.getBlock(nx, ny, nz);
    if (n <= 0 || isWire(n)) continue;
    const v = IS_SOURCE[n] ? emitPower(world, nx, ny, nz, n, OPPOSITE6[k]) : isConductor(n) ? conductorPower(world, nx, ny, nz, true) : 0;
    if (v > p) { p = v; if (p >= 15) return 15; }
  }
  return p;
}

const posKey = (x, y, z) => `${x},${y},${z}`;
let updatingWires = false;
let networkTick = -1;
const networkDone = new Set();

/** Recalcule tout le réseau de fils qui passe par (x, y, z). Rend le nombre de fils changés. */
export function updateNetwork(world, x, y, z) {
  const tick = world.simulation?.tickCount ?? 0;
  if (tick !== networkTick) { networkTick = tick; networkDone.clear(); }
  if (networkDone.has(posKey(x, y, z))) return 0;
  const nodes = new Map();
  const stack = [[x, y, z]];
  while (stack.length && nodes.size < MAX_NETWORK) {
    const [px, py, pz] = stack.pop();
    const k = posKey(px, py, pz);
    if (nodes.has(k)) continue;
    const num = world.getBlock(px, py, pz);
    if (!isWire(num)) continue;
    const links = wireLinks(world, px, py, pz);
    nodes.set(k, { x: px, y: py, z: pz, num, links: links.map((l) => posKey(...l)), level: 0 });
    for (const l of links) if (!nodes.has(posKey(...l))) stack.push(l);
  }
  // Propagation : du courant le plus fort au plus faible, −1 par fil.
  const buckets = Array.from({ length: 16 }, () => []);
  for (const [k, node] of nodes) {
    networkDone.add(k);
    node.level = wireInput(world, node.x, node.y, node.z);
    if (node.level > 0) buckets[node.level].push(node);
  }
  for (let l = 15; l >= 2; l--) {
    for (const node of buckets[l]) {
      if (node.level !== l) continue;
      for (const k of node.links) {
        const o = nodes.get(k);
        if (o && o.level < l - 1) { o.level = l - 1; buckets[l - 1].push(o); }
      }
    }
  }
  const changed = [];
  updatingWires = true;
  try {
    for (const node of nodes.values()) {
      if (def(node.num).state.power === node.level) continue;
      if (world.setBlock(node.x, node.y, node.z, withState(node.num, { power: node.level }))) changed.push(node);
    }
  } finally {
    updatingWires = false;
  }
  for (const node of changed) wakeAround(world, node.x, node.y, node.z, nodes);
  return changed.length;
}

// --- Réveil des mécanismes ---------------------------------------------------------------------------

/** Délai (en ticks) avant qu'un bloc relise son courant, ou 0 s'il n'y réagit pas. */
function reactDelay(num) {
  const d = def(num);
  if (!d) return 0;
  if (d.model === 'wire') return 1;
  switch (d.key) {
    case 'torche_voltite': return 2;
    case 'repeteur_voltite': return 2 * d.state.delay;
    case 'lampe_voltite': case 'piston': case 'piston_collant': case 'dynamite': case 'bloc_musique': return 1;
    case 'baril_poudre': case 'nitroglycerine': case 'charge_plastique': case 'bombe_sous_munitions': case 'bombe_atomique': return 1;
    case 'comparateur_voltite': return 2;
    case 'entonnoir': case 'distributeur': case 'lanceur': case 'rail_declencheur': case 'crochet': return 1;
    default:
      if (d.key.startsWith('ampoule_cuivre')) return 1;
      return d.model === 'door' || d.model === 'trapdoor' || d.model === 'fence_gate' ? 1 : 0;
  }
}

const AROUND = [];
for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) {
  const m = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
  if (m >= 1 && m <= 2) AROUND.push([dx, dy, dz]);
}

/** Programme la relecture du courant des mécanismes à deux blocs ou moins de (x, y, z). */
export function wakeAround(world, x, y, z, skip = null) {
  const sim = world.simulation;
  if (!sim) return;
  for (const [dx, dy, dz] of AROUND) {
    const n = world.getBlock(x + dx, y + dy, z + dz);
    if (n <= 0) continue;
    const delay = reactDelay(n);
    if (!delay) continue;
    if (skip && isWire(n) && skip.has(posKey(x + dx, y + dy, z + dz))) continue;
    sim.scheduleTick(x + dx, y + dy, z + dz, delay);
  }
}

export function schedule(world, x, y, z, delay) {
  world.simulation?.scheduleTick(x, y, z, delay);
}

/** Écrit un nouvel état et réveille les mécanismes alentour. */
export function setPowerState(world, x, y, z, num) {
  if (!world.setBlock(x, y, z, num)) return false;
  wakeAround(world, x, y, z);
  return true;
}

// Les mécanismes relisent leur courant quand un voisin change.
for (let n = 0; n < BLOCK_COUNT; n++) {
  const d = def(n);
  if (n !== d.base.first || !reactDelay(n)) continue;
  const key = ['door', 'trapdoor', 'fence_gate'].includes(d.model) ? d.model : d.key;
  if (d.model === 'wire') {
    registerNeighborUpdate(key, ({ world, x, y, z }) => { if (!updatingWires) schedule(world, x, y, z, 1); });
  } else {
    registerNeighborUpdate(key, ({ world, x, y, z, num }) => schedule(world, x, y, z, reactDelay(num)));
  }
}

registerScheduledTick('wire', ({ world, x, y, z }) => { updateNetwork(world, x, y, z); });

// --- Torche, lampe, répéteur ---------------------------------------------------------------------------

registerScheduledTick('torche_voltite', ({ world, x, y, z, num }) => {
  const st = def(num).state;
  const lit = powerFrom(world, x, y, z, attachSide(st.facing)) === 0;
  if (lit !== st.lit) setPowerState(world, x, y, z, withState(num, { lit }));
});

/** La lampe s'allume tout de suite mais s'éteint avec 4 ticks de retard ("x,y,z" → tick d'extinction). */
const lampOff = new Map();
const LAMP_OFF_DELAY = 4;
registerScheduledTick('lampe_voltite', ({ world, x, y, z, num }) => {
  const lit = inputPower(world, x, y, z) > 0;
  const k = posKey(x, y, z);
  if (lit || !def(num).state.lit) { lampOff.delete(k); if (lit !== def(num).state.lit) setPowerState(world, x, y, z, withState(num, { lit })); return; }
  const now = world.simulation?.tickCount ?? 0;
  const due = lampOff.get(k);
  if (due === undefined) { lampOff.set(k, now + LAMP_OFF_DELAY); schedule(world, x, y, z, LAMP_OFF_DELAY); return; }
  if (now < due) { schedule(world, x, y, z, due - now); return; }
  lampOff.delete(k);
  setPowerState(world, x, y, z, withState(num, { lit: false }));
});

registerScheduledTick('repeteur_voltite', ({ world, x, y, z, num }) => {
  const st = def(num).state;
  const powered = powerFrom(world, x, y, z, OPPOSITE6[st.facing]) > 0;
  if (powered !== st.powered) setPowerState(world, x, y, z, withState(num, { powered }));
});

registerUse('repeteur_voltite', ({ world, x, y, z, num }) => {
  const delay = def(num).state.delay % 4 + 1;
  world.setBlock(x, y, z, withState(num, { delay }));
  events.emit('voltite:click', { x, y, z });
  return true;
});

// --- Observateur ----------------------------------------------------------------------------------------

registerNeighborUpdate('observateur', ({ world, x, y, z, num, from }) => {
  const st = def(num).state;
  if (st.powered || !from) return;
  const [fx, fy, fz] = neighbor(world, x, y, z, st.facing);
  if (from.x === fx && from.y === fy && from.z === fz) schedule(world, x, y, z, 2);
});
registerScheduledTick('observateur', ({ world, x, y, z, num }) => {
  const powered = !def(num).state.powered;
  setPowerState(world, x, y, z, withState(num, { powered }));
  if (powered) schedule(world, x, y, z, 2); // impulsion de 2 ticks
});

// --- Levier, boutons, plaques ----------------------------------------------------------------------------

registerUse('levier', ({ world, x, y, z, num }) => {
  setPowerState(world, x, y, z, withState(num, { powered: !def(num).state.powered }));
  events.emit('voltite:click', { x, y, z });
  return true;
});

for (const key of BUTTONS) {
  registerUse(key, ({ world, x, y, z, num }) => {
    if (def(num).state.powered) return true;
    setPowerState(world, x, y, z, withState(num, { powered: true }));
    schedule(world, x, y, z, buttonTicks(def(num)));
    events.emit('voltite:click', { x, y, z });
    return true;
  });
  registerScheduledTick(key, ({ world, x, y, z, num }) => {
    if (def(num).state.powered) setPowerState(world, x, y, z, withState(num, { powered: false }));
  });
}

/** Dernier tick où quelqu'un se tenait sur chaque plaque ("x,y,z" → tick). */
const plateSeen = new Map();
const PLATE_HOLD = 10;

/** Courant d'une plaque pondérée selon le nombre de choses posées dessus (or : 1 par chose ; fer : 1 par 10). */
export const weightedPower = (d, count) => Math.min(15, Math.ceil(count / (d.weighted ?? 1)));

/**
 * Quelqu'un (ou quelque chose) se tient sur la plaque en (x, y, z) : elle s'enfonce. `count` : nombre
 * de choses dessus (plaques pondérées). Sert aussi aux rails détecteurs et aux fils de détente.
 */
export function pressPlate(world, x, y, z, count = 1) {
  const num = world.getBlock(x, y, z);
  const d = def(num);
  if (!d || !(PLATES.has(d.key) || d.key === 'rail_detecteur' || d.key === 'fil_detente')) return false;
  plateSeen.set(posKey(x, y, z), world.simulation?.tickCount ?? 0);
  if (d.weighted) {
    const power = weightedPower(d, count);
    if (power <= d.state.power) return false;
    setPowerState(world, x, y, z, withState(num, { power }));
  } else {
    if (d.state.powered) return false;
    setPowerState(world, x, y, z, withState(num, { powered: true }));
  }
  schedule(world, x, y, z, PLATE_HOLD);
  if (d.model === 'plate') events.emit('voltite:click', { x, y, z });
  events.emit('voltite:pressed', { world, x, y, z, num: world.getBlock(x, y, z) });
  return true;
}

/** Relâche (ou allège) la plaque quand plus rien ne s'y tient depuis PLATE_HOLD ticks. */
function plateTick({ world, x, y, z, num }) {
  const d = def(num);
  if (!(d.weighted ? d.state.power > 0 : d.state.powered)) return;
  const tick = world.simulation?.tickCount ?? 0;
  const seen = plateSeen.get(posKey(x, y, z)) ?? -Infinity;
  if (tick - seen < PLATE_HOLD) { schedule(world, x, y, z, PLATE_HOLD - (tick - seen)); return; }
  plateSeen.delete(posKey(x, y, z));
  // Une plaque pondérée retombe à 0 ; elle remonte à l'image suivante si quelque chose y est encore.
  setPowerState(world, x, y, z, withState(num, d.weighted ? { power: 0 } : { powered: false }));
  events.emit('voltite:released', { world, x, y, z, num: world.getBlock(x, y, z) });
}
for (const key of [...PLATES, 'rail_detecteur', 'fil_detente']) registerScheduledTick(key, plateTick);

/** Autres choses à faire à chaque image (rails, fils de détente : src/gameplay/voltite-machines.js). */
const frameHandlers = [];
export const onVoltiteFrame = (fn) => frameHandlers.push(fn);

/**
 * À appeler à chaque image : enfonce les plaques sous le joueur et les créatures (les plaques en bois
 * et pondérées sentent aussi les objets au sol).
 */
export function voltiteFrame({ world, player = null, entities = null } = {}) {
  if (!world) return;
  const weights = new Map();
  const check = (p, items = false) => {
    if (!p) return;
    const x = Math.floor(p.x), y = Math.floor(p.y + 0.05), z = Math.floor(p.z);
    const d = def(world.getBlock(x, y, z));
    if (d?.model !== 'plate') return;
    if (d.weighted) { const k = posKey(x, y, z); weights.set(k, [x, y, z, (weights.get(k)?.[3] ?? 0) + 1]); return; }
    // Plaques en bois : tout ; en pierre : seulement le joueur et les créatures.
    if (!items || d.tool === 'hache') pressPlate(world, x, y, z);
  };
  if (player && !player.dead && !player.flying) check(player.position);
  for (const m of entities?.mobs ?? []) if (m.alive !== false) check(m.position);
  for (const it of entities?.items ?? []) check(it.position, true);
  for (const [x, y, z, count] of weights.values()) pressPlate(world, x, y, z, count);
  for (const fn of frameHandlers) fn({ world, player, entities });
}

// --- Capteur de jour ---------------------------------------------------------------------------------------

/** Courant d'un capteur de jour : la lumière du ciel qu'il reçoit, selon la hauteur du soleil. */
export function sensorPower(world, x, y, z) {
  const sky = world.getSkyLight ? world.getSkyLight(x, y, z) : 15;
  const cycle = globalThis.blokara?.cycle;
  const t = cycle ? dayTicks(cycle) : 6000;
  const sun = t < 12000 ? Math.sin(Math.PI * t / 12000) : 0;
  return Math.max(0, Math.min(15, Math.round(sky * Math.min(1, sun * 1.6))));
}
registerScheduledTick('capteur_jour', ({ world, x, y, z, num }) => {
  const power = sensorPower(world, x, y, z);
  if (power !== def(num).state.power) setPowerState(world, x, y, z, withState(num, { power }));
  schedule(world, x, y, z, 20);
});
// Filet de sécurité (chunk rechargé sans tick en attente) : un tick aléatoire relance la mesure.
registerRandomTick('capteur_jour', ({ world, x, y, z }) => schedule(world, x, y, z, 1));

// --- Portes, trappes, portillons ---------------------------------------------------------------------------

function doorTick({ world, x, y, z, num }) {
  const d = def(num), st = d.state;
  let p = inputPower(world, x, y, z);
  let other = null;
  if (d.model === 'door') {
    const oy = st.half === 'lower' ? y + 1 : y - 1;
    const o = world.getBlock(x, oy, z);
    if (def(o)?.key === d.key) { other = [x, oy, z, o]; if (!p) p = inputPower(world, x, oy, z); }
  }
  const powered = p > 0;
  if (powered === st.powered) return;
  // Le courant ouvre ou ferme ; sans changement de courant, la porte garde l'état choisi à la main.
  const patch = { powered, open: powered };
  world.setBlock(x, y, z, withState(num, patch));
  if (other) world.setBlock(other[0], other[1], other[2], withState(other[3], patch));
  if (powered !== st.open) events.emit('block:use', { x, y, z, num: withState(num, patch), open: powered });
}
for (const model of ['door', 'trapdoor', 'fence_gate']) registerScheduledTick(model, doorTick);
// Fer : ne s'ouvre qu'au courant.
registerUse('porte_fer', () => true);
registerUse('trappe_fer', () => true);

// --- Bloc musical ---------------------------------------------------------------------------------------

/** Instrument d'un bloc musical selon le bloc qui le porte. */
export function instrumentOf(below) {
  const d = def(below);
  if (!d || below === AIR) return 'harpe';
  if (d.key === 'bloc_or') return 'cloche';
  if (d.pattern === 'planks' || d.pattern === 'log') return 'basse';
  if (d.pattern === 'sand' || d.pattern === 'gravel' || d.pattern === 'soul_sand') return 'caisse';
  if (d.pattern === 'glass' || d.pattern === 'ice') return 'clic';
  if (d.pattern === 'wool') return 'guitare';
  if (d.tool === 'pioche') return 'tambour';
  return 'harpe';
}

function playNote(world, x, y, z, num) {
  const note = def(num).state.note;
  events.emit('note:play', { x, y, z, note, instrument: instrumentOf(world.getBlock(x, y - 1, z)) });
}
registerUse('bloc_musique', ({ world, x, y, z, num }) => {
  const next = withState(num, { note: (def(num).state.note + 1) % 25 });
  world.setBlock(x, y, z, next);
  playNote(world, x, y, z, next);
  return true;
});
registerScheduledTick('bloc_musique', ({ world, x, y, z, num }) => {
  const powered = inputPower(world, x, y, z) > 0;
  if (powered === def(num).state.powered) return;
  world.setBlock(x, y, z, withState(num, { powered }));
  if (powered) playNote(world, x, y, z, num);
});

// --- Dynamite -------------------------------------------------------------------------------------------

/** L'explosif (dynamite, baril de poudre, nitroglycérine, plastic, bombes) du bloc `num`, ou null. */
export function explosiveKey(num) {
  const key = def(num)?.key;
  return key && key !== 'sous_munition' && EXPLOSIVES[key] ? key : null;
}

/** Allume la mèche de l'explosif en (x, y, z) ; `fuse` : sa mèche propre par défaut. */
export function ignite(world, x, y, z, fuse) {
  const num = world.getBlock(x, y, z);
  const key = explosiveKey(num);
  if (!key || def(num).state.lit) return false;
  const cfg = EXPLOSIVES[key];
  fuse ??= key === 'dynamite' ? FUSE_TICKS : cfg.fuse;
  // En jeu, l'explosif allumé quitte la grille : c'est une entité qui tombe, glisse et se fait souffler.
  const entities = globalThis.blokara?.entities;
  if (entities?.primeDynamite && entities.world === world) {
    if (!world.setBlock(x, y, z, AIR)) return false;
    events.emit('block:break', { x, y, z, num, by: 'ignite', world }); // ni éclats ni bruit de casse
    entities.primeDynamite(x, y, z, fuse, { kind: key });
    // Mèche qui siffle (dynamite, poudre, bombe à sous-munitions) ; bips du plastic ; sirène de la bombe.
    if (cfg.siren) events.emit('explosive:siren', { x: x + 0.5, y, z: z + 0.5, duration: fuse / 20 });
    else if (cfg.beep) events.emit('explosive:armed', { x: x + 0.5, y, z: z + 0.5, duration: fuse / 20 });
    else events.emit('mob:fuse', { x: x + 0.5, y, z: z + 0.5, duration: fuse / 20 });
    return true;
  }
  // Sans gestionnaire d'entités (tests de la simulation seule) : bloc allumé à mèche programmée.
  world.setBlock(x, y, z, withState(num, { lit: true }));
  forceSchedule(world, x, y, z, fuse);
  events.emit('mob:fuse', { x: x + 0.5, y, z: z + 0.5, duration: fuse / 20 });
  return true;
}

/** Programme un tick même si un autre attend déjà (la mèche ne doit pas être avalée). */
function forceSchedule(world, x, y, z, delay) {
  const sim = world.simulation;
  if (!sim) return;
  if (!sim.scheduleTick(x, y, z, delay)) {
    // Un tick plus proche attend déjà : à son arrivée, la dynamite allumée reprogramme sa mèche.
    fuseDue.set(posKey(x, y, z), sim.tickCount + delay);
  }
}
const fuseDue = new Map();

/** Fait exploser l'explosif en (x, y, z) (dynamite : puissance 4, comme la dynamite du jeu de référence). */
export function detonate(world, x, y, z) {
  const key = explosiveKey(world.getBlock(x, y, z)) ?? 'dynamite';
  world.setBlock(x, y, z, AIR);
  const entities = globalThis.blokara?.entities;
  const power = EXPLOSIVES[key].power;
  if (key !== 'dynamite' && entities?.explodeKind && entities.world === world) entities.explodeKind(key, x + 0.5, y + 0.5, z + 0.5);
  else if (entities?.explode && entities.world === world) entities.explode(x + 0.5, y + 0.5, z + 0.5, power, { breakBlocks: true });
  else events.emit('explosion', { x: x + 0.5, y: y + 0.5, z: z + 0.5, power });
}

const explosiveTick = ({ world, x, y, z, num }) => {
  if (def(num).state.lit) {
    const k = posKey(x, y, z);
    const due = fuseDue.get(k);
    const now = world.simulation?.tickCount ?? 0;
    if (due !== undefined && due > now) { schedule(world, x, y, z, due - now); return; }
    fuseDue.delete(k);
    detonate(world, x, y, z);
    return;
  }
  if (inputPower(world, x, y, z) > 0) ignite(world, x, y, z);
};

const explosiveUse = ({ world, x, y, z, player }) => {
  const held = player?.heldItem;
  if (held?.key !== 'briquet') return false;
  ignite(world, x, y, z);
  player.useDurability?.(player.selected, 1);
  return true;
};

for (const key of EXPLOSIVE_BLOCKS) {
  registerScheduledTick(key, explosiveTick);
  registerUse(key, explosiveUse);
}

// Nitroglycérine : le moindre coup la fait partir. Cassée à la main (ou par la physique), elle ne
// tombe pas en objet : elle s'allume avec une mèche d'un tick et explose aussitôt.
events.on('block:break', (e) => {
  if (e.by !== 'player' && e.by !== 'physics') return;
  if (def(e.num)?.key !== 'nitroglycerine') return;
  const entities = globalThis.blokara?.entities;
  const world = e.world ?? currentWorld();
  if (!entities?.primeDynamite || (world && entities.world !== world)) return;
  entities.primeDynamite(e.x, e.y, e.z, 2, { kind: 'nitroglycerine', velocity: { x: 0, y: 0, z: 0 } });
});

// --- Pistons ---------------------------------------------------------------------------------------------

/** Blocs qu'aucun piston ne déplace. */
const IMMOVABLE = new Set(['roche_mere', 'obsidienne', 'obsidienne_pleureuse', 'portail_fournaise', 'portail_elise',
  'coffre', 'fourneau', 'alambic', 'malle_voyage', 'table_enchantement', 'phare', 'ancre_retour', 'barre_tribunal',
  'tete_piston', 'coffre_piege', 'entonnoir', 'distributeur', 'lanceur', 'haut_fourneau', 'fumoir', 'tonneau',
  'coffre_elise', 'tourne_disque', 'feu_de_camp', 'feu_de_camp_ames', 'pupitre', 'bibliotheque_sculptee', 'conduit']);
/** Blocs détruits (et lâchés) par une poussée plutôt que déplacés. */
const FRAGILE_MODELS = new Set(['door', 'bed', 'cross', 'crop', 'torch', 'wire', 'lever', 'button', 'plate', 'repeater',
  'ladder', 'vine', 'lantern', 'lily', 'rail', 'cactus', 'portal', 'layer', 'carpet', 'comparator', 'hook', 'tripwire']);

function movability(num) {
  if (num === AIR || isLiquid(num)) return 'empty';
  const d = def(num);
  if (!d) return 'blocked';
  if (d.replaceable) return 'empty';
  if (IMMOVABLE.has(d.key) || d.key.startsWith('coffre_cuivre') || d.hardness < 0) return 'blocked';
  if (d.model === 'piston' && d.state.extended) return 'blocked';
  if (FRAGILE_MODELS.has(d.model) || !d.solid) return 'fragile';
  return 'move';
}

/**
 * Blocs à déplacer pour pousser (ou tirer) depuis `start` dans la direction `dir` : la file de blocs
 * jusqu'au premier vide, plus ce que les blocs de slime entraînent. Rend null si c'est impossible
 * (bloc indéplaçable, plus de PUSH_LIMIT blocs, ou le piston lui-même dans le chemin).
 */
export function resolvePush(world, start, dir, base) {
  const d = DIRS6[dir];
  const moving = new Map();
  const destroy = new Map();
  const isBase = (x, y, z) => x === base[0] && y === base[1] && z === base[2];
  const line = (sx, sy, sz) => {
    let x = sx, y = sy, z = sz;
    for (;;) {
      if (isBase(x, y, z)) return false;
      const k = posKey(x, y, z);
      if (moving.has(k)) return true;
      const num = world.getBlock(x, y, z);
      if (num < 0) return false;
      const m = movability(num);
      if (m === 'empty') return true;
      if (m === 'blocked') return false;
      if (m === 'fragile') { destroy.set(k, [x, y, z, num]); return true; }
      if (moving.size >= PUSH_LIMIT) return false;
      moving.set(k, [x, y, z, num]);
      x += d[0]; y += d[1]; z += d[2];
    }
  };
  const first = world.getBlock(...start);
  if (movability(first) !== 'move') return { moving: [], destroy: movability(first) === 'fragile' ? [[...start, first]] : [] };
  if (!line(...start)) return null;
  // Blocs de slime : ils entraînent leurs voisins (sauf les blocs fragiles et le piston).
  const done = new Set();
  for (let again = true; again;) {
    again = false;
    for (const [k, [x, y, z, num]] of [...moving]) {
      if (done.has(k) || !def(num).sticky) continue;
      done.add(k);
      again = true;
      for (const s of SIDES) {
        const [nx, ny, nz] = neighbor(world, x, y, z, s);
        if (moving.has(posKey(nx, ny, nz)) || isBase(nx, ny, nz)) continue;
        const n = world.getBlock(nx, ny, nz);
        if (movability(n) !== 'move') continue;
        if (!line(nx, ny, nz)) return null;
      }
    }
  }
  // Un bloc fragile qui se trouve là où un bloc arrive est détruit ; s'il est dans la file, il reste.
  for (const k of [...destroy.keys()]) if (moving.has(k)) destroy.delete(k);
  return { moving: [...moving.values()], destroy: [...destroy.values()] };
}

function breakWithDrops(world, x, y, z, num) {
  if (!world.setBlock(x, y, z, AIR)) return;
  events.emit('block:break', { x, y, z, num, by: 'physics', cause: 'piston' });
  const entities = globalThis.blokara?.entities;
  for (const stack of blockDrops(num, null)) entities?.spawnItem?.(x + 0.5, y + 0.5, z + 0.5, stack);
}

/** Déplace les blocs d'un cran dans la direction `dir`. */
function moveBlocks(world, plan, dir) {
  const d = DIRS6[dir];
  for (const [x, y, z, num] of plan.destroy) breakWithDrops(world, x, y, z, num);
  const targets = new Map();
  for (const [x, y, z, num] of plan.moving) targets.set(posKey(x + d[0], y + d[1], z + d[2]), [x + d[0], y + d[1], z + d[2], num]);
  for (const [, [x, y, z, num]] of targets) world.setBlock(x, y, z, num);
  for (const [x, y, z] of plan.moving) if (!targets.has(posKey(x, y, z))) world.setBlock(x, y, z, AIR);
  pushEntities(world, [...targets.values()], d);
}

/** Pousse le joueur et les créatures qui se trouvent dans les cases où arrivent des blocs. */
function pushEntities(world, cells, d) {
  if (!cells.length) return;
  const inside = (p, h = 1.8) => cells.some(([x, y, z]) => p.x > x - 0.3 && p.x < x + 1.3 && p.z > z - 0.3 && p.z < z + 1.3 && p.y + h > y && p.y < y + 1);
  const shove = (p, h) => { if (p && inside(p, h)) { p.x += d[0]; p.y += Math.max(0, d[1]) + (d[1] < 0 ? -1 : 0); p.z += d[2]; } };
  const g = globalThis.blokara;
  if (g?.world === world) {
    shove(g.player?.position, g.player?.height ?? 1.8);
    for (const m of g.entities?.mobs ?? []) shove(m.position, m.spec?.height ?? 1);
  }
}

function extend(world, x, y, z, num) {
  const st = def(num).state;
  const d = DIRS6[st.facing];
  const front = [x + d[0], y + d[1], z + d[2]];
  const plan = resolvePush(world, front, st.facing, [x, y, z]);
  if (!plan) return false;
  moveBlocks(world, plan, st.facing);
  world.setBlock(x, y, z, withState(num, { extended: true }));
  const head = withState(BLOCK.TETE_PISTON, { facing: st.facing, sticky: !!def(num).sticky });
  world.setBlock(front[0], front[1], front[2], head);
  pushEntities(world, [[...front]], d);
  events.emit('piston:move', { x, y, z, extended: true });
  wakeAround(world, x, y, z);
  return true;
}

function retract(world, x, y, z, num) {
  const st = def(num).state;
  const d = DIRS6[st.facing];
  const hx = x + d[0], hy = y + d[1], hz = z + d[2];
  if (def(world.getBlock(hx, hy, hz))?.model === 'piston_head') world.setBlock(hx, hy, hz, AIR);
  world.setBlock(x, y, z, withState(num, { extended: false }));
  if (def(num).sticky) {
    // Piston collant : ramène le bloc collé à la tête (et ce que le slime entraîne).
    const t = [hx + d[0], hy + d[1], hz + d[2]];
    const back = OPPOSITE6[st.facing];
    if (movability(world.getBlock(...t)) === 'move') {
      const plan = resolvePush(world, t, back, [x, y, z]);
      if (plan) moveBlocks(world, { moving: plan.moving, destroy: plan.destroy }, back);
    }
  }
  events.emit('piston:move', { x, y, z, extended: false });
  wakeAround(world, x, y, z);
  return true;
}

function pistonTick({ world, x, y, z, num }) {
  const st = def(num).state;
  const powered = inputPower(world, x, y, z, st.facing) > 0;
  if (powered && !st.extended) extend(world, x, y, z, num);
  else if (!powered && st.extended) retract(world, x, y, z, num);
}
registerScheduledTick('piston', pistonTick);

// Casse : la tête part avec le piston, et le piston avec sa tête.
events.on('block:break', (e) => {
  const d = def(e.num);
  const world = e.world ?? currentWorld();
  if (!d || !world) return;
  if (d.model === 'piston' && d.state.extended) {
    const v = DIRS6[d.state.facing];
    const h = world.getBlock(e.x + v[0], e.y + v[1], e.z + v[2]);
    if (def(h)?.model === 'piston_head' && def(h).state.facing === d.state.facing) world.setBlock(e.x + v[0], e.y + v[1], e.z + v[2], AIR);
  } else if (d.model === 'piston_head' && e.cause !== 'piston') {
    const v = DIRS6[d.state.facing];
    const bx = e.x - v[0], by = e.y - v[1], bz = e.z - v[2];
    const b = world.getBlock(bx, by, bz);
    if (def(b)?.model === 'piston' && def(b).state.extended && world.setBlock(bx, by, bz, AIR)) {
      events.emit('block:break', { x: bx, y: by, z: bz, num: b, by: 'physics', cause: 'piston' });
      const p = e.by === 'player' ? globalThis.blokara?.player : null;
      if (p && !p.creative && typeof p.spawnDrop === 'function') p.spawnDrop(bx + 0.5, by + 0.5, bz + 0.5, { id: def(b).key, count: 1 });
    }
  }
  // Dynamite prise dans une explosion : c'est l'explosion qui l'allume en entité (EntityManager.explode).
  if (e.cause !== 'piston') wakeAround(world, e.x, e.y, e.z);
});

// Pose : le bloc posé lit son courant, et ses voisins à deux blocs relisent le leur.
events.on('block:place', (e) => {
  const world = e.world ?? currentWorld();
  if (!world) return;
  const delay = reactDelay(e.num);
  if (delay) schedule(world, e.x, e.y, e.z, delay);
  if (def(e.num)?.key === 'capteur_jour') schedule(world, e.x, e.y, e.z, 1);
  wakeAround(world, e.x, e.y, e.z);
});

// --- Pose -------------------------------------------------------------------------------------------------

/** Direction du regard dans les 6 sens (vers le haut ou le bas au-delà de 45°). */
export function lookFacing6(yaw, pitch = 0) {
  if (pitch > Math.PI / 4) return 'up';
  if (pitch < -Math.PI / 4) return 'down';
  return lookFacing(yaw);
}
export const sideOf = (face) => (!face || face.y ? null : face.x > 0 ? 'e' : face.x < 0 ? 'w' : face.z > 0 ? 's' : 'n');
export const one = (ctx, num) => (canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z) ? [{ x: ctx.x, y: ctx.y, z: ctx.z, num }] : null);

registerPlacement('wire', (ctx) => one(ctx, ctx.num));
registerPlacement('plate', (ctx) => one(ctx, ctx.num));
for (const model of ['lever', 'button']) {
  registerPlacement(model, (ctx) => {
    const side = sideOf(ctx.face);
    if (side) return one(ctx, withState(ctx.num, { facing: side, powered: false }));
    return ctx.face?.y > 0 ? one(ctx, withState(ctx.num, { facing: 'floor', powered: false })) : null;
  });
}
registerPlacement('repeater', (ctx) => one(ctx, withState(ctx.num, { facing: lookFacing(ctx.yaw), powered: false })));
// Observateur : l'œil regarde dans le sens du regard du poseur, la sortie revient vers lui.
registerPlacement('observer', (ctx) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: lookFacing6(ctx.yaw, ctx.player?.pitch ?? 0), powered: false }) }]);
// Piston : la tête vers le poseur.
registerPlacement('piston', (ctx) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: OPPOSITE6[lookFacing6(ctx.yaw, ctx.player?.pitch ?? 0)], extended: false }) }]);

// --- Formes -----------------------------------------------------------------------------------------------

const clip = (boxes) => boxes.map((b) => [Math.max(0, b[0]), Math.max(0, b[1]), Math.max(0, b[2]), Math.min(1, b[3]), Math.min(1, b[4]), Math.min(1, b[5])]);
const boxesOf = (n) => clip(modelBoxes(def(n)));
registerShape('wire', { selection: () => [B(0, 0, 0, 16, 1, 16)] });
registerShape('lever', { selection: boxesOf });
registerShape('button', { selection: boxesOf });
registerShape('plate', { selection: () => [B(1, 0, 1, 15, 1, 15)] });
registerShape('repeater', { collision: () => [B(0, 0, 0, 16, 2, 16)] });
registerShape('sensor', { collision: () => [B(0, 0, 0, 16, 6, 16)] });
registerShape('piston', { collision: boxesOf });
registerShape('piston_head', { collision: boxesOf });
resetShapeCache();
