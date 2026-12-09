// Trident : arme de mêlée (9 dégâts) qu'on peut aussi lancer.
//
//  - Maintenir le clic droit le lève au-dessus de l'épaule ; relâché après une demi-seconde, il part
//    (environ 50 blocs/s, peu de chute). Il blesse la créature touchée (8 dégâts) puis retombe, ou se
//    plante dans le bloc. On le ramasse en passant dessus.
//  - Loyauté : il revient seul à la main de qui l'a lancé, d'autant plus vite que le niveau est haut.
//  - Empalement : +2,5 dégâts par niveau contre les créatures marines.
//  - Canalisation : sous l'orage, la créature touchée à ciel ouvert est frappée par la foudre.
//  - Impulsion : dans l'eau (ou sous la pluie), il ne part pas ; il propulse son porteur en tournoyant vers où il regarde,
//    et blesse ce qu'il traverse. Incompatible avec Loyauté.
// Les tridents lancés vivent ici (points d'extension du gestionnaire d'entités) ; ils ne sont pas sauvegardés :
// à la fermeture du jeu, un trident encore en l'air ou planté revient dans l'inventaire.
import * as THREE from 'three';
import { registerItemUse } from './itemUse.js';
import { enchantLevel } from './enchanting.js';
import { ENTITY_TICKERS, ENTITY_RENDERERS } from '../entity/hooks.js';
import { SOLID } from '../entity/blockReader.js';
import { TICK } from '../entity/Body.js';
import { MIN_Y } from '../world/constants.js';
import { events } from '../events.js';
import { weatherRef, isRainingAt } from './weather.js';

export const CHARGE_MIN = 0.5;            // s de lever avant de pouvoir lancer
export const THROW_SPEED = 50;            // blocs/s
export const THROW_GRAVITY = 20;          // blocs/s²
export const THROW_DAMAGE = 8;
export const RIPTIDE_SECONDS = 1;

/** Créature marine (Empalement). */
export function isAquatic(mob) {
  const b = mob?.base ?? mob ?? {};
  return !!(b.swims || b.amphibious || b.category === 'water' || b.anchored);
}

/** Dégâts du trident lancé (ou de la ruée) contre `mob`. */
export function tridentDamage(stack, mob) {
  return THROW_DAMAGE + (isAquatic(mob) ? 2.5 * enchantLevel(stack, 'empalement') : 0);
}

/** Vitesse de propulsion de l'Impulsion (blocs/s) selon le niveau. */
export function riptideSpeed(level) {
  return 12 + 8 * level;
}

/** Le porteur peut-il se propulser ? (dans l'eau, ou sous la pluie si le temps le permet) */
export function canRiptide(player) {
  if (player.inLiquid) return true;
  const p = player.position;
  return isRainingAt(player.world, Math.floor(p.x), Math.floor(p.y + 1), Math.floor(p.z));
}

/** Canalisation : sous l'orage, une créature touchée à ciel ouvert attire la foudre. */
export function canChannel(stack, world, x, y, z) {
  return enchantLevel(stack, 'canalisation') > 0 && (weatherRef.current?.thunder ?? 0) > 0.5
    && isRainingAt(world, Math.floor(x), Math.floor(y), Math.floor(z));
}
export const CHANNEL_DAMAGE = 5;

// --- Trident lancé ---------------------------------------------------------------------------------------

export class ThrownTrident {
  constructor(position, velocity, { owner = null, stack, slot = -1, creative = false }) {
    this.position = position.clone();
    this.previous = position.clone();
    this.velocity = velocity.clone();
    this.dir = velocity.clone().normalize();
    this.owner = owner;
    this.stack = stack;
    this.slot = slot;
    this.creative = creative;
    this.loyalty = enchantLevel(stack, 'loyaute');
    this.state = 'flying';           // flying → stuck | dropped → returning
    this.age = 0;
    this.restTime = 0;
    this.removed = false;
    this.hitMobs = new Set();
    this.spin = 0;
  }

  get canPickUp() {
    return this.state !== 'flying' && this.age > 0.3;
  }

  /** Un tick de 50 ms. `ctx` : EntityManager. */
  tick(ctx) {
    this.age += TICK;
    this.previous.copy(this.position);
    const p = this.position, v = this.velocity, pl = this.owner ?? ctx.player;
    if (this.state === 'returning') {
      // Loyauté : il fond sur la main de son lanceur, toujours plus vite.
      const eye = pl?.eye ?? (pl ? new THREE.Vector3(pl.position.x, pl.position.y + 1.5, pl.position.z) : null);
      if (!eye || pl.dead) { this.state = 'dropped'; return; }
      const to = new THREE.Vector3().subVectors(eye, p);
      const d = to.length();
      const speed = Math.min(60, 8 + this.restTime * 30 * (0.5 + this.loyalty * 0.5));
      this.restTime += TICK;
      if (d < Math.max(1, speed * TICK)) { this.giveBack(pl, true); return; }
      v.copy(to).multiplyScalar(speed / d);
      p.addScaledVector(v, TICK);
      this.dir.copy(v).normalize();
      if (Math.random() < 0.6) events.emit('trident:trail', { x: p.x, y: p.y, z: p.z, loyal: true });
      return;
    }
    if (this.state !== 'flying') {
      this.restTime += TICK;
      if (this.loyalty > 0 && this.restTime > 0.25) {
        this.state = 'returning';
        this.restTime = 0;
        events.emit('trident:return', { x: p.x, y: p.y, z: p.z });
        return;
      }
      if (this.state === 'dropped') {
        // Il retombe et se couche au sol.
        v.y -= THROW_GRAVITY * TICK;
        p.addScaledVector(v, TICK);
        if (SOLID[ctx.reader.get(Math.floor(p.x), Math.floor(p.y - 0.05), Math.floor(p.z))]) {
          p.y = Math.floor(p.y - 0.05) + 1.05;
          v.set(0, 0, 0);
          if (this.dir.y < -0.2) this.dir.set(this.dir.x, -0.15, this.dir.z).normalize();
        }
      }
      this.tryPickUp(pl);
      if (p.y < MIN_Y) this.giveBack(pl, false);
      return;
    }
    // En vol : gravité légère, pas de sous-pas pour ne rien traverser.
    v.y -= THROW_GRAVITY * TICK;
    v.multiplyScalar(0.99);
    this.dir.copy(v).normalize();
    this.spin += TICK;
    const len = v.length() * TICK;
    const steps = Math.max(1, Math.ceil(len / 0.2));
    const s = v.clone().multiplyScalar(TICK / steps);
    for (let i = 0; i < steps; i++) {
      p.add(s);
      for (const m of ctx.mobs ?? []) {
        if (!m.alive || this.hitMobs.has(m)) continue;
        const q = m.position, hw = m.spec.width / 2 + 0.15;
        if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y - 0.1 && p.y < q.y + m.spec.height + 0.1) {
          this.hitMobs.add(m);
          const channel = canChannel(this.stack, ctx.world ?? pl?.world, q.x, q.y + m.spec.height, q.z);
          m.hurt(tridentDamage(this.stack, m) + (channel ? CHANNEL_DAMAGE : 0), { x: v.x, z: v.z }, { attacker: pl, knockback: 0.6, projectile: true });
          events.emit('trident:hit', { x: p.x, y: p.y, z: p.z, mob: m });
          // La foudre tombe sur la créature (rendu : la météo dessine l'éclair, voir main.js).
          if (channel) events.emit('trident:channel', { x: q.x, y: q.y, z: q.z, mob: m });
          // Il rebondit et retombe.
          v.set(-v.x * 0.05, 1.5, -v.z * 0.05);
          this.state = 'dropped';
          this.restTime = 0;
          return;
        }
      }
      const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
      if (SOLID[ctx.reader.get(bx, by, bz)]) {
        p.sub(s.clone().multiplyScalar(0.6));   // les dents restent plantées
        this.state = 'stuck';
        this.restTime = 0;
        v.set(0, 0, 0);
        events.emit('trident:stuck', { x: p.x, y: p.y, z: p.z, bx, by, bz, dir: { x: this.dir.x, y: this.dir.y, z: this.dir.z } });
        return;
      }
    }
    if (p.y < MIN_Y || this.age > 30 || !ctx.reader.ready(p.x, p.z)) this.giveBack(pl, false);
  }

  tryPickUp(pl) {
    if (!pl || pl.dead || !this.canPickUp) return;
    const q = pl.position, p = this.position;
    if (Math.abs(p.x - q.x) < 1 && Math.abs(p.z - q.z) < 1 && p.y > q.y - 0.6 && p.y < q.y + 2.2) this.giveBack(pl, true);
  }

  /** Rend le trident à son lanceur (dans la case d'où il est parti si elle est libre). */
  giveBack(pl, caught) {
    this.removed = true;
    if (!pl || this.creative) { if (caught) events.emit('trident:catch', { x: this.position.x, y: this.position.y, z: this.position.z }); return; }
    const inv = pl.inventory;
    const { id, count: _c, damage = 0, ench = null, ...extra } = this.stack;
    if (this.slot >= 0 && !inv.get(this.slot)) inv.set(this.slot, { ...this.stack, count: 1 });
    else {
      const left = inv.add(id, 1, damage, ench, Object.keys(extra).length ? extra : null);
      if (left > 0) pl.spawnDrop?.(pl.position.x, pl.position.y + 0.5, pl.position.z, { ...this.stack, count: 1 });
    }
    if (caught) events.emit('trident:catch', { x: this.position.x, y: this.position.y, z: this.position.z });
  }
}

/** Tous les tridents en jeu (un seul monde à la fois). */
export const thrown = [];

/** Lance le trident tenu par `player` (charge suffisante). */
export function throwTrident(player, manager = player.entities) {
  const stack = player.selectedStack;
  if (!stack || stack.id !== 'trident') return null;
  const dir = player.lookDir.clone().normalize();
  const eye = player.eye ?? new THREE.Vector3(player.position.x, player.position.y + 1.62, player.position.z);
  const from = new THREE.Vector3(eye.x, eye.y - 0.1, eye.z).addScaledVector(dir, 0.4);
  const t = new ThrownTrident(from, dir.multiplyScalar(THROW_SPEED), { owner: player, stack: { ...stack }, slot: player.selected, creative: player.creative });
  if (!player.creative) {
    player.useDurability?.(player.selected, 1);
    const still = player.inventory.get(player.selected);
    if (still) { t.stack = { ...still }; player.inventory.set(player.selected, null); }
    else return null; // il s'est brisé au lancer
  }
  thrown.push(t);
  if (manager?.group) attachModel(t, manager.group);
  events.emit('trident:throw', { x: from.x, y: from.y, z: from.z });
  return t;
}

/** Impulsion : le porteur part en vrille vers où il regarde. */
export function riptide(player) {
  const level = enchantLevel(player.selectedStack, 'impulsion');
  const dir = player.lookDir.clone().normalize();
  const speed = riptideSpeed(level);
  player.velocity.set(dir.x * speed, dir.y * speed + (player.onGround ? 4 : 0), dir.z * speed);
  player.onGround = false;
  player.riptide = RIPTIDE_SECONDS;
  player.riptideHits = new Set();
  player.fallDistance = 0;
  player.useDurability?.(player.selected, 1);
  events.emit('trident:riptide', { x: player.position.x, y: player.position.y, z: player.position.z, level });
}

// --- Geste du joueur -------------------------------------------------------------------------------------

registerItemUse({ key: 'trident' }, ({ player }) => {
  const s = player.selectedStack;
  if (enchantLevel(s, 'impulsion') > 0 && !canRiptide(player)) return true; // à sec : rien
  player.drawing = 1e-4;
  return true;
});

/** À chaque pas du joueur : lever du trident, lancer ou ruée au relâcher, coups de la ruée. */
export function updateTrident(player, dt) {
  if (player.riptide > 0) {
    player.riptide = Math.max(0, player.riptide - dt);
    player.fallDistance = 0;
    // La vrille blesse ce qu'elle traverse (une fois chacune).
    const q = player.position;
    for (const m of player.entities?.mobs ?? []) {
      if (!m.alive || player.riptideHits?.has(m)) continue;
      const p = m.position, hw = m.spec.width / 2 + 0.5;
      if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && q.y + 1.8 > p.y && q.y < p.y + m.spec.height) {
        player.riptideHits.add(m);
        m.hurt(tridentDamage(player.selectedStack, m), { x: player.velocity.x, z: player.velocity.z }, { attacker: player, knockback: 1 });
        events.emit('trident:hit', { x: p.x, y: p.y + m.spec.height / 2, z: p.z, mob: m });
      }
    }
    if (player.onGround && player.riptide < RIPTIDE_SECONDS - 0.2) player.riptide = 0;
  }
  if (!(player.drawing > 0) || player.heldItem?.key !== 'trident') return;
  if (player.mouse?.right) { player.drawing += dt; return; }
  const held = player.drawing;
  player.drawing = 0;
  if (held < CHARGE_MIN) return;
  if (enchantLevel(player.selectedStack, 'impulsion') > 0) { if (canRiptide(player)) riptide(player); return; }
  throwTrident(player);
}

// --- Gestionnaire d'entités : simulation et rendu -------------------------------------------------------

const FORWARD = new THREE.Vector3(0, 0, 1);
let buildModel = null; // chargé à la demande (rendu seulement)
function attachModel(t, parent) {
  if (!buildModel) return;
  t.model = buildModel();
  parent.add(t.model);
}
/** Branche le dessin des tridents (appelé par main.js, pas sous Node). */
export function setTridentModel(build, dispose, tint) {
  buildModel = build;
  attachModel.dispose = dispose;
  attachModel.tint = tint;
}

ENTITY_TICKERS.push((manager) => {
  for (const t of thrown) t.tick(manager);
  for (let i = thrown.length - 1; i >= 0; i--) {
    if (!thrown[i].removed) continue;
    if (thrown[i].model) attachModel.dispose?.(thrown[i].model);
    thrown.splice(i, 1);
  }
});

ENTITY_RENDERERS.push((manager, alpha, time) => {
  const g = manager.group;
  for (const t of thrown) {
    if (!t.model && g && buildModel) attachModel(t, g);
    if (!t.model) continue;
    t.model.position.lerpVectors(t.previous, t.position, alpha);
    t.model.quaternion.setFromUnitVectors(FORWARD, t.dir);
    // Lancé : il vrille un peu sur lui-même ; au retour, il pivote pour revenir la hampe en avant.
    if (t.state === 'flying' || t.state === 'returning') t.model.rotateZ(time * (t.state === 'returning' ? 18 : 6));
  }
  attachModel.tint?.(0.3 + 0.75 * (manager.cycle?.daylight ?? 1));
});

/** Au déchargement d'un monde : les tridents en l'air reviennent dans l'inventaire. */
export function recallTridents() {
  for (const t of thrown) { if (!t.removed) t.giveBack(t.owner, false); if (t.model) attachModel.dispose?.(t.model); }
  thrown.length = 0;
}
