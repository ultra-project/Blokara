// Créatures du lot 6b : morts-vivants et variantes.
//  - Sortie de terre : les chevaux morts-vivants, le dromadaire momie et le villageois zombie surgissent du sol
//    par à-coups, dans un soulèvement de terre et une brume froide (`emerge`, 1 → 0 en EMERGE_TICKS).
//  - Guérison : un villageois zombie affaibli (potion ou flèche de faiblesse) qu'on nourrit d'une pomme dorée
//    tremble dix secondes dans un tourbillon d'or et de rouge, puis redevient un villageois du même métier.
//  - Zombification : hors de la Fournaise, le groinard et le sanglier ardent pourrissent ; au bout de 15 s ils
//    deviennent groinard zombifié et sanglier zombifié.
//  - Lépismes : cachés dans la roche infestée (qui se casse vite et en libère un) ; blessé, un lépisme réveille
//    ceux des blocs infestés voisins.
import { MOB_INTERACTIONS, ENTITY_TICKERS } from '../entity/hooks.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { events } from '../events.js';

export const EMERGE_TICKS = 36;      // 1,8 s pour sortir de terre
export const CURE_TICKS = 200;       // 10 s de guérison
export const ZOMBIFY_TICKS = 300;    // 15 s hors de la Fournaise
export const SWARM_RADIUS = 5;       // blocs : portée du réveil des lépismes
export const SWARM_MAX = 4;          // lépismes réveillés au plus par coup

let current = null;                  // gestionnaire d'entités (pour les blocs infestés cassés)

/** Le bloc cache-t-il un lépisme ? */
export const isInfested = (num) => !!BLOCK_DEFS[num]?.infests;

MOB_INTERACTIONS.push(({ manager: m, mob, player, held }) => {
  if (!mob.base.curable || held !== 'pomme_doree' || mob.cureTicks > 0) return false;
  if (mob.status?.type !== 'faiblesse') return false;
  m.consumeHeld(player);
  startCure(mob);
  return true;
});

/** Commence la guérison d'un villageois zombie. */
export function startCure(mob) {
  mob.cureTicks = CURE_TICKS;
  mob.target = null;
  const p = mob.position;
  events.emit('mob:cure-start', { mob, x: p.x, y: p.y, z: p.z, h: mob.spec.height });
}

/** Remplace une créature par une autre au même endroit (même nom, même âge) ; la nouvelle jaillit. */
function transform(m, mob, type, opts = {}) {
  const p = mob.position;
  mob.removed = true;
  const next = m.spawnMob(type, p.x, p.y, p.z, { yaw: mob.yaw, baby: mob.baby, ...opts });
  if (mob.name) next.name = mob.name;
  if (mob.saddled && next.base) next.saddled = mob.saddled;
  next.pop = 1;
  return next;
}

/** Fin de la guérison : le villageois retrouve son métier. */
export function cure(m, mob) {
  const villager = transform(m, mob, mob.base.curable, { variant: mob.variant ?? 'fermier' });
  const p = villager.position;
  events.emit('mob:cured', { mob: villager, x: p.x, y: p.y, z: p.z, h: villager.spec.height });
  return villager;
}

/** Fin de la zombification : groinard → groinard zombifié, sanglier ardent → sanglier zombifié. */
export function zombify(m, mob) {
  const next = transform(m, mob, mob.base.zombifiesTo);
  const p = next.position;
  events.emit('mob:zombified', { mob: next, x: p.x, y: p.y, z: p.z, h: next.spec.height, w: next.spec.width });
  return next;
}

function freeze(mob) {
  mob.target = null;
  mob.stopNav?.();
  if (mob.move) mob.move.speed = 0;
}

function tickEmerge(mob) {
  mob.emerge = Math.max(0, mob.emerge - 1 / EMERGE_TICKS);
  freeze(mob);
  if (mob.age % 3 === 0 && mob.emerge > 0.05) {
    const p = mob.position;
    events.emit('mob:emerging', { mob, x: p.x, y: p.y, z: p.z, w: mob.spec.width, num: mob.emergeNum ?? 0, k: mob.emerge });
  }
}

function tickCure(m, mob) {
  freeze(mob);
  mob.cureTicks--;
  const t = 1 - mob.cureTicks / CURE_TICKS;
  mob.shudder = 0.25 + t * 0.75;
  const p = mob.position;
  if (mob.age % 2 === 0) events.emit('mob:curing', { mob, x: p.x, y: p.y, z: p.z, h: mob.spec.height, t, age: mob.age });
  if (mob.age % 20 === 0) events.emit('mob:cure-pulse', { mob, x: p.x, y: p.y, z: p.z, t });
  if (mob.cureTicks <= 0) cure(m, mob);
}

function tickZombify(m, mob) {
  if (m.inNether || mob.dead) { mob.zombTicks = 0; mob.shudder = 0; return; }
  mob.zombTicks++;
  const t = mob.zombTicks / ZOMBIFY_TICKS;
  mob.shudder = Math.max(0, (t - 0.5) * 2);
  const p = mob.position;
  if (mob.zombTicks > ZOMBIFY_TICKS * 0.3 && mob.age % 3 === 0) {
    events.emit('mob:zombifying', { mob, x: p.x, y: p.y, z: p.z, h: mob.spec.height, w: mob.spec.width, t });
  }
  if (mob.zombTicks >= ZOMBIFY_TICKS) zombify(m, mob);
}

/** Un tick : sortie de terre, guérison, zombification, délai de réveil des lépismes. */
export function tickMortsVivants(m) {
  current = m;
  for (const mob of m.mobs) {
    if (!mob.alive || mob.removed) continue;
    if (mob.emerge > 0) tickEmerge(mob);
    if (mob.cureTicks > 0) tickCure(m, mob);
    else if (mob.base.zombifiesTo) tickZombify(m, mob);
    if (mob.swarmCooldown > 0) mob.swarmCooldown--;
  }
}
ENTITY_TICKERS.push(tickMortsVivants);

/** Un lépisme sort d'un bloc infesté (x, y, z) qui vient de disparaître. */
export function releaseLepisme(m, x, y, z, num) {
  const mob = m.spawnMob('lepisme', x + 0.5, y, z + 0.5);
  mob.pop = 1;
  events.emit('lepisme:out', { mob, x, y, z, num });
  return mob;
}

/** Réveil : les blocs infestés proches de (x, y, z) se brisent et libèrent leurs lépismes. */
export function wakeSwarm(m, x, y, z, radius = SWARM_RADIUS, max = SWARM_MAX) {
  const world = m.world;
  if (!world?.getBlock) return 0;
  const found = [];
  const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const num = world.getBlock(bx + dx, by + dy, bz + dz);
        if (isInfested(num)) found.push({ x: bx + dx, y: by + dy, z: bz + dz, num, d: dx * dx + dy * dy + dz * dz });
      }
    }
  }
  found.sort((a, b) => a.d - b.d);
  let n = 0;
  for (const b of found.slice(0, max)) {
    if (!world.setBlock(b.x, b.y, b.z, BLOCK.AIR)) continue;
    events.emit('block:break', { x: b.x, y: b.y, z: b.z, num: b.num, by: 'mob' });
    releaseLepisme(m, b.x, b.y, b.z, b.num);
    n++;
  }
  return n;
}

events.on('mob:hurt', (e) => {
  const mob = e.mob;
  if (!mob?.base?.swarms || !mob.alive || mob.swarmCooldown > 0 || !mob.ctx) return;
  mob.swarmCooldown = 20;
  const p = mob.position;
  if (wakeSwarm(mob.ctx, p.x, p.y, p.z) > 0) events.emit('lepisme:swarm', { x: p.x, y: p.y, z: p.z });
});

events.on('block:break', (e) => {
  if (e.by !== 'player' || !isInfested(e.num) || !current) return;
  releaseLepisme(current, e.x, e.y, e.z, e.num);
});
