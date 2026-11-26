// Caractéristiques des créatures (cahier des charges §8). Vitesses en blocs/s, tailles en blocs.
export const SPECIES = {
  vache: { hp: 10, width: 0.9, height: 1.4, hostile: false, speed: 1.3, runSpeed: 3.0, eye: 1.25, grazes: true },
  cochon: { hp: 10, width: 0.9, height: 0.9, hostile: false, speed: 1.4, runSpeed: 3.2, eye: 0.7 },
  mouton: { hp: 8, width: 0.9, height: 1.25, hostile: false, speed: 1.3, runSpeed: 3.0, eye: 1.0, grazes: true },
  poulet: { hp: 4, width: 0.4, height: 0.7, hostile: false, speed: 1.2, runSpeed: 2.8, eye: 0.6, slowFall: true },
  zombie: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.5, eye: 1.65, burns: true,
    melee: 3, attackInterval: 1.0,
  },
  squelette: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65, burns: true,
    ranged: true, attackInterval: 1.8,
  },
};

export const PASSIVE_TYPES = ['vache', 'cochon', 'mouton', 'poulet'];
export const HOSTILE_TYPES = ['zombie', 'squelette'];
export const FOLLOW_RANGE = 35; // portée de suivi des hostiles (§8.6)
