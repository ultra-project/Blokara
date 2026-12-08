// Buts des créatures inventées : engoulevent de nuit (piqué), lucine (rapporte les objets),
// baudroie des abysses (guette les nageurs). Les autres réutilisent les buts de ai.js.
import { Goal, MOVE, LOOK, SwimGoal, airBox, floorBelow } from './ai.js';

/** Distance horizontale et verticale de `m` à `t`. */
const offset = (m, t) => ({ dx: t.x - m.position.x, dy: t.y - m.position.y, dz: t.z - m.position.z });

/**
 * Engoulevent de nuit : il tourne en cercle bien au-dessus du joueur, puis pique droit sur lui, frappe au
 * passage et remonte. Sans cible, il plane haut et décrit de larges boucles.
 */
export class SwoopGoal extends Goal {
  constructor(mob) {
    super(mob, 2, MOVE | LOOK);
    this.phase = 'circle';
    this.timer = 0;
    this.angle = Math.random() * Math.PI * 2;
  }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  /** Point libre sur un cercle de rayon `r` autour de (cx, cz), à la hauteur `y`. */
  ring(cx, y, cz, r) {
    const m = this.mob;
    this.angle += 0.045;
    const x = cx + Math.cos(this.angle) * r, z = cz + Math.sin(this.angle) * r;
    if (airBox(m.ctx.reader, x, y, z, m.spec.width, m.spec.height)) return { x, y, z };
    this.angle += 0.6; // un obstacle : il change de côté
    return { x: m.position.x, y: m.position.y + 0.5, z: m.position.z };
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, t = m.target;
    m.flying = true;
    if (!t) {
      // Ronde nocturne à 12-16 blocs au-dessus du sol.
      this.phase = 'circle';
      if (m.age % 5 === 0 || !m.flyTarget) {
        const ground = floorBelow(ctx.reader, p.x, p.y, p.z, 24);
        const y = (ground ?? p.y - 12) + 12 + Math.sin(m.age * 0.02) * 2;
        m.flyTarget = this.ring(m.home?.x ?? p.x, y, m.home?.z ?? p.z, 8);
        m.home ??= { x: p.x, z: p.z };
      }
      return;
    }
    const tp = t.position, chest = { x: tp.x, y: tp.y + 1.0, z: tp.z };
    const { dx, dy, dz } = offset(m, chest);
    const dist = Math.hypot(dx, dy, dz);
    m.lookAtTarget?.();
    if (this.phase === 'circle') {
      m.flyTarget = this.ring(tp.x, tp.y + 9, tp.z, 7);
      if (++this.timer > 60 && m.canSeeTarget) { this.phase = 'dive'; this.timer = 0; }
    } else if (this.phase === 'dive') {
      m.flyTarget = chest;
      if (dist < 1.4 && m.attackCooldown <= 0) {
        m.attackCooldown = m.spec.attackInterval;
        m.attackAnim = 1;
        ctx.hurtTarget(m, t, m.spec.melee, dx, dz);
        this.phase = 'climb';
        this.timer = 0;
      } else if (++this.timer > 80 || m.body.hitWall) { this.phase = 'climb'; this.timer = 0; }
    } else {
      // Remontée : il file droit devant et reprend de la hauteur.
      m.flyTarget = { x: p.x + Math.sin(m.yaw) * 3, y: tp.y + 10, z: p.z + Math.cos(m.yaw) * 3 };
      if (++this.timer > 30) { this.phase = 'circle'; this.timer = 0; }
    }
  }
  stop() { const m = this.mob; m.flying = false; m.flyTarget = null; }
}

const LUCINE_RANGE = 16;   // portée de recherche des objets
const LUCINE_FOLLOW = 24;  // elle suit le joueur jusqu'à cette distance

/**
 * Lucine : elle voltige près du joueur. S'il tient un objet en main, elle va chercher les objets pareils
 * qui traînent au sol (jusqu'à 16 blocs), les emporte et les lâche à ses pieds.
 */
export class LucineGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE); this.timer = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  /** Objet au sol le plus proche de la lucine qui porte l'identifiant `id`, ou null. */
  findItem(id) {
    const m = this.mob, items = m.ctx.items ?? [];
    let best = null, bestD = LUCINE_RANGE * LUCINE_RANGE;
    for (const it of items) {
      if (it.removed || it.carriedBy || it.stack?.id !== id) continue;
      const d = it.position.distanceToSquared(m.position);
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  }
  wander(center) {
    const m = this.mob, ctx = m.ctx, p = m.position;
    if (--this.timer > 0 && m.flyTarget) return;
    this.timer = 30 + Math.floor(ctx.rng() * 40);
    for (let i = 0; i < 6; i++) {
      const x = center.x + (ctx.rng() - 0.5) * 6, z = center.z + (ctx.rng() - 0.5) * 6;
      const ground = floorBelow(ctx.reader, x, center.y + 3, z, 8);
      const y = (ground ?? center.y) + 1.2 + ctx.rng() * 1.5;
      if (airBox(ctx.reader, x, y, z, m.spec.width, m.spec.height)) { m.flyTarget = { x, y, z }; return; }
    }
    m.flyTarget = { x: p.x, y: p.y, z: p.z };
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, pl = ctx.player;
    m.flying = true;
    const near = pl && !pl.dead && pl.position.distanceTo(p) < LUCINE_FOLLOW;
    const it = m.carrying;
    if (it) {
      if (it.removed || !near) { this.drop(); return; }
      const goal = { x: pl.position.x, y: pl.position.y + 1.6, z: pl.position.z };
      m.flyTarget = goal;
      if (Math.hypot(goal.x - p.x, goal.y - p.y, goal.z - p.z) < 1.6) this.drop();
      return;
    }
    const want = near ? ctx.playerHolds : null;
    if (want && m.age % 10 === 0) m.seeking = this.findItem(want);
    const target = m.seeking;
    if (target && !target.removed && target.stack?.id === want) {
      m.flyTarget = { x: target.position.x, y: target.position.y + 0.3, z: target.position.z };
      if (target.position.distanceTo(p) < 1.0) {
        m.carrying = target;
        target.carriedBy = m;
        m.seeking = null;
      }
      return;
    }
    m.seeking = null;
    this.wander(near ? pl.position : p);
  }
  /** Lâche l'objet porté (il tombe aux pieds du joueur, qui le ramasse). */
  drop() {
    const m = this.mob, it = m.carrying;
    if (it) { it.carriedBy = null; it.body.velocity.set(0, 0, 0); }
    m.carrying = null;
  }
  stop() { this.drop(); const m = this.mob; m.flying = false; m.flyTarget = null; }
}

/** Objet porté par une lucine : il suit la créature, juste sous elle (appelé après la physique des objets). */
export function carryItems(items) {
  for (const it of items) {
    const m = it.carriedBy;
    if (!m) continue;
    if (!m.alive) { it.carriedBy = null; continue; }
    it.body.position.set(m.position.x, m.position.y - 0.3, m.position.z);
    it.body.velocity.set(0, 0, 0);
  }
}

/**
 * Baudroie des abysses : elle nage lentement dans les fonds ; un joueur qui se baigne à moins de 12 blocs
 * attire sa lanterne, elle fonce sur lui et le mord.
 */
export class LurkGoal extends SwimGoal {
  constructor(mob) { super(mob); this.priority = 2; }
  tick() {
    const m = this.mob, ctx = m.ctx, pl = ctx.player;
    const prey = pl && !pl.dead && pl.mode === 'survie' && pl.inWater && m.body.inWater
      && pl.position.distanceTo(m.position) < 12 && ctx.lineOfSight(m, pl);
    if (!prey) { super.tick(); return; }
    const t = { x: pl.position.x, y: pl.position.y + 0.6, z: pl.position.z };
    m.swimTarget = t;
    m.swimSpeed = m.spec.runSpeed;
    this.timer = 10;
    const { dx, dy, dz } = offset(m, t);
    if (Math.hypot(dx, dy, dz) < 1.5 && m.attackCooldown <= 0) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      ctx.hurtTarget(m, pl, m.spec.melee, dx, dz);
    }
  }
}

/**
 * Méduse : elle dérive lentement (nage ordinaire) et pique le nageur qui la frôle ; le poison vient de
 * `poisons` (appliqué par hurtPlayer). Elle ne poursuit personne.
 */
export class StingGoal extends SwimGoal {
  tick() {
    super.tick();
    const m = this.mob, pl = m.ctx.player;
    if (!pl || pl.dead || pl.mode !== 'survie' || !pl.inWater || m.attackCooldown > 0) return;
    const t = { x: pl.position.x, y: pl.position.y + 0.6, z: pl.position.z };
    const { dx, dy, dz } = offset(m, t);
    if (Math.hypot(dx, dy, dz) < 1.1) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      m.ctx.hurtTarget(m, pl, m.spec.melee, dx, dz);
    }
  }
}
