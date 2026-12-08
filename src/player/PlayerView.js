// Vues du joueur : première personne (main et objet tenu à l'écran), troisième personne de dos et de face
// (modèle du joueur animé, objet tenu dans sa main droite), effets de caméra (champ de vision du sprint,
// secousse quand on est touché).
import * as THREE from 'three';
import { buildModel, animateModel } from '../entity/models.js';
import { BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { buildHeldItem, tintHeldItem, disposeHeldItem } from './heldItem.js';
import { events } from '../events.js';

export const VIEWS = ['premiere', 'dos', 'face'];
export const VIEW_NAMES = { premiere: 'Première personne', dos: 'Troisième personne (dos)', face: 'Troisième personne (face)' };
const STORAGE_KEY = 'blokara.view';
const THIRD_DISTANCE = 4;      // blocs entre les yeux et la caméra
const SWING_TIME = 0.3;        // s : un coup de bras
const EQUIP_TIME = 0.22;       // s : l'objet descend puis remonte quand on change d'objet
const SPRINT_FOV = 1.13;       // champ de vision élargi en sprint
const FLY_FOV = 1.05;

const ease = (a, b, k) => a + (b - a) * k;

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
    this.handSocket.position.set(0, -0.6, 0.02);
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

  startSwing() {
    // Un nouveau coup ne repart qu'à mi-course du précédent (minage en continu : mouvement régulier).
    if (this.swing >= 0.5) this.swing = 0;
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
    this.swing = Math.min(1, this.swing + dt / SWING_TIME);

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
    const fovTarget = (p.sprinting && horiz > 1 ? SPRINT_FOV : 1) * (p.flying ? FLY_FOV : 1) * zoom;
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
    // Pose dans la main du modèle (repère du bras : −Y le long du bras, +Z devant).
    const g = this.held3.group;
    if (this.held3.kind === 'block') {
      g.scale.setScalar(0.3);
      g.position.set(0, -0.05, 0.14);
      g.rotation.set(0, Math.PI / 4, 0);
    } else {
      g.scale.setScalar(0.7);
      g.position.set(0, 0.02, 0.24);
      // Outils : le manche dans le poing, la pointe vers l'avant ; le reste tenu à plat.
      g.rotation.set(this.held3.tool ? -Math.PI / 2 - 0.3 : -Math.PI / 2, Math.PI / 2, this.held3.tool ? Math.PI / 4 : 0);
    }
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
      attack: this.swing, airborne: !p.onGround, sneak: p.sneaking ? 1 : 0,
      holding: !!this.held3, eat: p.eating > 0 ? 0.8 + Math.sin(time * 20) * 0.1 : 0,
    });
    const k = 0.22 + 0.9 * this.light;
    this.model.material.color.setScalar(k);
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
    const bob = this.walkAmount;
    const s = this.swing < 1 ? this.swing : 1;
    const swingA = Math.sin(s * Math.PI);           // 0 → 1 → 0
    const swingB = Math.sin(Math.sqrt(s) * Math.PI); // départ plus vif
    const eat = p.eating > 0 ? Math.min(1, p.eating * 4) : 0;
    const drop = this.equip;

    const r = this.rig;
    r.position.set(
      0.5 + Math.sin(bobPhase) * 0.035 * bob + this.sway.x * 0.4 - swingB * 0.22 - eat * 0.3,
      -0.4 - Math.abs(Math.cos(bobPhase)) * 0.035 * bob - this.sway.y * 0.4 + swingB * 0.12 - drop * 0.6
        + eat * (0.12 + Math.abs(Math.sin(time * 18)) * 0.05),
      -0.9 - swingA * 0.12,
    );
    r.rotation.set(-swingA * 0.9, swingB * 0.35 + eat * 0.6, -swingA * 0.25);

    const held = this.held1;
    this.armHolder.visible = !held;
    if (held) {
      const g = held.group;
      if (held.kind === 'block') {
        g.scale.setScalar(0.3);
        g.position.set(0, 0, 0);
        g.rotation.set(0, Math.PI / 4, 0);
      } else {
        g.scale.setScalar(0.5);
        g.position.set(0.02, 0.1, 0.05);
        // Outil : manche dans la main en bas, pointe vers le haut et vers l'avant.
        g.rotation.set(0, -Math.PI / 2 + 0.25, held.tool ? 0.35 : 0.2);
      }
    } else {
      // Bras nu : avant-bras qui monte du bas de l'écran.
      this.armHolder.position.set(0.22, -0.22, 0.2);
      this.armHolder.rotation.set(1.85, 0.25, 0.3);
      this.armHolder.scale.setScalar(1);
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
    const show = visible && this.firstPerson && !this.player.dead;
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
