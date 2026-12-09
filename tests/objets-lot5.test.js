// Lot 5b : pinceau et archéologie, talisman de survie, corne d'appel, charge ardente, cartes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { useBlock } from '../src/world/behaviors.js';
import '../src/gameplay/index.js';
import { ARCHEO, ARCHEO_ITEMS, BRUSH_STROKES, saveByTalisman } from '../src/gameplay/objets.js';
import { useItem, DEATH_SAVERS } from '../src/gameplay/itemUse.js';
import { Inventory } from '../src/items/Inventory.js';
import { ITEMS } from '../src/items/items.js';
import { Vitals } from '../src/player/Vitals.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };

function tinyWorld() {
  const m = new Map();
  return { getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0, setBlock: (x, y, z, n) => { m.set(`${x},${y},${z}`, n); return true; } };
}
function fakePlayer(held) {
  const inventory = new Inventory(36);
  if (held) inventory.set(0, { id: held, count: 1 });
  const drops = [];
  return {
    inventory, drops, selected: 0, creative: false, vitals: new Vitals(), position: { x: 0, y: 0, z: 0 }, yaw: 0,
    target: { normal: { x: 0, y: 1, z: 0 } },
    get heldItem() { const s = inventory.get(this.selected); return s ? ITEMS[s.id] : null; },
    useDurability() {},
    spawnDrop(x, y, z, stack) { drops.push(stack); },
  };
}
const seen = (name) => { const got = []; const off = events.on(name, (e) => got.push(e)); return { got, off }; };

test('le pinceau dégage un trésor en quatre coups ; le bloc redevient du sable', () => {
  const w = tinyWorld(), p = fakePlayer('pinceau');
  w.setBlock(0, 0, 0, BLOCK.SABLE_SUSPECT);
  const brushes = seen('archeo:brush'), found = seen('archeo:found');
  for (let i = 0; i < BRUSH_STROKES; i++) {
    assert.equal(useBlock({ world: w, player: p, x: 0, y: 0, z: 0, num: w.getBlock(0, 0, 0) }), true);
  }
  brushes.off(); found.off();
  assert.equal(w.getBlock(0, 0, 0), BLOCK.SABLE);
  assert.equal(brushes.got.length, BRUSH_STROKES);
  assert.equal(found.got.length, 1);
  assert.equal(p.drops.length, 1);
  assert.ok(ARCHEO.sable_suspect.some(([id]) => id === p.drops[0].id));
  // Sans pinceau, rien ne se passe.
  w.setBlock(1, 0, 0, BLOCK.GRAVIER_SUSPECT);
  assert.equal(useBlock({ world: w, player: fakePlayer(null), x: 1, y: 0, z: 0, num: BLOCK.GRAVIER_SUSPECT }), false);
});

test('20 tessons de poterie, tous trouvables, et quatre d’entre eux font un vase décoré', () => {
  const sherds = Object.keys(ITEMS).filter((k) => k.startsWith('tesson_'));
  assert.equal(sherds.length, 20);
  for (const k of sherds) {
    assert.ok(ARCHEO_ITEMS.includes(k), k);
    assert.match(fr[`item.${k}`], /^Tesson de poterie : /);
  }
  const T = 'tesson_soleil';
  assert.equal(findRecipe([null, T, null, 'tesson_lune', null, 'tesson_cerf', null, 'tesson_oeil', null], 3, 3)?.id, 'vase_decore');
  assert.equal(findRecipe(['plume', 'lingot_cuivre', 'baton'], 1, 3)?.id, 'pinceau');
});

test('le talisman de survie empêche une mort, une seule fois', () => {
  assert.ok(DEATH_SAVERS.includes(saveByTalisman));
  const p = fakePlayer('talisman_survie');
  p.vitals.health = 0;
  const flash = seen('talisman:use');
  assert.equal(saveByTalisman(p), true);
  flash.off();
  assert.equal(flash.got.length, 1);
  assert.ok(p.vitals.health > 0 && p.vitals.hasEffect('regeneration'));
  assert.equal(p.inventory.get(0), null);
  assert.equal(saveByTalisman(p), false);
});

test('corne d’appel : un appel, puis 7 s de silence ; charge ardente et cartes', () => {
  const p = fakePlayer('corne_appel');
  const blows = seen('horn:blow');
  useItem({ player: p, item: ITEMS.corne_appel });
  useItem({ player: p, item: ITEMS.corne_appel });
  blows.off();
  assert.equal(blows.got.length, 1);
  assert.equal(findRecipe(['poudre_flambeur', 'charbon', 'poudre_a_canon'], 3, 1)?.id, 'charge_ardente');
  assert.equal(ITEMS.charge_ardente.kind, 'igniter');
  // La carte vierge devient une carte et ouvre la carte du monde.
  const q = fakePlayer('carte_vierge');
  const maps = seen('map:open');
  useItem({ player: q, item: ITEMS.carte_vierge });
  maps.off();
  assert.equal(maps.got.length, 1);
  assert.ok(q.inventory.count?.('carte') === 1 || [...Array(36).keys()].some((i) => q.inventory.get(i)?.id === 'carte'));
  void withState; void BLOCK_DEFS;
});
