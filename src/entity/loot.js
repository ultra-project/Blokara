// Tables de butin des créatures (cahier des charges §8.1 à §8.3).
import { woolItem } from './species.js';

export const LOOT = {
  vache: [{ id: 'cuir', min: 0, max: 2 }, { id: 'boeuf_cru', min: 1, max: 3 }],
  cochon: [{ id: 'porc_cru', min: 1, max: 3 }],
  mouton: [{ id: 'laine_blanche', min: 1, max: 1 }, { id: 'mouton_cru', min: 1, max: 2 }],
  poulet: [{ id: 'plume', min: 0, max: 2 }, { id: 'poulet_cru', min: 1, max: 1 }],
  lapin: [{ id: 'peau_lapin', min: 0, max: 1 }, { id: 'lapin_cru', min: 0, max: 1 }, { id: 'patte_lapin', min: 1, max: 1, chance: 0.1 }],
  chevre: [{ id: 'cuir', min: 0, max: 1 }],
  renard: [],
  perroquet: [{ id: 'plume', min: 1, max: 2 }],
  tortue: [{ id: 'ecaille_tortue', min: 0, max: 1 }],
  poisson: [{ id: 'morue_crue', min: 1, max: 1 }],
  calmar: [{ id: 'poche_encre', min: 1, max: 3 }],
  chauve_souris: [],
  villageois: [],
  loup: [],
  ours_polaire: [{ id: 'morue_crue', min: 0, max: 2 }],
  zombie: [{ id: 'chair_putrefiee', min: 0, max: 2 }],
  squelette: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }],
  araignee: [{ id: 'ficelle', min: 0, max: 2 }, { id: 'oeil_araignee', min: 1, max: 1, chance: 0.33 }],
  rampeur: [{ id: 'poudre_a_canon', min: 0, max: 2 }],
  slime: [{ id: 'boule_slime', min: 0, max: 2 }],
};

/**
 * Tire le butin d'une créature : liste de piles { id, count } (les quantités nulles sont omises).
 * `mob` (facultatif) précise l'individu : un petit ne lâche rien, un mouton donne la laine de sa couleur
 * (rien s'il est tondu), et seul le plus petit slime lâche des boules.
 */
export function rollLoot(type, rng = Math.random, mob = null) {
  const out = [];
  if (mob?.baby) return out;
  if (type === 'slime' && mob && mob.size > 1) return out;
  for (const e of LOOT[type] ?? []) {
    let id = e.id;
    if (type === 'mouton' && id === 'laine_blanche' && mob) {
      if (mob.sheared) continue;
      id = woolItem(mob.variant);
    }
    if (e.chance !== undefined && rng() >= e.chance) continue;
    const count = Math.min(e.max, e.min + Math.floor(rng() * (e.max - e.min + 1)));
    if (count > 0) out.push({ id, count });
  }
  return out;
}
