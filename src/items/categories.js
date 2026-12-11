// Catégories de l'écran Créatif : chaque objet appartient à une catégorie, déduite de sa clé,
// de son type et de la forme de son bloc (les nouveaux contenus se rangent donc tout seuls).
import { ITEMS } from './items.js';
import { BLOCK_DEFS } from '../world/blocks.js';

export const CATEGORIES = [
  { id: 'construction', label: 'Construction', icon: 'briques' },
  { id: 'bois', label: 'Bois & arbres', icon: 'buche_chene' },
  { id: 'nature', label: 'Terrain', icon: 'bloc_herbe' },
  { id: 'plantes', label: 'Fleurs & plantes', icon: 'coquelicot' },
  { id: 'decoration', label: 'Décoration', icon: 'lanterne' },
  { id: 'minerais', label: 'Minerais', icon: 'minerai_diamant' },
  { id: 'fonctionnels', label: 'Blocs utiles', icon: 'etabli' },
  { id: 'mecanismes', label: 'Mécanismes', icon: 'piston' },
  { id: 'outils', label: 'Outils', icon: 'pioche_fer' },
  { id: 'combat', label: 'Combat', icon: 'epee_diamant' },
  { id: 'nourriture', label: 'Nourriture', icon: 'pomme' },
  { id: 'materiaux', label: 'Matériaux', icon: 'lingot_fer' },
  { id: 'creatures', label: 'Créatures', icon: 'oeuf_apparition_vache' },
];

const WOODS = ['chene_noir', 'chene', 'bambou', 'epicea', 'bouleau', 'acajou', 'acacia', 'cerisier', 'erable', 'saule', 'sylvelune', 'carmin', 'biscornu', 'paletuvier', 'chene_pale', 'peuplier'];
const WOOD_PARTS = /^(buche|bois|planches|feuilles|pousse|escaliers|dalle|porte|trappe|barriere|portillon|tige|champylium|racines)_/;
const BUILD = /(^|_)(planches|escaliers|dalle|muret|briques|taillee?|polie?|lisse|beton|marbre|crepi|tuiles|verre|vitre|terre_cuite|asphalte|trottoir|marquage|quartz|gres|cuivre|carreaux|sculptee?s?|renforcee|pilier|mosaique|porte|trappe|grille|barriere|portillon)(_|$)/;
const DECOR = /^(laine_|tapis_|lit_|lanterne|lampadaire|bibliotheque|echelle|lit$|pierre_lumineuse|toile|lettre_|barreaux_|chaine|dalle_laine_|escaliers_laine_|terre_cuite_emaillee_|bougie|torche_(cuivre|ames)|baguette_lumineuse|paratonnerre|banniere_|coussin_|pot_fleurs|vase_decore|tableau|botte_paille|perle_lumineuse_|citrouille_lanterne)/;
// Blocs fonctionnels et mobilier (lots 3a et 3b).
const FUNCTIONAL_BLOCKS = /^(haut_fourneau|fumoir|tailleur_pierre|meule|enclume|table_(forge|cartographie|archerie)|metier_a_tisser|tonneau|coffre_(cuivre|elise)|pupitre|chaudron|tourne_disque|cloche|bibliotheque_sculptee|feu_de_camp|conduit|balise|magnetite|pancarte_|etagere_|cadre|echafaudage|lit_paille|ruche)/;
const FUNCTIONAL = new Set(['etabli', 'fourneau', 'coffre', 'torche', 'terre_labouree', 'briquet', 'table_enchantement', 'alambic', 'composteur', 'rail', 'rail_propulseur', 'rampe_fer']);
/** Mécanismes de voltite (src/gameplay/voltite.js). */
const MECHANISMS = new Set(['torche_voltite', 'levier', 'bouton_pierre', 'bouton_bois', 'plaque_pression_pierre', 'plaque_pression_bois',
  'lampe_voltite', 'repeteur_voltite', 'observateur', 'piston', 'piston_collant', 'capteur_jour', 'dynamite', 'porte_fer', 'trappe_fer',
  'bloc_musique', 'bloc_slime', 'coffre_piege', 'rail_detecteur', 'rail_declencheur',
  'baril_poudre', 'nitroglycerine', 'charge_plastique', 'bombe_sous_munitions', 'bombe_atomique']);
/** Boutons et plaques de chaque matière, comparateur, entonnoir, distributeur, lanceur, cible, crochet. */
const MECHANISM_MODELS = new Set(['button', 'plate', 'comparator', 'hopper', 'dispenser', 'target', 'hook']);
const MINERAL = new Set(['fer_brut', 'or_brut', 'cuivre_brut', 'pepite_fer', 'pepite_cuivre', 'eclat_amethyste', 'charbon', 'lingot_fer', 'lingot_or', 'lingot_cuivre', 'diamant', 'emeraude', 'lapis', 'pepite_or', 'quartz_ardent', 'poudre_voltite', 'eclat_equitine']);

function blockDef(it) {
  return it.block !== undefined ? BLOCK_DEFS[it.block] : null;
}

export function itemCategory(key) {
  const it = ITEMS[key];
  if (!it) return null;
  if (it.kind === 'block') {
    if (key.startsWith('rampe_escalier_')) return 'construction'; // toutes les rampes ensemble, bois compris
    // Fenêtres et ouvertures (gameplay/fenetres.js) : portes vitrées et coulissantes avec la construction,
    // rideaux, stores, rebords et jardinières avec la décoration.
    if (/^porte_(vitree|verre|coulissante)_/.test(key)) return 'construction';
    if (/^(rideau|store|rebord|jardiniere)_/.test(key)) return 'decoration';
    if (FUNCTIONAL.has(key) || FUNCTIONAL_BLOCKS.test(key)) return 'fonctionnels';
    if (MECHANISMS.has(key) || MECHANISM_MODELS.has(blockDef(it)?.model) || key.startsWith('ampoule_cuivre')) return 'mecanismes';
    if (key.startsWith('minerai_') || /^bloc_(charbon|fer|or|diamant|lapis|voltite|cuivre|emeraude|equitine)$/.test(key)) return 'minerais';
    const d = blockDef(it);
    if (d?.pattern === 'plant' || d?.pattern === 'cactus' || /^(citrouille|citrouille_sculptee|pasteque|botte_foin|canne_a_sucre|bloc_mousse|tapis_mousse|cornichon_mer|azalee|azalee_fleurie|mousse_pale|tapis_mousse_pale|bloc_algues_sechees|feuilles_azalee.*|bloc_corail_.*|bloc_champignon_.*|tige_champignon|eponge.*)$/.test(key)) return 'plantes';
    // Les préfixes d'escaliers, dalles, portes… ne rangent dans « Bois » que les blocs en bois.
    const woody = ['planks', 'log', 'leaves', 'stem', 'nylium', 'plant'].includes(d?.pattern) || (d?.pattern === 'door' && d.tool === 'hache');
    if ((WOOD_PARTS.test(key) && woody) || WOODS.some((w) => key.endsWith(`_${w}`) || key.endsWith(`_${w}e`) || key.endsWith(`_${w}es`))) return 'bois';
    if (DECOR.test(key)) return 'decoration';
    if (BUILD.test(key)) return 'construction';
    return 'nature';
  }
  if (it.kind === 'spawn_egg') return 'creatures';
  if (it.kind === 'food') return 'nourriture';
  if (it.kind === 'bucket' || it.kind === 'disc') return 'fonctionnels';
  if (it.kind === 'armor' || /^(casque|plastron|jambieres|bottes)_/.test(key)) return 'combat';
  if (it.kind === 'shield') return 'combat';
  if (it.kind === 'gadget' || it.kind === 'vehicle' || it.kind === 'bundle' || it.kind === 'book_quill' || it.kind === 'written_book') return 'outils';
  if (it.kind === 'weapon' || ['epee', 'trident', 'masse'].includes(it.tool?.type) || key === 'fleche' || it.arrow) return 'combat';
  if (it.kind === 'potion') return 'nourriture';
  if (it.kind === 'tool' || it.kind === 'rod' || it.kind === 'watering_can') return 'outils';
  if (MINERAL.has(key)) return 'minerais';
  return 'materiaux';
}

// Catégories calculées une fois pour toutes (recalculées si des objets s'ajoutent) : la palette
// Créatif les demande toutes à chaque ouverture.
let byCat = null, byCatSize = -1;
export function itemsInCategory(cat) {
  const keys = Object.keys(ITEMS);
  if (cat === 'tout') return keys;
  if (byCatSize !== keys.length) {
    byCat = new Map();
    byCatSize = keys.length;
    for (const k of keys) {
      const c = itemCategory(k);
      if (!byCat.has(c)) byCat.set(c, []);
      byCat.get(c).push(k);
    }
  }
  return [...(byCat.get(cat) ?? [])];
}

/** Texte sans accents ni majuscules, pour une recherche tolérante. */
export function normalize(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
