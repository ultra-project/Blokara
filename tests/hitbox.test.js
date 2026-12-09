// Formes visées et étouffement des blocs non pleins (contour, portillon ouvert, petits blocs traversables).
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
await import('../src/gameplay/index.js');
const { BLOCK_BY_KEY, BLOCK_DEFS, withState } = await import('../src/world/blocks.js');
const { selectionBoxes, collisionBoxes, FULL } = await import('../src/world/behaviors.js');
const { outlineBoxes, unionBox, pointInBoxes } = await import('../src/player/Player.js');

test('contour : la forme entière (escalier en deux boîtes, enclume en une boîte englobante)', () => {
  const stairs = selectionBoxes(BLOCK_BY_KEY.escaliers_chene);
  assert.equal(outlineBoxes(stairs).length, 2);
  const anvil = selectionBoxes(BLOCK_BY_KEY.enclume);
  assert.ok(anvil.length > 2);
  const [u] = outlineBoxes(anvil);
  assert.deepEqual(u, unionBox(anvil));
  assert.ok(u[4] - u[1] > 0.9, 'le contour de l\'enclume va du pied au plateau');
});

test('portillon ouvert : on vise les battants rabattus, pas le portillon fermé', () => {
  const closed = BLOCK_BY_KEY.portillon_chene;
  const open = withState(closed, { open: true });
  assert.notDeepEqual(selectionBoxes(open), selectionBoxes(closed));
  assert.deepEqual(collisionBoxes(open), []);
});

test('petit bloc traversable (cornichon de mer) : sélection ajustée, pas un cube plein', () => {
  const n = BLOCK_BY_KEY.cornichon_mer;
  assert.equal(BLOCK_DEFS[n].solid, false);
  assert.notEqual(selectionBoxes(n), FULL);
  const u = unionBox(selectionBoxes(n));
  assert.ok(u[4] < 0.6);
});

test('étouffement : seulement si l\'œil est dans une boîte de collision', () => {
  const top = withState(BLOCK_BY_KEY.dalle_chene, { type: 'top' });
  assert.equal(pointInBoxes(collisionBoxes(top), 0.5, 0.25, 0.5), false); // sous une dalle haute
  assert.equal(pointInBoxes(collisionBoxes(top), 0.5, 0.75, 0.5), true);
  const door = withState(BLOCK_BY_KEY.porte_chene, { open: false });
  assert.equal(pointInBoxes(collisionBoxes(door), 0.5, 0.6, 0.4), false); // dans l'encadrement
});
