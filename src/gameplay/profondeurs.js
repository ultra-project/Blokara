// Créatures du lot 6d : guetteur des abîmes, bourrasque, souche errante, mite d'ombre, clapet.
//  - Guetteur : aveugle, il sent les vibrations (pas sans se baisser, blocs cassés, projectiles qui
//    tombent près de lui). Chaque vibration fait monter sa colère ; à 80, il charge la source.
//  - Charges de vent (bourrasque, ou lancées à la main) : elles filent droit et éclatent au premier
//    obstacle en renversant tout ce qui est autour ; à ses pieds, le joueur est projeté en l'air.
//  - Projectiles du clapet : lents, ils suivent leur cible et la font léviter quelques secondes.
//  - Souche errante : un cœur sylvestre en fait naître une la nuit, près du joueur ; casser le cœur la fait
//    tomber en miettes, et le jour elle retourne à la terre.
//  - Le rôdeur d'ombre laisse parfois une mite d'ombre derrière lui en se déplaçant.
import { ENTITY_TICKERS } from '../entity/hooks.js';
import { findGround } from '../entity/ai.js';
import { canStandAt } from '../entity/spawning.js';
import { teleportAway } from '../entity/specials.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { registerRandomTick } from '../world/behaviors.js';
import { registerItemUse } from './itemUse.js';
import { events } from '../events.js';

export const ANGER_MAX = 100;
export const ANGER_ATTACK = 80;      // colère à partir de laquelle le guetteur fonce sur la source
export const VIBRATION_RANGE = 16;
export const WIND_SPEED = 16;        // blocs/s
export const WIND_RADIUS = 2.6;
export const BULLET_SPEED = 5;
export const BULLET_TICKS = 200;
export const LEVITATION_SECONDS = 8;
export const MITE_CHANCE = 0.06;
export const STUMP_RANGE = 32;       // la souche ne s'éloigne pas de son cœur au-delà

let shots = [];                      // { kind: 'vent' | 'balle', x, y, z, vx, vy, vz, owner, target, ticks }
let managerRef = null;
let tickCount = 0;

const solidAt = (m, x, y, z) => !!BLOCK_DEFS[(m.reader?.get ? m.reader.get(Math.floor(x), Math.floor(y), Math.floor(z)) : m.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)))]?.solid;

// --- Guetteur : vibrations ------------------------------------------------------------------------------------

/** Une vibration en (x, y, z) : chaque guetteur à portée s'en émeut. `force` : 0 à 100. */
export function vibrate(m, x, y, z, force, source = null) {
  for (const g of m.mobs) {
    if (!g.alive || !g.base.blind) continue;
    const p = g.position, d = Math.hypot(p.x - x, p.y - y, p.z - z);
    if (d > VIBRATION_RANGE) continue;
    g.anger = Math.min(ANGER_MAX, g.anger + force);
    g.sniffTicks = 0;
    events.emit('guetteur:sense', { mob: g, x, y, z, tx: p.x, ty: p.y + g.spec.height * 0.85, tz: p.z, anger: g.anger / ANGER_MAX });
    if (g.anger >= ANGER_ATTACK && source && !g.target) {
      g.provoke(source);
      events.emit('guetteur:roar', { mob: g, x: p.x, y: p.y + g.spec.height * 0.8, z: p.z });
    } else if (!g.target) {
      // Il se tourne et s'approche de la vibration.
      g.navigateTo?.(Math.floor(x), Math.floor(y), Math.floor(z), g.spec.speed * 1.6);
    }
  }
}

function tickVibrations(m) {
  const pl = m.player;
  if (pl && !pl.dead && pl.mode === 'survie' && tickCount % 10 === 0) {
    const v = pl.velocity, speed = v ? Math.hypot(v.x, v.z) : 0;
    if (!pl.sneaking && (speed > 1.2 || (v && Math.abs(v.y) > 3))) vibrate(m, pl.position.x, pl.position.y, pl.position.z, speed > 5 ? 14 : 8, pl);
  }
  for (const g of m.mobs) {
    if (!g.alive || !g.base.blind) continue;
    if (g.age % 20 === 0 && g.anger > 0 && !g.target) g.anger = Math.max(0, g.anger - 2);
    if (g.target && g.age % 20 === 0) g.anger = Math.max(ANGER_ATTACK, g.anger - 1);
  }
}

events.on('block:break', (e) => {
  const m = managerRef;
  if (!m) return;
  if (e.by === 'player') vibrate(m, e.x + 0.5, e.y + 0.5, e.z + 0.5, 35, m.player);
  // Cœur sylvestre cassé : sa souche tombe en miettes.
  if (e.num === BLOCK.COEUR_SYLVESTRE) {
    for (const s of m.mobs) if (s.alive && s.heart && s.heart.x === e.x && s.heart.y === e.y && s.heart.z === e.z) crumble(s);
  }
});
events.on('block:place', (e) => { if (managerRef && e.by === 'player') vibrate(managerRef, e.x + 0.5, e.y + 0.5, e.z + 0.5, 20, managerRef.player); });

// --- Charges de vent et projectiles du clapet -------------------------------------------------------------------

events.on('wind:shoot', (e) => shoot('vent', e.x, e.y, e.z, e.dir, e.owner));
events.on('clapet:shoot', (e) => {
  const t = e.target, ty = t.position.y + 1;
  const dx = t.position.x - e.x, dy = ty - e.y, dz = t.position.z - e.z, len = Math.hypot(dx, dy, dz) || 1;
  const b = shoot('balle', e.x, e.y + 0.4, e.z, { x: dx / len, y: Math.max(0.4, dy / len), z: dz / len }, e.owner);
  b.target = t;
  events.emit('clapet:fire', { mob: e.owner, x: e.x, y: e.y, z: e.z });
});

export function shoot(kind, x, y, z, dir, owner = null) {
  const sp = kind === 'vent' ? WIND_SPEED : BULLET_SPEED;
  const s = { kind, x, y, z, vx: dir.x * sp, vy: dir.y * sp, vz: dir.z * sp, owner, target: null, ticks: 0 };
  shots.push(s);
  return s;
}

/** La charge de vent éclate : tout est repoussé loin du centre ; à ses pieds, le joueur est projeté en l'air. */
export function windBurst(m, x, y, z, owner = null, direct = null) {
  events.emit('wind:burst', { x, y, z });
  const pl = m.player;
  if (pl && !pl.dead && pl.velocity) {
    const cx = pl.position.x, cy = pl.position.y + 0.9, cz = pl.position.z;
    const dx = cx - x, dy = cy - y, dz = cz - z, d = Math.hypot(dx, dy, dz);
    if (d < WIND_RADIUS) {
      const k = 1 - d / WIND_RADIUS, len = Math.hypot(dx, dz) || 1;
      pl.velocity.x += (dx / len) * 9 * k;
      pl.velocity.z += (dz / len) * 9 * k;
      pl.velocity.y = Math.max(pl.velocity.y, 6 + 8 * k);
      pl.onGround = false;
      pl.fallDistance = 0;
      if (direct === pl && owner) m.hurtPlayer(owner, 1, 'mob', dx, dz);
    }
  }
  for (const o of m.mobs) {
    if (!o.alive || o === owner || o.base.gusts) continue;
    const p = o.position, dx = p.x - x, dy = p.y + o.spec.height / 2 - y, dz = p.z - z, d = Math.hypot(dx, dy, dz);
    if (d > WIND_RADIUS + o.spec.width / 2) continue;
    const k = Math.max(0.2, 1 - d / WIND_RADIUS) * (1 - (o.base.knockbackResist ?? 0)), len = Math.hypot(dx, dz) || 1;
    o.body.velocity.x += (dx / len) * 10 * k;
    o.body.velocity.z += (dz / len) * 10 * k;
    o.body.velocity.y = Math.max(o.body.velocity.y, 7 * k);
    o.body.onGround = false;
    if (o === direct) o.hurt(1, { x: dx, z: dz }, { attacker: owner, knockback: 0 });
  }
  vibrate(m, x, y, z, 20, owner === m.player ? m.player : null);
}

function tickShots(m) {
  const pl = m.player, dt = 0.05;
  for (const s of shots) {
    s.ticks++;
    if (s.kind === 'balle') {
      // Tête chercheuse : il vire doucement vers le buste de sa cible.
      const t = s.target;
      if (t && !t.dead && t.alive !== false) {
        const dx = t.position.x - s.x, dy = t.position.y + 1 - s.y, dz = t.position.z - s.z, len = Math.hypot(dx, dy, dz) || 1;
        const k = 0.12;
        s.vx += (dx / len * BULLET_SPEED - s.vx) * k;
        s.vy += (dy / len * BULLET_SPEED - s.vy) * k;
        s.vz += (dz / len * BULLET_SPEED - s.vz) * k;
      }
      events.emit('bullet:trail', { x: s.x, y: s.y, z: s.z, t: s.ticks });
      if (s.ticks > BULLET_TICKS) { s.done = true; events.emit('bullet:pop', { x: s.x, y: s.y, z: s.z }); continue; }
    } else {
      events.emit('wind:trail', { x: s.x, y: s.y, z: s.z, vx: s.vx, vy: s.vy, vz: s.vz, t: s.ticks });
      if (s.ticks > 60) { s.done = true; windBurst(m, s.x, s.y, s.z, s.owner); continue; }
    }
    // Avance par petits pas pour ne rien traverser.
    const steps = 3;
    for (let i = 0; i < steps && !s.done; i++) {
      s.x += s.vx * dt / steps; s.y += s.vy * dt / steps; s.z += s.vz * dt / steps;
      let hit = null;
      if (pl && !pl.dead && s.owner !== pl && Math.hypot(pl.position.x - s.x, pl.position.z - s.z) < 0.6 && s.y > pl.position.y - 0.2 && s.y < pl.position.y + 2) hit = pl;
      if (!hit) {
        for (const o of m.mobs) {
          if (!o.alive || o === s.owner || (s.kind === 'balle' && o.base.shellMob) || (s.kind === 'vent' && o.base.gusts)) continue;
          const p = o.position;
          if (Math.hypot(p.x - s.x, p.z - s.z) < o.spec.width / 2 + 0.25 && s.y > p.y - 0.2 && s.y < p.y + o.spec.height + 0.2) { hit = o; break; }
        }
      }
      if (hit || solidAt(m, s.x, s.y, s.z)) {
        s.done = true;
        if (s.kind === 'vent') {
          windBurst(m, s.x - s.vx * 0.01, s.y - s.vy * 0.01, s.z - s.vz * 0.01, s.owner, hit);
        } else {
          events.emit('bullet:pop', { x: s.x, y: s.y, z: s.z });
          if (hit === pl) {
            if (m.hurtPlayer(s.owner, 4, 'mob', s.vx, s.vz) && pl.mode !== 'creatif') pl.vitals?.addEffect?.('levitation', LEVITATION_SECONDS);
          } else if (hit) {
            hit.hurt(4, { x: s.vx, z: s.vz }, { attacker: s.owner });
            hit.levitate = 160;
          }
        }
      }
    }
  }
  shots = shots.filter((s) => !s.done);
  // Créatures touchées par un projectile de clapet : elles flottent vers le haut.
  for (const o of m.mobs) {
    if (o.levitate > 0) { o.levitate--; o.body.velocity.y = Math.max(o.body.velocity.y, 1.8); }
  }
}

// Le joueur lance une charge de vent (clic droit) : sous ses pieds, elle sert de super-saut.
registerItemUse({ key: 'charge_vent' }, ({ player }) => {
  if (player.throwReady && performance.now() < player.throwReady) return true;
  player.throwReady = performance.now() + 500;
  const eye = player.eye ?? { x: player.position.x, y: player.position.y + 1.62, z: player.position.z };
  const d = player.lookDir ?? { x: 0, y: 0, z: -1 };
  shoot('vent', eye.x + d.x * 0.5, eye.y - 0.1 + d.y * 0.5, eye.z + d.z * 0.5, d, player);
  events.emit('wind:throw', { x: eye.x, y: eye.y, z: eye.z });
  events.emit('player:swing', {});
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  return true;
});

// --- Clapet : il se téléporte quand il est mal en point ---------------------------------------------------------------

events.on('clapet:hurt', (e) => {
  const m = managerRef ?? e.mob.ctx;
  if (!m || m.rng() > 0.3) return;
  const from = { x: e.mob.position.x, y: e.mob.position.y, z: e.mob.position.z };
  if (teleportAway(m, e.mob)) events.emit('clapet:teleport', { mob: e.mob, from, x: e.mob.position.x, y: e.mob.position.y, z: e.mob.position.z });
});

// --- Souche errante -----------------------------------------------------------------------------------------------------

export function crumble(s) {
  const p = s.position;
  events.emit('souche:crumble', { mob: s, x: p.x, y: p.y, z: p.z, h: s.spec.height });
  s.removed = true;
  s.alive = false;
}

/** La nuit, un cœur sylvestre fait naître une souche errante non loin, s'il n'en a pas déjà une et que le joueur rôde. */
export function heartTick(m, x, y, z, rng = Math.random) {
  if (!m || m.daylight > 0.35) return null;
  managerRef = m;
  const pl = m.player;
  if (!pl || pl.dead || pl.mode !== 'survie' || Math.hypot(pl.position.x - x, pl.position.z - z) > STUMP_RANGE) return null;
  if (m.mobs.some((s) => s.alive && s.heart && s.heart.x === x && s.heart.y === y && s.heart.z === z)) return null;
  for (let i = 0; i < 10; i++) {
    const sx = x + Math.floor((rng() - 0.5) * 12), sz = z + Math.floor((rng() - 0.5) * 12);
    const gy = findGround(m.reader, sx, y, sz, 3, 4, 10);
    if (gy === null || !canStandAt(m.reader, sx, gy, sz, 3)) continue;
    const s = m.spawnMob('souche_errante', sx + 0.5, gy, sz + 0.5);
    s.heart = { x, y, z };
    events.emit('souche:rise', { mob: s, x: sx + 0.5, y: gy, z: sz + 0.5 });
    return s;
  }
  return null;
}
registerRandomTick('coeur_sylvestre', ({ x, y, z, rng }) => heartTick(managerRef, x, y, z, rng));

events.on('souche:shrug', (e) => {
  const h = e.mob.heart;
  if (h) events.emit('souche:resin', { x: h.x + 0.5, y: h.y + 0.5, z: h.z + 0.5, tx: e.x, ty: e.y, tz: e.z });
});

function tickStumps(m) {
  for (const s of m.mobs) {
    if (!s.alive || !s.base.stump) continue;
    // Le jour, ou trop loin de son cœur, elle retourne à la terre.
    const h = s.heart, p = s.position;
    if (m.daylight > 0.6 || (h && Math.hypot(p.x - h.x, p.z - h.z) > STUMP_RANGE + 8)) crumble(s);
    else if (!s.frozen && s.age % 3 === 0 && Math.hypot(s.body.velocity.x, s.body.velocity.z) > 0.4) {
      events.emit('souche:creak', { mob: s, x: p.x, y: p.y, z: p.z });
    }
  }
}

// --- Mite d'ombre --------------------------------------------------------------------------------------------------------

events.on('mob:teleport', (e) => {
  const m = managerRef ?? e.mob?.ctx;
  if (!m || e.type !== 'rodeur' || m.rng() > MITE_CHANCE) return;
  const f = e.from;
  const mite = m.spawnMob('mite_ombre', f.x, f.y, f.z);
  mite.pop = 1;
  events.emit('mite:spawn', { mob: mite, x: f.x, y: f.y, z: f.z });
});

/** Un tick : vibrations, projectiles, souches. */
export function tickProfondeurs(m) {
  managerRef = m;
  tickCount++;
  tickVibrations(m);
  if (shots.length) tickShots(m);
  tickStumps(m);
}
ENTITY_TICKERS.push(tickProfondeurs);

/** Projectiles en vol (tests). */
export const pendingShots = () => shots;
export function clearShots() { shots = []; }
