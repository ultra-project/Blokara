// Objets du lot 5d pour les créatures :
//  - Étiquette : clic droit sur une créature, on écrit son nom ; il flotte au-dessus d'elle et elle ne
//    disparaît plus jamais au loin.
//  - Laisse : clic droit sur un animal paisible pour l'attacher ; il suit le joueur (tiré au-delà de 4 blocs,
//    la laisse casse au-delà de 10). Clic droit sur une barrière : les animaux tenus y sont attachés ; un
//    nouveau clic droit sur la barrière les reprend en main. Clic droit sur un animal tenu : on le libère.
//  - Selle : sur un cheval, un âne, un dromadaire, un cochon ou un arpenteur adulte ; ensuite, clic droit
//    pour monter (s'accroupir pour descendre). La monture va où regarde son cavalier et saute avec lui.
import { MOB_INTERACTIONS, ENTITY_TICKERS } from '../entity/hooks.js';
import { canSaddle } from '../entity/harness.js';
import { registerUse } from '../world/behaviors.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { events } from '../events.js';

export const LEASH_SLACK = 4;   // blocs : au-delà, la laisse tire l'animal
export const LEASH_BREAK = 10;  // blocs : au-delà, elle casse
export const NAME_CHARS = 24;

const creative = (player) => !!(player?.creative || player?.mode === 'creatif');

/** Un animal se tient en laisse : paisible, ni poisson ni oiseau en vol, ni villageois. */
export const canLeash = (mob) => !mob.hostile && !mob.base.swims && !mob.base.flies && mob.category !== 'villager'
  && !mob.base.elise && !mob.dead;

/** Point d'accroche de la laisse sur l'animal (le cou, en avant du corps). */
export function collarPoint(mob) {
  const p = mob.position, w = mob.spec.width, h = mob.spec.height;
  return { x: p.x + Math.sin(mob.yaw) * w * 0.45, y: p.y + h * 0.78, z: p.z + Math.cos(mob.yaw) * w * 0.45 };
}

/** Point tenu par le joueur (la main) ou nœud sur le piquet de barrière. */
export function holderPoint(leash, player) {
  if (leash.mob) {
    const t = leash.mob, p = t.position, yaw = t.yaw ?? 0;
    return { x: p.x + Math.sin(yaw) * 0.25 - Math.cos(yaw) * 0.3, y: p.y + t.spec.height * 0.55, z: p.z + Math.cos(yaw) * 0.25 + Math.sin(yaw) * 0.3 };
  }
  if (leash.player) {
    if (!player) return null;
    const p = player.position, yaw = player.yaw ?? 0;
    return { x: p.x - Math.sin(yaw) * 0.3 - Math.cos(yaw) * 0.32, y: p.y + 1.05, z: p.z - Math.cos(yaw) * 0.3 + Math.sin(yaw) * 0.32 };
  }
  return { x: leash.x + 0.5, y: leash.y + 0.7, z: leash.z + 0.5 };
}

let manager = null;

function drop(mob, id) {
  const p = mob.position;
  manager?.spawnItem?.(p.x, p.y + 0.5, p.z, { id, count: 1 });
}

function consume(manager, player) {
  if (creative(player)) return;
  manager.consumeHeld(player);
}

// --- Clic droit sur une créature -------------------------------------------------------------------------

MOB_INTERACTIONS.push(({ manager: m, mob, player, held }) => {
  manager = m;
  const p = mob.position, h = mob.spec.height;

  // Étiquette : l'écran de saisie s'ouvre ; le nom est posé (et l'étiquette consommée) à la validation.
  if (held === 'etiquette') {
    events.emit('nametag:open', {
      mob,
      name: mob.name ?? '',
      done: (text) => {
        const name = String(text ?? '').trim().slice(0, NAME_CHARS);
        if (!name || mob.dead || name === mob.name) return;
        mob.name = name;
        mob.labelPop = 0;
        consume(m, player);
        events.emit('mob:named', { mob, name, x: p.x, y: p.y, z: p.z, h, w: mob.spec.width });
      },
    });
    return true;
  }

  // Animal tenu en laisse : on le libère (la laisse revient).
  if (mob.leash?.player) {
    mob.leash = null;
    if (!creative(player)) drop(mob, 'laisse');
    const c = collarPoint(mob);
    events.emit('leash:detach', { x: c.x, y: c.y, z: c.z });
    return true;
  }
  if (held === 'laisse' && canLeash(mob) && !mob.leash) {
    mob.leash = { player: true };
    consume(m, player);
    const c = collarPoint(mob);
    events.emit('leash:attach', { mob, x: c.x, y: c.y, z: c.z });
    return true;
  }

  if (held === 'selle' && canSaddle(mob) && !mob.saddled) {
    mob.saddled = true;
    mob.saddleDrop = 0;
    consume(m, player);
    events.emit('mob:saddle', { mob, x: p.x, y: p.y, z: p.z, h, w: mob.spec.width });
    return true;
  }

  // Monture sellée : on monte (sauf accroupi, pour pouvoir lui donner à manger).
  if (mob.saddled && !mob.baby && !player.sneaking && !player.vehicle && !mob.rider) {
    if (mob.leash) { mob.leash = null; drop(mob, 'laisse'); }
    mob.rider = player;
    player.vehicle = mob;
    mob.stopNav?.();
    events.emit('mount:ride', { mob, x: p.x, y: p.y, z: p.z, w: mob.spec.width });
    return true;
  }
  return false;
});

// --- Barrières : nœud de laisse ------------------------------------------------------------------------

registerUse('fence', ({ player, x, y, z }) => {
  const mobs = player?.entities?.mobs;
  if (!mobs) return false;
  const pp = player.position;
  const held = mobs.filter((m) => m.alive && m.leash?.player && m.position.distanceTo(pp) < LEASH_BREAK);
  if (held.length) {
    for (const m of held) m.leash = { x, y, z };
    events.emit('leash:knot', { x, y, z, count: held.length });
    return true;
  }
  // Rien en main : on reprend les animaux attachés à ce piquet.
  const tied = mobs.filter((m) => m.alive && m.leash && !m.leash.player && m.leash.x === x && m.leash.y === y && m.leash.z === z);
  if (!tied.length) return false;
  for (const m of tied) m.leash = { player: true };
  events.emit('leash:untie', { x, y, z, count: tied.length });
  return true;
});

// --- Chaque tick : la laisse tire, et casse si on va trop loin ---------------------------------------------

/** Laisse qui casse : l'animal est libre, la laisse tombe à terre. */
export function snapLeash(mob, holder) {
  const c = collarPoint(mob);
  mob.leash = null;
  drop(mob, 'laisse');
  events.emit('leash:snap', { x: c.x, y: c.y, z: c.z, hx: holder?.x ?? c.x, hy: holder?.y ?? c.y, hz: holder?.z ?? c.z });
}

export function tickLeashes(m) {
  manager = m;
  const pl = m.player;
  for (const mob of m.mobs) {
    if (!mob.leash || mob.leash.mob) continue; // longe tenue par une créature : gameplay/commerce.js
    if (!mob.alive) { mob.leash = null; continue; }
    if (mob.frozen) continue;
    if (!mob.leash.player) {
      // Le piquet a été cassé : la laisse tombe.
      const d = BLOCK_DEFS[m.world?.getBlock?.(mob.leash.x, mob.leash.y, mob.leash.z)];
      if (m.world && d?.model !== 'fence') { snapLeash(mob, holderPoint(mob.leash, pl)); continue; }
    } else if (!pl || pl.dead) { snapLeash(mob, null); continue; }
    const h = holderPoint(mob.leash, pl);
    const p = mob.position;
    const dx = h.x - p.x, dz = h.z - p.z, dy = h.y - (p.y + mob.spec.height * 0.78);
    const d = Math.hypot(dx, dy, dz);
    if (d > LEASH_BREAK) { snapLeash(mob, h); continue; }
    if (d > LEASH_SLACK) {
      const k = Math.min(1.2, (d - LEASH_SLACK) * 0.35);
      const v = mob.body.velocity, n = Math.hypot(dx, dz) || 1;
      v.x += (dx / n) * k;
      v.z += (dz / n) * k;
      if (dy > 1 && mob.body.onGround) v.y = Math.max(v.y, 6);
      mob.faceYaw = Math.atan2(dx, dz);
      mob.stopNav?.();
    }
  }
}
ENTITY_TICKERS.push(tickLeashes);

// --- Mort : la selle et la laisse tombent -------------------------------------------------------------

events.on('mob:death', ({ mob }) => {
  if (!mob) return;
  if (mob.saddled) drop(mob, 'selle');
  if (mob.leash) { mob.leash = null; drop(mob, 'laisse'); }
});
