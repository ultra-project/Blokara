// Dynamite allumée : dès que sa mèche prend, le bloc quitte la grille et devient une entité (comme la
// dynamite du jeu de référence). Elle saute un peu, tombe, glisse, se laisse souffler par les autres
// explosions, clignote de plus en plus vite et gonfle juste avant d'exploser.
// Une dynamite prise dans une explosion ne se ramasse pas : elle s'allume avec une mèche courte
// (0,5 à 1,5 s) et part à son tour, d'où les réactions en chaîne.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { BLOCK } from '../world/blocks.js';
import { MIN_Y } from '../world/constants.js';

export const DYNAMITE_POWER = 4;
export const DYNAMITE_FUSE = 80;            // ticks (4 s)
export const CHAIN_FUSE = [10, 30];         // ticks : mèche d'une dynamite allumée par une explosion
const SWELL_TICKS = 10;                     // les 0,5 dernières secondes : la dynamite gonfle

export class PrimedDynamite {
  /** (x, y, z) : centre des pieds (bas du cube). */
  constructor(x, y, z, fuse = DYNAMITE_FUSE, { velocity = null, rng = Math.random } = {}) {
    this.body = new Body(0.98, 0.98);
    this.body.floats = false;
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    if (velocity) this.body.velocity.set(velocity.x ?? 0, velocity.y ?? 0, velocity.z ?? 0);
    else {
      // Petit saut au hasard, comme une mèche qui crépite.
      const a = rng() * Math.PI * 2;
      this.body.velocity.set(Math.cos(a) * 0.4, 4, Math.sin(a) * 0.4);
    }
    this.fuse = Math.max(1, Math.round(fuse));
    this.fuseMax = this.fuse;
    this.removed = false;
    this.exploded = false;
    this.mesh = null;
    this.flash = null;
    this.spin = rng() * Math.PI * 2;
  }

  get position() {
    return this.body.position;
  }

  /** Centre du cube. */
  get center() {
    const p = this.body.position;
    return { x: p.x, y: p.y + 0.49, z: p.z };
  }

  /** `ctx` : EntityManager. */
  tick(ctx) {
    const b = this.body;
    b.step(ctx.reader);
    if (b.onGround) { b.velocity.x *= 0.7; b.velocity.z *= 0.7; }
    this.fuse--;
    if (b.position.y < MIN_Y - 64) { this.removed = true; return; }
    if (this.fuse <= 0) this.detonate(ctx);
  }

  detonate(ctx) {
    if (this.exploded) return;
    this.exploded = true;
    this.removed = true;
    const c = this.center;
    // Sous l'eau, l'explosion blesse mais ne casse pas de blocs (comme dans le jeu de référence).
    ctx.explode(c.x, c.y, c.z, DYNAMITE_POWER, { source: this, breakBlocks: !this.body.inWater });
  }

  /** Souffle d'une explosion voisine. */
  push(dx, dy, dz, strength) {
    const d = Math.hypot(dx, dy, dz) || 1;
    const v = this.body.velocity;
    v.x += dx / d * strength;
    v.y += Math.max(0, dy / d) * strength + strength * 0.5;
    v.z += dz / d * strength;
  }

  attach(parent, makeMesh) {
    const built = makeMesh?.(BLOCK.DYNAMITE);
    const group = new THREE.Group();
    if (built) {
      built.group.position.set(0, 0.5, 0);
      group.add(built.group);
      this.built = built;
    }
    // Voile blanc du clignotement, juste au-dessus des faces.
    this.flash = new THREE.Mesh(FLASH_GEO, new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    }));
    this.flash.position.y = 0.5;
    group.add(this.flash);
    this.mesh = group;
    parent.add(group);
  }

  detach() {
    if (!this.mesh) return;
    this.mesh.removeFromParent();
    this.flash.material.dispose();
    for (const m of this.built?.materials ?? []) m.dispose?.();
    this.built?.dispose?.();
    this.built = null;
    this.mesh = null;
  }

  /** Rendu : clignote de plus en plus vite, gonfle à la fin. */
  render(alpha, ctx) {
    if (!this.mesh) return;
    const b = this.body;
    const g = this.mesh;
    g.position.lerpVectors(b.previous, b.position, alpha);
    const left = Math.max(0, this.fuse - alpha); // ticks restants, en continu
    const { scale, flash } = fuseLook(left, this.fuseMax);
    g.scale.setScalar(scale);
    g.position.y -= (scale - 1) * 0.5; // gonfle autour de son centre
    this.flash.material.opacity = flash;
    // Cube dessiné avec le shader du terrain : la lumière de la case où il se trouve.
    const w = ctx?.world;
    if (this.built?.setLight && w?.getSkyLight) {
      const x = Math.floor(b.position.x), y = Math.floor(b.position.y + 0.5), z = Math.floor(b.position.z);
      this.built.setLight(w.getSkyLight(x, y, z) / 15, w.getBlockLight(x, y, z) / 15);
    }
    // Étincelles carrées qui jaillissent de la mèche.
    ctx?.effects?.fuseSparks?.(g.position.x, g.position.y + scale + 0.05, g.position.z, left / this.fuseMax);
  }
}

const FLASH_GEO = new THREE.BoxGeometry(1.01, 1.01, 1.01);

/**
 * Aspect de la dynamite selon les ticks restants : clignotement blanc qui accélère (toutes les
 * 0,8 s au début, presque continu à la fin) et gonflement des SWELL_TICKS derniers ticks.
 */
export function fuseLook(left, total = DYNAMITE_FUSE) {
  const elapsed = total - left;
  const period = left > 40 ? 16 : left > 20 ? 8 : left > 8 ? 4 : 2; // ticks
  const phase = (elapsed % period) / period;
  let flash = phase < 0.5 ? Math.sin(phase * 2 * Math.PI) * 0.8 : 0;
  let scale = 1;
  if (left < SWELL_TICKS) {
    const t = 1 - left / SWELL_TICKS;
    const e = t * t * t;
    scale = 1 + e * 0.3;
    flash = Math.max(flash, e * 0.9);
  }
  return { scale, flash };
}
