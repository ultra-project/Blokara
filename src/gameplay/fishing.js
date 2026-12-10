// Pêche (chantier « survie ») : clic droit avec la canne pour lancer le bouchon. Posé sur l'eau, il
// attend une touche (5 à 30 s, moins avec Appât) ; le bouchon plonge et des éclaboussures montent
// pendant un peu plus d'une seconde : clic droit à ce moment pour remonter la prise (poisson, parfois
// un déchet, rarement un trésor : Chance de la mer). Chaque prise donne de l'expérience.
import * as THREE from 'three';
import { BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { events } from '../events.js';
import { enchantLevel, randomBook } from './enchanting.js';
import { registerItemUse } from './itemUse.js';

export const BITE_WINDOW = 1.3;   // s pour ferrer
export const MAX_LINE = 32;       // au-delà, la ligne casse
const GRAVITY = 16;

/** Attente avant une touche, en secondes (Appât : −5 s par niveau). */
export function biteDelay(lure = 0, rand = Math.random) {
  return Math.max(2, 5 + rand() * 25 - lure * 5);
}

export const FISH = [['morue_crue', 60], ['saumon_cru', 25], ['poisson_globe', 13], ['poisson_tropical', 2]];
export const JUNK = [['baton', 10], ['ficelle', 10], ['os', 10], ['chair_putrefiee', 10], ['bottes_cuir', 10], ['bol', 10], ['nenuphar', 17], ['poche_encre', 8]];
export const TREASURE = [['livre_enchante', 4], ['canne_a_peche', 2], ['arc', 1], ['emeraude', 1], ['ornement_marees', 1]];

function pick(table, rand) {
  const total = table.reduce((n, [, w]) => n + w, 0);
  let r = rand() * total;
  return (table.find(([, w]) => (r -= w) < 0) ?? table[0])[0];
}

/** Catégorie de la prise : Chance de la mer augmente les trésors et réduit les déchets. */
export function catchCategory(luck = 0, rand = Math.random) {
  const treasure = 0.05 + 0.021 * luck;
  const junk = Math.max(0, 0.1 - 0.025 * luck);
  const r = rand();
  return r < treasure ? 'treasure' : r < treasure + junk ? 'junk' : 'fish';
}

/** Une prise : { stack, category, xp }. */
export function rollCatch({ luck = 0 } = {}, rand = Math.random) {
  const category = catchCategory(luck, rand);
  let stack;
  if (category === 'fish') stack = { id: pick(FISH, rand), count: 1 };
  else if (category === 'junk') {
    const id = pick(JUNK, rand);
    stack = { id, count: 1, ...(id === 'bottes_cuir' ? { damage: 20 + Math.floor(rand() * 40) } : {}) };
  } else {
    const id = pick(TREASURE, rand);
    if (id === 'livre_enchante') stack = randomBook(rand, 25);
    else if (id === 'canne_a_peche') stack = { id, count: 1, ench: { [rand() < 0.5 ? 'appat' : 'chance_mer']: 1 + Math.floor(rand() * 3) } };
    else stack = { id, count: 1, ...(id === 'arc' ? { damage: Math.floor(rand() * 150) } : {}) };
  }
  return { stack, category, xp: 1 + Math.floor(rand() * 6) };
}

const isWaterNum = (num) => BLOCK_DEFS[num]?.key === 'eau';

/**
 * Le bouchon et la ligne. ctx : { scene, world, player, entities, orbs }.
 * `use(player)` lance ou remonte la ligne ; `update(dt)` à chaque image.
 */
export class Fishing {
  constructor(ctx) {
    this.ctx = ctx;
    this.bobber = null;
    if (ctx.scene) {
      this.mesh = new THREE.Group();
      const red = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd8302a }));
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2f2ea }));
      this.mesh.add(red, white);
      this.mesh.visible = false;
      this.line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineBasicMaterial({ color: 0x202020, transparent: true, opacity: 0.8 }),
      );
      this.line.frustumCulled = false;
      this.line.visible = false;
      ctx.scene.add(this.mesh, this.line);
    }
  }

  get active() {
    return !!this.bobber;
  }

  /** Clic droit avec la canne. */
  use(player) {
    if (this.bobber) { this.reel(player); return true; }
    this.cast(player);
    return true;
  }

  cast(player) {
    const dir = player.lookDir;
    const eye = player.eye ?? player.camera.position;
    const stack = player.selectedStack;
    this.bobber = {
      pos: new THREE.Vector3(eye.x + dir.x * 0.5, eye.y + dir.y * 0.5 - 0.1, eye.z + dir.z * 0.5),
      vel: new THREE.Vector3(dir.x * 11, dir.y * 11 + 2.5, dir.z * 11),
      state: 'flying', wait: 0, bite: 0, nibble: 0, time: 0,
      lure: enchantLevel(stack, 'appat'), luck: enchantLevel(stack, 'chance_mer'),
      slot: player.selected,
    };
    events.emit('fishing:cast', { x: eye.x, y: eye.y, z: eye.z });
    player.swing?.();
  }

  /** Remonter la ligne : une prise si le poisson mord, sinon rien (la canne s'use un peu). */
  reel(player) {
    const b = this.bobber;
    if (!b) return;
    this.bobber = null;
    let wear = 0;
    if (b.bite > 0) {
      const c = rollCatch({ luck: b.luck });
      const p = player.position;
      const dx = p.x - b.pos.x, dy = p.y + 1 - b.pos.y, dz = p.z - b.pos.z;
      // La prise vole vers le joueur : tir balistique qui retombe sur lui en ~0,7 s (gravité 32, frottement de l'air).
      const T = 0.7, k = T * 0.86;
      this.ctx.entities?.spawnItem(b.pos.x, b.pos.y + 0.2, b.pos.z, c.stack, {
        velocity: { x: dx / k, y: (dy + 16 * T * T) / k, z: dz / k }, pickupDelay: 0,
      });
      if (!this.ctx.entities) player.inventory?.add(c.stack.id, c.stack.count, c.stack.damage ?? 0, c.stack.ench);
      this.ctx.orbs?.spawn(p.x, p.y + 0.5, p.z, c.xp);
      events.emit('fishing:catch', { id: c.stack.id, category: c.category, x: b.pos.x, y: b.pos.y, z: b.pos.z });
      wear = 1;
    } else if (b.state === 'stuck') wear = 2;
    if (wear) player.useDurability?.(b.slot, wear);
    events.emit('fishing:reel', {});
  }

  cancel() {
    this.bobber = null;
  }

  update(dt) {
    const b = this.bobber;
    const pl = this.ctx.player;
    if (b) {
      // La ligne casse si l'on change d'objet, si l'on meurt ou si l'on s'éloigne trop.
      if (!pl || pl.dead || pl.selected !== b.slot || pl.heldItem?.kind !== 'rod' || pl.position.distanceTo(b.pos) > MAX_LINE) {
        this.bobber = null;
      } else {
        // Sous-pas de 25 ms : à bas FPS, le bouchon ne traverse pas la surface de l'eau.
        const n = Math.min(20, Math.ceil(dt / 0.025));
        for (let i = 0; i < n && this.bobber; i++) this.step(b, dt / n);
      }
    }
    if (!this.mesh) return;
    const live = this.bobber;
    this.mesh.visible = this.line.visible = !!live;
    if (!live) return;
    const bob = live.state === 'floating' ? Math.sin(live.time * 3) * 0.03 - (live.bite > 0 ? 0.16 : live.nibble > 0 ? 0.05 : 0) : 0;
    this.mesh.position.set(live.pos.x, live.pos.y + bob, live.pos.z);
    // Bout de la canne : un peu à droite et en dessous du regard.
    const cam = pl.camera;
    const tip = new THREE.Vector3(0.32, -0.12, -0.6).applyQuaternion(cam.quaternion).add(cam.position);
    const pos = this.line.geometry.attributes.position;
    pos.setXYZ(0, tip.x, tip.y, tip.z);
    pos.setXYZ(1, live.pos.x, live.pos.y + bob + 0.05, live.pos.z);
    pos.needsUpdate = true;
  }

  step(b, dt) {
    const world = this.ctx.world;
    b.time += dt;
    if (b.state === 'flying') {
      b.vel.y -= GRAVITY * dt;
      b.vel.multiplyScalar(1 - Math.min(1, dt * 0.4));
      const next = b.pos.clone().addScaledVector(b.vel, dt);
      const num = world.getBlock(Math.floor(next.x), Math.floor(next.y), Math.floor(next.z));
      if (isWaterNum(num)) {
        b.state = 'floating';
        b.pos.copy(next);
        b.wait = biteDelay(b.lure);
        events.emit('player:splash', { x: next.x, y: next.y, z: next.z, small: true });
      } else if (isSolid(num)) {
        b.state = 'stuck';
      } else b.pos.copy(next);
      return;
    }
    if (b.state === 'floating') {
      // Le bouchon flotte à la surface de l'eau.
      const bx = Math.floor(b.pos.x), bz = Math.floor(b.pos.z);
      let y = Math.floor(b.pos.y);
      if (!isWaterNum(world.getBlock(bx, y, bz))) { b.state = 'flying'; b.vel.set(0, 0, 0); return; }
      while (isWaterNum(world.getBlock(bx, y + 1, bz)) && y < b.pos.y + 4) y++;
      b.pos.y += (y + 0.88 - b.pos.y) * Math.min(1, dt * 6);
      if (b.bite > 0) {
        b.bite -= dt;
        if (b.bite <= 0) b.wait = biteDelay(b.lure); // raté : on attend la suivante
        return;
      }
      b.wait -= dt;
      if (b.wait < 1.5 && b.wait > 0) b.nibble = (b.nibble + dt) % 0.5; // petits frémissements avant la touche
      else b.nibble = 0;
      if (b.wait <= 0) {
        b.bite = BITE_WINDOW;
        events.emit('fishing:bite', { x: b.pos.x, y: b.pos.y, z: b.pos.z });
        events.emit('player:splash', { x: b.pos.x, y: b.pos.y, z: b.pos.z, small: true });
        this.ctx.entities?.particles?.('spark', b.pos.x, b.pos.y + 0.1, b.pos.z, 6, { spread: 0.3, speed: 1.2, size: 0.12 });
      }
    }
  }
}

let current = null;
/** Branche la pêche sur le jeu (main.js) : la canne lance ou remonte la ligne au clic droit. */
export function setFishing(fishing) {
  current = fishing;
}
registerItemUse({ kind: 'rod' }, ({ player }) => current?.use(player) ?? false);
