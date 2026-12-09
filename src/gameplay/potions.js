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
    membrane_engoulevent: 'potion_plume',
    ecaille_tortue: 'potion_carapace',
    crane_fletri: 'potion_deperissement',
    charge_vent: 'potion_bourrasque',
    toile: 'potion_toile',
    bloc_slime: 'potion_gelee',
    pierre: 'potion_vermine',
  },
  // L'œil fermenté se passe de base : versé dans une fiole d'eau, il donne directement la faiblesse.
  fiole_eau: { verrue_ardente: 'potion_etrange', oeil_araignee_fermente: 'potion_faiblesse', poudre_voltite: 'potion_fade', poudre_lumineuse: 'potion_trouble' },
};

/**
 * Renforcer une potion (lot 10) : la poudre de voltite la prolonge, la poudre lumineuse la rend plus
 * forte (II, ou IV pour la lenteur) ; items.json : `potion.variantOf` et `potion.mod`.
 */
export const MOD_INGREDIENTS = { prolongee: 'poudre_voltite', ii: 'poudre_lumineuse' };
/** L'œil fermenté renverse une potion : soin → blessure, vision nocturne → invisibilité… */
export const CORRUPTIONS = { soin: 'blessure', poison: 'blessure', vision_nocturne: 'invisibilite', rapidite: 'lenteur', saut: 'lenteur' };
export const CORRUPTER = 'oeil_araignee_fermente';

/** Famille et renfort d'une potion : { family: 'force', mod: null | 'prolongee' | 'ii' }. */
export function potionVariant(id) {
  const p = getItem(id)?.potion;
  if (!p?.effect || p.thrown) return null;
  return { family: p.effect.type, mod: p.mod ?? null };
}

{
  const byFamily = {}; // famille → renfort → clé de la potion à boire
  for (const it of Object.values(ITEMS)) {
    const p = it.potion;
    if (!p?.effect || p.thrown || !it.key.startsWith('potion_')) continue;
    (byFamily[p.effect.type] ??= {})[p.mod ?? 'base'] = it.key;
    if (p.variantOf && p.mod) (BREWING[p.variantOf] ??= {})[MOD_INGREDIENTS[p.mod]] = it.key;
  }
  for (const [from, to] of Object.entries(CORRUPTIONS)) {
    for (const [mod, key] of Object.entries(byFamily[from] ?? {})) {
      const out = byFamily[to]?.[mod] ?? byFamily[to]?.base;
      if (out) (BREWING[key] ??= {})[CORRUPTER] = out;
    }
  }
}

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

/** Dernière infusion de chaque alambic (pour l'animation) : { kind, out, color, badge }. */
export const BREWED = new WeakMap();

/**
 * Nature d'une infusion : 'prolongee' (voltite), 'renfort' (poudre lumineuse), 'renverse' (œil fermenté
 * qui change la famille), ou 'infusion'. Avec la potion obtenue, sa couleur et sa marque (II, IV…).
 */
export function brewKind(from, ingredient, out) {
  const o = getItem(out), f = getItem(from);
  const p = o?.potion ?? {};
  let kind = 'infusion';
  if (ingredient === MOD_INGREDIENTS.prolongee && p.mod === 'prolongee') kind = 'prolongee';
  else if (ingredient === MOD_INGREDIENTS.ii && p.mod === 'ii') kind = 'renfort';
  else if (ingredient === CORRUPTER && f?.potion?.effect && p.effect && f.potion.effect.type !== p.effect.type) kind = 'renverse';
  return { kind, out, color: o?.icon?.color ?? '#ffffff', badge: o?.icon?.badge ?? null };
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
  let made = null;
  for (let i = 0; i < 3; i++) {
    const b = be.slots[i];
    const out = b && brewResult(b.id, ing.id);
    if (out) { made ??= brewKind(b.id, ing.id, out); be.slots[i] = { id: out, count: 1 }; }
  }
  BREWED.set(be, made);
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
  if (e) vitals.addEffect(e.type, e.seconds ?? 0, { amount: e.amount, level: e.level ?? 1 });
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
  invisibilite: { name: 'Invisibilité', color: '#c4cad8' },
  plume: { name: 'Plume', color: '#efe6d2' },
  carapace: { name: 'Carapace', color: '#6e7a4a' },
  deperissement: { name: 'Dépérissement', color: '#3e2c2a' },
  bourrasque: { name: 'Bourrasque', color: '#b4cce6' },
  toile: { name: 'Toile', color: '#cfcfc4' },
  gelee: { name: 'Gelée', color: '#5aae46' },
  vermine: { name: 'Vermine', color: '#8c8a78' },
  presage: { name: 'Présage funeste', color: '#2f8a78' },
};

/** Chiffres romains des niveaux d'effet (HUD, messages). */
export const ROMAN = ['', '', ' II', ' III', ' IV', ' V', ' VI'];

/** Niveau d'un effet (0 absent, 1, 2…), aussi pour les objets de test qui n'ont que hasEffect. */
const lvl = (v, type) => v?.effectLevel?.(type) ?? (v?.hasEffect?.(type) ? 1 : 0);

/** Bonus de déplacement (Rapidité : +40 %, Lenteur : -30 %), de saut (≈ 2,3 blocs au lieu de 1,25) et de dégâts (Force : +3). */
export function speedFactor(vitals) {
  const r = lvl(vitals, 'rapidite');
  // Lenteur : -15 % par niveau (IV : -60 %) ; la carapace alourdit comme une lenteur IV (VI renforcée).
  const c = lvl(vitals, 'carapace');
  const l = Math.max(lvl(vitals, 'lenteur'), c ? 2 + 2 * c : 0);
  return (r ? 1.15 + 0.25 * r : 1) * (l ? Math.max(0.1, 1 - 0.15 * l) : 1);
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
  if (e.type === 'blessure') return `Blessure : -${(e.amount ?? 6) / 2} cœurs`;
  const s = e.seconds ?? 0;
  const time = s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return `${EFFECT_INFO[e.type]?.name ?? e.type}${ROMAN[e.level ?? 1] ?? ''} · ${time}`;
}

/** Bonus de dégâts au corps à corps : Force +3, Faiblesse -4 (les coups ne descendent jamais sous zéro). */
export function strengthBonus(vitals) {
  return 3 * lvl(vitals, 'force') - (vitals.hasEffect?.('faiblesse') ? 4 : 0);
}
