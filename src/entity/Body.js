import * as THREE from 'three';
import { SOLID, LIQUID, LAVA } from './blockReader.js';

export const TICK = 0.05;       // 1 tick = 1/20 s (cahier des charges §2.4)
const GRAVITY = 32;             // blocs/s², comme le joueur
const AIR_DRAG = 0.98;          // par tick
const MAX_FALL_SPEED = 19;      // < 1 bloc par tick : aucun plancher n'est traversé

/**
 * Corps physique d'une entité : boîte alignée sur les axes (position = centre des pieds), gravité,
 * collisions par axe (Y puis X puis Z, comme le joueur), flottaison et distance de chute.
 */
export class Body {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.position = new THREE.Vector3();
    this.previous = new THREE.Vector3(); // position au tick précédent (interpolation du rendu)
    this.velocity = new THREE.Vector3();
    this.onGround = false;
    this.inWater = false;
    this.inLava = false;
    this.hitWall = false;       // bloqué horizontalement pendant ce tick
    this.floats = true;         // remonte à la surface de l'eau
    this.gravityScale = 1;
    this.maxFall = MAX_FALL_SPEED;
    this.bounce = 0;            // restitution verticale (objets au sol)
    this.fallPeak = 0;          // plus haut point depuis le dernier appui
    this.landedFrom = 0;        // distance de chute constatée à l'atterrissage de ce tick
  }

  collides(reader) {
    const half = this.width / 2;
    const p = this.position;
    const x0 = Math.floor(p.x - half), x1 = Math.floor(p.x + half);
    const y0 = Math.floor(p.y), y1 = Math.floor(p.y + this.height);
    const z0 = Math.floor(p.z - half), z1 = Math.floor(p.z + half);
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++)
        for (let y = y0; y <= y1; y++)
          if (SOLID[reader.get(x, y, z)]) return true;
    return false;
  }

  /** Avance d'un tick. `reader` : BlockReader. */
  step(reader, dt = TICK) {
    const p = this.position, v = this.velocity;
    this.previous.copy(p);
    this.landedFrom = 0;

    const bx = Math.floor(p.x), bz = Math.floor(p.z);
    const feet = reader.get(bx, Math.floor(p.y + 0.1), bz);
    const chest = reader.get(bx, Math.floor(p.y + this.height * 0.55), bz);
    this.inWater = LIQUID[feet] === 1 || LIQUID[chest] === 1;
    this.inLava = feet === LAVA || chest === LAVA;

    if (this.inWater) {
      // Flottaison : on remonte tant que le buste est immergé, on redescend doucement sinon.
      if (this.floats && LIQUID[chest]) v.y = Math.min(v.y + 14 * dt, 2.2);
      else v.y = Math.max(v.y - 8 * dt, -2.5);
      v.x *= 0.85;
      v.z *= 0.85;
      this.fallPeak = p.y;
    } else {
      v.y -= GRAVITY * this.gravityScale * dt;
      v.y *= AIR_DRAG;
      if (v.y < -this.maxFall) v.y = -this.maxFall;
    }

    const wasOnGround = this.onGround;
    this.onGround = false;
    this.hitWall = false;
    this.moveAxis(reader, 'y', v.y * dt);
    this.moveAxis(reader, 'x', v.x * dt);
    this.moveAxis(reader, 'z', v.z * dt);

    if (this.onGround) {
      if (!wasOnGround) this.landedFrom = Math.max(0, this.fallPeak - p.y);
      this.fallPeak = p.y;
    } else if (p.y > this.fallPeak) this.fallPeak = p.y;
  }

  moveAxis(reader, axis, delta) {
    if (delta === 0) return;
    const p = this.position;
    const before = p[axis];
    p[axis] += delta;

    if (axis !== 'y' && !reader.ready(p.x, p.z)) {
      // On ne sort pas des chunks chargés.
      p[axis] = before;
      this.velocity[axis] = 0;
      this.hitWall = true;
      return;
    }
    if (!this.collides(reader)) return;

    if (axis === 'y') {
      if (delta < 0) {
        p.y = Math.floor(p.y) + 1;
        if (this.collides(reader)) p.y = before; // coincé dans un bloc : on ne bouge pas
        this.onGround = true;
        this.velocity.y = this.bounce > 0 && this.velocity.y < -3 ? -this.velocity.y * this.bounce : 0;
        if (this.velocity.y > 0) this.onGround = false;
      } else {
        p.y = Math.ceil(p.y + this.height) - 1 - this.height - 1e-4;
        this.velocity.y = 0;
      }
      return;
    }

    const half = this.width / 2;
    const edge = p[axis] + (delta > 0 ? half : -half);
    p[axis] = delta > 0 ? Math.floor(edge) - half - 1e-4 : Math.ceil(edge) + half + 1e-4;
    if (this.collides(reader)) p[axis] = before;
    this.velocity[axis] = 0;
    this.hitWall = true;
  }
}
