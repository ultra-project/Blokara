// Textures peintes pixel par pixel (16×16), au plus près des matériaux réels.
//
// Les motifs procéduraux du shader de terrain (TerrainMaterial.js) suffisent pour la pierre ou les
// planches, mais certains blocs naturels n'avaient qu'un grain aléatoire (« speckle ») ou empruntaient
// le motif d'un autre (le nid d'abeilles dessinait une botte de foin). Ici, chaque bloc a de vrais
// dessins : brins de foin et ficelle, papier mâché du nid, alvéoles de cire, cristaux du granite…
//
// Une seule source pour tout le jeu : les tuiles sont calculées en JS, rangées dans un atlas
// (TerrainMaterial.js, `uBlockTex`) et lues telles quelles par l'icône et le bloc tenu en main
// (items/icons.js). Chaque face existe en 4 tirages (mêmes formes, détails différents), choisis par
// bloc dans le shader : un mur de foin ne montre pas la même tuile répétée.
//
// Codage pour le mailleur (le nombre de motifs est plein, voir mesher.js) : motif 'none' (0) et
// variante TEX_VARIANT + 5 × jeu + rôle ; rôles : dessus, dessous, côté, face avant, côté tourné
// (bottes couchées : le brin suit l'axe).
import { BLOCK_DEFS, BLOCK_COUNT } from './blocks.js';
import { buildingTextures } from './buildingTextures.js';
import { ioannaTextures } from './ioannaTextures.js';
import { abyssTextures } from './abyssTextures.js';
import { railingTextures } from './railingTextures.js';
import { fenetresTextures } from './fenetresTextures.js';

export const TEX_VARIANT = 512;
export const TEX_ROLE = { top: 0, bottom: 1, side: 2, front: 3, sideRot: 4 };
export const TEX_ROLES = 5;
export const TEX_DRAWS = 4;

// --- Outils ---------------------------------------------------------------------------------------

const hex = (s) => { const n = parseInt(s.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const W = (v) => ((v % 16) + 16) % 16;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashI = (a, b, c = 0) => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Bruit de valeur qui se raccorde tous les 16 pixels (période = 16 / pas). */
function tileNoiseBase(seed, step) {
  const n = 16 / step;
  const g = (i, j) => hashI(W(i * step) / step | 0, W(j * step) / step | 0, seed);
  return (x, y) => {
    const fx = x / step, fy = y / step;
    const i = Math.floor(fx), j = Math.floor(fy);
    const u = fx - i, v = fy - j;
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const a = g(i % n, j % n), b = g((i + 1) % n, j % n), c = g(i % n, (j + 1) % n), d = g((i + 1) % n, (j + 1) % n);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
}
/** Même bruit, mémorisé aux pixels entiers (les peintres l'interrogent surtout là). */
const tileNoise = (seed, step) => {
  const f = tileNoiseBase(seed, step), memo = new Float64Array(256).fill(NaN);
  return (x, y) => {
    if ((x | 0) !== x || (y | 0) !== y) return f(x, y);
    const k = W(y) * 16 + W(x);
    let v = memo[k];
    if (v !== v) v = memo[k] = f(x, y);
    return v;
  };
};
function fbm(seed) {
  const a = tileNoise(seed, 8), b = tileNoise(seed + 1, 4), c = tileNoise(seed + 2, 2);
  return (x, y) => a(x, y) * 0.55 + b(x, y) * 0.3 + c(x, y) * 0.15;
}

/** Germes répartis sur la tuile ; plus proche germe (distance torique). */
function seeds(rnd, n, minGap = 0) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 30; tries++) {
    const s = { x: rnd() * 16, y: rnd() * 16, r: rnd() };
    if (minGap && out.some((o) => torus(o.x - s.x, o.y - s.y) < minGap)) continue;
    out.push(s);
  }
  return out;
}
const wrapD = (d) => { d = Math.abs(d) % 16; return Math.min(d, 16 - d); };
const torus = (dx, dy) => Math.hypot(wrapD(dx), wrapD(dy));
const wrapV = (d) => { d %= 16; if (d > 8) d -= 16; if (d < -8) d += 16; return d; };
function nearest(list, x, y) {
  let i1 = -1, d1 = 1e9, d2 = 1e9;
  for (let i = 0; i < list.length; i++) {
    const d = torus(list[i].x - x, list[i].y - y);
    if (d < d1) { d2 = d1; d1 = d; i1 = i; } else if (d < d2) d2 = d;
  }
  const s = list[i1];
  return { i: i1, s, d1, d2, dx: wrapV(x - s.x), dy: wrapV(y - s.y) };
}

class Tile {
  constructor() { this.px = new Float32Array(16 * 16 * 3); this.a = new Float32Array(256).fill(1); }
  getA(x, y) { return this.a[W(y) * 16 + W(x)]; }
  setA(x, y, v) { this.a[W(y) * 16 + W(x)] = v; }
  get(x, y) { const o = (W(y) * 16 + W(x)) * 3; return [this.px[o], this.px[o + 1], this.px[o + 2]]; }
  set(x, y, c) { const o = (W(y) * 16 + W(x)) * 3; this.px[o] = c[0]; this.px[o + 1] = c[1]; this.px[o + 2] = c[2]; }
  shade(x, y, k) { this.set(x, y, mul(this.get(x, y), k)); }
  each(fn) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) this.set(x, y, fn(x, y, this.get(x, y))); }
}

/** Palette : t de 0 (sombre) à 1 (clair) entre des couleurs ordonnées. */
const ramp = (cols) => (t) => {
  t = clamp01(t) * (cols.length - 1);
  const i = Math.min(cols.length - 2, Math.floor(t));
  return mix(cols[i], cols[i + 1], t - i);
};

// --- Foin, paille, algues séchées ------------------------------------------------------------------

/** Côté d'une botte debout : brins verticaux serrés, deux ficelles qui font le tour. */
const baleSide = (o) => (c, rnd) => {
  const tone = ramp(o.hay);
  const n = tileNoise(o.seed ?? 3, 4);
  c.each((x, y) => tone(0.18 + n(x, y) * 0.2));
  // Brins : traits verticaux de 6 à 14 pixels, parfois un peu penchés, clairs au milieu ;
  // assez serrés pour couvrir le fond, qui ne paraît que dans quelques creux.
  for (let k = 0; k < 130; k++) {
    let x = Math.floor(rnd() * 16);
    const y0 = Math.floor(rnd() * 16), len = 6 + Math.floor(rnd() * 9);
    const t = 0.45 + rnd() * 0.55, lean = rnd() < 0.3 ? (rnd() < 0.5 ? -1 : 1) : 0;
    const every = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < len; i++) {
      if (lean && i > 0 && i % every === 0) x += lean;
      const mid = 1 - Math.abs(i / (len - 1 || 1) - 0.5) * 0.5;
      c.set(x, y0 + i, tone(t * mid));
      if (o.straw && i === 1 && rnd() < 0.5) c.set(x, y0 + i, mix(tone(1), [1, 1, 0.92], 0.35)); // tige creuse luisante
    }
    if (o.straw && rnd() < 0.25) c.set(x, y0 + len, mul(tone(t), 0.75)); // nœud de la tige
  }
  // Ficelles : 2 pixels de haut, torsadées ; ombre et foin bombé autour.
  for (const r of o.bands ?? [3, 11]) {
    for (let x = 0; x < 16; x++) {
      c.shade(x, r - 1, 1.12);
      c.shade(x, r + 2, 0.62);
      c.shade(x, r + 3, 0.85);
      const twist = (x + (r >> 1)) % 3;
      c.set(x, r, mul(o.twine, twist === 0 ? 0.8 : twist === 1 ? 1.15 : 1.0));
      c.set(x, r + 1, mul(o.twine, twist === 2 ? 0.62 : 0.78));
    }
  }
};

/** Bout coupé d'une botte : brins courts emmêlés, couches pressées (galettes). */
const baleEnd = (o) => (c, rnd) => {
  const tone = ramp(o.hay);
  const clump = tileNoise(o.seed ?? 3, 4);
  c.each((x, y) => tone(0.05 + clump(x, y) * 0.12));
  // Brins coupés, surtout couchés dans le sens de la presse (horizontaux), quelques-uns de travers.
  const dirs = [[1, 0], [1, 0], [1, 0], [1, 1], [1, -1], [0, 1]];
  for (let k = 0; k < 95; k++) {
    let x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16);
    const [dx, dy] = dirs[Math.floor(rnd() * dirs.length)], len = 2 + Math.floor(rnd() * 4);
    const t = 0.3 + rnd() * 0.5 + clump(x, y) * 0.25;
    for (let i = 0; i < len; i++) { c.set(x, y, tone(t * (i === 0 || i === len - 1 ? 0.8 : 1))); x += dx; y += dy; }
  }
  // Galettes : la presse tasse le foin en couches de 5 à 6 pixels, séparées par un creux.
  for (const r of [0, 5, 11]) for (let x = 0; x < 16; x++) if (rnd() < 0.7) c.shade(x, r + (rnd() < 0.2 ? 1 : 0), 0.62);
  for (let k = 0; k < 10; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), tone(0));
  if (o.straw) for (let k = 0; k < 10; k++) { // bouts de tiges creuses : anneau clair, cœur sombre
    const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16);
    c.set(x, y, mul(tone(0.1), 0.7)); c.set(x - 1, y, tone(1)); c.set(x, y + 1, tone(0.8));
  }
};

/** Algues séchées : feuilles ridées tassées en couches, sel blanc, deux cordes de jute. */
const kelpSide = (c, rnd) => {
  const tone = ramp([hex('#141c10'), hex('#24311a'), hex('#33432a'), hex('#4c5530'), hex('#5f6638')]);
  const wob = tileNoise(11, 4), fine = tileNoise(12, 2);
  c.each((x, y) => {
    const yy = y + Math.round((wob(x, y) - 0.5) * 3);
    const layer = Math.floor(W(yy) / 3), ly = W(yy) % 3;
    const t = 0.35 + hashI(layer, 0, 5) * 0.45 + (fine(x, y) - 0.5) * 0.3;
    return tone(ly === 0 ? t + 0.2 : ly === 2 ? t - 0.3 : t);
  });
  for (let k = 0; k < 3; k++) { // efflorescences de sel (mannitol) des algues séchées
    const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16);
    c.set(x, y, hex('#8f8f74')); if (rnd() < 0.5) c.set(x + 1, y, hex('#6c6c56'));
  }
  const jute = hex('#8a7448');
  for (const cx of [3, 11]) for (let y = 0; y < 16; y++) {
    const tw = (y + cx) % 3;
    c.set(cx, y, mul(jute, tw === 0 ? 1.2 : 1)); c.set(cx + 1, y, mul(jute, tw === 1 ? 0.6 : 0.8));
    c.shade(cx + 2, y, 0.6); c.shade(cx - 1, y, 1.1);
  }
};
/** Dessus : feuille enroulée en spirale, cordes qui passent par-dessus. */
const kelpEnd = (c, rnd) => {
  const tone = ramp([hex('#0f150c'), hex('#24311a'), hex('#3a4a2a'), hex('#56603a')]);
  c.each((x, y) => {
    const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy) + 1e-3;
    const a = (Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI);
    const s = (d * 0.55 + a) % 1; // spirale d'Archimède
    let t = s < 0.3 ? 0.15 : 0.5 + hashI(Math.floor(d * 0.55 + a), 1, 9) * 0.4;
    if (d < 1.3) t = 0;
    return tone(t + (rnd() - 0.5) * 0.12);
  });
  const jute = hex('#8a7448');
  for (const cx of [3, 11]) for (let y = 0; y < 16; y++) { c.set(cx, y, mul(jute, (y + cx) % 3 === 0 ? 1.2 : 1)); c.set(cx + 1, y, mul(jute, 0.75)); }
};

// --- Abeilles : nid, ruche, rayon, miel ---------------------------------------------------------

/**
 * Rayon : alvéoles hexagonales (rangées décalées), parois de cire claire ; alvéoles operculées
 * (cire bombée), pleines de miel (ambre, reflet) ou vides (fond sombre).
 */
function comb(c, rnd, o) {
  const centers = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) centers.push({ x: i * 4 + (j % 2) * 2 + 1.5, y: j * 4 + 1.5 });
  const kind = centers.map(() => { const r = rnd(); return r < o.capped ? 0 : r < o.capped + o.honey ? 1 : 2; });
  const honey = ramp([hex('#7a3d06'), hex('#c06a0c'), hex('#e8961c'), hex('#ffc94a')]);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const px = x + 0.5, py = y + 0.5;
    let best = 1e9, second = 1e9, bi = 0, bdx = 0, bdy = 0;
    centers.forEach((s, i) => {
      const dx = wrapV(px - s.x), dy = wrapV(py - s.y);
      const d = Math.max(Math.abs(dx) * 0.87 + Math.abs(dy) * 0.5, Math.abs(dy)); // métrique hexagonale
      if (d < best) { second = best; best = d; bi = i; bdx = dx; bdy = dy; } else if (d < second) second = d;
    });
    if (second - best < 0.55) { // paroi
      c.set(x, y, mul(o.wax, 0.95 + rnd() * 0.15 + (bdy > 0 ? -0.12 : 0.05)));
      continue;
    }
    const k = kind[bi];
    if (k === 0) { // opercule : bombé, éclairé en haut à gauche
      const l = 1.02 - (bdx + bdy) * 0.09 - best * 0.06;
      c.set(x, y, mul(o.cap, l + (rnd() - 0.5) * 0.06));
    } else if (k === 1) { // miel : plus sombre au fond, reflet net
      let t = 0.55 - bdy * 0.12 + (rnd() - 0.5) * 0.08;
      if (bdx < -0.4 && bdy < -0.4) t = 1;
      c.set(x, y, honey(t));
    } else c.set(x, y, mix(hex('#3a2208'), hex('#6b4314'), 0.3 + (bdy < 0 ? 0.4 : 0) + rnd() * 0.15));
  }
}

/** Enveloppe du nid : papier de cire et de fibres mâchées, en coquilles superposées. */
function nestPaper(c, rnd) {
  // Écailles en arcs (6 × 4 pixels) posées en quinconce comme des tuiles, chacune d'une teinte :
  // l'insecte rapporte à chaque passage une fibre d'une autre couleur.
  const paper = [hex('#d9b863'), hex('#b8913f'), hex('#e6cf8e'), hex('#9a7a44'), hex('#c4a76a'), hex('#d2a850'), hex('#8c7a5c')];
  const pick = Array.from({ length: 64 }, () => paper[Math.floor(rnd() * paper.length)]);
  // Bord inférieur arrondi de chaque écaille (rangée de l'ombre selon la colonne).
  const lip = [2, 3, 3, 3, 3, 2];
  c.each((x, y) => {
    const band = Math.floor(y / 4), ly = y % 4;
    const sx = x + (band % 2) * 3, scale = Math.floor(sx / 6) % 3, lx = sx % 6;
    if (ly > lip[lx]) { // sous l'arrondi : l'écaille de la rangée suivante, dans l'ombre
      const nb = (band + 1) % 4, nsx = x + (nb % 2) * 3;
      return mul(pick[nb * 3 + Math.floor(nsx / 6) % 3], 0.55);
    }
    let k = ly === lip[lx] ? 0.68 : ly === 0 ? 1.1 : 1.0;
    if (lx === 0 || lx === 5) k *= 0.9;
    return mul(pick[band * 3 + scale], k * (0.94 + rnd() * 0.12));
  });
}
function bee(c, x, y, facingLeft) { // abeille de 3 pixels : tête noire, abdomen rayé, aile claire
  c.set(x, y, hex('#1d140a'));
  c.set(x + (facingLeft ? 1 : -1), y, hex('#e3a923'));
  c.set(x + (facingLeft ? 2 : -2), y, hex('#2a1c0c'));
  c.set(x + (facingLeft ? 1 : -1), y - 1, hex('#e6eef2'));
}
const nestSide = (c, rnd) => nestPaper(c, rnd);
const nestFront = (c, rnd) => {
  nestPaper(c, rnd);
  // Trou d'envol : bord épaissi, intérieur sombre où l'on devine le rayon.
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - 8) / 3.2, dy = (y + 0.5 - 10) / 2.4, d = Math.hypot(dx, dy);
    if (d < 1) {
      const inner = (x + y) % 4 === 0 || (x % 4 === 2 && y % 2 === 0);
      c.set(x, y, inner && d < 0.75 ? hex('#5a3509') : mix(hex('#140c04'), hex('#2a1a08'), dy < 0 ? 0 : 0.6));
    } else if (d < 1.4) c.set(x, y, mul(hex('#d9b863'), dy < 0 ? 0.72 : 1.1));
  }
  bee(c, 4, 13, false);
  if (rnd() < 0.6) bee(c, 12, 7, true);
};
const nestTop = (c, rnd) => {
  nestPaper(c, rnd);
  // Branche à laquelle le nid est suspendu : écorce grise, fissures.
  for (let x = 0; x < 16; x++) {
    for (let y = 6; y <= 9; y++) {
      const bark = (x * 3 + y * 5 + Math.floor(rnd() * 3)) % 7 === 0;
      c.set(x, y, mul(hex('#6a5640'), (y === 6 ? 1.2 : y === 9 ? 0.62 : 0.95) * (bark ? 0.7 : 1) * (0.92 + rnd() * 0.16)));
    }
    c.shade(x, 10, 0.6);
  }
  c.set(5, 7, hex('#4a3a28')); c.set(12, 8, hex('#4a3a28'));
};
const nestBottom = (c, rnd) => {
  comb(c, rnd, { wax: hex('#c08a34'), cap: hex('#e2b858'), capped: 0.25, honey: 0.6 });
  for (let x = 0; x < 16; x++) { c.shade(x, 0, 0.75); c.shade(x, 15, 0.75); }
  bee(c, 6, 9, true);
};

/** Ruche en bois : deux hausses de pin empilées, poignées creusées, assemblages à queue droite. */
function hiveBody(c, rnd, front) {
  const pine = ramp([hex('#8a6232'), hex('#b88a4c'), hex('#d0a464'), hex('#e2bd80')]);
  const grain = tileNoise(31, 2), wave = tileNoise(32, 8);
  c.each((x, y) => pine(0.55 + (grain(x * 0.5, y * 2) - 0.5) * 0.5 + Math.sin(y * 2.4 + wave(x, y) * 6) * 0.08));
  // Toit en tôle galvanisée qui déborde (rangées 0-1).
  for (let x = 0; x < 16; x++) {
    c.set(x, 0, mul(hex('#b6bcc0'), 1.05 + (x % 5 === 0 ? 0.1 : 0)));
    c.set(x, 1, mul(hex('#8d9498'), 0.9));
    c.shade(x, 2, 0.55);
  }
  // Joint entre les deux hausses.
  for (let x = 0; x < 16; x++) { c.shade(x, 9, 0.5); c.shade(x, 10, 1.12); }
  // Coins : assemblages à queue droite (doigts alternés, bois de bout plus sombre).
  for (let y = 3; y < 16; y++) for (const x of [0, 15]) if (Math.floor(y / 2) % 2 === (x === 0 ? 0 : 1)) c.shade(x, y, 0.72);
  // Poignées : entaille sombre, bord inférieur éclairé.
  for (const r of [5, 12]) {
    if (front && r === 12) continue;
    for (let x = 6; x <= 9; x++) { c.shade(x, r, 0.58); c.shade(x, r + 1, 1.15); }
  }
  if (front) {
    // Trou de vol : fente sombre en bas, planche d'envol qui dépasse, abeilles.
    for (let x = 3; x <= 12; x++) { c.set(x, 13, hex('#160d05')); c.set(x, 14, hex('#24170a')); c.set(x, 15, pine(0.95)); }
    bee(c, 6, 14, false);
    bee(c, 11, 15, true);
    if (rnd() < 0.7) bee(c, 13, 11, true);
  }
}
const hiveTop = (c, rnd) => {
  const zinc = ramp([hex('#7d8488'), hex('#a3aaae'), hex('#c3c9cc')]);
  const n = tileNoise(41, 4);
  c.each((x, y) => zinc(0.5 + (n(x, y) - 0.5) * 0.6 + (rnd() - 0.5) * 0.08));
  for (let i = 0; i < 16; i++) { c.shade(i, 0, 1.15); c.shade(0, i, 1.15); c.shade(i, 15, 0.7); c.shade(15, i, 0.7); }
  for (let k = 0; k < 5; k++) c.set(1 + Math.floor(rnd() * 14), 1 + Math.floor(rnd() * 14), mix(hex('#8a5a34'), hex('#a3aaae'), 0.4)); // rouille
  // Pierre posée sur le toit contre le vent, comme chez les apiculteurs.
  const sx = 9, sy = 5;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) if (!((x === 0 || x === 4) && (y === 0 || y === 3))) {
    c.set(sx + x, sy + y, mul(hex('#8b8378'), (y === 0 || x === 0 ? 1.18 : y === 3 || x === 4 ? 0.72 : 1) * (0.9 + rnd() * 0.15)));
  }
  for (let x = 0; x < 5; x++) c.shade(sx + x + 1, sy + 4, 0.6);
};
const hiveBottom = (c) => {
  const pine = ramp([hex('#6a4a26'), hex('#9a7240'), hex('#b88a4c')]);
  const g = tileNoise(33, 2);
  c.each((x, y) => pine(0.6 + (g(x * 0.5, y * 2) - 0.5) * 0.5 - (y % 5 === 0 ? 0.45 : 0)));
};

/** Bloc de miel : gelée ambrée, cadre plus dense, bulles d'air prises dedans, reflet. */
const jelly = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const n = tileNoise(o.seed, 4);
  c.each((x, y) => {
    const e = Math.min(x, y, 15 - x, 15 - y);
    if (e === 0) return tone(y === 15 || x === 0 ? 0.55 : 0.25);
    if (o.core && e >= 3 && e <= 3) return tone(0.22);
    const inner = o.core && e > 3;
    return tone((inner ? 0.35 : 0.62) + (n(x, y) - 0.5) * 0.25 - (y / 16) * 0.15);
  });
  for (let k = 0; k < o.bubbles; k++) {
    const x = 2 + Math.floor(rnd() * 12), y = 2 + Math.floor(rnd() * 12), big = rnd() < 0.35;
    c.set(x, y, tone(1)); if (big) { c.set(x + 1, y, tone(0.85)); c.set(x, y + 1, tone(0.8)); c.set(x + 1, y + 1, tone(0.45)); }
  }
  // Reflet de la fenêtre dans la gelée, en haut à gauche.
  for (const [x, y, a] of [[2, 2, 0.75], [3, 2, 0.55], [4, 2, 0.35], [2, 3, 0.55], [2, 4, 0.35]]) c.set(x, y, mix(tone(1), [1, 1, 1], a));
};

// --- Roches -----------------------------------------------------------------------------------

/**
 * Roche grenue (granite, diorite) : mosaïque de cristaux (Voronoï torique), un minéral par cristal,
 * teinte propre à chaque cristal, liseré sombre au contact des grains.
 */
const crystalline = (o) => (c, rnd) => {
  const list = seeds(rnd, o.grains);
  const minerals = list.map(() => { let r = rnd(); for (const m of o.minerals) { if ((r -= m.p) < 0) return m; } return o.minerals[0]; });
  const tones = list.map(() => 0.86 + rnd() * 0.24);
  const fine = tileNoise(o.seed ?? 5, 2);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const nb = nearest(list, x + 0.5, y + 0.5);
    const m = minerals[nb.i];
    let k = tones[nb.i] * (0.94 + fine(x, y) * 0.12);
    if (nb.d2 - nb.d1 < 0.45) k *= 0.84;
    if (m.glint && nb.dx < -0.3 && nb.dy < -0.3 && rnd() < 0.5) k *= 1.18; // clivage qui accroche la lumière
    c.set(x, y, mul(m.c, k));
  }
  for (let k = 0; k < (o.specks ?? 0); k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), mul(o.speckColor, 0.9 + rnd() * 0.2));
};

/** Roche à grain fin (andésite, tuf) : pâte nuancée, petits cristaux et clastes, pores. */
const fineRock = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const sd = o.seed + Math.floor(rnd() * 997);
  const n = fbm(sd), g = tileNoise(sd + 7, 1);
  c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.9 + (g(x, y) - 0.5) * 0.25 + (o.layers ? Math.sin(y * 1.3 + n(x, y) * 4) * 0.08 : 0)));
  for (const cl of o.clasts ?? []) for (let k = 0; k < cl.n; k++) {
    const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16), s = cl.size > 1 && rnd() < 0.5 ? 2 : 1;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) c.set(x + i, y + j, mul(cl.c, (i === 0 && j === 0 ? 1.08 : 0.92) * (0.92 + rnd() * 0.16)));
    if (cl.shadow) c.shade(x + s, y + s, 0.8);
  }
};

/** Marbre : fond veiné (bruit fractal), veines sombres et filons de calcite blanche. */
const marble = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const sd = o.seed + Math.floor(rnd() * 997);
  const n = fbm(sd), w = fbm(sd + 3);
  c.each((x, y) => {
    const v = n(x, y);
    let col = tone(0.3 + v * 0.7);
    const vein = Math.abs(((v * 3 + w(x, y) * 2 + x * 0.06) % 1) - 0.5);
    if (vein < 0.05) col = mix(col, o.vein, 0.85);
    else if (vein < 0.09) col = mix(col, o.vein, 0.35);
    const dark = Math.abs(w(x, y) - 0.5);
    if (dark < 0.025) col = mul(col, 0.65);
    return col;
  });
};

/** Cristaux à facettes (soufre, améthyste, cinabre) : chaque cristal éclairé d'un côté, ombré de l'autre. */
const facets = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const list = seeds(rnd, o.grains);
  const base = list.map(() => 0.35 + rnd() * 0.45);
  const ang = list.map(() => rnd() * Math.PI * 2);
  const isCrystal = list.map(() => rnd() < (o.crystalShare ?? 1));
  const mtx = o.matrix && ramp(o.matrix);
  const mn = tileNoise(o.seed ?? 9, 2);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const nb = nearest(list, x + 0.5, y + 0.5);
    if (!isCrystal[nb.i]) { c.set(x, y, mtx(0.3 + mn(x, y) * 0.6 + (rnd() - 0.5) * 0.15)); continue; }
    const a = Math.atan2(nb.dy, nb.dx) - ang[nb.i];
    const facet = Math.floor(((a / (Math.PI * 2)) % 1 + 1) % 1 * 4); // 4 pans
    let t = base[nb.i] + [0.32, 0.08, -0.22, 0.0][facet];
    if (nb.d1 < 0.7) t += 0.18; // pointe
    if (nb.d2 - nb.d1 < 0.4) t = 0.04; // arête sombre entre cristaux
    c.set(x, y, tone(t));
  }
  if (o.glints) for (let k = 0; k < o.glints; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), tone(1));
};

/** Récifite : pierre marine verte en dalles irrégulières fissurées, algues, petites balanes. */
const reefStone = (c, rnd) => {
  const tone = ramp([hex('#2c5e58'), hex('#3f8478'), hex('#52a092'), hex('#6cbcaa'), hex('#9ad6c6')]);
  const list = seeds(rnd, 7, 3);
  const shade = list.map(() => 0.35 + rnd() * 0.4);
  const n = fbm(51);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const nb = nearest(list, x + 0.5, y + 0.5);
    let t = shade[nb.i] + (n(x, y) - 0.5) * 0.4;
    if (nb.d2 - nb.d1 < 0.5) t = 0.02;
    else if (nb.d2 - nb.d1 < 1.1 && nb.dy < 0) t += 0.15;
    c.set(x, y, tone(t));
  }
  for (let k = 0; k < 4; k++) { const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16); c.set(x, y, hex('#d8e4dc')); c.set(x + 1, y + 1, hex('#5f7a72')); }
};

/** Minerai brut : pépites bombées serrées, creux sombres, reflets (et vert-de-gris pour le cuivre). */
const nuggets = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const list = seeds(rnd, 11, 3);
  const r = list.map(() => 0.4 + rnd() * 0.35);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const nb = nearest(list, x + 0.5, y + 0.5);
    const edge = nb.d2 - nb.d1;
    const light = -(nb.dx + nb.dy) / (Math.SQRT2 * 3); // éclairé en haut à gauche
    let t = r[nb.i] + light * 0.45 - nb.d1 * 0.03;
    if (edge < 0.6) t = 0.03;
    else if (edge < 1.1) t -= 0.18;
    c.set(x, y, tone(t + (rnd() - 0.5) * 0.06));
    if (nb.dx < -0.6 && nb.dx > -1.6 && nb.dy < -0.6 && nb.dy > -1.6 && edge > 1.5) c.set(x, y, tone(1));
  }
  if (o.patina) for (let k = 0; k < 9; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), mul(o.patina, 0.85 + rnd() * 0.3));
};

// --- Vivant : mousse, éponges, champignons, coraux ------------------------------------------------

/** Mousse : coussin de petites touffes (pointe claire, pied sombre), trous d'ombre. */
const moss = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const n = tileNoise(o.seed + Math.floor(rnd() * 997), 4);
  c.each((x, y) => tone(0.08 + n(x, y) * 0.22));
  // Touffes : petites étoiles de tiges feuillées, pointe claire, ombre portée en dessous.
  for (let k = 0; k < 42; k++) {
    const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16), t = 0.5 + rnd() * 0.5;
    c.shade(x, y + 2, 0.7);
    c.set(x - 1, y + 1, tone(t * 0.6)); c.set(x + 1, y + 1, tone(t * 0.65)); c.set(x, y + 1, tone(t * 0.8));
    c.set(x, y, tone(t)); c.set(x - 1, y, tone(t * 0.85)); c.set(x + 1, y, tone(t * 0.9));
    c.set(x, y - 1, tone(Math.min(1, t + 0.25)));
  }
  if (o.sporophytes) for (let k = 0; k < o.sporophytes; k++) { // capsules de spores sur leur soie
    const x = Math.floor(rnd() * 16), y = Math.floor(rnd() * 16);
    c.set(x, y, o.sporophyte); c.set(x, y + 1, mul(o.sporophyte, 0.7));
  }
};

/** Éponge : matière poreuse, trous ronds de toutes tailles (bord éclairé en bas, ombre en haut). */
const sponge = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const n = tileNoise(o.seed + Math.floor(rnd() * 997), 2);
  c.each((x, y) => tone(0.55 + (n(x, y) - 0.5) * 0.4));
  for (let k = 0; k < o.holes; k++) {
    const cx = rnd() * 16, cy = rnd() * 16, r = 0.6 + rnd() * rnd() * 1.6;
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
      if (d < r) c.set(x, y, tone(dy < 0 ? 0.02 : 0.12));
      else if (d < r + 0.9) c.set(x, y, tone(dy > 0 ? 0.95 : 0.4));
    }
  }
  if (o.wet) for (let k = 0; k < 8; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), mix(tone(1), [1, 1, 1], 0.55)); // gouttes
};

/** Chapeau de champignon : chair mate fibreuse ; amanite : verrues blanches de voile. */
const mushroom = (o) => (c, rnd) => {
  const tone = ramp(o.tones);
  const sd = o.seed + Math.floor(rnd() * 997);
  const n = fbm(sd), f = tileNoise(sd + 1, 1);
  c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.7 + (f(x * 2, y * 0.5) - 0.5) * 0.25));
  if (o.warts) for (const s of seeds(rnd, o.warts, 4)) {
    const big = s.r > 0.5;
    const pts = big ? [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] : [[0, 0], [1, 0], [0, 1]];
    for (const [i, j] of pts) c.set(Math.floor(s.x) + i, Math.floor(s.y) + j, mul(o.wart, (i + j === 0 ? 1.05 : 0.93) * (0.94 + rnd() * 0.1)));
    for (const [i, j] of pts) if (!pts.some(([a, b]) => a === i + 1 && b === j + 1)) c.shade(Math.floor(s.x) + i + 1, Math.floor(s.y) + j + 1, 0.72);
  } else for (let k = 0; k < 18; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), tone(rnd() < 0.5 ? 0.1 : 0.9));
};

/** Coraux : une forme par espèce ; mort = même forme, calcaire gris et crayeux. */
const coral = (kind, tones) => (c, rnd) => {
  const tone = ramp(tones);
  const off = Math.floor(rnd() * 997);
  const tileNoise = (seed, step) => tileNoiseBase(seed + off, step);
  const smooth = (seed) => { const a = tileNoise(seed, 8), b = tileNoise(seed + 1, 4); return (x, y) => a(x, y) * 0.7 + b(x, y) * 0.3; };
  const n = smooth(60 + kind.length);
  const g = tileNoise(66, 1);
  c.each((x, y) => tone(0.4 + (n(x, y) - 0.5) * 0.3 + (g(x, y) - 0.5) * 0.1));
  if (kind === 'tube') {
    for (const s of seeds(rnd, 13, 3.4)) { // bouches de tubes : anneau clair, gorge sombre
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
        const px = Math.floor(s.x) + x, py = Math.floor(s.y) + y, d = Math.hypot(x, y);
        if (d < 0.8) c.set(px, py, tone(0.0));
        else if (d < 1.5) c.set(px, py, tone(y > 0 ? 0.15 : 0.3));
        else if (d < 2.3) c.set(px, py, tone(y < 0 ? 0.95 : 0.7));
      }
    }
  } else if (kind === 'brain') { // circonvolutions : crêtes parallèles qui serpentent, tantôt en long, tantôt en large
    const w1 = tileNoise(71, 4), w2 = tileNoise(72, 4), m = tileNoise(75, 8);
    c.each((x, y) => {
      const u = m(x, y) > 0.5 ? x + w1(x, y) * 5 : y + w2(x, y) * 5;
      const v = ((u / 4) % 1 + 1) % 1;
      return tone((v < 0.22 ? 0.04 : v < 0.42 ? 0.45 : v < 0.7 ? 0.95 : 0.7) + (rnd() - 0.5) * 0.1); // pores du calcaire
    });
  } else if (kind === 'bubble') { // vésicules gonflées serrées : bord sombre, dôme, reflet
    c.each((x, y) => tone(0.12 + (n(x, y) - 0.5) * 0.2));
    for (const s of seeds(rnd, 18, 2.4)) {
      const r = 1.2 + s.r * 1.2;
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        const d = Math.hypot(x, y);
        if (d > r) continue;
        const px = Math.floor(s.x) + x, py = Math.floor(s.y) + y;
        c.set(px, py, tone(d > r - 0.7 ? 0.3 : 0.62 - (x + y) * 0.09));
      }
      c.set(Math.floor(s.x) - 1, Math.floor(s.y) - 1, tone(1));
    }
  } else if (kind === 'fire') { // corail de feu : lames dressées qui se ramifient, arêtes claires
    const w = smooth(73);
    c.each((x, y) => {
      const v = ((x + (w(x, y) - 0.5) * 7) % 5 + 5) % 5;
      return tone(v < 1 ? 0.05 : v < 1.8 ? 0.85 : v < 3.6 ? 0.6 - (v - 1.8) * 0.1 : 0.3);
    });
    for (let k = 0; k < 20; k++) c.set(Math.floor(rnd() * 16), Math.floor(rnd() * 16), tone(0.95)); // polypes
  } else if (kind === 'horn') { // corne : plaques en éventail empilées, bord supérieur éclairé
    const w = tileNoise(74, 4), w2 = tileNoise(76, 8);
    c.each((x, y) => {
      const v = ((y + (w(x, y) - 0.5) * 4 + (w2(x, y) - 0.5) * 4) % 4 + 4) % 4;
      return tone(v < 0.9 ? 0.05 : v < 1.7 ? 0.95 : v < 2.8 ? 0.68 : 0.45);
    });
  }
};
const deadCoral = (base) => [mul(base, 0.45), mul(base, 0.72), base, mix(base, [0.92, 0.9, 0.88], 0.35), mix(base, [1, 1, 1], 0.6)];

// --- Registre -----------------------------------------------------------------------------------

const HAY = [hex('#4f3e14'), hex('#7d6a24'), hex('#a8912f'), hex('#c8ab42'), hex('#dcc469'), hex('#ece0a0')];
const STRAW = [hex('#7a6530'), hex('#a88c46'), hex('#cdb468'), hex('#e2cd85'), hex('#efe0a8'), hex('#faf2d4')];
const ALL = (fn) => ({ top: fn, side: fn });
const coralTones = {
  tube: [hex('#0d1b5c'), hex('#2440a8'), hex('#3554cc'), hex('#5878e4'), hex('#9cb2ff')],
  brain: [hex('#6a1f4a'), hex('#a63a79'), hex('#d0559c'), hex('#e884bb'), hex('#ffc0df')],
  bubble: [hex('#4a0e4c'), hex('#7a1e7a'), hex('#a62ca4'), hex('#cc5acb'), hex('#f0a8ee')],
  fire: [hex('#5c1410'), hex('#962620'), hex('#c83a34'), hex('#e8625a'), hex('#ffb0a0')],
  horn: [hex('#5c5014'), hex('#9a8a26'), hex('#d8c63e'), hex('#ece070'), hex('#fff6b8')],
};
const CORAL_KEYS = { tube: 'tubulaire', brain: 'cerveau', bubble: 'bulles', fire: 'feu', horn: 'corne' };

const DEFS = {
  botte_foin: { top: baleEnd({ hay: HAY }), side: baleSide({ hay: HAY, twine: hex('#d8641c') }) },
  botte_paille: { top: baleEnd({ hay: STRAW, straw: true }), side: baleSide({ hay: STRAW, twine: hex('#2f5fb8'), straw: true, seed: 4 }) },
  bloc_algues_sechees: { top: kelpEnd, side: kelpSide },
  nid_abeilles: { top: nestTop, side: nestSide, bottom: nestBottom, front: nestFront },
  ruche: { top: hiveTop, side: (c, r) => hiveBody(c, r, false), bottom: hiveBottom, front: (c, r) => hiveBody(c, r, true) },
  rayon_miel: ALL((c, r) => comb(c, r, { wax: hex('#c98f2e'), cap: hex('#e8bd5a'), capped: 0.35, honey: 0.58 })),
  bloc_miel: ALL(jelly({ seed: 81, tones: [hex('#6e3404'), hex('#b5600c'), hex('#e48e1c'), hex('#f6b43a'), hex('#ffe08a')], bubbles: 7 })),
  bloc_slime: ALL(jelly({ seed: 82, tones: [hex('#2f6a22'), hex('#4f9a3a'), hex('#76c858'), hex('#a2e486'), hex('#dcffc8')], bubbles: 4, core: true })),
  granite: ALL(crystalline({ grains: 46, seed: 5, minerals: [
    { p: 0.46, c: hex('#b5735e'), glint: true }, { p: 0.2, c: hex('#d49a86') }, { p: 0.25, c: hex('#a39c98') }, { p: 0.09, c: hex('#2e2624') }] })),
  diorite: ALL(crystalline({ grains: 44, seed: 6, minerals: [
    { p: 0.6, c: hex('#e6e2da'), glint: true }, { p: 0.22, c: hex('#bdbab4') }, { p: 0.18, c: hex('#2c2e2d') }] })),
  andesite: ALL(fineRock({ seed: 7, tones: [hex('#5e605e'), hex('#7a7c7a'), hex('#8a8c8a'), hex('#9a9c99'), hex('#b0b1ad')],
    clasts: [{ n: 9, c: hex('#d2d0c8'), size: 1 }, { n: 6, c: hex('#3a3b3a'), size: 1 }] })),
  tuf: ALL(fineRock({ seed: 8, layers: true, tones: [hex('#4c4d47'), hex('#62635c'), hex('#6c6d66'), hex('#7c7d74'), hex('#909083')],
    clasts: [{ n: 7, c: hex('#a5a395'), size: 2, shadow: true }, { n: 5, c: hex('#34352f'), size: 2 }, { n: 10, c: hex('#2a2b27'), size: 1 }] })),
  marbre_vert: ALL(marble({ seed: 9, tones: [hex('#244c34'), hex('#3c7a52'), hex('#5fae7a'), hex('#7cc492')], vein: hex('#e6f2e6') })),
  recifite: ALL(reefStone),
  soufre: ALL(facets({ grains: 16, seed: 10, tones: [hex('#6e5c12'), hex('#a89224'), hex('#ccb634'), hex('#e8d448'), hex('#fff4a0')], glints: 4 })),
  soufre_concentre: ALL(facets({ grains: 12, seed: 11, tones: [hex('#a08a1c'), hex('#d4c23a'), hex('#eedc4c'), hex('#fff27a'), hex('#fffbd0')], glints: 8 })),
  cinabre: ALL(facets({ grains: 18, seed: 12, crystalShare: 0.55, tones: [hex('#3c0a08'), hex('#7a1812'), hex('#a8281e'), hex('#d6402c'), hex('#ff8a6a')],
    matrix: [hex('#5a5550'), hex('#7d7670'), hex('#9a948c')] })),
  bloc_amethyste: ALL(facets({ grains: 8, seed: 13, tones: [hex('#3a1f66'), hex('#5e3a94'), hex('#8a5cc0'), hex('#b48ee6'), hex('#eadcff')], glints: 5 })),
  druse_amethyste: ALL(facets({ grains: 10, seed: 14, crystalShare: 0.8, tones: [hex('#2e1852'), hex('#5e3a94'), hex('#8a5ac0'), hex('#b48ee6'), hex('#eadcff')],
    matrix: [hex('#1e1030'), hex('#3a2458'), hex('#4c3270')], glints: 6 })),
  bloc_fer_brut: ALL(nuggets({ tones: [hex('#4a2e22'), hex('#8a5a40'), hex('#b8876a'), hex('#d8af93'), hex('#f4dccb')] })),
  bloc_or_brut: ALL(nuggets({ tones: [hex('#5a3a08'), hex('#a0761a'), hex('#dcae2c'), hex('#f2c83a'), hex('#fff1a0')] })),
  bloc_cuivre_brut: ALL(nuggets({ tones: [hex('#3e1a0e'), hex('#7a3a20'), hex('#b0603c'), hex('#d8825a'), hex('#f6c0a0')], patina: hex('#5aa88a') })),
  bloc_mousse: ALL(moss({ seed: 15, tones: [hex('#1e3410'), hex('#33561c'), hex('#4e7f2a'), hex('#6f9e38'), hex('#a8cc5a')], sporophytes: 3, sporophyte: hex('#8a5a2a') })),
  mousse_pale: ALL(moss({ seed: 16, tones: [hex('#4a5046'), hex('#6f776a'), hex('#8d9585'), hex('#a8b0a0'), hex('#d0d6c8')] })),
  eponge: ALL(sponge({ seed: 17, holes: 14, tones: [hex('#4a4210'), hex('#8a7e24'), hex('#cdbf42'), hex('#e2d65a'), hex('#f6ee9a')] })),
  eponge_mouillee: ALL(sponge({ seed: 18, holes: 11, wet: true, tones: [hex('#2a2808'), hex('#5e5a1c'), hex('#9d9633'), hex('#b8b244'), hex('#e0dc88')] })),
  bloc_champignon_brun: ALL(mushroom({ seed: 19, tones: [hex('#4e3624'), hex('#73543c'), hex('#957056'), hex('#ad8a6c'), hex('#c8aa8c')] })),
  bloc_champignon_rouge: ALL(mushroom({ seed: 20, warts: 9, wart: hex('#f2ece0'), tones: [hex('#6a1210'), hex('#9c201c'), hex('#c8302c'), hex('#dc4a3c'), hex('#f07a62')] })),
};
for (const [kind, name] of Object.entries(CORAL_KEYS)) {
  DEFS[`bloc_corail_${name}`] = ALL(coral(kind, coralTones[kind]));
  DEFS[`bloc_corail_${name}_mort`] = ALL(coral(kind, deadCoral(hex('#8a8488'))));
}

// Blocs de construction (buildingTextures.js) : pierres polies, briques, béton, terre cuite, verre, cuivre…
const BUILDING = buildingTextures({ hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest, Tile, DEFS, marble, fineRock });
Object.assign(DEFS, BUILDING.defs);
const ALIAS = BUILDING.alias;
// Dimension Ιωάννα (ioannaTextures.js) : blocs des neuf biomes, du portail et de la Scène.
Object.assign(DEFS, ioannaTextures({ hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest }).defs);
// Dimension Άβυσσος (abyssTextures.js) : fonds, roches, cité engloutie, coraux lumineux, portail et autel.
Object.assign(DEFS, abyssTextures({ hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest }).defs);
// Fenêtres et ouvertures (fenetresTextures.js) : portes vitrées et coulissantes, rideaux, stores, rebords,
// jardinières ; leurs matières communes (laiton, fer noir, cordon, aluminium, terreau) vont avec les rampes.
const FENETRES = fenetresTextures({ hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest, marble, fineRock });
Object.assign(DEFS, FENETRES.defs);

/** Escaliers, dalles, murets, tapis : la texture du bloc de base. */
function baseKey(key) {
  if (DEFS[key]) return key;
  if (ALIAS[key]) return ALIAS[key];
  const m = /^(escaliers|dalle|muret|tapis)_(.+)$/.exec(key);
  if (!m) return null;
  return DEFS[m[2]] ? m[2] : ALIAS[m[2]] ?? null;
}

const SET_KEYS = [];
/** Jeu de textures de chaque état de bloc (−1 = motif du shader). */
export const TEX_SET = new Int16Array(BLOCK_COUNT).fill(-1);
/** Face avant (ordre des faces du mailleur), 255 = aucune. */
export const TEX_FRONT = new Uint8Array(BLOCK_COUNT).fill(255);
for (let i = 0; i < BLOCK_COUNT; i++) {
  const d = BLOCK_DEFS[i];
  const k = baseKey(d.key);
  if (!k) continue;
  let s = SET_KEYS.indexOf(k);
  if (s < 0) { s = SET_KEYS.length; SET_KEYS.push(k); }
  TEX_SET[i] = s;
  if (DEFS[k].front && !DEFS[k].door && d.state.facing) TEX_FRONT[i] = { n: 5, e: 2, s: 4, w: 3 }[d.state.facing] ?? 255;
}
// Matières des rampes d'escalier (railingTextures.js) : jeux sans bloc propre, choisis pièce par pièce
// par le mailleur (texSetOf).
const EXTRA = railingTextures({ hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest, marble, fineRock }).defs;
Object.assign(EXTRA, FENETRES.extra);
for (const k of Object.keys(EXTRA)) SET_KEYS.push(k);
/** Jeu de textures d'une matière nommée (rampes : « rampe_inox »…), −1 si inconnue. */
export function texSetOf(key) { return SET_KEYS.indexOf(key); }
export const TEX_SET_COUNT = SET_KEYS.length;
/** Couleurs de référence de chaque jeu (celles du bloc de base dans blocks.json). */
const REF = SET_KEYS.map((k) => BLOCK_DEFS.find((d) => d.key === k) ?? {});
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export const TEX_TILE_COUNT = TEX_SET_COUNT * TEX_ROLES * TEX_DRAWS;

/**
 * Variante à envoyer au shader pour une face. `f` : face du mailleur (0 dessus, 1 dessous, 2..5 côtés).
 * Bottes couchées : `which` ('top' bout coupé, 'side' brins) remplace la face, `rot` tourne les brins.
 */
export function texVariant(num, f, rot = false, which = null) {
  let role;
  if (TEX_FRONT[num] === f) role = TEX_ROLE.front;
  else if (which) role = which === 'top' ? TEX_ROLE.top : rot ? TEX_ROLE.sideRot : TEX_ROLE.side;
  else role = f === 0 ? TEX_ROLE.top : f === 1 ? TEX_ROLE.bottom : TEX_ROLE.side;
  return TEX_VARIANT + TEX_SET[num] * TEX_ROLES + role;
}

const cache = new Map();
const rawCache = new Map();
/**
 * Pixels d'une tuile : Float32Array 16×16×3 (0..1), ligne 0 = haut de l'image.
 * `role` : nom (TEX_ROLE) ; `draw` : tirage 0..3.
 */
export function texTile(set, role, draw = 0) {
  const id = (set * TEX_ROLES + role) * TEX_DRAWS + draw;
  let t = cache.get(id);
  if (t) return t;
  const def = DEFS[SET_KEYS[set]] ?? EXTRA[SET_KEYS[set]];
  const tile = new Tile();
  const painterOf = (r) => (r === TEX_ROLE.front ? def.front ?? def.side : r === TEX_ROLE.bottom ? def.bottom ?? def.top : r === TEX_ROLE.top ? def.top : def.side);
  // Deux rôles peints par la même fonction (dessus = côté…) partagent le tirage brut : seul l'éclairage
  // de référence change. Le calcul de l'atlas reste court malgré ses centaines de jeux.
  const canon = role === TEX_ROLE.sideRot ? role : [TEX_ROLE.top, TEX_ROLE.side, TEX_ROLE.bottom, TEX_ROLE.front].find((r) => painterOf(r) === painterOf(role));
  const rawId = (set * TEX_ROLES + canon) * TEX_DRAWS + draw;
  if (role === TEX_ROLE.sideRot) {
    const side = texTile(set, TEX_ROLE.side, draw), sa = texAlpha(set, TEX_ROLE.side, draw);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const o = (x * 16 + y) * 3;
      tile.set(x, y, [side[o], side[o + 1], side[o + 2]]);
      tile.setA(x, y, sa[x * 16 + y]);
    }
  } else if (rawCache.has(rawId)) {
    const raw = rawCache.get(rawId);
    tile.px.set(raw.px); tile.a.set(raw.a);
  } else {
    painterOf(role)(tile, rng(0x9e3779b1 ^ (set * 7919 + draw * 104729 + canon * 1299709)));
    rawCache.set(rawId, { px: tile.px.slice(), a: tile.a.slice() });
  }
  // Même luminosité moyenne que la couleur du bloc (blocks.json) : les motifs du shader assombrissent
  // un peu leur couleur de base (grain ~0,92) et le rendu (ACES) délave les tons trop clairs.
  const ref = def.norm === false ? null : REF[set]?.[def.norm ?? (role === TEX_ROLE.top ? 'top' : role === TEX_ROLE.bottom ? 'bottom' : 'side')];
  if (ref) {
    // Moyenne sur les pixels visibles seulement (verre, grilles : le reste est ajouré).
    let sum = 0, n = 0;
    for (let i = 0; i < 256; i++) if (tile.a[i] >= 0.5) { sum += lum(tile.px[i * 3], tile.px[i * 3 + 1], tile.px[i * 3 + 2]); n++; }
    const k = Math.max(0.55, Math.min(1.2, (lum(...ref) * 0.92) / Math.max(1e-3, sum / Math.max(1, n))));
    for (let i = 0; i < tile.px.length; i++) tile.px[i] *= k;
  }
  for (let i = 0; i < tile.px.length; i++) tile.px[i] = clamp01(tile.px[i]);
  cache.set(id, tile.px);
  alphaCache.set(id, tile.a);
  return tile.px;
}

const alphaCache = new Map();
/**
 * Opacité d'une tuile : Float32Array 16×16 (ligne 0 = haut). < 0,5 : pixel ajouré ;
 * de 0,5 à 0,98 : visible mais sans ombre portée (verre).
 */
export function texAlpha(set, role, draw = 0) {
  const id = (set * TEX_ROLES + role) * TEX_DRAWS + draw;
  if (!alphaCache.has(id)) texTile(set, role, draw);
  return alphaCache.get(id);
}

/** Variante de shader d'un rôle donné (portes, trappes, vitres : le mailleur choisit le rôle). */
export function texRoleVariant(num, role) {
  return TEX_VARIANT + TEX_SET[num] * TEX_ROLES + role;
}

/** Couleur d'un pixel pour les icônes : (px, py) avec py = 15 en haut, comme dans le shader. */
export function texPixel(num, role, px, py, draw = 0) {
  const t = texTile(TEX_SET[num], role, draw);
  const o = ((15 - py) * 16 + px) * 3;
  return [t[o], t[o + 1], t[o + 2]];
}

/** Opacité d'un pixel pour les icônes, mêmes coordonnées que texPixel. */
export function texPixelA(num, role, px, py, draw = 0) {
  return texAlpha(TEX_SET[num], role, draw)[(15 - py) * 16 + px];
}

/**
 * Atlas pour le shader : 64 tuiles par ligne, tuile n° (5 × jeu + rôle) × 4 + tirage ;
 * dans chaque tuile, la ligne 0 est le bas (coordonnées du shader, y vers le haut).
 */
export function texAtlasSize() {
  return { width: 64 * 16, height: Math.max(1, Math.ceil(TEX_TILE_COUNT / 64)) * 16 };
}
export function texAtlasPixels() {
  const perRow = 64;
  const { width: w, height: h } = texAtlasSize();
  const data = new Uint8Array(w * h * 4);
  for (let s = 0; s < TEX_SET_COUNT; s++) for (let r = 0; r < TEX_ROLES; r++) for (let d = 0; d < TEX_DRAWS; d++) {
    const n = (s * TEX_ROLES + r) * TEX_DRAWS + d;
    const ox = (n % perRow) * 16, oy = Math.floor(n / perRow) * 16;
    const t = texTile(s, r, d), a = texAlpha(s, r, d);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const from = ((15 - y) * 16 + x) * 3, to = ((oy + y) * w + ox + x) * 4;
      data[to] = t[from] * 255; data[to + 1] = t[from + 1] * 255; data[to + 2] = t[from + 2] * 255; data[to + 3] = Math.round(a[(15 - y) * 16 + x] * 255);
    }
  }
  return { data, width: w, height: h };
}

/** Clés des blocs peints ici (tests, aperçus). */
export const TEXTURED_KEYS = Object.keys(DEFS);
