// Ιωάννα : les neuf clés, la Grande Diva et les créatures gentilles.
//
//   - Clé d'un biome posée (clic droit) sur le socle de son biome, sur la Scène centrale : le socle se
//     remplit (socle_cle_<biome>, une clé en 3D tourne au-dessus, render/ioannaFX.js). Le socle de chaque
//     biome est celui qui pointe vers lui (SOCLES, dans l'ordre des biomes autour de la Scène).
//   - Neuf socles remplis : les clés chantent l'une après l'autre (SUMMON_TICKS), puis la Grande Diva
//     entre en scène au centre. À sa mort, les socles se vident : il faudra neuf autres clés pour la revoir.
//   - Créatures gentilles (clic droit) :
//       ancien amour  « thank u, next » : une leçon (amour, patience, douleur) et un cadeau, puis il s'en va ;
//       Clémentine   confie un fragment de souvenir (une fois) ;
//       Nonna        nourrit le joueur, une fois par jour et par grand-mère (« Mangia ! ») ;
//       bulle        éclate et fait flotter le joueur (Plume), comme Glinda qui descend dans sa bulle.
import { registerItemUse } from './itemUse.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';
import { MOB_INTERACTIONS, ENTITY_TICKERS } from '../entity/hooks.js';
import { IOANNA_BIOMES, SOCLES, SCENE_Y } from '../world/IoannaGenerator.js';
import { t } from '../i18n.js';

export const SUMMON_TICKS = 110;            // 5,5 s de cérémonie entre la neuvième clé et l'entrée de la Diva
export const STAGE_CENTER = { x: 0.5, y: SCENE_Y + 1, z: 0.5 };
const NONNA_COOLDOWN = 30 * 60 * 20;        // un repas par jour de jeu (30 min)
const EX_LESSONS = [
  { lesson: 'l’amour', gift: { id: 'colorant_rose', count: 2 } },
  { lesson: 'la patience', gift: { id: 'livre', count: 1 } },
  { lesson: 'la douleur', gift: { id: 'lingot_or', count: 1 } },
];

const say = (text, kind = 'info') => events.emit('ioanna:message', { text, kind });
const socleNum = (biome) => BLOCK[`SOCLE_CLE_${biome.toUpperCase()}`];
const FILLED = new Set(IOANNA_BIOMES.map(socleNum));

/** État de la cérémonie : { left (ticks), world } ou null. */
let summoning = null;
export const summonState = () => summoning;
export function resetIoanna() { summoning = null; }

/** Socle de la Scène le plus proche de (x, z) : { biome, x, y, z }, ou null au-delà d'un bloc. */
export function socleAt(x, z) {
  let best = null, bd = Infinity;
  for (const s of SOCLES) {
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bd) { bd = d; best = s; }
  }
  return bd <= 1 ? best : null;
}

/** Nombre de socles remplis dans `world` (lecture des neuf positions). */
export function filledSocles(world) {
  let n = 0;
  for (const s of SOCLES) if (FILLED.has(world.getBlock(s.x, s.y, s.z))) n++;
  return n;
}

/**
 * Pose la clé `biome` sur le socle visé. Rend { ok, reason, n } : reason 'socle' (pas un socle vide),
 * 'wrong' (ce socle attend une autre clé). Lance la cérémonie quand les neuf sont remplis.
 */
export function placeKey(world, biome, x, y, z) {
  if (world.getBlock(x, y, z) !== BLOCK.SOCLE_CLE) return { ok: false, reason: 'socle' };
  const s = socleAt(x, z);
  if (!s || s.biome !== biome) return { ok: false, reason: 'wrong', expected: s?.biome ?? null };
  world.setBlock(x, y, z, socleNum(biome));
  const n = filledSocles(world);
  events.emit('ioanna:key', { biome, x: x + 0.5, y: y + 1, z: z + 0.5, n });
  if (n >= SOCLES.length && !summoning) {
    summoning = { left: SUMMON_TICKS, world };
    events.emit('ioanna:summon', { ...STAGE_CENTER, ticks: SUMMON_TICKS, socles: SOCLES.map((q) => ({ x: q.x + 0.5, y: q.y + 1, z: q.z + 0.5, biome: q.biome })) });
  }
  return { ok: true, n };
}

/** Vide les neuf socles (après la victoire). */
export function clearSocles(world) {
  for (const s of SOCLES) if (FILLED.has(world.getBlock(s.x, s.y, s.z))) world.setBlock(s.x, s.y, s.z, BLOCK.SOCLE_CLE);
}

for (const biome of IOANNA_BIOMES) {
  registerItemUse({ key: `cle_${biome}` }, ({ player, target }) => {
    if (!target || target.id !== BLOCK.SOCLE_CLE) return false;
    const world = player.world;
    if (world?.dimension?.id !== 'ioanna') return false;
    const { x, y, z } = target.pos;
    const r = placeKey(world, biome, x, y, z);
    if (!r.ok) {
      if (r.reason === 'wrong') say(t('ioanna.wrong_socle'), 'warn');
      return r.reason === 'wrong';
    }
    if (!player.creative && player.mode !== 'creatif') player.inventory?.removeFrom?.(player.selected ?? 0, 1);
    say(t('ioanna.key_placed').replace('{key}', t(`item.cle_${biome}`).replace(/^Clé |\s*Key$/g, '')).replace('{n}', r.n));
    return true;
  });
}

// --- Cérémonie, entrée en scène, rideau ---------------------------------------------------------

function tickIoanna(m) {
  if (!summoning) return;
  if (m.world && summoning.world !== m.world) { summoning = null; return; }
  if (--summoning.left > 0) return;
  summoning = null;
  if (m.boss?.type === 'grande_diva') return;
  const c = STAGE_CENTER;
  const mob = m.trySpawn('grande_diva', c.x, c.y, c.z);
  if (!mob) return;
  if (m.player) { mob.target = m.player; mob.faceToward?.(m.player.position.x - c.x, m.player.position.z - c.z); }
  events.emit('ioanna:boss', { mob, phase: 1, x: c.x, y: c.y, z: c.z });
  say(t('ioanna.summon'), 'warn');
}
ENTITY_TICKERS.push(tickIoanna);

let managerRef = null;
ENTITY_TICKERS.push((m) => { managerRef = m; tickLeaving(m); });

events.on('ioanna:boss', (e) => { if (e.phase === 2) say(t('ioanna.phase2'), 'warn'); });
events.on('ioanna:erase', () => say(t('ioanna.erase'), 'warn'));
events.on('mob:death', (e) => {
  if (e.type !== 'grande_diva') return;
  const world = e.mob?.ctx?.world ?? managerRef?.world;
  if (world?.dimension?.id === 'ioanna') clearSocles(world);
  events.emit('ioanna:victory', { x: e.x, y: e.y, z: e.z });
  say(t('ioanna.victory'));
});

// --- Créatures gentilles -------------------------------------------------------------------------

/** Anciens amours qui s'en vont après leur leçon : disparaissent dans un nuage de cœurs. */
function tickLeaving(m) {
  for (const mob of m.mobs) {
    if (!mob.leaving || !mob.alive) continue;
    if (--mob.leaving > 0) continue;
    const p = mob.position;
    m.particles('heart', p.x, p.y + 1.2, p.z, 8, { speed: 1.2 });
    m.particles('etoile', p.x, p.y + 1, p.z, 10, { speed: 1.6, size: 0.18 });
    mob.removed = true;
  }
}

MOB_INTERACTIONS.push(({ manager: m, mob, player }) => {
  const s = mob.base, p = mob.position, top = p.y + mob.spec.height + 0.2;
  if (s.exLover) {
    if (mob.leaving) return true;
    const k = mob.id % EX_LESSONS.length, { lesson, gift } = EX_LESSONS[k];
    say(`« Tu m’as appris ${lesson}. Merci… et au suivant. »`);
    m.spawnItem(p.x, p.y + 1, p.z, { ...gift });
    m.particles('heart', p.x, top, p.z, 6);
    mob.leaving = 50;          // il salue, puis s'en va
    mob.panicTime = 50;
    events.emit('ioanna:next', { mob, lesson: k, x: p.x, y: p.y, z: p.z });
    return true;
  }
  if (s.memory) {
    if (mob.gave) { say('« Je ne me souviens plus de rien… sauf de neuf écrins, tout au bout des biomes. »'); return true; }
    mob.gave = true;
    say('« Tiens. Garde-le, même si on finit par l’effacer. »');
    m.spawnItem(p.x, p.y + 1, p.z, { id: 'fragment_souvenir', count: 1 });
    m.particles('erase', p.x, top, p.z, 10, { speed: 1, size: 0.14 });
    events.emit('ioanna:memory', { mob, x: p.x, y: p.y, z: p.z });
    return true;
  }
  if (s.nonna) {
    const now = m.tickCount ?? 0;
    if (mob.fedAt !== undefined && now - mob.fedAt < NONNA_COOLDOWN) { say('« Tu as déjà mangé ! … Bon, reviens demain. »'); return true; }
    mob.fedAt = now;
    say('« Mangia, mangia ! Tu es tout maigre. »');
    m.spawnItem(p.x, p.y + 1, p.z, { id: 'cookie', count: 3 });
    if (mob.id % 3 === 0) m.spawnItem(p.x, p.y + 1, p.z, { id: 'gateau', count: 1 });
    m.particles('heart', p.x, top, p.z, 5);
    events.emit('ioanna:nonna', { mob, x: p.x, y: p.y, z: p.z });
    return true;
  }
  if (s.bubble) {
    player.vitals?.addEffect?.('plume', 12);
    player.vitals?.addEffect?.('levitation', 2);
    m.particles('etoile', p.x, p.y + 0.5, p.z, 16, { speed: 2.2, size: 0.18 });
    events.emit('ioanna:pop', { mob, x: p.x, y: p.y + 0.45, z: p.z });
    mob.removed = true;
    return true;
  }
  return false;
});
