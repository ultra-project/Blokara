// Colonnes de bulles du sable des âmes : sous l'eau, le sable des âmes souffle sans fin un geyser de
// bulles jusqu'à la surface. Ce qui s'y trouve est porté vers le haut (joueur, créatures, objets),
// et le joueur y reprend son souffle. Les bulles elles-mêmes : render/bubbleColumns.js.
// Logique pure (sans rendu), testée sous Node.
import { BLOCK_DEFS, BLOCK_COUNT } from './blocks.js';

/** Hauteur d'eau maximale d'une colonne (le mailleur suit la même limite). */
export const MAX_COLUMN = 160;
/** Vitesse de montée visée dans la colonne (blocs/s) ; accroupi, on y monte plus doucement. */
export const COLUMN_RISE = 6.2;
export const COLUMN_RISE_SNEAK = 2.4;
/** Prise de la colonne (1/s) : la vitesse rejoint la montée visée en ~0,2 s. */
const GRIP = 5;

const VENT = new Uint8Array(BLOCK_COUNT);
const POOL = new Uint8Array(BLOCK_COUNT);
for (const d of BLOCK_DEFS) {
  VENT[d.num] = d.key === 'sable_ames' || d.key === 'event_bulles' || d.key === 'event_hydrothermal' ? 1 : 0;
  POOL[d.num] = d.liquid && d.layer !== 'lava' ? 1 : 0;
}

/**
 * Le bloc d'eau (x, y, z) est-il dans une colonne de bulles ? Retourne sa hauteur au-dessus du sable
 * des âmes (1 = juste au-dessus), ou 0 si la cellule n'est pas de l'eau franche ou si l'eau ne descend
 * pas, sans interruption, jusqu'à un sable des âmes.
 * @param get (x, y, z) → numéro de bloc
 */
export function soulColumnDepth(get, x, y, z) {
  if (POOL[get(x, y, z)] !== 1) return 0;
  for (let d = 1; d <= MAX_COLUMN; d++) {
    const id = get(x, y - d, z);
    if (POOL[id] === 1) continue;
    return VENT[id] === 1 ? d : 0;
  }
  return 0;
}

/** Vitesse verticale après `dt` secondes dans la colonne (rejoint la montée visée, sans à-coup). */
export function columnLift(vy, dt, target = COLUMN_RISE) {
  return vy + (target - vy) * Math.min(1, dt * GRIP);
}
