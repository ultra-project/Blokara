// Blocs non cubiques (jalon 3) : formes de collision, pose orientée, portes, supports, connexions,
// recettes de construction et maillage de chaque modèle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT, BASES, withState, stateOf } from '../src/world/blocks.js';
import { collisionBoxes, selectionBoxes, placementFor, useBlock, blockBroken } from '../src/world/behaviors.js';
import { lookFacing } from '../src/gameplay/blocks-behaviors.js';
import { findRecipe, smeltResult, blockDrops } from '../src/gameplay/crafting.js';
import { events } from '../src/events.js';
import { buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y } from '../src/world/constants.js';

/** Monde minimal en mémoire. */
function makeWorld() {
  const m = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    getBlock: (x, y, z) => m.get(k(x, y, z)) ?? BLOCK.AIR,
    setBlock(x, y, z, id) { if (id === BLOCK.AIR) m.delete(k(x, y, z)); else m.set(k(x, y, z), id); return true; },
  };
}

/** Pose comme Player.placeBlock : règles de pose puis écriture et événement. */
function place(world, num, x, y, z, { face = { x: 0, y: 1, z: 0 }, hit = { x: 0.5, y: 1, z: 0.5 }, yaw = 0 } = {}) {
  const ctx = { world, num, x, y, z, face, hit, yaw, target: { x: x - face.x, y: y - face.y, z: z - face.z, num: world.getBlock(x - face.x, y - face.y, z - face.z) } };
  const writes = placementFor(ctx);
  if (!writes) return null;
  for (const w of writes) world.setBlock(w.x, w.y, w.z, w.num);
  for (const w of writes) events.emit('block:place', { x: w.x, y: w.y, z: w.z, num: w.num, by: 'player' });
  return writes;
}
function breakAt(world, x, y, z) {
  const num = world.getBlock(x, y, z);
  world.setBlock(x, y, z, BLOCK.AIR);
  events.emit('block:break', { x, y, z, num, by: 'player' });
  blockBroken({ world, x, y, z, num });
}
const maxY = (boxes) => Math.max(...boxes.map((b) => b[4]));
const YAW = { n: 0, w: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 };

test('collisions : dalle basse, haute, double', () => {
  const bottom = collisionBoxes(BLOCK.DALLE_PIERRE);
  assert.equal(bottom.length, 1);
  assert.deepEqual(bottom[0].slice(0, 6), [0, 0, 0, 1, 0.5, 1]);
  assert.deepEqual(collisionBoxes(withState(BLOCK.DALLE_PIERRE, { type: 'top' }))[0].slice(0, 6), [0, 0.5, 0, 1, 1, 1]);
  assert.equal(maxY(collisionBoxes(withState(BLOCK.DALLE_CHENE, { type: 'double' }))), 1);
});

test('collisions : porte ouverte ≠ fermée, portillon ouvert traversable, barrière à 1,5 bloc', () => {
  const closed = withState(BLOCK.PORTE_CHENE, { facing: 'n', open: false });
  const open = withState(closed, { open: true });
  assert.notDeepEqual(collisionBoxes(closed), collisionBoxes(open));
  const [c] = collisionBoxes(closed);
  assert.ok(Math.abs((c[5] - c[2]) - 3 / 16) < 1e-9, 'épaisseur 3/16');
  assert.equal(collisionBoxes(withState(BLOCK.PORTILLON_CHENE, { open: true })).length, 0);
  assert.equal(maxY(collisionBoxes(BLOCK.PORTILLON_CHENE)), 1.5);
  assert.equal(maxY(collisionBoxes(BLOCK.BARRIERE_CHENE)), 1.5);
  // Plantes et torches : pas de collision, mais visables.
  assert.equal(collisionBoxes(BLOCK.COQUELICOT).length, 0);
  assert.ok(selectionBoxes(BLOCK.COQUELICOT).length > 0);
  assert.ok(maxY(selectionBoxes(BLOCK.TORCHE)) < 1);
});

test('escaliers : orientés selon le regard, à l\'envers en visant le haut d\'une face', () => {
  const w = makeWorld();
  for (const [dir, yaw] of Object.entries(YAW)) {
    assert.equal(lookFacing(yaw), dir);
    const [p] = place(w, BLOCK.ESCALIERS_PIERRE, 0, 64, 0, { yaw });
    assert.equal(stateOf(p.num).facing, dir);
    assert.equal(stateOf(p.num).half, 'bottom');
  }
  const [top] = place(w, BLOCK.ESCALIERS_PIERRE, 5, 64, 0, { face: { x: 1, y: 0, z: 0 }, hit: { x: 1, y: 0.8, z: 0.5 } });
  assert.equal(stateOf(top.num).half, 'top');
});

test('dalles : haute ou basse selon le point visé, dalle sur dalle = double', () => {
  const w = makeWorld();
  const [low] = place(w, BLOCK.DALLE_PIERRE, 0, 64, 0, { face: { x: 1, y: 0, z: 0 }, hit: { x: 1, y: 0.3, z: 0.5 } });
  assert.equal(stateOf(low.num).type, 'bottom');
  const [high] = place(w, BLOCK.DALLE_PIERRE, 2, 64, 0, { face: { x: 1, y: 0, z: 0 }, hit: { x: 1, y: 0.7, z: 0.5 } });
  assert.equal(stateOf(high.num).type, 'top');
  // Clic sur le dessus de la dalle basse : elle devient double (écrite directement).
  const r = placementFor({ world: w, num: BLOCK.DALLE_PIERRE, x: 0, y: 65, z: 0, face: { x: 0, y: 1, z: 0 }, hit: { x: 0.5, y: 0.5, z: 0.5 }, yaw: 0,
    target: { x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0) } });
  assert.equal(r, null);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).type, 'double');
  assert.equal(w.getBlock(0, 65, 0), BLOCK.AIR);
});

test('torches, échelles : contre la face visée, seulement sur un bloc solide', () => {
  const w = makeWorld();
  w.setBlock(0, 64, 0, BLOCK.PIERRE);
  // Clic sur la face est de la pierre : torche murale tournée vers l'est.
  const [t] = place(w, BLOCK.TORCHE, 1, 64, 0, { face: { x: 1, y: 0, z: 0 } });
  assert.equal(stateOf(t.num).facing, 'e');
  const [f] = place(w, BLOCK.TORCHE, 0, 65, 0);
  assert.equal(stateOf(f.num).facing, 'floor');
  const [l] = place(w, BLOCK.ECHELLE, 0, 64, 1, { face: { x: 0, y: 0, z: 1 } });
  assert.equal(stateOf(l.num).facing, 's');
  // Contre une plante (pas un support) : refusé.
  w.setBlock(5, 64, 0, BLOCK.COQUELICOT);
  assert.equal(place(w, BLOCK.ECHELLE, 6, 64, 0, { face: { x: 1, y: 0, z: 0 } }), null);
  // Casser le support fait tomber la torche murale, l'échelle et la torche du dessus.
  breakAt(w, 0, 64, 0);
  assert.equal(w.getBlock(1, 64, 0), BLOCK.AIR);
  assert.equal(w.getBlock(0, 64, 1), BLOCK.AIR);
  assert.equal(w.getBlock(0, 65, 0), BLOCK.AIR);
});

test('portes : deux blocs, ouverture des deux moitiés, casse de l\'autre moitié', () => {
  const w = makeWorld();
  w.setBlock(0, 63, 0, BLOCK.PIERRE);
  const writes = place(w, BLOCK.PORTE_CHENE, 0, 64, 0, { yaw: YAW.e });
  assert.equal(writes.length, 2);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).half, 'lower');
  assert.equal(stateOf(w.getBlock(0, 65, 0)).half, 'upper');
  assert.equal(stateOf(w.getBlock(0, 65, 0)).facing, 'e');
  assert.ok(useBlock({ world: w, x: 0, y: 65, z: 0, num: w.getBlock(0, 65, 0) }));
  assert.equal(stateOf(w.getBlock(0, 64, 0)).open, true);
  assert.equal(stateOf(w.getBlock(0, 65, 0)).open, true);
  breakAt(w, 0, 65, 0);
  assert.equal(w.getBlock(0, 64, 0), BLOCK.AIR);
  // Sans sol : pas de porte.
  assert.equal(place(w, BLOCK.PORTE_CHENE, 5, 64, 5), null);
});

test('trappes et portillons s\'ouvrent ; lit et fleur haute sur deux blocs', () => {
  const w = makeWorld();
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) w.setBlock(x, 63, z, BLOCK.BLOC_HERBE);
  const [tr] = place(w, BLOCK.TRAPPE_CHENE, 0, 64, 0);
  useBlock({ world: w, x: 0, y: 64, z: 0, num: tr.num });
  assert.equal(stateOf(w.getBlock(0, 64, 0)).open, true);
  const [g] = place(w, BLOCK.PORTILLON_CHENE, 1, 64, 0, { yaw: YAW.s });
  assert.equal(stateOf(g.num).facing, 's');
  useBlock({ world: w, x: 1, y: 64, z: 0, num: g.num, player: { yaw: YAW.n } });
  assert.equal(stateOf(w.getBlock(1, 64, 0)).open, true);
  assert.equal(collisionBoxes(w.getBlock(1, 64, 0)).length, 0);

  const bed = place(w, BLOCK.LIT, -1, 64, 1, { yaw: YAW.n });
  assert.equal(bed.length, 2);
  assert.equal(stateOf(w.getBlock(-1, 64, 0)).part, 'head');
  breakAt(w, -1, 64, 1);
  assert.equal(w.getBlock(-1, 64, 0), BLOCK.AIR);

  const fl = place(w, BLOCK.TOURNESOL, 2, 64, 2);
  assert.equal(fl.length, 2);
  breakAt(w, 2, 63, 2); // la terre sous la plante
  assert.equal(w.getBlock(2, 64, 2), BLOCK.AIR);
  assert.equal(w.getBlock(2, 65, 2), BLOCK.AIR);
});

test('plantes sur herbe ou terre, cultures sur terre labourée', () => {
  const w = makeWorld();
  w.setBlock(0, 63, 0, BLOCK.PIERRE);
  w.setBlock(1, 63, 0, BLOCK.BLOC_HERBE);
  w.setBlock(2, 63, 0, BLOCK.TERRE_LABOUREE);
  assert.equal(place(w, BLOCK.COQUELICOT, 0, 64, 0), null);
  assert.ok(place(w, BLOCK.COQUELICOT, 1, 64, 0));
  assert.equal(place(w, BLOCK.CULTURE_BLE, 1, 65, 0), null);
  assert.ok(place(w, BLOCK.CULTURE_BLE, 2, 64, 0));
  assert.equal(place(w, BLOCK.CACTUS, 1, 64, 5), null);
});

test('barrières et vitres : connexions dans l\'état (collision) et mises à jour des voisins', () => {
  const w = makeWorld();
  place(w, BLOCK.BARRIERE_CHENE, 0, 64, 0);
  assert.equal(collisionBoxes(w.getBlock(0, 64, 0)).length, 1);
  place(w, BLOCK.BARRIERE_CHENE, 1, 64, 0);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).east, true, 'le voisin se raccorde');
  assert.equal(stateOf(w.getBlock(1, 64, 0)).west, true);
  assert.equal(collisionBoxes(w.getBlock(0, 64, 0)).length, 2);
  place(w, BLOCK.VITRE, 5, 64, 0);
  w.setBlock(5, 64, 1, BLOCK.PIERRE);
  events.emit('block:place', { x: 5, y: 64, z: 1, num: BLOCK.PIERRE, by: 'player' });
  assert.equal(stateOf(w.getBlock(5, 64, 0)).south, true);
  breakAt(w, 1, 64, 0);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).east, false);
});

test('bûches et neige : axe selon la face, couches empilées', () => {
  const w = makeWorld();
  const [b] = place(w, BLOCK.BUCHE_EPICEA, 0, 64, 0, { face: { x: -1, y: 0, z: 0 } });
  assert.equal(stateOf(b.num).axis, 'x');
  w.setBlock(3, 63, 0, BLOCK.PIERRE);
  place(w, BLOCK.COUCHE_NEIGE, 3, 64, 0);
  const again = placementFor({ world: w, num: BLOCK.COUCHE_NEIGE, x: 3, y: 64, z: 0, face: { x: 0, y: 1, z: 0 }, hit: { x: 0.5, y: 0.1, z: 0.5 }, yaw: 0 });
  assert.equal(stateOf(again[0].num).layers, 2);
});

const g = (...c) => c.map((x) => x ?? null);

test('recettes de construction', () => {
  const p = 'planches_epicea', s = 'baton';
  assert.deepEqual(findRecipe(g('buche_epicea', null, null, null), 2, 2), { id: 'planches_epicea', count: 4 });
  assert.deepEqual(findRecipe(g(null, p, null, p), 2, 2), { id: 'baton', count: 4 }, 'bâtons avec toutes les planches');
  assert.deepEqual(findRecipe(g(p, null, null, p, p, null, p, p, p), 3, 3), { id: 'escaliers_epicea', count: 4 });
  assert.deepEqual(findRecipe(g(null, null, null, p, p, p, null, null, null), 3, 3), { id: 'dalle_epicea', count: 6 });
  assert.deepEqual(findRecipe(g(p, p, null, p, p, null, p, p, null), 3, 3), { id: 'porte_epicea', count: 3 });
  assert.deepEqual(findRecipe(g(p, p, p, p, p, p, null, null, null), 3, 3), { id: 'trappe_epicea', count: 2 });
  assert.deepEqual(findRecipe(g(p, s, p, p, s, p, null, null, null), 3, 3), { id: 'barriere_epicea', count: 3 });
  assert.deepEqual(findRecipe(g(s, p, s, s, p, s, null, null, null), 3, 3), { id: 'portillon_epicea', count: 1 });
  const v = 'verre';
  assert.deepEqual(findRecipe(g(v, v, v, v, v, v, null, null, null), 3, 3), { id: 'vitre', count: 16 });
  assert.deepEqual(findRecipe(g('laine_blanche', 'colorant_rouge', null, null), 2, 2), { id: 'laine_rouge', count: 1 });
  assert.deepEqual(findRecipe(g('coquelicot', null, null, null), 2, 2), { id: 'colorant_rouge', count: 1 });
  const b = 'livre', o = 'planches_chene';
  assert.deepEqual(findRecipe(g(o, o, o, b, b, b, o, o, o), 3, 3), { id: 'bibliotheque', count: 1 });
  assert.deepEqual(findRecipe(g(s, null, s, s, s, s, s, null, s), 3, 3), { id: 'echelle', count: 3 });
  const f = 'lingot_fer';
  assert.deepEqual(findRecipe(g(f, f, f, f, f, f, f, f, f), 3, 3), { id: 'bloc_fer', count: 1 });
  assert.deepEqual(findRecipe(g('bloc_fer', null, null, null), 2, 2), { id: 'lingot_fer', count: 9 });
  const w = 'laine_bleue';
  assert.deepEqual(findRecipe(g(w, w, w, o, p, o, null, null, null), 3, 3), { id: 'lit', count: 1 });
  assert.equal(smeltResult('sable_rouge'), 'verre');
  assert.equal(smeltResult('buche_cerisier'), 'charbon_de_bois');
});

test('butin : bibliothèque → livres, feuilles → pousse de la bonne essence', () => {
  assert.deepEqual(blockDrops(BLOCK.BIBLIOTHEQUE, null), [{ id: 'livre', count: 3 }]);
  const drops = blockDrops(BLOCK.FEUILLES_BOULEAU, null, () => 0);
  assert.ok(drops.some((d) => d.id === 'pousse_bouleau'));
  assert.ok(!drops.some((d) => d.id === 'pomme'));
  assert.ok(blockDrops(BLOCK.FEUILLES_CHENE, null, () => 0).some((d) => d.id === 'pomme'));
  assert.deepEqual(blockDrops(BLOCK.HERBE_HAUTE, null, () => 0.9), []);
});

/** Maille un chunk contenant les blocs donnés ([x, y, z, num] en coordonnées locales). */
function meshOf(blocks, floor = BLOCK.PIERRE) {
  const padded = new Uint16Array(PAD * PAD * H);
  for (let x = -1; x <= S; x++) for (let z = -1; z <= S; z++) padded[paddedIndex(x, 63, z)] = floor;
  for (const [x, y, z, num] of blocks) padded[paddedIndex(x, y, z)] = num;
  return buildChunkMesh(padded, 0, 0, null);
}
function assertFinite(mesh, label) {
  for (const part of [mesh.solid, mesh.water]) {
    for (const k of ['pos', 'nor', 'col', 'info', 'lit']) {
      for (const v of part[k]) assert.ok(Number.isFinite(v), `${label} : ${k} non fini`);
    }
    const nv = part.pos.length / 3;
    for (const i of part.idx) assert.ok(i < nv, `${label} : indice hors limites`);
  }
}

test('maillage : un bloc de chaque base, sans erreur ni NaN, géométrie non vide', () => {
  const empty = meshOf([]);
  const base = empty.solid.idx.length;
  for (const b of Object.values(BASES)) {
    if (b.key === 'air') continue;
    const mesh = meshOf([[8, 64, 8, b.first]]);
    assertFinite(mesh, b.key);
    assert.ok(mesh.solid.idx.length + mesh.water.idx.length > base, `${b.key} : rien n'est dessiné`);
  }
});

test('maillage : tous les états ensemble, sans erreur ni NaN', () => {
  const blocks = [];
  let i = 0;
  for (let num = 1; num < BLOCK_COUNT; num++, i++) {
    const slot = i % 64, layer = Math.floor(i / 64);
    blocks.push([(slot % 8) * 2, 64 + layer * 2, Math.floor(slot / 8) * 2, num]);
  }
  assertFinite(meshOf(blocks), 'tous les états');
});

test('liquides : pas de face entre deux eaux, surface plus basse quand le niveau baisse', () => {
  const src = meshOf([[4, 64, 4, BLOCK.EAU], [5, 64, 4, BLOCK.EAU]]);
  const one = meshOf([[4, 64, 4, BLOCK.EAU]]);
  assert.ok(src.water.idx.length < one.water.idx.length * 2, 'faces internes supprimées');
  const low = meshOf([[4, 64, 4, withState(BLOCK.EAU, { level: 7 })]]);
  const top = (m) => Math.max(...Array.from(m.water.pos).filter((_, k) => k % 3 === 1));
  assert.ok(top(low) < top(one));
  const fall = meshOf([[4, 64, 4, withState(BLOCK.EAU, { level: 3, falling: true })]]);
  assert.equal(top(fall), 65);
  void BLOCK_DEFS; void MIN_Y;
});
