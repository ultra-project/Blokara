// Formes des arbres (une par essence), utilisables à la fois par la génération (Worker, un chunk
// à la fois) et sur le fil principal (pousses qui grandissent, via world.getBlock / setBlock).
//
// Une forme écrit à travers `io = { get(x, y, z) → numéro (ou -1 hors de portée), set(x, y, z, numéro) }`.
// RÈGLE DE DÉTERMINISME : le générateur aléatoire n'est jamais consommé en fonction de ce que
// renvoie io.get, et une cellule ne dépend jamais d'une autre colonne. Ainsi un arbre à cheval sur
// plusieurs chunks est identique quel que soit le chunk qui en écrit chaque morceau.
import { BLOCK, BLOCK_DEFS, withState } from '../blocks.js';
import { mulberry32 } from '../noise.js';

/** Blocs qu'une bûche peut remplacer : air, feuilles, plantes, eau. */
export const SOFT = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) {
  if (d.num === 0 || d.pattern === 'leaves' || d.replaceable || d.key === 'eau'
    || (d.collision === false && d.pattern === 'plant')) SOFT[d.num] = 1;
}

/** Bûches et feuilles par essence. */
export const WOOD = {
  chene: { log: BLOCK.BUCHE_CHENE, leaves: BLOCK.FEUILLES_CHENE },
  epicea: { log: BLOCK.BUCHE_EPICEA, leaves: BLOCK.FEUILLES_EPICEA },
  bouleau: { log: BLOCK.BUCHE_BOULEAU, leaves: BLOCK.FEUILLES_BOULEAU },
  acajou: { log: BLOCK.BUCHE_ACAJOU, leaves: BLOCK.FEUILLES_ACAJOU },
  acacia: { log: BLOCK.BUCHE_ACACIA, leaves: BLOCK.FEUILLES_ACACIA },
  chene_noir: { log: BLOCK.BUCHE_CHENE_NOIR, leaves: BLOCK.FEUILLES_CHENE_NOIR },
  cerisier: { log: BLOCK.BUCHE_CERISIER, leaves: BLOCK.FEUILLES_CERISIER },
  erable: { log: BLOCK.BUCHE_ERABLE, leaves: BLOCK.FEUILLES_ERABLE },
  saule: { log: BLOCK.BUCHE_SAULE, leaves: BLOCK.FEUILLES_SAULE },
  sylvelune: { log: BLOCK.BUCHE_SYLVELUNE, leaves: BLOCK.FEUILLES_SYLVELUNE },
  paletuvier: { log: BLOCK.BUCHE_PALETUVIER, leaves: BLOCK.FEUILLES_PALETUVIER },
  chene_pale: { log: BLOCK.BUCHE_CHENE_PALE, leaves: BLOCK.FEUILLES_CHENE_PALE },
  peuplier: { log: BLOCK.BUCHE_PEUPLIER, leaves: BLOCK.FEUILLES_PEUPLIER_JAUNES },
};
/** Feuillages d'automne du peuplier : chaque arbre tire sa teinte. */
const POPLAR_LEAVES = [BLOCK.FEUILLES_PEUPLIER_JAUNES, BLOCK.FEUILLES_PEUPLIER_ORANGE, BLOCK.FEUILLES_PEUPLIER_ROUGES];
export const LOGS = new Set(Object.values(WOOD).map((w) => w.log));
export const LEAVES = new Set([...Object.values(WOOD).map((w) => w.leaves), ...POPLAR_LEAVES]);

// Champignons géants : pied en tige de champignon, chapeau en bloc de champignon rouge ou brun.
const MUSHROOM_STEM = BLOCK.TIGE_CHAMPIGNON;
const MUSHROOM_RED = BLOCK.BLOC_CHAMPIGNON_ROUGE;
const MUSHROOM_BROWN = BLOCK.BLOC_CHAMPIGNON_BRUN;

// Convention d'orientation (comme les échelles) : une liane « regarde » à l'opposé de son support.
// n = −Z, s = +Z, e = +X, w = −X.
const VINES = {
  n: withState(BLOCK.LIANES, { facing: 'n' }), s: withState(BLOCK.LIANES, { facing: 's' }),
  e: withState(BLOCK.LIANES, { facing: 'e' }), w: withState(BLOCK.LIANES, { facing: 'w' }),
};
const facingOf = (dx, dz) => (Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : (dz > 0 ? 's' : 'n'));
const DIRS8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const DIRS4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const int = (rng, n) => Math.floor(rng() * n);

function log(io, x, y, z, num) {
  const o = io.get(x, y, z);
  if (o >= 0 && SOFT[o]) io.set(x, y, z, num);
}
function leaf(io, x, y, z, num) {
  if (io.get(x, y, z) === 0) io.set(x, y, z, num);
}
/** Liane pendante de `len` blocs à partir de (x, y, z), tournée vers (dx, dz). */
function vine(io, x, y, z, dx, dz, len) {
  const num = VINES[facingOf(dx, dz)];
  for (let k = 0; k < len; k++) {
    if (io.get(x, y - k, z) !== 0) break;
    io.set(x, y - k, z, num);
  }
}
/** Disque de feuilles centré en (cx, cz) (demi-entiers admis), de rayon r ; `ragged` : bord grignoté. */
function disc(io, cx, y, cz, r, num, rng, ragged = 0) {
  const r2 = r * r, inner = (r - 1) * (r - 1);
  for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
    for (let z = Math.ceil(cz - r); z <= Math.floor(cz + r); z++) {
      const d2 = (x - cx) * (x - cx) + (z - cz) * (z - cz);
      if (d2 > r2) continue;
      if (ragged > 0 && d2 > inner && rng() < ragged) continue;
      leaf(io, x, y, z, num);
    }
  }
}
/** Boule aplatie de feuilles (rayon horizontal rh, vertical rv). */
function blob(io, cx, cy, cz, rh, rv, num, rng, ragged = 0.25) {
  for (let dy = -Math.floor(rv); dy <= Math.floor(rv); dy++) {
    const f = 1 - (dy * dy) / (rv * rv + 0.6);
    if (f <= 0) continue;
    disc(io, cx, cy + dy, cz, rh * Math.sqrt(f), num, rng, ragged);
  }
}
/** Tronc 2×2 de (x, z) à (x+1, z+1), prolongé vers le bas jusqu'au sol (terrain en pente). */
function trunk2(io, x, y, z, height, num) {
  for (let dx = 0; dx < 2; dx++) {
    for (let dz = 0; dz < 2; dz++) {
      for (let i = 0; i < height; i++) log(io, x + dx, y + i, z + dz, num);
      for (let k = 1; k <= 6; k++) {
        const o = io.get(x + dx, y - k, z + dz);
        if (o < 0 || !SOFT[o]) break;
        io.set(x + dx, y - k, z + dz, num);
      }
    }
  }
}
/** Houppier classique (chêne, bouleau) autour de la dernière bûche (x, tl, z). */
function roundCanopy(io, x, tl, z, num, rng) {
  disc(io, x, tl - 2, z, 2.3, num, rng, 0);
  for (const [dx, dz] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) if (rng() < 0.6) leaf(io, x + dx, tl - 2, z + dz, num);
  disc(io, x, tl - 1, z, 2.3, num, rng, 0);
  for (const [dx, dz] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) if (rng() < 0.3) leaf(io, x + dx, tl - 1, z + dz, num);
  disc(io, x, tl, z, 1.5, num, rng, 0.35);
  disc(io, x, tl + 1, z, 1, num, rng, 0);
}

// --- Formes -----------------------------------------------------------------------------------
// Signature : (io, x, y, z, rng) avec (x, y, z) = première bûche (bloc juste au-dessus du sol).

function chene(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.chene;
  const th = 4 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  roundCanopy(io, x, y + th - 1, z, F, rng);
  beeNest(io, x, y + th - 2, z, rng);
}

/** Nid d'abeilles accroché au tronc, sous le houppier (un arbre sur vingt). */
const NESTS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
function beeNest(io, x, y, z, rng) {
  if (rng() > 0.05) return;
  const facing = ['n', 's', 'e', 'w'][int(rng, 4)];
  const [dx, dz] = NESTS[facing];
  if (io.get(x + dx, y, z + dz) === 0) io.set(x + dx, y, z + dz, withState(BLOCK.NID_ABEILLES, { facing }));
}

/** Grand chêne : tronc haut, branches latérales portant chacune une boule de feuilles. */
function cheneGrand(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.chene;
  const th = 8 + int(rng, 5);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const branches = 3 + int(rng, 3);
  const start = int(rng, 8);
  for (let b = 0; b < branches; b++) {
    const [dx, dz] = DIRS8[(start + b * 3) % 8];
    const len = 2 + int(rng, 2);
    let bx = x, bz = z, by = y + Math.floor(th * (0.45 + 0.4 * rng()));
    for (let i = 0; i < len; i++) {
      bx += dx; bz += dz;
      if (i % 2 === 1) by++;
      log(io, bx, by, bz, L);
    }
    blob(io, bx, by + 1, bz, 2.4, 1.6, F, rng);
  }
  blob(io, x, y + th, z, 3, 2.2, F, rng);
}

/** Bouleau : tronc fin et haut, petit houppier. */
function bouleau(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.bouleau;
  const th = 6 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const tl = y + th - 1;
  disc(io, x, tl - 2, z, 2.3, F, rng, 0.2);
  disc(io, x, tl - 1, z, 2.3, F, rng, 0.35);
  disc(io, x, tl, z, 1.5, F, rng, 0.4);
  disc(io, x, tl + 1, z, 1, F, rng, 0);
  beeNest(io, x, tl - 3, z, rng);
}

/** Épicéa : cône de couronnes alternées, pointe au sommet. */
function epicea(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.epicea;
  const th = 7 + int(rng, 5);
  const bare = 1 + int(rng, 2);
  const wide = th >= 9 && rng() < 0.7;
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const tl = y + th - 1;
  leaf(io, x, tl + 2, z, F);
  disc(io, x, tl + 1, z, 1, F, rng, 0);
  const seq = wide ? [1, 2, 1, 2, 3, 2, 3, 2, 3, 2, 3] : [1, 2, 1, 2, 1, 2, 3, 2, 3, 2, 3];
  for (let k = 0, yy = tl; yy >= y + bare && k < seq.length; k++, yy--) {
    const r = seq[k];
    disc(io, x, yy, z, r === 1 ? 1 : r === 2 ? 2.3 : 3.2, F, rng, 0);
  }
}

/** Acajou (jungle) : tronc moyen, houppier large, lianes le long du tronc et sous le feuillage. */
function acajou(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.acajou;
  const th = 6 + int(rng, 5);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const tl = y + th - 1;
  roundCanopy(io, x, tl, z, F, rng);
  disc(io, x, tl - 3, z, 1.5, F, rng, 0.5);
  for (const [dx, dz] of DIRS4) {
    for (let i = 1; i < th - 3; i++) if (rng() < 0.3) vine(io, x + dx, y + i, z + dz, dx, dz, 1);
  }
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== 3 || Math.abs(dx) === Math.abs(dz)) continue;
      const len = 1 + int(rng, 4);
      if (rng() < 0.3) vine(io, x + dx, tl - 2, z + dz, dx, dz, len);
    }
  }
}

/** Acajou géant : tronc 2×2 très haut, grande couronne en parasol, branches et lianes. */
function acajouGeant(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.acajou;
  const th = 17 + int(rng, 12);
  trunk2(io, x, y, z, th, L);
  const cx = x + 0.5, cz = z + 0.5, tl = y + th - 1;
  // Branches à mi-hauteur, chacune avec son petit plateau de feuilles.
  const branches = 2 + int(rng, 3);
  const start = int(rng, 8);
  for (let b = 0; b < branches; b++) {
    const [dx, dz] = DIRS8[(start + b * 3) % 8];
    let bx = x + (dx > 0 ? 1 : 0), bz = z + (dz > 0 ? 1 : 0), by = y + Math.floor(th * (0.4 + 0.4 * rng()));
    const len = 2 + int(rng, 2);
    for (let i = 0; i < len; i++) { bx += dx; bz += dz; by++; log(io, bx, by, bz, L); }
    disc(io, bx, by, bz, 2.4, F, rng, 0.3);
    disc(io, bx, by + 1, bz, 1.5, F, rng, 0.2);
  }
  disc(io, cx, tl - 1, cz, 3.6, F, rng, 0.4);
  disc(io, cx, tl, cz, 5.2, F, rng, 0.3);
  disc(io, cx, tl + 1, cz, 4.3, F, rng, 0.3);
  disc(io, cx, tl + 2, cz, 2.6, F, rng, 0.2);
  // Lianes sur les flancs du tronc.
  for (let i = 2; i < th - 3; i++) {
    for (let s = 0; s < 2; s++) {
      if (rng() < 0.25) vine(io, x - 1, y + i, z + s, -1, 0, 1);
      if (rng() < 0.25) vine(io, x + 2, y + i, z + s, 1, 0, 1);
      if (rng() < 0.25) vine(io, x + s, y + i, z - 1, 0, -1, 1);
      if (rng() < 0.25) vine(io, x + s, y + i, z + 2, 0, 1, 1);
    }
  }
  // Rideau de lianes sous le bord de la couronne.
  for (let dx = -6; dx <= 7; dx++) {
    for (let dz = -6; dz <= 7; dz++) {
      const ex = x + dx - cx, ez = z + dz - cz;
      const d = Math.sqrt(ex * ex + ez * ez);
      if (d <= 5.2 || d > 6.1) continue;
      const len = 2 + int(rng, 7);
      if (rng() < 0.3) vine(io, x + dx, tl, z + dz, ex, ez, len);
    }
  }
}

/** Buisson de jungle : une bûche et une touffe de feuilles au ras du sol. */
function buisson(io, x, y, z, rng) {
  log(io, x, y, z, WOOD.acajou.log);
  disc(io, x, y, z, 2.1, WOOD.chene.leaves, rng, 0.4);
  disc(io, x, y + 1, z, 1.2, WOOD.chene.leaves, rng, 0.2);
}

/** Acacia : tronc qui part en biais, plateaux de feuilles plats, souvent une seconde branche. */
function acacia(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.acacia;
  const straight = 2 + int(rng, 3), lean = 2 + int(rng, 2), up = 1 + int(rng, 2);
  const d = int(rng, 8);
  const [dx, dz] = DIRS8[d];
  let cx = x, cz = z, yy = y;
  for (let i = 0; i < straight; i++) log(io, cx, yy++, cz, L);
  for (let i = 0; i < lean; i++) { cx += dx; cz += dz; log(io, cx, yy++, cz, L); }
  for (let i = 0; i < up; i++) log(io, cx, yy++, cz, L);
  disc(io, cx, yy - 1, cz, 3.2, F, rng, 0.15);
  disc(io, cx, yy, cz, 2.0, F, rng, 0.1);
  // Seconde branche, à l'opposé, plus courte.
  const second = rng() < 0.75;
  const [ex, ez] = DIRS8[(d + 3 + int(rng, 3)) % 8];
  const lean2 = 1 + int(rng, 2);
  if (second) {
    let bx = x, bz = z, by = y + straight - 1;
    for (let i = 0; i < lean2; i++) { bx += ex; bz += ez; by++; log(io, bx, by, bz, L); }
    log(io, bx, by + 1, bz, L);
    disc(io, bx, by + 1, bz, 2.3, F, rng, 0.15);
    disc(io, bx, by + 2, bz, 1.2, F, rng, 0);
  }
}

/** Chêne noir : tronc 2×2 trapu, couronne large et dense en dôme. */
function cheneNoir(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.chene_noir;
  const th = 6 + int(rng, 3);
  trunk2(io, x, y, z, th, L);
  const cx = x + 0.5, cz = z + 0.5, tl = y + th - 1;
  // Moignons de branches sous la couronne.
  for (let b = 0; b < 3; b++) {
    const [dx, dz] = DIRS4[int(rng, 4)];
    const s = int(rng, 2);
    const bx = dx !== 0 ? (dx > 0 ? x + 2 : x - 1) : x + s;
    const bz = dz !== 0 ? (dz > 0 ? z + 2 : z - 1) : z + s;
    log(io, bx, tl - 1, bz, L);
  }
  disc(io, cx, tl - 1, cz, 4.4, F, rng, 0.55);
  disc(io, cx, tl, cz, 4.4, F, rng, 0.15);
  disc(io, cx, tl + 1, cz, 3.4, F, rng, 0.2);
  disc(io, cx, tl + 2, cz, 2.0, F, rng, 0.2);
}

/** Cerisier : tronc court qui se divise, larges nuages de feuilles roses qui retombent. */
function cerisier(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.cerisier;
  const th = 3 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const branches = 2 + int(rng, 2);
  const start = int(rng, 8);
  for (let b = 0; b < branches; b++) {
    const [dx, dz] = DIRS8[(start + b * (branches === 2 ? 4 : 3)) % 8];
    const len = 2 + int(rng, 2);
    let bx = x, bz = z, by = y + th - 1;
    for (let i = 0; i < len; i++) {
      bx += dx; bz += dz;
      if (rng() < 0.65) by++;
      log(io, bx, by, bz, L);
    }
    blob(io, bx, by + 1, bz, 2.9, 1.7, F, rng, 0.3);
    // Feuilles retombantes sous le nuage.
    for (let k = 0; k < 6; k++) {
      const ox = int(rng, 5) - 2, oz = int(rng, 5) - 2;
      leaf(io, bx + ox, by - 1, bz + oz, F);
    }
  }
  log(io, x, y + th, z, L);
  blob(io, x, y + th + 1, z, 2.6, 1.7, F, rng, 0.3);
}

/** Érable : tronc droit, grosses branches et dôme de feuillage flamboyant (rouge, orange). */
function erable(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.erable;
  const th = 5 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const start = int(rng, 4);
  for (let b = 0; b < 2; b++) {
    const [dx, dz] = DIRS4[(start + b * 2) % 4];
    const by = y + th - 2 - int(rng, 2);
    log(io, x + dx, by, z + dz, withState(L, { axis: dx ? 'x' : 'z' }));
    log(io, x + 2 * dx, by + 1, z + 2 * dz, L);
    blob(io, x + 2 * dx, by + 2, z + 2 * dz, 1.8, 1.3, F, rng, 0.3);
  }
  blob(io, x, y + th, z, 3.2, 2.4, F, rng, 0.3);
  leaf(io, x, y + th + 2, z, F);
}

/** Saule pleureur : tronc trapu, dôme aplati et rideaux de feuilles qui retombent jusqu'au sol. */
function saule(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.saule;
  const th = 4 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  // Racines dans l'eau ou la boue (rive).
  for (let k = 1; k <= 2; k++) {
    const o = io.get(x, y - k, z);
    if (o < 0 || !SOFT[o]) break;
    io.set(x, y - k, z, L);
  }
  const tl = y + th - 1;
  for (const [dx, dz] of DIRS4) log(io, x + dx, tl, z + dz, withState(L, { axis: dx ? 'x' : 'z' }));
  disc(io, x, tl, z, 3.6, F, rng, 0.2);
  disc(io, x, tl + 1, z, 3.0, F, rng, 0.2);
  disc(io, x, tl + 2, z, 1.6, F, rng, 0.1);
  // Rideaux : longueur tirée d'avance pour chaque colonne (déterminisme), arrêt au premier obstacle.
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const d2 = dx * dx + dz * dz;
      const len = 2 + int(rng, Math.max(1, th - 3)); // s'arrête au-dessus du sol : on passe dessous
      const keep = rng() < 0.7;
      if (d2 < 7 || d2 > 17 || !keep) continue;
      for (let k = 0; k < len; k++) {
        if (io.get(x + dx, tl - k, z + dz) !== 0) break;
        io.set(x + dx, tl - k, z + dz, F);
      }
    }
  }
}

/**
 * Sylvelune (essence inventée) : tronc pâle et élancé, feuillage bleu qui luit doucement la nuit,
 * étagé en trois couronnes comme une lanterne.
 */
function sylvelune(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.sylvelune;
  const th = 7 + int(rng, 4);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  const top = y + th;
  for (let t = 0; t < 3; t++) {
    const cy = top - 1 - t * 3;
    const rr = 1.4 + t * 0.7;
    disc(io, x, cy, z, rr, F, rng, 0.25);
    disc(io, x, cy - 1, z, rr + 0.6, F, rng, 0.35);
  }
  leaf(io, x, top, z, F);
  leaf(io, x, top + 1, z, F);
}

/** Chêne des marais : houppier large et plat, lianes qui pendent tout autour. */
function cheneMarais(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.chene;
  const th = 5 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  // Racines dans l'eau ou la boue.
  for (let k = 1; k <= 3; k++) {
    const o = io.get(x, y - k, z);
    if (o < 0 || !SOFT[o]) break;
    io.set(x, y - k, z, L);
  }
  const tl = y + th - 1;
  disc(io, x, tl - 1, z, 3.2, F, rng, 0.3);
  disc(io, x, tl, z, 3.2, F, rng, 0.15);
  disc(io, x, tl + 1, z, 2.3, F, rng, 0.2);
  disc(io, x, tl + 2, z, 1, F, rng, 0);
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 10 || d2 > 18) continue;
      const len = 1 + int(rng, 4);
      if (rng() < 0.4) vine(io, x + dx, tl - 1, z + dz, dx, dz, len);
    }
  }
}

/** Champignon géant rouge : pied blanc, chapeau en cloche. */
function champignonRouge(io, x, y, z, rng) {
  const th = 4 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, MUSHROOM_STEM);
  const tl = y + th - 1;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const m = Math.max(Math.abs(dx), Math.abs(dz));
      if (m <= 1) leaf(io, x + dx, tl + 1, z + dz, MUSHROOM_RED);
      else if (Math.abs(dx) !== Math.abs(dz)) for (let k = 0; k < 3; k++) leaf(io, x + dx, tl - k, z + dz, MUSHROOM_RED);
    }
  }
}

/** Champignon géant brun : pied blanc, grand chapeau plat. */
function champignonBrun(io, x, y, z, rng) {
  const th = 4 + int(rng, 3);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, MUSHROOM_STEM);
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
      leaf(io, x + dx, y + th, z + dz, MUSHROOM_BROWN);
    }
  }
}

/**
 * Palétuvier : tronc hissé sur des racines arquées qui plongent dans l'eau ou la boue (la boue
 * touchée devient boueuse), houppier large et plat. Chaque racine descend dans sa propre colonne.
 */
function paletuvier(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.paletuvier;
  const R = BLOCK.RACINES_PALETUVIER;
  const lift = 2 + int(rng, 2), th = 4 + int(rng, 3);
  const base = y + lift;
  const rootDown = (rx, top, rz) => {
    for (let k = 0; k < 8; k++) {
      const o = io.get(rx, top - k, rz);
      if (o < 0) return;
      if (o === BLOCK.BOUE) { io.set(rx, top - k, rz, BLOCK.RACINES_PALETUVIER_BOUEUSES); return; }
      if (!SOFT[o]) return;
      io.set(rx, top - k, rz, R);
    }
  };
  rootDown(x, base - 1, z);
  for (let i = 0; i < th; i++) log(io, x, base + i, z, L);
  const reach = [];
  for (let k = 0; k < 8; k++) reach.push(1 + int(rng, 3));
  DIRS8.forEach(([dx, dz], k) => {
    if (k % 2 && reach[k] > 2) return; // diagonales plus rares
    for (let s = 1; s <= reach[k]; s++) {
      if (s < reach[k]) log(io, x + dx * s, base - s, z + dz * s, R);
      else rootDown(x + dx * s, base - s, z + dz * s);
    }
  });
  const tl = base + th - 1;
  disc(io, x, tl - 1, z, 3.4, F, rng, 0.45);
  disc(io, x, tl, z, 3.6, F, rng, 0.25);
  disc(io, x, tl + 1, z, 2.4, F, rng, 0.3);
  log(io, x, tl + 1, z, L);
}

/**
 * Chêne pâle : tronc 2×2, couronne grise et dense d'où pend la mousse pâle. Parfois un cœur
 * sylvestre au creux du tronc, et des amas de résine sur l'écorce.
 */
function chenePale(io, x, y, z, rng) {
  const { log: L, leaves: F } = WOOD.chene_pale;
  const th = 6 + int(rng, 3);
  trunk2(io, x, y, z, th, L);
  const heart = rng() < 0.35, hx = int(rng, 2), hz = int(rng, 2), hy = 2 + int(rng, 2);
  if (heart) io.set(x + hx, y + hy, z + hz, withState(BLOCK.COEUR_SYLVESTRE, { axis: 'y' }));
  // Résine : sur une face extérieure du tronc.
  for (let k = 0; k < 3; k++) {
    const side = int(rng, 4), off = int(rng, 2), ry = y + 1 + int(rng, 3), keep = rng() < 0.55;
    if (!keep) continue;
    const [dx, dz] = DIRS4[side];
    const rx = dx ? (dx > 0 ? x + 2 : x - 1) : x + off;
    const rz = dz ? (dz > 0 ? z + 2 : z - 1) : z + off;
    leaf(io, rx, ry, rz, withState(BLOCK.AMAS_RESINE, { facing: facingOf(dx, dz) }));
  }
  const cx = x + 0.5, cz = z + 0.5, tl = y + th - 1;
  disc(io, cx, tl - 1, cz, 4.2, F, rng, 0.5);
  disc(io, cx, tl, cz, 4.4, F, rng, 0.15);
  disc(io, cx, tl + 1, cz, 3.2, F, rng, 0.2);
  disc(io, cx, tl + 2, cz, 1.8, F, rng, 0.2);
  // Mousse pâle suspendue sous le houppier (dans le disque plein, rayon ≤ 3).
  for (let dx = -3; dx <= 4; dx++) {
    for (let dz = -3; dz <= 4; dz++) {
      const len = 1 + int(rng, 3), keep = rng() < 0.22;
      const ex = dx - 0.5, ez = dz - 0.5;
      if (!keep || ex * ex + ez * ez > 9 || (dx >= 0 && dx <= 1 && dz >= 0 && dz <= 1)) continue;
      for (let k = 0; k < len; k++) {
        if (io.get(x + dx, tl - 1 - k - 1, z + dz) !== 0) break;
        leaf(io, x + dx, tl - 2 - k, z + dz, BLOCK.MOUSSE_PALE_SUSPENDUE);
      }
    }
  }
}

/** Peuplier : fût élancé et houppier étroit en colonne, jaune, orange ou rouge selon l'arbre. */
function peuplier(io, x, y, z, rng) {
  const { log: L } = WOOD.peuplier;
  const F = POPLAR_LEAVES[int(rng, POPLAR_LEAVES.length)];
  const th = 8 + int(rng, 4);
  for (let i = 0; i < th; i++) log(io, x, y + i, z, L);
  for (let k = 3; k <= th + 1; k++) {
    const t = (k - 3) / (th - 2);
    const r = t > 0.8 ? 1.0 : 1.5 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 1.2));
    disc(io, x, y + k, z, r, F, rng, 0.3);
  }
  leaf(io, x, y + th + 2, z, F);
}

/**
 * Catalogue. `radius` : distance horizontale maximale (Tchebychev) entre (x, z) et un bloc écrit ;
 * le générateur s'en sert pour savoir quels arbres des chunks voisins le touchent.
 * `wide` : tronc 2×2 occupant (x..x+1, z..z+1). `height` : hauteur maximale au-dessus de y.
 */
export const TREES = {
  chene: { grow: chene, radius: 2, height: 8 },
  chene_grand: { grow: cheneGrand, radius: 6, height: 17 },
  bouleau: { grow: bouleau, radius: 2, height: 10 },
  epicea: { grow: epicea, radius: 3, height: 14 },
  acajou: { grow: acajou, radius: 3, height: 13 },
  acajou_geant: { grow: acajouGeant, radius: 7, height: 32, wide: true },
  buisson: { grow: buisson, radius: 2, height: 2 },
  acacia: { grow: acacia, radius: 6, height: 11 },
  chene_noir: { grow: cheneNoir, radius: 5, height: 11, wide: true },
  cerisier: { grow: cerisier, radius: 6, height: 12 },
  erable: { grow: erable, radius: 4, height: 12 },
  saule: { grow: saule, radius: 4, height: 9 },
  sylvelune: { grow: sylvelune, radius: 3, height: 12 },
  paletuvier: { grow: paletuvier, radius: 4, height: 14 },
  chene_pale: { grow: chenePale, radius: 5, height: 12, wide: true },
  peuplier: { grow: peuplier, radius: 2, height: 14 },
  chene_marais: { grow: cheneMarais, radius: 4, height: 10 },
  champignon_rouge: { grow: champignonRouge, radius: 2, height: 8 },
  champignon_brun: { grow: champignonBrun, radius: 3, height: 8 },
};
export const MAX_TREE_RADIUS = Math.max(...Object.values(TREES).map((t) => t.radius));

/**
 * Fait pousser l'arbre `kind` dont la première bûche est en (x, y, z). `seed` (entier) fixe la forme.
 */
export function growTree(kind, io, x, y, z, seed) {
  TREES[kind].grow(io, x, y, z, mulberry32(seed >>> 0));
}

/** io pour un monde vivant (fil principal) : world.getBlock / world.setBlock. */
export function worldIO(world) {
  return {
    get: (x, y, z) => world.getBlock(x, y, z),
    set: (x, y, z, num) => world.setBlock(x, y, z, num),
  };
}
