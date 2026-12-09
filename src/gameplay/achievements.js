// Succès de la partie, par monde : la liste des choses à accomplir (premiers pas, exploration,
// combat, artisanat, nature, défis), leur progression et leur déblocage.
// Abonnés au bus d'événements, gardés dans le navigateur (localStorage). Seulement en Survie :
// en Créatif, tout est déjà dans la palette.
import { BLOCK_DEFS } from '../world/blocks.js';
import { SPECIES } from '../entity/species.js';

/** Catégories, dans l'ordre de l'écran des succès. */
export const ACH_CATEGORIES = [
  { id: 'debuts', label: 'Premiers pas' },
  { id: 'exploration', label: 'Exploration' },
  { id: 'combat', label: 'Combat' },
  { id: 'artisanat', label: 'Artisanat' },
  { id: 'nature', label: 'Nature' },
  { id: 'defis', label: 'Défis' },
];

/**
 * Chaque succès : catégorie, titre, description, icône (clé d'objet ou de bloc), rang
 * ('normal', 'objectif' ou 'defi' : couleur et éclat de la notification) et, pour ceux qui
 * se comptent, l'objectif `goal`. Les secrets ne montrent ni titre ni description avant d'être obtenus.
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
  // Exploration
  { id: 'diamant', cat: 'exploration', title: 'Diamants !', desc: 'Obtenir un diamant.', icon: 'diamant', tier: 'objectif' },
  { id: 'profondeurs', cat: 'exploration', title: 'Au cœur de la terre', desc: 'Descendre sous le niveau 0.', icon: 'minerai_diamant_ardoisombre' },
  { id: 'sommet', cat: 'exploration', title: 'Toucher les nuages', desc: 'Monter au-dessus du niveau 200.', icon: 'plume' },
  { id: 'voyageur', cat: 'exploration', title: 'Grand voyageur', desc: 'Parcourir 10 km.', icon: 'boussole', goal: 10000, unit: 'm' },
  { id: 'carte', cat: 'exploration', title: 'Cartographe', desc: 'Obtenir une carte.', icon: 'carte' },
  { id: 'fournaise', cat: 'exploration', title: 'Plongée dans la Fournaise', desc: 'Entrer dans la Fournaise.', icon: 'obsidienne', tier: 'objectif' },
  { id: 'elise', cat: 'exploration', title: 'Bienvenue à Ελίζ', desc: 'Entrer dans la ville d\'Ελίζ.', icon: 'livre_plume', tier: 'objectif' },
  // Combat
  { id: 'premier_sang', cat: 'combat', title: 'Premier sang', desc: 'Vaincre une créature hostile.', icon: 'epee_bois' },
  { id: 'chasseur', cat: 'combat', title: 'Chasseur de monstres', desc: 'Vaincre 50 créatures hostiles.', icon: 'epee_fer', goal: 50, tier: 'objectif' },
  { id: 'rampeur', cat: 'combat', title: 'Désamorcé', desc: 'Vaincre un rampeur.', icon: 'dynamite' },
  { id: 'archer', cat: 'combat', title: "Œil de lynx", desc: "Tirer une flèche à l'arc.", icon: 'arc' },
  { id: 'bouclier', cat: 'combat', title: 'Bien paré', desc: 'Parer un coup avec un bouclier.', icon: 'bouclier' },
  { id: 'armure', cat: 'combat', title: "Armé jusqu'aux dents", desc: "Porter une armure complète.", icon: 'plastron_fer', tier: 'objectif' },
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
  // Nature
  { id: 'eleveur', cat: 'nature', title: 'Éleveur', desc: 'Faire naître un petit.', icon: 'ble' },
  { id: 'ami', cat: 'nature', title: 'Meilleur ami', desc: "Gagner la confiance d'un animal.", icon: 'os' },
  { id: 'peche', cat: 'nature', title: 'La pêche miraculeuse', desc: 'Attraper quelque chose à la canne à pêche.', icon: 'canne_a_peche' },
  { id: 'commerce', cat: 'nature', title: 'Bonne affaire', desc: 'Faire un échange avec un villageois.', icon: 'emeraude' },
  { id: 'monture', cat: 'nature', title: 'En selle !', desc: 'Monter une créature sellée.', icon: 'selle' },
  { id: 'bucheron', cat: 'nature', title: 'Bûcheron', desc: 'Abattre 20 arbres.', icon: 'hache_fer', goal: 20 },
  { id: 'golem', cat: 'nature', title: 'Mon ami de cuivre', desc: 'Construire un golem de cuivre.', icon: 'bloc_cuivre', tier: 'objectif', secret: true },
  // Défis
  { id: 'mineur', cat: 'defis', title: 'Mineur de fond', desc: 'Casser 5 000 blocs.', icon: 'pioche_fer', goal: 5000, tier: 'defi' },
  { id: 'batisseur', cat: 'defis', title: 'Bâtisseur', desc: 'Poser 2 000 blocs.', icon: 'briques', goal: 2000, tier: 'defi' },
  { id: 'gourmet', cat: 'defis', title: 'Fin gourmet', desc: 'Manger 10 aliments différents.', icon: 'gateau', goal: 10, tier: 'objectif' },
  { id: 'maitre', cat: 'defis', title: 'Maître de Blokara', desc: 'Obtenir tous les autres succès.', icon: 'bloc_diamant', tier: 'defi' },
];

export const ACH_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/** Succès obtenus en ayant l'objet dans l'inventaire (récolté, fabriqué, cuit, échangé, pris dans un coffre…). */
const HAVE = {
  bois: (id) => id.startsWith('buche_') && !id.startsWith('buche_ecorcee'),
  pierre: (id) => id === 'pioche_pierre',
  fer: (id) => id === 'lingot_fer',
  diamant: (id) => id === 'diamant',
  carte: (id) => id === 'carte' || id === 'carte_vierge',
  pioche_diamant: (id) => id === 'pioche_diamant',
  equitine: (id) => id === 'eclat_equitine',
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
    this.foods = [];  // aliments différents déjà mangés (Fin gourmet)
    this.onUnlock = () => {};
    this.dirty = false;
    this.scanTimer = 0;
    this.saveTimer = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) ?? '{}');
      Object.assign(this.done, saved.done ?? {});
      Object.assign(this.prog, saved.prog ?? {});
      if (Array.isArray(saved.foods)) this.foods = saved.foods;
    } catch { /* stockage indisponible */ }

    const on = (name, fn) => events.on(name, (e) => { if (this.active) fn(e ?? {}); });
    on('craft:make', (e) => {
      if (e.id === 'etabli') this.unlock('etabli');
      if (e.id === 'fourneau') this.unlock('fourneau');
      if (/^pioche_/.test(e.id ?? '')) this.unlock('pioche');
      this.add('artisan', e.count ?? 1);
      this.checkItem(e.id);
    });
    on('item:pickup', (e) => this.checkItem(e.id));
    on('block:place', (e) => {
      if (e.by !== 'player') return;
      if (blockKey(e.num) === 'torche') this.add('torches');
      this.add('batisseur');
    });
    on('block:break', (e) => { if (e.by === 'player') this.add('mineur'); });
    on('player:eat', (e) => {
      if (e.id === 'pain') this.unlock('pain');
      if (e.id && !this.foods.includes(e.id)) { this.foods.push(e.id); this.set('gourmet', this.foods.length); }
    });
    on('player:drink', (e) => { if (/^potion_/.test(e.id ?? '') && e.id !== 'potion_eau') this.unlock('potion'); });
    on('player:sleep', () => this.unlock('dodo'));
    on('player:shoot', () => this.unlock('archer'));
    on('player:block', () => this.unlock('bouclier'));
    on('player:enchant', () => this.unlock('enchant'));
    on('player:levelup', (e) => { if ((e.level ?? 0) >= 30) this.unlock('erudit'); });
    on('mob:death', (e) => {
      if (!e.mob?.hitByPlayer) return;
      const type = e.type ?? '';
      if (type.startsWith('dragon_')) this.unlock('dragon');
      if (type === 'fletrisseur') this.unlock('fletrisseur');
      if (type === 'grand_contentieux') this.unlock('contentieux');
      if (type === 'rampeur') this.unlock('rampeur');
      if (isHostile(type) || type.startsWith('dragon_')) { this.unlock('premier_sang'); this.add('chasseur'); }
    });
    on('mob:breed', () => this.unlock('eleveur'));
    on('mob:trust', () => this.unlock('ami'));
    on('fishing:catch', () => this.unlock('peche'));
    on('trade:done', () => this.unlock('commerce'));
    on('mount:ride', () => this.unlock('monture'));
    on('tree:fell', () => this.add('bucheron'));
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

  has(id) {
    return !!this.done[id];
  }

  /** Progression 0..1 d'un succès (1 s'il est obtenu). */
  ratio(id) {
    if (this.done[id]) return 1;
    const a = ACH_BY_ID[id];
    if (id === 'maitre') return this.count / (this.total - 1);
    if (id === 'voyageur') return Math.min(1, (this.stats?.data?.distance ?? this.prog.voyageur ?? 0) / a.goal);
    return a?.goal ? Math.min(1, (this.prog[id] ?? 0) / a.goal) : 0;
  }

  /** Valeur courante d'un succès à objectif (pour « 12 / 50 »). */
  value(id) {
    const a = ACH_BY_ID[id];
    if (!a?.goal) return 0;
    if (id === 'voyageur') return Math.min(a.goal, Math.floor(this.stats?.data?.distance ?? this.prog.voyageur ?? 0));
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

  checkItem(id) {
    if (!id) return;
    for (const [ach, test] of Object.entries(HAVE)) if (!this.done[ach] && test(id)) this.unlock(ach);
  }

  /** Débloque un succès (une seule fois) et prévient l'interface. */
  unlock(id) {
    const a = ACH_BY_ID[id];
    if (!a || this.done[id]) return false;
    this.done[id] = Date.now();
    delete this.prog[id];
    this.save();
    this.onUnlock(a);
    if (id !== 'maitre' && this.count >= this.total - 1) this.unlock('maitre');
    return true;
  }

  /**
   * Chaque image : inventaire, armure, altitude et distance regardés deux fois par seconde
   * (36 + 4 cases, quelques comparaisons : rien qui pèse sur l'image).
   */
  tick(dt) {
    this.saveTimer += dt;
    if (this.dirty && this.saveTimer > 5) this.save();
    this.scanTimer += dt;
    if (this.scanTimer < 0.5 || !this.player || !this.active || this.player.dead) return;
    this.scanTimer = 0;
    const p = this.player;
    for (const s of p.inventory?.slots ?? []) if (s) this.checkItem(s.id);
    const armor = p.armor?.slots ?? [];
    if (armor.length === 4 && armor.every(Boolean)) this.unlock('armure');
    if (this.dimension === 'fournaise' || this.dimension === 'elise') this.unlock(this.dimension);
    const y = p.position?.y ?? 64;
    if (this.dimension === 'surface') {
      if (y < 0) this.unlock('profondeurs');
      if (y > 200) this.unlock('sommet');
    }
    if ((this.stats?.data?.distance ?? 0) >= ACH_BY_ID.voyageur.goal) this.unlock('voyageur');
  }

  save() {
    this.dirty = false;
    this.saveTimer = 0;
    try { localStorage.setItem(this.key, JSON.stringify({ done: this.done, prog: this.prog, foods: this.foods })); } catch { /* ignoré */ }
  }
}

export function removeAchievements(worldName) {
  try { localStorage.removeItem(`blokara.succes.${worldName}`); } catch { /* ignoré */ }
}
