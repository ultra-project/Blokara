// Lot 5c : potions jetables et persistantes, fusées de feu d'artifice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK } from '../src/world/blocks.js';
import '../src/gameplay/index.js';
import { Throwables, CLOUD_SECONDS, ROCKET_FLIGHT, FIREWORK_PALETTES } from '../src/gameplay/throwables.js';
import { brewResult, INGREDIENTS } from '../src/gameplay/potions.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { Inventory } from '../src/items/Inventory.js';
import { ITEMS } from '../src/items/items.js';
import { Vitals } from '../src/player/Vitals.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };

/** Sol de pierre en y = 0, air au-dessus. */
const world = { getBlock: (x, y) => (y <= 0 ? BLOCK.PIERRE : 0) };
const player = () => ({ position: { x: 0, y: 1, z: 0 }, vitals: new Vitals(), dead: false });
const seen = (name) => { const got = []; const off = events.on(name, (e) => got.push(e)); return { got, off }; };
const run = (t, s) => { for (let k = 0; k < s * 20; k++) t.update(0.05); };

test('alambic : potion + poudre à canon → jetable ; jetable + éclat d’améthyste → persistante', () => {
  assert.equal(brewResult('potion_soin', 'poudre_a_canon'), 'potion_soin_jetable');
  assert.equal(brewResult('potion_saut_jetable', 'eclat_amethyste'), 'potion_saut_persistante');
  assert.ok(INGREDIENTS.has('poudre_a_canon') && INGREDIENTS.has('eclat_amethyste'));
  assert.equal(fr['item.potion_vision_nocturne_persistante'], 'Potion persistante de vision nocturne');
  assert.equal(Object.values(ITEMS).filter((i) => i.potion?.thrown).length, 92); // 10 potions et leurs variantes du lot 10, bases comprises
});

test('une potion jetable éclate au sol et donne son effet au joueur proche', () => {
  const pl = player();
  const t = new Throwables({ world, player: pl });
  const splash = seen('potion:splash');
  t.throwPotion('potion_rapidite_jetable', { x: 0, y: 3, z: 0 }, { x: 0, y: -1, z: 0.2 });
  run(t, 2);
  splash.off(); t.dispose();
  assert.equal(splash.got.length, 1);
  assert.ok(pl.vitals.hasEffect('rapidite'));
  assert.equal(t.potions.length, 0);
});

test('une potion persistante laisse un nuage 15 s qui donne l’effet par doses', () => {
  const pl = player();
  const t = new Throwables({ world, player: pl });
  t.throwPotion('potion_regeneration_persistante', { x: 0, y: 3, z: 0 }, { x: 0, y: -1, z: 0 });
  run(t, 0.6);
  assert.equal(t.clouds.length, 1);
  assert.equal(pl.vitals.hasEffect('regeneration'), false); // pas d'effet direct à l'éclatement
  const puffs = seen('potion:cloud');
  run(t, 2);
  assert.ok(pl.vitals.hasEffect('regeneration'));
  run(t, CLOUD_SECONDS);
  puffs.off(); t.dispose();
  assert.equal(t.clouds.length, 0);
  assert.ok(puffs.got.length > 20);
});

test('la fusée monte puis éclate en gerbe ; recettes de l’étoile et de la fusée', () => {
  const t = new Throwables({ world, rng: () => 0.3 });
  const burst = seen('firework:burst'), trail = seen('firework:trail');
  t.launchRocket(0.5, 1.1, 0.5);
  run(t, ROCKET_FLIGHT[1] + 0.2);
  burst.off(); trail.off(); t.dispose();
  assert.equal(burst.got.length, 1);
  assert.ok(burst.got[0].y > 12, `hauteur ${burst.got[0].y}`);
  assert.ok(FIREWORK_PALETTES.includes(burst.got[0].palette));
  assert.ok(trail.got.length > 10);
  assert.equal(findRecipe(['poudre_a_canon', 'colorant_rouge'], 2, 1)?.id, 'etoile_artifice');
  assert.equal(findRecipe(['papier', 'poudre_a_canon', 'etoile_artifice'], 3, 1)?.id, 'fusee_artifice');
});

test('clic droit : la potion jetable part et quitte la main ; la fusée se pose sur le bloc visé', () => {
  const inv = new Inventory(36);
  inv.set(0, { id: 'potion_poison_jetable', count: 1 });
  const p = { inventory: inv, selected: 0, creative: false, position: { x: 0, y: 1, z: 0 }, lookDir: { x: 0, y: 0, z: -1 } };
  const thrown = seen('potion:throw');
  assert.equal(useItem({ player: p, item: ITEMS.potion_poison_jetable }), true);
  thrown.off();
  assert.equal(thrown.got.length, 1);
  assert.equal(inv.get(0), null);
  inv.set(0, { id: 'fusee_artifice', count: 2 });
  const launch = seen('firework:launch');
  useItem({ player: p, item: ITEMS.fusee_artifice, target: { pos: { x: 3, y: 0, z: 3 }, normal: { x: 0, y: 1, z: 0 } } });
  launch.off();
  assert.equal(launch.got.length, 1);
  assert.equal(inv.get(0).count, 1);
});
