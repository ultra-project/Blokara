// Créatures du lot 6c : pillards, esprits et monstres marins.
//  - Crocs du conjureur : chaque point de la ligne (ou du double cercle) voit surgir une mâchoire d'os qui
//    se referme six ticks plus tard ; elle mord qui se trouve dessus (sauf les pillards).
//  - Tourmentins : trois esprits invoqués autour du conjureur ; au bout de 30 à 60 s ils s'épuisent.
//  - Saccageur : il rugit de temps en temps quand sa cible est proche (onde qui repousse et blesse), et
//    piétine feuillages, plantes et cultures sur son passage.
//  - Grand veilleur : toutes les minutes, il maudit le joueur proche (fatigue : on mine bien plus lentement).
//  - Nautiles : leur cavalier respire sous l'eau.
import { ENTITY_TICKERS } from '../entity/hooks.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { events } from '../events.js';

export const FANG_SNAP = 6;          // ticks entre l'apparition de la mâchoire et sa morsure
export const FANG_DAMAGE = 6;
export const MAX_VEXES = 8;          // tourmentins vivants au plus par conjureur
export const ROAR_TICKS = 30;        // durée d'un rugissement (l'onde part à mi-course)
export const ROAR_COOLDOWN = 220;
export const ROAR_RANGE = 6;
export const CURSE_INTERVAL = 1200;  // ticks entre deux malédictions du grand veilleur
export const CURSE_RANGE = 50;
export const CURSE_SECONDS = 300;

/** Pillards : ils ne se blessent pas entre eux. */
export const ILLAGERS = new Set(['pourfendeur', 'conjureur', 'tourmentin', 'saccageur', 'brigand']);

let fangs = [];                      // { x, y, z, delay, snap, caster, yaw }
let managerRef = null;

/** Hauteur du sol sous (x, z) près de `y` (pieds), ou null. */
function groundY(m, x, y, z) {
  const r = m.reader ?? m.ctx?.reader;
  const get = (bx, by, bz) => (r?.get ? r.get(bx, by, bz) : m.world.getBlock(bx, by, bz));
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let yy = Math.floor(y) + 2; yy >= Math.floor(y) - 3; yy--) {
    if (BLOCK_DEFS[get(bx, yy - 1, bz)]?.solid && !BLOCK_DEFS[get(bx, yy, bz)]?.solid) return yy;
  }
  return null;
}

events.on('conjure:fangs', (e) => {
  const m = e.caster?.ctx ?? managerRef;
  if (!m) return;
  for (const pt of e.points) {
    const y = groundY(m, pt.x, e.y, pt.z);
    if (y === null) continue;
    fangs.push({ x: pt.x, y, z: pt.z, delay: pt.delay, snap: -1, caster: e.caster, yaw: e.yaw ?? 0 });
  }
});

events.on('conjure:summon', (e) => {
  const caster = e.caster, m = caster?.ctx;
  if (!m) return;
  const alive = m.mobs.filter((v) => v.alive && v.owner === caster).length;
  for (let i = 0; i < Math.min(3, MAX_VEXES - alive); i++) {
    const a = (i / 3) * Math.PI * 2 + caster.yaw;
    const x = e.x + Math.cos(a) * 1.2, y = e.y + 1.2, z = e.z + Math.sin(a) * 1.2;
    const vex = m.spawnMob('tourmentin', x, y, z, { yaw: caster.yaw });
    vex.owner = caster;
    vex.target = caster.target ?? null;
    vex.pop = 1;
    events.emit('vex:summoned', { mob: vex, x, y, z });
  }
});

function tickFangs(m) {
  const pl = m.player;
  for (const f of fangs) {
    if (f.delay > 0) { f.delay--; continue; }
    if (f.snap < 0) {
      f.snap = FANG_SNAP;
      events.emit('fang:rise', { x: f.x, y: f.y, z: f.z, yaw: f.yaw });
      continue;
    }
    if (--f.snap > 0) continue;
    f.done = true;
    events.emit('fang:snap', { x: f.x, y: f.y, z: f.z, yaw: f.yaw });
    if (pl && !pl.dead && Math.hypot(pl.position.x - f.x, pl.position.z - f.z) < 0.8 && Math.abs(pl.position.y - f.y) < 1.5) {
      m.hurtPlayer(f.caster, FANG_DAMAGE, 'magic', pl.position.x - f.x, pl.position.z - f.z);
    }
    for (const mob of m.mobs) {
      if (!mob.alive || ILLAGERS.has(mob.type)) continue;
      const q = mob.position;
      if (Math.hypot(q.x - f.x, q.z - f.z) < 0.6 + mob.spec.width / 2 && Math.abs(q.y - f.y) < 1.5) mob.hurt(FANG_DAMAGE, null, { attacker: f.caster });
    }
  }
  fangs = fangs.filter((f) => !f.done);
}

/** Onde du rugissement : elle repousse et blesse le joueur et les créatures autour (pas les pillards). */
export function roarBlast(m, mob) {
  const p = mob.position, pl = m.player;
  events.emit('mob:roar', { mob, x: p.x, y: p.y, z: p.z, h: mob.spec.height, range: ROAR_RANGE });
  if (pl && !pl.dead && pl.position.distanceTo(p) < ROAR_RANGE) {
    const dx = pl.position.x - p.x, dz = pl.position.z - p.z, len = Math.hypot(dx, dz) || 1;
    if (m.hurtPlayer(mob, 6, 'mob', dx, dz) && pl.velocity) {
      pl.velocity.x += dx / len * 10; pl.velocity.z += dz / len * 10;
      pl.velocity.y = Math.max(pl.velocity.y, 7);
      pl.onGround = false;
    }
  }
  for (const o of m.mobs) {
    if (o === mob || !o.alive || ILLAGERS.has(o.type) || o.position.distanceTo(p) > ROAR_RANGE) continue;
    o.hurt(4, { x: o.position.x - p.x, z: o.position.z - p.z }, { attacker: mob, knockback: 1.6 });
  }
}

function tickRoar(m, mob) {
  if (mob.roarCooldown > 0) mob.roarCooldown--;
  if (mob.roarTicks > 0) {
    mob.roarTicks--;
    mob.stopNav?.();
    if (mob.move) mob.move.speed = 0;
    if (mob.roarTicks === Math.floor(ROAR_TICKS / 2)) roarBlast(m, mob);
    return;
  }
  const t = mob.target;
  if (t && mob.roarCooldown <= 0 && t.position.distanceTo(mob.position) < ROAR_RANGE - 1 && m.rng() < 0.03) {
    mob.roarTicks = ROAR_TICKS;
    mob.roarCooldown = ROAR_COOLDOWN;
    const p = mob.position;
    events.emit('mob:roar-start', { mob, x: p.x, y: p.y, z: p.z });
  }
}

/** Le saccageur piétine ce qui est tendre devant lui : feuillages, plantes, cultures. */
export function trample(m, mob) {
  const world = m.world, p = mob.position;
  if (!world?.getBlock) return 0;
  const fx = Math.sin(mob.yaw), fz = Math.cos(mob.yaw);
  let n = 0;
  for (let s = -1; s <= 1; s++) {
    for (let up = 0; up <= 2; up++) {
      const x = Math.floor(p.x + fx * 1.4 - fz * s), y = Math.floor(p.y + up), z = Math.floor(p.z + fz * 1.4 + fx * s);
      const num = world.getBlock(x, y, z), d = BLOCK_DEFS[num];
      if (!d || !(d.pattern === 'leaves' || d.model === 'cross' || d.model === 'crop')) continue;
      if (!world.setBlock(x, y, z, BLOCK.AIR)) continue;
      events.emit('block:break', { x, y, z, num, by: 'mob' });
      n++;
    }
  }
  return n;
}

function tickCurse(m, mob) {
  mob.curseTicks = (mob.curseTicks ?? Math.floor(CURSE_INTERVAL / 2)) - 1;
  if (mob.curseTicks > 0) return;
  mob.curseTicks = CURSE_INTERVAL;
  const pl = m.player;
  if (!pl || pl.dead || pl.mode !== 'survie' || pl.position.distanceTo(mob.position) > CURSE_RANGE) return;
  pl.vitals?.addEffect?.('fatigue', CURSE_SECONDS);
  const p = pl.position;
  events.emit('veilleur:curse', { mob, x: p.x, y: p.y, z: p.z });
}

function tickLifespan(mob) {
  const [a, b] = mob.base.lifespan;
  mob.lifeLeft ??= a + Math.floor(Math.random() * (b - a));
  if (--mob.lifeLeft > 0) return;
  if (mob.lifeLeft === 0) { const p = mob.position; events.emit('vex:fade', { mob, x: p.x, y: p.y, z: p.z }); }
  if (mob.age % 20 === 0) mob.damage(1);                      // il s'épuise
}

/** Un tick : crocs, tourmentins, rugissements, piétinement, malédiction, monture qui donne de l'air. */
export function tickIllageois(m) {
  managerRef = m;
  if (fangs.length) tickFangs(m);
  for (const mob of m.mobs) {
    if (!mob.alive || mob.removed) continue;
    const s = mob.base;
    if (s.roars) tickRoar(m, mob);
    const p = mob.position;
    // Effets continus : spirales de l'incantation, traînée du tourmentin qui fonce, souffle du rugissement.
    if (mob.castTicks > 0 && mob.age % 2 === 0) {
      events.emit('mob:casting', { mob, x: p.x, y: p.y, z: p.z, h: mob.spec.height, yaw: mob.yaw, spell: mob.castSpell, t: mob.castTicks });
    }
    if (s.vex && mob.chargeTicks > 0 && mob.age % 2 === 0) events.emit('vex:trail', { mob, x: p.x, y: p.y + mob.spec.height / 2, z: p.z });
    if (s.roars && mob.roarTicks > ROAR_TICKS / 2 && mob.age % 2 === 0) {
      events.emit('mob:roaring', { mob, x: p.x + Math.sin(mob.yaw) * 1.3, y: p.y + mob.spec.height * 0.62, z: p.z + Math.cos(mob.yaw) * 1.3, yaw: mob.yaw });
    }
    if (s.tramples && mob.age % 5 === 0 && Math.hypot(mob.body.velocity.x, mob.body.velocity.z) > 0.5) trample(m, mob);
    if (s.curses) tickCurse(m, mob);
    if (s.lifespan) tickLifespan(mob);
    if (s.givesAir && mob.rider && mob.age % 20 === 0) mob.rider.vitals?.addEffect?.('respiration', 3);
  }
}
ENTITY_TICKERS.push(tickIllageois);

/** Crocs en attente (tests). */
export const pendingFangs = () => fangs;
export function clearFangs() { fangs = []; }
