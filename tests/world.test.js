// Tests unitaires (cahier des charges §13.5) : génération déterministe, sauvegarde sans perte,
// registre des blocs. Lancer avec `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE, CHUNK_HEIGHT, MIN_Y, MAX_Y, SEA_LEVEL, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { rleEncode, rleDecode } from '../src/storage/rle.js';
import { buildChunkMesh, PAD } from '../src/world/mesher.js';
import data from '../src/data/blocks.json' with { type: 'json' };

const SIZE = CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT;

function chunk(seed, cx, cz) {
  const d = new Uint8Array(SIZE);
  new TerrainGenerator(seed).fillChunk(cx, cz, d);
  return d;
}
const hash = (d) => createHash('sha256').update(d).digest('hex');

test('même seed = même chunk, bloc pour bloc', () => {
  for (const [cx, cz] of [[0, 0], [-3, 7], [120, -45]]) {
    assert.equal(hash(chunk(42, cx, cz)), hash(chunk(42, cx, cz)));
  }
});

test('seeds différentes = mondes différents', () => {
  assert.notEqual(hash(chunk(1, 0, 0)), hash(chunk(2, 0, 0)));
});

test('roche-mère au fond, rien hors des bornes', () => {
  const d = chunk(7, 0, 0);
  for (let x = 0; x < CHUNK_SIZE; x++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      assert.equal(d[blockIndex(x, MIN_Y, z)], BLOCK.ROCHE_MERE);
      assert.equal(d[blockIndex(x, MAX_Y, z)], BLOCK.AIR);
    }
  }
});

test('le monde contient de l\'ardoisombre et des minerais en profondeur', () => {
  const counts = new Map();
  for (let i = 0; i < 6; i++) for (const v of chunk(9, i, 2)) counts.set(v, (counts.get(v) ?? 0) + 1);
  assert.ok(counts.get(BLOCK.ARDOISOMBRE) > 1000);
  assert.ok(counts.get(BLOCK.MINERAI_CHARBON) > 0 || counts.get(BLOCK.MINERAI_FER) > 0);
});

test('niveau de la mer à 63 : l\'eau ne dépasse jamais Y = 63', () => {
  const d = chunk(3, 10, 10);
  for (let i = 0; i < d.length; i++) {
    if (d[i] === BLOCK.EAU) assert.ok((i % CHUNK_HEIGHT) + MIN_Y <= SEA_LEVEL);
  }
});

test('RLE : encodage puis décodage sans perte', () => {
  const d = chunk(5, 1, 1);
  const enc = rleEncode(d);
  assert.ok(enc.length < d.length / 4, `compression insuffisante (${enc.length} octets)`);
  assert.deepEqual(rleDecode(enc, d.length), d);
});

test('RLE : données corrompues détectées', () => {
  assert.throws(() => rleDecode(new Uint8Array([1, 255]), 10));
});

test('registre : 30 blocs P1 au moins, identifiants uniques et stables', () => {
  const nonAir = data.blocks.filter((b) => b.num !== 0);
  assert.ok(nonAir.length >= 30);
  assert.equal(new Set(data.blocks.map((b) => b.num)).size, data.blocks.length);
  assert.equal(new Set(data.blocks.map((b) => b.id)).size, data.blocks.length);
  for (const b of data.blocks) assert.ok(b.id.startsWith('blokara:'));
  assert.equal(BLOCK.AIR, 0);
  assert.equal(BLOCK_DEFS[BLOCK.ROCHE_MERE].hardness, -1);
});

test('maillage : un bloc isolé donne 6 faces', () => {
  const padded = new Uint8Array(PAD * PAD * CHUNK_HEIGHT);
  padded[((5 + 1) * PAD + (5 + 1)) * CHUNK_HEIGHT + (70 - MIN_Y)] = BLOCK.PIERRE;
  const mesh = buildChunkMesh(padded, 0, 0);
  assert.equal(mesh.solid.idx.length, 6 * 6);
  assert.equal(mesh.water.idx.length, 0);
});

test('performance : génération d\'un chunk', () => {
  const gen = new TerrainGenerator(11);
  const d = new Uint8Array(SIZE);
  const t0 = performance.now();
  for (let i = 0; i < 20; i++) gen.fillChunk(i, i, d);
  const ms = (performance.now() - t0) / 20;
  console.log(`  génération : ${ms.toFixed(1)} ms/chunk`);
  assert.ok(ms < 50);
});

test('biomes enneigés : aucun arbre, 3 blocs de neige en surface', () => {
  const gen = new TerrainGenerator(7);
  let snowCols = 0;
  for (let cx = -12; cx < 12 && snowCols < 400; cx++) for (let cz = -12; cz < 12 && snowCols < 400; cz++) {
    const d = new Uint8Array(SIZE);
    gen.fillChunk(cx, cz, d);
    for (let x = 0; x < CHUNK_SIZE; x++) for (let z = 0; z < CHUNK_SIZE; z++) {
      const h = gen.getHeight(cx * CHUNK_SIZE + x, cz * CHUNK_SIZE + z);
      if (gen.getBiome(cx * CHUNK_SIZE + x, cz * CHUNK_SIZE + z, h) !== 'plaines_enneigees') continue;
      snowCols++;
      for (let y = h + 1; y < h + 12; y++) {
        const id = d[blockIndex(x, y, z)];
        assert.ok(id !== BLOCK.BUCHE_CHENE && id !== BLOCK.FEUILLES_CHENE, `arbre en ${cx * 16 + x},${y},${cz * 16 + z}`);
      }
      // Les trois blocs du haut sont de la neige (sauf si une grotte les a creusés).
      for (let k = 0; k < 3; k++) {
        const id = d[blockIndex(x, h - k, z)];
        if (id !== 0) assert.equal(id, BLOCK.BLOC_NEIGE);
      }
    }
  }
  assert.ok(snowCols > 50, `trop peu de colonnes enneigées testées (${snowCols})`);
});
