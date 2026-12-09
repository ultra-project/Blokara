// Table d'enchantement animée (render/enchantTable.js) et lueur des objets enchantés (render/enchantGlint.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { ParticleSystem, SHAPE, rune } from '../src/render/particles.js';
import { EnchantTables, CHARGE_TIME, BURST_TIME, MAX_RIGS, poseEnchantBook, buildEnchantBook } from '../src/render/enchantTable.js';
import { addGlint, removeGlint, isEnchanted } from '../src/render/enchantGlint.js';

function fakeWorld(blocks) {
  const map = new Map(blocks.map(([x, y, z, n]) => [`${x},${y},${z}`, n]));
  return {
    getBlock: (x, y, z) => map.get(`${x},${y},${z}`) ?? 0,
    getSkyLight: () => 15, getBlockLight: () => 0, isSolidAt: () => false,
  };
}

function setup(extra = []) {
  const world = fakeWorld([[3, 10, 2, BLOCK.TABLE_ENCHANTEMENT], ...extra]);
  const scene = new THREE.Scene();
  const particles = new ParticleSystem({ scene, world });
  const eye = { x: 1.5, y: 11.6, z: 1.5 };
  const tables = new EnchantTables({ scene, world: () => world, particles, eye: () => eye });
  return { world, scene, particles, eye, tables };
}

test('rune : forme de particule entre 5 et 6, glyphe codé dans la partie décimale', () => {
  for (const n of [0, 1, 31, 63, 64]) {
    const s = rune(n);
    assert.ok(s > SHAPE.RUNE && s < SHAPE.RUNE + 1);
    assert.equal(Math.floor((s - SHAPE.RUNE) * 64), n & 63);
  }
});

test('table d\'enchantement : le balayage trouve la table et y pose un livre', () => {
  const { tables, scene } = setup();
  for (let i = 0; i < 20; i++) tables.update(0.05);
  assert.equal(tables.rigs.size, 1);
  const rig = tables.rigs.get('3,10,2');
  assert.ok(rig && rig.root.parent === scene);
  // Joueur tout près : le livre s'ouvre et des runes volent.
  for (let i = 0; i < 60; i++) tables.update(0.05);
  assert.ok(rig.open > 0.6, `ouverture ${rig.open}`);
});

test('runes des bibliothèques : elles retombent dans le livre', () => {
  const { tables, particles } = setup([[5, 10, 2, BLOCK.BIBLIOTHEQUE], [1, 11, 2, BLOCK.BIBLIOTHEQUE]]);
  for (let i = 0; i < 20; i++) tables.update(0.05);
  const rig = tables.rigs.get('3,10,2');
  assert.equal(rig.shelves.length, 2);
  particles.pool.clear();
  tables.runeTo(rig, 5.5, 10.5, 2.5, 1.2);
  const b = tables.bookPoint(rig);
  for (let i = 0; i < 119; i++) particles.pool.update(0.01);
  const p = particles.pool.position;
  assert.ok(Math.abs(p[0] - b.x) < 0.1 && Math.abs(p[1] - b.y) < 0.15 && Math.abs(p[2] - b.z) < 0.1, `rune en ${p[0]},${p[1]},${p[2]}`);
});

test('transe : appel, libération (colonne, ondes) puis fin', () => {
  const { tables, particles } = setup();
  for (let i = 0; i < 20; i++) tables.update(0.05);
  tables.enchant(3, 10, 2, 1);
  const rig = tables.rigs.get('3,10,2');
  assert.ok(rig.burst);
  const before = particles.pool.spawned;
  for (let t = 0; t < CHARGE_TIME + 0.1; t += 0.05) tables.update(0.05);
  assert.ok(rig.burst.released);
  assert.ok(rig.pillar.visible && rig.waves[0].visible);
  assert.ok(particles.pool.spawned - before > 150, 'beaucoup de runes et d\'éclats');
  for (let t = 0; t < BURST_TIME + 0.2; t += 0.05) tables.update(0.05);
  assert.equal(rig.burst, null);
  assert.ok(!rig.pillar.visible);
});

test('au plus MAX_RIGS livres ; une table cassée perd son livre', () => {
  const blocks = [];
  for (let i = 0; i < 5; i++) blocks.push([i * 2, 10, 0, BLOCK.TABLE_ENCHANTEMENT]);
  const world = fakeWorld(blocks);
  const tables = new EnchantTables({ scene: new THREE.Scene(), world: () => world, eye: () => ({ x: 0, y: 11, z: 0 }) });
  for (let i = 0; i < 20; i++) tables.update(0.05);
  assert.equal(tables.rigs.size, MAX_RIGS);
  world.getBlock = () => 0;
  for (let i = 0; i < 10; i++) tables.update(0.05);
  assert.equal(tables.rigs.size, 0);
  assert.equal(tables.pool.length, MAX_RIGS);
});

test('livre : les deux moitiés s\'écartent avec l\'ouverture', () => {
  const book = buildEnchantBook();
  poseEnchantBook(book, 0, 0);
  const closed = book.right.rotation.y - book.left.rotation.y;
  poseEnchantBook(book, 1, 0.3);
  assert.ok(book.right.rotation.y - book.left.rotation.y > closed + 2);
});

test('lueur : chaque maillage de l\'objet enchanté reçoit son double additif', () => {
  assert.ok(isEnchanted({ id: 'epee_fer', count: 1, ench: { tranchant: 2 } }));
  assert.ok(!isEnchanted({ id: 'epee_fer', count: 1 }));
  assert.ok(!isEnchanted({ id: 'epee_fer', count: 1, ench: {} }));
  // Objet tenu comme ceux de player/heldItem.js : { group } avec un ou plusieurs maillages.
  const group = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.05), new THREE.MeshLambertMaterial());
  blade.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), new THREE.MeshLambertMaterial()));
  group.add(blade);
  const held = { group, kind: 'flat', materials: [] };
  let meshes = 0;
  held.group.traverse((o) => { if (o.isMesh) meshes++; });
  addGlint(held);
  addGlint(held); // deux fois : sans effet
  assert.equal(held.glint.length, meshes);
  assert.ok(held.glint.every((o) => o.material.blending === THREE.AdditiveBlending && o.geometry === o.parent.geometry));
  removeGlint(held);
  let after = 0;
  held.group.traverse((o) => { if (o.isMesh) after++; });
  assert.equal(after, meshes);
});
