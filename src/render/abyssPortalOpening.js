// Ouverture du portail des Abysses, en cinématique (appelée par PortalOpening). Même grue de caméra et
// mêmes horaires que le portail de Ιωάννα (ioannaPortalOpening.js), dont elle hérite ; tout le reste change :
//
//  1. Le joueur souffle dans la Conque des marées (long appel grave) ; les douze blocs du cadre s'allument
//     en cyan un à un et de chacun jaillit un geyser de bulles carrées.
//  2. Deux cents cubes d'eau, d'écume et de nacre s'arrachent du sol et forment un tourbillon en entonnoir
//     au-dessus du trou, de plus en plus serré et de plus en plus rapide ; les bulles sont aspirées.
//  3. L'entonnoir s'engouffre dans le trou : ralenti, éclair turquoise, ondes de choc, gerbe de cubes et
//     geyser géant qui monte jusqu'au ciel. Le tourbillon des abysses s'ouvre dans le cadre.
//  4. Des bulles montent du portail et la neige marine retombe, puis la caméra revient au joueur.
import * as THREE from 'three';
import { SHAPE, FLAG } from './particles.js';
import { IoannaOpening, IOANNA_TIMES, IOANNA_HIT_STOP, igniteTime, phase } from './ioannaPortalOpening.js';
import { ioannaChimeSound, hornSound, abyssRumbleSound, shockSound } from '../audio/synth.js';

export const ABYSS_TIMES = IOANNA_TIMES;
export const VORTEX_CUBES = 200;
const COLORS = [0x5ff0e8, 0x38c8f0, 0xe8fffc, 0x2a7aff, 0xb48aff, 0x8af0d0];
const smooth = (t) => t * t * (3 - 2 * t);
const rnd = (a, b) => a + Math.random() * (b - a);

/** Graines d'un cube du tourbillon (déterministes : rang i). */
export function vortexSeed(i) {
  const h = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { a0: h(1) * Math.PI * 2, r: 1.2 + h(2) * 5.5, h: h(3), size: 0.14 + h(4) * 0.26, spin: 0.6 + h(5) * 0.8 };
}

/**
 * Position du cube i à l'instant t autour du centre C : il monte du sol avec son geyser, tourne en
 * entonnoir (rayon qui croît avec la hauteur, vitesse qui croît quand on se rapproche du centre), puis
 * plonge dans le trou. Rend { x, y, z, s } (s : échelle, 0 si invisible).
 */
export function vortexPosition(i, t, C) {
  const T = ABYSS_TIMES, v = vortexSeed(i);
  const born = igniteTime(Math.floor((i / VORTEX_CUBES) * 12)) + 0.2;
  if (t < born || t >= T.impact) return { x: C.x, y: C.y, z: C.z, s: 0 };
  const grow = smooth(phase(t, born, born + 0.6));
  const form = smooth(phase(t, T.ignite0 + 1, T.rise + 0.8));     // les cubes se rangent en entonnoir
  const tight = smooth(phase(t, T.rise, T.dive));                 // il se resserre
  const dive = smooth(phase(t, T.dive, T.impact));                // il s'engouffre
  const height = (0.5 + v.h * 9) * (1 - 0.35 * tight) * (1 - dive);
  const radius = (0.8 + height * 0.55 + v.r * (1 - form)) * (1 - 0.45 * tight) * (1 - dive) + 0.05;
  const turns = (t * t * 0.18 + t * 0.6) * v.spin * (3 / Math.max(0.9, radius));
  const a = v.a0 + turns * Math.PI * 2;
  return { x: C.x + Math.cos(a) * radius, y: C.y + 0.2 + height, z: C.z + Math.sin(a) * radius, s: v.size * grow * (1 - dive * 0.6), a };
}

export class AbyssOpening extends IoannaOpening {
  buildVisuals(s) {
    const scene = this.host.scene;
    const box = new THREE.BoxGeometry(1, 1, 1);
    // Douze geysers (un par bloc du cadre) : colonnes d'eau lumineuse, cyan, additives.
    s.pillarMat = new THREE.MeshBasicMaterial({ color: 0x5ff0e8, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
    s.pillars = new THREE.InstancedMesh(box, s.pillarMat, 12);
    s.pillars.frustumCulled = false;
    s.pillars.renderOrder = 12;
    scene.add(s.pillars);
    // Le tourbillon : deux cents cubes d'eau, d'écume, de nacre.
    s.orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
    s.orbs = new THREE.InstancedMesh(box, s.orbMat, VORTEX_CUBES);
    s.orbs.frustumCulled = false;
    s.orbs.renderOrder = 13;
    const c = new THREE.Color();
    for (let i = 0; i < VORTEX_CUBES; i++) s.orbs.setColorAt(i, c.set(COLORS[i % COLORS.length]));
    scene.add(s.orbs);
    // Geyser final, trois prismes emboîtés (cœur blanc, gaines turquoise et bleu profond).
    s.beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    s.beam = new THREE.InstancedMesh(box, s.beamMat, 3);
    s.beam.frustumCulled = false;
    s.beam.renderOrder = 12;
    s.beam.setColorAt(0, c.set(0xffffff)); s.beam.setColorAt(1, c.set(0x38f0c8)); s.beam.setColorAt(2, c.set(0x2a6aff));
    scene.add(s.beam);
    s.starts = [];
    s.light = this.host.light;
    s.light.color.set(0x5ff0e8);
    s.light.intensity = 0;
    s.light.position.copy(s.C).add(new THREE.Vector3(0, 2, 0));
  }

  /** Les blocs du cadre s'allument ; un geyser de bulles jaillit de chacun. */
  ignite(s, dt) {
    const h = this.host, pool = h.particles?.pool, T = ABYSS_TIMES, t = s.t;
    if (h.once(s, 'conque')) h.sound('abysses:conque', hornSound, {}, s.p0, { maxDistance: 96 });
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    for (const b of s.order) {
      const t0 = igniteTime(b.k);
      if (t >= t0 && !s.lit[b.k]) {
        s.lit[b.k] = 1;
        h.sound(`abysses:goutte${b.k}`, ioannaChimeSound, { step: Math.max(0, b.k - 4) }, { x: b.x + 0.5, y: b.y + 1, z: b.z + 0.5 }, { maxDistance: 80 });
        if (pool) for (let i = 0; i < 30; i++) {
          const a = rnd(0, Math.PI * 2), sp = rnd(0.6, 2.4);
          pool.spawn(b.x + 0.5, b.y + 1.05, b.z + 0.5, Math.cos(a) * sp, rnd(4, 9), Math.sin(a) * sp, rnd(0.8, 1.6), rnd(0.06, 0.14),
            0.75, 0.97, 1, 0.9, SHAPE.CUBE_BUBBLE, -0.8, 0.8, FLAG.FADE);
        }
        s.shake = Math.max(s.shake, 0.16);
      }
      const grow = t < t0 ? 0 : smooth(phase(t, t0, t0 + 0.3));
      const fade = 1 - smooth(phase(t, T.dive, T.impact));
      const hgt = Math.max(0.001, (1 + 3.5 * grow + Math.sin(t * 11 + b.k) * 0.5) * grow * fade);
      p.set(b.x + 0.5, b.y + 1 + hgt / 2, b.z + 0.5);
      sc.set(0.4 * grow * fade + 0.001, hgt, 0.4 * grow * fade + 0.001);
      s.pillars.setMatrixAt(b.k, m.compose(p, q, sc));
      if (pool && grow > 0 && fade > 0 && Math.random() < dt * 20) {
        pool.spawn(b.x + 0.5 + rnd(-0.3, 0.3), b.y + 1.2 + hgt, b.z + 0.5 + rnd(-0.3, 0.3), rnd(-0.4, 0.4), rnd(2, 4), rnd(-0.4, 0.4), rnd(0.8, 1.4), rnd(0.05, 0.1),
          0.8, 1, 1, 0.85, SHAPE.CUBE_BUBBLE, -0.5, 0.5, FLAG.FADE);
      }
    }
    s.pillars.instanceMatrix.needsUpdate = true;
    s.pillarMat.opacity = 0.5 + 0.2 * Math.sin(t * 10);
    if (t >= T.rise && h.once(s, 'grondement')) h.sound('abysses:tourbillon', abyssRumbleSound, { duration: T.impact - T.rise + 0.4 }, s.C, { maxDistance: 96 });
  }

  /** Le tourbillon de cubes : il se forme, se resserre, accélère et s'engouffre. */
  orbs(s, dt) {
    const h = this.host, pool = h.particles?.pool, T = ABYSS_TIMES, t = s.t;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    for (let i = 0; i < VORTEX_CUBES; i++) {
      const o = vortexPosition(i, t, s.C);
      p.set(o.x, o.y, o.z);
      q.setFromEuler(e.set(t * 3 + i, (o.a ?? 0) + i, t * 2));
      sc.setScalar(Math.max(0.0001, o.s));
      s.orbs.setMatrixAt(i, m.compose(p, q, sc));
    }
    s.orbs.instanceMatrix.needsUpdate = true;
    s.orbMat.opacity = 0.75 + 0.2 * Math.sin(t * 9);
    // Aspiration : bulles et écume tirées vers l'axe du tourbillon, en spirale.
    if (pool && t > T.ignite0 + 1 && t < T.impact) {
      s.tremor = 0.3 * phase(t, T.spin, T.impact);
      for (let k = Math.floor(dt * 70 + Math.random()); k > 0; k--) {
        const a = rnd(0, Math.PI * 2), r = rnd(4, 10), y = s.C.y + rnd(0, 9);
        const x = s.C.x + Math.cos(a) * r, z = s.C.z + Math.sin(a) * r;
        const tang = 6;
        pool.spawn(x, y, z, (s.C.x - x) * 1.2 - Math.sin(a) * tang, (s.C.y + 2 - y) * 0.5, (s.C.z - z) * 1.2 + Math.cos(a) * tang,
          rnd(0.5, 0.8), rnd(0.05, 0.12), 0.8, 1, 1, 0.9, Math.random() < 0.6 ? SHAPE.CUBE_BUBBLE : SHAPE.SQUARE, 0, 0.2, FLAG.FADE);
      }
    }
  }

  /** L'entonnoir touche le fond : ralenti, éclair, ondes, geyser de bulles, gerbe de cubes. */
  impact(s) {
    const h = this.host, pool = h.particles?.pool, C = s.C;
    s.hitStop = IOANNA_HIT_STOP.duration;
    s.shake = 1.4; s.fovKick = 1; s.tremor = 0;
    h.flash('rgba(170,255,240,0.95)', 1);
    h.sound('abysses:impact', shockSound, null, C, { maxDistance: 128 });
    h.sound('abysses:impact2', hornSound, null, C, { maxDistance: 128 });
    const up = new THREE.Vector3(0, 1, 0);
    const ground = C.clone().add(new THREE.Vector3(0, 0.05, 0));
    h.addRing(s, ground, up, 0xffffff, { from: 0.5, to: 10, life: 0.6, width: 0.35 });
    h.addRing(s, ground, up, 0x38f0c8, { from: 0.8, to: 20, life: 1.2, width: 0.14 });
    h.addRing(s, ground, up, 0x2a6aff, { from: 0.6, to: 28, life: 1.7, width: 0.08 });
    h.addRing(s, C.clone().add(new THREE.Vector3(0, 4, 0)), up, 0xb48aff, { from: 0.3, to: 12, life: 0.9, width: 0.1 });
    if (!pool) return;
    const c = new THREE.Color();
    for (let i = 0; i < 300; i++) {
      c.set(COLORS[i % COLORS.length]);
      const u = Math.random(), ang = Math.random() * Math.PI * 2, sp = rnd(5, 16), hz = Math.sqrt(1 - u * u);
      pool.spawn(C.x, C.y + 0.4, C.z, Math.cos(ang) * hz * sp, u * sp + 3, Math.sin(ang) * hz * sp, rnd(0.9, 1.8), rnd(0.1, 0.24),
        c.r, c.g, c.b, 1, SHAPE.SQUARE, 4, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
    // Geyser de bulles au centre.
    for (let i = 0; i < 220; i++) {
      pool.spawn(C.x + rnd(-1.2, 1.2), C.y, C.z + rnd(-1.2, 1.2), rnd(-1.5, 1.5), rnd(10, 26), rnd(-1.5, 1.5), rnd(1, 2), rnd(0.1, 0.3),
        0.85, 1, 1, 0.9, SHAPE.CUBE_BUBBLE, -1, 0.7, FLAG.FADE);
    }
    // Souffle au sol : écume qui roule vers l'extérieur.
    for (let i = 0; i < 100; i++) {
      const a = Math.random() * Math.PI * 2, sp = rnd(4, 11);
      pool.spawn(C.x, C.y + 0.15, C.z, Math.cos(a) * sp, rnd(0.2, 1), Math.sin(a) * sp, rnd(0.8, 1.5), rnd(0.25, 0.45),
        0.8, 0.98, 1, 0.5, SHAPE.SQUARE, -0.2, 2.2, FLAG.FADE, 0.6);
    }
  }

  /** Après l'ouverture : bulles qui montent du portail, neige marine qui retombe tout autour. */
  after(s, dt) {
    const pool = this.host.particles?.pool, T = ABYSS_TIMES, t = s.t;
    if (!pool || t < T.open) return;
    const fade = 1 - phase(t, T.camBack, T.end);
    for (let k = Math.floor(dt * 50 * fade + Math.random()); k > 0; k--) {
      pool.spawn(s.C.x + rnd(-9, 9), s.C.y + rnd(8, 13), s.C.z + rnd(-9, 9), rnd(-0.3, 0.3), rnd(-1, -0.4), rnd(-0.3, 0.3), rnd(2.5, 4), rnd(0.05, 0.1),
        0.88, 0.95, 0.95, 0.9, SHAPE.SQUARE, 0.2, 0.9, FLAG.COLLIDE | FLAG.FADE);
    }
    for (let k = Math.floor(dt * 30 * fade + Math.random()); k > 0; k--) {
      pool.spawn(s.C.x + rnd(-1.4, 1.4), s.C.y - 0.1, s.C.z + rnd(-1.4, 1.4), rnd(-0.2, 0.2), rnd(1.5, 3.5), rnd(-0.2, 0.2), rnd(1.4, 2.4), rnd(0.08, 0.2),
        0.8, 1, 1, 0.85, SHAPE.CUBE_BUBBLE, -0.6, 0.4, FLAG.FADE);
    }
  }
}
