// Animation d'ouverture (ui/introWater.js) : découpe du logo en cases et eau qui monte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCells, WaterSim, CELL_FILL, CELL_OUTLINE, CELL_EMPTY, INTRO_TIMELINE, INTRO_DURATION } from '../src/ui/introWater.js';

// Faux logo 40 × 24 : un cadre violet foncé (contour) autour d'un rectangle bleu (l'eau), fond transparent.
function fakeLogo() {
  const w = 40, h = 24, px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      if (x < 4 || x >= 36 || y < 4 || y >= 20) continue;
      const rim = x < 8 || x >= 32 || y < 8 || y >= 16;
      px.set(rim ? [24, 1, 56, 255] : [1, 200, 250, 255], o);
    }
  }
  return { px, w, h };
}

test('le logo est découpé en cases de contour et d\'eau', () => {
  const { px, w, h } = fakeLogo();
  const c = buildCells(px, w, h, 4);
  assert.equal(c.cols, 10);
  assert.equal(c.rows, 6);
  assert.equal(c.kind[0], CELL_EMPTY);
  assert.equal(c.kind[1 * c.cols + 1], CELL_OUTLINE);
  assert.equal(c.kind[2 * c.cols + 3], CELL_FILL);
  assert.equal(c.fillTop, 2);
  assert.equal(c.fillBot, 3);
  assert.equal(c.topFill[3], 2);
  assert.equal(c.topFill[0], -1);
});

test('l\'eau monte : bocal vide au début, plein aux couleurs du logo à la fin', () => {
  const { px, w, h } = fakeLogo();
  const c = buildCells(px, w, h, 4);
  const sim = new WaterSim(c);
  const data = new Uint8ClampedArray(c.cols * c.rows * 4);
  const fillCell = (2 * c.cols + 4) * 4;

  while (sim.t < INTRO_TIMELINE.fill[0] - 0.05) sim.step(1 / 60);
  sim.paint(sim.t, data);
  assert.ok(data[fillCell + 2] < 120, 'avant le remplissage, la case d\'eau est du verre sombre');
  assert.ok(sim.level(sim.t) > c.fillBot, 'le niveau part sous les lettres');

  while (sim.t < INTRO_TIMELINE.resolve[0]) sim.step(1 / 60);
  assert.ok(sim.level(sim.t) < c.fillTop, 'le niveau finit au-dessus des lettres');
  sim.paint(sim.t, data);
  assert.ok(data[fillCell + 2] > 200, 'à la fin, la case est remplie d\'eau bleue');
  assert.ok(sim.burstDone, 'la gerbe finale a jailli');
});

test('la simulation reste bornée (pas de fuite de particules) et l\'ouverture dure moins de 10 s', () => {
  const { px, w, h } = fakeLogo();
  const sim = new WaterSim(buildCells(px, w, h, 4));
  while (sim.t < INTRO_DURATION) sim.step(1 / 30);
  assert.ok(INTRO_DURATION > 6 && INTRO_DURATION < 10, 'remplissage long, envol avant 10 s');
  assert.equal(sim.drops.length, 0);
  assert.ok(sim.splash.length < 50);
  for (const v of sim.h) assert.ok(Number.isFinite(v) && Math.abs(v) < 5);
});
