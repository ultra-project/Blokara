// Mobilier (lot 3b) : pancartes (pose, écriture), étagères, cadres, pot de fleurs, tableaux, bannières,
// coussins, échafaudage, paille ; recettes, onglet Créatif et noms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BLOCK_BY_KEY, BASES, withState } from '../src/world/blocks.js';
import { useBlock, placementFor, collisionBoxes, selectionBoxes } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import '../src/gameplay/index.js';
import { setMachineBlockEntities } from '../src/gameplay/voltite-machines.js';
import { paintingMotif } from '../src/gameplay/mobilier.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { itemCategory } from '../src/items/categories.js';
import { ITEMS } from '../src/items/items.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const FLOOR = 60;
const Y = FLOOR + 1;

function makeWorld() {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -1; cx <= 0; cx++) {
    for (let cz = -1; cz <= 0; cz++) {
      const data = new Uint16Array(S * S * H);
      for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
        for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
      }
      const chunk = new Chunk(cx, cz);
      chunk.setData(data, computeChunkLight(data));
      world.chunks.set(world.key(cx, cz), chunk);
      world.light.stitch(cx, cz);
      chunk.lit = true;
    }
  }
  const be = new BlockEntities();
  setMachineBlockEntities(be);
  globalThis.blokara = { world, entities: { spawnItem: () => {} } };
  return { world, be };
}
const num = (key, state = {}) => withState(BLOCK_BY_KEY[key], state);
const st = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].state;
function fakePlayer(stack) {
  const slots = [stack ? { ...stack } : null];
  return {
    selected: 0, creative: false, position: { x: 0, y: Y, z: 0 }, dropped: [],
    get selectedStack() { return slots[0]; },
    get heldItem() { return slots[0] ? ITEMS[slots[0].id] : null; },
    inventory: { removeFrom(i, n) { slots[i].count -= n; if (slots[i].count <= 0) slots[i] = null; }, set(i, s) { slots[i] = s; }, add() { return 1; } },
    spawnDrop(x, y, z, s) { this.dropped.push({ ...s }); },
  };
}
const use = (world, player, x, y, z) => useBlock({ world, player, x, y, z, num: world.getBlock(x, y, z) });

const WOODS = ['chene', 'epicea', 'bouleau', 'acajou', 'acacia', 'chene_noir', 'cerisier', 'bambou', 'carmin', 'biscornu', 'erable', 'saule', 'sylvelune'];
const OTHERS = ['banniere_rouge', 'banniere_blanche', 'coussin_gris', 'coussin_noir', 'pot_fleurs', 'vase_decore', 'tableau', 'cadre', 'cadre_luisant',
  'echafaudage', 'botte_paille', 'lit_paille'];

test('mobilier : chaque bois a sa pancarte, sa pancarte suspendue et son étagère ; tout est nommé et rangé', () => {
  const keys = [...WOODS.flatMap((w) => [`pancarte_${w}`, `pancarte_suspendue_${w}`, `etagere_${w}`]), ...OTHERS];
  for (const k of keys) {
    assert.ok(BASES[k], k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `noms de ${k}`);
    assert.ok(['fonctionnels', 'decoration'].includes(itemCategory(k)), `onglet de ${k} : ${itemCategory(k)}`);
  }
  assert.equal(fr['block.pancarte_chene'], 'Pancarte en chêne');
  assert.equal(fr['block.banniere_grise'], 'Bannière grise');
  assert.equal(fr['block.coussin_vert_clair'], 'Coussin vert clair');
});

test('recettes du mobilier', () => {
  const P = 'planches_chene';
  assert.deepEqual(findRecipe([P, P, P, P, P, P, null, 'baton', null], 3, 3), { id: 'pancarte_chene', count: 3 });
  const L = 'buche_ecorcee_bouleau';
  assert.deepEqual(findRecipe([L, L, L, null, null, null, L, L, L], 3, 3), { id: 'etagere_bouleau', count: 6 });
  const W = 'laine_cyan';
  assert.equal(findRecipe([W, W, W, W, W, W, null, 'baton', null], 3, 3)?.id, 'banniere_cyan');
  assert.equal(findRecipe(['brique', null, 'brique', null, 'brique', null], 3, 2)?.id, 'pot_fleurs');
  assert.equal(findRecipe(['baton', 'baton', 'baton', 'baton', 'cuir', 'baton', 'baton', 'baton', 'baton'], 3, 3)?.id, 'cadre');
});

test('pancartes : contre un mur ou debout, et l\'écriture s\'ouvre à la pose', () => {
  const { world } = makeWorld();
  const n = BLOCK_BY_KEY.pancarte_chene;
  const wall = placementFor({ world, num: n, x: 0, y: Y, z: 0, face: { x: 0, y: 0, z: -1 }, yaw: 0 });
  assert.deepEqual([BLOCK_DEFS[wall[0].num].state.mur, BLOCK_DEFS[wall[0].num].state.facing], [true, 'n']);
  const floor = placementFor({ world, num: n, x: 0, y: Y, z: 0, face: { x: 0, y: 1, z: 0 }, yaw: 0 });
  assert.deepEqual([BLOCK_DEFS[floor[0].num].state.mur, BLOCK_DEFS[floor[0].num].state.facing], [false, 's']);
  let edits = 0;
  const off = events.on('sign:edit', () => edits++);
  world.setBlock(0, Y, 0, floor[0].num);
  events.emit('block:place', { x: 0, y: Y, z: 0, num: floor[0].num, by: 'player' });
  assert.ok(use(world, fakePlayer(null), 0, Y, 0));
  off();
  assert.equal(edits, 2);
  assert.ok(CONTAINER_TYPES[floor[0].num], 'le texte vit dans une entité de bloc');
  assert.deepEqual(collisionBoxes(floor[0].num), [], 'on passe à travers');
  assert.ok(selectionBoxes(floor[0].num).length > 0);
});

test('cadre et étagère : on expose des objets et on les reprend', () => {
  const { world, be } = makeWorld();
  world.setBlock(0, Y, 0, num('cadre', { facing: 'n' }));
  const p = fakePlayer({ id: 'diamant', count: 5 });
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(p.selectedStack.count, 4);
  assert.equal(be.get(0, Y, 0).slots[0].id, 'diamant');
  assert.ok(use(world, p, 0, Y, 0), 'cadre plein : rien ne change');
  assert.equal(p.selectedStack.count, 4);
  const hand = fakePlayer(null);
  assert.ok(use(world, hand, 0, Y, 0));
  assert.deepEqual(hand.dropped, [{ id: 'diamant', count: 1 }]);

  world.setBlock(2, Y, 0, num('etagere_chene', { facing: 'n' }));
  const q = fakePlayer({ id: 'pomme', count: 9 });
  for (let i = 0; i < 5; i++) use(world, q, 2, Y, 0);
  assert.equal(be.get(2, Y, 0).slots.filter(Boolean).length, 3);
  assert.equal(q.selectedStack.count, 6);
});

test('pot de fleurs : une fleur, puis on la reprend', () => {
  const { world } = makeWorld();
  world.setBlock(0, Y, 0, num('pot_fleurs'));
  assert.ok(BASES.pot_fleurs.states.plante.includes('coquelicot'));
  assert.ok(BASES.pot_fleurs.states.plante.includes('pousse_chene'));
  const p = fakePlayer({ id: 'coquelicot', count: 1 });
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).plante, 'coquelicot');
  assert.equal(use(world, fakePlayer({ id: 'diamant', count: 1 }), 0, Y, 0), false);
  const hand = fakePlayer(null);
  assert.ok(use(world, hand, 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).plante, 'vide');
  assert.deepEqual(hand.dropped, [{ id: 'coquelicot', count: 1 }]);
});

test('tableaux, bannières, échafaudage : pose et modèles', () => {
  const { world } = makeWorld();
  assert.equal(placementFor({ world, num: BLOCK_BY_KEY.tableau, x: 0, y: Y, z: 0, face: { x: 0, y: 1, z: 0 }, yaw: 0 }), null, 'pas au sol');
  const w = placementFor({ world, num: BLOCK_BY_KEY.tableau, x: 3, y: Y, z: 1, face: { x: 1, y: 0, z: 0 }, yaw: 0 });
  assert.equal(BLOCK_DEFS[w[0].num].state.facing, 'e');
  assert.equal(BLOCK_DEFS[w[0].num].state.motif, paintingMotif(3, Y, 1));
  const motifs = new Set();
  for (let x = 0; x < 40; x++) motifs.add(paintingMotif(x, Y, x * 3));
  assert.ok(motifs.size >= 6, 'des motifs variés');
  for (const k of ['banniere_rouge', 'coussin_gris', 'pot_fleurs', 'vase_decore', 'echafaudage', 'lit_paille', 'etagere_chene', 'pancarte_suspendue_chene', 'cadre']) {
    assert.ok(modelBoxes(BLOCK_DEFS[BLOCK_BY_KEY[k]]).length > 0, k);
  }
  assert.ok(BLOCK_DEFS[BLOCK_BY_KEY.echafaudage].climbable);
  const tall = modelBoxes(BLOCK_DEFS[num('banniere_rouge', { mur: false })]);
  assert.ok(Math.max(...tall.map((b) => b[4])) > 1.5, 'la bannière debout fait deux blocs de haut');
});
