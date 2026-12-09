// Lot 6c : pillards (pourfendeur, conjureur, tourmentin, saccageur), veilleurs des abysses et nautiles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { SPECIES } from '../src/entity/species.js';
import { buildModel, disposeModel, animateModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { BLOCK } from '../src/world/blocks.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { eggKey } from '../src/items/spawnEggs.js';
import { events } from '../src/events.js';
import { LOOT } from '../src/entity/loot.js';
import { canSaddle } from '../src/entity/harness.js';
import { BIOME_SPAWNS } from '../src/entity/spawning.js';
import { tickIllageois, pendingFangs, clearFangs, FANG_DAMAGE, ROAR_TICKS, trample, CURSE_INTERVAL } from '../src/gameplay/illageois.js';
import { LaserGoal, LASER_CHARGE } from '../src/entity/ai-illageois.js';
import { EFFECT_INFO } from '../src/gameplay/potions.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const LOT6C = ['pourfendeur', 'conjureur', 'tourmentin', 'saccageur', 'veilleur', 'grand_veilleur', 'nautile', 'nautile_zombie'];

function makeManager(getBlock = (x, y) => (y === 0 ? BLOCK.PIERRE : 0)) {
  const world = { getBlock, setBlock: () => true, isChunkReadyAt: () => true };
  const inventory = new Inventory();
  const hits = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), velocity: new THREE.Vector3(), mode: 'survie', dead: false, creative: false, yaw: 0, inventory, selected: 0,
    isAction: () => false, damage: (amount, o) => { hits.push({ amount, ...o }); return true; }, useDurability() {},
    get selectedStack() { return inventory.get(0); }, get heldItem() { return getItem(inventory.get(0)?.id); },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  player.entities = entities;
  return { entities, player, inventory, hits };
}

const parts = (type) => {
  const m = buildModel(type);
  animateModel(m, { walk: 1, amount: 1, headYaw: 0, headPitch: 0, time: 1, cast: 1, roar: 1, charge: 0.5 });
  const n = Object.keys(m.parts).length;
  disposeModel(m);
  return n;
};

test('lot 6c : modèles, œufs, noms, butin et lieux d\'apparition', () => {
  for (const t of LOT6C) {
    assert.ok(SPECIES[t], t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(getItem(eggKey(t)), t);
    assert.ok(Array.isArray(LOOT[t]), t);
    assert.ok(parts(t) >= 9, t);
  }
  assert.ok(getItem('coquille_nautile') && fr['item.coquille_nautile'] && en['item.coquille_nautile']);
  assert.ok(LOOT.conjureur.some((d) => d.id === 'talisman_survie' && !d.chance), 'le conjureur lâche toujours un talisman');
  assert.ok(LOOT.saccageur.some((d) => d.id === 'selle'));
  const where = (t) => Object.entries(BIOME_SPAWNS).filter(([, b]) => [...(b.hostile ?? []), ...(b.water ?? []), ...(b.passive ?? [])].some(([k]) => k === t)).map(([k]) => k);
  for (const t of LOT6C.filter((t) => t !== 'tourmentin')) assert.ok(where(t).length > 0, `${t} apparaît quelque part`);
  assert.ok(where('conjureur').includes('foret_sombre'));
  assert.ok(where('grand_veilleur').includes('ocean_profond'));
  assert.ok(EFFECT_INFO.fatigue);
});

test('crocs du conjureur : ils sortent du sol, mordent le joueur et épargnent les pillards', () => {
  const { entities, player, hits } = makeManager();
  clearFangs();
  const c = entities.spawnMob('conjureur', 6.5, 1, 0.5);
  const p = entities.spawnMob('pourfendeur', 2.5, 1, 0.5);
  const cow = entities.spawnMob('vache', 4.5, 1, 0.5);
  const hpP = p.hp, hpCow = cow.hp;
  const fx = { rise: 0, snap: 0 };
  const off = [events.on('fang:rise', () => fx.rise++), events.on('fang:snap', () => fx.snap++)];
  events.emit('conjure:fangs', { caster: c, y: 1, yaw: 0, points: [0.5, 2.5, 4.5].map((x, i) => ({ x, z: 0.5, delay: i })) });
  assert.equal(pendingFangs().length, 3);
  for (let i = 0; i < 20; i++) tickIllageois(entities);
  off.forEach((f) => f());
  assert.equal(fx.rise, 3);
  assert.equal(fx.snap, 3);
  assert.equal(pendingFangs().length, 0);
  assert.equal(hits[0]?.amount, FANG_DAMAGE);
  assert.equal(p.hp, hpP, 'le pourfendeur n\'est pas mordu');
  assert.ok(cow.hp < hpCow, 'la vache, si');
  void player;
});

test('invocation : trois tourmentins liés au conjureur, qui s\'épuisent avec le temps', () => {
  const { entities } = makeManager();
  const c = entities.spawnMob('conjureur', 2.5, 1, 0.5);
  const seen = [];
  const off = events.on('vex:summoned', (e) => seen.push(e.mob));
  events.emit('conjure:summon', { caster: c, x: 2.5, y: 1, z: 0.5 });
  off();
  assert.equal(seen.length, 3);
  for (const v of seen) { assert.equal(v.type, 'tourmentin'); assert.equal(v.owner, c); assert.ok(v.flying || SPECIES.tourmentin.flies); }
  const v = seen[0];
  v.lifeLeft = 1;
  const hp = v.hp;
  for (let i = 0; i < 41; i++) { v.age++; tickIllageois(entities); }
  assert.ok(v.hp < hp, 'le tourmentin s\'épuise');
});

test('saccageur : son rugissement repousse et blesse le joueur, il piétine les feuillages', () => {
  const { entities, player, hits } = makeManager();
  const s = entities.spawnMob('saccageur', 3.5, 1, 0.5);
  s.target = player;
  s.roarTicks = ROAR_TICKS;
  const waves = [];
  const off = events.on('mob:roar', (e) => waves.push(e));
  for (let i = 0; i < ROAR_TICKS; i++) tickIllageois(entities);
  off();
  assert.equal(waves.length, 1);
  assert.equal(hits.length, 1);
  assert.ok(player.velocity.y > 0 && player.velocity.x < 0, 'projeté en arrière et en l\'air');
  // Piétinement : une feuille devant lui disparaît.
  const leaves = Object.entries(BLOCK).find(([k]) => k.startsWith('FEUILLES'))?.[1];
  assert.ok(leaves);
  const set = [];
  entities.world.getBlock = (x, y, z) => (y === 1 && z === 1 ? leaves : y === 0 ? BLOCK.PIERRE : 0);
  entities.world.setBlock = (x, y, z, id) => { set.push([x, y, z, id]); return true; };
  s.yaw = 0;
  assert.ok(trample(entities, s) > 0);
  assert.ok(set.every(([, , , id]) => id === BLOCK.AIR));
});

test('veilleur : il charge son rayon 3 s sur un nageur, puis le frappe', () => {
  const WATER = BLOCK.EAU;
  const { entities, player, hits } = makeManager((x, y) => (y <= 0 ? BLOCK.PIERRE : y < 10 ? WATER : 0));
  player.inWater = true;
  player.position.set(0.5, 3, 0.5);
  const v = entities.spawnMob('veilleur', 6.5, 3, 0.5);
  entities.lineOfSight = () => true;
  const g = new LaserGoal(v);
  const charges = [];
  const off = events.on('laser:charge', (e) => charges.push(e.t));
  for (let i = 0; i < LASER_CHARGE - 1; i++) { v.age++; g.tick(); }
  assert.equal(hits.length, 0, 'pas encore');
  assert.ok(v.chargeTicks === LASER_CHARGE - 1);
  v.age++; g.tick();
  off();
  assert.equal(hits[0]?.amount, SPECIES.veilleur.laser);
  assert.ok(charges.length > 20 && charges.at(-1) > 0.9);
  // Hors de l'eau, rien.
  player.inWater = false; v.body.inWater = false;
  g.tick();
  assert.equal(v.chargeTicks, 0);
});

test('grand veilleur : sa malédiction ralentit le minage du joueur proche', () => {
  const { entities, player } = makeManager();
  const fx = [];
  player.vitals = { addEffect: (t, s) => fx.push([t, s]) };
  const g = entities.spawnMob('grand_veilleur', 10.5, 1, 0.5);
  g.curseTicks = 1;
  const seen = [];
  const off = events.on('veilleur:curse', (e) => seen.push(e));
  tickIllageois(entities);
  off();
  assert.equal(fx[0]?.[0], 'fatigue');
  assert.equal(seen.length, 1);
  assert.equal(g.curseTicks, CURSE_INTERVAL);
});

test('nautile : apprivoisé avec du poisson, sellé, il donne de l\'air à son cavalier', () => {
  const { entities, player, inventory } = makeManager();
  const n = entities.spawnMob('nautile', 2.5, 1, 0.5);
  assert.ok(!canSaddle(n), 'pas de selle avant de lui faire confiance');
  inventory.set(0, { id: 'morue_crue', count: 64 });
  const rng = entities.rng;
  entities.rng = () => 0;
  assert.ok(entities.interact(n, player));
  entities.rng = rng;
  assert.ok(n.trusting);
  assert.ok(canSaddle(n));
  const fx = [];
  const rider = { vitals: { addEffect: (t) => fx.push(t) } };
  n.rider = rider;
  n.age = 20;
  tickIllageois(entities);
  assert.deepEqual(fx, ['respiration']);
  // Le nautile zombie se gagne avec de la chair putréfiée.
  assert.deepEqual(SPECIES.nautile_zombie.trusts, ['chair_putrefiee']);
});
