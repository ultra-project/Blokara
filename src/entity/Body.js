import * as THREE from 'three';
import { SOLID, WET, IS_LAVA } from './blockReader.js';
import { collisionBoxes, FULL } from '../world/behaviors.js';
import { soulColumnDepth, columnLift, COLUMN_RISE } from '../world/bubbleColumns.js';

export const TICK = 0.05;       // 1 tick = 1/20 s (cahier des charges §2.4)
const GRAVITY = 32;             // blocs/s², comme le joueur
const AIR_DRAG = 0.98;          // par tick
const MAX_FALL_SPEED = 19;      // < 1 bloc par tick : aucun plancher n'est traversé
const EPS = 1e-4;

// Étendue des boîtes de collision touchées par le dernier appel à `scan` (coordonnées du monde).
const hit = { minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0 };

/**
 * Corps physique d'une entité : boîte alignée sur les axes (position = centre des pieds), gravité,
 * collisions par axe (Y puis X puis Z, comme le joueur), flottaison et distance de chute.
 * Les collisions suivent les boîtes exactes des blocs (`collisionBoxes`) : dalles, barrières de 1,5 de
 * haut, portes… et les petits ressauts (dalle, chemin) se montent sans sauter.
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
    this.inBubbles = false;     // porté par une colonne de bulles du sable des âmes
    this.hitWall = false;       // bloqué horizontalement pendant ce tick
    this.floats = true;         // remonte à la surface de l'eau
    this.swimmer = false;       // poisson : ni flottaison ni gravité dans l'eau
    this.gravityScale = 1;
    this.maxFall = MAX_FALL_SPEED;
    this.bounce = 0;            // restitution verticale (objets au sol)
    this.stepHeight = 0;        // ressaut franchi sans sauter (0,6 pour les créatures)
    this.fallPeak = 0;          // plus haut point depuis le dernier appui
    this.landedFrom = 0;        // distance de chute constatée à l'atterrissage de ce tick
  }

  /** La boîte du corps touche-t-elle une boîte de collision ? Remplit `hit` avec leur étendue. */
  scan(reader) {
    const half = this.width / 2;
    const p = this.position;
    const ax0 = p.x - half, ax1 = p.x + half, ay0 = p.y, ay1 = p.y + this.height, az0 = p.z - half, az1 = p.z + half;
    const x0 = Math.floor(ax0), x1 = Math.floor(ax1);
    const y0 = Math.floor(ay0) - 1, y1 = Math.floor(ay1); // − 1 : une barrière dépasse d'un demi-bloc
    const z0 = Math.floor(az0), z1 = Math.floor(az1);
    let found = false;
    hit.minX = hit.minY = hit.minZ = Infinity;
    hit.maxX = hit.maxY = hit.maxZ = -Infinity;
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
          const id = reader.get(x, y, z);
          if (!SOLID[id]) continue;
          const boxes = collisionBoxes(id);
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            const bx0 = x + b[0], by0 = y + b[1], bz0 = z + b[2], bx1 = x + b[3], by1 = y + b[4], bz1 = z + b[5];
            if (ax1 <= bx0 || ax0 >= bx1 || ay1 <= by0 || ay0 >= by1 || az1 <= bz0 || az0 >= bz1) continue;
            found = true;
            if (bx0 < hit.minX) hit.minX = bx0;
            if (by0 < hit.minY) hit.minY = by0;
            if (bz0 < hit.minZ) hit.minZ = bz0;
            if (bx1 > hit.maxX) hit.maxX = bx1;
            if (by1 > hit.maxY) hit.maxY = by1;
            if (bz1 > hit.maxZ) hit.maxZ = bz1;
          }
        }
      }
    }
    return found;
  }

  collides(reader) {
    return this.scan(reader);
  }

  /** Avance d'un tick. `reader` : BlockReader. */
  step(reader, dt = TICK) {
    const p = this.position, v = this.velocity;
    this.previous.copy(p);
    this.landedFrom = 0;

    const bx = Math.floor(p.x), bz = Math.floor(p.z);
    const feet = reader.get(bx, Math.floor(p.y + 0.1), bz);
    const chest = reader.get(bx, Math.floor(p.y + this.height * 0.55), bz);
    // Les plantes aquatiques (algues, varech, coraux) sont baignées d'eau : on y est sous l'eau.
    this.inWater = WET[feet] === 1 || WET[chest] === 1;
    this.inLava = IS_LAVA[feet] === 1 || IS_LAVA[chest] === 1;

    // Colonne de bulles du sable des âmes : elle emporte tout vers la surface (les nageurs y résistent un peu).
    this.inBubbles = this.inWater && reader.lookup !== undefined
      && soulColumnDepth(reader.lookup, bx, Math.floor(p.y + (WET[feet] === 1 ? 0.1 : this.height * 0.55)), bz) > 0;

    if (this.inBubbles) {
      v.y = columnLift(v.y, dt, this.swimmer ? COLUMN_RISE * 0.45 : COLUMN_RISE);
      v.x *= 0.9;
      v.z *= 0.9;
      this.fallPeak = p.y;
    } else if (this.inWater) {
      if (this.swimmer) {
        // Nageur : l'eau le porte, il ne monte ni ne descend sans le vouloir.
        v.y *= 0.9;
      } else {
        // Flottaison : on remonte tant que le buste est immergé, on redescend doucement sinon.
        if (this.floats && WET[chest]) v.y = Math.min(v.y + 14 * dt, 2.2);
        else v.y = Math.max(v.y - 8 * dt, -2.5);
        v.x *= 0.85;
        v.z *= 0.85;
      }
      this.fallPeak = p.y;
    } else {
      v.y -= GRAVITY * this.gravityScale * dt;
      v.y *= AIR_DRAG;
      if (v.y < -this.maxFall) v.y = -this.maxFall;
      if (this.gravityScale === 0) this.fallPeak = p.y; // en vol : pas de chute
    }

    const wasOnGround = this.onGround;
    this.onGround = false;
    this.hitWall = false;
    this.moveAxis(reader, 'y', v.y * dt);
    const canStep = this.stepHeight > 0 && (this.onGround || wasOnGround);
    this.moveAxis(reader, 'x', v.x * dt, canStep);
    this.moveAxis(reader, 'z', v.z * dt, canStep);

    if (this.onGround) {
      if (!wasOnGround) this.landedFrom = Math.max(0, this.fallPeak - p.y);
      this.fallPeak = p.y;
    } else if (p.y > this.fallPeak) this.fallPeak = p.y;
  }

  moveAxis(reader, axis, delta, canStep = false) {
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
    if (!this.scan(reader)) return;

    if (axis === 'y') {
      if (delta < 0) {
        p.y = hit.maxY;
        if (this.scan(reader)) p.y = before; // coincé dans un bloc : on ne bouge pas
        this.onGround = true;
        this.velocity.y = this.bounce > 0 && this.velocity.y < -3 ? -this.velocity.y * this.bounce : 0;
        if (this.velocity.y > 0) this.onGround = false;
      } else {
        p.y = hit.minY - this.height - EPS;
        if (this.scan(reader)) p.y = before;
        this.velocity.y = 0;
      }
      return;
    }

    // Petit ressaut (dalle, chemin, tapis) : on monte dessus sans sauter.
    if (canStep) {
      const rise = hit.maxY - p.y;
      if (rise > 0 && rise <= this.stepHeight) {
        const y = p.y;
        p.y = hit.maxY;
        if (!this.scan(reader)) { this.onGround = true; return; }
        p.y = y;
        this.scan(reader);
      }
    }

    const half = this.width / 2;
    const lo = axis === 'x' ? hit.minX : hit.minZ, hi = axis === 'x' ? hit.maxX : hit.maxZ;
    p[axis] = delta > 0 ? lo - half - EPS : hi + half + EPS;
    // Si l'on recule plus loin que le point de départ (ou si l'on touche encore), on ne bouge pas.
    if ((delta > 0 ? p[axis] < before : p[axis] > before) || this.scan(reader)) p[axis] = before;
    this.velocity[axis] = 0;
    this.hitWall = true;
  }
}
