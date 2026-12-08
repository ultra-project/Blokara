// Comportements propres aux créatures inventées, appelés à chaque tick après la physique :
//   - rôdeur d'ombre (teleports) : se téléporte quand il est blessé ou tombe à l'eau ; il déplace parfois un
//     bloc naturel (terre, herbe, sable, gravier, argile) qu'il repose un peu plus loin ;
//   - fouisseur (digs) : déterre de temps en temps une graine.
import { BLOCK, BLOCK_BY_KEY } from '../world/blocks.js';
import { SOLID } from './blockReader.js';
import { canStandAt } from './spawning.js';
import { findGround } from './ai.js';
import { events } from '../events.js';

const MOVABLE_KEYS = ['terre', 'bloc_herbe', 'sable', 'sable_rouge', 'gravier', 'argile', 'podzol'];
const MOVABLE = new Set(MOVABLE_KEYS.map((k) => BLOCK_BY_KEY[k]).filter((n) => n !== undefined));
export const SEEDS = ['graines_ble', 'graines_citrouille', 'graines_pasteque', 'graines_betterave'];
export const DIG_CHANCE = 1 / 900;     // par tick : une graine toutes les 45 s en moyenne
export const MOVE_CHANCE = 1 / 1200;   // par tick : le rôdeur s'intéresse à un bloc
const TELEPORT_RANGE = 12;

/** Le rôdeur peut-il prendre ce bloc ? (bloc naturel, rien au-dessus) */
export function isMovable(id) {
  return MOVABLE.has(id);
}

/**
 * Téléporte `mob` sur un sol libre à moins de 12 blocs (16 essais). Retourne true s'il a bougé.
 */
export function teleportAway(manager, mob) {
  const r = manager.reader, rng = manager.rng, p = mob.position;
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(p.x + (rng() - 0.5) * 2 * TELEPORT_RANGE);
    const z = Math.floor(p.z + (rng() - 0.5) * 2 * TELEPORT_RANGE);
    if ((x - p.x) ** 2 + (z - p.z) ** 2 < 16) continue; // au moins 4 blocs plus loin
    const y = findGround(r, x, Math.floor(p.y), z, Math.ceil(mob.spec.height), 6, 8);
    if (y === null || !canStandAt(r, x, y, z, mob.spec.height)) continue;
    const from = { x: p.x, y: p.y, z: p.z };
    mob.teleport(x + 0.5, y, z + 0.5);
    mob.stopNav?.();
    events.emit('mob:teleport', { mob, type: mob.type, from, x: x + 0.5, y, z: z + 0.5 });
    return true;
  }
  return false;
}

/** Rôdeur : prend ou repose un bloc naturel devant lui. */
function moveBlock(manager, mob) {
  const world = manager.world, r = manager.reader, p = mob.position;
  if (typeof world?.setBlock !== 'function' || mob.target) return;
  const fx = Math.floor(p.x + Math.sin(mob.yaw) * 1.2), fz = Math.floor(p.z + Math.cos(mob.yaw) * 1.2);
  const fy = Math.floor(p.y);
  if (!r.ready(fx, fz)) return;
  if (mob.heldBlock === undefined || mob.heldBlock === null) {
    // Le bloc du sol juste devant lui (y - 1), dégagé au-dessus.
    const id = r.get(fx, fy - 1, fz);
    if (!isMovable(id) || r.get(fx, fy, fz) !== 0) return;
    if (world.setBlock(fx, fy - 1, fz, BLOCK.AIR)) {
      mob.heldBlock = id;
      mob.heldTicks = 0;
      events.emit('block:break', { x: fx, y: fy - 1, z: fz, num: id, by: 'mob' });
    }
    return;
  }
  // Il repose son bloc dans une case d'air posée sur un sol solide.
  if (r.get(fx, fy, fz) !== 0 || !SOLID[r.get(fx, fy - 1, fz)]) return;
  if (Math.abs(fx + 0.5 - p.x) < 0.8 && Math.abs(fz + 0.5 - p.z) < 0.8) return;
  if (world.setBlock(fx, fy, fz, mob.heldBlock)) {
    events.emit('block:place', { x: fx, y: fy, z: fz, num: mob.heldBlock, by: 'mob' });
    mob.heldBlock = null;
  }
}

/** Un tick de comportement propre (voir l'en-tête). */
export function specialTick(manager, mob) {
  const s = mob.base, rng = manager.rng;
  if (s.teleports) {
    // L'eau le chasse aussitôt.
    if (mob.body.inWater && mob.age % 10 === 0) teleportAway(manager, mob);
    if (s.movesBlocks) {
      if (mob.heldBlock == null) { if (rng() < MOVE_CHANCE) moveBlock(manager, mob); }
      else if (++mob.heldTicks > 200 && mob.age % 20 === 0) moveBlock(manager, mob);
    }
  }
  if (s.digs && !mob.baby && mob.body.onGround && rng() < DIG_CHANCE) {
    const p = mob.position;
    const seed = SEEDS[Math.floor(rng() * SEEDS.length)];
    mob.graze = 1; // il plonge le museau dans la terre
    manager.spawnItem(p.x + Math.sin(mob.yaw) * 0.9, p.y + 0.3, p.z + Math.cos(mob.yaw) * 0.9, { id: seed, count: 1 });
    events.emit('mob:dig', { mob, type: mob.type, item: seed, x: p.x, y: p.y, z: p.z });
  }
}
