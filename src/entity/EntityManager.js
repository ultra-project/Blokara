// Gestionnaire des entités (cahier des charges §8) : créatures, flèches et objets au sol.
// La simulation tourne à pas fixe (20 ticks/s) ; le rendu interpole entre deux ticks.
import * as THREE from 'three';
import { TICK } from './Body.js';
import { BlockReader, SOLID } from './blockReader.js';
import { Mob } from './Mob.js';
import { Arrow, aimArrow } from './Arrow.js';
import { ItemEntity, mergeStacks, canMergeStacks, MERGE_RADIUS, PICKUP_DELAY_DEFAULT } from './ItemEntity.js';
import { SPECIES, FOLLOW_RANGE } from './species.js';
import { rollLoot } from './loot.js';
import {
  PASSIVE_CAP, HOSTILE_CAP, HOSTILE_MIN_DIST, HOSTILE_MAX_DIST,
  canSpawnHostileAt, canSpawnPassiveAt, shouldDespawnHostile, pickPassiveType, chunkRoll,
} from './spawning.js';
import { findGround } from './ai.js';
import { getItem } from '../items/items.js';
import { CHUNK_SIZE, MIN_Y, MAX_Y } from '../world/constants.js';

const AI_BUDGET_MS = 1.0;        // temps de calcul de chemins autorisé par tick
const MAX_TICKS_PER_FRAME = 5;   // à très bas FPS le monde ralentit plutôt que de saccader
const MAX_ITEMS = 256;
const HERD_CHANCE = 0.14;        // part des chunks qui reçoivent un troupeau à leur création
const POPULATE_RADIUS = 6;       // chunks autour du joueur
const SAVE_RADIUS = 96;          // blocs : créatures passives sauvegardées
const SAVE_MAX_MOBS = 40;
const SAVE_MAX_ITEMS = 64;
const SAVE_MAX_CHUNKS = 1024;

export class EntityManager {
  /**
   * @param scene  THREE.Scene
   * @param world  World (getBlock, chunks, isChunkReadyAt, generator ; getSkyLight / getBlockLight facultatifs)
   * @param player Player (position, width, height, mode, dead, damage(), inventory.add())
   * @param cycle  DayCycle (daylight)
   * @param rng    source de hasard (tests)
   */
  constructor({ scene, world, player, cycle, rng = Math.random }) {
    this.scene = scene;
    this.world = world;
    this.player = player;
    this.cycle = cycle;
    this.rng = rng;
    this.reader = new BlockReader(world);
    this.followRange = FOLLOW_RANGE;
    this.spawning = true;          // apparitions naturelles (désactivable pour les tests)

    this.mobs = [];
    this.items = [];
    this.arrows = [];
    this.group = new THREE.Group();
    this.group.name = 'entites';
    scene?.add(this.group);

    this.populated = new Set();    // chunks dont le troupeau initial a déjà été tiré
    this.accumulator = 0;
    this.tickCount = 0;
    this.time = 0;
    this.pathCursor = 0;
    // Coût de l'IA : `aiMs` = moyenne glissante par image, `aiMsMax` = pire image récente.
    this.stats = { aiMs: 0, aiMsMax: 0, lastAiMs: 0, paths: 0, pathNodes: 0 };
  }

  get daylight() {
    return this.cycle?.daylight ?? 1;
  }

  /** Nombre d'entités (créatures + objets + flèches), pour l'écran de débogage. */
  get count() {
    return this.mobs.length + this.items.length + this.arrows.length;
  }

  get passiveCount() {
    let n = 0;
    for (const m of this.mobs) if (!m.hostile) n++;
    return n;
  }

  get hostileCount() {
    let n = 0;
    for (const m of this.mobs) if (m.hostile) n++;
    return n;
  }

  // --- Boucle -----------------------------------------------------------------------

  /** À appeler à chaque image. */
  update(dt) {
    this.time += dt;
    this.accumulator += Math.min(dt, TICK * MAX_TICKS_PER_FRAME);
    let aiMs = 0;
    while (this.accumulator >= TICK) {
      this.accumulator -= TICK;
      aiMs += this.tick();
    }
    const s = this.stats;
    s.lastAiMs = aiMs;
    s.aiMs += (aiMs - s.aiMs) * 0.05;
    s.aiMsMax = Math.max(aiMs, s.aiMsMax * 0.995);

    const alpha = this.accumulator / TICK;
    for (const m of this.mobs) m.render(dt, alpha, this.time);
    for (const it of this.items) it.render(alpha, this.time);
    for (const a of this.arrows) a.render(alpha);
  }

  /** Un pas de simulation de 50 ms. Retourne le temps passé dans l'IA (ms). */
  tick() {
    this.tickCount++;
    const reader = this.reader;
    reader.reset();

    // 1. IA : perception, buts, puis calculs de chemin dans la limite du budget.
    const t0 = performance.now();
    for (const m of this.mobs) {
      m.frozen = !reader.ready(m.position.x, m.position.z);
      if (!m.frozen && !m.dead) m.think();
    }
    this.computePaths(t0);
    const aiMs = performance.now() - t0;

    // 2. Physique.
    this.separate();
    for (const m of this.mobs) {
      if (!m.frozen) m.simulate();
      if (m.removed && m.dead) this.dropLoot(m);
    }
    for (const a of this.arrows) a.tick(this);
    for (const it of this.items) {
      if (reader.ready(it.position.x, it.position.z)) it.tick(reader);
    }
    this.updateItems();

    // 3. Apparitions et disparitions.
    if (this.spawning) this.updateSpawning();
    this.sweep();
    return aiMs;
  }

  /** Calcule les chemins demandés, à tour de rôle, tant que le budget du tick n'est pas dépassé. */
  computePaths(t0) {
    const n = this.mobs.length;
    for (let k = 0; k < n; k++) {
      const m = this.mobs[(this.pathCursor + k) % n];
      if (!m.nav.pending || m.frozen || m.dead) continue;
      const res = m.computePath(this.reader);
      this.stats.paths++;
      this.stats.pathNodes += res.expanded;
      if (performance.now() - t0 > AI_BUDGET_MS) {
        this.pathCursor = (this.pathCursor + k + 1) % n;
        return;
      }
    }
  }

  /** Les créatures qui se chevauchent s'écartent doucement. */
  separate() {
    const mobs = this.mobs;
    // Le joueur est un obstacle fixe : aucune créature ne reste plantée dans sa boîte.
    const pl = this.player;
    if (pl && !pl.dead) {
      for (const m of mobs) {
        if (m.dead || m.frozen) continue;
        const dx = m.position.x - pl.position.x, dz = m.position.z - pl.position.z;
        const min = (m.spec.width + (pl.width ?? 0.6)) / 2 + (m.hostile ? 0.7 : 0.05);
        const d = Math.hypot(dx, dz);
        if (d >= min) continue;
        const dy = m.position.y - pl.position.y;
        if (dy > (pl.height ?? 1.8) || dy < -m.spec.height) continue;
        const nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0;
        m.body.velocity.x += nx * (min - d) * 6;
        m.body.velocity.z += nz * (min - d) * 6;
      }
    }
    for (let i = 0; i < mobs.length; i++) {
      const a = mobs[i];
      if (a.dead || a.frozen) continue;
      for (let j = i + 1; j < mobs.length; j++) {
        const b = mobs[j];
        if (b.dead || b.frozen) continue;
        const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z;
        const min = (a.spec.width + b.spec.width) / 2;
        if (Math.abs(dx) >= min || Math.abs(dz) >= min) continue;
        if (Math.abs(b.position.y - a.position.y) > Math.max(a.spec.height, b.spec.height)) continue;
        const d = Math.hypot(dx, dz);
        const nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0;
        const push = (min - d) * 2;
        a.body.velocity.x -= nx * push; a.body.velocity.z -= nz * push;
        b.body.velocity.x += nx * push; b.body.velocity.z += nz * push;
      }
    }
  }

  sweep() {
    for (const list of [this.mobs, this.arrows]) {
      for (let i = list.length - 1; i >= 0; i--) {
        if (!list[i].removed) continue;
        list[i].detach();
        list.splice(i, 1);
      }
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (!this.items[i].removed) continue;
      this.items[i].group.removeFromParent();
      this.items.splice(i, 1);
    }
  }

  // --- Créatures --------------------------------------------------------------------

  /** Fait apparaître une créature (pieds en x, y, z). */
  spawnMob(type, x, y, z, { hp, yaw } = {}) {
    const mob = new Mob(type, x, y, z);
    mob.ctx = this;
    if (hp !== undefined) mob.hp = Math.min(mob.maxHp, hp);
    if (yaw !== undefined) mob.yaw = yaw;
    if (this.scene) mob.attach(this.group);
    this.mobs.push(mob);
    return mob;
  }

  dropLoot(mob) {
    const p = mob.position;
    for (const stack of rollLoot(mob.type, this.rng)) this.spawnItem(p.x, p.y + 0.3, p.z, stack);
  }

  /**
   * Créature vivante visée par un rayon. `dir` normalisé.
   * @returns { entity, distance } | null
   */
  pickEntity(origin, dir, maxDist) {
    let best = null, bestT = maxDist;
    for (const m of this.mobs) {
      if (m.dead || m.removed || m.frozen) continue;
      const p = m.position, hw = m.spec.width / 2 + 0.05;
      const t = rayBox(origin, dir, p.x - hw, p.y, p.z - hw, p.x + hw, p.y + m.spec.height + 0.05, p.z + hw);
      if (t !== null && t <= bestT) { bestT = t; best = m; }
    }
    return best ? { entity: best, distance: bestT } : null;
  }

  /**
   * Coup porté par le joueur. `knockbackDir` : direction horizontale du recul (Vector3 ou { x, z }) ;
   * à défaut, la créature est repoussée à l'opposé du joueur.
   * @returns true si le coup a porté (false : morte ou invulnérable pendant 0,5 s).
   */
  attack(entity, damage, knockbackDir, { critical = false } = {}) {
    if (!(entity instanceof Mob) || !entity.alive) return false;
    let dir = knockbackDir;
    if (!dir || (dir.x === 0 && dir.z === 0)) {
      const pp = this.player?.position;
      dir = pp ? { x: entity.position.x - pp.x, z: entity.position.z - pp.z } : null;
    }
    const hit = entity.hurt(damage, dir, { critical, attacker: this.player });
    if (hit && !entity.hostile) {
      // Le troupeau s'affole avec elle.
      for (const m of this.mobs) {
        if (m !== entity && m.type === entity.type && m.alive && m.position.distanceToSquared(entity.position) < 49) {
          m.panicTime = Math.max(m.panicTime, 3);
          m.threat = entity.threat;
        }
      }
    }
    return hit;
  }

  /** Dégâts infligés au joueur par une créature ou un projectile (l'invulnérabilité est gérée par le joueur). */
  hurtPlayer(attacker, amount, source, dx, dz) {
    const pl = this.player;
    if (!pl || pl.dead || typeof pl.damage !== 'function') return false;
    const knockback = new THREE.Vector3(dx, 0, dz);
    if (knockback.lengthSq() > 0) knockback.normalize();
    return pl.damage(amount, { source, knockback, attacker });
  }

  shootArrow(mob, target) {
    const from = new THREE.Vector3(mob.position.x, mob.position.y + mob.spec.eye - 0.15, mob.position.z);
    const to = new THREE.Vector3(target.position.x, target.position.y + (target.height ?? 1.8) * 0.65, target.position.z);
    const velocity = aimArrow(from, to, this.rng);
    from.addScaledVector(velocity, 0.5 / velocity.length());
    const arrow = new Arrow(from, velocity, { shooter: mob, damage: 2 + Math.floor(this.rng() * 3) });
    if (this.scene) arrow.attach(this.group);
    this.arrows.push(arrow);
    return arrow;
  }

  /** La créature voit-elle la cible ? (aucun bloc solide entre les yeux) */
  lineOfSight(mob, target) {
    const r = this.reader;
    const ax = mob.position.x, ay = mob.position.y + mob.spec.eye, az = mob.position.z;
    const bx = target.position.x, by = target.position.y + (target.eyeHeight ?? 1.62), bz = target.position.z;
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const steps = Math.ceil(Math.hypot(dx, dy, dz) / 0.5);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (SOLID[r.get(Math.floor(ax + dx * t), Math.floor(ay + dy * t), Math.floor(az + dz * t))]) return false;
    }
    return true;
  }

  // --- Objets au sol ------------------------------------------------------------------

  /**
   * Lâche une pile d'objets. `stack` = { id, count, damage? }.
   * `pickupDelay` : 0,5 s par défaut ; passer 2 pour un objet jeté par le joueur.
   */
  spawnItem(x, y, z, stack, { velocity, pickupDelay = PICKUP_DELAY_DEFAULT, age = 0 } = {}) {
    if (!stack || !getItem(stack.id) || !(stack.count > 0)) return null;
    const rng = this.rng;
    velocity ??= { x: (rng() - 0.5) * 2.4, y: 3.5 + rng() * 1.5, z: (rng() - 0.5) * 2.4 };
    const item = new ItemEntity(stack, x, y, z, { velocity, pickupDelay, age });
    if (this.scene) this.group.add(item.group);
    this.items.push(item);
    if (this.items.length > MAX_ITEMS) this.items[0].removed = true; // le plus ancien disparaît
    return item;
  }

  updateItems() {
    const items = this.items, pl = this.player;
    const canPick = pl && !pl.dead && pl.inventory && typeof pl.inventory.add === 'function';
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.removed) continue;

      // Fusion des piles identiques proches (vérifiée deux fois par seconde).
      if ((this.tickCount + it.id) % 10 === 0) {
        for (let j = 0; j < items.length; j++) {
          const other = items[j];
          if (other === it || other.removed || !canMergeStacks(it.stack, other.stack)) continue;
          if (it.position.distanceToSquared(other.position) > MERGE_RADIUS * MERGE_RADIUS) continue;
          // La pile la plus fournie absorbe l'autre et garde l'âge le plus jeune.
          const [into, from] = it.stack.count >= other.stack.count ? [it, other] : [other, it];
          if (mergeStacks(into.stack, from.stack) > 0) {
            into.age = Math.min(into.age, from.age);
            into.pickupDelay = Math.max(into.pickupDelay, from.pickupDelay);
            if (from.stack.count <= 0) from.removed = true;
          }
          if (it.removed) break;
        }
        if (it.removed) continue;
      }

      // Ramassage par contact : boîte du joueur élargie d'un bloc.
      if (!canPick || it.pickupDelay > 0) continue;
      const p = it.position, q = pl.position;
      const hw = (pl.width ?? 0.6) / 2 + 1;
      if (Math.abs(p.x - q.x) > hw || Math.abs(p.z - q.z) > hw) continue;
      if (p.y < q.y - 0.5 || p.y > q.y + (pl.height ?? 1.8) + 0.5) continue;
      const left = pl.inventory.add(it.stack.id, it.stack.count, it.stack.damage ?? 0);
      if (left <= 0) it.removed = true;
      else if (left < it.stack.count) it.stack.count = left;
      else it.pickupDelay = 0.5; // inventaire plein : on réessaiera
    }
  }

  // --- Apparition (§8.5) ----------------------------------------------------------------

  updateSpawning() {
    const pl = this.player;
    if (!pl) return;
    const t = this.tickCount;
    if (t % 20 === 0) {
      this.populateChunks();
      this.despawn();
    }
    if (t % 400 === 200 && this.rng() < 0.35) this.respawnPassives();
    if (t % 40 === 10) this.spawnHostiles();
  }

  /** Premier bloc libre au-dessus du sol en (x, z), ou null si le chunk n'est pas prêt. */
  surfaceY(x, z, from = MAX_Y) {
    const r = this.reader;
    if (!r.ready(x, z)) return null;
    for (let y = from; y >= MIN_Y; y--) {
      if (r.get(x, y, z) !== 0) return y + 1;
    }
    return null;
  }

  /** Troupeaux de 2 à 4 animaux sur l'herbe, tirés une seule fois par chunk à sa création. */
  populateChunks() {
    const chunks = this.world.chunks;
    if (!(chunks instanceof Map)) return;
    const pcx = Math.floor(this.player.position.x / CHUNK_SIZE), pcz = Math.floor(this.player.position.z / CHUNK_SIZE);
    let passives = this.passiveCount;
    for (const [key, chunk] of chunks) {
      if (!chunk.ready || this.populated.has(key)) continue;
      if (Math.max(Math.abs(chunk.cx - pcx), Math.abs(chunk.cz - pcz)) > POPULATE_RADIUS) continue;
      this.populated.add(key);
      if (passives >= PASSIVE_CAP || chunkRoll(this.world.seed ?? 0, chunk.cx, chunk.cz) >= HERD_CHANCE) continue;
      const x = chunk.cx * CHUNK_SIZE + 3 + Math.floor(this.rng() * 10);
      const z = chunk.cz * CHUNK_SIZE + 3 + Math.floor(this.rng() * 10);
      passives += this.spawnHerd(x, z, 1);
    }
    if (this.populated.size > SAVE_MAX_CHUNKS * 4) {
      const drop = this.populated.size - SAVE_MAX_CHUNKS * 2;
      let i = 0;
      for (const k of this.populated) { if (i++ >= drop) break; this.populated.delete(k); }
    }
  }

  /** Rares réapparitions de passifs, hors de vue immédiate du joueur. */
  respawnPassives() {
    if (this.passiveCount >= PASSIVE_CAP) return;
    const p = this.player.position;
    const a = this.rng() * Math.PI * 2, d = 24 + this.rng() * 40;
    this.spawnHerd(Math.floor(p.x + Math.cos(a) * d), Math.floor(p.z + Math.sin(a) * d), this.daylight);
  }

  /** Tente de placer un troupeau autour de (x, z). Retourne le nombre d'animaux apparus. */
  spawnHerd(x, z, daylight) {
    const biome = this.world.generator?.getBiome ? this.world.generator.getBiome(x, z) : 'plaines';
    const type = pickPassiveType(biome, this.rng);
    if (!type) return 0;
    const size = 2 + Math.floor(this.rng() * 3);
    const height = SPECIES[type].height;
    let spawned = 0;
    for (let i = 0; i < size * 3 && spawned < size; i++) {
      const mx = x + Math.floor((this.rng() - 0.5) * 7), mz = z + Math.floor((this.rng() - 0.5) * 7);
      const y = this.surfaceY(mx, mz);
      if (y === null || !canSpawnPassiveAt(this.reader, mx, y, mz, daylight, height)) continue;
      if (this.occupied(mx + 0.5, y, mz + 0.5)) continue;
      this.spawnMob(type, mx + 0.5, y, mz + 0.5);
      spawned++;
    }
    return spawned;
  }

  /** Hostiles : dans le noir, entre 24 et 64 blocs du joueur, en surface la nuit ou dans les grottes. */
  spawnHostiles() {
    if (this.hostileCount >= HOSTILE_CAP) return;
    const rng = this.rng, p = this.player.position, reader = this.reader;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = HOSTILE_MIN_DIST + rng() * (HOSTILE_MAX_DIST - HOSTILE_MIN_DIST);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      const top = this.surfaceY(x, z);
      if (top === null) continue;
      let y = top;
      if (rng() < 0.5) {
        // Grotte : on part d'une hauteur au hasard sous la surface et on descend jusqu'à un sol.
        const from = Math.min(top - 4, Math.floor(p.y + 24 - rng() * 64));
        y = findGround(reader, x, Math.max(MIN_Y + 2, from), z, 2, 0, 20);
        if (y === null) continue;
      }
      const type = rng() < 0.6 ? 'zombie' : 'squelette';
      const pack = 1 + Math.floor(rng() * 3);
      let spawned = 0;
      for (let i = 0; i < pack * 2 && spawned < pack; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 6), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 6);
        const my = i === 0 ? y : findGround(reader, mx, y, mz, 2, 2, 3);
        if (my === null || !canSpawnHostileAt(reader, mx, my, mz, this.daylight, 2)) continue;
        if (Math.hypot(mx + 0.5 - p.x, my - p.y, mz + 0.5 - p.z) < HOSTILE_MIN_DIST) continue;
        if (this.occupied(mx + 0.5, my, mz + 0.5)) continue;
        this.spawnMob(type, mx + 0.5, my, mz + 0.5);
        spawned++;
      }
      if (spawned > 0) return;
    }
  }

  occupied(x, y, z) {
    for (const m of this.mobs) {
      if (Math.abs(m.position.x - x) < 0.9 && Math.abs(m.position.z - z) < 0.9 && Math.abs(m.position.y - y) < 2) return true;
    }
    return false;
  }

  despawn() {
    const p = this.player.position;
    const chunks = this.world.chunks;
    for (const m of this.mobs) {
      if (m.dead) continue;
      const dist = m.position.distanceTo(p);
      if (m.hostile) {
        if (shouldDespawnHostile(dist, this.rng)) m.removed = true;
      } else if (dist > SAVE_RADIUS && chunks instanceof Map) {
        // Passif resté dans un chunk déchargé : il ne compte plus dans le plafond.
        const key = `${Math.floor(m.position.x / CHUNK_SIZE)},${Math.floor(m.position.z / CHUNK_SIZE)}`;
        if (!chunks.has(key)) m.removed = true;
      }
    }
  }

  // --- Persistance ------------------------------------------------------------------------

  /** État à sauvegarder : passifs proches, objets au sol, chunks déjà peuplés (tailles plafonnées). */
  serialize() {
    const p = this.player?.position;
    const near = (e) => !p || e.position.distanceToSquared(p) < SAVE_RADIUS * SAVE_RADIUS;
    const d2 = (e) => (p ? e.position.distanceToSquared(p) : 0);
    const mobs = this.mobs.filter((m) => m.alive && !m.hostile && near(m))
      .sort((a, b) => d2(a) - d2(b)).slice(0, SAVE_MAX_MOBS).map((m) => m.serialize());
    const items = this.items.filter((it) => !it.removed && near(it))
      .sort((a, b) => d2(a) - d2(b)).slice(0, SAVE_MAX_ITEMS).map((it) => it.serialize());
    const populated = [...this.populated].slice(-SAVE_MAX_CHUNKS);
    return { v: 1, mobs, items, populated };
  }

  restore(data) {
    this.clear();
    if (!data || typeof data !== 'object') return;
    for (const m of Array.isArray(data.mobs) ? data.mobs.slice(0, SAVE_MAX_MOBS) : []) {
      if (!SPECIES[m.t] || ![m.x, m.y, m.z].every(Number.isFinite)) continue;
      this.spawnMob(m.t, m.x, m.y, m.z, { hp: m.hp > 0 ? m.hp : undefined, yaw: Number.isFinite(m.yaw) ? m.yaw : undefined });
    }
    for (const it of Array.isArray(data.items) ? data.items.slice(0, SAVE_MAX_ITEMS) : []) {
      if (![it.x, it.y, it.z].every(Number.isFinite)) continue;
      this.spawnItem(it.x, it.y, it.z, { id: it.id, count: it.count, damage: it.damage },
        { velocity: { x: 0, y: 0, z: 0 }, age: it.age > 0 ? it.age : 0 });
    }
    if (Array.isArray(data.populated)) {
      for (const k of data.populated.slice(-SAVE_MAX_CHUNKS)) if (typeof k === 'string') this.populated.add(k);
    }
  }

  /** Retire toutes les entités. */
  clear() {
    for (const m of this.mobs) m.detach();
    for (const a of this.arrows) a.detach();
    for (const it of this.items) it.group.removeFromParent();
    this.mobs.length = 0;
    this.arrows.length = 0;
    this.items.length = 0;
    this.populated.clear();
  }
}

/** Intersection rayon / boîte (méthode des tranches). Retourne la distance d'entrée, ou null. */
function rayBox(o, d, x0, y0, z0, x1, y1, z1) {
  let tmin = 0, tmax = Infinity;
  const axes = [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]];
  for (const [p, v, lo, hi] of axes) {
    if (Math.abs(v) < 1e-9) {
      if (p < lo || p > hi) return null;
      continue;
    }
    let t1 = (lo - p) / v, t2 = (hi - p) / v;
    if (t1 > t2) [t1, t2] = [t2, t1];
    if (t1 > tmin) tmin = t1;
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }
  return tmin;
}
