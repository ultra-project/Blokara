import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, DEFAULT_HOTBAR, isLiquid, isSolid } from '../world/blocks.js';
import { MIN_Y, MAX_Y } from '../world/constants.js';
import { Inventory } from '../items/Inventory.js';
import { getItem, itemKeyForBlock, maxDurability } from '../items/items.js';
import { Vitals } from './Vitals.js';
import { breakTime, blockDrops } from '../gameplay/crafting.js';
import { CONTAINER_TYPES } from '../gameplay/BlockEntities.js';

// Valeurs du cahier des charges §7.5 (1 tick = 1/20 s).
const GRAVITY = 32;               // 0,08 bloc/tick²
const AIR_DRAG_PER_TICK = 0.98;
const JUMP_SPEED = 10.2;          // ≈ 1,25 bloc de saut avec cette intégration (voir tests/player.test.js)
const SPEED = { sneak: 1.3, walk: 4.3, sprint: 5.6, swim: 2.2, fly: 10.9, flySprint: 21.6 };
const STEP_HEIGHT = 0.6;
const REACH = { survie: 4.5, creatif: 5 };
const ATTACK_REACH = 3;
const DOUBLE_TAP = 0.3;           // s
const CREATIVE_REPEAT = 0.25;     // s entre deux actions en maintenant le clic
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
    this.vitals = new Vitals();
    this.selected = 0;

    // Branchements fournis par main.js
    this.entities = null;      // EntityManager (objets au sol, créatures)
    this.blockEntities = null; // BlockEntities (coffres, fourneaux)
    this.onHotbarChange = () => {};
    this.onOpenScreen = () => {};  // (kind, data)
    this.onHurt = () => {};        // (amount, source)
    this.onDeath = () => {};       // (cause)

    this.keys = new Set();
    this.lastTap = { KeyW: -1, ArrowUp: -1, Space: -1 };
    this.clock = 0;
    this.locked = false;
    this.mouse = { left: false, right: false };
    this.actionCooldown = 0;
    this.mining = { key: null, progress: 0 };
    this.eating = 0;
    this.lastAttack = -10;

    this.target = null; // { pos, normal, id, distance }
    this.highlight = createHighlight();
    this.crack = createCrack();
    this.inventory.onChange(() => this.onHotbarChange());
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
    this.onHotbarChange();
  }

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      if (!this.locked) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow') || e.ctrlKey) e.preventDefault();
      if (!e.repeat) this.onKeyPress(e.code, e);
      this.keys.add(e.code);
      if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && this.vitals.canSprint) this.sprinting = true;
    });
    document.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.left = this.mouse.right = false; });

    document.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.yaw -= e.movementX * 0.0022;
      this.pitch -= e.movementY * 0.0022;
      const limit = Math.PI / 2 - 0.01;
      this.pitch = Math.max(-limit, Math.min(limit, this.pitch));
    });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.dom;
      if (!this.locked) { this.keys.clear(); this.mouse.left = this.mouse.right = false; this.eating = 0; }
    });

    this.dom.addEventListener('mousedown', (e) => {
      if (!this.locked || this.dead) return;
      if (e.button === 0) this.onLeftPress();
      if (e.button === 2) { this.mouse.right = true; this.onRightPress(); }
      if (e.button === 1) { e.preventDefault(); this.pickBlock(); }
    });
    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) { this.mouse.left = false; this.mining = { key: null, progress: 0 }; }
      if (e.button === 2) { this.mouse.right = false; this.eating = 0; }
    });
    this.dom.addEventListener('contextmenu', (e) => e.preventDefault());

    document.addEventListener('wheel', (e) => {
      if (!this.locked || e.deltaY === 0) return;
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
    if (code === 'KeyQ' && !this.dead) this.dropSelected(e?.ctrlKey);
    // Double appui sur avancer = sprint.
    if (code === 'KeyW' || code === 'ArrowUp') {
      if (now - this.lastTap[code] < DOUBLE_TAP && this.vitals.canSprint) this.sprinting = true;
      this.lastTap[code] = now;
    }
    // Double appui sur espace = activer / couper le vol (Créatif).
    if (code === 'Space' && this.creative) {
      if (now - this.lastTap.Space < DOUBLE_TAP) {
        this.flying = !this.flying;
        this.velocity.y = 0;
        this.lastTap.Space = -1;
      } else {
        this.lastTap.Space = now;
      }
    }
  }

  /** Place le joueur à (x, z) ; la hauteur exacte est fixée quand le chunk est chargé. */
  spawnAt(x, z, y = null) {
    this.position.set(x, y ?? 200, z);
    this.velocity.set(0, 0, 0);
    this.fallDistance = 0;
    this.needsGroundSnap = y === null;
    this.frozen = true;
  }

  isPressed(...codes) {
    return codes.some((c) => this.keys.has(c));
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
    if (this.dead) { this.updateCamera(); return; }

    if (this.frozen) {
      if (!this.world.isChunkReadyAt(this.position.x, this.position.z)) { this.updateCamera(); return; }
      if (this.needsGroundSnap) {
        this.position.y = this.world.getSurfaceHeight(Math.floor(this.position.x), Math.floor(this.position.z)) + 0.01;
        this.needsGroundSnap = false;
        if (!this.spawnPoint) this.spawnPoint = { x: this.position.x, y: this.position.y, z: this.position.z };
      }
      this.frozen = false;
    }

    this.updateEnvironment();
    this.applyInput(dt);
    this.applyPhysics(dt);
    this.updateCamera();
    this.updateTarget();
    this.updateActions(dt);
    this.updateVitals(dt);
  }

  updateEnvironment() {
    const { x, y, z } = this.position;
    const bx = Math.floor(x), bz = Math.floor(z);
    const feet = this.world.getBlock(bx, Math.floor(y + 0.3), bz);
    const eyes = this.world.getBlock(bx, Math.floor(y + this.eyeHeight), bz);
    this.inLiquid = isLiquid(feet);
    this.inWater = feet === BLOCK.EAU || eyes === BLOCK.EAU;
    this.inLava = feet === BLOCK.LAVE || eyes === BLOCK.LAVE;
    this.headInWater = eyes === BLOCK.EAU;
    this.headInLava = eyes === BLOCK.LAVE;
    this.headInSolid = isSolid(eyes) && BLOCK_DEFS[eyes].layer === 'opaque';
  }

  applyInput(dt) {
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const move = new THREE.Vector3();
    // Codes physiques : ZQSD en AZERTY = WASD en QWERTY.
    const goingForward = this.isPressed('KeyW', 'ArrowUp');
    if (goingForward) move.add(forward);
    if (this.isPressed('KeyS', 'ArrowDown')) move.sub(forward);
    if (this.isPressed('KeyA', 'ArrowLeft')) move.sub(right);
    if (this.isPressed('KeyD', 'ArrowRight')) move.add(right);

    this.sneaking = this.isPressed('ShiftLeft', 'ShiftRight') && !this.flying;
    if (!goingForward || this.sneaking || (!this.creative && !this.vitals.canSprint)) this.sprinting = false;

    let speed;
    if (this.flying) speed = this.sprinting ? SPEED.flySprint : SPEED.fly;
    else if (this.inLiquid) speed = this.sprinting ? SPEED.sprint : SPEED.swim;
    else if (this.sneaking) speed = SPEED.sneak;
    else speed = this.sprinting ? SPEED.sprint : SPEED.walk;
    if (this.eating > 0) speed = Math.min(speed, SPEED.sneak);
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed);

    const control = this.flying ? 10 : this.onGround ? 20 : this.inLiquid ? 8 : 5;
    const k = Math.min(1, control * dt);
    this.velocity.x += (move.x - this.velocity.x) * k;
    this.velocity.z += (move.z - this.velocity.z) * k;

    if (this.flying) {
      let vy = 0;
      if (this.isPressed('Space')) vy += speed * 0.75;
      if (this.isPressed('ShiftLeft', 'ShiftRight')) vy -= speed * 0.75;
      this.velocity.y += (vy - this.velocity.y) * k;
    } else if (this.isPressed('Space')) {
      if (this.inLiquid) this.velocity.y = Math.min(this.velocity.y + 16 * dt, 4);
      else if (this.onGround) {
        this.velocity.y = JUMP_SPEED;
        this.onGround = false;
        this.vitals.addExhaustion(this.sprinting ? 0.2 : 0.05);
        if (this.sprinting) { // élan du saut en sprint (~7,1 m/s)
          this.velocity.x += forward.x * 1.5;
          this.velocity.z += forward.z * 1.5;
        }
      }
    }
  }

  applyPhysics(dt) {
    if (!this.flying) {
      if (this.inLiquid) {
        this.velocity.y = Math.max(this.velocity.y - 6 * dt, -3.5);
      } else {
        this.velocity.y -= GRAVITY * dt;
        this.velocity.y *= Math.pow(AIR_DRAG_PER_TICK, dt * 20);
      }
    }

    const before = this.position.clone();
    const wasOnGround = this.onGround;
    this.onGround = false;
    // Ordre du cahier des charges : Y puis X puis Z.
    this.moveAxis('y', this.velocity.y * dt, wasOnGround);
    this.moveAxis('x', this.velocity.x * dt, wasOnGround);
    this.moveAxis('z', this.velocity.z * dt, wasOnGround);
    if (this.flying && this.onGround) this.flying = false;

    // Épuisement (§7.2) : sprint 0,1 / m, nage 0,01 / m.
    const horiz = Math.hypot(this.position.x - before.x, this.position.z - before.z);
    if (this.sprinting && !this.flying) this.vitals.addExhaustion(0.1 * horiz);
    else if (this.inLiquid) this.vitals.addExhaustion(0.01 * horiz);

    // Dégâts de chute : 1 PV par bloc au-delà de 3 ; l'eau et le vol annulent.
    const dy = this.position.y - before.y;
    if (this.flying || this.inLiquid || this.creative) this.fallDistance = 0;
    else if (dy < 0) this.fallDistance -= dy;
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

  moveAxis(axis, delta, wasOnGround) {
    if (delta === 0) return;
    const before = this.position[axis];
    this.position[axis] += delta;

    if (!this.collides()) {
      // Accroupi : on ne tombe pas du bord.
      if (axis !== 'y' && this.sneaking && wasOnGround && !this.hasGroundBelow()) {
        this.position[axis] = before;
        this.velocity[axis] = 0;
      }
      return;
    }

    if (axis === 'y') {
      if (delta < 0) {
        this.position.y = Math.floor(this.position.y) + 1;
        this.onGround = true;
      } else {
        this.position.y = Math.ceil(this.position.y + this.height) - 1 - this.height - 1e-4;
      }
      this.velocity.y = 0;
      return;
    }

    // Montée automatique des marches basses (≤ 0,6 bloc).
    if (wasOnGround) {
      const y0 = this.position.y;
      this.position.y += STEP_HEIGHT;
      if (!this.collides()) {
        while (this.position.y > y0 && !this.collidesAt(this.position.y - 0.05)) this.position.y -= 0.05;
        return;
      }
      this.position.y = y0;
    }

    const half = this.width / 2;
    const edge = this.position[axis] + (delta > 0 ? half : -half);
    this.position[axis] = delta > 0 ? Math.floor(edge) - half - 1e-4 : Math.ceil(edge) + half + 1e-4;
    this.velocity[axis] = 0;
  }

  collidesAt(y) {
    const saved = this.position.y;
    this.position.y = y;
    const c = this.collides();
    this.position.y = saved;
    return c;
  }

  collides() {
    const half = this.width / 2;
    const p = this.position;
    for (let x = Math.floor(p.x - half); x <= Math.floor(p.x + half); x++)
      for (let y = Math.floor(p.y); y <= Math.floor(p.y + this.height); y++)
        for (let z = Math.floor(p.z - half); z <= Math.floor(p.z + half); z++)
          if (this.world.isSolidAt(x, y, z)) return true;
    return false;
  }

  hasGroundBelow() {
    const half = this.width / 2 - 0.05;
    const p = this.position;
    const y = Math.floor(p.y - 0.05);
    for (let x = Math.floor(p.x - half); x <= Math.floor(p.x + half); x++)
      for (let z = Math.floor(p.z - half); z <= Math.floor(p.z + half); z++)
        if (this.world.isSolidAt(x, y, z)) return true;
    return false;
  }

  updateCamera() {
    const eye = this.dead ? 0.3 : this.sneaking ? this.eyeHeight - 0.15 : this.eyeHeight;
    this.camera.position.set(this.position.x, this.position.y + eye, this.position.z);
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotateY(this.yaw);
    this.camera.rotateX(this.pitch);
    if (this.dead) this.camera.rotateZ(0.6);
  }

  get lookDir() {
    return new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
  }

  updateTarget() {
    this.target = raycastVoxels(this.world, this.camera.position, this.lookDir, this.reach);
    if (this.target) {
      const p = this.target.pos;
      this.highlight.visible = true;
      this.highlight.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
    } else {
      this.highlight.visible = false;
    }
  }

  // --- Actions ---------------------------------------------------------------

  onLeftPress() {
    this.mouse.left = true;
    this.actionCooldown = 0;
    // Une créature plus proche que le bloc visé : on frappe.
    const hit = this.entities?.pickEntity(this.camera.position, this.lookDir, ATTACK_REACH);
    if (hit && (!this.target || hit.distance < this.target.distance)) {
      this.attackEntity(hit.entity);
      this.mouse.left = false;
      return;
    }
    if (this.creative) this.breakTarget();
  }

  onRightPress() {
    const tg = this.target;
    // Blocs utilisables (sauf accroupi, pour pouvoir poser contre).
    if (tg && !this.sneaking) {
      if (tg.id === BLOCK.ETABLI) { this.onOpenScreen('etabli'); return; }
      if (CONTAINER_TYPES[tg.id] && this.blockEntities) {
        const be = this.blockEntities.ensure(tg.pos.x, tg.pos.y, tg.pos.z, tg.id);
        this.onOpenScreen(be.type, be);
        return;
      }
    }
    const item = this.heldItem;
    if (!item) return;
    if (item.kind === 'bucket') { this.useBucket(item); return; }
    if (item.kind === 'food') {
      if (this.creative || this.vitals.hunger < 20) this.eating = 0.0001;
      return;
    }
    if (item.tool?.type === 'houe' && tg && (tg.id === BLOCK.TERRE || tg.id === BLOCK.BLOC_HERBE)
      && this.world.getBlock(tg.pos.x, tg.pos.y + 1, tg.pos.z) === BLOCK.AIR) {
      this.world.setBlock(tg.pos.x, tg.pos.y, tg.pos.z, BLOCK.TERRE_LABOUREE);
      this.useDurability(this.selected, 1);
      return;
    }
    if (item.kind === 'block') this.placeBlock();
  }

  updateActions(dt) {
    this.actionCooldown -= dt;
    this.crack.visible = false;

    // Manger : maintenir le clic droit 1,6 s.
    if (this.eating > 0) {
      const item = this.heldItem;
      if (!this.mouse.right || item?.kind !== 'food') this.eating = 0;
      else {
        this.eating += dt;
        if (this.eating >= EAT_TIME) {
          this.vitals.eat(item.food);
          if (!this.creative) this.inventory.removeFrom(this.selected, 1);
          this.eating = 0;
        }
      }
    }

    if (!this.mouse.left || !this.target) return;

    if (this.creative) {
      if (this.actionCooldown <= 0) this.breakTarget();
      return;
    }

    // Survie : temps de minage selon dureté et outil (§4.3).
    const time = breakTime(this.target.id, this.heldItem);
    if (!Number.isFinite(time)) return;
    const key = this.target.pos.toArray().join(',');
    if (this.mining.key !== key) this.mining = { key, progress: 0 };
    this.mining.progress += time > 0 ? dt / time : 1;
    this.crack.visible = true;
    this.crack.position.copy(this.highlight.position);
    this.crack.material.opacity = 0.15 + 0.5 * Math.min(1, this.mining.progress);
    this.crack.scale.setScalar(1.004);
    if (this.mining.progress >= 1) {
      this.breakTarget();
      this.mining = { key: null, progress: 0 };
      if (time === 0) this.mouse.left = false; // pas de casse en rafale des blocs instantanés
    }
  }

  breakTarget() {
    if (!this.target) return;
    const p = this.target.pos;
    const id = this.world.getBlock(p.x, p.y, p.z);
    if (!this.creative && BLOCK_DEFS[id].hardness < 0) return;
    if (p.y === MIN_Y) return; // on garde le fond du monde intact
    if (!this.world.setBlock(p.x, p.y, p.z, BLOCK.AIR)) return;
    this.actionCooldown = CREATIVE_REPEAT;

    // Contenu des coffres et fourneaux.
    if (this.blockEntities && CONTAINER_TYPES[id]) {
      for (const stack of this.blockEntities.remove(p.x, p.y, p.z)) this.spawnDrop(p.x + 0.5, p.y + 0.5, p.z + 0.5, stack);
    }
    if (this.creative) return;

    const held = this.heldItem;
    for (const stack of blockDrops(id, held)) this.spawnDrop(p.x + 0.5, p.y + 0.5, p.z + 0.5, stack);
    this.vitals.addExhaustion(0.005);
    if (held?.tool && BLOCK_DEFS[id].hardness > 0) this.useDurability(this.selected, held.tool.type === 'epee' ? 2 : 1);
  }

  placeBlock() {
    const block = this.selectedBlock;
    if (!this.target || block === null) return;
    const p = this.target.pos.clone().add(this.target.normal);
    if (p.y < MIN_Y || p.y > MAX_Y) return;
    const existing = this.world.getBlock(p.x, p.y, p.z);
    if (existing !== BLOCK.AIR && !isLiquid(existing)) return;
    const half = this.width / 2;
    const pos = this.position;
    const overlaps = p.x + 1 > pos.x - half && p.x < pos.x + half
      && p.z + 1 > pos.z - half && p.z < pos.z + half
      && p.y + 1 > pos.y && p.y < pos.y + this.height;
    if (overlaps && BLOCK_DEFS[block].solid) return;
    if (!this.world.setBlock(p.x, p.y, p.z, block)) return;
    if (this.blockEntities && CONTAINER_TYPES[block]) this.blockEntities.ensure(p.x, p.y, p.z, block);
    if (!this.creative) this.inventory.removeFrom(this.selected, 1);
  }

  /**
   * Seau (§9) : un seau plein pose sa source devant le bloc visé ; un seau vide récupère
   * la source d'eau ou de lave visée. Les liquides ne s'écoulent pas encore.
   */
  useBucket(item) {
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
    const hit = raycastVoxels(this.world, this.camera.position, this.lookDir, this.reach, true);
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
    const held = this.heldItem;
    const charge = this.attackCharge;
    const base = held?.tool?.damage ?? HAND.damage;
    let damage = base * (0.2 + 0.8 * charge * charge);
    const critical = charge > 0.9 && this.velocity.y < 0 && !this.onGround && !this.inLiquid && !this.flying;
    if (critical) damage *= 1.5;
    const dir = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    if (this.sprinting && charge > 0.9) dir.multiplyScalar(1.6);
    this.entities.attack(entity, damage, dir, { critical });
    this.lastAttack = this.clock;
    this.vitals.addExhaustion(0.1);
    if (held?.tool && !this.creative) this.useDurability(this.selected, held.tool.type === 'epee' ? 1 : 2);
  }

  /** Use l'outil de la case i ; il se brise à 0 de durabilité (§5.7). */
  useDurability(i, amount) {
    if (this.creative) return;
    const s = this.inventory.get(i);
    const max = s ? maxDurability(s.id) : 0;
    if (!max) return;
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
    const stack = { id: s.id, count: n, ...(s.damage ? { damage: s.damage } : {}) };
    this.inventory.removeFrom(this.selected, n);
    const eye = this.camera.position;
    const dir = this.lookDir;
    this.spawnDrop(eye.x + dir.x * 0.4, eye.y - 0.3, eye.z + dir.z * 0.4, stack, {
      velocity: new THREE.Vector3(dir.x * 6, dir.y * 6 + 2, dir.z * 6), pickupDelay: 2,
    });
  }

  /** Fait apparaître un objet au sol (ou directement dans l'inventaire sans gestionnaire d'entités). */
  spawnDrop(x, y, z, stack, opts) {
    if (this.entities) this.entities.spawnItem(x, y, z, stack, opts);
    else this.inventory.add(stack.id, stack.count, stack.damage ?? 0);
  }

  // --- Vie ---------------------------------------------------------------------

  /** API pour les créatures et l'environnement (§7.3). Retourne true si les dégâts sont appliqués. */
  damage(amount, { source = 'mob', knockback = null } = {}) {
    if (this.creative || this.dead) return false;
    if (!this.vitals.damage(amount, source)) return false;
    if (knockback) {
      this.velocity.x += knockback.x * 6;
      this.velocity.z += knockback.z * 6;
      this.velocity.y = Math.max(this.velocity.y, 4);
      this.onGround = false;
    }
    this.onHurt(amount, source);
    if (this.vitals.dead) this.die();
    return true;
  }

  updateVitals(dt) {
    const hpBefore = this.vitals.health;
    this.vitals.tick(dt, {
      creative: this.creative,
      difficulty: this.difficulty,
      headInWater: this.headInWater,
      inWater: this.inWater,
      inLava: this.inLava,
      inSolid: this.headInSolid,
      belowVoid: this.position.y < MIN_Y - 2,
    });
    if (this.vitals.health < hpBefore) this.onHurt(hpBefore - this.vitals.health, this.vitals.lastDamage?.source);
    if (this.vitals.dead && !this.dead) this.die();
  }

  die() {
    this.dead = true;
    this.eating = 0;
    this.mouse.left = this.mouse.right = false;
    const p = this.position;
    for (const stack of this.inventory.takeAll()) {
      const a = Math.random() * Math.PI * 2;
      this.spawnDrop(p.x, Math.max(p.y, MIN_Y + 1) + 1, p.z, stack, {
        velocity: new THREE.Vector3(Math.cos(a) * 2, 3, Math.sin(a) * 2), pickupDelay: 2,
      });
    }
    this.onDeath(this.vitals.lastDamage?.source ?? 'inconnu');
  }

  respawnPosition() {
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
    this.vitals.restore(s.vitals);
    if (s.dead || this.vitals.dead) this.respawn();
  }
}

function createHighlight() {
  const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004));
  const lines = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6 }));
  lines.visible = false;
  return lines;
}

function createCrack() {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }),
  );
  mesh.visible = false;
  return mesh;
}

/** Parcours de voxels (Amanatides & Woo) : premier bloc non-air (et non-liquide, sauf `liquids`). */
function raycastVoxels(world, origin, dir, maxDist, liquids = false) {
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDeltaX = stepX ? Math.abs(1 / dir.x) : Infinity;
  const tDeltaY = stepY ? Math.abs(1 / dir.y) : Infinity;
  const tDeltaZ = stepZ ? Math.abs(1 / dir.z) : Infinity;
  let tMaxX = stepX > 0 ? (x + 1 - origin.x) * tDeltaX : stepX < 0 ? (origin.x - x) * tDeltaX : Infinity;
  let tMaxY = stepY > 0 ? (y + 1 - origin.y) * tDeltaY : stepY < 0 ? (origin.y - y) * tDeltaY : Infinity;
  let tMaxZ = stepZ > 0 ? (z + 1 - origin.z) * tDeltaZ : stepZ < 0 ? (origin.z - z) * tDeltaZ : Infinity;
  const normal = new THREE.Vector3();
  let t = 0;
  while (t <= maxDist) {
    const id = world.getBlock(x, y, z);
    if (id !== BLOCK.AIR && (liquids || !isLiquid(id))) return { pos: new THREE.Vector3(x, y, z), normal: normal.clone(), id, distance: t };
    if (tMaxX < tMaxY && tMaxX < tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; normal.set(-stepX, 0, 0); }
    else if (tMaxY < tMaxZ) { y += stepY; t = tMaxY; tMaxY += tDeltaY; normal.set(0, -stepY, 0); }
    else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; normal.set(0, 0, -stepZ); }
  }
  return null;
}
