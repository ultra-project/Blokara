// Armure portée, dessinée sur le modèle du joueur (vue à la 3e personne, aperçu de l'inventaire) :
// casque ouvert sur le visage, plastron et épaulières, jambières et ceinture, bottes. Chaque pièce
// prend la couleur de son matériau (icon.color de items.json), avec un grain discret.
import * as THREE from 'three';
import { getItem } from '../items/items.js';
import { ARMOR_SLOTS } from './armor.js';

let grainTex = null;
function grainTexture() {
  if (grainTex) return grainTex;
  const N = 8, data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const h = Math.imul(i * 2654435761, 1274126177) >>> 0;
    const v = 205 + ((h >>> 8) % 50) - ((i % N === 0 || i < N) ? 40 : 0); // bord plus sombre
    data.set([v, v, v, 255], i * 4);
  }
  grainTex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  grainTex.magFilter = THREE.NearestFilter;
  grainTex.minFilter = THREE.NearestFilter;
  grainTex.needsUpdate = true;
  return grainTex;
}

// [partie du modèle, taille, centre] pour chaque emplacement.
const PIECES = {
  head: [
    ['head', [0.5, 0.12, 0.48], [0, 0.42, 0]],      // calotte
    ['head', [0.5, 0.3, 0.05], [0, 0.29, -0.235]],  // nuque
    ['head', [0.05, 0.3, 0.48], [0.25, 0.29, 0]],   // côtés
    ['head', [0.05, 0.3, 0.48], [-0.25, 0.29, 0]],
    ['head', [0.5, 0.05, 0.05], [0, 0.35, 0.235]],  // visière
  ],
  chest: [
    ['torso', [0.56, 0.62, 0.34], [0, 0.36, 0]],
    ['armL', [0.22, 0.3, 0.24], [0, -0.07, 0]],
    ['armR', [0.22, 0.3, 0.24], [0, -0.07, 0]],
  ],
  legs: [
    ['torso', [0.55, 0.13, 0.33], [0, 0.05, 0]],
    ['legL', [0.25, 0.5, 0.25], [0, -0.22, 0]],
    ['legR', [0.25, 0.5, 0.25], [0, -0.22, 0]],
  ],
  feet: [
    ['legL', [0.25, 0.17, 0.28], [0, -0.64, 0.015]],
    ['legR', [0.25, 0.17, 0.28], [0, -0.64, 0.015]],
  ],
};

/**
 * Met à jour l'armure dessinée sur `model` (instance de buildModel('joueur')) d'après `stacks`
 * (4 piles : tête, torse, jambes, pieds). Ne refait rien si l'armure n'a pas changé.
 * Les matériaux sont dans model.armorMaterials (pour les teinter selon la lumière).
 */
export function applyArmor(model, stacks) {
  const sig = stacks.map((s) => s?.id ?? '').join('|');
  if (model.armorSig === sig) return false;
  model.armorSig = sig;
  for (const m of model.armorMeshes ?? []) { m.removeFromParent(); m.geometry.dispose(); }
  for (const m of model.armorMaterials ?? []) m.dispose();
  model.armorMeshes = [];
  model.armorMaterials = [];
  ARMOR_SLOTS.forEach((slot, i) => {
    const item = stacks[i] ? getItem(stacks[i].id) : null;
    if (!item?.armor) return;
    const material = new THREE.MeshLambertMaterial({ color: new THREE.Color(item.icon?.color ?? '#9aa0a8'), map: grainTexture() });
    material.userData.base = material.color.clone();
    model.armorMaterials.push(material);
    for (const [part, size, center] of PIECES[slot]) {
      const joint = model.parts[part];
      if (!joint) continue;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.fromArray(center);
      mesh.castShadow = true;
      mesh.userData.slot = slot;
      mesh.userData.home = mesh.position.clone();
      joint.add(mesh);
      model.armorMeshes.push(mesh);
    }
  });
  return true;
}

/** Teinte des pièces d'armure (lumière ambiante, 0..1+). */
export function tintArmor(model, k) {
  for (const m of model.armorMaterials ?? []) m.color.copy(m.userData.base).multiplyScalar(k);
}
