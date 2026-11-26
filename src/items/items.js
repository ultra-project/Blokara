// Registre des objets (cahier des charges §5) : chaque bloc est aussi un objet (même clé),
// plus les objets purs de src/data/items.json (outils, matériaux, nourriture).
import data from '../data/items.json' with { type: 'json' };
import { BLOCK_DEFS } from '../world/blocks.js';

export const ITEMS = {};

for (const d of BLOCK_DEFS) {
  if (!d || d.num === 0 || d.liquid) continue;
  ITEMS[d.key] = { key: d.key, kind: 'block', block: d.num, stack: 64 };
}
for (const it of data.items) ITEMS[it.key] = { ...it };

export function getItem(key) {
  return ITEMS[key] ?? null;
}

export function maxStack(key) {
  return ITEMS[key]?.stack ?? 64;
}

/** Durabilité maximale (outils) ou 0. */
export function maxDurability(key) {
  return ITEMS[key]?.tool?.durability ?? 0;
}

/** Clé d'objet d'un bloc posé (numéro -> clé). */
export function itemKeyForBlock(num) {
  const d = BLOCK_DEFS[num];
  return d && ITEMS[d.key] ? d.key : null;
}
