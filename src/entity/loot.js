// Tables de butin des créatures (cahier des charges §8.1 et §8.3).
export const LOOT = {
  vache: [{ id: 'cuir', min: 0, max: 2 }, { id: 'boeuf_cru', min: 1, max: 3 }],
  cochon: [{ id: 'porc_cru', min: 1, max: 3 }],
  mouton: [{ id: 'laine_blanche', min: 1, max: 1 }, { id: 'mouton_cru', min: 1, max: 2 }],
  poulet: [{ id: 'plume', min: 0, max: 2 }, { id: 'poulet_cru', min: 1, max: 1 }],
  zombie: [{ id: 'chair_putrefiee', min: 0, max: 2 }],
  squelette: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }],
};

/** Tire le butin d'une créature : liste de piles { id, count } (les quantités nulles sont omises). */
export function rollLoot(type, rng = Math.random) {
  const out = [];
  for (const e of LOOT[type] ?? []) {
    const count = Math.min(e.max, e.min + Math.floor(rng() * (e.max - e.min + 1)));
    if (count > 0) out.push({ id: e.id, count });
  }
  return out;
}
