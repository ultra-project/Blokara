// Simulation du monde, côté contenu (chantier « simulation ») : cultures, terre labourée, canne à
// sucre, cactus, herbe qui se propage, poudre d'os, lit. Le moteur de ticks, les liquides et la
// gravité sont dans src/world/simulation.js.
//
// main.js appelle `setSimulationContext({ world, cycle, hud, entities, player, t })` une fois le
// jeu construit : ce module n'a sinon accès ni à l'heure, ni à l'écran, ni aux objets au sol.
import {
  registerRandomTick, registerNeighborUpdate, registerUse, registerBreak, registerPlacement,
  hasRandomTick, randomTick,
} from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, BASES, stateOf, withState, isSolid } from '../world/blocks.js';
import { isWater } from '../world/simulation.js';
import { blockDrops } from './crafting.js';
import { DAY_LENGTH } from '../render/DayCycle.js';
import { weatherRef, precipitationFor, PRECIP } from './weather.js';
import { BIOMES } from '../world/features/biomes.js';
import { events } from '../events.js';
import lootAgriculture from '../data/loot-agriculture.json' with { type: 'json' };

// --- Contexte --------------------------------------------------------------------------------

const context = { world: null, cycle: null, hud: null, entities: null, player: null, t: null, onMessage: null, sleep: null };

/**
 * Branche la simulation sur le reste du jeu. Tous les champs sont facultatifs :
 *   world     monde (butin des blocs détruits par l'eau, le sable… ; terre labourée piétinée)
 *   cycle     DayCycle (le lit lit et change `cycle.time`)
 *   hud       messages à l'écran (`hud.toast(texte)`), ou `onMessage(texte)` à la place
 *   entities  EntityManager (objets lâchés, monstres près du lit)
 *   t         fonction de traduction (clés `sleep.*` ; le texte français sert de repli)
 *   sleep     contrôleur du sommeil (src/gameplay/sleep.js) : s'allonger, fondu au noir, réveil
 */
export function setSimulationContext(ctx = {}) {
  Object.assign(context, ctx);
  const sim = context.world?.simulation;
  if (sim) sim.onBlockDestroyed = (x, y, z, num, cause) => {
    if (cause === 'lava') return; // brûlé
    for (const stack of dropsOf(num)) context.entities?.spawnItem(x + 0.5, y + 0.3, z + 0.5, stack);
  };
}

function say(key, fallback) {
  const translated = context.t ? context.t(key) : key;
  const text = translated && translated !== key ? translated : fallback;
  if (context.onMessage) context.onMessage(text);
  else context.hud?.toast?.(text);
  return text;
}

/** Heure du jeu en ticks (0 = lever du soleil, 24 000 par jour). */
export function dayTicks(cycle) {
  const f = ((cycle.time / DAY_LENGTH) % 1 + 1) % 1;
  return Math.floor(((f - 0.25 + 1) % 1) * 24000);
}

/** Lumière utile aux plantes : bloc, ou ciel (ramené à 4 la nuit, §10.1). */
function plantLight(world, x, y, z) {
  if (!world.getSkyLight) return 15;
  let sky = world.getSkyLight(x, y, z);
  if (context.cycle) {
    const t = dayTicks(context.cycle);
    if (t >= 13800 && t < 22200) sky = Math.min(sky, 4);
  }
  return Math.max(sky, world.getBlockLight(x, y, z));
}

function destroy(world, x, y, z, cause = 'support') {
  if (world.simulation?.destroyBlock) return world.simulation.destroyBlock(x, y, z, cause);
  return world.setBlock(x, y, z, BLOCK.AIR);
}

// --- Cultures (§10.3) --------------------------------------------------------------------------

/**
 * Cultures : âge de maturité et probabilité de pousser par tick aléatoire sur terre humide.
 * Il pleut moins souvent qu'avant (gameplay/weather.js) : en compensation, les cultures poussent
 * une fois et demie plus vite, et la pluie arrose les champs à ciel ouvert (voir `isWatered`).
 */
export const CROPS = {
  culture_ble: { chance: 1 / 2 },
  culture_carottes: { chance: 1 / 2 },
  culture_pommes_de_terre: { chance: 1 / 2 },
  culture_betteraves: { chance: 1 / 4 },
  culture_riz: { chance: 3 / 8 },
  // Pieds de citrouille et de pastèque : une fois mûrs, ils font pousser un fruit à côté d'eux.
  pied_citrouille: { chance: 3 / 8, fruit: 'citrouille' },
  pied_pasteque: { chance: 3 / 8, fruit: 'pasteque' },
};
for (const key of Object.keys(CROPS)) if (!BASES[key]) delete CROPS[key];
for (const [key, crop] of Object.entries(CROPS)) crop.maxAge = Math.max(...BASES[key].states.age);

/** Rayon (en blocs) dans lequel l'eau hydrate la terre labourée. */
export const MOISTURE_RANGE = 4;

/** La terre labourée en (x, y, z) est-elle humide (eau à ≤ 4 blocs, à sa hauteur ou juste au-dessus) ? */
export function isMoist(world, x, y, z) {
  for (let dx = -MOISTURE_RANGE; dx <= MOISTURE_RANGE; dx++) {
    for (let dz = -MOISTURE_RANGE; dz <= MOISTURE_RANGE; dz++) {
      if (isWater(world.getBlock(x + dx, y, z + dz)) || isWater(world.getBlock(x + dx, y + 1, z + dz))) return true;
    }
  }
  return false;
}

/** Humidité du sol (WeatherState.wet) à partir de laquelle la pluie arrose un champ à ciel ouvert. */
export const RAIN_WATERING = 0.3;

/**
 * La terre labourée en (x, y, z) a-t-elle été arrosée par la pluie ? Il faut un sol mouillé par
 * l'averse (il le reste un moment après, le temps de sécher), que la culture au-dessus voie le ciel
 * et que l'endroit reçoive de la pluie (pas de neige, pas de sable).
 */
export function isRainWatered(world, x, y, z) {
  const w = weatherRef.current;
  if (!w || !(w.wet >= RAIN_WATERING) || !world) return false;
  if ((world.getSkyLight?.(x, y + 1, z) ?? 0) < 15) return false;
  const g = world.generator;
  if (!g?.sample) return true;
  const o = g.sample(x, z);
  return precipitationFor(BIOMES[o.b], o.t, y + 1) === PRECIP.RAIN;
}

/** Terre labourée humide : de l'eau à côté, ou la pluie qui l'a arrosée. */
export function isWatered(world, x, y, z) {
  return isMoist(world, x, y, z) || isRainWatered(world, x, y, z);
}

export function isMature(num) {
  const crop = CROPS[BLOCK_DEFS[num]?.key];
  return !!crop && stateOf(num).age >= crop.maxAge;
}

function rollTable(table, rand) {
  const out = [];
  for (const e of table ?? []) {
    if (e.chance !== undefined && rand() >= e.chance) continue;
    const count = e.min !== undefined ? e.min + Math.floor(rand() * (e.max - e.min + 1)) : 1;
    if (count > 0) out.push({ id: e.id, count });
  }
  return out;
}

/** Supplément lâché par une culture mûre (loot-agriculture.json, « mature »), en plus du butin de base. */
export function matureBonus(num, rand = Math.random) {
  return isMature(num) ? rollTable(lootAgriculture.mature[BLOCK_DEFS[num].key], rand) : [];
}

/** Tout ce que lâche un bloc détruit sans outil (eau, sable, support retiré, récolte). */
export function dropsOf(num, rand = Math.random) {
  return [...blockDrops(num, null, rand), ...matureBonus(num, rand)];
}

/** Fait pousser la culture de `stages` stades (sans dépasser la maturité). Rend true si elle a changé. */
export function growCrop(world, x, y, z, stages = 1) {
  const num = world.getBlock(x, y, z);
  const crop = CROPS[BLOCK_DEFS[num]?.key];
  if (!crop) return false;
  const age = stateOf(num).age;
  if (age >= crop.maxAge) return false;
  return world.setBlock(x, y, z, withState(num, { age: Math.min(crop.maxAge, age + stages) }));
}

for (const [key, crop] of Object.entries(CROPS)) {
  // Pose : seulement sur de la terre labourée.
  registerPlacement(key, (ctx) => (ctx.world.getBlock(ctx.x, ctx.y - 1, ctx.z) === BLOCK.TERRE_LABOUREE
    ? [{ x: ctx.x, y: ctx.y, z: ctx.z, num: ctx.num }] : null));

  // Croissance : lumière ≥ 9, deux fois plus vite sur terre humide (eau proche ou pluie).
  registerRandomTick(key, ({ world, x, y, z, num, rng }) => {
    if (world.getBlock(x, y - 1, z) !== BLOCK.TERRE_LABOUREE) return;
    if (plantLight(world, x, y, z) < 9) return;
    if (stateOf(num).age >= crop.maxAge) {
      if (crop.fruit && rng() < (isWatered(world, x, y - 1, z) ? 1 / 2 : 1 / 4)) growFruit(world, x, y, z, crop.fruit, rng);
      return;
    }
    const chance = isWatered(world, x, y - 1, z) ? crop.chance : crop.chance / 2;
    if (rng() < chance) growCrop(world, x, y, z, 1);
  });

  // Sans terre labourée dessous, la culture se détache.
  registerNeighborUpdate(key, ({ world, x, y, z }) => {
    if (world.getBlock(x, y - 1, z) !== BLOCK.TERRE_LABOUREE) destroy(world, x, y, z);
  });

  // Récolte à la main : le butin de base (loot-agriculture.json, « blocks ») est lâché par le
  // joueur ; le supplément des cultures mûres s'ajoute ici.
  registerBreak(key, ({ player, x, y, z, num }) => {
    if (!player || player.creative) return;
    for (const stack of matureBonus(num)) player.spawnDrop(x + 0.5, y + 0.5, z + 0.5, stack);
  });

  registerUse(key, (ctx) => useBoneMeal(ctx, ({ world, x, y, z, num }) => {
    if (isMature(num)) return false;
    return growCrop(world, x, y, z, 2 + Math.floor(Math.random() * 4));
  }));
}

/** Sols sur lesquels un fruit (citrouille, pastèque) peut pousser. */
const FRUIT_SOILS = new Set(['terre', 'bloc_herbe', 'terre_labouree', 'terre_sterile', 'podzol', 'terre_racines']);

/** Fait pousser le fruit `fruit` à côté du pied mûr en (x, y, z), s'il n'en a pas déjà un. Rend true s'il a poussé. */
export function growFruit(world, x, y, z, fruit, rng = Math.random) {
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (sides.some(([dx, dz]) => keyAt(world, x + dx, y, z + dz) === fruit)) return false;
  const [dx, dz] = sides[Math.floor(rng() * 4)];
  if (world.getBlock(x + dx, y, z + dz) !== BLOCK.AIR) return false;
  if (!FRUIT_SOILS.has(keyAt(world, x + dx, y - 1, z + dz))) return false;
  return world.setBlock(x + dx, y, z + dz, BASES[fruit].first);
}

// --- Terre labourée ----------------------------------------------------------------------------

function isCrop(num) {
  return CROPS[BLOCK_DEFS[num]?.key] !== undefined;
}

// Sèche et sans culture, elle redevient de la terre.
registerRandomTick('terre_labouree', ({ world, x, y, z, rng }) => {
  if (isCrop(world.getBlock(x, y + 1, z)) || isWatered(world, x, y, z)) return;
  if (rng() < 0.5) world.setBlock(x, y, z, BLOCK.TERRE);
});

// Un bloc plein posé dessus l'écrase.
registerNeighborUpdate('terre_labouree', ({ world, x, y, z }) => {
  if (isSolid(world.getBlock(x, y + 1, z))) world.setBlock(x, y, z, BLOCK.TERRE);
});

/** Hauteur de chute (en blocs) à partir de laquelle on piétine la terre labourée. */
export const TRAMPLE_FALL = 0.75;

/** Piétine la terre labourée sous (x, y, z) (position des pieds). Rend true si elle l'a été. */
export function trample(world, x, y, z) {
  const bx = Math.floor(x), by = Math.floor(y - 0.5), bz = Math.floor(z);
  if (world.getBlock(bx, by, bz) !== BLOCK.TERRE_LABOUREE) return false;
  return world.setBlock(bx, by, bz, BLOCK.TERRE); // la culture au-dessus se détache (voisin changé)
}

events.on('player:land', ({ x, y, z, fall }) => {
  if (context.world && fall >= TRAMPLE_FALL) trample(context.world, x, y, z);
});

// --- Canne à sucre et cactus -------------------------------------------------------------------

export const MAX_STALK_HEIGHT = 3;
const CANE_SOILS = new Set(['bloc_herbe', 'terre', 'terre_sterile', 'sable', 'sable_rouge']);
const CACTUS_SOILS = new Set(['sable', 'sable_rouge']);

function keyAt(world, x, y, z) {
  return BLOCK_DEFS[world.getBlock(x, y, z)]?.key;
}

function waterBeside(world, x, y, z) {
  return isWater(world.getBlock(x + 1, y, z)) || isWater(world.getBlock(x - 1, y, z))
    || isWater(world.getBlock(x, y, z + 1)) || isWater(world.getBlock(x, y, z - 1));
}

/** La canne peut-elle tenir en (x, y, z) ? Sur une autre canne, ou sur un sol bordé d'eau. */
export function caneCanStay(world, x, y, z) {
  const below = keyAt(world, x, y - 1, z);
  if (below === 'canne_a_sucre') return true;
  return CANE_SOILS.has(below) && waterBeside(world, x, y - 1, z);
}

/** Le cactus peut-il tenir en (x, y, z) ? Sur du sable ou un cactus, sans bloc plein à côté. */
export function cactusCanStay(world, x, y, z) {
  const below = keyAt(world, x, y - 1, z);
  if (below !== 'cactus' && !CACTUS_SOILS.has(below)) return false;
  return !isSolid(world.getBlock(x + 1, y, z)) && !isSolid(world.getBlock(x - 1, y, z))
    && !isSolid(world.getBlock(x, y, z + 1)) && !isSolid(world.getBlock(x, y, z - 1));
}

/** Le bambou tient sur un autre bambou ou sur une terre (herbe, terre, podzol, mousse…). */
export const MAX_BAMBOO_HEIGHT = 12;
const BAMBOO_SOILS = new Set(['bloc_herbe', 'terre', 'terre_sterile', 'podzol', 'terre_racinee', 'bloc_mousse', 'boue', 'sable', 'gravier']);
export function bambooCanStay(world, x, y, z) {
  const below = keyAt(world, x, y - 1, z);
  return below === 'bambou' || BAMBOO_SOILS.has(below);
}

for (const [key, canStay, maxHeight] of [['canne_a_sucre', caneCanStay, MAX_STALK_HEIGHT], ['cactus', cactusCanStay, MAX_STALK_HEIGHT], ['bambou', bambooCanStay, MAX_BAMBOO_HEIGHT]]) {
  if (!BASES[key]) continue;
  const maxAge = Math.max(...BASES[key].states.age);

  registerPlacement(key, (ctx) => (canStay(ctx.world, ctx.x, ctx.y, ctx.z) ? [{ x: ctx.x, y: ctx.y, z: ctx.z, num: ctx.num }] : null));

  // Seul le bloc du haut pousse : son âge monte à chaque tick aléatoire, puis un nouveau bloc
  // apparaît au-dessus, jusqu'à 3 de haut (12 pour le bambou, qui pousse vite).
  // (L'eau retirée à côté du sol n'est pas voisine de la canne : c'est ce tick qui la fait tomber.)
  registerRandomTick(key, ({ world, x, y, z, num }) => {
    if (!canStay(world, x, y, z)) { destroy(world, x, y, z); return; }
    if (world.getBlock(x, y + 1, z) !== BLOCK.AIR) return;
    let height = 1;
    while (height < maxHeight && keyAt(world, x, y - height, z) === key) height++;
    if (height >= maxHeight) return;
    const age = stateOf(num).age;
    if (age < maxAge) { world.setBlock(x, y, z, withState(num, { age: Math.min(maxAge, age + (key === 'bambou' ? 4 : 1)) })); return; }
    world.setBlock(x, y, z, withState(num, { age: 0 }));
    if (key !== 'cactus' || cactusCanStay(world, x, y + 1, z)) world.setBlock(x, y + 1, z, BASES[key].first);
  });

  registerNeighborUpdate(key, ({ world, x, y, z }) => {
    if (!canStay(world, x, y, z)) destroy(world, x, y, z);
  });
}

// --- Herbe (§4.4) --------------------------------------------------------------------------------

/** Un bloc au-dessus étouffe-t-il l'herbe (bloc opaque ou liquide) ? */
function smothers(num) {
  const d = BLOCK_DEFS[num];
  return !!d && (d.liquid || d.lightOpacity >= 15);
}

/** Lumière minimale pour que l'herbe gagne la terre voisine. */
export const GRASS_SPREAD_LIGHT = 9;

registerRandomTick('bloc_herbe', ({ world, x, y, z, rng }) => {
  if (smothers(world.getBlock(x, y + 1, z))) { world.setBlock(x, y, z, BLOCK.TERRE); return; }
  if (!world.getSkyLight) return;
  if (Math.max(world.getSkyLight(x, y + 1, z), world.getBlockLight(x, y + 1, z)) < GRASS_SPREAD_LIGHT) return;
  for (let i = 0; i < 4; i++) {
    const tx = x + Math.floor(rng() * 3) - 1, ty = y + Math.floor(rng() * 5) - 3, tz = z + Math.floor(rng() * 3) - 1;
    if (world.getBlock(tx, ty, tz) !== BLOCK.TERRE) continue;
    if (world.isChunkReadyAt && !world.isChunkReadyAt(tx, tz)) continue;
    if (smothers(world.getBlock(tx, ty + 1, tz))) continue;
    if (Math.max(world.getSkyLight(tx, ty + 1, tz), world.getBlockLight(tx, ty + 1, tz)) < GRASS_SPREAD_LIGHT) continue;
    world.setBlock(tx, ty, tz, BLOCK.BLOC_HERBE);
  }
});

// --- Poudre d'os (§10.3) -----------------------------------------------------------------------

/** Clic droit avec de la poudre d'os : applique `grow(ctx)` et consomme une poudre s'il rend true. */
function useBoneMeal(ctx, grow) {
  const player = ctx.player;
  if (player?.heldItem?.key !== 'poudre_os') return false;
  if (!grow(ctx)) return true; // rien à faire pousser : la poudre n'est pas dépensée
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  events.emit('item:use', { id: 'poudre_os', x: ctx.x, y: ctx.y, z: ctx.z });
  return true;
}

// Sur l'herbe : des herbes hautes apparaissent autour.
if (BLOCK.HERBE_HAUTE !== undefined) {
  registerUse('bloc_herbe', (ctx) => useBoneMeal(ctx, ({ world, x, y, z }) => {
    let grown = 0;
    for (let i = 0; i < 24 && grown < 8; i++) {
      const tx = x + Math.floor(Math.random() * 7) - 3, tz = z + Math.floor(Math.random() * 7) - 3;
      for (let ty = y + 1; ty >= y - 1; ty--) {
        if (world.getBlock(tx, ty, tz) !== BLOCK.BLOC_HERBE || world.getBlock(tx, ty + 1, tz) !== BLOCK.AIR) continue;
        if (world.setBlock(tx, ty + 1, tz, BLOCK.HERBE_HAUTE)) grown++;
        break;
      }
    }
    return grown > 0;
  }));
}

// Sur une pousse d'arbre : force ses ticks aléatoires (la croissance elle-même est dans saplings.js).
for (const base of Object.values(BASES)) {
  if (!base.key.startsWith('pousse_')) continue;
  registerUse(base.key, (ctx) => useBoneMeal(ctx, ({ world, x, y, z, num }) => {
    if (!hasRandomTick(num)) return false;
    for (let i = 0; i < 12; i++) {
      const now = world.getBlock(x, y, z);
      if (BLOCK_DEFS[now]?.key !== base.key) break;
      randomTick({ world, x, y, z, num: now, rng: Math.random, boneMeal: true });
      if (world.getBlock(x, y, z) !== now) break;
    }
    return true;
  }));
}

// --- Lit (§10.1) -------------------------------------------------------------------------------

/** On peut dormir de 12 542 à 23 460 ticks. */
export const SLEEP_START = 12542;
export const SLEEP_END = 23460;
/** Distance (en blocs) sous laquelle un monstre empêche de dormir. */
export const MONSTER_RANGE = 8;

export function canSleepAt(ticks) {
  return ticks >= SLEEP_START && ticks <= SLEEP_END;
}

function monsterNear(entities, x, y, z) {
  for (const m of entities?.mobs ?? []) {
    if (!m.hostile || m.dead || m.removed) continue;
    const p = m.position;
    if (Math.hypot(p.x - x, p.y - y, p.z - z) < MONSTER_RANGE) return true;
  }
  return false;
}

/** Heure du matin suivant (tick 0 = lever du soleil = un quart de journée après minuit). */
export function nextMorning(time) {
  return (Math.floor(time / DAY_LENGTH - 0.25) + 1.25) * DAY_LENGTH;
}

/**
 * Clic droit sur un lit : en fait le point de réapparition du joueur (`player.bedSpawn`) ; la nuit,
 * sans monstre à moins de 8 blocs, on s'y couche. Avec un contrôleur de sommeil (`context.sleep`,
 * src/gameplay/sleep.js), le joueur s'allonge et l'écran s'assombrit avant le matin ; sinon le
 * matin arrive tout de suite. Rend 'slept', 'sleeping', 'day' (pas la nuit), 'monsters' ou 'no-clock'.
 */
export function useBed({ world, player, x, y, z, num }) {
  const entities = player?.entities ?? context.entities;
  // Dans la Fournaise, les lits explosent (cahier des charges §3.6).
  if (world?.dimension?.bedsExplode) {
    if (entities?.explode) entities.explode(x + 0.5, y + 0.5, z + 0.5, 5, { source: 'lit', breakBlocks: true });
    else world.setBlock(x, y, z, 0);
    return 'explode';
  }
  const cycle = context.cycle;
  if (cycle && canSleepAt(dayTicks(cycle)) && monsterNear(entities, x + 0.5, y, z + 0.5)) {
    say('sleep.monsters', 'Tu ne peux pas dormir : des monstres rôdent');
    return 'monsters';
  }
  if (player) player.bedSpawn = { x, y, z };
  if (!cycle) return 'no-clock';
  if (!canSleepAt(dayTicks(cycle))) {
    say('sleep.day', 'Point de réapparition défini · on ne dort que la nuit');
    return 'day';
  }
  if (context.sleep && player?.position) {
    context.sleep.start({ player, x, y, z, num });
    return 'sleeping';
  }
  cycle.time = nextMorning(cycle.time);
  events.emit('player:sleep', { x, y, z });
  say('sleep.morning', 'Tu as dormi jusqu\'au matin');
  return 'slept';
}

registerUse('bed', (ctx) => { useBed(ctx); return true; }); // tous les lits, de toutes les couleurs
// Ancre de retour : fixe le point de réapparition, de jour comme de nuit, dans toutes les dimensions.
registerUse('ancre_retour', ({ player, x, y, z }) => {
  if (!player) return false;
  player.bedSpawn = { x, y, z };
  say('block.ancre_retour.set', 'Point de réapparition fixé à l\'ancre');
  return true;
});

/** Joueur courant (pour les blocs qui agissent autour d'eux : phare). */
export function currentPlayer() {
  return context.player ?? context.entities?.player ?? null;
}
