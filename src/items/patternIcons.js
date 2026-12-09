// Icônes dessinées pixel par pixel (contexte 2D de 32 × 32, pixels de 2 × 2) pour les objets dont l'image
// dépend d'un motif : motifs de bannière (feuille de parchemin encrée), gabarits d'ornement (plaque de
// pierre gravée), bannières à motifs et pièces d'armure ornées (icône de base + gravure). Sans DOM :
// fonctionne aussi dans les workers d'icônes (OffscreenCanvas).
import { patternAt, composeBanner, BANNER_W, BANNER_H, hexRGB } from './bannerPatterns.js';
import { trimAt, TRIM_MATERIALS } from './armorTrims.js';

const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const mul = (c, k) => c.map((v) => Math.max(0, Math.min(255, v * k)));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function hash(x, y, s = 0) {
  let h = Math.imul(x + 3, 73856093) ^ Math.imul(y + 9, 19349663) ^ Math.imul(s + 1, 83492791);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const px = (ctx, x, y, c) => { ctx.fillStyle = rgb(c); ctx.fillRect(x * 2, y * 2, 2, 2); };
const OUTLINE = [26, 20, 14];

/**
 * Motif de bannière : une feuille de parchemin (bord gauche roulé, coin corné), le motif encré au centre.
 * Le dessin est pris au milieu de la toile (12 × 12 pixels), là où sont les emblèmes.
 */
export function drawBannerPatternIcon(ctx, pattern, paperHex = '#eadfc4', inkHex = '#4a3020') {
  const paper = hexRGB(paperHex), ink = hexRGB(inkHex);
  for (let y = 1; y < 15; y++) {
    for (let x = 2; x < 15; x++) {
      const edge = y === 1 || y === 14 || x === 2 || x === 14;
      if (x === 14 && y === 1) continue;                 // coin corné
      if (edge) { px(ctx, x, y, OUTLINE); continue; }
      let c = mul(paper, 0.92 + hash(x, y) * 0.12);
      if (x === 3) c = mul(paper, 0.78);                  // rouleau
      else if (x === 4) c = mul(paper, 1.06);
      if (x === 13 && y === 2) c = mul(paper, 0.7);       // pli du coin
      // Motif : les 12 × 12 pixels du centre de la toile, resserrés sur 10 colonnes.
      const a = patternAt(pattern, 1 + Math.floor((x - 4) * 1.2), y - 2 + 7);
      if (x >= 4 && x <= 13 && y >= 2 && y <= 13 && a > 0) c = mix(c, mul(ink, 0.9 + hash(y, x) * 0.2), Math.min(1, a) * 0.92);
      px(ctx, x, y, c);
    }
  }
}

/**
 * Gabarit d'ornement : plaque taillée (pierre de la couleur de l'objet), biseautée, le motif gravé en
 * creux et rehaussé d'un liseré de diamant (`spots`). Le gabarit d'amélioration porte une flèche montante.
 */
export function drawTemplateIcon(ctx, trim, baseHex, accentHex) {
  const base = hexRGB(baseHex), acc = hexRGB(accentHex);
  for (let y = 1; y < 15; y++) {
    for (let x = 2; x < 14; x++) {
      const corner = (x === 2 || x === 13) && (y === 1 || y === 14);
      if (corner) continue;
      if (x === 2 || x === 13 || y === 1 || y === 14) { px(ctx, x, y, OUTLINE); continue; }
      let c = mul(base, 0.9 + hash(x, y, 4) * 0.16);
      if (x === 3 || y === 2) c = mul(base, 1.3);         // biseau éclairé
      else if (x === 12 || y === 13) c = mul(base, 0.62); // biseau dans l'ombre
      else {
        // Gravure : la face 16 × 16 du motif ramenée sur les 8 × 10 cases intérieures.
        const tx = Math.floor(((x - 4) / 8) * 16), ty = Math.floor(((y - 3) / 10) * 16);
        const on = trim === 'amelioration'
          ? (Math.abs(x - 7.5) <= (y - 3) * 0.6 && y < 8) || (x >= 7 && x <= 8 && y >= 8 && y <= 11)
          : trimAt(trim, tx, ty) || trimAt(trim, tx + 1, ty);
        if (on) c = mix(mul(base, 0.45), acc, 0.75);
        else if (trim !== 'amelioration' && (trimAt(trim, tx, ty - 1) || trimAt(trim, tx + 1, ty - 1))) c = mul(base, 0.7); // ombre portée sous la gravure
      }
      px(ctx, x, y, c);
    }
  }
}

/** Bannière à motifs, vue de face : hampe, traverse et toile (1 pixel d'icône par pixel de toile). */
export function drawBannerIcon(ctx, baseHex, layers) {
  const pix = composeBanner(baseHex, layers);
  const wood = [120, 84, 46];
  ctx.fillStyle = rgb(mul(wood, 0.6)); ctx.fillRect(15, 0, 2, 32);       // hampe derrière la toile
  ctx.fillStyle = rgb(OUTLINE); ctx.fillRect(7, 1, 18, 4);
  ctx.fillStyle = rgb(wood); ctx.fillRect(8, 2, 16, 2);                   // traverse
  ctx.fillStyle = rgb(mul(wood, 1.25)); ctx.fillRect(8, 2, 16, 1);
  const x0 = 9, y0 = 4;
  ctx.fillStyle = rgb(OUTLINE); ctx.fillRect(x0 - 1, y0, BANNER_W + 2, BANNER_H + 1);
  for (let y = 0; y < BANNER_H; y++) {
    for (let x = 0; x < BANNER_W; x++) {
      const i = (y * BANNER_W + x) * 4;
      ctx.fillStyle = `rgb(${pix[i]},${pix[i + 1]},${pix[i + 2]})`;
      ctx.fillRect(x0 + x, y0 + y, 1, 1);
    }
  }
}

/**
 * Gravure d'un ornement sur l'icône d'une pièce d'armure déjà dessinée dans `ctx` : les pixels de l'armure
 * (hors contour) que le motif couvre prennent la couleur du matériau, avec un reflet.
 */
export function overlayTrimIcon(ctx, trim) {
  const mat = TRIM_MATERIALS[trim?.m];
  if (!mat) return;
  const col = hexRGB(mat.color);
  const img = ctx.getImageData(0, 0, 32, 32);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 32 && d[(y * 32 + x) * 4 + 3] > 200
    && d[(y * 32 + x) * 4] + d[(y * 32 + x) * 4 + 1] + d[(y * 32 + x) * 4 + 2] > 90;
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      if (!solid(x, y) || !solid(x - 2, y) || !solid(x + 2, y) || !solid(x, y - 2) || !solid(x, y + 2)) continue;
      if (!trimAt(trim.p, x >> 1, y >> 1)) continue;
      const lit = !trimAt(trim.p, x >> 1, (y >> 1) - 1);
      const c = mul(col, lit ? 1.15 + mat.shine * 0.15 : 0.95);
      for (let k = 0; k < 4; k++) {
        const i = ((y + (k >> 1)) * 32 + x + (k & 1)) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}
