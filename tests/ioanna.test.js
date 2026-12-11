// Ιωάννα : générateur des neuf biomes et de la Scène, portail au sol, clés et socles, Grande Diva,
// créatures (apparitions, gentilles, effaceur), clés en voxels.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { createGenerator, DIMENSIONS } from '../src/world/dimensions.js';
import {
  IOANNA_BIOMES, SOCLES, SHRINES, SCENE_Y, ARRIVAL_PORTAL, IOANNA_LOOT_TABLES, COLLECTORS, ECRIN_R,
} from '../src/world/IoannaGenerator.js';
import { sameBase } from '../src/world/blocks.js';
import { MASKS_OBJETS } from '../src/items/iconMasks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';
import { PORTAL_TYPES, buildFloorPortal, floorFrameAround, findFloorFrameFromBlock, lightByPlayer, FLOOR_RING } from '../src/gameplay/portal.js';
import { SPECIES, IOANNA_TYPES, SURFACE_TYPES } from '../src/entity/species.js';
import { IOANNA_SPAWNS, pickIoannaType } from '../src/entity/spawning.js';
import { LOOT } from '../src/entity/loot.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { WHISTLE_RADIUS, WHISTLE_WINDUP } from '../src/entity/ai-ioanna.js';
import { placeKey, filledSocles, socleAt, SUMMON_TICKS, resetIoanna, summonState } from '../src/gameplay/ioanna.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { Experience } from '../src/gameplay/xp.js';
import { IOANNA_TIMES, igniteTime } from '../src/render/ioannaPortalOpening.js';
import { keyVoxelGeometry, wandVoxelGeometry, ioannaItemGeometry } from '../src/render/ioannaVoxels.js';
import { modelBoxes } from '../src/world/mesher.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { AIR, MARBRE_SCENE } = BLOCK;
const BRIGHT = { sky: () => 15, block: () => 0 };
const FLOOR = SCENE_Y + 1; // pieds sur la Scène

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    dimension: { id: 'ioanna' },
    generator: { getBiome: () => 'ioanna_scene' },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return y <= SCENE_Y && y > SCENE_Y - 4 ? MARBRE_SCENE : AIR;
    },
    isChunkReadyAt: () => true,
    getSkyLight: BRIGHT.sky,
    getBlockLight: BRIGHT.block,
  };
}

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeManager(world = makeWorld(), playerProps = {}) {
  const effects = [];
  const player = {
    position: new THREE.Vector3(0.5, FLOOR, 8.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8,
    mode: 'survie', dead: false, hits: [], used: 0, selected: 0, world, xp: new Experience(),
    vitals: { fire: 0, effects, addEffect(type, seconds) { effects.push({ type, seconds }); } },
    armor: { slots: [null, null, null, null] },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { slots: [], add: () => 0, removeFrom: () => { player.used++; } },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng: seeded(7) });
  entities.spawning = false;
  entities.aiBudgetMs = Infinity;
  player.entities = entities;
  return { entities, player, world };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
function listen(name, fn) {
  const got = [];
  const off = events.on(name, (d) => got.push(d));
  try { fn(); } finally { off(); }
  return got;
}

// --- Générateur ----------------------------------------------------------------------------------

test('dimension Ιωάννα : déclarée, générateur, neuf biomes autour de la Scène', () => {
  assert.equal(DIMENSIONS.ioanna?.name, 'Ιωάννα');
  const gen = createGenerator('ioanna', 4242);
  assert.equal(IOANNA_BIOMES.length, 9);
  assert.equal(gen.getBiome(0, 0), 'ioanna_scene');
  // Chaque sanctuaire est dans son biome ; tous les biomes sont nommés.
  for (const s of SHRINES) {
    assert.equal(gen.getBiome(s.x, s.z), `ioanna_${s.biome}`, s.biome);
    assert.ok(fr[`block.socle_cle_${s.biome}`] && en[`item.cle_${s.biome}`], s.biome);
  }
});

test('Scène : un socle par biome, portail d\'arrivée au sol ouvert ; sanctuaires avec leur clé', () => {
  const gen = createGenerator('ioanna', 4242);
  const data = new Uint16Array(S * S * CHUNK_HEIGHT);
  const read = new Map();
  const get = (x, y, z) => {
    const cx = Math.floor(x / S), cz = Math.floor(z / S), key = `${cx},${cz}`;
    if (!read.has(key)) { const d = new Uint16Array(data.length); gen.fillChunk(cx, cz, d); read.set(key, d); }
    return read.get(key)[blockIndex(x - cx * S, y, z - cz * S)];
  };
  for (const s of SOCLES) assert.equal(get(s.x, s.y, s.z), BLOCK.SOCLE_CLE, `socle ${s.biome}`);
  const ax = ARRIVAL_PORTAL.x, ay = ARRIVAL_PORTAL.y, az = ARRIVAL_PORTAL.z;
  assert.equal(get(ax, ay, az), BLOCK.PORTAIL_IOANNA);
  for (const [dx, dz] of FLOOR_RING) assert.equal(get(ax + dx, ay, az + dz), BLOCK.CADRE_IOANNA);
  for (const s of SHRINES) {
    const chests = gen.structures.chestsInChunk(Math.floor(s.x / S), Math.floor(s.z / S));
    assert.equal(chests.length, 1, s.biome);
    const table = IOANNA_LOOT_TABLES[chests[0].loot];
    assert.ok(table.always.some((e) => e.item === `cle_${s.biome}`), `clé du sanctuaire ${s.biome}`);
  }
});

test('écrins : un collector caché par biome, loin de la Scène, dans une vitrine posée sur une terrasse', () => {
  for (const seed of [4242, 7]) {
    const gen = createGenerator('ioanna', seed);
    const read = new Map();
    const get = (x, y, z) => {
      const cx = Math.floor(x / S), cz = Math.floor(z / S), key = `${cx},${cz}`;
      if (!read.has(key)) { const d = new Uint16Array(S * S * CHUNK_HEIGHT); gen.fillChunk(cx, cz, d); read.set(key, d); }
      return read.get(key)[blockIndex(x - cx * S, y, z - cz * S)];
    };
    assert.equal(gen.ecrins.length, 9);
    for (const e of gen.ecrins) {
      const r = Math.hypot(e.x, e.z);
      assert.ok(r >= ECRIN_R[0] - 1 && r <= ECRIN_R[1] + 1, `${e.biome} à ${r}`);
      assert.equal(gen.biomeKey(e.x, e.z), e.biome, `écrin ${e.biome} dans son biome`);
      const chests = gen.structures.chestsInChunk(Math.floor(e.x / S), Math.floor(e.z / S)).filter((c) => c.structure === 'ecrin_ioanna');
      assert.equal(chests.length, 1, e.biome);
      const c = chests[0];
      assert.ok(sameBase(get(c.x, c.y, c.z), BLOCK.COFFRE), `coffre de l'écrin ${e.biome}`);
      assert.equal(get(c.x, c.y - 1, c.z), BLOCK.MARBRE_SCENE);
      assert.equal(get(c.x, c.y, c.z + 1), AIR, 'fenêtre au sud');
      assert.equal(get(c.x + 1, c.y, c.z), BLOCK.VERRE_ROSE, 'vitrine');
      assert.equal(get(c.x, c.y + 1, c.z), AIR, 'le couvercle peut s\'ouvrir');
      assert.equal(gen.getHeight(c.x + 2, c.z + 3), c.y - 3, 'terrasse plane');
      assert.equal(get(c.x + 1, c.y, c.z + 1), BLOCK.BLOC_OR, 'montant d\'or');
      const table = IOANNA_LOOT_TABLES[c.loot];
      assert.deepEqual(table.always.map((x) => x.item), [`collector_${e.biome}`]);
    }
  }
});

test('collectors : neuf objets sans pouvoir, numérotés, dessinés et nommés', () => {
  assert.equal(COLLECTORS.length, 9);
  COLLECTORS.forEach((key, i) => {
    const it = getItem(key);
    assert.ok(it, key);
    assert.equal(it.kind, 'collector');
    assert.equal(it.collector, i + 1);
    assert.equal(it.stack, 1);
    assert.ok(!it.tool && !it.food && !it.armor && !it.potion, `${key} ne donne aucun avantage`);
    const mask = MASKS_OBJETS[it.icon.shape];
    assert.ok(mask && mask.length === 16 && mask.every((row) => row.length === 16), `icône ${key}`);
    assert.ok(fr[`item.${key}`] && en[`item.${key}`], `noms de ${key}`);
  });
});

// --- Portail au sol ------------------------------------------------------------------------------

test('portail au sol : cadre de 12 blocs, la baguette l\'ouvre, il s\'éteint si on casse le cadre', () => {
  const world = makeWorld();
  const T = PORTAL_TYPES.ioanna;
  const cx = 40, cz = 40, y = FLOOR;
  for (const [dx, dz] of FLOOR_RING) world.setBlock(cx + dx, y, cz + dz, T.frame);
  const [fx, fz] = FLOOR_RING[0];
  assert.ok(findFloorFrameFromBlock(world, cx + fx, y, cz + fz, T));
  const f = lightByPlayer(world, cx + fx, y, cz + fz, T, null);
  assert.ok(f?.floor);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) assert.equal(world.getBlock(cx + dx, y, cz + dz), T.portal);
  // Un cadre incomplet ne s'ouvre pas.
  const w2 = makeWorld();
  for (const [dx, dz] of FLOOR_RING.slice(1)) w2.setBlock(cx + dx, y, cz + dz, T.frame);
  assert.equal(lightByPlayer(w2, cx + FLOOR_RING[1][0], y, cz + FLOOR_RING[1][1], T, null), null);
  // Construction d'arrivée.
  const w3 = makeWorld();
  const built = buildFloorPortal(w3, 0, y, 0, T);
  assert.deepEqual(floorFrameAround(w3, 0, y, 0, T), built);
  assert.equal(w3.getBlock(0, y, 0), T.portal);
  assert.equal(BLOCK_DEFS[T.frame].model, 'cadre_etoile');
  assert.ok(modelBoxes(BLOCK_DEFS[T.frame]).length > 5, 'étoile en relief');
});

test('animation d\'ouverture : étapes dans l\'ordre, douze allumages avant la montée des orbes', () => {
  const T = IOANNA_TIMES;
  const order = ['camIn', 'rise', 'spin', 'dive', 'impact', 'open', 'fill', 'beamEnd', 'camBack', 'end'];
  for (let i = 1; i < order.length; i++) assert.ok(T[order[i]] >= T[order[i - 1]], order[i]);
  assert.ok(igniteTime(11) < T.rise);
});

// --- Clés et socles, Grande Diva -----------------------------------------------------------------

test('socles : chaque clé va sur le socle de son biome ; neuf clés font entrer la Grande Diva', () => {
  resetIoanna();
  const { entities, world, player } = makeManager();
  for (const s of SOCLES) world.setBlock(s.x, s.y, s.z, BLOCK.SOCLE_CLE);
  assert.equal(socleAt(SOCLES[3].x, SOCLES[3].z).biome, SOCLES[3].biome);
  // Mauvaise clé : refusée, socle intact.
  const a = SOCLES[0], b = SOCLES[1];
  assert.equal(placeKey(world, b.biome, a.x, a.y, a.z).reason, 'wrong');
  assert.equal(world.getBlock(a.x, a.y, a.z), BLOCK.SOCLE_CLE);
  // Par l'objet tenu : la clé est consommée.
  const used = useItem({ player, item: getItem(`cle_${a.biome}`), target: { id: BLOCK.SOCLE_CLE, pos: { x: a.x, y: a.y, z: a.z } } });
  assert.ok(used);
  assert.equal(player.used, 1);
  assert.equal(BLOCK_DEFS[world.getBlock(a.x, a.y, a.z)].key, `socle_cle_${a.biome}`);
  const summons = listen('ioanna:summon', () => {
    for (const s of SOCLES.slice(1)) assert.ok(placeKey(world, s.biome, s.x, s.y, s.z).ok, s.biome);
  });
  assert.equal(filledSocles(world), 9);
  assert.equal(summons.length, 1);
  assert.ok(summonState());
  const boss = listen('ioanna:boss', () => { for (let i = 0; i < SUMMON_TICKS + 2; i++) entities.tick(); });
  assert.equal(boss.length, 1);
  const diva = entities.boss;
  assert.equal(diva?.type, 'grande_diva');
  assert.ok(Math.hypot(diva.position.x, diva.position.z) < 3, 'au centre de la Scène');
  assert.equal(entities.bossInfo().type, 'grande_diva');
  // Victoire : les socles se vident, le ruban tombe.
  const won = listen('ioanna:victory', () => { diva.hurt(9999, { x: 0, z: 1 }, { attacker: player }); run(entities, 2); });
  assert.equal(won.length, 1);
  assert.equal(filledSocles(world), 0);
  assert.ok(LOOT.grande_diva.some((e) => e.id === 'ruban_diva'));
});

test('Grande Diva : note sifflée qui repousse, volées de croches, phase 2 sous la moitié', () => {
  resetIoanna();
  const { entities, player } = makeManager();
  const diva = entities.spawnMob('grande_diva', 0.5, FLOOR, 0.5);
  diva.target = player;
  player.position.set(0.5, FLOOR, 5.5);
  const whistles = listen('ioanna:whistle', () => {
    diva.goals.goals.find((g) => g.whistle).timer = 89;
    run(entities, (WHISTLE_WINDUP + 4) * TICK);
  });
  assert.equal(whistles.length, 1);
  assert.ok(player.hits.length > 0, 'le joueur est touché');
  assert.ok(player.velocity.z > 3 && player.velocity.y > 3, 'et projeté');
  assert.ok(5 < WHISTLE_RADIUS);
  // Volée de croches (de loin : de près, elle frappe au micro).
  player.position.set(0.5, FLOOR, 14.5);
  diva.position.set(0.5, FLOOR, 0.5);
  diva.spec.speed = diva.spec.runSpeed = 0;
  const shots = listen('mob:shoot', () => run(entities, 6));
  assert.ok(shots.some((s) => s.kind === 'note'));
  // Phase 2.
  const p2 = listen('ioanna:boss', () => { diva.hp = diva.maxHp * 0.4; run(entities, 0.5); });
  assert.ok(p2.some((e) => e.phase === 2));
  assert.ok(diva.enraged);
});

// --- Créatures -----------------------------------------------------------------------------------

test('créatures : propres à Ιωάννα, modèles, œufs, noms, tables d\'apparition des neuf biomes', () => {
  assert.ok(IOANNA_TYPES.length >= 20);
  for (const t of IOANNA_TYPES) {
    assert.ok(!SURFACE_TYPES.includes(t), t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(LOOT[t], `butin ${t}`);
  }
  for (const b of IOANNA_BIOMES) {
    const table = IOANNA_SPAWNS[`ioanna_${b}`];
    assert.ok(table, b);
    for (const [type] of [...table.civil, ...table.hostile]) assert.ok(SPECIES[type]?.ioanna, `${b} : ${type}`);
    assert.ok(table.civil.length > 0, `gentils de ${b}`);
  }
  assert.equal(pickIoannaType('ioanna_scene', false, Math.random), null);
  assert.equal(pickIoannaType('ioanna_positions', true, Math.random), null, 'pas d\'hostile au bureau ovale');
  // Les hostiles d'un biome lâchent parfois la clé de ce biome.
  assert.ok(LOOT.lapin_masque.some((e) => e.id === 'cle_dangerous_woman'));
});

test('apparitions : Ιωάννα fait naître les créatures de ses biomes, jamais sur la Scène', () => {
  const world = makeWorld();
  world.generator = { getBiome: (x, z) => (Math.hypot(x, z) < 30 ? 'ioanna_scene' : 'ioanna_sweetener') };
  const { entities } = makeManager(world);
  entities.spawning = true;
  entities.player.position.set(0.5, FLOOR, 0.5);
  entities.reader.ready = () => true;
  for (let i = 0; i < 400; i++) entities.spawnIoanna(i % 2 === 0);
  assert.ok(entities.mobs.length > 0);
  for (const m of entities.mobs) {
    assert.ok(['cochonnet_smallz', 'phalene_rose', 'nuage_en_pleurs'].includes(m.type), m.type);
    assert.ok(Math.hypot(m.position.x, m.position.z) >= 18);
  }
});

test('gentils : l\'ancien amour remercie puis s\'en va, la bulle fait flotter, Nonna nourrit une fois par jour', () => {
  const { entities, player } = makeManager();
  const ex = entities.spawnMob('ancien_amour', 2.5, FLOOR, 2.5);
  const before = entities.items.length;
  assert.ok(entities.interact(ex, player));
  assert.ok(entities.items.length > before, 'un cadeau');
  run(entities, 3);
  assert.ok(ex.removed || !entities.mobs.includes(ex), 'il est parti');
  const bubble = entities.spawnMob('bulle_glinda', 4.5, FLOOR + 1, 4.5);
  const pops = listen('ioanna:pop', () => assert.ok(entities.interact(bubble, player)));
  assert.equal(pops.length, 1);
  assert.ok(player.vitals.effects.some((e) => e.type === 'plume'));
  const nonna = entities.spawnMob('nonna', 6.5, FLOOR, 6.5);
  const n0 = entities.items.length;
  entities.interact(nonna, player);
  const n1 = entities.items.length;
  entities.interact(nonna, player);
  assert.ok(n1 > n0);
  assert.equal(entities.items.length, n1, 'pas deux repas le même jour');
});

test('effaceur de Lacuna : chaque coup efface des points d\'expérience', () => {
  const { entities, player } = makeManager();
  player.xp.add(200);
  const total = player.xp.total;
  const eraser = entities.spawnMob('effaceur_lacuna', 1.5, FLOOR, 8.5);
  const got = listen('ioanna:erase', () => entities.hurtTarget(eraser, player, 3, 1, 0));
  assert.equal(got.length, 1);
  assert.equal(player.xp.total, total - SPECIES.effaceur_lacuna.erases);
});

// --- Voxels -------------------------------------------------------------------------------------

test('clés et baguette en voxels : de vrais volumes, couleurs de chaque biome', () => {
  const g = keyVoxelGeometry('#f6d24a', '#fff7d0');
  g.computeBoundingBox();
  const bb = g.boundingBox;
  assert.ok(bb.max.z - bb.min.z >= 6 / 16 - 1e-6, 'gemme qui dépasse des deux côtés');
  assert.ok(bb.max.y - bb.min.y > 0.8);
  const w = wandVoxelGeometry();
  w.computeBoundingBox();
  assert.ok(w.boundingBox.max.z - w.boundingBox.min.z >= 6 / 16 - 1e-6, 'bulle ronde');
  for (const b of IOANNA_BIOMES) assert.ok(ioannaItemGeometry(`cle_${b}`), b);
  assert.equal(ioannaItemGeometry('diamant'), null);
  assert.notEqual(keyVoxelGeometry('#2a2028', '#d8202c'), g, 'une géométrie par couleur');
});
