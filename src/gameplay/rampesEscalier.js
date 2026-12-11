// Rampes d'escalier (modèle 'railing', géométrie dans world/railing.js) : pose et formes.
//
// Pose : on vise une marche (son dessus ou son flanc) et la rampe se met sur le giron, le long du bord
// visé ; le reste (rampante ou droite, raccords, poteaux) s'adapte tout seul aux voisins. Ailleurs, la
// rampe se pose sur le bord de la case le plus proche du point visé (garde-corps de palier, balcon).
// Une seconde rampe de la même matière sur le bord d'en face (ou un clic sur la rampe) : rampe double,
// un garde-corps de chaque côté d'un escalier d'un bloc de large. Cassée, elle rend ses deux rampes.
import { registerShape, registerPlacement, resetShapeCache } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, withState, isLiquid } from '../world/blocks.js';
import { rotateBox, OPPOSITE } from '../world/mesher.js';

const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];
const rot = (b, facing) => rotateBox(b, facing ?? 'n').slice(0, 6);
const def = (num) => BLOCK_DEFS[num];

// Collision : une bande de 4 pixels le long du bord, haute d'un bloc et demi (on ne l'enjambe pas, on
// ne tombe pas de l'escalier). Sélection : la même bande, haute d'un bloc.
const strips = (n, h) => {
  const d = def(n).state;
  const out = [rot(B(0, 0, 0, 16, h, 4), d.facing)];
  if (d.double) out.push(rot(B(0, 0, 0, 16, h, 4), OPPOSITE[d.facing]));
  return out;
};
registerShape('railing', { collision: (n) => strips(n, 24), selection: (n) => strips(n, 16) });
resetShapeCache();

const lateral = (edge, climb) => (edge === 'n' || edge === 's') !== (climb === 'n' || climb === 's');
const free = (world, x, y, z) => {
  const n = world.getBlock(x, y, z);
  return n === BLOCK.AIR || isLiquid(n) || !!def(n)?.replaceable;
};
function faceName(face) {
  if (!face || face.y) return null;
  if (face.x) return face.x > 0 ? 'e' : 'w';
  if (face.z) return face.z > 0 ? 's' : 'n';
  return null;
}
/** Bord d'une case le plus proche d'un point (x, z locaux, 0..1), parmi `edges`. */
function nearestEdge(hx, hz, edges = ['n', 'e', 's', 'w']) {
  const d = { n: hz, s: 1 - hz, w: hx, e: 1 - hx };
  return edges.reduce((a, b) => (d[b] < d[a] ? b : a));
}
const lateralEdges = (climb) => (climb === 'n' || climb === 's' ? ['w', 'e'] : ['n', 's']);
const isSlopeStair = (d) => d?.model === 'stairs' && d.state.half === 'bottom';

/**
 * Pose d'une rampe. Retourne la case et l'état, ou null. Exporté pour les tests.
 * ctx : { world, num, x, y, z (case de pose), face (normale visée), hit (point visé, local à la cible),
 * target: { x, y, z, num } }.
 */
export function placeRailing(ctx) {
  const { world, face } = ctx;
  const hit = ctx.hit ?? { x: 0.5, y: 0.5, z: 0.5 };
  const t = ctx.target, td = t && def(t.num);
  // Rampe visée (même matière, un seul bord) : on garnit le bord d'en face, elle devient double.
  if (td?.model === 'railing' && td.key === def(ctx.num).key && !td.state.double) return [{ ...t, num: withState(t.num, { double: true }), restate: true }];
  if (isSlopeStair(td)) {
    // Sur une marche : la rampe va dans la case au-dessus, sur le flanc visé (ou le plus proche du point visé).
    const climb = td.state.facing, side = faceName(face);
    const edge = side && lateral(side, climb) ? side : nearestEdge(hit.x, hit.z, lateralEdges(climb));
    const here = world.getBlock(t.x, t.y + 1, t.z), hd = def(here);
    // L'autre flanc tient déjà la même rampe : une rampe de chaque côté (escalier d'un bloc de large).
    if (hd?.model === 'railing' && hd.key === def(ctx.num).key && !hd.state.double && hd.state.facing === OPPOSITE[edge]) {
      return [{ x: t.x, y: t.y + 1, z: t.z, num: withState(here, { double: true }), restate: true }];
    }
    if (!free(world, t.x, t.y + 1, t.z)) return null;
    return [{ x: t.x, y: t.y + 1, z: t.z, num: withState(ctx.num, { facing: edge }) }];
  }
  let edge;
  if (face?.y > 0) edge = nearestEdge(hit.x, hit.z);
  else if (faceName(face)) edge = OPPOSITE[faceName(face)]; // contre le flanc du bloc visé
  else edge = nearestEdge(hit.x, hit.z);
  // Case au-dessus d'une marche atteinte autrement (par le côté) : on reste sur un flanc de la volée.
  const below = def(world.getBlock(ctx.x, ctx.y - 1, ctx.z));
  if (isSlopeStair(below) && !lateral(edge, below.state.facing)) {
    const opts = lateralEdges(below.state.facing);
    edge = faceName(face) && opts.includes(OPPOSITE[faceName(face)]) ? OPPOSITE[faceName(face)] : opts[0];
  }
  return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: edge }) }];
}
registerPlacement('railing', placeRailing);
