// Île flottante de l'écran de chargement : petite île de cubes (roche suspendue, terre, herbe, sable,
// mare, arbre) construite cube par cube à mesure que le monde se charge. Ce module est pur (sans DOM) :
// la liste des cubes, leur ordre de pose, la projection isométrique et les pixels de chaque face.

/** Petit générateur déterministe (mulberry32). */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cubes de l'île, dans l'ordre de pose : de la pointe de roche sous l'île jusqu'aux feuilles de
 * l'arbre, couche par couche, un peu mélangés dans chaque couche. Chaque cube : { x, y, z, type }.
 */
export function buildIsland(seed = 7) {
  const r = rng(seed);
  const cubes = [];
  const has = new Set();
  const add = (x, y, z, type) => {
    const k = `${x},${y},${z}`;
    if (has.has(k)) return;
    has.add(k);
    cubes.push({ x, y, z, type });
  };
  const R = 5.6;
  const wobble = (x, z) => Math.sin(x * 1.7 + z * 0.9) * 0.35 + Math.cos(z * 1.3 - x * 0.6) * 0.3;
  const pond = (x, z) => (x + 2.2) ** 2 + (z - 1.6) ** 2 < 2.6;
  // Dessous : un cône de roche qui pend, plus étroit vers le bas, avec des minerais.
  for (let y = -5; y <= 1; y++) {
    const rad = y >= 0 ? R : R + y * 0.95 - 0.2;
    if (rad < 0.6) { add(0, y, 0, 'stone'); continue; }
    const layer = [];
    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        const d = Math.hypot(x, z) + wobble(x, z);
        if (d > rad) continue;
        let type = y === 1 ? 'grass' : y === 0 ? 'dirt' : 'stone';
        if (y === 0 && d > rad - 1.1) type = 'grass_side';
        if (y < 0 && r() < 0.09) type = r() < 0.5 ? 'coal' : r() < 0.6 ? 'gold' : 'diamond';
        if (y === -1 && d < rad - 1.4 && r() < 0.4) type = 'dirt';
        if (y === 1 && pond(x, z)) type = 'water';
        else if (y === 1 && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => pond(x + a, z + b))) type = 'sand';
        if (y === 0 && pond(x, z)) type = 'sand';
        layer.push({ x, y, z, type });
      }
    }
    // Dans une couche : du fond vers l'avant, un peu désordonné (on voit l'île se remplir).
    layer.sort((a, b) => (a.x + a.z + r() * 4) - (b.x + b.z + r() * 4));
    for (const c of layer) add(c.x, c.y, c.z, c.type);
  }
  // Une butte d'herbe, quelques fleurs de pierre moussue, puis l'arbre.
  for (const [x, z] of [[2, -1], [3, -1], [2, 0], [3, 0], [2, -2]]) add(x, 2, z, 'grass');
  add(3, 3, -1, 'grass');
  add(-3, 2, -3, 'mossy');
  add(4, 2, 3, 'stone');
  const tx = 0, tz = -3;
  for (let y = 2; y <= 5; y++) add(tx, y, tz, 'log');
  const leaves = [];
  for (let y = 5; y <= 7; y++) {
    const rad = y === 7 ? 1.1 : 2.1;
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        if (Math.hypot(x, z) > rad || (x === 0 && z === 0 && y < 6)) continue;
        if (Math.abs(x) === 2 && Math.abs(z) === 2) continue;
        leaves.push({ x: tx + x, y, z: tz + z });
      }
    }
  }
  leaves.sort((a, b) => a.y - b.y || r() - 0.5);
  for (const l of leaves) add(l.x, l.y, l.z, 'leaves');
  return cubes;
}

/** Profondeur pour l'ordre de dessin (du fond vers le spectateur, qui regarde depuis +x, +y, +z). */
export const depthOf = (c) => c.x + c.y + c.z;

/** Position à l'écran (coin haut-gauche du sprite) d'un cube, pour une demi-largeur de cube `u`. */
export function project(c, u) {
  return { sx: (c.x - c.z) * u - u, sy: ((c.x + c.z) * u) / 2 - c.y * u - u };
}

// Couleurs de base [r, g, b] et petites variations par pixel : des textures carrées, proches du réel.
const BASE = {
  grass: [96, 170, 58], dirt: [134, 92, 56], stone: [122, 124, 130], sand: [219, 203, 140],
  water: [44, 130, 214], log: [104, 74, 44], leaves: [58, 128, 44], mossy: [104, 122, 96],
  coal: [122, 124, 130], gold: [122, 124, 130], diamond: [122, 124, 130], grass_side: [134, 92, 56],
};
const ORE = { coal: [36, 36, 40], gold: [236, 196, 70], diamond: [92, 226, 220] };

/**
 * Couleur [r, g, b, a] du pixel (i, j) — 8 × 8 par face — d'une face ('top', 'left', 'right') d'un
 * cube de type `type`. j = 0 en haut de la face (côtés) ou au fond (dessus).
 */
export function facePixel(type, face, i, j, rand) {
  const n = rand();
  let [r, g, b] = BASE[type] ?? BASE.stone;
  let a = 255;
  const vary = (k) => { r *= k; g *= k; b *= k; };
  if (type === 'grass' || type === 'grass_side') {
    if (face === 'top' && type === 'grass') { vary(0.86 + n * 0.28); if (n > 0.93) [r, g, b] = [128, 196, 80]; }
    else {
      // Côté : bord d'herbe irrégulier, puis la terre avec des cailloux.
      const edge = 2 + ((i * 7 + 3) % 3 === 0 ? 1 : 0);
      if (j < edge && type === 'grass') { [r, g, b] = BASE.grass; vary(0.8 + n * 0.25); }
      else if (type === 'grass_side' && face === 'top') { [r, g, b] = BASE.grass; vary(0.84 + n * 0.3); }
      else { vary(0.82 + n * 0.3); if (n > 0.94) [r, g, b] = [150, 146, 140]; }
    }
  } else if (type === 'log') {
    if (face === 'top') {
      const d = Math.max(Math.abs(i - 3.5), Math.abs(j - 3.5));
      [r, g, b] = d > 3 ? BASE.log : (Math.floor(d) % 2 ? [176, 136, 84] : [150, 112, 66]);
      vary(0.92 + n * 0.12);
    } else vary(i % 3 === 0 ? 0.72 : 0.92 + n * 0.16);
  } else if (type === 'leaves') {
    vary(0.7 + n * 0.45);
    if (n < 0.1) [r, g, b] = [30, 70, 26];
    if (n > 0.97) [r, g, b] = [214, 64, 64]; // une pomme
  } else if (type === 'water') {
    a = face === 'top' ? 215 : 190;
    vary(0.9 + n * 0.15);
    if (face === 'top' && (i + j * 2) % 7 === 0) [r, g, b] = [150, 214, 255];
  } else if (type === 'sand') {
    vary(0.9 + n * 0.16);
  } else if (type === 'mossy') {
    vary(0.85 + n * 0.25);
    if (n > 0.55) [r, g, b] = [88, 140, 60];
  } else {
    // Pierre (et minerais) : taches grises, quelques fissures, minerai en amas de 2 × 2.
    vary(0.84 + n * 0.26);
    if (n < 0.05) vary(0.7);
    const ore = ORE[type];
    if (ore && ((i >> 1) + (j >> 1) * 3) % 5 === 1 && n > 0.25) [r, g, b] = ore;
  }
  return [Math.min(255, r), Math.min(255, g), Math.min(255, b), a];
}

/** Ombrage des faces : la lumière vient d'en haut, un peu de la gauche. */
export const FACE_SHADE = { top: 1, left: 0.8, right: 0.62 };

/** Courbe de chute d'un cube posé : descend, rebondit un peu, se pose (0 → 1). */
export function dropOffset(k) {
  if (k >= 1) return 0;
  // Rebond amorti (easeOutBounce simplifié en deux bonds).
  if (k < 0.62) { const x = k / 0.62; return 1 - x * x; }
  const x = (k - 0.62) / 0.38;
  return 0.12 * Math.sin(x * Math.PI) * (1 - x * 0.4);
}
