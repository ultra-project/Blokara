// Expérience et niveaux (chantier « survie ») : points gagnés en tuant des créatures, en minant
// certains minerais, en cuisant, en élevant et en pêchant ; les niveaux se dépensent à la table
// d'enchantement. Logique pure (testable sous Node) : les orbes visibles sont dans xpOrbs.js.

/** Points à gagner pour passer du niveau `level` au suivant (courbe qui s'accélère). */
export function pointsToNext(level) {
  if (level < 16) return 2 * level + 7;
  if (level < 31) return 5 * level - 38;
  return 9 * level - 158;
}

/** Total de points nécessaires pour atteindre le niveau `level` depuis zéro. */
export function totalForLevel(level) {
  let total = 0;
  for (let l = 0; l < level; l++) total += pointsToNext(l);
  return total;
}

export class Experience {
  constructor() {
    this.reset();
  }

  reset() {
    this.level = 0;
    this.points = 0; // points dans le niveau en cours
    this.seed ??= newSeed(); // tirage des offres de la table d'enchantement (change à chaque enchantement)
  }

  /** Nouveau tirage pour la table d'enchantement (après un enchantement). */
  reseed() {
    this.seed = newSeed();
  }

  /** Points totaux accumulés (niveaux compris). */
  get total() {
    return totalForLevel(this.level) + this.points;
  }

  /** Progression dans le niveau en cours, 0..1. */
  get progress() {
    return this.points / pointsToNext(this.level);
  }

  /** Ajoute des points. Rend le nombre de niveaux gagnés. */
  add(points) {
    const before = this.level;
    this.points += Math.max(0, Math.round(points));
    while (this.points >= pointsToNext(this.level)) {
      this.points -= pointsToNext(this.level);
      this.level++;
    }
    return this.level - before;
  }

  /** Retire `points` points d'expérience (effaceur de souvenirs d'Ιωάννα). Rend les points retirés. */
  drain(points) {
    const total = this.total, left = Math.max(0, total - Math.max(0, Math.round(points)));
    const seed = this.seed;
    this.reset();
    this.seed = seed;
    this.add(left);
    return total - left;
  }

  /** Dépense des niveaux entiers (enchantement). Rend false s'il n'y en a pas assez. */
  spend(levels) {
    if (levels > this.level) return false;
    this.level -= levels;
    this.points = Math.min(this.points, pointsToNext(this.level) - 1);
    return true;
  }

  /** Points rendus en orbes à la mort : 7 par niveau, plafonnés à 100. Remet l'expérience à zéro. */
  dropOnDeath() {
    const dropped = Math.min(100, this.level * 7);
    this.reset();
    return dropped;
  }

  serialize() {
    return { level: this.level, points: this.points, seed: this.seed };
  }

  restore(s) {
    this.reset();
    if (!s) return;
    if (Number.isFinite(s.level)) this.level = Math.max(0, Math.floor(s.level));
    if (Number.isFinite(s.seed)) this.seed = s.seed;
    if (Number.isFinite(s.points)) this.points = Math.max(0, Math.min(s.points, pointsToNext(this.level) - 1));
  }
}

function newSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

// --- Sources d'expérience ------------------------------------------------------------------------

/** Minerais qui donnent de l'expérience quand on les casse : [min, max]. */
export const ORE_XP = {
  minerai_charbon: [0, 2], minerai_charbon_ardoisombre: [0, 2],
  minerai_diamant: [3, 7], minerai_diamant_ardoisombre: [3, 7], minerai_equitine: [4, 8],
  minerai_emeraude: [3, 7], minerai_emeraude_ardoisombre: [3, 7],
  minerai_lapis: [2, 5], minerai_lapis_ardoisombre: [2, 5],
  minerai_voltite: [1, 5], minerai_voltite_ardoisombre: [1, 5],
  minerai_quartz_ardent: [2, 5], minerai_or_ardent: [0, 1],
};

/** Expérience gagnée par objet cuit au fourneau (fractions cumulées). */
export const SMELT_XP = {
  lingot_fer: 0.7, lingot_or: 1, lingot_cuivre: 0.7, diamant: 1, emeraude: 1, lapis: 0.2,
  verre: 0.1, brique: 0.3, pierre: 0.1, charbon_de_bois: 0.15,
  steak: 0.35, cotelette_cuite: 0.35, mouton_cuit: 0.35, poulet_cuit: 0.35, lapin_cuit: 0.35,
  morue_cuite: 0.35, saumon_cuit: 0.35, pomme_de_terre_cuite: 0.35, venaison_cuite: 0.35, canard_cuit: 0.35,
};

export function oreXp(key, rand = Math.random) {
  const r = ORE_XP[key];
  return r ? r[0] + Math.floor(rand() * (r[1] - r[0] + 1)) : 0;
}

/** Expérience d'une créature tuée par le joueur : 5 pour un monstre, 1 à 3 pour un animal, 0 pour un petit. */
export function mobXp(mob, rand = Math.random) {
  if (!mob || mob.baby) return 0;
  const s = mob.base ?? mob.spec ?? {};
  if (s.xp !== undefined) return s.xp;
  if (s.hostile) return 5 + (mob.size > 1 ? mob.size : 0);
  if (s.category === 'ambient' || s.category === 'villager' || s.elise) return 0;
  return 1 + Math.floor(rand() * 3);
}

/** Expérience de `count` objets cuits : la partie fractionnaire est un tirage. */
export function smeltXp(id, count = 1, rand = Math.random) {
  const per = SMELT_XP[id] ?? 0;
  const total = per * count;
  const whole = Math.floor(total);
  return whole + (rand() < total - whole ? 1 : 0);
}
