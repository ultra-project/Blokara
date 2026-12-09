// Buts et physique des créatures du lot 6e :
//  - nuageon et nuageonnet (nuages vivants) : ils flânent à quelques blocs du sol, s'approchent de qui tient une
//    boule de neige ; le nuageonnet nourri suit son ami. Monté, le nuageon vole où regarde son cavalier
//    (Mob.driveByRider).
//  - golem de cuivre : il prend les objets des coffres de cuivre et les range dans les coffres ordinaires qui
//    en contiennent déjà (sinon dans un coffre vide). Il s'oxyde par stades et finit en statue.
//  - gélisoufre : cube de gelée qui avance par bonds ; le bloc qu'il a avalé change sa physique.
//  - flétrisseur : boss volant à trois crânes (charge bleue, crânes explosifs, armure et ruée à mi-vie).
// Les tirs, l'oxydation lente, la construction et les gestes du joueur sont dans src/gameplay/merveilles.js.
import { Goal, MOVE, LOOK, airBox, floorBelow, findGround } from './ai.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem, maxStack } from '../items/items.js';
import { events } from '../events.js';

// --- Nuageons ------------------------------------------------------------------------------------------------

export const CLOUD_GROW_TICKS = 20 * 60 * 10;   // un nuageonnet devient nuageon en 10 minutes
export const CLOUD_TEMPT_RANGE = 16;

/** Hauteur de vol visée au-dessus du sol : le petit reste bas, le grand plane plus haut. */
const hoverHeight = (m, rng) => (m.type === 'nuageonnet' ? 1.2 + rng() * 1.2 : 2.5 + rng() * 3);

export class CloudGoal extends Goal {
  constructor(mob) { super(mob, 3, MOVE | LOOK); this.timer = 0; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  /** Un point d'air à flâner, à une hauteur raisonnable au-dessus du sol. */
  roam() {
    const m = this.mob, ctx = m.ctx, r = ctx.reader, p = m.position, rng = ctx.rng;
    this.timer = 60 + Math.floor(rng() * 120);
    const home = m.friend && ctx.player && !ctx.player.dead ? ctx.player.position : p;
    for (let i = 0; i < 8; i++) {
      const x = home.x + (rng() - 0.5) * 18, z = home.z + (rng() - 0.5) * 18;
      const floor = floorBelow(r, x, p.y + 4, z, 24);
      const y = (floor ?? p.y - 4) + hoverHeight(m, rng);
      if (!airBox(r, x, y, z, m.spec.width, m.spec.height)) continue;
      m.flyTarget = { x, y, z };
      return;
    }
    m.flyTarget = null;
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position, pl = ctx.player;
    m.flying = true;
    const near = pl && !pl.dead ? Math.hypot(pl.position.x - p.x, pl.position.y - p.y, pl.position.z - p.z) : Infinity;
    // Boule de neige en main : il vient tout près, joyeux, et la regarde.
    if (near < CLOUD_TEMPT_RANGE && ctx.playerHolds === m.base.tempts) {
      const q = pl.position, small = m.type === 'nuageonnet';
      const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1;
      const keep = small ? 1.6 : 3.4;
      m.flyTarget = { x: q.x + dx / d * keep, y: q.y + (small ? 1.4 : 0.4), z: q.z + dz / d * keep };
      m.lookAtEntity(pl);
      m.aiming = true;
      m.faceToward(-dx, -dz);
      m.happy = Math.min(40, (m.happy ?? 0) + 2);
      return;
    }
    m.aiming = false;
    if (m.happy > 0) m.happy--;
    // Harnaché, joueur à côté : il s'arrête et attend son cavalier.
    if (m.saddled && near < 7) {
      m.flyTarget = null;
      m.lookAtEntity(pl);
      return;
    }
    // Nuageonnet nourri : il suit son ami de loin.
    if (m.friend && near > 7 && near < 40) {
      const q = pl.position;
      m.flyTarget = { x: q.x, y: q.y + 2, z: q.z };
      return;
    }
    if (--this.timer <= 0 || !m.flyTarget || m.body.hitWall || p.distanceToSquared(m.flyTarget) < 1) this.roam();
    if (near < 10 && m.age % 40 === 0) m.lookAtEntity(pl);
  }
  stop() { const m = this.mob; m.flyTarget = null; m.aiming = false; }
}

// --- Golem de cuivre ---------------------------------------------------------------------------------------------

export const GOLEM_RANGE = 16;           // blocs (horizontaux) autour du golem où il cherche les coffres
export const GOLEM_CARRY = 16;           // il porte au plus 16 objets à la fois
export const OX_STAGES = ['neuf', 'terni', 'vert_de_gris', 'patine'];
export const OX_SPEED = [1, 0.85, 0.7, 0.55];
const SEARCH_EVERY = 30;
const ACT_TICKS = 14;                    // temps de prendre ou de poser (bras levés)

const isCopperChest = (key) => !!key && key.startsWith('coffre_cuivre');
const isTargetChest = (key) => key === 'coffre' || key === 'coffre_piege' || key === 'tonneau';

/** Coffres à portée du golem dont la clé satisfait `test` : [{ x, y, z, num, key }], du plus proche au plus loin. */
export function chestsAround(m, test, range = GOLEM_RANGE) {
  const r = m.ctx.reader, p = m.position, out = [];
  const cx = Math.floor(p.x), cy = Math.floor(p.y), cz = Math.floor(p.z);
  for (let x = cx - range; x <= cx + range; x++) {
    for (let z = cz - range; z <= cz + range; z++) {
      if (!r.ready(x, z)) continue;
      for (let y = cy - 3; y <= cy + 3; y++) {
        const num = r.get(x, y, z);
        if (!num) continue;
        const key = BLOCK_DEFS[num]?.key;
        if (test(key)) out.push({ x, y, z, num, key, d: (x - cx) ** 2 + (y - cy) ** 2 * 2 + (z - cz) ** 2 });
      }
    }
  }
  return out.sort((a, b) => a.d - b.d);
}

/** Place libre pour `stack` dans ces cases : nombre d'objets que le coffre peut encore recevoir. */
export function roomFor(slots, stack) {
  const max = maxStack(stack.id);
  let room = 0;
  for (const s of slots) {
    if (!s) room += max;
    else if (s.id === stack.id && !s.ench && !s.contents && !s.book) room += Math.max(0, max - s.count);
  }
  return room;
}

/** Range `stack` dans les cases (piles du même objet d'abord). Retourne ce qui reste (ou null). */
export function insertInto(slots, stack) {
  const max = maxStack(stack.id);
  let left = stack.count;
  for (const s of slots) {
    if (left <= 0) break;
    if (s && s.id === stack.id && !s.ench && !s.contents && !s.book && s.count < max) {
      const k = Math.min(left, max - s.count);
      s.count += k; left -= k;
    }
  }
  for (let i = 0; i < slots.length && left > 0; i++) {
    if (slots[i]) continue;
    const k = Math.min(left, max);
    slots[i] = { ...stack, count: k };
    left -= k;
  }
  return left > 0 ? { ...stack, count: left } : null;
}

export class CopperGolemGoal extends Goal {
  constructor(mob) { super(mob, 2, MOVE | LOOK); this.task = null; this.wait = 10; this.skip = new Map(); }
  canStart() { return true; }
  canContinue() { return true; }
  get bes() { return this.mob.ctx.player?.blockEntities ?? this.mob.ctx.blockEntities ?? null; }
  speed() { return this.mob.spec.speed * OX_SPEED[this.mob.ox ?? 0]; }
  skipped(c) { const t = this.skip.get(`${c.x},${c.y},${c.z}`); return t !== undefined && t > this.mob.age; }
  /** Prochaine course : un coffre de cuivre à vider, ou un coffre où poser ce qu'il porte. */
  plan() {
    const m = this.mob, bes = this.bes;
    this.wait = SEARCH_EVERY;
    if (!bes) return;
    if (!m.carry) {
      for (const c of chestsAround(m, isCopperChest)) {
        if (this.skipped(c)) continue;
        const be = bes.ensure(c.x, c.y, c.z, c.num);
        if (be?.slots?.some((s) => s && s.count > 0)) { this.go({ ...c, kind: 'prendre' }); return; }
      }
      return;
    }
    // Il porte quelque chose : un coffre qui contient déjà cet objet, sinon un coffre vide.
    let empty = null;
    for (const c of chestsAround(m, isTargetChest)) {
      if (this.skipped(c)) continue;
      const be = bes.ensure(c.x, c.y, c.z, c.num);
      if (!be?.slots) continue;
      if (be.slots.some((s) => s && s.id === m.carry.id) && roomFor(be.slots, m.carry) > 0) { this.go({ ...c, kind: 'poser' }); return; }
      if (!empty && be.slots.every((s) => !s)) empty = c;
    }
    if (empty) { this.go({ ...empty, kind: 'poser' }); return; }
    // Nulle part où le poser : il le rapporte d'où il vient.
    if (m.source && !this.skipped(m.source)) this.go({ ...m.source, kind: 'rendre' });
  }
  go(task) {
    const m = this.mob;
    this.task = { ...task, ticks: 0 };
    m.navigateTo(task.x, task.y, task.z, this.speed(), 1.6);
  }
  give(task) {
    const m = this.mob, be = this.bes?.ensure(task.x, task.y, task.z, task.num);
    if (!be?.slots || !m.carry) return;
    const before = m.carry.count;
    m.carry = insertInto(be.slots, m.carry);
    const moved = before - (m.carry?.count ?? 0);
    if (moved > 0) {
      events.emit('golem:give', { mob: m, x: task.x + 0.5, y: task.y + 0.9, z: task.z + 0.5, id: m.carry?.id ?? task.id, count: moved, from: this.hands() });
      m.ctx.onContainerChanged?.(task.x, task.y, task.z);
    }
    if (m.carry) this.skip.set(`${task.x},${task.y},${task.z}`, m.age + 200);
    else m.source = null;
  }
  take(task) {
    const m = this.mob, be = this.bes?.ensure(task.x, task.y, task.z, task.num);
    if (!be?.slots) return;
    const i = be.slots.findIndex((s) => s && s.count > 0);
    if (i < 0) return;
    const s = be.slots[i], n = Math.min(GOLEM_CARRY, s.count);
    m.carry = { ...s, count: n };
    s.count -= n;
    if (s.count <= 0) be.slots[i] = null;
    m.source = { x: task.x, y: task.y, z: task.z, num: task.num, key: task.key };
    events.emit('golem:take', { mob: m, x: task.x + 0.5, y: task.y + 0.9, z: task.z + 0.5, id: m.carry.id, count: n, to: this.hands() });
    m.ctx.onContainerChanged?.(task.x, task.y, task.z);
  }
  /** Position des mains (pour les objets qui volent du coffre aux bras). */
  hands() {
    const p = this.mob.position, yaw = this.mob.yaw;
    return { x: p.x + Math.sin(yaw) * 0.3, y: p.y + 0.55, z: p.z + Math.cos(yaw) * 0.3 };
  }
  tick() {
    const m = this.mob;
    if (m.statue) { m.stopNav(); m.lookAt = null; return; }
    if (m.busy > 0) {
      m.busy--;
      m.stopNav();
      return;
    }
    const t = this.task;
    if (!t) {
      if (--this.wait <= 0) this.plan();
      if (!this.task && m.age % 80 === 0 && m.ctx.rng() < 0.5) {
        // Personne à servir : petite promenade.
        const p = m.position, a = m.ctx.rng() * Math.PI * 2;
        m.navigateTo(p.x + Math.cos(a) * 4, p.y, p.z + Math.sin(a) * 4, this.speed() * 0.7);
      }
      return;
    }
    t.ticks++;
    const p = m.position, dx = t.x + 0.5 - p.x, dz = t.z + 0.5 - p.z;
    const close = Math.hypot(dx, dz) < 1.9 && Math.abs(t.y - p.y) < 2.2;
    if (close) {
      m.stopNav();
      m.faceToward(dx, dz);
      m.lookAt = { x: t.x + 0.5, y: t.y + 0.5, z: t.z + 0.5 };
      if (t.kind === 'prendre') this.take(t); else this.give(t);
      m.busy = ACT_TICKS;
      m.actTicks = ACT_TICKS;
      this.task = null;
      this.wait = 6;
      return;
    }
    if (m.nav.failed || t.ticks > 400) {
      this.skip.set(`${t.x},${t.y},${t.z}`, m.age + 300);
      this.task = null;
      this.wait = 10;
      return;
    }
    if (m.nav.done && !m.nav.pending && m.age % 20 === 0) m.navigateTo(t.x, t.y, t.z, this.speed(), 1.6);
  }
  stop() { this.task = null; }
}

// --- Gélisoufre --------------------------------------------------------------------------------------------------

/**
 * Propriétés selon le bloc avalé :
 *   glisse (glace)          frottement presque nul : il file sur sa lancée
 *   balle (bois)            ne se blesse pas des coups : on le frappe comme un ballon, il rebondit sur les murs
 *   lourd (pierre, métal)   ni recul ni flottaison, petits bonds pesants
 *   rebond (slime, miel)    rebondit très haut à chaque chute
 *   plume (laine, feuilles) gravité réduite, longs bonds flottants
 */
export const SULFUR_KINDS = {
  neutre: { gravity: 1, bounce: 0, friction: 0.55, jump: 7.4, speed: 1 },
  glisse: { gravity: 1, bounce: 0, friction: 0.985, jump: 5.2, speed: 0.8 },
  balle: { gravity: 1, bounce: 0.68, friction: 0.9, jump: 6.2, speed: 0.6, kick: true },
  lourd: { gravity: 1.7, bounce: 0, friction: 0.35, jump: 6.4, speed: 0.45, heavy: true },
  rebond: { gravity: 1, bounce: 0.92, friction: 0.7, jump: 9.5, speed: 1 },
  plume: { gravity: 0.3, bounce: 0.2, friction: 0.75, jump: 5.4, speed: 1.1 },
};

/** Famille de propriétés d'un bloc avalé (clé de bloc), ou 'neutre'. */
export function sulfurKind(key) {
  if (!key) return 'neutre';
  const d = BLOCK_DEFS.find((b) => b?.key === key);
  const pat = d?.pattern ?? '';
  if (/slime|miel/.test(key)) return 'rebond';
  if (/glace|neige_tassee/.test(key) || pat === 'ice') return 'glisse';
  if (pat === 'log' || pat === 'planks' || pat === 'stem' || /buche|planches|bois/.test(key)) return 'balle';
  if (pat === 'wool' || pat === 'leaves' || /laine|feuilles/.test(key)) return 'plume';
  if (/stone|cobble|deepslate|metal|ore|obsidian|bricks|polished|blackstone|basalt|sandstone/.test(pat) || /pierre|fer|or|cuivre|roche/.test(key)) return 'lourd';
  return 'neutre';
}

/** Un bloc que le gélisoufre peut avaler : un bloc plein (pas une plante, une porte, un liquide). */
export function canAbsorb(itemKey) {
  const it = getItem(itemKey);
  if (it?.kind !== 'block' || typeof it.block !== 'number') return null;
  const d = BLOCK_DEFS[it.block];
  if (!d || !d.solid || d.layer === 'cutout' || (d.layer === 'translucent' && d.pattern !== 'ice')) return null;
  if (d.model && d.model !== 'cube' && d.model !== 'carved') return null;
  return d.key;
}

/** Le gélisoufre avale le bloc `key` (ou le rend : null). */
export function setAbsorbed(m, key) {
  m.absorbed = key || null;
  m.absorbKind = sulfurKind(m.absorbed);
}

export class SulfurGoal extends Goal {
  constructor(mob) { super(mob, 4, MOVE | LOOK); this.heading = 0; this.turnAt = 0; this.idle = false; }
  canStart() { return true; }
  canContinue() { return true; }
  tick() {
    const m = this.mob, rng = m.ctx.rng, k = SULFUR_KINDS[m.absorbKind ?? 'neutre'];
    m.preV = { x: m.body.velocity.x, y: m.body.velocity.y, z: m.body.velocity.z };
    if (m.age >= this.turnAt) {
      this.turnAt = m.age + 50 + Math.floor(rng() * 110);
      this.heading = rng() * Math.PI * 2;
      this.idle = rng() < (k.kick ? 0.75 : 0.35);
    }
    if (this.idle) return;
    m.steer(Math.sin(this.heading), Math.cos(this.heading), m.spec.speed * k.speed);
  }
}

/**
 * Physique du gélisoufre (remplace la marche) : bonds dont la hauteur, le frottement, la gravité et le rebond
 * dépendent du bloc avalé. Appelée par Mob.simulate avant `body.step`.
 */
export function sulfurPhysics(m) {
  const b = m.body, v = b.velocity, mv = m.move, k = SULFUR_KINDS[m.absorbKind ?? 'neutre'];
  b.gravityScale = k.gravity;
  b.bounce = k.bounce;
  b.floats = !k.heavy;
  const stunned = m.hurtTime > 0.3;
  if (b.onGround) {
    v.x *= k.friction; v.z *= k.friction;
    if (m.hopCooldown > 0) m.hopCooldown--;
    else if (mv.speed > 0 && !stunned) {
      v.x += mv.x * mv.speed * 1.6;
      v.z += mv.z * mv.speed * 1.6;
      v.y = k.jump;
      b.onGround = false;
      m.hopCooldown = (k.heavy ? 26 : 12) + Math.floor(m.ctx.rng() * 24);
      m.squash = -1;
      const p = m.position;
      events.emit('gelisoufre:hop', { mob: m, x: p.x, y: p.y, z: p.z, kind: m.absorbKind ?? 'neutre' });
    }
  } else if (b.inWater && k.heavy) {
    v.y = Math.max(v.y - 0.8, -4); // il coule
  } else {
    v.x *= 0.985; v.z *= 0.985;
  }
  if (mv.speed > 0 && mv.turn !== false) m.faceYaw = Math.atan2(mv.x, mv.z);
}

/** Après le pas de physique : le ballon rebondit sur les murs au lieu de s'y arrêter. */
export function sulfurAfterStep(m) {
  const k = SULFUR_KINDS[m.absorbKind ?? 'neutre'], pv = m.preV, v = m.body.velocity;
  if (!pv || !m.body.hitWall || !(k.kick || k.bounce > 0.8)) return;
  const e = k.kick ? 0.7 : 0.5;
  if (v.x === 0 && Math.abs(pv.x) > 1.5) { v.x = -pv.x * e; m.squash = 0.8; m.bonked = true; }
  if (v.z === 0 && Math.abs(pv.z) > 1.5) { v.z = -pv.z * e; m.squash = 0.8; m.bonked = true; }
}

// --- Flétrisseur ---------------------------------------------------------------------------------------------------

export const FLETRI_SPAWN = 220;        // ticks de charge (invulnérable, il grossit en bleu) avant l'explosion
export const FLETRI_BIRTH_POWER = 7;
export const FLETRI_REGEN_EVERY = 20;   // il regagne 1 PV par seconde
export const FLETRI_DASH_EVERY = 150;
export const FLETRI_DASH_TICKS = 18;
export const BLUE_SKULL_CHANCE = 0.12;

/** Position (repère monde) de la bouche d'un des trois crânes : 0 au centre, 1 et 2 sur les épaules. */
export function headPos(m, i) {
  const p = m.position, yaw = m.yaw, h = m.spec.height;
  const side = i === 0 ? 0 : i === 1 ? 0.95 : -0.95;
  const up = i === 0 ? h * 0.9 : h * 0.76;
  return { x: p.x + Math.cos(yaw) * side + Math.sin(yaw) * 0.35, y: p.y + up, z: p.z - Math.sin(yaw) * side + Math.cos(yaw) * 0.35 };
}

export class FletriGoal extends Goal {
  constructor(mob) { super(mob, 0, MOVE | LOOK); this.angle = 0; this.cd = [40, 60, 80]; this.aims = [null, null, null]; }
  canStart() { return true; }
  canContinue() { return true; }
  start() { this.mob.flying = true; }
  /** Une cible pour un crâne latéral : une créature vivante non morte-vivante proche, ou la cible principale. */
  sideTarget(i) {
    const m = this.mob, ctx = m.ctx;
    if (m.age % 40 === i * 7 || !this.aims[i]?.alive) {
      let best = null, bd = 16 * 16;
      for (const o of ctx.mobs) {
        if (o === m || !o.alive || o.base.undead || o.base.wither) continue;
        const d = o.position.distanceToSquared(m.position);
        if (d < bd && ctx.rng() < 0.6) { bd = d; best = o; }
      }
      this.aims[i] = best;
    }
    const a = this.aims[i];
    return a?.alive ? a : m.target;
  }
  shoot(i, target) {
    const m = this.mob, ctx = m.ctx;
    const from = headPos(m, i);
    const th = target.height ?? target.spec?.height ?? 1.8;
    const blue = i === 0 && ctx.rng() < BLUE_SKULL_CHANCE;
    events.emit('fletri:shoot', {
      mob: m, head: i, blue, x: from.x, y: from.y, z: from.z,
      tx: target.position.x, ty: target.position.y + th * 0.55, tz: target.position.z, target,
    });
    m.headRecoil ??= [0, 0, 0];
    m.headRecoil[i] = 1;
  }
  tick() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    m.flying = true;
    // Naissance : immobile, invulnérable, il se gonfle d'énergie bleue, puis explose.
    if (m.spawnTicks > 0) {
      m.flyTarget = { x: p.x, y: (m.birthY ?? p.y) + (1 - m.spawnTicks / FLETRI_SPAWN) * 1.2, z: p.z };
      m.hp = Math.max(1, Math.round(m.maxHp * (1 - m.spawnTicks / FLETRI_SPAWN)));
      if (m.spawnTicks % 2 === 0) events.emit('fletri:charge', { mob: m, x: p.x, y: p.y + m.spec.height * 0.6, z: p.z, t: 1 - m.spawnTicks / FLETRI_SPAWN });
      if (--m.spawnTicks === 0) {
        m.hp = m.maxHp;
        events.emit('fletri:birth', { mob: m, x: p.x, y: p.y + m.spec.height * 0.5, z: p.z });
        ctx.explode(p.x, p.y + m.spec.height * 0.5, p.z, FLETRI_BIRTH_POWER, { source: m });
      }
      return;
    }
    // Régénération.
    if (m.age % FLETRI_REGEN_EVERY === 0 && m.hp < m.maxHp) m.hp = Math.min(m.maxHp, m.hp + 1);
    // Mi-vie : armure (les flèches ricochent), renforts, ruées.
    if (!m.enraged && m.hp <= m.maxHp / 2) {
      m.enraged = true;
      m.dashCd = 40;
      events.emit('fletri:armor', { mob: m, x: p.x, y: p.y + m.spec.height * 0.5, z: p.z });
      ctx.summonWitherGuards?.(m);
    } else if (m.enraged && m.hp > m.maxHp / 2 + 20) m.enraged = false;
    for (let i = 0; i < 3; i++) if (m.headRecoil?.[i] > 0) m.headRecoil[i] = Math.max(0, m.headRecoil[i] - 0.12);

    const t = m.target;
    // Ruée : il fonce droit sur sa cible en brisant ce qui se trouve sur son passage.
    if (m.dashTicks > 0) {
      m.dashTicks--;
      m.dashSpeed = 15;
      if (m.age % 2 === 0) events.emit('fletri:dashing', { mob: m, x: p.x, y: p.y + m.spec.height * 0.5, z: p.z });
      if (m.body.hitWall && m.age % 3 === 0) ctx.explode(p.x, p.y + m.spec.height * 0.5, p.z, 1.6, { source: m });
      if (t && t.position && Math.hypot(t.position.x - p.x, t.position.y + 1 - p.y - m.spec.height * 0.5, t.position.z - p.z) < 1.8 && !m.dashHit) {
        m.dashHit = true;
        ctx.hurtTarget(m, t, 12, t.position.x - p.x, t.position.z - p.z);
      }
      if (m.dashTicks === 0) m.dashSpeed = 0;
      return;
    }
    m.dashSpeed = 0;
    if (!t || (t.dead ?? !t.alive)) {
      // Sans cible : il dérive lentement en tournant.
      this.angle += 0.01;
      if (m.age % 40 === 0) m.flyTarget = { x: p.x + Math.cos(this.angle) * 6, y: p.y + (ctx.rng() - 0.5) * 2, z: p.z + Math.sin(this.angle) * 6 };
      if (m.body.hitWall && m.age % 15 === 0) ctx.explode(p.x, p.y + m.spec.height * 0.5, p.z, 1.4, { source: m });
      return;
    }
    const q = t.position, dx = q.x - p.x, dz = q.z - p.z, dist = Math.hypot(dx, dz);
    m.lookAtEntity(t);
    m.aiming = true;
    m.faceToward(dx, dz);
    // Il tourne autour de sa cible, en hauteur (plus bas une fois enragé).
    this.angle += m.enraged ? 0.025 : 0.015;
    const radius = m.enraged ? 5 : 8, up = m.enraged ? 2.2 : 5;
    m.flyTarget = { x: q.x + Math.cos(this.angle) * radius, y: q.y + up, z: q.z + Math.sin(this.angle) * radius };
    // Coincé dans la roche : il se fraie un chemin en explosant.
    if (m.body.hitWall && m.age % 15 === 0) ctx.explode(p.x, p.y + m.spec.height * 0.5, p.z, 1.4, { source: m });
    // Tirs : le crâne central vise la cible, les crânes latéraux leurs propres cibles.
    const seen = m.canSeeTarget || dist < 6;
    for (let i = 0; i < 3; i++) {
      if (--this.cd[i] > 0) continue;
      const aim = i === 0 ? t : this.sideTarget(i);
      if (!aim || (i === 0 && !seen) || dist > 40) { this.cd[i] = 10; continue; }
      this.shoot(i, aim);
      const base = i === 0 ? (m.enraged ? 24 : 34) : (m.enraged ? 50 : 70);
      this.cd[i] = base + Math.floor(ctx.rng() * 20);
    }
    if (m.enraged && --m.dashCd <= 0 && dist > 5 && dist < 24 && seen) {
      m.dashCd = FLETRI_DASH_EVERY + Math.floor(ctx.rng() * 60);
      m.dashTicks = FLETRI_DASH_TICKS;
      m.dashHit = false;
      const len = Math.hypot(dx, q.y + 1 - p.y, dz) || 1;
      m.flyTarget = { x: q.x + dx / len * 6, y: q.y + 0.5, z: q.z + dz / len * 6 };
      events.emit('fletri:dash', { mob: m, x: p.x, y: p.y + m.spec.height * 0.5, z: p.z });
    }
  }
  stop() { const m = this.mob; m.aiming = false; m.flyTarget = null; }
}

/** Une case où un squelette flétri tient debout près de (x, y, z), ou null. */
export function guardSpot(reader, x, y, z, rng) {
  for (let i = 0; i < 10; i++) {
    const a = rng() * Math.PI * 2, r = 2 + rng() * 3;
    const bx = Math.floor(x + Math.cos(a) * r), bz = Math.floor(z + Math.sin(a) * r);
    const gy = findGround(reader, bx, Math.floor(y), bz, 2.4, 3, 4);
    if (gy !== null) return { x: bx + 0.5, y: gy, z: bz + 0.5 };
  }
  return null;
}
