// Contenu « nature » : nouvelles essences (érable, saule, sylvelune), fleurs et plantes, buissons de baies,
// faune (cerf, canard, hérisson, papillon, moussard).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BASES, stateOf, withState } from '../src/world/blocks.js';
import { TREES, LOGS, LEAVES, growTree } from '../src/world/features/trees.js';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../src/world/constants.js';
import { spritePixels } from '../src/items/icons.js';
import { getItem } from '../src/items/items.js';
import { findRecipe, smeltResult, blockDrops } from '../src/gameplay/crafting.js';
import { useBlock, randomTick } from '../src/world/behaviors.js';
import '../src/gameplay/index.js';
import { growSapling } from '../src/gameplay/saplings.js';
import { berryHarvest } from '../src/gameplay/nature.js';
import { SPECIES, VARIANTS } from '../src/entity/species.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { BIOME_SPAWNS } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { voiceKeyFor } from '../src/audio/mobVoices.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const ESSENCES = ['erable', 'saule', 'sylvelune'];
const FLOWERS = ['lavande', 'edelweiss', 'myosotis', 'campanule', 'chardon', 'iris', 'rose_des_sables', 'fleur_de_lune'];
const NEW_BLOCKS = [
  ...ESSENCES.flatMap((e) => ['buche', 'planches', 'feuilles', 'pousse', 'escaliers', 'dalle', 'barriere'].map((p) => `${p}_${e}`)),
  ...FLOWERS, 'trefle', 'roseau', 'buisson_baies', 'bloc_mousse', 'lanterne_lune',
];
const NEW_MOBS = ['cerf', 'canard', 'herisson', 'papillon', 'moussard'];

/** Monde minimal en mémoire : sol d'herbe à y = 63, lumière pleine. */
function memoryWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    getBlock: (x, y, z) => blocks.get(k(x, y, z)) ?? (y === 63 ? BLOCK.BLOC_HERBE : y < 63 ? BLOCK.TERRE : BLOCK.AIR),
    setBlock: (x, y, z, n) => { blocks.set(k(x, y, z), n); return true; },
    getSkyLight: () => 15,
    getBlockLight: () => 0,
    blocks,
  };
}

test('nature : chaque nouveau bloc existe, porte un nom et (plante) un sprite', () => {
  for (const key of NEW_BLOCKS) {
    assert.ok(BASES[key], key);
    assert.ok(fr[`block.${key}`] && en[`block.${key}`], `nom de ${key}`);
    const def = BLOCK_DEFS[BLOCK[key.toUpperCase()]];
    if (def.model === 'cross') {
      const px = spritePixels(def.num);
      let opaque = 0;
      for (let i = 3; i < px.length; i += 4) if (px[i] > 0) opaque++;
      assert.ok(opaque > 12, `sprite de ${key}`);
    }
  }
  // Les baies se plantent (le buisson n'a pas d'objet à lui).
  assert.equal(getItem('buisson_baies'), null);
  assert.equal(getItem('baies_sauvages').plants, 'buisson_baies');
  // Ce qui éclaire.
  assert.ok(BLOCK_DEFS[BLOCK.FEUILLES_SYLVELUNE].light > 0);
  assert.ok(BLOCK_DEFS[BLOCK.FLEUR_DE_LUNE].light > 0);
  assert.equal(BLOCK_DEFS[BLOCK.LANTERNE_LUNE].light, 15);
});

test('nature : les trois essences poussent, toujours identiques pour une même graine', () => {
  for (const kind of ESSENCES) {
    assert.ok(TREES[kind], kind);
    const run = () => {
      const w = memoryWorld();
      growTree(kind, { get: w.getBlock, set: w.setBlock }, 0, 64, 0, 1234);
      return w.blocks;
    };
    const a = run(), b = run();
    assert.deepEqual([...a.entries()].sort(), [...b.entries()].sort(), `${kind} déterministe`);
    const nums = [...a.values()];
    assert.ok(nums.some((n) => LOGS.has(BLOCK_DEFS[n].base.first)), `${kind} : tronc`);
    assert.ok(nums.filter((n) => LEAVES.has(n)).length > 15, `${kind} : feuillage`);
    // Rayon annoncé respecté (le générateur s'en sert pour les chunks voisins).
    for (const key of a.keys()) {
      const [x, , z] = key.split(',').map(Number);
      assert.ok(Math.max(Math.abs(x), Math.abs(z)) <= TREES[kind].radius, `${kind} déborde en ${key}`);
    }
  }
});

test('nature : une pousse des nouvelles essences devient un arbre', () => {
  for (const e of ESSENCES) {
    const w = memoryWorld();
    w.setBlock(0, 64, 0, withState(BLOCK[`POUSSE_${e.toUpperCase()}`], { stage: 1 }));
    assert.ok(growSapling(w, 0, 64, 0, () => 0.5), e);
    assert.equal(BLOCK_DEFS[w.getBlock(0, 64, 0)].key, `buche_${e}`);
  }
});

test('nature : buisson de baies, pousse, cueillette et poudre d\'os', () => {
  assert.equal(berryHarvest(0), 0);
  assert.equal(berryHarvest(1), 0);
  assert.ok(berryHarvest(2, () => 0) >= 1 && berryHarvest(3, () => 0.99) === 3);
  const w = memoryWorld();
  const drops = [];
  const player = { creative: true, heldItem: null, spawnDrop: (x, y, z, s) => drops.push(s) };
  w.setBlock(0, 64, 0, BLOCK.BUISSON_BAIES);
  assert.equal(useBlock({ world: w, player, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0) }), false, 'rien à cueillir');
  for (let i = 0; i < 3; i++) randomTick({ world: w, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0), rng: () => 0 });
  assert.equal(stateOf(w.getBlock(0, 64, 0)).age, 3);
  assert.equal(useBlock({ world: w, player, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0) }), true);
  assert.equal(drops[0].id, 'baies_sauvages');
  assert.ok(drops[0].count >= 2);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).age, 1, 'le buisson repart');
  player.heldItem = { key: 'poudre_os' };
  assert.equal(useBlock({ world: w, player, x: 0, y: 64, z: 0, num: w.getBlock(0, 64, 0) }), true);
  assert.equal(stateOf(w.getBlock(0, 64, 0)).age, 2);
  assert.deepEqual(blockDrops(BLOCK.BUISSON_BAIES, null, () => 0), [{ id: 'baies_sauvages', count: 1 }]);
});

test('nature : recettes (planches, lanterne de lune, colorants, gibier)', () => {
  for (const e of ESSENCES) {
    assert.deepEqual(findRecipe([`buche_${e}`, null, null, null], 2, 2), { id: `planches_${e}`, count: 4 });
    // Les nouvelles planches comptent comme planches (bâtons, établi…).
    const p = `planches_${e}`;
    assert.equal(findRecipe([p, p, p, p], 2, 2).id, 'etabli');
    assert.equal(smeltResult(`buche_${e}`), 'charbon_de_bois');
  }
  const F = 'fleur_de_lune';
  assert.deepEqual(findRecipe([null, F, null, F, 'verre', F, null, F, null], 3, 3), { id: 'lanterne_lune', count: 1 });
  assert.deepEqual(findRecipe(['lavande', null, null, null], 2, 2), { id: 'colorant_violet', count: 1 });
  assert.deepEqual(findRecipe(['edelweiss', null, null, null], 2, 2), { id: 'colorant_blanc', count: 1 });
  assert.equal(smeltResult('venaison_crue'), 'venaison_cuite');
  assert.equal(smeltResult('canard_cru'), 'canard_cuit');
  const B = 'baies_sauvages';
  assert.deepEqual(findRecipe([B, B, B, B, null, B, B, B, B], 3, 3), { id: 'tarte_baies', count: 1 });
});

test('nature : la génération place les nouvelles plantes et essences', () => {
  const found = new Set();
  const want = new Set([...FLOWERS, 'trefle', 'roseau', 'buisson_baies', 'buche_erable', 'buche_saule', 'buche_sylvelune', 'bloc_mousse']);
  const d = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  const gen = new TerrainGenerator(7);
  // Une tranche de monde assez large pour croiser plusieurs biomes.
  outer: for (let cx = -24; cx <= 24; cx += 3) {
    for (let cz = -24; cz <= 24; cz += 3) {
      d.fill(0);
      gen.fillChunk(cx, cz, d);
      for (let i = 0; i < d.length; i++) {
        const key = BLOCK_DEFS[d[i]]?.key;
        if (key && want.has(key)) found.add(key);
      }
      if (found.size >= 8) break outer;
    }
  }
  assert.ok(found.size >= 8, `trouvés : ${[...found].join(', ')}`);
});

test('nature : la nouvelle faune a ses caractéristiques, modèles, robes, butin, cris et biomes', () => {
  for (const type of NEW_MOBS) {
    const s = SPECIES[type];
    assert.ok(s && s.category === 'passive' && !s.hostile, type);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    assert.ok(LOOT[type], `butin de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id), `${type} : ${e.id}`);
    if (s.food) assert.ok(getItem(s.food), `${type} mange ${s.food}`);
    const keys = VARIANTS[type]?.map(([k]) => k) ?? [''];
    for (const key of keys) {
      const model = buildModel(type, key);
      for (const flying of [false, true]) {
        animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0, time: 3, flying, airborne: flying, inWater: true });
      }
      disposeModel(model);
    }
    const biomes = Object.entries(BIOME_SPAWNS).filter(([, t]) => t.passive.some(([x]) => x === type));
    assert.ok(biomes.length >= 2, `${type} vit dans au moins deux biomes`);
  }
  for (const type of ['canard', 'cerf', 'herisson', 'moussard']) assert.equal(voiceKeyFor(type), type);
  assert.ok(SPECIES.papillon.silent, 'le papillon ne crie pas');
  assert.ok(rollLoot('moussard', () => 0.99).some((d) => d.id === 'bloc_mousse'));
  assert.ok(rollLoot('cerf', () => 0.99).some((d) => d.id === 'venaison_crue'));
});
