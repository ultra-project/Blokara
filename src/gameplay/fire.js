// Feu, lave et fourneaux : la vie du feu (il grandit, se propage, dévore le bois et s'éteint), la lave
// qui embrase ce qui l'entoure, et l'état « allumé » des fourneaux pendant la cuisson.
//
// FEU (âge 0..7, tenu à part : changer d'âge ne remaille pas le chunk)
//  - Chaque feu reçoit un tick programmé toutes les 1,5 à 2 s (posé : tout de suite ; chargé depuis une
//    sauvegarde : réveillé par un tick aléatoire).
//  - Il vieillit ; sans rien à brûler autour de lui, il s'éteint en quelques secondes ; sur la roche
//    ardente et le magma, il brûle sans fin.
//  - Il dévore ses voisins inflammables (world/flammability.js) : feuillage et laine en quelques
//    secondes, planches en une demi-minute, troncs en une à deux minutes. Le bloc dévoré laisse place
//    à des flammes ou à du vide ; la dynamite s'allume.
//  - Il saute dans les cases d'air voisines qui touchent du combustible, plus volontiers vers le haut
//    (la chaleur monte) : un arbre s'embrase de bas en haut, une maison de bois brûle pièce par pièce.
//  - L'eau l'éteint (vapeur).
//  - Option « Propagation du feu » (Options > Partie) : coupée, le feu brûle sur place puis s'éteint,
//    sans sauter de case en case ni dévorer de bloc ; la lave n'allume plus rien (la dynamite s'allume toujours).
// LAVE : de temps en temps, la chaleur allume un feu dans l'air au-dessus ou à côté, près d'un
//  combustible (une forêt au bord d'une coulée finit par flamber).
// FOURNEAUX : posés face au joueur ; l'état `lit` suit la combustion (BlockEntities.tick).
import { registerRandomTick, registerScheduledTick, registerPlacement, registerTickOnSet } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, withState } from '../world/blocks.js';
import { OPPOSITE } from '../world/mesher.js';
import { CATCH, BURN, neighbourCatch } from '../world/flammability.js';
import { canSurvive, lookFacing } from './blocks-behaviors.js';
import { ignite as igniteDynamite, explosiveKey } from './voltite.js';
import { chainFuse } from '../entity/explosives.js';
import { events } from '../events.js';
import { isRainingAt } from './weather.js';

const AIR = BLOCK.AIR;
/** Délai moyen entre deux ticks d'un feu (en ticks de 50 ms). */
export const FIRE_TICK = 30;
export const FIRE_MAX_AGE = 7;
/** Cases d'air examinées à chaque tick pour la propagation (tirées au hasard dans 3 × 5 × 3). */
const SPREAD_SAMPLES = 10;
const ETERNAL = new Set(['roche_ardente', 'magma']);
const N6 = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

const def = (n) => BLOCK_DEFS[n];

// Réglage du joueur (Options > Partie > Propagation du feu).
let spreadEnabled = true;
/** Active ou coupe la propagation du feu (et la combustion des blocs). */
export function setFireSpread(on) { spreadEnabled = on !== false; }
export const fireSpreadEnabled = () => spreadEnabled;

// Âge des feux, par monde et par case. Il n'est pas sauvegardé : un feu rechargé repart de 0.
const AGES = new WeakMap();
const posKey = (x, y, z) => `${x},${y},${z}`;
function agesOf(world) {
  let m = AGES.get(world);
  if (!m) AGES.set(world, m = new Map());
  return m;
}
export const fireAge = (world, x, y, z) => agesOf(world).get(posKey(x, y, z)) ?? 0;
function setAge(world, x, y, z, age) {
  const m = agesOf(world);
  if (m.size > 20000) m.clear(); // garde-fou : feux disparus sans passer par ici
  m.set(posKey(x, y, z), age);
}
const isWater = (n) => def(n)?.key === 'eau' || def(n)?.waterlogged === true;

/** Éteint le feu en (x, y, z) ; `steam` : par l'eau (nuage de vapeur et chuintement). */
function putOut(world, x, y, z, steam = false) {
  agesOf(world).delete(posKey(x, y, z));
  if (!world.setBlock(x, y, z, AIR)) return;
  events.emit('fire:out', { x, y, z, steam });
}

/** Le bloc `num` en (x, y, z) est dévoré par les flammes. */
function consume(world, x, y, z, num, age, rng) {
  const boom = explosiveKey(num);
  if (boom) { igniteDynamite(world, x, y, z, chainFuse(boom, rng)); return; }
  // Le plus souvent, les flammes prennent la place du bloc (elles retombent vite sur un feu vieux).
  const fire = rng() * (age + 10) < 10 ? BLOCK.FEU : AIR;
  const sim = world.simulation;
  const ok = sim?.destroyBlock ? sim.destroyBlock(x, y, z, 'fire', fire) : world.setBlock(x, y, z, fire);
  if (!ok) return;
  if (fire !== AIR) setAge(world, x, y, z, Math.min(FIRE_MAX_AGE, age + Math.floor(rng() * 3)));
  events.emit('fire:burn', { x, y, z, num });
}

/** Allume du feu dans la case d'air (x, y, z) si elle touche du combustible. Rend true si c'est fait. */
function catchAt(world, x, y, z, age) {
  if (world.getBlock(x, y, z) !== AIR) return false;
  const fire = BLOCK.FEU;
  if (!canSurvive(world, fire, x, y, z)) return false;
  if (!world.setBlock(x, y, z, fire)) return false;
  setAge(world, x, y, z, age);
  events.emit('fire:spread', { x, y, z });
  return true;
}

/** Un tick du feu en (x, y, z). Exporté pour les tests. */
export function fireTick({ world, x, y, z, num, rng = Math.random }) {

  if (!canSurvive(world, num, x, y, z)) { putOut(world, x, y, z); return; }
  for (const [dx, dy, dz] of N6) if (isWater(world.getBlock(x + dx, y + dy, z + dz))) { putOut(world, x, y, z, true); return; }
  // Sous la pluie (ciel ouvert au-dessus des flammes), le feu finit noyé (gameplay/weather.js).
  if (isRainingAt(world, x, y, z) && rng() < 0.45) { putOut(world, x, y, z, true); return; }
  const below = world.getBlock(x, y - 1, z);
  const eternal = ETERNAL.has(def(below)?.key);
  let age = fireAge(world, x, y, z);
  const fuel = neighbourCatch(world, x, y, z) > 0;

  if (!eternal) {
    if (age < FIRE_MAX_AGE && rng() < 0.55) setAge(world, x, y, z, ++age);
    // Rien à brûler : quelques secondes de flammes, puis plus rien.
    if (!fuel && age >= 3 && rng() < 0.4) { putOut(world, x, y, z); return; }
    // Feu vieux : il finit par mourir (vite s'il n'a plus rien sous lui), les voisins le rallument.
    if (age >= FIRE_MAX_AGE && rng() < (BURN[below] === 0 ? 0.08 : 0.03)) { putOut(world, x, y, z); return; }
  }

  // Combustion des voisins (plus vite au-dessus et au-dessous : les flammes lèchent le bois).
  for (const [dx, dy, dz] of N6) {
    const nx = x + dx, ny = y + dy, nz = z + dz;
    const n = world.getBlock(nx, ny, nz);
    if (n <= 0 || BURN[n] === 0) continue;
    if (!spreadEnabled && !explosiveKey(n)) continue; // propagation coupée : seule la dynamite réagit
    if (rng() * (dy !== 0 ? 170 : 220) < BURN[n]) consume(world, nx, ny, nz, n, age, rng);
  }

  // Propagation : quelques cases d'air au hasard autour, la chaleur monte.
  if (spreadEnabled && (fuel || eternal)) {
    for (let i = 0; i < SPREAD_SAMPLES; i++) {
      const dx = Math.floor(rng() * 3) - 1, dz = Math.floor(rng() * 3) - 1, dy = Math.floor(rng() * 5) - 1;
      if (!dx && !dy && !dz) continue;
      const nx = x + dx, ny = y + dy, nz = z + dz;
      if (world.getBlock(nx, ny, nz) !== AIR) continue;
      const enc = neighbourCatch(world, nx, ny, nz);
      if (enc === 0) continue;
      const odds = (enc + 40) / (age + 30);
      const divisor = 100 + (dy > 1 ? (dy - 1) * 100 : 0);
      if (rng() * divisor * 0.09 <= odds) catchAt(world, nx, ny, nz, Math.min(FIRE_MAX_AGE, age + Math.floor(rng() * 3)));
    }
  }
  world.scheduleTick?.(x, y, z, FIRE_TICK + Math.floor(rng() * 10));
}

registerTickOnSet('feu', FIRE_TICK);
registerScheduledTick('feu', fireTick);
// Feu chargé depuis une sauvegarde ou posé par la génération : le premier tick aléatoire le réveille.
registerRandomTick('feu', ({ world, x, y, z }) => { world.scheduleTick?.(x, y, z, 1 + (x + z) % 7); });

/** Chaleur de la lave : un feu naît parfois au-dessus ou à côté, près d'un combustible. Exporté pour les tests. */
export function lavaTick({ world, x, y, z, rng = Math.random }) {
  if (!spreadEnabled) return;
  const tries = Math.floor(rng() * 3);
  let cx = x, cy = y, cz = z;
  if (tries > 0) {
    // La chaleur monte : jusqu'à 2 cases au-dessus, en dérivant.
    for (let i = 0; i < tries; i++) {
      cx += Math.floor(rng() * 3) - 1; cy += 1; cz += Math.floor(rng() * 3) - 1;
      const n = world.getBlock(cx, cy, cz);
      if (n === AIR) { if (neighbourCatch(world, cx, cy, cz) > 0) { catchAt(world, cx, cy, cz, 0); return; } }
      else if (def(n)?.solid) return;
    }
    return;
  }
  // Sinon, contre un bloc inflammable qui touche la lave : le feu prend sur son dessus.
  for (let i = 0; i < 3; i++) {
    const ax = x + Math.floor(rng() * 3) - 1, az = z + Math.floor(rng() * 3) - 1;
    if (CATCH[world.getBlock(ax, y, az)] > 0 && world.getBlock(ax, y + 1, az) === AIR) { catchAt(world, ax, y + 1, az, 0); return; }
  }
}
registerRandomTick('lave', (ctx) => { if ((ctx.rng ?? Math.random)() < 0.35) lavaTick(ctx); });

// Fourneaux : la bouche face au joueur.
for (const key of ['fourneau', 'haut_fourneau', 'fumoir']) {
  registerPlacement(key, (ctx) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: OPPOSITE[lookFacing(ctx.yaw)], lit: false }) }]);
}
