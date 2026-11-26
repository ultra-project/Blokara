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

/** Noms français affichés (écran F3, carte…), par identifiant de biome. */
export const BIOME_NAMES_FR = {
  ocean: 'Océan', ocean_profond: 'Océan profond', ocean_gele: 'Océan gelé', plage: 'Plage',
  riviere: 'Rivière', plaines: 'Plaines', plaines_fleuries: 'Plaines fleuries',
  plaines_enneigees: 'Plaines enneigées', foret: 'Forêt', foret_bouleaux: 'Forêt de bouleaux',
  foret_sombre: 'Forêt sombre', bosquet_cerisiers: 'Bosquet de cerisiers', taiga: 'Taïga',
  taiga_enneigee: 'Taïga enneigée', jungle: 'Jungle', savane: 'Savane', desert: 'Désert',
  badlands: 'Badlands', marais: 'Marais', champs_champignons: 'Champs de champignons',
  prairie_alpine: 'Prairie alpine', montagnes: 'Montagnes', pics_enneiges: 'Pics enneigés',
  grottes_luxuriantes: 'Grottes luxuriantes', grottes_concretions: 'Grottes à concrétions',
};
