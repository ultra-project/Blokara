// Animations des potions du lot 10, toutes en carrés et en cubes.
//
//  - Alambic, potion prolongée (poudre de voltite) : une double hélice de carrés rouges monte des trois
//    fioles, les cubes se rassemblent en un sablier de voxels (cadre de bois, verre, sable de voltite qui
//    luit) ; il pivote, se retourne d'un coup, puis vole en éclats qui retombent en étincelles.
//  - Alambic, potion renforcée (poudre lumineuse) : gerbe dorée, les cubes convergent en chiffre romain
//    (II, IV) qui tourne au-dessus de l'alambic, onde carrée au sol, puis le chiffre éclate en pluie d'or.
//  - Alambic, potion renversée (œil fermenté) : un tourbillon de carrés sombres est aspiré vers le bas,
//    anneau carré qui se referme, fumée violette.
//  - Fiole funeste bue, épreuve déclenchée par le présage : un crâne de voxels aux yeux luisants se forme
//    dans un tourbillon de carrés turquoise, fixe le joueur, puis s'effrite.
//  - Blessure sur une créature : carrés rouge sombre aspirés vers son cœur puis rejetés en éclat.
//  - Bourrasque (mort) : trois anneaux de carrés blancs et bleutés qui s'élargissent, spirales de vent.
//  - Toile (mort) : des fils de carrés blancs filent vers chaque toile tissée.
//  - Gelée (mort) : gros cubes de gelée verte qui rebondissent ; vermine : éclats de pierre et poussière.
//  - Joueur sous plume : plumes carrées qui se balancent en tombant ; sous carapace : plaques d'écaille
//    qui tournent autour de lui.
import * as THREE from 'three';
import { SHAPE, FLAG } from './particles.js';

const CAP = 900;
const rnd = (a, b) => a + Math.random() * (b - a);
const hexRgb = (h) => {
  const n = typeof h === 'number' ? h : parseInt(String(h).slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const HOURGLASS = ['ooooooo', '.gsssg.', '..gsg..', '...s...', '..g.g..', '.g.s.g.', '.g.s.g.', '.gsssg.', 'ooooooo'];
// Chiffres romains en relief, à empattements (plus lisibles en 3D que les marques des icônes).
const ROMAN_3D = { I: ['xxx', '.x.', '.x.', '.x.', '.x.', 'xxx'], V: ['x...x', 'x...x', 'x...x', '.x.x.', '.x.x.', '..x..'] };
export function romanRows(text) {
  const rows = Array(6).fill('');
  [...text].forEach((ch, i) => { const g = ROMAN_3D[ch] ?? ROMAN_3D.I; for (let r = 0; r < 6; r++) rows[r] += (i ? '..' : '') + g[r]; });
  return rows;
}
export const DROP = ['...D...', '...d...', '..ddd..', '.dDddd.', 'ddDdddd', 'ddddddd', 'ddddddd', '.ddddd.', '..ddd..'];
export const SKULL = ['.bbbbbb.', 'bbbbbbbb', 'bbbbbbbb', 'beebbeeb', 'beebbeeb', 'bbbnnbbb', '.bbbbbb.', '.bnbnbn.'];
const PAL = {
  // Teintes gardées sous le seuil du bloom (sinon tout vire au blanc), sauf ce qui doit luire.
  o: [0.3, 0.17, 0.08], g: [0.38, 0.56, 0.72], s: [0.95, 0.16, 0.08],
  x: [0.9, 0.62, 0.1], X: [0.98, 0.78, 0.25],
  b: [0.6, 0.68, 0.62], e: [0.15, 1, 0.75], n: [0.03, 0.06, 0.06],
  d: [0.55, 0.12, 0.6], D: [0.75, 0.3, 0.8],
};

/**
 * Cubes d'un glyphe 2D extrudé : liste de { to: [x, y, z], color }. `depth` couches en profondeur ; les
 * caractères de `front` ne sont posés que sur la face avant (yeux du crâne).
 */
export function glyphCubes(rows, voxel, { depth = 2, front = '', pal = PAL } = {}) {
  const h = rows.length, w = rows[0].length, out = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = rows[r][c];
    if (ch === '.' || ch === ' ') continue;
    for (let d = 0; d < depth; d++) {
      if (front.includes(ch) && d !== depth - 1) continue;
      const base = pal[ch] ?? [1, 1, 1];
      const k = 1.08 - 0.1 * ((r + c + d) % 3) + (r === 0 ? 0.12 : 0);
      out.push({ to: [(c - (w - 1) / 2) * voxel, ((h - 1) / 2 - r) * voxel, (d - (depth - 1) / 2) * voxel], color: base.map((v) => Math.min(1, v * k)) });
    }
  }
  return out;
}

export class PotionFX {
  /** @param opts { scene, particles, player: () => Player } */
  constructor({ scene, particles, player }) {
    this.scene = scene;
    this.particles = particles;
    this.player = player;
    this.time = 0;
    this.shows = [];
    this.box = new THREE.BoxGeometry(1, 1, 1);
    this.mat = new THREE.MeshBasicMaterial({ fog: false });
    this.inst = new THREE.InstancedMesh(this.box, this.mat, CAP);
    this.inst.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3);
    this.inst.frustumCulled = false;
    this.inst.count = 0;
    this.inst.renderOrder = 3;
    scene?.add(this.inst);
    this.dummy = new THREE.Object3D();
    this.col = new THREE.Color();
    this.carapaceSpin = 0;
    this.feather = 0;
    this.queue = []; // { at, fn } : gestes différés, rythmés par update (et non par l'horloge du navigateur)
  }

  later(fn, ms) {
    this.queue.push({ at: this.time + ms / 1000, fn });
  }

  get pool() { return this.particles?.pool; }

  spawn(x, y, z, vx, vy, vz, life, size, [r, g, b], a = 1, grav = 0, drag = 1, flags = FLAG.FADE | FLAG.SHRINK) {
    this.pool?.spawn(x, y, z, vx, vy, vz, life, size, r, g, b, a, SHAPE.SQUARE, grav, drag, flags);
  }

  /** Lacet qui tourne la face avant (+z) d'un glyphe posé en (x, z) vers le joueur. */
  faceTo(x, z) {
    const p = this.player?.()?.position;
    return p ? Math.atan2(p.x - x, p.z - z) : 0;
  }

  near(x, y, z, d = 48) {
    const p = this.player?.()?.position;
    return !p || (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2 < d * d;
  }

  /**
   * Un glyphe de cubes qui se rassemble (depuis `from(i)`), tourne, puis éclate.
   * opts : voxel, gather, hold, spin (tours/s), flip (retournement à mi-hauteur), burst, face (yaw fixe).
   */
  show(cx, cy, cz, cubes, opts = {}) {
    const s = { x: cx, y: cy, z: cz, t: 0, voxel: opts.voxel ?? 0.1, gather: opts.gather ?? 0.9, hold: opts.hold ?? 1.2, spin: opts.spin ?? 0.35,
      flip: opts.flip ?? false, burst: opts.burst ?? 3.5, yaw: opts.face ?? 0, onBurst: opts.onBurst ?? null, burstDone: false,
      sway: opts.sway ?? 0.55, darken: opts.darken ?? null };
    s.end = s.gather + s.hold + 1.1;
    s.cubes = cubes.map((c, i) => {
      const f = opts.from ? opts.from(i, cubes.length, c) : [rnd(-1.5, 1.5), rnd(-1.4, -0.6), rnd(-1.5, 1.5)];
      const d = Math.hypot(...c.to) || 1;
      return { ...c, from: f, delay: (i / cubes.length) * s.gather * 0.45, v: [c.to[0] / d * s.burst * rnd(0.5, 1.2), rnd(1, 4), c.to[2] / d * s.burst * rnd(0.5, 1.2) + rnd(-1, 1)], spin: rnd(-8, 8) };
    });
    this.shows.push(s);
    return s;
  }

  // --- Alambic ------------------------------------------------------------------------------------------

  onBrew(e) {
    if (!e?.kind || e.kind === 'infusion' || !this.near(e.x, e.y, e.z)) return;
    const X = e.x + 0.5, Y = e.y, Z = e.z + 0.5;
    if (e.kind === 'prolongee') this.brewLonger(X, Y, Z, e);
    else if (e.kind === 'renfort') this.brewStronger(X, Y, Z, e);
    else if (e.kind === 'renverse') this.brewCorrupt(X, Y, Z, e);
  }

  /** Double hélice rouge, puis sablier de voxels qui se retourne et éclate. */
  brewLonger(X, Y, Z, e) {
    const red = [1, 0.2, 0.12], hot = [1, 0.6, 0.4];
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 4 + k * Math.PI, up = i / 40;
        this.later(() => this.spawn(X + Math.cos(a) * 0.45, Y + 0.3 + up * 1.4, Z + Math.sin(a) * 0.45, -Math.sin(a) * 0.4, 0.6, Math.cos(a) * 0.4,
          1.1, 0.11, i % 4 ? red : hot, 1, -0.5, 1.5), i * 14);
      }
    }
    const voxel = 0.13;
    this.show(X, Y + 2.2, Z, glyphCubes(HOURGLASS, voxel, { depth: 3 }), {
      voxel, gather: 1.1, hold: 1.8, spin: 0, face: this.faceTo(X, Z), flip: true, burst: 3,
      from: (i, n) => { const a = (i / n) * Math.PI * 8, r = 0.5; return [Math.cos(a) * r, -1.4 + (i / n) * 0.8, Math.sin(a) * r]; },
      onBurst: (s) => {
        for (let i = 0; i < 90; i++) this.spawn(s.x, s.y, s.z, rnd(-3, 3), rnd(-1, 3), rnd(-3, 3), rnd(0.9, 1.6), rnd(0.06, 0.12), Math.random() < 0.5 ? red : hot, 1, 5, 0.6, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
        this.squareRing(s.x, Y + 1.02, s.z, 28, 1.3, red);
      },
    });
    this.squareRing(X, Y + 0.05, Z, 24, 0.9, red);
  }

  /** Gerbe dorée, chiffre romain de cubes qui tourne, onde carrée, pluie d'or. */
  brewStronger(X, Y, Z, e) {
    const gold = [0.95, 0.68, 0.15], pale = [1, 0.85, 0.4];
    for (let i = 0; i < 120; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.6, 2.4);
      this.spawn(X, Y + 0.7, Z, Math.cos(a) * s, rnd(2, 6), Math.sin(a) * s, rnd(0.7, 1.3), rnd(0.07, 0.13), i % 3 ? gold : pale, 1, 6, 0.8);
    }
    // Colonne de carrés dorés qui monte vers le chiffre pendant qu'il se forme.
    for (let i = 0; i < 40; i++) {
      const a = i * 0.9;
      this.later(() => this.spawn(X + Math.cos(a) * 0.3, Y + 0.8, Z + Math.sin(a) * 0.3, 0, 2.2, 0, 0.6, 0.09, i % 2 ? gold : pale, 1, 0, 0.3), i * 20);
    }
    const rows = romanRows(e.badge ?? 'II');
    const voxel = 0.13;
    const cubes = glyphCubes(rows, voxel, { depth: 2 });
    cubes.forEach((c, i) => { if (c.to[1] > voxel) c.color = PAL.X.map((v) => v * (1 - 0.05 * (i % 3))); });
    this.show(X, Y + 2.2, Z, cubes, {
      voxel, gather: 0.9, hold: 1.8, spin: 0, face: this.faceTo(X, Z), burst: 4,
      from: () => [rnd(-0.3, 0.3), -1.2, rnd(-0.3, 0.3)],
      onBurst: (s) => {
        for (let i = 0; i < 70; i++) {
          const a = rnd(0, Math.PI * 2), sp = rnd(1, 3.5);
          this.spawn(s.x, s.y, s.z, Math.cos(a) * sp, rnd(0, 3), Math.sin(a) * sp, rnd(1.2, 1.9), rnd(0.07, 0.13), i % 2 ? gold : pale, 1, 4, 0.5, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
        }
      },
    });
    this.squareRing(X, Y + 0.05, Z, 32, 1.6, gold);
    this.later(() => this.squareRing(X, Y + 0.05, Z, 32, 2.4, pale), 250);
  }

  /** Tourbillon sombre aspiré vers le bas, anneau qui se referme, fumée. */
  brewCorrupt(X, Y, Z, e) {
    const c = hexRgb(e.color ?? '#5a3a6a'), dark = [0.22, 0.08, 0.28], mid = c.map((v) => v * 0.7);
    // Une goutte de voxels se forme à l'endroit, se retourne (la potion est renversée) en noircissant,
    // puis tombe en morceaux dans l'alambic.
    const voxel = 0.13;
    const drop = glyphCubes(DROP, voxel, { depth: 3, pal: { ...PAL, d: [0.62, 0.82, 0.95], D: [0.85, 0.95, 1] } });
    this.show(X, Y + 2.1, Z, drop, { voxel, gather: 0.7, hold: 1.4, spin: 0, face: this.faceTo(X, Z), flip: true, darken: c.map((v) => Math.max(0.08, v * 0.8)), burst: 2,
      onBurst: (s) => { for (let i = 0; i < 60; i++) this.spawn(s.x + rnd(-0.4, 0.4), s.y + rnd(-0.4, 0.4), s.z + rnd(-0.4, 0.4), rnd(-0.5, 0.5), rnd(-4, -1.5), rnd(-0.5, 0.5), rnd(0.6, 1), rnd(0.07, 0.13), i % 2 ? dark : mid, 1, 6, 0.5); } });
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 6, r = 1.4 - (i / 90) * 0.9, y = Y + 2.2 - (i / 90) * 1.4;
      this.later(() => this.spawn(X + Math.cos(a) * r, y, Z + Math.sin(a) * r, -Math.cos(a) * 1.4 - Math.sin(a) * 1.2, -1.2, -Math.sin(a) * 1.4 + Math.cos(a) * 1.2,
        0.9, rnd(0.08, 0.14), i % 3 ? dark : mid, 1, 0, 1.2), i * 8);
    }
    this.later(() => {
      // L'anneau se referme : carrés lancés vers le centre.
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        this.spawn(X + Math.cos(a) * 1.6, Y + 0.6, Z + Math.sin(a) * 1.6, -Math.cos(a) * 3.2, 0, -Math.sin(a) * 3.2, 0.5, 0.09, mid, 1, 0, 0);
      }
      for (let i = 0; i < 20; i++) this.spawn(X + rnd(-0.3, 0.3), Y + 0.8, Z + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(0.4, 1), rnd(-0.3, 0.3), rnd(1.2, 2), rnd(0.12, 0.2), dark, 0.7, -0.3, 1.2, FLAG.FADE);
    }, 760);
  }

  // --- Présage funeste -------------------------------------------------------------------------------------

  /** Crâne de voxels turquoise qui se forme dans un tourbillon, fixe le joueur, puis s'effrite. */
  omen(x, y, z, face = 0, level = 1) {
    const teal = [0.2, 0.85, 0.7], dark = [0.06, 0.2, 0.2];
    for (let i = 0; i < 70 + level * 10; i++) {
      const a = (i / 70) * Math.PI * 6, r = 1.6 - (i / 70) * 0.8;
      this.later(() => this.spawn(x + Math.cos(a) * r, y - 0.8 + (i / 70) * 1.2, z + Math.sin(a) * r, -Math.sin(a) * 1.5, 0.5, Math.cos(a) * 1.5, 1, rnd(0.05, 0.1), i % 3 ? teal : dark, 1, 0, 1), i * 9);
    }
    const voxel = 0.12;
    this.show(x, y, z, glyphCubes(SKULL, voxel, { depth: 3, front: 'en' }), {
      voxel, gather: 1, hold: 1.8 + 0.2 * level, spin: 0, face, burst: 2,
      from: (i, n) => { const a = (i / n) * Math.PI * 10; return [Math.cos(a) * 1.4, -0.8 + (i / n) * 0.6, Math.sin(a) * 1.4]; },
      onBurst: (s) => {
        for (let i = 0; i < 50; i++) this.spawn(s.x + rnd(-0.35, 0.35), s.y + rnd(-0.3, 0.35), s.z + rnd(-0.35, 0.35), rnd(-0.6, 0.6), rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(1, 1.8), rnd(0.05, 0.1), i % 2 ? teal : dark, 0.9, 1.5, 1.2);
      },
    });
  }

  onDrink(e) {
    if (!/^fiole_funeste/.test(e?.id ?? '')) return;
    const pl = this.player?.();
    if (!pl) return;
    const yaw = pl.yaw ?? 0, d = 1.8;
    // Devant les yeux du joueur, tourné vers lui.
    const x = pl.position.x - Math.sin(yaw) * d, z = pl.position.z - Math.cos(yaw) * d;
    const level = 1 + ['', '_ii', '_iii', '_iv', '_v'].indexOf(e.id.replace('fiole_funeste', ''));
    this.omen(x, pl.position.y + 1.7, z, this.faceTo(x, z), level);
  }

  onTrialOmen(e) {
    if (!this.near(e.x, e.y, e.z, 64)) return;
    const pl = this.player?.();
    const face = pl ? Math.atan2(pl.position.x - (e.x + 0.5), pl.position.z - (e.z + 0.5)) : 0;
    this.omen(e.x + 0.5, e.y + 2.6, e.z + 0.5, face, e.level ?? 1);
  }

  // --- Effets sur les créatures --------------------------------------------------------------------------------

  onBlessure(e) {
    if (!this.near(e.x, e.y, e.z)) return;
    const cy = e.y + (e.h ?? 1) * 0.5, red = [0.55, 0.05, 0.06], blood = [0.85, 0.12, 0.1];
    for (let i = 0; i < 36; i++) {
      const a = rnd(0, Math.PI * 2), u = rnd(-1, 1), q = Math.sqrt(1 - u * u), r = 1.2;
      this.spawn(e.x + Math.cos(a) * q * r, cy + u * r, e.z + Math.sin(a) * q * r, -Math.cos(a) * q * 4, -u * 4, -Math.sin(a) * q * 4, 0.28, rnd(0.06, 0.1), red, 1, 0, 0);
    }
    this.later(() => {
      for (let i = 0; i < 40; i++) {
        const a = rnd(0, Math.PI * 2), u = rnd(-0.6, 1), q = Math.sqrt(1 - u * u), s = rnd(2, 4.5);
        this.spawn(e.x, cy, e.z, Math.cos(a) * q * s, u * s + 1, Math.sin(a) * q * s, rnd(0.5, 0.9), rnd(0.06, 0.12), i % 3 ? red : blood, 1, 9, 1, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
      }
    }, 280);
  }

  onGust(e) {
    if (!this.near(e.x, e.y, e.z)) return;
    const white = [0.92, 0.96, 1], blue = [0.62, 0.76, 0.95];
    [0, 120, 240].forEach((ms, k) => this.later(() => this.squareRing(e.x, e.y - 0.3 + k * 0.35, e.z, 36, e.radius * (1 + 0.25 * k), k % 2 ? blue : white), ms));
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + j * Math.PI / 2, r = 0.2 + (i / 24) * 1.6;
        this.later(() => this.spawn(e.x + Math.cos(a) * r, e.y + (i / 24) * 1.4, e.z + Math.sin(a) * r, Math.cos(a) * 3 - Math.sin(a) * 2.5, 1.2, Math.sin(a) * 3 + Math.cos(a) * 2.5,
          0.6, 0.08, j % 2 ? blue : white, 0.95, 0, 1.4), i * 12);
      }
    }
  }

  onWebs(e) {
    if (!this.near(e.x, e.y, e.z)) return;
    const silk = [0.95, 0.95, 0.9], grey = [0.75, 0.75, 0.72];
    e.cells.forEach(([cx, cy, cz], n) => {
      const tx = cx + 0.5, ty = cy + 0.5, tz = cz + 0.5;
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        this.later(() => this.spawn(e.x + (tx - e.x) * t, e.y + 0.5 + (ty - e.y - 0.5) * t + Math.sin(t * Math.PI) * 0.3, e.z + (tz - e.z) * t, 0, 0, 0, 0.7, 0.05, silk, 1, 0, 0, FLAG.FADE), n * 70 + i * 18);
      }
      this.later(() => {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          this.spawn(tx, ty, tz, Math.cos(a) * 1.6, Math.sin(a) * 1.6, rnd(-0.4, 0.4), 0.45, 0.05, i % 2 ? silk : grey, 1, 0, 2);
        }
      }, n * 70 + 240);
    });
  }

  onOoze(e) {
    if (!this.near(e.x, e.y, e.z)) return;
    const goo = [0.35, 0.78, 0.3], light = [0.6, 0.95, 0.5];
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(1, 3.5);
      this.spawn(e.x, e.y, e.z, Math.cos(a) * s, rnd(2, 6), Math.sin(a) * s, rnd(1, 1.8), rnd(0.1, 0.22), i % 3 ? goo : light, 0.92, 14, 0.4, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
    }
  }

  onVermin(e) {
    if (!this.near(e.x, e.y, e.z)) return;
    const stone = [0.55, 0.55, 0.52], dust = [0.75, 0.74, 0.7];
    for (let i = 0; i < 24 + 8 * (e.n ?? 1); i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(1, 3);
      this.spawn(e.x, e.y, e.z, Math.cos(a) * s, rnd(1, 4), Math.sin(a) * s, rnd(0.5, 1), rnd(0.05, 0.12), i % 2 ? stone : dust, 1, 12, 0.5, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
    }
  }

  /** Anneau de carrés qui s'élargit à plat. */
  squareRing(x, y, z, n, r, rgb) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.spawn(x + Math.cos(a) * 0.15, y, z + Math.sin(a) * 0.15, Math.cos(a) * r * 2.4, 0, Math.sin(a) * r * 2.4, 0.6, 0.12, rgb, 0.95, 0, 2.2);
    }
  }

  // --- Joueur sous effet --------------------------------------------------------------------------------------

  playerEffects(dt) {
    const pl = this.player?.();
    const v = pl?.vitals;
    if (!v || pl.dead || !this.pool) return;
    const p = pl.position;
    if (v.hasEffect?.('plume') && !pl.onGround && (pl.velocity?.y ?? 0) < -0.5) {
      this.feather += dt;
      while (this.feather > 0.06) {
        this.feather -= 0.06;
        const a = rnd(0, Math.PI * 2), r = rnd(0.4, 0.9);
        this.spawn(p.x + Math.cos(a) * r, p.y + rnd(0.2, 1.8), p.z + Math.sin(a) * r, Math.cos(a + 1.6) * 0.8, rnd(0.6, 1.2), Math.sin(a + 1.6) * 0.8,
          rnd(0.8, 1.3), rnd(0.05, 0.08), Math.random() < 0.7 ? [0.97, 0.95, 0.9] : [0.85, 0.8, 0.7], 0.95, -0.6, 1.8);
      }
    }
    const shell = v.effectLevel?.('carapace') ?? 0;
    if (shell) {
      this.carapaceSpin += dt * 1.6;
      const n = 6 + 2 * shell;
      for (let i = 0; i < n; i++) {
        if (Math.random() > dt * 14) continue;
        const a = this.carapaceSpin + (i / n) * Math.PI * 2, r = 0.75;
        const tone = i % 2 ? [0.42, 0.5, 0.26] : [0.62, 0.66, 0.38];
        this.spawn(p.x + Math.cos(a) * r, p.y + 0.35 + (i % 3) * 0.3, p.z + Math.sin(a) * r, -Math.sin(a) * 1.2, 0, Math.cos(a) * 1.2, 0.35, 0.11, tone, 0.95, 0, 0, FLAG.FADE);
      }
    }
  }

  // --- Boucle -----------------------------------------------------------------------------------------------

  update(dt) {
    this.time += dt;
    if (this.queue.length) {
      const due = this.queue.filter((q) => q.at <= this.time);
      if (due.length) { this.queue = this.queue.filter((q) => q.at > this.time); for (const q of due) q.fn(); }
    }
    this.playerEffects(dt);
    const d = this.dummy, inst = this.inst;
    let n = 0;
    for (const s of this.shows) {
      s.t += dt;
      const tHold = s.gather, tBurst = s.gather + s.hold;
      if (s.t >= tBurst && !s.burstDone) { s.burstDone = true; s.onBurst?.(s); }
      // Pivot : rotation continue, retournement (sablier) au milieu de la tenue, léger flottement.
      const hold = Math.max(0, Math.min(s.t, tBurst) - tHold);
      // Le glyphe reste tourné vers le joueur et se balance (ou tourne sur lui-même si spin > 0).
      const yaw = s.yaw + (s.spin ? s.spin * Math.PI * 2 * Math.max(0, s.t - tHold * 0.5) : Math.sin(s.t * 1.8) * s.sway);
      const flip = s.flip ? Math.PI * ease(Math.min(1, Math.max(0, (hold - s.hold * 0.4) / 0.45))) : 0;
      const bob = Math.sin(this.time * 3) * 0.04;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cf = Math.cos(flip), sf = Math.sin(flip);
      for (const c of s.cubes) {
        if (n >= CAP) break;
        let x, y, z, sc = s.voxel * 0.96;
        // Position du cube dans le glyphe, tournée (retournement autour de z, puis lacet).
        const [gx, gy0, gz] = c.to;
        const gy = gy0 * cf - gz * sf, gzz = gy0 * sf + gz * cf;
        const tx = gx * cy + gzz * sy, tz = -gx * sy + gzz * cy;
        if (s.t < tBurst) {
          const k = ease(Math.min(1, Math.max(0, (s.t - c.delay) / Math.max(0.1, s.gather - c.delay))));
          if (k <= 0) continue;
          const f = c.from, sw = (1 - k) * 2.5;
          x = f[0] + (tx - f[0]) * k + Math.cos(sw + c.spin) * (1 - k) * 0.3;
          y = f[1] + (gy - f[1]) * k + bob * k;
          z = f[2] + (tz - f[2]) * k + Math.sin(sw + c.spin) * (1 - k) * 0.3;
          sc *= 0.4 + 0.6 * k;
        } else {
          const u = s.t - tBurst;
          x = tx + c.v[0] * u;
          y = gy + c.v[1] * u - 6 * u * u;
          z = tz + c.v[2] * u;
          sc *= Math.max(0, 1 - u / 1.1);
          if (sc <= 0.002) continue;
        }
        d.position.set(s.x + x, s.y + y, s.z + z);
        d.rotation.set(s.t >= tBurst ? c.spin * (s.t - tBurst) : 0, yaw, flip);
        d.scale.setScalar(sc);
        d.updateMatrix();
        inst.setMatrixAt(n, d.matrix);
        // Les cubes lumineux (sable, yeux, or) pulsent pendant la tenue.
        const glow = s.t > tHold && s.t < tBurst ? 1 + 0.18 * Math.sin(this.time * 8 + c.to[1] * 20) : 1;
        let [cr, cg, cb] = c.color;
        if (s.darken && flip) { const k = flip / Math.PI; cr += (s.darken[0] - cr) * k; cg += (s.darken[1] - cg) * k; cb += (s.darken[2] - cb) * k; }
        // Teintes données en sRVB (comme les textures), sinon la conversion de sortie les délave.
        this.col.setRGB(Math.min(1, cr * glow), Math.min(1, cg * glow), Math.min(1, cb * glow), THREE.SRGBColorSpace);
        inst.setColorAt(n, this.col);
        n++;
      }
    }
    this.shows = this.shows.filter((s) => s.t < s.end);
    inst.count = n;
    if (n) {
      inst.instanceMatrix.needsUpdate = true;
      inst.instanceColor.needsUpdate = true;
    }
  }

  /** Pour warmObjects : le maillage instancié (avec couleurs par instance) compile son shader d'avance. */
  warmObjects() {
    const m = new THREE.InstancedMesh(this.box, this.mat, 1);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1), 3);
    m.frustumCulled = false;
    return m;
  }

  dispose() {
    this.scene?.remove(this.inst);
    this.inst.dispose();
    this.box.dispose();
    this.mat.dispose();
  }
}

export function bindPotionFX(events, fx) {
  const offs = [
    events.on('brew:done', (e) => fx.onBrew(e)),
    events.on('player:drink', (e) => fx.onDrink(e)),
    events.on('trial:omen', (e) => fx.onTrialOmen(e)),
    events.on('mob:blessure', (e) => fx.onBlessure(e)),
    events.on('potion:gust', (e) => fx.onGust(e)),
    events.on('potion:webs', (e) => fx.onWebs(e)),
    events.on('potion:ooze', (e) => fx.onOoze(e)),
    events.on('potion:vermin', (e) => fx.onVermin(e)),
  ];
  return () => offs.forEach((f) => f());
}
