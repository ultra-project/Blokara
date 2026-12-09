// Comportements des blocs de la Fournaise : pousse de la verrue ardente, récolte de la verrue mûre,
// feu (allumage au briquet, extinction hors de la roche ardente), briquet sur l'obsidienne (portail,
// sinon du feu). Les conditions de support (verrue sur sable des âmes, champignons sur champylium,
// feu sur bloc plein) sont dans canSurvive (blocks-behaviors.js).
import { registerRandomTick, registerBreak, registerUse } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, stateOf, withState } from '../world/blocks.js';
import { canSurvive, settleAround } from './blocks-behaviors.js';
import { lightByPlayer, PORTAL_TYPES } from './portal.js';
import { events } from '../events.js';

const WART = 'culture_verrue_ardente';
const WART_MAX = 3;
/** Chance de pousser d'un stade à chaque tick aléatoire (sans condition de lumière). */
export const WART_GROWTH_CHANCE = 0.1;

registerRandomTick(WART, ({ world, x, y, z, num, rng }) => {
  const age = stateOf(num).age;
  if (age >= WART_MAX) return;
  if (world.getBlock(x, y - 1, z) !== BLOCK.SABLE_AMES) return;
  if ((rng ?? Math.random)() < WART_GROWTH_CHANCE) world.setBlock(x, y, z, withState(num, { age: age + 1 }));
});

// Récolte : le butin de base (loot-construction.json : une verrue) est lâché par le joueur ; mûre,
// elle en donne 1 à 3 de plus (2 à 4 au total).
registerBreak(WART, (ctx) => {
  settleAround(ctx.world, ctx.x, ctx.y, ctx.z, ctx.num);
  const p = ctx.player;
  if (!p || p.creative || typeof p.spawnDrop !== 'function') return;
  if (stateOf(ctx.num).age < WART_MAX) return;
  p.spawnDrop(ctx.x + 0.5, ctx.y + 0.5, ctx.z + 0.5, { id: 'verrue_ardente', count: 1 + Math.floor(Math.random() * 3) });
});

// Le feu brûle sans fin sur la roche ardente et le magma ; ailleurs il finit par s'éteindre.
const ETERNAL = new Set([BLOCK.ROCHE_ARDENTE, BLOCK.MAGMA]);
registerRandomTick('feu', ({ world, x, y, z, rng }) => {
  if (ETERNAL.has(world.getBlock(x, y - 1, z))) return;
  if ((rng ?? Math.random)() < 0.35) world.setBlock(x, y, z, BLOCK.AIR);
});

/** Pose du feu dans la case devant la face visée (briquet). Rend true si le feu est posé. */
export function igniteAt(world, x, y, z) {
  const here = world.getBlock(x, y, z);
  if (here !== BLOCK.AIR) return false;
  const below = BLOCK_DEFS[world.getBlock(x, y - 1, z)]?.key;
  const fire = below === 'sable_ames' || below === 'terre_ames' ? BLOCK.FEU_AMES : BLOCK.FEU;
  if (!canSurvive(world, fire, x, y, z)) return false;
  if (!world.setBlock(x, y, z, fire)) return false;
  events.emit('block:place', { x, y, z, num: fire, by: 'player' });
  return true;
}

/** Briquet : il s'use ; charge ardente : elle se consomme. */
function wearIgniter(player) {
  if (player.heldItem?.tool) player.useDurability?.(player.selected, 1);
  else if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  events.emit('fire:charge', { x: player.target?.pos?.x, y: player.target?.pos?.y, z: player.target?.pos?.z });
}

/** Clic droit au briquet sur un bloc : du feu dans la case devant la face visée. */
function useIgniter({ world, player }) {
  const item = player?.heldItem;
  if (item?.kind !== 'igniter' || !player.target?.normal) return false;
  const p = player.target.pos.clone().add(player.target.normal);
  if (!igniteAt(world, p.x, p.y, p.z)) return false;
  wearIgniter(player);
  return true;
}

// Cubes (sauf les conteneurs, qui s'ouvrent) et dalles doubles.
const CONTAINERS = /^(coffre|etabli|fourneau|four|tonneau|alambic|enclume)/;
registerUse('cube', (ctx) => !CONTAINERS.test(BLOCK_DEFS[ctx.num]?.key ?? '') && useIgniter(ctx));
registerUse('slab', (ctx) => useIgniter(ctx));

// Obsidienne : allume le portail si le cadre est valide, sinon pose du feu (remplace l'usage
// enregistré par portal.js, qui ne faisait que le portail).
registerUse('obsidienne', (ctx) => {
  const { world, player } = ctx;
  const item = player?.heldItem;
  if (item?.kind !== 'igniter' || !player.target) return false;
  const p = player.target.pos.clone().add(player.target.normal);
  if (lightByPlayer(world, p.x, p.y, p.z, PORTAL_TYPES.fournaise, player)) {
    wearIgniter(player);
    return true;
  }
  return useIgniter(ctx);
});
