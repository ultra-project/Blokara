// Points d'extension du gestionnaire d'entités, remplis par les modules de jeu (src/gameplay/attelage.js…).

/**
 * Gestes du joueur sur une créature : fn({ manager, mob, player, held }) → true si le clic droit est consommé.
 * Ils passent avant les gestes propres aux espèces (nourrir, tondre…).
 */
export const MOB_INTERACTIONS = [];

/** Appelés à chaque tick de simulation avec le gestionnaire (laisses…). */
export const ENTITY_TICKERS = [];

/** Appelés à chaque image avec le gestionnaire et l'interpolation (projectiles propres aux modules). */
export const ENTITY_RENDERERS = [];
