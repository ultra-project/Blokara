// IA des créatures : sélecteur de buts priorisés (cahier des charges §8.6).
// Chaque but réserve des « canaux » (déplacement, regard) ; le but le plus prioritaire (petit nombre) qui peut
// démarrer prend le canal et interrompt les buts moins prioritaires qui l'occupaient.
import { canStandAt } from './spawning.js';

export const MOVE = 1;
export const LOOK = 2;

export class GoalSelector {
  constructor(goals) {
    this.goals = goals.slice().sort((a, b) => a.priority - b.priority);
    this.running = new Set();
  }

  tick(age) {
    for (const g of this.running) {
      if (!g.canContinue()) { g.stop(); this.running.delete(g); }
    }
    if (age % 2 === 0) {
      for (const g of this.goals) {
        if (this.running.has(g)) continue;
        let blocked = false;
        for (const r of this.running) {
          if ((r.flags & g.flags) && r.priority <= g.priority) { blocked = true; break; }
        }
        if (blocked || !g.canStart()) continue;
        for (const r of this.running) {
          if (r.flags & g.flags) { r.stop(); this.running.delete(r); }
        }
        g.start();
        this.running.add(g);
      }
    }
    for (const g of this.running) g.tick();
  }

  stopAll() {
    for (const g of this.running) g.stop();
    this.running.clear();
  }

  /** Noms des buts actifs (débogage). */
  get active() {
    return [...this.running].map((g) => g.constructor.name);
  }
}

class Goal {
  constructor(mob, priority, flags) {
    this.mob = mob;
    this.priority = priority;
    this.flags = flags;
  }
  canStart() { return false; }
  canContinue() { return this.canStart(); }
  start() {}
  tick() {}
  stop() {}
}

/** Cherche, près de (x, z), une hauteur où la créature tient debout. Retourne y ou null. */
export function findGround(reader, x, y, z, height, up = 4, down = 6) {
  for (let yy = y + up; yy >= y - down; yy--) {
    if (canStandAt(reader, x, yy, z, height)) return yy;
  }
  return null;
}

/** Fuite après un coup (passifs). */
export class PanicGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); }
  canStart() { return this.mob.panicTime > 0; }
  start() { this.pick(); }
  pick() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    let ax = p.x - (m.threat?.x ?? p.x), az = p.z - (m.threat?.z ?? p.z);
    const len = Math.hypot(ax, az);
    if (len < 0.01) { const a = ctx.rng() * Math.PI * 2; ax = Math.cos(a); az = Math.sin(a); } else { ax /= len; az /= len; }
    this.away = { x: ax, z: az };
    for (let tries = 0; tries < 4; tries++) {
      const a = Math.atan2(az, ax) + (ctx.rng() - 0.5) * 1.6;
      const d = 6 + ctx.rng() * 5;
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      const y = findGround(ctx.reader, x, Math.floor(p.y), z, m.spec.height);
      if (y !== null) { m.navigateTo(x, y, z, m.spec.runSpeed); return; }
    }
  }
  tick() {
    const m = this.mob;
    if (m.nav.done) this.pick();
    // En attendant le chemin (ou s'il n'y en a pas), on détale tout droit.
    if (!m.nav.path) m.steer(this.away.x, this.away.z, m.spec.runSpeed);
  }
  stop() { this.mob.stopNav(); }
}

/** Promenade au hasard. */
export class WanderGoal extends Goal {
  constructor(mob, priority = 5) { super(mob, priority, MOVE); this.timer = 0; }
  canStart() {
    const m = this.mob, ctx = m.ctx;
    if (ctx.rng() > 0.025) return false;
    const p = m.position;
    const x = Math.floor(p.x + (ctx.rng() - 0.5) * 16), z = Math.floor(p.z + (ctx.rng() - 0.5) * 16);
    const y = findGround(ctx.reader, x, Math.floor(p.y), z, m.spec.height);
    if (y === null) return false;
    // Les créatures qui brûlent ne sortent pas se promener au soleil.
    if (m.spec.burns && ctx.daylight > 0.75 && ctx.reader.exposedToSky(x, y + 1, z) && !m.sunExposed) return false;
    this.dest = { x, y, z };
    return true;
  }
  canContinue() { return !this.mob.nav.done && this.timer > 0; }
  start() {
    this.timer = 240;
    this.mob.navigateTo(this.dest.x, this.dest.y, this.dest.z, this.mob.spec.speed);
  }
  tick() { this.timer--; }
  stop() { this.mob.stopNav(); }
}

/** Regarder le joueur quand il est proche. */
export class LookAtPlayerGoal extends Goal {
  constructor(mob, priority = 6) { super(mob, priority, LOOK); this.timer = 0; }
  near(d) {
    const pl = this.mob.ctx.player;
    return pl && !pl.dead && this.mob.position.distanceToSquared(pl.position) < d * d;
  }
  canStart() { return this.near(7) && this.mob.ctx.rng() < 0.04; }
  canContinue() { return this.timer > 0 && this.near(9); }
  start() { this.timer = 40 + Math.floor(this.mob.ctx.rng() * 60); }
  tick() {
    this.timer--;
    this.mob.lookAtPlayer();
  }
  stop() { this.mob.lookAt = null; }
}

/** Au repos : regarder ailleurs, ou brouter (vache, mouton). */
export class IdleLookGoal extends Goal {
  constructor(mob, priority = 7) { super(mob, priority, LOOK); this.timer = 0; }
  canStart() { return this.mob.ctx.rng() < 0.02; }
  canContinue() { return this.timer > 0; }
  start() {
    const m = this.mob, rng = m.ctx.rng;
    this.timer = 30 + Math.floor(rng() * 50);
    this.grazing = m.spec.grazes && !m.nav.path && rng() < 0.5;
    const a = m.yaw + (rng() - 0.5) * 2.4;
    m.lookAt = {
      x: m.position.x + Math.sin(a) * 4, y: m.position.y + m.spec.eye + (rng() - 0.6) * 1.5, z: m.position.z + Math.cos(a) * 4,
    };
  }
  tick() {
    this.timer--;
    if (this.grazing) this.mob.grazeTarget = this.mob.nav.path ? 0 : 1;
  }
  stop() { this.mob.lookAt = null; this.mob.grazeTarget = 0; }
}

/** Se mettre à l'ombre quand le soleil brûle (zombie, squelette). */
export class SeekShadeGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); this.nextTry = 0; }
  canStart() {
    const m = this.mob, ctx = m.ctx;
    if (!m.sunExposed || m.age < this.nextTry) return false;
    const p = m.position;
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(p.x + (ctx.rng() - 0.5) * 20), z = Math.floor(p.z + (ctx.rng() - 0.5) * 20);
      const y = findGround(ctx.reader, x, Math.floor(p.y), z, m.spec.height, 3, 4);
      if (y === null || ctx.reader.skyLight(x, y + 1, z) >= 14) continue;
      this.dest = { x, y, z };
      return true;
    }
    this.nextTry = m.age + 60;
    return false;
  }
  canContinue() { return !this.mob.nav.done; }
  start() { this.mob.navigateTo(this.dest.x, this.dest.y, this.dest.z, this.mob.spec.runSpeed); }
  stop() { this.mob.stopNav(); this.nextTry = this.mob.age + 40; }
}

/** Base des buts d'attaque : poursuite du joueur par A*, recalculé toutes les 10 à 40 ticks. */
class ChaseGoal extends Goal {
  constructor(mob, priority) { super(mob, priority, MOVE | LOOK); this.repathAt = 0; }
  canStart() { return this.mob.target !== null; }
  start() { this.repathAt = 0; }
  chase(dist) {
    const m = this.mob, t = m.target.position;
    const gx = Math.floor(t.x), gy = Math.floor(t.y + 0.3), gz = Math.floor(t.z);
    const g = m.nav.goal;
    const moved = !g || Math.abs(g.x - gx) + Math.abs(g.y - gy) + Math.abs(g.z - gz) > 1;
    if (m.age >= this.repathAt && (moved || m.nav.done)) {
      m.navigateTo(gx, gy, gz, m.spec.runSpeed, 1.2);
      this.repathAt = m.age + 10 + Math.floor(m.ctx.rng() * 10) + (dist > 16 ? 20 : 0);
    }
    // Sans chemin (calcul en attente, but inaccessible), on avance droit sur la cible.
    if (!m.nav.path) m.steer(t.x - m.position.x, t.z - m.position.z, m.spec.runSpeed);
  }
  stop() {
    this.mob.stopNav();
    this.mob.lookAt = null;
    this.mob.aimTarget = 0;
  }
}

/** Mêlée (zombie). */
export class MeleeGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); }
  tick() {
    const m = this.mob, t = m.target;
    const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z, dy = t.position.y - m.position.y;
    const dist = Math.hypot(dx, dz);
    m.lookAtPlayer();
    if (dist < 2.5 && Math.abs(dy) < 1.3) {
      m.stopNav();
      if (dist > 1.5) m.steer(dx, dz, m.spec.runSpeed); // à portée de bras, sans coller au joueur
      else m.faceToward(dx, dz);
    } else this.chase(dist);
    const reach = (m.spec.width + (t.width ?? 0.6)) / 2 + 1.3;
    if (m.attackCooldown <= 0 && dist < reach && dy > -m.spec.height && dy < (t.height ?? 1.8)) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      m.ctx.hurtPlayer(m, m.spec.melee, 'mob', dx, dz);
    }
  }
}

/** Tir à l'arc en gardant ses distances (squelette). */
export class RangedGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.strafe = 1; this.strafeTimer = 0; }
  start() {
    super.start();
    this.mob.attackCooldown = Math.max(this.mob.attackCooldown, 1); // le temps de bander l'arc
  }
  tick() {
    const m = this.mob, t = m.target, ctx = m.ctx;
    const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z;
    const dist = Math.hypot(dx, dz);
    m.lookAtPlayer();
    if (!m.canSeeTarget || dist > 15) {
      m.aimTarget = 0;
      this.chase(dist);
      return;
    }
    m.stopNav();
    m.aimTarget = 1;
    m.faceToward(dx, dz);
    if (--this.strafeTimer <= 0) {
      this.strafeTimer = 20 + Math.floor(ctx.rng() * 30);
      this.strafe = ctx.rng() < 0.5 ? 1 : -1;
    }
    // Trop près : on recule ; trop loin : on approche ; sinon pas de côté.
    let mx, mz, speed = m.spec.speed;
    const nx = dx / (dist || 1), nz = dz / (dist || 1);
    if (dist < 6) { mx = -nx; mz = -nz; speed = m.spec.speed * 1.6; }
    else if (dist > 11) { mx = nx; mz = nz; }
    else { mx = -nz * this.strafe; mz = nx * this.strafe; speed = m.spec.speed * 0.8; }
    if (m.safeStep(mx, mz)) m.steer(mx, mz, speed, false);
    else this.strafe = -this.strafe;

    if (m.attackCooldown <= 0 && m.aim > 0.8) {
      m.attackCooldown = m.spec.attackInterval * (0.8 + ctx.rng() * 0.5);
      ctx.shootArrow(m, t);
    }
  }
}
