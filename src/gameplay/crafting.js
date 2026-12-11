// Fabrication et cuisson (cahier des charges §6.1-6.2), pilotées par src/data/recipes.json.
import baseRecipes from '../data/recipes.json' with { type: 'json' };
import recipesConstruction from '../data/recipes-construction.json' with { type: 'json' };
import recipesAgriculture from '../data/recipes-agriculture.json' with { type: 'json' };
import recipesEquipement from '../data/recipes-equipement.json' with { type: 'json' };
import recipesCreatures from '../data/recipes-creatures.json' with { type: 'json' };
import recipesNature from '../data/recipes-nature.json' with { type: 'json' };
import recipesSurvie from '../data/recipes-survie.json' with { type: 'json' };
import recipesBlocs from '../data/recipes-blocs.json' with { type: 'json' };
import recipesObjets from '../data/recipes-objets.json' with { type: 'json' };
import recipesInventes from '../data/recipes-inventes.json' with { type: 'json' };
import recipesTransport from '../data/recipes-transport.json' with { type: 'json' };
import recipesElise from '../data/recipes-elise.json' with { type: 'json' };
import recipesIoanna from '../data/recipes-ioanna.json' with { type: 'json' };
import recipesAbysses from '../data/recipes-abysses.json' with { type: 'json' };
import recipesVoltite from '../data/recipes-voltite.json' with { type: 'json' };
import recipesDeco from '../data/recipes-deco.json' with { type: 'json' };
import recipesVegetation from '../data/recipes-vegetation.json' with { type: 'json' };
import recipesBois from '../data/recipes-bois.json' with { type: 'json' };
import recipesObjetsLot5 from '../data/recipes-objets-lot5.json' with { type: 'json' };
import recipesObjetsLot6 from '../data/recipes-objets-lot6.json' with { type: 'json' };
import recipesObjetsLot9 from '../data/recipes-objets-lot9.json' with { type: 'json' };
import recipesObjetsLot10 from '../data/recipes-objets-lot10.json' with { type: 'json' };
import recipesMobilier from '../data/recipes-mobilier.json' with { type: 'json' };
import recipesFonctionnels from '../data/recipes-fonctionnels.json' with { type: 'json' };
import recipesAsie from '../data/recipes-asie.json' with { type: 'json' };
import recipesRampes from '../data/recipes-rampes.json' with { type: 'json' };
import recipesFenetres from '../data/recipes-fenetres.json' with { type: 'json' };
import recipesMarteaux from '../data/recipes-marteaux.json' with { type: 'json' };
import baseLoot from '../data/loot.json' with { type: 'json' };
import lootConstruction from '../data/loot-construction.json' with { type: 'json' };
import lootAgriculture from '../data/loot-agriculture.json' with { type: 'json' };
import lootEquipement from '../data/loot-equipement.json' with { type: 'json' };
import lootNature from '../data/loot-nature.json' with { type: 'json' };
import lootSurvie from '../data/loot-survie.json' with { type: 'json' };
import lootBlocs from '../data/loot-blocs.json' with { type: 'json' };
import lootElise from '../data/loot-elise.json' with { type: 'json' };
import lootAbysses from '../data/loot-abysses.json' with { type: 'json' };
import lootVoltite from '../data/loot-voltite.json' with { type: 'json' };

// Chaque chantier a ses fichiers de recettes et de butin ; on les fusionne ici.
const recipes = { tags: {}, shaped: [], shapeless: [], smelting: [], fuels: {}, smeltSeconds: baseRecipes.smeltSeconds };
for (const r of [baseRecipes, recipesConstruction, recipesAgriculture, recipesEquipement, recipesCreatures, recipesNature, recipesSurvie, recipesBlocs, recipesObjets, recipesInventes, recipesTransport, recipesElise, recipesIoanna, recipesAbysses, recipesVoltite, recipesAsie, recipesDeco, recipesFonctionnels, recipesMobilier, recipesVegetation, recipesBois, recipesObjetsLot5, recipesObjetsLot6, recipesObjetsLot9, recipesObjetsLot10, recipesRampes, recipesMarteaux, recipesFenetres]) {
  for (const [k, v] of Object.entries(r.tags ?? {})) recipes.tags[k] = [...new Set([...(recipes.tags[k] ?? []), ...v])];
  recipes.shaped.push(...(r.shaped ?? []));
  recipes.shapeless.push(...(r.shapeless ?? []));
  recipes.smelting.push(...(r.smelting ?? []));
  Object.assign(recipes.fuels, r.fuels ?? {});
}
const loot = { blocks: {} };
for (const l of [baseLoot, lootConstruction, lootAgriculture, lootEquipement, lootNature, lootSurvie, lootBlocs, lootElise, lootAbysses, lootVoltite]) Object.assign(loot.blocks, l.blocks ?? {});
export const RECIPES = recipes;
export const LOOT_BLOCKS = loot.blocks;
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem } from '../items/items.js';

const TIER_LEVEL = { bois: 0, pierre: 1, fer: 2, diamant: 3 };

/**
 * Famille d'outil qui compte pour miner : la sienne, ou celle qu'il imite (`mines`). Un marteau mine
 * comme une pioche (mêmes blocs, même niveau requis), il en casse seulement neuf d'un coup.
 */
export function miningType(tool) {
  return tool ? tool.mines ?? tool.type : null;
}

/** L'ingrédient `want` (clé ou "#tag") accepte-t-il l'objet `id` ? */
export function matches(want, id) {
  if (!id) return false;
  if (want.startsWith('#')) return (recipes.tags[want] ?? []).includes(id);
  return want === id;
}

/** Réduit une grille (tableau w×h de clés ou null) à son rectangle occupé. */
function trim(grid, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (grid[y * w + x]) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }
  if (maxX < 0) return null;
  const rows = [];
  for (let y = minY; y <= maxY; y++) rows.push(grid.slice(y * w + minX, y * w + maxX + 1));
  return rows;
}

function shapedMatch(recipe, rows, mirror) {
  const pat = recipe.pattern;
  if (pat.length !== rows.length) return false;
  const pw = Math.max(...pat.map((r) => r.length));
  if (rows[0].length !== pw) return false;
  for (let y = 0; y < pat.length; y++) {
    for (let x = 0; x < pw; x++) {
      const ch = (pat[y][mirror ? pw - 1 - x : x] ?? ' ');
      const id = rows[y][x];
      if (ch === ' ') { if (id) return false; continue; }
      if (!matches(recipe.key[ch], id)) return false;
    }
  }
  return true;
}

/**
 * Cherche la recette correspondant à la grille (clés d'objets, null = vide).
 * Recettes ordonnées (miroir horizontal accepté) puis non ordonnées.
 * @returns {{ id, count } | null}
 */
export function findRecipe(grid, w, h) {
  const rows = trim(grid, w, h);
  if (!rows) return null;
  for (const r of recipes.shaped) {
    if (shapedMatch(r, rows, false) || shapedMatch(r, rows, true)) return { ...r.result };
  }
  const items = grid.filter(Boolean);
  for (const r of recipes.shapeless) {
    if (r.ingredients.length !== items.length) continue;
    const left = [...items];
    let ok = true;
    for (const want of r.ingredients) {
      const i = left.findIndex((id) => matches(want, id));
      if (i < 0) { ok = false; break; }
      left.splice(i, 1);
    }
    if (ok) return { ...r.result };
  }
  return null;
}

export function smeltResult(id) {
  const r = recipes.smelting.find((s) => matches(s.input, id));
  return r ? r.result : null;
}

/** Nombre d'objets cuits par unité de combustible (0 = pas un combustible). */
export function fuelValue(id) {
  return recipes.fuels[id] ?? 0;
}

export const SMELT_SECONDS = recipes.smeltSeconds;

/** Le bloc peut-il être récolté avec cet outil (objet tenu, ou null) ? */
export function canHarvest(blockNum, toolItem) {
  const def = BLOCK_DEFS[blockNum];
  if (!def || def.hardness < 0) return false;
  if (!def.toolLevel) return true;
  const tool = toolItem?.tool;
  return !!tool && miningType(tool) === def.tool && tool.level >= TIER_LEVEL[def.toolLevel];
}

/** Temps de minage en secondes (§4.3) avec l'objet tenu. Infinity si incassable. */
export function breakTime(blockNum, toolItem) {
  const def = BLOCK_DEFS[blockNum];
  if (!def || def.hardness < 0) return Infinity;
  if (def.hardness === 0) return 0;
  const tool = toolItem?.tool;
  const speed = tool && def.tool && miningType(tool) === def.tool ? tool.speed : 1;
  return (def.hardness * (canHarvest(blockNum, toolItem) ? 1.5 : 5)) / speed;
}

/** Objets lâchés par un bloc cassé. `rand` : fonction 0..1 (injectable pour les tests). */
export function blockDrops(blockNum, toolItem, rand = Math.random) {
  const def = BLOCK_DEFS[blockNum];
  if (!def || !canHarvest(blockNum, toolItem)) return [];
  const table = loot.blocks[def.key];
  if (!table) return getItem(def.key) ? [{ id: def.key, count: 1 }] : [];
  const out = [];
  for (const e of table) {
    if (e.chance === undefined || rand() < e.chance) {
      const n = e.min !== undefined ? e.min + Math.floor(rand() * (e.max - e.min + 1)) : 1;
      out.push({ id: e.id, count: n });
    } else if (e.otherwise) {
      out.push({ id: e.otherwise, count: 1 });
    }
  }
  return out;
}

/** Les cisailles récoltent ce bloc tel quel (feuilles, herbes, fougères, toiles…). */
export function isShearable(blockNum) {
  const def = BLOCK_DEFS[blockNum];
  return !!def && (def.pattern === 'leaves' || !!def.shearable);
}

/**
 * Butin d'un bloc cassé par le joueur avec `stack` en main (pile, pour ses enchantements) :
 * Toucher de soie, ou des cisailles sur un bloc qui s'y prête, rendent le bloc lui-même
 * (minerai, bloc d'herbe, verre, feuilles…) ; sinon, le butin habituel.
 */
export function harvestDrops(blockNum, toolItem, stack = null, rand = Math.random) {
  const def = BLOCK_DEFS[blockNum];
  if (!def || !canHarvest(blockNum, toolItem)) return [];
  const silk = !!stack?.ench?.toucher_soie && !!toolItem?.tool;
  const shears = toolItem?.tool?.type === 'cisailles' && isShearable(blockNum);
  if ((silk || shears) && getItem(def.key)) return [{ id: def.key, count: 1 }];
  return blockDrops(blockNum, toolItem, rand);
}
