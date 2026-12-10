// Rampes de fer : bloc, recette, modèle, et glissade du joueur (descendre seulement).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
await import('../src/gameplay/index.js');
const { Player } = await import('../src/player/Player.js');
const { BLOCK, BLOCK_DEFS } = await import('../src/world/blocks.js');
const { findRecipe } = await import('../src/gameplay/crafting.js');
const { getItem } = await import('../src/items/items.js');
const { itemCategory } = await import('../src/items/categories.js');
const { modelBoxes, POLE, poleMask } = await import('../src/world/mesher.js');
const { collisionBoxes, selectionBoxes, placementFor } = await import('../src/world/behaviors.js');
const { canSurvive, settleAround } = await import('../src/gameplay/blocks-behaviors.js');
const { poleGrip, slideVelocity, POLE_MAX_SPEED, POLE_BRAKE_SPEED } = await import('../src/gameplay/rampes.js');
const { events } = await import('../src/events.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
const en = (await import('../src/lang/en.json', { with: { type: 'json' } })).default;

const RAMPE = BLOCK.RAMPE_FER, PIERRE = BLOCK.PIERRE, AIR = BLOCK.AIR;

/** Sol de pierre à Y = 0 ; rampes aux cellules données. */
function makeWorld(poles = []) {
  const set = new Set(poles.map(([x, y, z]) => `${x},${y},${z}`));
  const getBlock = (x, y, z) => (set.has(`${x},${y},${z}`) ? RAMPE : y <= 0 ? PIERRE : AIR);
  return {
    getBlock,
    isSolidAt: (x, y, z) => BLOCK_DEFS[getBlock(Math.floor(x), Math.floor(y), Math.floor(z))].solid,
    isChunkReadyAt: () => true,
  };
}
function makePlayer(world, y) {
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.frozen = false;
  p.updateTarget = () => {};
  p.updateActions = () => {};
  p.setMode('survie');
  p.position.set(0.5, y, 0.5);
  p.keys = new Set();
  return p;
}
const column = (h) => Array.from({ length: h }, (_, i) => [0, i + 1, 0]);

test('rampe de fer : objet, nom, catégorie et recette (3 blocs de fer à la verticale)', () => {
  assert.ok(getItem('rampe_fer'));
  assert.ok(fr['block.rampe_fer'] && en['block.rampe_fer']);
  assert.equal(itemCategory('rampe_fer'), 'fonctionnels');
  const F = 'bloc_fer';
  for (const col of [0, 1, 2]) {
    const g = Array(9).fill(null);
    g[col] = g[col + 3] = g[col + 6] = F;
    const r = findRecipe(g, 3, 3);
    assert.equal(r?.id, 'rampe_fer', `colonne ${col}`);
    assert.ok(r.count >= 4);
  }
  assert.notEqual(findRecipe([F, F, F, null, null, null, null, null, null], 3, 3)?.id, 'rampe_fer', 'pas à l\'horizontale');
});

test('rampe de fer : on la traverse, on la vise, modèle selon les voisins', () => {
  assert.equal(collisionBoxes(RAMPE).length, 0);
  assert.ok(selectionBoxes(RAMPE).length > 0);
  const def = BLOCK_DEFS[RAMPE];
  const alone = modelBoxes(def, POLE.floor).map((b) => b[6]);
  assert.ok(alone.includes('plate') && alone.includes('cap') && alone.includes('shaft'));
  assert.ok(!modelBoxes(def, POLE.up | POLE.down).some((b) => b[6] === 'plate'), 'pas de platine au milieu');
  const middle = modelBoxes(def, POLE.up | POLE.down).map((b) => b[6]);
  assert.deepEqual(middle.sort(), ['collar', 'shaft']);
  const w = makeWorld(column(3));
  const mask = (y) => poleMask((dx, dy, dz) => w.getBlock(dx, y + dy, dz));
  assert.equal(mask(1), POLE.up | POLE.floor, 'posée sur la pierre : la platine');
  assert.equal(mask(2), POLE.up | POLE.down);
  assert.equal(mask(3), POLE.down);
});

test('glissade : vitesse bornée, jamais vers le haut, freinage accroupi', () => {
  let v = 3;
  v = slideVelocity(v, 0.05);
  assert.ok(v <= 0, 'une vitesse vers le haut est annulée');
  for (let i = 0; i < 100; i++) v = slideVelocity(v, 0.05);
  assert.equal(v, -POLE_MAX_SPEED);
  for (let i = 0; i < 100; i++) v = slideVelocity(v, 0.05, true);
  assert.equal(v, -POLE_BRAKE_SPEED);
  assert.equal(poleGrip(makeWorld([[0, 1, 0]]), { x: 0.5, y: 1, z: 0.5 }), null, 'une rampe seule ne suffit pas');
  assert.ok(poleGrip(makeWorld(column(2)), { x: 0.5, y: 1, z: 0.5 }));
});

test('joueur : il glisse jusqu\'en bas sans dégâts, plus vite qu\'une échelle', () => {
  const world = makeWorld(column(30));
  const p = makePlayer(world, 30.5);
  const seen = [];
  const off = ['pole:grab', 'pole:land'].map((n) => events.on(n, (e) => seen.push([n, e])));
  let maxUp = -Infinity, t = 0;
  while (!p.onGround && t < 10) { p.step(0.05); t += 0.05; if (p.pole) maxUp = Math.max(maxUp, p.velocity.y); }
  off.forEach((f) => f());
  assert.ok(p.onGround && p.position.y < 1.01, `arrivé en bas (${p.position.y})`);
  assert.ok(t < 3.5, `descente rapide (${t.toFixed(2)} s pour 30 blocs)`);
  assert.ok(maxUp <= 0, 'jamais vers le haut');
  assert.equal(p.vitals.health, p.vitals.maxHealth ?? 20, 'aucun dégât de chute');
  assert.deepEqual(seen.map((s) => s[0]), ['pole:grab', 'pole:land']);
  assert.ok(seen[1][1].speed > 10);
});

test('joueur : avancer ou sauter ne fait pas monter ; sauter lâche la barre', () => {
  const world = makeWorld(column(40));
  const p = makePlayer(world, 35);
  p.step(0.05);
  assert.ok(p.pole, 'agrippé');
  p.keys = new Set(['KeyW']);
  const y0 = p.position.y;
  for (let i = 0; i < 10; i++) { p.step(0.05); assert.ok(p.velocity.y <= 0); }
  assert.ok(p.position.y < y0, 'avancer ne fait pas grimper');
  p.keys = new Set(['Space']);
  p.step(0.05);
  assert.equal(p.pole, null, 'le saut lâche la barre');
  assert.ok(p.velocity.y <= 0, 'lâcher ne propulse pas vers le haut');
  // Au pied de la barre, un saut ne s'y accroche pas en montant.
  const q = makePlayer(makeWorld(column(10)), 1);
  q.onGround = true;
  q.keys = new Set(['Space']);
  q.step(0.05);
  assert.equal(q.pole, null);
  assert.ok(q.velocity.y > 0);
});

test('joueur : le corps enlace la barre (derrière elle selon le regard)', () => {
  const p = makePlayer(makeWorld(column(40)), 38);
  p.yaw = 0; // regarde vers −z : la barre est devant
  for (let i = 0; i < 8; i++) p.step(0.05);
  assert.ok(Math.abs(p.position.x - 0.6) < 0.05, `${p.position.x}`);
  assert.ok(p.position.z > 0.85 && p.position.z < 1.0, `${p.position.z}`);
});

test('rampe de fer : posée sur un bloc ou une rampe ; casser le bas fait tomber la colonne (comme le bambou)', () => {
  const set = new Map();
  const world = {
    getBlock: (x, y, z) => set.get(`${x},${y},${z}`) ?? (y <= 0 ? PIERRE : AIR),
    setBlock(x, y, z, n) { set.set(`${x},${y},${z}`, n); return true; },
    isChunkReadyAt: () => true,
  };
  assert.ok(canSurvive(world, RAMPE, 0, 1, 0), 'sur la pierre');
  assert.ok(!canSurvive(world, RAMPE, 0, 5, 0), 'pas dans le vide');
  for (let y = 1; y <= 6; y++) world.setBlock(0, y, 0, RAMPE);
  assert.ok(canSurvive(world, RAMPE, 0, 6, 0), 'sur une autre rampe');
  world.setBlock(0, 2, 0, AIR);
  settleAround(world, 0, 2, 0, RAMPE, false);
  assert.equal(world.getBlock(0, 1, 0), RAMPE, 'le pied reste');
  for (let y = 3; y <= 6; y++) assert.equal(world.getBlock(0, y, 0), AIR, `rampe ${y} tombée`);
});
