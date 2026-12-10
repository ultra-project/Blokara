// Perle d'évasion, œil de Thémis, lyrette, cristal d'Élise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { placementFor, blockBroken } from '../src/world/behaviors.js';
import { modelBoxes, lyretteMask } from '../src/world/mesher.js';
import { LYRETTE_CONN } from '../src/world/stationModels.js';
import { RECIPES, smeltResult, LOOT_BLOCKS } from '../src/gameplay/crafting.js';
import { LOOT } from '../src/entity/loot.js';
import { BlockEntities } from '../src/gameplay/BlockEntities.js';
import {
  PASSAGE, PEARL, tickPassage, landingSpot, eyeTarget, fruitTeleport, growLyrette, lyretteHolds, ELISE_CRYSTALS, CRYSTAL,
} from '../src/gameplay/passage.js';
import { lyretteBush } from '../src/world/EliseGenerator.js';
import { orbGeometry } from '../src/render/passageFX.js';
import { events } from '../src/events.js';
import { mulberry32 } from '../src/world/noise.js';
import '../src/gameplay/index.js';

const FLOOR = 10;
function fakeWorld(dim = 'surface') {
  const m = new Map();
  return {
    dimension: { id: dim },
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? (y < FLOOR ? BLOCK.PIERRE : 0),
    setBlock: (x, y, z, n) => { m.set(`${x},${y},${z}`, n); return true; },
  };
}
function vec(x, y, z) { return { x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; } }; }
function fakePlayer(world, held, pos = [0.5, FLOOR, 0.5]) {
  const slots = [held];
  const p = {
    world, position: vec(...pos), velocity: vec(0, 0, 0), creative: false, mode: 'survie', selected: 0, hurt: 0,
    get eye() { return { x: this.position.x, y: this.position.y + 1.62, z: this.position.z }; },
    lookDir: { x: 1, y: 0, z: 0 },
    get selectedStack() { return slots[0]; },
    inventory: { removeFrom(i, n) { slots[i].count -= n; if (slots[i].count <= 0) slots[i] = null; }, get: (i) => slots[i] },
    damage(a) { this.hurt += a; return true; },
  };
  return p;
}
const run = (world, player, seconds, extra = {}) => { for (let t = 0; t < seconds; t += 1 / 30) tickPassage({ world, player, entities: extra.entities ?? { mobs: [] }, dt: 1 / 30, bes: extra.bes }); };

test('objets et blocs du lot 9 : obtention (prévenu en fuite, recette, cuisson, tige de lyrette)', () => {
  for (const k of ['perle_evasion', 'oeil_themis', 'fruit_lyrette', 'fruit_lyrette_eclate', 'plante_lyrette', 'fleur_lyrette', 'cristal_elise']) assert.ok(getItem(k), k);
  assert.ok(LOOT.prevenu_en_fuite.some((e) => e.id === 'perle_evasion'));
  assert.ok([...RECIPES.shaped, ...RECIPES.shapeless].some((r) => r.result.id === 'oeil_themis'));
  assert.ok([...RECIPES.shaped, ...RECIPES.shapeless].some((r) => r.result.id === 'cristal_elise'));
  assert.equal(smeltResult('fruit_lyrette'), 'fruit_lyrette_eclate');
  assert.ok(LOOT_BLOCKS.plante_lyrette.some((e) => e.id === 'fruit_lyrette'));
  assert.equal(getItem('fruit_lyrette').food.alwaysEdible, true);
});

test('perle d\'évasion : vole, touche un mur, transporte le joueur devant (5 dégâts)', () => {
  PASSAGE.flights.length = 0;
  const world = fakeWorld();
  for (let y = FLOOR; y < FLOOR + 6; y++) world.setBlock(12, y, 0, BLOCK.PIERRE);
  const p = fakePlayer(world, { id: 'perle_evasion', count: 2 });
  const got = [];
  const off = events.on('passage:teleport', (e) => got.push(e));
  assert.ok(useItem({ player: p, item: getItem('perle_evasion') }));
  assert.equal(p.selectedStack.count, 1);
  assert.ok(useItem({ player: p, item: getItem('perle_evasion') }));
  assert.equal(p.selectedStack.count, 1, 'recharge d\'une seconde');
  run(world, p, 2);
  off();
  assert.equal(got.length, 1);
  assert.ok(p.position.x > 8 && p.position.x < 12, `x = ${p.position.x}`);
  assert.equal(world.getBlock(Math.floor(p.position.x), p.position.y, 0), 0, 'pas dans le mur');
  assert.equal(p.hurt, PEARL.damage);
  assert.equal(PASSAGE.flights.length, 0);
});

test('place d\'arrivée : jamais dans un bloc, toujours sur un sol', () => {
  const world = fakeWorld();
  assert.deepEqual(landingSpot(world, 3.2, FLOOR, 4.7), { x: 3.5, y: FLOOR, z: 4.5 });
  world.setBlock(3, FLOOR, 4, BLOCK.PIERRE);
  assert.equal(landingSpot(world, 3.2, FLOOR, 4.7).y, FLOOR + 1);
});

test('œil de Thémis : vise la salle des épreuves (surface) ou la barre du tribunal (Élise), s\'élève, retombe ou se brise', () => {
  PASSAGE.flights.length = 0;
  const world = fakeWorld();
  world.generator = { structures: { find: (name) => (name === 'epreuves' ? [{ cx: 300, cz: 0 }, { cx: -900, cz: 40 }] : []) } };
  assert.deepEqual(eyeTarget(world, 0, 0), { x: 300, z: 0 });
  assert.deepEqual(eyeTarget(fakeWorld('elise'), 50, 50), { x: 0, z: -57 });
  assert.equal(eyeTarget(fakeWorld('fournaise'), 0, 0), null);
  const p = fakePlayer(world, { id: 'oeil_themis', count: 1 });
  const items = [];
  const seen = [];
  const offs = ['eye:hover', 'eye:drop', 'eye:shatter'].map((n) => events.on(n, () => seen.push(n)));
  useItem({ player: p, item: getItem('oeil_themis') });
  const f = PASSAGE.flights[0];
  assert.ok(f.tx > f.sx + 10, 'part vers l\'est');
  run(world, p, 4, { entities: { mobs: [], spawnItem: (x, y, z, s) => items.push(s) } });
  offs.forEach((o) => o());
  assert.equal(seen[0], 'eye:hover');
  assert.ok(seen.includes('eye:drop') || seen.includes('eye:shatter'));
  if (seen.includes('eye:drop')) assert.equal(items[0].id, 'oeil_themis');
});

test('fruit de lyrette : transporte au hasard à moins de 8 blocs, sur un sol', () => {
  const world = fakeWorld();
  const p = fakePlayer(world, null);
  for (let i = 0; i < 20; i++) {
    p.position.set(0.5, FLOOR, 0.5);
    const to = fruitTeleport(p, world, mulberry32(i));
    assert.ok(to);
    assert.ok(Math.hypot(to.x - 0.5, to.z - 0.5) <= 8 * Math.SQRT2 + 1);
    assert.equal(world.getBlock(Math.floor(to.x), to.y - 1, Math.floor(to.z)), BLOCK.PIERRE);
  }
  // Par l'événement « manger ».
  p.position.set(0.5, FLOOR, 0.5);
  events.emit('player:eat', { id: 'fruit_lyrette' });
  run(world, p, 0.05);
  assert.ok(p.position.x !== 0.5 || p.position.z !== 0.5);
});

test('lyrette : la fleur monte, se ramifie, puis se fane ; une tige sans appui tombe', () => {
  const world = fakeWorld();
  world.setBlock(0, FLOOR, 0, BLOCK.FLEUR_LYRETTE);
  const rng = mulberry32(7);
  const res = [];
  for (let i = 0; i < 200; i++) {
    // Fait pousser toutes les fleurs vivantes.
    const flowers = [];
    for (let x = -8; x <= 8; x++) for (let y = FLOOR; y < FLOOR + 14; y++) for (let z = -8; z <= 8; z++) {
      const d = BLOCK_DEFS[world.getBlock(x, y, z)];
      if (d?.key === 'fleur_lyrette' && d.state.age < 5) flowers.push([x, y, z]);
    }
    if (!flowers.length) break;
    for (const [x, y, z] of flowers) res.push(growLyrette(world, x, y, z, rng));
  }
  assert.ok(res.includes('monte'));
  assert.ok(res.includes('ramifie') || res.includes('fane'));
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].key, 'plante_lyrette');
  // Toutes les lyrettes tiennent.
  let stems = 0;
  for (let x = -8; x <= 8; x++) for (let y = FLOOR; y < FLOOR + 14; y++) for (let z = -8; z <= 8; z++) {
    if (BLOCK_DEFS[world.getBlock(x, y, z)]?.model === 'lyrette') { assert.ok(lyretteHolds(world, x, y, z), `${x},${y},${z}`); stems++; }
  }
  assert.ok(stems >= 3);
  // Sans le sol, la tige du pied ne tient plus.
  world.setBlock(0, FLOOR - 1, 0, 0);
  assert.equal(lyretteHolds(world, 0, FLOOR, 0), false);
});

test('lyrette dessinée : bras vers les voisines et le sol, fleur fanée à part', () => {
  const world = fakeWorld();
  world.setBlock(0, FLOOR, 0, BLOCK.PLANTE_LYRETTE);
  world.setBlock(1, FLOOR, 0, BLOCK.PLANTE_LYRETTE);
  world.setBlock(0, FLOOR + 1, 0, BLOCK.FLEUR_LYRETTE);
  const def = BLOCK_DEFS[BLOCK.PLANTE_LYRETTE];
  const m = lyretteMask(def, (dx, dy, dz) => world.getBlock(dx, FLOOR + dy, dz));
  assert.equal(m, LYRETTE_CONN.e | LYRETTE_CONN.up | LYRETTE_CONN.down);
  assert.equal(modelBoxes(def, m).length, 4);
  const dead = BLOCK_DEFS[withState(BLOCK.FLEUR_LYRETTE, { age: 5 })];
  assert.ok(modelBoxes(dead).every((b) => /D$/.test(b[6])));
});

test('massifs de lyrette d\'Élise : chaque case tient', () => {
  for (let i = 0; i < 30; i++) {
    const cells = lyretteBush((i + 0.5) / 31);
    const world = fakeWorld();
    for (const c of cells) world.setBlock(c.dx, FLOOR + c.dy, c.dz, c.flower === undefined ? BLOCK.PLANTE_LYRETTE : withState(BLOCK.FLEUR_LYRETTE, { age: c.flower }));
    for (const c of cells) assert.ok(lyretteHolds(world, c.dx, FLOOR + c.dy, c.dz), `massif ${i} : ${c.dx},${c.dy},${c.dz}`);
  }
});

test('cristal d\'Élise : seulement sur obsidienne, soigne le Grand Contentieux, explose quand on le casse', () => {
  const world = fakeWorld('elise');
  const num = BLOCK.CRISTAL_ELISE;
  assert.equal(placementFor({ world, x: 0, y: FLOOR, z: 0, num }), null);
  world.setBlock(0, FLOOR, 0, BLOCK.OBSIDIENNE);
  assert.ok(placementFor({ world, x: 0, y: FLOOR + 1, z: 0, num }));
  world.setBlock(0, FLOOR + 1, 0, num);
  const bes = new BlockEntities();
  bes.ensure(0, FLOOR + 1, 0, num);
  const boss = { position: { x: 10, y: FLOOR, z: 0 }, hp: 100, maxHp: 260, dead: false };
  run(world, null, 5, { bes, entities: { mobs: [boss], boss } });
  assert.ok(boss.hp >= 100 + 4 * CRYSTAL.healPerSecond, `pv ${boss.hp}`);
  const booms = [];
  const p = { entities: { explode: (x, y, z, power, o) => booms.push({ power, o }) } };
  blockBroken({ world, player: p, x: 0, y: FLOOR + 1, z: 0, num });
  assert.equal(booms[0].power, CRYSTAL.power);
  assert.equal(booms[0].o.breakBlocks, false, 'la ville d\'Élise ne s\'effondre pas');
  assert.equal(ELISE_CRYSTALS.length, 4);
});

test('perle et œil en voxels : couleurs aux sommets, l\'œil a son iris', () => {
  const a = orbGeometry(false), b = orbGeometry(true);
  assert.equal(a.attributes.position.count, b.attributes.position.count);
  assert.equal(a.attributes.color.count, a.attributes.position.count);
  const gold = (g) => { const c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) if (c[i] > 0.8 && c[i + 2] < 0.4) return true; return false; };
  assert.ok(!gold(a) && gold(b));
});
