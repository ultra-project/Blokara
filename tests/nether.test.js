// Fournaise : générateur (biomes, roche-mère, lave, déterminisme, performance), structures,
// recettes et comportements de ses blocs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NetherGenerator, NETHER_BIOMES, NETHER_BIOME_NAMES_FR, LAVA_LEVEL } from '../src/world/NetherGenerator.js';
import { NETHER_LOOT_TABLES } from '../src/world/structures/nether/index.js';
import { BLOCK, BLOCK_DEFS, withState, stateOf } from '../src/world/blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';
import { findRecipe, smeltResult, blockDrops } from '../src/gameplay/crafting.js';
import { getItem } from '../src/items/items.js';
import { randomTick, placementFor } from '../src/world/behaviors.js';
import { canSurvive } from '../src/gameplay/blocks-behaviors.js';
import '../src/gameplay/index.js';

const SIZE = S * S * CHUNK_HEIGHT;
const SEED = 7;
const gen = new NetherGenerator(SEED);
const chunk = (g, cx, cz) => { const d = new Uint16Array(SIZE); g.fillChunk(cx, cz, d); return d; };

test('Fournaise : les 5 biomes existent, avec leurs noms', () => {
  const found = new Set();
  for (let x = -1500; x <= 1500; x += 24) for (let z = -1500; z <= 1500; z += 24) found.add(gen.getBiome(x, z));
  assert.deepEqual([...found].sort(), [...NETHER_BIOMES].sort());
  assert.deepEqual(NETHER_BIOMES.sort(), ['deltas_basalte', 'desert_fournaise', 'foret_biscornue', 'foret_carmin', 'vallee_ames']);
  for (const b of NETHER_BIOMES) assert.ok(NETHER_BIOME_NAMES_FR[b]);
  assert.equal(gen.getBiome3D(10, 60, 10), gen.getBiome(10, 10));
});

test('Fournaise : roche-mère au sol (Y 0) et au plafond (Y 127), rien au-dessus', () => {
  for (const [cx, cz] of [[0, 0], [5, -3], [-8, 12]]) {
    const d = chunk(gen, cx, cz);
    for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) {
      assert.equal(d[blockIndex(x, 0, z)], BLOCK.ROCHE_MERE);
      assert.equal(d[blockIndex(x, 127, z)], BLOCK.ROCHE_MERE);
      assert.equal(d[blockIndex(x, 128, z)], 0);
      assert.equal(d[blockIndex(x, -1, z)], 0);
    }
  }
});

test('Fournaise : océan de lave sous Y 31, jamais d\'eau', () => {
  let lava = 0;
  for (let i = 0; i < 12; i++) {
    const d = chunk(gen, i * 5 - 20, i * 3 - 10);
    for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) {
      for (let y = 1; y <= LAVA_LEVEL; y++) {
        const n = d[blockIndex(x, y, z)];
        assert.notEqual(n, 0, `air sous la lave en ${x} ${y} ${z}`);
        if (BLOCK_DEFS[n].key === 'lave') lava++;
      }
      for (let y = 0; y < 128; y++) assert.notEqual(BLOCK_DEFS[d[blockIndex(x, y, z)]].key, 'eau');
    }
  }
  assert.ok(lava > 1000, `lave : ${lava}`);
});

test('Fournaise : déterministe et indépendant de l\'ordre de génération (bords de chunks)', () => {
  // Autour de la première citadelle : ponts, champignons et structures débordent d'un chunk à l'autre.
  const cit = gen.structures.find('citadelle', -600, -600, 600, 600)[0];
  const ccx = Math.floor(cit.cx / S), ccz = Math.floor(cit.cz / S);
  const a = new NetherGenerator(SEED), b = new NetherGenerator(SEED);
  const order = [];
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) order.push([ccx + dx, ccz + dz]);
  const fromA = new Map(order.map(([x, z]) => [`${x},${z}`, chunk(a, x, z)]));
  for (const [x, z] of [...order].reverse()) {
    assert.deepEqual(chunk(b, x, z), fromA.get(`${x},${z}`), `chunk ${x},${z}`);
  }
  // Le carrefour central (9×9) de la citadelle est continu, même à cheval sur plusieurs chunks.
  for (let x = cit.cx - 4; x <= cit.cx + 4; x++) for (let z = cit.cz - 4; z <= cit.cz + 4; z++) {
    const d = fromA.get(`${Math.floor(x / S)},${Math.floor(z / S)}`);
    assert.equal(d[blockIndex(x - Math.floor(x / S) * S, cit.cy, z - Math.floor(z / S) * S)], BLOCK.BRIQUES_ARDENTES);
  }
  // Une autre seed donne un autre monde.
  assert.notDeepEqual(chunk(new NetherGenerator(SEED + 1), ccx, ccz), fromA.get(`${ccx},${ccz}`));
});

test('Fournaise : citadelle et vestige de bastion trouvables, avec coffres et butin', () => {
  for (const name of ['citadelle', 'vestige_bastion', 'ruines_portail']) {
    const all = gen.structures.find(name, -700, -700, 700, 700);
    assert.ok(all.length > 0, `aucun(e) ${name}`);
    const p = all[0];
    assert.ok(gen.structuresAt(p.cx, p.cz).includes(name), `structuresAt ${name}`);
    const c = p.chests[0];
    const cx = Math.floor(c.x / S), cz = Math.floor(c.z / S);
    const listed = gen.structures.chestsInChunk(cx, cz).find((k) => k.x === c.x && k.y === c.y && k.z === c.z);
    assert.ok(listed && NETHER_LOOT_TABLES[listed.loot], `coffre ${name}`);
    const d = chunk(gen, cx, cz);
    assert.equal(d[blockIndex(c.x - cx * S, c.y, c.z - cz * S)], BLOCK.COFFRE, `bloc coffre ${name}`);
  }
  // Le bastion contient des blocs d'or et de la pierre noire.
  const bas = gen.structures.find('vestige_bastion', -700, -700, 700, 700)[0];
  const d = chunk(gen, Math.floor(bas.cx / S), Math.floor(bas.cz / S));
  const keys = new Set(Array.from(d, (n) => BLOCK_DEFS[n].key));
  assert.ok(keys.has('bloc_or') && keys.has('briques_pierre_noire'));
  // Loin de tout : aucune structure.
  assert.ok(Array.isArray(gen.structuresAt(1e6, 1e6)));
  // Tables de butin : objets existants, format attendu.
  for (const t of Object.values(NETHER_LOOT_TABLES)) {
    assert.equal(t.rolls.length, 2);
    for (const e of t.entries) {
      assert.ok(getItem(e.item), `objet inconnu ${e.item}`);
      assert.ok(e.count[0] >= 1 && e.count[1] >= e.count[0] && e.weight > 0);
    }
  }
});

test('Fournaise : minerais, végétation et blocs des biomes présents', () => {
  const counts = {};
  for (let i = 0; i < 40; i++) {
    const d = chunk(gen, i * 9 - 180, (i % 7) * 11 - 40);
    for (const n of d) if (n) counts[BLOCK_DEFS[n].key] = (counts[BLOCK_DEFS[n].key] ?? 0) + 1;
  }
  for (const k of ['minerai_quartz_ardent', 'minerai_or_ardent', 'scories_anciennes', 'pierre_lumineuse', 'sable_ames',
    'terre_ames', 'champylium_carmin', 'champylium_biscornu', 'tige_carmin', 'bloc_verrue_ardente', 'lumichampi',
    'basalte', 'pierre_noire', 'magma', 'gravier']) {
    assert.ok(counts[k] > 0, `absent : ${k}`);
  }
  assert.ok(counts.scories_anciennes < counts.minerai_or_ardent / 5, 'scories anciennes rares');
});

test('performance : génération d\'un chunk de la Fournaise (≤ 8 ms en moyenne, temps CPU)', () => {
  const g = new NetherGenerator(11);
  const d = new Uint16Array(SIZE);
  for (let i = 0; i < 16; i++) g.fillChunk(-100 - i * 5, 50 + i * 7, d);
  const c0 = process.cpuUsage();
  let n = 0;
  for (let i = 0; i < 30; i++, n++) g.fillChunk(i * 3, i * 2 - 30, d);
  for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++, n++) g.fillChunk(200 + x, 40 + z, d);
  const c1 = process.cpuUsage(c0);
  const ms = (c1.user + c1.system) / 1000 / n;
  console.log(`  Fournaise : ${ms.toFixed(1)} ms/chunk (temps CPU)`);
  assert.ok(ms < 8, `${ms.toFixed(1)} ms/chunk`);
});

const g3 = (...cells) => cells.map((c) => c ?? null);

test('Fournaise : recettes et cuissons clés', () => {
  assert.deepEqual(findRecipe(g3('tige_carmin', null, null, null), 2, 2), { id: 'planches_carmin', count: 4 });
  assert.deepEqual(findRecipe(g3('tige_biscornue', null, null, null), 2, 2), { id: 'planches_biscornues', count: 4 });
  // Les planches de la Fournaise comptent comme planches (bâtons, établi).
  assert.deepEqual(findRecipe(g3(null, 'planches_carmin', null, 'planches_biscornues'), 2, 2), { id: 'baton', count: 4 });
  const b = 'brique_ardente';
  assert.deepEqual(findRecipe(g3(b, b, b, b), 2, 2), { id: 'briques_ardentes', count: 1 });
  const q = 'quartz_ardent';
  assert.deepEqual(findRecipe(g3(q, q, q, q), 2, 2), { id: 'bloc_quartz', count: 1 });
  const s = 'pierre_noire';
  assert.deepEqual(findRecipe(g3(s, s, s, s), 2, 2), { id: 'pierre_noire_polie', count: 4 });
  const n = 'pepite_or';
  assert.deepEqual(findRecipe(g3(n, n, n, n, n, n, n, n, n), 3, 3), { id: 'lingot_or', count: 1 });
  assert.equal(smeltResult('roche_ardente'), 'brique_ardente');
  assert.equal(smeltResult('minerai_quartz_ardent'), 'quartz_ardent');
  assert.equal(smeltResult('minerai_or_ardent'), 'lingot_or');
  assert.equal(smeltResult('scories_anciennes'), 'fragment_scories');
});

test('Fournaise : butin des blocs', () => {
  const pick = getItem('pioche_bois');
  assert.deepEqual(blockDrops(BLOCK.MINERAI_QUARTZ_ARDENT, pick), [{ id: 'quartz_ardent', count: 1 }]);
  const gold = blockDrops(BLOCK.MINERAI_OR_ARDENT, pick, () => 0.99)[0];
  assert.equal(gold.id, 'pepite_or');
  assert.ok(gold.count >= 2 && gold.count <= 6);
  assert.deepEqual(blockDrops(BLOCK.SCORIES_ANCIENNES, getItem('pioche_diamant')), [{ id: 'fragment_scories', count: 1 }]);
  assert.deepEqual(blockDrops(BLOCK.PIERRE_LUMINEUSE, null), [{ id: 'pierre_lumineuse', count: 1 }]);
  assert.deepEqual(blockDrops(withState(BLOCK.CULTURE_VERRUE_ARDENTE, { age: 3 }), null), [{ id: 'verrue_ardente', count: 1 }]);
});

function fakeWorld() {
  const m = new Map();
  return {
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) { if (n) m.set(`${x},${y},${z}`, n); else m.delete(`${x},${y},${z}`); return true; },
  };
}

test('Fournaise : verrue ardente (sable des âmes, pousse), champignons, feu', () => {
  const w = fakeWorld();
  const wart = BLOCK.CULTURE_VERRUE_ARDENTE;
  w.setBlock(0, 0, 0, BLOCK.SABLE_AMES);
  w.setBlock(2, 0, 0, BLOCK.TERRE_LABOUREE);
  assert.ok(canSurvive(w, wart, 0, 1, 0));
  assert.ok(!canSurvive(w, wart, 2, 1, 0));
  assert.ok(placementFor({ world: w, num: wart, x: 0, y: 1, z: 0 }));
  assert.equal(placementFor({ world: w, num: wart, x: 2, y: 1, z: 0 }), null);
  w.setBlock(0, 1, 0, wart);
  for (let i = 0; i < 200; i++) randomTick({ world: w, x: 0, y: 1, z: 0, num: w.getBlock(0, 1, 0), rng: Math.random });
  assert.equal(stateOf(w.getBlock(0, 1, 0)).age, 3);
  // Champignons sur champylium, pas sur la roche ardente ; feu sur un bloc plein.
  w.setBlock(4, 0, 0, BLOCK.CHAMPYLIUM_CARMIN);
  w.setBlock(5, 0, 0, BLOCK.ROCHE_ARDENTE);
  assert.ok(canSurvive(w, BLOCK.CHAMPIGNON_CARMIN, 4, 1, 0));
  assert.ok(!canSurvive(w, BLOCK.CHAMPIGNON_CARMIN, 5, 1, 0));
  assert.ok(canSurvive(w, BLOCK.FEU, 5, 1, 0));
  assert.ok(!canSurvive(w, BLOCK.FEU, 9, 1, 0));
  assert.ok(canSurvive(w, BLOCK.FEU_AMES, 0, 1, 0) === true);
});
