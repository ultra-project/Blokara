// Worker d'icônes : dessine les icônes 32×32 des objets et les encode en PNG, hors du fil principal
// (voir prepareIcons dans icons.js).
import { encodeIcons } from './icons.js';

self.onmessage = async (e) => {
  await encodeIcons(e.data.keys, (icons) => self.postMessage({ icons }));
  self.postMessage({ done: true });
};
