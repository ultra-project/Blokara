// Lot 6d : guetteur des abîmes, bourrasque, souche errante, mite d'ombre, clapet.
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
import { pickHostileType } from '../src/entity/spawning.js';
import { tickProfondeurs, vibrate, shoot, pendingShots, clearShots, heartTick, ANGER_ATTACK, BULLET_TICKS } from '../src/gameplay/profondeurs.js';
import { GuetteurGoal, StumpGoal, SONIC_CHARGE, isWatched } from '../src/entity/ai-profondeurs.js';
import { useItem } from '../src/gameplay/itemUse.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const LOT6D = ['guetteur', 'bourrasque', 'souche_errante', 'mite_ombre', 'clapet'];

function makeManager() {
  const world = { getBlock: (x, y) => (y <= 0 ? BLOCK.PIERRE : 0), setBlock: () => true, isChunkReadyAt: () => true };
  const inventory = new Inventory();
  const hits = [];
  const effects = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), velocity: new THREE.Vector3(), mode: 'survie', dead: false, creative: false, yaw: 0, pitch: 0,
    inventory, selected: 0, sneaking: false, onGround: true,
    vitals: { addEffect: (t, s) => effects.push([t, s]), hasEffect: () => false },
    isAction: () => false, damage: (amount, o) => { hits.push({ amount, ...o }); return true; }, useDurability() {},
    get selectedStack() { return inventory.get(0); }, get heldItem() { return getItem(inventory.get(0)?.id); },
  };
  const cycle = { daylight: 1 };
  const entities = new EntityManager({ scene: null, world, player, cycle });
  entities.spawning = false;
  player.entities = entities;
  clearShots();
  return { entities, player, inventory, hits, effects, cycle };
}

test('lot 6d : modèles, œufs, noms, butin, objets', () => {
  for (const t of LOT6D) {
    assert.ok(SPECIES[t], t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(getItem(eggKey(t)), t);
    assert.ok(Array.isArray(LOOT[t]), t);
    const m = buildModel(t);
    animateModel(m, { walk: 1, amount: 1, headYaw: 0, headPitch: 0, time: 1, charge: 0.5, open: 1, sniff: 1, anger: 1 });
    assert.ok(Object.keys(m.parts).length >= 3, t);
    disposeModel(m);
  }
  for (const k of ['tige_bourrasque', 'charge_vent', 'coquille_clapet']) assert.ok(getItem(k) && fr[`item.${k}`] && en[`item.${k}`], k);
  assert.ok(LOOT.bourrasque.some((d) => d.id === 'tige_bourrasque'));
  // Le guetteur n'apparaît que tout au fond, et rarement.
  let n = 0;
  for (let i = 0; i < 4000; i++) if (pickHostileType('plaines', -40, Math.random, true) === 'guetteur') n++;
  assert.ok(n > 10 && n < 150, `guetteur : ${n}`);
  for (let i = 0; i < 2000; i++) assert.notEqual(pickHostileType('plaines', 20, Math.random, true), 'guetteur');
});

test('guetteur : aveugle, il ne s\'en prend au joueur qu\'après assez de vibrations, puis lance son onde', () => {
  const { entities, player, hits } = makeManager();
  const g = entities.spawnMob('guetteur', 8.5, 1, 0.5);
  g.updateTarget();
  assert.equal(g.target, null, 'il ne voit pas le joueur');
  const sensed = [];
  const off = events.on('guetteur:sense', (e) => sensed.push(e));
  vibrate(entities, 0.5, 1, 0.5, 35, player);
  vibrate(entities, 0.5, 1, 0.5, 35, player);
  assert.equal(g.target, null);
  vibrate(entities, 0.5, 1, 0.5, 35, player);
  off();
  assert.equal(sensed.length, 3);
  assert.ok(g.anger >= ANGER_ATTACK);
  assert.equal(g.target, player);
  // Loin de sa cible : il charge son onde puis frappe à travers tout.
  player.position.set(-6, 1, 0.5);
  const goal = new GuetteurGoal(g);
  goal.sonic = 0;
  goal.tick();
  assert.equal(g.chargeTicks, SONIC_CHARGE);
  const boom = [];
  const off2 = events.on('sonic:boom', (e) => boom.push(e));
  for (let i = 0; i < SONIC_CHARGE; i++) goal.tick();
  off2();
  assert.equal(boom.length, 1);
  assert.equal(hits[0]?.amount, SPECIES.guetteur.sonic);
  // Un joueur qui marche baissé ne fait pas de bruit.
  const { entities: e2, player: p2 } = makeManager();
  const g2 = e2.spawnMob('guetteur', 4.5, 1, 0.5);
  p2.sneaking = true; p2.velocity.set(3, 0, 0);
  for (let i = 0; i < 40; i++) tickProfondeurs(e2);
  assert.equal(g2.anger, 0);
  p2.sneaking = false;
  for (let i = 0; i < 40; i++) tickProfondeurs(e2);
  assert.ok(g2.anger > 0);
});

test('charge de vent : elle éclate contre le sol et projette le joueur en l\'air ; la tige en donne quatre', () => {
  const { entities, player, inventory } = makeManager();
  const bursts = [];
  const off = events.on('wind:burst', (e) => bursts.push(e));
  shoot('vent', 0.5, 1.5, 0.5, { x: 0, y: -1, z: 0 }, null);
  for (let i = 0; i < 5; i++) tickProfondeurs(entities);
  off();
  assert.equal(bursts.length, 1);
  assert.ok(player.velocity.y > 6, `vy ${player.velocity.y}`);
  assert.equal(pendingShots().length, 0);
  // Lancée à la main.
  inventory.set(0, { id: 'charge_vent', count: 2 });
  player.lookDir = { x: 0, y: 0, z: -1 };
  player.eye = { x: 0.5, y: 2.6, z: 0.5 };
  assert.ok(useItem({ player, item: getItem('charge_vent') }));
  assert.equal(pendingShots().length, 1);
  assert.equal(inventory.count('charge_vent'), 1);
});

test('souche errante : figée sous le regard, invulnérable, elle tombe en miettes quand on casse son cœur', () => {
  const { entities, player, cycle } = makeManager();
  cycle.daylight = 0.1;
  const s = heartTick(entities, 3, 2, 3, () => 0.5);
  assert.ok(s, 'une souche naît la nuit');
  assert.deepEqual(s.heart, { x: 3, y: 2, z: 3 });
  assert.equal(heartTick(entities, 3, 2, 3, () => 0.5), null, 'une seule par cœur');
  // Coups : rien.
  const hp = s.hp;
  assert.equal(s.hurt(20, { x: 1, z: 0 }, { attacker: player }), false);
  assert.equal(s.hp, hp);
  // Regard : le joueur la fixe (elle est devant lui, -z), elle se fige.
  entities.lineOfSight = () => true;
  s.position.set(0.5, 1, -4);
  player.yaw = 0; player.pitch = 0;
  assert.ok(isWatched(s, player));
  s.target = player;
  const g = new StumpGoal(s);
  g.tick();
  assert.equal(s.frozen, true);
  player.yaw = Math.PI;
  g.tick();
  assert.equal(s.frozen, false);
  // Le cœur cassé : miettes.
  const out = [];
  const off = events.on('souche:crumble', (e) => out.push(e));
  events.emit('block:break', { x: 3, y: 2, z: 3, num: BLOCK.COEUR_SYLVESTRE, by: 'player' });
  off();
  assert.equal(out.length, 1);
  assert.ok(s.removed);
});

test('clapet : fermé il encaisse, ses projectiles suivent leur cible et font léviter', () => {
  const { entities, player, effects } = makeManager();
  const c = entities.spawnMob('clapet', 6.5, 1, 0.5);
  c.open = 0;
  c.hurt(10, null, {});
  assert.equal(c.hp, c.maxHp - 2, 'fermé : 80 % des dégâts absorbés');
  events.emit('clapet:shoot', { owner: c, target: player, x: 6.5, y: 1.8, z: 0.5 });
  assert.equal(pendingShots().length, 1);
  for (let i = 0; i < BULLET_TICKS && pendingShots().length; i++) tickProfondeurs(entities);
  assert.equal(pendingShots().length, 0);
  assert.deepEqual(effects.find((e) => e[0] === 'levitation')?.[0], 'levitation');
});

test('mite d\'ombre : le rôdeur en laisse parfois une en se déplaçant', () => {
  const { entities } = makeManager();
  tickProfondeurs(entities);
  const r = entities.spawnMob('rodeur', 2.5, 1, 0.5);
  const rng = entities.rng;
  entities.rng = () => 0;
  events.emit('mob:teleport', { mob: r, type: 'rodeur', from: { x: 2.5, y: 1, z: 0.5 }, x: 9.5, y: 1, z: 0.5 });
  entities.rng = rng;
  assert.ok(entities.mobs.some((m) => m.type === 'mite_ombre'));
});
