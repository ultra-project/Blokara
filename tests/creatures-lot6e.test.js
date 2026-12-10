// Lot 6e : nuageonnet et nuageon, automate de cuivre, gélisoufre, flétrisseur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { SPECIES } from '../src/entity/species.js';
import { buildModel, disposeModel, animateModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { BLOCK, BASES, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { eggKey } from '../src/items/spawnEggs.js';
import { LOOT } from '../src/entity/loot.js';
import { BlockEntities } from '../src/gameplay/BlockEntities.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { canSaddle } from '../src/entity/harness.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import {
  hydrateTick, growCloud, tryBuildGolem, freezeGolem, findWitherFrame, pendingSkulls, clearSkulls, tickMerveilles,
} from '../src/gameplay/merveilles.js';
import { CLOUD_GROW_TICKS, FLETRI_SPAWN, SULFUR_KINDS, insertInto } from '../src/entity/ai-merveilles.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const LOT6E = ['nuageonnet', 'nuageon', 'golem_cuivre', 'gelisoufre', 'fletrisseur'];
const num = (key) => BASES[key].first;

function makeManager() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    getBlock: (x, y, z) => blocks.get(k(x, y, z)) ?? (y <= 0 ? BLOCK.PIERRE : 0),
    setBlock: (x, y, z, n) => { blocks.set(k(x, y, z), n); return true; },
    isChunkReadyAt: () => true,
  };
  const inventory = new Inventory();
  const hits = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), velocity: new THREE.Vector3(), mode: 'survie', dead: false, creative: false, yaw: 0, pitch: 0,
    inventory, selected: 0, sneaking: false, onGround: true, world, blockEntities: new BlockEntities(),
    vitals: { addEffect() {}, hasEffect: () => false, effects: [] },
    actions: new Set(), isAction(a) { return this.actions.has(a); },
    damage: (amount, o) => { hits.push({ amount, ...o }); return true; }, useDurability() {},
    get selectedStack() { return inventory.get(0); }, get heldItem() { return getItem(inventory.get(0)?.id); },
  };
  const cycle = { daylight: 1 };
  const entities = new EntityManager({ scene: null, world, player, cycle });
  entities.spawning = false;
  player.entities = entities;
  clearSkulls();
  return { entities, player, inventory, world, hits };
}

const hold = (inv, id, count = 1) => inv.set(0, id ? { id, count } : null);

test('lot 6e : modèles, œufs, noms, butin, objets et recettes', () => {
  for (const t of LOT6E) {
    assert.ok(SPECIES[t], t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(getItem(eggKey(t)), t);
    assert.ok(Array.isArray(LOOT[t]), t);
  }
  // Toutes les apparences : harnais, stades de patine et statue, bloc avalé, crâne bleu.
  for (const [t, key] of [['nuageon', ''], ['nuageon', 'harnais'], ['nuageonnet', ''], ['golem_cuivre', 'neuf'], ['golem_cuivre', 'vert_de_gris'],
    ['golem_cuivre', 'patine+statue'], ['gelisoufre', ''], ['gelisoufre', 'glace'], ['fletrisseur', ''], ['crane_fletrisseur', 'bleu']]) {
    const m = buildModel(t, key);
    animateModel(m, { walk: 1, amount: 1, headYaw: 0, headPitch: 0, time: 1, happy: 1, carrying: 1, act: 0.5, statue: key.includes('statue') ? 1 : 0, spawn: 0.5, enraged: 1, recoil: [1, 0, 0] });
    assert.ok(Object.keys(m.parts).length >= (t === 'crane_fletrisseur' ? 1 : 3), `${t} ${key}`);
    disposeModel(m);
  }
  for (const k of ['harnais', 'etoile_fournaise']) assert.ok(getItem(k) && fr[`item.${k}`] && en[`item.${k}`], k);
  assert.ok(getItem('spectre_desseche') && fr['block.spectre_desseche'] && en['block.spectre_desseche']);
  const all = [...RECIPES.shaped, ...RECIPES.shapeless];
  assert.ok(all.some((r) => r.result.id === 'harnais'), 'recette du harnais');
  assert.ok(all.some((r) => r.result.id === 'spectre_desseche'), 'recette du spectre desséché');
  assert.ok(LOOT.fletrisseur.some((d) => d.id === 'etoile_fournaise' && (d.chance ?? 1) === 1));
});

test('spectre desséché : il boit par stades au contact de l\'eau, éclôt en nuageonnet, se rétracte à sec', () => {
  const { entities, world } = makeManager();
  world.setBlock(3, 1, 3, num('spectre_desseche'));
  const ticks = (n) => { for (let i = 0; i < n; i++) hydrateTick(world, 3, 1, 3, world.getBlock(3, 1, 3), () => 0, entities); };
  ticks(1);
  assert.equal(BLOCK_DEFS[world.getBlock(3, 1, 3)].state.eau, 0, 'sans eau, rien ne bouge');
  world.setBlock(4, 1, 3, num('eau'));
  ticks(2);
  assert.equal(BLOCK_DEFS[world.getBlock(3, 1, 3)].state.eau, 2);
  // À sec, il se rétracte d'un stade.
  world.setBlock(4, 1, 3, 0);
  ticks(1);
  assert.equal(BLOCK_DEFS[world.getBlock(3, 1, 3)].state.eau, 1);
  world.setBlock(4, 1, 3, num('eau'));
  const births = [];
  const off = events.on('nuageonnet:birth', (e) => births.push(e));
  ticks(1);
  ticks(1);
  off();
  assert.equal(world.getBlock(3, 1, 3), 0, 'le bloc a disparu');
  assert.equal(births.length, 1);
  assert.equal(entities.mobs.filter((m) => m.type === 'nuageonnet').length, 1);
});

test('nuageonnet nourri de boules de neige : il grandit en nuageon, qu\'on harnache et qu\'on monte dans les airs', () => {
  const { entities, player, inventory } = makeManager();
  const baby = entities.spawnMob('nuageonnet', 2.5, 3, 0.5);
  hold(inventory, 'boule_neige', 16);
  assert.ok(entities.interact(baby, player));
  assert.equal(baby.growth, Math.round(CLOUD_GROW_TICKS * 0.1));
  assert.ok(baby.friend);
  for (let i = 0; i < 9; i++) entities.interact(baby, player);
  assert.ok(baby.removed, 'le petit a grandi');
  const big = entities.mobs.find((m) => m.type === 'nuageon' && m.alive);
  assert.ok(big);
  assert.equal(inventory.get(0).count, 6);
  // Une selle ne lui va pas : il lui faut un harnais.
  assert.equal(canSaddle(big), false);
  hold(inventory, 'harnais');
  assert.ok(entities.interact(big, player));
  assert.ok(big.saddled);
  assert.equal(big.modelKey(), 'harnais');
  // Main vide : on monte ; en avançant le regard levé, il s'envole.
  hold(inventory, null);
  assert.ok(entities.interact(big, player));
  assert.equal(big.rider, player);
  player.pitch = 0.6;
  player.actions.add('forward');
  const y0 = big.position.y;
  for (let i = 0; i < 40; i++) entities.tick();
  assert.ok(big.flying);
  assert.ok(big.position.y > y0 + 1, `il monte : ${big.position.y - y0}`);
  assert.ok(big.position.z < 0.5 - 2, 'il avance vers le regard');
  // Cisailles : on ne retire pas le harnais pendant le vol.
  hold(inventory, 'cisailles');
  entities.interact(big, player);
  assert.ok(big.saddled);
  big.rider = null; player.vehicle = null;
  assert.ok(entities.interact(big, player));
  assert.equal(big.saddled, false);
  assert.ok(entities.items.some((it) => it.stack?.id === 'harnais' || it.id === 'harnais'));
  // Un nuageonnet laissé à lui-même grandit aussi, au bout de 10 minutes.
  const other = entities.spawnMob('nuageonnet', -3.5, 3, 0.5);
  other.growth = CLOUD_GROW_TICKS - 1;
  tickMerveilles(entities);
  assert.ok(other.removed);
  assert.ok(growCloud);
});

test('automate de cuivre : bâti avec une citrouille sur du cuivre, il range les coffres, s\'oxyde, se cire, se décape', () => {
  const { entities, player, world, inventory } = makeManager();
  world.setBlock(0, 1, 4, num('bloc_cuivre'));
  world.setBlock(0, 2, 4, num('citrouille_sculptee'));
  entities.tick();
  const built = [];
  const off = events.on('golem:build', (e) => built.push(e));
  events.emit('block:place', { x: 0, y: 2, z: 4, num: num('citrouille_sculptee'), by: 'player', world });
  off();
  assert.equal(built.length, 1);
  assert.equal(world.getBlock(0, 1, 4), 0);
  assert.equal(world.getBlock(0, 2, 4), 0);
  const g = entities.mobs.find((m) => m.type === 'golem_cuivre');
  assert.ok(g);
  assert.equal(tryBuildGolem(entities, world, 0, 2, 4), null, 'plus de citrouille');
  // Coffre de cuivre plein de pommes, coffre ordinaire qui en contient déjà : il les y porte.
  world.setBlock(3, 1, 4, num('coffre_cuivre'));
  world.setBlock(-3, 1, 4, num('coffre'));
  world.setBlock(-3, 1, 7, num('coffre'));
  const bes = player.blockEntities;
  bes.ensure(3, 1, 4, num('coffre_cuivre')).slots[0] = { id: 'pomme', count: 10 };
  bes.ensure(-3, 1, 4, num('coffre')).slots[5] = { id: 'pomme', count: 2 };
  bes.ensure(-3, 1, 7, num('coffre')).slots[0] = { id: 'pain', count: 1 };
  for (let i = 0; i < 600 && bes.get(-3, 1, 4).slots[5].count < 12; i++) entities.tick();
  assert.equal(bes.get(3, 1, 4).slots[0], null, 'le coffre de cuivre est vidé');
  assert.equal(bes.get(-3, 1, 4).slots[5].count, 12, 'les pommes rejoignent les pommes');
  assert.equal(bes.get(-3, 1, 7).slots.filter(Boolean).length, 1, 'l\'autre coffre est intact');
  assert.equal(g.carry, null);
  // Patine : la hache décape un stade, l'alvéole de miel cire, la statue se réveille à la hache.
  g.ox = 2;
  hold(inventory, 'hache_fer');
  assert.ok(entities.interact(g, player));
  assert.equal(g.ox, 1);
  hold(inventory, 'alveole_miel');
  assert.ok(entities.interact(g, player));
  assert.ok(g.waxed);
  g.ox = 3; g.waxed = false;
  freezeGolem(g);
  assert.ok(g.statue);
  assert.equal(g.modelKey(), 'patine+statue');
  const x0 = g.position.x;
  for (let i = 0; i < 40; i++) entities.tick();
  assert.ok(Math.abs(g.position.x - x0) < 0.1, 'la statue ne bouge plus');
  hold(inventory, 'hache_fer');
  entities.interact(g, player);
  assert.equal(g.statue, false);
  assert.equal(g.ox, 2);
  // Sauvegarde : stade, cire et statue survivent.
  g.waxed = true;
  const data = entities.serialize();
  entities.restore(data);
  const back = entities.mobs.find((m) => m.type === 'golem_cuivre');
  assert.equal(back.ox, 2);
  assert.ok(back.waxed);
});

test('rangement : les piles se complètent avant d\'occuper une case vide', () => {
  const slots = [{ id: 'pomme', count: 60 }, null, { id: 'pain', count: 3 }];
  const left = insertInto(slots, { id: 'pomme', count: 10 });
  assert.equal(left, null);
  assert.equal(slots[0].count, 64);
  assert.deepEqual(slots[1], { id: 'pomme', count: 6 });
});

test('gélisoufre : il avale un bloc et en prend les propriétés, on le reprend accroupi la main vide', () => {
  const { entities, player, inventory } = makeManager();
  const s = entities.spawnMob('gelisoufre', 2.5, 1, 0.5);
  hold(inventory, 'torche');
  assert.equal(entities.interact(s, player), false, 'pas une torche');
  hold(inventory, 'glace', 2);
  assert.ok(entities.interact(s, player));
  assert.equal(s.absorbed, 'glace');
  assert.equal(s.absorbKind, 'glisse');
  assert.equal(inventory.get(0).count, 1);
  hold(inventory, 'pierre');
  assert.equal(entities.interact(s, player), false, 'il n\'avale qu\'un bloc à la fois');
  // Sur la glace, il file sur sa lancée bien plus loin.
  s.body.velocity.set(6, 0, 0); s.body.onGround = true; s.move.speed = 0;
  for (let i = 0; i < 10; i++) { s.hopCooldown = 99; entities.tick(); }
  assert.ok(s.body.velocity.x > 2, `glisse : ${s.body.velocity.x}`);
  // Reprise.
  hold(inventory, null);
  player.sneaking = true;
  assert.ok(entities.interact(s, player));
  assert.equal(s.absorbed, null);
  assert.ok(entities.items.length > 0);
  player.sneaking = false;
  // Bois : un ballon qu'on frappe sans le blesser.
  hold(inventory, 'planches_chene');
  entities.interact(s, player);
  assert.equal(s.absorbKind, 'balle');
  const hp = s.hp;
  assert.ok(entities.attack(s, 4, { x: 1, z: 0 }));
  assert.equal(s.hp, hp);
  assert.ok(s.body.velocity.x > 8);
  assert.ok(SULFUR_KINDS.lourd.heavy && SULFUR_KINDS.rebond.bounce > 0.8);
  // Il garde son bloc à la sauvegarde et le lâche à sa mort.
  const data = entities.serialize();
  entities.restore(data);
  const back = entities.mobs.find((m) => m.type === 'gelisoufre');
  assert.equal(back.absorbed, 'planches_chene');
});

test('flétrisseur : T des âmes et trois crânes, charge invulnérable, explosion, crânes, armure et renforts', () => {
  const { entities, player, inventory, world } = makeManager();
  // T : barre de trois sable des âmes en y = 3, pied en y = 2 (posé sur un bloc de terre des âmes).
  for (const x of [4, 5, 6]) world.setBlock(x, 3, 0, num('sable_ames'));
  world.setBlock(5, 2, 0, num('terre_ames'));
  world.setBlock(5, 1, 0, num('pierre'));
  assert.deepEqual(findWitherFrame(world, 4, 3, 0), { x: 5, y: 3, z: 0, ax: 1, az: 0 });
  assert.equal(findWitherFrame(world, 5, 2, 0), null, 'il faut viser la barre');
  const target = { pos: { x: 6, y: 3, z: 0 }, id: world.getBlock(6, 3, 0) };
  hold(inventory, 'crane_fletri', 2);
  assert.ok(useItem({ player, item: getItem('crane_fletri'), target }));
  assert.equal(entities.mobs.filter((m) => m.type === 'fletrisseur').length, 0, 'deux crânes ne suffisent pas');
  hold(inventory, 'crane_fletri', 3);
  assert.ok(useItem({ player, item: getItem('crane_fletri'), target }));
  const w = entities.mobs.find((m) => m.type === 'fletrisseur');
  assert.ok(w);
  assert.equal(inventory.get(0), null, 'les trois crânes sont consommés');
  assert.equal(world.getBlock(5, 3, 0), 0);
  assert.equal(world.getBlock(5, 2, 0), 0);
  assert.equal(entities.bossInfo().type, 'fletrisseur');
  // Charge : invulnérable, puis explosion de naissance.
  assert.equal(w.hurt(50, { x: 1, z: 0 }, { attacker: player }), false);
  const booms = [];
  const real = entities.explode.bind(entities);
  entities.explode = (x, y, z, power, o) => { booms.push(power); return real(x, y, z, power, { ...o, breakBlocks: false }); };
  for (let i = 0; i < FLETRI_SPAWN + 2; i++) entities.tick();
  assert.ok(booms.includes(7), 'explosion de naissance');
  assert.equal(w.spawnTicks, 0);
  assert.ok(w.hp > w.maxHp - 5);
  // Crâne tiré sur le joueur : touché, flétri.
  player.position.set(w.position.x + 6, 1, w.position.z);
  events.emit('fletri:shoot', { mob: w, head: 0, blue: false, x: w.position.x + 1, y: 2, z: w.position.z, tx: player.position.x, ty: 2, tz: player.position.z });
  assert.equal(pendingSkulls().length, 1);
  for (let i = 0; i < 20 && pendingSkulls().length; i++) tickMerveilles(entities);
  assert.equal(pendingSkulls().length, 0);
  assert.ok(entities.wither > 0, 'flétrissement');
  // Mi-vie : armure contre les flèches, renforts de squelettes flétris.
  w.hp = w.maxHp / 2 - 1;
  w.goals.tick(w.age);
  for (let i = 0; i < 3; i++) entities.tick();
  assert.ok(w.enraged);
  assert.ok(entities.mobs.some((m) => m.type === 'squelette_fletri'), 'renforts');
  w.hurtTime = 0;
  assert.equal(w.hurt(5, { x: 1, z: 0 }, { attacker: player, projectile: true }), false, 'la flèche ricoche');
  w.hurtTime = 0;
  assert.ok(w.hurt(5, { x: 1, z: 0 }, { attacker: player }), 'l\'épée passe');
  entities.explode = real;
});
