// Textures peintes des rampes d'escalier (modèle 'railing', voir world/railing.js).
//
// Une rampe mêle plusieurs matières : main courante en bois massif, balustres tournés, pinces d'inox,
// panneau de verre trempé, socle de pierre… Chaque matière a ici son propre jeu de tuiles 16×16 (même
// atlas et mêmes règles que blockTextures.js), que le mailleur choisit pièce par pièce.
//
// Rôles utilisés :
//   side : la matière vue en long (fil du bois, brossage du métal, fibres du bambou) ; le fil suit l'axe v
//          de la face. Le mailleur prend « sideRot » (même tuile transposée) quand la pièce est couchée.
//   top  : la matière vue en bout (cernes du bois, tranche d'un tube) ; pour le verre, le chant du panneau.
// Les tuiles se raccordent tous les 16 pixels : une main courante longue de plusieurs blocs garde un fil
// continu, sans couture.
//
// Transparence (verre) : alpha < 0,5 ajouré, de 0,5 à 0,98 visible sans ombre portée. Le jeu n'a pas de
// fondu : le corps d'un verre teinté a une opacité de 0,52 à 0,74, que le shader de terrain rend en trame
// d'écran (un pixel d'écran sur quatre pour le verre clair, un sur deux pour le fumé, trois sur quatre
// pour le givré) : une teinte transparente fine comme un vrai voile.

/** Essences des rampes en bois, avec le dessin propre à chaque bois. */
export const RAILING_WOODS = {
  chene: { planks: '#b8945f', figure: 'oak' },
  epicea: { planks: '#7a5a38', figure: 'spruce' },
  bouleau: { planks: '#d6c58a', figure: 'birch' },
  acajou: { planks: '#b07a52', figure: 'mahogany' },
  acacia: { planks: '#b9603a', figure: 'acacia' },
  chene_noir: { planks: '#4a2f1a', figure: 'oak' },
  cerisier: { planks: '#e2b8b0', figure: 'cherry' },
};

export function railingTextures(T) {
  const { hex, mix, mul, ramp, tileNoise, fbm, seeds, marble, fineRock } = T;
  const W = (v) => ((v % 16) + 16) % 16;
  const WHITE = [1, 1, 1];
  const ri = (rnd, n) => Math.floor(rnd() * n);
  const gray = (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [l, l, l]; };
  const sat = (c, s) => mix(gray(c), c, s);
  const defs = {};

  // --- Bois massif ----------------------------------------------------------------------------------

  /** Cinq tons d'un bois à partir de la couleur de ses planches : bois final sombre, bois initial clair. */
  const woodTones = (c) => [sat(mul(c, 0.5), 1.25), sat(mul(c, 0.72), 1.15), c, sat(mix(c, WHITE, 0.12), 0.95), sat(mix(c, WHITE, 0.26), 0.88)];

  /**
   * Bois de fil, verni : veines parallèles ondulées (bois initial clair, bois final sombre), pores en
   * tirets le long du fil, et le dessin de l'essence : maillure du chêne (petites lamelles claires en
   * travers), nœud de l'épicéa, lenticelles sombres du bouleau, ronce rubanée de l'acajou, veines
   * sombres de l'acacia, gomme du cerisier. Un reflet de vernis court le long de la pièce.
   */
  const woodLong = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const sd = (o.seed ?? 0) + ri(rnd, 997);
    const warp = tileNoise(sd, 8), warp2 = tileNoise(sd + 1, 4), fine = tileNoise(sd + 2, 1);
    const k = o.figure === 'birch' || o.figure === 'cherry' ? 4 : o.figure === 'spruce' ? 2 : 3; // veines par tuile
    const ph = rnd() * Math.PI * 2;
    c.each((x, y) => {
      // Le fil suit y ; l'ondulation (périodique) décale les veines d'un pixel ou deux.
      const xw = x + (warp(x, y) - 0.5) * 3.2 + (warp2(x, y) - 0.5) * 1.2;
      const ring = Math.sin((xw / 16) * Math.PI * 2 * k + ph);
      const late = Math.pow(Math.max(0, ring), 5); // bois final : trait fin et sombre
      let t = 0.62 - late * 0.42 + (ring < 0 ? 0.06 : 0) + (fine(x, y * 0.25) - 0.5) * 0.12;
      if (o.figure === 'mahogany') t += Math.sin((x / 16) * Math.PI * 2 * 2 + ph) * 0.08; // ronce : bandes moirées
      return tone(t);
    });
    // Pores : tirets sombres de 2 à 6 pixels dans le sens du fil.
    const pores = o.figure === 'oak' || o.figure === 'acacia' ? 26 : o.figure === 'mahogany' ? 18 : 10;
    for (let i = 0; i < pores; i++) {
      const x = ri(rnd, 16), y0 = ri(rnd, 16), len = 2 + ri(rnd, 5);
      for (let j = 0; j < len; j++) c.shade(x, y0 + j, 0.86);
    }
    if (o.figure === 'oak') {
      // Maillure : lamelles claires et brillantes en travers du fil (bois débité sur quartier).
      for (let i = 0; i < 4; i++) {
        const x = ri(rnd, 15), y = ri(rnd, 16), w = 2 + ri(rnd, 2);
        for (let j = 0; j < w; j++) c.set(x + j, y, mix(c.get(x + j, y), tone(1), 0.55));
      }
    } else if (o.figure === 'spruce' && rnd() < 0.7) {
      // Petit nœud : œil brun cerclé, le fil le contourne.
      const x = 3 + ri(rnd, 10), y = ri(rnd, 16);
      c.set(x, y, tone(0.05)); c.set(x, y + 1, tone(0.12));
      c.set(x - 1, y, tone(0.3)); c.set(x + 1, y, tone(0.3)); c.set(x, y - 1, tone(0.35)); c.set(x, y + 2, tone(0.35));
    } else if (o.figure === 'birch') {
      for (let i = 0; i < 5; i++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, tone(0.15)); }
    } else if (o.figure === 'acacia') {
      // Veines sombres irrégulières, typiques de l'acacia.
      const x0 = ri(rnd, 16);
      for (let y = 0; y < 16; y++) { const x = x0 + Math.round(Math.sin(y * 0.6 + ph) * 1.2); c.set(x, y, mix(c.get(x, y), tone(0), 0.6)); }
    } else if (o.figure === 'cherry') {
      for (let i = 0; i < 3; i++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, mix(tone(0.1), hex('#3a1a10'), 0.5)); c.set(x, y + 1, tone(0.25)); }
    }
    // Vernis : un reflet clair sur deux colonnes (la pièce est arrondie).
    const sh = ri(rnd, 16);
    for (let y = 0; y < 16; y++) { c.set(sh, y, mix(c.get(sh, y), WHITE, 0.14)); c.set(sh + 1, y, mix(c.get(sh + 1, y), WHITE, 0.07)); }
  };

  /** Bois de bout : cernes concentriques d'une pièce débitée loin du cœur, rayons médullaires. */
  const woodEnd = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const cx = 8 + (rnd() - 0.5) * 6, cy = -10 - rnd() * 10, n = tileNoise((o.seed ?? 0) + 40 + ri(rnd, 99), 2);
    c.each((x, y) => {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) + (n(x, y) - 0.5) * 0.9;
      const ring = (d * 0.62) % 1;
      return tone(ring < 0.22 ? 0.18 : 0.5 + ring * 0.3);
    });
    if (o.figure === 'oak') for (let i = 0; i < 3; i++) { const x = ri(rnd, 16); for (let y = ri(rnd, 8); y < 16; y += 2) c.set(x, y, tone(0.95)); }
  };

  for (const [ess, w] of Object.entries(RAILING_WOODS)) {
    const o = { tones: woodTones(hex(w.planks)), figure: w.figure, seed: ess.length * 31 };
    defs[`rampe_bois_${ess}`] = { side: woodLong(o), top: woodEnd(o) };
  }

  // --- Bambou et corde ------------------------------------------------------------------------------

  /** Chaume de bambou séché : fibres fines dans le sens de la tige, nœud tous les 16 pixels (anneau sombre
   * bordé d'un bourrelet clair), taches de séchage. */
  const bambooCulm = (c, rnd) => {
    const tone = ramp([hex('#6e5a22'), hex('#9c8636'), hex('#c4ad52'), hex('#dcc870'), hex('#f0e2a0')]);
    const f = tileNoise(70 + ri(rnd, 99), 1);
    c.each((x, y) => tone(0.55 + (f(x, y * 0.2) - 0.5) * 0.3 + (x % 3 === 0 ? -0.06 : 0)));
    const node = 6 + ri(rnd, 3);
    for (let x = 0; x < 16; x++) {
      c.set(x, node, tone(0.12)); c.set(x, node + 1, tone(0.3));
      c.set(x, node - 1, tone(0.9)); c.set(x, node + 2, tone(0.78));
    }
    for (let i = 0; i < 4; i++) { const x = ri(rnd, 16), y = ri(rnd, 16); if (Math.abs(y - node) > 2) c.set(x, y, mix(c.get(x, y), hex('#5a3a1a'), 0.4)); }
  };
  /** Bout d'une tige : paroi claire, cavité sombre. */
  const bambooEnd = (c) => {
    c.each((x, y) => {
      const d = Math.max(Math.abs(W(x) % 4 - 1.5), Math.abs(W(y) % 4 - 1.5));
      return d < 0.8 ? hex('#3a2e12') : d < 1.6 ? hex('#e6d88a') : hex('#b8a048');
    });
  };
  defs.rampe_bambou = { side: bambooCulm, top: bambooEnd };

  /** Corde de chanvre : torons torsadés (diagonales de 3 pixels), fibres qui dépassent. */
  const rope = (c, rnd) => {
    const tone = ramp([hex('#4e3a20'), hex('#7a6038'), hex('#a68a58'), hex('#c8ac74'), hex('#e2cc98')]);
    c.each((x, y) => { const s = W(x + y) % 4; return tone(s === 0 ? 0.15 : s === 1 ? 0.55 : s === 2 ? 0.8 : 0.6); });
    for (let i = 0; i < 6; i++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.95));
  };
  defs.rampe_corde = { side: rope, top: rope };

  // --- Pierre ---------------------------------------------------------------------------------------

  /** Pierre de taille (calcaire) : grain fin et chaud, coquilles fossiles, traces de gradine en biais. */
  const limestone = (c, rnd) => {
    fineRock({ seed: 51, tones: [hex('#8e8370'), hex('#ada08a'), hex('#c4b79e'), hex('#d4c9b2'), hex('#e6dcc8')],
      clasts: [{ n: 6, c: hex('#efe6d2'), size: 1 }, { n: 4, c: hex('#8a7e68'), size: 1 }] })(c, rnd);
    const off = ri(rnd, 3);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (W(x - y + off) % 3 === 0 && rnd() < 0.5) c.shade(x, y, 0.95);
    // Une petite coquille (fossile) : arc clair, ombre dessous.
    const x = ri(rnd, 13), y = ri(rnd, 13);
    c.set(x, y + 1, hex('#efe5d0')); c.set(x + 1, y, hex('#f4ecdc')); c.set(x + 2, y + 1, hex('#efe5d0')); c.shade(x + 1, y + 2, 0.82);
  };
  defs.rampe_calcaire = { side: limestone, top: limestone };
  /** Marbre blanc de Carrare : fond laiteux, veines grises fines. */
  const carrara = marble({ seed: 52, tones: [hex('#c8c6c0'), hex('#dcdad4'), hex('#ebe8e2'), hex('#f6f4ef')], vein: hex('#8e9094') });
  defs.rampe_marbre = { side: carrara, top: carrara };

  // --- Métaux ---------------------------------------------------------------------------------------

  /** Métal brossé : stries fines dans le sens de la pièce, quelques rayures plus claires, reflet long. */
  const brushed = (o) => (c, rnd) => {
    const tone = ramp(o.tones);
    const s = tileNoise(60 + ri(rnd, 999), 1), m = fbm(61 + ri(rnd, 999));
    const band = ri(rnd, 16);
    c.each((x, y) => {
      let t = 0.5 + (s(x, y * 0.08) - 0.5) * 0.5 + (m(x, y) - 0.5) * 0.15;
      const d = Math.min(W(x - band), W(band - x));
      if (d <= 1) t += d === 0 ? 0.32 : 0.16; // reflet le long du tube
      return tone(t);
    });
    for (let i = 0; i < 3; i++) { const x = ri(rnd, 16), y0 = ri(rnd, 16); for (let j = 0; j < 5; j++) c.set(x, y0 + j, tone(0.98)); }
    if (o.spots) for (let i = 0; i < o.spots.n; i++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, mix(c.get(x, y), o.spots.c, 0.6)); }
  };
  /** Tranche d'un tube : anneau poli, intérieur sombre. */
  const tubeEnd = (o) => (c) => {
    const tone = ramp(o.tones);
    c.each((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return tone(d < 3 ? 0.08 : d < 5 ? 0.85 : 0.6); });
  };
  const INOX = [hex('#5c636a'), hex('#868e96'), hex('#a9b1b8'), hex('#c6ccd2'), hex('#eef2f6')];
  const COPPER = [hex('#5a2410'), hex('#8e4022'), hex('#bd6238'), hex('#de8a5c'), hex('#ffcaa6')];
  const BRASS = [hex('#5a4210'), hex('#8e6c22'), hex('#c09a3c'), hex('#dcbc5c'), hex('#fbeaa6')];
  const BLACK = [hex('#0e0e10'), hex('#18191b'), hex('#222326'), hex('#2e3034'), hex('#4c5056')];
  defs.rampe_inox = { side: brushed({ tones: INOX }), top: tubeEnd({ tones: INOX }) };
  defs.rampe_cuivre = { side: brushed({ tones: COPPER, spots: { n: 3, c: hex('#4a2414') } }), top: tubeEnd({ tones: COPPER }) };
  defs.rampe_laiton = { side: brushed({ tones: BRASS }), top: tubeEnd({ tones: BRASS }) };
  /** Acier thermolaqué noir : peau d'orange très fine, satinée. */
  const powder = (c, rnd) => {
    const tone = ramp(BLACK), n = tileNoise(62 + ri(rnd, 99), 1), m = tileNoise(63 + ri(rnd, 99), 4);
    c.each((x, y) => tone(0.45 + (n(x, y) - 0.5) * 0.3 + (m(x, y) - 0.5) * 0.25));
  };
  defs.rampe_acier_noir = { side: powder, top: powder };

  /** Fer forgé : noir martelé, cupules du marteau (bord éclairé en haut à gauche, ombre en bas à droite),
   * calamine brune aux creux, arêtes usées plus claires. */
  const wrought = (c, rnd) => {
    const tone = ramp([hex('#09090a'), hex('#151517'), hex('#222224'), hex('#36373a'), hex('#5c5e62')]);
    const n = fbm(64 + ri(rnd, 999));
    c.each((x, y) => tone(0.45 + (n(x, y) - 0.5) * 0.45));
    for (const s of seeds(rnd, 7, 4)) {
      const x = Math.floor(s.x), y = Math.floor(s.y);
      c.set(x, y, tone(0.95)); c.set(x + 1, y, tone(0.75)); c.set(x, y + 1, tone(0.7));
      c.set(x + 1, y + 1, tone(0.2)); c.set(x + 2, y + 1, tone(0.1)); c.set(x + 1, y + 2, tone(0.1));
    }
    for (let i = 0; i < 4; i++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, mix(c.get(x, y), hex('#5a3420'), 0.55)); }
  };
  defs.rampe_fer_forge = { side: wrought, top: wrought };

  // --- Verre trempé ---------------------------------------------------------------------------------

  /**
   * Panneau de verre vu de face. Reflets du ciel en deux diagonales (l'une large et franche, l'autre
   * fine), qui se raccordent d'un bloc à l'autre. Le corps du verre est un voile (`veil`, opacité lue
   * par le shader comme une trame d'écran : 0,55 = un pixel d'écran sur quatre, 0,62 = un sur deux,
   * 0,7 = trois sur quatre) : on voit à travers, teinté. `frost` : grain du verre sablé.
   */
  const glassFace = (o) => (c, rnd) => {
    const n = tileNoise(66 + ri(rnd, 99), 1), m = tileNoise(67 + ri(rnd, 99), 4);
    c.each((x, y) => mul(o.tint, 0.94 + (n(x, y) - 0.5) * (o.frost ? 0.2 : 0.06) + (m(x, y) - 0.5) * 0.08));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) c.setA(x, y, o.veil);
    // Reflets : diagonales continues d'une tuile à l'autre (x + y constant modulo 16), pleines.
    const put = (x, y, p) => { c.set(x, y, p); c.setA(x, y, 0.8); };
    const a = ri(rnd, 16);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const s = W(x + y - a);
      if (s === 0 || s === 1) { if (W(y * 7 + x) % 6 !== 0) put(x, y, mix(o.tint, o.glint, s === 0 ? 0.85 : 0.6)); }
      else if (s === 4 && (x + 2 * y) % 3 !== 0) put(x, y, mix(o.tint, o.glint, 0.5));
    }
  };
  /** Chant du verre trempé : plein, vert d'eau (le fer du verre), plus sombre au cœur. */
  const glassEdge = (o) => (c) => {
    c.each((x, y) => mul(o.edge, (x + y) % 5 === 0 ? 1.12 : 0.94));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) c.setA(x, y, 0.8);
  };
  const GLASS = {
    verre_clair: { tint: hex('#d8eef2'), glint: hex('#ffffff'), edge: hex('#6fae9c'), veil: 0.55 },
    verre_fume: { tint: hex('#1c2024'), glint: hex('#9aa6ae'), edge: hex('#1e2422'), veil: 0.62 },
    verre_givre: { tint: hex('#eef3f2'), glint: hex('#ffffff'), edge: hex('#9cc8bc'), veil: 0.7, frost: true },
    verre_led: { tint: hex('#c8eef8'), glint: hex('#ffffff'), edge: hex('#78c4d4'), veil: 0.55 },
  };
  for (const [k, o] of Object.entries(GLASS)) defs[`rampe_${k}`] = { side: glassFace(o), top: glassEdge(o) };

  return { defs };
}
