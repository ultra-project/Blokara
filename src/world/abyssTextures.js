// Textures peintes de la dimension Άβυσσος (les Abysses).
//
// Même principe que blockTextures.js (qui appelle `abyssTextures`) : chaque matière est peinte comme la vraie,
// au pixel près, sans anticrénelage. Sable de silice gris semé de débris de coquilles et de foraminifères,
// vase noire percée de terriers, basalte en coussins (croûte vitreuse fendue en étoile), cheminées de sulfures
// (croûtes noires, rouille, soufre jaune, tapis de bactéries blancs), bronze antique rongé de vert-de-gris,
// pierre de taille couverte d'un film d'algues et de balanes, tesselles de mosaïque, polypes de corail qui
// luisent, côtes d'un bénitier géant, prismes hexagonaux des cristaux des profondeurs.
// Un peintre reçoit (c, rnd) : la tuile 16×16 (c.set, c.get, c.shade, c.each, c.setA) et un tirage.
export function abyssTextures(T) {
  const { hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest } = T;
  const WHITE = [1, 1, 1];
  const BLACK = [0, 0, 0];
  const ri = (rnd, n) => Math.floor(rnd() * n);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const defs = {};

  // --- Outils -------------------------------------------------------------------------------------

  /** Roche : fond granuleux, fractures fines, minéraux clairs. */
  const rock = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), g = tileNoise(sd + 3, 1), w = fbm(sd + 7);
    c.each((x, y) => tone(0.45 + (n(x, y) - 0.5) * 0.7 + (g(x, y) - 0.5) * 0.25));
    // Fractures : lignes brisées sombres, bord clair au-dessus.
    for (let k = 0; k < (o.cracks ?? 2); k++) {
      let x = ri(rnd, 16), y = ri(rnd, 16);
      const len = 4 + ri(rnd, 7);
      for (let i = 0; i < len; i++) {
        c.set(x, y, tone(0.04));
        c.set(x, y - 1, mix(c.get(x, y - 1), tone(0.9), 0.35));
        x += rnd() < 0.6 ? 1 : 0; y += rnd() < 0.5 ? 1 : rnd() < 0.3 ? -1 : 0;
      }
    }
    for (let k = 0; k < (o.grains ?? 6); k++) c.set(ri(rnd, 16), ri(rnd, 16), o.grain ?? tone(0.95));
    if (o.crust) { // croûte de manganèse : plaques noires veloutées
      c.each((x, y, p) => (w(x, y) > 0.62 ? mix(p, o.crust, 0.75) : p));
    }
  };

  /** Pierre de taille immergée : film d'algues dans les creux, balanes (anneaux blancs), petites anémones. */
  const fouling = (c, rnd, amount = 1) => {
    const sd = 401 + ri(rnd, 997);
    const n = fbm(sd);
    const algae = ramp([hex('#2c4a2a'), hex('#466a36'), hex('#6a8c46')]);
    c.each((x, y, p) => {
      const a = n(x, y);
      if (a > 0.66 - 0.06 * amount) return mix(p, algae(a), 0.55);
      if (a > 0.6 - 0.06 * amount) return mix(p, algae(0.3), 0.25);
      return p;
    });
    for (let k = 0; k < Math.round(3 * amount); k++) { // balanes
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.set(x, y, hex('#3a3a34'));
      for (const [dx, dy, s] of [[-1, 0, 1.0], [1, 0, 0.8], [0, -1, 1.1], [0, 1, 0.7]]) c.set(x + dx, y + dy, mul(hex('#e8e2d0'), s));
    }
    if (rnd() < 0.5 * amount) { // anémone : cœur rose, tentacules
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.set(x, y, hex('#f490b0')); c.set(x + 1, y, hex('#c86a8a'));
    }
  };

  /** Bronze antique : plaques, rivets, efflorescences de vert-de-gris, arêtes usées qui brillent. */
  const bronze = (o = {}) => (c, rnd) => {
    const sd = (o.seed ?? 211) + ri(rnd, 997);
    const n = fbm(sd), v = fbm(sd + 5), g = tileNoise(sd + 2, 1);
    const metal = ramp([hex('#3a2a1a'), hex('#6a4a2a'), hex('#9a6a3a'), hex('#c89058')]);
    const verd = ramp([hex('#2a5a4a'), hex('#4a8a72'), hex('#6ab49a'), hex('#9ad8c0')]);
    c.each((x, y) => {
      const m = metal(0.4 + (n(x, y) - 0.5) * 0.6 + (g(x, y) - 0.5) * 0.15);
      const p = v(x, y);
      if (p > 0.56) return verd(0.3 + (p - 0.56) * 2.2 + (g(x, y) - 0.5) * 0.3);
      if (p > 0.5) return mix(m, verd(0.2), 0.5);
      return m;
    });
    if (o.plates !== false) {
      // Joints de plaques et rivets.
      for (let i = 0; i < 16; i++) { c.set(i, 7, mul(c.get(i, 7), 0.55)); c.set(i, 8, mul(c.get(i, 8), 1.15)); c.set(i, 15, mul(c.get(i, 15), 0.6)); c.set(0, i, mul(c.get(0, i), 1.12)); }
      for (const [x, y] of [[2, 2], [13, 2], [2, 11], [13, 11], [7, 4], [7, 12]]) {
        c.set(x, y, hex('#d8a868')); c.set(x + 1, y, hex('#7a5430')); c.set(x, y + 1, hex('#5a3a20')); c.set(x + 1, y + 1, hex('#3a2a18'));
      }
    }
    for (let k = 0; k < 3; k++) { // coulures sombres
      const x = ri(rnd, 16);
      for (let y = ri(rnd, 8), l = 3 + ri(rnd, 6); l > 0; l--, y++) c.set(x, y, mul(c.get(x, y), 0.72));
    }
  };

  /** Polypes de corail lumineux : coraux en relief, centres qui luisent, sillons sombres. */
  const polyps = (col, seed) => (c, rnd) => {
    const sd = seed + ri(rnd, 997);
    const pts = seeds(rnd, 11, 3.2);
    const tone = ramp([mul(col, 0.22), mul(col, 0.5), mul(col, 0.8), col, mix(col, WHITE, 0.55), mix(col, WHITE, 0.9)]);
    const n = tileNoise(sd, 2);
    c.each((x, y) => {
      const q = nearest(pts, x + 0.5, y + 0.5);
      const edge = q.d2 - q.d1;
      if (edge < 0.7) return tone(0.08 + n(x, y) * 0.1);                 // sillon
      const lift = clamp01(1 - q.d1 / 2.6);
      return tone(0.3 + lift * 0.45 - (q.dy > 0 ? 0.08 : 0) + (n(x, y) - 0.5) * 0.12);
    });
    for (const p of pts) { // bouche du polype et tentacules en étoile
      const x = Math.floor(p.x), y = Math.floor(p.y);
      c.set(x, y, tone(1));
      if (p.r > 0.4) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.set(x + dx, y + dy, tone(0.82));
    }
  };

  /** Prismes hexagonaux de cristal : faces qui s'éclairent du haut à gauche, cœur blanc, pointe brillante. */
  const crystal = (c, x0, y0, len, w, tones, ang = -Math.PI / 2) => {
    const tone = ramp(tones);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < len; i++) {
      for (let s = -w; s <= w; s++) {
        const x = Math.round(x0 + ca * i - sa * s), y = Math.round(y0 + sa * i + ca * s);
        const face = s < 0 ? 0.85 : s === 0 ? 1 : 0.5;
        c.set(x, y, tone(face * (0.55 + 0.45 * (i / len))));
      }
    }
    c.set(Math.round(x0 + ca * (len - 1)), Math.round(y0 + sa * (len - 1)), WHITE);
  };
  const CRYSTAL = [hex('#0a3a52'), hex('#1a7aa8'), hex('#3ec8f0'), hex('#a8f4ff'), hex('#f0feff')];

  // --- Fonds et roches ----------------------------------------------------------------------------

  defs.sable_abyssal = {
    top: (c, rnd) => {
      // Sable de silice gris, rides de courant, foraminifères (points clairs) et éclats de coquilles.
      const sd = 11 + ri(rnd, 997);
      const tone = ramp([hex('#5e5c52'), hex('#7c7a6c'), hex('#9a9886'), hex('#b8b6a2'), hex('#d4d2be')]);
      const n = fbm(sd), g = tileNoise(sd + 1, 1);
      c.each((x, y) => {
        const ripple = Math.sin((x * 0.55 + y * 0.9 + n(x, y) * 5) * 1.1);
        return tone(0.45 + ripple * 0.1 + (g(x, y) - 0.5) * 0.35);
      });
      for (let k = 0; k < 7; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(1));
      for (let k = 0; k < 3; k++) { // éclat de coquille rosée
        const x = ri(rnd, 16), y = ri(rnd, 16);
        c.set(x, y, hex('#e8d0c4')); c.set(x + 1, y, hex('#c8a898'));
      }
      if (rnd() < 0.5) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, hex('#2a2824')); c.set(x + 1, y + 1, hex('#3a3830')); } // trou de ver
    },
    side: (c, rnd) => {
      const sd = 13 + ri(rnd, 997);
      const tone = ramp([hex('#5a584e'), hex('#76746a'), hex('#949280'), hex('#b2b09c')]);
      const g = tileNoise(sd, 1), n = fbm(sd + 2);
      c.each((x, y) => tone(0.45 + (g(x, y) - 0.5) * 0.4 + (n(x, y) - 0.5) * 0.3 + Math.sin(y * 1.6 + n(x, y) * 3) * 0.06));
      for (let k = 0; k < 6; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(1));
    },
  };

  defs.vase_noire = {
    top: (c, rnd) => {
      // Vase noire : surface lisse et grasse, reflets bleutés, terriers (trous à bourrelet), neige marine.
      const sd = 21 + ri(rnd, 997);
      const tone = ramp([hex('#07090b'), hex('#111418'), hex('#1c2126'), hex('#2a3238')]);
      const n = fbm(sd), g = tileNoise(sd + 1, 1);
      c.each((x, y) => tone(0.4 + (n(x, y) - 0.5) * 0.6 + (g(x, y) - 0.5) * 0.12));
      for (let k = 0; k < 2; k++) {
        const x = ri(rnd, 16), y = ri(rnd, 16);
        c.set(x, y, hex('#020304')); c.set(x + 1, y, hex('#020304'));
        c.set(x, y - 1, tone(0.9)); c.set(x + 1, y - 1, tone(0.8)); c.set(x - 1, y, tone(0.7)); c.set(x + 2, y, tone(0.6));
      }
      for (let k = 0; k < 4; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#8a9aa4'));
      for (let k = 0; k < 3; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, mix(tone(1), hex('#4a6a7a'), 0.5)); }
    },
    side: (c, rnd) => {
      const sd = 23 + ri(rnd, 997);
      const tone = ramp([hex('#06080a'), hex('#101317'), hex('#1a1f24'), hex('#262d33')]);
      const n = fbm(sd), g = tileNoise(sd + 1, 1);
      c.each((x, y) => tone(0.42 + (n(x, y) - 0.5) * 0.5 + (g(x, y) - 0.5) * 0.15 + (y % 5 === 0 ? -0.08 : 0)));
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#6a7a84'));
    },
  };

  defs.roche_abyssale = {
    top: rock({ seed: 31, tones: [hex('#141c24'), hex('#24303c'), hex('#36444f'), hex('#4c5a66'), hex('#6a7884')], cracks: 2, grains: 5, grain: hex('#8aa0ac'), crust: hex('#0c0f12') }),
  };
  defs.roche_abyssale.side = defs.roche_abyssale.top;

  defs.basalte_coussin = {
    top: (c, rnd) => {
      // Laves en coussins : bulles arrondies, croûte vitreuse noire en bord, fentes en étoile, reflet en haut à gauche.
      const pts = seeds(rnd, 5, 5);
      const tone = ramp([hex('#0c0c0e'), hex('#1c1c20'), hex('#303036'), hex('#46464e'), hex('#62626a')]);
      const g = tileNoise(41 + ri(rnd, 997), 1);
      c.each((x, y) => {
        const q = nearest(pts, x + 0.5, y + 0.5);
        const edge = q.d2 - q.d1;
        if (edge < 1.0) return tone(0.05);
        const dome = clamp01(1 - q.d1 / 5.5);
        const light = (-q.dx - q.dy) * 0.05;
        return tone(0.25 + dome * 0.45 + light + (g(x, y) - 0.5) * 0.15);
      });
      for (const p of pts) { // fentes radiales de la croûte
        for (let a = 0; a < 3; a++) {
          const ang = p.r * 6 + a * 2.1;
          for (let i = 1; i < 3; i++) c.set(Math.round(p.x + Math.cos(ang) * i), Math.round(p.y + Math.sin(ang) * i), tone(0.08));
        }
        c.set(Math.floor(p.x) - 1, Math.floor(p.y) - 1, tone(0.95));
      }
    },
  };
  defs.basalte_coussin.side = defs.basalte_coussin.top;

  defs.event_bulles = {
    top: (c, rnd) => {
      rock({ seed: 51, tones: [hex('#24303a'), hex('#38464f'), hex('#4e5c66'), hex('#68767e')], cracks: 1 })(c, rnd);
      // Trois bouches d'où sortent les bulles : trou sombre, liseré de dépôt blanc.
      for (const [x0, y0, r] of [[5, 5, 2.2], [11, 9, 1.6], [5, 12, 1.2]]) {
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
          const d = Math.hypot(x, y);
          if (d < r) c.set(x0 + x, y0 + y, mix(hex('#060a0e'), hex('#1a2a36'), d / r));
          else if (d < r + 1) c.set(x0 + x, y0 + y, mix(hex('#c8d4d8'), hex('#8a9aa0'), (y + 3) / 6));
        }
        c.set(x0 - 1, y0 - 1, hex('#bfefff')); // une bulle qui sort
      }
    },
    side: rock({ seed: 53, tones: [hex('#1e2830'), hex('#323e48'), hex('#46525c'), hex('#5e6a74')], cracks: 3, grains: 8, grain: hex('#c8d4d8') }),
  };

  defs.event_hydrothermal = {
    top: (c, rnd) => {
      // Orifice du fumeur noir : gorge incandescente, anneau de sulfures noirs, soufre jaune.
      const sd = 61 + ri(rnd, 997), n = fbm(sd);
      const crust = ramp([hex('#0a0806'), hex('#1e1612'), hex('#3a2a20'), hex('#5a3e2a')]);
      c.each((x, y) => {
        const d = Math.hypot(x - 7.5, y - 7.5) + (n(x, y) - 0.5) * 2;
        if (d < 2.4) return mix(hex('#fff0a0'), hex('#ff8a1a'), d / 2.4);
        if (d < 3.6) return mix(hex('#ff6a10'), hex('#5a1404'), (d - 2.4) / 1.2);
        return crust(0.2 + n(x, y) * 0.6);
      });
      for (let k = 0; k < 5; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); if (Math.hypot(x - 7.5, y - 7.5) > 4.5) c.set(x, y, hex('#e8d040')); }
      for (let k = 0; k < 3; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); if (Math.hypot(x - 7.5, y - 7.5) > 5) c.set(x, y, hex('#e8ece4')); }
    },
    side: (c, rnd) => {
      // Croûtes de sulfures en strates : noir, brun, rouille ; soufre jaune, tapis blancs de bactéries.
      const sd = 63 + ri(rnd, 997), n = fbm(sd), g = tileNoise(sd + 3, 1);
      const crust = ramp([hex('#080604'), hex('#1a120c'), hex('#3a2416'), hex('#6a3a1e'), hex('#9a5a2a')]);
      c.each((x, y) => {
        const band = Math.sin((y + n(x, y) * 6) * 1.3) * 0.5 + 0.5;
        return crust(0.12 + band * 0.45 + (g(x, y) - 0.5) * 0.25);
      });
      for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, hex('#d8b830')); c.set(x + 1, y, hex('#a88a20')); }
      for (let k = 0; k < 2; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); for (let i = 0; i < 3; i++) c.set(x + i, y, hex('#e0e4dc')); c.set(x + 1, y + 1, hex('#b8bcb4')); }
      for (let k = 0; k < 2; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, hex('#ff7a1a')); } // braise dans une fissure
    },
  };

  // --- Minerais, métal, cristal -------------------------------------------------------------------

  const ABYSS_ROCK = [hex('#141c24'), hex('#24303c'), hex('#36444f'), hex('#4c5a66'), hex('#6a7884')];
  defs.minerai_metal_englouti = {
    top: (c, rnd) => {
      rock({ seed: 71, tones: ABYSS_ROCK, cracks: 1, grains: 3 })(c, rnd);
      // Pépites de bronze antique prises dans la roche, rongées de vert-de-gris, un éclat de cuivre vif.
      const verd = ramp([hex('#2a5a4a'), hex('#4a8a72'), hex('#7ac0a4')]);
      const brz = ramp([hex('#4a3018'), hex('#7a5430'), hex('#b07a40'), hex('#e0a868')]);
      for (let k = 0; k < 4; k++) {
        const x0 = 2 + ri(rnd, 12), y0 = 2 + ri(rnd, 12), r = 1.2 + rnd() * 1.4;
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
          const d = Math.hypot(x, y * 1.2);
          if (d > r) continue;
          const edge = d > r - 0.8;
          c.set(x0 + x, y0 + y, edge ? verd(0.3 + rnd() * 0.6) : brz(0.3 + (-x - y) * 0.12 + rnd() * 0.2));
        }
        c.set(x0 - 1, y0 - 1, hex('#f8c890'));
      }
    },
  };
  defs.minerai_metal_englouti.side = defs.minerai_metal_englouti.top;

  defs.amas_cristal_profondeurs = {
    top: (c, rnd) => {
      rock({ seed: 81, tones: [hex('#0c1218'), hex('#18222c'), hex('#26323e'), hex('#3a4854')], cracks: 1, grains: 2 })(c, rnd);
      // Faisceau de prismes qui rayonnent d'une base commune ; halo bleu sur la roche autour.
      c.each((x, y, p) => mix(p, hex('#1a6a8a'), clamp01(0.5 - Math.hypot(x - 8, y - 12) / 14)));
      const base = [8, 13];
      for (const [ang, len, w] of [[-1.57, 11, 1], [-2.2, 8, 1], [-0.95, 9, 1], [-2.7, 5, 0], [-0.4, 6, 0], [-1.85, 6, 0]]) {
        crystal(c, base[0] + Math.cos(ang) * 1.2, base[1] + Math.sin(ang) * 1.2, len, w, CRYSTAL, ang);
      }
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 6), hex('#c8f8ff')); // éclats qui scintillent
    },
  };
  defs.amas_cristal_profondeurs.side = defs.amas_cristal_profondeurs.top;

  defs.bloc_cristal_profondeurs = {
    top: (c, rnd) => {
      // Cristal taillé : grandes facettes (chacune son éclat), arêtes claires, fractures internes, reflets.
      const pts = seeds(rnd, 7, 4);
      const tone = ramp(CRYSTAL);
      const g = tileNoise(91 + ri(rnd, 997), 2);
      c.each((x, y) => {
        const q = nearest(pts, x + 0.5, y + 0.5);
        if (q.d2 - q.d1 < 0.55) return tone(0.92);
        return tone(0.3 + q.s.r * 0.45 + (q.dx + q.dy < 0 ? 0.08 : -0.06) + (g(x, y) - 0.5) * 0.1);
      });
      for (let k = 0; k < 2; k++) { // fracture interne
        let x = 2 + ri(rnd, 12), y = 2 + ri(rnd, 12);
        for (let i = 0; i < 4; i++) { c.set(x, y, mix(c.get(x, y), WHITE, 0.5)); x += 1; y += rnd() < 0.5 ? 1 : 0; }
      }
      c.set(3, 3, WHITE); c.set(4, 3, mix(WHITE, tone(0.8), 0.5)); c.set(3, 4, mix(WHITE, tone(0.8), 0.5));
    },
  };
  defs.bloc_cristal_profondeurs.side = defs.bloc_cristal_profondeurs.top;

  defs.bloc_metal_englouti = { top: bronze({ seed: 101 }), side: bronze({ seed: 103 }) };

  defs.lanterne_profondeurs = {
    top: (c, rnd) => {
      // Grille de bronze sur le cœur de cristal qui luit.
      bronze({ seed: 111, plates: false })(c, rnd);
      for (let y = 3; y <= 12; y++) for (let x = 3; x <= 12; x++) {
        const bar = x === 7 || x === 8 || y === 7 || y === 8 || x === 3 || x === 12 || y === 3 || y === 12;
        if (!bar) c.set(x, y, mix(hex('#e8feff'), hex('#4ad8f8'), Math.hypot(x - 7.5, y - 7.5) / 6));
      }
    },
    side: (c, rnd) => {
      // Montants de bronze, quatre vitres épaisses, le cristal suspendu derrière.
      bronze({ seed: 113, plates: false })(c, rnd);
      for (let y = 2; y <= 13; y++) for (let x = 2; x <= 13; x++) {
        if (x === 7 || x === 8 || y === 7 || y === 8) continue;
        const d = Math.hypot(x - 7.5, y - 7.5);
        let col = mix(hex('#d8fcff'), hex('#2aa8d0'), clamp01(d / 7));
        if ((x === 3 || x === 9) && y < 7) col = mix(col, WHITE, 0.5); // reflet sur la vitre
        c.set(x, y, col);
      }
      for (let x = 0; x < 16; x++) { c.set(x, 0, hex('#c89058')); c.set(x, 15, hex('#3a2a18')); }
    },
  };

  defs.lanterne_profondeurs.bottom = bronze({ seed: 115 });

  defs.phare_abyssal = {
    top: (c, rnd) => {
      // Lentille de Fresnel vue de dessus : anneaux concentriques, foyer blanc.
      bronze({ seed: 121, plates: false })(c, rnd);
      for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d > 6.6) continue;
        const ringK = Math.floor(d) % 2;
        c.set(x, y, d < 1.6 ? WHITE : mix(hex('#bff8ff'), hex('#3ab8e0'), d / 7) .map((v) => v * (ringK ? 0.85 : 1.05)));
      }
    },
    side: (c, rnd) => {
      // Fût de bronze à vert-de-gris, trois hublots de cristal en colonne, bandeau de rivets.
      bronze({ seed: 123, plates: false })(c, rnd);
      for (const y0 of [2, 7, 12]) for (let y = y0; y < y0 + 3; y++) for (let x = 5; x <= 10; x++) {
        const edge = x === 5 || x === 10 || y === y0 || y === y0 + 2;
        c.set(x, y, edge ? hex('#2a1e10') : mix(hex('#f0feff'), hex('#58dcf8'), Math.abs(x - 7.5) / 3));
      }
      for (let x = 0; x < 16; x += 3) c.set(x, 0, hex('#e0b070'));
    },
  };

  defs.phare_abyssal.bottom = bronze({ seed: 125 });

  // --- Cité engloutie -----------------------------------------------------------------------------

  const LIME = [hex('#4a4c44'), hex('#6c6e62'), hex('#8a8c7e'), hex('#a8aa9a'), hex('#c4c6b4')];
  defs.pierre_engloutie = {
    top: (c, rnd) => {
      // Grandes pierres de taille : deux assises, joints creusés, arêtes émoussées ; film d'algues, balanes.
      const sd = 131 + ri(rnd, 997), n = fbm(sd), g = tileNoise(sd + 1, 1);
      const tone = ramp(LIME);
      c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.45 + (g(x, y) - 0.5) * 0.2));
      const joint = (x, y) => c.set(x, y, tone(0.08));
      for (let x = 0; x < 16; x++) { joint(x, 7); joint(x, 15); c.shade(x, 8, 1.12); c.shade(x, 0, 1.1); }
      for (let y = 0; y < 7; y++) { joint(10, y); c.shade(11, y, 1.1); }
      for (let y = 8; y < 15; y++) { joint(4, y); c.shade(5, y, 1.1); }
      // Coins érodés.
      for (const [x, y] of [[9, 6], [0, 6], [3, 14], [15, 14]]) c.set(x, y, tone(0.2));
      fouling(c, rnd, 1);
    },
  };
  defs.pierre_engloutie.side = defs.pierre_engloutie.top;

  defs.briques_englouties = {
    top: (c, rnd) => {
      // Briques usées aux angles arrondis, joints délavés et sombres, corallines roses incrustées.
      const sd = 141 + ri(rnd, 997), g = tileNoise(sd, 1), n = fbm(sd + 1);
      const brick = ramp([hex('#3a4440'), hex('#52605a'), hex('#6c7a72'), hex('#8a968c')]);
      c.each((x, y) => {
        const row = Math.floor(y / 4), off = row % 2 ? 4 : 0;
        const bx = (x + off) % 8, by = y % 4;
        if (by === 3 || bx === 7) return mul(brick(0.1), 0.8);
        const round = (bx === 0 || bx === 6) && (by === 0 || by === 2) ? -0.15 : 0;
        return brick(0.45 + (g(x, y) - 0.5) * 0.35 + (n(x, y) - 0.5) * 0.3 + round + (by === 0 ? 0.08 : 0));
      });
      for (let k = 0; k < 3; k++) { // corallines : plaques rose violacé
        const x = ri(rnd, 16), y = ri(rnd, 16);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]]) if (rnd() < 0.8) c.set(x + dx, y + dy, mix(hex('#c86a9a'), hex('#e8a0c0'), rnd()));
      }
      fouling(c, rnd, 0.6);
    },
  };
  defs.briques_englouties.side = defs.briques_englouties.top;

  defs.colonne_engloutie = {
    top: (c, rnd) => {
      // Section de colonne : tambour cannelé vu de dessus, joint de marbre, mortaise centrale.
      const tone = ramp(LIME);
      const g = tileNoise(151 + ri(rnd, 997), 1);
      c.each((x, y) => {
        const d = Math.hypot(x - 7.5, y - 7.5), a = Math.atan2(y - 7.5, x - 7.5);
        const flute = Math.cos(a * 10) > 0.4 && d > 6 ? -0.2 : 0;
        if (d > 7.6) return tone(0.2);
        if (d < 1.2) return tone(0.1);
        return tone(0.6 + flute + (g(x, y) - 0.5) * 0.18 - (d < 5 && d > 4.4 ? 0.12 : 0));
      });
      fouling(c, rnd, 0.4);
    },
    side: (c, rnd) => {
      // Fût cannelé : cannelures verticales (creux sombre, arête claire), joint de tambour, algues au pied.
      const tone = ramp(LIME);
      const sd = 153 + ri(rnd, 997), g = tileNoise(sd, 1), n = fbm(sd + 1);
      c.each((x, y) => {
        const f = x % 4;
        const k = f === 0 ? 0.78 : f === 1 ? 0.35 : f === 2 ? 0.48 : 0.62;
        return tone(k + (g(x, y) - 0.5) * 0.15 + (n(x, y) - 0.5) * 0.2);
      });
      for (let x = 0; x < 16; x++) { c.set(x, 10, tone(0.15)); c.shade(x, 11, 1.08); }
      fouling(c, rnd, 0.7);
    },
  };

  defs.mosaique_engloutie = {
    top: (c, rnd) => {
      // Tesselles de 2 × 2 : losange d'or à cœur nacré sur fond bleu outremer, anneau turquoise, quarts de
      // losange aux coins (le motif se raccorde d'un bloc à l'autre) ; quelques tesselles tombées, sable.
      const g = tileNoise(161 + ri(rnd, 997), 1);
      const P = { w: hex('#ece6d0'), g: hex('#d8a840'), t: hex('#2e9aa4'), c: hex('#8ad8d4'), b: hex('#1c3e70'), k: hex('#14243a') };
      for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) {
        const d = Math.abs(tx - 3.5) + Math.abs(ty - 3.5);
        const dc = Math.min(tx + ty, 7 - tx + ty, tx + 7 - ty, 14 - tx - ty);
        const ch = d < 1.5 ? 'w' : d < 2.5 ? 'g' : d < 3.5 ? 't' : dc < 1.5 ? 'c' : dc < 2.5 ? 'k' : 'b';
        const missing = rnd() < 0.05;
        for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
          const px = tx * 2 + x, py = ty * 2 + y;
          const v = (g(px, py) - 0.5) * 0.18 + (x === 0 && y === 0 ? 0.1 : x === 1 && y === 1 ? -0.14 : 0);
          c.set(px, py, missing ? hex('#76745e') : mul(P[ch], 1 + v));
        }
      }
      for (let k = 0; k < 6; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#a8a690'));
      fouling(c, rnd, 0.3);
    },
    side: (c, rnd) => defs.pierre_engloutie.top(c, rnd),
  };

  // --- Coraux lumineux, bénitier, oursin ----------------------------------------------------------

  defs.bloc_corail_lumineux_cyan = { top: polyps(hex('#5ef0f0'), 171) };
  defs.bloc_corail_lumineux_magenta = { top: polyps(hex('#ff6ad8'), 173) };
  defs.bloc_corail_lumineux_or = { top: polyps(hex('#ffcf5a'), 175) };
  for (const k of ['cyan', 'magenta', 'or']) defs[`bloc_corail_lumineux_${k}`].side = defs[`bloc_corail_lumineux_${k}`].top;

  defs.benitier_geant = {
    top: (c, rnd) => {
      // Bénitier vu de dessus : valves crème à grosses côtes ondulées, manteau bleu-vert irisé tacheté, perle.
      const sd = 181 + ri(rnd, 997), n = fbm(sd);
      const shell = ramp([hex('#8a7a62'), hex('#c4b494'), hex('#e6dcc4'), hex('#fffaec')]);
      const mantle = ramp([hex('#0a3a5a'), hex('#1a7a9a'), hex('#3ac0c0'), hex('#9af0e0')]);
      c.each((x, y) => {
        const zig = Math.abs(((x * 1.0) % 4) - 2);
        const mouth = Math.abs(y - 7.5) < 2.4 + zig * 0.6;
        if (mouth) {
          const spot = Math.sin(x * 2.1 + y * 1.3) * Math.cos(x * 0.7 - y * 2.3) > 0.55;
          return spot ? mantle(0.95) : mantle(0.3 + n(x, y) * 0.6);
        }
        const rib = Math.cos(x * Math.PI / 2) * 0.5 + 0.5;
        return shell(0.35 + rib * 0.45 + (n(x, y) - 0.5) * 0.2);
      });
      for (const [x, y, k] of [[7, 7, 1], [8, 7, 0.85], [7, 8, 0.8], [8, 8, 0.6]]) c.set(x, y, mix(hex('#cfe6f4'), WHITE, k));
    },
    side: (c, rnd) => {
      // Côté : bord festonné, côtes larges qui rayonnent, stries de croissance, quelques balanes.
      const sd = 183 + ri(rnd, 997), n = fbm(sd);
      const shell = ramp([hex('#7a6a52'), hex('#b4a484'), hex('#dcd2b8'), hex('#f8f0dc')]);
      c.each((x, y) => {
        const rib = Math.cos(x * Math.PI / 2) * 0.5 + 0.5;
        const growth = y % 3 === 0 ? -0.1 : 0;
        return shell(0.3 + rib * 0.5 + growth + (n(x, y) - 0.5) * 0.15);
      });
      for (let x = 0; x < 16; x++) { const crest = 5 + Math.round(Math.abs(Math.sin(x * Math.PI / 4)) * 2); c.set(x, crest, hex('#3a6a7a')); c.set(x, crest + 1, hex('#2ab0b8')); }
      fouling(c, rnd, 0.4);
    },
  };

  defs.oursin = {
    top: (c, rnd) => {
      // Piquants violet sombre, pointes claires, test (coquille) en rosace.
      const tone = ramp([hex('#12061a'), hex('#2a1236'), hex('#4a2258'), hex('#7a4a8a'), hex('#c8a0d8')]);
      const g = tileNoise(191 + ri(rnd, 997), 1);
      c.each((x, y) => tone(0.25 + (g(x, y) - 0.5) * 0.4));
      for (let k = 0; k < 22; k++) {
        const x = ri(rnd, 16), y = ri(rnd, 16), dx = rnd() < 0.5 ? 1 : -1, dy = rnd() < 0.5 ? 1 : -1;
        c.set(x, y, tone(0.45)); c.set(x + dx, y + dy, tone(0.7)); c.set(x + 2 * dx, y + 2 * dy, tone(1));
      }
    },
  };
  defs.oursin.side = defs.oursin.top;

  // --- Portail, autel -----------------------------------------------------------------------------

  const TIDE = [hex('#08222c'), hex('#103844'), hex('#1a4e5c'), hex('#2a6a78'), hex('#4a8e98')];
  const nacre = (x, y, t) => [0.85 + 0.15 * Math.sin(t), 0.9 + 0.1 * Math.sin(t + 2.1), 0.92 + 0.08 * Math.sin(t + 4.2)];
  defs.cadre_abysses = {
    top: (c, rnd) => {
      // Pierre des marées polie, filet d'or ; au centre, spirale de conque en nacre irisée.
      const sd = 201 + ri(rnd, 997), n = fbm(sd);
      const tone = ramp(TIDE);
      c.each((x, y) => tone(0.4 + (n(x, y) - 0.5) * 0.5));
      for (let i = 0; i < 16; i++) { c.set(i, 0, hex('#e8c060')); c.set(i, 15, hex('#8a6a28')); c.set(0, i, hex('#d8b050')); c.set(15, i, hex('#7a5a20')); }
      for (let t = 0; t < 26; t += 0.12) { // spirale logarithmique
        const r = 0.6 * Math.exp(t * 0.11);
        if (r > 6.2) break;
        const x = Math.round(7.5 + Math.cos(t) * r), y = Math.round(7.5 + Math.sin(t) * r);
        c.set(x, y, nacre(x, y, t * 0.8 + x * 0.3));
      }
      c.set(7, 7, WHITE); c.set(8, 8, hex('#9af0ff'));
    },
    side: (c, rnd) => {
      // Côté : frise de vagues stylisées (or), pierre des marées veinée.
      const sd = 203 + ri(rnd, 997), n = fbm(sd);
      const tone = ramp(TIDE);
      c.each((x, y) => tone(0.42 + (n(x, y) - 0.5) * 0.5));
      for (let x = 0; x < 16; x++) {
        const wy = 4 + Math.round(Math.sin(x * Math.PI / 4) * 1.5);
        c.set(x, wy, hex('#e8c060')); c.set(x, wy + 1, hex('#8a6a28'));
        c.set(x, 0, mul(c.get(x, 0), 1.2)); c.set(x, 15, mul(c.get(x, 15), 0.6));
      }
      for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = 8 + ri(rnd, 7); c.set(x, y, nacre(x, y, rnd() * 6)); }
    },
  };

  defs.autel_abyssal = {
    top: (c, rnd) => {
      // Vasque de bronze : eau noire au centre, anneau de lumière, gravures de tentacules sur le rebord.
      bronze({ seed: 211, plates: false })(c, rnd);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 3.2) c.set(x, y, mix(hex('#020a12'), hex('#0a3044'), d / 3.2));
        else if (d < 4.2) c.set(x, y, mix(hex('#c8fcff'), hex('#3ad0f0'), d - 3.2));
        else if (d < 5) c.set(x, y, hex('#2a1e10'));
      }
      for (let a = 0; a < 8; a++) { // ventouses gravées
        const ang = a * Math.PI / 4;
        c.set(Math.round(7.5 + Math.cos(ang) * 6.2), Math.round(7.5 + Math.sin(ang) * 6.2), hex('#9ad8c0'));
      }
    },
    side: (c, rnd) => {
      bronze({ seed: 213 })(c, rnd);
      // Tentacule gravé qui s'enroule (le Léviathan), yeux de cristal.
      for (let t = 0; t < 9; t += 0.15) {
        const x = Math.round(3 + t * 1.15), y = Math.round(11 - Math.sin(t * 0.9) * 4);
        c.set(x, y, hex('#1a120a')); c.set(x, y - 1, hex('#d8a868'));
      }
      c.set(12, 6, hex('#9af6ff')); c.set(13, 6, hex('#3ad0f0'));
    },
  };

  return { defs };
}
