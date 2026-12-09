// Vues du joueur : première personne (main et objet tenu à l'écran), troisième personne de dos et de face
// (modèle du joueur animé, objet tenu dans sa main droite), effets de caméra (champ de vision du sprint,
// secousse quand on est touché).
import * as THREE from 'three';
import { buildModel, animateModel } from '../entity/models.js';
import { BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { buildHeldItem, tintHeldItem, disposeHeldItem } from './heldItem.js';
import { applyArmor, tintArmor } from './armorModel.js';
import { events } from '../events.js';
import { BOW_FULL, CROSSBOW_LOAD } from '../gameplay/tir.js';

export const VIEWS = ['premiere', 'dos', 'face'];
export const VIEW_NAMES = { premiere: 'Première personne', dos: 'Troisième personne (dos)', face: 'Troisième personne (face)' };
const STORAGE_KEY = 'blokara.view';
const THIRD_DISTANCE = 4;      // blocs entre les yeux et la caméra
const SWING_TIME = 0.3;        // s : un coup de bras (outil, poing)
// Geste selon l'arme : taille d'épée, coup de hache par-dessus l'épaule, estoc de lance, coup de poing.
const SWING_KIND = { epee: 'slash', hache: 'chop', lance: 'thrust', marteau: 'chop', canne: 'chop' };
const SWING_TIMES = { slash: 0.34, chop: 0.42, thrust: 0.3, punch: 0.25, default: SWING_TIME };
const BOW_ZOOM = 0.86;         // champ de vision à pleine tension de l'arc
const smooth = (t) => t * t * (3 - 2 * t);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler();
const EQUIP_TIME = 0.22;       // s : l'objet descend puis remonte quand on change d'objet
const SPRINT_FOV = 1.13;       // champ de vision élargi en sprint
const FLY_FOV = 1.05;

const ease = (a, b, k) => a + (b - a) * k;

/** Pose d'un objet tenu dans la main du modèle (repère du bras : −Y le long du bras, +Z devant). */
export function placeInHand(held) {
  const g = held.group;
  if (held.kind === 'block') {
    g.scale.setScalar(0.3);
    g.position.set(0, -0.05, 0.14);
    g.rotation.set(0, Math.PI / 4, 0);
  } else {
    g.scale.setScalar(0.7);
    g.position.set(0, 0.02, 0.24);
    // Outils : le manche dans le poing, la pointe vers l'avant ; le reste tenu à plat.
    g.rotation.set(held.tool ? -Math.PI / 2 - 0.3 : -Math.PI / 2, Math.PI / 2, held.tool ? Math.PI / 4 : 0);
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
    this.pose = { aim: 0, load: 0, loaded: 0, block: 0, zoom: 0, drink: 0 };
    this.draw = 0;            // tension de l'arc (0..1)
    this.equip = 0;           // 1 = objet baissé (changement d'objet en cours)
    this.heldKey = undefined;
    this.bodyYaw = player.yaw;
    this.hurtShake = 0;
    this.thirdDist = THIRD_DISTANCE;
    this.lastYaw = player.yaw;
    this.lastPitch = player.pitch;
    this.sway = new THREE.Vector2();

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

    events.on('player:swing', () => this.startSwing());
    events.on('player:shoot', () => { this.kick = 1; });
    events.on('fishing:cast', () => this.startSwing(true));
    events.on('fishing:reel', () => this.startSwing(true));
    events.on('block:place', (e) => { if (e.by === 'player') this.startSwing(); });
    events.on('player:hurt', (e) => { if ((e.amount ?? 1) > 0) this.hurtShake = 1; });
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

  startSwing(force = false) {
    // Un nouveau coup ne repart qu'à mi-course du précédent (minage en continu : mouvement régulier).
    if (this.swing < 0.5 && !force) return;
    const item = this.player.heldItem;
    this.swingKind = !item ? 'punch' : SWING_KIND[item.tool?.type] ?? 'default';
    this.swing = 0;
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
    if (p.mouse?.left && p.mining?.key && !p.creative) this.startSwing();
    this.swing = Math.min(1, this.swing + dt / (SWING_TIMES[this.swingKind] ?? SWING_TIME));
    this.kick = Math.max(0, this.kick - dt * 5);
    this.updatePose(dt);

    // Changement d'objet tenu.
    const stack = p.selectedStack;
    const key = stack?.id ?? null;
    if (key !== this.heldKey) {
      if (this.heldKey !== undefined && this.equip < 0.5) this.equip = Math.max(this.equip, 0.999);
      this.heldKey = key;
      this.rebuildHeld();
    }
    this.equip = Math.max(0, this.equip - dt / EQUIP_TIME);

    this.hurtShake = Math.max(0, this.hurtShake - dt * 2.5);

    // Champ de vision : plus large en sprint et en vol.
    const zoom = p.mouse?.right && p.heldItem?.zoom ? p.heldItem.zoom : 1; // longue-vue
    const bowZoom = 1 - (1 - BOW_ZOOM) * this.draw * this.draw;        // on vise en bandant l'arc
    const fovTarget = (p.sprinting && horiz > 1 ? SPRINT_FOV : 1) * (p.flying ? FLY_FOV : 1) * zoom * bowZoom;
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

  /** Postures de l'objet tenu : arc, arbalète, bouclier, longue-vue, potion. */
  updatePose(dt) {
    const p = this.player;
    const item = p.heldItem;
    const key = item?.key;
    const drawing = p.drawing > 0 ? p.drawing : 0;
    this.draw = key === 'arc' ? Math.min(1, drawing / BOW_FULL) : 0;
    const target = {
      aim: key === 'arc' && drawing > 0 ? 1 : 0,
      load: key === 'arbalete' && drawing > 0 ? 1 : 0,
      loaded: key === 'arbalete' && p.selectedStack?.loaded && !(drawing > 0) ? 1 : 0,
      block: p.blocking ? 1 : 0,
      zoom: p.mouse?.right && item?.zoom ? 1 : 0,
      drink: p.eating > 0 && item?.kind === 'potion' ? 1 : 0,
    };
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
    this.held1 = buildHeldItem(this.heldKey);
    this.held3 = buildHeldItem(this.heldKey);
    if (this.held1.kind === 'none') { this.held1 = this.held3 = null; return; }
    this.rig.add(this.held1.group);
    this.handSocket.add(this.held3.group);
    placeInHand(this.held3);
  }

  /** Caméra : aux yeux (1re personne) ou à quelques blocs derrière / devant, sans traverser les murs. */
  updateCamera(dt) {
    const p = this.player;
    const cam = this.camera;
    if (this.hurtShake > 0) cam.rotateZ(Math.sin(this.hurtShake * Math.PI) * 0.06 * (this.hurtShake > 0.5 ? 1 : 0.6));
    if (this.firstPerson) return;
    const dir = p.lookDir;
    const back = this.view === 'dos' ? -1 : 1; // de dos : derrière le regard ; de face : devant
    const ray = dir.clone().multiplyScalar(back);
    const want = this.obstacleDistance(p.eye, ray, THIRD_DISTANCE);
    // Rentre tout de suite devant un mur, ressort en douceur.
    this.thirdDist = want < this.thirdDist ? want : ease(this.thirdDist, want, Math.min(1, dt * 6));
    cam.position.copy(p.eye).addScaledVector(ray, this.thirdDist);
    cam.lookAt(p.eye);
    if (this.hurtShake > 0) cam.rotateZ(Math.sin(this.hurtShake * Math.PI) * 0.05);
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

  /** Modèle du joueur, visible à la 3e personne. */
  updateModel(dt, time) {
    const p = this.player;
    const g = this.model.group;
    g.visible = !this.firstPerson && !p.dead;
    if (!g.visible) { this.bodyYaw = p.yaw; return; }
    // Le corps suit le regard avec retard (et tout de suite quand on marche).
    let diff = Math.atan2(Math.sin(p.yaw - this.bodyYaw), Math.cos(p.yaw - this.bodyYaw));
    const limit = 0.9;
    if (Math.abs(diff) > limit) { this.bodyYaw += diff - Math.sign(diff) * limit; diff = Math.sign(diff) * limit; }
    const turn = Math.min(1, dt * (this.walkAmount > 0.1 ? 10 : 2));
    this.bodyYaw += diff * turn;
    diff = Math.atan2(Math.sin(p.yaw - this.bodyYaw), Math.cos(p.yaw - this.bodyYaw));
    g.position.copy(p.position);
    if (p.sneaking) g.position.y -= 0.12;
    g.rotation.set(0, this.bodyYaw + Math.PI, 0);
    animateModel(this.model, {
      walk: this.walkDist * 2.4, amount: this.walkAmount * (p.sprinting ? 1.3 : 1),
      headYaw: diff, headPitch: p.pitch, time,
      attack: this.swing, swingKind: this.swingKind === 'punch' ? 'default' : this.swingKind,
      airborne: !p.onGround, sneak: p.sneaking ? 1 : 0, holding: !!this.held3,
      eat: p.eating > 0 && !this.pose.drink ? 0.8 + Math.sin(time * 20) * 0.1 : 0,
      drink: this.pose.drink * (0.9 + Math.sin(time * 9) * 0.06),
      aim: Math.max(this.pose.aim, this.pose.loaded), bowString: this.draw,
      load: this.pose.load * (1 + Math.sin(time * 30) * 0.04), block: this.pose.block,
    });
    const k = 0.22 + 0.9 * this.light;
    this.model.material.color.setScalar(k);
    if (p.armor) applyArmor(this.model, p.armor.slots);
    tintArmor(this.model, k);
    if (this.held3?.setLight) this.held3.setLight(this.skyLevel, this.blockLevel);
    else if (this.held3) tintHeldItem(this.held3, 0.3 + 0.75 * this.light);
  }

  /** Main et objet tenu à la 1re personne. */
  updateHand(dt, time) {
    const p = this.player;
    // Retard de la main quand on tourne la tête.
    const dyaw = Math.atan2(Math.sin(p.yaw - this.lastYaw), Math.cos(p.yaw - this.lastYaw));
    this.sway.x = ease(this.sway.x, Math.max(-0.12, Math.min(0.12, dyaw * 2)), Math.min(1, dt * 10));
    this.sway.y = ease(this.sway.y, Math.max(-0.12, Math.min(0.12, (p.pitch - this.lastPitch) * 2)), Math.min(1, dt * 10));
    this.lastYaw = p.yaw; this.lastPitch = p.pitch;

    const bobPhase = this.walkDist * 2.4;
    const P = this.pose;
    const busy = Math.max(P.aim, P.load, P.loaded, P.block, P.drink);
    const bob = this.walkAmount * (1 - 0.7 * busy);
    const s = this.swing < 1 ? this.swing : 1;
    const env = Math.sin(s * Math.PI);              // 0 → 1 → 0
    const swingB = Math.sin(Math.sqrt(s) * Math.PI); // départ plus vif
    const eat = p.eating > 0 && !P.drink ? Math.min(1, p.eating * 4) : 0;
    const drop = this.equip;
    // Après un coup, l'arme remonte à mesure que l'attaque se recharge.
    const cooldown = p.lastAttack > -10 ? 1 - (p.attackCharge ?? 1) : 0;
    const shake = (amp, f) => Math.sin(time * f) * amp;

    // Position et rotation de base, puis geste en cours.
    let x = 0.5, y = -0.4, z = -0.9, rx = 0, ry = 0, rz = 0;
    switch (this.swingKind) {
      case 'slash': { // taille : de la droite vers la gauche, lame inclinée
        const a = smooth(s);
        x += (0.2 - 0.75 * a) * env; y += 0.12 * env; z -= 0.12 * env;
        ry += (0.9 - 1.2 * a) * env; rz += (-0.8 + 1.6 * a) * env; rx -= 0.5 * env;
        break;
      }
      case 'chop': { // on lève l'arme puis on l'abat
        const lift = 1.6 * env * (1 - 2.6 * s);
        rx += lift; y += 0.18 * env - 0.1 * Math.max(0, -lift); z -= 0.1 * env; x -= 0.12 * env;
        break;
      }
      case 'thrust': case 'punch': { // estoc, coup de poing : droit devant
        const jab = Math.sin(Math.min(1, s * 1.6) * Math.PI) * (s < 0.6 ? 1 : 0.6);
        z -= 0.38 * jab; x -= 0.18 * jab; y += 0.06 * jab; rx -= 0.2 * jab;
        break;
      }
      default: // outils : coup vers le bas et vers la gauche
        x -= swingB * 0.22; y += swingB * 0.12; z -= env * 0.12;
        rx -= env * 0.9; ry += swingB * 0.35; rz -= env * 0.25;
    }
    // Arc bandé : au centre, tiré vers soi, tremblant à pleine tension.
    const tremble = this.draw >= 1 ? 1 : 0;
    x = ease(x, 0.16 + shake(0.004, 47) * tremble, P.aim); y = ease(y, -0.27 + shake(0.004, 39) * tremble, P.aim);
    z = ease(z, -0.78 + 0.07 * this.draw, P.aim);
    // Arbalète : en chargement, relevée contre soi et secouée ; chargée, tenue à plat pour viser.
    x = ease(x, 0.3 + shake(0.008, 33), P.load); y = ease(y, -0.5, P.load); z = ease(z, -0.72, P.load);
    rx += (0.55 + shake(0.03, 21)) * P.load;
    x = ease(x, 0.14, P.loaded); y = ease(y, -0.3, P.loaded); z = ease(z, -0.75, P.loaded);
    // Bouclier levé devant soi.
    x = ease(x, 0.34, P.block); y = ease(y, -0.42, P.block); z = ease(z, -0.75, P.block);
    // Boire : la fiole monte à la bouche et s'incline.
    x = ease(x, 0.16, P.drink); y = ease(y, -0.2 + Math.abs(shake(0.03, 9)), P.drink); z = ease(z, -0.55, P.drink);
    rx += 0.95 * P.drink;

    const r = this.rig;
    r.position.set(
      x + Math.sin(bobPhase) * 0.035 * bob + this.sway.x * 0.4 - eat * 0.3,
      y - Math.abs(Math.cos(bobPhase)) * 0.035 * bob - this.sway.y * 0.4 - drop * 0.6 - cooldown * 0.25
        + eat * (0.12 + Math.abs(Math.sin(time * 18)) * 0.05),
      z + 0.12 * this.kick,
    );
    r.rotation.set(rx + 0.35 * this.kick, ry + eat * 0.6, rz);
    r.visible = P.zoom < 0.5; // longue-vue à l'œil : on ne voit plus la main

    const held = this.held1;
    this.armHolder.visible = !held;
    if (held) {
      const g = held.group;
      if (held.kind === 'block') {
        g.scale.setScalar(0.3);
        g.position.set(0, 0, 0);
        g.rotation.set(0, Math.PI / 4, 0);
      } else {
        g.scale.setScalar(0.5 - 0.08 * P.aim);
        g.position.set(0.02, 0.1, 0.05);
        // Outil : manche dans la main en bas, pointe vers le haut et vers l'avant.
        g.quaternion.setFromEuler(e1.set(0, -Math.PI / 2 + 0.25, held.tool ? 0.35 : 0.2));
        // Arc bandé : on voit le bois de face, la corde vers soi.
        if (P.aim > 0.01) g.quaternion.slerp(q2.setFromEuler(e1.set(0, -Math.PI / 2 + 0.75, -0.3)), P.aim);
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
    // Flèche encochée : elle recule avec la corde ; sur l'arbalète chargée, posée dans l'axe.
    const showArrow = (P.aim > 0.5 && this.draw > 0.05) || P.loaded > 0.5;
    if (showArrow || this.arrow1) {
      const a = this.ensureArrow();
      a.group.visible = showArrow;
      if (showArrow) {
        a.group.scale.setScalar(0.42);
        if (P.loaded > 0.5) {
          a.group.position.set(0.0, 0.07, -0.02);
          a.group.rotation.set(0, Math.PI / 2, -Math.PI / 4);
        } else {
          a.group.position.set(-0.02, 0.1, -0.12 + 0.2 * this.draw);
          a.group.rotation.set(0, Math.PI / 2, -Math.PI / 4);
        }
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
