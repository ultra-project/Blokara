// Objet tenu en main : maillage 3D d'un bloc (cube texturé, ou ses boîtes pour un escalier, une dalle…)
// ou d'un objet plat (outil, nourriture, plante, torche…) extrudé pixel par pixel à partir de son icône.
// Géométries et textures sont mises en cache par objet ; chaque appel rend des matériaux neufs,
// qu'on peut teinter selon la lumière (main à la 1re personne, modèle du joueur à la 3e personne).
import * as THREE from 'three';
import { buildTrident, disposeTrident } from '../render/tridentModel.js';
import { ioannaItemGeometry } from '../render/ioannaVoxels.js';
import { getItem } from '../items/items.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { iconCanvas, blockFacePixels, iconBoxes, isFlatBlockIcon } from '../items/icons.js';
import { buildChunkMesh, PAD, paddedIndex } from '../world/mesher.js';
import { CHUNK_HEIGHT } from '../world/constants.js';

// --- Blocs dessinés comme dans le monde ----------------------------------------------------------
// Un bloc tenu ou animé passe par le même mailleur et le même shader que les blocs posés : mêmes
// motifs, même ombrage des faces, même éclairage (ciel, torches, jour et nuit). Le matériau est une
// variante « locale » du matériau du terrain (motifs liés au bloc, pas à sa position dans le monde),
// fournie par main.js ; sans lui (tests sans navigateur), on retombe sur des cubes texturés simples.
let terrainMaterial = null;
export function setTerrainMaterial(material) {
  terrainMaterial = material;
}
/** Matériau « local » du terrain (null hors navigateur) : coffres animés (render/chestAnimations.js). */
export function getTerrainMaterial() {
  return terrainMaterial;
}

const terrainGeos = new Map();
/** Géométrie du bloc `num` (cube de 0 à 1) tel que le dessine le terrain, partagée ; null hors cube. */
export function terrainGeometry(num) {
  if (terrainGeos.has(num)) return terrainGeos.get(num);
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  const { solid } = buildChunkMesh(padded, 0, 0, null);
  let geo = null;
  if (solid.idx.length) {
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(solid.pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(solid.nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(solid.col, 3));
    geo.setAttribute('blockInfo', new THREE.BufferAttribute(solid.info, 3));
    geo.setAttribute('lightLevels', new THREE.BufferAttribute(solid.lit, 2));
    geo.setIndex(new THREE.BufferAttribute(solid.idx, 1));
    geo.computeBoundingSphere();
  }
  terrainGeos.set(num, geo);
  return geo;
}

function buildTerrainBlock(num) {
  const base = terrainGeometry(num);
  if (!base) return null;
  // Géométrie propre à l'instance : seul l'attribut de lumière change, le reste est partagé.
  const geo = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color', 'blockInfo']) geo.setAttribute(name, base.getAttribute(name));
  geo.setIndex(base.index);
  const light = base.getAttribute('lightLevels').clone();
  geo.setAttribute('lightLevels', light);
  geo.boundingSphere = base.boundingSphere;
  const mesh = new THREE.Mesh(geo, terrainMaterial);
  mesh.position.set(-0.5, -0.5, -0.5); // le maillage va de 0 à 1 : on le centre
  mesh.castShadow = true;
  const group = new THREE.Group();
  group.add(mesh);
  let lastSky = -1, lastBlock = -1;
  return {
    group, kind: 'block', materials: [], terrain: true,
    /** Niveaux de lumière (0..1) du ciel et des blocs, comme ceux d'un bloc posé à cet endroit. */
    setLight(sky, block) {
      if (Math.abs(sky - lastSky) < 0.004 && Math.abs(block - lastBlock) < 0.004) return;
      lastSky = sky; lastBlock = block;
      for (let i = 0; i < light.count; i++) light.setXY(i, sky, block);
      light.needsUpdate = true;
    },
    dispose() { geo.dispose(); },
  };
}


const faceTextures = new Map();
function faceTexture(num, face) {
  const k = `${num}:${face}`;
  let tex = faceTextures.get(k);
  if (tex) return tex;
  const px = blockFacePixels(num, face);
  // Ligne 0 d'une DataTexture = bas de l'image : on retourne les lignes.
  const data = new Uint8Array(16 * 16 * 4);
  for (let j = 0; j < 16; j++) data.set(px.subarray(j * 64, j * 64 + 64), (15 - j) * 64);
  tex = new THREE.DataTexture(data, 16, 16, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  faceTextures.set(k, tex);
  return tex;
}

/** Boîte [x0, y0, z0, x1, y1, z1] (unités de bloc) dont les UV suivent la position dans le bloc. */
function boxGeometry(b) {
  const [x0, y0, z0, x1, y1, z1] = b;
  const geo = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  geo.translate((x0 + x1) / 2 - 0.5, (y0 + y1) / 2 - 0.5, (z0 + z1) / 2 - 0.5);
  const uv = geo.attributes.uv;
  // Faces dans l'ordre de BoxGeometry : +x, −x, +y, −y, +z, −z ; (u, v) suivent (z, y), (x, z) ou (x, y).
  const ranges = [[z1, z0, y0, y1], [z0, z1, y0, y1], [x0, x1, z0, z1], [x0, x1, z1, z0], [x0, x1, y0, y1], [x1, x0, y0, y1]];
  for (let f = 0; f < 6; f++) {
    const [u0, u1, v0, v1] = ranges[f];
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i));
    }
  }
  return geo;
}

const blockGeos = new Map();
function blockGeometries(num) {
  let geos = blockGeos.get(num);
  if (geos) return geos;
  const def = BLOCK_DEFS[num];
  const boxes = def.model === 'cube' || def.model === 'liquid' || !def.model ? [[0, 0, 0, 1, 1, 1]] : iconBoxes(def);
  geos = (boxes?.length ? boxes : [[0, 0, 0, 1, 1, 1]]).map(boxGeometry);
  blockGeos.set(num, geos);
  return geos;
}

const flatGeos = new Map();
/**
 * Extrusion d'une icône 32×32 (pixels par paires, soit 16×16 « gros » pixels) : faces avant et arrière
 * de chaque pixel opaque, et bords là où le voisin est transparent. Couleurs par sommet.
 * Taille : 1 × 1, épaisseur 1/16, centrée sur l'origine, dans le plan XY.
 */
function flatGeometry(key) {
  let geo = flatGeos.get(key);
  if (geo) return geo;
  const canvas = iconCanvas(key);
  const img = canvas.getContext('2d').getImageData(0, 0, 32, 32).data;
  const N = 16, s = 1 / N, t = s / 2;
  const at = (i, j) => (i < 0 || j < 0 || i >= N || j >= N ? null : img[((j * 2) * 32 + i * 2) * 4 + 3] > 100 ? ((j * 2) * 32 + i * 2) * 4 : null);
  const pos = [], nor = [], col = [];
  const c = new THREE.Color();
  const quad = (a, b, cc, d, n, k) => {
    for (const v of [a, b, cc, a, cc, d]) { pos.push(...v); nor.push(...n); col.push(c.r * k, c.g * k, c.b * k); }
  };
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const o = at(i, j);
      if (o === null) continue;
      c.setRGB(img[o] / 255, img[o + 1] / 255, img[o + 2] / 255, THREE.SRGBColorSpace);
      const x0 = i * s - 0.5, x1 = x0 + s, y1 = 0.5 - j * s, y0 = y1 - s;
      quad([x0, y0, t], [x1, y0, t], [x1, y1, t], [x0, y1, t], [0, 0, 1], 1);
      quad([x1, y0, -t], [x0, y0, -t], [x0, y1, -t], [x1, y1, -t], [0, 0, -1], 0.9);
      if (at(i - 1, j) === null) quad([x0, y0, -t], [x0, y0, t], [x0, y1, t], [x0, y1, -t], [-1, 0, 0], 0.75);
      if (at(i + 1, j) === null) quad([x1, y0, t], [x1, y0, -t], [x1, y1, -t], [x1, y1, t], [1, 0, 0], 0.75);
      if (at(i, j - 1) === null) quad([x0, y1, t], [x1, y1, t], [x1, y1, -t], [x0, y1, -t], [0, 1, 0], 0.95);
      if (at(i, j + 1) === null) quad([x0, y0, -t], [x1, y0, -t], [x1, y0, t], [x0, y0, t], [0, -1, 0], 0.6);
    }
  }
  geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  flatGeos.set(key, geo);
  return geo;
}

/**
 * Maillage 3D du bloc numéro `num` : { group, kind: 'block', materials }, cube de 1 centré sur
 * l'origine (ou ses boîtes), ou null pour un bloc dessiné à plat (plante, torche…) ou inconnu.
 * Sert à l'objet tenu en main et aux animations de blocs (render/blockAnimations.js).
 */
export function buildBlockMesh(num) {
  if (!BLOCK_DEFS[num] || isFlatBlockIcon(num)) return null;
  if (terrainMaterial) {
    const t = buildTerrainBlock(num);
    if (t) return t;
  }
  const def = BLOCK_DEFS[num];
  const group = new THREE.Group();
  const materials = [];
  const glass = def.pattern === 'glass' || def.layer === 'translucent';
  const make = (face) => {
    const m = new THREE.MeshLambertMaterial({ map: faceTexture(num, face), transparent: glass, alphaTest: glass ? 0.05 : 0 });
    materials.push(m);
    return m;
  };
  const side = make('side'), top = make('top'), bottom = make('bottom');
  for (const geo of blockGeometries(num)) {
    const mesh = new THREE.Mesh(geo, [side, side, top, bottom, side, side]);
    mesh.castShadow = true;
    group.add(mesh);
  }
  return { group, kind: 'block', materials };
}

/**
 * Maillage de l'objet `key` : { group, kind: 'block' | 'flat', materials }. Le bloc est un cube de 1
 * centré sur l'origine ; l'objet plat un carré de 1 dans le plan XY (pointe des outils en haut à droite).
 */
export function buildHeldItem(key) {
  const item = getItem(key);
  const group = new THREE.Group();
  const materials = [];
  if (!item) return { group, kind: 'none', materials };
  const num = item.kind === 'block' ? item.block : null;
  if (num !== null && num !== undefined) {
    const block = buildBlockMesh(num);
    if (block) return block;
  }
  if (key === 'trident') {
    // Trident : le vrai modèle 3D (render/tridentModel.js), couché sur la diagonale de l'icône, les dents
    // en haut à droite et la traverse dans le plan de l'icône. Matériaux partagés : rien à libérer.
    const t = buildTrident();
    t.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
      new THREE.Vector3(-1, 1, 0).normalize(), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 1, 0).normalize()));
    group.add(t);
    return { group, kind: 'flat', materials, tool: true, toolType: 'trident', dispose: () => disposeTrident(t) };
  }
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  materials.push(m);
  // Clés et baguette d'Ιωάννα : de vrais voxels en volume (render/ioannaVoxels.js), pas une icône extrudée.
  const mesh = new THREE.Mesh(ioannaItemGeometry(key) ?? flatGeometry(key), m);
  mesh.castShadow = true;
  group.add(mesh);
  return { group, kind: 'flat', materials, tool: !!item.tool, toolType: item.tool?.type };
}

/** Teinte (0..1+) de tous les matériaux d'un objet tenu. */
export function tintHeldItem(held, k) {
  for (const m of held.materials) {
    if (m.userData.base) m.color.copy(m.userData.base).multiplyScalar(k); // pièces colorées (arc 3D)
    else m.color.setScalar(k);
  }
}

export function disposeHeldItem(held) {
  held?.group.removeFromParent();
  held?.dispose?.();
  for (const m of held?.materials ?? []) m.dispose();
}
