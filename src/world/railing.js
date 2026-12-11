// Rampes d'escalier (modèle 'railing') : géométrie en voxels et adaptation automatique.
//
// Une rampe occupe la case au-dessus d'une marche (ou d'un sol) et court le long d'un de ses bords :
// l'état `facing` (n, e, s, w) nomme ce bord ; `double` en ajoute une seconde sur le bord opposé
// (escalier d'un bloc de large, tenu des deux côtés), `angle` une sur le bord suivant dans le sens des
// aiguilles d'une montre (n → e → s → w) : un coin de balcon. Un coin se forme aussi tout seul quand
// deux rampes droites se rejoignent à angle droit (voir cellEdges) : poteau d'angle, main courante continue. Rien d'autre n'est stocké : sa forme se déduit des voisins
// au moment du maillage (comme la rampe de fer) :
//
//   · au-dessus d'un escalier dont la montée longe ce bord → RAMPANTE : la main courante monte à 45°
//     (une marche de pixel par pixel), les balustres se posent sur chaque giron ;
//   · ailleurs → DROITE (palier, mezzanine, balcon) : main courante horizontale, lisse basse.
//
// Les rampes voisines sur le même bord se raccordent : rampante qui continue sur la marche suivante,
// rampante qui arrive sur un palier ou part d'un sol droit (le poteau du palier reçoit la main
// courante), bouts libres fermés par un poteau d'escalier (pilastre, chapeau, pommeau).
//
// Repère canonique des pièces (en pixels, 16 par bloc) : x de 0 (bord extérieur, côté `facing`) vers
// l'intérieur ; p le long du bord, de 0 (bas de la volée) à 16 (haut) ; y vers le haut, 0 = sol de la
// case. Les boîtes sont ensuite retournées et tournées vers leur vrai bord. Une boîte rendue :
// [x0, y0, z0, x1, y1, z1, pièce, faces à ne pas dessiner (bits des FACES du mailleur), axe du fil]
// (axe : 0 = x, 2 = z — le sens de la volée dans le monde ; les pièces debout ont le fil vertical).
import { BLOCK_DEFS } from './blocks.js';

const DIRS = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 0, 1], w: [-1, 0, 0] };
const OPP = { n: 's', e: 'w', s: 'n', w: 'e' };
const DIR_LIST = ['n', 'e', 's', 'w'];
/** Rotation (sens de rotateBox du mailleur) qui amène le bord canonique « w » sur chaque bord. */
const FLAT_ROT = { w: 'n', n: 'e', e: 's', s: 'w' };
/** Bord sur lequel tombe le bord canonique « w » après la rotation `rot`. */
const W_AFTER = { n: 'w', e: 'n', s: 'e', w: 's' };

// --- Matières ----------------------------------------------------------------------------------------

/**
 * Pièces de chaque rampe : jeu de textures (railingTextures.js) et fil. `grain` : 'run' (le long de la
 * volée : main courante, lisses), 'up' (debout : balustres, poteaux), 'none' (pierre, verre).
 * `glow` : pièce lumineuse (ruban de diodes), couleur émise.
 */
const WOOD_PARTS = (ess) => ({
  rail: `rampe_bois_${ess}`, bal: `rampe_bois_${ess}`, post: `rampe_bois_${ess}`, cap: `rampe_bois_${ess}`, base: `rampe_bois_${ess}`,
});
export const RAILING_STYLES = {
  chene: { family: 'wood', parts: WOOD_PARTS('chene') },
  epicea: { family: 'wood', parts: WOOD_PARTS('epicea') },
  bouleau: { family: 'wood', parts: WOOD_PARTS('bouleau') },
  acajou: { family: 'wood', parts: WOOD_PARTS('acajou') },
  acacia: { family: 'wood', parts: WOOD_PARTS('acacia') },
  chene_noir: { family: 'wood', parts: WOOD_PARTS('chene_noir') },
  cerisier: { family: 'wood', parts: WOOD_PARTS('cerisier') },
  bambou: { family: 'bamboo', parts: { rail: 'rampe_bambou', bal: 'rampe_bambou', post: 'rampe_bambou', cap: 'rampe_bambou', lash: 'rampe_corde' } },
  pierre: { family: 'stone', parts: { rail: 'rampe_calcaire', bal: 'rampe_calcaire', post: 'rampe_calcaire', cap: 'rampe_calcaire', base: 'rampe_calcaire' } },
  quartz: { family: 'stone', parts: { rail: 'rampe_marbre', bal: 'rampe_marbre', post: 'rampe_marbre', cap: 'rampe_marbre', base: 'rampe_marbre' } },
  fer_forge: { family: 'iron', parts: { rail: 'rampe_fer_forge', bal: 'rampe_fer_forge', post: 'rampe_fer_forge', cap: 'rampe_laiton', base: 'rampe_fer_forge', deco: 'rampe_fer_forge' } },
  cuivre: { family: 'copper', parts: { rail: 'rampe_cuivre', bal: 'rampe_cuivre', post: 'rampe_cuivre', cap: 'rampe_cuivre', base: 'rampe_cuivre' } },
  verre: { family: 'glass', parts: { rail: 'rampe_inox', glass: 'rampe_verre_clair', post: 'rampe_inox', cap: 'rampe_inox', clamp: 'rampe_inox' } },
  verre_fume: { family: 'glass', parts: { rail: 'rampe_acier_noir', glass: 'rampe_verre_fume', post: 'rampe_acier_noir', cap: 'rampe_acier_noir', clamp: 'rampe_acier_noir' } },
  verre_givre: { family: 'glass', woodRail: true, parts: { rail: 'rampe_bois_chene', glass: 'rampe_verre_givre', post: 'rampe_bois_chene', cap: 'rampe_bois_chene', clamp: 'rampe_laiton' } },
  verre_lumineux: { family: 'glass', led: true, parts: { rail: 'rampe_inox', glass: 'rampe_verre_led', post: 'rampe_inox', cap: 'rampe_inox', clamp: 'rampe_inox', led: null } },
};
/** Couleur du ruban lumineux (rampe vitrée à diodes) : blanc chaud. */
export const LED_COLOR = [1.0, 0.9, 0.72];
export const railingStyle = (def) => RAILING_STYLES[def.key.replace(/^rampe_escalier_/, '')] ?? RAILING_STYLES.chene;
/** Fil des pièces : 'run' le long de la volée, 'up' debout, 'none' sans fil. */
export function partGrain(style, part) {
  if (style.family === 'stone' || part === 'glass' || part === 'led') return 'none';
  return part === 'rail' || part === 'base' || part === 'deco' || part === 'lash' ? 'run' : 'up';
}

// --- Forme selon les voisins ------------------------------------------------------------------------

/** Bits du code de forme (< 256, clé du cache des boîtes du mailleur). */
export const RAIL = {
  SLOPE: 1,
  // Rampante : montée (2 bits), bord à droite de la montée (miroir), haut et bas (2 bits chacun).
  // Flat : bout bas (2 bits), bout haut (2 bits), sol à mi-hauteur (dalle, marche avant).
};
/** Bout d'une rampe : continue, raccordée (rien à dessiner), poteau, grand poteau (palier). */
export const END = { cont: 0, joined: 1, post: 2, newel: 3 };

const perpendicular = (a, b) => (a === 'n' || a === 's') !== (b === 'n' || b === 's');
/** Bord suivant dans le sens des aiguilles d'une montre (vu de dessus). */
export const NEXT_EDGE = { n: 'e', e: 's', s: 'w', w: 'n' };
/** Bords tenus par une rampe : le sien, l'opposé si elle est double, le suivant si elle fait un angle. */
export function railingEdges(def) {
  const f = def.state.facing, out = [f];
  if (def.state.double) out.push(OPP[f]);
  if (def.state.angle) out.push(NEXT_EDGE[f]);
  return out;
}
/** Le bloc `n` porte-t-il une rampe sur le bord `edge` ? */
const isRailing = (n, edge) => n?.model === 'railing' && railingEdges(n).includes(edge);

/**
 * Bords dessinés dans la case d'une rampe `def` : les siens, plus les coins qui se forment seuls. Une
 * rampe droite sur le bord E dont la case voisine vers l'intérieur porte une rampe sur un bord k
 * perpendiculaire (la rampe d'à côté qui part à angle droit) prolonge cette rampe jusqu'à elle : la case
 * prend aussi le bord k et devient un coin.
 */
export function cellEdges(def, get) {
  const at = (dx, dy, dz) => BLOCK_DEFS[get(dx, dy, dz)];
  const own = railingEdges(def), out = [...own];
  const below = at(0, -1, 0);
  for (const e of own) {
    if (slopeStair(below, e)) continue;
    const [ix, , iz] = DIRS[OPP[e]];
    const inner = at(ix, 0, iz);
    for (const k of DIR_LIST) {
      if (!perpendicular(k, e) || out.includes(k)) continue;
      if (isRailing(inner, k) && !slopeStair(at(ix, -1, iz), k)) out.push(k);
    }
  }
  return out;
}
/** Escalier (posé à l'endroit) dont la montée longe le bord `edge`. */
const slopeStair = (n, edge) => n?.model === 'stairs' && n.state.half === 'bottom' && perpendicular(n.state.facing, edge);

/**
 * Code de forme d'une rampe `def` d'après ses voisins (`get(dx, dy, dz)` → numéro de bloc).
 * Rampante : 1 | montée << 1 | miroir << 3 | haut << 4 | bas << 6.
 * Droite :   0 | bout bas << 1 | bout haut << 3 | sol abaissé << 5.
 */
export function railingShape(def, get, edge = def.state.facing, edges = [edge], primary = edge) {
  const at = (dx, dy, dz) => BLOCK_DEFS[get(dx, dy, dz)];
  const below = at(0, -1, 0);
  if (slopeStair(below, edge)) {
    const f = below.state.facing, [ax, , az] = DIRS[f];
    // Haut : la marche suivante porte une rampe → elle continue ; un palier droit au même niveau → raccord.
    let top = END.newel;
    const ahead = at(ax, 0, az);
    if (ahead?.model === 'stairs' && ahead.state.facing === f && ahead.state.half === 'bottom' && isRailing(at(ax, 1, az), edge)) top = END.cont;
    else if (isRailing(ahead, edge) && !slopeStair(at(ax, -1, az), edge)) top = END.joined;
    // Bas : rampe un cran plus bas et en arrière (marche précédente, ou sol droit de départ).
    let bottom = END.post;
    const back = at(-ax, -1, -az);
    if (isRailing(back, edge)) {
      const under = at(-ax, -2, -az);
      bottom = slopeStair(under, edge) ? (under.state.facing === f ? END.cont : END.post) : END.joined;
    }
    const mirror = edge === W_AFTER[f] ? 0 : 1;
    return RAIL.SLOPE | (DIR_LIST.indexOf(f) << 1) | (mirror << 3) | (top << 4) | (bottom << 6);
  }
  // Droite : la volée canonique (+p) va vers le nord tourné de FLAT_ROT[edge].
  const run = rotDir('n', FLAT_ROT[edge]);
  const end = (k) => {
    // Coin dans la case : un seul poteau d'angle (porté par le bord principal), l'autre main courante
    // court jusqu'au bord et s'y raccorde.
    if (edges.includes(k)) return edge === primary ? END.post : END.cont;
    const [dx, , dz] = DIRS[k];
    const side = at(dx, 0, dz);
    // La case voisine porte une rampe sur le bord k : son coin (cellEdges) vient jusqu'à nous.
    if (isRailing(side, k) && !slopeStair(at(dx, -1, dz), k)) return END.cont;
    if (isRailing(side, edge)) {
      const under = at(dx, -1, dz);
      if (!slopeStair(under, edge)) return END.cont;
      // Une rampante qui arrive ici (sa montée pointe vers nous) : palier, grand poteau.
      return under.state.facing === OPP[k] ? END.newel : END.post;
    }
    // Une rampante qui part d'ici vers le haut (sur la première marche, un cran plus haut).
    if (isRailing(at(dx, 1, dz), edge) && slopeStair(side, edge) && side.state.facing === k) return END.newel;
    return END.post;
  };
  const low = below?.model === 'slab' && below.state.type === 'bottom'
    || (below?.model === 'stairs' && below.state.half === 'bottom' && below.state.facing === OPP[edge]);
  return (end(OPP[run]) << 1) | (end(run) << 3) | ((low ? 1 : 0) << 5);
}

/** Décode un code de forme. */
export function decodeRailing(code) {
  if (code & RAIL.SLOPE) {
    return { slope: true, climb: DIR_LIST[(code >> 1) & 3], mirror: (code >> 3) & 1, top: (code >> 4) & 3, bottom: (code >> 6) & 3 };
  }
  return { slope: false, lo: (code >> 1) & 3, hi: (code >> 3) & 3, ground: (code >> 5) & 1 ? -8 : 0 };
}

// --- Repère ----------------------------------------------------------------------------------------

/** Direction `d` (n, e, s, w) après la rotation `rot` (n → rot). */
function rotDir(d, rot) {
  const i = DIR_LIST.indexOf(d), r = DIR_LIST.indexOf(rot);
  return DIR_LIST[(i + r) % 4];
}
/** Point local (0..1) après miroir en x puis rotation (même convention que rotateBox). */
function xformPoint(x, z, mirror, rot) {
  if (mirror) x = 1 - x;
  if (rot === 'e') return [1 - z, x];
  if (rot === 's') return [1 - x, 1 - z];
  if (rot === 'w') return [z, 1 - x];
  return [x, z];
}
/** Vecteur horizontal (dx, dz) après miroir et rotation. */
function xformDir(dx, dz, mirror, rot) {
  if (mirror) dx = -dx;
  if (rot === 'e') return [-dz, dx];
  if (rot === 's') return [-dx, -dz];
  if (rot === 'w') return [dz, -dx];
  return [dx, dz];
}
/** Indice de face du mailleur (0 +y, 1 −y, 2 +x, 3 −x, 4 +z, 5 −z) d'une normale. */
function faceIndex(dx, dy, dz) {
  if (dy > 0) return 0;
  if (dy < 0) return 1;
  if (dx > 0) return 2;
  if (dx < 0) return 3;
  return dz > 0 ? 4 : 5;
}
// Faces canoniques : haut, bas, +x (vers l'intérieur), −x (bord extérieur), +p (vers le haut de la
// volée, −z canonique), −p (+z).
export const CF = { up: 1, down: 2, in: 4, out: 8, ahead: 16, back: 32 };
const CF_DIRS = [[CF.up, 0, 1, 0], [CF.down, 0, -1, 0], [CF.in, 1, 0, 0], [CF.out, -1, 0, 0], [CF.ahead, 0, 0, -1], [CF.back, 0, 0, 1]];

// --- Pièces ----------------------------------------------------------------------------------------

/**
 * Construit les pièces (repère canonique) d'une rampe. Chaque pièce : [x0, x1, p0, p1, y0, y1, pièce, faces
 * canoniques à taire]. `sl` : rampante ? `o` : bouts et sol.
 */
function canonicalParts(style, sl, o) {
  const out = [];
  const add = (x0, x1, p0, p1, y0, y1, part, hide = 0) => { if (y1 > y0 && p1 > p0 && x1 > x0) out.push([x0, x1, p0, p1, y0, y1, part, hide]); };
  const fam = style.family;
  const g = sl ? 0 : o.ground;
  // Sol sous la rampe au point p : girons (bas −8, haut 0) d'une rampante, sol plat sinon.
  const floorAt = (p) => (sl ? (p < 8 ? -8 : 0) : g);
  // Bas de la main courante au-dessus du segment k (1 pixel de long). Rampante : nez des marches + 11.
  const railY = (k) => (sl ? k + 3.5 : 13.5);
  const railTop = (k) => (sl ? k + 6 : 16);
  // Poteaux aux bouts : bas (p 0..), haut (..16). `tall` : poteau de palier, il reçoit une rampante.
  const posts = [];
  const lo = sl ? (o.bottom === END.post || o.bottom === END.newel ? 'post' : null) : (o.lo === END.post ? 'post' : o.lo === END.newel ? 'newel' : null);
  const hi = sl ? (o.top === END.newel ? 'newel' : null) : (o.hi === END.post ? 'post' : o.hi === END.newel ? 'newel' : null);
  const wide = fam === 'stone' ? 2 : fam === 'glass' || fam === 'iron' || fam === 'copper' ? 1.25 : 1.5; // demi-largeur du poteau
  // Un poteau de palier touche le bord de la case : la main courante rampante y meurt sans jour.
  if (lo) posts.push({ p: lo === 'newel' ? wide : 2, kind: lo, floor: floorAt(0) });
  if (hi) posts.push({ p: hi === 'newel' ? 16 - wide : 14, kind: hi, floor: floorAt(15) });
  const nearPost = (pc, r = 2.5) => posts.some((q) => Math.abs(q.p - pc) < r);

  // Hauteur du dessus d'un poteau : au-dessus de la main courante qu'il reçoit.
  for (const q of posts) {
    let top;
    if (sl) top = q.p < 8 ? 11 : 22; // départ en bas de volée ; arrivée sans palier (en haut)
    else top = q.kind === 'newel' ? 22 : 17;
    const x0 = 2 - wide, x1 = 2 + wide, p0 = q.p - wide, p1 = q.p + wide;
    if (fam === 'stone') {
      // Pilastre de pierre : dé, fût, corniche, boule.
      add(0, 4, p0, p1, q.floor, top, 'post');
      add(0, 4.5, p0, p1, top, top + 1, 'cap');
      add(0.75, 3.25, p0 + 0.75, p1 - 0.75, top + 1, top + 1.5, 'cap');
      add(1, 3, q.p - 1, q.p + 1, top + 1.5, top + 2, 'cap');
      add(0.5, 3.5, q.p - 1.5, q.p + 1.5, top + 2, top + 4, 'cap');
      add(1, 3, q.p - 1, q.p + 1, top + 4, top + 4.75, 'cap');
    } else if (fam === 'bamboo') {
      // Grosse tige coupée net, ligature sous la coupe.
      add(x0, x1, p0, p1, q.floor, top + 1, 'post');
      add(x0 - 0.25, x1 + 0.25, p0 - 0.25, p1 + 0.25, top - 2, top - 1, 'lash');
    } else {
      add(x0, x1, p0, p1, q.floor, top, 'post');
      if (fam === 'wood') {
        // Pilastre tourné : plinthe, gorge, chapeau mouluré, pommeau.
        add(x0 - 0.25, x1 + 0.25, p0 - 0.25, p1 + 0.25, q.floor, q.floor + 1.5, 'post');
        add(x0 - 0.5 < 0 ? 0 : x0 - 0.5, x1 + 0.5, p0 - 0.5, p1 + 0.5, top, top + 1, 'cap');
        add(x0 + 0.5, x1 - 0.5, p0 + 0.5, p1 - 0.5, top + 1, top + 1.5, 'cap');
        add(x0 + 0.25, x1 - 0.25, p0 + 0.25, p1 - 0.25, top + 1.5, top + 3, 'cap');
        add(1.5, 2.5, q.p - 0.5, q.p + 0.5, top + 3, top + 3.75, 'cap');
      } else if (fam === 'iron') {
        // Poteau de fer, pomme de laiton.
        add(x0 - 0.25, x1 + 0.25, p0 - 0.25, p1 + 0.25, top, top + 0.75, 'post');
        add(1, 3, q.p - 1, q.p + 1, top + 0.75, top + 2.75, 'cap');
        add(1.5, 2.5, q.p - 0.5, q.p + 0.5, top + 2.75, top + 3.5, 'cap');
      } else {
        // Cuivre, verre : poteau tubulaire, platine au sol, bouchon.
        add(x0 - 0.5, x1 + 0.5, p0 - 0.5, p1 + 0.5, q.floor, q.floor + 0.5, 'cap');
        add(x0 - 0.25, x1 + 0.25, p0 - 0.25, p1 + 0.25, top, top + 0.75, 'cap');
      }
    }
  }

  // Main courante (et lisse basse des rampes droites).
  const segs = sl ? 16 : 1;
  for (let k = 0; k < segs; k++) {
    const p0 = sl ? k : 0, p1 = sl ? k + 1 : 16;
    const y = railY(k), top = railTop(k);
    if (fam === 'stone') {
      add(0, 4, p0, p1, y, top, 'rail');                // tablette d'appui
      add(0.5, 3.5, p0, p1, y - 1, y, 'rail');          // doucine
    } else if (fam === 'iron') {
      add(0.75, 3.25, p0, p1, y + 0.5, top, 'rail');    // main courante moulurée
      add(1.25, 2.75, p0, p1, y, y + 0.5, 'rail');
    } else if (fam === 'copper') {
      add(0.75, 3.25, p0, p1, y + 0.5, top, 'rail');    // tube
    } else if (fam === 'glass') {
      if (style.woodRail) add(0.5, 3.5, p0, p1, y, top, 'rail');
      else {
        add(0.75, 3.25, p0, p1, y, top - 0.5, 'rail');  // profilé en U qui pince le verre
        add(1, 3, p0, p1, top - 0.5, top, 'rail');
      }
    } else {
      add(0.5, 3.5, p0, p1, y, top, 'rail');            // bois, bambou
      if (fam === 'wood') add(1, 3, p0, p1, y - 1, y, 'rail'); // moulure sous la main courante
    }
  }

  // Remplissage entre le sol et la main courante.
  const under = (pc) => {
    // Dessous de la main courante au droit de la pièce (le segment le plus bas qu'elle touche).
    const k = Math.max(0, Math.min(15, Math.floor(pc)));
    return railY(k) - (fam === 'wood' || fam === 'stone' ? 1 : 0);
  };
  if (fam === 'glass') {
    // Panneau de verre trempé : colonnes d'un pixel (bas parallèle aux nez de marche), chants dessinés
    // à part pour ne pas voir les joints entre colonnes à travers le verre.
    const bottomOf = (k) => (sl ? k - 5.5 : g + 2.5);
    const topOf = (k) => railY(k) + 0.5; // pris dans le profilé
    const cols = sl ? 16 : 1;
    for (let k = 0; k < cols; k++) {
      const p0 = sl ? k : 0, p1 = sl ? k + 1 : 16;
      let hide = CF.up | CF.ahead | CF.back;
      add(1.5, 2.5, p0, p1, bottomOf(k), topOf(k), 'glass', hide);
      // Contremarche du bas : la colonne suivante commence un pixel plus haut.
      if (sl && k < 15) add(1.5, 2.5, p0, p1, bottomOf(k), bottomOf(k) + 1, 'glass', CF.up | CF.down | CF.in | CF.out | CF.back);
    }
    // Chants des bouts, s'ils ne se prolongent pas dans la case voisine.
    const endLo = sl ? o.bottom !== END.cont : o.lo !== END.cont;
    const endHi = sl ? o.top !== END.cont : o.hi !== END.cont;
    if (endLo) add(1.5, 2.5, 0, 1, bottomOf(0), topOf(0), 'glass', CF.up | CF.down | CF.in | CF.out | CF.ahead);
    if (endHi) add(1.5, 2.5, 15, 16, bottomOf(sl ? 15 : 0), topOf(sl ? 15 : 0), 'glass', CF.up | CF.down | CF.in | CF.out | CF.back);
    // Pinces sur potelets : une par giron (deux en droit).
    for (const pc of [4, 12]) {
      const k = sl ? pc - 1 : 0, b = bottomOf(k), fl = floorAt(pc);
      add(1.25, 2.75, pc - 0.75, pc + 0.75, fl, b - 0.5, 'clamp');
      add(0.75, 3.25, pc - 1.25, pc + 1.25, b - 0.5, b + 1.5, 'clamp');
      add(0.5, 3.5, pc - 1.25, pc + 1.25, fl, fl + 0.5, 'clamp'); // platine
    }
    if (style.led) {
      // Rubans de diodes : sous le profilé de part et d'autre du verre, et au pied du panneau.
      for (let k = 0; k < (sl ? 16 : 1); k++) {
        const p0 = sl ? k : 0, p1 = sl ? k + 1 : 16, y = railY(k);
        add(0.9, 1.4, p0, p1, y - 0.3, y, 'led');
        add(2.6, 3.1, p0, p1, y - 0.3, y, 'led');
        add(1.4, 2.6, p0, p1, bottomOf(k) - 0.3, bottomOf(k), 'led');
      }
    }
    return out;
  }

  if (!sl) {
    // Lisse basse (rampes droites).
    if (fam === 'stone') add(0, 4, 0, 16, g, g + 2, 'base');
    else if (fam === 'wood') add(1, 3, 0, 16, g, g + 1.5, 'base');
    else if (fam === 'iron') add(1.25, 2.75, 0, 16, g + 1.5, g + 2.5, 'base');
  } else if (fam === 'stone') {
    // Socle rampant : un bahut sur chaque giron.
    add(0, 4, 0, 8, -8, -6, 'base');
    add(0, 4, 8, 16, 0, 2, 'base');
  } else if (fam === 'iron') {
    // Lisse basse rampante, parallèle aux nez de marche.
    for (let k = 0; k < 16; k++) add(1.25, 2.75, k, k + 1, k - 6, k - 5, 'base');
  }

  const baseTop = (pc) => floorAt(pc) + (fam === 'stone' ? 2 : !sl && fam === 'wood' ? 1.5 : 0);
  if (fam === 'wood' || fam === 'stone') {
    for (const pc of [2, 6, 10, 14]) {
      if (nearPost(pc, fam === 'stone' ? 3.5 : 2.5)) continue;
      const y0 = baseTop(pc), y1 = under(pc + (sl ? 0.75 : 0));
      const h = y1 - y0;
      if (fam === 'wood') {
        // Balustre tourné : dé carré, gorge, vase, bague, fût, collet.
        add(1, 3, pc - 1, pc + 1, y0, y0 + 1.5, 'bal');
        add(1.5, 2.5, pc - 0.5, pc + 0.5, y0 + 1.5, y1, 'bal');
        add(1.25, 2.75, pc - 0.75, pc + 0.75, y0 + h * 0.2, y0 + h * 0.45, 'bal');
        add(1, 3, pc - 1, pc + 1, y0 + h * 0.45, y0 + h * 0.45 + 0.75, 'bal');
        add(1.25, 2.75, pc - 0.75, pc + 0.75, y1 - 1.25, y1, 'bal');
      } else {
        // Balustre de pierre en vase : piédouche, panse, col, chapiteau.
        const at = (a, b, w) => add(2 - w, 2 + w, pc - w, pc + w, y0 + h * a, y0 + h * b, 'bal');
        at(0, 0.1, 1.5); at(0.1, 0.18, 0.75); at(0.18, 0.3, 1.1); at(0.3, 0.55, 1.5); at(0.55, 0.68, 1.1);
        at(0.68, 0.84, 0.7); at(0.84, 0.9, 1.25); at(0.9, 1, 1.5);
      }
    }
  } else if (fam === 'iron') {
    // Barreaudage : un barreau tous les deux pixels, nœud forgé à mi-hauteur un sur deux, anneaux entre.
    for (let pc = 1; pc < 16; pc += 2) {
      if (nearPost(pc, 2)) continue;
      const k = Math.floor(pc);
      const y0 = sl ? k - 5 : g + 2.5, y1 = sl ? railY(k) : railY(0);
      add(1.6, 2.4, pc - 0.4, pc + 0.4, y0, y1, 'bal');
      const mid = (y0 + y1) / 2;
      if ((pc - 1) % 4 === 0) add(1.3, 2.7, pc - 0.7, pc + 0.7, mid - 0.6, mid + 0.6, 'bal');
      else if (!nearPost(pc + 1, 2.5) && pc < 15) {
        // Anneau forgé dans l'intervalle (pc .. pc + 2).
        const cy = mid + (sl ? 1 : 0), c0 = pc + 0.4, c1 = pc + 1.6;
        add(1.75, 2.25, c0, c1, cy + 1.1, cy + 1.5, 'deco');
        add(1.75, 2.25, c0, c1, cy - 1.5, cy - 1.1, 'deco');
        add(1.75, 2.25, c0, c0 + 0.4, cy - 1.1, cy + 1.1, 'deco');
        add(1.75, 2.25, c1 - 0.4, c1, cy - 1.1, cy + 1.1, 'deco');
      }
    }
  } else if (fam === 'copper') {
    // Lisses intermédiaires (tubes parallèles à la main courante), potelets à platine.
    for (let k = 0; k < (sl ? 16 : 1); k++) {
      const p0 = sl ? k : 0, p1 = sl ? k + 1 : 16;
      const a = sl ? k - 4 : g + 5, b = sl ? k : g + 9.5;
      add(1.25, 2.75, p0, p1, a, a + 1.5, 'rail');
      add(1.25, 2.75, p0, p1, b, b + 1.5, 'rail');
    }
    for (const pc of [6, 14]) {
      const p = sl ? pc : pc - 2;
      if (nearPost(p, 3)) continue;
      const fl = floorAt(p);
      add(1, 3, p - 1, p + 1, fl, under(p) + 0.5, 'bal');
      add(0.5, 3.5, p - 1.5, p + 1.5, fl, fl + 0.5, 'cap');
    }
  } else if (fam === 'bamboo') {
    // Tiges debout ligaturées à la main courante et à la lisse.
    for (let k = 0; k < (sl ? 16 : 1); k++) {
      const p0 = sl ? k : 0, p1 = sl ? k + 1 : 16, m = sl ? k - 2.5 : g + 6.5;
      add(1, 3, p0, p1, m, m + 1.5, 'rail');
    }
    for (const pc of [2, 6, 10, 14]) {
      if (nearPost(pc, 2.5)) continue;
      const fl = floorAt(pc), y1 = under(pc + (sl ? 1 : 0)) + 0.5;
      add(1.1, 2.9, pc - 0.9, pc + 0.9, fl, y1, 'bal');
      const m = sl ? Math.floor(pc) - 2.5 : g + 6.5;
      add(0.9, 3.1, pc - 1.1, pc + 1.1, m - 0.5, m + 2, 'lash');
      add(0.9, 3.1, pc - 1.1, pc + 1.1, y1 - 1.5, y1 - 0.5, 'lash');
    }
  }
  return out;
}

/**
 * Boîtes rendues (repère du bloc, 0..1) d'une rampe de forme `code` : voir l'en-tête pour le format.
 */
export function railingBoxes(def, code, edge = def.state.facing ?? 'n') {
  const style = railingStyle(def);
  const s = decodeRailing(code);
  const rot = s.slope ? s.climb : FLAT_ROT[edge];
  const mirror = s.slope ? s.mirror : 0;
  // Axe du fil « le long de la volée » dans le monde : celui de +p.
  const [ax] = xformDir(0, -1, mirror, rot);
  const runAxis = ax !== 0 ? 0 : 2;
  const out = [];
  for (const [x0, x1, p0, p1, y0, y1, part, hide] of canonicalParts(style, s.slope, s)) {
    // Canonique → local : z = 16 − p.
    const a = xformPoint(x0 / 16, (16 - p1) / 16, mirror, rot), b = xformPoint(x1 / 16, (16 - p0) / 16, mirror, rot);
    let skip = 0;
    for (const [bit, dx, dy, dz] of CF_DIRS) {
      if (!(hide & bit)) continue;
      const [wx, wz] = xformDir(dx, dz, mirror, rot);
      skip |= 1 << faceIndex(wx, dy, wz);
    }
    out.push([Math.min(a[0], b[0]), y0 / 16, Math.min(a[1], b[1]), Math.max(a[0], b[0]), y1 / 16, Math.max(a[1], b[1]), part, skip, runAxis]);
  }
  return out;
}

/** Forme d'icône et d'objet tenu : rampe droite fermée par deux poteaux. */
export const RAILING_ICON_CODE = (END.post << 1) | (END.post << 3);
