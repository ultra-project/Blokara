// Lot 5a : disques de musique (titres et morceaux originaux), fragments de disque, tourne-disque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/items/items.js';
import { MOODS, composePiece } from '../src/audio/music.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { LOOT_TABLES } from '../src/world/structures/index.js';
import { itemCategory } from '../src/items/categories.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const DISCS = Object.values(ITEMS).filter((it) => it.kind === 'disc');

test('21 disques, chacun avec un titre original, une ambiance connue et une graine propre', () => {
  assert.equal(DISCS.length, 21);
  const seeds = new Set();
  for (const d of DISCS) {
    assert.ok(MOODS[d.disc.mood], `${d.key} : ambiance ${d.disc.mood}`);
    assert.equal(d.stack, 1);
    assert.match(fr[`item.${d.key}`], /^Disque de musique : /);
    assert.match(en[`item.${d.key}`], /^Music disc: /);
    seeds.add(d.disc.seed);
    assert.equal(itemCategory(d.key), 'fonctionnels');
  }
  assert.equal(seeds.size, DISCS.length);
});

test('chaque disque compose un morceau différent et déterministe', () => {
  const first = new Set();
  for (const d of DISCS) {
    const a = composePiece(d.disc.mood, d.disc.seed), b = composePiece(d.disc.mood, d.disc.seed);
    assert.ok(a.events.length > 8 && a.duration >= 50, d.key);
    assert.deepEqual(a.events.slice(0, 10), b.events.slice(0, 10));
    first.add(JSON.stringify(a.events.slice(0, 6)));
  }
  assert.equal(first.size, DISCS.length);
});

test('les disques se trouvent dans des coffres ; 9 fragments donnent le disque « Éclats »', () => {
  const inLoot = new Set(Object.values(LOOT_TABLES).flatMap((t) => t.entries.map((e) => e.item)));
  for (const d of DISCS) if (d.key !== 'disque_eclats') assert.ok(inLoot.has(d.key), d.key);
  assert.ok(inLoot.has('fragment_disque'));
  assert.equal(findRecipe(Array(9).fill('fragment_disque'), 3, 3)?.id, 'disque_eclats');
});
