// Dragons : cinq créatures hostiles réservées à une dimension à venir. Pour l'instant aucune apparition
// naturelle (ni surface, ni Fournaise, ni Élise) : seulement l'œuf d'apparition du Créatif.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { SPECIES, DRAGON_TYPES, SURFACE_TYPES, NETHER_TYPES, ELISE_TYPES, HOSTILE_TYPES } from '../src/entity/species.js';
import { LOOT, rollLoot } from '../src/entity/loot.js';
import { BIOME_SPAWNS, pickHostileType, pickPassiveType, pickWaterType, pickNetherType, pickEliseType } from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel } from '../src/entity/models.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { TICK } from '../src/entity/Body.js';
import { getItem } from '../src/items/items.js';
import { EGG_COLORS } from '../src/items/spawnEggs.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const TYPES = ['dragon_braise', 'dragon_givre', 'dragon_tempete', 'dragon_obsidienne', 'dragon_jade'];
const { BLOC_HERBE, AIR } = BLOCK;

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) { return blocks.get(k(x, y, z)) ?? (y === 0 ? BLOC_HERBE : AIR); },
    isChunkReadyAt: () => true,
  };
  return world;
}

function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeManager(world, rng = seeded(7)) {
  const effects = [];
  const player = {
    position: new THREE.Vector3(0.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false,
    hits: [], effects,
    vitals: { addEffect: (type, seconds) => effects.push({ type, seconds }) },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: () => 0 },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng });
  entities.spawning = false;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };

test('dragons : cinq hostiles, avec nom, butin, œuf et modèle animable', () => {
  assert.deepEqual([...DRAGON_TYPES].sort(), [...TYPES].sort());
  for (const type of TYPES) {
    const s = SPECIES[type];
    assert.ok(s.hostile && HOSTILE_TYPES.includes(type), `${type} est hostile`);
    assert.equal(s.category, 'hostile');
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
    assert.ok(LOOT[type]?.length, `butin de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id), `${type} : ${e.id}`);
    assert.ok(rollLoot(type, () => 0.99).length > 0);
    assert.ok(EGG_COLORS[type] && getItem(`oeuf_apparition_${type}`), `œuf de ${type}`);
    const model = buildModel(type);
    assert.equal(model.kind, 'dragon');
    for (const flying of [true, false]) {
      animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0, time: 3, flying, airborne: flying, attack: 0.5, charge: 0.5 });
    }
    // Au sol, le modèle tient à peu près dans la boîte de collision (hauteur).
    const box = new THREE.Box3().setFromObject(model.group);
    assert.ok(Math.abs(box.max.y - s.height) < 0.5, `${type} : hauteur du modèle ${box.max.y.toFixed(2)} pour ${s.height}`);
    disposeModel(model);
  }
});

test('dragons : aucune apparition naturelle (dimension à venir)', () => {
  for (const type of TYPES) {
    assert.ok(!SURFACE_TYPES.includes(type) && !NETHER_TYPES.includes(type) && !ELISE_TYPES.includes(type), type);
    for (const t of Object.values(BIOME_SPAWNS)) {
      for (const list of [t.passive, t.water, t.hostile]) assert.ok(!list?.some(([x]) => x === type), `${type} dans une table`);
    }
  }
  const rng = seeded(11), seen = new Set();
  for (let i = 0; i < 300; i++) {
    for (const biome of Object.keys(BIOME_SPAWNS)) {
      seen.add(pickHostileType(biome, 70, rng, false));
      seen.add(pickHostileType(biome, 10, rng, true));
      seen.add(pickPassiveType(biome, rng));
      seen.add(pickWaterType(biome, rng));
    }
    seen.add(pickNetherType('desert_fournaise', null, rng));
    seen.add(pickEliseType('elise_ville', true, rng));
    seen.add(pickEliseType('elise_ville', false, rng));
  }
  for (const type of TYPES) assert.ok(!seen.has(type), `${type} est apparu`);
});

test('dragons : chacun attaque le joueur (feu, morsure glacée, piqué, charge, venin)', () => {
  for (const type of TYPES) {
    const { entities, player } = makeManager(makeWorld());
    const y = SPECIES[type].swoops ? 12 : 1;
    const d = entities.spawnMob(type, 6.5, y, 0.5);
    run(entities, 20);
    const fireballs = entities.fireballs?.length ?? 0;
    assert.ok(player.hits.length > 0 || fireballs > 0, `${type} n'a pas attaqué`);
    assert.ok(d.alive);
  }
});

test('dragons : givre ralentit, jade empoisonne ; braise et obsidienne ne brûlent pas', () => {
  const { entities, player } = makeManager(makeWorld());
  entities.hurtPlayer(entities.spawnMob('dragon_givre', 3.5, 1, 0.5), 2, 'mob', -1, 0);
  entities.hurtPlayer(entities.spawnMob('dragon_jade', 4.5, 1, 0.5), 2, 'mob', -1, 0);
  assert.deepEqual(player.effects.map((e) => e.type), ['lenteur', 'poison']);
  assert.ok(SPECIES.dragon_braise.fireImmune && SPECIES.dragon_obsidienne.fireImmune);
  assert.ok(SPECIES.dragon_obsidienne.knockbackResist >= 0.8);
});
