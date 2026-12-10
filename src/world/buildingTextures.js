// Textures peintes des blocs de construction (catégorie « Construction » du Créatif) : pierres polies,
// briques, pierres taillées et sculptées, béton, béton en poudre, terre cuite, verre et vitres, cuivre à
// chaque stade de patine (bloc, taillé, sculpté, grille, porte, trappe), grès, quartz, opaline, tuiles…
//
// Même principe que blockTextures.js (qui appelle `buildingTextures`) : chaque matière est d'abord
// peinte comme une vraie roche, un vrai métal ou une vraie terre cuite (grain, cristaux, strates,
// oxydation), puis l'appareillage s'y taille au pixel : joints creusés et ombrés, arêtes éclairées en
// haut à gauche, éclats aux coins, fissures, mousse qui part des joints, motifs sculptés en creux.
// Tout reste carré : pas d'anticrénelage, des formes en marches d'escalier.
//
// Transparence : `c.setA(x, y, a)`. a < 0,5 : pixel ajouré (verre, grille, fenêtre de porte) ; entre 0,5 et
// 0,98 : pixel visible qui ne porte pas d'ombre (cadre et reflets du verre).
import { BLOCK_DEFS, BLOCK_BY_KEY } from './blocks.js';

export function buildingTextures(T) {
  const { hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest, Tile, DEFS, fineRock } = T;
  const W = (v) => ((v % 16) + 16) % 16;
  const WHITE = [1, 1, 1];
  const defs = {};
  const alias = {};
  const ALL = (fn) => ({ top: fn, side: fn });

  const gray = (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [l, l, l]; };
  const sat = (c, s) => mix(gray(c), c, s);
  const colorOf = (key, face = 'side') => BLOCK_DEFS[BLOCK_BY_KEY[key]]?.[face] ?? [0.5, 0.5, 0.5];
  /** Cinq tons autour d'une couleur : ombres plus saturées, clairs un peu délavés. */
  const tonesOf = (col, s = 1) => [
    sat(mul(col, 1 - 0.42 * s), 1.18), sat(mul(col, 1 - 0.2 * s), 1.08), col,
    sat(mix(col, WHITE, 0.1 * s), 0.96), sat(mix(col, WHITE, 0.26 * s), 0.9),
  ];
  const hashN = (a, b, c = 0) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const paint = (painter, rnd) => { const t = new Tile(); painter(t, rnd); return t; };
  const avg = (t) => {
    const s = [0, 0, 0];
    for (let i = 0; i < 256; i++) { s[0] += t.px[i * 3]; s[1] += t.px[i * 3 + 1]; s[2] += t.px[i * 3 + 2]; }
    return mul(s, 1 / 256);
  };
  const ri = (rnd, n) => Math.floor(rnd() * n);

  /** Arêtes d'un rectangle : haut et gauche éclairés, bas et droite dans l'ombre (+ chanfrein intérieur). */
  function bevel(c, x0, y0, x1, y1, hi = 1.16, lo = 0.72, inner = 0.35) {
    for (let x = x0; x <= x1; x++) { c.shade(x, y0, hi); c.shade(x, y1, lo); }
    for (let y = y0 + 1; y < y1; y++) { c.shade(x0, y, hi * 0.97); c.shade(x1, y, lo * 1.04); }
    if (inner > 0 && x1 - x0 > 3 && y1 - y0 > 3) {
      const ih = 1 + (hi - 1) * inner, il = 1 - (1 - lo) * inner;
      for (let x = x0 + 1; x < x1; x++) { c.shade(x, y0 + 1, ih); c.shade(x, y1 - 1, il); }
      for (let y = y0 + 2; y < y1 - 1; y++) { c.shade(x0 + 1, y, ih); c.shade(x1 - 1, y, il); }
    }
  }

  // --- Roches de base (grain, cristaux, strates) ----------------------------------------------------

  /** Ardoisombre : schiste sombre feuilleté (lits horizontaux étirés), paillettes de mica. */
  const slate = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const a = tileNoise(sd, 8), b = tileNoise(sd + 1, 2), fol = tileNoise(sd + 2, 4);
    c.each((x, y) => {
      const lam = Math.sin((y + fol(x, y) * 3.2) * 1.9) * 0.5 + 0.5;
      return tone(0.28 + a(x, y) * 0.34 + lam * 0.22 + (b(x, y) - 0.5) * 0.16);
    });
    for (let k = 0; k < (o.mica ?? 5); k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(0.95)); c.set(x + 1, y, tone(0.75)); }
  };

  /** Pierre noire : roche volcanique presque noire, pâte violacée, éclats gris et quelques grains dorés. */
  const blackstone = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), g = tileNoise(sd + 5, 1);
    c.each((x, y) => tone(0.25 + n(x, y) * 0.45 + (g(x, y) - 0.5) * 0.3));
    for (let k = 0; k < 9; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.85 + rnd() * 0.15));
    for (let k = 0; k < (o.gold ?? 0); k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#b8913a'));
  };

  /** Quartz : pâte laiteuse, voiles plus clairs, veines grises très fines, paillettes. */
  const quartzRock = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), w = fbm(sd + 4), g = tileNoise(sd + 9, 1);
    c.each((x, y) => {
      let col = tone(0.5 + (n(x, y) - 0.5) * 0.7 + (g(x, y) - 0.5) * 0.12);
      const v = Math.abs(Math.sin(x * 0.35 + y * 0.8 + w(x, y) * 7));
      if (v < 0.07) col = mix(col, o.vein, 0.55);
      if (o.iris) {
        const h = w(x, y);
        col = mix(col, h < 0.45 ? o.iris[0] : h > 0.62 ? o.iris[1] : col, 0.18);
      }
      return col;
    });
    for (let k = 0; k < (o.sparkle ?? 3); k++) c.set(ri(rnd, 16), ri(rnd, 16), mix(tone(1), WHITE, 0.6));
  };

  /** Grès : grains de sable, lits ondulés et litage oblique (côté), croûte plus claire en surface. */
  const sandGrain = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), g = tileNoise(sd + 3, 1);
    c.each((x, y) => {
      let t = 0.48 + (g(x, y) - 0.5) * 0.34 + (n(x, y) - 0.5) * 0.3;
      if (o.layers) {
        t += Math.sin((y + n(x, y) * 4) * 1.35) * 0.1;
        if (((y * 1.0 + x * 0.33 + n(x, y) * 3) % 4 + 4) % 4 < 0.55) t -= 0.12; // litage oblique
      } else t += Math.sin(x * 0.8 + n(x, y) * 5) * 0.05; // rides du sable
      return tone(t);
    });
    for (let k = 0; k < 10; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(rnd() < 0.5 ? 0.05 : 0.98)); // grains sombres, quartz clairs
  };

  /** Basalte : roche sombre à grain très fin, quelques vacuoles et cristaux verts (olivine). */
  const basaltRock = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), g = tileNoise(sd + 2, 1);
    c.each((x, y) => tone(0.35 + (n(x, y) - 0.5) * 0.5 + (g(x, y) - 0.5) * 0.3));
    for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(0)); c.shade(x + 1, y + 1, 1.15); }
    for (let k = 0; k < 2; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#6a7a4a'));
  };

  /** Ambre de résine : coulée translucide, cœur plus clair, bulles et débris sombres. */
  const resinRock = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), w = tileNoise(sd + 6, 4);
    c.each((x, y) => tone(0.35 + n(x, y) * 0.5 + Math.sin((x + w(x, y) * 6) * 0.9) * 0.08));
    for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(0)); }
    for (let k = 0; k < 3; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(1)); c.set(x + 1, y + 1, tone(0.2)); }
  };

  const STONE = {
    pierre: fineRock({ seed: 31, tones: [hex('#575757'), hex('#6c6c6c'), hex('#7c7c7c'), hex('#8c8c8c'), hex('#a2a2a0')],
      clasts: [{ n: 6, c: hex('#9e9e9a'), size: 1 }, { n: 5, c: hex('#5a5a58'), size: 1 }] }),
    granite: DEFS.granite.side,
    diorite: DEFS.diorite.side,
    andesite: DEFS.andesite.side,
    tuf: DEFS.tuf.side,
    soufre: DEFS.soufre.side,
    cinabre: DEFS.cinabre.side,
    recifite: DEFS.recifite.side,
    ardoisombre: slate({ seed: 32, tones: [hex('#202026'), hex('#2e2e35'), hex('#3c3c44'), hex('#4c4c56'), hex('#6a6a74')] }),
    pierre_noire: blackstone({ seed: 33, gold: 1, tones: [hex('#141114'), hex('#211c20'), hex('#2e272c'), hex('#3d3539'), hex('#5c5358')] }),
    quartz: quartzRock({ seed: 34, tones: [hex('#cfc7ba'), hex('#e0d9cd'), hex('#ebe5da'), hex('#f4efe6'), hex('#fdfbf6')], vein: hex('#b8b4b0'), sparkle: 4 }),
    calcite: quartzRock({ seed: 35, tones: [hex('#c4c5c0'), hex('#d6d7d2'), hex('#e0e1dc'), hex('#ebece8'), hex('#f8f8f5')], vein: hex('#a9aaa6'), sparkle: 2 }),
    opaline: quartzRock({ seed: 36, tones: [hex('#a593c0'), hex('#bcaad6'), hex('#d0c0e6'), hex('#e0d4f0'), hex('#f4eeff')], vein: hex('#f6f0ff'),
      iris: [hex('#a8c8f0'), hex('#f0b4d8')], sparkle: 5 }),
    recifite_sombre: fineRock({ seed: 37, tones: [hex('#163a38'), hex('#21504c'), hex('#2e625e'), hex('#3c7672'), hex('#5c9a94')],
      clasts: [{ n: 6, c: hex('#8ec8bc'), size: 1 }, { n: 3, c: hex('#d0e8de'), size: 2, shadow: true }] }),
    gres: sandGrain({ seed: 38, layers: true, tones: tonesOf(hex('#d8c68c'), 0.7) }),
    gres_dessus: sandGrain({ seed: 39, tones: tonesOf(hex('#e0d29a'), 0.6) }),
    gres_rouge: sandGrain({ seed: 40, layers: true, tones: tonesOf(hex('#b8632e'), 0.75) }),
    gres_rouge_dessus: sandGrain({ seed: 41, tones: tonesOf(hex('#c06a32'), 0.65) }),
    basalte: basaltRock({ seed: 42, tones: [hex('#2a2a2f'), hex('#3a3a40'), hex('#48484f'), hex('#56565e'), hex('#70707a')] }),
    resine: resinRock({ seed: 43, tones: [hex('#6a2a0c'), hex('#9c4614'), hex('#c8602a'), hex('#e88a3e'), hex('#ffc070')] }),
    ardente: blackstone({ seed: 44, tones: [hex('#1e0a0e'), hex('#2e1216'), hex('#3e1a1e'), hex('#4e2228'), hex('#6a343a')] }),
    ardente_rouge: blackstone({ seed: 45, tones: [hex('#3a0606'), hex('#540a0a'), hex('#6e1010'), hex('#861a18'), hex('#a8322c')] }),
  };

  // --- Appareillages ---------------------------------------------------------------------------------

  /** Pierre polie : dalle d'un seul tenant, grain adouci, reflet en diagonale, arêtes chanfreinées. */
  const polished = (surf, o = {}) => (c, rnd) => {
    const s = paint(surf, rnd);
    const m = avg(s);
    const flat = o.flat ?? 0.6;
    const pos = rnd() * 22 - 3, wd = 3 + ri(rnd, 3);
    c.each((x, y) => {
      let col = mix(m, s.get(x, y), flat);
      const d = x + y - pos;
      if (d >= 0 && d < wd) col = mix(col, WHITE, d < 1 || d >= wd - 1 ? 0.035 : 0.07);
      return col;
    });
    bevel(c, 0, 0, 15, 15, o.hi ?? 1.14, o.lo ?? 0.74);
    for (let k = 0; k < (o.glints ?? 2); k++) { const x = 2 + ri(rnd, 12), y = 2 + ri(rnd, 12); c.set(x, y, mix(c.get(x, y), WHITE, 0.35)); }
  };

  /**
   * Briques et blocs taillés : rangs (h, w, off) dont la dernière ligne et la dernière colonne sont le
   * joint. Chaque brique a son ton, ses arêtes, parfois un coin écorné ; le joint est creusé et ombré.
   */
  const bricks = (surf, o) => (c, rnd) => {
    const s = paint(surf, rnd);
    if (o.flat !== undefined) { const m = avg(s); s.each((x, y, p) => mix(m, p, o.flat)); }
    const mortar = ramp(o.mortar);
    const mn = tileNoise(7 + ri(rnd, 99), 1);
    const id = new Int32Array(256).fill(-1), lxA = new Int8Array(256), lyA = new Int8Array(256), wA = new Int8Array(256), hA = new Int8Array(256);
    let y0 = 0;
    o.courses.forEach((cr, ci) => {
      for (let ly = 0; ly < cr.h; ly++) for (let x = 0; x < 16; x++) {
        const gx = W(x - cr.off), bi = Math.floor(gx / cr.w), lx = gx % cr.w, i = (y0 + ly) * 16 + x;
        id[i] = ci * 16 + bi; lxA[i] = lx; lyA[i] = ly; wA[i] = cr.w; hA[i] = cr.h;
      }
      y0 += cr.h;
    });
    const tone = new Map(), tint = new Map();
    // Brique à cheval sur le bord de la tuile : même ton dans tous les tirages (les deux moitiés se raccordent).
    const crossing = new Set();
    for (let y = 0; y < 16; y++) if (id[y * 16] === id[y * 16 + 15]) crossing.add(id[y * 16]);
    const crosses = (bid) => crossing.has(bid);
    const spread = o.spread ?? 0.16;
    for (let i = 0; i < 256; i++) {
      const b = id[i];
      if (tone.has(b)) continue;
      const r1 = crosses(b) ? hashN(b, o.seed ?? 1) : rnd(), r2 = crosses(b) ? hashN(b, 77) : rnd();
      tone.set(b, 1 - spread / 2 + r1 * spread);
      tint.set(b, o.tints ? o.tints[Math.floor(r2 * o.tints.length)] : null);
    }
    const chips = new Set();
    for (const b of tone.keys()) if (rnd() < (o.chips ?? 0.35)) chips.add(b * 4 + ri(rnd, 4));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const i = y * 16 + x, b = id[i], lx = lxA[i], ly = lyA[i], w = wA[i], h = hA[i];
      const jointH = ly === h - 1, jointV = lx === w - 1;
      if (jointH || jointV) {
        let col = mortar(0.35 + mn(x, y) * 0.45);
        if (jointH && lx < w - 1) col = mul(col, 0.82); // sous la brique : dans l'ombre
        c.set(x, y, col);
        continue;
      }
      let col = mul(s.get(x, y), tone.get(b));
      const tn = tint.get(b);
      if (tn) col = mix(col, mul(tn, (col[0] + col[1] + col[2]) / Math.max(1e-3, tn[0] + tn[1] + tn[2])), 0.5);
      let k = 1;
      if (ly === 0) k *= o.hi ?? 1.13;
      if (lx === 0) k *= 1 + ((o.hi ?? 1.13) - 1) * 0.6;
      if (ly === h - 2) k *= o.lo ?? 0.84;
      if (lx === w - 2) k *= 1 - (1 - (o.lo ?? 0.84)) * 0.7;
      // Coin écorné : le pixel du coin tombe dans le joint, son voisin s'assombrit.
      const corner = (lx === 0 ? 0 : lx === w - 2 ? 1 : -9) + (ly === 0 ? 0 : ly === h - 2 ? 2 : -9);
      if (corner >= 0 && chips.has(b * 4 + corner)) { c.set(x, y, mul(mortar(0.5), 0.9)); continue; }
      c.set(x, y, mul(col, k));
    }
  };

  const COURSES = {
    stone: [{ h: 8, w: 16, off: 0 }, { h: 8, w: 16, off: 8 }],
    small: [{ h: 4, w: 8, off: 0 }, { h: 4, w: 8, off: 4 }, { h: 4, w: 8, off: 0 }, { h: 4, w: 8, off: 4 }],
    long: [{ h: 4, w: 16, off: 0 }, { h: 4, w: 16, off: 8 }, { h: 4, w: 16, off: 0 }, { h: 4, w: 16, off: 8 }],
    square: [{ h: 8, w: 8, off: 0 }, { h: 8, w: 8, off: 4 }],
    ashlar: [{ h: 8, w: 8, off: 0 }, { h: 8, w: 8, off: 0 }],
    tiles: [{ h: 4, w: 4, off: 0 }, { h: 4, w: 4, off: 0 }, { h: 4, w: 4, off: 0 }, { h: 4, w: 4, off: 0 }],
    tall: [{ h: 8, w: 4, off: 0 }, { h: 8, w: 4, off: 2 }],
  };

  /** Fissures : un sillon d'un pixel qui serpente (et bifurque), lèvre éclairée du côté bas-droite. */
  function cracks(c, rnd, n, depth = 0.42) {
    for (let k = 0; k < n; k++) {
      let x = ri(rnd, 16), y = ri(rnd, 16);
      const len = 6 + ri(rnd, 8), dx = rnd() < 0.5 ? 1 : -1;
      for (let i = 0; i < len; i++) {
        c.shade(x, y, depth);
        c.shade(x + 1, y, 1.08);
        if (rnd() < 0.15) c.shade(x - dx, y + 1, depth * 1.4); // amorce de branche
        if (rnd() < 0.55) y++; else x += dx;
      }
    }
  }

  /** Mousse : naît dans les joints et au pied des pierres, touffes plus claires, bords effilochés. */
  function mossOver(c, rnd, mask, amount = 0.5) {
    const tone = ramp([hex('#1c3010'), hex('#2e4c18'), hex('#46692a'), hex('#5f8a34'), hex('#8ab450')]);
    const n = fbm(50 + ri(rnd, 999)), g = tileNoise(60 + ri(rnd, 999), 1);
    const m = new Float32Array(256);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) m[y * 16 + x] = n(x, y) + (mask(x, y) ? 0.22 : 0) + (amount - 0.5);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = m[y * 16 + x];
      if (v < 0.56) continue;
      const top = y === 0 || m[(y - 1) * 16 + x] < 0.56;
      const col = tone(0.25 + g(x, y) * 0.5 + (top ? 0.3 : 0) + (v - 0.56) * 0.8);
      c.set(x, y, v < 0.6 ? mix(c.get(x, y), col, 0.55) : col);
    }
  }

  /** Motif sculpté en creux (12 × 12 au centre) dans un cadre chanfreiné. */
  const sculpted = (surf, carve, o = {}) => (c, rnd) => {
    const s = paint(surf, rnd);
    const m = avg(s);
    c.each((x, y) => mix(m, s.get(x, y), o.flat ?? 0.75));
    bevel(c, 0, 0, 15, 15, 1.18, 0.66, 0.5);
    const g = (x, y) => x >= 2 && x <= 13 && y >= 2 && y <= 13 && carve(x - 2, y - 2);
    for (let y = 2; y < 14; y++) for (let x = 2; x < 14; x++) {
      if (g(x, y)) {
        const shadow = !g(x, y - 1) || !g(x - 1, y);
        c.shade(x, y, shadow ? 0.5 : 0.7);
        if (o.fill) c.set(x, y, mix(c.get(x, y), o.fill, 0.55));
      } else if (g(x, y - 1) || g(x - 1, y)) c.shade(x, y, 1.12);
    }
  };

  // Motifs (i, j de 0 à 11, j vers le bas), tous en marches d'escalier.
  const cx = (i) => i - 5.5;
  const MOTIF = {
    // Carrés emboîtés.
    rings: (i, j) => { const r = Math.max(Math.abs(cx(i)), Math.abs(cx(j))); return r === 5.5 || r === 3.5 || r === 0.5; },
    // Losanges emboîtés.
    diamond: (i, j) => { const d = Math.abs(cx(i)) + Math.abs(cx(j)); return d === 9 || d === 5 || d === 1; },
    // Spirale carrée (méandre) qui s'enroule vers le centre.
    spiral: (() => {
      const g = Array.from({ length: 12 }, () => new Array(12).fill(false));
      let x0 = 0, y0 = 0, x1 = 11, y1 = 11;
      while (x0 <= x1 && y0 <= y1) {
        for (let x = x0; x <= x1; x++) g[y0][x] = true;
        for (let y = y0; y <= y1; y++) g[y][x1] = true;
        if (y1 - y0 >= 2) for (let x = x0; x <= x1; x++) g[y1][x] = true;
        if (x1 - x0 >= 2) for (let y = y0 + 2; y <= y1; y++) g[y][x0] = true;
        x0 += 2; y0 += 2; x1 -= 2; y1 -= 2;
      }
      return (i, j) => g[j][i];
    })(),
    // Soleil : disque carré, rayons droits et en diagonale.
    sun: (i, j) => {
      const a = Math.abs(cx(i)), b = Math.abs(cx(j)), r = Math.max(a, b);
      if (r <= 1.5) return true;
      if (r === 2.5) return false;
      return r >= 3.5 && (a < 1 || b < 1 || a === b);
    },
    // Œil : amande en marches, iris carré.
    eye: (i, j) => {
      const a = Math.abs(cx(i)), b = Math.abs(cx(j));
      const h = Math.round(3.6 * (1 - (a / 6) ** 2) * 2) / 2;
      return (b <= 1 && a <= 1) || (b === h || (b < h && a >= 5.5)) || (j === 0 || j === 11);
    },
    // Croix à degrés.
    cross: (i, j) => {
      const a = Math.abs(cx(i)), b = Math.abs(cx(j));
      const inX = a <= 1.5 || b <= 1.5;
      const edge = (a === 1.5 && b >= 1.5) || (b === 1.5 && a >= 1.5) || (Math.max(a, b) === 5.5 && Math.min(a, b) <= 1.5);
      return edge || (inX && Math.max(a, b) <= 0.5);
    },
    // Grille de neuf caissons.
    grid: (i, j) => i % 4 === 3 || j % 4 === 3 || i === 0 || j === 0,
    // Chevrons empilés.
    chevron: (i, j) => ((j + Math.abs(cx(i)) + 0.5) % 4 === 0),
    // Masque : yeux carrés, bouche crénelée, front barré.
    mask: (i, j) => (j === 1 && i >= 1 && i <= 10) || ((j === 4 || j === 5) && (i === 2 || i === 3 || i === 8 || i === 9))
      || (j >= 8 && j <= 9 && i >= 2 && i <= 9 && !(j === 8 && i % 2 === 1)) || (i === 0 || i === 11) && j >= 3 && j <= 10,
  };

  /** Pavés : pierres arrondies serrées (Voronoï), éclairées en haut à gauche, joints sombres. */
  const cobble = (surf, o = {}) => (c, rnd) => {
    const s = paint(surf, rnd);
    const list = seeds(rnd, o.n ?? 10, 3.4);
    const tones = list.map(() => 0.84 + rnd() * 0.3);
    const gap = ramp(o.gap ?? [hex('#1e1e1e'), hex('#3a3a3a'), hex('#4e4e4c')]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const nb = nearest(list, x + 0.5, y + 0.5);
      const edge = nb.d2 - nb.d1;
      if (edge < 0.6) { c.set(x, y, gap(rnd())); continue; }
      let k = tones[nb.i] * (1 - (nb.dx + nb.dy) * 0.045 - nb.d1 * 0.012);
      if (edge < 1.15) k *= nb.dy > 0 || nb.dx > 0 ? 0.74 : 1.1;
      c.set(x, y, mul(s.get(x, y), k));
    }
  };

  // --- Matières coulées ou cuites -------------------------------------------------------------------

  /** Béton coulé : pâte lisse marbrée, granulats à peine visibles, bulles d'air (bullage). */
  const concrete = (col) => (c, rnd) => {
    const n = fbm(70 + ri(rnd, 999)), g = tileNoise(71 + ri(rnd, 999), 1);
    c.each((x, y) => mul(col, 0.95 + (n(x, y) - 0.5) * 0.12 + (g(x, y) - 0.5) * 0.05));
    for (let k = 0; k < 5; k++) c.set(ri(rnd, 16), ri(rnd, 16), mix(c.get(ri(rnd, 16), ri(rnd, 16)), hex('#9a9890'), 0.18));
    const pores = 2 + ri(rnd, 3);
    for (let k = 0; k < pores; k++) {
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.shade(x, y, 0.8); c.shade(x, y + 1, 1.05);
      if (rnd() < 0.3) c.shade(x + 1, y, 0.86);
    }
  };

  /** Béton en poudre : poudre de ciment teintée, grains de sable et de gravier, petites mottes. */
  const powder = (col) => (c, rnd) => {
    const g = tileNoise(80 + ri(rnd, 999), 1), n = tileNoise(81 + ri(rnd, 999), 4);
    const sand = hex('#d6cba8'), grav = hex('#7e7c76');
    c.each((x, y) => {
      let p = mul(col, 0.9 + (g(x, y) - 0.5) * 0.22 + (n(x, y) - 0.5) * 0.1);
      const r = rnd();
      if (r < 0.13) p = mix(p, mul(sand, (p[0] + p[1] + p[2]) / 2.2), 0.45);
      else if (r < 0.2) p = mix(p, mul(grav, 0.9 + rnd() * 0.3), 0.4);
      return p;
    });
    for (let k = 0; k < 6; k++) { // mottes : 2 × 2, éclairées dessus, ombre dessous
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.shade(x, y, 1.14); c.shade(x + 1, y, 1.08); c.shade(x, y + 1, 1.02); c.shade(x + 1, y + 1, 0.96);
      c.shade(x, y + 2, 0.8); c.shade(x + 1, y + 2, 0.78); c.shade(x + 2, y + 1, 0.86);
    }
  };

  /** Terre cuite : argile mate, marbrures de cuisson, fines strates, points de fer et de chaux. */
  const terracotta = (col, side = true) => (c, rnd) => {
    const n = fbm(90 + ri(rnd, 999)), g = tileNoise(91 + ri(rnd, 999), 1), w = tileNoise(92, 4);
    c.each((x, y) => {
      let k = 0.94 + (n(x, y) - 0.5) * 0.16 + (g(x, y) - 0.5) * 0.06;
      if (side) k += Math.sin((y + w(x, y) * 2.5) * 1.6) * 0.025;
      const p = mul(col, k);
      return n(x, y) < 0.4 ? sat(p, 1.12) : p;
    });
    for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, sat(mul(col, 0.78), 1.25)); if (rnd() < 0.5) c.set(x + 1, y, sat(mul(col, 0.85), 1.2)); }
    for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), mix(col, hex('#f2ead8'), 0.3));
  };

  /** Verre : cadre d'un pixel (arête claire en haut à gauche), reflets en diagonale, le reste ajouré. */
  const glass = (col, o = {}) => (c, rnd) => {
    // Pas de mise à la luminosité du bloc (norm: false) : le verre reste clair, les reflets presque blancs.
    const frameHi = mix(col, WHITE, 0.6), frameLo = mix(sat(col, 1.2), WHITE, 0.15), glint = mix(col, WHITE, 0.9);
    // Pixels ajourés : invisibles en jeu, mais l'icône les montre en voile (dégradé de reflet du ciel).
    c.each((x, y) => mul(col, 0.8 + (x + 15 - y) * 0.007));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) c.setA(x, y, 0);
    const put = (x, y, p) => { c.set(x, y, p); c.setA(x, y, 0.8); };
    for (let i = 0; i < 16; i++) { put(i, 0, frameHi); put(0, i, frameHi); put(i, 15, frameLo); put(15, i, frameLo); }
    put(0, 15, col); put(15, 0, col);
    if (o.inner) for (let i = 2; i < 14; i++) { put(i, 2, mix(col, WHITE, 0.25)); put(2, i, mix(col, WHITE, 0.25)); put(i, 13, mul(col, 0.9)); put(13, i, mul(col, 0.9)); }
    // Reflets : une longue diagonale et une courte, décalées d'un tirage à l'autre.
    const a = 15 + ri(rnd, 4), b = 7 + ri(rnd, 3);
    for (let x = 2; x <= 13; x++) {
      const y1 = a - x; if (y1 >= 3 && y1 <= 12 && x >= 7) { put(x, y1, glint); if (x < 11) put(x, y1 - 1, mix(col, WHITE, 0.6)); }
      const y2 = b - x; if (y2 >= 3 && y2 <= 12 && x <= 5) put(x, y2, mix(col, WHITE, 0.7));
    }
    if (rnd() < 0.5) put(12, 3, glint);
  };
  /** Chant d'une vitre : verre plein, plus sombre au cœur. */
  const glassEdge = (col) => (c) => {
    c.each((x, y) => {
      if (x === 7 || x === 8) return mul(sat(col, 1.25), y % 5 === 2 ? 0.82 : 0.72); // cœur du verre, vu par la tranche
      if (x === 6 || x === 9) return mul(col, 0.88);
      return mul(col, x === 0 ? 1.08 : x < 6 ? 1 : 0.95);
    });
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) c.setA(x, y, 0.8);
  };

  // --- Cuivre ------------------------------------------------------------------------------------------

  const COPPER = [hex('#5a2612'), hex('#8c4024'), hex('#b8603a'), hex('#d8845a'), hex('#f6b48c')];
  const TARNISH = [hex('#3e2218'), hex('#663a2a'), hex('#8c5a46'), hex('#aa7660'), hex('#c8987e')];
  const PATINA = [hex('#1c463c'), hex('#2e6c5c'), hex('#4c9c84'), hex('#6cc0a6'), hex('#a4e2cc')];
  const STAGES = ['', '_terni', '_vert_de_gris', '_patine'];
  /** Part de vert-de-gris d'un pixel au stade `st` (0 neuf … 3 patiné) ; `bias` : creux, joints. */
  function patinaAt(st, n, x, y, bias) {
    if (st === 0) return 0;
    const v = n(x, y) + bias;
    if (st === 1) return v > 0.74 ? 1 : v > 0.7 ? 0.5 : 0;
    if (st === 2) return v > 0.5 ? 1 : v > 0.45 ? 0.5 : 0;
    return v > 0.16 ? 1 : 0.4;
  }
  /** Teinte d'un pixel de cuivre : métal (neuf ou terni) sous le vert-de-gris, t = relief (0..1). */
  function copperCol(st, p, t) {
    const metal = st === 0 ? ramp(COPPER)(t) : mix(ramp(COPPER)(t), ramp(TARNISH)(t), st === 1 ? 0.75 : 0.95);
    return p > 0 ? mix(metal, ramp(PATINA)(0.15 + t * (st === 1 ? 0.55 : 0.85)), p * (st === 1 ? 0.75 : 1)) : metal;
  }
  /** Coulures : le vert-de-gris descend en traînées verticales sur les côtés. */
  function runoff(st, x, y, seed) { return st > 0 ? (hashN(x, seed) > 0.78 ? Math.max(0, 0.18 - y * 0.008) : 0) : 0; }

  /** Bloc de cuivre : tôle martelée (cupules éclairées en haut à gauche), oxydation par plaques. */
  const copperBlock = (st, waxed) => (c, rnd) => {
    const list = seeds(rnd, 12, 3.2);
    const n = fbm(100 + st * 7 + ri(rnd, 999)), g = tileNoise(101 + ri(rnd, 99), 1);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const nb = nearest(list, x + 0.5, y + 0.5);
      const t = 0.52 - (nb.dx + nb.dy) * 0.045 + (g(x, y) - 0.5) * 0.08 - (nb.d2 - nb.d1 < 0.6 ? 0.05 : 0);
      const p = patinaAt(st, n, x, y, (nb.d2 - nb.d1 < 0.8 ? 0.08 : 0) + runoff(st, x, y, 5));
      c.set(x, y, copperCol(st, p, t));
    }
    bevel(c, 0, 0, 15, 15, 1.1, 0.78, 0);
    if (waxed) waxGloss(c, rnd);
  };
  /** Cire : la surface brille, reflets francs sur les bosses. */
  function waxGloss(c, rnd) {
    for (let k = 0; k < 7; k++) { const x = 1 + ri(rnd, 14), y = 1 + ri(rnd, 14); c.set(x, y, mix(c.get(x, y), WHITE, 0.45)); c.shade(x + 1, y, 1.12); }
    const d0 = ri(rnd, 20);
    for (let x = 0; x < 16; x++) { const y = d0 - x; if (y >= 1 && y <= 14) c.shade(x, y, 1.1); }
  }

  /** Cuivre taillé : quatre plaques brossées (fil croisé d'une plaque à l'autre), rivets, joints oxydés. */
  const copperCut = (st, waxed) => (c, rnd) => {
    const n = fbm(110 + st * 5 + ri(rnd, 999)), g = tileNoise(111 + ri(rnd, 99), 1);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const px = x & 7, py = y & 7, cross = ((x >> 3) + (y >> 3)) & 1;
      const seam = px === 7 || py === 7;
      const brush = hashN(cross ? x : y, (x >> 3) * 3 + (y >> 3), 9);
      let t = 0.5 + (brush - 0.5) * 0.16 + (g(x, y) - 0.5) * 0.06;
      if (py === 0) t += 0.16; if (px === 0) t += 0.1; if (py === 6) t -= 0.14; if (px === 6) t -= 0.1;
      if (seam) t = 0.12;
      const rivet = (px === 1 || px === 5) && (py === 1 || py === 5);
      const shade = (px === 2 || px === 6) && (py === 2 || py === 6) && !seam;
      if (rivet) t = 0.92; else if (shade && ((px === 2 && (py === 2 || py === 6)) || (px === 6 && py === 2))) t -= 0.15;
      const p = patinaAt(st, n, x, y, (seam ? 0.3 : 0) + (rivet ? 0.12 : 0) + runoff(st, x, y, 11));
      c.set(x, y, copperCol(st, p, t));
    }
    if (waxed) waxGloss(c, rnd);
  };

  /** Cuivre sculpté : plaque bordée, méandre carré repoussé en relief, vert-de-gris au fond des creux. */
  const copperChiseled = (st, waxed) => (c, rnd) => {
    const n = fbm(120 + st * 5 + ri(rnd, 999)), g = tileNoise(121 + ri(rnd, 99), 1);
    const raised = (x, y) => x >= 2 && x <= 13 && y >= 2 && y <= 13 && MOTIF.spiral(x - 2, y - 2);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const frame = x === 0 || y === 0 || x === 15 || y === 15;
      let t = 0.42 + (g(x, y) - 0.5) * 0.1, bias = 0.18;
      if (frame) { t = x === 0 || y === 0 ? 0.78 : 0.2; bias = 0; }
      else if (raised(x, y)) { t = raised(x, y - 1) && raised(x - 1, y) ? 0.62 : 0.86; bias = -0.1; }
      else if (raised(x, y - 1) || raised(x - 1, y)) { t = 0.18; bias = 0.3; }
      const p = patinaAt(st, n, x, y, bias + runoff(st, x, y, 13));
      c.set(x, y, copperCol(st, p, t));
    }
    if (waxed) waxGloss(c, rnd);
  };

  /** Grille de cuivre : barreaux de 2 pixels bombés, rivet à chaque croisement, cases ajourées. */
  const copperGrate = (st, waxed) => (c, rnd) => {
    const n = fbm(130 + st * 5 + ri(rnd, 999));
    const bar = (v) => v === 0 || v === 15 || v === 5 || v === 10;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const bx = bar(x), by = bar(y);
      if (!bx && !by) { c.set(x, y, [0, 0, 0]); c.setA(x, y, 0); continue; }
      let t;
      if (bx && by) t = 0.9;
      else if (bx) t = x === 0 || x === 5 || x === 10 ? 0.66 : 0.4;
      else t = y === 0 || y === 5 || y === 10 ? 0.7 : 0.38;
      if (bx && !by && (y === 1 || y === 6 || y === 11)) t -= 0.18; // ombre sous la traverse
      const p = patinaAt(st, n, x, y, (bx && by ? -0.05 : 0.08) + runoff(st, x, y, 17));
      c.set(x, y, copperCol(st, p, t));
    }
    if (waxed) for (let k = 0; k < 4; k++) { const v = [0, 5, 10][ri(rnd, 3)]; c.shade(v, v, 1.25); }
  };

  /** Porte de cuivre : bas (2 caissons rivetés, poignée), haut (fenêtre à meneau), chant brossé. */
  const copperDoor = (st, waxed, part) => (c, rnd) => {
    const n = fbm(140 + st * 5 + ri(rnd, 999)), g = tileNoise(141, 1);
    const win = (x, y) => x >= 3 && x <= 12 && y >= 3 && y <= 10 && x !== 7 && x !== 8 && y !== 6;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let t = 0.5 + (hashN(y, x >> 2, 3) - 0.5) * 0.12 + (g(x, y) - 0.5) * 0.06, bias = 0;
      if (part === 'edge') {
        t = 0.45 + (hashN(x, 1, 5) - 0.5) * 0.2;
      } else {
        const frame = x <= 1 || x >= 14 || (part === 'upper' ? y <= 1 : y >= 14) || (part === 'trap' && (y <= 1 || y >= 14));
        if (frame) t = x === 0 || (y === 0 && part !== 'lower') ? 0.82 : x === 15 || y === 15 ? 0.26 : 0.6;
        else if (part === 'upper' && win(x, y)) { c.set(x, y, [0, 0, 0]); c.setA(x, y, 0); continue; }
        else if (part === 'upper' && (x === 2 || x === 13 || y === 2 || y === 11) && y <= 11) t = y === 2 || x === 2 ? 0.28 : 0.74; // battée de la vitre
        else if (part === 'upper' && y >= 12) t = y === 12 ? 0.3 : 0.5;
        else if (part === 'lower') {
          const inPanel = x >= 3 && x <= 12 && ((y >= 1 && y <= 5) || (y >= 8 && y <= 12));
          if (inPanel) {
            const top = y === 1 || y === 8, left = x === 3, bot = y === 5 || y === 12, right = x === 12;
            t = top || left ? 0.24 : bot || right ? 0.74 : 0.44; bias = 0.18;
          }
        } else if (part === 'trap') {
          const cell = (x >= 3 && x <= 6) || (x >= 9 && x <= 12);
          const rowc = (y >= 3 && y <= 6) || (y >= 9 && y <= 12);
          if (cell && rowc) { c.set(x, y, [0, 0, 0]); c.setA(x, y, 0); continue; }
          if ((x === 7 || x === 8) || (y === 7 || y === 8)) t = x === 7 || y === 7 ? 0.7 : 0.36;
        }
        const rivet = (x === 1 || x === 14) && (y === 3 || y === 12);
        if (rivet) t = 0.95;
      }
      const p = patinaAt(st, n, x, y, bias + runoff(st, x, y, 19));
      c.set(x, y, copperCol(st, p, t));
    }
    if (part === 'lower') { c.set(12, 6, copperCol(st, st > 2 ? 1 : 0, 0.95)); c.set(12, 7, copperCol(st, 0, 0.25)); c.set(11, 6, copperCol(st, st > 2 ? 1 : 0, 0.7)); }
    if (waxed) waxGloss(c, rnd);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (c.getA(x, y) > 0.5) c.setA(x, y, 1);
  };

  // --- Familles particulières ---------------------------------------------------------------------------

  /** Briques d'argile : rangs de 3 pixels, briques de cuisson inégale (certaines plus sombres), joint de mortier. */
  const clayBrickSurf = (c, rnd) => {
    const tone = ramp([hex('#5a2416'), hex('#7c3422'), hex('#96442c'), hex('#ac5838'), hex('#c87a58')]);
    const g = tileNoise(150 + ri(rnd, 999), 1), n = tileNoise(151 + ri(rnd, 999), 4);
    c.each((x, y) => tone(0.45 + (g(x, y) - 0.5) * 0.3 + (n(x, y) - 0.5) * 0.3));
    for (let k = 0; k < 8; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.05)); // piqûres
    for (let k = 0; k < 4; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#d6a27e'));
  };
  /** Terre crue : pisé ocre, brins de paille, fissures de retrait. */
  const mudSurf = (c, rnd) => {
    const tone = ramp([hex('#5e4a36'), hex('#7a6248'), hex('#94785a'), hex('#a88c6c'), hex('#c4aa88')]);
    const n = fbm(160 + ri(rnd, 999)), g = tileNoise(161 + ri(rnd, 999), 1);
    c.each((x, y) => tone(0.45 + (n(x, y) - 0.5) * 0.5 + (g(x, y) - 0.5) * 0.25));
    for (let k = 0; k < 7; k++) { // paille
      let x = ri(rnd, 16), y = ri(rnd, 16); const dx = rnd() < 0.5 ? 1 : -1;
      for (let i = 0; i < 3; i++) { c.set(x, y, hex(i === 1 ? '#e0c878' : '#c8ac5c')); x += dx; if (rnd() < 0.5) y++; }
    }
  };
  /** Tuiles de toit : rangs de 4 pixels qui se recouvrent ; tuiles canal bombées ou ardoises plates. */
  const roofTiles = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const g = tileNoise(170 + ri(rnd, 999), 1);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = y >> 2, ly = y & 3;
      const off = row & 1 ? (o.flat ? 4 : 2) : 0;
      const gx = W(x - off), w = o.flat ? 8 : 4, lx = gx % w, ti = Math.floor(gx / w) + row * 8;
      let t = 0.5 + (hashN(ti, o.seed ?? 3) - 0.5) * 0.25 + (g(x, y) - 0.5) * 0.1;
      if (o.flat) {
        if (lx === w - 1) t -= 0.3;                 // fente entre deux ardoises
        if (ly === 0) t -= 0.28;                    // ombre du rang du dessus
        if (ly === 3) t += 0.18;                    // tranche éclairée
      } else {
        t += [-0.32, 0.18, 0.12, -0.12][lx];        // tuile canal : crête claire, creux sombres
        if (ly === 0) t -= 0.3;
        if (ly === 3) t += 0.08;
      }
      let col = tone(t);
      if (o.glaze && !o.flat && lx === 1 && ly >= 1 && ly <= 2) col = mix(col, WHITE, 0.35); // reflet de l'émail
      c.set(x, y, col);
    }
    if (o.lichen) for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#9aa07a'));
  };

  /** Asphalte : bitume sombre, gravillons clairs (certains rouges), luisance du liant. */
  const asphalt = (o = {}) => (c, rnd) => {
    const tone = ramp([hex('#17191a'), hex('#24272a'), hex('#33373a'), hex('#454a4c'), hex('#6a6e6e')]);
    const n = fbm(180 + ri(rnd, 999)), g = tileNoise(181 + ri(rnd, 999), 1);
    c.each((x, y) => tone(0.35 + (n(x, y) - 0.5) * 0.35 + (g(x, y) - 0.5) * 0.35));
    for (let k = 0; k < 26; k++) {
      const x = ri(rnd, 16), y = ri(rnd, 16), r = rnd();
      c.set(x, y, r < 0.12 ? hex('#7a5a4c') : tone(0.75 + rnd() * 0.25));
      if (rnd() < 0.25) c.shade(x + 1, y + 1, 0.7);
    }
    if (o.paint) { // marquage : peinture blanche usée, le bitume reparaît par endroits
      const wear = fbm(182 + ri(rnd, 999));
      const top = o.paint === 'top';
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        if (!top && y > 1) continue;
        const v = wear(x, y) + hashN(x, y, 4) * 0.25;
        if (v > 0.28 || (!top && y === 0)) c.set(x, y, mul(hex('#f2f2ea'), 0.9 + hashN(x, y, 5) * 0.12));
        else if (v > 0.22) c.set(x, y, mix(c.get(x, y), hex('#d8d8d0'), 0.5));
      }
    }
  };

  /** Crépi : enduit projeté, grumeaux éclairés en haut à gauche. */
  const stucco = (col) => (c, rnd) => {
    const h1 = tileNoise(190 + ri(rnd, 999), 1), h2 = tileNoise(192 + ri(rnd, 999), 2), m = fbm(191 + ri(rnd, 999));
    const h = (x, y) => h1(x, y) * 0.45 + h2(x, y) * 0.55;
    c.each((x, y) => {
      const relief = h(x - 1, y - 1) - h(x, y) * 0.5 - h(x + 1, y + 1) * 0.5;
      return mul(col, 0.94 + relief * 0.32 + (m(x, y) - 0.5) * 0.08);
    });
  };

  /** Trottoir : dalles de 8 pixels (dessus) ; sur les côtés, chant de dalle puis bordure de béton. */
  const pavement = (top) => (c, rnd) => {
    const col = hex('#bcc2b8');
    const g = tileNoise(200 + ri(rnd, 999), 1);
    const slabTone = [0.94 + rnd() * 0.1, 0.94 + rnd() * 0.1, 0.94 + rnd() * 0.1, 0.94 + rnd() * 0.1];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let k = 0.95 + (g(x, y) - 0.5) * 0.14;
      if (hashN(x, y, 21) > 0.9) k *= 0.82; // granulats
      if (top) {
        k *= slabTone[(x >> 3) + 2 * (y >> 3)];
        const lx = x & 7, ly = y & 7;
        if (lx === 7 || ly === 7) k *= 0.62; else if (lx === 0 || ly === 0) k *= 1.08;
      } else {
        if (y === 0) k *= 1.1; else if (y === 3) k *= 0.62; else if (y === 4) k *= 0.88;
        if (y > 3) k *= 0.93;
      }
      c.set(x, y, mul(col, k));
    }
  };

  /** Ardoisombre renforcée : cœur d'ardoise serti dans un cadre d'acier riveté, entretoises en croix. */
  const reinforced = (top) => (c, rnd) => {
    const s = paint(STONE.ardoisombre, rnd);
    const steel = ramp([hex('#2a2d33'), hex('#41454c'), hex('#5c6169'), hex('#7c828a'), hex('#a8aeb6')]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const frame = x <= 1 || y <= 1 || x >= 14 || y >= 14;
      const brace = top ? (x === 7 || x === 8 || y === 7 || y === 8) : (Math.abs(x - y) <= 0 || Math.abs(x + y - 15) <= 0);
      if (frame || brace) {
        let t = 0.5 + (hashN(x, y, 31) - 0.5) * 0.1;
        if (frame) t = x === 0 || y === 0 ? 0.82 : x === 15 || y === 15 ? 0.15 : x === 1 || y === 1 ? 0.6 : 0.35;
        else t = top ? (x === 7 || y === 7 ? 0.68 : 0.38) : 0.58;
        const rivet = frame && (x === 1 || x === 14 || y === 1 || y === 14) && ((x + y) % 4 === 0) && !(x <= 1 && y <= 1);
        c.set(x, y, steel(rivet ? 0.95 : t));
      } else c.set(x, y, mul(s.get(x, y), 0.9));
    }
  };

  /** Pilier : fût cannelé (côté), chapiteau et base moulurés ; dessus : tranche à moulures carrées. */
  const pillarSide = (surf) => (c, rnd) => {
    const s = paint(surf, rnd);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let k = [0.78, 0.98, 1.08, 1.04, 0.92][x % 4 === 3 ? 0 : (x % 4) + 1] ?? 1;
      if (x === 0) k = 1.14; if (x === 15) k = 0.72;
      if (y <= 1 || y >= 14) k = y === 0 || y === 14 ? 1.14 : 0.74;
      if (y === 2) k *= 0.82;
      c.set(x, y, mul(s.get(x, y), k));
    }
  };
  const pillarTop = (surf) => (c, rnd) => {
    const s = paint(surf, rnd);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const r = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      const k = r === 7.5 ? (x === 0 || y === 0 ? 1.15 : 0.72) : r === 5.5 ? (x < 8 && y < 8 ? 0.8 : 1.1) : r === 4.5 ? 0.92 : r < 2 ? 1.06 : 1;
      c.set(x, y, mul(s.get(x, y), k));
    }
  };

  /** Basalte poli : colonnes verticales polies (côté), section polie (dessus). */
  const basaltSide = (c, rnd) => {
    const s = paint(STONE.basalte, rnd);
    const m = avg(s);
    const cols = [0, 4, 9, 13];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let k = 1;
      if (cols.includes(x)) k = 0.66; else if (cols.includes(x - 1)) k = 1.16;
      c.set(x, y, mul(mix(m, s.get(x, y), 0.55), k));
    }
  };

  // --- Déclarations ------------------------------------------------------------------------------------

  const def = (key, d) => { if (BLOCK_BY_KEY[key] !== undefined) defs[key] = d; };
  const stoneMortar = [hex('#2a2a2a'), hex('#3c3c3a'), hex('#4c4c4a')];
  const lightMortar = [hex('#a8a49c'), hex('#bcb8b0'), hex('#ccc8c0')];

  // Pierres polies : dalles d'un seul bloc.
  def('pierre_lisse', ALL(polished(STONE.pierre, { flat: 0.45 })));
  def('granite_poli', ALL(polished(STONE.granite, { flat: 0.7, hi: 1.24, lo: 0.62, glints: 3 })));
  def('diorite_polie', ALL(polished(STONE.diorite, { flat: 0.62, hi: 1.12, lo: 0.6, glints: 3 })));
  def('andesite_polie', ALL(polished(STONE.andesite, { flat: 0.7 })));
  def('ardoisombre_polie', ALL(polished(STONE.ardoisombre, { flat: 0.65, hi: 1.22, lo: 0.66 })));
  def('tuf_poli', ALL(polished(STONE.tuf, { flat: 0.7 })));
  def('pierre_noire_polie', ALL(polished(STONE.pierre_noire, { flat: 0.7, hi: 1.3, lo: 0.62, glints: 3 })));
  def('basalte_lisse', ALL(polished(STONE.basalte, { flat: 0.6, hi: 1.24, lo: 0.66 })));
  def('soufre_poli', ALL(polished(STONE.soufre, { flat: 0.4, lo: 0.64 })));
  def('cinabre_poli', ALL(polished(STONE.cinabre, { flat: 0.4, lo: 0.64 })));
  def('quartz_lisse', ALL(polished(STONE.quartz, { flat: 0.5, hi: 1.05, lo: 0.86 })));
  def('gres_lisse', { top: polished(STONE.gres_dessus, { flat: 0.5 }), side: polished(STONE.gres, { flat: 0.5 }) });
  def('gres_rouge_lisse', { top: polished(STONE.gres_rouge_dessus, { flat: 0.5 }), side: polished(STONE.gres_rouge, { flat: 0.5 }) });
  def('calcite', ALL(STONE.calcite));
  def('recifite_sombre', ALL(polished(STONE.recifite_sombre, { flat: 0.8 })));
  def('opaline', ALL(polished(STONE.opaline, { flat: 0.85, hi: 1.08, lo: 0.84, glints: 4 })));
  def('marbre_blanc', ALL((c, rnd) => {
    // Marbre de Carrare : fond blanc à peine nuagé, une veine grise sinueuse et ses fils plus pâles.
    const n = fbm(46 + ri(rnd, 999)), w = fbm(47 + ri(rnd, 999)), g = tileNoise(48 + ri(rnd, 999), 1);
    const ph = rnd() * 16, ph2 = rnd() * 16;
    c.each((x, y) => {
      let col = mul(hex('#f2f2ee'), 0.95 + (n(x, y) - 0.5) * 0.08 + (g(x, y) - 0.5) * 0.03);
      const v = Math.abs(W(Math.round(x * 0.6 + y + w(x, y) * 9 + ph)) - 8);
      const v2 = Math.abs(W(Math.round(y * 0.4 - x + n(x, y) * 7 + ph2)) - 8);
      if (v === 0) col = mix(col, hex('#8e9096'), 0.7);
      else if (v === 1 && hashN(x, y, 3) < 0.5) col = mix(col, hex('#a6a8ac'), 0.35);
      if (v2 === 0 && hashN(x, y, 4) < 0.7) col = mix(col, hex('#b4b6ba'), 0.4);
      return col;
    });
  }));
  def('bloc_quartz', ALL(polished(STONE.quartz, { flat: 0.75, hi: 1.04, lo: 0.9, glints: 3 })));
  def('basalte_poli', { top: polished(STONE.basalte, { flat: 0.6, hi: 1.24, lo: 0.66 }), side: basaltSide });
  def('pilier_quartz', { top: pillarTop(STONE.quartz), side: pillarSide(STONE.quartz) });
  def('pilier_opaline', { top: pillarTop(STONE.opaline), side: pillarSide(STONE.opaline) });

  // Briques et pierres taillées.
  def('briques_pierre', ALL(bricks(STONE.pierre, { courses: COURSES.stone, mortar: stoneMortar })));
  def('briques_pierre_fissurees', ALL((c, r) => { bricks(STONE.pierre, { courses: COURSES.stone, mortar: stoneMortar, chips: 0.8 })(c, r); cracks(c, r, 3); }));
  def('briques_pierre_moussues', ALL((c, r) => {
    bricks(STONE.pierre, { courses: COURSES.stone, mortar: stoneMortar })(c, r);
    mossOver(c, r, (x, y) => (y & 7) === 7 || (y & 7) === 0 || (y < 8 ? x === 15 : x === 7), 0.36);
  }));
  def('briques_ardoisombre', ALL(bricks(STONE.ardoisombre, { courses: COURSES.small, mortar: [hex('#0e0e12'), hex('#18181c'), hex('#222228')], hi: 1.2, lo: 0.8 })));
  def('briques_ardoisombre_fissurees', ALL((c, r) => { bricks(STONE.ardoisombre, { courses: COURSES.small, mortar: [hex('#0e0e12'), hex('#18181c'), hex('#222228')], hi: 1.2, lo: 0.8, chips: 0.7 })(c, r); cracks(c, r, 3, 0.5); }));
  def('carreaux_ardoisombre', ALL(bricks(STONE.ardoisombre, { courses: COURSES.tiles, mortar: [hex('#0c0c10'), hex('#16161a'), hex('#202024')], hi: 1.26, lo: 0.78, spread: 0.24, chips: 0.15 })));
  def('carreaux_ardoisombre_fissures', ALL((c, r) => { bricks(STONE.ardoisombre, { courses: COURSES.tiles, mortar: [hex('#0c0c10'), hex('#16161a'), hex('#202024')], hi: 1.26, lo: 0.78, spread: 0.24, chips: 0.5 })(c, r); cracks(c, r, 2, 0.5); }));
  def('briques_pierre_noire', ALL(bricks(STONE.pierre_noire, { courses: COURSES.small, mortar: [hex('#0a080a'), hex('#120f11'), hex('#1a1619')], hi: 1.3, lo: 0.78 })));
  def('briques_pierre_noire_fissurees', ALL((c, r) => { bricks(STONE.pierre_noire, { courses: COURSES.small, mortar: [hex('#0a080a'), hex('#120f11'), hex('#1a1619')], hi: 1.3, lo: 0.78, chips: 0.8 })(c, r); cracks(c, r, 3, 0.45); }));
  def('briques_tuf', ALL(bricks(STONE.tuf, { courses: COURSES.tall, mortar: [hex('#2c2d29'), hex('#383934'), hex('#44453f')] })));
  def('briques_quartz', ALL(bricks(STONE.quartz, { courses: COURSES.stone, mortar: lightMortar, hi: 1.05, lo: 0.9, spread: 0.06, chips: 0.1 })));
  def('briques_recifite', ALL(bricks(STONE.recifite, { courses: COURSES.long, mortar: [hex('#1c3c38'), hex('#26504a'), hex('#2e5e58')] })));
  def('briques_opaline', ALL(bricks(STONE.opaline, { courses: COURSES.square, mortar: [hex('#8e7ea8'), hex('#a090bc'), hex('#b0a2ca')], hi: 1.06, lo: 0.88, spread: 0.08, chips: 0.1 })));
  def('trottoir', { top: pavement(true), side: pavement(false) });
  def('soufre_taille', ALL(bricks(STONE.soufre, { flat: 0.5, courses: COURSES.ashlar, mortar: [hex('#5a4c10'), hex('#6e5e16'), hex('#80701e')], spread: 0.1 })));
  def('cinabre_taille', ALL(bricks(STONE.cinabre, { flat: 0.45, courses: COURSES.ashlar, mortar: [hex('#2a0806'), hex('#3a0e0a'), hex('#4a1410')], spread: 0.1 })));
  const ardMortar = [hex('#0e0406'), hex('#160709'), hex('#1e0b0e')];
  def('briques_ardentes', ALL(bricks(STONE.ardente, { courses: COURSES.small, mortar: ardMortar, hi: 1.28, lo: 0.78 })));
  def('briques_ardentes_rouges', ALL(bricks(STONE.ardente_rouge, { courses: COURSES.small, mortar: [hex('#1a0404'), hex('#240606'), hex('#2e0a0a')], hi: 1.24, lo: 0.78 })));
  def('briques_ardentes_fissurees', ALL((c, r) => { bricks(STONE.ardente, { courses: COURSES.small, mortar: ardMortar, hi: 1.28, lo: 0.78, chips: 0.8 })(c, r); cracks(c, r, 3, 0.5); }));
  def('briques', ALL(bricks(clayBrickSurf, { courses: COURSES.small, mortar: [hex('#8a847a'), hex('#a49e94'), hex('#b8b2a6')], spread: 0.2,
    tints: [null, null, null, null, hex('#5a2a22'), hex('#b06a48')] })));
  def('briques_terre_crue', ALL((c, r) => {
    bricks(mudSurf, { courses: COURSES.small, mortar: [hex('#4e3e2e'), hex('#5e4c3a'), hex('#6c5944')], chips: 0.9, spread: 0.12 })(c, r);
    cracks(c, r, 1, 0.6);
  }));
  def('briques_resine', ALL(bricks(STONE.resine, { courses: COURSES.small, mortar: [hex('#2a1206'), hex('#3a1a0a'), hex('#4a240e')], hi: 1.22, lo: 0.8 })));
  def('tuiles', ALL(roofTiles({ seed: 3, tones: [hex('#4e1e12'), hex('#7a3220'), hex('#a24a32'), hex('#bc6446'), hex('#d8906e')], lichen: true })));
  def('tuiles_ardoise', ALL(roofTiles({ seed: 4, flat: true, tones: [hex('#1e242c'), hex('#2e3842'), hex('#435060'), hex('#5a6878'), hex('#7c8a98')] })));
  def('tuiles_jade', ALL(roofTiles({ seed: 5, glaze: true, tones: [hex('#123e2e'), hex('#22604a'), hex('#3a8c6c'), hex('#5cb28e'), hex('#9ae0c0')] })));

  // Pierres sculptées.
  def('pierre_sculptee', ALL(sculpted(STONE.pierre, MOTIF.rings)));
  def('pierre_noire_sculptee', ALL(sculpted(STONE.pierre_noire, MOTIF.mask, { fill: hex('#b8913a') })));
  def('ardoisombre_sculptee', ALL(sculpted(STONE.ardoisombre, MOTIF.cross)));
  def('tuf_sculpte', ALL(sculpted(STONE.tuf, MOTIF.spiral)));
  def('briques_tuf_sculptees', ALL(sculpted(STONE.tuf, MOTIF.grid)));
  def('gres_sculpte', ALL(sculpted(STONE.gres_dessus, MOTIF.sun)));
  def('gres_rouge_sculpte', ALL(sculpted(STONE.gres_rouge_dessus, MOTIF.eye)));
  def('quartz_sculpte', ALL(sculpted(STONE.quartz, MOTIF.spiral, { flat: 0.5, fill: hex('#cfc6b8') })));
  def('briques_ardentes_sculptees', ALL(sculpted(STONE.ardente, MOTIF.mask, { fill: hex('#d2501c') })));
  def('briques_resine_sculptees', ALL(sculpted(STONE.resine, MOTIF.diamond)));
  def('soufre_sculpte', ALL(sculpted(STONE.soufre, MOTIF.chevron, { flat: 0.4 })));
  def('cinabre_sculpte', ALL(sculpted(STONE.cinabre, MOTIF.diamond, { flat: 0.35 })));

  // Pavés.
  def('pierre_taillee', ALL(cobble(STONE.pierre)));
  def('ardoisombre_taillee', ALL(cobble(STONE.ardoisombre, { n: 12, gap: [hex('#0a0a0c'), hex('#141418'), hex('#1c1c20')] })));
  def('pierre_moussue_taillee', ALL((c, r) => {
    cobble(STONE.pierre)(c, r);
    const dark = (x, y) => { const p = c.get(x, y); return p[0] + p[1] + p[2] < 0.5; };
    mossOver(c, r, dark, 0.4);
  }));

  // Grès.
  const gresSide = (surf) => (c, r) => {
    surf(c, r);
    for (let x = 0; x < 16; x++) { c.shade(x, 0, 1.12); c.shade(x, 1, 1.06); c.shade(x, 2, 0.9); c.shade(x, 15, 0.86); }
  };
  const gresCut = (surf) => (c, r) => {
    const s = paint(surf, r), m = avg(s);
    c.each((x, y) => mix(m, s.get(x, y), 0.55));
    for (let x = 0; x < 16; x++) {
      c.shade(x, 0, 1.16); c.shade(x, 2, 0.74); c.shade(x, 3, 0.92);
      c.shade(x, 12, 1.1); c.shade(x, 13, 0.96); c.shade(x, 15, 0.7);
    }
  };
  def('gres', { top: STONE.gres_dessus, side: gresSide(STONE.gres), bottom: (c, r) => { STONE.gres_dessus(c, r); c.each((x, y, p) => mul(p, 0.92)); } });
  def('gres_rouge', { top: STONE.gres_rouge_dessus, side: gresSide(STONE.gres_rouge), bottom: (c, r) => { STONE.gres_rouge_dessus(c, r); c.each((x, y, p) => mul(p, 0.92)); } });
  def('gres_taille', { top: polished(STONE.gres_dessus, { flat: 0.5 }), side: gresCut(STONE.gres) });
  def('gres_rouge_taille', { top: polished(STONE.gres_rouge_dessus, { flat: 0.5 }), side: gresCut(STONE.gres_rouge) });

  // Divers.
  def('asphalte', ALL(asphalt()));
  def('marquage_route', { top: asphalt({ paint: 'top' }), side: asphalt({ paint: 'edge' }), bottom: asphalt() });
  def('crepi', ALL(stucco(hex('#e6d6b4'))));
  def('ardoisombre_renforcee', { top: reinforced(true), side: reinforced(false) });
  def('terre_cuite', { top: terracotta(colorOf('terre_cuite', 'top'), false), side: terracotta(colorOf('terre_cuite')) });

  // Seize couleurs : béton, béton en poudre, terre cuite, verre et vitres.
  for (const d of BLOCK_DEFS) {
    if (defs[d.key] || d !== BLOCK_DEFS[BLOCK_BY_KEY[d.key]]) continue;
    if (/^beton_poudre_/.test(d.key)) def(d.key, ALL(powder(d.side)));
    else if (/^beton_/.test(d.key) && d.pattern === 'polished') def(d.key, ALL(concrete(d.side)));
    else if (/^terre_cuite_/.test(d.key) && d.pattern === 'polished' && !d.key.includes('emaillee')) def(d.key, { top: terracotta(d.top, false), side: terracotta(d.side) });
    else if (/^verre/.test(d.key) && d.pattern === 'glass' && d.fullCube) {
      def(d.key, { top: glass(d.top, { inner: d.key === 'verre_teinte' }), side: glass(d.side, { inner: d.key === 'verre_teinte' }), front: glassEdge(d.side), norm: false });
    }
  }
  // Vitres : même verre que le bloc de la même couleur (chant plein).
  for (const d of BLOCK_DEFS) {
    if (d.model !== 'pane' || d.pattern !== 'glass' || alias[d.key]) continue;
    let g = null, best = 1e9;
    for (const k of Object.keys(defs)) {
      if (!k.startsWith('verre')) continue;
      const c = BLOCK_DEFS[BLOCK_BY_KEY[k]].side, e = Math.abs(c[0] - d.side[0]) + Math.abs(c[1] - d.side[1]) + Math.abs(c[2] - d.side[2]);
      if (e < best) { best = e; g = k; }
    }
    if (g && best < 0.08) alias[d.key] = g;
  }

  // Cuivre : quatre stades de patine, ciré ou non.
  const stageKey = (base, st) => (base === 'bloc_cuivre' ? (st ? `cuivre${STAGES[st]}` : 'bloc_cuivre') : `${base}${STAGES[st]}`);
  for (let st = 0; st < 4; st++) for (const waxed of [false, true]) {
    const sfx = waxed ? '_cire' : '';
    const blockKey = st ? `cuivre${STAGES[st]}${sfx}` : `bloc_cuivre${sfx}`;
    def(blockKey, ALL(copperBlock(st, waxed)));
    def(stageKey('cuivre_taille', st) + sfx, ALL(copperCut(st, waxed)));
    def(stageKey('cuivre_sculpte', st) + sfx, ALL(copperChiseled(st, waxed)));
    def(stageKey('grille_cuivre', st) + sfx, { ...ALL(copperGrate(st, waxed)), norm: 'side' });
    def(stageKey('porte_cuivre', st) + sfx, { top: copperDoor(st, waxed, 'upper'), bottom: copperDoor(st, waxed, 'lower'), side: copperDoor(st, waxed, 'edge'), door: true, norm: 'side' });
    def(stageKey('trappe_cuivre', st) + sfx, { top: copperDoor(st, waxed, 'trap'), side: copperDoor(st, waxed, 'edge'), door: true, norm: 'side' });
  }

  // Noms qui ne suivent pas « escaliers_/dalle_/muret_ + bloc ».
  Object.assign(alias, {
    escaliers_quartz: 'bloc_quartz', dalle_quartz: 'bloc_quartz',
    briques_pierre_infestees: 'briques_pierre', pierre_sculptee_infestee: 'pierre_sculptee', pierre_taillee_infestee: 'pierre_taillee',
    briques_pierre_fissurees_infestees: 'briques_pierre_fissurees', briques_pierre_moussues_infestees: 'briques_pierre_moussues',
    barriere_briques_ardentes: 'briques_ardentes',
  });
  return { defs, alias };
}
