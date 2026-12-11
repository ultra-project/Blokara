// Obtention en survie : chaque objet du jeu (hors objets réservés au mode Créatif) doit pouvoir
// s'obtenir sans tricher, à partir d'un monde neuf et des mains nues. On part de ce que la génération
// du monde pose réellement (échantillon de chunks des trois dimensions), puis on applique en boucle
// toutes les sources connues : minage (avec un outil assez bon déjà obtenu), butin des créatures et
// des coffres de structure, pêche, alambic, fabrication et cuisson, et quelques gestes particuliers
// (traire, tondre, remplir un seau…). Ce qui reste hors d'atteinte est listé dans le message d'échec.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/items/items.js';
import { BLOCK_DEFS, BASES } from '../src/world/blocks.js';
import { createGenerator } from '../src/world/dimensions.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../src/world/constants.js';
import { RECIPES, LOOT_BLOCKS, isShearable } from '../src/gameplay/crafting.js';
import { ENCHANTMENTS } from '../src/gameplay/enchanting.js';
import { LOOT, BARTER, COUNSEL, VERDICT } from '../src/entity/loot.js';
import { SEEDS } from '../src/entity/specials.js';
import { readFileSync, readdirSync } from 'node:fs';
import { SPECIES, SHEEP_COLORS, woolItem } from '../src/entity/species.js';
import { LOOT_TABLES as SURFACE_LOOT_TABLES } from '../src/world/structures/index.js';
import { ELISE_LOOT_TABLES } from '../src/world/EliseGenerator.js';
import { IOANNA_LOOT_TABLES } from '../src/world/IoannaGenerator.js';
import { ABYSS_LOOT_TABLES } from '../src/world/AbyssGenerator.js';
import { NETHER_LOOT_TABLES } from '../src/world/structures/nether/index.js';
import { JOB_TRADES } from '../src/gameplay/commerce.js';
import { TRIAL_REWARDS, TRIAL_REWARDS_FUNESTE, VAULT_LOOT, VAULT_LOOT_FUNESTE } from '../src/gameplay/epreuves.js';

const LOOT_TABLES = { ...SURFACE_LOOT_TABLES, ...ELISE_LOOT_TABLES, ...NETHER_LOOT_TABLES, ...IOANNA_LOOT_TABLES, ...ABYSS_LOOT_TABLES };
import { FISH, JUNK, TREASURE } from '../src/gameplay/fishing.js';
import { BREWING } from '../src/gameplay/potions.js';
import { ARCHEO } from '../src/gameplay/objets.js';
import { CREATIVE_EXPLOSIVES } from '../src/entity/explosives.js';
import lootAgriculture from '../src/data/loot-agriculture.json' with { type: 'json' };

const TIER_LEVEL = { bois: 0, pierre: 1, fer: 2, diamant: 3 };

/**
 * Réservés au mode Créatif (ou aux commandes) : on ne doit pas pouvoir les obtenir en survie.
 * Toute entrée ici doit être justifiée.
 */
const CREATIVE_ONLY = new Set([
  'roche_mere', // incassable, comme dans tout jeu de ce genre
  // Gros explosifs (entity/explosives.js) : pas encore fabricables ni trouvables, demandé ainsi.
  ...CREATIVE_EXPLOSIVES,
  // Lyrette : retirée du parc d'Ελίζ (demandé ainsi) ; elle poussera dans la dimension des dragons, à venir.
  'plante_lyrette', 'fleur_lyrette', 'fruit_lyrette', 'fruit_lyrette_eclate',
]);
const isCreativeOnly = (key) => CREATIVE_ONLY.has(key) || ITEMS[key]?.kind === 'spawn_egg';

/**
 * Gestes particuliers, codés à part des tables : [objet obtenu, objets nécessaires].
 * Chaque ligne renvoie au code qui la réalise.
 */
const SPECIAL = [
  ['seau_eau', ['seau']],            // Player.js : seau vide sur une source d'eau
  ['seau_lave', ['seau']],           // Player.js : seau vide sur une source de lave
  ['seau_lait', ['seau']],           // EntityManager.js : traire une vache
  ['fiole_eau', ['fiole']],          // farming.js : fiole sur de l'eau
  ['poudre_os', ['composteur']],     // farming.js : composteur plein
  ['baies_sauvages', []],            // nature.js : cueillir un buisson de baies
  ['verrue_ardente', []],            // nether-behaviors.js : récolter la verrue mûre
  ['boule_neige', ['pelle_bois']],   // blocks-behaviors.js : couches de neige
  ['oeuf', []],                      // Mob.js : les poules pondent
  ['mandat_arret', ['dossier']],     // EntityManager.js : un juge délivre un mandat contre un dossier
  ...SEEDS.map((id) => [id, []]),    // specials.js : le fouisseur déterre des graines
  ['enclume_ebrechee', ['enclume']],            // InventoryScreen.js : l'enclume s'use à chaque travail
  ['enclume_endommagee', ['enclume_ebrechee']],
  ['citrouille_sculptee', ['citrouille', 'cisailles']], // vegetation.js : cisailles sur une citrouille
  ['oeil_de_nuit_ferme', ['oeil_de_nuit_ouvert']],        // vegetation.js : l'œil-de-nuit se ferme le jour
  ['oeil_de_nuit_ouvert', ['oeil_de_nuit_ferme']],        // … et s'ouvre la nuit
  ['obsidienne', ['seau_lave', 'seau_eau']],
  ['carte', ['carte_vierge']],                 // objets.js : une carte vierge dépliée devient une carte
  ['livre_ecrit', ['livre_plume']],            // livres.js : on signe un livre et plume
  ...Object.entries(ARCHEO).flatMap(([block, table]) => table.map(([id]) => [id, ['pinceau', block]])), // objets.js : brosser // simulation.js : source de lave touchée par l'eau
  ...SHEEP_COLORS.map(([c]) => [woolItem(c), ['cisailles']]), // EntityManager.js : tondre un mouton
  // stations.js : table de forge, gabarit d'équitine + objet en diamant + éclat d'équitine.
  ...['pioche', 'marteau', 'pelle', 'hache', 'houe', 'epee', 'casque', 'plastron', 'jambieres', 'bottes']
    .map((t) => [`${t}_equitine`, ['table_forge', 'gabarit_equitine', `${t}_diamant`, 'eclat_equitine']]),
];

/**
 * Blocs posés par la génération du monde : un échantillon déterministe de chunks des trois
 * dimensions, plus les blocs cités par le code des structures (rares, donc absents d'un petit
 * échantillon : villages, mines, bastions, ruines…).
 */
function generatedBlocks() {
  const found = new Set();
  const dir = new URL('../src/world/structures/', import.meta.url);
  const files = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    for (const [, k] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\b(?:K|BLOCK)\.([A-Z0-9_]+)\b/g)) {
      if (BASES[k.toLowerCase()]) found.add(k.toLowerCase());
    }
  }
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  for (const [dim, n, spread] of [['surface', 400, 31], ['fournaise', 150, 19], ['elise', 100, 5], ['ioanna', 160, 4], ['abysses', 220, 23]]) {
    const gen = createGenerator(dim, 12345);
    const side = Math.ceil(Math.sqrt(n));
    for (let i = 0; i < n; i++) {
      data.fill(0);
      gen.fillChunk((i % side - side / 2) * spread, (Math.floor(i / side) - side / 2) * spread, data);
      for (const num of new Set(data)) found.add(BLOCK_DEFS[num].key);
    }
  }
  return found;
}

/** Fermeture : tout ce qu'on peut obtenir en survie. Rend l'ensemble des clés d'objets. */
function obtainable(world) {
  const have = new Set();
  const ok = (want) => (want.startsWith('#') ? (RECIPES.tags[want] ?? []).some((k) => have.has(k)) : have.has(want));
  const add = (id) => { if (!have.has(id)) { have.add(id); return true; } return false; };
  const canMine = (key) => {
    const b = BASES[key];
    if (!b || b.hardness < 0) return false;
    if (!b.toolLevel) return true;
    return [...have].some((k) => ITEMS[k]?.tool?.type === b.tool && ITEMS[k].tool.level >= TIER_LEVEL[b.toolLevel]);
  };
  const dropsOf = (key) => {
    const table = LOOT_BLOCKS[key];
    const out = table ? table.flatMap((e) => [e.id, ...(e.otherwise ? [e.otherwise] : [])]) : ITEMS[key] ? [key] : [];
    for (const e of lootAgriculture.mature[key] ?? []) out.push(e.id);
    return out;
  };
  // Blocs présents dans le monde : ceux générés, puis tout bloc qu'on pose soi-même (et qu'on peut
  // donc casser à nouveau, avec son butin propre : feuilles → pousses, cultures → graines…).
  const placed = new Set(world);
  const mobs = Object.keys(SPECIES);
  for (const m of mobs) for (const e of LOOT[m] ?? []) add(e.id);
  for (const t of Object.values(LOOT_TABLES)) for (const e of [...t.entries, ...(t.always ?? [])]) add(e.item);
  // Échanges des villageois (un cartographe vend ses cartes d'exploration).
  for (const levels of Object.values(JOB_TRADES)) for (const lv of levels) for (const tr of lv) add(tr.get.id);
  // Générateurs des épreuves (la clé, funeste la nuit) et coffres-forts.
  add('cle_epreuves'); add('cle_epreuves_funeste');
  for (const t of [TRIAL_REWARDS, TRIAL_REWARDS_FUNESTE, VAULT_LOOT, VAULT_LOOT_FUNESTE]) for (const [id] of t) add(id);
  let changed = true;
  while (changed) {
    changed = false;
    // Ce qu'on pose soi-même : blocs, graines plantées (« plants »), seaux vidés (« places »).
    for (const k of have) {
      const it = ITEMS[k];
      for (const b of [it?.kind === 'block' && k, it?.plants, it?.places]) {
        if (b && BASES[b] && !placed.has(b)) { placed.add(b); changed = true; }
      }
    }
    // Transformations d'un bloc posé (blocs.js, simulation.js) : il devient un autre bloc du monde.
    for (const key of [...placed]) {
      const b = BASES[key];
      const axe = [...have].some((k) => ITEMS[k]?.tool?.type === 'hache');
      for (const to of [b.agesTo, b.diesTo, b.hardensTo, axe && b.strippedTo, axe && b.scrapesTo, b.absorbs && 'eponge_mouillee']) {
        if (to && BASES[to] && !placed.has(to)) { placed.add(to); changed = true; }
      }
    }
    for (const key of placed) if (canMine(key)) for (const id of dropsOf(key)) changed = add(id) || changed;
    // Le bloc lui-même : Toucher de soie (table d'enchantement, ou livre pêché) et cisailles.
    const silk = ENCHANTMENTS.toucher_soie && (have.has('table_enchantement') || have.has('livre_enchante'))
      && [...have].some((k) => ENCHANTMENTS.toucher_soie.tools.includes(ITEMS[k]?.tool?.type));
    for (const key of placed) {
      if (!ITEMS[key] || !canMine(key)) continue;
      if (silk || (have.has('cisailles') && isShearable(BASES[key].first))) changed = add(key) || changed;
    }
    for (const r of RECIPES.shaped) if (Object.values(r.key).every(ok)) changed = add(r.result.id) || changed;
    for (const r of RECIPES.shapeless) if (r.ingredients.every(ok)) changed = add(r.result.id) || changed;
    for (const r of RECIPES.smelting) if (ok(r.input)) changed = add(r.result) || changed;
    for (const [from, map] of Object.entries(BREWING)) {
      if (!have.has(from)) continue;
      for (const [ing, to] of Object.entries(map)) if (have.has(ing)) changed = add(to) || changed;
    }
    if (have.has('canne_a_peche')) for (const [id] of [...FISH, ...JUNK, ...TREASURE]) changed = add(id) || changed;
    if (have.has('lingot_or')) for (const [id] of BARTER) changed = add(id) || changed;   // troc du groinard
    if (have.has('papier')) for (const [id] of COUNSEL) changed = add(id) || changed;     // conseil de l'avocat
    if (have.has('piece_conviction')) for (const e of VERDICT) changed = add(e.id) || changed; // récompense du juge
    for (const [id, needs] of SPECIAL) if (needs.every((n) => have.has(n))) changed = add(id) || changed;
  }
  return have;
}

const WORLD = generatedBlocks();
const HAVE = obtainable(WORLD);

test('les recettes et les tables de butin ne citent que des objets qui existent', () => {
  const missing = new Set();
  const check = (id, where) => { if (!id.startsWith('#') && !ITEMS[id]) missing.add(`${id} (${where})`); };
  for (const [tag, list] of Object.entries(RECIPES.tags)) for (const id of list) check(id, `étiquette ${tag}`);
  for (const r of RECIPES.shaped) { check(r.result.id, 'recette'); for (const v of Object.values(r.key)) check(v, `recette de ${r.result.id}`); }
  for (const r of RECIPES.shapeless) { check(r.result.id, 'recette'); for (const v of r.ingredients) check(v, `recette de ${r.result.id}`); }
  for (const r of RECIPES.smelting) { check(r.input, 'cuisson'); check(r.result, `cuisson de ${r.input}`); }
  for (const id of Object.keys(RECIPES.fuels)) check(id, 'combustible');
  for (const [b, t] of Object.entries(LOOT_BLOCKS)) for (const e of t) { check(e.id, `butin du bloc ${b}`); if (e.otherwise) check(e.otherwise, `butin du bloc ${b}`); }
  for (const [b, t] of Object.entries(lootAgriculture.mature)) for (const e of t) check(e.id, `culture ${b}`);
  for (const [m, t] of Object.entries(LOOT)) for (const e of t) check(e.id, `butin de ${m}`);
  for (const [c, t] of Object.entries(LOOT_TABLES)) for (const e of t.entries) check(e.item, `coffre ${c}`);
  for (const [id] of [...FISH, ...JUNK, ...TREASURE]) check(id, 'pêche');
  for (const [from, map] of Object.entries(BREWING)) for (const [ing, to] of Object.entries(map)) { check(from, 'alambic'); check(ing, 'alambic'); check(to, 'alambic'); }
  assert.deepEqual([...missing].sort(), []);
});

test('chaque tag de recette contient au moins un objet', () => {
  const empty = Object.entries(RECIPES.tags).filter(([, l]) => !l.length).map(([t]) => t);
  assert.deepEqual(empty, []);
});

test('tout objet disponible en survie peut s’obtenir (génération, minage, butin, fabrication…)', () => {
  const missing = Object.keys(ITEMS).filter((k) => !isCreativeOnly(k) && !HAVE.has(k)).sort();
  assert.deepEqual(missing, [], `${missing.length} objet(s) impossibles à obtenir en survie :\n  ${missing.join('\n  ')}`);
});

test('les objets réservés au Créatif restent introuvables en survie', () => {
  for (const k of CREATIVE_ONLY) assert.ok(!HAVE.has(k), `${k} est obtenable : retirez-le de CREATIVE_ONLY`);
});

test('aucune recette n’en masque une autre (même entrée, résultat différent)', () => {
  const clash = [];
  const seen = new Map();
  const note = (sig, result, kind) => {
    const prev = seen.get(sig);
    if (prev !== undefined && prev !== result) clash.push(`${kind} ${sig} : ${prev} / ${result}`);
    else seen.set(sig, result);
  };
  for (const r of RECIPES.smelting) note(`cuisson:${r.input}`, r.result, 'cuisson');
  for (const r of RECIPES.shaped) note(`forme:${r.pattern.map((row) => [...row].map((c) => (c === ' ' ? '.' : r.key[c])).join(',')).join('/')}`, r.result.id, 'recette');
  for (const r of RECIPES.shapeless) note(`libre:${[...r.ingredients].sort().join('+')}`, r.result.id, 'recette');
  assert.deepEqual(clash, []);
});

test('Toucher de soie et cisailles rendent le bloc lui-même', async () => {
  const { harvestDrops } = await import('../src/gameplay/crafting.js');
  const { BLOCK } = await import('../src/world/blocks.js');
  const pioche = ITEMS.pioche_fer, cisailles = ITEMS.cisailles;
  assert.deepEqual(harvestDrops(BLOCK.MINERAI_DIAMANT, pioche, { id: 'pioche_fer', count: 1 }), [{ id: 'diamant', count: 1 }]);
  assert.deepEqual(harvestDrops(BLOCK.MINERAI_DIAMANT, pioche, { id: 'pioche_fer', count: 1, ench: { toucher_soie: 1 } }), [{ id: 'minerai_diamant', count: 1 }]);
  assert.deepEqual(harvestDrops(BLOCK.FEUILLES_CHENE, cisailles, { id: 'cisailles', count: 1 }), [{ id: 'feuilles_chene', count: 1 }]);
  assert.deepEqual(harvestDrops(BLOCK.HERBE_HAUTE, cisailles, { id: 'cisailles', count: 1 }), [{ id: 'herbe_haute', count: 1 }]);
  // Les cisailles ne changent rien sur un bloc qui ne s'y prête pas ; la soie ne contourne pas l'outil requis.
  assert.deepEqual(harvestDrops(BLOCK.TERRE, cisailles, { id: 'cisailles', count: 1 }), [{ id: 'terre', count: 1 }]);
  assert.deepEqual(harvestDrops(BLOCK.MINERAI_DIAMANT, ITEMS.pioche_bois, { id: 'pioche_bois', count: 1, ench: { toucher_soie: 1 } }), []);
});

test('Toucher de soie et Fortune ne se cumulent pas', async () => {
  const { applyBook } = await import('../src/gameplay/enchanting.js');
  const pioche = { id: 'pioche_fer', count: 1, ench: { fortune: 2 } };
  assert.equal(applyBook(pioche, { id: 'livre_enchante', count: 1, ench: { toucher_soie: 1 } }), null);
  assert.deepEqual(applyBook({ id: 'pioche_fer', count: 1 }, { id: 'livre_enchante', count: 1, ench: { toucher_soie: 1 } }).ench, { toucher_soie: 1 });
});
