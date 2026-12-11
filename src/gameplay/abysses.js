// Άβυσσος : la Conque du Léviathan, l'autel de la Fosse, les oursins, les messages de la dimension.
//
//   - Arrivée : un message rappelle que la Perle abyssale fait respirer et que la Fosse est au nord.
//   - Conque du Léviathan posée (clic droit) sur l'autel abyssal, au fond de la Fosse : la fosse tremble
//     (SUMMON_TICKS), puis le Léviathan remonte des profondeurs en spirale autour de l'autel
//     (ai-abysses.js : état 'emerge', intouchable), rugit et attaque. Un seul à la fois.
//   - Victoire : Cœur du Léviathan (clé de la dimension suivante), écailles, perles, cristaux.
//   - Oursins : leurs piquants blessent qui les touche (2 dégâts par seconde).
import { registerItemUse } from './itemUse.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';
import { ENTITY_TICKERS } from '../entity/hooks.js';
import { AUTEL, FOSSE } from '../world/AbyssGenerator.js';
import { AUTEL_HINT } from '../entity/ai-abysses.js';
import { t } from '../i18n.js';

export const SUMMON_TICKS = 80;   // 4 s de tremblement entre la Conque et l'émergence
const URCHIN_EVERY = 20;

Object.assign(AUTEL_HINT, { x: AUTEL.x + 0.5, y: AUTEL.y, z: AUTEL.z + 0.5 });

const say = (text, kind = 'info') => events.emit('abysses:message', { text, kind });

/** Invocation en cours : { left, world } ou null. */
let summoning = null;
export const summonState = () => summoning;
export function resetAbysses() { summoning = null; lastDim = null; }

let managerRef = null;
let lastDim = null;

/** Lance l'invocation (la Conque posée sur l'autel en x, y, z). Rend false si c'est impossible. */
export function startSummon(world, x, y, z, manager = managerRef) {
  if (summoning) return false;
  if (manager?.mobs?.some((m) => m.base?.leviathan && m.alive)) return false;
  summoning = { left: SUMMON_TICKS, world, x: x + 0.5, y: y + 1, z: z + 0.5 };
  events.emit('abysses:summon', { x: x + 0.5, y: y + 1, z: z + 0.5, delay: SUMMON_TICKS / 20 });
  say(t('abysses.summon'), 'warn');
  return true;
}

registerItemUse({ key: 'conque_leviathan' }, ({ player, target }) => {
  if (!target || target.id !== BLOCK.AUTEL_ABYSSAL) return false;
  const world = player.world;
  if (world?.dimension?.id !== 'abysses') return false;
  const { x, y, z } = target.pos;
  if (!startSummon(world, x, y, z)) { say(t('abysses.already'), 'warn'); return true; }
  if (!player.creative && player.mode !== 'creatif') player.inventory?.removeFrom?.(player.selected ?? 0, 1);
  return true;
});

/** Le Léviathan sort de la fosse : on l'installe dans l'eau, à côté de l'autel, en état d'émergence. */
export function spawnLeviathan(m, c) {
  const spots = [[0, -16], [16, 0], [0, 16], [-16, 0], [11, 11], [-11, -11], [11, -11], [-11, 11]];
  for (const [dx, dz] of spots) {
    const mob = m.trySpawn('leviathan', c.x + dx, c.y + 4, c.z + dz);
    if (!mob) continue;
    mob.levState = 'emerge';
    mob.emergeFrom = { x: c.x, y: c.y + 2, z: c.z };
    if (m.player) mob.target = m.player;
    events.emit('abysses:boss', { mob, phase: 1, x: mob.position.x, y: mob.position.y, z: mob.position.z });
    return mob;
  }
  return null;
}

function tickAbysses(m) {
  managerRef = m;
  const dim = m.world?.dimension?.id ?? null;
  if (dim !== lastDim) {
    if (dim === 'abysses' && lastDim !== null) {
      const p = m.player?.position;
      const d = p ? Math.round(Math.hypot(FOSSE.x - p.x, FOSSE.z - p.z)) : 400;
      say(t('abysses.arrival').replace('{d}', d));
    }
    lastDim = dim;
  }
  if (dim !== 'abysses') { summoning = null; return; }
  if (summoning) {
    if (summoning.world !== m.world) summoning = null;
    else if (--summoning.left <= 0) {
      const c = summoning;
      summoning = null;
      if (spawnLeviathan(m, c)) say(t('abysses.emerge'), 'warn');
    }
  }
  // Oursins : piquants au contact (pieds ou corps dans la case).
  const pl = m.player;
  if (pl && !pl.dead && pl.mode === 'survie' && (m.tickCount ?? 0) % URCHIN_EVERY === 0 && BLOCK.OURSIN !== undefined) {
    const p = pl.position, w = (pl.width ?? 0.6) / 2;
    let hit = false;
    for (const dx of [-w, w]) for (const dz of [-w, w]) for (const dy of [0.1, 1]) {
      if (m.world.getBlock(Math.floor(p.x + dx), Math.floor(p.y + dy), Math.floor(p.z + dz)) === BLOCK.OURSIN) hit = true;
    }
    if (hit) pl.vitals?.damage?.(2, 'oursin');
  }
}
ENTITY_TICKERS.push(tickAbysses);

events.on('abysses:boss', (e) => { if (e.phase === 2) say(t('abysses.phase2'), 'warn'); });
events.on('abysses:trap', () => say(t('abysses.trap'), 'warn'));
events.on('abysses:colossus_wake', () => say(t('abysses.colossus'), 'warn'));
events.on('mob:death', (e) => {
  if (e.type !== 'leviathan') return;
  events.emit('abysses:victory', { x: e.x, y: e.y, z: e.z });
  say(t('abysses.victory'));
});
