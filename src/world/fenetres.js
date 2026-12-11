// Fenêtres et ouvertures : rideaux, stores, rebords de fenêtre, jardinières et portes coulissantes.
// Géométrie en voxels (boîtes en seizièmes), commune au mailleur (world/mesher.js), aux collisions
// (gameplay/fenetres.js) et aux animations (render/fenetresAnimations.js).
//
// Repère des pièces : celui de l'orientation `facing = n`, le support (mur, fenêtre) DERRIÈRE, en z = 16 ;
// la pièce s'avance vers z = 0 (comme une échelle : `facing` est la direction opposée au support). Les
// boîtes sont ensuite tournées vers leur vrai `facing`. « lo » et « hi » sont les voisins le long du mur
// (x − 1 et x + 1 dans ce repère).
//
//   Rideau (modèle 'curtain') : plis carrés (bandes de 2 pixels en avancée et en retrait) suspendus à des
//     anneaux sur une tringle de fer noir à embouts de laiton. Plusieurs rideaux côte à côte et l'un
//     au-dessus de l'autre forment un seul grand rideau : tringle sur la rangée du haut, ourlet en bas.
//     Ouvert, le tissu se ramasse en faisceaux aux deux bouts, serrés par une embrasse en laiton.
//   Store (modèle 'blind') : vénitien (lames, échelles de cordon, barre de charge, caisson) ou enrouleur
//     (toile, barre de lestage, tube). Une colonne de stores identiques n'en fait qu'un : remonté, le
//     vénitien empile ses lames sur la barre de charge sous le caisson, l'enrouleur enroule sa toile.
//   Rebord de fenêtre (modèle 'sill') : tablette saillante, en haut de sa case (appui sous une fenêtre)
//     ou en bas (tablette intérieure), avec un larmier sous le nez.
//   Jardinière (modèle 'planter') : bac contre le mur, terreau et trois plants (la fleur qu'on y met).
//     Sans appui dessous, elle est accrochée au mur par deux équerres.
//   Porte coulissante (modèle 'door', `slide: true` dans blocks.json) : ouverte, le vantail glisse dans
//     le mur (galandage) du côté de `hinge` ; il n'en dépasse que la tranche.
//
// Une boîte : [x0, y0, z0, x1, y1, z1, pièce, faces sautées] en blocs (0..1).

const OPP = { n: 's', e: 'w', s: 'n', w: 'e' };
/** Direction monde du « hi » (x + 1 du repère canonique) pour chaque orientation (voir rotateBox). */
export const HI_DIR = { n: [1, 0, 0], e: [0, 0, 1], s: [-1, 0, 0], w: [0, 0, -1] };

/** Tourne une boîte décrite pour `facing = n` (mêmes formules que rotateBox du mailleur), pièce gardée. */
export function turn(b, facing) {
  let r;
  if (facing === 'e') r = [1 - b[5], b[1], b[0], 1 - b[2], b[4], b[3]];
  else if (facing === 's') r = [1 - b[3], b[1], 1 - b[5], 1 - b[0], b[4], 1 - b[2]];
  else if (facing === 'w') r = [b[2], b[1], 1 - b[3], b[5], b[4], 1 - b[0]];
  else r = b.slice(0, 6);
  r.push(b[6], b[7] ?? 0);
  return r;
}
const P = (x0, y0, z0, x1, y1, z1, part, skip = 0) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16, part, skip];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.max(0, Math.min(1, t));

// --- Familles -------------------------------------------------------------------------------------------

/** Sorte de store d'après sa clé : 'venetian' (lames) ou 'roller' (toile enroulée, bambou compris). */
export function blindKind(key) {
  return key.startsWith('store_venitien') ? 'venetian' : 'roller';
}
/** Matière d'un rideau (dessin de la toile) d'après sa couleur. */
export const CURTAIN_FABRICS = {
  blanc: 'voile', lin: 'linen', gris: 'blackout', bleu: 'linen', vert: 'velvet',
  rouge: 'velvet', jaune: 'cotton', rose: 'cotton', violet: 'velvet', orange: 'linen',
};

/** Durée d'une ouverture animée (s) selon le modèle. */
export const MOTION_TIME = { curtain: 0.95, venetian: 1.35, roller: 1.1 };

// --- Raccords ---------------------------------------------------------------------------------------------

export const LINK = { lo: 1, hi: 2, up: 4, down: 8 };
const same = (a, b) => !!a && !!b && a.key === b.key && a.state.facing === b.state.facing;

/**
 * Masque de raccords d'un rideau, d'un store ou d'une jardinière. `get(dx, dy, dz)` → numéro de bloc ;
 * `defs` : BLOCK_DEFS.
 *   rideau : LINK (lo, hi, up, down) vers les rideaux identiques, même orientation ;
 *   store  : k | n << 4 — n stores dans la colonne (1..15), k = rang depuis le haut (0 = celui du caisson) ;
 *   jardinière : 1 si quelque chose la porte (bloc dessous, rebord) ;
 *   rebord : 0.
 */
export function fenetreConn(def, get, defs) {
  const st = def.state;
  if (def.model === 'curtain') {
    const [hx, , hz] = HI_DIR[st.facing] ?? HI_DIR.n;
    let m = 0;
    if (same(def, defs[get(-hx, 0, -hz)])) m |= LINK.lo;
    if (same(def, defs[get(hx, 0, hz)])) m |= LINK.hi;
    if (same(def, defs[get(0, 1, 0)])) m |= LINK.up;
    if (same(def, defs[get(0, -1, 0)])) m |= LINK.down;
    return m;
  }
  if (def.model === 'blind') {
    let up = 0, down = 0;
    while (up < 14 && same(def, defs[get(0, up + 1, 0)])) up++;
    while (up + down < 14 && same(def, defs[get(0, -down - 1, 0)])) down++;
    return up | ((up + down + 1) << 4);
  }
  if (def.model === 'planter') {
    const below = defs[get(0, -1, 0)];
    if (!below || below.num === 0) return 0;
    if (below.model === 'sill') return below.state.half === 'top' ? 1 : 0;
    return below.solid && (below.fullCube || below.model === 'slab' || below.model === 'stairs' || below.model === 'planter') ? 1 : 0;
  }
  return 0;
}

// --- Rideaux -------------------------------------------------------------------------------------------

const PLEAT_FRONT = [10.5, 12], PLEAT_BACK = [11.5, 13];

/**
 * Plis d'un pan de tissu entre x0 et x1 (pixels), `count` plis, de y0 à y1. `depth` (0..1) : plis plus
 * profonds quand le tissu est ramassé. `clip` : [a, b] partie visible (glissement d'une case à l'autre).
 */
function pleats(out, x0, x1, count, y0, y1, depth, clip = [0, 16], phase = 0) {
  const w = (x1 - x0) / count;
  const dz = depth * 1.6;
  for (let i = 0; i < count; i++) {
    let a = x0 + i * w, b = a + w;
    if (b <= clip[0] || a >= clip[1]) continue;
    a = Math.max(a, clip[0]); b = Math.min(b, clip[1]);
    const back = (i + phase) % 2 === 1;
    const z = back ? [PLEAT_BACK[0] - dz * 0.3, PLEAT_BACK[1] + dz * 0.45] : [PLEAT_FRONT[0] - dz, PLEAT_FRONT[1] - dz * 0.2];
    out.push(P(a, y0, z[0], b, y1, z[1], 'fabric'));
  }
}

/**
 * Boîtes d'un rideau. `conn` : LINK. `anim` : { p (0 fermé → 1 ouvert), dir } pendant une animation
 * (dir : −1 le tissu file vers lo, +1 vers hi, 0 il se ramasse sur place). Sans `anim`, l'état `open`.
 */
export function curtainBoxes(def, conn, anim = null) {
  const lo = !!(conn & LINK.lo), hi = !!(conn & LINK.hi), up = !!(conn & LINK.up), down = !!(conn & LINK.down);
  const p = anim ? clamp01(anim.p) : def.state.open ? 1 : 0;
  const out = [];
  // Tringle, supports et embouts (rangée du haut seulement).
  if (!up) {
    out.push(P(0, 14, 12.5, 16, 15, 13.5, 'rod'));
    if (!lo) { out.push(P(1, 14.25, 13.5, 2, 14.75, 16, 'rod')); out.push(P(0, 13.75, 12, 1, 15.25, 14, 'finial')); }
    if (!hi) { out.push(P(14, 14.25, 13.5, 15, 14.75, 16, 'rod')); out.push(P(15, 13.75, 12, 16, 15.25, 14, 'finial')); }
  }
  const top = up ? 16 : 13.5, bottom = down ? 0 : 0.5;
  // Anneaux : un tous les deux plis, ils glissent avec le tissu.
  const rings = (x0, x1, count) => {
    if (up) return;
    const w = (x1 - x0) / count;
    for (let i = 0; i < count; i += 2) {
      const c = x0 + (i + 0.5) * w;
      if (c < 0.4 || c > 15.6) continue;
      out.push(P(c - 0.5, 13.25, 12, c + 0.5, 15.5, 14, 'ring'));
    }
  };
  // Faisceau ramassé (bout de rideau) : plus large sous l'embrasse, qui le serre au tiers de la hauteur.
  const tie = !down && p > 0.92;
  const bunch = (side, x0, x1, count) => {
    const d = 0.25 + 0.75 * p;
    if (tie) {
      const flare = (x1 - x0) * 0.25 * Math.min(1, (p - 0.92) / 0.08);
      const f0 = side < 0 ? x0 : x0 - flare, f1 = side < 0 ? x1 + flare : x1;
      pleats(out, f0, f1, count, bottom, 5, d);
      pleats(out, x0, x1, count, 6.5, top, d);
      out.push(P(Math.max(0, x0 - 0.5), 5, 9, Math.min(16, x1 + 0.5), 6.5, 13.6, 'tie'));
      // Patte de l'embrasse, fixée au mur.
      const hx = side < 0 ? Math.max(0, x0 - 0.5) : Math.min(15, x1);
      out.push(P(hx, 5.25, 13.6, hx + 1, 6.25, 16, 'tie'));
    } else pleats(out, x0, x1, count, bottom, top, d);
    rings(x0, x1, count);
  };
  const dir = anim?.dir ?? 0;
  if (lo && hi) {
    // Milieu d'un grand rideau : le tissu file vers le bout le plus proche (fermé : pan plein).
    if (p <= 0) { pleats(out, 0, 16, 8, bottom, top, 0.25); rings(0, 16, 8); } else if (anim && dir !== 0) {
      const off = 16 * p * dir;
      pleats(out, off, 16 + off, 8, bottom, top, 0.25 + 0.4 * p, [0, 16]);
      rings(off, 16 + off, 8);
    }
  } else if (lo || hi) {
    // Bout d'un grand rideau : tout le pan se ramasse contre le bord libre (8 plis en 8 pixels).
    const w = lerp(16, 8, p);
    if (!lo) bunch(-1, 0, w, 8); else bunch(1, 16 - w, 16, 8);
  } else {
    // Rideau d'une seule case : deux pans qui s'écartent vers les bords.
    const w = lerp(8, 4, p);
    bunch(-1, 0, w, 4);
    bunch(1, 16 - w, 16, 4);
  }
  return out.map((b) => turn(b, def.state.facing));
}

// --- Stores ----------------------------------------------------------------------------------------------

/** Lames d'un store vénitien de n cases : leurs bas, en pixels depuis le pied de la colonne. */
export function venetianSlats(n) {
  const out = [];
  for (let y = 16 * n - 3; y >= 2; y -= 2) out.push(y);
  return out; // du haut vers le bas
}
const RAIL_H = 1.5, STACKED = 0.5;
/**
 * Hauteur de la barre de charge (pied, en pixels depuis le bas de la colonne) d'un store vénitien
 * remonté à `p`, et nombre de lames empilées dessus.
 */
export function venetianLayout(n, p) {
  const slats = venetianSlats(n);
  const head = 16 * n - 2;
  const max = head - slats.length * STACKED - RAIL_H;
  const rail = lerp(0, max, clamp01(p));
  let m = 0;
  // En montant, la barre ramasse les lames qu'elle rencontre ; elles s'empilent à plat sur elle.
  for (let i = slats.length - 1; i >= 0; i--) {
    if (slats[i] < rail + RAIL_H + m * STACKED) m++;
    else break;
  }
  return { slats, rail, stacked: m, head };
}
/** Épaisseur de toile enroulée (pixels) d'un store enrouleur de n cases remonté à `p`. */
export const rollThickness = (n, p) => Math.min(5, 1.75 + 1.1 * n * clamp01(p));
/** Pied de la barre de lestage d'un store enrouleur (pixels depuis le bas de la colonne). */
export function rollerBar(n, p) {
  const yc = 16 * n - 1.75;
  const max = yc - rollThickness(n, 1) / 2 - 1.25;
  return lerp(0.25, max, clamp01(p));
}

/** Coupe une boîte (pixels, repère de la colonne) dans la case `cell` (0 = case du bas) ; null si dehors. */
function inCell(out, cell, x0, y0, z0, x1, y1, z1, part) {
  const lo = cell * 16, hi = lo + 16;
  const a = Math.max(y0, lo), b = Math.min(y1, hi);
  if (b - a < 0.01) return;
  out.push(P(x0, a - lo, z0, x1, b - lo, z1, part));
}

/** Boîtes d'un store. `conn` : k | n << 4 (voir fenetreConn). `anim` : { p } pendant une animation. */
export function blindBoxes(def, conn, anim = null) {
  const k = conn & 15, n = Math.max(1, conn >> 4);
  const cell = n - 1 - k; // depuis le bas
  const p = anim ? clamp01(anim.p) : def.state.open ? 1 : 0;
  const out = [];
  const add = (x0, y0, z0, x1, y1, z1, part) => inCell(out, cell, x0, y0, z0, x1, y1, z1, part);
  const top = 16 * n;
  if (blindKind(def.key) === 'venetian') {
    const L = venetianLayout(n, p);
    // Caisson et ses embouts.
    add(0, top - 2, 12.5, 16, top, 15.5, 'head');
    // Lames encore à leur place, celles empilées sur la barre, la barre de charge.
    const free = L.slats.length - L.stacked;
    for (let i = 0; i < free; i++) add(0.5, L.slats[i], 13, 15.5, L.slats[i] + 1, 15, 'slat');
    const r = L.rail;
    for (let i = 0; i < L.stacked; i++) add(0.5, r + RAIL_H + i * STACKED, 13, 15.5, r + RAIL_H + (i + 1) * STACKED, 15, 'slat');
    add(0.25, r, 12.75, 15.75, r + RAIL_H, 15.25, 'rail');
    // Échelles de cordon (de la barre au caisson) et cordon de tirage à gland.
    for (const x of [3, 12.5]) add(x, r, 12.75, x + 0.5, top - 2, 13, 'cord');
    add(14.5, top - 9 + 6 * p, 12, 15, top - 2, 12.5, 'cord');
    add(14, top - 11 + 6 * p, 11.5, 15.5, top - 9 + 6 * p, 13, 'tassel');
  } else {
    const t = rollThickness(n, p), yc = top - 1.75, zc = 14.25;
    const bar = rollerBar(n, p);
    // Supports du tube, toile enroulée, toile tendue jusqu'à la barre de lestage.
    add(0, top - 3.5, 12, 0.75, top, 16, 'head');
    add(15.25, top - 3.5, 12, 16, top, 16, 'head');
    add(0.75, yc - t / 2, zc - t / 2, 15.25, Math.min(top, yc + t / 2), Math.min(16, zc + t / 2), 'roll');
    if (yc - t / 2 - (bar + 1.25) > 0.05) add(1, bar + 1.25, 13.75, 15, yc - t / 2, 14.5, 'sheet');
    add(0.75, bar, 13.25, 15.25, bar + 1.25, 15, 'rail');
    // Chaînette de manœuvre (boucle), du côté droit.
    add(15.25, top - 12, 12, 15.75, top - 3.5, 12.5, 'cord');
    add(15.25, top - 12, 13, 15.75, top - 3.5, 13.5, 'cord');
  }
  return out.map((b) => turn(b, def.state.facing));
}

// --- Rebords et jardinières ----------------------------------------------------------------------------

/** Boîtes d'un rebord de fenêtre : tablette saillante et larmier sous le nez (en haut de case). */
export function sillBoxes(def) {
  const top = def.state.half === 'top';
  const boxes = top
    ? [P(0, 13, 9, 16, 16, 16, 'slab'), P(0, 12, 9, 16, 13, 10.5, 'lip')]
    : [P(0, 0, 9, 16, 3, 16, 'slab')];
  return boxes.map((b) => turn(b, def.state.facing));
}

/** Hauteur du fond d'une jardinière (pixels) : posée (0) ou accrochée au mur sur ses équerres (3). */
export const planterBase = (conn) => (conn & 1 ? 0 : 3);
/** Style de bac : rebord roulé (terre cuite, pierre), poteaux d'angle (bois), agrafures (zinc). */
const PLANTER_STYLE = { jardiniere_bois: 'posts', jardiniere_terre_cuite: 'rim', jardiniere_pierre: 'rim', jardiniere_zinc: 'seams' };

/** Boîtes d'une jardinière (sans les plantes, dessinées comme des fleurs en pot). */
export function planterBoxes(def, conn) {
  const y0 = planterBase(conn), h = y0 + 6;
  const style = PLANTER_STYLE[def.key] ?? 'rim';
  const out = [
    P(1, y0, 10, 15, h, 11, 'box'), P(1, y0, 15, 15, h, 16, 'box'),
    P(1, y0, 11, 2, h, 15, 'box'), P(14, y0, 11, 15, h, 15, 'box'),
    P(2, y0, 11, 14, h - 1, 15, 'soil'),
  ];
  if (style === 'rim') {
    out.push(P(0.5, h - 1, 9.5, 15.5, h, 10.5, 'rim'), P(0.5, h - 1, 10.5, 1.5, h, 16, 'rim'), P(14.5, h - 1, 10.5, 15.5, h, 16, 'rim'));
    out.push(P(1.5, y0, 10.5, 14.5, y0 + 0.75, 11, 'rim'));
  } else if (style === 'posts') {
    for (const x of [0.5, 14]) out.push(P(x, y0, 9.5, x + 1.5, h + 0.5, 11, 'post'));
    out.push(P(2, y0 + 2.5, 9.75, 14, y0 + 3, 10, 'post'));
  } else {
    out.push(P(0.75, h - 0.75, 9.75, 15.25, h, 10.25, 'rim'));
    for (const x of [5, 10.5]) out.push(P(x, y0, 9.75, x + 0.5, h - 0.75, 10, 'rim'));
  }
  if (y0 > 0) {
    // Équerres de fer : montant contre le mur, console sous le bac, jambe de force en escalier.
    for (const x of [3, 12]) {
      out.push(P(x, 0, 15, x + 1, 3, 16, 'bracket'), P(x, 2.25, 10.5, x + 1, 3, 15, 'bracket'));
      out.push(P(x, 1.5, 13.5, x + 1, 2.25, 15, 'bracket'), P(x, 0.75, 14.25, x + 1, 1.5, 15, 'bracket'));
    }
  }
  return out.map((b) => turn(b, def.state.facing));
}
/** Pieds des trois plants d'une jardinière (repère de la case, blocs) : x, z, et hauteur du terreau. */
export function planterSpots(def, conn) {
  const y = (planterBase(conn) + 5) / 16;
  return [[4, 12.75], [8, 13.25], [12, 12.75]].map(([x, z]) => {
    const b = turn([x / 16, 0, z / 16, x / 16, 0, z / 16, ''], def.state.facing);
    return [b[0], y, b[2]];
  });
}

// --- Matières des pièces ----------------------------------------------------------------------------------

/** Plantes qu'on peut mettre dans une jardinière (fleurs, herbes, fougère). */
export const PLANTER_PLANTS = ['vide', 'coquelicot', 'pissenlit', 'tulipe_rouge', 'tulipe_orange', 'tulipe_blanche', 'tulipe_rose',
  'marguerite', 'bleuet', 'muguet', 'orchidee_bleue', 'allium', 'houstonie', 'lavande', 'myosotis', 'campanule', 'iris',
  'edelweiss', 'chardon', 'fleur_de_lune', 'rose_des_sables', 'fougere', 'trefle', 'fleurs_sauvages'];

const WOODY_SILL = new Set(['rebord_chene', 'rebord_brique']);
/**
 * Matière et rôle de texture d'une pièce. `set` : null = le jeu du bloc lui-même, sinon une matière
 * commune (fenetresTextures.js : laiton, fer noir, cordon, aluminium, terreau). `role` : rôle de tuile
 * (top, side, front). `grain` : pièce couchée dont le fil (bois, brossage) suit sa longueur : ses dessus
 * et dessous prennent la tuile transposée quand elle court le long de z.
 */
export function fenetrePart(def, part, f) {
  const own = (role, grain = false) => ({ set: null, role, grain });
  const mat = (set, role = 'side', grain = true) => ({ set, role, grain });
  switch (def.model) {
    case 'curtain':
      if (part === 'fabric') return own('side');
      if (part === 'finial' || part === 'tie') return mat('fen_laiton');
      return mat('fen_fer_noir');
    case 'blind':
      if (part === 'cord' || part === 'tassel') return mat('fen_cordon', 'side', false);
      if (blindKind(def.key) === 'venetian') return part === 'slat' ? own('side', true) : own('front', true);
      if (part === 'head' || part === 'rail') return mat('fen_alu');
      return own('side', part === 'roll');
    case 'sill':
      return f === 0 && !WOODY_SILL.has(def.key) ? own('top') : own('side', true);
    case 'planter':
      if (part === 'soil') return mat('fen_terreau', 'top', false);
      if (part === 'bracket') return mat('fen_fer_noir');
      if (part === 'post') return own('front');
      return f === 0 && part === 'rim' ? own('top', true) : own('side', true);
    default:
      return own('side');
  }
}

// --- Portes coulissantes ---------------------------------------------------------------------------------

/**
 * Vantail d'une porte coulissante (repère `facing = n`, en pixels) : fermé contre le bord du poseur comme
 * une porte ; ouvert, rentré de 14 pixels dans le mur du côté `hinge` (il dépasse de 2 pixels).
 */
export function slideBox(st, open = st.open) {
  if (!open) return [0, 0, 13, 16, 16, 16];
  return st.hinge === 'right' ? [14, 0, 13, 30, 16, 16] : [-14, 0, 13, 2, 16, 16];
}
/** Décalage (blocs, repère monde) du vantail entre fermé et ouvert. */
export function slideOffset(st) {
  const d = st.hinge === 'right' ? 14 / 16 : -14 / 16;
  const [hx, , hz] = HI_DIR[st.facing] ?? HI_DIR.n;
  return [hx * d, 0, hz * d];
}

/**
 * Charnière d'une porte battante : pivot (x, z dans la case) et angle (radians, autour de +Y, sens de
 * three.js) qui amènent le vantail fermé sur le vantail ouvert. `closed` et `open` : boîtes [x0,y0,z0,x1,y1,z1].
 */
export function swingHinge(closed, open) {
  // Le pivot est au centre du carré commun aux deux vantaux (le coin des gonds).
  const px = (Math.max(closed[0], open[0]) + Math.min(closed[3], open[3])) / 2;
  const pz = (Math.max(closed[2], open[2]) + Math.min(closed[5], open[5])) / 2;
  const cx = (closed[0] + closed[3]) / 2 - px, cz = (closed[2] + closed[5]) / 2 - pz;
  const ox = (open[0] + open[3]) / 2 - px, oz = (open[2] + open[5]) / 2 - pz;
  // Rotation three.js autour de Y : (x, z) → (x cos a + z sin a, −x sin a + z cos a).
  const err = (a) => Math.hypot(cx * Math.cos(a) + cz * Math.sin(a) - ox, -cx * Math.sin(a) + cz * Math.cos(a) - oz);
  const angle = err(Math.PI / 2) < err(-Math.PI / 2) ? Math.PI / 2 : -Math.PI / 2;
  return { pivot: [px, pz], angle };
}

export { OPP };
