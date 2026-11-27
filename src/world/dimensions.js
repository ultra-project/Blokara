// Dimensions (cahier des charges §3.6) : chacune a son générateur, ses chunks sauvegardés à part,
// sa lumière et son ambiance. Un bloc parcouru dans la Fournaise vaut 8 blocs en surface.
import { TerrainGenerator } from './TerrainGenerator.js';
import { NetherGenerator } from './NetherGenerator.js';

export const DIMENSIONS = {
  surface: {
    id: 'surface', name: 'Surface', scale: 1, hasSky: true, minY: -64, maxY: 319,
    ambient: [0, 0, 0], fogFloor: 0.02,
  },
  fournaise: {
    id: 'fournaise', name: 'Fournaise', scale: 8, hasSky: false, minY: 0, maxY: 127,
    // Ni jour ni nuit : lumière ambiante fixe, rouge sourd (§10.1) ; brouillard épais et chaud.
    ambient: [0.2, 0.085, 0.06], fogFloor: 1, fogColor: 0x3a0e0a, fogNear: 0.12, fogFar: 0.75,
    lavaLevel: 31, waterEvaporates: true, bedsExplode: true, fastLava: true,
  },
};

export function getDimension(id) {
  return DIMENSIONS[id] ?? DIMENSIONS.surface;
}

/** Générateur de terrain d'une dimension (utilisé dans les workers et sur le fil principal). */
export function createGenerator(dimensionId, seed) {
  return dimensionId === 'fournaise' ? new NetherGenerator(seed) : new TerrainGenerator(seed);
}
