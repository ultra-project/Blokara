// Véhicules : bateau (sur l'eau) et wagonnet (sur les rails). Le joueur y monte d'un clic droit, les
// conduit avec les touches de déplacement et en descend en s'accroupissant. Deux coups les cassent
// (un seul en Créatif) : ils redonnent leur objet.
//
// Bateau : il flotte à la surface, avance et tourne selon les touches ; à terre il ne fait que glisser.
// Wagonnet : il suit les rails (droits et virages), garde son élan et ralentit doucement ; le rail
// propulseur le relance jusqu'à 8 blocs/s. Le passager peut le pousser dans le sens de son regard.
import { Body, TICK } from './Body.js';
import { IS_WATER } from './blockReader.js';
import { buildModel, disposeModel } from './models.js';
import { BLOCK_DEFS } from '../world/blocks.js';

export const BOAT_SPEED = 6;        // blocs/s en avant
export const BOAT_TURN = 2.6;       // rad/s
export const CART_MAX = 8;          // blocs/s
export const CART_PUSH = 4;         // blocs/s atteints en poussant
const RAIL_DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

const SPECS = {
  bateau: { width: 1.3, height: 0.6, seat: 0.15, hits: 2 },
  wagonnet: { width: 0.98, height: 0.7, seat: 0.25, hits: 2 },
};

/** Les deux sorties d'un rail de forme `shape` (ns, ew, ne, nw, se, sw), en directions [dx, dz]. */
export function railExits(shape) {
  if (shape === 'ns') return [RAIL_DIRS.n, RAIL_DIRS.s];
  if (shape === 'ew') return [RAIL_DIRS.e, RAIL_DIRS.w];
  return [RAIL_DIRS[shape[0]], RAIL_DIRS[shape[1]]];
}

let nextId = 1;

export class Vehicle {
  /** @param type 'bateau' ou 'wagonnet' ; `wood` : essence du bateau ; `item` : objet rendu à la casse. */
  constructor(type, x, y, z, { wood = 'chene', yaw = 0, item = null } = {}) {
    const spec = SPECS[type];
    if (!spec) throw new Error(`Véhicule inconnu : ${type}`);
    this.id = nextId++;
    this.type = type;
    this.spec = spec;
    this.wood = wood;
    this.item = item ?? (type === 'bateau' ? `bateau_${wood}` : 'wagonnet');
    this.body = new Body(spec.width, spec.height);
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    this.body.stepHeight = type === 'bateau' ? 0 : 0.1;
    this.yaw = yaw;
    this.prevYaw = yaw;
    this.rider = null;
    this.damage = 0;
    this.hurtTime = 0;
    this.removed = false;
    this.onRail = false;
    this.model = null;
    this.shown = { x, y, z, yaw };
  }

  get position() { return this.body.position; }
  get alive() { return !this.removed; }

  /** Position des pieds du passager. */
  seat() {
    const s = this.shown;
    return { x: s.x, y: s.y + this.spec.seat - 0.35, z: s.z };
  }

  /** Touches du passager : avant/arrière (−1..1) et virage (−1..1). */
  input() {
    const r = this.rider;
    if (!r || typeof r.isAction !== 'function') return { fwd: 0, turn: 0 };
    return {
      fwd: (r.isAction('forward') ? 1 : 0) - (r.isAction('back') ? 1 : 0),
      turn: (r.isAction('left') ? 1 : 0) - (r.isAction('right') ? 1 : 0),
    };
  }

  /** Un tick de 50 ms. `ctx` : EntityManager (reader). */
  tick(ctx) {
    this.prevYaw = this.yaw;
    if (this.hurtTime > 0) this.hurtTime -= TICK;
    if (this.type === 'bateau') this.tickBoat(ctx.reader);
    else this.tickCart(ctx.reader);
    if (this.body.position.y < -128) this.removed = true;
    const p = this.body.position;
    this.shown.x = p.x; this.shown.y = p.y; this.shown.z = p.z; this.shown.yaw = this.yaw;
  }

  tickBoat(reader) {
    const b = this.body, p = b.position, v = b.velocity;
    const { fwd, turn } = this.input();
    // Flottaison : la coque reste posée sur la surface de l'eau.
    const bx = Math.floor(p.x), bz = Math.floor(p.z);
    let top = null;
    for (const y of [Math.floor(p.y + 0.15), Math.floor(p.y - 0.3)]) if (IS_WATER[reader.get(bx, y, bz)] === 1) { top = y; break; }
    const afloat = top !== null;
    b.swimmer = afloat;
    b.gravityScale = afloat ? 0 : 1;
    if (afloat) {
      while (IS_WATER[reader.get(bx, top + 1, bz)] === 1 && top < p.y + 4) top++;
      // La coque se pose en douceur sur la surface (un peu sous le bord de la case d'eau).
      p.y += (top + 0.9 - p.y) * 0.5;
      v.y = 0;
    }
    this.yaw += turn * BOAT_TURN * TICK;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const speed = afloat ? BOAT_SPEED : 1;
    if (fwd !== 0) {
      v.x += fx * fwd * speed * (afloat ? 0.12 : 0.3);
      v.z += fz * fwd * speed * (afloat ? 0.12 : 0.3);
    }
    const drag = afloat ? 0.93 : 0.6;
    v.x *= drag; v.z *= drag;
    const h = Math.hypot(v.x, v.z), max = fwd < 0 ? speed * 0.5 : speed;
    if (h > max) { v.x *= max / h; v.z *= max / h; }
    b.step(reader);
  }

  /** Rail sous le wagonnet (case des roues), ou null. */
  railAt(reader) {
    const p = this.body.position;
    const x = Math.floor(p.x), z = Math.floor(p.z);
    for (const y of [Math.floor(p.y + 0.1), Math.floor(p.y - 0.4)]) {
      const d = BLOCK_DEFS[reader.get(x, y, z)];
      if (d?.rail) return { x, y, z, def: d };
    }
    return null;
  }

  tickCart(reader) {
    const b = this.body, p = b.position, v = b.velocity;
    const rail = this.railAt(reader);
    this.onRail = !!rail;
    if (!rail) {
      v.x *= 0.8; v.z *= 0.8;
      b.step(reader);
      return;
    }
    const [a, c] = railExits(rail.def.state.shape);
    const cx = rail.x + 0.5, cz = rail.z + 0.5;
    let speed = Math.hypot(v.x, v.z);
    // Sens de marche : la vitesse actuelle, ou (à l'arrêt) le regard du passager, ou l'orientation du wagonnet.
    let dir = speed > 0.05 ? [v.x / speed, v.z / speed] : null;
    const { fwd } = this.input();
    const look = this.rider && fwd !== 0 && Number.isFinite(this.rider.yaw)
      ? [-Math.sin(this.rider.yaw) * fwd, -Math.cos(this.rider.yaw) * fwd] : null;
    if (!dir) dir = look ?? [Math.sin(this.yaw), Math.cos(this.yaw)];
    // Sortie choisie : celle qui va le plus dans le sens de marche.
    const dot = (e) => e[0] * dir[0] + e[1] * dir[1];
    let exit = dot(a) >= dot(c) ? a : c;
    const straight = a[0] === -c[0] && a[1] === -c[1];
    if (!straight) {
      // Virage : on arrive par le côté opposé au sens de marche ; au centre de la case, on repart par
      // l'autre sortie.
      const same = (e, f) => Math.abs(e[0] - f[0]) + Math.abs(e[1] - f[1]) < 0.5;
      const back = [-dir[0], -dir[1]];
      const from = same(a, back) ? a : same(c, back) ? c : null;
      if (from) {
        const other = from === a ? c : a;
        const along = (p.x - cx) * dir[0] + (p.z - cz) * dir[1];
        if (along >= -speed * TICK - 1e-3) { p.x = cx; p.z = cz; exit = other; }
        else exit = [dir[0], dir[1]];
      }
    }
    // Le wagonnet se recale sur l'axe de la voie.
    if (exit[0] === 0) p.x += (cx - p.x) * 0.5;
    else p.z += (cz - p.z) * 0.5;
    // Élan : frottement léger ; le passager pousse dans le sens de son regard, ou freine.
    speed *= 0.995;
    if (look) {
      const push = look[0] * exit[0] + look[1] * exit[1];
      if (push > 0.3 && speed < CART_PUSH) speed = Math.min(CART_PUSH, speed + 0.25);
      else if (push < -0.3) speed *= 0.85;
    }
    if (rail.def.boost) speed = Math.min(CART_MAX, Math.max(speed, 1) + 0.6);
    if (speed < 0.02) speed = 0;
    v.x = exit[0] * speed;
    v.z = exit[1] * speed;
    this.yaw = Math.atan2(exit[0], exit[1]);
    b.step(reader);
    if (b.hitWall) { v.x = 0; v.z = 0; }
  }

  /** Coup du joueur. Retourne true si le véhicule est cassé. */
  hit(creative = false) {
    if (this.hurtTime > 0) return false;
    this.hurtTime = 0.25;
    this.damage++;
    if (creative || this.damage >= this.spec.hits) { this.removed = true; return true; }
    return false;
  }

  serialize() {
    const p = this.position;
    return { t: this.type, w: this.wood, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), yaw: +this.yaw.toFixed(3) };
  }

  attach(parent) {
    this.model = buildModel(this.type, this.type === 'bateau' ? this.wood : '');
    parent.add(this.model.group);
  }

  detach() {
    if (this.model) disposeModel(this.model);
    this.model = null;
  }

  /** Position et cap interpolés (rendu, siège du passager). */
  render(alpha) {
    const b = this.body;
    const s = this.shown;
    s.x = b.previous.x + (b.position.x - b.previous.x) * alpha;
    s.y = b.previous.y + (b.position.y - b.previous.y) * alpha;
    s.z = b.previous.z + (b.position.z - b.previous.z) * alpha;
    let d = this.yaw - this.prevYaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    s.yaw = this.prevYaw + d * alpha;
    if (!this.model) return;
    const g = this.model.group;
    g.position.set(s.x, s.y, s.z);
    g.rotation.y = s.yaw;
    // Petit tangage du bateau sur l'eau, secousse au coup.
    g.rotation.z = this.hurtTime > 0 ? Math.sin(this.hurtTime * 40) * 0.12 : 0;
  }
}
