// Règles d'apparition (cahier des charges §8.5), sans dépendance au rendu pour être testables.
import { BLOCK_BY_KEY } from '../world/blocks.js';
import { SOLID, LIQUID, OPAQUE, IS_WATER, supports } from './blockReader.js';

// Plafonds par catégorie (§8.5) : 64 créatures au plus autour du joueur, villageois compris.
export const PASSIVE_CAP = 20;
export const HOSTILE_CAP = 24;
export const WATER_CAP = 8;
export const AMBIENT_CAP = 6;
export const VILLAGER_CAP = 6;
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
const HOSTILES_DEFAULT = [['zombie', 35], ['squelette', 25], ['araignee', 22], ['rampeur', 18]];

export const BIOME_SPAWNS = {
  ocean: { passive: [], water: [['poisson', 4], ['calmar', 2]] },
  ocean_profond: { passive: [], water: [['poisson', 3], ['calmar', 3]] },
  ocean_gele: { passive: [['ours_polaire', 3], ['lapin', 1]], water: [['poisson', 3], ['calmar', 1]] },
  plage: { passive: [['tortue', 1]], water: FISH },
  riviere: { passive: [], water: [['poisson', 1]] },
  plaines: { passive: [...FARM, ['lapin', 1]] },
  plaines_fleuries: { passive: [...FARM, ['lapin', 3]] },
  plaines_enneigees: { passive: [['lapin', 3], ['mouton', 2], ['ours_polaire', 2], ['renard', 1], ['loup', 1]] },
  foret: { passive: [['cochon', 3], ['poulet', 2], ['vache', 2], ['loup', 2], ['mouton', 1]] },
  foret_bouleaux: { passive: [['cochon', 2], ['poulet', 2], ['vache', 2], ['mouton', 2], ['lapin', 1]] },
  foret_sombre: {
    passive: [['cochon', 2], ['vache', 1], ['loup', 1]],
    hostile: [['zombie', 30], ['squelette', 25], ['araignee', 30], ['rampeur', 15]],
  },
  bosquet_cerisiers: { passive: [['mouton', 3], ['lapin', 3], ['cochon', 2], ['poulet', 1]] },
  taiga: { passive: [['renard', 3], ['loup', 3], ['lapin', 2], ['mouton', 1]] },
  taiga_enneigee: { passive: [['renard', 3], ['loup', 2], ['lapin', 3]] },
  jungle: { passive: [['perroquet', 4], ['cochon', 2], ['poulet', 2]] },
  savane: { passive: [['vache', 3], ['mouton', 2], ['poulet', 1], ['cochon', 1]] },
  desert: { passive: [['lapin', 1]] },
  badlands: { passive: [['lapin', 1]] },
  marais: { passive: [['cochon', 1], ['poulet', 1], ['vache', 1]], water: [['poisson', 1]], slimes: true },
  champs_champignons: { passive: [['vache', 1]], hostile: [] },
  prairie_alpine: { passive: [['lapin', 3], ['mouton', 3], ['chevre', 2], ['vache', 1]] },
  montagnes: { passive: [['chevre', 4], ['mouton', 2], ['vache', 1]] },
  pics_enneiges: { passive: [['chevre', 4], ['lapin', 1], ['ours_polaire', 1]] },
  grottes_luxuriantes: { passive: [], water: [['poisson', 1]] },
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
  if (y < SLIME_MAX_Y) { if (rng() < 0.22) return 'slime'; }
  else if (!underground && spawns.slimes && rng() < 0.4) return 'slime';
  return weighted(underground ? HOSTILES_DEFAULT : spawns.hostile ?? HOSTILES_DEFAULT, rng);
}

/** Taille d'un groupe à l'apparition : [min, max]. */
export function herdSize(type) {
  switch (type) {
    case 'loup': return [2, 4];
    case 'ours_polaire': case 'tortue': case 'renard': return [1, 2];
    case 'lapin': case 'perroquet': return [2, 3];
    case 'poisson': return [3, 5];
    case 'calmar': return [1, 2];
    case 'chauve_souris': return [1, 3];
    case 'araignee': case 'rampeur': case 'slime': return [1, 2];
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
