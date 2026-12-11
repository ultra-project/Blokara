// Animations des ouvertures : portes qui pivotent sur leurs gonds ou glissent dans le mur, rideaux qui
// se ramassent en faisceaux, stores qui remontent ou retombent.
//
// Comme les coffres (chestAnimations.js), le terrain ne bouge pas : les cases sont masquées au maillage
// (world.setHidden) le temps du mouvement et un maillage à part, fait par le même mailleur et dessiné
// avec le matériau local du terrain, les remplace.
//
//  - Porte battante : les deux moitiés tournent d'un bloc autour des gonds (ressort amorti : élan, petite
//    butée qui rebondit) ; refermée, elle claque contre l'huisserie et soulève un peu de poussière. Sur
//    une porte vitrée, un reflet balaie la vitre tant qu'elle tourne.
//  - Porte coulissante : le vantail démarre, file sur son rail et rentre dans le mur avec un amorti en fin
//    de course ; un éclat de lumière court le long du verre.
//  - Rideau : le tissu glisse vers les bords et se plisse de plus en plus serré (les plis carrés se
//    creusent), l'embrasse vient le serrer ; ouvert en plein jour, des poussières dorées dansent dans
//    la lumière qui entre.
//  - Store vénitien : la barre de charge remonte par à-coups (on tire le cordon) et ramasse les lames une
//    à une ; relâché, il retombe et rebondit sur sa barre. Store enrouleur : la toile s'enroule, le
//    rouleau grossit.
//
// Rien ici ne touche au monde : collisions, lumière et sauvegarde ne voient que la grille.
import * as THREE from 'three';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { meshBlockAlone, meshFenetreAt, modelBoxes } from '../world/mesher.js';
import { fenetreConn, blindKind, swingHinge, slideOffset, HI_DIR, LINK, MOTION_TIME } from '../world/fenetres.js';
import { getTerrainMaterial } from '../player/heldItem.js';
import { SHAPE, FLAG } from './particles.js';

/** Au-delà de cette distance (blocs), pas d'animation : la case change d'un coup. */
export const MOTION_DISTANCE = 48;
/** Animations simultanées au plus (portes ; cases de rideau ou de store). */
export const MAX_DOORS = 8, MAX_CELLS = 96;
const MESH_WAIT = 1;
const OPEN_SPRING = { k: 62, c: 8.5 };
const CLOSE_SPRING = { k: 70, c: 6 };
const SLIDE_SPRING = { k: 26, c: 9.6 };
/** Ouverture d'une porte battante, au-delà de l'angle de butée (rad) : elle rebondit dessus. */
const SWING_STOP = 1.06;

const GLASSY = /vitree|verre|givree/;
/** Matière d'une porte pour le son et les effets : 'glass', 'metal' ou 'wood'. */
export function doorKind(def) {
  if (GLASSY.test(def.key)) return 'glass';
  if (def.tool === 'pioche') return 'metal';
  return 'wood';
}

/** Lissage « doux au départ et à l'arrivée ». */
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Progression d'un store vénitien qu'on remonte en tirant le cordon (à-coups réguliers) ou qui retombe
 * (chute libre et rebond de la barre). `u` : temps écoulé / durée (0..1).
 */
export function venetianMotion(u, opening) {
  u = Math.max(0, Math.min(1, u));
  if (opening) {
    const pulls = 4;
    const s = u * pulls, i = Math.floor(s), f = s - i;
    const step = i >= pulls ? 1 : (i + easeInOut(Math.min(1, f * 1.35))) / pulls;
    return Math.min(1, step);
  }
  // Chute : 1 − u² jusqu'en bas (u = 0,8), puis deux petits rebonds.
  if (u < 0.8) return 1 - (u / 0.8) ** 2;
  const b = (u - 0.8) / 0.2;
  return Math.abs(Math.sin(b * Math.PI * 2)) * 0.035 * (1 - b);
}

// --- Géométrie et textures -------------------------------------------------------------------------------

function geometryFrom(b) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  geo.setAttribute('blockInfo', new THREE.Float32BufferAttribute(b.info, 3));
  geo.setAttribute('lightLevels', new THREE.Float32BufferAttribute(b.lit, 2));
  geo.setIndex(Array.from(b.idx));
  geo.computeBoundingSphere();
  return geo;
}

/** Reflet de vitre : deux bandes en diagonale (une large, une fine), en pixels carrés. */
let glintTexture = null;
function glint() {
  if (glintTexture) return glintTexture;
  const w = 32, h = 32, data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = ((x + y) % 32 + 32) % 32;
    const a = s >= 4 && s < 8 ? 1 : s === 11 ? 0.6 : 0;
    data.set([255, 255, 255, Math.round(a * 255)], (y * w + x) * 4);
  }
  glintTexture = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  glintTexture.magFilter = THREE.NearestFilter;
  glintTexture.minFilter = THREE.NearestFilter;
  glintTexture.wrapS = glintTexture.wrapT = THREE.RepeatWrapping;
  glintTexture.generateMipmaps = false;
  glintTexture.needsUpdate = true;
  return glintTexture;
}
function glintMaterial() {
  return new THREE.MeshBasicMaterial({
    map: glint(), color: new THREE.Color(1, 0.98, 0.92), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
}

const hash = (x) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };

// --- Animations -----------------------------------------------------------------------------------------

export class FenetreAnimations {
  /**
   * @param scene      scène Three.js (null en test : la logique tourne sans maillage)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (facultatif)
   * @param events     bus d'événements (sons), facultatif
   * @param eye        () => position de l'œil du joueur, facultatif
   * @param cycle      { daylight } : les poussières ne dansent qu'au soleil, facultatif
   */
  constructor({ scene = null, world, particles = null, events = null, eye = null, cycle = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.eye = eye;
    this.cycle = cycle;
    this.enabled = true;
    /** Portes en mouvement : { x, y (bas), z, num, kind, slide, s, vel, target, ... } */
    this.doors = [];
    /** Cases de rideau ou de store en mouvement : { x, y, z, num, conn, dir, p, from, to, t, T, ... } */
    this.cells = [];
    this.clock = 0;
  }

  get count() { return this.doors.length + this.cells.length; }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= MOTION_DISTANCE * MOTION_DISTANCE;
  }

  // --- Portes ---------------------------------------------------------------------------------------------

  /** Une porte vient de s'ouvrir ou de se fermer (événement block:use). */
  door({ x, y, z, num, open }) {
    const d = BLOCK_DEFS[num];
    if (!this.enabled || d?.model !== 'door' || !this.near(x, y, z)) return null;
    const ly = d.state.half === 'upper' ? y - 1 : y;
    let a = this.doors.find((o) => o.x === x && o.y === ly && o.z === z && o.state !== 'settle');
    if (a && BLOCK_DEFS[a.num].key !== d.key) { this.finishDoor(a, true); a = null; }
    if (a) {
      // Rouverte ou refermée en plein mouvement : elle repart d'où elle est.
      a.target = open ? 1 : 0; a.state = 'moving'; a.t = 0; a.slammed = false; a.soft = false;
      return a;
    }
    if (this.doors.length >= MAX_DOORS) this.finishDoor(this.doors[0], true);
    const lower = withState(num, { half: 'lower' });
    const ld = BLOCK_DEFS[lower];
    a = {
      x, y: ly, z, num: lower, kind: doorKind(ld), slide: !!ld.slide, s: open ? 0 : 1, vel: 0, target: open ? 1 : 0,
      state: 'moving', t: 0, slammed: false, soft: false, glintPhase: 0,
    };
    const closed = BLOCK_DEFS[withState(lower, { open: false })];
    const cb = modelBoxes(closed)[0];
    if (a.slide) a.offset = slideOffset(ld.state);
    else {
      const ob = modelBoxes(BLOCK_DEFS[withState(lower, { open: true })])[0];
      const h = swingHinge(cb, ob);
      a.pivot = h.pivot; a.angle = h.angle;
    }
    a.panel = cb;
    this.buildDoor(a, closed.num);
    for (const dy of [0, 1]) this.world.setHidden?.(x, ly + dy, z, true);
    a.hidden = true;
    this.doors.push(a);
    this.events?.emit(a.slide ? 'door:slide' : 'door:swing', { x: x + 0.5, y: ly + 1, z: z + 0.5, kind: a.kind, open });
    if (open && a.kind === 'glass') this.sparkle(a, 6);
    return a;
  }

  buildDoor(a, closedNum) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    const root = new THREE.Group();
    root.name = 'porte-animée';
    root.position.set(a.x, a.y, a.z);
    const pivot = new THREE.Group();
    root.add(pivot);
    const holder = new THREE.Group();
    pivot.add(holder);
    if (!a.slide) { pivot.position.set(a.pivot[0], 0, a.pivot[1]); holder.position.set(-a.pivot[0], 0, -a.pivot[1]); }
    const geos = [];
    for (const half of ['lower', 'upper']) {
      const geo = geometryFrom(meshBlockAlone(withState(closedNum, { half })));
      const m = new THREE.Mesh(geo, material);
      m.castShadow = true; m.receiveShadow = true;
      if (half === 'upper') m.position.y = 1;
      holder.add(m);
      geos.push(geo);
    }
    // Reflet qui balaie la vitre (portes vitrées) : un plan de chaque côté du vantail.
    let glintMat = null, glintGeo = null;
    if (a.kind === 'glass') {
      glintMat = glintMaterial();
      const b = a.panel, alongX = b[3] - b[0] > b[5] - b[2];
      const wdt = alongX ? b[3] - b[0] : b[5] - b[2];
      glintGeo = new THREE.PlaneGeometry(wdt, 2);
      for (const side of [0, 1]) {
        const p = new THREE.Mesh(glintGeo, glintMat);
        p.renderOrder = 12;
        if (alongX) p.position.set((b[0] + b[3]) / 2, 1, side ? b[5] + 0.004 : b[2] - 0.004);
        else { p.position.set(side ? b[3] + 0.004 : b[0] - 0.004, 1, (b[2] + b[5]) / 2); p.rotation.y = Math.PI / 2; }
        holder.add(p);
      }
    }
    this.scene.add(root);
    a.mesh = { root, pivot, holder, geos, glintMat, glintGeo };
    a.lightKey = -1;
  }

  /** Ressort de la porte : `s` (0 fermée → 1 ouverte), butée qui rebondit, claquement à la fermeture. */
  stepDoor(a, dt) {
    const spring = a.slide ? SLIDE_SPRING : a.target ? OPEN_SPRING : CLOSE_SPRING;
    // Battante : on vise un peu au-delà (elle vient taper sa butée, ou l'huisserie en se refermant).
    const goal = a.slide ? a.target : a.target ? SWING_STOP : -0.08;
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      a.vel += (spring.k * (goal - a.s) - spring.c * a.vel) * h;
      a.s += a.vel * h;
      if (!a.slide && a.s > 1) { a.s = 1; a.vel = -Math.abs(a.vel) * 0.28; }
      if (a.s < 0) {
        const impact = -a.vel;
        a.s = 0;
        a.vel = impact > 0.4 ? impact * 0.18 : 0;
        if (!a.slammed && a.target === 0 && impact > 0.3) { a.slammed = true; this.slam(a, impact); }
      }
      if (a.slide && a.target === 1 && a.s > 1) { a.s = 1; a.vel = 0; }
    }
    // Coulissante : amorti de fin de course (« soft close ») ; petit déclic quand elle arrive.
    if (a.slide && !a.soft && Math.abs(a.s - a.target) < 0.02) {
      a.soft = true;
      this.events?.emit('door:softclose', { x: a.x + 0.5, y: a.y + 1, z: a.z + 0.5, kind: a.kind, open: a.target === 1 });
      if (a.target === 0) this.slam(a, 0.6);
    }
  }

  /** Vantail qui tape l'huisserie : bruit, poussière au ras du sol, tremblement de la vitre. */
  slam(a, force) {
    if (!a.slide) this.events?.emit('door:shut', { x: a.x + 0.5, y: a.y + 1, z: a.z + 0.5, kind: a.kind, force });
    const P = this.particles;
    if (!P) return;
    const below = this.world.getBlock?.(a.x, a.y - 1, a.z) ?? 0;
    const light = P.lightAt?.(a.x + 0.5, a.y + 0.5, a.z + 0.5) ?? 1;
    const b = a.panel, alongX = b[3] - b[0] > b[5] - b[2];
    const n = Math.round(6 + 8 * Math.min(1, force / 3));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const px = alongX ? b[0] + u * (b[3] - b[0]) : (b[0] + b[3]) / 2;
      const pz = alongX ? (b[2] + b[5]) / 2 : b[2] + u * (b[5] - b[2]);
      const side = i % 2 ? 1 : -1, sp = 0.5 + Math.random() * 0.9 * Math.min(1.5, force);
      const vx = alongX ? 0 : side * sp, vz = alongX ? side * sp : 0;
      if (below > 0) P.chip?.(below, a.x + px, a.y + 0.03, a.z + pz, vx, 0.3 + Math.random() * 0.5, vz, light, 0.035 + Math.random() * 0.03, 0.3 + Math.random() * 0.25, FLAG.SHRINK | FLAG.FADE);
    }
    if (a.kind === 'glass') this.sparkle(a, 4);
  }

  /** Petits éclats de lumière carrés le long du bord libre d'une porte vitrée. */
  sparkle(a, count) {
    const P = this.particles;
    if (!P?.pool) return;
    const b = a.panel;
    for (let i = 0; i < count; i++) {
      const x = a.x + b[0] + Math.random() * (b[3] - b[0]), z = a.z + b[2] + Math.random() * (b[5] - b[2]);
      P.pool.spawn(x, a.y + 0.3 + Math.random() * 1.5, z, (Math.random() - 0.5) * 0.3, 0.25 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3,
        0.45 + Math.random() * 0.4, 0.025 + Math.random() * 0.03, 1, 1, 0.95, 1, SHAPE.GLOW, -0.2, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
  }

  updateDoor(a, dt) {
    if (a.state === 'settle') {
      a.wait += dt;
      if (!a.chunk || (a.chunk.meshedVersion ?? 0) >= a.version || a.chunk.disposed || a.wait > MESH_WAIT) this.finishDoor(a, true);
      return;
    }
    if (this.world.getBlock && BLOCK_DEFS[this.world.getBlock(a.x, a.y, a.z)]?.key !== BLOCK_DEFS[a.num].key) { this.finishDoor(a, true); return; }
    a.t += dt;
    const before = a.s;
    this.stepDoor(a, dt);
    const speed = Math.abs(a.s - before) / Math.max(dt, 1e-4);
    a.glintPhase += (a.s - before) * (a.slide ? 2.2 : 1.6);
    this.pose(a, speed);
    const still = Math.abs(a.s - a.target) < 0.004 && Math.abs(a.vel) < 0.03;
    if ((still && a.t > 0.25) || a.t > 3) this.finishDoor(a);
  }

  pose(a, speed) {
    const M = a.mesh;
    if (!M) return;
    if (a.slide) M.pivot.position.set(a.offset[0] * a.s, 0, a.offset[2] * a.s);
    else M.pivot.rotation.y = a.angle * a.s;
    if (M.glintMat) {
      M.glintMat.opacity = Math.min(0.55, speed * 0.28);
      M.glintMat.map.offset.set(a.glintPhase, 0);
    }
    const w = this.world;
    if (!w.getSkyLight) return;
    // Lumière : la plus forte des deux cases de la porte et de leurs voisines devant et derrière.
    let sky = 0, blk = 0;
    for (const [dx, dy, dz] of [[0, 0, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
      sky = Math.max(sky, w.getSkyLight(a.x + dx, a.y + dy, a.z + dz));
      blk = Math.max(blk, w.getBlockLight(a.x + dx, a.y + dy, a.z + dz));
    }
    const key = sky * 16 + blk;
    if (key === a.lightKey) return;
    a.lightKey = key;
    for (const geo of M.geos) setLight(geo, sky / 15, blk / 15);
  }

  finishDoor(a, now = false) {
    if (a.hidden) {
      a.hidden = false;
      let chunk = null;
      for (const dy of [0, 1]) chunk = this.world.setHidden?.(a.x, a.y + dy, a.z, false) ?? chunk;
      a.chunk = chunk; a.version = chunk?.version;
      if (!now && chunk) { a.state = 'settle'; a.wait = 0; return; }
    }
    a.state = 'done';
    const i = this.doors.indexOf(a);
    if (i >= 0) this.doors.splice(i, 1);
    const M = a.mesh;
    if (M) {
      M.root.removeFromParent();
      for (const g of M.geos) g.dispose();
      M.glintMat?.dispose(); M.glintGeo?.dispose();
      a.mesh = null;
    }
  }

  // --- Rideaux et stores ------------------------------------------------------------------------------

  /** Un rideau ou un store vient de s'ouvrir ou de se fermer (événement fenetre:toggle). */
  toggle({ cells, open, model, key }) {
    if (!this.enabled || !cells?.length) return;
    const d0 = BLOCK_DEFS[cells[0].num];
    if (!this.near(cells[0].x, cells[0].y, cells[0].z)) return;
    const kind = model === 'blind' ? blindKind(key) : 'curtain';
    const T = MOTION_TIME[kind];
    const get = (x, y, z) => (dx, dy, dz) => this.world.getBlock(x + dx, y + dy, z + dz);
    for (const c of cells) {
      const d = BLOCK_DEFS[c.num];
      const conn = fenetreConn(d, get(c.x, c.y, c.z), BLOCK_DEFS);
      let e = this.cells.find((o) => o.x === c.x && o.y === c.y && o.z === c.z && o.state !== 'settle');
      if (e) { e.from = e.p; e.to = open ? 1 : 0; e.t = 0; e.num = c.num; e.conn = conn; e.T = T * Math.max(0.35, Math.abs(e.to - e.from)); continue; }
      if (this.cells.length >= MAX_CELLS) this.finishCell(this.cells[0], true);
      e = { x: c.x, y: c.y, z: c.z, num: c.num, conn, dir: 0, kind, p: open ? 0 : 1, from: open ? 0 : 1, to: open ? 1 : 0, t: 0, T, state: 'moving', shown: -1 };
      if (d.model === 'curtain' && (conn & LINK.lo) && (conn & LINK.hi)) e.dir = this.runDir(c, d0);
      // Un léger décalage d'une case à l'autre : le tissu part du bord et l'onde traverse le rideau.
      e.delay = d.model === 'curtain' ? 0.05 * this.runDepth(c, d0) : 0;
      this.buildCell(e);
      this.world.setHidden?.(c.x, c.y, c.z, true);
      e.hidden = true;
      this.cells.push(e);
    }
    const c0 = cells[0];
    this.events?.emit(kind === 'curtain' ? 'curtain:draw' : 'blind:move', { x: c0.x + 0.5, y: c0.y + 0.5, z: c0.z + 0.5, kind, open, fabric: d0.key, size: cells.length });
    if (kind === 'curtain' && open) this.sunDust(cells, d0);
  }

  /** Sens où file le tissu d'une case du milieu d'un grand rideau : vers le bout le plus proche. */
  runDir(c, d) {
    const [hx, , hz] = HI_DIR[d.state.facing];
    const same = (k) => BLOCK_DEFS[this.world.getBlock(c.x + hx * k, c.y, c.z + hz * k)]?.key === d.key;
    let lo = 1, hi = 1;
    while (lo < 32 && same(-lo)) lo++;
    while (hi < 32 && same(hi)) hi++;
    return lo <= hi ? -1 : 1;
  }
  /** Distance d'une case au bord le plus proche de son rideau (en cases). */
  runDepth(c, d) {
    const [hx, , hz] = HI_DIR[d.state.facing];
    const same = (k) => BLOCK_DEFS[this.world.getBlock(c.x + hx * k, c.y, c.z + hz * k)]?.key === d.key;
    let lo = 0, hi = 0;
    while (lo < 32 && same(-lo - 1)) lo++;
    while (hi < 32 && same(hi + 1)) hi++;
    return Math.min(lo, hi);
  }

  buildCell(e) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.set(e.x, e.y, e.z);
    mesh.name = 'fenetre-animée';
    this.scene.add(mesh);
    e.mesh = mesh;
    this.reshape(e);
  }

  /** Refait la géométrie de la case pour sa progression actuelle (si elle a assez changé). */
  reshape(e) {
    if (!e.mesh || Math.abs(e.p - e.shown) < 0.002) return;
    e.shown = e.p;
    const geo = geometryFrom(meshFenetreAt(e.num, e.conn, { p: e.p, dir: e.dir }));
    e.mesh.geometry.dispose();
    e.mesh.geometry = geo;
    const w = this.world;
    if (w.getSkyLight) {
      // Lumière de la case elle-même (un rideau n'est pas un bloc plein) et de celle devant lui.
      const f = BLOCK_DEFS[e.num].state.facing;
      const dx = f === 'e' ? 1 : f === 'w' ? -1 : 0, dz = f === 's' ? 1 : f === 'n' ? -1 : 0;
      const sky = Math.max(w.getSkyLight(e.x, e.y, e.z), w.getSkyLight(e.x + dx, e.y, e.z + dz));
      const blk = Math.max(w.getBlockLight(e.x, e.y, e.z), w.getBlockLight(e.x + dx, e.y, e.z + dz));
      setLight(geo, sky / 15, blk / 15);
    }
  }

  updateCell(e, dt) {
    if (e.state === 'settle') {
      e.wait += dt;
      if (!e.chunk || (e.chunk.meshedVersion ?? 0) >= e.version || e.chunk.disposed || e.wait > MESH_WAIT) this.finishCell(e, true);
      return;
    }
    if (this.world.getBlock && BLOCK_DEFS[this.world.getBlock(e.x, e.y, e.z)]?.key !== BLOCK_DEFS[e.num].key) { this.finishCell(e, true); return; }
    e.t += dt;
    const u = Math.max(0, Math.min(1, (e.t - (e.delay ?? 0)) / e.T));
    const opening = e.to > e.from;
    let k;
    if (e.kind === 'venetian') k = venetianMotion(u, opening);
    else if (e.kind === 'roller') k = opening ? 1 - Math.pow(1 - u, 2.4) : easeInOut(u);
    else k = easeInOut(u);
    if (e.kind === 'venetian') e.p = opening ? e.from + (e.to - e.from) * k : e.to + (e.from - e.to) * k;
    else e.p = e.from + (e.to - e.from) * k;
    if (e.kind === 'venetian' && !opening && u >= 0.8 && !e.landed) {
      e.landed = true;
      if ((e.conn & 15) === (e.conn >> 4) - 1) this.events?.emit('blind:land', { x: e.x + 0.5, y: e.y + 0.1, z: e.z + 0.5 });
    }
    this.reshape(e);
    if (u >= 1) { e.p = e.to; this.reshape(e); this.finishCell(e); }
  }

  /** Poussières dorées qui dansent dans le jour qui entre (rideau ouvert au soleil). */
  sunDust(cells, d) {
    const P = this.particles;
    if (!P?.pool) return;
    const day = this.cycle ? this.cycle.daylight : 1;
    const f = d.state.facing;
    const dx = f === 'e' ? 1 : f === 'w' ? -1 : 0, dz = f === 's' ? 1 : f === 'n' ? -1 : 0;
    for (const c of cells) {
      const sky = (this.world.getSkyLight?.(c.x, c.y, c.z) ?? 15) / 15;
      const sun = sky * day;
      if (sun < 0.45) continue;
      for (let i = 0; i < 5; i++) {
        const r = hash(c.x * 13.1 + c.y * 7.7 + c.z * 3.3 + i + this.clock);
        P.pool.spawn(c.x + 0.15 + Math.random() * 0.7 + dx * 0.4, c.y + Math.random(), c.z + 0.15 + Math.random() * 0.7 + dz * 0.4,
          dx * (0.08 + r * 0.12) + (Math.random() - 0.5) * 0.06, 0.02 + Math.random() * 0.05, dz * (0.08 + r * 0.12) + (Math.random() - 0.5) * 0.06,
          2 + Math.random() * 2.5, 0.016 + Math.random() * 0.018, 1, 0.9 * sun + 0.1, 0.62 * sun + 0.2, 1, SHAPE.GLOW, -0.015, 0.4, FLAG.FADE);
      }
    }
  }

  finishCell(e, now = false) {
    if (e.hidden) {
      e.hidden = false;
      const chunk = this.world.setHidden?.(e.x, e.y, e.z, false);
      e.chunk = chunk; e.version = chunk?.version;
      if (!now && chunk) { e.state = 'settle'; e.wait = 0; return; }
    }
    e.state = 'done';
    const i = this.cells.indexOf(e);
    if (i >= 0) this.cells.splice(i, 1);
    if (e.mesh) { e.mesh.removeFromParent(); e.mesh.geometry.dispose(); e.mesh = null; }
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    for (let i = this.doors.length - 1; i >= 0; i--) if (this.doors[i]) this.updateDoor(this.doors[i], dt);
    for (let i = this.cells.length - 1; i >= 0; i--) if (this.cells[i]) this.updateCell(this.cells[i], dt);
  }

  /** Arrête tout (changement de dimension) et réaffiche les cases masquées. */
  clear() {
    for (const a of [...this.doors]) this.finishDoor(a, true);
    for (const e of [...this.cells]) this.finishCell(e, true);
    this.doors.length = 0;
    this.cells.length = 0;
  }

  /** Objets dont les shaders sont préparés au chargement (pas de gel au premier reflet). */
  warmObjects() {
    return [new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), glintMaterial())];
  }
}

function setLight(geo, sky, blk) {
  const a = geo.getAttribute('lightLevels');
  for (let i = 0; i < a.count; i++) a.setXY(i, sky, blk);
  a.needsUpdate = true;
}

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindFenetreAnimations(events, anims) {
  const off = [
    events.on('block:use', (e) => anims.door(e)),
    events.on('fenetre:toggle', (e) => anims.toggle(e)),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
