// Sacs (lot 5e) : un sac range plusieurs sortes d'objets dans une seule case, jusqu'à 64 « places ».
// Un objet prend 64 / (taille de sa pile) places : 1 pour un bloc, 4 pour une perle qui s'empile par 16,
// 64 pour un objet seul (outil, potion). Un sac rangé dans un sac prend 4 places plus son contenu.
//
// Dans l'inventaire (src/ui/InventoryScreen.js), au clic droit :
//  - sac tenu sur une case pleine : l'objet de la case entre dans le sac ;
//  - objet tenu sur un sac : l'objet entre dans le sac ;
//  - main vide sur un sac : le dernier objet rangé ressort ;
//  - sac tenu sur une case vide : le dernier objet rangé y est posé.
// En main, clic droit : le sac se vide devant le joueur, en gerbe.
import { registerItemUse } from './itemUse.js';
import { getItem, maxStack } from '../items/items.js';
import { events } from '../events.js';

export const BUNDLE_CAPACITY = 64;

export const isBundle = (id) => !!getItem(id)?.bundle;

/** Places occupées par une pile. */
export function weightOf(stack) {
  if (!stack) return 0;
  if (isBundle(stack.id)) return 4 + bundleWeight(stack);
  return stack.count * (BUNDLE_CAPACITY / Math.max(1, maxStack(stack.id)));
}

/** Places occupées dans un sac. */
export function bundleWeight(bundle) {
  return (bundle?.contents ?? []).reduce((n, s) => n + weightOf(s), 0);
}

const plain = (s) => !s.damage && !s.ench && !s.contents && !s.book;

/**
 * Range autant que possible de `stack` dans `bundle` (le contenu le plus récent en tête). Modifie `stack.count`.
 * Retourne le nombre d'objets rangés.
 */
export function insertInto(bundle, stack) {
  if (!bundle || !stack || stack === bundle || stack.count <= 0) return 0;
  // Un sac plein ne rentre pas dans un autre ; un sac n'entre pas dans lui-même.
  const unit = isBundle(stack.id) ? weightOf(stack) : BUNDLE_CAPACITY / Math.max(1, maxStack(stack.id));
  const free = BUNDLE_CAPACITY - bundleWeight(bundle);
  const n = Math.min(stack.count, Math.floor(free / unit));
  if (n <= 0) return 0;
  bundle.contents ??= [];
  const same = plain(stack) ? bundle.contents.findIndex((s) => s.id === stack.id && plain(s) && s.count + n <= maxStack(s.id)) : -1;
  if (same >= 0) {
    const s = bundle.contents.splice(same, 1)[0];
    s.count += n;
    bundle.contents.unshift(s);
  } else {
    bundle.contents.unshift({ ...structuredClone(stack), count: n });
  }
  stack.count -= n;
  return n;
}

/** Sort la pile rangée en dernier (null si le sac est vide). */
export function takeOut(bundle) {
  const s = bundle?.contents?.shift() ?? null;
  if (bundle && bundle.contents && !bundle.contents.length) delete bundle.contents;
  return s;
}

/** Fraction de remplissage (0..1). */
export const bundleFill = (bundle) => Math.min(1, bundleWeight(bundle) / BUNDLE_CAPACITY);

// --- En main : vider le sac ------------------------------------------------------------------------------

registerItemUse({ kind: 'bundle' }, ({ player }) => {
  const s = player?.selectedStack;
  if (!s?.contents?.length) return false;
  const yaw = player.yaw ?? 0;
  const p = player.position;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  const ids = [];
  let i = 0;
  const n = s.contents.length;
  while (s.contents?.length) {
    const st = takeOut(s);
    // Gerbe en éventail devant le joueur.
    const a = (n > 1 ? i / (n - 1) - 0.5 : 0) * 1.4;
    const dx = fx * Math.cos(a) - fz * Math.sin(a), dz = fz * Math.cos(a) + fx * Math.sin(a);
    player.spawnDrop?.(p.x + fx * 0.5, p.y + 1.2, p.z + fz * 0.5, st, { velocity: { x: dx * 3.2, y: 3.5 + (i % 2) * 0.8, z: dz * 3.2 }, pickupDelay: 1.2 });
    ids.push(st.id);
    i++;
  }
  player.inventory?.changed?.();
  events.emit('bundle:empty', { x: p.x + fx * 0.6, y: p.y + 1.2, z: p.z + fz * 0.6, dx: fx, dz: fz, ids, color: getItem(s.id)?.icon?.color });
  return true;
});
