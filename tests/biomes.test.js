// Tests des biomes, de la végétation et des structures (cahier des charges §3). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { TerrainGenerator, BIOMES } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, MIN_Y, SEA_LEVEL, blockIndex } from '../src/world/constants.js';
import { BLOCK, BLOCK_DEFS, stateOf, withState } from '../src/world/blocks.js';
import { treeAt } from '../src/world/features/treePlacement.js';
import { TREES, LOGS, LEAVES } from '../src/world/features/trees.js';
import { STRUCTURE_CHESTS, LOOT_TABLES } from '../src/world/structures/index.js';
import { randomTick } from '../src/world/behaviors.js';
import '../src/gameplay/saplings.js';

const SIZE = S * S * CHUNK_HEIGHT;
const hash = (d) => createHash('sha256').update(d).digest('hex');
function gen(gn, cx, cz) {
  const d = new Uint16Array(SIZE);
  gn.fillChunk(cx, cz, d);
  return d;
}
const gens = new Map();
const generator = (seed) => {
  if (!gens.has(seed)) gens.set(seed, new TerrainGenerator(seed));
  return gens.get(seed);
};

test('25 biomes, tous présents dans un grand échantillon', () => {
  assert.equal(BIOMES.length, 25);
  const g = generator(1337);
  const found = new Set();
  for (let x = -6000; x <= 6000; x += 40) {
    for (let z = -6000; z <= 6000; z += 40) {
      const o = g.sample(x, z);
      found.add(BIOMES[o.b]);
      if (o.cave) found.add(g.getBiome3D(x, -20, z));
    }
  }
  const missing = BIOMES.filter((b) => !found.has(b));
  assert.deepEqual(missing, [], `biomes absents : ${missing.join(', ')}`);
});

test('getBiome cohérent avec la hauteur, getBiome3D donne les biomes de grotte en profondeur', () => {
  const g = generator(1337);
  let caves = 0;
  for (let i = 0; i < 400; i++) {
    const x = (i * 7919) % 5000 - 2500, z = (i * 104729) % 5000 - 2500;
    const h = g.getHeight(x, z);
    const b = g.getBiome(x, z);
    assert.ok(BIOMES.includes(b));
    assert.equal(g.getBiome(x, z, h), b);
    assert.equal(g.getBiome3D(x, h + 5, z), b, 'au-dessus du sol : biome de surface');
    const deep = g.getBiome3D(x, -30, z);
    if (deep !== b) { caves++; assert.ok(deep === 'grottes_luxuriantes' || deep === 'grottes_concretions'); }
  }
  assert.ok(caves > 10, `trop peu de biomes de grotte (${caves})`);
});

test('rivières présentes : longues, en eau, sous le niveau de la mer', () => {
  const g = generator(1337);
  let river = 0, wet = 0;
  for (let x = -3000; x <= 3000; x += 12) {
    for (let z = -3000; z <= 3000; z += 12) {
      const o = g.sample(x, z);
      if (o.b !== 4) continue; // riviere
      river++;
      if (o.h < SEA_LEVEL) wet++;
    }
  }
  assert.equal(BIOMES[4], 'riviere');
  assert.ok(river > 1500, `trop peu de rivière (${river} points)`);
  assert.ok(wet / river > 0.95, 'le lit des rivières est sous l\'eau');
});

test('déterminisme aux frontières : arbre à cheval identique quel que soit l\'ordre', () => {
  const seed = 2024;
  const g = generator(seed);
  // Cherche un grand arbre dont le houppier déborde de son chunk.
  let found = null;
  for (let gx = 0; gx < 600 && !found; gx++) {
    for (let gz = 0; gz < 40 && !found; gz++) {
      const t = treeAt(g, gx, gz);
      if (!t || TREES[t.kind].radius < 3) continue;
      const lx = ((t.x % S) + S) % S;
      if (lx === 0 || lx === S - 1) found = t;
    }
  }
  assert.ok(found, 'aucun arbre à cheval trouvé');
  const ca = Math.floor(found.x / S), cz = Math.floor(found.z / S);
  const lxA = ((found.x % S) + S) % S;
  const cb = lxA === 0 ? ca - 1 : ca + 1;
  // Ordre A puis B, avec un générateur neuf ; ordre B puis A avec un autre.
  const g1 = new TerrainGenerator(seed), g2 = new TerrainGenerator(seed);
  const a1 = gen(g1, ca, cz), b1 = gen(g1, cb, cz);
  const b2 = gen(g2, cb, cz), a2 = gen(g2, ca, cz);
  assert.equal(hash(a1), hash(a2));
  assert.equal(hash(b1), hash(b2));
  // L'arbre touche bien les deux chunks : des bois/feuilles de part et d'autre de la frontière.
  const woody = (d) => { let n = 0; for (const v of d) if (LOGS.has(v) || LEAVES.has(v)) n++; return n; };
  assert.ok(woody(a1) > 0 && woody(b1) > 0);
  const lxB = lxA === 0 ? S - 1 : 0;
  let crossing = 0;
  for (let y = found.y; y < found.y + TREES[found.kind].height; y++) {
    for (let dz = -3; dz <= 3; dz++) {
      const lz = found.z - cz * S + dz;
      if (lz < 0 || lz >= S) continue;
      const v = b1[blockIndex(lxB, y, lz)];
      if (LOGS.has(v) || LEAVES.has(v)) crossing++;
    }
  }
  assert.ok(crossing > 0, `${found.kind} en ${found.x},${found.z} : rien dans le chunk voisin`);
});

test('aucun arbre ni végétation haute sur la neige ; neige épaisse de 3 blocs', () => {
  const g = generator(7);
  // Chunks de biomes enneigés repérés par échantillonnage.
  const chunks = [];
  for (let cx = -60; cx < 60 && chunks.length < 24; cx += 3) {
    for (let cz = -60; cz < 60 && chunks.length < 24; cz += 3) {
      const b = g.getBiome(cx * S + 8, cz * S + 8);
      if (b === 'plaines_enneigees' || b === 'taiga_enneigee' || b === 'pics_enneiges') chunks.push([cx, cz]);
    }
  }
  assert.ok(chunks.length >= 10, `trop peu de chunks enneigés (${chunks.length})`);
  const TALL = new Set([BLOCK.HERBE_HAUTE, BLOCK.GRANDE_HERBE, BLOCK.FOUGERE, BLOCK.TOURNESOL, BLOCK.LILAS,
    BLOCK.ROSIER, BLOCK.PIVOINE, BLOCK.CANNE_A_SUCRE, BLOCK.CACTUS]);
  let snowCols = 0;
  for (const [cx, cz] of chunks) {
    const d = gen(g, cx, cz);
    for (let i = 1; i < d.length; i++) {
      if (d[i - 1] !== BLOCK.BLOC_NEIGE || i % CHUNK_HEIGHT === 0) continue;
      const v = d[i];
      assert.ok(!LOGS.has(v), `bûche posée sur la neige (chunk ${cx},${cz})`);
      assert.ok(!TALL.has(BLOCK_DEFS[v].base?.first ?? v) && !TALL.has(v), `${BLOCK_DEFS[v].key} sur la neige`);
    }
    for (let x = 0; x < S; x++) {
      for (let z = 0; z < S; z++) {
        const h = g.getHeight(cx * S + x, cz * S + z);
        if (d[blockIndex(x, h, z)] !== BLOCK.BLOC_NEIGE) continue;
        snowCols++;
        for (let k = 1; k <= 3; k++) {
          const v = d[blockIndex(x, h - k, z)];
          if (v !== 0) assert.equal(v, BLOCK.BLOC_NEIGE, `neige trop mince en ${cx * S + x},${cz * S + z}`);
        }
      }
    }
  }
  assert.ok(snowCols > 500);
});

test('chaque essence a sa forme, et les arbres apparaissent dans leurs biomes', () => {
  const g = generator(1337);
  const kinds = new Set();
  for (let gx = -400; gx < 400; gx += 1) {
    for (let gz = -400; gz < 400; gz += 7) {
      const t = treeAt(g, gx, gz);
      if (t) kinds.add(t.kind);
    }
  }
  for (const k of ['chene', 'chene_grand', 'bouleau', 'epicea', 'acajou', 'acajou_geant', 'acacia', 'chene_noir', 'cerisier', 'chene_marais']) {
    assert.ok(kinds.has(k), `aucun arbre « ${k} » trouvé`);
  }
});

test('un village trouvable pour la seed 1337, avec rues, maisons, champs et puits', () => {
  const g = generator(1337);
  const villages = g.structures.find('village', -3000, -3000, 3000, 3000);
  assert.ok(villages.length >= 10, `${villages.length} villages`);
  const styles = new Set(villages.map((v) => v.style));
  assert.ok(styles.size >= 3, `styles : ${[...styles]}`);
  const v = villages[0];
  const counts = new Map();
  for (let cx = Math.floor(v.x0 / S); cx <= Math.floor(v.x1 / S); cx++) {
    for (let cz = Math.floor(v.z0 / S); cz <= Math.floor(v.z1 / S); cz++) {
      for (const n of gen(g, cx, cz)) {
        const k = BLOCK_DEFS[n].key;
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }
  }
  const c = (k) => counts.get(k) ?? 0;
  const doors = [...counts.keys()].filter((k) => k.startsWith('porte_')).reduce((s, k) => s + c(k), 0);
  const roof = [...counts.keys()].filter((k) => k.startsWith('escaliers_')).reduce((s, k) => s + c(k), 0);
  assert.ok(c('chemin_terre') > 80, `chemins : ${c('chemin_terre')}`);
  assert.ok(doors >= 4, `portes : ${doors}`);
  assert.ok(c('vitre') >= 4, `vitres : ${c('vitre')}`);
  assert.ok(roof >= 20 || v.style === 'desert', `toits : ${roof}`);
  assert.ok(c('lanterne') >= 2, `lanternes : ${c('lanterne')}`);
  assert.ok(c('eau') > 0);
});

test('mines et donjons : galeries étayées, pierre moussue, coffres listés', () => {
  const g = generator(1337);
  const dj = g.structures.find('donjon', -400, -400, 400, 400)[0];
  assert.ok(dj, 'aucun donjon');
  const d = gen(g, Math.floor(dj.cx / S), Math.floor(dj.cz / S));
  let moss = 0;
  for (const n of d) if (n === BLOCK.PIERRE_MOUSSUE_TAILLEE) moss++;
  assert.ok(moss > 20);
  const chunkChests = g.structures.chestsInChunk(Math.floor(dj.cx / S), Math.floor(dj.cz / S));
  for (const ch of chunkChests) {
    assert.equal(d[blockIndex(ch.x - Math.floor(dj.cx / S) * S, ch.y, ch.z - Math.floor(dj.cz / S) * S)], BLOCK.COFFRE);
    assert.ok(LOOT_TABLES[ch.loot]);
  }
  assert.ok(STRUCTURE_CHESTS.some((c) => c.structure === 'donjon'));

  const mine = g.structures.find('mine', -400, -400, 400, 400)[0];
  assert.ok(mine, 'aucune mine');
  const m = gen(g, Math.floor(mine.cx / S), Math.floor(mine.cz / S));
  let fences = 0, air = 0;
  for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) {
    for (let y = mine.cy; y <= mine.cy + 2; y++) {
      const v = m[blockIndex(x, y, z)];
      if (v === BLOCK.BARRIERE_CHENE) fences++;
      if (v === 0) air++;
    }
  }
  assert.ok(air > 40, 'salle centrale de la mine creusée');
  assert.ok(fences > 0, 'étais de la mine');
});

test('structures à cheval : même résultat quel que soit l\'ordre de génération', () => {
  const seed = 1337;
  const v = generator(seed).structures.find('village', -3000, -3000, 3000, 3000)[0];
  const cx = Math.floor(v.cx / S), cz = Math.floor(v.cz / S);
  const list = [];
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) list.push([cx + dx, cz + dz]);
  const g1 = new TerrainGenerator(seed), g2 = new TerrainGenerator(seed);
  const h1 = new Map(list.map(([x, z]) => [`${x},${z}`, hash(gen(g1, x, z))]));
  for (const [x, z] of [...list].reverse()) assert.equal(hash(gen(g2, x, z)), h1.get(`${x},${z}`));
});

test('badlands en strates de terre cuite, minerais du cahier présents', () => {
  const g = generator(1337);
  const counts = new Map();
  let bad = null, mountain = null;
  for (let x = -3000; x < 3000 && !(bad && mountain); x += 64) {
    for (let z = -3000; z < 3000 && !(bad && mountain); z += 64) {
      const b = g.getBiome(x, z);
      if (b === 'badlands' && !bad) bad = [x, z];
      if (b === 'montagnes' && !mountain) mountain = [x, z];
    }
  }
  assert.ok(bad && mountain);
  for (const [x, z] of [bad, mountain]) {
    for (let k = 0; k < 4; k++) {
      for (const n of gen(g, Math.floor(x / S) + k, Math.floor(z / S))) counts.set(n, (counts.get(n) ?? 0) + 1);
    }
  }
  assert.ok((counts.get(BLOCK.TERRE_CUITE) ?? 0) > 500, 'terre cuite');
  for (const k of ['MINERAI_CUIVRE', 'MINERAI_LAPIS', 'MINERAI_EMERAUDE', 'MINERAI_CHARBON', 'MINERAI_FER']) {
    const n = (counts.get(BLOCK[k]) ?? 0) + (counts.get(BLOCK[`${k}_ARDOISOMBRE`]) ?? 0);
    assert.ok(n > 0, `${k} absent`);
  }
  const volt = (counts.get(BLOCK.MINERAI_VOLTITE) ?? 0) + (counts.get(BLOCK.MINERAI_VOLTITE_ARDOISOMBRE) ?? 0);
  assert.ok(volt > 0, 'voltite absente');
});

test('pousses : stade 0 → 1 → arbre (fil principal, world.getBlock/setBlock)', () => {
  const blocks = new Map();
  const world = {
    getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? (y <= 64 ? BLOCK.BLOC_HERBE : 0),
    setBlock: (x, y, z, n) => blocks.set(`${x},${y},${z}`, n),
  };
  const rng = () => 0;   // fait toujours avancer
  world.setBlock(0, 65, 0, BLOCK.POUSSE_BOULEAU);
  randomTick({ world, x: 0, y: 65, z: 0, num: world.getBlock(0, 65, 0), rng });
  assert.equal(stateOf(world.getBlock(0, 65, 0)).stage, 1);
  randomTick({ world, x: 0, y: 65, z: 0, num: world.getBlock(0, 65, 0), rng });
  assert.equal(world.getBlock(0, 65, 0), BLOCK.BUCHE_BOULEAU);
  assert.equal(world.getBlock(0, 64, 0), BLOCK.TERRE);

  // Chêne noir : uniquement en carré 2×2.
  const lone = withState(BLOCK.POUSSE_CHENE_NOIR, { stage: 1 });
  world.setBlock(10, 65, 10, lone);
  randomTick({ world, x: 10, y: 65, z: 10, num: lone, rng });
  assert.equal(world.getBlock(10, 65, 10), lone);
  for (const [dx, dz] of [[1, 0], [0, 1], [1, 1]]) world.setBlock(10 + dx, 65, 10 + dz, lone);
  randomTick({ world, x: 11, y: 65, z: 11, num: lone, rng });
  for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) assert.equal(world.getBlock(10 + dx, 65, 10 + dz), BLOCK.BUCHE_CHENE_NOIR);
});
