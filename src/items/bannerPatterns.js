// Motifs de bannière : la toile fait 14 × 26 pixels carrés (1/16 de bloc chacun), et chaque couche
// est une teinture posée à travers un motif. Module pur (sans DOM ni Three.js) : il sert à l'écran du
// métier à tisser, aux icônes (y compris dans les workers) et au rendu des bannières posées.
//
//  - Motifs simples : toujours proposés au métier (bandes, croix, losange, dégradé…).
//  - Motifs à gabarit : il faut l'objet « Motif de … » dans la troisième case (il n'est pas consommé).
// Une couche vaut { p: motif, c: couleur } où la couleur est le suffixe d'un colorant (« rouge »,
// « bleu_clair »…). Une bannière en porte au plus MAX_LAYERS.

export const BANNER_W = 14;
export const BANNER_H = 26;
export const MAX_LAYERS = 6;

const CX = (BANNER_W - 1) / 2;
const CY = (BANNER_H - 1) / 2;

/** Couleurs des teintures (mêmes valeurs que les colorants de items.json). */
export const DYE_HEX = {
  blanc: '#eeeeea', orange: '#f0802a', magenta: '#c24cc0', bleu_clair: '#4ab0de', jaune: '#f8d23a',
  vert_clair: '#78c42a', rose: '#f09ab8', gris: '#4a4e52', gris_clair: '#9c9c96', cyan: '#1a8a92',
  violet: '#7a32aa', bleu: '#3a42a0', marron: '#784e2e', vert: '#566e22', rouge: '#a42a24', noir: '#1c1c22',
};
/** Couleur dite au masculin (« Croix rouge », « Pal bleu clair »). */
export const DYE_NAMES = {
  blanc: 'blanc', orange: 'orange', magenta: 'magenta', bleu_clair: 'bleu clair', jaune: 'jaune', vert_clair: 'vert clair',
  rose: 'rose', gris: 'gris', gris_clair: 'gris clair', cyan: 'cyan', violet: 'violet', bleu: 'bleu', marron: 'marron',
  vert: 'vert', rouge: 'rouge', noir: 'noir',
};
/** Suffixe de bannière (accordé au féminin) → suffixe de colorant. */
const BANNER_TO_DYE = { blanche: 'blanc', grise: 'gris', violette: 'violet', bleue: 'bleu', verte: 'vert', noire: 'noir' };
/** Couleur de teinture d'une bannière (« banniere_grise » → « gris »), ou null. */
export function bannerDye(key) {
  const m = /^banniere_(.+)$/.exec(key ?? '');
  if (!m) return null;
  const c = BANNER_TO_DYE[m[1]] ?? m[1];
  return DYE_HEX[c] ? c : null;
}

/** Dessin 12 × 12 centré sur la toile (lignes de '#' et de '.'). */
function art(rows, dy = 0) {
  const h = rows.length, w = rows[0].length;
  const x0 = Math.round(CX - (w - 1) / 2), y0 = Math.round(CY - (h - 1) / 2) + dy;
  return (x, y) => {
    const r = rows[y - y0];
    return r !== undefined && r[x - x0] === '#' ? 1 : 0;
  };
}

const diag = (x, y, flip) => {
  const u = flip ? BANNER_W - 1 - x : x;
  return Math.abs(u * (BANNER_H - 1) / (BANNER_W - 1) - y) < 3.2 ? 1 : 0;
};

/** Motifs simples (sans gabarit). Chaque motif rend 0..1 (couverture du pixel). */
export const BASIC_PATTERNS = {
  bande_haut: { name: 'Chef', f: (x, y) => (y < 9 ? 1 : 0) },
  bande_bas: { name: 'Pied', f: (x, y) => (y >= BANNER_H - 9 ? 1 : 0) },
  bande_gauche: { name: 'Flanc gauche', f: (x) => (x < 5 ? 1 : 0) },
  bande_droite: { name: 'Flanc droit', f: (x) => (x >= BANNER_W - 5 ? 1 : 0) },
  pal: { name: 'Pal', f: (x) => (x >= 5 && x < BANNER_W - 5 ? 1 : 0) },
  fasce: { name: 'Fasce', f: (x, y) => (y >= 10 && y < 16 ? 1 : 0) },
  croix: { name: 'Croix', f: (x, y) => ((x >= 5 && x < 9) || (y >= 10 && y < 15) ? 1 : 0) },
  sautoir: { name: 'Sautoir', f: (x, y) => (diag(x, y, false) || diag(x, y, true) ? 1 : 0) },
  barre: { name: 'Barre', f: (x, y) => diag(x, y, false) },
  contre_barre: { name: 'Bande', f: (x, y) => diag(x, y, true) },
  pointe: { name: 'Pointe', f: (x, y) => (y >= BANNER_H - 1 - (CX + 0.5 - Math.abs(x - CX)) * 1.4 ? 1 : 0) },
  chevron: { name: 'Chevron', f: (x, y) => { const d = y - (8 + Math.abs(x - CX) * 1.2); return d >= 0 && d < 4 ? 1 : 0; } },
  losange: { name: 'Losange', f: (x, y) => (Math.abs(x - CX) / 6 + Math.abs(y - CY) / 9.5 <= 1 ? 1 : 0) },
  rond: { name: 'Besant', f: (x, y) => ((x - CX) ** 2 + (y - CY) ** 2 <= 17 ? 1 : 0) },
  bordure: { name: 'Bordure', f: (x, y) => (x < 1 || x >= BANNER_W - 1 || y < 1 || y >= BANNER_H - 1 ? 1 : 0) },
  canton: { name: 'Canton', f: (x, y) => (x < 7 && y < 10 ? 1 : 0) },
  coupe: { name: 'Coupé', f: (x, y) => (y < 13 ? 1 : 0) },
  parti: { name: 'Parti', f: (x) => (x < 7 ? 1 : 0) },
  vergettes: { name: 'Vergettes', f: (x) => ((x >> 1) % 2 === 0 ? 1 : 0) },
  degrade: { name: 'Dégradé', f: (x, y) => Math.max(0, 1 - y / (BANNER_H * 0.85)) },
};

/** Motifs à gabarit (objets « motif_<clé> »). */
export const ITEM_PATTERNS = {
  crane: {
    name: 'Crâne',
    f: art([
      '...######...',
      '..########..',
      '.##########.',
      '.##########.',
      '.##..##..##.',
      '.##..##..##.',
      '.##########.',
      '..####.###..',
      '...######...',
      '...#.##.#...',
      '...######...',
      '....#..#....',
    ]),
  },
  fleur: {
    name: 'Rosace',
    f: art([
      '.....##.....',
      '....#..#....',
      '..##.##.##..',
      '.#..####..#.',
      '.#.##..##.#.',
      '..##.##.##..',
      '..##.##.##..',
      '.#.##..##.#.',
      '.#..####..#.',
      '..##.##.##..',
      '....#..#....',
      '.....##.....',
    ]),
  },
  soleil: {
    name: 'Soleil de Blokara',
    f: art([
      '.....##.....',
      '.#...##...#.',
      '..#......#..',
      '....####....',
      '...######...',
      '##.##..##.##',
      '##.##..##.##',
      '...######...',
      '....####....',
      '..#......#..',
      '.#...##...#.',
      '.....##.....',
    ]),
  },
  maconnerie: {
    name: 'Maçonnerie',
    f: (x, y) => {
      const row = Math.floor(y / 3);
      return y % 3 === 2 || (x + (row % 2) * 3) % 6 === 5 ? 0 : 1;
    },
  },
  dentelle: {
    name: 'Bordure dentelée',
    f: (x, y) => {
      const edges = [[x, y], [BANNER_W - 1 - x, y], [y, x], [BANNER_H - 1 - y, x]];
      for (const [d, along] of edges) if (d <= [0, 1, 2, 1][along % 4]) return 1;
      return 0;
    },
  },
  tourbillon: {
    name: 'Tourbillon',
    f: (x, y) => {
      const dx = x - CX, dy = (y - CY) * 0.75, r = Math.hypot(dx, dy);
      if (r > 6.6) return 0;
      const a = Math.atan2(dy, dx) / (Math.PI * 2);
      return ((a + r / 4.2) % 1 + 1) % 1 < 0.42 ? 1 : 0;
    },
  },
  loup: {
    name: 'Loup hurleur',
    f: art([
      '.#........#.',
      '.##......##.',
      '.####..####.',
      '.##########.',
      '###.#..#.###',
      '############',
      '.##########.',
      '..###..###..',
      '...######...',
      '....####....',
      '.....##.....',
      '............',
    ]),
  },
  couronne: {
    name: 'Couronne',
    f: art([
      '............',
      '.#...##...#.',
      '.##..##..##.',
      '.###.##.###.',
      '.##########.',
      '.##########.',
      '.#.##..##.#.',
      '.##########.',
      '.##########.',
      '............',
    ]),
  },
  rose_vents: {
    name: 'Rose des vents',
    f: art([
      '.....##.....',
      '.....##.....',
      '....####....',
      '.#..####..#.',
      '..########..',
      '#####..#####',
      '#####..#####',
      '..########..',
      '.#..####..#.',
      '....####....',
      '.....##.....',
      '.....##.....',
    ]),
  },
  bourrasque: {
    name: 'Bourrasque',
    f: art([
      '............',
      '.#######....',
      '........#...',
      '.#####...#..',
      '......#..#..',
      '.###...##...',
      '....#.......',
      '.##########.',
      '...........#',
      '.########..#',
      '.........##.',
      '............',
    ]),
  },
};

export const PATTERNS = { ...BASIC_PATTERNS, ...ITEM_PATTERNS };

/** Couverture 0..1 du motif `p` au pixel (x, y) de la toile. */
export function patternAt(p, x, y) {
  return PATTERNS[p]?.f(x, y) ?? 0;
}

// --- Couleurs ------------------------------------------------------------------------------------------

export function hexRGB(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Bruit déterministe 0..1 d'un pixel. */
function hash(x, y, s = 0) {
  let h = Math.imul(x + 31, 73856093) ^ Math.imul(y + 17, 19349663) ^ Math.imul(s + 7, 83492791);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/**
 * Pixels RGBA (BANNER_W × BANNER_H, ligne 0 en haut) de la toile : laine de la couleur `baseHex`, puis
 * chaque couche par-dessus. La laine a du relief : fils verticaux alternés, grain, bord haut tassé
 * sous la barre, lisière plus sombre ; les teintures épousent ce relief (la couleur est dans le fil)
 * et leurs bords « boivent » un peu dans la laine voisine.
 * `reveal` (0..1, facultatif) : seules les lignes déjà tissées de la dernière couche sont visibles.
 */
export function composeBanner(baseHex, layers = [], { reveal = 1 } = {}) {
  const W = BANNER_W, H = BANNER_H;
  const out = new Uint8ClampedArray(W * H * 4);
  const cols = layers.map((l) => hexRGB(DYE_HEX[l.c] ?? '#ffffff'));
  const base = hexRGB(baseHex);
  const last = layers.length - 1;
  const shown = Math.round(reveal * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let [r, g, b] = base;
      layers.forEach((l, i) => {
        if (i === last && y >= shown) return;
        let a = patternAt(l.p, x, y);
        // Bord du motif : la teinture déborde d'un demi-fil (pixels voisins à moitié teints).
        if (a === 0 && hash(x, y, i + 40) < 0.5) {
          const near = patternAt(l.p, x - 1, y) + patternAt(l.p, x + 1, y) + patternAt(l.p, x, y - 1) + patternAt(l.p, x, y + 1);
          if (near >= 2) a = 0.22;
        }
        if (a <= 0) return;
        const c = cols[i];
        r += (c[0] - r) * a; g += (c[1] - g) * a; b += (c[2] - b) * a;
      });
      // Relief du tissage : fils verticaux (une colonne sur deux), trame (une ligne sur deux), grain.
      let k = 1;
      k *= x % 2 === 0 ? 1.04 : 0.95;
      k *= (y + (x % 2)) % 2 === 0 ? 1.02 : 0.97;
      k *= 0.93 + hash(x, y) * 0.12;
      if (y === 0) k *= 0.78;            // ourlet sous la barre
      else if (y === 1) k *= 0.9;
      if (x === 0 || x === W - 1) k *= 0.86; // lisière
      if (y === H - 1) k *= x % 2 ? 0.7 : 0.9; // franges
      const i4 = (y * W + x) * 4;
      out[i4] = r * k; out[i4 + 1] = g * k; out[i4 + 2] = b * k; out[i4 + 3] = 255;
    }
  }
  return out;
}

/** Signature d'une bannière (cache des textures et des icônes). */
export const bannerSig = (key, layers) => `${key}:${(layers ?? []).map((l) => `${l.p}.${l.c}`).join('/')}`;
