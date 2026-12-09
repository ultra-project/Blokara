// Animations d'utilisation des postes de travail en 3D (stationModels.js), tout en pixels carrés :
//  - Table de forge : à la fermeture de l'écran, si une pièce a été forgée, un lingot chauffé au rouge
//    apparaît sur la plaque ; le marteau le frappe quatre fois dans des gerbes d'étincelles, puis le
//    lingot plonge dans le seau de trempe (nuage de vapeur, sifflement) et l'objet forgé en jaillit.
//  - Table de cartographie (clic droit) : la boussole s'affole puis se cale au nord ; un itinéraire se
//    trace en pointillés d'encre sur la carte et se termine par une croix dorée qui scintille.
//  - Table d'archerie (clic droit) : les plumes du tas s'envolent en spirale, une flèche s'assemble
//    au-dessus du plateau en tournoyant, puis part droit devant dans un sillage de duvet.
//  - Métier à tisser (clic droit) : la navette file d'un montant à l'autre (trois passes), le battant
//    tasse chaque duite, des brins de laine volent, le tissu monte puis s'enroule sur l'ensouple.
//
// Comme pour les coffres et l'établi, la case est masquée au maillage le temps de l'animation et un
// maillage à part la remplace, découpé en pièces mobiles (par boîte du modèle).
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex, modelBoxes } from '../world/mesher.js';
import { CHUNK_HEIGHT } from '../world/constants.js';
import { STATION_MODELS } from '../world/stationModels.js';
import { getTerrainMaterial, buildHeldItem, disposeHeldItem, tintHeldItem } from '../player/heldItem.js';
import { hammerAngle } from './workbenchAnimations.js';
import { SHAPE, FLAG } from './particles.js';

const MESH_WAIT = 1;
const DISTANCE = 48;
const DIR = { n: [0, 0, -1], s: [0, 0, 1], e: [1, 0, 0], w: [-1, 0, 0] };
/** Pièces mobiles de chaque poste : nom de la pièce → noms des boîtes. */
const PARTS = {
  smithing: { hammer: ['fhandle', 'fhead'] },
  cartography: { compass: ['ccompass'], map: ['cmap'] },
  fletching: {},
  loom: { shuttle: ['lshuttle'], beater: ['lbeater'], cloth: ['lcloth'], roll: ['lroll'] },
};

/** Poste animé (modèle des stationModels) d'un bloc, ou null. */
export function animatedStation(num) {
  const m = BLOCK_DEFS[num]?.model;
  return m && STATION_MODELS[m] ? m : null;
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
function meshOne(num) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  return buildChunkMesh(padded, 0, 0, null).solid;
}

/**
 * Découpe le maillage d'un poste en pièces : chaque quadrilatère va à la pièce dont une boîte le
 * contient (sinon au bâti, clé ''). parts : { nom → [noms de boîtes] }.
 */
export function splitStation(solid, def, parts) {
  const boxes = modelBoxes(def);
  const names = Object.keys(parts);
  const owner = (x, y, z) => {
    const e = 1e-3;
    for (const b of boxes) {
      if (x < b[0] - e || x > b[3] + e || y < b[1] - e || y > b[4] + e || z < b[2] - e || z > b[5] + e) continue;
      const k = names.find((n) => parts[n].includes(b[6]));
      if (k) return k;
    }
    return '';
  };
  const out = { '': buffer() };
  for (const n of names) out[n] = buffer();
  const n = solid.pos.length / 3;
  const part = new Array(n), local = new Int32Array(n);
  for (let q = 0; q < n; q += 4) {
    let cx = 0, cy = 0, cz = 0;
    for (let v = q; v < q + 4; v++) { cx += solid.pos[v * 3]; cy += solid.pos[v * 3 + 1]; cz += solid.pos[v * 3 + 2]; }
    const k = owner(cx / 4, cy / 4, cz / 4);
    for (let v = q; v < q + 4; v++) {
      const p = out[k];
      part[v] = k;
      local[v] = p.pos.length / 3;
      p.pos.push(solid.pos[v * 3], solid.pos[v * 3 + 1], solid.pos[v * 3 + 2]);
      p.nor.push(solid.nor[v * 3], solid.nor[v * 3 + 1], solid.nor[v * 3 + 2]);
      p.col.push(solid.col[v * 3], solid.col[v * 3 + 1], solid.col[v * 3 + 2]);
      p.info.push(solid.info[v * 3], solid.info[v * 3 + 1], solid.info[v * 3 + 2]);
      p.lit.push(solid.lit[v * 2], solid.lit[v * 2 + 1]);
    }
  }
  for (let i = 0; i < solid.idx.length; i++) out[part[solid.idx[i]]].idx.push(local[solid.idx[i]]);
  return out;
}

const center = (b) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
const boxesOf = (def, name) => modelBoxes(def).filter((b) => b[6] === name);

/** Repère d'un poste orienté : façade, pivots et axes des pièces mobiles (coordonnées du bloc, 0..1). */
export function stationFrame(def) {
  const model = def.model;
  const f = { front: DIR[def.state.facing] ?? DIR.n, pivots: {}, axes: {} };
  if (model === 'smithing') {
    const head = boxesOf(def, 'fhead')[0], handle = boxesOf(def, 'fhandle')[0];
    const hc = center(head), mid = center(handle);
    const alongZ = handle[5] - handle[2] > handle[3] - handle[0];
    const pivot = alongZ ? [mid[0], handle[1], hc[2] > mid[2] ? handle[2] : handle[5]] : [hc[0] > mid[0] ? handle[0] : handle[3], handle[1], mid[2]];
    const d = alongZ ? [0, 0, Math.sign(hc[2] - pivot[2])] : [Math.sign(hc[0] - pivot[0]), 0, 0];
    f.pivots.hammer = pivot;
    f.axes.hammer = [-d[2], 0, d[0]];
    f.head = [hc[0], head[1], hc[2]];
    f.ingot = [head[3] - head[0], 1 / 16, head[5] - head[2]];
    const bucket = boxesOf(def, 'fbucket')[0];
    f.bucket = [(bucket[0] + bucket[3]) / 2, bucket[4], (bucket[2] + bucket[5]) / 2];
  } else if (model === 'cartography') {
    const c = boxesOf(def, 'ccompass')[0];
    f.pivots.compass = [(c[0] + c[3]) / 2, c[1], (c[2] + c[5]) / 2];
    f.axes.compass = [0, 1, 0];
    const m = boxesOf(def, 'cmap')[0];
    f.pivots.map = [(m[0] + m[3]) / 2, m[1], (m[2] + m[5]) / 2];
    f.map = m;
  } else if (model === 'fletching') {
    const p = boxesOf(def, 'afeather')[0];
    f.feathers = [(p[0] + p[3]) / 2, p[4], (p[2] + p[5]) / 2];
  } else if (model === 'loom') {
    const posts = boxesOf(def, 'lpost').map(center);
    const ax = [posts[1][0] - posts[0][0], 0, posts[1][2] - posts[0][2]];
    const len = Math.hypot(ax[0], ax[2]);
    f.along = [ax[0] / len, 0, ax[2] / len];
    const sh = boxesOf(def, 'lshuttle')[0];
    const shc = center(sh);
    // Course de la navette entre les montants (intérieur), mesurée le long de l'axe.
    const proj = (p) => (p[0] - posts[0][0]) * f.along[0] + (p[2] - posts[0][2]) * f.along[2];
    const half = (Math.abs((sh[3] - sh[0]) * f.along[0]) + Math.abs((sh[5] - sh[2]) * f.along[2])) / 2;
    f.shuttleRange = [1 / 16 + 1 / 16 + half - proj(shc), len - 2 / 16 - half - proj(shc)];
    const cl = boxesOf(def, 'lcloth')[0];
    f.pivots.cloth = [(cl[0] + cl[3]) / 2, cl[1], (cl[2] + cl[5]) / 2];
    const rl = boxesOf(def, 'lroll')[0];
    f.pivots.roll = center(rl);
    f.axes.roll = f.along;
    // Le battant tasse vers la nappe (de la façade vers l'arrière).
    f.beat = [-f.front[0], 0, -f.front[2]];
    f.shuttle = shc;
  }
  return f;
}

// --- Matériaux -----------------------------------------------------------------------------------

let haloTex = null;
function haloTexture() {
  if (haloTex) return haloTex;
  const w = 16, data = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot(Math.floor(x / 2) * 2 + 1 - 8, Math.floor(y / 2) * 2 + 1 - 8) / 8;
    const a = Math.max(Math.abs(d - 0.62) < 0.16 ? 1 : 0, Math.round((1 - d) * 3) / 4);
    data.set([255, 255, 255, Math.round(Math.max(0, Math.min(1, a)) * 255)], (y * w + x) * 4);
  }
  haloTex = new THREE.DataTexture(data, w, w, THREE.RGBAFormat);
  haloTex.magFilter = haloTex.minFilter = THREE.NearestFilter;
  haloTex.generateMipmaps = false;
  haloTex.needsUpdate = true;
  return haloTex;
}
const haloMaterial = (color) => new THREE.MeshBasicMaterial({
  map: haloTexture(), color: new THREE.Color(...color), transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
});
/** Métal chauffé : couleur pleine (sans lumière de la scène), du blanc-jaune au rouge sombre. */
const hotMaterial = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.6, 0.15), fog: false, toneMapped: false });
/** Couleur du métal à la température k (1 : blanc-jaune, 0 : refroidi, teinte de l'équitine). */
export function heatColor(k) {
  const stops = [[0.24, 0.16, 0.3], [0.55, 0.08, 0.04], [0.95, 0.3, 0.05], [1, 0.62, 0.16], [1, 0.92, 0.6]];
  const t = Math.max(0, Math.min(1, k)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i;
  return stops[i].map((v, j) => v + (stops[i + 1][j] - v) * f);
}

const _axis = new THREE.Vector3();
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

// --- Scénarios -----------------------------------------------------------------------------------

/** Forge : instants des coups de marteau et de la trempe. */
export const FORGE = { start: 0.35, period: 0.4, hits: [0.7, 0.9, 1.0, 1.3], quench: 0.6 };
FORGE.lastHit = FORGE.start + (FORGE.hits.length - 1) * FORGE.period + 0.28;
FORGE.dunk = FORGE.lastHit + 0.3;
FORGE.steam = FORGE.dunk + FORGE.quench;
FORGE.end = FORGE.steam + 1.5;

const DURATION = { smithing: FORGE.end, cartography: 2.4, fletching: 1.9, loom: 2.3 };

// --- Animation -----------------------------------------------------------------------------------

export class StationAnimations {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (facultatif)
   * @param events     bus d'événements (sons), facultatif
   * @param eye        () => position de l'œil du joueur, facultatif
   */
  constructor({ scene = null, world, particles = null, events = null, eye = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.eye = eye;
    this.enabled = true;
    this.runs = [];
    /** Pièces forgées pendant que l'écran de la table de forge est ouvert ("x,y,z" → ids). */
    this.forged = new Map();
    this.clock = 0;
  }

  get count() { return this.runs.length; }

  /** Pièce forgée à la table (x, y, z) : l'animation se jouera à la fermeture de l'écran. */
  forge({ kind, id, x, y, z }) {
    if (kind !== 'table_forge' || x === undefined) return;
    const k = `${x},${y},${z}`;
    const list = this.forged.get(k) ?? [];
    if (id && !list.includes(id)) list.push(id);
    this.forged.set(k, list);
  }

  /** Écran fermé : la table de forge joue la pièce forgée. */
  closed(be) {
    if (!be || be.x === undefined) return null;
    const k = `${be.x},${be.y},${be.z}`;
    const made = this.forged.get(k);
    this.forged.delete(k);
    if (!made) return null;
    const num = this.world.getBlock?.(be.x, be.y, be.z);
    return this.play({ x: be.x, y: be.y, z: be.z, num, made });
  }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= DISTANCE * DISTANCE;
  }

  /** Lance l'animation du poste (x, y, z). made : objets fabriqués à montrer (forge). */
  play({ x, y, z, num, made = [] }) {
    const model = animatedStation(num);
    if (!this.enabled || !model || !this.near(x, y, z)) return null;
    const old = this.runs.find((r) => r.x === x && r.y === y && r.z === z && r.state !== 'done');
    if (old) {
      if (old.state === 'run' && old.t < DURATION[model] * 0.6 && model !== 'smithing') return old; // déjà en cours
      this.finish(old, true);
    }
    const def = BLOCK_DEFS[num];
    const r = {
      x, y, z, num, model, state: 'run', t: 0, made: made.slice(0, 3), frame: stationFrame(def),
      pose: {}, squash: 0, squashVel: 0, fired: new Set(), seed: Math.random() * 1000,
    };
    this.build(r);
    this.world.setHidden?.(x, y, z, true);
    r.hidden = true;
    this.runs.push(r);
    this.events?.emit('station:start', { x: x + 0.5, y: y + 1, z: z + 0.5, model });
    return r;
  }

  build(r) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    const def = BLOCK_DEFS[r.num];
    const split = splitStation(meshOne(r.num), def, PARTS[r.model]);
    const root = new THREE.Group();
    root.name = 'poste-anime';
    const inner = new THREE.Group();
    inner.position.set(0.5, 0, 0.5);
    root.add(inner);
    const holder = new THREE.Group();
    holder.position.set(-0.5, 0, -0.5);
    inner.add(holder);
    const geos = [];
    const parts = {};
    for (const [name, buf] of Object.entries(split)) {
      if (!buf.idx.length) continue;
      const geo = geometryFrom(buf);
      geos.push(geo);
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = mesh.receiveShadow = true;
      if (!name) { holder.add(mesh); continue; }
      const pv = r.frame.pivots[name] ?? [0, 0, 0];
      const pivot = new THREE.Group();
      pivot.position.set(pv[0], pv[1], pv[2]);
      mesh.position.set(-pv[0], -pv[1], -pv[2]);
      pivot.add(mesh);
      holder.add(pivot);
      parts[name] = { pivot, base: pv };
    }
    const haloMat = haloMaterial(r.model === 'smithing' ? [1, 0.55, 0.2] : r.model === 'cartography' ? [1, 0.82, 0.4] : [1, 0.95, 0.8]);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), haloMat);
    glow.rotation.x = -Math.PI / 2;
    glow.renderOrder = 11;
    glow.visible = false;
    holder.add(glow);
    // Lingot chauffé (forge).
    let hot = null;
    if (r.model === 'smithing') {
      const s = r.frame.ingot;
      hot = new THREE.Mesh(new THREE.BoxGeometry(s[0] * 0.9, s[1], s[2] * 0.7), hotMaterial());
      hot.visible = false;
      holder.add(hot);
    }
    const items = [];
    const ids = r.model === 'fletching' ? ['fleche'] : r.made;
    ids.forEach((id, i) => {
      const held = buildHeldItem(id);
      if (held.kind === 'none') { disposeHeldItem(held); return; }
      held.group.visible = false;
      held.group.traverse((o) => { o.castShadow = false; });
      root.add(held.group);
      items.push({ held, i, base: held.kind === 'block' ? 0.24 : 0.4 });
    });
    root.position.set(r.x, r.y, r.z);
    this.scene.add(root);
    r.mesh = { root, inner, holder, parts, geos, glow, haloMat, hot, items };
  }

  once(r, key, t) {
    if (r.t < t || r.fired.has(key)) return false;
    r.fired.add(key);
    return true;
  }

  // --- Effets --------------------------------------------------------------------------------------

  spark(x, y, z, n, speed, color, size = 0.05, gravity = -6, life = 0.45) {
    const P = this.particles;
    if (!P) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random());
      const white = Math.random() < 0.3;
      P.pool.spawn(x, y, z, Math.cos(a) * sp, speed * (0.6 + Math.random() * 0.9), Math.sin(a) * sp,
        life * (0.6 + Math.random() * 0.8), size * (0.7 + Math.random() * 0.8),
        white ? 1 : color[0], white ? 0.95 : color[1], white ? 0.8 : color[2], 1, SHAPE.GLOW, gravity, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  dot(x, y, z, color, size, life, vy = 0, shape = SHAPE.SQUARE, drag = 8) {
    this.particles?.pool.spawn(x, y, z, 0, vy, 0, life, size, color[0], color[1], color[2], 1, shape, 0, drag, FLAG.FADE);
  }

  // --- Scénarios -----------------------------------------------------------------------------------

  stepSmithing(r) {
    const F = r.frame, X = r.x, Y = r.y, Z = r.z;
    const t = r.t;
    const head = [X + F.head[0], Y + F.head[1] + 1 / 16, Z + F.head[2]];
    // Marteau : se lève, puis quatre coups de plus en plus forts.
    const k = t - FORGE.start;
    const i = Math.floor(k / FORGE.period);
    r.pose.hammer = { angle: k > 0 && i < FORGE.hits.length ? hammerAngle(k - i * FORGE.period, FORGE.hits[i]) + 0.04 : k > 0 ? 0.04 : Math.min(0.04, t * 0.2) };
    FORGE.hits.forEach((force, n) => {
      if (!this.once(r, `hit${n}`, FORGE.start + n * FORGE.period + 0.28)) return;
      r.squashVel -= 2 * force;
      r.flat = (r.flat ?? 0) + 0.12;
      this.events?.emit('forge:hit', { x: head[0], y: head[1], z: head[2], force });
      this.spark(head[0], head[1] + 0.02, head[2], Math.round(14 + 22 * force * force), 2.6 * force, [1, 0.55, 0.12]);
      this.spark(head[0], head[1], head[2], 6, 1.2, [1, 0.85, 0.4], 0.07, -2, 0.3);
    });
    // Lingot : chauffé au blanc, il rougeoie, se refroidit en sortant de la trempe.
    let heat = t < FORGE.dunk ? 1 - Math.max(0, t - FORGE.start) / (FORGE.dunk - FORGE.start) * 0.35 : Math.max(0, 0.65 - (t - FORGE.dunk) / FORGE.quench * 0.65);
    if (t < 0.25) heat = t / 0.25;
    r.heat = heat;
    // Petites braises qui s'envolent du lingot tant qu'il est chaud.
    if (heat > 0.5 && t < FORGE.steam && Math.random() < 0.5) this.dot(head[0] + (Math.random() - 0.5) * 0.15, head[1] + 0.02, head[2] + (Math.random() - 0.5) * 0.1, [1, 0.5, 0.1], 0.03, 0.6, 0.5, SHAPE.GLOW, 1);
    if (this.once(r, 'dunk', FORGE.dunk)) this.events?.emit('forge:dunk', { x: X + F.bucket[0], y: Y + F.bucket[1], z: Z + F.bucket[2] });
    if (this.once(r, 'steam', FORGE.steam - FORGE.quench + 0.05)) {
      // Vapeur : gros pixels blancs qui montent en s'élargissant, gouttes projetées.
      this.events?.emit('forge:quench', { x: X + F.bucket[0], y: Y + F.bucket[1], z: Z + F.bucket[2] });
      const P = this.particles;
      if (P) {
        for (let n = 0; n < 34; n++) {
          const a = Math.random() * Math.PI * 2, sp = 0.2 + Math.random() * 0.5;
          P.pool.spawn(X + F.bucket[0] + Math.cos(a) * 0.1, Y + F.bucket[1] + 0.05, Z + F.bucket[2] + Math.sin(a) * 0.1,
            Math.cos(a) * sp, 0.9 + Math.random() * 1.4, Math.sin(a) * sp, 0.8 + Math.random() * 0.9, 0.06 + Math.random() * 0.07,
            0.92, 0.94, 0.96, 0.85, SHAPE.SQUARE, -0.4, 1.5, FLAG.FADE);
        }
        for (let n = 0; n < 12; n++) {
          const a = Math.random() * Math.PI * 2;
          P.pool.spawn(X + F.bucket[0], Y + F.bucket[1] + 0.05, Z + F.bucket[2], Math.cos(a) * 1.2, 2 + Math.random() * 1.5, Math.sin(a) * 1.2,
            0.5, 0.035, 0.45, 0.65, 0.85, 1, SHAPE.SQUARE, 9, 0.2, FLAG.FADE);
        }
      }
    }
    if (this.once(r, 'pop', FORGE.steam)) this.events?.emit('workbench:craft', { x: X + 0.5, y: Y + 1, z: Z + 0.5 });
  }

  stepCartography(r) {
    const F = r.frame, t = r.t;
    // Boussole : s'affole (trois tours et demi), puis oscille et se cale au nord.
    const k = Math.min(1, t / 1.5);
    const settle = t > 1.5 ? Math.sin((t - 1.5) * 18) * 0.25 * Math.exp(-(t - 1.5) * 5) : 0;
    r.pose.compass = { angle: (1 - (1 - k) ** 3) * Math.PI * 8 + settle, lift: Math.sin(Math.min(1, t / 0.2) * Math.PI) * 0.03 };
    r.pose.map = { lift: t < 0.4 ? Math.sin(t / 0.4 * Math.PI) * 0.04 : 0 };
    if (this.once(r, 'page', 0.01)) this.events?.emit('book:page', {});
    // Itinéraire : pointillés d'encre tracés point par point sur la carte, puis une croix dorée.
    const m = F.map, y = r.y + m[4] + 0.004;
    const rnd = (n) => { const s = Math.sin(r.seed + n * 12.9898) * 43758.5453; return s - Math.floor(s); };
    const pts = [];
    for (let n = 0; n < 6; n++) pts.push([m[0] + 0.15 + (m[3] - m[0] - 0.3) * rnd(n), m[2] + 0.15 + (m[5] - m[2] - 0.3) * rnd(n + 50)]);
    const steps = 48;
    for (let s = 0; s < steps; s++) {
      if (!this.once(r, `ink${s}`, 0.25 + s * (1.25 / steps)) || s % 2) continue;
      const u = (s / steps) * (pts.length - 1), seg = Math.floor(u), f = u - seg;
      const a = pts[seg], b = pts[Math.min(pts.length - 1, seg + 1)];
      this.dot(r.x + a[0] + (b[0] - a[0]) * f, y, r.z + a[1] + (b[1] - a[1]) * f, [0.45, 0.08, 0.06], 0.035, 1.6 - s * 0.012);
      if (s % 8 === 0) this.events?.emit('carto:scratch', {});
    }
    if (this.once(r, 'mark', 1.55)) {
      const e = pts[pts.length - 1];
      for (const d of [-2, -1, 0, 1, 2]) {
        this.dot(r.x + e[0] + d / 32, y + 0.002, r.z + e[1] + d / 32, [0.95, 0.72, 0.15], 0.045, 1.0, 0, SHAPE.GLOW);
        if (d) this.dot(r.x + e[0] + d / 32, y + 0.002, r.z + e[1] - d / 32, [0.95, 0.72, 0.15], 0.045, 1.0, 0, SHAPE.GLOW);
      }
      this.spark(r.x + e[0], y + 0.03, r.z + e[1], 16, 0.9, [1, 0.8, 0.3], 0.045, -1.5, 0.8);
      this.events?.emit('carto:mark', { x: r.x + e[0], y, z: r.z + e[1] });
      r.markAt = e;
    }
  }

  stepFletching(r) {
    const F = r.frame, t = r.t, P = this.particles;
    const cx = r.x + 0.5, cy = r.y + 1.15, cz = r.z + 0.5;
    // Plumes : s'envolent du tas en spirale vers le centre, au-dessus du plateau.
    if (P && t < 0.7 && Math.random() < 0.9) {
      for (let n = 0; n < 2; n++) {
        const fx = r.x + F.feathers[0] + (Math.random() - 0.5) * 0.25, fz = r.z + F.feathers[2] + (Math.random() - 0.5) * 0.25;
        const dx = cx - fx, dz = cz - fz;
        const red = Math.random() < 0.3;
        P.pool.spawn(fx, r.y + F.feathers[1] + 0.02, fz, dx * 1.8 - dz * 2.2, 1.6 + Math.random(), dz * 1.8 + dx * 2.2,
          0.6 + Math.random() * 0.3, 0.04 + Math.random() * 0.03, red ? 0.85 : 0.97, red ? 0.22 : 0.96, red ? 0.16 : 0.92, 1, SHAPE.SQUARE, 1.5, 2.5, FLAG.FADE | FLAG.SHRINK);
      }
    }
    if (this.once(r, 'pluck', 0.02)) this.events?.emit('fletch:feathers', { x: cx, y: cy, z: cz });
    if (this.once(r, 'ready', 0.7)) this.spark(cx, cy, cz, 14, 0.9, [1, 0.95, 0.8], 0.04, -1, 0.5);
    if (this.once(r, 'shoot', 1.25)) this.events?.emit('fletch:shoot', { x: cx, y: cy, z: cz });
    // Sillage de duvet derrière la flèche lancée.
    if (P && t > 1.25 && t < 1.6) {
      const k = (t - 1.25) / 0.35;
      const d = 2.6 * k * k;
      P.pool.spawn(cx + F.front[0] * d, cy, cz + F.front[2] * d, 0, 0.1, 0, 0.5, 0.035, 0.97, 0.96, 0.92, 1, SHAPE.SQUARE, -0.2, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  stepLoom(r) {
    const F = r.frame, t = r.t, P = this.particles;
    // Trois passes de navette (0,6 s chacune) ; le battant tasse à la fin de chaque passe.
    const pass = Math.min(2, Math.floor(t / 0.6)), k = Math.min(1, (t - pass * 0.6) / 0.42);
    const [lo, hi] = F.shuttleRange;
    const stops = [0, hi, lo, hi];
    const s = t < 1.8 ? stops[pass] + (stops[pass + 1] - stops[pass]) * ease(k) : hi * (1 - ease((t - 1.8) / 0.3));
    r.pose.shuttle = { along: s };
    const bk = t - pass * 0.6 - 0.42;
    const beat = t < 1.8 && bk > 0 && bk < 0.18 ? Math.sin(bk / 0.18 * Math.PI) : 0;
    r.pose.beater = { beat: beat * 1.6 / 16 };
    for (let n = 0; n < 3; n++) {
      if (this.once(r, `beat${n}`, n * 0.6 + 0.5)) {
        this.events?.emit('loom:beat', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5 });
        r.squashVel -= 0.5;
      }
      if (this.once(r, `throw${n}`, n * 0.6 + 0.01)) this.events?.emit('loom:shuttle', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5 });
    }
    // Brins de laine qui volent derrière la navette.
    if (P && t < 1.8 && k < 1 && Math.random() < 0.7) {
      const p = [r.x + F.shuttle[0] + F.along[0] * s, r.y + F.shuttle[1], r.z + F.shuttle[2] + F.along[2] * s];
      const c = [[0.72, 0.18, 0.16], [0.2, 0.38, 0.62], [0.92, 0.86, 0.66]][Math.floor(Math.random() * 3)];
      P.pool.spawn(p[0], p[1], p[2], (Math.random() - 0.5) * 0.6, 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6,
        0.7, 0.03, c[0], c[1], c[2], 1, SHAPE.SQUARE, 0.8, 2, FLAG.FADE);
    }
    // Le tissu monte d'une duite par passe, puis s'enroule sur l'ensouple du bas (quart de tour).
    const grown = Math.min(3, Math.floor((t - 0.5) / 0.6) + 1) * 0.12;
    const roll = t > 1.85 ? ease((t - 1.85) / 0.35) : 0;
    r.pose.cloth = { scaleY: 1 + (t > 0.5 ? grown : 0) * (1 - roll) };
    r.pose.roll = { angle: roll * Math.PI / 2 };
  }

  step(r, dt) {
    if (r.state === 'settle') {
      r.wait += dt;
      if (!r.chunk || (r.chunk.meshedVersion ?? 0) >= r.version || r.chunk.disposed || r.wait > MESH_WAIT) this.finish(r, true);
      return;
    }
    if (this.world.getBlock && this.world.getBlock(r.x, r.y, r.z) !== r.num) { this.finish(r, true); return; }
    r.t += dt;
    if (r.model === 'smithing') this.stepSmithing(r);
    else if (r.model === 'cartography') this.stepCartography(r);
    else if (r.model === 'fletching') this.stepFletching(r);
    else this.stepLoom(r);
    r.squashVel += (-300 * r.squash - 16 * r.squashVel) * dt;
    r.squash += r.squashVel * dt;
    if (r.t >= DURATION[r.model]) { this.finish(r); return; }
    this.pose(r);
  }

  pose(r) {
    const M = r.mesh;
    if (!M) return;
    const F = r.frame, t = r.t;
    for (const [name, part] of Object.entries(M.parts)) {
      const p = r.pose[name] ?? {};
      const g = part.pivot;
      g.position.set(part.base[0], part.base[1] + (p.lift ?? 0), part.base[2]);
      const ax = F.axes[name];
      if (ax && p.angle !== undefined) g.quaternion.setFromAxisAngle(_axis.set(ax[0], ax[1], ax[2]), p.angle);
      else g.quaternion.identity();
      if (p.along !== undefined) g.position.x += F.along[0] * p.along, g.position.z += F.along[2] * p.along;
      if (p.beat !== undefined) g.position.x += F.beat[0] * p.beat, g.position.z += F.beat[2] * p.beat;
      g.scale.set(1, p.scaleY ?? 1, 1);
    }
    const sq = Math.max(-0.08, Math.min(0.08, r.squash));
    M.inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    // Forge : lingot sous le marteau, puis dans le seau.
    if (M.hot) {
      const on = t < FORGE.steam - FORGE.quench + 0.08;
      M.hot.visible = on;
      if (on) {
        const flat = Math.min(0.5, r.flat ?? 0);
        M.hot.scale.set(1 + flat * 0.6, 1 - flat, 1 + flat * 0.3);
        const c = heatColor(r.heat ?? 1);
        M.hot.material.color.setRGB(c[0], c[1], c[2]);
        let p = [F.head[0], F.head[1] + (1 / 32) * (1 - flat), F.head[2]];
        if (t > FORGE.lastHit + 0.1) {
          // Saisi à la pince : arc jusqu'au seau, plongée.
          const k = Math.min(1, (t - FORGE.lastHit - 0.1) / (FORGE.dunk - FORGE.lastHit + 0.05));
          const b = [F.bucket[0], F.bucket[1] - 0.06, F.bucket[2]];
          p = [p[0] + (b[0] - p[0]) * ease(k), p[1] + (b[1] - p[1]) * k + Math.sin(k * Math.PI) * 0.35, p[2] + (b[2] - p[2]) * ease(k)];
        }
        M.hot.position.set(p[0], p[1], p[2]);
      }
    }
    // Halo : sous la flèche (archerie), sur le seau puis au-dessus de la forge (objet), croix (carte).
    let glowOn = 0, gp = null;
    if (r.model === 'smithing' && t > FORGE.steam - 0.1) { glowOn = Math.min(1, (t - FORGE.steam + 0.1) / 0.2) * (1 - Math.max(0, t - FORGE.steam - 0.9) / 0.5); gp = [F.bucket[0], F.bucket[1] + 0.01, F.bucket[2]]; }
    if (r.model === 'fletching' && t > 0.55 && t < 1.3) { glowOn = Math.min(1, (t - 0.55) / 0.15) * (t > 1.2 ? (1.3 - t) / 0.1 : 1); gp = [0.5, 14 / 16 + 0.01, 0.5]; }
    if (r.model === 'cartography' && r.markAt) { glowOn = Math.max(0, 1 - (t - 1.55) / 0.8); gp = [r.markAt[0], F.map[4] + 0.006, r.markAt[1]]; M.glow.scale.setScalar(0.35); }
    M.glow.visible = glowOn > 0.01;
    if (gp) M.glow.position.set(gp[0], gp[1], gp[2]);
    M.haloMat.opacity = glowOn * 0.75 * (0.8 + 0.2 * Math.sin(this.clock * 9));
    this.poseItems(r);
    this.light(r);
  }

  /** Objets : la pièce forgée jaillit du seau ; la flèche s'assemble et part. */
  poseItems(r) {
    const M = r.mesh, F = r.frame, t = r.t;
    const eye = this.eye?.();
    for (const it of M.items) {
      const g = it.held.group;
      if (r.model === 'smithing') {
        const tp = t - FORGE.steam;
        g.visible = tp > 0;
        if (!g.visible) continue;
        const n = M.items.length, spread = n > 1 ? (it.i - (n - 1) / 2) * 0.3 : 0;
        const k = Math.min(1, tp / 0.45);
        let p = [F.bucket[0] + spread, F.bucket[1] + (0.6 + 0.06 * Math.sin(this.clock * 4 + it.i)) * (1 - (1 - k) ** 2), F.bucket[2]];
        let s = it.base * Math.min(1, k * 1.6) * (1 + Math.sin(k * Math.PI) * 0.35);
        const fly = Math.max(0, tp - 0.95) / 0.4;
        if (fly > 0 && eye) {
          const e = Math.min(1, fly) ** 2;
          p = [p[0] + (eye.x - r.x - p[0]) * e, p[1] + (eye.y - 0.35 - r.y - p[1]) * e, p[2] + (eye.z - r.z - p[2]) * e];
          s *= 1 - 0.8 * e;
        }
        g.position.set(p[0], p[1], p[2]);
        g.rotation.set(0.25 * Math.sin(this.clock * 3), this.clock * 4.5 + it.i * 2.1, 0);
        g.scale.setScalar(Math.max(0.001, s));
      } else if (r.model === 'fletching') {
        g.visible = t > 0.55 && t < 1.62;
        if (!g.visible) continue;
        const k = Math.min(1, (t - 0.55) / 0.3);
        const yaw = Math.atan2(-F.front[2], F.front[0]);
        let p = [0.5, 1.15 + 0.05 * Math.sin(this.clock * 5), 0.5];
        if (t < 1.1) {
          g.rotation.set(0, this.clock * 7, -Math.PI / 4);
        } else {
          // S'aligne vers la façade, recule un peu (on bande l'arc), puis part droit devant.
          const a = Math.min(1, (t - 1.1) / 0.15);
          g.rotation.set(0, yaw, -Math.PI / 4 * (1 - a) - Math.PI / 4);
          const back = t < 1.25 ? -0.12 * a : -0.12 + 2.6 * ((t - 1.25) / 0.35) ** 2;
          p = [p[0] + F.front[0] * back, p[1], p[2] + F.front[2] * back];
        }
        g.position.set(p[0], p[1], p[2]);
        g.scale.setScalar(it.base * 1.3 * ease(k));
      } else g.visible = false;
    }
  }

  light(r) {
    const w = this.world, M = r.mesh;
    if (!w.getSkyLight || !M) return;
    const sky = w.getSkyLight(r.x, r.y + 1, r.z) / 15, blk = w.getBlockLight(r.x, r.y + 1, r.z) / 15;
    const key = Math.round(sky * 60) * 64 + Math.round(blk * 60);
    if (key === r.lightKey) return;
    r.lightKey = key;
    for (const geo of M.geos) {
      const a = geo.getAttribute('lightLevels');
      for (let i = 0; i < a.count; i++) a.setXY(i, sky, blk);
      a.needsUpdate = true;
    }
    for (const it of M.items) {
      if (it.held.setLight) it.held.setLight(Math.max(0.6, sky), Math.max(0.6, blk));
      else tintHeldItem(it.held, 0.35 + 0.75 * Math.max(sky, blk));
    }
  }

  finish(r, now = false) {
    if (r.hidden) {
      r.hidden = false;
      const chunk = this.world.setHidden?.(r.x, r.y, r.z, false);
      r.chunk = chunk; r.version = chunk?.version;
      if (!now && chunk) {
        r.state = 'settle'; r.wait = 0;
        if (r.mesh) { for (const it of r.mesh.items) it.held.group.visible = false; r.mesh.glow.visible = false; if (r.mesh.hot) r.mesh.hot.visible = false; }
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
    for (const g of M.geos) g.dispose();
    M.glow.geometry.dispose(); M.haloMat.dispose();
    if (M.hot) { M.hot.geometry.dispose(); M.hot.material.dispose(); }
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
    this.forged.clear();
  }

  /** Objets dont les shaders sont préparés au chargement (pas de gel à la première animation). */
  warmObjects() {
    const box = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    return [new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), haloMaterial([1, 1, 1])), new THREE.Mesh(box, hotMaterial())];
  }
}

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindStationAnimations(events, anims) {
  const off = [
    events.on('station:use', (e) => anims.forge(e)),
    events.on('container:close', (e) => anims.closed(e?.be)),
    events.on('station:play', (e) => anims.play(e)),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
