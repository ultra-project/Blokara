// Registre des objets (cahier des charges §5) : chaque bloc est aussi un objet (même clé),
// plus les objets purs de src/data/items.json (outils, matériaux, nourriture).
import data from '../data/items.json' with { type: 'json' };
import { BLOCK_DEFS, PLACEABLE } from '../world/blocks.js';
import { spawnEggItems } from './spawnEggs.js';

export const ITEMS = {};

// Un objet par bloc de base (état par défaut), sauf air, liquides et blocs sans objet (cultures).
for (const num of PLACEABLE) {
  const d = BLOCK_DEFS[num];
  ITEMS[d.key] = { key: d.key, kind: 'block', block: num, stack: d.stack ?? 64 };
}
for (const it of data.items) ITEMS[it.key] = { ...it };
// Œufs d'apparition : un par créature (écran Créatif).
for (const it of spawnEggItems()) ITEMS[it.key] = it;

export function getItem(key) {
  return ITEMS[key] ?? null;
}

export function maxStack(key) {
  return ITEMS[key]?.stack ?? 64;
}

/** Durabilité maximale (outils, armures) ou 0. */
export function maxDurability(key) {
  return ITEMS[key]?.tool?.durability ?? ITEMS[key]?.armor?.durability ?? 0;
}

/** Clé d'objet d'un bloc posé (numéro -> clé). */
export function itemKeyForBlock(num) {
  const d = BLOCK_DEFS[num];
  return d && ITEMS[d.key] ? d.key : null;
}

/**
 * Champs propres à une pile, hors id, nombre, usure et enchantements : contenu d'une malle, livre,
 * motifs d'une bannière (`banner`), ornement d'une armure (`trim`), carte (`map`)… null s'il n'y en a pas.
 * Ce qui transporte une pile (ramassage, lâcher, écrans) doit les garder.
 */
export function stackExtra(s) {
  if (!s) return null;
  const { id: _i, count: _c, damage: _d, ench: _e, ...rest } = s;
  for (const k of Object.keys(rest)) if (rest[k] === undefined || rest[k] === null) delete rest[k];
  return Object.keys(rest).length ? rest : null;
}

/** Deux piles portent-elles les mêmes champs propres (et peuvent donc s'empiler) ? */
export function sameExtra(a, b) {
  const x = stackExtra(a), y = stackExtra(b);
  if (!x && !y) return true;
  return !!x && !!y && JSON.stringify(x) === JSON.stringify(y);
}
