// Effets du disque « Joan » : un spectacle rose tout en cubes autour du tourne-disque, qui danse
// sur le vrai son (analyseur de la musique, voir MusicDirector.spectrum()).
//
//  1. Vinyle flottant : le disque lui-même, en pixels (le dessin de son icône), tourne à plat
//     au-dessus du tourne-disque et rebondit à chaque temps fort.
//  2. Égaliseur : seize colonnes de cubes plantées en carré autour du bloc, une par bande de
//     fréquences, avec le petit cube « crête » qui retombe lentement.
//  3. Notes et cœurs en pixels (♪, ♫, ♥) qui montent en se balançant, toujours tournés vers le
//     joueur, puis se défont cube par cube.
//  4. Temps forts (détection des coups de grosse caisse) : une onde carrée file au ras du sol, une
//     gerbe de confettis carrés jaillit et un cœur s'envole.
//  5. Comètes : quatre cubes lumineux font le tour du bloc sur un chemin carré, traîne comprise.
//
// Tout tient dans un seul InstancedMesh de cubes aux faces ombrées (un appel de dessin) ; les couleurs
// au-delà de 1 nourrissent le halo (bloom). Les fonctions d'analyse sont pures (tests/disques.test.js).
import * as THREE from 'three';
import { MASKS_OBJETS } from '../items/iconMasks.js';

export const BANDS = 16;
export const MAX_CUBES = 1600;

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Niveaux (0..1) de `BANDS` bandes de fréquences, espacées en logarithme, d'un spectre en octets
 * (AnalyserNode.getByteFrequencyData : graves d'abord). Les aigus, naturellement plus faibles, sont
 * un peu relevés pour que toutes les colonnes vivent.
 */
export function bandLevels(data, out = new Float32Array(BANDS)) {
  const n = data.length;
  const top = Math.max(2, Math.floor(n * 0.72)); // au-delà, il n'y a guère que du souffle
  for (let b = 0; b < BANDS; b++) {
    const lo = Math.max(1, Math.floor(top ** (b / BANDS)));
    const hi = Math.max(lo + 1, Math.floor(top ** ((b + 1) / BANDS)));
    let sum = 0;
    for (let i = lo; i < hi; i++) sum += data[i];
    const v = sum / (hi - lo) / 255;
    out[b] = clamp01(((v - 0.18) / 0.7) * (1 + b * 0.045));
  }
  return out;
}

/** Énergie des graves (0..1) : moyenne des toutes premières cases du spectre (≈ 40 à 260 Hz). */
export function bassLevel(data) {
  let sum = 0;
  for (let i = 1; i <= 5; i++) sum += data[i] ?? 0;
  return sum / 5 / 255;
}

/**
 * Détecteur de temps forts : un coup de graves nettement au-dessus de la moyenne récente, pas
 * plus d'un toutes les 0,26 s.
 */
export class BeatDetector {
  constructor() { this.avg = 0; this.cool = 0; }
  push(bass, dt) {
    this.cool -= dt;
    const beat = this.cool <= 0 && bass > 0.32 && bass > this.avg * 1.18 + 0.03;
    this.avg += (bass - this.avg) * Math.min(1, dt * 2.2);
    if (beat) this.cool = 0.26;
    return beat;
  }
}

/** Glyphes 7×7 (rangée 0 en haut) : croche, double croche, cœur. */
export const GLYPHS = {
  note: ['...##..', '...###.', '...#.##', '...#..#', '.###...', '####...', '.##....'],
  notes: ['..#####', '..#####', '..#...#', '..#...#', '.##..##', '###.###', '.#...#.'],
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
};
/** Pixels allumés d'un glyphe : [colonne, rangée, seuil de disparition 0..1]. */
const GLYPH_PIXELS = Object.fromEntries(Object.entries(GLYPHS).map(([k, rows]) => {
  const px = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') px.push([x, y, ((x * 73 + y * 151 + 37) % 97) / 97]); }));
  return [k, px];
}));

// Palette (linéaire, au-delà de 1 = halo).
// Teintes saturées, gardées sous 1 sur au moins une composante : au-delà, tout tourne au blanc.
const PINK = [1.0, 0.26, 0.6];
const HOT = [1.0, 0.08, 0.45];
const PALE = [1.0, 0.58, 0.82];
const WHITE = [1.0, 0.86, 0.95];
const NOTE_COLORS = [PINK, HOT, [0.92, 0.3, 0.95], [1.0, 0.32, 0.5], PINK];

/** Couleurs du vinyle flottant, d'après les lettres du masque de l'icône. */
const DISC_COLORS = { o: [0.16, 0.05, 0.1], h: [0.95, 0.3, 0.58], H: [1.1, 0.5, 0.8], D: [0.55, 0.13, 0.3], p: [1.0, 0.88, 0.94], r: [1.1, 0.06, 0.22] };
const DISC_PIXELS = (() => {
  const mask = MASKS_OBJETS.disque_joan ?? [];
  const px = [];
  mask.forEach((row, y) => [...row].forEach((c, x) => { if (DISC_COLORS[c]) px.push([x - 7.5, y - 7.5, DISC_COLORS[c]]); }));
  return px;
})();

/** Point du chemin carré de demi-côté `r` à l'abscisse `s` (un tour pour s de 0 à 1). */
export function squarePath(s, r, out = [0, 0]) {
  s = ((s % 1) + 1) % 1;
  const side = Math.floor(s * 4), u = s * 4 - side, a = -r + 2 * r * u;
  if (side === 0) { out[0] = a; out[1] = -r; } else if (side === 1) { out[0] = r; out[1] = a; } else if (side === 2) { out[0] = -a; out[1] = r; } else { out[0] = -r; out[1] = -a; }
  return out;
}

/** Cube unité aux faces ombrées (couleur de sommet multipliée par celle de l'instance). */
function shadedCube() {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const shade = [0.84, 0.72, 1, 0.5, 0.92, 0.64]; // +x, −x, +y, −y, +z, −z
  const colors = new Float32Array(24 * 3);
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) colors.fill(shade[f], (f * 4 + k) * 3, (f * 4 + k) * 3 + 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/** Colonnes de l'égaliseur : 4 par côté, en carré autour du bloc (décalages depuis son centre). */
const EQ_R = 0.74;
const EQ_COLUMNS = [];
for (let side = 0; side < 4; side++) {
  for (const a of [-0.5, -0.17, 0.17, 0.5]) {
    const [x, z] = side === 0 ? [a, -EQ_R] : side === 1 ? [EQ_R, a] : side === 2 ? [-a, EQ_R] : [-EQ_R, -a];
    EQ_COLUMNS.push([x, z]);
  }
}
const EQ_SEGMENTS = 14;
const UP = new THREE.Vector3(0, 1, 0);
const EQ_STEP = 0.115;

export class DiscFX {
  constructor(parent) {
    this.mesh = new THREE.InstancedMesh(shadedCube(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), MAX_CUBES);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CUBES * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.name = 'disque-fx';
    this.mesh.renderOrder = 9;
    parent?.add(this.mesh);

    this.pos = null;          // { x, y, z } du tourne-disque
    this.playing = false;
    this.env = 0;             // enveloppe générale (apparition / disparition)
    this.time = 0;
    this.levels = new Float32Array(BANDS);
    this.shown = new Float32Array(BANDS);   // niveaux lissés (montée vive, descente douce)
    this.peaks = new Float32Array(BANDS);
    this.peakHold = new Float32Array(BANDS);
    this.beats = new BeatDetector();
    this.kick = 0;            // rebond du dernier temps fort (1 → 0)
    this.bass = 0;
    this.noteAcc = 0;
    this.glyphs = [];         // notes et cœurs qui montent
    this.waves = [];          // ondes carrées au sol
    this.bits = [];           // confettis (cubes libres)
    this.beatCount = 0;

    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._q2 = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this._v = new THREE.Vector3();
    this._sq = [0, 0];
    this.n = 0;
  }

  /** Le disque commence à jouer dans le tourne-disque en (x, y, z). */
  start(pos) {
    this.pos = { x: pos.x, y: pos.y, z: pos.z };
    this.playing = true;
    this.shown.fill(0); this.peaks.fill(0);
    // Ouverture : une onde et une gerbe de confettis.
    this.wave(1.6);
    this.confetti(26, 5);
  }

  stop() { this.playing = false; }

  get active() { return this.pos !== null; }

  // --- Émetteurs --------------------------------------------------------------------------------

  glyph(kind, scale = 1) {
    const p = this.pos;
    const a = rnd(0, Math.PI * 2), r = rnd(0.4, 0.95);
    this.glyphs.push({
      kind, x: p.x + 0.5 + Math.cos(a) * r, y: p.y + rnd(1.3, 1.6), z: p.z + 0.5 + Math.sin(a) * r,
      vx: Math.cos(a) * rnd(0.12, 0.3), vy: rnd(0.5, 0.8), vz: Math.sin(a) * rnd(0.12, 0.3),
      age: 0, life: rnd(2.4, 3.4), px: 0.068 * scale * rnd(0.9, 1.15), phase: rnd(0, 6.28),
      color: kind === 'heart' ? (Math.random() < 0.5 ? HOT : [1.0, 0.2, 0.35]) : NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
    });
  }

  wave(strength = 1) {
    this.waves.push({ age: 0, life: 0.85 + 0.25 * strength, strength });
  }

  confetti(count, speed = 3.5) {
    const p = this.pos;
    for (let i = 0; i < count; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.6, 1.4) * speed * 0.45;
      const c = Math.random() < 0.25 ? WHITE : NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
      this.bits.push({
        x: p.x + 0.5 + rnd(-0.3, 0.3), y: p.y + 1.15, z: p.z + 0.5 + rnd(-0.3, 0.3),
        vx: Math.cos(a) * s, vy: rnd(0.7, 1.3) * speed, vz: Math.sin(a) * s,
        rx: rnd(0, 6), ry: rnd(0, 6), sx: rnd(-9, 9), sy: rnd(-9, 9),
        age: 0, life: rnd(1.0, 1.8), size: rnd(0.045, 0.085), color: c, floor: p.y + 0.04,
      });
    }
  }

  // --- Mise à jour ------------------------------------------------------------------------------

  /**
   * @param dt       secondes
   * @param spectrum octets de l'analyseur (ou null : on se contente d'un battement simulé)
   * @param camera   caméra du joueur (les glyphes lui font face)
   */
  update(dt, spectrum, camera) {
    if (!this.pos) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    this.env = clamp01(this.env + (this.playing ? dt / 0.5 : -dt / 0.7));

    let beat = false;
    if (this.playing && spectrum) {
      bandLevels(spectrum, this.levels);
      this.bass = bassLevel(spectrum);
      beat = this.beats.push(this.bass, dt);
    } else {
      this.levels.fill(0);
      this.bass *= Math.exp(-dt * 4);
    }
    for (let b = 0; b < BANDS; b++) {
      const v = this.levels[b];
      this.shown[b] = v > this.shown[b] ? v : this.shown[b] + (v - this.shown[b]) * Math.min(1, dt * 7);
      if (this.shown[b] >= this.peaks[b]) { this.peaks[b] = this.shown[b]; this.peakHold[b] = 0.35; } else if ((this.peakHold[b] -= dt) <= 0) this.peaks[b] = Math.max(0, this.peaks[b] - dt * 0.55);
    }
    this.kick = Math.max(0, this.kick - dt * 3.2);
    if (beat) {
      this.beatCount++;
      this.kick = 1;
      this.wave(0.6 + this.bass);
      this.confetti(8 + Math.round(this.bass * 10));
      if (this.beatCount % 3 === 0) this.glyph('heart', 1.25);
    }
    if (this.playing) {
      this.noteAcc += dt * (0.7 + this.bass * 2);
      while (this.noteAcc >= 1) { this.noteAcc -= 1; this.glyph(Math.random() < 0.55 ? 'note' : 'notes'); }
    }

    for (let i = this.glyphs.length - 1; i >= 0; i--) {
      const g = this.glyphs[i];
      g.age += dt;
      if (g.age >= g.life) { this.glyphs.splice(i, 1); continue; }
      g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt;
      g.vy *= Math.exp(-dt * 0.25);
    }
    for (let i = this.waves.length - 1; i >= 0; i--) if ((this.waves[i].age += dt) >= this.waves[i].life) this.waves.splice(i, 1);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i];
      b.age += dt;
      if (b.age >= b.life) { this.bits.splice(i, 1); continue; }
      const drag = Math.exp(-dt * 1.4);
      b.vx *= drag; b.vz *= drag; b.vy -= 11 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < b.floor) { b.y = b.floor; b.vy *= -0.4; b.vx *= 0.6; b.vz *= 0.6; b.sx *= 0.5; b.sy *= 0.5; }
      b.rx += b.sx * dt; b.ry += b.sy * dt;
    }

    if (!this.playing && this.env <= 0 && !this.glyphs.length && !this.bits.length && !this.waves.length) {
      this.pos = null;
      this.mesh.count = 0;
      return;
    }
    this.draw(camera);
  }

  // --- Dessin -----------------------------------------------------------------------------------

  cube(x, y, z, s, r, g, b, q = null) {
    if (s <= 0.002 || this.n >= MAX_CUBES) return;
    const P = this._p.set(x, y, z), S = this._s.set(s, s, s);
    this._m.compose(P, q ?? this._q.identity(), S);
    this.mesh.setMatrixAt(this.n, this._m);
    const c = this.mesh.instanceColor.array, k = this.n * 3;
    c[k] = r; c[k + 1] = g; c[k + 2] = b;
    this.n++;
  }

  draw(camera) {
    this.n = 0;
    const p = this.pos, env = this.env, t = this.time;
    const cx = p.x + 0.5, cz = p.z + 0.5;
    const ease = env * env * (3 - 2 * env);

    // 1. Vinyle flottant, à plat, qui tourne et saute sur les temps forts.
    if (ease > 0) {
      // Le vinyle penche (un peu, et en tanguant) pour qu'on voie son étiquette de côté aussi.
      const px = 0.062 * ease * (1 + 0.16 * this.kick);
      const hy = p.y + 1.42 + Math.sin(t * 2.4) * 0.05 + this.kick * 0.12;
      const q = this._q2.setFromEuler(this._e.set(0.5 + Math.sin(t * 0.9) * 0.12, t * 0.35, 0, 'YXZ'));
      this._q.setFromAxisAngle(UP, -t * 2.1);
      q.multiply(this._q); // rotation du disque sur lui-même, puis inclinaison
      const glow = 1 + this.bass * 0.25, v3 = this._v;
      for (const [u, v, col] of DISC_PIXELS) {
        v3.set(u * px, 0, v * px).applyQuaternion(q);
        this.cube(cx + v3.x, hy + v3.y, cz + v3.z, px * 0.98, col[0] * glow, col[1] * glow, col[2] * glow, q);
      }
    }

    // 2. Égaliseur en carré autour du bloc.
    if (ease > 0) {
      const s = 0.085 * ease;
      for (let b = 0; b < BANDS; b++) {
        const [ox, oz] = EQ_COLUMNS[b];
        const lit = Math.round(this.shown[b] * EQ_SEGMENTS);
        for (let k = 0; k < lit; k++) {
          const f = k / (EQ_SEGMENTS - 1);
          const c = f < 0.5 ? mix(HOT, PINK, f * 2) : mix(PINK, PALE, (f - 0.5) * 2);
          const i = 0.85 + f * 0.55;
          this.cube(p.x + 0.5 + ox, p.y + 0.06 + k * EQ_STEP, p.z + 0.5 + oz, s, c[0] * i, c[1] * i, c[2] * i);
        }
        // Socle toujours allumé (faible) et crête qui retombe.
        this.cube(p.x + 0.5 + ox, p.y + 0.06, p.z + 0.5 + oz, s * 0.9, 0.5, 0.1, 0.28);
        const peak = Math.round(this.peaks[b] * EQ_SEGMENTS);
        if (peak > 0) this.cube(p.x + 0.5 + ox, p.y + 0.06 + peak * EQ_STEP + 0.02, p.z + 0.5 + oz, s * 0.8, 1.6, 0.95, 1.4);
      }
    }

    // 3. Comètes sur un chemin carré (deux en bas, deux en haut, en sens contraires).
    if (ease > 0) {
      const sq = this._sq;
      for (let k = 0; k < 4; k++) {
        const dir = k < 2 ? 1 : -1, hgt = k < 2 ? 0.35 : 1.75, r = k < 2 ? 1.08 : 0.9;
        const s0 = dir * t * 0.32 + (k % 2) * 0.5;
        for (let j = 0; j < 9; j++) {
          squarePath(s0 - dir * j * 0.012, r, sq);
          const fade = 1 - j / 9, sz = (0.11 - j * 0.009) * ease * (1 + 0.3 * this.kick);
          const i = (j === 0 ? 1.7 : 1.15) * fade + this.bass * 0.3;
          const c = j === 0 ? WHITE : k % 2 ? PINK : HOT;
          this.cube(cx + sq[0], p.y + hgt, cz + sq[1], sz, c[0] * i, c[1] * i, c[2] * i);
        }
      }
    }

    // 4. Ondes carrées au ras du sol.
    for (const w of this.waves) {
      const u = w.age / w.life, e = 1 - (1 - u) ** 3;
      const R = 0.75 + e * (2.4 + 1.6 * w.strength);
      const sz = 0.13 * (1 - u) * (0.7 + 0.5 * w.strength);
      const per = Math.max(8, Math.round((8 * R) / 0.2));
      const i = 1.25 * (1 - u) + 0.35;
      const sq = this._sq;
      for (let k = 0; k < per; k++) {
        squarePath(k / per, R, sq);
        const c = k % 2 ? PINK : HOT;
        this.cube(cx + sq[0], p.y + 0.05 + sz / 2, cz + sq[1], sz, c[0] * i, c[1] * i, c[2] * i);
      }
    }

    // 5. Confettis.
    const q = this._q2;
    for (const b of this.bits) {
      const u = b.age / b.life, s = b.size * (u > 0.75 ? (1 - u) / 0.25 : 1), i = 0.95 + (1 - u) * 0.35;
      q.setFromEuler(this._e.set(b.rx, b.ry, 0));
      this.cube(b.x, b.y, b.z, s, b.color[0] * i, b.color[1] * i, b.color[2] * i, q);
    }

    // 6. Notes et cœurs en pixels, tournés vers le joueur.
    const cam = camera?.position;
    for (const g of this.glyphs) {
      const u = g.age / g.life;
      const pop = u < 0.06 ? popIn(u / 0.06) : 1;
      let dx = cam ? cam.x - g.x : 0, dz = cam ? cam.z - g.z : 1;
      const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
      const rx = dz, rz = -dx; // vers la droite de l'écran
      const roll = Math.sin(this.time * 2.2 + g.phase) * 0.28;
      const cr = Math.cos(roll), sr = Math.sin(roll);
      const sway = Math.sin(this.time * 1.7 + g.phase) * 0.18;
      q.setFromEuler(this._e.set(0, Math.atan2(dx, dz), roll, 'YXZ'));
      const px = g.px * pop * (g.kind === 'heart' ? 1 + 0.25 * this.kick : 1);
      const fade = u > 0.62 ? (u - 0.62) / 0.38 : 0; // dissolution cube par cube
      const i = 1.0 + (1 - u) * 0.25 + this.bass * 0.25;
      for (const [x, y, h] of GLYPH_PIXELS[g.kind]) {
        if (h < fade) continue;
        const shrink = h - fade < 0.08 ? (h - fade) / 0.08 : 1;
        const lu = (x - 3) * px, lv = (3 - y) * px;
        const a = lu * cr - lv * sr, v = lu * sr + lv * cr;
        const light = 1.15 - y * 0.06;
        this.cube(g.x + sway * rx + rx * a, g.y + v, g.z + sway * rz + rz * a, px * 0.96 * shrink,
          g.color[0] * i * light, g.color[1] * i * light, g.color[2] * i * light, q);
      }
    }

    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
  }

  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

/** Apparition avec un léger dépassement (ressort). */
function popIn(u) { return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; }
