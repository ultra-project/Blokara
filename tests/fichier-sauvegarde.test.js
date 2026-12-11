// Fichier de sauvegarde unique (.blokara) : format, aller-retour et choix des mondes à reprendre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { packSave, unpackSave, worldsToImport, rootWorld, localKeyWorld, SAVE_FILE_MAGIC } from '../src/storage/saveFormat.js';
import { encodeChunk, decodeChunk } from '../src/storage/WorldStorage.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../src/world/constants.js';

const CHUNK_BYTES = CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT;

function fakeChunk(seed) {
  const data = new Uint16Array(CHUNK_BYTES);
  for (let i = 0; i < data.length; i++) data[i] = i < CHUNK_BYTES / 3 ? 1 + ((i * seed) % 3) : 0;
  return data;
}

test('aller-retour : métadonnées, chunks, tableaux typés et stats identiques', async () => {
  const chunkA = fakeChunk(7);
  const snapshot = {
    worlds: [
      {
        name: 'monde',
        meta: {
          seed: 1234, time: 0.25, savedAt: 1000, dimension: 'surface',
          player: { x: 1.5, y: 70, z: -3, inventory: [{ id: 'pierre', n: 64 }, null] },
          dims: { surface: { simulation: { tick: new Int32Array([1, -2, 3]), pending: new Map([['a', 1]]), seen: new Set([4, 5]) } } },
          bizarre: { $bin: 'pas un marqueur', vide: undefined, infini: Infinity },
        },
        chunks: [['0,0', encodeChunk(chunkA)], ['-1,2', encodeChunk(fakeChunk(3))]],
      },
      { name: 'monde::fournaise', meta: { of: 'monde', savedAt: 1000 }, chunks: [] },
    ],
    local: { 'blokara.stats.monde': '{"blocs":12}', 'blokara.succes.monde': '{"done":[]}' },
  };
  const bytes = await packSave(snapshot);
  assert.equal(new TextDecoder().decode(bytes.subarray(0, 8)), SAVE_FILE_MAGIC);
  const back = await unpackSave(bytes);
  assert.ok(back.writtenAt > 0);
  assert.equal(back.worlds.length, 2);
  const m = back.worlds[0].meta;
  assert.deepEqual(m.player, snapshot.worlds[0].meta.player);
  assert.ok(m.dims.surface.simulation.tick instanceof Int32Array);
  assert.deepEqual([...m.dims.surface.simulation.tick], [1, -2, 3]);
  assert.equal(m.dims.surface.simulation.pending.get('a'), 1);
  assert.ok(m.dims.surface.simulation.seen.has(5));
  assert.equal(m.bizarre.$bin, 'pas un marqueur');
  assert.equal(m.bizarre.infini, Infinity);
  assert.ok(!('vide' in m.bizarre));
  const [key, rec] = back.worlds[0].chunks[0];
  assert.equal(key, '0,0');
  assert.deepEqual(decodeChunk(rec), chunkA);
  assert.deepEqual(back.local, snapshot.local);
});

test('le fichier est compressé', async () => {
  const chunks = Array.from({ length: 20 }, (_, i) => [`${i},0`, encodeChunk(fakeChunk(i + 1))]);
  const bytes = await packSave({ worlds: [{ name: 'w', meta: { savedAt: 1 }, chunks }], local: {} });
  const raw = chunks.reduce((n, [, r]) => n + r.data.byteLength, 0);
  assert.ok(bytes.length < raw, `${bytes.length} octets pour ${raw} octets de chunks`);
});

test('un fichier qui n\'est pas une sauvegarde est refusé', async () => {
  await assert.rejects(unpackSave(new TextEncoder().encode('bonjour tout le monde')), /pas une sauvegarde/);
  const good = await packSave({ worlds: [], local: {} });
  const broken = good.slice(0, good.length - 10);
  await assert.rejects(unpackSave(broken));
});

test('reprise : les mondes absents ou plus récents dans le fichier, avec leurs dimensions', () => {
  const fileWorlds = [
    { name: 'nouveau', meta: { savedAt: 5 } },
    { name: 'plus-recent', meta: { savedAt: 20 } },
    { name: 'plus-recent::fournaise', meta: { savedAt: 1 } },
    { name: 'plus-ancien', meta: { savedAt: 3 } },
    { name: 'egal', meta: { savedAt: 7 } },
  ];
  const local = new Map([
    ['plus-recent', { savedAt: 10 }],
    ['plus-ancien', { savedAt: 9 }],
    ['egal', { savedAt: 7 }],
    ['seulement-ici', { savedAt: 1 }],
  ]);
  assert.deepEqual([...worldsToImport(fileWorlds, local)].sort(), ['nouveau', 'plus-recent']);
});

test('noms : dimension → monde principal, clés de stats et de succès', () => {
  assert.equal(rootWorld('monde::fournaise'), 'monde');
  assert.equal(rootWorld('monde'), 'monde');
  assert.equal(localKeyWorld('blokara.stats.mon monde'), 'mon monde');
  assert.equal(localKeyWorld('blokara.succes.x'), 'x');
  assert.equal(localKeyWorld('blokara.options'), null);
});
