// Registre des blocs, construit à partir de src/data/blocks.json (cahier des charges §4.2).
// Les identifiants numériques sont stockés dans les sauvegardes : ne jamais les réutiliser.
import data from '../data/blocks.json' with { type: 'json' };

/** Motifs procéduraux du shader de terrain. L'ordre fixe le numéro envoyé au GPU. */
export const PATTERNS = [
  'none', 'stone', 'cobble', 'deepslate', 'speckle', 'dirt', 'grass', 'farmland', 'sand',
  'sandstone', 'gravel', 'clay', 'ore', 'ore_deep', 'log', 'planks', 'leaves', 'water', 'lava',
  'table', 'furnace', 'chest', 'snow', 'brick', 'bedrock',
];
export const PATTERN = Object.fromEntries(PATTERNS.map((p, i) => [p, i]));

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const BLOCK = {};       // BLOCK.PIERRE -> 2
export const BLOCK_DEFS = [];  // indexé par numéro

for (const b of data.blocks) {
  const layer = b.layer;
  const def = {
    ...b,
    name: b.key,
    // `collision: false` (torche…) : on traverse le bloc. Sinon : opaque et découpé sont solides.
    solid: b.collision === false ? false : layer === 'opaque' || layer === 'cutout',
    transparent: layer !== 'opaque',
    liquid: layer === 'liquid' || layer === 'lava',
    patternId: PATTERN[b.pattern],
    top: b.colors ? hexToRgb(b.colors.top) : [0, 0, 0],
    side: b.colors ? hexToRgb(b.colors.side) : [0, 0, 0],
    bottom: b.colors ? hexToRgb(b.colors.bottom) : [0, 0, 0],
  };
  // La lave est rendue comme un bloc opaque (pas de faces cachées entre lave et pierre).
  if (layer === 'lava') def.transparent = false;
  BLOCK_DEFS[b.num] = def;
  BLOCK[b.key.toUpperCase()] = b.num;
}

export const DATA_VERSION = data.dataVersion;

/** Blocs disponibles dans la palette créative (tout sauf air et liquides). */
export const PLACEABLE = BLOCK_DEFS.filter((d) => d && d.num !== 0 && !d.liquid).map((d) => d.num);

/** Numéro d'un bloc à partir de sa clé ("pierre") ; undefined si ce n'est pas un bloc. */
export const BLOCK_BY_KEY = Object.fromEntries(BLOCK_DEFS.filter(Boolean).map((d) => [d.key, d.num]));

/** Barre d'action par défaut (9 emplacements). */
export const DEFAULT_HOTBAR = [
  BLOCK.PIERRE, BLOCK.PIERRE_TAILLEE, BLOCK.TERRE, BLOCK.BLOC_HERBE, BLOCK.PLANCHES_CHENE,
  BLOCK.BUCHE_CHENE, BLOCK.BRIQUES, BLOCK.SABLE, BLOCK.FEUILLES_CHENE,
];

export function isSolid(id) {
  return BLOCK_DEFS[id]?.solid ?? false;
}

export function isTransparent(id) {
  return BLOCK_DEFS[id]?.transparent ?? true;
}

export function isLiquid(id) {
  return BLOCK_DEFS[id]?.liquid ?? false;
}
