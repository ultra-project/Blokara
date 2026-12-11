// Effets d'Άβυσσος (src/gameplay/abysses.js, src/entity/ai-abysses.js), tout en carrés et en voxels.
//
//  - Le corps du Léviathan : quatorze anneaux d'écailles et une nageoire caudale posés le long de la trace de
//    sa tête (`mob.trail`), qui ondulent et s'amenuisent vers la queue. Sillage de bulles quand il charge.
//  - Invocation : la Conque posée sur l'autel. Colonne de lumière, la fosse tremble, des geysers de bulles
//    jaillissent en spirale du fond, l'eau s'assombrit ; puis l'émergence : éruption de bulles, anneaux de
//    cubes, éclair, rugissement.
//  - Rugissement (onde sphérique de cubes), maelström (entonnoir de cubes qui tourne, aspiration), phase 2
//    (les eaux deviennent noires : `darkness`).
//  - Mort du Léviathan : les anneaux éclatent un à un, de la queue vers la tête, en gerbes de cubes d'écailles
//    (de vrais cubes, qui tournoient et remontent lentement) ; puis une colonne de lumière traverse l'océan,
//    trois anneaux balaient la fosse, une pluie de perles retombe et la lumière revient.
//  - Sirènes : notes et ruban de carrés du chant vers le nageur envoûté ; cri et éruption du piège.
//  - Colosse : bulles qui s'échappent des naseaux quand il dort, grand souffle au réveil, onde de choc.
//  - Ambiance : neige marine qui dérive autour du joueur, bulles qui montent.
import * as THREE from 'three';
import { SHAPE, FLAG } from './particles.js';
import { buildModel, disposeModel } from '../entity/models.js';
import { bodyPoints, SEGMENTS, SEGMENT_GAP, LURE_RADIUS } from '../entity/ai-abysses.js';
import {
  leviathanRoarSound, sirenSongSound, sirenScreamSound, abyssRumbleSound, shockSound, dashSound, bigExplosionSound,
} from '../audio/synth.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const TEAL = [0.09, 0.36, 0.36], GLOW = [0.22, 0.94, 0.78], BONE = [0.88, 0.84, 0.72], DEEP = [0.03, 0.13, 0.16];
const PEARL = [0.95, 0.93, 0.98], VIOLET = [0.66, 0.42, 1];
const DEBRIS_MAX = 1200;
const LEV_SCALE = 2.4;
const Z = new THREE.Vector3(0, 0, 1);

export class AbyssFX {
  /** @param o { scene, world: () => World, entities: () => EntityManager, particles, audio, view, player: () => Player } */
  constructor({ scene, world, entities, particles, audio, view, player }) {
    Object.assign(this, { scene, world, entities, particles, audio, view, player });
    this.time = 0;
    this.darkness = 0;          // 0..1 : les eaux noires (lu par main.js pour le brouillard et la lumière)
    this.pulse = 0;             // assombrissement passager (invocation, rugissement)
    this.jobs = [];
    this.meshes = [];
    this.bodies = new Map();    // id du Léviathan → { mob, segs: [model] }
    this.vortices = [];         // maelströms : { x, y, z, t, life, mob }
    this.summon = null;         // invocation en cours : { x, y, z, t }
    this.snow = 0;
    this.lure = 0;
    this.beamGeo = new THREE.BoxGeometry(1, 1, 1);
    // Débris : de vrais cubes (instances) qui tournoient, ralentis par l'eau, qui remontent ou coulent.
    this.debrisMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x000000 });
    this.debris = null;
    this.parts = [];
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
    this.color = new THREE.Color();
  }

  inAbyss() { return this.world?.()?.dimension?.id === 'abysses'; }

  // --- Outils ---------------------------------------------------------------------------------------

  material(color, opacity = 0.9, additive = false) {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color(...color), transparent: true, opacity, depthWrite: false, fog: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
  }

  addMesh(obj, life, fn) {
    this.scene.add(obj);
    this.meshes.push({ obj, t: 0, life, fn });
    fn(0, obj);
    return obj;
  }

  /** Anneau de `n` cubes qui s'élargit de r0 à r1 ; `tilt` : incliné (onde sphérique). */
  ring(x, y, z, { color, r0 = 0.5, r1 = 8, life = 0.9, h = 0.8, n = 56, opacity = 0.95, spin = 0.6, ease = 2, tilt = 0, yaw = 0 } = {}) {
    const mat = this.material(color, opacity, true);
    const inst = new THREE.InstancedMesh(this.beamGeo, mat, n);
    inst.frustumCulled = false;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    const frame = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ'));
    const up = new THREE.Vector3(0, 1, 0);
    return this.addMesh(inst, life, (k) => {
      const e = 1 - (1 - k) ** ease, r = r0 + (r1 - r0) * e;
      const w = (2 * Math.PI * r / n) * 0.7, hh = h * (1 - k * 0.7);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * spin;
        pos.set(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(frame).add({ x, y, z });
        q.setFromAxisAngle(up, -a).premultiply(frame);
        sc.set(0.22 + 0.2 * (1 - k), hh, Math.max(0.08, w));
        inst.setMatrixAt(i, m.compose(pos, q, sc));
      }
      inst.instanceMatrix.needsUpdate = true;
      mat.opacity = opacity * (1 - k * k);
    });
  }

  column(x, y, z, { color, w0 = 0.3, w1 = 1.2, h = 20, life = 1.2, opacity = 0.75, grow = false } = {}) {
    const mesh = new THREE.Mesh(this.beamGeo, this.material(color, opacity, true));
    return this.addMesh(mesh, life, (k) => {
      const w = w0 + (w1 - w0) * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2);
      const hh = grow ? h * Math.min(1, k * 3) : h;
      mesh.scale.set(w, hh, w);
      mesh.position.set(x, y + hh / 2, z);
      mesh.rotation.y = k * 2;
      mesh.material.opacity = opacity * (k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25);
    });
  }

  flash(x, y, z, { color = [1, 1, 1], s0 = 0.5, s1 = 10, life = 0.5, opacity = 0.9 } = {}) {
    const mesh = new THREE.Mesh(this.beamGeo, this.material(color, opacity, true));
    return this.addMesh(mesh, life, (k) => {
      mesh.scale.setScalar(s0 + (s1 - s0) * (1 - (1 - k) ** 3));
      mesh.position.set(x, y, z);
      mesh.rotation.set(k * 1.5, k * 2.2, 0);
      mesh.material.opacity = opacity * (1 - k);
    });
  }

  updateMeshes(dt) {
    this.meshes = this.meshes.filter((e) => {
      e.t += dt;
      const k = Math.min(1, e.t / e.life);
      e.fn(k, e.obj);
      if (k < 1) return true;
      this.scene.remove(e.obj);
      e.obj.material.dispose();
      e.obj.dispose?.();
      return false;
    });
  }

  sq(x, y, z, vx, vy, vz, life, size, c, { alpha = 1, grav = 0, drag = 1, flags = FLAG.FADE | FLAG.SHRINK, grow = 0, shape = SHAPE.SQUARE } = {}) {
    this.particles?.pool?.spawn(x, y, z, vx, vy, vz, life, size * 1.5, c[0], c[1], c[2], alpha, shape, grav, drag, flags, grow);
  }

  /** Bulle carrée qui monte en tremblotant. */
  bubble(x, y, z, vy = rnd(1.5, 3), size = rnd(0.06, 0.14), life = rnd(1.2, 2.4), vx = 0, vz = 0) {
    this.sq(x, y, z, vx + rnd(-0.2, 0.2), vy, vz + rnd(-0.2, 0.2), life, size, [0.75, 0.95, 1], { alpha: 0.85, grav: -0.6, drag: 0.6, flags: FLAG.FADE, shape: SHAPE.CUBE_BUBBLE });
  }

  sound(name, recipe, params, pos, o = {}) {
    this.audio?.play?.(name, recipe, params, { category: 'creatures', x: pos.x, y: pos.y, z: pos.z, priority: 7, maxDistance: 128, burst: [1, 0.05], ...o });
  }

  later(delay, fn) { this.jobs.push({ at: this.time + delay, fn }); }

  shake(k) { this.view?.springs?.shake?.kick?.(k); }

  // --- Débris en cubes -------------------------------------------------------------------------------

  ensureDebris() {
    if (this.debris) return;
    this.debris = new THREE.InstancedMesh(this.beamGeo, this.debrisMat, DEBRIS_MAX);
    this.debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.debris.frustumCulled = false;
    this.debris.count = 0;
    this.debris.setColorAt(0, this.color.setRGB(1, 1, 1));
    this.scene.add(this.debris);
  }

  /** Un cube de débris : couleur `c` (0..1), lumineux si `glow` (couleur forcée, insensible à l'ombre). */
  shard(x, y, z, vx, vy, vz, size, c, { life = rnd(1.6, 2.8), grav = -0.8, glow = false } = {}) {
    this.ensureDebris();
    if (this.parts.length >= DEBRIS_MAX) this.parts.shift();
    this.parts.push({
      x, y, z, vx, vy, vz, size, life, t: 0, grav, c: glow ? c.map((v) => Math.min(1, v * 1.6)) : c,
      rx: rnd(0, 6), ry: rnd(0, 6), sx: rnd(-6, 6), sy: rnd(-6, 6),
    });
  }

  /** Gerbe sphérique de `n` cubes. */
  burst(x, y, z, n, palette, { speed = 6, size = [0.12, 0.34], up = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), s = Math.sqrt(1 - u * u), v = rnd(0.4, 1) * speed;
      const c = palette[i % palette.length];
      this.shard(x, y, z, Math.cos(a) * s * v, u * v + up, Math.sin(a) * s * v, rnd(size[0], size[1]), c, { glow: c === GLOW || c === PEARL });
    }
  }

  updateDebris(dt) {
    if (!this.debris) return;
    const m4 = this.m4, q = this.q, e = this.e, v = this.v, s = this.s;
    let n = 0;
    this.parts = this.parts.filter((p) => (p.t += dt) < p.life);
    const drag = Math.exp(-dt * 1.4);
    for (const p of this.parts) {
      p.vx *= drag; p.vy = p.vy * drag - p.grav * dt; p.vz *= drag;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.rx += p.sx * dt; p.ry += p.sy * dt;
      const k = p.t / p.life, sz = p.size * (k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1);
      q.setFromEuler(e.set(p.rx, p.ry, 0));
      m4.compose(v.set(p.x, p.y, p.z), q, s.set(sz, sz, sz));
      this.debris.setMatrixAt(n, m4);
      this.debris.setColorAt(n, this.color.setRGB(p.c[0], p.c[1], p.c[2]));
      n++;
    }
    this.debris.count = n;
    this.debris.instanceMatrix.needsUpdate = true;
    if (this.debris.instanceColor) this.debris.instanceColor.needsUpdate = true;
  }

  // --- Corps du Léviathan ------------------------------------------------------------------------------

  buildBody(mob) {
    const segs = [];
    for (let i = 0; i < SEGMENTS; i++) {
      const model = buildModel(i === SEGMENTS - 1 ? 'leviathan_queue' : 'leviathan_anneau');
      model.group.visible = false;
      this.scene.add(model.group);
      segs.push(model);
    }
    const body = { mob, segs, phase: Math.random() * 6 };
    this.bodies.set(mob.id, body);
    return body;
  }

  disposeBody(body) {
    for (const s of body.segs) disposeModel(s);
    body.segs = [];
  }

  /** Points du corps (on part de la position affichée de la tête, pour qu'il n'y ait pas d'à-coups). */
  points(mob) {
    const g = mob.model?.group?.position;
    const head = g ? { x: g.x, y: g.y + mob.spec.height / 2, z: g.z } : null;
    const trail = head ? [head, ...mob.trail] : mob.trail;
    return bodyPoints(trail, 0, SEGMENTS, SEGMENT_GAP);
  }

  updateBodies(dt) {
    const mobs = this.entities?.()?.mobs ?? [];
    const seen = new Set();
    for (const mob of mobs) {
      if (!mob.base?.leviathan || mob.dead || mob.removed) continue;
      seen.add(mob.id);
      const body = this.bodies.get(mob.id) ?? this.buildBody(mob);
      const pts = this.points(mob);
      const light = mob.model?.material?.color?.r ?? 0.8;
      body.segs.forEach((seg, i) => {
        const p = pts[i];
        const g = seg.group;
        if (!p) { g.visible = false; return; }
        g.visible = true;
        const taper = 1 - (i / (SEGMENTS + 2)) * 0.55;
        g.position.set(p.x, p.y - 0.95 * LEV_SCALE * taper * 0.45, p.z);
        const d = this.v.set(p.dir.x, p.dir.y, p.dir.z);
        if (d.lengthSq() > 1e-6) g.quaternion.setFromUnitVectors(Z, d.normalize());
        g.rotateZ(Math.sin(this.time * 2 + i * 0.6 + body.phase) * 0.12);
        const w = LEV_SCALE * taper;
        g.scale.set(w, w, i === SEGMENTS - 1 ? w : (SEGMENT_GAP * 1.08) / 1.0);
        seg.material.color.setScalar(light);
        // Les anneaux s'éclairent de leurs propres rayures (lueur qui court le long du corps).
        seg.material.emissiveIntensity = (seg.emissiveBase ?? 1) * (0.85 + 0.35 * Math.max(0, Math.sin(this.time * 3 - i * 0.7)));
        const s = { walk: 0, amount: 1, time: this.time + i * 0.4, attack: 1 };
        // Ailerons et dorsale : animateAbyss via leviathan_corps.
        animateBody(seg, s);
      });
      // Sillage : la charge laisse une traînée de bulles derrière la tête et le long du corps.
      if (mob.dashing || mob.levState === 'emerge') {
        const p = mob.position;
        for (let k = 0; k < 4; k++) this.bubble(p.x + rnd(-1.5, 1.5), p.y + rnd(0, 2.5), p.z + rnd(-1.5, 1.5), rnd(0.5, 2), rnd(0.1, 0.22));
        for (const q of pts) if (Math.random() < 0.25) this.bubble(q.x + rnd(-1, 1), q.y + rnd(-1, 1), q.z + rnd(-1, 1), rnd(0.5, 1.5), rnd(0.08, 0.18));
      }
    }
    for (const [id, body] of this.bodies) {
      if (seen.has(id)) continue;
      if (!body.dying) this.disposeBody(body);
      this.bodies.delete(id);
    }
  }

  // --- Événements -----------------------------------------------------------------------------------

  /** La Conque posée sur l'autel : la fosse s'éveille (le Léviathan émerge `delay` s plus tard). */
  onSummon(e) {
    const delay = e.delay ?? 4;
    this.summon = { x: e.x, y: e.y, z: e.z, t: 0, dur: delay };
    this.sound('abysses:grondement', abyssRumbleSound, { duration: delay + 1 }, e, { maxDistance: 160 });
    this.column(e.x, e.y, e.z, { color: GLOW, w0: 0.3, w1: 2.4, h: 70, life: delay + 0.6, opacity: 0.5, grow: true });
    this.column(e.x, e.y, e.z, { color: [1, 1, 1], w0: 0.1, w1: 0.7, h: 70, life: delay + 0.6, opacity: 0.8, grow: true });
    for (let i = 0; i < 5; i++) this.later(i * 0.7, () => this.ring(e.x, e.y + 0.1, e.z, { color: i % 2 ? GLOW : VIOLET, r0: 2, r1: 34, life: 1.6, h: 1.2, n: 96 }));
    this.flash(e.x, e.y + 1.5, e.z, { color: GLOW, s0: 0.5, s1: 5, life: 0.6 });
  }

  updateSummon(dt) {
    const s = this.summon;
    if (!s) return;
    s.t += dt;
    const k = Math.min(1, s.t / s.dur);
    this.pulse = Math.max(this.pulse, 0.55 * k);
    if (Math.random() < dt * 6) this.shake(0.12 + 0.35 * k);
    // Geysers de bulles en spirale, de plus en plus nombreux, depuis le fond de la fosse.
    const n = Math.floor(4 + k * 18);
    for (let i = 0; i < n; i++) {
      const a = this.time * 1.6 + (i / n) * Math.PI * 2, r = 8 + (i % 4) * 6 + Math.sin(this.time + i) * 2;
      this.bubble(s.x + Math.cos(a) * r, s.y - 3 + rnd(0, 1), s.z + Math.sin(a) * r, rnd(4, 9), rnd(0.08, 0.2), rnd(1.5, 3));
    }
    // Des fragments du fond qui se détachent et montent.
    if (Math.random() < dt * 10 * k) {
      const a = rnd(0, Math.PI * 2), r = rnd(4, 30);
      this.shard(s.x + Math.cos(a) * r, s.y - 3, s.z + Math.sin(a) * r, 0, rnd(1, 4), 0, rnd(0.15, 0.4), Math.random() < 0.7 ? DEEP : TEAL, { life: 3 });
    }
    if (s.t >= s.dur) this.summon = null;
  }

  /** Phase 1 : il émerge ; phase 2 : les eaux deviennent noires. */
  onBoss(e) {
    const p = e.mob?.position ?? e;
    if (e.phase === 1) {
      this.sound('abysses:emergence', leviathanRoarSound, { big: true }, p, { maxDistance: 200 });
      this.shake(1.8);
      this.flash(p.x, p.y + 2, p.z, { color: [1, 1, 1], s0: 1, s1: 18, life: 0.7 });
      this.flash(p.x, p.y + 2, p.z, { color: GLOW, s0: 2, s1: 30, life: 1.1, opacity: 0.5 });
      for (let i = 0; i < 4; i++) this.later(i * 0.18, () => this.ring(p.x, p.y + 1, p.z, { color: [GLOW, [1, 1, 1], TEAL, VIOLET][i], r0: 1, r1: 30 + i * 6, life: 1.4, h: 1.6, n: 96, tilt: i * 0.35 }));
      this.burst(p.x, p.y + 1.5, p.z, 160, [TEAL, DEEP, GLOW, BONE], { speed: 12, size: [0.15, 0.45], up: 3 });
      for (let i = 0; i < 260; i++) this.bubble(p.x + rnd(-4, 4), p.y + rnd(-2, 3), p.z + rnd(-4, 4), rnd(3, 10), rnd(0.1, 0.3), rnd(1.5, 3), rnd(-3, 3), rnd(-3, 3));
      return;
    }
    if (e.phase === 2) {
      this.sound('abysses:phase2', leviathanRoarSound, { big: true }, p, { maxDistance: 200 });
      this.shake(1.2);
      this.flash(p.x, p.y + 2, p.z, { color: [0.05, 0.05, 0.08], s0: 4, s1: 60, life: 1.6, opacity: 0.6 });
      for (let i = 0; i < 3; i++) this.later(i * 0.25, () => this.ring(p.x, p.y + 1.5, p.z, { color: i === 1 ? [1, 0.25, 0.35] : GLOW, r0: 1, r1: 26, life: 1.2, h: 1.4, n: 80, tilt: Math.PI / 2, yaw: i * 1.05 }));
      this.burst(p.x, p.y + 2, p.z, 90, [DEEP, [0.02, 0.02, 0.03], GLOW], { speed: 10 });
    }
  }

  onRoar(e) {
    const m = e.mob, p = m?.position ?? e;
    this.sound('abysses:rugissement', leviathanRoarSound, { big: !!e.big }, p, { maxDistance: 160 });
    this.shake(e.big ? 1.2 : 0.6);
    this.pulse = Math.max(this.pulse, 0.3);
    const yaw = m ? m.yaw : 0;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const mx = p.x + fx * 4, my = p.y + 1.6, mz = p.z + fz * 4;
    // Onde sphérique : trois anneaux qui se croisent devant la gueule.
    for (let i = 0; i < 3; i++) this.ring(mx, my, mz, { color: i === 0 ? [1, 1, 1] : GLOW, r0: 0.8, r1: 14 + i * 3, life: 0.9 + i * 0.1, h: 0.6, n: 64, tilt: Math.PI / 2, yaw: yaw + (i - 1) * 0.9 });
    for (let i = 0; i < 60; i++) this.bubble(mx, my, mz, rnd(-1, 2), rnd(0.08, 0.2), rnd(0.8, 1.6), fx * rnd(4, 12) + rnd(-3, 3), fz * rnd(4, 12) + rnd(-3, 3));
  }

  onCharge(e) {
    this.sound('abysses:charge', dashSound, {}, e);
    this.shake(0.3);
  }

  onMaelstrom(e) {
    this.vortices.push({ x: e.x, y: e.y, z: e.z, t: 0, life: (e.ticks ?? 120) / 20, mob: e.mob });
    this.sound('abysses:maelstrom', abyssRumbleSound, { duration: (e.ticks ?? 120) / 20 }, e, { maxDistance: 128 });
  }

  updateVortices(dt) {
    this.vortices = this.vortices.filter((v) => {
      v.t += dt;
      const pl = this.player?.();
      // Le tourbillon suit le centre fixé par le Léviathan (mob.vortex), sinon le joueur.
      const c = v.mob?.vortex ?? (pl ? pl.position : v);
      const k = Math.min(1, v.t / 0.8) * (v.t > v.life - 0.8 ? Math.max(0, (v.life - v.t) / 0.8) : 1);
      // Entonnoir : des carrés qui tournent sur des cercles de rayon croissant avec la hauteur.
      for (let i = 0; i < 26 * k; i++) {
        const h = rnd(-6, 10), r = 2.5 + (h + 6) * 0.8 + rnd(-0.5, 0.5);
        const a = rnd(0, Math.PI * 2), w = 7 / Math.max(2, r);
        const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
        this.sq(x, c.y + h, z, -Math.sin(a) * w * r, rnd(-0.5, 0.5), Math.cos(a) * w * r, rnd(0.4, 0.8), rnd(0.06, 0.14),
          Math.random() < 0.3 ? GLOW : Math.random() < 0.5 ? [0.7, 0.9, 1] : TEAL, { drag: 0.2, flags: FLAG.FADE, shape: Math.random() < 0.5 ? SHAPE.CUBE_BUBBLE : SHAPE.SQUARE });
      }
      if (Math.random() < dt * 3) this.ring(c.x, c.y - 4, c.z, { color: GLOW, r0: 18, r1: 2, life: 0.9, h: 0.5, n: 48, spin: 3, ease: 1, opacity: 0.6 * k });
      if (Math.random() < dt * 2) this.shake(0.15);
      return v.t < v.life;
    });
  }

  /** Mort du Léviathan : les anneaux éclatent de la queue vers la tête, puis la lumière revient. */
  onDeath(e) {
    const body = [...this.bodies.values()].find((b) => b.mob === e.mob) ?? null;
    const head = { x: e.x, y: e.y + 2, z: e.z };
    this.sound('abysses:agonie', leviathanRoarSound, { big: true }, head, { maxDistance: 200 });
    this.shake(1);
    this.pulse = 0.7;
    if (body) {
      body.dying = true;
      const segs = body.segs.slice();
      const order = segs.map((s, i) => i).reverse();
      order.forEach((i, n) => {
        this.later(0.25 + n * 0.14, () => {
          const g = segs[i].group;
          if (!g.visible) return;
          const p = g.position, w = g.scale.x;
          this.burst(p.x, p.y + w * 0.4, p.z, 46, [TEAL, TEAL, DEEP, GLOW, BONE], { speed: 5 + w * 2, size: [0.1 * w, 0.22 * w], up: 1.5 });
          this.flash(p.x, p.y + w * 0.4, p.z, { color: GLOW, s0: w * 0.5, s1: w * 2.2, life: 0.35, opacity: 0.8 });
          for (let k = 0; k < 20; k++) this.bubble(p.x + rnd(-w, w), p.y + rnd(0, w), p.z + rnd(-w, w), rnd(2, 5), rnd(0.1, 0.2));
          this.sound('abysses:anneau', shockSound, {}, p, { maxDistance: 96 });
          this.shake(0.25);
          g.visible = false;
        });
      });
      this.later(0.4 + SEGMENTS * 0.14 + 0.2, () => this.disposeBody(body));
    }
    // Finale : la tête éclate, colonne de lumière, anneaux sur toute la fosse, pluie de perles.
    const t0 = 0.35 + SEGMENTS * 0.14;
    this.later(t0, () => {
      this.sound('abysses:finale', bigExplosionSound, {}, head, { maxDistance: 200 });
      this.shake(2);
      this.burst(head.x, head.y, head.z, 220, [TEAL, GLOW, BONE, DEEP, PEARL], { speed: 14, size: [0.18, 0.5], up: 2 });
      this.flash(head.x, head.y, head.z, { color: [1, 1, 1], s0: 2, s1: 26, life: 0.8 });
      this.flash(head.x, head.y, head.z, { color: GLOW, s0: 4, s1: 44, life: 1.4, opacity: 0.5 });
      this.column(head.x, head.y - 6, head.z, { color: GLOW, w0: 6, w1: 0.5, h: 140, life: 3, opacity: 0.55 });
      this.column(head.x, head.y - 6, head.z, { color: [1, 1, 1], w0: 2, w1: 0.2, h: 140, life: 3, opacity: 0.85 });
      for (let i = 0; i < 3; i++) this.later(i * 0.3, () => this.ring(head.x, head.y - 1, head.z, { color: [GLOW, PEARL, VIOLET][i], r0: 2, r1: 60, life: 1.8, h: 2, n: 128 }));
      for (let i = 0; i < 400; i++) this.bubble(head.x + rnd(-6, 6), head.y + rnd(-4, 4), head.z + rnd(-6, 6), rnd(3, 12), rnd(0.1, 0.32), rnd(2, 4), rnd(-4, 4), rnd(-4, 4));
      this.pulse = 0;
      this.darkness = Math.min(this.darkness, 0.2);
      // Pluie de perles : des cubes nacrés lumineux qui retombent lentement sur la fosse.
      for (let b = 0; b < 8; b++) {
        this.later(0.6 + b * 0.3, () => {
          for (let i = 0; i < 30; i++) {
            const a = rnd(0, Math.PI * 2), r = rnd(0, 26);
            this.shard(head.x + Math.cos(a) * r, head.y + rnd(12, 22), head.z + Math.sin(a) * r, 0, rnd(-1, 0), 0, rnd(0.12, 0.22), Math.random() < 0.7 ? PEARL : GLOW, { glow: true, grav: 0.6, life: rnd(4, 6) });
          }
        });
      }
    });
  }

  onSirenSong(e) {
    this.sound('abysses:chant', sirenSongSound, { step: (e.mob?.id ?? 0) % 5 }, e, { maxDistance: 48 });
    this.lure = 1.2;
    for (let i = 0; i < 12; i++) this.sq(e.x, e.y, e.z, rnd(-1.5, 1.5), rnd(0.5, 2), rnd(-1.5, 1.5), rnd(1.4, 2.4), rnd(0.12, 0.2), i % 3 ? [0.55, 1, 0.9] : [1, 0.8, 0.95], { flags: FLAG.FADE, shape: SHAPE.RUNE + ((40 + (i % 4)) & 63) / 64 + 1 / 256 });
  }

  /** Ruban du chant : de chaque sirène qui charme, un flot de carrés vers le nageur. */
  updateLure(dt) {
    const pl = this.player?.();
    if (!pl) return;
    const mobs = this.entities?.()?.mobs ?? [];
    for (const m of mobs) {
      if (!m.luring || !m.alive) continue;
      const p = m.position, q = pl.position;
      const dx = q.x - p.x, dy = q.y + 1.4 - (p.y + 1.6), dz = q.z - p.z, d = Math.hypot(dx, dy, dz);
      if (d > LURE_RADIUS + 4 || Math.random() > dt * 30) continue;
      const k = Math.random(), wob = Math.sin(this.time * 3 + k * 8) * 0.6;
      const x = p.x + dx * k + wob * (-dz / d), y = p.y + 1.6 + dy * k + Math.sin(this.time * 2 + k * 6) * 0.4, z = p.z + dz * k + wob * (dx / d);
      this.sq(x, y, z, -dx / d * 2, -dy / d * 2, -dz / d * 2, rnd(0.5, 0.9), rnd(0.05, 0.09), Math.random() < 0.5 ? [0.5, 1, 0.9] : [1, 0.75, 0.95], { flags: FLAG.FADE, alpha: 0.85 });
    }
  }

  onSirenReveal(e) {
    this.sound('abysses:cri', sirenScreamSound, {}, e, { maxDistance: 64 });
    this.shake(0.5);
    this.flash(e.x, e.y + 1.6, e.z, { color: [1, 0.2, 0.25], s0: 0.4, s1: 4, life: 0.4 });
    this.ring(e.x, e.y + 1.6, e.z, { color: [1, 0.25, 0.3], r0: 0.5, r1: 8, life: 0.6, h: 0.4, n: 40, tilt: Math.PI / 2, yaw: e.mob?.yaw ?? 0 });
    for (let i = 0; i < 40; i++) this.sq(e.x, e.y + 1.6, e.z, rnd(-5, 5), rnd(-3, 5), rnd(-5, 5), rnd(0.5, 1), rnd(0.06, 0.12), i % 2 ? [1, 0.2, 0.25] : [0.1, 0.1, 0.12]);
  }

  onTrap(e) {
    this.shake(0.8);
    this.sound('abysses:piege', shockSound, {}, e, { maxDistance: 64 });
    this.burst(e.x, e.y, e.z, 90, [[0.42, 0.42, 0.36], [0.3, 0.32, 0.3], DEEP, TEAL], { speed: 8, size: [0.15, 0.4], up: 3 });
    this.ring(e.x, e.y, e.z, { color: [1, 0.3, 0.35], r0: 1, r1: 12, life: 0.9, h: 1, n: 56 });
    for (let i = 0; i < 80; i++) this.bubble(e.x + rnd(-3, 3), e.y + rnd(0, 2), e.z + rnd(-3, 3), rnd(3, 7));
  }

  onColossusWake(e) {
    const m = e.mob, p = e;
    this.sound('abysses:colosse', abyssRumbleSound, { duration: 2 }, p, { maxDistance: 96 });
    this.shake(0.6);
    const yaw = m?.yaw ?? 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let i = 0; i < 120; i++) this.bubble(p.x + fx * 3.5 + rnd(-1, 1), p.y + 1.5 + rnd(-0.5, 0.5), p.z + fz * 3.5 + rnd(-1, 1), rnd(1, 5), rnd(0.1, 0.25), rnd(1.5, 3), fx * rnd(2, 8), fz * rnd(2, 8));
    this.burst(p.x, p.y + 0.5, p.z, 40, [[0.36, 0.35, 0.28], [0.25, 0.27, 0.22]], { speed: 4, size: [0.1, 0.3], up: 2 }); // la vase qui retombe de son dos
  }

  onColossusWindup(e) {
    for (let i = 0; i < 60; i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(4, 8);
      const sx = e.x + Math.cos(a) * r, sz = e.z + Math.sin(a) * r, sy = e.y + rnd(0, 4);
      this.sq(sx, sy, sz, (e.x - sx) / 1.2, (e.y + 3 - sy) / 1.2, (e.z - sz) / 1.2, 1.2, rnd(0.06, 0.12), i % 2 ? [1, 0.65, 0.3] : [0.8, 0.9, 1], { drag: 0, flags: FLAG.FADE });
    }
    this.ring(e.x, e.y + 0.1, e.z, { color: [1, 0.6, 0.25], r0: 8, r1: 1, life: 1.3, h: 0.5, n: 48, ease: 1, spin: 1.5 });
  }

  onColossusSlam(e) {
    const R = (e.radius ?? 7) + 1;
    this.sound('abysses:onde', shockSound, {}, e, { maxDistance: 96 });
    this.shake(1.2);
    this.ring(e.x, e.y + 0.1, e.z, { color: [1, 0.6, 0.25], r0: 1, r1: R, life: 0.6, h: 2, n: 72 });
    this.later(0.1, () => this.ring(e.x, e.y + 0.1, e.z, { color: [1, 1, 1], r0: 1, r1: R * 0.85, life: 0.55, h: 1, n: 64, spin: -0.6 }));
    this.burst(e.x, e.y + 0.3, e.z, 70, [[0.36, 0.35, 0.28], [0.22, 0.26, 0.24], [1, 0.62, 0.3]], { speed: 9, size: [0.12, 0.32], up: 4 });
    for (let i = 0; i < 80; i++) this.bubble(e.x + rnd(-R, R), e.y + rnd(0, 1), e.z + rnd(-R, R), rnd(2, 6));
  }

  onStalkerSeen(e) {
    // Les deux yeux s'allument un instant, puis il recule dans le noir.
    for (const s of [-1, 1]) this.sq(e.x + s * 0.2, e.y + 0.5, e.z, 0, 0, 0, 0.35, 0.18, [0.5, 1, 0.95], { flags: FLAG.FADE, shape: SHAPE.GLOW });
  }

  onBite(e) {
    for (let i = 0; i < 14; i++) this.sq(e.x, e.y + 0.6, e.z, rnd(-2, 2), rnd(-1, 2), rnd(-2, 2), rnd(0.3, 0.6), rnd(0.05, 0.09), i % 2 ? [0.6, 0.05, 0.08] : [0.75, 0.95, 1]);
  }

  onSting(e) {
    for (let i = 0; i < 10; i++) this.sq(e.x + rnd(-0.4, 0.4), e.y + rnd(-0.5, 0.5), e.z + rnd(-0.4, 0.4), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(0.3, 0.6), rnd(0.05, 0.08), i % 2 ? [0.42, 0.94, 1] : [0.9, 0.5, 0.85], { flags: FLAG.FADE, shape: SHAPE.GLOW });
  }

  // --- Ambiance --------------------------------------------------------------------------------------

  updateAmbience(dt, c) {
    // Neige marine : flocons blancs qui descendent lentement autour du joueur.
    this.snow += dt * 40;
    while (this.snow >= 1) {
      this.snow--;
      const x = c.x + rnd(-14, 14), y = c.y + rnd(-6, 12), z = c.z + rnd(-14, 14);
      this.sq(x, y, z, rnd(-0.1, 0.1), rnd(-0.35, -0.1), rnd(-0.1, 0.1), rnd(3, 6), rnd(0.02, 0.045), [0.85, 0.9, 0.88], { alpha: 0.7, flags: FLAG.FADE | FLAG.WATER_ONLY });
    }
    // Colosses endormis : un chapelet de bulles s'échappe de leurs naseaux à chaque expiration.
    const mobs = this.entities?.()?.mobs ?? [];
    for (const m of mobs) {
      if (!m.asleep || !m.alive) continue;
      const p = m.position;
      if (Math.abs(p.x - c.x) > 48 || Math.abs(p.z - c.z) > 48) continue;
      const breath = Math.sin(this.time * 0.9 + m.id);
      if (breath > 0.85 && Math.random() < dt * 12) {
        const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw);
        this.bubble(p.x + fx * 3.6 + rnd(-0.3, 0.3), p.y + 1.6, p.z + fz * 3.6 + rnd(-0.3, 0.3), rnd(1, 2), rnd(0.08, 0.16));
      }
    }
  }

  // --- Image -------------------------------------------------------------------------------------------

  update(dt, center) {
    this.time += dt;
    if (this.jobs.length) {
      const due = this.jobs.filter((j) => j.at <= this.time);
      this.jobs = this.jobs.filter((j) => j.at > this.time);
      for (const j of due) j.fn();
    }
    const here = this.inAbyss();
    if (here) {
      this.updateBodies(dt);
      this.updateSummon(dt);
      this.updateVortices(dt);
      this.updateLure(dt);
      if (center) this.updateAmbience(dt, center);
    } else if (this.bodies.size) {
      for (const b of this.bodies.values()) this.disposeBody(b);
      this.bodies.clear();
    }
    // Les eaux noires : phase 2 du Léviathan, invocation, rugissements.
    const boss = here ? (this.entities?.()?.mobs ?? []).find((m) => m.base?.leviathan && m.alive && m.enraged) : null;
    const target = Math.max(boss ? 0.82 : 0, this.pulse);
    this.darkness += (target - this.darkness) * Math.min(1, dt * (target > this.darkness ? 1.2 : 0.5));
    this.pulse = Math.max(0, this.pulse - dt * 0.25);
    this.lure = Math.max(0, this.lure - dt);
    this.updateMeshes(dt);
    this.updateDebris(dt);
  }

  /** Objets à préchauffer : un anneau du Léviathan, des débris. */
  warmObjects() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(this.beamGeo, this.debrisMat));
    return g;
  }
}

/** Anime un anneau du corps (ailerons, dorsale). */
function animateBody(model, s) {
  const P = model.parts;
  if (P.finL) {
    P.finL.rotation.z = -0.35 + Math.sin(s.time * 2.2) * 0.3;
    P.finR.rotation.z = 0.35 - Math.sin(s.time * 2.2) * 0.3;
  }
  if (P.dorsal) P.dorsal.rotation.y = Math.sin(s.time * 2.6) * 0.15;
}

export function bindAbyssFX(events, fx) {
  const offs = [
    events.on('abysses:summon', (e) => fx.onSummon(e)),
    events.on('abysses:boss', (e) => fx.onBoss(e)),
    events.on('abysses:roar', (e) => fx.onRoar(e)),
    events.on('abysses:charge', (e) => fx.onCharge(e)),
    events.on('abysses:maelstrom', (e) => fx.onMaelstrom(e)),
    events.on('abysses:siren_song', (e) => fx.onSirenSong(e)),
    events.on('abysses:siren_reveal', (e) => fx.onSirenReveal(e)),
    events.on('abysses:trap', (e) => fx.onTrap(e)),
    events.on('abysses:colossus_wake', (e) => fx.onColossusWake(e)),
    events.on('abysses:colossus_windup', (e) => fx.onColossusWindup(e)),
    events.on('abysses:colossus_slam', (e) => fx.onColossusSlam(e)),
    events.on('abysses:stalker_seen', (e) => fx.onStalkerSeen(e)),
    events.on('abysses:bite', (e) => fx.onBite(e)),
    events.on('abysses:sting', (e) => fx.onSting(e)),
    events.on('mob:death', (e) => { if (e.type === 'leviathan') fx.onDeath(e); }),
  ];
  return () => offs.forEach((f) => f());
}
