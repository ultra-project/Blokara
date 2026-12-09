// Objets représentatifs de tout ce qui peut apparaître en jeu (créatures, objets au sol, éclats
// d'explosion, voile de portail, blocs animés…) : leurs shaders sont compilés pendant l'écran de
// chargement (render/shaderGuard.js), pour que la première apparition de chacun ne gèle pas le jeu.
import * as THREE from 'three';
import { buildModel } from '../entity/models.js';
import { ALL_TYPES } from '../entity/species.js';
import { previewWarmObjects } from '../ui/AvatarPreview.js';

function pixelTexture() {
  const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Générateur (préparation découpée) : remplit `out` d'objets à préchauffer pour la scène du monde.
 * `extra` : objets fournis par d'autres modules (voile de portail…).
 */
export function* sceneWarmObjects(out, extra = []) {
  // Créatures : un modèle opaque et un à pièces translucides (gelée) couvrent tous les shaders.
  let opaque = false;
  for (const t of ALL_TYPES) {
    let m = null;
    try { m = buildModel(t); } catch { /* espèce sans modèle */ }
    yield;
    if (!m) continue;
    if (!opaque || m.shell) { out.push(m.group); opaque = true; }
    if (m.shell) break;
  }
  // Objets tenus et blocs animés (mêmes maillages), armure.
  out.push(...previewWarmObjects());
  yield;
  const tex = pixelTexture();
  const box = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const plane = new THREE.PlaneGeometry(0.2, 0.2);
  const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; return m; };
  // Objets au sol : bloc (couleurs de sommets) et objet plat (texture découpée).
  out.push(mesh(box, new THREE.MeshLambertMaterial({ vertexColors: true })));
  out.push(mesh(plane, new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 })));
  // Éclats, cœurs, fumée (sprites) et éclair d'explosion, flammes des créatures en feu.
  out.push(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })));
  out.push(mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.95, depthWrite: false, fog: false }), false));
  out.push(mesh(box, new THREE.MeshBasicMaterial({ color: 0xffa020, fog: false })));
  out.push(...extra);
  yield;
}
