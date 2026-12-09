// Lot 7 : cartes d'exploration (trésor enfoui, pyramides, sanctuaires, carrières) et trésors enfouis.
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { TerrainGenerator } = await import('../src/world/TerrainGenerator.js');
const { planTreasure, TREASURE_REGION } = await import('../src/world/structures/tresor.js');
const { LOOT_TABLES } = await import('../src/world/structures/index.js');
const { SEA_LEVEL } = await import('../src/world/constants.js');
const C = await import('../src/gameplay/cartes.js');
const { getItem } = await import('../src/items/items.js');
const { useItem } = await import('../src/gameplay/itemUse.js');
const { JOB_TRADES } = await import('../src/gameplay/commerce.js');
const { events } = await import('../src/events.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;

const g = new TerrainGenerator(1337);
const MAPS = { carte_tresor: 'tresor', carte_pyramides: 'pyramide', carte_sanctuaires: 'temple', carte_carrieres: 'carriere' };

test('quatre cartes d\'exploration, nommées, chacune vers sa sorte de lieu', () => {
  for (const [k, kind] of Object.entries(MAPS)) {
    assert.equal(getItem(k)?.explore, kind);
    assert.ok(fr[`item.${k}`]?.startsWith('Carte'), k);
    assert.ok(C.EXPLORE_NAMES[kind], kind);
  }
});

test('trésors enfouis : sur une plage, sous deux blocs, avec un butin de trésor', () => {
  let found = 0;
  for (let rx = -4; rx <= 4; rx++) for (let rz = -4; rz <= 4; rz++) {
    const p = planTreasure(g, rx, rz);
    if (!p) continue;
    found++;
    const h = g.getHeight(p.cx, p.cz);
    assert.ok(h > SEA_LEVEL && h <= SEA_LEVEL + 4, `hauteur ${h}`);
    assert.equal(p.chests[0].y, h - 2);
    assert.equal(p.chests[0].loot, 'tresor');
    assert.ok(p.cx >= rx * TREASURE_REGION && p.cx < (rx + 1) * TREASURE_REGION);
  }
  assert.ok(found > 3, `${found} trésors sur 81 régions`);
  assert.ok(LOOT_TABLES.tresor.entries.some((e) => e.item === 'diamant'));
  // Même seed, même trésor.
  const a = planTreasure(g, 1, 2), b = planTreasure(new TerrainGenerator(1337), 1, 2);
  assert.deepEqual(a && [a.cx, a.cz], b && [b.cx, b.cz]);
});

test('le lieu le plus proche, dans la première boîte qui en contient', () => {
  const calls = [];
  const structures = {
    find(kind, x0, z0, x1, z1) {
      calls.push(x1 - x0);
      return x1 - x0 >= 2 * C.SEARCH_RADII[1] ? [{ cx: 600, cz: 0 }, { cx: -500, cz: 100 }] : [];
    },
  };
  assert.deepEqual(C.nearestPlace(structures, 'tresor', 0, 0), { x: -500, z: 100 });
  assert.equal(calls.length, 2);
  assert.equal(C.nearestPlace(null, 'tresor', 0, 0), null);
  // Avec le vrai générateur, une carte au trésor trouve un trésor.
  const at = C.nearestPlace(g.structures, 'tresor', 0, 0);
  assert.ok(at && planTreasure(g, Math.floor(at.x / TREASURE_REGION), Math.floor(at.z / TREASURE_REGION)).cx === at.x);
});

function player(stack, structures) {
  const inv = new Map([[0, stack]]);
  return {
    position: { x: 0, y: 70, z: 0 }, selected: 0, world: { generator: { structures } },
    inventory: {
      get: (i) => inv.get(i) ?? null, set: (i, s) => inv.set(i, s),
      removeFrom: (i, n) => { const s = inv.get(i); s.count -= n; if (s.count <= 0) inv.delete(i); },
      add: (id, count, damage, ench, extra) => { for (let i = 1; i < 36; i++) if (!inv.get(i)) { inv.set(i, { id, count, ...(extra ?? {}) }); return 0; } return count; },
    },
    inv,
  };
}

test('déplier une carte : elle se lie à son lieu une fois pour toutes, la carte du monde trace le chemin', () => {
  const seen = [];
  const off = events.on('map:explore', (e) => seen.push(e));
  let calls = 0;
  const structures = { find: () => { calls++; return [{ cx: 120, cz: -340 }]; } };
  const p = player({ id: 'carte_pyramides', count: 1 }, structures);
  assert.ok(useItem({ player: p, item: getItem('carte_pyramides') }));
  assert.deepEqual(p.inv.get(0).map, { kind: 'pyramide', x: 120, z: -340 });
  assert.equal(seen[0].fresh, true);
  assert.equal(seen[0].name, 'Pyramide du désert');
  // Deuxième lecture : même lieu, pas de nouvelle recherche, pas de nouvelle animation.
  p.position.x = 5000;
  useItem({ player: p, item: getItem('carte_pyramides') });
  assert.equal(calls, 1);
  assert.equal(seen[1].fresh, false);
  assert.equal(seen[1].x, 120);
  // Une pile de plusieurs cartes : seule celle qu'on déplie se lie.
  const q = player({ id: 'carte_tresor', count: 3 }, structures);
  useItem({ player: q, item: getItem('carte_tresor') });
  assert.equal(q.inv.get(0).count, 2);
  assert.ok(!q.inv.get(0).map);
  assert.ok(q.inv.get(1).map);
  off();
});

test('rien à proximité : la carte le dit et reste vierge', () => {
  const seen = [];
  const off = events.on('map:nothing', (e) => seen.push(e));
  const p = player({ id: 'carte_carrieres', count: 1 }, { find: () => [] });
  assert.ok(useItem({ player: p, item: getItem('carte_carrieres') }));
  assert.equal(seen.length, 1);
  assert.ok(!p.inv.get(0).map);
  off();
});

test('le cartographe vend les cartes de lieux ; la carte au trésor se trouve dans les coffres', () => {
  const sold = JOB_TRADES.cartographe.flat().map((t) => t.get.id);
  for (const k of ['carte_carrieres', 'carte_pyramides', 'carte_sanctuaires']) assert.ok(sold.includes(k), k);
  assert.ok(['village', 'pyramide', 'temple'].some((t) => LOOT_TABLES[t].entries.some((e) => e.item === 'carte_tresor')));
});
