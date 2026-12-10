// Faune réelle : cheval, âne, chat, panda, tatou, dromadaire, lama, grenouille, abeille, dauphin, axolotl.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES, VARIANTS } from '../src/entity/species.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { BIOME_SPAWNS } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { getItem } from '../src/items/items.js';
import { EGG_COLORS } from '../src/items/spawnEggs.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const LAND = ['cheval', 'ane', 'chat', 'panda', 'tatou', 'dromadaire', 'lama', 'grenouille', 'abeille'];
const WATER = ['dauphin', 'axolotl'];

test('faune : caractéristiques, noms, butin, œufs, modèles de chaque robe', () => {
  for (const type of [...LAND, ...WATER]) {
    const s = SPECIES[type];
    assert.ok(s && !s.hostile, type);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    assert.ok(LOOT[type], `butin de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id), `${type} : ${e.id}`);
    if (s.food) assert.ok(getItem(s.food), `${type} mange ${s.food}`);
    assert.ok(EGG_COLORS[type], `œuf de ${type}`);
    assert.ok(getItem(`oeuf_apparition_${type}`), `objet œuf de ${type}`);
    for (const key of VARIANTS[type]?.map(([k]) => k) ?? ['']) {
      const model = buildModel(type, key);
      for (const flying of [false, true]) {
        animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0, time: 3, flying, airborne: flying, inWater: true, attack: 0.5 });
      }
      disposeModel(model);
    }
  }
  assert.ok(rollLoot('tatou', () => 0.99).some((d) => d.id === 'ecaille_tatou'));
});

test('faune : chaque animal vit quelque part (terre ou eau)', () => {
  for (const type of LAND) {
    const n = Object.values(BIOME_SPAWNS).filter((t) => t.passive.some(([x]) => x === type)).length;
    assert.ok(n >= 1, `${type} n'apparaît nulle part`);
  }
  for (const type of WATER) {
    assert.equal(SPECIES[type].category, 'water');
    assert.ok(Object.values(BIOME_SPAWNS).some((t) => t.water?.some(([x]) => x === type)), type);
  }
});
