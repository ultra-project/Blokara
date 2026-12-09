// Abattage à la hache (gameplay/abattage.js) et chute de l'arbre (render/treeFall.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK } from '../src/world/blocks.js';
import { events } from '../src/events.js';
import { findTree, fellTree, isTreeLog, isTreeLeaf } from '../src/gameplay/abattage.js';
import { TreeFalls, bindTreeFalls, tipModel, tipAcceleration } from '../src/render/treeFall.js';

const GROUND = 60;

/** Monde minimal : sol d'herbe plein jusqu'à GROUND, le reste à la demande. */
function fakeWorld() {
  const cells = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    cells,
    getBlock(x, y, z) {
      const v = cells.get(k(x, y, z));
      if (v !== undefined) return v;
      return y <= GROUND ? BLOCK.BLOC_HERBE : BLOCK.AIR;
    },
    setBlock(x, y, z, id) { cells.set(k(x, y, z), id); return true; },
    getSkyLight: () => 15,
    getBlockLight: () => 0,
  };
}

/** Chêne : tronc de `h` bûches posé sur le sol en (x, z), boule de feuilles en haut. */
function oak(world, x, z, h = 5) {
  for (let y = GROUND + 1; y <= GROUND + h; y++) world.setBlock(x, y, z, BLOCK.BUCHE_CHENE);
  for (let dy = h - 2; dy <= h + 1; dy++) {
    const r = dy > h - 1 ? 1 : 2;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      const y = GROUND + dy;
      if (world.getBlock(x + dx, y, z + dz) === BLOCK.AIR) world.setBlock(x + dx, y, z + dz, BLOCK.FEUILLES_CHENE);
    }
  }
}

function fakePlayer(world, { tool = 'hache', creative = false } = {}) {
  const drops = [];
  return {
    world, creative, selected: 0, drops, wear: 0,
    position: { x: 0.5, y: GROUND + 1, z: -3.5 },
    heldItem: tool ? { key: `${tool}_fer`, tool: { type: tool, level: 2 } } : null,
    selectedStack: tool ? { id: `${tool}_fer`, count: 1 } : null,
    spawnDrop(x, y, z, s) { drops.push({ x, y, z, ...s }); },
    useDurability(_i, n) { this.wear += n; },
    vitals: { addExhaustion() {} },
  };
}

/** Casse « à la main » le pied du tronc puis appelle fellTree, comme Player.breakTarget. */
function chop(player, x, y, z) {
  const id = player.world.getBlock(x, y, z);
  player.world.setBlock(x, y, z, BLOCK.AIR);
  return fellTree(player, x, y, z, id);
}

test('bûches et feuilles reconnues', () => {
  assert.ok(isTreeLog(BLOCK.BUCHE_CHENE));
  assert.ok(!isTreeLog(BLOCK.BUCHE_ECORCEE_CHENE), 'bûche écorcée : bois de construction');
  assert.ok(!isTreeLog(BLOCK.PLANCHES_CHENE));
  assert.ok(isTreeLeaf(BLOCK.FEUILLES_CHENE));
  assert.ok(!isTreeLeaf(BLOCK.BLOC_HERBE));
});

test('casser le pied du tronc : tout l\'arbre est trouvé (bûches et feuillage)', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  w.setBlock(0, GROUND + 1, 0, BLOCK.AIR);
  const tree = findTree(w, 0, GROUND + 1, 0, BLOCK.BUCHE_CHENE);
  assert.ok(tree);
  assert.equal(tree.logs.length, 4);
  assert.ok(tree.leaves.length > 30);
});

test('couper au milieu du tronc : le haut tombe, la souche reste', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 7);
  const p = fakePlayer(w, { creative: true });
  const tree = chop(p, 0, GROUND + 3, 0);
  assert.ok(tree, 'le haut de l\'arbre tombe');
  assert.equal(tree.logs.length, 4);
  assert.ok(tree.logs.every((b) => b.y > GROUND + 3));
  for (let y = GROUND + 1; y <= GROUND + 2; y++) assert.equal(w.getBlock(0, y, 0), BLOCK.BUCHE_CHENE, 'souche intacte');
  for (let y = GROUND + 3; y <= GROUND + 9; y++) assert.equal(w.getBlock(0, y, 0), BLOCK.AIR, 'plus rien ne flotte');
});

test('couper tout en haut (rien au-dessus) ne fait rien tomber', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  w.setBlock(0, GROUND + 5, 0, BLOCK.AIR);
  assert.equal(findTree(w, 0, GROUND + 5, 0, BLOCK.BUCHE_CHENE), null);
});

test('tronc 2 × 2 enfoncé de façon inégale dans le sol : un seul coup fait tomber l\'arbre', () => {
  const w = fakeWorld();
  const H = 10;
  for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    for (let y = GROUND + 1; y <= GROUND + H; y++) w.setBlock(dx, y, dz, BLOCK.BUCHE_ACAJOU);
  }
  // Racines : deux colonnes descendent dans le sol meuble.
  w.setBlock(1, GROUND, 0, BLOCK.BUCHE_ACAJOU); w.setBlock(1, GROUND - 1, 0, BLOCK.BUCHE_ACAJOU);
  w.setBlock(0, GROUND, 1, BLOCK.BUCHE_ACAJOU);
  for (let dx = -3; dx <= 4; dx++) for (let dz = -3; dz <= 4; dz++) w.setBlock(dx, GROUND + H + 1, dz, BLOCK.FEUILLES_ACAJOU);
  const p = fakePlayer(w);
  const tree = chop(p, 0, GROUND + 1, 0);
  assert.ok(tree);
  assert.equal(tree.logs.length, 4 * H - 1, 'les quatre colonnes partent');
  for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) assert.equal(w.getBlock(dx, GROUND + 1, dz), BLOCK.AIR);
  assert.equal(w.getBlock(1, GROUND, 0), BLOCK.BUCHE_ACAJOU, 'les racines sous terre restent');
});

test('un pilier de bûches sans feuilles (construction) ne tombe pas', () => {
  const w = fakeWorld();
  for (let y = GROUND + 1; y <= GROUND + 6; y++) w.setBlock(4, y, 4, BLOCK.BUCHE_CHENE);
  w.setBlock(4, GROUND + 1, 4, BLOCK.AIR);
  assert.equal(findTree(w, 4, GROUND + 1, 4, BLOCK.BUCHE_CHENE), null);
});

test('l\'arbre voisin garde son tronc et ses feuilles', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  oak(w, 4, 0, 5); // couronnes qui se touchent
  w.setBlock(0, GROUND + 1, 0, BLOCK.AIR);
  const tree = findTree(w, 0, GROUND + 1, 0, BLOCK.BUCHE_CHENE);
  assert.ok(tree);
  assert.ok(tree.logs.every((b) => b.x === 0), 'aucune bûche du voisin');
  assert.ok(!tree.leaves.some((b) => b.x >= 3), 'les feuilles qui touchent le tronc voisin restent');
});

test('sans hache : seule la bûche cassée part', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  const p = fakePlayer(w, { tool: 'pioche' });
  assert.equal(chop(p, 0, GROUND + 1, 0), null);
  assert.equal(w.getBlock(0, GROUND + 2, 0), BLOCK.BUCHE_CHENE);
  const bare = fakePlayer(w, { tool: null, creative: true });
  w.setBlock(0, GROUND + 1, 0, BLOCK.BUCHE_CHENE);
  assert.equal(chop(bare, 0, GROUND + 1, 0), null, 'en Créatif aussi, il faut une hache');
});

test('à la hache (Survie, sans animation) : l\'arbre disparaît, les bûches tombent en objets, la hache s\'use', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  const p = fakePlayer(w);
  const tree = chop(p, 0, GROUND + 1, 0);
  assert.ok(tree);
  for (const b of [...tree.logs, ...tree.leaves]) assert.equal(w.getBlock(b.x, b.y, b.z), BLOCK.AIR);
  assert.equal(p.drops.filter((d) => d.id === 'buche_chene').length, 4);
  assert.equal(p.wear, 4);
});

test('à la hache en Créatif : l\'arbre tombe, sans objets ni usure', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 5);
  const p = fakePlayer(w, { creative: true });
  assert.ok(chop(p, 0, GROUND + 1, 0));
  assert.equal(p.drops.length, 0);
  assert.equal(p.wear, 0);
});

test('bascule : un arbre haut accélère vers le côté de la coupe', () => {
  const blocks = [];
  for (let y = 0; y < 6; y++) blocks.push({ a: -0.5, b: y + 0.5, c: 0, m: 1 });
  const m = tipModel(blocks);
  assert.ok(tipAcceleration(m, 0) > 0);
  assert.ok(tipAcceleration(m, 1.2) > tipAcceleration(m, 0.2), 'plus il penche, plus il tombe vite');
});

test('animation : l\'arbre bascule, touche le sol, se brise, et chaque bloc rend ses objets couché à terre', () => {
  const w = fakeWorld();
  oak(w, 0, 0, 6);
  const p = fakePlayer(w); // le joueur est au sud (z < 0) : l'arbre tombe vers le nord (z > 0)
  const seen = [];
  const falls = new TreeFalls({ world: w, events: { emit: (n, e) => seen.push([n, e]) } });
  const unbind = bindTreeFalls(events, falls);
  try {
    const tree = chop(p, 0, GROUND + 1, 0);
    assert.ok(tree);
    assert.equal(falls.count, 1);
    assert.equal(p.drops.length, 0, 'rien n\'est rendu avant que l\'arbre se brise');
    let t = 0;
    while (falls.count && t < 12) { falls.update(1 / 60); t += 1 / 60; }
    assert.equal(falls.count, 0, 'animation terminée');
    assert.ok(t > 1 && t < 8, `durée réaliste (${t.toFixed(2)} s)`);
    const names = seen.map(([n]) => n);
    for (const n of ['tree:creak', 'tree:crash', 'tree:shatter']) assert.ok(names.includes(n), n);
    const logs = p.drops.filter((d) => d.id === 'buche_chene');
    assert.equal(logs.length, 6 - 1, 'une bûche par bloc (le pied a été cassé à part)');
    // Couché vers le nord, au ras du sol.
    assert.ok(Math.max(...logs.map((d) => d.z)) > 3, 'les bûches finissent loin du pied, du côté de la chute');
    for (const d of logs) assert.ok(d.y < GROUND + 3, `bûche au sol (y = ${d.y.toFixed(2)})`);
  } finally {
    unbind();
  }
});
