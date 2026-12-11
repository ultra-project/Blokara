// Simulation du monde (cahier des charges §2.6, §4.4, §10) : moteur de ticks, liquides, gravité,
// cultures, lit. Sans navigateur : un vrai `World` sans scène ni workers, rempli à la main.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, stateOf, withState } from '../src/world/blocks.js';
import { registerScheduledTick, registerRandomTick, useBlock, blockBroken, randomTick, placementFor } from '../src/world/behaviors.js';
import { liquidBlock, isWater, isLiquidSource, WATER_TICK_RATE, LAVA_TICK_RATE } from '../src/world/simulation.js';
import {
  setSimulationContext, isMoist, isMature, dropsOf, matureBonus, dayTicks, trample, CROPS,
  isWatered, isRainWatered, RAIN_WATERING,
} from '../src/gameplay/simulation-hooks.js';
import { weatherRef } from '../src/gameplay/weather.js';
import { blockDrops, findRecipe, smeltResult } from '../src/gameplay/crafting.js';
import { DAY_LENGTH } from '../src/render/DayCycle.js';

const FLOOR = 60; // dessus du sol de pierre des mondes de test
const Y = FLOOR + 1;

/** Monde plat de (2r+1)² chunks : pierre jusqu'à FLOOR, air au-dessus ; `fill(data)` pour le reste. */
function makeWorld({ radius = 1, fill = null, budget = false } = {}) {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = budget;
  for (let cx = -radius; cx <= radius; cx++) {
    for (let cz = -radius; cz <= radius; cz++) {
      const data = new Uint16Array(S * S * H);
      for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
        for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
        fill?.(data, lx, lz, cx, cz);
      }
      const chunk = new Chunk(cx, cz);
      chunk.setData(data, computeChunkLight(data));
      world.chunks.set(world.key(cx, cz), chunk);
      world.light.stitch(cx, cz);
      chunk.lit = true;
    }
  }
  world.unsaved.clear();
  return world;
}

const levelAt = (world, x, y, z) => {
  const num = world.getBlock(x, y, z);
  return isWater(num) || BLOCK_DEFS[num].key === 'lave' ? stateOf(num).level : null;
};
const keyAt = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].key;

function countBlocks(world, pred) {
  let n = 0;
  for (const c of world.chunks.values()) for (let i = 0; i < c.data.length; i++) if (pred(c.data[i])) n++;
  return n;
}

/** Fait tourner la simulation jusqu'à ce qu'il n'y ait plus de tick en attente. Rend le nombre de ticks. */
function settle(world, max = 5000) {
  const sim = world.simulation;
  let n = 0;
  while (sim.pendingCount > 0 && n < max) { sim.run(1); n++; }
  assert.ok(sim.pendingCount === 0, `la simulation ne se stabilise pas (${sim.pendingCount} ticks en attente après ${n} ticks)`);
  return n;
}

// --- Moteur ------------------------------------------------------------------------------------

test('ticks programmés : délai respecté, un seul tick en attente par case', () => {
  const world = makeWorld();
  const seen = [];
  registerScheduledTick('etabli', (ctx) => seen.push([ctx.x, ctx.y, ctx.z, world.simulation.tickCount]));
  world.setBlock(3, Y, 3, BLOCK.ETABLI);
  assert.equal(world.scheduleTick(3, Y, 3, 4), true);
  assert.equal(world.scheduleTick(3, Y, 3, 1), false, 'déjà programmé');
  world.simulation.run(3);
  assert.equal(seen.length, 0);
  world.simulation.run(1);
  assert.deepEqual(seen, [[3, Y, 3, 4]]);
  world.simulation.run(10);
  assert.equal(seen.length, 1, 'un tick programmé ne se répète pas');
});

test('budget : les ticks en trop sont reportés, aucun n\'est perdu', () => {
  const world = makeWorld({ budget: true });
  let calls = 0;
  registerScheduledTick('fourneau', () => calls++);
  for (let x = 0; x < 16; x++) for (let z = 0; z < 16; z++) for (let y = Y; y < Y + 4; y++) {
    world.chunks.get('0,0').data[blockIndex(x, y, z)] = BLOCK.FOURNEAU;
    world.scheduleTick(x, y, z, 1);
  }
  world.simulation.run(1);
  assert.ok(calls > 0 && calls <= 256, `plafond par tick dépassé : ${calls}`);
  assert.ok(world.simulation.stats.deferred > 0);
  world.simulation.run(40);
  assert.equal(calls, 1024);
  assert.equal(world.simulation.pendingCount, 0);
});

test('ticks aléatoires : 3 par section, seulement pour les blocs enregistrés', () => {
  const world = makeWorld({ radius: 0, fill: (data, lx, lz) => { data[blockIndex(lx, Y, lz)] = BLOCK.BRIQUES; } });
  let hits = 0;
  registerRandomTick('briques', (ctx) => {
    assert.equal(world.getBlock(ctx.x, ctx.y, ctx.z), BLOCK.BRIQUES);
    hits++;
  });
  world.simulation.refreshBehaviors();
  world.simulation.run(4000);
  // Une couche de 256 blocs sur 4096 dans une section : 3 × 256 / 4096 = 0,1875 tick par tick.
  const expected = 4000 * 3 * 256 / 4096;
  assert.ok(Math.abs(hits - expected) < expected * 0.2, `${hits} ticks aléatoires, ${expected} attendus`);
});

test('les blocs changés par la simulation sont sauvegardés et remaillés par groupe', () => {
  const world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.EAU);
  assert.ok(world.urgent.size > 0, 'pose du joueur : remaillage immédiat');
  world.urgent.clear();
  world.simulation.run(WATER_TICK_RATE * 3);
  assert.equal(world.urgent.size, 0, 'la simulation ne demande pas de remaillage immédiat');
  assert.ok(world.simDirty.has(world.getChunk(0, 0)));
  assert.ok(world.unsaved.has('0,0'), 'chunk à sauvegarder');
});

// --- Eau ---------------------------------------------------------------------------------------

test('une source d\'eau coule sur 7 blocs à plat puis s\'arrête', () => {
  const world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.EAU);
  const ticks = settle(world);
  assert.ok(ticks >= 7 * WATER_TICK_RATE && ticks < 20 * WATER_TICK_RATE, `stabilisée en ${ticks} ticks`);
  assert.equal(isLiquidSource(world.getBlock(8, Y, 8)), true);
  for (let d = 1; d <= 7; d++) {
    for (const [dx, dz] of [[d, 0], [-d, 0], [0, d], [0, -d]]) {
      assert.equal(levelAt(world, 8 + dx, Y, 8 + dz), d, `niveau à ${d} bloc(s)`);
      assert.equal(stateOf(world.getBlock(8 + dx, Y, 8 + dz)).falling, false);
    }
  }
  for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) assert.equal(world.getBlock(8 + dx, Y, 8 + dz), BLOCK.AIR);
  // Losange : le niveau est la distance de Manhattan à la source.
  assert.equal(levelAt(world, 11, Y, 12), 7);
  assert.equal(world.getBlock(12, Y, 12), BLOCK.AIR);
  assert.equal(countBlocks(world, isWater), 113);
  // Plus rien ne bouge ensuite.
  const before = world.getChunk(0, 0).version;
  world.simulation.run(200);
  assert.equal(world.getChunk(0, 0).version, before);
  assert.equal(world.simulation.pendingCount, 0);
});

test('l\'eau s\'en va quand on retire la source', () => {
  const world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.EAU);
  settle(world);
  world.setBlock(8, Y, 8, BLOCK.AIR);
  settle(world);
  assert.equal(countBlocks(world, isWater), 0);
});

test('l\'eau tombe d\'abord, puis s\'étale au sol ; elle cherche la pente la plus proche', () => {
  const world = makeWorld();
  // Chute : source à 5 blocs du sol.
  world.setBlock(8, Y + 5, 8, BLOCK.EAU);
  settle(world);
  for (let y = Y; y < Y + 5; y++) assert.equal(stateOf(world.getBlock(8, y, 8)).falling, true, `colonne à Y=${y}`);
  // Comme dans Minecraft, une source en l'air alimente aussi ses 4 côtés, qui tombent à leur tour.
  assert.equal(levelAt(world, 9, Y + 5, 8), 1);
  assert.equal(stateOf(world.getBlock(9, Y + 3, 8)).falling, true);
  assert.equal(world.getBlock(10, Y + 5, 8), BLOCK.AIR, 'un courant ne s\'étale pas au-dessus du vide');
  assert.equal(world.getBlock(10, Y + 3, 8), BLOCK.AIR);
  assert.equal(levelAt(world, 10, Y, 8), 1, 'au sol, la chute s\'étale comme un courant de niveau 1');
  assert.equal(levelAt(world, 16, Y, 8), 7);
  assert.equal(world.getBlock(17, Y, 8), BLOCK.AIR);

  // Pente : un trou à 3 blocs à l'est attire tout le courant.
  const w2 = makeWorld();
  w2.setBlock(11, FLOOR, 8, BLOCK.AIR);
  w2.setBlock(8, Y, 8, BLOCK.EAU);
  settle(w2);
  assert.equal(levelAt(w2, 9, Y, 8), 1);
  assert.equal(w2.getBlock(7, Y, 8), BLOCK.AIR, 'rien vers l\'ouest');
  assert.equal(w2.getBlock(8, Y, 9), BLOCK.AIR, 'rien vers le sud');
  assert.equal(stateOf(w2.getBlock(11, FLOOR, 8)).falling, true, 'l\'eau tombe dans le trou');
});

test('source infinie : la case entre deux sources devient une source', () => {
  // Bassin de 3 × 1 creusé dans le sol.
  const world = makeWorld();
  for (let x = 7; x <= 9; x++) world.setBlock(x, FLOOR, 8, BLOCK.AIR);
  world.setBlock(7, FLOOR, 8, BLOCK.EAU);
  world.setBlock(9, FLOOR, 8, BLOCK.EAU);
  settle(world);
  assert.equal(isLiquidSource(world.getBlock(8, FLOOR, 8)), true);
  // On puise au milieu (seau) : la source revient.
  world.setBlock(8, FLOOR, 8, BLOCK.AIR);
  settle(world);
  assert.equal(isLiquidSource(world.getBlock(8, FLOOR, 8)), true);
  // Une seule source ne suffit pas.
  world.setBlock(9, FLOOR, 8, BLOCK.PIERRE);
  world.setBlock(8, FLOOR, 8, BLOCK.AIR);
  settle(world);
  assert.equal(levelAt(world, 8, FLOOR, 8), 1);
});

test('un océan de sources ne se réveille pas tout seul, et se referme après un trou', () => {
  const sea = (data, lx, lz) => { for (let y = FLOOR + 1; y <= FLOOR + 6; y++) data[blockIndex(lx, y, lz)] = BLOCK.EAU; };
  const world = makeWorld({ fill: sea });
  world.simulation.run(100);
  assert.equal(world.simulation.stats.scheduled, 0);
  assert.equal(world.unsaved.size, 0);
  // Un bloc posé puis retiré au milieu de l'eau : la source se reforme, puis tout se rendort.
  world.setBlock(8, FLOOR + 4, 8, BLOCK.PIERRE);
  world.setBlock(8, FLOOR + 4, 8, BLOCK.AIR);
  settle(world);
  assert.equal(world.getBlock(8, FLOOR + 4, 8), BLOCK.EAU);
  assert.ok(world.simulation.stats.scheduled < 40, `${world.simulation.stats.scheduled} mises à jour pour un trou`);
});

test('l\'eau arrache les torches, pas les blocs pleins', () => {
  const world = makeWorld();
  const destroyed = [];
  world.simulation.onBlockDestroyed = (x, y, z, num, cause) => destroyed.push([BLOCK_DEFS[num].key, cause]);
  world.setBlock(9, Y, 8, BLOCK.TORCHE);
  world.setBlock(7, Y, 8, BLOCK.BRIQUES);
  world.setBlock(8, Y, 8, BLOCK.EAU);
  settle(world);
  assert.equal(levelAt(world, 9, Y, 8), 1);
  assert.equal(world.getBlock(7, Y, 8), BLOCK.BRIQUES);
  assert.deepEqual(destroyed, [['torche', 'water']]);
});

// --- Lave --------------------------------------------------------------------------------------

test('la lave coule sur 3 blocs, six fois plus lentement que l\'eau', () => {
  const world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.LAVE);
  world.simulation.run(WATER_TICK_RATE * 3);
  assert.equal(world.getBlock(9, Y, 8), BLOCK.AIR, 'la lave n\'a pas encore bougé');
  const ticks = settle(world);
  assert.ok(ticks >= 2 * LAVA_TICK_RATE);
  assert.deepEqual([1, 2, 3, 4].map((d) => levelAt(world, 8 + d, Y, 8)), [2, 4, 6, null]);
  world.setBlock(8, Y, 8, BLOCK.AIR);
  settle(world);
  assert.equal(countBlocks(world, (n) => BLOCK_DEFS[n].key === 'lave'), 0);
});

test('lave + eau : obsidienne, pierre taillée, pierre', () => {
  // Eau contre une source de lave : obsidienne.
  let world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.LAVE);
  world.setBlock(8, Y + 1, 8, BLOCK.EAU);
  assert.equal(world.getBlock(8, Y, 8), BLOCK.OBSIDIENNE);

  // L'eau qui coule atteint une source de lave : obsidienne aussi.
  world = makeWorld();
  for (let x = 4; x <= 12; x++) for (const z of [7, 9]) world.setBlock(x, Y, z, BLOCK.BRIQUES); // couloir
  world.setBlock(4, Y, 8, BLOCK.LAVE);
  world.setBlock(3, Y, 8, BLOCK.BRIQUES);
  world.setBlock(9, Y, 8, BLOCK.EAU);
  settle(world);
  assert.equal(world.getBlock(4, Y, 8), BLOCK.OBSIDIENNE);

  // Eau contre de la lave qui coule : pierre taillée.
  world = makeWorld();
  world.setBlock(8, Y, 8, BLOCK.LAVE);
  world.simulation.run(LAVA_TICK_RATE + 1);
  assert.equal(levelAt(world, 9, Y, 8), 2);
  world.setBlock(10, Y, 8, BLOCK.EAU);
  assert.equal(world.getBlock(9, Y, 8), BLOCK.PIERRE_TAILLEE);
  assert.equal(world.getBlock(8, Y, 8), BLOCK.LAVE, 'la source est intacte');

  // La lave tombe sur de l'eau : pierre.
  world = makeWorld();
  world.setBlock(8, FLOOR, 8, BLOCK.EAU); // flaque dans un trou
  world.setBlock(8, Y + 1, 8, BLOCK.LAVE);
  world.simulation.run(LAVA_TICK_RATE * 2 + 2);
  assert.equal(world.getBlock(8, FLOOR, 8), BLOCK.PIERRE);
});

// --- Gravité -----------------------------------------------------------------------------------

test('le sable et le gravier tombent, en colonne, et cassent torches et plantes', () => {
  const world = makeWorld();
  const destroyed = [];
  world.simulation.onBlockDestroyed = (x, y, z, num) => destroyed.push(BLOCK_DEFS[num].key);
  world.setBlock(8, Y + 9, 8, BLOCK.SABLE);
  world.setBlock(8, Y + 10, 8, BLOCK.GRAVIER);
  world.simulation.run(2);
  assert.equal(world.getBlock(8, Y + 9, 8), BLOCK.GRAVIER, 'le gravier suit le sable');
  assert.equal(world.getBlock(8, Y + 8, 8), BLOCK.SABLE, 'descente case par case');
  settle(world);
  assert.equal(world.getBlock(8, Y, 8), BLOCK.SABLE);
  assert.equal(world.getBlock(8, Y + 1, 8), BLOCK.GRAVIER);
  assert.equal(world.getBlock(8, Y + 2, 8), BLOCK.AIR);

  world.setBlock(4, Y, 4, BLOCK.TORCHE);
  world.setBlock(4, Y + 3, 4, BLOCK.SABLE_ROUGE);
  settle(world);
  assert.equal(world.getBlock(4, Y, 4), BLOCK.SABLE_ROUGE);
  assert.deepEqual(destroyed, ['torche']);

  // Le support retiré : le sable posé dessus tombe.
  world.setBlock(12, Y, 12, BLOCK.BRIQUES);
  world.setBlock(12, Y + 1, 12, BLOCK.SABLE);
  world.simulation.run(20);
  assert.equal(world.getBlock(12, Y + 1, 12), BLOCK.SABLE, 'posé sur un bloc plein : immobile');
  world.setBlock(12, Y, 12, BLOCK.AIR);
  settle(world);
  assert.equal(world.getBlock(12, Y, 12), BLOCK.SABLE);
});

test('le sable coule dans l\'eau jusqu\'au fond', () => {
  const sea = (data, lx, lz) => { for (let y = FLOOR + 1; y <= FLOOR + 4; y++) data[blockIndex(lx, y, lz)] = BLOCK.EAU; };
  const world = makeWorld({ fill: sea });
  world.setBlock(8, FLOOR + 6, 8, BLOCK.SABLE);
  settle(world);
  assert.equal(world.getBlock(8, FLOOR + 1, 8), BLOCK.SABLE);
  for (let y = FLOOR + 2; y <= FLOOR + 4; y++) assert.equal(world.getBlock(8, y, 8), BLOCK.EAU, 'l\'eau se referme derrière');
});

// --- Cultures ----------------------------------------------------------------------------------

/** Champ : terre labourée en (8, FLOOR, 8), eau à 3 blocs si `wet`. */
function makeField({ wet = true } = {}) {
  const world = makeWorld({ radius: 0 });
  world.setBlock(8, FLOOR, 8, BLOCK.TERRE_LABOUREE);
  if (wet) world.setBlock(11, FLOOR, 8, BLOCK.EAU);
  return world;
}

test('moins de pluie, cultures plus rapides : la pluie arrose les champs à ciel ouvert', () => {
  assert.equal(CROPS.culture_ble.chance, 1 / 2, 'le blé pousse une fois et demie plus vite qu\'avant (1/3)');
  assert.ok(Object.values(CROPS).every((c) => c.chance >= 1 / 4));

  const field = makeField({ wet: false });
  field.getSkyLight = () => 15; // champ à ciel ouvert
  const saved = weatherRef.current;
  try {
    weatherRef.current = null;
    assert.equal(isWatered(field, 8, FLOOR, 8), false, 'sans eau ni pluie, le champ est sec');
    weatherRef.current = { wet: RAIN_WATERING + 0.2 };
    assert.equal(isRainWatered(field, 8, FLOOR, 8), true, 'sol mouillé par l\'averse');
    assert.equal(isWatered(field, 8, FLOOR, 8), true);
    weatherRef.current = { wet: RAIN_WATERING / 2 };
    assert.equal(isWatered(field, 8, FLOOR, 8), false, 'le sol a séché');
    weatherRef.current = { wet: 1 };
    field.getSkyLight = () => 12;
    assert.equal(isWatered(field, 8, FLOOR, 8), false, 'sous un toit, la pluie n\'arrose pas');
  } finally {
    weatherRef.current = saved;
  }
});

test('terre labourée : humide à 4 blocs d\'eau, redevient terre si elle est sèche et vide', () => {
  const wet = makeField();
  assert.equal(isMoist(wet, 8, FLOOR, 8), true);
  assert.equal(isMoist(wet, 6, FLOOR, 8), false, 'eau à 5 blocs');
  wet.simulation.run(20000);
  assert.equal(wet.getBlock(8, FLOOR, 8), BLOCK.TERRE_LABOUREE);

  const dry = makeField({ wet: false });
  dry.setBlock(4, FLOOR, 4, BLOCK.TERRE_LABOUREE);
  dry.setBlock(4, Y, 4, BLOCK.CULTURE_BLE);
  dry.simulation.run(20000);
  assert.equal(dry.getBlock(8, FLOOR, 8), BLOCK.TERRE, 'sèche et vide');
  assert.equal(dry.getBlock(4, FLOOR, 4), BLOCK.TERRE_LABOUREE, 'sèche mais cultivée');

  // Piétinée : la culture se détache avec la terre.
  assert.equal(trample(dry, 4.5, Y, 4.5), true);
  assert.equal(dry.getBlock(4, FLOOR, 4), BLOCK.TERRE);
  assert.equal(dry.getBlock(4, Y, 4), BLOCK.AIR);
});

test('le blé pousse jusqu\'à maturité par ticks aléatoires, plus vite sur terre humide', () => {
  const world = makeField();
  world.setBlock(8, Y, 8, BLOCK.CULTURE_BLE);
  let ticks = 0;
  let lastAge = 0;
  while (!isMature(world.getBlock(8, Y, 8)) && ticks < 400000) {
    world.simulation.run(500);
    ticks += 500;
    const age = stateOf(world.getBlock(8, Y, 8)).age;
    assert.ok(age >= lastAge, 'l\'âge ne recule pas');
    lastAge = age;
  }
  assert.equal(stateOf(world.getBlock(8, Y, 8)).age, 7, `blé mûr attendu (après ${ticks} ticks)`);
  world.simulation.run(5000);
  assert.equal(stateOf(world.getBlock(8, Y, 8)).age, 7, 'ne dépasse pas la maturité');

  // Vitesse : sur 4 000 ticks aléatoires forcés, la terre humide donne environ 2 fois plus de pousses.
  const grown = (wet) => {
    const w = makeField({ wet });
    let n = 0;
    for (let i = 0; i < 4000; i++) {
      w.setBlock(8, Y, 8, BLOCK.CULTURE_BLE);
      randomTick({ world: w, x: 8, y: Y, z: 8, num: BLOCK.CULTURE_BLE, rng: w.simulation.rng });
      if (stateOf(w.getBlock(8, Y, 8)).age > 0) n++;
    }
    return n;
  };
  const ratio = grown(true) / grown(false);
  assert.ok(ratio > 1.6 && ratio < 2.5, `rapport humide / sec : ${ratio.toFixed(2)}`);
});

test('pas de pousse dans le noir', () => {
  const world = makeField();
  world.setBlock(8, Y, 8, BLOCK.CULTURE_BLE);
  for (let x = 5; x <= 11; x++) for (let z = 5; z <= 11; z++) world.setBlock(x, Y + 2, z, BLOCK.PIERRE);
  for (let x = 5; x <= 11; x++) for (const z of [5, 11]) for (const y of [Y, Y + 1]) { world.setBlock(x, y, z, BLOCK.PIERRE); world.setBlock(z, y, x, BLOCK.PIERRE); }
  assert.ok(world.getSkyLight(8, Y, 8) < 9);
  for (let i = 0; i < 500; i++) randomTick({ world, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8), rng: world.simulation.rng });
  assert.equal(stateOf(world.getBlock(8, Y, 8)).age, 0);
});

test('récolte selon la maturité, culture sans terre labourée, pose', () => {
  const young = BLOCK.CULTURE_BLE, ripe = withState(BLOCK.CULTURE_BLE, { age: 7 });
  assert.deepEqual(dropsOf(young), [{ id: 'graines_ble', count: 1 }]);
  const drops = dropsOf(ripe, () => 0.99);
  assert.deepEqual(drops, [{ id: 'graines_ble', count: 1 }, { id: 'ble', count: 1 }, { id: 'graines_ble', count: 3 }]);
  assert.deepEqual(dropsOf(ripe, () => 0), [{ id: 'graines_ble', count: 1 }, { id: 'ble', count: 1 }]);
  for (const key of Object.keys(CROPS)) {
    const num = BLOCK[key.toUpperCase()];
    assert.equal(blockDrops(num, null).length, 1, `${key} jeune : une graine ou un légume`);
    assert.ok(matureBonus(withState(num, { age: CROPS[key].maxAge }), () => 0.5).length >= 1, `${key} mûr`);
  }
  assert.deepEqual(matureBonus(withState(BLOCK.CULTURE_BETTERAVES, { age: 3 }), () => 0)[0], { id: 'betterave', count: 1 });

  // Récolte à la main : le supplément est lâché par le joueur (hors Créatif).
  const dropped = [];
  const player = { creative: false, spawnDrop: (x, y, z, stack) => dropped.push(stack) };
  const world = makeField();
  blockBroken({ world, player, x: 8, y: Y, z: 8, num: ripe });
  assert.equal(dropped[0].id, 'ble');
  blockBroken({ world, player, x: 8, y: Y, z: 8, num: young });
  assert.equal(dropped.filter((s) => s.id === 'ble').length, 1);

  // La terre labourée retirée : la culture tombe et lâche son butin.
  const spawned = [];
  setSimulationContext({ world, entities: { spawnItem: (x, y, z, stack) => spawned.push(stack) } });
  world.setBlock(8, Y, 8, ripe);
  world.setBlock(8, FLOOR, 8, BLOCK.TERRE);
  assert.equal(world.getBlock(8, Y, 8), BLOCK.AIR);
  assert.ok(spawned.some((s) => s.id === 'ble'));

  // Pose : seulement sur de la terre labourée.
  assert.equal(placementFor({ world, num: young, x: 8, y: Y, z: 8 }), null);
  world.setBlock(8, FLOOR, 8, BLOCK.TERRE_LABOUREE);
  assert.equal(placementFor({ world, num: young, x: 8, y: Y, z: 8 }).length, 1);
  setSimulationContext({ world: null, entities: null });
});

test('poudre d\'os : fait pousser la culture et se consomme', () => {
  const world = makeField();
  world.setBlock(8, Y, 8, BLOCK.CULTURE_CAROTTES);
  let removed = 0;
  const player = { creative: false, selected: 0, heldItem: { key: 'poudre_os' }, inventory: { removeFrom: () => removed++ } };
  assert.equal(useBlock({ world, player, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8) }), true);
  const age = stateOf(world.getBlock(8, Y, 8)).age;
  assert.ok(age >= 2 && age <= 5, `âge ${age}`);
  assert.equal(removed, 1);
  // Sans poudre d'os en main : rien.
  assert.equal(useBlock({ world, player: { heldItem: { key: 'baton' } }, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8) }), false);
  // Culture mûre : la poudre n'est pas dépensée.
  world.setBlock(8, Y, 8, withState(BLOCK.CULTURE_CAROTTES, { age: 7 }));
  useBlock({ world, player, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8) });
  assert.equal(removed, 1);
});

test('canne à sucre et cactus : 3 blocs de haut, eau et sable requis', () => {
  const world = makeWorld({ radius: 0 });
  const grow = (x, z, n) => {
    for (let i = 0; i < n; i++) for (let y = Y; y < Y + 5; y++) {
      const num = world.getBlock(x, y, z);
      if (num !== BLOCK.AIR) randomTick({ world, x, y, z, num, rng: world.simulation.rng });
    }
  };
  // Canne : sur de la terre bordée d'eau.
  world.setBlock(8, FLOOR, 8, BLOCK.TERRE);
  assert.equal(placementFor({ world, num: BLOCK.CANNE_A_SUCRE, x: 8, y: Y, z: 8 }), null, 'pas d\'eau');
  world.setBlock(9, FLOOR, 8, BLOCK.EAU);
  assert.equal(placementFor({ world, num: BLOCK.CANNE_A_SUCRE, x: 8, y: Y, z: 8 }).length, 1);
  world.setBlock(8, Y, 8, BLOCK.CANNE_A_SUCRE);
  grow(8, 8, 100);
  assert.deepEqual([0, 1, 2, 3].map((d) => keyAt(world, 8, Y + d, 8)), ['canne_a_sucre', 'canne_a_sucre', 'canne_a_sucre', 'air']);
  // L'eau retirée : toute la canne tombe (au prochain tick aléatoire du pied).
  world.setBlock(9, FLOOR, 8, BLOCK.PIERRE);
  grow(8, 8, 1);
  assert.deepEqual([0, 1, 2].map((d) => keyAt(world, 8, Y + d, 8)), ['air', 'air', 'air']);

  // Cactus : sur du sable, sans voisin plein.
  world.setBlock(3, FLOOR, 3, BLOCK.SABLE);
  assert.equal(placementFor({ world, num: BLOCK.CACTUS, x: 4, y: Y, z: 3 }), null, 'pas sur la pierre');
  world.setBlock(3, Y, 3, BLOCK.CACTUS);
  grow(3, 3, 100);
  assert.deepEqual([0, 1, 2, 3].map((d) => keyAt(world, 3, Y + d, 3)), ['cactus', 'cactus', 'cactus', 'air']);
  world.setBlock(4, Y + 1, 3, BLOCK.PIERRE);
  assert.deepEqual([0, 1, 2].map((d) => keyAt(world, 3, Y + d, 3)), ['cactus', 'air', 'air']);
});

test('l\'herbe gagne la terre éclairée et meurt sous un bloc opaque', () => {
  const world = makeWorld({ radius: 0, fill: (data, lx, lz) => { data[blockIndex(lx, FLOOR, lz)] = lx < 8 ? BLOCK.BLOC_HERBE : BLOCK.TERRE; } });
  world.setBlock(2, Y, 2, BLOCK.PIERRE);
  world.setBlock(12, Y, 12, BLOCK.PIERRE);
  world.simulation.run(30000);
  assert.equal(world.getBlock(2, FLOOR, 2), BLOCK.TERRE, 'étouffée');
  assert.equal(world.getBlock(12, FLOOR, 12), BLOCK.TERRE, 'pas d\'herbe sous un bloc');
  let grass = 0;
  for (let x = 8; x < 16; x++) for (let z = 0; z < 16; z++) if (world.getBlock(x, FLOOR, z) === BLOCK.BLOC_HERBE) grass++;
  assert.ok(grass > 60, `herbe propagée sur ${grass} blocs de terre`);
});

// --- Lit ---------------------------------------------------------------------------------------

test('le lit fait passer la nuit, fixe la réapparition, refuse le jour et près des monstres', () => {
  const world = makeWorld({ radius: 0 });
  world.setBlock(8, Y, 8, BLOCK.LIT);
  const messages = [];
  const cycle = { time: 3.9 * DAY_LENGTH }; // 21 h 36 du jour 3
  const mobs = [];
  const player = { bedSpawn: null, entities: { mobs } };
  setSimulationContext({ world, cycle, onMessage: (m) => messages.push(m) });
  const click = () => useBlock({ world, player, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8) });

  assert.ok(dayTicks(cycle) > 12542 && dayTicks(cycle) < 23460);
  // Un zombie à 5 blocs : refus, rien ne change.
  mobs.push({ hostile: true, dead: false, position: { x: 13, y: Y, z: 8.5 } });
  assert.equal(click(), true);
  assert.equal(cycle.time, 3.9 * DAY_LENGTH);
  assert.equal(player.bedSpawn, null);
  assert.match(messages.at(-1), /monstres/);
  // Le zombie mort (ou une vache) ne gêne pas.
  mobs[0].dead = true;
  mobs.push({ hostile: false, dead: false, position: { x: 9, y: Y, z: 8 } });
  click();
  assert.equal(cycle.time, 4.25 * DAY_LENGTH, 'matin du jour suivant');
  assert.equal(dayTicks(cycle), 0);
  assert.deepEqual(player.bedSpawn, { x: 8, y: Y, z: 8 });

  // Après minuit : on se réveille le matin du même jour.
  cycle.time = 7.1 * DAY_LENGTH;
  click();
  assert.equal(cycle.time, 7.25 * DAY_LENGTH);

  // En plein jour : l'heure ne change pas, le point de réapparition si.
  cycle.time = 2.5 * DAY_LENGTH;
  player.bedSpawn = null;
  click();
  assert.equal(cycle.time, 2.5 * DAY_LENGTH);
  assert.ok(player.bedSpawn);
  assert.match(messages.at(-1), /nuit/);
  setSimulationContext({ world: null, cycle: null, onMessage: null });
});

// --- Recettes ----------------------------------------------------------------------------------

test('recettes de l\'agriculture', () => {
  const g = (...c) => c.map((x) => x ?? null);
  assert.deepEqual(findRecipe(g('ble', 'ble', 'ble', null, null, null, null, null, null), 3, 3), { id: 'pain', count: 1 });
  const c = 'canne_a_sucre';
  assert.deepEqual(findRecipe(g(c, c, c, null, null, null, null, null, null), 3, 3), { id: 'papier', count: 3 });
  assert.deepEqual(findRecipe(g(c, null, null, null), 2, 2), { id: 'sucre', count: 1 });
  assert.deepEqual(findRecipe(g('papier', 'papier', 'papier', 'cuir'), 2, 2), { id: 'livre', count: 1 });
  assert.deepEqual(findRecipe(new Array(9).fill('ble'), 3, 3), { id: 'botte_foin', count: 1 });
  assert.deepEqual(findRecipe(g('botte_foin', null, null, null), 2, 2), { id: 'ble', count: 9 });
  assert.deepEqual(findRecipe(g('os', null, null, null), 2, 2), { id: 'poudre_os', count: 3 });
  assert.equal(smeltResult('pomme_de_terre'), 'pomme_de_terre_cuite');
});

test('liquidBlock : numéros des états de liquide', () => {
  assert.equal(liquidBlock('eau', 0), BLOCK.EAU);
  assert.deepEqual(stateOf(liquidBlock('eau', 3)), { level: 3, falling: false });
  assert.deepEqual(stateOf(liquidBlock('lave', 'falling')), { level: 0, falling: true });
});
