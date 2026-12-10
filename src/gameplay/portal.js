// Portail de la Fournaise (cahier des charges §3.6) : cadre d'obsidienne de 4×5 (intérieur 2×3)
// jusqu'à 23×23, allumé au briquet ; casser un bloc du cadre éteint tout le portail.
// Fonctions pures sur un objet monde { getBlock(x,y,z), setBlock(x,y,z,num) } : testables sous Node.
import { BLOCK, BLOCK_DEFS, withState, stateOf } from '../world/blocks.js';
import { registerNeighborUpdate, registerShape, registerUse } from '../world/behaviors.js';

export const MIN_W = 2, MIN_H = 3, MAX_INNER = 21;

/**
 * Types de portails : cadre, bloc de portail, dimension visée. La Fournaise s'ouvre avec un cadre
 * d'obsidienne et un briquet ; Élise avec un cadre de bibliothèques et un marteau de juge.
 */
export const PORTAL_TYPES = {
  fournaise: { key: 'portail_fournaise', frame: BLOCK.OBSIDIENNE, portal: BLOCK.PORTAIL_FOURNAISE, dimension: 'fournaise' },
  elise: { key: 'portail_elise', frame: BLOCK.BIBLIOTHEQUE, portal: BLOCK.PORTAIL_ELISE, dimension: 'elise' },
};
const FOURNAISE = PORTAL_TYPES.fournaise;
const isAnyPortal = (n) => BLOCK_DEFS[n]?.model === 'portal';
const isFillable = (n) => n === BLOCK.AIR || BLOCK_DEFS[n]?.key === 'feu' || isAnyPortal(n);
/** Type de portail d'un bloc (ou null). */
export function portalTypeOf(num) {
  const key = BLOCK_DEFS[num]?.key;
  return Object.values(PORTAL_TYPES).find((t) => t.key === key) ?? null;
}

/**
 * Cherche un cadre valide qui contient la case (x, y, z), dans le plan `axis` ('x' : le portail
 * s'étend en X, 'z' : en Z). Rend { axis, x0, y0, z0, w, h } (coin bas de l'intérieur) ou null.
 */
export function findFrame(world, x, y, z, axis, T = FOURNAISE) {
  const isObsidian = (n) => n === T.frame;
  if (!isFillable(world.getBlock(x, y, z))) return null;
  const dx = axis === 'x' ? 1 : 0, dz = axis === 'z' ? 1 : 0;
  // Descendre jusqu'au bas de l'intérieur.
  let by = y;
  for (let i = 0; i < MAX_INNER && isFillable(world.getBlock(x, by - 1, z)); i++) by--;
  if (!isObsidian(world.getBlock(x, by - 1, z))) return null;
  // Aller au bord gauche de l'intérieur.
  let lx = x, lz = z;
  for (let i = 0; i < MAX_INNER && isFillable(world.getBlock(lx - dx, by, lz - dz)); i++) { lx -= dx; lz -= dz; }
  if (!isObsidian(world.getBlock(lx - dx, by, lz - dz))) return null;
  // Largeur.
  let w = 0;
  while (w <= MAX_INNER && isFillable(world.getBlock(lx + dx * w, by, lz + dz * w))) w++;
  if (w < MIN_W || w > MAX_INNER || !isObsidian(world.getBlock(lx + dx * w, by, lz + dz * w))) return null;
  // Hauteur : colonne de gauche.
  let h = 0;
  while (h <= MAX_INNER && isFillable(world.getBlock(lx, by + h, lz))) h++;
  if (h < MIN_H || h > MAX_INNER) return null;
  // Vérifie tout l'intérieur et tout le cadre (coins exclus).
  for (let i = 0; i < w; i++) {
    const cx = lx + dx * i, cz = lz + dz * i;
    if (!isObsidian(world.getBlock(cx, by - 1, cz)) || !isObsidian(world.getBlock(cx, by + h, cz))) return null;
    for (let j = 0; j < h; j++) if (!isFillable(world.getBlock(cx, by + j, cz))) return null;
  }
  for (let j = 0; j < h; j++) {
    if (!isObsidian(world.getBlock(lx - dx, by + j, lz - dz))) return null;
    if (!isObsidian(world.getBlock(lx + dx * w, by + j, lz + dz * w))) return null;
  }
  return { axis, x0: lx, y0: by, z0: lz, w, h };
}

// Pendant le remplissage, les blocs posés n'ont pas encore tous leurs voisins de portail :
// on suspend la vérification « portail ouvert → extinction ».
let filling = false;

/** Remplit l'intérieur du cadre de blocs de portail. */
export function fillFrame(world, f, T = FOURNAISE) {
  const num = withState(T.portal, { axis: f.axis });
  const dx = f.axis === 'x' ? 1 : 0, dz = f.axis === 'z' ? 1 : 0;
  filling = true;
  try {
    for (let i = 0; i < f.w; i++) for (let j = 0; j < f.h; j++) world.setBlock(f.x0 + dx * i, f.y0 + j, f.z0 + dz * i, num);
  } finally {
    filling = false;
  }
}

// Animation d'ouverture (render/portalOpening.js) : quand elle est branchée, l'allumage par le joueur
// lui confie le cadre ; elle joue la cinématique puis remplit le portail elle-même (openFrame).
let opener = null;
/** Branche (ou débranche avec null) l'animation d'ouverture : fn({ world, frame, type, player, at }) → bool. */
export function setPortalOpener(fn) { opener = fn; }

/** Remplit un cadre après son animation, s'il est encore entier (le joueur a pu le casser entre-temps). */
export function openFrame(world, f, T = FOURNAISE) {
  const dx = f.axis === 'x' ? 1 : 0, dz = f.axis === 'z' ? 1 : 0;
  const cx = f.x0 + dx * Math.floor(f.w / 2), cz = f.z0 + dz * Math.floor(f.w / 2);
  const now = findFrame(world, cx, f.y0, cz, f.axis, T);
  if (!now) return null;
  fillFrame(world, now, T);
  return now;
}

/**
 * Allumage par le joueur : cherche le cadre comme tryLight, puis laisse l'animation d'ouverture s'en
 * charger si elle est branchée (sinon remplissage immédiat). Rend le cadre ou null.
 */
export function lightByPlayer(world, x, y, z, T, player) {
  const f = findFrame(world, x, y, z, 'x', T) ?? findFrame(world, x, y, z, 'z', T);
  if (!f) return null;
  if (!opener?.({ world, frame: f, type: T, player, at: { x, y, z } })) fillFrame(world, f, T);
  return f;
}

/** Allume un portail dont l'intérieur contient (x, y, z). Rend le cadre allumé ou null. */
export function tryLight(world, x, y, z, T = FOURNAISE) {
  const f = findFrame(world, x, y, z, 'x', T) ?? findFrame(world, x, y, z, 'z', T);
  if (f) fillFrame(world, f, T);
  return f;
}

/**
 * Construit un portail de 4×5 dont l'intérieur bas-gauche est en (x, y, z), avec une plateforme
 * d'obsidienne de chaque côté et de l'air autour (arrivée dans un monde sans portail proche).
 */
export function buildPortal(world, x, y, z, axis = 'x', T = FOURNAISE) {
  filling = true;
  try {
    return buildPortalInner(world, x, y, z, axis, T);
  } finally {
    filling = false;
  }
}

function buildPortalInner(world, x, y, z, axis, T) {
  const dx = axis === 'x' ? 1 : 0, dz = axis === 'z' ? 1 : 0;
  const px = dz, pz = dx; // perpendiculaire
  for (let i = -1; i <= 2; i++) {
    for (let j = -1; j <= 3; j++) {
      const bx = x + dx * i, bz = z + dz * i;
      const frame = i === -1 || i === 2 || j === -1 || j === 3;
      // Dégage l'air devant et derrière, pose la plateforme dessous.
      for (const side of [-1, 1]) {
        const sx = bx + px * side, sz = bz + pz * side;
        if (j === -1) world.setBlock(sx, y - 1, sz, T.frame);
        else if (j <= 2) world.setBlock(sx, y + j, sz, BLOCK.AIR);
      }
      world.setBlock(bx, y + j, bz, frame ? T.frame : BLOCK.AIR);
    }
  }
  const f = { axis, x0: x, y0: y, z0: z, w: 2, h: 3 };
  fillFrame(world, f, T);
  return f;
}

/**
 * Cherche un bloc de portail dans un rayon horizontal autour de (x, z), dans les chunks chargés.
 * Rend { x, y, z } du bloc de portail le plus bas et le plus proche, ou null.
 */
export function findNearbyPortal(world, x, z, radius, minY, maxY, T = FOURNAISE) {
  const isPortal = (n) => n >= T.portal && n < T.portal + 2;
  let best = null, bestD = Infinity;
  for (let bx = Math.floor(x - radius); bx <= x + radius; bx++) {
    for (let bz = Math.floor(z - radius); bz <= z + radius; bz++) {
      const d2 = (bx - x) ** 2 + (bz - z) ** 2;
      if (d2 > radius * radius || d2 >= bestD) continue;
      for (let y = minY; y <= maxY; y++) {
        if (isPortal(world.getBlock(bx, y, bz)) && !isPortal(world.getBlock(bx, y - 1, bz))) {
          best = { x: bx, y, z: bz };
          bestD = d2;
          break;
        }
      }
    }
  }
  return best;
}

/**
 * Emplacement sûr pour construire un portail près de (x, z) : sol solide, 4 de large × 4 de haut
 * libres au-dessus (air), pas de lave. Rend { x, y, z, axis } ou null.
 */
export function findPortalSite(world, x, z, minY, maxY, radius = 16) {
  const solid = (n) => BLOCK_DEFS[n]?.solid && BLOCK_DEFS[n].fullCube;
  for (let r = 0; r <= radius; r += 2) {
    for (let a = 0; a < Math.max(1, r * 4); a++) {
      const ang = (a / Math.max(1, r * 4)) * Math.PI * 2;
      const bx = Math.round(x + Math.cos(ang) * r), bz = Math.round(z + Math.sin(ang) * r);
      for (let y = maxY - 5; y >= minY + 1; y--) {
        let ok = true;
        for (let i = -1; i <= 2 && ok; i++) {
          if (!solid(world.getBlock(bx + i, y - 1, bz))) ok = false;
          for (let j = 0; j <= 3 && ok; j++) if (world.getBlock(bx + i, y + j, bz) !== BLOCK.AIR) ok = false;
        }
        if (ok) return { x: bx, y, z: bz, axis: 'x' };
      }
    }
  }
  return null;
}

// --- Comportement des blocs ----------------------------------------------------------------

// Plan vertical mince au milieu du bloc, orienté selon l'axe.
registerShape('portal', {
  collision: () => [],
  selection: (n) => (stateOf(n).axis === 'z' ? [[0.375, 0, 0, 0.625, 1, 1]] : [[0, 0, 0.375, 1, 1, 0.625]]),
});

// Un voisin a changé : si le portail n'est plus fermé dans son plan, il s'éteint (et ses voisins
// de portail suivent par notifications successives).
for (const T of Object.values(PORTAL_TYPES)) {
  registerNeighborUpdate(T.key, ({ world, x, y, z, num }) => {
    if (filling) return;
    const axis = stateOf(num).axis;
    const dx = axis === 'x' ? 1 : 0, dz = axis === 'z' ? 1 : 0;
    const ok = (n) => n === T.frame || BLOCK_DEFS[n]?.key === T.key;
    const neighbors = [
      world.getBlock(x, y - 1, z), world.getBlock(x, y + 1, z),
      world.getBlock(x - dx, y, z - dz), world.getBlock(x + dx, y, z + dz),
    ];
    if (!neighbors.every(ok)) world.setBlock(x, y, z, BLOCK.AIR);
  });
}

// Clic droit sur une bibliothèque avec le marteau de juge : ouvre le portail d'Élise.
registerUse('bibliotheque', ({ world, player }) => {
  const item = player?.heldItem;
  if (item?.kind !== 'gavel' || !player.target) return false;
  const p = player.target.pos.clone().add(player.target.normal);
  if (!lightByPlayer(world, p.x, p.y, p.z, PORTAL_TYPES.elise, player)) return false;
  player.useDurability?.(player.selected, 1);
  return true;
});

// Clic droit sur de l'obsidienne avec un briquet : allume le portail devant la face visée.
registerUse('obsidienne', ({ world, player }) => {
  const item = player?.heldItem;
  if (item?.kind !== 'igniter' || !player.target) return false;
  const p = player.target.pos.clone().add(player.target.normal);
  if (!lightByPlayer(world, p.x, p.y, p.z, FOURNAISE, player)) return false;
  player.useDurability?.(player.selected, 1);
  return true;
});
