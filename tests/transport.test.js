// Transport et tir : rails (droits, virages, propulseur), wagonnet, bateaux, arc et arbalète.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, BASES, withState, stateOf } from '../src/world/blocks.js';
import { railShape, updateConnectionsAround, canSurvive } from '../src/gameplay/blocks-behaviors.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { updateDrawing, CROSSBOW_DAMAGE, bowDamage } from '../src/gameplay/tir.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { railExits } from '../src/entity/Vehicle.js';
import { TICK } from '../src/entity/Body.js';
import { buildModel, disposeModel } from '../src/entity/models.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { itemCategory } from '../src/items/categories.js';
import { spritePixels } from '../src/items/icons.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { PIERRE, AIR, EAU } = BLOCK;
const RAIL = BLOCK.RAIL, BOOST = BLOCK.RAIL_PROPULSEUR;
const ESSENCES = ['chene', 'epicea', 'bouleau', 'acajou', 'acacia', 'chene_noir', 'cerisier', 'erable', 'saule', 'sylvelune'];

/** Monde en mémoire : pierre à Y = 0, eau de Y = 1 à `water` dans la zone x, z ≥ 20. */
function makeWorld({ water = 0 } = {}) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      if (y === 0) return PIERRE;
      if (water && y >= 1 && y <= water && x >= 20 && z >= 20) return EAU;
      return AIR;
    },
    isChunkReadyAt: () => true,
  };
  return world;
}

function makeManager(world, props = {}) {
  const keys = new Set();
  const player = {
    position: new THREE.Vector3(-30.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false,
    yaw: 0, pitch: 0, keys, hits: [], picked: [],
    isAction: (id) => keys.has(id),
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: (id, count) => { player.picked.push({ id, count }); return 0; } },
    dismount() { const v = this.vehicle; this.vehicle = null; if (v) v.rider = null; },
    ...props,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };

/** Pose des rails puis recalcule les formes (comme le jeu après chaque pose). */
function layRails(world, cells, num = RAIL) {
  for (const [x, z] of cells) world.setBlock(x, 1, z, num);
  for (const [x, z] of cells) updateConnectionsAround(world, x, 1, z);
}

test('transport : objets, recettes, noms, catégories, icônes et modèles', () => {
  const items = ['rail', 'rail_propulseur', 'wagonnet', 'arbalete', ...ESSENCES.map((e) => `bateau_${e}`)];
  for (const id of items) {
    assert.ok(getItem(id), id);
    const name = id.startsWith('rail') ? `block.${id}` : `item.${id}`;
    assert.ok(fr[name] && en[name], `nom de ${id}`);
  }
  assert.equal(findRecipe(['lingot_fer', null, 'lingot_fer', 'lingot_fer', 'baton', 'lingot_fer', 'lingot_fer', null, 'lingot_fer'], 3, 3)?.id, 'rail');
  const I = 'lingot_fer', P = 'planches_epicea';
  assert.equal(findRecipe([I, null, I, P, I, P, I, I, I], 3, 3)?.id, 'wagonnet', 'caisse de planches cerclée de fer');
  assert.equal(findRecipe([I, null, I, I, I, I, null, null, null], 3, 3), null, 'l\'ancienne recette ne marche plus');
  assert.equal(findRecipe(['baton', 'lingot_fer', 'baton', 'ficelle', null, 'ficelle', null, 'baton', null], 3, 3)?.id, 'arbalete');
  for (const e of ESSENCES) {
    const p = `planches_${e}`;
    assert.equal(findRecipe(['baton', p, 'baton', p, null, p, p, p, p], 3, 3)?.id, `bateau_${e}`, e);
    disposeModel(buildModel('bateau', e));
  }
  disposeModel(buildModel('wagonnet'));
  assert.equal(itemCategory('rail'), 'fonctionnels');
  assert.equal(itemCategory('bateau_chene'), 'outils');
  assert.equal(itemCategory('arbalete'), 'combat');
  // Chaque forme de rail a son image.
  for (let i = 0; i < BASES.rail.count; i++) {
    const px = spritePixels(BASES.rail.first + i);
    assert.ok(px.some((v, j) => j % 4 === 3 && v > 0), `image du rail ${i}`);
  }
});

test('rails : forme selon les voisins, virages, support', () => {
  const world = makeWorld();
  layRails(world, [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]);
  const shape = (x, z) => stateOf(world.getBlock(x, 1, z)).shape;
  assert.equal(shape(0, 0), 'ew');
  assert.equal(shape(1, 0), 'ew');
  assert.equal(shape(2, 0), 'sw', 'virage vers l\'ouest et le sud');
  assert.equal(shape(2, 1), 'ns');
  assert.deepEqual(railExits('sw'), [[0, 1], [-1, 0]]);
  assert.equal(railShape(world, 10, 1, 10, 'ew'), 'ew', 'seul : la forme par défaut');
  assert.ok(canSurvive(world, RAIL, 0, 1, 0));
  assert.ok(!canSurvive(world, RAIL, 0, 5, 0), 'pas dans le vide');
});

test('wagonnet : il suit les rails, prend les virages et garde son élan', () => {
  const world = makeWorld();
  const cells = [];
  for (let x = 0; x <= 6; x++) cells.push([x, 0]);
  for (let z = 1; z <= 8; z++) cells.push([6, z]);
  layRails(world, cells);
  const { entities } = makeManager(world);
  const cart = entities.spawnVehicle('wagonnet', 0.5, 1, 0.5);
  cart.body.velocity.set(5, 0, 0);
  run(entities, 2.5);
  const p = cart.position;
  assert.ok(Math.abs(p.x - 6.5) < 0.05, `sur la voie après le virage (x = ${p.x.toFixed(2)})`);
  assert.ok(p.z > 4, `a tourné vers le sud (z = ${p.z.toFixed(2)})`);
  assert.ok(cart.onRail);
});

test('rails en pente : forme, montée, descente, retour en arrière', () => {
  const world = makeWorld();
  // Voie plate de x = 0 à 4 (y = 1), pente de x = 5 (monte vers l'est), palier de x = 6 à 12 (y = 2).
  for (let x = 6; x <= 12; x++) world.setBlock(x, 1, 0, PIERRE);
  world.setBlock(5, 0, 0, PIERRE);
  const cells = [];
  for (let x = 0; x <= 5; x++) cells.push([x, 1, 0]);
  for (let x = 6; x <= 12; x++) cells.push([x, 2, 0]);
  for (const [x, y, z] of cells) world.setBlock(x, y, z, RAIL);
  for (const [x, y, z] of cells) updateConnectionsAround(world, x, y, z);
  const shape = (x, y) => stateOf(world.getBlock(x, y, 0)).shape;
  assert.equal(shape(5, 1), 'ae', 'la case au pied du palier monte vers l\'est');
  assert.equal(shape(4, 1), 'ew');
  assert.equal(shape(6, 2), 'ew');
  assert.deepEqual(railExits('ae'), [[1, 0], [-1, 0]]);

  // Lancé à 6 blocs/s, il monte la pente et continue sur le palier.
  const { entities } = makeManager(world);
  const cart = entities.spawnVehicle('wagonnet', 1.5, 1, 0.5);
  cart.body.velocity.set(6, 0, 0);
  let climbed = false;
  for (let i = 0; i < 40; i++) { entities.tick(); if (cart.position.y > 1.4 && cart.position.y < 1.9) climbed = true; }
  assert.ok(climbed, 'il passe par la pente');
  assert.ok(cart.position.x > 7 && Math.abs(cart.position.y - 2) < 0.01, `sur le palier (x = ${cart.position.x.toFixed(2)}, y = ${cart.position.y.toFixed(2)})`);
  assert.ok(cart.position.x <= 12.71, 'il s\'arrête au bout de la voie');

  // Lâché sans élan en haut de la pente, il descend et prend de la vitesse.
  const down = entities.spawnVehicle('wagonnet', 5.5, 1.5, 0.5, { yaw: -Math.PI / 2 });
  run(entities, 0.5);
  assert.ok(down.position.x < 5 && Math.abs(down.position.y - 1) < 0.01, `il redescend (x = ${down.position.x.toFixed(2)})`);
  assert.ok(down.body.velocity.x < -2, `avec de l'élan (${down.body.velocity.x.toFixed(2)} blocs/s)`);

  // Trop lent pour monter : il repart en arrière.
  const slow = entities.spawnVehicle('wagonnet', 3.5, 1, 0.5);
  slow.body.velocity.set(2.5, 0, 0);
  run(entities, 2);
  assert.ok(slow.position.y < 1.01 && slow.body.velocity.x < 0, 'il retombe et repart vers l\'ouest');
});

test('wagonnet : on pousse un wagonnet vide en marchant dedans ; on descend à côté de la voie', () => {
  const world = makeWorld();
  const cells = [];
  for (let x = 0; x <= 20; x++) cells.push([x, 0]);
  layRails(world, cells);
  const { entities, player } = makeManager(world);
  const cart = entities.spawnVehicle('wagonnet', 5.5, 1, 0.5);
  player.position.set(5.0, 1, 0.5);
  player.velocity = new THREE.Vector3(4.3, 0, 0);
  run(entities, 0.2);
  player.position.set(-30, 1, 0);
  run(entities, 0.5);
  assert.ok(cart.position.x > 6.5, `poussé vers l'est (x = ${cart.position.x.toFixed(2)})`);
  // Sortie : sur le côté de la voie, pieds sur le sol.
  const spot = cart.exitSpot((x, y, z) => world.getBlock(x, y, z));
  assert.equal(spot.y, 1);
  assert.ok(Math.abs(spot.z - 0.5) >= 1, `à côté de la voie (z = ${spot.z})`);
});

test('rail propulseur : il relance le wagonnet', () => {
  const world = makeWorld();
  const cells = [];
  for (let x = 0; x <= 30; x++) cells.push([x, 0]);
  layRails(world, cells);
  layRails(world, [[1, 0], [2, 0]], BOOST);
  const { entities } = makeManager(world);
  const cart = entities.spawnVehicle('wagonnet', 1.5, 1, 0.5, { yaw: Math.PI / 2 });
  run(entities, 1);
  assert.ok(cart.body.velocity.x > 2, `élan donné (${cart.body.velocity.x.toFixed(2)} blocs/s)`);
});

test('bateau : il flotte, avance et tourne avec le passager ; on monte, descend et le casse', () => {
  const world = makeWorld({ water: 3 });
  const { entities, player } = makeManager(world);
  const boat = entities.spawnVehicle('bateau', 30.5, 3.5, 30.5, { wood: 'saule' });
  assert.ok(entities.interact(boat, player), 'on monte');
  assert.equal(player.vehicle, boat);
  player.keys.add('forward');
  run(entities, 2);
  assert.ok(boat.position.z > 34, `avance (z = ${boat.position.z.toFixed(2)})`);
  assert.ok(Math.abs(boat.position.y - 3.9) < 0.35, `à la surface (y = ${boat.position.y.toFixed(2)})`);
  player.keys.add('left');
  const yaw = boat.yaw;
  run(entities, 0.5);
  assert.ok(boat.yaw > yaw, 'tourne');
  // La vue du passager tourne avec la barque ; une seule rame travaille.
  player.yaw = 0;
  boat.render(1);
  const y0 = player.yaw;
  run(entities, 0.5);
  boat.render(1);
  assert.ok(player.yaw - y0 > 0.3, `la vue suit le virage (${(player.yaw - y0).toFixed(2)} rad)`);
  assert.ok(boat.oars.pr > boat.oars.pl, 'virage à gauche : la rame de droite rame plus');
  assert.ok(Math.abs(boat.position.y - (3.9 - 0.13)) < 0.2, 'la coque s\'enfonce de son tirant d\'eau');
  player.keys.clear();

  // Deux coups le cassent : il rend son objet, le passager descend.
  assert.ok(entities.attack(boat, 1));
  assert.ok(!boat.removed);
  run(entities, 0.3);
  entities.attack(boat, 1);
  assert.ok(boat.removed);
  entities.tick();
  assert.equal(player.vehicle, null);
  assert.ok(entities.items.some((it) => it.stack.id === 'bateau_saule'));
});

test('véhicules : pose d\'un wagonnet sur un rail, sauvegarde', () => {
  const world = makeWorld();
  layRails(world, [[0, 0], [1, 0]]);
  const inventory = new Inventory();
  inventory.set(0, { id: 'wagonnet', count: 1 });
  const { entities, player } = makeManager(world, { inventory, selected: 0, creative: false });
  player.entities = entities;
  const item = getItem('wagonnet');
  assert.ok(useItem({ player, item, target: { pos: { x: 3, y: 0, z: 0 }, id: PIERRE, normal: { y: 1 } } }));
  assert.equal(entities.vehicles.length, 0, 'pas sur la pierre');
  assert.ok(useItem({ player, item, target: { pos: { x: 1, y: 1, z: 0 }, id: world.getBlock(1, 1, 0), normal: { y: 1 } } }));
  assert.equal(entities.vehicles.length, 1);
  assert.equal(inventory.get(0), null, 'l\'objet est consommé');
  player.position.set(1.5, 1, 0.5);
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  entities.restore(data);
  assert.equal(entities.vehicles.length, 1);
  assert.equal(entities.vehicles[0].type, 'wagonnet');
});

/** Joueur minimal qui tient un arc ou une arbalète, regard vers −Z. */
function archer(entities, weapon) {
  const inventory = new Inventory();
  inventory.set(0, { id: weapon, count: 1 });
  inventory.set(1, { id: 'fleche', count: 5 });
  const player = entities.player;
  Object.assign(player, {
    inventory, selected: 0, creative: false, entities, drawing: 0, mouse: { left: false, right: false },
    eye: new THREE.Vector3(0.5, 2.6, 0.5), lookDir: new THREE.Vector3(0, 0, -1),
    get selectedStack() { return inventory.get(0); },
    get heldItem() { return getItem(inventory.get(0)?.id); },
    useDurability(i, n) { const s = inventory.get(i); s.damage = (s.damage ?? 0) + n; },
  });
  player.position.set(0.5, 1, 0.5);
  return player;
}

test('arc : bander puis relâcher tire une flèche qui blesse une créature', () => {
  const world = makeWorld();
  const { entities } = makeManager(world);
  const player = archer(entities, 'arc');
  const cow = entities.spawnMob('vache', 0.5, 1, -8.5);
  assert.ok(useItem({ player, item: player.heldItem, target: null }));
  player.mouse.right = true;
  for (let i = 0; i < 25; i++) updateDrawing(player, 0.05);
  assert.equal(entities.arrows.length, 0, 'rien tant qu\'on tient');
  player.mouse.right = false;
  updateDrawing(player, 0.05);
  assert.equal(entities.arrows.length, 1);
  assert.equal(player.inventory.count('fleche'), 4);
  run(entities, 1);
  assert.ok(cow.hp < 10, `la vache est touchée (${cow.hp} PV)`);
  assert.equal(player.inventory.get(0).damage, 1, 'l\'arc s\'use');
  assert.equal(bowDamage(1), 9);
  assert.ok(bowDamage(0.2) < 4);
});

test('arbalète : chargement de 1,25 s, puis tir immédiat', () => {
  const world = makeWorld();
  const { entities } = makeManager(world);
  const player = archer(entities, 'arbalete');
  assert.ok(useItem({ player, item: player.heldItem, target: null }));
  player.mouse.right = true;
  for (let i = 0; i < 20; i++) updateDrawing(player, 0.05);
  assert.ok(!player.selectedStack.loaded, 'pas encore chargée à 1 s');
  for (let i = 0; i < 6; i++) updateDrawing(player, 0.05);
  assert.ok(player.selectedStack.loaded, 'chargée');
  assert.equal(player.inventory.count('fleche'), 4);
  player.mouse.right = false;
  updateDrawing(player, 0.05);
  assert.equal(entities.arrows.length, 0, 'relâcher ne tire pas');
  useItem({ player, item: player.heldItem, target: null });
  assert.equal(entities.arrows.length, 1);
  assert.equal(entities.arrows[0].damage, CROSSBOW_DAMAGE);
  assert.ok(!player.selectedStack.loaded);
});
