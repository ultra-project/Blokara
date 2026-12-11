// Bois des bûches (motif 'log') : une entrée par essence et par aspect (écorce ou écorcée), partagée par
// le mailleur (variante = 4 × n° + 2 × bois tout écorce + fil tourné) et le shader de terrain (palette
// `uLogWoods` : couleur de l'écorce, sorte d'écorce). L'entrée 0 est le chêne : les boîtes « bûche » des
// modèles (feu de camp…) envoient la variante 0.
import { BLOCK_DEFS, BLOCK_BY_KEY } from './blocks.js';

/** Sortes d'écorce dessinées par le shader (TerrainMaterial.js, logBark). */
export const BARK = {
  furrowed: 0, // crêtes et sillons profonds qui serpentent (chêne, érable, saule…)
  plated: 1,   // plaques et écailles superposées (épicéa, acacia)
  birch: 2,    // écorce lisse et claire, lenticelles noires en tirets, cicatrices en chevrons (bouleau)
  smooth: 3,   // écorce lisse et luisante, bandes de lenticelles (cerisier, peuplier)
  stripped: 4, // bois nu : fibres longues, quelques nœuds
  bamboo: 5,   // botte de tiges de bambou à nœuds
};

const STYLE_OF = {
  epicea: BARK.plated, acacia: BARK.plated,
  bouleau: BARK.birch, sylvelune: BARK.birch,
  cerisier: BARK.smooth, peuplier: BARK.smooth, tige_geante: BARK.smooth,
  bambou: BARK.bamboo,
};

/** Essence et aspect d'une clé de bûche : { family, stripped, allBark }. */
export function logKind(key) {
  let m;
  if ((m = /^buche_ecorcee_(.+)$/.exec(key))) return { family: m[1], stripped: true, allBark: false };
  if ((m = /^bois_ecorce_(.+)$/.exec(key))) return { family: m[1], stripped: true, allBark: true };
  if ((m = /^buche_(.+)$/.exec(key))) return { family: m[1], stripped: false, allBark: false };
  if ((m = /^bois_(.+)$/.exec(key))) return { family: m[1], stripped: false, allBark: true };
  if (key === 'bloc_bambou') return { family: 'bambou', stripped: false, allBark: false };
  if (key === 'bloc_bambou_ecorce') return { family: 'bambou', stripped: true, allBark: false };
  return { family: key, stripped: false, allBark: false };
}

/** Palette : [{ id, bark: [r, g, b], style }], l'indice est le n° envoyé au shader. */
export const LOG_WOODS = [];
const INDEX = new Map();
function entryFor(key) {
  const { family, stripped } = logKind(key);
  const id = `${family}${stripped ? ':nu' : ''}`;
  if (INDEX.has(id)) return INDEX.get(id);
  const def = BLOCK_DEFS[BLOCK_BY_KEY[key]];
  // Couleur de l'écorce : le côté de la bûche (ou du bois) de cette essence.
  const style = stripped ? (family === 'bambou' ? BARK.bamboo : BARK.stripped) : STYLE_OF[family] ?? BARK.furrowed;
  LOG_WOODS.push({ id, bark: def.side.slice(), style });
  INDEX.set(id, LOG_WOODS.length - 1);
  return LOG_WOODS.length - 1;
}
entryFor('buche_chene');
for (const d of BLOCK_DEFS) if (d.pattern === 'log' && d.model === 'cube' && d === BLOCK_DEFS[d.base.first]) entryFor(d.key);

/** N° de bois d'une clé (0 = chêne pour les blocs inconnus). */
export function logIndexOf(key) {
  const { family, stripped } = logKind(key);
  return INDEX.get(`${family}${stripped ? ':nu' : ''}`) ?? 0;
}
/** Variante de base d'un état de bûche (sans le fil tourné). */
export function logVariant(def) {
  return 4 * logIndexOf(def.key) + (logKind(def.key).allBark ? 2 : 0);
}
