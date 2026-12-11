// Dimensions (cahier des charges §3.6) : chacune a son générateur, ses chunks sauvegardés à part,
// sa lumière et son ambiance. Un bloc parcouru dans la Fournaise vaut 8 blocs en surface.
import { TerrainGenerator } from './TerrainGenerator.js';
import { NetherGenerator } from './NetherGenerator.js';
import { EliseGenerator } from './EliseGenerator.js';
import { IoannaGenerator } from './IoannaGenerator.js';
import { AbyssGenerator } from './AbyssGenerator.js';

export const DIMENSIONS = {
  surface: {
    id: 'surface', name: 'Surface', scale: 1, hasSky: true, minY: -64, maxY: 319,
    ambient: [0, 0, 0], fogFloor: 0.02,
  },
  fournaise: {
    id: 'fournaise', name: 'Fournaise', scale: 8, hasSky: false, minY: 0, maxY: 127,
    // Ni jour ni nuit : lumière ambiante fixe, rouge sourd (§10.1) ; brouillard épais et chaud.
    ambient: [0.27, 0.12, 0.09], fogFloor: 1, fogColor: 0x45120c, fogNear: 0.12, fogFar: 0.75,
    lavaLevel: 31, waterEvaporates: true, bedsExplode: true, fastLava: true,
  },
  elise: {
    // Dimension « Ελίζ » : ville du droit, toujours en plein jour, ciel et brume vert clair.
    id: 'elise', name: 'Ελίζ', scale: 1, hasSky: false, fixedDay: true, minY: -64, maxY: 319,
    ambient: [0.16, 0.2, 0.15], fogFloor: 1, fogColor: 0xc6f2c0, fogNear: 0.55, fogFar: 1.05,
    // On arrive toujours au bord du grand parc, face à la maison.
    fixedArrival: { x: 0.5, z: -40.5 },
  },
  ioanna: {
    // Dimension « Ιωάννα » : neuf biomes en couronne autour de la Scène, sous un éternel soir rose.
    id: 'ioanna', name: 'Ιωάννα', scale: 1, hasSky: false, fixedDay: true, minY: -64, maxY: 319,
    ambient: [0.2, 0.16, 0.21], fogFloor: 1, fogColor: 0xeab4d8, fogNear: 0.62, fogFar: 1.12,
    // On arrive sur la Scène, au portail du sud, face aux socles des clés.
    fixedArrival: { x: 0.5, z: 22.5 },
  },
  abysses: {
    // Dimension « Άβυσσος » (les Abysses) : un océan sans fond ni surface, de l'eau jusqu'au plafond du monde.
    // On y arrive par le puits (portail au sol) ouvert avec la conque des marées, scellée du sceau de la
    // Justice d'Ελίζ : c'est l'étape obligée après Ελίζ. La lumière ne vient que des cristaux et des coraux.
    id: 'abysses', name: 'Άβυσσος', scale: 1, hasSky: false, underwater: true, minY: -64, maxY: 319,
    ambient: [0.075, 0.12, 0.17], fogFloor: 1, fogColor: 0x062238, fogNear: 0.05, fogFar: 0.45,
    // On arrive dans la Cloche, sur le portail au sol, au cœur du jardin de corail.
    fixedArrival: { x: 0.5, z: 0.5 },
  },
};

export function getDimension(id) {
  return DIMENSIONS[id] ?? DIMENSIONS.surface;
}

/** Générateur de terrain d'une dimension (utilisé dans les workers et sur le fil principal). */
export function createGenerator(dimensionId, seed) {
  if (dimensionId === 'fournaise') return new NetherGenerator(seed);
  if (dimensionId === 'elise') return new EliseGenerator(seed);
  if (dimensionId === 'ioanna') return new IoannaGenerator(seed);
  if (dimensionId === 'abysses') return new AbyssGenerator(seed);
  return new TerrainGenerator(seed);
}
