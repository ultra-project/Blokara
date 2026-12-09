// Établis à écran du lot « blocs fonctionnels » : tailleur de pierre, meule, enclume, table de forge.
// Chaque poste a des cases d'entrée (rendues à la fermeture, comme la grille de l'établi) et propose
// une ou plusieurs sorties ; prendre une sortie consomme les entrées (et parfois des niveaux).
//
//  - Tailleur de pierre : un bloc de pierre → ses escaliers, dalles (×2), murets, briques, versions
//    taillées ou sculptées (tout ce qu'une recette fait de ce seul bloc, et de ses dérivés directs).
//  - Meule : retire les enchantements d'un objet (sauf rien : pas de malédictions ici) et rend un peu
//    d'expérience ; deux objets identiques usés fusionnent leur usure (+5 %).
//  - Enclume : répare avec le matériau de l'objet (25 % par unité), fusionne deux objets identiques
//    (usure et enchantements), applique un livre enchanté ; coûte des niveaux, et l'enclume s'use.
//  - Table de forge : un objet en diamant et un éclat d'équitine → le même objet en équitine
//    (enchantements et usure gardés).
import { RECIPES, matches } from './crafting.js';
import { getItem, maxDurability, ITEMS } from '../items/items.js';
import { BLOCK_DEFS, BASES } from '../world/blocks.js';
import { applyBook, bookCost, ENCHANTMENTS } from './enchanting.js';

// --- Tailleur de pierre ---------------------------------------------------------------------------------

const isStone = (id) => {
  const b = BASES[id];
  return !!b && b.tool === 'pioche' && b.pattern !== 'glass' && !b.model;
};
/** Ce qu'une recette fait d'un seul bloc `id` (toutes ses cases occupées par lui) : { id → nombre par bloc }. */
function directCuts(id) {
  const out = {};
  for (const r of RECIPES.shaped) {
    const cells = r.pattern.join('').split('').filter((c) => c !== ' ');
    if (!cells.length || new Set(cells).size !== 1 || !matches(r.key[cells[0]], id)) continue;
    const res = r.result.id;
    if (res === id || !BASES[res]) continue;
    const model = BASES[res].model;
    if (model && !['stairs', 'slab', 'wall'].includes(model)) continue; // pas de plaques ni de boutons
    // Au tailleur : 1 bloc → 1 (2 pour une dalle), quelle que soit la recette de l'établi.
    out[res] = model === 'slab' ? 2 : 1;
  }
  return out;
}
const cutCache = new Map();
/** Sorties du tailleur pour le bloc `id` : [{ id, count }]. */
export function stonecutterOutputs(id) {
  if (!id || !isStone(id)) return [];
  if (cutCache.has(id)) return cutCache.get(id);
  const out = new Map(Object.entries(directCuts(id)));
  // Dérivés des dérivés (pierre → briques → escaliers de briques), sans les blocs à modèle.
  for (const [mid, n] of [...out]) {
    if (BASES[mid].model) continue;
    for (const [res, m] of Object.entries(directCuts(mid))) if (res !== id && !out.has(res)) out.set(res, n * m);
  }
  const list = [...out].map(([k, count]) => ({ id: k, count })).sort((a, b) => a.id.localeCompare(b.id));
  cutCache.set(id, list);
  return list;
}

// --- Matériaux de réparation ---------------------------------------------------------------------------

const MATERIALS = { bois: '#planches', pierre: 'pierre_taillee', fer: 'lingot_fer', or: 'lingot_or', diamant: 'diamant', equitine: 'eclat_equitine', cuivre: 'lingot_cuivre', cuir: 'cuir' };
/** Matériau qui répare l'objet `id` (« pioche_fer » → lingot de fer), ou null. */
export function repairMaterial(id) {
  const it = getItem(id);
  if (!it || !maxDurability(id)) return null;
  if (it.repair) return it.repair; // élytres : membrane d'engoulevent
  const tier = it.tool?.tier ?? id.split('_').pop();
  return MATERIALS[tier] ?? null;
}

const durability = (s) => maxDurability(s.id) - (s.damage ?? 0);

// --- Meule -------------------------------------------------------------------------------------------------

/** Sortie de la meule pour [a, b] : { stack, xp } ou null. */
export function grindstoneResult([a, b]) {
  if (a && b) {
    if (a.id !== b.id || !maxDurability(a.id) || a.count !== 1 || b.count !== 1) return null;
    const max = maxDurability(a.id);
    const left = Math.min(max, durability(a) + durability(b) + Math.floor(max * 0.05));
    return { stack: { id: a.id, count: 1, ...(max - left ? { damage: max - left } : {}) }, xp: xpOf(a) + xpOf(b) };
  }
  const s = a ?? b;
  if (!s || !s.ench) return null;
  if (s.id === 'livre_enchante') return { stack: { id: 'livre', count: 1 }, xp: xpOf(s) };
  const { ench, ...rest } = s;
  return { stack: { ...rest }, xp: xpOf(s) };
}
const xpOf = (s) => Object.values(s?.ench ?? {}).reduce((n, l) => n + l * 3, 0);

// --- Enclume -----------------------------------------------------------------------------------------------

/** Sortie de l'enclume pour [objet, ajout] : { stack, cost, use } ou null (`use` : unités d'ajout consommées). */
export function anvilResult([a, b]) {
  if (!a || !b || a.count !== 1) return null;
  const max = maxDurability(a.id);
  // Livre enchanté.
  if (b.id === 'livre_enchante') {
    const out = a.id === 'livre_enchante' ? mergeBooks(a, b) : applyBook(a, b);
    return out ? { stack: out, cost: bookCost(b) + 1, use: 1 } : null;
  }
  // Deux objets identiques : usure et enchantements.
  if (a.id === b.id && max) {
    const left = Math.min(max, durability(a) + durability(b) + Math.floor(max * 0.12));
    const ench = { ...(a.ench ?? {}) };
    for (const [id, lvl] of Object.entries(b.ench ?? {})) {
      const cur = ench[id] ?? 0;
      ench[id] = cur === lvl ? Math.min(ENCHANTMENTS[id]?.max ?? lvl, lvl + 1) : Math.max(cur, lvl);
    }
    const out = { id: a.id, count: 1, ...(max - left ? { damage: max - left } : {}), ...(Object.keys(ench).length ? { ench } : {}) };
    return { stack: out, cost: 2 + Object.values(ench).reduce((n, l) => n + l, 0), use: 1 };
  }
  // Matériau : 25 % de l'usure maximale par unité.
  const mat = repairMaterial(a.id);
  if (mat && matches(mat, b.id) && (a.damage ?? 0) > 0) {
    const per = Math.ceil(max / 4);
    const use = Math.min(b.count, Math.ceil(a.damage / per));
    const damage = Math.max(0, a.damage - per * use);
    const { damage: _d, ...rest } = a;
    return { stack: { ...rest, ...(damage ? { damage } : {}) }, cost: use + Object.keys(a.ench ?? {}).length, use };
  }
  return null;
}
function mergeBooks(a, b) {
  const ench = { ...(a.ench ?? {}) };
  for (const [id, lvl] of Object.entries(b.ench ?? {})) {
    const cur = ench[id] ?? 0;
    ench[id] = cur === lvl ? Math.min(ENCHANTMENTS[id]?.max ?? lvl, lvl + 1) : Math.max(cur, lvl);
  }
  return { id: 'livre_enchante', count: 1, ench };
}

/** L'enclume s'abîme (12 % par usage) : clé suivante, ou null si elle casse. */
export const ANVIL_WEAR = { enclume: 'enclume_ebrechee', enclume_ebrechee: 'enclume_endommagee', enclume_endommagee: null };

// --- Table de forge ------------------------------------------------------------------------------------------

/** Sortie de la table de forge pour [objet en diamant, éclat d'équitine] : { stack } ou null. */
export function smithingResult([a, b]) {
  if (!a || !b || b.id !== 'eclat_equitine' || !a.id.endsWith('_diamant')) return null;
  const id = a.id.replace(/_diamant$/, '_equitine');
  if (!ITEMS[id]) return null;
  // L'usure garde la même proportion.
  const fromMax = maxDurability(a.id), toMax = maxDurability(id);
  const damage = fromMax && toMax ? Math.round((a.damage ?? 0) / fromMax * toMax) : 0;
  const { damage: _d, ...rest } = a;
  return { stack: { ...rest, id, ...(damage ? { damage } : {}) } };
}

// --- Description des postes pour l'écran ------------------------------------------------------------------------

/**
 * kind → { title, icon, slots, accepts(i, stack), options(craft) → [{ stack, cost?, take(craft) }], hint }.
 * `take` retire des entrées ce que la sortie consomme.
 */
export const STATIONS = {
  tailleur_pierre: {
    title: 'Tailleur de pierre', icon: 'pick', slots: 1,
    hint: 'Pose un bloc de pierre, puis choisis ce qu\'il devient',
    accepts: (i, s) => isStone(s.id),
    options: (c) => stonecutterOutputs(c[0]?.id).map((o) => ({ stack: { id: o.id, count: o.count }, take: (cc) => takeFrom(cc, 0, 1) })),
  },
  meule: {
    title: 'Meule', icon: 'pick', slots: 2,
    hint: 'Retire les enchantements (et rend de l\'expérience), ou fusionne deux objets usés',
    accepts: (i, s) => !!maxDurability(s.id) || s.id === 'livre_enchante',
    options: (c) => {
      const r = grindstoneResult(c);
      return r ? [{ stack: r.stack, xp: r.xp, take: (cc) => { cc[0] = null; cc[1] = null; } }] : [];
    },
  },
  enclume: {
    title: 'Enclume', icon: 'pick', slots: 2,
    hint: 'Répare avec le matériau de l\'objet, fusionne deux objets ou applique un livre enchanté',
    accepts: () => true,
    options: (c) => {
      const r = anvilResult(c);
      return r ? [{ stack: r.stack, cost: r.cost, take: (cc) => { cc[0] = null; takeFrom(cc, 1, r.use); } }] : [];
    },
  },
  table_forge: {
    title: 'Table de forge', icon: 'pick', slots: 2,
    hint: 'Un objet en diamant et un éclat d\'équitine : le même objet en équitine',
    accepts: (i, s) => (i === 0 ? s.id.endsWith('_diamant') : s.id === 'eclat_equitine'),
    options: (c) => {
      const r = smithingResult(c);
      return r ? [{ stack: r.stack, take: (cc) => { cc[0] = null; takeFrom(cc, 1, 1); } }] : [];
    },
  },
};
STATIONS.enclume_ebrechee = STATIONS.enclume;
STATIONS.enclume_endommagee = STATIONS.enclume;

function takeFrom(craft, i, n) {
  const s = craft[i];
  if (!s) return;
  s.count -= n;
  if (s.count <= 0) craft[i] = null;
}

/** Clé de bloc → poste à écran (pour le clic droit). */
export function stationOf(num) {
  const k = BLOCK_DEFS[num]?.key;
  return k && STATIONS[k] ? k : null;
}
