// Règles d'apparition (cahier des charges §8.5), sans dépendance au rendu pour être testables.
import { BLOCK_BY_KEY } from '../world/blocks.js';
import { SOLID, LIQUID, OPAQUE, IS_WATER, IS_LAVA, supports } from './blockReader.js';

// Plafonds par catégorie : un monde bien peuplé, environ 170 créatures autour du joueur, villageois compris
// (les créatures posées à l'œuf ne comptent pas).
export const PASSIVE_CAP = 80;
export const HOSTILE_CAP = 40;
export const WATER_CAP = 28;
export const AMBIENT_CAP = 12;
export const VILLAGER_CAP = 10;
export const HOSTILE_MIN_DIST = 24;
export const HOSTILE_MAX_DIST = 64;
export const HOSTILE_DESPAWN_DIST = 128;
export const PASSIVE_MIN_LIGHT = 9;
export const HOSTILE_MAX_SKY = 7;
export const SLIME_MAX_Y = 40;       // les slimes apparaissent sous cette hauteur
export const BAT_MAX_Y = 60;

/** Lumière du ciel effective selon l'heure : ≈ 15 en plein jour, ≈ 4 la nuit. */
export function effectiveSkyLight(sky, daylight) {
  return sky * (4 + 11 * Math.max(0, Math.min(1, daylight))) / 15;
}

/** Une créature de `height` blocs de haut tient-elle debout, au sec, les pieds dans le bloc (x, y, z) ? */
export function canStandAt(reader, x, y, z, height = 2) {
  if (!reader.ready(x, z)) return false;
  if (!supports(reader.get(x, y - 1, z))) return false;
  const n = Math.ceil(height);
  for (let i = 0; i < n; i++) {
    const id = reader.get(x, y + i, z);
    if (SOLID[id] || LIQUID[id]) return false;
  }
  return true;
}

/** Hostiles : lumière de bloc nulle et lumière du ciel effective faible (nuit en surface, grottes). */
export function canSpawnHostileAt(reader, x, y, z, daylight, height = 2) {
  if (!canStandAt(reader, x, y, z, height)) return false;
  if (!OPAQUE[reader.get(x, y - 1, z)]) return false; // pas sur les feuillages
  if (reader.blockLight(x, y, z) > 0) return false;
  return effectiveSkyLight(reader.skyLight(x, y, z), daylight) <= HOSTILE_MAX_SKY;
}

// Sols d'apparition par espèce (clés de blocs ; l'herbe par défaut). Les clés inconnues sont ignorées.
const keys = (...list) => new Set(list.map((k) => BLOCK_BY_KEY[k]).filter((n) => n !== undefined));
const GRASS = keys('bloc_herbe', 'podzol', 'mycelium', 'herbe_enneigee');
const SPAWN_GROUND = {
  lapin: keys('bloc_herbe', 'sable', 'sable_rouge', 'bloc_neige', 'herbe_enneigee', 'podzol'),
  chevre: keys('bloc_herbe', 'pierre', 'bloc_neige', 'gravier', 'herbe_enneigee'),
  renard: keys('bloc_herbe', 'podzol', 'bloc_neige', 'herbe_enneigee'),
  loup: keys('bloc_herbe', 'podzol', 'bloc_neige', 'herbe_enneigee'),
  tortue: keys('sable', 'gravier'),
  ours_polaire: keys('glace', 'glace_compactee', 'bloc_neige', 'bloc_herbe', 'herbe_enneigee'),
  perroquet: keys('bloc_herbe', 'podzol'),
  villageois: keys('chemin_terre', 'bloc_herbe', 'planches_chene', 'pierre_taillee', 'gravier'),
  canard: keys('bloc_herbe', 'sable', 'boue', 'gravier', 'argile'),
  moussard: keys('bloc_herbe', 'podzol', 'bloc_mousse', 'boue'),
  cerf: keys('bloc_herbe', 'podzol', 'herbe_enneigee'),
  dromadaire: keys('sable', 'sable_rouge'),
  bonhomme_givre: keys('bloc_neige', 'herbe_enneigee', 'neige'),
  lucine: keys('bloc_herbe', 'podzol', 'boue', 'bloc_mousse', 'mycelium'),
  tatou: keys('sable_rouge', 'terre_cuite', 'bloc_herbe', 'sable'),
  grenouille: keys('bloc_herbe', 'boue', 'argile', 'sable'),
  crabe: keys('sable', 'gravier', 'argile'),
  phoque: keys('glace', 'glace_compactee', 'bloc_neige', 'sable', 'gravier', 'pierre'),
};

/** Blocs sur lesquels l'espèce peut apparaître. */
export function spawnGround(type) {
  return SPAWN_GROUND[type] ?? GRASS;
}

/**
 * Passifs : sur l'herbe (ou le sol propre à l'espèce `type`), lumière ≥ 9. Sans `daylight`, lumière du
 * ciel brute (création du chunk).
 */
export function canSpawnPassiveAt(reader, x, y, z, daylight = 1, height = 2, type = null) {
  if (!spawnGround(type).has(reader.get(x, y - 1, z))) return false;
  if (!canStandAt(reader, x, y, z, height)) return false;
  const light = Math.max(effectiveSkyLight(reader.skyLight(x, y, z), daylight), reader.blockLight(x, y, z));
  return light >= PASSIVE_MIN_LIGHT;
}

/** Aquatiques : dans l'eau, avec de l'eau au-dessus (pas dans une flaque). */
export function canSpawnInWaterAt(reader, x, y, z) {
  if (!reader.ready(x, z)) return false;
  return IS_WATER[reader.get(x, y, z)] === 1 && IS_WATER[reader.get(x, y + 1, z)] === 1;
}

/** Chauves-souris : dans l'air d'une grotte obscure (ni ciel ni torche), sous un plafond proche. */
export function canSpawnBatAt(reader, x, y, z) {
  if (!reader.ready(x, z) || y > BAT_MAX_Y) return false;
  if (reader.get(x, y, z) !== 0 || reader.get(x, y - 1, z) !== 0) return false;
  if (reader.skyLight(x, y, z) > 0 || reader.blockLight(x, y, z) > 3) return false;
  for (let i = 1; i <= 3; i++) if (OPAQUE[reader.get(x, y + i, z)]) return true;
  return false;
}

/** Un hostile disparaît au-delà de 128 blocs, et parfois dès qu'il est loin du joueur (> 54 blocs). */
export function shouldDespawnHostile(dist, rng = Math.random) {
  if (dist > HOSTILE_DESPAWN_DIST) return true;
  return dist > 54 && rng() < 0.02;
}

// --- Table d'apparition par biome ---------------------------------------------------------------
// Chaque liste donne des [espèce, poids]. `passive` : troupeaux de surface (créés avec le chunk, puis
// rares réapparitions) ; `water` : poissons et calmars (repli : FISH) ; `hostile` : remplace la liste
// des hostiles de surface ; `slimes` : des slimes y sortent la nuit en surface.
// Les villageois n'apparaissent que par `entities.spawnVillagers` (villages).
const FARM = [['vache', 3], ['mouton', 3], ['cochon', 2], ['poulet', 2]];
const FISH = [['poisson', 4], ['calmar', 1]];
const HOSTILES_DEFAULT = [['zombie', 35], ['squelette', 25], ['araignee', 22], ['rampeur', 18], ['villageois_zombie', 3]];
// Sous terre s'y ajoutent l'araignée venimeuse et le lépisme.
const HOSTILES_UNDERGROUND = [...HOSTILES_DEFAULT, ['araignee_venimeuse', 7], ['lepisme', 3], ['bourrasque', 1.2]];
// Chevaux morts-vivants : ils sortent de terre la nuit dans les grandes étendues.
const UNDEAD_HORSES = [['cheval_squelette', 1.5], ['cheval_zombie', 1]];
// En surface s'y ajoutent le rôdeur d'ombre et l'engoulevent de nuit (jamais sous terre).
const NIGHT = [['rodeur', 6], ['engoulevent', 4]];
const HOSTILES_SURFACE = [...HOSTILES_DEFAULT, ...NIGHT];
// Variantes de biome : momie au désert, noyé sur les rives, squelette givré dans le froid, herboriste au
// marais, brigands sur les grandes étendues.
const DESERT_HOSTILES = [['momie', 32], ['zombie', 5], ['squelette', 10], ['squelette_sables', 16], ['araignee', 22], ['rampeur', 18], ['dromadaire_momie', 2], ...NIGHT];
const SHORE_HOSTILES = [['noye', 25], ['zombie', 12], ['squelette', 25], ['araignee', 20], ['rampeur', 18], ...NIGHT];
const COLD_HOSTILES = [['zombie', 30], ['squelette_givre', 22], ['squelette', 5], ['araignee', 20], ['rampeur', 18], ...NIGHT];
// Pillards : le pourfendeur en petites bandes, le saccageur plus rarement.
const RAIDERS = [['pourfendeur', 3], ['saccageur', 0.6]];
const OPEN_HOSTILES = [...HOSTILES_SURFACE, ['brigand', 7], ...RAIDERS, ...UNDEAD_HORSES];
const SWAMP_HOSTILES = [['zombie', 30], ['noye', 8], ['squelette', 8], ['squelette_marais', 16], ['araignee', 20], ['rampeur', 15], ['herboriste', 9], ...NIGHT];

export const BIOME_SPAWNS = {
  ocean: { passive: [], water: [['poisson', 4], ['calmar', 2], ['poisson_tropical', 2], ['poisson_globe', 0.6], ['saumon', 0.6], ['dauphin', 1], ['raie', 0.6], ['meduse', 0.8], ['pieuvre', 0.6], ['hippocampe', 0.5], ['requin', 0.3], ['orque', 0.2], ['nautile', 0.5]], hostile: SHORE_HOSTILES },
  ocean_profond: { passive: [], water: [['poisson', 3], ['calmar', 3], ['calmar_luisant', 1.2], ['dauphin', 2], ['baudroie', 1], ['baleine', 0.6], ['requin', 0.6], ['orque', 0.4], ['raie', 0.5], ['meduse', 0.8], ['beluga', 0.3], ['veilleur', 0.4], ['grand_veilleur', 0.05], ['nautile_zombie', 0.3]], hostile: SHORE_HOSTILES },
  ocean_gele: { passive: [['ours_polaire', 3], ['phoque', 3], ['lapin', 1]], water: [['poisson', 3], ['saumon', 3], ['calmar', 1], ['beluga', 2], ['orque', 0.4]], hostile: COLD_HOSTILES },
  plage: { passive: [['tortue', 1], ['crabe', 2]], water: [...FISH, ['poisson_tropical', 2], ['poisson_globe', 0.5], ['hippocampe', 0.6], ['pieuvre', 0.3], ['nautile', 0.5]], hostile: SHORE_HOSTILES },
  riviere: { passive: [['grenouille', 1], ['canard', 1]], water: [['poisson', 1], ['saumon', 2]], hostile: SHORE_HOSTILES },
  plaines: { passive: [...FARM, ['cheval', 1], ['ane', 0.5], ['abeille', 0.5], ['lapin', 1], ['papillon', 1], ['canard', 0.5], ['herisson', 0.5], ['fouisseur', 0.3]], hostile: OPEN_HOSTILES },
  plaines_fleuries: { passive: [...FARM, ['abeille', 3], ['cheval', 1], ['lapin', 3], ['papillon', 4]] },
  plaines_enneigees: { passive: [['lapin', 3], ['mouton', 2], ['ours_polaire', 2], ['renard', 1], ['loup', 1], ['bonhomme_givre', 0.6]], hostile: COLD_HOSTILES },
  foret: { passive: [['chat', 0.5], ['cochon', 3], ['poulet', 2], ['vache', 2], ['loup', 2], ['mouton', 1], ['cerf', 2], ['herisson', 1]] },
  foret_bouleaux: { passive: [['cochon', 2], ['poulet', 2], ['vache', 2], ['mouton', 2], ['lapin', 1], ['cerf', 2], ['herisson', 1]] },
  foret_sombre: {
    passive: [['cochon', 2], ['vache', 1], ['loup', 1], ['moussard', 2]],
    hostile: [['zombie', 30], ['squelette', 25], ['araignee', 30], ['rampeur', 15], ['rodeur', 8], ['engoulevent', 3], ['conjureur', 1.2], ['pourfendeur', 4]],
  },
  bosquet_cerisiers: { passive: [['abeille', 2], ['mouton', 3], ['lapin', 3], ['cochon', 2], ['poulet', 1], ['papillon', 3], ['cerf', 1], ['lucine', 1]] },
  taiga: { passive: [['renard', 3], ['loup', 3], ['lapin', 2], ['mouton', 1], ['cerf', 2], ['moussard', 0.5]], hostile: OPEN_HOSTILES },
  taiga_enneigee: { passive: [['renard', 3], ['loup', 2], ['lapin', 3], ['bonhomme_givre', 0.5]], hostile: COLD_HOSTILES },
  jungle: { passive: [['panda', 2], ['ocelot', 1.5], ['chat', 1], ['perroquet', 4], ['cochon', 2], ['poulet', 2], ['papillon', 2], ['moussard', 1], ['lucine', 0.6]] },
  savane: { passive: [['cheval', 2], ['ane', 1], ['lama', 1], ['tatou', 2], ['vache', 3], ['mouton', 2], ['poulet', 1], ['cochon', 1], ['fouisseur', 0.5]], hostile: OPEN_HOSTILES },
  desert: { passive: [['dromadaire', 2], ['lapin', 1]], hostile: DESERT_HOSTILES },
  badlands: { passive: [['tatou', 2], ['lapin', 1]], hostile: DESERT_HOSTILES },
  marais: { passive: [['grenouille', 3], ['cochon', 1], ['poulet', 1], ['vache', 1], ['canard', 3], ['moussard', 1], ['lucine', 1.5]], water: [['poisson', 1], ['tetard', 0.6]], hostile: SWAMP_HOSTILES, slimes: true },
  champs_champignons: { passive: [['vache_champignon', 1]], hostile: [] },
  prairie_alpine: { passive: [['lama', 1], ['cheval', 1], ['lapin', 3], ['mouton', 3], ['chevre', 2], ['vache', 1], ['papillon', 2], ['cerf', 1], ['fouisseur', 0.5]], hostile: OPEN_HOSTILES },
  montagnes: { passive: [['lama', 2], ['chevre', 4], ['mouton', 2], ['vache', 1]] },
  pics_enneiges: { passive: [['chevre', 4], ['lapin', 1], ['ours_polaire', 1], ['bonhomme_givre', 0.4]], hostile: [...COLD_HOSTILES, ['clapet', 2]] },
  grottes_luxuriantes: { passive: [], water: [['poisson', 1], ['axolotl', 3], ['calmar_luisant', 1.5], ['tetard', 0.4]] },
  grottes_concretions: { passive: [] },
};
/** Repli pour un biome inconnu (ajouté plus tard par le générateur) : animaux de ferme, eaux poissonneuses. */
const FALLBACK = { passive: FARM, water: FISH };

export const BIOME_IDS = Object.keys(BIOME_SPAWNS);

export function biomeSpawns(biome) {
  return Object.hasOwn(BIOME_SPAWNS, biome) ? BIOME_SPAWNS[biome] : FALLBACK;
}

function weighted(list, rng) {
  if (!list || list.length === 0) return null;
  let total = 0;
  for (const e of list) total += e[1];
  let r = rng() * total;
  for (const e of list) { if ((r -= e[1]) < 0) return e[0]; }
  return list[list.length - 1][0];
}

/** Espèce de surface d'un biome (passive ou neutre), ou null si rien n'y vit. */
export function pickPassiveType(biome, rng = Math.random) {
  return weighted(biomeSpawns(biome).passive, rng);
}

/** Espèce aquatique d'un biome (par défaut : des poissons partout où il y a assez d'eau). */
export function pickWaterType(biome, rng = Math.random) {
  return weighted(biomeSpawns(biome).water ?? FISH, rng);
}

/**
 * Espèce hostile selon le lieu : les slimes sortent en profondeur (Y < 40) et dans les marais la nuit ;
 * ailleurs zombies, squelettes, araignées et rampeurs. `underground` : apparition en grotte.
 */
export function pickHostileType(biome, y, rng = Math.random, underground = y < SLIME_MAX_Y) {
  const spawns = biomeSpawns(biome);
  // Guetteur des abîmes : très rare, seulement dans les grandes profondeurs.
  if (underground && y < -24 && rng() < 0.012) return 'guetteur';
  if (y < SLIME_MAX_Y) { if (rng() < 0.22) return 'slime'; }
  else if (!underground && spawns.slimes && rng() < 0.4) return 'slime';
  return weighted(underground ? HOSTILES_UNDERGROUND : spawns.hostile ?? HOSTILES_SURFACE, rng);
}

/** Taille d'un groupe à l'apparition : [min, max]. */
export function herdSize(type) {
  switch (type) {
    case 'loup': return [2, 4];
    case 'ours_polaire': case 'tortue': case 'renard': case 'herisson': case 'moussard': return [1, 2];
    case 'lapin': case 'perroquet': return [2, 3];
    case 'poisson': case 'saumon': return [3, 5];
    case 'poisson_tropical': return [4, 7];
    case 'poisson_globe': case 'calmar_luisant': case 'ocelot': return [1, 2];
    case 'tetard': return [3, 6];
    case 'calmar': case 'pieuvre': case 'meduse': return [1, 2];
    case 'beluga': case 'orque': case 'raie': case 'phoque': case 'crabe': return [1, 3];
    case 'hippocampe': return [2, 3];
    case 'baleine': case 'requin': return [1, 1];
    case 'chauve_souris': return [1, 3];
    case 'araignee': case 'rampeur': case 'slime': return [1, 2];
    case 'rodeur': case 'engoulevent': case 'herboriste': case 'brigand': case 'lucine': case 'fouisseur': return [1, 2];
    case 'sentinelle': case 'bonhomme_givre': case 'baudroie': return [1, 1];
    case 'cheval_zombie': case 'cheval_squelette': case 'dromadaire_momie': case 'villageois_zombie': return [1, 1];
    case 'araignee_venimeuse': case 'squelette_marais': case 'squelette_sables': return [1, 2];
    case 'lepisme': return [2, 4];
    case 'pourfendeur': return [1, 3];
    case 'conjureur': case 'saccageur': case 'veilleur': case 'grand_veilleur': case 'nautile_zombie': return [1, 1];
    case 'nautile': return [1, 2];
    case 'guetteur': case 'bourrasque': case 'clapet': return [1, 1];
    default: return [2, 4];
  }
}

/** Hachage déterministe (seed, cx, cz) -> [0, 1[ : quels chunks reçoivent un troupeau à leur création. */
export function chunkRoll(seed, cx, cz) {
  let h = (seed | 0) ^ Math.imul(cx, 374761393) ^ Math.imul(cz, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// --- Fournaise ------------------------------------------------------------------------------------
// Ni ciel ni jour : la lumière ne bloque pas l'apparition, sauf une lumière de bloc forte (≥ 12) pour les
// espèces qui ont `blockLightMax` ; les créatures apparaissent sur un bloc solide, jamais dans la lave,
// sauf l'arpenteur qui naît à la surface des lacs de lave. Les structures (citadelle, bastion) ont leur
// propre table, prioritaire sur celle du biome.
export const NETHER_CAP = 28;          // créatures hostiles et neutres autour du joueur
export const NETHER_PASSIVE_CAP = 6;   // arpenteurs
export const NETHER_MIN_DIST = 20;
export const NETHER_MAX_DIST = 64;
export const NETHER_BIOME_IDS = ['desert_fournaise', 'vallee_ames', 'foret_carmin', 'foret_biscornue', 'deltas_basalte'];

export const NETHER_SPAWNS = {
  desert_fournaise: [['groinard_zombifie', 60], ['spectre', 12], ['cube_magma', 6], ['groinard', 10]],
  vallee_ames: [['spectre', 30], ['squelette_fletri', 4], ['groinard_zombifie', 6], ['cube_magma', 3]],
  foret_carmin: [['groinard', 25], ['sanglier_ardent', 20], ['groinard_zombifie', 6]],
  foret_biscornue: [['cube_magma', 2], ['spectre', 1]],      // forêt calme ; les sangliers la fuient
  deltas_basalte: [['cube_magma', 60], ['spectre', 8]],
};
export const STRUCTURE_SPAWNS = {
  citadelle: [['flambeur', 10], ['squelette_fletri', 8], ['cube_magma', 3]],
  bastion: [['groinard', 20], ['sanglier_ardent', 3], ['groinard_barbare', 5]],
  vestige_bastion: [['groinard', 20], ['sanglier_ardent', 3], ['groinard_barbare', 5]], // nom renvoyé par le générateur
  ruines_portail: [],
};
/** Probabilité, par tentative, de chercher plutôt un arpenteur sur la lave. */
export const STRIDER_CHANCE = 0.2;

/** Table d'apparition d'un biome de la Fournaise (repli : le désert). */
export function netherSpawns(biome) {
  return Object.hasOwn(NETHER_SPAWNS, biome) ? NETHER_SPAWNS[biome] : NETHER_SPAWNS.desert_fournaise;
}

/**
 * Espèce de la Fournaise qui apparaît en (biome, structures). `structures` : noms rendus par
 * `world.generator.structuresAt` (citadelle, bastion…), ou rien.
 */
export function pickNetherType(biome, structures = null, rng = Math.random) {
  if (structures) {
    for (const s of structures) {
      if (Object.hasOwn(STRUCTURE_SPAWNS, s) && STRUCTURE_SPAWNS[s].length) return weighted(STRUCTURE_SPAWNS[s], rng);
    }
  }
  return weighted(netherSpawns(biome), rng);
}

/** Taille d'un groupe de la Fournaise : [min, max]. */
export function netherGroupSize(type) {
  switch (type) {
    case 'groinard_zombifie': case 'groinard': case 'sanglier_ardent': return [2, 4];
    case 'cube_magma': return [1, 3];
    case 'groinard_barbare': return [1, 1];
    case 'arpenteur': case 'flambeur': return [1, 2];
    default: return [1, 1];
  }
}

/**
 * Une créature de la Fournaise peut-elle apparaître les pieds en (x, y, z) ? Sur un bloc solide, au sec
 * (jamais dans la lave), et sans lumière de bloc forte pour les espèces qui la craignent.
 */
export function canSpawnNetherAt(reader, x, y, z, spec) {
  if (!canStandAt(reader, x, y, z, Math.min(spec.height, 4))) return false;
  if (spec.blockLightMax !== undefined && reader.blockLight(x, y, z) > spec.blockLightMax) return false;
  return true;
}

/**
 * Surface d'un lac de lave dans la colonne (x, z), en descendant de `from` à `to` : hauteur des pieds
 * d'un arpenteur posé dessus (bloc de lave en dessous, deux blocs d'air au-dessus), ou null.
 */
export function lavaSurfaceY(reader, x, z, from, to) {
  if (!reader.ready(x, z)) return null;
  for (let y = from; y >= to; y--) {
    const id = reader.get(x, y, z);
    if (id === 0) continue;
    if (IS_LAVA[id] && reader.get(x, y + 1, z) === 0 && reader.get(x, y + 2, z) === 0) return y + 1;
    if (SOLID[id] || LIQUID[id]) return null; // premier obstacle : sol ou autre liquide
  }
  return null;
}

// --- Ελίζ ----------------------------------------------------------------------------------------
// Ville du droit : la foule (citoyens, juges, avocats, greffiers, gendarmes, agents) se promène de jour
// comme de nuit (moins nombreuse la nuit) ; les hostiles (vices de procédure, piles de dossiers) ne sortent
// que dans le noir : la nuit, ou au fond des ruelles sombres entre les tours. Tous apparaissent sur un bloc
// solide, au sec, à une hauteur proche de celle du joueur (on évite ainsi les toits des tours).
export const ELISE_CIVIL_CAP = 24;     // foule autour du joueur (non hostiles)
export const ELISE_HOSTILE_CAP = 12;
export const ELISE_AGENT_CAP = 6;      // trois binômes au plus
export const ELISE_MIN_DIST = 18;
export const ELISE_MAX_DIST = 56;
export const ELISE_HOSTILE_MIN_DIST = 22;
export const ELISE_ANCHOR_RADIUS = 22; // rayon de promenade autour du point d'apparition
export const ELISE_BIOME_IDS = [
  'elise_ville', 'elise_parc', 'elise_justice', 'elise_affaires', 'elise_residences', 'elise_ateliers', 'elise_jardins',
];

export const ELISE_SPAWNS = {
  elise_ville: {
    civil: [['citoyen', 60], ['gendarme', 10], ['avocat', 8], ['greffier', 5], ['juge', 3]],
    hostile: [['vice_de_procedure', 50], ['pile_de_dossiers', 50]],
  },
  elise_parc: {
    civil: [['citoyen', 75], ['gendarme', 7], ['avocat', 4], ['juge', 2]],
    hostile: [['vice_de_procedure', 70], ['pile_de_dossiers', 30]],
  },
  elise_affaires: {
    civil: [['citoyen', 55], ['avocat', 18], ['gendarme', 13], ['juge', 6], ['greffier', 8]],
    hostile: [['pile_de_dossiers', 55], ['vice_de_procedure', 45]],
  },
  elise_residences: {
    civil: [['citoyen', 75], ['gendarme', 10], ['avocat', 6], ['juge', 4], ['greffier', 5]],
    hostile: [['vice_de_procedure', 55], ['pile_de_dossiers', 45]],
  },
  elise_ateliers: {
    civil: [['citoyen', 80], ['gendarme', 8], ['avocat', 6], ['juge', 3], ['greffier', 3]],
    hostile: [['vice_de_procedure', 60], ['pile_de_dossiers', 40]],
  },
  elise_jardins: {
    civil: [['citoyen', 75], ['gendarme', 7], ['avocat', 5], ['juge', 3]],
    hostile: [['vice_de_procedure', 70], ['pile_de_dossiers', 30]],
  },
  elise_justice: {
    civil: [['juge', 22], ['avocat', 22], ['greffier', 18], ['agent_antiterroriste', 12], ['gendarme', 10], ['citoyen', 16]],
    hostile: [['pile_de_dossiers', 60], ['vice_de_procedure', 40]],
  },
};

/** Table d'apparition d'un biome d'Ελίζ (repli : les rues). */
export function eliseSpawns(biome) {
  return Object.hasOwn(ELISE_SPAWNS, biome) ? ELISE_SPAWNS[biome] : ELISE_SPAWNS.elise_ville;
}

/** Espèce d'Ελίζ qui apparaît dans `biome` : `hostile` vrai pour un hostile, sinon une créature de la foule. */
export function pickEliseType(biome, hostile = false, rng = Math.random) {
  const t = eliseSpawns(biome);
  return weighted(hostile ? t.hostile : t.civil, rng);
}

/** Taille d'un groupe d'Ελίζ : [min, max]. Les agents vont toujours par deux. */
export function eliseGroupSize(type) {
  switch (type) {
    case 'agent_antiterroriste': return [2, 2];
    case 'citoyen': return [1, 3];
    case 'avocat': case 'vice_de_procedure': return [1, 2];
    default: return [1, 1];
  }
}

/**
 * Une créature d'Ελίζ peut-elle apparaître les pieds en (x, y, z) ? Sur un bloc solide et opaque (pas sur
 * un feuillage ni dans l'eau), avec la place de se tenir debout ; les hostiles en plus dans le noir.
 */
export function canSpawnEliseAt(reader, x, y, z, spec, daylight = 1) {
  if (spec.hostile) return canSpawnHostileAt(reader, x, y, z, daylight, Math.min(spec.height, 4));
  if (!canStandAt(reader, x, y, z, spec.height)) return false;
  return !!OPAQUE[reader.get(x, y - 1, z)];
}

// --- Ιωάννα ------------------------------------------------------------------------------------
// Dimension des neuf biomes : jour éternel, donc les hostiles sortent aussi en pleine lumière (moins
// nombreux qu'ailleurs, c'est un voyage de contemplation). Personne n'apparaît sur la Scène centrale.
export const IOANNA_CIVIL_CAP = 16;
export const IOANNA_HOSTILE_CAP = 8;
export const IOANNA_MIN_DIST = 18;
export const IOANNA_MAX_DIST = 56;
export const IOANNA_HOSTILE_MIN_DIST = 24;
export const IOANNA_ANCHOR_RADIUS = 20;

export const IOANNA_SPAWNS = {
  ioanna_yours_truly: { civil: [['chat_velours', 40], ['nonna', 25], ['phalene_rose', 10]], hostile: [['disque_raye', 1]] },
  ioanna_my_everything: { civil: [['toulouse', 1]], hostile: [['comete_errante', 1]] },
  ioanna_dangerous_woman: { civil: [['phalene_rose', 1]], hostile: [['lapin_masque', 1]] },
  ioanna_sweetener: { civil: [['cochonnet_smallz', 70], ['phalene_rose', 10]], hostile: [['nuage_en_pleurs', 1]] },
  ioanna_thank_u_next: { civil: [['ancien_amour', 50], ['chat_velours', 10]], hostile: [['livre_rancunier', 1]] },
  ioanna_positions: { civil: [['myron', 50], ['garde_du_cabinet', 30]], hostile: [] },
  ioanna_eternal_sunshine: { civil: [['clementine', 1]], hostile: [['effaceur_lacuna', 1]] },
  ioanna_glinda: { civil: [['bulle_glinda', 1]], hostile: [['singe_aile', 1]] },
  ioanna_petal: { civil: [['lapin_bunny_hop', 1]], hostile: [['epine_froide', 1]] },
};

/** Espèce d'Ιωάννα qui apparaît dans `biome` (null sur la Scène ou sans hostile). */
export function pickIoannaType(biome, hostile = false, rng = Math.random) {
  const t = IOANNA_SPAWNS[biome];
  if (!t) return null;
  const list = hostile ? t.hostile : t.civil;
  return list.length ? weighted(list, rng) : null;
}

/** Taille d'un groupe d'Ιωάννα : [min, max]. */
export function ioannaGroupSize(type) {
  switch (type) {
    case 'cochonnet_smallz': case 'lapin_bunny_hop': case 'phalene_rose': return [2, 4];
    case 'chat_velours': case 'toulouse': case 'myron': return [1, 2];
    case 'bulle_glinda': return [2, 3];
    default: return [1, 1];
  }
}

/** Une créature d'Ιωάννα peut-elle apparaître en (x, y, z) ? Sol solide et opaque, place pour se tenir. */
export function canSpawnIoannaAt(reader, x, y, z, spec) {
  if (!canStandAt(reader, x, y, z, Math.min(spec.height, 4))) return false;
  return !!OPAQUE[reader.get(x, y - 1, z)];
}

// --- Άβυσσος ------------------------------------------------------------------------------------
// Tout est sous l'eau : les créatures apparaissent en pleine eau (deux cases d'eau), à distance du joueur,
// jamais dans la Cloche d'arrivée ni dans la Fosse du Léviathan. Le colosse dort au fond, la sirène
// garde une ruine, le traqueur rôde surtout dans les eaux noires et les grottes.
export const ABYSS_CIVIL_CAP = 10;
export const ABYSS_HOSTILE_CAP = 6;
export const ABYSS_COLOSSUS_CAP = 2;
export const ABYSS_MIN_DIST = 20;
export const ABYSS_MAX_DIST = 56;

export const ABYSS_SPAWNS = {
  abysses_cloche: { civil: [], hostile: [] },
  abysses_plaine: { civil: [['meduse_royale', 30], ['raie', 20], ['calmar_luisant', 25]], hostile: [['traqueur', 30], ['colosse', 8], ['baudroie', 20]] },
  abysses_coraux: { civil: [['meduse_royale', 45], ['poisson_tropical', 30], ['hippocampe', 10], ['calmar_luisant', 15]], hostile: [['baudroie', 1]] },
  abysses_volcans: { civil: [['calmar_luisant', 1]], hostile: [['colosse', 10], ['baudroie', 20], ['traqueur', 10]] },
  abysses_noir: { civil: [['calmar_luisant', 1]], hostile: [['traqueur', 60], ['colosse', 12], ['baudroie', 15]] },
  abysses_cite: { civil: [['meduse_royale', 40], ['poisson_tropical', 20]], hostile: [['traqueur', 20], ['sirene_dechue', 6]] },
  abysses_grottes: { civil: [['calmar_luisant', 1]], hostile: [['traqueur', 1]] },
  abysses_fosse: { civil: [], hostile: [] },
  abysses_ruines: { civil: [['meduse_royale', 1]], hostile: [['sirene_dechue', 60], ['traqueur', 15]] },
};

/** Espèce des abysses qui apparaît dans `biome` (null s'il n'y en a pas). */
export function pickAbyssType(biome, hostile = false, rng = Math.random) {
  const t = ABYSS_SPAWNS[biome];
  if (!t) return null;
  const list = hostile ? t.hostile : t.civil;
  return list.length ? weighted(list, rng) : null;
}

/** Taille d'un groupe des abysses : [min, max]. */
export function abyssGroupSize(type) {
  switch (type) {
    case 'poisson_tropical': return [3, 6];
    case 'meduse_royale': return [1, 3];
    case 'calmar_luisant': return [1, 2];
    default: return [1, 1];
  }
}

/** Une créature des abysses peut-elle apparaître en (x, y, z) ? De l'eau sur toute sa hauteur et sa largeur. */
export function canSpawnAbyssAt(reader, x, y, z, spec) {
  if (!reader.ready(x, z)) return false;
  const h = Math.ceil(spec.height), r = Math.floor(spec.width / 2);
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dy = 0; dy <= h; dy++) if (IS_WATER[reader.get(x + dx, y + dy, z + dz)] !== 1) return false;
    }
  }
  return true;
}
