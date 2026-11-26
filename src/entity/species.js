// Caractéristiques des créatures (cahier des charges §8). Vitesses en blocs/s, tailles en blocs.
//
// Champs :
//   hp, width, height, eye      points de vie, boîte, hauteur des yeux
//   category                    plafond d'apparition : 'passive', 'hostile', 'water' (poissons, calmars),
//                               'ambient' (chauves-souris), 'villager'
//   hostile                     attaque le joueur à vue
//   neutral                     n'attaque que provoquée (loup, ours polaire)
//   dayNeutral                  hostile dans le noir seulement (araignée)
//   speed, runSpeed             marche / course
//   melee, attackInterval       dégâts au contact, secondes entre deux coups
//   food                        objet qui l'attire, la fait se reproduire et fait grandir ses petits
//   grazes                      broute l'herbe (la laine du mouton repousse)
//   swims                       vit dans l'eau, s'asphyxie à l'air ; amphibious : à l'aise dans l'eau comme à terre
//   flies                       vole en permanence (chauve-souris) ; flutters : par moments (perroquet)
//   climbs                      grimpe aux murs (araignée)
//   hops                        avance par bonds (lapin, slime)
//   shy                         distance à laquelle elle s'écarte du joueur qui approche sans s'accroupir
//   safeFall                    hauteur de chute sans dégâts (3 par défaut)
//   babyChance                  part des individus qui apparaissent petits
export const SPECIES = {
  // --- Passives -------------------------------------------------------------------------------
  vache: { hp: 10, width: 0.9, height: 1.4, speed: 1.3, runSpeed: 3.0, eye: 1.25, grazes: true, food: 'ble' },
  cochon: { hp: 10, width: 0.9, height: 0.9, speed: 1.4, runSpeed: 3.2, eye: 0.7, food: 'carotte' },
  mouton: { hp: 8, width: 0.9, height: 1.25, speed: 1.3, runSpeed: 3.0, eye: 1.0, grazes: true, food: 'ble' },
  poulet: { hp: 4, width: 0.4, height: 0.7, speed: 1.2, runSpeed: 2.8, eye: 0.6, slowFall: true, food: 'graines_ble', laysEggs: true },
  lapin: { hp: 3, width: 0.4, height: 0.5, speed: 1.6, runSpeed: 4.2, eye: 0.4, hops: true, shy: 5, food: 'carotte' },
  chevre: { hp: 10, width: 0.8, height: 1.2, speed: 1.4, runSpeed: 3.4, eye: 1.05, food: 'ble', safeFall: 10 },
  renard: { hp: 10, width: 0.6, height: 0.7, speed: 1.7, runSpeed: 4.4, eye: 0.55, shy: 7 },
  perroquet: { hp: 6, width: 0.4, height: 0.7, speed: 1.1, runSpeed: 2.6, eye: 0.6, slowFall: true, flutters: true, flySpeed: 3.2 },
  tortue: { hp: 30, width: 0.9, height: 0.5, speed: 0.6, runSpeed: 1.1, eye: 0.35, amphibious: true, swimSpeed: 2.2 },
  villageois: { hp: 20, width: 0.6, height: 1.9, speed: 1.1, runSpeed: 3.0, eye: 1.65, category: 'villager' },
  // --- Aquatiques et ambiantes ----------------------------------------------------------------
  poisson: { hp: 3, width: 0.4, height: 0.3, speed: 1.2, runSpeed: 3.2, eye: 0.15, swims: true, category: 'water' },
  calmar: { hp: 10, width: 0.7, height: 0.7, speed: 0.8, runSpeed: 2.4, eye: 0.35, swims: true, category: 'water' },
  chauve_souris: { hp: 6, width: 0.4, height: 0.5, speed: 2.2, runSpeed: 3.5, eye: 0.3, flies: true, flySpeed: 2.6, category: 'ambient' },
  // --- Neutres ---------------------------------------------------------------------------------
  loup: {
    hp: 8, tamedHp: 40, width: 0.6, height: 0.85, speed: 1.5, runSpeed: 4.6, eye: 0.7,
    neutral: true, melee: 4, attackInterval: 1.0, pack: true, tameFood: 'os',
  },
  ours_polaire: {
    hp: 30, width: 1.2, height: 1.4, speed: 1.2, runSpeed: 3.8, eye: 1.2,
    neutral: true, melee: 6, attackInterval: 1.2, guardsYoung: true, babyChance: 0.35,
  },
  // --- Hostiles --------------------------------------------------------------------------------
  zombie: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.5, eye: 1.65, burns: true,
    melee: 3, attackInterval: 1.0,
  },
  squelette: {
    hp: 20, width: 0.6, height: 1.9, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.65, burns: true,
    ranged: true, attackInterval: 1.8,
  },
  araignee: {
    hp: 16, width: 1.2, height: 0.9, hostile: true, dayNeutral: true, speed: 1.6, runSpeed: 4.2, eye: 0.6,
    melee: 2, attackInterval: 1.0, climbs: true, leaps: true, safeFall: 12,
  },
  rampeur: {
    hp: 20, width: 0.6, height: 1.6, hostile: true, speed: 1.2, runSpeed: 3.2, eye: 1.3,
    explodes: true, fuse: 1.5, power: 3,
  },
  slime: {
    hp: 16, width: 2.0, height: 2.0, hostile: true, speed: 1.4, runSpeed: 2.6, eye: 1.2,
    hops: true, slime: true, melee: 4, attackInterval: 0.8, safeFall: Infinity,
  },
};

for (const [type, s] of Object.entries(SPECIES)) {
  s.type = type;
  s.hostile = !!s.hostile;
  s.category ??= s.hostile ? 'hostile' : 'passive';
}

/** Tailles du slime : 4 (gros), 2 (moyen), 1 (petit). PV 16 / 4 / 1 (§8.3), dégâts 4 / 2 / 0. */
export const SLIME_SIZES = {
  4: { hp: 16, width: 2.0, height: 2.0, eye: 1.2, melee: 4 },
  2: { hp: 4, width: 1.0, height: 1.0, eye: 0.6, melee: 2 },
  1: { hp: 1, width: 0.5, height: 0.5, eye: 0.3, melee: 0 },
};

/** Robes tirées à l'apparition. Mouton : surtout blanc, parfois gris / noir / marron, rose très rare. */
export const SHEEP_COLORS = [
  ['blanche', 0.8], ['gris_clair', 0.05], ['grise', 0.05], ['noire', 0.05], ['marron', 0.04], ['rose', 0.01],
];
export const VARIANTS = {
  mouton: SHEEP_COLORS,
  lapin: [['brun', 0.4], ['creme', 0.15], ['gris', 0.2], ['noir', 0.1], ['pie', 0.1], ['blanc', 0.05]],
  perroquet: [['rouge', 0.3], ['bleu', 0.25], ['vert', 0.25], ['jaune', 0.2]],
  villageois: [['fermier', 0.4], ['forgeron', 0.3], ['erudit', 0.3]],
};

/** Tire une robe pour l'espèce (ou null si elle n'en a qu'une). `biome` : lieu d'apparition. */
export function pickVariant(type, rng = Math.random, biome = '') {
  if (type === 'lapin' && /enneig|gele|neige/.test(biome)) return 'blanc';
  if (type === 'lapin' && /desert|badlands/.test(biome)) return 'creme';
  const list = VARIANTS[type];
  if (!list) return null;
  let r = rng();
  for (const [name, w] of list) { if ((r -= w) < 0) return name; }
  return list[0][0];
}

/** La robe est-elle connue pour cette espèce ? (sauvegardes) */
export function validVariant(type, variant) {
  return !!VARIANTS[type]?.some(([name]) => name === variant);
}

/** Clé de l'objet « laine » d'une couleur de mouton. */
export const woolItem = (color) => `laine_${color ?? 'blanche'}`;

export const GROW_TICKS = 20 * 60 * 20;      // un petit grandit en 20 minutes (§8.6)
export const BREED_COOLDOWN = 5 * 60 * 20;   // 5 minutes avant un nouvel accouplement
export const LOVE_TICKS = 30 * 20;           // durée de l'envie de se reproduire après avoir été nourrie

export const PASSIVE_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].category === 'passive' && !SPECIES[t].neutral);
export const NEUTRAL_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].neutral);
export const HOSTILE_TYPES = Object.keys(SPECIES).filter((t) => SPECIES[t].hostile);
export const ALL_TYPES = Object.keys(SPECIES);
export const FOLLOW_RANGE = 35; // portée de suivi des hostiles (§8.6)
