// Ouverture du portail au sol de Ιωάννα, en cinématique (appelée par PortalOpening).
//
//  1. La caméra quitte les yeux du joueur et s'élève en tournant autour du cadre ; le joueur lève sa
//     baguette à bulle.
//  2. Les douze blocs du cadre s'allument un à un, chacun avec une note de carillon qui monte la gamme ;
//     de chaque bloc jaillit une colonne de lumière rose.
//  3. Neuf orbes, aux couleurs des neuf biomes, s'élèvent des colonnes et tournent en spirale au-dessus
//     du trou, de plus en plus vite, pendant que monte la note sifflée.
//  4. Les orbes plongent ensemble dans le trou : ralenti, éclair, ondes de choc de cubes, gerbe d'étoiles
//     et un faisceau qui monte jusqu'au ciel. Le ciel étoilé s'ouvre dans le trou (le vrai portail).
//  5. Pluie de pétales carrés et de bulles, puis la caméra revient au joueur.
//
// Tout est fait de carrés (cubes alignés sur la grille, particules carrées). Les horaires et la géométrie
// sont purs (tests/ioanna.test.js).
import * as THREE from 'three';
import { SHAPE, FLAG } from './particles.js';
import { animateModel } from '../entity/models.js';
import { openFrame, FLOOR_RING } from '../gameplay/portal.js';
import { ioannaChimeSound, whistleNoteSound, ioannaImpactSound } from '../audio/synth.js';

/** Horaires (secondes de cinématique). */
export const IOANNA_TIMES = {
  camIn: 1.0, ignite0: 0.55, igniteStep: 0.17, rise: 2.75, spin: 3.2, dive: 4.65, impact: 4.95,
  open: 5.0, fill: 5.15, beamEnd: 7.0, camBack: 7.3, end: 8.2,
};
export const IOANNA_HIT_STOP = { duration: 0.35, scale: 0.1 };
/** Couleurs des neuf orbes : un par biome, dans l'ordre de la couronne. */
export const ORB_COLORS = [0xe8607a, 0xc8d4e8, 0xd8202c, 0xf6d24a, 0xf48ac2, 0xf6f2ea, 0x5fb8f0, 0x2ed07a, 0xff7ab0];

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const phase = (t, a, b) => clamp01((t - a) / (b - a));
const rnd = (a, b) => a + Math.random() * (b - a);

/**
 * Blocs du cadre au sol dans l'ordre du tour, à partir du bloc le plus proche du point d'allumage :
 * [{ x, y, z, k }] (k : rang d'allumage, 0..11).
 */
export function floorRingOrder(f, at) {
  const cx = f.x0 + 1, cz = f.z0 + 1;
  const ring = FLOOR_RING.map(([dx, dz]) => ({ x: cx + dx, y: f.y0, z: cz + dz, a: Math.atan2(dz, dx) }));
  ring.sort((p, q) => p.a - q.a);
  let k0 = 0, best = Infinity;
  ring.forEach((c, i) => {
    const d = (c.x + 0.5 - at.x) ** 2 + (c.z + 0.5 - at.z) ** 2;
    if (d < best) { best = d; k0 = i; }
  });
  return ring.map((c, i) => ({ x: c.x, y: c.y, z: c.z, k: (i - k0 + 12) % 12 }));
}

/** Instant d'allumage du bloc de rang k. */
export const igniteTime = (k) => IOANNA_TIMES.ignite0 + k * IOANNA_TIMES.igniteStep;

/**
 * Position de l'orbe i (0..8) à l'instant t, autour du centre C du trou (x, y, z du dessus du cadre).
 * Avant `rise` : dans sa colonne ; puis spirale qui se resserre en montant ; puis plongée au centre.
 */
export function orbPosition(i, t, C, starts) {
  const T = IOANNA_TIMES;
  const s = starts[i];
  const a0 = Math.atan2(s.z - C.z, s.x - C.x);
  const r0 = Math.hypot(s.x - C.x, s.z - C.z);
  if (t < T.rise) return { x: s.x, y: C.y + 1 + 4 * smooth(phase(t, igniteTime(0), T.rise)), z: s.z };
  if (t < T.dive) {
    const k = phase(t, T.rise, T.dive);
    const spin = a0 + (k * k * 2.6 + k * 1.4) * Math.PI * 2; // de plus en plus vite
    const r = r0 + (1.3 - r0) * smooth(k);
    return { x: C.x + Math.cos(spin) * r, y: C.y + 5 + 3.5 * smooth(k), z: C.z + Math.sin(spin) * r };
  }
  const k = phase(t, T.dive, T.impact);
  const spin = a0 + 4 * Math.PI * 2 + k * Math.PI;
  const r = 1.3 * (1 - k);
  return { x: C.x + Math.cos(spin) * r, y: C.y + 8.5 - 8.3 * k * k, z: C.z + Math.sin(spin) * r };
}

export class IoannaOpening {
  /** @param host PortalOpening (scène, caméra, vue, joueur, particules, son, anneaux, éclair, secousse) */
  constructor(host) {
    this.host = host;
    this.active = null;
  }

  get busy() { return !!this.active; }

  start({ world, frame, type, at }) {
    if (this.active) return true;
    const h = this.host;
    const player = h.player;
    const C = new THREE.Vector3(frame.x0 + 1.5, frame.y0 + 1, frame.z0 + 1.5);
    const p0 = player.position.clone();
    const order = floorRingOrder(frame, at ?? p0);
    const s = {
      world, frame, type, C, p0, order, t: 0, hitStop: 0, events: new Set(), shake: 0, fovKick: 0, tremor: 0,
      lit: new Uint8Array(12), rings: [],
    };
    // Caméra : départ des yeux ; elle tournera depuis le côté du joueur.
    s.camFrom = { pos: h.camera.position.clone(), quat: h.camera.quaternion.clone() };
    s.phi0 = Math.atan2(p0.z - C.z, p0.x - C.x);
    s.yaw = Math.atan2(p0.x - C.x, p0.z - C.z); // regard du joueur tourné vers le trou
    this.active = s;
    this.buildVisuals(s);
    player.cinematic = true;
    if (player.velocity) player.velocity.set(0, 0, 0);
    if (h.view) h.view.cinematic = true;
    globalThis.document?.body.classList.add('cinematic');
    return true;
  }

  // --- Visuels ------------------------------------------------------------------------------------

  buildVisuals(s) {
    const scene = this.host.scene;
    const box = new THREE.BoxGeometry(1, 1, 1);
    // Douze colonnes de lumière (une par bloc du cadre), roses, additives.
    s.pillarMat = new THREE.MeshBasicMaterial({ color: 0xff9ad8, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
    s.pillars = new THREE.InstancedMesh(box, s.pillarMat, 12);
    s.pillars.frustumCulled = false;
    s.pillars.renderOrder = 12;
    scene.add(s.pillars);
    // Neuf orbes : cubes lumineux (cœur blanc + halo de la couleur du biome).
    s.orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
    s.orbs = new THREE.InstancedMesh(box, s.orbMat, 18);
    s.orbs.frustumCulled = false;
    s.orbs.renderOrder = 13;
    const c = new THREE.Color();
    for (let i = 0; i < 18; i++) s.orbs.setColorAt(i, c.set(ORB_COLORS[i % 9]));
    scene.add(s.orbs);
    // Faisceau vers le ciel, fait de trois prismes emboîtés (cœur blanc, gaines rose et lilas).
    s.beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    s.beam = new THREE.InstancedMesh(box, s.beamMat, 3);
    s.beam.frustumCulled = false;
    s.beam.renderOrder = 12;
    s.beam.setColorAt(0, c.set(0xffffff)); s.beam.setColorAt(1, c.set(0xff8ad0)); s.beam.setColorAt(2, c.set(0xb48aff));
    scene.add(s.beam);
    s.starts = [];
    for (let i = 0; i < 9; i++) {
      const b = s.order.find((o) => o.k === Math.round((i * 12) / 9)) ?? s.order[i];
      s.starts.push({ x: b.x + 0.5, z: b.z + 0.5 });
    }
    s.light = this.host.light;
    s.light.color.set(0xff9ad8);
    s.light.intensity = 0;
    s.light.position.copy(s.C).add(new THREE.Vector3(0, 2, 0));
  }

  // --- Boucle -------------------------------------------------------------------------------------

  update(dt) {
    const s = this.active;
    if (!s) return;
    const h = this.host;
    dt = Math.min(dt, 0.1);
    if (h.player.dead) { this.finish(true); return; }
    let sdt = dt;
    if (s.hitStop > 0) { s.hitStop -= dt; sdt = dt * IOANNA_HIT_STOP.scale; }
    s.t += sdt;
    const T = IOANNA_TIMES, t = s.t;
    this.actor(s);
    this.ignite(s, sdt);
    this.orbs(s, sdt);
    if (t >= T.impact && h.once(s, 'impact')) this.impact(s);
    if (t >= T.fill && h.once(s, 'fill')) { s.filled = true; openFrame(s.world, s.frame, s.type); }
    this.beam(s, sdt);
    this.after(s, sdt);
    h.updateRings(s, sdt);
    s.light.intensity = 3 * phase(t, T.ignite0, T.rise) + 6 * phase(t, T.rise, T.dive) + Math.max(0, 1 - Math.max(0, t - T.impact) * 0.8) * 90 * (t >= T.impact ? 1 : 0);
    this.camera(s);
    h.applyShake(s, dt);
    if (t >= T.end) this.finish(false);
  }

  /** Le joueur (son modèle) lève la baguette vers le cadre, puis l'abaisse quand le portail s'ouvre. */
  actor(s) {
    const view = this.host.view, model = view?.model;
    if (!model) return;
    const T = IOANNA_TIMES, t = s.t;
    const g = model.group;
    g.visible = true;
    g.position.set(s.p0.x, s.p0.y, s.p0.z);
    g.rotation.set(0, s.yaw + Math.PI, 0);
    animateModel(model, { walk: 0, amount: 0, headYaw: 0, headPitch: -0.35 * smooth(phase(t, 0.2, T.rise)), time: t, attack: 1, holding: true });
    const raise = smooth(phase(t, 0.2, 0.7)) * (1 - smooth(phase(t, T.fill, T.camBack)));
    const P = model.parts;
    if (P.armR) { P.armR.rotation.x = P.armR.rotation.x * (1 - raise) - 2.7 * raise; P.armR.rotation.z = -0.15 * raise; }
    if (P.armL) P.armL.rotation.x = P.armL.rotation.x * (1 - raise) - 0.4 * raise;
  }

  /** Allumage des blocs du cadre, colonnes de lumière. */
  ignite(s, dt) {
    const h = this.host, pool = h.particles?.pool, T = IOANNA_TIMES, t = s.t;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    for (const b of s.order) {
      const t0 = igniteTime(b.k);
      if (t >= t0 && !s.lit[b.k]) {
        s.lit[b.k] = 1;
        h.sound(`ioanna:carillon${b.k}`, ioannaChimeSound, { step: b.k }, { x: b.x + 0.5, y: b.y + 1, z: b.z + 0.5 }, { maxDistance: 80 });
        if (pool) for (let i = 0; i < 26; i++) {
          const a = rnd(0, Math.PI * 2), sp = rnd(1.5, 4);
          const pink = Math.random() < 0.5;
          pool.spawn(b.x + 0.5, b.y + 1.05, b.z + 0.5, Math.cos(a) * sp, rnd(2, 6), Math.sin(a) * sp, rnd(0.5, 1), rnd(0.07, 0.14),
            1, pink ? 0.6 : 0.95, pink ? 0.85 : 1, 1, SHAPE.SQUARE, 6, 1.2, FLAG.FADE | FLAG.SHRINK);
        }
        s.shake = Math.max(s.shake, 0.18);
      }
      // Colonne : jaillit, puis se tient ; elle s'éteint quand le faisceau naît.
      const grow = t < t0 ? 0 : smooth(phase(t, t0, t0 + 0.35));
      const fade = 1 - smooth(phase(t, T.impact, T.impact + 0.6));
      const hgt = Math.max(0.001, (1.5 + 5 * grow + Math.sin(t * 9 + b.k) * 0.25) * grow * fade);
      p.set(b.x + 0.5, b.y + 1 + hgt / 2, b.z + 0.5);
      sc.set(0.32 * grow * fade + 0.001, hgt, 0.32 * grow * fade + 0.001);
      m.compose(p, q, sc);
      s.pillars.setMatrixAt(b.k, m);
      // Étincelles qui montent le long des colonnes allumées, et un halo carré sur le bloc.
      if (pool && grow > 0 && fade > 0 && Math.random() < dt * 14) {
        pool.spawn(b.x + 0.5 + rnd(-0.3, 0.3), b.y + 1.2, b.z + 0.5 + rnd(-0.3, 0.3), 0, rnd(3, 6), 0, rnd(0.6, 1.2), rnd(0.05, 0.1),
          1, 0.85, 0.95, 1, SHAPE.SQUARE, -1, 0.3, FLAG.FADE | FLAG.SHRINK);
      }
    }
    s.pillars.instanceMatrix.needsUpdate = true;
    s.pillarMat.opacity = 0.55 + 0.2 * Math.sin(t * 12);
    // La note sifflée monte avec la spirale.
    if (t >= T.rise && h.once(s, 'sifflet')) h.sound('ioanna:sifflet', whistleNoteSound, { duration: T.impact - T.rise + 0.3 }, s.C, { maxDistance: 96 });
  }

  /** Les neuf orbes : montée, spirale, plongée ; traînées de leur couleur. */
  orbs(s, dt) {
    const h = this.host, pool = h.particles?.pool, T = IOANNA_TIMES, t = s.t;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const visible = t >= igniteTime(0) + 0.3 && t < T.impact;
    const c = new THREE.Color();
    for (let i = 0; i < 9; i++) {
      const o = orbPosition(i, t, s.C, s.starts);
      const appear = smooth(phase(t, igniteTime(Math.round((i * 12) / 9)), igniteTime(Math.round((i * 12) / 9)) + 0.4));
      const pulse = 1 + 0.15 * Math.sin(t * 14 + i);
      // Cube : cœur (instance i) et halo plus gros (instance i + 9). Pas de rotation : on reste sur la grille.
      p.set(Math.round(o.x * 16) / 16, Math.round(o.y * 16) / 16, Math.round(o.z * 16) / 16);
      sc.setScalar(visible ? 0.28 * appear * pulse : 0.0001);
      m.compose(p, q, sc); s.orbs.setMatrixAt(i, m);
      sc.setScalar(visible ? 0.55 * appear * pulse : 0.0001);
      m.compose(p, q, sc); s.orbs.setMatrixAt(i + 9, m);
      if (pool && visible && appear > 0.5) {
        c.set(ORB_COLORS[i]);
        for (let k = Math.floor(dt * 60 + Math.random()); k > 0; k--) {
          pool.spawn(o.x + rnd(-0.1, 0.1), o.y + rnd(-0.1, 0.1), o.z + rnd(-0.1, 0.1), rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(-0.3, 0.3),
            rnd(0.4, 0.8), rnd(0.08, 0.16), c.r, c.g, c.b, 1, SHAPE.SQUARE, 0, 2, FLAG.FADE | FLAG.SHRINK);
        }
      }
    }
    s.orbs.instanceMatrix.needsUpdate = true;
    // Aspiration : pendant la spirale, des pétales et poussières d'étoiles convergent vers le centre.
    if (pool && t > T.rise && t < T.impact) {
      s.tremor = 0.25 * phase(t, T.spin, T.impact);
      for (let k = Math.floor(dt * 50 + Math.random()); k > 0; k--) {
        const a = rnd(0, Math.PI * 2), r = rnd(5, 9), y = s.C.y + rnd(0, 9);
        const x = s.C.x + Math.cos(a) * r, z = s.C.z + Math.sin(a) * r;
        const v = 1.6;
        pool.spawn(x, y, z, (s.C.x - x) * v, (s.C.y + 6 - y) * 0.6, (s.C.z - z) * v, rnd(0.5, 0.7), rnd(0.06, 0.12),
          1, rnd(0.7, 0.9), rnd(0.85, 1), 1, SHAPE.SQUARE, 0, 0.2, FLAG.FADE);
      }
    }
  }

  /** Les orbes touchent le fond : ralenti, éclair, ondes, gerbe d'étoiles. */
  impact(s) {
    const h = this.host, pool = h.particles?.pool, C = s.C;
    s.hitStop = IOANNA_HIT_STOP.duration;
    s.shake = 1.3; s.fovKick = 1; s.tremor = 0;
    h.flash('rgba(255,220,245,0.95)', 1);
    h.sound('ioanna:impact', ioannaImpactSound, null, C, { maxDistance: 128 });
    const up = new THREE.Vector3(0, 1, 0);
    const ground = C.clone().add(new THREE.Vector3(0, 0.05, 0));
    h.addRing(s, ground, up, 0xffffff, { from: 0.5, to: 9, life: 0.6, width: 0.35 });
    h.addRing(s, ground, up, 0xff8ad0, { from: 0.8, to: 18, life: 1.2, width: 0.14 });
    h.addRing(s, ground, up, 0xb48aff, { from: 0.6, to: 26, life: 1.7, width: 0.08 });
    h.addRing(s, C.clone().add(new THREE.Vector3(0, 3, 0)), up, 0xffe27a, { from: 0.3, to: 12, life: 0.9, width: 0.1 });
    if (!pool) return;
    const c = new THREE.Color();
    // Gerbe d'étoiles aux couleurs des neuf biomes.
    for (let i = 0; i < 360; i++) {
      c.set(ORB_COLORS[i % 9]);
      const u = Math.random(), ang = Math.random() * Math.PI * 2, sp = rnd(5, 18), hz = Math.sqrt(1 - u * u);
      pool.spawn(C.x, C.y + 0.4, C.z, Math.cos(ang) * hz * sp, u * sp + 4, Math.sin(ang) * hz * sp, rnd(0.8, 1.8), rnd(0.1, 0.24),
        c.r, c.g, c.b, 1, SHAPE.SQUARE, 9, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
    // Fontaine blanche au centre.
    for (let i = 0; i < 120; i++) {
      pool.spawn(C.x + rnd(-1, 1), C.y, C.z + rnd(-1, 1), rnd(-1, 1), rnd(12, 26), rnd(-1, 1), rnd(0.8, 1.6), rnd(0.12, 0.22),
        1, 0.95, 1, 1, SHAPE.SQUARE, 14, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
    // Souffle au sol : poussière rose qui roule vers l'extérieur.
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2, sp = rnd(4, 10);
      pool.spawn(C.x, C.y + 0.15, C.z, Math.cos(a) * sp, rnd(0.2, 1), Math.sin(a) * sp, rnd(0.8, 1.5), rnd(0.25, 0.45),
        1, 0.8, 0.92, 0.5, SHAPE.SQUARE, -0.2, 2.2, FLAG.FADE, 0.6);
    }
  }

  /** Faisceau de lumière qui monte du trou jusqu'au ciel, puis se résorbe. */
  beam(s) {
    const T = IOANNA_TIMES, t = s.t;
    const k = phase(t, T.impact, T.impact + 0.25), out = smooth(phase(t, T.impact + 0.6, T.beamEnd));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    const top = 140 * smooth(k);
    for (let i = 0; i < 3; i++) {
      const w = [0.9, 2.2, 3.1][i] * (1 - out) * (1 + 0.08 * Math.sin(t * 30 + i)) + 0.0001;
      p.set(s.C.x, s.C.y + top / 2 - 0.2, s.C.z);
      sc.set(w, Math.max(0.001, top), w);
      m.compose(p, q, sc);
      s.beam.setMatrixAt(i, m);
    }
    s.beam.instanceMatrix.needsUpdate = true;
    s.beamMat.opacity = t >= T.impact ? 0.55 * (1 - out) : 0;
  }

  /** Après l'ouverture : pluie de pétales carrés et bulles roses qui montent du portail. */
  after(s, dt) {
    const pool = this.host.particles?.pool, T = IOANNA_TIMES, t = s.t;
    if (!pool || t < T.open) return;
    const fade = 1 - phase(t, T.camBack, T.end);
    for (let k = Math.floor(dt * 70 * fade + Math.random()); k > 0; k--) {
      const x = s.C.x + rnd(-9, 9), z = s.C.z + rnd(-9, 9);
      const pink = Math.random();
      pool.spawn(x, s.C.y + rnd(9, 14), z, rnd(-0.8, 0.8), rnd(-1.6, -0.8), rnd(-0.8, 0.8), rnd(2.5, 4), rnd(0.1, 0.18),
        1, 0.55 + pink * 0.35, 0.75 + pink * 0.2, 1, SHAPE.SQUARE, 0.6, 0.9, FLAG.COLLIDE | FLAG.FADE);
    }
    for (let k = Math.floor(dt * 18 * fade + Math.random()); k > 0; k--) {
      pool.spawn(s.C.x + rnd(-1.4, 1.4), s.C.y - 0.1, s.C.z + rnd(-1.4, 1.4), rnd(-0.2, 0.2), rnd(1, 2.5), rnd(-0.2, 0.2), rnd(1.4, 2.4), rnd(0.18, 0.34),
        1, 0.75, 0.95, 0.45, SHAPE.SQUARE, -0.4, 0.4, FLAG.FADE, 0.3);
    }
  }

  /** Caméra : grue qui s'élève en tournant autour du trou, puis retour aux yeux du joueur. */
  camera(s) {
    const h = this.host, cam = h.camera, T = IOANNA_TIMES, t = s.t;
    const natural = { pos: cam.position.clone(), quat: cam.quaternion.clone() };
    const k = smooth(phase(t, 0, T.camBack));
    const phi = s.phi0 + 0.35 + k * 1.9;
    const R = 11 - 2.5 * smooth(phase(t, T.rise, T.impact)) + 3 * smooth(phase(t, T.impact, T.camBack));
    const Hh = 4 + 7 * smooth(phase(t, 0, T.impact)) + 4 * smooth(phase(t, T.impact, T.beamEnd));
    const spec = new THREE.Vector3(s.C.x + Math.cos(phi) * R, s.C.y + Hh, s.C.z + Math.sin(phi) * R);
    const focus = new THREE.Vector3(s.C.x, s.C.y + 1.5 + 3 * smooth(phase(t, T.rise, T.dive)) - 2 * smooth(phase(t, T.dive, T.impact)) + 4 * smooth(phase(t, T.impact, T.beamEnd)), s.C.z);
    const look = new THREE.Matrix4().lookAt(spec, focus, new THREE.Vector3(0, 1, 0));
    const specQuat = new THREE.Quaternion().setFromRotationMatrix(look);
    if (t < T.camIn) {
      const a = smooth(phase(t, 0, T.camIn));
      cam.position.copy(s.camFrom.pos).lerp(spec, a);
      cam.quaternion.copy(s.camFrom.quat).slerp(specQuat, a);
    } else if (t < T.camBack) {
      cam.position.copy(spec);
      cam.quaternion.copy(specQuat);
    } else {
      if (h.once(s, 'retour')) {
        this.placePlayer(s);
        h.view?.updateCamera?.(0);
        natural.pos.copy(cam.position); natural.quat.copy(cam.quaternion);
      }
      const a = smooth(phase(t, T.camBack, T.end));
      cam.position.copy(spec).lerp(natural.pos, a);
      cam.quaternion.copy(specQuat).slerp(natural.quat, a);
    }
  }

  placePlayer(s) {
    const p = this.host.player;
    p.yaw = s.yaw;
    p.pitch = -0.4;
    if (p.velocity) p.velocity.set(0, 0, 0);
    p.updateCamera?.();
    if (this.host.view) this.host.view.bodyYaw = p.yaw;
  }

  finish(aborted) {
    const s = this.active;
    if (!s) return;
    this.active = null;
    const h = this.host;
    if (!s.filled) openFrame(s.world, s.frame, s.type);
    if (!s.events.has('retour') && !aborted) this.placePlayer(s);
    h.player.cinematic = false;
    if (h.view) h.view.cinematic = false;
    globalThis.document?.body.classList.remove('cinematic');
    for (const r of s.rings) { h.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); r.mesh.dispose?.(); }
    for (const mesh of [s.pillars, s.orbs, s.beam]) { h.scene.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose?.(); }
    s.light.intensity = 0; s.light.position.y = -10000;
    if (s.fovApplied) { s.fovKick = 0; s.zoom = 0; s.tremor = 0; h.applyShake(s, 0); }
  }
}
