// Comportements des blocs non cubiques et interactifs, enregistrés par modèle ou par clé de bloc.
// Utilisé sur le fil principal (joueur, entités). Le maillage (worker) a sa propre géométrie dans mesher.js.
//
// Les modules de contenu s'enregistrent ici (voir src/gameplay/index.js) :
//   registerShape(model, { collision(num) → boxes, selection(num) → boxes })
//   registerPlacement(keyOrModel, (ctx) → [{ x, y, z, num }] | null)
//   registerUse(keyOrModel, (ctx) → bool)       clic droit sur le bloc ; true = action faite
//   registerBreak(keyOrModel, (ctx) → void)     après la casse (ex. retirer l'autre moitié d'une porte)
//   registerNeighborUpdate(keyOrModel, (ctx) → void)  un voisin a changé (ex. plante sans support)
// Une boîte = [minX, minY, minZ, maxX, maxY, maxZ] en coordonnées locales du bloc (0..1, maxY peut dépasser 1).
import { BLOCK_DEFS } from './blocks.js';

export const FULL = [[0, 0, 0, 1, 1, 1]];
const NONE = [];

const shapes = new Map();
const placements = new Map();
const uses = new Map();
const breaks = new Map();
const neighbors = new Map();

export function registerShape(model, shape) { shapes.set(model, shape); }
export function registerPlacement(key, fn) { placements.set(key, fn); }
export function registerUse(key, fn) { uses.set(key, fn); }
export function registerBreak(key, fn) { breaks.set(key, fn); }
export function registerNeighborUpdate(key, fn) { neighbors.set(key, fn); }

function lookup(map, num) {
  const d = BLOCK_DEFS[num];
  if (!d) return null;
  return map.get(d.key) ?? map.get(d.model) ?? null;
}

// Caches par numéro (les formes ne dépendent que de l'état).
const collisionCache = [];
const selectionCache = [];

/** Boîtes de collision du bloc (vides si on le traverse). */
export function collisionBoxes(num) {
  let c = collisionCache[num];
  if (c) return c;
  const d = BLOCK_DEFS[num];
  const shape = lookup(shapes, num);
  c = !d || !d.solid ? NONE : shape?.collision ? shape.collision(num) : FULL;
  collisionCache[num] = c;
  return c;
}

/** Boîtes de sélection (visée, contour noir). Les plantes sont visables sans être solides. */
export function selectionBoxes(num) {
  let c = selectionCache[num];
  if (c) return c;
  const d = BLOCK_DEFS[num];
  const shape = lookup(shapes, num);
  // Sans forme de sélection propre : celle de collision, même pour un bloc qu'on traverse (cornichon de
  // mer…), sinon on viserait un cube plein invisible autour d'un petit objet.
  const coll = !shape?.selection && shape?.collision ? shape.collision(num) : null;
  c = !d || num === 0 || d.liquid ? NONE : shape?.selection ? shape.selection(num) : coll?.length ? coll : FULL;
  selectionCache[num] = c;
  return c;
}

/** Vide les caches (après l'enregistrement d'une nouvelle forme). */
export function resetShapeCache() {
  collisionCache.length = 0;
  selectionCache.length = 0;
}

/**
 * Pose d'un bloc. ctx = { world, player, num, x, y, z (case visée + normale), face: {x,y,z} (normale),
 *   hit: {x,y,z} (point touché en local 0..1), yaw, target: { x, y, z, num } }.
 * Retourne les blocs à écrire ([{ x, y, z, num }]) ou null pour annuler.
 */
export function placementFor(ctx) {
  const fn = lookup(placements, ctx.num);
  return fn ? fn(ctx) : [{ x: ctx.x, y: ctx.y, z: ctx.z, num: ctx.num }];
}

/** Clic droit sur un bloc. ctx = { world, player, x, y, z, num }. */
export function useBlock(ctx) {
  const fn = lookup(uses, ctx.num);
  return fn ? fn(ctx) === true : false;
}

/** Après la casse d'un bloc. ctx = { world, player, x, y, z, num (bloc cassé) }. */
export function blockBroken(ctx) {
  lookup(breaks, ctx.num)?.(ctx);
}

/** Un voisin de (x, y, z) a changé. ctx = { world, x, y, z, num }. */
export function neighborChanged(ctx) {
  lookup(neighbors, ctx.num)?.(ctx);
}

// --- Ticks du monde (implémentés par la simulation : src/world/simulation.js) -------------------
// Tick aléatoire : quelques blocs au hasard par chunk et par tick (pousse des cultures, des arbres…).
// Tick programmé : demandé par world.scheduleTick(x, y, z, délaiEnTicks) (écoulement des liquides…).
// ctx = { world, x, y, z, num, rng }.
const randomTicks = new Map();
const scheduledTicks = new Map();
export function registerRandomTick(key, fn) { randomTicks.set(key, fn); }
export function registerScheduledTick(key, fn) { scheduledTicks.set(key, fn); }
/** Le bloc reçoit-il des ticks aléatoires ? (pour ne parcourir que les blocs concernés) */
export function hasRandomTick(num) { return lookup(randomTicks, num) !== null; }
export function randomTick(ctx) { lookup(randomTicks, ctx.num)?.(ctx); }
export function scheduledTick(ctx) { lookup(scheduledTicks, ctx.num)?.(ctx); }

// Tick programmé dès qu'un bloc apparaît (feu : il vit, grandit et se propage par ses ticks).
const setTicks = new Map();
let setTickCache = null;
/** Le bloc `key` reçoit un tick programmé `delay` ticks après chaque pose ou changement d'état. */
export function registerTickOnSet(key, delay) { setTicks.set(key, delay); setTickCache = null; }
/** Délai du tick programmé à la pose du bloc `num` (0 = aucun). */
export function tickOnSet(num) {
  if (!setTickCache) {
    setTickCache = new Uint16Array(BLOCK_DEFS.length);
    for (let n = 0; n < BLOCK_DEFS.length; n++) setTickCache[n] = lookup(setTicks, n) ?? 0;
  }
  return setTickCache[num] ?? 0;
}
