// Œufs d'apparition (écran Créatif) : un œuf par créature, clic droit sur un bloc pour la faire apparaître,
// clic droit sur une créature de la même espèce pour faire apparaître un petit. Générés depuis SPECIES :
// une nouvelle créature a donc son œuf d'office (couleur grise tant qu'elle n'a pas la sienne ci-dessous).
import { SPECIES } from '../entity/species.js';

/** Couleurs [coquille, taches] de chaque œuf, inspirées du pelage ou de la tenue de la créature. */
export const EGG_COLORS = {
  vache: ['#4a3626', '#e8e2d6'],
  vache_champignon: ['#a8241c', '#e8e0d4'],
  cochon: ['#f0a8a0', '#c8706a'],
  mouton: ['#ece8e0', '#f6c8b8'],
  poulet: ['#eeeeee', '#d83a2a'],
  lapin: ['#a07650', '#6a4a32'],
  chevre: ['#d8d0c0', '#6e6258'],
  renard: ['#d8742a', '#f4ead8'],
  perroquet: ['#d8301e', '#2a7ad8'],
  tortue: ['#6aa04a', '#3a6a3a'],
  villageois: ['#7a5638', '#b8865a'],
  cerf: ['#9a6a3e', '#f0e6d2'],
  canard: ['#3a8a4a', '#f0c030'],
  herisson: ['#6a5040', '#d8c0a0'],
  papillon: ['#f08a1e', '#2a2a2a'],
  moussard: ['#5a8a3a', '#d8f070'],
  cheval: ['#7a4a2a', '#1e1a18'],
  ane: ['#8a8078', '#d8d0c4'],
  chat: ['#b08a5a', '#5a4026'],
  panda: ['#f0eeea', '#1e1c1e'],
  tatou: ['#b88a6a', '#8a5a44'],
  dromadaire: ['#c89a5e', '#9a7040'],
  lama: ['#e4d4b0', '#8a6440'],
  grenouille: ['#5a9a3a', '#c8d890'],
  abeille: ['#f0c030', '#1e1a14'],
  dauphin: ['#6a7a8a', '#d8dce0'],
  axolotl: ['#f0a8c0', '#a8607a'],
  beluga: ['#eef2f0', '#bcc8ca'],
  orque: ['#141618', '#f2f2ee'],
  baleine: ['#3a4654', '#d8dcd8'],
  requin: ['#6a7680', '#e8eaea'],
  raie: ['#24282e', '#f0f0ea'],
  meduse: ['#a8c8f8', '#f0a0c8'],
  pieuvre: ['#c8502e', '#e8c040'],
  hippocampe: ['#e8c030', '#b08a20'],
  crabe: ['#c83a28', '#e8c8a0'],
  phoque: ['#8a8e8c', '#5a605e'],
  poisson: ['#e8a040', '#3a7ab8'],
  calmar: ['#2a4a6a', '#6a8aa8'],
  chauve_souris: ['#4a3a30', '#1a1614'],
  loup: ['#d0d0d0', '#a08a70'],
  ours_polaire: ['#f2f2ee', '#b8b8b0'],
  zombie: ['#2aa0a0', '#6a9a4a'],
  dragon_braise: ['#7a1e12', '#ffa23a'],
  dragon_givre: ['#9fd4ec', '#f4fbff'],
  dragon_tempete: ['#3a4a6a', '#a8e0ff'],
  dragon_obsidienne: ['#241e2e', '#c87aff'],
  dragon_jade: ['#2e8a4a', '#d8ff3a'],
  sentinelle: ['#8e8c86', '#6ae0e8'],
  bonhomme_givre: ['#f2f6fa', '#c8323a'],
  rodeur: ['#2e2838', '#ffb040'],
  engoulevent: ['#4a5068', '#e8f0a0'],
  herboriste: ['#3e5a32', '#7af05a'],
  baudroie: ['#3a3a2e', '#7ad8ff'],
  momie: ['#d8c49a', '#a88e62'],
  noye: ['#347e76', '#2e6a32'],
  squelette_givre: ['#b0d6f0', '#f0faff'],
  brigand: ['#6a4626', '#a82a2a'],
  lucine: ['#2a2a3a', '#d8f06a'],
  fouisseur: ['#b07a3e', '#5a8a3a'],
  squelette: ['#c8c8c8', '#4a4a4a'],
  araignee: ['#3a3030', '#b01818'],
  rampeur: ['#3aa02a', '#101010'],
  slime: ['#f6bcd2', '#8ccdf2'],
  groinard: ['#e8a090', '#f0c840'],
  groinard_zombifie: ['#e090a0', '#4a7a3a'],
  sanglier_ardent: ['#8a5a3e', '#e8c080'],
  flambeur: ['#f0b020', '#fff060'],
  squelette_fletri: ['#2a2a2a', '#4a5050'],
  cube_magma: ['#3a1a10', '#f06010'],
  spectre: ['#f4f4f4', '#a8a8a8'],
  arpenteur: ['#a02a30', '#5a5a5a'],
  juge: ['#1a1a1a', '#e8e8e8'],
  avocat: ['#2a2a3a', '#f4f4f4'],
  greffier: ['#5a4a3a', '#e0d4b0'],
  gendarme: ['#1a2a5a', '#d8b040'],
  agent_antiterroriste: ['#2a2a2a', '#3a5a8a'],
  citoyen: ['#4a7ab0', '#e8c8a0'],
  vice_de_procedure: ['#f4f0e0', '#b01818'],
  pile_de_dossiers: ['#d8a040', '#7a5a30'],
  prevenu_en_fuite: ['#e86a1a', '#2a2a2a'],
  grand_contentieux: ['#7a5a30', '#c8302a'],
};

export const EGG_PREFIX = 'oeuf_apparition_';

/** Clé de l'œuf d'apparition d'une créature. */
export const eggKey = (type) => `${EGG_PREFIX}${type}`;

/** Objets « œuf d'apparition », un par espèce, dans l'ordre de SPECIES. */
export function spawnEggItems() {
  return Object.keys(SPECIES).map((type) => {
    const [color, spots] = EGG_COLORS[type] ?? ['#8a8a8a', '#4a4a4a'];
    return { key: eggKey(type), kind: 'spawn_egg', stack: 64, spawns: type, icon: { shape: 'spawn_egg', color, spots } };
  });
}
