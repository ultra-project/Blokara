// Établi en 3D (modèle 'workbench' : plateau, pieds, tiroir, presse, étagère, outils posés).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, withState, blockFromStateKey } from '../src/world/blocks.js';
import { modelBoxes, buildChunkMesh, PAD, paddedIndex, WORKBENCH_VARIANT, WORKBENCH_ROLE, sawRole } from '../src/world/mesher.js';
import { CHUNK_HEIGHT } from '../src/world/constants.js';
import { collisionBoxes, selectionBoxes, placementFor } from '../src/world/behaviors.js';
import { workbenchPixel } from '../src/items/icons.js';

const ETABLI = BLOCK.ETABLI;

test("l'établi n'est plus un bloc plein : plateau de 4 sur quatre pieds, outils dessus", () => {
  const def = BLOCK_DEFS[ETABLI];
  assert.equal(def.model, 'workbench');
  assert.equal(def.fullCube, false);
  const boxes = modelBoxes(def);
  const names = boxes.map((b) => b[6]);
  assert.equal(names.filter((n) => n === 'wleg').length, 4);
  for (const n of ['wtop', 'wdrawer', 'wjaw', 'wshelf', 'wstock', 'wiron', 'whandle', 'wsquare', 'wsaw']) assert.ok(names.includes(n), n);
  const top = boxes.find((b) => b[6] === 'wtop');
  assert.deepEqual(top.slice(0, 6).map((v) => v * 16), [0, 11, 0, 16, 15, 16]);
  for (const b of boxes) for (let i = 0; i < 6; i++) assert.ok(b[i] >= 0 && b[i] <= 1, `${b[6]} reste dans le bloc`);
  assert.deepEqual(collisionBoxes(ETABLI).map((b) => b.map((v) => v * 16)), [[0, 0, 0, 16, 15, 16]]);
  assert.deepEqual(selectionBoxes(ETABLI).map((b) => b.map((v) => v * 16)), [[0, 0, 0, 16, 16, 16]]);
});

test("l'établi posé a son tiroir tourné vers le joueur ; les anciennes sauvegardes restent des établis", () => {
  const [p] = placementFor({ num: ETABLI, x: 0, y: 0, z: 0, yaw: 0, world: { getBlock: () => 0 } });
  assert.equal(BLOCK_DEFS[p.num].key, 'etabli');
  assert.equal(BLOCK_DEFS[p.num].state.facing, 's');
  assert.equal(BLOCK_DEFS[blockFromStateKey('etabli')].key, 'etabli');
  // Le tiroir est sur la façade : au nord pour facing = n, au sud pour facing = s.
  const drawer = (f) => modelBoxes(BLOCK_DEFS[withState(ETABLI, { facing: f })]).find((b) => b[6] === 'wdrawer');
  assert.ok(drawer('n')[2] < 0.2 && drawer('s')[5] > 0.8);
});

test('pièces envoyées au shader : variante 16 + rôle, façade du tiroir, scie effilée vers la pointe', () => {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  for (const [i, f] of ['n', 'e', 's', 'w'].entries()) {
    padded.fill(0);
    padded[paddedIndex(0, 0, 0)] = withState(ETABLI, { facing: f });
    const mesh = buildChunkMesh(padded, 0, 0, null).solid;
    const vars = new Set();
    for (let k = 0; k < mesh.info.length; k += 3) vars.add(Math.floor(mesh.info[k] / 64));
    assert.ok([...vars].every((v) => v >= WORKBENCH_VARIANT), `facing ${f}`);
    assert.ok(vars.has(WORKBENCH_VARIANT + WORKBENCH_ROLE.drawerFront));
    assert.ok(vars.has(WORKBENCH_VARIANT + WORKBENCH_ROLE.jawFront));
    const saw = sawRole(modelBoxes(BLOCK_DEFS[withState(ETABLI, { facing: f })])) - WORKBENCH_ROLE.sawTip;
    assert.ok(saw >= 0 && saw < 16, `pointe de scie ${saw} (${i})`);
    assert.ok(vars.has(WORKBENCH_VARIANT + WORKBENCH_ROLE.sawTip + saw));
  }
  // Pointe à l'opposé du manche : z = 4 pour facing = n (manche de 11 à 13).
  assert.equal(sawRole(modelBoxes(BLOCK_DEFS[withState(ETABLI, { facing: 'n' })])) - WORKBENCH_ROLE.sawTip, 4);
});

test("icône : laiton de la poignée du tiroir, dents de la scie ajourées", () => {
  const base = [0.61, 0.42, 0.23];
  const pull = workbenchPixel(WORKBENCH_ROLE.drawerFront, 2, 7, 9, base);
  assert.ok(pull[0] > 0.8 && pull[2] < 0.4);
  assert.equal(workbenchPixel(WORKBENCH_ROLE.sawTip + 4, 2, 5, 5, base), null);
  assert.ok(workbenchPixel(WORKBENCH_ROLE.sawTip + 4, 2, 10, 8, base));
});
