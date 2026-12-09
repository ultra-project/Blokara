// Livre de recettes (Survie) : pour un objet, ses recettes (établi, inventaire, fourneau), les blocs
// qui le lâchent quand on les casse, et les étapes de fabrication de ses ingrédients.
// Pur (aucun DOM) : l'écran d'inventaire s'en sert pour dessiner le livre.
import { RECIPES, LOOT_BLOCKS } from './crafting.js';
import { ITEMS, getItem } from '../items/items.js';

/** Objets d'un ingrédient (clé simple ou "#tag"), dans l'ordre du tag. */
export function ingredientItems(want) {
  if (!want) return [];
  if (want.startsWith('#')) return (RECIPES.tags[want] ?? []).filter((id) => ITEMS[id]);
  return ITEMS[want] ? [want] : [];
}

/**
 * Recettes qui produisent `id` : { kind: 'shaped' | 'shapeless' | 'smelt', w, h, cells, count, table }.
 * `cells` : ingrédients (clé ou "#tag", null = case vide), ligne par ligne sur w×h.
 * `table` : true si la grille 2×2 de l'inventaire ne suffit pas (il faut un établi).
 */
export function recipesFor(id) {
  const out = [];
  for (const r of RECIPES.shaped) {
    if (r.result.id !== id) continue;
    const h = r.pattern.length;
    const w = Math.max(...r.pattern.map((row) => row.length));
    const cells = [];
    for (const row of r.pattern) for (let x = 0; x < w; x++) {
      const ch = row[x] ?? ' ';
      cells.push(ch === ' ' ? null : r.key[ch] ?? null);
    }
    out.push({ kind: 'shaped', w, h, cells, count: r.result.count ?? 1, table: w > 2 || h > 2 });
  }
  for (const r of RECIPES.shapeless) {
    if (r.result.id !== id) continue;
    const n = r.ingredients.length;
    const w = n <= 4 ? 2 : 3;
    const cells = [...r.ingredients];
    while (cells.length < w * w) cells.push(null);
    out.push({ kind: 'shapeless', w, h: w, cells, count: r.result.count ?? 1, table: n > 4 });
  }
  for (const s of RECIPES.smelting) {
    if (s.result !== id) continue;
    out.push({ kind: 'smelt', w: 1, h: 1, cells: [s.input], count: 1, table: false });
  }
  return out;
}

let dropIndex = null;
/** Blocs (clés) qui lâchent `id` quand on les casse, hors le bloc lui-même. */
export function droppedBy(id) {
  if (!dropIndex) {
    dropIndex = new Map();
    for (const [block, table] of Object.entries(LOOT_BLOCKS)) {
      for (const e of table) {
        for (const drop of [e.id, e.otherwise]) {
          if (!drop || drop === block) continue;
          if (!dropIndex.has(drop)) dropIndex.set(drop, new Set());
          dropIndex.get(drop).add(block);
        }
      }
    }
  }
  return [...(dropIndex.get(id) ?? [])].filter((b) => ITEMS[b]);
}

/** Un bloc posé se ramasse-t-il tel quel ? (pas de table de butin qui le remplace). */
export function dropsItself(id) {
  const it = getItem(id);
  if (it?.kind !== 'block') return false;
  const table = LOOT_BLOCKS[id];
  return !table || table.some((e) => e.id === id);
}

/**
 * Étapes de fabrication des ingrédients de `id` (première recette de chaque ingrédient fabricable),
 * en profondeur jusqu'à `depth` niveaux, sans doublon : [{ id, recipe }].
 */
export function craftingSteps(id, depth = 3) {
  const seen = new Set([id]);
  const steps = [];
  const visit = (item, level) => {
    const [recipe] = recipesFor(item);
    if (!recipe || level > depth) return;
    for (const want of new Set(recipe.cells.filter(Boolean))) {
      const ing = ingredientItems(want)[0];
      if (!ing || seen.has(ing)) continue;
      seen.add(ing);
      const [sub] = recipesFor(ing);
      if (!sub) continue;
      visit(ing, level + 1); // les étapes les plus en amont d'abord
      steps.push({ id: ing, recipe: sub });
    }
  };
  visit(id, 1);
  return steps;
}

/** Objets du livre : tout ce qui s'obtient en Survie (pas les œufs d'apparition). */
export function bookItems() {
  return Object.keys(ITEMS).filter((id) => ITEMS[id].kind !== 'spawn_egg');
}
