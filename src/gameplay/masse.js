// Masse : arme lourde et lente (6 dégâts) faite pour tomber du ciel sur sa cible.
//
//  - Coup écrasant : frapper en chute après plus d'un bloc et demi ajoute des dégâts selon la hauteur
//    (4 par bloc sur les 3 premiers, 2 par bloc sur les 5 suivants, 1 ensuite), annule la chute du
//    porteur et projette les créatures voisines (onde de choc).
//  - Densité : +0,5 dégât par bloc de chute et par niveau.
//  - Souffle : après un coup écrasant, une bourrasque relance le porteur dans les airs (7, 10, 13 blocs).
// Le rendu de l'onde (anneau de poussière, éclats du sol) est dans src/render/weaponFX.js.
import { enchantLevel } from './enchanting.js';
import { events } from '../events.js';

export const SMASH_MIN_FALL = 1.5;
export const SHOCK_RADIUS = 3.5;

/** Dégâts ajoutés par une chute de `fall` blocs (Densité `density`). */
export function smashBonus(fall, density = 0) {
  if (fall <= SMASH_MIN_FALL) return 0;
  const a = Math.min(fall, 3), b = Math.min(Math.max(fall - 3, 0), 5), c = Math.max(fall - 8, 0);
  return 4 * a + 2 * b + c + 0.5 * density * fall;
}

/** Hauteur du rebond donné par Souffle (blocs). */
export function windBurstHeight(level) {
  return level > 0 ? 4 + 3 * level : 0;
}

/** Le coup en cours est-il un coup écrasant ? */
export function isSmash(player) {
  return player?.heldItem?.tool?.type === 'masse' && !player.onGround && !player.flying && !player.inLiquid
    && (player.fallDistance ?? 0) > SMASH_MIN_FALL;
}

/**
 * Coup écrasant du joueur sur `target` : rend les dégâts ajoutés, annule la chute, secoue les voisins,
 * relance le porteur (Souffle). À appeler avant d'infliger le coup.
 */
export function smash(player, target, mobs = []) {
  const stack = player.selectedStack;
  const fall = player.fallDistance ?? 0;
  const bonus = smashBonus(fall, enchantLevel(stack, 'densite'));
  player.fallDistance = 0;
  const t = target.position;
  // Onde de choc : les créatures autour sont projetées (pas la cible, ni les compagnons apprivoisés).
  for (const m of mobs) {
    if (m === target || !m.alive || m.tamed) continue;
    const dx = m.position.x - t.x, dz = m.position.z - t.z, d = Math.hypot(dx, dz);
    if (d > SHOCK_RADIUS || Math.abs(m.position.y - t.y) > 2) continue;
    const k = (1 - d / SHOCK_RADIUS) * Math.min(1.6, 0.6 + fall / 10);
    const v = m.body?.velocity;
    if (v) { v.x += (dx / (d || 1)) * 9 * k; v.z += (dz / (d || 1)) * 9 * k; v.y = Math.max(v.y, 5 * k + 2); }
    if (m.body) m.body.onGround = false;
  }
  const burst = windBurstHeight(enchantLevel(stack, 'souffle'));
  if (burst > 0) {
    player.velocity.y = Math.sqrt(2 * 32 * burst);
    player.onGround = false;
  } else player.velocity.y = Math.max(player.velocity.y, 0);
  events.emit('masse:smash', { x: t.x, y: t.y, z: t.z, fall, bonus, burst, px: player.position.x, py: player.position.y, pz: player.position.z });
  return bonus;
}
