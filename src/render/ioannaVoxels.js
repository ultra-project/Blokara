// Objets d'Ιωάννα en vrais voxels (en main, au sol, au-dessus des socles de la Scène) : l'icône 16 × 16
// sert de plan, chaque pixel devient une colonne de cubes dont la profondeur dépend de la pièce.
//
//  - Clés des neuf biomes : anneau de l'anneau épais (5 voxels) au métal biseauté, gemme taillée qui
//    dépasse des deux côtés (7 voxels, facettes claires devant, arêtes sombres), tige et panneton plus fins
//    (3 voxels) ; couleurs de items.json (métal = `color`, gemme = `spots`).
//  - Baguette à bulle : manche de bois torsadé d'or, bulle sphérique (profondeur selon la distance au
//    centre, donc ronde de tous les côtés) avec l'étoile d'or en relief au milieu.
//
// Géométrie : cubes de 1/16, faces cachées supprimées, couleurs aux sommets ombrées par orientation,
// centrée sur l'origine dans le plan XY comme les objets plats de player/heldItem.js.
import * as THREE from 'three';
import { MASKS_OBJETS } from '../items/iconMasks.js';
import { getItem } from '../items/items.js';

const N = 16;
const cache = new Map();

const hexRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const mul = (c, k) => c.map((v) => Math.min(1, v * k));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/**
 * Géométrie de voxels : `colorAt(x, y, z)` → [r, g, b] (0..1, sRGB) ou null, pour x ∈ [0, W), y ∈ [0, H)
 * (0 en bas), z ∈ [0, D) (D − 1 devant). Cubes de `size`, centrés sur l'origine.
 */
export function voxelGeometry(W, H, D, colorAt, size = 1 / N) {
  const grid = new Array(W * H * D);
  const idx = (x, y, z) => (z * H + y) * W + x;
  for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) grid[idx(x, y, z)] = colorAt(x, y, z);
  const filled = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D && !!grid[idx(x, y, z)];
  const pos = [], nor = [], col = [];
  const c = new THREE.Color();
  const ox = -W / 2, oy = -H / 2, oz = -D / 2;
  const FACES = [
    { n: [1, 0, 0], k: 0.82, v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { n: [-1, 0, 0], k: 0.82, v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { n: [0, 1, 0], k: 1.12, v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { n: [0, -1, 0], k: 0.62, v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], k: 1.0, v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], k: 0.9, v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
  ];
  for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = grid[idx(x, y, z)];
    if (!rgb) continue;
    for (const f of FACES) {
      if (filled(x + f.n[0], y + f.n[1], z + f.n[2])) continue;
      c.setRGB(Math.min(1, rgb[0] * f.k), Math.min(1, rgb[1] * f.k), Math.min(1, rgb[2] * f.k), THREE.SRGBColorSpace);
      const q = f.v.map(([a, b, d]) => [(ox + x + a) * size, (oy + y + b) * size, (oz + z + d) * size]);
      for (const v of [q[0], q[1], q[2], q[0], q[2], q[3]]) { pos.push(...v); nor.push(...f.n); col.push(c.r, c.g, c.b); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/** Clé en voxels : métal `metal`, gemme `gem` (couleurs hexadécimales). */
export function keyVoxelGeometry(metal = '#f6d24a', gem = '#fff7d0') {
  const id = `cle|${metal}|${gem}`;
  if (cache.has(id)) return cache.get(id);
  const mask = MASKS_OBJETS.cle_ioanna;
  const M = hexRgb(metal), G = hexRgb(gem);
  const D = 7, mid = 3;
  const geo = voxelGeometry(N, N, D, (x, y, z) => {
    const ch = mask[N - 1 - y][x];
    if (ch === '.') return null;
    const bow = N - 1 - y <= 8;
    const isGem = ch === 'p' || ch === 'P' || ch === 'w';
    const half = isGem ? 3 : bow ? 2 : 1;
    const dz = z - mid;
    if (Math.abs(dz) > half) return null;
    const edge = Math.abs(dz) === half;
    if (isGem) {
      // Gemme taillée : table claire devant et derrière, culasse plus sombre, éclat blanc (w).
      if (ch === 'w') return edge ? [1, 1, 1] : mix(G, [1, 1, 1], 0.6);
      const facet = edge ? 1.18 : Math.abs(dz) === 2 ? 0.95 : 0.72;
      return mul(ch === 'P' ? mul(G, 0.78) : G, facet);
    }
    if (ch === 'o') return mul(M, edge ? 0.42 : 0.5);                      // liseré : métal bruni
    const tone = ch === 'H' ? 1.3 : ch === 'D' ? 0.62 : 1;
    return mul(M, tone * (edge ? 1.06 : 0.88));                            // biseau : faces avant/arrière plus claires
  });
  cache.set(id, geo);
  return geo;
}

/** Baguette à bulle en voxels : bulle ronde, étoile d'or en relief, manche torsadé. */
export function wandVoxelGeometry(color = '#ff9ad8', spots = '#ffe27a') {
  const id = `baguette|${color}|${spots}`;
  if (cache.has(id)) return cache.get(id);
  const mask = MASKS_OBJETS.baguette_bulle;
  const C = hexRgb(color), S = hexRgb(spots), WOOD = hexRgb('#8a6232'), WOOD_D = hexRgb('#5a3e1e'), GOLD = hexRgb('#e8c040');
  const D = 9, mid = 4;
  // Centre de la bulle (pixels des lignes 0 à 7, colonnes 7 à 15).
  const cx = 11.6, cy = 3.6, R = 4.6;
  const geo = voxelGeometry(N, N, D, (x, y, z) => {
    const j = N - 1 - y, ch = mask[j][x];
    if (ch === '.') return null;
    const dz = z - mid;
    const inBubble = j <= 7 && x >= 7 && ch !== 's' && ch !== 'S';
    if (inBubble) {
      const d = Math.hypot(x + 0.5 - cx, j + 0.5 - cy);
      const half = Math.floor(Math.sqrt(Math.max(0, R * R - d * d)) * 0.9);
      const star = ch === 'y' || ch === 'Y';
      if (Math.abs(dz) > Math.max(star ? half + 1 : half, 0)) return null;
      if (star) return mul(ch === 'Y' ? mul(GOLD, 0.8) : GOLD, Math.abs(dz) >= half ? 1.2 : 0.9);
      // Pellicule de savon : reflets irisés selon la profondeur, liseré plus soutenu.
      const iri = mix(C, [0.75, 0.9, 1], (dz + mid) / D * 0.5);
      if (ch === 'o') return mul(iri, 0.7);
      if (ch === 'w' || ch === 'H') return mix(iri, [1, 1, 1], 0.6);
      if (ch === 'D' || ch === 'P') return mul(iri, 0.8);
      if (ch === 'p') return mix(S, [1, 1, 1], 0.3);
      return iri;
    }
    if (Math.abs(dz) > 1) return null;
    // Manche : bois, ruban d'or en spirale (alterné selon x + y + z).
    if (ch === 'y' || ch === 'Y') return ch === 'Y' ? mul(GOLD, 0.75) : GOLD;
    if ((x + j + z) % 4 === 0) return mul(GOLD, Math.abs(dz) === 1 ? 1.05 : 0.9);
    if (ch === 'o') return mul(WOOD_D, 0.8);
    return ch === 'S' ? WOOD_D : WOOD;
  });
  cache.set(id, geo);
  return geo;
}

/** Géométrie voxel de l'objet `key` d'Ιωάννα (clés, baguette), ou null pour les autres objets. */
export function ioannaItemGeometry(key) {
  const it = getItem(key);
  if (!it?.icon) return null;
  if (it.icon.shape === 'cle_ioanna') return keyVoxelGeometry(it.icon.color, it.icon.spots);
  if (key === 'baguette_bulle') return wandVoxelGeometry(it.icon.color, it.icon.spots);
  return null;
}
