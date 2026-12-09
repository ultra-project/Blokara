// Armure portée, dessinée sur le modèle du joueur (vue à la 3e personne, aperçu de l'inventaire) :
// casque ouvert sur le visage, plastron et épaulières, jambières et ceinture, bottes. Chaque pièce
// prend la couleur de son matériau (icon.color de items.json), avec un grain discret.
import * as THREE from 'three';
import { getItem } from '../items/items.js';
import { ARMOR_SLOTS } from './armor.js';
import { trimPixels, TRIM_MATERIALS, TRIMS } from '../items/armorTrims.js';

// Ornements (src/items/armorTrims.js) : une coque à peine plus grande que la pièce, découpée selon le
// motif (alphaTest), teinte du matériau, relief gravé et éclat propre (or, diamant…). Même programme de
// shader que les objets plats au sol (carte + alphaTest), déjà préparé avant la partie.
const trimTextures = new Map();
function trimTexture(p) {
  let t = trimTextures.get(p);
  if (t) return t;
  const src = trimPixels(p);
  const data = new Uint8Array(16 * 16 * 4);
  // Ligne 0 d'une DataTexture = bas de l'image.
  for (let y = 0; y < 16; y++) data.set(src.subarray(y * 64, y * 64 + 64), (15 - y) * 64);
  t = new THREE.DataTexture(data, 16, 16, THREE.RGBAFormat);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  trimTextures.set(p, t);
  return t;
}
function trimMaterial(trim) {
  const mat = TRIM_MATERIALS[trim.m];
  const color = new THREE.Color(mat.color);
  const m = new THREE.MeshLambertMaterial({ color, map: trimTexture(trim.p), alphaTest: 0.5, emissive: color.clone().multiplyScalar(0.12 + mat.shine * 0.22) });
  m.userData.base = color.clone();
  return m;
}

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
  const sig = stacks.map((s) => (s ? `${s.id}${s.trim ? `#${s.trim.p}.${s.trim.m}` : ''}` : '')).join('|');
  if (model.armorSig === sig) return false;
  model.armorSig = sig;
  for (const m of model.armorMeshes ?? []) { m.removeFromParent(); m.geometry.dispose(); }
  for (const m of model.armorMaterials ?? []) m.dispose();
  model.armorMeshes = [];
  model.armorMaterials = [];
  for (const pivot of model.wings ?? []) pivot.removeFromParent();
  model.wings = null;
  ARMOR_SLOTS.forEach((slot, i) => {
    const item = stacks[i] ? getItem(stacks[i].id) : null;
    if (!item?.armor) return;
    if (item.elytra) { buildWings(model, slot); return; }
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
    const trim = stacks[i].trim;
    if (trim && TRIMS[trim.p] && TRIM_MATERIALS[trim.m]) {
      const tm = trimMaterial(trim);
      model.armorMaterials.push(tm);
      for (const [part, size, center] of PIECES[slot]) {
        const joint = model.parts[part];
        if (!joint) continue;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map((v) => v * 1.03 + 0.008)), tm);
        mesh.position.fromArray(center);
        mesh.userData.slot = slot;
        mesh.userData.home = mesh.position.clone();
        mesh.userData.trim = true;
        joint.add(mesh);
        model.armorMeshes.push(mesh);
      }
    }
  });
  return true;
}

/** Teinte des pièces d'armure (lumière ambiante, 0..1+). */
export function tintArmor(model, k) {
  for (const m of model.armorMaterials ?? []) m.color.copy(m.userData.base).multiplyScalar(k);
}

// --- Élytres -----------------------------------------------------------------------------------------
// Deux étuis rigides de coléoptère, accrochés en haut du dos : repliés le long du dos au repos, écartés
// en V pendant le vol plané (setWings). Carapace vert métallique striée de rangées de points, bord épais,
// reflet clair le long de l'arête et irisation bronze puis violette vers la pointe.

const WING_W = 14, WING_H = 26; // texels (1/32 de bloc)
let wingTex = null;
function wingTexture() {
  if (wingTex) return wingTex;
  const data = new Uint8Array(WING_W * WING_H * 4);
  const mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const GREEN = [46, 112, 78], BRONZE = [150, 118, 52], VIOLET = [104, 62, 140], DEEP = [18, 46, 34], SHEEN = [190, 236, 200];
  for (let y = 0; y < WING_H; y++) {
    for (let x = 0; x < WING_W; x++) {
      const v = y / (WING_H - 1);            // 0 = pointe (bas de la texture), 1 = attache
      const u = x / (WING_W - 1);            // 0 = bord intérieur (suture), 1 = bord extérieur
      // Profil arrondi : la pointe se rétrécit (pixels hors de l'étui transparents).
      const half = v < 0.25 ? 0.25 + 0.75 * Math.sqrt(v / 0.25) : 1;
      const inside = u <= half;
      let c = mixc(GREEN, BRONZE, Math.max(0, 0.55 - v) * 1.2);
      c = mixc(c, VIOLET, Math.max(0, 0.22 - v) * 3);
      // Stries : rangées de points enfoncés le long de l'étui.
      if (x % 3 === 1 && y % 2 === 0 && x > 1 && x < WING_W - 2) c = mixc(c, DEEP, 0.45);
      // Bombé : plus clair au milieu, plus sombre vers les bords.
      const bulge = 1 - Math.abs(u - 0.45) * 0.9;
      c = c.map((n) => n * (0.7 + 0.45 * bulge));
      // Reflet le long de l'arête.
      if (x === 3 || (x === 4 && y % 3 !== 0)) c = mixc(c, SHEEN, 0.35 * v + 0.1);
      // Bord épais et suture sombres.
      if (x === 0 || x === Math.floor(half * (WING_W - 1)) || y === WING_H - 1) c = mixc(c, DEEP, 0.7);
      const h = Math.imul(x * 73856093 ^ y * 19349663, 1274126177) >>> 24;
      c = c.map((n) => Math.max(0, Math.min(255, n * (0.94 + (h / 255) * 0.12))));
      const i = ((WING_H - 1 - y) * WING_W + x) * 4;
      data.set([c[0], c[1], c[2], inside ? 255 : 0], i);
    }
  }
  wingTex = new THREE.DataTexture(data, WING_W, WING_H, THREE.RGBAFormat);
  wingTex.magFilter = THREE.NearestFilter;
  wingTex.minFilter = THREE.NearestFilter;
  wingTex.colorSpace = THREE.SRGBColorSpace;
  wingTex.needsUpdate = true;
  return wingTex;
}

function buildWings(model, slot) {
  const torso = model.parts.torso;
  if (!torso) return;
  const material = new THREE.MeshLambertMaterial({ map: wingTexture(), alphaTest: 0.5, side: THREE.DoubleSide });
  material.userData.base = new THREE.Color(1, 1, 1);
  model.armorMaterials.push(material);
  const w = WING_W / 32, h = WING_H / 32;
  model.wings = [];
  for (const side of [1, -1]) {
    // Pivot en haut du dos, près de la colonne ; l'étui pend vers le bas, le bord extérieur vers `side`.
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.04, 0.6, -0.19);
    pivot.rotation.order = 'ZYX';
    const geo = new THREE.BoxGeometry(w, h, 0.03);
    // Bord intérieur sur le pivot : la texture (suture à gauche) est retournée pour l'aile droite.
    if (side < 0) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(side * w / 2, -h / 2 + 0.02, -0.015);
    mesh.castShadow = true;
    mesh.userData.slot = slot;
    mesh.userData.home = mesh.position.clone();
    pivot.add(mesh);
    torso.add(pivot);
    pivot.userData.side = side;
    model.wings.push(pivot);
    model.armorMeshes.push(mesh);
  }
  setWings(model, 0);
}

/**
 * Ouverture des élytres : 0 repliées le long du dos, 1 grandes ouvertes (vol plané).
 * `flutter` : petit frémissement (0..1) ; `time` en secondes.
 */
export function setWings(model, open, flutter = 0, time = 0) {
  for (const pivot of model.wings ?? []) {
    const s = pivot.userData.side;
    const f = flutter * Math.sin(time * 38 + s) * 0.05;
    // Repliées : presque à plat contre le dos, un peu écartées en bas. Ouvertes : en V vers l'arrière.
    pivot.rotation.set(0.12 + open * 0.38, 0, s * (0.16 + open * 1.1 + f));
  }
}
