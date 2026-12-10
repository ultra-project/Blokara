// Lumière du ciel et des blocs (cahier des charges §2.3, §2.6) : calcul par chunk, raccord entre
// chunks, mise à jour incrémentale (ajout et retrait), maillage de la torche. Sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y, blockIndex } from '../src/world/constants.js';
import { BLOCK } from '../src/world/blocks.js';
import { computeChunkLight, LightEngine } from '../src/world/light.js';
import { buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';

const SIZE = S * S * H;
const TOP = 40; // dessus de la roche des mondes de test

/** Mini-monde : mêmes règles que World (données + lumière par chunk), sans Three.js ni workers. */
class MiniWorld {
  constructor() {
    this.chunks = new Map();
    this.light = new LightEngine((cx, cz) => this.chunks.get(`${cx},${cz}`));
  }

  /** Ajoute un chunk rempli par `fill(data, cx, cz)`, calcule sa lumière et la raccorde aux voisins. */
  add(cx, cz, fill) {
    const data = new Uint16Array(SIZE);
    fill(data, cx, cz);
    const chunk = { cx, cz, data, light: computeChunkLight(data), lightEdges: 0 };
    this.chunks.set(`${cx},${cz}`, chunk);
    this.light.stitch(cx, cz);
    return chunk;
  }

  getBlock(x, y, z) {
    const c = this.chunks.get(`${x >> 4},${z >> 4}`);
    return c.data[blockIndex(x & 15, y, z & 15)];
  }

  setBlock(x, y, z, id) {
    const c = this.chunks.get(`${x >> 4},${z >> 4}`);
    c.data[blockIndex(x & 15, y, z & 15)] = id;
    this.light.onBlockChanged(x, y, z, id);
  }

  sky(x, y, z) { return this.light.getSkyLight(x, y, z); }
  block(x, y, z) { return this.light.getBlockLight(x, y, z); }
}

/** Roche pleine de Y = -64 à TOP, air au-dessus. */
function stone(data) {
  for (let col = 0; col < S * S; col++) data.fill(BLOCK.PIERRE, col * H, col * H + (TOP - MIN_Y) + 1);
}

/** Monde de roche de `n` chunks alignés en X, avec un tunnel fermé le long de X à (y, z). */
function tunnelWorld(n, x0, x1, y = 10, z = 8) {
  const w = new MiniWorld();
  for (let cx = 0; cx < n; cx++) {
    w.add(cx, 0, (data) => {
      stone(data);
      for (let x = Math.max(x0, cx * S); x <= Math.min(x1, cx * S + S - 1); x++) data[blockIndex(x - cx * S, y, z)] = BLOCK.AIR;
    });
  }
  return w;
}

test('ciel ouvert = 15, roche = 0, au-dessus du monde = 15', () => {
  const w = new MiniWorld();
  w.add(0, 0, stone);
  assert.equal(w.sky(5, TOP + 1, 5), 15);
  assert.equal(w.sky(5, MAX_Y, 5), 15);
  assert.equal(w.sky(5, MAX_Y + 10, 5), 15);
  assert.equal(w.sky(5, TOP, 5), 0);
  assert.equal(w.sky(5, MIN_Y - 1, 5), 0);
  assert.equal(w.block(5, TOP + 1, 5), 0);
  // Chunk non chargé : 15 de ciel (documenté), 0 de bloc.
  assert.equal(w.sky(1000, 0, 1000), 15);
  assert.equal(w.block(1000, 0, 1000), 0);
});

test('terrain généré : 15 au-dessus de la surface', () => {
  const data = new Uint16Array(SIZE);
  new TerrainGenerator(7).fillChunk(0, 0, data);
  const light = computeChunkLight(data);
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      let y = MAX_Y;
      while (data[blockIndex(lx, y, lz)] === BLOCK.AIR) y--;
      assert.equal(light[blockIndex(lx, y + 1, lz)] >> 4, 15);
    }
  }
});

test('torche dans une grotte fermée : 14 à la source, 13 à un bloc, 0 au-delà de 14 blocs', () => {
  const w = tunnelWorld(2, 2, 30);
  for (let x = 2; x <= 30; x++) {
    assert.equal(w.sky(x, 10, 8), 0, 'cavité fermée : pas de ciel');
    assert.equal(w.block(x, 10, 8), 0);
  }
  w.setBlock(4, 10, 8, BLOCK.TORCHE);
  assert.equal(w.block(4, 10, 8), 14);
  assert.equal(w.block(5, 10, 8), 13);
  assert.equal(w.block(3, 10, 8), 13);
  assert.equal(w.block(17, 10, 8), 1);
  assert.equal(w.block(18, 10, 8), 0, '14 blocs plus loin : plus rien');
  assert.equal(w.block(19, 10, 8), 0);
  assert.equal(w.block(4, 11, 8), 0, 'la roche ne contient pas de lumière');
  assert.equal(w.sky(4, 10, 8), 0);
});

test('retrait d\'une torche : retour à 0', () => {
  const w = tunnelWorld(2, 2, 30);
  w.setBlock(4, 10, 8, BLOCK.TORCHE);
  w.setBlock(4, 10, 8, BLOCK.AIR);
  for (let x = 2; x <= 30; x++) assert.equal(w.block(x, 10, 8), 0);
});

test('deux torches : retirer l\'une laisse la lumière de l\'autre', () => {
  const w = tunnelWorld(2, 2, 30);
  w.setBlock(4, 10, 8, BLOCK.TORCHE);
  w.setBlock(10, 10, 8, BLOCK.TORCHE);
  assert.equal(w.block(7, 10, 8), 11);
  w.setBlock(4, 10, 8, BLOCK.AIR);
  assert.equal(w.block(10, 10, 8), 14);
  assert.equal(w.block(4, 10, 8), 8);
  assert.equal(w.block(2, 10, 8), 6);
});

test('propagation à travers une frontière de chunk (pose, puis retrait)', () => {
  const w = tunnelWorld(2, 2, 30);
  w.light.dirty.clear();
  w.setBlock(14, 10, 8, BLOCK.TORCHE); // chunk 0, à deux blocs du bord
  assert.equal(w.block(15, 10, 8), 13);
  assert.equal(w.block(16, 10, 8), 12, 'premier bloc du chunk voisin');
  assert.equal(w.block(27, 10, 8), 1);
  assert.equal(w.block(28, 10, 8), 0);
  assert.equal(w.light.dirty.size, 2, 'les deux chunks sont à remailler');
  w.setBlock(14, 10, 8, BLOCK.AIR);
  for (let x = 2; x <= 30; x++) assert.equal(w.block(x, 10, 8), 0);
});

test('raccord au chargement : une torche déjà présente éclaire le chunk voisin', () => {
  const w = new MiniWorld();
  const fill = (data, cx) => {
    stone(data);
    for (let lx = 0; lx < S; lx++) data[blockIndex(lx, 10, 8)] = BLOCK.AIR;
    if (cx === 0) data[blockIndex(15, 10, 8)] = BLOCK.TORCHE;
  };
  w.add(1, 0, fill); // le voisin arrive en premier
  assert.equal(w.block(16, 10, 8), 0);
  w.add(0, 0, fill);
  assert.equal(w.block(15, 10, 8), 14);
  assert.equal(w.block(16, 10, 8), 13);
  assert.equal(w.block(28, 10, 8), 1);
  // Et le ciel passe aussi les frontières : un puits dans le chunk 0 éclaire le tunnel du chunk 1.
  for (let y = 11; y <= TOP; y++) w.setBlock(15, y, 8, BLOCK.AIR);
  assert.equal(w.sky(15, 10, 8), 15);
  assert.equal(w.sky(16, 10, 8), 14);
});

test('casser le plafond éclaire la grotte, reboucher le trou l\'assombrit', () => {
  const w = tunnelWorld(1, 2, 12, TOP - 1);
  assert.equal(w.sky(6, TOP - 1, 8), 0);
  w.setBlock(6, TOP, 8, BLOCK.AIR);
  assert.equal(w.sky(6, TOP - 1, 8), 15, 'le ciel descend sans perte');
  assert.equal(w.sky(7, TOP - 1, 8), 14);
  assert.equal(w.sky(12, TOP - 1, 8), 9);
  w.setBlock(6, TOP, 8, BLOCK.PIERRE);
  for (let x = 2; x <= 12; x++) assert.equal(w.sky(x, TOP - 1, 8), 0);
});

test('feuilles et eau atténuent le ciel en descendant', () => {
  const w = new MiniWorld();
  w.add(0, 0, (data) => {
    stone(data);
    for (let lx = 0; lx < S; lx++) for (let lz = 0; lz < S; lz++) {
      data[blockIndex(lx, TOP + 5, lz)] = BLOCK.FEUILLES_CHENE; // toit de feuilles
      if (lx < 8) for (let y = TOP - 3; y <= TOP; y++) data[blockIndex(lx, y, lz)] = BLOCK.EAU;
    }
  });
  assert.equal(w.sky(12, TOP + 6, 12), 15);
  assert.equal(w.sky(12, TOP + 5, 12), 14, 'dans les feuilles');
  assert.equal(w.sky(12, TOP + 1, 12), 10, 'sous un toit continu, -1 par bloc');
  assert.equal(w.sky(2, TOP, 2), 9, 'première couche d\'eau');
  assert.equal(w.sky(2, TOP - 3, 2), 6);
});

test('la lave émet 15 et un bloc opaque coupe la lumière', () => {
  const w = tunnelWorld(1, 2, 12);
  w.setBlock(2, 10, 8, BLOCK.LAVE);
  assert.equal(w.block(2, 10, 8), 15);
  assert.equal(w.block(3, 10, 8), 14);
  w.setBlock(5, 10, 8, BLOCK.PIERRE);
  assert.equal(w.block(4, 10, 8), 13);
  assert.equal(w.block(5, 10, 8), 0);
  assert.equal(w.block(6, 10, 8), 0, 'derrière le mur');
  w.setBlock(5, 10, 8, BLOCK.AIR);
  assert.equal(w.block(6, 10, 8), 11);
});

test('mise à jour incrémentale = recalcul complet (terrain réel, modifications aléatoires)', () => {
  const gen = new TerrainGenerator(7);
  const w = new MiniWorld();
  for (let cx = 0; cx < 3; cx++) for (let cz = 0; cz < 3; cz++) w.add(cx, cz, (d) => gen.fillChunk(cx, cz, d));
  // Générateur pseudo-aléatoire fixe.
  let seed = 12345;
  const rnd = (n) => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) % n;
  const ids = [BLOCK.AIR, BLOCK.AIR, BLOCK.PIERRE, BLOCK.TORCHE, BLOCK.FEUILLES_CHENE, BLOCK.EAU, BLOCK.LAVE];
  const surface = (x, z) => {
    let y = MAX_Y;
    while (w.getBlock(x, y, z) === BLOCK.AIR) y--;
    return y;
  };
  for (let i = 0; i < 400; i++) {
    // Modifications groupées autour des frontières de chunks et de la surface.
    const x = 10 + rnd(28), z = 10 + rnd(28);
    const y = i % 3 === 0 ? -60 + rnd(100) : surface(x, z) - 3 + rnd(8);
    w.setBlock(x, y, z, ids[rnd(ids.length)]);
  }
  // Référence : mêmes blocs, lumière recalculée de zéro.
  const ref = new MiniWorld();
  for (const c of w.chunks.values()) ref.add(c.cx, c.cz, (d) => d.set(c.data));
  for (const [key, c] of w.chunks) {
    const r = ref.chunks.get(key).light;
    let diff = -1;
    for (let i = 0; i < SIZE && diff < 0; i++) if (c.light[i] !== r[i]) diff = i;
    assert.equal(diff, -1, `chunk ${key}, index ${diff} : ${c.light[diff]} au lieu de ${r[diff]}`);
  }
});

test('maillage : la torche est un petit modèle, ne masque pas ses voisins et porte sa lumière', () => {
  const padded = new Uint16Array(PAD * PAD * H);
  const light = new Uint8Array(PAD * PAD * H).fill(0xf0);
  padded[paddedIndex(5, 70, 5)] = BLOCK.PIERRE;
  const alone = buildChunkMesh(padded, 0, 0, light);
  padded[paddedIndex(5, 71, 5)] = BLOCK.TORCHE;
  light[paddedIndex(5, 71, 5)] = 0xfe;
  const mesh = buildChunkMesh(padded, 0, 0, light).solid;
  // 6 faces de pierre (le dessus reste visible) + 4 côtés du bâton + bague et mèche (6 + 6) + flamme (5 + 5).
  assert.equal(alone.solid.idx.length, 6 * 6);
  assert.equal(mesh.idx.length, (6 + 4 + 12 + 10) * 6);
  assert.equal(mesh.lit.length, (mesh.pos.length / 3) * 2);
  let maxY = -Infinity, minX = Infinity, maxX = -Infinity, flame = 0;
  for (let v = 24; v < mesh.pos.length / 3; v++) { // sommets de la torche (après la pierre)
    minX = Math.min(minX, mesh.pos[v * 3]);
    maxX = Math.max(maxX, mesh.pos[v * 3]);
    maxY = Math.max(maxY, mesh.pos[v * 3 + 1]);
    if (mesh.info[v * 3 + 1] === 3) flame++;
    assert.ok(Math.abs(mesh.lit[v * 2 + 1] - 14 / 15) < 1e-6);
  }
  assert.ok(Math.abs(maxX - minX - 3 / 16) < 1e-6, 'mèche de 3/16 de large');
  assert.ok(Math.abs(maxY - (71 + 12.5 / 16)) < 1e-6, 'pointe de la flamme à 12,5/16');
  assert.equal(flame, 10 * 4);
  // Le dessus de la pierre reçoit la lumière de la torche (moyenne des cellules du coin).
  let lit = 0;
  for (let v = 0; v < 24; v++) if (mesh.pos[v * 3 + 1] === 71 && mesh.nor[v * 3 + 1] === 1) lit = Math.max(lit, mesh.lit[v * 2 + 1]);
  assert.ok(lit > 0.2);
});

test('performance : lumière d\'un chunk et raccord aux voisins', () => {
  const gen = new TerrainGenerator(11);
  const datas = [];
  for (let cx = 0; cx < 5; cx++) for (let cz = 0; cz < 5; cz++) {
    const d = new Uint16Array(SIZE);
    gen.fillChunk(cx, cz, d);
    datas.push({ cx, cz, d });
  }
  const light = new Uint16Array(SIZE);
  for (const c of datas.slice(0, 5)) computeChunkLight(c.d, light); // échauffement
  let t0 = performance.now();
  for (const c of datas) computeChunkLight(c.d, light);
  const perChunk = (performance.now() - t0) / datas.length;

  const w = new MiniWorld();
  for (const c of datas) w.chunks.set(`${c.cx},${c.cz}`, { cx: c.cx, cz: c.cz, data: c.d, light: computeChunkLight(c.d), lightEdges: 0 });
  t0 = performance.now();
  for (const c of datas) w.light.stitch(c.cx, c.cz);
  const perStitch = (performance.now() - t0) / datas.length;

  // Poser puis retirer une torche en surface et dans une grotte.
  t0 = performance.now();
  let n = 0;
  for (let i = 0; i < 50; i++) {
    const x = 20 + (i * 7) % 40, z = 20 + (i * 13) % 40;
    let y = MAX_Y;
    while (w.getBlock(x, y, z) === BLOCK.AIR) y--;
    w.setBlock(x, y + 1, z, BLOCK.TORCHE);
    w.setBlock(x, y + 1, z, BLOCK.AIR);
    w.setBlock(x, y, z, BLOCK.AIR); // casser la surface
    n += 3;
  }
  const perEdit = (performance.now() - t0) / n;
  console.log(`  lumière : ${perChunk.toFixed(2)} ms/chunk (worker) · raccord ${perStitch.toFixed(2)} ms/chunk · modification ${perEdit.toFixed(3)} ms`);
  assert.ok(perChunk < 20);
  assert.ok(perStitch < 10);
  assert.ok(perEdit < 5);
});
