// Blocs génériques (src/data/recipes-blocs.json) : écorçage à la hache, patine du cuivre, coraux qui
// meurent hors de l'eau, éponge qui boit l'eau autour d'elle. Le béton en poudre durcit dans la
// simulation (src/world/simulation.js, champ `hardensTo`).
//
// Champs de blocks.json lus ici :
//   strippedTo  bûche ou bois → version écorcée (clic droit à la hache)
//   agesTo      cuivre → stade de patine suivant (lentement, au hasard)
//   scrapesTo   cuivre patiné → stade précédent (clic droit à la hache)
//   diesTo      bloc de corail vivant → mort, s'il ne touche pas d'eau
//   absorbs     éponge : retire l'eau autour d'elle à la pose et devient mouillée
//
// Cuivre ciré : une alvéole de miel sur un bloc de cuivre le remplace par sa version « _cire », qui
// ne se patine plus ; la hache retire la cire (`scrapesTo` du bloc ciré).
import { registerRandomTick, registerScheduledTick, registerPlacement, registerShape, resetShapeCache } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BASES, withState, isLiquid } from '../world/blocks.js';
import { registerItemUse } from './itemUse.js';
import { events } from '../events.js';
import { currentWorld } from './blocks-behaviors.js';
import { currentPlayer } from './simulation-hooks.js';

/** Chance, par tick aléatoire, qu'un bloc de cuivre passe au stade de patine suivant. */
export const COPPER_AGE_CHANCE = 1 / 1200;
/** Rayon et volume d'eau que boit une éponge. */
export const SPONGE_RADIUS = 6;
export const SPONGE_MAX = 65;

const N6 = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
const def = (n) => BLOCK_DEFS[n];
const isWater = (n) => def(n)?.key === 'eau' || !!def(n)?.waterlogged;

/** Même état, autre bloc : « escaliers_cuivre_taille[facing=n] » → « escaliers_cuivre_taille_terni[facing=n] ». */
export function swapBase(num, key) {
  const to = BASES[key];
  if (!to) return num;
  return withState(to.first, def(num)?.state ?? {});
}

/** Bloc que donne la hache sur `num` (écorçage, ou un stade de patine en moins), ou null. */
export function axeResult(num) {
  const d = def(num);
  const to = d?.strippedTo ?? d?.scrapesTo;
  return to && BASES[to] ? swapBase(num, to) : null;
}

registerItemUse({ kind: 'tool' }, ({ player, item, target }) => {
  if (item?.tool?.type !== 'hache' || !target || player.sneaking) return false;
  const next = axeResult(target.id);
  if (next === null) return false;
  const { x, y, z } = target.pos;
  player.world.setBlock(x, y, z, next);
  events.emit('block:place', { x, y, z, num: next, by: 'axe' });
  if (!player.creative) player.useDurability?.(player.selected, 1);
  return true;
});

/** Version cirée d'un bloc de cuivre (même état), ou null. */
export function waxResult(num) {
  const k = def(num)?.key;
  return k && BASES[`${k}_cire`] ? swapBase(num, `${k}_cire`) : null;
}

registerItemUse({ key: 'alveole_miel' }, ({ player, target }) => {
  if (!target || player.sneaking) return false;
  const next = waxResult(target.id);
  if (next === null) return false;
  const { x, y, z } = target.pos;
  // Porte : les deux moitiés.
  const d = def(target.id);
  if (d.model === 'door') {
    const oy = d.state.half === 'lower' ? y + 1 : y - 1;
    const o = player.world.getBlock(x, oy, z);
    if (def(o)?.key === d.key) player.world.setBlock(x, oy, z, waxResult(o));
  }
  player.world.setBlock(x, y, z, next);
  events.emit('block:place', { x, y, z, num: next, by: 'wax' });
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  return true;
});

// Chaînes : dans l'axe de la face visée, traversables seulement autour des maillons.
registerPlacement('chain', (ctx) => {
  const axis = ctx.face?.x ? 'x' : ctx.face?.z ? 'z' : 'y';
  return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { axis }) }];
});
const chainBox = (num) => {
  const a = def(num).state.axis;
  const r = [6 / 16, 10 / 16];
  return [a === 'x' ? [0, r[0], r[0], 1, r[1], r[1]] : a === 'z' ? [r[0], r[0], 0, r[1], r[1], 1] : [r[0], 0, r[0], r[1], 1, r[1]]];
};
registerShape('chain', { collision: chainBox, selection: chainBox });
resetShapeCache();

// Patine du cuivre et mort des coraux : ticks aléatoires sur les blocs concernés.
for (const b of Object.values(BASES)) {
  if (b.agesTo) {
    registerRandomTick(b.key, ({ world, x, y, z, num, rng }) => {
      if ((rng ?? Math.random)() < COPPER_AGE_CHANCE) world.setBlock(x, y, z, swapBase(num, b.agesTo));
    });
  }
  if (b.diesTo) {
    registerRandomTick(b.key, ({ world, x, y, z, num }) => {
      if (!touchesWater(world, x, y, z)) world.setBlock(x, y, z, swapBase(num, b.diesTo));
    });
  }
}

export function touchesWater(world, x, y, z) {
  return N6.some(([dx, dy, dz]) => isWater(world.getBlock(x + dx, y + dy, z + dz)));
}

/**
 * L'éponge posée en (x, y, z) boit l'eau voisine (jusqu'à SPONGE_MAX cases dans un rayon de
 * SPONGE_RADIUS, de proche en proche) et devient mouillée. Rend le nombre de cases asséchées.
 */
export function absorbWater(world, x, y, z) {
  const seen = new Set([`${x},${y},${z}`]);
  const queue = [[x, y, z, 0]];
  let count = 0;
  while (queue.length && count < SPONGE_MAX) {
    const [cx, cy, cz, dist] = queue.shift();
    for (const [dx, dy, dz] of N6) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz, k = `${nx},${ny},${nz}`;
      if (seen.has(k)) continue;
      seen.add(k);
      const n = world.getBlock(nx, ny, nz);
      if (!isLiquid(n) || def(n).key !== 'eau') continue;
      world.setBlock(nx, ny, nz, BLOCK.AIR);
      count++;
      if (dist + 1 < SPONGE_RADIUS) queue.push([nx, ny, nz, dist + 1]);
      if (count >= SPONGE_MAX) break;
    }
  }
  if (count > 0 && BLOCK.EPONGE_MOUILLEE !== undefined) world.setBlock(x, y, z, BLOCK.EPONGE_MOUILLEE);
  return count;
}

events.on('block:place', (e) => {
  if (!def(e.num)?.absorbs) return;
  const world = e.world ?? currentWorld();
  if (world) absorbWater(world, e.x, e.y, e.z);
});

// --- Phare ----------------------------------------------------------------------------------------
// Posé à ciel ouvert sur une dalle de 3×3 blocs de métal ou de pierres précieuses, il donne Rapidité et
// Force au joueur à moins de PHARE_RANGE blocs. Il se vérifie toutes les 4 s (tick programmé).
export const PHARE_RANGE = 24;
export const PHARE_PERIOD = 80;
const PHARE_BASE = new Set(['bloc_fer', 'bloc_or', 'bloc_diamant', 'bloc_emeraude', 'bloc_cuivre', 'bloc_lapis', 'bloc_voltite']);

/** Le phare en (x, y, z) est-il allumé (socle complet, rien d'opaque au-dessus) ? */
export function phareActive(world, x, y, z, skyCheck = 48) {
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
    if (!PHARE_BASE.has(def(world.getBlock(x + dx, y - 1, z + dz))?.key)) return false;
  }
  for (let dy = 1; dy <= skyCheck; dy++) {
    const d = def(world.getBlock(x, y + dy, z));
    if (d && d.solid && !d.transparent) return false;
  }
  return true;
}

/** Applique l'effet du phare au joueur s'il est à portée. Rend true si le joueur en profite. */
export function phareTick(world, x, y, z, player) {
  if (!player?.vitals || !player.position || !phareActive(world, x, y, z)) return false;
  const dx = player.position.x - (x + 0.5), dz = player.position.z - (z + 0.5);
  if (dx * dx + dz * dz > PHARE_RANGE * PHARE_RANGE) return false;
  player.vitals.addEffect('rapidite', 10);
  player.vitals.addEffect('force', 10);
  return true;
}

registerScheduledTick('phare', ({ world, x, y, z }) => {
  phareTick(world, x, y, z, currentPlayer());
  world.scheduleTick?.(x, y, z, PHARE_PERIOD);
});
events.on('block:place', (e) => {
  if (def(e.num)?.beacon) (e.world ?? currentWorld())?.scheduleTick?.(e.x, e.y, e.z, 1);
});
