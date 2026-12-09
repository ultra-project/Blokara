// Potions (chantier « survie ») : on remplit une fiole à l'eau, puis l'alambic transforme jusqu'à
// trois fioles à la fois grâce à un ingrédient posé au-dessus (20 s par infusion), en brûlant de la
// poudre de flambeur (une poudre = 20 infusions). On boit une potion en maintenant le clic droit.
//
//   fiole d'eau + verrue ardente → potion étrange (base de toutes les autres)
//   potion étrange + ingrédient → potion à effet (table BREWING ci-dessous)
import { getItem, ITEMS } from '../items/items.js';

export const BREW_SECONDS = 20;
export const FUEL_BREWS = 20;
export const DRINK_TIME = 1.6;

/** Infusions : potion de départ → ingrédient → potion obtenue. */
export const BREWING = {
  potion_etrange: {
    pasteque_scintillante: 'potion_soin',
    larme_spectre: 'potion_regeneration',
    sucre: 'potion_rapidite',
    poudre_flambeur: 'potion_force',
    creme_magma: 'potion_resistance_feu',
    poisson_globe: 'potion_respiration',
    carotte_doree: 'potion_vision_nocturne',
    patte_lapin: 'potion_saut',
    oeil_araignee: 'potion_poison',
    oeil_araignee_fermente: 'potion_faiblesse',
  },
  // L'œil fermenté se passe de base : versé dans une fiole d'eau, il donne directement la faiblesse.
  fiole_eau: { verrue_ardente: 'potion_etrange', oeil_araignee_fermente: 'potion_faiblesse' },
};

/**
 * Potions à lancer : potion + poudre à canon → potion jetable ; jetable + éclat d'améthyste →
 * potion persistante (items.json : `potion.thrown` et `potion.from`).
 */
export const THROW_INGREDIENTS = { jetable: 'poudre_a_canon', persistante: 'eclat_amethyste' };
for (const it of Object.values(ITEMS)) {
  const p = it.potion;
  if (!p?.thrown || !p.from) continue;
  (BREWING[p.from] ??= {})[THROW_INGREDIENTS[p.thrown]] = it.key;
}

/** Ingrédients que l'alambic accepte. */
export const INGREDIENTS = new Set(Object.values(BREWING).flatMap((m) => Object.keys(m)));

export function isBottle(id) {
  return getItem(id)?.kind === 'potion';
}

/** Résultat d'une infusion (ou null). */
export function brewResult(bottleId, ingredientId) {
  return BREWING[bottleId]?.[ingredientId] ?? null;
}

/** Alambic : { type: 'alambic', slots: [fiole, fiole, fiole, ingrédient, combustible], fuel, brew }. */
export function newBrewingStand() {
  return { type: 'alambic', slots: [null, null, null, null, null], fuel: 0, brew: 0 };
}

/** L'alambic a-t-il quelque chose à infuser ? */
export function canBrew(be) {
  const ing = be.slots[3];
  if (!ing) return false;
  return [0, 1, 2].some((i) => be.slots[i] && brewResult(be.slots[i].id, ing.id));
}

/** Un pas de simulation d'un alambic. Rend true quand une infusion se termine. */
export function tickBrewingStand(be, dt) {
  if (!canBrew(be)) { be.brew = 0; return false; }
  if (be.fuel <= 0) {
    const f = be.slots[4];
    if (!f || f.id !== 'poudre_flambeur') { be.brew = 0; return false; }
    f.count--;
    if (f.count <= 0) be.slots[4] = null;
    be.fuel = FUEL_BREWS;
  }
  be.brew += dt;
  if (be.brew < BREW_SECONDS) return false;
  be.brew = 0;
  be.fuel--;
  const ing = be.slots[3];
  for (let i = 0; i < 3; i++) {
    const b = be.slots[i];
    const out = b && brewResult(b.id, ing.id);
    if (out) be.slots[i] = { id: out, count: 1 };
  }
  ing.count--;
  if (ing.count <= 0) be.slots[3] = null;
  return true;
}

/**
 * Boire : applique l'effet de la potion aux `vitals`. Rend la pile qui reste dans la main
 * (une fiole vide).
 */
export function drinkPotion(vitals, id) {
  const p = getItem(id)?.potion;
  const e = p?.effect;
  if (e) vitals.addEffect(e.type, e.seconds ?? 0, { amount: e.amount });
  // Seau de lait : chasse tous les effets (poison compris) et rend le seau.
  if (p?.clears) vitals.effects = [];
  return { id: p?.returns ?? 'fiole', count: 1 };
}

/** Effets connus : nom affiché et couleur (HUD). */
export const EFFECT_INFO = {
  regeneration: { name: 'Régénération', color: '#e07ab4' },
  rapidite: { name: 'Rapidité', color: '#7cc8f0' },
  force: { name: 'Force', color: '#c8323a' },
  resistance_feu: { name: 'Résistance au feu', color: '#f0a03a' },
  respiration: { name: 'Respiration aquatique', color: '#3a8ad8' },
  vision_nocturne: { name: 'Vision nocturne', color: '#5a6ae0' },
  saut: { name: 'Saut', color: '#5ae07a' },
  poison: { name: 'Poison', color: '#6a9a2a' },
  faiblesse: { name: 'Faiblesse', color: '#4a4e4a' },
  faim: { name: 'Faim', color: '#8a6a3a' },
  lenteur: { name: 'Lenteur', color: '#8aa0b8' },
  fatigue: { name: 'Fatigue minière', color: '#4a5a3a' },
  levitation: { name: 'Lévitation', color: '#cec0f0' },
  repos: { name: 'Bien reposé', color: '#f0d27a' },
  celerite: { name: 'Célérité', color: '#e8c84a' },
  resistance: { name: 'Résistance', color: '#9a6ad0' },
};

/** Niveau d'un effet (0 absent, 1, 2…), aussi pour les objets de test qui n'ont que hasEffect. */
const lvl = (v, type) => v?.effectLevel?.(type) ?? (v?.hasEffect?.(type) ? 1 : 0);

/** Bonus de déplacement (Rapidité : +40 %, Lenteur : -30 %), de saut (≈ 2,3 blocs au lieu de 1,25) et de dégâts (Force : +3). */
export function speedFactor(vitals) {
  const r = lvl(vitals, 'rapidite');
  return (r ? 1.15 + 0.25 * r : 1) * (vitals.hasEffect?.('lenteur') ? 0.7 : 1);
}

export function jumpFactor(vitals) {
  const s = lvl(vitals, 'saut');
  return s ? 1.12 + 0.24 * s : 1;
}

/** Célérité (balise) : on mine 30 % plus vite par niveau. */
export function hasteFactor(vitals) {
  return 1 + 0.3 * lvl(vitals, 'celerite');
}

/** Texte affiché quand on boit une potion : « Rapidité · 3:00 », « Soin : +4 cœurs »… */
export function drinkMessage(id) {
  const p = getItem(id)?.potion;
  const e = p?.effect;
  if (!e) return p?.base ? 'Pas d\'effet : c\'est une base pour l\'alambic' : null;
  if (e.type === 'soin') return `Soin : +${(e.amount ?? 4) / 2} cœurs`;
  const s = e.seconds ?? 0;
  return `${EFFECT_INFO[e.type]?.name ?? e.type} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Bonus de dégâts au corps à corps : Force +3, Faiblesse -4 (les coups ne descendent jamais sous zéro). */
export function strengthBonus(vitals) {
  return 3 * lvl(vitals, 'force') - (vitals.hasEffect?.('faiblesse') ? 4 : 0);
}
