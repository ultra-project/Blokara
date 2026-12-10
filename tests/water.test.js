// Tests de l'eau du monde : gorges, cascades des falaises, lacs souterrains, chutes dans les grottes,
// marques du mailleur pour l'animation, embruns et grondement des cascades. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, MIN_Y, blockIndex } from '../src/world/constants.js';
import { BLOCK } from '../src/world/blocks.js';
import { WATER_FALLING, LAVA_FALLING, aquiferAt } from '../src/world/features/water.js';
import { buildChunkMesh, PAD, paddedIndex, WATER_FALL_FLAG, WATER_FOAM_FLAG } from '../src/world/mesher.js';
import { WaterfallFX } from '../src/render/waterfalls.js';
import { waterfallLevel } from '../src/audio/ambience.js';

const SIZE = S * S * CHUNK_HEIGHT;
const g = new TerrainGenerator(1234);
const cache = new Map();
function chunk(cx, cz) {
  const k = `${cx},${cz}`;
  if (!cache.has(k)) {
    const d = new Uint16Array(SIZE);
    g.fillChunk(cx, cz, d);
    cache.set(k, d);
  }
  return cache.get(k);
}
const blockAt = (x, y, z) => {
  const cx = Math.floor(x / S), cz = Math.floor(z / S);
  return chunk(cx, cz)[blockIndex(x - cx * S, y, z - cz * S)];
};

test('gorges : entailles profondes aux parois presque verticales', () => {
  const o = {};
  let found = 0, deep = 0;
  for (let x = -600; x < 600 && found < 40; x += 5) {
    for (let z = -600; z < 600 && found < 40; z += 5) {
      g.sample(x, z, o);
      if (o.gorge < 0.95) continue;
      found++;
      let rim = 0;
      for (let a = 0; a < 12; a++) rim = Math.max(rim, g.getHeight(Math.round(x + Math.cos(a) * 10), Math.round(z + Math.sin(a) * 10)));
      if (rim - o.h >= 12) deep++;
    }
  }
  assert.ok(found >= 20, `trop peu de gorges (${found})`);
  assert.ok(deep >= found / 3, `gorges trop peu profondes (${deep} / ${found})`);
});

test('cascades des falaises : une source dans la paroi, une colonne qui tombe, identiques d\'un chunk à l\'autre', () => {
  let falls = 0, tall = 0;
  for (let cx = -10; cx < 10; cx++) {
    for (let cz = -10; cz < 10; cz++) {
      const d = chunk(cx, cz);
      for (let lx = 0; lx < S; lx++) {
        for (let lz = 0; lz < S; lz++) {
          const x = cx * S + lx, z = cz * S + lz;
          const h = g.getHeight(x, z);
          // Sommet d'une chute de surface : une colonne qui tombe sans rien qui tombe au-dessus.
          for (let y = h + 1; y < h + 60; y++) {
            if (d[blockIndex(lx, y, lz)] !== WATER_FALLING || d[blockIndex(lx, y + 1, lz)] === WATER_FALLING) continue;
            falls++;
            let k = 0;
            while (d[blockIndex(lx, y - k, lz)] === WATER_FALLING) k++;
            if (k >= 12) tall++;
            // La source est dans une colonne voisine, éventuellement dans le chunk d'à côté.
            const src = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => blockAt(x + dx, y, z + dz) === BLOCK.EAU);
            assert.ok(src, `chute sans source en ${x},${y},${z}`);
          }
        }
      }
    }
  }
  assert.ok(falls >= 10, `trop peu de cascades (${falls})`);
  assert.ok(tall >= 2, `aucune grande cascade (${tall})`);
});

test('lacs souterrains : l\'eau ne touche jamais l\'air à sa hauteur, et des chutes d\'eau et de lave', () => {
  let lake = 0, caveFalls = 0, lavaFalls = 0;
  for (let cx = -5; cx < 5; cx++) {
    for (let cz = -5; cz < 5; cz++) {
      const d = chunk(cx, cz);
      for (let lx = 1; lx < S - 1; lx++) {
        for (let lz = 1; lz < S - 1; lz++) {
          const h = g.getHeight(cx * S + lx, cz * S + lz);
          for (let y = -53; y < Math.min(h - 12, 30); y++) {
            const i = blockIndex(lx, y, lz);
            if (d[i] === WATER_FALLING && d[i - 1] !== WATER_FALLING) caveFalls++;
            if (d[i] === LAVA_FALLING && d[i - 1] !== LAVA_FALLING) lavaFalls++;
            // (Les sources au plafond des chutes, elles, sont bordées d'air.)
            if (d[i] !== BLOCK.EAU || d[i - 1] === WATER_FALLING) continue;
            lake++;
            for (const j of [i + S * CHUNK_HEIGHT, i - S * CHUNK_HEIGHT, i + CHUNK_HEIGHT, i - CHUNK_HEIGHT]) {
              assert.notEqual(d[j], 0, `eau souterraine au bord de l'air en ${cx * S + lx},${y},${cz * S + lz}`);
            }
          }
        }
      }
    }
  }
  assert.ok(lake > 5000, `trop peu d'eau souterraine (${lake})`);
  assert.ok(caveFalls >= 10, `trop peu de chutes dans les grottes (${caveFalls})`);
  assert.ok(lavaFalls >= 1, 'aucune chute de lave');
});

test('nappes : paroi entre deux cellules de niveaux différents', () => {
  const a = {}, b = {};
  let borders = 0;
  for (let x = -400; x < 400; x++) {
    aquiferAt(g, x, 37, a);
    aquiferAt(g, x + 1, 37, b);
    if (a.level !== b.level) {
      borders++;
      // Au moins l'une des deux colonnes porte la paroi, jusqu'au plus haut des deux niveaux.
      assert.ok(Math.max(a.barrier, b.barrier) >= Math.max(a.level, b.level), `pas de paroi en x = ${x}`);
    }
  }
  assert.ok(borders > 5);
});

test('génération inchangée quel que soit l\'ordre des chunks', () => {
  const g2 = new TerrainGenerator(1234);
  const order = [[3, 1], [-2, 4], [0, 0], [3, 2]];
  for (const [cx, cz] of order.reverse()) {
    const d = new Uint16Array(SIZE);
    g2.fillChunk(cx, cz, d);
    assert.deepEqual(d, chunk(cx, cz), `chunk ${cx},${cz}`);
  }
});

test('mailleur : faces qui ruissellent, écume au pied, pied de chute noté', () => {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  for (let x = -1; x <= S; x++) for (let z = -1; z <= S; z++) {
    for (let y = MIN_Y; y < 60; y++) padded[paddedIndex(x, y, z)] = BLOCK.PIERRE;
    padded[paddedIndex(x, 60, z)] = BLOCK.EAU; // un bassin
  }
  for (let y = 61; y <= 70; y++) padded[paddedIndex(8, y, 8)] = WATER_FALLING;
  const mesh = buildChunkMesh(padded, 0, 0, null);
  assert.deepEqual(Array.from(mesh.falls), [8.5, 61, 8.5, 10]);
  const types = new Set();
  for (let i = 1; i < mesh.water.info.length; i += 3) types.add(mesh.water.info[i]);
  assert.ok([...types].some((t) => t >= WATER_FALL_FLAG && t < WATER_FOAM_FLAG), 'faces de chute non marquées');
  assert.ok([...types].some((t) => t >= WATER_FOAM_FLAG), 'écume non marquée');
});

test('embruns : particules au pied des chutes proches, dans la limite du budget', () => {
  const spawned = [];
  const particles = {
    enabled: true,
    lightAt: () => 1,
    pool: { spawn: (...a) => { spawned.push(a); return spawned.length - 1; } },
    spark: () => spawned.push('spark'),
    smoke: () => spawned.push('smoke'),
  };
  const chunks = new Map([['0,0', { cx: 0, cz: 0, falls: new Float32Array([8.5, 61, 8.5, 20, 3.5, -10, 3.5, -6]) }],
    ['9,9', { cx: 9, cz: 9, falls: new Float32Array([150.5, 70, 150.5, 12]) }]]);
  const around = {};
  const fx = new WaterfallFX({ world: { chunks }, particles, around });
  for (let i = 0; i < 30; i++) fx.update(1 / 30, { x: 10, y: 64, z: 10 });
  assert.equal(fx.list.length, 2, 'la chute lointaine est ignorée');
  assert.ok(spawned.length > 20, `trop peu de particules (${spawned.length})`);
  assert.ok(spawned.length < 420, 'budget dépassé');
  assert.ok(spawned.includes('spark') || spawned.includes('smoke'), 'rien au pied de la chute de lave');
  assert.ok(around.fall.distance < 6 && around.fall.height === 20);
  // Grondement : fort tout près, nul au loin.
  assert.ok(waterfallLevel(around.fall) > 0.2);
  assert.equal(waterfallLevel({ distance: 60, height: 20 }), 0);
});

test('eau : l\'ondulation ne dépend que de la position (pas de fente entre faces voisines)', async () => {
  const { createWaterMaterial } = await import('../src/render/WaterMaterial.js');
  const line = createWaterMaterial().vertexShader.split('\n').find((l) => /float h =/.test(l));
  assert.ok(line, 'déplacement de la surface introuvable');
  // Ni l'écume, ni la chute, ni l'orientation de la face : deux faces qui partagent un coin bougent ensemble.
  for (const word of ['vFoam', 'vFall', 'normal', 'blockInfo']) assert.ok(!line.includes(word), `${word} dans « ${line.trim()} »`);
});
