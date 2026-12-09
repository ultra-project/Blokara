// Créatures du lot 6e : nuageons, golem de cuivre, gélisoufre, flétrisseur.
//  - Spectre desséché (bloc) : au contact de l'eau, il se gorge par stades puis éclôt en nuageonnet.
//  - Nuageonnet : nourri de boules de neige, il grandit plus vite et suit son ami ; adulte, c'est un nuageon.
//  - Nuageon : harnais (clic droit) pour le monter, cisailles pour le lui ôter ; boule de neige : il guérit.
//  - Golem de cuivre : une citrouille sculptée posée sur un bloc de cuivre le fait naître. Il s'oxyde (neuf,
//    terni, vert-de-gris, patiné) puis peut se figer en statue ; la hache le décape d'un stade (et réveille la
//    statue), l'alvéole de miel le cire.
//  - Gélisoufre : un bloc tendu (clic droit), il l'avale ; accroupi la main vide, on le reprend. Il apparaît
//    près du soufre, sous terre.
//  - Flétrisseur : trois crânes de flétri en main, clic droit sur le haut d'un T de quatre blocs de sable ou
//    de terre des âmes. Crânes explosifs qui flétrissent (bleus : plus lents, plus forts) ; renforts à mi-vie.
import { ENTITY_TICKERS, ENTITY_RENDERERS, MOB_INTERACTIONS } from '../entity/hooks.js';
import { findGround } from '../entity/ai.js';
import { canStandAt } from '../entity/spawning.js';
import {
  CLOUD_GROW_TICKS, OX_STAGES, canAbsorb, setAbsorbed, guardSpot,
} from '../entity/ai-merveilles.js';
import { buildModel, disposeModel } from '../entity/models.js';
import { BLOCK, BLOCK_DEFS, BASES, withState } from '../world/blocks.js';
import { registerRandomTick } from '../world/behaviors.js';
import { registerItemUse } from './itemUse.js';
import { getItem } from '../items/items.js';
import { events } from '../events.js';

export const SNOWBALL_GROWTH = 0.1;          // une boule de neige : 10 % de la croissance
export const OX_CHANCE = 1 / 900;            // par seconde : un stade d'oxydation en 15 minutes en moyenne
export const STATUE_CHANCE = 1 / 600;        // par seconde, une fois patiné
export const SKULL_SPEED = 12;
export const BLUE_SKULL_SPEED = 6.5;
export const SKULL_DAMAGE = 8;
export const SKULL_WITHER = 10;              // secondes de flétrissement
export const SULFUR_CAP = 3;

const creative = (pl) => !!(pl?.creative || pl?.mode === 'creatif');
const keyOf = (num) => BLOCK_DEFS[num]?.key;
const SOUL = new Set(['sable_ames', 'terre_ames']);
const COPPER_BASE = new Set(['bloc_cuivre', 'bloc_cuivre_cire']);

let managerRef = null;
let skulls = [];                             // { x, y, z, px, py, pz, vx, vy, vz, blue, owner, ticks, model }

function consume(m, player, n = 1) {
  if (creative(player)) return;
  if (n === 1) { m.consumeHeld(player); return; }
  player.inventory?.removeFrom?.(player.selected, n);
}

function dropAt(m, mob, id, count = 1, extra = null) {
  const p = mob.position;
  m.spawnItem(p.x, p.y + 0.5, p.z, { ...(extra ?? {}), id, count });
}

// --- Spectre desséché ------------------------------------------------------------------------------------------

const DIRS6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const isWater = (num) => keyOf(num) === 'eau' || BLOCK_DEFS[num]?.state?.waterlogged === true;

/** Tick aléatoire du spectre desséché : il se gorge d'eau (stade 0 → 3) puis éclôt ; à sec, il se rétracte. */
export function hydrateTick(world, x, y, z, num, rng = Math.random, m = managerRef) {
  const d = BLOCK_DEFS[num];
  const stage = Number(d?.state?.eau ?? 0);
  const wet = DIRS6.some(([dx, dy, dz]) => isWater(world.getBlock(x + dx, y + dy, z + dz)));
  if (!wet) {
    if (stage > 0 && rng() < 0.3) world.setBlock(x, y, z, withState(num, { eau: stage - 1 }));
    return null;
  }
  if (stage < 2) {
    const next = withState(num, { eau: stage + 1 });
    world.setBlock(x, y, z, next);
    events.emit('spectre:hydrate', { x: x + 0.5, y: y + 0.5, z: z + 0.5, stage: stage + 1 });
    return 'stage';
  }
  // Éclosion : le bloc se change en petit nuage.
  world.setBlock(x, y, z, BLOCK.AIR ?? 0);
  events.emit('nuageonnet:birth', { x: x + 0.5, y: y + 0.5, z: z + 0.5 });
  const baby = m?.spawnMob?.('nuageonnet', x + 0.5, y + 0.05, z + 0.5);
  if (baby) baby.pop = 1;
  return baby ?? 'hatched';
}

registerRandomTick('spectre_desseche', ({ world, x, y, z, num, rng }) => hydrateTick(world, x, y, z, num, rng));

// --- Nuageons ----------------------------------------------------------------------------------------------------

/** Le nuageonnet devient nuageon. */
export function growCloud(m, baby) {
  const p = baby.position;
  const big = m.spawnMob('nuageon', p.x, p.y - 1.3, p.z, { yaw: baby.yaw });
  if (!big) return null;
  if (baby.name) big.name = baby.name;
  big.pop = 1;
  baby.removed = true;
  baby.looted = true;
  events.emit('nuageon:grow', { mob: big, x: p.x, y: p.y + 0.5, z: p.z });
  return big;
}

function tickClouds(m) {
  for (const c of m.mobs) {
    if (!c.alive || c.type !== 'nuageonnet') continue;
    if (++c.growth >= CLOUD_GROW_TICKS) growCloud(m, c);
  }
}

// --- Golem de cuivre ---------------------------------------------------------------------------------------------

/** Une citrouille sculptée posée sur un bloc de cuivre : les deux blocs deviennent un golem de cuivre. */
export function tryBuildGolem(m, world, x, y, z, yaw = 0) {
  if (keyOf(world.getBlock(x, y, z)) !== 'citrouille_sculptee') return null;
  const below = keyOf(world.getBlock(x, y - 1, z));
  if (!COPPER_BASE.has(below)) return null;
  world.setBlock(x, y, z, 0);
  world.setBlock(x, y - 1, z, 0);
  const g = m.spawnMob('golem_cuivre', x + 0.5, y - 1, z + 0.5, { yaw });
  if (!g) return null;
  g.waxed = below === 'bloc_cuivre_cire';
  g.pop = 1;
  events.emit('golem:build', { mob: g, x: x + 0.5, y: y - 1, z: z + 0.5 });
  return g;
}

events.on('block:place', (e) => {
  const m = managerRef;
  if (!m || e.by !== 'player' || keyOf(e.num) !== 'citrouille_sculptee') return;
  const world = e.world ?? m.world;
  const pl = m.player;
  const yaw = pl ? Math.atan2(pl.position.x - (e.x + 0.5), pl.position.z - (e.z + 0.5)) : 0;
  tryBuildGolem(m, world, e.x, e.y, e.z, yaw);
});

function tickGolems(m) {
  if (m.tickCount % 20 !== 0) return;
  for (const g of m.mobs) {
    if (!g.alive || !g.base.copperGolem || g.waxed || g.statue) continue;
    if (g.ox < 3) {
      if (m.rng() < OX_CHANCE) {
        g.ox++;
        events.emit('golem:oxidize', { mob: g, x: g.position.x, y: g.position.y, z: g.position.z, stage: g.ox });
      }
    } else if (m.rng() < STATUE_CHANCE) freezeGolem(g);
  }
}

export function freezeGolem(g) {
  g.statue = true;
  g.stopNav?.();
  g.carry && g.ctx?.spawnItem?.(g.position.x, g.position.y + 0.6, g.position.z, g.carry);
  g.carry = null;
  events.emit('golem:statue', { mob: g, x: g.position.x, y: g.position.y, z: g.position.z });
}

// --- Gélisoufre : apparitions près du soufre ----------------------------------------------------------------------

function tickSulfur(m) {
  if (m.tickCount % 200 !== 100 || !m.spawning) return;
  const pl = m.player;
  if (!pl || pl.dead || pl.position.y > 40 || m.inNether || m.inElise) return;
  const p = pl.position;
  let near = 0;
  for (const s of m.mobs) if (s.alive && s.base.sulfur && s.position.distanceToSquared(p) < 64 * 64) near++;
  if (near >= SULFUR_CAP) return;
  const r = m.reader;
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(p.x + (m.rng() - 0.5) * 40), z = Math.floor(p.z + (m.rng() - 0.5) * 40);
    if (Math.hypot(x - p.x, z - p.z) < 10 || !r.ready(x, z)) continue;
    const y = findGround(r, x, Math.floor(p.y), z, 1, 8, 8);
    if (y === null || !keyOf(r.get(x, y - 1, z))?.startsWith('soufre') || !canStandAt(r, x, y, z, 1)) continue;
    const s = m.spawnMob('gelisoufre', x + 0.5, y, z + 0.5);
    if (s) events.emit('gelisoufre:spawn', { mob: s, x: x + 0.5, y, z: z + 0.5 });
    return;
  }
}

// --- Flétrisseur ----------------------------------------------------------------------------------------------------

/**
 * T de quatre blocs des âmes dont le haut contient (x, y, z), trois cases d'air au-dessus de la barre :
 * { x, y, z, ax, az } (centre de la barre, axe de la barre), ou null.
 */
export function findWitherFrame(world, x, y, z) {
  const soul = (bx, by, bz) => SOUL.has(keyOf(world.getBlock(bx, by, bz)));
  const air = (bx, by, bz) => { const k = world.getBlock(bx, by, bz); return k === 0 || BLOCK_DEFS[k]?.replaceable; };
  if (!soul(x, y, z)) return null;
  for (const [ax, az] of [[1, 0], [0, 1]]) {
    for (const o of [-1, 0, 1]) {
      const cx = x - o * ax, cz = z - o * az;
      let ok = soul(cx, y - 1, cz);
      for (let k = -1; k <= 1 && ok; k++) ok = soul(cx + k * ax, y, cz + k * az) && air(cx + k * ax, y + 1, cz + k * az);
      if (ok) return { x: cx, y, z: cz, ax, az };
    }
  }
  return null;
}

/** Éveille le flétrisseur sur le T trouvé : les blocs des âmes disparaissent, le boss commence sa charge. */
export function summonWither(m, world, frame) {
  const { x, y, z, ax, az } = frame;
  for (let k = -1; k <= 1; k++) world.setBlock(x + k * ax, y, z + k * az, 0);
  world.setBlock(x, y - 1, z, 0);
  events.emit('fletri:summon', { x: x + 0.5, y, z: z + 0.5, ax, az });
  const w = m.spawnMob('fletrisseur', x + 0.5, y - 1, z + 0.5);
  if (!w) return null;
  w.birthY = y - 1;
  w.hp = 1;
  return w;
}

registerItemUse({ key: 'crane_fletri' }, ({ player, target }) => {
  const m = player?.entities ?? managerRef;
  if (!m || !target || player.sneaking) return false;
  const frame = findWitherFrame(player.world, target.pos.x, target.pos.y, target.pos.z);
  if (!frame) return false;
  const have = player.selectedStack?.count ?? 0;
  if (!creative(player) && have < 3) {
    m.message?.('Il faut trois crânes de flétri en main pour éveiller le flétrisseur.', 'warn');
    return true;
  }
  consume(m, player, 3);
  summonWither(m, player.world, frame);
  return true;
});

/** À mi-vie : trois squelettes flétris surgissent autour de la cible du flétrisseur. */
function summonGuards(w) {
  const m = managerRef, t = w.target ?? m?.player;
  if (!m || !t) return [];
  const out = [];
  for (let i = 0; i < 3; i++) {
    const s = guardSpot(m.reader, t.position.x, t.position.y, t.position.z, m.rng);
    if (!s) continue;
    const g = m.spawnMob('squelette_fletri', s.x, s.y, s.z);
    if (!g) continue;
    g.target = t;
    events.emit('fletri:guard', { mob: g, x: s.x, y: s.y, z: s.z });
    out.push(g);
  }
  return out;
}

// Crânes tirés : projectiles explosifs.
events.on('fletri:shoot', (e) => {
  const m = managerRef;
  if (!m) return;
  const dx = e.tx - e.x, dy = e.ty - e.y, dz = e.tz - e.z, len = Math.hypot(dx, dy, dz) || 1;
  const sp = e.blue ? BLUE_SKULL_SPEED : SKULL_SPEED;
  const s = { x: e.x, y: e.y, z: e.z, px: e.x, py: e.y, pz: e.z, vx: dx / len * sp, vy: dy / len * sp, vz: dz / len * sp, blue: !!e.blue, owner: e.mob, ticks: 0, model: null, manager: m };
  skulls.push(s);
});

function skullImpact(m, s, hitPlayer, hitMob) {
  s.dead = true;
  const owner = s.owner;
  if (hitPlayer) {
    m.hurtPlayer(owner, s.blue ? SKULL_DAMAGE + 4 : SKULL_DAMAGE, 'fletrissement', s.vx, s.vz);
    m.applyWither(s.blue ? SKULL_WITHER * 2 : SKULL_WITHER);
  }
  if (hitMob) hitMob.hurt(s.blue ? SKULL_DAMAGE + 4 : SKULL_DAMAGE, { x: s.vx, z: s.vz }, { attacker: owner, knockback: 0.6 });
  events.emit('fletri:skull-hit', { x: s.x, y: s.y, z: s.z, blue: s.blue });
  m.explode(s.x, s.y, s.z, s.blue ? 1.6 : 1, { source: owner, breakBlocks: true });
}

const SOLID_AT = (m, x, y, z) => !!BLOCK_DEFS[m.reader.get(Math.floor(x), Math.floor(y), Math.floor(z))]?.solid;

function tickSkulls(m) {
  if (!skulls.length) return;
  const pl = m.player;
  for (const s of skulls) {
    if (s.dead) continue;
    if (s.manager !== m) { s.dead = true; continue; }
    s.px = s.x; s.py = s.y; s.pz = s.z;
    s.ticks++;
    if (s.ticks % 2 === 0) events.emit('fletri:skull-trail', { x: s.x, y: s.y, z: s.z, blue: s.blue });
    const steps = 4;
    for (let k = 0; k < steps && !s.dead; k++) {
      s.x += s.vx / 20 / steps; s.y += s.vy / 20 / steps; s.z += s.vz / 20 / steps;
      if (pl && !pl.dead && pl.mode === 'survie') {
        const q = pl.position;
        if (Math.abs(s.x - q.x) < 0.55 && Math.abs(s.z - q.z) < 0.55 && s.y > q.y - 0.2 && s.y < q.y + 2) { skullImpact(m, s, true, null); break; }
      }
      for (const o of m.mobs) {
        if (o === s.owner || !o.alive || o.base.wither) continue;
        const hw = o.spec.width / 2 + 0.2, q = o.position;
        if (Math.abs(s.x - q.x) < hw && Math.abs(s.z - q.z) < hw && s.y > q.y - 0.2 && s.y < q.y + o.spec.height + 0.2) { skullImpact(m, s, false, o); break; }
      }
      if (!s.dead && SOLID_AT(m, s.x, s.y, s.z)) skullImpact(m, s, false, null);
    }
    if (s.ticks > 160) s.dead = true;
  }
  for (const s of skulls) if (s.dead && s.model) { disposeModel(s.model); s.model = null; }
  skulls = skulls.filter((s) => !s.dead);
}

/** Rendu des crânes en vol : un petit crâne noir (ou bleu) tourné vers sa course. */
function renderSkulls(m, alpha) {
  for (const s of skulls) {
    if (s.dead) continue;
    if (!s.model && m.scene) {
      s.model = buildModel('crane_fletrisseur', s.blue ? 'bleu' : '');
      m.group.add(s.model.group);
    }
    if (!s.model) continue;
    const g = s.model.group;
    g.position.set(s.px + (s.x - s.px) * alpha, s.py + (s.y - s.py) * alpha - 0.2, s.pz + (s.z - s.pz) * alpha);
    g.rotation.set(0, Math.atan2(s.vx, s.vz), 0);
  }
}

export const pendingSkulls = () => skulls.filter((s) => !s.dead);
export function clearSkulls() {
  for (const s of skulls) if (s.model) disposeModel(s.model);
  skulls = [];
}

events.on('mob:death', (e) => {
  const m = managerRef, mob = e.mob;
  if (!m || !mob) return;
  if (mob.base.wither) events.emit('fletri:death', { mob, x: e.x, y: e.y + mob.spec.height * 0.5, z: e.z });
  if (mob.base.copperGolem && mob.carry) { dropAt(m, mob, mob.carry.id, mob.carry.count, mob.carry); mob.carry = null; }
  if (mob.base.sulfur && mob.absorbed) { dropAt(m, mob, mob.absorbed, 1); mob.absorbed = null; }
});

// --- Gestes du joueur -----------------------------------------------------------------------------------------------

// En tête : le harnais et les cisailles du nuageon passent avant « monter sur une monture sellée ».
MOB_INTERACTIONS.unshift(({ manager: m, mob, player, held }) => {
  managerRef = m;
  const p = mob.position, h = mob.spec.height;
  const item = getItem(held);
  // Nuageons.
  if (mob.base.cloud) {
    if (held === 'boule_neige') {
      if (mob.type === 'nuageonnet') {
        mob.growth += Math.round(CLOUD_GROW_TICKS * SNOWBALL_GROWTH);
        mob.friend = true;
        mob.happy = 40;
        consume(m, player);
        events.emit('nuageon:feed', { mob, x: p.x, y: p.y + h * 0.5, z: p.z, w: mob.spec.width });
        if (mob.growth >= CLOUD_GROW_TICKS) growCloud(m, mob);
        return true;
      }
      if (mob.hp >= mob.maxHp) return false;
      mob.hp = Math.min(mob.maxHp, mob.hp + 4);
      mob.happy = 40;
      consume(m, player);
      events.emit('nuageon:feed', { mob, x: p.x, y: p.y + h * 0.5, z: p.z, w: mob.spec.width });
      return true;
    }
    if (mob.type === 'nuageon' && held === 'harnais' && !mob.saddled) {
      mob.saddled = true;
      consume(m, player);
      events.emit('nuageon:harness', { mob, x: p.x, y: p.y + h, z: p.z, w: mob.spec.width });
      return true;
    }
    if (mob.type === 'nuageon' && held === 'cisailles' && mob.saddled && !mob.rider) {
      mob.saddled = false;
      dropAt(m, mob, 'harnais');
      events.emit('nuageon:unharness', { mob, x: p.x, y: p.y + h, z: p.z, w: mob.spec.width });
      return true;
    }
    return false;
  }
  // Golem de cuivre.
  if (mob.base.copperGolem) {
    if (item?.tool?.type === 'hache' && (mob.waxed || mob.ox > 0 || mob.statue)) {
      if (mob.waxed) mob.waxed = false;
      else mob.ox = Math.max(0, mob.ox - 1);
      if (mob.statue) { mob.statue = false; mob.pop = 1; }
      if (!creative(player)) player.useDurability?.(player.selected, 1);
      events.emit('golem:scrape', { mob, x: p.x, y: p.y + h * 0.5, z: p.z, stage: mob.ox });
      return true;
    }
    if (held === 'alveole_miel' && !mob.waxed) {
      mob.waxed = true;
      consume(m, player);
      events.emit('golem:wax', { mob, x: p.x, y: p.y + h * 0.5, z: p.z });
      return true;
    }
    return false;
  }
  // Gélisoufre.
  if (mob.base.sulfur) {
    if (!held && player.sneaking && mob.absorbed) {
      dropAt(m, mob, mob.absorbed, 1);
      const was = mob.absorbed;
      setAbsorbed(mob, null);
      events.emit('gelisoufre:eject', { mob, x: p.x, y: p.y + 0.5, z: p.z, key: was });
      return true;
    }
    const key = held && !mob.absorbed ? canAbsorb(held) : null;
    if (key) {
      setAbsorbed(mob, key);
      consume(m, player);
      mob.squash = 1;
      events.emit('gelisoufre:absorb', { mob, x: p.x, y: p.y + 0.5, z: p.z, key, kind: mob.absorbKind, num: BASES[key]?.first });
      return true;
    }
  }
  return false;
});

// --- Tick ----------------------------------------------------------------------------------------------------------

export function tickMerveilles(m) {
  managerRef = m;
  m.summonWitherGuards ??= summonGuards;
  tickClouds(m);
  tickGolems(m);
  tickSulfur(m);
  tickSkulls(m);
  for (const g of m.mobs) if (g.actTicks > 0) g.actTicks--;
}

ENTITY_TICKERS.push(tickMerveilles);
ENTITY_RENDERERS.push(renderSkulls);

export { OX_STAGES };
