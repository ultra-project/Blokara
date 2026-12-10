// Pyramides du désert (src/world/structures/pyramid.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { B } from '../src/world/features/biomes.js';
import { LOOT_TABLES } from '../src/world/structures/index.js';
import { runCommand } from '../src/gameplay/commands.js';
import { ITEMS } from '../src/items/items.js';

const SIZE = S * S * CHUNK_HEIGHT;
const hash = (d) => createHash('sha256').update(d).digest('hex');
const g = new TerrainGenerator(1337);
const cache = new Map();
function chunk(cx, cz) {
  const k = `${cx},${cz}`;
  if (!cache.has(k)) { const d = new Uint16Array(SIZE); g.fillChunk(cx, cz, d); cache.set(k, d); }
  return cache.get(k);
}
const at = (x, y, z) => chunk(Math.floor(x / S), Math.floor(z / S))[blockIndex(x - Math.floor(x / S) * S, y, z - Math.floor(z / S) * S)];
const key = (x, y, z) => BLOCK_DEFS[at(x, y, z)].key;
const all = g.structures.find('pyramide', -3000, -3000, 3000, 3000);
const nearest = () => [...all].sort((a, b) => Math.hypot(a.cx, a.cz) - Math.hypot(b.cx, b.cz))[0];

test('des pyramides, toujours au désert', () => {
  assert.ok(all.length >= 6, `${all.length} pyramides`);
  for (const p of all) assert.equal(g.sample(p.cx, p.cz, {}).b, B.DESERT);
});

test('pyramide : gradins de grès, pointe dorée, porte, salle, crypte et coffres', () => {
  const p = nearest();
  const { cx, cz, R, base } = p;
  // Pointe en or au sommet, et un gradin par bloc en s'éloignant du centre (côté opposé à la porte).
  assert.equal(at(cx, base + R, cz), BLOCK.BLOC_OR);
  const [dx, dz] = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }[p.facing];
  for (let d = 8; d < R; d += 2) {
    const x = cx - dx * d, z = cz - dz * d;
    assert.ok(/^gres/.test(key(x, base + R - d, z)), `gradin ${d} : ${key(x, base + R - d, z)}`);
    assert.equal(at(x, base + R - d + 1, z), 0, `au-dessus du gradin ${d}`);
  }
  // Porte : on entre de plain-pied et le couloir mène au centre de la salle.
  const [doorX, doorZ] = p.door;
  for (let k = 0; k <= R; k++) {
    const x = doorX - dx * k, z = doorZ - dz * k;
    assert.equal(at(x, base + 1, z), 0, `couloir bouché à ${k}`);
    assert.equal(at(x, base + 2, z), 0, `couloir bas à ${k}`);
  }
  assert.equal(at(cx, base, cz), BLOCK.BLOC_OR, 'dalle dorée au centre de la salle');
  // Coffres : deux dans la salle, deux dans la crypte, sous le sol.
  assert.equal(p.chests.length, 4);
  for (const c of p.chests) {
    assert.equal(at(c.x, c.y, c.z), BLOCK.COFFRE, `coffre ${c.x} ${c.y} ${c.z}`);
    assert.ok(LOOT_TABLES[c.loot], c.loot);
  }
  assert.equal(p.chests.filter((c) => c.y < base).length, 2, 'coffres de la crypte');
  for (const t of ['pyramide', 'pyramide_crypte']) for (const e of LOOT_TABLES[t].entries) assert.ok(ITEMS[e.item], `objet inconnu : ${e.item}`);
  // Pas d'arbre ni de cactus sur la pyramide.
  for (let x = cx - R; x <= cx + R; x++) for (let z = cz - R; z <= cz + R; z++) {
    const d = Math.max(Math.abs(x - cx), Math.abs(z - cz));
    for (let y = base + R - d + 1; y <= base + R - d + 3; y++) assert.ok(!/cactus|buche|feuilles/.test(key(x, y, z)), `${key(x, y, z)} en ${x} ${y} ${z}`);
  }
});

test('on descend à la crypte depuis la salle sans creuser', () => {
  const p = nearest();
  // Parcours en largeur dans l'air (2 blocs de haut, marches d'un bloc) depuis le centre de la salle.
  const { cx, cz, base } = p;
  const free = (x, y, z) => { const n = at(x, y, z); return n === 0 || BLOCK_DEFS[n].solid === false; };
  const standable = (x, y, z) => free(x, y, z) && free(x, y + 1, z) && !free(x, y - 1, z);
  const seen = new Set(), queue = [[cx + 1, base + 1, cz + 1]];
  let lowest = Infinity;
  while (queue.length && seen.size < 4000) {
    const [x, y, z] = queue.shift();
    const k = `${x},${y},${z}`;
    if (seen.has(k) || Math.abs(x - cx) > 14 || Math.abs(z - cz) > 14) continue;
    seen.add(k);
    lowest = Math.min(lowest, y);
    for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (const dy of [0, -1, 1]) {
        if (dy === 1 && !free(x, y + 2, z)) continue;
        if (standable(x + ax, y + dy, z + az)) queue.push([x + ax, y + dy, z + az]);
      }
    }
  }
  assert.equal(lowest, base - 7, 'sol de la crypte atteint');
});

test('pyramides à cheval sur des chunks : indépendantes de l\'ordre de génération', () => {
  const p = nearest();
  const list = [];
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) list.push([Math.floor(p.cx / S) + dx, Math.floor(p.cz / S) + dz]);
  const g1 = new TerrainGenerator(1337), g2 = new TerrainGenerator(1337);
  const one = (gn, x, z) => { const d = new Uint16Array(SIZE); gn.fillChunk(x, z, d); return hash(d); };
  const h1 = new Map(list.map(([x, z]) => [`${x},${z}`, one(g1, x, z)]));
  for (const [x, z] of [...list].reverse()) assert.equal(one(g2, x, z), h1.get(`${x},${z}`));
});

test('/localiser pyramide', () => {
  const p = nearest();
  const player = { position: { x: p.cx + 100, y: 80, z: p.cz } };
  const r = runCommand('/localiser pyramide', { player, world: { generator: g } });
  assert.ok(r.ok, r.text);
  assert.match(r.text, new RegExp(`^Pyramide la plus proche : ${p.cx} ${p.top} ${p.cz}`));
});
