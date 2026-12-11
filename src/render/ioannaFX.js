// Effets de la Scène d'Ιωάννα (src/gameplay/ioanna.js), tout en carrés et en voxels.
//
//  - Socles : au-dessus d'un socle vide, le fantôme translucide de la clé attendue tourne lentement (on
//    sait ainsi quelle clé va où) ; au-dessus d'un socle rempli, la vraie clé en voxels (render/ioannaVoxels.js)
//    tourne, flotte et luit dans une colonne de lumière à sa couleur, des carrés montent autour.
//  - Clé posée : la clé tombe du ciel en tournoyant sur son socle, anneau de carrés au sol, gerbe d'étincelles,
//    carillon dont la note monte d'une clé à l'autre.
//  - Neuf clés : la cérémonie. Chaque clé, l'une après l'autre, lance un faisceau de carrés vers le centre de
//    la Scène (carillon à chaque fois) ; les faisceaux convergent en une colonne qui grossit, puis un éclair,
//    une onde de choc carrée et la Grande Diva apparaît dans une pluie de pétales et d'étoiles.
//  - Note sifflée : élan (les carrés convergent vers la Diva), puis une onde circulaire qui s'étend au sol,
//    des barres verticales qui vibrent sur son passage, la caméra tremble.
//  - Phase 2 : couronne de carrés rouges et lilas qui jaillit ; rideau (victoire) : feu d'artifice aux
//    couleurs des neuf biomes, pendant plusieurs secondes ; bulle de Glinda qui éclate : anneau irisé.
//  - Collector trouvé (src/gameplay/achievements.js) : une vitrine de carrés de verre rose se referme autour du
//    joueur, s'illumine, puis vole en éclats ; une spirale aux couleurs de l'objet monte, un carillon joue autant
//    de notes que de collectors réunis. Le neuvième : neuf colonnes aux couleurs des biomes et un bouquet final.
import * as THREE from 'three';
import { SOCLES, SCENE_Y } from '../world/IoannaGenerator.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { keyVoxelGeometry } from './ioannaVoxels.js';
import { SHAPE, FLAG } from './particles.js';
import { ioannaChimeSound, whistleNoteSound, ioannaImpactSound } from '../audio/synth.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const hexRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/** Couleur assez claire pour briller dans le ciel (un masque de latex noir donne des éclats gris perle). */
const bright = (c) => {
  const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  return l >= 0.45 ? c : c.map((v) => v + (1 - v) * (0.45 - l) / (1 - l + 1e-6) * 1.2);
};
const SCAN_EVERY = 0.4;
const RANGE = 96;
export const FALL_TIME = 0.7;        // la clé tombe sur son socle
export const BEAM_STEP = 0.45;       // délai entre deux faisceaux de la cérémonie
const KEY_HOVER = 1.45;              // hauteur de la clé au-dessus du dessus du socle

/** Couleurs { metal, gem } (0..1) de la clé d'un biome. */
export function keyColors(biome) {
  const ic = getItem(`cle_${biome}`)?.icon ?? { color: '#f6d24a', spots: '#ffffff' };
  return { metalHex: ic.color, gemHex: ic.spots, metal: hexRgb(ic.color), gem: hexRgb(ic.spots) };
}

export class IoannaFX {
  /** @param o { scene, world: () => World, entities: () => EntityManager, particles, audio, view } */
  constructor({ scene, world, entities, particles, audio, view }) {
    Object.assign(this, { scene, world, entities, particles, audio, view });
    this.time = 0;
    this.timer = 0;
    this.keys = new Map();      // biome → { group, mesh, ghost, beam, filled, x, y, z, fall }
    this.jobs = [];             // effets programmés : { at, fn }
    this.waves = [];            // ondes de note sifflée : { x, y, z, r, max, enraged }
    this.ceremony = null;       // { t, socles }
    this.keyMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.ghostMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false, fog: false });
    this.beamGeo = new THREE.BoxGeometry(1, 1, 1);
    this.meshes = [];           // effets en volume : { obj, t, life, fn(k, obj) }
  }

  // --- Effets en volume (cubes pleins, couleurs franches : lisibles même sur le marbre clair) --------

  material(color, opacity = 0.9) {
    return new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, opacity, depthWrite: false, fog: false });
  }

  addMesh(obj, life, fn) {
    this.scene.add(obj);
    this.meshes.push({ obj, t: 0, life, fn });
    fn(0, obj);
    return obj;
  }

  /** Anneau de `n` cubes qui s'élargit de r0 à r1 en `life` s, en s'amincissant et s'effaçant. */
  ring(x, y, z, { color, r0 = 0.5, r1 = 8, life = 0.9, h = 0.8, n = 56, opacity = 0.95, spin = 0.6, ease = 2 } = {}) {
    const mat = this.material(color, opacity);
    const inst = new THREE.InstancedMesh(this.beamGeo, mat, n);
    inst.frustumCulled = false;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    return this.addMesh(inst, life, (k) => {
      const e = 1 - (1 - k) ** ease, r = r0 + (r1 - r0) * e;
      const w = (2 * Math.PI * r / n) * 0.7, hh = h * (1 - k * 0.7);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * spin;
        pos.set(x + Math.cos(a) * r, y + hh / 2, z + Math.sin(a) * r);
        q.setFromAxisAngle(up, -a);
        sc.set(0.22 + 0.2 * (1 - k), hh, Math.max(0.08, w));
        inst.setMatrixAt(i, m.compose(pos, q, sc));
      }
      inst.instanceMatrix.needsUpdate = true;
      mat.opacity = opacity * (1 - k * k);
    });
  }

  /** Colonne de lumière carrée : largeur w0 → w1, hauteur h, s'efface en fin de vie. */
  column(x, y, z, { color, w0 = 0.3, w1 = 1.2, h = 20, life = 1.2, opacity = 0.75, grow = false } = {}) {
    const mesh = new THREE.Mesh(this.beamGeo, this.material(color, opacity));
    return this.addMesh(mesh, life, (k) => {
      const w = w0 + (w1 - w0) * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2);
      const hh = grow ? h * Math.min(1, k * 3) : h;
      mesh.scale.set(w, hh, w);
      mesh.position.set(x, y + hh / 2, z);
      mesh.rotation.y = k * 2;
      mesh.material.opacity = opacity * (k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25);
    });
  }

  /** Faisceau plein entre deux points (clé → centre), épaisseur qui pulse. */
  beam(a, b, { color, thick = 0.22, life = 2, opacity = 0.85 } = {}) {
    const mesh = new THREE.Mesh(this.beamGeo, this.material(color, opacity));
    const from = new THREE.Vector3(a.x, a.y, a.z), to = new THREE.Vector3(b.x, b.y, b.z);
    const dir = to.clone().sub(from), len = dir.length();
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
    return this.addMesh(mesh, life, (k) => {
      const reach = Math.min(1, k * 5);                                   // le faisceau part de la clé
      const t = thick * (1 + 0.35 * Math.sin(k * life * 18)) * (k > 0.85 ? (1 - k) / 0.15 : 1);
      mesh.scale.set(Math.max(0.01, t), Math.max(0.01, t), Math.max(0.01, len * reach));
      mesh.position.copy(from).addScaledVector(dir, reach / 2);
      mesh.rotateZ(0.05);
    });
  }

  /** Cube de lumière qui gonfle et s'efface (éclair). */
  flash(x, y, z, { color = [1, 1, 1], s0 = 0.5, s1 = 10, life = 0.5, opacity = 0.9 } = {}) {
    const mesh = new THREE.Mesh(this.beamGeo, this.material(color, opacity));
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

  sound(name, recipe, params, pos, o = {}) {
    this.audio?.play?.(name, recipe, params, { category: 'blocs', x: pos.x, y: pos.y, z: pos.z, priority: 6, maxDistance: 96, burst: [1, 0.05], ...o });
  }

  later(delay, fn) { this.jobs.push({ at: this.time + delay, fn }); }

  shake(k) { this.view?.springs?.shake?.kick?.(k); }

  // --- Socles --------------------------------------------------------------------------------------

  inIoanna() { return this.world?.()?.dimension?.id === 'ioanna'; }

  scan(center) {
    const w = this.world?.();
    const here = this.inIoanna() && center && Math.hypot(center.x, center.z) < RANGE && Math.abs(center.y - SCENE_Y) < RANGE;
    for (const s of SOCLES) {
      let k = this.keys.get(s.biome);
      if (!here) { if (k) { this.scene.remove(k.group); this.keys.delete(s.biome); } continue; }
      const key = BLOCK_DEFS[w.getBlock(s.x, s.y, s.z)]?.key ?? '';
      if (!key.startsWith('socle_cle')) { if (k) { this.scene.remove(k.group); this.keys.delete(s.biome); } continue; }
      const filled = key !== 'socle_cle';
      if (!k) k = this.buildKey(s);
      if (k.filled !== filled) this.setFilled(k, filled);
    }
  }

  buildKey(s) {
    const { metalHex, gemHex } = keyColors(s.biome);
    const geo = keyVoxelGeometry(metalHex, gemHex);
    const group = new THREE.Group();
    group.position.set(s.x + 0.5, s.y + 1 + KEY_HOVER, s.z + 0.5);
    const mesh = new THREE.Mesh(geo, this.keyMat);
    const ghost = new THREE.Mesh(geo, this.ghostMat);
    mesh.scale.setScalar(1.35); ghost.scale.setScalar(1.1);
    const c = keyColors(s.biome).metal;
    const beam = new THREE.Mesh(this.beamGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: 0.18, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    beam.scale.set(0.42, 6, 0.42);
    beam.position.y = 2.2;
    group.add(mesh, ghost, beam);
    this.scene.add(group);
    const k = { group, mesh, ghost, beam, filled: null, biome: s.biome, x: s.x + 0.5, y: s.y + 1, z: s.z + 0.5, fall: 0, emit: 0, phase: Math.random() * 6 };
    this.keys.set(s.biome, k);
    return k;
  }

  setFilled(k, filled) {
    k.filled = filled;
    k.mesh.visible = filled;
    k.beam.visible = filled;
    k.ghost.visible = !filled;
  }

  // --- Événements ------------------------------------------------------------------------------------

  onKey(e) {
    const { metal, gem } = keyColors(e.biome);
    const k = this.keys.get(e.biome);
    if (k) { this.setFilled(k, true); k.fall = FALL_TIME; }
    this.sound('ioanna:cle', ioannaChimeSound, { step: (e.n ?? 1) + 1 }, e);
    // Colonne de carrés qui descend avec la clé, puis anneau d'impact et gerbe.
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 6, h = 6 - (i / 40) * 6;
      this.sq(e.x + Math.cos(a) * 0.6, e.y + h, e.z + Math.sin(a) * 0.6, 0, -6, 0, 0.6, 0.09, i % 2 ? metal : gem, { drag: 0.5 });
    }
    this.column(e.x, e.y - 1, e.z, { color: metal, w0: 0.9, w1: 0.2, h: 14, life: FALL_TIME + 0.5 });
    this.later(FALL_TIME, () => {
      this.ring(e.x, e.y - 0.05, e.z, { color: metal, r0: 0.4, r1: 4.5, life: 0.8, h: 0.5, n: 32 });
      this.ring(e.x, e.y - 0.05, e.z, { color: gem, r0: 0.2, r1: 3, life: 0.7, h: 0.9, n: 24 });
      this.flash(e.x, e.y + 1.4, e.z, { color: gem, s0: 0.4, s1: 2.6, life: 0.35 });
      const n = 28;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.sq(e.x + Math.cos(a) * 0.4, e.y + 0.05, e.z + Math.sin(a) * 0.4, Math.cos(a) * 5, 0.3, Math.sin(a) * 5, 0.7, 0.12, i % 2 ? metal : [1, 1, 1], { drag: 1.6, flags: FLAG.FADE });
      }
      for (let i = 0; i < 30; i++) this.sq(e.x, e.y + 1.2, e.z, rnd(-3, 3), rnd(2, 6), rnd(-3, 3), rnd(0.5, 1), rnd(0.05, 0.09), i % 3 ? gem : [1, 1, 1], { grav: 10 });
      this.shake(0.4);
    });
  }

  onSummon(e) {
    this.ceremony = { t: 0, socles: e.socles ?? [], cx: e.x, cy: e.y, cz: e.z, dur: (e.ticks ?? 110) / 20, fired: new Set() };
    const dur = (e.ticks ?? 110) / 20;
    // Colonne centrale qui monte et s'élargit pendant toute la cérémonie, cœur blanc à l'intérieur.
    this.column(e.x, e.y - 0.5, e.z, { color: [1, 0.45, 0.78], w0: 0.2, w1: 3.2, h: 48, life: dur + 0.3, opacity: 0.55, grow: true });
    this.column(e.x, e.y - 0.5, e.z, { color: [1, 1, 1], w0: 0.1, w1: 1.2, h: 48, life: dur + 0.3, opacity: 0.85, grow: true });
    this.sound('ioanna:ceremonie', whistleNoteSound, { duration: 4.6, from: 392, to: 1568 }, e, { maxDistance: 128 });
  }

  updateCeremony(dt) {
    const c = this.ceremony;
    if (!c) return;
    c.t += dt;
    const n = c.socles.length;
    c.socles.forEach((s, i) => {
      const start = i * BEAM_STEP;
      if (c.t < start) return;
      if (!c.fired.has(i)) {
        c.fired.add(i);
        this.sound('ioanna:ceremonie_note', ioannaChimeSound, { step: i + 3 }, s);
        this.shake(0.2);
        const kc = keyColors(s.biome);
        const left = Math.max(0.6, c.dur - c.t + 0.2);
        this.beam({ x: s.x, y: s.y + KEY_HOVER, z: s.z }, { x: c.cx, y: c.cy + 3.5, z: c.cz }, { color: kc.metal, thick: 0.28, life: left });
        this.beam({ x: s.x, y: s.y + KEY_HOVER, z: s.z }, { x: c.cx, y: c.cy + 3.5, z: c.cz }, { color: [1, 1, 1], thick: 0.1, life: left, opacity: 0.95 });
        this.column(s.x, s.y - 1, s.z, { color: kc.metal, w0: 1.2, w1: 0.5, h: 18, life: left });
        this.flash(s.x, s.y + KEY_HOVER, s.z, { color: kc.gem, s0: 0.3, s1: 2.2, life: 0.4 });
        this.ring(c.cx, c.cy + 0.05, c.cz, { color: kc.metal, r0: 1, r1: 6 + i, life: 0.8, h: 0.5, n: 40 });
      }
      // Flot de carrés de la clé (au-dessus du socle) vers le centre, de plus en plus dense.
      const { metal, gem } = keyColors(s.biome);
      const sx = s.x, sy = s.y + KEY_HOVER, sz = s.z, tx = c.cx, ty = c.cy + 3.5, tz = c.cz;
      const d = Math.hypot(tx - sx, ty - sy, tz - sz), v = 16, life = d / v;
      for (let j = 0; j < 3; j++) {
        const o = Math.random() * 0.15;
        this.sq(sx + (tx - sx) * o, sy + (ty - sy) * o + rnd(-0.1, 0.1), sz + (tz - sz) * o, ((tx - sx) / d) * v, ((ty - sy) / d) * v, ((tz - sz) / d) * v,
          life * (1 - o), rnd(0.16, 0.26), j === 0 ? [1, 1, 1] : j === 1 ? metal : gem, { drag: 0, flags: FLAG.FADE });
      }
    });
    // Colonne centrale qui grossit à mesure que les faisceaux arrivent.
    const lit = Math.min(n, c.fired.size) / Math.max(1, n);
    for (let j = 0; j < 2 + lit * 6; j++) {
      const a = Math.random() * Math.PI * 2, r = rnd(0, 0.3 + lit * 1.2);
      this.sq(c.cx + Math.cos(a) * r, c.cy + rnd(0, 0.4), c.cz + Math.sin(a) * r, 0, rnd(6, 14), 0, rnd(0.6, 1.2), rnd(0.16, 0.3), Math.random() < 0.5 ? [1, 0.4, 0.75] : [0.62, 0.42, 1], { drag: 0.2, flags: FLAG.FADE });
    }
    if (c.t >= c.dur) {
      this.ceremony = null;
      this.entrance({ x: c.cx, y: c.cy, z: c.cz });
    }
  }

  /** Entrée de la Diva : éclair, onde carrée, pétales et étoiles en spirale. */
  entrance(p) {
    this.sound('ioanna:entree', ioannaImpactSound, {}, p, { maxDistance: 160 });
    this.shake(1.6);
    this.flash(p.x, p.y + 2.5, p.z, { color: [1, 1, 1], s0: 1, s1: 16, life: 0.6 });
    this.flash(p.x, p.y + 2.5, p.z, { color: [1, 0.5, 0.8], s0: 2, s1: 24, life: 0.9, opacity: 0.6 });
    this.ring(p.x, p.y + 0.05, p.z, { color: [1, 0.4, 0.75], r0: 1, r1: 32, life: 1.4, h: 1.6, n: 96 });
    this.ring(p.x, p.y + 0.05, p.z, { color: [0.62, 0.42, 1], r0: 0.5, r1: 22, life: 1.2, h: 1.0, n: 72, spin: -0.8 });
    this.ring(p.x, p.y + 0.05, p.z, { color: [1, 0.85, 0.3], r0: 0.3, r1: 12, life: 1.0, h: 2.2, n: 48 });
    this.column(p.x, p.y - 0.5, p.z, { color: [1, 0.85, 0.95], w0: 3.5, w1: 0.2, h: 60, life: 1.6, opacity: 0.8 });
    const ring = (y, v, col) => {
      const n = 22;
      for (let i = 0; i < n; i++) {
        const u = -1 + (2 * i) / (n - 1);
        for (const [px, pz] of [[u, -1], [u, 1], [-1, u], [1, u]]) this.sq(p.x + px * 0.6, y, p.z + pz * 0.6, px * v, 0.2, pz * v, 1.1, 0.2, i % 2 ? col : [1, 1, 1], { flags: FLAG.FADE, drag: 1.1 });
      }
    };
    ring(p.y + 0.1, 16, [1, 0.55, 0.8]);
    ring(p.y + 0.3, 10, [0.8, 0.65, 1]);
    for (let i = 0; i < 160; i++) {
      const a = (i / 160) * Math.PI * 10, h = (i / 160) * 8;
      this.sq(p.x + Math.cos(a) * 1.6, p.y + h, p.z + Math.sin(a) * 1.6, -Math.sin(a) * 3, 2, Math.cos(a) * 3, rnd(1, 1.8), rnd(0.16, 0.28), i % 3 === 0 ? [1, 0.9, 0.5] : i % 2 ? [1, 0.6, 0.82] : [0.85, 0.72, 1], { drag: 0.8 });
    }
    for (let i = 0; i < 80; i++) this.sq(p.x + rnd(-6, 6), p.y + rnd(8, 12), p.z + rnd(-6, 6), rnd(-0.5, 0.5), rnd(-1.2, -0.4), rnd(-0.5, 0.5), rnd(3, 5), rnd(0.18, 0.3), Math.random() < 0.6 ? [1, 0.45, 0.72] : [0.7, 0.5, 1], { grav: 0.6, drag: 0.6, flags: FLAG.FADE });
  }

  onBoss(e) {
    if (e.phase !== 2 || !e.mob) return;
    const p = e.mob.position;
    this.shake(1.1);
    this.ring(p.x, p.y + 0.05, p.z, { color: [1, 0.15, 0.3], r0: 1, r1: 18, life: 1.1, h: 1.8, n: 64 });
    this.column(p.x, p.y - 0.5, p.z, { color: [1, 0.2, 0.35], w0: 2.5, w1: 0.4, h: 40, life: 1.2 });
    this.flash(p.x, p.y + 4, p.z, { color: [1, 0.3, 0.4], s0: 1, s1: 9, life: 0.5 });
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      this.sq(p.x + Math.cos(a) * 1.2, p.y + 5.4, p.z + Math.sin(a) * 1.2, Math.cos(a) * 6, rnd(2, 6), Math.sin(a) * 6, rnd(0.8, 1.3), 0.14, i % 2 ? [1, 0.25, 0.35] : [0.8, 0.6, 1], { grav: 6 });
    }
  }

  onWindup(e) {
    const p = e;
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(3, 6), h = rnd(0, 6);
      const tx = p.x, ty = p.y + 5.6, tz = p.z;
      const sx = p.x + Math.cos(a) * r, sy = p.y + h, sz = p.z + Math.sin(a) * r;
      const life = 1.1, k = 1 / life;
      this.sq(sx, sy, sz, (tx - sx) * k, (ty - sy) * k, (tz - sz) * k, life, rnd(0.06, 0.1), i % 2 ? [0.85, 0.7, 1] : [1, 1, 1], { drag: 0, flags: FLAG.FADE });
    }
    this.ring(p.x, p.y + 0.05, p.z, { color: [0.7, 0.5, 1], r0: 9, r1: 1, life: 1.15, h: 0.6, n: 56, ease: 1, spin: 1.2 });
    this.ring(p.x, p.y + 5.6, p.z, { color: [1, 1, 1], r0: 4, r1: 0.3, life: 1.15, h: 0.25, n: 24, ease: 1, spin: -2 });
    this.sound('ioanna:elan', whistleNoteSound, { duration: 1.2, from: 784, to: 2093 }, p);
  }

  onWhistle(e) {
    this.waves.push({ x: e.x, y: e.y, z: e.z, r: 0.5, max: e.radius ?? 9, enraged: !!e.enraged });
    const R = (e.radius ?? 9) + 1, col = e.enraged ? [1, 0.2, 0.38] : [0.72, 0.42, 1];
    this.ring(e.x, e.y + 0.05, e.z, { color: col, r0: 0.8, r1: R, life: 0.65, h: 2.2, n: 72 });
    this.later(0.1, () => this.ring(e.x, e.y + 0.05, e.z, { color: [1, 1, 1], r0: 0.8, r1: R * 0.9, life: 0.6, h: 1.2, n: 64, spin: -0.6 }));
    this.later(0.2, () => this.ring(e.x, e.y + 0.05, e.z, { color: [1, 0.5, 0.82], r0: 0.8, r1: R * 1.15, life: 0.75, h: 0.7, n: 80 }));
    this.ring(e.x, e.y + 5.6, e.z, { color: [1, 1, 1], r0: 0.3, r1: 5, life: 0.45, h: 0.3, n: 28 });
    this.flash(e.x, e.y + 5.6, e.z, { color: col, s0: 0.5, s1: 4, life: 0.35 });
    this.sound('ioanna:note', whistleNoteSound, { duration: 1.6, from: 2093, to: 4186 }, e, { maxDistance: 96 });
    this.shake(1.3);
    for (let i = 0; i < 40; i++) this.sq(e.x, e.y + 5.6, e.z, rnd(-5, 5), rnd(-1, 5), rnd(-5, 5), rnd(0.5, 1), rnd(0.08, 0.14), i % 2 ? [1, 1, 1] : [0.9, 0.75, 1]);
  }

  updateWaves(dt) {
    this.waves = this.waves.filter((w) => {
      w.r += dt * 14;
      const n = Math.max(16, Math.floor(w.r * 7));
      const col = w.enraged ? [1, 0.35, 0.5] : [0.85, 0.7, 1];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + w.r * 0.1;
        const x = w.x + Math.cos(a) * w.r, z = w.z + Math.sin(a) * w.r;
        if (i % 2 === 0) this.sq(x, w.y + 0.15, z, 0, 0.4, 0, 0.3, 0.28, i % 4 === 0 ? [1, 1, 1] : col, { flags: FLAG.FADE });
        else if (i % 6 === 1) this.sq(x, w.y + 0.2, z, 0, rnd(3, 6), 0, 0.4, 0.2, col, { flags: FLAG.FADE });
      }
      return w.r < w.max;
    });
  }

  onVictory(e) {
    this.shake(0.8);
    const BIOME_COLORS = SOCLES.map((s) => keyColors(s.biome));
    for (let b = 0; b < 14; b++) {
      this.later(b * 0.28, () => {
        const { metal, gem } = BIOME_COLORS[b % BIOME_COLORS.length];
        const x = e.x + rnd(-10, 10), y = e.y + rnd(10, 18), z = e.z + rnd(-10, 10);
        // Fusée : traînée montante, puis gerbe sphérique.
        for (let i = 0; i < 18; i++) this.sq(x, e.y + 1 + (y - e.y - 1) * (i / 18), z, 0, 2, 0, 0.3 + i * 0.02, 0.16, [1, 0.8, 0.4]);
        this.later(0.35, () => {
          this.flash(x, y, z, { color: metal, s0: 0.3, s1: 3.5, life: 0.35 });
          for (let i = 0; i < 70; i++) {
            const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), s = Math.sqrt(1 - u * u), v = rnd(5, 8);
            this.sq(x, y, z, Math.cos(a) * s * v, u * v, Math.sin(a) * s * v, rnd(1.1, 1.8), rnd(0.2, 0.34), i % 3 === 0 ? [1, 1, 1] : i % 2 ? metal : gem, { grav: 4, drag: 1.2 });
          }
          this.sound('ioanna:feu', ioannaChimeSound, { step: 5 + (b % 7) }, { x, y, z }, { maxDistance: 128 });
        });
      });
    }
    this.sound('ioanna:rideau', ioannaImpactSound, {}, e, { maxDistance: 160 });
    this.flash(e.x, e.y + 2.5, e.z, { color: [1, 1, 1], s0: 1, s1: 14, life: 0.6 });
    this.column(e.x, e.y - 0.5, e.z, { color: [1, 0.85, 0.4], w0: 3, w1: 0.2, h: 60, life: 2.2 });
    for (let i = 0; i < 3; i++) this.later(i * 0.25, () => this.ring(e.x, e.y + 0.05, e.z, { color: [[1, 0.4, 0.75], [1, 0.85, 0.3], [0.62, 0.42, 1]][i], r0: 1, r1: 26, life: 1.3, h: 1.4, n: 80 }));
  }

  onPop(e) {
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2, u = rnd(-0.6, 0.6);
      const c = [0.9 + 0.1 * Math.sin(a), 0.75 + 0.2 * Math.sin(a + 2), 0.95 + 0.05 * Math.sin(a + 4)];
      this.sq(e.x + Math.cos(a) * 0.45, e.y + u * 0.45, e.z + Math.sin(a) * 0.45, Math.cos(a) * 3, u * 3, Math.sin(a) * 3, 0.5, 0.08, c, { drag: 1.5 });
    }
    this.ring(e.x, e.y - 0.3, e.z, { color: [1, 0.75, 0.95], r0: 0.3, r1: 2, life: 0.4, h: 0.3, n: 20 });
    this.sound('ioanna:bulle', ioannaChimeSound, { step: 9 }, e);
  }

  onCollector(e) {
    const ic = getItem(e.id)?.icon ?? { color: '#ffffff', spots: '#ff8fd0' };
    const main = bright(hexRgb(ic.color)), gem = bright(hexRgb(ic.spots)), pink = [1, 0.56, 0.82], white = [1, 1, 1];
    const x = e.x, y = e.y, z = e.z;
    // 1. La vitrine : les douze arêtes d'un cube de verre (2 × 2,6 × 2) arrivent de loin et se posent.
    const H = 2.6, R = 1.1, edges = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) edges.push([[sx, 0, sz], [sx, 1, sz]]);
    for (const yy of [0, 1]) {
      for (const s of [-1, 1]) { edges.push([[-1, yy, s], [1, yy, s]]); edges.push([[s, yy, -1], [s, yy, 1]]); }
    }
    const pts = [];
    for (const [a, b] of edges) for (let i = 0; i <= 6; i++) {
      const f = i / 6;
      pts.push([(a[0] + (b[0] - a[0]) * f) * R, (a[1] + (b[1] - a[1]) * f) * H, (a[2] + (b[2] - a[2]) * f) * R]);
    }
    for (const [px, py, pz] of pts) {
      // Chaque carré part de 5 à 7 blocs et arrive sur son arête en 0,45 s (vitesse = distance / durée, freinée).
      const a = rnd(0, Math.PI * 2), d = rnd(5, 7), sx0 = x + px + Math.cos(a) * d, sz0 = z + pz + Math.sin(a) * d, sy0 = y + py + rnd(-1, 3);
      this.sq(sx0, sy0, sz0, (x + px - sx0) / 0.45, (y + py - sy0) / 0.45, (z + pz - sz0) / 0.45, 0.45, 0.16, Math.random() < 0.3 ? white : pink, { flags: FLAG.FADE });
    }
    this.sound('ioanna:vitrine', ioannaChimeSound, { step: 2 }, e);
    // 2. Elle tient, s'illumine : arêtes posées, éclair au centre, colonne de la couleur de l'objet.
    this.later(0.45, () => {
      for (const [px, py, pz] of pts) this.sq(x + px, y + py, z + pz, 0, 0, 0, 0.55, 0.18, pink, { flags: FLAG.FADE });
      this.flash(x, y + H / 2, z, { color: main, s0: 0.4, s1: 2.4, life: 0.5, opacity: 0.7 });
      this.column(x, y - 0.2, z, { color: gem, w0: 2.2, w1: 0.25, h: 14, life: 1.4, opacity: 0.55 });
    });
    // 3. Elle vole en éclats : les carrés partent vers l'extérieur et retombent.
    this.later(1, () => {
      for (const [px, py, pz] of pts) {
        const l = Math.hypot(px, pz) || 1;
        this.sq(x + px, y + py, z + pz, (px / l) * rnd(3, 6), rnd(1.5, 4.5), (pz / l) * rnd(3, 6), rnd(0.9, 1.4), rnd(0.12, 0.2), Math.random() < 0.5 ? pink : white, { grav: 9, drag: 0.6 });
      }
      this.ring(x, y + 0.05, z, { color: pink, r0: 0.6, r1: 7, life: 0.8, h: 0.5, n: 40 });
      this.shake(0.25);
    });
    // 4. Spirale aux couleurs de l'objet, et une note par collector réuni.
    for (let i = 0; i < 48; i++) {
      this.later(0.5 + i * 0.022, () => {
        const a = i * 0.55, r = 0.9 + 0.25 * Math.sin(i * 0.3);
        this.sq(x + Math.cos(a) * r, y + 0.1 + i * 0.06, z + Math.sin(a) * r, -Math.sin(a) * 0.8, 1.6, Math.cos(a) * 0.8, 0.9, 0.12, i % 3 === 0 ? white : i % 2 ? main : gem, { drag: 1.2 });
      });
    }
    const n = Math.max(1, Math.min(9, e.n ?? 1));
    for (let i = 0; i < n; i++) this.later(0.55 + i * 0.16, () => this.sound('ioanna:collector', ioannaChimeSound, { step: 4 + i }, e));
    if (n < (e.total ?? 9)) return;
    // 5. Collection complète : neuf colonnes aux couleurs des biomes tournent autour du joueur, puis un bouquet.
    const BIOME_COLORS = SOCLES.map((s) => { const c = keyColors(s.biome); return { metal: bright(c.metal), gem: bright(c.gem) }; });
    BIOME_COLORS.forEach(({ metal, gem: g }, k) => {
      this.later(2 + k * 0.18, () => {
        const a = (k / 9) * Math.PI * 2, px = x + Math.cos(a) * 4, pz = z + Math.sin(a) * 4;
        this.column(px, y - 0.2, pz, { color: metal, w0: 0.2, w1: 0.9, h: 18, life: 1.8, grow: true });
        for (let i = 0; i < 14; i++) this.sq(px, y + 0.3, pz, rnd(-1, 1), rnd(3, 7), rnd(-1, 1), rnd(0.8, 1.3), 0.16, i % 2 ? metal : g, { grav: 3 });
        this.sound('ioanna:collector', ioannaChimeSound, { step: 6 + k }, { x: px, y, z: pz });
      });
    });
    this.later(3.9, () => {
      this.flash(x, y + 6, z, { color: white, s0: 0.5, s1: 6, life: 0.5 });
      this.shake(0.6);
      for (let i = 0; i < 110; i++) {
        const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), sn = Math.sqrt(1 - u * u), v = rnd(5, 9);
        const c = BIOME_COLORS[i % 9];
        this.sq(x, y + 6, z, Math.cos(a) * sn * v, u * v, Math.sin(a) * sn * v, rnd(1.2, 2), rnd(0.2, 0.34), i % 4 === 0 ? white : i % 2 ? c.metal : c.gem, { grav: 4, drag: 1.1 });
      }
      for (let i = 0; i < 3; i++) this.later(i * 0.2, () => this.ring(x, y + 0.05, z, { color: [pink, [1, 0.85, 0.3], [0.62, 0.42, 1]][i], r0: 1, r1: 18, life: 1.2, h: 1.2, n: 72 }));
    });
  }

  // --- Image -------------------------------------------------------------------------------------------

  update(dt, center) {
    this.time += dt;
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = SCAN_EVERY; this.scan(center); }
    if (this.jobs.length) {
      const due = this.jobs.filter((j) => j.at <= this.time);
      this.jobs = this.jobs.filter((j) => j.at > this.time);
      for (const j of due) j.fn();
    }
    this.updateCeremony(dt);
    this.updateWaves(dt);
    this.updateMeshes(dt);
    for (const k of this.keys.values()) {
      const t = this.time + k.phase;
      if (k.fall > 0) k.fall = Math.max(0, k.fall - dt);
      const f = k.fall / FALL_TIME;                     // 1 → 0 pendant la chute
      const bob = Math.sin(t * 1.7) * 0.12;
      k.group.position.y = k.y + KEY_HOVER + bob + f * f * 7;
      k.mesh.rotation.y = t * (k.filled ? 1.3 : 0.5) + f * 14;
      k.mesh.rotation.z = Math.sin(t * 0.9) * 0.12;
      k.ghost.rotation.y = t * 0.5;
      k.ghost.material.opacity = 0.34 + 0.12 * Math.sin(t * 2);
      if (k.filled) {
        k.beam.material.opacity = 0.12 + 0.06 * Math.sin(t * 3);
        k.beam.scale.x = k.beam.scale.z = 0.38 + 0.05 * Math.sin(t * 2.3);
        k.emit -= dt;
        if (k.emit <= 0) {
          k.emit = 0.12;
          const { metal, gem } = keyColors(k.biome);
          const a = Math.random() * Math.PI * 2;
          this.sq(k.x + Math.cos(a) * 0.45, k.y + 0.1, k.z + Math.sin(a) * 0.45, 0, rnd(0.8, 1.6), 0, rnd(1, 1.6), rnd(0.04, 0.07), Math.random() < 0.5 ? metal : gem, { alpha: 0.9 });
        }
      }
    }
  }

  /** Objets à préchauffer : une clé en voxels, son fantôme, sa colonne. */
  warmObjects() {
    const g = new THREE.Group();
    const geo = keyVoxelGeometry();
    g.add(new THREE.Mesh(geo, this.keyMat), new THREE.Mesh(geo, this.ghostMat), new THREE.Mesh(this.beamGeo, this.ghostMat));
    return g;
  }
}

export function bindIoannaFX(events, fx) {
  const offs = [
    events.on('ioanna:key', (e) => fx.onKey(e)),
    events.on('ioanna:summon', (e) => fx.onSummon(e)),
    events.on('ioanna:boss', (e) => fx.onBoss(e)),
    events.on('ioanna:windup', (e) => fx.onWindup(e)),
    events.on('ioanna:whistle', (e) => fx.onWhistle(e)),
    events.on('ioanna:victory', (e) => fx.onVictory(e)),
    events.on('ioanna:pop', (e) => fx.onPop(e)),
    events.on('collector:found', (e) => fx.onCollector(e)),
  ];
  return () => offs.forEach((f) => f());
}
