import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, DEFAULT_HOTBAR, isLiquid, isSolid } from '../world/blocks.js';
import { MIN_Y, MAX_Y } from '../world/constants.js';
import { Inventory } from '../items/Inventory.js';
import { getItem, itemKeyForBlock, maxDurability, stackExtra } from '../items/items.js';
/** Entités de bloc sans écran : le clic droit ne les ouvre pas. */
const NO_SCREEN = new Set(['mannequin', 'banniere', 'generateur', 'epreuve', 'coffre_fort', 'cristal']);
import { Vitals } from './Vitals.js';
import { armorStats, reduceDamage, ARMORED_SOURCES } from './armor.js';
import { canGlide, glideStep, fallFromSpeed, wallDamage, wearElytra } from '../gameplay/elytres.js';
import { breakTime, harvestDrops } from '../gameplay/crafting.js';
import { CONTAINER_TYPES } from '../gameplay/BlockEntities.js';
import { stationOf } from '../gameplay/stations.js';
import { collisionBoxes, selectionBoxes, placementFor, useBlock, blockBroken } from '../world/behaviors.js';
import { events } from '../events.js';
import { chestPartner } from '../world/mesher.js';
import { Experience } from '../gameplay/xp.js';
import { bedRespawnSpot } from '../gameplay/sleep.js';
import { useItem, DEATH_SAVERS } from '../gameplay/itemUse.js';
import { updateDrawing } from '../gameplay/tir.js';
import { updateTrident, thrown as thrownTridents } from '../gameplay/trident.js';
import { isSmash, smash } from '../gameplay/masse.js';
import { fellTree } from '../gameplay/abattage.js';
import { hammerTargets, isHammer } from '../gameplay/marteau.js';
import { drinkPotion, DRINK_TIME, speedFactor, hasteFactor, jumpFactor, strengthBonus } from '../gameplay/potions.js';
import { miningMultiplier, bonusDamage, ignoresWear, armorEnchantReduction, fortuneDrops, enchantLevel } from '../gameplay/enchanting.js';
import { SPECIES } from '../entity/species.js';
import { keybinds } from '../input/keybinds.js';
import { poleGrip, slideVelocity, hugPoint, POLE_REGRIP } from '../gameplay/rampes.js';
import { soulColumnDepth, columnLift, COLUMN_RISE, COLUMN_RISE_SNEAK } from '../world/bubbleColumns.js';

// Valeurs du cahier des charges §7.5 (1 tick = 1/20 s).
const PLUME_FALL = 2.4;            // vitesse de chute sous l'effet plume (blocs/s)
const GRAVITY = 32;               // 0,08 bloc/tick²
const AIR_DRAG_PER_TICK = 0.98;
const JUMP_SPEED = 10.2;          // ≈ 1,25 bloc de saut avec cette intégration (voir tests/player.test.js)
const SPEED = { sneak: 1.3, walk: 4.3, sprint: 5.6, swim: 2.2, fly: 10.9, flySprint: 21.6 };
const STEP_HEIGHT = 0.6;
const WATER_CLIMB_SPEED = 5.5;   // sortie de l'eau : ~0,5 bloc au-dessus de la surface
const REACH = { survie: 4.5, creatif: 5 };
const ATTACK_REACH = 3;

/** Le bouclier levé arrête-t-il ce coup ? (créatures et projectiles ; pas la chute, le feu, la faim…) */
export function shieldBlocks(source, blocking) {
  return !!blocking && (source === 'mob' || source === 'projectile');
}
const DOUBLE_TAP = 0.3;           // s
const CREATIVE_REPEAT = 0.25;
const PLACE_REPEAT_FIRST = 0.3;  // s avant que la pose se répète en maintenant le clic droit
const PLACE_REPEAT = 0.2;        // s entre deux poses ensuite
const RIGHT_GUARD_MS = 180;      // ms : un clic gauche si proche d'un clic droit est ignoré     // s entre deux actions en maintenant le clic
const EAT_TIME = 1.6;             // s
const HAND = { damage: 1, attackSpeed: 4 };

/**
 * Joueur à la première personne : boîte de 0,6 × 1,8 (yeux à 1,62), collisions par axe
 * (Y puis X puis Z), modes Survie / Créatif, inventaire de 36 cases (les 9 premières = barre d'action),
 * vie / faim (Vitals), minage avec outils, combat, nourriture.
 */
export class Player {
  constructor(camera, world, domElement) {
    this.camera = camera;
    this.world = world;
    this.dom = domElement;

    this.position = new THREE.Vector3(0, 100, 0);
    this.velocity = new THREE.Vector3();
    this.width = 0.6;
    this.height = 1.8;
    this.eyeHeight = 1.62;
    this.eye = new THREE.Vector3(0, 101.62, 0); // position des yeux (la caméra peut être ailleurs en vue à la 3e personne)
    this.yaw = 0;
    this.pitch = 0;

    this.mode = 'survie';
    this.difficulty = 'normal';
    this.flying = false;
    this.onGround = false;
    this.inLiquid = false;
    this.headInWater = false;
    this.headInLava = false;
    this.sprinting = false;
    this.sneaking = false;
    this.fallDistance = 0;
    this.frozen = true;           // tant que le chunk sous le joueur n'est pas chargé
    this.needsGroundSnap = false; // premier spawn : se poser sur le vrai sol
    this.spawnPoint = null;       // { x, y, z } point de réapparition
    this.dead = false;

    this.inventory = new Inventory(36);
    this.armor = new Inventory(4); // tête, torse, jambes, pieds (armor.js)
    this.vitals = new Vitals();
    this.xp = new Experience();   // expérience et niveaux (src/gameplay/xp.js)
    this.bedSpawn = null;         // { x, y, z } du lit où l'on réapparaît (src/gameplay/sleep.js)
    this.sleeping = null;         // sommeil en cours (src/gameplay/sleep.js)
    this.selected = 0;

    // Branchements fournis par main.js
    this.entities = null;      // EntityManager (objets au sol, créatures)
    this.blockEntities = null; // BlockEntities (coffres, fourneaux)
    this.onHotbarChange = () => {};
    this.onOpenScreen = () => {};  // (kind, data)
    this.onHurt = () => {};        // (amount, source)
    this.onDeath = () => {};       // (cause)

    this.keys = new Set();
    this.lastTap = { forward: -1, jump: -1 };
    this.clock = 0;
    this.locked = false;
    this.mouse = { left: false, right: false };
    this.lastLeftDown = -1e9; this.lastRightDown = -1e9; this.placeRepeat = 0;
    this.actionCooldown = 0;
    this.mining = { key: null, progress: 0 };
    this.eating = 0;
    this.drawing = 0;              // arc ou arbalète en train d'être bandé (s), src/gameplay/tir.js
    this.vehicle = null;           // bateau ou wagonnet occupé
    this.pole = null;              // rampe de fer enlacée (gameplay/rampes.js), voir updatePole
    this.poleRegrip = 0;
    this.lastAttack = -10;

    this.target = null; // { pos, normal, id, distance }
    this.highlight = createHighlight();
    this.crack = createCrack();
    this.crackCenter = new THREE.Vector3();
    // Marteau : le voile de casse s'étend aux huit blocs que le coup emportera (gameplay/marteau.js).
    this.crackArea = createCrackArea(this.crack);
    this.crackSquare = { key: null, cells: [] };
    this.targetBounds = null;
    this.inventory.onChange(() => this.onHotbarChange());
    this.armor.onChange(() => this.onHotbarChange());
    this.bindEvents();
  }

  lock() {
    this.dom.requestPointerLock();
  }

  get selectedStack() {
    return this.inventory.get(this.selected);
  }

  get heldItem() {
    const s = this.selectedStack;
    return s ? getItem(s.id) : null;
  }

  /** Bloc posé par l'objet tenu (ou null). */
  get selectedBlock() {
    const it = this.heldItem;
    return it?.kind === 'block' ? it.block : null;
  }

  get reach() {
    return REACH[this.mode];
  }

  get creative() {
    return this.mode === 'creatif';
  }

  /** Progression de la recharge d'attaque, 0..1 (§5.3). */
  get attackCharge() {
    const speed = this.heldItem?.tool?.attackSpeed ?? HAND.attackSpeed;
    return Math.min(1, (this.clock - this.lastAttack) * speed);
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'survie') this.flying = false;
    this.mining = { key: null, progress: 0 };
    this.onHotbarChange();
  }

  /** Inventaire de départ d'un nouveau monde en Créatif : quelques blocs utiles. */
  giveCreativeStarter() {
    for (let i = 0; i < 9; i++) {
      const key = BLOCK_DEFS[DEFAULT_HOTBAR[i]].key;
      if (!this.inventory.get(i)) this.inventory.set(i, { id: key, count: 64 });
    }
  }

  selectSlot(i) {
    this.selected = (i + 9) % 9;
    this.eating = 0;
    this.drawing = 0;
    this.onHotbarChange();
  }

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      if (!this.locked || this.cinematic) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow') || e.ctrlKey || /^F([1-9]|1[01])$/.test(e.code)) e.preventDefault();
      if (!e.repeat) this.onKeyPress(e.code, e);
      this.keys.add(e.code);
      if (keybinds.matches('sprint', e.code) && this.vitals.canSprint) this.sprinting = true;
    });
    document.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.left = this.mouse.right = false; });

    document.addEventListener('mousemove', (e) => {
      if (!this.locked || this.cinematic) return;
      const k = 0.0022 * (this.sensitivity ?? 1);
      this.yaw -= e.movementX * k;
      this.pitch -= e.movementY * k * (this.invertY ? -1 : 1);
      const limit = Math.PI / 2 - 0.01;
      this.pitch = Math.max(-limit, Math.min(limit, this.pitch));
    });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.dom;
      if (!this.locked) { this.keys.clear(); this.mouse.left = this.mouse.right = false; this.eating = 0; }
    });

    this.dom.addEventListener('mousedown', (e) => {
      if (!this.locked || this.dead || this.cinematic) return;
      const now = performance.now();
      if (e.button === 0) {
        // Clic gauche parasite pendant (ou juste après) un clic droit — pavé tactile, souris
        // qui rebondit, deux boutons pressés ensemble : on l'ignore pour ne pas casser le bloc.
        if (this.mouse.right || (e.buttons & 2) || now - this.lastRightDown < RIGHT_GUARD_MS) return;
        this.lastLeftDown = now;
        this.onLeftPress();
      }
      if (e.button === 2) {
        this.lastRightDown = now;
        // Un clic gauche arrivé juste avant le droit : on annule le minage en cours.
        if (now - this.lastLeftDown < RIGHT_GUARD_MS) { this.mouse.left = false; this.mining = { key: null, progress: 0 }; }
        this.mouse.right = true;
        this.placeRepeat = PLACE_REPEAT_FIRST;
        this.onRightPress();
      }
      if (e.button === 1) { e.preventDefault(); this.pickBlock(); }
    });
    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) { this.mouse.left = false; this.mining = { key: null, progress: 0 }; }
      if (e.button === 2) { this.mouse.right = false; this.eating = 0; }
    });
    this.dom.addEventListener('contextmenu', (e) => e.preventDefault());

    document.addEventListener('wheel', (e) => {
      if (!this.locked || this.cinematic || e.deltaY === 0) return;
      this.selectSlot(this.selected + Math.sign(e.deltaY));
    }, { passive: true });
  }

  onKeyPress(code, e) {
    const now = this.clock;
    if (code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= 9) this.selectSlot(n - 1);
    }
    // Touche physique Q (A en AZERTY) : jeter l'objet tenu ; avec Ctrl, toute la pile.
    if (keybinds.matches('drop', code) && !this.dead) this.dropSelected(e?.ctrlKey);
    // Double appui sur avancer = sprint.
    if (keybinds.matches('forward', code)) {
      if (now - this.lastTap.forward < DOUBLE_TAP && this.vitals.canSprint) this.sprinting = true;
      this.lastTap.forward = now;
    }
    // Saut en l'air avec des élytres : elles se déploient (src/gameplay/elytres.js).
    if (keybinds.matches('jump', code) && canGlide(this) && this.velocity.y < 2) this.startGliding();
    // Double appui sur sauter = activer / couper le vol (Créatif).
    if (keybinds.matches('jump', code) && this.creative) {
      if (now - this.lastTap.jump < DOUBLE_TAP) {
        this.flying = !this.flying;
        this.velocity.y = 0;
        this.lastTap.jump = -1;
      } else {
        this.lastTap.jump = now;
      }
    }
  }

  /** Place le joueur à (x, z) ; la hauteur exacte est fixée quand le chunk est chargé. */
  spawnAt(x, z, y = null) {
    if (this.vehicle) this.dismount();
    this.position.set(x, y ?? 200, z);
    this.velocity.set(0, 0, 0);
    this.fallDistance = 0;
    this.needsGroundSnap = y === null;
    this.frozen = true;
  }

  isPressed(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  /** Action maintenue (touches de Options › Contrôles). */
  isAction(id) {
    return keybinds.isDown(id, this.keys);
  }

  update(frameDt) {
    // Sous-pas de 50 ms max (un tick) pour garder des collisions fiables même à bas FPS,
    // sans ralentir le jeu. Au-delà de 250 ms (onglet en pause…), on ne rattrape pas.
    const total = Math.min(frameDt, 0.25);
    const steps = Math.max(1, Math.ceil(total / 0.05));
    for (let i = 0; i < steps; i++) this.step(total / steps);
  }

  step(dt) {
    this.clock += dt;
    this.stepDt = dt;
    if (this.dead) { this.updateCamera(); return; }
    if (this.sleeping) { this.velocity.set(0, 0, 0); this.updateCamera(); this.updateVitals(dt); return; }
    // Cinématique (ouverture d'un portail d'Ελίζ) : le joueur ne bouge plus, la caméra est ailleurs.
    if (this.cinematic) { this.velocity.set(0, 0, 0); this.updateCamera(); this.updateVitals(dt); return; }

    if (this.frozen) {
      if (!this.world.isChunkReadyAt(this.position.x, this.position.z)) { this.updateCamera(); return; }
      if (this.needsGroundSnap) {
        // Sol sûr le plus proche (pas la cime d'un arbre ni le fond de l'eau), sinon le point le plus haut.
        const bx = Math.floor(this.position.x), bz = Math.floor(this.position.z);
        const safe = this.world.findSafeGround?.(bx, bz);
        if (safe) this.position.set(safe.x + 0.5, safe.y + 0.01, safe.z + 0.5);
        else this.position.y = this.world.getSurfaceHeight(bx, bz) + 0.01;
        this.needsGroundSnap = false;
        if (!this.spawnPoint) this.spawnPoint = { x: this.position.x, y: this.position.y, z: this.position.z };
      }
      this.frozen = false;
    }

    this.updateEnvironment();
    if (this.gliding && (this.vehicle || this.dead)) this.stopGliding('other');
    if (this.vehicle) this.ride();
    if (!this.vehicle) {
      this.applyInput(dt);
      this.applyPhysics(dt);
    }
    this.updateCamera();
    this.updateTarget();
    this.updateActions(dt);
    this.updateVitals(dt);
  }

  updateEnvironment() {
    const { x, y, z } = this.position;
    const bx = Math.floor(x), bz = Math.floor(z);
    const feet = this.world.getBlock(bx, Math.floor(y + 0.3), bz);
    // Portail : rester dedans 4 s (instantané en Créatif) déclenche le voyage. Après une arrivée,
    // il faut d'abord en sortir.
    const headNum = this.world.getBlock(bx, Math.floor(y + 1.2), bz);
    const isPortalNum = (n) => BLOCK_DEFS[n]?.model === 'portal' || BLOCK_DEFS[n]?.model === 'portal_floor';
    const portalKey = isPortalNum(feet) ? BLOCK_DEFS[feet].key
      : isPortalNum(headNum) ? BLOCK_DEFS[headNum].key : null;
    // Portail au sol (Ιωάννα) : on y tombe, le voyage part presque aussitôt.
    const floorPortal = !!portalKey && BLOCK_DEFS[isPortalNum(feet) ? feet : headNum].model === 'portal_floor';
    const inPortal = !!portalKey;
    if (!inPortal) { this.portalTime = 0; this.portalCooldown = false; }
    else if (!this.portalCooldown) {
      this.portalTime = (this.portalTime ?? 0) + (this.stepDt ?? 0.05);
      if (this.portalTime >= (this.creative || floorPortal ? 0.5 : 4)) {
        this.portalTime = 0;
        this.portalCooldown = true;
        this.onPortal?.(portalKey);
      }
    }
    const eyes = this.world.getBlock(bx, Math.floor(y + this.eyeHeight), bz);
    this.inLiquid = isLiquid(feet);
    this.inWater = feet === BLOCK.EAU || eyes === BLOCK.EAU;
    this.inLava = feet === BLOCK.LAVE || eyes === BLOCK.LAVE;
    // La tête est sous l'eau aussi au milieu des herbiers, du varech ou des coraux (blocs noyés).
    this.headInWater = eyes === BLOCK.EAU || !!BLOCK_DEFS[eyes]?.waterlogged;
    // Colonne de bulles du sable des âmes (world/bubbleColumns.js) : hauteur au-dessus du sable, 0 = hors colonne.
    const get = (this.lookup ??= (gx, gy, gz) => this.world.getBlock(gx, gy, gz));
    this.bubbleColumn = this.inLiquid && !this.inLava
      ? soulColumnDepth(get, bx, Math.floor(y + 0.3), bz) || soulColumnDepth(get, bx, Math.floor(y + 1.2), bz)
      : 0;
    this.headInLava = eyes === BLOCK.LAVE;
    // Étouffement : seulement si l'œil est vraiment dans une boîte de collision du bloc (sous une
    // dalle haute, dans l'encadrement d'une porte ouverte, contre une lanterne… on respire).
    const ey = y + this.eyeHeight;
    this.headInSolid = isSolid(eyes) && BLOCK_DEFS[eyes].layer === 'opaque'
      && pointInBoxes(collisionBoxes(eyes), this.position.x - bx, ey - Math.floor(ey), this.position.z - bz);
    // Feu (et feu des âmes) : on prend feu en le traversant.
    this.inFire = !BLOCK_DEFS[feet]?.solid && BLOCK_DEFS[feet]?.damage > 0 && BLOCK_DEFS[feet].pattern === 'fire'
      || BLOCK_DEFS[eyes]?.pattern === 'fire'
      // Feu de camp allumé : il brûle qui marche dessus.
      || (BLOCK_DEFS[feet]?.model === 'campfire' && BLOCK_DEFS[feet].state.lit !== false);
  }

  /** En véhicule : le joueur suit son siège ; s'accroupir le fait descendre. */
  ride() {
    const v = this.vehicle;
    if (v.removed || this.isAction('sneak') || this.dead) { this.dismount(); return; }
    const s = v.seat();
    this.position.set(s.x, s.y, s.z);
    this.velocity.set(0, 0, 0);
    this.fallDistance = 0;
    this.onGround = true;
    this.sprinting = false;
    this.sneaking = false;
  }

  /** Descend du véhicule : sur la berge ou à côté de la voie si possible, sinon juste au-dessus. */
  dismount() {
    const v = this.vehicle;
    if (!v) return;
    this.vehicle = null;
    if (v.rider === this) v.rider = null;
    const spot = v.exitSpot && this.world?.getBlock ? v.exitSpot((x, y, z) => this.world.getBlock(x, y, z)) : null;
    if (spot) this.position.set(spot.x, spot.y, spot.z);
    else this.position.set(v.position.x, v.position.y + v.spec.height + 0.05, v.position.z);
    this.velocity.set(0, 0, 0);
    this.fallDistance = 0;
    events.emit('vehicle:dismount', { type: v.type });
  }

  applyInput(dt) {
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const move = new THREE.Vector3();
    // Touches réglables (src/input/keybinds.js) : ZQSD en AZERTY = WASD en QWERTY par défaut.
    const goingForward = this.isAction('forward');
    if (goingForward) move.add(forward);
    if (this.isAction('back')) move.sub(forward);
    if (this.isAction('left')) move.sub(right);
    if (this.isAction('right')) move.add(right);

    if (this.gliding || this.riptide > 0) {
      // En plané (ou en vrille du trident), on file selon l'élan : ni marche, ni sprint, ni accroupi.
      this.sneaking = false; this.sprinting = false; this.climbing = false;
      return;
    }
    this.sneaking = this.isAction('sneak') && !this.flying;
    // Sprint : Ctrl maintenu en avançant (même si Ctrl a été pressé avant d'avancer), ou double appui sur avancer.
    if (goingForward && !this.sneaking && keybinds.isDown('sprint', this.keys) && (this.creative || this.vitals.canSprint)) this.sprinting = true;
    if (!goingForward || this.sneaking || (!this.creative && !this.vitals.canSprint)) this.sprinting = false;

    let speed;
    if (this.flying) speed = this.sprinting ? SPEED.flySprint : SPEED.fly;
    else if (this.inLiquid) speed = this.sprinting ? SPEED.sprint : SPEED.swim;
    else if (this.sneaking) speed = SPEED.sneak;
    else speed = this.sprinting ? SPEED.sprint : SPEED.walk;
    if (this.eating > 0 || this.drawing > 0) speed = Math.min(speed, SPEED.sneak);
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed * speedFactor(this.vitals));

    const feetDef = BLOCK_DEFS[this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + 0.1), Math.floor(this.position.z))];
    if (feetDef?.slowdown) move.multiplyScalar(feetDef.slowdown);
    // Sable des âmes : ralentit quand on marche dessus.
    const underDef = BLOCK_DEFS[this.blockUnderFeet()];
    if (this.onGround && underDef?.slowdown && underDef.solid) move.multiplyScalar(underDef.slowdown);
    const groundDef = BLOCK_DEFS[this.blockUnderFeet()];
    const slippery = this.onGround && groundDef?.slipperiness;
    const control = this.flying ? 10 : slippery ? 2.5 : this.onGround ? 20 : this.inLiquid ? 8 : 5;
    const k = Math.min(1, control * dt);
    this.velocity.x += (move.x - this.velocity.x) * k;
    this.velocity.z += (move.z - this.velocity.z) * k;

    // Rampes de fer (gameplay/rampes.js) : on enlace la barre et on glisse, sans jamais remonter.
    this.updatePole(dt, move);
    // Échelles et lianes : on grimpe en avançant contre elles, on descend lentement sinon.
    this.climbing = !this.pole && !this.flying && !!(feetDef?.climbable || BLOCK_DEFS[this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + 1), Math.floor(this.position.z))]?.climbable);
    if (this.climbing) {
      this.fallDistance = 0;
      if (move.lengthSq() > 0 || this.isAction('jump')) this.velocity.y = 2.35;
      else if (this.sneaking) this.velocity.y = 0;
      else this.velocity.y = Math.max(this.velocity.y, -2.35);
    }
    if (this.flying) {
      let vy = 0;
      if (this.isAction('jump')) vy += speed * 0.75;
      if (this.isAction('sneak')) vy -= speed * 0.75;
      this.velocity.y += (vy - this.velocity.y) * k;
    } else if (this.isAction('jump')) {
      if (this.inLiquid) { if (!(this.bubbleColumn > 0)) this.velocity.y = Math.min(this.velocity.y + 16 * dt, 4); }
      else if (this.onGround) {
        this.velocity.y = JUMP_SPEED * jumpFactor(this.vitals);
        this.onGround = false;
        events.emit('player:jump', { x: this.position.x, y: this.position.y, z: this.position.z });
        this.vitals.addExhaustion(this.sprinting ? 0.2 : 0.05);
        if (this.sprinting) { // élan du saut en sprint (~7,1 m/s)
          this.velocity.x += forward.x * 1.5;
          this.velocity.z += forward.z * 1.5;
        }
      }
    }
  }

  /**
   * Rampe de fer : s'agripper (en tombant ou en marchant dans la colonne), glisser, freiner accroupi,
   * lâcher d'un saut. `this.pole` = { x, z, bottom, top, speed, time } pendant la glissade, sinon null.
   */
  updatePole(dt, move) {
    this.poleRegrip = Math.max(0, (this.poleRegrip ?? 0) - dt);
    const was = this.pole;
    const grip = this.flying || this.vehicle || this.inLiquid || this.dead || this.poleRegrip > 0
      ? null : poleGrip(this.world, this.position);
    // On ne s'agrippe pas en montant (saut au pied de la barre) : on attend de retomber.
    const sliding = grip && !(this.onGround && !was) && (was || this.velocity.y <= 0.5);
    if (!sliding) {
      if (was) {
        this.pole = null;
        if (!this.onGround) events.emit('pole:release', { x: was.x, y: this.position.y, z: was.z, speed: was.speed });
      }
      return;
    }
    if (was && this.isAction('jump')) {
      // Lâcher : petite poussée vers l'arrière, on retombe librement.
      this.pole = null;
      this.poleRegrip = POLE_REGRIP;
      this.velocity.x = Math.sin(this.yaw) * 3.2;
      this.velocity.z = Math.cos(this.yaw) * 3.2;
      this.velocity.y = Math.min(this.velocity.y, 0);
      events.emit('pole:release', { x: was.x, y: this.position.y, z: was.z, speed: was.speed, jump: true });
      return;
    }
    this.velocity.y = slideVelocity(this.velocity.y, dt, this.sneaking);
    // Le corps se cale derrière la barre, face à elle : tourner la tête fait tourner autour.
    const hug = hugPoint(grip, this.yaw);
    const k = was ? 14 : 22;
    this.velocity.x = (hug.x - this.position.x) * k + move.x * 0.15;
    this.velocity.z = (hug.z - this.position.z) * k + move.z * 0.15;
    this.sprinting = false;
    this.fallDistance = 0;
    this.climbing = false;
    const speed = -this.velocity.y;
    this.pole = { x: grip.x, z: grip.z, bottom: grip.bottom, top: grip.top, speed, time: (was?.time ?? 0) + dt, braking: this.sneaking };
    if (!was) events.emit('pole:grab', { x: grip.x, y: this.position.y, z: grip.z, speed, bottom: grip.bottom });
  }

  applyPhysics(dt) {
    if (this.gliding) {
      this.boostTime = Math.max(0, (this.boostTime ?? 0) - dt);
      glideStep(this.velocity, this.yaw, this.pitch, dt, this.boostTime > 0);
    } else if (!this.flying && !this.pole) {
      if (this.bubbleColumn > 0) {
        // Les bulles portent vers la surface ; accroupi, on se laisse monter doucement.
        this.velocity.y = columnLift(this.velocity.y, dt, this.sneaking ? COLUMN_RISE_SNEAK : COLUMN_RISE);
      } else if (this.inLiquid) {
        this.velocity.y = Math.max(this.velocity.y - 6 * dt, -3.5);
      } else {
        this.velocity.y -= GRAVITY * dt;
        this.velocity.y *= Math.pow(AIR_DRAG_PER_TICK, dt * 20);
      }
      // Lévitation (projectile du clapet) : on monte doucement, sans pouvoir redescendre.
      if (this.vitals.hasEffect('levitation')) this.velocity.y += (1.8 - this.velocity.y) * Math.min(1, dt * 6);
      // Plume (lot 10) : on descend en planant, sans jamais se faire mal en tombant.
      else if (this.vitals.hasEffect('plume') && !this.inLiquid && this.velocity.y < -PLUME_FALL) this.velocity.y = -PLUME_FALL;
    }

    const before = this.position.clone();
    const wasOnGround = this.onGround;
    const fallSpeed = this.velocity.y; // avant la collision (rebond sur le bloc de slime)
    const hBefore = Math.hypot(this.velocity.x, this.velocity.z); // choc des élytres contre un mur
    this.onGround = false;
    // Ordre du cahier des charges : Y puis X puis Z.
    this.moveAxis('y', this.velocity.y * dt, wasOnGround);
    this.moveAxis('x', this.velocity.x * dt, wasOnGround);
    this.moveAxis('z', this.velocity.z * dt, wasOnGround);
    if (this.flying && this.onGround) this.flying = false;
    if (this.gliding) this.updateGliding(dt, before, hBefore);

    // Épuisement (§7.2) : sprint 0,1 / m, nage 0,01 / m.
    const horiz = Math.hypot(this.position.x - before.x, this.position.z - before.z);
    if (this.sprinting && !this.flying) this.vitals.addExhaustion(0.1 * horiz);
    else if (this.inLiquid) this.vitals.addExhaustion(0.01 * horiz);

    // Dégâts de chute : 1 PV par bloc au-delà de 3 ; l'eau et le vol annulent.
    const dy = this.position.y - before.y;
    if (this.flying || this.inLiquid || this.creative || this.pole || this.vitals.hasEffect('plume')) this.fallDistance = 0;
    // Arrivée en bas de la rampe : le joueur lâche la barre et l'atterrissage a sa propre animation.
    if (this.pole && this.onGround) {
      const p = this.pole;
      this.pole = null;
      this.poleRegrip = 0.15;
      events.emit('pole:land', { x: p.x, y: this.position.y, z: p.z, speed: p.speed, num: this.blockUnderFeet() });
    }
    else if (this.gliding || this.glideLanding) {
      this.fallDistance = this.creative || this.inLiquid ? 0 : fallFromSpeed(fallSpeed);
      this.glideLanding = false;
    }
    else if (dy < 0) this.fallDistance -= dy;
    if (this.onGround && !wasOnGround) {
      events.emit('player:land', { x: this.position.x, y: this.position.y, z: this.position.z,
        num: this.blockUnderFeet(), fall: this.fallDistance });
      // Bloc de slime : on rebondit (sauf accroupi), sans dégâts de chute.
      if (!this.sneaking && fallSpeed < -1.5 && BLOCK_DEFS[this.blockUnderFeet()]?.bounce) {
        this.velocity.y = -fallSpeed * 0.85;
        this.onGround = false;
        this.fallDistance = 0;
      } else if (this.sneaking && BLOCK_DEFS[this.blockUnderFeet()]?.bounce) this.fallDistance = 0;
    }
    // Pas : un événement tous les ~1,7 bloc parcourus au sol.
    if (this.onGround && horiz > 0) {
      this.stepDistance = (this.stepDistance ?? 0) + horiz;
      if (this.stepDistance > (this.sprinting ? 2.1 : 1.7)) {
        this.stepDistance = 0;
        events.emit('player:step', { x: this.position.x, y: this.position.y, z: this.position.z,
          num: this.blockUnderFeet(), sprint: this.sprinting });
      }
    }
    if (this.onGround) {
      const dmg = Math.ceil(this.fallDistance - 3);
      if (dmg > 0) {
        this.lastFallBlocks = Math.round(this.fallDistance);
        this.damage(dmg, { source: 'chute' });
      }
      this.fallDistance = 0;
    }

    if (this.position.y < MIN_Y - 128) {
      // Filet de sécurité (Créatif, ou mort ratée) : retour au point de réapparition.
      this.respawnPosition();
    }
  }

  /** Déploie les élytres. */
  startGliding() {
    this.gliding = true;
    this.glideTime = 0;
    this.sprinting = false;
    events.emit('elytres:open', { x: this.position.x, y: this.position.y, z: this.position.z, player: this });
  }

  /** Replie les élytres (`reason` : 'ground', 'water', 'worn', 'vehicle'…). */
  stopGliding(reason = 'ground') {
    if (!this.gliding) return;
    this.gliding = false;
    this.boostTime = 0;
    events.emit('elytres:close', { x: this.position.x, y: this.position.y, z: this.position.z, reason, speed: Math.hypot(this.velocity.x, this.velocity.y, this.velocity.z) });
  }

  /** Pendant le plané : usure, choc contre un mur, atterrissage. */
  updateGliding(dt, before, wanted) {
    this.glideTime = (this.glideTime ?? 0) + dt;
    const moved = Math.hypot(this.position.x - before.x, this.position.z - before.z) / dt;
    if (wanted - moved > 8) {
      const dmg = wallDamage(wanted - moved);
      if (dmg > 0 && !this.creative) this.damage(dmg, { source: 'chute' });
      events.emit('elytres:crash', { x: this.position.x, y: this.position.y, z: this.position.z, speed: wanted });
    }
    if (this.onGround) { this.glideLanding = true; this.stopGliding('ground'); return; }
    if (this.inLiquid) { this.stopGliding('water'); return; }
    if (this.flying || this.vehicle || this.pole) { this.stopGliding('other'); return; }
    if (!wearElytra(this, dt)) this.stopGliding('worn');
  }

  /** Boîte du joueur [minX, minY, minZ, maxX, maxY, maxZ] (à une position donnée). */
  aabb(p = this.position) {
    const h = this.width / 2;
    return [p.x - h, p.y, p.z - h, p.x + h, p.y + this.height, p.z + h];
  }

  /** Boîtes de collision des blocs qui touchent la zone donnée (coordonnées monde). */
  boxesIn(minX, minY, minZ, maxX, maxY, maxZ) {
    const out = [];
    // Une case plus bas : les barrières et murets dépassent de 0,5 bloc vers le haut.
    for (let x = Math.floor(minX); x <= Math.floor(maxX); x++)
      for (let y = Math.floor(minY) - 1; y <= Math.floor(maxY); y++)
        for (let z = Math.floor(minZ); z <= Math.floor(maxZ); z++) {
          const num = this.world.getBlock(x, y, z);
          if (!num) continue;
          for (const b of collisionBoxes(num)) out.push([x + b[0], y + b[1], z + b[2], x + b[3], y + b[4], z + b[5]]);
        }
    return out;
  }

  /**
   * Déplacement sur un axe par balayage contre les boîtes (§7.5 : Y puis X puis Z).
   * Retourne la distance réellement parcourue.
   */
  sweep(axis, delta) {
    if (delta === 0) return 0;
    const ai = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    const a = this.aabb();
    const lo = [...a.slice(0, 3)], hi = [...a.slice(3)];
    if (delta > 0) hi[ai] += delta; else lo[ai] += delta;
    const EPS = 1e-7;
    let d = delta;
    for (const b of this.boxesIn(lo[0], lo[1], lo[2], hi[0], hi[1], hi[2])) {
      // Les deux autres axes doivent se chevaucher strictement.
      let overlap = true;
      for (let k = 0; k < 3; k++) {
        if (k === ai) continue;
        if (b[k + 3] <= a[k] + EPS || b[k] >= a[k + 3] - EPS) { overlap = false; break; }
      }
      if (!overlap) continue;
      if (d > 0 && b[ai] >= a[ai + 3] - EPS) d = Math.min(d, b[ai] - a[ai + 3]);
      else if (d < 0 && b[ai + 3] <= a[ai] + EPS) d = Math.max(d, b[ai + 3] - a[ai]);
    }
    this.position[axis] += d;
    return d;
  }

  moveAxis(axis, delta, wasOnGround) {
    if (delta === 0) return;
    const start = this.position.clone();
    const moved = this.sweep(axis, delta);
    const blocked = Math.abs(moved - delta) > 1e-6;

    if (axis === 'y') {
      if (blocked) {
        if (delta < 0) this.onGround = true;
        this.velocity.y = 0;
      }
      return;
    }

    // Montée automatique des marches basses (≤ 0,6 bloc : dalles, escaliers, chemins).
    if (blocked && wasOnGround) {
      const after = this.position.clone();
      this.position.copy(start);
      const up = this.sweep('y', STEP_HEIGHT);
      const moved2 = this.sweep(axis, delta);
      if (Math.abs(moved2) > Math.abs(moved) + 1e-4) {
        this.sweep('y', -up);
        return;
      }
      this.position.copy(after);
    }

    // Accroupi : on ne tombe pas du bord.
    if (this.sneaking && wasOnGround && !this.hasGroundBelow()) {
      this.position.copy(start);
      this.velocity[axis] = 0;
      return;
    }
    if (blocked) {
      this.velocity[axis] = 0;
      // Dans l'eau contre un bord : petite poussée vers le haut pour se hisser sur la berge
      // (sinon on reste à flotter sous le niveau du bloc voisin sans jamais pouvoir monter dessus).
      if (this.inLiquid && !this.flying) this.velocity.y = Math.max(this.velocity.y, WATER_CLIMB_SPEED);
    }
  }

  /** Bloc sur lequel le joueur se tient (pour le son des pas). */
  blockUnderFeet() {
    const p = this.position;
    return this.world.getBlock(Math.floor(p.x), Math.floor(p.y - 0.05), Math.floor(p.z));
  }

  collidesAt(y) {
    const saved = this.position.y;
    this.position.y = y;
    const c = this.collides();
    this.position.y = saved;
    return c;
  }

  collides() {
    const a = this.aabb();
    const EPS = 1e-7;
    for (const b of this.boxesIn(...a)) {
      if (b[0] < a[3] - EPS && b[3] > a[0] + EPS && b[1] < a[4] - EPS && b[4] > a[1] + EPS && b[2] < a[5] - EPS && b[5] > a[2] + EPS) return true;
    }
    return false;
  }

  hasGroundBelow() {
    const a = this.aabb();
    const EPS = 1e-7;
    for (const b of this.boxesIn(a[0] + 0.05, a[1] - 0.1, a[2] + 0.05, a[3] - 0.05, a[1], a[5] - 0.05)) {
      if (b[0] < a[3] - 0.05 && b[3] > a[0] + 0.05 && b[2] < a[5] - 0.05 && b[5] > a[2] + 0.05 && b[4] >= a[1] - 0.1 && b[4] <= a[1] + EPS) return true;
    }
    return false;
  }

  updateCamera() {
    const eye = this.dead ? 0.3 : this.sneaking ? this.eyeHeight - 0.15 : this.eyeHeight;
    this.eye.set(this.position.x, this.position.y + eye, this.position.z);
    this.camera.position.copy(this.eye);
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotateY(this.yaw);
    this.camera.rotateX(this.pitch);
    if (this.dead) this.camera.rotateZ(0.6);
  }

  /** Direction du regard (indépendante de la caméra, qui peut être derrière ou devant le joueur). */
  get lookDir() {
    const c = Math.cos(this.pitch);
    return new THREE.Vector3(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }

  updateTarget() {
    this.target = raycastVoxels(this.world, this.eye, this.lookDir, this.reach);
    if (this.target) {
      // Contour de toute la forme visée (escalier entier, barrière et ses traverses, enclume…), pas
      // seulement de la boîte touchée par le rayon.
      const p = this.target.pos;
      const boxes = this.target.boxes?.length ? this.target.boxes : [this.target.box ?? [0, 0, 0, 1, 1, 1]];
      this.highlight.geometry = outlineGeometry(this.target.id, boxes);
      this.highlight.visible = true;
      this.highlight.position.set(p.x, p.y, p.z);
      const u = unionBox(boxes);
      this.targetBounds = u;
      this.crackCenter.set(p.x + (u[0] + u[3]) / 2, p.y + (u[1] + u[4]) / 2, p.z + (u[2] + u[5]) / 2);
    } else {
      this.highlight.visible = false;
    }
  }

  // --- Actions ---------------------------------------------------------------

  onLeftPress() {
    this.mouse.left = true;
    this.actionCooldown = 0;
    // Une créature plus proche que le bloc visé : on frappe.
    const hit = this.entities?.pickEntity(this.eye, this.lookDir, ATTACK_REACH + (this.heldItem?.tool?.reach ?? 0));
    if (hit && (!this.target || hit.distance < this.target.distance)) {
      this.attackEntity(hit.entity);
      this.mouse.left = false;
      return;
    }
    if (!this.target) events.emit('player:swing', {}); // coup dans le vide : le bras bouge quand même
    if (this.creative) this.breakTarget();
  }

  onRightPress() {
    // Créature visée plus proche que le bloc : nourrir, tondre, apprivoiser…
    const hit = this.entities?.pickEntity(this.eye, this.lookDir, ATTACK_REACH);
    if (hit && (!this.target || hit.distance < this.target.distance)
      && this.entities.interact?.(hit.entity, this)) return;
    const tg = this.target;
    // Blocs utilisables (sauf accroupi, pour pouvoir poser contre).
    if (tg && !this.sneaking) {
      if (useBlock({ world: this.world, player: this, x: tg.pos.x, y: tg.pos.y, z: tg.pos.z, num: tg.id })) return;
      if (BLOCK_DEFS[tg.id].key === 'etabli') {
        this.onOpenScreen('etabli');
        events.emit('workbench:open', { x: tg.pos.x, y: tg.pos.y, z: tg.pos.z, num: tg.id, world: this.world });
        return;
      }
      // Tailleur de pierre, meule, enclume, table de forge (src/gameplay/stations.js).
      const station = stationOf(tg.id);
      if (station) { this.onOpenScreen(station, { x: tg.pos.x, y: tg.pos.y, z: tg.pos.z }); return; }
      if (CONTAINER_TYPES[tg.id] && !NO_SCREEN.has(CONTAINER_TYPES[tg.id]) && this.blockEntities) {
        let be = this.blockEntities.ensure(tg.pos.x, tg.pos.y, tg.pos.z, tg.id);
        const halves = this.doubleChestHalves(tg.pos, tg.id, be);
        if (halves) be = doubleChest(halves, BLOCK_DEFS[tg.id].key);
        this.onOpenScreen(be.type, be);
        events.emit('container:open', { x: tg.pos.x, y: tg.pos.y, z: tg.pos.z, num: tg.id, be, halves, world: this.world });
        return;
      }
    }
    const item = this.heldItem;
    if (!item) return;
    // Canne à pêche, arrosoir, fiole… (src/gameplay/itemUse.js)
    if (useItem({ player: this, item, target: tg })) return;
    if (item.kind === 'bucket') { this.useBucket(item); return; }
    if (item.spawns) { this.useSpawnEgg(item); return; }
    if (item.kind === 'potion') { this.eating = 0.0001; return; }
    if (item.kind === 'food') {
      if (this.creative || this.vitals.hunger < 20 || item.food?.alwaysEdible) this.eating = 0.0001;
      return;
    }
    if (item.tool?.type === 'houe' && tg && (tg.id === BLOCK.TERRE || tg.id === BLOCK.BLOC_HERBE)
      && this.world.getBlock(tg.pos.x, tg.pos.y + 1, tg.pos.z) === BLOCK.AIR) {
      this.world.setBlock(tg.pos.x, tg.pos.y, tg.pos.z, BLOCK.TERRE_LABOUREE);
      this.useDurability(this.selected, 1);
      return;
    }
    if (item.kind === 'block') this.placeBlock();
    else if (item.plants) this.placeBlock(BLOCK[item.plants.toUpperCase()]); // graines, carottes…
  }

  updateActions(dt) {
    this.actionCooldown -= dt;
    this.crack.visible = false;
    this.crackArea.visible = false;
    updateDrawing(this, dt);
    updateTrident(this, dt);

    // Manger ou boire : maintenir le clic droit 1,6 s.
    if (this.eating > 0) {
      const item = this.heldItem;
      if (!this.mouse.right || (item?.kind !== 'food' && item?.kind !== 'potion')) this.eating = 0;
      else {
        this.eating += dt;
        if (this.eating >= (item.kind === 'potion' ? DRINK_TIME : EAT_TIME)) {
          if (item.kind === 'potion') {
            const empty = drinkPotion(this.vitals, item.key);
            events.emit('player:drink', { id: item.key });
            if (!this.creative) this.inventory.set(this.selected, empty);
          } else {
            this.vitals.eat(item.food);
            events.emit('player:eat', { id: item.key });
            if (!this.creative) {
              this.inventory.removeFrom(this.selected, 1);
              // Soupes : le bol revient.
              if (item.food.returns && this.inventory.add(item.food.returns, 1) > 0) {
                this.spawnDrop(this.position.x, this.position.y + 1, this.position.z, { id: item.food.returns, count: 1 });
              }
            }
          }
          this.eating = 0;
        }
      }
    }

    // Maintenir le clic droit avec un bloc en main : pose en continu.
    if (this.mouse.right && !this.mouse.left) {
      const item = this.heldItem;
      if (item && (item.kind === 'block' || item.plants)) {
        this.placeRepeat -= dt;
        if (this.placeRepeat <= 0) {
          this.placeRepeat = PLACE_REPEAT;
          if (item.kind === 'block') this.placeBlock();
          else this.placeBlock(BLOCK[item.plants.toUpperCase()]);
        }
      }
    }

    if (!this.mouse.left || !this.target) return;

    if (this.creative) {
      if (this.actionCooldown <= 0) this.breakTarget();
      return;
    }

    // Survie : temps de minage selon dureté et outil (§4.3).
    const held = this.heldItem;
    const rightTool = !!held?.tool && (held.tool.mines ?? held.tool.type) === BLOCK_DEFS[this.target.id]?.tool;
    const time = breakTime(this.target.id, held) / miningMultiplier(this.selectedStack, rightTool)
      * (this.vitals.hasEffect('fatigue') ? 3.3 : 1) // malédiction du grand veilleur
      / hasteFactor(this.vitals); // célérité de la balise
    if (!Number.isFinite(time)) return;
    const key = this.target.pos.toArray().join(',');
    if (this.mining.key !== key) this.mining = { key, progress: 0 };
    this.mining.progress += time > 0 ? dt / time : 1;
    this.mining.hitTimer = (this.mining.hitTimer ?? 0) + dt;
    if (this.mining.hitTimer > 0.25) {
      this.mining.hitTimer = 0;
      const tp = this.target.pos;
      events.emit('block:hit', { x: tp.x, y: tp.y, z: tp.z, num: this.target.id, progress: this.mining.progress });
    }
    this.crack.visible = true;
    // Le voile de casse épouse la forme visée (une dalle, un bambou…), pas un cube plein décalé.
    const u = this.targetBounds ?? [0, 0, 0, 1, 1, 1];
    this.crack.position.copy(this.crackCenter);
    this.crack.material.opacity = 0.15 + 0.5 * Math.min(1, this.mining.progress);
    this.crack.scale.set((u[3] - u[0]) * 1.004, (u[4] - u[1]) * 1.004, (u[5] - u[2]) * 1.004);
    if (isHammer(held)) this.showCrackSquare(key, held);
    if (this.mining.progress >= 1) {
      this.breakTarget();
      this.mining = { key: null, progress: 0 };
      if (time === 0) this.mouse.left = false; // pas de casse en rafale des blocs instantanés
    }
  }

  /** Voisins que le marteau tenu emporterait avec le bloc visé (vide sans marteau). */
  hammerSquare() {
    const tg = this.target;
    if (!tg) return [];
    return hammerTargets(this.world, tg.pos, tg.normal, this.world.getBlock(tg.pos.x, tg.pos.y, tg.pos.z), this.heldItem, { sneaking: this.sneaking });
  }

  /** Voile de casse sur les voisins du carré (recalculé quand la cible ou la posture change). */
  showCrackSquare(key, held) {
    const sq = this.crackSquare;
    const k = `${key}|${this.target.normal.x},${this.target.normal.y},${this.target.normal.z}|${this.sneaking ? 1 : 0}|${held.key}`;
    if (sq.key !== k) { sq.key = k; sq.cells = this.hammerSquare(); }
    const kids = this.crackArea.children;
    for (let i = 0; i < kids.length; i++) {
      const c = sq.cells[i];
      kids[i].visible = !!c;
      if (c) kids[i].position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5);
    }
    this.crackArea.visible = sq.cells.length > 0;
  }

  breakTarget() {
    if (!this.target) return;
    const p = this.target.pos;
    const id = this.world.getBlock(p.x, p.y, p.z);
    // Marteau : le carré autour est lu avant que le bloc visé ne disparaisse.
    const held = this.heldItem;
    const square = this.hammerSquare();
    const normal = { x: this.target.normal.x, y: this.target.normal.y, z: this.target.normal.z };
    if (!this.breakBlockAt(p, id)) return;
    if (!square.length) return;
    // Les voisins partent un par un ; le marteau peut se briser en route (plus d'outil, plus de casse).
    const broken = [];
    for (const c of square) {
      if (this.heldItem !== held) break;
      if (this.world.getBlock(c.x, c.y, c.z) !== c.num) continue; // déjà parti (chute, réaction…)
      if (this.breakBlockAt(c, c.num, { hammer: true })) broken.push(c);
    }
    events.emit('hammer:smash', {
      x: p.x, y: p.y, z: p.z, num: id, normal, blocks: broken, tier: held.tool.tier,
      color: held.icon?.color, world: this.world,
    });
  }

  /**
   * Casse le bloc `id` en `p` comme un coup du joueur : butin, contenu, usure de l'outil. Retourne
   * false si rien n'a cassé. `hammer` : voisin emporté par un marteau (pas de geste en plus).
   */
  breakBlockAt(p, id, { hammer = false } = {}) {
    if (!this.creative && BLOCK_DEFS[id].hardness < 0) return false;
    if (!hammer) events.emit('player:swing', {});
    if (p.y === MIN_Y) return false; // on garde le fond du monde intact
    if (!this.world.setBlock(p.x, p.y, p.z, BLOCK.AIR)) return false;
    this.actionCooldown = CREATIVE_REPEAT;
    events.emit('block:break', { x: p.x, y: p.y, z: p.z, num: id, by: 'player', world: this.world, ...(hammer ? { hammer: true } : {}) });
    blockBroken({ world: this.world, player: this, x: p.x, y: p.y, z: p.z, num: id });
    // Bûche d'un tronc cassée à la hache : tout ce qui est au-dessus tombe (gameplay/abattage.js, render/treeFall.js).
    fellTree(this, p.x, p.y, p.z, id);

    // Malle de voyage : elle part avec tout son contenu, dans un seul objet.
    if (BLOCK_DEFS[id]?.keepsContents) {
      const contents = this.blockEntities?.remove(p.x, p.y, p.z, id) ?? [];
      if (!this.creative || contents.length) {
        this.spawnDrop(p.x + 0.5, p.y + 0.5, p.z + 0.5, { id: BLOCK_DEFS[id].key, count: 1, ...(contents.length ? { contents } : {}) });
      }
      return true;
    }
    // Bannière à motifs : ses couches suivent l'objet lâché.
    const layers = CONTAINER_TYPES[id] === 'banniere' ? this.blockEntities?.get(p.x, p.y, p.z)?.banner : null;
    // Contenu des coffres et fourneaux.
    if (this.blockEntities && CONTAINER_TYPES[id]) {
      for (const stack of this.blockEntities.remove(p.x, p.y, p.z, id)) this.spawnDrop(p.x + 0.5, p.y + 0.5, p.z + 0.5, stack);
    }
    if (this.creative) return true;

    const held = this.heldItem;
    const drops = fortuneDrops(harvestDrops(id, held, this.selectedStack), BLOCK_DEFS[id].key, this.selectedStack);
    if (layers?.length) for (const st of drops) if (st.id === BLOCK_DEFS[id].key) st.banner = layers.map((l) => ({ ...l }));
    for (const stack of drops) this.spawnDrop(p.x + 0.5, p.y + 0.5, p.z + 0.5, stack);
    if (drops.length) events.emit('block:harvested', { x: p.x, y: p.y, z: p.z, num: id, key: BLOCK_DEFS[id].key });
    this.vitals.addExhaustion(0.005);
    if (held?.tool && BLOCK_DEFS[id].hardness > 0) this.useDurability(this.selected, held.tool.type === 'epee' ? 2 : 1);
    return true;
  }

  /** Pose le bloc tenu (ou `block`) contre la face visée, selon les règles de pose du bloc. */
  /**
   * Œuf d'apparition : la créature apparaît sur la face visée (posée dessus, à côté, ou suspendue dessous).
   * Viser une plante ou une couche de neige la fait apparaître à sa place.
   */
  useSpawnEgg(item) {
    const tg = this.target;
    if (!tg || !this.entities?.spawnFromEgg) return null;
    const box = tg.box ?? [0, 0, 0, 1, 1, 1];
    const n = BLOCK_DEFS[tg.id]?.replaceable ? { x: 0, y: 1, z: 0 } : tg.normal;
    let y = tg.pos.y + (BLOCK_DEFS[tg.id]?.replaceable ? 0 : box[4]);
    if (n.y < 0) y = tg.pos.y + box[1] - (SPECIES[item.spawns]?.height ?? 1);
    else if (n.y === 0) y = tg.pos.y;
    const x = tg.pos.x + 0.5 + (n.y === 0 ? n.x : 0);
    const z = tg.pos.z + 0.5 + (n.y === 0 ? n.z : 0);
    return this.entities.spawnFromEgg(item.spawns, x, y, z, this);
  }

  placeBlock(block = this.selectedBlock) {
    const tg = this.target;
    if (!tg || block === null || block === undefined) return;
    // Viser une plante ou une couche de neige la remplace au lieu de poser à côté.
    const replaceTarget = BLOCK_DEFS[tg.id].replaceable;
    const p = replaceTarget ? tg.pos.clone() : tg.pos.clone().add(tg.normal);
    if (p.y < MIN_Y || p.y > MAX_Y) return;
    const ctx = {
      world: this.world, player: this, num: block, x: p.x, y: p.y, z: p.z,
      face: { x: tg.normal.x, y: tg.normal.y, z: tg.normal.z },
      hit: tg.hit ?? { x: 0.5, y: 0.5, z: 0.5 }, yaw: this.yaw,
      target: { x: tg.pos.x, y: tg.pos.y, z: tg.pos.z, num: tg.id },
    };
    const writes = placementFor(ctx);
    if (!writes || !writes.length) return;
    const a = this.aabb();
    for (const w of writes) {
      if (w.y < MIN_Y || w.y > MAX_Y) return;
      // Changement d'état d'un bloc déjà là (moitié d'un grand coffre) : rien à remplacer.
      if (w.restate) continue;
      const existing = this.world.getBlock(w.x, w.y, w.z);
      if (existing !== BLOCK.AIR && !isLiquid(existing) && !BLOCK_DEFS[existing].replaceable) return;
      for (const b of collisionBoxes(w.num)) {
        if (w.x + b[0] < a[3] && w.x + b[3] > a[0] && w.y + b[1] < a[4] && w.y + b[4] > a[1] && w.z + b[2] < a[5] && w.z + b[5] > a[2]) return;
      }
    }
    for (const w of writes) if (!this.world.setBlock(w.x, w.y, w.z, w.num)) return;
    for (const w of writes) if (!w.restate) events.emit('block:place', { x: w.x, y: w.y, z: w.z, num: w.num, by: 'player', world: this.world });
    if (this.blockEntities && CONTAINER_TYPES[block]) {
      const be = this.blockEntities.ensure(p.x, p.y, p.z, block, { placed: true });
      const packed = this.selectedStack?.contents;
      if (packed && be?.slots) packed.forEach((st, i) => { if (i < be.slots.length) be.slots[i] = st ? { ...st } : null; });
      if (be?.type === 'banniere') {
        be.banner = (this.selectedStack?.banner ?? []).map((l) => ({ ...l }));
        if (be.banner.length) events.emit('banner:place', { x: p.x, y: p.y, z: p.z, layers: be.banner });
      }
    }
    if (!this.creative) this.inventory.removeFrom(this.selected, 1);
  }

  /**
   * Seau (§9) : un seau plein pose sa source devant le bloc visé ; un seau vide récupère
   * la source d'eau ou de lave visée. Les liquides ne s'écoulent pas encore.
   */
  useBucket(item) {
    // Dans ᾍδης, l'eau s'évapore aussitôt (cahier des charges §3.6).
    if (item.places === 'eau' && this.world.dimension?.waterEvaporates && this.target) {
      const p = this.target.pos.clone().add(this.target.normal);
      events.emit('water:evaporate', { x: p.x + 0.5, y: p.y + 0.5, z: p.z + 0.5 });
      if (!this.creative) this.inventory.set(this.selected, { id: 'seau', count: 1 });
      return;
    }
    if (item.places) {
      const tg = this.target;
      if (!tg) return;
      const p = tg.pos.clone().add(tg.normal);
      if (p.y < MIN_Y || p.y > MAX_Y) return;
      const existing = this.world.getBlock(p.x, p.y, p.z);
      if (existing !== BLOCK.AIR && !isLiquid(existing)) return;
      if (!this.world.setBlock(p.x, p.y, p.z, BLOCK[item.places.toUpperCase()])) return;
      if (!this.creative) this.inventory.set(this.selected, { id: 'seau', count: 1 });
      return;
    }
    const hit = raycastVoxels(this.world, this.eye, this.lookDir, this.reach, true);
    if (!hit || !isLiquid(hit.id)) return;
    this.world.setBlock(hit.pos.x, hit.pos.y, hit.pos.z, BLOCK.AIR);
    const full = hit.id === BLOCK.LAVE ? 'seau_lave' : 'seau_eau';
    if (this.creative) return;
    const s = this.selectedStack;
    if (s.count <= 1) this.inventory.set(this.selected, { id: full, count: 1 });
    else {
      this.inventory.removeFrom(this.selected, 1);
      const left = this.inventory.add(full, 1);
      if (left) this.spawnDrop(this.position.x, this.position.y + 1, this.position.z, { id: full, count: 1 });
    }
  }

  /** Coup porté à une créature : dégâts selon l'arme et la recharge, critique en chute (§5.3). */
  attackEntity(entity) {
    events.emit('player:swing', { hit: true }); // l'arme marque l'impact (vues du joueur)
    const held = this.heldItem;
    const charge = this.attackCharge;
    const base = Math.max(0.5, (held?.tool?.damage ?? HAND.damage) + bonusDamage(this.selectedStack) + strengthBonus(this.vitals));
    let damage = base * (0.2 + 0.8 * charge * charge);
    const critical = charge > 0.9 && this.velocity.y < 0 && !this.onGround && !this.inLiquid && !this.flying;
    if (critical) damage *= 1.5;
    // Masse : coup écrasant après une chute (src/gameplay/masse.js).
    if (isSmash(this) && entity.alive !== false && entity.position) damage += smash(this, entity, this.entities?.mobs ?? []);
    const dir = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    if (this.sprinting && charge > 0.9) dir.multiplyScalar(1.6);
    this.entities.attack(entity, damage, dir, { critical });
    this.lastAttack = this.clock;
    this.vitals.addExhaustion(0.1);
    if (held?.tool && !this.creative) this.useDurability(this.selected, ['epee', 'trident', 'masse'].includes(held.tool.type) ? 1 : 2);
  }

  /** Use l'outil de la case i ; il se brise à 0 de durabilité (§5.7). */
  useDurability(i, amount) {
    if (this.creative) return;
    const s = this.inventory.get(i);
    const max = s ? maxDurability(s.id) : 0;
    if (!max) return;
    if (ignoresWear(s)) return; // Solidité
    s.damage = (s.damage ?? 0) + amount;
    if (s.damage >= max) this.inventory.set(i, null);
    else this.inventory.changed();
  }

  /** Clic molette : sélectionne le bloc visé dans la barre ; en Créatif, le crée s'il manque. */
  pickBlock() {
    if (!this.target) return;
    const key = itemKeyForBlock(this.target.id);
    if (!key) return;
    for (let i = 0; i < 9; i++) if (this.inventory.get(i)?.id === key) { this.selectSlot(i); return; }
    if (this.creative) this.inventory.set(this.selected, { id: key, count: 64 });
  }

  dropSelected(all) {
    const s = this.selectedStack;
    if (!s) return;
    const n = all ? s.count : 1;
    const stack = { ...(stackExtra(s) ?? {}), id: s.id, count: n, ...(s.damage ? { damage: s.damage } : {}), ...(s.ench ? { ench: s.ench } : {}) };
    this.inventory.removeFrom(this.selected, n);
    const eye = this.eye;
    const dir = this.lookDir;
    this.spawnDrop(eye.x + dir.x * 0.4, eye.y - 0.3, eye.z + dir.z * 0.4, stack, {
      velocity: new THREE.Vector3(dir.x * 6, dir.y * 6 + 2, dir.z * 6), pickupDelay: 2,
    });
  }

  /** Fait apparaître un objet au sol (ou directement dans l'inventaire sans gestionnaire d'entités). */
  spawnDrop(x, y, z, stack, opts) {
    if (this.entities) this.entities.spawnItem(x, y, z, stack, opts);
    else this.inventory.add(stack.id, stack.count, stack.damage ?? 0, stack.ench, stackExtra(stack));
  }

  // --- Vie ---------------------------------------------------------------------

  /** API pour les créatures et l'environnement (§7.3). Retourne true si les dégâts sont appliqués. */
  /** Bouclier tenu et levé (clic droit maintenu). */
  get blocking() {
    return !!this.mouse?.right && this.heldItem?.kind === 'shield';
  }

  /** Points d'armure et robustesse portés. */
  get armorStats() {
    return armorStats(this.armor.slots);
  }

  damage(amount, { source = 'mob', knockback = null } = {}) {
    if (this.creative || this.dead) return false;
    // Difficulté (§7.3) : les créatures frappent plus ou moins fort.
    if (source === 'mob' || source === 'projectile') {
      if (this.difficulty === 'paisible') return false;
      if (this.difficulty === 'facile') amount = Math.min(amount / 2 + 1, amount);
      else if (this.difficulty === 'difficile') amount *= 1.5;
    }
    // Bouclier levé (clic droit maintenu) : il encaisse les coups des créatures et les projectiles.
    if (shieldBlocks(source, this.blocking)) {
      this.useDurability(this.selected, Math.max(1, Math.floor(amount)));
      events.emit('player:block', { amount, source });
      return false;
    }
    // Armure : réduction, puis usure des pièces portées.
    if (ARMORED_SOURCES.has(source)) {
      const { defense, toughness } = this.armorStats;
      if (defense > 0 && this.vitals.invulnerable <= 0) {
        amount = reduceDamage(amount, defense, toughness);
        const wear = Math.max(1, Math.floor(amount / 4));
        for (let i = 0; i < 4; i++) {
          const st = this.armor.get(i);
          if (!st || ignoresWear(st) || getItem(st.id)?.elytra) continue;
          st.damage = (st.damage ?? 0) + wear;
          if (st.damage >= maxDurability(st.id)) this.armor.set(i, null);
        }
        this.armor.changed();
      }
    }
    // Armures enchantées : Protection, Chute amortie.
    amount *= 1 - armorEnchantReduction(this.armor.slots, source);
    if (!this.vitals.damage(amount, source)) return false;
    if (knockback) {
      this.velocity.x += knockback.x * 6;
      this.velocity.z += knockback.z * 6;
      this.velocity.y = Math.max(this.velocity.y, 4);
      this.onGround = false;
    }
    this.onHurt(amount, source);
    events.emit('player:hurt', { amount, source });
    if (this.vitals.dead) this.die();
    return true;
  }

  updateVitals(dt) {
    const hpBefore = this.vitals.health;
    // Paisible : la faim ne baisse pas et la vie remonte d'elle-même.
    if (this.difficulty === 'paisible' && !this.creative) {
      this.vitals.hunger = 20;
      this.peacefulRegen = (this.peacefulRegen ?? 0) + dt;
      if (this.peacefulRegen > 2) { this.peacefulRegen = 0; this.vitals.heal(1); }
    }
    this.vitals.tick(dt, {
      creative: this.creative,
      difficulty: this.difficulty,
      headInWater: this.headInWater,
      inWater: this.inWater,
      inBubbles: this.bubbleColumn > 0, // les bulles du sable des âmes redonnent de l'air
      inLava: this.inLava,
      inFire: this.inFire,
      inSolid: this.headInSolid,
      belowVoid: this.position.y < MIN_Y - 2,
      apnea: enchantLevel(this.armor.get(0), 'apnee'),
      // Perle abyssale (Άβυσσος) : tant qu'on l'a sur soi, on respire sous l'eau indéfiniment.
      pearl: this.inventory.count?.('perle_abyssale') > 0,
    });
    if (this.vitals.health < hpBefore) {
      this.onHurt(hpBefore - this.vitals.health, this.vitals.lastDamage?.source);
      events.emit('player:hurt', { amount: hpBefore - this.vitals.health, source: this.vitals.lastDamage?.source });
    }
    if (this.inWater && !this.wasInWater) events.emit('player:splash', { x: this.position.x, y: this.position.y, z: this.position.z });
    this.wasInWater = this.inWater;
    if (this.vitals.dead && !this.dead) this.die();
  }

  die() {
    if (DEATH_SAVERS.some((save) => save(this))) return; // talisman de survie
    if (this.vehicle) this.dismount();
    this.stopGliding('death');
    this.dead = true;
    this.sleeping = null;
    this.eating = 0;
    this.mouse.left = this.mouse.right = false;
    const p = this.position;
    for (const stack of [...this.inventory.takeAll(), ...this.armor.takeAll()]) {
      const a = Math.random() * Math.PI * 2;
      this.spawnDrop(p.x, Math.max(p.y, MIN_Y + 1) + 1, p.z, stack, {
        velocity: new THREE.Vector3(Math.cos(a) * 2, 3, Math.sin(a) * 2), pickupDelay: 2,
      });
    }
    this.onDeath(this.vitals.lastDamage?.source ?? 'inconnu');
    events.emit('player:death', { cause: this.vitals.lastDamage?.source ?? 'inconnu' });
  }

  respawnPosition() {
    // Dernier lit utilisé (s'il existe encore et qu'il y a de la place autour), sinon point de départ.
    if (this.bedSpawn) {
      const spot = bedRespawnSpot(this.world, this.bedSpawn);
      if (spot) { this.spawnAt(spot.x, spot.z, spot.y); return; }
      this.bedSpawn = null;
      events.emit('player:bed-missing', {});
    }
    const sp = this.spawnPoint;
    if (sp) this.spawnAt(sp.x, sp.z, null);
    else this.spawnAt(this.position.x, this.position.z, null);
  }

  respawn() {
    this.vitals.reset();
    this.dead = false;
    this.flying = false;
    this.respawnPosition();
  }

  serialize() {
    return {
      x: this.position.x, y: this.position.y, z: this.position.z, yaw: this.yaw, pitch: this.pitch,
      mode: this.mode, flying: this.flying, selected: this.selected, dead: this.dead,
      spawnPoint: this.spawnPoint, inventory: this.inventory.serialize(), vitals: this.vitals.serialize(),
      armor: this.armor.serialize(), difficulty: this.difficulty, xp: this.xp.serialize(), bedSpawn: this.bedSpawn,
      // Tridents lancés pas encore revenus : ils seront rendus au chargement.
      tridents: thrownTridents.filter((t) => !t.removed && t.owner === this && !t.creative).map((t) => t.stack),
    };
  }

  restore(s) {
    this.spawnAt(s.x, s.z, s.y);
    this.yaw = s.yaw ?? 0;
    this.pitch = s.pitch ?? 0;
    this.mode = s.mode ?? 'survie';
    this.flying = !!s.flying;
    this.selected = s.selected ?? 0;
    this.spawnPoint = s.spawnPoint ?? null;
    this.inventory.restore(s.inventory);
    this.armor.restore(s.armor);
    this.difficulty = s.difficulty ?? 'normal';
    this.xp.restore(s.xp);
    this.bedSpawn = s.bedSpawn ?? null;
    this.vitals.restore(s.vitals);
    for (const st of s.tridents ?? []) {
      const { id, count: _c, damage = 0, ench = null, ...extra } = st;
      this.inventory.add(id, 1, damage, ench, Object.keys(extra).length ? extra : null);
    }
    if (s.dead || this.vitals.dead) this.respawn();
  }
}

function createHighlight() {
  const lines = new THREE.LineSegments(outlineGeometry(-1, FULL_BOX), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6 }));
  lines.visible = false;
  return lines;
}

const FULL_BOX = [[0, 0, 0, 1, 1, 1]];

/** Le point (coordonnées locales du bloc, 0..1) est-il dans l'une des boîtes ? */
export function pointInBoxes(boxes, x, y, z) {
  for (const b of boxes) if (x > b[0] && x < b[3] && y > b[1] && y < b[4] && z > b[2] && z < b[5]) return true;
  return false;
}

/** Boîte englobante [minX, minY, minZ, maxX, maxY, maxZ] d'une liste de boîtes. */
export function unionBox(boxes) {
  const u = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const b of boxes) for (let k = 0; k < 3; k++) { u[k] = Math.min(u[k], b[k]); u[k + 3] = Math.max(u[k + 3], b[k + 3]); }
  return u;
}

/**
 * Boîtes à dessiner pour le contour d'un bloc : chaque boîte pour une forme simple (dalle, escalier :
 * on voit la marche), la boîte englobante pour une forme faite de nombreuses petites pièces (enclume,
 * lanterne, barrière et ses traverses), sinon le contour serait un fouillis de traits.
 */
export function outlineBoxes(boxes) {
  return boxes.length <= 2 ? boxes : [unionBox(boxes)];
}

const outlineCache = new Map();
/** Arêtes (LineSegments) du contour, en coordonnées locales du bloc, un peu gonflées pour ne pas scintiller. */
function outlineGeometry(id, boxes) {
  let geo = outlineCache.get(id);
  if (geo && id >= 0) return geo;
  const pos = [];
  const e = 0.002;
  for (const b of outlineBoxes(boxes)) {
    const x0 = b[0] - e, y0 = b[1] - e, z0 = b[2] - e, x1 = b[3] + e, y1 = b[4] + e, z1 = b[5] + e;
    const c = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    for (const [a, d] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) pos.push(...c[a], ...c[d]);
  }
  geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  outlineCache.set(id, geo);
  return geo;
}

/** Voiles de casse des huit voisins du marteau : même matériau que le voile du bloc visé. */
function createCrackArea(crack) {
  const group = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(crack.geometry, crack.material);
    m.scale.setScalar(1.004);
    group.add(m);
  }
  group.visible = false;
  return group;
}

function createCrack() {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }),
  );
  mesh.visible = false;
  return mesh;
}

/** Intersection rayon / boîte : distance d'entrée et normale, ou null. */
function rayBox(o, d, b) {
  let tmin = -Infinity, tmax = Infinity, axis = -1, sign = 0;
  for (let k = 0; k < 3; k++) {
    const oc = k === 0 ? o.x : k === 1 ? o.y : o.z;
    const dc = k === 0 ? d.x : k === 1 ? d.y : d.z;
    if (Math.abs(dc) < 1e-12) {
      if (oc < b[k] || oc > b[k + 3]) return null;
      continue;
    }
    let t1 = (b[k] - oc) / dc, t2 = (b[k + 3] - oc) / dc;
    let s1 = -1;
    if (t1 > t2) { [t1, t2] = [t2, t1]; s1 = 1; }
    if (t1 > tmin) { tmin = t1; axis = k; sign = s1; }
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  if (tmax < 0) return null;
  const normal = new THREE.Vector3();
  if (axis >= 0) normal.setComponent(axis, sign);
  return { t: Math.max(tmin, 0), normal };
}

/**
 * Parcours de voxels (Amanatides & Woo), puis test des boîtes de sélection de chaque case :
 * premier bloc visé (liquides ignorés sauf `liquids`). Rend { pos, normal, id, distance, box, hit }.
 */
function raycastVoxels(world, origin, dir, maxDist, liquids = false) {
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDeltaX = stepX ? Math.abs(1 / dir.x) : Infinity;
  const tDeltaY = stepY ? Math.abs(1 / dir.y) : Infinity;
  const tDeltaZ = stepZ ? Math.abs(1 / dir.z) : Infinity;
  let tMaxX = stepX > 0 ? (x + 1 - origin.x) * tDeltaX : stepX < 0 ? (origin.x - x) * tDeltaX : Infinity;
  let tMaxY = stepY > 0 ? (y + 1 - origin.y) * tDeltaY : stepY < 0 ? (origin.y - y) * tDeltaY : Infinity;
  let tMaxZ = stepZ > 0 ? (z + 1 - origin.z) * tDeltaZ : stepZ < 0 ? (origin.z - z) * tDeltaZ : Infinity;
  let t = 0;
  while (t <= maxDist) {
    const id = world.getBlock(x, y, z);
    if (id !== BLOCK.AIR) {
      const boxes = liquids && isLiquid(id) ? [[0, 0, 0, 1, 1, 1]] : selectionBoxes(id);
      let best = null;
      for (const b of boxes) {
        const hit = rayBox(origin, dir, [x + b[0], y + b[1], z + b[2], x + b[3], y + b[4], z + b[5]]);
        if (hit && hit.t <= maxDist && (!best || hit.t < best.t)) best = { ...hit, box: b };
      }
      if (best) {
        const hp = origin.clone().addScaledVector(dir, best.t);
        return { pos: new THREE.Vector3(x, y, z), normal: best.normal, id, distance: best.t, box: best.box, boxes,
          hit: { x: hp.x - x, y: hp.y - y, z: hp.z - z } };
      }
    }
    if (tMaxX < tMaxY && tMaxX < tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; }
    else if (tMaxY < tMaxZ) { y += stepY; t = tMaxY; tMaxY += tDeltaY; }
    else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; }
  }
  return null;
}

/**
 * Grand coffre : les 54 cases des deux moitiés vues comme un seul tableau.
 * La moitié « right » (à gauche vue de face) vient en premier, comme à l'écran.
 */
export function doubleChest(halves, key) {
  const parts = halves.map((h) => h.be);
  const at = (i) => (i < 27 ? [parts[0].slots, i] : [parts[1].slots, i - 27]);
  const slots = new Proxy([], {
    get(_t, p) {
      if (p === 'length') return 54;
      if (typeof p === 'string' && /^\d+$/.test(p)) { const [a, i] = at(+p); return a[i] ?? null; }
      if (p === Symbol.iterator) return function* () { for (let i = 0; i < 54; i++) { const [a, j] = at(i); yield a[j] ?? null; } };
      const arr = Array.from({ length: 54 }, (_, i) => { const [a, j] = at(i); return a[j] ?? null; });
      const v = arr[p];
      return typeof v === 'function' ? v.bind(arr) : v;
    },
    set(_t, p, v) {
      if (typeof p === 'string' && /^\d+$/.test(p)) { const [a, i] = at(+p); a[i] = v; return true; }
      return true;
    },
    has(_t, p) { return p === 'length' || (typeof p === 'string' && /^\d+$/.test(p) && +p < 54); },
    ownKeys() { return [...Array.from({ length: 54 }, (_, i) => String(i)), 'length']; },
    getOwnPropertyDescriptor(_t, p) {
      if (p === 'length') return { value: 54, writable: true, enumerable: false, configurable: false };
      if (typeof p === 'string' && /^\d+$/.test(p) && +p < 54) { const [a, i] = at(+p); return { value: a[i] ?? null, writable: true, enumerable: true, configurable: true }; }
      return undefined;
    },
  });
  return { type: 'coffre', block: key, slots, double: true, parts };
}

/** Les deux moitiés d'un double coffre ([right, left]) ou null pour un coffre seul. */
Player.prototype.doubleChestHalves = function (pos, num, be) {
  const d = BLOCK_DEFS[num];
  const p = chestPartner(d);
  if (!p) return null;
  const ox = pos.x + p[0], oz = pos.z + p[1];
  const on = this.world.getBlock(ox, pos.y, oz);
  const od = BLOCK_DEFS[on];
  const back = chestPartner(od);
  if (od?.key !== d.key || !back || back[0] !== -p[0] || back[1] !== -p[1]) return null;
  const other = { x: ox, y: pos.y, z: oz, num: on, be: this.blockEntities.ensure(ox, pos.y, oz, on) };
  const mine = { x: pos.x, y: pos.y, z: pos.z, num, be };
  return d.state.type === 'right' ? [mine, other] : [other, mine];
};
