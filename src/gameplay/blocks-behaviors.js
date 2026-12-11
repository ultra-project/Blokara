// Blocs non cubiques : formes de collision et de sélection, pose orientée, portes, trappes, portillons,
// blocs en deux parties (portes, lits, plantes hautes), connexions (barrières, murets, vitres) et
// blocs qui tombent quand leur support disparaît (plantes, torches, échelles, lianes, neige…).
//
// La géométrie de rendu est dans src/world/mesher.js ; les formes en boîtes (modelBoxes) en viennent,
// pour que ce que l'on voit et ce qui bloque soient identiques.
//
// Orientation (`facing`, n = −Z, e = +X, s = +Z, w = −X), voir l'en-tête de mesher.js :
//   escaliers, portes, portillons, lits : direction du regard du poseur ;
//   torche murale, échelle, lianes, trappe posée sur un côté : direction opposée au support.
import { neighbourCatch } from '../world/flammability.js';
import {
  registerShape, registerPlacement, registerUse, registerBreak, registerNeighborUpdate, resetShapeCache, FULL,
} from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT, withState, isLiquid } from '../world/blocks.js';
import { modelBoxes, connectionMask, rotateBox, DIRS, DIR_NAMES, OPPOSITE, CONN, chestPartner } from '../world/mesher.js';
import { blockDrops } from './crafting.js';
import { events } from '../events.js';

const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];
const rot = (boxes, facing) => (facing === 'n' || !facing ? boxes : boxes.map((b) => rotateBox(b, facing)));
const NONE = [];

// --- Monde courant ------------------------------------------------------------------------------
// Les événements (block:place, block:break) ne portent pas le monde : on garde le dernier vu dans un
// contexte de comportement (pose, usage, casse), sinon celui exposé par main.js.
let lastWorld = null;
let lastPlayer = null;
function remember(ctx) {
  if (ctx?.world) lastWorld = ctx.world;
  if (ctx?.player) lastPlayer = ctx.player;
}
export const currentWorld = () => lastWorld ?? globalThis.blokara?.world ?? null;
const currentPlayer = () => lastPlayer ?? globalThis.blokara?.player ?? null;

// --- Outils -------------------------------------------------------------------------------------

/** Direction horizontale du regard (yaw du joueur : 0 = nord, −Z). */
export function lookFacing(yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  if (Math.abs(fx) > Math.abs(fz)) return fx > 0 ? 'e' : 'w';
  return fz > 0 ? 's' : 'n';
}

/** Nom de direction d'une normale horizontale ({x, z}), ou null. */
function faceName(face) {
  if (!face || face.y) return null;
  if (face.x > 0) return 'e';
  if (face.x < 0) return 'w';
  if (face.z > 0) return 's';
  if (face.z < 0) return 'n';
  return null;
}

const def = (num) => BLOCK_DEFS[num];
const isAir = (num) => num === BLOCK.AIR;
export const freeAt = (world, x, y, z) => {
  const n = world.getBlock(x, y, z);
  return isAir(n) || isLiquid(n) || !!def(n)?.replaceable;
};
/** Cube plein et solide (support d'une échelle, d'une torche murale…). */
const sturdy = (num) => { const d = def(num); return !!d && d.solid && (d.fullCube || (d.model === 'slab' && d.state.type === 'double')); };
/** Le dessus du bloc porte-t-il une torche, une porte, un lit… ? */
export function topSupport(num) {
  const d = def(num);
  if (!d || !d.solid) return false;
  if (sturdy(num)) return true;
  if (d.model === 'slab') return d.state.type !== 'bottom';
  if (d.model === 'stairs') return d.state.half === 'top';
  if (d.model === 'fence' || d.model === 'wall') return true; // une torche ou une lanterne sur un poteau
  return d.model === 'layer' && d.state.layers === 8;
}

const SOIL = new Set(['bloc_herbe', 'terre', 'podzol', 'terre_labouree', 'mycelium', 'herbe_seche', 'boue', 'terre_sterile', 'bloc_mousse', 'mousse_pale']);
const SAND = new Set(['sable', 'sable_rouge']);
// Fournaise : champylium et terre des âmes portent les champignons et les racines.
const NETHER_SOIL = new Set(['champylium_carmin', 'champylium_biscornu', 'terre_ames']);
const SOUL = new Set(['sable_ames', 'terre_ames']);

// --- Formes -------------------------------------------------------------------------------------

/** Masque de connexions lu dans les états (barrières, murets, vitres). */
function stateConn(st) {
  return (st.north ? CONN.n : 0) | (st.east ? CONN.e : 0) | (st.south ? CONN.s : 0) | (st.west ? CONN.w : 0);
}
const boxesOf = (num, conn) => modelBoxes(def(num), conn).map((b) => b.slice(0, 6));

registerShape('slab', { collision: (n) => boxesOf(n) });
registerShape('stairs', { collision: (n) => boxesOf(n) });
registerShape('door', { collision: (n) => boxesOf(n) });
registerShape('trapdoor', { collision: (n) => boxesOf(n) });
registerShape('path', { collision: (n) => boxesOf(n) });
registerShape('carpet', { collision: (n) => boxesOf(n) });
registerShape('bed', { collision: () => [B(0, 0, 0, 16, 9, 16)] });
// Coffres : caisse de 14 × 14 (le moraillon ne gêne pas), posés façade vers le joueur.
// Double coffre : la caisse va jusqu'à la jointure (mesher.js).
const chestBox = (n) => { const b = modelBoxes(def(n))[0]; return [[b[0], 0, b[2], b[3], 14 / 16, b[5]]]; };
registerShape('chest', { collision: chestBox, selection: chestBox });
// Établi : on marche sur le plateau (15/16) ; le marteau posé dessus dépasse jusqu'en haut du bloc.
registerShape('workbench', { collision: () => [B(0, 0, 0, 16, 15, 16)], selection: () => [B(0, 0, 0, 16, 16, 16)] });
registerShape('cactus', { collision: () => [B(1, 0, 1, 15, 15, 15)], selection: () => [B(1, 0, 1, 15, 16, 15)] });
registerShape('bamboo', { collision: () => [B(5, 0, 5, 11, 16, 11)] });
registerShape('lily', { collision: () => [B(1, 0, 1, 15, 1.5, 15)] });
// Lanterne : l'enveloppe de son modèle (fer forgé ou papier), chaîne comprise quand elle pend.
registerShape('lantern', {
  collision: (n) => {
    const h = [1, 1, 1, 0, 0, 0];
    for (const b of modelBoxes(def(n))) for (let i = 0; i < 3; i++) { h[i] = Math.min(h[i], b[i]); h[i + 3] = Math.max(h[i + 3], b[i + 3]); }
    return [h];
  },
});
registerShape('layer', {
  // Comme la neige du jeu de référence : on s'enfonce d'une couche (une seule couche : on la traverse).
  collision: (n) => { const l = def(n).state.layers; return l > 1 ? [B(0, 0, 0, 16, (l - 1) * 2, 16)] : NONE; },
  selection: (n) => boxesOf(n),
});
registerShape('ladder', {
  collision: (n) => rot([B(0, 0, 13, 16, 16, 16)], def(n).state.facing),
  selection: (n) => rot([B(0, 0, 13, 16, 16, 16)], def(n).state.facing),
});
registerShape('vine', { selection: (n) => rot([B(0, 0, 15, 16, 16, 16)], def(n).state.facing) });
registerShape('torch', {
  selection: (n) => {
    const f = def(n).state.facing;
    return f === 'floor' || !f ? [B(6, 0, 6, 10, 10, 10)] : rot([B(5.5, 3, 11, 10.5, 13, 16)], f);
  },
});
registerShape('cross', {
  selection: (n) => {
    const d = def(n);
    if (d.key === 'toile' || d.state.half || d.key === 'canne_a_sucre' || d.key === 'varech') return [B(2, 0, 2, 14, 16, 14)];
    if (d.key.startsWith('pousse_')) return [B(2, 0, 2, 14, 12, 14)];
    if (d.key.startsWith('champignon_')) return [B(5, 0, 5, 11, 6, 11)];
    if (d.key === 'herbe_haute' || d.key === 'fougere' || d.key === 'buisson_mort' || d.key === 'algues') return [B(2, 0, 2, 14, 13, 14)];
    return [B(5, 0, 5, 11, 10, 11)]; // fleurs
  },
});
registerShape('crop', {
  selection: (n) => {
    const d = def(n);
    const t = d.state.age / (d.base.states.age.length - 1);
    return [B(0, 0, 0, 16, 2 + Math.round(t * 12), 16)];
  },
});
registerShape('fence', {
  // Poteau et traverses montent à 1,5 bloc (on ne saute pas par-dessus).
  collision: (n) => {
    const c = stateConn(def(n).state);
    const out = [B(6, 0, 6, 10, 24, 10)];
    for (const k of DIR_NAMES) if (c & CONN[k]) out.push(rotateBox(B(6, 0, 0, 10, 24, 6), k).slice(0, 6));
    return out;
  },
  selection: (n) => boxesOf(n, stateConn(def(n).state)),
});
registerShape('wall', {
  collision: (n) => {
    const c = stateConn(def(n).state);
    const out = [B(4, 0, 4, 12, 24, 12)];
    for (const k of DIR_NAMES) if (c & CONN[k]) out.push(rotateBox(B(5, 0, 0, 11, 24, 4), k).slice(0, 6));
    return out;
  },
  selection: (n) => {
    const c = stateConn(def(n).state);
    const out = [B(4, 0, 4, 12, 16, 12)];
    for (const k of DIR_NAMES) if (c & CONN[k]) out.push(rotateBox(B(5, 0, 0, 11, 14, 4), k).slice(0, 6));
    return out;
  },
});
registerShape('pane', { collision: (n) => boxesOf(n, stateConn(def(n).state)) });
registerShape('fence_gate', {
  // Fermé : une barrière de 1,5 bloc ; ouvert : on passe.
  collision: (n) => (def(n).state.open ? NONE : rot([B(0, 0, 7, 16, 24, 9)], def(n).state.facing)),
  // Ouvert : les battants sont rabattus contre les poteaux, on vise ce qu'on voit.
  selection: (n) => (def(n).state.open ? boxesOf(n) : rot([B(0, 5, 7, 16, 16, 9)], def(n).state.facing)),
});
resetShapeCache();

// --- Connexions (barrières, murets, vitres) ------------------------------------------------------

const CONNECTING = new Set(['fence', 'wall', 'pane']);

/** État d'une barrière, d'un muret ou d'une vitre selon ses voisins. */
export function connectedState(world, num, x, y, z) {
  const d = def(num);
  if (!d || !CONNECTING.has(d.model)) return num;
  const m = connectionMask(d, (dx, dy, dz) => world.getBlock(x + dx, y + dy, z + dz));
  return withState(num, { north: !!(m & CONN.n), east: !!(m & CONN.e), south: !!(m & CONN.s), west: !!(m & CONN.w) });
}

/** Recalcule les connexions des 4 voisins horizontaux de (x, y, z). */
export function updateConnectionsAround(world, x, y, z) {
  // Rails : la case elle-même et ses quatre voisines reprennent la forme que dictent leurs voisins.
  // Les rails un bloc plus haut ou plus bas aussi : ils peuvent devenir (ou cesser d'être) des pentes.
  for (const dy of [0, -1, 1]) for (const [dx, dz] of [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const n = world.getBlock(x + dx, y + dy, z + dz);
    if (!def(n)?.rail) continue;
    const shape = railShape(world, x + dx, y + dy, z + dz, def(n).state.shape);
    if (shape !== def(n).state.shape) world.setBlock(x + dx, y + dy, z + dz, withState(n, { shape }));
  }
  for (const k of DIR_NAMES) {
    const [dx, , dz] = DIRS[k];
    const n = world.getBlock(x + dx, y, z + dz);
    if (!CONNECTING.has(def(n)?.model)) continue;
    const next = connectedState(world, n, x + dx, y, z + dz);
    if (next !== n) world.setBlock(x + dx, y, z + dz, next);
  }
}

/**
 * Forme d'un rail selon les rails voisins : droit (ns, ew), virage (ne, nw, se, sw) quand il relie deux
 * côtés perpendiculaires, ou pente (an, ae, as, aw : monte vers le nord, l'est, le sud, l'ouest) quand un
 * rail l'attend un bloc plus haut d'un côté. Un rail un bloc plus bas compte comme un voisin (c'est lui qui
 * monte). Sans voisin, `fallback` (une pente seule redevient droite).
 */
export function railShape(world, x, y, z, fallback = 'ns') {
  const rail = (k, dy) => { const [dx, , dz] = DIRS[k]; return !!def(world.getBlock(x + dx, y + dy, z + dz))?.rail; };
  const has = (k) => rail(k, 0) || rail(k, 1) || rail(k, -1);
  for (const k of ['n', 's', 'e', 'w']) if (rail(k, 1) && !rail(OPPOSITE[k], 1)) return 'a' + k;
  const n = has('n'), s = has('s'), e = has('e'), w = has('w');
  if (n && s) return 'ns';
  if (e && w) return 'ew';
  if ((n || s) && (e || w)) return (n ? 'n' : 's') + (e ? 'e' : 'w');
  if (n || s) return 'ns';
  if (e || w) return 'ew';
  if (fallback[0] === 'a') return fallback[1] === 'n' || fallback[1] === 's' ? 'ns' : 'ew';
  return fallback;
}

// --- Supports -----------------------------------------------------------------------------------

/** Le bloc `num` peut-il rester en (x, y, z) ? (plantes, torches, échelles, portes, neige…) */
const HANGING = new Set(['lianes_pleureuses', 'racines_suspendues', 'fleur_sporifere', 'mousse_pale_suspendue']);
export function canSurvive(world, num, x, y, z) {
  const d = def(num);
  if (!d) return true;
  const below = world.getBlock(x, y - 1, z);
  const bd = def(below);
  const st = d.state;
  switch (d.model) {
    case 'cross': {
      if (st.half === 'upper') return below === withState(num, { half: 'lower' });
      if (d.key === 'toile') return true;
      if (d.key === 'cristal_amethyste' || d.key.includes('cristal_') || d.key.startsWith('corail_') || d.key.startsWith('gorgone_')) return sturdy(below);
      // Végétation du lot 4a : plantes pendantes (sous un bloc plein ou une plante pareille), concrétions.
      if (HANGING.has(d.key)) { const a = world.getBlock(x, y + 1, z); return sturdy(a) || def(a)?.key === d.key; }
      if (d.key === 'pointe_concretion' || d.key === 'pointe_soufre') {
        const n = world.getBlock(x, y + (st.sens === 'bas' ? 1 : -1), z);
        return sturdy(n) || def(n)?.key === d.key;
      }
      if (d.key === 'lianes_tortueuses') return bd?.key === d.key || NETHER_SOIL.has(bd?.key) || sturdy(below);
      if (d.key === 'pousses_biscornues') return NETHER_SOIL.has(bd?.key) || SOIL.has(bd?.key);
      if (d.key === 'fleur_cactus') return bd?.key === 'cactus';
      if (d.key === 'herbe_courte_seche' || d.key === 'hautes_herbes_seches') return SOIL.has(bd?.key) || SAND.has(bd?.key) || bd?.key === 'terre_cuite';
      if (d.key === 'canne_a_sucre') return bd?.key === 'canne_a_sucre' || SOIL.has(bd?.key) || SAND.has(bd?.key);
      if (d.waterlogged) return sturdy(below) || bd?.key === d.key; // algues, varech (empilable)
      // Feu : sur un bloc plein, ou accroché à un bloc qui brûle (mur de planches, feuillage, plafond
      // de bois) ; feu des âmes : sur le sable ou la terre des âmes.
      if (d.key === 'feu') return sturdy(below) || neighbourCatch(world, x, y, z) > 0;
      if (d.key === 'feu_ames') return SOUL.has(bd?.key);
      // Champignons et racines de la Fournaise : sur champylium (ou terre des âmes, ou une terre).
      if (d.key === 'champignon_carmin' || d.key === 'champignon_biscornu' || d.key.startsWith('racines_')) {
        return NETHER_SOIL.has(bd?.key) || SOIL.has(bd?.key);
      }
      if (d.key.startsWith('champignon_')) return sturdy(below);
      if (d.key === 'rose_des_sables') return SAND.has(bd?.key) || SOIL.has(bd?.key);
      if (d.key === 'roseau') return SOIL.has(bd?.key) || SAND.has(bd?.key) || bd?.key === 'argile';
      if (d.key === 'buisson_mort') return SOIL.has(bd?.key) || SAND.has(bd?.key) || bd?.key === 'argile' || bd?.key === 'terre_cuite';
      return SOIL.has(bd?.key);
    }
    // La verrue ardente pousse sur le sable des âmes, les autres cultures sur la terre labourée.
    case 'crop': return d.key === 'culture_verrue_ardente' ? bd?.key === 'sable_ames' : bd?.key === 'terre_labouree';
    case 'cactus': return bd?.key === 'cactus' || SAND.has(bd?.key);
    case 'bamboo': return bd?.key === 'bambou' || SOIL.has(bd?.key) || SAND.has(bd?.key) || bd?.key === 'gravier';
    case 'lily': return isLiquid(below) && bd?.key === 'eau';
    case 'carpet': return !!bd && bd.key !== 'air' && !bd.liquid;
    case 'rail': return sturdy(below);
    // Voltite : fil, plaque et répéteur sur un dessus porteur ; levier et bouton comme la torche.
    case 'wire': case 'plate': case 'repeater': case 'comparator': case 'tripwire': return topSupport(below);
    case 'lever': case 'button': case 'hook': {
      if (st.facing === 'floor') return topSupport(below);
      const [dx, , dz] = DIRS[st.facing];
      return sturdy(world.getBlock(x - dx, y, z - dz));
    }
    case 'layer': return sturdy(below) || bd?.pattern === 'leaves' || (bd?.model === 'layer' && bd.state.layers === 8);
    case 'torch': {
      if (st.facing === 'floor') return topSupport(below);
      const [dx, , dz] = DIRS[st.facing];
      return sturdy(world.getBlock(x - dx, y, z - dz));
    }
    // Rampe de fer : comme le bambou, elle tient sur une autre rampe ou sur un bloc qui la porte ;
    // casser le bas fait tomber toute la colonne au-dessus (settleAround).
    case 'pole': return bd?.model === 'pole' || topSupport(below);
    case 'ladder': {
      const [dx, , dz] = DIRS[st.facing];
      return sturdy(world.getBlock(x - dx, y, z - dz));
    }
    case 'vine': {
      const [dx, , dz] = DIRS[st.facing];
      const back = def(world.getBlock(x - dx, y, z - dz));
      // Une liane tient contre un cube plein (feuilles comprises) ou pend sous une autre liane.
      return !!back?.fullCube && back.key !== 'air' && !back.liquid
        || (def(world.getBlock(x, y + 1, z))?.key === d.key);
    }
    case 'lantern':
      return st.hanging ? (def(world.getBlock(x, y + 1, z))?.solid ?? false) : topSupport(below) || bd?.model === 'lantern';
    case 'door': case 'mannequin':
      if (st.half === 'upper') return bd?.key === d.key && bd.state.half === 'lower';
      return topSupport(below);
    default:
      return true;
  }
}

/** Autre moitié d'un bloc en deux parties : [x, y, z, numAttendu] ou null. */
function partnerOf(num, x, y, z) {
  const d = def(num);
  const st = d?.state;
  if (!st) return null;
  if (d.model === 'door' || d.model === 'mannequin') return st.half === 'lower' ? [x, y + 1, z] : [x, y - 1, z];
  if (d.model === 'cross' && st.half) return st.half === 'lower' ? [x, y + 1, z] : [x, y - 1, z];
  if (d.model === 'bed') {
    const [dx, , dz] = DIRS[st.facing];
    return st.part === 'foot' ? [x + dx, y, z + dz] : [x - dx, y, z - dz];
  }
  return null;
}
/** Partie « secondaire » d'un bloc double : ne lâche rien (l'objet vient de l'autre moitié). */
const secondary = (d) => ((d.model === 'door' || d.model === 'mannequin') && d.state.half === 'upper') || (d.model === 'bed' && d.state.part === 'head')
  || (d.model === 'cross' && d.state.half === 'upper');

/** Retire un bloc (sans support, ou moitié d'un bloc double) ; lâche son butin si besoin. */
function removeBlock(world, x, y, z, drops) {
  const num = world.getBlock(x, y, z);
  const d = def(num);
  // Un bloc immergé (algues) laisse son eau.
  const after = d?.waterlogged ? BLOCK.EAU : BLOCK.AIR;
  if (!world.setBlock(x, y, z, after)) return false;
  events.emit('block:break', { x, y, z, num, by: 'physics' });
  if (drops && !secondary(d)) {
    const p = currentPlayer();
    if (p && !p.creative && typeof p.spawnDrop === 'function') {
      for (const stack of blockDrops(num, null)) p.spawnDrop(x + 0.5, y + 0.5, z + 0.5, stack);
    }
  }
  return true;
}

const NEIGHBORS = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

/**
 * Après un changement en (x, y, z) : retire l'autre moitié d'un bloc double cassé, les blocs voisins
 * privés de support (en cascade) et met à jour les connexions. `broken` = numéro du bloc disparu.
 */
export function settleAround(world, x, y, z, broken = null, drops = true) {
  const queue = [];
  if (broken !== null) {
    const pp = partnerOf(broken, x, y, z);
    if (pp) {
      const other = world.getBlock(pp[0], pp[1], pp[2]);
      if (def(other)?.key === def(broken).key && def(other).model === def(broken).model && world.getBlock(x, y, z) !== broken) {
        if (removeBlock(world, pp[0], pp[1], pp[2], false)) queue.push(pp);
      }
    }
  }
  queue.push([x, y, z]);
  let guard = 0;
  while (queue.length && guard++ < 512) {
    const [cx, cy, cz] = queue.shift();
    updateConnectionsAround(world, cx, cy, cz);
    for (const [dx, dy, dz] of NEIGHBORS) {
      const nx = cx + dx, ny = cy + dy, nz = cz + dz;
      const n = world.getBlock(nx, ny, nz);
      if (isAir(n) || canSurvive(world, n, nx, ny, nz)) continue;
      if (removeBlock(world, nx, ny, nz, drops)) queue.push([nx, ny, nz]);
    }
  }
}

// Casse par le joueur (blockBroken) : tous les modèles passent par ici.
const onBroken = (ctx) => {
  remember(ctx);
  settleAround(ctx.world, ctx.x, ctx.y, ctx.z, ctx.num);
  // Butin qui dépend de l'état (les tables de butin ne voient que la clé) : dalle double = 2 dalles,
  // rampe d'escalier double = 2 rampes, couche de neige = une boule par couche.
  const d = def(ctx.num), p = ctx.player;
  if (!p || p.creative || typeof p.spawnDrop !== 'function') return;
  const extra = (d.model === 'slab' && d.state.type === 'double') || (d.model === 'railing' && d.state.double) ? blockDrops(ctx.num, p.heldItem)
    : d.model === 'layer' && d.state.layers > 1 && blockDrops(ctx.num, p.heldItem).length
      ? [{ id: 'boule_neige', count: d.state.layers - 1 }] : [];
  // Rampe d'escalier d'angle : une rampe de plus (et encore une si elle est aussi double).
  if (d.model === 'railing' && d.state.angle) extra.push(...blockDrops(ctx.num, p.heldItem));
  for (const stack of extra) p.spawnDrop(ctx.x + 0.5, ctx.y + 0.5, ctx.z + 0.5, stack);
};
for (const model of new Set(Array.from({ length: BLOCK_COUNT }, (_, i) => BLOCK_DEFS[i].model))) registerBreak(model, onBroken);

// Casse par autre chose (explosion, simulation) et pose : mêmes vérifications, idempotentes.
events.on('block:break', (e) => {
  const world = currentWorld();
  if (!world || e.by === 'physics') return;
  if (!isAir(world.getBlock(e.x, e.y, e.z)) && !isLiquid(world.getBlock(e.x, e.y, e.z))) return;
  settleAround(world, e.x, e.y, e.z, e.num, e.by === 'player');
});
events.on('block:place', (e) => {
  const world = currentWorld();
  if (world) updateConnectionsAround(world, e.x, e.y, e.z);
});

// --- Pose ---------------------------------------------------------------------------------------

/**
 * Écrit directement des blocs qui en remplacent un existant non remplaçable (dalle sur dalle) :
 * Player.placeBlock refuse d'écrire sur un bloc occupé, on fait donc la pose ici et on rend null.
 */
function placeDirect(ctx, writes) {
  const { world, player } = ctx;
  for (const w of writes) if (!world.setBlock(w.x, w.y, w.z, w.num)) return null;
  for (const w of writes) events.emit('block:place', { x: w.x, y: w.y, z: w.z, num: w.num, by: 'player' });
  if (player && !player.creative && player.inventory) player.inventory.removeFrom(player.selected, 1);
  return null;
}

const one = (ctx, num) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num }];
const placed = (ctx, num) => (canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z) ? one(ctx, num) : null);
/** Moitié haute visée (clic sur le haut d'une face latérale, ou sous un bloc). */
const upperHalf = (ctx) => ctx.face?.y < 0 || (!ctx.face?.y && ctx.hit?.y > 0.5);

registerPlacement('slab', (ctx) => {
  remember(ctx);
  const { world } = ctx;
  // Dalle posée sur la dalle visée (même matière) : dalle double.
  const t = ctx.target && world.getBlock(ctx.target.x, ctx.target.y, ctx.target.z);
  const tdef = def(t);
  if (tdef?.key === def(ctx.num).key && tdef.state.type !== 'double'
    && ((tdef.state.type === 'bottom' && ctx.face?.y > 0) || (tdef.state.type === 'top' && ctx.face?.y < 0))) {
    return placeDirect(ctx, [{ ...ctx.target, num: withState(t, { type: 'double' }) }]);
  }
  // Dalle posée dans une case qui contient déjà une demi-dalle de la même matière.
  const here = world.getBlock(ctx.x, ctx.y, ctx.z);
  if (def(here)?.key === def(ctx.num).key && def(here).state.type !== 'double') {
    return placeDirect(ctx, [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(here, { type: 'double' }) }]);
  }
  return one(ctx, withState(ctx.num, { type: upperHalf(ctx) ? 'top' : 'bottom' }));
});

// Postes de travail (table de forge, de cartographie, d'archerie, métier à tisser) : façade vers le joueur ;
// on bute sur l'enveloppe du modèle.
for (const model of ['smithing', 'cartography', 'fletching', 'loom', 'alembic', 'jukebox']) {
  registerPlacement(model, (ctx) => {
    remember(ctx);
    return one(ctx, withState(ctx.num, { facing: OPPOSITE[lookFacing(ctx.yaw)] }));
  });
  const hull = (n) => {
    const bs = modelBoxes(def(n));
    const h = [1, 1, 1, 0, 0, 0];
    for (const b of bs) for (let i = 0; i < 3; i++) { h[i] = Math.min(h[i], b[i]); h[i + 3] = Math.max(h[i + 3], b[i + 3]); }
    return [h];
  };
  registerShape(model, { collision: hull, selection: hull });
}
// Composteur : un bac plein (on marche sur ses bords, on vise tout le bloc).
registerShape('composter', { collision: () => [[0, 0, 0, 1, 1, 1]], selection: () => [[0, 0, 0, 1, 1, 1]] });
// Cartographie, archerie : clic droit = le poste s'anime (render/stationAnimations.js). Le métier à tisser
// a son écran (src/gameplay/stations.js) et s'anime à la fermeture, quand on y a tissé une bannière.
for (const key of ['table_cartographie', 'table_archerie']) {
  registerUse(key, ({ world, x, y, z, num }) => {
    events.emit('station:play', { x, y, z, num, world });
    return true;
  });
}

// Établi : tiroir et presse du côté du joueur.
registerPlacement('workbench', (ctx) => {
  remember(ctx);
  return one(ctx, withState(ctx.num, { facing: OPPOSITE[lookFacing(ctx.yaw)] }));
});

// Pose : façade vers le joueur. À côté d'un coffre seul de la même sorte, tourné pareil, les deux
// s'assemblent en double coffre (pas accroupi ; jamais pour le coffre d'Ελίζ, qui n'a pas d'état `type`).
registerPlacement('chest', (ctx) => {
  remember(ctx);
  const facing = OPPOSITE[lookFacing(ctx.yaw)];
  const num = withState(ctx.num, { facing });
  if (!def(num).base.states?.type || ctx.player?.sneaking) return one(ctx, num);
  const r = { n: [1, 0], e: [0, 1], s: [-1, 0], w: [0, -1] }[facing];
  for (const [sign, mine, theirs] of [[1, 'left', 'right'], [-1, 'right', 'left']]) {
    const x = ctx.x + r[0] * sign, z = ctx.z + r[1] * sign;
    const other = ctx.world?.getBlock(x, ctx.y, z);
    const od = def(other);
    if (od?.key === def(num).key && od.state.facing === facing && od.state.type === 'single') {
      return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(num, { type: mine }) }, { x, y: ctx.y, z, num: withState(other, { type: theirs }), restate: true }];
    }
  }
  return one(ctx, num);
});

// Moitié d'un double coffre dont la jumelle a disparu (cassée, déplacée) : redevient un coffre seul.
registerNeighborUpdate('chest', ({ world, x, y, z, num }) => {
  const p = chestPartner(def(num));
  if (!p) return;
  const o = def(world.getBlock(x + p[0], y, z + p[1]));
  const back = chestPartner(o);
  if (o?.key === def(num).key && back && back[0] === -p[0] && back[1] === -p[1]) return;
  world.setBlock(x, y, z, withState(num, { type: 'single' }));
});

registerPlacement('stairs', (ctx) => {
  remember(ctx);
  return one(ctx, withState(ctx.num, { facing: lookFacing(ctx.yaw), half: upperHalf(ctx) ? 'top' : 'bottom' }));
});

registerPlacement('door', (ctx) => {
  remember(ctx);
  const { world, x, y, z } = ctx;
  if (!freeAt(world, x, y + 1, z) || !topSupport(world.getBlock(x, y - 1, z))) return null;
  const facing = lookFacing(ctx.yaw);
  // Gonds du côté de la moitié de bloc visée ; à côté d'une porte, on fait une porte double.
  const right = { n: [1, 0], e: [0, 1], s: [-1, 0], w: [0, -1] }[facing];
  const hx = ctx.hit?.x ?? 0.5, hz = ctx.hit?.z ?? 0.5;
  const side = right[0] * (hx - 0.5) + right[1] * (hz - 0.5);
  let hinge = side > 0 ? 'right' : 'left';
  const leftN = world.getBlock(x - right[0], y, z - right[1]);
  const rightN = world.getBlock(x + right[0], y, z + right[1]);
  if (def(leftN)?.model === 'door' && def(leftN).state.facing === facing) hinge = 'right';
  else if (def(rightN)?.model === 'door' && def(rightN).state.facing === facing) hinge = 'left';
  const lower = withState(ctx.num, { facing, hinge, half: 'lower', open: false });
  return [{ x, y, z, num: lower }, { x, y: y + 1, z, num: withState(lower, { half: 'upper' }) }];
});

registerPlacement('trapdoor', (ctx) => {
  remember(ctx);
  const side = faceName(ctx.face);
  const facing = side ?? OPPOSITE[lookFacing(ctx.yaw)];
  return one(ctx, withState(ctx.num, { facing, half: upperHalf(ctx) ? 'top' : 'bottom', open: false }));
});

registerPlacement('fence_gate', (ctx) => {
  remember(ctx);
  return one(ctx, withState(ctx.num, { facing: lookFacing(ctx.yaw), open: false }));
});

for (const model of ['fence', 'wall', 'pane']) {
  registerPlacement(model, (ctx) => {
    remember(ctx);
    return one(ctx, connectedState(ctx.world, ctx.num, ctx.x, ctx.y, ctx.z));
  });
}

registerPlacement('torch', (ctx) => {
  remember(ctx);
  const side = faceName(ctx.face);
  const tries = side ? [side, 'floor'] : ctx.face?.y > 0 ? ['floor'] : [];
  for (const facing of tries) {
    const num = withState(ctx.num, { facing });
    if (canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z)) return one(ctx, num);
  }
  return null;
});

for (const model of ['ladder', 'vine']) {
  registerPlacement(model, (ctx) => {
    remember(ctx);
    // Contre la face visée ; sinon (clic sur un dessus), contre le bloc devant le joueur.
    const side = faceName(ctx.face);
    const tries = side ? [side] : [OPPOSITE[lookFacing(ctx.yaw)], ...DIR_NAMES];
    for (const facing of tries) {
      const num = withState(ctx.num, { facing });
      if (canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z)) return one(ctx, num);
    }
    return null;
  });
}

registerPlacement('bed', (ctx) => {
  remember(ctx);
  const { world, x, y, z } = ctx;
  const facing = lookFacing(ctx.yaw);
  const [dx, , dz] = DIRS[facing];
  if (!freeAt(world, x + dx, y, z + dz)) return null;
  if (!topSupport(world.getBlock(x, y - 1, z)) || !topSupport(world.getBlock(x + dx, y - 1, z + dz))) return null;
  const foot = withState(ctx.num, { facing, part: 'foot' });
  return [{ x, y, z, num: foot }, { x: x + dx, y, z: z + dz, num: withState(foot, { part: 'head' }) }];
});

registerPlacement('layer', (ctx) => {
  remember(ctx);
  // Neige sur neige : une couche de plus (la couche visée est remplaçable, la case est la sienne).
  const here = ctx.world.getBlock(ctx.x, ctx.y, ctx.z);
  if (def(here)?.key === def(ctx.num).key) {
    const l = def(here).state.layers;
    if (l < 8) return one(ctx, withState(here, { layers: l + 1 }));
    return null;
  }
  return placed(ctx, ctx.num);
});

registerPlacement('cross', (ctx) => {
  remember(ctx);
  const d = def(ctx.num);
  if (d.base.states?.half) {
    const lower = withState(ctx.num, { half: 'lower' });
    if (!freeAt(ctx.world, ctx.x, ctx.y + 1, ctx.z) || !canSurvive(ctx.world, lower, ctx.x, ctx.y, ctx.z)) return null;
    return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: lower }, { x: ctx.x, y: ctx.y + 1, z: ctx.z, num: withState(lower, { half: 'upper' }) }];
  }
  if (d.waterlogged && !isLiquid(ctx.world.getBlock(ctx.x, ctx.y, ctx.z))) return null; // algues : sous l'eau
  return placed(ctx, ctx.num);
});
for (const model of ['crop', 'cactus', 'bamboo', 'pole']) registerPlacement(model, (ctx) => { remember(ctx); return placed(ctx, ctx.num); });

registerPlacement('lily', (ctx) => {
  remember(ctx);
  // Le rayon de visée traverse l'eau : viser le fond pose le nénuphar à la surface.
  const { world } = ctx;
  let y = ctx.y;
  while (isLiquid(world.getBlock(ctx.x, y, ctx.z)) && y < ctx.y + 32) y++;
  if (!isAir(world.getBlock(ctx.x, y, ctx.z))) return null;
  const pos = { ...ctx, y };
  return canSurvive(world, ctx.num, ctx.x, y, ctx.z) ? one(pos, ctx.num) : null;
});

registerPlacement('rail', (ctx) => {
  remember(ctx);
  const facing = lookFacing(ctx.yaw);
  const fallback = facing === 'n' || facing === 's' ? 'ns' : 'ew';
  const num = withState(ctx.num, { shape: railShape(ctx.world, ctx.x, ctx.y, ctx.z, fallback) });
  return canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z) ? one(ctx, num) : null;
});
registerShape('rail', { selection: (n) => [[0, 0, 0, 1, def(n)?.state.shape?.[0] === 'a' ? 0.5 : 0.125, 1]] });

registerPlacement('lantern', (ctx) => {
  remember(ctx);
  const hanging = withState(ctx.num, { hanging: true });
  const standing = withState(ctx.num, { hanging: false });
  const order = ctx.face?.y < 0 ? [hanging, standing] : [standing, hanging];
  for (const num of order) if (canSurvive(ctx.world, num, ctx.x, ctx.y, ctx.z)) return one(ctx, num);
  return null;
});

// Cubes : bûches et bottes de foin dans l'axe de la face visée ; on retient aussi le monde (événements).
registerPlacement('cube', (ctx) => {
  remember(ctx);
  if (!def(ctx.num).base.states?.axis) return one(ctx, ctx.num);
  const axis = ctx.face?.x ? 'x' : ctx.face?.z ? 'z' : 'y';
  return one(ctx, withState(ctx.num, { axis }));
});

// --- Usage (clic droit) ---------------------------------------------------------------------------

function toggle(ctx, extra = {}) {
  remember(ctx);
  const { world, x, y, z, num } = ctx;
  const open = !def(num).state.open;
  const next = withState(num, { open, ...extra });
  world.setBlock(x, y, z, next);
  const pp = def(num).model === 'door' ? partnerOf(num, x, y, z) : null;
  if (pp) {
    const other = world.getBlock(pp[0], pp[1], pp[2]);
    if (def(other)?.key === def(num).key) world.setBlock(pp[0], pp[1], pp[2], withState(other, { open, ...extra }));
  }
  events.emit('block:use', { x, y, z, num: next, open });
  return true;
}

registerUse('door', (ctx) => toggle(ctx));
registerUse('trapdoor', (ctx) => toggle(ctx));
registerUse('fence_gate', (ctx) => {
  // Un portillon s'ouvre en s'écartant du joueur.
  const d = def(ctx.num);
  if (d.state.open) return toggle(ctx);
  const look = lookFacing(ctx.player?.yaw ?? 0);
  const facing = look === OPPOSITE[d.state.facing] ? look : d.state.facing;
  return toggle(ctx, { facing });
});

export { FULL };
