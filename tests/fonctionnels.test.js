// Blocs fonctionnels (lot 3) : postes à écran (tailleur de pierre, meule, enclume, table de forge),
// pupitre, chaudron, tourne-disque, cloche, feu de camp, bougies, bibliothèque sculptée, lumières,
// fourneaux spécialisés ; recettes, onglet Créatif et noms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BLOCK_BY_KEY, BASES, withState } from '../src/world/blocks.js';
import { useBlock, placementFor, collisionBoxes } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import '../src/gameplay/index.js';
import { setMachineBlockEntities } from '../src/gameplay/voltite-machines.js';
import { cauldronUse, campfireResult, stepCampfire, addToCampfire, CAMPFIRE_COOK_TICKS } from '../src/gameplay/fonctionnels.js';
import { stonecutterOutputs, grindstoneResult, anvilResult, smithingResult, stationOf, ANVIL_WEAR } from '../src/gameplay/stations.js';
import { BlockEntities, CONTAINER_TYPES, tickFurnace } from '../src/gameplay/BlockEntities.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { itemCategory } from '../src/items/categories.js';
import { ITEMS } from '../src/items/items.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const FLOOR = 60;
const Y = FLOOR + 1;

function makeWorld() {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -1; cx <= 0; cx++) {
    for (let cz = -1; cz <= 0; cz++) {
      const data = new Uint16Array(S * S * H);
      for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
        for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
      }
      const chunk = new Chunk(cx, cz);
      chunk.setData(data, computeChunkLight(data));
      world.chunks.set(world.key(cx, cz), chunk);
      world.light.stitch(cx, cz);
      chunk.lit = true;
    }
  }
  const be = new BlockEntities();
  setMachineBlockEntities(be);
  const dropped = [];
  globalThis.blokara = { world, entities: { spawnItem: (x, y, z, stack) => dropped.push({ ...stack }) } };
  return { world, be, dropped };
}

const num = (key, state = {}) => withState(BLOCK_BY_KEY[key], state);
const st = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].state;

/** Faux joueur : une main (une pile), en survie. */
function fakePlayer(stack) {
  const slots = [stack ? { ...stack } : null];
  return {
    selected: 0, creative: false, position: { x: 0, y: Y, z: 0 }, dropped: [],
    get selectedStack() { return slots[0]; },
    get heldItem() { return slots[0] ? ITEMS[slots[0].id] : null; },
    inventory: {
      slots,
      removeFrom(i, n) { slots[i].count -= n; if (slots[i].count <= 0) slots[i] = null; },
      set(i, s) { slots[i] = s; },
      add() { return 1; },
    },
    useDurability() {},
    spawnDrop(x, y, z, s) { this.dropped.push({ ...s }); },
  };
}
const use = (world, player, x, y, z) => useBlock({ world, player, x, y, z, num: world.getBlock(x, y, z) });

const NEW_KEYS = ['haut_fourneau', 'fumoir', 'tailleur_pierre', 'meule', 'enclume', 'table_forge', 'table_cartographie',
  'table_archerie', 'metier_a_tisser', 'tonneau', 'coffre_cuivre', 'coffre_elise', 'pupitre', 'chaudron', 'tourne_disque',
  'cloche', 'bibliotheque_sculptee', 'feu_de_camp', 'feu_de_camp_ames', 'bougie', 'bougie_rouge', 'torche_cuivre', 'torche_ames',
  'baguette_lumineuse', 'conduit', 'magnetite', 'paratonnerre'];

test('blocs fonctionnels : présents, nommés en deux langues, rangés dans le Créatif', () => {
  for (const k of NEW_KEYS) {
    assert.ok(BASES[k], `bloc ${k}`);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `noms de ${k}`);
    assert.ok(itemCategory(k), `onglet de ${k}`);
  }
});

test('recettes : stations, bougies et lumières se fabriquent', () => {
  const p = 'planches_chene';
  const enclume = findRecipe(['bloc_fer', 'bloc_fer', 'bloc_fer', null, 'lingot_fer', null, 'lingot_fer', 'lingot_fer', 'lingot_fer'], 3, 3);
  assert.equal(enclume?.id, 'enclume');
  const tonneau = findRecipe([p, 'dalle_chene', p, p, null, p, p, 'dalle_chene', p], 3, 3);
  assert.equal(tonneau?.id, 'tonneau');
});

test('tailleur de pierre : une pierre donne ses dérivés (dalles par deux)', () => {
  const out = stonecutterOutputs('pierre');
  assert.ok(out.length >= 3);
  const slab = out.find((o) => BASES[o.id].model === 'slab');
  assert.ok(slab && slab.count === 2, 'dalle par deux');
  assert.deepEqual(stonecutterOutputs('planches_chene'), []);
});

test('meule, enclume, table de forge', () => {
  const g = grindstoneResult([{ id: 'pioche_fer', count: 1, damage: 200 }, { id: 'pioche_fer', count: 1, damage: 200 }]);
  assert.ok(g && (g.stack.damage ?? 0) < 200);
  const e = grindstoneResult([{ id: 'pioche_fer', count: 1, ench: { efficacite: 2 } }, null]);
  assert.ok(e && !e.stack.ench && e.xp > 0);
  const a = anvilResult([{ id: 'pioche_fer', count: 1, damage: 200 }, { id: 'lingot_fer', count: 5 }]);
  assert.ok(a && (a.stack.damage ?? 0) === 0 && a.use <= 5 && a.cost > 0);
  assert.equal(smithingResult([{ id: 'gabarit_equitine', count: 1 }, { id: 'pioche_diamant', count: 1 }, { id: 'eclat_equitine', count: 1 }])?.stack.id, 'pioche_equitine');
  assert.equal(smithingResult([null, { id: 'pioche_diamant', count: 1 }, { id: 'eclat_equitine', count: 1 }]), null);
  assert.equal(stationOf(BLOCK_BY_KEY.meule), 'meule');
  assert.equal(stationOf(BLOCK_BY_KEY.enclume_ebrechee), 'enclume_ebrechee');
  assert.equal(ANVIL_WEAR.enclume, 'enclume_ebrechee');
});

test('pupitre : poser et reprendre un livre', () => {
  const { world } = makeWorld();
  world.setBlock(0, Y, 0, num('pupitre'));
  const p = fakePlayer({ id: 'livre', count: 1 });
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).livre, true);
  assert.equal(p.selectedStack, null);
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).livre, false);
  assert.deepEqual(p.dropped, [{ id: 'livre', count: 1 }]);
});

test('chaudron : seaux et fioles', () => {
  const c = num('chaudron');
  const full = cauldronUse(c, 'seau_eau');
  assert.equal(BLOCK_DEFS[full.num].state.level, 3);
  assert.equal(full.give, 'seau');
  const one = cauldronUse(full.num, 'fiole');
  assert.equal(BLOCK_DEFS[one.num].state.level, 2);
  assert.equal(one.give, 'fiole_eau');
  assert.equal(cauldronUse(one.num, 'seau'), null, 'un seau ne prend qu\'un chaudron plein');
  const lava = cauldronUse(c, 'seau_lave');
  assert.equal(BLOCK_DEFS[lava.num].state.lave, true);
  assert.equal(BLOCK_DEFS[lava.num].light, 15, 'la lave éclaire');
  assert.equal(cauldronUse(lava.num, 'seau').give, 'seau_lave');
  // Le modèle montre le liquide.
  assert.ok(modelBoxes(BLOCK_DEFS[full.num]).some((b) => b[6] === 'water'));
  assert.ok(modelBoxes(BLOCK_DEFS[lava.num]).some((b) => b[6] === 'lava'));

  const { world } = makeWorld();
  world.setBlock(0, Y, 0, c);
  const p = fakePlayer({ id: 'seau_eau', count: 1 });
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).level, 3);
  assert.equal(p.selectedStack.id, 'seau');
});

test('feu de camp : cuit les aliments crus, la pelle l\'éteint, il brûle allumé', () => {
  assert.equal(campfireResult('boeuf_cru'), 'steak');
  assert.equal(campfireResult('minerai_fer'), null);
  const { world, dropped } = makeWorld();
  world.setBlock(0, Y, 0, num('feu_de_camp'));
  assert.ok(CONTAINER_TYPES[world.getBlock(0, Y, 0)]);
  const p = fakePlayer({ id: 'porc_cru', count: 3 });
  assert.ok(use(world, p, 0, Y, 0));
  assert.equal(p.selectedStack.count, 2);
  world.simulation.run(CAMPFIRE_COOK_TICKS + 40);
  assert.deepEqual(dropped, [{ id: 'cotelette_cuite', count: 1 }]);
  // Étape de cuisson seule.
  const be = { slots: [{ id: 'poulet_cru', count: 1 }, null, null, null] };
  assert.deepEqual(stepCampfire(be, CAMPFIRE_COOK_TICKS), ['poulet_cuit']);
  assert.equal(be.slots[0], null);
  // Pelle : éteint (plus de lumière) ; briquet : rallume.
  assert.ok(use(world, fakePlayer({ id: 'pelle_fer', count: 1 }), 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).lit, false);
  assert.equal(BLOCK_DEFS[world.getBlock(0, Y, 0)].light, 0);
  assert.ok(use(world, fakePlayer({ id: 'briquet', count: 1 }), 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).lit, true);
  assert.equal(BLOCK_DEFS[world.getBlock(0, Y, 0)].light, 15);
  assert.ok(BLOCK_DEFS[num('feu_de_camp')].damage > 0);
  assert.ok(addToCampfire(world, 0, Y, 0, 'boeuf_cru'));
});

test('bougies : jusqu\'à 4 par case, allumées au briquet, plus de bougies = plus de lumière', () => {
  const { world } = makeWorld();
  const b = num('bougie_rouge');
  const ctx = (x, y, z) => ({ world, num: b, x, y, z, face: { x: 0, y: 1, z: 0 }, yaw: 0, target: { x, y: y - 1, z } });
  let w = placementFor(ctx(0, Y, 0));
  world.setBlock(w[0].x, w[0].y, w[0].z, w[0].num);
  for (let i = 0; i < 4; i++) {
    w = placementFor({ ...ctx(0, Y + 1, 0), target: { x: 0, y: Y, z: 0 } });
    if (w) world.setBlock(w[0].x, w[0].y, w[0].z, w[0].num);
  }
  assert.equal(st(world, 0, Y, 0).count, 4);
  assert.equal(BLOCK_DEFS[world.getBlock(0, Y, 0)].light, 0);
  assert.ok(use(world, fakePlayer({ id: 'briquet', count: 1 }), 0, Y, 0));
  assert.equal(BLOCK_DEFS[world.getBlock(0, Y, 0)].light, 12);
  assert.ok(use(world, fakePlayer(null), 0, Y, 0));
  assert.equal(st(world, 0, Y, 0).lit, false);
  assert.equal(modelBoxes(BLOCK_DEFS[num('bougie', { count: 3 })]).filter((x) => x[6] === 'body').length, 3);
});

test('tourne-disque, cloche, bibliothèque sculptée', () => {
  const { world } = makeWorld();
  world.setBlock(0, Y, 0, num('cloche'));
  let rang = 0;
  const off = events.on('bell:ring', () => rang++);
  assert.ok(use(world, fakePlayer(null), 0, Y, 0));
  off?.();
  assert.equal(rang, 1);

  world.setBlock(2, Y, 0, num('bibliotheque_sculptee'));
  const p = fakePlayer({ id: 'livre', count: 8 });
  for (let i = 0; i < 8; i++) use(world, p, 2, Y, 0);
  assert.equal(st(world, 2, Y, 0).livres, 6);
  assert.equal(p.selectedStack.count, 2);
  assert.ok(use(world, fakePlayer(null), 2, Y, 0));
  assert.equal(st(world, 2, Y, 0).livres, 5);

  world.setBlock(4, Y, 0, num('tourne_disque'));
  assert.ok(CONTAINER_TYPES[world.getBlock(4, Y, 0)]);
  assert.equal(use(world, fakePlayer({ id: 'livre', count: 1 }), 4, Y, 0), false, 'pas de disque, rien ne se passe');
});

test('fourneaux spécialisés : deux fois plus rapides, et seulement leurs matières', () => {
  const be = new BlockEntities();
  const f = be.ensure(0, 0, 0, num('haut_fourneau'));
  assert.equal(f.type, 'fourneau');
  f.slots[0] = { id: 'minerai_fer', count: 1 };
  f.slots[1] = { id: 'charbon', count: 1 };
  let t = 0;
  while (!f.slots[2] && t < 30) { tickFurnace(f, 0.5); t += 0.5; }
  assert.equal(f.slots[2]?.id, 'lingot_fer');
  assert.ok(t <= 6, `cuisson en ${t} s`);
  const s = be.ensure(1, 0, 0, num('fumoir'));
  s.slots[0] = { id: 'minerai_fer', count: 1 };
  s.slots[1] = { id: 'charbon', count: 1 };
  for (let i = 0; i < 40; i++) tickFurnace(s, 0.5);
  assert.equal(s.slots[2] ?? null, null, 'le fumoir ne fond pas le minerai');
});

test('formes et modèles : chaque bloc fonctionnel a des boîtes et une collision', () => {
  for (const k of ['tailleur_pierre', 'meule', 'enclume', 'pupitre', 'chaudron', 'cloche', 'feu_de_camp', 'bougie', 'paratonnerre', 'baguette_lumineuse', 'conduit']) {
    const n = BLOCK_BY_KEY[k];
    assert.ok(modelBoxes(BLOCK_DEFS[n]).length > 0, `boîtes de ${k}`);
    assert.ok(collisionBoxes(n).length > 0, `collision de ${k}`);
  }
  // Paratonnerre posé sur un mur : couché.
  const { world } = makeWorld();
  const w = placementFor({ world, num: BLOCK_BY_KEY.paratonnerre, x: 1, y: Y, z: 0, face: { x: 1, y: 0, z: 0 }, yaw: 0 });
  assert.equal(BLOCK_DEFS[w[0].num].state.facing, 'e');
});
