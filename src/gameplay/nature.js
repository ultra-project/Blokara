// Nature : buissons de baies sauvages (pousse, cueillette, poudre d'os).
//
// Le buisson passe de l'âge 0 (jeune pousse) à 3 (couvert de baies rouges). Clic droit sur un buisson d'âge
// 2 ou 3 : on cueille les baies (1 à 2, ou 2 à 3 s'il est bien mûr) et il redescend à l'âge 1. On le plante
// en posant des baies sauvages sur de l'herbe ou de la terre.
import { registerRandomTick, registerUse } from '../world/behaviors.js';
import { stateOf, withState } from '../world/blocks.js';
import { events } from '../events.js';

const BUSH = 'buisson_baies';
const MAX_AGE = 3;
const GROWTH_CHANCE = 1 / 5;
const MIN_LIGHT = 9;

function lightAt(world, x, y, z) {
  const sky = world.getSkyLight ? world.getSkyLight(x, y, z) : 15;
  const block = world.getBlockLight ? world.getBlockLight(x, y, z) : 0;
  return Math.max(sky ?? 15, block ?? 0);
}

/** Nombre de baies cueillies sur un buisson d'âge `age` (0 si rien à cueillir). */
export function berryHarvest(age, rand = Math.random) {
  if (age >= MAX_AGE) return 2 + Math.floor(rand() * 2);
  if (age === MAX_AGE - 1) return 1 + Math.floor(rand() * 2);
  return 0;
}

registerRandomTick(BUSH, ({ world, x, y, z, num, rng }) => {
  const age = stateOf(num).age ?? 0;
  if (age >= MAX_AGE) return;
  if (lightAt(world, x, y + 1, z) < MIN_LIGHT) return;
  if ((rng ?? Math.random)() < GROWTH_CHANCE) world.setBlock(x, y, z, withState(num, { age: age + 1 }));
});

registerUse(BUSH, ({ world, player, x, y, z, num }) => {
  const age = stateOf(num).age ?? 0;
  // Poudre d'os : un âge de plus (les baies restent à cueillir à la main).
  if (player?.heldItem?.key === 'poudre_os') {
    if (age >= MAX_AGE) return false;
    world.setBlock(x, y, z, withState(num, { age: age + 1 }));
    if (!player.creative) player.inventory?.removeFrom?.(player.selected, 1);
    events.emit('item:use', { id: 'poudre_os', x, y, z });
    return true;
  }
  const count = berryHarvest(age);
  if (!count) return false;
  world.setBlock(x, y, z, withState(num, { age: 1 }));
  player?.spawnDrop?.(x + 0.5, y + 0.6, z + 0.5, { id: 'baies_sauvages', count });
  events.emit('block:harvest', { key: BUSH, x, y, z, count });
  return true;
});
