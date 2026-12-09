// Boîtes à clapet : 17 boîtes (16 teintes), contenu gardé une fois cassée, couvercle qui se soulève.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BASES, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { RECIPES, findRecipe } from '../src/gameplay/crafting.js';
import { modelBoxes } from '../src/world/mesher.js';
import { shellPixel } from '../src/items/icons.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const BOXES = Object.keys(BASES).filter((k) => k.startsWith('boite_clapet'));

test('boîtes à clapet : 17 boîtes, noms, contenu gardé, 27 cases', () => {
  assert.equal(BOXES.length, 17);
  const bes = new BlockEntities();
  for (const k of BOXES) {
    const d = BLOCK_DEFS[BASES[k].first];
    assert.ok(d.keepsContents && d.model === 'shellbox', k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], k);
    assert.equal(CONTAINER_TYPES[withState(d.num, { ouvert: true })], 'coffre');
  }
  const be = bes.ensure(0, 64, 0, BASES.boite_clapet.first);
  assert.equal(be.slots.length, 27);
});

test('boîtes à clapet : recette (coquilles et coffre), teinture', () => {
  assert.ok(RECIPES.shaped.some((r) => r.result.id === 'boite_clapet' && Object.values(r.key).includes('coquille_clapet') && Object.values(r.key).includes('coffre')));
  const dyed = findRecipe(['boite_clapet', 'colorant_rouge', null, null], 2, 2);
  assert.equal(dyed?.id, 'boite_clapet_rouge');
});

test('boîtes à clapet : couvercle soulevé = coque basse, dessins de la coque', () => {
  const closed = BLOCK_DEFS[BASES.boite_clapet.first];
  const open = BLOCK_DEFS[withState(closed.num, { ouvert: true })];
  assert.equal(modelBoxes(closed)[0][4], 1);
  assert.equal(modelBoxes(open)[0][4], 0.75);
  const [, seam] = shellPixel(2, 3, 11, closed.side);
  const [, lip] = shellPixel(2, 3, 12, closed.side);
  assert.ok(seam < 0.5 && lip > 1.1, 'joint sombre, lèvre claire');
  const [cavity] = shellPixel(0, 8, 8, closed.top, true);
  assert.ok(cavity[0] < 0.3, 'cavité sombre une fois ouverte');
});
