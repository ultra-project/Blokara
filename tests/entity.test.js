// Entités (cahier des charges §8) : logique isolée, sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { BlockReader } from '../src/entity/blockReader.js';
import { findPath } from '../src/entity/pathfinding.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { getItem } from '../src/items/items.js';
import { SPECIES, GROW_TICKS, BREED_COOLDOWN } from '../src/entity/species.js';
import { BIOME_IDS, biomeSpawns, pickHostileType, pickWaterType } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel, MODEL_TYPES } from '../src/entity/models.js';
import { registerShape, resetShapeCache } from '../src/world/behaviors.js';
import { events } from '../src/events.js';
import {
  effectiveSkyLight, canStandAt, canSpawnHostileAt, canSpawnPassiveAt, shouldDespawnHostile, pickPassiveType,
} from '../src/entity/spawning.js';
import { mergeStacks, canMergeStacks, ITEM_LIFETIME } from '../src/entity/ItemEntity.js';
import { Body, TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';

const { PIERRE, BLOC_HERBE, EAU, LAVE, FEUILLES_CHENE, AIR } = BLOCK;

/** Petit monde en mémoire : sol plein à Y = 0 par défaut, blocs ajoutés à la main. */
function makeWorld({ floor = BLOC_HERBE, light = null } = {}) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    set(x, y, z, id) { blocks.set(k(x, y, z), id); return world; },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return floor !== null && y === 0 ? floor : AIR;
    },
    isChunkReadyAt: () => true,
  };
  if (light) {
    world.getSkyLight = light.sky;
    world.getBlockLight = light.block;
  }
  return world;
}

/** Vérifie qu'un chemin n'enchaîne que des déplacements autorisés. */
function assertValidPath(reader, start, path, height = 2) {
  let prev = start;
  for (const n of path) {
    assert.ok(Math.abs(n.x - prev.x) <= 1 && Math.abs(n.z - prev.z) <= 1, 'pas de plus d\'un bloc');
    assert.ok(n.y - prev.y <= 1, 'saut de plus d\'un bloc');
    assert.ok(prev.y - n.y <= 3, 'chute de plus de 3 blocs');
    for (let i = 0; i < height; i++) assert.ok(!reader.solid(n.x, n.y + i, n.z), 'nœud dans un bloc solide');
    assert.notEqual(reader.get(n.x, n.y, n.z), LAVE);
    prev = n;
  }
}

test('A* : ligne droite sur terrain plat', () => {
  const reader = new BlockReader(makeWorld());
  const start = { x: 0, y: 1, z: 0 }, goal = { x: 6, y: 1, z: 0 };
  const { path, reached } = findPath(reader, start, goal);
  assert.ok(reached);
  assert.equal(path.length, 6);
  assert.deepEqual(path.at(-1), goal);
  assertValidPath(reader, start, path);
});

test('A* : contourne un mur de 2 blocs de haut sans couper les coins', () => {
  const world = makeWorld();
  for (let z = -3; z <= 3; z++) for (let y = 1; y <= 2; y++) world.set(3, y, z, PIERRE);
  const reader = new BlockReader(world);
  const start = { x: 0, y: 1, z: 0 }, goal = { x: 6, y: 1, z: 0 };
  const { path, reached } = findPath(reader, start, goal);
  assert.ok(reached);
  assertValidPath(reader, start, path);
  assert.ok(path.some((n) => Math.abs(n.z) === 4), 'le chemin passe par le bout du mur');
  assert.ok(path.every((n) => n.y === 1), 'on ne grimpe pas un mur de 2 blocs');
  // Pas de diagonale qui frôle un bloc du mur.
  let prev = start;
  for (const n of path) {
    if (n.x !== prev.x && n.z !== prev.z) {
      assert.ok(!reader.solid(n.x, n.y, prev.z) && !reader.solid(prev.x, n.y, n.z), 'coin coupé');
    }
    prev = n;
  }
});

test('A* : saute un bloc, mais pas deux', () => {
  const world = makeWorld();
  for (let z = -60; z <= 60; z++) world.set(3, 1, z, PIERRE); // muret d'un bloc sur toute la largeur
  const reader = new BlockReader(world);
  const start = { x: 0, y: 1, z: 0 };
  const res = findPath(reader, start, { x: 6, y: 1, z: 0 });
  assert.ok(res.reached);
  assertValidPath(reader, start, res.path);
  assert.ok(res.path.some((n) => n.x === 3 && n.y === 2), 'passe par-dessus le muret');

  for (let z = -60; z <= 60; z++) world.set(3, 2, z, PIERRE); // 2 blocs : infranchissable
  const blocked = findPath(reader, start, { x: 6, y: 1, z: 0 }, { maxNodes: 400 });
  assert.equal(blocked.reached, false);
  assert.ok(blocked.path.every((n) => n.x < 3), 'le chemin partiel reste devant le mur');
});

test('A* : descend une marche de 3 blocs, refuse une chute de 4', () => {
  // Plateau à Y = 5 (pieds à 6) pour x ≤ 2, sol plus bas ensuite.
  const build = (drop) => {
    const world = makeWorld({ floor: null });
    for (let x = -3; x <= 2; x++) for (let z = -2; z <= 2; z++) world.set(x, 5, z, PIERRE);
    for (let x = 3; x <= 8; x++) for (let z = -2; z <= 2; z++) world.set(x, 5 - drop, z, PIERRE);
    return new BlockReader(world);
  };
  const start = { x: 0, y: 6, z: 0 };
  const ok = findPath(build(3), start, { x: 6, y: 3, z: 0 });
  assert.ok(ok.reached);
  assertValidPath(build(3), start, ok.path);
  const ko = findPath(build(4), start, { x: 6, y: 2, z: 0 });
  assert.equal(ko.reached, false);
  assert.ok(ko.path.every((n) => n.y === 6), 'reste sur le plateau');
});

test('A* : évite l\'eau quand un détour existe, la traverse sinon, jamais la lave', () => {
  // Mare creusée dans le sol entre le départ et le but ; `wide` : elle barre tout le terrain.
  const pond = (id, wide) => {
    const world = makeWorld();
    const half = wide ? 60 : 2;
    for (let x = 2; x <= 4; x++) {
      for (let z = -half; z <= half; z++) { world.set(x, 0, z, id); world.set(x, -1, z, PIERRE); }
    }
    return new BlockReader(world);
  };
  const start = { x: 0, y: 1, z: 0 }, goal = { x: 6, y: 1, z: 0 };

  const small = pond(EAU, false);
  const around = findPath(small, start, goal);
  assert.ok(around.reached);
  assert.ok(around.path.every((n) => !small.liquid(n.x, n.y, n.z) && !small.liquid(n.x, n.y - 1, n.z)), 'contourne la mare');

  const river = pond(EAU, true);
  const across = findPath(river, start, goal, { maxNodes: 600 });
  assert.ok(across.reached, 'traverse à la nage faute de mieux');
  assert.ok(across.path.some((n) => river.liquid(n.x, n.y, n.z)));

  const lava = pond(LAVE, true);
  const never = findPath(lava, start, goal, { maxNodes: 600 });
  assert.equal(never.reached, false);
  assert.ok(never.path.every((n) => n.x < 2), 'ne s\'avance pas dans la lave');
});

test('A* : budget de nœuds respecté', () => {
  const reader = new BlockReader(makeWorld());
  const res = findPath(reader, { x: 0, y: 1, z: 0 }, { x: 40, y: 1, z: 40 }, { maxNodes: 20 });
  assert.ok(res.expanded <= 21);
  assert.equal(res.reached, false);
  assert.ok(res.path.length > 0, 'chemin partiel vers le but');
});

test('butin : objets connus, quantités dans les bornes', () => {
  const expected = {
    vache: { cuir: [0, 2], boeuf_cru: [1, 3] },
    cochon: { porc_cru: [1, 3] },
    mouton: { laine_blanche: [1, 1], mouton_cru: [1, 2] },
    poulet: { plume: [0, 2], poulet_cru: [1, 1] },
    zombie: { chair_putrefiee: [0, 2] },
    squelette: { os: [0, 2], fleche: [0, 2] },
  };
  assert.deepEqual(Object.keys(LOOT).sort(), Object.keys(SPECIES).sort(), 'une table par espèce');
  for (const [type, table] of Object.entries(expected)) {
    assert.ok(SPECIES[type], type);
    const seen = {};
    for (const id of Object.keys(table)) { assert.ok(getItem(id), `objet ${id}`); seen[id] = new Set(); }
    for (let i = 0; i < 400; i++) {
      const drops = rollLoot(type);
      const counts = Object.fromEntries(Object.keys(table).map((id) => [id, 0]));
      for (const d of drops) {
        assert.ok(d.id in table, `${type} lâche ${d.id}`);
        assert.ok(d.count > 0);
        counts[d.id] += d.count;
      }
      for (const [id, [min, max]] of Object.entries(table)) {
        assert.ok(counts[id] >= min && counts[id] <= max, `${type}/${id} = ${counts[id]}`);
        seen[id].add(counts[id]);
      }
    }
    for (const [id, [min, max]] of Object.entries(table)) {
      assert.equal(seen[id].size, max - min + 1, `${type}/${id} couvre ses bornes`);
    }
  }
  assert.deepEqual(rollLoot('vache', () => 0), [{ id: 'boeuf_cru', count: 1 }]);
  assert.deepEqual(rollLoot('vache', () => 0.999), [{ id: 'cuir', count: 2 }, { id: 'boeuf_cru', count: 3 }]);
});

test('points de vie des 58 premières créatures de surface', () => {
  // Les créatures ajoutées ensuite (lot 6 : tests/creatures-lot6.test.js) ont leurs propres tests.
  const expected = {
    vache: 10, cochon: 10, mouton: 8, poulet: 4, lapin: 3, chevre: 10, renard: 10, perroquet: 6, tortue: 30,
    villageois: 20, poisson: 3, calmar: 10, chauve_souris: 6, loup: 8, ours_polaire: 30,
    cerf: 14, canard: 4, herisson: 6, papillon: 2, moussard: 12,
    cheval: 22, ane: 18, chat: 10, panda: 20, tatou: 12, dromadaire: 32, lama: 20, grenouille: 8, abeille: 10,
    dauphin: 10, axolotl: 14,
    beluga: 14, orque: 30, baleine: 80, requin: 20, raie: 16, meduse: 4, pieuvre: 10, hippocampe: 3, crabe: 6, phoque: 12,
    zombie: 20, squelette: 20, araignee: 16, rampeur: 20, slime: 16,
    sentinelle: 60, bonhomme_givre: 8, rodeur: 40, engoulevent: 20, herboriste: 26, baudroie: 24,
    momie: 20, noye: 20, squelette_givre: 20, brigand: 24, lucine: 10, fouisseur: 28,
  };
  for (const [k, v] of Object.entries(expected)) assert.equal(SPECIES[k]?.hp, v, k);
});

test('objets au sol : fusion des piles', () => {
  const a = { id: 'os', count: 40 }, b = { id: 'os', count: 30 };
  assert.ok(canMergeStacks(a, b));
  assert.equal(mergeStacks(a, b), 24);
  assert.deepEqual([a.count, b.count], [64, 6]);
  assert.equal(mergeStacks(a, b), 0, 'pile pleine');

  const c = { id: 'os', count: 3 }, d = { id: 'plume', count: 3 };
  assert.equal(mergeStacks(c, d), 0, 'objets différents');
  assert.deepEqual([c.count, d.count], [3, 3]);
  assert.equal(canMergeStacks({ id: 'os', count: 1, damage: 3 }, { id: 'os', count: 1 }), false, 'usure différente');
});

test('apparition : lumière du ciel effective', () => {
  assert.equal(effectiveSkyLight(15, 1), 15);
  assert.equal(effectiveSkyLight(15, 0), 4);
  assert.equal(effectiveSkyLight(0, 1), 0);
  assert.ok(effectiveSkyLight(15, 0.5) > 7);
});

test('apparition : règles de lumière (avec le moteur de lumière)', () => {
  let sky = 15, block = 0;
  const world = makeWorld({ light: { sky: () => sky, block: () => block } });
  const reader = new BlockReader(world);
  // Surface en plein jour : passifs oui, hostiles non.
  assert.ok(canSpawnPassiveAt(reader, 0, 1, 0, 1));
  assert.equal(canSpawnHostileAt(reader, 0, 1, 0, 1), false);
  // Surface la nuit : hostiles oui ; pas de réapparition de passifs.
  assert.ok(canSpawnHostileAt(reader, 0, 1, 0, 0));
  assert.equal(canSpawnPassiveAt(reader, 0, 1, 0, 0), false);
  // Une torche à proximité empêche les hostiles, même la nuit.
  block = 6;
  assert.equal(canSpawnHostileAt(reader, 0, 1, 0, 0), false);
  block = 12;
  assert.ok(canSpawnPassiveAt(reader, 0, 1, 0, 0), 'herbe éclairée par une torche');
  // Grotte (ciel 0) : hostiles à toute heure.
  sky = 0; block = 0;
  assert.ok(canSpawnHostileAt(reader, 0, 1, 0, 1));
  assert.equal(canSpawnPassiveAt(reader, 0, 1, 0, 1), false);
});

test('apparition : ni dans un bloc, ni dans l\'eau, ni dans le vide ; passifs sur l\'herbe seulement', () => {
  const world = makeWorld({ light: { sky: () => 15, block: () => 0 } });
  const reader = new BlockReader(world);
  assert.ok(canStandAt(reader, 0, 1, 0));
  world.set(1, 2, 0, PIERRE); // plafond à hauteur de tête
  assert.equal(canStandAt(reader, 1, 1, 0), false);
  assert.ok(canStandAt(reader, 1, 1, 0, 0.9), 'un cochon passe dessous');
  world.set(2, 1, 0, EAU);
  assert.equal(canSpawnHostileAt(reader, 2, 1, 0, 0), false);
  assert.equal(canSpawnPassiveAt(reader, 2, 1, 0, 1), false);
  assert.equal(canStandAt(reader, 0, 5, 0), false, 'pas en l\'air');
  world.set(3, 0, 0, PIERRE);
  assert.equal(canSpawnPassiveAt(reader, 3, 1, 0, 1), false, 'pas sur la pierre');
  assert.ok(canSpawnHostileAt(reader, 3, 1, 0, 0));
  world.set(4, 0, 0, FEUILLES_CHENE);
  assert.equal(canSpawnHostileAt(reader, 4, 1, 0, 0), false, 'pas sur les feuillages');
});

test('apparition : repli sans moteur de lumière (ciel ouvert = 15, sous un toit = 0)', () => {
  const world = makeWorld();
  const reader = new BlockReader(world);
  assert.equal(reader.skyLight(0, 1, 0), 15);
  assert.equal(reader.blockLight(0, 1, 0), 0);
  for (let x = 10; x <= 30; x++) for (let z = -10; z <= 10; z++) world.set(x, 4, z, PIERRE); // grand toit
  assert.equal(reader.skyLight(20, 1, 0), 0);
  assert.ok(reader.skyLight(11, 1, 0) > 0 && reader.skyLight(11, 1, 0) < 15, 'pénombre au bord du toit');
  assert.equal(canSpawnHostileAt(reader, 20, 1, 0, 1), true, 'sous le toit en plein jour');
  assert.equal(canSpawnHostileAt(reader, 0, 1, 0, 1), false);
  assert.equal(canSpawnHostileAt(reader, 0, 1, 0, 0), true);
});

test('apparition : disparition des hostiles et biomes des passifs', () => {
  assert.ok(shouldDespawnHostile(129));
  assert.equal(shouldDespawnHostile(30, () => 0), false);
  assert.equal(shouldDespawnHostile(100, () => 0.5), false);
  assert.ok(['lapin', 'dromadaire'].includes(pickPassiveType('desert')));
  assert.equal(pickPassiveType('ocean'), null);
  for (let i = 0; i < 200; i++) {
    const t = pickPassiveType('plaines');
    assert.ok(['vache', 'mouton', 'cochon', 'poulet', 'lapin', 'papillon', 'canard', 'herisson', 'cheval', 'ane', 'abeille', 'fouisseur'].includes(t), t);
  }
});

test('physique : chute, appui au sol, distance de chute et mur', () => {
  const reader = new BlockReader(makeWorld());
  const body = new Body(0.9, 1.4);
  body.position.set(0.5, 9, 0.5);
  body.fallPeak = 9;
  let landed = 0;
  for (let i = 0; i < 100 && !body.onGround; i++) { body.step(reader); landed = body.landedFrom; }
  assert.ok(body.onGround);
  assert.equal(body.position.y, 1);
  assert.ok(Math.abs(landed - 8) < 1e-6);

  const world = makeWorld();
  for (let y = 1; y <= 3; y++) world.set(3, y, 0, PIERRE);
  const b2 = new Body(0.6, 1.8);
  b2.position.set(0.5, 1, 0.5);
  const r2 = new BlockReader(world);
  for (let i = 0; i < 60; i++) { b2.velocity.x = 4; b2.step(r2); }
  assert.ok(Math.abs(b2.position.x - (3 - 0.3)) < 1e-3, 'la boîte s\'arrête contre le bloc');
  assert.ok(b2.hitWall);
});

test('physique : flottaison dans l\'eau', () => {
  // Bassin de 3 blocs de profondeur (eau de Y = 1 à 3, fond à Y = 0).
  const world = makeWorld({ floor: PIERRE });
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) for (let y = 1; y <= 3; y++) world.set(x, y, z, EAU);
  const reader = new BlockReader(world);
  const body = new Body(0.9, 1.4);
  body.position.set(0.5, 1, 0.5); // posée au fond
  for (let i = 0; i < 200; i++) body.step(reader);
  assert.ok(body.inWater);
  assert.ok(body.position.y > 2.2 && body.position.y < 3.6, `flotte près de la surface (y = ${body.position.y.toFixed(2)})`);
  assert.ok(body.position.y + body.height > 4, 'la tête dépasse de l\'eau');
});

// --- Gestionnaire complet (sans rendu) -------------------------------------------------

/** Hasard reproductible (mulberry32). */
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

function makeManager(world, playerProps = {}, { rng } = {}) {
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false,
    hits: [], picked: [],
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: (id, count) => { player.picked.push({ id, count }); return 0; } },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 0 }, rng });
  entities.spawning = false;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
const DARK = { sky: () => 0, block: () => 0 };

test('combat : dégâts, invulnérabilité 0,5 s, recul, mort et butin', () => {
  const { entities, player } = makeManager(makeWorld());
  player.position.set(-30, 1, 0.5); // loin : pas de ramassage
  const cow = entities.spawnMob('vache', 5.5, 1, 0.5);
  assert.equal(cow.hp, 10);
  assert.ok(entities.attack(cow, 4, new THREE.Vector3(1, 0, 0)));
  assert.equal(cow.hp, 6);
  assert.equal(entities.attack(cow, 4, new THREE.Vector3(1, 0, 0)), false, 'invulnérable juste après un coup');
  run(entities, 0.3);
  assert.equal(entities.attack(cow, 4), false);
  assert.ok(cow.position.x > 5.8, 'repoussée dans la direction du coup');
  assert.ok(cow.panicTime > 0, 'fuit après un coup');
  run(entities, 0.3);
  assert.ok(entities.attack(cow, 4));
  run(entities, 0.6);
  assert.ok(entities.attack(cow, 4, null, { critical: true }));
  assert.ok(cow.dead);
  assert.equal(entities.attack(cow, 1), false, 'déjà morte');
  assert.equal(entities.pickEntity(new THREE.Vector3(-30, 1.5, cow.position.z), new THREE.Vector3(1, 0, 0), 80), null);
  run(entities, 1.2);
  assert.equal(entities.mobs.length, 0);
  assert.ok(entities.items.some((it) => it.stack.id === 'boeuf_cru'), 'butin lâché à la mort');
});

test('chunks non chargés : la créature gèle, et ne sort pas de la zone chargée', () => {
  const world = makeWorld();
  world.isChunkReadyAt = (x) => x < 16;
  const { entities } = makeManager(world, { mode: 'creatif' });
  const frozen = entities.spawnMob('vache', 20.5, 5, 0.5); // en l'air dans un chunk absent
  const walker = entities.spawnMob('cochon', 13.5, 1, 0.5);
  walker.goals.goals.length = 0;
  walker.navigateTo(22, 1, 0, 3);
  run(entities, 5);
  assert.ok(frozen.frozen);
  assert.equal(frozen.position.y, 5, 'ne tombe pas dans le vide');
  assert.ok(walker.position.x > 15 && walker.position.x < 16, `arrêté à la frontière (x = ${walker.position.x.toFixed(2)})`);
});

test('visée : pickEntity retourne la créature vivante la plus proche sur le rayon', () => {
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  const near = entities.spawnMob('cochon', 4.5, 1, 0.5);
  entities.spawnMob('vache', 8.5, 1, 0.5);
  entities.spawnItem(2.5, 1, 0.5, { id: 'os', count: 1 });
  const origin = new THREE.Vector3(0.5, 1.5, 0.5), dir = new THREE.Vector3(1, 0, 0);
  const hit = entities.pickEntity(origin, dir, 20);
  assert.equal(hit.entity, near);
  assert.ok(Math.abs(hit.distance - (4.5 - 0.5 - 0.5)) < 1e-6);
  assert.equal(entities.pickEntity(origin, dir, 2), null, 'hors de portée');
  assert.equal(entities.pickEntity(origin, new THREE.Vector3(0, 1, 0), 20), null);
});

test('zombie : contourne un mur pour frapper le joueur en Survie ; l\'ignore en Créatif', () => {
  const world = makeWorld({ light: DARK });
  for (let z = -3; z <= 3; z++) for (let y = 1; y <= 2; y++) world.set(5, y, z, PIERRE);
  const { entities, player } = makeManager(world);
  const z1 = entities.spawnMob('zombie', 10.5, 1, 0.5);
  run(entities, 12);
  assert.ok(player.hits.length > 0, 'le zombie a atteint et frappé le joueur');
  assert.equal(player.hits[0].amount, 3);
  assert.equal(player.hits[0].source, 'mob');
  assert.equal(player.hits[0].attacker, z1);
  assert.ok(Math.abs(player.hits[0].knockback.length() - 1) < 1e-6);
  assert.ok(player.hits.length <= 12, 'une attaque par seconde au plus');
  assert.ok(entities.stats.paths > 0);

  const creative = makeManager(makeWorld({ light: DARK }), { mode: 'creatif' });
  const z2 = creative.entities.spawnMob('zombie', 6.5, 1, 0.5);
  run(creative.entities, 6);
  assert.equal(creative.player.hits.length, 0);
  assert.equal(z2.target, null);
});

test('squelette : tire des flèches de 2 à 4 dégâts et garde ses distances', () => {
  const { entities, player } = makeManager(makeWorld({ light: DARK }));
  const sk = entities.spawnMob('squelette', 9.5, 1, 0.5);
  run(entities, 15);
  assert.ok(player.hits.length >= 2, `flèches reçues : ${player.hits.length}`);
  for (const h of player.hits) {
    assert.equal(h.source, 'projectile');
    assert.ok(h.amount >= 2 && h.amount <= 4);
  }
  assert.ok(sk.position.distanceTo(player.position) > 4, 'ne vient pas au contact');
});

test('zombie et squelette brûlent au soleil, pas la vache', () => {
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  entities.cycle.daylight = 1;
  const zombie = entities.spawnMob('zombie', 20.5, 1, 0.5);
  const cow = entities.spawnMob('vache', -20.5, 1, 0.5);
  run(entities, 6);
  assert.ok(zombie.hp < 20 && zombie.fireTime > 0);
  assert.equal(cow.hp, 10);
  run(entities, 30);
  assert.ok(!entities.mobs.includes(zombie), 'le zombie finit par mourir');
});

test('poulet : chute ralentie, sans dégâts ; la vache se blesse en tombant', () => {
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  const hen = entities.spawnMob('poulet', 3.5, 21, 0.5);
  const cow = entities.spawnMob('vache', -3.5, 11, 0.5);
  run(entities, 2);
  assert.ok(cow.body.onGround && cow.hp === 10 - 7, `vache : ${cow.hp} PV après 10 blocs de chute`);
  assert.ok(!hen.body.onGround && hen.body.velocity.y >= -2.3);
  run(entities, 10);
  assert.ok(hen.body.onGround);
  assert.equal(hen.hp, 4);
});

test('objets au sol : délai puis ramassage, fusion, disparition après 5 minutes', () => {
  const { entities, player } = makeManager(makeWorld());
  const still = { velocity: { x: 0, y: 0, z: 0 } };
  // Lâché par le joueur : 2 s avant de pouvoir être repris.
  entities.spawnItem(1.2, 1.2, 0.5, { id: 'os', count: 3 }, { ...still, pickupDelay: 2 });
  run(entities, 1.5);
  assert.equal(player.picked.length, 0);
  run(entities, 1);
  assert.deepEqual(player.picked, [{ id: 'os', count: 3 }]);
  assert.equal(entities.items.length, 0);

  // Deux piles proches fusionnent ; un autre objet et une pile lointaine restent à part.
  entities.spawnItem(20.5, 1.2, 0.5, { id: 'plume', count: 2 }, still);
  entities.spawnItem(20.9, 1.2, 0.5, { id: 'plume', count: 5 }, still);
  entities.spawnItem(20.7, 1.2, 0.7, { id: 'os', count: 1 }, still);
  entities.spawnItem(26.5, 1.2, 0.5, { id: 'plume', count: 1 }, still);
  run(entities, 2);
  const stacks = entities.items.map((it) => `${it.stack.id}×${it.stack.count}`).sort();
  assert.deepEqual(stacks, ['os×1', 'plume×1', 'plume×7']);

  // Inventaire plein : l'objet reste au sol avec le reliquat.
  player.inventory.add = (id, count) => (id === 'plume' ? 4 : count);
  player.position.set(20.6, 1, 0.5);
  run(entities, 1);
  assert.equal(entities.items.find((it) => it.stack.id === 'plume' && it.position.x < 22).stack.count, 4);

  player.position.set(-40, 1, 0);
  for (const it of entities.items) it.age = ITEM_LIFETIME - 1;
  run(entities, 1.5);
  assert.equal(entities.items.length, 0, 'disparus après 5 minutes');
});

test('persistance : les passifs proches et les objets survivent, taille plafonnée', () => {
  const { entities, player } = makeManager(makeWorld(), { mode: 'creatif' });
  player.inventory = null;
  const cow = entities.spawnMob('vache', 6.5, 1, 2.5);
  cow.hp = 7;
  entities.spawnMob('zombie', 12.5, 1, 2.5);
  entities.spawnMob('mouton', 300.5, 1, 2.5); // trop loin
  for (let i = 0; i < 200; i++) entities.spawnMob('poulet', 10.5 + (i % 20), 1, -10.5 - Math.floor(i / 20));
  entities.spawnItem(3.5, 1, 3.5, { id: 'cuir', count: 2 });
  entities.populated.add('0,0');
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  assert.ok(data.mobs.length <= 160);
  assert.ok(data.mobs.every((m) => m.t !== 'zombie' && m.x < 100));
  assert.ok(JSON.stringify(data).length < 16000);

  const again = makeManager(makeWorld(), { mode: 'creatif' }).entities;
  again.restore(data);
  const restored = again.mobs.find((m) => m.type === 'vache');
  assert.ok(restored);
  assert.equal(restored.hp, 7);
  assert.deepEqual([restored.position.x, restored.position.y, restored.position.z], [6.5, 1, 2.5]);
  assert.deepEqual(again.items.map((it) => it.stack), [{ id: 'cuir', count: 2 }]);
  assert.ok(again.populated.has('0,0'));
  assert.equal(again.count, again.mobs.length + 1);
  again.restore(null);
  assert.equal(again.count, 0);
  again.restore({
    mobs: [{ t: 'dragon', x: 0, y: 0, z: 0 }, { t: 'vache', x: 'a' }],
    items: [{ id: 'inconnu', count: 1, x: 0, y: 0, z: 0 }],
  });
  assert.equal(again.count, 0, 'données invalides ignorées');
});

// --- Jalon 3 : nouvelles créatures, élevage, tonte, explosions ----------------------------------

const NEW_TYPES = ['lapin', 'chevre', 'renard', 'perroquet', 'tortue', 'poisson', 'calmar', 'chauve_souris', 'villageois',
  'loup', 'ours_polaire', 'araignee', 'rampeur', 'slime'];

/** Écoute un événement pendant `fn` et retourne les données publiées. */
function listen(name, fn) {
  const got = [];
  const off = events.on(name, (d) => got.push(d));
  try { fn(); } finally { off(); }
  return got;
}

test('chaque espèce s\'instancie, a un modèle animable et un nom', async () => {
  const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
  const en = (await import('../src/lang/en.json', { with: { type: 'json' } })).default;
  assert.equal(Object.keys(SPECIES).filter((t) => !SPECIES[t].nether && !SPECIES[t].elise && !SPECIES[t].dragon).length >= 58, true, 'au moins 58 créatures de surface');
  for (const t of NEW_TYPES) assert.ok(SPECIES[t], t);
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  for (const type of Object.keys(SPECIES)) {
    const m = entities.spawnMob(type, 0.5, 1, 0.5);
    assert.equal(m.hp, m.maxHp, type);
    assert.ok(MODEL_TYPES.includes(type), `modèle de ${type}`);
    const model = buildModel(type, m.modelKey());
    animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0.1, time: 2, airborne: true, attack: 0.5, sit: 1, flying: true, inWater: true, baby: true });
    assert.ok(Object.keys(model.parts).length >= 3);
    disposeModel(model);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
  }
  run(entities, 2);
  // Robes : moutons colorés et tondus, lapins, perroquets, villageois, loups.
  for (const key of ['blanche', 'noire+tondu', 'rose', 'marron+tondu']) buildModel('mouton', key);
  for (const key of ['brun', 'pie', 'blanc']) buildModel('lapin', key);
  for (const key of ['rouge', 'bleu', 'vert', 'jaune']) buildModel('perroquet', key);
  for (const key of ['fermier', 'forgeron', 'erudit']) buildModel('villageois', key);
  for (const key of ['', 'apprivoise', 'colere']) buildModel('loup', key);
});

test('butin des 20 créatures : objets connus, bornes respectées, petits et tondus', async () => {
  const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
  const rng = seeded(3);
  for (const [type, table] of Object.entries(LOOT)) {
    for (const e of table) {
      assert.ok(getItem(e.id), `${type} : objet ${e.id}`);
      assert.ok(fr[`item.${e.id}`] || fr[`block.${e.id}`], `nom de ${e.id}`);
    }
    for (let i = 0; i < 200; i++) {
      for (const d of rollLoot(type, rng)) {
        const e = table.find((x) => x.id === d.id);
        assert.ok(e, `${type} lâche ${d.id}`);
        assert.ok(d.count >= Math.max(1, e.min) && d.count <= e.max);
      }
    }
  }
  for (const id of ['poudre_a_canon', 'boule_slime', 'oeil_araignee', 'morue_crue', 'poche_encre', 'lapin_cru', 'peau_lapin']) {
    assert.ok(Object.values(LOOT).some((t) => t.some((e) => e.id === id)), `${id} est lâché par une créature`);
  }
  assert.deepEqual(rollLoot('vache', () => 0.999, { baby: true }), [], 'un petit ne lâche rien');
  assert.deepEqual(rollLoot('mouton', () => 0.999, { variant: 'noire' })[0], { id: 'laine_noire', count: 1 });
  assert.ok(!rollLoot('mouton', () => 0.999, { variant: 'noire', sheared: true }).some((d) => d.id.startsWith('laine')));
  assert.deepEqual(rollLoot('slime', () => 0.999, { size: 4 }), [], 'seul le petit slime lâche des boules');
  assert.deepEqual(rollLoot('slime', () => 0.999, { size: 1 }), [{ id: 'boule_slime', count: 2 }]);
});

test('cuisson et fabrication : recettes des créatures fusionnables', async () => {
  const r = (await import('../src/data/recipes-creatures.json', { with: { type: 'json' } })).default;
  for (const k of ['tags', 'shaped', 'shapeless', 'smelting', 'fuels']) assert.ok(k in r, k);
  for (const { input, result } of r.smelting) { assert.ok(getItem(input), input); assert.ok(getItem(result), result); }
  assert.ok(r.smelting.some((x) => x.input === 'lapin_cru' && x.result === 'lapin_cuit'));
  assert.ok(r.smelting.some((x) => x.input === 'morue_crue' && x.result === 'morue_cuite'));
});

test('élevage : nourrir deux adultes donne un petit qui grandit ; délai de 5 minutes', () => {
  const held = { key: 'ble' };
  const { entities, player } = makeManager(makeWorld(), { mode: 'survie', heldItem: held, used: 0 }, { rng: seeded(7) });
  player.position.set(30.5, 1, 0.5);
  const a = entities.spawnMob('vache', 0.5, 1, 0.5), b = entities.spawnMob('vache', 2.5, 1, 0.5);
  assert.equal(entities.interact(a, player), true);
  assert.ok(a.loveTicks > 0);
  assert.equal(entities.interact(a, player), false, 'déjà nourrie');
  held.key = 'carotte';
  assert.equal(entities.interact(b, player), false, 'la vache ne mange pas de carotte');
  held.key = 'ble';
  assert.ok(entities.interact(b, player));
  let births = [];
  births = listen('mob:breed', () => run(entities, 6));
  const babies = entities.mobs.filter((m) => m.baby);
  assert.equal(babies.length, 1, 'un petit est né');
  assert.equal(births.length, 1);
  assert.equal(births[0].type, 'vache');
  const baby = babies[0];
  assert.equal(baby.scale, 0.5);
  assert.ok(baby.spec.height < a.spec.height * 0.6);
  assert.equal(a.breedCooldown > BREED_COOLDOWN - 200 && b.breedCooldown > 0, true);
  assert.equal(entities.interact(a, player), false, 'pas de nouvelle portée avant 5 minutes');
  assert.deepEqual(rollLoot('vache', () => 0.5, baby), []);
  // Grandir : 20 minutes ; la nourriture accélère.
  assert.ok(baby.growTicks > GROW_TICKS - 200);
  const before = baby.growTicks;
  assert.ok(entities.interact(baby, player));
  assert.ok(baby.growTicks <= before * 0.9 + 1);
  baby.growTicks = 30;
  run(entities, 2);
  assert.equal(baby.baby, false, 'le petit est devenu adulte');
  assert.equal(baby.spec.height, SPECIES.vache.height);
  // Délai écoulé : de nouveau prête.
  a.breedCooldown = 1;
  run(entities, 0.1);
  assert.ok(entities.interact(a, player));
});

test('élevage : nourriture de chaque espèce ; les animaux suivent qui la tient ; les poules pondent', () => {
  const foods = { vache: 'ble', mouton: 'ble', chevre: 'ble', cochon: 'carotte', lapin: 'carotte', poulet: 'graines_ble' };
  for (const [type, food] of Object.entries(foods)) assert.equal(SPECIES[type].food, food, type);

  const held = { key: 'graines_ble' };
  const { entities, player } = makeManager(makeWorld(), { mode: 'survie', heldItem: held }, { rng: seeded(11) });
  player.position.set(0.5, 1, 0.5);
  const hen = entities.spawnMob('poulet', 8.5, 1, 0.5);
  run(entities, 8);
  assert.ok(hen.position.distanceTo(player.position) < 4, `la poule suit les graines (${hen.position.distanceTo(player.position).toFixed(1)})`);
  held.key = null;
  player.position.set(-40, 1, 0.5); // loin : on ne ramasse pas l'œuf
  hen.eggTicks = 2;
  run(entities, 0.5);
  assert.ok(entities.items.some((it) => it.stack.id === 'oeuf'), 'un œuf est pondu');
});

test('tonte : 1 à 3 laines de la couleur du mouton, qui repousse en broutant', () => {
  const held = { key: 'cisailles' };
  const world = makeWorld();
  const { entities, player } = makeManager(world, { mode: 'survie', heldItem: held, useDurability() { this.worn = (this.worn ?? 0) + 1; } }, { rng: seeded(5) });
  player.position.set(-40, 1, 0.5);
  const counts = new Set();
  for (let i = 0; i < 12; i++) {
    const sheep = entities.spawnMob('mouton', 0.5 + i * 3, 1, 5.5, { variant: 'grise' });
    sheep.goals.goals.length = 0;
    const before = entities.items.length;
    assert.ok(entities.interact(sheep, player));
    assert.ok(sheep.sheared);
    assert.equal(entities.interact(sheep, player), false, 'déjà tondu');
    const wool = entities.items.slice(before);
    assert.ok(wool.every((it) => it.stack.id === 'laine_grise'));
    counts.add(wool.length);
  }
  assert.deepEqual([...counts].sort(), [1, 2, 3]);
  assert.equal(player.worn, 12, 'les cisailles s\'usent');
  const lamb = entities.spawnMob('mouton', 0.5, 1, -5.5, { baby: true });
  assert.equal(entities.interact(lamb, player), false, 'on ne tond pas un agneau');

  // Robes variées à l'apparition.
  const colors = new Set();
  const rng = seeded(9);
  for (let i = 0; i < 400; i++) colors.add(entities.spawnMob('mouton', 100, 1, 100, { rng }).variant);
  for (const c of colors) assert.ok(getItem(`laine_${c}`), `laine_${c}`);
  assert.ok(colors.size >= 4 && colors.has('blanche'));
  entities.mobs.length = 0;

  // Repousse : le mouton tondu broute l'herbe sous lui, qui devient de la terre.
  const sheep = entities.spawnMob('mouton', 0.5, 1, 0.5);
  sheep.sheared = true;
  const eaten = listen('block:break', () => { for (let i = 0; i < 120 * 20 && sheep.sheared; i++) entities.tick(); });
  assert.equal(sheep.sheared, false, 'la laine a repoussé');
  assert.equal(eaten.length, 1);
  assert.equal(world.getBlock(eaten[0].x, eaten[0].y, eaten[0].z), BLOCK.TERRE);
  assert.equal(sheep.modelKey(), sheep.variant);
});

test('rampeur : gonfle 1,5 s puis explose (dégâts selon la distance, blocs cassés, roche-mère intacte)', () => {
  const world = makeWorld({ floor: PIERRE, light: DARK });
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) {
    world.set(x, -1, z, PIERRE); world.set(x, -2, z, BLOCK.ROCHE_MERE);
  }
  const { entities, player } = makeManager(world, {}, { rng: seeded(2) });
  player.position.set(2.5, 1, 0.5);
  const far = entities.spawnMob('vache', -5.5, 1, 0.5);
  const near = entities.spawnMob('cochon', 0.5, 1, 2.5);
  const creeper = entities.spawnMob('rampeur', 0.5, 1, 0.5);
  far.goals.goals.length = 0; near.goals.goals.length = 0;
  let ticks = 0;
  const booms = listen('explosion', () => {
    for (; ticks < 100 && entities.mobs.includes(creeper); ticks++) entities.tick();
  });
  assert.equal(booms.length, 1);
  assert.equal(booms[0].power, 3);
  assert.ok(ticks >= 30 && ticks <= 45, `mèche de 1,5 s (${ticks} ticks)`);
  assert.ok(player.hits.length === 1 && player.hits[0].source === 'explosion');
  assert.ok(player.hits[0].amount > 10, `gros dégâts de près (${player.hits[0].amount})`);
  assert.ok(near.hp < SPECIES.cochon.hp, 'le cochon voisin est touché');
  assert.ok(far.hp > near.hp || far.dead === false, 'plus on est loin, moins on a mal');
  // Cratère : pierre cassée autour du centre, roche-mère intacte, objets lâchés.
  let broken = 0;
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) for (let y = -1; y <= 0; y++) if (world.getBlock(x, y, z) === AIR) broken++;
  assert.ok(broken >= 6, `blocs cassés : ${broken}`);
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) assert.equal(world.getBlock(x, -2, z), BLOCK.ROCHE_MERE);
  assert.ok(entities.items.some((it) => it.stack.id === 'pierre_taillee'), 'la pierre lâche de la pierre taillée');

  // Mèche éteinte si l'on s'éloigne.
  const fresh = makeManager(makeWorld({ light: DARK }), {}, { rng: seeded(4) });
  fresh.player.position.set(2.5, 1, 0.5);
  const c2 = fresh.entities.spawnMob('rampeur', 0.5, 1, 0.5);
  run(fresh.entities, 0.8);
  assert.ok(c2.fuse > 0, 'la mèche brûle');
  fresh.player.position.set(14.5, 1, 0.5);
  run(fresh.entities, 3);
  assert.ok(fresh.entities.mobs.includes(c2), 'pas d\'explosion');
  assert.equal(fresh.player.hits.length, 0);
});

test('explosion : un mur protège, la puissance règle la portée', () => {
  const world = makeWorld({ floor: PIERRE });
  for (let z = -3; z <= 3; z++) for (let y = 1; y <= 3; y++) world.set(3, y, z, BLOCK.ROCHE_MERE);
  const { entities, player } = makeManager(world);
  player.position.set(4.5, 1, 0.5); // derrière le mur
  const exposed = entities.spawnMob('vache', -2.5, 1, 0.5);
  entities.explode(0.5, 1.5, 0.5, 3);
  assert.equal(player.hits.length, 0, 'abrité derrière la roche-mère');
  assert.ok(exposed.hp < 10);
  const r = entities.explode(40.5, 1.5, 0.5, 1, { breakBlocks: false });
  assert.equal(r.blocks, 0);
});

test('slime : se divise en 2 à 4 plus petits, jusqu\'aux plus petits qui lâchent les boules', () => {
  const { entities, player } = makeManager(makeWorld({ light: DARK }), { mode: 'creatif' }, { rng: seeded(6) });
  player.position.set(-40, 1, 0);
  const big = entities.spawnMob('slime', 0.5, 1, 0.5, { size: 4 });
  assert.equal(big.maxHp, 16);
  assert.equal(big.spec.width, 2);
  big.hurt(100, { x: 1, z: 0 });
  run(entities, 1.5);
  const mids = entities.mobs.filter((m) => m.type === 'slime');
  assert.ok(mids.length >= 2 && mids.length <= 4, `${mids.length} slimes moyens`);
  assert.ok(mids.every((m) => m.size === 2 && m.maxHp === 4 && m.spec.width === 1));
  assert.equal(entities.items.length, 0, 'le gros ne lâche rien');
  for (const m of mids) m.hurt(100, { x: 1, z: 0 });
  run(entities, 1.5);
  const small = entities.mobs.filter((m) => m.type === 'slime');
  assert.ok(small.length >= 4 && small.every((m) => m.size === 1 && m.maxHp === 1));
  for (const m of small) m.hurt(100, null);
  run(entities, 1.5);
  assert.equal(entities.mobs.length, 0, 'le plus petit ne se divise plus');
  assert.ok(entities.items.every((it) => it.stack.id === 'boule_slime'));
  // Apparition en profondeur.
  let slimes = 0;
  const rng = seeded(8);
  for (let i = 0; i < 300; i++) if (pickHostileType('plaines', 10, rng, true) === 'slime') slimes++;
  assert.ok(slimes > 30, `slimes en profondeur : ${slimes}/300`);
  for (let i = 0; i < 300; i++) assert.notEqual(pickHostileType('plaines', 70, rng, false), 'slime', 'pas de slime en surface hors des marais');
});

test('poisson : nage dans l\'eau, se débat et meurt hors de l\'eau', () => {
  const world = makeWorld({ floor: PIERRE });
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) for (let y = 1; y <= 4; y++) world.set(x, y, z, EAU);
  const { entities, player } = makeManager(world, { mode: 'creatif' }, { rng: seeded(12) });
  player.position.set(-40, 1, 0);
  const wet = entities.spawnMob('poisson', 0.5, 2.5, 0.5);
  const squid = entities.spawnMob('calmar', 2.5, 2.2, 2.5);
  const dry = entities.spawnMob('poisson', 20.5, 1, 0.5);
  const start = wet.position.clone();
  run(entities, 10);
  assert.equal(wet.hp, 3);
  assert.equal(squid.hp, 10);
  assert.ok(wet.body.inWater && wet.position.distanceTo(start) > 0.5, 'il nage');
  assert.ok(wet.position.y > 1 && wet.position.y < 5, 'reste dans l\'eau');
  assert.ok(dry.dead || !entities.mobs.includes(dry), 'asphyxié hors de l\'eau');
});

test('poisson : ne s\'asphyxie pas dans les algues, le varech et les coraux', () => {
  // Fond tapissé d'algues et de coraux, colonnes de varech : c'est encore de l'eau pour un poisson.
  const world = makeWorld({ floor: PIERRE });
  const plants = [BLOCK.ALGUES, BLOCK.CORAIL_CERVEAU, BLOCK.GORGONE_BULLES];
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    for (let y = 1; y <= 4; y++) world.set(x, y, z, EAU);
    world.set(x, 1, z, plants[(x + z + 8) % plants.length]);
    if ((x + z) % 3 === 0) for (let y = 1; y <= 3; y++) world.set(x, y, z, BLOCK.VARECH);
  }
  const { entities, player } = makeManager(world, { mode: 'creatif' }, { rng: seeded(5) });
  player.position.set(-40, 1, 0);
  const fish = [];
  for (let i = 0; i < 6; i++) fish.push(entities.spawnMob('poisson', -3.5 + i * 1.3, 1.1, (i % 3) - 0.5));
  const inKelp = entities.spawnMob('poisson', 0.5, 2.2, 0.5); // au milieu d'une colonne de varech
  run(entities, 30);
  for (const f of [...fish, inKelp]) {
    assert.ok(!f.dead && entities.mobs.includes(f), 'toujours vivant');
    assert.equal(f.hp, 3, 'aucun dégât d\'asphyxie');
    assert.ok(f.body.inWater, 'compté sous l\'eau');
  }
  const body = new Body(0.5, 0.4);
  body.position.set(1.5, 1, 1.5);
  body.step(new BlockReader(world));
  assert.ok(body.inWater, 'algues baignées d\'eau');
});

test('physique et A* : dalles et barrières d\'après collisionBoxes', () => {
  const SLAB = BLOCK.DALLE_CHENE, FENCE = BLOCK.BARRIERE_CHENE;
  // Formes de test (le chantier construction enregistre les vraies) : dalle basse, poteau de 1,5 bloc.
  registerShape('slab', { collision: () => [[0, 0, 0, 1, 0.5, 1]] });
  registerShape('fence', { collision: () => [[0.375, 0, 0.375, 0.625, 1.5, 0.625], [0, 0, 0.375, 1, 1.5, 0.625]] });
  resetShapeCache();
  try {
    // Une créature se tient sur une dalle basse et la monte sans sauter.
    const world = makeWorld();
    for (let z = -2; z <= 2; z++) for (let x = 3; x <= 6; x++) world.set(x, 1, z, SLAB);
    const reader = new BlockReader(world);
    const body = new Body(0.9, 1.4);
    body.stepHeight = 0.6;
    body.position.set(0.5, 1, 0.5);
    body.onGround = true;
    for (let i = 0; i < 40; i++) { body.velocity.x = 3; body.step(reader); }
    assert.ok(body.position.x > 4, `elle avance sur les dalles (x = ${body.position.x.toFixed(2)})`);
    assert.ok(Math.abs(body.position.y - 1.5) < 1e-6, `posée sur la dalle (y = ${body.position.y})`);

    // Une barrière (1,5 bloc) ne se franchit ni en marchant ni en sautant.
    const w2 = makeWorld();
    for (let z = -60; z <= 60; z++) w2.set(3, 1, z, FENCE);
    const r2 = new BlockReader(w2);
    const b2 = new Body(0.6, 1.8);
    b2.stepHeight = 0.6;
    b2.position.set(0.5, 1, 0.5);
    for (let i = 0; i < 60; i++) {
      b2.velocity.x = 4;
      if (b2.onGround) b2.velocity.y = 9.6;
      b2.step(r2);
    }
    assert.ok(b2.position.x < 3, `arrêtée par la barrière (x = ${b2.position.x.toFixed(2)})`);
    assert.ok(Math.abs(b2.position.x - (3 - 0.3)) < 1e-3, 'contre la planche (boîte exacte)');
    const res = findPath(r2, { x: 0, y: 1, z: 0 }, { x: 6, y: 1, z: 0 }, { maxNodes: 500 });
    assert.equal(res.reached, false, 'A* : pas de chemin par-dessus une barrière');
    // Mais une dalle se gravit dans un chemin.
    const r3 = new BlockReader(world);
    const ok = findPath(r3, { x: 0, y: 1, z: 0 }, { x: 5, y: 1, z: 0 });
    assert.ok(ok.reached);

    // Une vache poussée contre la barrière ne passe pas ; sur les dalles, elle marche.
    const { entities } = makeManager(w2, { mode: 'creatif' });
    const cow = entities.spawnMob('vache', 0.5, 1, 0.5);
    cow.think = () => { cow.wantJump = false; cow.steer(1, 0, 3); }; // fonce droit sur la barrière
    run(entities, 5);
    assert.ok(cow.position.x > 1.8 && cow.position.x < 3, `la vache reste derrière la barrière (x = ${cow.position.x.toFixed(2)})`);
    const { entities: e3 } = makeManager(world, { mode: 'creatif' });
    const cow2 = e3.spawnMob('vache', 0.5, 1, 0.5);
    cow2.think = () => { cow2.wantJump = false; cow2.steer(1, 0, 3); };
    for (let i = 0; i < 60 && cow2.position.x < 5; i++) e3.tick();
    assert.ok(cow2.position.x >= 5 && cow2.position.y === 1.5, `elle monte sur les dalles sans sauter (x = ${cow2.position.x.toFixed(2)}, y = ${cow2.position.y})`);
  } finally {
    registerShape('slab', {});
    registerShape('fence', {});
    resetShapeCache();
  }
});

test('collision joueur ↔ créatures : repoussement doux par la vitesse du joueur', () => {
  const { entities, player } = makeManager(makeWorld(), { mode: 'creatif', velocity: new THREE.Vector3() });
  const cow = entities.spawnMob('vache', 0.9, 1, 0.5);
  cow.goals.goals.length = 0;
  player.velocity.set(2, 0, 0); // le joueur marche vers la vache
  entities.tick();
  assert.ok(player.velocity.x < 2, 'freiné');
  assert.ok(player.velocity.x < 0.5, `ne traverse pas (vx = ${player.velocity.x.toFixed(2)})`);
  assert.ok(Math.abs(player.velocity.x) < 4, 'pas de rebond violent');
  run(entities, 1);
  assert.ok(cow.position.x - player.position.x > 0.6, 'la vache s\'est écartée');
});

test('loups en meute, ours qui défend son petit, araignée neutre le jour qui grimpe aux murs', () => {
  const world = makeWorld({ light: { sky: () => 15, block: () => 0 } });
  for (let z = -3; z <= 3; z++) for (let y = 1; y <= 4; y++) world.set(-4, y, z, PIERRE);
  const { entities, player } = makeManager(world, {}, { rng: seeded(13) });
  entities.cycle.daylight = 1;
  const wolves = [0, 1, 2].map((i) => entities.spawnMob('loup', 6.5 + i, 1, 4.5));
  run(entities, 1);
  assert.ok(wolves.every((w) => w.target === null), 'neutres tant qu\'on ne les frappe pas');
  entities.attack(wolves[0], 1, new THREE.Vector3(1, 0, 0));
  run(entities, 0.6);
  assert.ok(wolves.every((w) => w.target === player), 'toute la meute attaque');

  const bear = entities.spawnMob('ours_polaire', 20.5, 1, -10.5);
  const cub = entities.spawnMob('ours_polaire', 22.5, 1, -10.5, { baby: true });
  run(entities, 1);
  assert.equal(bear.target, null);
  player.position.set(23.5, 1, -8.5);
  run(entities, 1);
  assert.equal(bear.target, player, 'l\'ourse défend son petit');
  assert.equal(cub.target, null);

  player.position.set(0.5, 1, 0.5);
  const spider = entities.spawnMob('araignee', 3.5, 1, 0.5);
  run(entities, 1);
  assert.equal(spider.target, null, 'neutre en plein jour');
  spider.goals.goals.length = 0;
  player.position.set(0.5, 1, 12.5);
  spider.think = () => { spider.wantJump = false; spider.steer(-1, 0, 2); }; // pousse contre le mur
  run(entities, 4);
  assert.ok(spider.position.y > 2, `elle grimpe au mur (y = ${spider.position.y.toFixed(2)})`);
});

test('apparition par biome : 25 biomes, repli, villageois', () => {
  const ids = ['ocean', 'ocean_profond', 'ocean_gele', 'plage', 'riviere', 'plaines', 'plaines_fleuries', 'plaines_enneigees',
    'foret', 'foret_bouleaux', 'foret_sombre', 'bosquet_cerisiers', 'taiga', 'taiga_enneigee', 'jungle', 'savane', 'desert',
    'badlands', 'marais', 'champs_champignons', 'prairie_alpine', 'montagnes', 'pics_enneiges', 'grottes_luxuriantes', 'grottes_concretions'];
  assert.deepEqual([...BIOME_IDS].sort(), [...ids].sort());
  const seen = new Set();
  const rng = seeded(21);
  for (const b of ids) {
    const spawns = biomeSpawns(b);
    for (const [t] of [...spawns.passive, ...(spawns.water ?? []), ...(spawns.hostile ?? [])]) assert.ok(SPECIES[t], `${b} : ${t}`);
    for (let i = 0; i < 50; i++) { seen.add(pickPassiveType(b, rng)); seen.add(pickWaterType(b, rng)); }
  }
  for (const t of ['lapin', 'chevre', 'renard', 'perroquet', 'tortue', 'loup', 'ours_polaire', 'poisson', 'calmar']) assert.ok(seen.has(t), `${t} apparaît quelque part`);
  assert.ok(['vache', 'mouton', 'cochon', 'poulet'].includes(pickPassiveType('biome_inconnu', rng)), 'repli : animaux de ferme');
  assert.ok(['poisson', 'calmar'].includes(pickWaterType('biome_inconnu', rng)));
  assert.equal(pickPassiveType('champs_champignons', () => 0), 'vache_champignon');

  const { entities } = makeManager(makeWorld(), { mode: 'creatif' }, { rng: seeded(22) });
  const v = entities.spawnVillagers(10.5, 1, 10.5, 3);
  assert.equal(v.length, 3);
  assert.ok(v.every((m) => m.type === 'villageois' && m.anchor && m.anchor.radius > 0));
  run(entities, 20);
  assert.ok(v.every((m) => Math.hypot(m.position.x - 10.5, m.position.z - 10.5) <= m.anchor.radius + 3), 'restent près du village');
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  assert.equal(data.mobs.filter((m) => m.t === 'villageois' && m.a).length, 3, 'le village est sauvegardé');
});

test('coût de l\'IA : 60 créatures en moins de 2 ms par tick', () => {
  const world = makeWorld({ light: DARK });
  for (let i = 0; i < 40; i++) world.set((i * 7) % 30 - 15, 1, (i * 13) % 30 - 15, PIERRE);
  const { entities, player } = makeManager(world, {}, { rng: seeded(31) });
  const types = Object.keys(SPECIES).filter((t) => !SPECIES[t].swims);
  for (let i = 0; i < 60; i++) entities.spawnMob(types[i % types.length], (i % 10) * 3 - 14.5, 1, Math.floor(i / 10) * 4 - 11.5);
  run(entities, 2); // échauffement (JIT)
  let total = 0, n = 0;
  for (let i = 0; i < 200; i++) { total += entities.tick(); n++; if (i % 50 === 0) player.position.x += 1; }
  const avg = total / n;
  assert.ok(avg < 2, `IA : ${avg.toFixed(3)} ms par tick en moyenne`);
  console.log(`# coût de l'IA (60 créatures) : ${avg.toFixed(3)} ms/tick, ${entities.stats.paths} chemins`);
});

test('œuf d\'apparition : la créature posée reste (loin, en Paisible) et se sauvegarde', () => {
  const { entities, player } = makeManager(makeWorld(), { mode: 'creatif' });
  player.inventory = null;
  const slime = entities.spawnFromEgg('slime', 3.5, 1, 0.5, player, { size: 4 });
  assert.ok(slime.persistent);
  assert.equal(entities.hostileCount, 0, 'ne compte pas dans le plafond des apparitions naturelles');
  slime.body.position.set(200.5, 1, 0.5); // au-delà de la distance de disparition des hostiles
  entities.despawn();
  assert.ok(!slime.removed, 'pas de disparition au loin');
  slime.body.position.set(3.5, 1, 0.5);
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  const again = makeManager(makeWorld(), { mode: 'creatif' }).entities;
  again.restore(data);
  const back = again.mobs.find((m) => m.type === 'slime');
  assert.ok(back && back.persistent && back.size === 4, 'slime restauré, toujours persistant');
  // En se divisant, ses petits restent eux aussi.
  entities.onDeath(slime);
  assert.ok(entities.mobs.filter((m) => m !== slime && m.type === 'slime').every((m) => m.persistent));
});
