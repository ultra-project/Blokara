// Familles décoratives (lot 2) : bois de la Fournaise et bambou complets, laine et béton en dalles et
// escaliers, terre cuite émaillée, cuivre complet (sculpté, grilles, portes, trappes, chaînes,
// lanternes, barreaux) et ciré, pierres sculptées ; noms, onglet Créatif, recettes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BASES, BLOCK_STYLE, withState } from '../src/world/blocks.js';
import { placementFor, collisionBoxes, useBlock } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import '../src/gameplay/index.js';
import { axeResult, waxResult } from '../src/gameplay/blocs.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { findRecipe, smeltResult } from '../src/gameplay/crafting.js';
import { itemCategory } from '../src/items/categories.js';
import { ITEMS, getItem } from '../src/items/items.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };
import deco from '../src/data/recipes-deco.json' with { type: 'json' };

const NEW = Object.values(BASES).filter((b) => (deco.shaped.concat(deco.shapeless).some((r) => r.result.id === b.key))
  || deco.smelting.some((r) => r.result === b.key) || /_cire$|_denudee|^hyphes_|bloc_bambou_ecorce|cuivre_.*(terni|vert_de_gris|patine)/.test(b.key));

test('lot 2 : chaque nouveau bloc a un nom, un objet, une catégorie et un rendu', () => {
  assert.ok(NEW.length > 180, `${NEW.length} blocs`);
  for (const b of NEW) {
    assert.ok(fr[`block.${b.key}`] && en[`block.${b.key}`], `noms de ${b.key}`);
    assert.ok(ITEMS[b.key], `objet ${b.key}`);
    assert.ok(itemCategory(b.key), `catégorie de ${b.key}`);
    for (let s = 0; s < b.count; s++) assert.ok(modelBoxes(BLOCK_DEFS[b.first + s]).length > 0);
  }
});

test('patine : chaque chaîne de cuivre mène à un bloc qui existe et revient à la hache', () => {
  for (const b of Object.values(BASES)) {
    if (b.agesTo) assert.ok(BASES[b.agesTo], `${b.key} → ${b.agesTo}`);
    if (b.scrapesTo) assert.ok(BASES[b.scrapesTo], `${b.key} ← ${b.scrapesTo}`);
  }
  for (const fam of ['cuivre_sculpte', 'grille_cuivre', 'porte_cuivre', 'trappe_cuivre', 'chaine_cuivre', 'lanterne_cuivre']) {
    assert.equal(BASES[fam].agesTo, `${fam}_terni`);
    assert.equal(BASES[`${fam}_terni`].agesTo, `${fam}_vert_de_gris`);
    assert.equal(BASES[`${fam}_vert_de_gris`].agesTo, `${fam}_patine`);
    assert.equal(BASES[`${fam}_patine`].scrapesTo, `${fam}_vert_de_gris`);
  }
  assert.equal(BASES.barreaux_cuivre.agesTo, 'barreaux_cuivre_terni');
});

test('cuivre ciré : l\'alvéole de miel cire (plus de patine), la hache retire la cire', () => {
  const door = withState(BLOCK.PORTE_CUIVRE_TERNI, { half: 'lower', facing: 'e', open: true });
  const waxed = waxResult(door);
  assert.equal(BLOCK_DEFS[waxed].key, 'porte_cuivre_terni_cire');
  assert.deepEqual(BLOCK_DEFS[waxed].state, BLOCK_DEFS[door].state, 'même état');
  assert.equal(BASES.porte_cuivre_terni_cire.agesTo, undefined);
  assert.equal(BLOCK_DEFS[axeResult(waxed)].key, 'porte_cuivre_terni');
  assert.equal(waxResult(BLOCK.PIERRE), null);
  // Geste du joueur : l'alvéole est consommée, la porte entière est cirée.
  const blocks = new Map([['0,1,0', door], ['0,2,0', withState(door, { half: 'upper' })]]);
  const world = { getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? 0, setBlock: (x, y, z, n) => { blocks.set(`${x},${y},${z}`, n); return true; } };
  let removed = 0;
  const player = { world, creative: false, sneaking: false, selected: 0, inventory: { removeFrom: () => removed++ } };
  assert.ok(useItem({ player, item: getItem('alveole_miel'), target: { id: door, pos: { x: 0, y: 1, z: 0 } } }));
  assert.equal(BLOCK_DEFS[blocks.get('0,1,0')].key, 'porte_cuivre_terni_cire');
  assert.equal(BLOCK_DEFS[blocks.get('0,2,0')].key, 'porte_cuivre_terni_cire');
  assert.equal(removed, 1);
  // Chaque bloc de cuivre qui se patine a sa version cirée, et sa recette.
  for (const b of Object.values(BASES)) {
    if (!b.agesTo) continue;
    if (!b.key.includes('cuivre')) continue;
    assert.ok(BASES[`${b.key}_cire`], `${b.key}_cire`);
    assert.equal(findRecipe([b.key, 'alveole_miel'], 2, 1)?.id, `${b.key}_cire`);
  }
});

test('bois carmin et biscornu complets ; bambou', () => {
  for (const s of ['carmin', 'biscornu']) {
    for (const p of ['escaliers', 'dalle', 'barriere', 'portillon', 'porte', 'trappe', 'hyphes']) assert.ok(BASES[`${p}_${s}`], `${p}_${s}`);
  }
  assert.equal(BLOCK_DEFS[axeResult(BLOCK.TIGE_CARMIN)].key, 'tige_carmin_denudee');
  assert.equal(BLOCK_DEFS[axeResult(BLOCK.HYPHES_BISCORNU)].key, 'hyphes_biscornu_denudees');
  const P = 'planches_carmin', _ = null, B = 'baton';
  assert.equal(findRecipe([P, B, P, P, B, P], 3, 2)?.id, 'barriere_carmin');
  assert.equal(findRecipe([B, P, B, B, P, B], 3, 2)?.id, 'portillon_carmin');
  assert.equal(findRecipe(['tige_carmin_denudee'], 1, 1)?.id, 'planches_carmin');
  assert.equal(findRecipe(Array(9).fill('bambou'), 3, 3)?.id, 'bloc_bambou');
  assert.equal(findRecipe(['dalle_bambou', 'dalle_bambou'], 1, 2)?.id, 'mosaique_bambou');
  assert.equal(findRecipe(['planches_bambou', 'planches_bambou', 'planches_bambou', 'planches_bambou', 'planches_bambou', 'planches_bambou'], 2, 3)?.id, 'porte_bambou');
  void _;
});

test('laine et béton en dalles et escaliers, terre cuite émaillée', () => {
  assert.equal(findRecipe(['laine_rouge', 'laine_rouge', 'laine_rouge'], 3, 1)?.id, 'dalle_laine_rouge');
  assert.equal(findRecipe(['beton_bleu', null, null, 'beton_bleu', 'beton_bleu', null, 'beton_bleu', 'beton_bleu', 'beton_bleu'], 3, 3)?.id, 'escaliers_beton_bleu');
  assert.equal(BLOCK_DEFS[BLOCK.DALLE_LAINE_ROUGE].model, 'slab');
  assert.equal(BLOCK_DEFS[BLOCK.DALLE_LAINE_ROUGE].pattern, 'wool');
  let glazed = 0;
  for (const b of Object.values(BASES)) {
    if (!b.key.startsWith('terre_cuite_emaillee_')) continue;
    glazed++;
    assert.equal(smeltResult(b.key.replace('_emaillee', '')), b.key);
    assert.equal(BLOCK_STYLE[b.key], 4);
  }
  assert.equal(glazed, 16);
});

test('chaînes : posées dans l\'axe de la face visée, traversables autour des maillons', () => {
  const world = { getBlock: () => 0 };
  const [w] = placementFor({ world, num: BLOCK.CHAINE, x: 0, y: 0, z: 0, face: { x: 1, y: 0, z: 0 }, yaw: 0, hit: { x: 0, y: 0.5, z: 0.5 } });
  assert.equal(BLOCK_DEFS[w.num].state.axis, 'x');
  const [box] = collisionBoxes(BLOCK.CHAINE);
  assert.ok(box[3] - box[0] < 0.3 && box[4] - box[1] === 1, 'fine et verticale');
  assert.ok(modelBoxes(BLOCK_DEFS[w.num]).every((b) => b[3] - b[0] === 1), 'maillons le long de x');
  assert.equal(findRecipe(['pepite_fer', 'lingot_fer', 'pepite_fer'], 1, 3)?.id, 'chaine');
});

test('pierres sculptées, verre teinté, ardoisombre renforcée', () => {
  for (const k of ['pierre_sculptee', 'pierre_noire_sculptee', 'ardoisombre_sculptee', 'tuf_sculpte', 'quartz_sculpte', 'cuivre_sculpte']) {
    assert.equal(BLOCK_DEFS[BASES[k].first].pattern, 'stone_bricks', k);
    assert.equal(BLOCK_STYLE[k], 1, k);
  }
  assert.equal(findRecipe(['dalle_briques_pierre', 'dalle_briques_pierre'], 1, 2)?.id, 'pierre_sculptee');
  assert.equal(BLOCK_DEFS[BLOCK.VERRE_TEINTE].lightOpacity, 15, 'le verre teinté arrête la lumière');
  assert.equal(BLOCK_DEFS[BLOCK.VERRE_TEINTE].transparent, true);
  assert.ok(BLOCK_DEFS[BLOCK.ARDOISOMBRE_RENFORCEE].resistance >= 1200);
  assert.equal(smeltResult('basalte'), 'basalte_lisse');
  void useBlock;
});
