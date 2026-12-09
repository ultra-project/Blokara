// Trident (lancer, plantage, loyauté, empalement, impulsion) et masse (coup écrasant, onde, souffle).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { Player } = await import('../src/player/Player.js');
const T = await import('../src/gameplay/trident.js');
const M = await import('../src/gameplay/masse.js');
const { getItem, maxDurability } = await import('../src/items/items.js');
const { repairMaterial } = await import('../src/gameplay/stations.js');
const { applicableEnchants, rollEnchants } = await import('../src/gameplay/enchanting.js');
const { findRecipe } = await import('../src/gameplay/crafting.js');
const { LOOT_TABLES } = await import('../src/world/structures/index.js');
const { LOOT: MOB_LOOT } = await import('../src/entity/loot.js');
const { events } = await import('../src/events.js');
await import('../src/gameplay/index.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
const en = (await import('../src/lang/en.json', { with: { type: 'json' } })).default;

// Un mur de pierre en x ≥ 20, du sol en y ≤ 63, de l'eau en z < -50.
const solid = (x, y, z) => y <= 63 || x >= 20;
function setup() {
  const world = {
    getBlock: (x, y, z) => (solid(x, y, z) ? 2 : 0),
    isSolidAt: solid,
    isChunkReadyAt: () => true,
  };
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.frozen = false;
  p.updateTarget = () => {};
  p.updateActions = () => {};
  p.setMode('survie');
  p.position.set(0, 64, 0);
  const manager = {
    player: p,
    mobs: [],
    reader: { get: (x, y, z) => (solid(x, y, z) ? 2 : 0), ready: () => true },
  };
  p.entities = manager;
  return { p, manager };
}
const tick = (manager, n) => { for (let i = 0; i < n; i++) for (const t of T.thrown) if (!t.removed) t.tick(manager); };
const mob = (x, y, z, base = {}) => ({
  alive: true, base, spec: { width: 0.6, height: 1.8 }, position: new THREE.Vector3(x, y, z),
  body: { velocity: new THREE.Vector3(), onGround: true }, hurts: [],
  hurt(d) { this.hurts.push(d); },
});

test('objets : trident, masse, cœur pesant, traductions, réparation', () => {
  assert.equal(getItem('trident').tool.damage, 9);
  assert.equal(getItem('masse').tool.damage, 6);
  assert.equal(maxDurability('trident'), 250);
  assert.equal(maxDurability('masse'), 500);
  assert.equal(repairMaterial('trident'), 'eclat_recifite');
  assert.equal(repairMaterial('masse'), 'tige_bourrasque');
  for (const k of ['trident', 'masse', 'coeur_pesant']) assert.ok(fr[`item.${k}`] && en[`item.${k}`], k);
});

test('obtention en survie : masse fabriquée, cœur pesant dans les donjons, trident lâché par les noyés', () => {
  assert.equal(findRecipe(['coeur_pesant', 'tige_bourrasque'], 1, 2)?.id, 'masse');
  assert.ok(LOOT_TABLES.donjon.entries.some((e) => e.item === 'coeur_pesant'));
  assert.ok(LOOT_TABLES.pyramide_crypte.entries.some((e) => e.item === 'coeur_pesant'));
  if (MOB_LOOT) assert.ok(MOB_LOOT.noye.some((d) => d.id === 'trident'));
});

test('enchantements : loyauté, empalement, impulsion sur le trident ; densité, souffle sur la masse ; pas loyauté + impulsion', () => {
  const t = applicableEnchants('trident');
  for (const e of ['loyaute', 'empalement', 'impulsion', 'solidite']) assert.ok(t.includes(e), e);
  const m = applicableEnchants('masse');
  for (const e of ['densite', 'souffle', 'solidite']) assert.ok(m.includes(e), e);
  for (let i = 0; i < 300; i++) {
    const r = rollEnchants('trident', 30, Math.random);
    assert.ok(!(r.loyaute && r.impulsion));
  }
});

test('empalement : bonus contre les créatures marines seulement', () => {
  const s = { id: 'trident', count: 1, ench: { empalement: 2 } };
  assert.equal(T.tridentDamage(s, { base: { swims: true } }), T.THROW_DAMAGE + 5);
  assert.equal(T.tridentDamage(s, { base: {} }), T.THROW_DAMAGE);
});

test('lancer : il faut lever au moins une demi-seconde ; le trident part et quitte la main', () => {
  T.thrown.length = 0;
  const { p } = setup();
  p.inventory.set(p.selected, { id: 'trident', count: 1 });
  p.pitch = 0; p.yaw = -Math.PI / 2; // regarde vers +X
  p.drawing = 1e-4; p.mouse = { right: true };
  T.updateTrident(p, 0.2);
  p.mouse.right = false;
  T.updateTrident(p, 0.016);
  assert.equal(T.thrown.length, 0, 'trop court');
  assert.ok(p.inventory.get(p.selected));
  p.drawing = 1e-4; p.mouse.right = true;
  T.updateTrident(p, 0.6);
  p.mouse.right = false;
  T.updateTrident(p, 0.016);
  assert.equal(T.thrown.length, 1);
  assert.equal(p.inventory.get(p.selected), null);
  assert.ok(T.thrown[0].velocity.x > 40);
});

test('il se plante dans le mur, puis on le ramasse ; sans loyauté il ne revient pas seul', () => {
  T.thrown.length = 0;
  const { p, manager } = setup();
  p.inventory.set(p.selected, { id: 'trident', count: 1 });
  p.pitch = 0; p.yaw = -Math.PI / 2;
  const t = T.throwTrident(p, manager);
  tick(manager, 20);
  assert.equal(t.state, 'stuck');
  assert.ok(t.position.x < 20.5 && t.position.x > 19);
  tick(manager, 40);
  assert.equal(t.state, 'stuck');
  p.position.set(t.position.x - 0.5, t.position.y - 1, t.position.z);
  tick(manager, 1);
  assert.ok(t.removed);
  assert.equal(p.inventory.get(p.selected)?.id, 'trident');
});

test('loyauté : planté, il s\'arrache et revient dans la case d\'où il est parti', () => {
  T.thrown.length = 0;
  const { p, manager } = setup();
  p.inventory.set(p.selected, { id: 'trident', count: 1, ench: { loyaute: 3 } });
  p.pitch = 0; p.yaw = -Math.PI / 2;
  const seen = [];
  const off = ['trident:stuck', 'trident:return', 'trident:catch'].map((n) => events.on(n, () => seen.push(n)));
  const t = T.throwTrident(p, manager);
  tick(manager, 200);
  off.forEach((f) => f());
  assert.ok(t.removed);
  assert.deepEqual(seen, ['trident:stuck', 'trident:return', 'trident:catch']);
  assert.equal(p.inventory.get(p.selected)?.ench?.loyaute, 3);
});

test('touché : la créature prend les dégâts et le trident retombe', () => {
  T.thrown.length = 0;
  const { p, manager } = setup();
  const target = mob(8, 64, 0, { swims: true });
  manager.mobs.push(target);
  p.inventory.set(p.selected, { id: 'trident', count: 1, ench: { empalement: 1 } });
  p.pitch = 0; p.yaw = -Math.PI / 2;
  const t = T.throwTrident(p, manager);
  target.position.y = t.position.y - 0.9; // à hauteur du jet
  tick(manager, 10);
  assert.deepEqual(target.hurts, [T.THROW_DAMAGE + 2.5]);
  assert.equal(t.state, 'dropped');
});

test('impulsion : à sec rien ne se passe ; dans l\'eau le porteur file vers où il regarde', () => {
  T.thrown.length = 0;
  const { p } = setup();
  p.inventory.set(p.selected, { id: 'trident', count: 1, ench: { impulsion: 2 } });
  p.pitch = 0; p.yaw = -Math.PI / 2;
  p.inLiquid = false;
  assert.equal(T.canRiptide(p), false);
  p.inLiquid = true;
  p.drawing = 1e-4; p.mouse = { right: true };
  T.updateTrident(p, 0.6);
  p.mouse.right = false;
  T.updateTrident(p, 0.016);
  assert.equal(T.thrown.length, 0, 'il ne part pas');
  assert.ok(p.riptide > 0);
  assert.ok(Math.abs(p.velocity.x - T.riptideSpeed(2)) < 0.01);
});

test('coup écrasant : bonus selon la chute, densité', () => {
  assert.equal(M.smashBonus(1), 0);
  assert.equal(M.smashBonus(3), 12);
  assert.equal(M.smashBonus(8), 22);
  assert.equal(M.smashBonus(10), 24);
  assert.equal(M.smashBonus(4, 2), 14 + 4);
  assert.equal(M.windBurstHeight(0), 0);
  assert.equal(M.windBurstHeight(3), 13);
});

test('masse : en chute, le coup ajoute les dégâts, annule la chute, projette les voisins, Souffle relance', () => {
  const { p } = setup();
  p.inventory.set(p.selected, { id: 'masse', count: 1, ench: { souffle: 1 } });
  p.onGround = false; p.flying = false; p.inLiquid = false;
  p.fallDistance = 5;
  p.velocity.set(0, -15, 0);
  assert.ok(M.isSmash(p));
  const target = mob(0, 63, 1), near = mob(2, 63, 1), far = mob(9, 63, 1);
  let seen = null;
  const off = events.on('masse:smash', (e) => { seen = e; });
  const bonus = M.smash(p, target, [target, near, far]);
  off();
  assert.equal(bonus, M.smashBonus(5));
  assert.equal(p.fallDistance, 0);
  assert.ok(p.velocity.y > 0, 'Souffle relance');
  assert.ok(near.body.velocity.x > 0 && near.body.velocity.y > 0);
  assert.equal(far.body.velocity.length(), 0);
  assert.equal(target.body.velocity.length(), 0);
  assert.equal(seen?.fall, 5);
  p.onGround = true;
  assert.ok(!M.isSmash(p), 'au sol : coup normal');
});

test('canalisation : sous l\'orage, la créature touchée prend la foudre ; sous la pluie, l\'impulsion marche à sec', async () => {
  const { weatherRef } = await import('../src/gameplay/weather.js');
  T.thrown.length = 0;
  const { p, manager } = setup();
  p.world.getSkyLight = () => 15;
  manager.world = p.world;
  weatherRef.current = { raining: true, thunder: 1 };
  try {
    const target = mob(8, 64, 0);
    manager.mobs.push(target);
    p.inventory.set(p.selected, { id: 'trident', count: 1, ench: { canalisation: 1 } });
    p.pitch = 0; p.yaw = -Math.PI / 2;
    let struck = null;
    const off = events.on('trident:channel', (e) => { struck = e; });
    const t = T.throwTrident(p, manager);
    target.position.y = t.position.y - 0.9;
    tick(manager, 10);
    off();
    assert.deepEqual(target.hurts, [T.THROW_DAMAGE + T.CHANNEL_DAMAGE]);
    assert.ok(struck);
    p.inLiquid = false;
    assert.ok(T.canRiptide(p), 'sous la pluie');
    weatherRef.current = { raining: true, thunder: 0 };
    assert.ok(!T.canChannel({ ench: { canalisation: 1 } }, p.world, 0, 70, 0), 'pas d\'orage');
  } finally {
    weatherRef.current = null;
  }
});
