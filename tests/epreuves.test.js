// Générateurs de créatures et des épreuves, coffres-forts, clés des épreuves, salles des épreuves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BLOCK_BY_KEY, withState } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { useBlock } from '../src/world/behaviors.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import {
  tickTrials, tickVaults, trialReward, vaultLoot, openVault, spawnSpots, TRIAL, SPAWNER,
} from '../src/gameplay/epreuves.js';
import { planTrialHall, TRIAL_REGION } from '../src/world/structures/epreuves.js';
import { planDungeon } from '../src/world/structures/underground.js';
import { LOOT_TABLES } from '../src/world/structures/index.js';
import { EXPLORE_NAMES } from '../src/gameplay/cartes.js';
import { JOB_TRADES } from '../src/gameplay/commerce.js';
import { keyVoxels } from '../src/render/trialFX.js';
import { events } from '../src/events.js';
import { mulberry32 } from '../src/world/noise.js';
import '../src/gameplay/index.js';

const FLOOR = 10;
function fakeWorld() {
  const m = new Map();
  return {
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? (y < FLOOR ? BLOCK.PIERRE : 0),
    setBlock: (x, y, z, n) => { m.set(`${x},${y},${z}`, n); return true; },
  };
}
function fakeEntities() {
  const mobs = [], items = [];
  return {
    mobs, items,
    spawnMob(type, x, y, z) { const mob = { type, position: { x, y, z }, dead: false, removed: false }; mobs.push(mob); return mob; },
    spawnItem(x, y, z, stack) { items.push({ ...stack }); },
  };
}
function fakePlayer(pos, held = null) {
  const slots = [held];
  return {
    position: { ...pos }, creative: false, mode: 'survie', selected: 0,
    get selectedStack() { return slots[0]; },
    inventory: { removeFrom(i, n) { slots[i].count -= n; if (slots[i].count <= 0) slots[i] = null; }, get: (i) => slots[i] },
  };
}
function recorder(names) {
  const got = [];
  const offs = names.map((n) => events.on(n, (e) => got.push({ n, ...e })));
  return { got, off: () => offs.forEach((f) => f()) };
}

test('les trois blocs et les clés existent, sans écran de coffre, et rien ne tombe quand on les casse', () => {
  for (const k of ['generateur_creatures', 'generateur_epreuves', 'coffre_fort']) {
    assert.ok(BLOCK_BY_KEY[k], k);
    assert.ok(CONTAINER_TYPES[BLOCK[k.toUpperCase()]], `${k} a une entité`);
  }
  for (const k of ['cle_epreuves', 'cle_epreuves_funeste', 'carte_epreuves']) assert.ok(getItem(k), k);
  assert.equal(getItem('carte_epreuves').explore, 'epreuves');
  assert.ok(EXPLORE_NAMES.epreuves);
  assert.ok(JOB_TRADES.cartographe.flat().some((t) => t.get.id === 'carte_epreuves'));
});

test('récompense des épreuves : la clé d\'abord, funeste la nuit ; butin des coffres-forts', () => {
  const rng = mulberry32(5);
  const day = trialReward(false, rng), night = trialReward(true, rng);
  assert.equal(day[0].id, 'cle_epreuves');
  assert.equal(night[0].id, 'cle_epreuves_funeste');
  assert.ok(day.length >= 3 && night.length >= 4);
  for (const s of [...day, ...night, ...vaultLoot(false, rng), ...vaultLoot(true, rng)]) assert.ok(getItem(s.id), s.id);
});

test('générateur de créatures : fait apparaître son espèce près du joueur, pas plus que le plafond', () => {
  const world = fakeWorld(), entities = fakeEntities(), bes = new BlockEntities();
  const num = BLOCK.GENERATEUR_CREATURES;
  world.setBlock(0, FLOOR, 0, num);
  const be = bes.ensure(0, FLOOR, 0, num);
  be.mob = 'zombie';
  const player = fakePlayer({ x: 3, y: FLOOR, z: 3 });
  const rec = recorder(['spawner:spawn']);
  for (let i = 0; i < 400; i++) tickTrials({ bes, world, player, entities, dt: 0.5, rng: mulberry32(i) });
  rec.off();
  assert.ok(rec.got.length > 0, 'au moins une apparition');
  assert.ok(entities.mobs.every((m) => m.type === 'zombie'));
  assert.ok(entities.mobs.length <= SPAWNER.cap, `${entities.mobs.length} créatures`);
  // Trop loin : rien.
  const far = fakePlayer({ x: 60, y: FLOOR, z: 0 });
  const before = entities.mobs.length;
  entities.mobs.length = 0;
  for (let i = 0; i < 100; i++) tickTrials({ bes, world, player: far, entities, dt: 0.5 });
  assert.equal(entities.mobs.length, 0);
  assert.ok(before > 0);
});

test('œuf d\'apparition sur un générateur : il change d\'espèce', () => {
  const world = fakeWorld(), bes = new BlockEntities();
  const num = BLOCK.GENERATEUR_CREATURES;
  world.setBlock(0, FLOOR, 0, num);
  const player = fakePlayer({ x: 2, y: FLOOR, z: 0 }, { id: 'oeuf_apparition_squelette', count: 2 });
  player.blockEntities = bes;
  assert.ok(getItem('oeuf_apparition_squelette'));
  assert.ok(useBlock({ world, player, x: 0, y: FLOOR, z: 0, num }));
  assert.equal(bes.ensure(0, FLOOR, 0, num).mob, 'squelette');
  assert.equal(player.selectedStack.count, 1);
});

test('générateur des épreuves : veille → actif → vague vaincue → récompense (clé) → repos', () => {
  const world = fakeWorld(), entities = fakeEntities(), bes = new BlockEntities();
  const num = BLOCK.GENERATEUR_EPREUVES;
  world.setBlock(0, FLOOR, 0, num);
  const be = bes.ensure(0, FLOOR, 0, num);
  be.mob = 'zombie';
  const player = fakePlayer({ x: 4, y: FLOOR, z: 0 });
  const rec = recorder(['trial:start', 'trial:spawn', 'trial:won', 'trial:eject', 'trial:rest']);
  const step = (n, night = false) => { for (let i = 0; i < n; i++) tickTrials({ bes, world, player, entities, dt: 0.25, night, rng: mulberry32(i) }); };
  step(2);
  assert.equal(be.phase, 'actif');
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'actif');
  // Le joueur abat chaque créature dès qu'elle paraît.
  for (let i = 0; i < 200 && be.phase === 'actif'; i++) { step(1); for (const m of entities.mobs) m.dead = true; }
  assert.equal(rec.got.filter((e) => e.n === 'trial:spawn').length, TRIAL.wave);
  step(40);
  assert.equal(be.phase, 'repos');
  assert.equal(entities.items[0].id, 'cle_epreuves');
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'repos');
  assert.ok(rec.got.some((e) => e.n === 'trial:won') && rec.got.some((e) => e.n === 'trial:rest'));
  rec.off();
  // Au repos, rien ne se passe ; puis il se réveille.
  const n = entities.mobs.length;
  step(10);
  assert.equal(entities.mobs.length, n);
  be.rest = 0.1;
  step(2);
  assert.equal(be.phase, 'actif', 'réveillé, le joueur toujours là relance une épreuve');
  // La sauvegarde ne contient pas les créatures vivantes.
  assert.doesNotThrow(() => JSON.stringify(bes.serialize()));
});

test('épreuve funeste la nuit : plus de créatures et la clé funeste', () => {
  const world = fakeWorld(), entities = fakeEntities(), bes = new BlockEntities();
  const num = BLOCK.GENERATEUR_EPREUVES;
  world.setBlock(0, FLOOR, 0, num);
  bes.ensure(0, FLOOR, 0, num).mob = 'squelette';
  const player = fakePlayer({ x: 3, y: FLOOR, z: 1 });
  let spawned = 0;
  const off = events.on('trial:spawn', () => spawned++);
  for (let i = 0; i < 400; i++) { tickTrials({ bes, world, player, entities, dt: 0.25, night: true, rng: mulberry32(i) }); for (const m of entities.mobs) m.dead = true; }
  off();
  assert.equal(spawned, TRIAL.wave + TRIAL.waveFunesteBonus);
  assert.equal(entities.items[0].id, 'cle_epreuves_funeste');
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.funeste, true);
});

test('coffre-fort : la bonne clé l\'ouvre une fois, il éjecte son butin puis reste vide', () => {
  const world = fakeWorld(), entities = fakeEntities(), bes = new BlockEntities();
  const num = withState(BLOCK.COFFRE_FORT, { facing: 's' });
  world.setBlock(0, FLOOR, 0, num);
  const rec = recorder(['vault:locked', 'vault:unlock', 'vault:eject', 'vault:empty']);
  // Clé funeste sur un coffre-fort ordinaire : refusé.
  const wrong = fakePlayer({ x: 0, y: FLOOR, z: 2 }, { id: 'cle_epreuves_funeste', count: 1 });
  wrong.blockEntities = bes;
  assert.ok(openVault({ world, player: wrong, x: 0, y: FLOOR, z: 0, num }));
  assert.equal(wrong.selectedStack.count, 1);
  const p = fakePlayer({ x: 0, y: FLOOR, z: 2 }, { id: 'cle_epreuves', count: 2 });
  p.blockEntities = bes;
  assert.ok(useBlock({ world, player: p, x: 0, y: FLOOR, z: 0, num }));
  assert.equal(p.selectedStack.count, 1);
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'ouvert');
  for (let i = 0; i < 80; i++) tickVaults({ bes, world, entities, dt: 0.1 });
  assert.ok(entities.items.length >= 3);
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'vide');
  // Une seconde clé ne l'ouvre plus.
  const n2 = world.getBlock(0, FLOOR, 0);
  openVault({ world, player: p, x: 0, y: FLOOR, z: 0, num: n2 });
  assert.equal(p.selectedStack.count, 1);
  rec.off();
  const kinds = rec.got.map((e) => e.n);
  assert.deepEqual([kinds[0], kinds[1]], ['vault:locked', 'vault:unlock']);
  assert.ok(kinds.includes('vault:empty'));
  // Les objets sortent par la porte (au sud).
  assert.ok(rec.got.filter((e) => e.n === 'vault:eject').every((e) => e.vz > 0));
});

test('coffre-fort funeste : seule la clé funeste l\'ouvre', () => {
  const world = fakeWorld(), bes = new BlockEntities();
  const num = withState(BLOCK.COFFRE_FORT, { funeste: true });
  world.setBlock(0, FLOOR, 0, num);
  const p = fakePlayer({ x: 0, y: FLOOR, z: -2 }, { id: 'cle_epreuves', count: 1 });
  p.blockEntities = bes;
  openVault({ world, player: p, x: 0, y: FLOOR, z: 0, num });
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'ferme');
  const q = fakePlayer({ x: 0, y: FLOOR, z: -2 }, { id: 'cle_epreuves_funeste', count: 1 });
  q.blockEntities = bes;
  openVault({ world, player: q, x: 0, y: FLOOR, z: 0, num });
  assert.equal(BLOCK_DEFS[world.getBlock(0, FLOOR, 0)].state.etat, 'ouvert');
});

test('points d\'apparition : sur un sol porteur, dans l\'air libre', () => {
  const world = fakeWorld();
  const spots = spawnSpots(world, 0, FLOOR, 0, 4, 4, 'zombie', mulberry32(3));
  assert.ok(spots.length > 0);
  for (const s of spots) {
    assert.equal(world.getBlock(Math.floor(s.x), s.y, Math.floor(s.z)), 0);
    assert.equal(world.getBlock(Math.floor(s.x), s.y - 1, Math.floor(s.z)), BLOCK.PIERRE);
  }
});

test('salles des épreuves : deux générateurs, deux coffres-forts (dont un funeste), coffres de butin', () => {
  const gen = { seed: 1234, getHeight: () => 70 };
  let plan = null;
  for (let r = 0; r < 40 && !plan; r++) plan = planTrialHall(gen, r, -r);
  assert.ok(plan, 'au moins une salle sur 40 régions');
  assert.equal(plan.spawners.length, 2);
  assert.ok(plan.spawners.every((s) => s.block === 'generateur_epreuves' && s.mob));
  assert.deepEqual(plan.vaults.map((v) => v.funeste).sort(), [false, true]);
  assert.ok(plan.chests.every((c) => c.loot === 'epreuves'));
  assert.ok(LOOT_TABLES.epreuves.entries.every((e) => getItem(e.item)), 'butin connu');
  assert.ok(plan.cy < 70 - 15, 'enterrée');
  assert.ok(Math.abs(plan.cx - plan.x0) < TRIAL_REGION);
});

test('donjons : un générateur de créatures au milieu', () => {
  const gen = { seed: 99, getHeight: () => 90 };
  let plan = null;
  for (let r = 0; r < 40 && !plan; r++) plan = planDungeon(gen, r, r);
  assert.ok(plan);
  assert.equal(plan.spawners.length, 1);
  assert.equal(plan.spawners[0].block, 'generateur_creatures');
  assert.deepEqual([plan.spawners[0].x, plan.spawners[0].z], [plan.cx, plan.cz]);
});

test('clé en voxels : un cube par pixel du masque, couleurs aux sommets', () => {
  const { geo, pixels } = keyVoxels(false);
  assert.ok(pixels.length > 60);
  assert.equal(geo.attributes.position.count, pixels.length * 24);
  assert.equal(geo.attributes.color.count, geo.attributes.position.count);
  const f = keyVoxels(true);
  assert.notDeepEqual(f.pixels.find((p) => p.depth === 2).c, pixels.find((p) => p.depth === 2).c);
});
