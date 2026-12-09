// Dynamite allumée : dès que sa mèche prend, le bloc quitte la grille et devient une entité (comme la
// dynamite du jeu de référence). Elle saute un peu, tombe, glisse, se laisse souffler par les autres
// explosions, clignote de plus en plus vite et gonfle juste avant d'exploser.
// Une dynamite prise dans une explosion ne se ramasse pas : elle s'allume avec une mèche courte
// (0,5 à 1,5 s) et part à son tour, d'où les réactions en chaîne.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { BLOCK } from '../world/blocks.js';
import { MIN_Y } from '../world/constants.js';
import { EXPLOSIVES } from './explosives.js';

export const DYNAMITE_POWER = 4;
export const DYNAMITE_FUSE = 80;            // ticks (4 s)
export const CHAIN_FUSE = [10, 30];         // ticks : mèche d'une dynamite allumée par une explosion
const SWELL_TICKS = 10;                     // les 0,5 dernières secondes : la dynamite gonfle

export class PrimedDynamite {
  /** (x, y, z) : centre des pieds (bas du cube). */
  /** `kind` : clé de l'explosif (entity/explosives.js), 'dynamite' par défaut. */
  constructor(x, y, z, fuse = DYNAMITE_FUSE, { velocity = null, rng = Math.random, kind = 'dynamite' } = {}) {
    this.kind = EXPLOSIVES[kind] ? kind : 'dynamite';
    this.cfg = EXPLOSIVES[this.kind];
    this.size = this.cfg.scale ?? 1;
    const w = 0.98 * this.size;
    this.body = new Body(w, w);
    this.body.floats = false;
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    if (velocity) this.body.velocity.set(velocity.x ?? 0, velocity.y ?? 0, velocity.z ?? 0);
    else if (this.cfg.hop) {
      // Petit saut au hasard, comme une mèche qui crépite.
      const a = rng() * Math.PI * 2;
      this.body.velocity.set(Math.cos(a) * 0.4, 4, Math.sin(a) * 0.4);
    }
    this.age = 0;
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
    return { x: p.x, y: p.y + 0.49 * this.size, z: p.z };
  }

  /** `ctx` : EntityManager. */
  tick(ctx) {
    const b = this.body;
    const falling = b.velocity.y;
    b.step(ctx.reader);
    if (b.onGround) { b.velocity.x *= 0.7; b.velocity.z *= 0.7; }
    this.fuse--;
    this.age++;
    if (b.position.y < MIN_Y - 64) { this.removed = true; return; }
    // Sous-munition : explose en touchant le sol (ou un mur) ; nitroglycérine : une chute la fait partir.
    if (this.cfg.impact && this.age > 4 && (b.onGround || b.hitWall)) this.fuse = 0;
    if (this.cfg.unstable && b.onGround && falling < -7) this.fuse = Math.min(this.fuse, 1);
    if (this.fuse <= 0) this.detonate(ctx);
  }

  detonate(ctx) {
    if (this.exploded) return;
    this.exploded = true;
    this.removed = true;
    const c = this.center;
    // Sous l'eau, l'explosion blesse mais ne casse pas de blocs (comme dans le jeu de référence).
    if (this.kind === 'dynamite') ctx.explode(c.x, c.y, c.z, DYNAMITE_POWER, { source: this, breakBlocks: !this.body.inWater });
    else ctx.explodeKind(this.kind, c.x, c.y, c.z, { source: this, breakBlocks: !this.body.inWater || this.cfg.power >= 12 });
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
    const built = makeMesh?.(BLOCK[(this.cfg.mesh ?? this.kind).toUpperCase()] ?? BLOCK.DYNAMITE);
    const group = new THREE.Group();
    const inner = new THREE.Group(); // à l'échelle de l'explosif (sous-munition : petit cube)
    inner.scale.setScalar(this.size);
    group.add(inner);
    if (built) {
      built.group.position.set(0, 0.5, 0);
      inner.add(built.group);
      this.built = built;
    }
    // Voile blanc du clignotement, juste au-dessus des faces.
    this.flash = new THREE.Mesh(FLASH_GEO, new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    }));
    this.flash.position.y = 0.5;
    inner.add(this.flash);
    // Charge de plastic : diode rouge qui clignote au rythme des bips ; bombe : gyrophare.
    if (this.cfg.beep || this.cfg.siren) {
      this.led = new THREE.Mesh(LED_GEO, new THREE.MeshBasicMaterial({ color: 0x400000, toneMapped: false }));
      this.led.position.set(this.cfg.siren ? 0 : 0.18, 1.0 + (this.cfg.siren ? 0.06 : 0.03), this.cfg.siren ? 0 : -0.18);
      if (this.cfg.siren) this.led.scale.set(2.2, 2.2, 2.2);
      inner.add(this.led);
    }
    this.mesh = group;
    parent.add(group);
  }

  detach() {
    if (!this.mesh) return;
    this.mesh.removeFromParent();
    this.flash.material.dispose();
    this.led?.material.dispose();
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
    g.position.y -= (scale - 1) * 0.5 * this.size; // gonfle autour de son centre
    this.flash.material.opacity = this.cfg.beep || this.cfg.siren ? flash * 0.45 : flash;
    if (this.led) {
      const on = ledOn(left, this.fuseMax, !!this.cfg.siren);
      this.led.material.color.setRGB(on ? 6 : 0.25, on ? 0.25 : 0.0, on ? 0.12 : 0.0);
      if (this.cfg.siren) this.led.rotation.y = (this.fuseMax - left) * 0.35;
      if (on && !this.ledWas) ctx?.effects?.beep?.(g.position.x, g.position.y + 1.05 * this.size, g.position.z, !!this.cfg.siren);
      this.ledWas = on;
    }
    // Cube dessiné avec le shader du terrain : la lumière de la case où il se trouve.
    const w = ctx?.world;
    if (this.built?.setLight && w?.getSkyLight) {
      const x = Math.floor(b.position.x), y = Math.floor(b.position.y + 0.5), z = Math.floor(b.position.z);
      this.built.setLight(w.getSkyLight(x, y, z) / 15, w.getBlockLight(x, y, z) / 15);
    }
    // Étincelles carrées qui jaillissent de la mèche.
    if (this.cfg.sparks !== false && !this.cfg.beep && !this.cfg.siren) {
      ctx?.effects?.fuseSparks?.(g.position.x, g.position.y + scale * this.size + 0.05, g.position.z, left / this.fuseMax);
    }
  }
}

const FLASH_GEO = new THREE.BoxGeometry(1.01, 1.01, 1.01);
const LED_GEO = new THREE.BoxGeometry(0.1, 0.06, 0.1);

/**
 * Diode de la charge de plastic (bips de plus en plus rapprochés) ou gyrophare de la bombe atomique
 * (rotation lente, éclats réguliers) : allumée ou éteinte à `left` ticks de la fin.
 */
export function ledOn(left, total, siren = false) {
  const elapsed = total - left;
  if (siren) return elapsed % 10 < 5;
  const period = left > 60 ? 20 : left > 30 ? 10 : left > 12 ? 5 : 2;
  return elapsed % period < Math.max(1, period / 4);
}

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
