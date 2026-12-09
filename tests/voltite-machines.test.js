// Machines de voltite : comparateur, entonnoir, distributeur, lanceur, coffre piégé, plaques pondérées,
// boutons et plaques de chaque bois, cible, ampoules en cuivre, crochet et fil de détente, rails ;
// recettes, onglet Créatif et noms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BASES, withState } from '../src/world/blocks.js';
import { useBlock, placementFor } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import '../src/gameplay/index.js';
import { voltiteFrame, weightedPower, buttonTicks } from '../src/gameplay/voltite.js';
import {
  setMachineBlockEntities, fullness, comparatorOutput, hopperStep, dispense, targetPower, hookLine,
} from '../src/gameplay/voltite-machines.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { itemCategory } from '../src/items/categories.js';
import { ITEMS } from '../src/items/items.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const FLOOR = 60;
const Y = FLOOR + 1;

function makeWorld(entities = null) {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -1; cx <= 1; cx++) {
    for (let cz = -1; cz <= 1; cz++) {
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
  globalThis.blokara = { world, entities };
  return { world, be };
}

const st = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].state;
const key = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].key;
function place(world, x, y, z, num) {
  assert.ok(world.setBlock(x, y, z, num));
  events.emit('block:place', { x, y, z, num, by: 'player', world });
}
const run = (world, n = 40) => world.simulation.run(n);
const use = (world, x, y, z) => useBlock({ world, player: null, x, y, z, num: world.getBlock(x, y, z) });
const count = (slots, id) => slots.reduce((n, s) => n + (s?.id === id ? s.count : 0), 0);

/** Faux gestionnaire d'entités : garde les objets lâchés et les flèches tirées. */
function fakeEntities() {
  return {
    items: [], arrows: [], mobs: [], vehicles: [],
    spawnItem(x, y, z, stack, opts) { const it = { position: { x, y, z }, stack: { ...stack }, velocity: opts?.velocity }; this.items.push(it); return it; },
    dispenseArrow(from, dir) { this.arrows.push({ from, dir }); return {}; },
  };
}

test('blocs à contenu : chaque état compte, tailles de l\'entonnoir, du distributeur et du lanceur', () => {
  const be = new BlockEntities();
  for (const [k, n] of [['entonnoir', 5], ['distributeur', 9], ['lanceur', 9], ['coffre_piege', 27]]) {
    for (let s = 0; s < BASES[k].count; s++) assert.equal(CONTAINER_TYPES[BASES[k].first + s], 'coffre', `${k} état ${s}`);
    const e = be.ensure(0, 0, 0, BASES[k].first + BASES[k].count - 1, { placed: true });
    assert.equal(e.slots.length, n, k);
    assert.equal(e.block, k);
    be.map.clear();
  }
});

test('comparateur : mesure le remplissage d\'un coffre, aussi à travers un bloc plein', () => {
  const { world, be } = makeWorld();
  assert.equal(fullness({ slots: new Array(27).fill(null) }), 0);
  assert.equal(fullness({ slots: [{ id: 'pierre', count: 1 }, ...new Array(26).fill(null)] }), 1);
  assert.equal(fullness({ slots: new Array(27).fill({ id: 'pierre', count: 64 }) }), 15);
  place(world, 0, Y, 0, BLOCK.COFFRE);
  const chest = be.ensure(0, Y, 0, BLOCK.COFFRE, { placed: true });
  place(world, 1, Y, 0, withState(BLOCK.COMPARATEUR_VOLTITE, { facing: 'e' }));
  place(world, 2, Y, 0, BLOCK.FIL_VOLTITE);
  run(world);
  assert.equal(st(world, 1, Y, 0).power, 0, 'coffre vide');
  for (let i = 0; i < 14; i++) chest.slots[i] = { id: 'pierre', count: 64 };
  run(world, 30); // relu toutes les 10 ticks
  assert.equal(st(world, 1, Y, 0).power, 8);
  assert.equal(st(world, 2, Y, 0).power, 8, 'le fil prend la sortie');
  // À travers un bloc plein : coffre, pierre, comparateur.
  place(world, 0, Y, 4, BLOCK.COFFRE);
  be.ensure(0, Y, 4, BLOCK.COFFRE, { placed: true }).slots.fill({ id: 'pierre', count: 64 });
  place(world, 1, Y, 4, BLOCK.PIERRE);
  place(world, 2, Y, 4, withState(BLOCK.COMPARATEUR_VOLTITE, { facing: 'e' }));
  run(world, 30);
  assert.equal(st(world, 2, Y, 4).power, 15);
});

test('comparateur : comparaison et soustraction avec le courant des côtés', () => {
  assert.equal(comparatorOutput('compare', 10, 12), 0);
  assert.equal(comparatorOutput('compare', 12, 10), 12);
  assert.equal(comparatorOutput('subtract', 12, 5), 7);
  const { world } = makeWorld();
  place(world, 0, Y, 0, BLOCK.BLOC_VOLTITE);
  place(world, 1, Y, 0, withState(BLOCK.COMPARATEUR_VOLTITE, { facing: 'e' }));
  run(world);
  assert.equal(st(world, 1, Y, 0).power, 15);
  // Côté : un bloc de voltite au bout de 4 fils → 12.
  place(world, 1, Y, 5, BLOCK.BLOC_VOLTITE);
  for (let z = 1; z <= 4; z++) place(world, 1, Y, z, BLOCK.FIL_VOLTITE);
  run(world);
  assert.equal(st(world, 1, Y, 1).power, 12);
  assert.equal(st(world, 1, Y, 0).power, 15, 'comparaison : 15 ≥ 12');
  use(world, 1, Y, 0);
  run(world);
  assert.equal(st(world, 1, Y, 0).mode, 'subtract');
  assert.equal(st(world, 1, Y, 0).power, 3, 'soustraction : 15 − 12');
});

test('entonnoir : tire du coffre au-dessus, pousse vers le coffre visé ; alimenté, il se bloque', () => {
  const { world, be } = makeWorld();
  place(world, 0, Y + 1, 0, BLOCK.COFFRE);
  const top = be.ensure(0, Y + 1, 0, BLOCK.COFFRE, { placed: true });
  top.slots[0] = { id: 'pierre', count: 5 };
  place(world, 0, Y, 0, withState(BLOCK.ENTONNOIR, { facing: 'e' }));
  place(world, 1, Y, 0, BLOCK.COFFRE);
  const out = be.ensure(1, Y, 0, BLOCK.COFFRE, { placed: true });
  run(world, 8 * 8);
  assert.equal(count(top.slots, 'pierre'), 0, 'coffre du haut vidé');
  assert.equal(count(out.slots, 'pierre'), 5, 'tout est arrivé à droite');
  // Alimenté par un levier : plus rien ne passe.
  top.slots[0] = { id: 'pierre', count: 5 };
  place(world, 0, Y, -1, withState(BLOCK.LEVIER, { facing: 'floor' }));
  use(world, 0, Y, -1);
  run(world, 8 * 6);
  assert.equal(st(world, 0, Y, 0).powered, true);
  assert.equal(count(top.slots, 'pierre'), 5, 'bloqué');
});

test('entonnoir : remplit le fourneau par le dessus (à cuire) et par le côté (combustible)', () => {
  const { world, be } = makeWorld();
  place(world, 0, Y + 1, 0, withState(BLOCK.ENTONNOIR, { facing: 'down' }));
  place(world, 0, Y, 0, BLOCK.FOURNEAU);
  place(world, 1, Y, 0, withState(BLOCK.ENTONNOIR, { facing: 'w' }));
  const furnace = be.ensure(0, Y, 0, BLOCK.FOURNEAU, { placed: true });
  be.ensure(0, Y + 1, 0, world.getBlock(0, Y + 1, 0)).slots[0] = { id: 'fer_brut', count: 1 };
  be.ensure(1, Y, 0, world.getBlock(1, Y, 0)).slots[0] = { id: 'charbon', count: 1 };
  hopperStep(world, 0, Y + 1, 0);
  hopperStep(world, 1, Y, 0);
  assert.deepEqual(furnace.slots[0], { id: 'fer_brut', count: 1 });
  assert.deepEqual(furnace.slots[1], { id: 'charbon', count: 1 });
});

test('entonnoir : ramasse les objets posés dessus', () => {
  const entities = fakeEntities();
  const { world, be } = makeWorld(entities);
  place(world, 0, Y, 0, withState(BLOCK.ENTONNOIR, { facing: 'down' }));
  entities.items.push({ position: { x: 0.5, y: Y + 1, z: 0.5 }, stack: { id: 'pomme', count: 3 } });
  hopperStep(world, 0, Y, 0);
  assert.equal(count(be.ensure(0, Y, 0, world.getBlock(0, Y, 0)).slots, 'pomme'), 3);
  assert.equal(entities.items[0].removed, true);
});

test('lanceur et distributeur : un objet par front montant ; flèches, seau d\'eau', () => {
  const entities = fakeEntities();
  const { world, be } = makeWorld(entities);
  place(world, 0, Y, 0, withState(BLOCK.LANCEUR, { facing: 'e' }));
  be.ensure(0, Y, 0, world.getBlock(0, Y, 0)).slots[4] = { id: 'pomme', count: 2 };
  place(world, -1, Y, 0, withState(BLOCK.LEVIER, { facing: 'floor' }));
  use(world, -1, Y, 0);
  run(world, 5);
  assert.equal(st(world, 0, Y, 0).triggered, true);
  assert.equal(entities.items.length, 1, 'une pomme lâchée');
  assert.ok(entities.items[0].velocity.x > 0, 'vers l\'est');
  run(world, 10);
  assert.equal(entities.items.length, 1, 'courant maintenu : pas d\'autre objet');
  use(world, -1, Y, 0); run(world, 5);
  use(world, -1, Y, 0); run(world, 5);
  assert.equal(entities.items.length, 2, 'nouveau front montant');
  // Distributeur : flèche, puis seau d'eau.
  place(world, 0, Y, 3, withState(BLOCK.DISTRIBUTEUR, { facing: 'n' }));
  const disp = be.ensure(0, Y, 3, world.getBlock(0, Y, 3));
  disp.slots[0] = { id: 'fleche', count: 2 };
  dispense(world, 0, Y, 3);
  assert.equal(entities.arrows.length, 1);
  assert.equal(entities.arrows[0].dir.z, -1, 'tirée vers le nord');
  assert.equal(disp.slots[0].count, 1);
  disp.slots[0] = { id: 'seau_eau', count: 1 };
  dispense(world, 0, Y, 3);
  assert.equal(key(world, 0, Y, 2), 'eau');
  assert.deepEqual(disp.slots[0], { id: 'seau', count: 1 }, 'le seau vide reste');
  dispense(world, 0, Y, 3);
  assert.equal(key(world, 0, Y, 2), 'air', 'il reprend l\'eau');
  assert.deepEqual(disp.slots[0], { id: 'seau_eau', count: 1 });
});

test('lanceur devant un coffre : il y range l\'objet', () => {
  const { world, be } = makeWorld(fakeEntities());
  place(world, 0, Y, 0, withState(BLOCK.LANCEUR, { facing: 'up' }));
  place(world, 0, Y + 1, 0, BLOCK.COFFRE);
  be.ensure(0, Y, 0, world.getBlock(0, Y, 0)).slots[0] = { id: 'pomme', count: 1 };
  dispense(world, 0, Y, 0);
  assert.equal(count(be.ensure(0, Y + 1, 0, BLOCK.COFFRE).slots, 'pomme'), 1);
});

test('coffre piégé : alimente tant qu\'il est ouvert', () => {
  const { world, be } = makeWorld();
  place(world, 0, Y, 0, BLOCK.COFFRE_PIEGE);
  place(world, 1, Y, 0, BLOCK.LAMPE_VOLTITE);
  const chest = be.ensure(0, Y, 0, BLOCK.COFFRE_PIEGE);
  globalThis.blokara.screen = { isOpen: true, be: chest };
  events.emit('container:open', { x: 0, y: Y, z: 0, num: world.getBlock(0, Y, 0), be: chest, world });
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).powered, true);
  assert.equal(st(world, 1, Y, 0).lit, true);
  globalThis.blokara.screen.isOpen = false;
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).powered, false);
  assert.equal(st(world, 1, Y, 0).lit, false);
});

test('plaques pondérées : le courant suit le nombre de choses posées dessus', () => {
  const or = BLOCK_DEFS[BLOCK.PLAQUE_PRESSION_OR], fer = BLOCK_DEFS[BLOCK.PLAQUE_PRESSION_FER];
  assert.equal(weightedPower(or, 3), 3);
  assert.equal(weightedPower(or, 40), 15);
  assert.equal(weightedPower(fer, 11), 2);
  const entities = fakeEntities();
  const { world } = makeWorld(entities);
  place(world, 0, Y, 0, BLOCK.PLAQUE_PRESSION_OR);
  for (let i = 0; i < 4; i++) entities.items.push({ position: { x: 0.5, y: Y, z: 0.5 }, stack: { id: 'pomme', count: 1 } });
  voltiteFrame({ world, entities });
  assert.equal(st(world, 0, Y, 0).power, 4);
  entities.items.length = 0;
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).power, 0, 'relâchée');
});

test('boutons et plaques de chaque bois : pose, durée, recettes', () => {
  const woods = ['epicea', 'bouleau', 'acajou', 'acacia', 'chene_noir', 'cerisier', 'bambou', 'carmin', 'biscornu', 'erable', 'saule', 'sylvelune'];
  for (const w of woods) {
    assert.equal(BLOCK_DEFS[BASES[`bouton_${w}`].first].model, 'button');
    assert.equal(buttonTicks(BLOCK_DEFS[BASES[`bouton_${w}`].first]), 30);
  }
  assert.equal(buttonTicks(BLOCK_DEFS[BLOCK.BOUTON_PIERRE_NOIRE]), 20);
  assert.equal(findRecipe(['planches_epicea'], 1, 1)?.id, 'bouton_epicea');
  assert.equal(findRecipe(['planches_biscornues'], 1, 1)?.id, 'bouton_biscornu');
  assert.equal(findRecipe(['planches_chene'], 1, 1)?.id, 'bouton_bois');
  assert.equal(findRecipe(['planches_saule', 'planches_saule'], 2, 1)?.id, 'plaque_pression_saule');
  assert.equal(findRecipe(['pierre_noire'], 1, 1)?.id, 'bouton_pierre_noire');
  // Un bouton en cerisier sur un mur alimente une lampe derrière ce mur.
  const { world } = makeWorld();
  place(world, 0, Y, 0, BLOCK.PIERRE);
  place(world, 1, Y, 0, withState(BLOCK.BOUTON_CERISIER, { facing: 'e' }));
  place(world, -1, Y, 0, BLOCK.LAMPE_VOLTITE);
  use(world, 1, Y, 0);
  run(world, 5);
  assert.equal(st(world, -1, Y, 0).lit, true);
  run(world, 40);
  assert.equal(st(world, 1, Y, 0).powered, false);
});

test('cible : une flèche au centre donne 15, au bord presque rien ; 1 s puis s\'éteint', () => {
  assert.equal(targetPower(0, 0, 0, { x: 0.5, y: 0.5, z: 0.01 }, { x: 0, y: 0, z: 1 }), 15);
  assert.equal(targetPower(0, 0, 0, { x: 0.98, y: 0.5, z: 0.01 }, { x: 0, y: 0, z: 1 }), 1);
  const { world } = makeWorld();
  place(world, 0, Y, 0, BLOCK.CIBLE);
  place(world, 1, Y, 0, BLOCK.LAMPE_VOLTITE);
  events.emit('arrow:stuck', { x: 0, y: Y, z: 0, hit: { x: 0.02, y: Y + 0.5, z: 0.5 }, dir: { x: 1, y: 0, z: 0 } });
  assert.equal(st(world, 0, Y, 0).power, 15);
  run(world, 5);
  assert.equal(st(world, 1, Y, 0).lit, true);
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).power, 0);
});

test('ampoule en cuivre : chaque impulsion la bascule ; la patine baisse sa lumière', () => {
  const { world } = makeWorld();
  place(world, 0, Y, 0, BLOCK.AMPOULE_CUIVRE);
  place(world, 1, Y, 0, withState(BLOCK.LEVIER, { facing: 'floor' }));
  use(world, 1, Y, 0); run(world, 5);
  assert.equal(st(world, 0, Y, 0).lit, true, 'allumée');
  use(world, 1, Y, 0); run(world, 5);
  assert.equal(st(world, 0, Y, 0).lit, true, 'le courant coupé ne l\'éteint pas');
  use(world, 1, Y, 0); run(world, 5);
  assert.equal(st(world, 0, Y, 0).lit, false, 'nouvelle impulsion : éteinte');
  const light = (k) => BLOCK_DEFS[withState(BASES[k].first, { lit: true })].light;
  assert.deepEqual(['ampoule_cuivre', 'ampoule_cuivre_ternie', 'ampoule_cuivre_vert_de_gris', 'ampoule_cuivre_patinee'].map(light), [15, 12, 8, 4]);
  assert.equal(BASES.ampoule_cuivre.agesTo, 'ampoule_cuivre_ternie');
  assert.equal(BLOCK_DEFS[withState(BLOCK.AMPOULE_CUIVRE, { powered: true })].light, 0, 'alimentée mais éteinte : pas de lumière');
});

test('crochets et fil de détente : passer sur le fil alimente les deux crochets', () => {
  const { world } = makeWorld();
  place(world, -1, Y, 0, BLOCK.PIERRE);
  place(world, 0, Y, 0, withState(BLOCK.CROCHET, { facing: 'e' }));
  for (let x = 1; x <= 4; x++) {
    const [w] = placementFor({ world, num: BLOCK.FIL_DETENTE, x, y: Y, z: 0, face: { x: 0, y: 1, z: 0 }, yaw: 0, hit: { x: 0.5, y: 0, z: 0.5 } });
    assert.equal(BLOCK_DEFS[w.num].state.axis, 'x', 'dans l\'axe du crochet');
    place(world, x, Y, 0, w.num);
  }
  place(world, 5, Y, 0, withState(BLOCK.CROCHET, { facing: 'w' }));
  place(world, 6, Y, 0, BLOCK.PIERRE);
  place(world, -2, Y, 0, BLOCK.LAMPE_VOLTITE);
  assert.equal(hookLine(world, 0, Y, 0, 'e').complete, true);
  const player = { position: { x: 2.5, y: Y, z: 0.5 } };
  voltiteFrame({ world, player });
  run(world, 5);
  assert.equal(st(world, 0, Y, 0).powered, true);
  assert.equal(st(world, 5, Y, 0).powered, true);
  assert.equal(st(world, -2, Y, 0).lit, true, 'la lampe derrière le mur s\'allume');
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).powered, false, 'plus personne : éteint');
  // Fil coupé : le crochet ne réagit plus.
  world.setBlock(3, Y, 0, BLOCK.AIR);
  assert.equal(hookLine(world, 0, Y, 0, 'e').complete, false);
  assert.equal(ITEMS.ficelle.plants, 'fil_detente');
});

test('rails : le détecteur s\'alimente sous un wagonnet, le déclencheur fait descendre le passager', () => {
  const { world } = makeWorld();
  place(world, 0, Y, 0, BLOCK.RAIL_DETECTEUR);
  place(world, 1, Y, 0, BLOCK.LAMPE_VOLTITE);
  let dismounted = 0;
  const cart = { type: 'wagonnet', position: { x: 0.5, y: Y, z: 0.5 }, rider: { dismount: () => dismounted++ } };
  voltiteFrame({ world, entities: { vehicles: [cart] } });
  run(world, 5);
  assert.equal(st(world, 0, Y, 0).powered, true);
  assert.equal(st(world, 1, Y, 0).lit, true);
  place(world, 0, Y, 3, BLOCK.RAIL_DECLENCHEUR);
  place(world, 1, Y, 3, BLOCK.BLOC_VOLTITE);
  run(world, 5);
  assert.equal(st(world, 0, Y, 3).powered, true);
  cart.position = { x: 0.5, y: Y, z: 3.5 };
  voltiteFrame({ world, entities: { vehicles: [cart] } });
  assert.equal(dismounted, 1);
});

test('nouveaux blocs : recette, onglet Mécanismes, noms, formes', () => {
  const keys = ['comparateur_voltite', 'entonnoir', 'distributeur', 'lanceur', 'coffre_piege', 'rail_detecteur', 'rail_declencheur',
    'plaque_pression_or', 'plaque_pression_fer', 'cible', 'ampoule_cuivre', 'crochet', 'bouton_pierre_noire', 'plaque_pression_epicea'];
  for (const k of keys) {
    assert.ok(ITEMS[k], `objet ${k}`);
    assert.equal(itemCategory(k), 'mecanismes', k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `noms de ${k}`);
    for (let s = 0; s < BASES[k].count; s++) assert.ok(modelBoxes(BLOCK_DEFS[BASES[k].first + s]).length > 0);
  }
  assert.equal(fr['block.bouton_bois'], 'Bouton en chêne');
  const R = (g, w, h) => findRecipe(g, w, h)?.id;
  const T = 'torche_voltite', Q = 'quartz_ardent', P = 'pierre', F = 'lingot_fer', C = 'pierre_taillee', V = 'poudre_voltite', _ = null;
  assert.equal(R([_, T, _, T, Q, T, P, P, P], 3, 3), 'comparateur_voltite');
  assert.equal(R([F, _, F, F, 'coffre', F, _, F, _], 3, 3), 'entonnoir');
  assert.equal(R([C, C, C, C, 'arc', C, C, V, C], 3, 3), 'distributeur');
  assert.equal(R([C, C, C, C, _, C, C, V, C], 3, 3), 'lanceur');
  assert.equal(R(['lingot_or', 'lingot_or'], 2, 1), 'plaque_pression_or');
  assert.equal(R([_, V, _, V, 'botte_foin', V, _, V, _], 3, 3), 'cible');
  assert.equal(R([_, 'bloc_cuivre', _, 'bloc_cuivre', 'baton_flambeur', 'bloc_cuivre', _, V, _], 3, 3), 'ampoule_cuivre');
  assert.equal(R([F, 'baton', 'planches_chene'], 1, 3), 'crochet');
  assert.equal(R(['coffre', 'crochet'], 2, 1), 'coffre_piege');
});
