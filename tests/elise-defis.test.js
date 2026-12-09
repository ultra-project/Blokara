// Élise repensée : équitine, salles d'audience et archives souterraines, mandats du juge, Grand Contentieux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { EliseGenerator, ELISE_LOOT_TABLES, ARCHIVE_FLOOR, GROUND } from '../src/world/EliseGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';
import { RECIPES, findRecipe, blockDrops, canHarvest } from '../src/gameplay/crafting.js';
import { LOOT, VERDICT, rollLoot, rollVerdict } from '../src/entity/loot.js';
import { SPECIES } from '../src/entity/species.js';
import { TICK } from '../src/entity/Body.js';
import { EntityManager, directionText } from '../src/entity/EntityManager.js';
import { FUGITIVE_RUN } from '../src/entity/ai.js';
import { useItem } from '../src/gameplay/itemUse.js';
import '../src/gameplay/elise.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const { AIR, PIERRE } = BLOCK;
const BRIGHT = { sky: () => 15, block: () => 0 };

function makeWorld() {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  const world = {
    dimension: { id: 'elise' },
    generator: { getBiome: () => 'elise_ville' },
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return y === GROUND - 1 ? PIERRE : y < GROUND - 1 && y > GROUND - 4 ? PIERRE : AIR;
    },
    isChunkReadyAt: () => true,
    getSkyLight: BRIGHT.sky,
    getBlockLight: BRIGHT.block,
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

function makeManager(playerProps = {}, world = makeWorld()) {
  const slots = [];
  const player = {
    position: new THREE.Vector3(0.5, GROUND, 0.5), velocity: new THREE.Vector3(), width: 0.6, height: 1.8,
    mode: 'survie', dead: false, hits: [], used: 0, selected: 0, world,
    vitals: { fire: 0, effects: [] },
    armor: { slots: [null, null, null, null] },
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { slots, add: (id, count) => { slots.push({ id, count }); return 0; }, removeFrom: () => { player.used++; } },
    ...playerProps,
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng: seeded(3) });
  entities.spawning = false;
  // Chemins calculés à chaque tick quelle que soit la charge de la machine (sinon, suite complète en
  // parallèle, le budget de temps repousse les chemins et le boss ne frappe parfois pas à temps).
  entities.aiBudgetMs = Infinity;
  player.entities = entities;
  return { entities, player, world };
}
const run = (entities, seconds) => { for (let i = 0; i < Math.round(seconds / TICK); i++) entities.tick(); };
function listen(name, fn) {
  const got = [];
  const off = events.on(name, (d) => got.push(d));
  try { fn(); } finally { off(); }
  return got;
}

/** Lecture de blocs d'Élise générés (chunks mis en cache). */
function reader(gen) {
  const cache = new Map();
  return (x, y, z) => {
    const cx = Math.floor(x / S), cz = Math.floor(z / S), key = `${cx},${cz}`;
    let d = cache.get(key);
    if (!d) { d = new Uint16Array(S * S * CHUNK_HEIGHT); gen.fillChunk(cx, cz, d); cache.set(key, d); }
    return d[blockIndex(x - cx * S, y, z - cz * S)];
  };
}

test('équitine : minerai rare du sous-sol profond d’Ελίζ, outils et armure par la table de forge, plus endurants', () => {
  const gen = new EliseGenerator(12345);
  const get = reader(gen);
  let ores = 0;
  let columns = 0;
  for (let cx = -3; cx < 3; cx++) for (let cz = 8; cz < 11; cz++) {
    for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) {
      columns++;
      for (let y = -60; y < 0; y++) if (get(cx * S + x, y, cz * S + z) === BLOCK.MINERAI_EQUITINE) ores++;
      for (let y = 0; y < GROUND; y++) {
        const b = get(cx * S + x, y, cz * S + z);
        // Hors des archives des palais (un éclat très rare dans leurs murs), rien au-dessus de Y = 0.
        if (b === BLOCK.MINERAI_EQUITINE) assert.ok(y >= ARCHIVE_FLOOR && y <= ARCHIVE_FLOOR + 6, `équitine à Y = ${y}`);
      }
    }
  }
  // Rare : quelques filons, bien moins d'un bloc pour 100 colonnes de 60 blocs.
  assert.ok(ores > 0 && ores < columns / 20, `des filons rares sous la ville (${ores} pour ${columns} colonnes)`);
  assert.ok(BLOCK_DEFS[BLOCK.MINERAI_EQUITINE].light > 0, 'le minerai luit');
  // Il faut une pioche en diamant ; il donne un éclat.
  assert.equal(canHarvest(BLOCK.MINERAI_EQUITINE, getItem('pioche_fer')), false);
  assert.deepEqual(blockDrops(BLOCK.MINERAI_EQUITINE, getItem('pioche_diamant')), [{ id: 'eclat_equitine', count: 1 }]);
  for (const t of ['pioche', 'pelle', 'hache', 'houe', 'epee']) {
    const it = getItem(`${t}_equitine`), dia = getItem(`${t}_diamant`);
    assert.equal(it.tool.level, dia.tool.level, `${t} : même niveau que le diamant`);
    assert.ok(it.tool.durability > dia.tool.durability && it.tool.damage >= dia.tool.damage, `${t} : plus endurant`);
    assert.ok(fr[`item.${t}_equitine`] && en[`item.${t}_equitine`]);
  }
  for (const a of ['casque', 'plastron', 'jambieres', 'bottes']) {
    const it = getItem(`${a}_equitine`), dia = getItem(`${a}_diamant`);
    assert.ok(it.armor.defense >= dia.armor.defense && it.armor.toughness > dia.armor.toughness && it.armor.durability > dia.armor.durability);
  }
  const grid = (rows) => rows.flat();
  // Pas de recette directe : l'équitine améliore un objet en diamant à la table de forge (gabarit des bastions).
  assert.equal(findRecipe(grid([['eclat_equitine', 'eclat_equitine', 'eclat_equitine'], [null, 'baton', null], [null, 'baton', null]]), 3, 3), null);
  assert.equal(findRecipe(grid([['eclat_equitine', null, 'eclat_equitine'], ['eclat_equitine', 'eclat_equitine', 'eclat_equitine'], ['eclat_equitine', 'eclat_equitine', 'eclat_equitine']]), 3, 3), null);
});

test('palais de justice : salle d’audience avec barre et coffre, escalier vers les archives, coffres d’archives et des scellés', () => {
  const gen = new EliseGenerator(12345);
  const get = reader(gen);
  let palais = null;
  for (let gx = -4; gx < 4 && !palais; gx++) for (let gz = -4; gz < 4 && !palais; gz++) {
    const c = gen.palaisChests(gx, gz);
    if (c.length === 5) palais = { gx, gz, chests: c };
  }
  assert.ok(palais, 'un palais complet dans le quartier de la Justice');
  const loots = palais.chests.map((c) => c.loot).sort();
  assert.deepEqual(loots, ['archives_elise', 'archives_elise', 'archives_elise', 'greffe_elise', 'scelles_elise']);
  for (const c of palais.chests) {
    assert.equal(get(c.x, c.y, c.z), BLOCK.COFFRE, `coffre ${c.loot}`);
    assert.ok(ELISE_LOOT_TABLES[c.loot], c.loot);
    // chestsInChunk le retrouve (remplissage à la première ouverture).
    const inChunk = gen.structures.chestsInChunk(Math.floor(c.x / S), Math.floor(c.z / S));
    assert.ok(inChunk.some((o) => o.x === c.x && o.y === c.y && o.z === c.z && o.loot === c.loot));
  }
  const archive = palais.chests.filter((c) => c.loot !== 'greffe_elise');
  assert.ok(archive.every((c) => c.y === ARCHIVE_FLOOR + 1), 'coffres des archives au sol des archives');
  // Les archives sont dans le noir sous la ville, avec des rayonnages.
  const ox = palais.gx * 64 + 10, oz = palais.gz * 64 + 10;
  let shelves = 0, barre = 0;
  for (let lx = 6; lx <= 47; lx++) for (let lz = 6; lz <= 41; lz++) {
    if (get(ox + lx, ARCHIVE_FLOOR + 2, oz + lz) === BLOCK.BIBLIOTHEQUE) shelves++;
    if (get(ox + lx, GROUND + 4, oz + lz) === BLOCK.BARRE_TRIBUNAL) barre++;
  }
  assert.ok(shelves > 100, 'rayonnages');
  assert.ok(barre >= 1, 'barre du tribunal dans la salle d’audience');
  // Escalier : une marche par case, de la salle (GROUND + 3) jusqu'au sol des archives, deux blocs d'air au-dessus.
  for (let lz = 11; lz <= 25; lz++) {
    const step = GROUND + 3 - (lz - 10);
    for (const lx of [43, 44]) {
      assert.notEqual(get(ox + lx, step, oz + lz), AIR, `marche ${lz}`);
      assert.equal(get(ox + lx, step + 1, oz + lz), AIR);
      assert.equal(get(ox + lx, step + 2, oz + lz), AIR);
    }
  }
  assert.equal(GROUND + 3 - 15, ARCHIVE_FLOOR, 'la dernière marche est au sol des archives');
  // Porte de la salle d'audience.
  assert.equal(get(ox + 26, GROUND + 4, oz + 41), AIR);
  assert.equal(get(ox + 26, GROUND + 5, oz + 41), AIR);
  // Butin : un peu d'équitine et des textes ; le sceau ne vient que du Grand Contentieux.
  assert.ok(ELISE_LOOT_TABLES.archives_elise.entries.some((e) => e.item === 'eclat_equitine'));
  for (const t of Object.values(ELISE_LOOT_TABLES)) assert.ok(!t.entries.some((e) => e.item === 'sceau_justice'));
  for (const t of Object.values(ELISE_LOOT_TABLES)) for (const e of t.entries) assert.ok(getItem(e.item), e.item);
  // Barre du tribunal au pied de la grande balance du parc.
  assert.equal(get(0, GROUND + 2, -57), BLOCK.BARRE_TRIBUNAL);
});

test('mandat du juge : un dossier contre un mandat, le prévenu fuit et s’essouffle, sa pièce à conviction contre une récompense', () => {
  const { entities, player } = makeManager({ heldItem: { key: 'dossier' } });
  player.position.set(2.5, GROUND, 0.5);
  const judge = entities.spawnMob('juge', 0.5, GROUND, 0.5);
  const msgs = listen('elise:message', () => assert.equal(entities.interact(judge, player), true));
  assert.equal(player.used, 1, 'le dossier est pris');
  const f = entities.fugitive;
  assert.ok(f && f.type === 'prevenu_en_fuite', 'un prévenu en fuite apparaît');
  const d = Math.hypot(f.position.x - judge.position.x, f.position.z - judge.position.z);
  assert.ok(d >= 39 && d <= 73, `il se cache à distance (${d.toFixed(1)})`);
  assert.ok(entities.items.some((it) => it.stack.id === 'mandat_arret'), 'le juge tend un mandat');
  assert.match(msgs[0].text, /Mandat d'arrêt : un prévenu en fuite se cache à \d+ blocs, /);
  const info = entities.warrantInfo(player);
  assert.ok(info.distance > 30 && typeof info.direction === 'string');
  // Un second dossier : même prévenu.
  entities.interact(judge, player);
  assert.equal(entities.fugitive, f);
  // Le mandat en main rappelle la piste.
  const said = listen('elise:message', () => useItem({ player, item: getItem('mandat_arret'), target: null }));
  assert.match(said[0].text, /Prévenu en fuite : \d+ blocs/);
  // Il détale quand on approche, puis souffle.
  player.position.set(f.position.x + 3, GROUND, f.position.z);
  const start = f.position.clone();
  run(entities, 2);
  assert.ok(f.position.distanceTo(start) > 3, 'il détale');
  // On le talonne : au bout de 10 s de course, il doit souffler.
  let rested = 0;
  for (let i = 0; i < FUGITIVE_RUN + 20; i++) {
    player.position.set(f.position.x + 4, GROUND, f.position.z);
    entities.tick();
    if (f.restUntil > f.age) rested++;
  }
  assert.ok(rested > 0, 'il s’essouffle');
  // Il ne disparaît pas quand on s'éloigne (la foule, elle, s'en va).
  player.position.set(f.position.x + 150, GROUND, f.position.z);
  entities.despawn();
  assert.ok(!f.removed);
  player.position.set(2.5, GROUND, 0.5);
  // Les gardes le poursuivent ; le frapper n'alerte personne contre le joueur.
  const guard = entities.spawnMob('gendarme', f.position.x + 2, GROUND, f.position.z);
  assert.equal(entities.findThreat(guard, 14), f);
  // Il lâche toujours sa pièce à conviction.
  assert.ok(LOOT.prevenu_en_fuite.some((e) => e.id === 'piece_conviction' && e.chance === undefined));
  // Rapportée à un juge : récompense (des émeraudes au moins).
  const judge2 = entities.spawnMob('juge', 0.5, GROUND, 0.5);
  player.heldItem = { key: 'piece_conviction' };
  const before = entities.items.length;
  assert.equal(entities.interact(judge2, player), true);
  const given = entities.items.slice(before).map((it) => it.stack.id);
  assert.ok(given.includes('emeraude'), given.join());
  const rng = seeded(9);
  let seals = 0, shards = 0;
  for (let i = 0; i < 2000; i++) {
    const r = rollVerdict(rng);
    if (r.some((s) => s.id === 'sceau_justice')) seals++;
    if (r.some((s) => s.id === 'eclat_equitine')) shards++;
  }
  assert.equal(seals, 0, 'le sceau ne vient que du Grand Contentieux');
  assert.ok(shards > 300 && shards < 700, `équitine de temps en temps (${shards} / 2000)`);
  assert.ok(VERDICT.every((e) => getItem(e.id)));
  // Un juge en colère ne délivre rien.
  player.heldItem = { key: 'dossier' };
  judge2.angryTicks = 100;
  assert.equal(entities.interact(judge2, player), false);
});

test('Grand Contentieux : Recueil du droit sur la barre, boss unique, renforts, colère à mi-vie, sceau garanti', () => {
  assert.deepEqual(
    RECIPES.shapeless.find((r) => r.result.id === 'recueil_droit').ingredients.slice().sort(),
    ['code_penal', 'convention_1999', 'eclat_equitine', 'resolution_1373', 'statut_rome'],
  );
  assert.deepEqual(findRecipe(['bloc_equitine', 'sceau_justice', 'baton'], 1, 3), { id: 'glaive_justice', count: 1 });
  const glaive = getItem('glaive_justice');
  assert.ok(glaive.tool.damage > getItem('epee_equitine').tool.damage && glaive.tool.damage > getItem('epee_diamant').tool.damage);

  const { entities, player, world } = makeManager({ heldItem: getItem('recueil_droit') });
  world.setBlock(0, GROUND, 0, BLOCK.BARRE_TRIBUNAL);
  player.position.set(0.5, GROUND, -3.5);
  const target = { pos: { x: 0, y: GROUND, z: 0 }, id: BLOCK.BARRE_TRIBUNAL, distance: 3 };
  // Ailleurs que sur la barre : rien.
  assert.equal(useItem({ player, item: getItem('recueil_droit'), target: { ...target, id: PIERRE } }), false);
  const boss = listen('elise:boss', () => assert.equal(useItem({ player, item: getItem('recueil_droit'), target }), true));
  assert.equal(boss[0]?.phase, 1);
  const b = entities.boss;
  assert.ok(b && b.type === 'grand_contentieux');
  assert.equal(player.used, 1, 'le recueil est consommé');
  assert.equal(b.maxHp, 260);
  assert.equal(b.scale, SPECIES.grand_contentieux.modelScale, 'modèle agrandi');
  // Un seul à la fois.
  useItem({ player, item: getItem('recueil_droit'), target });
  assert.equal(player.used, 1);
  assert.equal(entities.mobs.filter((m) => m.type === 'grand_contentieux').length, 1);
  assert.deepEqual(entities.bossInfo(), { type: 'grand_contentieux', hp: 260, maxHp: 260, enraged: false });
  // Ailleurs qu'à Élise : la barre ne répond pas.
  const other = makeManager({ heldItem: getItem('recueil_droit') });
  other.world.dimension = { id: 'surface' };
  useItem({ player: other.player, item: getItem('recueil_droit'), target });
  assert.equal(other.entities.boss, null);
  // Combat : renforts, volées de boulettes, colère. Hasard des créatures fixé (Math.random de l'IA).
  const random = Math.random, rand = seeded(11);
  Math.random = rand;
  try { run(entities, 15); } finally { Math.random = random; }
  assert.ok(entities.mobs.some((m) => m.type === 'vice_de_procedure'), 'il appelle des vices de procédure');
  assert.ok(entities.mobs.filter((m) => m.type === 'vice_de_procedure').length <= 5);
  assert.ok(player.hits.length > 0, 'il frappe ou lance des boulettes');
  b.hp = b.maxHp * 0.45;
  const rage = listen('elise:boss', () => run(entities, 0.5));
  assert.ok(b.enraged && rage.some((e) => e.phase === 2));
  assert.ok(b.spec.attackInterval < SPECIES.grand_contentieux.attackInterval);
  // Le recul le déplace à peine ; il ne disparaît pas au loin.
  assert.ok(SPECIES.grand_contentieux.knockbackResist > 0.5);
  player.position.set(200, GROUND, 0);
  entities.despawn();
  assert.ok(!b.removed);
  // Butin : sceau toujours, équitine.
  const loot = rollLoot('grand_contentieux', seeded(5));
  assert.ok(loot.some((s) => s.id === 'sceau_justice' && s.count === 1));
  assert.ok(loot.some((s) => s.id === 'eclat_equitine' && s.count >= 4));
  assert.ok(fr['mob.grand_contentieux'] && en['mob.grand_contentieux'] && fr['mob.prevenu_en_fuite']);
});

test('direction en toutes lettres (le nord est vers -z)', () => {
  assert.equal(directionText(0, -10), 'au nord');
  assert.equal(directionText(0, 10), 'au sud');
  assert.equal(directionText(10, 0), "à l'est");
  assert.equal(directionText(-10, 0), "à l'ouest");
  assert.equal(directionText(7, -7), 'au nord-est');
  assert.equal(directionText(-7, 7), 'au sud-ouest');
});
