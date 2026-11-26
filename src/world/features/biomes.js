// Liste des biomes (cahier des charges §3.2), partagée par le générateur et ses modules.

/** Les 25 biomes. L'indice dans ce tableau est le numéro interne (Uint8Array par colonne). */
export const BIOMES = [
  'ocean', 'ocean_profond', 'ocean_gele', 'plage', 'riviere', 'plaines', 'plaines_fleuries',
  'plaines_enneigees', 'foret', 'foret_bouleaux', 'foret_sombre', 'bosquet_cerisiers', 'taiga',
  'taiga_enneigee', 'jungle', 'savane', 'desert', 'badlands', 'marais', 'champs_champignons',
  'prairie_alpine', 'montagnes', 'pics_enneiges', 'grottes_luxuriantes', 'grottes_concretions',
];
/** B.FORET -> numéro du biome. */
export const B = Object.fromEntries(BIOMES.map((k, i) => [k.toUpperCase(), i]));
