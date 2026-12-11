// Succès de la partie, par monde : la liste des choses à accomplir (premiers pas, exploration,
// combat, artisanat, nature, défis, secrets), leur progression et leur déblocage.
// Les secrets « bonus » (la dimension d'Ιωάννα, facultative, et ses collectors) ne comptent pas pour
// « Maître de Blokara » : on peut finir le jeu sans jamais y entrer.
// Abonnés au bus d'événements, gardés dans le navigateur (localStorage). Seulement en Survie :
// en Créatif, tout est déjà dans la palette.
import { BLOCK_DEFS } from '../world/blocks.js';
import { SPECIES } from '../entity/species.js';
import { IOANNA_BIOMES } from '../world/IoannaGenerator.js';

/** Catégories, dans l'ordre de l'écran des succès. */
export const ACH_CATEGORIES = [
  { id: 'debuts', label: 'Premiers pas' },
  { id: 'exploration', label: 'Exploration' },
  { id: 'combat', label: 'Combat' },
  { id: 'artisanat', label: 'Artisanat' },
  { id: 'nature', label: 'Nature' },
  { id: 'defis', label: 'Défis' },
  { id: 'secrets', label: 'Secrets' },
];

/**
 * Chaque succès : catégorie, titre, description, icône (clé d'objet ou de bloc), rang
 * ('normal', 'objectif' ou 'defi' : couleur et éclat de la notification) et, pour ceux qui
 * se comptent, l'objectif `goal`. Les secrets ne montrent ni titre, ni description, ni progression
 * avant d'être obtenus ; les `bonus` ne sont pas demandés pour « Maître de Blokara ».
 */
export const ACHIEVEMENTS = [
  // Premiers pas
  { id: 'bois', cat: 'debuts', title: 'Prendre racine', desc: 'Récolter une bûche.', icon: 'buche_chene' },
  { id: 'etabli', cat: 'debuts', title: 'Atelier de fortune', desc: 'Fabriquer un établi.', icon: 'etabli' },
  { id: 'pioche', cat: 'debuts', title: 'Au boulot !', desc: 'Fabriquer une pioche.', icon: 'pioche_bois' },
  { id: 'pierre', cat: 'debuts', title: "L'âge de pierre", desc: 'Obtenir une pioche en pierre.', icon: 'pioche_pierre' },
  { id: 'fourneau', cat: 'debuts', title: 'Coup de chaud', desc: 'Fabriquer un fourneau.', icon: 'fourneau' },
  { id: 'fer', cat: 'debuts', title: 'Âge du fer', desc: 'Obtenir un lingot de fer.', icon: 'lingot_fer' },
  { id: 'torches', cat: 'debuts', title: 'Que la lumière soit', desc: 'Poser 10 torches.', icon: 'torche', goal: 10 },
  { id: 'pain', cat: 'debuts', title: 'Du pain sur la planche', desc: 'Manger du pain.', icon: 'pain' },
  { id: 'dodo', cat: 'debuts', title: 'Bonne nuit', desc: 'Dormir dans un lit.', icon: 'lit' },
  { id: 'mort', cat: 'debuts', title: 'Ça arrive aux meilleurs', desc: 'Mourir une fois.', icon: 'os' },
  { id: 'sauts', cat: 'debuts', title: 'Kangourou', desc: 'Sauter 1 000 fois.', icon: 'bottes_cuir', goal: 1000 },
  { id: 'cloche', cat: 'debuts', title: 'Qui sonne ?', desc: 'Faire sonner une cloche.', icon: 'cloche' },
  // Exploration
  { id: 'diamant', cat: 'exploration', title: 'Diamants !', desc: 'Obtenir un diamant.', icon: 'diamant', tier: 'objectif' },
  { id: 'profondeurs', cat: 'exploration', title: 'Au cœur de la terre', desc: 'Descendre sous le niveau 0.', icon: 'minerai_diamant_ardoisombre' },
  { id: 'sommet', cat: 'exploration', title: 'Toucher les nuages', desc: 'Monter au-dessus du niveau 200.', icon: 'plume' },
  { id: 'voyageur', cat: 'exploration', title: 'Grand voyageur', desc: 'Parcourir 10 km.', icon: 'boussole', goal: 10000, unit: 'm' },
  { id: 'carte', cat: 'exploration', title: 'Cartographe', desc: 'Obtenir une carte.', icon: 'carte' },
  { id: 'fournaise', cat: 'exploration', title: 'Plongée dans la Fournaise', desc: 'Entrer dans la Fournaise.', icon: 'obsidienne', tier: 'objectif' },
  { id: 'elise', cat: 'exploration', title: 'Bienvenue à Ελίζ', desc: 'Entrer dans la ville d\'Ελίζ.', icon: 'livre_plume', tier: 'objectif' },
  { id: 'globe_trotteur', cat: 'exploration', title: 'Globe-trotteur', desc: 'Parcourir 50 km.', icon: 'carte', goal: 50000, unit: 'm', tier: 'defi' },
  { id: 'tresor', cat: 'exploration', title: 'Chasseur de trésors', desc: "Déplier une carte d'exploration.", icon: 'longue_vue' },
  { id: 'archeo', cat: 'exploration', title: 'Archéologue', desc: 'Déterrer un objet au pinceau.', icon: 'pinceau' },
  { id: 'bateau', cat: 'exploration', title: 'Moussaillon', desc: 'Monter dans un bateau.', icon: 'bateau_chene' },
  { id: 'wagonnet', cat: 'exploration', title: 'Tous à bord !', desc: 'Monter dans un wagonnet.', icon: 'wagonnet' },
  { id: 'envol', cat: 'exploration', title: "Prendre son envol", desc: 'Déployer des élytres en plein vol.', icon: 'elytres', tier: 'objectif' },
  { id: 'chute', cat: 'exploration', title: "Saut de l'ange", desc: 'Survivre à une chute de plus de 30 blocs.', icon: 'plume', tier: 'objectif' },
  { id: 'epreuve', cat: 'exploration', title: 'Épreuve réussie', desc: "Venir à bout d'une salle d'épreuves.", icon: 'cle_epreuves', tier: 'objectif' },
  { id: 'coffre_fort', cat: 'exploration', title: 'Perceur de coffres', desc: "Ouvrir un coffre-fort d'épreuves.", icon: 'cle_epreuves' },
  // Combat
  { id: 'premier_sang', cat: 'combat', title: 'Premier sang', desc: 'Vaincre une créature hostile.', icon: 'epee_bois' },
  { id: 'chasseur', cat: 'combat', title: 'Chasseur de monstres', desc: 'Vaincre 50 créatures hostiles.', icon: 'epee_fer', goal: 50, tier: 'objectif' },
  { id: 'rampeur', cat: 'combat', title: 'Désamorcé', desc: 'Vaincre un rampeur.', icon: 'dynamite' },
  { id: 'archer', cat: 'combat', title: "Œil de lynx", desc: "Tirer une flèche à l'arc.", icon: 'arc' },
  { id: 'bouclier', cat: 'combat', title: 'Bien paré', desc: 'Parer un coup avec un bouclier.', icon: 'bouclier' },
  { id: 'armure', cat: 'combat', title: "Armé jusqu'aux dents", desc: "Porter une armure complète.", icon: 'plastron_fer', tier: 'objectif' },
  { id: 'centurion', cat: 'combat', title: 'Légende vivante', desc: 'Vaincre 500 créatures hostiles.', icon: 'epee_diamant', goal: 500, tier: 'defi' },
  { id: 'zombies', cat: 'combat', title: 'Apocalypse évitée', desc: 'Vaincre 25 zombies.', icon: 'chair_putrefiee', goal: 25 },
  { id: 'spectre', cat: 'combat', title: 'Larmes de feu', desc: 'Vaincre un spectre dans la Fournaise.', icon: 'larme_spectre', tier: 'objectif' },
  { id: 'grand_veilleur', cat: 'combat', title: 'Gardien des abysses', desc: 'Vaincre un Grand Veilleur.', icon: 'eponge_mouillee', tier: 'objectif' },
  { id: 'guetteur', cat: 'combat', title: 'Silence absolu', desc: 'Vaincre le Guetteur.', icon: 'ornement_abimes', tier: 'defi' },
  { id: 'trident', cat: 'combat', title: 'Maître des marées', desc: 'Obtenir un trident.', icon: 'trident', tier: 'objectif' },
  { id: 'armure_equitine', cat: 'combat', title: 'Inébranlable', desc: "Porter une armure complète en équitine.", icon: 'plastron_equitine', tier: 'defi' },
  // « Tueur de dragons » reviendra avec la dimension des dragons : tant qu'ils n'apparaissent nulle part en
  // Survie, il rendrait « Maître de Blokara » impossible.
  { id: 'fletrisseur', cat: 'combat', title: 'Le Flétrisseur tombe', desc: 'Vaincre le Flétrisseur.', icon: 'crane_fletri', tier: 'defi', secret: true },
  { id: 'contentieux', cat: 'combat', title: 'Affaire classée', desc: 'Vaincre le Grand Contentieux dans Ελίζ.', icon: 'sceau_justice', tier: 'defi', secret: true },
  // Artisanat
  { id: 'enchant', cat: 'artisanat', title: 'Magicien', desc: 'Enchanter un objet.', icon: 'livre_enchante', tier: 'objectif' },
  { id: 'potion', cat: 'artisanat', title: 'Alchimiste', desc: 'Boire une potion.', icon: 'potion_soin' },
  { id: 'pioche_diamant', cat: 'artisanat', title: 'Outillage de luxe', desc: 'Obtenir une pioche en diamant.', icon: 'pioche_diamant', tier: 'objectif' },
  { id: 'equitine', cat: 'artisanat', title: 'Plus dur que le diamant', desc: "Obtenir un éclat d'équitine.", icon: 'eclat_equitine', tier: 'defi' },
  { id: 'artisan', cat: 'artisanat', title: 'Artisan acharné', desc: 'Fabriquer 200 objets.', icon: 'table_forge', goal: 200 },
  { id: 'erudit', cat: 'artisanat', title: 'Érudit', desc: "Atteindre le niveau d'expérience 30.", icon: 'table_enchantement', tier: 'defi' },
  { id: 'sage', cat: 'artisanat', title: 'Grand sage', desc: "Atteindre le niveau d'expérience 50.", icon: 'livre_enchante', tier: 'defi' },
  { id: 'manufacture', cat: 'artisanat', title: 'Manufacture', desc: 'Fabriquer 2 000 objets.', icon: 'etabli', goal: 2000, tier: 'defi' },
  { id: 'alambic', cat: 'artisanat', title: 'Petit chimiste', desc: "Terminer une préparation à l'alambic.", icon: 'alambic' },
  { id: 'balise', cat: 'artisanat', title: 'Phare dans la nuit', desc: 'Allumer une balise.', icon: 'balise', tier: 'defi' },
  { id: 'ecrivain', cat: 'artisanat', title: 'Plume d\'or', desc: 'Signer un livre que tu as écrit.', icon: 'livre_ecrit' },
  { id: 'banniere', cat: 'artisanat', title: 'Porte-étendard', desc: 'Poser une bannière décorée.', icon: 'banniere_blanche' },
  { id: 'mannequin', cat: 'artisanat', title: 'Défilé de mode', desc: 'Habiller un mannequin.', icon: 'mannequin' },
  // Nature
  { id: 'eleveur', cat: 'nature', title: 'Éleveur', desc: 'Faire naître un petit.', icon: 'ble' },
  { id: 'ami', cat: 'nature', title: 'Meilleur ami', desc: "Gagner la confiance d'un animal.", icon: 'os' },
  { id: 'peche', cat: 'nature', title: 'La pêche miraculeuse', desc: 'Attraper quelque chose à la canne à pêche.', icon: 'canne_a_peche' },
  { id: 'commerce', cat: 'nature', title: 'Bonne affaire', desc: 'Faire un échange avec un villageois.', icon: 'emeraude' },
  { id: 'monture', cat: 'nature', title: 'En selle !', desc: 'Monter une créature sellée.', icon: 'selle' },
  { id: 'bucheron', cat: 'nature', title: 'Bûcheron', desc: 'Abattre 20 arbres.', icon: 'hache_fer', goal: 20 },
  { id: 'bucheron_pro', cat: 'nature', title: 'Déforestation', desc: 'Abattre 200 arbres.', icon: 'hache_diamant', goal: 200, tier: 'defi' },
  { id: 'pecheur', cat: 'nature', title: 'Vieux loup de mer', desc: 'Attraper 25 prises à la canne à pêche.', icon: 'saumon_cru', goal: 25, tier: 'objectif' },
  { id: 'marchand', cat: 'nature', title: 'Marchand prospère', desc: 'Faire 50 échanges avec des villageois.', icon: 'bloc_emeraude', goal: 50, tier: 'objectif' },
  { id: 'docteur', cat: 'nature', title: 'Docteur', desc: 'Guérir un villageois zombie.', icon: 'pomme_doree', tier: 'objectif' },
  { id: 'bapteme', cat: 'nature', title: 'Baptême', desc: 'Donner un nom à une créature.', icon: 'etiquette' },
  { id: 'laisse', cat: 'nature', title: 'Promenade', desc: 'Mettre une créature en laisse.', icon: 'laisse' },
  { id: 'metamorphose', cat: 'nature', title: 'Métamorphose', desc: 'Voir un têtard devenir grenouille.', icon: 'nenuphar' },
  { id: 'nuageon', cat: 'nature', title: 'La tête dans les nuages', desc: 'Harnacher un nuageon.', icon: 'selle' },
  { id: 'melomane', cat: 'nature', title: 'Mélomane', desc: 'Faire jouer un disque sur un tourne-disque.', icon: 'tourne_disque' },
  { id: 'discotheque', cat: 'nature', title: 'Discothèque', desc: 'Faire jouer 10 disques différents.', icon: 'disque_aube', goal: 10, tier: 'objectif' },
  { id: 'golem', cat: 'nature', title: 'Mon ami de cuivre', desc: 'Construire un golem de cuivre.', icon: 'bloc_cuivre', tier: 'objectif', secret: true },
  // Défis
  { id: 'mineur', cat: 'defis', title: 'Mineur de fond', desc: 'Casser 5 000 blocs.', icon: 'pioche_fer', goal: 5000, tier: 'defi' },
  { id: 'batisseur', cat: 'defis', title: 'Bâtisseur', desc: 'Poser 2 000 blocs.', icon: 'briques', goal: 2000, tier: 'defi' },
  { id: 'gourmet', cat: 'defis', title: 'Fin gourmet', desc: 'Manger 10 aliments différents.', icon: 'gateau', goal: 10, tier: 'objectif' },
  { id: 'gastronome', cat: 'defis', title: 'Gastronome', desc: 'Manger 20 aliments différents.', icon: 'tarte_citrouille', goal: 20, tier: 'defi' },
  { id: 'excavateur', cat: 'defis', title: 'Excavateur', desc: 'Casser 25 000 blocs.', icon: 'pioche_diamant', goal: 25000, tier: 'defi' },
  { id: 'architecte', cat: 'defis', title: 'Architecte', desc: 'Poser 10 000 blocs.', icon: 'briques_pierre', goal: 10000, tier: 'defi' },
  { id: 'maitre', cat: 'defis', title: 'Maître de Blokara', desc: 'Obtenir tous les autres succès (les secrets bonus ne comptent pas).', icon: 'bloc_diamant', tier: 'defi' },
  // Secrets bonus : la dimension d'Ιωάννα (un easter egg, pas l'histoire du jeu) et ses collectors. Titres en grec.
  { id: 'ioanna', cat: 'secrets', title: 'Καλώς ήρθες στον κόσμο της Ιωάννας', desc: "Entrer dans la dimension d'Ιωάννα.", icon: 'cle_yours_truly', tier: 'objectif', secret: true, bonus: true },
  { id: 'ioanna_cle', cat: 'secrets', title: 'Το πρώτο κλειδί', desc: 'Poser une clé sur son socle de la Scène.', icon: 'cle_sweetener', secret: true, bonus: true },
  { id: 'trousseau', cat: 'secrets', title: 'Trousseau complet', desc: "Avoir en main les neuf clés d'Ιωάννα.", icon: 'cle_glinda', goal: 9, tier: 'objectif', secret: true, bonus: true },
  { id: 'ioanna_neuf', cat: 'secrets', title: 'Εννέα κλειδιά', desc: 'Remplir les neuf socles de la Scène.', icon: 'cle_positions', tier: 'objectif', secret: true, bonus: true },
  { id: 'diva', cat: 'secrets', title: 'Η αυλαία πέφτει', desc: 'Vaincre la Grande Diva.', icon: 'ruban_diva', tier: 'defi', secret: true, bonus: true },
  { id: 'lecons', cat: 'secrets', title: 'Merci, au suivant', desc: 'Recevoir les trois leçons des anciens amours.', icon: 'cle_thank_u_next', goal: 3, secret: true, bonus: true },
  { id: 'nonna', cat: 'secrets', title: 'Mangia !', desc: 'Se faire nourrir par une Nonna.', icon: 'cookie', secret: true, bonus: true },
  { id: 'clementine', cat: 'secrets', title: 'Ne m\'oublie pas', desc: 'Recevoir un fragment de souvenir de Clémentine.', icon: 'fragment_souvenir', secret: true, bonus: true },
  { id: 'bulle', cat: 'secrets', title: 'Comme une bulle', desc: 'Éclater une bulle de Glinda et flotter.', icon: 'baguette_bulle', secret: true, bonus: true },
  { id: 'effaceur', cat: 'secrets', title: 'Rien n\'est effacé', desc: 'Vaincre un effaceur de lacunes.', icon: 'cle_eternal_sunshine', secret: true, bonus: true },
  { id: 'joan_disque', cat: 'secrets', title: 'Η φωνή της Ιωάννας', desc: 'Faire jouer le disque de Joan.', icon: 'disque_joan', secret: true, bonus: true },
  { id: 'collector', cat: 'secrets', title: 'Πρώτο κειμήλιο', desc: "Trouver un collector dans l'un des écrins cachés d'Ιωάννα.", icon: 'collector_thank_u_next', tier: 'objectif', secret: true, bonus: true },
  { id: 'collection', cat: 'secrets', title: 'Πλήρης συλλογή', desc: "Réunir les neuf collectors d'Ιωάννα.", icon: 'collector_petal', goal: 9, tier: 'defi', secret: true, bonus: true },
];

export const ACH_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
/** Succès demandés pour « Maître de Blokara » (tous, sauf lui-même et les bonus). */
const CORE = ACHIEVEMENTS.filter((a) => !a.bonus && a.id !== 'maitre').map((a) => a.id);
const IOANNA_KEYS = new Set(IOANNA_BIOMES.map((b) => `cle_${b}`));
const COLLECTORS = new Set(IOANNA_BIOMES.map((b) => `collector_${b}`));
/** Succès suivis par la distance parcourue (statistiques de la partie). */
const DISTANCE = new Set(['voyageur', 'globe_trotteur']);

/** Succès obtenus en ayant l'objet dans l'inventaire (récolté, fabriqué, cuit, échangé, pris dans un coffre…). */
const HAVE = {
  bois: (id) => id.startsWith('buche_') && !id.startsWith('buche_ecorcee'),
  pierre: (id) => id === 'pioche_pierre',
  fer: (id) => id === 'lingot_fer',
  diamant: (id) => id === 'diamant',
  carte: (id) => id === 'carte' || id === 'carte_vierge',
  pioche_diamant: (id) => id === 'pioche_diamant',
  equitine: (id) => id === 'eclat_equitine',
  trident: (id) => id === 'trident',
};

const isHostile = (type) => !!SPECIES[type]?.hostile;
const blockKey = (num) => BLOCK_DEFS[num]?.key ?? '';

export class Achievements {
  /**
   * @param {string} worldName  nom du monde (clé de sauvegarde)
   * @param {object} events     bus d'événements du jeu
   * @param {object} [opts]     { player, stats, dimension } ; player.creative coupe le suivi
   */
  constructor(worldName, events, { player = null, stats = null, dimension = 'surface' } = {}) {
    this.key = `blokara.succes.${worldName}`;
    this.player = player;
    this.stats = stats;
    this.done = {};   // id -> date d'obtention (ms)
    this.prog = {};   // id -> progression (succès à objectif)
    this.foods = [];  // aliments différents déjà mangés (Fin gourmet, Gastronome)
    this.sets = { disques: [], lecons: [], cles: [], collectors: [] }; // choses différentes déjà vues
    this.events = events;
    this.fallWatch = 0; // grande chute : vivant une seconde après l'atterrissage ?
    this.onUnlock = () => {};
    this.dirty = false;
    this.scanTimer = 0;
    this.saveTimer = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) ?? '{}');
      Object.assign(this.done, saved.done ?? {});
      Object.assign(this.prog, saved.prog ?? {});
      if (Array.isArray(saved.foods)) this.foods = saved.foods;
      for (const k of Object.keys(this.sets)) if (Array.isArray(saved.sets?.[k])) this.sets[k] = saved.sets[k];
    } catch { /* stockage indisponible */ }

    const on = (name, fn) => events.on(name, (e) => { if (this.active) fn(e ?? {}); });
    on('craft:make', (e) => {
      if (e.id === 'etabli') this.unlock('etabli');
      if (e.id === 'fourneau') this.unlock('fourneau');
      if (/^pioche_/.test(e.id ?? '')) this.unlock('pioche');
      this.add('artisan', e.count ?? 1);
      this.add('manufacture', e.count ?? 1);
      this.checkItem(e.id);
    });
    on('item:pickup', (e) => this.checkItem(e.id));
    on('block:place', (e) => {
      if (e.by !== 'player') return;
      if (blockKey(e.num) === 'torche') this.add('torches');
      this.add('batisseur');
      this.add('architecte');
    });
    on('block:break', (e) => { if (e.by === 'player') { this.add('mineur'); this.add('excavateur'); } });
    on('player:eat', (e) => {
      if (e.id === 'pain') this.unlock('pain');
      if (e.id && !this.foods.includes(e.id)) {
        this.foods.push(e.id);
        this.set('gourmet', this.foods.length);
        this.set('gastronome', this.foods.length);
      }
    });
    on('player:drink', (e) => { if (/^potion_/.test(e.id ?? '') && e.id !== 'potion_eau') this.unlock('potion'); });
    on('player:sleep', () => this.unlock('dodo'));
    on('player:shoot', () => this.unlock('archer'));
    on('player:block', () => this.unlock('bouclier'));
    on('player:enchant', () => this.unlock('enchant'));
    on('player:levelup', (e) => {
      if ((e.level ?? 0) >= 30) this.unlock('erudit');
      if ((e.level ?? 0) >= 50) this.unlock('sage');
    });
    on('player:death', () => this.unlock('mort'));
    on('player:jump', () => this.add('sauts'));
    on('player:land', (e) => { if ((e.fall ?? 0) > 30) this.fallWatch = 1; });
    on('bell:ring', () => this.unlock('cloche'));
    on('map:explore', (e) => { if (e.fresh) this.unlock('tresor'); });
    on('archeo:found', () => this.unlock('archeo'));
    on('vehicle:mount', (e) => { if (e.type === 'bateau') this.unlock('bateau'); if (e.type === 'wagonnet') this.unlock('wagonnet'); });
    on('elytres:open', () => this.unlock('envol'));
    on('trial:won', () => this.unlock('epreuve'));
    on('vault:unlock', () => this.unlock('coffre_fort'));
    on('brew:done', () => this.unlock('alambic'));
    on('beacon:choose', () => this.unlock('balise'));
    on('book:signed', () => this.unlock('ecrivain'));
    on('banner:place', () => this.unlock('banniere'));
    on('mannequin:dress', () => this.unlock('mannequin'));
    on('mob:cured', () => this.unlock('docteur'));
    on('mob:named', () => this.unlock('bapteme'));
    on('leash:attach', () => this.unlock('laisse'));
    on('mob:metamorph', () => this.unlock('metamorphose'));
    on('nuageon:harness', () => this.unlock('nuageon'));
    on('jukebox:play', (e) => {
      if (!e.id) return;
      this.unlock('melomane');
      if (e.id === 'disque_joan') this.unlock('joan_disque');
      this.collect('disques', e.id, 'discotheque');
    });
    // Ιωάννα (src/gameplay/ioanna.js).
    on('ioanna:key', (e) => { this.unlock('ioanna_cle'); if ((e.n ?? 0) >= 9) this.unlock('ioanna_neuf'); });
    on('ioanna:summon', () => this.unlock('ioanna_neuf'));
    on('ioanna:next', (e) => { if (e.lesson !== undefined) this.collect('lecons', e.lesson, 'lecons'); });
    on('ioanna:nonna', () => this.unlock('nonna'));
    on('ioanna:memory', () => this.unlock('clementine'));
    on('ioanna:pop', () => this.unlock('bulle'));
    on('mob:death', (e) => {
      if (!e.mob?.hitByPlayer) return;
      const type = e.type ?? '';
      if (type.startsWith('dragon_')) this.unlock('dragon');
      if (type === 'fletrisseur') this.unlock('fletrisseur');
      if (type === 'grand_contentieux') this.unlock('contentieux');
      if (type === 'rampeur') this.unlock('rampeur');
      if (type === 'zombie') this.add('zombies');
      if (type === 'spectre') this.unlock('spectre');
      if (type === 'grand_veilleur') this.unlock('grand_veilleur');
      if (type === 'guetteur') this.unlock('guetteur');
      if (type === 'grande_diva') this.unlock('diva');
      if (type === 'effaceur_lacuna') this.unlock('effaceur');
      if (isHostile(type) || type.startsWith('dragon_')) { this.unlock('premier_sang'); this.add('chasseur'); this.add('centurion'); }
    });
    on('mob:breed', () => this.unlock('eleveur'));
    on('mob:trust', () => this.unlock('ami'));
    on('fishing:catch', () => { this.unlock('peche'); this.add('pecheur'); });
    on('trade:done', () => { this.unlock('commerce'); this.add('marchand'); });
    on('mount:ride', () => this.unlock('monture'));
    on('tree:fell', () => { this.add('bucheron'); this.add('bucheron_pro'); });
    on('golem:build', () => this.unlock('golem'));
    // Les dimensions se chargent chacune dans leur page : on y est dès la première image jouée.
    this.dimension = dimension;
  }

  /** Suivi actif : en Survie (sans joueur, comme dans les tests, toujours). */
  get active() {
    return !this.player || !this.player.creative;
  }

  get count() {
    return Object.keys(this.done).filter((id) => ACH_BY_ID[id]).length;
  }

  get total() {
    return ACHIEVEMENTS.length;
  }

  /** Succès demandés pour « Maître de Blokara » : obtenus / à obtenir (sans lui ni les bonus). */
  get coreCount() {
    return CORE.filter((id) => this.done[id]).length;
  }

  get coreTotal() {
    return CORE.length;
  }

  has(id) {
    return !!this.done[id];
  }

  /** Progression 0..1 d'un succès (1 s'il est obtenu). */
  ratio(id) {
    if (this.done[id]) return 1;
    const a = ACH_BY_ID[id];
    if (id === 'maitre') return this.coreCount / this.coreTotal;
    if (DISTANCE.has(id)) return Math.min(1, (this.stats?.data?.distance ?? this.prog[id] ?? 0) / a.goal);
    return a?.goal ? Math.min(1, (this.prog[id] ?? 0) / a.goal) : 0;
  }

  /** Valeur courante d'un succès à objectif (pour « 12 / 50 »). */
  value(id) {
    const a = ACH_BY_ID[id];
    if (!a?.goal) return 0;
    if (DISTANCE.has(id)) return Math.min(a.goal, Math.floor(this.stats?.data?.distance ?? this.prog[id] ?? 0));
    return Math.min(a.goal, this.prog[id] ?? 0);
  }

  add(id, n = 1) {
    if (this.done[id]) return;
    this.set(id, (this.prog[id] ?? 0) + n);
  }

  set(id, v) {
    if (this.done[id]) return;
    this.prog[id] = v;
    this.dirty = true;
    if (v >= (ACH_BY_ID[id]?.goal ?? Infinity)) this.unlock(id);
  }

  /** Ajoute `value` à l'ensemble `set` (une seule fois) et en reporte la taille sur le succès `id`. */
  collect(set, value, id) {
    const list = this.sets[set];
    if (list.includes(value)) return false;
    list.push(value);
    this.dirty = true;
    this.set(id, list.length);
    return true;
  }

  checkItem(id) {
    if (!id) return;
    for (const [ach, test] of Object.entries(HAVE)) if (!this.done[ach] && test(id)) this.unlock(ach);
    if (IOANNA_KEYS.has(id)) this.collect('cles', id, 'trousseau');
    if (COLLECTORS.has(id) && this.collect('collectors', id, 'collection')) {
      this.unlock('collector');
      // Première fois que ce collector passe dans les mains du joueur : la vitrine s'illumine (render/ioannaFX.js).
      const p = this.player?.position;
      this.events?.emit?.('collector:found', { id, n: this.sets.collectors.length, total: COLLECTORS.size, x: p?.x ?? 0, y: p?.y ?? 0, z: p?.z ?? 0 });
    }
  }

  /** Débloque un succès (une seule fois) et prévient l'interface. */
  unlock(id) {
    const a = ACH_BY_ID[id];
    if (!a || this.done[id]) return false;
    this.done[id] = Date.now();
    delete this.prog[id];
    this.save();
    this.onUnlock(a);
    if (id !== 'maitre' && this.coreCount >= this.coreTotal) this.unlock('maitre');
    return true;
  }

  /**
   * Chaque image : inventaire, armure, altitude et distance regardés deux fois par seconde
   * (36 + 4 cases, quelques comparaisons : rien qui pèse sur l'image).
   */
  tick(dt) {
    this.saveTimer += dt;
    if (this.dirty && this.saveTimer > 5) this.save();
    if (this.fallWatch > 0) {
      this.fallWatch -= dt;
      if (this.fallWatch <= 0 && this.player && !this.player.dead) this.unlock('chute');
    }
    this.scanTimer += dt;
    if (this.scanTimer < 0.5 || !this.player || !this.active || this.player.dead) return;
    this.scanTimer = 0;
    const p = this.player;
    for (const s of p.inventory?.slots ?? []) if (s) this.checkItem(s.id);
    const armor = p.armor?.slots ?? [];
    if (armor.length === 4 && armor.every(Boolean)) this.unlock('armure');
    if (armor.length === 4 && armor.every((st) => /_equitine$/.test(st?.id ?? ''))) this.unlock('armure_equitine');
    if (this.dimension === 'fournaise' || this.dimension === 'elise' || this.dimension === 'ioanna') this.unlock(this.dimension);
    const y = p.position?.y ?? 64;
    if (this.dimension === 'surface') {
      if (y < 0) this.unlock('profondeurs');
      if (y > 200) this.unlock('sommet');
    }
    for (const id of DISTANCE) if ((this.stats?.data?.distance ?? 0) >= ACH_BY_ID[id].goal) this.unlock(id);
  }

  save() {
    this.dirty = false;
    this.saveTimer = 0;
    try { localStorage.setItem(this.key, JSON.stringify({ done: this.done, prog: this.prog, foods: this.foods, sets: this.sets })); } catch { /* ignoré */ }
  }
}

export function removeAchievements(worldName) {
  try { localStorage.removeItem(`blokara.succes.${worldName}`); } catch { /* ignoré */ }
}
