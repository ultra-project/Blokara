// Une créature : corps physique, vie, navigation le long d'un chemin A*, buts d'IA et modèle animé.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { SPECIES } from './species.js';
import { SOLID } from './blockReader.js';
import { findPath } from './pathfinding.js';
import { buildModel, animateModel, disposeModel } from './models.js';
import {
  GoalSelector, PanicGoal, WanderGoal, LookAtPlayerGoal, IdleLookGoal, SeekShadeGoal, MeleeGoal, RangedGoal,
} from './ai.js';
import { MIN_Y } from '../world/constants.js';

const JUMP_SPEED = 9.6;         // un peu plus d'un bloc
const INVULNERABLE = 0.5;       // s après un coup (§7.3)
const DEATH_TIME = 0.9;         // s : bascule puis disparition
const FIRE_TIME = 8;            // s de feu après une exposition au soleil
const PATH_NODES = 220;

let nextId = 1;
const HURT_TINT = new THREE.Color(1, 0.32, 0.28);
const FIRE_TINT = new THREE.Color(1, 0.62, 0.35);

export class Mob {
  constructor(type, x, y, z) {
    const spec = SPECIES[type];
    if (!spec) throw new Error(`Créature inconnue : ${type}`);
    this.id = nextId++;
    this.type = type;
    this.spec = spec;
    this.hostile = spec.hostile;
    this.body = new Body(spec.width, spec.height);
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    this.body.fallPeak = y;
    if (spec.slowFall) this.body.maxFall = 2.2; // le poulet plane
    this.maxHp = spec.hp;
    this.hp = spec.hp;
    this.age = Math.floor(Math.random() * 20); // décale les tâches périodiques d'une créature à l'autre
    this.yaw = Math.random() * Math.PI * 2;
    this.headYaw = 0;
    this.headPitch = 0;
    this.lookAt = null;           // { x, y, z } regardé par la tête
    this.move = { x: 0, z: 0, speed: 0 };
    this.wantJump = false;
    this.nav = { goal: null, reach: 0, speed: 0, path: null, i: 0, pending: false, done: true, failed: false, wpTicks: 0 };

    this.target = null;           // joueur poursuivi (hostiles)
    this.canSeeTarget = false;
    this.panicTime = 0;
    this.threat = null;
    this.hurtTime = 0;            // invulnérabilité restante
    this.flash = 0;               // éclair rouge restant
    this.fireTime = 0;
    this.sunExposed = false;
    this.attackCooldown = 0;
    this.attackAnim = 0;
    this.aimTarget = 0;
    this.aim = 0;
    this.grazeTarget = 0;
    this.graze = 0;
    this.dead = false;
    this.deathTime = 0;
    this.removed = false;
    this.frozen = false;          // chunk pas prêt : la créature attend
    this.light = 1;               // luminosité à sa position (0..1)
    this.ctx = null;              // EntityManager (monde, joueur, hasard…)

    this.goals = new GoalSelector(spec.hostile
      ? [new SeekShadeGoal(this), spec.ranged ? new RangedGoal(this) : new MeleeGoal(this),
        new WanderGoal(this), new LookAtPlayerGoal(this), new IdleLookGoal(this)]
      : [new PanicGoal(this), new WanderGoal(this), new LookAtPlayerGoal(this), new IdleLookGoal(this)]);

    this.model = null;
    this.flames = null;
    this.walkPhase = Math.random() * 6;
    this.walkAmount = 0;
    this.shownLight = 1;
  }

  get position() {
    return this.body.position;
  }

  get alive() {
    return !this.dead && !this.removed;
  }

  // --- IA -----------------------------------------------------------------------

  /** Décisions du tick : perception, buts, suivi du chemin. Mesuré dans le budget d'IA. */
  think() {
    const ctx = this.ctx;
    this.move.speed = 0;
    this.wantJump = false;
    if (this.age % 10 === 0) this.sense();
    else if (this.target && this.age % 5 === 0) this.canSeeTarget = ctx.lineOfSight(this, this.target);
    this.goals.tick(this.age);
    this.followPath();
  }

  /** Perception (toutes les 10 ticks) : lumière, soleil, cible. */
  sense() {
    const ctx = this.ctx, p = this.position, reader = ctx.reader;
    const x = Math.floor(p.x), z = Math.floor(p.z);
    const headY = Math.floor(p.y + this.spec.height * 0.9);
    const sky = reader.skyLight(x, headY, z);
    this.light = Math.max(sky, reader.blockLight(x, headY, z)) / 15;
    this.sunExposed = !!this.spec.burns && ctx.daylight > 0.75 && sky >= 15 && !this.body.inWater;
    if (this.sunExposed) this.fireTime = FIRE_TIME;

    if (!this.hostile) return;
    const pl = ctx.player;
    const valid = pl && !pl.dead && pl.mode === 'survie';
    const dist = valid ? p.distanceTo(pl.position) : Infinity;
    if (!valid || dist > (this.target ? ctx.followRange + 5 : ctx.followRange)) {
      this.target = null;
      this.canSeeTarget = false;
      return;
    }
    this.canSeeTarget = ctx.lineOfSight(this, pl);
    if (!this.target && (dist < 12 || this.canSeeTarget)) this.target = pl; // vu, ou flairé de près
  }

  lookAtPlayer() {
    const pl = this.ctx.player;
    const l = this.lookAt ?? (this.lookAt = { x: 0, y: 0, z: 0 });
    l.x = pl.position.x;
    l.y = pl.position.y + (pl.eyeHeight ?? 1.62);
    l.z = pl.position.z;
  }

  /** Avance dans une direction horizontale (pas forcément normalisée). */
  steer(dx, dz, speed, turn = true) {
    const len = Math.hypot(dx, dz);
    if (len < 1e-4) return;
    this.move.x = dx / len;
    this.move.z = dz / len;
    this.move.speed = speed;
    this.move.turn = turn;
  }

  faceToward(dx, dz) {
    this.faceYaw = Math.atan2(dx, dz);
  }

  /** Peut-on faire un pas dans cette direction sans tomber de haut ni entrer dans un liquide ? */
  safeStep(dx, dz) {
    const p = this.position, r = this.ctx.reader;
    const x = Math.floor(p.x + dx * 1.1), z = Math.floor(p.z + dz * 1.1), y = Math.floor(p.y + 0.3);
    for (let d = 0; d <= 2; d++) {
      const id = r.get(x, y - 1 - d, z);
      if (SOLID[id]) return true;
      if (id !== 0) return false;
    }
    return false;
  }

  navigateTo(x, y, z, speed, reach = 0) {
    const n = this.nav;
    n.goal = { x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) };
    n.reach = reach;
    n.speed = speed;
    n.pending = true;
    n.done = false;
    n.failed = false;
  }

  stopNav() {
    const n = this.nav;
    n.goal = null;
    n.path = null;
    n.pending = false;
    n.done = true;
  }

  /** Calcule le chemin demandé (appelé par le gestionnaire, dans la limite du budget). */
  computePath(reader) {
    const n = this.nav, p = this.position;
    n.pending = false;
    const start = { x: Math.floor(p.x), y: Math.floor(p.y + 0.3), z: Math.floor(p.z) };
    const res = findPath(reader, start, n.goal, { height: this.spec.height, reach: n.reach, maxNodes: PATH_NODES });
    n.path = res.path.length > 0 ? res.path : null;
    n.i = 0;
    n.wpTicks = 0;
    n.failed = !res.reached;
    if (!n.path) n.done = true;
    return res;
  }

  followPath() {
    const n = this.nav;
    if (!n.path) return;
    const p = this.position, b = this.body;
    let wp = n.path[n.i];
    let dx = wp.x + 0.5 - p.x, dz = wp.z + 0.5 - p.z;
    if (dx * dx + dz * dz < 0.12 && p.y - wp.y < 1.2 && p.y > wp.y - 0.6) {
      n.i++;
      n.wpTicks = 0;
      if (n.i >= n.path.length) { n.path = null; n.done = true; return; }
      wp = n.path[n.i];
      dx = wp.x + 0.5 - p.x; dz = wp.z + 0.5 - p.z;
    }
    if (++n.wpTicks > 60) { // coincé : on abandonne ce chemin, le but en redemandera un
      n.path = null; n.done = true; n.failed = true;
      return;
    }
    this.steer(dx, dz, n.speed);
    if (wp.y > p.y + 0.4 && (b.onGround || b.inWater) && dx * dx + dz * dz < 2.6) this.wantJump = true;
  }

  // --- Simulation -----------------------------------------------------------------

  /** Physique et états du tick (après `think`). */
  simulate() {
    const ctx = this.ctx, b = this.body, v = b.velocity;
    this.age++;
    if (this.hurtTime > 0) this.hurtTime -= TICK;
    if (this.flash > 0) this.flash -= TICK;
    if (this.attackCooldown > 0) this.attackCooldown -= TICK;
    if (this.panicTime > 0) this.panicTime -= TICK;
    this.aim += (this.aimTarget - this.aim) * 0.25;
    this.graze += (this.grazeTarget - this.graze) * 0.2;

    if (this.dead) {
      this.deathTime += TICK;
      v.x *= 0.8; v.z *= 0.8;
      b.step(ctx.reader);
      if (this.deathTime >= DEATH_TIME) this.removed = true;
      return;
    }

    // Déplacement voulu par l'IA.
    const m = this.move;
    const stunned = this.hurtTime > INVULNERABLE - 0.25; // le recul prime juste après un coup
    const k = stunned ? 0.04 : b.onGround ? 0.45 : b.inWater ? 0.2 : 0.1;
    const speed = b.inWater ? m.speed * 0.6 : m.speed;
    v.x += (m.x * speed - v.x) * k;
    v.z += (m.z * speed - v.z) * k;

    if (m.speed > 0) {
      if (m.turn !== false) this.faceYaw = Math.atan2(m.x, m.z);
      // Un bloc barre la route : on saute s'il n'en fait qu'un de haut.
      if (b.hitWall && (b.onGround || b.inWater) && this.canHop(m.x, m.z)) this.wantJump = true;
    }
    if (this.wantJump) {
      if (b.onGround) v.y = JUMP_SPEED;
      else if (b.inWater) v.y = Math.max(v.y, 4.5);
    }

    if (this.faceYaw !== undefined) {
      let d = this.faceYaw - this.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.yaw += Math.max(-0.45, Math.min(0.45, d));
      if (Math.abs(d) < 0.01) this.faceYaw = undefined;
    }

    b.step(ctx.reader);

    if (b.landedFrom > 3 && !this.spec.slowFall) this.damage(Math.floor(b.landedFrom - 3));
    if (b.inLava && this.age % 10 === 0) { this.damage(4); this.fireTime = FIRE_TIME; }
    if (this.fireTime > 0) {
      this.fireTime -= TICK;
      if (b.inWater && !b.inLava) this.fireTime = 0;
      else if (this.age % 20 === 0) this.damage(1);
    }
    if (b.position.y < MIN_Y - 16) this.removed = true;
  }

  /** Y a-t-il devant un obstacle d'un seul bloc de haut, franchissable en sautant ? */
  canHop(dx, dz) {
    const p = this.position, r = this.ctx.reader;
    const y = Math.floor(p.y + 0.3), h = Math.ceil(this.spec.height), reach = this.spec.width / 2 + 0.3;
    if (SOLID[r.get(Math.floor(p.x), y + h, Math.floor(p.z))]) return false;
    const step = (ox, oz) => {
      const x = Math.floor(p.x + ox), z = Math.floor(p.z + oz);
      if (!SOLID[r.get(x, y, z)]) return false;
      for (let i = 1; i <= h; i++) if (SOLID[r.get(x, y + i, z)]) return false;
      return true;
    };
    return (Math.abs(dx) > 0.3 && step(Math.sign(dx) * reach, 0)) || (Math.abs(dz) > 0.3 && step(0, Math.sign(dz) * reach));
  }

  /** Dégâts d'environnement (chute, feu, lave) : pas d'invulnérabilité ni de recul. */
  damage(amount) {
    if (this.dead || amount <= 0) return;
    this.hp -= amount;
    this.flash = 0.25;
    if (this.hp <= 0) this.die();
  }

  /**
   * Coup porté par un attaquant. `dir` : direction horizontale du recul { x, z }.
   * Retourne false si la créature est morte ou encore invulnérable.
   */
  hurt(amount, dir, { critical = false, attacker = null } = {}) {
    if (this.dead || this.removed || this.hurtTime > 0) return false;
    this.hp -= amount;
    this.hurtTime = INVULNERABLE;
    this.flash = critical ? 0.45 : 0.3;
    const v = this.body.velocity;
    if (dir) {
      const len = Math.hypot(dir.x, dir.z) || 1;
      const kb = critical ? 9.5 : 8;
      v.x = (dir.x / len) * kb;
      v.z = (dir.z / len) * kb;
      if (this.body.onGround || this.body.inWater) v.y = 6.4;
    }
    this.body.onGround = false;
    if (this.hostile) {
      if (attacker && !attacker.dead && attacker.mode === 'survie') this.target = attacker;
    } else {
      this.panicTime = 5;
      this.threat = attacker ? { x: attacker.position.x, z: attacker.position.z }
        : dir ? { x: this.position.x - dir.x, z: this.position.z - dir.z } : null;
    }
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.hp = 0;
    this.dead = true;
    this.deathTime = 0;
    this.goals.stopAll();
    this.move.speed = 0;
    this.fallSide = Math.random() < 0.5 ? 1 : -1;
  }

  // --- Rendu ------------------------------------------------------------------------

  attach(parent) {
    this.model = buildModel(this.type);
    parent.add(this.model.group);
  }

  detach() {
    if (this.model) disposeModel(this.model);
    this.model = null;
    this.flames = null;
  }

  render(dt, alpha, time) {
    const model = this.model;
    if (!model) return;
    const g = model.group, b = this.body;
    g.visible = !this.frozen;
    if (this.frozen) return;
    g.position.lerpVectors(b.previous, b.position, alpha);
    g.rotation.y = this.yaw;

    // Marche : la phase suit la distance parcourue.
    const speed = Math.hypot(b.velocity.x, b.velocity.z);
    const moving = this.dead ? 0 : Math.min(1, speed / 1.2);
    this.walkAmount += (moving - this.walkAmount) * Math.min(1, dt * 10);
    this.walkPhase += speed * dt * (2.4 / Math.max(0.3, this.spec.height * 0.55));

    // Tête : vers le point regardé, dans la limite du cou.
    let ty = 0, tp = 0;
    if (this.lookAt && !this.dead) {
      const dx = this.lookAt.x - g.position.x, dz = this.lookAt.z - g.position.z;
      const dy = this.lookAt.y - (g.position.y + this.spec.eye);
      ty = Math.atan2(dx, dz) - this.yaw;
      ty = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(ty), Math.cos(ty))));
      tp = Math.max(-0.7, Math.min(0.7, Math.atan2(dy, Math.hypot(dx, dz))));
    }
    const kh = Math.min(1, dt * 8);
    this.headYaw += (ty - this.headYaw) * kh;
    this.headPitch += (tp - this.headPitch) * kh;
    if (this.attackAnim > 0) this.attackAnim = Math.max(0, this.attackAnim - dt * 3);

    animateModel(model, {
      walk: this.walkPhase, amount: this.walkAmount, headYaw: this.headYaw, headPitch: this.headPitch,
      time: time + this.id * 1.7, airborne: !b.onGround && !b.inWater, attack: 1 - this.attackAnim,
      aiming: this.aim, graze: this.graze,
    });

    // Mort : la créature bascule sur le côté.
    if (this.dead) {
      const t = Math.min(1, this.deathTime / 0.45);
      const a = (1 - (1 - t) * (1 - t)) * (Math.PI / 2);
      g.rotation.z = a * this.fallSide;
      g.position.y += Math.sin(a) * this.spec.width * 0.45;
      g.scale.setScalar(this.deathTime > 0.7 ? Math.max(0.05, 1 - (this.deathTime - 0.7) / 0.2) : 1);
    }

    // Teinte : lumière ambiante, éclair rouge quand touchée, lueur du feu.
    this.shownLight += (this.light - this.shownLight) * Math.min(1, dt * 4);
    const c = model.material.color;
    c.setScalar(0.22 + 0.9 * this.shownLight);
    if (this.flash > 0 || this.dead) c.multiply(HURT_TINT).multiplyScalar(1.25);
    else if (this.fireTime > 0) c.lerp(FIRE_TINT, 0.5 + Math.sin(time * 20 + this.id) * 0.15);
    this.renderFlames(time);
  }

  renderFlames(time) {
    const burning = this.fireTime > 0 && !this.dead;
    if (!burning) {
      if (this.flames) this.flames.visible = false;
      return;
    }
    if (!this.flames) {
      this.flames = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const f = new THREE.Mesh(FLAME_GEO, i % 2 ? FLAME_MAT_A : FLAME_MAT_B);
        f.userData.seed = i * 2.1 + this.id;
        this.flames.add(f);
      }
      this.model.group.add(this.flames);
    }
    this.flames.visible = true;
    const w = this.spec.width, h = this.spec.height;
    for (const f of this.flames.children) {
      const s = f.userData.seed;
      const life = (time * 1.6 + s * 0.37) % 1; // chaque flamme monte puis renaît
      const a = s * 2.4 + Math.floor(time * 1.6 + s * 0.37) * 1.9;
      f.position.set(Math.cos(a) * w * 0.6, h * (0.1 + 0.95 * life) + 0.1, Math.sin(a) * w * 0.6);
      f.scale.set(1.3 - life * 0.9, 1.5 + Math.sin(time * 30 + s) * 0.5, 1.3 - life * 0.9);
      f.rotation.y = time * 3 + s;
    }
  }

  serialize() {
    const p = this.position;
    return {
      t: this.type, x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100, z: Math.round(p.z * 100) / 100,
      yaw: Math.round(this.yaw * 100) / 100, hp: this.hp,
    };
  }
}

const FLAME_GEO = new THREE.BoxGeometry(0.16, 0.22, 0.16);
const FLAME_MAT_A = new THREE.MeshBasicMaterial({ color: 0xffa020, fog: false });
const FLAME_MAT_B = new THREE.MeshBasicMaterial({ color: 0xffe060, fog: false });
