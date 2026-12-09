// Effets des armures d'animaux (src/gameplay/bardes.js), tout en carrés.
//
//  - Barde posée : éclats de la matière (cuir : poussière et brins ; métaux : étincelles qui jaillissent des
//    rivets) tout autour du corps, puis un anneau de reflets qui monte le long des flancs.
//  - Barde ôtée : la poussière retombe, quelques éclats.
//  - Cuirasse du loup : chaque coup encaissé fait sauter des écailles ; à bout, elle éclate en une gerbe de
//    plaques ; réparée, des paillettes d'écaille viennent se coller dessus.
//  - Tatou brossé : poussière de sable, et l'écaille qui saute.
import { SHAPE, FLAG } from './particles.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = {
  cuir: [[0.55, 0.35, 0.17], [0.37, 0.23, 0.1], [0.8, 0.66, 0.44]],
  fer: [[0.75, 0.77, 0.8], [0.55, 0.58, 0.63], [1.6, 1.6, 1.7]],
  or: [[0.95, 0.75, 0.25], [0.6, 0.14, 0.12], [2, 1.7, 0.8]],
  diamant: [[0.36, 0.87, 0.84], [0.23, 0.29, 0.42], [1.6, 2.2, 2.2]],
  ecaille: [[0.75, 0.55, 0.42], [0.55, 0.38, 0.28], [0.33, 0.2, 0.13]],
};

export class MobArmorFX {
  constructor({ particles }) {
    this.particles = particles;
  }

  light(e) {
    return Math.max(0.35, this.particles?.lightAt?.(e.x, e.y, e.z) ?? 1);
  }

  onEquip(e) {
    const p = this.particles;
    if (!p) return;
    const C = COLORS[e.kind] ?? COLORS.fer, L = this.light(e), metal = e.kind !== 'cuir' && e.kind !== 'ecaille';
    const w = (e.w ?? 1) * 0.6;
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * Math.PI * 2, c = C[i % 2];
      p.pool.spawn(e.x + Math.cos(a) * w, e.y + rnd(-0.3, 0.4), e.z + Math.sin(a) * w, Math.cos(a) * rnd(1, 3), rnd(1, 3.5), Math.sin(a) * rnd(1, 3),
        rnd(0.5, 0.9), rnd(0.05, 0.1), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 9, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
    // Reflets (métal) ou brins (cuir) qui montent en spirale autour du corps.
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 4, r = w * 1.05, c = C[2];
      p.pool.spawn(e.x + Math.cos(a) * r, e.y - 0.5 + i * 0.05, e.z + Math.sin(a) * r, -Math.sin(a) * 1.2, rnd(0.8, 1.6), Math.cos(a) * 1.2,
        rnd(0.4, 0.7), metal ? rnd(0.05, 0.08) : rnd(0.04, 0.06), c[0] * (metal ? 1 : L), c[1] * (metal ? 1 : L), c[2] * (metal ? 1 : L), 1,
        SHAPE.SQUARE, metal ? -0.5 : 2, 2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onRemove(e) {
    const p = this.particles;
    if (!p) return;
    const C = COLORS[e.kind] ?? COLORS.fer, L = this.light(e);
    for (let i = 0; i < 22; i++) {
      const c = C[i % 2];
      p.pool.spawn(e.x + rnd(-0.5, 0.5), e.y + rnd(-0.2, 0.4), e.z + rnd(-0.5, 0.5), rnd(-1.5, 1.5), rnd(0.5, 2.5), rnd(-1.5, 1.5),
        rnd(0.5, 0.9), rnd(0.05, 0.09), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 12, 1, FLAG.SHRINK | FLAG.COLLIDE);
    }
  }

  onWolfHit(e) {
    const p = this.particles;
    if (!p) return;
    const L = this.light(e), n = 6 + Math.round((e.wear ?? 0) * 8);
    for (let i = 0; i < n; i++) {
      const c = COLORS.ecaille[i % 3];
      p.pool.spawn(e.x + rnd(-0.2, 0.2), e.y + rnd(0, 0.2), e.z + rnd(-0.2, 0.2), rnd(-2.5, 2.5), rnd(1.5, 4), rnd(-2.5, 2.5),
        rnd(0.5, 0.8), rnd(0.05, 0.09), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 16, 0.8, FLAG.SHRINK | FLAG.COLLIDE);
    }
  }

  onWolfBreak(e) {
    const p = this.particles;
    if (!p) return;
    const L = this.light(e);
    // Les plaques volent en éclats, grosses et lourdes, puis une couronne de poussière.
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(2, 5), c = COLORS.ecaille[i % 3];
      p.pool.spawn(e.x, e.y + rnd(-0.1, 0.2), e.z, Math.cos(a) * s, rnd(2, 6), Math.sin(a) * s,
        rnd(0.7, 1.2), rnd(0.07, 0.15), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 18, 0.6, FLAG.SHRINK | FLAG.COLLIDE);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      p.pool.spawn(e.x, e.y - 0.2, e.z, Math.cos(a) * 3.5, 0.3, Math.sin(a) * 3.5, 0.45, rnd(0.06, 0.1),
        0.8 * L, 0.72 * L, 0.62 * L, 0.7, SHAPE.SQUARE, 0, 4, FLAG.FADE | FLAG.SHRINK);
    }
  }

  onWolfRepair(e) {
    const p = this.particles;
    if (!p) return;
    const L = this.light(e);
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(0.7, 1.1), c = COLORS.ecaille[i % 2];
      p.pool.spawn(e.x + Math.cos(a) * r, e.y + rnd(0, 0.6), e.z + Math.sin(a) * r, -Math.cos(a) * r * 2.2, rnd(-0.6, 0), -Math.sin(a) * r * 2.2,
        0.42, rnd(0.04, 0.07), c[0] * L * 1.2, c[1] * L * 1.2, c[2] * L * 1.2, 1, SHAPE.SQUARE, 0, 1, FLAG.FADE);
    }
  }

  onBrush(e) {
    const p = this.particles;
    if (!p) return;
    const L = this.light(e);
    for (let i = 0; i < 10; i++) {
      p.pool.spawn(e.x + rnd(-0.25, 0.25), e.y - 0.1, e.z + rnd(-0.25, 0.25), rnd(-0.8, 0.8), rnd(0.3, 1.2), rnd(-0.8, 0.8),
        rnd(0.4, 0.8), rnd(0.03, 0.06), 0.85 * L, 0.76 * L, 0.6 * L, 0.9, SHAPE.SQUARE, 2, 2, FLAG.FADE | FLAG.SHRINK);
    }
    if (e.scute) {
      for (let i = 0; i < 8; i++) {
        const c = COLORS.ecaille[i % 3];
        p.pool.spawn(e.x, e.y, e.z, rnd(-1.5, 1.5), rnd(2, 3.5), rnd(-1.5, 1.5), 0.5, rnd(0.04, 0.07), c[0] * L, c[1] * L, c[2] * L, 1,
          SHAPE.SQUARE, 10, 1, FLAG.SHRINK);
      }
    }
  }
}

export function bindMobArmorFX(events, fx) {
  const offs = [
    events.on('barde:equip', (e) => fx.onEquip(e)),
    events.on('barde:remove', (e) => fx.onRemove(e)),
    events.on('loup:armorhit', (e) => fx.onWolfHit(e)),
    events.on('loup:armorbreak', (e) => fx.onWolfBreak(e)),
    events.on('loup:armorrepair', (e) => fx.onWolfRepair(e)),
    events.on('tatou:brush', (e) => fx.onBrush(e)),
  ];
  return () => offs.forEach((f) => f());
}
