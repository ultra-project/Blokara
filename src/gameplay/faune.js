// Créatures du lot 6a : ocelot, têtard, poisson-globe, calmars.
//  - Ocelot : très farouche ; nourri de poisson cru (morue ou saumon), il finit par faire confiance (une
//    chance sur trois à chaque poisson) et ne fuit plus jamais le joueur. Ensuite, la morue le fait se reproduire.
//  - Têtard : éclot quand deux grenouilles se reproduisent près de l'eau ; vingt minutes plus tard (moins si on
//    lui donne des boules de slime), il se métamorphose en grenouille dont la robe suit le climat du biome.
//  - Poisson-globe : se gonfle quand le joueur approche, et son contact empoisonne tant qu'il est gonflé ;
//    il se dégonfle trois secondes après que le joueur s'est éloigné.
//  - Calmars : touchés, ils lâchent un nuage d'encre ; le calmar luisant s'éteint un moment et ses taches
//    lâchent des points de lumière quand il nage.
import { MOB_INTERACTIONS, ENTITY_TICKERS } from '../entity/hooks.js';
import { climateOf } from '../entity/species.js';
import { events } from '../events.js';

export const PUFF_RANGE = 2.6;   // blocs : le poisson-globe se gonfle si le joueur approche plus près
export const PUFF_HOLD = 60;     // ticks : il reste gonflé tant après le départ du joueur
export const DIM_TICKS = 200;    // ticks : le calmar luisant reste éteint après un coup
export const TRUST_CHANCE = 1 / 3;

const FROG_OF_CLIMATE = { froid: 'gris', tempere: 'vert', chaud: 'brun' };
const FROG_COLOR = { vert: 0x5a9a3a, brun: 0x9a6a3a, gris: 0x8a948a };
/** Robe de la grenouille née d'un têtard dans ce biome. */
export const frogVariantFor = (biome) => FROG_OF_CLIMATE[climateOf(biome)] ?? 'vert';

MOB_INTERACTIONS.push(({ manager: m, mob, player, held }) => {
  const s = mob.base, p = mob.position, top = p.y + mob.spec.height + 0.2;
  if (s.trusts && !mob.trusting && s.trusts.includes(held)) {
    if (mob.baby) return false;
    m.consumeHeld(player);
    mob.panicTime = 0;
    if (m.rng() < TRUST_CHANCE) {
      mob.trusting = true;
      m.particles('heart', p.x, top, p.z, 7);
      events.emit('mob:trust', { mob, x: p.x, y: p.y, z: p.z });
    } else m.particles('smoke', p.x, top, p.z, 5, { size: 0.22 });
    return true;
  }
  if (s.metamorph && held && held === s.grows) {
    m.consumeHeld(player);
    mob.metaTicks = Math.max(1, Math.floor(mob.metaTicks * 0.9));
    m.particles('spark', p.x, top, p.z, 3, { speed: 0.5, size: 0.14 });
    return true;
  }
  return false;
});

/** Biome sous la créature (repli : tempéré si le monde n'en sait rien). */
function biomeUnder(m, p) {
  try { return m.biomeAt(Math.floor(p.x), Math.floor(p.z)); } catch { return ''; }
}

/** Le têtard devient grenouille : il disparaît, la grenouille jaillit avec un rebond. */
export function metamorphose(m, mob) {
  const p = mob.position;
  const variant = frogVariantFor(biomeUnder(m, p));
  mob.removed = true;
  const frog = m.spawnMob(mob.base.metamorph, p.x, p.y, p.z, { variant, yaw: mob.yaw });
  if (mob.name) frog.name = mob.name;
  frog.pop = 1;
  events.emit('mob:metamorph', { x: p.x, y: p.y, z: p.z, variant, color: FROG_COLOR[variant], mob: frog });
  return frog;
}

function tickPuffer(m, mob, pl) {
  const p = mob.position;
  const near = pl && !pl.dead && pl.position.distanceToSquared(p) < PUFF_RANGE * PUFF_RANGE;
  if (near) mob.puffHold = PUFF_HOLD;
  else if (mob.puffHold > 0) mob.puffHold--;
  const want = mob.puffHold > 0;
  if (want !== mob.puffed) {
    mob.puffed = want;
    mob.pop = 1;
    events.emit('mob:puff', { mob, inflate: want, x: p.x, y: p.y + mob.spec.height / 2, z: p.z, yaw: mob.yaw });
  }
  // Gonflé, il pique qui le touche : un peu de dégâts et du poison (`poisons` de l'espèce).
  if (mob.puffed && pl && !pl.dead && mob.age % 10 === 0) {
    const q = pl.position, dx = q.x - p.x, dz = q.z - p.z;
    if (Math.hypot(dx, dz) < 0.75 && q.y < p.y + 0.6 && q.y + 1.8 > p.y) m.hurtPlayer(mob, 1, 'mob', dx, dz);
  }
}

export function tickFaune(m) {
  const pl = m.player;
  for (const mob of m.mobs) {
    if (!mob.alive || mob.removed) continue;
    const s = mob.base;
    if (s.puffs) tickPuffer(m, mob, pl);
    else if (s.metamorph) { if (--mob.metaTicks <= 0) metamorphose(m, mob); }
    else if (s.glows) {
      if (mob.dimTicks > 0) mob.dimTicks--;
      else if (mob.age % 7 === 0 && mob.body.inWater) {
        const p = mob.position;
        events.emit('mob:glowmote', { x: p.x, y: p.y, z: p.z, w: mob.spec.width });
      }
    }
  }
}
ENTITY_TICKERS.push(tickFaune);

// Calmars touchés : nuage d'encre ; le calmar luisant s'éteint.
events.on('mob:hurt', (e) => {
  const mob = e.mob;
  if (!mob || (mob.type !== 'calmar' && mob.type !== 'calmar_luisant')) return;
  const glow = !!mob.base.glows;
  if (glow) mob.dimTicks = DIM_TICKS;
  events.emit('mob:ink', { x: e.x, y: e.y + mob.spec.height / 2, z: e.z, glow });
});
