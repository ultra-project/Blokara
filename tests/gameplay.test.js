// Fabrication, cuisson, minage, butin, inventaire (cahier des charges §5-6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findRecipe, smeltResult, fuelValue, breakTime, canHarvest, blockDrops } from '../src/gameplay/crafting.js';
import { getItem, ITEMS } from '../src/items/items.js';
import { Inventory } from '../src/items/Inventory.js';
import { BLOCK } from '../src/world/blocks.js';
import recipes from '../src/data/recipes.json' with { type: 'json' };

const g3 = (...cells) => cells.map((c) => c ?? null);

test('recettes de référence du cahier (§6.1)', () => {
  assert.deepEqual(findRecipe(g3('buche_chene', null, null, null), 2, 2), { id: 'planches_chene', count: 4 });
  assert.deepEqual(findRecipe(g3(null, 'planches_chene', null, 'planches_chene'), 2, 2), { id: 'baton', count: 4 });
  const p = 'planches_chene';
  assert.deepEqual(findRecipe(g3(p, p, p, p), 2, 2), { id: 'etabli', count: 1 });
  const c = 'pierre_taillee';
  assert.deepEqual(findRecipe(g3(c, c, c, c, null, c, c, c, c), 3, 3), { id: 'fourneau', count: 1 });
  assert.deepEqual(findRecipe(g3(p, p, p, p, null, p, p, p, p), 3, 3), { id: 'coffre', count: 1 });
  const s = 'baton';
  assert.deepEqual(findRecipe(g3(c, c, c, null, s, null, null, s, null), 3, 3), { id: 'pioche_pierre', count: 1 });
  // L'ardoisombre taillée compte comme pierre taillée (tag).
  const d = 'ardoisombre_taillee';
  assert.equal(findRecipe(g3(d, d, d, null, s, null, null, s, null), 3, 3).id, 'pioche_pierre');
});

test('recettes : position libre dans la grille et miroir horizontal', () => {
  const p = 'planches_chene', s = 'baton';
  // Pelle décalée dans la colonne de droite.
  assert.equal(findRecipe(g3(null, null, p, null, null, s, null, null, s), 3, 3).id, 'pelle_bois');
  // Hache et sa version miroir.
  assert.equal(findRecipe(g3(p, p, null, p, s, null, null, s, null), 3, 3).id, 'hache_bois');
  assert.equal(findRecipe(g3(null, p, p, null, s, p, null, s, null), 3, 3).id, 'hache_bois');
  assert.equal(findRecipe(g3(p, null, null, null, null, null, null, null, null), 3, 3), null);
});

test('toutes les recettes produisent des objets connus', () => {
  for (const r of [...recipes.shaped, ...recipes.shapeless]) assert.ok(getItem(r.result.id), r.result.id);
  for (const r of recipes.smelting) assert.ok(getItem(r.result), r.result);
  for (const id of Object.keys(recipes.fuels)) assert.ok(getItem(id), id);
});

test('cuisson et combustibles (§6.2)', () => {
  assert.equal(smeltResult('minerai_fer'), 'lingot_fer');
  assert.equal(smeltResult('boeuf_cru'), 'steak');
  assert.equal(smeltResult('buche_chene'), 'charbon_de_bois');
  assert.equal(smeltResult('terre'), null);
  assert.equal(fuelValue('charbon'), 8);
  assert.equal(fuelValue('planches_chene'), 1.5);
});

test('minage : temps, outil requis et butin (§4.3)', () => {
  const pioBois = getItem('pioche_bois'), pioPierre = getItem('pioche_pierre'), pelle = getItem('pelle_bois');
  assert.equal(breakTime(BLOCK.TERRE, null), 0.75);                    // 0,5 × 1,5
  assert.ok(Math.abs(breakTime(BLOCK.TERRE, pelle) - 0.375) < 1e-9);    // ÷ vitesse 2
  assert.equal(breakTime(BLOCK.PIERRE, null), 7.5);                     // pas d'outil : × 5
  assert.equal(breakTime(BLOCK.PIERRE, pioBois), 1.125);                // 1,5 × 1,5 ÷ 2
  assert.equal(breakTime(BLOCK.ROCHE_MERE, pioBois), Infinity);
  assert.equal(breakTime(BLOCK.TORCHE, null), 0);
  assert.equal(canHarvest(BLOCK.MINERAI_FER, pioBois), false);
  assert.equal(canHarvest(BLOCK.MINERAI_FER, pioPierre), true);
  assert.deepEqual(blockDrops(BLOCK.PIERRE, null), []);
  assert.deepEqual(blockDrops(BLOCK.PIERRE, pioBois), [{ id: 'pierre_taillee', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.BLOC_HERBE, null), [{ id: 'terre', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.MINERAI_CHARBON, pioBois), [{ id: 'charbon', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.GRAVIER, null, () => 0.5), [{ id: 'gravier', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.GRAVIER, null, () => 0.01), [{ id: 'silex', count: 1 }]);
});

test('inventaire : piles de 64, outils non empilables, reste', () => {
  const inv = new Inventory(3);
  assert.equal(inv.add('terre', 100), 0);
  assert.deepEqual(inv.slots.map((s) => s?.count), [64, 36, undefined]);
  assert.equal(inv.add('pioche_fer', 2), 1);
  assert.equal(inv.count('terre'), 100);
  assert.equal(inv.add('terre', 40), 12);
  assert.equal(ITEMS.pioche_fer.stack, 1);
});

import { Vitals } from '../src/player/Vitals.js';
import { tickFurnace } from '../src/gameplay/BlockEntities.js';

test('fourneau : 1 charbon cuit 8 minerais en 80 s', () => {
  const f = { type: 'fourneau', slots: [{ id: 'minerai_fer', count: 10 }, { id: 'charbon', count: 1 }, null], burn: 0, burnMax: 0, cook: 0 };
  for (let i = 0; i < 100 * 20; i++) tickFurnace(f, 0.05);
  assert.equal(f.slots[2].id, 'lingot_fer');
  assert.equal(f.slots[2].count, 8);
  assert.equal(f.slots[0].count, 2);
  assert.equal(f.slots[1], null);
});

test('vitals : régénération si faim ≥ 18, famine jusqu\'à 1 PV en Normal', () => {
  const v = new Vitals();
  v.health = 10; v.saturation = 0;
  for (let i = 0; i < 20 * 20; i++) v.tick(0.05, {}); // 20 s
  // 1 PV toutes les 4 s, chaque soin coûte 6 d'épuisement : la faim passe sous 18 et la régénération s'arrête.
  assert.ok(v.health > 10 && v.health < 15, `vie ${v.health}`);
  assert.ok(v.hunger < 18);
  const s = new Vitals();
  s.hunger = 0; s.saturation = 0;
  for (let i = 0; i < 200 * 20; i++) s.tick(0.05, { difficulty: 'normal' });
  assert.equal(s.health, 1);
});

test('vitals : noyade après 15 s, invulnérabilité 0,5 s', () => {
  const v = new Vitals();
  v.hunger = 17; // pas de régénération pendant le test
  for (let i = 0; i < 15 * 20; i++) v.tick(0.05, { headInWater: true });
  assert.equal(v.health, 20);
  for (let i = 0; i < 3 * 20; i++) v.tick(0.05, { headInWater: true });
  assert.ok(v.health <= 16 && v.health >= 14, `vie ${v.health}`); // 2 PV par seconde
  const w = new Vitals();
  w.hunger = 17;
  assert.equal(w.damage(3, 'mob'), true);
  assert.equal(w.damage(3, 'mob'), false);
  w.tick(0.6, {});
  assert.equal(w.damage(3, 'mob'), true);
  assert.equal(w.health, 14);
});

test('vitals : épuisement -> saturation puis faim', () => {
  const v = new Vitals();
  v.saturation = 1;
  v.addExhaustion(8);
  assert.equal(v.saturation, 0);
  assert.equal(v.hunger, 19);
  v.eat({ hunger: 8, saturation: 12.8 }, () => 1);
  assert.equal(v.hunger, 20);
  assert.equal(v.saturation, 12.8);
});
