import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipesFor, ingredientItems, droppedBy, craftingSteps, bookItems } from '../src/gameplay/recipeBook.js';
import { ITEMS } from '../src/items/items.js';

test('livre de recettes : pioche en bois, recette d\'établi 3×3', () => {
  const [r] = recipesFor('pioche_bois');
  assert.equal(r.kind, 'shaped');
  assert.equal(r.w, 3);
  assert.equal(r.h, 3);
  assert.equal(r.table, true);
  assert.deepEqual(r.cells.slice(0, 3), ['#planches', '#planches', '#planches']);
});

test('livre de recettes : planches faites dans l\'inventaire, lingot au fourneau', () => {
  const planks = recipesFor('planches_chene');
  assert.ok(planks.some((r) => !r.table && r.count === 4));
  assert.ok(recipesFor('lingot_fer').some((r) => r.kind === 'smelt' && r.cells[0] === 'minerai_fer'));
});

test('livre de recettes : un tag donne ses objets, les étapes remontent la chaîne', () => {
  assert.ok(ingredientItems('#planches').includes('planches_chene'));
  const steps = craftingSteps('pioche_bois').map((s) => s.id);
  assert.ok(steps.includes('planches_chene'));
  assert.ok(steps.includes('baton'));
  assert.ok(steps.indexOf('planches_chene') < steps.indexOf('baton'), 'les planches avant les bâtons');
});

test('livre de recettes : sources de butin et liste sans œufs', () => {
  assert.ok(droppedBy('pousse_chene').includes('feuilles_chene'));
  const items = bookItems();
  assert.ok(items.length > 100);
  assert.ok(items.every((id) => ITEMS[id].kind !== 'spawn_egg'));
});
