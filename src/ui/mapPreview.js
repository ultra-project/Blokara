// Aperçu du terrain calculé depuis la seed, pour la carte du monde au-delà des chunks chargés.
// On ne génère pas les chunks (trop lourd) : on interroge seulement le climat et la hauteur du sol
// de quelques colonnes (TerrainGenerator.sample), puis on colore comme la minicarte : bloc de
// surface du biome, eau plus sombre en profondeur, relief ombré et taches de feuillage dans les forêts.
// Les chunks réellement chargés (avec leurs arbres, structures et constructions) s'affichent par-dessus.
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { CHUNK_SIZE as S, SEA_LEVEL } from '../world/constants.js';
import { B } from '../world/features/biomes.js';
import { columnColor } from './Minimap.js';

/** Feuillage dominant et densité du couvert (0..1) par biome. */
const CANOPY = {
  [B.FORET]: [BLOCK.FEUILLES_CHENE, 0.5],
  [B.FORET_SOMBRE]: [BLOCK.FEUILLES_CHENE_NOIR, 0.78],
  [B.FORET_BOULEAUX]: [BLOCK.FEUILLES_BOULEAU, 0.5],
  [B.TAIGA]: [BLOCK.FEUILLES_EPICEA, 0.45],
  [B.TAIGA_ENNEIGEE]: [BLOCK.FEUILLES_EPICEA, 0.3],
  [B.JUNGLE]: [BLOCK.FEUILLES_ACAJOU, 0.75],
  [B.BOSQUET_CERISIERS]: [BLOCK.FEUILLES_CERISIER, 0.45],
  [B.SAVANE]: [BLOCK.FEUILLES_ACACIA, 0.1],
  [B.MARAIS]: [BLOCK.FEUILLES_SAULE, 0.2],
  [B.PLAINES]: [BLOCK.FEUILLES_CHENE, 0.04],
};

/** Le générateur sait-il produire un aperçu ? (surface seulement : Fournaise et Élise non) */
export function canPreview(gen) {
  return typeof gen?.sample === 'function' && typeof gen.surfaceBlock === 'function';
}

/**
 * Pixels RGBA d'un aperçu de chunk : (16 / step)² pixels, une colonne échantillonnée tous les
 * `step` blocs. Ligne = z, colonne = x, comme chunkPixels.
 */
export function previewPixels(gen, cx, cz, step = 2) {
  const n = S / step;
  const ox = cx * S, oz = cz * S;
  const px = new Uint8ClampedArray(n * n * 4);
  const o = {};
  const heights = new Int16Array(n);
  // Ligne juste au nord du chunk : sert d'ombrage à la première ligne.
  for (let i = 0; i < n; i++) heights[i] = Math.max(SEA_LEVEL, gen.sample(ox + i * step, oz - step, o).h);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = ox + i * step, z = oz + j * step;
      gen.sample(x, z, o);
      const h = o.h, b = o.b;
      let id, height = h, depth = 0;
      if (h < SEA_LEVEL) {
        id = b === B.OCEAN_GELE ? BLOCK.GLACE : BLOCK.EAU;
        if (id === BLOCK.EAU) depth = Math.min(24, SEA_LEVEL - h);
        height = SEA_LEVEL;
      } else {
        id = gen.surfaceBlock(b, x, z, h);
        const canopy = CANOPY[b];
        if (canopy && gen.surface.noise2D(x * 0.23 + 71, z * 0.23 - 33) > 1 - 2 * canopy[1]) {
          id = canopy[0];
          height = h + 5;
        }
      }
      const north = heights[i];
      heights[i] = height;
      const [r, g, bl] = columnColor(id, height, north, depth);
      const k = (j * n + i) * 4;
      px[k] = r; px[k + 1] = g; px[k + 2] = bl; px[k + 3] = 255;
    }
  }
  return px;
}

/** Sert aux tests : le bloc existe-t-il bien dans le registre ? */
export const PREVIEW_BLOCKS = [...new Set(Object.values(CANOPY).map((c) => c[0]))].map((id) => BLOCK_DEFS[id]?.key);
