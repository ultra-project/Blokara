// Animations des armes (src/player/weaponAnim.js) et arc 3D (src/player/bowModel.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sampleTrack, swingHand, swingBody, swingCamera, impactTime, Spring, drawCurve, stringVibration,
  holdTremble, releaseFollow, limbBend, SWING_TIMES,
} from '../src/player/weaponAnim.js';

const KINDS = ['slash', 'chop', 'thrust', 'punch', 'default'];

test('les courbes passent par leurs images clés et restent continues', () => {
  const tr = [[0, 0], [0.5, 1], [1, 0]];
  assert.equal(sampleTrack(tr, 0)[0], 0);
  assert.equal(sampleTrack(tr, 0.5)[0], 1);
  assert.equal(sampleTrack(tr, 1)[0], 0);
  for (const kind of KINDS) {
    for (const side of [1, -1]) {
      let prev = swingHand(kind, 0, side).slice();
      for (let t = 0.01; t <= 1.0001; t += 0.01) {
        const cur = swingHand(kind, t, side).slice();
        for (let i = 0; i < 6; i++) assert.ok(Math.abs(cur[i] - prev[i]) < 0.25, `${kind} saute à t=${t}`);
        prev = cur;
      }
    }
  }
});

test('chaque geste part du repos et y revient (main, corps, caméra)', () => {
  for (const kind of KINDS) {
    for (const t of [0, 1]) {
      assert.ok(swingHand(kind, t).every((v) => v === 0));
      assert.ok(swingCamera(kind, t).every((v) => v === 0));
      assert.ok(Object.values(swingBody(kind, t)).every((v) => v === 0));
    }
    assert.ok(swingHand(kind, 0.4).some((v) => Math.abs(v) > 0.1), `${kind} : le geste bouge`);
    assert.ok(SWING_TIMES[kind] > 0.2);
  }
});

test('coup droit et revers balaient la vue en sens opposés', () => {
  const fore = swingHand('slash', 0.22)[0] - swingHand('slash', 0.52)[0];
  const back = swingHand('slash', 0.2, -1)[0] - swingHand('slash', 0.5, -1)[0];
  assert.ok(fore > 0.4, 'coup droit : de droite à gauche');
  assert.ok(back < -0.4, 'revers : de gauche à droite');
  // L'armé précède l'impact, qui précède l'accompagnement.
  for (const kind of KINDS) assert.ok(impactTime(kind) > 0.25 && impactTime(kind) < 0.6);
});

test('le ressort revient à sa cible et reste stable même à faible fréquence d’images', () => {
  const s = new Spring(120, 14);
  s.kick(5);
  for (let i = 0; i < 30; i++) s.step(0, 0.1);
  assert.ok(Math.abs(s.x) < 1e-3);
  const s2 = new Spring(90, 13);
  for (let i = 0; i < 200; i++) s2.step(1, 1 / 60);
  assert.ok(Math.abs(s2.x - 1) < 1e-3);
});

test('arc : tension, tremblement, décoche', () => {
  assert.equal(drawCurve(0), 0);
  assert.equal(drawCurve(1), 1);
  assert.ok(drawCurve(0.5) > 0.5, 'la main tire vite au début puis ralentit');
  assert.deepEqual(holdTremble(3, 0), [0, 0]);
  assert.ok(Math.hypot(...holdTremble(3.3, 4)) > 0);
  assert.equal(stringVibration(-1), 0);
  assert.equal(stringVibration(1), 0);
  const vib = [0.005, 0.02, 0.04, 0.06].map((t) => stringVibration(t));
  assert.ok(vib.some((v) => v < 0) && vib.some((v) => v > 0), 'la corde oscille');
  assert.ok(Math.abs(stringVibration(0.4)) < Math.abs(Math.min(...vib)), 'et s’amortit');
  assert.ok(releaseFollow(0.05) > 0.9 && releaseFollow(0.6) === 0);
  assert.ok(limbBend(1) > limbBend(0));
});

test('arc 3D : les branches fléchissent et la corde recule avec la tension', async () => {
  const { buildBow, limbPoints, DRAW_LENGTH } = await import('../src/player/bowModel.js');
  const rest = limbPoints(limbBend(0)).at(-1), full = limbPoints(limbBend(1)).at(-1);
  assert.ok(full[2] > rest[2], 'la pointe se rapproche de l’archer');
  assert.ok(full[1] < rest[1], 'l’arc se raccourcit');
  const bow = buildBow();
  const z0 = bow.update({ draw: 0 }).z;
  const z1 = bow.update({ draw: 1, arrow: true }).z;
  assert.ok(z1 - z0 > DRAW_LENGTH * 0.8);
  assert.ok(bow.group.children.some((c) => c.visible && c.children.length >= 5), 'flèche encochée visible');
});
