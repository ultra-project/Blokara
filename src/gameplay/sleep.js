// Lit (chantier « survie ») : se coucher, passer la nuit, réapparaître près de son lit.
//
// Clic droit sur un lit la nuit (simulation-hooks.js, useBed) : le joueur s'allonge sur le lit,
// l'écran s'assombrit en 2,5 s, puis c'est le matin. On se relève à côté du lit, reposé (quelques
// secondes de régénération). Maj pour se relever avant. Un monstre qui approche réveille le joueur.
// À la mort, on réapparaît à côté du dernier lit utilisé ; s'il a disparu ou s'il est bloqué, au
// point de départ du monde.
import { BLOCK_DEFS, isSolid, stateOf } from '../world/blocks.js';
import { events } from '../events.js';
import { dayTicks, canSleepAt, nextMorning, MONSTER_RANGE } from './simulation-hooks.js';

export const FALL_ASLEEP = 2.5;   // s avant le matin
export const WAKE_FADE = 1.2;     // s de retour à la lumière
export const RESTED_SECONDS = 8;  // régénération au réveil
const LYING_EYE = 0.3;
const FACING = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

function isBed(world, x, y, z) {
  const d = BLOCK_DEFS[world.getBlock(x, y, z)];
  return d?.model === 'bed' || !!d?.respawnPoint; // lits et ancre de retour
}

/** Une case où un joueur tient debout : deux cases libres sur un sol solide. */
function standable(world, x, y, z) {
  const free = (yy) => {
    const d = BLOCK_DEFS[world.getBlock(x, yy, z)];
    return !d || (!d.solid && !d.liquid) || d.model === 'bed';
  };
  return free(y) && free(y + 1) && isSolid(world.getBlock(x, y - 1, z));
}

/**
 * Où réapparaître près du lit `bed` ({ x, y, z }) : { x, y, z } (pieds), ou null si le lit a disparu
 * ou qu'aucune case autour n'est libre. Si le chunk n'est pas chargé, on fait confiance au lit.
 */
export function bedRespawnSpot(world, bed) {
  if (!bed) return null;
  if (world.isChunkReadyAt && !world.isChunkReadyAt(bed.x, bed.z)) return { x: bed.x + 0.5, y: bed.y + 0.6, z: bed.z + 0.5 };
  if (!isBed(world, bed.x, bed.y, bed.z)) return null;
  for (let r = 1; r <= 2; r++) {
    for (let dy = 0; dy <= 1; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const x = bed.x + dx, y = bed.y + dy, z = bed.z + dz;
          if (isBed(world, x, y, z)) continue;
          if (standable(world, x, y, z)) return { x: x + 0.5, y, z: z + 0.5 };
        }
      }
    }
  }
  // Rien autour : sur le lit lui-même, si la tête passe.
  const above = BLOCK_DEFS[world.getBlock(bed.x, bed.y + 1, bed.z)];
  return above?.solid ? null : { x: bed.x + 0.5, y: bed.y + 0.6, z: bed.z + 0.5 };
}

/**
 * Contrôleur du sommeil. `ctx` : { cycle, entities, onMessage(texte) }.
 * `fade` (0..1) donne l'assombrissement de l'écran ; `onFade(fade)` est appelé à chaque image.
 */
export class SleepController {
  constructor(ctx = {}) {
    this.ctx = ctx;
    this.fade = 0;
    this.waking = 0;
    this.player = null;
  }

  get active() {
    return !!this.player?.sleeping;
  }

  start({ player, x, y, z, num }) {
    if (player.sleeping || player.dead) return;
    const st = stateOf(num ?? player.world.getBlock(x, y, z));
    // Le joueur s'allonge sur le lit, la tête vers le chevet.
    const dir = FACING[st.facing] ?? [0, 1];
    const head = st.part === 'head' ? { x, z } : { x: x + dir[0], z: z + dir[1] };
    player.sleeping = {
      time: 0, bed: { x, y, z },
      from: { x: player.position.x, y: player.position.y, z: player.position.z, eye: player.eyeHeight },
    };
    player.eating = 0;
    player.mouse.left = player.mouse.right = false;
    player.position.set(head.x + 0.5 - dir[0] * 0.3, y + 0.5625, head.z + 0.5 - dir[1] * 0.3);
    player.velocity.set(0, 0, 0);
    player.eyeHeight = LYING_EYE;
    player.yaw = Math.atan2(dir[0], dir[1]); // regarde vers le pied du lit
    player.pitch = 0.35;
    this.player = player;
    this.waking = 0;
    this.say('Bonne nuit… (accroupis-toi pour te relever)');
    events.emit('player:bed', { x, y, z });
  }

  /** Se relever : à côté du lit, ou à l'endroit d'où l'on s'est couché. */
  wake(reason = 'manual') {
    const p = this.player;
    if (!p?.sleeping) return;
    const s = p.sleeping;
    p.sleeping = null;
    p.eyeHeight = s.from.eye;
    const spot = bedRespawnSpot(p.world, s.bed) ?? s.from;
    p.position.set(spot.x, spot.y + 0.01, spot.z);
    p.velocity.set(0, 0, 0);
    p.fallDistance = 0;
    p.pitch = 0;
    this.waking = reason === 'morning' ? WAKE_FADE : 0.3;
    if (reason === 'monsters') this.say('Un monstre t\'a réveillé !');
  }

  update(dt) {
    dt = Math.min(dt, 0.1); // à bas FPS, le fondu reste visible
    const p = this.player;
    if (p?.sleeping) {
      const s = p.sleeping;
      s.time += dt;
      this.fade = Math.min(1, s.time / FALL_ASLEEP);
      const cycle = this.ctx.cycle;
      if (p.dead) { p.sleeping = null; this.fade = 0; return; }
      if ((p.isAction ? p.isAction('sneak') : p.isPressed?.('ShiftLeft', 'ShiftRight')) && s.time > 0.3) { this.wake('manual'); return; }
      if (this.monsterNear(p)) { this.wake('monsters'); return; }
      if (s.time >= FALL_ASLEEP) {
        if (cycle && canSleepAt(dayTicks(cycle))) {
          cycle.time = nextMorning(cycle.time);
          p.vitals.addEffect?.('regeneration', RESTED_SECONDS);
          events.emit('player:sleep', { ...s.bed });
          this.say('Bonjour ! Tu as dormi jusqu\'au matin et tu te sens reposé.');
        }
        this.wake('morning');
      }
      return;
    }
    if (this.waking > 0) {
      this.waking = Math.max(0, this.waking - dt);
      this.fade = Math.min(this.fade, this.waking / WAKE_FADE);
    } else this.fade = 0;
  }

  monsterNear(p) {
    for (const m of this.ctx.entities?.mobs ?? []) {
      if (!m.hostile || m.dead || m.removed) continue;
      const q = m.position;
      if (Math.hypot(q.x - p.position.x, q.y - p.position.y, q.z - p.position.z) < MONSTER_RANGE * 0.6) return true;
    }
    return false;
  }

  say(text) {
    this.ctx.onMessage?.(text);
  }
}
