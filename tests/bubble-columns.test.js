// Colonnes de bulles du sable des âmes : détection (joueur, créatures), marques du mailleur, poussée
// vers le haut, oxygène, particules et forme en hélice. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, MIN_Y } from '../src/world/constants.js';
import { BLOCK } from '../src/world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import { soulColumnDepth, columnLift, COLUMN_RISE } from '../src/world/bubbleColumns.js';
import { BubbleColumnFX, helix, riseSpeed } from '../src/render/bubbleColumns.js';
import { ParticlePool, SHAPE } from '../src/render/particles.js';
import { Body } from '../src/entity/Body.js';
import { BlockReader } from '../src/entity/blockReader.js';
import { Vitals, MAX_AIR } from '../src/player/Vitals.js';
import { columnSound, bloopSound } from '../src/audio/ambience.js';

/** Petit monde : sable des âmes en (0, 60, 0) sous 8 blocs d'eau, sable ordinaire en (3, 60, 0). */
function pond() {
  const blocks = new Map();
  const set = (x, y, z, id) => blocks.set(`${x},${y},${z}`, id);
  for (let x = -2; x <= 5; x++) for (let z = -2; z <= 2; z++) {
    set(x, 59, z, BLOCK.PIERRE);
    set(x, 60, z, BLOCK.PIERRE);
    for (let y = 61; y <= 68; y++) set(x, y, z, BLOCK.EAU);
  }
  set(0, 60, 0, BLOCK.SABLE_AMES);
  set(3, 60, 0, BLOCK.SABLE);
  const getBlock = (x, y, z) => blocks.get(`${x},${y},${z}`) ?? 0;
  return { blocks, set, getBlock };
}

test('colonne : de l\'eau jusqu\'au sable des âmes, sans interruption', () => {
  const w = pond();
  assert.equal(soulColumnDepth(w.getBlock, 0, 61, 0), 1);
  assert.equal(soulColumnDepth(w.getBlock, 0, 68, 0), 8);
  assert.equal(soulColumnDepth(w.getBlock, 0, 69, 0), 0, 'air au-dessus de l\'eau');
  assert.equal(soulColumnDepth(w.getBlock, 3, 65, 0), 0, 'sable ordinaire');
  assert.equal(soulColumnDepth(w.getBlock, 1, 65, 0), 0, 'à côté de la colonne');
  w.set(0, 64, 0, BLOCK.PIERRE); // un bloc coupe la colonne
  assert.equal(soulColumnDepth(w.getBlock, 0, 66, 0), 0);
  assert.equal(soulColumnDepth(w.getBlock, 0, 63, 0), 3);
});

test('poussée : la vitesse rejoint la montée visée sans à-coup', () => {
  let vy = -3;
  for (let i = 0; i < 40; i++) vy = columnLift(vy, 0.05);
  assert.ok(Math.abs(vy - COLUMN_RISE) < 0.01);
  assert.ok(columnLift(-3, 0.05) > -3 && columnLift(-3, 0.05) < COLUMN_RISE);
});

test('créatures et objets : portés jusqu\'à la surface par la colonne, pas ailleurs', () => {
  const w = pond();
  const reader = new BlockReader({ getBlock: w.getBlock, isChunkReadyAt: () => true });
  reader.ready = () => true;
  const carried = new Body(0.6, 0.9);
  carried.position.set(0.5, 61, 0.5);
  const still = new Body(0.6, 0.9);
  still.position.set(3.5, 61, 0.5);
  for (let i = 0; i < 40; i++) { carried.step(reader); still.step(reader); }
  assert.ok(carried.position.y > 66, `pas porté (${carried.position.y})`);
  assert.ok(still.position.y < carried.position.y - 2, 'hors colonne, rien ne doit pousser aussi fort');
});

test('oxygène : les bulles du sable des âmes le rendent', () => {
  const v = new Vitals();
  v.air = 3;
  v.tick(1, { headInWater: true, inBubbles: true });
  assert.ok(v.air > 3);
  v.tick(1, { headInWater: true });
  assert.ok(v.air < MAX_AIR);
});

test('mailleur : chaque sable des âmes noyé est noté avec la surface et le plafond', () => {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  for (let x = -1; x <= S; x++) for (let z = -1; z <= S; z++) {
    for (let y = MIN_Y; y <= 60; y++) padded[paddedIndex(x, y, z)] = BLOCK.PIERRE;
    for (let y = 61; y <= 66; y++) padded[paddedIndex(x, y, z)] = BLOCK.EAU;
  }
  padded[paddedIndex(4, 60, 4)] = BLOCK.SABLE_AMES;  // à l'air libre
  padded[paddedIndex(9, 60, 9)] = BLOCK.SABLE_AMES;  // sous un plafond
  padded[paddedIndex(9, 67, 9)] = BLOCK.PIERRE;
  padded[paddedIndex(12, 66, 12)] = BLOCK.SABLE_AMES; // au sec : pas de colonne
  const v = Array.from(buildChunkMesh(padded, 0, 0, null).vents);
  assert.equal(v.length, 10);
  const open = v.slice(0, 5), shut = v.slice(5);
  assert.deepEqual(open.slice(0, 3), [4.5, 61, 4.5]);
  assert.ok(Math.abs(open[3] - (66 + 8 / 9)) < 1e-4, `surface ${open[3]}`);
  assert.equal(open[4], 1);
  assert.deepEqual(shut.slice(0, 3), [9.5, 61, 9.5]);
  assert.equal(shut[4], 0);
});

test('hélice : le pool fait tourner la bulle autour de l\'axe de la colonne', () => {
  const pool = new ParticlePool(8);
  const H = helix(10.5, 4.5, 0.3, 1.1, 0.9);
  pool.spawn(H.x, 0, H.z, H.vx, 2, H.vz, 5, 0.1, 1, 1, 1, 1, SHAPE.CUBE_BUBBLE, 0, 0, 0, 0, H.spin);
  for (let i = 0; i < 120; i++) {
    pool.update(1 / 60);
    const r = Math.hypot(pool.position[0] - 10.5, pool.position[2] - 4.5);
    assert.ok(Math.abs(r - 0.3) < 0.02, `rayon ${r}`);
  }
  assert.ok(Math.abs(pool.position[1] - 4) < 0.01);
  assert.ok(riseSpeed(0.18) > riseSpeed(0.05), 'les grosses bulles montent plus vite');
});

test('effets : bulles, âmes et surface près des colonnes, dans la limite du budget', () => {
  const spawned = [];
  const particles = { enabled: true, lightAt: () => 1, pool: { spawn: (...a) => { spawned.push(a); return 0; } } };
  const chunks = new Map([
    ['0,0', { cx: 0, cz: 0, vents: new Float32Array([4.5, 61, 4.5, 68.9, 1, 9.5, 61, 9.5, 66.9, 0]) }],
    ['9,9', { cx: 9, cz: 9, vents: new Float32Array([150.5, 61, 150.5, 70, 1]) }],
  ]);
  const around = {};
  const player = { position: { x: 4.5, y: 63, z: 4.5 }, bubbleColumn: 2, eyeHeight: 1.62 };
  const fx = new BubbleColumnFX({ world: { chunks }, particles, around, player });
  for (let i = 0; i < 300; i++) fx.update(1 / 60, { x: 2, y: 64, z: 2 });
  assert.equal(fx.list.length, 2, 'la colonne lointaine est ignorée');
  assert.ok(around.column.distance < 4);
  assert.ok(around.column.bloop > 0, 'des « bloop » à la surface');
  const shapes = new Set(spawned.map((a) => a[12]));
  for (const s of [SHAPE.CUBE_BUBBLE, SHAPE.SQUARE, SHAPE.GLOW, SHAPE.SOUL]) assert.ok(shapes.has(s), `forme ${s} absente`);
  // Les bulles de la colonne (hélice) meurent à la surface : vie × montée ≈ hauteur restante.
  const col = spawned.filter((a) => a[12] === SHAPE.CUBE_BUBBLE && a[18] !== 0 && Math.abs(a[0] - 4.5) < 0.5 && a[1] < 62);
  assert.ok(col.length > 50);
  for (const a of col) assert.ok(a[1] + a[4] * a[6] <= 68.9 + 1e-3);
  assert.ok(spawned.length < 900 * 5 + 200, `trop de particules (${spawned.length})`);
  particles.enabled = false;
  const before = spawned.length;
  fx.update(1 / 60, { x: 2, y: 64, z: 2 });
  assert.equal(spawned.length, before);
});

test('sons : bouillonnement et bloop se construisent sans erreur', () => {
  const node = () => ({ connect: (n) => n ?? node(), frequency: param(), gain: param(), Q: param(), detune: param(), playbackRate: param(), start() {}, stop() {}, type: '' });
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const ctx = { currentTime: 0, sampleRate: 44100, createOscillator: node, createGain: node, createBiquadFilter: node,
    createBufferSource: node, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
  assert.ok(columnSound(ctx, node(), 0) > 0);
  assert.ok(bloopSound(ctx, node(), 0) > 0);
});
