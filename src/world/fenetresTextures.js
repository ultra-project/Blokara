// Textures peintes des fenêtres et ouvertures (voir world/fenetres.js) : portes vitrées et coulissantes,
// rideaux, stores, rebords de fenêtre, jardinières, et les matières communes de leurs pièces (laiton,
// fer noir, cordon, aluminium, terreau).
//
// Même atlas et mêmes règles que blockTextures.js : tuiles de 16 × 16, ligne 0 en haut, rôles top / side /
// bottom / front. Pour une porte : « dessus » = moitié haute, « dessous » = moitié basse, « côté » = chant ;
// une porte coulissante a aussi « face avant », la moitié basse en miroir (poignée de l'autre côté).
//
// Verre : alpha 0,52 à 0,74 = voile tramé par le shader (0,55 clair : un pixel d'écran sur quatre ;
// 0,62 : un sur deux ; 0,7 givré : trois sur quatre) ; 0,8 = reflet plein sans ombre portée ; < 0,5 ajouré.
// Les reflets du ciel courent en diagonale (x + y constant) et se raccordent d'une moitié de porte à
// l'autre, d'une porte à sa voisine.

export function fenetresTextures(T) {
  const { hex, mix, mul, ramp, tileNoise, fbm, seeds, marble, fineRock } = T;
  const W = (v) => ((v % 16) + 16) % 16;
  const WHITE = [1, 1, 1];
  const ri = (rnd, n) => Math.floor(rnd() * n);
  const hashN = (a, b, c = 0) => {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const gray = (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [l, l, l]; };
  const sat = (c, s) => mix(gray(c), c, s);
  /** Cinq tons autour d'une couleur : ombres plus saturées, clairs un peu délavés. */
  const tonesOf = (col, s = 1) => [
    sat(mul(col, 1 - 0.45 * s), 1.18), sat(mul(col, 1 - 0.22 * s), 1.08), col,
    sat(mix(col, WHITE, 0.12 * s), 0.96), sat(mix(col, WHITE, 0.28 * s), 0.9),
  ];
  const defs = {};
  const extra = {};
  const flip = (painter) => (c, rnd) => {
    // Miroir gauche-droite d'une tuile (porte coulissante : poignée de l'autre côté).
    painter(c, rnd);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
      const a = c.get(x, y), b = c.get(15 - x, y), aa = c.getA(x, y), ba = c.getA(15 - x, y);
      c.set(x, y, b); c.set(15 - x, y, a); c.setA(x, y, ba); c.setA(15 - x, y, aa);
    }
  };

  // --- Bois, métal, verre : pixels de base ---------------------------------------------------------------

  /** Bois de fil : veines le long de `vertical` (montants) ou de x (traverses), pores, ton par pièce. */
  const wood = (tones, seed) => {
    const tone = ramp(tones);
    const n = tileNoise(seed, 8), f = tileNoise(seed + 1, 1);
    return (x, y, vertical = true, piece = 0) => {
      const a = vertical ? x : y, b = vertical ? y : x;
      const vein = Math.sin((a + n(x, y) * 3) * 2.1 + piece * 1.7);
      const late = vein > 0.75 ? -0.22 : vein < -0.8 ? 0.1 : 0;
      const pore = hashN(a, b >> 1, seed) > 0.93 ? -0.16 : 0;
      return tone(0.52 + late + pore + (f(x, y) - 0.5) * 0.12 + (hashN(piece, seed, 9) - 0.5) * 0.12);
    };
  };
  /** Métal brossé ou laqué : tons, rayures fines dans le sens `vertical`, reflet doux. */
  const metal = (tones, seed, brushed = 0.08) => {
    const tone = ramp(tones);
    const g = tileNoise(seed, 1);
    return (x, y, vertical = true, light = 0) => {
      const line = vertical ? hashN(x, seed, 3) : hashN(y, seed, 4);
      return tone(0.5 + light + (line - 0.5) * brushed * 2 + (g(x, y) - 0.5) * 0.05);
    };
  };
  /**
   * Pixel de verre en (x, y) : teinte, voile (opacité tramée) et reflets du ciel. `phase` cale la
   * diagonale ; les reflets se raccordent d'une tuile à l'autre.
   */
  const glass = (o) => (c, x, y, phase = 3) => {
    const s = W(x + y - phase);
    let col = mul(o.tint, 0.96 + (hashN(x, y, 77) - 0.5) * (o.frost ? 0.14 : 0.04));
    let a = o.veil;
    if (s === 0 || s === 1) { if (W(y * 7 + x) % 6 !== 0) { col = mix(o.tint, o.glint, s === 0 ? 0.85 : 0.6); a = 0.8; } } else if (s === 5 && (x + 2 * y) % 3 !== 0) { col = mix(o.tint, o.glint, 0.5); a = 0.8; }
    c.set(x, y, col); c.setA(x, y, a);
  };
  const CLEAR = { tint: hex('#d6ecee'), glint: hex('#ffffff'), veil: 0.55 };
  const GREY = { tint: hex('#c4d0d2'), glint: hex('#f4fbff'), veil: 0.55 };
  const FROST = { tint: hex('#e8eef0'), glint: hex('#ffffff'), veil: 0.7, frost: true };
  const BRASS = [hex('#4a3412'), hex('#8a6524'), hex('#c49a42'), hex('#e6c46c'), hex('#fff0b4')];
  const CHROME = [hex('#3c4044'), hex('#71777c'), hex('#b4babe'), hex('#dfe3e6'), hex('#ffffff')];
  /** Pixel opaque (efface le voile de verre éventuel). */
  const put = (c, x, y, col) => { c.set(x, y, col); c.setA(x, y, 1); };

  // --- Portes vitrées (battantes) ------------------------------------------------------------------------

  const OAK = [hex('#4f3520'), hex('#7a5532'), hex('#a27748'), hex('#c49a64'), hex('#dcbc88')];
  const WHITE_LACQUER = [hex('#a9a69e'), hex('#cfccc4'), hex('#e6e3dc'), hex('#f3f1ec'), hex('#ffffff')];
  const BLACK_STEEL = [hex('#0b0b0c'), hex('#161718'), hex('#212224'), hex('#323438'), hex('#4d5054')];
  const ANTHRACITE = [hex('#1a1c1f'), hex('#26292d'), hex('#33373b'), hex('#454a4f'), hex('#62686e')];
  const LIGHT_OAK = [hex('#7a5a36'), hex('#a8834f'), hex('#c8a26a'), hex('#dcbd88'), hex('#ecd6aa')];

  /**
   * Porte-fenêtre en chêne : montants et traverses de chêne, petits-bois qui partagent la vitre en
   * carreaux (deux colonnes, cinq rangs sur toute la porte), soubassement mouluré en bas, béquille de
   * laiton. `part` : 'upper', 'lower' ou 'edge'.
   */
  const oakFrenchDoor = (part) => (c) => {
    const px = wood(OAK, 301);
    const g = glass(CLEAR);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, px(x, y, true, 0)); continue; }
      const stile = x <= 1 || x >= 14, mull = x === 7 || x === 8;
      const rail = part === 'upper' ? y <= 1 || y === 6 || y === 11 : y === 0 || y === 5 || y >= 10;
      if (stile) { put(c, x, y, mul(px(x, y, true, x < 8 ? 1 : 2), x === 0 || x === 14 ? 1.08 : x === 15 || x === 1 ? 0.86 : 1)); continue; }
      if (rail || mull) {
        // Petits-bois et traverses : arête éclairée en haut à gauche, ombre en bas à droite.
        let k = 1;
        if (mull) k = x === 7 ? 1.1 : 0.84;
        else if (part === 'upper' ? y === 0 || y === 6 || y === 11 : y === 0 || y === 5 || y === 10) k = 1.1;
        put(c, x, y, mul(px(x, y, mull, mull ? 3 : 4 + y), k));
        continue;
      }
      g(c, x, y, 5);
      // Ombre du bois sur la vitre, contre le haut et la gauche de chaque carreau.
      const topEdge = part === 'upper' ? y === 2 || y === 7 || y === 12 : y === 1 || y === 6;
      if (topEdge || x === 2 || x === 9) c.set(x, y, mul(c.get(x, y), 0.8));
    }
    if (part === 'lower') {
      // Soubassement : panneau à plates-bandes (cadre en creux, table bombée).
      for (let y = 11; y <= 14; y++) for (let x = 3; x <= 12; x++) {
        const edge = y === 11 || x === 3 ? 0.78 : y === 14 || x === 12 ? 1.14 : 1.02;
        put(c, x, y, mul(px(x, y, false, 11), edge));
      }
      // Béquille de laiton sur le montant droit : rosace et poignée.
      const brass = ramp(BRASS);
      put(c, 15, 1, brass(0.55)); put(c, 15, 3, brass(0.4));
      put(c, 14, 2, brass(0.95)); put(c, 15, 2, brass(0.8)); put(c, 13, 2, brass(0.7)); put(c, 13, 3, brass(0.25));
    }
  };

  /** Porte d'atelier : acier noir, quadrillage de fers en T, vitres claires, poignée bâton. */
  const steelDoor = (part) => (c) => {
    const m = metal(BLACK_STEEL, 311, 0.12);
    const g = glass(GREY);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, m(x, y, true, (x + y) % 7 === 0 ? 0.2 : 0)); continue; }
      const frame = x <= 1 || x >= 14 || (part === 'upper' ? y <= 1 : y >= 14);
      const bar = x === 5 || x === 10 || y === 5 || y === 10;
      if (frame) { put(c, x, y, m(x, y, x <= 1 || x >= 14, x === 0 || (part === 'upper' && y === 0) ? 0.25 : x === 15 ? -0.2 : 0)); continue; }
      if (bar) { put(c, x, y, m(x, y, x === 5 || x === 10, (y === 5 || y === 10) && x !== 5 && x !== 10 ? 0.18 : 0.06)); continue; }
      g(c, x, y, 7);
      if (x === 2 || x === 6 || x === 11 || y === 6 || y === 11 || (part === 'upper' && y === 2)) c.set(x, y, mul(c.get(x, y), 0.78));
    }
    if (part !== 'edge') {
      // Points de soudure aux croisées des fers.
      for (const [x, y] of [[5, 5], [10, 5], [5, 10], [10, 10]]) put(c, x, y, m(x, y, true, 0.3));
    }
    if (part === 'lower') {
      // Poignée bâton : barre ronde verticale sur deux pattes, du côté de la serrure.
      for (let y = 0; y <= 7; y++) { put(c, 12, y, m(12, y, true, y === 0 || y === 7 ? -0.1 : 0.32)); put(c, 13, y, m(13, y, true, -0.25)); }
      put(c, 11, 0, m(11, 0, true, 0.1)); put(c, 11, 7, m(11, 7, true, 0.1));
    }
  };

  /**
   * Porte en verre trempé, sans cadre : la tranche verte du verre sur le pourtour, pentures et serrure en
   * inox brossé aux coins, bande dépolie à hauteur des yeux, longue poignée tubulaire en inox.
   */
  const temperedDoor = (part) => (c) => {
    const g = glass({ tint: hex('#d2ece8'), glint: hex('#ffffff'), veil: 0.55 });
    const inox = metal(CHROME, 321, 0.1);
    const edge = hex('#7fb8a6');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      // Chant : vert d'eau, plus profond au cœur de l'épaisseur, rayé par le polissage.
      if (part === 'edge') { c.set(x, y, mul(edge, (x === 7 || x === 8 ? 0.78 : 0.94) + (hashN(x, y, 41) - 0.5) * 0.16 + ((x + y) % 5 === 0 ? 0.14 : 0))); c.setA(x, y, 0.8); continue; }
      g(c, x, y, 1);
      if (x === 0 || x === 15 || (part === 'upper' && y === 0) || (part === 'lower' && y === 15)) { c.set(x, y, mix(edge, WHITE, (x + y) % 4 === 0 ? 0.3 : 0)); c.setA(x, y, 0.8); }
    }
    if (part === 'edge') return;
    // Ferrures : platines d'inox (bord sombre, vis) en haut et en bas, côté gonds ; serrure en bas.
    const plate = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const rim = x === x0 || y === y0 ? 0.25 : x === x1 || y === y1 ? -0.25 : 0;
        put(c, x, y, inox(x, y, false, rim));
      }
      put(c, (x0 + x1) >> 1, (y0 + y1) >> 1, inox(0, 0, false, -0.45));
    };
    if (part === 'upper') {
      plate(0, 0, 3, 2);
      // Bande dépolie (vitrophanie) : pointillé blanc à hauteur des yeux.
      for (let x = 1; x <= 14; x++) for (const y of [9, 10]) {
        if ((x + y) % 2 === 0 || y === 9) { c.set(x, y, hex('#f4f8f8')); c.setA(x, y, 0.7); }
      }
    } else {
      plate(0, 13, 3, 15);
      plate(11, 12, 15, 15);
    }
    // Poignée : tube d'inox vertical, deux entretoises.
    const ys = part === 'upper' ? [6, 15] : [0, 8];
    for (let y = ys[0]; y <= ys[1]; y++) { put(c, 12, y, inox(12, y, true, 0.32)); put(c, 13, y, inox(13, y, true, -0.12)); }
    put(c, 11, part === 'upper' ? 6 : 8, inox(11, 0, true, -0.3));
  };

  /** Porte vitrée givrée : cadre laqué blanc, verre sablé barré de trois filets clairs, bouton chromé. */
  const frostedDoor = (part) => (c) => {
    const lac = metal(WHITE_LACQUER, 331, 0.03);
    const g = glass(FROST);
    const clearLine = (y) => (part === 'upper' ? y === 5 || y === 10 : y === 3);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, lac(x, y, true, x === 7 || x === 8 ? -0.3 : (hashN(x, y >> 2, 3) - 0.5) * 0.22)); continue; }
      const frame = x <= 1 || x >= 14 || (part === 'upper' ? y <= 1 : y >= 12);
      if (frame) { put(c, x, y, lac(x, y, true, x === 0 || (part === 'upper' && y === 0) ? 0.2 : x === 15 || (part === 'lower' && y === 15) ? -0.18 : x === 1 || x === 14 ? -0.06 : 0)); continue; }
      g(c, x, y, 9);
      if (clearLine(y)) { c.set(x, y, mix(FROST.tint, hex('#9fb4b8'), 0.45)); c.setA(x, y, 0.55); }
      if (x === 2 || (part === 'upper' && y === 2)) c.set(x, y, mul(c.get(x, y), 0.82));
    }
    if (part === 'lower') {
      // Moulure du soubassement, bouton de porte chromé.
      for (let x = 3; x <= 12; x++) { put(c, x, 13, lac(x, 13, false, -0.15)); put(c, x, 14, lac(x, 14, false, 0.12)); }
      const ch = ramp(CHROME);
      put(c, 12, 1, ch(0.9)); put(c, 13, 1, ch(0.6)); put(c, 12, 2, ch(0.55)); put(c, 13, 2, ch(0.2)); put(c, 14, 1, ch(0.35));
    }
  };

  const door = (painter) => ({ top: painter('upper'), bottom: painter('lower'), side: painter('edge'), door: true, norm: false });
  defs.porte_vitree_chene = door(oakFrenchDoor);
  defs.porte_vitree_acier = door(steelDoor);
  defs.porte_verre_trempe = door(temperedDoor);
  defs.porte_vitree_givree = door(frostedDoor);

  // --- Portes coulissantes ---------------------------------------------------------------------------------
  // « dessous » : poignée cuvette sur le montant gauche (bord d'attaque), « face avant » : son miroir.

  /** Baie coulissante : aluminium anthracite, verre clair, poignée cuvette encastrée dans le montant. */
  const slidingGlass = (part) => (c) => {
    const alu = metal(ANTHRACITE, 341, 0.1);
    const g = glass(CLEAR);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, alu(x, y, true, x === 7 || x === 8 ? -0.3 : 0)); continue; }
      const frame = x <= 1 || x >= 14 || (part === 'upper' ? y <= 2 : y >= 13);
      if (frame) {
        const l = x === 0 || x === 14 || (part === 'upper' && y === 0) || (part === 'lower' && y === 13) ? 0.22 : x === 15 || x === 1 || (part === 'lower' && y === 15) ? -0.16 : 0;
        put(c, x, y, alu(x, y, x <= 1 || x >= 14, l));
        continue;
      }
      g(c, x, y, 11);
      // Joint noir du vitrage tout autour.
      if (x === 2 || x === 13 || (part === 'upper' && y === 3) || (part === 'lower' && y === 12)) put(c, x, y, hex('#0c0d0e'));
    }
    if (part === 'lower') {
      // Cuvette : creux sombre cerclé d'alu clair, du haut à mi-hauteur de la moitié basse.
      for (let y = 0; y <= 5; y++) { put(c, 0, y, alu(0, y, true, 0.3)); put(c, 1, y, y === 0 || y === 5 ? alu(1, y, true, 0.3) : hex('#0a0a0b')); }
    }
  };
  /** Porte à galandage en chêne : lames verticales à joint creux, cuvette de laiton sur le chant d'attaque. */
  const slidingWood = (part) => (c) => {
    const px = wood(OAK, 351);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, px(x, y, true, 7)); continue; }
      const board = x >> 2, lx = x & 3;
      let k = lx === 0 ? 1.1 : lx === 3 ? 0.62 : 1;
      if (part === 'upper' && y === 0) k *= 1.08;
      if (part === 'lower' && y === 15) k *= 0.86;
      put(c, x, y, mul(px(x, y, true, board + 20), k));
    }
    if (part === 'lower') {
      const brass = ramp(BRASS);
      for (let y = 1; y <= 4; y++) { put(c, 1, y, y === 1 || y === 4 ? brass(0.85) : brass(0.15)); put(c, 2, y, y === 1 || y === 4 ? brass(0.6) : hex('#1c140a')); }
      put(c, 0, 2, brass(0.5)); put(c, 0, 3, brass(0.4));
    }
  };
  /** Coulissante givrée : chêne clair, verre sablé à bandes claires horizontales, cuvette noire. */
  const slidingFrost = (part) => (c) => {
    const px = wood(LIGHT_OAK, 361);
    const g = glass(FROST);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (part === 'edge') { put(c, x, y, px(x, y, true, 3)); continue; }
      const frame = x <= 1 || x >= 14 || (part === 'upper' ? y <= 1 : y >= 14);
      if (frame) { put(c, x, y, mul(px(x, y, x <= 1 || x >= 14, x < 8 ? 1 : 2), x === 0 || x === 14 ? 1.08 : x === 15 || x === 1 ? 0.86 : 1)); continue; }
      // Traverses fines de chêne qui partagent la vitre en bandes, à la japonaise.
      if (y === 5 || y === 10) { put(c, x, y, mul(px(x, y, false, 9 + y), y === 5 ? 1.05 : 0.95)); continue; }
      g(c, x, y, 13);
      if (y === 7 || y === 12 || (part === 'upper' && y === 3)) { c.set(x, y, mix(FROST.tint, hex('#a6babc'), 0.4)); c.setA(x, y, 0.55); }
      if (x === 2) c.set(x, y, mul(c.get(x, y), 0.84));
    }
    if (part === 'lower') for (let y = 1; y <= 4; y++) { put(c, 1, y, hex(y === 1 || y === 4 ? '#5a5c5e' : '#101112')); put(c, 0, y, hex('#3e4042')); }
  };
  const sliding = (painter) => ({ top: painter('upper'), bottom: painter('lower'), front: flip(painter('lower')), side: painter('edge'), door: true, norm: false });
  defs.porte_coulissante_verre = sliding(slidingGlass);
  defs.porte_coulissante_bois = sliding(slidingWood);
  defs.porte_coulissante_givree = sliding(slidingFrost);

  // --- Rideaux ---------------------------------------------------------------------------------------------

  /**
   * Toile de rideau. Lin : trame visible, flammes (fils plus épais) en travers ; velours : poil couché en
   * longues traînées verticales plus claires ou plus sombres selon le sens du poil ; coton : sergé en
   * diagonale ; occultant : serré et mat ; voilage : voile transparent rayé de fils plus denses.
   */
  const fabric = (col, kind, seed) => (c, rnd) => {
    const tone = ramp(tonesOf(hex(col), kind === 'velvet' ? 1.25 : 0.8));
    const sd = seed + ri(rnd, 97);
    const n = tileNoise(sd, 8), g = tileNoise(sd + 1, 1), v = tileNoise(sd + 2, 4);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let t = 0.5 + (n(x, y) - 0.5) * 0.18;
      if (kind === 'linen') {
        t += ((x + y) % 2 ? 0.04 : -0.04) + (hashN(x, sd, 1) - 0.5) * 0.14;
        if (hashN(y, x >> 2, sd) > 0.86) t += hashN(y, sd, 3) > 0.5 ? 0.16 : -0.14; // flamme du fil
      } else if (kind === 'velvet') {
        const pile = (hashN(x, sd, 5) - 0.5) * 0.5 + (v(x * 4, y * 0.5) - 0.5) * 0.45;
        t += pile + (g(x, y) - 0.5) * 0.08;
        if (hashN(x, y >> 2, sd + 9) > 0.93) t += 0.3; // reflet du poil
      } else if (kind === 'cotton') {
        t += (W(x + y) % 4 < 2 ? 0.07 : -0.07) + (g(x, y) - 0.5) * 0.16 + (hashN(x >> 1, y, sd) - 0.5) * 0.1;
      } else if (kind === 'blackout') {
        t += (g(x, y) - 0.5) * 0.2 + ((x + 2 * y) % 3 === 0 ? -0.08 : 0.03) + (hashN(y, sd, 6) - 0.5) * 0.12;
      } else {
        // Voilage : fils de chaîne plus ou moins serrés, plis de repassage à peine marqués.
        t += (g(x, y) - 0.5) * 0.16 + (hashN(x, sd, 8) - 0.5) * 0.2 - 0.12;
      }
      c.set(x, y, tone(t));
      if (kind === 'voile') {
        // Voile : on voit au travers ; rayures de fils serrés tous les 4 pixels, ourlet de trame.
        const dense = x % 4 === 1 || hashN(x, y >> 3, sd) > 0.94;
        c.setA(x, y, dense ? 0.62 : 0.55);
        if (dense) c.set(x, y, tone(t + 0.15));
      }
    }
  };
  const CURTAINS = {
    blanc: ['#f2f0ea', 'voile'], lin: ['#cbbb9b', 'linen'], gris: ['#4a4d52', 'blackout'], bleu: ['#3f6390', 'linen'],
    vert: ['#1f5e4a', 'velvet'], rouge: ['#7c1f2c', 'velvet'], jaune: ['#c99628', 'cotton'], rose: ['#d4999a', 'cotton'],
    violet: ['#56294d', 'velvet'], orange: ['#b8603a', 'linen'],
  };
  let cs = 400;
  for (const [k, [col, kind]] of Object.entries(CURTAINS)) {
    const p = fabric(col, kind, cs += 7);
    defs[`rideau_${k}`] = { top: p, side: p, norm: false };
  }

  // --- Stores ----------------------------------------------------------------------------------------------

  /** Lames d'un store vénitien : une ligne de la tuile par lame, brossage en long, bord bombé éclairé. */
  const slats = (tones, seed, woody = false) => (c) => {
    const tone = ramp(tones);
    const grain = wood(tones, seed);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = hashN(y, seed, 1);
      const t = 0.5 + (row - 0.5) * 0.2 + (hashN(x >> 1, y, seed) - 0.5) * 0.16 + (y % 2 === 0 ? 0.1 : -0.08);
      put(c, x, y, woody ? mul(grain(x, y, false, y), y % 2 === 0 ? 1.06 : 0.94) : tone(t));
    }
  };
  /** Caisson et barre de charge : profil plié, rainure sombre au milieu, arête claire en haut. */
  const headrail = (tones, seed, woody = false) => (c) => {
    const tone = ramp(tones);
    const grain = wood(tones, seed);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const k = y % 4 === 0 ? 1.12 : y % 4 === 2 ? 0.8 : 1;
      put(c, x, y, mul(woody ? grain(x, y, false, 4) : tone(0.5 + (hashN(x, y, seed) - 0.5) * 0.06), k));
    }
  };
  /** Toile d'un store enrouleur : trame fine (screen) ; `veil` : un peu de jour passe au travers. */
  const screen = (col, seed, veil = 1) => (c) => {
    const tone = ramp(tonesOf(hex(col), 0.7));
    const g = tileNoise(seed, 1), n = tileNoise(seed + 1, 8);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const weave = (x % 2) ^ (y % 2) ? 0.05 : -0.05;
      c.set(x, y, tone(0.5 + weave * 1.6 + (g(x, y) - 0.5) * 0.18 + (n(x, y) - 0.5) * 0.2 + (hashN(y, seed, 2) > 0.85 ? 0.1 : 0)));
      c.setA(x, y, veil < 1 && (x % 2 === 0 && y % 2 === 0) ? veil : 1);
    }
  };
  /** Store en bambou : baguettes fendues couchées (nœuds plus sombres), jour entre elles, fils de coton. */
  const bamboo = (c) => {
    const tone = ramp([hex('#5c4a24'), hex('#8f7638'), hex('#b8994e'), hex('#d4b870'), hex('#eedc9e')]);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y % 3 === 2) { c.set(x, y, tone(0.15)); c.setA(x, y, 0.55); continue; }
      const node = W(x + Math.floor(hashN(y, 3) * 16)) % 9 === 0;
      const t = (y % 3 === 0 ? 0.62 : 0.45) + (hashN(x >> 2, y, 7) - 0.5) * 0.14 + (node ? -0.3 : 0);
      put(c, x, y, tone(t));
    }
    // Fils de coton qui tiennent les baguettes.
    for (let y = 0; y < 16; y++) for (const x of [3, 12]) put(c, x, y, hex(y % 3 === 2 ? '#b8ad94' : '#e2d9c4'));
  };
  const ALU_WHITE = [hex('#a8a8a2'), hex('#cfcfca'), hex('#e6e6e1'), hex('#f2f2ee'), hex('#ffffff')];
  const WALNUT = [hex('#2e1d12'), hex('#4b3020'), hex('#6a4630'), hex('#8a6244'), hex('#aa8262')];
  defs.store_venitien_blanc = { side: slats(ALU_WHITE, 501), top: slats(ALU_WHITE, 501), front: headrail(ALU_WHITE, 502), norm: false };
  defs.store_venitien_bois = { side: slats(WALNUT, 511, true), top: slats(WALNUT, 511, true), front: headrail(WALNUT, 512, true), norm: false };
  defs.store_enrouleur_lin = { side: screen('#d8cdb2', 521, 0.7), top: screen('#d8cdb2', 521, 0.7), norm: false };
  defs.store_enrouleur_gris = { side: screen('#3d4044', 531), top: screen('#3d4044', 531), norm: false };
  defs.store_bambou = { side: bamboo, top: bamboo, norm: false };

  // --- Rebords de fenêtre ----------------------------------------------------------------------------------

  /** Calcaire tendre : grain fin, coquilles fossiles, piqûres sur le dessus exposé à la pluie. */
  const limestone = (top) => (c, rnd) => {
    fineRock({ seed: 541, tones: [hex('#a89c80'), hex('#c2b698'), hex('#d4c9ae'), hex('#e2d9c2'), hex('#f0e9d8')],
      clasts: [{ n: 5, c: hex('#bfae8a'), size: 2, shadow: true }, { n: 6, c: hex('#efe6d0'), size: 1 }] })(c, rnd);
    if (top) for (let k = 0; k < 9; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.shade(x, y, 0.78); }
  };
  /** Ardoise : feuillets en lignes fines, satiné, quelques reflets de mica. */
  const slate = (c, rnd) => {
    const tone = ramp([hex('#22272c'), hex('#2f353b'), hex('#3c4349'), hex('#4b535a'), hex('#66707a')]);
    const n = tileNoise(551 + ri(rnd, 99), 8), g = tileNoise(552, 1);
    c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.3 + (g(x, y) - 0.5) * 0.1 + (hashN(y, 551) > 0.8 ? -0.12 : 0)));
    for (let k = 0; k < 5; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.95));
  };
  /** Briques posées de chant : boutisses de 3 pixels, joint de mortier, cuissons inégales. */
  const rowlock = (c) => {
    const tone = ramp([hex('#5a2416'), hex('#7c3422'), hex('#984630'), hex('#b05a3a'), hex('#cc7c58')]);
    const mortar = ramp([hex('#9a948a'), hex('#bab4a8'), hex('#d2ccc0')]);
    const g = tileNoise(561, 1);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x % 4 === 3) { put(c, x, y, mortar(0.4 + (g(x, y) - 0.5) * 0.5)); continue; }
      const b = x >> 2;
      const t = 0.45 + (hashN(b, 561) - 0.5) * 0.4 + (g(x, y) - 0.5) * 0.18 + (x % 4 === 0 ? 0.1 : x % 4 === 2 ? -0.08 : 0);
      put(c, x, y, tone(t));
    }
  };
  const oakSill = (c) => { const px = wood(OAK, 571); c.each((x, y) => mul(px(x, y, false, y >> 3), y % 8 === 0 ? 1.06 : 1)); };
  defs.rebord_pierre = { top: limestone(true), side: limestone(false), norm: false };
  defs.rebord_marbre = { top: marble({ seed: 581, tones: [hex('#c9cac8'), hex('#dfe0dd'), hex('#ecece9'), hex('#f7f7f4')], vein: hex('#7d838a') }), norm: false };
  defs.rebord_marbre.side = defs.rebord_marbre.top;
  defs.rebord_chene = { top: oakSill, side: oakSill, norm: false };
  defs.rebord_brique = { top: rowlock, side: rowlock, norm: false };
  defs.rebord_ardoise = { top: slate, side: slate, norm: false };

  // --- Jardinières -----------------------------------------------------------------------------------------

  /** Cèdre rouge : lames de 3 pixels couchées, joint sombre, grisaille de l'intempérie par endroits. */
  const cedarBoards = (c) => {
    const px = wood([hex('#4a2617'), hex('#73402a'), hex('#9a5b3c'), hex('#b8784f'), hex('#d29a70')], 601);
    c.each((x, y) => (y % 3 === 2 ? mul(px(x, y, false, y), 0.55) : mul(px(x, y, false, Math.floor(y / 3)), y % 3 === 0 ? 1.08 : 1)));
  };
  const cedarPost = (c) => { const px = wood([hex('#3a1e12'), hex('#5c331f'), hex('#7d4a2f'), hex('#9c6644'), hex('#b8845e')], 602); c.each((x, y) => px(x, y, true, 1)); };
  /** Terre cuite : tournassage horizontal, mouchetures, salpêtre blanc qui remonte du pied. */
  const terracotta = (c, rnd) => {
    const tone = ramp([hex('#6e2e18'), hex('#94422a'), hex('#b45c3c'), hex('#c87452'), hex('#dc9a78')]);
    const n = fbm(611 + ri(rnd, 99)), g = tileNoise(612, 1);
    c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.4 + (g(x, y) - 0.5) * 0.14 + (y % 3 === 0 ? 0.06 : 0)));
    for (let k = 0; k < 10; k++) { const x = ri(rnd, 16), y = 11 + ri(rnd, 5); c.set(x, y, mix(c.get(x, y), hex('#e6dcc8'), 0.55)); }
    for (let k = 0; k < 6; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.1));
  };
  /** Zinc : gris bleuté mat, nuages de patine plus claire, reflets de soudure. */
  const zinc = (c, rnd) => {
    const tone = ramp([hex('#4f575c'), hex('#6c767c'), hex('#879198'), hex('#a0aab0'), hex('#c4ccd0')]);
    const n = fbm(621 + ri(rnd, 99)), g = tileNoise(622, 1);
    c.each((x, y) => tone(0.5 + (n(x, y) - 0.5) * 0.5 + (g(x, y) - 0.5) * 0.08));
    for (let k = 0; k < 4; k++) c.set(ri(rnd, 16), ri(rnd, 16), tone(0.95));
  };
  /** Pierre reconstituée : ciment clair, gravillons apparents. */
  const castStone = fineRock({ seed: 631, tones: [hex('#8c877c'), hex('#a8a296'), hex('#bdb7aa'), hex('#cfcabe'), hex('#e2ded4')],
    clasts: [{ n: 10, c: hex('#7a746a'), size: 1 }, { n: 8, c: hex('#e8e4da'), size: 1 }, { n: 3, c: hex('#a0907a'), size: 2, shadow: true }] });
  defs.jardiniere_bois = { side: cedarBoards, top: cedarBoards, front: cedarPost, norm: false };
  defs.jardiniere_terre_cuite = { side: terracotta, top: terracotta, norm: false };
  defs.jardiniere_zinc = { side: zinc, top: zinc, norm: false };
  defs.jardiniere_pierre = { side: castStone, top: castStone, norm: false };

  // --- Matières communes ------------------------------------------------------------------------------------

  const polished = (tones, seed, rough = 0.05) => (c, rnd) => {
    const tone = ramp(tones);
    const g = tileNoise(seed + ri(rnd, 9), 1), n = tileNoise(seed + 1, 4);
    c.each((x, y) => tone(0.5 + (g(x, y) - 0.5) * rough * 2 + (n(x, y) - 0.5) * 0.2 + (y % 4 === 1 ? 0.22 : y % 4 === 3 ? -0.18 : 0)));
  };
  extra.fen_laiton = { side: polished(BRASS, 701), top: polished(BRASS, 701), norm: false };
  extra.fen_fer_noir = { side: polished([hex('#08080a'), hex('#121315'), hex('#1d1e21'), hex('#2c2e32'), hex('#4a4d52')], 711, 0.12), norm: false };
  extra.fen_fer_noir.top = extra.fen_fer_noir.side;
  const cord = (c) => {
    const tone = ramp([hex('#9a9080'), hex('#c2b8a4'), hex('#ddd4c2'), hex('#eee8da'), hex('#faf6ee')]);
    c.each((x, y) => tone(W(x + y) % 3 === 0 ? 0.3 : 0.65 + hashN(x, y, 721) * 0.2));
  };
  extra.fen_cordon = { side: cord, top: cord, norm: false };
  extra.fen_alu = { side: polished([hex('#6c7074'), hex('#94989c'), hex('#b4b8bb'), hex('#cdd0d2'), hex('#eef0f1')], 731, 0.08), norm: false };
  extra.fen_alu.top = extra.fen_alu.side;
  /** Terreau : humus sombre, grumeaux, perlite blanche, éclats d'écorce. */
  const soil = (c, rnd) => {
    const tone = ramp([hex('#1a110a'), hex('#2a1c10'), hex('#3b2a1c'), hex('#4e3a28'), hex('#66503a')]);
    const n = tileNoise(741 + ri(rnd, 99), 2), g = tileNoise(742, 1);
    c.each((x, y) => tone(0.45 + (n(x, y) - 0.5) * 0.6 + (g(x, y) - 0.5) * 0.3));
    for (const s of seeds(rnd, 6, 3)) c.set(Math.floor(s.x), Math.floor(s.y), hex(s.r > 0.5 ? '#e8e6e0' : '#c8c4bc'));
    for (let k = 0; k < 4; k++) { const x = ri(rnd, 16), y = ri(rnd, 16); c.set(x, y, hex('#6a3e22')); c.set(x + 1, y, hex('#4e2c18')); }
  };
  extra.fen_terreau = { top: soil, side: soil, norm: false };

  return { defs, extra };
}
