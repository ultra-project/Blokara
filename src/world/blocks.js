// Registre des blocs (cahier des charges §4.2), construit à partir de src/data/blocks.json.
//
// Un bloc de base (« porte_chene ») peut déclarer des états (`states`: { facing: [...], open: [...] }).
// Chaque combinaison d'états reçoit son propre numéro, attribué dans l'ordre du fichier : le premier
// état est l'état par défaut (BLOCK.PORTE_CHENE). Les chunks stockent ces numéros sur 16 bits.
// Les numéros ne sont PAS stables d'une version à l'autre : les sauvegardes stockent la clé d'état
// texte (« porte_chene[facing=n,half=lower,open=false,hinge=left] ») via une palette par chunk.
import data from '../data/blocks.json' with { type: 'json' };

/** Motifs procéduraux du shader de terrain. L'ordre fixe le numéro envoyé au GPU. */
const BASE_PATTERNS = [
  'none', 'stone', 'cobble', 'deepslate', 'speckle', 'dirt', 'grass', 'farmland', 'sand',
  'sandstone', 'gravel', 'clay', 'ore', 'ore_deep', 'log', 'planks', 'leaves', 'water', 'lava',
  'table', 'furnace', 'chest', 'snow', 'brick', 'bedrock',
];
export const PATTERNS = [...BASE_PATTERNS];
for (const b of data.blocks) if (b.pattern && !PATTERNS.includes(b.pattern)) PATTERNS.push(b.pattern);
export const PATTERN = Object.fromEntries(PATTERNS.map((p, i) => [p, i]));

/**
 * Variante de motif propre à certains blocs (shader de terrain et icônes) : un même motif dessine
 * alors un objet reconnaissable au lieu de la texture générique. Pour 'hay', la variante est
 * 2 × style + axe tourné (0 foin, 1 pilier, 2 composteur).
 */
export const BLOCK_STYLE = {
  table_enchantement: 1, // table : livre ouvert et runes
  lampadaire: 1, phare: 1, // pierre lumineuse : lanterne à croisillons
  marquage_route: 1, // pierre polie : peinture au sol sur enrobé
  ancre_retour: 1, // obsidienne : cœur lumineux
  alambic: 4, // métal : cuve rivetée à hublot
  bloc_os: 2, pilier_opaline: 2, composteur: 4, // foin : pilier cannelé, caisse de lattes
  // Mise à jour Asie.
  bambou: 1, // cactus : tige fine à nœuds
  tuiles_ardoise: 1, escaliers_tuiles_ardoise: 1, dalle_tuiles_ardoise: 1, // briques : tuiles rondes en rangs
  tuiles_jade: 1, escaliers_tuiles_jade: 1, dalle_tuiles_jade: 1,
  paroi_papier: 2, // pierre polie : papier tendu sur un quadrillage de bois
  bois_laque: 3, // pierre polie : laque brillante
  tatami: 1, // laine : paille tressée bordée de tissu
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Toutes les combinaisons d'états, dans l'ordre de déclaration (la première = défaut). */
function expandStates(states) {
  const names = Object.keys(states ?? {});
  let combos = [{}];
  for (const name of names) {
    const next = [];
    for (const c of combos) for (const v of states[name]) next.push({ ...c, [name]: v });
    combos = next;
  }
  return combos;
}

export function stateKeyOf(key, state) {
  const parts = Object.entries(state).map(([k, v]) => `${k}=${v}`);
  return parts.length ? `${key}[${parts.join(',')}]` : key;
}

/** Modèles qui remplissent entièrement le cube (pour le masquage des faces et l'occlusion). */
const CUBE_MODELS = new Set([undefined, null, 'cube', 'carved']); // carved : cube dont une face porte un visage

export const BLOCK = {};        // BLOCK.PIERRE -> numéro de l'état par défaut
export const BLOCK_DEFS = [];   // indexé par numéro d'état
export const BASES = {};        // clé -> { key, first, count, stateNames, ... }
const BY_STATE_KEY = new Map(); // « clé[états] » -> numéro

for (const b of data.blocks) {
  const layer = b.layer;
  const combos = expandStates(b.states);
  const first = BLOCK_DEFS.length;
  const model = b.model ?? 'cube';
  const fullCube = CUBE_MODELS.has(b.model) && layer !== 'liquid';
  BASES[b.key] = { ...b, first, count: combos.length, stateNames: Object.keys(b.states ?? {}) };
  for (const state of combos) {
    const num = BLOCK_DEFS.length;
    // Blocs allumés ou alimentés (lampe, dynamite…) : autres couleurs (`colorsOn`),
    // autre motif (`patternOn`, un motif existant) et lumière (`lightWhenLit`).
    // `onState` : seul cet état allume le bloc (ampoule en cuivre : alimentée mais éteinte).
    const on = b.onState ? state[b.onState] === true : state.lit === true || state.powered === true;
    const colors = on && b.colorsOn ? b.colorsOn : b.colors;
    const def = {
      ...b,
      num,
      name: b.key,
      model,
      state,
      stateKey: stateKeyOf(b.key, state),
      base: BASES[b.key],
      fullCube,
      // `collision: false` (torche, plantes…) : on traverse le bloc. Sinon : tout ce qui n'est pas
      // un liquide ou de l'air est solide (la forme exacte vient de shapes.js).
      solid: b.collision === false ? false : layer !== 'liquid' && layer !== 'lava' && layer !== 'air',
      // Laisse voir les faces des voisins : tout sauf un cube opaque plein.
      transparent: !(fullCube && layer === 'opaque') && layer !== 'lava',
      liquid: layer === 'liquid' || layer === 'lava',
      patternId: PATTERN[on && b.patternOn ? b.patternOn : b.pattern] ?? 0,
      top: colors ? hexToRgb(colors.top) : [0, 0, 0],
      side: colors ? hexToRgb(colors.side) : [0, 0, 0],
      bottom: colors ? hexToRgb(colors.bottom) : [0, 0, 0],
    };
    if (b.lightWhenLit !== undefined) def.light = (b.onState ? state[b.onState] : state.lit) === false ? 0 : b.lightWhenLit;
    // Bougies : 3 de lumière par bougie allumée.
    if (b.lightPerCandle !== undefined) def.light = state.lit ? b.lightPerCandle * (state.count ?? 1) : 0;
    if (b.lightPerCount !== undefined) def.light = 3 + b.lightPerCount * ((state.count ?? 1) - 1) + 3;
    // Atténuation de la lumière (0 = transparente, 15 = bloque tout).
    def.lightOpacity = layer === 'air' ? 0
      : layer === 'lava' ? 15
      : b.blocksLight ? 15 // verre teinté : laisse voir mais pas passer la lumière
      : layer === 'liquid' || b.pattern === 'leaves' || layer === 'translucent' ? 1
      : fullCube && layer === 'opaque' ? 15 : 0;
    BLOCK_DEFS.push(def);
    BY_STATE_KEY.set(def.stateKey, num);
  }
  BLOCK[b.key.toUpperCase()] = first;
}

// Variante de motif déclarée dans blocks.json (`style`) : pierres sculptées, terre cuite émaillée…
for (const b of data.blocks) if (b.style !== undefined && BLOCK_STYLE[b.key] === undefined) BLOCK_STYLE[b.key] = b.style;

export const BLOCK_COUNT = BLOCK_DEFS.length;
export const DATA_VERSION = data.dataVersion;

/** Numéro de l'état par défaut d'une clé ("pierre"), ou undefined. */
export const BLOCK_BY_KEY = Object.fromEntries(Object.values(BASES).map((b) => [b.key, b.first]));

/** Numéro d'une clé d'état complète ("porte_chene[facing=n,...]") ; undefined si inconnue. */
export function blockFromStateKey(stateKey) {
  if (BY_STATE_KEY.has(stateKey)) return BY_STATE_KEY.get(stateKey);
  // Clé partielle ou états changés entre deux versions : on garde la base et les états connus.
  const m = /^([a-z0-9_]+)(?:\[(.*)\])?$/.exec(stateKey);
  if (!m || BASES[m[1]] === undefined) return undefined;
  const patch = {};
  for (const part of (m[2] ?? '').split(',').filter(Boolean)) {
    const [k, v] = part.split('=');
    patch[k] = v;
  }
  return withState(BASES[m[1]].first, patch);
}

/** États du bloc `num` ({} si aucun). */
export function stateOf(num) {
  return BLOCK_DEFS[num]?.state ?? {};
}

/** Même bloc avec certains états modifiés : withState(BLOCK.PORTE_CHENE, { open: true }). */
export function withState(num, patch) {
  const def = BLOCK_DEFS[num];
  if (!def) return num;
  const next = { ...def.state };
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in next)) continue;
    const values = def.base.states[k];
    // Accepte "true"/"1" pour les booléens et les nombres écrits en texte.
    const match = values.find((x) => String(x) === String(v));
    if (match !== undefined) next[k] = match;
  }
  return BY_STATE_KEY.get(stateKeyOf(def.key, next)) ?? num;
}

/** Deux numéros sont-ils le même bloc de base (états ignorés) ? */
export function sameBase(a, b) {
  return BLOCK_DEFS[a]?.key === BLOCK_DEFS[b]?.key;
}

/** Blocs disponibles comme objets : un par bloc de base, hors air, liquides et blocs sans objet. */
export const PLACEABLE = Object.values(BASES)
  .filter((b) => b.key !== 'air' && b.layer !== 'liquid' && b.layer !== 'lava' && !b.noItem)
  .map((b) => b.first);

/** Barre d'action par défaut (9 emplacements). */
export const DEFAULT_HOTBAR = [
  BLOCK.PIERRE, BLOCK.PIERRE_TAILLEE, BLOCK.TERRE, BLOCK.BLOC_HERBE, BLOCK.PLANCHES_CHENE,
  BLOCK.BUCHE_CHENE, BLOCK.BRIQUES, BLOCK.SABLE, BLOCK.FEUILLES_CHENE,
];

export function isSolid(id) {
  return BLOCK_DEFS[id]?.solid ?? false;
}

export function isTransparent(id) {
  return BLOCK_DEFS[id]?.transparent ?? true;
}

export function isLiquid(id) {
  return BLOCK_DEFS[id]?.liquid ?? false;
}

/** Clés des blocs de la version 1 des sauvegardes (numéros 0 à 36), pour la migration. */
export const V1_KEYS = [
  'air', 'roche_mere', 'pierre', 'pierre_taillee', 'ardoisombre', 'ardoisombre_taillee', 'granite', 'diorite',
  'andesite', 'terre', 'bloc_herbe', 'terre_labouree', 'sable', 'sable_rouge', 'gres', 'gravier', 'argile',
  'minerai_charbon', 'minerai_fer', 'minerai_or', 'minerai_diamant', 'minerai_charbon_ardoisombre',
  'minerai_fer_ardoisombre', 'minerai_or_ardoisombre', 'minerai_diamant_ardoisombre', 'buche_chene',
  'planches_chene', 'feuilles_chene', 'eau', 'lave', 'etabli', 'fourneau', 'coffre', 'bloc_neige', 'briques',
  'torche', 'laine_blanche',
];
