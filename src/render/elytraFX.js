// Effets du vol plané en élytres (src/gameplay/elytres.js), tout en carrés.
//
//  - Déploiement : les étuis claquent en s'ouvrant, une gerbe d'éclats vert métallique et violets
//    jaillit du dos, et un anneau de souffle carré s'élargit autour du joueur.
//  - Plané : deux sillages de carrés d'air partent du bout des ailes, plus longs et plus nombreux avec
//    la vitesse ; au-delà d'une certaine vitesse, des stries de vent filent le long du corps.
//  - Fusée : une traînée d'étincelles brûlantes sort du dos pendant la poussée, après un éclair.
//  - Atterrissage : une couronne de poussière proportionnelle à la vitesse ; choc contre un mur :
//    éclats et poussière.
import { SHAPE, FLAG } from './particles.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const SHELL = [[0.18, 0.44, 0.31], [0.59, 0.46, 0.2], [0.41, 0.24, 0.55], [0.72, 0.92, 0.78]];

export class ElytraFX {
  /** @param opts { particles, player: () => Player } */
  constructor({ particles, player }) {
    this.particles = particles;
    this.player = player;
    this.trail = 0;
    this.time = 0;
  }

  light(p) {
    return Math.max(0.35, this.particles?.lightAt?.(p.x, p.y + 1, p.z) ?? 1);
  }

  /** Repère du joueur couché : avant (regard horizontal), côté, et point du dos. */
  frame(pl) {
    const fx = -Math.sin(pl.yaw), fz = -Math.cos(pl.yaw);
    return { fx, fz, sx: -fz, sz: fx, cx: pl.position.x, cy: pl.position.y + 0.55, cz: pl.position.z };
  }

  onOpen() {
    const pl = this.player?.(), p = this.particles;
    if (!pl || !p) return;
    const f = this.frame(pl), L = this.light(pl.position);
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, c = SHELL[i % SHELL.length], s = rnd(1.5, 4);
      p.pool.spawn(f.cx + f.sx * side * 0.3, f.cy + rnd(0, 0.3), f.cz + f.sz * side * 0.3,
        f.sx * side * s + rnd(-0.6, 0.6) + pl.velocity.x * 0.6, rnd(0.5, 2.5) + pl.velocity.y * 0.6, f.sz * side * s + rnd(-0.6, 0.6) + pl.velocity.z * 0.6,
        rnd(0.4, 0.75), rnd(0.04, 0.08), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 4, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      p.pool.spawn(f.cx, f.cy, f.cz, Math.cos(a) * 5 + pl.velocity.x * 0.7, rnd(-0.3, 0.3) + pl.velocity.y * 0.7, Math.sin(a) * 5 + pl.velocity.z * 0.7,
        0.35, rnd(0.03, 0.05), 0.92 * L, 0.96 * L, 1 * L, 0.7, SHAPE.SQUARE, 0, 5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onBoost() {
    const pl = this.player?.(), p = this.particles;
    if (!pl || !p) return;
    const f = this.frame(pl);
    for (let i = 0; i < 30; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(2, 6);
      p.pool.spawn(f.cx, f.cy, f.cz, Math.cos(a) * s, rnd(-2, 3), Math.sin(a) * s,
        rnd(0.25, 0.5), rnd(0.04, 0.08), 2.6, rnd(1.4, 2.1), 0.5, 1, SHAPE.SQUARE, 2, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onClose(e) {
    const pl = this.player?.(), p = this.particles;
    if (!pl || !p || e.reason !== 'ground') return;
    const n = Math.min(40, 10 + Math.floor((e.speed ?? 0) * 1.2)), L = this.light(pl.position);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, s = rnd(1.5, 2.5) + (e.speed ?? 0) * 0.12;
      p.pool.spawn(e.x + Math.cos(a) * 0.35, e.y + 0.05, e.z + Math.sin(a) * 0.35, Math.cos(a) * s, rnd(0.2, 1), Math.sin(a) * s,
        rnd(0.45, 0.8), rnd(0.05, 0.09), 0.62 * L, 0.57 * L, 0.5 * L, 0.9, SHAPE.SQUARE, 3, 3.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onCrash(e) {
    const p = this.particles;
    if (!p) return;
    for (let i = 0; i < 24; i++) {
      p.pool.spawn(e.x + rnd(-0.4, 0.4), e.y + rnd(0.4, 1.6), e.z + rnd(-0.4, 0.4), rnd(-3, 3), rnd(0, 3), rnd(-3, 3),
        rnd(0.4, 0.8), rnd(0.05, 0.09), 0.6, 0.56, 0.5, 1, SHAPE.SQUARE, 12, 1.5, FLAG.SHRINK);
    }
  }

  update(dt) {
    this.time += dt;
    const pl = this.player?.(), p = this.particles;
    if (!pl?.gliding || !p) { this.trail = 0; return; }
    const v = pl.velocity, speed = Math.hypot(v.x, v.y, v.z);
    const f = this.frame(pl), L = this.light(pl.position);
    // Souffle du vent : un son par demi-seconde, plus fort avec la vitesse.
    this.wind = (this.wind ?? 0) - dt;
    if (this.wind <= 0) { this.wind = 0.42; this.events?.emit('elytres:wind', { x: pl.position.x, y: pl.position.y, z: pl.position.z, speed }); }
    // Sillages du bout des ailes : leur débit suit la vitesse.
    this.trail += dt * Math.min(60, 6 + speed * 1.6);
    while (this.trail >= 1) {
      this.trail -= 1;
      for (const side of [1, -1]) {
        const back = rnd(0.1, 0.5);
        const x = f.cx + f.sx * side * 0.62 - v.x / Math.max(1, speed) * back;
        const y = f.cy + 0.05 - v.y / Math.max(1, speed) * back;
        const z = f.cz + f.sz * side * 0.62 - v.z / Math.max(1, speed) * back;
        // Les carrés gardent une bonne part de la vitesse du joueur : le sillage reste accroché aux ailes.
        p.pool.spawn(x, y, z, v.x * 0.7, v.y * 0.7, v.z * 0.7, rnd(0.35, 0.6) + speed * 0.01, rnd(0.035, 0.06),
          0.95 * L, 0.97 * L, 1 * L, 0.75, SHAPE.SQUARE, 0, 2.2, FLAG.FADE | FLAG.SHRINK);
      }
      // Stries de vent le long du corps à grande vitesse.
      if (speed > 18 && Math.random() < 0.5) {
        const a = Math.random() * Math.PI * 2, r = rnd(0.5, 1);
        p.pool.spawn(f.cx + f.sx * Math.cos(a) * r, f.cy + Math.sin(a) * r * 0.7, f.cz + f.sz * Math.cos(a) * r,
          v.x * 0.5, v.y * 0.5, v.z * 0.5, 0.18, rnd(0.02, 0.03), 0.9 * L, 0.95 * L, 1 * L, 0.45, SHAPE.SQUARE, 0, 0.5, FLAG.FADE);
      }
    }
    // Poussée de fusée : étincelles brûlantes sorties du dos.
    if (pl.boostTime > 0) {
      for (let i = 0; i < 6; i++) {
        p.pool.spawn(f.cx + rnd(-0.12, 0.12), f.cy + rnd(-0.1, 0.1), f.cz + rnd(-0.12, 0.12),
          v.x * 0.6 + rnd(-1.2, 1.2), v.y * 0.6 + rnd(-1.2, 1.2), v.z * 0.6 + rnd(-1.2, 1.2),
          rnd(0.3, 0.6), rnd(0.05, 0.08), 2.8, rnd(1.3, 2), rnd(0.3, 0.6), 1, SHAPE.SQUARE, 3, 1.5, FLAG.FADE | FLAG.SHRINK);
      }
    }
  }
}

export function bindElytraFX(events, fx) {
  fx.events = events;
  const offs = [
    events.on('elytres:open', () => fx.onOpen()),
    events.on('elytres:boost', () => fx.onBoost()),
    events.on('elytres:close', (e) => fx.onClose(e)),
    events.on('elytres:crash', (e) => fx.onCrash(e)),
  ];
  return () => offs.forEach((f) => f());
}
