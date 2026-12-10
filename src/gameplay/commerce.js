// Commerce avec les villageois et le marchand ambulant (monnaie : l'émeraude).
//  - Clic droit sur un villageois adulte (ou sur le marchand) : l'écran d'échange s'ouvre. Chaque métier a
//    ses offres, en cinq niveaux (novice, apprenti, compagnon, expert, maître) : deux offres de plus à chaque
//    niveau, tirées une fois pour toutes pour ce villageois. Chaque échange lui rapporte de l'expérience.
//  - Une offre s'épuise après quelques échanges ; le villageois se réapprovisionne toutes les cinq minutes.
//  - Le marchand ambulant (et ses deux lamas tenus en longe) passe de temps en temps près du joueur ; il vend
//    des curiosités d'autres biomes, ne gagne pas de niveau et repart (il boit une potion et s'évapore) au bout
//    de quarante minutes.
import { MOB_INTERACTIONS, ENTITY_TICKERS } from '../entity/hooks.js';
import { events } from '../events.js';

export const LEVEL_XP = [0, 10, 70, 150, 250];   // expérience pour atteindre chaque niveau
export const LEVEL_KEYS = ['novice', 'apprenti', 'compagnon', 'expert', 'maitre'];
const TRADE_XP = [2, 5, 10, 15, 30];               // expérience gagnée par échange, selon le niveau de l'offre
export const RESTOCK_TICKS = 6000;                  // 5 minutes
export const TRADER_INTERVAL = 24000;               // le marchand tente de venir toutes les 20 minutes
export const TRADER_LIFE = 48000;                   // et repart au bout de 40 minutes

const E = 'emeraude';
/** Le villageois achète `n` objets contre `em` émeraudes. */
const buy = (id, n, em = 1, uses = 16) => ({ give: [{ id, count: n }], get: { id: E, count: em }, uses });
/** Le villageois vend `n` objets contre `price` émeraudes (et un objet de plus si `extra`). */
const sell = (id, n, price, uses = 12, extra = null) => ({ give: [{ id: E, count: price }, ...(extra ? [extra] : [])], get: { id, count: n }, uses });

export const JOB_TRADES = {
  fermier: [
    [buy('ble', 20), buy('pomme_de_terre', 26), buy('carotte', 22), buy('betterave', 15)],
    [sell('pain', 6, 1), buy('citrouille', 6), sell('tarte_citrouille', 4, 1), sell('pomme', 4, 1)],
    [buy('pasteque', 4), sell('gateau', 1, 1), sell('tarte_baies', 3, 1)],
    [sell('ragout_lapin', 1, 3), sell('pasteque_scintillante', 3, 4)],
    [sell('carotte_doree', 3, 3), sell('pasteque_scintillante', 3, 4)],
  ],
  pecheur: [
    [buy('ficelle', 20), buy('charbon', 10), sell('morue_cuite', 6, 1, 16, { id: 'morue_crue', count: 6 })],
    [buy('morue_crue', 15), sell('saumon_cuit', 6, 1, 16, { id: 'saumon_cru', count: 6 }), sell('feu_de_camp', 1, 2)],
    [buy('saumon_cru', 13), sell('canne_a_peche', 1, 3, 3)],
    [buy('poisson_tropical', 6), buy('poisson_globe', 4)],
    [buy('poisson_globe', 4), sell('canne_a_peche', 1, 6, 3)],
  ],
  berger: [
    [buy('laine_blanche', 18), buy('laine_marron', 18), buy('laine_noire', 18), sell('cisailles', 1, 2)],
    [buy('colorant_blanc', 12), buy('colorant_gris', 12), sell('laine_blanche', 1, 1, 16), sell('tapis_blanc', 4, 1, 16)],
    [buy('colorant_jaune', 12), buy('colorant_rouge', 12), sell('lit_blanc', 1, 3)],
    [buy('colorant_bleu', 12), sell('lit_rose', 1, 3)],
    [sell('tableau', 3, 2)],
  ],
  flechier: [
    [buy('baton', 32), sell('arc', 1, 2, 12), sell('fleche', 16, 1, 12, { id: 'gravier', count: 10 })],
    [buy('silex', 26), sell('arc', 1, 2)],
    [buy('ficelle', 14), sell('arbalete', 1, 3)],
    [buy('plume', 24), sell('fleche', 16, 2)],
    [sell('fleche_poison', 5, 2, 12, { id: 'fleche', count: 5 }), sell('fleche_soin', 5, 2, 12, { id: 'fleche', count: 5 })],
  ],
  boucher: [
    [buy('poulet_cru', 14), buy('porc_cru', 7), buy('lapin_cru', 4), sell('ragout_lapin', 1, 1)],
    [buy('charbon', 15), sell('poulet_cuit', 8, 1, 16), sell('lapin_cuit', 5, 1, 16)],
    [buy('mouton_cru', 7), buy('boeuf_cru', 10)],
    [buy('baies_sauvages', 10)],
    [buy('botte_foin', 10)],
  ],
  tanneur: [
    [buy('cuir', 6), sell('jambieres_cuir', 1, 3), sell('plastron_cuir', 1, 7)],
    [buy('silex', 26), sell('casque_cuir', 1, 5), sell('bottes_cuir', 1, 4)],
    [buy('peau_lapin', 9), sell('plastron_cuir', 1, 7)],
    [buy('ecaille_tortue', 4), sell('selle', 1, 6)],
    [sell('selle', 1, 6), sell('casque_cuir', 1, 5)],
  ],
  cartographe: [
    [buy('papier', 24), sell('carte_vierge', 1, 7)],
    [buy('verre', 11), sell('boussole', 1, 5), sell('carte_carrieres', 1, 13)],
    [buy('boussole', 1), sell('longue_vue', 1, 6), sell('carte_pyramides', 1, 14)],
    [sell('tableau', 1, 7), sell('banniere_blanche', 1, 3), sell('carte_sanctuaires', 1, 16)],
    [sell('lanterne', 1, 6), sell('motif_rose_vents', 1, 8), sell('carte_epreuves', 1, 12)],
  ],
  erudit: [
    [buy('papier', 24), sell('bibliotheque', 1, 9)],
    [buy('livre', 4), sell('lanterne', 1, 1)],
    [buy('poche_encre', 5), sell('verre', 4, 1)],
    [buy('livre_plume', 2), sell('boussole', 1, 5), sell('montre', 1, 5)],
    [sell('etiquette', 1, 20)],
  ],
  pretre: [
    [buy('chair_putrefiee', 32), sell('poudre_voltite', 2, 1)],
    [buy('lingot_or', 3), sell('lapis', 1, 1)],
    [buy('patte_lapin', 2), sell('pierre_lumineuse', 1, 4)],
    [buy('fiole', 9), sell('perle_lumineuse_nacree', 1, 5)],
    [sell('perle_lumineuse_verdoyante', 1, 5), sell('perle_lumineuse_ocree', 1, 5)],
  ],
  macon: [
    [buy('argile', 10), sell('briques', 10, 1)],
    [buy('pierre', 20), sell('pierre_taillee', 4, 1, 16)],
    [buy('granite', 16), buy('andesite', 16), buy('diorite', 16), sell('terre_cuite', 1, 1, 12)],
    [buy('quartz_lisse', 12), sell('terre_cuite_blanche', 1, 1, 12)],
    [sell('bloc_quartz', 1, 1, 12), sell('quartz_sculpte', 1, 1, 12)],
  ],
  armurier: [
    [buy('charbon', 15), sell('jambieres_fer', 1, 7), sell('bottes_fer', 1, 4), sell('casque_fer', 1, 5), sell('plastron_fer', 1, 9)],
    [buy('lingot_fer', 4), sell('cloche', 1, 36), sell('bottes_mailles', 1, 1), sell('jambieres_mailles', 1, 3)],
    [buy('seau_lave', 1), sell('casque_mailles', 1, 1), sell('plastron_mailles', 1, 4)],
    [buy('diamant', 1), sell('jambieres_diamant', 1, 19)],
    [sell('casque_diamant', 1, 13), sell('plastron_diamant', 1, 21)],
  ],
  forgeron: [
    [buy('charbon', 15), sell('hache_fer', 1, 3), sell('epee_fer', 1, 2)],
    [buy('lingot_fer', 4), sell('cloche', 1, 36)],
    [buy('silex', 24)],
    [buy('diamant', 1), sell('hache_diamant', 1, 12)],
    [sell('epee_diamant', 1, 8)],
  ],
  outilleur: [
    [buy('charbon', 15), sell('pelle_pierre', 1, 1), sell('hache_pierre', 1, 1), sell('pioche_pierre', 1, 1)],
    [buy('lingot_fer', 4), sell('cloche', 1, 36)],
    [buy('silex', 30), sell('pelle_fer', 1, 2), sell('pioche_fer', 1, 3)],
    [buy('diamant', 1), sell('pelle_diamant', 1, 5)],
    [sell('pioche_diamant', 1, 13), sell('hache_diamant', 1, 12)],
  ],
};

/** Ce que vend le marchand ambulant : des curiosités d'ailleurs ([objet, nombre, prix]). */
export const TRADER_GOODS = [
  ['pousse_chene', 1, 5], ['pousse_epicea', 1, 5], ['pousse_bouleau', 1, 5], ['pousse_acajou', 1, 5], ['pousse_acacia', 1, 5],
  ['pousse_chene_noir', 1, 5], ['pousse_cerisier', 1, 5], ['pousse_paletuvier', 1, 5], ['fougere', 1, 1], ['cactus', 1, 3],
  ['canne_a_sucre', 1, 1], ['nenuphar', 2, 1], ['champignon_rouge', 1, 1], ['champignon_brun', 1, 1], ['citrouille', 1, 1],
  ['graines_pasteque', 1, 1], ['corail_cerveau', 1, 3], ['corail_feu', 1, 3], ['corail_corne', 1, 3], ['corail_tubulaire', 1, 3],
  ['corail_bulles', 1, 3], ['sable', 8, 1], ['sable_rouge', 4, 1], ['pointe_concretion', 1, 1], ['bloc_mousse', 2, 1],
  ['boule_neige', 1, 1], ['colorant_rouge', 3, 1], ['colorant_jaune', 3, 1], ['colorant_vert', 3, 1], ['colorant_bleu_clair', 3, 1],
  ['colorant_magenta', 3, 1], ['colorant_cyan', 3, 1], ['colorant_violet', 3, 1], ['colorant_rose', 3, 1],
];
/** Raretés du marchand : une seule par passage. */
export const TRADER_RARE = [['boule_slime', 1, 4], ['pierre_lumineuse', 1, 4], ['poche_encre_luisante', 1, 3], ['perle_lumineuse_nacree', 1, 5], ['ecaille_tatou', 1, 4]];

/** Générateur pseudo-aléatoire reproductible. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickN(list, n, rng) {
  const pool = [...list], out = [];
  while (pool.length && out.length < n) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return out;
}

/** Niveau (1 à 5) pour une expérience donnée. */
export function levelOf(xp) {
  let lvl = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) lvl = i + 1;
  return lvl;
}

/** Peut-on commercer avec cette créature ? */
export const canTrade = (mob) => !!mob && mob.alive && !mob.baby && (mob.type === 'villageois' || !!mob.base?.trader);

/** État de commerce de la créature (créé au premier échange) : { seed, xp, uses }. */
export function tradeState(mob, rng = Math.random) {
  mob.trade ??= { seed: Math.floor(rng() * 2 ** 31), xp: 0, uses: {} };
  return mob.trade;
}

/** Offres disponibles : [{ give, get, uses, max, level, key }]. */
export function offersFor(mob) {
  const st = tradeState(mob);
  const out = [];
  if (mob.base?.trader) {
    const rng = seeded(st.seed);
    const goods = [...pickN(TRADER_GOODS, 5, rng), ...pickN(TRADER_RARE, 1, rng)];
    goods.forEach(([id, n, price], i) => out.push({ ...sell(id, n, price, i === 5 ? 4 : 8), level: 1, key: `m${i}` }));
  } else {
    const pools = JOB_TRADES[mob.variant] ?? JOB_TRADES.fermier;
    const lvl = levelOf(st.xp);
    for (let L = 1; L <= lvl; L++) {
      const rng = seeded(st.seed + L * 7919);
      pickN(pools[L - 1] ?? [], 2, rng).forEach((o, i) => out.push({ ...o, level: L, key: `${L}.${i}` }));
    }
  }
  for (const o of out) { o.max = o.uses; o.used = st.uses[o.key] ?? 0; }
  return out;
}

/** Le joueur a-t-il de quoi payer ? */
export function canAfford(inv, offer) {
  const need = {};
  for (const g of offer.give) need[g.id] = (need[g.id] ?? 0) + g.count;
  return Object.entries(need).every(([id, n]) => inv.count(id) >= n);
}

function removeItems(inv, id, n) {
  for (let i = 0; i < inv.slots.length && n > 0; i++) {
    const s = inv.slots[i];
    if (s && s.id === id) n -= inv.removeFrom(i, Math.min(n, s.count));
  }
}

/**
 * Effectue l'échange `key` : paie, reçoit (ce qui ne tient pas dans l'inventaire tombe à terre), fait gagner de
 * l'expérience au villageois. Retourne { ok, levelUp } ou { ok: false, reason }.
 */
export function doTrade(manager, mob, player, key) {
  if (!canTrade(mob)) return { ok: false, reason: 'gone' };
  const offer = offersFor(mob).find((o) => o.key === key);
  if (!offer) return { ok: false, reason: 'offer' };
  if (offer.used >= offer.max) return { ok: false, reason: 'sold_out' };
  const inv = player.inventory;
  if (!canAfford(inv, offer)) return { ok: false, reason: 'cost' };
  for (const g of offer.give) removeItems(inv, g.id, g.count);
  const left = inv.add(offer.get.id, offer.get.count);
  const p = mob.position;
  if (left > 0) manager.spawnItem?.(player.position.x, player.position.y + 0.5, player.position.z, { id: offer.get.id, count: left });
  const st = tradeState(mob);
  st.uses[offer.key] = offer.used + 1;
  const before = levelOf(st.xp);
  if (!mob.base?.trader) st.xp += TRADE_XP[offer.level - 1] ?? 2;
  const after = levelOf(st.xp);
  mob.lookAtPlayer?.();
  const pp = player.position;
  events.emit('trade:done', { mob, x: p.x, y: p.y + mob.spec.height * 0.6, z: p.z, px: pp.x, py: pp.y + 1.2, pz: pp.z, item: offer.get.id });
  if (after > before) events.emit('trade:levelup', { mob, level: after, x: p.x, y: p.y, z: p.z, h: mob.spec.height });
  return { ok: true, levelUp: after > before, level: after };
}

/** Résumé pour l'écran d'échange. */
export function tradeView(mob, player) {
  const st = tradeState(mob);
  const level = mob.base?.trader ? 0 : levelOf(st.xp);
  const lo = LEVEL_XP[level - 1] ?? 0, hi = LEVEL_XP[level] ?? lo;
  return {
    mob, job: mob.base?.trader ? 'marchand' : mob.variant ?? 'fermier', level,
    progress: level >= 5 || !level ? 1 : (st.xp - lo) / (hi - lo),
    offers: offersFor(mob).map((o) => ({ ...o, affordable: canAfford(player.inventory, o), soldOut: o.used >= o.max })),
  };
}

// --- Clic droit : ouvrir l'écran d'échange ---------------------------------------------------------------

MOB_INTERACTIONS.push(({ manager, mob, player, held }) => {
  if (!canTrade(mob) || mob.hostile) return false;
  if (held === 'etiquette' || held === 'laisse') return false;
  if (held && held.startsWith('oeuf_apparition')) return false;
  tradeState(mob, manager.rng);
  mob.stopNav?.();
  mob.lookAtPlayer?.();
  mob.tradingWith = player;
  events.emit('trade:open', {
    mob, player,
    view: () => tradeView(mob, player),
    trade: (key) => doTrade(manager, mob, player, key),
    close: () => { mob.tradingWith = null; },
  });
  return true;
});

// --- Chaque tick : réapprovisionnement ; venue et départ du marchand ambulant ---------------------------

/** Lieu d'apparition du marchand : un sol libre à 12–24 blocs du joueur, ou null. */
function traderSpot(m) {
  const pl = m.player;
  if (!pl?.position || typeof m.surfaceY !== 'function') return null;
  for (let i = 0; i < 8; i++) {
    const a = m.rng() * Math.PI * 2, d = 12 + m.rng() * 12;
    const x = Math.floor(pl.position.x + Math.cos(a) * d), z = Math.floor(pl.position.z + Math.sin(a) * d);
    let y = null;
    try { y = m.surfaceY(x, z); } catch { y = null; }
    if (y !== null && y !== undefined) return { x: x + 0.5, y, z: z + 0.5 };
  }
  return null;
}

/** Fait venir le marchand ambulant et ses deux lamas en longe. Retourne le marchand ou null. */
export function spawnTrader(m, at = traderSpot(m)) {
  if (!at) return null;
  const trader = m.spawnMob('marchand_ambulant', at.x, at.y, at.z);
  trader.traderLife = TRADER_LIFE;
  tradeState(trader, m.rng);
  for (const side of [-1, 1]) {
    const lama = m.spawnMob('lama_marchand', at.x + side * 1.6, at.y, at.z - 1.2);
    lama.leash = { mob: trader };
  }
  events.emit('trader:arrive', { mob: trader, x: at.x, y: at.y, z: at.z });
  return trader;
}

/** Départ du marchand : il boit une potion et s'évapore (il s'étire en colonne et s'efface) ; ses lamas aussi. */
export const VANISH_TICKS = 24;
export function traderLeaves(m, trader) {
  for (const o of [trader, ...m.mobs.filter((x) => x.leash?.mob === trader)]) {
    if (o.vanishTicks) continue;
    const q = o.position;
    o.vanishTicks = VANISH_TICKS;
    o.leash = null;
    events.emit('trader:leave', { mob: o, x: q.x, y: q.y, z: q.z, h: o.spec.height });
  }
}

let traderClock = 0;
let traderChance = 0.025;

export function tickCommerce(m) {
  for (const mob of m.mobs) {
    if (mob.vanishTicks > 0) {
      mob.goals?.stopAll?.(); mob.stopNav?.();
      if (--mob.vanishTicks <= 0) mob.removed = true;
      continue;
    }
    if (mob.trade && mob.age % RESTOCK_TICKS === 0 && Object.keys(mob.trade.uses).length) {
      mob.trade.uses = {};
      events.emit('trade:restock', { mob });
    }
    if (mob.base?.trader && mob.alive && mob.traderLife !== undefined && --mob.traderLife <= 0) traderLeaves(m, mob);
    // Les lamas du marchand : longe vers lui (la laisse générale ne gère que joueur et piquets).
    if (mob.leash?.mob) {
      const t = mob.leash.mob;
      if (t.removed || !t.alive || t.vanishTicks) { mob.leash = null; continue; }
      const dx = t.position.x - mob.position.x, dz = t.position.z - mob.position.z, d = Math.hypot(dx, dz);
      if (d > 3) {
        const k = Math.min(1, (d - 3) * 0.3), v = mob.body.velocity;
        v.x += (dx / d) * k; v.z += (dz / d) * k;
        mob.faceYaw = Math.atan2(dx, dz);
        mob.stopNav?.();
      }
      if (d > 14) mob.body.position.set(t.position.x - dx / d * 2, t.position.y, t.position.z - dz / d * 2);
    }
  }
  if (!m.spawning || !m.player || m.inNether || m.inElise) return;
  if (++traderClock < TRADER_INTERVAL) return;
  traderClock = 0;
  if (m.mobs.some((o) => o.base?.trader && o.alive)) return;
  if (m.rng() < traderChance) { spawnTrader(m); traderChance = 0.025; } else traderChance = Math.min(0.075, traderChance + 0.025);
}
ENTITY_TICKERS.push(tickCommerce);
