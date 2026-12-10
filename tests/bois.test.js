// Lot 4b : bois de palétuvier, de chêne pâle et de peuplier (familles complètes et arbres), résine,
// soufre et cinabre (familles de pierre et grottes soufrées).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BASES, withState } from '../src/world/blocks.js';
import { TREES, growTree } from '../src/world/features/trees.js';
import { findRecipe, smeltResult } from '../src/gameplay/crafting.js';
import { ITEMS } from '../src/items/items.js';
import { createGenerator } from '../src/world/dimensions.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../src/world/constants.js';
import '../src/gameplay/index.js';
import { growSapling } from '../src/gameplay/saplings.js';
import { itemCategory } from '../src/items/categories.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const WOODS = ['paletuvier', 'chene_pale', 'peuplier'];
const PARTS = ['buche', 'planches', 'pousse', 'escaliers', 'dalle', 'barriere', 'bois', 'buche_ecorcee', 'bois_ecorce', 'porte', 'trappe',
  'portillon', 'bouton', 'plaque_pression', 'pancarte', 'pancarte_suspendue', 'etagere'];

function tinyWorld() {
  const m = new Map();
  return {
    m,
    get: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0,
    set: (x, y, z, n) => m.set(`${x},${y},${z}`, n),
    getBlock(x, y, z) { return this.get(x, y, z); },
    setBlock(x, y, z, n) { this.set(x, y, z, n); return true; },
    count(key) { let c = 0; for (const n of m.values()) if (BLOCK_DEFS[n].key === key) c++; return c; },
  };
}

test('chaque essence a sa famille complète, nommée en français et en anglais, rangée dans « bois »', () => {
  for (const w of WOODS) {
    for (const p of PARTS) {
      const k = `${p}_${w}`;
      assert.ok(BASES[k] !== undefined, `bloc ${k}`);
      assert.ok(fr[`block.${k}`] && en[`block.${k}`], `noms de ${k}`);
    }
    assert.ok(ITEMS[`bateau_${w}`], `bateau ${w}`);
  }
  assert.equal(fr['block.pousse_paletuvier'], 'Propagule de palétuvier');
  assert.equal(fr['block.planches_chene_pale'], 'Planches de chêne pâle');
  assert.equal(fr['block.porte_peuplier'], 'Porte en peuplier');
  for (const c of ['jaunes', 'orange', 'rouges']) assert.ok(BASES[`feuilles_peuplier_${c}`] !== undefined);
  assert.equal(itemCategory('planches_peuplier'), 'bois');
});

test('recettes des nouvelles essences : planches, escaliers, bateau', () => {
  for (const w of WOODS) {
    assert.equal(findRecipe([`buche_${w}`], 1, 1)?.id, `planches_${w}`);
    const P = `planches_${w}`;
    assert.equal(findRecipe([P, null, null, P, P, null, P, P, P], 3, 3)?.id, `escaliers_${w}`);
    assert.equal(findRecipe(['baton', P, 'baton', P, null, P, P, P, P], 3, 3)?.id, `bateau_${w}`); // barque : 6 planches et 2 avirons
  }
});

test('les trois arbres poussent : racines du palétuvier, mousse et résine du chêne pâle, peuplier coloré', () => {
  for (const kind of ['paletuvier', 'chene_pale', 'peuplier']) assert.ok(TREES[kind]);
  // Palétuvier sur de la boue : racines, dont certaines s'enfoncent dans la boue.
  let w = tinyWorld();
  for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) w.set(x, 0, z, BLOCK.BOUE);
  growTree('paletuvier', w, 0, 1, 0, 7);
  assert.ok(w.count('buche_paletuvier') >= 4);
  assert.ok(w.count('racines_paletuvier') >= 3);
  assert.ok(w.count('racines_paletuvier_boueuses') >= 1);
  assert.ok(w.count('feuilles_paletuvier') > 20);
  // Chêne pâle : tronc 2×2 et mousse suspendue ; sur plusieurs graines, au moins un cœur et de la résine.
  let heart = 0, resin = 0;
  for (let s = 1; s <= 12; s++) {
    w = tinyWorld();
    growTree('chene_pale', w, 0, 1, 0, s);
    assert.ok(w.count('buche_chene_pale') + w.count('coeur_sylvestre') >= 24);
    assert.ok(w.count('mousse_pale_suspendue') > 0, `mousse (graine ${s})`);
    heart += w.count('coeur_sylvestre'); resin += w.count('amas_resine');
  }
  assert.ok(heart > 0 && resin > 0);
  // Peuplier : une seule teinte par arbre, et les trois teintes existent.
  const tints = new Set();
  for (let s = 1; s <= 20; s++) {
    w = tinyWorld();
    growTree('peuplier', w, 0, 1, 0, s);
    const here = ['jaunes', 'orange', 'rouges'].filter((c) => w.count(`feuilles_peuplier_${c}`) > 0);
    assert.equal(here.length, 1);
    tints.add(here[0]);
  }
  assert.equal(tints.size, 3);
});

test('les pousses grandissent : propagule, carré de chêne pâle, peuplier', () => {
  for (const [w, square] of [['paletuvier', false], ['chene_pale', true], ['peuplier', false]]) {
    const world = tinyWorld();
    for (let x = -1; x <= 2; x++) for (let z = -1; z <= 2; z++) world.set(x, 0, z, BLOCK.BLOC_HERBE);
    const n = BLOCK[`POUSSE_${w.toUpperCase()}`];
    world.set(0, 1, 0, n);
    if (square) { world.set(1, 1, 0, n); world.set(0, 1, 1, n); world.set(1, 1, 1, n); }
    assert.equal(growSapling(world, 0, 1, 0, () => 0.5), true, w);
    assert.ok(world.count(`buche_${w}`) > 0, w);
  }
  // Le chêne pâle ne pousse pas seul.
  const world = tinyWorld();
  world.set(0, 0, 0, BLOCK.BLOC_HERBE); world.set(0, 1, 0, BLOCK.POUSSE_CHENE_PALE);
  assert.equal(growSapling(world, 0, 1, 0, () => 0.5), false);
});

test('résine : amas → bloc, brique cuite → briques et leurs dérivés', () => {
  const A = 'amas_resine';
  assert.equal(findRecipe(Array(9).fill(A), 3, 3)?.id, 'bloc_resine');
  assert.equal(smeltResult(A), 'brique_resine');
  const B = 'brique_resine';
  assert.equal(findRecipe([B, B, B, B], 2, 2)?.id, 'briques_resine');
  assert.equal(findRecipe(Array(3).fill('briques_resine'), 3, 1)?.id, 'dalle_briques_resine');
  assert.equal(findRecipe(['dalle_briques_resine', 'dalle_briques_resine'], 1, 2)?.id, 'briques_resine_sculptees');
  assert.equal(fr['item.brique_resine'], 'Brique de résine');
});

test('soufre et cinabre : familles complètes, recettes, grottes soufrées dans le monde', () => {
  for (const s of ['soufre', 'cinabre']) {
    for (const k of [s, `${s}_poli`, `${s}_taille`, `${s}_sculpte`, `escaliers_${s}`, `dalle_${s}_poli`, `muret_${s}_taille`]) {
      assert.ok(BASES[k] !== undefined, k);
      assert.ok(fr[`block.${k}`], `nom de ${k}`);
    }
    assert.equal(findRecipe([s, s, s, s], 2, 2)?.id, `${s}_poli`);
  }
  assert.equal(fr['block.soufre_taille'], 'Soufre taillé');
  assert.equal(fr['block.escaliers_cinabre_poli'], 'Escaliers en cinabre poli');
  assert.equal(findRecipe(Array(9).fill('soufre'), 3, 3)?.id, 'soufre_concentre');
  // Un échantillon de chunks contient du soufre, du cinabre et des pointes de soufre.
  const gen = createGenerator('surface', 12345);
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  const seen = new Set();
  for (let cx = -8; cx < 8 && seen.size < 3; cx++) {
    for (let cz = -8; cz < 8 && seen.size < 3; cz++) {
      gen.fillChunk(cx * 7, cz * 7, data);
      for (const n of data) {
        const k = BLOCK_DEFS[n]?.key;
        if (k === 'soufre' || k === 'cinabre' || k === 'pointe_soufre') seen.add(k);
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['cinabre', 'pointe_soufre', 'soufre']);
  void withState;
});
