// Explosifs : la dynamite et les cinq gros explosifs réservés au mode Créatif (ni recette, ni butin).
//
// Chaque explosif, une fois allumé, quitte la grille et devient une PrimedDynamite (entité) avec sa
// propre mèche, puis explose avec sa propre puissance. Au-delà de la dynamite, l'explosion est
// « différée » (entity/Blast.js) : le cratère se creuse sur plusieurs images, de l'intérieur vers
// l'extérieur, au rythme de l'onde de choc, pour ne jamais geler le navigateur.
//
//   power    : puissance (dynamite 4) ; rayon des dégâts = 2 × power.
//   fuse     : mèche en ticks (20 par seconde) quand on l'allume au briquet ou au courant.
//   chain    : mèche [min, max] quand une explosion voisine l'allume.
//   pierce   : brisance. La résistance des blocs traversés freine les rayons `pierce` fois moins.
//   fire     : part des cases soufflées qui prennent feu (explosion incendiaire).
//   hop      : petit saut quand la mèche prend (sinon l'objet reste posé, comme une charge collée).
//   sparks   : étincelles de mèche ; beep : diode rouge et bips ; siren : sirène de la bombe.
//   bomblets : sous-munitions projetées par l'explosion.
//   thermal  : rayon du souffle thermique (feuillages soufflés, herbe brûlée, arbres en feu).
//   scorch   : fond du cratère vitrifié (magma, obsidienne, basalte, verre).
//   unstable : explose dès qu'on la casse ou qu'un choc la secoue.
//   fx       : style de l'explosion (render/explosionFX.js).
export const EXPLOSIVES = {
  dynamite: { power: 4, fuse: 80, chain: [10, 30], hop: true, sparks: true, fx: 'dynamite' },
  baril_poudre: { power: 6, fuse: 80, chain: [8, 24], pierce: 1.3, fire: 0.25, hop: true, sparks: true, fx: 'poudre' },
  nitroglycerine: { power: 9, fuse: 24, chain: [1, 4], pierce: 2.2, unstable: true, fx: 'nitro' },
  charge_plastique: { power: 12, fuse: 100, chain: [4, 10], pierce: 3, beep: true, fx: 'plastic' },
  bombe_sous_munitions: { power: 8, fuse: 80, chain: [10, 20], pierce: 1.8, hop: true, sparks: true, bomblets: 14, fx: 'cluster' },
  bombe_atomique: { power: 20, fuse: 200, chain: [40, 40], pierce: 4, siren: true, thermal: 46, scorch: true, fire: 0.08, fx: 'atomic' },
  // Petite bombe lâchée par la bombe à sous-munitions : explose au contact du sol.
  sous_munition: { power: 3.4, fuse: 70, chain: [2, 6], pierce: 1.4, impact: true, scale: 0.36, mesh: 'bombe_sous_munitions', sparks: false, fx: 'bomblet', drops: 0 },
};

/** Explosifs posables (blocs) ; la sous-munition n'en est pas un. */
export const EXPLOSIVE_BLOCKS = Object.keys(EXPLOSIVES).filter((k) => k !== 'sous_munition');

/** Les cinq gros explosifs : réservés au mode Créatif. */
export const CREATIVE_EXPLOSIVES = EXPLOSIVE_BLOCKS.filter((k) => k !== 'dynamite');

export function explosiveOf(key) {
  return EXPLOSIVES[key] ?? null;
}

/** Mèche tirée au hasard quand une explosion voisine allume l'explosif `key`. */
export function chainFuse(key, rng = Math.random) {
  const [a, b] = EXPLOSIVES[key]?.chain ?? EXPLOSIVES.dynamite.chain;
  return a + Math.floor(rng() * (b - a + 1));
}

/** Nombre de rayons par arête du cube de directions : assez pour ne pas laisser de trous au bord du cratère. */
export function rayGrid(power) {
  return Math.max(12, Math.min(56, Math.ceil(power * 2.6)));
}
