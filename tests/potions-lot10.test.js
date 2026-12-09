// Lot 10 : potions prolongées et renforcées, nouvelles potions (lenteur, blessure, invisibilité, plume,
// carapace, dépérissement, bourrasque, toile, gelée, vermine), fioles funestes, flèches à effet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { BLOCK } from '../src/world/blocks.js';
import { ITEMS, getItem } from '../src/items/items.js';
import { iconMask } from '../src/items/icons.js';
import { badgeRows } from '../src/items/icons.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import {
  brewResult, brewKind, drinkPotion, drinkMessage, speedFactor, strengthBonus, INGREDIENTS, MOD_INGREDIENTS, CORRUPTER, EFFECT_INFO, tickBrewingStand, newBrewingStand,
} from '../src/gameplay/potions.js';
import { Vitals } from '../src/player/Vitals.js';
import { tickTrials } from '../src/gameplay/epreuves.js';
import { BlockEntities } from '../src/gameplay/BlockEntities.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { TICK } from '../src/entity/Body.js';
import { weave, gust, deathEffect } from '../src/gameplay/potionEffects.js';
import { glyphCubes, romanRows, HOURGLASS, SKULL } from '../src/render/potionFX.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const NEW = ['lenteur', 'blessure', 'invisibilite', 'plume', 'carapace', 'deperissement', 'bourrasque', 'toile', 'gelee', 'vermine'];

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) { const b = blocks.get(k(x, y, z)); return b !== undefined ? b : y <= 0 ? BLOCK.PIERRE : 0; },
    isChunkReadyAt: () => true,
  };
}
function makeManager() {
  const world = makeWorld();
  const player = {
    position: new THREE.Vector3(30.5, 1, 30.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8, mode: 'survie', dead: false, creative: false,
    yaw: 0, pitch: 0, vitals: new Vitals(), damage() { return true; },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 } });
  entities.spawning = false;
  return { entities, world, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };

test('chaque nouvelle potion existe à boire, jetable, persistante et en flèche, nommée en français et en anglais', () => {
  for (const f of NEW) {
    for (const k of [`potion_${f}`, `potion_${f}_jetable`, `potion_${f}_persistante`, `fleche_${f}`]) {
      assert.ok(getItem(k), k);
      assert.ok(fr[`item.${k}`] && en[`item.${k}`], `nom de ${k}`);
    }
    if (f !== 'blessure') assert.ok(EFFECT_INFO[f], `effet ${f} affiché`); // la blessure est instantanée
  }
  for (const k of ['potion_force_ii', 'potion_force_prolongee', 'potion_lenteur_iv', 'potion_soin_ii', 'potion_carapace_ii', 'fleche_poison_ii', 'fleche_vision_nocturne_prolongee',
    'fiole_funeste', 'fiole_funeste_v', 'potion_fade', 'potion_trouble', 'fiole_eau_jetable', 'potion_etrange_persistante', 'poudre_lumineuse']) {
    assert.ok(getItem(k), k);
    assert.ok(iconMask(k), `icône de ${k}`);
  }
  assert.equal(fr['item.potion_force_ii'], 'Potion de force II');
  assert.equal(fr['item.potion_lenteur_iv'], 'Potion de lenteur IV');
  assert.equal(fr['item.fleche_rapidite_prolongee'], 'Flèche de rapidité prolongée');
  assert.equal(en['item.potion_saut_prolongee_jetable'], 'Extended Splash Potion of Leaping');
  // Les badges : II, IV en chiffres romains ; un sablier pour les prolongées.
  assert.equal(getItem('potion_force_ii').icon.badge, 'II');
  assert.equal(getItem('potion_lenteur_iv_persistante').icon.badge, 'IV');
  assert.equal(getItem('fleche_force_prolongee').icon.badge, 'prolongee');
  assert.deepEqual(badgeRows('II'), ['x.x', 'x.x', 'x.x', 'x.x']);
  assert.deepEqual(badgeRows('IV'), ['x.x.x', 'x.x.x', 'x.x.x', 'x..x.']);
});

test('alambic : voltite → prolongée, poudre lumineuse → renforcée, nouvelles infusions depuis la potion étrange', () => {
  assert.equal(brewResult('potion_force', 'poudre_voltite'), 'potion_force_prolongee');
  assert.equal(brewResult('potion_force', 'poudre_lumineuse'), 'potion_force_ii');
  assert.equal(brewResult('potion_regeneration', 'poudre_lumineuse'), 'potion_regeneration_ii');
  assert.equal(brewResult('potion_lenteur', 'poudre_lumineuse'), 'potion_lenteur_iv');
  assert.equal(brewResult('potion_soin', 'poudre_voltite'), null, 'le soin est instantané : rien à prolonger');
  assert.equal(brewResult('potion_etrange', 'membrane_engoulevent'), 'potion_plume');
  assert.equal(brewResult('potion_etrange', 'ecaille_tortue'), 'potion_carapace');
  assert.equal(brewResult('potion_etrange', 'charge_vent'), 'potion_bourrasque');
  assert.equal(brewResult('potion_etrange', 'toile'), 'potion_toile');
  assert.equal(brewResult('potion_etrange', 'bloc_slime'), 'potion_gelee');
  assert.equal(brewResult('potion_etrange', 'pierre'), 'potion_vermine');
  assert.equal(brewResult('fiole_eau', 'poudre_voltite'), 'potion_fade');
  assert.equal(brewResult('fiole_eau', 'poudre_lumineuse'), 'potion_trouble');
  // Les variantes se lancent aussi.
  assert.equal(brewResult('potion_force_ii', 'poudre_a_canon'), 'potion_force_ii_jetable');
  assert.equal(brewResult('potion_force_ii_jetable', 'eclat_amethyste'), 'potion_force_ii_persistante');
  for (const i of Object.values(MOD_INGREDIENTS)) assert.ok(INGREDIENTS.has(i));
  // Poudre lumineuse : on l'écrase depuis la pierre lumineuse.
  assert.deepEqual(findRecipe([null, null, null, null, 'pierre_lumineuse', null, null, null, null], 3, 3), { id: 'poudre_lumineuse', count: 4 });
});

test('l\'œil fermenté renverse une potion, en gardant son renfort', () => {
  assert.equal(brewResult('potion_soin', CORRUPTER), 'potion_blessure');
  assert.equal(brewResult('potion_soin_ii', CORRUPTER), 'potion_blessure_ii');
  assert.equal(brewResult('potion_poison_ii', CORRUPTER), 'potion_blessure_ii');
  assert.equal(brewResult('potion_vision_nocturne_prolongee', CORRUPTER), 'potion_invisibilite_prolongee');
  assert.equal(brewResult('potion_rapidite', CORRUPTER), 'potion_lenteur');
  assert.equal(brewResult('potion_rapidite_ii', CORRUPTER), 'potion_lenteur_iv');
  assert.equal(brewResult('potion_saut_prolongee', CORRUPTER), 'potion_lenteur_prolongee');
  assert.equal(brewKind('potion_soin', CORRUPTER, 'potion_blessure').kind, 'renverse');
  assert.equal(brewKind('potion_force', 'poudre_lumineuse', 'potion_force_ii').kind, 'renfort');
  assert.equal(brewKind('potion_force', 'poudre_voltite', 'potion_force_prolongee').kind, 'prolongee');
});

test('infusion d\'un renfort : l\'alambic annonce sa nature pour l\'animation', () => {
  const be = newBrewingStand();
  be.slots[0] = { id: 'potion_force', count: 1 };
  be.slots[3] = { id: 'poudre_lumineuse', count: 1 };
  be.slots[4] = { id: 'poudre_flambeur', count: 1 };
  const bes = new BlockEntities();
  const s = bes.ensure(1, 2, 3, BLOCK.ALAMBIC);
  Object.assign(s, be);
  const got = [];
  const off = events.on('brew:done', (e) => got.push(e));
  for (let t = 0; t < 25; t += 0.1) bes.tick(0.1);
  off();
  assert.equal(s.slots[0].id, 'potion_force_ii');
  assert.equal(got[0].kind, 'renfort');
  assert.equal(got[0].badge, 'II');
  assert.ok(tickBrewingStand);
});

test('boire : niveaux et effets des potions renforcées', () => {
  const v = new Vitals();
  drinkPotion(v, 'potion_force_ii');
  assert.equal(v.effectLevel('force'), 2);
  assert.equal(strengthBonus(v), 6);
  assert.equal(drinkMessage('potion_force_ii'), 'Force II · 1:30');
  assert.equal(drinkMessage('potion_force_prolongee'), 'Force · 8:00');
  assert.equal(drinkMessage('fiole_funeste_iii'), 'Présage funeste III · 1:40:00');

  const slow = new Vitals();
  drinkPotion(slow, 'potion_lenteur_iv');
  assert.ok(Math.abs(speedFactor(slow) - 0.4) < 1e-9, 'lenteur IV : -60 %');

  // Carapace : lourd mais solide (résistance III).
  const shell = new Vitals();
  drinkPotion(shell, 'potion_carapace');
  assert.ok(speedFactor(shell) < 0.5);
  shell.damage(10, 'mob');
  assert.equal(shell.health, 20 - 4);

  // Blessure : instantanée, II double.
  const hurt = new Vitals();
  drinkPotion(hurt, 'potion_blessure_ii');
  assert.equal(hurt.health, 20 - 12);
  assert.equal(hurt.effects.length, 0);
});

test('dépérissement : il ronge jusqu\'à la mort ; poison II plus rapide', () => {
  const v = new Vitals();
  v.hunger = 10; // ni régénération naturelle ni famine
  v.addEffect('deperissement', 100);
  for (let t = 0; t < 60; t += 0.05) v.tick(0.05);
  assert.ok(v.dead || v.health === 0, 'le dépérissement tue');
  const p1 = new Vitals(), p2 = new Vitals();
  p1.hunger = p2.hunger = 10;
  p1.addEffect('poison', 10); p2.addEffect('poison', 10, { level: 2 });
  for (let t = 0; t < 5; t += 0.05) { p1.tick(0.05); p2.tick(0.05); }
  assert.ok(20 - p2.health > 20 - p1.health);
});

test('fiole funeste : le présage rend l\'épreuve funeste en plein jour, plus longue, puis se dissipe', () => {
  const world = makeWorld(), bes = new BlockEntities();
  world.setBlock(0, 5, 0, BLOCK.GENERATEUR_EPREUVES);
  const be = bes.ensure(0, 5, 0, BLOCK.GENERATEUR_EPREUVES);
  be.mob = 'zombie';
  const v = new Vitals();
  drinkPotion(v, 'fiole_funeste_iii');
  const player = { position: { x: 3, y: 5, z: 0 }, creative: false, mode: 'survie', vitals: v };
  const omens = [];
  const off = events.on('trial:omen', (e) => omens.push(e));
  tickTrials({ bes, world, player, entities: { mobs: [], spawnMob: () => null }, dt: 0.25, night: false });
  off();
  assert.equal(be.funeste, true);
  assert.equal(omens[0]?.level, 3);
  assert.equal(v.effectLevel('presage'), 0, 'le présage est consommé');
  assert.ok(be.total > 9);
});

test('créatures : blessure, lenteur, invisibilité, et la vermine fait sortir des lépismes', () => {
  const { entities, player } = makeManager();
  const pig = entities.spawnMob('cochon', 0.5, 1, 0.5);
  const hp = pig.hp;
  pig.applyEffect(getItem('fleche_blessure').arrow.effect, 0x5e1418);
  assert.ok(pig.hp < hp, 'la blessure entame la créature');
  // Mort-vivant : la blessure le soigne.
  const z = entities.spawnMob('zombie', 4.5, 1, 0.5);
  z.hp = 5;
  z.applyEffect(getItem('fleche_blessure').arrow.effect, 0x5e1418);
  assert.ok(z.hp > 5);
  // Joueur invisible : le zombie ne le remarque qu'à bout portant.
  player.vitals.addEffect('invisibilite', 60);
  z.position.set(player.position.x + 6, 1, player.position.z);
  z.updateTarget();
  assert.equal(z.target, null);
  // Vermine.
  const cow = entities.spawnMob('vache', 10.5, 1, 10.5);
  cow.maxHp = cow.hp = 400;
  cow.applyEffect({ type: 'vermine', seconds: 180 }, 0x8c8a78);
  const before = entities.mobs.filter((m) => m.type === 'lepisme').length;
  for (let i = 0; i < 40; i++) { cow.hurtTime = 0; cow.hurt(1, { x: 1, z: 0 }); run(entities, TICK); }
  assert.ok(entities.mobs.filter((m) => m.type === 'lepisme').length > before, 'des lépismes sortent');
});

test('à la mort : bourrasque repousse, toile tisse, gelée libère des slimes', () => {
  const { entities, world, player } = makeManager();
  // Toile.
  const cells = weave(world, 5.5, 1, 5.5, () => 0.5);
  assert.ok(cells.length >= 2);
  for (const [x, y, z] of cells) assert.equal(world.getBlock(x, y, z), BLOCK.TOILE);
  // Bourrasque : le joueur tout près est soufflé.
  player.position.set(1.5, 1, 0.5);
  gust(entities, 0.5, 1.5, 0.5);
  assert.ok(player.velocity.x > 3 && player.velocity.y > 2);
  // Gelée : deux petits slimes.
  const pig = entities.spawnMob('cochon', 20.5, 1, 20.5);
  pig.applyEffect({ type: 'gelee', seconds: 180 }, 0x5aae46);
  pig.die();
  const n = entities.mobs.filter((m) => m.type === 'slime').length;
  assert.equal(deathEffect(entities, pig), 'gelee');
  assert.equal(entities.mobs.filter((m) => m.type === 'slime').length, n + 2);
  assert.equal(deathEffect(entities, pig), null, 'une seule fois');
});

test('flèches à effet : une recette pour chaque persistante, la durée et le niveau passent', () => {
  const F = 'fleche';
  for (const it of Object.values(ITEMS)) {
    if (!it.arrow?.effect) continue;
    const pot = it.key.replace(/^fleche_/, 'potion_') + '_persistante';
    assert.ok(getItem(pot), pot);
    assert.deepEqual(findRecipe([F, F, F, F, pot, F, F, F, F], 3, 3), { id: it.key, count: 8 }, it.key);
  }
  assert.equal(getItem('fleche_force_ii').arrow.effect.level, 2);
});

test('animations : sablier, crâne et chiffres de voxels', () => {
  const hg = glyphCubes(HOURGLASS, 0.1, { depth: 3 });
  assert.ok(hg.length > 60);
  const sk = glyphCubes(SKULL, 0.1, { depth: 3, front: 'en' });
  // Les yeux ne sont posés que devant.
  const eyes = sk.filter((c) => c.color[1] > 0.8 && c.color[0] < 0.4);
  assert.ok(eyes.length >= 8 && eyes.every((c) => c.to[2] > 0));
});

test('chiffres romains en relief au-dessus de l\'alambic', () => {
  assert.deepEqual(romanRows('IV').map((r) => r.length), Array(6).fill(10));
  assert.equal(romanRows('II')[0], 'xxx..xxx');
});
