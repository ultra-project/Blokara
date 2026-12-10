// Embruns des cascades : au pied de chaque chute d'eau, des gouttes jaillissent en couronne, une
// brume de grands carrés pâles monte et s'efface, des gouttes se détachent du haut de la chute et
// glissent le long du rideau d'eau. Au pied d'une chute de lave : étincelles et fumée.
//
// Les pieds des chutes viennent du mailleur (chunk.falls : x, y, z, ±hauteur), qu'elles soient nées
// à la génération ou faites par le joueur. Tout est en carrés, comme le reste du jeu, et passe par le
// pool de particules commun (sa densité suit la qualité graphique). Logique pure : testée sans rendu.
import { SHAPE, FLAG } from './particles.js';

const RADIUS_CHUNKS = 3;      // chutes prises en compte autour du joueur (48 blocs)
const MAX_FALLS = 14;         // les plus proches seulement
const REFRESH = 0.4;          // secondes entre deux relevés
const GRAVITY = 20;
const MAX_PER_SECOND = 420;   // plafond de toutes les chutes réunies (le pool est partagé)
const rnd = (a, b) => a + Math.random() * (b - a);

export class WaterfallFX {
  /**
   * @param world     { chunks: Map de Chunk (falls), CHUNK_SIZE implicite 16 }
   * @param particles ParticleSystem (pool, lightAt)
   * @param around    Surroundings : reçoit `fall` (chute d'eau la plus proche, pour le son)
   */
  constructor({ world, particles, around = null }) {
    this.world = world;
    this.particles = particles;
    this.around = around;
    this.list = [];           // [{ x, y, z, h, d, acc }] triées par distance
    this.timer = 0;
    this.nearest = { distance: Infinity, height: 0, x: 0, y: 0, z: 0 };
    if (around) around.fall = this.nearest;
  }

  /** Relève les chutes proches de `eye` dans les chunks chargés. */
  refresh(eye) {
    const chunks = this.world?.chunks;
    const found = [];
    if (chunks) {
      const ecx = Math.floor(eye.x / 16), ecz = Math.floor(eye.z / 16);
      for (const chunk of chunks.values()) {
        const f = chunk.falls;
        if (!f || f.length === 0 || Math.abs(chunk.cx - ecx) > RADIUS_CHUNKS || Math.abs(chunk.cz - ecz) > RADIUS_CHUNKS) continue;
        for (let i = 0; i < f.length; i += 4) {
          const h = f[i + 3];
          const x = f[i], y = f[i + 1], z = f[i + 2];
          // Distance au point le plus proche de la colonne (le joueur peut être en haut).
          const cy = Math.max(y, Math.min(y + Math.abs(h), eye.y));
          const d = Math.hypot(x - eye.x, cy - eye.y, z - eye.z);
          found.push({ x, y, z, h, d });
        }
      }
    }
    found.sort((a, b) => a.d - b.d);
    // On garde l'accumulateur des chutes déjà suivies (émission régulière d'un relevé à l'autre).
    const old = new Map(this.list.map((f) => [`${f.x},${f.y},${f.z}`, f.acc]));
    this.list = found.slice(0, MAX_FALLS).map((f) => ({ ...f, acc: old.get(`${f.x},${f.y},${f.z}`) ?? Math.random() }));
    const n = this.nearest;
    const w = this.list.find((f) => f.h > 0);
    n.distance = w ? w.d : Infinity;
    n.height = w ? w.h : 0;
    if (w) { n.x = w.x; n.y = w.y; n.z = w.z; }
  }

  update(dt, eye) {
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = REFRESH; this.refresh(eye); }
    if (!this.particles?.enabled) return;
    let budget = Math.ceil(MAX_PER_SECOND * Math.min(dt, 0.1));
    for (const f of this.list) {
      // Moins de particules au loin : à 40 blocs on n'en voit presque plus le détail.
      const lod = f.d < 16 ? 1 : f.d < 32 ? 0.55 : 0.25;
      const h = Math.min(40, Math.abs(f.h));
      // Une petite marche (moins de 3 blocs) ne fait que clapoter : quelques gouttes, pas de brume.
      f.acc += dt * (h < 3 ? 2 + h * 2 : 20 + h * 1.6) * lod;
      let n = Math.floor(f.acc);
      if (n > 16) n = 16; // rattrapage borné après une image lente
      f.acc -= Math.floor(f.acc);
      n = Math.min(n, budget);
      budget -= n;
      for (let i = 0; i < n; i++) {
        if (f.h > 0) this.emitWater(f, h);
        else this.emitLava(f, h);
      }
    }
  }

  /** Une particule de cascade, tirée parmi : goutte projetée, brume, goutte qui glisse le long du rideau. */
  emitWater(f, h) {
    const pool = this.particles.pool;
    const light = this.particles.lightAt(f.x, f.y + 1, f.z);
    // Petite marche : seulement gouttes et écume (sinon une eau qui dévale une pente serait noyée de brume).
    const r = h < 3 ? Math.random() * 0.52 : Math.random();
    const power = 0.6 + Math.min(1, h / 20) * 0.8; // une chute haute frappe plus fort
    if (r < 0.42) {
      // Goutte projetée en couronne depuis le point d'impact.
      const a = Math.random() * Math.PI * 2, s = rnd(0.8, 2.8) * power;
      const k = light * rnd(0.95, 1.1);
      pool.spawn(f.x + Math.cos(a) * 0.35, f.y + rnd(0.05, 0.4), f.z + Math.sin(a) * 0.35,
        Math.cos(a) * s, rnd(2.5, 6) * power, Math.sin(a) * s,
        rnd(0.5, 1), rnd(0.08, 0.16), 0.85 * k, 0.94 * k, 1.0 * k, 0.95, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    } else if (r < 0.52) {
      // Écume qui file au ras de l'eau (ou du sol) en s'éloignant du pied de la chute.
      const a = Math.random() * Math.PI * 2, s = rnd(0.6, 1.6) * power;
      const k = light * rnd(0.95, 1.05);
      pool.spawn(f.x + Math.cos(a) * 0.5, f.y + 0.08, f.z + Math.sin(a) * 0.5,
        Math.cos(a) * s, 0, Math.sin(a) * s,
        rnd(0.8, 1.5), rnd(0.12, 0.22), 0.95 * k, 0.98 * k, 1.0 * k, 0.9, SHAPE.SQUARE, 0, 1.4, FLAG.FADE | FLAG.SHRINK);
    } else if (r < 0.8) {
      // Brume : grands carrés pâles qui montent, grossissent et s'effacent.
      const a = Math.random() * Math.PI * 2, s = rnd(0.2, 0.9) * power;
      const k = light * rnd(0.95, 1.05);
      pool.spawn(f.x + rnd(-0.6, 0.6), f.y + rnd(0.2, 1.2), f.z + rnd(-0.6, 0.6),
        Math.cos(a) * s, rnd(0.4, 1.1), Math.sin(a) * s,
        rnd(1.4, 2.6), rnd(0.4, 0.8), 0.92 * k, 0.96 * k, 1.0 * k, rnd(0.32, 0.5), SHAPE.SQUARE, -0.15, 0.9, FLAG.FADE, rnd(0.8, 1.4));
    } else if (r < 0.93) {
      // Goutte qui se détache du rideau et tombe en le longeant.
      const y = f.y + 1 + Math.random() * h;
      const a = Math.random() * Math.PI * 2;
      const k = this.particles.lightAt(f.x, y, f.z) * rnd(0.9, 1.1);
      pool.spawn(f.x + Math.cos(a) * 0.55, y, f.z + Math.sin(a) * 0.55,
        Math.cos(a) * 0.4, -rnd(3, 6), Math.sin(a) * 0.4,
        rnd(0.4, 0.8), rnd(0.05, 0.09), 0.8 * k, 0.92 * k, 1.0 * k, 0.85, SHAPE.SQUARE, GRAVITY * 0.6, 0.2, FLAG.COLLIDE | FLAG.SHRINK);
    } else {
      // Gerbe au sommet : l'eau déborde de la paroi en petits carrés.
      const y = f.y + h + 0.9;
      const k = this.particles.lightAt(f.x, y, f.z);
      pool.spawn(f.x + rnd(-0.5, 0.5), y, f.z + rnd(-0.5, 0.5),
        rnd(-0.6, 0.6), rnd(0.2, 1.2), rnd(-0.6, 0.6),
        rnd(0.5, 0.9), rnd(0.05, 0.08), 0.82 * k, 0.93 * k, 1.0 * k, 0.9, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Pied d'une chute de lave : étincelles et volutes de fumée sombre. */
  emitLava(f) {
    const p = this.particles;
    if (Math.random() < 0.75) p.spark(f.x + rnd(-0.4, 0.4), f.y + 0.3, f.z + rnd(-0.4, 0.4), rnd(-1.5, 1.5), rnd(2, 5), rnd(-1.5, 1.5), rnd(0.5, 1.1), rnd(0.06, 0.11), 9);
    else p.smoke(f.x + rnd(-0.4, 0.4), f.y + 0.6, f.z + rnd(-0.4, 0.4), 0.18, 0.3, 2, 0.25);
  }
}
