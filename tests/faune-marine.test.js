// Faune marine : béluga, orque, baleine à bosse, requin, raie manta, méduse, pieuvre, hippocampe, crabe, phoque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES, VARIANTS } from '../src/entity/species.js';
import { LOOT } from '../src/entity/loot.js';
import { BIOME_SPAWNS, herdSize } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { voiceKeyFor } from '../src/audio/mobVoices.js';
import { getItem } from '../src/items/items.js';
import { EGG_COLORS } from '../src/items/spawnEggs.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const SEA = ['beluga', 'orque', 'baleine', 'requin', 'raie', 'meduse', 'pieuvre', 'hippocampe'];
const SHORE = ['crabe', 'phoque'];

test('faune marine : caractéristiques, noms, butin, œufs, modèles animables', () => {
  for (const type of [...SEA, ...SHORE]) {
    const s = SPECIES[type];
    assert.ok(s && !s.hostile, type);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    assert.ok(LOOT[type], `butin de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id), `${type} : ${e.id}`);
    if (s.food) assert.ok(getItem(s.food), `${type} mange ${s.food}`);
    assert.ok(EGG_COLORS[type], `œuf de ${type}`);
    assert.ok(getItem(`oeuf_apparition_${type}`), `objet œuf de ${type}`);
    const [min, max] = herdSize(type);
    assert.ok(min >= 1 && max >= min);
    for (const key of VARIANTS[type]?.map(([k]) => k) ?? ['']) {
      const model = buildModel(type, key);
      for (const inWater of [false, true]) {
        animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0, time: 3, inWater, attack: 0.5 });
      }
      disposeModel(model);
    }
  }
  assert.equal(SPECIES.fr, undefined);
  assert.equal(fr['mob.beluga'], 'Béluga');
  assert.equal(voiceKeyFor('beluga'), 'beluga');
  assert.equal(voiceKeyFor('baleine'), 'baleine');
});

test('faune marine : chacun vit quelque part, le béluga dans les eaux glacées', () => {
  for (const type of SEA) {
    assert.equal(SPECIES[type].category, 'water');
    assert.ok(Object.values(BIOME_SPAWNS).some((t) => t.water?.some(([x]) => x === type)), type);
  }
  for (const type of SHORE) {
    assert.ok(SPECIES[type].amphibious, type);
    assert.ok(Object.values(BIOME_SPAWNS).some((t) => t.passive.some(([x]) => x === type)), type);
  }
  assert.ok(BIOME_SPAWNS.ocean_gele.water.some(([x]) => x === 'beluga'));
  assert.ok(SPECIES.requin.lurks && SPECIES.meduse.stings && SPECIES.meduse.poisons > 0);
});
