// Mécanismes de voltite : fil, torche inverseuse, répéteur, lampe, pistons (poussée, traction, slime),
// portes en fer, observateur, plaques, dynamite, bloc musical ; recettes et onglet Créatif.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, BASES, withState } from '../src/world/blocks.js';
import { useBlock, placementFor, collisionBoxes } from '../src/world/behaviors.js';
import { modelBoxes, wireMask, CONN } from '../src/world/mesher.js';
import '../src/gameplay/index.js';
import { voltiteFrame, PUSH_LIMIT, FUSE_TICKS, resolvePush, instrumentOf } from '../src/gameplay/voltite.js';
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
  globalThis.blokara = { world };
  return world;
}

const st = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].state;
const key = (world, x, y, z) => BLOCK_DEFS[world.getBlock(x, y, z)].key;
/** Pose comme le joueur : le bloc, puis l'événement de pose (le mécanisme lit son courant). */
function place(world, x, y, z, num) {
  assert.ok(world.setBlock(x, y, z, num));
  events.emit('block:place', { x, y, z, num, by: 'player', world });
}
const run = (world, n = 40) => world.simulation.run(n);
const use = (world, x, y, z, player = null) => useBlock({ world, player, x, y, z, num: world.getBlock(x, y, z) });

test('fil : le courant d\'un levier allume une lampe au bout du fil, et l\'éteint', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, withState(BLOCK.LEVIER, { facing: 'floor' }));
  for (let x = 1; x <= 5; x++) place(world, x, Y, 0, BLOCK.FIL_VOLTITE);
  place(world, 6, Y, 0, BLOCK.LAMPE_VOLTITE);
  run(world);
  assert.equal(st(world, 6, Y, 0).lit, false);
  use(world, 0, Y, 0);
  run(world);
  assert.equal(st(world, 1, Y, 0).power, 15);
  assert.equal(st(world, 5, Y, 0).power, 11, 'le fil perd 1 par bloc');
  assert.equal(st(world, 6, Y, 0).lit, true, 'lampe allumée');
  assert.equal(BLOCK_DEFS[world.getBlock(6, Y, 0)].light, 15);
  use(world, 0, Y, 0);
  run(world);
  assert.equal(st(world, 3, Y, 0).power, 0);
  assert.equal(st(world, 6, Y, 0).lit, false, 'lampe éteinte');
});

test('fil : 15 blocs de portée, montée d\'une marche', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, BLOCK.BLOC_VOLTITE);
  for (let x = 1; x <= 17; x++) place(world, x, Y, 0, BLOCK.FIL_VOLTITE);
  run(world);
  assert.equal(st(world, 15, Y, 0).power, 1);
  assert.equal(st(world, 16, Y, 0).power, 0);
  // Marche : un bloc de pierre, un fil dessus.
  place(world, 0, Y, 2, BLOCK.BLOC_VOLTITE);
  place(world, 1, Y, 2, BLOCK.FIL_VOLTITE);
  place(world, 2, Y, 2, BLOCK.PIERRE);
  place(world, 2, Y + 1, 2, BLOCK.FIL_VOLTITE);
  run(world);
  assert.equal(st(world, 2, Y + 1, 2).power, 14, 'le fil grimpe sur la marche');
  const mask = wireMask((dx, dy, dz) => world.getBlock(1 + dx, Y + dy, 2 + dz));
  assert.ok(mask & (CONN.e << 4), 'le fil du bas dessine la montée');
});

test('torche de voltite : inverse le courant du bloc qui la porte', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, BLOCK.PIERRE);
  place(world, 0, Y + 1, 0, withState(BLOCK.LEVIER, { facing: 'floor' })); // levier sur la pierre
  place(world, 1, Y, 0, withState(BLOCK.TORCHE_VOLTITE, { facing: 'e' })); // torche contre la pierre
  place(world, 2, Y, 0, BLOCK.LAMPE_VOLTITE);
  run(world);
  assert.equal(st(world, 1, Y, 0).lit, true);
  assert.equal(st(world, 2, Y, 0).lit, true, 'la torche allumée alimente la lampe');
  use(world, 0, Y + 1, 0);
  run(world);
  assert.equal(st(world, 1, Y, 0).lit, false, 'support alimenté : torche éteinte');
  assert.equal(st(world, 2, Y, 0).lit, false);
});

test('répéteur : un seul sens, retard réglable au clic droit', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, withState(BLOCK.LEVIER, { facing: 'floor' }));
  place(world, 1, Y, 0, withState(BLOCK.REPETEUR_VOLTITE, { facing: 'e' }));
  place(world, 2, Y, 0, BLOCK.LAMPE_VOLTITE);
  use(world, 1, Y, 0); use(world, 1, Y, 0); // retard 3
  assert.equal(st(world, 1, Y, 0).delay, 3);
  run(world, 2);
  use(world, 0, Y, 0);
  run(world, 4);
  assert.equal(st(world, 1, Y, 0).powered, false, 'pas encore (6 ticks de retard)');
  run(world, 10);
  assert.equal(st(world, 1, Y, 0).powered, true);
  assert.equal(st(world, 2, Y, 0).lit, true);
  // Dans l'autre sens, rien ne passe.
  place(world, 0, Y, 4, BLOCK.LAMPE_VOLTITE);
  place(world, 1, Y, 4, withState(BLOCK.REPETEUR_VOLTITE, { facing: 'e' }));
  place(world, 2, Y, 4, BLOCK.BLOC_VOLTITE);
  run(world);
  assert.equal(st(world, 0, Y, 4).lit, false);
  assert.equal(st(world, 1, Y, 4).powered, false);
});

test('piston : pousse une file de blocs, revient ; collant : ramène le bloc', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, withState(BLOCK.PISTON, { facing: 'e' }));
  for (let x = 1; x <= 3; x++) place(world, x, Y, 0, BLOCK.PLANCHES_CHENE);
  place(world, 0, Y, 1, withState(BLOCK.LEVIER, { facing: 'floor' }));
  use(world, 0, Y, 1);
  run(world);
  assert.equal(st(world, 0, Y, 0).extended, true);
  assert.equal(key(world, 1, Y, 0), 'tete_piston');
  assert.deepEqual([2, 3, 4].map((x) => key(world, x, Y, 0)), ['planches_chene', 'planches_chene', 'planches_chene']);
  use(world, 0, Y, 1);
  run(world);
  assert.equal(st(world, 0, Y, 0).extended, false);
  assert.equal(key(world, 1, Y, 0), 'air', 'piston normal : le bloc reste');
  assert.equal(key(world, 2, Y, 0), 'planches_chene');

  place(world, 0, Y, 5, withState(BLOCK.PISTON_COLLANT, { facing: 'e' }));
  place(world, 1, Y, 5, BLOCK.PIERRE);
  place(world, 0, Y, 6, withState(BLOCK.LEVIER, { facing: 'floor' }));
  use(world, 0, Y, 6);
  run(world);
  assert.equal(key(world, 2, Y, 5), 'pierre');
  use(world, 0, Y, 6);
  run(world);
  assert.equal(key(world, 1, Y, 5), 'pierre', 'le piston collant ramène la pierre');
  assert.equal(key(world, 2, Y, 5), 'air');
});

test('piston : limite de 12 blocs, blocs indéplaçables, blocs fragiles cassés, slime', () => {
  const world = makeWorld();
  for (let x = 1; x <= PUSH_LIMIT + 1; x++) place(world, x, Y, 0, BLOCK.PIERRE);
  assert.equal(resolvePush(world, [1, Y, 0], 'e', [0, Y, 0]), null, '13 blocs : trop lourd');
  world.setBlock(PUSH_LIMIT + 1, Y, 0, BLOCK.AIR);
  assert.equal(resolvePush(world, [1, Y, 0], 'e', [0, Y, 0]).moving.length, PUSH_LIMIT);
  place(world, 1, Y, 3, BLOCK.PIERRE);
  place(world, 2, Y, 3, BLOCK.OBSIDIENNE);
  assert.equal(resolvePush(world, [1, Y, 3], 'e', [0, Y, 3]), null, 'obsidienne indéplaçable');
  place(world, 1, Y, 5, BLOCK.PIERRE);
  place(world, 2, Y, 5, BLOCK.COQUELICOT);
  const plan = resolvePush(world, [1, Y, 5], 'e', [0, Y, 5]);
  assert.equal(plan.moving.length, 1);
  assert.equal(plan.destroy.length, 1, 'la fleur est cassée');
  // Slime (en l'air) : il entraîne la pierre posée dessus.
  place(world, 1, Y + 3, 8, BLOCK.BLOC_SLIME);
  place(world, 1, Y + 4, 8, BLOCK.PIERRE);
  const slime = resolvePush(world, [1, Y + 3, 8], 'e', [0, Y + 3, 8]);
  assert.equal(slime.moving.length, 2);
  // Posé au sol, il colle au sol : trop lourd.
  place(world, 1, Y, 10, BLOCK.BLOC_SLIME);
  assert.equal(resolvePush(world, [1, Y, 10], 'e', [0, Y, 10]), null);
});

test('porte en fer : fermée à la main, ouverte au bouton, refermée après 20 ticks', () => {
  const world = makeWorld();
  const door = withState(BLOCK.PORTE_FER, { facing: 'n', half: 'lower' });
  place(world, 0, Y, 0, door);
  place(world, 0, Y + 1, 0, withState(door, { half: 'upper' }));
  assert.equal(use(world, 0, Y, 0), true);
  assert.equal(st(world, 0, Y, 0).open, false, 'la main ne l\'ouvre pas');
  place(world, 1, Y + 1, 0, BLOCK.PIERRE);
  place(world, 1, Y + 1, 1, withState(BLOCK.BOUTON_PIERRE, { facing: 's' }));
  use(world, 1, Y + 1, 1);
  run(world, 5);
  assert.equal(st(world, 0, Y, 0).open, true, 'courant : ouverte');
  assert.equal(st(world, 0, Y + 1, 0).open, true, 'les deux moitiés');
  run(world, 30);
  assert.equal(st(world, 1, Y + 1, 1).powered, false);
  assert.equal(st(world, 0, Y, 0).open, false, 'refermée');
  // Porte en bois : s'ouvre à la main, et aussi au courant.
  const wood = withState(BLOCK.PORTE_CHENE, { facing: 'n', half: 'lower' });
  place(world, 5, Y, 0, wood);
  place(world, 5, Y + 1, 0, withState(wood, { half: 'upper' }));
  place(world, 6, Y, 0, BLOCK.BLOC_VOLTITE);
  run(world, 5);
  assert.equal(st(world, 5, Y, 0).open, true);
});

test('observateur : une impulsion quand le bloc qu\'il regarde change', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, withState(BLOCK.OBSERVATEUR, { facing: 'e' })); // regarde vers +X, sortie vers −X
  place(world, -1, Y, 0, BLOCK.LAMPE_VOLTITE);
  run(world);
  assert.equal(st(world, -1, Y, 0).lit, false);
  place(world, 1, Y, 0, BLOCK.PIERRE);
  run(world, 3);
  assert.equal(st(world, 0, Y, 0).powered, true);
  run(world, 3);
  assert.equal(st(world, -1, Y, 0).lit, true);
  run(world, 20);
  assert.equal(st(world, 0, Y, 0).powered, false, 'impulsion brève');
  assert.equal(st(world, -1, Y, 0).lit, false);
});

test('plaque de pression : s\'enfonce sous le joueur, remonte quand il part', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, BLOCK.PLAQUE_PRESSION_PIERRE);
  place(world, 1, Y, 0, BLOCK.LAMPE_VOLTITE);
  const player = { position: { x: 0.5, y: Y, z: 0.5 } };
  voltiteFrame({ world, player });
  run(world, 3);
  assert.equal(st(world, 0, Y, 0).powered, true);
  assert.equal(st(world, 1, Y, 0).lit, true);
  player.position.x = 5;
  run(world, 30);
  assert.equal(st(world, 0, Y, 0).powered, false);
  assert.equal(st(world, 1, Y, 0).lit, false);
});

test('dynamite : s\'allume au courant et explose après la mèche', () => {
  const world = makeWorld();
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  place(world, 0, Y, 0, BLOCK.DYNAMITE);
  place(world, 1, Y, 0, BLOCK.BLOC_VOLTITE);
  run(world, 3);
  assert.equal(st(world, 0, Y, 0).lit, true);
  run(world, FUSE_TICKS - 5);
  assert.equal(key(world, 0, Y, 0), 'dynamite');
  run(world, 10);
  assert.equal(key(world, 0, Y, 0), 'air');
  assert.equal(booms.length, 1);
  off?.();
});

test('bloc musical : clic droit = note suivante, instrument selon le bloc dessous', () => {
  const world = makeWorld();
  const notes = [];
  const off = events.on('note:play', (e) => notes.push(e));
  place(world, 0, Y, 0, BLOCK.BLOC_MUSIQUE);
  use(world, 0, Y, 0);
  assert.equal(st(world, 0, Y, 0).note, 1);
  assert.equal(notes.at(-1).instrument, 'tambour', 'sur la pierre');
  place(world, 1, Y, 0, BLOCK.BLOC_VOLTITE);
  run(world, 3);
  assert.equal(notes.length, 2, 'le courant joue la note');
  assert.equal(instrumentOf(BLOCK.PLANCHES_CHENE), 'basse');
  assert.equal(instrumentOf(BLOCK.BLOC_OR), 'cloche');
  off?.();
});

test('pose : levier au mur, répéteur dans le sens du regard, piston tête vers le joueur', () => {
  const world = makeWorld();
  place(world, 0, Y, 0, BLOCK.PIERRE);
  const lever = placementFor({ world, num: BLOCK.LEVIER, x: 1, y: Y, z: 0, face: { x: 1, y: 0, z: 0 }, yaw: 0 });
  assert.equal(BLOCK_DEFS[lever[0].num].state.facing, 'e');
  assert.equal(placementFor({ world, num: BLOCK.LEVIER, x: 0, y: Y - 1, z: 0, face: { x: 0, y: -1, z: 0 }, yaw: 0 }), null, 'pas au plafond');
  const rep = placementFor({ world, num: BLOCK.REPETEUR_VOLTITE, x: 3, y: Y, z: 0, face: { x: 0, y: 1, z: 0 }, yaw: 0 });
  assert.equal(BLOCK_DEFS[rep[0].num].state.facing, 'n');
  const piston = placementFor({ world, num: BLOCK.PISTON, x: 3, y: Y, z: 3, face: { x: 0, y: 1, z: 0 }, yaw: 0, player: { pitch: 0 } });
  assert.equal(BLOCK_DEFS[piston[0].num].state.facing, 's', 'la tête regarde le joueur');
  assert.equal(placementFor({ world, num: BLOCK.FIL_VOLTITE, x: 5, y: Y + 5, z: 5, face: { x: 0, y: 1, z: 0 }, yaw: 0 }), null, 'pas de fil dans le vide');
  assert.equal(collisionBoxes(BLOCK.FIL_VOLTITE).length, 0, 'on traverse le fil');
  assert.equal(collisionBoxes(withState(BLOCK.PISTON, { extended: true, facing: 'up' }))[0][4], 0.75);
});

test('rendu : chaque état des nouveaux modèles a des boîtes dans le bloc', () => {
  for (const k of ['levier', 'bouton_pierre', 'plaque_pression_bois', 'repeteur_voltite', 'observateur', 'piston', 'tete_piston', 'capteur_jour']) {
    const b = BASES[k];
    for (let n = b.first; n < b.first + b.count; n++) {
      const boxes = modelBoxes(BLOCK_DEFS[n]);
      assert.ok(boxes.length > 0, BLOCK_DEFS[n].stateKey);
      for (const box of boxes) for (let i = 0; i < 6; i++) assert.ok(box[i] >= -0.26 && box[i] <= 1.26, `${BLOCK_DEFS[n].stateKey} ${box}`);
    }
  }
});

test('survie et créatif : recettes, onglet Mécanismes, noms traduits', () => {
  const R = (rows, map) => rows.flatMap((r) => [...r].map((c) => (c === ' ' ? null : map[c])));
  assert.equal(findRecipe(R(['V ', 'B '], { V: 'poudre_voltite', B: 'baton' }), 2, 2)?.id, 'torche_voltite');
  assert.equal(findRecipe(R(['PPP', 'TFT', 'TVT'], { P: 'planches_chene', T: 'pierre_taillee', F: 'lingot_fer', V: 'poudre_voltite' }), 3, 3)?.id, 'piston');
  assert.equal(findRecipe(R(['PPP', 'TFT', 'TVT'], { P: 'planches_bouleau', T: 'pierre_taillee', F: 'lingot_fer', V: 'poudre_voltite' }), 3, 3)?.id, 'piston', 'toutes les planches');
  assert.equal(findRecipe(R(['FF', 'FF'], { F: 'lingot_fer' }), 2, 2)?.id, 'trappe_fer');
  const keys = ['torche_voltite', 'levier', 'bouton_pierre', 'bouton_bois', 'plaque_pression_pierre', 'plaque_pression_bois', 'lampe_voltite',
    'repeteur_voltite', 'observateur', 'piston', 'piston_collant', 'capteur_jour', 'dynamite', 'porte_fer', 'trappe_fer', 'bloc_musique', 'bloc_slime'];
  for (const k of keys) {
    assert.ok(ITEMS[k], k);
    assert.equal(itemCategory(k), 'mecanismes', k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `nom de ${k}`);
  }
  assert.ok(!ITEMS.fil_voltite && !ITEMS.tete_piston, 'fil et tête de piston ne sont pas des objets');
  assert.equal(ITEMS.poudre_voltite.plants, 'fil_voltite', 'la poudre pose le fil');
});
