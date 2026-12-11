// Une créature : corps physique, vie, navigation le long d'un chemin A*, buts d'IA et modèle animé.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { SPECIES, GROW_TICKS, pickVariant, validVariant, sizesOf, wearsGold } from './species.js';
import { SOLID, IS_WATER, IS_LAVA, WET, blockTop } from './blockReader.js';
import { effectiveSkyLight } from './spawning.js';
import { findPath } from './pathfinding.js';
import { buildModel, animateModel, disposeModel } from './models.js';
import { RIDEABLE, saddleTop, syncGear, disposeGear } from './harness.js';
import { disposeArmor } from './mobArmorModel.js';
import {
  GoalSelector, PanicGoal, WanderGoal, LookAtPlayerGoal, IdleLookGoal, SeekShadeGoal, MeleeGoal, RangedGoal,
  AvoidPlayerGoal, EatGrassGoal, TemptGoal, BreedGoal, FollowParentGoal, GoHomeGoal, SitGoal, FollowOwnerGoal,
  ExplodeGoal, SlimeGoal, SwimGoal, FlyGoal, BarterGoal, HoverGoal, GhastGoal, StriderGoal,
  CounselGoal, FollowPartnerGoal, PaperGoal, FugitiveGoal, BossGoal,
} from './ai.js';
import { SwoopGoal, LucineGoal, LurkGoal, StingGoal } from './ai-inventees.js';
import { DivaGoal } from './ai-ioanna.js';
import { StalkerGoal, RoyalJellyGoal, ColossusGoal, SirenGoal, LeviathanGoal } from './ai-abysses.js';
import { ConjureGoal, VexGoal, LaserGoal } from './ai-illageois.js';
import { GuetteurGoal, SniffGoal, GustGoal, StumpGoal, ShellGoal, SONIC_CHARGE } from './ai-profondeurs.js';
import {
  CloudGoal, CopperGolemGoal, SulfurGoal, FletriGoal, sulfurPhysics, sulfurAfterStep, SULFUR_KINDS, OX_STAGES, FLETRI_SPAWN,
} from './ai-merveilles.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';
import { MIN_Y } from '../world/constants.js';
import { weatherRef } from '../gameplay/weather.js';
import { absorbMobArmor } from '../gameplay/bardes.js';

const JUMP_SPEED = 9.6;         // un peu plus d'un bloc
const INVULNERABLE = 0.5;       // s après un coup (§7.3)
const DEATH_TIME = 0.9;         // s : bascule puis disparition
const FIRE_TIME = 8;            // s de feu après une exposition au soleil
const PATH_NODES = 220;
const ANGRY_TICKS = 30 * 20;    // une créature neutre provoquée reste en colère 30 s
const AMBIENT_RANGE2 = 32 * 32; // cris spontanés : seulement près du joueur

let nextId = 1;
const HURT_TINT = new THREE.Color(1, 0.32, 0.28);
const COLD_TINT = new THREE.Color(0.78, 0.72, 1.0); // arpenteur transi, hors de la lave
const NETHER_MIN_LIGHT = 0.72; // la Fournaise baigne dans une lueur rouge : pas de créature noire
const NETHER_GLOW = 2.3;       // ni soleil ni lune : la lueur propre des créatures y est renforcée
const FIRE_TINT = new THREE.Color(1, 0.62, 0.35);
const CURE_TINT = new THREE.Color(0xffc860);
const ROT_TINT = new THREE.Color(0x9ad070);
const WITHER_TINT = new THREE.Color(0x6a9cff);
const SEAT = new THREE.Vector3();

function buildGoals(m) {
  const s = m.base;
  const look = () => [new LookAtPlayerGoal(m), new IdleLookGoal(m)];
  // Lot 6e : nuageons, golem de cuivre, gélisoufre, flétrisseur.
  if (s.cloud) return [new CloudGoal(m)];
  if (s.copperGolem) return [new PanicGoal(m), new CopperGolemGoal(m), ...look()];
  if (s.sulfur) return [new PanicGoal(m), new SulfurGoal(m), ...look()];
  if (s.wither) return [new FletriGoal(m)];
  // Fournaise.
  if (s.hovers) return [new HoverGoal(m)];
  if (s.ghast) return [new GhastGoal(m)];
  if (s.lavaWalker) {
    return [new PanicGoal(m), new BreedGoal(m), new TemptGoal(m), new FollowParentGoal(m), new StriderGoal(m), ...look()];
  }
  if (s.piglin) return [new BarterGoal(m), new MeleeGoal(m), new WanderGoal(m), ...look()];
  // Ελίζ.
  if (s.paper) return [new PaperGoal(m)];
  // Ιωάννα : la Grande Diva.
  if (s.diva) return [new DivaGoal(m), new MeleeGoal(m), new WanderGoal(m), ...look()];
  // Άβυσσος : le Léviathan, le traqueur, la méduse royale, le colosse, la sirène déchue.
  if (s.leviathan) return [new LeviathanGoal(m)];
  if (s.stalker) return [new StalkerGoal(m)];
  if (s.royalJelly) return [new RoyalJellyGoal(m)];
  if (s.colossus) return [new ColossusGoal(m)];
  if (s.siren) return [new SirenGoal(m)];
  if (s.boss) return [new BossGoal(m), new MeleeGoal(m), new WanderGoal(m), ...look()];
  if (s.fugitive) return [new FugitiveGoal(m), new WanderGoal(m), ...look()];
  if (s.counsel) return [new CounselGoal(m), new PanicGoal(m), new WanderGoal(m), ...look()];
  // Lot 6c : conjureur, tourmentin, veilleurs des abysses.
  if (s.conjures) return [new ConjureGoal(m), new WanderGoal(m), ...look()];
  if (s.vex) return [new VexGoal(m)];
  if (s.laser) return [new LaserGoal(m)];
  // Lot 6d : guetteur des abîmes, bourrasque, souche errante, clapet.
  if (s.blind) return [new GuetteurGoal(m), new SniffGoal(m)];
  if (s.gusts) return [new GustGoal(m), new WanderGoal(m), ...look()];
  if (s.stump) return [new StumpGoal(m)];
  if (s.shellMob) return [new ShellGoal(m)];
  // Créatures inventées.
  if (s.swoops) return [new SwoopGoal(m)];
  if (s.collects) return [new LucineGoal(m)];
  if (s.lurks) return [new LurkGoal(m)];
  if (s.stings) return [new StingGoal(m)];
  if (s.guard) {
    const goals = [s.ranged ? new RangedGoal(m) : new MeleeGoal(m), new WanderGoal(m), ...look()];
    if (s.patrols) goals.push(new FollowPartnerGoal(m));
    return goals;
  }
  if (s.hostile && s.food) {
    // Sanglier ardent : les adultes chargent, les petits suivent leurs parents ; tous fuient le champylium biscornu.
    return [new PanicGoal(m), new BreedGoal(m), new MeleeGoal(m), new TemptGoal(m), new FollowParentGoal(m), new WanderGoal(m), ...look()];
  }
  if (s.swims) return [new SwimGoal(m)];
  if (s.flies) return [new FlyGoal(m, 1)];
  if (s.slime) return [new SlimeGoal(m)];
  const idle = [new WanderGoal(m), new LookAtPlayerGoal(m), new IdleLookGoal(m)];
  if (s.explodes) return [new ExplodeGoal(m), ...idle];
  if (s.hostile) {
    const attack = s.ranged ? new RangedGoal(m) : new MeleeGoal(m);
    return s.burns ? [new SeekShadeGoal(m), attack, ...idle] : [attack, ...idle];
  }
  if (s.neutral) {
    // Les petits fuient (PanicGoal), les adultes se battent (MeleeGoal ne démarre qu'avec une cible).
    return [new PanicGoal(m), new SitGoal(m), new MeleeGoal(m), new FollowOwnerGoal(m), new FollowParentGoal(m), ...idle];
  }
  const goals = [new PanicGoal(m), ...idle];
  if (s.category === 'villager') goals.push(new GoHomeGoal(m));
  if (s.food) goals.push(new BreedGoal(m), new TemptGoal(m), new FollowParentGoal(m));
  if (s.shy) goals.push(new AvoidPlayerGoal(m));
  if (s.grazes) goals.push(new EatGrassGoal(m));
  if (s.flutters) goals.push(new FlyGoal(m, 2));
  return goals;
}

export class Mob {
  /**
   * @param opts { variant (robe), baby (petit), size (slime : 4, 2 ou 1), tamed } — tirés au hasard à défaut.
   */
  constructor(type, x, y, z, opts = {}) {
    const base = SPECIES[type];
    if (!base) throw new Error(`Créature inconnue : ${type}`);
    this.id = nextId++;
    this.type = type;
    this.base = base;
    // Caractéristiques de l'individu : celles de l'espèce, taille et dégâts ajustés (petit, slime).
    this.spec = Object.create(base);
    this.hostile = base.hostile;
    this.category = base.category;

    this.variant = validVariant(type, opts.variant) ? opts.variant : pickVariant(type, opts.rng ?? Math.random, opts.biome);
    this.baby = !!opts.baby && (!base.hostile || !!base.food || !!base.young) && !base.swims && !base.flies && type !== 'villageois';
    this.growTicks = this.baby ? opts.growTicks ?? GROW_TICKS : 0;
    this.sizes = sizesOf(type);   // slime, cube de magma : tailles 4, 2, 1
    this.size = this.sizes ? (this.sizes[opts.size] ? opts.size : 4) : 1;
    this.sheared = false;
    this.tamed = !!opts.tamed && !!base.tameFood;
    this.sitting = false;
    this.loveTicks = 0;
    this.breedCooldown = 0;
    this.angryTicks = 0;
    this.eggTicks = base.laysEggs ? 6000 + Math.floor(Math.random() * 6000) : 0;
    this.fuse = 0;                // ticks de mèche du rampeur
    this.fusing = false;
    this.airTicks = 0;            // temps hors de l'eau (poisson, calmar)
    this.flying = false;
    this.hanging = false;         // chauve-souris suspendue au plafond
    this.climbing = false;
    this.hopCooldown = 0;
    this.hopEager = false;
    this.swimTarget = null;
    this.swimSpeed = base.speed;
    this.flyTarget = null;
    this.anchor = null;           // { x, z, radius } : zone de promenade (villageois)
    this.home = null;             // abri du villageois pour la nuit
    this.barterTicks = 0;         // groinard : temps restant à examiner un lingot d'or
    this.chargeTicks = 0;         // flambeur, spectre : préparation du tir (20 ticks)
    this.cold = false;            // arpenteur hors de la lave
    this.counselTicks = 0;        // avocat : temps restant à rédiger
    this.leader = null;           // agent : équipier de tête du binôme (null pour celui de tête)
    this.name = null;             // nom donné avec une étiquette (affiché au-dessus, jamais de disparition)
    this.saddled = false;         // sellé : le joueur peut monter dessus
    this.barding = null;          // barde du cheval (clé de l’objet), src/gameplay/bardes.js
    this.wolfArmor = null;        // cuirasse du loup : { damage }
    this.rider = null;            // joueur en selle
    this.leash = null;            // { player: true } ou { x, y, z } (piquet de clôture)
    this.status = null;           // effet d'une flèche : { type, ticks, color }
    this.puffed = false;          // poisson-globe gonflé
    this.pop = 0;                 // rebond d'apparition ou de gonflement (1 → 0)
    this.dimTicks = 0;            // calmar luisant éteint après un coup
    this.trusting = false;        // ocelot apprivoisé par le poisson : ne fuit plus
    this.metaTicks = base.metamorph ? GROW_TICKS : 0; // têtard : temps avant la métamorphose
    this.emerge = 0;              // mort-vivant qui sort de terre (1 → 0, src/gameplay/morts-vivants.js)
    this.shudder = 0;             // tremblement (guérison, zombification) : 0 à 1
    this.cureTicks = 0;           // villageois zombie : temps restant avant la guérison
    this.zombTicks = 0;           // groinard, sanglier ardent hors de la Fournaise : temps avant la zombification
    this.whistleTicks = 0;        // Grande Diva : élan de la note sifflée
    this.castTicks = 0;           // conjureur : incantation en cours ; saccageur : rugissement
    this.castSpell = null;        // sort en préparation ('line', 'circle', 'summon')
    this.owner = null;            // tourmentin : son invocateur
    this.laserTarget = null;      // veilleur : cible du rayon
    this.roarTicks = 0;           // saccageur : rugissement en cours
    this.roarCooldown = 0;        // saccageur : attente avant le prochain rugissement
    this.dashTicks = 0;           // nautile monté : ruée en cours
    this.dashCooldown = 0;        // nautile monté : attente avant la prochaine ruée
    this.sniffTicks = 0;          // guetteur : il renifle l'air
    this.anger = 0;               // guetteur : colère accumulée par les vibrations (0 à 100)
    this.frozen = false;          // souche errante : figée sous le regard du joueur
    this.heart = null;            // souche errante : position de son cœur sylvestre
    this.open = 0;                // clapet : ouverture du couvercle (0 à 1)
    this.closedTicks = 0;         // clapet : reste fermé après un coup
    this.growth = 0;              // nuageonnet : ticks de croissance (nuageon à CLOUD_GROW_TICKS)
    this.friend = false;          // nuageonnet nourri : il suit le joueur
    this.happy = 0;               // nuageon : joie (boule de neige tendue)
    this.ox = 0;                  // golem de cuivre : stade d'oxydation (0 neuf → 3 patiné)
    this.waxed = false;           // golem de cuivre ciré : il ne s'oxyde plus
    this.statue = false;          // golem de cuivre figé en statue
    this.carry = null;            // golem de cuivre : pile portée
    this.busy = 0;                // golem de cuivre : prend ou pose (ticks)
    this.actTicks = 0;
    this.absorbed = null;         // gélisoufre : clé du bloc avalé
    this.absorbKind = 'neutre';   // gélisoufre : famille de propriétés (SULFUR_KINDS)
    this.spawnTicks = base.wither ? FLETRI_SPAWN : 0; // flétrisseur : charge de naissance
    this.dashSpeed = 0;           // flétrisseur : vitesse de ruée
    this.riderFlySpeed = 0;       // nuageon monté : vitesse de vol imposée par le cavalier

    this.body = new Body(base.width, base.height);
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    this.body.fallPeak = y;
    this.body.stepHeight = 0.6;
    if (base.slowFall) this.body.maxFall = 2.2; // le poulet et le perroquet planent
    if (base.swims) { this.body.swimmer = true; this.body.floats = false; }
    this.applyShape();
    this.maxHp = this.tamed ? base.tamedHp : this.sizes ? this.sizes[this.size].hp : base.hp;
    this.hp = this.maxHp;
    this.age = Math.floor(Math.random() * 20); // décale les tâches périodiques d'une créature à l'autre
    this.yaw = Math.random() * Math.PI * 2;
    this.headYaw = 0;
    this.headPitch = 0;
    this.lookAt = null;           // { x, y, z } regardé par la tête
    this.move = { x: 0, z: 0, speed: 0 };
    this.wantJump = false;
    this.nav = { goal: null, reach: 0, speed: 0, path: null, i: 0, pending: false, done: true, failed: false, wpTicks: 0 };

    this.target = null;           // joueur ou créature poursuivie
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
    this.brightness = 1;          // idem, en tenant compte de l'heure
    this.ctx = null;              // EntityManager (monde, joueur, hasard…)

    this.goals = new GoalSelector(buildGoals(this));

    this.model = null;
    this.flames = null;
    this.walkPhase = Math.random() * 6;
    this.walkAmount = 0;
    this.shownLight = 1;
    this.squash = 0;
    this.shownClimb = 0;
    this.shownSit = 0;
  }

  get position() {
    return this.body.position;
  }

  get alive() {
    return !this.dead && !this.removed;
  }

  /** Taille de l'individu : espèce, moitié pour un petit, selon la taille pour un slime. */
  applyShape() {
    const base = this.base, s = this.spec;
    let w = base.width, h = base.height, eye = base.eye;
    if (this.sizes) {
      const k = this.sizes[this.size];
      w = k.width; h = k.height; eye = k.eye;
      s.melee = k.melee;
    }
    if (this.baby) { w *= 0.5; h = Math.max(0.3, h * 0.5); eye *= 0.55; }
    s.width = w; s.height = h; s.eye = eye;
    this.body.width = w;
    this.body.height = h;
  }

  /** Échelle du modèle (1 = adulte). */
  get scale() {
    if (this.base.slime) return this.size / 4;
    if (this.base.modelScale) return this.base.modelScale;
    return this.baby ? 0.5 : 1;
  }

  /** Le petit devient adulte. */
  growUp() {
    this.baby = false;
    this.growTicks = 0;
    this.applyShape();
  }

  // --- IA -----------------------------------------------------------------------

  /** Décisions du tick : perception, buts, suivi du chemin. Mesuré dans le budget d'IA. */
  think() {
    const ctx = this.ctx;
    this.move.speed = 0;
    this.wantJump = false;
    if (this.rider) { this.driveByRider(); return; }
    if (this.age % 10 === 0) this.sense();
    else if (this.target && this.age % 5 === 0) this.canSeeTarget = ctx.lineOfSight(this, this.target);
    this.goals.tick(this.age);
    this.followPath();
  }

  /**
   * Monture : elle va où regarde son cavalier (avancer, reculer au pas), saute quand il saute ; un cheval
   * saute bien plus haut qu'à l'ordinaire.
   */
  driveByRider() {
    const r = this.rider, s = this.base, m = this.move;
    this.goals.stopAll?.();
    this.stopNav();
    this.target = null;
    if (typeof r.isAction !== 'function') return;
    const fwd = (r.isAction('forward') ? 1 : 0) - (r.isAction('back') ? 0.4 : 0);
    const side = (r.isAction('left') ? 1 : 0) - (r.isAction('right') ? 1 : 0);
    const yaw = r.yaw ?? 0;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    let mx = fx * fwd - fz * side * 0.5, mz = fz * fwd + fx * side * 0.5;
    const n = Math.hypot(mx, mz);
    if (n > 0.01) {
      m.x = mx / n; m.z = mz / n;
      m.speed = (RIDEABLE[this.type]?.speed ?? s.runSpeed ?? s.speed * 2) * Math.min(1, n) * (fwd < 0 ? 0.45 : 1);
      m.turn = false;
    }
    this.faceYaw = Math.atan2(fx, fz); // la monture se tourne avec le regard du cavalier
    this.lookAt = null;
    if (s.cloud) {
      // Nuageon harnaché : il vole où regarde son cavalier (montée en sautant), et plane sur place sinon.
      const pitch = r.pitch ?? 0, k = Math.cos(pitch), p = this.position, up = r.isAction('jump') ? 2.2 : 0;
      this.flying = true;
      this.riderFlySpeed = RIDEABLE[this.type]?.speed ?? 6;
      if (fwd > 0) this.flyTarget = { x: p.x + fx * k * 4, y: p.y + Math.sin(pitch) * 4 + up, z: p.z + fz * k * 4 };
      else if (fwd < 0) this.flyTarget = { x: p.x - fx * 1.5, y: p.y + up, z: p.z - fz * 1.5 };
      else this.flyTarget = up ? { x: p.x, y: p.y + up, z: p.z } : null;
      if (this.age % 3 === 0 && this.flyTarget) events.emit('nuageon:fly', { mob: this, x: p.x, y: p.y, z: p.z, w: this.spec.width });
      return;
    }
    if (s.swims) {
      // Monture nageuse (nautile) : elle file où regarde le cavalier, en montant ou en plongeant ; course : ruée.
      const pitch = r.pitch ?? 0, k = Math.cos(pitch);
      const sp = (RIDEABLE[this.type]?.speed ?? s.runSpeed) * (this.dashTicks > 0 ? 2.4 : 1);
      if (fwd > 0 || this.dashTicks > 0) {
        const p = this.position;
        this.swimTarget = { x: p.x + fx * k * 3, y: p.y + Math.sin(pitch) * 3 + (r.isAction('jump') ? 1.5 : 0), z: p.z + fz * k * 3 };
      } else this.swimTarget = r.isAction('jump') ? { x: this.position.x, y: this.position.y + 2, z: this.position.z } : null;
      this.swimSpeed = sp;
      if (this.dashTicks > 0) this.dashTicks--;
      if (this.dashCooldown > 0) this.dashCooldown--;
      if (r.isAction('sprint') && this.dashCooldown <= 0 && this.body.inWater) {
        this.dashTicks = 14; this.dashCooldown = 60;
        const p = this.position;
        events.emit('mount:dash', { mob: this, x: p.x, y: p.y + this.spec.height / 2, z: p.z, yaw: Math.atan2(fx, fz), pitch });
      }
      return;
    }
    if (r.isAction('jump') && this.body.onGround) {
      this.body.velocity.y = RIDEABLE[this.type]?.jump ?? JUMP_SPEED;
      this.body.onGround = false;
      events.emit('mount:jump', { mob: this, x: this.position.x, y: this.position.y, z: this.position.z });
    }
  }

  /** Pieds du cavalier : sur la selle, à la position affichée (lissée) de la monture. */
  seat() {
    const g = this.model?.group;
    const p = g ? g.position : this.position;
    // Selle affichée : on s'assied dessus (le dos n'est pas toujours au centre de la créature).
    if (RIDEABLE[this.type]?.harness) return { x: p.x, y: p.y + saddleTop(this) * this.scale + 0.02, z: p.z }; // debout sur le nuage, dans le harnais
    const sd = this.model?.saddle;
    if (sd) { sd.getWorldPosition(SEAT); return { x: SEAT.x, y: SEAT.y - 0.55, z: SEAT.z }; }
    return { x: p.x, y: p.y + saddleTop(this) * this.scale - 0.62, z: p.z };
  }

  /** Effet d'une flèche (ou d'une fiole) sur la créature : soin immédiat, poison, régénération, rapidité, saut… */
  applyEffect(e, color = 0xffffff) {
    if (!e || this.dead) return;
    // Soin et blessure : les morts-vivants les vivent à l'envers (le soin les ronge, la blessure les répare).
    const undead = !!(this.base.burns || this.base.undead);
    let t = e.type;
    if (undead && (t === 'soin' || t === 'blessure')) t = t === 'soin' ? 'blessure' : 'soin';
    const amt = Math.max(1, Math.round((e.amount ?? (t === 'blessure' ? 6 : 4)) / 2));
    if (t === 'soin') this.hp = Math.min(this.maxHp, this.hp + amt);
    else if (t === 'blessure') { this.damage(amt * 2); events.emit('mob:blessure', { mob: this, x: this.position.x, y: this.position.y, z: this.position.z, h: this.spec.height }); }
    if (t === 'soin' || t === 'blessure') { if (!this.status || this.status.ticks < 20) this.status = { type: t, ticks: 20, color, level: 1 }; return; }
    this.status = { type: e.type, ticks: Math.max(60, Math.round((e.seconds ?? 3) * 20 / 8)), color, level: e.level ?? 1 };
  }

  /** Perception (toutes les 10 ticks) : lumière, soleil, cible. */
  sense() {
    const ctx = this.ctx, p = this.position, reader = ctx.reader;
    const x = Math.floor(p.x), z = Math.floor(p.z);
    const headY = Math.floor(p.y + this.spec.height * 0.9);
    const sky = reader.skyLight(x, headY, z), block = reader.blockLight(x, headY, z);
    this.light = Math.max(sky, block) / 15;
    this.brightness = Math.max(effectiveSkyLight(sky, ctx.daylight), block) / 15;
    if (ctx.inNether) this.light = Math.max(this.light, NETHER_MIN_LIGHT);
    // Ciel couvert (météo) : pas de soleil, les morts-vivants ne brûlent pas.
    this.sunExposed = !!this.spec.burns && ctx.daylight > 0.75 && sky >= 15 && !this.body.inWater && !ctx.inNether
      && !((weatherRef.current?.clouds ?? 0) > 0.6);
    if (this.sunExposed) this.fireTime = FIRE_TIME;
    const s = this.base;
    if (s.lavaWalker) this.cold = !this.body.inLava && !IS_LAVA[reader.get(x, Math.floor(p.y - 0.05), z)];
    if (s.avoids) {
      // Le sanglier fuit le champylium biscornu (bloc sous ses pattes ou juste devant lui).
      const avoid = BLOCK[s.avoids.toUpperCase()];
      const fx = Math.floor(p.x + Math.sin(this.yaw) * 1.5), fz = Math.floor(p.z + Math.cos(this.yaw) * 1.5);
      const fy = Math.floor(p.y - 0.05);
      if (avoid !== undefined && (reader.get(x, fy, z) === avoid || reader.get(fx, fy, fz) === avoid)) {
        this.panicTime = 3;
        this.threat = { x: fx + 0.5, z: fz + 0.5 };
      }
    }
    // Gendarme, agent : ils s'en prennent aux hostiles qui rôdent près d'eux.
    if (s.guard && !this.target && this.age % 20 === 0) {
      const foe = ctx.findThreat?.(this, s.guard);
      if (foe) this.target = foe;
    }
    this.updateTarget();
  }

  /** Choix et suivi de la cible : le joueur pour les hostiles, l'agresseur pour les neutres. */
  updateTarget() {
    const ctx = this.ctx, s = this.base, pl = ctx.player;
    const t = this.target;
    if (t && t !== pl) {
      // Cible créature (loup apprivoisé qui défend son maître, créature qui se défend).
      if (!t.alive || t.position.distanceToSquared(this.position) > 24 * 24) this.target = null;
      else this.canSeeTarget = ctx.lineOfSight(this, t);
      return;
    }
    if (!s.hostile && !s.neutral) return;
    let wants = true;
    if (s.piglin) {
      // Groinard : hostile à qui ne porte aucune pièce d'armure en or, ou à qui l'a frappé.
      wants = !this.baby && this.barterTicks <= 0 && (this.angryTicks > 0 || !wearsGold(pl));
    } else if (s.neutral) {
      wants = !this.tamed && !this.baby
        && (this.angryTicks > 0 || (!!s.guardsYoung && ctx.cubThreatened(this)));
    } else if (this.baby) wants = false; // petit sanglier
    const valid = wants && pl && !pl.dead && pl.mode === 'survie';
    const dist = valid ? this.position.distanceTo(pl.position) : Infinity;
    const range = s.followRange ?? ctx.followRange;
    const hidden = valid && !!pl.vitals?.hasEffect?.('invisibilite') && this.angryTicks <= 0;
    if (!valid || dist > (t ? range + 5 : range) || (hidden && dist > 6)) {
      this.target = null;
      this.canSeeTarget = false;
      return;
    }
    this.canSeeTarget = ctx.lineOfSight(this, pl);
    if (this.target) return;
    if (s.piglin && this.angryTicks <= 0) {
      if (dist < 12 && this.canSeeTarget) this.target = pl; // il repère le joueur sans or
      return;
    }
    if (s.neutral) { this.target = pl; return; }
    // L'araignée laisse le joueur tranquille en pleine lumière, sauf si on l'a frappée.
    if (s.dayNeutral && this.angryTicks <= 0 && this.brightness > 0.6) return;
    // Joueur invisible (potion) : il faut presque le toucher pour le remarquer.
    if (pl.vitals?.hasEffect?.('invisibilite') ? dist < 2.5 : (dist < 12 || this.canSeeTarget)) this.target = pl; // vu, ou flairé de près
  }

  /** La créature est provoquée : elle s'en prend à `attacker` pendant 30 s. */
  provoke(attacker) {
    if (this.tamed || this.baby || !this.alive) return;
    this.angryTicks = ANGRY_TICKS;
    if (attacker && attacker.alive !== false && !attacker.dead) this.target = attacker;
  }

  lookAtPlayer() {
    this.lookAtEntity(this.ctx.player);
  }

  lookAtTarget() {
    if (this.target) this.lookAtEntity(this.target);
  }

  lookAtEntity(e) {
    const l = this.lookAt ?? (this.lookAt = { x: 0, y: 0, z: 0 });
    l.x = e.position.x;
    l.y = e.position.y + (e.eyeHeight ?? e.spec?.eye ?? 1.62);
    l.z = e.position.z;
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

  /** Le corps est-il tourné vers (dx, dz), à `tolerance` radians près ? */
  facing(dx, dz, tolerance = 0.2) {
    const d = Math.atan2(dx, dz) - this.yaw;
    return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) <= tolerance;
  }

  /** Charge du sanglier ardent : élan horizontal, à peine décollé du sol. */
  dash(nx, nz) {
    const v = this.body.velocity;
    v.x = nx * 9;
    v.z = nz * 9;
    v.y = 2.5;
    this.body.onGround = false;
    this.attackAnim = 1;
  }

  /** Bond vers l'avant (araignée). */
  leap(nx, nz) {
    const v = this.body.velocity;
    v.x = nx * 6.5;
    v.z = nz * 6.5;
    v.y = 6.5;
    this.body.onGround = false;
  }

  teleport(x, y, z) {
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    this.body.velocity.set(0, 0, 0);
    this.body.fallPeak = y;
    this.stopNav();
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
    // Saut vers un nœud plus haut (pas pour une simple dalle, qui se monte en marchant).
    if (wp.y > p.y + 0.65 && (b.onGround || b.inWater) && dx * dx + dz * dz < 2.6) this.wantJump = true;
  }

  // --- Simulation -----------------------------------------------------------------

  /** Physique et états du tick (après `think`). */
  simulate() {
    const ctx = this.ctx, b = this.body, v = b.velocity, s = this.base;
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
      b.gravityScale = 1;
      b.step(ctx.reader);
      if (this.deathTime >= DEATH_TIME) this.removed = true;
      return;
    }
    this.lifeCycle();
    if (this.removed) return;

    if (s.swims) this.simulateSwim();
    else if (this.flying) this.simulateFly();
    else if (s.sulfur) sulfurPhysics(this);
    else this.simulateWalk();

    if (this.faceYaw !== undefined) {
      let d = this.faceYaw - this.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.yaw += Math.max(-0.45, Math.min(0.45, d));
      if (Math.abs(d) < 0.01) this.faceYaw = undefined;
    }

    b.step(ctx.reader);
    if (s.sulfur) sulfurAfterStep(this);
    if (!this.rider) this.riderFlySpeed = 0;

    if (b.landedFrom > (s.safeFall ?? 3) && !s.slowFall && !s.flies) this.damage(Math.floor(b.landedFrom - (s.safeFall ?? 3)));
    if (b.landedFrom > 0.4 && (s.slime || s.sulfur)) {
      this.squash = 1;
      if (s.sulfur && b.landedFrom > 1.2) events.emit('gelisoufre:land', { mob: this, x: this.position.x, y: this.position.y, z: this.position.z, kind: this.absorbKind, fall: b.landedFrom });
    }
    if (s.lavaWalker) this.walkOnLava();
    if (s.fireImmune) this.fireTime = 0;
    else if (b.inLava && this.age % 10 === 0) { this.damage(4); this.fireTime = FIRE_TIME; }
    if (this.fireTime > 0) {
      this.fireTime -= TICK;
      if (b.inWater && !b.inLava) this.fireTime = 0;
      else if (this.age % 20 === 0) this.damage(1);
    }
    if (b.position.y < MIN_Y - 16) this.removed = true;
  }

  /**
   * Arpenteur : la surface de la lave le porte comme un sol. S'il s'enfonce dans un bloc de lave, il est
   * remonté sur le dessus (s'il y a de l'air au-dessus), sinon il remonte à la nage.
   */
  walkOnLava() {
    const b = this.body, p = b.position, v = b.velocity, r = this.ctx.reader;
    const x = Math.floor(p.x), z = Math.floor(p.z), y = Math.floor(p.y);
    if (IS_LAVA[r.get(x, y, z)]) {
      if (r.get(x, y + 1, z) === 0 && p.y - y > 0.55) {
        p.y = y + 1; v.y = 0; b.onGround = true; b.fallPeak = p.y;
      } else v.y = Math.max(v.y, 3);
      return;
    }
    const under = Math.floor(p.y - 0.05);
    if (v.y <= 0 && under < y && IS_LAVA[r.get(x, under, z)]) {
      p.y = y; v.y = 0; b.onGround = true; b.fallPeak = p.y;
    }
  }

  /** Horloges de la créature : croissance, envie de se reproduire, colère, ponte, mèche, cris. */
  lifeCycle() {
    const ctx = this.ctx, s = this.base, p = this.position;
    if (this.baby && --this.growTicks <= 0) this.growUp();
    const st = this.status;
    if (st) {
      st.ticks--;
      if (st.type === 'poison' && st.ticks % Math.round(25 / (st.level ?? 1)) === 0 && this.hp > 1) this.damage(1);
      if (st.type === 'deperissement' && st.ticks % 40 === 0) this.damage(1); // le dépérissement peut tuer
      if (st.type === 'regeneration' && st.ticks % 40 === 0) this.hp = Math.min(this.maxHp, this.hp + 1);
      if (st.ticks % 3 === 0) events.emit('mob:effect', { x: p.x, y: p.y, z: p.z, h: this.spec.height, w: this.spec.width, color: st.color, age: this.age });
      if (st.ticks <= 0) this.status = null;
    }
    if (this.breedCooldown > 0) this.breedCooldown--;
    if (this.loveTicks > 0) {
      this.loveTicks--;
      if (this.age % 12 === 0) ctx.particles('heart', p.x, p.y + this.spec.height + 0.2, p.z, 1);
    }
    if (this.angryTicks > 0 && --this.angryTicks === 0 && s.neutral && this.target === ctx.player) this.target = null;
    if (this.eggTicks > 0 && !this.baby && --this.eggTicks === 0) {
      this.eggTicks = 6000 + Math.floor(ctx.rng() * 6000);
      ctx.spawnItem(p.x, p.y + 0.2, p.z, { id: 'oeuf', count: 1 }, { velocity: { x: 0, y: 1.5, z: 0 } });
    }
    if (s.explodes) {
      if (this.fusing) {
        if (this.fuse === 0) events.emit('mob:ambient', { mob: this, x: p.x, y: p.y, z: p.z, type: this.type, fuse: true });
        if (++this.fuse >= s.fuse * 20) { ctx.explodeMob(this); return; }
      } else if (this.fuse > 0) this.fuse--;
      this.fusing = false;
    }
    // Cri spontané, rare, et seulement à portée d'oreille du joueur.
    if (this.age % 20 === 0 && !s.swims && !s.silent && ctx.rng() < 0.012) {
      const pl = ctx.player;
      if (pl && pl.position.distanceToSquared(p) < AMBIENT_RANGE2) {
        events.emit('mob:ambient', { mob: this, x: p.x, y: p.y, z: p.z, type: this.type });
      }
    }
  }

  simulateWalk() {
    const b = this.body, v = b.velocity, s = this.base, m = this.move;
    b.gravityScale = 1;
    const stunned = this.hurtTime > INVULNERABLE - 0.25; // le recul prime juste après un coup
    let speed = m.speed;
    const st = this.status;
    if (st?.type === 'rapidite') speed *= 1 + 0.5 * (st.level ?? 1);
    else if (st?.type === 'lenteur') speed *= Math.max(0.1, 1 - 0.15 * (st.level ?? 1));
    else if (st?.type === 'carapace') speed *= 0.4;
    if (b.inLava && s.fireImmune && !s.lavaWalker) speed *= 0.5;
    else if (b.inWater) speed = s.amphibious ? Math.max(speed, speed > 0 ? s.swimSpeed : 0) : speed * 0.6;

    if (s.hops && !b.inWater) {
      // Bonds : l'élan est pris au décollage, on ne glisse pas au sol entre deux bonds.
      if (b.onGround) {
        if (!stunned) { v.x *= 0.5; v.z *= 0.5; }
        if (this.hopCooldown > 0) this.hopCooldown--;
        else if (speed > 0 && !stunned) {
          const boost = s.slime ? 1.5 : 1.25;
          v.x = m.x * speed * boost;
          v.z = m.z * speed * boost;
          v.y = s.magma ? (this.hopEager ? 13 : 11) : s.slime ? 8.6 : 4.6;
          b.onGround = false;
          this.hopCooldown = s.slime
            ? (this.hopEager ? 6 : 14) + Math.floor(this.ctx.rng() * (this.hopEager ? 8 : 26))
            : speed > s.speed * 1.5 ? 0 : 2;
          this.squash = -1;
        }
      } else if (speed > 0 && !stunned) {
        v.x += (m.x * speed - v.x) * 0.06;
        v.z += (m.z * speed - v.z) * 0.06;
      }
    } else {
      const k = stunned ? 0.04 : b.onGround ? 0.45 : b.inWater ? 0.2 : 0.1;
      v.x += (m.x * speed - v.x) * k;
      v.z += (m.z * speed - v.z) * k;
    }

    this.climbing = false;
    if (m.speed > 0) {
      if (m.turn !== false) this.faceYaw = Math.atan2(m.x, m.z);
      if (s.climbs && b.hitWall) {
        // L'araignée monte le long du mur contre lequel elle pousse.
        v.y = 3.4;
        this.climbing = true;
      } else if (b.hitWall && (b.onGround || b.inWater) && this.canHop(m.x, m.z)) {
        // Un bloc barre la route : on saute s'il n'en fait qu'un de haut.
        this.wantJump = true;
      }
    }
    if (this.wantJump) {
      if (b.onGround) v.y = JUMP_SPEED * (this.status?.type === 'saut' ? 1.35 : 1);
      else if (b.inWater) v.y = Math.max(v.y, 4.5);
    }
  }

  /** Poisson, calmar : nage libre vers `swimTarget` ; hors de l'eau, il se débat et s'asphyxie. */
  simulateSwim() {
    const b = this.body, v = b.velocity, p = b.position, ctx = this.ctx;
    if (b.inWater) {
      this.airTicks = 0;
      const t = this.swimTarget;
      if (t) {
        const dx = t.x - p.x, dy = t.y - p.y, dz = t.z - p.z;
        const len = Math.hypot(dx, dy, dz) || 1;
        const sp = this.swimSpeed;
        v.x += (dx / len * sp - v.x) * 0.15;
        v.y += (dy / len * sp - v.y) * 0.15;
        v.z += (dz / len * sp - v.z) * 0.15;
        if (Math.hypot(dx, dz) > 0.2) this.faceYaw = Math.atan2(dx, dz);
      } else { v.x *= 0.9; v.z *= 0.9; }
      // On ne crève pas la surface.
      if (v.y > 0 && !WET[ctx.reader.get(Math.floor(p.x), Math.floor(p.y + this.spec.height + 0.35), Math.floor(p.z))]) v.y = -0.2;
      return;
    }
    this.airTicks++;
    if (b.onGround) {
      v.x *= 0.6; v.z *= 0.6;
      if (this.age % 12 === 0) { // soubresauts
        v.y = 3.5;
        v.x = (ctx.rng() - 0.5) * 2.5;
        v.z = (ctx.rng() - 0.5) * 2.5;
        this.faceYaw = ctx.rng() * Math.PI * 2;
      }
    }
    if (this.airTicks > 30 && this.airTicks % 20 === 0) this.damage(1);
  }

  /** Vol libre vers `flyTarget` (chauve-souris, perroquet en l'air). */
  simulateFly() {
    const b = this.body, v = b.velocity, p = b.position;
    b.gravityScale = 0;
    if (this.hanging) { v.set(0, 0, 0); return; }
    if (b.inWater) { v.y += 1; }
    const t = this.flyTarget;
    if (!t) { v.multiplyScalar(0.85); if (this.base.flies || this.base.flutters) v.y += 0.05; return; }
    const dx = t.x - p.x, dy = t.y - p.y, dz = t.z - p.z;
    const len = Math.hypot(dx, dy, dz) || 1;
    // Flambeur et spectre ralentissent à l'approche du point visé (pas d'oscillation autour).
    const glide = this.base.hovers || this.base.ghast || this.base.paper || this.base.cloud || this.base.wither;
    const sp = (this.dashSpeed || this.riderFlySpeed || (this.base.flySpeed ?? 2.5)) * (glide && !this.dashSpeed ? Math.min(1, len / 1.5) : 1);
    const bob = this.base.flies ? Math.sin(this.age * 0.9 + this.id) * 1.2 // vol heurté de la chauve-souris
      : glide ? Math.sin(this.age * 0.12 + this.id) * 0.35 : 0;      // lente respiration en vol stationnaire
    v.x += (dx / len * sp - v.x) * 0.2;
    v.y += (dy / len * sp + bob - v.y) * 0.2;
    v.z += (dz / len * sp - v.z) * 0.2;
    // En combat, le flambeur et le spectre restent tournés vers leur cible, quelle que soit leur dérive.
    if (!this.aiming && Math.hypot(dx, dz) > 0.2) this.faceYaw = Math.atan2(dx, dz);
  }

  /** Y a-t-il devant un obstacle d'un seul bloc de haut, franchissable en sautant ? */
  canHop(dx, dz) {
    const p = this.position, r = this.ctx.reader;
    const y = Math.floor(p.y + 0.3), h = Math.ceil(this.spec.height), reach = this.spec.width / 2 + 0.3;
    if (SOLID[r.get(Math.floor(p.x), y + h, Math.floor(p.z))]) return false;
    const step = (ox, oz) => {
      const x = Math.floor(p.x + ox), z = Math.floor(p.z + oz);
      const top = blockTop(r.get(x, y, z));
      if (top <= 0 || y + top - p.y > 1.2) return false; // rien à franchir, ou trop haut (barrière)
      for (let i = 1; i <= h; i++) if (SOLID[r.get(x, y + i, z)]) return false;
      return true;
    };
    return (Math.abs(dx) > 0.3 && step(Math.sign(dx) * reach, 0)) || (Math.abs(dz) > 0.3 && step(0, Math.sign(dz) * reach));
  }

  /** Dégâts d'environnement (chute, feu, lave, asphyxie) : pas d'invulnérabilité ni de recul. */
  damage(amount) {
    if (this.dead || amount <= 0 || this.base.invulnerable) return;
    this.hp -= amount;
    this.flash = 0.25;
    const p = this.position;
    events.emit('mob:hurt', { mob: this, x: p.x, y: p.y, z: p.z, type: this.type });
    if (this.hp <= 0) this.die();
  }

  /**
   * Coup porté par un attaquant (joueur ou créature). `dir` : direction horizontale du recul { x, z }.
   * Retourne false si la créature est morte ou encore invulnérable.
   */
  hurt(amount, dir, { critical = false, attacker = null, knockback = 1, projectile = false } = {}) {
    if (this.dead || this.removed || this.hurtTime > 0) return false;
    if (this.base.leviathan && this.levState === 'emerge') return false; // il remonte de la fosse : intouchable
    if (this.base.wither && (this.spawnTicks > 0 || (this.enraged && projectile))) {
      // Flétrisseur : invulnérable pendant sa charge ; à mi-vie, son armure renvoie les flèches.
      this.hurtTime = INVULNERABLE;
      const p = this.position;
      events.emit('fletri:deflect', { mob: this, x: p.x, y: p.y + this.spec.height * 0.55, z: p.z, charging: this.spawnTicks > 0 });
      return false;
    }
    if (this.base.sulfur && SULFUR_KINDS[this.absorbKind]?.kick && attacker) {
      // Gélisoufre « ballon » : le coup ne le blesse pas, il l'envoie valser.
      const len = Math.hypot(dir?.x ?? 0, dir?.z ?? 0) || 1, v = this.body.velocity;
      const power = critical ? 15 : 11;
      v.x = (dir?.x ?? 0) / len * power; v.z = (dir?.z ?? 0) / len * power; v.y = critical ? 8 : 6;
      this.body.onGround = false;
      this.hurtTime = 0.25;
      this.squash = -1;
      const p = this.position;
      events.emit('gelisoufre:kick', { mob: this, x: p.x, y: p.y + 0.5, z: p.z, power });
      return true;
    }
    if (this.base.sulfur && SULFUR_KINDS[this.absorbKind]?.heavy) knockback = 0;
    if (this.base.invulnerable) {
      // Souche errante : les coups ne lui font rien (seul son cœur peut l'abattre).
      this.hurtTime = INVULNERABLE;
      const p = this.position;
      events.emit('souche:shrug', { mob: this, x: p.x, y: p.y + this.spec.height * 0.6, z: p.z });
      if (attacker === this.ctx?.player) this.provoke?.(attacker);
      return false;
    }
    if (this.base.shellMob) {
      // Clapet : fermé, sa coquille encaisse presque tout ; touché, il se referme un instant.
      if (this.open < 0.3) amount *= 0.2;
      this.closedTicks = 30;
      if (this.hp - amount < this.maxHp / 2 && this.hp - amount > 0) events.emit('clapet:hurt', { mob: this });
    }
    // Barde du cheval, cuirasse du loup (src/gameplay/bardes.js).
    if (this.barding || this.wolfArmor) amount = absorbMobArmor(this, amount);
    // Carapace (potion du lot 10) : les coups ne portent plus qu'à 40 % (20 % renforcée).
    if (this.status?.type === 'carapace') amount *= this.status.level > 1 ? 0.2 : 0.4;
    this.hp -= amount;
    this.hurtTime = INVULNERABLE;
    this.flash = critical ? 0.45 : 0.3;
    this.hanging = false;
    this.sitting = false;
    const v = this.body.velocity;
    if (dir && knockback > 0) {
      const len = Math.hypot(dir.x, dir.z) || 1;
      const kb = (critical ? 9.5 : 8) * knockback * (1 - (this.base.knockbackResist ?? 0)) * (this.base.slime && this.size > 1 ? 0.5 : this.base.ghast ? 0.4 : 1);
      v.x = (dir.x / len) * kb;
      v.z = (dir.z / len) * kb;
      if (this.body.onGround || this.body.inWater) v.y = this.base.swims ? 2 : 6.4;
    }
    this.body.onGround = false;
    const p = this.position;
    events.emit('mob:hurt', { mob: this, x: p.x, y: p.y, z: p.z, type: this.type });

    const s = this.base;
    const byPlayer = attacker && attacker === this.ctx?.player;
    if (byPlayer) this.hitByPlayer = true; // expérience à sa mort (src/gameplay/survival.js)
    const canFight = attacker && !attacker.dead && (byPlayer ? attacker.mode === 'survie' : attacker.alive !== false);
    const fights = (s.hostile || s.neutral) && !this.baby && !(this.tamed && byPlayer);
    if (fights) {
      if (canFight) {
        this.target = attacker;
        this.angryTicks = ANGRY_TICKS;
      }
    } else {
      this.panicTime = 5;
      this.threat = attacker ? { x: attacker.position.x, z: attacker.position.z }
        : dir ? { x: this.position.x - dir.x, z: this.position.z - dir.z } : null;
    }
    if (this.hp <= 0) this.die();
    else if (s.teleports) this.ctx?.teleportAway?.(this); // rôdeur d'ombre : il disparaît et reparaît plus loin
    return true;
  }

  die() {
    if (this.dead) return;
    this.hp = 0;
    this.dead = true;
    this.deathTime = 0;
    this.goals.stopAll();
    this.move.speed = 0;
    this.flying = false;
    this.hanging = false;
    this.fallSide = Math.random() < 0.5 ? 1 : -1;
    const p = this.position;
    events.emit('mob:death', { mob: this, x: p.x, y: p.y, z: p.z, type: this.type });
  }

  // --- Rendu ------------------------------------------------------------------------

  /** Clé de l'apparence : robe, tonte, collier du loup apprivoisé, regard du loup en colère. */
  modelKey() {
    if (this.type === 'mouton') return `${this.variant}${this.sheared ? '+tondu' : ''}`;
    if (this.type === 'loup') return this.tamed ? 'apprivoise' : this.angryTicks > 0 ? 'colere' : '';
    if (this.base.puffs) return this.puffed ? 'gonfle' : '';
    if (this.type === 'nuageon') return this.saddled ? 'harnais' : '';
    if (this.base.copperGolem) return `${OX_STAGES[this.ox] ?? 'neuf'}${this.statue ? '+statue' : ''}`;
    if (this.base.sulfur) return this.absorbed ?? '';
    return this.variant ?? '';
  }

  attach(parent) {
    this.parent = parent;
    const key = this.modelKey();
    this.model = buildModel(this.base.model ?? this.type, key);
    this.model.key = key;
    this.model.group.rotation.order = 'YXZ';
    parent.add(this.model.group);
  }

  detach() {
    disposeGear(this);
    if (this.model) { disposeArmor(this.model); disposeModel(this.model); }
    this.model = null;
    this.flames = null;
  }

  render(dt, alpha, time) {
    let model = this.model;
    if (!model) return;
    if (model.key !== this.modelKey()) {
      // L'apparence a changé (tonte, laine repoussée, apprivoisement) : on reconstruit le modèle.
      this.detach();
      this.attach(this.parent);
      model = this.model;
    }
    const g = model.group, b = this.body, s = this.base;
    // Invisibilité (potion) : seul le scintillement carré de l'effet trahit la créature.
    g.visible = !this.frozen && this.status?.type !== 'invisibilite';
    if (this.frozen) return;
    g.position.lerpVectors(b.previous, b.position, alpha);
    g.rotation.set(0, this.yaw, 0);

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
    this.shownSit += ((this.sitting ? 1 : 0) - this.shownSit) * Math.min(1, dt * 8);
    this.shownClimb += ((this.climbing ? 1 : 0) - this.shownClimb) * Math.min(1, dt * 8);

    const airborne = !b.onGround && !b.inWater;
    animateModel(model, {
      walk: this.walkPhase, amount: this.walkAmount, headYaw: this.headYaw, headPitch: this.headPitch,
      time: time + this.id * 1.7, airborne, attack: 1 - this.attackAnim,
      aiming: this.aim, graze: this.graze, sit: this.shownSit, flying: this.flying && !this.hanging,
      hanging: this.hanging, inWater: b.inWater, vy: b.velocity.y, speed,
      fuse: s.explodes ? this.fuse / (s.fuse * 20) : 0, baby: this.baby,
      cast: this.castTicks > 0 || this.whistleTicks > 0 ? 1 : 0, roar: this.roarTicks > 0 ? Math.min(1, this.roarTicks / 6) : 0,
      charge: this.chargeTicks / (s.laser ? 60 : s.sonic ? SONIC_CHARGE : 20), barter: this.barterTicks > 0 ? 1 : 0, cold: this.cold,
      counsel: this.counselTicks > 0 ? 1 : 0,
      open: this.open, sniff: this.sniffTicks > 0 ? 1 : 0, frozen: this.frozen ? 1 : 0, anger: this.anger / 100,
      holding: this.heldBlock != null ? 1 : 0,
      statue: this.statue ? 1 : 0, act: this.actTicks > 0 ? this.actTicks / 14 : 0, carrying: this.carry ? 1 : 0,
      happy: Math.min(1, this.happy / 20), riding: this.rider ? 1 : 0,
      spawn: s.wither && this.spawnTicks > 0 ? 1 - this.spawnTicks / FLETRI_SPAWN : 1, enraged: this.enraged ? 1 : 0,
      recoil: this.headRecoil, dash: this.dashTicks > 0 && s.wither ? 1 : 0,
      sleep: this.asleep ? 1 : 0, lure: this.luring ? 1 : 0,
    });

    // Échelle : petit, slime selon sa taille (qui s'écrase à l'atterrissage et s'étire au saut), rampeur qui gonfle.
    let sx = this.scale, sy = sx;
    if (s.slime || s.sulfur) {
      this.squash += (0 - this.squash) * Math.min(1, dt * 6);
      const stretch = airborne ? Math.max(-0.2, Math.min(0.3, b.velocity.y * 0.03)) : 0;
      const k = 1 + stretch - this.squash * 0.3 + Math.sin(time * 3 + this.id) * 0.03;
      sy *= k; sx *= 1 / Math.sqrt(Math.max(0.4, k));
    }
    if (s.explodes && this.fuse > 0) {
      const f = this.fuse / (s.fuse * 20);
      const k = 1 + f * f * 0.35 + Math.sin(f * f * 40) * 0.04 * f;
      sx *= k; sy *= 1 + (k - 1) * 0.6;
    }
    if (s.wither && this.spawnTicks > 0) {
      // Flétrisseur qui se charge : il grossit par à-coups en tremblant.
      const k = 1 - this.spawnTicks / FLETRI_SPAWN;
      sx *= 0.55 + 0.45 * k; sy *= 0.55 + 0.45 * k;
      g.position.x += Math.sin(time * 61) * 0.04 * k;
      g.position.z += Math.cos(time * 53) * 0.04 * k;
    }
    if (this.pop > 0) {
      // Rebond élastique : la créature (grenouille qui sort du têtard, poisson-globe qui gonfle) jaillit, dépasse, se stabilise.
      this.pop = Math.max(0, this.pop - dt * 1.8);
      const t = 1 - this.pop;
      const k = 1 + Math.sin(t * Math.PI * 3.5) * 0.32 * this.pop;
      sx *= k; sy *= 2 - k;
    }
    if (this.vanishTicks > 0) {
      // Marchand qui s'évapore : il s'étire en une colonne de plus en plus fine.
      const k = this.vanishTicks / 24;
      sx *= k * k; sy *= 1 + (1 - k) * 0.7;
    }
    if (this.emerge > 0) {
      // Mort-vivant qui sort de terre : il monte par à-coups, en se secouant, puis se redresse d'un coup.
      const k = this.emerge, steps = Math.floor((1 - k) * 6) / 6;
      const rise = 1 - (steps * 0.6 + (1 - k) * 0.4);
      g.position.y -= this.spec.height * 1.05 * rise;
      g.rotation.z += Math.sin(time * 31 + this.id) * 0.09 * k;
      g.rotation.x += Math.sin(time * 23 + this.id) * 0.06 * k - 0.25 * k;
    }
    if (this.shudder > 0 && !this.dead) {
      // Tremblement de plus en plus violent (guérison du villageois zombie, zombification).
      const a = this.shudder;
      g.position.x += Math.sin(time * 57 + this.id) * 0.06 * a;
      g.position.z += Math.cos(time * 49 + this.id * 3) * 0.06 * a;
      g.rotation.z += Math.sin(time * 41) * 0.08 * a;
      sy *= 1 + Math.sin(time * 18) * 0.04 * a;
    }
    g.scale.set(sx, sy, sx);

    if (this.shownClimb > 0.01) g.rotation.x = -this.shownClimb * 1.35;      // l'araignée se plaque au mur
    if (this.hanging) { g.rotation.z = Math.PI; g.position.y += this.spec.height; } // la tête en bas
    if (s.swims && !b.inWater && !this.dead) { g.rotation.z = Math.PI / 2; g.position.y += this.spec.width * 0.3; }

    // Mort : la créature bascule sur le côté.
    if (this.dead) {
      const t = Math.min(1, this.deathTime / 0.45);
      const a = (1 - (1 - t) * (1 - t)) * (Math.PI / 2);
      g.rotation.z = a * this.fallSide;
      g.position.y += Math.sin(a) * this.spec.width * 0.45;
      if (this.deathTime > 0.7) g.scale.multiplyScalar(Math.max(0.05, 1 - (this.deathTime - 0.7) / 0.2));
    }

    // Teinte : lumière ambiante, éclair rouge quand touchée, lueur du feu, rampeur chauffé à blanc.
    this.shownLight += (this.light - this.shownLight) * Math.min(1, dt * 4);
    const c = model.material.color;
    c.setScalar(0.22 + 0.9 * this.shownLight);
    if (this.flash > 0 || this.dead) c.multiply(HURT_TINT).multiplyScalar(1.25);
    else if (this.fireTime > 0) c.lerp(FIRE_TINT, 0.5 + Math.sin(time * 20 + this.id) * 0.15);
    else if (this.cureTicks > 0) c.lerp(CURE_TINT, 0.4 + Math.sin(time * (6 + this.shudder * 10)) * 0.25);
    else if (this.zombTicks > 0) c.lerp(ROT_TINT, Math.min(0.6, this.zombTicks / 500) * (0.7 + Math.sin(time * 9) * 0.3));
    if (s.wither && (this.spawnTicks > 0 || this.enraged)) {
      // Flétrisseur : les os bleuissent pendant la charge, et sous l'armure.
      c.lerp(WITHER_TINT, this.spawnTicks > 0 ? 0.25 + 0.45 * (1 - this.spawnTicks / FLETRI_SPAWN) : 0.3 + Math.sin(time * 4) * 0.1);
    }
    let glow = this.ctx?.inNether ? NETHER_GLOW : 1;
    if (s.explodes) {
      const f = this.fuse / (s.fuse * 20);
      const pulse = f > 0 ? f * (0.5 + 0.5 * Math.sin(f * f * 40)) : 0;
      glow *= 1 + pulse * 5;
    }
    if (s.hovers || s.ghast) {
      // Le flambeur s'embrase et le spectre rougeoie avant de tirer.
      const k = Math.min(1, this.chargeTicks / 20);
      glow *= 1 + k * (s.hovers ? 1.5 : 0.8) + (s.hovers ? Math.sin(time * 9 + this.id) * 0.15 : 0);
    }
    if (s.blind) {
      // Guetteur : les âmes de sa poitrine battent comme un cœur, plus vite quand il est en colère.
      const bpm = 0.9 + this.anger / 40 + (this.target ? 1.2 : 0), ph = (time * bpm) % 1;
      glow *= 0.6 + (ph < 0.12 ? 1.6 : ph > 0.22 && ph < 0.32 ? 1.0 : 0) + Math.min(1, this.chargeTicks / SONIC_CHARGE) * 2;
    }
    if (s.stump) glow *= this.frozen ? 0.25 : 1.5;
    if (s.wither) {
      // Flétrisseur : lueur bleue qui enfle pendant sa charge ; enragé, son armure miroite.
      if (this.spawnTicks > 0) glow *= 1 + (1 - this.spawnTicks / FLETRI_SPAWN) * 3 * (0.75 + 0.25 * Math.sin(time * 18));
      else if (this.enraged) glow *= 1.4 + Math.sin(time * 5) * 0.3;
    } // les yeux de résine s'éteignent quand on la regarde
    if (s.vex) glow *= 1 + Math.min(1, this.chargeTicks / 20) * 1.6; // le tourmentin rougeoie quand il fonce
    if (s.laser && this.chargeTicks > 0) glow *= 1 + Math.min(1, this.chargeTicks / 60) * 1.2; // l'œil s'allume avant le rayon
    if (this.cureTicks > 0) glow *= 1.6 + Math.sin(time * (6 + this.shudder * 10)) * 0.6; // lueur dorée qui bat
    if (s.glows) {
      // Calmar luisant : lueur qui respire lentement ; touché, il s'éteint puis se rallume peu à peu.
      const dim = Math.min(1, this.dimTicks / 40);
      glow *= (1 + Math.sin(time * 1.6 + this.id) * 0.25) * (1 - dim * 0.85);
    }
    model.material.emissiveIntensity = model.emissiveBase * glow;
    if (model.shell) model.shell.emissiveIntensity = model.emissiveBase * glow;
    if (this.cold && !this.dead && this.flash <= 0) c.multiply(COLD_TINT);
    if (model.shell) model.shell.color.copy(c);
    this.renderFlames(time);
    syncGear(this, dt);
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

  /** État sauvegardé (compact : les champs par défaut sont omis). */
  serialize() {
    const p = this.position;
    const r2 = (n) => Math.round(n * 100) / 100;
    const out = { t: this.type, x: r2(p.x), y: r2(p.y), z: r2(p.z), yaw: r2(this.yaw), hp: this.hp };
    if (this.variant) out.v = this.variant;
    if (this.baby) out.b = this.growTicks;
    if (this.sheared) out.sh = 1;
    if (this.tamed) out.tm = 1;
    if (this.sitting) out.si = 1;
    if (this.base.slime) out.s = this.size;
    if (this.breedCooldown > 0) out.cd = this.breedCooldown;
    if (this.anchor) out.a = [Math.round(this.anchor.x), Math.round(this.anchor.z), this.anchor.radius];
    if (this.name) out.nm = this.name;
    if (this.saddled) out.se = 1;
    if (this.persistent) out.pe = 1;
    if (this.barding) out.ba = this.barding;
    if (this.wolfArmor) out.wa = this.wolfArmor.damage;
    if (this.trusting) out.tr = 1;
    if (this.base.metamorph) out.mt = this.metaTicks;
    if (this.cureTicks > 0) out.cu = this.cureTicks;
    if (this.trade) out.td = { s: this.trade.seed, x: this.trade.xp, u: this.trade.uses };
    if (this.traderLife !== undefined) out.tl = this.traderLife;
    if (this.leash?.player) out.lp = 1;
    if (this.base.cloud && (this.growth || this.friend)) out.cl = [this.growth, this.friend ? 1 : 0];
    if (this.base.copperGolem) out.cg = [this.ox, this.waxed ? 1 : 0, this.statue ? 1 : 0];
    if (this.base.sulfur && this.absorbed) out.ab = this.absorbed;
    if (this.base.wither && this.spawnTicks > 0) out.sp = this.spawnTicks;
    else if (this.leash && !this.leash.mob) out.lf = [this.leash.x, this.leash.y, this.leash.z];
    return out;
  }
}

const FLAME_GEO = new THREE.BoxGeometry(0.16, 0.22, 0.16);
const FLAME_MAT_A = new THREE.MeshBasicMaterial({ color: 0xffa020, fog: false });
const FLAME_MAT_B = new THREE.MeshBasicMaterial({ color: 0xffe060, fog: false });
