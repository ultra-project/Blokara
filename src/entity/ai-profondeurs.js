// Buts des créatures du lot 6d : guetteur des abîmes (aveugle, onde sonore), bourrasque (bonds, charges de
// vent), souche errante (se fige sous le regard), clapet (coquillage qui tire des projectiles chercheurs).
// Les tirs passent par des événements que src/gameplay/profondeurs.js transforme en projectiles.
import { MOVE, LOOK, ChaseGoal, MeleeGoal } from './ai.js';
import { events } from '../events.js';

export const SONIC_CHARGE = 34;      // ticks de gonflement de la poitrine avant l'onde (1,7 s)
export const SONIC_COOLDOWN = 100;
export const SONIC_RANGE = 20;
export const GUST_COOLDOWN = 50;     // ticks entre deux charges de vent
export const HOP_COOLDOWN = 40;
export const WATCH_COS = Math.cos(0.6); // la souche se fige si elle est dans ce cône du regard

/** Direction du regard du joueur (vecteur unité). */
export function lookDir(pl) {
  const yaw = pl.yaw ?? 0, pitch = pl.pitch ?? 0, k = Math.cos(pitch);
  return { x: -Math.sin(yaw) * k, y: Math.sin(pitch), z: -Math.cos(yaw) * k };
}

/** Le joueur regarde-t-il la créature (dans le cône, sans mur entre eux) ? */
export function isWatched(m, pl) {
  if (!pl || pl.dead) return false;
  const d = lookDir(pl), ex = pl.position.x, ey = pl.position.y + 1.62, ez = pl.position.z;
  const p = m.position, h = m.spec.height;
  for (const fy of [0.25, 0.6, 0.95]) {
    const dx = p.x - ex, dy = p.y + h * fy - ey, dz = p.z - ez, len = Math.hypot(dx, dy, dz) || 1;
    if ((dx * d.x + dy * d.y + dz * d.z) / len > WATCH_COS) return m.ctx.lineOfSight ? m.ctx.lineOfSight(m, pl) : true;
  }
  return false;
}

/**
 * Guetteur des abîmes : au contact il frappe ; de loin (ou si sa cible est hors d'atteinte) il gonfle la
 * poitrine 1,7 s puis libère une onde sonore qui traverse les murs.
 */
export class GuetteurGoal extends MeleeGoal {
  constructor(mob) { super(mob); this.sonic = 40; }
  tick() {
    const m = this.mob, t = m.target, ctx = m.ctx;
    if (this.sonic > 0) this.sonic--;
    const p = m.position, q = t.position;
    const dx = q.x - p.x, dz = q.z - p.z, dist = Math.hypot(dx, dz);
    if (m.chargeTicks > 0) {
      m.stopNav();
      m.faceToward(dx, dz);
      m.lookAtTarget?.();
      const y = p.y + m.spec.height * 0.62;
      if (m.age % 2 === 0) events.emit('sonic:charge', { mob: m, x: p.x, y, z: p.z, t: 1 - m.chargeTicks / SONIC_CHARGE });
      if (--m.chargeTicks === 0) {
        this.sonic = SONIC_COOLDOWN;
        m.attackAnim = 1;
        const ty = q.y + 1.0;
        if (dist < SONIC_RANGE + 2) ctx.hurtPlayer(m, m.base.sonic ?? 10, 'sonic', dx, dz);
        events.emit('sonic:boom', { mob: m, x: p.x, y, z: p.z, tx: q.x, ty, tz: q.z });
      }
      return;
    }
    const stuck = m.nav.failed || (m.nav.path === null && m.body.hitWall);
    if (this.sonic <= 0 && dist < SONIC_RANGE && (dist > 6 || stuck) && t === ctx.player) {
      m.chargeTicks = SONIC_CHARGE;
      events.emit('sonic:start', { mob: m, x: p.x, y: p.y + m.spec.height * 0.62, z: p.z });
      return;
    }
    super.tick();
  }
  stop() { super.stop(); this.mob.chargeTicks = 0; }
}

/** Sans cible, le guetteur erre lentement et renifle l'air de temps en temps. */
export class SniffGoal extends ChaseGoal {
  constructor(mob) { super(mob, 3); this.flags = MOVE | LOOK; this.next = 60; }
  canStart() { return !this.mob.target; }
  canContinue() { return !this.mob.target; }
  tick() {
    const m = this.mob;
    if (m.sniffTicks > 0) { m.sniffTicks--; m.stopNav(); return; }
    if (--this.next <= 0) {
      this.next = 80 + Math.floor(m.ctx.rng() * 120);
      if (m.ctx.rng() < 0.5) {
        m.sniffTicks = 40;
        const p = m.position;
        events.emit('guetteur:sniff', { mob: m, x: p.x, y: p.y + m.spec.height * 0.8, z: p.z });
        return;
      }
      const a = m.ctx.rng() * Math.PI * 2, r = 4 + m.ctx.rng() * 6, p = m.position;
      m.navigateTo(Math.floor(p.x + Math.cos(a) * r), Math.floor(p.y), Math.floor(p.z + Math.sin(a) * r), m.spec.speed);
    }
  }
}

/**
 * Bourrasque : elle garde ses distances (4 à 10 blocs), bondit de côté régulièrement et, quand elle voit
 * sa cible, lance une charge de vent.
 */
export class GustGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.gust = 30; this.hop = 20; }
  tick() {
    const m = this.mob, t = m.target, ctx = m.ctx, p = m.position, q = t.position;
    const dx = q.x - p.x, dz = q.z - p.z, dist = Math.hypot(dx, dz);
    m.lookAtTarget?.();
    if (this.gust > 0) this.gust--;
    if (this.hop > 0) this.hop--;
    if (dist > 12) this.chase(dist);
    else {
      m.stopNav();
      m.faceToward(dx, dz);
      if (this.hop <= 0 && m.body.onGround) {
        // Bond : en arrière si la cible est trop près, sinon de côté.
        const nx = dx / (dist || 1), nz = dz / (dist || 1), side = ctx.rng() < 0.5 ? 1 : -1;
        const back = dist < 4 ? -1 : 0;
        const vx = (-nz * side * 0.8 + nx * back) * 5, vz = (nx * side * 0.8 + nz * back) * 5;
        m.body.velocity.x = vx; m.body.velocity.z = vz; m.body.velocity.y = 8.5;
        m.body.onGround = false;
        this.hop = HOP_COOLDOWN + Math.floor(ctx.rng() * 30);
        events.emit('bourrasque:hop', { mob: m, x: p.x, y: p.y, z: p.z });
      }
    }
    if (this.gust <= 0 && m.canSeeTarget && dist < 16) {
      this.gust = GUST_COOLDOWN + Math.floor(ctx.rng() * 20);
      m.attackAnim = 1;
      const y = p.y + m.spec.height * 0.7, ty = q.y + 0.9;
      const len = Math.hypot(dx, ty - y, dz) || 1;
      events.emit('wind:shoot', { owner: m, x: p.x + dx / len * 0.6, y, z: p.z + dz / len * 0.6, dir: { x: dx / len, y: (ty - y) / len, z: dz / len } });
    }
  }
}

/** Souche errante : elle traque le joueur, mais reste figée tant qu'il la regarde. */
export class StumpGoal extends MeleeGoal {
  tick() {
    const m = this.mob;
    const watched = isWatched(m, m.ctx.player);
    if (watched !== m.frozen) {
      m.frozen = watched;
      const p = m.position;
      events.emit(watched ? 'souche:freeze' : 'souche:unfreeze', { mob: m, x: p.x, y: p.y, z: p.z });
    }
    if (watched) { m.stopNav(); m.body.velocity.x = 0; m.body.velocity.z = 0; return; }
    super.tick();
  }
  stop() { super.stop(); this.mob.frozen = false; }
}

/**
 * Clapet : il ne bouge pas. Une cible à portée : il s'entrouvre et tire un projectile chercheur toutes les
 * 1 à 5 s ; sinon il reste fermé et entrebâille parfois son couvercle.
 */
export class ShellGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.flags = MOVE | LOOK; this.shot = 30; this.peek = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() {}
  tick() {
    const m = this.mob, ctx = m.ctx, t = m.target;
    m.stopNav();
    m.body.velocity.x = 0; m.body.velocity.z = 0;
    let want = 0;
    if (t && m.canSeeTarget) {
      m.lookAtTarget?.();
      want = 1;
      if (--this.shot <= 0) {
        this.shot = 20 + Math.floor(ctx.rng() * 90);
        const p = m.position;
        m.attackAnim = 1;
        events.emit('clapet:shoot', { owner: m, target: t, x: p.x, y: p.y + 0.8, z: p.z });
      }
    } else if (this.peek > 0) { this.peek--; want = 0.35; } else if (ctx.rng() < 0.005) this.peek = 40;
    if (m.closedTicks > 0) { m.closedTicks--; want = 0; }
    m.open += (want - m.open) * 0.15;
  }
}
