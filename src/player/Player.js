import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, DEFAULT_HOTBAR, isLiquid } from '../world/blocks.js';
import { MIN_Y, MAX_Y } from '../world/constants.js';

// Valeurs du cahier des charges §7.5 (1 tick = 1/20 s).
const GRAVITY = 32;               // 0,08 bloc/tick²
const AIR_DRAG_PER_TICK = 0.98;
const JUMP_SPEED = 10.2;          // ≈ 1,25 bloc de saut avec cette intégration (voir tests/player.test.js)
const SPEED = { sneak: 1.3, walk: 4.3, sprint: 5.6, swim: 2.2, fly: 10.9, flySprint: 21.6 };
const STEP_HEIGHT = 0.6;
const REACH = { survie: 4.5, creatif: 5 };
const DOUBLE_TAP = 0.3;           // s
const CREATIVE_REPEAT = 0.25;     // s entre deux actions en maintenant le clic

/**
 * Joueur à la première personne : boîte de 0,6 × 1,8 (yeux à 1,62), collisions par axe
 * (Y puis X puis Z), modes Survie / Créatif, barre d'action de 9 emplacements.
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

    this.mode = 'creatif';
    this.flying = false;
    this.onGround = false;
    this.inLiquid = false;
    this.headInWater = false;
    this.headInLava = false;
    this.sprinting = false;
    this.sneaking = false;
    this.frozen = true;           // tant que le chunk sous le joueur n'est pas chargé
    this.needsGroundSnap = false; // premier spawn : se poser sur le vrai sol

    this.hotbar = [...DEFAULT_HOTBAR];
    this.selected = 0;
    this.onHotbarChange = () => {};

    this.keys = new Set();
    this.lastTap = { KeyW: -1, KeyZ: -1, ArrowUp: -1, Space: -1 };
    this.clock = 0;
    this.locked = false;
    this.mouse = { left: false, right: false };
    this.actionCooldown = 0;
    this.mining = { key: null, progress: 0 };

    this.target = null; // { pos, normal, id }
    this.highlight = createHighlight();
    this.crack = createCrack();
    this.bindEvents();
  }

  lock() {
    this.dom.requestPointerLock();
  }

  get selectedBlock() {
    return this.hotbar[this.selected];
  }

  get reach() {
    return REACH[this.mode];
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'survie') this.flying = false;
    this.mining = { key: null, progress: 0 };
  }

  selectSlot(i) {
    this.selected = (i + 9) % 9;
    this.onHotbarChange();
  }

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      if (!this.locked) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow') || e.ctrlKey) e.preventDefault();
      if (!e.repeat) this.onKeyPress(e.code);
      this.keys.add(e.code);
      if (e.code === 'ControlLeft' || e.code === 'ControlRight') this.sprinting = true;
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
      if (!this.locked) { this.keys.clear(); this.mouse.left = this.mouse.right = false; }
    });

    this.dom.addEventListener('mousedown', (e) => {
      if (!this.locked) return;
      if (e.button === 0) { this.mouse.left = true; this.actionCooldown = 0; if (this.mode === 'creatif') this.breakTarget(); }
      if (e.button === 2) { this.mouse.right = true; this.placeBlock(); }
      if (e.button === 1) { e.preventDefault(); this.pickBlock(); }
    });
    document.addEventListener('mouseup', (e) => {
      if (e.button === 0) { this.mouse.left = false; this.mining = { key: null, progress: 0 }; }
      if (e.button === 2) this.mouse.right = false;
    });
    this.dom.addEventListener('contextmenu', (e) => e.preventDefault());

    document.addEventListener('wheel', (e) => {
      if (!this.locked || e.deltaY === 0) return;
      this.selectSlot(this.selected + Math.sign(e.deltaY));
    }, { passive: true });
  }

  onKeyPress(code) {
    const now = this.clock;
    if (code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= 9) this.selectSlot(n - 1);
    }
    // Double appui sur avancer = sprint.
    if (code === 'KeyW' || code === 'KeyZ' || code === 'ArrowUp') {
      if (now - this.lastTap[code] < DOUBLE_TAP) this.sprinting = true;
      this.lastTap[code] = now;
    }
    // Double appui sur espace = activer / couper le vol (Créatif).
    if (code === 'Space' && this.mode === 'creatif') {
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

    if (this.frozen) {
      if (!this.world.isChunkReadyAt(this.position.x, this.position.z)) { this.updateCamera(); return; }
      if (this.needsGroundSnap) {
        this.position.y = this.world.getSurfaceHeight(Math.floor(this.position.x), Math.floor(this.position.z)) + 0.01;
        this.needsGroundSnap = false;
      }
      this.frozen = false;
    }

    this.updateEnvironment();
    this.applyInput(dt);
    this.applyPhysics(dt);
    this.updateCamera();
    this.updateTarget();
    this.updateActions(dt);
  }

  updateEnvironment() {
    const { x, y, z } = this.position;
    const feet = this.world.getBlock(Math.floor(x), Math.floor(y + 0.3), Math.floor(z));
    const eyes = this.world.getBlock(Math.floor(x), Math.floor(y + this.eyeHeight), Math.floor(z));
    this.inLiquid = isLiquid(feet);
    this.headInWater = eyes === BLOCK.EAU;
    this.headInLava = eyes === BLOCK.LAVE;
  }

  applyInput(dt) {
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const move = new THREE.Vector3();
    const goingForward = this.isPressed('KeyW', 'KeyZ', 'ArrowUp');
    if (goingForward) move.add(forward);
    if (this.isPressed('KeyS', 'ArrowDown')) move.sub(forward);
    if (this.isPressed('KeyA', 'KeyQ', 'ArrowLeft')) move.sub(right);
    if (this.isPressed('KeyD', 'ArrowRight')) move.add(right);

    this.sneaking = this.isPressed('ShiftLeft', 'ShiftRight') && !this.flying;
    if (!goingForward || this.sneaking) this.sprinting = false;

    let speed;
    if (this.flying) speed = this.sprinting ? SPEED.flySprint : SPEED.fly;
    else if (this.inLiquid) speed = this.sprinting ? SPEED.sprint : SPEED.swim;
    else if (this.sneaking) speed = SPEED.sneak;
    else speed = this.sprinting ? SPEED.sprint : SPEED.walk;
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

    const wasOnGround = this.onGround;
    this.onGround = false;
    // Ordre du cahier des charges : Y puis X puis Z.
    this.moveAxis('y', this.velocity.y * dt, wasOnGround);
    this.moveAxis('x', this.velocity.x * dt, wasOnGround);
    this.moveAxis('z', this.velocity.z * dt, wasOnGround);
    if (this.flying && this.onGround) this.flying = false;

    if (this.position.y < MIN_Y - 64) {
      this.spawnAt(this.position.x, this.position.z);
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
        // On redescend jusqu'au contact.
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
    this.camera.position.set(this.position.x, this.position.y + (this.sneaking ? this.eyeHeight - 0.15 : this.eyeHeight), this.position.z);
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotateY(this.yaw);
    this.camera.rotateX(this.pitch);
  }

  updateTarget() {
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    this.target = raycastVoxels(this.world, this.camera.position, dir, this.reach);
    if (this.target) {
      const p = this.target.pos;
      this.highlight.visible = true;
      this.highlight.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
    } else {
      this.highlight.visible = false;
    }
  }

  updateActions(dt) {
    this.actionCooldown -= dt;
    this.crack.visible = false;
    if (!this.mouse.left || !this.target) return;

    if (this.mode === 'creatif') {
      if (this.actionCooldown <= 0) this.breakTarget();
      return;
    }

    // Survie : temps de minage = dureté × 1,5 s (× 5 si le bloc exige un outil). Pas encore d'outils.
    const def = BLOCK_DEFS[this.target.id];
    if (def.hardness < 0) return;
    const key = this.target.pos.toArray().join(',');
    if (this.mining.key !== key) this.mining = { key, progress: 0 };
    const time = Math.max(0.05, def.hardness * (def.toolLevel ? 5 : 1.5));
    this.mining.progress += dt / time;
    this.crack.visible = true;
    this.crack.position.copy(this.highlight.position);
    this.crack.material.opacity = 0.15 + 0.5 * Math.min(1, this.mining.progress);
    this.crack.scale.setScalar(1.004);
    if (this.mining.progress >= 1) {
      this.breakTarget();
      this.mining = { key: null, progress: 0 };
    }
  }

  breakTarget() {
    if (!this.target) return;
    const p = this.target.pos;
    const id = this.world.getBlock(p.x, p.y, p.z);
    if (this.mode === 'survie' && BLOCK_DEFS[id].hardness < 0) return;
    if (p.y === MIN_Y) return; // on garde le fond du monde intact
    this.world.setBlock(p.x, p.y, p.z, BLOCK.AIR);
    this.actionCooldown = CREATIVE_REPEAT;
  }

  placeBlock() {
    if (!this.target) return;
    const p = this.target.pos.clone().add(this.target.normal);
    if (p.y < MIN_Y || p.y > MAX_Y) return;
    const existing = this.world.getBlock(p.x, p.y, p.z);
    if (existing !== BLOCK.AIR && !isLiquid(existing)) return;
    const half = this.width / 2;
    const pos = this.position;
    const overlaps = p.x + 1 > pos.x - half && p.x < pos.x + half
      && p.z + 1 > pos.z - half && p.z < pos.z + half
      && p.y + 1 > pos.y && p.y < pos.y + this.height;
    if (overlaps && BLOCK_DEFS[this.selectedBlock].solid) return;
    this.world.setBlock(p.x, p.y, p.z, this.selectedBlock);
  }

  /** Clic molette : met le bloc visé dans l'emplacement courant (ou le sélectionne s'il y est déjà). */
  pickBlock() {
    if (!this.target) return;
    const id = this.target.id;
    const existing = this.hotbar.indexOf(id);
    if (existing >= 0) this.selectSlot(existing);
    else { this.hotbar[this.selected] = id; this.onHotbarChange(); }
  }

  serialize() {
    return { x: this.position.x, y: this.position.y, z: this.position.z, yaw: this.yaw, pitch: this.pitch,
      mode: this.mode, flying: this.flying, hotbar: this.hotbar, selected: this.selected };
  }

  restore(s) {
    this.spawnAt(s.x, s.z, s.y);
    this.yaw = s.yaw ?? 0;
    this.pitch = s.pitch ?? 0;
    this.mode = s.mode ?? 'creatif';
    this.flying = !!s.flying;
    if (Array.isArray(s.hotbar) && s.hotbar.length === 9 && s.hotbar.every((id) => BLOCK_DEFS[id])) this.hotbar = s.hotbar;
    this.selected = s.selected ?? 0;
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

/** Parcours de voxels (Amanatides & Woo) : premier bloc non-air et non-liquide. */
function raycastVoxels(world, origin, dir, maxDist) {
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
    if (id !== BLOCK.AIR && !isLiquid(id)) return { pos: new THREE.Vector3(x, y, z), normal: normal.clone(), id };
    if (tMaxX < tMaxY && tMaxX < tMaxZ) { x += stepX; t = tMaxX; tMaxX += tDeltaX; normal.set(-stepX, 0, 0); }
    else if (tMaxY < tMaxZ) { y += stepY; t = tMaxY; tMaxY += tDeltaY; normal.set(0, -stepY, 0); }
    else { z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; normal.set(0, 0, -stepZ); }
  }
  return null;
}
