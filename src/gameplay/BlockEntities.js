// Blocs à contenu (cahier des charges §1.5 « block entity ») : coffre (27 cases) et fourneau
// (entrée, combustible, sortie ; 10 s par objet, §6.2). Indexés par position "x,y,z".
import { smeltResult, fuelValue, SMELT_SECONDS } from './crafting.js';
import { maxStack, getItem } from '../items/items.js';
import { BLOCK_DEFS, BLOCK_COUNT, withState } from '../world/blocks.js';
import { newBrewingStand, tickBrewingStand, BREWED } from './potions.js';
import { SMELT_XP } from './xp.js';
import { events } from '../events.js';

/** Temps depuis le dernier bouillonnement de chaque alambic (hors sauvegarde). */
const BUBBLE = new WeakMap();

/** Type d'entité de chaque bloc à contenu (par clé ; tous ses états comptent). */
const CONTAINER_KEYS = {
  coffre: 'coffre',
  fourneau: 'fourneau',
  alambic: 'alambic',
  malle_voyage: 'coffre', // malle de voyage : un coffre qui garde son contenu une fois cassé
  coffre_piege: 'coffre',
  // Mécanismes de voltite (src/gameplay/voltite.js) : une grille de cases, comme un coffre.
  entonnoir: 'coffre',
  distributeur: 'coffre',
  lanceur: 'coffre',
  // Blocs fonctionnels (src/gameplay/fonctionnels.js).
  haut_fourneau: 'fourneau', // deux fois plus vite, minerais et métaux seulement
  fumoir: 'fourneau', // deux fois plus vite, nourriture seulement
  tonneau: 'coffre',
  coffre_elise: 'coffre', // contenu partagé entre tous les coffres d'Élise
  feu_de_camp: 'coffre', feu_de_camp_ames: 'coffre', // quatre aliments qui cuisent (sans écran)
  tourne_disque: 'coffre', // le disque inséré (sans écran)
  balise: 'balise', // niveau de la pyramide et pouvoirs choisis (src/gameplay/balise.js)
  // Générateurs et coffres-forts (src/gameplay/epreuves.js), sans écran.
  generateur_creatures: 'generateur', // espèce et délai avant la prochaine apparition
  generateur_epreuves: 'epreuve', // phase de l'épreuve (veille, actif, récompense, repos)
  coffre_fort: 'coffre_fort',
  cristal_elise: 'cristal', // cristal d'Élise (src/gameplay/passage.js) : position, pour le rendu et le soin // ouvert une fois avec une clé des épreuves, butin éjecté objet par objet
  mannequin: 'mannequin', // armure exposée (tête, torse, jambes, pieds), orientation et pose (src/gameplay/mannequin.js)
};
// Mobilier (src/gameplay/mobilier.js) : texte des pancartes, objet du cadre, trois objets de l'étagère,
// tableaux (entité vide, pour que le décor les retrouve). Sans écran de coffre.
for (const d of BLOCK_DEFS) {
  if (['sign', 'hanging_sign', 'frame', 'shelf', 'painting'].includes(d?.model)) CONTAINER_KEYS[d.key] = 'coffre';
  if (d?.model === 'shellbox') CONTAINER_KEYS[d.key] = 'coffre'; // boîtes à clapet : 27 cases, gardées une fois cassées
  if (d?.model === 'banner') CONTAINER_KEYS[d.key] = 'banniere'; // couches de motifs (src/render/bannerCloth.js), sans écran
}
for (const k of ['coffre_cuivre', 'coffre_cuivre_terni', 'coffre_cuivre_vert_de_gris', 'coffre_cuivre_patine']) CONTAINER_KEYS[k] = CONTAINER_KEYS[`${k}_cire`] = 'coffre';
/** Nombre de cases des blocs de type « coffre » (27 par défaut). */
export const CONTAINER_SIZE = { entonnoir: 5, distributeur: 9, lanceur: 9, feu_de_camp: 4, feu_de_camp_ames: 4, tourne_disque: 1, cadre: 1, cadre_luisant: 1 };
for (const d of BLOCK_DEFS) {
  if (d?.model === 'shelf') CONTAINER_SIZE[d.key] = 3;
  else if (d?.model === 'sign' || d?.model === 'hanging_sign' || d?.model === 'painting') CONTAINER_SIZE[d.key] = 0;
}
/** Blocs dont le contenu est partagé (une seule entité pour tous). */
const SHARED = { coffre_elise: 'partage:elise' };

/** Vitesse et objets acceptés des fourneaux spécialisés. */
export const FURNACE_KINDS = {
  haut_fourneau: { speed: 2, accepts: (result) => /^(lingot_|pepite_)/.test(result) || ['diamant', 'emeraude', 'lapis', 'quartz_ardent', 'charbon', 'poudre_voltite', 'eclat_equitine', 'scories_anciennes'].includes(result) },
  fumoir: { speed: 2, accepts: (result) => getItem(result)?.kind === 'food' },
};

/** Numéro d'état → type d'entité ('coffre', 'fourneau', 'alambic'). */
export const CONTAINER_TYPES = {};
for (let n = 0; n < BLOCK_COUNT; n++) {
  const type = CONTAINER_KEYS[BLOCK_DEFS[n].key];
  if (type) CONTAINER_TYPES[n] = type;
}

export class BlockEntities {
  constructor() {
    this.map = new Map();
  }

  key(x, y, z) {
    return `${x},${y},${z}`;
  }

  get(x, y, z) {
    return this.map.get(this.key(x, y, z)) ?? null;
  }

  /** Crée l'entité de bloc si besoin (à la pose ou à la première ouverture). */
  /**
   * `opts.placed` : le joueur vient de poser le bloc (pas de remplissage automatique).
   * Sinon, à la première création, `this.onCreate(be, x, y, z)` peut remplir le contenu
   * (coffres des villages, mines et donjons).
   */
  ensure(x, y, z, blockNum, opts = {}) {
    const type = CONTAINER_TYPES[blockNum];
    if (!type) return null;
    const key = BLOCK_DEFS[blockNum].key;
    const k = SHARED[key] ?? this.key(x, y, z);
    let be = this.map.get(k);
    const size = CONTAINER_SIZE[key] ?? 27;
    if (!be || be.type !== type || (type === 'coffre' && be.slots.length !== size)) {
      be = type === 'coffre' ? { type, slots: new Array(size).fill(null) }
        : type === 'alambic' ? newBrewingStand()
        : type === 'balise' ? { type, slots: [], level: 0, primary: null, secondary: null }
        : type === 'mannequin' ? { type, slots: [null, null, null, null], yaw: 0, pose: 0 }
        : type === 'banniere' ? { type, slots: [], banner: [] }
        : type === 'generateur' ? { type, slots: [], mob: null }
        : type === 'epreuve' ? { type, slots: [], mob: null, phase: 'veille' }
        : type === 'coffre_fort' ? { type, slots: [], opened: false }
        : type === 'cristal' ? { type, slots: [] }
        : { type, slots: [null, null, null], burn: 0, burnMax: 0, cook: 0 };
      this.map.set(k, be);
      if (!opts.placed) this.onCreate?.(be, x, y, z);
    }
    be.block = key; // titre de l'écran (Coffre, Entonnoir…) et réglages (haut fourneau, fumoir)
    return be;
  }

  /** Supprime l'entité et retourne son contenu (à lâcher au sol quand le bloc est cassé). */
  remove(x, y, z, blockNum) {
    // Coffre d'Élise : le contenu partagé reste (il n'est pas dans ce bloc).
    if (blockNum !== undefined && SHARED[BLOCK_DEFS[blockNum]?.key]) return [];
    const k = this.key(x, y, z);
    // Coffre de structure jamais ouvert : on le remplit avant de le casser pour lâcher son butin.
    if (!this.map.has(k) && blockNum !== undefined) this.ensure(x, y, z, blockNum);
    const be = this.map.get(k);
    this.map.delete(k);
    return be ? be.slots.filter(Boolean) : [];
  }

  /** `world` (facultatif) : les fourneaux y passent à l'état allumé (`lit`) pendant la combustion. */
  tick(dt, world = null) {
    for (const [k, be] of this.map) {
      if (be.type === 'fourneau') {
        tickFurnace(be, dt);
        if (world && (be.burn > 0) !== !!be.lit) syncFurnaceLit(world, k, be);
      } else if (be.type === 'alambic') {
        // Infusion : bouillonnement de temps en temps, grande animation quand la potion est prête
        // (render/stationAnimations.js).
        const done = tickBrewingStand(be, dt);
        if (done || be.brew > 0) {
          const [x, y, z] = k.split(',').map(Number);
          if (done) events.emit('brew:done', { x, y, z, ...(BREWED.get(be) ?? {}) });
          else {
            const b = (BUBBLE.get(be) ?? 0) + dt;
            BUBBLE.set(be, b > 0.6 ? 0 : b);
            if (b > 0.6) events.emit('brew:bubble', { x, y, z });
          }
        }
      }
    }
  }

  serialize() {
    return [...this.map.entries()].map(([k, be]) => ({ k, ...be }));
  }

  restore(list) {
    this.map.clear();
    if (!Array.isArray(list)) return;
    for (const { k, ...be } of list) this.map.set(k, be);
  }
}

/** Met le bloc du fourneau à l'état allumé ou éteint selon sa combustion (bouche rougeoyante, lumière). */
export function syncFurnaceLit(world, k, be) {
  const lit = be.burn > 0;
  const [x, y, z] = k.split(',').map(Number);
  const num = world.getBlock(x, y, z);
  const d = BLOCK_DEFS[num];
  if (!d || d.state.lit === undefined) { be.lit = lit; return; }
  if (d.state.lit !== lit && !world.setBlock(x, y, z, withState(num, { lit }))) return; // chunk pas chargé : on réessaiera
  be.lit = lit;
}

/** Un pas de simulation d'un fourneau. Exporté pour les tests. */
export function tickFurnace(f, dt) {
  const [input, fuel, output] = f.slots;
  const kind = FURNACE_KINDS[f.block];
  let result = input ? smeltResult(input.id) : null;
  if (result && kind && !kind.accepts(result)) result = null;
  dt *= kind?.speed ?? 1;
  const canOutput = !!result && (!output || (output.id === result && output.count < maxStack(result)));

  if (f.burn <= 0 && canOutput && fuel && fuelValue(fuel.id) > 0) {
    f.burnMax = f.burn = fuelValue(fuel.id) * SMELT_SECONDS;
    fuel.count--;
    if (fuel.count <= 0) f.slots[1] = null;
  }
  if (f.burn > 0) {
    f.burn = Math.max(0, f.burn - dt);
    if (canOutput) {
      f.cook += dt;
      if (f.cook >= SMELT_SECONDS) {
        f.cook -= SMELT_SECONDS;
        input.count--;
        if (input.count <= 0) f.slots[0] = null;
        if (output) output.count++;
        else f.slots[2] = { id: result, count: 1 };
        // Expérience en réserve, rendue quand le joueur retire la sortie (voir takeFurnaceXp).
        f.xp = (f.xp ?? 0) + (SMELT_XP[result] ?? 0);
      }
      return;
    }
  }
  // Sans feu ou sans recette valide, la cuisson en cours redescend.
  f.cook = Math.max(0, f.cook - dt * 2);
}

/** Expérience accumulée par un fourneau (points entiers, la fraction est tirée au sort), remise à zéro. */
export function takeFurnaceXp(f, rand = Math.random) {
  const total = f?.xp ?? 0;
  if (!total) return 0;
  f.xp = 0;
  const whole = Math.floor(total);
  return whole + (rand() < total - whole ? 1 : 0);
}
