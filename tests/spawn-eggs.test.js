// Œufs d'apparition (écran Créatif) : un œuf par créature, qui la fait apparaître.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { getItem, ITEMS } from '../src/items/items.js';
import { itemCategory, itemsInCategory, CATEGORIES } from '../src/items/categories.js';
import { SPECIES } from '../src/entity/species.js';
import { eggKey, EGG_COLORS } from '../src/items/spawnEggs.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { Player } = await import('../src/player/Player.js');

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) { return blocks.get(k(x, y, z)) ?? (y === 0 ? BLOCK.BLOC_HERBE : BLOCK.AIR); },
    isChunkReadyAt: () => true,
  };
}

function makeManager(mode = 'survie', held = null) {
  const removed = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), mode, creative: mode === 'creatif', selected: 0,
    get heldItem() { return getItem(held); },
    inventory: { removeFrom: (i, n) => removed.push([i, n]), add: () => 0 },
  };
  const entities = new EntityManager({ scene: null, world: makeWorld(), player, cycle: { daylight: 1 } });
  entities.spawning = false;
  return { entities, player, removed };
}

test('un œuf d\'apparition par créature, rangé dans la catégorie Créatures', () => {
  assert.ok(CATEGORIES.some((c) => c.id === 'creatures'));
  const eggs = itemsInCategory('creatures');
  assert.equal(eggs.length, Object.keys(SPECIES).length);
  for (const type of Object.keys(SPECIES)) {
    const it = getItem(eggKey(type));
    assert.ok(it, `œuf de ${type}`);
    assert.equal(it.spawns, type);
    assert.equal(itemCategory(it.key), 'creatures');
    assert.ok(EGG_COLORS[type], `couleurs de l'œuf de ${type}`);
  }
  // Seuls les œufs d'apparition sont dans la catégorie (l'œuf de poule reste un matériau).
  assert.equal(itemCategory('oeuf'), 'materiaux');
  assert.ok(Object.values(ITEMS).filter((i) => i.spawns).every((i) => SPECIES[i.spawns]));
  for (const l of [fr, en]) assert.match(l['item.oeuf_apparition'], /\{mob\}/);
});

test('œuf : fait apparaître la créature, consommé en survie seulement', () => {
  for (const mode of ['survie', 'creatif']) {
    const { entities, removed } = makeManager(mode);
    for (const type of Object.keys(SPECIES)) {
      const mob = entities.spawnFromEgg(type, 3.5, 1, 0.5);
      assert.equal(mob.type, type);
      assert.ok(mob.alive);
    }
    assert.equal(entities.mobs.length, Object.keys(SPECIES).length);
    assert.equal(removed.length, mode === 'survie' ? Object.keys(SPECIES).length : 0);
  }
  const { entities } = makeManager();
  assert.equal(entities.spawnFromEgg('licorne', 0, 1, 0), null);
});

test('œuf sur une créature de la même espèce : un petit apparaît', () => {
  const { entities, player } = makeManager('creatif', eggKey('vache'));
  const cow = entities.spawnMob('vache', 2.5, 1, 0.5);
  assert.ok(entities.interact(cow, player));
  assert.equal(entities.mobs.length, 2);
  assert.ok(entities.mobs[1].baby);
  // Autre espèce : rien (le clic passe au bloc derrière).
  const pig = entities.spawnMob('cochon', 4.5, 1, 0.5);
  assert.equal(entities.interact(pig, player), false);
  assert.equal(entities.mobs.length, 3);
});

test('clic droit avec un œuf sur un bloc : la créature apparaît sur la face visée', () => {
  const world = { getBlock: () => BLOCK.PIERRE, isSolidAt: () => false, isChunkReadyAt: () => true };
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  const calls = [];
  p.entities = { spawnFromEgg: (...a) => { calls.push(a); return {}; } };
  const egg = getItem(eggKey('rampeur'));
  p.target = { id: BLOCK.PIERRE, pos: new THREE.Vector3(4, 0, 2), normal: new THREE.Vector3(0, 1, 0) };
  p.useSpawnEgg(egg);
  assert.deepEqual(calls.at(-1).slice(0, 4), ['rampeur', 4.5, 1, 2.5]);
  p.target = { id: BLOCK.PIERRE, pos: new THREE.Vector3(4, 5, 2), normal: new THREE.Vector3(-1, 0, 0) };
  p.useSpawnEgg(egg);
  assert.deepEqual(calls.at(-1).slice(0, 4), ['rampeur', 3.5, 5, 2.5]);
  p.target = { id: BLOCK.PIERRE, pos: new THREE.Vector3(4, 5, 2), normal: new THREE.Vector3(0, -1, 0) };
  p.useSpawnEgg(egg);
  assert.deepEqual(calls.at(-1).slice(0, 4), ['rampeur', 4.5, 5 - SPECIES.rampeur.height, 2.5]);
  p.target = null;
  assert.equal(p.useSpawnEgg(egg), null);
});
