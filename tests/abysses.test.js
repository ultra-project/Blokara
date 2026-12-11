// Άβυσσος : générateur sous-marin (cloche d'arrivée, fosse, autel), portail au sol des Abysses,
// respiration (Perle abyssale), créatures (traqueur, méduse royale, colosse, sirène déchue) et leurs IA,
// le Léviathan (invocation, émergence, phases, corps), progression après Ελίζ, animations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { createGenerator, DIMENSIONS } from '../src/world/dimensions.js';
import { ARRIVAL_PORTAL, CLOCHE_Y, AUTEL, FOSSE, ABYSS_BIOME_NAMES_FR, ABYSS_LOOT_TABLES } from '../src/world/AbyssGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';
import { PORTAL_TYPES, lightByPlayer, FLOOR_RING } from '../src/gameplay/portal.js';
import { SPECIES, ABYSS_TYPES, SURFACE_TYPES } from '../src/entity/species.js';
import { ABYSS_SPAWNS, pickAbyssType, canSpawnAbyssAt } from '../src/entity/spawning.js';
import { LOOT } from '../src/entity/loot.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import {
  StalkerGoal, RoyalJellyGoal, ColossusGoal, SirenGoal, LeviathanGoal, bodyPoints, playerLooksAt,
  WAKE_RADIUS, LEVIATHAN_EMERGE, SEGMENT_GAP,
} from '../src/entity/ai-abysses.js';
import { startSummon, SUMMON_TICKS, resetAbysses } from '../src/gameplay/abysses.js';
import { Vitals } from '../src/player/Vitals.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { vortexPosition, VORTEX_CUBES, ABYSS_TIMES } from '../src/render/abyssPortalOpening.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { EAU, ROCHE_ABYSSALE } = BLOCK;
const BED = 0; // fond du monde de test : roche jusqu'à y = 0, eau au-dessus

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    dimension: DIMENSIONS.abysses,
    generator: { getBiome: () => 'abysses_plaine', getBiome3D: () => 'abysses_plaine', getHeight: () => BED },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return y <= BED ? ROCHE_ABYSSALE : EAU;
    },
    isChunkReadyAt: () => true,
    getSkyLight: () => 0,
    getBlockLight: () => 0,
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

function makeManager(world = makeWorld()) {
  const player = {
    position: new THREE.Vector3(0.5, 10, 0.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8, yaw: 0, pitch: 0,
    mode: 'survie', dead: false, hits: [], inWater: true, world, used: 0, selected: 0,
    vitals: { fire: 0, effects: [], addEffect() {}, damage(n, src) { player.hits.push({ amount: n, src }); return true; } },
    armor: { slots: [null, null, null, null] },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { slots: [], add: () => 0, removeFrom: () => { player.used++; } },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng: seeded(11) });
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

// --- Monde ---------------------------------------------------------------------------------------

test('dimension Άβυσσος : sous-marine, sans ciel, générateur et biomes nommés', () => {
  const d = DIMENSIONS.abysses;
  assert.equal(d?.name, 'Άβυσσος');
  assert.ok(d.underwater && !d.hasSky);
  const gen = createGenerator('abysses', 4242);
  assert.equal(gen.getBiome(0, 0), 'abysses_cloche');
  assert.equal(gen.getBiome(FOSSE.x, FOSSE.z), 'abysses_fosse');
  for (const b of ['abysses_plaine', 'abysses_coraux', 'abysses_volcans', 'abysses_noir', 'abysses_cite', 'abysses_grottes', 'abysses_ruines']) {
    assert.ok(ABYSS_BIOME_NAMES_FR[b], b);
  }
});

test('cloche d\'arrivée : air sous le dôme, portail au sol ouvert ; autel au fond de la Fosse', () => {
  const gen = createGenerator('abysses', 4242);
  const read = new Map();
  const get = (x, y, z) => {
    const cx = Math.floor(x / S), cz = Math.floor(z / S), key = `${cx},${cz}`;
    if (!read.has(key)) { const d = new Uint16Array(S * S * CHUNK_HEIGHT); gen.fillChunk(cx, cz, d); read.set(key, d); }
    return read.get(key)[blockIndex(x - cx * S, y, z - cz * S)];
  };
  const T = PORTAL_TYPES.abysses;
  assert.equal(get(ARRIVAL_PORTAL.x, ARRIVAL_PORTAL.y, ARRIVAL_PORTAL.z), T.portal);
  for (const [dx, dz] of FLOOR_RING) assert.equal(get(ARRIVAL_PORTAL.x + dx, ARRIVAL_PORTAL.y, ARRIVAL_PORTAL.z + dz), T.frame);
  assert.equal(get(3, CLOCHE_Y + 2, 3), BLOCK.AIR, 'on respire dans la cloche');
  assert.equal(get(40, CLOCHE_Y + 40, 40), EAU, 'dehors, tout est sous l\'eau');
  assert.equal(get(AUTEL.x, AUTEL.y, AUTEL.z), BLOCK.AUTEL_ABYSSAL);
  assert.equal(get(AUTEL.x, AUTEL.y + 6, AUTEL.z), EAU);
  // Des coffres dans la cloche.
  assert.ok(gen.structures.chestsInChunk(0, -1).some((c) => ABYSS_LOOT_TABLES[c.loot]));
});

test('portail des Abysses : la Conque des marées ouvre le cadre ; on la fabrique après Ελίζ', () => {
  const world = makeWorld();
  const T = PORTAL_TYPES.abysses;
  const cx = 30, cz = 30, y = 5;
  for (const [dx, dz] of FLOOR_RING) world.setBlock(cx + dx, y, cz + dz, T.frame);
  const f = lightByPlayer(world, cx + FLOOR_RING[0][0], y, cz + FLOOR_RING[0][1], T, null);
  assert.ok(f?.floor);
  assert.equal(world.getBlock(cx, y, cz), T.portal);
  assert.equal(BLOCK_DEFS[T.portal].key, 'portail_abysses');
  const conque = RECIPES.shaped.find((r) => r.result.id === 'conque_marees');
  assert.ok(Object.values(conque.key).includes('sceau_justice'), 'le Sceau de la Justice (boss d\'Ελίζ) est requis');
  assert.ok(RECIPES.shaped.some((r) => r.result.id === 'cadre_abysses'));
});

test('ouverture du portail : un tourbillon de cubes qui se forme, se resserre et plonge dans le trou', () => {
  const C = { x: 0, y: 0, z: 0 };
  const T = ABYSS_TIMES;
  const radius = (t) => {
    let r = 0, n = 0;
    for (let i = 0; i < VORTEX_CUBES; i++) { const o = vortexPosition(i, t, C); if (o.s > 0) { r += Math.hypot(o.x, o.z); n++; } }
    return n ? r / n : 0;
  };
  assert.equal(vortexPosition(0, 0, C).s, 0, 'rien avant l\'allumage');
  assert.ok(radius(T.rise) > radius(T.dive), 'il se resserre');
  assert.ok(radius(T.impact - 0.01) < 0.5, 'il s\'engouffre');
  assert.deepEqual(vortexPosition(7, 3, C), vortexPosition(7, 3, C), 'déterministe');
});

// --- Respiration et ressources --------------------------------------------------------------------

test('Perle abyssale : tant qu\'on la porte, on respire sous l\'eau indéfiniment', () => {
  const v = new Vitals();
  for (let i = 0; i < 60 * 20; i++) v.tick(0.05, { headInWater: true, pearl: true });
  assert.ok(v.air > 0 && v.health === 20, 'pas de noyade');
  const w = new Vitals();
  for (let i = 0; i < 30 * 20; i++) w.tick(0.05, { headInWater: true });
  assert.ok(w.health < 20, 'sans perle, on se noie');
  for (const id of ['perle_abyssale', 'ecaille_leviathan', 'cristal_profondeurs', 'lingot_englouti', 'coeur_leviathan']) {
    assert.ok(getItem(id), id);
    assert.ok(fr[`item.${id}`] && en[`item.${id}`], id);
  }
  // Armure en écailles : plus solide que le diamant ; armes anciennes en métal englouti.
  assert.ok(getItem('plastron_ecailles').armor.defense >= getItem('plastron_diamant').armor.defense);
  assert.ok(RECIPES.smelting.some((r) => r.input === 'metal_englouti_brut' && r.result === 'lingot_englouti'));
  assert.ok(RECIPES.shaped.some((r) => r.result.id === 'glaive_englouti'));
  assert.ok(BLOCK_DEFS[BLOCK.LANTERNE_PROFONDEURS].light >= 15, 'le cristal fait des lumières puissantes');
});

// --- Créatures -----------------------------------------------------------------------------------

test('créatures : propres aux abysses, modèles animés, noms, butin, tables d\'apparition', () => {
  assert.deepEqual(ABYSS_TYPES.sort(), ['colosse', 'leviathan', 'meduse_royale', 'sirene_dechue', 'traqueur']);
  for (const t of ABYSS_TYPES) {
    assert.ok(!SURFACE_TYPES.includes(t), t);
    assert.ok(SPECIES[t].swims, `${t} nage`);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(LOOT[t], `butin ${t}`);
    const model = buildModel(t);
    animateModel(model, { walk: 0, amount: 1, headYaw: 0, headPitch: 0, time: 3, attack: 0.5, sleep: 1, anger: 1, lure: 1, cast: 1 });
    assert.ok(Object.keys(model.parts).length >= 8, `${t} : modèle détaillé`);
    disposeModel(model);
  }
  for (const [biome, table] of Object.entries(ABYSS_SPAWNS)) {
    for (const [type] of [...table.civil, ...table.hostile]) assert.ok(SPECIES[type], `${biome} : ${type}`);
    assert.ok(!table.hostile.some(([t]) => t === 'leviathan'), 'le Léviathan n\'apparaît jamais seul');
  }
  assert.equal(pickAbyssType('abysses_fosse', true, Math.random), null);
  assert.equal(pickAbyssType('abysses_ruines', true, () => 0), 'sirene_dechue');
  assert.ok(LOOT.leviathan.some((e) => e.id === 'coeur_leviathan' && !e.chance));
  assert.ok(LOOT.leviathan.find((e) => e.id === 'ecaille_leviathan').min >= 10);
});

test('apparitions : en pleine eau seulement, colosse posé au fond', () => {
  const { entities, player } = makeManager();
  entities.spawning = true;
  entities.reader.ready = () => true;
  assert.ok(canSpawnAbyssAt(entities.reader, 5, 5, 5, SPECIES.traqueur));
  assert.ok(!canSpawnAbyssAt(entities.reader, 5, BED, 5, SPECIES.traqueur), 'pas dans la roche');
  for (let i = 0; i < 300; i++) entities.spawnAbysses(i % 2 === 0);
  assert.ok(entities.mobs.length > 0);
  for (const m of entities.mobs) {
    assert.ok(['meduse_royale', 'raie', 'calmar_luisant', 'traqueur', 'colosse', 'baudroie'].includes(m.type), m.type);
    assert.ok(m.position.distanceTo(player.position) >= 18, 'pas sous le nez du joueur');
    if (m.type === 'colosse') assert.ok(m.position.y < BED + 2, 'le colosse dort au fond');
  }
});

test('IA : chaque créature des abysses a son but', () => {
  const { entities } = makeManager();
  const goals = {
    traqueur: StalkerGoal, meduse_royale: RoyalJellyGoal, colosse: ColossusGoal, sirene_dechue: SirenGoal, leviathan: LeviathanGoal,
  };
  for (const [type, cls] of Object.entries(goals)) {
    const m = entities.spawnMob(type, 0.5, 6, 0.5);
    assert.ok(m.goals.goals.some((g) => g instanceof cls), type);
  }
});

test('traqueur : il suit dans le dos ; regardé en face, il se fige puis recule', () => {
  const { entities, player } = makeManager();
  const m = entities.spawnMob('traqueur', 0.5, 8, 14.5);
  player.position.set(0.5, 8, 0.5);
  // Le joueur regarde vers +z (yaw = π : vers l'avant -sin, -cos → (0, 1)).
  player.yaw = Math.PI;
  assert.ok(playerLooksAt(player, 0.5, 9.6, 14.5));
  const seen = listen('abysses:stalker_seen', () => run(entities, 1));
  assert.equal(seen.length, 1);
  run(entities, 1.5);
  assert.ok(['retreat', 'shadow'].includes(m.stalkMode));
  // Dos tourné, dans le noir : il se rapproche dans le dos.
  player.yaw = 0;
  const d0 = m.position.distanceTo(player.position);
  run(entities, 3);
  assert.ok(m.position.distanceTo(player.position) < d0, 'il se rapproche');
  assert.ok(m.position.z > player.position.z, 'dans le dos du joueur');
});

test('colosse : il dort ; un nageur trop près le réveille, il frappe et déclenche des ondes de choc', () => {
  const { entities, player } = makeManager();
  const c = entities.spawnMob('colosse', 0.5, BED + 1, 0.5);
  player.position.set(0.5, 5, 30.5);
  run(entities, 2);
  assert.ok(c.asleep, 'endormi');
  const wake = listen('abysses:colossus_wake', () => { player.position.set(0.5, 3, WAKE_RADIUS - 2); run(entities, 0.5); });
  assert.equal(wake.length, 1);
  assert.ok(!c.asleep);
  const slams = listen('abysses:colossus_slam', () => { entities.rng = () => 0; run(entities, 6); });
  assert.ok(slams.length > 0 || player.hits.length > 0, 'il attaque');
});

test('sirène déchue : son chant attire le nageur, puis le piège de la ruine se referme', () => {
  const { entities, player } = makeManager();
  const s = entities.spawnMob('sirene_dechue', 0.5, 6, 0.5);
  player.position.set(0.5, 6, 16.5);
  const songs = listen('abysses:siren_song', () => run(entities, 1));
  assert.ok(songs.length >= 1);
  assert.ok(player.velocity.z < 0, 'le nageur glisse vers elle');
  const traps = listen('abysses:trap', () => { player.position.set(0.5, 6, 2.5); run(entities, 1); });
  assert.equal(traps.length, 1);
  assert.ok(s.anger > 0, 'elle montre son vrai visage');
  assert.ok(entities.mobs.some((m) => m.type === 'traqueur'), 'des traqueurs jaillissent');
});

// --- Le Léviathan ---------------------------------------------------------------------------------

test('Léviathan : la Conque sur l\'autel le fait émerger, intouchable pendant l\'émergence', () => {
  resetAbysses();
  const { entities, world } = makeManager();
  entities.tick();
  const summons = listen('abysses:summon', () => assert.ok(startSummon(world, 0, 4, 0, entities)));
  assert.equal(summons.length, 1);
  assert.ok(!startSummon(world, 0, 4, 0, entities), 'une invocation à la fois');
  const boss = listen('abysses:boss', () => run(entities, (SUMMON_TICKS + 2) * TICK));
  assert.ok(boss.some((e) => e.phase === 1));
  const lev = entities.mobs.find((m) => m.type === 'leviathan');
  assert.ok(lev);
  assert.equal(lev.levState, 'emerge');
  assert.equal(lev.hurt(50, { x: 0, z: 1 }, {}), false, 'intouchable pendant l\'émergence');
  assert.equal(entities.bossInfo()?.type, 'leviathan');
  run(entities, (LEVIATHAN_EMERGE + 4) * TICK);
  assert.notEqual(lev.levState, 'emerge');
  assert.ok(lev.trail.length > 20, 'la trace du corps se remplit');
});

test('Léviathan : charge, jets de pression, puis eaux noires et maelström sous la moitié', () => {
  resetAbysses();
  const { entities, player } = makeManager();
  const lev = entities.spawnMob('leviathan', 0.5, 12, 20.5);
  lev.levState = 'orbit'; lev.stateTicks = 1;
  lev.target = player;
  player.position.set(0.5, 8, 0.5);
  const seen = new Set();
  const charges = listen('abysses:charge', () => {
    const shots = listen('mob:shoot', () => {
      for (let i = 0; i < 20 * 25; i++) { entities.tick(); seen.add(lev.levState); }
    });
    assert.ok(shots.some((s) => s.kind === 'jet'), 'jets de pression');
  });
  assert.ok(charges.length > 0, 'il charge');
  assert.ok(seen.has('charge') && seen.has('jets') && seen.has('orbit'));
  const p2 = listen('abysses:boss', () => { lev.hp = lev.maxHp * 0.45; run(entities, 0.5); });
  assert.ok(p2.some((e) => e.phase === 2));
  assert.ok(lev.enraged);
  assert.equal(lev.levState, 'maelstrom');
  assert.ok(entities.mobs.some((m) => m.type === 'traqueur'), 'il appelle des traqueurs');
});

test('corps du Léviathan : anneaux espacés le long de la trace de la tête, de plus en plus fins', () => {
  const trail = [];
  for (let i = 0; i < 200; i++) trail.push({ x: 0, y: 0, z: -i * 0.4 });
  const pts = bodyPoints(trail);
  assert.ok(pts.length >= 10);
  for (let i = 1; i < pts.length; i++) {
    assert.ok(Math.abs(Math.abs(pts[i].z - pts[i - 1].z) - SEGMENT_GAP) < 1e-6);
    assert.ok(pts[i].r <= pts[i - 1].r);
    assert.ok(pts[i].dir.z > 0.99, 'tournés vers la tête');
  }
  for (const k of ['leviathan_anneau', 'leviathan_queue']) disposeModel(buildModel(k));
});
