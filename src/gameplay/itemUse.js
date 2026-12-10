// Clic droit avec un objet en main (chantier « survie ») : la canne à pêche, l'arrosoir, la fiole…
// Les modules de contenu enregistrent leur action par clé d'objet ou par genre (`kind` de items.json) ;
// le joueur appelle `useItem` avant les actions par défaut (seau, nourriture, pose de bloc).
import { isLiquid, BLOCK, BLOCK_DEFS } from '../world/blocks.js';

/** Sauveurs de la mort : fn(player) → true si le joueur est sauvé (talisman de survie). */
export const DEATH_SAVERS = [];

const byKey = new Map();
const byKind = new Map();

/** fn(ctx) → true si l'action a eu lieu. ctx = { player, item, target } (target : bloc visé ou null). */
export function registerItemUse({ key, kind }, fn) {
  if (key) byKey.set(key, fn);
  if (kind) byKind.set(kind, fn);
}

export function useItem(ctx) {
  const fn = byKey.get(ctx.item?.key) ?? byKind.get(ctx.item?.kind);
  return fn ? !!fn(ctx) : false;
}

/** Premier liquide (eau, lave) sur le rayon du regard du joueur, à portée : { x, y, z, num } ou null. */
export function lookedAtLiquid(player, maxDist = player.reach ?? 4.5) {
  const o = player.eye ?? player.camera.position, d = player.lookDir;
  for (let t = 0; t <= maxDist; t += 0.1) {
    const x = Math.floor(o.x + d.x * t), y = Math.floor(o.y + d.y * t), z = Math.floor(o.z + d.z * t);
    const num = player.world.getBlock(x, y, z);
    if (isLiquid(num)) return { x, y, z, num, water: BLOCK_DEFS[num]?.key === 'eau' };
    if (num !== BLOCK.AIR && player.target && t > player.target.distance + 0.05) return null; // bloc plein avant le liquide
  }
  return null;
}
