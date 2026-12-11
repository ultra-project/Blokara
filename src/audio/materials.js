// Matériau sonore d'un bloc : décide quel type de son jouer quand on le casse, le pose, le frappe
// ou marche dessus. Logique pure (aucune dépendance au navigateur) : testée dans tests/audio.test.js.

/** Les matériaux sonores connus du synthétiseur (src/audio/synth.js). */
export const SOUND_MATERIALS = [
  'pierre', 'bois', 'terre', 'gravier', 'sable', 'herbe', 'plante', 'verre', 'laine', 'neige', 'metal', 'liquide',
];

/** Motif du shader (blocks.json : `pattern`) → matériau sonore. */
const BY_PATTERN = {
  stone: 'pierre', cobble: 'pierre', deepslate: 'pierre', speckle: 'pierre', sandstone: 'pierre',
  ore: 'pierre', ore_deep: 'pierre', furnace: 'pierre', brick: 'pierre', bedrock: 'pierre',
  cobble_mossy: 'pierre', polished: 'pierre', stone_bricks: 'pierre', stone_bricks_mossy: 'pierre',
  stone_bricks_cracked: 'pierre', dripstone: 'pierre', obsidian: 'pierre', magma: 'pierre',
  dirt: 'terre', farmland: 'terre', clay: 'terre',
  grass: 'herbe', hay: 'herbe',
  sand: 'sable',
  gravel: 'gravier',
  log: 'bois', planks: 'bois', table: 'bois', chest: 'bois', door: 'bois', bookshelf: 'bois',
  ladder: 'bois', pumpkin: 'bois', melon: 'bois',
  leaves: 'plante', plant: 'plante', crop: 'plante', cactus: 'plante',
  snow: 'neige',
  ice: 'verre', glass: 'verre', glowstone: 'verre',
  metal: 'metal',
  wool: 'laine', bed: 'laine',
  water: 'liquide', lava: 'liquide',
};

/** Exceptions par clé de bloc (prioritaires sur le motif). */
const BY_KEY = {
  enclume: 'metal', enclume_ebrechee: 'metal', enclume_endommagee: 'metal', meule: 'pierre', tailleur_pierre: 'pierre', alambic: 'metal', composteur: 'bois',
  bloc_charbon: 'pierre',
  torche: 'bois',
  lanterne: 'metal',
  barreaux_fer: 'metal',
  toile: 'laine',
  lit: 'laine',
  // Fenêtres et ouvertures (gameplay/fenetres.js).
  porte_verre_trempe: 'verre', porte_vitree_givree: 'verre', porte_coulissante_verre: 'verre', porte_coulissante_givree: 'verre',
  porte_vitree_acier: 'metal', store_venitien_blanc: 'metal', jardiniere_zinc: 'metal',
};

/** Indices dans le nom, pour les blocs ajoutés plus tard dont le motif n'est pas (encore) connu ici. */
const BY_NAME = [
  [/^laine|tapis|toile|(^|_)lit(_|$)/, 'laine'],
  [/verre|vitre|glace|cristal|lumineuse/, 'verre'],
  [/neige/, 'neige'],
  [/sable/, 'sable'],
  [/gravier/, 'gravier'],
  [/(^|_)(fer|or|cuivre|acier|chaine|enclume|rail|rails|chaudron|lanterne)(_|$)/, 'metal'],
  [/feuilles|fleur|pousse|culture|herbe_|fougere|liane|algue|buisson|champignon/, 'plante'],
  [/herbe|foin|mousse/, 'herbe'],
  [/terre|boue|argile|podzol/, 'terre'],
  [/planches|buche|bois|chene|epicea|bouleau|acajou|acacia|cerisier|coffre|etabli|porte|trappe|barriere|echelle|panneau/, 'bois'],
  [/pierre|roche|brique|gres|granite|diorite|andesite|ardois|minerai|obsidienne/, 'pierre'],
];

/** Outil conseillé → matériau, en dernier recours. */
const BY_TOOL = { pioche: 'pierre', hache: 'bois', pelle: 'terre', houe: 'plante', epee: 'plante', cisailles: 'laine' };

/**
 * Matériau sonore d'une définition de bloc (entrée de BLOCK_DEFS ou de blocks.json).
 * Retourne `null` pour l'air ou un bloc inconnu : aucun son.
 */
export function soundMaterialOf(def) {
  if (!def || def.layer === 'air') return null;
  const key = def.key ?? def.name ?? '';
  if (BY_KEY[key]) return BY_KEY[key];
  if (def.layer === 'liquid' || def.layer === 'lava') return 'liquide';
  if (/^laine_/.test(key)) return 'laine';
  if (BY_PATTERN[def.pattern]) return BY_PATTERN[def.pattern];
  for (const [re, material] of BY_NAME) if (re.test(key)) return material;
  return BY_TOOL[def.tool] ?? 'pierre';
}

/** Table numéro de bloc → matériau, calculée une fois (évite toute recherche pendant le jeu). */
export function buildMaterialTable(blockDefs) {
  return blockDefs.map((def) => soundMaterialOf(def));
}
