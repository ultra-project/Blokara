// Orbes d'expérience (chantier « survie ») : petites boules lumineuses lâchées par les créatures
// tuées, les minerais, le fourneau, l'élevage et la pêche. Elles rebondissent au sol, filent vers le
// joueur à moins de 8 blocs et lui donnent leurs points au contact. Elles ne sont pas sauvegardées
// : une orbe restée au sol à la fermeture du jeu est perdue.
import * as THREE from 'three';
import { isSolid } from '../world/blocks.js';
import { events } from '../events.js';

const GRAVITY = 18;
const ATTRACT_RANGE = 8;
const PICKUP_RANGE = 1.1;
const LIFETIME = 300;
const MAX_ORBS = 80;
const SIZES = [2477, 1237, 617, 307, 149, 73, 37, 17, 7, 3, 1]; // découpe en orbes (plus gros d'abord)

/** Découpe `points` en valeurs d'orbes (au plus 8 orbes ; les grosses valeurs d'abord). */
export function splitXp(points) {
  const out = [];
  let left = Math.max(0, Math.round(points));
  while (left > 0) {
    const v = out.length >= 7 ? left : SIZES.find((s) => s <= left) ?? 1;
    out.push(v);
    left -= v;
  }
  return out;
}

let texture = null;
function orbTexture() {
  if (texture) return texture;
  const n = 8;
  const rows = ['..####..', '.#++++#.', '#++**++#', '#+****+#', '#+****+#', '#++**++#', '.#++++#.', '..####..'];
  const pal = { '#': [70, 150, 20], '+': [150, 230, 40], '*': [240, 255, 150] };
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const c = pal[rows[j][i]];
      if (!c) continue;
      const k = ((n - 1 - j) * n + i) * 4;
      data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = 255;
    }
  }
  texture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

export class XpOrbs {
  /** ctx : { scene, world, player } (scene facultative : tests). */
  constructor({ scene = null, world, player }) {
    this.world = world;
    this.player = player;
    this.orbs = [];
    this.group = new THREE.Group();
    this.group.name = 'orbes-experience';
    scene?.add(this.group);
    this.material = scene ? new THREE.SpriteMaterial({ map: orbTexture(), transparent: true, depthWrite: false, fog: false }) : null;
    this.time = 0;
  }

  /** Lâche `points` d'expérience en (x, y, z). */
  spawn(x, y, z, points) {
    for (const value of splitXp(points)) {
      if (this.orbs.length >= MAX_ORBS) {
        // Trop d'orbes : la plus ancienne absorbe la nouvelle.
        this.orbs[0].value += value;
        continue;
      }
      const a = Math.random() * Math.PI * 2;
      const orb = {
        value, age: 0,
        pos: new THREE.Vector3(x, y, z),
        vel: new THREE.Vector3(Math.cos(a) * 1.6, 3 + Math.random() * 2, Math.sin(a) * 1.6),
        sprite: null, phase: Math.random() * 6,
      };
      if (this.material) {
        orb.sprite = new THREE.Sprite(this.material);
        const k = 0.18 + Math.min(0.22, Math.log2(value + 1) * 0.04);
        orb.sprite.scale.set(k, k, k);
        orb.sprite.position.copy(orb.pos);
        this.group.add(orb.sprite);
      }
      this.orbs.push(orb);
    }
  }

  update(dt) {
    this.time += dt;
    const pl = this.player;
    const eye = pl ? new THREE.Vector3(pl.position.x, pl.position.y + 0.8, pl.position.z) : null;
    const canPick = pl && !pl.dead && !pl.creative;
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.age += dt;
      if (o.age > LIFETIME) { this.remove(i); continue; }
      if (canPick && o.age > 0.4) {
        const d = eye.clone().sub(o.pos);
        const dist = d.length();
        if (dist < PICKUP_RANGE) {
          pl.xp.add(o.value);
          events.emit('player:xp', { amount: o.value, level: pl.xp.level });
          this.remove(i);
          continue;
        }
        if (dist < ATTRACT_RANGE) {
          const pull = (1 - dist / ATTRACT_RANGE) ** 2 * 40;
          o.vel.addScaledVector(d.normalize(), pull * dt);
        }
      }
      o.vel.y -= GRAVITY * dt;
      o.vel.multiplyScalar(1 - Math.min(1, dt * 1.2));
      const next = o.pos.clone().addScaledVector(o.vel, dt);
      if (isSolid(this.world.getBlock(Math.floor(next.x), Math.floor(next.y), Math.floor(next.z)))) {
        // Rebond simple : on garde la position, la vitesse verticale s'inverse et s'amortit.
        if (o.vel.y < 0 && !isSolid(this.world.getBlock(Math.floor(o.pos.x), Math.floor(o.pos.y), Math.floor(o.pos.z)))) {
          o.vel.y = Math.abs(o.vel.y) * 0.3;
          o.vel.x *= 0.6; o.vel.z *= 0.6;
        } else {
          o.vel.set(0, 2, 0);
          o.pos.y += dt * 2; // coincée dans un bloc : elle remonte
        }
      } else o.pos.copy(next);
      if (o.sprite) {
        o.sprite.position.set(o.pos.x, o.pos.y + 0.12 + Math.sin(this.time * 4 + o.phase) * 0.04, o.pos.z);
      }
    }
  }

  remove(i) {
    const o = this.orbs[i];
    if (o.sprite) this.group.remove(o.sprite);
    this.orbs.splice(i, 1);
  }

  /** Points encore au sol (non ramassés). */
  get pending() {
    return this.orbs.reduce((n, o) => n + o.value, 0);
  }

  clear() {
    for (let i = this.orbs.length - 1; i >= 0; i--) this.remove(i);
  }
}
