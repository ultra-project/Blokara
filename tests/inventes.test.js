// Blocs inventés : récifite, opaline, malle de voyage, phare, ancre de retour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BASES } from '../src/world/blocks.js';
import { useBlock } from '../src/world/behaviors.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { phareActive, phareTick } from '../src/gameplay/blocs.js';
import { bedRespawnSpot } from '../src/gameplay/sleep.js';
import { Inventory } from '../src/items/Inventory.js';
import { Vitals } from '../src/player/Vitals.js';
import { getItem } from '../src/items/items.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

function memoryWorld(fill = () => BLOCK.AIR) {
  const m = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return { getBlock: (x, y, z) => m.get(k(x, y, z)) ?? fill(x, y, z), setBlock(x, y, z, n) { m.set(k(x, y, z), n); return true; } };
}
const g = (...c) => c;

test('inventés : familles de récifite et d\'opaline, noms et recettes', () => {
  for (const key of ['recifite', 'briques_recifite', 'recifite_sombre', 'lanterne_recifite', 'escaliers_recifite', 'dalle_recifite', 'muret_recifite',
    'opaline', 'briques_opaline', 'pilier_opaline', 'escaliers_opaline', 'dalle_opaline', 'malle_voyage', 'phare', 'ancre_retour']) {
    assert.ok(BASES[key], key);
    assert.ok(fr[`block.${key}`] && en[`block.${key}`], `nom de ${key}`);
  }
  const e = 'eclat_recifite';
  assert.deepEqual(findRecipe(g(e, e, e, e), 2, 2), { id: 'recifite', count: 1 });
  assert.deepEqual(findRecipe(g('bloc_quartz', 'bloc_quartz', 'bloc_quartz', 'eclat_amethyste'), 2, 2), { id: 'opaline', count: 4 });
  assert.equal(BASES.lanterne_recifite.light, 15);
});

test('inventés : la malle de voyage est un coffre qui garde son contenu dans l\'objet', () => {
  assert.equal(CONTAINER_TYPES[BLOCK.MALLE_VOYAGE], 'coffre');
  assert.equal(getItem('malle_voyage').stack, 1);
  const inv = new Inventory(36);
  const contents = [{ id: 'diamant', count: 3 }, { id: 'pain', count: 5 }];
  inv.add('malle_voyage', 1, 0, null, { contents });
  const slot = inv.slots.find((s) => s?.id === 'malle_voyage');
  assert.deepEqual(slot.contents, contents);
  // Deux malles pleines ne s'empilent pas.
  inv.add('malle_voyage', 1, 0, null, { contents: [] });
  assert.equal(inv.slots.filter((s) => s?.id === 'malle_voyage').length, 2);
});

test('inventés : le phare s\'allume sur un socle de métal à ciel ouvert', () => {
  const w = memoryWorld();
  w.setBlock(0, 64, 0, BLOCK.PHARE);
  assert.equal(phareActive(w, 0, 64, 0), false);
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) w.setBlock(x, 63, z, x === 0 ? BLOCK.BLOC_OR : BLOCK.BLOC_FER);
  assert.equal(phareActive(w, 0, 64, 0), true);
  const player = { vitals: new Vitals(), position: { x: 10, y: 64, z: 5 } };
  assert.ok(phareTick(w, 0, 64, 0, player));
  assert.ok(player.vitals.hasEffect('rapidite') && player.vitals.hasEffect('force'));
  // Trop loin : rien.
  const far = { vitals: new Vitals(), position: { x: 60, y: 64, z: 0 } };
  assert.equal(phareTick(w, 0, 64, 0, far), false);
  // Un toit de pierre l'éteint ; du verre non.
  w.setBlock(0, 70, 0, BLOCK.VERRE);
  assert.equal(phareActive(w, 0, 64, 0), true);
  w.setBlock(0, 71, 0, BLOCK.PIERRE);
  assert.equal(phareActive(w, 0, 64, 0), false);
});

test('inventés : l\'ancre de retour fixe la réapparition, même de jour', () => {
  const w = memoryWorld((x, y) => (y < 64 ? BLOCK.PIERRE : BLOCK.AIR));
  w.setBlock(0, 64, 0, BLOCK.ANCRE_RETOUR);
  const player = {};
  assert.ok(useBlock({ world: w, player, x: 0, y: 64, z: 0, num: BLOCK.ANCRE_RETOUR }));
  assert.deepEqual(player.bedSpawn, { x: 0, y: 64, z: 0 });
  assert.ok(bedRespawnSpot(w, player.bedSpawn));
  w.setBlock(0, 64, 0, BLOCK.AIR);
  assert.equal(bedRespawnSpot(w, player.bedSpawn), null);
});
