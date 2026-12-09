// Trident en 3D (lancé, planté) : hampe de bois sombre cerclée de bronze, poignée gainée de cuir,
// tête d'acier forgé à trois dents barbelées, patinée de vert-de-mer. Pointe vers +Z, centre de masse
// à l'origine. Textures peintes pixel par pixel (1/32 de bloc), tout en carrés.
import * as THREE from 'three';

const PX = 32;
const cache = new Map();

function hash(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177);
  h ^= h >>> 13; h = Math.imul(h, 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** Une texture de `w` × `h` texels peinte par `paint(x, y) → [r, g, b]` (0..1). */
function paintTexture(w, h, paint) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = paint(x, y);
      data.set([Math.round(Math.min(1, c[0]) * 255), Math.round(Math.min(1, c[1]) * 255), Math.round(Math.min(1, c[2]) * 255), 255], (y * w + x) * 4);
    }
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

const WOOD = [0.36, 0.25, 0.16], WOOD_D = [0.22, 0.15, 0.09];
const LEATHER = [0.3, 0.19, 0.12], LEATHER_L = [0.45, 0.31, 0.2];
const BRONZE = [0.66, 0.48, 0.24], BRONZE_L = [0.86, 0.7, 0.42];
const STEEL = [0.6, 0.66, 0.68], STEEL_L = [0.86, 0.9, 0.9], STEEL_D = [0.3, 0.34, 0.36];
const PATINA = [0.36, 0.62, 0.56];

/** Matériau d'un style : 'wood' (hampe), 'grip' (cuir), 'ring' (bronze), 'steel' (tête). */
function material(style, len) {
  const key = `${style}:${len}`;
  let m = cache.get(key);
  if (m) return m;
  const h = Math.max(2, Math.round(len * PX));
  const tex = paintTexture(4, h, (x, y) => {
    const n = hash(x, y, style.length) - 0.5;
    switch (style) {
      case 'wood': return mix(WOOD, WOOD_D, 0.4 + 0.5 * Math.abs(Math.sin(x * 2.1 + y * 0.25)) + n * 0.3);
      case 'grip': return y % 3 === 0 ? mix(LEATHER, [0.12, 0.08, 0.05], 0.5) : mix(LEATHER, LEATHER_L, (x === 1 ? 0.6 : 0.2) + n * 0.4);
      case 'ring': return mix(BRONZE, BRONZE_L, (x === 1 ? 0.7 : 0.15) + n * 0.3);
      default: {
        // Acier : reflet le long de l'arête, patine verte dans les creux, piqûres sombres.
        let c = mix(STEEL, STEEL_L, x === 1 ? 0.7 : 0.1);
        if (hash(x, y, 9) < 0.28) c = mix(c, PATINA, 0.55);
        if (hash(x, y, 3) < 0.06) c = mix(c, STEEL_D, 0.7);
        return c.map((v) => v * (0.92 + n * 0.15));
      }
    }
  });
  m = new THREE.MeshLambertMaterial({ map: tex });
  cache.set(key, m);
  return m;
}

// [style, taille [x, y, z], centre [x, y, z]] : hampe le long de Z.
const PARTS = [
  ['wood', [0.07, 0.07, 1.1], [0, 0, -0.25]],
  ['ring', [0.1, 0.1, 0.05], [0, 0, -0.8]],             // talon
  ['grip', [0.09, 0.09, 0.3], [0, 0, -0.15]],            // poignée gainée
  ['ring', [0.1, 0.1, 0.04], [0, 0, 0.01]],
  ['ring', [0.1, 0.1, 0.04], [0, 0, -0.31]],
  ['ring', [0.11, 0.11, 0.06], [0, 0, 0.31]],            // virole sous la tête
  ['steel', [0.36, 0.06, 0.06], [0, 0, 0.37]],           // traverse
  ['steel', [0.06, 0.06, 0.36], [0, 0, 0.56]],           // dent centrale
  ['steel', [0.04, 0.04, 0.1], [0, 0, 0.78]],            // pointe
  ['steel', [0.05, 0.05, 0.26], [0.155, 0, 0.51]],       // dents latérales
  ['steel', [0.05, 0.05, 0.26], [-0.155, 0, 0.51]],
  ['steel', [0.035, 0.035, 0.07], [0.155, 0, 0.67]],
  ['steel', [0.035, 0.035, 0.07], [-0.155, 0, 0.67]],
  ['steel', [0.07, 0.035, 0.035], [0.11, 0, 0.6]],       // barbillons
  ['steel', [0.07, 0.035, 0.035], [-0.11, 0, 0.6]],
  ['steel', [0.035, 0.035, 0.06], [0.04, 0, 0.7]],
  ['steel', [0.035, 0.035, 0.06], [-0.04, 0, 0.7]],
];

/** Groupe Three.js d'un trident (à placer et orienter ; ne pas libérer les matériaux, ils sont partagés). */
export function buildTrident() {
  const g = new THREE.Group();
  for (const [style, size, center] of PARTS) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material(style, size[2]));
    m.position.fromArray(center);
    m.castShadow = true;
    g.add(m);
  }
  return g;
}

export function disposeTrident(g) {
  g.traverse((o) => o.geometry?.dispose());
  g.removeFromParent();
}

/** Teinte (lumière) partagée par tous les tridents. */
export function tintTridents(k) {
  for (const m of cache.values()) m.color.setScalar(k);
}
