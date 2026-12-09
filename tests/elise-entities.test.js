// Créatures d'Élise, la dimension du droit : logique isolée, sans navigateur (faux monde en mémoire).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { LOOT, COUNSEL, rollLoot, rollCounsel } from '../src/entity/loot.js';
import { SPECIES, ELISE_TYPES, NETHER_TYPES, SURFACE_TYPES, VARIANTS } from '../src/entity/species.js';
import {
  BIOME_SPAWNS, NETHER_SPAWNS, STRUCTURE_SPAWNS, ELISE_SPAWNS, ELISE_BIOME_IDS, ELISE_CIVIL_CAP, ELISE_HOSTILE_CAP,
  pickEliseType, pickNetherType, pickHostileType, pickPassiveType,
} from '../src/entity/spawning.js';
import { buildModel, animateModel, disposeModel, MODEL_TYPES } from '../src/entity/models.js';
import { Fireball } from '../src/entity/Fireball.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { events } from '../src/events.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { AIR, PIERRE, EAU, BLOC_HERBE, ROCHE_ARDENTE } = BLOCK;
const DARK = { sky: () => 0, block: () => 0 };
const BRIGHT = { sky: () => 15, block: () => 0 };
const GROUND = 64; // sol de la ville

/** Petit monde en mémoire : sol plein sous Y = 64 (`floor`), blocs ajoutés à la main, dimension au choix. */
function makeWorld({ floor = PIERRE, light = BRIGHT, dimension = 'elise', biome = 'elise_ville' } = {}) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    dimension: { id: dimension },
    generator: { getBiome: typeof biome === 'function' ? biome : () => biome },
    set(x, y, z, id) { blocks.set(k(x, y, z), id); return world; },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      if (typeof floor === 'function') return floor(x, y, z);
      return y === GROUND - 1 ? floor : y < GROUND - 1 && y > GROUND - 4 ? PIERRE : AIR;
    },
    isChunkReadyAt: () => true,
    getSkyLight: light.sky,
    getBlockLight: light.block,
  };
  return world;
}

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeManager(world, playerProps = {}, { rng = seeded(1), spawning = false, daylight = 1 } = {}) {
  const player = {
    position: new THREE.Vector3(0.5, GROUND, 0.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8,
    mode: 'survie', dead: false, hits: [], picked: [], used: 0, selected: 0,
    vitals: { fire: 0, effects: [] },
    armor: { slots: [null, null, null, null] },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: {
      add: (id, count) => { player.picked.push({ id, count }); return 0; },
      removeFrom: () => { player.used++; },
    },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight }, rng });
  entities.spawning = spawning;
  return { entities, player };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
function listen(name, fn) {
  const got = [];
  const off = events.on(name, (d) => got.push(d));
  try { fn(); } finally { off(); }
  return got;
}
const LEGAL = new Set(['code_penal', 'resolution_1373', 'convention_1999', 'statut_rome', 'livre']);

test('Élise : chaque créature s\'instancie, avec un modèle animable et un nom', () => {
  const expected = ['juge', 'avocat', 'greffier', 'gendarme', 'agent_antiterroriste', 'citoyen', 'vice_de_procedure', 'pile_de_dossiers',
    'prevenu_en_fuite', 'grand_contentieux'];
  assert.deepEqual([...ELISE_TYPES].sort(), [...expected].sort());
  assert.ok(ELISE_TYPES.length >= 7);
  assert.equal(SURFACE_TYPES.length, 58, 'la surface garde ses 58 créatures');
  assert.ok(ELISE_TYPES.every((t) => !NETHER_TYPES.includes(t) && !SURFACE_TYPES.includes(t)));
  const hp = { juge: 20, avocat: 16, greffier: 14, gendarme: 26, agent_antiterroriste: 40, citoyen: 16, vice_de_procedure: 8, pile_de_dossiers: 30,
    prevenu_en_fuite: 24, grand_contentieux: 260 };
  const { entities } = makeManager(makeWorld(), { mode: 'creatif' });
  for (const type of ELISE_TYPES) {
    const m = entities.spawnMob(type, 0.5, GROUND, 0.5);
    assert.equal(m.maxHp, hp[type], `PV de ${type}`);
    assert.equal(m.hostile, ['vice_de_procedure', 'pile_de_dossiers', 'grand_contentieux'].includes(type), `${type} : hostile ?`);
    const modelType = SPECIES[type].model ?? type;
    assert.ok(MODEL_TYPES.includes(modelType), `modèle de ${type}`);
    const model = buildModel(modelType, m.modelKey());
    for (const s of [{}, { airborne: true, charge: 1, counsel: 1, vy: 4 }]) {
      animateModel(model, { walk: 1, amount: 1, headYaw: 0.2, headPitch: 0.1, time: 2, attack: 0.5, ...s });
    }
    assert.ok(Object.keys(model.parts).length >= 5, `${type} : modèle articulé`);
    disposeModel(model);
    assert.ok(fr[`mob.${type}`] && en[`mob.${type}`], `nom de ${type}`);
  }
  assert.equal(fr['mob.agent_antiterroriste'], 'Agent du PNAT');
  // Neutres et passifs : comportements attendus.
  assert.ok(SPECIES.juge.neutral && SPECIES.juge.melee > 0, 'le juge frappe si on le frappe');
  assert.ok(!SPECIES.avocat.neutral && !SPECIES.avocat.hostile && SPECIES.avocat.counsel);
  assert.ok(SPECIES.gendarme.guard && SPECIES.agent_antiterroriste.guard > SPECIES.gendarme.guard);
  assert.ok(SPECIES.agent_antiterroriste.melee > SPECIES.gendarme.melee && SPECIES.agent_antiterroriste.hp > SPECIES.gendarme.hp);
  // La foule : huit tenues, toutes dessinées.
  assert.ok(VARIANTS.citoyen.length >= 6);
  const seen = new Set();
  const rng = seeded(2);
  for (let i = 0; i < 200; i++) seen.add(entities.spawnMob('citoyen', 0.5, GROUND, 0.5, { rng }).variant);
  assert.equal(seen.size, VARIANTS.citoyen.length, 'toutes les tenues apparaissent');
  for (const [key] of VARIANTS.citoyen) disposeModel(buildModel('citoyen', key));
  disposeModel(buildModel('boulette_papier'));
  run(entities, 2);
  assert.ok(entities.mobs.every((m) => m.alive));
});

test('Élise : butins, objets nouveaux et recettes', () => {
  for (const id of ['boulette_papier', 'dossier']) {
    assert.ok(getItem(id), id);
    assert.ok(fr[`item.${id}`] && en[`item.${id}`], `nom de ${id}`);
  }
  const rng = seeded(4);
  const seen = new Set();
  for (const type of ELISE_TYPES) {
    assert.ok(LOOT[type], `table de ${type}`);
    for (const e of LOOT[type]) assert.ok(getItem(e.id) && (fr[`item.${e.id}`] || fr[`block.${e.id}`]), `${type} : ${e.id}`);
    for (let i = 0; i < 600; i++) for (const d of rollLoot(type, rng)) seen.add(`${type}:${d.id}`);
  }
  for (const k of ['juge:papier', 'juge:code_penal', 'greffier:papier', 'greffier:dossier', 'vice_de_procedure:papier',
    'vice_de_procedure:boulette_papier', 'pile_de_dossiers:papier', 'pile_de_dossiers:dossier', 'avocat:papier']) assert.ok(seen.has(k), k);
  // Le code pénal du juge est rare (8 %).
  assert.ok(rollLoot('juge', () => 0.01).some((d) => d.id === 'code_penal'));
  assert.ok(!rollLoot('juge', () => 0.5).some((d) => d.id === 'code_penal'));
  let codes = 0;
  for (let i = 0; i < 4000; i++) if (rollLoot('juge', rng).some((d) => d.id === 'code_penal')) codes++;
  assert.ok(codes > 150 && codes < 500, `code pénal : ${codes} / 4000`);
  assert.ok(rollLoot('greffier', () => 0).some((d) => d.id === 'papier' && d.count >= 1), 'le greffier lâche toujours du papier');
  // Recettes : on défroisse les boulettes, on défait les dossiers.
  const find = (id) => RECIPES.shapeless.find((r) => r.ingredients.join() === id && r.result.id === 'papier');
  assert.equal(find('boulette_papier')?.result.count, 1, 'recette de la boulette');
  assert.equal(find('dossier')?.result.count, 3, 'recette du dossier');
});

test('avocat : un papier contre un texte juridique, après une pause pour rédiger', () => {
  const { entities, player } = makeManager(makeWorld(), { heldItem: { key: 'papier' } });
  player.position.set(2.5, GROUND, 0.5);
  const lawyer = entities.spawnMob('avocat', 0.5, GROUND, 0.5);
  run(entities, 0.2);
  // Sans papier : rien.
  const empty = makeManager(makeWorld(), { heldItem: { key: 'pain' } });
  const other = empty.entities.spawnMob('avocat', 0.5, GROUND, 0.5);
  assert.equal(empty.entities.interact(other, empty.player), false);
  // Avec un papier : il le prend et rédige.
  const ambient = listen('mob:ambient', () => assert.equal(entities.interact(lawyer, player), true));
  assert.equal(player.used, 1, 'le papier est consommé');
  assert.ok(ambient.some((e) => e.counsel && e.type === 'avocat'), 'mob:ambient { counsel }');
  assert.ok(lawyer.counselTicks > 0);
  assert.equal(entities.interact(lawyer, player), false, 'il rédige déjà');
  assert.equal(player.used, 1);
  run(entities, 1);
  assert.equal(entities.items.length, 0, 'il rédige encore');
  assert.ok(lawyer.goals.active.includes('CounselGoal'));
  run(entities, 2);
  const given = entities.items[0]?.stack ?? player.picked[0];
  assert.equal(entities.items.length + player.picked.length, 1, 'un texte remis (lancé vers le joueur)');
  assert.ok(LEGAL.has(given.id), given.id);
  assert.equal(given.count, 1);
  // Tirages : tous les textes possibles, rien d'autre.
  const rng = seeded(9), got = new Set();
  for (let i = 0; i < 500; i++) got.add(rollCounsel(rng).id);
  assert.deepEqual([...got].sort(), [...LEGAL].sort());
  assert.deepEqual(COUNSEL.map(([id]) => id).sort(), [...LEGAL].sort());
  for (const [id] of COUNSEL) assert.ok(getItem(id), id);
});

test('gendarme : il attaque un hostile proche', () => {
  const { entities } = makeManager(makeWorld({ light: DARK }), { mode: 'creatif' }, { daylight: 0 });
  entities.player.position.set(40.5, GROUND, 40.5);
  const cop = entities.spawnMob('gendarme', 0.5, GROUND, 0.5);
  const pile = entities.spawnMob('pile_de_dossiers', 6.5, GROUND, 0.5);
  run(entities, 2);
  assert.equal(cop.target, pile, 'le gendarme a repéré la pile de dossiers');
  run(entities, 2);
  assert.ok(pile.hp < pile.maxHp, `la pile a été frappée (${pile.hp} PV)`);
  assert.equal(pile.target, cop, 'elle se défend contre lui');
  run(entities, 12);
  assert.ok(pile.dead || pile.removed, 'le gendarme a eu raison de la pile de dossiers');
  // Pas d'hostile alentour : il ne s'en prend à personne.
  const calm = makeManager(makeWorld());
  const g = calm.entities.spawnMob('gendarme', 0.5, GROUND, 0.5);
  calm.entities.spawnMob('citoyen', 3.5, GROUND, 0.5);
  run(calm.entities, 3);
  assert.equal(g.target, null);
  assert.equal(calm.player.hits.length, 0);
});

test('gendarme et agent : qui frappe un citoyen a affaire à eux', () => {
  const { entities, player } = makeManager(makeWorld());
  player.position.set(0.5, GROUND, 3.5);
  const citizen = entities.spawnMob('citoyen', 0.5, GROUND, 0.5);
  const cop = entities.spawnMob('gendarme', 5.5, GROUND, 0.5);
  const agent = entities.spawnMob('agent_antiterroriste', -5.5, GROUND, 0.5);
  const far = entities.spawnMob('gendarme', 40.5, GROUND, 0.5);
  run(entities, 1);
  assert.equal(cop.target, null);
  assert.ok(entities.attack(citizen, 1, new THREE.Vector3(0, 0, -1)));
  assert.equal(cop.target, player, 'le gendarme s\'en prend au joueur');
  assert.equal(agent.target, player, 'l\'agent aussi');
  assert.equal(far.target, null, 'trop loin pour avoir vu');
  assert.ok(citizen.panicTime > 0, 'le citoyen s\'enfuit');
  run(entities, 4);
  const blows = player.hits.filter((h) => h.attacker === cop || h.attacker === agent);
  assert.ok(blows.length > 0, 'le joueur a été frappé');
  assert.ok(blows.some((h) => h.attacker === agent && h.amount === SPECIES.agent_antiterroriste.melee), 'l\'agent frappe plus fort');
  // En Créatif, rien.
  const creative = makeManager(makeWorld(), { mode: 'creatif' });
  const c2 = creative.entities.spawnMob('citoyen', 0.5, GROUND, 0.5);
  const g2 = creative.entities.spawnMob('gendarme', 4.5, GROUND, 0.5);
  creative.entities.attack(c2, 1);
  assert.equal(g2.target, null);
});

test('juge : neutre, il frappe de son marteau qui le frappe', () => {
  const { entities, player } = makeManager(makeWorld());
  player.position.set(2.5, GROUND, 0.5);
  const judge = entities.spawnMob('juge', 0.5, GROUND, 0.5);
  run(entities, 2);
  assert.equal(judge.target, null);
  assert.equal(player.hits.length, 0, 'pas d\'agression gratuite');
  entities.attack(judge, 1, new THREE.Vector3(-1, 0, 0));
  assert.equal(judge.target, player);
  run(entities, 3);
  assert.ok(player.hits.some((h) => h.attacker === judge && h.amount === 4), 'coup de marteau');
});

test('vice de procédure et pile de dossiers : boulettes de papier (2 dégâts), charge qui repousse', () => {
  const { entities, player } = makeManager(makeWorld({ light: DARK }), {}, { daylight: 0 });
  player.position.set(0.5, GROUND, 0.5);
  const vice = entities.spawnMob('vice_de_procedure', 6.5, GROUND + 1.5, 0.5);
  const shots = listen('mob:shoot', () => run(entities, 8));
  assert.ok(shots.some((e) => e.kind === 'boulette' && e.type === 'vice_de_procedure'), 'il lance des boulettes');
  const paper = player.hits.filter((h) => h.attacker === vice);
  assert.ok(paper.length > 0, 'des boulettes ont touché le joueur');
  assert.ok(paper.every((h) => h.amount === 2 && h.source === 'projectile'), JSON.stringify(paper.map((h) => [h.amount, h.source])));
  assert.equal(player.vitals.fire, 0, 'le papier ne brûle pas');
  assert.ok(vice.flying, 'la feuille vole');
  // La boulette : sans feu ni explosion, renvoyable.
  const ball = new Fireball('boulette', new THREE.Vector3(0, 70, 0), new THREE.Vector3(1, 0, 0), { shooter: vice });
  assert.equal(ball.cfg.damage, 2);
  assert.ok(ball.paper && !ball.big);
  // Pile de dossiers : coup qui repousse loin, à ras du sol.
  const pile = entities.spawnMob('pile_de_dossiers', 2.5, GROUND, 0.5);
  player.velocity.set(0, 0, 0);
  assert.ok(entities.hurtTarget(pile, player, pile.spec.melee, -1, 0));
  assert.ok(player.velocity.x <= -8, `recul horizontal ${player.velocity.x}`);
  assert.ok(player.velocity.y <= 6, `peu de hauteur ${player.velocity.y}`);
});

test('agents : patrouille en binôme, le second suit le premier', () => {
  const { entities } = makeManager(makeWorld({ biome: 'elise_justice' }), { mode: 'creatif' });
  entities.player.position.set(60.5, GROUND, 60.5);
  const lead = entities.spawnMob('agent_antiterroriste', 0.5, GROUND, 0.5);
  const second = entities.spawnMob('agent_antiterroriste', 1.5, GROUND, 0.5);
  second.leader = lead;
  lead.teleport(12.5, GROUND, 0.5);
  run(entities, 10);
  assert.ok(second.position.distanceTo(lead.position) < 5, `écart ${second.position.distanceTo(lead.position).toFixed(1)}`);
});

test('apparition : Élise n\'a que ses créatures, sur un sol solide, jamais dans l\'eau', () => {
  // Tables.
  assert.deepEqual(Object.keys(ELISE_SPAWNS).sort(), [...ELISE_BIOME_IDS].sort());
  for (const t of Object.values(ELISE_SPAWNS)) {
    for (const [type] of t.civil) assert.ok(SPECIES[type]?.elise && !SPECIES[type].hostile, type);
    for (const [type] of t.hostile) assert.ok(SPECIES[type]?.elise && SPECIES[type].hostile, type);
  }
  for (const [biome, t] of Object.entries(BIOME_SPAWNS)) {
    for (const [type] of [...t.passive, ...(t.water ?? []), ...(t.hostile ?? [])]) assert.ok(!SPECIES[type].elise, `${biome} : ${type}`);
  }
  for (const table of [...Object.values(NETHER_SPAWNS), ...Object.values(STRUCTURE_SPAWNS)]) {
    for (const [type] of table) assert.ok(!SPECIES[type].elise, type);
  }
  assert.ok(Object.values(ELISE_SPAWNS).every((t, i) => Object.keys(ELISE_SPAWNS)[i] === 'elise_justice'
    || !t.civil.some(([type]) => type === 'agent_antiterroriste')), 'les agents ne patrouillent qu\'au quartier de la justice');
  const rng = seeded(14);
  for (let i = 0; i < 300; i++) {
    assert.ok(SPECIES[pickEliseType('biome_inconnu', i % 2 === 0, rng)].elise, 'repli');
    assert.ok(!SPECIES[pickNetherType('desert_fournaise', null, rng)].elise);
    assert.ok(!SPECIES[pickHostileType('plaines', 64, rng, false)].elise);
    const p = pickPassiveType('elise_ville', rng); // biome d'Élise en surface : repli des animaux de ferme
    assert.ok(!p || !SPECIES[p].elise);
  }

  // Simulation : une ville d'Élise (sol de pierre à Y = 64, un bassin au-delà de x = 20), la nuit.
  const floor = (x, y) => (y === GROUND - 1 ? (x >= 20 ? EAU : PIERRE) : y < GROUND - 1 && y > GROUND - 4 ? PIERRE : AIR);
  for (const biome of ELISE_BIOME_IDS) {
    const { entities } = makeManager(makeWorld({ floor, biome, light: DARK }), { mode: 'creatif' }, { rng: seeded(20), spawning: true, daylight: 0 });
    const born = [];
    const spawnMob = entities.spawnMob.bind(entities);
    const bornMobs = [];
    entities.spawnMob = (type, x, y, z, opts) => {
      born.push({ type, x, y, z });
      const mob = spawnMob(type, x, y, z, opts);
      bornMobs.push(mob);
      return mob;
    };
    run(entities, 90);
    const types = new Set(entities.mobs.map((m) => m.type));
    assert.ok(entities.mobs.length > 0, `${biome} : des créatures apparaissent`);
    for (const t of types) assert.ok(SPECIES[t].elise, `${biome} : ${t} dans Élise`);
    assert.ok(entities.mobs.some((m) => m.hostile), `${biome} : des hostiles la nuit`);
    assert.ok(entities.mobs.some((m) => !m.hostile), `${biome} : la foule`);
    assert.ok(entities.countCategory('hostile') <= ELISE_HOSTILE_CAP + 2);
    assert.ok(entities.mobs.filter((m) => !m.hostile).length <= ELISE_CIVIL_CAP + 3);
    for (const b of born) {
      const bx = Math.floor(b.x), bz = Math.floor(b.z);
      const feet = SPECIES[b.type].paper ? Math.floor(b.y) - 1 : Math.floor(b.y);
      assert.notEqual(entities.world.getBlock(bx, feet, bz), EAU, `${b.type} n'apparaît pas dans l'eau`);
      assert.equal(entities.world.getBlock(bx, feet - 1, bz), PIERRE, `${b.type} apparaît sur un bloc solide`);
      assert.equal(entities.world.getBlock(bx, feet, bz), AIR, `${b.type} n'apparaît pas dans un bloc`);
    }
    if (biome === 'elise_justice') {
      assert.ok(born.some((b) => b.type === 'juge' || b.type === 'avocat' || b.type === 'greffier'), [...types].join());
      // Binômes vérifiés à l'apparition : l'un des deux peut être tombé depuis (les agents combattent la nuit).
      const agents = bornMobs.filter((m) => m.type === 'agent_antiterroriste');
      if (agents.length > 1) assert.ok(agents.some((a) => a.leader), 'les agents vont par deux');
    } else assert.ok(!types.has('agent_antiterroriste'), `${biome} : pas d'agent`);
    const civil = entities.mobs.find((m) => !m.hostile);
    assert.ok(civil.anchor, 'la foule se promène autour de son point d\'apparition');
  }
  // De jour, en pleine lumière : la foule, pas d'hostile.
  const day = makeManager(makeWorld({ biome: 'elise_parc' }), { mode: 'creatif' }, { rng: seeded(23), spawning: true, daylight: 1 });
  run(day.entities, 60);
  assert.ok(day.entities.mobs.length > 0);
  assert.ok(day.entities.mobs.every((m) => !m.hostile), day.entities.mobs.map((m) => m.type).join());
  assert.ok(day.entities.mobs.some((m) => m.type === 'citoyen'));
  // Ruelle sombre en plein jour (ciel caché) : les hostiles sortent.
  const alley = makeManager(makeWorld({ light: DARK }), { mode: 'creatif' }, { rng: seeded(24), spawning: true, daylight: 1 });
  run(alley.entities, 60);
  assert.ok(alley.entities.mobs.some((m) => m.hostile), 'ruelles sombres');

  // Surface la nuit et Fournaise : jamais de créature d'Élise.
  const surface = makeManager(makeWorld({ floor: (x, y) => (y === 0 ? BLOC_HERBE : AIR), dimension: 'surface', biome: 'plaines', light: DARK }),
    { mode: 'creatif', position: new THREE.Vector3(0.5, 1, 0.5) }, { rng: seeded(22), spawning: true, daylight: 0 });
  run(surface.entities, 60);
  assert.ok(surface.entities.mobs.length > 0);
  assert.ok(surface.entities.mobs.every((m) => !m.base.elise), surface.entities.mobs.map((m) => m.type).join());
  const nether = makeManager(makeWorld({ floor: (x, y) => (y === 0 ? ROCHE_ARDENTE : AIR), dimension: 'fournaise', biome: 'elise_ville', light: DARK }),
    { mode: 'creatif', position: new THREE.Vector3(0.5, 1, 0.5) }, { rng: seeded(25), spawning: true, daylight: 0 });
  run(nether.entities, 60);
  assert.ok(nether.entities.mobs.length > 0);
  assert.ok(nether.entities.mobs.every((m) => m.base.nether), nether.entities.mobs.map((m) => m.type).join());
  // Et dans Élise, ni surface ni Fournaise, même avec un biome inconnu.
  const unknown = makeManager(makeWorld({ biome: 'plaines', light: DARK }), { mode: 'creatif' }, { rng: seeded(26), spawning: true, daylight: 0 });
  run(unknown.entities, 60);
  assert.ok(unknown.entities.mobs.length > 0);
  assert.ok(unknown.entities.mobs.every((m) => m.base.elise), unknown.entities.mobs.map((m) => m.type).join());
});

test('coût de l\'IA : 40 créatures d\'Élise en moins de 2 ms par tick', () => {
  const world = makeWorld({ light: DARK });
  for (let i = 0; i < 30; i++) world.set((i * 7) % 24 - 15, GROUND, (i * 13) % 30 - 15, PIERRE);
  const { entities, player } = makeManager(world, {}, { rng: seeded(31), daylight: 0 });
  for (let i = 0; i < 40; i++) {
    const t = ELISE_TYPES[i % ELISE_TYPES.length];
    const m = entities.spawnMob(t, (i % 8) * 3 - 11.5, GROUND + (SPECIES[t].paper ? 1.5 : 0), Math.floor(i / 8) * 5 - 11.5);
    if (!m.hostile) m.anchor = { x: m.position.x, z: m.position.z, radius: 22 };
  }
  run(entities, 2);
  let total = 0, n = 0;
  for (let i = 0; i < 200; i++) { total += entities.tick(); n++; if (i % 50 === 0) player.position.x += 1; }
  const avg = total / n;
  assert.ok(avg < 2, `IA : ${avg.toFixed(3)} ms par tick`);
  console.log(`# coût de l'IA (40 créatures d'Élise) : ${avg.toFixed(3)} ms/tick, ${entities.stats.paths} chemins`);
});
