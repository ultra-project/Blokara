// Armures (cahier des charges §5.4) : 4 emplacements (tête, torse, jambes, pieds), points de défense,
// robustesse, réduction des dégâts et usure à chaque coup encaissé.
import { getItem } from '../items/items.js';

export const ARMOR_SLOTS = ['head', 'chest', 'legs', 'feet'];
export const SLOT_LABELS = { head: 'Casque', chest: 'Plastron', legs: 'Jambières', feet: 'Bottes' };

/** Sources de dégâts que l'armure réduit (pas la chute, la faim, la noyade, le vide…). */
export const ARMORED_SOURCES = new Set(['mob', 'projectile', 'explosion', 'feu', 'lave']);

/** Défense et robustesse totales des pièces portées (tableau de piles, null = vide). */
export function armorStats(stacks) {
  let defense = 0, toughness = 0;
  for (const s of stacks) {
    const a = s ? getItem(s.id)?.armor : null;
    if (!a) continue;
    defense += a.defense;
    toughness += a.toughness ?? 0;
  }
  return { defense, toughness };
}

/** Dégâts après armure (formule du cahier : réduction plafonnée à 80 %). */
export function reduceDamage(amount, defense, toughness) {
  if (defense <= 0) return amount;
  const effective = Math.min(20, Math.max(defense / 5, defense - amount / (2 + toughness / 4)));
  return amount * (1 - effective / 25);
}

/** La pile peut-elle aller dans l'emplacement d'armure `slot` ? */
export function fitsSlot(stack, slot) {
  return !!stack && getItem(stack.id)?.armor?.slot === slot;
}
