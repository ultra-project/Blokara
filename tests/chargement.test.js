// Chargement : workers adaptés à la machine, écran de chargement calé sur la progression, cache des icônes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { workerCount } from '../src/world/WorkerPool.js';
import { WaterSim, buildCells, introGate, HOLD_AT, HOLD_T, INTRO_TIMELINE } from '../src/ui/introWater.js';
import { packIcons, unpackIcons, iconCacheKey } from '../src/items/icons.js';

test('le nombre de workers suit les cœurs et la mémoire de la machine', () => {
  assert.equal(workerCount({ cores: 1 }), 1);
  assert.equal(workerCount({ cores: 2 }), 1);
  assert.equal(workerCount({ cores: 4 }), 3);
  assert.equal(workerCount({ cores: 8 }), 4);
  assert.equal(workerCount({ cores: 32 }), 4, 'pas plus de 4 : la génération est rapide');
  assert.equal(workerCount({ cores: 8, memory: 4 }), 2, 'peu de mémoire : moins de workers');
  assert.equal(workerCount({ cores: 8, memory: 2 }), 1);
});

test('l\'écran de chargement attend 90 % du chargement avant de finir', () => {
  assert.equal(introGate(0), INTRO_TIMELINE.fill[0]);
  assert.ok(introGate(0.45) > introGate(0.2), 'l\'eau monte avec la progression');
  assert.ok(introGate(0.89) <= HOLD_T);
  assert.ok(HOLD_T < INTRO_TIMELINE.shine[0], 'ni reflet ni envol avant 90 %');
  assert.equal(introGate(HOLD_AT), Infinity);
  assert.equal(introGate(1), Infinity);
});

test('pendant l\'attente, le scénario est figé mais l\'eau reste vivante', () => {
  // Petit logo : un rectangle d'eau dans un cadre.
  const w = 40, h = 24, px = new Uint8ClampedArray(w * h * 4);
  for (let y = 4; y < 20; y++) for (let x = 4; x < 36; x++) {
    const rim = x < 8 || x >= 32 || y < 8 || y >= 16;
    px.set(rim ? [24, 1, 56, 255] : [1, 200, 250, 255], (y * w + x) * 4);
  }
  const sim = new WaterSim(buildCells(px, w, h, 4));
  sim.t = 2;
  sim.holding = true;
  const before = sim.surface(3, sim.t);
  let drops = 0;
  for (let i = 0; i < 120; i++) { sim.step(1 / 60, 0); drops = Math.max(drops, sim.drops.length); }
  assert.equal(sim.t, 2, 'le scénario n\'avance pas');
  assert.ok(sim.clock > 1.9, 'l\'horloge des vagues continue');
  assert.notEqual(sim.surface(3, sim.t), before, 'la houle bouge');
  assert.ok(drops > 0, 'la pluie continue de tomber');
});

test('les icônes encodées sont regroupées en un seul fichier et relues sans perte', async () => {
  const a = new Blob([new Uint8Array([137, 80, 78, 71, 1, 2, 3])], { type: 'image/png' });
  const b = new Blob([new Uint8Array([137, 80, 78, 71, 9])], { type: 'image/png' });
  const packed = packIcons([['pomme', a], ['épée_fer', b]]);
  const back = await unpackIcons(packed);
  assert.deepEqual(back.map(([k]) => k), ['pomme', 'épée_fer']);
  assert.deepEqual([...new Uint8Array(await back[0][1].arrayBuffer())], [137, 80, 78, 71, 1, 2, 3]);
  assert.deepEqual([...new Uint8Array(await back[1][1].arrayBuffer())], [137, 80, 78, 71, 9]);
  assert.equal(back[1][1].type, 'image/png');
});

test('la clé du cache d\'icônes suit la version publiée du jeu', () => {
  globalThis.caches ??= {};
  assert.equal(iconCacheKey('https://x.github.io/Blokara/assets/index-BRGJqAF5.js'), 'https://x.github.io/Blokara/assets/icones-BRGJqAF5.bin');
  assert.equal(iconCacheKey('http://localhost:5173/src/items/icons.js'), null, 'pas de cache en développement');
});

test('l\'île de l\'écran de chargement se construit de bas en haut, sans cube en double', async () => {
  const { buildIsland, facePixel, dropOffset, rng } = await import('../src/ui/loadingIsland.js');
  const cubes = buildIsland(7);
  assert.ok(cubes.length > 150 && cubes.length < 500, `${cubes.length} cubes`);
  const keys = new Set(cubes.map((c) => `${c.x},${c.y},${c.z}`));
  assert.equal(keys.size, cubes.length);
  // Le tronc est posé avant les feuilles, la roche du dessous avant l'herbe.
  const first = (t) => cubes.findIndex((c) => c.type === t);
  assert.ok(first('stone') < first('grass'));
  assert.ok(first('log') < first('leaves'));
  assert.ok(cubes.some((c) => c.type === 'water') && cubes.some((c) => c.type === 'sand'));
  // Chaque pixel de face a une couleur valide.
  const r = rng(3);
  for (const t of new Set(cubes.map((c) => c.type))) {
    for (const f of ['top', 'left', 'right']) {
      const [cr, cg, cb, ca] = facePixel(t, f, 3, 5, r);
      for (const v of [cr, cg, cb, ca]) assert.ok(v >= 0 && v <= 255, `${t} ${f}`);
    }
  }
  assert.equal(dropOffset(0), 1);
  assert.equal(dropOffset(1), 0);
});

test('les deux temps du chargement : 30 % avant l\'écran titre, 70 % après « Jouer »', async () => {
  const fs = await import('node:fs');
  const main = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(main, /const BOOT_SHARE = 0\.3;/);
  assert.match(main, /onPlay: \(\) => \(started \? player\.lock\(\) : startWorld\(\)\)/);
  assert.doesNotMatch(main, /^world\.prefetch\(/m, 'aucune génération avant « Jouer »');
});
