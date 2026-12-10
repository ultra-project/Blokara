// Objets génériques : cuivre, mailles, lances, minerais bruts, nourriture, lait, longue-vue, bouclier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK } from '../src/world/blocks.js';
import { getItem, maxDurability } from '../src/items/items.js';
import { itemCategory } from '../src/items/categories.js';
import { findRecipe, smeltResult, blockDrops, canHarvest } from '../src/gameplay/crafting.js';
import { drinkPotion } from '../src/gameplay/potions.js';
import { Vitals } from '../src/player/Vitals.js';
import { shieldBlocks } from '../src/player/Player.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const NEW = [
  'pioche_cuivre', 'pelle_cuivre', 'hache_cuivre', 'houe_cuivre', 'epee_cuivre',
  'lance_bois', 'lance_pierre', 'lance_cuivre', 'lance_fer', 'lance_or', 'lance_diamant',
  'casque_cuivre', 'plastron_cuivre', 'jambieres_cuivre', 'bottes_cuivre',
  'casque_mailles', 'plastron_mailles', 'jambieres_mailles', 'bottes_mailles',
  'pepite_fer', 'pepite_cuivre', 'anneaux_fer', 'fer_brut', 'or_brut', 'cuivre_brut', 'eclat_amethyste', 'alveole_miel', 'feves_cacao',
  'cookie', 'gateau', 'pomme_doree', 'algue_sechee', 'ragout_lapin', 'fiole_miel', 'pomme_de_terre_empoisonnee',
  'seau_lait', 'boussole', 'montre', 'longue_vue', 'bouclier',
];
const g = (...c) => c;

test('objets : chacun existe et porte un nom en français et en anglais', () => {
  for (const key of NEW) {
    assert.ok(getItem(key), key);
    assert.ok(fr[`item.${key}`] && en[`item.${key}`], `nom de ${key}`);
    assert.ok(itemCategory(key), `catégorie de ${key}`);
  }
  assert.equal(itemCategory('bouclier'), 'combat');
  assert.equal(itemCategory('lance_fer'), 'combat');
  assert.equal(itemCategory('longue_vue'), 'outils');
  assert.equal(itemCategory('pomme_doree'), 'nourriture');
});

test('objets : outils en cuivre entre la pierre et le fer', () => {
  const c = 'lingot_cuivre', s = 'baton';
  assert.deepEqual(findRecipe(g(c, c, c, null, s, null, null, s, null), 3, 3), { id: 'pioche_cuivre', count: 1 });
  const cu = getItem('pioche_cuivre').tool, st = getItem('pioche_pierre').tool, fe = getItem('pioche_fer').tool;
  assert.ok(cu.durability > st.durability && cu.durability < fe.durability);
  // Niveau « pierre » : le cuivre mine le fer, pas le diamant.
  assert.ok(canHarvest(BLOCK.MINERAI_FER, getItem('pioche_cuivre')));
  assert.ok(!canHarvest(BLOCK.MINERAI_DIAMANT, getItem('pioche_cuivre')));
  assert.ok(getItem('lance_fer').tool.reach > 0);
});

test('objets : minerais bruts, pépites et blocs bruts', () => {
  assert.deepEqual(blockDrops(BLOCK.MINERAI_FER, getItem('pioche_pierre')), [{ id: 'fer_brut', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.MINERAI_CUIVRE_ARDOISOMBRE, getItem('pioche_pierre')), [{ id: 'cuivre_brut', count: 1 }]);
  assert.equal(smeltResult('fer_brut'), 'lingot_fer');
  assert.equal(smeltResult('or_brut'), 'lingot_or');
  assert.equal(smeltResult('minerai_fer'), 'lingot_fer', 'le minerai entier se cuit toujours');
  const r = 'fer_brut';
  assert.deepEqual(findRecipe(g(r, r, r, r, r, r, r, r, r), 3, 3), { id: 'bloc_fer_brut', count: 1 });
  assert.deepEqual(findRecipe(g('lingot_fer', null, null, null), 2, 2), { id: 'pepite_fer', count: 9 });
  const n = 'pepite_fer';
  assert.deepEqual(findRecipe(g(n, n, n, n, null, n, n, n, n), 3, 3), { id: 'anneaux_fer', count: 2 });
  const a = 'anneaux_fer';
  assert.deepEqual(findRecipe(g(a, null, a, a, a, a, a, a, a), 3, 3), { id: 'plastron_mailles', count: 1 });
  assert.ok(BLOCK.BLOC_CUIVRE_BRUT !== undefined && BLOCK.BLOC_OR_BRUT !== undefined);
  const drops = blockDrops(BLOCK.CRISTAL_AMETHYSTE, getItem('pioche_bois'), () => 0);
  assert.equal(drops[0].id, 'eclat_amethyste');
});

test('objets : nourriture et lait', () => {
  const v = new Vitals();
  v.hunger = 10;
  v.eat(getItem('pomme_doree').food, () => 0);
  assert.ok(v.hasEffect('regeneration'));
  assert.equal(getItem('ragout_lapin').food.returns, 'bol');
  assert.equal(smeltResult('varech'), 'algue_sechee');
  assert.deepEqual(findRecipe(g('ble', 'feves_cacao', 'ble', null, null, null, null, null, null), 3, 3), { id: 'cookie', count: 8 });
  // Le lait chasse les effets et rend le seau vide.
  v.addEffect('poison', 10);
  assert.deepEqual(drinkPotion(v, 'seau_lait'), { id: 'seau', count: 1 });
  assert.equal(v.hasEffect('poison'), false);
  assert.equal(v.hasEffect('regeneration'), false);
  // Une potion ordinaire rend toujours la fiole.
  assert.deepEqual(drinkPotion(v, 'potion_soin'), { id: 'fiole', count: 1 });
});

test('objets : le bouclier levé arrête les coups des créatures, pas la chute', () => {
  assert.equal(shieldBlocks('mob', true), true);
  assert.equal(shieldBlocks('projectile', true), true);
  assert.equal(shieldBlocks('chute', true), false);
  assert.equal(shieldBlocks('mob', false), false);
  assert.ok(maxDurability('bouclier') > 0);
  assert.ok(getItem('longue_vue').zoom < 1);
});
