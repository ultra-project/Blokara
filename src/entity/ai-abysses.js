// Comportements des créatures d'Άβυσσος (src/world/AbyssGenerator.js). Toutes nagent : elles se
// déplacent par `swimTarget` / `swimSpeed` (Mob.simulateSwim), comme les poissons.
//
//   - Traqueur (StalkerGoal) : il suit le joueur à distance, toujours dans son dos, et seulement quand le
//     joueur est dans le noir. Regardé en face, il se fige puis recule dans l'obscurité. Quand il est tout
//     près, dans le dos d'un joueur plongé dans le noir, il fond sur lui, mord, et repart.
//   - Méduse royale (RoyalJellyGoal) : elle monte par pulsations et redescend en planant ; ses filaments
//     piquent (poison) le nageur qui passe dessous ou la frôle.
//   - Colosse (ColossusGoal) : il dort au fond. Un nageur à moins de WAKE_RADIUS blocs, ou un coup, le
//     réveille (grondement, 2 s pour s'ébrouer) ; il poursuit alors lourdement, frappe, et déclenche
//     parfois une onde de choc (dégâts et recul) ; sans proie pendant 30 s, il se rendort.
//   - Sirène déchue (SirenGoal) : elle chante et attire (le nageur glisse vers elle, l'écran se trouble),
//     en reculant vers sa ruine ; à moins de 4 blocs, elle montre son vrai visage, frappe et réveille le
//     piège de la ruine (deux traqueurs surgissent).
//   - Le Léviathan (LeviathanGoal) : serpent de mer géant. Il garde la trace de sa tête (`trail`) : le
//     corps dessiné par render/abyssFX.js en suit les anneaux, et ces anneaux blessent aussi. Émergence,
//     puis cycle : il tourne autour de sa proie, charge, crache des jets de pression ; sous la moitié de
//     ses points de vie (phase 2), l'eau devient noire, il crée un maelström qui aspire le joueur et appelle
//     des traqueurs.
import { Goal, MOVE, LOOK } from './ai.js';
import { WET } from './blockReader.js';
import { SPECIES } from './species.js';
import { events } from '../events.js';

export const WAKE_RADIUS = 7;
export const COLOSSUS_SLEEP_AFTER = 30 * 20;
export const SLAM_RADIUS = 7;
export const LURE_RADIUS = 22;
export const LEVIATHAN_EMERGE = 90;      // ticks d'émergence (invulnérable, il remonte de la fosse)
export const TRAIL_MAX = 240;            // positions de tête gardées (le corps en suit une partie)
export const SEGMENTS = 14;              // anneaux du corps
export const SEGMENT_GAP = 2.3;          // blocs entre deux anneaux
export const MAELSTROM_TICKS = 120;
export const MAELSTROM_RADIUS = 18;

const offset = (m, t) => ({ dx: t.x - m.position.x, dy: t.y - m.position.y, dz: t.z - m.position.z });
const wetAt = (r, x, y, z) => !!WET[r.get(Math.floor(x), Math.floor(y), Math.floor(z))];
const survivor = (pl) => pl && !pl.dead && pl.mode === 'survie';

/** Le joueur est-il dans le noir ? (peu de lumière de bloc à hauteur des yeux) */
export function inDarkness(ctx, pl) {
  const r = ctx.reader, p = pl.position;
  const x = Math.floor(p.x), y = Math.floor(p.y + 1.6), z = Math.floor(p.z);
  const light = typeof r.blockLight === 'function' ? r.blockLight(x, y, z) : 0;
  return light <= 6;
}

/** Le joueur regarde-t-il vers (x, y, z) ? (cône de ~35°, distance ≤ maxDist) */
export function playerLooksAt(pl, x, y, z, maxDist = 32) {
  const p = pl.position, ey = p.y + (pl.eyeHeight ?? 1.62);
  const dx = x - p.x, dy = y - ey, dz = z - p.z, d = Math.hypot(dx, dy, dz);
  if (d > maxDist || d < 1e-3) return false;
  const yaw = pl.yaw ?? 0, pitch = pl.pitch ?? 0;
  const fx = -Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = -Math.cos(yaw) * Math.cos(pitch);
  return (dx * fx + dy * fy + dz * fz) / d > 0.82;
}

/** Point d'eau libre le plus proche de (x, y, z) sur la droite qui part de `from` (on raccourcit). */
function waterPoint(r, from, x, y, z) {
  for (let k = 1; k >= 0.2; k -= 0.2) {
    const px = from.x + (x - from.x) * k, py = from.y + (y - from.y) * k, pz = from.z + (z - from.z) * k;
    if (wetAt(r, px, py, pz) && wetAt(r, px, py + 1, pz)) return { x: px, y: py, z: pz };
  }
  return null;
}

/**
 * Fait surgir `n` créatures `type` dans l'eau autour de (x, y, z) ; rend la liste. Plafonné à `cap`
 * créatures de ce type à moins de 32 blocs.
 */
export function summonInWater(ctx, type, x, y, z, n, { cap = 6, r0 = 3, r1 = 7, target = null } = {}) {
  let around = 0;
  for (const m of ctx.mobs) if (m.alive && m.type === type && Math.hypot(m.position.x - x, m.position.z - z) < 32) around++;
  const out = [];
  const spec = SPECIES[type];
  for (let i = 0; i < n * 6 && out.length < n && around + out.length < cap; i++) {
    const a = ctx.rng() * Math.PI * 2, d = r0 + ctx.rng() * (r1 - r0);
    const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = y + (ctx.rng() - 0.5) * 4;
    if (!wetAt(ctx.reader, px, py, pz) || !wetAt(ctx.reader, px, py + spec.height, pz)) continue;
    const m = ctx.trySpawn(type, px, py, pz);
    if (!m) continue;
    if (target) m.target = target;
    out.push(m);
  }
  return out;
}

// --- Traqueur -------------------------------------------------------------------------------------

export class StalkerGoal extends Goal {
  constructor(mob) {
    super(mob, 1, MOVE | LOOK);
    this.mode = 'drift';   // drift (nage au hasard), shadow (suit dans le dos), freeze, retreat, lunge
    this.timer = 0;
    this.side = mob.id % 2 ? 1 : -1;
  }
  canStart() { return true; }
  canContinue() { return true; }

  tick() {
    const m = this.mob, ctx = m.ctx, pl = ctx.player, r = ctx.reader;
    m.stalkMode = this.mode;
    if (--this.timer < 0) this.timer = 0;
    const p = m.position;
    const prey = survivor(pl) && pl.position.distanceTo(p) < (m.spec.followRange ?? 40) ? pl : null;
    if (!prey) { this.drift(); return; }
    const q = prey.position;
    const dist = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
    const dark = inDarkness(ctx, prey);
    const seen = playerLooksAt(prey, p.x, p.y + m.spec.height / 2, p.z, 36) && ctx.lineOfSight(m, prey);
    m.lookAtEntity(prey);
    if (this.mode === 'lunge') {
      // Il fond sur sa proie, mord, puis repart dans le noir.
      m.swimTarget = { x: q.x, y: q.y + 0.8, z: q.z };
      m.swimSpeed = m.spec.runSpeed;
      const o = offset(m, m.swimTarget);
      if (Math.hypot(o.dx, o.dy, o.dz) < 1.6 && m.attackCooldown <= 0) {
        m.attackCooldown = m.spec.attackInterval;
        m.attackAnim = 1;
        ctx.hurtTarget(m, prey, m.spec.melee, o.dx, o.dz);
        events.emit('abysses:bite', { mob: m, x: p.x, y: p.y, z: p.z });
        this.mode = 'retreat'; this.timer = 50;
      } else if (this.timer === 0) { this.mode = 'retreat'; this.timer = 40; }
      return;
    }
    if (seen && dist < 30 && this.mode !== 'retreat') {
      // Vu : il se fige une seconde, puis recule.
      if (this.mode !== 'freeze') { this.mode = 'freeze'; this.timer = 16; events.emit('abysses:stalker_seen', { mob: m, x: p.x, y: p.y, z: p.z }); }
      m.swimTarget = null;
      if (this.timer === 0) { this.mode = 'retreat'; this.timer = 60; }
      return;
    }
    if (this.mode === 'freeze' && this.timer > 0) { m.swimTarget = null; return; }
    if (this.mode === 'retreat') {
      // Recule à l'opposé du joueur, vite.
      const k = 1 / (dist || 1);
      m.swimTarget = waterPoint(r, p, p.x + (p.x - q.x) * k * 8, p.y + (ctx.rng() - 0.3) * 2, p.z + (p.z - q.z) * k * 8);
      m.swimSpeed = m.spec.runSpeed * 0.7;
      if (this.timer === 0 || dist > 26) this.mode = 'shadow';
      return;
    }
    if (!dark) {
      // En pleine lumière, il reste à la lisière de la clarté, à distance.
      this.mode = 'shadow';
      this.follow(prey, 20, 0.6);
      return;
    }
    this.mode = 'shadow';
    // Dans le noir : il se rapproche dans le dos ; tout près, il attaque.
    const behind = this.follow(prey, dist > 14 ? 9 : 4, 1);
    if (behind && dist < 7 && m.attackCooldown <= 0 && ctx.rng() < 0.08) {
      this.mode = 'lunge'; this.timer = 30;
      events.emit('abysses:stalker_lunge', { mob: m, x: p.x, y: p.y, z: p.z });
    }
  }

  /** Nage vers un point à `gap` blocs derrière le joueur (de côté). Rend true s'il est dans son dos. */
  follow(pl, gap, k) {
    const m = this.mob, r = m.ctx.reader, q = pl.position, p = m.position;
    const yaw = pl.yaw ?? 0;
    const bx = Math.sin(yaw), bz = Math.cos(yaw); // derrière le regard
    const sx = -bz * this.side, sz = bx * this.side;
    const tx = q.x + bx * gap + sx * gap * 0.35, tz = q.z + bz * gap + sz * gap * 0.35, ty = q.y + 0.5;
    m.swimTarget = waterPoint(r, p, tx, ty, tz) ?? m.swimTarget;
    const d = Math.hypot(tx - p.x, tz - p.z);
    m.swimSpeed = Math.min(m.spec.runSpeed, m.spec.speed + d * 0.25) * k;
    const dx = p.x - q.x, dz = p.z - q.z;
    return dx * bx + dz * bz > 0;
  }

  drift() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    this.mode = 'drift';
    if (this.timer > 0 && m.swimTarget) return;
    this.timer = 60 + Math.floor(ctx.rng() * 80);
    const a = ctx.rng() * Math.PI * 2;
    m.swimTarget = waterPoint(ctx.reader, p, p.x + Math.cos(a) * 8, p.y + (ctx.rng() - 0.5) * 3, p.z + Math.sin(a) * 8);
    m.swimSpeed = m.spec.speed;
  }
}

// --- Méduse royale --------------------------------------------------------------------------------

export class RoyalJellyGoal extends Goal {
  constructor(mob) { super(mob, 1, MOVE); this.phase = mob.id * 7 % 60; this.home = null; }
  canStart() { return true; }
  canContinue() { return true; }

  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, r = ctx.reader;
    this.home ??= { x: p.x, y: p.y, z: p.z };
    this.phase = (this.phase + 1) % 60;
    m.pulse = this.phase / 60;
    // Pulsation : une poussée vers le haut (et un peu de côté), puis on plane en redescendant.
    if (this.phase === 0) {
      const a = ctx.rng() * Math.PI * 2;
      const back = Math.hypot(this.home.x - p.x, this.home.z - p.z) > 10;
      const tx = back ? this.home.x : p.x + Math.cos(a) * 2.5, tz = back ? this.home.z : p.z + Math.sin(a) * 2.5;
      const ty = p.y > this.home.y + 6 ? p.y - 1 : p.y + 2.2;
      m.swimTarget = waterPoint(r, p, tx, ty, tz);
      m.swimSpeed = m.spec.runSpeed;
    } else if (this.phase === 18) {
      m.swimTarget = { x: p.x, y: p.y - 0.8, z: p.z };
      m.swimSpeed = m.spec.speed;
    }
    // Filaments : sous la cloche et tout autour.
    const pl = ctx.player;
    if (!survivor(pl) || m.attackCooldown > 0) return;
    const q = pl.position;
    const dx = q.x - p.x, dz = q.z - p.z, h = Math.hypot(dx, dz);
    const below = q.y + 1.8 > p.y - 1.8 && q.y < p.y + m.spec.height;
    if (h < m.spec.width * 0.75 && below) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      ctx.hurtTarget(m, pl, m.spec.melee, dx, dz);
      events.emit('abysses:sting', { mob: m, x: q.x, y: q.y + 1, z: q.z });
    }
  }
}

// --- Colosse --------------------------------------------------------------------------------------

export class ColossusGoal extends Goal {
  constructor(mob) {
    super(mob, 1, MOVE | LOOK);
    mob.asleep = true;
    this.wake = 0;        // ticks d'ébrouement
    this.lost = 0;        // ticks sans proie
    this.slam = 0;        // élan de l'onde de choc
    this.lastHp = mob.hp;
  }
  canStart() { return true; }
  canContinue() { return true; }

  tick() {
    const m = this.mob, ctx = m.ctx, pl = ctx.player, p = m.position;
    if (m.castTicks > 0) m.castTicks--;
    const hit = m.hp < this.lastHp;
    this.lastHp = m.hp;
    const prey = survivor(pl) ? pl : null;
    const dist = prey ? prey.position.distanceTo(p) : Infinity;
    if (m.asleep) {
      m.swimTarget = null;
      if (hit || dist < WAKE_RADIUS) {
        m.asleep = false;
        this.wake = 40;
        events.emit('abysses:colossus_wake', { mob: m, x: p.x, y: p.y, z: p.z });
      }
      return;
    }
    if (this.wake > 0) { this.wake--; m.swimTarget = null; if (prey) m.lookAtEntity(prey); return; }
    if (!prey || dist > 40) {
      if (++this.lost > COLOSSUS_SLEEP_AFTER) {
        m.asleep = true; this.lost = 0;
        events.emit('abysses:colossus_sleep', { mob: m, x: p.x, y: p.y, z: p.z });
      }
      m.swimTarget = null;
      return;
    }
    this.lost = 0;
    m.lookAtEntity(prey);
    const q = prey.position;
    if (this.slam > 0) {
      m.swimTarget = null;
      if (--this.slam === 0) this.shockwave();
      return;
    }
    if (dist < SLAM_RADIUS - 1 && m.attackCooldown <= 0 && ctx.rng() < 0.02) {
      this.slam = 26;
      m.castTicks = 26;
      events.emit('abysses:colossus_windup', { mob: m, x: p.x, y: p.y, z: p.z });
      return;
    }
    m.swimTarget = { x: q.x, y: q.y + 0.2, z: q.z };
    m.swimSpeed = m.spec.runSpeed;
    const reach = m.spec.width / 2 + 1.4;
    const o = offset(m, { x: q.x, y: q.y + 0.8, z: q.z });
    if (Math.hypot(o.dx, o.dz) < reach && Math.abs(o.dy) < m.spec.height && m.attackCooldown <= 0) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      ctx.hurtTarget(m, prey, m.spec.melee, o.dx, o.dz);
    }
  }

  shockwave() {
    const m = this.mob, ctx = m.ctx, p = m.position, pl = ctx.player;
    m.attackCooldown = m.spec.attackInterval * 1.5;
    events.emit('abysses:colossus_slam', { mob: m, x: p.x, y: p.y, z: p.z, radius: SLAM_RADIUS });
    if (!survivor(pl)) return;
    const dx = pl.position.x - p.x, dz = pl.position.z - p.z, d = Math.hypot(dx, dz);
    if (d > SLAM_RADIUS || Math.abs(pl.position.y - p.y) > 5) return;
    const k = 1 - d / SLAM_RADIUS;
    const hit = ctx.hurtPlayer?.(m, Math.round(6 + k * 8), 'mob', dx, dz);
    if (hit && pl.velocity) {
      const len = d || 1;
      pl.velocity.x += dx / len * (6 + k * 8);
      pl.velocity.z += dz / len * (6 + k * 8);
      pl.velocity.y = Math.max(pl.velocity.y, 4 + k * 4);
    }
  }
}

// --- Sirène déchue --------------------------------------------------------------------------------

export class SirenGoal extends Goal {
  constructor(mob) {
    super(mob, 1, MOVE | LOOK);
    this.home = null;
    this.song = 0;
    this.revealed = false;
    this.trapped = false;
  }
  canStart() { return true; }
  canContinue() { return true; }

  tick() {
    const m = this.mob, ctx = m.ctx, pl = ctx.player, p = m.position, r = ctx.reader;
    this.home ??= { x: p.x, y: p.y, z: p.z };
    const prey = survivor(pl) && pl.inWater !== false ? pl : null;
    const dist = prey ? prey.position.distanceTo(p) : Infinity;
    m.luring = false;
    if (!prey || dist > LURE_RADIUS + 6) {
      // Elle ondule autour de sa ruine.
      this.revealed = false;
      m.anger = 0;
      if (!m.swimTarget || ctx.rng() < 0.02) {
        const a = ctx.rng() * Math.PI * 2;
        m.swimTarget = waterPoint(r, p, this.home.x + Math.cos(a) * 4, this.home.y + 1 + ctx.rng() * 2, this.home.z + Math.sin(a) * 4);
        m.swimSpeed = m.spec.speed;
      }
      return;
    }
    m.lookAtEntity(prey);
    const q = prey.position;
    if (!this.revealed && dist < 4) {
      this.revealed = true;
      m.anger = 100;
      events.emit('abysses:siren_reveal', { mob: m, x: p.x, y: p.y, z: p.z });
      if (!this.trapped) {
        this.trapped = true;
        // Le piège de la ruine : deux traqueurs jaillissent des décombres.
        const out = summonInWater(ctx, 'traqueur', this.home.x, this.home.y, this.home.z, 2, { cap: 4, r0: 2, r1: 6, target: prey });
        if (out.length) events.emit('abysses:trap', { x: this.home.x, y: this.home.y, z: this.home.z, n: out.length });
      }
    }
    if (this.revealed) {
      m.swimTarget = { x: q.x, y: q.y + 0.9, z: q.z };
      m.swimSpeed = m.spec.runSpeed;
      const o = offset(m, m.swimTarget);
      if (Math.hypot(o.dx, o.dy, o.dz) < 1.6 && m.attackCooldown <= 0) {
        m.attackCooldown = m.spec.attackInterval;
        m.attackAnim = 1;
        ctx.hurtTarget(m, prey, m.spec.melee, o.dx, o.dz);
      }
      if (dist > 12) { this.revealed = false; m.anger = 0; }
      return;
    }
    // Le chant : elle reste près de sa ruine, le nageur glisse vers elle.
    m.luring = true;
    m.swimTarget = waterPoint(r, p, this.home.x, this.home.y + 1.5, this.home.z) ?? null;
    m.swimSpeed = m.spec.speed * 0.6;
    if (dist < LURE_RADIUS && prey.velocity) {
      const k = 0.55 * (1 - dist / (LURE_RADIUS + 2));
      prey.velocity.x += (p.x - q.x) / dist * k;
      prey.velocity.y += (p.y + 0.5 - q.y) / dist * k * 0.6;
      prey.velocity.z += (p.z - q.z) / dist * k;
    }
    if (++this.song % 50 === 1) events.emit('abysses:siren_song', { mob: m, x: p.x, y: p.y + 1.6, z: p.z, dist });
  }
}

// --- Le Léviathan ---------------------------------------------------------------------------------

export class LeviathanGoal extends Goal {
  constructor(mob) {
    super(mob, 0, MOVE | LOOK);
    mob.trail ??= [];
    mob.levState ??= 'emerge';
    mob.stateTicks ??= mob.levState === 'emerge' ? LEVIATHAN_EMERGE : 0;
    this.angle = 0;
    this.cycle = 0;
    this.jets = 0;
    this.bodyHit = 0;
    this.chargeTo = null;
  }
  canStart() { return true; }
  canContinue() { return true; }

  set(state, ticks) {
    const m = this.mob;
    m.levState = state;
    m.stateTicks = ticks;
  }

  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    if (m.castTicks > 0) m.castTicks--;
    // La trace de la tête : le corps en suit les anneaux.
    m.trail.unshift({ x: p.x, y: p.y + m.spec.height / 2, z: p.z });
    if (m.trail.length > TRAIL_MAX) m.trail.length = TRAIL_MAX;
    if (m.stateTicks > 0) m.stateTicks--;
    if (this.bodyHit > 0) this.bodyHit--;
    const pl = ctx.player, prey = survivor(pl) ? pl : null;
    if (m.levState === 'emerge') { this.emerge(prey); return; }
    if (!m.enraged && m.hp <= m.maxHp / 2) {
      m.enraged = true;
      m.spec.runSpeed = m.base.runSpeed * 1.2;
      events.emit('abysses:boss', { mob: m, phase: 2, x: p.x, y: p.y, z: p.z });
      this.set('maelstrom', MAELSTROM_TICKS);
      events.emit('abysses:maelstrom', { mob: m, x: p.x, y: p.y, z: p.z, ticks: MAELSTROM_TICKS });
      summonInWater(ctx, 'traqueur', p.x, p.y, p.z, 3, { cap: 5, r0: 6, r1: 12, target: prey });
    }
    if (!prey) { this.orbit({ position: { x: AUTEL_HINT.x, y: AUTEL_HINT.y + 10, z: AUTEL_HINT.z } }, 0.5); return; }
    m.lookAtEntity(prey);
    this.bodyDamage(prey);
    switch (m.levState) {
      case 'charge_windup': this.windup(prey); break;
      case 'charge': this.charge(prey); break;
      case 'jets': this.spit(prey); break;
      case 'maelstrom': this.maelstrom(prey); break;
      default: this.orbit(prey, 1);
    }
    if (m.stateTicks === 0) this.next(prey);
  }

  /** Émergence : il remonte de la fosse en spirale autour de l'autel, sans attaquer. */
  emerge(prey) {
    const m = this.mob, k = 1 - m.stateTicks / LEVIATHAN_EMERGE;
    const c = m.emergeFrom ?? { x: m.position.x, y: m.position.y, z: m.position.z };
    m.emergeFrom = c;
    const a = k * Math.PI * 2.2 + (m.id % 7);
    const r = 12 - k * 4;
    m.swimTarget = { x: c.x + Math.cos(a) * r, y: c.y + k * 18, z: c.z + Math.sin(a) * r };
    m.swimSpeed = m.base.runSpeed * 0.8;
    if (prey) m.lookAtEntity(prey);
    if (m.stateTicks === 0) {
      m.emergeFrom = null;
      events.emit('abysses:roar', { mob: m, x: m.position.x, y: m.position.y, z: m.position.z, big: true });
      this.set('orbit', 120);
    }
  }

  next(prey) {
    const m = this.mob, ctx = m.ctx;
    this.cycle++;
    const choices = m.enraged ? ['charge_windup', 'jets', 'charge_windup', 'maelstrom'] : ['charge_windup', 'jets', 'charge_windup'];
    if (m.levState !== 'orbit') { this.set('orbit', m.enraged ? 50 : 80 + Math.floor(ctx.rng() * 40)); return; }
    const pick = choices[this.cycle % choices.length];
    const p = m.position;
    if (pick === 'charge_windup') {
      this.set('charge_windup', 24);
      events.emit('abysses:roar', { mob: m, x: p.x, y: p.y, z: p.z });
    } else if (pick === 'jets') {
      this.set('jets', 50);
      this.jets = m.enraged ? 7 : 5;
    } else {
      this.set('maelstrom', MAELSTROM_TICKS);
      events.emit('abysses:maelstrom', { mob: m, x: p.x, y: p.y, z: p.z, ticks: MAELSTROM_TICKS });
      summonInWater(ctx, 'traqueur', p.x, p.y, p.z, 2, { cap: 5, r0: 6, r1: 12, target: prey });
    }
  }

  orbit(prey, k) {
    const m = this.mob, q = prey.position;
    this.angle += 0.035 * (m.enraged ? 1.3 : 1);
    const r = 15 + Math.sin(this.angle * 0.7) * 3;
    m.swimTarget = { x: q.x + Math.cos(this.angle) * r, y: q.y + 1 + Math.sin(this.angle * 1.3) * 4, z: q.z + Math.sin(this.angle) * r };
    m.swimSpeed = m.spec.runSpeed * 0.75 * k;
  }

  windup(prey) {
    const m = this.mob, q = prey.position, p = m.position;
    // Il recule en se cabrant, la gueule ouverte.
    const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1;
    m.swimTarget = { x: p.x + dx / d * 2, y: p.y + 0.4, z: p.z + dz / d * 2 };
    m.swimSpeed = 1.5;
    m.faceToward?.(q.x - p.x, q.z - p.z);
    m.castTicks = Math.max(m.castTicks ?? 0, 2);
    if (m.stateTicks === 1) {
      // On vise au-delà du joueur : il le traverse.
      const ex = q.x - p.x, ey = q.y + 0.8 - p.y, ez = q.z - p.z, len = Math.hypot(ex, ey, ez) || 1;
      this.chargeTo = { x: q.x + ex / len * 12, y: q.y + 0.8 + ey / len * 4, z: q.z + ez / len * 12 };
      this.set('charge', 40);
      m.stateTicks = 40;
      m.dashing = true;
      events.emit('abysses:charge', { mob: m, x: p.x, y: p.y, z: p.z });
    }
  }

  charge(prey) {
    const m = this.mob, ctx = m.ctx, q = prey.position;
    m.swimTarget = this.chargeTo;
    m.swimSpeed = m.spec.runSpeed * 1.7;
    const o = offset(m, { x: q.x, y: q.y + 0.8, z: q.z });
    if (Math.hypot(o.dx, o.dy, o.dz) < m.spec.width * 0.9 && m.attackCooldown <= 0) {
      m.attackCooldown = m.spec.attackInterval;
      m.attackAnim = 1;
      const hit = ctx.hurtTarget(m, prey, m.spec.melee + 4, o.dx, o.dz);
      if (hit && prey.velocity) {
        const len = Math.hypot(o.dx, o.dz) || 1;
        prey.velocity.x += o.dx / len * 10; prey.velocity.z += o.dz / len * 10; prey.velocity.y += 5;
      }
    }
    const t = this.chargeTo;
    if (!t || m.position.distanceToSquared(t) < 4) m.stateTicks = 0;
    if (m.stateTicks === 0) m.dashing = false;
  }

  spit(prey) {
    const m = this.mob, ctx = m.ctx;
    this.orbit(prey, 0.45);
    if (this.jets > 0 && m.stateTicks % 6 === 0 && m.stateTicks < 44) {
      this.jets--;
      m.attackAnim = 1;
      const ball = ctx.shootFireball?.(m, prey, 'jet');
      if (ball) {
        const k = (this.jets % 3) - 1;
        ball.velocity.x += k * 1.2; ball.velocity.z -= k * 1.2;
      }
    }
  }

  maelstrom(prey) {
    const m = this.mob, q = prey.position;
    // Il tourne serré autour du joueur et l'eau l'aspire vers le centre du tourbillon.
    this.angle += 0.11;
    const c = m.vortex ??= { x: q.x, y: q.y, z: q.z };
    m.swimTarget = { x: c.x + Math.cos(this.angle) * 8, y: c.y + 1 + Math.sin(this.angle * 2) * 1.5, z: c.z + Math.sin(this.angle) * 8 };
    m.swimSpeed = m.spec.runSpeed;
    const dx = c.x - q.x, dz = c.z - q.z, d = Math.hypot(dx, dz);
    if (d < MAELSTROM_RADIUS && prey.velocity) {
      const k = 0.35 + 0.4 * (1 - d / MAELSTROM_RADIUS);
      const tx = -dz / (d || 1), tz = dx / (d || 1); // tangente : on tourne avec l'eau
      prey.velocity.x += (dx / (d || 1)) * k + tx * k * 0.8;
      prey.velocity.z += (dz / (d || 1)) * k + tz * k * 0.8;
      prey.velocity.y += (c.y - q.y) * 0.02 - 0.08;
    }
    if (m.stateTicks === 0) m.vortex = null;
  }

  /** Les anneaux du corps blessent aussi le joueur qu'ils frôlent. */
  bodyDamage(prey) {
    const m = this.mob, ctx = m.ctx;
    if (this.bodyHit > 0) return;
    const q = prey.position, cy = q.y + 0.9;
    for (const s of bodyPoints(m.trail, 2)) {
      const dx = q.x - s.x, dy = cy - s.y, dz = q.z - s.z;
      if (dx * dx + dy * dy + dz * dz < s.r * s.r) {
        this.bodyHit = 20;
        ctx.hurtTarget(m, prey, 5, dx, dz);
        return;
      }
    }
  }
}

/** Repère de l'autel (le Léviathan sans proie y retourne). Fixé par gameplay/abysses.js. */
export const AUTEL_HINT = { x: 0, y: -40, z: -400 };

/**
 * Positions des anneaux du corps le long de la trace de la tête : [{ x, y, z, dir: {x,y,z}, r, i }],
 * espacés de SEGMENT_GAP blocs (à partir du `from`-ième anneau). Utilisé par l'IA (dégâts) et le rendu.
 */
export function bodyPoints(trail, from = 0, n = SEGMENTS, gap = SEGMENT_GAP) {
  const out = [];
  if (!trail || trail.length < 2) return out;
  let i = 0, acc = 0, want = gap;
  let a = trail[0];
  for (let s = 1; s <= n; ) {
    if (i + 1 >= trail.length) break;
    const b = trail[i + 1];
    const seg = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (acc + seg >= want) {
      const t = seg > 0 ? (want - acc) / seg : 0;
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
      if (s > from) {
        const len = seg || 1;
        out.push({ x, y, z, dir: { x: (a.x - b.x) / len, y: (a.y - b.y) / len, z: (a.z - b.z) / len }, r: 1.6 * (1 - (s / (n + 2)) * 0.55), i: s });
      }
      // On repart du point trouvé.
      a = { x, y, z };
      acc = 0; want = gap; s++;
      continue;
    }
    acc += seg;
    a = b;
    i++;
  }
  return out;
}
