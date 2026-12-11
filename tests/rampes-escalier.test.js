// Rampes d'escalier : rampante au-dessus d'une marche, droite ailleurs, raccords et rampe double.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK_BY_KEY, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { railingShape, decodeRailing, railingBoxes, END } from '../src/world/railing.js';
import { placeRailing } from '../src/gameplay/rampesEscalier.js';

const rail = (st) => withState(BLOCK_BY_KEY.rampe_escalier_chene, st);
const stair = withState(BLOCK_BY_KEY.escaliers_chene, { facing: 'n', half: 'bottom' });
function world(blocks) {
  const m = new Map(blocks.map(([x, y, z, n]) => [`${x},${y},${z}`, n]));
  return { getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0 };
}

test('rampe : rampante sur une marche, droite au sol, raccords', () => {
  // Deux marches montant vers le nord, rampe sur le bord ouest de chacune.
  const w = world([[0, 0, 0, stair], [0, 1, -1, stair], [0, 1, 0, rail({ facing: 'w' })], [0, 2, -1, rail({ facing: 'w' })]]);
  const at = (x, y, z) => (dx, dy, dz) => w.getBlock(x + dx, y + dy, z + dz);
  const low = decodeRailing(railingShape(BLOCK_DEFS[rail({ facing: 'w' })], at(0, 1, 0)));
  assert.ok(low.slope);
  assert.equal(low.climb, 'n');
  assert.equal(low.top, END.cont);
  assert.equal(low.bottom, END.post);
  const flat = decodeRailing(railingShape(BLOCK_DEFS[rail({ facing: 'w' })], () => 0));
  assert.equal(flat.slope, false);
  for (const key of Object.keys(BLOCK_BY_KEY).filter((k) => k.startsWith('rampe_escalier_'))) {
    const d = BLOCK_DEFS[withState(BLOCK_BY_KEY[key], { facing: 'e' })];
    const boxes = railingBoxes(d, 1 | (END.newel << 4) | (END.post << 6));
    assert.ok(boxes.length > 5, key);
    for (const b of boxes) assert.ok(b.slice(0, 6).every(Number.isFinite), key);
  }
});

test('rampe : pose sur le flanc d\'une marche, puis rampe double', () => {
  const w = world([[0, 0, 0, stair]]);
  const out = placeRailing({ world: w, num: BLOCK_BY_KEY.rampe_escalier_chene, x: 1, y: 0, z: 0, face: { x: 1, y: 0, z: 0 }, hit: { x: 1, y: 0.5, z: 0.5 }, target: { x: 0, y: 0, z: 0, num: stair } });
  assert.deepEqual([out[0].x, out[0].y, out[0].z], [0, 1, 0]);
  assert.equal(BLOCK_DEFS[out[0].num].state.facing, 'e');
  const w2 = world([[0, 0, 0, stair], [0, 1, 0, out[0].num]]);
  const again = placeRailing({ world: w2, num: BLOCK_BY_KEY.rampe_escalier_chene, x: 0, y: 1, z: 0, face: { x: 0, y: 1, z: 0 }, hit: { x: 0.1, y: 1, z: 0.5 }, target: { x: 0, y: 0, z: 0, num: stair } });
  assert.equal(BLOCK_DEFS[again[0].num].state.double, true);
  assert.ok(again[0].restate);
});

test('rampe : coins de balcon, posés ou formés tout seuls', async () => {
  const { cellEdges } = await import('../src/world/railing.js');
  const { withEdge } = await import('../src/gameplay/rampesEscalier.js');
  // Deuxième rampe sur un bord perpendiculaire de la même case : angle, poteau unique.
  const corner = withEdge(rail({ facing: 'n' }), 'w');
  assert.deepEqual(new Set(cellEdges(BLOCK_DEFS[corner], () => 0)), new Set(['n', 'w']));
  const nEdge = decodeRailing(railingShape(BLOCK_DEFS[rail({ facing: 'n' })], () => 0, 'n', ['n', 'w'], 'n'));
  const wEdge = decodeRailing(railingShape(BLOCK_DEFS[rail({ facing: 'w' })], () => 0, 'w', ['n', 'w'], 'n'));
  assert.ok([nEdge.lo, nEdge.hi].includes(END.post));
  assert.ok([wEdge.lo, wEdge.hi].includes(END.cont), 'la main courante file jusqu\'au poteau d\'angle');
  // Coin formé seul : rampe nord en (0,0), rampe ouest en (0,1) → la case (0,0) prend aussi le bord ouest.
  const w = world([[0, 0, 0, rail({ facing: 'n' })], [0, 0, 1, rail({ facing: 'w' })]]);
  const edges = cellEdges(BLOCK_DEFS[rail({ facing: 'n' })], (dx, dy, dz) => w.getBlock(dx, dy, dz));
  assert.deepEqual(new Set(edges), new Set(['n', 'w']));
  // Et la rampe ouest (0,1) se raccorde à ce coin au lieu de se fermer par un poteau.
  const g = (dx, dy, dz) => w.getBlock(dx, dy + 0, 1 + dz);
  const s = decodeRailing(railingShape(BLOCK_DEFS[rail({ facing: 'w' })], g));
  assert.ok([s.lo, s.hi].includes(END.cont));
  assert.equal(withEdge(withEdge(withEdge(rail({ facing: 'n' }), 'e'), 's'), 'w'), null, 'pas plus de trois bords');
});
