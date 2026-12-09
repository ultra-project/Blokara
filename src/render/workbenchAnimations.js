// Fabrication à l'établi vue dans le monde. Pendant que l'écran est ouvert, chaque objet fabriqué est
// noté ; quand l'écran se ferme, l'établi « termine le travail » sous les yeux du joueur :
//  - le marteau posé sur le plateau se lève sur le bout de son manche et frappe : un petit coup pour
//    caler, puis un coup par fabrication (trois au plus), le dernier plus fort ;
//  - à chaque coup, le plateau s'écrase et rebondit, des copeaux de bois sautent, des étincelles carrées
//    jaillissent de la tête du marteau, un anneau de sciure glisse au ras du plateau ;
//  - au dernier coup, les objets fabriqués (trois au plus) jaillissent du centre de la grille gravée en
//    tournoyant au-dessus d'un halo de pixels, restent un instant en l'air puis filent vers le joueur.
//
// Comme pour les coffres (chestAnimations.js), la case de l'établi est masquée au maillage le temps de
// l'animation et un maillage à part la remplace, découpé ici en établi et marteau.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex, modelBoxes } from '../world/mesher.js';
import { CHUNK_HEIGHT } from '../world/constants.js';
import { getTerrainMaterial, buildHeldItem, disposeHeldItem, tintHeldItem } from '../player/heldItem.js';
import { SHAPE, FLAG } from './particles.js';

/** Objets montrés au plus, coups de marteau au plus (sans compter le coup pour caler). */
export const MAX_SHOWN = 3;
export const MAX_STRIKES = 3;
/** Durée d'un coup (s) : lever, frappe, impact à HIT_AT. */
export const STRIKE_TIME = 0.42;
export const HIT_AT = 0.28;
const LIFT_END = 0.22;
/** Objets : montée, tenue en l'air, envol vers le joueur (s). */
const RISE = 0.45, HOLD = 0.55, FLY = 0.35;
const MESH_WAIT = 1;
const DISTANCE = 48;

export function isWorkbench(num) { return BLOCK_DEFS[num]?.model === 'workbench'; }

/**
 * Déroulé de l'animation pour `crafts` fabrications : instants des coups (s), force de chacun, instant
 * où les objets jaillissent et fin totale.
 */
export function timeline(crafts) {
  const strikes = 1 + Math.max(1, Math.min(MAX_STRIKES, crafts));
  const hits = [];
  for (let i = 0; i < strikes; i++) hits.push({ t: i * STRIKE_TIME + HIT_AT, force: i === 0 ? 0.45 : i === strikes - 1 ? 1.25 : 0.85 });
  const pop = hits[hits.length - 1].t;
  return { strikes, hits, pop, end: Math.max(strikes * STRIKE_TIME, pop + RISE + HOLD + FLY) + 0.1 };
}

/** Angle du marteau (rad, 0 = posé) à l'instant `t` d'un coup de force `force`. */
export function hammerAngle(t, force) {
  const lift = 0.55 + 0.55 * Math.min(1, force);
  if (t < LIFT_END) { const k = t / LIFT_END; return lift * (1 - (1 - k) * (1 - k)); }
  if (t < HIT_AT) { const k = (t - LIFT_END) / (HIT_AT - LIFT_END); return lift * (1 - k * k); }
  // Rebond sur le plateau, puis repos.
  const k = (t - HIT_AT) / (STRIKE_TIME - HIT_AT);
  return Math.max(0, Math.sin(Math.min(1, k) * Math.PI) * 0.12 * force * (1 - k));
}

// --- Géométrie ------------------------------------------------------------------------------------

const buffer = () => ({ pos: [], nor: [], col: [], info: [], lit: [], idx: [] });

function geometryFrom(b) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  geo.setAttribute('blockInfo', new THREE.Float32BufferAttribute(b.info, 3));
  geo.setAttribute('lightLevels', new THREE.Float32BufferAttribute(b.lit, 2));
  geo.setIndex(b.idx);
  geo.computeBoundingSphere();
  return geo;
}

/** Boîtes du marteau (manche posé sur le plateau et tête d'acier) dans le modèle orienté. */
export function hammerBoxes(def) {
  return modelBoxes(def).filter((b) => b[6] === 'wiron' || (b[6] === 'whandle' && b[1] >= 15 / 16 - 1e-6));
}

/**
 * Pivot et axe du marteau : il bascule sur le bout de son manche opposé à la tête, la tête monte.
 * Retourne { pivot: [x, y, z], axis: [x, y, z], head: [x, y, z] } en coordonnées du bloc (0..1).
 */
export function hammerFrame(def) {
  const boxes = hammerBoxes(def);
  const head = boxes.find((b) => b[6] === 'wiron'), handle = boxes.find((b) => b[6] === 'whandle');
  const hc = [(head[0] + head[3]) / 2, (head[1] + head[4]) / 2, (head[2] + head[5]) / 2];
  const alongZ = handle[5] - handle[2] > handle[3] - handle[0];
  const mid = [(handle[0] + handle[3]) / 2, handle[1], (handle[2] + handle[5]) / 2];
  const pivot = alongZ
    ? [mid[0], handle[1], hc[2] > mid[2] ? handle[2] : handle[5]]
    : [hc[0] > mid[0] ? handle[0] : handle[3], handle[1], mid[2]];
  // d : du pivot vers la tête, à plat ; axe = d × haut (la rotation positive lève la tête).
  const d = alongZ ? [0, 0, Math.sign(hc[2] - pivot[2])] : [Math.sign(hc[0] - pivot[0]), 0, 0];
  const axis = [-d[2], 0, d[0]];
  return { pivot, axis, head: hc };
}

/** Découpe le maillage d'un établi en établi et marteau (par quadrilatère, d'après les boîtes). */
export function splitWorkbench(solid, def) {
  const boxes = hammerBoxes(def);
  const parts = [buffer(), buffer()];
  const n = solid.pos.length / 3;
  const part = new Uint8Array(n), local = new Int32Array(n);
  const e = 1e-3;
  const inside = (x, y, z) => boxes.some((b) => x >= b[0] - e && x <= b[3] + e && y >= b[1] - e && y <= b[4] + e && z >= b[2] - e && z <= b[5] + e);
  for (let q = 0; q < n; q += 4) {
    let cx = 0, cy = 0, cz = 0;
    for (let v = q; v < q + 4; v++) { cx += solid.pos[v * 3]; cy += solid.pos[v * 3 + 1]; cz += solid.pos[v * 3 + 2]; }
    const k = inside(cx / 4, cy / 4, cz / 4) ? 1 : 0;
    for (let v = q; v < q + 4; v++) {
      const p = parts[k];
      part[v] = k;
      local[v] = p.pos.length / 3;
      p.pos.push(solid.pos[v * 3], solid.pos[v * 3 + 1], solid.pos[v * 3 + 2]);
      p.nor.push(solid.nor[v * 3], solid.nor[v * 3 + 1], solid.nor[v * 3 + 2]);
      p.col.push(solid.col[v * 3], solid.col[v * 3 + 1], solid.col[v * 3 + 2]);
      p.info.push(solid.info[v * 3], solid.info[v * 3 + 1], solid.info[v * 3 + 2]);
      p.lit.push(solid.lit[v * 2], solid.lit[v * 2 + 1]);
    }
  }
  for (let i = 0; i < solid.idx.length; i++) parts[part[solid.idx[i]]].idx.push(local[solid.idx[i]]);
  return { bench: parts[0], hammer: parts[1] };
}

function meshOne(num) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  return buildChunkMesh(padded, 0, 0, null).solid;
}

// Halo de pixels carrés sous les objets qui jaillissent (anneaux en paliers de 2 pixels).
let haloTexture = null;
function halo() {
  if (haloTexture) return haloTexture;
  const w = 16, data = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot(Math.floor(x / 2) * 2 + 1 - 8, Math.floor(y / 2) * 2 + 1 - 8) / 8;
    const ring = Math.abs(d - 0.62) < 0.16 ? 1 : 0;
    const a = Math.max(ring, Math.round((1 - d) * 3) / 4);
    data.set([255, 255, 255, Math.round(Math.max(0, Math.min(1, a)) * 255)], (y * w + x) * 4);
  }
  haloTexture = new THREE.DataTexture(data, w, w, THREE.RGBAFormat);
  haloTexture.magFilter = haloTexture.minFilter = THREE.NearestFilter;
  haloTexture.generateMipmaps = false;
  haloTexture.needsUpdate = true;
  return haloTexture;
}
const haloMaterial = () => new THREE.MeshBasicMaterial({
  map: halo(), color: new THREE.Color(1, 0.82, 0.42), transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
});

const _axis = new THREE.Vector3();

// --- Animation ---------------------------------------------------------------------------------------

export class WorkbenchAnimations {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (facultatif)
   * @param events     bus d'événements (son : workbench:hit), facultatif
   * @param eye        () => position de l'œil du joueur, facultatif
   */
  constructor({ scene = null, world, particles = null, events = null, eye = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.eye = eye;
    this.enabled = true;
    /** Établi dont l'écran est ouvert, et ce qui y a été fabriqué : { x, y, z, num, made: [{ id, n }] }. */
    this.current = null;
    /** Animations en cours. */
    this.runs = [];
    this.clock = 0;
  }

  get count() { return this.runs.length; }

  /** Le joueur ouvre l'écran d'un établi. */
  open({ x, y, z, num }) {
    if (!isWorkbench(num)) { this.current = null; return; }
    this.current = { x, y, z, num, made: [], crafts: 0 };
  }

  /** Un objet sort de la grille de fabrication. */
  craft({ id, count = 1, kind = 'etabli', times = 1 }) {
    const c = this.current;
    if (!c || kind !== 'etabli' || !id) return;
    c.crafts += times;
    const m = c.made.find((e) => e.id === id);
    if (m) m.n += count * times;
    else c.made.push({ id, n: count * times });
  }

  /** L'écran se ferme : l'établi termine le travail, s'il y a eu des fabrications. */
  close() {
    const c = this.current;
    this.current = null;
    if (!c || !c.crafts || !this.enabled) return null;
    return this.start(c);
  }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= DISTANCE * DISTANCE;
  }

  start(c) {
    if (!this.near(c.x, c.y, c.z) || this.world.getBlock?.(c.x, c.y, c.z) !== c.num) return null;
    const old = this.runs.find((r) => r.x === c.x && r.y === c.y && r.z === c.z && r.state !== 'done');
    if (old) this.finish(old, true);
    const def = BLOCK_DEFS[c.num];
    const r = {
      x: c.x, y: c.y, z: c.z, num: c.num, state: 'run', t: 0, made: c.made.slice(0, MAX_SHOWN),
      plan: timeline(c.crafts), next: 0, angle: 0, squash: 0, squashVel: 0, frame: hammerFrame(def), popped: false,
    };
    this.build(r);
    this.world.setHidden?.(c.x, c.y, c.z, true);
    r.hidden = true;
    this.runs.push(r);
    return r;
  }

  build(r) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    const parts = splitWorkbench(meshOne(r.num), BLOCK_DEFS[r.num]);
    const root = new THREE.Group();
    root.name = 'etabli-anime';
    const inner = new THREE.Group(); // centré au pied : l'établi s'écrase autour de ses pieds
    inner.position.set(0.5, 0, 0.5);
    root.add(inner);
    const holder = new THREE.Group();
    holder.position.set(-0.5, 0, -0.5);
    inner.add(holder);
    const benchGeo = geometryFrom(parts.bench), hammerGeo = geometryFrom(parts.hammer);
    const bench = new THREE.Mesh(benchGeo, material);
    bench.castShadow = bench.receiveShadow = true;
    holder.add(bench);
    const pivot = new THREE.Group();
    const pv = r.frame.pivot;
    pivot.position.set(pv[0], pv[1], pv[2]);
    holder.add(pivot);
    const hammer = new THREE.Mesh(hammerGeo, material);
    hammer.castShadow = hammer.receiveShadow = true;
    hammer.position.set(-pv[0], -pv[1], -pv[2]);
    pivot.add(hammer);
    // Halo sur la grille gravée, objets fabriqués au-dessus.
    const haloMat = haloMaterial();
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), haloMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0.5, 15 / 16 + 0.01, 0.5);
    glow.renderOrder = 11;
    holder.add(glow);
    const items = [];
    r.made.forEach((m, i) => {
      const held = buildHeldItem(m.id);
      if (held.kind === 'none') { disposeHeldItem(held); return; }
      held.group.visible = false;
      held.group.traverse((o) => { o.castShadow = false; });
      root.add(held.group);
      items.push({ held, i, base: held.kind === 'block' ? 0.24 : 0.38 });
    });
    root.position.set(r.x, r.y, r.z);
    this.scene.add(root);
    r.mesh = { root, inner, pivot, bench, hammer, benchGeo, hammerGeo, glow, haloMat, items };
  }

  /** Impact d'un coup : écrasement, copeaux, étincelles carrées, anneau de sciure, son. */
  hit(r, force) {
    r.squashVel -= 2.4 * force;
    const h = r.frame.head;
    const hx = r.x + h[0], hy = r.y + 15 / 16, hz = r.z + h[2];
    this.events?.emit('workbench:hit', { x: hx, y: hy, z: hz, force });
    const P = this.particles;
    if (!P) return;
    const light = P.lightAt(r.x + 0.5, r.y + 1, r.z + 0.5);
    // Copeaux du plateau : de petits cubes de bois qui sautent en gerbe autour de la tête.
    const chips = Math.round(6 + 10 * force);
    for (let i = 0; i < chips; i++) {
      const a = Math.random() * Math.PI * 2, sp = (0.8 + Math.random() * 1.6) * force;
      P.chip(r.num, hx + Math.cos(a) * 0.08, hy + 0.04, hz + Math.sin(a) * 0.08,
        Math.cos(a) * sp, 1.6 + Math.random() * 2.2 * force, Math.sin(a) * sp,
        light, 0.05 + Math.random() * 0.05, 0.5 + Math.random() * 0.35, FLAG.SHRINK | FLAG.FADE);
    }
    // Étincelles : pixels carrés dorés et blancs, vifs, qui retombent.
    const sparks = Math.round(8 + 16 * force * force);
    for (let i = 0; i < sparks; i++) {
      const a = Math.random() * Math.PI * 2, sp = (1.2 + Math.random() * 2.8) * force;
      const white = Math.random() < 0.35;
      P.pool.spawn(hx, hy + 0.06, hz, Math.cos(a) * sp, 1.2 + Math.random() * 2.4, Math.sin(a) * sp,
        0.3 + Math.random() * 0.35, 0.05 + Math.random() * 0.05,
        1, white ? 1 : 0.78, white ? 0.9 : 0.3, 1, SHAPE.GLOW, -6, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
    // Sciure : anneau qui glisse au ras du plateau.
    if (force > 0.8) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        P.pool.spawn(r.x + 0.5 + Math.cos(a) * 0.3, r.y + 15 / 16 + 0.02, r.z + 0.5 + Math.sin(a) * 0.3,
          Math.cos(a) * 1.6, 0.3, Math.sin(a) * 1.6, 0.45 + Math.random() * 0.2, 0.05,
          0.88, 0.74, 0.5, 1, SHAPE.SQUARE, -1, 3, FLAG.FADE);
      }
    }
  }

  /** Les objets jaillissent : gerbe de lumière dorée au centre de la grille. */
  pop(r) {
    r.popped = true;
    this.events?.emit('workbench:craft', { x: r.x + 0.5, y: r.y + 1, z: r.z + 0.5, count: r.made.length });
    const P = this.particles;
    if (!P) return;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const sp = 0.6 + Math.random() * 0.9;
      P.pool.spawn(r.x + 0.5 + Math.cos(a) * 0.15, r.y + 1.0, r.z + 0.5 + Math.sin(a) * 0.15,
        Math.cos(a) * sp, 1.6 + Math.random() * 1.6, Math.sin(a) * sp,
        0.8 + Math.random() * 0.5, 0.05 + Math.random() * 0.05, 1, 0.84, 0.4, 1, SHAPE.GLOW, -1.2, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
  }

  step(r, dt) {
    if (r.state === 'settle') {
      r.wait += dt;
      if (!r.chunk || (r.chunk.meshedVersion ?? 0) >= r.version || r.chunk.disposed || r.wait > MESH_WAIT) this.finish(r, true);
      return;
    }
    if (this.world.getBlock && this.world.getBlock(r.x, r.y, r.z) !== r.num) { this.finish(r, true); return; }
    r.t += dt;
    const { hits, pop, end } = r.plan;
    while (r.next < hits.length && r.t >= hits[r.next].t) { this.hit(r, hits[r.next].force); r.next++; }
    // Marteau : coup en cours (le dernier lancé).
    const i = Math.min(hits.length - 1, Math.floor(r.t / STRIKE_TIME));
    r.angle = r.t < hits.length * STRIKE_TIME ? hammerAngle(r.t - i * STRIKE_TIME, hits[i].force) : 0;
    if (!r.popped && r.t >= pop) this.pop(r);
    r.squashVel += (-300 * r.squash - 16 * r.squashVel) * dt;
    r.squash += r.squashVel * dt;
    if (r.t >= end) { this.finish(r); return; }
    this.pose(r);
  }

  pose(r) {
    const M = r.mesh;
    if (!M) return;
    const ax = r.frame.axis;
    M.pivot.quaternion.setFromAxisAngle(_axis.set(ax[0], ax[1], ax[2]), r.angle);
    const sq = Math.max(-0.1, Math.min(0.1, r.squash));
    M.inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    // Objets : montée en tournoyant (avec dépassement), tenue en l'air, envol vers le joueur.
    const tp = r.t - r.plan.pop;
    M.glow.visible = tp > 0 && tp < RISE + HOLD + FLY;
    M.haloMat.opacity = tp <= 0 ? 0 : Math.max(0, Math.min(1, tp / 0.12) * (1 - Math.max(0, tp - RISE - HOLD) / FLY)) * 0.7 * (0.8 + 0.2 * Math.sin(this.clock * 9));
    M.glow.scale.setScalar(0.5 + 0.4 * Math.min(1, Math.max(0, tp) / RISE));
    const eye = this.eye?.();
    const n = M.items.length;
    for (const it of M.items) {
      const g = it.held.group;
      g.visible = tp > 0;
      if (!g.visible) continue;
      const spread = n > 1 ? (it.i - (n - 1) / 2) * 0.34 : 0;
      const k = Math.min(1, tp / RISE);
      const over = 1 + Math.sin(k * Math.PI) * 0.35;           // dépassement au sommet
      let px = 0.5 + spread, py = 1.0 + (0.55 + 0.08 * Math.sin(this.clock * 4 + it.i)) * (1 - (1 - k) * (1 - k)), pz = 0.5;
      let s = it.base * Math.min(1, k * 1.6) * over;
      const fly = Math.max(0, tp - RISE - HOLD) / FLY;
      if (fly > 0 && eye) {
        const e = fly * fly;
        px += (eye.x - r.x - px) * e; py += (eye.y - 0.35 - r.y - py) * e; pz += (eye.z - r.z - pz) * e;
        s *= 1 - 0.8 * e;
      }
      g.position.set(px, py, pz);
      g.rotation.set(0.25 * Math.sin(this.clock * 3 + it.i), this.clock * 4.5 + it.i * 2.1, 0);
      g.scale.setScalar(Math.max(0.001, s));
    }
    this.light(r);
  }

  light(r) {
    const w = this.world, M = r.mesh;
    if (!w.getSkyLight || !M) return;
    const sky = w.getSkyLight(r.x, r.y + 1, r.z) / 15, blk = w.getBlockLight(r.x, r.y + 1, r.z) / 15;
    const key = Math.round(sky * 60) * 64 + Math.round(blk * 60);
    if (key === r.lightKey) return;
    r.lightKey = key;
    for (const geo of [M.benchGeo, M.hammerGeo]) {
      const a = geo.getAttribute('lightLevels');
      for (let i = 0; i < a.count; i++) a.setXY(i, sky, blk);
      a.needsUpdate = true;
    }
    const k = 0.35 + 0.75 * Math.max(sky, blk);
    for (const it of M.items) {
      if (it.held.setLight) it.held.setLight(Math.max(0.6, sky), Math.max(0.6, blk)); // les objets brillent un peu
      else tintHeldItem(it.held, k);
    }
  }

  finish(r, now = false) {
    if (r.hidden) {
      r.hidden = false;
      const chunk = this.world.setHidden?.(r.x, r.y, r.z, false);
      r.chunk = chunk; r.version = chunk?.version;
      if (!now && chunk) {
        r.state = 'settle'; r.wait = 0; r.angle = 0;
        if (r.mesh) for (const it of r.mesh.items) it.held.group.visible = false;
        if (r.mesh) r.mesh.glow.visible = false;
        return;
      }
    }
    r.state = 'done';
    const i = this.runs.indexOf(r);
    if (i >= 0) this.runs.splice(i, 1);
    this.dispose(r);
  }

  dispose(r) {
    const M = r.mesh;
    if (!M) return;
    M.root.removeFromParent();
    M.benchGeo.dispose(); M.hammerGeo.dispose();
    M.glow.geometry.dispose(); M.haloMat.dispose();
    for (const it of M.items) disposeHeldItem(it.held);
    r.mesh = null;
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    for (let i = this.runs.length - 1; i >= 0; i--) {
      const r = this.runs[i];
      if (r) this.step(r, dt);
    }
  }

  clear() {
    for (const r of [...this.runs]) this.finish(r, true);
    this.runs.length = 0;
    this.current = null;
  }

  /** Objets dont les shaders sont préparés au chargement (pas de gel au premier coup de marteau). */
  warmObjects() {
    return [new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), haloMaterial())];
  }
}

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindWorkbenchAnimations(events, anims) {
  const off = [
    events.on('workbench:open', (e) => anims.open(e)),
    events.on('craft:make', (e) => anims.craft(e)),
    events.on('container:close', () => anims.close()),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
