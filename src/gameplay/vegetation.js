// Végétation (lot 4a) : pose des concrétions et des cornichons de mer, citrouilles sculptées aux
// cisailles, druses d'améthyste qui font pousser des cristaux, formes des nouvelles plantes.
import { registerShape, registerPlacement, registerUse, registerRandomTick, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS, BLOCK_BY_KEY, withState } from '../world/blocks.js';
import { modelBoxes, OPPOSITE } from '../world/mesher.js';
import { lookFacing, canSurvive } from './blocks-behaviors.js';
import { events } from '../events.js';

const def = (num) => BLOCK_DEFS[num];
const one = (ctx, num) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num }];
const toward = (ctx) => OPPOSITE[lookFacing(ctx.yaw)];

// --- Pose ----------------------------------------------------------------------------------------

// Pointe de concrétion : pendante quand on vise un dessous, dressée sinon.
for (const key of ['pointe_concretion', 'pointe_soufre']) {
  registerPlacement(key, (ctx) => {
    const num = withState(ctx.num, { sens: ctx.face?.y < 0 ? 'bas' : 'haut' });
    return canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z) ? one(ctx, num) : null;
  });
}

// Cornichons de mer : jusqu'à 4 dans une case.
registerPlacement('pickle', (ctx) => {
  const target = ctx.target && ctx.world.getBlock(ctx.target.x, ctx.target.y, ctx.target.z);
  if (def(target)?.key === def(ctx.num).key && def(target).state.count < 4) {
    return [{ ...ctx.target, num: withState(target, { count: def(target).state.count + 1 }) }];
  }
  return one(ctx, withState(ctx.num, { count: 1 }));
});

// Citrouilles sculptées, ruches et nids : tournés vers le joueur.
for (const key of ['carved', 'ruche', 'nid_abeilles']) registerPlacement(key, (ctx) => one(ctx, withState(ctx.num, { facing: toward(ctx) })));

// --- Formes ---------------------------------------------------------------------------------------

const boxes = (n) => modelBoxes(def(n)).filter((b) => b[6] !== 'tip').map((b) => b.slice(0, 6));
const box = (...b) => () => [b.map((v) => v / 16)];
registerShape('pickle', { collision: boxes });
registerShape('big_leaf', { collision: box(0, 15, 0, 16, 16, 16), selection: boxes });
registerShape('azalea', { collision: boxes });
registerShape('howler', { collision: box(0, 0, 0, 16, 8, 16) });
// Neige poudreuse : on s'y enfonce (on peut s'y hisser comme à une échelle).
registerShape('neige_poudreuse', { collision: () => [], selection: box(0, 0, 0, 16, 16, 16) });
resetShapeCache();

// --- Citrouille sculptée --------------------------------------------------------------------------

registerUse('citrouille', ({ world, player, x, y, z }) => {
  const item = player?.heldItem;
  if (item?.key !== 'cisailles' && player?.selectedStack?.id !== 'cisailles') return false;
  const facing = OPPOSITE[lookFacing(player.yaw ?? 0)];
  world.setBlock(x, y, z, withState(BLOCK_BY_KEY.citrouille_sculptee, { facing }));
  player.useDurability?.(player.selected, 1);
  player.spawnDrop?.(x + 0.5, y + 1, z + 0.5, { id: 'graines_citrouille', count: 4 });
  events.emit('block:harvest', { key: 'citrouille', x, y, z, count: 4 });
  return true;
});

// --- Améthyste ------------------------------------------------------------------------------------

/** Stades des cristaux qui poussent sur une druse. */
export const AMETHYST_STAGES = ['petit_cristal_amethyste', 'cristal_moyen_amethyste', 'grand_cristal_amethyste', 'cristal_amethyste'];
export const BUD_CHANCE = 0.2;

// Une druse fait naître un petit cristal sur sa face du dessus (s'il y a de l'air), puis le fait grandir.
registerRandomTick('druse_amethyste', ({ world, x, y, z, rng }) => {
  if ((rng ?? Math.random)() > BUD_CHANCE) return;
  const above = world.getBlock(x, y + 1, z);
  const key = def(above)?.key;
  if (key === 'air') { world.setBlock(x, y + 1, z, BLOCK_BY_KEY[AMETHYST_STAGES[0]]); return; }
  const i = AMETHYST_STAGES.indexOf(key);
  if (i >= 0 && i < AMETHYST_STAGES.length - 1) world.setBlock(x, y + 1, z, BLOCK_BY_KEY[AMETHYST_STAGES[i + 1]]);
});

// --- Œil-de-nuit : ouvert la nuit, fermé le jour -------------------------------------------------------

const isNight = () => {
  const c = globalThis.blokara?.cycle;
  return c ? c.daylight < 0.35 : false;
};
registerRandomTick('oeil_de_nuit_ouvert', ({ world, x, y, z }) => { if (!isNight()) world.setBlock(x, y, z, BLOCK_BY_KEY.oeil_de_nuit_ferme); });
registerRandomTick('oeil_de_nuit_ferme', ({ world, x, y, z }) => { if (isNight()) world.setBlock(x, y, z, BLOCK_BY_KEY.oeil_de_nuit_ouvert); });
