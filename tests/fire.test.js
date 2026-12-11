// Feu, lave et fourneaux : inflammabilité, propagation, combustion, extinction, lave qui embrase,
// fourneau qui s'allume pendant la cuisson. Un vrai `World` sans scène ni workers, rempli à la main.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/World.js';
import { Chunk } from '../src/world/Chunk.js';
import { computeChunkLight } from '../src/world/light.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, stateOf, withState } from '../src/world/blocks.js';
import { CATCH, BURN, neighbourCatch } from '../src/world/flammability.js';
import { placementFor } from '../src/world/behaviors.js';
import { canSurvive } from '../src/gameplay/blocks-behaviors.js';
import { fireTick, lavaTick, FIRE_TICK, setFireSpread } from '../src/gameplay/fire.js';
import { BlockEntities } from '../src/gameplay/BlockEntities.js';
import { buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import { buildKindTable, Surroundings } from '../src/audio/surroundings.js';
import { events } from '../src/events.js';
import '../src/gameplay/index.js';

const FLOOR = 60;
const Y = FLOOR + 1;

function makeWorld({ radius = 1 } = {}) {
  const pool = { size: 1, busy: 0, run: () => new Promise(() => {}) };
  const world = new World(null, { seed: 7, renderDistance: 2, pool, materials: {} });
  world.simulation.budget = false;
  for (let cx = -radius; cx <= radius; cx++) {
    for (let cz = -radius; cz <= radius; cz++) {
      const data = new Uint16Array(S * S * H);
      for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) for (let y = -64; y <= FLOOR; y++) data[blockIndex(lx, y, lz)] = BLOCK.PIERRE;
      const chunk = new Chunk(cx, cz);
      chunk.setData(data, computeChunkLight(data));
      world.chunks.set(world.key(cx, cz), chunk);
      world.light.stitch(cx, cz);
      chunk.lit = true;
    }
  }
  world.unsaved.clear();
  return world;
}
const key = (w, x, y, z) => BLOCK_DEFS[w.getBlock(x, y, z)].key;
const count = (w, k, r = 8) => {
  let n = 0;
  for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) for (let y = Y; y < Y + 8; y++) if (key(w, x, y, z) === k) n++;
  return n;
};
/** Générateur déterministe 0..1. */
function seeded(seed = 1) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

test('inflammabilité : le bois, les feuilles, la laine et la paille brûlent ; pas la pierre ni le métal', () => {
  for (const k of ['PLANCHES_CHENE', 'BUCHE_CHENE', 'FEUILLES_CHENE', 'LAINE_BLANCHE', 'BOTTE_FOIN', 'BIBLIOTHEQUE', 'HERBE_HAUTE', 'ESCALIERS_CHENE', 'DYNAMITE']) {
    assert.ok(CATCH[BLOCK[k]] > 0, k);
  }
  for (const k of ['PIERRE', 'BLOC_FER', 'VERRE', 'ROCHE_ARDENTE', 'SABLE', 'EAU', 'LAVE', 'AIR']) assert.equal(CATCH[BLOCK[k]], 0, k);
  // Réalisme : les feuilles et la paille s'embrasent bien plus vite qu'un tronc, qui brûle longtemps.
  assert.ok(CATCH[BLOCK.FEUILLES_CHENE] > CATCH[BLOCK.BUCHE_CHENE] * 4);
  assert.ok(BURN[BLOCK.BUCHE_CHENE] < BURN[BLOCK.PLANCHES_CHENE]);
  assert.ok(BURN[BLOCK.LAINE_BLANCHE] > BURN[BLOCK.PLANCHES_CHENE]);
});

test('feu : posé sur un bloc plein ou accroché à un bloc qui brûle, pas en l’air', () => {
  const w = makeWorld();
  assert.ok(canSurvive(w, BLOCK.FEU, 0, Y, 0));
  assert.ok(!canSurvive(w, BLOCK.FEU, 0, Y + 3, 0));
  w.setBlock(1, Y + 3, 0, BLOCK.PLANCHES_CHENE);
  assert.ok(canSurvive(w, BLOCK.FEU, 0, Y + 3, 0), 'contre un mur de planches');
  assert.ok(neighbourCatch(w, 0, Y + 3, 0) > 0);
});

test('feu : il se programme tout seul, vieillit et s’éteint sur la pierre nue', () => {
  const w = makeWorld();
  w.setBlock(0, Y, 0, BLOCK.FEU);
  assert.ok(w.simulation.pendingCount > 0, 'un tick est programmé dès la pose');
  w.simulation.run(FIRE_TICK * 20);
  assert.equal(key(w, 0, Y, 0), 'air', 'sans combustible, le feu meurt en quelques secondes');
});

test('feu : il brûle sans fin sur la roche ardente', () => {
  const w = makeWorld();
  w.setBlock(0, FLOOR, 0, BLOCK.ROCHE_ARDENTE);
  w.setBlock(0, Y, 0, BLOCK.FEU);
  w.simulation.run(FIRE_TICK * 40);
  assert.equal(key(w, 0, Y, 0), 'feu');
});

test('feu : il se propage à une cabane de bois, la dévore, puis s’éteint', () => {
  const w = makeWorld();
  w.simulation.rng = seeded(977); // tirage fixé : le test ne dépend pas du hasard
  // Mur de planches de 5 × 3 et une rangée de feuilles dessus.
  for (let x = -2; x <= 2; x++) for (let y = 0; y < 3; y++) w.setBlock(x, Y + y, 1, BLOCK.PLANCHES_CHENE);
  for (let x = -2; x <= 2; x++) w.setBlock(x, Y + 3, 1, BLOCK.FEUILLES_CHENE);
  const burnt = [];
  const off = events.on('fire:burn', (e) => burnt.push(e));
  w.setBlock(-2, Y, 0, BLOCK.FEU);
  let maxFires = 0;
  for (let s = 0; s < 300; s++) { w.simulation.run(20); maxFires = Math.max(maxFires, count(w, 'feu')); }
  off();
  assert.ok(maxFires >= 4, `le feu s'étend (${maxFires} feux au plus fort)`);
  assert.ok(burnt.length >= 8, `des blocs sont dévorés (${burnt.length})`);
  assert.ok(count(w, 'planches_chene') + count(w, 'feuilles_chene') < 8, 'la cabane a brûlé');
  assert.equal(count(w, 'feu'), 0, 'plus rien ne brûle à la fin');
});

test('feu : l’eau voisine l’éteint (vapeur)', () => {
  const w = makeWorld();
  w.setBlock(0, Y, 0, BLOCK.FEU);
  w.setBlock(1, FLOOR, 0, BLOCK.AIR);
  w.setBlock(1, Y - 1, 0, BLOCK.EAU);
  const out = [];
  const off = events.on('fire:out', (e) => out.push(e));
  fireTick({ world: w, x: 0, y: Y, z: 0, num: w.getBlock(0, Y, 0), rng: seeded(3) });
  off();
  // L'eau est en dessous à côté : pas voisine directe. On la met contre le feu.
  if (key(w, 0, Y, 0) === 'feu') {
    w.setBlock(1, Y, 0, BLOCK.EAU);
    w.simulation.enabled = false;
    fireTick({ world: w, x: 0, y: Y, z: 0, num: w.getBlock(0, Y, 0), rng: seeded(3) });
  }
  assert.equal(key(w, 0, Y, 0), 'air');
});

test('feu : la dynamite voisine s’allume au lieu de brûler', () => {
  const w = makeWorld();
  w.setBlock(1, Y, 0, BLOCK.DYNAMITE);
  w.setBlock(0, Y, 0, BLOCK.FEU);
  w.simulation.enabled = false;
  let lit = false;
  for (let i = 0; i < 200 && !lit; i++) {
    fireTick({ world: w, x: 0, y: Y, z: 0, num: BLOCK.FEU, rng: seeded(i + 1) });
    if (w.getBlock(0, Y, 0) !== BLOCK.FEU) w.setBlock(0, Y, 0, BLOCK.FEU);
    const d = BLOCK_DEFS[w.getBlock(1, Y, 0)];
    lit = d.key !== 'dynamite' || d.state.lit === true;
  }
  assert.ok(lit);
});

test('lave : sa chaleur embrase un combustible tout proche', () => {
  const w = makeWorld();
  w.setBlock(0, FLOOR, 0, BLOCK.LAVE);
  w.setBlock(1, FLOOR + 1, 0, BLOCK.PLANCHES_CHENE);
  w.simulation.enabled = false;
  let fire = false;
  for (let i = 0; i < 400 && !fire; i++) {
    lavaTick({ world: w, x: 0, y: FLOOR, z: 0, rng: seeded(i + 7) });
    fire = count(w, 'feu', 3) > 0;
  }
  assert.ok(fire, 'un feu est né près de la lave');
});

test('option « Propagation du feu » coupée : la cabane reste debout, le feu s’éteint, la lave n’allume rien', () => {
  setFireSpread(false);
  try {
    const w = makeWorld();
    w.simulation.rng = seeded(977);
    for (let x = -2; x <= 2; x++) for (let y = 0; y < 3; y++) w.setBlock(x, Y + y, 1, BLOCK.PLANCHES_CHENE);
    for (let x = -2; x <= 2; x++) w.setBlock(x, Y + 3, 1, BLOCK.FEUILLES_CHENE);
    const burnt = [];
    const spread = [];
    const offB = events.on('fire:burn', (e) => burnt.push(e));
    const offS = events.on('fire:spread', (e) => spread.push(e));
    w.setBlock(-2, Y, 0, BLOCK.FEU);
    for (let s = 0; s < 300; s++) w.simulation.run(20);
    offB(); offS();
    assert.equal(spread.length, 0, 'le feu ne saute pas');
    assert.equal(burnt.length, 0, 'aucun bloc dévoré');
    assert.equal(count(w, 'planches_chene') + count(w, 'feuilles_chene'), 20, 'la cabane est intacte');
    assert.equal(count(w, 'feu'), 0, 'le feu a fini par s’éteindre');

    const l = makeWorld();
    l.setBlock(0, FLOOR, 0, BLOCK.LAVE);
    l.setBlock(1, FLOOR + 1, 0, BLOCK.PLANCHES_CHENE);
    l.simulation.enabled = false;
    for (let i = 0; i < 400; i++) lavaTick({ world: l, x: 0, y: FLOOR, z: 0, rng: seeded(i + 7) });
    assert.equal(count(l, 'feu', 3), 0, 'la lave n’allume rien');

    // La dynamite, elle, s'allume toujours au contact des flammes.
    const d = makeWorld();
    d.setBlock(1, Y, 0, BLOCK.DYNAMITE);
    d.setBlock(0, Y, 0, BLOCK.FEU);
    d.simulation.enabled = false;
    let lit = false;
    for (let i = 0; i < 200 && !lit; i++) {
      fireTick({ world: d, x: 0, y: Y, z: 0, num: BLOCK.FEU, rng: seeded(i + 1) });
      if (d.getBlock(0, Y, 0) !== BLOCK.FEU) d.setBlock(0, Y, 0, BLOCK.FEU);
      const def = BLOCK_DEFS[d.getBlock(1, Y, 0)];
      lit = def.key !== 'dynamite' || def.state.lit === true;
    }
    assert.ok(lit, 'la dynamite s’allume');
  } finally {
    setFireSpread(true);
  }
});

test('fourneau : posé face au joueur, il s’allume pendant la combustion et s’éteint après', () => {
  const w = makeWorld();
  const [p] = placementFor({ world: w, num: BLOCK.FOURNEAU, x: 0, y: Y, z: 0, yaw: 0 }); // regard vers le nord
  assert.equal(stateOf(p.num).facing, 's', 'la bouche regarde le joueur');
  w.setBlock(0, Y, 0, p.num);
  const be = new BlockEntities();
  const f = be.ensure(0, Y, 0, p.num, { placed: true });
  f.slots[0] = { id: 'minerai_fer', count: 1 };
  f.slots[1] = { id: 'charbon', count: 1 };
  be.tick(0.5, w);
  assert.equal(stateOf(w.getBlock(0, Y, 0)).lit, true);
  assert.equal(BLOCK_DEFS[w.getBlock(0, Y, 0)].light, 13, 'un fourneau allumé éclaire');
  f.burn = 0.01; f.slots[1] = null; f.slots[0] = null;
  be.tick(0.5, w);
  assert.equal(stateOf(w.getBlock(0, Y, 0)).lit, false);
  assert.equal(BLOCK_DEFS[w.getBlock(0, Y, 0)].light, 0);
});

test('maillage : le feu dessine un brasier en volume et des nappes contre le bois ; la lave porte le sens du courant', () => {
  const padded = new Uint16Array(PAD * PAD * H);
  padded[paddedIndex(5, 10, 5)] = BLOCK.PIERRE;
  padded[paddedIndex(5, 11, 5)] = BLOCK.FEU;
  const floorOnly = buildChunkMesh(padded, 0, 0).solid.idx.length;
  padded[paddedIndex(6, 11, 5)] = BLOCK.PLANCHES_CHENE;
  const withWall = buildChunkMesh(padded, 0, 0).solid.idx.length;
  assert.ok(floorOnly >= 6 * 12, 'au moins 6 plans doubles');
  assert.ok(withWall > floorOnly + 12, 'une nappe de flammes de plus contre les planches');
  // Lave qui coule vers +X : variante de direction non nulle.
  const lava = new Uint16Array(PAD * PAD * H);
  for (let x = 0; x < 8; x++) lava[paddedIndex(x, 10, 3)] = BLOCK.PIERRE;
  lava[paddedIndex(2, 11, 3)] = BLOCK.LAVE;
  lava[paddedIndex(3, 11, 3)] = withState(BLOCK.LAVE, { level: 2 });
  lava[paddedIndex(4, 11, 3)] = withState(BLOCK.LAVE, { level: 4 });
  const info = buildChunkMesh(lava, 0, 0).solid.info;
  let flowing = 0;
  for (let i = 0; i < info.length; i += 3) if (Math.floor(info[i] / 64) > 0 && BLOCK_DEFS[BLOCK.LAVE].patternId === info[i] % 64) flowing++;
  assert.ok(flowing > 0);
});

test('alentours : les feux, les surfaces de lave et les fourneaux allumés sont repérés', () => {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  blocks.set(k(1, 0, 1), BLOCK.FEU);
  blocks.set(k(-2, 0, 0), BLOCK.LAVE);
  blocks.set(k(0, 0, -2), withState(BLOCK.HAUT_FOURNEAU, { lit: true, facing: 'e' }));
  const world = { getBlock: (x, y, z) => blocks.get(k(x, y, z)) ?? 0, getSkyLight: () => 15 };
  const around = new Surroundings(world, BLOCK_DEFS, { radius: 3, halfHeight: 1, perFrame: 10000 });
  around.scan({ x: 0.5, y: 0.5, z: 0.5 });
  assert.equal(around.fireCount, 1);
  assert.ok(around.fire.distance < 2);
  assert.equal(around.furnaceCount, 1);
  assert.equal(around.furnaces[3], 1, 'haut fourneau');
  assert.equal(around.furnaces[4], 1, 'bouche vers l’est');
  assert.ok(buildKindTable(BLOCK_DEFS)[BLOCK.FEU] > 0);
});
