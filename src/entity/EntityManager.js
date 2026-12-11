// Gestionnaire des entités (cahier des charges §8) : créatures, flèches et objets au sol.
// La simulation tourne à pas fixe (20 ticks/s) ; le rendu interpole entre deux ticks.
//
// API utilisée par le reste du jeu :
//   update(dt)                              à chaque image
//   spawnMob(type, x, y, z, opts)           fait apparaître une créature (opts : hp, yaw, variant, baby, size, tamed)
//   spawnVillagers(x, y, z, n)              n villageois attachés au village centré en (x, z)
//   spawnItem(x, y, z, stack, opts)         lâche un objet au sol
//   dispenseArrow(from, dir, opts)          flèche tirée par un distributeur
//   pickEntity(origin, dir, maxDist)        créature visée (clic gauche et clic droit)
//   attack(entity, damage, dir, opts)       coup du joueur
//   interact(entity, player) → bool         clic droit du joueur sur une créature (nourrir, tondre, apprivoiser,
//                                           troquer, demander conseil à un avocat avec un papier, œuf d'apparition)
//   spawnFromEgg(type, x, y, z, player, opts)  œuf d'apparition : fait apparaître une créature face au joueur
//   explode(x, y, z, power, opts)           explosion (dégâts, blocs cassés, événement `explosion`)
//   shootFireball(mob, target, kind)        boule de feu ('petite' : flambeur, 'grosse' : spectre) ou boulette de
//                                           papier ('boulette' : vice de procédure)
//   ignite(x, y, z)                         allume un feu dans une case d'air posée sur un bloc solide
//   applyWither(seconds)                    flétrissement du joueur (squelette flétri)
//   serialize() / restore(data)             sauvegarde
//
// Fournaise (world.dimension.id === 'fournaise') : seules les créatures de la Fournaise y apparaissent
// (table par biome et par structure, `world.generator.structuresAt`), et elles n'apparaissent jamais ailleurs.
//
// Ελίζ (world.dimension.id === 'elise') : de même, seules les créatures d'Ελίζ y apparaissent (table par
// biome : elise_ville, elise_parc, elise_justice), et jamais ailleurs. Les gendarmes et agents défendent la
// foule : ils attaquent les hostiles proches (`findThreat`) et le joueur qui frappe une créature paisible.
// Défis d'Ελίζ : le juge délivre un mandat d'arrêt contre un dossier (`issueWarrant`) ; le prévenu en fuite
// apparaît en ville (`warrantInfo` donne sa distance et sa direction) ; sa pièce à conviction rapportée à un
// juge rapporte une récompense (`rollVerdict`). Le Recueil du droit posé sur la barre du tribunal fait surgir le
// Grand Contentieux (`summonBoss`, `bossInfo` pour la barre de vie). Ces deux-là ne disparaissent pas au loin.
import * as THREE from 'three';
import { TICK } from './Body.js';
import { BlockReader, SOLID, LIQUID, IS_WATER } from './blockReader.js';
import { Mob } from './Mob.js';
import { Arrow, aimArrow, ARROW_SPEED } from './Arrow.js';
import { Fireball, aimFireball } from './Fireball.js';
import { ItemEntity, mergeStacks, canMergeStacks, MERGE_RADIUS, PICKUP_DELAY_DEFAULT } from './ItemEntity.js';
import { SPECIES, FOLLOW_RANGE, LOVE_TICKS, BREED_COOLDOWN, GROW_TICKS, woolItem, canMate, hybridOf } from './species.js';
import { rollLoot, rollBarter, rollCounsel, rollVerdict } from './loot.js';
import {
  PASSIVE_CAP, HOSTILE_CAP, WATER_CAP, AMBIENT_CAP, VILLAGER_CAP, HOSTILE_MIN_DIST, HOSTILE_MAX_DIST,
  canSpawnHostileAt, canSpawnPassiveAt, canSpawnInWaterAt, canSpawnBatAt, shouldDespawnHostile,
  pickPassiveType, pickWaterType, pickHostileType, herdSize, chunkRoll,
  NETHER_CAP, NETHER_PASSIVE_CAP, NETHER_MIN_DIST, NETHER_MAX_DIST, STRIDER_CHANCE,
  pickNetherType, netherGroupSize, canSpawnNetherAt, lavaSurfaceY,
  ELISE_CIVIL_CAP, ELISE_HOSTILE_CAP, ELISE_AGENT_CAP, ELISE_MIN_DIST, ELISE_MAX_DIST, ELISE_HOSTILE_MIN_DIST,
  ELISE_ANCHOR_RADIUS, pickEliseType, eliseGroupSize, canSpawnEliseAt,
  IOANNA_CIVIL_CAP, IOANNA_HOSTILE_CAP, IOANNA_MIN_DIST, IOANNA_MAX_DIST, IOANNA_HOSTILE_MIN_DIST,
  IOANNA_ANCHOR_RADIUS, pickIoannaType, ioannaGroupSize, canSpawnIoannaAt,
  ABYSS_CIVIL_CAP, ABYSS_HOSTILE_CAP, ABYSS_COLOSSUS_CAP, ABYSS_MIN_DIST, ABYSS_MAX_DIST,
  pickAbyssType, abyssGroupSize, canSpawnAbyssAt,
} from './spawning.js';
import { findGround } from './ai.js';
import { carryItems } from './ai-inventees.js';
import { setAbsorbed } from './ai-merveilles.js';
import { Vehicle } from './Vehicle.js';
import { MOB_INTERACTIONS, ENTITY_TICKERS, ENTITY_RENDERERS } from './hooks.js';

/** Données propres d'une pile ramassée (contenu d'une boîte ou d'un sac, texte d'un livre). */
import { specialTick, teleportAway } from './specials.js';
import { Effects } from './effects.js';
import { PrimedDynamite, DYNAMITE_FUSE } from './PrimedDynamite.js';
import { EXPLOSIVES, chainFuse } from './explosives.js';
import { Blast } from './Blast.js';
import { buildBlockMesh } from '../player/heldItem.js';
import { events } from '../events.js';
import { getItem, maxStack, stackExtra } from '../items/items.js';
import { blockDrops } from '../gameplay/crafting.js';
import { blockBroken } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { CHUNK_SIZE, MIN_Y, MAX_Y } from '../world/constants.js';

const AI_BUDGET_MS = 1.0;        // temps de calcul de chemins autorisé par tick
const MAX_TICKS_PER_FRAME = 5;   // à très bas FPS le monde ralentit plutôt que de saccader
const MAX_ITEMS = 256;
const HERD_CHANCE = 0.5;         // part des chunks qui reçoivent un troupeau à leur création
const SHOAL_CHANCE = 0.45;       // part des chunks d'eau qui reçoivent un banc de poissons
const POPULATE_RADIUS = 6;       // chunks autour du joueur
const SAVE_RADIUS = 96;          // blocs : créatures passives sauvegardées
const SAVE_MAX_MOBS = 160;
const SAVE_MAX_ITEMS = 64;
const SAVE_MAX_CHUNKS = 1024;
const VILLAGE_RADIUS = 16;       // rayon de promenade des villageois autour de leur village
const EXPLOSION_RAYS = 12;       // rayons par arête du cube de directions (12³ − 10³ = 728 rayons)
const BLAST_BUDGET_MS = 5;       // grosses explosions : temps de calcul par image (cratère, souffle thermique)
const BARTER_TICKS = 60;         // le groinard examine le lingot 3 s avant de lâcher son troc
const WITHER_PERIOD = 40;        // flétrissement : 1 PV toutes les 2 s
const COUNSEL_TICKS = 50;        // l'avocat rédige 2,5 s avant de remettre son texte
const GUARD_ALERT = 16;          // blocs : gendarmes et agents qui voient le joueur frapper un passant
const STREET_Y = 65;             // Ελίζ : pieds au niveau des rues
const WARRANT_MIN = 40, WARRANT_MAX = 72; // blocs : où le prévenu se cache
const BOSS_RANGE = 64;           // blocs : barre de vie du boss affichée en deçà
const MINION_CAP = 5;            // vices de procédure appelés par le boss, au plus, autour de lui

export class EntityManager {
  /**
   * @param scene  THREE.Scene
   * @param world  World (getBlock, setBlock, chunks, isChunkReadyAt, generator ; getSkyLight / getBlockLight facultatifs)
   * @param player Player (position, velocity, width, height, mode, dead, damage(), inventory, heldItem…)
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
    this.aiBudgetMs = AI_BUDGET_MS; // budget des chemins par tick (les tests le lèvent : résultats indépendants de la charge)
    this.playerHolds = null;       // clé de l'objet tenu par le joueur (mise à jour à chaque tick)

    this.mobs = [];
    this.items = [];
    this.arrows = [];
    this.fireballs = [];
    this.dynamites = [];           // dynamites allumées (entités, plus des blocs)
    this.blasts = [];              // grosses explosions en cours (cratère creusé sur plusieurs images)
    this.vehicles = [];            // bateaux et wagonnets
    this.wither = 0;               // s de flétrissement restantes (joueur)
    this.witherClock = 0;
    this.group = new THREE.Group();
    this.group.name = 'entites';
    scene?.add(this.group);
    this.effects = scene ? new Effects(this.group) : null;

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

  /** Nombre d'entités (créatures + objets + projectiles), pour l'écran de débogage. */
  get count() {
    return this.mobs.length + this.items.length + this.arrows.length + this.fireballs.length + this.dynamites.length;
  }

  /** Le monde est-il la Fournaise ? */
  get inNether() {
    return this.world?.dimension?.id === 'fournaise';
  }

  /** Le monde est-il Ελίζ (dimension du droit) ? */
  get inElise() {
    return this.world?.dimension?.id === 'elise';
  }

  /** Le monde est-il Ιωάννα (dimension des neuf biomes) ? */
  get inIoanna() {
    return this.world?.dimension?.id === 'ioanna';
  }

  /** Le monde est-il Άβυσσος (l'océan sans fond) ? */
  get inAbysses() {
    return this.world?.dimension?.id === 'abysses';
  }

  countCategory(category) {
    let n = 0;
    // Les créatures posées à l'œuf ne prennent pas la place des apparitions naturelles.
    for (const m of this.mobs) if (m.category === category && !m.persistent) n++;
    return n;
  }

  /** Créatures non hostiles (animaux, poissons, chauves-souris, villageois). */
  get passiveCount() {
    let n = 0;
    for (const m of this.mobs) if (!m.hostile) n++;
    return n;
  }

  get hostileCount() {
    return this.countCategory('hostile');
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
    for (const f of this.fireballs) f.render(alpha, this.time);
    for (const d of this.dynamites) d.render(alpha, this);
    this.updateBlasts(dt);
    for (const v of this.vehicles) v.render(alpha);
    for (const fn of ENTITY_RENDERERS) fn(this, alpha, this.time);
    this.effects?.update(dt);
  }

  /** Un pas de simulation de 50 ms. Retourne le temps passé dans l'IA (ms). */
  tick() {
    this.tickCount++;
    const reader = this.reader;
    reader.reset();
    const pl = this.player;
    this.playerHolds = pl ? pl.heldItem?.key ?? pl.selectedStack?.id ?? null : null;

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
    for (let i = 0, n = this.mobs.length; i < n; i++) {
      const m = this.mobs[i];
      if (!m.frozen && !m.removed) m.simulate();
      if (m.removed && m.dead && !m.looted) this.onDeath(m);
    }
    for (const v of this.vehicles) if (!v.removed && reader.ready(v.position.x, v.position.z)) v.tick(this);
    for (const a of this.arrows) a.tick(this);
    for (let i = 0; i < this.fireballs.length; i++) if (!this.fireballs[i].removed) this.fireballs[i].tick(this);
    // Les dynamites ajoutées pendant la boucle (réaction en chaîne) attendent le tick suivant.
    for (let i = 0, n = this.dynamites.length; i < n; i++) {
      const d = this.dynamites[i];
      if (!d.removed && reader.ready(d.position.x, d.position.z)) d.tick(this);
    }
    this.updateWither();
    for (const it of this.items) {
      if (reader.ready(it.position.x, it.position.z)) it.tick(reader);
    }
    this.updateItems();
    carryItems(this.items);
    for (const m of this.mobs) if (!m.frozen && m.alive && (m.base.digs || m.base.teleports)) specialTick(this, m);
    for (const fn of ENTITY_TICKERS) fn(this);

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
      if (performance.now() - t0 > this.aiBudgetMs) {
        this.pathCursor = (this.pathCursor + k + 1) % n;
        return;
      }
    }
  }

  /** Les créatures qui se chevauchent s'écartent doucement ; le joueur et les créatures se repoussent. */
  separate() {
    const mobs = this.mobs;
    const pl = this.player;
    if (pl && !pl.dead) {
      const pw = pl.width ?? 0.6, ph = pl.height ?? 1.8;
      const pv = pl.velocity, pushable = pv && !pl.flying;
      for (const m of mobs) {
        if (m.dead || m.frozen || m.hanging) continue;
        const dx = m.position.x - pl.position.x, dz = m.position.z - pl.position.z;
        const contact = (m.spec.width + pw) / 2;
        // Les hostiles au corps à corps gardent en plus une longueur de bras.
        const min = contact + (m.hostile && !m.base.slime ? 0.7 : 0.05);
        const d = Math.hypot(dx, dz);
        if (d >= min) continue;
        const dy = m.position.y - pl.position.y;
        if (dy > ph || dy < -m.spec.height) continue;
        const nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0;
        const heavy = m.spec.width > 1.5 ? 0.3 : 1; // un gros slime ne se pousse pas comme un lapin
        m.body.velocity.x += nx * (min - d) * 6 * heavy;
        m.body.velocity.z += nz * (min - d) * 6 * heavy;
        // Le joueur ne traverse pas la créature : sa vitesse vers elle est freinée selon l'enfoncement,
        // et il est repoussé doucement hors de sa boîte.
        if (!pushable || d >= contact) continue;
        const depth = Math.min(1, (contact - d) / 0.3);
        const toward = pv.x * nx + pv.z * nz;
        if (toward > 0) { pv.x -= nx * toward * depth; pv.z -= nz * toward * depth; }
        const push = (contact - d) * 3;
        pv.x -= nx * push; pv.z -= nz * push;
      }
    }
    for (let i = 0; i < mobs.length; i++) {
      const a = mobs[i];
      if (a.dead || a.frozen || a.hanging) continue;
      for (let j = i + 1; j < mobs.length; j++) {
        const b = mobs[j];
        if (b.dead || b.frozen || b.hanging) continue;
        const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z;
        const min = (a.spec.width + b.spec.width) / 2;
        if (Math.abs(dx) >= min || Math.abs(dz) >= min) continue;
        if (Math.abs(b.position.y - a.position.y) > Math.max(a.spec.height, b.spec.height)) continue;
        const d = Math.hypot(dx, dz);
        const nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0;
        const push = Math.max(0, min - d) * 2;
        a.body.velocity.x -= nx * push; a.body.velocity.z -= nz * push;
        b.body.velocity.x += nx * push; b.body.velocity.z += nz * push;
      }
    }
  }

  sweep() {
    for (const v of this.vehicles) if (v.removed && v.rider) v.rider.dismount?.();
    for (const m of this.mobs) if ((m.removed || m.dead) && m.rider) m.rider.dismount?.();
    for (const list of [this.mobs, this.arrows, this.fireballs, this.dynamites, this.vehicles]) {
      for (let i = list.length - 1; i >= 0; i--) {
        if (!list[i].removed) continue;
        list[i].detach();
        list.splice(i, 1);
      }
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (!this.items[i].removed) continue;
      this.items[i].group.removeFromParent();
      this.items[i].disposeMeshes();
      this.items.splice(i, 1);
    }
  }

  // --- Créatures --------------------------------------------------------------------

  /**
   * Fait apparaître une créature (pieds en x, y, z).
   * @param opts { hp, yaw, variant (robe), baby (petit), growTicks, size (slime), tamed, biome }
   */
  spawnMob(type, x, y, z, opts = {}) {
    const mob = new Mob(type, x, y, z, { rng: this.rng, ...opts });
    mob.ctx = this;
    if (opts.hp !== undefined) mob.hp = Math.min(mob.maxHp, opts.hp);
    if (opts.yaw !== undefined) mob.yaw = opts.yaw;
    if (this.scene) mob.attach(this.group);
    this.mobs.push(mob);
    return mob;
  }

  /** Apparition naturelle : annulée si la créature serait coincée dans un bloc (espèces larges). */
  trySpawn(type, x, y, z, opts) {
    const mob = this.spawnMob(type, x, y, z, opts);
    if (!mob.body.collides(this.reader)) return mob;
    mob.detach();
    this.mobs.pop();
    return null;
  }

  /**
   * Fait apparaître `n` villageois autour de (x, y, z) et les attache à ce village : ils s'y promènent le
   * jour et rentrent sous un toit la nuit. À appeler par le générateur de villages.
   * @returns les créatures apparues
   */
  spawnVillagers(x, y, z, n = 2) {
    const out = [];
    const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    for (let i = 0; i < n * 4 && out.length < n; i++) {
      const mx = i === 0 ? bx : bx + Math.floor((this.rng() - 0.5) * 8), mz = i === 0 ? bz : bz + Math.floor((this.rng() - 0.5) * 8);
      const my = findGround(this.reader, mx, by, mz, 2, 3, 4);
      if (my === null || this.occupied(mx + 0.5, my, mz + 0.5)) continue;
      const mob = this.spawnMob('villageois', mx + 0.5, my, mz + 0.5);
      mob.anchor = { x: bx + 0.5, z: bz + 0.5, radius: VILLAGE_RADIUS };
      out.push(mob);
    }
    return out;
  }

  /** Mort d'une créature (après son animation) : butin, et division du slime (ou du cube de magma) en plus petits. */
  onDeath(mob) {
    mob.looted = true;
    const p = mob.position;
    for (const stack of rollLoot(mob.type, this.rng, mob)) this.spawnItem(p.x, p.y + 0.3, p.z, stack);
    if (mob.sizes && mob.size > 1) {
      const size = mob.size / 2, n = 2 + Math.floor(this.rng() * 3);
      const r = mob.sizes[size].width * 0.6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + this.rng();
        const child = this.spawnMob(mob.type, p.x + Math.cos(a) * r, p.y + 0.1, p.z + Math.sin(a) * r, { size, variant: mob.variant });
        if (mob.persistent) child.persistent = true;
        if (child.body.collides(this.reader)) child.body.position.set(p.x, p.y + 0.1, p.z);
        child.body.velocity.set(Math.cos(a) * 2.5, 4, Math.sin(a) * 2.5);
        child.target = mob.target;
      }
    }
  }

  /** @deprecated ancien nom de `onDeath`. */
  dropLoot(mob) {
    this.onDeath(mob);
  }

  /**
   * Créature vivante visée par un rayon. `dir` normalisé.
   * @returns { entity, distance } | null
   */
  pickEntity(origin, dir, maxDist) {
    let best = null, bestT = maxDist;
    for (const m of this.mobs) {
      if (m.dead || m.removed || m.frozen || m.rider) continue; // pas la monture sous le cavalier
      const p = m.position, hw = m.spec.width / 2 + 0.05;
      const t = rayBox(origin, dir, p.x - hw, p.y, p.z - hw, p.x + hw, p.y + m.spec.height + 0.05, p.z + hw);
      if (t !== null && t <= bestT) { bestT = t; best = m; }
    }
    for (const v of this.vehicles) {
      if (v.removed || v.rider === this.player) continue;
      const p = v.position, hw = v.spec.width / 2;
      const t = rayBox(origin, dir, p.x - hw, p.y, p.z - hw, p.x + hw, p.y + v.spec.height, p.z + hw);
      if (t !== null && t <= bestT) { bestT = t; best = v; }
    }
    // Les boules de feu se renvoient d'un coup : on peut les viser aussi (boîte un peu élargie).
    for (const f of this.fireballs) {
      if (f.removed) continue;
      const p = f.position, r = f.radius + 0.35;
      const t = rayBox(origin, dir, p.x - r, p.y - r, p.z - r, p.x + r, p.y + r, p.z + r);
      if (t !== null && t <= bestT) { bestT = t; best = f; }
    }
    return best ? { entity: best, distance: bestT } : null;
  }

  /**
   * Coup porté par le joueur. `knockbackDir` : direction horizontale du recul (Vector3 ou { x, z }) ;
   * à défaut, la créature est repoussée à l'opposé du joueur.
   * @returns true si le coup a porté (false : morte ou invulnérable pendant 0,5 s).
   */
  attack(entity, damage, knockbackDir, { critical = false } = {}) {
    const pl = this.player;
    if (entity instanceof Fireball) {
      // Boule de feu renvoyée dans la direction du regard du joueur.
      if (entity.removed) return false;
      const look = pl?.lookDir ?? knockbackDir;
      if (!look) return false;
      entity.deflect(look, pl);
      return true;
    }
    if (entity instanceof Vehicle) return this.hitVehicle(entity);
    if (!(entity instanceof Mob) || !entity.alive) return false;
    let dir = knockbackDir;
    if (!dir || (dir.x === 0 && dir.z === 0)) {
      const pp = pl?.position;
      dir = pp ? { x: entity.position.x - pp.x, z: entity.position.z - pp.z } : null;
    }
    const hit = entity.hurt(damage, dir, { critical, attacker: pl });
    if (!hit) return false;
    const s = entity.base;
    const survival = pl && !pl.dead && pl.mode === 'survie';
    for (const m of this.mobs) {
      if (m === entity || !m.alive || m.type !== entity.type && !m.tamed) continue;
      const near2 = m.position.distanceToSquared(entity.position);
      if (m.tamed) {
        // Les loups apprivoisés s'en prennent à ce que frappe leur maître (sauf à un des leurs).
        if (!entity.tamed && !m.sitting && near2 < 20 * 20) m.target = entity;
      } else if (s.neutral) {
        // Meute de loups, ours adultes défendant un petit : toute l'espèce alentour se fâche.
        if (survival && !entity.tamed && near2 < 16 * 16) m.provoke(pl);
      } else if (!s.hostile && near2 < 49) {
        // Le troupeau s'affole avec elle.
        m.panicTime = Math.max(m.panicTime, 3);
        m.threat = entity.threat;
      }
    }
    // Ελίζ : qui frappe un passant, un juge, un avocat ou un greffier a affaire aux gendarmes et aux agents.
    if (survival && s.elise && !s.hostile && !s.guard && !s.fugitive) this.alertGuards(entity, pl);
    return true;
  }

  /** Les gendarmes et agents qui voient `victim` se faire frapper s'en prennent à `attacker`. */
  alertGuards(victim, attacker) {
    let n = 0;
    for (const m of this.mobs) {
      if (m === victim || !m.alive || !m.base.guard) continue;
      if (m.position.distanceToSquared(victim.position) > GUARD_ALERT * GUARD_ALERT) continue;
      m.provoke(attacker);
      n++;
    }
    return n;
  }

  /**
   * Hostile le plus proche de `guard` à moins de `range` blocs, s'il le voit (gendarme, agent), ou null.
   * Appelé toutes les secondes par chaque garde sans cible.
   */
  findThreat(guard, range) {
    let best = null, bestD = range * range;
    for (const m of this.mobs) {
      if ((!m.hostile && !m.base.fugitive) || !m.alive || m.frozen) continue;
      const d = m.position.distanceToSquared(guard.position);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best && this.lineOfSight(guard, best) ? best : null;
  }

  // --- Véhicules ---------------------------------------------------------------------

  /** Pose un bateau ('bateau', opts.wood) ou un wagonnet ('wagonnet'), pieds en (x, y, z). */
  spawnVehicle(type, x, y, z, opts = {}) {
    const v = new Vehicle(type, x, y, z, opts);
    if (this.scene) v.attach(this.group);
    this.vehicles.push(v);
    events.emit('vehicle:place', { type, x, y, z });
    return v;
  }

  /** Le joueur monte dans le véhicule (s'il est libre). */
  mount(vehicle, player = this.player) {
    if (!player || vehicle.removed || vehicle.rider || player.vehicle || player.sneaking) return false;
    vehicle.rider = player;
    player.vehicle = vehicle;
    events.emit('vehicle:mount', { type: vehicle.type });
    return true;
  }

  /** Coup du joueur sur un véhicule : cassé au second coup (au premier en Créatif), il rend son objet. */
  hitVehicle(vehicle) {
    if (vehicle.removed) return false;
    const pl = this.player;
    const creative = !!(pl?.creative || pl?.mode === 'creatif');
    if (!vehicle.hit(creative)) return true;
    if (vehicle.rider) vehicle.rider.dismount?.();
    const p = vehicle.position;
    if (!creative) this.spawnItem(p.x, p.y + 0.4, p.z, { id: vehicle.item, count: 1 });
    events.emit('vehicle:break', { type: vehicle.type, wood: vehicle.wood, x: p.x, y: p.y, z: p.z });
    return true;
  }

  /** Rôdeur d'ombre : il disparaît et reparaît sur un sol libre à quelques blocs de là. */
  teleportAway(mob) {
    return teleportAway(this, mob);
  }

  /** Dégâts infligés au joueur par une créature ou un projectile (l'invulnérabilité est gérée par le joueur). */
  hurtPlayer(attacker, amount, source, dx, dz) {
    const pl = this.player;
    if (!pl || pl.dead || typeof pl.damage !== 'function') return false;
    const knockback = new THREE.Vector3(dx, 0, dz);
    if (knockback.lengthSq() > 0) knockback.normalize();
    const hit = pl.damage(amount, { source, knockback, attacker });
    // Créatures inventées : poison (herboriste, squelette des marais, araignée venimeuse), faim (momie), lenteur
    // (squelette givré), faiblesse (squelette des sables), coups et projectiles.
    const fx = attacker?.base;
    if (hit && fx && pl.vitals?.addEffect && pl.mode !== 'creatif') {
      if (fx.poisons) pl.vitals.addEffect('poison', fx.poisons);
      if (fx.hungers) pl.vitals.addEffect('faim', fx.hungers);
      if (fx.chills) pl.vitals.addEffect('lenteur', fx.chills);
      if (fx.weakens) pl.vitals.addEffect('faiblesse', fx.weakens);
    }
    if (hit && attacker instanceof Mob && attacker.alive) {
      // Les loups apprivoisés défendent leur maître.
      for (const m of this.mobs) {
        if (m.tamed && m.alive && !m.sitting && m !== attacker && !m.target
          && m.position.distanceToSquared(pl.position) < 20 * 20) m.target = attacker;
      }
    }
    return hit;
  }

  /**
   * Coup de mêlée d'une créature sur sa cible (le joueur ou une autre créature). Le sanglier ardent
   * projette sa cible en l'air ; le squelette flétri inflige le flétrissement au joueur.
   */
  hurtTarget(attacker, target, amount, dx, dz) {
    const s = attacker?.base;
    if (attacker?.status?.type === 'faiblesse') amount = Math.max(0.5, amount - 2); // créature affaiblie
    if (target === this.player) {
      const hit = this.hurtPlayer(attacker, amount, 'mob', dx, dz);
      if (hit && s?.charges && target.velocity) {
        // Le sanglier projette en l'air ; la pile de dossiers repousse loin, à ras du sol.
        const len = Math.hypot(dx, dz) || 1, push = s.shoves ? 9 : 5;
        target.velocity.x += dx / len * push;
        target.velocity.z += dz / len * push;
        target.velocity.y = Math.max(target.velocity.y, s.shoves ? 5 : 9);
        target.onGround = false;
      }
      if (hit && s?.withers) this.applyWither(s.withers);
      if (hit && s?.erases && target.xp?.drain && !target.creative) {
        // Effaceur (Ιωάννα) : chaque coup efface des souvenirs, qui s'envolent en éclats bleutés.
        const lost = target.xp.drain(s.erases);
        if (lost > 0) {
          const p = target.position;
          this.particles('erase', p.x, p.y + 1.2, p.z, 14, { speed: 1.6, size: 0.12 });
          events.emit('ioanna:erase', { lost, x: p.x, y: p.y, z: p.z });
        }
      }
      return hit;
    }
    if (target instanceof Mob) {
      const hit = target.hurt(amount, { x: dx, z: dz }, { attacker, knockback: s?.charges ? 1.4 : 0.6 });
      if (hit && s?.charges) target.body.velocity.y = s.shoves ? 5 : 8;
      return hit;
    }
    return false;
  }

  /**
   * Flétrissement (squelette flétri) : le joueur perd 1 PV toutes les 2 s pendant `seconds` secondes
   * (dégâts de source 'fletrissement', qui peuvent tuer, contrairement à la faim). L'effet est recopié
   * dans `player.vitals.effects` ({ type: 'fletrissement', seconds }) pour l'affichage.
   */
  applyWither(seconds) {
    const pl = this.player;
    if (!pl || pl.dead || pl.mode === 'creatif' || pl.creative) return;
    this.wither = Math.max(this.wither, seconds);
    this.syncWitherEffect();
  }

  syncWitherEffect() {
    const fx = this.player?.vitals?.effects;
    if (!Array.isArray(fx)) return;
    const e = fx.find((x) => x.type === 'fletrissement');
    if (this.wither > 0) {
      if (e) e.seconds = this.wither;
      else fx.push({ type: 'fletrissement', seconds: this.wither });
    } else if (e) e.seconds = 0;
  }

  updateWither() {
    if (this.wither <= 0) return;
    const pl = this.player;
    if (!pl || pl.dead) { this.wither = 0; this.witherClock = 0; this.syncWitherEffect(); return; }
    this.wither = Math.max(0, this.wither - TICK);
    if (++this.witherClock >= WITHER_PERIOD) {
      this.witherClock = 0;
      if (typeof pl.damage === 'function') pl.damage(1, { source: 'fletrissement' });
    }
    if (this.wither <= 0) this.witherClock = 0;
    this.syncWitherEffect();
  }

  shootArrow(mob, target) {
    // Bonhomme de givre, herboriste : boule de neige ou fiole plutôt qu'une flèche.
    if (mob.base?.projectile) return this.shootFireball(mob, target, mob.base.projectile);
    const from = new THREE.Vector3(mob.position.x, mob.position.y + mob.spec.eye - 0.15, mob.position.z);
    const th = target.height ?? target.spec?.height ?? 1.8;
    const to = new THREE.Vector3(target.position.x, target.position.y + th * 0.65, target.position.z);
    const velocity = aimArrow(from, to, this.rng);
    from.addScaledVector(velocity, 0.5 / velocity.length());
    const arrow = new Arrow(from, velocity, { shooter: mob, damage: 2 + Math.floor(this.rng() * 3) });
    if (this.scene) arrow.attach(this.group);
    this.arrows.push(arrow);
    return arrow;
  }

  /**
   * Flèche tirée par le joueur dans la direction de son regard. `speed` : fraction de la vitesse d'une
   * flèche (1 = 26 blocs/s), `damage` : dégâts à l'impact.
   */
  shootPlayerArrow(player, speed, damage, payload = null) {
    const dir = player.lookDir.clone().normalize();
    const eye = player.eye ?? new THREE.Vector3(player.position.x, player.position.y + (player.eyeHeight ?? 1.62), player.position.z);
    const from = new THREE.Vector3(eye.x, eye.y - 0.1, eye.z).addScaledVector(dir, 0.5);
    const arrow = new Arrow(from, dir.multiplyScalar(ARROW_SPEED * speed), { shooter: player, damage, payload });
    if (this.scene) arrow.attach(this.group);
    this.arrows.push(arrow);
    return arrow;
  }

  /**
   * Flèche tirée par un distributeur depuis `from` dans la direction `dir` (vecteurs { x, y, z }) :
   * elle touche le joueur et les créatures.
   */
  dispenseArrow(from, dir, { speed = 0.9, damage = 3 } = {}) {
    const d = new THREE.Vector3(dir.x, dir.y, dir.z).normalize();
    const arrow = new Arrow(new THREE.Vector3(from.x, from.y, from.z), d.multiplyScalar(ARROW_SPEED * speed), { shooter: null, damage });
    arrow.dispensed = true;
    if (this.scene) arrow.attach(this.group);
    this.arrows.push(arrow);
    return arrow;
  }

  /** Une flèche du joueur touche une créature. */
  arrowHitMob(arrow, mob) {
    const v = arrow.velocity;
    return mob.hurt(arrow.damage, { x: v.x, z: v.z }, { attacker: arrow.shooter, knockback: 0.5, projectile: true });
  }

  /**
   * Flèche à effet qui touche `target` (joueur ou créature) en `at` : l'effet de la potion, au huitième de sa
   * durée (soin : moitié de la potion), et une gerbe de carrés colorés.
   */
  arrowEffect(arrow, target, at) {
    const e = arrow.effect;
    if (!e || !target) return;
    if (target === this.player) {
      const v = target.vitals;
      if (e.type === 'soin' || e.type === 'blessure') v?.addEffect?.(e.type, 0, { amount: Math.max(1, Math.round((e.amount ?? 4) / 2)) });
      else v?.addEffect?.(e.type, Math.max(3, Math.round((e.seconds ?? 0) / 8)), { amount: e.amount, level: e.level ?? 1 });
    } else target.applyEffect?.(e, arrow.color);
    events.emit('arrow:effect', { x: at.x, y: at.y, z: at.z, color: arrow.color, target });
  }

  /** Boule de feu tirée par `mob` vers `target` ('petite' : flambeur, 'grosse' : spectre, 'boulette' : papier). */
  shootFireball(mob, target, kind = 'petite') {
    const big = kind === 'grosse', paper = kind === 'boulette' || kind === 'larme' || kind === 'note' || kind === 'jet';
    const p = mob.position;
    const th = target.height ?? target.spec?.height ?? 1.8;
    const to = new THREE.Vector3(target.position.x, target.position.y + th * 0.5, target.position.z);
    // On ne tire que face à sa cible : le corps est remis dans l'axe au moment du tir.
    const dx = to.x - p.x, dz = to.z - p.z;
    if (Math.hypot(dx, dz) > 1e-3) { mob.yaw = Math.atan2(dx, dz); mob.faceYaw = undefined; }
    const fx = Math.sin(mob.yaw), fz = Math.cos(mob.yaw);
    // Elle naît devant la créature (la bouche du spectre), pas en son centre ni dans son dos.
    const reach = mob.spec.width / 2 + 0.4;
    const from = new THREE.Vector3(p.x + fx * reach, p.y + mob.spec.eye - (big ? 0.4 : 0.2), p.z + fz * reach);
    const speed = big ? 11 : kind === 'note' ? 15 : kind === 'jet' ? 16 : paper ? 12 : 14, spread = big ? 0.02 : paper ? 0.05 : 0.07;
    const ball = new Fireball(kind, from, aimFireball(from, to, speed, this.rng, spread), { shooter: mob });
    if (this.scene) ball.attach(this.group);
    this.fireballs.push(ball);
    events.emit('mob:shoot', { mob, x: p.x, y: p.y, z: p.z, type: mob.type, kind });
    return ball;
  }

  /** Une boule de feu touche le joueur : brûlure (petite), choc (grosse, qui explose ensuite), ou boulette de papier. */
  fireballHitPlayer(ball) {
    const pl = this.player, v = ball.velocity;
    const source = ball.big || ball.paper ? 'projectile' : 'feu';
    const hit = this.hurtPlayer(ball.shooter instanceof Mob ? ball.shooter : null, ball.cfg.damage, source, v.x, v.z);
    if (hit && source === 'feu' && pl.vitals) pl.vitals.fire = Math.max(pl.vitals.fire ?? 0, ball.cfg.fire);
    return hit;
  }

  /** Une boule de feu touche une créature ; un spectre frappé par sa propre boule renvoyée en meurt. */
  fireballHitMob(ball, mob) {
    if (!ball.big && !ball.paper && mob.base.fireImmune) return false;
    const attacker = ball.shooter === this.player ? this.player : ball.shooter;
    const v = ball.velocity;
    const dmg = ball.deflected && mob.base.ghast ? mob.maxHp * 10 : ball.cfg.damage;
    mob.hurtTime = 0;
    const hit = mob.hurt(dmg, { x: v.x, z: v.z }, { attacker });
    if (hit && !ball.paper && !mob.base.fireImmune) mob.fireTime = Math.max(mob.fireTime, 5);
    return hit;
  }

  /**
   * Dynamite allumée en entité, posée au centre de la case (x, y, z). `fuse` en ticks.
   * @returns la PrimedDynamite créée
   */
  primeDynamite(x, y, z, fuse = DYNAMITE_FUSE, { velocity = null, kind = 'dynamite' } = {}) {
    const d = new PrimedDynamite(x + 0.5, y, z + 0.5, fuse, { velocity, rng: this.rng, kind });
    if (this.scene) d.attach(this.group, buildBlockMesh);
    this.dynamites.push(d);
    return d;
  }

  /**
   * Allume un feu en (x, y, z) si la case est de l'air posée sur un bloc solide.
   * @returns true si le feu a pris
   */
  ignite(x, y, z) {
    const fire = BLOCK.FEU;
    if (fire === undefined || typeof this.world.setBlock !== 'function') return false;
    const r = this.reader;
    if (!r.ready(x, z) || r.get(x, y, z) !== 0 || !SOLID[r.get(x, y - 1, z)]) return false;
    if (!this.world.setBlock(x, y, z, fire)) return false;
    events.emit('block:place', { x, y, z, num: fire, by: 'mob' });
    return true;
  }

  /** La créature voit-elle la cible ? (aucun bloc solide entre les yeux) */
  lineOfSight(mob, target) {
    const r = this.reader;
    const ax = mob.position.x, ay = mob.position.y + mob.spec.eye, az = mob.position.z;
    const eye = target.eyeHeight ?? target.spec?.eye ?? 1.62;
    return this.clearLine(ax, ay, az, target.position.x, target.position.y + eye, target.position.z, r);
  }

  clearLine(ax, ay, az, bx, by, bz, r = this.reader) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const steps = Math.ceil(Math.hypot(dx, dy, dz) / 0.5);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (SOLID[r.get(Math.floor(ax + dx * t), Math.floor(ay + dy * t), Math.floor(az + dz * t))]) return false;
    }
    return true;
  }

  /** Particules d'effet (cœurs, fumée) ; sans scène, rien n'est affiché. */
  particles(kind, x, y, z, n = 1, opts) {
    this.effects?.spawn(kind, x, y, z, n, opts);
  }

  // --- Interaction, élevage, tonte, apprivoisement --------------------------------------

  /**
   * Clic droit du joueur sur une créature, avec l'objet qu'il tient :
   *   - nourriture de l'espèce : un adulte a envie de se reproduire (cœurs), un petit grandit plus vite ;
   *   - cisailles sur un mouton adulte non tondu : 1 à 3 laines de sa couleur ;
   *   - os sur un loup sauvage : une chance sur trois de l'apprivoiser ; os sur un loup apprivoisé blessé : soin ;
   *   - main vide (ou autre objet) sur un loup apprivoisé : assis / debout.
   * @returns true si l'interaction a eu lieu (le joueur ne doit alors ni poser de bloc ni manger).
   */
  interact(entity, player = this.player) {
    if (entity instanceof Vehicle) return this.mount(entity, player);
    if (!(entity instanceof Mob) || !entity.alive || !player) return false;
    const held = player.heldItem?.key ?? player.selectedStack?.id ?? null;
    // Étiquette, laisse, selle, monture (src/gameplay/attelage.js) : avant les gestes propres aux espèces.
    for (const fn of MOB_INTERACTIONS) if (fn({ manager: this, mob: entity, player, held })) return true;
    const s = entity.base, p = entity.position;
    const top = p.y + entity.spec.height + 0.25;

    // Œuf d'apparition de la même espèce : un petit apparaît à côté (un adulte pour les espèces sans petits).
    const egg = getItem(held)?.spawns;
    if (egg) {
      if (egg !== entity.type) return false;
      return !!this.spawnFromEgg(egg, p.x, p.y, p.z, player, { baby: true });
    }

    if (s.piglin && held === 'lingot_or') {
      // Troc : le groinard prend le lingot, l'examine 3 s puis lâche un objet. Pas s'il est en colère.
      if (entity.baby || entity.angryTicks > 0 || entity.barterTicks > 0) return false;
      this.consumeHeld(player);
      entity.barterTicks = BARTER_TICKS;
      entity.target = null;
      entity.stopNav();
      events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, barter: true });
      return true;
    }

    if (s.counsel && held === 'papier') {
      // Conseil : l'avocat prend la feuille, rédige 2,5 s puis remet un texte juridique.
      if (entity.counselTicks > 0 || entity.panicTime > 0) return false;
      this.consumeHeld(player);
      entity.counselTicks = COUNSEL_TICKS;
      entity.target = null;
      entity.stopNav();
      if (player.position) entity.faceToward(player.position.x - p.x, player.position.z - p.z);
      events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, counsel: true });
      return true;
    }

    if (s.judge && (held === 'dossier' || held === 'piece_conviction')) {
      // Juge : un dossier contre un mandat d'arrêt, une pièce à conviction contre une récompense.
      if (entity.angryTicks > 0) return false;
      entity.stopNav();
      if (player.position) entity.faceToward(player.position.x - p.x, player.position.z - p.z);
      if (held === 'piece_conviction') {
        this.consumeHeld(player);
        this.giveTo(entity, player, rollVerdict(this.rng));
        this.particles('spark', p.x, top, p.z, 8, { size: 0.16 });
        this.message('Justice est rendue : le juge vous récompense.', 'ok');
        events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, verdict: true });
        return true;
      }
      const fugitive = this.issueWarrant(entity, player);
      if (!fugitive) { this.message('Le juge n\'a aucun prévenu à poursuivre ici pour l\'instant.', 'warn'); return true; }
      this.consumeHeld(player);
      const hasWarrant = player.inventory?.slots?.some?.((st) => st?.id === 'mandat_arret');
      if (!hasWarrant) this.giveTo(entity, player, [{ id: 'mandat_arret', count: 1 }]);
      const info = this.warrantInfo(player);
      this.message(`Mandat d'arrêt : un prévenu en fuite se cache à ${info.distance} blocs, ${info.direction}.`, 'info');
      events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, warrant: true });
      return true;
    }

    if (held === 'seau' && (entity.type === 'vache' || entity.type === 'vache_champignon') && !entity.baby) {
      // Traite : le seau vide devient un seau de lait.
      if (!player.creative && player.mode !== 'creatif' && player.inventory) {
        const slot = player.selected ?? 0;
        if ((player.inventory.get?.(slot)?.count ?? 1) <= 1) player.inventory.set(slot, { id: 'seau_lait', count: 1 });
        else { player.inventory.removeFrom(slot, 1); player.inventory.add('seau_lait', 1); }
      }
      events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, milk: true });
      return true;
    }

    if (entity.type === 'vache_champignon' && !entity.baby) {
      // Bol : un ragoût de champignons. Cisailles : la vache perd ses champignons et redevient une vache.
      if (held === 'bol') {
        this.consumeHeld(player);
        if (player.inventory?.add?.('ragout_champignons', 1) > 0) this.spawnItem(p.x, p.y + 1, p.z, { id: 'ragout_champignons', count: 1 });
        events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, milk: true });
        return true;
      }
      if (held === 'cisailles') {
        const shroom = entity.variant === 'brune' ? 'champignon_brun' : 'champignon_rouge';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          this.spawnItem(p.x, p.y + 1.3, p.z, { id: shroom, count: 1 }, { velocity: { x: Math.cos(a) * 2, y: 4, z: Math.sin(a) * 2 } });
        }
        player.useDurability?.(player.selected, 1);
        const cow = this.spawnMob('vache', p.x, p.y, p.z, { yaw: entity.yaw, variant: 'tempere' });
        if (entity.name) cow.name = entity.name;
        entity.removed = true;
        events.emit('mob:unshroom', { x: p.x, y: p.y, z: p.z, h: entity.spec.height, w: entity.spec.width, brown: entity.variant === 'brune' });
        return true;
      }
    }

    if (held === 'cisailles' && entity.type === 'mouton') {
      if (entity.sheared || entity.baby) return false;
      entity.sheared = true;
      const n = 1 + Math.floor(this.rng() * 3);
      for (let i = 0; i < n; i++) this.spawnItem(p.x, p.y + 0.8, p.z, { id: woolItem(entity.variant), count: 1 });
      player.useDurability?.(player.selected, 1);
      events.emit('mob:ambient', { mob: entity, x: p.x, y: p.y, z: p.z, type: entity.type, shear: true });
      return true;
    }

    if (held && held === s.food) {
      if (entity.baby) {
        // Chaque bouchée fait gagner 10 % du temps de croissance restant.
        entity.growTicks = Math.floor(entity.growTicks * 0.9);
        this.consumeHeld(player);
        this.particles('spark', p.x, top, p.z, 3, { speed: 0.5, size: 0.14 });
        return true;
      }
      if (entity.loveTicks > 0 || entity.breedCooldown > 0) return false;
      entity.loveTicks = LOVE_TICKS;
      entity.panicTime = 0;
      this.consumeHeld(player);
      this.particles('heart', p.x, top, p.z, 5);
      return true;
    }

    if (s.tameFood) {
      if (held === s.tameFood && !entity.tamed) {
        if (entity.angryTicks > 0 || entity.baby) return false;
        this.consumeHeld(player);
        if (this.rng() < 1 / 3) {
          entity.tamed = true;
          entity.maxHp = s.tamedHp;
          entity.hp = s.tamedHp;
          entity.target = null;
          entity.sitting = true;
          this.particles('heart', p.x, top, p.z, 7);
        } else this.particles('smoke', p.x, top, p.z, 5, { size: 0.22 });
        return true;
      }
      if (entity.tamed) {
        if (held === s.tameFood && entity.hp < entity.maxHp) {
          entity.hp = Math.min(entity.maxHp, entity.hp + 8);
          this.consumeHeld(player);
          this.particles('heart', p.x, top, p.z, 2);
        } else {
          entity.sitting = !entity.sitting;
          entity.target = null;
        }
        return true;
      }
    }
    return false;
  }

  /** Fin du troc : l'objet tiré est lancé vers le joueur. */
  finishBarter(mob) {
    mob.barterTicks = 0;
    if (!mob.alive) return null;
    const p = mob.position, pl = this.player;
    const stack = rollBarter(this.rng);
    let vx = Math.sin(mob.yaw), vz = Math.cos(mob.yaw);
    if (pl) {
      const dx = pl.position.x - p.x, dz = pl.position.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.1) { vx = dx / d; vz = dz / d; }
    }
    this.particles('spark', p.x, p.y + mob.spec.height + 0.2, p.z, 4, { size: 0.16 });
    return this.spawnItem(p.x + vx * 0.5, p.y + 1.1, p.z + vz * 0.5, stack, { velocity: { x: vx * 2.2, y: 3, z: vz * 2.2 } });
  }

  /** Fin du conseil : l'avocat tend au joueur le texte qu'il a rédigé. */
  finishCounsel(mob) {
    mob.counselTicks = 0;
    if (!mob.alive) return null;
    const p = mob.position, pl = this.player;
    const stack = rollCounsel(this.rng);
    let vx = Math.sin(mob.yaw), vz = Math.cos(mob.yaw);
    if (pl) {
      const dx = pl.position.x - p.x, dz = pl.position.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.1) { vx = dx / d; vz = dz / d; }
    }
    this.particles('paper', p.x, p.y + mob.spec.height + 0.2, p.z, 4, { size: 0.16 });
    events.emit('mob:ambient', { mob, x: p.x, y: p.y, z: p.z, type: mob.type, counsel: true, done: true, item: stack.id });
    return this.spawnItem(p.x + vx * 0.5, p.y + 1.1, p.z + vz * 0.5, stack, { velocity: { x: vx * 2, y: 3, z: vz * 2 } });
  }

  // --- Défis d'Ελίζ ---------------------------------------------------------------------

  /** Message au joueur (toast du HUD, via l'événement `elise:message`). */
  message(text, kind = 'info') {
    events.emit('elise:message', { text, kind });
  }

  /** `mob` tend des objets au joueur (lancés vers lui). */
  giveTo(mob, player, stacks) {
    const p = mob.position;
    let vx = Math.sin(mob.yaw), vz = Math.cos(mob.yaw);
    if (player?.position) {
      const dx = player.position.x - p.x, dz = player.position.z - p.z, d = Math.hypot(dx, dz);
      if (d > 0.1) { vx = dx / d; vz = dz / d; }
    }
    for (const stack of stacks) this.spawnItem(p.x + vx * 0.5, p.y + 1.1, p.z + vz * 0.5, stack, { velocity: { x: vx * 2, y: 3, z: vz * 2 } });
  }

  /** Prévenu en fuite poursuivi (vivant), ou null. */
  get fugitive() {
    const f = this.warrant;
    return f && f.alive && !f.removed && this.mobs.includes(f) ? f : null;
  }

  /**
   * Mandat d'arrêt : fait apparaître un prévenu en fuite dans la ville, entre 40 et 72 blocs du juge (au niveau
   * des rues), ou garde celui qui court encore. Rend le prévenu, ou null si aucun endroit ne convient.
   */
  issueWarrant(judge, player = this.player) {
    if (this.fugitive) return this.fugitive;
    const c = judge?.position ?? player.position, rng = this.rng;
    for (let attempt = 0; attempt < 24; attempt++) {
      const a = rng() * Math.PI * 2, d = WARRANT_MIN + rng() * (WARRANT_MAX - WARRANT_MIN);
      const x = Math.floor(c.x + Math.cos(a) * d), z = Math.floor(c.z + Math.sin(a) * d);
      if (!this.reader.ready(x, z)) continue;
      const y = findGround(this.reader, x, STREET_Y, z, SPECIES.prevenu_en_fuite.height, 3, 3);
      if (y === null) continue;
      const mob = this.trySpawn('prevenu_en_fuite', x + 0.5, y, z + 0.5);
      if (!mob) continue;
      this.warrant = mob;
      return mob;
    }
    return null;
  }

  /** Distance (blocs) et direction (« au nord-est ») du prévenu poursuivi, vues depuis le joueur ; null sinon. */
  warrantInfo(player = this.player) {
    const f = this.fugitive;
    if (!f || !player?.position) return null;
    const dx = f.position.x - player.position.x, dz = f.position.z - player.position.z;
    return { distance: Math.round(Math.hypot(dx, dz)), direction: directionText(dx, dz), dx, dz, mob: f };
  }

  /** Boss en vie (le plus proche), ou null. */
  get boss() {
    let best = null, bestD = Infinity;
    const p = this.player?.position;
    for (const m of this.mobs) {
      if (!m.base.boss || !m.alive) continue;
      const d = p ? m.position.distanceToSquared(p) : 0;
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  /**
   * Recueil du droit posé sur la barre du tribunal en (x, y, z) : le Grand Contentieux surgit devant la barre.
   * Un seul à la fois. Rend le boss, ou null.
   */
  summonBoss(x, y, z) {
    if (this.boss) return null;
    const spec = SPECIES.grand_contentieux;
    for (const [dx, dz] of [[0, 4], [0, -4], [4, 0], [-4, 0], [3, 3], [-3, -3], [0, 6], [0, -6]]) {
      const bx = Math.floor(x) + dx, bz = Math.floor(z) + dz;
      const gy = findGround(this.reader, bx, Math.floor(y), bz, spec.height, 3, 4);
      if (gy === null) continue;
      const mob = this.trySpawn('grand_contentieux', bx + 0.5, gy, bz + 0.5);
      if (!mob) continue;
      if (this.player) mob.target = this.player;
      this.particles('paper', bx + 0.5, gy + 2, bz + 0.5, 24, { speed: 2, size: 0.22 });
      this.particles('smoke', bx + 0.5, gy + 1, bz + 0.5, 16, { size: 0.4 });
      events.emit('elise:boss', { mob, phase: 1 });
      return mob;
    }
    return null;
  }

  /** Barre de vie : { name, hp, maxHp, enraged } du boss proche, ou null. */
  bossInfo() {
    const b = this.boss, p = this.player?.position;
    if (!b || (p && b.position.distanceToSquared(p) > BOSS_RANGE * BOSS_RANGE)) return null;
    return { type: b.type, hp: Math.max(0, b.hp), maxHp: b.maxHp, enraged: !!b.enraged };
  }

  /** Le boss appelle `n` créatures `type` en renfort autour de lui (plafonné). */
  summonMinions(mob, type, n) {
    let around = 0;
    for (const m of this.mobs) if (m.alive && m.type === type && m.position.distanceToSquared(mob.position) < 24 * 24) around++;
    const out = [];
    const spec = SPECIES[type];
    for (let i = 0; i < n * 3 && out.length < n && around + out.length < MINION_CAP; i++) {
      const a = this.rng() * Math.PI * 2, r = 2 + this.rng() * 3;
      const x = Math.floor(mob.position.x + Math.cos(a) * r), z = Math.floor(mob.position.z + Math.sin(a) * r);
      const y = findGround(this.reader, x, Math.floor(mob.position.y), z, Math.min(spec.height, 2), 3, 3);
      if (y === null) continue;
      const m = this.trySpawn(type, x + 0.5, y + (spec.paper ? 1 : 0), z + 0.5);
      if (!m) continue;
      m.target = mob.target;
      this.particles('paper', x + 0.5, y + 1, z + 0.5, 6, { size: 0.16 });
      out.push(m);
    }
    return out;
  }

  /** Retire un exemplaire de l'objet tenu (rien en Créatif). */
  /**
   * Œuf d'apparition : fait apparaître une créature `type` pieds en (x, y, z), tournée vers le joueur, puis
   * consomme l'œuf (sauf en Créatif). N'importe quelle créature, dans n'importe quelle dimension.
   * @param opts options de spawnMob (baby, variant, size…)
   * @returns la créature, ou null si l'espèce est inconnue
   */
  spawnFromEgg(type, x, y, z, player = this.player, opts = {}) {
    if (!SPECIES[type]) return null;
    const mob = this.spawnMob(type, x, y, z, opts);
    mob.persistent = true; // posée par le joueur : ne disparaît ni au loin, ni en Paisible, et se sauvegarde
    if (player?.position) mob.faceToward(player.position.x - x, player.position.z - z);
    if (player) this.consumeHeld(player);
    events.emit('mob:ambient', { mob, x, y, z, type });
    this.riseFromGround(mob);
    return mob;
  }

  /**
   * Mort-vivant qui sort de terre (chevaux, dromadaire, villageois zombie) : il surgit par à-coups dans un
   * soulèvement de terre (src/gameplay/morts-vivants.js fait avancer `emerge` et les gerbes).
   */
  riseFromGround(mob) {
    if (!mob?.base.undead || mob.base.nether || this.inNether) return;
    const p = mob.position;
    const num = this.world?.getBlock?.(Math.floor(p.x), Math.floor(p.y) - 1, Math.floor(p.z)) ?? 0;
    if (!SOLID[num]) return;
    mob.emerge = 1;
    mob.emergeNum = num;
    events.emit('mob:emerge', { mob, x: p.x, y: p.y, z: p.z, w: mob.spec.width, h: mob.spec.height, num });
  }

  consumeHeld(player) {
    if (player.creative || player.mode === 'creatif') return;
    player.inventory?.removeFrom?.(player.selected ?? 0, 1);
  }

  /** Partenaire pour `mob` : un adulte de son espèce, lui aussi nourri, à moins de 8 blocs. */
  findMate(mob) {
    let best = null, bestD = 64;
    for (const o of this.mobs) {
      if (o === mob || !canMate(mob.type, o.type) || !o.alive || o.baby || o.loveTicks <= 0) continue;
      const d = o.position.distanceToSquared(mob.position);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  /** Bloc d'eau libre (eau dessus ou air) le plus proche de (x, y, z) dans un rayon `r`, ou null. */
  waterNear(x, y, z, r) {
    const rd = this.reader, bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    let best = null, bestD = Infinity;
    for (let dy = -3; dy <= 1; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const wx = bx + dx, wy = by + dy, wz = bz + dz;
          if (!IS_WATER[rd.get(wx, wy, wz)]) continue;
          const d = dx * dx + dy * dy * 2 + dz * dz;
          if (d < bestD) { bestD = d; best = { x: wx, y: wy, z: wz }; }
        }
      }
    }
    return best;
  }

  /** Adulte de la même espèce le plus proche (pour un petit), ou null. */
  nearestAdult(mob, range) {
    let best = null, bestD = range * range;
    for (const o of this.mobs) {
      if (o === mob || o.type !== mob.type || !o.alive || o.baby) continue;
      const d = o.position.distanceToSquared(mob.position);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  /** Naissance : un petit apparaît entre ses parents, qui devront attendre 5 minutes. */
  breed(a, b) {
    if (!a.alive || !b.alive || a.loveTicks <= 0 || b.loveTicks <= 0) return null;
    a.loveTicks = b.loveTicks = 0;
    a.breedCooldown = b.breedCooldown = BREED_COOLDOWN;
    const x = (a.position.x + b.position.x) / 2, z = (a.position.z + b.position.z) / 2;
    const y = Math.max(a.position.y, b.position.y);
    if (a.type === 'grenouille') {
      // Les grenouilles pondent dans l'eau : une poignée de têtards en éclot.
      const water = this.waterNear(x, y, z, 6);
      if (water) {
        const n = 2 + Math.floor(this.rng() * 3);
        let first = null;
        for (let i = 0; i < n; i++) {
          const t = this.spawnMob('tetard', water.x + 0.5 + (this.rng() - 0.5) * 0.6, water.y + 0.2, water.z + 0.5 + (this.rng() - 0.5) * 0.6);
          t.pop = 1;
          first ??= t;
        }
        this.particles('heart', x, y + a.spec.height + 0.2, z, 8, { spread: 0.6 });
        events.emit('mob:spawnlaid', { x: water.x + 0.5, y: water.y + 0.6, z: water.z + 0.5, n });
        events.emit('mob:breed', { x, y, z, type: a.type, baby: first });
        return first;
      }
    }
    const type = a.type === b.type ? a.type : hybridOf(a.type, b.type);
    const baby = this.spawnMob(type, x, y, z, {
      baby: true, growTicks: GROW_TICKS, variant: type === a.type ? (this.rng() < 0.5 ? a : b).variant : undefined,
    });
    this.particles('heart', x, y + a.spec.height + 0.2, z, 8, { spread: 0.6 });
    events.emit('mob:breed', { x, y, z, type: a.type, baby });
    return baby;
  }

  /** L'ours adulte défend ses petits : le joueur s'approche-t-il d'un ourson voisin ? */
  cubThreatened(mob) {
    const pl = this.player;
    if (!pl || pl.dead) return false;
    for (const o of this.mobs) {
      if (o.type !== mob.type || !o.baby || !o.alive) continue;
      if (o.position.distanceToSquared(mob.position) > 16 * 16) continue;
      if (o.position.distanceToSquared(pl.position) < 6 * 6) return true;
    }
    return false;
  }

  /**
   * Une créature vient de brouter en `g` = { x, y, z, tall }. Seuls les moutons tondus et les agneaux
   * entament vraiment le sol (herbes hautes arrachées, bloc d'herbe changé en terre) : la laine repousse,
   * le petit grandit plus vite.
   */
  grassEaten(mob, g) {
    if (mob.type !== 'mouton' || (!mob.sheared && !mob.baby)) return;
    if (typeof this.world.setBlock === 'function') {
      const before = this.reader.get(g.x, g.y, g.z);
      if (this.world.setBlock(g.x, g.y, g.z, g.tall ? BLOCK.AIR : BLOCK.TERRE)) {
        events.emit('block:break', { x: g.x, y: g.y, z: g.z, num: before, by: 'mob' });
      }
    }
    mob.sheared = false;
    if (mob.baby) mob.growTicks = Math.floor(mob.growTicks * 0.9);
  }

  // --- Explosions ---------------------------------------------------------------------------

  /** Le rampeur explose : il disparaît sans butin. */
  explodeMob(mob) {
    const p = mob.position;
    mob.removed = true;
    mob.looted = true;
    this.explode(p.x, p.y + mob.spec.height * 0.5, p.z, mob.base.power ?? 3, { source: mob });
  }

  /**
   * Explosion de puissance `power` (rampeur : 3) centrée en (x, y, z).
   *   - Créatures et joueur à moins de 2 × power blocs : dégâts (i² + i) / 2 × 14 × power + 1, où
   *     i = (1 − distance / (2 × power)) × part du corps exposée (0 derrière un mur) ; recul proportionnel.
   *   - Blocs : des rayons partent du centre avec une force power × (0,7 à 1,3), perdent 0,225 par pas de
   *     0,3 bloc et (résistance + 0,3) × 0,3 dans chaque bloc traversé ; tout bloc atteint avec une force
   *     restante est détruit (la roche-mère et les liquides jamais) et lâche ses objets.
   *   - Publie `explosion` { x, y, z, power } et `block:break` (by: 'explosion') pour chaque bloc.
   * @param opts { source (créature à l'origine, épargnée), breakBlocks (défaut true) }
   * @returns { blocks: nombre de blocs détruits, hurt: nombre d'entités touchées }
   */
  explode(x, y, z, power, { source = null, breakBlocks = true, fire = false } = {}) {
    const reader = this.reader, rng = this.rng, world = this.world;
    const radius = power * 2;

    // 1. Dégâts aux êtres vivants (avant de casser les blocs : un mur protège).
    const hurt = this.blastHit(x, y, z, power, source);
    const pl = this.player;

    // 2. Blocs détruits selon leur résistance.
    const destroyed = new Map();
    if (breakBlocks && typeof world.setBlock === 'function') {
      const N = EXPLOSION_RAYS;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
        if (i > 0 && i < N - 1 && j > 0 && j < N - 1 && k > 0 && k < N - 1) continue;
        let dx = i / (N - 1) * 2 - 1, dy = j / (N - 1) * 2 - 1, dz = k / (N - 1) * 2 - 1;
        const len = Math.hypot(dx, dy, dz);
        dx = dx / len * 0.3; dy = dy / len * 0.3; dz = dz / len * 0.3;
        let force = power * (0.7 + rng() * 0.6);
        let px = x, py = y, pz = z;
        while (force > 0) {
          const bx = Math.floor(px), by = Math.floor(py), bz = Math.floor(pz);
          const id = reader.get(bx, by, bz);
          if (id !== 0) {
            const def = BLOCK_DEFS[id];
            force -= ((def.resistance ?? 0) + 0.3) * 0.3;
            if (force > 0 && !LIQUID[id] && def.hardness >= 0 && by > MIN_Y) {
              const key = bx + ',' + by + ',' + bz;
              if (!destroyed.has(key)) destroyed.set(key, { x: bx, y: by, z: bz, id });
            }
          }
          px += dx; py += dy; pz += dz;
          force -= 0.225;
        }
      }
    }
    let broken = 0, chained = 0;
    const piles = new Map(); // objet -> piles déjà lâchées (on regroupe pour ne pas noyer le sol d'entités)
    for (const b of destroyed.values()) {
      const r = this.shatter(b, x, z, piles);
      if (r) broken++;
      if (r === 'chained') chained++;
    }
    if (fire) {
      // Explosion incendiaire (boule du spectre) : un tiers des cases soufflées prend feu.
      for (const b of destroyed.values()) if (rng() < 1 / 3) this.ignite(b.x, b.y, b.z);
      for (let i = 0; i < 6; i++) {
        const fx = Math.floor(x + (rng() - 0.5) * radius * 2), fz = Math.floor(z + (rng() - 0.5) * radius * 2);
        for (let fy = Math.floor(y) + 1; fy >= Math.floor(y) - 2; fy--) if (this.ignite(fx, fy, fz)) break;
      }
    }
    if (this.effects) {
      // Sol sous le centre (après les blocs soufflés) : les braises y rebondissent, l'onde de choc le rase.
      let gy = Math.floor(y) - 1;
      for (let k = 0; k < 8 && gy > MIN_Y && !SOLID[reader.get(Math.floor(x), gy, Math.floor(z))]; k++) gy--;
      this.effects.explosion(x, y, z, power, gy);
    }
    events.emit('explosion', { x, y, z, power });
    return { blocks: broken, hurt, chained };
  }

  /**
   * Dégâts et souffle d'une explosion de puissance `power` en (x, y, z) sur les créatures, le joueur,
   * les objets au sol et les explosifs allumés situés entre `minD` (inclus) et `maxD` (exclu, 2 × power
   * par défaut) du centre. Les grosses explosions appellent cette fonction à chaque image, couronne par
   * couronne, à mesure que l'onde de choc s'éloigne.
   * @returns nombre d'êtres touchés
   */
  blastHit(x, y, z, power, source = null, minD = 0, maxD = power * 2) {
    const radius = power * 2;
    let hurt = 0;
    const attacker = source instanceof PrimedDynamite ? null : source; // une dynamite n'est l'ennemie de personne
    const inRing = (d) => d >= minD && d < maxD && d < radius;
    const blast = (pos, w, h) => {
      const cx = pos.x, cy = pos.y + h / 2, cz = pos.z;
      const dist = Math.hypot(cx - x, cy - y, cz - z);
      if (!inRing(dist)) return null;
      const impact = (1 - dist / radius) * this.exposure(x, y, z, pos, w, h);
      if (impact <= 0) return null;
      const dx = cx - x, dz = cz - z;
      return { damage: Math.floor((impact * impact + impact) / 2 * 7 * radius + 1), impact, dx, dz };
    };
    for (const m of this.mobs) {
      if (m === source || !m.alive || m.frozen) continue;
      const b = blast(m.position, m.spec.width, m.spec.height);
      if (!b) continue;
      m.hurtTime = 0;
      if (m.hurt(b.damage, { x: b.dx, z: b.dz }, { attacker: attacker?.target === this.player ? null : attacker, knockback: 0.5 + b.impact })) hurt++;
    }
    const pl = this.player;
    if (pl && !pl.dead) {
      const b = blast(pl.position, pl.width ?? 0.6, pl.height ?? 1.8);
      if (b && this.hurtPlayer(attacker, b.damage, 'explosion', b.dx, b.dz)) hurt++;
    }
    const kick = Math.min(14, 4 + power * 0.5);
    for (const it of this.items) {
      const dx = it.position.x - x, dy = it.position.y - y, dz = it.position.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (inRing(d) && d > 0.01) it.body?.velocity.set(dx / d * kick, 4, dz / d * kick);
    }
    // Les dynamites déjà allumées sont soufflées (elles ne sont plus des blocs, rien ne les retient).
    for (const dyn of this.dynamites) {
      if (dyn === source || dyn.removed) continue;
      const c = dyn.center;
      const dx = c.x - x, dy = c.y - y, dz = c.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (inRing(d)) dyn.push(dx, dy, dz, (1 - d / radius) * 10);
    }
    return hurt;
  }

  /**
   * Casse le bloc `b` ({ x, y, z, id }) soufflé par une explosion centrée en (ox, ·, oz) : événement,
   * comportements, butin (regroupé dans `piles`, lâché avec la probabilité `dropChance`). Un explosif
   * soufflé ne se ramasse pas : il s'allume avec une mèche courte et part à son tour.
   * @returns false (rien cassé), 'broken' ou 'chained'
   */
  shatter(b, ox, oz, piles, dropChance = 1) {
    const world = this.world, rng = this.rng, pl = this.player;
    if (!world.setBlock(b.x, b.y, b.z, BLOCK.AIR)) return false;
    events.emit('block:break', { x: b.x, y: b.y, z: b.z, num: b.id, by: 'explosion' });
    const def = BLOCK_DEFS[b.id];
    if (EXPLOSIVES[def?.key]) {
      const fuse = chainFuse(def.key, rng);
      const dx = b.x + 0.5 - ox, dz = b.z + 0.5 - oz, d = Math.hypot(dx, dz) || 1;
      const kick = 1.5 + rng() * 2;
      this.primeDynamite(b.x, b.y, b.z, fuse, { kind: def.key, velocity: { x: dx / d * kick, y: 3 + rng() * 3, z: dz / d * kick } });
      return 'chained';
    }
    try { blockBroken({ world, player: pl, x: b.x, y: b.y, z: b.z, num: b.id }); } catch (err) { console.error(err); }
    const contents = pl?.blockEntities?.remove?.(b.x, b.y, b.z) ?? [];
    if (dropChance < 1 && !contents.length && rng() >= dropChance) return 'broken';
    // L'explosion récolte comme le bon outil : la pierre donne de la pierre taillée, le minerai son butin.
    const drops = blockDrops(b.id, def.tool ? { tool: { type: def.tool, level: 3 } } : null, rng);
    for (const stack of contents) drops.push(stack);
    for (const stack of drops) {
      const list = piles.get(stack.id) ?? [];
      piles.set(stack.id, list);
      const into = stack.damage || list.length < 3 ? null
        : list.find((it) => !it.removed && it.stack.count + stack.count <= maxStack(stack.id));
      if (into) into.stack.count += stack.count;
      else {
        const item = this.spawnItem(b.x + 0.5, b.y + 0.5, b.z + 0.5, { ...stack });
        if (item) list.push(item);
      }
    }
    return 'broken';
  }

  /**
   * Explosion d'un gros explosif (entity/explosives.js) : le cratère se creuse sur plusieurs images
   * (entity/Blast.js), l'onde de choc blesse couronne par couronne, les sous-munitions partent.
   * La dynamite garde l'explosion immédiate (`explode`).
   * @returns le Blast créé (ou le résultat d'`explode` pour la dynamite)
   */
  explodeKind(kind, x, y, z, { source = null, breakBlocks = true } = {}) {
    const cfg = EXPLOSIVES[kind];
    if (!cfg || kind === 'dynamite') return this.explode(x, y, z, cfg?.power ?? 4, { source, breakBlocks });
    const blast = new Blast(this, x, y, z, kind, { source, breakBlocks });
    this.blasts.push(blast);
    // Sous-munitions : projetées en gerbe, chacune explose en touchant le sol.
    const rng = this.rng;
    for (let i = 0; i < (cfg.bomblets ?? 0); i++) {
      const a = (i / cfg.bomblets) * Math.PI * 2 + rng() * 0.4, s = 5 + rng() * 7;
      this.primeDynamite(x - 0.5, y - 0.2, z - 0.5, 30 + Math.floor(rng() * 40), {
        kind: 'sous_munition', velocity: { x: Math.cos(a) * s, y: 7 + rng() * 6, z: Math.sin(a) * s },
      });
    }
    return blast;
  }

  /** Fait avancer les grosses explosions, dans un budget de temps par image. */
  updateBlasts(dt) {
    if (!this.blasts.length) return;
    const t0 = performance.now();
    for (let i = 0; i < this.blasts.length; i++) {
      const left = BLAST_BUDGET_MS - (performance.now() - t0);
      this.blasts[i].update(dt, Math.max(0.6, left / (this.blasts.length - i)));
    }
    this.blasts = this.blasts.filter((b) => !b.done);
  }

  /** Termine d'un coup les grosses explosions en cours (tests, sauvegarde). */
  finishBlasts() {
    let guard = 0;
    while (this.blasts.length && guard++ < 100000) {
      for (const b of this.blasts) b.update(0.05, Infinity);
      this.blasts = this.blasts.filter((b) => !b.done);
    }
  }

  /** Part (0 à 1) du corps en `pos` (largeur w, hauteur h) visible depuis (x, y, z). */
  exposure(x, y, z, pos, w, h) {
    let seen = 0, total = 0;
    for (let i = 0; i <= 1; i++) for (let j = 0; j <= 2; j++) for (let k = 0; k <= 1; k++) {
      total++;
      const tx = pos.x + (i - 0.5) * w * 0.8, ty = pos.y + 0.1 + j * (h - 0.2) / 2, tz = pos.z + (k - 0.5) * w * 0.8;
      if (this.clearLine(x, y, z, tx, ty, tz)) seen++;
    }
    return seen / total;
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
      const had = it.stack.count;
      const left = pl.inventory.add(it.stack.id, had, it.stack.damage ?? 0, it.stack.ench, stackExtra(it.stack));
      if (left < had) events.emit('item:pickup', { id: it.stack.id, count: had - Math.max(0, left) });
      if (left <= 0) it.removed = true;
      else if (left < had) it.stack.count = left;
      else it.pickupDelay = 0.5; // inventaire plein : on réessaiera
    }
  }

  // --- Apparition (§8.5) ----------------------------------------------------------------

  updateSpawning() {
    const pl = this.player;
    if (!pl) return;
    const t = this.tickCount;
    if (this.inNether) {
      // Fournaise : ni troupeaux, ni poissons, ni chauves-souris ; seulement ses propres créatures.
      if (t % 20 === 0) this.despawn();
      if (t % 20 === 10) this.spawnNether();
      return;
    }
    if (this.inElise) {
      // Ελίζ : la foule va et vient autour du joueur ; les hostiles sortent dans le noir.
      if (t % 20 === 0) this.despawn();
      if (t % 20 === 10) this.spawnElise(false);
      if (t % 40 === 30) this.spawnElise(true);
      return;
    }
    if (this.inIoanna) {
      // Ιωάννα : chaque biome a ses créatures ; jour éternel, les hostiles sortent en pleine lumière.
      if (t % 20 === 0) this.despawn();
      if (t % 20 === 10) this.spawnIoanna(false);
      if (t % 60 === 30) this.spawnIoanna(true);
      return;
    }
    if (this.inAbysses) {
      // Άβυσσος : tout nage ; méduses et calmars d'un côté, traqueurs, colosses et sirènes de l'autre.
      if (t % 20 === 0) this.despawn();
      if (t % 30 === 10) this.spawnAbysses(false);
      if (t % 50 === 30) this.spawnAbysses(true);
      return;
    }
    if (t % 20 === 0) {
      this.populateChunks();
      this.despawn();
    }
    if (t % 100 === 60) this.respawnPassives();
    if (t % 20 === 10) this.spawnHostiles();
    if (t % 40 === 25) this.spawnWater();
    if (t % 40 === 30) this.spawnBats();
  }

  biomeAt(x, z) {
    const g = this.world.generator;
    return g?.getBiome ? g.getBiome(x, z) : 'plaines';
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

  /** Comme `surfaceY`, sans compter la végétation ni la neige que l'on traverse (herbes, fleurs, couche de neige). */
  groundY(x, z) {
    let y = this.surfaceY(x, z);
    if (y === null) return null;
    const r = this.reader;
    for (let i = 0; i < 2; i++) {
      const id = r.get(x, y - 1, z);
      if (id !== 0 && !SOLID[id] && !LIQUID[id]) y--;
      else break;
    }
    return y;
  }

  /** Troupeaux, bancs de poissons et villageois, tirés une seule fois par chunk à sa création. */
  populateChunks() {
    const chunks = this.world.chunks;
    if (!(chunks instanceof Map)) return;
    const pcx = Math.floor(this.player.position.x / CHUNK_SIZE), pcz = Math.floor(this.player.position.z / CHUNK_SIZE);
    let passives = this.countCategory('passive'), water = this.countCategory('water');
    const seed = this.world.seed ?? 0;
    for (const [key, chunk] of chunks) {
      if (!chunk.ready || this.populated.has(key)) continue;
      if (Math.max(Math.abs(chunk.cx - pcx), Math.abs(chunk.cz - pcz)) > POPULATE_RADIUS) continue;
      this.populated.add(key);
      const x = chunk.cx * CHUNK_SIZE + 3 + Math.floor(this.rng() * 10);
      const z = chunk.cz * CHUNK_SIZE + 3 + Math.floor(this.rng() * 10);
      this.populateVillage(chunk);
      const roll = chunkRoll(seed, chunk.cx, chunk.cz);
      if (passives < PASSIVE_CAP && roll < HERD_CHANCE) passives += this.spawnHerd(x, z, 1);
      else if (water < WATER_CAP && roll > 1 - SHOAL_CHANCE) water += this.spawnShoal(x, z);
    }
    if (this.populated.size > SAVE_MAX_CHUNKS * 4) {
      const drop = this.populated.size - SAVE_MAX_CHUNKS * 2;
      let i = 0;
      for (const k of this.populated) { if (i++ >= drop) break; this.populated.delete(k); }
    }
  }

  /**
   * En attendant que le générateur de villages appelle `spawnVillagers`, un chunk traversé par un chemin
   * de terre (bloc `chemin_terre`, qui n'existe que dans les villages) reçoit deux villageois.
   */
  populateVillage(chunk) {
    const path = BLOCK.CHEMIN_TERRE;
    if (path === undefined || this.countCategory('villager') >= VILLAGER_CAP) return;
    const gen = this.world.generator;
    for (let i = 0; i < 6; i++) {
      const x = chunk.cx * CHUNK_SIZE + Math.floor(this.rng() * CHUNK_SIZE);
      const z = chunk.cz * CHUNK_SIZE + Math.floor(this.rng() * CHUNK_SIZE);
      const from = gen?.getHeight ? Math.min(MAX_Y, gen.getHeight(x, z) + 6) : MAX_Y;
      const y = this.surfaceY(x, z, from);
      if (y === null || this.reader.get(x, y - 1, z) !== path) continue;
      this.spawnVillagers(x, y, z, 2);
      // Une sentinelle de pierre veille sur un village sur trois.
      const guarded = this.mobs.some((m) => m.type === 'sentinelle' && m.position.distanceToSquared({ x, y, z }) < 48 * 48);
      if (!guarded && this.rng() < 0.35) {
        const s = this.spawnMob('sentinelle', x + 0.5, y, z + 0.5);
        s.anchor = { x: x + 0.5, z: z + 0.5, radius: VILLAGE_RADIUS };
      }
      return;
    }
  }

  /** Rares réapparitions de passifs, hors de vue immédiate du joueur. */
  respawnPassives() {
    if (this.countCategory('passive') >= PASSIVE_CAP) return;
    const p = this.player.position;
    const a = this.rng() * Math.PI * 2, d = 24 + this.rng() * 40;
    this.spawnHerd(Math.floor(p.x + Math.cos(a) * d), Math.floor(p.z + Math.sin(a) * d), this.daylight);
  }

  /** Tente de placer un troupeau autour de (x, z), de l'espèce du biome. Retourne le nombre d'animaux apparus. */
  spawnHerd(x, z, daylight) {
    const biome = this.biomeAt(x, z);
    const type = pickPassiveType(biome, this.rng);
    if (!type) return 0;
    const spec = SPECIES[type];
    const [min, max] = herdSize(type);
    // Troupeaux un peu plus fournis : jusqu'à un animal de plus que la taille de base de l'espèce.
    const size = min + Math.floor(this.rng() * (max - min + 2));
    let spawned = 0;
    for (let i = 0; i < size * 3 && spawned < size; i++) {
      const mx = x + Math.floor((this.rng() - 0.5) * 9), mz = z + Math.floor((this.rng() - 0.5) * 7);
      const y = this.groundY(mx, mz);
      if (y === null || !canSpawnPassiveAt(this.reader, mx, y, mz, daylight, spec.height, type)) continue;
      if (this.occupied(mx + 0.5, y, mz + 0.5)) continue;
      // Le premier est toujours un adulte ; ensuite quelques petits (surtout chez les ours).
      const baby = spawned > 0 && this.rng() < (spec.babyChance ?? (spec.food ? 0.1 : 0));
      if (this.trySpawn(type, mx + 0.5, y, mz + 0.5, { baby, biome })) spawned++;
    }
    return spawned;
  }

  /** Banc de poissons (ou calmars) dans l'eau autour de (x, z). Retourne le nombre apparu. */
  spawnShoal(x, z) {
    const r = this.reader;
    let top = this.surfaceY(x, z);
    if (top === null) return 0;
    // Sous la banquise ou les nénuphars, l'eau commence un peu plus bas.
    let wy = top - 1;
    for (let i = 0; i < 3 && !IS_WATER[r.get(x, wy, z)]; i++) wy--;
    if (!IS_WATER[r.get(x, wy, z)]) return 0;
    const biome = this.biomeAt(x, z);
    const type = pickWaterType(biome, this.rng);
    if (!type) return 0;
    const [min, max] = herdSize(type);
    const size = min + Math.floor(this.rng() * (max - min + 1));
    let spawned = 0;
    for (let i = 0; i < size * 3 && spawned < size; i++) {
      const mx = x + Math.floor((this.rng() - 0.5) * 6), mz = z + Math.floor((this.rng() - 0.5) * 6);
      const my = wy - 1 - Math.floor(this.rng() * 5);
      if (!canSpawnInWaterAt(r, mx, my, mz)) continue;
      if (this.trySpawn(type, mx + 0.5, my + 0.2, mz + 0.5, { biome })) spawned++;
    }
    return spawned;
  }

  /** Poissons et calmars : dans l'eau, à l'écart du joueur. */
  spawnWater() {
    if (this.countCategory('water') >= WATER_CAP) return;
    const p = this.player.position;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = this.rng() * Math.PI * 2, d = 12 + this.rng() * 36;
      if (this.spawnShoal(Math.floor(p.x + Math.cos(a) * d), Math.floor(p.z + Math.sin(a) * d)) > 0) return;
    }
  }

  /** Chauves-souris : dans l'obscurité des grottes proches du joueur. */
  spawnBats() {
    if (this.countCategory('ambient') >= AMBIENT_CAP) return;
    const p = this.player.position, rng = this.rng;
    for (let attempt = 0; attempt < 4; attempt++) {
      const a = rng() * Math.PI * 2, d = 8 + rng() * 28;
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      const y = Math.floor(p.y + 8 - rng() * 32);
      if (!canSpawnBatAt(this.reader, x, y, z)) continue;
      this.trySpawn('chauve_souris', x + 0.5, y, z + 0.5);
      return;
    }
  }

  /** Hostiles : dans le noir, entre 24 et 64 blocs du joueur, en surface la nuit ou dans les grottes. */
  spawnHostiles() {
    if (this.hostileCount >= HOSTILE_CAP) return;
    const rng = this.rng, p = this.player.position, reader = this.reader;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = HOSTILE_MIN_DIST + rng() * (HOSTILE_MAX_DIST - HOSTILE_MIN_DIST);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      const top = this.groundY(x, z);
      if (top === null) continue;
      let y = top, underground = false;
      if (rng() < 0.5) {
        // Grotte : on part d'une hauteur au hasard sous la surface et on descend jusqu'à un sol.
        const from = Math.min(top - 4, Math.floor(p.y + 24 - rng() * 64));
        y = findGround(reader, x, Math.max(MIN_Y + 2, from), z, 2, 0, 20);
        if (y === null) continue;
        underground = true;
      }
      const type = pickHostileType(this.biomeAt(x, z), y, rng, underground);
      if (!type) continue;
      const [min, max] = type === 'zombie' || type === 'squelette' ? [1, 3] : herdSize(type);
      const pack = min + Math.floor(rng() * (max - min + 1));
      let spawned = 0;
      for (let i = 0; i < pack * 2 && spawned < pack; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 6), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 6);
        const my = i === 0 ? y : findGround(reader, mx, y, mz, 2, 2, 3);
        if (my === null || !canSpawnHostileAt(reader, mx, my, mz, this.daylight, 2)) continue;
        if (Math.hypot(mx + 0.5 - p.x, my - p.y, mz + 0.5 - p.z) < HOSTILE_MIN_DIST) continue;
        if (this.occupied(mx + 0.5, my, mz + 0.5)) continue;
        // Slime : la plus grande taille qui tient dans la place disponible.
        let mob = null;
        if (type === 'slime') {
          const want = [4, 2, 1][Math.floor(rng() * 3)];
          for (let size = want; size >= 1 && !mob; size /= 2) mob = this.trySpawn(type, mx + 0.5, my, mz + 0.5, { size });
        } else mob = this.trySpawn(type, mx + 0.5, my, mz + 0.5);
        if (mob && !underground) this.riseFromGround(mob);
        if (mob) spawned++;
      }
      if (spawned > 0) return;
    }
  }

  /** Structures de la Fournaise en (x, z) (citadelle, bastion…) d'après le générateur, ou []. */
  structuresAt(x, z) {
    let s = null;
    try { s = this.world.generator?.structuresAt?.(x, z); } catch { s = null; }
    if (!s) return [];
    if (typeof s === 'string') return [s];
    return Array.isArray(s) ? s : typeof s[Symbol.iterator] === 'function' ? [...s] : [];
  }

  /**
   * Apparitions dans la Fournaise, entre 20 et 64 blocs du joueur : groupes de l'espèce du biome (ou de la
   * structure) sur un sol solide à une hauteur proche de la sienne, ou arpenteurs à la surface de la lave.
   * La lumière ne compte pas, sauf une lumière de bloc ≥ 12 pour les espèces qui ont `blockLightMax`.
   */
  spawnNether() {
    const rng = this.rng, p = this.player.position, reader = this.reader;
    let hostiles = this.countCategory('hostile');
    const passives = this.countCategory('passive');
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = NETHER_MIN_DIST + rng() * (NETHER_MAX_DIST - NETHER_MIN_DIST);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      if (!reader.ready(x, z)) continue;
      const top = Math.min(MAX_Y - 4, Math.floor(p.y + 20)), bottom = Math.max(MIN_Y + 1, Math.floor(p.y - 40));
      if (rng() < STRIDER_CHANCE) {
        if (passives >= NETHER_PASSIVE_CAP) continue;
        // Arpenteurs : à la surface d'un lac de lave.
        const y = lavaSurfaceY(reader, x, z, top, bottom);
        if (y === null) continue;
        const [min, max] = netherGroupSize('arpenteur');
        const n = min + Math.floor(rng() * (max - min + 1));
        let spawned = 0;
        for (let i = 0; i < n * 3 && spawned < n; i++) {
          const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 6), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 6);
          const my = i === 0 ? y : lavaSurfaceY(reader, mx, mz, y + 1, y - 2);
          if (my === null || this.occupied(mx + 0.5, my, mz + 0.5)) continue;
          if (this.trySpawn('arpenteur', mx + 0.5, my, mz + 0.5, { baby: spawned > 0 && rng() < SPECIES.arpenteur.babyChance })) spawned++;
        }
        if (spawned > 0) return;
        continue;
      }
      if (hostiles >= NETHER_CAP) continue;
      const type = pickNetherType(this.biomeAt(x, z), this.structuresAt(x, z), rng);
      if (!type) continue;
      // Les cubes de magma se divisent en mourant : on en limite le nombre pour garder de la variété.
      if (type === 'cube_magma' && this.mobs.filter((m) => m.type === 'cube_magma' && !m.dead).length >= 8) continue;
      const spec = SPECIES[type];
      // Un sol solide sous une hauteur tirée autour de celle du joueur.
      const from = Math.floor(bottom + rng() * (top - bottom));
      const y = findGround(reader, x, from, z, Math.min(spec.height, 4), 0, 24);
      if (y === null || !canSpawnNetherAt(reader, x, y, z, spec)) continue;
      const [min, max] = netherGroupSize(type);
      const n = min + Math.floor(rng() * (max - min + 1));
      let spawned = 0;
      for (let i = 0; i < n * 2 && spawned < n; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 6), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 6);
        const my = i === 0 ? y : findGround(reader, mx, y, mz, Math.min(spec.height, 4), 2, 3);
        if (my === null || !canSpawnNetherAt(reader, mx, my, mz, spec)) continue;
        if (Math.hypot(mx + 0.5 - p.x, my - p.y, mz + 0.5 - p.z) < NETHER_MIN_DIST) continue;
        if (this.occupied(mx + 0.5, my, mz + 0.5)) continue;
        let mob = null;
        if (spec.slime) {
          const want = [4, 2, 1][Math.floor(rng() * 3)];
          for (let size = want; size >= 1 && !mob; size /= 2) mob = this.trySpawn(type, mx + 0.5, my, mz + 0.5, { size });
        } else if (spec.ghast || spec.hovers) {
          // Les volants naissent un peu au-dessus du sol, s'il y a la place.
          mob = this.trySpawn(type, mx + 0.5, my + (spec.ghast ? 1 : 0.5), mz + 0.5);
        } else {
          const baby = spawned > 0 && rng() < (spec.babyChance ?? 0);
          mob = this.trySpawn(type, mx + 0.5, my, mz + 0.5, { baby });
        }
        if (mob) { spawned++; hostiles++; }
      }
      if (spawned > 0) return;
    }
  }

  /**
   * Apparitions dans Ελίζ : un groupe de la foule (ou un hostile si `hostile`) de l'espèce du biome, entre
   * 18 et 56 blocs du joueur (22 pour les hostiles), sur un sol solide à une hauteur proche de la sienne.
   * La foule s'attache à son point d'apparition (promenade dans un rayon de 22 blocs) ; les agents forment
   * un binôme dont le second suit le premier. La nuit, la foule se fait plus rare.
   * @returns nombre de créatures apparues
   */
  spawnElise(hostile) {
    const rng = this.rng, p = this.player.position, reader = this.reader;
    let civils = 0, hostiles = 0, agents = 0;
    for (const m of this.mobs) {
      if (!m.alive) continue;
      if (m.hostile) hostiles++;
      else civils++;
      if (m.type === 'agent_antiterroriste') agents++;
    }
    if (hostile ? hostiles >= ELISE_HOSTILE_CAP : civils >= ELISE_CIVIL_CAP) return 0;
    if (!hostile && this.daylight < 0.3 && civils >= ELISE_CIVIL_CAP / 2) return 0;
    const minDist = hostile ? ELISE_HOSTILE_MIN_DIST : ELISE_MIN_DIST;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = minDist + rng() * (ELISE_MAX_DIST - minDist);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      if (!reader.ready(x, z)) continue;
      const biome = this.biomeAt(x, z);
      const type = pickEliseType(biome, hostile, rng);
      if (!type) continue;
      if (type === 'agent_antiterroriste' && agents >= ELISE_AGENT_CAP) continue;
      const spec = SPECIES[type];
      const h = Math.min(spec.height, 4);
      // Pas sur les toits : on cherche un sol entre 10 blocs sous le joueur et 6 au-dessus.
      const y = findGround(reader, x, Math.floor(p.y), z, h, 6, 10);
      if (y === null || !canSpawnEliseAt(reader, x, y, z, spec, this.daylight)) continue;
      const [min, max] = eliseGroupSize(type);
      const n = min + Math.floor(rng() * (max - min + 1));
      const group = [];
      for (let i = 0; i < n * 3 && group.length < n; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 5), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 5);
        const my = i === 0 ? y : findGround(reader, mx, y, mz, h, 1, 2);
        if (my === null || !canSpawnEliseAt(reader, mx, my, mz, spec, this.daylight)) continue;
        if (Math.hypot(mx + 0.5 - p.x, my - p.y, mz + 0.5 - p.z) < minDist) continue;
        if (this.occupied(mx + 0.5, my, mz + 0.5)) continue;
        const mob = this.trySpawn(type, mx + 0.5, my + (spec.paper ? 1 : 0), mz + 0.5, { biome });
        if (!mob) continue;
        if (!hostile) mob.anchor = { x: x + 0.5, z: z + 0.5, radius: ELISE_ANCHOR_RADIUS };
        if (spec.patrols && group.length > 0) mob.leader = group[0];
        group.push(mob);
      }
      if (group.length > 0) return group.length;
    }
    return 0;
  }

  /**
   * Apparitions dans Ιωάννα : un groupe de l'espèce du biome (gentille, ou hostile si `hostile`) entre
   * 18 et 56 blocs du joueur, sur un sol opaque proche de sa hauteur. Rien sur la Scène centrale.
   * @returns nombre de créatures apparues
   */
  spawnIoanna(hostile) {
    const rng = this.rng, p = this.player.position, reader = this.reader;
    let civils = 0, hostiles = 0;
    for (const m of this.mobs) {
      if (!m.alive || m.base.boss) continue;
      if (m.hostile) hostiles++;
      else civils++;
    }
    if (hostile ? hostiles >= IOANNA_HOSTILE_CAP : civils >= IOANNA_CIVIL_CAP) return 0;
    const minDist = hostile ? IOANNA_HOSTILE_MIN_DIST : IOANNA_MIN_DIST;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = minDist + rng() * (IOANNA_MAX_DIST - minDist);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      if (!reader.ready(x, z)) continue;
      const biome = this.biomeAt(x, z);
      const type = pickIoannaType(biome, hostile, rng);
      if (!type) continue;
      const spec = SPECIES[type];
      const h = Math.min(spec.height, 4);
      const y = findGround(reader, x, Math.floor(p.y), z, h, 10, 14);
      if (y === null || !canSpawnIoannaAt(reader, x, y, z, spec)) continue;
      const [min, max] = ioannaGroupSize(type);
      const n = min + Math.floor(rng() * (max - min + 1));
      let count = 0;
      for (let i = 0; i < n * 3 && count < n; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 5), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 5);
        const my = i === 0 ? y : findGround(reader, mx, y, mz, h, 1, 2);
        if (my === null || !canSpawnIoannaAt(reader, mx, my, mz, spec)) continue;
        if (this.occupied(mx + 0.5, my, mz + 0.5)) continue;
        const fly = spec.paper || spec.flies || spec.swoops;
        const mob = this.trySpawn(type, mx + 0.5, my + (fly ? 1.5 : 0), mz + 0.5, { biome });
        if (!mob) continue;
        if (!hostile && !spec.flies) mob.anchor = { x: x + 0.5, z: z + 0.5, radius: IOANNA_ANCHOR_RADIUS };
        count++;
      }
      if (count > 0) return count;
    }
    return 0;
  }

  /**
   * Apparitions dans Άβυσσος : un groupe de l'espèce du biome entre 20 et 56 blocs du joueur, en pleine eau,
   * entre le fond et une quinzaine de blocs au-dessus. Le colosse, lui, se pose au fond pour y dormir.
   * @returns nombre de créatures apparues
   */
  spawnAbysses(hostile) {
    const rng = this.rng, p = this.player.position, reader = this.reader, g = this.world.generator;
    let civils = 0, hostiles = 0, colosses = 0;
    for (const m of this.mobs) {
      if (!m.alive || m.base.boss) continue;
      if (m.type === 'colosse') colosses++;
      if (m.hostile) hostiles++;
      else civils++;
    }
    if (hostile ? hostiles >= ABYSS_HOSTILE_CAP : civils >= ABYSS_CIVIL_CAP) return 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      const a = rng() * Math.PI * 2, d = ABYSS_MIN_DIST + rng() * (ABYSS_MAX_DIST - ABYSS_MIN_DIST);
      const x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d);
      if (!reader.ready(x, z)) continue;
      const floor = g?.getHeight ? g.getHeight(x, z) : Math.floor(p.y) - 8;
      let y = Math.max(floor + 1, Math.min(floor + 16, Math.floor(p.y + (rng() - 0.5) * 20)));
      const biome = g?.getBiome3D ? g.getBiome3D(x, y, z) : this.biomeAt(x, z);
      const type = pickAbyssType(biome, hostile, rng);
      if (!type) continue;
      if (type === 'colosse') {
        if (colosses >= ABYSS_COLOSSUS_CAP) continue;
        y = floor + 1;
      }
      const spec = SPECIES[type];
      if (!canSpawnAbyssAt(reader, x, y, z, spec)) continue;
      const [min, max] = abyssGroupSize(type);
      const n = min + Math.floor(rng() * (max - min + 1));
      let count = 0;
      for (let i = 0; i < n * 3 && count < n; i++) {
        const mx = i === 0 ? x : x + Math.floor((rng() - 0.5) * 6), mz = i === 0 ? z : z + Math.floor((rng() - 0.5) * 6);
        const my = i === 0 ? y : y + Math.floor((rng() - 0.5) * 4);
        if (!canSpawnAbyssAt(reader, mx, my, mz, spec)) continue;
        const mob = this.trySpawn(type, mx + 0.5, my + 0.1, mz + 0.5, { biome });
        if (mob) count++;
      }
      if (count > 0) return count;
    }
    return 0;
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
      if (m.dead || m.persistent || m.tamed || m.name || m.saddled || m.leash) continue;
      const dist = m.position.distanceTo(p);
      if (m.base.persists) { if (dist > 256) m.removed = true; continue; } // prévenu, boss : seulement très loin
      if (m.category === 'hostile') {
        if (shouldDespawnHostile(dist, this.rng)) m.removed = true;
      } else if (m.category === 'water' || m.category === 'ambient' || m.base.elise || (m.base.ioanna && !m.hostile)) {
        // Poissons, chauves-souris et foule d'Ελίζ vont et viennent comme les hostiles, de plus près.
        if (dist > 96 || (dist > 48 && this.rng() < 0.03)) m.removed = true;
      } else if (dist > SAVE_RADIUS && chunks instanceof Map) {
        // Passif resté dans un chunk déchargé : il ne compte plus dans le plafond.
        const key = `${Math.floor(m.position.x / CHUNK_SIZE)},${Math.floor(m.position.z / CHUNK_SIZE)}`;
        if (!chunks.has(key)) m.removed = true;
      }
    }
  }

  // --- Persistance ------------------------------------------------------------------------

  /** État à sauvegarder : animaux et villageois proches, objets au sol, chunks déjà peuplés (tailles plafonnées). */
  serialize() {
    const p = this.player?.position;
    const near = (e) => !p || e.position.distanceToSquared(p) < SAVE_RADIUS * SAVE_RADIUS;
    const d2 = (e) => (p ? e.position.distanceToSquared(p) : 0) - (e.tamed || e.name || e.saddled || e.persistent ? 1e9 : 0);
    const kept = (m) => m.persistent || m.category === 'passive' || m.category === 'villager' || !!m.name || !!m.base.metamorph || m.saddled || m.cureTicks > 0 || !!m.base.wither;
    const mobs = this.mobs.filter((m) => m.alive && kept(m) && near(m))
      .sort((a, b) => d2(a) - d2(b)).slice(0, SAVE_MAX_MOBS).map((m) => m.serialize());
    const items = this.items.filter((it) => !it.removed && near(it))
      .sort((a, b) => d2(a) - d2(b)).slice(0, SAVE_MAX_ITEMS).map((it) => it.serialize());
    const populated = [...this.populated].slice(-SAVE_MAX_CHUNKS);
    const vehicles = this.vehicles.filter((v) => !v.removed && near(v)).slice(0, SAVE_MAX_ITEMS).map((v) => v.serialize());
    return { v: 2, mobs, items, populated, vehicles };
  }

  restore(data) {
    this.clear();
    if (!data || typeof data !== 'object') return;
    for (const m of Array.isArray(data.mobs) ? data.mobs.slice(0, SAVE_MAX_MOBS) : []) {
      if (!SPECIES[m.t] || ![m.x, m.y, m.z].every(Number.isFinite)) continue;
      const mob = this.spawnMob(m.t, m.x, m.y, m.z, {
        yaw: Number.isFinite(m.yaw) ? m.yaw : undefined,
        variant: typeof m.v === 'string' ? m.v : undefined,
        baby: m.b > 0, growTicks: m.b > 0 ? Math.min(GROW_TICKS, Math.floor(m.b)) : undefined,
        size: m.s, tamed: m.tm === 1,
      });
      if (m.hp > 0) mob.hp = Math.min(mob.maxHp, m.hp);
      mob.sheared = m.sh === 1 && mob.type === 'mouton';
      mob.sitting = m.si === 1 && mob.tamed;
      if (m.cd > 0) mob.breedCooldown = Math.min(BREED_COOLDOWN, Math.floor(m.cd));
      if (Array.isArray(m.a) && m.a.every(Number.isFinite)) mob.anchor = { x: m.a[0], z: m.a[1], radius: m.a[2] || VILLAGE_RADIUS };
      if (typeof m.nm === 'string' && m.nm.trim()) mob.name = m.nm.slice(0, 32);
      if (m.se === 1) mob.saddled = true;
      if (m.pe === 1) mob.persistent = true;
      if (typeof m.ba === 'string' && getItem(m.ba)?.barde) mob.barding = m.ba;
      if (Number.isFinite(m.wa) && mob.type === 'loup' && mob.tamed) mob.wolfArmor = { damage: Math.max(0, m.wa) };
      if (m.tr === 1) mob.trusting = true;
      if (m.td && Number.isFinite(m.td.s)) {
        const uses = {};
        if (m.td.u && typeof m.td.u === 'object') for (const [k, v] of Object.entries(m.td.u)) if (Number.isFinite(v)) uses[k] = v;
        mob.trade = { seed: m.td.s, xp: Number.isFinite(m.td.x) ? Math.max(0, m.td.x) : 0, uses };
      }
      if (Number.isFinite(m.tl)) mob.traderLife = m.tl;
      if (mob.base.metamorph && Number.isFinite(m.mt)) mob.metaTicks = Math.max(1, Math.min(GROW_TICKS, Math.floor(m.mt)));
      if (mob.base.curable && Number.isFinite(m.cu)) mob.cureTicks = Math.max(1, Math.min(400, Math.floor(m.cu)));
      if (Array.isArray(m.lf) && m.lf.length === 3 && m.lf.every(Number.isInteger)) mob.leash = { x: m.lf[0], y: m.lf[1], z: m.lf[2] };
      else if (m.lp === 1) mob.leash = { player: true };
      if (Array.isArray(m.cl) && mob.base.cloud) { mob.growth = Math.max(0, Math.floor(m.cl[0]) || 0); mob.friend = m.cl[1] === 1; }
      if (Array.isArray(m.cg) && mob.base.copperGolem) {
        mob.ox = Math.max(0, Math.min(3, Math.floor(m.cg[0]) || 0)); mob.waxed = m.cg[1] === 1; mob.statue = m.cg[2] === 1;
      }
      if (typeof m.ab === 'string' && mob.base.sulfur) setAbsorbed(mob, m.ab);
      if (mob.base.wither) mob.spawnTicks = Number.isFinite(m.sp) ? Math.max(0, Math.floor(m.sp)) : 0;
    }
    for (const it of Array.isArray(data.items) ? data.items.slice(0, SAVE_MAX_ITEMS) : []) {
      if (![it.x, it.y, it.z].every(Number.isFinite)) continue;
      this.spawnItem(it.x, it.y, it.z, { id: it.id, count: it.count, damage: it.damage, ench: it.ench, contents: Array.isArray(it.contents) ? it.contents : undefined, book: it.book && typeof it.book === 'object' ? it.book : undefined },
        { velocity: { x: 0, y: 0, z: 0 }, age: it.age > 0 ? it.age : 0 });
    }
    for (const v of Array.isArray(data.vehicles) ? data.vehicles.slice(0, SAVE_MAX_ITEMS) : []) {
      if ((v.t !== 'bateau' && v.t !== 'wagonnet') || ![v.x, v.y, v.z].every(Number.isFinite)) continue;
      this.spawnVehicle(v.t, v.x, v.y, v.z, { wood: typeof v.w === 'string' ? v.w : 'chene', yaw: Number.isFinite(v.yaw) ? v.yaw : 0 });
    }
    if (Array.isArray(data.populated)) {
      for (const k of data.populated.slice(-SAVE_MAX_CHUNKS)) if (typeof k === 'string') this.populated.add(k);
    }
  }

  /** Retire toutes les entités. */
  clear() {
    for (const m of this.mobs) m.detach();
    for (const a of this.arrows) a.detach();
    for (const f of this.fireballs) f.detach();
    for (const d of this.dynamites) d.detach();
    this.blasts.length = 0;
    for (const v of this.vehicles) { if (v.rider) v.rider.dismount?.(); v.detach(); }
    for (const it of this.items) { it.group.removeFromParent(); it.disposeMeshes(); }
    this.effects?.clear();
    this.mobs.length = 0;
    this.arrows.length = 0;
    this.fireballs.length = 0;
    this.dynamites.length = 0;
    this.vehicles.length = 0;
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

/** « au nord », « au sud-ouest »… pour un déplacement (dx, dz) ; le nord est vers -z. */
export function directionText(dx, dz) {
  const names = ['au sud', 'au sud-ouest', "à l'ouest", 'au nord-ouest', 'au nord', 'au nord-est', "à l'est", 'au sud-est'];
  const a = Math.atan2(-dx, dz); // 0 = sud (+z), tourne vers l'ouest (-x)
  return names[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
}
