// Flèche tirée par un squelette ou par le joueur (arc, arbalète) : projectile soumis à la gravité, qui se plante dans les blocs.
import * as THREE from 'three';
import { TICK } from './Body.js';
import { SOLID } from './blockReader.js';
import { buildModel, disposeModel } from './models.js';
import { MIN_Y } from '../world/constants.js';
import { events } from '../events.js';

export const ARROW_SPEED = 26;   // blocs/s
export const ARROW_GRAVITY = 20; // blocs/s²
const STUCK_TIME = 6;            // s plantée avant de disparaître
const FORWARD = new THREE.Vector3(0, 0, 1);
const TIP_GEO = new THREE.BoxGeometry(0.065, 0.065, 0.16);

/**
 * Vitesse initiale pour toucher `to` depuis `from` (compensation simple de la chute), avec une
 * dispersion aléatoire. Retourne un Vector3.
 */
export function aimArrow(from, to, rng = Math.random, spread = 0.035) {
  const dx = to.x - from.x, dz = to.z - from.z, dy = to.y - from.y;
  const dist = Math.hypot(dx, dz);
  const t = dist / ARROW_SPEED;
  const v = new THREE.Vector3(dx, dy + 0.5 * ARROW_GRAVITY * t * t, dz).normalize();
  v.x += (rng() - 0.5) * 2 * spread;
  v.y += (rng() - 0.5) * 2 * spread;
  v.z += (rng() - 0.5) * 2 * spread;
  return v.normalize().multiplyScalar(ARROW_SPEED);
}

export class Arrow {
  /** `payload` : { effect, color } pour une flèche à effet (trempée dans une potion persistante). */
  constructor(position, velocity, { shooter = null, damage = 3, payload = null } = {}) {
    this.position = position.clone();
    this.previous = position.clone();
    this.velocity = velocity.clone();
    this.shooter = shooter;
    this.damage = damage;
    this.age = 0;
    this.stuck = false;
    this.stuckTime = 0;
    this.removed = false;
    this.model = null;
    this.dir = velocity.clone().normalize();
    this.effect = payload?.effect ?? null;
    this.color = payload?.color ?? null;
  }

  /** `ctx` : EntityManager (reader, player, hurtPlayer). */
  tick(ctx) {
    this.age += TICK;
    this.previous.copy(this.position);
    if (this.stuck) {
      this.stuckTime += TICK;
      if (this.stuckTime > STUCK_TIME) this.removed = true;
      return;
    }
    const v = this.velocity, p = this.position;
    v.y -= ARROW_GRAVITY * TICK;
    v.multiplyScalar(0.99);
    const len = v.length() * TICK;
    const steps = Math.max(1, Math.ceil(len / 0.2));
    const sx = (v.x * TICK) / steps, sy = (v.y * TICK) / steps, sz = (v.z * TICK) / steps;
    this.dir.copy(v).normalize();
    // Flèche à effet : une traînée de carrés de la couleur de la potion.
    if (this.effect) events.emit('arrow:trail', { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, color: this.color });
    const pl = ctx.player;
    const hittable = pl && !pl.dead && pl.mode === 'survie' && this.shooter !== pl;
    // Les flèches du joueur touchent les créatures.
    const mobs = (this.shooter === pl || this.dispensed) && ctx.mobs ? ctx.mobs : null;
    for (let i = 0; i < steps; i++) {
      p.x += sx; p.y += sy; p.z += sz;
      if (hittable) {
        const hw = (pl.width ?? 0.6) / 2 + 0.1;
        const q = pl.position;
        if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y - 0.1 && p.y < q.y + (pl.height ?? 1.8) + 0.1) {
          ctx.hurtPlayer(this.shooter, this.damage, 'projectile', v.x, v.z);
          if (this.effect) ctx.arrowEffect?.(this, pl, p);
          this.removed = true;
          return;
        }
      }
      if (mobs) {
        for (const m of mobs) {
          if (!m.alive) continue;
          const q = m.position, hw = m.spec.width / 2 + 0.1;
          if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y - 0.1 && p.y < q.y + m.spec.height + 0.1) {
            ctx.arrowHitMob?.(this, m);
            if (this.effect) ctx.arrowEffect?.(this, m, p);
            this.removed = true;
            return;
          }
        }
      }
      const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
      if (SOLID[ctx.reader.get(bx, by, bz)]) {
        // Point d'impact (dans le bloc touché) : la cible de voltite s'en sert pour sa précision.
        events.emit('arrow:stuck', { arrow: this, x: bx, y: by, z: bz, hit: { x: p.x, y: p.y, z: p.z }, dir: { x: sx, y: sy, z: sz } });
        if (this.effect) events.emit('arrow:effect', { x: p.x, y: p.y, z: p.z, color: this.color, target: null });
        p.x -= sx * 0.5; p.y -= sy * 0.5; p.z -= sz * 0.5; // la pointe reste plantée dans le bloc
        this.stuck = true;
        this.previous.copy(p);
        return;
      }
    }
    if (p.y < MIN_Y || this.age > 12 || !ctx.reader.ready(p.x, p.z)) this.removed = true;
  }

  attach(parent) {
    this.model = buildModel('fleche');
    if (this.color != null) {
      // Pointe teintée de la couleur de la potion.
      this.tint = new THREE.Mesh(TIP_GEO, new THREE.MeshBasicMaterial({ color: this.color }));
      this.tint.position.set(0, 0, 0.21);
      this.model.group.add(this.tint);
    }
    parent.add(this.model.group);
  }

  detach() {
    if (this.tint) { this.tint.material.dispose(); this.tint = null; }
    if (this.model) disposeModel(this.model);
    this.model = null;
  }

  render(alpha) {
    if (!this.model) return;
    const g = this.model.group;
    g.position.lerpVectors(this.previous, this.position, alpha);
    g.quaternion.setFromUnitVectors(FORWARD, this.dir);
  }
}
