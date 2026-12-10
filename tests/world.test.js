// Tests unitaires (cahier des charges §13.5) : génération déterministe, sauvegarde sans perte,
// registre des blocs. Lancer avec `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE, CHUNK_HEIGHT, MIN_Y, MAX_Y, SEA_LEVEL, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, withState, stateOf, blockFromStateKey, BLOCK_BY_KEY } from '../src/world/blocks.js';
import { rleEncode, rleDecode } from '../src/storage/rle.js';
import { buildChunkMesh, PAD } from '../src/world/mesher.js';
import data from '../src/data/blocks.json' with { type: 'json' };

const SIZE = CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT;

function chunk(seed, cx, cz) {
  const d = new Uint16Array(SIZE);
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

test('registre : 150 blocs (objectif alpha), clés uniques, états développés', () => {
  const nonAir = data.blocks.filter((b) => b.key !== 'air');
  assert.ok(nonAir.length >= 150, `${nonAir.length} blocs`);
  assert.equal(new Set(data.blocks.map((b) => b.id)).size, data.blocks.length);
  // Chaque état a sa clé texte unique, retrouvable depuis la sauvegarde.
  const keys = new Set(BLOCK_DEFS.map((d) => d.stateKey));
  assert.equal(keys.size, BLOCK_DEFS.length);
  const door = withState(BLOCK.PORTE_CHENE, { open: true, facing: 'e' });
  assert.equal(stateOf(door).open, true);
  assert.equal(stateOf(door).facing, 'e');
  assert.equal(blockFromStateKey(BLOCK_DEFS[door].stateKey), door);
  assert.equal(blockFromStateKey('porte_chene[open=true,facing=e,inconnu=1]'), door);
  for (const b of data.blocks) assert.ok(b.id.startsWith('blokara:'));
  assert.equal(BLOCK.AIR, 0);
  assert.equal(BLOCK_DEFS[BLOCK.ROCHE_MERE].hardness, -1);
});

test('maillage : un bloc isolé donne 6 faces', () => {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[((5 + 1) * PAD + (5 + 1)) * CHUNK_HEIGHT + (70 - MIN_Y)] = BLOCK.PIERRE;
  const mesh = buildChunkMesh(padded, 0, 0);
  assert.equal(mesh.solid.idx.length, 6 * 6);
  assert.equal(mesh.water.idx.length, 0);
});

test('performance : génération d\'un chunk (≤ 8 ms en moyenne)', () => {
  const gen = new TerrainGenerator(11);
  const d = new Uint16Array(SIZE);
  // Échauffement : les premiers chunks mesurent surtout la compilation JIT, pas la génération.
  for (let i = 0; i < 24; i++) gen.fillChunk(-100 - i * 5, 50 + i * 7, d);
  // Chunks dispersés (aucun cache de structure partagé) puis un bloc de chunks voisins (cas du jeu).
  // Temps CPU du processus plutôt que temps écoulé : `npm test` lance les fichiers de test en
  // parallèle, et une machine chargée fausserait la mesure (le seuil vise le coût réel par chunk).
  const c0 = process.cpuUsage();
  let n = 0;
  for (let i = 0; i < 30; i++, n++) gen.fillChunk(i * 3, i * 2 - 30, d);
  for (let x = 0; x < 6; x++) for (let z = 0; z < 5; z++, n++) gen.fillChunk(200 + x, 40 + z, d);
  const c1 = process.cpuUsage(c0);
  const ms = (c1.user + c1.system) / 1000 / n;
  console.log(`  génération : ${ms.toFixed(1)} ms/chunk (temps CPU)`);
  assert.ok(ms < 8, `${ms.toFixed(1)} ms/chunk`);
});

test('biomes enneigés : aucun arbre, 3 blocs de neige en surface', () => {
  const gen = new TerrainGenerator(7);
  let snowCols = 0;
  for (let cx = -12; cx < 12 && snowCols < 400; cx++) for (let cz = -12; cz < 12 && snowCols < 400; cz++) {
    const d = new Uint16Array(SIZE);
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

import { encodeChunk, decodeChunk } from '../src/storage/WorldStorage.js';
import { rleEncode as rle16 } from '../src/storage/rle.js';

test('sauvegarde v2 (palette) : aller-retour sans perte, états compris', () => {
  const d = chunk(5, 2, -3);
  d[100] = withState(BLOCK.PORTE_CHENE, { open: true });
  d[101] = withState(BLOCK.EAU, { level: 3 });
  const rec = encodeChunk(d);
  assert.equal(rec.v, 2);
  assert.ok(rec.palette.includes('porte_chene[facing=n,half=lower,open=true,hinge=left,powered=false]'));
  assert.deepEqual(decodeChunk(rec), d);
});

test('sauvegarde v1 (8 bits) : migration vers les nouveaux numéros', () => {
  const old = new Uint8Array(SIZE);
  old[0] = 2;   // pierre
  old[1] = 36;  // laine blanche
  old[2] = 35;  // torche
  const enc8 = [];
  for (let i = 0; i < old.length; i++) enc8.push(old[i], 0);
  const out = decodeChunk({ data: new Uint8Array(enc8) });
  assert.equal(out[0], BLOCK_BY_KEY.pierre);
  assert.equal(out[1], BLOCK_BY_KEY.laine_blanche);
  assert.equal(out[2], BLOCK_BY_KEY.torche);
  assert.equal(out[3], 0);
});
