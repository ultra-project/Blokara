// Postes de travail en 3D (stationModels.js) et leurs animations (render/stationAnimations.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, withState, blockFromStateKey } from '../src/world/blocks.js';
import { modelBoxes, buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import { CHUNK_HEIGHT } from '../src/world/constants.js';
import { collisionBoxes, placementFor, useBlock } from '../src/world/behaviors.js';
import { STATION_MODELS, STATION_VARIANT } from '../src/world/stationModels.js';
import { StationAnimations, stationFrame, splitStation, heatColor, FORGE } from '../src/render/stationAnimations.js';
import { stationPixel } from '../src/items/icons.js';
import { events } from '../src/events.js';

const KEYS = { table_forge: 'smithing', table_cartographie: 'cartography', table_archerie: 'fletching', metier_a_tisser: 'loom' };
const num = (k, f = 'n') => withState(BLOCK[k.toUpperCase()], { facing: f });
const mesh = (n) => { const p = new Uint16Array(PAD * PAD * CHUNK_HEIGHT); p[paddedIndex(0, 0, 0)] = n; return buildChunkMesh(p, 0, 0, null).solid; };

test('les postes ne sont plus des blocs pleins : modèle orienté, boîtes dans le bloc, variante par pièce', () => {
  for (const [key, model] of Object.entries(KEYS)) {
    const def = BLOCK_DEFS[num(key)];
    assert.equal(def.model, model, key);
    assert.equal(def.fullCube, false, key);
    assert.equal(BLOCK_DEFS[blockFromStateKey(key)].key, key, 'anciennes sauvegardes');
    for (const f of ['n', 'e', 's', 'w']) {
      for (const b of modelBoxes(BLOCK_DEFS[num(key, f)])) for (let i = 0; i < 6; i++) assert.ok(b[i] >= -1e-9 && b[i] <= 1 + 1e-9, `${key} ${f} ${b[6]}`);
      const m = mesh(num(key, f));
      const kind = STATION_MODELS[model].kind;
      for (let i = 0; i < m.info.length; i += 3) {
        const v = Math.floor(m.info[i] / 64);
        assert.ok(v >= STATION_VARIANT + 16 * kind && v < STATION_VARIANT + 16 * (kind + 1), `${key} variante ${v}`);
      }
    }
    const [p] = placementFor({ num: BLOCK[key.toUpperCase()], x: 0, y: 0, z: 0, yaw: 0, world: { getBlock: () => 0 } });
    assert.equal(BLOCK_DEFS[p.num].state.facing, 's', `${key} tourné vers le joueur`);
    assert.equal(collisionBoxes(p.num).length, 1);
  }
});

test('clic droit sur cartographie, archerie, métier : le poste s\'anime', () => {
  const seen = [];
  const off = events.on('station:play', (e) => seen.push(e.num));
  for (const key of ['table_cartographie', 'table_archerie', 'metier_a_tisser']) assert.equal(useBlock({ x: 0, y: 0, z: 0, num: num(key), world: {} }), true);
  off();
  assert.equal(seen.length, 3);
});

function stationWorld(n) {
  const hidden = new Set();
  return { hidden, getBlock: (x, y, z) => (x === 0 && y === 0 && z === 0 ? n : 0), setHidden: (x, y, z, h) => { if (h) hidden.add(`${x},${y},${z}`); else hidden.delete(`${x},${y},${z}`); return null; } };
}

test('forge : la pièce forgée se joue à la fermeture, quatre coups, trempe, la case réapparaît', () => {
  const n = num('table_forge', 'e');
  const world = stationWorld(n);
  const got = [];
  const a = new StationAnimations({ world, events: { emit: (k, e) => got.push(k) } });
  a.forge({ kind: 'table_forge', id: 'epee_equitine', x: 0, y: 0, z: 0 });
  assert.equal(a.closed({ x: 5, y: 0, z: 0 }), null);
  const r = a.closed({ x: 0, y: 0, z: 0 });
  assert.ok(r);
  assert.deepEqual(r.made, ['epee_equitine']);
  for (let t = 0; t < FORGE.end + 0.5; t += 1 / 60) a.update(1 / 60);
  assert.equal(got.filter((k) => k === 'forge:hit').length, 4);
  assert.ok(got.includes('forge:quench') && got.includes('forge:dunk'));
  assert.equal(a.count, 0);
  assert.equal(world.hidden.size, 0);
  // Chaleur : du blanc-jaune au violet de l'équitine.
  assert.ok(heatColor(1)[2] > 0.5 && heatColor(0)[2] > heatColor(0)[0]);
});

test('chaque animation va au bout, sans laisser de case masquée', () => {
  for (const key of ['table_cartographie', 'table_archerie', 'metier_a_tisser']) {
    for (const f of ['n', 'e', 's', 'w']) {
      const n = num(key, f);
      const world = stationWorld(n);
      const a = new StationAnimations({ world });
      assert.ok(a.play({ x: 0, y: 0, z: 0, num: n }), key);
      assert.ok(world.hidden.has('0,0,0'));
      for (let t = 0; t < 3; t += 1 / 30) a.update(1 / 30);
      assert.equal(a.count, 0, `${key} ${f}`);
      assert.equal(world.hidden.size, 0);
    }
  }
});

test('repères : la navette reste entre les montants, le marteau bascule sur son manche, pièces découpées', () => {
  for (const f of ['n', 'e', 's', 'w']) {
    const loom = BLOCK_DEFS[num('metier_a_tisser', f)];
    const F = stationFrame(loom);
    assert.ok(F.shuttleRange[0] < 0 && F.shuttleRange[1] > 0, f);
    const parts = splitStation(mesh(loom.num), loom, { shuttle: ['lshuttle'], beater: ['lbeater'] });
    assert.ok(parts.shuttle.idx.length >= 6 * 4 && parts[''].idx.length > parts.shuttle.idx.length);
    const forge = BLOCK_DEFS[num('table_forge', f)];
    const H = stationFrame(forge);
    const d = [H.head[0] - H.pivots.hammer[0], H.head[2] - H.pivots.hammer[2]];
    assert.ok(H.axes.hammer[2] * d[0] - H.axes.hammer[0] * d[1] > 0, `marteau ${f}`);
  }
});

test('icônes : les fils de chaîne du métier sont ajourés', () => {
  assert.equal(stationPixel(3, 3, 2, 5, 9), null);
  assert.ok(stationPixel(3, 3, 2, 4, 9));
  assert.ok(stationPixel(0, 1, 0, 1, 3));
});
