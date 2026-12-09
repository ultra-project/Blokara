// Mise à jour Asie : blocs (bambou, tuiles, bois laqué, papier, tatami, lanterne de papier, riz),
// temples (pagode, sanctuaire), villages au style « asie » et bambouseraies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, SEA_LEVEL, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BLOCK_STYLE, PATTERNS, withState } from '../src/world/blocks.js';
import { randomTick } from '../src/world/behaviors.js';
import { LOOT_TABLES } from '../src/world/structures/index.js';
import { runCommand } from '../src/gameplay/commands.js';
import { findRecipe, blockDrops } from '../src/gameplay/crafting.js';
import { setSimulationContext, MAX_BAMBOO_HEIGHT, dropsOf } from '../src/gameplay/simulation-hooks.js';
import { ITEMS } from '../src/items/items.js';
import { iconMask } from '../src/items/icons.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };
import '../src/gameplay/survival.js';

const SIZE = S * S * H;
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
const temples = g.structures.find('temple', -3000, -3000, 3000, 3000);
const nearest = (style) => temples.filter((t) => t.style === style).sort((a, b) => Math.hypot(a.cx, a.cz) - Math.hypot(b.cx, b.cz))[0];
function census(s, y0, y1) {
  const counts = new Map();
  for (let x = s.x0; x <= s.x1; x++) for (let z = s.z0; z <= s.z1; z++) {
    for (let y = y0; y <= y1; y++) { const k = key(x, y, z); counts.set(k, (counts.get(k) ?? 0) + 1); }
  }
  return (k) => counts.get(k) ?? 0;
}

const NEW_BLOCKS = ['bambou', 'planches_bambou', 'escaliers_bambou', 'dalle_bambou', 'tuiles_ardoise', 'escaliers_tuiles_ardoise',
  'dalle_tuiles_ardoise', 'tuiles_jade', 'escaliers_tuiles_jade', 'dalle_tuiles_jade', 'bois_laque', 'barriere_laquee',
  'paroi_papier', 'tatami', 'lanterne_papier', 'culture_riz'];

test('nouveaux blocs et objets : nommés en deux langues, icônes, sans nouveau motif de shader', () => {
  for (const k of NEW_BLOCKS) {
    assert.ok(BLOCK[k.toUpperCase()] !== undefined, k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `nom de ${k}`);
  }
  for (const k of ['grains_riz', 'riz', 'bol_riz']) {
    assert.ok(ITEMS[k], k);
    assert.ok(fr[`item.${k}`] && en[`item.${k}`], `nom de ${k}`);
    assert.equal(iconMask(k).length, 16);
  }
  assert.equal(ITEMS.grains_riz.plants, 'culture_riz');
  assert.ok(ITEMS.bol_riz.food.hunger > 0);
  assert.ok(PATTERNS.length <= 64);
  for (const k of ['bambou', 'tuiles_jade', 'paroi_papier', 'bois_laque', 'tatami']) assert.ok(BLOCK_STYLE[k], `variante de motif : ${k}`);
  assert.equal(BLOCK_DEFS[BLOCK.LANTERNE_PAPIER].light, 15);
});

test('recettes : bambou → planches, tuiles teintes, bois laqué, paroi de papier, tatami, lanterne, bol de riz', () => {
  const craft = (rows, map) => findRecipe(rows.flatMap((r) => [...r].map((c) => (c === ' ' ? null : map[c]))), 3, 3);
  assert.deepEqual(craft(['BB ', 'BB ', '   '], { B: 'bambou' }), { id: 'planches_bambou', count: 2 });
  assert.equal(craft(['BGB', 'BBB', '   '], { B: 'brique', G: 'colorant_vert' }).id, 'tuiles_jade');
  assert.equal(craft(['BGB', 'BBB', '   '], { B: 'brique', G: 'colorant_gris' }).id, 'tuiles_ardoise');
  assert.equal(craft(['###', '#R#', '###'], { '#': 'planches_cerisier', R: 'colorant_rouge' }).id, 'bois_laque');
  assert.equal(craft(['|P|', 'P|P', '|P|'], { '|': 'baton', P: 'papier' }).id, 'paroi_papier');
  assert.equal(craft(['RR ', 'RR ', '   '], { R: 'riz' }).id, 'tatami');
  assert.equal(craft(['PPP', 'PTP', 'PRP'], { P: 'papier', T: 'torche', R: 'colorant_rouge' }).id, 'lanterne_papier');
  assert.equal(craft(['R  ', 'R  ', 'RB '], { R: 'riz', B: 'bol' }).id, 'bol_riz');
  assert.equal(craft(['#  ', '## ', '###'], { '#': 'tuiles_ardoise' }).id, 'escaliers_tuiles_ardoise');
  // Les planches de bambou valent des planches : bâtons, établi…
  assert.equal(craft(['#  ', '#  ', '   '], { '#': 'planches_bambou' }).id, 'baton');
});

test('riz : graines plantées sur terre labourée, récolte mûre', () => {
  const ripe = dropsOf(withState(BLOCK.CULTURE_RIZ, { age: 7 }), () => 0);
  assert.ok(ripe.some((d) => d.id === 'riz'), JSON.stringify(ripe));
  assert.ok(!dropsOf(BLOCK.CULTURE_RIZ, () => 0).some((d) => d.id === 'riz'));
  assert.deepEqual(blockDrops(BLOCK.CULTURE_RIZ, null, () => 0), [{ id: 'grains_riz', count: 1 }]);
});

test('bambou : pousse vite jusqu\'à 12 blocs, sur la terre', () => {
  const FLOOR = 60;
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  const data = new Uint16Array(SIZE);
  for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
    for (let y = -64; y < FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
    data[blockIndex(lx, FLOOR, lz)] = BLOCK.BLOC_HERBE;
  }
  const c = new Chunk(0, 0);
  c.setData(data, computeChunkLight(data));
  world.chunks.set(world.key(0, 0), c);
  world.light.stitch(0, 0);
  c.lit = true;
  setSimulationContext({ world, cycle: null });
  world.setBlock(8, FLOOR + 1, 8, BLOCK.BAMBOU);
  for (let i = 0; i < 200; i++) {
    let y = FLOOR + 1;
    while (BLOCK_DEFS[world.getBlock(8, y + 1, 8)].key === 'bambou') y++;
    randomTick({ world, x: 8, y, z: 8, num: world.getBlock(8, y, 8), rng: () => 0 });
  }
  let h = 0;
  while (BLOCK_DEFS[world.getBlock(8, FLOOR + 1 + h, 8)].key === 'bambou') h++;
  assert.equal(h, MAX_BAMBOO_HEIGHT);
  setSimulationContext({ world: null });
});

test('des temples dans le monde, au sec, des deux styles', () => {
  assert.ok(temples.length >= 10, `${temples.length} temples`);
  assert.ok(nearest('pagode') && nearest('sanctuaire'));
  for (const t of temples) assert.ok(t.top > SEA_LEVEL + 2, 'au sec');
  for (const e of LOOT_TABLES.temple.entries) assert.ok(ITEMS[e.item], `objet inconnu : ${e.item}`);
});

test('pagode : étages de papier et de laque, toits de tuiles, flèche dorée, échelle, coffre', () => {
  const t = nearest('pagode');
  const c = census(t, t.top - 2, t.top + 45);
  assert.ok(c('paroi_papier') > 40, `papier : ${c('paroi_papier')}`);
  assert.ok(c('bois_laque') > 20, `laque : ${c('bois_laque')}`);
  const tiles = t.tiles === 'jade' ? 'tuiles_jade' : 'tuiles_ardoise';
  assert.ok(c(`escaliers_${tiles}`) > 60, `avant-toits : ${c(`escaliers_${tiles}`)}`);
  assert.ok(c('lanterne_papier') >= 8, `lanternes : ${c('lanterne_papier')}`);
  assert.ok(c('bloc_or') >= 2, 'flèche dorée');
  assert.ok(c('echelle') >= 8, `échelle : ${c('echelle')}`);
  assert.ok(c('eau') >= 20 && c('nenuphar') >= 1, 'bassins');
  const [chest] = t.chests;
  assert.equal(at(chest.x, chest.y, chest.z), BLOCK.COFFRE);
  assert.equal(chest.loot, 'temple');
  // Entrée dégagée au sud du rez-de-chaussée.
  assert.equal(at(t.cx, t.top, t.cz + 3), 0);
});

test('sanctuaire : salle surélevée, tatamis, trois portiques, lanternes de pierre', () => {
  const t = nearest('sanctuaire');
  const c = census(t, t.top - 2, t.top + 20);
  assert.ok(c('tatami') >= 20, `tatamis : ${c('tatami')}`);
  assert.ok(c('gravier') > 100, 'cour de gravier');
  assert.ok(c('muret_pierre_taillee') >= 10);
  // Portiques : deux poteaux laqués de 5 blocs, la poutre haute coiffée d'ardoise.
  for (const dz of [2, 6, 10]) {
    for (const dx of [-2, 2]) for (let y = t.top; y < t.top + 5; y++) assert.equal(key(t.cx + dx, y, t.cz + dz), 'bois_laque', `poteau ${dx} ${y} ${dz}`);
    assert.equal(key(t.cx, t.top + 6, t.cz + dz), 'dalle_tuiles_ardoise');
    assert.equal(at(t.cx, t.top + 1, t.cz + dz), 0, 'on passe sous le portique');
  }
  const [chest] = t.chests;
  assert.equal(at(chest.x, chest.y, chest.z), BLOCK.COFFRE);
});

test('villages « asie » : murs de papier, tatamis, toits de tuiles, rizières, lanternes de papier', () => {
  const vs = g.structures.find('village', -3000, -3000, 3000, 3000).filter((v) => v.style === 'asie');
  assert.ok(vs.length >= 3, `${vs.length} villages asie`);
  const v = vs.sort((a, b) => Math.hypot(a.cx, a.cz) - Math.hypot(b.cx, b.cz))[0];
  const c = census(v, v.y - 6, v.y + 14);
  assert.ok(c('paroi_papier') > 30, `papier : ${c('paroi_papier')}`);
  assert.ok(c('tatami') > 10, `tatamis : ${c('tatami')}`);
  assert.ok(c('escaliers_tuiles_ardoise') > 30, `toits : ${c('escaliers_tuiles_ardoise')}`);
  assert.ok(c('lanterne_papier') >= 3, `lanternes : ${c('lanterne_papier')}`);
  assert.equal(c('vitre'), 0, 'pas de vitres dans les murs de papier');
});

test('bambouseraies dans la jungle et les bosquets de cerisiers', () => {
  let stalks = 0;
  for (let x = -3000; x <= 3000 && stalks < 50; x += 64) {
    for (let z = -3000; z <= 3000 && stalks < 50; z += 64) {
      const o = g.sample(x, z);
      if (o.b !== 14 && o.b !== 11) continue; // jungle, bosquet de cerisiers
      const d = chunk(Math.floor(x / S), Math.floor(z / S));
      for (const n of new Set(d)) if (n === BLOCK.BAMBOU) stalks++;
    }
  }
  assert.ok(stalks >= 5, `bambous : ${stalks}`);
});

test('temples à cheval sur des chunks : indépendants de l\'ordre de génération', () => {
  const t = nearest('pagode');
  const list = [];
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) list.push([Math.floor(t.cx / S) + dx, Math.floor(t.cz / S) + dz]);
  const g1 = new TerrainGenerator(1337), g2 = new TerrainGenerator(1337);
  const one = (gn, x, z) => { const d = new Uint16Array(SIZE); gn.fillChunk(x, z, d); return hash(d); };
  const h1 = new Map(list.map(([x, z]) => [`${x},${z}`, one(g1, x, z)]));
  for (const [x, z] of [...list].reverse()) assert.equal(one(g2, x, z), h1.get(`${x},${z}`));
});

test('/localiser temple', () => {
  const player = { position: { x: 0, y: 80, z: 0 } };
  const r = runCommand('/localiser temple', { player, world: { generator: g } });
  assert.ok(r.ok, r.text);
  assert.match(r.text, /^Temple le plus proche : -?\d+ \d+ -?\d+/);
  assert.ok(runCommand('/locate pagode', { player, world: { generator: g } }).ok);
});
