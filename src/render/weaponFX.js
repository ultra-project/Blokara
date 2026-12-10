// Effets du trident et de la masse (src/gameplay/trident.js, src/gameplay/masse.js), tout en carrés.
//
//  Trident
//  - Lancer : un souffle de carrés d'air part de la main, dans l'axe du jet.
//  - Vol : un fin sillage d'écume derrière les dents ; trempé, il s'égoutte.
//  - Touché : gerbe d'écume et de gouttes, et quelques éclats d'acier.
//  - Planté : les miettes du bloc sautent de la face touchée, l'acier vibre (deux étincelles).
//  - Loyauté : au retour, une traînée de carrés turquoise lumineux qui ondule, un éclair quand il
//    s'arrache du bloc, une couronne de lumière quand il retombe dans la main.
//  - Impulsion : le joueur part en vrille dans une spirale d'eau ; trois anneaux de carrés tournent
//    autour de lui pendant tout le vol.
//
//  Masse
//  - Coup écrasant : onde de choc carrée qui court au sol (anneau de poussière aux couleurs du sol),
//    blocs qui sautent tout autour, éclats d'acier et de vent au point d'impact ; souffle de vent
//    (enchantement « souffle ») : colonne d'air qui relance le joueur.
import { SHAPE, FLAG } from './particles.js';
import { thrown } from '../gameplay/trident.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const FOAM = [[0.86, 0.95, 1], [0.62, 0.84, 0.95], [0.42, 0.7, 0.86]];
const LOYAL = [[0.45, 1.6, 1.5], [0.7, 1.9, 1.8], [0.3, 1.1, 1.3]];
const STEEL = [[0.75, 0.8, 0.84], [0.56, 0.62, 0.66]];

export class WeaponFX {
  /** @param opts { particles, world, player: () => Player } */
  constructor({ particles, world, player }) {
    this.particles = particles;
    this.world = world;
    this.player = player;
    this.time = 0;
    this.spiral = 0;
  }

  light(x, y, z) {
    return Math.max(0.35, this.particles?.lightAt?.(x, y, z) ?? 1);
  }

  /** Bloc solide sous (x, y, z), pour colorer la poussière ; 0 s'il n'y en a pas. */
  groundAt(x, y, z) {
    const w = this.world;
    if (!w?.getBlock) return 0;
    for (let d = 0; d < 3; d++) {
      const n = w.getBlock(Math.floor(x), Math.floor(y - 0.05) - d, Math.floor(z));
      if (n) return n;
    }
    return 0;
  }

  onThrow(e) {
    const pl = this.player?.(), p = this.particles;
    if (!pl || !p) return;
    const fx = -Math.sin(pl.yaw) * Math.cos(pl.pitch), fy = Math.sin(pl.pitch), fz = -Math.cos(pl.yaw) * Math.cos(pl.pitch);
    const L = this.light(e.x, e.y, e.z);
    // Cône d'air chassé vers l'avant.
    for (let i = 0; i < 18; i++) {
      const s = rnd(4, 11);
      p.pool.spawn(e.x, e.y, e.z, fx * s + rnd(-1.5, 1.5), fy * s + rnd(-1.5, 1.5), fz * s + rnd(-1.5, 1.5),
        rnd(0.18, 0.35), rnd(0.03, 0.05), 0.95 * L, 0.97 * L, 1 * L, 0.6, SHAPE.SQUARE, 0, 6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onHit(e) {
    const p = this.particles;
    if (!p) return;
    const L = this.light(e.x, e.y, e.z);
    for (let i = 0; i < 26; i++) {
      const c = FOAM[i % FOAM.length], a = Math.random() * Math.PI * 2, s = rnd(1, 4);
      p.pool.spawn(e.x, e.y, e.z, Math.cos(a) * s, rnd(1, 4.5), Math.sin(a) * s,
        rnd(0.35, 0.7), rnd(0.04, 0.08), c[0] * L, c[1] * L, c[2] * L, 0.9, SHAPE.SQUARE, 12, 1, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 6; i++) {
      const c = STEEL[i % 2];
      p.pool.spawn(e.x, e.y, e.z, rnd(-3, 3), rnd(1, 4), rnd(-3, 3), rnd(0.2, 0.35), rnd(0.03, 0.05),
        c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, 1, SHAPE.SQUARE, 10, 1, FLAG.SHRINK);
    }
  }

  onStuck(e) {
    const p = this.particles;
    if (!p) return;
    const num = this.world?.getBlock?.(e.bx, e.by, e.bz);
    // Les miettes sautent de la face tournée vers le lanceur.
    if (num) p.blockHit(e.bx, e.by, e.bz, num, e.x - e.dir.x * 2, e.y - e.dir.y * 2, e.z - e.dir.z * 2, 12);
    for (let i = 0; i < 3; i++) p.spark?.(e.x, e.y, e.z, rnd(-1.5, 1.5) - e.dir.x * 2, rnd(0.5, 2.5), rnd(-1.5, 1.5) - e.dir.z * 2, 0.3, 0.05, 6);
  }

  onReturn(e) {
    const p = this.particles;
    if (!p) return;
    // Il s'arrache : un éclair turquoise en anneau.
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, c = LOYAL[i % LOYAL.length];
      p.pool.spawn(e.x, e.y, e.z, Math.cos(a) * 3.5, rnd(-0.6, 0.6), Math.sin(a) * 3.5,
        0.4, rnd(0.05, 0.08), c[0], c[1], c[2], 1, SHAPE.SQUARE, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onLoyalTrail(e) {
    const p = this.particles;
    if (!p) return;
    const c = LOYAL[Math.floor(Math.random() * LOYAL.length)], w = Math.sin(this.time * 24) * 0.15;
    p.pool.spawn(e.x + w, e.y + rnd(-0.1, 0.1), e.z - w, rnd(-0.3, 0.3), rnd(-0.2, 0.4), rnd(-0.3, 0.3),
      rnd(0.35, 0.6), rnd(0.05, 0.09), c[0], c[1], c[2], 0.95, SHAPE.SQUARE, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
  }

  onCatch(e) {
    const p = this.particles;
    if (!p) return;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, c = LOYAL[i % LOYAL.length];
      p.pool.spawn(e.x, e.y, e.z, Math.cos(a) * 1.8, rnd(0.4, 1.6), Math.sin(a) * 1.8,
        0.35, rnd(0.04, 0.06), c[0], c[1], c[2], 1, SHAPE.SQUARE, -1, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onRiptide(e) {
    const p = this.particles;
    if (!p) return;
    this.spiral = 1;
    const L = this.light(e.x, e.y + 1, e.z);
    // Départ : explosion d'eau tout autour.
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(2, 6), c = FOAM[i % FOAM.length];
      p.pool.spawn(e.x, e.y + rnd(0, 1.6), e.z, Math.cos(a) * s, rnd(0, 4), Math.sin(a) * s,
        rnd(0.4, 0.8), rnd(0.05, 0.1), c[0] * L, c[1] * L, c[2] * L, 0.9, SHAPE.SQUARE, 14, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onSmash(e) {
    const p = this.particles;
    if (!p) return;
    const k = Math.min(1, (e.fall ?? 0) / 12);
    const gy = e.y, L = this.light(e.x, gy + 0.5, e.z);
    const ground = this.groundAt(e.x, gy, e.z);
    // Point d'impact : éclats d'acier et d'air comprimé.
    for (let i = 0; i < 22 + 20 * k; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(2, 6 + 4 * k), c = i % 3 ? [0.95, 0.97, 1] : STEEL[i % 2];
      p.pool.spawn(e.x, gy + rnd(0.4, 1.4), e.z, Math.cos(a) * s, rnd(0.5, 4 + 3 * k), Math.sin(a) * s,
        rnd(0.3, 0.55), rnd(0.07, 0.13), c[0] * L * 1.3, c[1] * L * 1.3, c[2] * L * 1.3, 1, SHAPE.SQUARE, 6, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    // Onde de choc : deux anneaux carrés qui courent au sol (un rapide d'air, un lent de poussière).
    const n = 36 + Math.floor(28 * k);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      p.pool.spawn(e.x + ca * 0.4, gy + 0.1, e.z + sa * 0.4, ca * (9 + 6 * k), 0.3, sa * (9 + 6 * k),
        0.45, rnd(0.12, 0.2), 0.92 * L, 0.95 * L, 1 * L, 0.85, SHAPE.SQUARE, 0, 3.5, FLAG.FADE | FLAG.SHRINK);
      p.pool.spawn(e.x + ca * 0.3, gy + 0.25, e.z + sa * 0.3, ca * (5 + 3 * k), rnd(0.5, 1.5), sa * (5 + 3 * k),
        0.6, rnd(0.1, 0.16), 0.8 * L, 0.84 * L, 0.9 * L, 0.6, SHAPE.SQUARE, 0, 2.5, FLAG.FADE);
      if (ground) p.chip(ground, e.x + ca * 0.5, gy + 0.1, e.z + sa * 0.5, ca * rnd(3, 5 + 3 * k), rnd(1.5, 3.5 + 3 * k), sa * rnd(3, 5 + 3 * k),
        L, rnd(0.12, 0.22), rnd(0.7, 1.2));
    }
    // Poussière lourde qui retombe.
    if (ground) p.dust(e.x, gy, e.z, ground, 20 + Math.floor(20 * k), 3 + 3 * k);
    // Souffle : colonne d'air qui relance le joueur vers le ciel.
    if (e.burst > 0) {
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2, r = rnd(0.2, 1.1);
        p.pool.spawn(e.px + Math.cos(a) * r, e.py + rnd(0, 0.4), e.pz + Math.sin(a) * r, Math.cos(a) * 0.8, rnd(6, 12), Math.sin(a) * 0.8,
          rnd(0.4, 0.7), rnd(0.07, 0.12), 0.85, 0.92, 1, 0.75, SHAPE.SQUARE, 0, 2, FLAG.FADE | FLAG.SHRINK);
      }
    }
  }

  update(dt) {
    this.time += dt;
    const p = this.particles;
    if (!p) return;
    // Sillage des tridents en vol.
    for (const t of thrown) {
      if (t.state === 'returning' && !t.removed) {
        // Loyauté : un ruban de carrés turquoise lumineux qui ondule derrière le manche.
        const q = t.position;
        for (let i = 0; i < 4; i++) {
          const b = rnd(0, 0.9), w = Math.sin(this.time * 18 + i) * 0.18, c = LOYAL[i % LOYAL.length];
          p.pool.spawn(q.x - t.dir.x * b + w * t.dir.z, q.y - t.dir.y * b + Math.cos(this.time * 18 + i) * 0.12, q.z - t.dir.z * b - w * t.dir.x,
            rnd(-0.3, 0.3), rnd(-0.1, 0.4), rnd(-0.3, 0.3), rnd(0.35, 0.6), rnd(0.07, 0.12), c[0], c[1], c[2], 1, SHAPE.SQUARE, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
        }
        continue;
      }
      if (t.state !== 'flying') continue;
      const q = t.position, L = this.light(q.x, q.y, q.z);
      for (let i = 0; i < 4; i++) {
        const c = FOAM[(i + Math.floor(this.time * 30)) % FOAM.length], b = rnd(0, 0.5);
        p.pool.spawn(q.x - t.dir.x * (0.8 + b), q.y - t.dir.y * (0.8 + b), q.z - t.dir.z * (0.8 + b), rnd(-0.2, 0.2), rnd(-0.4, 0.1), rnd(-0.2, 0.2),
          rnd(0.3, 0.5), rnd(0.05, 0.08), c[0] * L, c[1] * L, c[2] * L, 0.75, SHAPE.SQUARE, 2, 1, FLAG.FADE | FLAG.SHRINK);
      }
    }
    // Impulsion : trois anneaux d'eau en spirale autour du joueur qui file.
    const pl = this.player?.();
    if (pl?.riptide > 0) {
      const v = pl.velocity, sp = Math.hypot(v.x, v.y, v.z) || 1;
      const f = { x: v.x / sp, y: v.y / sp, z: v.z / sp };
      // Deux vecteurs perpendiculaires à la trajectoire.
      let ux = -f.z, uy = 0, uz = f.x;
      const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
      if (Math.abs(f.y) > 0.98) { ux = 1; uz = 0; }
      const wx = f.y * uz - f.z * uy, wy = f.z * ux - f.x * uz, wz = f.x * uy - f.y * ux;
      const cx = pl.position.x, cy = pl.position.y + 0.9, cz = pl.position.z, L = this.light(cx, cy, cz);
      for (let ring = 0; ring < 3; ring++) {
        const back = ring * 0.7, r = 0.7 + ring * 0.25;
        for (let i = 0; i < 7; i++) {
          const a = this.time * 22 + ring * 2.1 + (i / 7) * Math.PI * 2;
          const ca = Math.cos(a) * r, sa = Math.sin(a) * r, c = FOAM[(ring + i) % FOAM.length];
          p.pool.spawn(cx + ux * ca + wx * sa - f.x * back, cy + uy * ca + wy * sa - f.y * back, cz + uz * ca + wz * sa - f.z * back,
            v.x * 0.55, v.y * 0.55, v.z * 0.55, rnd(0.3, 0.45), rnd(0.09, 0.15), c[0] * L, c[1] * L, c[2] * L, 0.9,
            SHAPE.SQUARE, 0, 1, FLAG.FADE | FLAG.SHRINK);
        }
      }
    }
  }
}

export function bindWeaponFX(events, fx) {
  const offs = [
    events.on('trident:throw', (e) => fx.onThrow(e)),
    events.on('trident:hit', (e) => fx.onHit(e)),
    events.on('trident:stuck', (e) => fx.onStuck(e)),
    events.on('trident:return', (e) => fx.onReturn(e)),
    events.on('trident:trail', (e) => fx.onLoyalTrail(e)),
    events.on('trident:catch', (e) => fx.onCatch(e)),
    events.on('trident:riptide', (e) => fx.onRiptide(e)),
    events.on('masse:smash', (e) => fx.onSmash(e)),
  ];
  return () => offs.forEach((f) => f());
}
