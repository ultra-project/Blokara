// Buts des créatures du lot 6c : conjureur (sorts), tourmentin (charges en vol), veilleurs des abysses (rayon).
// Les sorts passent par des événements que src/gameplay/illageois.js transforme en crocs et en tourmentins.
import { MOVE, LOOK, SwimGoal, ChaseGoal } from './ai.js';
import { events } from '../events.js';

export const CAST_TICKS = 24;        // bras levés avant que le sort parte
export const FANG_COOLDOWN = 100;    // ticks entre deux salves de crocs
export const SUMMON_COOLDOWN = 340;  // ticks entre deux invocations de tourmentins
export const LASER_CHARGE = 60;      // ticks de visée du rayon (3 s)

/**
 * Conjureur : il garde ses distances, lève les bras puis fait surgir une ligne de crocs vers sa cible (un
 * double cercle s'il est serré de près) ; de temps en temps il invoque trois tourmentins.
 */
export class ConjureGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.fangs = 40; this.summon = 60; this.spell = null; }
  tick() {
    const m = this.mob, t = m.target, ctx = m.ctx;
    const dx = t.position.x - m.position.x, dz = t.position.z - m.position.z;
    const dist = Math.hypot(dx, dz);
    m.lookAtTarget();
    if (this.fangs > 0) this.fangs--;
    if (this.summon > 0) this.summon--;
    if (m.castTicks > 0) {
      // Incantation : immobile, face à sa cible ; le sort part à la fin.
      m.stopNav();
      m.faceToward(dx, dz);
      if (--m.castTicks === 0) this.release(t, dx, dz, dist);
      return;
    }
    if (!m.canSeeTarget || dist > 16) { this.chase(dist); return; }
    // Trop près : il recule ; sinon il tourne autour de sa cible.
    m.stopNav();
    const nx = dx / (dist || 1), nz = dz / (dist || 1);
    if (dist < 7 && m.safeStep(-nx, -nz)) m.steer(-nx, -nz, m.spec.runSpeed * 0.8, false);
    else m.faceToward(dx, dz);
    if (this.summon <= 0) this.begin('summon');
    else if (this.fangs <= 0) this.begin(dist < 3.5 ? 'circle' : 'line');
  }
  begin(spell) {
    const m = this.mob;
    this.spell = spell;
    m.castTicks = CAST_TICKS;
    m.castSpell = spell;
    const p = m.position;
    events.emit('mob:cast', { mob: m, spell, x: p.x, y: p.y, z: p.z, h: m.spec.height });
  }
  release(t, dx, dz, dist) {
    const m = this.mob, p = m.position;
    m.castSpell = null;
    if (this.spell === 'summon') {
      this.summon = SUMMON_COOLDOWN;
      this.fangs = Math.max(this.fangs, 30);
      events.emit('conjure:summon', { caster: m, x: p.x, y: p.y, z: p.z });
      return;
    }
    this.fangs = FANG_COOLDOWN;
    const pts = [];
    if (this.spell === 'circle') {
      for (const [n, r, d] of [[5, 1.5, 0], [8, 2.5, 3]]) {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + n;
          pts.push({ x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, delay: d });
        }
      }
    } else {
      const nx = dx / (dist || 1), nz = dz / (dist || 1);
      for (let i = 1; i <= 16; i++) pts.push({ x: p.x + nx * (i + 0.25), z: p.z + nz * (i + 0.25), delay: i });
    }
    events.emit('conjure:fangs', { caster: m, y: p.y, points: pts, yaw: Math.atan2(dx, dz) });
  }
}

/**
 * Tourmentin : petit esprit ailé. Il tournoie près de sa cible, puis fonce lame en avant, frappe et
 * repart ; sans cible, il voltige autour de son invocateur (ou sur place).
 */
export class VexGoal extends ChaseGoal {
  constructor(mob) { super(mob, 2); this.phase = 'hover'; this.timer = 20; this.angle = Math.random() * 6.28; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  tick() {
    const m = this.mob, t = m.target, p = m.position;
    m.flying = true;
    this.angle += 0.08;
    if (!t) {
      const o = m.owner?.alive ? m.owner.position : m.home ?? (m.home = { x: p.x, y: p.y, z: p.z });
      m.flyTarget = { x: o.x + Math.cos(this.angle) * 2.5, y: o.y + 2.6 + Math.sin(this.angle * 2) * 0.4, z: o.z + Math.sin(this.angle) * 2.5 };
      m.chargeTicks = 0;
      return;
    }
    const tp = t.position, chest = { x: tp.x, y: tp.y + 1.1, z: tp.z };
    const dx = chest.x - p.x, dy = chest.y - p.y, dz = chest.z - p.z, dist = Math.hypot(dx, dy, dz);
    m.lookAtTarget?.();
    if (this.phase === 'hover') {
      m.flyTarget = { x: tp.x + Math.cos(this.angle) * 3, y: tp.y + 2.4, z: tp.z + Math.sin(this.angle) * 3 };
      m.chargeTicks = 0;
      if (--this.timer <= 0) { this.phase = 'charge'; this.timer = 30; }
    } else {
      m.flyTarget = chest;
      m.chargeTicks = 20;
      if (dist < 1.2 && m.attackCooldown <= 0) {
        m.attackCooldown = m.spec.attackInterval;
        m.attackAnim = 1;
        m.ctx.hurtTarget(m, t, m.spec.melee, dx, dz);
        this.phase = 'hover'; this.timer = 25 + Math.floor(m.ctx.rng() * 25);
      } else if (--this.timer <= 0) { this.phase = 'hover'; this.timer = 20; }
    }
  }
  stop() { const m = this.mob; m.flying = false; m.flyTarget = null; }
}

/**
 * Veilleurs des abysses : ils nagent ; un nageur à portée et en vue, ils le fixent et chargent leur rayon
 * pendant 3 s (le rayon passe du violet au jaune), puis le frappent. Le grand veilleur, lui, ne bouge guère.
 */
export class LaserGoal extends SwimGoal {
  constructor(mob) { super(mob); this.priority = 2; this.flags = MOVE | LOOK; }
  tick() {
    const m = this.mob, ctx = m.ctx, pl = ctx.player;
    const prey = pl && !pl.dead && pl.mode === 'survie' && pl.position.distanceTo(m.position) < (m.base.laserRange ?? 15)
      && ctx.lineOfSight(m, pl) && (pl.inWater || m.body.inWater);
    if (!prey) {
      if (m.chargeTicks > 0) events.emit('laser:stop', { mob: m });
      m.chargeTicks = 0;
      m.laserTarget = null;
      if (!m.base.anchored) super.tick(); else m.swimTarget = null;
      return;
    }
    m.swimTarget = null;
    m.lookAt = { x: pl.position.x, y: pl.position.y + 1.2, z: pl.position.z };
    m.faceToward(pl.position.x - m.position.x, pl.position.z - m.position.z);
    m.laserTarget = pl;
    m.chargeTicks++;
    const p = m.position, h = m.spec.height / 2, q = pl.position;
    if (m.age % 2 === 0) {
      events.emit('laser:charge', { mob: m, x: p.x, y: p.y + h, z: p.z, tx: q.x, ty: q.y + 1.1, tz: q.z, t: m.chargeTicks / LASER_CHARGE });
    }
    if (m.chargeTicks >= LASER_CHARGE) {
      m.chargeTicks = 0;
      m.attackAnim = 1;
      ctx.hurtPlayer(m, m.base.laser ?? 6, 'mob', q.x - p.x, q.z - p.z);
      events.emit('laser:fire', { mob: m, x: p.x, y: p.y + h, z: p.z, tx: q.x, ty: q.y + 1.1, tz: q.z });
    }
  }
}
