// Agriculture (chantier « survie ») : composteur et arrosoir. Les pieds de citrouille et de pastèque
// sont des cultures comme les autres (simulation-hooks.js, CROPS).
//
//   Composteur : clic droit avec un déchet végétal (graines, feuilles, récoltes…) ; chaque objet a une
//   chance de faire monter le compost d'un cran. Plein (7 crans), il donne de la poudre d'os.
//   Arrosoir : se remplit dans l'eau (24 arrosages) ; clic droit sur une culture ou une terre labourée
//   pour arroser un carré de 3 × 3 : les cultures ont une chance de pousser d'un stade.
import { registerUse } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BASES, stateOf, withState } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { events } from '../events.js';
import { CROPS, growCrop } from './simulation-hooks.js';
import { registerItemUse, lookedAtLiquid } from './itemUse.js';
import { randomTick, hasRandomTick } from '../world/behaviors.js';

// --- Composteur ------------------------------------------------------------------------------

export const COMPOST_FULL = 7;
export const COMPOST_READY = 8;

/** Chance qu'un objet fasse monter le compost d'un cran (0 : pas compostable). */
export function compostChance(id) {
  if (!id) return 0;
  if (/^(pain|tarte_|gateau)/.test(id)) return 0.85;
  if (/^(citrouille|pasteque|ble|carotte|pomme_de_terre|betterave|tranche_pasteque|pomme|baies_sauvages|champignon_|botte_foin)/.test(id)) return 0.65;
  if (/^(graines_|feuilles_|pousse_|herbe_haute|fougere|algues|buisson_baies|bloc_mousse|nenuphar|canne_a_sucre|cactus|liane)/.test(id)) return 0.3;
  const it = getItem(id);
  if (it?.kind === 'block' && BLOCK_DEFS[it.block]?.pattern === 'plant') return 0.65; // fleurs
  return 0;
}

/** Ajoute un objet au composteur en (x, y, z). Rend 'full', 'added', 'missed' ou 'refused'. */
export function addCompost(world, x, y, z, id, rand = Math.random) {
  const num = world.getBlock(x, y, z);
  const level = stateOf(num).level ?? 0;
  const chance = compostChance(id);
  if (!chance || level >= COMPOST_FULL) return 'refused';
  if (rand() >= chance) return 'missed';
  const next = level + 1 >= COMPOST_FULL ? COMPOST_READY : level + 1;
  world.setBlock(x, y, z, withState(num, { level: next }));
  return next === COMPOST_READY ? 'full' : 'added';
}

if (BASES.composteur) {
  registerUse('composteur', ({ world, player, x, y, z, num }) => {
    const level = stateOf(num).level ?? 0;
    if (level >= COMPOST_READY) {
      world.setBlock(x, y, z, withState(num, { level: 0 }));
      player?.spawnDrop?.(x + 0.5, y + 1.1, z + 0.5, { id: 'poudre_os', count: 1 });
      events.emit('block:harvest', { key: 'composteur', x, y, z, count: 1 });
      return true;
    }
    const held = player?.selectedStack;
    if (!held || !compostChance(held.id)) return false;
    const r = addCompost(world, x, y, z, held.id);
    if (r === 'refused') return true;
    if (!player.creative) player.inventory.removeFrom(player.selected, 1);
    events.emit('item:use', { id: held.id, x, y, z, compost: r });
    if (r !== 'missed') player.entities?.particles?.('spark', x + 0.5, y + 1.05, z + 0.5, 3, { spread: 0.3, speed: 0.4, size: 0.12 });
    return true;
  });
}

// --- Arrosoir --------------------------------------------------------------------------------

export const CAN_CAPACITY = getItem('arrosoir')?.capacity ?? 24;
export const WATER_GROW_CHANCE = 0.4;

/** Eau restante dans un arrosoir (la pile garde l'eau utilisée dans `damage`). */
export function canWater(stack) {
  return Math.max(0, CAN_CAPACITY - (stack?.damage ?? 0));
}

/**
 * Arrose le carré 3 × 3 centré sur (x, z), sur deux hauteurs (y et y + 1) : chaque culture pousse
 * d'un stade avec 40 % de chance ; pousses et buissons reçoivent un tick de croissance. Rend le nombre
 * de plantes qui ont poussé.
 */
export function waterArea(world, x, y, z, rand = Math.random) {
  let grown = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dy = 0; dy <= 1; dy++) {
        const tx = x + dx, ty = y + dy, tz = z + dz;
        const num = world.getBlock(tx, ty, tz);
        const key = BLOCK_DEFS[num]?.key;
        if (!key) continue;
        if (CROPS[key]) {
          if (rand() < WATER_GROW_CHANCE && growCrop(world, tx, ty, tz, 1)) grown++;
        } else if ((key.startsWith('pousse_') || key === 'buisson_baies') && hasRandomTick(num) && rand() < 0.3) {
          randomTick({ world, x: tx, y: ty, z: tz, num, rng: rand });
          if (world.getBlock(tx, ty, tz) !== num) grown++;
        }
      }
    }
  }
  return grown;
}

registerItemUse({ key: 'arrosoir' }, ({ player, target }) => {
  const stack = player.selectedStack;
  // Remplir à l'eau.
  const liquid = lookedAtLiquid(player);
  if (liquid?.water && (!target || liquid && Math.hypot(liquid.x + 0.5 - (player.eye ?? player.camera.position).x, liquid.y + 0.5 - (player.eye ?? player.camera.position).y, liquid.z + 0.5 - (player.eye ?? player.camera.position).z) <= target.distance + 0.8)) {
    if (stack.damage) { delete stack.damage; player.inventory.changed(); }
    events.emit('player:splash', { x: liquid.x + 0.5, y: liquid.y + 0.9, z: liquid.z + 0.5, small: true });
    return true;
  }
  if (!target) return false;
  const key = BLOCK_DEFS[target.id]?.key;
  const onFarm = key === 'terre_labouree' || CROPS[key] || key?.startsWith('pousse_') || key === 'buisson_baies';
  if (!onFarm) return false;
  if (!player.creative && canWater(stack) <= 0) {
    player.onMessage?.('L\'arrosoir est vide : remplis-le dans l\'eau');
    return true;
  }
  const { x, y, z } = target.pos;
  const baseY = key === 'terre_labouree' ? y + 1 : y;
  const grown = waterArea(player.world, x, baseY, z);
  if (!player.creative) { stack.damage = (stack.damage ?? 0) + 1; player.inventory.changed(); }
  player.entities?.particles?.('spark', x + 0.5, baseY + 0.6, z + 0.5, 4 + grown, { spread: 1, speed: 0.6, size: 0.1 });
  events.emit('item:use', { id: 'arrosoir', x, y, z, grown });
  return true;
});

// --- Fiole : se remplit à l'eau ---------------------------------------------------------------

registerItemUse({ key: 'fiole' }, ({ player }) => {
  const liquid = lookedAtLiquid(player);
  if (!liquid?.water) return false;
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  if (player.inventory.add('fiole_eau', 1) > 0) player.spawnDrop(player.position.x, player.position.y + 1, player.position.z, { id: 'fiole_eau', count: 1 });
  events.emit('player:splash', { x: liquid.x + 0.5, y: liquid.y + 0.9, z: liquid.z + 0.5, small: true });
  return true;
});
