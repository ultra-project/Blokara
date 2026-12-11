// Marteau : il mine comme une pioche (mêmes blocs, même niveau requis, voir `mines` dans items.json),
// mais chaque bloc cassé emporte les huit autour de lui : un carré de 3 × 3 dans le plan de la face
// visée (un mur si l'on frappe devant soi, le sol ou le plafond si l'on frappe en bas ou en haut).
//
// Règles du carré (les voisins, le bloc visé suit les règles habituelles) :
//  - seulement si le bloc visé se mine à la pioche (frapper de la terre ne casse que la terre) ;
//  - un voisin part s'il se mine à la pioche, si le marteau peut le récolter (niveau suffisant) et
//    s'il n'est pas beaucoup plus dur que le bloc visé : l'obsidienne voisine d'une pierre reste ;
//  - jamais un conteneur (coffre, fourneau…), un poste ou un bloc à modèle (enclume, lanterne…) ;
//  - accroupi, le marteau ne casse que le bloc visé (pour tailler finement).
// Module pur (sans Three.js) : testé sans navigateur.
import { BLOCK_DEFS } from '../world/blocks.js';
import { MIN_Y, MAX_Y } from '../world/constants.js';
import { canHarvest, miningType } from './crafting.js';
import { CONTAINER_TYPES } from './BlockEntities.js';

/** L'objet est-il un marteau (outil qui casse une zone) ? */
export const isHammer = (item) => (item?.tool?.area ?? 0) > 0;

/** Un voisin plus dur que `HARDNESS_FACTOR` × (bloc visé) + `HARDNESS_MARGIN` résiste au coup. */
export const HARDNESS_FACTOR = 2;
export const HARDNESS_MARGIN = 1;

/** Axe de la normale d'une face (le plus marqué), 'y' par défaut. */
export function faceAxis(normal) {
  if (!normal) return 'y';
  const ax = Math.abs(normal.x ?? 0), ay = Math.abs(normal.y ?? 0), az = Math.abs(normal.z ?? 0);
  if (ax === 0 && ay === 0 && az === 0) return 'y';
  if (ax >= ay && ax >= az) return 'x';
  return ay >= az ? 'y' : 'z';
}

/**
 * Cases du carré de rayon `r` autour de `pos`, dans le plan de la face de normale `normal`, sans la
 * case du centre. Chaque case porte `du`, `dv` (décalage dans le plan) et `ring` (0 : arête qui touche
 * le centre, 1 : coin…) ; triées du centre vers les coins (ordre de l'onde de choc).
 */
export function hammerSquare(pos, normal, r = 1) {
  const axis = faceAxis(normal);
  const [u, v] = axis === 'x' ? ['y', 'z'] : axis === 'y' ? ['x', 'z'] : ['x', 'y'];
  const out = [];
  for (let a = -r; a <= r; a++) {
    for (let b = -r; b <= r; b++) {
      if (!a && !b) continue;
      const p = { x: pos.x, y: pos.y, z: pos.z };
      p[u] += a;
      p[v] += b;
      out.push({ ...p, du: a, dv: b, ring: Math.abs(a) + Math.abs(b) - 1 });
    }
  }
  return out.sort((p, q) => p.ring - q.ring);
}

/** Le marteau `item` emporte-t-il le bloc `id` voisin d'un bloc visé `centerId` ? */
export function hammerTakes(id, centerId, item) {
  const def = BLOCK_DEFS[id], center = BLOCK_DEFS[centerId];
  if (!id || !def || !center || def.hardness < 0) return false;
  if (!def.tool || def.tool !== miningType(item?.tool)) return false;
  if (CONTAINER_TYPES[id] || def.keepsContents || def.layer === 'liquid') return false;
  if (def.model && def.model !== 'cube') return false;
  if (!canHarvest(id, item)) return false;
  return def.hardness <= center.hardness * HARDNESS_FACTOR + HARDNESS_MARGIN;
}

/**
 * Voisins que le coup de marteau emporte avec le bloc visé : [{ x, y, z, num, du, dv, ring }].
 * Vide si l'objet n'est pas un marteau, si le joueur est accroupi ou si le bloc visé ne se mine pas
 * à la pioche.
 */
export function hammerTargets(world, pos, normal, centerId, item, { sneaking = false } = {}) {
  if (!isHammer(item) || sneaking || !pos) return [];
  const center = BLOCK_DEFS[centerId];
  if (!center || center.tool !== miningType(item.tool)) return [];
  const out = [];
  for (const p of hammerSquare(pos, normal, item.tool.area)) {
    if (p.y <= MIN_Y || p.y > MAX_Y) continue; // le fond du monde reste intact
    const num = world.getBlock(p.x, p.y, p.z);
    if (hammerTakes(num, centerId, item)) out.push({ ...p, num });
  }
  return out;
}
