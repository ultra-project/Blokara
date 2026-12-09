// Créatures de la Fournaise (cahier des charges §8) : logique isolée, sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { LOOT, BARTER, rollLoot, rollBarter } from '../src/entity/loot.js';
import { SPECIES, NETHER_TYPES, SURFACE_TYPES, wearsGold } from '../src/entity/species.js';
import {
  BIOME_SPAWNS, NETHER_SPAWNS, STRUCTURE_SPAWNS, NETHER_BIOME_IDS, pickNetherType, pickHostileType, pickPassiveType,
} from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel, MODEL_TYPES } from '../src/entity/models.js';
import { Fireball } from '../src/entity/Fireball.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { events } from '../src/events.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { AIR, LAVE, PIERRE, ROCHE_ARDENTE, FEU, BLOC_HERBE } = BLOCK;
const DARK = { sky: () => 0, block: () => 0 };

/** Petit monde en mémoire : sol plein à Y = 0 (`floor`), blocs ajoutés à la main, dimension au choix. */
function makeWorld({ floor = ROCHE_ARDENTE, light = DARK, dimension = 'fournaise', biome = 'desert_fournaise', structures = null } = {}) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    dimension: { id: dimension },
    generator: { getBiome: () => biome, structuresAt: structures ? () => structures : undefined },
    set(x, y, z, id) { blocks.set(k(x, y, z), id); return world; },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return typeof floor === 'function' ? floor(x, y, z) : floor !== null && y === 0 ? floor : AIR;
    },
    isChunkReadyAt: () => true,
    getSkyLight: light.sky,
    getBlockLight: light.block,
  };
  return world;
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

function makeManager(world, playerProps = {}, { rng = seeded(1), spawning = false } = {}) {
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8,
    mode: 'survie', dead: false, hits: [], picked: [], used: 0, selected: 0,
    vitals: { fire: 0, effects: [] },
    armor: { slots: [null, null, null, null] },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: {
      add: (id, count) => { player.picked.push({ id, count }); return 0; },
      removeFrom: () => { player.used++; },
    },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 0 }, rng });
  entities.spawning = spawning;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
function listen(name, fn) {
  const got = [];
  const off = events.on(name, (d) => got.push(d));
  try { fn(); } finally { off(); }
  return got;
}
const GOLD_HELMET = { slots: [{ id: 'casque_or', count: 1 }, null, null, null] };

test('Fournaise : chaque créature s\'instancie, avec un modèle animable et un nom', () => {
  const expected = ['groinard', 'groinard_zombifie', 'groinard_barbare', 'sanglier_ardent', 'flambeur', 'squelette_fletri', 'cube_magma', 'spectre', 'arpenteur'];
  assert.deepEqual([...NETHER_TYPES].sort(), [...expected].sort());
  assert.ok(SURFACE_TYPES.length >= 58);
  const hp = { groinard: 16, groinard_zombifie: 20, groinard_barbare: 50, sanglier_ardent: 40, flambeur: 20, squelette_fletri: 20, cube_magma: 16, spectre: 10, arpenteur: 20 };
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  for (const type of NETHER_TYPES) {
    const m = entities.spawnMob(type, 0.5, 1, 0.5);
    assert.equal(m.maxHp, hp[type], `PV de ${type}`);
    assert.ok(MODEL_TYPES.includes(type), `modèle de ${type}`);
    const model = buildModel(type, m.modelKey());
    for (const s of [{}, { airborne: true, charge: 1, barter: 1, cold: true, vy: 4 }]) {
      animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0.1, time: 2, attack: 0.5, ...s });
    }
    assert.ok(Object.keys(model.parts).length >= 5, `${type} : modèle articulé`);
    disposeModel(model);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    // Insensibles au feu et à la lave, sauf groinards et sangliers.
    assert.equal(!!SPECIES[type].fireImmune, !['groinard', 'groinard_barbare', 'sanglier_ardent'].includes(type), `${type} : ignifugé ?`);
  }
  for (const key of ['petite', 'grosse']) disposeModel(buildModel('boule_feu', key));
  run(entities, 2);
  assert.ok(entities.mobs.every((m) => m.alive));
});

test('Fournaise : butins, objets nouveaux, troc et recettes', () => {
  assert.ok(getItem(SPECIES.sanglier_ardent.food) && getItem(SPECIES.arpenteur.food), 'nourritures d\'élevage connues');
  assert.equal(SPECIES.sanglier_ardent.food, 'champignon_carmin');
  for (const id of ['baton_flambeur', 'poudre_flambeur', 'creme_magma', 'larme_spectre', 'crane_fletri']) {
    assert.ok(getItem(id), id);
    assert.ok(fr[`item.${id}`] && en[`item.${id}`], `nom de ${id}`);
  }
  const rng = seeded(4);
  const seen = new Set();
  for (const type of NETHER_TYPES) {
    assert.ok(LOOT[type], `table de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id) && (fr[`item.${e.id}`] || fr[`block.${e.id}`]), `${type} : ${e.id}`);
    for (let i = 0; i < 400; i++) for (const d of rollLoot(type, rng)) seen.add(`${type}:${d.id}`);
  }
  for (const k of ['flambeur:baton_flambeur', 'cube_magma:creme_magma', 'spectre:larme_spectre', 'spectre:poudre_a_canon',
    'arpenteur:ficelle', 'sanglier_ardent:porc_cru', 'sanglier_ardent:cuir', 'squelette_fletri:os', 'squelette_fletri:charbon',
    'groinard_zombifie:chair_putrefiee', 'groinard_zombifie:pepite_or']) assert.ok(seen.has(k), k);
  assert.deepEqual(rollLoot('squelette_fletri', () => 0.01), [{ id: 'crane_fletri', count: 1 }], 'crâne rare (2,5 %)');
  assert.ok(!rollLoot('squelette_fletri', () => 0.5).some((d) => d.id === 'crane_fletri'));
  assert.deepEqual(rollLoot('cube_magma', () => 0.999, { size: 1 }), [], 'le plus petit cube ne lâche rien');
  assert.deepEqual(rollLoot('cube_magma', () => 0.999, { size: 2 }), [{ id: 'creme_magma', count: 1 }]);
  assert.deepEqual(rollLoot('sanglier_ardent', () => 0.999, { baby: true }), []);
  // Troc : objets connus, nommés, quantités dans les bornes.
  for (const [id, , min, max] of BARTER) {
    assert.ok(getItem(id) && (fr[`item.${id}`] || fr[`block.${id}`]), `troc : ${id}`);
    assert.ok(min >= 1 && max >= min);
  }
  const got = new Set();
  for (let i = 0; i < 500; i++) {
    const s = rollBarter(rng);
    const e = BARTER.find((b) => b[0] === s.id);
    assert.ok(e && s.count >= e[2] && s.count <= e[3], `${s.id} × ${s.count}`);
    got.add(s.id);
  }
  for (const id of ['quartz_ardent', 'ficelle', 'obsidienne', 'cuir', 'verrue_ardente']) assert.ok(got.has(id), `troc : ${id}`);
  // Poudre de flambeur depuis le bâton, crème de magma, bâton combustible.
  assert.ok(RECIPES.shapeless.some((r) => r.ingredients.join() === 'baton_flambeur' && r.result.id === 'poudre_flambeur' && r.result.count === 2));
  assert.ok(RECIPES.shapeless.some((r) => r.result.id === 'creme_magma'));
  assert.ok(RECIPES.fuels.baton_flambeur > 0);
});

test('groinard : hostile sans or, neutre avec un casque en or ; frappé, il se venge avec les siens', () => {
  assert.equal(wearsGold({ armor: GOLD_HELMET }), true);
  assert.equal(wearsGold({ armor: { slots: [{ id: 'casque_fer', count: 1 }, null, null, null] } }), false);
  assert.equal(wearsGold({ armor: { get: (i) => (i === 3 ? { id: 'bottes_or' } : null) } }), true);

  const bare = makeManager(makeWorld());
  const g = bare.entities.spawnMob('groinard', 7.5, 1, 0.5);
  run(bare.entities, 8);
  assert.equal(g.target, bare.player, 'il attaque le joueur sans or');
  assert.ok(bare.player.hits.length > 0 && bare.player.hits[0].amount === 5, 'coups d\'épée en or (5)');

  const gold = makeManager(makeWorld(), { armor: GOLD_HELMET });
  const a = gold.entities.spawnMob('groinard', 4.5, 1, 0.5), b = gold.entities.spawnMob('groinard', 5.5, 1, 4.5);
  run(gold.entities, 6);
  assert.equal(gold.player.hits.length, 0, 'casque en or : laissé en paix');
  assert.equal(a.target, null);
  gold.entities.attack(a, 1, new THREE.Vector3(1, 0, 0));
  run(gold.entities, 0.6);
  assert.equal(a.target, gold.player, 'frappé, il se fâche malgré l\'or');
  assert.equal(b.target, gold.player, 'ses voisins aussi');

  const creative = makeManager(makeWorld(), { mode: 'creatif' });
  const c = creative.entities.spawnMob('groinard', 4.5, 1, 0.5);
  run(creative.entities, 4);
  assert.equal(c.target, null, 'le Créatif est ignoré');
});

test('troc : le groinard prend le lingot d\'or, l\'examine, puis lâche un objet', () => {
  const held = { key: 'lingot_or' };
  const { entities, player } = makeManager(makeWorld(), { armor: GOLD_HELMET, heldItem: held }, { rng: seeded(9) });
  player.position.set(30.5, 1, 0.5); // loin : l'objet reste au sol
  const g = entities.spawnMob('groinard', 0.5, 1, 0.5);
  g.goals.goals = g.goals.goals.filter((x) => x.constructor.name === 'BarterGoal');
  held.key = 'pain';
  assert.equal(entities.interact(g, player), false, 'il ne veut que de l\'or');
  held.key = 'lingot_or';
  assert.equal(entities.interact(g, player), true);
  assert.equal(player.used, 1, 'le lingot est consommé');
  assert.ok(g.barterTicks > 0);
  assert.equal(entities.interact(g, player), false, 'un troc à la fois');
  run(entities, 1);
  assert.equal(entities.items.length, 0, 'il examine encore le lingot');
  run(entities, 2.5);
  assert.equal(entities.items.length, 1, 'un objet lâché');
  assert.ok(BARTER.some((e) => e[0] === entities.items[0].stack.id), entities.items[0].stack.id);
  assert.ok(entities.items[0].body.velocity.x > 0 || entities.items[0].position.x > 0.5, 'lancé vers le joueur');
  // En colère, il refuse le troc.
  g.provoke(player);
  assert.equal(entities.interact(g, player), false);
});

test('flambeur : vole, tire des rafales de boules de feu qui brûlent le joueur et allument du feu', () => {
  const { entities, player } = makeManager(makeWorld(), {}, { rng: seeded(5) });
  player.position.set(9.5, 1, 0.5);
  const fl = entities.spawnMob('flambeur', 0.5, 2, 0.5);
  let shots;
  const fires = listen('block:place', () => {
    shots = listen('mob:shoot', () => run(entities, 12));
  });
  assert.ok(fl.flying && fl.position.y > 1.5, `il plane (y = ${fl.position.y.toFixed(2)})`);
  assert.ok(shots.length >= 3 && shots.every((s) => s.kind === 'petite'), `boules tirées : ${shots.length}`);
  const burns = player.hits.filter((h) => h.source === 'feu');
  assert.ok(burns.length > 0, 'touché par une boule de feu');
  assert.ok(burns.every((h) => h.amount === 5));
  assert.equal(player.vitals.fire, 5, 'le joueur brûle 5 s');
  assert.ok(fires.every((f) => f.num === FEU));

  // Tir au sol : le feu prend dans la case d'air au-dessus du bloc touché.
  const ground = makeManager(makeWorld(), { mode: 'creatif' }, { rng: seeded(6) });
  const shooter = ground.entities.spawnMob('flambeur', 0.5, 4, 0.5);
  ground.entities.shootFireball(shooter, { position: new THREE.Vector3(6.5, 1, 0.5), height: 0 }, 'petite');
  run(ground.entities, 2);
  let lit = 0;
  for (let x = 0; x <= 12; x++) for (let z = -3; z <= 3; z++) if (ground.entities.world.getBlock(x, 1, z) === FEU) lit++;
  assert.equal(lit, 1, 'un feu allumé sur le sol');
  assert.equal(ground.entities.fireballs.length, 0);
  // Pas de feu dans le vide : une case d'air sans bloc solide dessous reste vide.
  assert.equal(ground.entities.ignite(50, 5, 50), false);

  const creative = makeManager(makeWorld(), { mode: 'creatif' });
  const c = creative.entities.spawnMob('flambeur', 0.5, 2, 0.5);
  creative.player.position.set(6.5, 1, 0.5);
  const none = listen('mob:shoot', () => run(creative.entities, 6));
  assert.equal(none.length, 0, 'le Créatif est ignoré');
  assert.equal(c.target, null);
});

test('spectre : grosse boule explosive ; renvoyée d\'un coup, elle le tue', () => {
  const world = makeWorld();
  const { entities, player } = makeManager(world, {}, { rng: seeded(12) });
  player.position.set(16.5, 1, 0.5);
  const sp = entities.spawnMob('spectre', 0.5, 4, 0.5);
  let booms;
  const shots = listen('mob:shoot', () => { booms = listen('explosion', () => run(entities, 6)); });
  assert.ok(shots.length >= 1 && shots[0].kind === 'grosse');
  assert.ok(booms.length >= 1 && booms.every((b) => b.power === 1), 'explosion de puissance 1');
  assert.ok(player.hits.length > 0, 'le joueur est touché');
  assert.ok(sp.alive && sp.position.y > 2, 'il flotte');

  // Renvoi : le joueur frappe la boule, qui repart vers le spectre.
  const duel = makeManager(makeWorld(), {}, { rng: seeded(13) });
  duel.player.position.set(12.5, 1, 0.5);
  const sp2 = duel.entities.spawnMob('spectre', 0.5, 2, 0.5);
  sp2.goals.goals.length = 0;
  const ball = duel.entities.shootFireball(sp2, duel.player, 'grosse');
  run(duel.entities, 0.3);
  const origin = new THREE.Vector3(12.5, 2.6, 0.5);
  const hit = duel.entities.pickEntity(origin, ball.position.clone().sub(origin).normalize(), 20);
  assert.equal(hit?.entity, ball, 'la boule se vise');
  duel.player.lookDir = new THREE.Vector3(sp2.position.x - ball.position.x, sp2.position.y + 1.8 - ball.position.y, 0).normalize();
  assert.ok(duel.entities.attack(ball, 1, null));
  run(duel.entities, 2);
  assert.ok(sp2.dead || sp2.removed, 'le spectre meurt de sa propre boule');
});

test('spectre et flambeur : la boule de feu part toujours de face, jamais du dos', () => {
  for (const [type, seed] of [['spectre', 21], ['flambeur', 22]]) {
    const { entities, player } = makeManager(makeWorld(), {}, { rng: seeded(seed) });
    player.position.set(14.5, 1, 0.5);
    const mob = entities.spawnMob(type, 0.5, 4, 0.5);
    mob.yaw = -Math.PI / 2; // dos tourné au joueur
    const balls = [];
    const shots = listen('mob:shoot', () => {
      for (let i = 0; i < Math.round(8 / TICK); i++) {
        // Il dérive en s'éloignant du joueur : sa course ne doit pas l'orienter.
        if (type === 'spectre') mob.flyTarget = { x: mob.position.x - 6, y: mob.position.y, z: mob.position.z + 3 };
        const before = entities.fireballs.length;
        entities.tick();
        for (const b of entities.fireballs.slice(before)) {
          const p = mob.position, to = player.position;
          const out = { x: b.previous.x - p.x, z: b.previous.z - p.z }, aim = { x: to.x - p.x, z: to.z - p.z };
          balls.push({ dot: (out.x * aim.x + out.z * aim.z) / (Math.hypot(out.x, out.z) * Math.hypot(aim.x, aim.z)), facing: mob.facing(aim.x, aim.z, 0.05) });
        }
      }
    });
    assert.ok(shots.length >= 1, `${type} : au moins un tir`);
    assert.ok(balls.length >= 1);
    for (const b of balls) {
      assert.ok(b.facing, `${type} : tourné vers le joueur au tir`);
      assert.ok(b.dot > 0.9, `${type} : la boule naît devant lui (cos = ${b.dot.toFixed(2)})`);
    }
  }
});

test('immunité au feu et à la lave ; l\'arpenteur marche sur la lave et frissonne au sec', () => {
  const lavaPool = (x, y) => (y === 0 ? (x >= -4 && x <= 4 ? LAVE : PIERRE) : y === -1 ? PIERRE : AIR);
  const { entities } = makeManager(makeWorld({ floor: lavaPool }), { mode: 'creatif' });
  const immune = ['cube_magma', 'squelette_fletri', 'groinard_zombifie', 'flambeur', 'spectre'];
  const mobs = {};
  for (const [i, t] of [...immune, 'groinard', 'sanglier_ardent'].entries()) {
    mobs[t] = entities.spawnMob(t, -3.5 + (i % 4) * 2, 0.2, (i < 4 ? -1.5 : 1.5));
    if (t !== 'cube_magma') mobs[t].goals.goals.length = 0;
    mobs[t].fireTime = 5; // en feu au départ
  }
  run(entities, 3);
  for (const t of immune) {
    assert.equal(mobs[t].hp, mobs[t].maxHp, `${t} insensible à la lave`);
    assert.equal(mobs[t].fireTime, 0, `${t} ne brûle pas`);
  }
  for (const t of ['groinard', 'sanglier_ardent']) assert.ok(mobs[t].hp < mobs[t].maxHp, `${t} brûle dans la lave`);

  const strider = makeManager(makeWorld({ floor: lavaPool }), { mode: 'creatif' }, { rng: seeded(3) });
  const s = strider.entities.spawnMob('arpenteur', 0.5, 1.5, 0.5);
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < 160; i++) {
    strider.entities.tick();
    if (Math.abs(s.position.x) < 4) { minY = Math.min(minY, s.position.y); maxY = Math.max(maxY, s.position.y); }
  }
  assert.ok(minY >= 0.95 && maxY <= 1.6, `il se tient à la surface (y de ${minY.toFixed(2)} à ${maxY.toFixed(2)})`);
  assert.equal(s.hp, s.maxHp);
  assert.equal(s.cold, false);
  assert.ok(Math.abs(s.position.x - 0.5) + Math.abs(s.position.z - 0.5) > 0.5 || s.goals.active.length > 0, 'il se promène');
  // Au sec, il frissonne, puis rejoint la lave toute proche.
  s.teleport(7.5, 1, 0.5);
  run(strider.entities, 1);
  assert.equal(s.cold, true, 'transi hors de la lave');
  run(strider.entities, 12);
  assert.ok(Math.abs(s.position.x) < 5, `il est retourné sur la lave (x = ${s.position.x.toFixed(2)})`);
  assert.equal(s.cold, false);
});

test('squelette flétri : épée de pierre et flétrissement ; cube de magma : saute haut et se divise', () => {
  const { entities, player } = makeManager(makeWorld(), {}, { rng: seeded(2) });
  const sk = entities.spawnMob('squelette_fletri', 3.5, 1, 0.5);
  run(entities, 4);
  const melee = player.hits.filter((h) => h.source === 'mob');
  assert.ok(melee.length > 0 && melee[0].amount === 8, 'coup d\'épée (8)');
  assert.ok(player.vitals.effects.some((e) => e.type === 'fletrissement' && e.seconds > 0), 'effet affiché');
  sk.removed = true;
  player.position.set(200, 1, 0); // hors d'atteinte : seul le flétrissement agit
  const before = player.hits.length;
  run(entities, 6);
  const wither = player.hits.slice(before).filter((h) => h.source === 'fletrissement');
  assert.ok(wither.length >= 2 && wither.every((h) => h.amount === 1), `flétrissement : ${wither.length} PV`);
  run(entities, 10);
  const total = player.hits.filter((h) => h.source === 'fletrissement').length;
  assert.ok(total <= 6, `l'effet s'arrête après 10 s (${total})`);
  assert.equal(entities.wither, 0);

  const magma = makeManager(makeWorld(), { mode: 'creatif' }, { rng: seeded(7) });
  magma.player.position.set(-40, 1, 0);
  const big = magma.entities.spawnMob('cube_magma', 0.5, 1, 0.5, { size: 4 });
  let peak = 0;
  for (let i = 0; i < 200; i++) { magma.entities.tick(); peak = Math.max(peak, big.position.y); }
  assert.ok(peak > 2.2, `il saute haut (${peak.toFixed(2)})`);
  big.hurt(100, { x: 1, z: 0 });
  run(magma.entities, 1.5);
  const mids = magma.entities.mobs.filter((m) => m.type === 'cube_magma');
  assert.ok(mids.length >= 2 && mids.every((m) => m.size === 2 && m.maxHp === 4), 'se divise en cubes moyens');
});

test('sanglier ardent : charge et projette ; élevage au champignon carmin ; groinards zombifiés en bande', () => {
  const { entities, player } = makeManager(makeWorld(), {}, { rng: seeded(8) });
  const boar = entities.spawnMob('sanglier_ardent', 6.5, 1, 0.5);
  run(entities, 6);
  assert.equal(boar.target, player);
  assert.ok(player.hits.length > 0 && player.hits[0].amount === 6);
  // Projection : vérifiée directement sur un coup.
  player.velocity.set(0, 0, 0);
  entities.hurtTarget(boar, player, 6, 1, 0);
  assert.ok(player.velocity.y >= 9 && player.velocity.x > 0, 'le joueur est projeté');

  const held = { key: 'champignon_carmin' };
  const farm = makeManager(makeWorld(), { mode: 'creatif', heldItem: held }, { rng: seeded(10) });
  farm.player.position.set(30.5, 1, 0.5);
  const a = farm.entities.spawnMob('sanglier_ardent', 0.5, 1, 0.5), b = farm.entities.spawnMob('sanglier_ardent', 2.5, 1, 0.5);
  assert.ok(farm.entities.interact(a, farm.player) && farm.entities.interact(b, farm.player));
  run(farm.entities, 6);
  const babies = farm.entities.mobs.filter((m) => m.type === 'sanglier_ardent' && m.baby);
  assert.equal(babies.length, 1, 'un marcassin');
  assert.equal(babies[0].target, null, 'le petit n\'attaque pas');

  const pack = makeManager(makeWorld(), {}, { rng: seeded(11) });
  const zs = [0, 1, 2].map((i) => pack.entities.spawnMob('groinard_zombifie', 6.5 + i, 1, 0.5 + i * 2));
  run(pack.entities, 3);
  assert.ok(zs.every((z) => z.target === null), 'neutres tant qu\'on ne les frappe pas');
  pack.entities.attack(zs[0], 1, new THREE.Vector3(1, 0, 0));
  run(pack.entities, 0.6);
  assert.ok(zs.every((z) => z.target === pack.player), 'toute la bande attaque');
});

test('apparition : la Fournaise n\'a que ses créatures, la surface jamais celles de la Fournaise', () => {
  // Tables.
  for (const [biome, t] of Object.entries(BIOME_SPAWNS)) {
    for (const [type] of [...t.passive, ...(t.water ?? []), ...(t.hostile ?? [])]) assert.ok(!SPECIES[type].nether, `${biome} : ${type}`);
  }
  assert.deepEqual(Object.keys(NETHER_SPAWNS).sort(), [...NETHER_BIOME_IDS].sort());
  for (const table of [...Object.values(NETHER_SPAWNS), ...Object.values(STRUCTURE_SPAWNS)]) {
    for (const [type] of table) assert.ok(SPECIES[type]?.nether, type);
  }
  const rng = seeded(14);
  for (let i = 0; i < 300; i++) {
    assert.ok(SPECIES[pickNetherType('biome_inconnu', null, rng)].nether);
    assert.ok(['flambeur', 'squelette_fletri', 'cube_magma'].includes(pickNetherType('desert_fournaise', ['citadelle'], rng)));
    assert.ok(!SPECIES[pickHostileType('plaines', 64, rng, false)].nether);
    const p = pickPassiveType('desert_fournaise', rng); // biome inconnu en surface : repli des animaux de ferme
    assert.ok(!p || !SPECIES[p].nether);
  }

  // Simulation : un monde de la Fournaise (sol de roche ardente, lac de lave au-delà de x = 30).
  const netherFloor = (x, y) => (y === 0 ? (x >= 30 ? LAVE : ROCHE_ARDENTE) : y === -1 ? PIERRE : AIR);
  for (const [biome, structures] of [['foret_carmin', null], ['desert_fournaise', null], ['deltas_basalte', null], ['vallee_ames', ['citadelle']]]) {
    const { entities } = makeManager(makeWorld({ floor: netherFloor, biome, structures }), { mode: 'creatif' }, { rng: seeded(20), spawning: true });
    entities.player.position.set(0.5, 1, 0.5);
    // Où chaque créature apparaît.
    const born = [];
    const spawnMob = entities.spawnMob.bind(entities);
    entities.spawnMob = (type, x, y, z, opts) => { born.push({ type, x, y, z }); return spawnMob(type, x, y, z, opts); };
    run(entities, 60);
    const types = new Set(entities.mobs.map((m) => m.type));
    assert.ok(entities.mobs.length > 0, `${biome} : des créatures apparaissent`);
    for (const t of types) assert.ok(SPECIES[t].nether, `${biome} : ${t} dans la Fournaise`);
    assert.ok(entities.hostileCount <= 28 + 4);
    for (const b of born) {
      const under = entities.world.getBlock(Math.floor(b.x), Math.floor(b.y - 0.05), Math.floor(b.z));
      if (b.type === 'arpenteur') assert.equal(under, LAVE, 'l\'arpenteur naît sur la lave');
      else if (!SPECIES[b.type].ghast && !SPECIES[b.type].hovers) assert.notEqual(under, LAVE, `${b.type} n'apparaît pas dans la lave`);
    }
    if (structures) assert.ok([...types].every((t) => ['flambeur', 'squelette_fletri', 'cube_magma', 'arpenteur'].includes(t)), [...types].join());
    if (biome === 'foret_carmin') assert.ok(types.has('groinard') || types.has('sanglier_ardent'), [...types].join());
    if (biome === 'desert_fournaise') assert.ok(types.has('groinard_zombifie'), [...types].join());
    if (biome === 'deltas_basalte') assert.ok(types.has('cube_magma'), [...types].join());
    assert.ok(entities.mobs.filter((m) => m.type === 'arpenteur').every((m) => m.position.x >= 29), 'arpenteurs sur la lave');
  }
  // Lumière de bloc forte : pas de groinard zombifié.
  const bright = makeManager(makeWorld({ light: { sky: () => 0, block: () => 14 } }), { mode: 'creatif' }, { rng: seeded(21), spawning: true });
  run(bright.entities, 30);
  assert.ok(bright.entities.mobs.every((m) => m.type === 'cube_magma' || m.type === 'flambeur'), 'lumière ≥ 12 : seuls les ignifugés sans limite');

  // Surface la nuit : jamais de créature de la Fournaise.
  const surface = makeManager(makeWorld({ floor: BLOC_HERBE, dimension: 'surface', biome: 'plaines' }), { mode: 'creatif' }, { rng: seeded(22), spawning: true });
  run(surface.entities, 60);
  assert.ok(surface.entities.mobs.length > 0);
  assert.ok(surface.entities.mobs.every((m) => !m.base.nether), surface.entities.mobs.map((m) => m.type).join());
});

test('coût de l\'IA : 40 créatures de la Fournaise en moins de 2 ms par tick', () => {
  const lava = (x, y) => (y === 0 ? (x > 12 ? LAVE : ROCHE_ARDENTE) : y === -1 ? PIERRE : AIR);
  const world = makeWorld({ floor: lava });
  for (let i = 0; i < 30; i++) world.set((i * 7) % 24 - 15, 1, (i * 13) % 30 - 15, ROCHE_ARDENTE);
  const { entities, player } = makeManager(world, {}, { rng: seeded(31) });
  for (let i = 0; i < 40; i++) {
    const t = NETHER_TYPES[i % NETHER_TYPES.length];
    const x = t === 'arpenteur' ? 14.5 + (i % 3) * 2 : (i % 8) * 3 - 14.5;
    entities.spawnMob(t, x, t === 'flambeur' || t === 'spectre' ? 3 : 1, Math.floor(i / 8) * 5 - 11.5);
  }
  run(entities, 2);
  let total = 0, n = 0;
  for (let i = 0; i < 200; i++) { total += entities.tick(); n++; if (i % 50 === 0) player.position.x += 1; }
  const avg = total / n;
  assert.ok(avg < 2, `IA : ${avg.toFixed(3)} ms par tick`);
  console.log(`# coût de l'IA (40 créatures de la Fournaise) : ${avg.toFixed(3)} ms/tick, ${entities.stats.paths} chemins`);
});
