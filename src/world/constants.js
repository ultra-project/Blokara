// Dimensions du monde (cahier des charges §2.3).
export const CHUNK_SIZE = 16;
export const MIN_Y = -64;
export const MAX_Y = 319;
export const CHUNK_HEIGHT = MAX_Y - MIN_Y + 1; // 384 blocs
export const SEA_LEVEL = 63;

// Distance de rendu par défaut (en chunks), réglable par ?rd= dans l'URL (2 à 32).
export const DEFAULT_RENDER_DISTANCE = 8;

/** Index d'un bloc dans le tableau d'un chunk. lx, lz locaux (0..15), wy en Y monde. */
export function blockIndex(lx, wy, lz) {
  return (lx * CHUNK_SIZE + lz) * CHUNK_HEIGHT + (wy - MIN_Y);
}
