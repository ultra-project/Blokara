// IA des créatures : sélecteur de buts priorisés (cahier des charges §8.6).
// Chaque but réserve des « canaux » (déplacement, regard) ; le but le plus prioritaire (petit nombre) qui peut
// démarrer prend le canal et interrompt les buts moins prioritaires qui l'occupaient.
import { canStandAt } from './spawning.js';
import { IS_WATER, IS_LAVA, OPAQUE, SOLID } from './blockReader.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';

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

export class Goal {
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

const widthOf = (t) => t.spec?.width ?? t.width ?? 0.6;
const heightOf = (t) => t.spec?.height ?? t.height ?? 1.8;

/** Choisit un point où fuir, à l'opposé de (fx, fz), et y envoie la créature. Retourne la direction. */
function fleeFrom(m, fx, fz, speed) {
  const ctx = m.ctx, p = m.position;
  let ax = p.x - fx, az = p.z - fz;
  const len = Math.hypot(ax, az);
  if (len < 0.01) { const a = ctx.rng() * Math.PI * 2; ax = Math.cos(a); az = Math.sin(a); } else { ax /= len; az /= len; }
  for (let tries = 0; tries < 4; tries++) {
    const a = Math.atan2(az, ax) + (ctx.rng() - 0.5) * 1.6;
    const d = 6 + ctx.rng() * 5;
    const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
    const y = findGround(ctx.reader, x, Math.floor(p.y), z, m.spec.height);
    if (y !== null) { m.navigateTo(x, y, z, speed); break; }
  }
  return { x: ax, z: az };
}

/** Fuite après un coup (passifs). */
export class PanicGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); }
  canStart() { return this.mob.panicTime > 0; }
  start() { this.pick(); }
  pick() {
    const m = this.mob, p = m.position;
    this.away = fleeFrom(m, m.threat?.x ?? p.x, m.threat?.z ?? p.z, m.spec.runSpeed);
  }
  tick() {
    const m = this.mob;
    if (m.nav.done) this.pick();
    // En attendant le chemin (ou s'il n'y en a pas), on détale tout droit.
    if (!m.nav.path) m.steer(this.away.x, this.away.z, m.spec.runSpeed);
  }
  stop() { this.mob.stopNav(); }
}

/** Créature farouche (lapin, renard) : s'écarte du joueur qui approche debout, sauf s'il tient sa nourriture. */
export class AvoidPlayerGoal extends Goal {
  constructor(mob, priority = 3) { super(mob, priority, MOVE); }
  near(d) {
    const m = this.mob, pl = m.ctx.player;
    if (!pl || pl.dead || pl.sneaking || m.tamed || m.trusting) return false;
    if (m.spec.food && m.ctx.playerHolds === m.spec.food) return false;
    return m.position.distanceToSquared(pl.position) < d * d;
  }
  canStart() { return this.near(this.mob.spec.shy); }
  canContinue() { return this.near(this.mob.spec.shy + 3); }
  start() { this.pick(); }
  pick() {
    const m = this.mob, pl = m.ctx.player;
    this.away = fleeFrom(m, pl.position.x, pl.position.z, m.spec.runSpeed);
  }
  tick() {
    const m = this.mob;
    if (m.nav.done) this.pick();
    if (!m.nav.path) m.steer(this.away.x, this.away.z, m.spec.runSpeed);
  }
  stop() { this.mob.stopNav(); }
}

/** Promenade au hasard (autour de son point d'attache pour un villageois). */
export class WanderGoal extends Goal {
  constructor(mob, priority = 5) { super(mob, priority, MOVE); this.timer = 0; }
  canStart() {
    const m = this.mob, ctx = m.ctx;
    if (ctx.rng() > 0.025) return false;
    const p = m.position, a = m.anchor;
    let x = Math.floor(p.x + (ctx.rng() - 0.5) * 16), z = Math.floor(p.z + (ctx.rng() - 0.5) * 16);
    if (a && Math.hypot(x - a.x, z - a.z) > a.radius) {
      x = Math.floor(a.x + (ctx.rng() - 0.5) * a.radius * 1.4);
      z = Math.floor(a.z + (ctx.rng() - 0.5) * a.radius * 1.4);
    }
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

/** Au repos : regarder ailleurs. */
export class IdleLookGoal extends Goal {
  constructor(mob, priority = 7) { super(mob, priority, LOOK); this.timer = 0; }
  canStart() { return this.mob.ctx.rng() < 0.02; }
  canContinue() { return this.timer > 0; }
  start() {
    const m = this.mob, rng = m.ctx.rng;
    this.timer = 30 + Math.floor(rng() * 50);
    const a = m.yaw + (rng() - 0.5) * 2.4;
    m.lookAt = {
      x: m.position.x + Math.sin(a) * 4, y: m.position.y + m.spec.eye + (rng() - 0.6) * 1.5, z: m.position.z + Math.cos(a) * 4,
    };
  }
  tick() { this.timer--; }
  stop() { this.mob.lookAt = null; }
}

/**
 * Brouter (vache, mouton) : la tête baissée deux secondes, puis l'herbe est mangée (le bloc d'herbe devient
 * de la terre, les herbes hautes disparaissent). La laine du mouton tondu repousse, le petit grandit plus vite.
 */
export class EatGrassGoal extends Goal {
  constructor(mob, priority = 4) { super(mob, priority, MOVE | LOOK); this.timer = 0; }
  grassAt() {
    const m = this.mob, r = m.ctx.reader, p = m.position;
    const x = Math.floor(p.x), y = Math.floor(p.y + 0.3), z = Math.floor(p.z);
    if (BLOCK.HERBE_HAUTE !== undefined && r.get(x, y, z) === BLOCK.HERBE_HAUTE) return { x, y, z, tall: true };
    if (r.get(x, y - 1, z) === BLOCK.BLOC_HERBE) return { x, y: y - 1, z, tall: false };
    return null;
  }
  canStart() {
    const m = this.mob;
    if (!m.body.onGround || m.ctx.rng() > (m.sheared || m.baby ? 0.02 : 0.004)) return false;
    return this.grassAt() !== null;
  }
  canContinue() { return this.timer > 0; }
  start() { this.timer = 40; this.mob.stopNav(); this.mob.lookAt = null; }
  tick() {
    const m = this.mob;
    m.grazeTarget = 1;
    if (--this.timer === 4) {
      const g = this.grassAt();
      if (g) m.ctx.grassEaten(m, g);
    }
  }
  stop() { this.mob.grazeTarget = 0; }
}

/** Suivre le joueur qui tient la nourriture de l'espèce. */
export class TemptGoal extends Goal {
  constructor(mob, priority = 3) { super(mob, priority, MOVE | LOOK); this.repathAt = 0; }
  tempted(d) {
    const m = this.mob, pl = m.ctx.player;
    if (!pl || pl.dead || m.ctx.playerHolds !== m.spec.food) return false;
    return m.position.distanceToSquared(pl.position) < d * d;
  }
  canStart() { return this.tempted(10); }
  canContinue() { return this.tempted(12); }
  start() { this.repathAt = 0; }
  tick() {
    const m = this.mob, t = m.ctx.player.position;
    m.lookAtPlayer();
    const dx = t.x - m.position.x, dz = t.z - m.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 2.2) { m.stopNav(); m.faceToward(dx, dz); return; }
    if (m.age >= this.repathAt) {
      m.navigateTo(t.x, t.y + 0.3, t.z, m.spec.speed * 1.25, 1.5);
      this.repathAt = m.age + 15;
    }
    if (!m.nav.path) m.steer(dx, dz, m.spec.speed * 1.25);
  }
  stop() { this.mob.stopNav(); this.mob.lookAt = null; }
}

/** Reproduction : deux adultes nourris se rejoignent ; un petit naît après deux secondes côte à côte. */
export class BreedGoal extends Goal {
  constructor(mob, priority = 2) { super(mob, priority, MOVE | LOOK); this.partner = null; this.together = 0; }
  canStart() {
    const m = this.mob;
    if (m.loveTicks <= 0 || m.baby || m.age % 10 !== 0) return false;
    this.partner = m.ctx.findMate(m);
    return this.partner !== null;
  }
  canContinue() {
    const p = this.partner;
    return this.mob.loveTicks > 0 && p && p.alive && p.loveTicks > 0;
  }
  start() { this.together = 0; }
  tick() {
    const m = this.mob, o = this.partner;
    const dx = o.position.x - m.position.x, dz = o.position.z - m.position.z;
    const dist = Math.hypot(dx, dz);
    m.lookAt = { x: o.position.x, y: o.position.y + o.spec.eye, z: o.position.z };
    if (dist > (m.spec.width + o.spec.width) / 2 + 0.5) {
      if (m.age % 15 === 0 || m.nav.done) m.navigateTo(o.position.x, o.position.y + 0.3, o.position.z, m.spec.speed * 1.2, 1);
      if (!m.nav.path) m.steer(dx, dz, m.spec.speed * 1.2);
      return;
    }
    m.stopNav();
    m.faceToward(dx, dz);
    if (++this.together >= 40) m.ctx.breed(m, o);
  }
  stop() { this.mob.stopNav(); this.mob.lookAt = null; this.partner = null; }
}

/** Un petit reste près d'un adulte de son espèce. */
export class FollowParentGoal extends Goal {
  constructor(mob, priority = 4) { super(mob, priority, MOVE); this.parent = null; }
  canStart() {
    const m = this.mob;
    if (!m.baby || m.age % 40 !== 0) return false;
    this.parent = m.ctx.nearestAdult(m, 16);
    return this.parent !== null && this.parent.position.distanceToSquared(m.position) > 16;
  }
  canContinue() {
    const m = this.mob, p = this.parent;
    return m.baby && p && p.alive && p.position.distanceToSquared(m.position) > 6;
  }
  tick() {
    const m = this.mob, t = this.parent.position;
    if (m.age % 20 === 0 || m.nav.done) m.navigateTo(t.x, t.y + 0.3, t.z, m.spec.speed * 1.3, 1.5);
    if (!m.nav.path) m.steer(t.x - m.position.x, t.z - m.position.z, m.spec.speed * 1.3);
  }
  stop() { this.mob.stopNav(); this.parent = null; }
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

/** Villageois : à la tombée de la nuit, il rentre sous un toit près de chez lui et y reste jusqu'au matin. */
export class GoHomeGoal extends Goal {
  constructor(mob, priority = 2) { super(mob, priority, MOVE); this.nextTry = 0; }
  sheltered() {
    const m = this.mob, p = m.position;
    return m.ctx.reader.skyLight(Math.floor(p.x), Math.floor(p.y + 1), Math.floor(p.z)) < 15;
  }
  canStart() {
    const m = this.mob, ctx = m.ctx;
    if (ctx.daylight > 0.3 || m.age < this.nextTry) return false;
    if (m.home) { this.dest = m.home; return true; }
    if (this.sheltered()) {
      m.home = { x: Math.floor(m.position.x), y: Math.floor(m.position.y + 0.3), z: Math.floor(m.position.z) };
      this.dest = m.home;
      return true;
    }
    const a = m.anchor ?? { x: m.position.x, z: m.position.z, radius: 14 };
    for (let i = 0; i < 12; i++) {
      const x = Math.floor(a.x + (ctx.rng() - 0.5) * a.radius * 2), z = Math.floor(a.z + (ctx.rng() - 0.5) * a.radius * 2);
      const y = findGround(ctx.reader, x, Math.floor(m.position.y), z, m.spec.height, 4, 4);
      if (y === null || ctx.reader.skyLight(x, y + 1, z) >= 15) continue;
      m.home = { x, y, z };
      this.dest = m.home;
      return true;
    }
    this.nextTry = m.age + 100; // aucun abri : il reste dehors (et réessaiera)
    return false;
  }
  canContinue() { return this.mob.ctx.daylight <= 0.35; }
  start() { this.go(); }
  go() {
    const m = this.mob, d = this.dest;
    m.navigateTo(d.x, d.y, d.z, m.spec.speed * 1.4);
  }
  tick() {
    const m = this.mob, d = this.dest;
    if (!m.nav.done) return;
    const far = Math.hypot(d.x + 0.5 - m.position.x, d.z + 0.5 - m.position.z) > 1.5;
    if (far && m.age % 40 === 0) {
      // Abri inaccessible depuis ici : on en cherchera un autre.
      if (m.nav.failed && m.ctx.rng() < 0.3) { m.home = null; this.nextTry = m.age + 40; this.dest = { ...d }; }
      this.go();
    }
  }
  stop() { this.mob.stopNav(); }
}

/** Loup apprivoisé : assis, il ne bouge plus. */
export class SitGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); }
  canStart() { return this.mob.sitting && !this.mob.target; }
  start() { this.mob.stopNav(); }
  tick() { this.mob.stopNav(); }
}

/** Loup apprivoisé : il suit son maître, et le rejoint d'un bond s'il est trop loin. */
export class FollowOwnerGoal extends Goal {
  constructor(mob, priority = 3) { super(mob, priority, MOVE); this.repathAt = 0; }
  far(d) {
    const m = this.mob, pl = m.ctx.player;
    return m.tamed && !m.sitting && pl && !pl.dead && m.position.distanceToSquared(pl.position) > d * d;
  }
  canStart() { return this.far(6); }
  canContinue() { return this.far(3); }
  start() { this.repathAt = 0; }
  tick() {
    const m = this.mob, ctx = m.ctx, t = ctx.player.position;
    const dist = m.position.distanceTo(t);
    if (dist > 20 && m.age % 20 === 0) {
      // Trop loin : il réapparaît à côté de son maître.
      for (let i = 0; i < 8; i++) {
        const x = Math.floor(t.x + (ctx.rng() - 0.5) * 6), z = Math.floor(t.z + (ctx.rng() - 0.5) * 6);
        const y = findGround(ctx.reader, x, Math.floor(t.y), z, m.spec.height, 2, 3);
        if (y === null) continue;
        m.teleport(x + 0.5, y, z + 0.5);
        return;
      }
    }
    if (m.age >= this.repathAt) {
      m.navigateTo(t.x, t.y + 0.3, t.z, dist > 10 ? m.spec.runSpeed : m.spec.speed * 1.6, 2);
      this.repathAt = m.age + 15;
    }
    if (!m.nav.path) m.steer(t.x - m.position.x, t.z - m.position.z, m.spec.speed * 1.6);
  }
  stop() { this.mob.stopNav(); }
}

/** Base des buts d'attaque : poursuite de la cible par A*, recalculé toutes les 10 à 40 ticks. */
export class ChaseGoal extends Goal {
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
    // L'araignée fait de même dès que le chemin s'arrête au pied d'un mur : elle l'escalade.
    if (!m.nav.path || (m.spec.climbs && m.nav.failed && m.body.hitWall)) {
      if (m.nav.path && m.spec.climbs) { m.nav.path = null; m.nav.done = true; }
      m.steer(t.x - m.position.x, t.z - m.position.z, m.spec.runSpeed);
    }
  }
  stop() {
    this.mob.stopNav();
    this.mob.lookAt = null;
    this.mob.aimTarget = 0;
  }
}

/** Mêlée (zombie, loup, ours, araignée qui bondit). */
export class MeleeGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); }
  tick() {
    const m = this.mob, t = m.target;
    const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z, dy = t.position.y - m.position.y;
    const dist = Math.hypot(dx, dz);
    m.lookAtTarget();
    const reach = (m.spec.width + widthOf(t)) / 2 + 1.3;
    if (dist < reach + 0.9 && Math.abs(dy) < 1.3) {
      m.stopNav();
      if (dist > reach - 0.1) m.steer(dx, dz, m.spec.runSpeed); // à portée de bras, sans coller à la cible
      else m.faceToward(dx, dz);
    } else this.chase(dist);
    // L'araignée bondit sur sa proie.
    if (m.spec.leaps && m.body.onGround && dist > 2 && dist < 5 && Math.abs(dy) < 2 && m.ctx.rng() < 0.06) {
      m.leap(dx / dist, dz / dist);
    }
    // Le sanglier ardent fonce tête baissée sur sa cible.
    if (m.spec.charges && m.body.onGround && dist > 3 && dist < 8 && Math.abs(dy) < 1.5 && m.canSeeTarget && m.ctx.rng() < 0.04) {
      m.dash(dx / dist, dz / dist);
    }
    if (m.attackCooldown <= 0 && dist < reach && dy > -m.spec.height && dy < heightOf(t)) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      m.ctx.hurtTarget(m, t, m.spec.melee, dx, dz);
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
    m.lookAtTarget();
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

/**
 * Rampeur : il s'approche, s'immobilise à moins de 3 blocs et gonfle 1,5 s avant d'exploser.
 * La mèche s'éteint si la cible s'éloigne à plus de 7 blocs ou disparaît derrière un mur.
 */
export class ExplodeGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.lit = false; }
  start() { super.start(); this.lit = false; }
  tick() {
    const m = this.mob, t = m.target;
    const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z, dy = t.position.y - m.position.y;
    const dist = Math.hypot(dx, dy, dz);
    m.lookAtTarget();
    if (this.lit) { if (dist > 7 || !m.canSeeTarget) this.lit = false; }
    else if (dist < 3 && m.canSeeTarget) this.lit = true;
    if (this.lit) {
      m.stopNav();
      m.faceToward(dx, dz);
      m.fusing = true;
    } else this.chase(dist);
  }
  stop() { super.stop(); this.lit = false; }
}

/** Slime : bonds vers sa cible, sinon dans une direction qui change de temps en temps ; blesse au contact. */
export class SlimeGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE | LOOK); this.heading = 0; this.turnAt = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  tick() {
    const m = this.mob, t = m.target, rng = m.ctx.rng;
    if (t) {
      const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z, dy = t.position.y - m.position.y;
      const dist = Math.hypot(dx, dz);
      m.lookAtTarget();
      m.hopEager = true;
      if (dist > 0.05) m.steer(dx, dz, m.spec.runSpeed);
      const reach = (m.spec.width + widthOf(t)) / 2 + 0.25;
      if (m.spec.melee > 0 && m.attackCooldown <= 0 && dist < reach && dy > -m.spec.height - 0.2 && dy < heightOf(t)) {
        m.attackCooldown = m.spec.attackInterval;
        m.ctx.hurtTarget(m, t, m.spec.melee, dx, dz);
      }
      return;
    }
    m.hopEager = false;
    if (m.age >= this.turnAt) {
      this.turnAt = m.age + 60 + Math.floor(rng() * 100);
      this.heading = rng() * Math.PI * 2;
      this.idle = rng() < 0.3;
    }
    if (!this.idle) m.steer(Math.sin(this.heading), Math.cos(this.heading), m.spec.speed);
  }
  stop() { this.mob.lookAt = null; }
}

/** Nage (poisson, calmar) : va d'un point d'eau à un autre ; file tout droit quand on l'effraie. */
export class SwimGoal extends Goal {
  constructor(mob) { super(mob, 5, MOVE); this.timer = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  pick() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    const scared = m.panicTime > 0;
    const range = scared ? 9 : 6;
    this.timer = scared ? 20 : 40 + Math.floor(ctx.rng() * 80);
    m.swimSpeed = scared ? m.spec.runSpeed : m.spec.speed;
    for (let i = 0; i < 6; i++) {
      let x = p.x + (ctx.rng() - 0.5) * 2 * range, z = p.z + (ctx.rng() - 0.5) * 2 * range;
      if (scared && m.threat && (x - p.x) * (p.x - m.threat.x) + (z - p.z) * (p.z - m.threat.z) < 0) {
        x = p.x * 2 - x; z = p.z * 2 - z; // à l'opposé de la menace
      }
      const y = p.y + (ctx.rng() - 0.5) * 4;
      const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
      if (!IS_WATER[r.get(bx, by, bz)] || !IS_WATER[r.get(bx, by + 1, bz)]) continue;
      // Pas à travers un mur : le milieu du trajet doit être dans l'eau lui aussi.
      if (!IS_WATER[r.get(Math.floor((x + p.x) / 2), Math.floor((y + p.y) / 2), Math.floor((z + p.z) / 2))]) continue;
      m.swimTarget = { x, y: by + 0.3, z };
      return;
    }
    m.swimTarget = null;
    this.timer = 15;
  }
  tick() {
    const m = this.mob;
    if (!m.body.inWater) { m.swimTarget = null; this.timer = 0; return; }
    const t = m.swimTarget;
    const arrived = t && m.position.distanceToSquared(t) < 0.5;
    if (--this.timer <= 0 || arrived || (m.panicTime > 0 && m.swimSpeed < m.spec.runSpeed)) this.pick();
  }
}

/**
 * Vol : la chauve-souris volette dans le noir et se suspend parfois au plafond ; le perroquet s'envole
 * de temps en temps (ou quand on l'effraie) puis se repose.
 */
export class FlyGoal extends Goal {
  constructor(mob, priority = 4) { super(mob, priority, MOVE); this.timer = 0; this.rest = 0; }
  canStart() {
    const m = this.mob;
    if (m.spec.flies) return true;
    return m.panicTime > 0 || (m.body.onGround && m.ctx.rng() < (m.spec.flutterChance ?? 0.004));
  }
  canContinue() {
    const m = this.mob;
    return m.spec.flies || this.flight > 0;
  }
  start() {
    const m = this.mob;
    this.flight = 80 + Math.floor(m.ctx.rng() * 120);
    m.flying = true;
    this.timer = 0;
  }
  airAt(x, y, z) {
    const r = this.mob.ctx.reader;
    return r.ready(x, z) && r.get(Math.floor(x), Math.floor(y), Math.floor(z)) === 0;
  }
  pick() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    const bat = m.spec.flies;
    this.timer = 20 + Math.floor(ctx.rng() * 40);
    for (let i = 0; i < 6; i++) {
      const x = p.x + (ctx.rng() - 0.5) * 12, z = p.z + (ctx.rng() - 0.5) * 12;
      let y = p.y + (ctx.rng() - 0.5) * (bat ? 5 : 3);
      if (!bat) {
        // Le perroquet reste à quelques blocs au-dessus du sol.
        const g = findGround(r, Math.floor(x), Math.floor(p.y), Math.floor(z), 1, 6, 8);
        if (g === null) continue;
        y = Math.min(Math.max(y, g + 1.5), g + 5);
      }
      if (!this.airAt(x, y, z) || !this.airAt((x + p.x) / 2, (y + p.y) / 2, (z + p.z) / 2)) continue;
      // La chauve-souris fuit la lumière du jour.
      if (bat && ctx.daylight > 0.5 && r.skyLight(Math.floor(x), Math.floor(y), Math.floor(z)) > 8) continue;
      m.flyTarget = { x, y, z };
      return;
    }
    m.flyTarget = null;
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    if (m.hanging) {
      // Suspendue : elle se réveille si on la dérange ou si son plafond disparaît.
      const pl = ctx.player;
      const disturbed = m.panicTime > 0 || (pl && !pl.dead && pl.position.distanceToSquared(p) < 16);
      const roof = OPAQUE[ctx.reader.get(Math.floor(p.x), Math.floor(p.y + m.spec.height + 0.2), Math.floor(p.z))];
      if (--this.rest <= 0 || disturbed || !roof) { m.hanging = false; this.timer = 0; }
      return;
    }
    if (!m.spec.flies) this.flight--;
    const t = m.flyTarget;
    if (--this.timer <= 0 || !t || p.distanceToSquared(t) < 0.4 || m.body.hitWall) this.pick();
    // Un plafond juste au-dessus : la chauve-souris s'y accroche un moment.
    if (m.spec.flies && m.panicTime <= 0 && m.age % 20 === 0 && ctx.rng() < 0.15) {
      const top = Math.floor(p.y + m.spec.height + 0.35);
      if (OPAQUE[ctx.reader.get(Math.floor(p.x), top, Math.floor(p.z))]) {
        m.hanging = true;
        m.flyTarget = null;
        this.rest = 100 + Math.floor(ctx.rng() * 300);
      }
    }
  }
  stop() {
    const m = this.mob;
    m.flying = false;
    m.hanging = false;
    m.flyTarget = null;
  }
}

// --- Fournaise ----------------------------------------------------------------------------------

/** Le volume (largeur `w`, hauteur `h`) centré en (x, y, z) est-il libre ? (quelques points sondés) */
export function airBox(reader, x, y, z, w, h) {
  const r = w / 2;
  for (const [ox, oz] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) {
    for (const oy of [0, h * 0.5, h]) {
      const bx = Math.floor(x + ox), by = Math.floor(y + oy), bz = Math.floor(z + oz);
      if (!reader.ready(bx, bz) || reader.get(bx, by, bz) !== 0) return false;
    }
  }
  return true;
}

/** Hauteur du sol sous (x, y, z) dans la limite de `depth` blocs (haut du premier bloc solide), ou null. */
export function floorBelow(reader, x, y, z, depth) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let yy = Math.floor(y); yy >= Math.floor(y) - depth; yy--) {
    const id = reader.get(bx, yy, bz);
    if (id !== 0 && !IS_WATER[id]) return yy + 1; // solide, ou lave (on plane au-dessus)
  }
  return null;
}

/**
 * Groinard : il examine le lingot d'or qu'on lui a donné (immobile, la tête baissée vers sa main),
 * puis lâche l'objet tiré dans la table de troc.
 */
export class BarterGoal extends Goal {
  constructor(mob) { super(mob, 0, MOVE | LOOK); }
  canStart() { return this.mob.barterTicks > 0; }
  start() { this.mob.stopNav(); this.mob.target = null; }
  tick() {
    const m = this.mob, p = m.position;
    m.stopNav();
    m.lookAt = { x: p.x + Math.sin(m.yaw) * 0.6, y: p.y + 0.9, z: p.z + Math.cos(m.yaw) * 0.6 };
    if (--m.barterTicks <= 0) m.ctx.finishBarter(m);
  }
  stop() { this.mob.lookAt = null; }
}

/**
 * Flambeur : il plane à 1,5 à 4 blocs du sol et dérive autour de son point d'apparition ; face à sa cible,
 * il se tient à 5 à 10 blocs, un peu au-dessus d'elle, s'embrase une seconde puis tire une rafale de trois
 * petites boules de feu (une toutes les 0,3 s), avant une pause de `attackInterval` secondes.
 */
export class HoverGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE | LOOK); this.timer = 0; this.burst = 0; this.gap = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  pickIdle() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    this.timer = 40 + Math.floor(ctx.rng() * 60);
    for (let i = 0; i < 5; i++) {
      const x = p.x + (ctx.rng() - 0.5) * 10, z = p.z + (ctx.rng() - 0.5) * 10;
      const ground = floorBelow(r, x, p.y + 2, z, 12);
      const y = ground === null ? p.y - 1 : ground + 1.5 + ctx.rng() * 2.5;
      if (!airBox(r, x, y, z, m.spec.width, m.spec.height)) continue;
      m.flyTarget = { x, y, z };
      return;
    }
    m.flyTarget = { x: p.x, y: p.y, z: p.z };
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, t = m.target;
    m.flying = true;
    if (!t) {
      m.aiming = false;
      m.chargeTicks = 0;
      this.burst = 0;
      if (--this.timer <= 0 || !m.flyTarget) this.pickIdle();
      return;
    }
    const dx = t.position.x - p.x, dz = t.position.z - p.z;
    const dist = Math.hypot(dx, dz) || 1;
    m.aiming = true;
    m.lookAtTarget();
    m.faceToward(dx, dz);
    const facing = m.facing(dx, dz);
    if (m.age % 10 === 0 || !m.flyTarget) {
      let k = 0;
      if (dist > 10) k = 3; else if (dist < 5) k = -3;
      const x = p.x + dx / dist * k + (ctx.rng() - 0.5) * 2, z = p.z + dz / dist * k + (ctx.rng() - 0.5) * 2;
      const y = t.position.y + 2 + Math.sin(m.age * 0.05) * 0.8;
      m.flyTarget = airBox(ctx.reader, x, y, z, m.spec.width, m.spec.height) ? { x, y, z } : { x: p.x, y: p.y, z: p.z };
    }
    if (this.burst > 0) {
      // Il ne tire que de face : tant qu'il se retourne, la rafale attend.
      if (--this.gap <= 0 && facing) {
        ctx.shootFireball(m, t, 'petite');
        this.gap = 6;
        if (--this.burst === 0) { m.chargeTicks = 0; m.attackCooldown = m.spec.attackInterval; }
      }
    } else if (m.attackCooldown <= 0 && m.canSeeTarget && dist < 18) {
      if (++m.chargeTicks >= 20) { this.burst = 3; this.gap = 0; }
    } else if (m.chargeTicks > 0) m.chargeTicks--;
  }
  stop() { const m = this.mob; m.flying = false; m.flyTarget = null; m.lookAt = null; m.chargeTicks = 0; m.aiming = false; }
}

/**
 * Spectre : il dérive lentement dans les grands espaces ; quand il voit sa cible (jusqu'à 48 blocs), il
 * crie, ouvre les yeux et la bouche pendant une seconde puis crache une grosse boule de feu explosive.
 */
export class GhastGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE | LOOK); this.timer = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  pick() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    this.timer = 60 + Math.floor(ctx.rng() * 100);
    for (let i = 0; i < 6; i++) {
      const x = p.x + (ctx.rng() - 0.5) * 24, y = p.y + (ctx.rng() - 0.5) * 10, z = p.z + (ctx.rng() - 0.5) * 24;
      if (!airBox(r, x, y, z, m.spec.width, m.spec.height)) continue;
      if (!airBox(r, (x + p.x) / 2, (y + p.y) / 2, (z + p.z) / 2, m.spec.width, m.spec.height)) continue;
      m.flyTarget = { x, y, z };
      return;
    }
    m.flyTarget = null;
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, t = m.target;
    m.flying = true;
    if (--this.timer <= 0 || !m.flyTarget || m.body.hitWall || p.distanceToSquared(m.flyTarget) < 1) this.pick();
    if (!t) { m.aiming = false; if (m.chargeTicks > 0) m.chargeTicks--; return; }
    const dx = t.position.x - p.x, dz = t.position.z - p.z;
    m.aiming = true; // il dérive, mais son visage reste tourné vers la cible
    m.lookAtTarget();
    m.faceToward(dx, dz);
    const dist = Math.hypot(dx, t.position.y - p.y, dz);
    if (m.attackCooldown <= 0 && m.canSeeTarget && dist < 48) {
      if (m.chargeTicks === 0) events.emit('mob:ambient', { mob: m, x: p.x, y: p.y, z: p.z, type: m.type, scream: true });
      // La bouche s'ouvre, mais la boule ne part que face à la cible, jamais du dos ou du flanc.
      if (m.chargeTicks < 20) m.chargeTicks++;
      if (m.chargeTicks >= 20 && m.facing(dx, dz)) {
        ctx.shootFireball(m, t, 'grosse');
        m.chargeTicks = 0;
        m.attackCooldown = m.spec.attackInterval * (0.8 + ctx.rng() * 0.5);
      }
    } else if (m.chargeTicks > 0) m.chargeTicks--;
  }
  stop() { const m = this.mob; m.flying = false; m.flyTarget = null; m.lookAt = null; m.chargeTicks = 0; m.aiming = false; }
}

/**
 * Arpenteur : il se promène à la surface de la lave, sans A* (la lave est interdite aux chemins), d'un
 * point de lave à un autre ; transi sur la terre ferme, il cherche plus loin la lave la plus proche.
 */
export class StriderGoal extends Goal {
  constructor(mob) { super(mob, 5, MOVE); this.timer = 0; this.dest = null; }
  canStart() { return true; }
  canContinue() { return true; }
  pick() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    const y = Math.floor(p.y + 0.3);
    this.timer = 40 + Math.floor(ctx.rng() * 80);
    this.dest = null;
    const cold = m.cold;
    for (let i = 0; i < (cold ? 16 : 6); i++) {
      const range = cold ? 10 : 7;
      const x = Math.floor(p.x + (ctx.rng() - 0.5) * 2 * range), z = Math.floor(p.z + (ctx.rng() - 0.5) * 2 * range);
      if (!r.ready(x, z)) continue;
      for (const dy of [0, -1, 1]) {
        const below = r.get(x, y - 1 + dy, z);
        if (!IS_LAVA[below]) continue; // il ne quitte pas la lave de son plein gré
        if (r.get(x, y + dy, z) !== 0 || r.get(x, y + 1 + dy, z) !== 0) continue;
        this.dest = { x: x + 0.5, z: z + 0.5 };
        return;
      }
    }
    if (!cold && ctx.rng() < 0.4) this.timer = 30; // une pause
  }
  tick() {
    const m = this.mob;
    if (--this.timer <= 0 || (m.cold && !this.dest && m.age % 20 === 0)) this.pick();
    const d = this.dest;
    if (!d) return;
    const dx = d.x - m.position.x, dz = d.z - m.position.z;
    if (dx * dx + dz * dz < 0.3) { this.dest = null; return; }
    m.steer(dx, dz, m.cold ? m.spec.speed * 0.5 : m.spec.speed);
  }
  stop() { this.dest = null; }
}

// --- Ελίζ ----------------------------------------------------------------------------------------

/**
 * Avocat : il a reçu un papier ; immobile, la tête penchée sur la feuille, il rédige pendant
 * `counselTicks` ticks puis remet un texte juridique (EntityManager.finishCounsel).
 */
export class CounselGoal extends Goal {
  constructor(mob) { super(mob, 0, MOVE | LOOK); }
  canStart() { return this.mob.counselTicks > 0; }
  start() { this.mob.stopNav(); this.mob.panicTime = 0; }
  tick() {
    const m = this.mob, p = m.position;
    m.stopNav();
    m.lookAt = { x: p.x + Math.sin(m.yaw) * 0.5, y: p.y + 0.95, z: p.z + Math.cos(m.yaw) * 0.5 };
    if (--m.counselTicks <= 0) m.ctx.finishCounsel(m);
  }
  stop() { this.mob.lookAt = null; }
}

/** Agent en patrouille : le second du binôme suit le premier à quelques pas. */
export class FollowPartnerGoal extends Goal {
  constructor(mob, priority = 4) { super(mob, priority, MOVE); this.repathAt = 0; }
  far(d) {
    const m = this.mob, l = m.leader;
    return !!l && l.alive && !m.target && l.position.distanceToSquared(m.position) > d * d;
  }
  canStart() { return this.mob.age % 10 === 0 && this.far(4); }
  canContinue() { return this.far(2.2); }
  start() { this.repathAt = 0; }
  tick() {
    const m = this.mob, t = m.leader.position;
    const d = m.position.distanceTo(t);
    if (d > 24 && m.age % 20 === 0) {
      // Semé (chute, détour impossible) : il rejoint son équipier.
      const ctx = m.ctx, x = Math.floor(t.x - 1), z = Math.floor(t.z);
      const y = findGround(ctx.reader, x, Math.floor(t.y), z, m.spec.height, 2, 3);
      if (y !== null) { m.teleport(x + 0.5, y, z + 0.5); return; }
    }
    if (m.age >= this.repathAt) {
      m.navigateTo(t.x, t.y + 0.3, t.z, d > 8 ? m.spec.runSpeed : m.spec.speed * 1.3, 1.6);
      this.repathAt = m.age + 20;
    }
    if (!m.nav.path) m.steer(t.x - m.position.x, t.z - m.position.z, m.spec.speed * 1.3);
  }
  stop() { this.mob.stopNav(); }
}

/**
 * Vice de procédure : feuille volante qui plane à 1 à 3 blocs du sol en dérivant ; face à sa cible, elle
 * se tient à 4 à 9 blocs, se froisse une demi-seconde puis lance une boulette de papier.
 */
export class PaperGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE | LOOK); this.timer = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  pickIdle() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position;
    this.timer = 30 + Math.floor(ctx.rng() * 50);
    for (let i = 0; i < 5; i++) {
      const x = p.x + (ctx.rng() - 0.5) * 9, z = p.z + (ctx.rng() - 0.5) * 9;
      const ground = floorBelow(r, x, p.y + 2, z, 10);
      const y = ground === null ? p.y - 1 : ground + 1 + ctx.rng() * 2;
      if (!airBox(r, x, y, z, m.spec.width, m.spec.height)) continue;
      m.flyTarget = { x, y, z };
      return;
    }
    m.flyTarget = { x: p.x, y: p.y, z: p.z };
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, t = m.target;
    m.flying = true;
    if (!t) {
      m.chargeTicks = 0;
      if (--this.timer <= 0 || !m.flyTarget) this.pickIdle();
      return;
    }
    const dx = t.position.x - p.x, dz = t.position.z - p.z;
    const dist = Math.hypot(dx, dz) || 1;
    m.lookAtTarget();
    m.faceToward(dx, dz);
    if (m.age % 10 === 0 || !m.flyTarget) {
      let k = 0;
      if (dist > 9) k = 3; else if (dist < 4) k = -2.5;
      const x = p.x + dx / dist * k + (ctx.rng() - 0.5) * 2.5, z = p.z + dz / dist * k + (ctx.rng() - 0.5) * 2.5;
      const y = t.position.y + 1.6 + Math.sin(m.age * 0.07) * 0.6;
      m.flyTarget = airBox(ctx.reader, x, y, z, m.spec.width, m.spec.height) ? { x, y, z } : { x: p.x, y: p.y, z: p.z };
    }
    if (m.attackCooldown <= 0 && m.canSeeTarget && dist < 16) {
      if (++m.chargeTicks >= 10) {
        ctx.shootFireball(m, t, m.base.projectile ?? 'boulette');
        m.chargeTicks = 0;
        m.attackAnim = 1;
        m.attackCooldown = m.spec.attackInterval * (0.8 + ctx.rng() * 0.4);
      }
    } else if (m.chargeTicks > 0) m.chargeTicks--;
  }
  stop() { const m = this.mob; m.flying = false; m.flyTarget = null; m.lookAt = null; m.chargeTicks = 0; m.aiming = false; }
}

/**
 * Prévenu en fuite : il détale dès que le joueur approche (à moins de `shy` blocs), mais s'essouffle après
 * 10 s de course et doit souffler 3 s : c'est le moment de le rattraper.
 */
export class FugitiveGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); this.runStart = 0; }
  near(d) {
    const m = this.mob, pl = m.ctx.player;
    if (!pl || pl.dead) return false;
    return m.position.distanceToSquared(pl.position) < d * d;
  }
  canStart() { return this.mob.age >= (this.mob.restUntil ?? 0) && this.near(this.mob.spec.shy); }
  canContinue() { return this.mob.age - this.runStart < FUGITIVE_RUN && this.near(this.mob.spec.shy + 6); }
  start() { this.runStart = this.mob.age; this.pick(); }
  pick() {
    const m = this.mob, pl = m.ctx.player;
    this.away = fleeFrom(m, pl.position.x, pl.position.z, m.spec.runSpeed);
  }
  tick() {
    const m = this.mob;
    if (m.nav.done) this.pick();
    if (!m.nav.path) m.steer(this.away.x, this.away.z, m.spec.runSpeed);
  }
  stop() {
    const m = this.mob;
    m.stopNav();
    if (m.age - this.runStart >= FUGITIVE_RUN) {
      m.restUntil = m.age + FUGITIVE_REST;
      m.ctx.particles?.('smoke', m.position.x, m.position.y + m.spec.height, m.position.z, 4, { size: 0.18 });
    }
  }
}
export const FUGITIVE_RUN = 200;  // ticks de course avant de s'essouffler
export const FUGITIVE_REST = 60;  // ticks pour reprendre son souffle

/**
 * Grand Contentieux (boss) : en plus de ses coups (MeleeGoal), il appelle des vices de procédure en renfort et
 * lance des volées de trois boulettes de papier. Sous la moitié de ses PV, il s'emballe (plus vite, plus souvent).
 * But sans canal : il tourne en même temps que la poursuite.
 */
export class BossGoal extends Goal {
  constructor(mob) { super(mob, 0, 0); this.timer = 0; this.volley = 0; }
  canStart() { return !!this.mob.target && this.mob.alive; }
  tick() {
    const m = this.mob, ctx = m.ctx, t = m.target;
    this.timer++;
    if (!m.enraged && m.hp <= m.maxHp / 2) {
      m.enraged = true;
      m.spec.attackInterval = m.base.attackInterval * 0.65;
      m.spec.runSpeed = m.base.runSpeed * 1.3;
      m.spec.speed = m.base.speed * 1.3;
      events.emit('elise:boss', { mob: m, phase: 2 });
    }
    const summonEvery = m.enraged ? 160 : 240;
    if (this.timer % summonEvery === 60) ctx.summonMinions?.(m, 'vice_de_procedure', m.enraged ? 3 : 2);
    const dist = Math.hypot(t.position.x - m.position.x, t.position.z - m.position.z);
    if (this.timer % (m.enraged ? 70 : 100) === 0 && m.canSeeTarget && dist > 3.5 && dist < 24) this.volley = 3;
    if (this.volley > 0 && this.timer % 5 === 0) {
      this.volley--;
      ctx.shootFireball?.(m, t, 'boulette');
      m.attackAnim = 1;
    }
  }
}
