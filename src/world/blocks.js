// Registre des types de blocs. Les couleurs sont appliquées en vertex colors
// (pas de textures externes pour l'instant) avec une variante dessus/côtés.

export const BLOCK = {
  AIR: 0,
  STONE: 1,
  DIRT: 2,
  GRASS: 3,
  SAND: 4,
  WATER: 5,
  LOG: 6,
  LEAVES: 7,
  SNOW: 8,
  GRAVEL: 9,
  BEDROCK: 10,
  PLANKS: 11,
  BRICK: 12,
};

function rgb(hex) {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

/**
 * Pour chaque bloc : nom, couleur du dessus / des côtés / du dessous,
 * solidité (collision), transparence (rendu et culling des faces).
 */
export const BLOCK_DEFS = {
  [BLOCK.AIR]:     { name: 'Air', solid: false, transparent: true, top: rgb(0x000000), side: rgb(0x000000), bottom: rgb(0x000000) },
  [BLOCK.STONE]:   { name: 'Pierre', solid: true, transparent: false, top: rgb(0x8a8a8a), side: rgb(0x7f7f7f), bottom: rgb(0x6f6f6f) },
  [BLOCK.DIRT]:    { name: 'Terre', solid: true, transparent: false, top: rgb(0x8b5a2b), side: rgb(0x80522a), bottom: rgb(0x6f4722) },
  [BLOCK.GRASS]:   { name: 'Herbe', solid: true, transparent: false, top: rgb(0x5fae3a), side: rgb(0x7a6238), bottom: rgb(0x6f4722) },
  [BLOCK.SAND]:    { name: 'Sable', solid: true, transparent: false, top: rgb(0xe3d59b), side: rgb(0xd8c98f), bottom: rgb(0xc9ba82) },
  [BLOCK.WATER]:   { name: 'Eau', solid: false, transparent: true, liquid: true, top: rgb(0x2f6fd6), side: rgb(0x2a63c2), bottom: rgb(0x2457ad) },
  [BLOCK.LOG]:     { name: 'Bois', solid: true, transparent: false, top: rgb(0xa88556), side: rgb(0x6b4a2b), bottom: rgb(0xa88556) },
  [BLOCK.LEAVES]:  { name: 'Feuilles', solid: true, transparent: true, top: rgb(0x4da03a), side: rgb(0x479636), bottom: rgb(0x3b7f2c) },
  [BLOCK.SNOW]:    { name: 'Neige', solid: true, transparent: false, top: rgb(0xf4f8ff), side: rgb(0xe6edf7), bottom: rgb(0xd5dde8) },
  [BLOCK.GRAVEL]:  { name: 'Gravier', solid: true, transparent: false, top: rgb(0x9a948c), side: rgb(0x8f8981), bottom: rgb(0x807a73) },
  [BLOCK.BEDROCK]: { name: 'Bedrock', solid: true, transparent: false, top: rgb(0x2b2b2b), side: rgb(0x262626), bottom: rgb(0x202020) },
  [BLOCK.PLANKS]:  { name: 'Planches', solid: true, transparent: false, top: rgb(0xb8945f), side: rgb(0xad8a57), bottom: rgb(0x9c7c4e) },
  [BLOCK.BRICK]:   { name: 'Brique', solid: true, transparent: false, top: rgb(0x9b4d3a), side: rgb(0x8f4634), bottom: rgb(0x7f3d2d) },
};

/** Blocs que le joueur peut poser (molette pour choisir). */
export const PLACEABLE = [
  BLOCK.STONE, BLOCK.DIRT, BLOCK.GRASS, BLOCK.SAND, BLOCK.LOG,
  BLOCK.LEAVES, BLOCK.PLANKS, BLOCK.BRICK, BLOCK.SNOW, BLOCK.GRAVEL,
];

export function isSolid(id) {
  return BLOCK_DEFS[id]?.solid ?? false;
}

export function isTransparent(id) {
  return BLOCK_DEFS[id]?.transparent ?? true;
}
