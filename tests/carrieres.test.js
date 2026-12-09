// Carrières et puits de mine : structures de surface pour aller miner (src/world/structures/quarries.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, SEA_LEVEL, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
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
const nearest = (kind) => g.structures.find(kind, -1500, -1500, 1500, 1500)
  .sort((a, b) => Math.hypot(a.cx, a.cz) - Math.hypot(b.cx, b.cz))[0];

test('des carrières et des puits de mine partout dans le monde', () => {
  const q = g.structures.find('carriere', -2000, -2000, 2000, 2000);
  const p = g.structures.find('puits', -2000, -2000, 2000, 2000);
  assert.ok(q.length >= 15, `${q.length} carrières`);
  assert.ok(p.length >= 30, `${p.length} puits`);
  for (const s of [...q, ...p]) assert.ok(s.top > SEA_LEVEL + 3, 'au sec');
});

test('carrière : fosse en gradins, échelles, barrière, filons et coffre au fond', () => {
  const q = nearest('carriere');
  assert.ok(q.levels >= 4);
  // Gradins : en avançant vers le centre, le premier bloc plein descend palier par palier.
  const floors = [];
  for (let d = 0; d < q.levels * 2; d += 2) {
    const x = q.cx + 3, z = q.z0 + 1 + d;
    let y = q.top + 2;
    while (at(x, y, z) === 0) y--;
    floors.push(y);
  }
  for (let k = 1; k < floors.length; k++) assert.equal(floors[k - 1] - floors[k], 3, `paliers ${floors}`);
  assert.equal(floors[floors.length - 1], q.cy);
  const counts = new Map();
  for (let x = q.x0; x <= q.x1; x++) for (let z = q.z0; z <= q.z1; z++) {
    for (let y = q.cy - 3; y <= q.top + 14; y++) { const k = key(x, y, z); counts.set(k, (counts.get(k) ?? 0) + 1); }
  }
  const c = (k) => counts.get(k) ?? 0;
  const ores = [...counts.keys()].filter((k) => k.startsWith('minerai_')).reduce((n, k) => n + c(k), 0);
  assert.ok(c('echelle') >= q.levels * 3, `échelles : ${c('echelle')}`);
  assert.ok(c('barriere_chene') > 40, `barrière : ${c('barriere_chene')}`);
  assert.ok(c('lanterne') >= 2);
  assert.ok(ores > 30, `filons : ${ores}`);
  const [chest] = q.chests;
  assert.equal(at(chest.x, chest.y, chest.z), BLOCK.COFFRE);
  assert.ok(LOOT_TABLES[chest.loot]);
  for (const e of LOOT_TABLES.carriere.entries) assert.ok(ITEMS[e.item], `objet inconnu : ${e.item}`);
  // Pas d'arbre dans la fosse.
  for (let x = q.x0 + 1; x < q.x1; x++) for (let z = q.z0 + 1; z < q.z1; z++) {
    for (let y = q.cy; y <= q.top + 8; y++) assert.ok(!/^(buche|feuilles)_/.test(key(x, y, z)), `arbre en ${x} ${y} ${z}`);
  }
});

test('puits de mine : chevalement, échelle jusqu\'au fond, galeries avec rails', () => {
  const p = nearest('puits');
  // L'échelle descend du sol jusqu'aux galeries, sans trou.
  for (let y = p.cy; y <= p.top; y++) assert.equal(key(p.cx, y, p.cz - 1), 'echelle', `échelle en Y = ${y}`);
  assert.equal(at(p.cx, p.top + 1, p.cz - 2), 0, 'sortie du puits dégagée');
  assert.equal(key(p.cx + 2, p.top + 3, p.cz + 2), 'buche_chene', 'poteau du chevalement');
  let rails = 0;
  for (let x = p.cx - 40; x <= p.cx + 40; x++) for (let z = p.cz - 40; z <= p.cz + 40; z++) if (at(x, p.cy, z) === BLOCK.RAIL || key(x, p.cy, z) === 'rail') rails++;
  assert.ok(rails > 20, `rails : ${rails}`);
  for (const c of p.chests) assert.equal(at(c.x, c.y, c.z), BLOCK.COFFRE);
});

test('carrières et puits à cheval sur des chunks : indépendants de l\'ordre de génération', () => {
  for (const s of [nearest('carriere'), nearest('puits')]) {
    const list = [];
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) list.push([Math.floor(s.cx / S) + dx, Math.floor(s.cz / S) + dz]);
    const g1 = new TerrainGenerator(1337), g2 = new TerrainGenerator(1337);
    const one = (gn, x, z) => { const d = new Uint16Array(SIZE); gn.fillChunk(x, z, d); return hash(d); };
    const h1 = new Map(list.map(([x, z]) => [`${x},${z}`, one(g1, x, z)]));
    for (const [x, z] of [...list].reverse()) assert.equal(one(g2, x, z), h1.get(`${x},${z}`));
  }
});

test('/localiser donne la carrière et le puits les plus proches', () => {
  const player = { position: { x: 0, y: 80, z: 0 } };
  const ctx = { player, world: { generator: g } };
  const q = nearest('carriere');
  const r = runCommand('/localiser carrière', ctx);
  assert.ok(r.ok, r.text);
  assert.match(r.text, new RegExp(`^Carrière la plus proche : ${q.cx} ${q.top} ${q.cz}`));
  assert.match(runCommand('/locate puits', ctx).text, /^Puits de mine le plus proche/);
  assert.equal(runCommand('/localiser', ctx).ok, false);
  assert.equal(runCommand('/localiser puits', { player, world: { generator: {} } }).ok, false);
});
