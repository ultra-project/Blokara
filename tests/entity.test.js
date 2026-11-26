// Entités (cahier des charges §8) : logique isolée, sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { BlockReader } from '../src/entity/blockReader.js';
import { findPath } from '../src/entity/pathfinding.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { getItem } from '../src/items/items.js';
import { SPECIES } from '../src/entity/species.js';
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
  assert.deepEqual(Object.keys(LOOT).sort(), Object.keys(expected).sort());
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

test('points de vie des 6 créatures', () => {
  const hp = Object.fromEntries(Object.entries(SPECIES).map(([k, s]) => [k, s.hp]));
  assert.deepEqual(hp, { vache: 10, cochon: 10, mouton: 8, poulet: 4, zombie: 20, squelette: 20 });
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
  assert.equal(pickPassiveType('desert'), null);
  assert.equal(pickPassiveType('ocean'), null);
  assert.ok(['vache', 'mouton', 'cochon', 'poulet'].includes(pickPassiveType('plaines')));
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

function makeManager(world, playerProps = {}) {
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false,
    hits: [], picked: [],
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: (id, count) => { player.picked.push({ id, count }); return 0; } },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 0 } });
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
  for (let i = 0; i < 60; i++) entities.spawnMob('poulet', 10.5 + (i % 10), 1, -10.5 - Math.floor(i / 10));
  entities.spawnItem(3.5, 1, 3.5, { id: 'cuir', count: 2 });
  entities.populated.add('0,0');
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  assert.ok(data.mobs.length <= 40);
  assert.ok(data.mobs.every((m) => m.t !== 'zombie' && m.x < 100));
  assert.ok(JSON.stringify(data).length < 8000);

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
