// Lot 6 : créatures manquantes (variantes de climat, vache à champignons, métiers des villageois…).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { SPECIES, VARIANTS, pickVariant, climateOf, validVariant } from '../src/entity/species.js';
import { pickPassiveType } from '../src/entity/spawning.js';
import { buildModel, disposeModel, animateModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { BLOCK } from '../src/world/blocks.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { eggKey } from '../src/items/spawnEggs.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

function makeManager() {
  const world = { getBlock: (x, y) => (y === 0 ? BLOCK.PIERRE : 0), setBlock: () => true, isChunkReadyAt: () => true };
  const inventory = new Inventory();
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), mode: 'survie', dead: false, creative: false, yaw: 0, inventory, selected: 0,
    isAction: () => false, damage: () => true, useDurability() {},
    get selectedStack() { return inventory.get(0); }, get heldItem() { return getItem(inventory.get(0)?.id); },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  player.entities = entities;
  return { entities, player, inventory };
}

const shapes = (type, key) => {
  const m = buildModel(type, key);
  animateModel(m, { walk: 1, amount: 1, headYaw: 0, headPitch: 0, time: 1 });
  const n = Object.keys(m.parts).length;
  disposeModel(m);
  return n;
};

test('climat : vaches, cochons et poules ont une robe froide ou chaude selon le biome', () => {
  assert.equal(climateOf('taiga_enneigee'), 'froid');
  assert.equal(climateOf('pics_enneiges'), 'froid');
  assert.equal(climateOf('savane'), 'chaud');
  assert.equal(climateOf('desert'), 'chaud');
  assert.equal(climateOf('plaines'), 'tempere');
  for (const t of ['vache', 'cochon', 'poulet']) {
    assert.equal(pickVariant(t, Math.random, 'taiga'), 'froid');
    assert.equal(pickVariant(t, Math.random, 'jungle'), 'chaud');
    assert.equal(pickVariant(t, Math.random, 'foret'), 'tempere');
    for (const k of ['tempere', 'froid', 'chaud']) {
      assert.ok(validVariant(t, k));
      assert.ok(shapes(t, k) > 8, `${t} ${k}`);
    }
  }
  // Les robes diffèrent vraiment (parties propres).
  const parts = (t, k) => { const m = buildModel(t, k); const p = Object.keys(m.parts); disposeModel(m); return p; };
  assert.ok(parts('vache', 'froid').includes('fringe') && parts('vache', 'froid').includes('skirt'));
  assert.ok(parts('vache', 'chaud').includes('hump') && parts('vache', 'chaud').includes('dewlap'));
  assert.ok(parts('cochon', 'chaud').includes('crest'));
});

test('vache à champignons : champs de champignons, bol, cisailles', () => {
  assert.equal(pickPassiveType('champs_champignons', () => 0), 'vache_champignon');
  assert.ok(fr['mob.vache_champignon'] && en['mob.vache_champignon']);
  assert.ok(getItem(eggKey('vache_champignon')));
  for (const k of ['rouge', 'brune']) assert.ok(shapes('vache_champignon', k) > 15);
  const { entities, player, inventory } = makeManager();
  const cow = entities.spawnMob('vache_champignon', 2.5, 1, 0.5, { variant: 'rouge' });
  cow.name = 'Rosée';
  inventory.set(0, { id: 'bol', count: 1 });
  assert.ok(entities.interact(cow, player));
  assert.equal(inventory.count('ragout_champignons'), 1);
  inventory.set(0, { id: 'cisailles', count: 1 });
  let fx = null;
  const off = events.on('mob:unshroom', (e) => { fx = e; });
  assert.ok(entities.interact(cow, player));
  off();
  assert.ok(cow.removed);
  const plain = entities.mobs.find((m) => m.type === 'vache');
  assert.ok(plain, 'elle redevient une vache');
  assert.equal(plain.name, 'Rosée', 'elle garde son nom');
  assert.equal(entities.items.filter((it) => it.stack.id === 'champignon_rouge').length, 5);
  assert.ok(fx);
});

test('villageois : treize métiers, chacun sa tenue', () => {
  const jobs = VARIANTS.villageois.map(([k]) => k);
  assert.equal(jobs.length, 13);
  for (const k of ['armurier', 'boucher', 'cartographe', 'pretre', 'pecheur', 'flechier', 'tanneur', 'macon', 'berger', 'outilleur', 'fermier', 'forgeron', 'erudit']) {
    assert.ok(jobs.includes(k), k);
    assert.ok(shapes('villageois', k) >= 7, k);
  }
  const total = VARIANTS.villageois.reduce((n, [, w]) => n + w, 0);
  assert.ok(Math.abs(total - 1) < 1e-9, `poids des métiers : ${total}`);
});

test('lot 6a : modèles, œufs, noms et butin des nouvelles créatures', async () => {
  const { LOOT } = await import('../src/entity/loot.js');
  for (const t of ['mule', 'ocelot', 'saumon', 'poisson_tropical', 'poisson_globe', 'calmar_luisant', 'tetard']) {
    assert.ok(SPECIES[t], t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(getItem(eggKey(t)), t);
    assert.ok(Array.isArray(LOOT[t]), t);
    assert.ok(shapes(t) >= 5, t);
  }
  for (const [k] of VARIANTS.poisson_tropical) assert.ok(shapes('poisson_tropical', k) >= 6, k);
  assert.equal(VARIANTS.poisson_tropical.length, 8);
  assert.ok(shapes('poisson_globe', 'gonfle') > shapes('poisson_globe') + 15, 'gonflé : hérissé d\'épines');
  assert.ok(LOOT.calmar_luisant.some((d) => d.id === 'poche_encre_luisante'));
  assert.ok(getItem('poche_encre_luisante'));
});

test('mule : née d\'un cheval et d\'un âne, stérile, se selle', async () => {
  const { canMate, hybridOf } = await import('../src/entity/species.js');
  const { canSaddle } = await import('../src/entity/harness.js');
  assert.equal(hybridOf('cheval', 'ane'), 'mule');
  assert.ok(canMate('ane', 'cheval') && canMate('cheval', 'cheval'));
  assert.ok(!canMate('mule', 'mule') && !canMate('mule', 'cheval'));
  const { entities } = makeManager();
  const h = entities.spawnMob('cheval', 2.5, 1, 0.5), d = entities.spawnMob('ane', 3.5, 1, 0.5);
  h.loveTicks = d.loveTicks = 100;
  assert.equal(entities.findMate(h), d);
  const baby = entities.breed(h, d);
  assert.equal(baby.type, 'mule');
  assert.ok(baby.baby);
  const adult = entities.spawnMob('mule', 5.5, 1, 0.5);
  assert.ok(canSaddle(adult));
});

test('ocelot : farouche, il finit par faire confiance au poisson', () => {
  const { entities, player, inventory } = makeManager();
  let n = 0;
  entities.rng = () => [0.9, 0.9, 0.1][n++ % 3];
  const cat = entities.spawnMob('ocelot', 2.5, 1, 0.5);
  inventory.set(0, { id: 'saumon_cru', count: 5 });
  assert.ok(entities.interact(cat, player));
  assert.ok(!cat.trusting);
  entities.interact(cat, player); entities.interact(cat, player);
  assert.ok(cat.trusting);
  assert.equal(inventory.count('saumon_cru'), 2);
  const saved = cat.serialize();
  assert.equal(saved.tr, 1);
});

test('têtard : éclot de la ponte des grenouilles, puis se métamorphose', async () => {
  const { metamorphose } = await import('../src/gameplay/faune.js');
  const { entities } = makeManager();
  entities.world.getBlock = (x, y) => (y === 0 ? BLOCK.PIERRE : y <= 2 && x > 4 ? BLOCK.EAU : 0);
  entities.reader.world = entities.world;
  const a = entities.spawnMob('grenouille', 3.5, 1, 0.5), b = entities.spawnMob('grenouille', 4, 1, 0.5);
  a.loveTicks = b.loveTicks = 100;
  let laid = null;
  const off = events.on('mob:spawnlaid', (e) => { laid = e; });
  const t = entities.breed(a, b);
  off();
  assert.equal(t?.type, 'tetard');
  assert.ok(laid && laid.n >= 2);
  assert.ok(entities.mobs.filter((m) => m.type === 'tetard').length >= 2);
  assert.equal(t.serialize().mt, t.metaTicks);
  entities.biomeAt = () => 'taiga';
  let fx = null;
  const off2 = events.on('mob:metamorph', (e) => { fx = e; });
  const frog = metamorphose(entities, t);
  off2();
  assert.ok(t.removed && frog.type === 'grenouille' && frog.variant === 'gris');
  assert.ok(fx && frog.pop === 1);
});

test('poisson-globe : se gonfle à l\'approche, empoisonne au contact, se dégonfle ensuite', async () => {
  const { tickFaune, PUFF_HOLD } = await import('../src/gameplay/faune.js');
  const { entities, player } = makeManager();
  const effects = [];
  player.vitals = { addEffect: (t, s) => effects.push([t, s]) };
  const fish = entities.spawnMob('poisson_globe', 0.5, 1, 0.5);
  const puffs = [];
  const off = events.on('mob:puff', (e) => puffs.push(e.inflate));
  fish.age = 0;
  tickFaune(entities);
  assert.ok(fish.puffed);
  assert.equal(fish.modelKey(), 'gonfle');
  assert.deepEqual(effects[0], ['poison', 6]);
  player.position.set(20, 1, 20);
  for (let i = 0; i <= PUFF_HOLD; i++) tickFaune(entities);
  off();
  assert.ok(!fish.puffed);
  assert.deepEqual(puffs, [true, false]);
});

test('commerce : offres par métier, échange, expérience et niveaux, réapprovisionnement', async () => {
  const c = await import('../src/gameplay/commerce.js');
  const { ITEMS } = await import('../src/items/items.js');
  for (const [job, levels] of Object.entries(c.JOB_TRADES)) {
    assert.equal(levels.length, 5, job);
    for (const l of levels) for (const o of l) for (const st of [...o.give, o.get]) assert.ok(ITEMS[st.id], `${job} : ${st.id}`);
  }
  for (const [id] of [...c.TRADER_GOODS, ...c.TRADER_RARE]) assert.ok(ITEMS[id], id);
  assert.equal(c.levelOf(0), 1); assert.equal(c.levelOf(10), 2); assert.equal(c.levelOf(250), 5);
  const { entities, player, inventory } = makeManager();
  const v = entities.spawnMob('villageois', 2.5, 1, 0.5, { variant: 'fermier' });
  let opened = null;
  const off = events.on('trade:open', (e) => { opened = e; });
  inventory.set(0, null);
  assert.ok(entities.interact(v, player));
  off();
  assert.ok(opened);
  const view = opened.view();
  assert.equal(view.level, 1);
  assert.equal(view.offers.length, 2);
  const offer = view.offers[0];
  for (const g of offer.give) inventory.add(g.id, g.count * 3);
  const before = inventory.count(offer.get.id);
  const r = opened.trade(offer.key);
  assert.ok(r.ok);
  assert.equal(inventory.count(offer.get.id), before + offer.get.count);
  assert.ok(v.trade.xp > 0);
  assert.equal(opened.trade('inconnue').ok, false);
  // Niveau suivant : deux offres de plus.
  v.trade.xp = 10;
  assert.equal(c.offersFor(v).length, 4);
  // Sauvegarde.
  const saved = v.serialize();
  assert.equal(saved.td.x, 10);
  // Réapprovisionnement.
  v.age = c.RESTOCK_TICKS - 1; v.age++;
  c.tickCommerce(entities);
  assert.deepEqual(v.trade.uses, {});
});

test('marchand ambulant : arrive avec deux lamas en longe, vend des curiosités, repart', async () => {
  const c = await import('../src/gameplay/commerce.js');
  const { entities } = makeManager();
  const trader = c.spawnTrader(entities, { x: 3.5, y: 1, z: 0.5 });
  assert.equal(trader.type, 'marchand_ambulant');
  const lamas = entities.mobs.filter((m) => m.type === 'lama_marchand');
  assert.equal(lamas.length, 2);
  assert.ok(lamas.every((l) => l.leash?.mob === trader));
  assert.ok(shapes('lama_marchand', 'brun') > 15);
  const offers = c.offersFor(trader);
  assert.equal(offers.length, 6);
  assert.ok(offers.every((o) => o.give[0].id === 'emeraude'));
  let left = 0;
  const off = events.on('trader:leave', () => left++);
  trader.traderLife = 1;
  for (let i = 0; i <= c.VANISH_TICKS + 1; i++) c.tickCommerce(entities);
  off();
  assert.ok(trader.removed && lamas.every((l) => l.removed));
  assert.equal(left, 3);
});

// --- Lot 6b : morts-vivants et variantes ------------------------------------------------------------------

const LOT6B = ['cheval_zombie', 'cheval_squelette', 'villageois_zombie', 'araignee_venimeuse', 'lepisme', 'squelette_marais',
  'squelette_sables', 'dromadaire_momie', 'sanglier_zombifie', 'groinard_barbare'];

test('lot 6b : modèles, œufs, noms et butin des morts-vivants', async () => {
  const { LOOT } = await import('../src/entity/loot.js');
  const { canSaddle } = await import('../src/entity/harness.js');
  for (const t of LOT6B) {
    assert.ok(SPECIES[t], t);
    assert.ok(fr[`mob.${t}`] && en[`mob.${t}`], t);
    assert.ok(getItem(eggKey(t)), t);
    assert.ok(Array.isArray(LOOT[t]), t);
    assert.ok(shapes(t) >= 6, t);
  }
  for (const [k] of VARIANTS.villageois_zombie) assert.ok(shapes('villageois_zombie', k) >= 7, k);
  const { entities } = makeManager();
  for (const t of ['cheval_zombie', 'cheval_squelette', 'dromadaire_momie']) assert.ok(canSaddle(entities.spawnMob(t, 2.5, 1, 0.5)), t);
  assert.ok(shapes('lepisme') >= 12, 'lépisme : anneaux, antennes, soies');
});

test('sortie de terre : le cheval squelette surgit du sol, immobile le temps d\'émerger', async () => {
  const { tickMortsVivants, EMERGE_TICKS } = await import('../src/gameplay/morts-vivants.js');
  const { entities, player } = makeManager();
  const seen = [];
  const off = events.on('mob:emerge', (e) => seen.push(e));
  const off2 = events.on('mob:emerging', (e) => seen.push(e));
  const h = entities.spawnFromEgg('cheval_squelette', 2.5, 1, 0.5, player);
  assert.equal(h.emerge, 1);
  assert.equal(seen[0].num, BLOCK.PIERRE);
  for (let i = 0; i < EMERGE_TICKS + 1; i++) { h.age++; tickMortsVivants(entities); }
  off(); off2();
  assert.equal(h.emerge, 0);
  assert.ok(seen.length > 5, 'gerbes pendant la sortie');
  // Les créatures vivantes ne sortent pas de terre.
  assert.equal(entities.spawnFromEgg('cheval', 4.5, 1, 0.5, player).emerge, 0);
});

test('villageois zombie : affaibli puis nourri d\'une pomme dorée, il redevient villageois du même métier', async () => {
  const { tickMortsVivants, CURE_TICKS } = await import('../src/gameplay/morts-vivants.js');
  const { entities, player, inventory } = makeManager();
  const z = entities.spawnMob('villageois_zombie', 2.5, 1, 0.5, { variant: 'forgeron' });
  inventory.set(0, { id: 'pomme_doree', count: 2 });
  assert.ok(!entities.interact(z, player), 'sans faiblesse, la pomme ne fait rien');
  z.applyEffect({ type: 'faiblesse', seconds: 90 }, 0x4a4e4a);
  assert.ok(entities.interact(z, player));
  assert.equal(inventory.count('pomme_doree'), 1);
  assert.equal(z.cureTicks, CURE_TICKS);
  assert.equal(z.serialize().cu, CURE_TICKS);
  const fx = [];
  const off = events.on('mob:cured', (e) => fx.push(e));
  for (let i = 0; i < CURE_TICKS; i++) { z.age++; tickMortsVivants(entities); assert.equal(z.target, null); }
  off();
  assert.ok(z.removed);
  const v = fx[0]?.mob;
  assert.equal(v?.type, 'villageois');
  assert.equal(v.variant, 'forgeron');
  assert.equal(v.pop, 1);
});

test('potion de faiblesse : œil fermenté, alambic, effet sur le joueur et sur les créatures', async () => {
  const { brewResult, strengthBonus, EFFECT_INFO } = await import('../src/gameplay/potions.js');
  assert.equal(brewResult('potion_etrange', 'oeil_araignee_fermente'), 'potion_faiblesse');
  assert.equal(brewResult('fiole_eau', 'oeil_araignee_fermente'), 'potion_faiblesse');
  assert.equal(brewResult('potion_faiblesse', 'poudre_a_canon'), 'potion_faiblesse_jetable');
  assert.ok(EFFECT_INFO.faiblesse);
  assert.equal(strengthBonus({ hasEffect: (t) => t === 'faiblesse' }), -4);
  for (const k of ['oeil_araignee_fermente', 'potion_faiblesse', 'potion_faiblesse_persistante', 'fleche_faiblesse']) {
    assert.ok(getItem(k), k);
    assert.ok(fr[`item.${k}`] && en[`item.${k}`], k);
  }
  // Le squelette des sables affaiblit d'un tir.
  const { entities, player } = makeManager();
  const effects = [];
  player.vitals = { addEffect: (t, s) => effects.push([t, s]) };
  const sk = entities.spawnMob('squelette_sables', 4.5, 1, 0.5);
  entities.hurtPlayer(sk, 2, 'arrow', 1, 0);
  assert.deepEqual(effects[0], ['faiblesse', 8]);
});

test('zombification : hors de la Fournaise, le groinard et le sanglier ardent pourrissent en 15 s', async () => {
  const { tickMortsVivants, ZOMBIFY_TICKS } = await import('../src/gameplay/morts-vivants.js');
  const { entities } = makeManager();
  const g = entities.spawnMob('groinard', 2.5, 1, 0.5), s = entities.spawnMob('sanglier_ardent', 5.5, 1, 0.5, { baby: true });
  const out = [];
  const off = events.on('mob:zombified', (e) => out.push(e.mob));
  for (let i = 0; i < ZOMBIFY_TICKS; i++) tickMortsVivants(entities);
  off();
  assert.ok(g.removed && s.removed);
  assert.deepEqual(out.map((m) => m.type).sort(), ['groinard_zombifie', 'sanglier_zombifie']);
  assert.ok(out.find((m) => m.type === 'sanglier_zombifie').baby, 'le petit reste petit');
  // Dans la Fournaise, rien ne se passe.
  entities.world.dimension = { id: 'fournaise' };
  const g2 = entities.spawnMob('groinard', 8.5, 1, 0.5);
  for (let i = 0; i < ZOMBIFY_TICKS + 5; i++) tickMortsVivants(entities);
  assert.ok(!g2.removed && g2.zombTicks === 0);
});

test('lépismes : la roche infestée en libère un, et un lépisme blessé réveille ses voisins', async () => {
  const { tickMortsVivants, isInfested } = await import('../src/gameplay/morts-vivants.js');
  const { BLOCK_DEFS } = await import('../src/world/blocks.js');
  const { harvestDrops } = await import('../src/gameplay/crafting.js');
  assert.ok(isInfested(BLOCK.PIERRE_INFESTEE) && isInfested(BLOCK.ARDOISOMBRE_INFESTEE) && !isInfested(BLOCK.PIERRE));
  assert.ok(BLOCK_DEFS[BLOCK.PIERRE_INFESTEE].hardness < BLOCK_DEFS[BLOCK.PIERRE].hardness);
  assert.deepEqual(harvestDrops(BLOCK.PIERRE_INFESTEE, getItem('pioche_fer')), []);
  const { entities } = makeManager();
  const blocks = new Map([['3,1,0', BLOCK.PIERRE_INFESTEE], ['0,2,3', BLOCK.BRIQUES_PIERRE_INFESTEES], ['9,1,9', BLOCK.PIERRE_INFESTEE]]);
  entities.world.getBlock = (x, y, z) => blocks.get(`${x},${y},${z}`) ?? (y === 0 ? BLOCK.PIERRE : 0);
  entities.world.setBlock = (x, y, z, n) => { blocks.set(`${x},${y},${z}`, n); return true; };
  tickMortsVivants(entities);
  events.emit('block:break', { x: 6, y: 1, z: 0, num: BLOCK.PIERRE_INFESTEE, by: 'player' });
  const first = entities.mobs.find((m) => m.type === 'lepisme');
  assert.ok(first, 'un lépisme sort du bloc cassé');
  first.position.set(1.5, 1, 0.5);
  first.hurt(1, { x: 1, z: 0 });
  const all = entities.mobs.filter((m) => m.type === 'lepisme');
  assert.equal(all.length, 3, 'deux voisins réveillés, pas celui trop loin');
  assert.equal(blocks.get('3,1,0'), BLOCK.AIR);
  assert.equal(blocks.get('9,1,9'), BLOCK.PIERRE_INFESTEE);
});
