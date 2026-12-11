// Fleurs 16×16 dessinées par code (atlas du terrain et icônes).
// Chaque fleur est modelée pétale par pétale : forme en goutte, cuillère ou entonnoir, ombre de la base vers
// le bout, liseré plus sombre sur les bords et lumière venant d'en haut à gauche. Les silhouettes restent en
// pixels, mais suivent la vraie forme de la fleur au lieu d'un disque cerné d'un contour.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sh = (c, k) => c.map((v) => clamp(Math.round(v * k), 0, 255));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t, 0, 1)));
const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Bruit fixe par pixel, 0..1 (grain de la matière, pas de scintillement). */
const grain = (x, y, s = 0) => {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2246822519, 3266489917);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const STEM = hex('#3f7f2a');
const STEM_L = hex('#5c9a3c');
const LEAF = hex('#4a8f2e');
const LEAF_D = hex('#2f6a20');
const GLAUQUE = hex('#5f8f5a'); // feuilles bleutées (tulipe, iris, lavande)
const YELLOW = hex('#f4d23a');

/**
 * Pétale (ou feuille) posé sur le pixel (bx, by), orienté selon `ang` (0 = vers la droite, -π/2 = vers le haut).
 * Options :
 *  - shape : 'drop' (s'élargit puis s'arrondit), 'spoon' (fin à la base, large et rond au bout),
 *            'funnel' (s'évase jusqu'au bout, bord dentelé), 'blade' (lame effilée)
 *  - round : 0 = pointe, 1 = bout bien rond ; sq : aplatissement vertical (fleur vue de biais)
 *  - base / tip : ombre à la base et au bout ; rim : assombrissement du bord ;
 *    tint(t, e, x, y) : couleur imposée (null = couleur normale, false = pixel retiré)
 *  - bend : courbure de l'axe en pixels au bout (positif = vers la gauche du sens de la pousse), rib : nervure centrale (facteur de clarté), seed : grain
 */
export function petal(p, bx, by, ang, len, wid, col, o = {}) {
  const { shape = 'drop', round = 0.7, sq = 1, bend = 0, base = 0.74, tip = 1.1, rim = 0.28, tint = null, rib = 0, seed = 0, lx = bx, ly = by } = o;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const dx = x - bx, dy = (y - by) / sq;
      const u = dx * ca + dy * sa;
      if (u < -0.45 || u > len + 0.3) continue;
      const t = clamp(u / len, 0, 1);
      const v = -dx * sa + dy * ca + bend * t * t; // axe courbé (feuille qui retombe)
      let w;
      if (shape === 'funnel') w = wid * (0.3 + 0.7 * Math.pow(t, 0.8));
      else if (shape === 'blade') w = wid * Math.sin(Math.PI * clamp(0.06 + t * 0.94, 0, 1)) ** 0.8 * (1 - t * 0.35);
      else {
        const pk = shape === 'spoon' ? 0.62 : 0.42;
        if (t < pk) w = wid * (shape === 'spoon' ? 0.25 + 0.75 * Math.sin((t / pk) * Math.PI / 2) ** 1.4 : 0.35 + 0.65 * Math.sin((t / pk) * Math.PI / 2));
        else {
          const q = (t - pk) / (1 - pk);
          w = wid * ((1 - round) * (1 - q) + round * Math.sqrt(Math.max(0, 1 - q * q)));
        }
      }
      if (shape === 'funnel' && t > 0.82 && Math.round(v * 1.6 + seed) % 2 === 0) w *= 0.55; // dents du bord
      if (Math.abs(v) > w + 0.32) continue;
      const e = clamp(Math.abs(v) / (w + 0.32), 0, 1);
      let k = base + (tip - base) * Math.pow(t, 0.7);
      k *= 1 - rim * e ** 2.5;
      k *= 1 - 0.1 * ((x - lx) * 0.55 + (y - ly) * 0.85) / (len + 2); // lumière d'en haut à gauche
      if (rib && e < 0.22 && t > 0.15 && t < 0.92) k *= rib;
      k *= 0.96 + 0.08 * grain(x, y, seed);
      const c = tint ? tint(t, e, x, y) : col;
      if (c === false) continue; // pixel retiré (dents d'une feuille)
      p.set(x, y, sh(c ?? col, k));
    }
  }
}

/** Couronne de `n` pétales autour de (cx, cy). */
function rosette(p, cx, cy, n, len, wid, col, o = {}) {
  const { rot = -Math.PI / 2, jitter = 0, r = null, from = 0, ...rest } = o;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2 + (r ? (r() - 0.5) * jitter : 0);
    const l = len * (r ? 0.9 + r() * 0.2 : 1);
    petal(p, cx + Math.cos(a) * from, cy + Math.sin(a) * from * (rest.sq ?? 1), a, l, wid, col, { lx: cx, ly: cy, seed: i, ...rest });
  }
}

/** Cœur bombé (disque éclairé d'en haut à gauche), aplati de `sq`, avec grain ou motif `pat`. */
function dome(p, cx, cy, rad, col, o = {}) {
  const { sq = 1, lo = 0.62, hi = 1.22, pat = null, seed = 7 } = o;
  for (let y = Math.floor(cy - rad * sq) - 1; y <= Math.ceil(cy + rad * sq) + 1; y++) {
    for (let x = Math.floor(cx - rad) - 1; x <= Math.ceil(cx + rad) + 1; x++) {
      const nx = (x - cx) / (rad + 0.3), ny = (y - cy) / ((rad + 0.3) * sq);
      const d2 = nx * nx + ny * ny;
      if (d2 > 1) continue;
      const nz = Math.sqrt(1 - d2);
      const lit = clamp(-nx * 0.5 - ny * 0.6 + nz * 0.62, 0, 1);
      let k = lo + (hi - lo) * lit;
      k *= 0.95 + 0.1 * grain(x, y, seed);
      const out = pat ? pat(x, y, k, d2) : sh(col, k);
      if (out) p.set(x, y, out);
    }
  }
}

/**
 * Arrondit les coins d'une silhouette entre les rangées y0 et y1 : un pixel en angle droit saillant (deux voisins
 * perpendiculaires et la diagonale entre eux, rien d'autre) est retiré. Les fleurs perdent leur air de carré
 * sans perdre leurs pointes fines.
 */
function soften(p, y0, y1, x0 = 0, x1 = 15) {
  const kill = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!p.has(x, y)) continue;
    let n8 = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && p.has(x + dx, y + dy)) n8++;
    if (n8 !== 3) continue;
    for (const [ax, ay] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      if (p.has(x + ax, y) && p.has(x, y + ay) && p.has(x + ax, y + ay)) { kill.push([x, y]); break; }
    }
  }
  for (const [x, y] of kill) p.set(x, y, [0, 0, 0], 0);
}

/** Tige souple de (x0, y0) à (x1, y1), courbée de `bend` pixels ; pixel voisin plus clair si `thick`. */
function stalk(p, x0, y0, x1, y1, bend = 0, col = STEM, thick = false) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.5) + 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * bend, y = y0 + (y1 - y0) * t;
    const k = 0.85 + 0.25 * t;
    p.set(x, y, sh(col, k));
    if (thick) p.set(x - 1, y, sh(col, k * 1.18));
  }
}

/** Feuille en lame partant de (x, y) : nervure claire, bords plus sombres. */
function leafBlade(p, x, y, ang, len, wid, col = LEAF, o = {}) {
  petal(p, x, y, ang, len, wid, col, { shape: 'blade', base: 0.8, tip: 1.08, rim: 0.3, rib: 1.18, ...o });
}

/** Dessine la fleur `key` de couleur principale `c` (RGB 0..255). Rend false si la clé n'est pas une fleur connue. */
export function drawFlowerSprite(p, key, c, r) {
  const up = -Math.PI / 2;
  switch (key) {
    case 'pissenlit': { // capitule plein de ligules fines, feuilles dentées en rosette au sol
      const teeth = (t, e, x, y) => (e > 0.5 && (x + y) % 3 === 0 ? false : null);
      for (const [a, l, b] of [[up - 1.25, 6.5, 1.2], [up + 1.3, 6, -1.2], [up - 0.7, 5, 0.8], [up + 0.75, 4.5, -0.6]]) {
        leafBlade(p, 8, 15, a, l, 1.35, b > 0 ? LEAF : sh(LEAF, 0.9), { bend: b * 0.6, tint: teeth });
      }
      stalk(p, 8, 15, 8, 8, -0.8, STEM_L);
      const deep = mix(c, [226, 140, 20], 0.55);
      rosette(p, 8, 5.5, 18, 3.6, 0.62, c, { sq: 0.85, base: 0.82, tip: 1.12, round: 0.9, rim: 0.32, r, jitter: 0.25 });
      rosette(p, 8, 5.5, 11, 2.3, 0.7, sh(c, 1.05), { sq: 0.85, base: 0.78, tip: 1.15, round: 0.9, rot: -1.3, r, jitter: 0.3 });
      dome(p, 8, 5.3, 1.0, deep, { sq: 0.9, lo: 0.75, hi: 1.15 });
      soften(p, 0, 9);
      return true;
    }
    case 'coquelicot': { // quatre grands pétales froissés en coupe, tache noire à la base, capsule verte
      leafBlade(p, 8, 15, up - 1.0, 5.5, 1.3, LEAF, { bend: 0.55, tint: (t, e, x) => (e > 0.6 && x % 2 ? false : null) });
      leafBlade(p, 8, 15, up + 1.1, 4.5, 1.1, sh(LEAF, 0.9), { bend: -0.44, tint: (t, e, x) => (e > 0.6 && x % 2 ? false : null) });
      stalk(p, 8, 15, 7.5, 8, 1.0, hex('#4d8a32'));
      const blot = hex('#1c1210');
      const tint = (t) => (t < 0.2 ? blot : t < 0.3 ? mix(blot, c, (t - 0.2) / 0.1) : null);
      for (const a of [up - 0.55, up + 0.55]) petal(p, 7.5, 6, a, 4.8, 2.3, sh(c, 0.86), { shape: 'spoon', sq: 0.78, round: 1, base: 0.78, tip: 1.05, rim: 0.45, tint });
      for (const a of [Math.PI / 2 - 0.95, Math.PI / 2 + 0.95]) petal(p, 7.5, 5.6, a, 3.5, 2.1, c, { shape: 'spoon', sq: 0.72, round: 1, base: 0.85, tip: 1.2, rim: 0.45, tint });
      dome(p, 7.5, 5.4, 0.9, hex('#6f8a52'), { sq: 0.9 });
      p.set(7, 4, hex('#2a2a1e')); p.set(8, 4, hex('#2a2a1e')); // étamines sombres en couronne
      soften(p, 0, 9);
      return true;
    }
    case 'fleur_fissure': { // Ιωάννα, biome petal : fleur vive sortie d'une fente du béton, tige tordue
      leafBlade(p, 8, 15, up - 1.15, 4.5, 1.2, LEAF, { bend: 0.6 });
      leafBlade(p, 8, 15, up + 1.05, 3.5, 1.0, LEAF_D, { bend: -0.5 });
      stalk(p, 8, 15, 7, 6, -1.4, STEM_L);
      // Huit pétales larges, cœur plus sombre, pointe claire (cosmos rose).
      rosette(p, 7, 5.5, 8, 4.2, 1.5, c, { sq: 0.88, round: 0.9, base: 0.7, tip: 1.22, rim: 0.3, r, jitter: 0.2 });
      dome(p, 7, 5.4, 1.2, hex('#f6c43a'), { sq: 0.9, lo: 0.7, hi: 1.2 });
      p.set(7, 5, hex('#c8781a'));
      soften(p, 0, 10);
      return true;
    }
    case 'orchidee_bleue': { // trois fleurs étoilées à cinq pétales sur des tiges arquées
      leafBlade(p, 8, 15, up - 0.6, 6, 1.1, LEAF, { bend: 0.66 }); leafBlade(p, 8, 15, up + 0.7, 5, 1, LEAF, { bend: -0.55 });
      stalk(p, 8, 15, 8, 6, 0.6); stalk(p, 8, 12, 4, 8, -0.4); stalk(p, 8, 11, 12, 7, 0.4);
      for (const [x, y, s] of [[8, 3.5, 1], [3.8, 6.8, 0.85], [12.2, 5.6, 0.9]]) {
        rosette(p, x, y, 5, 2.2 * s, 0.85 * s, c, { sq: 0.9, round: 0.45, base: 0.78, tip: 1.18, rim: 0.35, rot: up + 0.3 * s });
        p.set(x, y, hex('#f6f0d8'));
      }
      soften(p, 0, 9);
      return true;
    }
    case 'allium': { // sphère de petites étoiles violettes sur une longue tige nue
      leafBlade(p, 8, 15, up - 1.1, 5.5, 0.9, GLAUQUE, { bend: 0.66 }); leafBlade(p, 8, 15, up + 1.15, 5, 0.9, GLAUQUE, { bend: -0.66 });
      stalk(p, 8, 15, 8, 7, 0.5, STEM_L);
      const star = mix(c, [250, 232, 255], 0.4);
      dome(p, 8, 4.2, 3.6, c, {
        lo: 0.55, hi: 1.2,
        pat: (x, y, k, d2) => {
          const g = grain(x, y, 3);
          if (d2 > 0.82 && g < 0.3) return null; // bord moutonné
          return sh(g > 0.78 ? star : g < 0.22 ? sh(c, 0.8) : c, k);
        },
      });
      for (const [x, y] of [[4, 2], [12, 3], [8, 0], [12, 6]]) if (!p.has(x, y)) p.set(x, y, sh(c, 1.05)); // fleurons qui dépassent
      soften(p, 0, 9);
      return true;
    }
    case 'houstonie': { // touffe d'herbe piquetée de minuscules fleurs à quatre pétales
      for (let i = 0; i < 6; i++) leafBlade(p, 3 + i * 2 + r() * 1.5, 15, up + (r() - 0.5) * 0.9, 3 + r() * 4, 0.55);
      for (const [x, y] of [[4, 9], [8, 7], [12, 9], [6, 11.5], [10.5, 11], [13, 6]]) {
        rosette(p, x, y, 4, 1.25, 0.75, c, { rot: up + 0.78 * (x % 2), base: 0.88, tip: 1.05, rim: 0.3 });
        p.set(x, y, YELLOW);
      }
      return true;
    }
    case 'tulipe_rouge': case 'tulipe_orange': case 'tulipe_blanche': case 'tulipe_rose': { // coupe de pétales qui se chevauchent
      stalk(p, 8, 15, 8, 8, 0.5, hex('#5a8f45'));
      // Feuilles larges et dressées qui embrassent la tige, le bout légèrement déjeté vers l'extérieur.
      leafBlade(p, 7.5, 15, up - 0.36, 7.5, 1.15, GLAUQUE, { bend: 0.8, rib: 1.1 }); leafBlade(p, 8.5, 15, up + 0.34, 6.5, 1.1, sh(GLAUQUE, 0.88), { bend: -0.6, rib: 1.1 });
      const foot = key === 'tulipe_blanche' ? mix(c, hex('#b8d0a0'), 0.6) : sh(c, 0.7); // base verdâtre des tulipes claires
      const tint = (t) => (t < 0.18 ? mix(foot, c, t / 0.18) : null);
      petal(p, 7.6, 8.4, up - 0.16, 7, 2.1, sh(c, 0.8), { round: 0.4, base: 0.7, tip: 1.0, rim: 0.35, tint }); // pétales du fond
      petal(p, 8.4, 8.4, up + 0.16, 7, 2.1, sh(c, 0.74), { round: 0.4, base: 0.68, tip: 0.95, rim: 0.35, tint, seed: 1 });
      petal(p, 8, 8.8, up, 5.8, 2.1, c, { round: 0.6, base: 0.85, tip: 1.22, rim: 0.4, rib: 1.07, tint, seed: 3 }); // pétale de face
      soften(p, 0, 9);
      return true;
    }
    case 'marguerite': { // rayons blancs fins, cœur jaune bombé
      leafBlade(p, 8, 15, up - 0.9, 4.5, 1, LEAF, { tint: (t, e, x, y) => (e > 0.6 && (x + y) % 2 ? false : LEAF) });
      stalk(p, 8, 15, 8, 8, 0.7, STEM_L);
      rosette(p, 8, 5.5, 13, 3.7, 0.7, c, { sq: 0.82, base: 0.86, tip: 1.02, round: 0.85, rim: 0.3, r, jitter: 0.18, from: 0.8 });
      dome(p, 8, 5.5, 1.55, YELLOW, { sq: 0.85, lo: 0.7, hi: 1.15, pat: (x, y, k) => sh(grain(x, y, 5) > 0.6 ? mix(YELLOW, hex('#e0a020'), 0.5) : YELLOW, k) });
      soften(p, 0, 9);
      return true;
    }
    case 'bleuet': { // fleurons en entonnoir dentelé rayonnant d'un cœur pourpre
      leafBlade(p, 8, 15, up - 0.8, 5.5, 0.75, GLAUQUE, { bend: 0.55 }); leafBlade(p, 8, 15, up + 0.8, 4.5, 0.7, GLAUQUE, { bend: -0.55 });
      stalk(p, 8, 15, 8, 7, -0.6, hex('#6a9a5a'));
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 0.9 + (i / 6) * Math.PI * 1.2 + (r() - 0.5) * 0.15;
        petal(p, 8, 5.8, a, 4.1 + r() * 0.5, 0.75, c, { shape: 'funnel', sq: 0.95, base: 0.6, tip: 1.2, rim: 0.3, seed: i });
      }
      dome(p, 8, 5.6, 1.1, hex('#4a2a7a'), { lo: 0.6, hi: 1.15, pat: (x, y, k) => sh(grain(x, y, 2) > 0.6 ? hex('#7a4ab0') : hex('#4a2a7a'), k) });
      soften(p, 0, 9);
      return true;
    }
    case 'muguet': { // deux larges feuilles, hampe arquée, clochettes blanches pendantes
      leafBlade(p, 6, 15, up - 0.12, 10, 1.7, LEAF, { bend: -0.83 }); leafBlade(p, 7, 15, up + 0.12, 8, 1.4, sh(LEAF, 0.86), { bend: 0.55 });
      stalk(p, 8, 15, 10, 3, -1.2, STEM_L);
      for (const [x0, y0, x1, y1] of [[10, 3, 12, 3.8], [10.4, 6, 13, 7.2], [10.8, 9.5, 12, 10.8]]) stalk(p, x0, y0, x1, y1, 0, STEM_L);
      p.set(10, 1, sh(c, 0.9)); // bouton au bout de la hampe
      for (const [x, y, s] of [[12.4, 5, 0.75], [13.4, 8.4, 0.95], [12.2, 12, 1.1]]) {
        dome(p, x, y, 1.05 * s, c, { sq: 1, lo: 0.68, hi: 1.1 });
        p.set(x - 1, y + 1.3 * s, sh(c, 0.95)); p.set(x + 1, y + 1.3 * s, sh(c, 0.82)); // bord retroussé
      }
      return true;
    }
    case 'lavande': { // épis fins de verticilles, plus serrés vers la pointe ; feuilles grises étroites
      for (const [a, l, b] of [[up - 0.7, 5, 1], [up + 0.65, 5, -1], [up - 0.25, 4, 0.4]]) leafBlade(p, 8, 15, a, l, 0.6, hex('#7f9a80'), { bend: b * 0.55 });
      for (const [x, top, b] of [[4.5, 2, -0.6], [8, 0, 0.3], [11.5, 3, 0.7]]) {
        stalk(p, 8, 15, x, top + 6, b * 0.6, hex('#6f8f68'));
        for (let k = 0; k < 7; k++) {
          const y = top + k, side = k % 2 ? 1 : -1;
          p.set(x, y, sh(c, 1.15 - k * 0.04));
          if (k > 0 && k < 6) p.set(x + side, y, sh(c, 0.82)); // calices alternés
          if (k === 3 || k === 5) p.set(x - side, y, sh(c, 0.95));
        }
        p.set(x, top - 1, sh(c, 1.25));
      }
      return true;
    }
    case 'edelweiss': { // étoile de bractées laineuses à bout verdi, cœur de petits capitules crème
      const fur = hex('#9fae90');
      stalk(p, 8, 15, 8, 8, 0.4, fur, true);
      leafBlade(p, 8, 14, up - 1.1, 4.5, 0.9, fur, { bend: 0.44 }); leafBlade(p, 8, 13, up + 1.15, 4, 0.9, fur, { bend: -0.44 });
      const wool = sh(c, 0.94);
      const tint = (t, e, x, y) => (t > 0.65 ? mix(wool, hex('#a8b894'), (t - 0.65) * 2.4) : grain(x, y, 9) > 0.75 ? sh(wool, 1.06) : wool);
      for (let i = 0; i < 8; i++) petal(p, 8, 6, up + i * Math.PI / 4 + (i % 2 ? 0.12 : 0), i % 2 ? 3.2 : 4.2, 1.15, wool, { round: 0.15, sq: 0.85, base: 0.92, tip: 1.0, rim: 0.4, tint, seed: i });
      for (const [x, y] of [[8, 5.6], [7, 6.3], [9, 6.3], [8, 7]]) dome(p, x, y, 0.6, hex('#e0cf88'), { lo: 0.7, hi: 1.1 });
      soften(p, 0, 9);
      return true;
    }
    case 'myosotis': { // cyme de minuscules fleurs bleu ciel à œil jaune, boutons roses
      for (let i = 0; i < 4; i++) leafBlade(p, 4 + i * 2.6, 15, up + (r() - 0.5) * 0.8, 4 + r() * 2.5, 0.8);
      stalk(p, 8, 15, 8, 7, 0.4); stalk(p, 8, 12, 4.5, 8, -0.3); stalk(p, 8, 11, 11.5, 7, 0.3);
      for (const [x, y] of [[8, 5.5], [4.5, 7], [11.5, 6], [6, 9.8], [10.5, 9.5], [3, 10], [13, 9.5]]) {
        rosette(p, x, y, 5, 1.4, 0.75, c, { rot: up + (x % 3) * 0.4, base: 0.86, tip: 1.12, rim: 0.25 });
        p.set(x, y, YELLOW);
      }
      for (const [x, y] of [[9, 4], [3.5, 5.5], [12.5, 4.5]]) dome(p, x, y, 0.55, hex('#e89ab8'), { lo: 0.8, hi: 1.1 }); // boutons
      return true;
    }
    case 'campanule': { // hampe arquée portant des cloches pendantes au bord lobé
      leafBlade(p, 6, 15, up - 0.6, 5, 1); leafBlade(p, 6, 15, up + 0.7, 4.5, 0.9);
      stalk(p, 6, 15, 7, 3, -0.9); stalk(p, 7, 3, 11, 3.5, 0);
      for (const [x, y, s] of [[8.5, 4, 0.85], [11.3, 4, 1], [6.5, 8, 0.9]]) {
        petal(p, x, y, Math.PI / 2, 4.2 * s, 1.75 * s, c, { shape: 'funnel', base: 0.62, tip: 1.12, rim: 0.32, seed: x });
        p.set(x, y + 4.2 * s, sh(c, 0.5)); // gorge sombre sous le bord
      }
      return true;
    }
    case 'chardon': { // feuilles épineuses, calice d'écailles vertes, houppe pourpre en pinceau
      for (const [y, s] of [[13, 1], [10.5, 0.8]]) for (const side of [-1, 1]) {
        petal(p, 8, y, up + side * 1.05, 5 * s, 1.1, LEAF_D, { shape: 'blade', base: 0.85, tip: 1.05, rib: 1.25, tint: (t, e, x) => (e > 0.55 && (x + Math.round(y)) % 2 ? false : LEAF_D) });
        p.set(8 + side * 4.6 * s, y - 3.2 * s, hex('#e8e8d0')); // pointe
      }
      stalk(p, 8, 15, 8, 8, 0.3, hex('#5a8a40'), true);
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI + (i / 10) * Math.PI, l = 2.6 + (i % 2) * 0.7;
        petal(p, 8, 5.2, a, l, 0.45, c, { shape: 'blade', base: 0.7, tip: 1.3, rim: 0.1, sq: 1.2, seed: i });
      }
      dome(p, 8, 6.4, 2.1, LEAF, { sq: 0.8, pat: (x, y, k) => sh((x + y) % 2 ? LEAF : hex('#8aa860'), k) });
      p.set(6, 6, hex('#e8e8d0')); p.set(10, 6, hex('#e8e8d0'));
      return true;
    }
    case 'iris': { // trois sépales retombants barbus de jaune, trois pétales dressés ; feuilles en sabre
      leafBlade(p, 6, 15, up - 0.18, 10, 1.1, GLAUQUE, { bend: -0.44 }); leafBlade(p, 10, 15, up + 0.2, 9, 1.1, sh(GLAUQUE, 0.9), { bend: 0.44 });
      stalk(p, 8, 15, 8, 7, 0.2, hex('#5a8a50'));
      const lightC = mix(c, [235, 220, 255], 0.3);
      for (const a of [up - 0.28, up + 0.28]) petal(p, 8, 5.4, a, 4.4, 1.3, lightC, { shape: 'spoon', round: 0.9, base: 0.8, tip: 1.12, rim: 0.4 });
      const beard = (t, e) => (t < 0.5 && e < 0.32 ? YELLOW : t < 0.38 && e < 0.7 ? mix(c, [240, 240, 255], 0.55) : null);
      for (const a of [Math.PI / 2 - 0.75, Math.PI / 2 + 0.75]) petal(p, 8, 5.8, a, 4.3, 1.45, sh(c, 0.92), { shape: 'spoon', round: 1, base: 0.9, tip: 0.85, rim: 0.4, tint: beard, bend: a < Math.PI / 2 ? 0.8 : -0.8 });
      soften(p, 0, 9);
      return true;
    }
    case 'rose_des_sables': { // rosette charnue en couches de pétales imbriqués, posée sur le sable
      for (let x = 2; x <= 13; x++) p.set(x, 15, sh(hex('#d8c08a'), 0.85 + grain(x, 15) * 0.2));
      for (const [n, l, w, k, rot] of [[9, 5.2, 1.9, 0.82, 0], [7, 3.6, 1.6, 0.95, 0.4], [5, 2.2, 1.2, 1.08, 0.9]]) {
        rosette(p, 8, 11, n, l, w, sh(c, k), { sq: 0.55, round: 1, base: 0.7, tip: 1.15, rim: 0.4, rot: up + rot });
      }
      dome(p, 8, 10.6, 0.9, sh(c, 1.15), { lo: 0.8, hi: 1.15 });
      soften(p, 6, 14);
      return true;
    }
    case 'fleur_de_lune': { // corolle pâle en étoile, nervures lumineuses, étamines argentées
      const leafC = hex('#5a8c96');
      leafBlade(p, 8, 15, up - 0.9, 5, 1.2, leafC); leafBlade(p, 8, 15, up + 0.85, 4.5, 1.1, leafC);
      stalk(p, 8, 15, 8, 8, 0.6, hex('#46707a'));
      rosette(p, 8, 5.5, 5, 4.3, 1.7, c, { shape: 'spoon', sq: 0.95, round: 0.8, base: 0.72, tip: 1.1, rim: 0.4, rib: 1.2, rot: up });
      dome(p, 8, 5.5, 1.1, [255, 255, 236], { lo: 0.95, hi: 1.05 });
      for (const [x, y] of [[7, 2], [9, 1], [10, 2]]) p.set(x, y, [240, 248, 255]); // étamines
      soften(p, 0, 9);
      return true;
    }
    default: {
      stalk(p, 8, 15, 8, 8, 0.5); leafBlade(p, 8, 14, up - 0.9, 4, 1);
      rosette(p, 8, 6, 6, 3, 1.3, c, { sq: 0.85, round: 0.8 });
      dome(p, 8, 6, 0.9, YELLOW);
      return true;
    }
  }
}

/** Haut du tournesol : grand capitule de graines en spirale cerné de ligules, feuille en cœur. */
export function drawSunflowerHead(p, c) {
  stalk(p, 8, 15, 8, 9, 0, STEM, true);
  petal(p, 8, 13, -0.35, 5.5, 2.2, LEAF, { shape: 'drop', round: 0.3, rib: 1.18, base: 0.8, tip: 1.05 });
  const back = sh(c, 0.82);
  for (let i = 0; i < 11; i++) petal(p, 8, 5, -Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / 11), 5.6, 1.0, back, { sq: 0.92, round: 0.15, base: 0.7, tip: 1.05, rim: 0.3, seed: i });
  for (let i = 0; i < 11; i++) petal(p, 8, 5, -Math.PI / 2 + i * (Math.PI * 2 / 11), 5.2, 1.0, c, { sq: 0.92, round: 0.2, base: 0.8, tip: 1.15, rim: 0.3, seed: i + 20 });
  const seedC = hex('#5c3a16'), seedL = hex('#8a5a22');
  dome(p, 8, 5, 2.9, seedC, {
    sq: 0.92, lo: 0.55, hi: 1.25,
    pat: (x, y, k, d2) => {
      const a = Math.atan2(y - 5, x - 8), rr = Math.sqrt(d2) * 3;
      const s = Math.sin(a * 5 + rr * 2.4) + Math.sin(-a * 3 + rr * 2.4);
      return sh(d2 > 0.75 ? mix(seedL, c, 0.25) : s > 0.6 ? seedL : seedC, k);
    },
  });
  soften(p, 0, 11);
}

/** Rose noire : bouton serré en spirale, pétales extérieurs rabattus, reflets pourpres. */
export function drawBlackRose(p, c) {
  const leafC = hex('#2a3a22');
  stalk(p, 8, 15, 8, 8, 0.5, leafC);
  leafBlade(p, 8, 12, -Math.PI / 2 - 1.0, 3.5, 1.1, hex('#34482a')); leafBlade(p, 8, 11, -Math.PI / 2 + 1.0, 3.2, 1.1, hex('#34482a'));
  const hiC = mix(c, hex('#a0204a'), 0.55);
  for (let i = 0; i < 5; i++) petal(p, 8, 5.5, -Math.PI / 2 + 0.6 + i * (Math.PI * 2 / 5), 3.2, 1.9, c, { sq: 0.8, round: 1, base: 0.8, tip: 1.6, rim: 0.3, seed: i });
  dome(p, 8, 5, 2.2, c, {
    sq: 0.95, lo: 0.7, hi: 1.6,
    pat: (x, y, k) => {
      const a = Math.atan2(y - 5, x - 8), rr = Math.hypot(x - 8, y - 5);
      const sp = Math.sin(a + rr * 2.6); // pli de pétale enroulé
      return sp > 0.55 ? sh(hiC, k) : sp < -0.6 ? sh(c, k * 0.55) : sh(c, k);
    },
  });
  soften(p, 0, 9);
}
