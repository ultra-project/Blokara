// Fenêtres et ouvertures (géométrie dans world/fenetres.js, animations dans render/fenetresAnimations.js) :
// pose, formes, ouverture et fermeture.
//
//  - Rideaux et stores : posés contre la face visée (un mur, une fenêtre, le dessous d'un linteau) ; sous ou
//    à côté d'un rideau identique, ils en prennent l'orientation pour le prolonger. Un clic droit ouvre ou
//    ferme tout le rideau (tous les rideaux identiques qui se touchent dans le même plan) ou toute la
//    colonne du store ; on les traverse (pas de collision).
//  - Rebords de fenêtre : contre un mur, en haut de la case si l'on vise la moitié haute (appui sous une
//    fenêtre), en bas sinon (tablette intérieure).
//  - Jardinières : contre un mur ou posées ; un clic droit avec une fleur la plante (trois plants), main
//    vide on la reprend. Cassée, elle rend aussi sa fleur.
//  - Portes coulissantes : des portes (modèle 'door', `slide`) ; ouvertes, on passe : seule la tranche
//    du vantail reste dans la case.
import { registerShape, registerPlacement, registerUse, registerBreak, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS, BASES, withState } from '../world/blocks.js';
import { OPPOSITE, rotateBox, modelBoxes } from '../world/mesher.js';
import { HI_DIR, slideBox } from '../world/fenetres.js';
import { lookFacing } from './blocks-behaviors.js';
import { events } from '../events.js';

const def = (num) => BLOCK_DEFS[num];
const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];
const rot = (b, facing) => rotateBox(b, facing ?? 'n').slice(0, 6);
const one = (ctx, num) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num }];

function sideOf(face) {
  if (!face || face.y) return null;
  if (face.x) return face.x > 0 ? 'e' : 'w';
  return face.z > 0 ? 's' : 'n';
}

// --- Formes -----------------------------------------------------------------------------------------

registerShape('curtain', { selection: (n) => [rot(B(0, 0, 9.5, 16, 16, 14), def(n).state.facing)] });
registerShape('blind', { selection: (n) => [rot(B(0, 0, 12, 16, 16, 16), def(n).state.facing)] });
registerShape('sill', { collision: (n) => modelBoxes(def(n)).map((b) => b.slice(0, 6)) });
registerShape('planter', {
  collision: (n) => [rot(B(1, 0, 10, 15, 9, 16), def(n).state.facing)],
  selection: (n) => [rot(B(1, 0, 10, 15, 9, 16), def(n).state.facing)],
});
// Porte coulissante : fermée, le vantail ; ouverte, la tranche qui dépasse du mur (on la vise pour fermer).
const slideShape = (n) => {
  const st = def(n).state;
  const b = slideBox(st);
  const x0 = Math.max(0, b[0]), x1 = Math.min(16, b[3]);
  return [rot(B(x0, b[1], b[2], x1, b[4], b[5]), st.facing)];
};
for (const b of Object.values(BASES)) if (b.slide) registerShape(b.key, { collision: slideShape, selection: slideShape });
resetShapeCache();

// --- Pose -------------------------------------------------------------------------------------------

/**
 * Orientation d'une pièce contre un mur : la face visée (son côté), sinon celle d'une pièce identique
 * juste au-dessus ou au-dessous (on prolonge un rideau), sinon dos au joueur.
 */
function wallFacing(ctx) {
  const side = sideOf(ctx.face);
  if (side) return side;
  for (const dy of [1, -1]) {
    const n = def(ctx.world.getBlock(ctx.x, ctx.y + dy, ctx.z));
    if (n && n.key === def(ctx.num).key && n.state.facing) return n.state.facing;
  }
  return OPPOSITE[lookFacing(ctx.yaw ?? ctx.player?.yaw ?? 0)];
}

export function placeCurtain(ctx) {
  const facing = wallFacing(ctx);
  // Un rideau ou un store posé à côté d'un autre ouvert s'ouvre aussi : le grand rideau reste d'un seul tenant.
  let open = false;
  const [hx, , hz] = HI_DIR[facing];
  for (const [dx, dy, dz] of [[hx, 0, hz], [-hx, 0, -hz], [0, 1, 0], [0, -1, 0]]) {
    const n = def(ctx.world.getBlock(ctx.x + dx, ctx.y + dy, ctx.z + dz));
    if (n && n.key === def(ctx.num).key && n.state.facing === facing) { open = n.state.open; break; }
  }
  return one(ctx, withState(ctx.num, { facing, open }));
}
registerPlacement('curtain', placeCurtain);
registerPlacement('blind', placeCurtain);

export function placeSill(ctx) {
  const side = sideOf(ctx.face);
  const facing = side ?? OPPOSITE[lookFacing(ctx.yaw ?? 0)];
  // Contre un mur : la moitié visée ; sous un plafond : en haut ; sur un sol : en bas.
  const half = side ? ((ctx.hit?.y ?? 0.5) >= 0.5 ? 'top' : 'bottom') : ctx.face?.y < 0 ? 'top' : 'bottom';
  return one(ctx, withState(ctx.num, { facing, half }));
}
registerPlacement('sill', placeSill);
registerPlacement('planter', (ctx) => one(ctx, withState(ctx.num, { facing: wallFacing(ctx), plante: 'vide' })));

// --- Ouverture des rideaux et des stores ------------------------------------------------------------------

/**
 * Cases d'un même rideau (tous les rideaux identiques, même orientation, qui se touchent dans le plan du
 * mur) ou d'un même store (tout le pan, colonne par colonne à l'affichage). Au plus 96 cases.
 */
export function fenetreGroup(world, x, y, z) {
  const d0 = def(world.getBlock(x, y, z));
  if (!d0) return [];
  const [hx, , hz] = HI_DIR[d0.state.facing] ?? HI_DIR.n;
  const steps = [[hx, 0, hz], [-hx, 0, -hz], [0, 1, 0], [0, -1, 0]]; // tout le pan : un store large monte d'un seul geste
  const seen = new Set([`${x},${y},${z}`]);
  const out = [];
  const queue = [[x, y, z]];
  while (queue.length && out.length < 96) {
    const [cx, cy, cz] = queue.shift();
    out.push([cx, cy, cz]);
    for (const [dx, dy, dz] of steps) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz, k = `${nx},${ny},${nz}`;
      if (seen.has(k)) continue;
      seen.add(k);
      const n = def(world.getBlock(nx, ny, nz));
      if (n && n.key === d0.key && n.state.facing === d0.state.facing) queue.push([nx, ny, nz]);
    }
  }
  return out;
}

/** Ouvre ou ferme le rideau ou le store de la case (x, y, z), tout entier. */
export function toggleFenetre({ world, x, y, z, num }) {
  const d = def(num);
  const open = !d.state.open;
  const cells = fenetreGroup(world, x, y, z).map(([cx, cy, cz]) => {
    const n = withState(world.getBlock(cx, cy, cz), { open });
    world.setBlock(cx, cy, cz, n);
    return { x: cx, y: cy, z: cz, num: n };
  });
  events.emit('fenetre:toggle', { x, y, z, key: d.key, model: d.model, open, cells });
  return true;
}
registerUse('curtain', (ctx) => toggleFenetre(ctx));
registerUse('blind', (ctx) => toggleFenetre(ctx));

// --- Jardinières ----------------------------------------------------------------------------------------

const held = (player) => player?.selectedStack ?? null;
function drop(player, x, y, z, stack) {
  const g = globalThis.blokara;
  const p = player ?? g?.player;
  if (p?.spawnDrop) p.spawnDrop(x, y, z, stack);
  else g?.entities?.spawnItem?.(x, y, z, stack);
}
registerUse('planter', ({ world, player, x, y, z, num }) => {
  const st = def(num).state;
  const s = held(player);
  const plants = BASES[def(num).key]?.states?.plante ?? [];
  if (st.plante === 'vide' && s && s.id !== 'vide' && plants.includes(s.id)) {
    world.setBlock(x, y, z, withState(num, { plante: s.id }));
    if (player && !player.creative) player.inventory?.removeFrom?.(player.selected, 1);
    events.emit('planter:plant', { x, y, z, plante: s.id });
    return true;
  }
  if (st.plante !== 'vide' && !s) {
    world.setBlock(x, y, z, withState(num, { plante: 'vide' }));
    drop(player, x + 0.5, y + 0.6, z + 0.5, { id: st.plante, count: 1 });
    return true;
  }
  return false;
});
registerBreak('planter', ({ player, x, y, z, num }) => {
  const p = def(num).state.plante;
  if (p && p !== 'vide' && !player?.creative) drop(player, x + 0.5, y + 0.5, z + 0.5, { id: p, count: 1 });
});
