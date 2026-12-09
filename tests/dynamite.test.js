// Dynamite : allumée, elle devient une entité ; prise dans une explosion, elle part à son tour et ne
// se ramasse jamais ; aspect de la mèche et rampes de l'explosion en voxels.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { DYNAMITE_FUSE, CHAIN_FUSE, fuseLook } from '../src/entity/PrimedDynamite.js';
import { fireColor, voxelScale, ExplosionFX, MAX_VOXELS } from '../src/render/explosionFX.js';
import '../src/gameplay/index.js';
import { ignite } from '../src/gameplay/voltite.js';
import { events } from '../src/events.js';

const { PIERRE, AIR, DYNAMITE } = BLOCK;

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return y <= 0 ? PIERRE : AIR;
    },
    isChunkReadyAt: () => true,
  };
}

function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setup() {
  const world = makeWorld();
  const player = {
    position: new THREE.Vector3(60.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false, hits: [],
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: () => 0 },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng: seeded(3) });
  entities.spawning = false;
  globalThis.blokara = { entities };
  return { world, entities, player };
}
const ticks = (entities, n) => { for (let i = 0; i < n; i++) entities.tick(); };
const isDynamiteItem = (it) => it.stack.id === 'dynamite';

test('dynamite allumée : le bloc disparaît et devient une entité qui explose après la mèche', () => {
  const { world, entities } = setup();
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  world.setBlock(0, 1, 0, DYNAMITE);
  assert.ok(ignite(world, 0, 1, 0));
  assert.equal(world.getBlock(0, 1, 0), AIR, 'plus de bloc : on peut passer à travers');
  assert.equal(entities.dynamites.length, 1);
  const d = entities.dynamites[0];
  ticks(entities, 10);
  assert.ok(d.body.onGround, 'retombe sur le sol après son petit saut');
  ticks(entities, DYNAMITE_FUSE - 12);
  assert.equal(booms.length, 0);
  ticks(entities, 4);
  assert.equal(booms.length, 1);
  assert.equal(booms[0].power, 4);
  assert.equal(entities.dynamites.length, 0);
  off?.();
  delete globalThis.blokara;
});

test('réaction en chaîne : un tas de dynamites part entièrement et ne laisse aucune dynamite à ramasser', () => {
  const { world, entities } = setup();
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  // Un cube 3 × 2 × 3 de dynamite.
  for (let x = 0; x < 3; x++) for (let y = 1; y <= 2; y++) for (let z = 0; z < 3; z++) world.setBlock(x, y, z, DYNAMITE);
  assert.ok(ignite(world, 1, 2, 1));
  ticks(entities, DYNAMITE_FUSE + 2);
  assert.ok(booms.length >= 1);
  ticks(entities, 30 * 20);
  assert.equal(booms.length, 18, 'les 18 dynamites ont explosé');
  for (let x = 0; x < 3; x++) for (let y = 1; y <= 2; y++) for (let z = 0; z < 3; z++) {
    assert.notEqual(BLOCK_DEFS[world.getBlock(x, y, z)]?.key, 'dynamite');
  }
  assert.equal(entities.items.filter(isDynamiteItem).length, 0, 'aucune dynamite ramassable');
  assert.equal(entities.dynamites.length, 0);
  off?.();
  delete globalThis.blokara;
});

test('dynamite soufflée : mèche courte, projetée, jamais lâchée en objet', () => {
  const { world, entities } = setup();
  world.setBlock(2, 1, 0, DYNAMITE);
  const r = entities.explode(0.5, 1.5, 0.5, 4);
  assert.equal(r.chained, 1);
  assert.equal(world.getBlock(2, 1, 0), AIR);
  const d = entities.dynamites[0];
  assert.ok(d.fuse >= CHAIN_FUSE[0] && d.fuse <= CHAIN_FUSE[1], `mèche ${d.fuse}`);
  assert.ok(d.body.velocity.x > 0, 'projetée loin du centre');
  assert.equal(entities.items.filter(isDynamiteItem).length, 0);
  delete globalThis.blokara;
});

test('une dynamite déjà allumée est poussée par une autre explosion', () => {
  const { entities } = setup();
  const d = entities.primeDynamite(3, 1, 0, 200, { velocity: { x: 0, y: 0, z: 0 } });
  ticks(entities, 2);
  entities.explode(0.5, 1.5, 0.5, 4, { breakBlocks: false });
  assert.ok(d.body.velocity.x > 2 && d.body.velocity.y > 0);
});

test('mèche : clignote de plus en plus vite et gonfle à la fin', () => {
  const flashes = (from, to) => {
    let changes = 0, prev = 0;
    for (let left = from; left > to; left -= 0.5) {
      const on = fuseLook(left).flash > 0.05;
      if (on !== prev) changes++;
      prev = on;
    }
    return changes;
  };
  assert.ok(flashes(40, 20) > flashes(80, 60), 'clignote plus vite vers la fin');
  assert.equal(fuseLook(40).scale, 1);
  assert.ok(fuseLook(1).scale > 1.2, 'gonfle juste avant d\'exploser');
});

test('explosion en voxels : rampe blanc → orange → suie, cubes qui fondent, pool borné', () => {
  const white = fireColor(0), mid = fireColor(0.3), end = fireColor(1);
  assert.ok(white[0] > 3 && white[2] > 3, 'blanc incandescent (halo)');
  assert.ok(mid[0] > mid[1] && mid[1] > mid[2], 'orangé');
  assert.ok(end[0] < 0.3, 'suie');
  assert.ok(voxelScale(0.5) > voxelScale(0.01));
  assert.equal(voxelScale(1), 0);
  const fx = new ExplosionFX(new THREE.Group());
  for (let i = 0; i < 20; i++) fx.explode(0, 5, 0, 4, 0);
  assert.ok(fx.count <= MAX_VOXELS);
  for (let i = 0; i < 300; i++) fx.update(1 / 30);
  assert.equal(fx.count, 0, 'tout s\'éteint');
  assert.equal(fx.cores.length + fx.waves.length, 0);
});
