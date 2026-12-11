// Vues du joueur : première personne (main et objet tenu à l'écran), troisième personne de dos et de face
// (modèle du joueur animé, objet tenu dans sa main droite), effets de caméra (champ de vision du sprint,
// secousse quand on est touché).
import * as THREE from 'three';
import { buildModel, animateModel } from '../entity/models.js';
import { BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { buildHeldItem, tintHeldItem, disposeHeldItem } from './heldItem.js';
import { addGlint, isEnchanted } from '../render/enchantGlint.js';
import { applyArmor, tintArmor, setWings } from './armorModel.js';
import { events } from '../events.js';
import { BOW_FULL, CROSSBOW_LOAD } from '../gameplay/tir.js';
import {
  SWING_KIND, SWING_TIMES, COMBO_WINDOW, swingHand, swingCamera, swingBody, impactTime, Spring,
  drawCurve, stringVibration, holdTremble, releaseFollow,
} from './weaponAnim.js';
import { buildBow, DRAW_LENGTH } from './bowModel.js';

export const VIEWS = ['premiere', 'dos', 'face'];
export const VIEW_NAMES = { premiere: 'Première personne', dos: 'Troisième personne (dos)', face: 'Troisième personne (face)' };
const STORAGE_KEY = 'blokara.view';
const THIRD_DISTANCE = 4;      // blocs entre les yeux et la caméra
const SWING_TIME = SWING_TIMES.default;
const HIT_STOP = 0.065;        // s : arrêt sur image quand l'arme touche une créature
const BLEND_TIME = 0.09;       // s : fondu entre deux gestes qui s'enchaînent
// Arc à la 3e personne (repère du bras gauche : −Y le long du bras, +Z devant) : au repos, pendu vers le
// bas, la corde contre le corps ; en visant (bras tendu), dressé, la corde vers l'archer.
const BOW3_REST_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
  new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0), new THREE.Vector3(-1, 0, 0)));
const BOW3_AIM_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
  new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)));
const RELEASE_HOLD = 0.4;      // s : l'archer garde la pose après la décoche
// Objets tenus sans poing visible (posture propre) ; point de prise le long de la diagonale de l'icône.
const NOT_WIELDED = new Set(['arc', 'arbalete', 'bouclier']);
const GRIP_AT = { lance: 0.22, canne: 0.36, trident: 0.15 };
// 3e personne : inclinaison de l'outil vers l'avant depuis l'axe du bras (bras ballant : presque vertical).
const HOLD_TILT = 0.5;
// Orientation du poing au repos (la lance pointe vers la cible, les autres lames vers le haut).
const GRIP_ROT = { lance: [-1.3, -0.3, 0.55], default: [-0.22, -0.5, 0.12] };
// Trident levé à la 1re personne : position (x, y, z) et rotation (rx, ry, rz) de la main.
const SPEAR_POSE = [0.4, -0.1, -0.75, 0.3, -0.3, 0];
const BOW_ZOOM = 0.86;         // champ de vision à pleine tension de l'arc
const smooth = (t) => t * t * (3 - 2 * t);
/** Geste « prendre un objet » : la main plonge vite (0 → 1), puis ressort plus lentement. `t` va de 1 à 0. */
export const rummageGrab = (t) => (t <= 0 ? 0 : t > 0.75 ? (1 - t) / 0.25 : Math.sin((t / 0.75) * Math.PI * 0.5));
/** Blocs que l'on fouille en les ouvrant (coffres, malle, tonneau). */
export function isRummaged(num) {
  const d = BLOCK_DEFS[num];
  return !!d && (d.model === 'chest' || d.key === 'tonneau');
}
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler();
const EQUIP_TIME = 0.22;       // s : l'objet descend puis remonte quand on change d'objet
const SPRINT_FOV = 1.13;       // champ de vision élargi en sprint
const FLY_FOV = 1.05;

const ease = (a, b, k) => a + (b - a) * k;
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

/** Pose d'un objet tenu dans la main du modèle (repère du bras : −Y le long du bras, +Z devant). */
export function placeInHand(held) {
  const g = held.group;
  if (held.kind === 'block') {
    g.scale.setScalar(0.3);
    g.position.set(0, -0.05, 0.14);
    g.rotation.set(0, Math.PI / 4, 0);
  } else if (held.tool && !NOT_WIELDED.has(held.toolType)) {
    // Outils et armes : le manche serré dans le poing, la tête (ou la lame) dressée vers le haut et un
    // peu vers l'avant, à plat de profil. L'icône a son manche en bas à gauche : tournée d'un huitième
    // de tour, la lame suit +Y ; on la décale pour que le point de prise tombe au centre du poing.
    const sc = 0.7;
    g.scale.setScalar(sc);
    _q.setFromRotationMatrix(_m.makeBasis(
      _a.set(0, Math.sin(HOLD_TILT), -Math.cos(HOLD_TILT)), // +X de l'icône tournée
      _b.set(0, Math.cos(HOLD_TILT), Math.sin(HOLD_TILT)),  // sens de la lame
      _c.set(1, 0, 0),                                       // face de l'icône : de profil
    ));
    g.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(_c.set(0, 0, 1), Math.PI / 4));
    g.position.set(0, 0, 0).addScaledVector(_b, (GRIP_AT[held.toolType] ?? 0.42) * sc);
  } else {
    g.scale.setScalar(0.7);
    g.position.set(0, 0.02, 0.24);
    g.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
  }
}

export class PlayerView {
  constructor({ renderer, scene, camera, player, world, cycle }) {
    Object.assign(this, { renderer, scene, camera, player, world, cycle });
    let saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* stockage indisponible */ }
    this.view = VIEWS.includes(saved) ? saved : 'premiere';
    this.baseFov = camera.fov;
    this.fovScale = 1;
    this.light = 1;           // luminosité (0..1) autour du joueur, lissée
    this.walkDist = 0;        // distance parcourue au sol (balancement des bras et jambes)
    this.walkAmount = 0;
    this.swing = 1;           // 0 → 1 pendant un coup, 1 au repos
    this.swingKind = 'default';
    this.kick = 0;            // recul après un tir (arc, arbalète)
    // Postures lissées (0..1) : arc bandé, arbalète en chargement, arbalète chargée, bouclier levé,
    // longue-vue, boire.
    this.pose = { aim: 0, load: 0, loaded: 0, block: 0, zoom: 0, drink: 0, spear: 0 };
    this.draw = 0;            // tension de l'arc (0..1)
    this.equip = 0;           // 1 = objet baissé (changement d'objet en cours)
    this.heldKey = undefined;
    this.bodyYaw = player.yaw;
    this.hurtShake = 0;
    this.blastShake = 0; // secousse d'une explosion proche (0..1)
    this.thirdDist = THIRD_DISTANCE;
    this.lastYaw = player.yaw;
    this.lastPitch = player.pitch;

    // Modèle du joueur (3e personne).
    this.model = buildModel('joueur');
    this.model.group.visible = false;
    scene.add(this.model.group);
    this.handSocket = new THREE.Group(); // au bout du bras droit
    this.handSocket.position.set(0, -0.66, 0.02);
    this.model.parts.armR.add(this.handSocket);
    this.held3 = null;

    // Main à la 1re personne : petite scène dessinée par-dessus le monde, avec sa propre caméra,
    // pour que la main ne rentre jamais dans les murs.
    this.handScene = new THREE.Scene();
    this.handCamera = new THREE.PerspectiveCamera(70, camera.aspect, 0.01, 10);
    // Lumières recopiées chaque image de celles du monde (soleil ou lune, ciel), tournées dans le repère
    // de la caméra : un bloc en main est éclairé comme le même bloc posé devant soi.
    this.handAmbient = new THREE.HemisphereLight(0xffffff, 0x8a8478, 1.6);
    this.handSun = new THREE.DirectionalLight(0xffffff, 1.4);
    this.handSun.position.set(-0.4, 1, 0.6);
    this.handScene.add(this.handAmbient, this.handSun, this.handSun.target);
    this.overlayPass = null; // passe de rendu de la main (PostFX), fournie par main.js
    this.rig = new THREE.Group();          // suit les animations (balancement, coup…)
    this.handScene.add(this.rig);
    const armModel = buildModel('joueur');
    this.armMaterial = armModel.material;
    this.arm = armModel.parts.armR;        // le bras droit du même modèle (manche et main)
    this.arm.removeFromParent();
    this.arm.rotation.set(0, 0, 0);
    this.arm.position.set(0, 0, 0);
    this.armHolder = new THREE.Group();
    this.armHolder.add(this.arm);
    this.rig.add(this.armHolder);
    this.held1 = null;
    // Objet tenu au poing : `grip` est la main (origine = centre du poing, +Y = sens de la lame).
    this.grip = new THREE.Group();
    this.rig.add(this.grip);
    // Bras qui tiennent les armes à la 1re personne : posés chaque image de l'épaule (hors écran) au
    // poing, pour que le bras suive l'arme sans jamais pivoter autour de la main.
    const armsModel = buildModel('joueur');
    this.weaponArmMaterial = armsModel.material;
    this.armR1 = this.makeArmHolder(armsModel.parts.armR);
    this.armL1 = this.makeArmHolder(armsModel.parts.armL);
    // Arc 3D (1re et 3e personne), créé à la demande.
    this.bow1 = null;
    this.bow3 = null;
    this.handSocketL = new THREE.Group(); // au bout du bras gauche (l'arc s'y tient)
    this.handSocketL.position.set(0, -0.66, 0.02);
    this.model.parts.armL.add(this.handSocketL);

    // Geste en cours : côté (coup droit / revers), impact, fondu depuis la pose précédente.
    this.clock = 0;
    this.swingSide = 1;
    this.swingEnd = -10;
    this.swingHit = false;
    this.impactDone = true;
    this.hitStop = 0;
    this.blend = 0;
    this.handNow = [0, 0, 0, 0, 0, 0];
    this.handFrom = [0, 0, 0, 0, 0, 0];
    this.bodyNow = { armX: 0, armY: 0, armZ: 0, torsoY: 0, torsoX: 0 };
    this.bodyFrom = { ...this.bodyNow };
    this.camKick = [0, 0, 0];
    // Inertie de l'arme (ressorts) : retard quand on tourne la tête, rebond à l'atterrissage, impact.
    this.springs = {
      x: new Spring(90, 13), y: new Spring(90, 13), roll: new Spring(70, 11),
      fall: new Spring(110, 10), impact: new Spring(260, 18), shake: new Spring(300, 14),
    };
    this.yawVel = 0;
    this.pitchVel = 0;
    this.sprintAmt = 0;
    // Arc : temps depuis la décoche, puissance du tir, temps passé à pleine tension.
    this.releaseT = 10;
    this.releasePower = 0;
    this.heldFull = 0;
    this.drawShown = 0;

    // Fouille d'un coffre (render/chestAnimations.js) : le joueur se penche et plonge les mains dedans
    // tant que l'écran du coffre est ouvert ; chaque objet pris ou rangé est un geste de la main.
    this.rummage = 0;          // 0..1, lissé
    this.rummageOn = false;
    this.chestAt = null;       // centre du coffre fouillé
    this.grab = 0;             // 1 → 0 : la main plonge puis ressort
    this.grabSide = 1;
    events.on('container:open', (e) => {
      if (!isRummaged(e.num)) return;
      this.rummageOn = true;
      const hs = e.halves ?? [e];
      const mx = hs.reduce((a, h) => a + h.x, 0) / hs.length, mz = hs.reduce((a, h) => a + h.z, 0) / hs.length;
      this.chestAt = { x: mx + 0.5, y: e.y + 0.6, z: mz + 0.5 };
    });
    events.on('container:close', () => { this.rummageOn = false; });
    events.on('chest:rummage', () => { this.grab = 1; this.grabSide = -this.grabSide; });
    events.on('player:swing', (e) => this.startSwing(false, !!e?.hit));
    events.on('player:shoot', (e) => {
      this.kick = 1;
      if (e?.weapon === 'arc') { this.releaseT = 0; this.releasePower = e.power ?? 1; }
    });
    events.on('fishing:cast', () => this.startSwing(true));
    events.on('fishing:reel', () => this.startSwing(true));
    events.on('block:place', (e) => { if (e.by === 'player') this.startSwing(); });
    events.on('player:hurt', (e) => { if ((e.amount ?? 1) > 0) this.hurtShake = 1; });
    // Explosion : la caméra tremble d'autant plus qu'on est près (jusqu'à 6 × la puissance).
    events.on('explosion', (e) => {
      const eye = this.player?.eye ?? this.player?.position;
      if (!eye) return;
      const reach = 6 * (e.power ?? 4);
      const d = Math.hypot(e.x - eye.x, e.y - eye.y, e.z - eye.z);
      if (d < reach) this.blastShake = Math.min(1.4, this.blastShake + (1 - d / reach) * 1.1);
    });
    // Arbre abattu qui s'écrase : le sol tremble un peu (render/treeFall.js).
    events.on('tree:crash', (e) => {
      const eye = this.player?.eye ?? this.player?.position;
      if (!eye) return;
      const reach = 10 + 8 * (e.size ?? 1);
      const d = Math.hypot(e.x - eye.x, e.y - eye.y, e.z - eye.z);
      if (d < reach) this.blastShake = Math.min(0.9, this.blastShake + (1 - d / reach) * 0.55 * Math.min(1.5, e.size ?? 1));
    });
    events.on('player:land', (e) => this.springs.fall.kick(-Math.min(3, 0.6 + (e.fall ?? 0) * 0.35)));
    // Masse : le coup écrasant fait trembler la vue et tasse les genoux ; trident : le lancer pousse la
    // main, l'impulsion secoue la vue au départ.
    events.on('masse:smash', (e) => {
      const k = Math.min(1, (e.fall ?? 0) / 10);
      this.blastShake = Math.min(1.4, this.blastShake + 0.35 + 0.6 * k);
      this.springs.fall.kick(-1.4 - 2 * k);
      this.springs.impact.kick(2.6);
    });
    // Marteau : le carré de 3 × 3 cède d'un bloc, la vue encaisse le choc (render/hammerSmash.js).
    events.on('hammer:smash', (e) => {
      const n = 1 + (e.blocks?.length ?? 0);
      this.blastShake = Math.min(1.4, this.blastShake + 0.12 + 0.03 * n);
      this.springs.impact.kick(1.6 + 0.12 * n);
      this.springs.fall.kick(-0.5);
    });
    events.on('trident:throw', () => { this.kick = 1; this.springs.impact.kick(-1.8); });
    events.on('trident:riptide', () => { this.springs.shake.kick(2.2); this.blastShake = Math.min(1.4, this.blastShake + 0.4); });
    events.on('player:jump', () => this.springs.fall.kick(0.9));
    // Rampe de fer : la prise secoue un peu, l'arrivée en bas écrase la vue (genoux qui encaissent).
    this.poleAmt = 0;          // 0..1, lissé : on enlace une rampe
    this.poleSpeed = 0;        // vitesse de glissade lissée (blocs/s)
    events.on('pole:grab', () => { this.springs.shake.kick(1.6); this.springs.fall.kick(-0.6); });
    events.on('pole:land', (e) => {
      const k = Math.min(1, (e.speed ?? 0) / 14);
      this.springs.fall.kick(-1.2 - 2.6 * k);
      this.blastShake = Math.min(1.4, this.blastShake + 0.5 * k);
      this.landDip = 0.12 + 0.28 * k;
    });
  }

  /** Bras d'un modèle du joueur, prêt à être posé de l'épaule au poing (voir placeArm). */
  makeArmHolder(arm) {
    arm.removeFromParent();
    arm.rotation.set(0, 0, 0);
    arm.position.set(0, 0.6, 0); // le centre de la main (−0,6 sous l'épaule) tombe sur l'origine
    const holder = new THREE.Group();
    holder.add(arm);
    holder.visible = false;
    this.handScene.add(holder);
    return holder;
  }

  /**
   * Pose un bras : la main en `hand`, le bras remontant vers `shoulder` ; `twist` (direction) oriente le
   * dos de la main. Repère de la scène de la main (celui de la caméra).
   */
  placeArm(holder, hand, shoulder, twist) {
    const yAxis = _a.subVectors(shoulder, hand).normalize();
    const zAxis = _b.copy(twist).addScaledVector(yAxis, -twist.dot(yAxis));
    if (zAxis.lengthSq() < 1e-6) zAxis.set(0, 0, 1).addScaledVector(yAxis, -yAxis.z);
    zAxis.normalize();
    const xAxis = _c.crossVectors(yAxis, zAxis);
    _m.makeBasis(xAxis, yAxis, zAxis);
    holder.quaternion.setFromRotationMatrix(_m);
    holder.position.copy(hand);
    holder.visible = true;
  }

  get firstPerson() {
    return this.view === 'premiere' || this.player.dead;
  }

  setBaseFov(fov) {
    this.baseFov = fov;
  }

  /** Passe à la vue suivante (touche F5). Retourne le nom de la nouvelle vue. */
  cyclePerspective() {
    this.view = VIEWS[(VIEWS.indexOf(this.view) + 1) % VIEWS.length];
    try { localStorage.setItem(STORAGE_KEY, this.view); } catch { /* stockage indisponible */ }
    this.thirdDist = 0.5; // la caméra recule en douceur
    return VIEW_NAMES[this.view];
  }

  startSwing(force = false, hit = false) {
    if (hit) this.swingHit = true;
    // Un nouveau coup ne repart qu'à mi-course du précédent (minage en continu : mouvement régulier).
    if (this.swing < 0.5 && !force) return;
    const item = this.player.heldItem;
    const kind = !item ? 'punch' : SWING_KIND[item.tool?.type] ?? 'default';
    // Coups d'épée enchaînés : coup droit, revers, coup droit…
    const chained = kind === 'slash' && this.swingKind === 'slash' && (this.swing < 1 || this.clock - this.swingEnd < COMBO_WINDOW);
    this.swingSide = chained ? -this.swingSide : 1;
    // Le nouveau geste part de la pose actuelle (fondu), pas d'un saut au repos.
    this.handFrom = this.handNow.slice();
    this.bodyFrom = { ...this.bodyNow };
    this.blend = this.swing < 1 ? 1 : 0;
    this.swingKind = kind;
    this.swing = 0;
    this.swingHit = hit;
    this.impactDone = false;
  }

  resize(w, h) {
    this.handCamera.aspect = w / h;
    this.handCamera.updateProjectionMatrix();
  }

  /** Appelée après player.update() : place la caméra et anime le modèle et la main. */
  update(dt, time) {
    const p = this.player;
    dt = Math.min(dt, 0.1);

    // Lumière autour du joueur (ciel × jour, ou lumière des blocs).
    const ex = Math.floor(p.eye.x), ey = Math.floor(p.eye.y), ez = Math.floor(p.eye.z);
    const sky = this.world.getSkyLight?.(ex, ey, ez) ?? 15, block = this.world.getBlockLight?.(ex, ey, ez) ?? 0;
    const daylight = this.cycle?.daylight ?? 1;
    const target = Math.max((sky / 15) * (0.25 + 0.75 * daylight), block / 15);
    this.light = ease(this.light, target, Math.min(1, dt * 4));
    // Niveaux bruts (0..1) pour les blocs dessinés avec le shader du terrain, lissés eux aussi.
    this.skyLevel = ease(this.skyLevel ?? sky / 15, sky / 15, Math.min(1, dt * 4));
    this.blockLevel = ease(this.blockLevel ?? block / 15, block / 15, Math.min(1, dt * 4));

    // Marche.
    const v = p.velocity;
    const horiz = Math.hypot(v.x, v.z);
    const walking = (p.onGround || p.inLiquid) && !p.flying ? horiz : 0;
    this.walkDist += walking * dt;
    this.walkAmount = ease(this.walkAmount, Math.min(1, walking / 4.3), Math.min(1, dt * 8));

    // Coup : en continu tant qu'on mine.
    this.clock += dt;
    if (p.mouse?.left && p.mining?.key && !p.creative) this.startSwing();
    if (this.hitStop > 0) this.hitStop -= dt; // l'arme marque l'impact
    else if (this.swing < 1) {
      this.swing = Math.min(1, this.swing + dt / (SWING_TIMES[this.swingKind] ?? SWING_TIME));
      if (this.swing >= 1) this.swingEnd = this.clock;
    }
    this.blend = Math.max(0, this.blend - dt / BLEND_TIME);
    if (!this.impactDone && this.swing >= impactTime(this.swingKind, this.swingSide)) {
      this.impactDone = true;
      if (this.swingHit) {
        this.hitStop = HIT_STOP;
        this.springs.impact.kick(this.swingKind === 'chop' ? 2.2 : 1.6); // l'arme rebondit sur la cible
        this.springs.shake.kick(1);
      }
    }
    this.sampleSwing();
    this.kick = Math.max(0, this.kick - dt * 5);
    this.releaseT += dt;
    this.updatePose(dt);
    this.rummage = ease(this.rummage, this.rummageOn ? 1 : 0, Math.min(1, dt * (this.rummageOn ? 5 : 7)));
    this.grab = Math.max(0, this.grab - dt * 2.6);

    // Changement d'objet tenu.
    const stack = p.selectedStack;
    const key = stack?.id ?? null;
    const ench = isEnchanted(stack);
    if (key !== this.heldKey) {
      if (this.heldKey !== undefined && this.equip < 0.5) this.equip = Math.max(this.equip, 0.999);
      this.heldKey = key;
      this.heldEnch = ench;
      this.rebuildHeld();
    } else if (ench !== !!this.heldEnch) {
      // Même objet qui vient d'être enchanté (ou désenchanté à la meule) : on refait la lueur.
      this.heldEnch = ench;
      this.rebuildHeld();
    }
    this.equip = Math.max(0, this.equip - dt / EQUIP_TIME);

    this.hurtShake = Math.max(0, this.hurtShake - dt * 2.5);
    this.poleAmt = ease(this.poleAmt, p.pole ? 1 : 0, Math.min(1, dt * (p.pole ? 12 : 6)));
    this.poleSpeed = ease(this.poleSpeed, p.pole?.speed ?? 0, Math.min(1, dt * 6));
    this.landDip = Math.max(0, (this.landDip ?? 0) - dt * 1.4);
    // Élytres : ouverture des ailes et vitesse du vol plané (champ de vision, pose du corps).
    this.glideAmt = ease(this.glideAmt ?? 0, p.gliding || p.riptide > 0 ? 1 : 0, Math.min(1, dt * (p.gliding || p.riptide > 0 ? 7 : 5)));
    this.glideSpeed = Math.hypot(p.velocity.x, p.velocity.y, p.velocity.z);
    this.blastShake = Math.max(0, this.blastShake - dt * 1.4);

    // Champ de vision : plus large en sprint et en vol.
    const zoom = p.mouse?.right && p.heldItem?.zoom ? p.heldItem.zoom : 1; // longue-vue
    const bowZoom = 1 - (1 - BOW_ZOOM) * this.draw * this.draw;        // on vise en bandant l'arc
    const poleRush = 1 + 0.2 * Math.min(1, this.poleSpeed / 14) * this.poleAmt; // la vue s'élargit avec la vitesse
    const glideRush = 1 + 0.28 * Math.min(1, this.glideSpeed / 34) * this.glideAmt;  // plané : la vue s'ouvre avec la vitesse
    const fovTarget = (p.sprinting && horiz > 1 ? SPRINT_FOV : 1) * (p.flying ? FLY_FOV : 1) * zoom * bowZoom * poleRush * glideRush;
    this.fovScale = ease(this.fovScale, fovTarget, Math.min(1, dt * 10));
    const fov = this.baseFov * this.fovScale;
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }

    this.updateCamera(dt);
    this.updateModel(dt, time);
    this.updateHand(dt, time);
    document.body.classList.toggle('view-face', !this.firstPerson && this.view === 'face');
  }

  /** Pose du geste en cours (main, corps, caméra), avec fondu depuis le geste précédent. */
  sampleSwing() {
    const kind = this.swingKind, t = this.swing, side = this.swingSide;
    const h = swingHand(kind, t, side, this.handNow);
    const b = swingBody(kind, t, side);
    const w = this.blend * this.blend * (3 - 2 * this.blend);
    for (let i = 0; i < 6; i++) h[i] = ease(h[i], this.handFrom[i], w);
    for (const n in b) this.bodyNow[n] = ease(b[n], this.bodyFrom[n], w);
    swingCamera(kind, t, side, this.camKick);
    for (let i = 0; i < 3; i++) this.camKick[i] *= 1 - w;
  }

  /** Postures de l'objet tenu : arc, arbalète, bouclier, longue-vue, potion. */
  updatePose(dt) {
    const p = this.player;
    const item = p.heldItem;
    const key = item?.key;
    const drawing = p.drawing > 0 ? p.drawing : 0;
    const raw = key === 'arc' ? Math.min(1, drawing / BOW_FULL) : 0;
    this.bowDrawing = key === 'arc' && drawing > 0;
    // La main ralentit à mesure que l'arc résiste ; à la décoche, la corde part d'un coup.
    this.draw = drawCurve(raw);
    this.heldFull = raw >= 1 ? this.heldFull + dt : 0;
    if (key !== 'arc') this.releaseT = 10;
    const target = {
      aim: this.bowDrawing || (key === 'arc' && this.releaseT < RELEASE_HOLD) ? 1 : 0,
      load: key === 'arbalete' && drawing > 0 ? 1 : 0,
      loaded: key === 'arbalete' && p.selectedStack?.loaded && !(drawing > 0) ? 1 : 0,
      block: p.blocking ? 1 : 0,
      zoom: p.mouse?.right && item?.zoom ? 1 : 0,
      drink: p.eating > 0 && item?.kind === 'potion' ? 1 : 0,
      spear: key === 'trident' && drawing > 0 ? 1 : 0, // trident levé au-dessus de l'épaule, prêt à partir
    };
    this.spearCharge = key === 'trident' ? Math.min(1, drawing / 0.5) : 0;
    const k = Math.min(1, dt * 14);
    for (const n in target) this.pose[n] = ease(this.pose[n], target[n], k);
    this.loadProgress = key === 'arbalete' ? Math.min(1, drawing / CROSSBOW_LOAD) : 0;
  }

  /** Flèche encochée (arc bandé, arbalète chargée), à la 1re personne. */
  ensureArrow() {
    if (this.arrow1) return this.arrow1;
    this.arrow1 = buildHeldItem('fleche');
    this.rig.add(this.arrow1.group);
    this.arrow1.group.visible = false;
    return this.arrow1;
  }

  rebuildHeld() {
    disposeHeldItem(this.held1);
    disposeHeldItem(this.held3);
    this.held1 = this.held3 = null;
    if (!this.heldKey) return;
    if (this.heldKey === 'arc') {
      // Arc en 3D : tenu dans la main gauche (1re et 3e personne), la droite tire la corde.
      this.held1 = buildBow();
      this.held3 = buildBow();
      this.rig.add(this.held1.group);
      this.handSocketL.add(this.held3.group);
      this.held3.group.scale.setScalar(0.78);
      if (this.heldEnch) { addGlint(this.held1); addGlint(this.held3); }
      return;
    }
    this.held1 = buildHeldItem(this.heldKey);
    this.held3 = buildHeldItem(this.heldKey);
    if (this.held1.kind === 'none') { this.held1 = this.held3 = null; return; }
    // Objet enchanté : lueur violette qui balaie l'objet (render/enchantGlint.js).
    if (this.heldEnch) { addGlint(this.held1); addGlint(this.held3); }
    const tool = getItem(this.heldKey)?.tool;
    // Armes et outils : tenus au poing, bras visible ; le reste flotte devant soi comme avant.
    this.held1.wield = !!tool && !NOT_WIELDED.has(tool.type);
    this.held1.gripAt = GRIP_AT[tool?.type] ?? 0.42;
    this.held1.gripRot = GRIP_ROT[tool?.type] ?? GRIP_ROT.default;
    (this.held1.wield ? this.grip : this.rig).add(this.held1.group);
    this.handSocket.add(this.held3.group);
    placeInHand(this.held3);
  }

  /** Caméra : aux yeux (1re personne) ou à quelques blocs derrière / devant, sans traverser les murs. */
  updateCamera(dt) {
    const p = this.player;
    const cam = this.camera;
    if (this.hurtShake > 0) cam.rotateZ(Math.sin(this.hurtShake * Math.PI) * 0.06 * (this.hurtShake > 0.5 ? 1 : 0.6));
    if (this.firstPerson) {
      // Le corps accompagne le coup (tangage, lacet, roulis) ; secousse brève à l'impact, recul de l'arc.
      const k = this.camKick, sh = this.springs.shake.x;
      const rel = releaseFollow(this.releaseT) * this.releasePower;
      cam.rotateX(k[0] + sh * 0.012 * Math.sin(this.clock * 90) + rel * 0.012);
      cam.rotateY(k[1] + sh * 0.008 * Math.sin(this.clock * 70 + 1));
      cam.rotateZ(k[2]);
      // Penché sur le coffre fouillé : le regard plonge un peu, petit hochement à chaque objet pris.
      if (this.rummage > 0.001) {
        cam.rotateX(-0.06 * smooth(this.rummage) - 0.025 * rummageGrab(this.grab));
      }
      this.applyPoleShake(cam);
      this.applyBlastShake(cam);
      return;
    }
    const dir = p.lookDir;
    const back = this.view === 'dos' ? -1 : 1; // de dos : derrière le regard ; de face : devant
    const ray = dir.clone().multiplyScalar(back);
    const want = this.obstacleDistance(p.eye, ray, THIRD_DISTANCE);
    // Rentre tout de suite devant un mur, ressort en douceur.
    this.thirdDist = want < this.thirdDist ? want : ease(this.thirdDist, want, Math.min(1, dt * 6));
    cam.position.copy(p.eye).addScaledVector(ray, this.thirdDist);
    cam.lookAt(p.eye);
    if (this.hurtShake > 0) cam.rotateZ(Math.sin(this.hurtShake * Math.PI) * 0.05);
    this.applyBlastShake(cam);
  }

  /**
   * Glissade : vibration du métal qui grandit avec la vitesse, la tête qui penche un peu contre la barre
   * et un léger roulis ; à l'arrivée, la vue plonge (genoux) puis remonte.
   */
  applyPoleShake(cam) {
    const A = this.poleAmt, dip = this.landDip ?? 0;
    if (A < 0.001 && dip <= 0) return;
    const t = this.clock, v = Math.min(1, this.poleSpeed / 14) * A;
    const buzz = 0.0035 + 0.011 * v * v;
    cam.position.y -= dip * Math.sin(Math.min(1, dip / 0.4) * Math.PI) * 0.9;
    cam.rotateX((Math.sin(t * 61) + Math.sin(t * 103 + 0.4) * 0.5) * buzz * A - 0.05 * A);
    cam.rotateY(Math.sin(t * 73 + 1.2) * buzz * 0.6 * A);
    cam.rotateZ(Math.sin(t * 1.7) * 0.025 * v + 0.03 * A + Math.sin(t * 89) * buzz * 0.8 * A);
  }

  /** Tremblement d'explosion : secousses rapides et irrégulières qui s'amortissent. */
  applyBlastShake(cam) {
    const k = this.blastShake * this.blastShake;
    if (k <= 0.0001) return;
    const t = this.clock;
    cam.rotateX((Math.sin(t * 47) + Math.sin(t * 83 + 1.7) * 0.6) * 0.022 * k);
    cam.rotateY((Math.sin(t * 59 + 0.6) + Math.sin(t * 97 + 2.4) * 0.5) * 0.016 * k);
    cam.rotateZ(Math.sin(t * 38 + 3.1) * 0.03 * k);
  }

  /** Distance libre depuis `from` dans la direction `dir` (blocs pleins opaques), marge comprise. */
  obstacleDistance(from, dir, max) {
    const step = 0.1, margin = 0.3;
    const offsets = [[0, 0], [0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]];
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    const up = new THREE.Vector3().crossVectors(side, dir).normalize();
    for (let t = step; t <= max + margin; t += step) {
      for (const [a, b] of offsets) {
        const x = from.x + dir.x * t + side.x * a + up.x * b;
        const y = from.y + dir.y * t + side.y * a + up.y * b;
        const z = from.z + dir.z * t + side.z * a + up.z * b;
        const id = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
        if (isSolid(id) && BLOCK_DEFS[id]?.layer === 'opaque') return Math.max(0.2, t - margin);
      }
    }
    return max;
  }

  /** Élytres : inclinaison du corps couché dans le sens de la trajectoire (0 debout). */
  glideTilt() {
    const ga = smooth(this.glideAmt ?? 0);
    if (ga <= 0.001) return 0;
    const v = this.player.velocity, path = Math.atan2(v.y, Math.hypot(v.x, v.z));
    return ga * (Math.PI / 2 - path * 0.85);
  }

  /** Modèle du joueur, visible à la 3e personne. */
  updateModel(dt, time) {
    const p = this.player;
    const g = this.model.group;
    g.visible = !this.firstPerson && !p.dead;
    if (!g.visible) { this.bodyYaw = p.yaw; return; }
    // Le corps suit le regard avec retard (et tout de suite quand on marche).
    if (p.vehicle?.saddled) this.bodyYaw = p.vehicle.yaw + Math.PI; // en selle : face à l'encolure
    // Dans une barque, face à l'étrave ; dans un wagonnet, le corps suit le regard (on s'y tourne).
    else if (p.vehicle?.type === 'bateau') this.bodyYaw = (p.vehicle.shown?.yaw ?? p.vehicle.yaw) + Math.PI;
    // En fouillant, le corps se tourne vers le coffre (la tête suit toujours le regard).
    if (this.rummage > 0.01 && this.chestAt) {
      const want = Math.atan2(-(this.chestAt.x - p.position.x), -(this.chestAt.z - p.position.z));
      const d = Math.atan2(Math.sin(want - this.bodyYaw), Math.cos(want - this.bodyYaw));
      this.bodyYaw += d * Math.min(1, dt * 8) * this.rummage;
    }
    // Sur la rampe : le corps fait face à la barre qu'il enlace.
    if (p.pole) {
      const want = Math.atan2(-(p.pole.x - p.position.x), -(p.pole.z - p.position.z));
      this.bodyYaw = want;
    }
    let diff = Math.atan2(Math.sin(p.yaw - this.bodyYaw), Math.cos(p.yaw - this.bodyYaw));
    const limit = 0.9;
    const boat = p.vehicle?.type === 'bateau';
    if (boat) diff = Math.max(-1.3, Math.min(1.3, diff)); // assis dans la barque : seule la tête tourne
    else if (Math.abs(diff) > limit && this.rummage < 0.5) { this.bodyYaw += diff - Math.sign(diff) * limit; diff = Math.sign(diff) * limit; }
    const turn = boat ? 0 : Math.min(1, dt * (this.walkAmount > 0.1 ? 10 : 2));
    this.bodyYaw += diff * turn;
    diff = Math.atan2(Math.sin(p.yaw - this.bodyYaw), Math.cos(p.yaw - this.bodyYaw));
    if (boat) diff = Math.max(-1.3, Math.min(1.3, diff));
    g.position.copy(p.position);
    if (p.sneaking) g.position.y -= 0.12;
    g.position.y -= 0.1 * smooth(this.rummage); // genoux un peu fléchis au-dessus du coffre
    g.rotation.set(0, this.bodyYaw + Math.PI, 0);
    animateModel(this.model, {
      walk: this.walkDist * 2.4, amount: this.walkAmount * (p.sprinting ? 1.3 : 1),
      headYaw: diff, headPitch: p.pitch + this.glideTilt() * 0.85, time,
      attack: this.swing, swingKind: this.swingKind === 'punch' ? 'default' : this.swingKind,
      swingBody: this.swing < 1 || this.blend > 0 ? this.bodyNow : null,
      airborne: !p.onGround, sneak: p.sneaking ? 1 : 0, holding: !!this.held3,
      eat: p.eating > 0 && !this.pose.drink ? 0.8 + Math.sin(time * 20) * 0.1 : 0,
      drink: this.pose.drink * (0.9 + Math.sin(time * 9) * 0.06),
      aim: Math.max(this.pose.aim, this.pose.loaded), bowString: this.bowDrawing ? this.draw : 0,
      bowRelease: releaseFollow(this.releaseT) * this.releasePower,
      load: this.pose.load * (1 + Math.sin(time * 30) * 0.04), block: this.pose.block,
      spear: this.pose.spear,
      ride: p.vehicle?.saddled ? 1 : 0,
      seat: p.vehicle && !p.vehicle.saddled ? 1 : 0,
      row: p.vehicle?.type === 'bateau' ? Math.min(1, Math.max(Math.abs(p.vehicle.oars.pl), Math.abs(p.vehicle.oars.pr)) * 1.5) : 0,
      rowPhase: p.vehicle?.type === 'bateau' ? (p.vehicle.oars.l + p.vehicle.oars.r) / 2 : 0,
      rummage: smooth(this.rummage), grab: rummageGrab(this.grab), grabSide: this.grabSide,
      pole: smooth(this.poleAmt), poleSpeed: this.poleSpeed,
    });
    const k = 0.22 + 0.9 * this.light;
    this.model.material.color.setScalar(k);
    if (p.armor) applyArmor(this.model, p.armor.slots);
    tintArmor(this.model, k);
    // Élytres : les ailes s'écartent, le corps se couche dans le sens de la trajectoire.
    const ga = smooth(this.glideAmt ?? 0);
    setWings(this.model, ga, ga * Math.min(1, (this.glideSpeed ?? 0) / 20), time);
    if (ga > 0.001) {
      const tilt = this.glideTilt();
      g.rotation.order = 'YXZ';
      g.rotation.x = tilt;
      // On pivote autour du milieu du corps, pas des pieds.
      const c = 0.9;
      g.position.y += c - c * Math.cos(tilt);
      g.position.x -= Math.sin(g.rotation.y) * c * Math.sin(tilt);
      g.position.z -= Math.cos(g.rotation.y) * c * Math.sin(tilt);
    } else g.rotation.x = 0;
    if (this.held3?.bow) this.updateBow3(this.held3);
    if (this.held3?.setLight) this.held3.setLight(this.skyLevel, this.blockLevel);
    else if (this.held3) tintHeldItem(this.held3, 0.3 + 0.75 * this.light);
  }

  /**
   * Arc à la 3e personne, dans la main gauche : pendu le long de la jambe au repos, dressé à la verticale
   * en visant ; la corde va jusqu'à la main droite qui la tire.
   */
  updateBow3(bow) {
    const A = smooth(Math.min(1, this.pose.aim));
    bow.group.quaternion.copy(BOW3_REST_Q).slerp(BOW3_AIM_Q, A);
    bow.group.position.set(0, 0.02, 0.02);
    const drawing = this.bowDrawing;
    let nock = null;
    if (drawing && A > 0.5) {
      this.model.group.updateMatrixWorld(true);
      const hand = this.model.parts.armR.localToWorld(_v4.set(0, -0.6, 0));
      nock = bow.group.worldToLocal(hand);
      // La corde ne se déforme que dans le plan de l'arc, et pas au-delà de l'allonge.
      nock.x = Math.max(-0.06, Math.min(0.06, nock.x));
      nock.y = Math.max(-0.1, Math.min(0.1, nock.y));
      nock.z = Math.max(0.1, Math.min(0.1 + DRAW_LENGTH * 1.05, nock.z));
    }
    const vib = stringVibration(this.releaseT, this.releasePower);
    bow.update({ draw: drawing ? this.draw : 0, vib, arrow: drawing && A > 0.6, nock });
  }

  /** Main et objet tenu à la 1re personne. */
  updateHand(dt, time) {
    const p = this.player;
    const S = this.springs;
    // Inertie : l'arme traîne derrière le regard (ressorts), puis revient en oscillant à peine.
    const dyaw = Math.atan2(Math.sin(p.yaw - this.lastYaw), Math.cos(p.yaw - this.lastYaw));
    const inv = 1 / Math.max(dt, 1e-3);
    const kv = Math.min(1, dt * 25);
    this.yawVel = ease(this.yawVel, dyaw * inv, kv);
    this.pitchVel = ease(this.pitchVel, (p.pitch - this.lastPitch) * inv, kv);
    this.lastYaw = p.yaw; this.lastPitch = p.pitch;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    S.x.step(clamp(this.yawVel * 0.022, 0.11), dt);
    S.y.step(clamp(-this.pitchVel * 0.022, 0.11), dt);
    S.roll.step(clamp(-this.yawVel * 0.045, 0.22), dt);
    S.fall.step(0, dt); S.impact.step(0, dt); S.shake.step(0, dt);
    this.sprintAmt = ease(this.sprintAmt, p.sprinting && this.walkAmount > 0.4 && !p.flying ? 1 : 0, Math.min(1, dt * 6));

    const held = this.held1;
    const bow = held?.bow ? held : null;
    const wield = !!held?.wield;
    const bobPhase = this.walkDist * 2.4;
    const P = this.pose;
    const busy = Math.max(P.aim, P.load, P.loaded, P.block, P.drink, P.spear);
    const bob = this.walkAmount * (1 - 0.75 * busy);
    const run = this.sprintAmt * (1 - busy);
    const h = this.handNow;
    const eat = p.eating > 0 && !P.drink ? Math.min(1, p.eating * 4) : 0;
    const drop = smooth(Math.min(1, this.equip));
    // Après un coup, l'arme remonte à mesure que l'attaque se recharge.
    const cooldown = p.lastAttack > -10 ? 1 - (p.attackCharge ?? 1) : 0;
    const shake = (amp, f) => Math.sin(time * f) * amp;
    const breath = Math.sin(time * 1.7) * (1 - this.walkAmount);

    // Pose de repos selon l'objet, puis le geste en cours (courbes d'images clés).
    let x = 0.5, y = -0.4, z = -0.9;
    if (wield) { x = 0.4; y = -0.35; z = -0.8; }
    if (bow) { x = -0.34; y = -0.36; z = -0.95; }
    x += h[0]; y += h[1]; z += h[2];
    let rx = h[3], ry = h[4], rz = h[5];
    // Marche (trajet en huit), course (arme abaissée et penchée), respiration au repos.
    const amp = 1 + 0.7 * this.sprintAmt;
    x += Math.sin(bobPhase) * 0.035 * bob * amp;
    y -= Math.abs(Math.cos(bobPhase)) * 0.04 * bob * amp;
    rz += Math.sin(bobPhase) * 0.035 * bob * amp;
    x += 0.05 * run; y -= 0.07 * run; rx -= 0.25 * run; rz -= 0.3 * run; ry += 0.15 * run;
    y += breath * 0.006; rx += breath * 0.012;
    // Arbalète : en chargement, relevée contre soi et secouée ; chargée, tenue à plat pour viser.
    x = ease(x, 0.3 + shake(0.008, 33), P.load); y = ease(y, -0.5, P.load); z = ease(z, -0.72, P.load);
    rx += (0.55 + shake(0.03, 21)) * P.load;
    x = ease(x, 0.14, P.loaded); y = ease(y, -0.3, P.loaded); z = ease(z, -0.75, P.loaded);
    // Bouclier levé devant soi.
    x = ease(x, 0.34, P.block); y = ease(y, -0.42, P.block); z = ease(z, -0.75, P.block);
    // Boire : la fiole monte à la bouche et s'incline.
    x = ease(x, 0.16, P.drink); y = ease(y, -0.2 + Math.abs(shake(0.03, 9)), P.drink); z = ease(z, -0.55, P.drink);
    rx += 0.95 * P.drink;
    // Trident : remonté au-dessus de l'épaule, les pointes vers l'avant, tiré en arrière à mesure que le
    // lancer se prépare ; prêt, il tremble un peu dans le poing.
    if (P.spear > 0.001) {
      const c = smooth(this.spearCharge ?? 0), ready = c >= 1 ? 1 : 0;
      const sp = SPEAR_POSE;
      x = ease(x, sp[0], P.spear); y = ease(y, sp[1] + 0.05 * c + shake(0.004, 37) * ready, P.spear); z = ease(z, sp[2] + 0.12 * c, P.spear);
      rx = ease(rx, sp[3] - 0.1 * c + shake(0.01, 29) * ready, P.spear); ry = ease(ry, sp[4], P.spear); rz = ease(rz, sp[5], P.spear);
    }

    // Fouille : voir reachIntoChest (le bras part de l'épaule et plonge dans le coffre).
    const R = smooth(this.rummage);

    // Arc : de la hanche à la ligne de visée ; la main d'arc pousse pendant que l'autre tire ; à pleine
    // tension le bras fatigue et tremble ; à la décoche l'arc part en avant et bascule.
    const rel = releaseFollow(this.releaseT) * this.releasePower;
    if (bow) {
      const A = smooth(P.aim);
      const [tx, ty] = holdTremble(time, this.heldFull);
      // Visée : la flèche passe sous l'œil et file vers le réticule ; l'arc est un peu incliné.
      x = ease(x, -0.1 + tx * 0.004, A);
      y = ease(y, -0.07 + ty * 0.004, A);
      z = ease(z, -0.95 - 0.03 * this.draw - 0.06 * rel, A);
      rx = ease(rx, -0.3, 1 - A); ry = ease(ry, 0.7, 1 - A); rz = ease(rz, 0.45, 1 - A);
      rx += A * (0.02 - 0.45 * rel); ry += A * 0.06; rz += A * (-0.2 + 0.12 * rel);
    }

    const r = this.rig;
    r.position.set(
      x + S.x.x - eat * 0.3,
      y + S.y.x + S.fall.x * 0.05 + clamp(-p.velocity.y * 0.004, 0.04) - drop * 0.6 - cooldown * 0.22
        + eat * (0.12 + Math.abs(Math.sin(time * 18)) * 0.05),
      z + 0.12 * this.kick * (bow ? 0 : 1) + S.impact.x * 0.035,
    );
    // Armes au poing : roulis appliqué en dernier, dans le plan de l'écran (la lame balaie la vue).
    r.rotation.order = wield ? 'ZYX' : 'XYZ';
    r.rotation.set(
      rx + 0.35 * this.kick * (bow ? 0 : 1) + drop * 0.9 - cooldown * 0.25 + S.impact.x * 0.14,
      ry + eat * 0.6,
      rz + S.roll.x,
    );
    r.visible = P.zoom < 0.5; // longue-vue à l'œil : on ne voit plus la main

    this.armHolder.visible = !held;
    this.armR1.visible = false;
    this.armL1.visible = false;
    if (this.reachIntoChest(R, time)) return;
    if (this.gripPole(time)) return;
    if (held && bow) this.updateBow1(held, rel);
    else if (held) {
      const g = held.group;
      if (held.kind === 'block') {
        g.scale.setScalar(0.3);
        g.position.set(0, 0, 0);
        g.rotation.set(0, Math.PI / 4, 0);
      } else if (wield) {
        // Au poing : la lame dans l'axe +Y de la main, le manche serré au point de prise.
        const sc = 0.56;
        g.scale.setScalar(sc);
        g.rotation.set(0, 0, Math.PI / 4);
        g.position.set(0, held.gripAt * sc, 0);
        this.grip.rotation.set(...held.gripRot);
        // Trident levé : le poing se tourne comme pour une lance, les dents vers la cible.
        if (P.spear > 0.001) {
          const L = GRIP_ROT.lance, k = smooth(P.spear);
          this.grip.rotation.set(ease(held.gripRot[0], L[0], k), ease(held.gripRot[1], L[1], k), ease(held.gripRot[2], L[2], k));
        }
        r.updateMatrixWorld(true);
        this.grip.getWorldPosition(_v4);
        const twist = _v1.set(0, 0, 1).applyQuaternion(this.grip.getWorldQuaternion(_q)).clone();
        this.armR1.scale.setScalar(1);
        this.placeArm(this.armR1, _v4, _v2.set(0.68, -1.0, 0.15), twist);
      } else {
        g.scale.setScalar(0.5);
        g.position.set(0.02, 0.1, 0.05);
        g.quaternion.setFromEuler(e1.set(0, -Math.PI / 2 + 0.25, 0.2));
        // Arbalète : couchée à plat, les branches devant.
        const flat = Math.max(P.load, P.loaded);
        if (flat > 0.01) g.quaternion.slerp(q2.setFromEuler(e1.set(-Math.PI / 2 + 0.25, 0, -Math.PI / 4)), flat);
        // Bouclier : face à l'ennemi.
        if (P.block > 0.01) g.quaternion.slerp(q2.setFromEuler(e1.set(0, 0.3, 0)), P.block);
      }
    } else {
      // Bras nu : avant-bras qui monte du bas de l'écran.
      this.armHolder.position.set(0.22, -0.22, 0.2);
      this.armHolder.rotation.set(1.85, 0.25, 0.3);
      this.armHolder.scale.setScalar(1);
    }
    // Carreau posé dans l'axe de l'arbalète chargée.
    const showBolt = P.loaded > 0.5 && !bow;
    if (showBolt || this.arrow1) {
      const a = this.ensureArrow();
      a.group.visible = showBolt;
      if (showBolt) {
        a.group.scale.setScalar(0.42);
        a.group.position.set(0.0, 0.07, -0.02);
        a.group.rotation.set(0, Math.PI / 2, -Math.PI / 4);
        tintHeldItem(a, 0.22 + 0.9 * this.light);
      }
    }
    // Lumière : celles du monde, vues depuis la caméra. Le bloc tenu reçoit en plus les niveaux de
    // lumière de la case des yeux (le shader du terrain gère ciel, nuit et torches) ; bras et objets
    // plats sont assombris comme les créatures.
    this.copyWorldLights();
    const k = 0.22 + 0.9 * this.light;
    if (held?.setLight) held.setLight(this.skyLevel, this.blockLevel);
    else if (held) tintHeldItem(held, k);
    this.armMaterial.color.setScalar(k);
    this.weaponArmMaterial.color.setScalar(k);
  }

  /**
   * Fouille à la 1re personne : l'objet tenu disparaît, le bras droit part de l'épaule (hors de l'écran,
   * en bas à droite) et la main plonge dans l'ouverture du coffre, là où on la voit à l'écran ; elle
   * remue, et chaque objet pris la fait plonger plus bas puis ressortir. Rend vrai si le bras est posé.
   */
  reachIntoChest(R, time) {
    if (R < 0.02 || !this.chestAt) return false;
    // Ouverture du coffre à l'écran (caméra du monde), reportée à faible profondeur dans la scène de la
    // main : le bras, plus long que la moitié de l'écran à cette distance, sort toujours par le bas.
    this.camera.updateMatrixWorld();
    _v4.set(this.chestAt.x, this.chestAt.y, this.chestAt.z).project(this.camera);
    if (_v4.z > 1 || Math.abs(_v4.x) > 1.3 || Math.abs(_v4.y) > 1.3) return false;
    const depth = 0.32;
    const ty = Math.tan((this.handCamera.fov * Math.PI) / 360);
    const g = rummageGrab(this.grab);
    const dig = Math.sin(time * 7.5), dig2 = Math.sin(time * 3.7 + 1.1);
    const hand = _v3.set(_v4.x * ty * this.handCamera.aspect * depth, _v4.y * ty * depth, -depth);
    // Repos : la main sort de l'écran par le bas ; fouille : elle monte jusqu'à l'ouverture et remue.
    hand.y += (1 - R) * -0.3 + Math.abs(dig) * 0.012 - g * 0.03;
    hand.x += dig2 * 0.02 - g * 0.012 * this.grabSide;
    hand.z -= g * 0.03;
    const shoulder = _v2.set(0.26, -0.38, 0.3);
    this.rig.visible = false;
    this.armR1.visible = true;
    this.armR1.scale.setScalar(0.38);
    this.placeArm(this.armR1, hand.clone(), shoulder.clone(), _v1.set(-0.3, 0, -1).normalize());
    this.armR1.rotateY(dig * 0.15); // le poignet tourne en fouillant
    this.copyWorldLights();
    const k = 0.22 + 0.9 * this.light;
    this.armMaterial.color.setScalar(k);
    this.weaponArmMaterial.color.setScalar(k);
    return true;
  }

  /**
   * Rampe à la 1re personne : l'objet tenu disparaît, les deux poings serrent la barre devant soi — la
   * main droite au-dessus, la gauche plus bas — et tremblent avec la vitesse. Rend vrai si les bras sont posés.
   */
  gripPole(time) {
    const p = this.player;
    const A = smooth(this.poleAmt);
    const pole = p.pole ?? this.lastPole;
    if (A < 0.02 || !pole) return false;
    if (p.pole) this.lastPole = p.pole;
    this.camera.updateMatrixWorld();
    const ty = Math.tan((this.handCamera.fov * Math.PI) / 360);
    const depth = 0.3;
    const v = Math.min(1, this.poleSpeed / 14);
    const shake = (f, ph) => Math.sin(time * f + ph) * 0.006 * (0.3 + v);
    const toHand = (wy, out) => {
      // Point de la barre côté joueur, projeté à l'écran puis reporté à faible profondeur.
      let dx = p.position.x - pole.x, dz = p.position.z - pole.z;
      const d = Math.hypot(dx, dz) || 1;
      _v4.set(pole.x + (dx / d) * 0.14, wy, pole.z + (dz / d) * 0.14).project(this.camera);
      if (_v4.z > 1) return null;
      return out.set(_v4.x * ty * this.handCamera.aspect * depth, _v4.y * ty * depth, -depth);
    };
    const eyeY = p.eye?.y ?? p.position.y + 1.62;
    const hi = toHand(eyeY - 0.32, this._gripHi ??= new THREE.Vector3());
    const lo = toHand(eyeY - 0.67, this._gripLo ??= new THREE.Vector3());
    if (!hi || !lo) return false;
    // Prise : les mains montent du bas de l'écran.
    hi.y += (1 - A) * -0.25 + shake(83, 0); hi.x += shake(71, 1) + 0.012;
    lo.y += (1 - A) * -0.3 + shake(97, 2); lo.x += shake(67, 3) - 0.012;
    lo.y = Math.max(lo.y, -0.17);
    this.rig.visible = false;
    this.armHolder.visible = false;
    this.armR1.visible = true;
    this.armL1.visible = true;
    this.armR1.scale.setScalar(0.36);
    this.armL1.scale.setScalar(0.36);
    this.placeArm(this.armR1, hi.clone(), _v2.set(0.3, -0.36, 0.28), _v1.set(-1, 0, -0.4).normalize());
    this.placeArm(this.armL1, lo.clone(), _v2.set(-0.3, -0.42, 0.28), _v1.set(1, 0, -0.4).normalize());
    this.copyWorldLights();
    const k = 0.22 + 0.9 * this.light;
    this.armMaterial.color.setScalar(k);
    this.weaponArmMaterial.color.setScalar(k);
    return true;
  }

  /** Arc à la 1re personne : branches, corde tirée par la main droite, flèche encochée, décoche. */
  updateBow1(bow, rel) {
    const P = this.pose;
    const g = bow.group;
    g.scale.setScalar(1.05);
    g.position.set(0, 0, 0);
    g.rotation.set(0, 0, 0);
    this.rig.updateMatrixWorld(true);
    const drawing = this.bowDrawing;
    const vib = stringVibration(this.releaseT, this.releasePower);
    const nock = bow.update({ draw: drawing ? this.draw : 0, vib, arrow: drawing && P.aim > 0.6 });
    // Main d'arc : poing serré sur la poignée.
    g.getWorldPosition(_v4);
    const bowQ = g.getWorldQuaternion(_q);
    this.armL1.scale.setScalar(0.8);
    this.placeArm(this.armL1, _v4, _v2.set(-0.55, -1.05, 0.1), _v1.set(1, 0, 0).applyQuaternion(bowQ).clone());
    // Main de corde : à l'encoche pendant le bandage, puis elle file vers l'arrière à la décoche.
    const show = P.aim > 0.35 && (drawing || this.releaseT < RELEASE_HOLD);
    if (!show) return;
    const hand = _v3.copy(nock).applyMatrix4(g.matrixWorld);
    if (drawing) (this.anchor ??= new THREE.Vector3()).copy(hand);
    else if (this.anchor) hand.copy(this.anchor).add(_v2.set(0.09, 0.015, 0.11).multiplyScalar(rel / Math.max(0.2, this.releasePower)));
    hand.y -= 0.035; // les doigts accrochent la corde, le poing est juste dessous
    const shoulder = _v2.set(0.6, -0.3, 0.45).add(hand);
    this.armR1.scale.setScalar(0.6);
    this.placeArm(this.armR1, hand.clone(), shoulder.clone(), _v1.set(0, 0, -1));
  }

  copyWorldLights() {
    const sun = this.cycle?.sun, amb = this.cycle?.ambient;
    const inv = this._inv ??= new THREE.Quaternion();
    inv.copy(this.camera.quaternion).invert();
    if (sun) {
      this.handSun.color.copy(sun.color);
      this.handSun.intensity = sun.intensity;
      this.handSun.position.copy(sun.position).sub(sun.target.position).normalize().applyQuaternion(inv);
      this.handSun.target.position.set(0, 0, 0);
    }
    if (amb) {
      this.handAmbient.color.copy(amb.color);
      this.handAmbient.groundColor.copy(amb.groundColor);
      this.handAmbient.intensity = amb.intensity;
      this.handAmbient.position.set(0, 1, 0).applyQuaternion(inv);
    }
  }

  /**
   * Main à la 1re personne : à appeler avant le rendu de l'image. Elle est dessinée par PostFX juste
   * après le monde (même bloom, même étalonnage), ou directement si PostFX n'est pas branché.
   */
  renderHand(visible) {
    const show = visible && this.firstPerson && !this.player.dead && !this.cinematic;
    if (this.overlayPass) { this.overlayPass.enabled = show; return; }
    if (!show) return;
    const r = this.renderer;
    const auto = r.autoClear;
    r.autoClear = false;
    r.clearDepth();
    r.render(this.handScene, this.handCamera);
    r.autoClear = auto;
  }
}
