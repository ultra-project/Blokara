// Tables de butin des créatures (cahier des charges §8.1 à §8.3).
import { woolItem } from './species.js';

export const LOOT = {
  vache: [{ id: 'cuir', min: 0, max: 2 }, { id: 'boeuf_cru', min: 1, max: 3 }],
  vache_champignon: [{ id: 'cuir', min: 0, max: 2 }, { id: 'boeuf_cru', min: 1, max: 3 }],
  cochon: [{ id: 'porc_cru', min: 1, max: 3 }],
  mouton: [{ id: 'laine_blanche', min: 1, max: 1 }, { id: 'mouton_cru', min: 1, max: 2 }],
  poulet: [{ id: 'plume', min: 0, max: 2 }, { id: 'poulet_cru', min: 1, max: 1 }],
  lapin: [{ id: 'peau_lapin', min: 0, max: 1 }, { id: 'lapin_cru', min: 0, max: 1 }, { id: 'patte_lapin', min: 1, max: 1, chance: 0.1 }],
  chevre: [{ id: 'cuir', min: 0, max: 1 }, { id: 'corne_appel', min: 1, max: 1, chance: 0.15 }],
  renard: [],
  perroquet: [{ id: 'plume', min: 1, max: 2 }],
  tortue: [{ id: 'ecaille_tortue', min: 0, max: 1 }],
  poisson: [{ id: 'morue_crue', min: 1, max: 1 }],
  calmar: [{ id: 'poche_encre', min: 1, max: 3 }, { id: 'eclat_recifite', min: 1, max: 1, chance: 0.3 }],
  calmar_luisant: [{ id: 'poche_encre_luisante', min: 1, max: 3 }],
  saumon: [{ id: 'saumon_cru', min: 1, max: 1 }, { id: 'poudre_os', min: 1, max: 1, chance: 0.05 }],
  poisson_tropical: [{ id: 'poisson_tropical', min: 1, max: 1 }, { id: 'poudre_os', min: 1, max: 1, chance: 0.05 }],
  poisson_globe: [{ id: 'poisson_globe', min: 1, max: 1 }, { id: 'poudre_os', min: 1, max: 1, chance: 0.05 }],
  tetard: [],
  chauve_souris: [],
  villageois: [],
  cerf: [{ id: 'cuir', min: 0, max: 1 }, { id: 'venaison_crue', min: 1, max: 2 }],
  canard: [{ id: 'plume', min: 0, max: 2 }, { id: 'canard_cru', min: 1, max: 1 }],
  herisson: [],
  papillon: [],
  moussard: [{ id: 'bloc_mousse', min: 1, max: 2 }, { id: 'baton', min: 0, max: 2 }],
  loup: [],
  cheval: [{ id: 'cuir', min: 0, max: 2 }],
  ane: [{ id: 'cuir', min: 0, max: 2 }],
  mule: [{ id: 'cuir', min: 0, max: 2 }],
  marchand_ambulant: [],
  lama_marchand: [{ id: 'cuir', min: 0, max: 2 }],
  chat: [{ id: 'ficelle', min: 0, max: 2 }],
  ocelot: [],
  panda: [{ id: 'canne_a_sucre', min: 0, max: 2 }],
  tatou: [{ id: 'ecaille_tatou', min: 0, max: 1 }],
  dromadaire: [{ id: 'cuir', min: 0, max: 2 }],
  lama: [{ id: 'cuir', min: 0, max: 2 }],
  grenouille: [{ id: 'boule_slime', min: 0, max: 1, chance: 0.2 }],
  abeille: [{ id: 'alveole_miel', min: 1, max: 1, chance: 0.25 }],
  dauphin: [{ id: 'morue_crue', min: 0, max: 1 }],
  axolotl: [],
  beluga: [{ id: 'morue_crue', min: 0, max: 2 }],
  orque: [{ id: 'saumon_cru', min: 0, max: 2 }, { id: 'morue_crue', min: 0, max: 1 }],
  baleine: [{ id: 'morue_crue', min: 2, max: 5 }, { id: 'eclat_recifite', min: 1, max: 2, chance: 0.5 }],
  requin: [{ id: 'morue_crue', min: 0, max: 2 }, { id: 'os', min: 0, max: 1 }],
  raie: [{ id: 'cuir', min: 0, max: 1 }],
  meduse: [{ id: 'boule_slime', min: 0, max: 1, chance: 0.5 }],
  pieuvre: [{ id: 'poche_encre', min: 1, max: 3 }],
  hippocampe: [],
  crabe: [{ id: 'os', min: 0, max: 1, chance: 0.3 }],
  phoque: [{ id: 'morue_crue', min: 0, max: 1 }, { id: 'cuir', min: 0, max: 1 }],
  ours_polaire: [{ id: 'morue_crue', min: 0, max: 2 }],
  zombie: [{ id: 'chair_putrefiee', min: 0, max: 2 }],
  squelette: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }],
  araignee: [{ id: 'ficelle', min: 0, max: 2 }, { id: 'oeil_araignee', min: 1, max: 1, chance: 0.33 }],
  rampeur: [{ id: 'poudre_a_canon', min: 0, max: 2 }],
  slime: [{ id: 'boule_slime', min: 0, max: 2 }],
  // Créatures inventées.
  sentinelle: [{ id: 'pierre_taillee', min: 2, max: 5 }, { id: 'pepite_fer', min: 1, max: 4 }],
  bonhomme_givre: [{ id: 'boule_neige', min: 2, max: 8 }, { id: 'baton', min: 0, max: 2 }],
  rodeur: [{ id: 'ficelle', min: 0, max: 2 }, { id: 'eclat_amethyste', min: 0, max: 1 }],
  engoulevent: [{ id: 'plume', min: 1, max: 3 }, { id: 'membrane_engoulevent', min: 0, max: 1 }],
  herboriste: [{ id: 'fiole', min: 0, max: 2 }, { id: 'sucre', min: 0, max: 2 }, { id: 'oeil_araignee', min: 0, max: 1 }],
  baudroie: [{ id: 'eclat_recifite', min: 1, max: 2 }, { id: 'morue_crue', min: 0, max: 1 }, { id: 'eponge_mouillee', min: 1, max: 1, chance: 0.2 }],
  momie: [{ id: 'chair_putrefiee', min: 0, max: 2 }, { id: 'ficelle', min: 0, max: 2 }],
  noye: [{ id: 'chair_putrefiee', min: 0, max: 2 }, { id: 'eclat_recifite', min: 1, max: 1, chance: 0.1 }, { id: 'trident', min: 1, max: 1, chance: 0.06 }],
  squelette_givre: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }, { id: 'glace', min: 0, max: 1 }],
  cheval_zombie: [{ id: 'chair_putrefiee', min: 0, max: 2 }],
  cheval_squelette: [{ id: 'os', min: 0, max: 2 }],
  villageois_zombie: [{ id: 'chair_putrefiee', min: 0, max: 2 }, { id: 'carotte', min: 1, max: 1, chance: 0.03 }, { id: 'pomme_de_terre', min: 1, max: 1, chance: 0.03 }, { id: 'lingot_fer', min: 1, max: 1, chance: 0.02 }],
  araignee_venimeuse: [{ id: 'ficelle', min: 0, max: 2 }, { id: 'oeil_araignee', min: 1, max: 1, chance: 0.33 }],
  lepisme: [],
  squelette_marais: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }, { id: 'fleche_poison', min: 1, max: 1, chance: 0.4 }, { id: 'champignon_rouge', min: 0, max: 1, chance: 0.5 }, { id: 'champignon_brun', min: 0, max: 1, chance: 0.5 }],
  squelette_sables: [{ id: 'os', min: 0, max: 2 }, { id: 'fleche', min: 0, max: 2 }, { id: 'fleche_faiblesse', min: 1, max: 1, chance: 0.4 }],
  dromadaire_momie: [{ id: 'chair_putrefiee', min: 0, max: 2 }, { id: 'ficelle', min: 0, max: 2 }],
  brigand: [{ id: 'fleche', min: 0, max: 2 }, { id: 'pain', min: 0, max: 1 }, { id: 'emeraude', min: 1, max: 1, chance: 0.1 }],
  lucine: [],
  fouisseur: [{ id: 'cuir', min: 0, max: 2 }, { id: 'graines_citrouille', min: 0, max: 2 }],
  // Dragons (dimension à venir).
  dragon_braise: [{ id: 'poudre_flambeur', min: 1, max: 3 }, { id: 'os', min: 1, max: 2 }, { id: 'lingot_or', min: 1, max: 1, chance: 0.3 }],
  dragon_givre: [{ id: 'glace_compactee', min: 1, max: 3 }, { id: 'os', min: 1, max: 2 }, { id: 'diamant', min: 1, max: 1, chance: 0.1 }],
  dragon_tempete: [{ id: 'plume', min: 2, max: 4 }, { id: 'poudre_voltite', min: 1, max: 2 }, { id: 'elytres', min: 1, max: 1, chance: 0.25 }],
  dragon_obsidienne: [{ id: 'obsidienne', min: 2, max: 4 }, { id: 'eclat_amethyste', min: 1, max: 3 }, { id: 'diamant', min: 1, max: 1, chance: 0.2 }],
  dragon_jade: [{ id: 'emeraude', min: 1, max: 2 }, { id: 'cuir', min: 1, max: 2 }, { id: 'oeil_araignee', min: 0, max: 1 }],
  // Fournaise.
  groinard: [{ id: 'epee_or', min: 1, max: 1, chance: 0.085 }],
  groinard_zombifie: [
    { id: 'chair_putrefiee', min: 0, max: 1 }, { id: 'pepite_or', min: 0, max: 1 }, { id: 'lingot_or', min: 1, max: 1, chance: 0.025 },
  ],
  sanglier_ardent: [{ id: 'porc_cru', min: 2, max: 4 }, { id: 'cuir', min: 0, max: 1 }],
  sanglier_zombifie: [{ id: 'chair_putrefiee', min: 1, max: 3 }],
  pourfendeur: [{ id: 'emeraude', min: 0, max: 1 }, { id: 'hache_fer', min: 1, max: 1, chance: 0.085 }],
  conjureur: [{ id: 'talisman_survie', min: 1, max: 1 }, { id: 'emeraude', min: 0, max: 1 }],
  tourmentin: [],
  saccageur: [{ id: 'selle', min: 1, max: 1 }],
  veilleur: [{ id: 'eclat_recifite', min: 0, max: 2 }, { id: 'morue_crue', min: 0, max: 1 }],
  grand_veilleur: [{ id: 'eclat_recifite', min: 0, max: 2 }, { id: 'eponge_mouillee', min: 1, max: 1 }],
  nautile: [{ id: 'coquille_nautile', min: 1, max: 1 }],
  nautile_zombie: [{ id: 'coquille_nautile', min: 1, max: 1 }, { id: 'chair_putrefiee', min: 0, max: 1 }],
  guetteur: [{ id: 'os', min: 2, max: 5 }, { id: 'ornement_abimes', min: 1, max: 1, chance: 0.12 }],
  bourrasque: [{ id: 'tige_bourrasque', min: 1, max: 2 }, { id: 'ornement_vents', min: 1, max: 1, chance: 0.08 }, { id: 'motif_bourrasque', min: 1, max: 1, chance: 0.1 }],
  souche_errante: [{ id: 'ornement_sylves', min: 1, max: 1, chance: 0.1 }],
  mite_ombre: [],
  clapet: [{ id: 'coquille_clapet', min: 0, max: 1, chance: 0.5 }],
  nuageonnet: [],
  nuageon: [],
  golem_cuivre: [{ id: 'lingot_cuivre', min: 1, max: 3 }],
  gelisoufre: [{ id: 'soufre', min: 0, max: 1 }],
  fletrisseur: [{ id: 'etoile_fournaise', min: 1, max: 1 }],
  groinard_barbare: [{ id: 'hache_or', min: 1, max: 1, chance: 0.085 }, { id: 'lingot_or', min: 0, max: 2 }],
  flambeur: [{ id: 'baton_flambeur', min: 0, max: 1 }],
  squelette_fletri: [{ id: 'os', min: 0, max: 2 }, { id: 'charbon', min: 0, max: 1 }, { id: 'crane_fletri', min: 1, max: 1, chance: 0.025 }],
  cube_magma: [{ id: 'creme_magma', min: 0, max: 1 }],
  spectre: [{ id: 'larme_spectre', min: 0, max: 1 }, { id: 'poudre_a_canon', min: 0, max: 2 }],
  arpenteur: [{ id: 'ficelle', min: 2, max: 5 }],
  // Ελίζ.
  juge: [
    { id: 'papier', min: 0, max: 2 }, { id: 'code_penal', min: 1, max: 1, chance: 0.08 },
    { id: 'marteau_juge', min: 1, max: 1, chance: 0.025 },
  ],
  avocat: [{ id: 'papier', min: 0, max: 2 }, { id: 'livre', min: 1, max: 1, chance: 0.1 }],
  greffier: [{ id: 'papier', min: 1, max: 3 }, { id: 'dossier', min: 0, max: 1 }],
  gendarme: [{ id: 'pain', min: 0, max: 1 }],
  agent_antiterroriste: [{ id: 'pomme', min: 0, max: 1 }, { id: 'emeraude', min: 1, max: 1, chance: 0.05 }],
  citoyen: [{ id: 'papier', min: 0, max: 1 }],
  vice_de_procedure: [{ id: 'papier', min: 1, max: 2 }, { id: 'boulette_papier', min: 0, max: 2 }],
  pile_de_dossiers: [
    { id: 'papier', min: 2, max: 5 }, { id: 'dossier', min: 1, max: 2 }, { id: 'livre', min: 1, max: 1, chance: 0.15 },
    { id: 'code_penal', min: 1, max: 1, chance: 0.03 },
  ],
  prevenu_en_fuite: [
    { id: 'piece_conviction', min: 1, max: 1 }, { id: 'papier', min: 0, max: 2 }, { id: 'emeraude', min: 1, max: 2, chance: 0.3 },
    { id: 'perle_evasion', min: 0, max: 2 },
  ],
  grand_contentieux: [
    { id: 'sceau_justice', min: 1, max: 1 }, { id: 'eclat_equitine', min: 3, max: 6 }, { id: 'emeraude', min: 3, max: 7 },
    { id: 'dossier', min: 2, max: 5 }, { id: 'livre', min: 1, max: 3 }, { id: 'code_penal', min: 1, max: 1, chance: 0.5 },
  ],
  // --- Ιωάννα : les hostiles gardent parfois la clé de leur biome (une seconde chance si le sanctuaire est pillé).
  toulouse: [], myron: [], chat_velours: [], phalene_rose: [], ancien_amour: [], clementine: [], nonna: [], bulle_glinda: [],
  cochonnet_smallz: [{ id: 'porc_cru', min: 1, max: 1 }],
  lapin_bunny_hop: [{ id: 'peau_lapin', min: 0, max: 1 }, { id: 'colorant_rose', min: 0, max: 1, chance: 0.3 }],
  garde_du_cabinet: [{ id: 'lingot_or', min: 0, max: 1, chance: 0.3 }],
  lapin_masque: [{ id: 'cuir', min: 0, max: 2 }, { id: 'cle_dangerous_woman', min: 1, max: 1, chance: 0.04 }],
  livre_rancunier: [{ id: 'papier', min: 1, max: 3 }, { id: 'livre', min: 0, max: 1, chance: 0.25 }, { id: 'cle_thank_u_next', min: 1, max: 1, chance: 0.04 }],
  nuage_en_pleurs: [{ id: 'sucre', min: 1, max: 3 }, { id: 'cle_sweetener', min: 1, max: 1, chance: 0.04 }],
  disque_raye: [{ id: 'fragment_disque', min: 0, max: 2 }, { id: 'cle_yours_truly', min: 1, max: 1, chance: 0.04 }],
  comete_errante: [{ id: 'poudre_lumineuse', min: 1, max: 2 }, { id: 'cle_my_everything', min: 1, max: 1, chance: 0.04 }],
  effaceur_lacuna: [{ id: 'fragment_souvenir', min: 0, max: 1, chance: 0.5 }, { id: 'cle_eternal_sunshine', min: 1, max: 1, chance: 0.04 }],
  singe_aile: [{ id: 'plume', min: 1, max: 3 }, { id: 'cle_glinda', min: 1, max: 1, chance: 0.04 }],
  epine_froide: [{ id: 'ficelle', min: 0, max: 2 }, { id: 'fleur_fissure', min: 0, max: 1, chance: 0.4 }, { id: 'cle_petal', min: 1, max: 1, chance: 0.04 }],
  // --- Άβυσσος.
  traqueur: [{ id: 'ecaille_leviathan', min: 0, max: 1, chance: 0.12 }, { id: 'poche_encre', min: 0, max: 2 }],
  meduse_royale: [{ id: 'perle_abyssale', min: 1, max: 1, chance: 0.08 }, { id: 'boule_slime', min: 0, max: 2 }, { id: 'poudre_lumineuse', min: 1, max: 3 }],
  colosse: [
    { id: 'ecaille_leviathan', min: 2, max: 4 }, { id: 'metal_englouti_brut', min: 2, max: 5 }, { id: 'cristal_profondeurs', min: 1, max: 3 },
    { id: 'perle_abyssale', min: 1, max: 1, chance: 0.25 },
  ],
  sirene_dechue: [{ id: 'cristal_profondeurs', min: 0, max: 2 }, { id: 'lingot_englouti', min: 0, max: 1, chance: 0.3 }, { id: 'perle_abyssale', min: 1, max: 1, chance: 0.06 }],
  leviathan: [
    { id: 'coeur_leviathan', min: 1, max: 1 }, { id: 'ecaille_leviathan', min: 10, max: 14 }, { id: 'perle_abyssale', min: 2, max: 3 },
    { id: 'cristal_profondeurs', min: 6, max: 10 }, { id: 'lingot_englouti', min: 4, max: 8 },
  ],
  grande_diva: [
    { id: 'ruban_diva', min: 1, max: 1 }, { id: 'note_sifflee', min: 4, max: 8 }, { id: 'diamant', min: 2, max: 5 },
    { id: 'diamant_taille', min: 2, max: 4 }, { id: 'lingot_or', min: 3, max: 6 },
  ],
};

/**
 * Récompense du juge pour une pièce à conviction rapportée (mandat exécuté) : toujours des émeraudes, parfois
 * un éclat d'équitine ou un texte juridique. Le Sceau de la Justice ne vient que du Grand Contentieux.
 * Entrées : { id, min, max, chance } comme LOOT.
 */
export const VERDICT = [
  { id: 'emeraude', min: 2, max: 5 },
  { id: 'eclat_equitine', min: 1, max: 1, chance: 0.25 },
  { id: 'statut_rome', min: 1, max: 1, chance: 0.15 },
  { id: 'convention_1999', min: 1, max: 1, chance: 0.15 },
];

/** Tire la récompense d'un mandat exécuté : [{ id, count }]. */
export function rollVerdict(rng = Math.random) {
  const out = [];
  for (const e of VERDICT) {
    if (e.chance !== undefined && rng() >= e.chance) continue;
    out.push({ id: e.id, count: e.min + Math.floor(rng() * (e.max - e.min + 1)) });
  }
  return out;
}

/**
 * Conseil de l'avocat (clic droit avec un papier) : [objet, poids]. Un texte juridique par papier.
 */
export const COUNSEL = [
  ['code_penal', 25],
  ['resolution_1373', 20],
  ['convention_1999', 20],
  ['statut_rome', 20],
  ['livre', 15],
];

/** Tire le texte rédigé par un avocat contre un papier : { id, count: 1 }. */
export function rollCounsel(rng = Math.random) {
  let total = 0;
  for (const e of COUNSEL) total += e[1];
  let r = rng() * total;
  for (const [id, w] of COUNSEL) { if ((r -= w) < 0) return { id, count: 1 }; }
  return { id: COUNSEL[COUNSEL.length - 1][0], count: 1 };
}

/**
 * Troc du groinard (clic droit avec un lingot d'or) : [objet, poids, min, max]. Un tirage par lingot.
 */
export const BARTER = [
  ['quartz_ardent', 20, 2, 6],
  ['ficelle', 20, 3, 9],
  ['cuir', 20, 2, 4],
  ['verrue_ardente', 15, 1, 3],
  ['pierre_noire', 20, 4, 12],
  ['sable_ames', 20, 2, 8],
  ['obsidienne', 8, 1, 1],
  ['brique_ardente', 15, 2, 6],
  ['creme_magma', 6, 1, 2],
  ['larme_spectre', 4, 1, 1],
  ['briquet', 2, 1, 1],
];

/** Tire l'objet donné par un groinard contre un lingot d'or : { id, count }. */
export function rollBarter(rng = Math.random) {
  let total = 0;
  for (const e of BARTER) total += e[1];
  let r = rng() * total;
  let pick = BARTER[BARTER.length - 1];
  for (const e of BARTER) { if ((r -= e[1]) < 0) { pick = e; break; } }
  const [id, , min, max] = pick;
  return { id, count: Math.min(max, min + Math.floor(rng() * (max - min + 1))) };
}

/**
 * Tire le butin d'une créature : liste de piles { id, count } (les quantités nulles sont omises).
 * `mob` (facultatif) précise l'individu : un petit ne lâche rien, un mouton donne la laine de sa couleur
 * (rien s'il est tondu), seul le plus petit slime lâche des boules, et le plus petit cube de magma rien.
 */
export function rollLoot(type, rng = Math.random, mob = null) {
  const out = [];
  if (mob?.baby) return out;
  if (type === 'slime' && mob && mob.size > 1) return out;
  if (type === 'cube_magma' && mob && mob.size === 1) return out; // seuls les gros et moyens lâchent de la crème
  for (const e of LOOT[type] ?? []) {
    let id = e.id;
    if (type === 'mouton' && id === 'laine_blanche' && mob) {
      if (mob.sheared) continue;
      id = woolItem(mob.variant);
    }
    if (e.chance !== undefined && rng() >= e.chance) continue;
    const count = Math.min(e.max, e.min + Math.floor(rng() * (e.max - e.min + 1)));
    if (count > 0) out.push({ id, count });
  }
  return out;
}
