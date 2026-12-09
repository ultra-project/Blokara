// Projectiles lancés par le joueur (lot 5c) :
//  - Potions jetables : la fiole vole en cloche et éclate au premier obstacle ; l'effet touche le joueur
//    et les créatures dans un rayon de 4 blocs, plus fort au centre.
//  - Potions persistantes : elles éclatent pareil, puis laissent un nuage coloré au sol pendant 15 s
//    (il se resserre peu à peu) ; qui s'y tient reçoit l'effet par petites doses.
//  - Fusées de feu d'artifice : posées sur un bloc, elles montent en sifflant avec une traînée
//    d'étincelles, puis éclatent en une gerbe de carrés lumineux.
//
// Le système est indépendant du rendu : sans scène (tests), il calcule tout mais ne dessine rien.
// Il écoute les événements 'potion:throw' et 'firework:launch' et publie 'potion:splash',
// 'potion:cloud', 'firework:trail', 'firework:burst'.
import { BOOST_SECONDS } from './elytres.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { registerItemUse } from './itemUse.js';
import { events } from '../events.js';

export const POTION_GRAVITY = 20;
export const POTION_SPEED = 13;
export const SPLASH_RADIUS = 4;
export const CLOUD_SECONDS = 15;
export const CLOUD_RADIUS = 3;
export const ROCKET_FLIGHT = [1.1, 1.6]; // s de vol avant l'éclatement

/** Palettes des gerbes : chaque fusée en tire une. */
export const FIREWORK_PALETTES = [
  [[1, 0.25, 0.3], [1, 0.75, 0.2], [1, 1, 0.85]],
  [[0.3, 0.6, 1], [0.6, 0.9, 1], [1, 1, 1]],
  [[0.4, 1, 0.45], [0.95, 1, 0.4], [1, 1, 0.9]],
  [[0.85, 0.35, 1], [1, 0.5, 0.85], [0.6, 0.7, 1]],
  [[1, 0.55, 0.15], [1, 0.85, 0.35], [1, 0.35, 0.2]],
  [[0.3, 1, 0.95], [0.3, 0.55, 1], [0.9, 1, 1]],
];
export const BURST_SHAPES = ['sphere', 'anneau', 'etoile', 'saule'];

const solidAt = (world, x, y, z) => !!BLOCK_DEFS[world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))]?.solid;

export class Throwables {
  /**
   * @param o { world, player, entities (mobs), scene (facultatif, THREE.Scene), THREE (module, si scène),
   *            rng }
   */
  constructor({ world, player = null, entities = null, scene = null, THREE = null, rng = Math.random } = {}) {
    this.world = world;
    this.player = player;
    this.entities = entities;
    this.scene = scene;
    this.THREE = THREE;
    this.rng = rng;
    this.potions = [];
    this.clouds = [];
    this.rockets = [];
    this.off = [
      events.on('potion:throw', (e) => this.throwPotion(e.id, e.from, e.dir)),
      events.on('firework:launch', (e) => this.launchRocket(e.x, e.y, e.z)),
    ];
  }

  dispose() {
    this.off.forEach((fn) => fn());
    for (const o of [...this.potions, ...this.rockets]) this.removeMesh(o);
    this.potions.length = this.clouds.length = this.rockets.length = 0;
  }

  // --- Objets dessinés ---------------------------------------------------------------------------------

  mesh(kind, color) {
    const T = this.THREE;
    if (!this.scene || !T) return null;
    const g = new T.Group();
    const add = (w, h, d, c, y = 0) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c }));
      m.position.y = y; g.add(m);
    };
    if (kind === 'potion') {
      add(0.26, 0.24, 0.26, color);
      add(0.1, 0.12, 0.1, 0xd8eef4, 0.17);
      add(0.12, 0.05, 0.12, 0x8a6232, 0.25);
    } else {
      add(0.16, 0.42, 0.16, color, 0.1);
      add(0.1, 0.1, 0.1, 0xf0e0c0, 0.36);
      add(0.04, 0.5, 0.04, 0x8a6232, -0.3);
    }
    this.scene.add(g);
    return g;
  }

  removeMesh(o) {
    if (!o.mesh) return;
    o.mesh.parent?.remove(o.mesh);
    o.mesh.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); });
    o.mesh = null;
  }

  // --- Potions --------------------------------------------------------------------------------------------

  throwPotion(id, from, dir) {
    const it = getItem(id);
    if (!it?.potion?.thrown) return null;
    const color = parseInt((it.icon?.color ?? '#ffffff').slice(1), 16);
    const n = Math.hypot(dir.x, dir.y, dir.z) || 1;
    const p = {
      id, effect: it.potion.effect, lingering: it.potion.thrown === 'persistante', color,
      x: from.x, y: from.y, z: from.z,
      vx: dir.x / n * POTION_SPEED, vy: dir.y / n * POTION_SPEED + 2.5, vz: dir.z / n * POTION_SPEED,
      age: 0, spin: 0, mesh: this.mesh('potion', color),
    };
    this.potions.push(p);
    return p;
  }

  /** Éclatement : effet de zone, nuage pour les persistantes, événement pour les particules et le son. */
  splash(p) {
    const r2 = SPLASH_RADIUS * SPLASH_RADIUS;
    const e = p.effect;
    const pl = this.player;
    if (pl && !pl.dead && pl.vitals && !p.lingering) {
      const q = pl.position;
      const d2 = (q.x - p.x) ** 2 + (q.y + 0.9 - p.y) ** 2 + (q.z - p.z) ** 2;
      if (d2 < r2) {
        const k = 1 - Math.sqrt(d2) / SPLASH_RADIUS * 0.75;
        // Fiole sans effet (eau, bases) : elle mouille, et éteint le feu.
        if (!e) pl.vitals.fire = 0;
        else pl.vitals.addEffect(e.type, Math.round((e.seconds ?? 0) * 0.75 * k), { amount: Math.max(1, Math.round((e.amount ?? 0) * k)), level: e.level ?? 1 });
      }
    }
    if (!p.lingering && e) for (const m of this.entities?.mobs ?? []) this.affectMob(m, p, r2);
    if (p.lingering && e) {
      this.clouds.push({ x: p.x, y: Math.floor(p.y) + 0.05, z: p.z, effect: e, color: p.color, age: 0, tick: 0, puff: 0 });
    }
    events.emit('potion:splash', { x: p.x, y: p.y, z: p.z, color: p.color, lingering: p.lingering });
  }

  affectMob(m, p, r2) {
    if (!m.alive) return;
    const d2 = (m.position.x - p.x) ** 2 + (m.position.y - p.y) ** 2 + (m.position.z - p.z) ** 2;
    if (d2 >= r2) return;
    const t = p.effect.type;
    if (t === 'soin') m.hp = Math.min(m.maxHp, m.hp + (p.effect.amount ?? 4));
    else if (t === 'poison') m.damage?.(Math.min(Math.max(0, m.hp - 1), 4 * (p.effect.level ?? 1)));
    // Les autres effets s'installent sur la créature (faiblesse du villageois zombie à guérir, rapidité, blessure…).
    if (t !== 'soin' && t !== 'poison') m.applyEffect?.(p.effect, p.color ?? 0xffffff);
  }

  // --- Fusées -----------------------------------------------------------------------------------------------

  launchRocket(x, y, z) {
    const palette = FIREWORK_PALETTES[Math.floor(this.rng() * FIREWORK_PALETTES.length)];
    const shape = BURST_SHAPES[Math.floor(this.rng() * BURST_SHAPES.length)];
    const r = {
      x, y, z, vx: (this.rng() - 0.5) * 1.2, vy: 4, vz: (this.rng() - 0.5) * 1.2,
      age: 0, flight: ROCKET_FLIGHT[0] + this.rng() * (ROCKET_FLIGHT[1] - ROCKET_FLIGHT[0]),
      palette, shape, mesh: this.mesh('rocket', 0xc83a2a),
    };
    this.rockets.push(r);
    events.emit('firework:launch-sound', { x, y, z });
    return r;
  }

  // --- Simulation ----------------------------------------------------------------------------------------------

  update(dt) {
    dt = Math.min(dt, 0.1);
    for (const p of this.potions) {
      p.age += dt;
      p.vy -= POTION_GRAVITY * dt;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy, p.vz) * dt / 0.2));
      for (let i = 0; i < steps && !p.done; i++) {
        p.x += p.vx * dt / steps; p.y += p.vy * dt / steps; p.z += p.vz * dt / steps;
        if (solidAt(this.world, p.x, p.y, p.z) || this.hitsMob(p) || p.age > 8) { p.done = true; this.splash(p); }
      }
      if (p.mesh) { p.mesh.position.set(p.x, p.y, p.z); p.mesh.rotation.z = p.age * 9; p.mesh.rotation.x = p.age * 5; }
    }
    for (const p of this.potions) if (p.done) this.removeMesh(p);
    this.potions = this.potions.filter((p) => !p.done);

    for (const c of this.clouds) {
      c.age += dt;
      c.tick += dt;
      c.puff += dt;
      c.radius = CLOUD_RADIUS * (1 - 0.6 * c.age / CLOUD_SECONDS);
      if (c.puff >= 0.05) { c.puff = 0; events.emit('potion:cloud', { x: c.x, y: c.y, z: c.z, radius: c.radius, color: c.color }); }
      if (c.tick >= 1) {
        c.tick = 0;
        const pl = this.player, q = pl?.position;
        if (q && !pl.dead && pl.vitals && Math.hypot(q.x - c.x, q.z - c.z) < c.radius && Math.abs(q.y - c.y) < 2) {
          const e = c.effect;
          pl.vitals.addEffect(e.type, Math.max(2, Math.round((e.seconds ?? 0) / 4)), { amount: Math.max(1, Math.round((e.amount ?? 0) / 4)), level: e.level ?? 1 });
        }
        // Les créatures dans le nuage prennent aussi l'effet (faiblesse d'un villageois zombie à guérir…).
        if (c.effect.type !== 'soin' && c.effect.type !== 'poison') {
          for (const m of this.entities?.mobs ?? []) {
            if (m.alive && Math.hypot(m.position.x - c.x, m.position.z - c.z) < c.radius && Math.abs(m.position.y - c.y) < 2) m.applyEffect?.(c.effect, c.color);
          }
        }
      }
    }
    this.clouds = this.clouds.filter((c) => c.age < CLOUD_SECONDS);

    for (const r of this.rockets) {
      r.age += dt;
      r.vy = Math.min(22, r.vy + 34 * dt); // accélère en montant
      r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
      events.emit('firework:trail', { x: r.x, y: r.y - 0.3, z: r.z });
      if (r.mesh) { r.mesh.position.set(r.x, r.y, r.z); r.mesh.rotation.y = r.age * 12; }
      if (r.age >= r.flight || solidAt(this.world, r.x, r.y + 0.4, r.z)) {
        r.done = true;
        events.emit('firework:burst', { x: r.x, y: r.y, z: r.z, palette: r.palette, shape: r.shape });
      }
    }
    for (const r of this.rockets) if (r.done) this.removeMesh(r);
    this.rockets = this.rockets.filter((r) => !r.done);
  }

  hitsMob(p) {
    for (const m of this.entities?.mobs ?? []) {
      if (!m.alive) continue;
      const q = m.position, hw = (m.spec?.width ?? 0.6) / 2 + 0.15;
      if (Math.abs(p.x - q.x) < hw && Math.abs(p.z - q.z) < hw && p.y > q.y && p.y < q.y + (m.spec?.height ?? 1.8)) return true;
    }
    return false;
  }
}

// --- Gestes du joueur -------------------------------------------------------------------------------------------

/** Lancer une potion jetable ou persistante (clic droit) : la fiole part dans la direction du regard. */
function throwHeld({ player, item }) {
  if (!item?.potion?.thrown) return false;
  if (player.throwReady && performance.now() < player.throwReady) return true;
  player.throwReady = performance.now() + 400;
  const eye = player.eye ?? { x: player.position.x, y: player.position.y + 1.62, z: player.position.z };
  const d = player.lookDir ?? { x: 0, y: 0, z: -1 };
  events.emit('potion:throw', { id: item.key, from: { x: eye.x + d.x * 0.4, y: eye.y - 0.1 + d.y * 0.4, z: eye.z + d.z * 0.4 }, dir: { x: d.x, y: d.y, z: d.z } });
  events.emit('player:swing', {});
  if (!player.creative) {
    player.inventory.removeFrom(player.selected, 1);
  }
  return true;
}

/** Fusée : posée sur la face visée d'un bloc, elle décolle. */
function launchHeld({ player, target }) {
  // En plané avec des élytres : la fusée pousse le joueur vers où il regarde (src/gameplay/elytres.js).
  if (player.gliding) {
    player.boostTime = BOOST_SECONDS;
    events.emit('elytres:boost', { x: player.position.x, y: player.position.y, z: player.position.z });
    if (!player.creative) player.inventory.removeFrom(player.selected, 1);
    return true;
  }
  const t = target ?? player.target;
  if (!t?.pos) return false;
  const n = t.normal ?? { x: 0, y: 1, z: 0 };
  events.emit('firework:launch', { x: t.pos.x + 0.5 + n.x * 0.6, y: t.pos.y + 0.5 + n.y * 0.6, z: t.pos.z + 0.5 + n.z * 0.6 });
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  return true;
}

export function registerThrowableItems(itemsList) {
  for (const it of itemsList) if (it.potion?.thrown) registerItemUse({ key: it.key }, throwHeld);
  registerItemUse({ key: 'fusee_artifice' }, launchHeld);
}
