// Boules de feu de la Fournaise : celle du flambeur (petite, enflamme ce qu'elle touche) et celle du
// spectre (grosse, explose). Projectiles sans gravité qui avancent en ligne droite par petits pas.
// Un joueur peut renvoyer une boule de feu d'un coup (elle part alors dans la direction de son regard).
// Ελίζ : la boulette de papier du vice de procédure (kind 'boulette') suit le même trajet, sans feu ni
// explosion ; elle fait 2 dégâts et retombe en confettis.
import * as THREE from 'three';
import { TICK } from './Body.js';
import { SOLID } from './blockReader.js';
import { buildModel, disposeModel } from './models.js';
import { MIN_Y } from '../world/constants.js';

export const SMALL_FIREBALL = { speed: 14, damage: 5, fire: 5, radius: 0.3 };
export const LARGE_FIREBALL = { speed: 11, damage: 6, power: 1, radius: 0.6 };
export const PAPER_BALL = { speed: 12, damage: 2, radius: 0.2 };
/** Ιωάννα : larme du nuage en pleurs, croche de la Grande Diva (sans feu, comme la boulette). */
export const TEAR = { speed: 13, damage: 3, radius: 0.2 };
export const MUSIC_NOTE = { speed: 15, damage: 4, radius: 0.28 };
/** Άβυσσος : jet de pression craché par le Léviathan (eau comprimée, sans feu). */
export const PRESSURE_JET = { speed: 16, damage: 6, radius: 0.4 };
const SOFT = { boulette: PAPER_BALL, larme: TEAR, note: MUSIC_NOTE, jet: PRESSURE_JET };
const SOFT_MODEL = { boulette: 'boulette_papier', larme: 'larme', note: 'note_musique', jet: 'jet_pression' };
const SOFT_PUFF = { boulette: 'paper', larme: 'larme', note: 'croche', jet: 'bulle' };
const LIFETIME = 6; // s

export class Fireball {
  /**
   * @param kind 'petite' (flambeur), 'grosse' (spectre) ou 'boulette' (vice de procédure, papier)
   * @param position, velocity Vector3
   */
  constructor(kind, position, velocity, { shooter = null } = {}) {
    this.kind = kind;
    this.big = kind === 'grosse';
    this.paper = !!SOFT[kind]; // boulette, larme, croche : pas de feu, un petit nuage à l'impact
    this.cfg = this.big ? LARGE_FIREBALL : SOFT[kind] ?? SMALL_FIREBALL;
    this.position = position.clone();
    this.previous = position.clone();
    this.velocity = velocity.clone();
    this.shooter = shooter;
    this.age = 0;
    this.removed = false;
    this.deflected = false;
    this.model = null;
    this.spin = Math.random() * 6;
  }

  /** Demi-taille de la boîte touchée (visée par le joueur). */
  get radius() {
    return this.cfg.radius;
  }

  /** `ctx` : EntityManager. */
  tick(ctx) {
    this.age += TICK;
    this.previous.copy(this.position);
    const v = this.velocity, p = this.position;
    const steps = Math.max(1, Math.ceil(v.length() * TICK / 0.2));
    const sx = (v.x * TICK) / steps, sy = (v.y * TICK) / steps, sz = (v.z * TICK) / steps;
    const pl = ctx.player;
    const r = this.cfg.radius;
    for (let i = 0; i < steps; i++) {
      const bx0 = Math.floor(p.x), by0 = Math.floor(p.y), bz0 = Math.floor(p.z);
      p.x += sx; p.y += sy; p.z += sz;
      // Le joueur (en Survie seulement).
      if (pl && !pl.dead && pl.mode === 'survie' && this.shooter !== pl) {
        const hw = (pl.width ?? 0.6) / 2 + r, q = pl.position;
        if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y - r && p.y < q.y + (pl.height ?? 1.8) + r) {
          ctx.fireballHitPlayer(this);
          this.impact(ctx, bx0, by0, bz0, false);
          return;
        }
      }
      // Les créatures (sauf le tireur ; celles qui craignent le feu s'enflamment).
      for (const m of ctx.mobs) {
        if (m === this.shooter || !m.alive || m.frozen) continue;
        const hw = m.spec.width / 2 + r, q = m.position;
        if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y - r && p.y < q.y + m.spec.height + r) {
          ctx.fireballHitMob(this, m);
          this.impact(ctx, bx0, by0, bz0, false);
          return;
        }
      }
      const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
      if (SOLID[ctx.reader.get(bx, by, bz)]) {
        // Le bloc touché : on remonte dans la case d'air d'où l'on venait.
        this.impact(ctx, bx0, by0, bz0, true, bx, by, bz);
        return;
      }
    }
    if (p.y < MIN_Y || this.age > LIFETIME || !ctx.reader.ready(p.x, p.z)) this.removed = true;
  }

  /**
   * Fin de course : la petite boule allume un feu dans la case d'air d'où elle arrivait (si elle repose
   * sur un bloc solide), sinon au-dessus du bloc touché ; la grosse explose (puissance 1) et sème du feu.
   */
  impact(ctx, ax, ay, az, hitBlock, hx, hy, hz) {
    this.removed = true;
    const p = this.position;
    if (this.big) {
      ctx.explode(p.x, p.y, p.z, this.cfg.power, { source: this.shooter, fire: true });
      return;
    }
    if (this.paper) { ctx.particles(SOFT_PUFF[this.kind] ?? 'paper', p.x, p.y, p.z, 4, { size: 0.16, speed: 0.8 }); return; }
    ctx.particles('smoke', p.x, p.y, p.z, 3, { size: 0.2 });
    if (!hitBlock) return;
    if (!ctx.ignite(ax, ay, az)) ctx.ignite(hx, hy + 1, hz);
  }

  /** Renvoyée par un coup : elle repart dans la direction `dir`, au compte de `by`. */
  deflect(dir, by) {
    const len = Math.hypot(dir.x, dir.y ?? 0, dir.z) || 1;
    const sp = this.cfg.speed * 1.2;
    this.velocity.set(dir.x / len * sp, (dir.y ?? 0) / len * sp, dir.z / len * sp);
    this.shooter = by;
    this.deflected = true;
    this.age = 0;
  }

  attach(parent) {
    this.model = this.paper ? buildModel(SOFT_MODEL[this.kind] ?? 'boulette_papier') : buildModel('boule_feu', this.big ? 'grosse' : 'petite');
    parent.add(this.model.group);
  }

  detach() {
    if (this.model) disposeModel(this.model);
    this.model = null;
  }

  render(alpha, time) {
    if (!this.model) return;
    const g = this.model.group;
    g.position.lerpVectors(this.previous, this.position, alpha);
    g.rotation.set(time * 5 + this.spin, time * 7 + this.spin, time * 3);
    g.scale.setScalar(this.paper ? 1 : 1 + Math.sin(time * 25 + this.spin) * 0.08);
  }
}

/** Vitesse pour viser `to` depuis `from` en ligne droite, avec une légère dispersion. */
export function aimFireball(from, to, speed, rng = Math.random, spread = 0.06) {
  const v = new THREE.Vector3(to.x - from.x, to.y - from.y, to.z - from.z).normalize();
  v.x += (rng() - 0.5) * 2 * spread;
  v.y += (rng() - 0.5) * 2 * spread;
  v.z += (rng() - 0.5) * 2 * spread;
  return v.normalize().multiplyScalar(speed);
}
