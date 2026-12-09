// Lot 6 : créatures manquantes (variantes de climat, vache à champignons, métiers des villageois…).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { SPECIES, VARIANTS, pickVariant, climateOf, validVariant } from '../src/entity/species.js';
import { pickPassiveType } from '../src/entity/spawning.js';
import { buildModel, disposeModel, animateModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { BLOCK } from '../src/world/blocks.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { eggKey } from '../src/items/spawnEggs.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

function makeManager() {
  const world = { getBlock: (x, y) => (y === 0 ? BLOCK.PIERRE : 0), setBlock: () => true, isChunkReadyAt: () => true };
  const inventory = new Inventory();
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), mode: 'survie', dead: false, creative: false, yaw: 0, inventory, selected: 0,
    isAction: () => false, damage: () => true, useDurability() {},
    get selectedStack() { return inventory.get(0); }, get heldItem() { return getItem(inventory.get(0)?.id); },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  player.entities = entities;
  return { entities, player, inventory };
}

const shapes = (type, key) => {
  const m = buildModel(type, key);
  animateModel(m, { walk: 1, amount: 1, headYaw: 0, headPitch: 0, time: 1 });
  const n = Object.keys(m.parts).length;
  disposeModel(m);
  return n;
};

test('climat : vaches, cochons et poules ont une robe froide ou chaude selon le biome', () => {
  assert.equal(climateOf('taiga_enneigee'), 'froid');
  assert.equal(climateOf('pics_enneiges'), 'froid');
  assert.equal(climateOf('savane'), 'chaud');
  assert.equal(climateOf('desert'), 'chaud');
  assert.equal(climateOf('plaines'), 'tempere');
  for (const t of ['vache', 'cochon', 'poulet']) {
    assert.equal(pickVariant(t, Math.random, 'taiga'), 'froid');
    assert.equal(pickVariant(t, Math.random, 'jungle'), 'chaud');
    assert.equal(pickVariant(t, Math.random, 'foret'), 'tempere');
    for (const k of ['tempere', 'froid', 'chaud']) {
      assert.ok(validVariant(t, k));
      assert.ok(shapes(t, k) > 8, `${t} ${k}`);
    }
  }
  // Les robes diffèrent vraiment (parties propres).
  const parts = (t, k) => { const m = buildModel(t, k); const p = Object.keys(m.parts); disposeModel(m); return p; };
  assert.ok(parts('vache', 'froid').includes('fringe') && parts('vache', 'froid').includes('skirt'));
  assert.ok(parts('vache', 'chaud').includes('hump') && parts('vache', 'chaud').includes('dewlap'));
  assert.ok(parts('cochon', 'chaud').includes('crest'));
});

test('vache à champignons : champs de champignons, bol, cisailles', () => {
  assert.equal(pickPassiveType('champs_champignons', () => 0), 'vache_champignon');
  assert.ok(fr['mob.vache_champignon'] && en['mob.vache_champignon']);
  assert.ok(getItem(eggKey('vache_champignon')));
  for (const k of ['rouge', 'brune']) assert.ok(shapes('vache_champignon', k) > 15);
  const { entities, player, inventory } = makeManager();
  const cow = entities.spawnMob('vache_champignon', 2.5, 1, 0.5, { variant: 'rouge' });
  cow.name = 'Rosée';
  inventory.set(0, { id: 'bol', count: 1 });
  assert.ok(entities.interact(cow, player));
  assert.equal(inventory.count('ragout_champignons'), 1);
  inventory.set(0, { id: 'cisailles', count: 1 });
  let fx = null;
  const off = events.on('mob:unshroom', (e) => { fx = e; });
  assert.ok(entities.interact(cow, player));
  off();
  assert.ok(cow.removed);
  const plain = entities.mobs.find((m) => m.type === 'vache');
  assert.ok(plain, 'elle redevient une vache');
  assert.equal(plain.name, 'Rosée', 'elle garde son nom');
  assert.equal(entities.items.filter((it) => it.stack.id === 'champignon_rouge').length, 5);
  assert.ok(fx);
});

test('villageois : treize métiers, chacun sa tenue', () => {
  const jobs = VARIANTS.villageois.map(([k]) => k);
  assert.equal(jobs.length, 13);
  for (const k of ['armurier', 'boucher', 'cartographe', 'pretre', 'pecheur', 'flechier', 'tanneur', 'macon', 'berger', 'outilleur', 'fermier', 'forgeron', 'erudit']) {
    assert.ok(jobs.includes(k), k);
    assert.ok(shapes('villageois', k) >= 7, k);
  }
  const total = VARIANTS.villageois.reduce((n, [, w]) => n + w, 0);
  assert.ok(Math.abs(total - 1) < 1e-9, `poids des métiers : ${total}`);
});
