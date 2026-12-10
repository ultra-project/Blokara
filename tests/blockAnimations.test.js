// Animations de blocs (render/blockAnimations.js) : chute continue du sable, casse, pose, et cases
// masquées au maillage (World.setHidden). Sans navigateur : vrai `World` et vraie simulation, cubes
// remplacés par de simples THREE.Group.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { paddedIndex } from '../src/world/mesher.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK } from '../src/world/blocks.js';
import { TICK_SECONDS } from '../src/world/simulation.js';
import { events } from '../src/events.js';
import {
  BlockAnimations, bindBlockAnimations, FALL_STEP, BREAK_TIME, PLACE_TIME, LAND_TIME, easeOutBack,
} from '../src/render/blockAnimations.js';

const FLOOR = 60;
const Y = FLOOR + 1;

function makeWorld() {
  const jobs = [];
  const pool = { size: 1, busy: 0, run: (msg) => { jobs.push(msg); return new Promise(() => {}); } };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -1; cx <= 1; cx++) {
    for (let cz = -1; cz <= 1; cz++) {
      const data = new Uint16Array(S * S * H);
      for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
        for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
      }
      const chunk = new Chunk(cx, cz);
      chunk.setData(data, computeChunkLight(data));
      world.chunks.set(world.key(cx, cz), chunk);
      world.light.stitch(cx, cz);
      chunk.lit = true;
    }
  }
  world.jobs = jobs;
  return world;
}

function setup() {
  const world = makeWorld();
  const made = [];
  const dust = [];
  const anims = new BlockAnimations({
    world,
    particles: { dust: (...a) => dust.push(a) },
    makeMesh: () => {
      const m = { group: new THREE.Group(), materials: [] };
      made.push(m);
      return m;
    },
  });
  const unbind = bindBlockAnimations(events, anims);
  return { world, anims, made, dust, unbind };
}

/** Le maillage de chaque chunk est « à jour » (comme si les workers avaient répondu). */
function meshAll(world) {
  for (const c of world.chunks.values()) c.meshedVersion = c.version;
}

test('chute : le cube glisse en continu, la case occupée est masquée, puis il se pose', () => {
  const { world, anims, made, dust, unbind } = setup();
  try {
    world.setBlock(8, Y + 4, 8, BLOCK.SABLE);
    const sim = world.simulation;
    sim.run(2); // premier pas : Y+4 → Y+3
    assert.equal(world.getBlock(8, Y + 3, 8), BLOCK.SABLE);
    assert.equal(anims.falling.size, 1);
    assert.deepEqual([...world.hidden.keys()], [`8,${Y + 3},8`], 'seule la case occupée est masquée');
    const g = made[0].group;

    // À mi-pas, le cube est à mi-chemin entre les deux cases.
    anims.update(FALL_STEP / 2);
    assert.ok(Math.abs(g.position.y - (Y + 3.5 + 0.5)) < 1e-6, `y = ${g.position.y}`);

    // On fait tourner simulation et animation ensemble jusqu'à l'arrêt.
    let last = g.position.y;
    for (let i = 0; i < 40 && (anims.falling.size || world.hidden.size); i++) {
      sim.run(1);
      anims.update(TICK_SECONDS);
      if (anims.falling.size) {
        assert.ok(g.position.y <= last + 1e-9, 'ne remonte jamais');
        last = g.position.y;
      }
    }
    assert.equal(world.getBlock(8, Y, 8), BLOCK.SABLE);
    assert.equal(anims.falling.size, 0);
    assert.ok(dust.length > 0, 'poussière à l\'atterrissage');
    assert.equal(world.hidden.size, 0, 'case réaffichée après le tassement');
    // Le cube attend le nouveau maillage avant de disparaître.
    assert.equal(anims.pops.length, 1);
    meshAll(world);
    anims.update(0.016);
    assert.equal(anims.count, 0);
  } finally { unbind(); }
});

test('chute : un bloc cassé en route arrête l\'animation et réaffiche la case', () => {
  const { world, anims, unbind } = setup();
  try {
    world.setBlock(3, Y + 6, 3, BLOCK.GRAVIER);
    world.simulation.run(2);
    assert.equal(anims.falling.size, 1);
    world.setBlock(3, Y + 5, 3, BLOCK.AIR);
    anims.update(0.016);
    assert.equal(anims.falling.size, 0);
    assert.equal(world.hidden.size, 0);
  } finally { unbind(); }
});

test('casse par le joueur : le cube rapetisse puis disparaît ; pas d\'animation pour une explosion', () => {
  const { anims, made, unbind } = setup();
  try {
    events.emit('block:break', { x: 1, y: Y, z: 1, num: BLOCK.PIERRE, by: 'player' });
    events.emit('block:break', { x: 2, y: Y, z: 1, num: BLOCK.PIERRE, by: 'explosion' });
    events.emit('block:break', { x: 3, y: Y, z: 1, num: BLOCK.TORCHE, by: 'player' });
    assert.equal(anims.pops.length, 1);
    anims.update(BREAK_TIME / 2);
    const s = made[0].group.scale.x;
    assert.ok(s < 1 && s > 0, `échelle ${s}`);
    for (let i = 0; i < 10; i++) anims.update(BREAK_TIME / 4);
    assert.equal(anims.count, 0);
  } finally { unbind(); }
});

test('pose par le joueur : la case est masquée pendant le « pop », puis réaffichée', () => {
  const { world, anims, made, unbind } = setup();
  try {
    world.setBlock(5, Y, 5, BLOCK.PIERRE);
    events.emit('block:place', { x: 5, y: Y, z: 5, num: BLOCK.PIERRE, by: 'player' });
    assert.ok(world.hidden.has(`5,${Y},5`));
    anims.update(0.01);
    assert.ok(made[0].group.scale.x < 1);
    for (let i = 0; i < 4; i++) anims.update(PLACE_TIME / 3);
    assert.equal(world.hidden.size, 0);
    meshAll(world);
    anims.update(0.01);
    assert.equal(anims.count, 0);
  } finally { unbind(); }
});

test('sable posé qui tombe aussitôt : un seul cube, celui de la chute', () => {
  const { world, anims, unbind } = setup();
  try {
    world.setBlock(9, Y + 3, 9, BLOCK.SABLE);
    events.emit('block:place', { x: 9, y: Y + 3, z: 9, num: BLOCK.SABLE, by: 'player' });
    world.simulation.run(2);
    assert.equal(anims.pops.length, 0);
    assert.equal(anims.falling.size, 1);
    assert.deepEqual([...world.hidden.keys()], [`9,${Y + 2},9`]);
  } finally { unbind(); }
});

test('maillage : une case masquée est envoyée au worker comme de l\'air', () => {
  const world = makeWorld();
  world.setBlock(4, Y, 4, BLOCK.SABLE);
  world.setHidden(4, Y, 4, true);
  const chunk = world.getChunk(0, 0);
  assert.ok(world.tryMesh(chunk));
  const job = world.jobs.at(-1);
  assert.equal(job.padded[paddedIndex(4, Y, 4)], BLOCK.AIR);
  assert.equal(job.padded[paddedIndex(4, FLOOR, 4)], BLOCK.PIERRE);
  const v = chunk.version;
  world.setHidden(4, Y, 4, false);
  assert.ok(chunk.version > v, 'réafficher demande un nouveau maillage');
});

test('easeOutBack : part de 0, dépasse un peu 1, finit à 1', () => {
  assert.equal(easeOutBack(0), 0);
  assert.ok(Math.abs(easeOutBack(1) - 1) < 1e-12);
  assert.ok(easeOutBack(0.8) > 1);
  assert.ok(LAND_TIME > 0);
});

test('pose : le cube du « pop » prend la lumière de ses voisines, pas celle (nulle) de sa propre case', () => {
  const world = makeWorld();
  const lights = [];
  const anims = new BlockAnimations({
    world,
    makeMesh: () => ({ group: new THREE.Group(), materials: [], setLight: (s, b) => lights.push([s, b]) }),
  });
  const unbind = bindBlockAnimations(events, anims);
  try {
    world.setBlock(5, Y, 5, BLOCK.PIERRE);
    assert.equal(world.getSkyLight(5, Y, 5), 0, 'un bloc opaque n\'a pas de lumière dans sa case');
    events.emit('block:place', { x: 5, y: Y, z: 5, num: BLOCK.PIERRE, by: 'player' });
    anims.update(0.016);
    assert.ok(lights.length > 0);
    assert.equal(lights.at(-1)[0], 1, 'plein ciel au-dessus : le cube est éclairé, pas noir');
  } finally { unbind(); }
});
