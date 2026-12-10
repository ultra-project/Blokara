// Worker de l'atlas des textures peintes (blockTextures.js) : plus de deux cents jeux de tuiles à
// peindre, hors du fil principal pour ne pas allonger le chargement (voir TerrainMaterial.js).
import { texAtlasPixels } from './blockTextures.js';

const { data } = texAtlasPixels();
self.postMessage(data, [data.buffer]);
