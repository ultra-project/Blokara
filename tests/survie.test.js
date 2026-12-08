// Survie approfondie : expérience, enchantements, potions, pêche, agriculture, lit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BASES, stateOf, withState } from '../src/world/blocks.js';
import { randomTick, useBlock } from '../src/world/behaviors.js';
import { Experience, pointsToNext, totalForLevel, oreXp, mobXp } from '../src/gameplay/xp.js';
import { splitXp } from '../src/gameplay/xpOrbs.js';
import {
  enchantOffers, applyOffer, applyBook, applicableEnchants, countBookshelves, miningMultiplier, bonusDamage,
  ignoresWear, armorEnchantReduction, fortuneDrops, describeEnchants,
} from '../src/gameplay/enchanting.js';
import { tickBrewingStand, newBrewingStand, brewResult, drinkPotion, BREW_SECONDS } from '../src/gameplay/potions.js';
import { rollCatch, catchCategory, biteDelay } from '../src/gameplay/fishing.js';
import { addCompost, compostChance, waterArea, COMPOST_READY } from '../src/gameplay/farming.js';
import { growFruit, setSimulationContext } from '../src/gameplay/simulation-hooks.js';
import { bedRespawnSpot } from '../src/gameplay/sleep.js';
import { BlockEntities, tickFurnace, takeFurnaceXp } from '../src/gameplay/BlockEntities.js';
import { findRecipe, smeltResult, blockDrops } from '../src/gameplay/crafting.js';
import { Vitals } from '../src/player/Vitals.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem, maxDurability } from '../src/items/items.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };
import '../src/gameplay/survival.js';

const FLOOR = 60;
const Y = FLOOR + 1;
function makeWorld(fill = null) {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  const data = new Uint16Array(S * S * H);
  for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
    for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
    fill?.(data, lx, lz);
  }
  const chunk = new Chunk(0, 0);
  chunk.setData(data, computeChunkLight(data));
  world.chunks.set(world.key(0, 0), chunk);
  world.light.stitch(0, 0);
  chunk.lit = true;
  world.unsaved.clear();
  return world;
}
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

// --- Expérience -----------------------------------------------------------------------------------

test('expérience : courbe des niveaux, gain, dépense, mort', () => {
  assert.equal(pointsToNext(0), 7);
  assert.equal(pointsToNext(15), 37);
  assert.equal(pointsToNext(16), 42);
  assert.equal(pointsToNext(30), 112);
  assert.equal(totalForLevel(30), 1395);
  const xp = new Experience();
  assert.equal(xp.add(7), 1);
  assert.equal(xp.level, 1);
  xp.add(1395);
  assert.ok(xp.level >= 30);
  const level = xp.level;
  assert.equal(xp.spend(3), true);
  assert.equal(xp.level, level - 3);
  assert.equal(xp.spend(1000), false);
  const saved = xp.serialize();
  const back = new Experience(); back.restore(saved);
  assert.equal(back.level, xp.level);
  assert.equal(back.seed, xp.seed);
  assert.equal(xp.dropOnDeath(), 100);
  assert.equal(xp.level, 0);
  const small = new Experience(); small.add(20);
  const lvl = small.level;
  assert.equal(small.dropOnDeath(), lvl * 7);
});

test('expérience : minerais, créatures, orbes', () => {
  assert.equal(oreXp('pierre'), 0);
  for (let i = 0; i < 20; i++) { const n = oreXp('minerai_diamant'); assert.ok(n >= 3 && n <= 7); }
  assert.equal(mobXp({ base: { hostile: true } }), 5);
  assert.equal(mobXp({ base: { hostile: true }, baby: true }), 0);
  assert.equal(mobXp({ base: { category: 'ambient' } }), 0);
  const cow = mobXp({ base: { category: 'passive' } });
  assert.ok(cow >= 1 && cow <= 3);
  assert.deepEqual(splitXp(10), [7, 3]);
  assert.equal(splitXp(500).reduce((a, b) => a + b, 0), 500);
  assert.ok(splitXp(500).length <= 8);
});

test('fourneau : l\'expérience de la cuisson attend qu\'on vide la sortie', () => {
  const f = { type: 'fourneau', slots: [{ id: 'minerai_fer', count: 2 }, { id: 'charbon', count: 1 }, null], burn: 0, burnMax: 0, cook: 0 };
  if (!smeltResult('minerai_fer')) return; // pas de cuisson du minerai dans cette version
  for (let i = 0; i < 400; i++) tickFurnace(f, 0.1);
  assert.ok(f.slots[2]?.count >= 1);
  const xp = takeFurnaceXp(f, () => 0);
  assert.ok(xp >= 1);
  assert.equal(takeFurnaceXp(f), 0);
});

// --- Enchantement ---------------------------------------------------------------------------------

test('enchantement : objets enchantables, offres stables, paiement', () => {
  assert.ok(applicableEnchants('pioche_fer').includes('efficacite'));
  assert.ok(!applicableEnchants('pioche_fer').includes('protection'));
  assert.ok(applicableEnchants('casque_fer').includes('apnee'));
  assert.ok(applicableEnchants('canne_a_peche').includes('appat'));
  assert.deepEqual(applicableEnchants('pierre'), []);
  const sword = { id: 'epee_fer', count: 1 };
  const a = enchantOffers(sword, 15, 1234);
  assert.equal(a.length, 3);
  assert.deepEqual(enchantOffers(sword, 15, 1234), a, 'mêmes offres pour le même tirage');
  assert.ok(a[2].cost === 30 || a[2].cost >= 15 * 2 - 1);
  assert.ok(a.every((o) => Object.keys(o.ench).length >= 1));
  for (const o of a) for (const id of Object.keys(o.ench)) assert.ok(applicableEnchants('epee_fer').includes(id), id);
  assert.ok(enchantOffers(sword, 0, 99).every((o) => o.cost <= 12));

  const xp = new Experience(); xp.add(totalForLevel(30));
  const lapis = { id: 'lapis', count: 5 };
  const out = applyOffer(sword, a[2], { xp, creative: false }, lapis);
  assert.ok(out.ench);
  assert.equal(xp.level, 27);
  assert.equal(lapis.count, 2);
  // Pas assez de niveaux ou de lapis : refus.
  assert.equal(applyOffer(sword, a[2], { xp: new Experience(), creative: false }, { id: 'lapis', count: 3 }), null);
  assert.equal(applyOffer(sword, a[0], { xp, creative: false }, { id: 'lapis', count: 0 }), null);
  // Un livre devient un livre enchanté.
  const book = applyOffer({ id: 'livre', count: 1 }, enchantOffers({ id: 'livre', count: 1 }, 5, 3)[0], { creative: true }, null);
  assert.equal(book.id, 'livre_enchante');
});

test('livres enchantés : appliquer, combiner les niveaux', () => {
  const pick = { id: 'pioche_fer', count: 1 };
  const book = { id: 'livre_enchante', count: 1, ench: { efficacite: 2, protection: 3 } };
  const res = applyBook(pick, book);
  assert.deepEqual(res.ench, { efficacite: 2 }, 'Protection ne va pas sur une pioche');
  assert.deepEqual(applyBook(res, book).ench, { efficacite: 3 }, 'deux fois le même niveau : un de plus');
  assert.equal(applyBook(pick, { id: 'livre_enchante', count: 1, ench: { appat: 1 } }), null);
  assert.equal(describeEnchants({ ench: { efficacite: 3, solidite: 1 } }), 'Efficacité III, Solidité I');
});

test('enchantements en jeu : efficacité, tranchant, solidité, protection, fortune', () => {
  const st = { id: 'pioche_fer', count: 1, ench: { efficacite: 3, solidite: 3, fortune: 3 } };
  assert.equal(miningMultiplier(st, true), 6);
  assert.equal(miningMultiplier(st, false), 1);
  assert.equal(bonusDamage({ id: 'epee_fer', ench: { tranchant: 2 } }), 1.5);
  assert.equal(ignoresWear(st, () => 0.1), false);
  assert.equal(ignoresWear(st, () => 0.9), true);
  assert.equal(armorEnchantReduction([{ ench: { protection: 4 } }, null, { ench: { protection: 4 } }, null], 'mob'), 0.32);
  assert.equal(armorEnchantReduction([null, null, null, { ench: { chute_amortie: 4 } }], 'chute'), 0.48);
  assert.equal(armorEnchantReduction([null, null, null, { ench: { chute_amortie: 4 } }], 'mob'), 0);
  const drops = fortuneDrops([{ id: 'diamant', count: 1 }, { id: 'pierre_taillee', count: 1 }], 'pierre_taillee', st, () => 0.99);
  assert.equal(drops[0].count, 4);
  assert.equal(drops[1].count, 1);
});

test('bibliothèques autour de la table', () => {
  const world = makeWorld();
  const x = 8, z = 8;
  world.setBlock(x, Y, z, BLOCK.TABLE_ENCHANTEMENT);
  for (let dx = -2; dx <= 2; dx++) world.setBlock(x + dx, Y, z - 2, BLOCK.BIBLIOTHEQUE);
  assert.equal(countBookshelves(world, x, Y, z), 5);
  world.setBlock(x, Y, z - 1, BLOCK.PIERRE); // une pierre devant masque les trois étagères d'en face
  assert.equal(countBookshelves(world, x, Y, z), 2);
});

test('inventaire : les enchantements suivent la pile', () => {
  const inv = new Inventory(4);
  inv.add('epee_fer', 1, 3, { tranchant: 2 });
  assert.deepEqual(inv.get(0), { id: 'epee_fer', count: 1, damage: 3, ench: { tranchant: 2 } });
  inv.add('livre_enchante', 1, 0, { efficacite: 1 });
  inv.add('livre_enchante', 1, 0, { protection: 1 });
  assert.equal(inv.count('livre_enchante'), 2);
  assert.ok(maxDurability('casque_fer') > 0, 'les armures ont une durabilité');
});

// --- Potions --------------------------------------------------------------------------------------

test('alambic : potion étrange puis potion de rapidité, combustible', () => {
  assert.equal(brewResult('fiole_eau', 'verrue_ardente'), 'potion_etrange');
  assert.equal(brewResult('potion_etrange', 'sucre'), 'potion_rapidite');
  assert.equal(brewResult('fiole_eau', 'sucre'), null);
  const be = newBrewingStand();
  be.slots = [{ id: 'fiole_eau', count: 1 }, null, { id: 'fiole_eau', count: 1 }, { id: 'verrue_ardente', count: 2 }, null];
  for (let i = 0; i < 30; i++) tickBrewingStand(be, 1);
  assert.equal(be.slots[0].id, 'fiole_eau', 'sans poudre de flambeur, rien ne se passe');
  be.slots[4] = { id: 'poudre_flambeur', count: 1 };
  let done = 0;
  for (let i = 0; i <= BREW_SECONDS; i++) if (tickBrewingStand(be, 1)) done++;
  assert.equal(done, 1);
  assert.equal(be.slots[0].id, 'potion_etrange');
  assert.equal(be.slots[2].id, 'potion_etrange');
  assert.equal(be.slots[3].count, 1);
  assert.equal(be.slots[4], null);
  assert.equal(be.fuel, 19);
  // L'alambic est un conteneur sauvegardé.
  const bes = new BlockEntities();
  const b = bes.ensure(1, 2, 3, BLOCK.ALAMBIC);
  assert.equal(b.type, 'alambic');
  assert.equal(b.slots.length, 5);
});

test('potions : effets sur la vie', () => {
  const v = new Vitals();
  v.health = 10;
  assert.deepEqual(drinkPotion(v, 'potion_soin'), { id: 'fiole', count: 1 });
  assert.equal(v.health, 18);
  drinkPotion(v, 'potion_resistance_feu');
  v.health = 20;
  for (let i = 0; i < 40; i++) v.tick(0.1, { inLava: true });
  assert.equal(v.health, 20, 'résistance au feu : la lave ne blesse pas');
  const w = new Vitals();
  drinkPotion(w, 'potion_poison');
  w.health = 3;
  for (let i = 0; i < 400; i++) w.tick(0.1, {});
  assert.equal(w.health, 1, 'le poison ne tue pas');
  const r = new Vitals();
  drinkPotion(r, 'potion_respiration');
  for (let i = 0; i < 300; i++) r.tick(0.1, { headInWater: true });
  assert.equal(r.air, 15);
  const saved = new Vitals(); saved.restore(r.serialize());
  assert.ok(saved.hasEffect('respiration'));
});

// --- Pêche ----------------------------------------------------------------------------------------

test('pêche : attente, prises, Chance de la mer', () => {
  assert.equal(biteDelay(0, () => 0), 5);
  assert.equal(biteDelay(3, () => 0), 2);
  assert.ok(biteDelay(0, () => 0.999) <= 30);
  assert.equal(catchCategory(0, () => 0.01), 'treasure');
  assert.equal(catchCategory(0, () => 0.1), 'junk');
  assert.equal(catchCategory(0, () => 0.5), 'fish');
  assert.equal(catchCategory(3, () => 0.1), 'treasure', 'plus de trésors avec Chance de la mer III');
  let fish = 0;
  for (let i = 0; i < 300; i++) {
    const c = rollCatch();
    assert.ok(getItem(c.stack.id), c.stack.id);
    assert.ok(c.xp >= 1 && c.xp <= 6);
    if (c.category === 'fish') fish++;
  }
  assert.ok(fish > 200);
  assert.equal(findRecipe(['', '', 'baton', '', 'baton', 'ficelle', 'baton', '', 'ficelle'].map((x) => x || null), 3, 3)?.id, 'canne_a_peche');
  assert.equal(smeltResult('saumon_cru'), 'saumon_cuit');
});

// --- Agriculture ----------------------------------------------------------------------------------

test('pieds de citrouille et de pastèque : poussent, puis donnent un fruit à côté', () => {
  const world = makeWorld();
  setSimulationContext({ world, cycle: null });
  world.setBlock(8, FLOOR, 8, BLOCK.TERRE_LABOUREE);
  world.setBlock(9, FLOOR, 8, BLOCK.TERRE);
  world.setBlock(7, FLOOR, 8, BLOCK.TERRE);
  world.setBlock(8, FLOOR, 9, BLOCK.TERRE);
  world.setBlock(8, FLOOR, 7, BLOCK.TERRE);
  world.setBlock(8, Y, 8, BLOCK.PIED_CITROUILLE);
  for (let i = 0; i < 400 && stateOf(world.getBlock(8, Y, 8)).age < 7; i++) {
    randomTick({ world, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8), rng: () => 0 });
  }
  assert.equal(stateOf(world.getBlock(8, Y, 8)).age, 7);
  for (let i = 0; i < 50; i++) randomTick({ world, x: 8, y: Y, z: 8, num: world.getBlock(8, Y, 8), rng: Math.random });
  const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dz]) => world.getBlock(8 + dx, Y, 8 + dz) === BLOCK.CITROUILLE);
  assert.equal(around.length, 1, 'un seul fruit à la fois');
  assert.equal(growFruit(world, 8, Y, 8, 'citrouille'), false);
  assert.deepEqual(blockDrops(BLOCK.PIED_CITROUILLE, null, () => 0), [{ id: 'graines_citrouille', count: 1 }]);
  assert.equal(getItem('graines_pasteque').plants, 'pied_pasteque');
  const melon = blockDrops(BLOCK.PASTEQUE, { tool: { type: 'hache', level: 0 } }, () => 0);
  assert.equal(melon[0].id, 'tranche_pasteque');
  setSimulationContext({ world: null });
});

test('composteur et arrosoir', () => {
  const world = makeWorld();
  world.setBlock(4, Y, 4, BLOCK.COMPOSTEUR);
  assert.equal(compostChance('pierre'), 0);
  assert.ok(compostChance('graines_ble') > 0);
  assert.equal(addCompost(world, 4, Y, 4, 'pierre'), 'refused');
  assert.equal(addCompost(world, 4, Y, 4, 'graines_ble', () => 0.99), 'missed');
  let r;
  for (let i = 0; i < 7; i++) r = addCompost(world, 4, Y, 4, 'pain', () => 0);
  assert.equal(r, 'full');
  assert.equal(stateOf(world.getBlock(4, Y, 4)).level, COMPOST_READY);
  const drops = [];
  const player = { spawnDrop: (x, y, z, s) => drops.push(s), selectedStack: null, creative: false };
  useBlock({ world, player, x: 4, y: Y, z: 4, num: world.getBlock(4, Y, 4) });
  assert.deepEqual(drops, [{ id: 'poudre_os', count: 1 }]);
  assert.equal(stateOf(world.getBlock(4, Y, 4)).level, 0);

  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    world.setBlock(10 + dx, FLOOR, 10 + dz, BLOCK.TERRE_LABOUREE);
    world.setBlock(10 + dx, Y, 10 + dz, BLOCK.CULTURE_BLE);
  }
  assert.equal(waterArea(world, 10, Y, 10, () => 0), 9);
  assert.equal(stateOf(world.getBlock(9, Y, 11)).age, 1);
  assert.equal(waterArea(world, 10, Y, 10, () => 0.9), 0);
});

test('nouvelles recettes de la survie', () => {
  const g = (...c) => c.map((x) => x ?? null);
  assert.equal(findRecipe(g(null, 'livre', null, 'diamant', 'obsidienne', 'diamant', 'obsidienne', 'obsidienne', 'obsidienne'), 3, 3)?.id, 'table_enchantement');
  assert.deepEqual(findRecipe(g('verre', null, 'verre', null, 'verre', null, null, null, null), 3, 3), { id: 'fiole', count: 3 });
  assert.equal(findRecipe(g('lingot_fer', null, null, 'lingot_fer', 'seau', 'lingot_fer', null, 'lingot_fer', null), 3, 3)?.id, 'arrosoir');
  assert.equal(findRecipe(g('bol', 'champignon_brun', 'champignon_rouge', null), 2, 2)?.id, 'ragout_champignons');
  assert.equal(findRecipe(g('citrouille', null, null, null), 2, 2)?.id, 'graines_citrouille');
  const n = 'pepite_or';
  assert.equal(findRecipe(g(n, n, n, n, 'carotte', n, n, n, n), 3, 3)?.id, 'carotte_doree');
});

// --- Lit ------------------------------------------------------------------------------------------

test('lit : réapparition à côté, ou rien si le lit a disparu ou qu\'il est muré', () => {
  const world = makeWorld();
  world.setBlock(5, Y, 5, BLOCK.LIT);
  const spot = bedRespawnSpot(world, { x: 5, y: Y, z: 5 });
  assert.ok(spot);
  assert.ok(Math.abs(spot.x - 5.5) <= 2 && Math.abs(spot.z - 5.5) <= 2);
  assert.equal(world.getBlock(Math.floor(spot.x), spot.y, Math.floor(spot.z)), BLOCK.AIR);
  // Muré : pierre tout autour sur deux étages, et au-dessus.
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = 0; dy <= 2; dy++) {
    if (dx || dz || dy) world.setBlock(5 + dx, Y + dy, 5 + dz, BLOCK.PIERRE);
  }
  assert.equal(bedRespawnSpot(world, { x: 5, y: Y, z: 5 }), null);
  world.setBlock(5, Y, 5, BLOCK.AIR);
  assert.equal(bedRespawnSpot(world, { x: 5, y: Y, z: 5 }), null);
});

test('noms traduits des nouveaux objets', () => {
  const keys = ['table_enchantement', 'alambic', 'composteur'].map((k) => `block.${k}`)
    .concat(['fiole', 'potion_soin', 'livre_enchante', 'canne_a_peche', 'saumon_cru', 'arrosoir', 'graines_pasteque'].map((k) => `item.${k}`));
  for (const k of keys) { assert.ok(fr[k], k); assert.ok(en[k], k); }
  for (const key of ['pied_citrouille', 'pied_pasteque', 'composteur']) assert.ok(BASES[key], key);
  void withState; void BLOCK_DEFS;
});

test('potions en Créatif : les effets durent (seuls les néfastes disparaissent)', () => {
  const v = new Vitals();
  drinkPotion(v, 'potion_rapidite');
  drinkPotion(v, 'potion_poison');
  for (let i = 0; i < 10; i++) v.tick(0.1, { creative: true });
  assert.ok(v.hasEffect('rapidite'));
  assert.ok(!v.hasEffect('poison'));
  assert.ok(v.effect('rapidite').seconds < 180);
});
