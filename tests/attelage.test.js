// Lot 5d : flèches à effets, étiquette, laisse, selle et montures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { BLOCK } from '../src/world/blocks.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { updateDrawing, takeArrow, isArrow, arrowPayload } from '../src/gameplay/tir.js';
import { LEASH_BREAK, LEASH_SLACK, canLeash } from '../src/gameplay/attelage.js';
import { RIDEABLE, canSaddle, popScale } from '../src/entity/harness.js';
import { ropePoints } from '../src/render/leashes.js';
import { useBlock } from '../src/world/behaviors.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { TICK } from '../src/entity/Body.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { spritePixels } from '../src/items/icons.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { PIERRE, AIR } = BLOCK;
const EFFECTS = ['soin', 'regeneration', 'rapidite', 'force', 'resistance_feu', 'respiration', 'vision_nocturne', 'saut', 'poison'];

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) { const b = blocks.get(k(x, y, z)); return b !== undefined ? b : y === 0 ? PIERRE : AIR; },
    isChunkReadyAt: () => true,
  };
}

function makeManager(props = {}) {
  const world = makeWorld();
  const keys = new Set();
  const inventory = new Inventory();
  const effects = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false, creative: false,
    yaw: 0, pitch: 0, keys, selected: 0, inventory, sneaking: false, drawing: 0, mouse: { left: false, right: false },
    eye: new THREE.Vector3(0.5, 2.6, 0.5), lookDir: new THREE.Vector3(0, 0, -1),
    isAction: (id) => keys.has(id),
    damage() { return true; },
    vitals: { addEffect: (type, seconds, opts) => effects.push({ type, seconds, ...opts }) },
    get selectedStack() { return inventory.get(this.selected); },
    get heldItem() { return getItem(inventory.get(this.selected)?.id); },
    useDurability() {},
    dismount() { const v = this.vehicle; this.vehicle = null; if (v) v.rider = null; },
    ...props,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  player.entities = entities;
  return { entities, player, world, effects, inventory, keys };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
const hold = (inv, id, count = 1) => inv.set(0, { id, count });

test('lot 5d : objets, noms, recettes et icônes', () => {
  const ids = [...EFFECTS.map((e) => `fleche_${e}`), 'etiquette', 'laisse', 'selle'];
  for (const id of ids) {
    assert.ok(getItem(id), id);
    assert.ok(fr[`item.${id}`] && en[`item.${id}`], `nom de ${id}`);
    assert.ok(spritePixels(id), `icône de ${id}`);
  }
  assert.equal(fr['item.fleche_poison'], 'Flèche de poison');
  for (const e of EFFECTS) {
    const F = 'fleche';
    const r = findRecipe([F, F, F, F, `potion_${e}_persistante`, F, F, F, F], 3, 3);
    assert.deepEqual(r, { id: `fleche_${e}`, count: 8 }, e);
    assert.ok(isArrow(`fleche_${e}`));
    assert.equal(getItem(`fleche_${e}`).arrow.effect.type, e);
  }
  assert.equal(findRecipe(['papier', 'ficelle', 'pepite_fer'], 3, 1)?.id, 'etiquette');
  assert.deepEqual(findRecipe(['ficelle', 'ficelle', null, 'ficelle', 'boule_slime', null, null, null, 'ficelle'], 3, 3), { id: 'laisse', count: 2 });
  assert.equal(findRecipe(['cuir', 'cuir', 'cuir', 'cuir', 'ficelle', 'cuir', 'pepite_fer', null, 'pepite_fer'], 3, 3)?.id, 'selle');
});

test('flèches à effets : la flèche de la barre part en premier, et porte son effet', () => {
  const { entities, player, inventory } = makeManager();
  inventory.set(0, { id: 'arc', count: 1 });
  inventory.set(1, { id: 'fleche_poison', count: 2 });
  inventory.set(20, { id: 'fleche', count: 5 });
  assert.equal(takeArrow(player), 'fleche_poison');
  assert.equal(inventory.get(1).count, 1);
  assert.deepEqual(arrowPayload('fleche'), null);
  assert.equal(arrowPayload('fleche_soin').effect.type, 'soin');

  const pig = entities.spawnMob('cochon', 0.5, 1, -8.5);
  pig.maxHp = pig.hp = 40;
  const trail = [], hits = [];
  const offT = events.on('arrow:trail', (e) => trail.push(e));
  const offH = events.on('arrow:effect', (e) => hits.push(e));
  assert.ok(useItem({ player, item: player.heldItem, target: null }));
  player.mouse.right = true;
  for (let i = 0; i < 25; i++) updateDrawing(player, 0.05);
  player.mouse.right = false;
  updateDrawing(player, 0.05);
  assert.equal(entities.arrows.length, 1);
  assert.equal(entities.arrows[0].effect.type, 'poison');
  assert.equal(inventory.get(1), null, 'la dernière flèche de poison est partie');
  run(entities, 1);
  offT(); offH();
  assert.ok(trail.length > 0, 'traînée colorée');
  assert.equal(hits.length, 1, 'gerbe à l\'impact');
  assert.equal(pig.status?.type, 'poison');
  const hp = pig.hp;
  run(entities, 3);
  assert.ok(pig.hp < hp || pig.dead, 'le poison ronge la créature');
});

test('flèches à effets : sur le joueur, un huitième de la durée', () => {
  const { entities, player, effects } = makeManager();
  const arrow = { effect: { type: 'rapidite', seconds: 180 }, color: 0x7fd0ff };
  entities.arrowEffect(arrow, player, player.position);
  assert.deepEqual(effects[0], { type: 'rapidite', seconds: 23, amount: undefined, level: 1 });
});

test('étiquette : le nom est posé à la validation, la créature ne disparaît plus et le garde à la sauvegarde', () => {
  const { entities, player, inventory } = makeManager();
  hold(inventory, 'etiquette', 2);
  const cow = entities.spawnMob('vache', 2.5, 1, 0.5);
  let opened = null;
  const named = [];
  const off1 = events.on('nametag:open', (e) => { opened = e; });
  const off2 = events.on('mob:named', (e) => named.push(e));
  assert.ok(entities.interact(cow, player));
  assert.ok(opened, 'l\'écran s\'ouvre');
  assert.equal(inventory.get(0).count, 2, 'rien n\'est consommé avant la validation');
  opened.done('  Marguerite  ');
  off1(); off2();
  assert.equal(cow.name, 'Marguerite');
  assert.equal(inventory.get(0).count, 1);
  assert.equal(named.length, 1);
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  entities.restore(data);
  assert.equal(entities.mobs[0].name, 'Marguerite');
  // Une créature hostile nommée reste aussi.
  const z = entities.spawnMob('zombie', 60, 1, 0.5);
  z.name = 'Gaston';
  player.position.set(0.5, 1, 0.5);
  for (let i = 0; i < 200; i++) entities.despawn();
  assert.ok(!z.removed);
});

test('laisse : l\'animal suit, la laisse casse au-delà de 10 blocs, la barrière le retient', () => {
  const { entities, player, inventory, world } = makeManager();
  hold(inventory, 'laisse', 1);
  const sheep = entities.spawnMob('mouton', 2.5, 1, 0.5);
  const zombie = entities.spawnMob('zombie', -3.5, 1, 0.5);
  assert.ok(!canLeash(zombie));
  assert.ok(entities.interact(sheep, player));
  assert.deepEqual(sheep.leash, { player: true });
  assert.equal(inventory.get(0), null);

  // Le joueur s'éloigne de 7 blocs : le mouton est tiré vers lui.
  player.position.set(0.5, 1, 9.5);
  run(entities, 3);
  assert.ok(sheep.position.distanceTo(player.position) < 7, `tiré (${sheep.position.distanceTo(player.position).toFixed(1)})`);

  // Attaché à une barrière.
  const fence = BLOCK.BARRIERE_CHENE;
  world.setBlock(4, 1, 4, fence);
  assert.ok(useBlock({ world, player, x: 4, y: 1, z: 4, num: fence }));
  assert.deepEqual(sheep.leash, { x: 4, y: 1, z: 4 });
  player.position.set(30.5, 1, 30.5);
  run(entities, 2);
  assert.ok(sheep.leash, 'le piquet le retient');
  assert.ok(Math.hypot(sheep.position.x - 4.5, sheep.position.z - 4.5) < LEASH_SLACK + 2);

  // Piquet cassé : la laisse tombe.
  const snaps = [];
  const off = events.on('leash:snap', (e) => snaps.push(e));
  world.setBlock(4, 1, 4, AIR);
  entities.tick();
  off();
  assert.equal(sheep.leash, null);
  assert.equal(snaps.length, 1);
  assert.ok(entities.items.some((it) => it.stack.id === 'laisse'));

  // Trop loin : elle casse.
  sheep.leash = { player: true };
  player.position.set(sheep.position.x + LEASH_BREAK + 3, 1, sheep.position.z);
  entities.tick();
  assert.equal(sheep.leash, null);
});

test('selle : on selle un cheval, on monte, il va où regarde le cavalier et saute haut', () => {
  const { entities, player, inventory, keys } = makeManager();
  hold(inventory, 'selle', 1);
  const horse = entities.spawnMob('cheval', 2.5, 1, 0.5, { baby: false });
  const cow = entities.spawnMob('vache', -2.5, 1, 0.5);
  assert.ok(!canSaddle(cow));
  assert.ok(RIDEABLE.cheval && canSaddle(horse));
  const saddled = [];
  const off = events.on('mob:saddle', (e) => saddled.push(e));
  assert.ok(entities.interact(horse, player));
  off();
  assert.ok(horse.saddled);
  assert.equal(inventory.get(0), null, 'la selle est posée');
  assert.equal(saddled.length, 1);
  // Main vide : on monte.
  assert.ok(entities.interact(horse, player));
  assert.equal(player.vehicle, horse);
  assert.equal(horse.rider, player);
  const seat = horse.seat();
  assert.ok(seat.y > horse.position.y + 0.4, 'assis sur le dos');

  // Regard vers +X (yaw = −π/2) : il part vers +X.
  player.yaw = -Math.PI / 2;
  keys.add('forward');
  const x0 = horse.position.x;
  run(entities, 1.5);
  assert.ok(horse.position.x - x0 > 6, `galop (${(horse.position.x - x0).toFixed(1)} blocs)`);
  keys.delete('forward');
  run(entities, 0.5);
  keys.add('jump');
  entities.tick();
  keys.delete('jump');
  let top = horse.position.y;
  for (let i = 0; i < 20; i++) { entities.tick(); top = Math.max(top, horse.position.y); }
  assert.ok(top - 1 > 1.9, `saut de cheval (${(top - 1).toFixed(2)})`);

  // Sauvegarde : la selle reste ; à la mort, elle tombe.
  const data = JSON.parse(JSON.stringify(entities.serialize()));
  assert.ok(data.mobs.some((m) => m.t === 'cheval' && m.se === 1));
  horse.die();
  entities.tick();
  assert.equal(player.vehicle, null, 'le cavalier descend');
  assert.ok(entities.items.some((it) => it.stack.id === 'selle'));
});

test('corde et nom : chaînette qui pend, rebond du nom', () => {
  const pts = ropePoints({ x: 0, y: 2, z: 0 }, { x: 3, y: 2, z: 0 });
  const mid = pts[Math.floor(pts.length / 2)];
  assert.ok(mid.y < 1.9, 'elle pend au milieu');
  const taut = ropePoints({ x: 0, y: 2, z: 0 }, { x: 9, y: 2, z: 0 });
  assert.ok(taut[Math.floor(taut.length / 2)].y > 1.95, 'tendue quand elle tire');
  assert.equal(popScale(0), 0);
  assert.equal(popScale(1), 1);
  assert.ok(Math.max(...[0.6, 0.7, 0.8].map(popScale)) > 1.05, 'le nom dépasse avant de se poser');
});
