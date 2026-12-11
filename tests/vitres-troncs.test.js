import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK } from '../src/world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex, GLASS_CONNECTED } from '../src/world/mesher.js';
import { LOG_WOODS, logIndexOf, logVariant } from '../src/world/logWoods.js';
import { BLOCK_DEFS } from '../src/world/blocks.js';
import { CHUNK_HEIGHT } from '../src/world/constants.js';

function mesh(blocks) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  for (const [x, y, z, id] of blocks) padded[paddedIndex(x, y, z)] = id;
  return buildChunkMesh(padded, 0, 0, null).solid;
}
const masks = (m) => {
  const out = [];
  for (let i = 0; i < m.info.length; i += 3) { const uv = Math.floor(m.info[i + 1] / 8); if (uv >= GLASS_CONNECTED) out.push(uv - GLASS_CONNECTED); }
  return out;
};

test('verre : deux blocs côte à côte raccordent leurs faces', () => {
  const seul = masks(mesh([[5, 70, 5, BLOCK.VERRE]]));
  assert.ok(seul.length > 0 && seul.every((m) => m === 0));
  const paire = masks(mesh([[5, 70, 5, BLOCK.VERRE], [6, 70, 5, BLOCK.VERRE]]));
  assert.ok(paire.some((m) => m & 1) && paire.some((m) => m & 2));
});

test('vitres alignées : grandes faces raccordées', () => {
  const ids = [[4, 70, 5], [5, 70, 5], [6, 70, 5], [4, 71, 5], [5, 71, 5], [6, 71, 5]].map(([x, y, z]) => [x, y, z, BLOCK.VITRE]);
  const m = masks(mesh(ids));
  assert.ok(m.some((k) => (k & 3) === 3), 'gauche et droite');
  assert.ok(m.some((k) => k & 8), 'au-dessus');
});

test('bûches : une entrée de bois par essence, chêne en premier', () => {
  assert.equal(LOG_WOODS[0].id, 'chene');
  assert.notEqual(logIndexOf('buche_bouleau'), logIndexOf('buche_ecorcee_bouleau'));
  assert.equal(logIndexOf('buche_chene'), logIndexOf('bois_chene'));
  assert.equal(logVariant(BLOCK_DEFS[BLOCK.BOIS_CHENE]) % 4, 2);
});
