// Inflammabilité des blocs : ce qui prend feu, à quelle vitesse, et en combien de temps ça se consume.
//
// Deux nombres par bloc (0 = ininflammable), sur une échelle de 0 à 100 :
//   catch : facilité avec laquelle une flamme voisine s'accroche à côté du bloc (herbes sèches,
//           feuilles et laine s'embrasent vite ; un tronc plein met longtemps à prendre) ;
//   burn  : vitesse à laquelle le feu dévore le bloc (la paille part en quelques secondes, une
//           bûche brûle longtemps avant de s'effondrer).
// Les valeurs suivent la réalité : bois massif lent, bois débité moyen, fibres et feuillages rapides.
import { BLOCK_COUNT, BLOCK_DEFS } from './blocks.js';

/** Essences et matières végétales reconnues dans les clés des blocs en bois. */
const WOODY = /(chene|epicea|bouleau|acajou|acacia|cerisier|bambou|mangrove|paletuvier|bois|planche)/;
/** Blocs sans motif bois qui brûlent quand même. */
const EXTRA = {
  bois_laque: [5, 20], paroi_papier: [30, 60], bloc_charbon: [5, 5], botte_foin: [60, 20],
  tonneau: [5, 20], composteur: [5, 20], cible: [15, 20], lit_paille: [60, 60], echafaudage: [60, 60],
  bambou: [60, 60], dynamite: [15, 100], baril_poudre: [15, 100], nitroglycerine: [15, 100], charge_plastique: [5, 60],
  bombe_sous_munitions: [5, 40], bombe_atomique: [5, 20], bibliotheque: [30, 20], bibliotheque_sculptee: [30, 20],
  etabli: [5, 20], metier_a_tisser: [5, 20], table_cartographie: [5, 20], table_archerie: [5, 20], pupitre: [30, 20],
  bloc_mousse: [15, 60], tapis_mousse_pale: [60, 100], feuille_pluie_grande: [60, 100],
};

function flammabilityOf(d) {
  if (!d || d.liquid || d.key === 'air') return null;
  if (EXTRA[d.key]) return EXTRA[d.key];
  if (d.waterlogged) return null;
  const p = d.pattern, m = d.model;
  if (p === 'leaves') return [30, 60];
  if (p === 'wool') return [30, 60];
  if (p === 'bed') return [20, 60];
  if (p === 'bookshelf') return [30, 20];
  if (p === 'log' && m === 'cube') return [5, 5];
  if (p === 'planks' && m !== 'rail') return [5, 20];
  if (p === 'door' && WOODY.test(d.key)) return [5, 20];
  if (p === 'plant' && (m === 'cross' || m === 'vine')) return /cristal|corail|gorgone|concretion|soufre/.test(d.key) ? null : [60, 100];
  if (m === 'crop' && d.key !== 'culture_verrue_ardente') return [60, 100];
  return null;
}

/** Facilité d'embrasement (0..100) par numéro de bloc. */
export const CATCH = new Uint8Array(BLOCK_COUNT);
/** Vitesse de combustion (0..100) par numéro de bloc. */
export const BURN = new Uint8Array(BLOCK_COUNT);
for (let n = 0; n < BLOCK_COUNT; n++) {
  const f = flammabilityOf(BLOCK_DEFS[n]);
  if (f) { CATCH[n] = f[0]; BURN[n] = f[1]; }
}

export const isFlammable = (num) => num > 0 && CATCH[num] > 0;

/** Plus forte facilité d'embrasement parmi les 6 voisins de (x, y, z) (0 = rien ne peut brûler). */
export function neighbourCatch(world, x, y, z) {
  let best = 0;
  const g = (dx, dy, dz) => { const n = world.getBlock(x + dx, y + dy, z + dz); if (n > 0 && CATCH[n] > best) best = CATCH[n]; };
  g(0, -1, 0); g(0, 1, 0); g(1, 0, 0); g(-1, 0, 0); g(0, 0, 1); g(0, 0, -1);
  return best;
}
