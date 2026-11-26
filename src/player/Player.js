import * as THREE from 'three';
import { BLOCK, PLACEABLE, BLOCK_DEFS } from '../world/blocks.js';
import { CHUNK_HEIGHT } from '../world/constants.js';

const GRAVITY = 28;
const JUMP_SPEED = 9;
const WALK_SPEED = 5.5;
const SPRINT_SPEED = 9;
const SWIM_SPEED = 3;
const WATER_GRAVITY = 6;
const WATER_RISE = 4.5;
const REACH = 6;

/**
 * Personnage à la première personne : capsule AABB (largeur 0.6, hauteur 1.8),
 * déplacement avec collisions par axe, saut, nage, casse/pose de blocs.
 */
export class Player {
  constructor(camera, world, domElement) {
    this.camera = camera;
    this.world = world;
    this.dom = domElement;

    this.position = new THREE.Vector3(0, 80, 0); // pieds du joueur
    this.velocity = new THREE.Vector3();
    this.width = 0.6;
    this.height = 1.8;
    this.eyeHeight = 1.62;

    this.yaw = 0;
    this.pitch = 0;
    this.onGround = false;
    this.inWater = false;
    this.keys = new Set();
    this.selectedIndex = 0;
    this.locked = false;

    this.raycaster = new THREE.Raycaster();
    this.highlight = this.createHighlight();
    this.targetBlock = null; // { pos: Vector3, normal: Vector3 }

    this.bindEvents();
  }

  get selectedBlock() {
    return PLACEABLE[this.selectedIndex];
  }

  get selectedBlockName() {
    return BLOCK_DEFS[this.selectedBlock].name;
  }

  createHighlight() {
    const geo = new THREE.BoxGeometry(1.002, 1.002, 1.002);
    const edges = new THREE.EdgesGeometry(geo);
    const mat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6 });
    const lines = new THREE.LineSegments(edges, mat);
    lines.visible = false;
    return lines;
  }

  bindEvents() {
    document.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (e.code === 'Space') e.preventDefault();
    });
    document.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    document.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      const sensitivity = 0.0022;
      this.yaw -= e.movementX * sensitivity;
      this.pitch -= e.movementY * sensitivity;
      const limit = Math.PI / 2 - 0.01;
      this.pitch = Math.max(-limit, Math.min(limit, this.pitch));
    });

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.dom;
    });

    this.dom.addEventListener('mousedown', (e) => {
      if (!this.locked) return;
      if (e.button === 0) this.breakBlock();
      else if (e.button === 2) this.placeBlock();
    });
    this.dom.addEventListener('contextmenu', (e) => e.preventDefault());

    document.addEventListener('wheel', (e) => {
      if (!this.locked) return;
      const dir = Math.sign(e.deltaY);
      this.selectedIndex = (this.selectedIndex + dir + PLACEABLE.length) % PLACEABLE.length;
    }, { passive: true });
  }

  lock() {
    this.dom.requestPointerLock();
  }

  /** Place le joueur sur le sol au point (x, z). */
  spawnAt(x, z) {
    const y = this.world.getSurfaceHeight(Math.floor(x), Math.floor(z));
    this.position.set(x, y + 0.01, z);
    this.velocity.set(0, 0, 0);
  }

  isPressed(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  update(dt) {
    dt = Math.min(dt, 0.05); // évite les gros sauts de physique après un onglet inactif
    this.updateEnvironment();
    this.applyInput(dt);
    this.applyPhysics(dt);
    this.updateCamera();
    this.updateTarget();
  }

  updateEnvironment() {
    const feet = this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + 0.3), Math.floor(this.position.z));
    const eyes = this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + this.eyeHeight), Math.floor(this.position.z));
    this.inWater = feet === BLOCK.WATER;
    this.headInWater = eyes === BLOCK.WATER;
  }

  applyInput(dt) {
    // Direction de marche dans le plan horizontal, relative au yaw.
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(forward.z, 0, -forward.x);
    const move = new THREE.Vector3();

    // ZQSD (AZERTY) et WASD (QWERTY) : on écoute les deux.
    if (this.isPressed('KeyW', 'KeyZ', 'ArrowUp')) move.add(forward);
    if (this.isPressed('KeyS', 'ArrowDown')) move.sub(forward);
    if (this.isPressed('KeyA', 'KeyQ', 'ArrowLeft')) move.sub(right);
    if (this.isPressed('KeyD', 'ArrowRight')) move.add(right);

    const sprinting = this.isPressed('ShiftLeft', 'ShiftRight');
    let speed = this.inWater ? SWIM_SPEED : sprinting ? SPRINT_SPEED : WALK_SPEED;
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed);

    // Accélération au sol vs inertie en l'air.
    const control = this.onGround ? 18 : this.inWater ? 6 : 4;
    this.velocity.x += (move.x - this.velocity.x) * Math.min(1, control * dt);
    this.velocity.z += (move.z - this.velocity.z) * Math.min(1, control * dt);

    if (this.isPressed('Space')) {
      if (this.inWater) this.velocity.y = Math.min(this.velocity.y + WATER_RISE * 4 * dt, WATER_RISE);
      else if (this.onGround) { this.velocity.y = JUMP_SPEED; this.onGround = false; }
    }
  }

  applyPhysics(dt) {
    if (this.inWater) {
      this.velocity.y -= WATER_GRAVITY * dt;
      this.velocity.y = Math.max(this.velocity.y, -3.5);
    } else {
      this.velocity.y -= GRAVITY * dt;
      this.velocity.y = Math.max(this.velocity.y, -60);
    }

    // Déplacement axe par axe pour pouvoir glisser le long des murs.
    this.onGround = false;
    this.moveAxis('x', this.velocity.x * dt);
    this.moveAxis('z', this.velocity.z * dt);
    this.moveAxis('y', this.velocity.y * dt);

    // Sécurité : sorti du monde par le bas -> on respawn.
    if (this.position.y < -10) this.spawnAt(this.position.x, this.position.z);
  }

  moveAxis(axis, delta) {
    if (delta === 0) return;
    this.position[axis] += delta;
    if (!this.collides()) return;

    // Collision : on recule jusqu'à la bordure du bloc.
    const half = this.width / 2;
    if (axis === 'y') {
      if (delta < 0) {
        this.position.y = Math.floor(this.position.y) + 1;
        this.onGround = true;
      } else {
        this.position.y = Math.ceil(this.position.y + this.height) - 1 - this.height;
      }
      this.velocity.y = 0;
    } else {
      const edge = this.position[axis] + (delta > 0 ? half : -half);
      this.position[axis] = delta > 0 ? Math.floor(edge) - half - 1e-4 : Math.ceil(edge) + half + 1e-4;
      this.velocity[axis] = 0;
    }
  }

  /** La boîte du joueur recouvre-t-elle un bloc solide ? */
  collides() {
    const half = this.width / 2;
    const minX = Math.floor(this.position.x - half);
    const maxX = Math.floor(this.position.x + half);
    const minY = Math.floor(this.position.y);
    const maxY = Math.floor(this.position.y + this.height);
    const minZ = Math.floor(this.position.z - half);
    const maxZ = Math.floor(this.position.z + half);
    for (let x = minX; x <= maxX; x++)
      for (let y = minY; y <= maxY; y++)
        for (let z = minZ; z <= maxZ; z++)
          if (this.world.isSolidAt(x, y, z)) return true;
    return false;
  }

  updateCamera() {
    this.camera.position.set(this.position.x, this.position.y + this.eyeHeight, this.position.z);
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotateY(this.yaw);
    this.camera.rotateX(this.pitch);
  }

  /** Lance un rayon voxel (DDA) depuis la caméra pour trouver le bloc visé. */
  updateTarget() {
    const origin = this.camera.position.clone();
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const hit = raycastVoxels(this.world, origin, dir, REACH);
    this.targetBlock = hit;
    if (hit) {
      this.highlight.visible = true;
      this.highlight.position.set(hit.pos.x + 0.5, hit.pos.y + 0.5, hit.pos.z + 0.5);
    } else {
      this.highlight.visible = false;
    }
  }

  breakBlock() {
    if (!this.targetBlock) return;
    const p = this.targetBlock.pos;
    if (this.world.getBlock(p.x, p.y, p.z) === BLOCK.BEDROCK) return;
    this.world.setBlock(p.x, p.y, p.z, BLOCK.AIR);
  }

  placeBlock() {
    if (!this.targetBlock) return;
    const p = this.targetBlock.pos.clone().add(this.targetBlock.normal);
    if (p.y < 0 || p.y >= CHUNK_HEIGHT) return;
    const existing = this.world.getBlock(p.x, p.y, p.z);
    if (existing !== BLOCK.AIR && existing !== BLOCK.WATER) return;
    // Ne pas poser un bloc dans le joueur.
    const half = this.width / 2;
    const overlapsX = p.x + 1 > this.position.x - half && p.x < this.position.x + half;
    const overlapsZ = p.z + 1 > this.position.z - half && p.z < this.position.z + half;
    const overlapsY = p.y + 1 > this.position.y && p.y < this.position.y + this.height;
    if (overlapsX && overlapsY && overlapsZ) return;
    this.world.setBlock(p.x, p.y, p.z, this.selectedBlock);
  }
}

/**
 * Parcours de voxels (algorithme d'Amanatides & Woo). Retourne le premier bloc
 * solide ou liquide-non-traversé rencontré avec la normale de la face touchée.
 */
function raycastVoxels(world, origin, dir, maxDist) {
  let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const stepX = Math.sign(dir.x), stepY = Math.sign(dir.y), stepZ = Math.sign(dir.z);
  const tDeltaX = stepX !== 0 ? Math.abs(1 / dir.x) : Infinity;
  const tDeltaY = stepY !== 0 ? Math.abs(1 / dir.y) : Infinity;
  const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dir.z) : Infinity;
  let tMaxX = stepX > 0 ? (x + 1 - origin.x) * tDeltaX : stepX < 0 ? (origin.x - x) * tDeltaX : Infinity;
  let tMaxY = stepY > 0 ? (y + 1 - origin.y) * tDeltaY : stepY < 0 ? (origin.y - y) * tDeltaY : Infinity;
  let tMaxZ = stepZ > 0 ? (z + 1 - origin.z) * tDeltaZ : stepZ < 0 ? (origin.z - z) * tDeltaZ : Infinity;
  const normal = new THREE.Vector3();
  let t = 0;

  while (t <= maxDist) {
    const id = world.getBlock(x, y, z);
    if (id !== BLOCK.AIR && id !== BLOCK.WATER) {
      return { pos: new THREE.Vector3(x, y, z), normal: normal.clone() };
    }
    if (tMaxX < tMaxY && tMaxX < tMaxZ) {
      x += stepX; t = tMaxX; tMaxX += tDeltaX; normal.set(-stepX, 0, 0);
    } else if (tMaxY < tMaxZ) {
      y += stepY; t = tMaxY; tMaxY += tDeltaY; normal.set(0, -stepY, 0);
    } else {
      z += stepZ; t = tMaxZ; tMaxZ += tDeltaZ; normal.set(0, 0, -stepZ);
    }
  }
  return null;
}
