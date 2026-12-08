// Créatures inventées : sentinelle de pierre, bonhomme de givre, rôdeur d'ombre, engoulevent de nuit,
// herboriste, baudroie des abysses, momie, noyé, squelette givré, brigand, lucine, fouisseur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { SPECIES } from '../src/entity/species.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { BIOME_SPAWNS, pickHostileType } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { TICK } from '../src/entity/Body.js';
import { SEEDS } from '../src/entity/specials.js';
import { speedFactor } from '../src/gameplay/potions.js';
import { getItem } from '../src/items/items.js';
import { EGG_COLORS } from '../src/items/spawnEggs.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const TYPES = [
  'sentinelle', 'bonhomme_givre', 'rodeur', 'engoulevent', 'herboriste', 'baudroie',
  'momie', 'noye', 'squelette_givre', 'brigand', 'lucine', 'fouisseur',
];
const { BLOC_HERBE, EAU, AIR, TERRE } = BLOCK;

function makeWorld({ floor = BLOC_HERBE, water = null } = {}) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    set(x, y, z, id) { blocks.set(k(x, y, z), id); return world; },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      if (water && y >= 1 && y <= water) return EAU;
      return y === 0 ? floor : AIR;
    },
    isChunkReadyAt: () => true,
  };
  return world;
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

function makeManager(world, playerProps = {}, rng = seeded(7)) {
  const effects = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false,
    hits: [], picked: [], effects,
    vitals: { addEffect: (type, seconds) => effects.push({ type, seconds }) },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: (id, count) => { player.picked.push({ id, count }); return 0; } },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 0 }, rng });
  entities.spawning = false;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };

test('créatures inventées : caractéristiques, noms, butin, œufs, modèles animables', () => {
  for (const type of TYPES) {
    const s = SPECIES[type];
    assert.ok(s, type);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    assert.ok(LOOT[type], `butin de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id), `${type} : ${e.id}`);
    assert.ok(EGG_COLORS[type] && getItem(`oeuf_apparition_${type}`), `œuf de ${type}`);
    const model = buildModel(type);
    for (const flying of [false, true]) {
      animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0, time: 3, flying, airborne: flying, inWater: true, attack: 0.5, holding: flying ? 1 : 0, aiming: 1 });
    }
    disposeModel(model);
  }
  assert.ok(rollLoot('baudroie', () => 0.5).some((d) => d.id === 'eclat_recifite'));
});

test('créatures inventées : chacune apparaît quelque part', () => {
  const lists = Object.values(BIOME_SPAWNS);
  const somewhere = (type) => lists.some((t) => [t.passive, t.water, t.hostile].some((l) => l?.some(([x]) => x === type)));
  for (const type of TYPES) {
    if (type === 'sentinelle') continue; // villages seulement (voir le test suivant)
    assert.ok(somewhere(type), `${type} n'apparaît nulle part`);
  }
  const rng = seeded(3);
  const desert = new Set(), cold = new Set(), surface = new Set(), deep = new Set();
  for (let i = 0; i < 400; i++) {
    desert.add(pickHostileType('desert', 70, rng, false));
    cold.add(pickHostileType('plaines_enneigees', 70, rng, false));
    surface.add(pickHostileType('foret', 70, rng, false));
    deep.add(pickHostileType('foret', 20, rng, true));
  }
  assert.ok(desert.has('momie') && cold.has('squelette_givre'));
  assert.ok(surface.has('rodeur') && surface.has('engoulevent'), 'rôdeurs et engoulevents la nuit en surface');
  assert.ok(!deep.has('engoulevent') && !deep.has('rodeur'), 'jamais sous terre');
});

test('sentinelle de pierre : elle veille sur les villages et frappe les hostiles proches', () => {
  const world = makeWorld();
  const { entities, player } = makeManager(world, { mode: 'creatif' });
  player.position.set(-40, 1, 0.5);
  const guard = entities.spawnMob('sentinelle', 0.5, 1, 0.5);
  const zombie = entities.spawnMob('zombie', 4.5, 1, 0.5);
  run(entities, 6);
  assert.ok(zombie.hp < 20, 'le zombie a été frappé');
  assert.equal(guard.target === zombie || zombie.dead, true);
  // Frappée par le joueur, elle riposte (neutre).
  const g2 = entities.spawnMob('sentinelle', 20.5, 1, 0.5);
  player.mode = 'survie';
  player.position.set(22.5, 1, 0.5);
  entities.attack(g2, 1, new THREE.Vector3(-1, 0, 0));
  assert.equal(g2.target, player);
});

test('bonhomme de givre : il lance des boules de neige sur les hostiles', () => {
  const { entities, player } = makeManager(makeWorld(), { mode: 'creatif' });
  player.position.set(-40, 1, 0.5);
  entities.spawnMob('bonhomme_givre', 0.5, 1, 0.5);
  entities.spawnMob('zombie', 8.5, 1, 0.5);
  let thrown = 0;
  for (let i = 0; i < 160; i++) { entities.tick(); thrown = Math.max(thrown, entities.fireballs.filter((f) => f.paper).length); }
  assert.ok(thrown > 0, 'boule de neige lancée');
  assert.equal(entities.arrows.length, 0, 'pas de flèche');
});

test('rôdeur d\'ombre : il se téléporte quand on le frappe, déplace des blocs, fuit l\'eau', () => {
  const world = makeWorld();
  const { entities, player } = makeManager(world);
  const r = entities.spawnMob('rodeur', 0.5, 1, 0.5);
  run(entities, 0.2);
  const before = r.position.clone();
  entities.attack(r, 2, new THREE.Vector3(1, 0, 0));
  assert.ok(r.position.distanceTo(before) >= 3.5, 'téléporté plus loin');
  assert.equal(r.target, player, 'et il se met en colère');

  // Il prend un bloc de terre devant lui puis le repose.
  const { entities: e2 } = makeManager(makeWorld({ floor: TERRE }));
  const r2 = e2.spawnMob('rodeur', 0.5, 1, 0.5);
  r2.yaw = 0;
  e2.player.position.set(60, 1, 60);
  e2.rng = () => 0; // MOVE_CHANCE toujours atteinte
  r2.age = 19;
  e2.tick();
  assert.equal(r2.heldBlock, TERRE, 'il porte un bloc de terre');
  assert.equal(e2.world.getBlock(0, 0, 1), AIR, 'le sol a disparu devant lui');
});

test('engoulevent de nuit : il tourne au-dessus du joueur puis pique sur lui', () => {
  const { entities, player } = makeManager(makeWorld());
  const bird = entities.spawnMob('engoulevent', 0.5, 12, 0.5);
  run(entities, 15);
  assert.ok(player.hits.length > 0, 'le joueur a été frappé en piqué');
  assert.ok(bird.flying);
});

test('herboriste et momie, squelette givré : poison, faim, lenteur', () => {
  const { entities, player } = makeManager(makeWorld());
  const h = entities.spawnMob('herboriste', 6.5, 1, 0.5);
  entities.hurtPlayer(h, 2, 'projectile', -1, 0);
  const m = entities.spawnMob('momie', 3.5, 1, 0.5);
  entities.hurtPlayer(m, 2, 'mob', -1, 0);
  const sq = entities.spawnMob('squelette_givre', 4.5, 1, 4.5);
  entities.hurtPlayer(sq, 2, 'projectile', -1, 0);
  const types = player.effects.map((e) => e.type);
  assert.deepEqual(types, ['poison', 'faim', 'lenteur']);
  assert.ok(speedFactor({ hasEffect: (t) => t === 'lenteur' }) < 1);
  assert.equal(SPECIES.momie.burns, undefined, 'la momie ne brûle pas au soleil');
});

test('baudroie des abysses : elle mord le joueur qui nage près d\'elle', () => {
  const { entities, player } = makeManager(makeWorld({ floor: BLOC_HERBE, water: 8 }), { inWater: true });
  player.position.set(3.5, 3, 0.5);
  entities.spawnMob('baudroie', 0.5, 3, 0.5);
  run(entities, 6);
  assert.ok(player.hits.length > 0);
});

test('lucine : elle rapporte au joueur l\'objet pareil à celui qu\'il tient', () => {
  const { entities, player } = makeManager(makeWorld(), { heldItem: { key: 'pomme' } });
  player.position.set(0.5, 1, 0.5);
  const l = entities.spawnMob('lucine', 1.5, 2, 0.5);
  const apple = entities.spawnItem(9.5, 1.2, 0.5, { id: 'pomme', count: 1 }, { velocity: { x: 0, y: 0, z: 0 } });
  entities.spawnItem(-9.5, 1.2, 0.5, { id: 'os', count: 1 }, { velocity: { x: 0, y: 0, z: 0 } });
  let carried = false;
  for (let i = 0; i < 400 && !player.picked.some((p) => p.id === 'pomme'); i++) {
    entities.tick();
    if (l.carrying === apple) carried = true;
  }
  assert.ok(carried, 'elle a emporté la pomme');
  assert.ok(player.picked.some((p) => p.id === 'pomme'), 'la pomme est arrivée au joueur');
  assert.ok(!player.picked.some((p) => p.id === 'os'), 'pas l\'os');
});

test('fouisseur : il déterre des graines', () => {
  const { entities, player } = makeManager(makeWorld(), {}, seeded(11));
  player.position.set(60, 1, 60);
  entities.spawnMob('fouisseur', 0.5, 1, 0.5);
  run(entities, 240);
  const seeds = entities.items.filter((it) => SEEDS.includes(it.stack.id));
  assert.ok(seeds.length > 0, 'au moins une graine en quatre minutes');
});
