// Mannequin d'armurier : bloc de deux de haut, armure exposée, poses, casse qui rend l'armure.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BASES, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import { useBlock, placementFor, selectionBoxes, collisionBoxes } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import { iconBoxes } from '../src/items/icons.js';
import { Inventory } from '../src/items/Inventory.js';
import { events } from '../src/events.js';
import {
  snapYaw, dressMannequin, undressMannequin, slotAtHeight, slotFor, nextPose, POSES, lowerOf,
} from '../src/gameplay/mannequin.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const M = BASES.mannequin.first;
const LOWER = withState(M, { half: 'lower' }), UPPER = withState(M, { half: 'upper' });

function makeWorld() {
  const blocks = new Map();
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) blocks.set(`${x},63,${z}`, BASES.pierre.first);
  return {
    blocks,
    getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) { blocks.set(`${x},${y},${z}`, n); return true; },
  };
}

function makePlayer(world, bes) {
  const inventory = new Inventory(36);
  return {
    world, blockEntities: bes, inventory, selected: 0, creative: false, yaw: 0.4, position: { x: 0.5, y: 64, z: 4 },
    target: null, drops: [],
    get selectedStack() { return this.inventory.get(this.selected); },
    spawnDrop(x, y, z, s) { this.drops.push(s); },
  };
}

test('mannequin : bloc, noms, recette, 4 cases, forme', () => {
  assert.ok(fr['block.mannequin'] && en['block.mannequin']);
  assert.equal(BLOCK_DEFS[LOWER].model, 'mannequin');
  assert.equal(CONTAINER_TYPES[LOWER], 'mannequin');
  const be = new BlockEntities().ensure(0, 64, 0, LOWER);
  assert.equal(be.slots.length, 4);
  const r = RECIPES.shaped.find((x) => x.result.id === 'mannequin');
  assert.ok(r && Object.values(r.key).includes('baton') && Object.values(r.key).includes('dalle_pierre_lisse'));
  // Le terrain ne dessine que le socle ; on vise toute la hauteur, on ne bute que sur le socle.
  assert.equal(modelBoxes(BLOCK_DEFS[LOWER]).length, 1);
  assert.equal(modelBoxes(BLOCK_DEFS[UPPER]).length, 0);
  assert.equal(selectionBoxes(LOWER)[0][4], 1);
  assert.ok(selectionBoxes(UPPER).length && collisionBoxes(UPPER).length === 0);
  assert.ok(iconBoxes(BLOCK_DEFS[M]).length > 5);
});

test('mannequin : pose sur deux blocs, tourné vers le joueur', () => {
  const w = makeWorld();
  const writes = placementFor({ world: w, num: M, x: 0, y: 64, z: 0, yaw: 0.4 });
  assert.deepEqual(writes.map((p) => [p.y, BLOCK_DEFS[p.num].state.half]), [[64, 'lower'], [65, 'upper']]);
  w.setBlock(0, 66, 2, BASES.pierre.first);
  assert.equal(placementFor({ world: w, num: M, x: 0, y: 65, z: 2, yaw: 0 }), null, 'pas de place au-dessus');
  assert.equal(placementFor({ world: w, num: M, x: 1, y: 70, z: 1, yaw: 0 }), null, 'rien dessous');
  assert.ok(Math.abs(snapYaw(0.4) - Math.PI / 8) < 1e-9);
  assert.ok(Math.abs(snapYaw(-0.1)) < 1e-9);
  assert.ok(snapYaw(-Math.PI / 2) > 0);
  assert.deepEqual(lowerOf(UPPER, 2, 65, 3), [2, 64, 3]);
});

test('mannequin : habiller, échanger, reprendre selon la hauteur, poses', () => {
  const be = { slots: [null, null, null, null] };
  assert.equal(slotFor({ id: 'pomme' }), -1);
  assert.equal(dressMannequin(be, { id: 'pomme', count: 1 }), null);
  assert.deepEqual(dressMannequin(be, { id: 'casque_fer', count: 1 }), { slot: 0, previous: null });
  assert.equal(dressMannequin(be, { id: 'casque_diamant', count: 1 }).previous.id, 'casque_fer');
  dressMannequin(be, { id: 'bottes_fer', count: 1 });
  assert.equal(slotAtHeight(1.7), 0);
  assert.equal(slotAtHeight(0.1), 3);
  assert.equal(undressMannequin(be, 0.1).stack.id, 'bottes_fer');
  assert.equal(undressMannequin(be, 0.1).stack.id, 'casque_diamant', 'rien en bas : la plus haute');
  assert.equal(undressMannequin(be), null);
  const p = { pose: POSES.length - 1 };
  assert.equal(nextPose(p), 0);
});

test('mannequin : clic droit (armure, main vide, pose) et casse qui rend l\'armure', () => {
  const w = makeWorld();
  const bes = new BlockEntities();
  const pl = makePlayer(w, bes);
  globalThis.blokara = { player: pl, world: w };
  const seen = [];
  const offs = ['mannequin:place', 'mannequin:dress', 'mannequin:undress', 'mannequin:pose', 'mannequin:break'].map((n) => events.on(n, (e) => seen.push([n, e])));
  try {
    w.setBlock(0, 64, 0, LOWER); w.setBlock(0, 65, 0, UPPER);
    events.emit('block:place', { x: 0, y: 64, z: 0, num: LOWER, by: 'player', world: w });
    const be = bes.get(0, 64, 0);
    assert.ok(Math.abs(be.yaw - Math.PI / 8) < 1e-9);
    // Plastron tenu : il va sur le mannequin (clic sur la moitié haute), la main se vide.
    pl.inventory.set(0, { id: 'plastron_fer', count: 1 });
    assert.ok(useBlock({ world: w, player: pl, x: 0, y: 65, z: 0, num: UPPER }));
    assert.equal(be.slots[1].id, 'plastron_fer');
    assert.equal(pl.inventory.get(0), null);
    // Un autre plastron : échange.
    pl.inventory.set(0, { id: 'plastron_or', count: 1 });
    useBlock({ world: w, player: pl, x: 0, y: 64, z: 0, num: LOWER });
    assert.equal(be.slots[1].id, 'plastron_or');
    assert.equal(pl.inventory.get(0).id, 'plastron_fer');
    // Un objet quelconque : rien (on peut poser contre).
    pl.inventory.set(0, { id: 'pomme', count: 3 });
    assert.equal(useBlock({ world: w, player: pl, x: 0, y: 64, z: 0, num: LOWER }), false);
    // Main vide : on reprend le plastron, puis (nu) il change de pose.
    pl.inventory.set(0, null);
    pl.target = { hit: { x: 0.5, y: 0.3, z: 0.5 } };
    assert.ok(useBlock({ world: w, player: pl, x: 0, y: 65, z: 0, num: UPPER }));
    assert.equal(pl.inventory.get(0).id, 'plastron_or');
    pl.inventory.set(0, null);
    useBlock({ world: w, player: pl, x: 0, y: 65, z: 0, num: UPPER });
    assert.equal(be.pose, 1);
    // Casse : l'armure tombe, l'entité disparaît, une seule animation.
    pl.inventory.set(0, { id: 'casque_fer', count: 1 });
    useBlock({ world: w, player: pl, x: 0, y: 65, z: 0, num: UPPER });
    w.setBlock(0, 65, 0, 0);
    events.emit('block:break', { x: 0, y: 65, z: 0, num: UPPER, by: 'player', world: w });
    events.emit('block:break', { x: 0, y: 64, z: 0, num: LOWER, by: 'physics' });
    assert.deepEqual(pl.drops.map((s) => s.id), ['casque_fer']);
    assert.equal(bes.get(0, 64, 0), null);
    assert.deepEqual(seen.map(([n]) => n), ['mannequin:place', 'mannequin:dress', 'mannequin:dress', 'mannequin:undress', 'mannequin:pose', 'mannequin:dress', 'mannequin:break']);
  } finally {
    offs.forEach((f) => f());
    delete globalThis.blokara;
  }
});
