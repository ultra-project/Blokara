// Générateurs et coffres-forts.
//
//  - Générateur de créatures (donjons) : tant qu'un joueur est à moins de 16 blocs, il fait apparaître
//    1 à 4 créatures de son espèce autour de lui toutes les 10 à 40 s (pas plus de 6 de cette espèce à
//    proximité). Un œuf d'apparition utilisé dessus change l'espèce.
//  - Générateur des épreuves (salles des épreuves) : il s'éveille quand un joueur approche et lance une
//    vague de créatures, deux ou trois à la fois ; quand la dernière tombe, il crache sa récompense
//    (dont une clé des épreuves), puis se repose 30 minutes. La nuit, l'épreuve est funeste : plus de
//    créatures, et la clé funeste en récompense.
//  - Coffre-fort : une clé des épreuves (la clé funeste pour le coffre-fort funeste) l'ouvre une seule
//    fois ; il éjecte son butin objet par objet, puis reste vide.
// Les animations (créature miniature qui tourne dans la cage, traînées de flammes carrées, œil qui
// s'ouvre, butin qui jaillit) sont dans src/render/trialFX.js, à partir des événements émis ici.
import { registerUse, registerShape, registerPlacement, resetShapeCache } from '../world/behaviors.js';
import { OPPOSITE } from '../world/mesher.js';
import { lookFacing } from './blocks-behaviors.js';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { SPECIES } from '../entity/species.js';
import { events } from '../events.js';

export const SPAWNER = { range: 16, radius: 4, min: 10, max: 40, cap: 6, capRange: 9 };
export const TRIAL = { range: 14, wave: 6, waveFunesteBonus: 3, together: 2, togetherFuneste: 3, every: 1.8, rest: 1800, eject: 0.45 };
/** Espèces des générateurs posés par les structures. */
export const DUNGEON_MOBS = ['zombie', 'squelette', 'araignee'];
export const TRIAL_MOBS = ['zombie', 'squelette', 'araignee', 'bourrasque', 'araignee_venimeuse', 'squelette_marais'];

/** Récompenses du générateur des épreuves : [objet, min, max, poids]. */
export const TRIAL_REWARDS = [['emeraude', 2, 4, 6], ['fleche', 4, 8, 5], ['pain', 1, 3, 4], ['pomme_doree', 1, 1, 1], ['lingot_fer', 1, 3, 4], ['charge_vent', 2, 4, 3]];
export const TRIAL_REWARDS_FUNESTE = [['emeraude', 4, 8, 5], ['diamant', 1, 2, 3], ['pomme_doree', 1, 2, 2], ['lingot_or', 2, 4, 3], ['charge_vent', 4, 8, 3], ['fiole_funeste', 1, 1, 1]];
/** Butin des coffres-forts : [objet, min, max, poids]. */
export const VAULT_LOOT = [['emeraude', 2, 6, 8], ['diamant', 1, 2, 3], ['lingot_or', 1, 4, 5], ['fleche', 6, 12, 5], ['bouclier', 1, 1, 2], ['arbalete', 1, 1, 2],
  ['coeur_pesant', 1, 1, 1], ['motif_bourrasque', 1, 1, 1], ['ornement_vents', 1, 1, 1], ['pomme_doree', 1, 1, 2], ['charge_vent', 3, 6, 4]];
export const VAULT_LOOT_FUNESTE = [['diamant', 2, 4, 5], ['emeraude', 6, 12, 5], ['pomme_doree', 1, 2, 3], ['coeur_pesant', 1, 1, 2], ['bloc_emeraude', 1, 1, 1],
  ['ornement_abimes', 1, 1, 2], ['tige_bourrasque', 2, 4, 3], ['masse', 1, 1, 1],
  ['fiole_funeste', 1, 1, 1], ['fiole_funeste_ii', 1, 1, 1], ['fiole_funeste_iii', 1, 1, 1]];

const key = (num) => BLOCK_DEFS[num]?.key;
const h = (x, y, z, s = 0) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ s) >>> 0;

/** Espèce par défaut d'un générateur posé par une structure (toujours la même à la même place). */
export function defaultMob(kind, x, y, z) {
  const list = kind === 'epreuve' ? TRIAL_MOBS : DUNGEON_MOBS;
  return list[h(x, y, z, 7) % list.length];
}

/** Tirage de `n` piles dans une table [objet, min, max, poids]. */
export function rollTable(table, n, rng = Math.random) {
  const total = table.reduce((s, e) => s + e[3], 0);
  const out = [];
  for (let i = 0; i < n; i++) {
    let r = rng() * total;
    const e = table.find((t) => (r -= t[3]) < 0) ?? table[0];
    out.push({ id: e[0], count: e[1] + Math.floor(rng() * (e[2] - e[1] + 1)) });
  }
  return out;
}

/** Récompense d'une épreuve réussie : la clé (funeste la nuit) d'abord, puis 2 à 4 objets. */
export function trialReward(funeste, rng = Math.random) {
  const n = 2 + Math.floor(rng() * 3) + (funeste ? 1 : 0);
  return [{ id: funeste ? 'cle_epreuves_funeste' : 'cle_epreuves', count: 1 }, ...rollTable(funeste ? TRIAL_REWARDS_FUNESTE : TRIAL_REWARDS, n, rng)];
}

/** Butin d'un coffre-fort (3 à 5 objets, un de plus s'il est funeste). */
export function vaultLoot(funeste, rng = Math.random) {
  return rollTable(funeste ? VAULT_LOOT_FUNESTE : VAULT_LOOT, 3 + Math.floor(rng() * 3) + (funeste ? 1 : 0), rng);
}

/** Case libre où une créature tient (air sur sa hauteur, sol porteur dessous). */
function freeSpot(world, x, y, z, height = 2) {
  const solid = (n) => !!BLOCK_DEFS[n]?.fullCube && BLOCK_DEFS[n].layer !== 'liquid';
  if (!solid(world.getBlock(x, y - 1, z))) return false;
  for (let k = 0; k < Math.ceil(height); k++) if (world.getBlock(x, y + k, z) !== 0) return false;
  return true;
}

/** Points d'apparition autour de (x, y, z) dans `radius` (tirés au hasard, `n` au plus). */
export function spawnSpots(world, x, y, z, n, radius, type, rng = Math.random) {
  const out = [];
  const height = SPECIES[type]?.height ?? 2;
  for (let tries = 0; tries < n * 12 && out.length < n; tries++) {
    const sx = x + Math.round((rng() * 2 - 1) * radius), sz = z + Math.round((rng() * 2 - 1) * radius);
    for (const dy of [0, -1, 1, -2, 2]) {
      const sy = y + dy;
      if (freeSpot(world, sx, sy, sz, height) && !out.some((o) => o.x === sx + 0.5 && o.z === sz + 0.5)) { out.push({ x: sx + 0.5, y: sy, z: sz + 0.5 }); break; }
    }
  }
  return out;
}

// --- Générateur de créatures -------------------------------------------------------------------------------

function tickSpawner(ctx, be, x, y, z, dt) {
  const { world, player, entities, rng } = ctx;
  const p = player.position;
  if (Math.hypot(p.x - x - 0.5, p.y - y, p.z - z - 0.5) > SPAWNER.range) { be.near = false; return; }
  be.near = true;
  be.mob ??= defaultMob('generateur', x, y, z);
  be.delay = (be.delay ?? 2 + rng() * 3) - dt;
  be.charge = 1 - Math.max(0, Math.min(1, be.delay / 3)); // les 3 dernières secondes : la cage s'emballe
  if (be.delay > 0) return;
  be.delay = SPAWNER.min + rng() * (SPAWNER.max - SPAWNER.min);
  const near = entities.mobs.filter((m) => !m.dead && m.type === be.mob && Math.hypot(m.position.x - x, m.position.z - z) < SPAWNER.capRange).length;
  const n = Math.min(1 + Math.floor(rng() * 4), SPAWNER.cap - near);
  if (n <= 0) return;
  const spots = spawnSpots(world, x, y, z, n, SPAWNER.radius, be.mob, rng);
  const born = [];
  for (const s of spots) {
    const m = entities.trySpawn ? entities.trySpawn(be.mob, s.x, s.y, s.z) : entities.spawnMob(be.mob, s.x, s.y, s.z);
    if (m) born.push({ x: s.x, y: s.y, z: s.z });
  }
  if (born.length) events.emit('spawner:spawn', { x, y, z, mob: be.mob, spots: born });
}

// --- Générateur des épreuves -------------------------------------------------------------------------------

function setTrialState(world, x, y, z, etat, funeste) {
  const num = world.getBlock(x, y, z);
  if (key(num) !== 'generateur_epreuves') return;
  const next = withState(num, { etat, funeste: !!funeste });
  if (next !== num) world.setBlock(x, y, z, next);
}

/** Créatures lancées par chaque générateur des épreuves (hors sauvegarde). */
const LIVE = new WeakMap();

function tickTrial(ctx, be, x, y, z, dt) {
  const { world, player, entities, rng, night } = ctx;
  be.mob ??= defaultMob('epreuve', x, y, z);
  const p = player.position;
  const dist = Math.hypot(p.x - x - 0.5, p.y - y, p.z - z - 0.5);
  if (be.phase === 'repos') {
    be.rest = (be.rest ?? TRIAL.rest) - dt;
    if (be.rest <= 0) { be.phase = 'veille'; setTrialState(world, x, y, z, 'veille', false); events.emit('trial:wake', { x, y, z }); }
    return;
  }
  if (be.phase === 'recompense') {
    be.timer = (be.timer ?? 0) - dt;
    if (be.timer > 0) return;
    const next = be.reward?.shift();
    if (next) {
      be.timer = TRIAL.eject;
      const a = rng() * Math.PI * 2;
      const vel = { x: Math.cos(a) * 1.6, y: 5.2, z: Math.sin(a) * 1.6 };
      entities.spawnItem(x + 0.5, y + 1.05, z + 0.5, next, { velocity: vel, pickupDelay: 0.8 });
      events.emit('trial:eject', { x, y, z, id: next.id, funeste: be.funeste, vx: vel.x, vy: vel.y, vz: vel.z, key: /^cle_/.test(next.id) });
      return;
    }
    be.phase = 'repos';
    be.rest = TRIAL.rest;
    setTrialState(world, x, y, z, 'repos', be.funeste);
    events.emit('trial:rest', { x, y, z, funeste: be.funeste });
    return;
  }
  if (be.phase !== 'actif') {
    // Veille : l'épreuve commence dès qu'un joueur s'approche (en vue de survie).
    if (dist > TRIAL.range || player.creative) return;
    be.phase = 'actif';
    // Présage funeste (fiole funeste bue) : l'épreuve est funeste même en plein jour, et plus longue à
    // chaque niveau du présage ; le présage se dissipe en la déclenchant.
    const omen = player.vitals?.effectLevel?.('presage') ?? 0;
    be.funeste = !!night || omen > 0;
    be.total = TRIAL.wave + (be.funeste ? TRIAL.waveFunesteBonus : 0) + Math.max(0, omen - 1);
    if (omen) {
      player.vitals.effects = player.vitals.effects.filter((e) => e.type !== 'presage');
      events.emit('trial:omen', { x, y, z, level: omen });
    }
    be.spawned = 0;
    be.timer = 1.2;
    setTrialState(world, x, y, z, 'actif', be.funeste);
    events.emit('trial:start', { x, y, z, funeste: be.funeste, mob: be.mob });
    return;
  }
  // Épreuve en cours. Les créatures lancées ne sont pas sauvegardées : au rechargement, on recommence.
  if (!LIVE.has(be)) be.spawned = 0;
  const alive = (LIVE.get(be) ?? []).filter((m) => !m.dead && !m.removed);
  LIVE.set(be, alive);
  if (be.spawned >= be.total && !alive.length) {
    be.phase = 'recompense';
    be.reward = trialReward(be.funeste, rng);
    be.timer = 0.8;
    events.emit('trial:won', { x, y, z, funeste: be.funeste });
    return;
  }
  if (dist > TRIAL.range * 3) return; // le joueur s'est enfui : l'épreuve attend
  be.timer -= dt;
  const together = be.funeste ? TRIAL.togetherFuneste : TRIAL.together;
  if (be.timer > 0 || be.spawned >= be.total || alive.length >= together) return;
  be.timer = TRIAL.every;
  const [s] = spawnSpots(world, x, y, z, 1, 4, be.mob, rng);
  if (!s) return;
  const m = entities.trySpawn ? entities.trySpawn(be.mob, s.x, s.y, s.z) : entities.spawnMob(be.mob, s.x, s.y, s.z);
  if (!m) return;
  if (player.mode === 'survie') m.target = player;
  m.trialSpawned = true;
  alive.push(m);
  be.spawned++;
  events.emit('trial:spawn', { x, y, z, sx: s.x, sy: s.y, sz: s.z, funeste: be.funeste, mob: be.mob, left: be.total - be.spawned });
}

// --- Tick -----------------------------------------------------------------------------------------------

let scanTimer = 0;
/**
 * Avance les générateurs proches (à chaque image). Ceux des structures n'ont pas d'entité tant qu'on ne
 * les a pas approchés : on les retrouve dans les plans (donjons, salles des épreuves) toutes les 2 s.
 */
export function tickTrials({ bes, world, player, entities, dt, night = false, rng = Math.random }) {
  if (!bes || !world || !player || !entities) return;
  scanTimer -= dt;
  if (scanTimer <= 0) {
    scanTimer = 2;
    const st = world.generator?.structures, p = player.position, R = 40;
    for (const name of ['donjon', 'epreuves']) {
      for (const plan of st?.find?.(name, p.x - R, p.z - R, p.x + R, p.z + R) ?? []) {
        for (const s of plan.spawners ?? []) {
          const num = world.getBlock(s.x, s.y, s.z);
          if (BLOCK_DEFS[num]?.key !== s.block) continue;
          const be = bes.ensure(s.x, s.y, s.z, num);
          if (be && !be.mob) be.mob = s.mob;
        }
      }
    }
  }
  const ctx = { world, player, entities, rng, night };
  const p = player.position;
  for (const [k, be] of bes.map) {
    if (be.type !== 'generateur' && be.type !== 'epreuve') continue;
    const [x, y, z] = k.split(',').map(Number);
    if (Math.abs(p.x - x) > 64 || Math.abs(p.z - z) > 64) continue;
    const want = be.type === 'generateur' ? 'generateur_creatures' : 'generateur_epreuves';
    if (key(world.getBlock(x, y, z)) !== want) continue;
    if (be.type === 'generateur') tickSpawner(ctx, be, x, y, z, dt);
    else tickTrial(ctx, be, x, y, z, dt);
  }
}

// --- Pose et formes --------------------------------------------------------------------------------------

// Les trois blocs occupent tout leur cube (la cage et la grille ne laissent rien passer).
const FULL = () => [[0, 0, 0, 1, 1, 1]];
for (const model of ['spawner', 'trial_spawner', 'vault']) registerShape(model, { collision: FULL, selection: FULL });
resetShapeCache();
// Coffre-fort : la porte vers le joueur.
registerPlacement('vault', (ctx) => [{ x: ctx.x, y: ctx.y, z: ctx.z, num: withState(ctx.num, { facing: OPPOSITE[lookFacing(ctx.yaw)] }) }]);

// --- Clic droit ---------------------------------------------------------------------------------------------

// Œuf d'apparition sur un générateur de créatures : il change d'espèce.
registerUse('generateur_creatures', ({ player, x, y, z, num }) => {
  const s = player?.selectedStack;
  const egg = s ? getItem(s.id) : null;
  if (egg?.kind !== 'spawn_egg' || !SPECIES[egg.spawns]) return false;
  const be = player.blockEntities?.ensure(x, y, z, num);
  if (!be) return false;
  be.mob = egg.spawns;
  be.delay = 1.5;
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  events.emit('spawner:egg', { x, y, z, mob: egg.spawns });
  return true;
});

/** Ouvre le coffre-fort en (x, y, z) avec la clé tenue ; rend true si l'action a eu lieu (même refusée). */
export function openVault({ world, player, x, y, z, num, rng = Math.random }) {
  const st = BLOCK_DEFS[num].state;
  const be = player.blockEntities?.ensure(x, y, z, num);
  const s = player.selectedStack;
  const want = st.funeste ? 'cle_epreuves_funeste' : 'cle_epreuves';
  if (!be || be.opened || st.etat !== 'ferme') { events.emit('vault:locked', { x, y, z, funeste: !!st.funeste, empty: true }); return true; }
  if (s?.id !== want) { events.emit('vault:locked', { x, y, z, funeste: !!st.funeste, empty: false }); return true; }
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  be.opened = true;
  be.loot = vaultLoot(!!st.funeste, rng);
  be.timer = 1.1; // la clé tourne avant que la porte ne s'ouvre
  world.setBlock(x, y, z, withState(num, { etat: 'ouvert' }));
  events.emit('vault:unlock', { x, y, z, funeste: !!st.funeste, facing: st.facing });
  return true;
}
registerUse('coffre_fort', (ctx) => openVault(ctx));

/** Les coffres-forts ouverts éjectent leur butin objet par objet (à chaque image). */
export function tickVaults({ bes, world, entities, dt, rng = Math.random }) {
  if (!bes || !world || !entities) return;
  for (const [k, be] of bes.map) {
    if (be.type !== 'coffre_fort' || !be.loot) continue;
    be.timer = (be.timer ?? 0) - dt;
    if (be.timer > 0) continue;
    const [x, y, z] = k.split(',').map(Number);
    const num = world.getBlock(x, y, z);
    if (key(num) !== 'coffre_fort') { be.loot = null; continue; }
    const st = BLOCK_DEFS[num].state;
    const next = be.loot.shift();
    if (next) {
      be.timer = 0.5;
      const [fx, fz] = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }[st.facing] ?? [0, -1];
      const side = (rng() - 0.5) * 1.2;
      const vel = { x: fx * 2.4 - fz * side, y: 3.4, z: fz * 2.4 + fx * side };
      entities.spawnItem(x + 0.5 + fx * 0.55, y + 0.55, z + 0.5 + fz * 0.55, next, { velocity: vel, pickupDelay: 0.6 });
      events.emit('vault:eject', { x, y, z, id: next.id, funeste: !!st.funeste, facing: st.facing, vx: vel.x, vy: vel.y, vz: vel.z });
      continue;
    }
    be.loot = null;
    world.setBlock(x, y, z, withState(num, { etat: 'vide' }));
    events.emit('vault:empty', { x, y, z, funeste: !!st.funeste });
  }
}

