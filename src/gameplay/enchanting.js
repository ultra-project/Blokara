// Enchantements (chantier « survie ») : la table d'enchantement propose trois enchantements pour
// l'objet posé, payés en niveaux d'expérience et en lapis. Les bibliothèques autour de la table
// (jusqu'à 15, à deux blocs) rendent les offres plus fortes. Un livre enchanté (pêche, table)
// s'applique ensuite à un objet sur la même table.
//
// Un objet enchanté porte `ench` dans sa pile : { id: 'pioche_fer', count: 1, damage: 3, ench: { efficacite: 2 } }.
// Logique pure (testable sous Node) ; l'écran est dans src/ui/InventoryScreen.js.
import { getItem } from '../items/items.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { mulberry32 } from '../world/noise.js';

const TOOLS = ['pioche', 'marteau', 'pelle', 'hache', 'houe', 'cisailles'];

/**
 * Enchantements : niveau max, objets concernés (`kinds` : types d'outil, emplacements d'armure,
 * ou genres d'objet), poids (fréquence) et noms affichés.
 */
export const ENCHANTMENTS = {
  efficacite: { max: 5, weight: 10, tools: TOOLS, name: 'Efficacité', en: 'Efficiency' },
  tranchant: { max: 5, weight: 10, tools: ['epee', 'hache'], name: 'Tranchant', en: 'Sharpness' },
  solidite: { max: 3, weight: 5, tools: [...TOOLS, 'epee', 'canne', 'arrosoir', 'trident', 'masse'], armor: ['head', 'chest', 'legs', 'feet'], name: 'Solidité', en: 'Unbreaking' },
  fortune: { max: 3, weight: 2, tools: ['pioche', 'marteau', 'pelle', 'hache', 'houe'], name: 'Fortune', en: 'Fortune' },
  // Le bloc cassé tombe tel quel (minerai, bloc d'herbe, verre, corail…) : voir harvestDrops (crafting.js).
  toucher_soie: { max: 1, weight: 1, tools: ['pioche', 'marteau', 'pelle', 'hache', 'houe'], name: 'Toucher de soie', en: 'Silk Touch' },
  protection: { max: 4, weight: 10, armor: ['head', 'chest', 'legs', 'feet'], name: 'Protection', en: 'Protection' },
  chute_amortie: { max: 4, weight: 5, armor: ['feet'], name: 'Chute amortie', en: 'Feather Falling' },
  apnee: { max: 3, weight: 2, armor: ['head'], name: 'Apnée', en: 'Respiration' },
  appat: { max: 3, weight: 2, tools: ['canne'], name: 'Appât', en: 'Lure' },
  chance_mer: { max: 3, weight: 2, tools: ['canne'], name: 'Chance de la mer', en: 'Luck of the Sea' },
  // Trident (src/gameplay/trident.js) : retour à la main, dégâts aux créatures marines, propulsion dans l'eau.
  loyaute: { max: 3, weight: 5, tools: ['trident'], name: 'Loyauté', en: 'Loyalty' },
  empalement: { max: 5, weight: 2, tools: ['trident'], name: 'Empalement', en: 'Impaling' },
  impulsion: { max: 3, weight: 2, tools: ['trident'], name: 'Impulsion', en: 'Riptide' },
  canalisation: { max: 1, weight: 1, tools: ['trident'], name: 'Canalisation', en: 'Channeling' },
  // Masse (src/gameplay/masse.js) : coup écrasant plus lourd, rebond dans les airs.
  densite: { max: 5, weight: 5, tools: ['masse'], name: 'Densité', en: 'Density' },
  souffle: { max: 3, weight: 2, tools: ['masse'], name: 'Souffle', en: 'Wind Burst' },
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

/** « Efficacité III ». */
export function enchantLabel(id, level, lang = 'fr') {
  const e = ENCHANTMENTS[id];
  if (!e) return id;
  const name = lang === 'en' ? e.en : e.name;
  return e.max > 1 ? `${name} ${ROMAN[level] ?? level}` : name;
}

/** Enchantements possibles pour l'objet `key` (un livre accepte tout). */
export function applicableEnchants(key) {
  const it = getItem(key);
  if (!it) return [];
  if (key === 'livre') return Object.keys(ENCHANTMENTS);
  const tool = it.tool?.type;
  const slot = it.armor?.slot;
  return Object.entries(ENCHANTMENTS)
    .filter(([, e]) => (tool && e.tools?.includes(tool)) || (slot && e.armor?.includes(slot)))
    .map(([id]) => id);
}

export function isEnchantable(stack) {
  return !!stack && stack.count === 1 && !stack.ench && applicableEnchants(stack.id).length > 0;
}

/** Niveau d'un enchantement sur une pile (0 si absent). */
export function enchantLevel(stack, id) {
  return stack?.ench?.[id] ?? 0;
}

/** Nombre de bibliothèques qui entourent la table (anneau à deux blocs, sur deux étages, air entre les deux). */
export function countBookshelves(world, x, y, z) {
  let n = 0;
  for (let dy = 0; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== 2) continue;
        if (world.getBlock(x + dx, y + dy, z + dz) !== BLOCK.BIBLIOTHEQUE) continue;
        // La case entre la table et l'étagère doit être libre.
        if (BLOCK_DEFS[world.getBlock(x + Math.trunc(dx / 2), y + dy, z + Math.trunc(dz / 2))]?.solid) continue;
        n++;
      }
    }
  }
  return Math.min(15, n);
}

/** Coûts en niveaux des trois offres (1 à 30), selon le nombre de bibliothèques. */
export function offerCosts(bookshelves, rand) {
  const base = 1 + Math.floor(rand() * 8) + Math.floor(bookshelves / 2) + Math.floor(rand() * (bookshelves + 1));
  return [
    Math.max(1, Math.floor(base / 3)),
    Math.max(2, Math.floor((base * 2) / 3) + 1),
    Math.max(3, base, bookshelves * 2),
  ].map((c) => Math.min(30, c));
}

/** Tire les enchantements d'une offre de coût `cost` pour l'objet `key`. */
export function rollEnchants(key, cost, rand) {
  const ids = applicableEnchants(key);
  if (!ids.length) return {};
  const it = getItem(key);
  const material = { or: 1.6, bois: 1.2, cuir: 1.2, diamant: 1.05 }[it?.tool?.tier ?? it?.key?.split('_').pop()] ?? 1;
  const power = cost * material;
  const pick = (pool) => {
    const total = pool.reduce((n, id) => n + ENCHANTMENTS[id].weight, 0);
    let r = rand() * total;
    return pool.find((id) => (r -= ENCHANTMENTS[id].weight) < 0) ?? pool[0];
  };
  const levelFor = (id, p) => Math.max(1, Math.min(ENCHANTMENTS[id].max, Math.round((p / 30) * ENCHANTMENTS[id].max + rand() * 0.8)));
  const out = {};
  const first = pick(ids);
  out[first] = levelFor(first, power);
  // Les offres chères peuvent ajouter un ou deux enchantements compatibles.
  let chance = (power + 1) / 50;
  let pool = ids.filter((id) => !out[id] && compatible(out, id));
  while (pool.length && rand() < chance) {
    const id = pick(pool);
    out[id] = levelFor(id, power * 0.7);
    chance /= 2;
    pool = pool.filter((p) => !out[p] && compatible(out, p));
  }
  return out;
}

/** Paires qui ne se cumulent pas sur le même objet. */
const EXCLUSIVE = [['protection', 'chute_amortie'], ['fortune', 'toucher_soie'], ['loyaute', 'impulsion'], ['canalisation', 'impulsion']];

function compatible(current, id) {
  return !EXCLUSIVE.some(([a, b]) => (id === a && current[b]) || (id === b && current[a]));
}

/**
 * Les trois offres de la table pour l'objet `stack` : [{ cost, lapis, ench, hint }].
 * `seed` change après chaque enchantement : rouvrir la table ne retire pas les offres.
 */
export function enchantOffers(stack, bookshelves, seed) {
  if (!isEnchantable(stack)) return [];
  const rand = mulberry32((seed ^ Math.imul(hashKey(stack.id), 0x9e3779b1)) >>> 0);
  const costs = offerCosts(bookshelves, rand);
  return costs.map((cost, i) => {
    const ench = rollEnchants(stack.id, cost, rand);
    const [hintId] = Object.keys(ench);
    return { cost, lapis: i + 1, ench, hint: { id: hintId, level: ench[hintId] } };
  });
}

function hashKey(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Applique une offre : rend la nouvelle pile (un livre devient un livre enchanté) ou null.
 * `player` : { xp, creative } ; `lapis` : pile de lapis (modifiée).
 */
export function applyOffer(stack, offer, player, lapisStack) {
  if (!offer || !isEnchantable(stack)) return null;
  const creative = !!player.creative;
  if (!creative) {
    if (player.xp.level < offer.cost) return null;
    if (!lapisStack || lapisStack.id !== 'lapis' || lapisStack.count < offer.lapis) return null;
    player.xp.spend(offer.lapis); // comme le jeu de référence : on paie 1, 2 ou 3 niveaux
    lapisStack.count -= offer.lapis;
  }
  const id = stack.id === 'livre' ? 'livre_enchante' : stack.id;
  return { ...stack, id, ench: { ...offer.ench } };
}

/** Coût en niveaux pour appliquer un livre enchanté sur un objet. */
export function bookCost(book) {
  return Math.max(1, Object.entries(book?.ench ?? {}).reduce((n, [, lvl]) => n + lvl * 2, 0));
}

/** Fusionne un livre enchanté dans un objet : rend la pile enchantée, ou null si rien ne s'applique. */
export function applyBook(stack, book) {
  if (!stack || !book || book.id !== 'livre_enchante' || !book.ench || stack.count !== 1) return null;
  const ok = new Set(applicableEnchants(stack.id));
  const ench = { ...(stack.ench ?? {}) };
  let changed = false;
  for (const [id, lvl] of Object.entries(book.ench)) {
    if (!ok.has(id) || (!ench[id] && !compatible(ench, id))) continue;
    const cur = ench[id] ?? 0;
    const next = cur === lvl ? Math.min(ENCHANTMENTS[id].max, lvl + 1) : Math.max(cur, lvl);
    if (next !== cur) { ench[id] = next; changed = true; }
  }
  return changed ? { ...stack, ench } : null;
}

/** Livre enchanté au hasard (trésor de pêche). */
export function randomBook(rand = Math.random, power = 20) {
  const ids = Object.keys(ENCHANTMENTS);
  const id = ids[Math.floor(rand() * ids.length)];
  const max = ENCHANTMENTS[id].max;
  const level = Math.max(1, Math.min(max, Math.round((power / 30) * max + rand() * 0.8)));
  return { id: 'livre_enchante', count: 1, ench: { [id]: level } };
}

// --- Effets en jeu --------------------------------------------------------------------------------

/** Multiplicateur de vitesse de minage (Efficacité, avec le bon outil). */
export function miningMultiplier(stack, rightTool) {
  const lvl = enchantLevel(stack, 'efficacite');
  return lvl > 0 && rightTool ? 1 + (lvl * lvl + 1) / 2 : 1;
}

/** Dégâts en plus (Tranchant). */
export function bonusDamage(stack) {
  const lvl = enchantLevel(stack, 'tranchant');
  return lvl > 0 ? 0.5 * lvl + 0.5 : 0;
}

/** Solidité : l'usure n'est appliquée qu'une fois sur (niveau + 1). */
export function ignoresWear(stack, rand = Math.random) {
  const lvl = enchantLevel(stack, 'solidite');
  return lvl > 0 && rand() >= 1 / (lvl + 1);
}

/** Réduction des dégâts par les armures (Protection, Chute amortie pour les chutes), plafonnée à 80 %. */
export function armorEnchantReduction(armorStacks, source) {
  let points = 0;
  for (const s of armorStacks) {
    if (!s) continue;
    points += enchantLevel(s, 'protection');
    if (source === 'chute') points += 3 * enchantLevel(s, 'chute_amortie');
  }
  return Math.min(0.8, points * 0.04);
}

/** Objets en plus avec Fortune : chaque objet non-bloc (charbon, diamant, graines…) peut être multiplié. */
export function fortuneDrops(drops, blockKey, stack, rand = Math.random) {
  const lvl = enchantLevel(stack, 'fortune');
  if (!lvl) return drops;
  return drops.map((d) => {
    if (d.id === blockKey) return d; // le bloc lui-même (pierre, terre…) n'est pas multiplié
    const bonus = Math.max(0, Math.floor(rand() * (lvl + 2)) - 1);
    return bonus ? { ...d, count: d.count * (1 + bonus) } : d;
  });
}

/** Description courte des enchantements d'une pile : « Efficacité III, Solidité II ». */
export function describeEnchants(stack, lang = 'fr') {
  return Object.entries(stack?.ench ?? {}).map(([id, lvl]) => enchantLabel(id, lvl, lang)).join(', ');
}
