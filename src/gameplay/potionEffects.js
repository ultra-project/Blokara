// Effets des potions du lot 10 sur les créatures (le joueur les subit dans src/player/Vitals.js) :
//  - Bourrasque : à sa mort, la créature lâche un coup de vent qui repousse tout ce qui l'entoure.
//  - Toile : à sa mort, des toiles se tissent dans l'air autour d'elle.
//  - Gelée : à sa mort, deux petits slimes s'en échappent.
//  - Vermine : chaque coup reçu a une chance de faire sortir des lépismes de son corps.
// Le présage funeste (fioles funestes) se consomme dans src/gameplay/epreuves.js.
import { ENTITY_TICKERS } from '../entity/hooks.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';

export const GUST = { radius: 3.2, power: 11, lift: 7 };
export const WEBS = { count: [2, 4], radius: 1 };
export const OOZE = { slimes: 2, size: 2 };
export const VERMIN = { chance: 0.25, count: [1, 2] };

const DONE = new WeakSet();   // créatures dont l'effet de mort a déjà joué
const PENDING = new Map();    // créature → lépismes à faire sortir au prochain tick

/** Un coup de vent en (x, y, z) : repousse les créatures et le joueur proches (lancé en l'air). */
export function gust(m, x, y, z, source = null) {
  const push = (pos, vel, body) => {
    const dx = pos.x - x, dz = pos.z - z, d = Math.hypot(dx, dz, pos.y - y);
    if (d > GUST.radius) return false;
    const k = 1 - d / GUST.radius * 0.6, len = Math.hypot(dx, dz) || 1;
    vel.x = (dx / len) * GUST.power * k;
    vel.z = (dz / len) * GUST.power * k;
    vel.y = Math.max(vel.y, GUST.lift * k);
    if (body) body.onGround = false;
    return true;
  };
  for (const mob of m.mobs ?? []) if (mob !== source && mob.alive && !mob.removed) push(mob.position, mob.body.velocity, mob.body);
  const pl = m.player;
  if (pl && !pl.dead && pl.velocity && push(pl.position, pl.velocity, null)) { pl.onGround = false; pl.fallDistance = 0; }
  events.emit('potion:gust', { x, y, z, radius: GUST.radius });
}

/** Toiles tissées autour de (x, y, z), dans l'air libre seulement. Rend les cases posées. */
export function weave(world, x, y, z, rng = Math.random) {
  const web = BLOCK.TOILE;
  if (web === undefined || typeof world?.setBlock !== 'function') return [];
  const [a, b] = WEBS.count, n = a + Math.floor(rng() * (b - a + 1));
  const cells = [];
  const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
  const spots = [];
  for (let dy = 0; dy <= 1; dy++) for (let dx = -WEBS.radius; dx <= WEBS.radius; dx++) for (let dz = -WEBS.radius; dz <= WEBS.radius; dz++) spots.push([bx + dx, by + dy, bz + dz]);
  spots.sort((p, q) => (Math.abs(p[0] - bx) + Math.abs(p[2] - bz) + p[1] - by) - (Math.abs(q[0] - bx) + Math.abs(q[2] - bz) + q[1] - by) + (rng() - 0.5) * 2);
  for (const [cx, cy, cz] of spots) {
    if (cells.length >= n) break;
    if (world.getBlock(cx, cy, cz) !== 0) continue;
    if (world.setBlock(cx, cy, cz, web) !== false) cells.push([cx, cy, cz]);
  }
  if (cells.length) events.emit('potion:webs', { x, y, z, cells });
  return cells;
}

/** Gelée : de petits slimes s'échappent du corps. */
export function ooze(m, mob) {
  const p = mob.position, out = [];
  for (let i = 0; i < OOZE.slimes; i++) {
    const a = (i / OOZE.slimes) * Math.PI * 2 + m.rng();
    const s = m.spawnMob('slime', p.x + Math.cos(a) * 0.4, p.y + 0.2, p.z + Math.sin(a) * 0.4, { size: OOZE.size });
    if (!s) continue;
    s.body.velocity.set(Math.cos(a) * 3, 5, Math.sin(a) * 3);
    out.push(s);
  }
  events.emit('potion:ooze', { x: p.x, y: p.y + mob.spec.height * 0.5, z: p.z });
  return out;
}

/** Effet de mort d'une créature sous potion (une seule fois). */
export function deathEffect(m, mob) {
  if (DONE.has(mob)) return null;
  DONE.add(mob);
  const t = mob.status?.type, p = mob.position, h = mob.spec?.height ?? 1;
  if (t === 'bourrasque') gust(m, p.x, p.y + h * 0.5, p.z, mob);
  else if (t === 'toile') weave(m.world, p.x, p.y, p.z, m.rng);
  else if (t === 'gelee') ooze(m, mob);
  else return null;
  return t;
}

function tickPotionEffects(m) {
  for (const mob of m.mobs) if (mob.dead && mob.status && !DONE.has(mob)) deathEffect(m, mob);
  for (const [mob, n] of PENDING) {
    PENDING.delete(mob);
    const p = mob.position;
    for (let i = 0; i < n; i++) {
      const a = m.rng() * Math.PI * 2;
      const l = m.spawnMob('lepisme', p.x + Math.cos(a) * 0.3, p.y + (mob.spec?.height ?? 1) * 0.5, p.z + Math.sin(a) * 0.3);
      l?.body.velocity.set(Math.cos(a) * 2.5, 3.5, Math.sin(a) * 2.5);
    }
    events.emit('potion:vermin', { x: p.x, y: p.y + (mob.spec?.height ?? 1) * 0.5, z: p.z, n });
  }
}
ENTITY_TICKERS.push(tickPotionEffects);

// Vermine : un coup reçu peut faire sortir des lépismes (pas d'un lépisme lui-même).
events.on('mob:hurt', (e) => {
  const mob = e.mob;
  if (mob?.status?.type !== 'vermine' || mob.type === 'lepisme') return;
  if (Math.random() >= VERMIN.chance) return;
  const [a, b] = VERMIN.count;
  PENDING.set(mob, (PENDING.get(mob) ?? 0) + a + Math.floor(Math.random() * (b - a + 1)));
});
