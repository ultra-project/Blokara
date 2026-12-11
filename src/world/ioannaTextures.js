// Textures peintes de la dimension Ιωάννα (blocs des neuf biomes, du portail et de la Scène).
//
// Même principe que blockTextures.js (qui appelle `ioannaTextures`) : chaque matière est peinte comme la
// vraie (brins d'herbe, grains de sucre, veines du marbre, poil du velours, latex qui brille, glace fendue,
// régolithe criblé, briques usées…), au pixel près, sans anticrénelage : tout reste carré.
// Un peintre reçoit (c, rnd) : la tuile 16×16 (c.set, c.get, c.shade, c.each, c.setA) et un tirage.
export function ioannaTextures(T) {
  const { hex, mix, mul, ramp, tileNoise, fbm, seeds, nearest } = T;
  const W = (v) => ((v % 16) + 16) % 16;
  const WHITE = [1, 1, 1];
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ri = (rnd, n) => Math.floor(rnd() * n);
  const H = (a, b, s = 0) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const defs = {};

  // --- Outils communs ------------------------------------------------------------------------------

  /** Brins d'herbe vus de dessus : touffes, brins clairs couchés, rosée. */
  const grassTop = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), fine = tileNoise(sd + 5, 1);
    c.each((x, y) => tone(0.32 + (n(x, y) - 0.5) * 0.45 + (fine(x, y) - 0.5) * 0.16));
    for (let k = 0; k < 30; k++) { // brins : deux ou trois pixels en diagonale, pointe claire
      let x = ri(rnd, 16), y = ri(rnd, 16);
      const dx = rnd() < 0.5 ? 1 : -1, len = 2 + ri(rnd, 2), t = 0.55 + rnd() * 0.4;
      for (let i = 0; i < len; i++) { c.set(x, y, tone(t * (0.75 + i * 0.15))); x += dx; y -= 1; }
    }
    for (let k = 0; k < 14; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.05)); // creux entre les touffes
    if (o.sparkle) for (let k = 0; k < o.sparkle; k++) { // cristaux de sucre, rosée, paillettes
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.set(x, y, o.sparkleColor ?? WHITE);
      if (rnd() < 0.4) c.set(x + 1, y, mix(o.sparkleColor ?? WHITE, tone(0.6), 0.5));
    }
    if (o.flowers) for (let k = 0; k < o.flowers.n; k++) { // minuscules fleurs dans la pelouse
      const x = ri(rnd, 16), y = ri(rnd, 16), col = o.flowers.colors[ri(rnd, o.flowers.colors.length)];
      c.set(x, y, col); c.set(x + 1, y, mul(col, 0.8)); c.set(x, y + 1, mul(col, 0.85)); c.set(x + 1, y + 1, o.flowers.heart ?? hex('#f4d23a'));
    }
  };

  /** Terre : mottes, grains, cailloux ronds ombrés, radicelles. */
  const soil = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), g = tileNoise(sd + 3, 1);
    c.each((x, y) => tone(0.4 + (n(x, y) - 0.5) * 0.7 + (g(x, y) - 0.5) * 0.3));
    for (let k = 0; k < (o.pebbles ?? 5); k++) {
      const x = ri(rnd, 16), y = ri(rnd, 16), col = o.pebble ?? tone(0.85);
      c.set(x, y, mix(col, WHITE, 0.15)); c.set(x + 1, y, col); c.set(x, y + 1, mul(col, 0.85)); c.set(x + 1, y + 1, mul(col, 0.62));
      c.shade(x + 1, y + 2, 0.75); c.shade(x + 2, y + 1, 0.8);
    }
    if (o.drops) for (let k = 0; k < o.drops; k++) { // gouttes de miel qui luisent dans la terre
      const x = ri(rnd, 16), y = ri(rnd, 16);
      c.set(x, y, o.drop); c.set(x, y + 1, mul(o.drop, 0.78)); c.set(x - 1, y, mix(o.drop, WHITE, 0.55));
    }
  };

  /** Côté d'un bloc d'herbe : la terre, et la pelouse qui déborde en franges irrégulières. */
  const grassSide = (o) => (c, rnd) => {
    soil(o.soil)(c, rnd);
    const tone = ramp(o.grass);
    const depth = [];
    for (let x = 0; x < 16; x++) depth[x] = 2 + Math.round(H(x, 3, o.seed) * 2 + (x % 4 === 1 ? 1 : 0) + rnd() * 1.2);
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < depth[x]; y++) c.set(x, y, tone(0.35 + H(x, y, o.seed + 1) * 0.45 - y * 0.06));
      c.set(x, depth[x], tone(0.12)); // ombre portée de la frange sur la terre
      if (rnd() < 0.25) c.set(x, depth[x] + 1, tone(0.3)); // brin qui pend
    }
    if (o.sparkle) for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 2), o.sparkle);
  };

  /** Marbre : fond nuageux, veines fines qui serpentent, parfois dorées. */
  const marbleOf = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = o.seed + ri(rnd, 997);
    const n = fbm(sd), w = fbm(sd + 3), w2 = fbm(sd + 9);
    c.each((x, y) => {
      const base = 0.6 + (n(x, y) - 0.5) * 0.35;
      const v = Math.abs(((x * 0.55 + y * 0.8 + w(x, y) * 9) % 6) - 3);
      const v2 = Math.abs(((x * -0.7 + y * 0.45 + w2(x, y) * 11) % 9) - 4.5);
      if (v < 0.32) return o.vein ?? tone(0.1);
      if (v2 < 0.22) return o.vein2 ?? tone(0.25);
      if (v < 0.8) return tone(base - 0.12);
      return tone(base);
    });
    if (o.glints) for (let k = 0; k < o.glints; k++) c.set(ri(rnd, 16), ri(rnd, 16), mix(tone(1), WHITE, 0.6));
  };

  /** Arêtes d'un carreau : haut et gauche éclairés, bas et droite dans l'ombre. */
  const bevel = (c, x0, y0, x1, y1, hi = 1.15, lo = 0.75) => {
    for (let x = x0; x <= x1; x++) { c.shade(x, y0, hi); c.shade(x, y1, lo); }
    for (let y = y0 + 1; y < y1; y++) { c.shade(x0, y, hi); c.shade(x1, y, lo); }
  };

  /** Taille en brillant vue de dessus : table octogonale, facettes en étoile, feux colorés. */
  const brilliant = (c, cx, cy, r, tones, fire = true) => {
    const tone = ramp(tones);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
      if (oct > r) continue;
      const a = Math.atan2(dy, dx), sector = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 16);
      let t;
      if (oct < r * 0.42) t = 0.55 + (dx < 0 ? 0.25 : 0) + (dy < 0 ? 0.1 : -0.1);      // table
      else t = 0.25 + (sector % 2 ? 0.45 : 0.1) + (dx + dy < 0 ? 0.2 : -0.05);         // facettes de couronne
      if (Math.abs(oct - r) < 0.6) t = 0.15;                                          // rondiste
      c.set(x, y, tone(t));
    }
    if (fire) { // dispersion : éclats arc-en-ciel
      c.set(Math.floor(cx - r * 0.5), Math.floor(cy - r * 0.2), hex('#ffb0e0'));
      c.set(Math.floor(cx + r * 0.3), Math.floor(cy + r * 0.5), hex('#a0f0ff'));
      c.set(Math.floor(cx + r * 0.55), Math.floor(cy - r * 0.35), hex('#fff6a0'));
    }
    c.set(Math.floor(cx - r * 0.3), Math.floor(cy - r * 0.45), WHITE);
  };

  // --- Portail, Scène, socles -----------------------------------------------------------------

  const PEARL = [hex('#9a7a94'), hex('#c8a8c4'), hex('#e8cce2'), hex('#f6e2f0'), hex('#fff6fc')];
  const GOLD = [hex('#7a5214'), hex('#b8862a'), hex('#e6b84a'), hex('#f8dc80'), hex('#fff6c8')];
  /** Nacre : reflets roses, verts et bleus qui ondulent comme l'intérieur d'un coquillage. */
  const nacre = (c, rnd, seed) => {
    const tone = ramp(PEARL);
    const w = fbm(seed + ri(rnd, 997));
    c.each((x, y) => {
      const v = Math.sin((x * 0.6 + y * 0.35 + w(x, y) * 8)) * 0.5 + 0.5;
      const base = tone(0.45 + v * 0.4);
      const irid = [0.55 + 0.45 * Math.sin(v * 6.3), 0.55 + 0.45 * Math.sin(v * 6.3 + 2.1), 0.55 + 0.45 * Math.sin(v * 6.3 + 4.2)];
      return mix(base, mix(base, irid, 0.5), 0.18);
    });
  };
  /** Étoile à quatre branches en pixels (motif de Ιωάννα), centrée en (cx, cy). */
  const star4 = (c, cx, cy, r, col, core = WHITE) => {
    for (let i = -r; i <= r; i++) {
      const k = 1 - Math.abs(i) / (r + 1);
      c.set(cx + i, cy, mix(col, core, k * 0.6)); c.set(cx, cy + i, mix(col, core, k * 0.6));
    }
    c.set(cx - 1, cy - 1, col); c.set(cx + 1, cy - 1, col); c.set(cx - 1, cy + 1, col); c.set(cx + 1, cy + 1, col);
    c.set(cx, cy, core);
  };
  const goldTone = ramp(GOLD);

  defs.cadre_ioanna = {
    // Dessus : un cadre de nacre serti d'or, et au centre une étoile d'or dans un creux bleu nuit.
    top: (c, rnd) => {
      nacre(c, rnd, 31);
      for (let i = 1; i < 15; i++) { c.set(i, 1, goldTone(0.75)); c.set(i, 14, goldTone(0.35)); c.set(1, i, goldTone(0.7)); c.set(14, i, goldTone(0.4)); }
      for (let y = 4; y <= 11; y++) for (let x = 4; x <= 11; x++) {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        c.set(x, y, d > 3 ? goldTone(x + y < 15 ? 0.8 : 0.3) : mix(hex('#1a1040'), hex('#3a2470'), (y - 4) / 8));
      }
      star4(c, 7, 7, 2, hex('#f8c8f0'));
      c.set(5, 9, hex('#c0b0ff')); c.set(10, 5, hex('#ffffff'));
    },
    // Côté : pierre de nacre polie, frise d'or au tiers haut, petite lune en relief.
    side: (c, rnd) => {
      nacre(c, rnd, 33);
      for (let x = 0; x < 16; x++) { c.set(x, 0, mul(c.get(x, 0), 1.12)); c.set(x, 15, mul(c.get(x, 15), 0.7)); c.set(x, 4, goldTone(0.8)); c.set(x, 5, goldTone(0.35)); }
      for (let x = 1; x < 16; x += 4) c.set(x, 4, goldTone(1));
      // Croissant de lune (Ιωάννα chante la lune).
      for (const [x, y] of [[8, 8], [7, 9], [7, 10], [7, 11], [8, 12], [9, 12]]) c.set(x, y, goldTone(0.85));
      for (const [x, y] of [[9, 8], [8, 9], [8, 10], [8, 11]]) c.set(x, y, goldTone(0.45));
      c.set(11, 9, goldTone(1));
    },
    bottom: (c, rnd) => nacre(c, rnd, 35),
  };

  defs.marbre_scene = {
    top: marbleOf({ seed: 41, tones: [hex('#c8b4c0'), hex('#e6d6e0'), hex('#f6ecf2'), hex('#fff8fc')], vein: hex('#d8a8c4'), vein2: hex('#e8c878'), glints: 3 }),
    side: marbleOf({ seed: 43, tones: [hex('#c8b4c0'), hex('#e6d6e0'), hex('#f6ecf2'), hex('#fff8fc')], vein: hex('#d8a8c4'), vein2: hex('#e8c878') }),
  };

  /** Socle : pierre lilas taillée, chapiteau doré ; dessus creusé d'une serrure (ou d'une clé posée). */
  const socleSide = (c, rnd) => {
    const tone = ramp([hex('#7a6c8a'), hex('#a898bc'), hex('#c8bad8'), hex('#e2d8ee')]);
    const n = fbm(51 + ri(rnd, 997));
    c.each((x, y) => tone(0.55 + (n(x, y) - 0.5) * 0.4));
    for (let x = 0; x < 16; x++) { c.set(x, 0, goldTone(0.85)); c.set(x, 1, goldTone(0.45)); c.set(x, 14, goldTone(0.7)); c.set(x, 15, goldTone(0.3)); }
    for (const x0 of [2, 6, 10]) { // cannelures
      for (let y = 3; y < 13; y++) { c.shade(x0 + 1, y, 0.72); c.shade(x0 + 2, y, 0.86); c.shade(x0, y, 1.1); }
    }
  };
  const socleTop = (gem) => (c, rnd) => {
    const tone = ramp([hex('#7a6c8a'), hex('#a898bc'), hex('#c8bad8'), hex('#e2d8ee')]);
    const n = fbm(53 + ri(rnd, 997));
    c.each((x, y) => tone(0.6 + (n(x, y) - 0.5) * 0.35));
    for (let i = 0; i < 16; i++) { c.set(i, 0, goldTone(0.8)); c.set(i, 15, goldTone(0.35)); c.set(0, i, goldTone(0.75)); c.set(15, i, goldTone(0.4)); }
    bevel(c, 3, 3, 12, 12, 0.75, 1.15); // creux (ombres inversées)
    if (!gem) {
      // Serrure : un rond et une fente, noir profond, bord d'or.
      for (let y = 5; y <= 11; y++) for (let x = 6; x <= 9; x++) {
        const hole = (y <= 7 && (x - 7.5) ** 2 + (y - 6.5) ** 2 < 2.6) || (y > 7 && y <= 10 && x >= 7 && x <= 8);
        if (hole) c.set(x, y, hex('#120a1a'));
      }
      c.set(6, 5, goldTone(0.9)); c.set(9, 5, goldTone(0.5)); c.set(7, 11, goldTone(0.4)); c.set(8, 11, goldTone(0.4));
      return;
    }
    // Clé posée : anneau d'or et pierre de la couleur du biome qui luit.
    const g = ramp([mul(gem, 0.45), mul(gem, 0.75), gem, mix(gem, WHITE, 0.45), WHITE]);
    for (let y = 4; y <= 11; y++) for (let x = 4; x <= 11; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d < 2.6) c.set(x, y, g(0.55 + (7.5 - x) * 0.12 + (7.5 - y) * 0.08));
      else if (d < 3.8) c.set(x, y, goldTone(x + y < 15 ? 0.85 : 0.35));
    }
    c.set(6, 6, g(1)); c.set(7, 6, g(0.9));
  };
  defs.socle_cle = { top: socleTop(null), side: socleSide, bottom: socleSide };

  // --- sweetener : sucre, miel, soleil ------------------------------------------------------------
  const SWEET_GRASS = [hex('#7a9a3a'), hex('#a8c85a'), hex('#c8e07a'), hex('#e0f2a0'), hex('#f6ffd0')];
  const HONEY_SOIL = { seed: 61, tones: [hex('#5a3410'), hex('#8a5420'), hex('#b07a38'), hex('#c89450'), hex('#e0b878')], pebbles: 3, pebble: hex('#d8b070'), drops: 3, drop: hex('#ffb826') };
  defs.herbe_sucree = {
    top: grassTop({ seed: 63, tones: SWEET_GRASS, sparkle: 7, sparkleColor: hex('#fffdf4') }),
    side: grassSide({ seed: 64, soil: HONEY_SOIL, grass: SWEET_GRASS, sparkle: hex('#fffdf4') }),
    bottom: soil(HONEY_SOIL),
  };
  defs.terre_miel = { top: soil(HONEY_SOIL), side: soil(HONEY_SOIL) };
  // Sucre cristallisé : gros cristaux cubiques translucides, faces claires en haut à gauche.
  defs.sucre_cristal = {
    top: (c, rnd) => {
      const tone = ramp([hex('#c8bca8'), hex('#e2d8c8'), hex('#f4eee2'), hex('#fffcf6'), WHITE]);
      const list = seeds(rnd, 9, 3);
      c.each((x, y) => {
        const nb = nearest(list, x + 0.5, y + 0.5);
        const edge = nb.d2 - nb.d1;
        if (edge < 0.45) return tone(0.15);
        const facet = (nb.dx < 0 ? 0.25 : 0) + (nb.dy < 0 ? 0.2 : 0);
        return tone(0.45 + facet + nb.s.r * 0.15);
      });
      for (let k = 0; k < 5; k++) c.set(ri(rnd, 16), ri(rnd, 16), WHITE);
    },
    side: null,
  };
  defs.sucre_cristal.side = defs.sucre_cristal.top;
  // Feuilles du soleil : bouquets de feuilles crème et jaune pâle, fleurettes blanches, jours entre les touffes.
  defs.feuilles_soleil = {
    top: (c, rnd) => {
      const tone = ramp([hex('#a89a3a'), hex('#d8c860'), hex('#f2e488'), hex('#fff4b8'), hex('#fffbe6')]);
      const n = tileNoise(71 + ri(rnd, 997), 4);
      c.each((x, y) => tone(0.3 + n(x, y) * 0.5));
      for (let k = 0; k < 18; k++) { // feuilles : losanges de 3 pixels, nervure claire
        const x = ri(rnd, 16), y = ri(rnd, 16), t = 0.5 + rnd() * 0.45;
        c.set(x, y, tone(t + 0.2)); c.set(x + 1, y, tone(t)); c.set(x, y + 1, tone(t - 0.15)); c.set(x - 1, y, tone(t - 0.1));
      }
      for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); star4(c, x, y, 1, hex('#fffaf0'), hex('#ffd84a')); }
      for (let k = 0; k < 16; k++) c.setA(ri(rnd, 16), ri(rnd, 16), 0); // jours entre les feuilles
    },
  };
  defs.feuilles_soleil.side = defs.feuilles_soleil.top;

  // --- thank u, next : rose, marbre, brillants ----------------------------------------------------
  const PINK_GRASS = [hex('#a8507a'), hex('#d47aa2'), hex('#f0a2c4'), hex('#fcc8de'), hex('#fff0f6')];
  const PINK_SOIL = { seed: 81, tones: [hex('#4a2a22'), hex('#6e4232'), hex('#8e5a44'), hex('#a8705a'), hex('#c49078')], pebbles: 4 };
  defs.herbe_rose = {
    top: grassTop({ seed: 83, tones: PINK_GRASS, sparkle: 3, sparkleColor: hex('#fff8fc'), flowers: { n: 2, colors: [hex('#ffffff'), hex('#ff5aa0')], heart: hex('#ffe070') } }),
    side: grassSide({ seed: 84, soil: PINK_SOIL, grass: PINK_GRASS }),
    bottom: soil(PINK_SOIL),
  };
  defs.marbre_rose = { top: marbleOf({ seed: 85, tones: [hex('#c08098'), hex('#e0a8bc'), hex('#f2c4d6'), hex('#ffe4ee')], vein: hex('#fff6fa'), vein2: hex('#b06c86'), glints: 2 }) };
  defs.marbre_rose.side = defs.marbre_rose.top;
  defs.diamant_taille = {
    top: (c, rnd) => {
      const tones = [hex('#6aa0c0'), hex('#a8d8ee'), hex('#d6f4ff'), hex('#f4fdff'), WHITE];
      c.each(() => ramp(tones)(0.35));
      brilliant(c, 8, 8, 7.2, tones);
      if (rnd() < 0.5) c.set(4, 12, hex('#ffb0e0'));
    },
    side: (c, rnd) => { // pavillon : facettes en chevrons qui plongent vers la colette
      const tone = ramp([hex('#5a90b0'), hex('#98cce4'), hex('#cceefc'), hex('#f0fcff'), WHITE]);
      c.each((x, y) => {
        const k = Math.floor((x + (y < 8 ? y : 15 - y)) / 3);
        return tone(0.3 + (k % 2 ? 0.4 : 0.1) + (y < 8 ? 0.2 : 0) + (x < 8 ? 0.1 : 0));
      });
      c.set(3 + ri(rnd, 3), 3, WHITE); c.set(11, 10, hex('#a0f0ff')); c.set(6, 12, hex('#ffd0f0'));
    },
  };

  // --- dangerous woman : nuit, latex, velours -----------------------------------------------------
  const NIGHT_GRASS = [hex('#0e080e'), hex('#1e121e'), hex('#2e1c2c'), hex('#48283e'), hex('#6a3450')];
  const NIGHT_SOIL = { seed: 91, tones: [hex('#0e0a0c'), hex('#1a1416'), hex('#2a2024'), hex('#3a2c30'), hex('#4c3a3e')], pebbles: 3, pebble: hex('#5a2a30') };
  defs.herbe_nocturne = {
    top: grassTop({ seed: 93, tones: NIGHT_GRASS, sparkle: 4, sparkleColor: hex('#c8303c') }), // pétales rouges tombés
    side: grassSide({ seed: 94, soil: NIGHT_SOIL, grass: NIGHT_GRASS }),
    bottom: soil(NIGHT_SOIL),
  };
  defs.pierre_nocturne = {
    top: (c, rnd) => { // ardoise sombre, lits fins, paillettes de mica rouge
      const tone = ramp([hex('#120e16'), hex('#1e1a24'), hex('#2a2430'), hex('#3a3242'), hex('#4c4256')]);
      const w = fbm(95 + ri(rnd, 997));
      c.each((x, y) => {
        const layer = Math.floor(W(y + Math.round((w(x, y) - 0.5) * 4)) / 3);
        return tone(0.35 + H(layer, 0, 95) * 0.35 + (w(x, y) - 0.5) * 0.25);
      });
      for (let k = 0; k < 7; k++) c.set(ri(rnd, 16), ri(rnd, 16), rnd() < 0.6 ? hex('#a01828') : hex('#e04048'));
    },
  };
  defs.pierre_nocturne.side = defs.pierre_nocturne.top;
  defs.latex_noir = {
    top: (c, rnd) => {
      // Noir profond, plis souples, et un long reflet spéculaire blanc bleuté qui suit le pli.
      const w = fbm(101 + ri(rnd, 997));
      const tone = ramp([hex('#020203'), hex('#08070a'), hex('#141218'), hex('#2a2834'), hex('#6a6c80'), hex('#e8ecff')]);
      c.each((x, y) => {
        const fold = Math.sin((x * 0.5 + y * 0.9 + w(x, y) * 7)) * 0.5 + 0.5;
        const spec = Math.max(0, 1 - Math.abs(fold - 0.9) * 6) ** 1.5;
        return tone(0.18 + fold * 0.22 + spec * 0.6);
      });
      for (let k = 0; k < 2; k++) { const x = ri(rnd, 14), y = ri(rnd, 14); c.set(x, y, hex('#ffffff')); c.set(x + 1, y, hex('#b8bccc')); }
    },
  };
  defs.latex_noir.side = defs.latex_noir.top;
  const velvet = (tones, seed) => (c, rnd) => {
    // Velours : poil couché dans un sens (reflet en diagonale), marques d'écrasement plus sombres.
    const tone = ramp(tones);
    const n = tileNoise(seed + ri(rnd, 997), 2), crush = fbm(seed + 7 + ri(rnd, 997));
    c.each((x, y) => {
      const sheen = Math.sin((x + y) * 0.42 + crush(x, y) * 5) * 0.5 + 0.5;
      return tone(0.3 + sheen * 0.45 + (n(x, y) - 0.5) * 0.18 - (crush(x, y) > 0.62 ? 0.2 : 0));
    });
  };
  defs.velours_rouge = { top: velvet([hex('#3a0408'), hex('#68080e'), hex('#9a1424'), hex('#c8303c'), hex('#ee6a70')], 103) };
  defs.velours_rouge.side = defs.velours_rouge.top;

  // --- positions : pelouse rayée, moquette du bureau ------------------------------------------------
  const LAWN = [hex('#2a5a18'), hex('#3e7c26'), hex('#5aa83a'), hex('#7ec456'), hex('#a8e07e')];
  const LAWN_SOIL = { seed: 111, tones: [hex('#3e2614'), hex('#5e3c22'), hex('#7e5432'), hex('#956848'), hex('#b08462')], pebbles: 4 };
  defs.pelouse_presidentielle = {
    // Pelouse tondue au cordeau : bandes claires et sombres (l'herbe couchée dans un sens puis l'autre).
    top: (c, rnd) => {
      const tone = ramp(LAWN);
      const fine = tileNoise(113 + ri(rnd, 997), 1), n = fbm(117);
      c.each((x, y) => {
        const band = Math.floor(x / 4) % 2;
        return tone((band ? 0.62 : 0.36) + (fine(x, y) - 0.5) * 0.22 + (n(x, y) - 0.5) * 0.12);
      });
      for (let k = 0; k < 24; k++) { // brins couchés dans le sens de la tonte
        const x = ri(rnd, 16), y = ri(rnd, 16), band = Math.floor(x / 4) % 2;
        c.set(x, y, tone(band ? 0.8 : 0.5)); c.set(x, y + (band ? 1 : -1), tone(band ? 0.7 : 0.42));
      }
    },
    side: grassSide({ seed: 114, soil: LAWN_SOIL, grass: LAWN }),
    bottom: soil(LAWN_SOIL),
  };
  defs.moquette_ovale = {
    top: (c, rnd) => {
      // Laine bleu nuit tondue ras (grain serré), semis d'étoiles crème brodées.
      const tone = ramp([hex('#0a1838'), hex('#14285a'), hex('#1e3a78'), hex('#2c4e96'), hex('#4868b4')]);
      const fine = tileNoise(121 + ri(rnd, 997), 1), n = fbm(123);
      c.each((x, y) => tone(0.45 + (fine(x, y) - 0.5) * 0.3 + (n(x, y) - 0.5) * 0.2 + ((x + y) % 2 ? 0.03 : -0.03)));
      const cream = hex('#f2e2b0');
      for (const [x, y] of [[4, 4], [12, 11]]) {
        c.set(x, y - 1, cream); c.set(x - 1, y, cream); c.set(x, y, mix(cream, WHITE, 0.4)); c.set(x + 1, y, cream); c.set(x, y + 1, mul(cream, 0.85));
      }
      if (rnd() < 0.5) c.set(9, 6, mul(cream, 0.9));
    },
  };
  defs.moquette_ovale.side = defs.moquette_ovale.top;

  // --- yours truly : lavande, damier rétro ---------------------------------------------------------
  const LAV_GRASS = [hex('#6a508a'), hex('#9a80c0'), hex('#c8b4e8'), hex('#e2d6f6'), hex('#f8f2ff')];
  const LAV_SOIL = { seed: 131, tones: [hex('#3a2a2e'), hex('#5a4248'), hex('#7a5a5c'), hex('#946e6e'), hex('#ae8a86')], pebbles: 3 };
  defs.herbe_lavande = {
    top: grassTop({ seed: 133, tones: LAV_GRASS, sparkle: 2, sparkleColor: hex('#fff4fa'), flowers: { n: 2, colors: [hex('#e8607a'), hex('#fff0a8')], heart: hex('#ffffff') } }),
    side: grassSide({ seed: 134, soil: LAV_SOIL, grass: LAV_GRASS }),
    bottom: soil(LAV_SOIL),
  };
  defs.damier_retro = {
    top: (c, rnd) => {
      // Linoléum en damier rose et crème (carreaux de 8), joints, brillance et éraflures.
      const pink = ramp([hex('#b05874'), hex('#d47a94'), hex('#e8a0b6'), hex('#f6c6d4')]);
      const cream = ramp([hex('#c8b8a0'), hex('#e6dccc'), hex('#f6f0e6'), hex('#fffcf6')]);
      const n = fbm(141 + ri(rnd, 997));
      c.each((x, y) => {
        const odd = (Math.floor(x / 8) + Math.floor(y / 8)) % 2;
        const t = 0.55 + (n(x, y) - 0.5) * 0.25;
        return odd ? pink(t) : cream(t);
      });
      for (const o of [0, 8]) for (let i = 0; i < 16; i++) { c.shade(i, o, 0.78); c.shade(o, i, 0.78); }
      for (let k = 0; k < 2; k++) { // éraflures
        let x = ri(rnd, 16), y = ri(rnd, 16);
        for (let i = 0; i < 4; i++) { c.shade(x, y, 0.85); x++; if (rnd() < 0.4) y++; }
      }
      c.set(2, 2, WHITE); c.set(3, 2, mix(WHITE, c.get(3, 2), 0.5)); c.set(10, 10, mix(WHITE, c.get(10, 10), 0.4));
    },
  };
  defs.damier_retro.side = defs.damier_retro.top;

  // --- petal : béton fissuré d'où pousse la vie ----------------------------------------------------
  /** Fissure qui serpente, ombrée, avec parfois une pousse verte ou un pétale coloré au fond. */
  const crack = (c, rnd, len, life) => {
    let x = ri(rnd, 16), y = ri(rnd, 16), dx = rnd() < 0.5 ? 1 : -1;
    const pts = [];
    for (let i = 0; i < len; i++) {
      c.set(x, y, hex('#1a1a1a')); c.shade(x + 1, y, 0.72); c.shade(x, y - 1, 1.12);
      pts.push([x, y]);
      if (rnd() < 0.55) x += dx; else y += rnd() < 0.8 ? 1 : -1;
      if (rnd() < 0.12) dx = -dx;
    }
    if (life) for (const [px, py] of pts) {
      if (rnd() < 0.18) c.set(px, py, rnd() < 0.7 ? hex('#4ea03a') : hex('#8ad05a'));
    }
    if (life && rnd() < 0.6) { const [px, py] = pts[Math.floor(pts.length / 2)]; c.set(px, py, hex('#ff5a9a')); c.set(px + 1, py, hex('#ff8ab8')); }
  };
  defs.beton_fissure = {
    top: (c, rnd) => {
      const tone = ramp([hex('#4a4a48'), hex('#6c6c6a'), hex('#868684'), hex('#9e9e9c'), hex('#bcbcb8')]);
      const n = fbm(151 + ri(rnd, 997)), g = tileNoise(153 + ri(rnd, 99), 1);
      c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.35 + (g(x, y) - 0.5) * 0.3));
      for (let k = 0; k < 9; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(rnd() < 0.5 ? 0.92 : 0.15)); } // granulats
      for (let k = 0; k < 3; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(0.05)); c.set(x + 1, y, tone(0.3)); } // bulles d'air
      crack(c, rnd, 18 + ri(rnd, 6), true);
      if (rnd() < 0.5) crack(c, rnd, 6, false);
    },
    side: (c, rnd) => {
      const tone = ramp([hex('#4a4a48'), hex('#6c6c6a'), hex('#868684'), hex('#9e9e9c'), hex('#bcbcb8')]);
      const n = fbm(155 + ri(rnd, 997)), g = tileNoise(157, 1);
      c.each((x, y) => tone(0.48 + (n(x, y) - 0.5) * 0.3 + (g(x, y) - 0.5) * 0.25 - (y > 12 ? 0.08 : 0)));
      for (let x = 0; x < 16; x++) c.shade(x, 0, 1.12); // arête du coffrage
      for (let k = 0; k < 2; k++) { const x = ri(rnd, 16); for (let y = 6 + ri(rnd, 4); y < 16; y++) c.shade(x, y, 0.88); } // coulures
      crack(c, rnd, 9, true);
    },
  };
  defs.pierre_monochrome = {
    top: (c, rnd) => {
      const tone = ramp([hex('#2a2a2a'), hex('#4a4a4a'), hex('#6a6a6a'), hex('#8a8a8a'), hex('#b0b0b0')]);
      const n = fbm(161 + ri(rnd, 997)), w = fbm(163);
      c.each((x, y) => {
        const strat = Math.floor(W(y + Math.round((w(x, y) - 0.5) * 3)) / 4);
        return tone(0.4 + H(strat, 1, 161) * 0.3 + (n(x, y) - 0.5) * 0.3);
      });
      for (let k = 0; k < 6; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(rnd() < 0.5 ? 0.9 : 0.05));
    },
  };
  defs.pierre_monochrome.side = defs.pierre_monochrome.top;
  defs.petale_geant = {
    // Chair d'un pétale : dégradé du cœur clair vers le bord saturé, nervures fines en éventail, velouté.
    top: (c, rnd) => {
      const tone = ramp([hex('#a8205a'), hex('#d43a7a'), hex('#f45a9a'), hex('#ff8ab8'), hex('#ffd0e4')]);
      const fine = tileNoise(171 + ri(rnd, 997), 1);
      c.each((x, y) => {
        const fan = Math.atan2(x - 8, 18 - y) * 6;
        const vein = Math.abs(((fan % 1) + 1) % 1 - 0.5) < 0.09;
        const t = 0.75 - y * 0.03 + (fine(x, y) - 0.5) * 0.12;
        return tone(vein ? t - 0.25 : t);
      });
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#ffe6f0')); // rosée
    },
  };
  defs.petale_geant.side = defs.petale_geant.top;
  defs.tige_geante = {
    side: (c, rnd) => { // fibres en long, bourrelets, duvet clair
      const tone = ramp([hex('#24521a'), hex('#3a7228'), hex('#4a8a32'), hex('#68a84a'), hex('#9ad07a')]);
      const n = tileNoise(181 + ri(rnd, 997), 2);
      c.each((x, y) => tone(0.45 + ((x % 3) === 0 ? -0.2 : (x % 3) === 1 ? 0.15 : 0) + (n(x, y) - 0.5) * 0.2));
      for (let k = 0; k < 5; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#cfeab8'));
    },
    top: (c) => { // coupe : écorce verte, couronne de faisceaux, moelle claire
      const tone = ramp([hex('#24521a'), hex('#4a8a32'), hex('#8ac06a'), hex('#d6f0c0')]);
      c.each((x, y) => {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d > 7) return tone(0.1);
        if (d > 6) return tone(0.3);
        if (d > 4 && d < 5.2 && Math.round(Math.atan2(y - 7.5, x - 7.5) * 2.5) % 2 === 0) return tone(0.25);
        return tone(0.85 - d * 0.04);
      });
    },
  };

  // --- eternal sunshine : glace de la rivière, neige, souvenirs ------------------------------------
  defs.glace_charles = {
    top: (c, rnd) => {
      // Glace de rivière : bleu profond qui s'éclaircit, fêlures blanches, bulles d'air prisonnières.
      const tone = ramp([hex('#3a6c94'), hex('#6c9cc4'), hex('#9cc8e4'), hex('#c8e6f6'), hex('#f0faff')]);
      const n = fbm(191 + ri(rnd, 997));
      c.each((x, y) => tone(0.4 + (n(x, y) - 0.5) * 0.45));
      for (let k = 0; k < 3; k++) { // fêlures droites qui se ramifient
        let x = ri(rnd, 16), y = ri(rnd, 16);
        const dx = rnd() < 0.5 ? 1 : -1, dy = rnd() < 0.5 ? 1 : -1;
        for (let i = 0; i < 8; i++) {
          c.set(x, y, hex('#f4fbff')); c.shade(x + 1, y + 1, 0.85);
          if (rnd() < 0.6) x += dx; else y += dy;
        }
      }
      for (let k = 0; k < 6; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, hex('#e6f6ff')); c.set(x + 1, y + 1, tone(0.15)); }
    },
  };
  defs.glace_charles.side = defs.glace_charles.top;
  defs.neige_bleutee = {
    top: (c, rnd) => {
      const tone = ramp([hex('#9cb0d0'), hex('#c4d4ec'), hex('#dce8fa'), hex('#eef4ff'), WHITE]);
      const n = fbm(201 + ri(rnd, 997)), g = tileNoise(203, 1);
      c.each((x, y) => tone(0.55 + (n(x, y) - 0.5) * 0.4 + (g(x, y) - 0.5) * 0.2));
      for (let k = 0; k < 6; k++) c.set(ri(rnd, 16), ri(rnd, 16), rnd() < 0.7 ? WHITE : hex('#c8e8ff')); // éclats de cristaux
    },
  };
  defs.neige_bleutee.side = defs.neige_bleutee.top;
  defs.fragment_souvenir = {
    // Un instantané : cadre crème, et dedans une plage au couchant avec une silhouette aux cheveux
    // bleus, qui s'efface par carrés blancs (le souvenir qu'on efface).
    top: (c, rnd) => {
      const frame = ramp([hex('#c8bca4'), hex('#e6dcc8'), hex('#f6f0e2'), hex('#fffcf4')]);
      c.each((x, y) => frame(0.6 + H(x, y, 211) * 0.25));
      const sky = (y) => mix(hex('#f0904a'), hex('#4a78c8'), Math.max(0, Math.min(1, (y - 2) / 8)));
      for (let y = 2; y <= 11; y++) for (let x = 2; x <= 13; x++) {
        let col = y >= 9 ? mix(hex('#3a5a8a'), hex('#c89a6a'), (y - 9) / 2) : sky(11 - y);
        if (y === 8 && x > 3 && x < 12) col = hex('#f8c070'); // le soleil sur la mer
        // Silhouette : cheveux bleus, manteau orange.
        if (x === 9 && y >= 4 && y <= 5) col = hex('#3a8ae8');
        if (x === 9 && y >= 6 && y <= 9) col = hex('#e86a2a');
        if (x === 10 && y === 4) col = hex('#3a8ae8');
        c.set(x, y, col);
      }
      for (let k = 0; k < 14; k++) { // carrés effacés, de plus en plus nombreux à droite
        const x = 2 + Math.floor(Math.sqrt(rnd()) * 12), y = 2 + ri(rnd, 10);
        c.set(x, y, mix(hex('#fffaf0'), c.get(x, y), 0.2));
      }
      bevel(c, 1, 1, 14, 14, 0.85, 1.08);
    },
  };
  defs.fragment_souvenir.side = defs.fragment_souvenir.top;

  // --- my everything : régolithe, métal, comète ----------------------------------------------------
  defs.regolithe = {
    top: (c, rnd) => {
      // Poussière grise de comète : micro-cratères (creux ombré, rebord éclairé), éclats de verre d'impact.
      const tone = ramp([hex('#4a4a56'), hex('#72727e'), hex('#9a9aa8'), hex('#b8b8c4'), hex('#dcdce6')]);
      const n = fbm(221 + ri(rnd, 997)), g = tileNoise(223, 1);
      c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.3 + (g(x, y) - 0.5) * 0.3));
      for (let k = 0; k < 4; k++) {
        const cx = ri(rnd, 16), cy = ri(rnd, 16), r = 1 + ri(rnd, 2);
        for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
          const d = Math.hypot(x, y);
          if (d <= r) c.set(cx + x, cy + y, tone(0.2 + (x + y) * 0.05));
          else if (d <= r + 1) c.set(cx + x, cy + y, tone(x + y < 0 ? 0.35 : 0.85));
        }
      }
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#9af0ff'));
    },
  };
  defs.regolithe.side = defs.regolithe.top;
  defs.metal_galactique = {
    top: (c, rnd) => {
      // Tôle brossée (rayures fines horizontales), deux panneaux, rivets, voyant cyan.
      const tone = ramp([hex('#6a6e7c'), hex('#9a9eac'), hex('#c0c4d0'), hex('#dadde6'), hex('#f4f6fa')]);
      const s = tileNoise(231 + ri(rnd, 997), 1);
      c.each((x, y) => tone(0.55 + (s(0, y) - 0.5) * 0.25 + (s(x, y) - 0.5) * 0.08));
      for (let x = 0; x < 16; x++) { c.set(x, 7, tone(0.08)); c.set(x, 8, tone(0.95)); }
      for (let y = 0; y < 16; y++) { c.shade(0, y, 1.1); c.shade(15, y, 0.7); }
      for (const [x, y] of [[2, 2], [13, 2], [2, 12], [13, 12]]) { c.set(x, y, tone(1)); c.set(x + 1, y + 1, tone(0.2)); }
      if (rnd() < 0.6) { c.set(10, 4, hex('#5af0ff')); c.set(11, 4, hex('#2ab0d0')); }
    },
  };
  defs.metal_galactique.side = defs.metal_galactique.top;
  defs.cristal_comete = {
    top: (c, rnd) => {
      // Cristal de comète : prismes turquoise, cœur violet qui luit, arêtes presque blanches.
      const tone = ramp([hex('#1a3a6a'), hex('#2a7aa0'), hex('#4ac8d4'), hex('#8af4f0'), hex('#e6fffe')]);
      const list = seeds(rnd, 7, 3);
      c.each((x, y) => {
        const nb = nearest(list, x + 0.5, y + 0.5);
        if (nb.d2 - nb.d1 < 0.5) return tone(0.95);
        const core = nb.d1 < 1.3;
        const t = 0.35 + (nb.dx < 0 ? 0.25 : 0) + (nb.dy < 0 ? 0.15 : 0) + nb.s.r * 0.1;
        return core ? mix(tone(t), hex('#c070ff'), 0.6) : tone(t);
      });
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), WHITE);
    },
  };
  defs.cristal_comete.side = defs.cristal_comete.top;

  // --- glinda : herbe d'Oz, route de briques jaunes, émeraude, bulle ------------------------------
  const OZ_GRASS = [hex('#0e5a28'), hex('#1e8a40'), hex('#38c060'), hex('#6ae08a'), hex('#b0f8c4')];
  const OZ_SOIL = { seed: 241, tones: [hex('#3e2614'), hex('#5e3c22'), hex('#7e5432'), hex('#956848'), hex('#b08462')], pebbles: 4 };
  defs.herbe_oz = {
    top: grassTop({ seed: 243, tones: OZ_GRASS, sparkle: 2, sparkleColor: hex('#e8fff0'), flowers: { n: 2, colors: [hex('#ff8ad0'), hex('#ffd0f0')], heart: hex('#fff070') } }),
    side: grassSide({ seed: 244, soil: OZ_SOIL, grass: OZ_GRASS }),
    bottom: soil(OZ_SOIL),
  };
  defs.brique_jaune = {
    top: (c, rnd) => {
      // Briques jaunes en panneresses décalées, joints sableux, arêtes émoussées, usure du passage.
      const tone = ramp([hex('#8a5a10'), hex('#c08a1a'), hex('#e8b828'), hex('#f8d660'), hex('#fff2b0')]);
      const n = fbm(251 + ri(rnd, 997)), wear = fbm(253);
      const mortar = hex('#b8a882');
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const row = Math.floor(y / 4), off = row % 2 ? 4 : 0;
        const bx = W(x + off) % 8, by = y % 4;
        if (by === 3 || bx === 7) { c.set(x, y, mix(mortar, WHITE, H(x, y, 255) * 0.2)); continue; }
        const brick = Math.floor(W(x + off) / 8) + row * 2;
        let t = 0.5 + (H(brick, row, 257) - 0.5) * 0.3 + (n(x, y) - 0.5) * 0.25;
        if (by === 0 || bx === 0) t += 0.15;
        if (by === 2 || bx === 6) t -= 0.18;
        if (wear(x, y) > 0.64) t += 0.15; // usé, plus clair au milieu de la route
        c.set(x, y, tone(t));
      }
      for (let k = 0; k < 3; k++) c.set(ri(rnd, 16), ri(rnd, 16), hex('#7a4e10')); // éclats
    },
  };
  defs.brique_jaune.side = defs.brique_jaune.top;
  defs.emeraude_oz = {
    top: (c, rnd) => {
      // Pierre d'émeraude taillée en tables, reflets internes, inclusions sombres (« jardin » de l'émeraude).
      const tone = ramp([hex('#04381a'), hex('#0a6a34'), hex('#20a85e'), hex('#4ad88a'), hex('#c4ffde')]);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const cell = (Math.floor(x / 8) + Math.floor(y / 8) * 2);
        const lx = x % 8, ly = y % 8;
        const ring = Math.min(lx, ly, 7 - lx, 7 - ly);
        let t = ring === 0 ? 0.15 : ring === 1 ? (lx + ly < 7 ? 0.85 : 0.3) : 0.5 + H(cell, ly, 261) * 0.15 + (lx < 4 ? 0.1 : -0.05);
        c.set(x, y, tone(t));
      }
      for (let k = 0; k < 4; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.05));
      c.set(2, 2, WHITE); c.set(10, 10, WHITE);
    },
  };
  defs.emeraude_oz.side = defs.emeraude_oz.top;
  defs.bulle_rose = {
    top: (c, rnd) => {
      // Bulle : film rose très clair, irisations (rose, or, menthe, lilas) en bandes qui tournent,
      // reflet de fenêtre en haut à gauche.
      const sd = 271 + ri(rnd, 997), w = fbm(sd);
      c.each((x, y) => {
        const v = (x * 0.35 + y * 0.6 + w(x, y) * 6);
        const irid = [0.95 + 0.05 * Math.sin(v), 0.72 + 0.2 * Math.sin(v + 2.1), 0.88 + 0.12 * Math.sin(v + 4.2)];
        const e = Math.min(x, y, 15 - x, 15 - y);
        return mix(irid, WHITE, e === 0 ? 0.0 : 0.25);
      });
      for (const [x, y, a] of [[2, 2, 0.9], [3, 2, 0.7], [2, 3, 0.7], [4, 2, 0.4], [2, 4, 0.4], [12, 12, 0.5]]) c.set(x, y, mix(c.get(x, y), WHITE, a));
    },
  };
  defs.bulle_rose.side = defs.bulle_rose.top;

  // Socles garnis : même pierre, et la clé du biome posée dessus (couleur de la clé).
  const KEY_COLORS = {
    sweetener: '#f6d24a', thank_u_next: '#f48ac2', dangerous_woman: '#d8202c', positions: '#f6f2ea', yours_truly: '#e8607a',
    petal: '#ff7ab0', eternal_sunshine: '#5fb8f0', my_everything: '#c8d4e8', glinda: '#ff9ad8',
  };
  for (const [k, col] of Object.entries(KEY_COLORS)) defs[`socle_cle_${k}`] = { top: socleTop(hex(col)), side: socleSide, bottom: socleSide, norm: false };

  return { defs };
}
