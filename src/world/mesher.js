// Construction du maillage d'un chunk (exécuté dans un Web Worker).
// Entrée : volume "rembourré" de 18×18 colonnes (le chunk + 1 colonne de chaque voisin),
// pour le culling des faces en bordure, l'occlusion ambiante et la lumière douce par sommet.
//
// Modèles (champ `model` de blocks.json) : cube, liquid, cross, crop, slab, stairs, door, trapdoor,
// fence, fence_gate, wall, pane, ladder, vine, torch, layer, path, lantern, lily, cactus, bed, portal,
// et les mécanismes de voltite : wire (fil), lever, button, plate, repeater, observer, piston,
// piston_head, sensor (voir src/gameplay/voltite.js).
// Les formes en boîtes (modelBoxes) servent aussi aux collisions (src/gameplay/blocks-behaviors.js).
//
// Conventions d'orientation (état `facing`, n = −Z, e = +X, s = +Z, w = −X) :
//   escaliers       : sens de la montée (la partie haute est du côté `facing`)
//   porte           : direction du regard du poseur ; fermée, elle est sur le bord opposé (côté poseur) ;
//                     `hinge` = côté des gonds vu par le poseur ; ouverte, elle pivote vers `facing`
//   trappe, échelle, lianes, torche murale : direction opposée au support (le bloc porteur est derrière)
//   portillon       : direction du regard du poseur (les battants s'ouvrent vers `facing`)
//   lit             : du pied vers la tête
//   levier, bouton  : comme la torche (`floor` = posé au sol)
//   répéteur        : sens du courant (sortie du côté `facing`, entrée à l'opposé)
//   piston          : côté de la tête (6 directions, up et down compris) ; observateur : côté de l'œil
//
// Attributs par sommet (formats imposés par Chunk.js) :
//   info.x = motif + 64 × variante (variante : tuile de sprite, moitié de porte, fil du bois…)
//   info.y = type de face + 8 × (u + 64 × v), u et v en seizièmes (sprites seulement)
//   info.z = ombrage directionnel × teinte de colonne × occlusion ambiante
import { STATION_MODELS, LYRETTE_CONN, STATION_VARIANT, stationRole, stationOffset, stationEndsX, stationBoxes } from './stationModels.js';
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT, PATTERN, PATTERNS, BLOCK_STYLE, withState } from './blocks.js';
import { CATCH } from './flammability.js';
import { TEX_SET, TEX_ROLE, TEX_ROLES, TEX_VARIANT, texVariant, texRoleVariant, texSetOf } from './blockTextures.js';
const PATTERN_COUNT = PATTERNS.length;
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y } from './constants.js';
import { hash2D } from './noise.js';
import { logVariant } from './logWoods.js';
import { railingShape, railingBoxes, railingStyle, cellEdges, partGrain, LED_COLOR } from './railing.js';
import { curtainBoxes, blindBoxes, sillBoxes, planterBoxes, planterSpots, fenetreConn, fenetrePart, slideBox } from './fenetres.js';

export const PAD = S + 2;

export function paddedIndex(x, y, z) {
  // x, z dans -1..16 ; y en coordonnées monde
  return ((x + 1) * PAD + (z + 1)) * H + (y - MIN_Y);
}

// Les 6 faces : direction, 4 sommets (CCW vu de l'extérieur), ombrage directionnel.
const FACES = [
  { dir: [0, 1, 0], shade: 1.0, corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], which: 'top', type: 0 },
  { dir: [0, -1, 0], shade: 0.55, corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], which: 'bottom', type: 1 },
  { dir: [1, 0, 0], shade: 0.8, corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], which: 'side', type: 2 },
  { dir: [-1, 0, 0], shade: 0.75, corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], which: 'side', type: 2 },
  { dir: [0, 0, 1], shade: 0.85, corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], which: 'side', type: 2 },
  { dir: [0, 0, -1], shade: 0.7, corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], which: 'side', type: 2 },
];
const AO_LEVELS = [0.42, 0.62, 0.82, 1.0];

// Types de face envoyés au shader.
export const FACE_TOP = 0, FACE_BOTTOM = 1, FACE_SIDE = 2;
export const FACE_FLAME = 3;        // émissive (flamme de torche, cœur de lanterne)
export const FACE_SPRITE = 4;       // tuile de l'atlas de sprites (TerrainMaterial.js), pixels transparents rejetés
export const FACE_SPRITE_SWAY = 5;  // idem, agitée par le vent (plantes d'un bloc)
export const FACE_SPRITE_LOW = 6;   // moitié basse d'une plante haute
export const FACE_SPRITE_HIGH = 7;  // moitié haute d'une plante haute
const VARIANT = 64;                 // info.x = motif + VARIANT × variante
export const BEACON_CORE_VARIANT = 40; // motif du verre : cœur d'étoile de la balise (TerrainMaterial.js)
const GLOW_VARIANT = 7;             // face FACE_FLAME qui garde la couleur du sommet (voltite, TerrainMaterial.js)

// --- Tables précalculées pour la boucle chaude -------------------------------------------------
const OCCLUDES = new Uint8Array(BLOCK_COUNT);   // cube plein opaque : masque les faces et assombrit (AO)
const LEAFY = new Uint8Array(BLOCK_COUNT);      // feuilles ajourées : faces internes dessinées
const AXIS = new Uint8Array(BLOCK_COUNT);       // bûches : 0 = y, 1 = x, 2 = z
const LIQ = new Uint8Array(BLOCK_COUNT);        // 0 = aucun, 1 = eau (ou bloc immergé), 2 = lave
const LIQ_H = new Float32Array(BLOCK_COUNT);    // hauteur de la surface du liquide dans sa case
const SOLIDISH = new Uint8Array(BLOCK_COUNT);   // retient le liquide (ne tire pas sa surface vers le bas)
const FALLING = new Uint8Array(BLOCK_COUNT);    // liquide qui tombe (colonne pleine)
const WOOD = new Uint8Array(BLOCK_COUNT);       // essence de bois (motifs planches et portes), 0 = chêne
const FRONT = new Uint8Array(BLOCK_COUNT).fill(255); // face avant (bouche des fourneaux), 255 = aucune
const BARREL_AXIS = new Uint8Array(BLOCK_COUNT).fill(255); // tonneau : axe 0 = y, 1 = x, 2 = z ; 255 = pas un tonneau
const SOUL_VENT = new Uint8Array(BLOCK_COUNT);  // sable des âmes : souffle une colonne de bulles dans l'eau
const POOL = new Uint8Array(BLOCK_COUNT);       // eau franche (pas un bloc immergé) : la colonne y monte
const GLASS_FAMILY = new Int16Array(BLOCK_COUNT).fill(-1); // verres et vitres raccordables : n° de famille (bloc de base), −1 = non
const FLAT_TINT = new Uint8Array(BLOCK_COUNT);  // pas de nuance par colonne (verre, bûches : la texture continue d'un bloc à l'autre)
/** Essences de bois, dans l'ordre des variantes du shader (TerrainMaterial.js). */
export const ESSENCES = ['chene', 'epicea', 'bouleau', 'acajou', 'acacia', 'chene_noir', 'cerisier'];
const essenceOf = (key) => {
  if (key.endsWith('_chene_noir')) return 5;
  const i = ESSENCES.findIndex((e) => key.endsWith('_' + e));
  return i < 0 ? 0 : i;
};
/** Tuile de l'atlas de sprites de chaque état (−1 = aucune) : plantes, cultures, nénuphar, lianes. */
export const SPRITE_TILE = new Int16Array(BLOCK_COUNT).fill(-1);
const SPRITE_MODELS = new Set(['cross', 'crop', 'lily', 'vine', 'rail']);
let spriteCount = 0;
for (let i = 0; i < BLOCK_COUNT; i++) {
  const d = BLOCK_DEFS[i];
  // Les dalles doubles opaques masquent et assombrissent comme un cube.
  OCCLUDES[i] = (d.fullCube || (d.model === 'slab' && d.state.type === 'double')) && d.layer === 'opaque' ? 1 : 0;
  if (d.pattern === 'planks' || d.pattern === 'door') WOOD[i] = essenceOf(d.key);
  if (BLOCK_STYLE[d.key]) WOOD[i] = BLOCK_STYLE[d.key];
  // Champylium : la variante choisit la couleur du dessus (0 = carmin, 1 = biscornu).
  if (d.pattern === 'nylium') WOOD[i] = d.key.endsWith('_biscornu') ? 1 : 0;
  LEAFY[i] = d.pattern === 'leaves' ? 1 : 0;
  AXIS[i] = d.state.axis === 'x' ? 1 : d.state.axis === 'z' ? 2 : 0;
  SOLIDISH[i] = d.solid ? 1 : 0;
  SOUL_VENT[i] = d.key === 'sable_ames' || d.key === 'event_bulles' || d.key === 'event_hydrothermal' ? 1 : 0;
  if (d.liquid) {
    POOL[i] = d.layer === 'lava' ? 0 : 1;
    LIQ[i] = d.layer === 'lava' ? 2 : 1;
    LIQ_H[i] = d.state.falling ? 1 : (8 - (d.state.level ?? 0)) / 9;
    FALLING[i] = d.state.falling ? 1 : 0;
  } else if (d.waterlogged) {
    LIQ[i] = 1;
    LIQ_H[i] = 8 / 9;
  }
  if (SPRITE_MODELS.has(d.model)) SPRITE_TILE[i] = spriteCount++;
  // Fourneaux : variante = 4 × sorte (fourneau, haut fourneau, fumoir) + 2 × allumé (+1 sur la face avant).
  // Tonneau : fonds sur les faces dans l'axe de `facing` (couvercle devant), douelles le long de l'axe.
  if (d.key === 'tonneau') {
    BARREL_AXIS[i] = d.state.facing === 'up' || d.state.facing === 'down' ? 0 : d.state.facing === 'e' || d.state.facing === 'w' ? 1 : 2;
    FRONT[i] = { up: 0, down: 1, e: 2, w: 3, s: 4, n: 5 }[d.state.facing] ?? 0;
  }
  // Verre et vitres (« verre… », « vitre… ») : leurs faces se raccordent à celles des blocs identiques voisins.
  if (d.pattern === 'glass' && /^(verre|vitre)/.test(d.key) && (d.fullCube || d.model === 'pane')) GLASS_FAMILY[i] = d.base.first;
  // Bûches et bois : variante = 4 × n° de bois (palette et écorce, logWoods.js) + 2 × tout écorce + fil tourné.
  if (d.pattern === 'log') WOOD[i] = logVariant(d);
  if (GLASS_FAMILY[i] >= 0 || d.pattern === 'log') FLAT_TINT[i] = 1;
  if (d.pattern === 'furnace') {
    WOOD[i] = 4 * Math.max(0, ['fourneau', 'haut_fourneau', 'fumoir'].indexOf(d.key)) + (d.state.lit ? 2 : 0);
    FRONT[i] = { n: 5, e: 2, s: 4, w: 3 }[d.state.facing] ?? 5;
  }
}
export const SPRITE_COUNT = spriteCount;
if (PATTERN_COUNT > 64) throw new Error('Trop de motifs : info.x = motif + 64 × variante');

// --- Formes en boîtes --------------------------------------------------------------------------
// Une boîte = [minX, minY, minZ, maxX, maxY, maxZ, style?] en coordonnées locales (0..1).
const B = (x0, y0, z0, x1, y1, z1, style) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16, style];

export const DIRS = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 0, 1], w: [-1, 0, 0] };
export const DIR_NAMES = ['n', 'e', 's', 'w'];
export const OPPOSITE = { n: 's', e: 'w', s: 'n', w: 'e' };
/** Bits de connexion (barrières, murets, vitres). */
export const CONN = { n: 1, e: 2, s: 4, w: 8, up: 16 };

/** Tourne une boîte décrite pour `facing = n` vers une autre orientation (quarts de tour autour de Y). */
export function rotateBox(b, facing) {
  // Le style 'x' / 'z' (axe des grandes faces d'un panneau) tourne avec la boîte.
  const st = b[6] === 'x' ? 'z' : b[6] === 'z' ? 'x' : b[6];
  if (facing === 'e') return [1 - b[5], b[1], b[0], 1 - b[2], b[4], b[3], st];
  if (facing === 's') return [1 - b[3], b[1], 1 - b[5], 1 - b[0], b[4], 1 - b[2], b[6]];
  if (facing === 'w') return [b[2], b[1], 1 - b[3], b[5], b[4], 1 - b[0], st];
  return b;
}
const rotateAll = (boxes, facing) => (facing === 'n' ? boxes : boxes.map((b) => rotateBox(b, facing)));

/** Le bloc `def` (barrière, muret, vitre) se raccorde-t-il au voisin `n` ? */
export function connectsTo(def, n) {
  if (!n || n.num === 0) return false;
  if (n.fullCube && n.layer === 'opaque') return true;
  if (def.model === 'fence') return n.model === 'fence' || n.model === 'fence_gate';
  if (def.model === 'wall') return n.model === 'wall' || n.model === 'fence_gate';
  if (def.model === 'pane') return n.model === 'pane' || n.model === 'wall' || (n.fullCube && n.pattern === 'glass');
  return false;
}

/** Voisins d'une rampe de fer (modèle 'pole') : rampe au-dessus, en dessous, plafond plein. */
export const POLE = { up: 1, down: 2, ceiling: 4, floor: 8 };
/** Variante du motif « metal » de chaque pièce de la rampe (shader de terrain : 16 fût, 17 manchon, 18 platine, 19 boulon, 20 bouchon). */
export const POLE_PART = { shaft: 16, collar: 17, plate: 18, bolt: 19, cap: 20 };
export function poleMask(get) {
  const above = BLOCK_DEFS[get(0, 1, 0)], below = BLOCK_DEFS[get(0, -1, 0)];
  return (above?.model === 'pole' ? POLE.up : 0) | (below?.model === 'pole' ? POLE.down : 0)
    | (above?.fullCube && above.layer === 'opaque' ? POLE.ceiling : 0)
    | (below?.solid && below.model !== 'pole' ? POLE.floor : 0);
}

/** Connexions d'une tige de lyrette : lyrettes voisines (6 directions), sol porteur dessous. Fleur : aucune. */
export function lyretteMask(def, get) {
  if (def.state?.age !== undefined) return 0;
  let m = 0;
  for (const [k, d] of Object.entries({ n: [0, 0, -1], e: [1, 0, 0], s: [0, 0, 1], w: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] })) {
    const o = BLOCK_DEFS[get(d[0], d[1], d[2])];
    if (o?.model === 'lyrette' || (k === 'down' && o?.fullCube && o.solid && o.layer !== 'liquid')) m |= LYRETTE_CONN[k];
  }
  return m || LYRETTE_CONN.down;
}

/** Masque de connexions d'un bloc à partir d'une fonction `get(dx, dy, dz) → numéro` de ses voisins. */
export function connectionMask(def, get) {
  let m = 0;
  for (const k of DIR_NAMES) {
    const d = DIRS[k];
    if (connectsTo(def, BLOCK_DEFS[get(d[0], 0, d[2])])) m |= CONN[k];
  }
  if (def.model === 'wall' && get(0, 1, 0) !== 0) m |= CONN.up;
  return m;
}

// --- Voltite (src/gameplay/voltite.js) --------------------------------------------------------
/** Directions des blocs orientés dans les 6 sens (pistons, observateurs). */
export const DIRS6 = { ...DIRS, up: [0, 1, 0], down: [0, -1, 0] };
export const OPPOSITE6 = { ...OPPOSITE, up: 'down', down: 'up' };
const IS_WIRE = new Uint8Array(BLOCK_COUNT);
/** Mécanismes auxquels le fil se raccorde (dans toutes les directions). */
const WIRE_LINKS = new Set(['torche_voltite', 'levier', 'capteur_jour', 'bloc_voltite', 'cible']);
/** Modèles auxquels le fil se raccorde dans toutes les directions (boutons et plaques de chaque matière). */
const WIRE_LINK_MODELS = new Set(['button', 'plate']);
for (let i = 0; i < BLOCK_COUNT; i++) if (BLOCK_DEFS[i].model === 'wire') IS_WIRE[i] = 1;
export const isWire = (num) => IS_WIRE[num] === 1;
/** Cube plein opaque (masque ses voisins ; conduit le courant de voltite). */
export const occludes = (num) => OCCLUDES[num] === 1;

/** Le fil se raccorde-t-il au bloc `n`, situé du côté `k` (n, e, s, w) ? */
function wireLinksTo(n, k) {
  if (!n) return false;
  if (n.model === 'wire' || WIRE_LINKS.has(n.key) || WIRE_LINK_MODELS.has(n.model)) return true;
  if (n.model === 'repeater' || n.model === 'comparator') return n.state.facing === k || n.state.facing === OPPOSITE[k];
  if (n.model === 'observer') return n.state.facing === k; // sa sortie (dos) regarde le fil
  return false;
}

/**
 * Raccords d'un fil de voltite d'après ses voisins (`get(dx, dy, dz)` → numéro) : bits CONN n, e, s, w
 * pour les bras, et CONN[k] << 4 quand le fil grimpe sur le bloc voisin du côté k. Un fil passe à la
 * marche au-dessus si rien d'opaque ne le recouvre, et à la marche en dessous si le côté est dégagé.
 */
export function wireMask(get) {
  let m = 0;
  const covered = OCCLUDES[get(0, 1, 0)] === 1;
  for (const k of DIR_NAMES) {
    const d = DIRS[k];
    const side = get(d[0], 0, d[2]);
    if (wireLinksTo(BLOCK_DEFS[side], k)) { m |= CONN[k]; continue; }
    if (!covered && OCCLUDES[side] === 1 && IS_WIRE[get(d[0], 1, d[2])]) { m |= CONN[k] | (CONN[k] << 4); continue; }
    if (OCCLUDES[side] !== 1 && IS_WIRE[get(d[0], -1, d[2])]) m |= CONN[k];
  }
  return m;
}

/** Directions (n, e, s, w) vers lesquelles un fil envoie son courant : ses bras ; un bras seul file tout droit ; sans bras, partout. */
export function wirePointing(mask) {
  const arms = mask & 15;
  if (arms === 0) return 15;
  if (arms === CONN.n || arms === CONN.s) return CONN.n | CONN.s;
  if (arms === CONN.e || arms === CONN.w) return CONN.e | CONN.w;
  return arms;
}

/** Couleur d'un fil selon sa puissance 0..15 (rouge sombre éteint, vif allumé). */
export function wireColor(power) {
  const k = power / 15;
  // Allumé, le fil est émissif (le shader ajoute ~2 × la couleur) : on garde le vert très bas pour rester rouge.
  return power > 0 ? [0.3 + 0.45 * k, 0.004 + 0.006 * k, 0.004] : [0.3, 0.03, 0.02];
}

/** Tourne une boîte décrite pour `facing = up` vers l'une des 6 directions. */
export function orientBox(b, facing) {
  if (facing === 'up' || !facing) return b;
  if (facing === 'down') return [b[0], 1 - b[4], 1 - b[5], b[3], 1 - b[1], 1 - b[2], b[6]];
  const n = [b[0], b[2], 1 - b[4], b[3], b[5], 1 - b[1], b[6]]; // +Y devient −Z (nord)
  return rotateBox(n, facing);
}
const orientAll = (boxes, facing) => boxes.map((b) => orientBox(b, facing));

/** Couleur d'une boîte de mécanisme selon son style (rendu et icônes) ; null = couleurs du bloc. */
export function boxStyleColor(def, style) {
  const st = def.state;
  switch (style) {
    case 'stone': return [0.55, 0.55, 0.55];
    case 'handle': case 'rod': return [0.5, 0.37, 0.21];
    case 'pin': return st.powered ? [0.6, 0.008, 0.004] : [0.38, 0.08, 0.06];
    case 'face': return def.top;
    case 'obsface': return [0.3, 0.3, 0.33];
    case 'obsback': return st.powered ? [0.6, 0.008, 0.004] : [0.42, 0.24, 0.22];
    case 'sensor': return st.power > 0 ? [0.55, 0.7, 0.9] : def.top;
    // Comparateur : plots arrière allumés en sortie, plot avant allumé en mode soustraction.
    case 'cpin': return st.power > 0 ? [0.6, 0.008, 0.004] : [0.38, 0.08, 0.06];
    case 'fpin': return st.mode === 'subtract' ? [0.6, 0.008, 0.004] : [0.38, 0.08, 0.06];
    case 'dface': return def.side.map((c) => c * 0.82);
    case 'hole': return [0.08, 0.08, 0.09];
    case 'ring': return [0.78, 0.16, 0.14];
    case 'metal': return [0.7, 0.7, 0.74];
    case 'string': return st.powered ? [0.62, 0.6, 0.58] : [0.86, 0.86, 0.84];
    // Blocs fonctionnels (feu de camp, bougies, chaudron, pupitre, baguette).
    case 'log': return def.side;
    case 'ember': return st.lit !== false ? [0.42, 0.14, 0.03] : [0.16, 0.14, 0.13];
    case 'flame': return def.top;
    case 'wick': return [0.16, 0.13, 0.11];
    case 'water': return [0.16, 0.32, 0.78];
    case 'lava': return [0.4, 0.13, 0.02];
    case 'book': return [0.46, 0.2, 0.13];
    case 'glowrod': return [0.38, 0.36, 0.44];
    case 'body': return def.side;
    case 'pillow': return [0.94, 0.92, 0.84];
    case 'canvas': return [0.9, 0.86, 0.76];
    case 'siron': case 'schain': return [0.27, 0.27, 0.3];
    case 'fback': return [0.32, 0.1, 0.12];
    case 'leaf': return def.top;
    case 'tip': return [0.24, 0.34, 0.1];
    default: return null;
  }
}

const boxCache = new Map();

/**
 * Boîtes de rendu d'un bloc non cubique (aussi utilisées pour les collisions des formes simples).
 * `conn` : masque de connexions pour les barrières, murets et vitres.
 */
export function modelBoxes(def, conn = 0) {
  const key = def.num * 256 + conn;
  let boxes = boxCache.get(key);
  if (!boxes) {
    boxes = computeBoxes(def, conn);
    boxCache.set(key, boxes);
  }
  return boxes;
}

function computeBoxes(def, conn) {
  const st = def.state;
  const station = STATION_MODELS[def.model];
  if (station) return rotateAll(stationBoxes(station, st, conn).map((b) => B(...b)), st.facing ?? 'n');
  switch (def.model) {
    case 'slab':
      return st.type === 'double' ? [B(0, 0, 0, 16, 16, 16)] : st.type === 'top' ? [B(0, 8, 0, 16, 16, 16)] : [B(0, 0, 0, 16, 8, 16)];
    case 'stairs': {
      // Partie haute pleine du côté de la montée, marche basse (ou haute, à l'envers) de l'autre.
      const step = st.half === 'top' ? B(0, 8, 8, 16, 16, 16) : B(0, 0, 8, 16, 8, 16);
      return rotateAll([B(0, 0, 0, 16, 16, 8), step], st.facing);
    }
    case 'door': {
      // Porte coulissante (fenetres.js) : ouverte, le vantail est rentré dans le mur.
      if (def.slide) return rotateAll([B(...slideBox(st), 'z')], st.facing);
      if (!st.open) return rotateAll([B(0, 0, 13, 16, 16, 16, 'z')], st.facing);
      return rotateAll([st.hinge === 'right' ? B(13, 0, 0, 16, 16, 16, 'x') : B(0, 0, 0, 3, 16, 16, 'x')], st.facing);
    }
    case 'trapdoor':
      if (st.open) return rotateAll([B(0, 0, 13, 16, 16, 16, 'z')], st.facing);
      return [st.half === 'top' ? B(0, 13, 0, 16, 16, 16, 'y') : B(0, 0, 0, 16, 3, 16, 'y')];
    case 'fence': {
      const out = [B(6, 0, 6, 10, 16, 10)];
      for (const k of DIR_NAMES) {
        if (!(conn & CONN[k])) continue;
        out.push(rotateBox(B(7, 6, 0, 9, 9, 6), k), rotateBox(B(7, 12, 0, 9, 15, 6), k));
      }
      return out;
    }
    case 'fence_gate': {
      const posts = [B(0, 5, 7, 2, 16, 9), B(14, 5, 7, 16, 16, 9)];
      const leaves = st.open
        ? [B(0, 6, 1, 2, 9, 7), B(0, 12, 1, 2, 15, 7), B(0, 9, 1, 2, 12, 3),
          B(14, 6, 1, 16, 9, 7), B(14, 12, 1, 16, 15, 7), B(14, 9, 1, 16, 12, 3)]
        : [B(2, 6, 7, 14, 9, 9), B(2, 12, 7, 14, 15, 9), B(6, 9, 7, 10, 12, 9)];
      return rotateAll([...posts, ...leaves], st.facing);
    }
    case 'wall': {
      const c = conn & 15;
      // Mur droit sans rien au-dessus : un segment continu, sans poteau.
      if (!(conn & CONN.up) && c === (CONN.n | CONN.s)) return [B(5, 0, 0, 11, 14, 16)];
      if (!(conn & CONN.up) && c === (CONN.e | CONN.w)) return [B(0, 0, 5, 16, 14, 11)];
      const out = [B(4, 0, 4, 12, 16, 12)];
      for (const k of DIR_NAMES) if (conn & CONN[k]) out.push(rotateBox(B(5, 0, 0, 11, 14, 4), k));
      return out;
    }
    case 'pane': {
      let c = conn & 15;
      if (c === 0) c = 15; // isolée : une croix
      const out = [];
      const ns = c & (CONN.n | CONN.s);
      if (ns) {
        out.push(B(7, 0, c & CONN.n ? 0 : 7, 9, 16, c & CONN.s ? 16 : 9, 'z'));
        if (c & CONN.e) out.push(B(9, 0, 7, 16, 16, 9, 'x'));
        if (c & CONN.w) out.push(B(0, 0, 7, 7, 16, 9, 'x'));
      } else {
        out.push(B(c & CONN.w ? 0 : 7, 0, 7, c & CONN.e ? 16 : 9, 16, 9, 'x'));
      }
      return out;
    }
    case 'ladder':
    case 'vine':
      return rotateAll([B(0, 0, 15, 16, 16, 16, 'z')], st.facing);
    case 'layer':
      return [B(0, 0, 0, 16, (st.layers ?? 1) * 2, 16)];
    case 'path':
      return [B(0, 0, 0, 16, 15, 16)];
    case 'carpet':
      return [B(0, 0, 0, 16, 1, 16)];
    case 'cactus':
      return [B(1, 0, 1, 15, 16, 15)];
    case 'bamboo':
      return [B(5, 0, 5, 11, 16, 11)];
    case 'lantern':
      return lanternBoxes(def.key, st.hanging).map((b) => B(...b));
    case 'bed': {
      const head = st.part === 'head';
      const out = [B(0, 3, 0, 16, 6, 16, 'wood')];
      if (head) {
        out.push(B(0, 0, 0, 3, 3, 3, 'wood'), B(13, 0, 0, 16, 3, 3, 'wood'));
        out.push(B(0, 6, 0, 16, 9, 7, 'sheet'), B(0, 6, 7, 16, 9, 16, 'blanket'), B(2, 9, 1, 14, 10, 6, 'pillow'));
      } else {
        out.push(B(0, 0, 13, 3, 3, 16, 'wood'), B(13, 0, 13, 16, 3, 16, 'wood'));
        out.push(B(0, 6, 0, 16, 9, 16, 'blanket'));
      }
      return rotateAll(out, st.facing);
    }
    case 'wire': {
      if ((conn & 15) === 0) return [B(5, 0, 5, 11, 0.5, 11)];
      const out = [B(6, 0, 6, 10, 0.5, 10)];
      const point = wirePointing(conn);
      for (const k of DIR_NAMES) {
        if (point & CONN[k]) out.push(rotateBox(B(6, 0, 0, 10, 0.5, 6), k));
        if (conn & (CONN[k] << 4)) out.push(rotateBox(B(6, 0, 0, 10, 16, 0.5), k));
      }
      return out;
    }
    case 'lever': {
      const on = st.powered;
      if (st.facing === 'floor') return [B(5, 0, 4, 11, 3, 12, 'stone'), on ? B(7, 3, 5, 9, 11, 7, 'handle') : B(7, 3, 9, 9, 11, 11, 'handle')];
      return rotateAll([B(5, 4, 13, 11, 12, 16, 'stone'), on ? B(7, 9, 5, 9, 11, 13, 'handle') : B(7, 5, 5, 9, 7, 13, 'handle')], st.facing);
    }
    case 'button': {
      const d = st.powered ? 1 : 2;
      if (st.facing === 'floor') return [B(5, 0, 6, 11, d, 10)];
      return rotateAll([B(5, 6, 16 - d, 11, 10, 16)], st.facing);
    }
    case 'plate':
      return [B(1, 0, 1, 15, st.powered || st.power > 0 ? 0.5 : 1, 15)];
    case 'comparator':
      return rotateAll([B(0, 0, 0, 16, 2, 16, 'stone'), B(4, 2, 11, 6, 6, 13, 'cpin'), B(10, 2, 11, 12, 6, 13, 'cpin'),
        B(7, 2, 2, 9, st.mode === 'subtract' ? 6 : 5, 4, 'fpin')], st.facing);
    case 'hopper': {
      // Cuve (quatre bords, fond sombre), corps, puis bec vers le bas ou sur le côté.
      const out = [B(0, 10, 0, 16, 16, 2), B(0, 10, 14, 16, 16, 16), B(0, 10, 2, 2, 16, 14), B(14, 10, 2, 16, 16, 14),
        B(2, 10, 2, 14, 11, 14, 'hole'), B(4, 4, 4, 12, 10, 12)];
      out.push(st.facing === 'down' ? B(6, 0, 6, 10, 4, 10) : rotateBox(B(6, 4, 0, 10, 8, 4), st.facing));
      return out;
    }
    case 'dispenser': {
      // Décrit pour `facing = up` : la bouche dessus (ronde pour le distributeur, en croix pour le lanceur).
      const mouth = def.key === 'lanceur'
        ? [B(4, 16, 7, 12, 16.1, 9, 'hole'), B(7, 16, 4, 9, 16.1, 12, 'hole')]
        : [B(5, 16, 5, 11, 16.1, 11, 'hole')];
      return orientAll([B(0, 0, 0, 16, 15.95, 16), B(0, 15.95, 0, 16, 16, 16, 'dface'), ...mouth], st.facing);
    }
    case 'target': {
      const out = [B(0, 0, 0, 16, 16, 16)];
      const face = [B(3, 16, 3, 13, 16.1, 5, 'ring'), B(3, 16, 11, 13, 16.1, 13, 'ring'), B(3, 16, 5, 5, 16.1, 11, 'ring'),
        B(11, 16, 5, 13, 16.1, 11, 'ring'), B(6.5, 16, 6.5, 9.5, 16.1, 9.5, 'ring')];
      for (const f of ['up', 'down', 'n', 'e', 's', 'w']) out.push(...orientAll(face, f));
      return out;
    }
    case 'hook': {
      const ring = st.powered ? B(6.5, 5, 6, 9.5, 7, 14, 'metal') : B(6.5, 7, 6, 9.5, 9, 14, 'metal');
      return rotateAll([B(6, 2, 14, 10, 12, 16, 'handle'), B(7, 6, 13, 9, 10, 14, 'metal'), ring], st.facing);
    }
    case 'chain': {
      // Deux maillons croisés, dans l'axe de la chaîne.
      const links = [B(6.5, 0, 7.5, 9.5, 16, 8.5), B(7.5, 0, 6.5, 8.5, 16, 9.5)];
      if (st.axis === 'x') return links.map((b) => [b[1], b[0], b[2], b[4], b[3], b[5]]);
      if (st.axis === 'z') return links.map((b) => [b[0], b[2], b[1], b[3], b[5], b[4]]);
      return links;
    }
    case 'pole': {
      // Rampe de fer : tube d'acier de 4 pixels. `conn` : POLE.up / POLE.down (rampe au-dessus / en
      // dessous), POLE.ceiling (plafond plein au-dessus), POLE.floor (posée sur un bloc : la platine). Manchon d'accouplement à chaque jointure,
      // platine boulonnée en tôle larmée au pied, platine de plafond ou bouchon poli en haut.
      const up = conn & POLE.up;
      const out = [B(6, conn & POLE.floor ? 1 : 0, 6, 10, up || conn & POLE.ceiling ? 16 : 15, 10, 'shaft')];
      if (!(conn & POLE.floor)) out.push(B(5, 0, 5, 11, 2, 11, 'collar'));
      else {
        out.push(B(2, 0, 2, 14, 1, 14, 'plate'), B(5, 1, 5, 11, 3, 11, 'collar'));
        for (const [bx, bz] of [[3, 3], [12, 3], [3, 12], [12, 12]]) out.push(B(bx, 1, bz, bx + 1, 1.5, bz + 1, 'bolt'));
      }
      if (!up) {
        if (conn & POLE.ceiling) {
          out.push(B(3, 15, 3, 13, 16, 13, 'plate'), B(5, 13, 5, 11, 15, 11, 'collar'));
          for (const [bx, bz] of [[4, 4], [11, 4], [4, 11], [11, 11]]) out.push(B(bx, 14.5, bz, bx + 1, 15, bz + 1, 'bolt'));
        } else out.push(B(5, 14, 5, 11, 15, 11, 'collar'), B(6.5, 15, 6.5, 9.5, 16, 9.5, 'cap'));
      }
      return out;
    }
    case 'railing': return railingBoxes(def, conn);
    // Fenêtres (fenetres.js) : `conn` vient de fenetreConn (raccords, colonne de stores, appui).
    case 'curtain': return curtainBoxes(def, conn);
    case 'blind': return blindBoxes(def, conn);
    case 'sill': return sillBoxes(def);
    case 'planter': return planterBoxes(def, conn);
    case 'tripwire': {
      const y = st.powered ? 1 : 1.5;
      return [st.axis === 'x' ? B(0, y, 7.75, 16, y + 0.25, 8.25, 'string') : B(7.75, y, 0, 8.25, y + 0.25, 16, 'string')];
    }
    case 'repeater': {
      const back = 6 + 2 * ((st.delay ?? 1) - 1);
      return rotateAll([B(0, 0, 0, 16, 2, 16, 'stone'), B(7, 2, 2, 9, 7, 4, 'pin'), B(7, 2, back, 9, 7, back + 2, 'pin')], st.facing);
    }
    case 'chest': {
      // Coffre (décrit pour `facing = n`, façade au nord) : caisse de 14 × 10 × 14, couvercle de 4 de
      // haut par-dessus, moraillon qui pend du couvercle sur la façade. Rendu : chestBoxesOpen et pushModel.
      // Double coffre : 'left' a sa moitié jumelle du côté +x (dans ce repère), 'right' du côté −x ; la
      // caisse va jusqu'au bord commun et le moraillon est à cheval sur la jointure.
      if (st.type === 'left') return rotateAll([B(1, 0, 1, 16, 10, 15, 'cbody'), B(1, 10, 1, 16, 14, 15, 'clid'), B(15, 7, 0.2, 16, 11, 1, 'clatch')], st.facing);
      if (st.type === 'right') return rotateAll([B(0, 0, 1, 15, 10, 15, 'cbody'), B(0, 10, 1, 15, 14, 15, 'clid'), B(0, 7, 0.2, 1, 11, 1, 'clatch')], st.facing);
      return rotateAll([B(1, 0, 1, 15, 10, 15, 'cbody'), B(1, 10, 1, 15, 14, 15, 'clid'), B(7, 7, 0.2, 9, 11, 1, 'clatch')], st.facing);
    }
    case 'workbench':
      // Établi (décrit pour `facing = n`, façade au nord) : plateau épais de 4 sur quatre pieds de 3 × 3,
      // ceintures sous le plateau, tiroir en façade, presse à bois sur le pied avant gauche, étagère basse
      // avec des planches en réserve ; marteau et équerre posés dessus, scie accrochée sur le flanc.
      return rotateAll([
        B(0, 11, 0, 16, 15, 16, 'wtop'),
        B(1, 0, 1, 4, 11, 4, 'wleg'), B(12, 0, 1, 15, 11, 4, 'wleg'), B(1, 0, 12, 4, 11, 15, 'wleg'), B(12, 0, 12, 15, 11, 15, 'wleg'),
        B(4, 8, 13, 12, 11, 14, 'wapron'), B(1.5, 8, 4, 2.5, 11, 12, 'wapron'), B(13.5, 8, 4, 14.5, 11, 12, 'wapron'),
        B(4, 7, 1.5, 12, 11, 12, 'wdrawer'),
        B(0, 8, 0, 4, 11, 1, 'wjaw'),
        B(1.5, 2, 1.5, 14.5, 4, 14.5, 'wshelf'),
        B(4.5, 4, 4, 11.5, 5, 13, 'wstock'), B(5.5, 5, 3.5, 10.5, 6, 12, 'wstock'),
        B(10, 15, 3.5, 11, 15.75, 10.5, 'whandle'), B(9, 15, 10, 12, 16, 11.5, 'wiron'),
        B(2.5, 15, 3, 3.5, 15.25, 9, 'wsquare'), B(3.5, 15, 8, 8, 15.25, 9, 'wsquare'),
        B(15.25, 5, 4, 15.75, 10, 11, 'wsaw'), B(15.1, 6.5, 11, 15.9, 10, 13, 'whandle'),
      ], st.facing);
    case 'candle': {
      const spots = [[[7, 7, 7]], [[5, 7, 7], [9, 8, 5]], [[5, 8, 5], [8, 5, 7], [9, 9, 4]], [[4, 5, 6], [9, 4, 7], [5, 9, 5], [10, 9, 4]]][(st.count ?? 1) - 1];
      const out = [];
      for (const [cx, cz, h] of spots) {
        out.push(B(cx, 0, cz, cx + 2, h, cz + 2, 'body'), B(cx + 0.75, h, cz + 0.75, cx + 1.25, h + 1, cz + 1.25, 'wick'));
        if (st.lit) out.push(B(cx + 0.5, h + 1, cz + 0.5, cx + 1.5, h + 2.5, cz + 1.5, 'flame'));
      }
      return out;
    }
    case 'rod':
      // Décrit pour `facing = up` : paratonnerre (tige et pointe) ou baguette lumineuse (socle et tige).
      return orientAll(def.key === 'baguette_lumineuse'
        ? [B(6, 0, 6, 10, 1, 10, 'body'), B(7, 1, 7, 9, 16, 9, 'glowrod')]
        : [B(7.25, 0, 7.25, 8.75, 13, 8.75), B(6.5, 13, 6.5, 9.5, 16, 9.5)], st.facing);
    // Boîte à clapet : cube plein, ou seulement la coque basse quand le couvercle est soulevé (render/shellBoxes.js).
    case 'shellbox':
      return [st.ouvert ? B(0, 0, 0, 16, 12, 16) : B(0, 0, 0, 16, 16, 16)];
    // Mannequin d'armurier : le terrain ne dessine que le socle de pierre lisse ; le support de bois et son
    // armure sont des objets à part (render/mannequins.js), qui bougent et prennent des poses.
    case 'mannequin':
      return st.half === 'lower' ? [B(1, 0, 1, 15, 1, 15, 'stone')] : [];
    // Balise : coque de verre, socle d'obsidienne, cœur d'étoile lumineux (styles lus par pushBeacon et les icônes).
    case 'beacon':
      return [B(0, 0, 0, 16, 16, 16, 'bglass'), B(2, 0.01, 2, 14, 3, 14, 'bobs'), B(3, 3, 3, 13, 13, 13, 'bcore')];
    // Mobilier (lot 3b). Décrits pour `facing = n` : la face avant (texte, image, objets) regarde −Z.
    case 'sign':
      // Pancarte : planche à deux lattes (le texte se pose sur sa face avant, render/blockDecor.js), poteau
      // équarri fiché en terre ; au mur, deux taquets la tiennent.
      return rotateAll((st.mur ? [[0, 4, 14.5, 16, 8, 16, 'sboard'], [0, 8, 14.5, 16, 12, 16, 'sboard']]
        : [[7.25, 0, 7.25, 8.75, 8, 8.75, 'spost'], [0, 8, 7.25, 16, 12, 8.75, 'sboard'], [0, 12, 7.25, 16, 16, 8.75, 'sboard'],
          [7, 6, 8.75, 9, 9, 9.75, 'siron']]).map((b) => B(...b)), st.facing);
    case 'hanging_sign':
      // Pancarte suspendue : planche cerclée, pitons, chaînes à maillons alternés jusqu'au plafond.
      return rotateAll([[1, 0, 7.25, 15, 10, 8.75, 'shang'],
        [2.75, 10, 7.5, 4.25, 11, 8.5, 'siron'], [11.75, 10, 7.5, 13.25, 11, 8.5, 'siron'],
        [3, 11, 7.75, 4, 13, 8.25, 'schain'], [3.25, 13, 7.25, 3.75, 15, 8.75, 'schain'], [3, 15, 7.75, 4, 16, 8.25, 'schain'],
        [12, 11, 7.75, 13, 13, 8.25, 'schain'], [12.25, 13, 7.25, 12.75, 15, 8.75, 'schain'], [12, 15, 7.75, 13, 16, 8.25, 'schain']].map((b) => B(...b)), st.facing);
    case 'shelf':
      return rotateAll([B(0, 0, 13, 16, 16, 16), B(0, 14, 0, 16, 16, 13), B(0, 0, 0, 16, 2, 13), B(0, 2, 0, 1, 14, 13), B(15, 2, 0, 16, 14, 13)], st.facing);
    case 'banner':
      return rotateAll(st.mur ? [B(1, 14, 14, 15, 16, 16, 'handle'), B(1, -12, 14.5, 15, 14, 15.5)]
        : [B(7.25, 0, 7.25, 8.75, 30, 8.75, 'handle'), B(1, 28, 6.75, 15, 30, 9.25, 'handle'), B(1, 3, 6.25, 15, 28, 7.25)], st.facing);
    case 'cushion':
      return [B(1, 0, 1, 15, 4, 15), B(2, 4, 2, 14, 5, 14)];
    case 'pot':
      return [B(5, 0, 5, 11, 6, 11)];
    case 'vase':
      return rotateAll([B(4, 0, 4, 12, 11, 12), B(5.5, 11, 5.5, 10.5, 13, 10.5), B(4.5, 13, 4.5, 11.5, 15, 11.5)], st.facing);
    case 'painting':
      return rotateAll([B(0, 0, 15, 16, 16, 16), B(1, 1, 14.9, 15, 15, 15, 'canvas')], st.facing);
    case 'frame':
      // Cadre : fond de feutre, moulure à quatre baguettes en relief (dorée pour le cadre luisant) ; l'objet
      // se pose dans le creux (render/blockDecor.js).
      return orientAll([[2, 0, 2, 14, 0.5, 14, 'fback'], [2, 0.5, 2, 14, 1.5, 3.5, 'fwood'], [2, 0.5, 12.5, 14, 1.5, 14, 'fwood'],
        [2, 0.5, 3.5, 3.5, 1.5, 12.5, 'fwood'], [12.5, 0.5, 3.5, 14, 1.5, 12.5, 'fwood']].map((b) => B(...b)), st.facing);
    case 'scaffold':
      return [B(0, 14, 0, 16, 16, 16), B(0, 0, 0, 2, 14, 2), B(14, 0, 0, 16, 14, 2), B(0, 0, 14, 2, 14, 16), B(14, 0, 14, 16, 14, 16),
        B(2, 6, 0, 14, 8, 1), B(2, 6, 15, 14, 8, 16)];
    // Végétation (lot 4a).
    case 'pickle': {
      const spots = [[[6, 6]], [[3, 4], [9, 8]], [[3, 3], [10, 4], [6, 10]], [[2, 2], [10, 3], [3, 10], [10, 10]]][(st.count ?? 1) - 1];
      const out = [];
      for (const [px, pz] of spots) out.push(B(px, 0, pz, px + 4, 6, pz + 4), B(px + 1, 6, pz + 1, px + 3, 7.5, pz + 3, 'tip'));
      return out;
    }
    case 'big_leaf':
      return [B(7, 0, 7, 9, 15, 9, 'body'), B(0, 15, 0, 16, 16, 16, 'leaf')];
    case 'azalea':
      return [B(6.5, 0, 6.5, 9.5, 8, 9.5, 'handle'), B(0, 8, 0, 16, 16, 16)];
    case 'howler':
      return [B(0, 0, 0, 16, 8, 16), B(1, 8, 1, 15, 15, 15, 'canvas'), B(3, 15, 3, 13, 15.2, 13, 'hole')];
    case 'straw_bed':
      return [B(0, 0, 0, 16, 5, 16), B(3, 5, 1, 13, 7, 5, 'pillow')];
    case 'sensor':
      return [B(0, 0, 0, 16, 6, 16, 'sensor')];
    case 'observer':
      // Décrit pour `facing = up` : l'œil dessus, la sortie dessous.
      return orientAll([B(0, 1, 0, 16, 15, 16), B(0, 15, 0, 16, 16, 16, 'obsface'), B(0, 0, 0, 16, 1, 16, 'obsback')], st.facing);
    case 'piston':
      return orientAll(st.extended ? [B(0, 0, 0, 16, 12, 16)] : [B(0, 0, 0, 16, 12, 16), B(0, 12, 0, 16, 16, 16, 'face')], st.facing);
    case 'piston_head':
      return orientAll([B(0, 12, 0, 16, 16, 16, 'face'), B(6, -4, 6, 10, 12, 10, 'rod')], st.facing);
    case 'socle':
      // Socle de clé (Ιωάννα) : plinthe, marche, fût, chapiteau, plateau, berceau de la clé et quatre pinacles.
      return [
        B(0, 0, 0, 16, 3, 16), B(1, 3, 1, 15, 5, 15), B(3, 5, 3, 13, 11, 13), B(2, 11, 2, 14, 13, 14), B(1, 13, 1, 15, 15, 15),
        B(5.5, 15, 5.5, 10.5, 16, 10.5),
        B(1, 15, 1, 3, 16.5, 3), B(13, 15, 1, 15, 16.5, 3), B(1, 15, 13, 3, 16.5, 15), B(13, 15, 13, 15, 16.5, 15),
      ];
    case 'cadre_etoile':
      // Cadre d'Ιωάννα : dalle de marbre et étoile à quatre branches serties en relief, rivets aux coins.
      return [
        B(0, 0, 0, 16, 13, 16),
        B(6, 13, 6, 10, 16, 10), B(7, 13, 2, 9, 15, 14), B(2, 13, 7, 14, 15, 9), B(7.5, 13, 0.5, 8.5, 14, 15.5), B(0.5, 13, 7.5, 15.5, 14, 8.5),
        B(4.5, 13, 4.5, 6, 14, 6), B(10, 13, 4.5, 11.5, 14, 6), B(4.5, 13, 10, 6, 14, 11.5), B(10, 13, 10, 11.5, 14, 11.5),
        B(0, 13, 0, 1.5, 14, 1.5), B(14.5, 13, 0, 16, 14, 1.5), B(0, 13, 14.5, 1.5, 14, 16), B(14.5, 13, 14.5, 16, 14, 16),
      ];
    case 'cadre_conque':
      // Cadre d'Άβυσσος : dalle de pierre des marées, spirale de conque en relief (quatre marches qui
      // tournent vers le centre), et une perle de nacre sertie au milieu.
      return [
        B(0, 0, 0, 16, 13, 16),
        B(1, 13, 1, 15, 14, 4), B(12, 13, 4, 15, 14.8, 15), B(1, 13, 12, 12, 15.4, 15), B(1, 13, 4, 4, 16, 12),
        B(6, 13, 6, 10, 15, 10), B(7, 15, 7, 9, 16, 9),
      ];
    case 'benitier':
      // Bénitier géant : valve du bas en côtes, valve du haut entrouverte, manteau bleu et la perle au milieu.
      return [
        B(1, 0, 2, 15, 2, 14), B(0, 2, 1, 16, 5, 15),
        B(1, 5, 1, 3, 7, 15), B(13, 5, 1, 15, 7, 15), B(3, 5, 1, 13, 6, 3), B(3, 5, 13, 13, 6, 15),
        B(3, 5, 3, 13, 5.5, 13),
        B(6.5, 5.5, 6.5, 9.5, 8.5, 9.5),
        B(0, 8, 1, 16, 11, 7), B(1, 11, 2, 15, 12, 6),
      ];
    case 'oursin':
      // Oursin : boule hérissée de piquants (cubes fins dans les huit directions).
      return [
        B(4, 0, 4, 12, 7, 12), B(5, 7, 5, 11, 8, 11),
        B(7.5, 7, 7.5, 8.5, 12, 8.5), B(1, 3, 7.5, 4, 4, 8.5), B(12, 3, 7.5, 15, 4, 8.5), B(7.5, 3, 1, 8.5, 4, 4), B(7.5, 3, 12, 8.5, 4, 15),
        B(3, 6, 3, 4, 9, 4), B(12, 6, 3, 13, 9, 4), B(3, 6, 12, 4, 9, 13), B(12, 6, 12, 13, 9, 13),
        B(5, 7, 9.5, 6, 10.5, 10.5), B(10, 7, 5.5, 11, 10.5, 6.5),
      ];
    case 'autel':
      // Autel abyssal : socle de métal englouti à gradins, cuve centrale où l'on souffle la conque.
      return [
        B(0, 0, 0, 16, 4, 16), B(1, 4, 1, 15, 8, 15), B(2, 8, 2, 14, 12, 14),
        B(1, 12, 1, 15, 14, 4), B(1, 12, 12, 15, 14, 15), B(1, 12, 4, 4, 14, 12), B(12, 12, 4, 15, 14, 12),
        B(0, 14, 0, 3, 16, 3), B(13, 14, 0, 16, 16, 3), B(0, 14, 13, 3, 16, 16), B(13, 14, 13, 16, 16, 16),
      ];
    default:
      return [B(0, 0, 0, 16, 16, 16)];
  }
}

// --- État du maillage en cours (un seul à la fois par worker) ----------------------------------
let gPadded = null, gLight = null;
function at(x, y, z) {
  return y < MIN_Y || y >= MIN_Y + H ? 0 : gPadded[paddedIndex(x, y, z)];
}
// Lumière d'une cellule (octet ciel|bloc) ; plein ciel au-dessus du monde, noir en dessous.
function lightAt(x, y, z) {
  if (y >= MIN_Y + H) return 0xf0;
  if (y < MIN_Y) return 0;
  return gLight ? gLight[paddedIndex(x, y, z)] : 0xf0;
}

// --- Verre raccordé ---------------------------------------------------------------------------
/**
 * Faces de verre raccordées : info.y = type + 8 × (GLASS_CONNECTED + masque). Le masque dit, dans le plan
 * de la face (axes u, v de facePlane, TerrainMaterial.js), quels voisins sont du même verre : bit 0 −u,
 * 1 +u, 2 −v, 3 +v, puis les diagonales 4 (−u −v), 5 (+u −v), 6 (−u +v), 7 (+u +v). Le shader n'y dessine
 * le cadre que sur les bords libres : plusieurs blocs forment une seule grande vitre.
 */
export const GLASS_CONNECTED = 256;
const GLASS_STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
/** Axes (u, v) du plan d'une face de normale (dx, dy, dz), comme facePlane dans le shader. */
export function faceAxes(dx, dy) {
  if (dy !== 0) return [[1, 0, 0], [0, 0, 1]];
  if (dx !== 0) return [[0, 0, 1], [0, 1, 0]];
  return [[1, 0, 0], [0, 1, 0]];
}
/**
 * Masque d'une face de verre plein : le voisin dans le plan est le même verre et sa propre face, du même
 * côté, est visible (ni le même verre ni un cube opaque devant elle).
 */
export function glassFaceMask(id, x, y, z, dx, dy, dz) {
  const fam = GLASS_FAMILY[id];
  const [u, v] = faceAxes(dx, dy);
  let m = 0;
  for (let k = 0; k < 8; k++) {
    const su = GLASS_STEPS[k][0], sv = GLASS_STEPS[k][1];
    const nx = x + su * u[0] + sv * v[0], ny = y + su * u[1] + sv * v[1], nz = z + su * u[2] + sv * v[2];
    const n = at(nx, ny, nz);
    if (n !== id) continue;
    const front = at(nx + dx, ny + dy, nz + dz);
    if (GLASS_FAMILY[front] === fam || OCCLUDES[front] === 1) continue;
    m |= 1 << k;
  }
  return m;
}
/**
 * Masque d'une grande face de vitre (boîte b, normale le long de `nAxis` : 0 = x, 2 = z). Côtés : la boîte
 * touche le bord de la case et le voisin est la même vitre ; haut et bas : même vitre, mêmes raccords.
 */
function paneFaceMask(def, x, y, z, b, nAxis, conn) {
  const fam = GLASS_FAMILY[def.num];
  const same = (n) => GLASS_FAMILY[n] === fam && BLOCK_DEFS[n].model === 'pane';
  const ux = nAxis === 2 ? 1 : 0, uz = nAxis === 2 ? 0 : 1; // u : x (face ±z) ou z (face ±x)
  const lo = nAxis === 2 ? b[0] : b[2], hi = nAxis === 2 ? b[3] : b[5];
  const connOf = (yy) => connectionMask(def, (dx, dy, dz) => at(x + dx, yy + dy, z + dz));
  const vert = (yy) => same(at(x, yy, z)) && connOf(yy) === conn;
  let m = 0;
  const left = lo <= 0 && same(at(x - ux, y, z - uz));
  const right = hi >= 1 && same(at(x + ux, y, z + uz));
  const down = vert(y - 1), up = vert(y + 1);
  if (left) m |= 1;
  if (right) m |= 2;
  if (down) m |= 4;
  if (up) m |= 8;
  if (left && down && same(at(x - ux, y - 1, z - uz))) m |= 16;
  if (right && down && same(at(x + ux, y - 1, z + uz))) m |= 32;
  if (left && up && same(at(x - ux, y + 1, z - uz))) m |= 64;
  if (right && up && same(at(x + ux, y + 1, z + uz))) m |= 128;
  return m;
}

function makeBuffer() {
  return { pos: [], nor: [], col: [], info: [], lit: [], idx: [] };
}

// Résultat de cornerLight (évite d'allouer dans la boucle chaude).
let L_SKY = 0, L_BLK = 0, L_AO = 1;

/**
 * Lumière douce et occlusion ambiante d'un sommet de face. (bx, by, bz) = cellule devant la face,
 * `front` sa lumière, (c0, c1, c2) = coin du cube (0 ou 1 par axe).
 * Moyenne des 4 cellules autour du sommet dans le plan devant la face. Une cellule opaque (ou cachée
 * derrière deux cellules opaques) ne contient pas de lumière : elle prend la valeur de face,
 * l'assombrissement des coins restant le rôle de l'occlusion ambiante.
 */
function cornerLight(dx, dy, dz, c0, c1, c2, bx, by, bz, front, noAO) {
  const tx = dx !== 0 ? 0 : (c0 ? 1 : -1);
  const ty = dy !== 0 ? 0 : (c1 ? 1 : -1);
  const tz = dz !== 0 ? 0 : (c2 ? 1 : -1);
  let x1, y1, z1, x2, y2, z2;
  if (dx !== 0) { x1 = bx; y1 = by + ty; z1 = bz; x2 = bx; y2 = by; z2 = bz + tz; }
  else if (dy !== 0) { x1 = bx + tx; y1 = by; z1 = bz; x2 = bx; y2 = by; z2 = bz + tz; }
  else { x1 = bx + tx; y1 = by; z1 = bz; x2 = bx; y2 = by + ty; z2 = bz; }
  const s1 = OCCLUDES[at(x1, y1, z1)] === 1;
  const s2 = OCCLUDES[at(x2, y2, z2)] === 1;
  const corner = OCCLUDES[at(bx + tx, by + ty, bz + tz)] === 1;
  const level = noAO ? 3 : s1 && s2 ? 0 : 3 - ((s1 ? 1 : 0) + (s2 ? 1 : 0) + (corner ? 1 : 0));
  const l1 = s1 ? front : lightAt(x1, y1, z1);
  const l2 = s2 ? front : lightAt(x2, y2, z2);
  const l3 = corner || (s1 && s2) ? front : lightAt(bx + tx, by + ty, bz + tz);
  L_SKY = ((front >> 4) + (l1 >> 4) + (l2 >> 4) + (l3 >> 4)) / 60;
  L_BLK = ((front & 15) + (l1 & 15) + (l2 & 15) + (l3 & 15)) / 60;
  L_AO = AO_LEVELS[level];
}

const aoTmp = [0, 0, 0, 0];

/**
 * @param {Uint16Array} padded volume PAD×PAD×H des blocs
 * @param {number} cx, cz coordonnées du chunk (pour la teinte par colonne)
 * @param {Uint8Array} [paddedLight] volume PAD×PAD×H de lumière (ciel << 4 | bloc, voir light.js) ;
 *   absent = plein ciel partout
 * @returns {{solid, water}} tableaux typés prêts pour BufferGeometry (coordonnées locales au chunk, Y monde)
 */
export function buildChunkMesh(padded, cx, cz, paddedLight = null) {
  const solid = makeBuffer();
  const water = makeBuffer();
  const falls = []; // (x, y, z, ±hauteur) du pied de chaque chute : + eau, − lave
  const vents = []; // (x, y, z, surface, ouvert) de chaque colonne de bulles du sable des âmes
  const ox = cx * S, oz = cz * S;
  gPadded = padded;
  gLight = paddedLight;
  const ao = aoTmp;

  for (let x = 0; x < S; x++) {
    for (let z = 0; z < S; z++) {
      const column = paddedIndex(x, MIN_Y, z);
      const colTint = 0.94 + hash2D(ox + x, oz + z, 7) * 0.12;
      for (let yi = 0; yi < H; yi++) {
        const id = padded[column + yi];
        if (id === 0) continue;
        const y = yi + MIN_Y;
        const def = BLOCK_DEFS[id];
        const tint = FLAT_TINT[id] === 1 ? 1 : colTint;
        if (def.model !== 'cube') {
          const light = paddedLight ? paddedLight[column + yi] : 0xf0;
          if (LIQ[id] !== 0) {
            pushLiquid(LIQ[id] === 1 ? water : solid, def.liquid ? def : BLOCK_DEFS[BLOCK.EAU], LIQ[id], x, y, z, tint, LIQ[id] === 1);
            // Pied d'une chute (eau ou lave qui tombe sur autre chose) : noté pour les embruns.
            if (FALLING[id] === 1 && FALLING[at(x, y - 1, z)] === 0) {
              let k = 1;
              while (k < 96 && FALLING[at(x, y + k, z)] === 1) k++;
              falls.push(ox + x + 0.5, y, oz + z + 0.5, LIQ[id] === 1 ? k : -k);
            }
          }
          if (!def.liquid) pushModel(solid, def, x, y, z, ox + x, oz + z, tint, light);
          continue;
        }
        // Sable des âmes sous l'eau : colonne de bulles jusqu'à la surface (render/bubbleColumns.js).
        // `surface` : hauteur de l'eau au sommet ; `ouvert` : 1 si l'air est au-dessus, 0 sous un plafond.
        if (SOUL_VENT[id] === 1 && POOL[at(x, y + 1, z)] === 1) {
          let k = 1;
          while (k < 160 && POOL[at(x, y + k + 1, z)] === 1) k++;
          const top = at(x, y + k, z);
          const above = at(x, y + k + 1, z);
          vents.push(ox + x + 0.5, y + 1, oz + z + 0.5, y + k + LIQ_H[top], OCCLUDES[above] === 1 || SOLIDISH[above] === 1 ? 0 : 1);
        }
        const axis = AXIS[id];
        const leafy = LEAFY[id] === 1;
        const glassy = GLASS_FAMILY[id] >= 0;

        for (let f = 0; f < 6; f++) {
          const face = FACES[f];
          const dx = face.dir[0], dy = face.dir[1], dz = face.dir[2];
          const neighbor = at(x + dx, y + dy, z + dz);
          // Face cachée par un cube opaque, ou commune à deux blocs identiques (verre, glace) ;
          // les feuilles, ajourées, gardent leurs faces internes.
          if (OCCLUDES[neighbor] === 1 || (neighbor === id && !leafy)) continue;

          // Bûches couchées : les cernes sont sur les faces de l'axe, l'écorce suit l'axe.
          let which = face.which, type = face.type, pat = def.patternId;
          if (axis !== 0) {
            const end = axis === 1 ? dx !== 0 : dz !== 0;
            which = end ? 'top' : 'side';
            type = end ? FACE_TOP : FACE_SIDE;
            if (!end && (axis === 1 || dx !== 0)) pat += VARIANT; // fil du bois tourné
          }
          if (BARREL_AXIS[id] !== 255) {
            // Tonneau (motif foin, style 3 = douelles, 4 = fond avec bonde) : variante = 2 × style + douelles
            // tournées (le fil du bois suit l'axe du tonneau dans le plan de la face).
            const ba = BARREL_AXIS[id];
            const end = ba === 0 ? dy !== 0 : ba === 1 ? dx !== 0 : dz !== 0;
            which = end ? 'top' : 'side';
            type = end ? FACE_TOP : FACE_SIDE;
            const rot = !end && (ba === 1 || (ba === 2 && dx !== 0));
            pat = def.patternId + VARIANT * (end ? (FRONT[id] === f ? 8 : 6) : 6 + (rot ? 1 : 0));
          } else if (TEX_SET[id] >= 0) {
            // Texture peinte (blockTextures.js) : motif 'none' et numéro de tuile ; bottes couchées comprises.
            const rot = axis !== 0 && which === 'side' && (axis === 1 || dx !== 0);
            pat = VARIANT * texVariant(id, f, rot, axis !== 0 ? which : null);
          } else pat += VARIANT * (WOOD[id] + (FRONT[id] === f ? 1 : 0));
          // Bûche debout : les deux bouts montrent les cernes (couleur du dessus).
          const base = def[which === 'bottom' && def.pattern === 'log' ? 'top' : which];
          // Verre : bords raccordés aux blocs identiques voisins (une grande vitre sans cadre entre les blocs).
          if (glassy) type += 8 * (GLASS_CONNECTED + glassFaceMask(id, x, y, z, dx, dy, dz));
          const start = solid.pos.length / 3;
          const bx = x + dx, by = y + dy, bz = z + dz;
          // Lumière de la cellule devant la face : c'est elle qui éclaire la face.
          const front = lightAt(bx, by, bz);

          for (let ci = 0; ci < 4; ci++) {
            const c = face.corners[ci];
            cornerLight(dx, dy, dz, c[0], c[1], c[2], bx, by, bz, front, false);
            ao[ci] = L_AO * (0.25 + Math.max(L_SKY, L_BLK));
            solid.pos.push(x + c[0], y + c[1], z + c[2]);
            solid.nor.push(dx, dy, dz);
            solid.col.push(base[0], base[1], base[2]);
            solid.info.push(pat, type, face.shade * tint * L_AO);
            solid.lit.push(L_SKY, L_BLK);
          }
          // Diagonale orientée selon la luminosité (AO × lumière) pour éviter les artefacts d'interpolation.
          if (ao[0] + ao[2] > ao[1] + ao[3]) solid.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
          else solid.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
        }
      }
    }
  }
  gPadded = null;
  gLight = null;
  return { solid: toTyped(solid), water: toTyped(water), falls: new Float32Array(falls), vents: new Float32Array(vents) };
}

// --- Boîtes ------------------------------------------------------------------------------------

/**
 * Ajoute les faces d'une boîte. Une face posée sur le bord de la case est masquée par un voisin
 * cube opaque (ou par `o.cull(voisin, face)`) et éclairée par la case voisine ; les autres le sont
 * par la case du bloc. Options : color, pattern, variant (nombre ou fonction de la face), type
 * (force le type de face), skip (masque de faces à ne pas dessiner), glass (masque de verre raccordé
 * d'une face, −1 = aucun ; voir GLASS_CONNECTED).
 */
function pushBox(t, def, x, y, z, b, tint, o) {
  const tex = o?.pattern === undefined && o?.variant === undefined && TEX_SET[def.num] >= 0; // escaliers, dalles, tapis…
  const pattern = tex ? 0 : o?.pattern ?? def.patternId;
  const flame = o?.type === FACE_FLAME;
  for (let f = 0; f < 6; f++) {
    if (o?.skip && (o.skip >> f) & 1) continue;
    const face = FACES[f];
    const dx = face.dir[0], dy = face.dir[1], dz = face.dir[2];
    const edge = dx > 0 ? b[3] >= 1 : dx < 0 ? b[0] <= 0 : dy > 0 ? b[4] >= 1 : dy < 0 ? b[1] <= 0 : dz > 0 ? b[5] >= 1 : b[2] <= 0;
    let bx = x, by = y, bz = z;
    if (edge) {
      const n = at(x + dx, y + dy, z + dz);
      if (OCCLUDES[n] === 1) continue;
      if (o?.cull && n !== 0 && o.cull(BLOCK_DEFS[n], f)) continue;
      bx += dx; by += dy; bz += dz;
    }
    const front = lightAt(bx, by, bz);
    const color = o?.color ?? def[face.which];
    const variant = tex ? texVariant(def.num, f) : o?.variant === undefined ? WOOD[def.num] : typeof o.variant === 'function' ? o.variant(f) : o.variant;
    const infoX = pattern + VARIANT * variant;
    const glassMask = o?.glass ? o.glass(f) : -1;
    const type = (o?.type ?? face.type) + (glassMask >= 0 ? 8 * (GLASS_CONNECTED + glassMask) : 0);
    const start = t.pos.length / 3;
    for (let ci = 0; ci < 4; ci++) {
      const c = face.corners[ci];
      cornerLight(dx, dy, dz, c[0], c[1], c[2], bx, by, bz, front, flame);
      aoTmp[ci] = L_AO * (0.25 + Math.max(L_SKY, L_BLK));
      t.pos.push(x + (c[0] ? b[3] : b[0]), y + (c[1] ? b[4] : b[1]), z + (c[2] ? b[5] : b[2]));
      t.nor.push(dx, dy, dz);
      t.col.push(color[0], color[1], color[2]);
      t.info.push(infoX, type, flame ? 1 : face.shade * tint * L_AO);
      t.lit.push(L_SKY, L_BLK);
    }
    if (aoTmp[0] + aoTmp[2] > aoTmp[1] + aoTmp[3]) t.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
    else t.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
}

/**
 * Quadrilatère libre (sprites, surfaces de liquide). p = 12 coordonnées, uv = 8 seizièmes ou null.
 * `both` : visible des deux côtés (mêmes sommets, second sens de parcours).
 */
function pushQuad(t, p, nx, ny, nz, col, infoX, type, uv, shade, sky, blk, both) {
  const start = t.pos.length / 3;
  for (let i = 0; i < 4; i++) {
    t.pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    t.nor.push(nx, ny, nz);
    t.col.push(col[0], col[1], col[2]);
    t.info.push(infoX, uv ? type + 8 * (uv[i * 2] + 64 * uv[i * 2 + 1]) : type, shade);
    t.lit.push(sky, blk);
  }
  t.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  if (both) t.idx.push(start, start + 2, start + 1, start, start + 3, start + 2);
}

// --- Modèles -----------------------------------------------------------------------------------

const SAME_MODEL = (def) => (n) => n.model === def.model;
const UV_FULL = [0, 0, 16, 0, 16, 16, 0, 16];
const WHITE = [1, 1, 1];
const SHEET = [0.93, 0.93, 0.9];
const PILLOW = [0.98, 0.98, 0.96];
// Plantes fixes : pas de décalage aléatoire ni de balancement.
// Les plantes qui pendent en chaîne restent immobiles et alignées : sinon les brins se décrochent d'un bloc à l'autre.
const HANGING_CHAINS = ['lianes_pleureuses', 'racines_suspendues', 'mousse_pale_suspendue', 'lianes_tortueuses'];
const RIGID = new Set(['canne_a_sucre', 'toile', 'buisson_mort', 'champignon_brun', 'champignon_rouge', ...HANGING_CHAINS]);
const NO_JITTER = new Set(['canne_a_sucre', 'toile', 'varech', 'feu', 'feu_ames', ...HANGING_CHAINS]);

/**
 * Feu : un brasier en volume plutôt qu'une simple croix. Au sol, deux grands plans en diagonale et
 * quatre plans en couronne, plus hauts que la case (les flammes lèchent l'air au-dessus) ; contre
 * chaque bloc inflammable voisin, une nappe de flammes plaquée sur sa face (mur qui brûle). Les
 * flammes elles-mêmes sont dessinées et animées par le shader (TerrainMaterial.js, motif P_FIRE) ;
 * le décalage de U donne à chaque plan ses propres langues de feu.
 */
function pushFire(t, def, x, y, z, tint, sky, blk) {
  const info = def.patternId + VARIANT * SPRITE_TILE[def.num];
  const below = at(x, y - 1, z);
  const floor = OCCLUDES[below] === 1 || SOLIDISH[below] === 1;
  const capped = OCCLUDES[at(x, y + 1, z)] === 1;
  const h = capped ? 1 : 1.4, v = Math.round(h * 16);
  const uv = (k) => [k * 12, 0, k * 12 + 16, 0, k * 12 + 16, v, k * 12, v]; // U < 64 (encodage du mailleur)
  const quad = (p, k) => pushQuad(t, p, 0, 1, 0, WHITE, info, FACE_SPRITE, uv(k), tint, sky, blk, true);
  if (floor) {
    quad([x, y, z, x + 1, y, z + 1, x + 1, y + h, z + 1, x, y + h, z], 0);
    quad([x, y, z + 1, x + 1, y, z, x + 1, y + h, z, x, y + h, z + 1], 1);
    const i = 0.22, hh = Math.min(h, 1.15), vv = Math.round(hh * 16);
    const ring = (p, k) => pushQuad(t, p, 0, 1, 0, WHITE, info, FACE_SPRITE, [k * 12, 0, k * 12 + 16, 0, k * 12 + 16, vv, k * 12, vv], tint, sky, blk, true);
    ring([x, y, z + i, x + 1, y, z + i, x + 1, y + hh, z + i, x, y + hh, z + i], 2);
    ring([x, y, z + 1 - i, x + 1, y, z + 1 - i, x + 1, y + hh, z + 1 - i, x, y + hh, z + 1 - i], 3);
    ring([x + i, y, z, x + i, y, z + 1, x + i, y + hh, z + 1, x + i, y + hh, z], 1);
    ring([x + 1 - i, y, z, x + 1 - i, y, z + 1, x + 1 - i, y + hh, z + 1, x + 1 - i, y + hh, z], 0);
  }
  // Murs qui brûlent : nappe de flammes contre chaque face inflammable.
  const e = 0.04;
  if (CATCH[at(x + 1, y, z)] > 0) quad([x + 1 - e, y, z, x + 1 - e, y, z + 1, x + 1 - e, y + 1, z + 1, x + 1 - e, y + 1, z], 2);
  if (CATCH[at(x - 1, y, z)] > 0) quad([x + e, y, z + 1, x + e, y, z, x + e, y + 1, z, x + e, y + 1, z + 1], 3);
  if (CATCH[at(x, y, z + 1)] > 0) quad([x + 1, y, z + 1 - e, x, y, z + 1 - e, x, y + 1, z + 1 - e, x + 1, y + 1, z + 1 - e], 1);
  if (CATCH[at(x, y, z - 1)] > 0) quad([x, y, z + e, x + 1, y, z + e, x + 1, y + 1, z + e, x, y + 1, z + e], 0);
  // Plafond de bois qui brûle sans sol : des flammes pendent sous lui.
  if (!floor && CATCH[at(x, y + 1, z)] > 0) {
    quad([x, y + 0.3, z + 0.5, x + 1, y + 0.3, z + 0.5, x + 1, y + 1, z + 0.5, x, y + 1, z + 0.5], 2);
    quad([x + 0.5, y + 0.3, z, x + 0.5, y + 0.3, z + 1, x + 0.5, y + 1, z + 1, x + 0.5, y + 1, z], 3);
  }
}

function pushModel(t, def, x, y, z, wx, wz, tint, light) {
  const sky = (light >> 4) / 15, blk = (light & 15) / 15;
  const st = def.state;
  switch (def.model) {
    case 'torch': pushTorch(t, def, x, y, z, light); return;
    case 'wire': {
      const conn = wireMask((dx, dy, dz) => at(x + dx, y + dy, z + dz));
      const o = { color: wireColor(st.power), pattern: 0, variant: GLOW_VARIANT, type: st.power > 0 ? FACE_FLAME : undefined };
      for (const b of modelBoxes(def, conn)) pushBox(t, def, x, y, z, b, tint, o);
      return;
    }
    case 'lever': case 'button': case 'plate': case 'repeater': case 'sensor': case 'observer': case 'piston': case 'piston_head':
    case 'comparator': case 'hopper': case 'dispenser': case 'target': case 'hook': case 'tripwire':
      for (const b of modelBoxes(def)) {
        const color = boxStyleColor(def, b[6]);
        const glow = ((b[6] === 'pin' || b[6] === 'obsback') && st.powered) || (b[6] === 'cpin' && st.power > 0)
          || (b[6] === 'fpin' && st.mode === 'subtract');
        const pattern = b[6] === 'handle' || b[6] === 'rod' || (b[6] === 'face' && !def.sticky) ? PATTERN.planks
          : b[6] === 'stone' ? PATTERN.stone : b[6] === 'dface' ? def.patternId
          : b[6] && b[6] !== 'face' && b[6] !== 'obsface' && b[6] !== 'obsback' ? 0
          : b[6] === 'face' ? 0 : undefined;
        pushBox(t, def, x, y, z, b, tint, color ? { color, pattern, variant: glow ? GLOW_VARIANT : 0, type: glow ? FACE_FLAME : undefined } : undefined);
      }
      return;
    case 'chest': pushChest(t, def, x, y, z, tint); return;
    case 'shellbox': {
      // Motif poli, variante 9 (coque) ; dessus ouvert : variante 10 (cavité).
      const open = !!st.ouvert;
      for (const b of modelBoxes(def)) pushBox(t, def, x, y, z, b, tint, { variant: (f) => (open && FACES[f].dir[1] === 1 ? 10 : 9) });
      return;
    }
    case 'beacon': {
      // Balise : le cœur (motif du verre, variante 40, opaque et lumineux) et le socle d'obsidienne d'abord,
      // puis la coque de verre transparente.
      for (const b of modelBoxes(def)) {
        if (b[6] === 'bobs') pushBox(t, def, x, y, z, b, tint, { color: [0.1, 0.07, 0.14], pattern: PATTERN.obsidian, variant: 0 });
        else if (b[6] === 'bcore') pushBox(t, def, x, y, z, b, tint, { color: [0.62, 0.95, 0.98], pattern: PATTERN.glass, variant: BEACON_CORE_VARIANT });
        else pushBox(t, def, x, y, z, b, tint, { pattern: PATTERN.glass, variant: 0 });
      }
      return;
    }
    case 'workbench': pushWorkbench(t, def, x, y, z, tint); return;
    case 'smithing': case 'cartography': case 'fletching': case 'loom': case 'anvil': case 'grindstone': case 'stonecutter': case 'alembic': case 'composter': case 'lectern': case 'cauldron': case 'bell': case 'campfire': case 'jukebox': case 'enchanting': case 'conduit': case 'beehive': case 'spawner': case 'trial_spawner': case 'vault': case 'cristal': pushStation(t, def, x, y, z, tint); return;
    case 'lyrette': pushStation(t, def, x, y, z, tint, lyretteMask(def, (dx, dy, dz) => at(x + dx, y + dy, z + dz))); return;
    case 'candle': case 'rod':
    case 'sign': case 'hanging_sign': case 'frame': pushWoodcraft(t, def, x, y, z, tint); return;
    case 'shelf': case 'banner': case 'cushion': case 'pot': case 'vase': case 'painting':
    case 'scaffold': case 'straw_bed': case 'pickle': case 'big_leaf': case 'azalea': case 'howler': case 'mannequin':
      if (def.model === 'pot' && st.plante && st.plante !== 'vide') pushPotPlant(t, st.plante, x, y, z, tint, sky, blk);
      for (const b of modelBoxes(def)) pushStyledBox(t, def, x, y, z, b, tint);
      return;
    case 'carved': {
      // Citrouille sculptée (variante 1) ou citrouille-lanterne (variante 2, visage lumineux) : visage sur la face `facing`.
      const d = DIRS[st.facing];
      const front = FACES.findIndex((f) => f.dir[0] === d[0] && f.dir[1] === 0 && f.dir[2] === d[2]);
      if (def.key === 'spectre_desseche') {
        // Spectre desséché (motif du sable des âmes, variantes 20 et plus) : 20 + stade d'hydratation (0 à 2),
        // + 10 sur la face qui porte le visage.
        const stage = Number(st.eau ?? 0);
        pushBox(t, def, x, y, z, [0, 0, 0, 1, 1, 1], tint, { variant: (f) => (f === front ? 30 + stage : 20 + stage) });
        return;
      }
      const v = def.light > 0 ? 2 : 1;
      pushBox(t, def, x, y, z, [0, 0, 0, 1, 1, 1], tint, { variant: (f) => (f === front ? v : 0) });
      return;
    }
    case 'portal': {
      // Portail : un plan vertical au milieu de la case, visible des deux côtés, selon `axis`
      // (x : le portail s'étend en X). Il ne masque pas ses voisins (pas un cube plein).
      const k = 0.5;
      const p = st.axis === 'z'
        ? [x + k, y, z + 1, x + k, y, z, x + k, y + 1, z, x + k, y + 1, z + 1]
        : [x, y, z + k, x + 1, y, z + k, x + 1, y + 1, z + k, x, y + 1, z + k];
      const n = st.axis === 'z' ? [1, 0, 0] : [0, 0, 1];
      pushQuad(t, p, n[0], n[1], n[2], def.side, def.patternId, FACE_SIDE, null, 1, sky, blk, true);
      return;
    }
    case 'portal_floor': {
      // Portail au sol (Ιωάννα) : un plan horizontal aux trois quarts de la case, visible des deux côtés.
      const yy = y + 0.75;
      pushQuad(t, [x, yy, z + 1, x + 1, yy, z + 1, x + 1, yy, z, x, yy, z], 0, 1, 0, def.top, def.patternId, FACE_TOP, null, 1, sky, blk, true);
      return;
    }
    case 'cross': {
      if (def.pattern === 'fire') { pushFire(t, def, x, y, z, tint, sky, blk); return; }
      let jx = 0, jz = 0;
      if (!NO_JITTER.has(def.key) && !def.key.startsWith('pousse_')) {
        jx = (hash2D(wx, wz, 11) - 0.5) * 0.3;
        jz = (hash2D(wx, wz, 12) - 0.5) * 0.3;
      }
      const type = RIGID.has(def.key) || def.key.startsWith('pousse_') ? FACE_SPRITE
        : st.half === 'lower' ? FACE_SPRITE_LOW : st.half === 'upper' ? FACE_SPRITE_HIGH : FACE_SPRITE_SWAY;
      const infoX = def.patternId + VARIANT * SPRITE_TILE[def.num];
      const a = 0.1, b = 0.9;
      const x0 = x + jx, z0 = z + jz;
      pushQuad(t, [x0 + a, y, z0 + a, x0 + b, y, z0 + b, x0 + b, y + 1, z0 + b, x0 + a, y + 1, z0 + a], 0, 1, 0, WHITE, infoX, type, UV_FULL, tint, sky, blk, true);
      pushQuad(t, [x0 + a, y, z0 + b, x0 + b, y, z0 + a, x0 + b, y + 1, z0 + a, x0 + a, y + 1, z0 + b], 0, 1, 0, WHITE, infoX, type, UV_FULL, tint, sky, blk, true);
      return;
    }
    case 'crop': {
      const infoX = def.patternId + VARIANT * SPRITE_TILE[def.num];
      for (const k of [4 / 16, 12 / 16]) {
        pushQuad(t, [x, y, z + k, x + 1, y, z + k, x + 1, y + 1, z + k, x, y + 1, z + k], 0, 1, 0, WHITE, infoX, FACE_SPRITE, UV_FULL, tint, sky, blk, true);
        pushQuad(t, [x + k, y, z, x + k, y, z + 1, x + k, y + 1, z + 1, x + k, y + 1, z], 0, 1, 0, WHITE, infoX, FACE_SPRITE, UV_FULL, tint, sky, blk, true);
      }
      return;
    }
    case 'rail': {
      // À plat, juste au-dessus du sol ; l'image de chaque état (droit ou virage) est déjà orientée.
      // Pente (an, ae, as, aw) : le bord du côté montant est un bloc plus haut.
      const yy = y + 0.02, up = st.shape?.[0] === 'a' ? st.shape[1] : null;
      const h = (cx, cz) => yy + (up === 'n' ? 1 - cz : up === 's' ? cz : up === 'e' ? cx : up === 'w' ? 1 - cx : 0);
      pushQuad(t, [x, h(0, 1), z + 1, x + 1, h(1, 1), z + 1, x + 1, h(1, 0), z, x, h(0, 0), z], 0, 1, 0, WHITE, def.patternId + VARIANT * SPRITE_TILE[def.num], FACE_SPRITE, UV_FULL, tint, sky, blk, true);
      return;
    }
    case 'lily': {
      // Posé sur l'eau de la case du dessous (dont la surface est un peu sous le bord de la case).
      const yy = y + (LIQ[at(x, y - 1, z)] !== 0 ? -0.035 : 0.02);
      const r = Math.floor(hash2D(wx, wz, 13) * 4);
      const uv = [];
      for (let i = 0; i < 4; i++) uv.push(UV_FULL[((i + r) % 4) * 2], UV_FULL[((i + r) % 4) * 2 + 1]);
      pushQuad(t, [x, yy, z + 1, x + 1, yy, z + 1, x + 1, yy, z, x, yy, z], 0, 1, 0, WHITE, def.patternId + VARIANT * SPRITE_TILE[def.num], FACE_SPRITE, uv, tint, sky, blk, true);
      return;
    }
    case 'ladder':
    case 'vine': {
      // Plan à 1/16 du support (derrière, à l'opposé de `facing`).
      const d = DIRS[st.facing] ?? DIRS.n;
      const k = 15 / 16;
      const p = st.facing === 'n' ? [x + 1, y, z + k, x, y, z + k, x, y + 1, z + k, x + 1, y + 1, z + k]
        : st.facing === 's' ? [x, y, z + 1 - k, x + 1, y, z + 1 - k, x + 1, y + 1, z + 1 - k, x, y + 1, z + 1 - k]
          : st.facing === 'e' ? [x + 1 - k, y, z + 1, x + 1 - k, y, z, x + 1 - k, y + 1, z, x + 1 - k, y + 1, z + 1]
            : [x + k, y, z, x + k, y, z + 1, x + k, y + 1, z + 1, x + k, y + 1, z];
      const shade = (d[0] !== 0 ? 0.78 : 0.8) * tint;
      if (def.model === 'vine') pushQuad(t, p, d[0], 0, d[2], WHITE, def.patternId + VARIANT * SPRITE_TILE[def.num], FACE_SPRITE, UV_FULL, shade, sky, blk, true);
      else pushQuad(t, p, d[0], 0, d[2], def.side, def.patternId, FACE_SIDE, null, shade, sky, blk, true);
      return;
    }
    case 'slab': {
      const cull = st.type === 'double' ? undefined : (n, f) => f > 1 && n.num === def.num;
      pushBox(t, def, x, y, z, modelBoxes(def)[0], tint, { cull });
      return;
    }
    case 'layer':
    case 'carpet':
      pushBox(t, def, x, y, z, modelBoxes(def)[0], tint, { cull: (n, f) => f > 1 && n.num === def.num });
      return;
    case 'cactus':
    case 'bamboo':
      pushBox(t, def, x, y, z, modelBoxes(def)[0], tint, { cull: (n, f) => f < 2 && n.key === def.key });
      return;
    case 'door':
    case 'trapdoor': {
      // Variantes du motif « door » : 0 bas de porte, 1 haut de porte (fenêtre), 2 chant, 3 trappe.
      const b = modelBoxes(def)[0];
      const big = b[6] === 'z' ? [4, 5] : b[6] === 'x' ? [2, 3] : [0, 1];
      const panel = def.model === 'trapdoor' ? 3 : st.half === 'upper' ? 1 : 0;
      if (TEX_SET[def.num] >= 0) {
        // Texture peinte (portes et trappes en cuivre, portes vitrées) : rôle « dessus » = haut de porte ou
        // trappe, « dessous » = bas de porte, « côté » = chant. Porte coulissante : « dessous » a la poignée
        // à gauche de la tuile, « face avant » (son miroir) à droite ; la poignée suit le bord d'attaque.
        let role = panel === 0 ? TEX_ROLE.bottom : TEX_ROLE.top;
        if (def.slide && panel === 0 && slideHandleRight(st)) role = TEX_ROLE.front;
        pushBox(t, def, x, y, z, b, tint, {
          pattern: 0,
          variant: (f) => texRoleVariant(def.num, f === big[0] || f === big[1] ? role : TEX_ROLE.side),
          cull: def.model === 'door' ? (n, f) => f < 2 && n.key === def.key : undefined,
        });
        return;
      }
      pushBox(t, def, x, y, z, b, tint, {
        variant: (f) => (f === big[0] || f === big[1] ? panel : 2) + 4 * WOOD[def.num],
        cull: def.model === 'door' ? (n, f) => f < 2 && n.key === def.key : undefined,
      });
      return;
    }
    case 'pane': {
      // Verre : 0 vitre, 1 chant (cadre plein). Barreaux (motif « metal ») : 1 barreaux, 2 chant.
      const bars = def.pattern !== 'glass';
      const tex = TEX_SET[def.num] >= 0; // vitre peinte : verre sur les grandes faces, chant plein (rôle « face avant »)
      const conn = connectionMask(def, (dx, dy, dz) => at(x + dx, y + dy, z + dz));
      for (const b of modelBoxes(def, conn)) {
        const big = b[6] === 'z' ? 2 : 4;
        // Grandes faces : raccordées aux vitres identiques voisines (une seule grande vitre).
        const gm = GLASS_FAMILY[def.num] >= 0 ? paneFaceMask(def, x, y, z, b, b[6] === 'z' ? 0 : 2, conn) : -1;
        pushBox(t, def, x, y, z, b, tint, tex ? {
          pattern: 0,
          variant: (f) => texRoleVariant(def.num, f === big || f === big + 1 ? TEX_ROLE.side : TEX_ROLE.front),
          cull: SAME_MODEL(def),
          glass: (f) => (f === big || f === big + 1 ? gm : -1),
        } : {
          variant: (f) => (f === big || f === big + 1 ? (bars ? 1 : 0) : (bars ? 2 : 1)),
          cull: SAME_MODEL(def),
          glass: (f) => (f === big || f === big + 1 ? gm : -1),
        });
      }
      return;
    }
    case 'railing': pushRailing(t, def, x, y, z, tint); return;
    case 'curtain': case 'blind': case 'sill': case 'planter':
      pushFenetre(t, def, x, y, z, tint, fenetreConn(def, (dx, dy, dz) => at(x + dx, y + dy, z + dz), BLOCK_DEFS), null, sky, blk);
      return;
    case 'pole': {
      const conn = poleMask((dx, dy, dz) => at(x + dx, y + dy, z + dz));
      for (const b of modelBoxes(def, conn)) {
        pushBox(t, def, x, y, z, b, tint, { variant: POLE_PART[b[6]] ?? 16, color: b[6] === 'plate' || b[6] === 'collar' ? def.bottom : undefined });
      }
      return;
    }
    case 'fence':
    case 'wall': {
      const conn = connectionMask(def, (dx, dy, dz) => at(x + dx, y + dy, z + dz));
      const o = { cull: SAME_MODEL(def) };
      for (const b of modelBoxes(def, conn)) pushBox(t, def, x, y, z, b, tint, o);
      return;
    }
    case 'lantern': {
      // Lanterne : ferronnerie (couleur du bloc, cuivre oxydé compris) et vitres ou papier éclairés par
      // la flamme (couleur du sommet), dessinés par le shader des postes (LIGHT_KIND, TerrainMaterial.js).
      const base = STATION_VARIANT + 16 * LIGHT_KIND;
      for (const b of modelBoxes(def)) {
        const role = LIGHT_ROLE[b[6]];
        const lit = role === LIGHT_ROLE.lglass || role === LIGHT_ROLE.ppaper;
        const r = lit && st.hanging ? role + 1 : role;
        pushBox(t, def, x, y, z, b, tint, { color: lit || b[6] === 'ptassel' ? def.top : def.side, pattern: PATTERN.table, variant: base + r, skip: LIGHT_SKIP[b[6]] ?? 0 });
      }
      return;
    }
    case 'bed':
      for (const b of modelBoxes(def)) {
        const o = b[6] === 'wood' ? { color: def.side, pattern: PATTERN.planks }
          : b[6] === 'blanket' ? { color: def.top }
            : { color: b[6] === 'pillow' ? PILLOW : SHEET };
        pushBox(t, def, x, y, z, b, tint, o);
      }
      return;
    default:
      for (const b of modelBoxes(def)) pushBox(t, def, x, y, z, b, tint, undefined);
  }
}

// --- Coffres -------------------------------------------------------------------------------------
// Variante envoyée au shader (motif P_CHEST) : 8 × style + rôle de la face.
//   style : 0 coffre en chêne cerclé de fer, 1 coffre piégé, 2 malle de voyage (cuir et laiton),
//           3 coffre en cuivre (tôles rivetées), 4 coffre d'Ελίζ (pierre sombre, gravures lumineuses)
//   rôle  : 0 côté de la caisse, 1 façade de la caisse, 2 côté du couvercle, 3 façade du couvercle,
//           4 moraillon, 5 intérieur (planches dans l'ombre), 6 tranche des parois (coffre ouvert)
// --- Fenêtres : rideaux, stores, rebords, jardinières (fenetres.js) -------------------------------------

/**
 * Poignée d'une porte coulissante du côté droit de sa tuile (colonne 15) ? Le bord d'attaque est à
 * l'opposé de `hinge` ; la tuile suit le monde (u = x ou z croissant), retournée pour les portes tournées
 * vers s et w ; ouverte, seule la tranche du bord d'attaque dépasse du mur, à l'autre bout de la case.
 */
export function slideHandleRight(st) {
  const flip = st.facing === 's' || st.facing === 'w';
  return (st.hinge === 'right') === flip ? !st.open : st.open;
}

/** Variante de shader d'une face de pièce de fenêtre (matière et rôle : fenetrePart). */
export function fenetreVariant(def, part, f) {
  const m = fenetrePart(def, part, f);
  const set = m.set ? texSetOf(m.set) : TEX_SET[def.num];
  let role = TEX_ROLE[m.role];
  const alongZ = def.state.facing === 'e' || def.state.facing === 'w';
  if (m.grain && role === TEX_ROLE.side && f < 2 && alongZ) role = TEX_ROLE.sideRot;
  return TEX_VARIANT + set * TEX_ROLES + role;
}

/**
 * Rideau, store, rebord ou jardinière. `conn` : fenetreConn ; `anim` : état intermédiaire d'une
 * animation (fenetresAnimations.js), null pour l'état posé.
 */
function pushFenetre(t, def, x, y, z, tint, conn, anim, sky, blk) {
  const boxes = !anim ? modelBoxes(def, conn) : def.model === 'curtain' ? curtainBoxes(def, conn, anim) : blindBoxes(def, conn, anim);
  for (const b of boxes) pushBox(t, def, x, y, z, b, tint, { pattern: 0, variant: (f) => fenetreVariant(def, b[6], f), skip: b[7] });
  if (def.model !== 'planter' || !def.state.plante || def.state.plante === 'vide') return;
  // Trois plants dans le terreau : la croix de la fleur, plus petite, qui ondule au vent.
  const n = BLOCK_BY_KEY_NUM[def.state.plante];
  if (n === undefined || SPRITE_TILE[n] < 0) return;
  const infoX = BLOCK_DEFS[n].patternId + VARIANT * SPRITE_TILE[n];
  planterSpots(def, conn).forEach(([px, py, pz], i) => {
    const r = 0.16 + 0.02 * (i % 2), h = 0.52 + 0.06 * (i === 1 ? 1 : 0);
    const cx = x + px, cz = z + pz, y0 = y + py, y1 = y0 + h;
    pushQuad(t, [cx - r, y0, cz - r, cx + r, y0, cz + r, cx + r, y1, cz + r, cx - r, y1, cz - r], 0, 1, 0, WHITE, infoX, FACE_SPRITE_SWAY, UV_FULL, tint, sky, blk, true);
    pushQuad(t, [cx - r, y0, cz + r, cx + r, y0, cz - r, cx + r, y1, cz - r, cx - r, y1, cz + r], 0, 1, 0, WHITE, infoX, FACE_SPRITE_SWAY, UV_FULL, tint, sky, blk, true);
  });
}

// Maillage d'un bloc seul (animations : portes, rideaux, stores), sans voisins, en plein jour : la
// lumière vraie est posée ensuite par l'animation. Positions dans la case (0..1).
let emptyPadded = null;
function meshAlone(fn) {
  emptyPadded ??= new Uint16Array(PAD * PAD * H);
  gPadded = emptyPadded;
  gLight = null;
  const t = makeBuffer();
  try { fn(t); } finally { gPadded = null; }
  return toTyped(t);
}
/** Un bloc tel que posé, seul dans le vide (vantail de porte…). */
export function meshBlockAlone(num) {
  return meshAlone((t) => pushModel(t, BLOCK_DEFS[num], 0, 0, 0, 0, 0, 1, 0xf0));
}
/** Un rideau ou un store dans un état intermédiaire (`anim` : { p, dir }), raccords `conn` donnés. */
export function meshFenetreAt(num, conn, anim) {
  return meshAlone((t) => pushFenetre(t, BLOCK_DEFS[num], 0, 0, 0, 1, conn, anim, 1, 0));
}

// + 40 × jointure d'un double coffre (côté de la moitié jumelle) : 0 aucune, 1 +x, 2 −x, 3 +z, 4 −z.
export const CHEST_ROLE = { body: 0, front: 1, lid: 2, lidFront: 3, latch: 4, inside: 5, rim: 6 };
/** Direction (dx, dz) de la moitié jumelle d'un double coffre, ou null. */
// --- Rampes d'escalier (railing.js) ------------------------------------------------------------

/**
 * Variante de texture d'une face de pièce de rampe. Chaque pièce a sa matière (railingTextures.js) ;
 * le fil suit la pièce : bout du bois sur les faces coupées, fil couché (« sideRot ») le long de la
 * volée, fil debout sur les balustres. Verre : le panneau vu de face, le chant sur les tranches.
 */
export function railingFaceVariant(def, part, f, runAxis) {
  const style = railingStyle(def);
  const set = texSetOf(style.parts[part] ?? style.parts.rail);
  const axis = f < 2 ? 1 : f < 4 ? 0 : 2; // axe de la normale
  const grain = partGrain(style, part);
  let role;
  if (part === 'glass') role = axis !== 1 && axis !== runAxis ? TEX_ROLE.side : TEX_ROLE.top;
  else if (grain === 'run') role = axis === runAxis ? TEX_ROLE.top : axis === 1 && runAxis === 2 ? TEX_ROLE.side : TEX_ROLE.sideRot;
  else if (grain === 'up') role = axis === 1 ? TEX_ROLE.top : TEX_ROLE.side;
  else role = axis === 1 ? TEX_ROLE.top : TEX_ROLE.side;
  return TEX_VARIANT + set * TEX_ROLES + role;
}

function pushRailing(t, def, x, y, z, tint) {
  const get = (dx, dy, dz) => at(x + dx, y + dy, z + dz);
  const edges = cellEdges(def, get);
  for (const edge of edges) {
    // Chaque bord a sa forme ; les boîtes sont celles de la rampe simple posée sur ce bord.
    const one = BLOCK_DEFS[withState(def.num, { facing: edge, double: false, angle: false })];
    pushRailingBoxes(t, one, x, y, z, tint, railingShape(one, get, edge, edges, def.state.facing));
  }
}
function pushRailingBoxes(t, def, x, y, z, tint, code) {
  for (const b of modelBoxes(def, code)) {
    if (b[6] === 'led') {
      pushBox(t, def, x, y, z, b, tint, { color: LED_COLOR, pattern: 0, variant: GLOW_VARIANT, type: FACE_FLAME, skip: b[7] });
      continue;
    }
    pushBox(t, def, x, y, z, b, tint, { pattern: 0, variant: (f) => railingFaceVariant(def, b[6], f, b[8]), skip: b[7] });
  }
}

export function chestPartner(def) {
  const t = def?.state?.type;
  if (def?.model !== 'chest' || !t || t === 'single') return null;
  const r = { n: [1, 0], e: [0, 1], s: [-1, 0], w: [0, -1] }[def.state.facing] ?? [1, 0];
  return t === 'left' ? r : [0 - r[0], 0 - r[1]];
}
const JOIN_CODE = (p) => (!p ? 0 : p[0] > 0 ? 1 : p[0] < 0 ? 2 : p[1] > 0 ? 3 : 4);
export function chestStyle(key) {
  if (key === 'coffre_piege') return 1;
  if (key === 'malle_voyage') return 2;
  if (key.startsWith('coffre_cuivre')) return 3;
  if (key === 'coffre_elise') return 4;
  return 0;
}
/** Index de face (FACES) de la façade d'un bloc orienté. */
export const FRONT_FACE = { n: 5, e: 2, s: 4, w: 3 };
const INNER_FACE = [4, 5, 2, 3]; // parois nord, sud, ouest, est : face tournée vers l'intérieur
let chestOpenMeshing = false;
/**
 * Maillage « ouvert » des coffres (animation d'ouverture, render/chestAnimations.js) : la caisse est
 * creuse (quatre parois et un fond), le dessous du couvercle est visible. Seulement hors des chunks.
 */
export function setChestOpenMeshing(on) { chestOpenMeshing = !!on; }

function pushChest(t, def, x, y, z, tint) {
  const st = def.state;
  const front = FRONT_FACE[st.facing] ?? 5;
  const partner = chestPartner(def);
  const base = 8 * chestStyle(def.key) + 40 * JOIN_CODE(partner);
  // Paroi intérieure du côté de la moitié jumelle : absente (une seule grande caisse).
  const joinWall = !partner ? -1 : partner[0] < 0 ? 2 : partner[0] > 0 ? 3 : partner[1] < 0 ? 0 : 1;
  for (const b of modelBoxes(def)) {
    if (b[6] === 'clatch') { pushBox(t, def, x, y, z, b, tint, { variant: base + CHEST_ROLE.latch }); continue; }
    if (b[6] === 'clid') {
      // Dessous du couvercle : caché coffre fermé ; planches de l'intérieur coffre ouvert.
      pushBox(t, def, x, y, z, b, tint, {
        skip: chestOpenMeshing ? 0 : 2,
        variant: (f) => base + (f === 1 ? CHEST_ROLE.inside : f === front ? CHEST_ROLE.lidFront : CHEST_ROLE.lid),
      });
      continue;
    }
    const sideRole = (f) => base + (f === front ? CHEST_ROLE.front : CHEST_ROLE.body);
    if (!chestOpenMeshing) { pushBox(t, def, x, y, z, b, tint, { skip: 1, variant: sideRole }); continue; }
    // Caisse ouverte : quatre parois d'un seizième, un fond, l'intérieur en planches sombres.
    const [x0, y0, z0, x1, y1, z1] = b, w = 1 / 16;
    // Le fond va jusqu'à la jointure.
    const fx0 = joinWall === 2 ? x0 : x0 + w, fx1 = joinWall === 3 ? x1 : x1 - w;
    const fz0 = joinWall === 0 ? z0 : z0 + w, fz1 = joinWall === 1 ? z1 : z1 - w;
    const walls = [[x0, y0, z0, x1, y1, z0 + w], [x0, y0, z1 - w, x1, y1, z1],
      [x0, y0, z0 + w, x0 + w, y1, z1 - w], [x1 - w, y0, z0 + w, x1, y1, z1 - w]];
    walls.forEach((wb, i) => i !== joinWall && pushBox(t, def, x, y, z, wb, tint, {
      variant: (f) => (f === INNER_FACE[i] ? base + CHEST_ROLE.inside : f === 0 ? base + CHEST_ROLE.rim : sideRole(f)),
    }));
    pushBox(t, def, x, y, z, [fx0, y0, fz0, fx1, y0 + w, fz1], tint, {
      skip: 0b111100, variant: (f) => base + (f === 0 ? CHEST_ROLE.inside : CHEST_ROLE.body),
    });
  }
}

/**
 * Pièces de l'établi : variante envoyée au shader (TerrainMaterial.js, workbenchTexel), décalée de
 * WORKBENCH_VARIANT (motif « table », partagé avec la table d'enchantement, variante 1).
 */
export const WORKBENCH_VARIANT = 16;
export const WORKBENCH_ROLE = {
  wtop: 0, wleg: 1, wapron: 2, wdrawer: 3, wshelf: 4, wstock: 5, wiron: 6, whandle: 7, wsaw: 8, wsquare: 9, wjaw: 10,
  drawerFront: 3, jawFront: 11, stockEnd: 12, sawTip: 13,
};
/**
 * Lame de scie : rôle sawTip + T, où T est le pixel de la pointe le long de la lame (coordonnée du
 * plan de la face) ; la lame s'effile vers la pointe, à l'opposé du manche.
 */
export function sawRole(boxes) {
  const blade = boxes.find((b) => b[6] === 'wsaw');
  const handle = boxes.find((b) => b[6] === 'whandle' && b[1] < 15 / 16);
  if (!blade || !handle) return WORKBENCH_ROLE.wsaw;
  const alongZ = blade[5] - blade[2] > blade[3] - blade[0];
  const [lo, hi, hc] = alongZ ? [blade[2], blade[5], (handle[2] + handle[5]) / 2] : [blade[0], blade[3], (handle[0] + handle[3]) / 2];
  const tip = hc > (lo + hi) / 2 ? Math.round(lo * 16) : Math.round(hi * 16) - 1;
  return WORKBENCH_ROLE.sawTip + tip;
}
// Faces cachées : dessus des pièces collées sous le plateau, dessous des objets posés.
const WB_SKIP = { wleg: 1, wapron: 1, wdrawer: 1, wjaw: 1, wstock: 2, whandle: 0, wiron: 2, wsquare: 2 };

function pushWorkbench(t, def, x, y, z, tint) {
  const front = FRONT_FACE[def.state.facing] ?? 5;
  const boxes = modelBoxes(def);
  const saw = sawRole(boxes);
  for (const b of boxes) {
    const name = b[6];
    const V = WORKBENCH_VARIANT, role = V + (name === 'wsaw' ? saw : WORKBENCH_ROLE[name]);
    let variant = role;
    if (name === 'wdrawer') variant = (f) => V + (f === front ? WORKBENCH_ROLE.drawerFront : WORKBENCH_ROLE.wapron);
    else if (name === 'wjaw') variant = (f) => (f === front ? V + WORKBENCH_ROLE.jawFront : role);
    else if (name === 'wstock') {
      // Planches en réserve : bois de bout sur les deux faces perpendiculaires à leur longueur.
      const alongX = b[3] - b[0] > b[5] - b[2];
      variant = (f) => ((alongX ? f === 2 || f === 3 : f === 4 || f === 5) ? V + WORKBENCH_ROLE.stockEnd : role);
    }
    const skip = name === 'whandle' && b[1] === 15 / 16 ? 2 : WB_SKIP[name] ?? 0;
    pushBox(t, def, x, y, z, b, tint, { skip, variant });
  }
}

/** Postes de travail (stationModels.js) : chaque face reçoit STATION_VARIANT + 16 × sorte + rôle. */
/** Boîte d'un modèle décrite par son style (couleur et motif propres ; flammes, braises et lave lumineuses). */
function pushStyledBox(t, def, x, y, z, b, tint) {
  const st = def.state;
  const style = b[6];
  const color = boxStyleColor(def, style);
  if (!color) { pushBox(t, def, x, y, z, b, tint, undefined); return; }
  const lit = st.lit !== false;
  // Flammes orangées par défaut ; feu des âmes : lueur de la couleur du bloc (variante 7).
  const glow = style === 'flame' || style === 'lava' || style === 'glowrod' || style === 'tip' || (style === 'ember' && lit);
  // Feu de camp : langues de flamme découpées et animées (variantes 12 et 13, TerrainMaterial.js).
  const campfire = style === 'flame' && def.model === 'campfire';
  const variant = campfire ? (def.key === 'feu_de_camp_ames' ? 13 : 12) : style === 'flame' && def.key !== 'feu_de_camp_ames' ? 0 : GLOW_VARIANT;
  const pattern = style === 'log' ? PATTERN.log ?? 0 : style === 'stone' ? PATTERN.stone : style === 'handle' ? PATTERN.planks
    : style === 'metal' ? PATTERN.metal ?? 0 : style === 'body' ? def.patternId : style === 'leaf' ? PATTERN.leaves ?? 0 : 0;
  pushBox(t, def, x, y, z, b, tint, { color, pattern, variant: glow ? variant : 0, type: glow ? FACE_FLAME : undefined });
}

/** Sorte du shader des postes pour les pancartes et les cadres (TerrainMaterial.js, stationTexel). */
export const WOOD_KIND = 21;
/** Rôles : latte de pancarte, poteau, fer (pitons, taquet), chaîne, planche suspendue, moulure, feutre, moulure dorée. */
export const WOOD_ROLE = { sboard: 0, spost: 1, siron: 2, schain: 3, shang: 4, fwood: 5, fback: 6 };
const WOOD_SKIP = { sboard: 0 };

/** Pancartes et cadres : chaque pièce dessinée par le shader des postes, aux couleurs de l'essence. */
function pushWoodcraft(t, def, x, y, z, tint) {
  const base = STATION_VARIANT + 16 * WOOD_KIND;
  const gilded = def.key === 'cadre_luisant';
  for (const b of modelBoxes(def)) {
    let role = WOOD_ROLE[b[6]] ?? 0;
    if (gilded && role === WOOD_ROLE.fwood) role = 7;
    pushBox(t, def, x, y, z, b, tint, { color: def.side, pattern: PATTERN.table, variant: base + role, skip: WOOD_SKIP[b[6]] ?? 0 });
  }
}

function pushStation(t, def, x, y, z, tint, conn = 0) {
  const model = STATION_MODELS[def.model];
  const front = FRONT_FACE[def.state.facing] ?? 5;
  const base = STATION_VARIANT + 16 * model.kind + stationOffset(model, def);
  for (const b of modelBoxes(def, conn)) {
    const name = b[6];
    // Pièces hors du poste (flammes, braises, eau, lave) : leur style habituel.
    if (model.roles[name] === undefined) { pushStyledBox(t, def, x, y, z, b, tint); continue; }
    const alongX = stationEndsX(model, name, b, def.state.facing);
    pushBox(t, def, x, y, z, b, tint, { skip: model.skip?.[name] ?? 0, pattern: PATTERN.table, variant: (f) => base + stationRole(model, name, f, front, alongX, def.state) });
  }
}

// Plante en pot : la même croix que la plante, réduite et posée dans le pot.
function pushPotPlant(t, key, x, y, z, tint, sky, blk) {
  const n = BLOCK_BY_KEY_NUM[key];
  if (n === undefined || SPRITE_TILE[n] < 0) return;
  const pd = BLOCK_DEFS[n];
  const infoX = pd.patternId + VARIANT * SPRITE_TILE[n];
  const a = 0.22, b = 0.78, y0 = y + 5 / 16, y1 = y0 + 0.62;
  pushQuad(t, [x + a, y0, z + a, x + b, y0, z + b, x + b, y1, z + b, x + a, y1, z + a], 0, 1, 0, WHITE, infoX, FACE_SPRITE, UV_FULL, tint, sky, blk, true);
  pushQuad(t, [x + a, y0, z + b, x + b, y0, z + a, x + b, y1, z + a, x + a, y1, z + b], 0, 1, 0, WHITE, infoX, FACE_SPRITE, UV_FULL, tint, sky, blk, true);
}
const BLOCK_BY_KEY_NUM = {};
for (let n = 0; n < BLOCK_COUNT; n++) if (BLOCK_BY_KEY_NUM[BLOCK_DEFS[n].key] === undefined) BLOCK_BY_KEY_NUM[BLOCK_DEFS[n].key] = n;

// Torche : bâton de 2/16 de large et 10/16 de haut dont les 2/16 du haut sont la flamme.
// Au sol : centrée et droite. Au mur : le pied contre le support, penchée vers `facing`.
const GLOW_TORCHES = new Set(['torche_voltite', 'torche_cuivre', 'torche_ames']);
const T_HALF = 1 / 16, T_TILT = 0.45, T_WALL_Y = 3 / 16;

// --- Lumières (torches, lanternes) : pièces dessinées par le shader des postes, sorte LIGHT_KIND ------------

/** Sorte du shader des postes pour les torches et les lanternes (TerrainMaterial.js, stationTexel). */
export const LIGHT_KIND = 15;
/** Rôles : bois, bague, mèche de la torche ; fer, vitre (posée / suspendue), papier (posé / suspendu), cerclage, gland. */
export const LIGHT_ROLE = { tstick: 0, tband: 1, twrap: 2, lbase: 3, lpost: 3, lcap: 3, lring: 3, lchain: 3, lglass: 4, ppaper: 6, pcap: 8, pstring: 8, ptassel: 9 };
const LIGHT_SKIP = { lglass: 3, ppaper: 0 };

/**
 * Boîtes d'une lanterne (seizièmes). Fer forgé : socle, quatre montants, vitres, toit à deux étages,
 * anneau, et chaîne à maillons alternés quand elle pend. Lanterne de papier : ballon de papier aux
 * côtes de bambou, coiffes de bois, cordon et gland.
 */
export function lanternBoxes(key, hanging) {
  if (key === 'lanterne_papier') {
    const y = hanging ? 3 : 0;
    const out = [[6, y, 6, 10, y + 1, 10, 'pcap'], [4.5, y + 1, 5, 11.5, y + 2, 11, 'ppaper'], [5, y + 1, 4.5, 11, y + 2, 5, 'ppaper'], [5, y + 1, 11, 11, y + 2, 11.5, 'ppaper'],
      [4, y + 2, 4.5, 12, y + 7, 11.5, 'ppaper'], [4.5, y + 2, 4, 11.5, y + 7, 4.5, 'ppaper'], [4.5, y + 2, 11.5, 11.5, y + 7, 12, 'ppaper'],
      [4.5, y + 7, 5, 11.5, y + 8, 11, 'ppaper'], [5, y + 7, 4.5, 11, y + 8, 5, 'ppaper'], [5, y + 7, 11, 11, y + 8, 11.5, 'ppaper'],
      [6, y + 8, 6, 10, y + 9, 10, 'pcap']];
    if (hanging) out.push([7.5, y + 9, 7.5, 8.5, 16, 8.5, 'pstring'], [7.5, 1, 7.5, 8.5, 3, 8.5, 'ptassel'], [7, 0, 7, 9, 1, 9, 'ptassel']);
    else out.push([7.5, y + 9, 7.5, 8.5, y + 10.5, 8.5, 'pstring']);
    return out;
  }
  const y = hanging ? 2 : 0;
  const out = [
    [4.5, y, 4.5, 11.5, y + 1, 11.5, 'lbase'],
    [5, y + 1, 5, 6, y + 8, 6, 'lpost'], [10, y + 1, 5, 11, y + 8, 6, 'lpost'], [5, y + 1, 10, 6, y + 8, 11, 'lpost'], [10, y + 1, 10, 11, y + 8, 11, 'lpost'],
    [5.5, y + 1, 5.5, 10.5, y + 8, 10.5, 'lglass'],
    [4.5, y + 8, 4.5, 11.5, y + 9, 11.5, 'lcap'], [6, y + 9, 6, 10, y + 10, 10, 'lcap'],
    [6.5, y + 10, 7.5, 7.5, y + 11.5, 8.5, 'lring'], [8.5, y + 10, 7.5, 9.5, y + 11.5, 8.5, 'lring'], [6.5, y + 11.5, 7.5, 9.5, y + 12, 8.5, 'lring'],
  ];
  if (hanging) out.push([7.5, 14, 7, 8.5, 15, 9, 'lchain'], [7, 15, 7.5, 9, 16, 8.5, 'lchain']);
  return out;
}

function pushTorch(t, def, x, y, z, light) {
  const sky = (light >> 4) / 15, blk = (light & 15) / 15;
  const d = DIRS[def.state.facing];
  const cx = d ? 0.5 - d[0] * (7 / 16) : 0.5, cz = d ? 0.5 - d[2] * (7 / 16) : 0.5;
  const sx = d ? d[0] * T_TILT : 0, sz = d ? d[2] * T_TILT : 0;
  const y00 = d ? T_WALL_Y : 0;
  const box = (y0, y1, half, color, infoX, type, withTop, withBottom = false) => {
    for (let f = 0; f < 6; f++) {
      const face = FACES[f];
      if ((f === 1 && !withBottom) || (f === 0 && !withTop)) continue;
      const start = t.pos.length / 3;
      for (const c of face.corners) {
        const yy = c[1] ? y1 : y0;
        t.pos.push(x + cx + (c[0] ? half : -half) + sx * yy, y + y00 + yy, z + cz + (c[2] ? half : -half) + sz * yy);
        t.nor.push(face.dir[0], face.dir[1], face.dir[2]);
        t.col.push(color[0], color[1], color[2]);
        t.info.push(infoX, type, type === FACE_FLAME ? 1 : face.shade);
        t.lit.push(sky, blk);
      }
      t.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  };
  // Bâton d'écorce, bague de fer, mèche de chiffon goudronné, puis la flamme : cœur et pointe.
  const part = (role) => PATTERN.table + VARIANT * (STATION_VARIANT + 16 * LIGHT_KIND + role);
  box(0, 7 / 16, T_HALF, def.side, part(0), FACE_SIDE, false);
  box(5 / 16, 6 / 16, T_HALF * 1.3, def.side, part(1), FACE_SIDE, true, true);
  box(7 / 16, 9 / 16, T_HALF * 1.5, def.side, part(2), FACE_SIDE, true, true);
  // Torche de voltite éteinte : pas de flamme, la mèche reste sombre.
  if (def.state.lit === false) return;
  // Flamme : dégradé blanc-jaune, orange, rouge en pointe (variantes 8 et 9 ; 10 et 11 pour les flammes
  // colorées, qui gardent la couleur du sommet) ; +1 au mur, où la flamme est plus haute de 3 pixels.
  const v = (GLOW_TORCHES.has(def.key) ? 10 : 8) + (d ? 1 : 0);
  const flame = def.patternId + VARIANT * v;
  box(9 / 16, 11 / 16, T_HALF, def.top, flame, FACE_FLAME, true); // dessus : l'épaule autour de la pointe
  box(11 / 16, 12.5 / 16, T_HALF * 0.5, def.top, flame, FACE_FLAME, true);
}

// --- Liquides ----------------------------------------------------------------------------------

/**
 * Hauteur de la surface au coin commun aux 4 colonnes (x−1..x, z−1..z) : moyenne des liquides
 * identiques (les sources pèsent plus lourd), tirée vers le bas par les cases vides ; pleine
 * hauteur si l'une des colonnes a le même liquide au-dessus.
 */
function liquidCorner(kind, x, y, z) {
  let total = 0, weight = 0;
  for (let i = 0; i < 4; i++) {
    const nx = x - (i & 1), nz = z - (i >> 1);
    const n = at(nx, y, nz);
    if (LIQ[n] === kind) {
      if (LIQ[at(nx, y + 1, nz)] === kind || FALLING[n] === 1) return 1; // colonne qui tombe : pleine
      const h = LIQ_H[n];
      const w = h >= 0.8 ? 10 : 1;
      total += h * w;
      weight += w;
    } else if (SOLIDISH[n] === 0) weight += 1;
  }
  return weight > 0 ? total / weight : 0;
}

/**
 * Marques de l'eau pour son shader (ajoutées au type de face) : face d'une colonne qui tombe
 * (ruissellement), surface au pied d'une chute (écume qui bouillonne).
 */
export const WATER_FALL_FLAG = 16, WATER_FOAM_FLAG = 32;

function pushLiquid(t, def, kind, x, y, z, tint, marks = false) {
  const above = at(x, y + 1, z);
  let fallMark = 0, foamMark = 0;
  if (marks) {
    if (FALLING[at(x, y, z)] === 1) fallMark = WATER_FALL_FLAG;
    for (let dx = -1; dx <= 1 && !foamMark; dx++) {
      for (let dz = -1; dz <= 1; dz++) if (FALLING[at(x + dx, y + 1, z + dz)] === 1 || (FALLING[at(x + dx, y, z + dz)] === 1 && !fallMark)) { foamMark = WATER_FOAM_FLAG; break; }
    }
  }
  const full = LIQ[above] === kind;
  // Hauteurs des 4 coins : (x, z), (x+1, z), (x, z+1), (x+1, z+1).
  const h00 = full ? 1 : liquidCorner(kind, x, y, z);
  const h10 = full ? 1 : liquidCorner(kind, x + 1, y, z);
  const h01 = full ? 1 : liquidCorner(kind, x, y, z + 1);
  const h11 = full ? 1 : liquidCorner(kind, x + 1, y, z + 1);
  const hAt = (cx, cz) => (cx ? (cz ? h11 : h10) : (cz ? h01 : h00));
  let pat = def.patternId;
  if (kind === 2) {
    // Lave : sens du courant pour le shader (variante 0 immobile, 1..8 direction, 9 chute).
    const fx = (h00 + h01) - (h10 + h11), fz = (h00 + h10) - (h01 + h11);
    let dir = 0;
    if (FALLING[at(x, y, z)] === 1) dir = 9;
    else if (fx * fx + fz * fz > 0.004) dir = 1 + (Math.round(Math.atan2(fz, fx) / (Math.PI / 4)) + 8) % 8;
    pat += VARIANT * dir;
  }

  for (let f = 0; f < 6; f++) {
    const face = FACES[f];
    const dx = face.dir[0], dy = face.dir[1], dz = face.dir[2];
    const n = at(x + dx, y + dy, z + dz);
    if (LIQ[n] === kind) continue;                       // même liquide : pas de face
    if (f === 0) { if (OCCLUDES[n] === 1 && h00 + h10 + h01 + h11 >= 4) continue; }
    else if (OCCLUDES[n] === 1) continue;
    // La surface sous un plafond est éclairée par la case du liquide.
    const own = f === 0 && OCCLUDES[n] === 1;
    const bx = own ? x : x + dx, by = own ? y : y + dy, bz = own ? z : z + dz;
    const front = lightAt(bx, by, bz);
    const base = def[face.which];
    const start = t.pos.length / 3;
    for (let ci = 0; ci < 4; ci++) {
      const c = face.corners[ci];
      cornerLight(dx, dy, dz, c[0], c[1], c[2], bx, by, bz, front, true);
      aoTmp[ci] = L_SKY + L_BLK;
      t.pos.push(x + c[0], y + (c[1] ? hAt(c[0], c[2]) : 0), z + c[2]);
      t.nor.push(dx, dy, dz);
      t.col.push(base[0], base[1], base[2]);
      t.info.push(pat, face.type + (f >= 2 ? fallMark : 0) + (f === 0 ? foamMark : 0), face.shade * tint);
      t.lit.push(L_SKY, L_BLK);
    }
    if (aoTmp[0] + aoTmp[2] > aoTmp[1] + aoTmp[3]) t.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
    else t.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
}

function toTyped(b) {
  return {
    pos: new Float32Array(b.pos),
    nor: new Float32Array(b.nor), // Int8 normalisé mal interprété par certains pilotes : on reste en flottants
    col: new Float32Array(b.col),
    info: new Float32Array(b.info),
    lit: new Float32Array(b.lit), // (ciel, bloc) du sommet, 0..1
    idx: new Uint32Array(b.idx),
  };
}

export function transferList(mesh) {
  const out = [];
  for (const part of [mesh.solid, mesh.water]) for (const k in part) out.push(part[k].buffer);
  if (mesh.falls) out.push(mesh.falls.buffer);
  if (mesh.vents) out.push(mesh.vents.buffer);
  return out;
}
