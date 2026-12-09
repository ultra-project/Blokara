// Véhicules : bateau (sur l'eau) et wagonnet (sur les rails). Le joueur y monte d'un clic droit, les
// conduit avec les touches de déplacement et en descend en s'accroupissant (sur la berge ou à côté de la
// voie quand c'est possible). Deux coups les cassent (un seul en Créatif) : ils redonnent leur objet.
//
// Bateau : barque à rames. La coque s'enfonce un peu dans l'eau et tangue ; elle prend de l'élan, glisse
// sur sa lancée et dérive peu de côté (quille). Les virages font ramer une seule rame, et la vue du
// passager tourne avec la barque. À terre, elle ne fait que glisser lentement.
// Wagonnet : il suit les rails (droits, virages et pentes), garde son élan et ralentit doucement ; il
// prend de la vitesse dans les descentes, en perd dans les montées et redescend s'il n'arrive pas en
// haut. Le rail propulseur le relance ; il s'arrête au bout de la voie. Le passager le pousse dans le
// sens de son regard (ou freine en regardant en arrière) ; à pied, on pousse un wagonnet vide en
// marchant dedans.
import { Body, TICK } from './Body.js';
import { IS_WATER, SOLID, LIQUID } from './blockReader.js';
import { buildModel, disposeModel } from './models.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { events } from '../events.js';

export const BOAT_SPEED = 7;        // blocs/s en avant (à pleine nage)
export const BOAT_TURN = 2.2;       // rad/s
export const CART_MAX = 10;         // blocs/s
export const CART_PUSH = 4;         // blocs/s atteints en poussant
export const SLOPE_ACCEL = 9;       // blocs/s² gagnés (ou perdus) sur une pente
const RAIL_DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

// `seat` : hauteur des pieds du passager assis, par rapport au bas du véhicule (cuisses posées sur le banc
// ou le plancher, jambes allongées vers l'avant). `draft` : tirant d'eau de la coque.
const SPECS = {
  bateau: { width: 1.375, height: 0.62, seat: -0.2, hits: 2, draft: 0.13 },
  wagonnet: { width: 0.98, height: 0.95, seat: -0.27, hits: 2 },
};

/** Les deux sorties d'un rail de forme `shape` (ns, ew, ne, nw, se, sw, an, ae, as, aw), en directions [dx, dz]. */
export function railExits(shape) {
  if (shape === 'ns') return [RAIL_DIRS.n, RAIL_DIRS.s];
  if (shape === 'ew') return [RAIL_DIRS.e, RAIL_DIRS.w];
  if (shape[0] === 'a') {
    const up = RAIL_DIRS[shape[1]];
    return [up, [-up[0] || 0, -up[1] || 0]];
  }
  return [RAIL_DIRS[shape[0]], RAIL_DIRS[shape[1]]];
}

/** Direction [dx, dz] vers laquelle monte un rail en pente, ou null. */
export function railUp(shape) {
  return shape?.[0] === 'a' ? RAIL_DIRS[shape[1]] : null;
}

/** Hauteur de la voie en (px, pz) sur le rail de la case (x, y, z) : y, ou y..y+1 sur une pente. */
export function railHeight(rail, px, pz) {
  const up = railUp(rail.def.state.shape);
  if (!up) return rail.y;
  const fx = Math.min(1, Math.max(0, px - rail.x)), fz = Math.min(1, Math.max(0, pz - rail.z));
  const t = up[0] > 0 ? fx : up[0] < 0 ? 1 - fx : up[1] > 0 ? fz : 1 - fz;
  return rail.y + t;
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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
    this.afloat = false;
    this.age = (this.id * 0.37) % 7;  // décale le tangage d'une barque à l'autre
    this.turnRate = 0;                 // bateau : vitesse de virage (rad/s), avec inertie
    this.oars = { l: 0, r: 0, pl: 0, pr: 0 }; // phase et effort de chaque rame
    this.pitch = 0;                    // wagonnet : inclinaison sur une pente
    this.prevPitch = 0;
    this.wheels = 0;                   // wagonnet : rotation des roues (rad)
    this.prevWheels = 0;
    this.model = null;
    this.camYaw = null;                // dernier cap montré au passager (la vue tourne avec la barque)
    this.shown = { x, y, z, yaw };
  }

  get position() { return this.body.position; }
  get alive() { return !this.removed; }

  /** Position des pieds du passager (assis). */
  seat() {
    const s = this.shown;
    if (this.type === 'wagonnet' && Math.abs(s.pitch ?? 0) > 0.01) {
      // Sur une pente, le passager reste au milieu de la caisse inclinée.
      return { x: s.x, y: s.y + this.spec.seat + 0.1, z: s.z };
    }
    return { x: s.x, y: s.y + this.spec.seat + (s.bob ?? 0), z: s.z };
  }

  /** Touches du passager : avant/arrière (−1..1) et virage (−1..1, + à gauche). */
  input() {
    const r = this.rider;
    if (!r || typeof r.isAction !== 'function') return { fwd: 0, turn: 0 };
    return {
      fwd: (r.isAction('forward') ? 1 : 0) - (r.isAction('back') ? 1 : 0),
      turn: (r.isAction('left') ? 1 : 0) - (r.isAction('right') ? 1 : 0),
    };
  }

  /** Un tick de 50 ms. `ctx` : EntityManager (reader, player). */
  tick(ctx) {
    this.prevYaw = this.yaw;
    this.prevPitch = this.pitch;
    this.prevWheels = this.wheels;
    this.age += TICK;
    if (this.hurtTime > 0) this.hurtTime -= TICK;
    if (this.type === 'bateau') this.tickBoat(ctx.reader);
    else this.tickCart(ctx.reader, ctx.player);
    if (this.body.position.y < -128) this.removed = true;
    const p = this.body.position;
    this.shown.x = p.x; this.shown.y = p.y; this.shown.z = p.z; this.shown.yaw = this.yaw;
  }

  // --- Bateau ---------------------------------------------------------------------------------------

  tickBoat(reader) {
    const b = this.body, p = b.position, v = b.velocity;
    const { fwd, turn } = this.input();
    // Flottaison : la coque s'enfonce de son tirant d'eau sous la surface.
    const bx = Math.floor(p.x), bz = Math.floor(p.z);
    let top = null;
    for (const y of [Math.floor(p.y + 0.3), Math.floor(p.y - 0.2)]) if (IS_WATER[reader.get(bx, y, bz)] === 1) { top = y; break; }
    const afloat = top !== null;
    this.afloat = afloat;
    b.swimmer = afloat;
    b.gravityScale = afloat ? 0 : 1;
    if (afloat) {
      while (IS_WATER[reader.get(bx, top + 1, bz)] === 1 && top < p.y + 4) top++;
      this.surface = top + 0.9;
      p.y += (this.surface - this.spec.draft - p.y) * 0.4;
      v.y = 0;
    }
    // Virage avec inertie (la barque met un instant à pivoter et à s'arrêter de tourner).
    const want = turn * BOAT_TURN * (afloat ? 1 : 0.3);
    this.turnRate += (want - this.turnRate) * 0.22;
    this.yaw += this.turnRate * TICK;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    // Vitesse le long de la coque et en travers (la quille empêche presque toute dérive).
    let along = v.x * fx + v.z * fz, side = v.x * fz - v.z * fx;
    if (afloat) {
      if (fwd > 0) along += (BOAT_SPEED - along) * 0.075;
      else if (fwd < 0) along += (-BOAT_SPEED * 0.45 - along) * 0.07;
      else along *= 0.975; // glisse sur sa lancée
      side *= 0.75;
    } else {
      along = fwd !== 0 ? fwd * 1 : along * 0.6;
      side *= 0.5;
    }
    v.x = fx * along + fz * side;
    v.z = fz * along - fx * side;
    const before = Math.hypot(v.x, v.z);
    b.step(reader);
    if (b.hitWall && before > 3) {
      events.emit('vehicle:bump', { type: 'bateau', x: p.x, y: p.y, z: p.z, speed: before });
      this.hurtTime = Math.max(this.hurtTime, 0.12);
    }
    // Rames : chacune rame vers l'avant (+) ou à rebours (−) ; un virage ne fait ramer qu'un côté.
    const o = this.oars;
    const pl = this.rider ? clamp(fwd - turn, -1, 1) : 0, pr = this.rider ? clamp(fwd + turn, -1, 1) : 0;
    o.pl += (pl - o.pl) * 0.3; o.pr += (pr - o.pr) * 0.3;
    const rate = Math.PI * 2 * 0.85 * TICK; // un coup de rame toutes les 1,2 s
    const prevL = o.l, prevR = o.r;
    if (Math.abs(pl) > 0) o.l += rate * Math.sign(pl);
    else o.l += wrap(0 - o.l) * 0.15; // la rame revient au repos
    if (Math.abs(pr) > 0) o.r += rate * Math.sign(pr);
    else o.r += wrap(0 - o.r) * 0.15;
    if (afloat) {
      // La pelle entre dans l'eau : petite gerbe de chaque côté.
      const port = (prev, now, s) => {
        if (Math.floor((prev - Math.PI / 2) / (Math.PI * 2)) === Math.floor((now - Math.PI / 2) / (Math.PI * 2))) return;
        const lx = fz * s, lz = -fx * s; // côté de la rame
        events.emit('vehicle:oar', { x: p.x + lx * 1.55 - fx * 0.35, y: this.surface, z: p.z + lz * 1.55 - fz * 0.35 });
      };
      port(prevL, o.l, 1);
      port(prevR, o.r, -1);
      const speed = Math.hypot(v.x, v.z);
      if (speed > 1.2) events.emit('vehicle:wake', { x: p.x, y: this.surface, z: p.z, yaw: this.yaw, speed });
    }
  }

  // --- Wagonnet -------------------------------------------------------------------------------------

  /** Rail sous le wagonnet (case des roues), ou null. */
  railAt(reader, px = this.body.position.x, py = this.body.position.y, pz = this.body.position.z) {
    const x = Math.floor(px), z = Math.floor(pz);
    for (const y of [Math.floor(py + 0.1), Math.floor(py - 0.4)]) {
      const d = BLOCK_DEFS[reader.get(x, y, z)];
      if (d?.rail) return { x, y, z, def: d };
    }
    return null;
  }

  /** Rail de la case voisine (x, z) dans laquelle on entre depuis `from` : même hauteur, ou un bloc plus haut ou plus bas. */
  nextRail(reader, from, x, z) {
    for (const y of [from.y, from.y + 1, from.y - 1]) {
      const d = BLOCK_DEFS[reader.get(x, y, z)];
      if (d?.rail) return { x, y, z, def: d };
    }
    return null;
  }

  tickCart(reader, player = null) {
    const b = this.body, p = b.position, v = b.velocity;
    const rail = this.railAt(reader);
    this.onRail = !!rail;
    if (!rail) {
      // Hors des rails : il roule mal et s'arrête vite.
      b.gravityScale = 1;
      v.x *= 0.8; v.z *= 0.8;
      b.step(reader);
      this.pitch *= 0.7;
      return;
    }
    const shape = rail.def.state.shape;
    const [a, c] = railExits(shape);
    const cx = rail.x + 0.5, cz = rail.z + 0.5;
    let speed = Math.hypot(v.x, v.z);
    // Sens de marche : la vitesse actuelle, ou (à l'arrêt) le regard du passager, ou l'orientation du wagonnet.
    let dir = speed > 0.05 ? [v.x / speed, v.z / speed] : null;
    const { fwd } = this.input();
    const look = this.rider && fwd !== 0 && Number.isFinite(this.rider.yaw)
      ? [-Math.sin(this.rider.yaw) * fwd, -Math.cos(this.rider.yaw) * fwd] : null;
    // À pied : on pousse un wagonnet vide en marchant dedans.
    let shove = null;
    if (!this.rider && player && !player.vehicle && player.position && player.velocity) {
      const dx = p.x - player.position.x, dz = p.z - player.position.z, dy = player.position.y - p.y;
      const pv = player.velocity, ps = Math.hypot(pv.x, pv.z);
      if (Math.hypot(dx, dz) < 0.85 && dy > -1.6 && dy < 0.9 && ps > 0.5 && pv.x * dx + pv.z * dz > 0) shove = [pv.x / ps, pv.z / ps, ps];
    }
    if (!dir) dir = look ?? (shove ? [shove[0], shove[1]] : [Math.sin(this.yaw), Math.cos(this.yaw)]);
    // Sortie choisie : celle qui va le plus dans le sens de marche.
    const dot = (e, f = dir) => e[0] * f[0] + e[1] * f[1];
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
        if (along >= -speed * TICK - 1e-3) {
          p.x = cx; p.z = cz; exit = other;
          if (speed > 6) events.emit('vehicle:sparks', { x: cx, y: rail.y + 0.1, z: cz, n: 4 }); // les roues crissent
        } else exit = [dir[0], dir[1]];
      }
    }
    // Le wagonnet se recale sur l'axe de la voie.
    if (exit[0] === 0) p.x += (cx - p.x) * 0.5;
    else p.z += (cz - p.z) * 0.5;
    // Élan : frottement léger des essieux.
    speed *= 0.996;
    // Pente : la gravité tire le long de la voie ; s'il n'arrive pas en haut, il redescend.
    const up = railUp(shape);
    if (up) {
      speed -= SLOPE_ACCEL * TICK * dot(exit, up);
      if (speed < 0) { exit = [-exit[0], -exit[1]]; speed = -speed; }
    }
    if (look) {
      const push = dot(look, exit);
      if (push > 0.3 && speed < CART_PUSH) speed = Math.min(CART_PUSH, speed + 0.25);
      else if (push < -0.3) {
        if (speed > 3) events.emit('vehicle:sparks', { x: p.x, y: p.y + 0.15, z: p.z, n: 2 }); // frein
        speed *= 0.85;
      }
    }
    if (shove) {
      const push = dot([shove[0], shove[1]], exit);
      if (Math.abs(push) > 0.3) {
        if (push < 0 && speed < 0.3) { exit = [-exit[0], -exit[1]]; speed = 0; }
        speed = Math.max(speed, Math.min(shove[2] * 1.1, CART_PUSH));
      }
    }
    if (rail.def.boost) speed = Math.min(CART_MAX, Math.max(speed, 1.5) + 1.2);
    speed = Math.min(speed, CART_MAX);
    if (speed < 0.02) speed = 0;

    // Avance le long de la voie, case par case.
    b.previous.copy(p);
    b.gravityScale = 0;
    b.hitWall = false;
    let cur = rail;
    let nx = p.x + exit[0] * speed * TICK, nz = p.z + exit[1] * speed * TICK;
    const tx = Math.floor(nx), tz = Math.floor(nz);
    if (tx !== cur.x || tz !== cur.z) {
      const next = this.nextRail(reader, cur, tx, tz);
      if (next) cur = next;
      else {
        // Bout de la voie (ou mur) : le wagonnet s'arrête contre la butée.
        if (exit[0] !== 0) nx = clamp(nx, cur.x + 0.3, cur.x + 0.7);
        else nz = clamp(nz, cur.z + 0.3, cur.z + 0.7);
        if (speed > 3) events.emit('vehicle:bump', { type: 'wagonnet', x: nx, y: p.y, z: nz, speed });
        speed = 0;
        b.hitWall = true;
      }
    }
    p.x = nx; p.z = nz;
    p.y = railHeight(cur, p.x, p.z);
    v.set(exit[0] * speed, 0, exit[1] * speed);
    b.onGround = true;
    b.fallPeak = p.y;
    this.yaw = Math.atan2(exit[0], exit[1]);
    const slope = railUp(cur.def.state.shape);
    const tilt = slope ? -Math.PI / 4 * (exit[0] * slope[0] + exit[1] * slope[1]) : 0;
    this.pitch += (tilt - this.pitch) * 0.5;
    this.wheels += speed * TICK / 0.17;
  }

  // --- Commun ---------------------------------------------------------------------------------------

  /**
   * Où poser le passager qui descend : sur la berge ou à côté de la voie (sol ferme, deux cases libres),
   * sinon juste au-dessus du véhicule. `getBlock(x, y, z)` lit le monde.
   */
  exitSpot(getBlock) {
    const p = this.position;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const free = (x, y, z) => { const n = getBlock(x, y, z); return !SOLID[n] && !LIQUID[n]; };
    // D'abord les flancs (gauche, droite), puis l'avant et l'arrière, puis les diagonales.
    const dirs = [[fz, -fx], [-fz, fx], [fx, fz], [-fx, -fz], [fz + fx, fz - fx], [-fz + fx, fx + fz], [fz - fx, -fx - fz], [-fz - fx, fx - fz]];
    for (const dist of [1.2, 1.9]) {
      for (const [dx, dz] of dirs) {
        const k = dist / Math.hypot(dx, dz);
        const x = Math.floor(p.x + dx * k), z = Math.floor(p.z + dz * k);
        for (const y of [Math.floor(p.y + 0.5), Math.floor(p.y + 0.5) + 1, Math.floor(p.y + 0.5) - 1]) {
          if (SOLID[getBlock(x, y - 1, z)] && free(x, y, z) && free(x, y + 1, z)) return { x: x + 0.5, y, z: z + 0.5 };
        }
      }
    }
    return { x: p.x, y: p.y + this.spec.height + 0.05, z: p.z };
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
    this.model.group.rotation.order = 'YXZ';
    parent.add(this.model.group);
  }

  detach() {
    if (this.model) disposeModel(this.model);
    this.model = null;
  }

  /** Position et cap interpolés (rendu, siège du passager) ; anime rames, roues, tangage. */
  render(alpha) {
    const b = this.body;
    const s = this.shown;
    s.x = b.previous.x + (b.position.x - b.previous.x) * alpha;
    s.y = b.previous.y + (b.position.y - b.previous.y) * alpha;
    s.z = b.previous.z + (b.position.z - b.previous.z) * alpha;
    s.yaw = this.prevYaw + wrap(this.yaw - this.prevYaw) * alpha;
    s.pitch = this.prevPitch + (this.pitch - this.prevPitch) * alpha;
    const t = this.age + alpha * TICK;
    // Barque : léger tangage et roulis sur l'eau ; elle gîte dans les virages.
    const speed = Math.hypot(b.velocity.x, b.velocity.z);
    s.bob = this.type === 'bateau' && this.afloat ? Math.sin(t * 1.7) * 0.025 + Math.sin(t * 2.9 + 1) * 0.01 : 0;
    // La vue du passager tourne avec la barque.
    if (this.type === 'bateau' && this.rider) {
      if (this.camYaw !== null && Number.isFinite(this.rider.yaw)) this.rider.yaw += wrap(s.yaw - this.camYaw);
      this.camYaw = s.yaw;
    } else this.camYaw = null;
    if (!this.model) return;
    const g = this.model.group, P = this.model.parts;
    g.position.set(s.x, s.y + s.bob, s.z);
    g.rotation.y = s.yaw;
    const shake = this.hurtTime > 0 ? Math.sin(this.hurtTime * 40) * 0.12 : 0;
    if (this.type === 'bateau') {
      const roll = this.afloat ? Math.sin(t * 1.3) * 0.03 - this.turnRate * Math.min(1, speed / BOAT_SPEED) * 0.06 : 0;
      const pitch = this.afloat ? Math.sin(t * 1.1 + 0.6) * 0.02 - Math.min(1, speed / BOAT_SPEED) * 0.035 : 0;
      g.rotation.z = roll + shake;
      g.rotation.x = pitch;
      // Rames : balayage d'avant en arrière, la pelle plonge pendant la poussée et ressort au retour.
      const o = this.oars;
      const oar = (part, phase, effort, side) => {
        if (!part) return;
        const rest = part.userData.rest;
        const k = Math.min(1, Math.abs(effort) * 1.5);
        part.rotation.y = rest[1] + side * (Math.sin(phase) * 0.55 * k);
        part.rotation.z = rest[2] + side * (Math.cos(phase) * 0.16 * k);
      };
      oar(P.oarL, o.l, o.pl, 1);
      oar(P.oarR, o.r, o.pr, -1);
    } else {
      g.rotation.x = s.pitch;
      g.rotation.z = shake;
      const w = this.prevWheels + (this.wheels - this.prevWheels) * alpha;
      for (const k of ['wheelFL', 'wheelFR', 'wheelBL', 'wheelBR']) if (P[k]) P[k].rotation.x = w;
    }
  }
}
