// Onglets de l'écran Créatif : chaque objet appartient à une catégorie.
import { ITEMS } from './items.js';

export const CATEGORIES = [
  { id: 'construction', label: 'Construction', icon: 'briques' },
  { id: 'nature', label: 'Nature', icon: 'bloc_herbe' },
  { id: 'minerais', label: 'Minerais', icon: 'minerai_diamant' },
  { id: 'fonctionnels', label: 'Blocs utiles', icon: 'etabli' },
  { id: 'outils', label: 'Outils', icon: 'pioche_fer' },
  { id: 'combat', label: 'Combat', icon: 'epee_diamant' },
  { id: 'nourriture', label: 'Nourriture', icon: 'pomme' },
  { id: 'materiaux', label: 'Matériaux', icon: 'lingot_fer' },
];

const CONSTRUCTION = new Set(['pierre_taillee', 'ardoisombre_taillee', 'planches_chene', 'briques', 'gres', 'laine_blanche']);
const FUNCTIONAL = new Set(['etabli', 'fourneau', 'coffre', 'torche', 'terre_labouree']);

export function itemCategory(key) {
  const it = ITEMS[key];
  if (!it) return null;
  if (it.kind === 'block') {
    if (CONSTRUCTION.has(key)) return 'construction';
    if (FUNCTIONAL.has(key)) return 'fonctionnels';
    if (key.startsWith('minerai_')) return 'minerais';
    return 'nature';
  }
  if (it.kind === 'food') return 'nourriture';
  if (it.kind === 'bucket') return 'fonctionnels';
  if (it.kind === 'weapon' || it.tool?.type === 'epee' || key === 'fleche') return 'combat';
  if (it.kind === 'tool') return 'outils';
  if (['charbon', 'lingot_fer', 'lingot_or', 'diamant'].includes(key)) return 'minerais';
  return 'materiaux';
}

export function itemsInCategory(cat) {
  return Object.keys(ITEMS).filter((k) => itemCategory(k) === cat);
}

/** Texte sans accents ni majuscules, pour une recherche tolérante. */
export function normalize(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
