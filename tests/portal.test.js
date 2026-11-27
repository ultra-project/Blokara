// Portail de la Fournaise : détection du cadre, allumage, extinction, construction, recherche.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { findFrame, tryLight, buildPortal, findNearbyPortal } from '../src/gameplay/portal.js';
import { neighborChanged } from '../src/world/behaviors.js';
import '../src/gameplay/portal.js';

function fakeWorld() {
  const m = new Map();
  const w = {
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) {
      if (n) m.set(`${x},${y},${z}`, n); else m.delete(`${x},${y},${z}`);
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const num = w.getBlock(x + dx, y + dy, z + dz);
        if (num) neighborChanged({ world: w, x: x + dx, y: y + dy, z: z + dz, num });
      }
      return true;
    },
    count: (key) => [...m.values()].filter((n) => BLOCK_DEFS[n].key === key).length,
  };
  return w;
}

function frame(w, x0, y0, z0, W = 4, H = 5, axis = 'x') {
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) {
    if (i === 0 || i === W - 1 || j === 0 || j === H - 1) {
      w.setBlock(axis === 'x' ? x0 + i : x0, y0 + j, axis === 'z' ? z0 + i : z0, BLOCK.OBSIDIENNE);
    }
  }
}

test('cadre 4×5 : détection et allumage', () => {
  const w = fakeWorld();
  frame(w, 0, 10, 0);
  const f = findFrame(w, 1, 11, 0, 'x');
  assert.deepEqual(f, { axis: 'x', x0: 1, y0: 11, z0: 0, w: 2, h: 3 });
  assert.ok(tryLight(w, 2, 13, 0));
  assert.equal(w.count('portail_fournaise'), 6);
});

test('cadre selon Z, cadre plus grand, cadre incomplet refusé', () => {
  const w = fakeWorld();
  frame(w, 0, 0, 0, 6, 7, 'z');
  assert.ok(tryLight(w, 0, 2, 2));
  assert.equal(w.count('portail_fournaise'), 4 * 5);
  const w2 = fakeWorld();
  frame(w2, 0, 0, 0);
  w2.setBlock(3, 2, 0, 0); // un trou dans le montant droit
  assert.equal(tryLight(w2, 1, 1, 0), null);
});

test('casser le cadre éteint tout le portail', () => {
  const w = fakeWorld();
  frame(w, 0, 0, 0);
  tryLight(w, 1, 1, 0);
  assert.equal(w.count('portail_fournaise'), 6);
  w.setBlock(0, 2, 0, 0);
  assert.equal(w.count('portail_fournaise'), 0);
});

test('construction à l’arrivée et recherche d’un portail proche', () => {
  const w = fakeWorld();
  buildPortal(w, 10, 70, 10, 'x');
  assert.equal(w.count('portail_fournaise'), 6);
  assert.equal(w.count('obsidienne') >= 10, true);
  assert.deepEqual(findNearbyPortal(w, 14, 12, 16, 0, 127), { x: 11, y: 70, z: 10 });
  assert.equal(findNearbyPortal(w, 60, 60, 16, 0, 127), null);
});
