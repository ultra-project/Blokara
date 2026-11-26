// Règles d'apparition (cahier des charges §8.5), sans dépendance au rendu pour être testables.
import { BLOCK } from '../world/blocks.js';
import { SOLID, LIQUID, OPAQUE } from './blockReader.js';

export const PASSIVE_CAP = 20;
export const HOSTILE_CAP = 30;
export const HOSTILE_MIN_DIST = 24;
export const HOSTILE_MAX_DIST = 64;
export const HOSTILE_DESPAWN_DIST = 128;
export const PASSIVE_MIN_LIGHT = 9;
export const HOSTILE_MAX_SKY = 7;

/** Lumière du ciel effective selon l'heure : ≈ 15 en plein jour, ≈ 4 la nuit. */
export function effectiveSkyLight(sky, daylight) {
  return sky * (4 + 11 * Math.max(0, Math.min(1, daylight))) / 15;
}

/** Une créature de `height` blocs de haut tient-elle debout, au sec, les pieds dans le bloc (x, y, z) ? */
export function canStandAt(reader, x, y, z, height = 2) {
  if (!reader.ready(x, z)) return false;
  if (!SOLID[reader.get(x, y - 1, z)]) return false;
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

/** Passifs : sur l'herbe, lumière ≥ 9. Sans `daylight`, lumière du ciel brute (création du chunk). */
export function canSpawnPassiveAt(reader, x, y, z, daylight = 1, height = 2) {
  if (reader.get(x, y - 1, z) !== BLOCK.BLOC_HERBE) return false;
  if (!canStandAt(reader, x, y, z, height)) return false;
  const light = Math.max(effectiveSkyLight(reader.skyLight(x, y, z), daylight), reader.blockLight(x, y, z));
  return light >= PASSIVE_MIN_LIGHT;
}

/** Un hostile disparaît au-delà de 128 blocs, et parfois dès qu'il est loin du joueur (> 54 blocs). */
export function shouldDespawnHostile(dist, rng = Math.random) {
  if (dist > HOSTILE_DESPAWN_DIST) return true;
  return dist > 54 && rng() < 0.02;
}

const PASSIVES_BY_BIOME = {
  plaines: ['vache', 'mouton', 'cochon', 'poulet', 'vache', 'mouton'],
  foret: ['cochon', 'poulet', 'vache', 'cochon'],
  plaines_enneigees: ['mouton', 'mouton', 'poulet'],
  montagnes: ['mouton', 'vache'],
};

/** Espèce passive d'un biome, ou null si rien n'y vit. */
export function pickPassiveType(biome, rng = Math.random) {
  const list = PASSIVES_BY_BIOME[biome];
  return list ? list[Math.floor(rng() * list.length)] : null;
}

/** Hachage déterministe (seed, cx, cz) -> [0, 1[ : quels chunks reçoivent un troupeau à leur création. */
export function chunkRoll(seed, cx, cz) {
  let h = (seed | 0) ^ Math.imul(cx, 374761393) ^ Math.imul(cz, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
