// Colonnes de bulles du sable des âmes : sous l'eau, chaque bloc de sable des âmes souffle un geyser.
//
// Au fond, le sable frémit : des grains bruns dansent au-dessus du bloc, de minuscules bulles naissent
// à sa surface et filent vers le centre. La colonne monte en hélices emmêlées : des bulles carrées de
// toutes tailles (les grosses au cœur, plus rapides ; les petites en larges spirales) et, de temps en
// temps, une âme prisonnière, un visage pâle qui luit et monte lentement en tournoyant. À la surface,
// l'eau bouillonne : écume qui s'étale, gouttes qui sautent, buée pâle, et toutes les secondes un gros
// « bloop » (gerbe de gouttes et anneau d'écume). L'âme qui crève la surface s'en échappe en volute,
// escortée de lueurs. Sous un plafond, les bulles s'étalent en nappe contre lui. Le joueur pris dans la
// colonne est enveloppé de bulles.
//
// Les colonnes viennent du mailleur (chunk.vents : x, y, z, surface, ouvert). Tout passe par le pool
// commun (sa densité suit la qualité graphique), en carrés comme le reste du jeu.
// Logique pure : testée sans rendu (tests/bubble-columns.test.js).
import { SHAPE, FLAG } from './particles.js';

const RADIUS_CHUNKS = 3;      // colonnes prises en compte autour du joueur (48 blocs)
const MAX_VENTS = 20;         // les plus proches seulement
const REFRESH = 0.4;          // secondes entre deux relevés
const GRAVITY = 20;
const MAX_PER_SECOND = 900;   // plafond de toutes les colonnes réunies (le pool est partagé)
const MAX_WISPS = 24;
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

// Couleurs (avant lumière).
const SAND = [[0.33, 0.25, 0.18], [0.27, 0.2, 0.14], [0.4, 0.31, 0.22], [0.2, 0.15, 0.11]];
const SOUL = [0.5, 0.9, 1.0];

/** Vitesse de montée d'une bulle selon sa taille : les grosses filent, les petites flânent. */
export function riseSpeed(size) {
  return 1.5 + size * 13;
}

/**
 * Bulle en hélice autour de l'axe (cx, cz) : position sur le cercle de rayon r à l'angle a, vitesse
 * tangente `t` (signe = sens de rotation) et vitesse de rotation spin = t / r, pour que le pool la fasse
 * tourner exactement autour de l'axe (voir ParticlePool.update).
 */
export function helix(cx, cz, r, a, t) {
  return { x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, vx: -Math.sin(a) * t, vz: Math.cos(a) * t, spin: t / r };
}

export class BubbleColumnFX {
  /**
   * @param world     { chunks: Map de Chunk (vents) }
   * @param particles ParticleSystem (pool, lightAt)
   * @param around    Surroundings : reçoit `column` (colonne la plus proche, pour le son)
   * @param player    { position, bubbleColumn, eyeHeight } : bulles autour du joueur porté
   */
  constructor({ world, particles, around = null, player = null }) {
    this.world = world;
    this.particles = particles;
    this.player = player;
    this.list = [];           // colonnes suivies, triées par distance
    this.wisps = [];          // âmes en route vers la surface : { t, x, y, z }
    this.timer = 0;
    this.time = 0;
    this.wasCarried = false;
    this.carryAcc = 0;
    this.nearest = { distance: Infinity, x: 0, y: 0, z: 0, surface: 0, open: 0, count: 0, bloop: 0 };
    if (around) around.column = this.nearest;
  }

  /** Relève les colonnes proches de `eye` dans les chunks chargés. */
  refresh(eye) {
    const chunks = this.world?.chunks;
    const found = [];
    if (chunks) {
      const ecx = Math.floor(eye.x / 16), ecz = Math.floor(eye.z / 16);
      for (const chunk of chunks.values()) {
        const v = chunk.vents;
        if (!v || v.length === 0 || Math.abs(chunk.cx - ecx) > RADIUS_CHUNKS || Math.abs(chunk.cz - ecz) > RADIUS_CHUNKS) continue;
        for (let i = 0; i < v.length; i += 5) {
          const x = v[i], y = v[i + 1], z = v[i + 2], surface = v[i + 3], open = v[i + 4];
          const cy = Math.max(y, Math.min(surface, eye.y)); // point de la colonne le plus proche
          found.push({ x, y, z, surface, open, d: Math.hypot(x - eye.x, cy - eye.y, z - eye.z) });
        }
      }
    }
    found.sort((a, b) => a.d - b.d);
    const old = new Map(this.list.map((c) => [`${c.x},${c.y},${c.z}`, c]));
    const p = this.particles;
    this.list = found.slice(0, MAX_VENTS).map((c) => {
      const o = old.get(`${c.x},${c.y},${c.z}`);
      return {
        ...c,
        acc: o?.acc ?? Math.random(), base: o?.base ?? Math.random(), top: o?.top ?? Math.random(),
        soul: o?.soul ?? rnd(0.5, 4), bloop: o?.bloop ?? rnd(0.3, 1.5),
        lightLow: p.lightAt(c.x, c.y + 0.2, c.z), lightHigh: p.lightAt(c.x, c.surface + 0.3, c.z),
      };
    });
    const n = this.nearest;
    const c = this.list[0];
    n.distance = c ? c.d : Infinity;
    n.count = found.length;
    if (c) { n.x = c.x; n.y = c.y; n.z = c.z; n.surface = c.surface; n.open = c.open; }
  }

  update(dt, eye) {
    this.time += dt;
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = REFRESH; this.refresh(eye); }
    if (!this.particles?.enabled) { this.wisps.length = 0; return; }
    dt = Math.min(dt, 0.1);
    let budget = Math.ceil(MAX_PER_SECOND * dt);
    const take = (n) => { n = Math.min(n, budget); budget -= n; return n; };

    for (const c of this.list) {
      // Moins de détail au loin : à 40 blocs, on ne voit plus que la colonne.
      const lod = c.d < 12 ? 1 : c.d < 24 ? 0.5 : c.d < 40 ? 0.22 : 0;
      if (lod === 0) continue;
      const h = c.surface - c.y;
      // La colonne : ~40 bulles par seconde tout près.
      c.acc += dt * 40 * lod;
      for (let n = take(Math.min(24, Math.floor(c.acc))); n > 0; n--) this.columnBubble(c, h);
      c.acc -= Math.floor(c.acc);
      // Le fond (grains de sable, bulles naissantes, lueurs) : seulement de près.
      if (lod >= 0.5) {
        c.base += dt * 18 * lod;
        for (let n = take(Math.min(12, Math.floor(c.base))); n > 0; n--) this.baseDetail(c);
        c.base -= Math.floor(c.base);
      }
      // La surface : bouillonnement continu, gros « bloop » de temps en temps.
      if (h > 0.4) {
        c.top += dt * (c.open ? 30 : 14) * lod;
        for (let n = take(Math.min(16, Math.floor(c.top))); n > 0; n--) {
          if (c.open) this.surfaceDetail(c); else this.ceilingBubble(c);
        }
        c.top -= Math.floor(c.top);
        if (c.open && (c.bloop -= dt) <= 0) {
          c.bloop = rnd(0.5, 1.6) / Math.max(0.35, lod);
          if (budget > 20) { budget -= 20; this.bloop(c); }
          if (c === this.list[0]) this.nearest.bloop++; // le son de l'éclatement (ambience.js)
        }
      }
      // Une âme prisonnière remonte de temps en temps.
      if (lod >= 0.5 && h > 1.2 && (c.soul -= dt) <= 0) {
        c.soul = rnd(2.5, 6.5);
        this.soulBubble(c);
      }
    }

    // Âmes arrivées à la surface : elles s'échappent en volute.
    for (let i = this.wisps.length - 1; i >= 0; i--) {
      const w = this.wisps[i];
      if (w.t > this.time) continue;
      this.wisps.splice(i, 1);
      if (budget > 14) { budget -= 14; this.soulWisp(w.x, w.y, w.z); }
    }

    this.carried(dt, budget);
  }

  /** Bulle de la colonne, en hélice de l'axe jusqu'à la surface. */
  columnBubble(c, h) {
    const roll = Math.random();
    const size = roll < 0.66 ? rnd(0.045, 0.075) : roll < 0.94 ? rnd(0.085, 0.125) : rnd(0.14, 0.2);
    // Les grosses montent près du cœur, les petites tournent plus large.
    const r = size > 0.13 ? rnd(0.03, 0.12) : rnd(0.06, 0.36);
    const t = rnd(0.35, 1.3) * sign() * (size > 0.13 ? 0.6 : 1);
    const y0 = c.y + rnd(0.02, 0.35);
    const vy = riseSpeed(size) * rnd(0.85, 1.15);
    const life = Math.max(0.1, (c.surface - y0) / vy - 0.02);
    const k = this.lightAlong(c, (y0 - c.y + h * 0.5) / Math.max(1, h)) * rnd(0.92, 1.08);
    const soulish = Math.random() < 0.18; // un reflet bleuté d'âme dans certaines bulles
    const H = helix(c.x, c.z, r, Math.random() * TAU, t);
    this.particles.pool.spawn(H.x, y0, H.z, H.vx, vy, H.vz, life, size,
      (soulish ? 0.62 : 0.8) * k, (soulish ? 0.95 : 0.92) * k, k, 0.88, SHAPE.CUBE_BUBBLE, 0, 0, FLAG.WATER_ONLY, 0, H.spin);
  }

  /** Détail du fond : grain de sable soulevé, bulle naissante, lueur d'âme. */
  baseDetail(c) {
    const pool = this.particles.pool;
    const k = c.lightLow;
    const r = Math.random();
    if (r < 0.45) {
      // Grain de sable qui danse au-dessus du bloc puis retombe.
      const col = SAND[Math.floor(Math.random() * SAND.length)];
      const H = helix(c.x, c.z, rnd(0.08, 0.42), Math.random() * TAU, rnd(0.3, 0.9) * sign());
      const g = k * rnd(0.85, 1.1);
      pool.spawn(H.x, c.y + 0.03, H.z, H.vx, rnd(0.9, 2.2), H.vz, rnd(0.8, 1.5), rnd(0.025, 0.05),
        col[0] * g, col[1] * g, col[2] * g, 1, SHAPE.SQUARE, 2.6, 1.2, FLAG.COLLIDE | FLAG.SHRINK, 0, H.spin);
    } else if (r < 0.88) {
      // Bulle qui naît sur le sable, gonfle et file vers le cœur de la colonne.
      const px = c.x + rnd(-0.45, 0.45), pz = c.z + rnd(-0.45, 0.45);
      pool.spawn(px, c.y + 0.03, pz, (c.x - px) * 1.4, rnd(0.25, 0.7), (c.z - pz) * 1.4, rnd(0.45, 0.8), rnd(0.02, 0.035),
        0.8 * k, 0.92 * k, k, 0.85, SHAPE.CUBE_BUBBLE, -1.5, 0.5, FLAG.WATER_ONLY | FLAG.FADE, 1.2);
    } else {
      // Lueur d'âme qui s'échappe du sable et monte en tournoyant.
      const H = helix(c.x, c.z, rnd(0.1, 0.3), Math.random() * TAU, rnd(0.4, 0.8) * sign());
      pool.spawn(H.x, c.y + 0.1, H.z, H.vx, rnd(0.5, 1.1), H.vz, rnd(1.2, 2.2), rnd(0.035, 0.06),
        SOUL[0], SOUL[1], SOUL[2], 0.9, SHAPE.GLOW, 0, 0, FLAG.WATER_ONLY | FLAG.FADE | FLAG.SHRINK, 0, H.spin);
    }
  }

  /** Surface à l'air libre : écume, gouttes qui sautent, buée. */
  surfaceDetail(c) {
    const pool = this.particles.pool;
    const k = c.lightHigh;
    const y = c.surface;
    const r = Math.random();
    const a = Math.random() * TAU;
    if (r < 0.5) {
      // Écume : carrés plats qui s'écartent du bouillon et s'étalent en s'effaçant.
      const d = rnd(0, 0.3), s = rnd(0.25, 0.85), w = k * rnd(0.92, 1.03);
      pool.spawn(c.x + Math.cos(a) * d, y + rnd(0.01, 0.04), c.z + Math.sin(a) * d, Math.cos(a) * s, 0, Math.sin(a) * s,
        rnd(0.8, 1.5), rnd(0.07, 0.15), 0.93 * w, 0.97 * w, w, 0.82, SHAPE.SQUARE, 0, 1.6, FLAG.FADE, 1.0);
    } else if (r < 0.82) {
      // Goutte qui jaillit du dôme d'eau soulevé par les bulles.
      const d = rnd(0, 0.22), s = rnd(0.2, 1.0), w = k * rnd(0.9, 1.1);
      pool.spawn(c.x + Math.cos(a) * d, y + 0.05, c.z + Math.sin(a) * d, Math.cos(a) * s, rnd(1.6, 3.4), Math.sin(a) * s,
        rnd(0.35, 0.6), rnd(0.03, 0.06), 0.72 * w, 0.88 * w, w, 0.9, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.SHRINK);
    } else if (r < 0.94) {
      // Bulle qui affleure et éclate : petit carré clair posé sur l'eau.
      const d = rnd(0, 0.35);
      pool.spawn(c.x + Math.cos(a) * d, y + 0.02, c.z + Math.sin(a) * d, 0, 0, 0, rnd(0.2, 0.45), rnd(0.06, 0.12),
        0.9 * k, 0.97 * k, k, 0.9, SHAPE.CUBE_BUBBLE, 0, 0, FLAG.SHRINK, 0.3);
    } else {
      // Buée pâle qui monte du bouillon.
      const w = k * rnd(0.95, 1.05);
      pool.spawn(c.x + rnd(-0.3, 0.3), y + rnd(0.05, 0.3), c.z + rnd(-0.3, 0.3), rnd(-0.15, 0.15), rnd(0.25, 0.6), rnd(-0.15, 0.15),
        rnd(1.2, 2.2), rnd(0.25, 0.42), 0.9 * w, 0.95 * w, w, rnd(0.18, 0.3), SHAPE.SQUARE, -0.1, 0.8, FLAG.FADE, 1.1);
    }
  }

  /** Sous un plafond : les bulles s'écrasent contre lui et s'étalent en nappe. */
  ceilingBubble(c) {
    const k = c.lightHigh;
    const a = Math.random() * TAU, s = rnd(0.3, 1.0);
    this.particles.pool.spawn(c.x + Math.cos(a) * 0.15, c.surface - rnd(0.04, 0.1), c.z + Math.sin(a) * 0.15,
      Math.cos(a) * s, 0, Math.sin(a) * s, rnd(1.4, 2.6), rnd(0.045, 0.09),
      0.82 * k, 0.93 * k, k, 0.85, SHAPE.CUBE_BUBBLE, 0, 0.9, FLAG.WATER_ONLY | FLAG.FADE);
  }

  /** Gros éclatement à la surface : gerbe de gouttes et anneau d'écume qui s'élargit. */
  bloop(c) {
    const pool = this.particles.pool;
    const k = c.lightHigh;
    const y = c.surface;
    const ox = c.x + rnd(-0.15, 0.15), oz = c.z + rnd(-0.15, 0.15);
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * TAU, s = rnd(0.4, 1.5), w = k * rnd(0.9, 1.1);
      pool.spawn(ox, y + 0.08, oz, Math.cos(a) * s, rnd(2.8, 5), Math.sin(a) * s,
        rnd(0.4, 0.75), rnd(0.035, 0.07), 0.7 * w, 0.87 * w, w, 0.92, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.SHRINK);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + rnd(-0.1, 0.1);
      pool.spawn(ox + Math.cos(a) * 0.1, y + 0.02, oz + Math.sin(a) * 0.1, Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1,
        rnd(0.6, 0.9), rnd(0.08, 0.12), 0.95 * k, 0.98 * k, k, 0.85, SHAPE.SQUARE, 0, 2.2, FLAG.FADE, 0.6);
    }
  }

  /** Âme prisonnière : un visage pâle qui monte lentement en tournoyant, une traîne de lueurs. */
  soulBubble(c) {
    const pool = this.particles.pool;
    const vy = rnd(1.1, 1.5);
    const life = Math.max(0.2, (c.surface - c.y - 0.15) / vy);
    const H = helix(c.x, c.z, rnd(0.08, 0.16), Math.random() * TAU, rnd(0.25, 0.45) * sign());
    pool.spawn(H.x, c.y + 0.15, H.z, H.vx, vy, H.vz, life, rnd(0.16, 0.22),
      SOUL[0], SOUL[1], SOUL[2], 0.85, SHAPE.SOUL, 0, 0, FLAG.WATER_ONLY, 0, H.spin);
    // Traîne : quelques lueurs qui suivent la même hélice, en léger retard.
    for (let i = 1; i <= 4; i++) {
      pool.spawn(H.x, c.y + 0.15 - i * 0.12, H.z, H.vx, vy, H.vz, Math.max(0.1, life - 0.2), 0.05 - i * 0.007,
        SOUL[0], SOUL[1], SOUL[2], 0.7, SHAPE.GLOW, 0, 0, FLAG.WATER_ONLY | FLAG.FADE, 0, H.spin);
    }
    if (c.open && this.wisps.length < MAX_WISPS) this.wisps.push({ t: this.time + life, x: c.x, y: c.surface, z: c.z });
  }

  /** L'âme crève la surface : volute pâle qui s'élève, lueurs en spirale, petit anneau d'écume. */
  soulWisp(x, y, z) {
    const pool = this.particles.pool;
    const H = helix(x, z, 0.12, Math.random() * TAU, 0.22 * sign());
    pool.spawn(H.x, y + 0.15, H.z, H.vx, rnd(0.55, 0.8), H.vz, rnd(2, 2.8), 0.22,
      SOUL[0], SOUL[1], SOUL[2], 0.6, SHAPE.SOUL, -0.05, 0.2, FLAG.FADE, 0.7, H.spin);
    for (let i = 0; i < 8; i++) {
      const G = helix(x, z, rnd(0.2, 0.45), (i / 8) * TAU, rnd(0.5, 0.9));
      pool.spawn(G.x, y + rnd(0.05, 0.4), G.z, G.vx, rnd(0.5, 1.1), G.vz, rnd(1.2, 2), rnd(0.035, 0.06),
        SOUL[0], SOUL[1], SOUL[2], 0.9, SHAPE.GLOW, 0, 0.3, FLAG.FADE | FLAG.SHRINK, 0, G.spin);
    }
    for (let i = 0; i < 4; i++) {
      pool.spawn(x + rnd(-0.2, 0.2), y + rnd(0.1, 0.5), z + rnd(-0.2, 0.2), rnd(-0.1, 0.1), rnd(0.3, 0.5), rnd(-0.1, 0.1),
        rnd(1.5, 2.4), rnd(0.3, 0.45), 0.6, 0.85, 0.95, 0.16, SHAPE.SQUARE, 0, 0.6, FLAG.FADE, 1.4);
    }
  }

  /** Joueur porté par une colonne : bouffée de bulles à l'entrée, puis un manteau de bulles autour de lui. */
  carried(dt, budget) {
    const pl = this.player;
    const inside = !!pl && pl.bubbleColumn > 0;
    if (!inside) { this.wasCarried = false; this.carryAcc = 0; return; }
    const pool = this.particles.pool;
    const p = pl.position, hgt = pl.eyeHeight ?? 1.62;
    const k = this.particles.lightAt(p.x, p.y + 1, p.z);
    const spawn = () => {
      const H = helix(p.x, p.z, rnd(0.35, 0.8), Math.random() * TAU, rnd(0.4, 1.2) * sign());
      const size = rnd(0.03, 0.08);
      pool.spawn(H.x, p.y + rnd(-0.3, hgt + 0.2), H.z, H.vx, riseSpeed(size) + rnd(0.5, 1.5), H.vz, rnd(0.4, 1.0), size,
        0.82 * k, 0.94 * k, k, 0.8, SHAPE.CUBE_BUBBLE, 0, 0, FLAG.WATER_ONLY | FLAG.FADE, 0, H.spin);
    };
    if (!this.wasCarried) for (let i = 0; i < Math.min(40, budget); i++) spawn();
    this.wasCarried = true;
    this.carryAcc += dt * 50;
    const n = Math.min(Math.floor(this.carryAcc), Math.max(0, budget - 40));
    this.carryAcc -= Math.floor(this.carryAcc);
    for (let i = 0; i < n; i++) spawn();
  }

  /** Lumière le long de la colonne (0 = fond, 1 = surface). */
  lightAlong(c, u) {
    u = Math.max(0, Math.min(1, u));
    return c.lightLow + (c.lightHigh - c.lightLow) * u;
  }
}
