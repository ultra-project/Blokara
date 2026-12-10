// Blocs génériques : couleurs (terre cuite, béton, béton en poudre, verre, vitres, tapis, lits),
// escaliers / dalles / murets des pierres, bois écorcés, cuivre et sa patine, coraux, éponge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, BASES, stateOf, withState } from '../src/world/blocks.js';
import { collisionBoxes, randomTick, useBlock } from '../src/world/behaviors.js';
import { canSurvive } from '../src/gameplay/blocks-behaviors.js';
import { findRecipe, smeltResult, blockDrops } from '../src/gameplay/crafting.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { axeResult, absorbWater, COPPER_AGE_CHANCE } from '../src/gameplay/blocs.js';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { getItem } from '../src/items/items.js';
import { itemCategory } from '../src/items/categories.js';
import { spritePixels } from '../src/items/icons.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const COLORS = ['blanc', 'orange', 'magenta', 'bleu_clair', 'jaune', 'vert_clair', 'rose', 'gris', 'gris_clair', 'cyan',
  'violet', 'bleu', 'marron', 'vert', 'rouge', 'noir'];
const FEM = { blanc: 'blanche', gris: 'grise', violet: 'violette', bleu: 'bleue', vert: 'verte', noir: 'noire' };
const fem = (c) => FEM[c] ?? c;

function memoryWorld(fill = () => BLOCK.AIR) {
  const m = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    getBlock: (x, y, z) => m.get(k(x, y, z)) ?? fill(x, y, z),
    setBlock(x, y, z, n) { m.set(k(x, y, z), n); return true; },
  };
}
const g = (...cells) => cells;

/** Vrai monde plat de 3×3 chunks (pierre jusqu'à y = 60), comme tests/simulation.test.js. */
function flatWorld() {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 1; cz++) {
    const data = new Uint16Array(S * S * H);
    for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) for (let y = -64; y <= 60; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
    const chunk = new Chunk(cx, cz);
    chunk.setData(data, computeChunkLight(data));
    world.chunks.set(world.key(cx, cz), chunk);
    world.light.stitch(cx, cz);
    chunk.lit = true;
  }
  return world;
}
function settle(world, max = 5000) {
  let n = 0;
  while (world.simulation.pendingCount > 0 && n < max) { world.simulation.run(1); n++; }
}

test('blocs : chaque famille de couleur est complète, nommée et fabricable', () => {
  for (const c of COLORS) {
    for (const key of [`terre_cuite_${fem(c)}`, `beton_${c}`, `beton_poudre_${c}`, `verre_${c}`, `vitre_${fem(c)}`, `tapis_${c}`]) {
      assert.ok(BASES[key], key);
      assert.ok(fr[`block.${key}`] && en[`block.${key}`], `nom de ${key}`);
      assert.ok(getItem(key), `objet ${key}`);
    }
    if (c !== 'rouge') assert.equal(BASES[`lit_${c}`]?.model, 'bed', `lit_${c}`);
    const dye = `colorant_${c}`, t = 'terre_cuite', v = 'verre';
    assert.deepEqual(findRecipe(g(t, t, t, t, dye, t, t, t, t), 3, 3), { id: `terre_cuite_${fem(c)}`, count: 8 });
    assert.deepEqual(findRecipe(g(v, v, v, v, dye, v, v, v, v), 3, 3), { id: `verre_${c}`, count: 8 });
    const w = `laine_${fem(c)}`;
    assert.deepEqual(findRecipe(g(w, w, null, null), 2, 2), { id: `tapis_${c}`, count: 3 });
    const s = 'sable', gr = 'gravier';
    assert.deepEqual(findRecipe(g(dye, s, s, s, s, gr, gr, gr, gr), 3, 3), { id: `beton_poudre_${c}`, count: 8 });
  }
  // Le verre teinté et les vitres se cassent sans rien lâcher, comme le verre.
  assert.deepEqual(blockDrops(BLOCK.VERRE_ROUGE, null), []);
  assert.deepEqual(blockDrops(BLOCK.VITRE_BLEUE, null), []);
  assert.equal(itemCategory('tapis_rouge'), 'decoration');
  assert.equal(itemCategory('beton_poudre_cyan'), 'construction');
});

test('blocs : un lit de couleur se teint et se comporte comme un lit', () => {
  assert.deepEqual(findRecipe(g('lit', 'colorant_bleu', null, null), 2, 2), { id: 'lit_bleu', count: 1 });
  const w = memoryWorld((x, y) => (y < 64 ? BLOCK.PIERRE : BLOCK.AIR));
  // Un clic sur un lit vert : la même action que le lit rouge (point de réapparition le jour).
  const player = { position: { x: 0, y: 64, z: 0 } };
  assert.ok(useBlock({ world: w, player, x: 0, y: 64, z: 0, num: BLOCK.LIT_VERT }));
  assert.deepEqual(player.bedSpawn, { x: 0, y: 64, z: 0 });
});

test('blocs : tapis plat, posé sur un bloc, qui tombe sans support', () => {
  const [box] = collisionBoxes(BLOCK.TAPIS_ROUGE);
  assert.ok(box[4] > 0 && box[4] <= 1 / 16 + 1e-9);
  const w = memoryWorld();
  assert.equal(canSurvive(w, BLOCK.TAPIS_ROUGE, 0, 64, 0), false);
  w.setBlock(0, 63, 0, BLOCK.PIERRE);
  assert.equal(canSurvive(w, BLOCK.TAPIS_ROUGE, 0, 64, 0), true);
});

test('blocs : escaliers, dalles et murets des pierres', () => {
  for (const base of ['granite', 'diorite', 'andesite', 'tuf', 'pierre_noire', 'gres_rouge', 'briques_ardoisombre', 'calcite']) {
    for (const [pre, model] of [['escaliers_', 'stairs'], ['dalle_', 'slab'], ['muret_', 'wall']]) {
      assert.equal(BASES[pre + base]?.model, model, pre + base);
    }
    assert.deepEqual(findRecipe(g(base, base, base, null, null, null, null, null, null), 3, 3), { id: `dalle_${base}`, count: 6 });
  }
  assert.ok(BASES.escaliers_quartz && BASES.dalle_quartz);
  assert.equal(smeltResult('gres_rouge'), 'gres_rouge_lisse');
  assert.equal(smeltResult('briques_ardoisombre'), 'briques_ardoisombre_fissurees');
  assert.deepEqual(findRecipe(g('boue_tassee', 'boue_tassee', 'boue_tassee', 'boue_tassee'), 2, 2), { id: 'briques_terre_crue', count: 4 });
});

test('blocs : bois, bûches écorcées à la hache, portes des nouvelles essences', () => {
  for (const e of ['chene', 'epicea', 'bouleau', 'acajou', 'acacia', 'chene_noir', 'cerisier', 'erable', 'saule', 'sylvelune']) {
    for (const key of [`bois_${e}`, `buche_ecorcee_${e}`, `bois_ecorce_${e}`, `porte_${e}`, `trappe_${e}`, `portillon_${e}`]) assert.ok(BASES[key], key);
    assert.equal(axeResult(BLOCK[`BUCHE_${e.toUpperCase()}`]), BLOCK[`BUCHE_ECORCEE_${e.toUpperCase()}`]);
    assert.deepEqual(findRecipe(g(`bois_ecorce_${e}`, null, null, null), 2, 2), { id: `planches_${e}`, count: 4 });
    assert.equal(itemCategory(`bois_${e}`), 'bois');
  }
  // Clic droit à la hache sur une bûche : écorcée, et la hache s'use.
  const w = memoryWorld();
  w.setBlock(0, 64, 0, BLOCK.BUCHE_CHENE);
  let used = 0;
  const player = { world: w, creative: false, selected: 0, useDurability: () => used++ };
  const axe = getItem('hache_fer');
  assert.ok(useItem({ player, item: axe, target: { id: BLOCK.BUCHE_CHENE, pos: { x: 0, y: 64, z: 0 } } }));
  assert.equal(w.getBlock(0, 64, 0), BLOCK.BUCHE_ECORCEE_CHENE);
  assert.equal(used, 1);
  // Une pioche ne fait rien ; une hache sur de la pierre non plus.
  assert.equal(useItem({ player, item: getItem('pioche_fer'), target: { id: BLOCK.BUCHE_CHENE, pos: { x: 0, y: 64, z: 0 } } }), false);
  assert.equal(useItem({ player, item: axe, target: { id: BLOCK.PIERRE, pos: { x: 0, y: 64, z: 0 } } }), false);
});

test('blocs : le cuivre se patine avec le temps et la hache le gratte, états gardés', () => {
  const stages = ['bloc_cuivre', 'cuivre_terni', 'cuivre_vert_de_gris', 'cuivre_patine'];
  const w = memoryWorld();
  w.setBlock(0, 64, 0, BLOCK.BLOC_CUIVRE);
  for (let i = 1; i < stages.length; i++) {
    randomTick({ world: w, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0), rng: () => COPPER_AGE_CHANCE / 2 });
    assert.equal(BLOCK_DEFS[w.getBlock(0, 64, 0)].key, stages[i]);
  }
  // Rien de plus après le dernier stade, et rien quand le hasard ne tombe pas.
  randomTick({ world: w, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0), rng: () => 0 });
  assert.equal(w.getBlock(0, 64, 0), BLOCK.CUIVRE_PATINE);
  assert.equal(axeResult(BLOCK.CUIVRE_PATINE), BLOCK.CUIVRE_VERT_DE_GRIS);
  const stairs = withState(BLOCK.ESCALIERS_CUIVRE_TAILLE_TERNI, { facing: 'e', half: 'top' });
  const back = axeResult(stairs);
  assert.equal(BLOCK_DEFS[back].key, 'escaliers_cuivre_taille');
  assert.deepEqual(stateOf(back), { facing: 'e', half: 'top' });
});

test('blocs : le béton en poudre durcit au contact de l\'eau, même en tombant dedans', () => {
  const world = flatWorld();
  const Y = 61;
  world.setBlock(8, Y, 8, BLOCK.EAU);
  world.setBlock(9, Y, 8, BLOCK.BETON_POUDRE_ROUGE);
  // Loin de l'eau : il tombe et reste en poudre.
  world.setBlock(2, Y + 3, 2, BLOCK.BETON_POUDRE_BLANC);
  settle(world);
  assert.equal(world.getBlock(9, Y, 8), BLOCK.BETON_ROUGE);
  assert.equal(world.getBlock(2, Y, 2), BLOCK.BETON_POUDRE_BLANC);
});

test('blocs : l\'éponge boit l\'eau autour d\'elle et sèche au fourneau', () => {
  const w = memoryWorld((x, y, z) => (Math.abs(x) <= 3 && Math.abs(z) <= 3 && y >= 62 && y <= 64 ? BLOCK.EAU : BLOCK.AIR));
  w.setBlock(0, 63, 0, BLOCK.EPONGE);
  const n = absorbWater(w, 0, 63, 0);
  assert.ok(n > 30 && n <= 65, `${n} cases`);
  assert.equal(w.getBlock(0, 63, 0), BLOCK.EPONGE_MOUILLEE);
  assert.equal(w.getBlock(1, 63, 0), BLOCK.AIR);
  assert.equal(smeltResult('eponge_mouillee'), 'eponge');
});

test('blocs : coraux vivants dans l\'eau, morts à l\'air ; sprites des plantes', () => {
  const w = memoryWorld();
  w.setBlock(0, 64, 0, BLOCK.BLOC_CORAIL_CERVEAU);
  w.setBlock(1, 64, 0, BLOCK.EAU);
  randomTick({ world: w, x: 0, y: 64, z: 0, num: BLOCK.BLOC_CORAIL_CERVEAU });
  assert.equal(w.getBlock(0, 64, 0), BLOCK.BLOC_CORAIL_CERVEAU);
  w.setBlock(1, 64, 0, BLOCK.AIR);
  randomTick({ world: w, x: 0, y: 64, z: 0, num: BLOCK.BLOC_CORAIL_CERVEAU });
  assert.equal(w.getBlock(0, 64, 0), BLOCK.BLOC_CORAIL_CERVEAU_MORT);
  for (const key of ['corail_tubulaire', 'corail_cerveau', 'corail_bulles', 'corail_feu', 'corail_corne', 'cristal_amethyste']) {
    const px = spritePixels(BLOCK[key.toUpperCase()]);
    let opaque = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 0) opaque++;
    assert.ok(opaque > 12, `sprite de ${key}`);
  }
});
