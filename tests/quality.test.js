// Qualité graphique adaptative : détection de la machine et régulateur de FPS (render/Quality.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUALITY_LEVELS, QualityGovernor, detectLevel, pixelRatioFor, renderDistanceFor, levelById } from '../src/render/Quality.js';

test('niveaux : du plus léger au plus beau', () => {
  for (let i = 1; i < QUALITY_LEVELS.length; i++) {
    const a = QUALITY_LEVELS[i - 1], b = QUALITY_LEVELS[i];
    assert.ok(b.scale >= a.scale && b.shadows >= a.shadows && b.maxRenderDistance >= a.maxRenderDistance, b.id);
  }
  assert.equal(levelById('tres-bas').shadows, 0);
  assert.equal(levelById('inconnu').id, 'tres-bas');
});

test('détection : rendu logiciel, petits GPU, petits processeurs', () => {
  assert.equal(detectLevel({ gpu: 'Google SwiftShader' }), 'tres-bas');
  assert.equal(detectLevel({ gpu: 'llvmpipe (LLVM 15.0.7, 256 bits)' }), 'tres-bas');
  assert.equal(detectLevel({ gpu: 'ANGLE (Intel, Intel(R) HD Graphics 520 Direct3D11 vs_5_0 ps_5_0)', cores: 4 }), 'bas');
  assert.equal(detectLevel({ gpu: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', cores: 8 }), 'moyen');
  assert.equal(detectLevel({ gpu: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 6GB Direct3D11)', cores: 8 }), 'haut');
  assert.equal(detectLevel({ gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11)', cores: 12 }), 'ultra');
  assert.equal(detectLevel({ gpu: 'NVIDIA GeForce RTX 3070', cores: 2 }), 'bas');
  assert.equal(detectLevel({ gpu: 'NVIDIA GeForce RTX 3070', cores: 8, memory: 2 }), 'tres-bas');
  assert.equal(detectLevel({ gpu: 'Adreno (TM) 640', mobile: true, cores: 8 }), 'bas');
});

test('résolution et distance de rendu plafonnées', () => {
  assert.equal(pixelRatioFor(levelById('ultra'), 1), 1);      // jamais au-delà de l'écran
  assert.equal(pixelRatioFor(levelById('ultra'), 3), 2);
  assert.equal(pixelRatioFor(levelById('tres-bas'), 1), 0.6);
  assert.equal(renderDistanceFor(levelById('bas'), 12), 6);
  assert.equal(renderDistanceFor(levelById('haut'), 8), 8);   // le réglage du joueur reste un plafond
});

const run = (g, fps, seconds) => {
  const changes = [];
  for (let t = 0; t < seconds; t += 1 / fps) { const c = g.tick(1 / fps); if (c) changes.push(c); }
  return changes;
};

test('régulateur : descend quand ça rame, pas pendant le délai de grâce', () => {
  const g = new QualityGovernor({ level: 'haut' });
  assert.deepEqual(run(g, 20, 3.5), []);          // 4 s de grâce au départ
  assert.deepEqual(run(g, 10, 3), [-1]);        // très lent : une fenêtre suffit
  assert.equal(g.level.id, 'moyen');
  run(g, 35, 4);                                  // délai après le changement
  assert.deepEqual(run(g, 35, 4.5), [-1]);        // un peu lent : deux fenêtres
  assert.equal(g.level.id, 'bas');
});

test('régulateur : remonte après une longue fluidité, sans va-et-vient', () => {
  const g = new QualityGovernor({ level: 'bas', max: 3 });
  run(g, 60, 4);
  assert.deepEqual(run(g, 60, 21), [+1]);
  assert.equal(g.level.id, 'moyen');
  // Le niveau rame deux fois : il n'est plus retenté.
  run(g, 60, 4.2); run(g, 10, 3);
  assert.equal(g.level.id, 'bas');
  run(g, 60, 4.2); run(g, 60, 40);
  assert.equal(g.level.id, 'moyen');
  run(g, 60, 4.2); run(g, 10, 3);
  assert.equal(g.level.id, 'bas');
  run(g, 60, 4.2); run(g, 60, 300);
  assert.equal(g.level.id, 'bas');
});

test('régulateur : images trop longues ignorées, bornes respectées', () => {
  const g = new QualityGovernor({ level: 'tres-bas' });
  run(g, 60, 4);
  for (let i = 0; i < 50; i++) assert.equal(g.tick(2), 0); // onglet caché
  assert.deepEqual(run(g, 10, 10), []);                     // déjà au minimum
  assert.equal(g.level.id, 'tres-bas');
});
