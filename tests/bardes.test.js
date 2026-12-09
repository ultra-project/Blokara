// Bardes du cheval, cuirasse du loup, brossage du tatou.
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { EntityManager } = await import('../src/entity/EntityManager.js');
const B = await import('../src/gameplay/bardes.js');
const { getItem, maxDurability } = await import('../src/items/items.js');
const { repairMaterial } = await import('../src/gameplay/stations.js');
const { findRecipe } = await import('../src/gameplay/crafting.js');
const { LOOT_TABLES } = await import('../src/world/structures/index.js');
const { events } = await import('../src/events.js');
const { settle } = await import('../src/entity/mobArmorModel.js');
await import('../src/gameplay/index.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
const en = (await import('../src/lang/en.json', { with: { type: 'json' } })).default;

function setup() {
  const world = { getBlock: (x, y) => (y < 64 ? 2 : 0), isSolidAt: (x, y) => y < 64, isChunkReadyAt: () => true };
  const em = new EntityManager({ world, rng: Math.random });
  em.spawning = false;
  const inv = new Map();
  const player = {
    position: { x: 0, y: 64, z: 0 }, mode: 'survie', creative: false, selected: 0, sneaking: false,
    inventory: {
      get: (i) => inv.get(i) ?? null, set: (i, s) => inv.set(i, s), removeFrom: (i, n) => { const s = inv.get(i); s.count -= n; if (s.count <= 0) inv.delete(i); },
      add: (id, count, damage = 0) => { for (let i = 1; i < 36; i++) if (!inv.get(i)) { inv.set(i, { id, count, ...(damage ? { damage } : {}) }); return 0; } return count; },
    },
    get selectedStack() { return inv.get(this.selected) ?? null; },
    get heldItem() { const s = inv.get(this.selected); return s ? getItem(s.id) : null; },
    useDurability() {},
  };
  em.player = player;
  const items = [];
  em.spawnItem = (x, y, z, stack) => { items.push(stack); return {}; };
  return { em, player, inv, items };
}

test('objets : quatre bardes, cuirasse de loup, traductions, réparation', () => {
  for (const [k, a] of [['barde_cuir', 3], ['barde_fer', 5], ['barde_or', 7], ['barde_diamant', 11]]) {
    assert.equal(B.bardeArmor(k), a, k);
    assert.ok(fr[`item.${k}`] && en[`item.${k}`]);
  }
  assert.equal(maxDurability('armure_loup'), 64);
  assert.equal(repairMaterial('armure_loup'), 'ecaille_tatou');
  assert.ok(fr['item.armure_loup']);
});

test('obtention en survie : barde de cuir et cuirasse fabriquées, bardes de métal dans les coffres', () => {
  assert.equal(findRecipe(['cuir', null, 'cuir', 'cuir', 'cuir', 'cuir', 'cuir', null, 'cuir'], 3, 3)?.id, 'barde_cuir');
  const E = 'ecaille_tatou';
  assert.equal(findRecipe([E, null, null, E, E, E, E, null, E], 3, 3)?.id, 'armure_loup');
  const all = Object.values(LOOT_TABLES).flatMap((t) => t.entries.map((e) => e.item));
  for (const k of ['barde_fer', 'barde_or', 'barde_diamant']) assert.ok(all.includes(k), k);
});

test('cheval : la barde se pose, se remplace (l\'ancienne revient) et s\'ôte aux cisailles', () => {
  const { em, player, inv, items } = setup();
  const horse = em.spawnMob('cheval', 2, 64, 0, {});
  inv.set(0, { id: 'barde_fer', count: 1 });
  assert.ok(em.interact(horse, player));
  assert.equal(horse.barding, 'barde_fer');
  assert.equal(inv.get(0) ?? null, null);
  inv.set(0, { id: 'barde_diamant', count: 1 });
  assert.ok(em.interact(horse, player));
  assert.equal(horse.barding, 'barde_diamant');
  assert.ok([...inv.values()].some((s) => s.id === 'barde_fer'), 'la barde de fer revient');
  inv.set(0, { id: 'cisailles', count: 1 });
  assert.ok(em.interact(horse, player));
  assert.equal(horse.barding, null);
  assert.ok(items.some((s) => s.id === 'barde_diamant'));
});

test('cheval : la barde retire 4 % des dégâts par point', () => {
  const { em } = setup();
  const horse = em.spawnMob('cheval', 2, 64, 0, {});
  horse.barding = 'barde_diamant';
  const hp = horse.hp;
  horse.hurt(10, null, {});
  assert.ok(Math.abs(hp - horse.hp - 10 * (1 - 0.44)) < 1e-9);
});

test('loup : la cuirasse va sur un loup apprivoisé seulement, encaisse tout, s\'use et éclate', () => {
  const { em, player, inv } = setup();
  const wild = em.spawnMob('loup', 2, 64, 0, {});
  inv.set(0, { id: 'armure_loup', count: 1 });
  assert.ok(!em.interact(wild, player) || !wild.wolfArmor, 'pas sur un loup sauvage');
  const dog = em.spawnMob('loup', 3, 64, 0, { tamed: true });
  inv.set(0, { id: 'armure_loup', count: 1, damage: 10 });
  assert.ok(em.interact(dog, player));
  assert.deepEqual(dog.wolfArmor, { damage: 10 });
  const hp = dog.hp;
  dog.hurt(6, null, {});
  assert.equal(dog.hp, hp, 'la cuirasse encaisse');
  assert.equal(dog.wolfArmor.damage, 16);
  // Réparation à l'écaille.
  inv.set(0, { id: 'ecaille_tatou', count: 3 });
  assert.ok(em.interact(dog, player));
  assert.equal(dog.wolfArmor.damage, 0);
  let broke = false;
  const off = events.on('loup:armorbreak', () => { broke = true; });
  dog.wolfArmor.damage = 60;
  dog.hurtTime = 0;
  dog.hurt(5, null, {});
  off();
  assert.ok(broke);
  assert.equal(dog.wolfArmor, null);
  assert.equal(dog.hp, hp);
});

test('sauvegarde : barde et cuirasse (avec son usure) reviennent', () => {
  const { em } = setup();
  const horse = em.spawnMob('cheval', 2, 64, 0, {});
  horse.barding = 'barde_or';
  const dog = em.spawnMob('loup', 3, 64, 0, { tamed: true });
  dog.wolfArmor = { damage: 22 };
  const data = em.serialize?.() ?? null;
  const saved = [horse.serialize(), dog.serialize()];
  assert.equal(saved[0].ba, 'barde_or');
  assert.equal(saved[1].wa, 22);
  if (data && em.restore) {
    const { em: em2 } = setup();
    em2.restore(data);
    const h = em2.mobs.find((m) => m.type === 'cheval'), d = em2.mobs.find((m) => m.type === 'loup');
    assert.equal(h.barding, 'barde_or');
    assert.deepEqual(d.wolfArmor, { damage: 22 });
  }
});

test('tatou : brossé au pinceau, il lâche une écaille, puis il faut attendre', () => {
  const { em, player, inv, items } = setup();
  const t = em.spawnMob('tatou', 2, 64, 0, { baby: false });
  inv.set(0, { id: 'pinceau', count: 1 });
  assert.ok(em.interact(t, player));
  assert.equal(items.filter((s) => s.id === 'ecaille_tatou').length, 1);
  assert.ok(em.interact(t, player));
  assert.equal(items.filter((s) => s.id === 'ecaille_tatou').length, 1, 'pas deux de suite');
  em.tickCount += B.BRUSH_COOLDOWN;
  em.interact(t, player);
  assert.equal(items.filter((s) => s.id === 'ecaille_tatou').length, 2);
});

test('mise en place : la pièce tombe, trop grande, puis se pose à sa taille', () => {
  assert.equal(settle(0).visible, false);
  const mid = settle(0.15);
  assert.ok(mid.drop > 0.2 && mid.scale > 1.1);
  assert.deepEqual(settle(1), { drop: 0, scale: 1, visible: true });
});
