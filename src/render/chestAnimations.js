// Ouverture des coffres vue de l'extérieur : le couvercle se soulève sur ses charnières, rebondit en
// butée, une lueur et des paillettes carrées montent du contenu ; on voit les objets rangés au fond.
// Chaque objet pris ou rangé fait tressauter le couvercle ; à la fermeture, le couvercle retombe, claque
// et soulève un anneau de poussière. Le tonneau ouvre son fond comme une trappe.
//
// Comme pour les blocs animés (blockAnimations.js), le terrain ne peut pas bouger : la case du coffre est
// masquée au maillage (world.setHidden) le temps de l'animation et un maillage à part la remplace.
//  - Coffres (modèle 'chest') : le mailleur produit une version « ouverte » du modèle (caisse creuse,
//    dessous du couvercle, voir mesher.js setChestOpenMeshing), découpée ici en caisse et couvercle.
//  - Tonneau : cube plein dont la face avant devient un couvercle et un fût creux.
// Les deux sont dessinés avec le matériau local du terrain : mêmes motifs, même lumière que le bloc posé.
//
// Rien ici ne touche au monde : collisions, lumière, contenu et sauvegarde ne voient que la grille.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex, setChestOpenMeshing, chestStyle, CHEST_ROLE } from '../world/mesher.js';
import { CHUNK_HEIGHT } from '../world/constants.js';
import { getTerrainMaterial, buildHeldItem, disposeHeldItem, tintHeldItem } from '../player/heldItem.js';
import { SHAPE, FLAG } from './particles.js';

/** Ouverture maximale du couvercle (rad) : butée des charnières, un peu au-delà de la verticale. */
export const OPEN_ANGLE = 1.86;
export const HINGE_STOP = 1.98;
/** Le moraillon se défait avant que le couvercle ne parte (s). */
export const LATCH_TIME = 0.08;
/** Au-delà de cette distance (blocs), pas d'animation : la case reste telle quelle. */
export const CHEST_DISTANCE = 64;
/** Coffres animés en même temps, au plus (un ouvert et ceux qui finissent de se refermer). */
export const MAX_CHESTS = 6;
const MESH_WAIT = 1;
const MAX_SHOWN_ITEMS = 7;
const OPEN_SPRING = { k: 70, c: 7.5 };
const CLOSE_SPRING = { k: 120, c: 3 };

/** Bloc ouvert avec une animation (coffres, malle, coffre piégé, cuivre, Élise, tonneau). */
export function animatedContainer(num) {
  const d = BLOCK_DEFS[num];
  if (!d) return null;
  if (d.model === 'chest') return 'chest';
  if (d.key === 'tonneau') return 'barrel';
  return null;
}

/** Couleurs de la lueur et des paillettes, selon le coffre. */
const GLOWS = [
  [1.0, 0.78, 0.36], // chêne : or chaud
  [1.0, 0.5, 0.32],  // piégé : or rougeoyant
  [1.0, 0.66, 0.72], // malle : rose doré
  [1.0, 0.62, 0.3],  // cuivre : orange cuivré
  [0.36, 1.0, 0.88], // Élise : turquoise
];
const BARREL_GLOW = [1.0, 0.8, 0.45];

const DIR = { n: [0, 0, -1], s: [0, 0, 1], e: [1, 0, 0], w: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };

// --- Géométrie ------------------------------------------------------------------------------------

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

const buffer = () => ({ pos: [], nor: [], col: [], info: [], lit: [], idx: [] });

/** Maillage d'un seul bloc (positions 0..1), comme le mailleur des chunks le produit. */
function meshOne(num, open) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  setChestOpenMeshing(open);
  try { return buildChunkMesh(padded, 0, 0, null).solid; } finally { setChestOpenMeshing(false); }
}

/** Rôle (CHEST_ROLE) d'un sommet d'après son info.x (motif + 64 × variante, variante = 8 × style + rôle). */
export function roleOf(infoX) {
  return Math.floor(infoX / 64 + 1e-4) % 8;
}

/** Découpe le maillage ouvert d'un coffre en caisse et couvercle (un quadrilatère = 4 sommets). */
export function splitChest(solid) {
  const parts = [buffer(), buffer()];
  const n = solid.pos.length / 3;
  const part = new Uint8Array(n), local = new Int32Array(n);
  for (let v = 0; v < n; v++) {
    const role = roleOf(solid.info[v * 3]);
    const under = role === CHEST_ROLE.inside && solid.nor[v * 3 + 1] < -0.5; // dessous du couvercle
    const lid = role === CHEST_ROLE.lid || role === CHEST_ROLE.lidFront || role === CHEST_ROLE.latch || under;
    const p = parts[lid ? 1 : 0];
    part[v] = lid ? 1 : 0;
    local[v] = p.pos.length / 3;
    p.pos.push(solid.pos[v * 3], solid.pos[v * 3 + 1], solid.pos[v * 3 + 2]);
    p.nor.push(solid.nor[v * 3], solid.nor[v * 3 + 1], solid.nor[v * 3 + 2]);
    p.col.push(solid.col[v * 3], solid.col[v * 3 + 1], solid.col[v * 3 + 2]);
    p.info.push(solid.info[v * 3], solid.info[v * 3 + 1], solid.info[v * 3 + 2]);
    p.lit.push(solid.lit[v * 2], solid.lit[v * 2 + 1]);
  }
  for (let i = 0; i < solid.idx.length; i++) parts[part[solid.idx[i]]].idx.push(local[solid.idx[i]]);
  return { body: parts[0], lid: parts[1] };
}

/** Quadrilatère dont l'ordre des sommets est corrigé pour faire face à `nrm`. */
function quad(b, pts, nrm, col, info, lit = [1, 0]) {
  const s = b.pos.length / 3;
  const [a, c, d] = [pts[0], pts[1], pts[2]];
  const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2];
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
  const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
  const flip = cx * nrm[0] + cy * nrm[1] + cz * nrm[2] < 0;
  for (const p of pts) {
    b.pos.push(p[0], p[1], p[2]);
    b.nor.push(nrm[0], nrm[1], nrm[2]);
    b.col.push(col[0], col[1], col[2]);
    b.info.push(info[0], info[1], info[2]);
    b.lit.push(lit[0], lit[1]);
  }
  if (flip) b.idx.push(s, s + 2, s + 1, s, s + 3, s + 2);
  else b.idx.push(s, s + 1, s + 2, s, s + 2, s + 3);
}

/** Repère de la face avant d'un tonneau : normale n, axes u et v dans le plan, v vers la charnière (u = n × v). */
export function barrelFrame(facing, away) {
  const n = DIR[facing] ?? DIR.up;
  let v;
  if (n[1] === 0) v = [n[2], 0, -n[0]]; // tonneau couché : charnière sur le côté, il s'ouvre comme une porte
  else v = away ?? [0, 0, -1];   // debout : charnière du côté opposé au joueur
  const u = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
  return { n, u, v };
}

/**
 * Tonneau ouvert : le fût (cube sans sa face avant, plus un rebord, des douelles intérieures et un fond)
 * et le couvercle (la face avant, épaisse d'un seizième).
 */
export function splitBarrel(solid, facing, away) {
  const { n, u, v } = barrelFrame(facing, away);
  const body = buffer(), lid = buffer();
  // Faces du cube : l'avant part au couvercle, le reste au fût. On garde une info de chaque sorte.
  let frontInfo = null, frontCol = null, sideInfo = null, sideCol = null;
  const nv = solid.pos.length / 3;
  for (let q = 0; q < nv; q += 4) {
    const nx = solid.nor[q * 3], ny = solid.nor[q * 3 + 1], nz = solid.nor[q * 3 + 2];
    const front = nx === n[0] && ny === n[1] && nz === n[2];
    const info = [solid.info[q * 3], solid.info[q * 3 + 1], solid.info[q * 3 + 2]];
    const col = [solid.col[q * 3], solid.col[q * 3 + 1], solid.col[q * 3 + 2]];
    if (front) { frontInfo = info; frontCol = col; continue; }
    if (!sideInfo && Math.abs(ny) < 0.5) { sideInfo = info; sideCol = col; }
    const pts = [0, 1, 2, 3].map((k) => [solid.pos[(q + k) * 3], solid.pos[(q + k) * 3 + 1], solid.pos[(q + k) * 3 + 2]]);
    quad(body, pts, [nx, ny, nz], col, info);
  }
  frontInfo ??= [0, 0, 1]; frontCol ??= [0.5, 0.4, 0.3];
  sideInfo ??= frontInfo; sideCol ??= frontCol;
  // Point du plan avant : (a, b) dans 0..1, d = profondeur vers l'intérieur.
  const P = (a, b, d) => [0.5 + n[0] * (0.5 - d) + u[0] * (a - 0.5) + v[0] * (b - 0.5),
    0.5 + n[1] * (0.5 - d) + u[1] * (a - 0.5) + v[1] * (b - 0.5),
    0.5 + n[2] * (0.5 - d) + u[2] * (a - 0.5) + v[2] * (b - 0.5)];
  const w = 2 / 16, D = 13 / 16;
  const neg = (x) => [-x[0], -x[1], -x[2]];
  const dark = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // Rebord (cerclage) sur le plan avant.
  quad(body, [P(0, 0, 0), P(1, 0, 0), P(1, w, 0), P(0, w, 0)], n, frontCol, frontInfo);
  quad(body, [P(0, 1 - w, 0), P(1, 1 - w, 0), P(1, 1, 0), P(0, 1, 0)], n, frontCol, frontInfo);
  quad(body, [P(0, w, 0), P(w, w, 0), P(w, 1 - w, 0), P(0, 1 - w, 0)], n, frontCol, frontInfo);
  quad(body, [P(1 - w, w, 0), P(1, w, 0), P(1, 1 - w, 0), P(1 - w, 1 - w, 0)], n, frontCol, frontInfo);
  // Douelles intérieures, de plus en plus sombres vers le fond, et le fond.
  const inner = dark(sideCol, 0.42);
  quad(body, [P(w, w, 0), P(1 - w, w, 0), P(1 - w, w, D), P(w, w, D)], v, inner, sideInfo);
  quad(body, [P(w, 1 - w, 0), P(1 - w, 1 - w, 0), P(1 - w, 1 - w, D), P(w, 1 - w, D)], neg(v), inner, sideInfo);
  quad(body, [P(w, w, 0), P(w, 1 - w, 0), P(w, 1 - w, D), P(w, w, D)], u, inner, sideInfo);
  quad(body, [P(1 - w, w, 0), P(1 - w, 1 - w, 0), P(1 - w, 1 - w, D), P(1 - w, w, D)], neg(u), inner, sideInfo);
  quad(body, [P(w, w, D), P(1 - w, w, D), P(1 - w, 1 - w, D), P(w, 1 - w, D)], n, dark(frontCol, 0.3), frontInfo);
  // Couvercle : la face avant, sa tranche et son dessous, un seizième d'épaisseur.
  const t = 1 / 16, e = 0.5 / 16;
  quad(lid, [P(w - e, w - e, -0.002), P(1 - w + e, w - e, -0.002), P(1 - w + e, 1 - w + e, -0.002), P(w - e, 1 - w + e, -0.002)], n, frontCol, frontInfo);
  quad(lid, [P(w - e, w - e, t), P(1 - w + e, w - e, t), P(1 - w + e, 1 - w + e, t), P(w - e, 1 - w + e, t)], neg(n), dark(frontCol, 0.55), frontInfo);
  const edges = [[[w - e, w - e], [1 - w + e, w - e], neg(v)], [[w - e, 1 - w + e], [1 - w + e, 1 - w + e], v],
    [[w - e, w - e], [w - e, 1 - w + e], neg(u)], [[1 - w + e, w - e], [1 - w + e, 1 - w + e], u]];
  for (const [[a0, b0], [a1, b1], nn] of edges) quad(lid, [P(a0, b0, -0.002), P(a1, b1, -0.002), P(a1, b1, t), P(a0, b0, t)], nn, dark(sideCol, 0.8), sideInfo);
  // Charnière : le bord v = 1 du couvercle, sur le plan avant.
  const hinge = P(0.5, 1 - w + e, 0);
  return { body, lid, hinge, axis: u, normal: n };
}

// --- Textures de lumière (pixels carrés) -----------------------------------------------------------

function pixelTexture(w, h, fn) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = Math.max(0, Math.min(1, fn(x, y)));
    data.set([255, 255, 255, Math.round(a * 255)], (y * w + x) * 4);
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

let sharedTextures = null;
function textures() {
  // Halo : disque en paliers de 2 pixels ; rayons : colonnes de pixels d'intensités inégales qui s'effacent en montant.
  sharedTextures ??= {
    halo: pixelTexture(16, 16, (x, y) => {
      const d = Math.hypot(Math.floor(x / 2) * 2 + 1 - 8, Math.floor(y / 2) * 2 + 1 - 8) / 8;
      return Math.round((1 - d) * 4) / 4;
    }),
    rays: pixelTexture(16, 32, (x, y) => {
      const col = 0.35 + 0.65 * hash(x, 3);
      const fade = Math.pow(1 - y / 32, 1.6);
      return (hash(x, Math.floor(y / 4)) > 0.25 ? col : col * 0.3) * fade * Math.min(1, (x > 0 && x < 15) ? 1 : 0.4);
    }),
  };
  return sharedTextures;
}

function glowMaterial(map, color) {
  return new THREE.MeshBasicMaterial({
    map, color: new THREE.Color(color[0], color[1], color[2]), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
}

// --- Animation ---------------------------------------------------------------------------------------

export class ChestAnimations {
  /**
   * @param scene      scène Three.js (null en test : la logique tourne sans maillage)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (facultatif)
   * @param events     bus d'événements (sons : chest:open, chest:slam), facultatif
   * @param eye        () => position de l'œil du joueur, facultatif
   */
  constructor({ scene = null, world, particles = null, events = null, eye = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.eye = eye;
    this.enabled = true;
    /** Coffres animés : { kind, num, x, y, z, angle, vel, state, ... } */
    this.chests = [];
    this.clock = 0;
  }

  get count() { return this.chests.length; }

  find(x, y, z) { return this.chests.find((c) => c.x === x && c.y === y && c.z === z && c.state !== 'done'); }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= CHEST_DISTANCE * CHEST_DISTANCE;
  }

  /** Le joueur ouvre le conteneur (x, y, z) : `be` donne le contenu affiché au fond. */
  open({ x, y, z, num, be = null, halves = null }) {
    // Grand coffre : les deux moitiés s'ouvrent ensemble, chacune avec son contenu.
    if (halves) return halves.map((h) => this.open({ x: h.x, y: h.y, z: h.z, num: h.num, be: h.be }))[0];
    const kind = animatedContainer(num);
    if (!this.enabled || !kind || !this.near(x, y, z)) return null;
    let c = this.find(x, y, z);
    if (c && BLOCK_DEFS[c.num].key !== BLOCK_DEFS[num].key) { this.finish(c, true); c = null; }
    if (c) {
      // Rouvert pendant qu'il se refermait : le couvercle repart d'où il est.
      c.state = 'opening'; c.t = LATCH_TIME; c.be = be ?? c.be; c.burst = false;
      this.refreshItems(c);
      return c;
    }
    if (this.chests.length >= MAX_CHESTS) this.finish(this.chests[0], true);
    const def = BLOCK_DEFS[num];
    const style = kind === 'chest' ? chestStyle(def.key) : -1;
    c = {
      kind, num, x, y, z, be, style, state: 'opening', t: 0, angle: 0, vel: 0, squash: 0, squashVel: 0,
      glow: 0, burst: false, slammed: false, moteAcc: 0, itemsKey: '',
      color: kind === 'chest' ? GLOWS[style] : BARREL_GLOW,
    };
    this.layout(c);
    this.build(c);
    this.world.setHidden?.(x, y, z, true);
    c.hidden = true;
    this.chests.push(c);
    this.refreshItems(c);
    return c;
  }

  /** L'écran du conteneur se ferme : le couvercle retombe. */
  close({ x, y, z } = {}) {
    for (const c of this.chests) {
      if (c.state === 'done' || c.state === 'closing' || c.state === 'settle') continue;
      if (x !== undefined && (c.x !== x || c.y !== y || c.z !== z)) continue;
      c.state = 'closing';
      c.t = 0;
      c.slammed = false;
      // Petite impulsion vers le bas : le couvercle « lâché » prend tout de suite de la vitesse.
      c.vel = Math.min(c.vel, -1.2);
    }
  }

  /** Un objet pris ou rangé : le couvercle tressaute, quelques paillettes, le fond se met à jour. */
  rummage({ taking = true } = {}) {
    for (const c of this.chests) {
      if (c.state !== 'open' && c.state !== 'opening') continue;
      c.vel += taking ? 1.6 : -1.1;
      c.squashVel += taking ? -0.6 : 0.8;
      this.sparkle(c, taking ? 7 : 4, taking ? 1.6 : 0.8);
      c.itemsDirty = 0.06; // juste après la mise à jour du contenu
    }
  }

  /** Hinge, axe et centre du coffre, d'après son orientation. */
  layout(c) {
    const def = BLOCK_DEFS[c.num];
    if (c.kind === 'chest') {
      const f = DIR[def.state.facing] ?? DIR.n;
      c.front = f;
      c.hinge = [0.5 - f[0] * 7 / 16, 10 / 16, 0.5 - f[2] * 7 / 16];
      c.axis = [-f[2], 0, f[0]]; // f × haut : le devant monte quand l'angle croît
      c.mouth = [0.5, 10 / 16, 0.5];
      c.mouthNormal = [0, 1, 0];
      c.size = 12 / 16;
    } else {
      // Tonneau debout : charnière du côté opposé au joueur.
      const facing = def.state.facing ?? 'up';
      let away = null;
      const e = this.eye?.();
      if (e && (facing === 'up' || facing === 'down')) {
        const dx = c.x + 0.5 - e.x, dz = c.z + 0.5 - e.z;
        away = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0, 0] : [0, 0, Math.sign(dz) || 1];
      }
      c.facing = facing; c.away = away;
      const { n, u } = barrelFrame(facing, away);
      c.front = n;
      c.axis = u;
      c.mouth = [0.5 + n[0] * 0.5, 0.5 + n[1] * 0.5, 0.5 + n[2] * 0.5];
      c.mouthNormal = n;
      c.size = 12 / 16;
    }
  }

  build(c) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    let parts;
    if (c.kind === 'chest') parts = splitChest(meshOne(c.num, true));
    else {
      parts = splitBarrel(meshOne(c.num, false), c.facing, c.away);
      c.hinge = parts.hinge;
      c.axis = parts.axis;
    }
    const root = new THREE.Group();
    root.name = 'coffre-animé';
    const inner = new THREE.Group(); // centré en bas : la caisse s'écrase et rebondit autour de son pied
    inner.position.set(0.5, 0, 0.5);
    root.add(inner);
    const holder = new THREE.Group();
    holder.position.set(-0.5, 0, -0.5);
    inner.add(holder);
    const bodyGeo = geometryFrom(parts.body), lidGeo = geometryFrom(parts.lid);
    const body = new THREE.Mesh(bodyGeo, material);
    body.castShadow = true; body.receiveShadow = true;
    holder.add(body);
    const pivot = new THREE.Group();
    pivot.position.set(c.hinge[0], c.hinge[1], c.hinge[2]);
    holder.add(pivot);
    const lid = new THREE.Mesh(lidGeo, material);
    lid.castShadow = true; lid.receiveShadow = true;
    lid.position.set(-c.hinge[0], -c.hinge[1], -c.hinge[2]);
    pivot.add(lid);
    // Lueur du contenu : halo à plat dans l'ouverture et deux nappes de rayons croisées qui montent.
    const tex = textures();
    const m = c.mouth, nrm = c.mouthNormal, s = c.size;
    const haloMat = glowMaterial(tex.halo, c.color);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(s, s), haloMat);
    halo.position.set(m[0] - nrm[0] * 0.02, m[1] - nrm[1] * 0.02, m[2] - nrm[2] * 0.02);
    halo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nrm));
    halo.renderOrder = 11;
    holder.add(halo);
    const raysMat = glowMaterial(tex.rays, c.color);
    const rays = new THREE.Group();
    rays.position.set(m[0], m[1], m[2]);
    rays.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...nrm));
    const rayGeo = new THREE.PlaneGeometry(s * 0.95, 0.9);
    rayGeo.translate(0, 0.45, 0);
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(rayGeo, raysMat);
      r.rotation.y = Math.PI / 4 + i * Math.PI / 2;
      r.renderOrder = 11;
      rays.add(r);
    }
    holder.add(rays);
    // Objets rangés, posés au fond.
    const items = new THREE.Group();
    holder.add(items);
    root.position.set(c.x, c.y, c.z);
    this.scene.add(root);
    c.mesh = { root, inner, pivot, body, lid, bodyGeo, lidGeo, halo, haloMat, rays, raysMat, rayGeo, items, shown: [] };
  }

  /** Objets les plus nombreux du conteneur, posés au fond (coffres) : piles de 1 à 3 exemplaires. */
  refreshItems(c) {
    const slots = c.be?.slots ?? [];
    const totals = new Map();
    for (const s of slots) if (s?.id) totals.set(s.id, (totals.get(s.id) ?? 0) + s.count);
    c.fill = Math.min(1, slots.filter(Boolean).length / Math.max(1, slots.length) * 2.5);
    const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, MAX_SHOWN_ITEMS);
    const key = top.map(([id, n]) => `${id}:${Math.min(3, Math.ceil(n / 16))}`).join('|');
    if (key === c.itemsKey) return;
    c.itemsKey = key;
    const M = c.mesh;
    if (!M || c.kind !== 'chest') return;
    for (const h of M.shown) disposeHeldItem(h);
    M.shown = [];
    // Emplacements au fond (12 × 12 pixels) : une grille lâche, décalée au hasard mais toujours pareil.
    const spots = [[0.32, 0.36], [0.66, 0.34], [0.5, 0.6], [0.3, 0.7], [0.7, 0.68], [0.48, 0.28], [0.5, 0.45]];
    top.forEach(([id, n], i) => {
      const copies = Math.min(3, Math.ceil(n / 16));
      for (let k = 0; k < copies; k++) {
        const held = buildHeldItem(id);
        if (held.kind === 'none') { disposeHeldItem(held); continue; }
        const g = held.group;
        const r = hash(i * 7.1 + k, id.length);
        const [sx, sz] = spots[i];
        const jitter = (k - 1) * 0.06;
        if (held.kind === 'block') {
          g.scale.setScalar(0.2);
          g.position.set(sx + jitter, 1 / 16 + 0.1 + k * 0.03, sz - jitter * 0.5);
          g.rotation.set(0, r * Math.PI, 0);
        } else {
          g.scale.setScalar(0.34);
          g.position.set(sx + jitter, 1 / 16 + 0.012 + k * 0.022, sz + jitter * 0.7);
          g.rotation.set(-Math.PI / 2 + (r - 0.5) * 0.25, 0, r * Math.PI * 2);
        }
        g.traverse((o) => { o.castShadow = false; });
        M.items.add(g);
        M.shown.push(held);
      }
    });
    c.lightKey = -1; // retendre la lumière des nouveaux objets
  }

  /** Paillettes carrées qui montent du contenu (dans l'axe de l'ouverture : vers le haut, ou de côté). */
  sparkle(c, count, speed = 1) {
    const P = this.particles;
    if (!P) return;
    const [r, g, b] = c.color;
    const m = c.mouth, n = c.mouthNormal, t1 = c.axis;
    const t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 2 - 1, bb = Math.random() * 2 - 1;
      const o = [t1[0] * a * 0.3 + t2[0] * bb * 0.3, t1[1] * a * 0.3 + t2[1] * bb * 0.3, t1[2] * a * 0.3 + t2[2] * bb * 0.3];
      const up = (1.2 + Math.random() * 1.6) * speed;
      P.pool.spawn(c.x + m[0] + o[0], c.y + m[1] + o[1], c.z + m[2] + o[2],
        n[0] * up + o[0] * 2, n[1] * up + o[1] * 2, n[2] * up + o[2] * 2,
        0.7 + Math.random() * 0.7, 0.04 + Math.random() * 0.05, r, g, b, 1, SHAPE.GLOW, -0.6, 1.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Bouffée au départ du couvercle : poussière qui s'échappe de la fente, gerbe de lumière. */
  burstOpen(c) {
    const P = this.particles;
    this.events?.emit('chest:open', { x: c.x + 0.5, y: c.y + 0.6, z: c.z + 0.5, style: c.style, kind: c.kind });
    if (!P) return;
    const light = P.lightAt(c.x + 0.5, c.y + 1, c.z + 0.5);
    const m = c.mouth;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      P.chip(c.num, c.x + m[0] + Math.cos(a) * 0.42, c.y + m[1] + 0.02, c.z + m[2] + Math.sin(a) * 0.42,
        Math.cos(a) * (0.6 + Math.random()), 0.6 + Math.random() * 0.8, Math.sin(a) * (0.6 + Math.random()),
        light, 0.04 + Math.random() * 0.04, 0.35 + Math.random() * 0.3, FLAG.SHRINK | FLAG.FADE);
    }
    this.sparkle(c, 8 + Math.round(18 * (c.fill ?? 0)), 1.3);
  }

  /** Claquement du couvercle : anneau de poussière au ras du sol et souffle par la fente. */
  slam(c, force) {
    const P = this.particles;
    this.events?.emit('chest:slam', { x: c.x + 0.5, y: c.y + 0.5, z: c.z + 0.5, style: c.style, kind: c.kind, force });
    c.squashVel -= 2.2 * Math.min(1.5, force / 5);
    if (!P) return;
    const light = P.lightAt(c.x + 0.5, c.y + 1, c.z + 0.5);
    const below = this.world.getBlock?.(c.x, c.y - 1, c.z) ?? 0;
    const n = Math.round(10 + 8 * Math.min(1, force / 6));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const sp = 1 + Math.random() * 1.2;
      // Ras du sol, aux couleurs du bloc dessous (ou du coffre) ; et à la fente du couvercle.
      const ground = below > 0 && i % 2 === 0;
      P.chip(ground ? below : c.num, c.x + 0.5 + Math.cos(a) * 0.5, c.y + (ground ? 0.04 : c.mouth[1]), c.z + 0.5 + Math.sin(a) * 0.5,
        Math.cos(a) * sp, ground ? 0.3 + Math.random() * 0.4 : 0.5 + Math.random() * 0.5, Math.sin(a) * sp,
        light, 0.04 + Math.random() * 0.05, 0.3 + Math.random() * 0.3, FLAG.SHRINK | FLAG.FADE);
    }
  }

  /** Fin de l'animation : la case est réaffichée, le maillage reste jusqu'à ce que le chunk la montre. */
  finish(c, now = false) {
    if (c.hidden) {
      c.hidden = false;
      const chunk = this.world.setHidden?.(c.x, c.y, c.z, false);
      c.chunk = chunk; c.version = chunk?.version;
      if (!now && chunk) { c.state = 'settle'; c.wait = 0; return; }
    }
    c.state = 'done';
    const i = this.chests.indexOf(c);
    if (i >= 0) this.chests.splice(i, 1);
    this.dispose(c);
  }

  dispose(c) {
    const M = c.mesh;
    if (!M) return;
    M.root.removeFromParent();
    M.bodyGeo.dispose(); M.lidGeo.dispose(); M.rayGeo.dispose();
    M.halo.geometry.dispose(); M.haloMat.dispose(); M.raysMat.dispose();
    for (const h of M.shown) disposeHeldItem(h);
    c.mesh = null;
  }

  /** Ressort amorti de l'angle du couvercle, avec butée des charnières et rebond sur la caisse. */
  stepLid(c, dt) {
    const spring = c.state === 'closing' ? CLOSE_SPRING : OPEN_SPRING;
    const target = c.state === 'closing' ? -0.2 : OPEN_ANGLE; // fermeture : il tombe « à travers » 0 et claque
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      c.vel += (spring.k * (target - c.angle) - spring.c * c.vel) * h;
      c.angle += c.vel * h;
      if (c.angle > HINGE_STOP) { c.angle = HINGE_STOP; c.vel = -Math.abs(c.vel) * 0.32; }
      if (c.angle < 0) {
        const impact = -c.vel;
        c.angle = 0;
        c.vel = impact > 0.6 ? impact * 0.22 : 0;
        if (c.state === 'closing' && !c.slammed && impact > 0.5) { c.slammed = true; this.slam(c, impact); }
      }
    }
  }

  updateChest(c, dt) {
    if (c.state === 'settle') {
      c.wait += dt;
      if (!c.chunk || (c.chunk.meshedVersion ?? 0) >= c.version || c.chunk.disposed || c.wait > MESH_WAIT) this.finish(c, true);
      return;
    }
    // Bloc cassé ou remplacé entre-temps : on arrête tout de suite.
    // (Le coffre piégé change d'état en s'ouvrant : on compare la sorte de bloc, pas l'état.)
    if (this.world.getBlock && BLOCK_DEFS[this.world.getBlock(c.x, c.y, c.z)]?.key !== BLOCK_DEFS[c.num].key) { this.finish(c, true); return; }
    c.t += dt;
    if (c.state === 'opening' && c.t < LATCH_TIME) {
      // Le moraillon saute : le couvercle tremble sur place.
      c.angle = Math.abs(Math.sin(c.t * 120)) * 0.035;
    } else {
      if (c.state === 'opening' && !c.burst && c.t >= LATCH_TIME) { c.burst = true; c.vel = Math.max(c.vel, 9); this.burstOpen(c); }
      this.stepLid(c, dt);
      if (c.state === 'opening' && c.t > 0.9) c.state = 'open';
      if (c.state === 'closing' && c.t > 0.3 && c.angle === 0 && Math.abs(c.vel) < 0.05 && Math.abs(c.squash) < 0.004) this.finish(c);
      else if (c.state === 'closing' && c.t > 2.5) this.finish(c);
    }
    // Caisse : petit écrasement au départ et au claquement, qui rebondit.
    c.squashVel += (-260 * c.squash - 14 * c.squashVel) * dt;
    c.squash += c.squashVel * dt;
    // Lueur : suit l'ouverture, plus vive quand le coffre est plein, respire doucement.
    const openness = Math.min(1, c.angle / OPEN_ANGLE);
    const fill = 0.35 + 0.65 * (c.fill ?? 0);
    c.glow = openness * fill * (0.85 + 0.15 * Math.sin(this.clock * 2.6 + c.x));
    // Paillettes tant que c'est ouvert.
    if ((c.state === 'open' || c.state === 'opening') && openness > 0.6) {
      c.moteAcc += dt * (2 + 8 * (c.fill ?? 0));
      while (c.moteAcc >= 1) { c.moteAcc -= 1; this.sparkle(c, 1, 0.35); }
    }
    if (c.itemsDirty !== undefined) {
      c.itemsDirty -= dt;
      if (c.itemsDirty <= 0) { c.itemsDirty = undefined; this.refreshItems(c); }
    }
    this.pose(c);
  }

  pose(c) {
    const M = c.mesh;
    if (!M) return;
    M.pivot.quaternion.setFromAxisAngle(_axis.set(c.axis[0], c.axis[1], c.axis[2]), c.angle);
    const sq = Math.max(-0.12, Math.min(0.12, c.squash));
    M.inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    M.haloMat.opacity = Math.min(1, c.glow * 0.9);
    M.raysMat.opacity = Math.min(1, c.glow * 0.55);
    M.rays.scale.set(1, 0.6 + 0.4 * c.glow + 0.05 * Math.sin(this.clock * 3.1), 1);
    M.rays.visible = M.halo.visible = c.glow > 0.01;
    M.items.visible = c.angle > 0.05;
    // Lumière : celle de la case (coffre) ou de la case devant le couvercle (tonneau, bloc plein).
    const w = this.world;
    if (!w.getSkyLight) return;
    const n = c.kind === 'barrel' ? c.front : [0, 0, 0];
    const lx = c.x + n[0], ly = c.y + n[1], lz = c.z + n[2];
    const sky = w.getSkyLight(lx, ly, lz) / 15, blk = w.getBlockLight(lx, ly, lz) / 15;
    const key = Math.round(sky * 60) * 64 + Math.round(blk * 60);
    if (key === c.lightKey) return;
    c.lightKey = key;
    for (const geo of [M.bodyGeo, M.lidGeo]) {
      const a = geo.getAttribute('lightLevels');
      for (let i = 0; i < a.count; i++) a.setXY(i, sky, blk);
      a.needsUpdate = true;
    }
    const k = 0.25 + 0.8 * Math.max(sky, blk) * 0.85;
    for (const h of M.shown) {
      if (h.setLight) h.setLight(sky * 0.85, blk * 0.85);
      else tintHeldItem(h, k);
    }
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    for (let i = this.chests.length - 1; i >= 0; i--) {
      const c = this.chests[i];
      if (c) this.updateChest(c, dt);
    }
  }

  /** Arrête tout (changement de dimension) et réaffiche les cases masquées. */
  clear() {
    for (const c of [...this.chests]) this.finish(c, true);
    this.chests.length = 0;
  }

  /** Objets dont les shaders sont préparés pendant le chargement (pas de gel à la première ouverture). */
  warmObjects() {
    const tex = textures();
    const plane = new THREE.PlaneGeometry(0.2, 0.2);
    return [new THREE.Mesh(plane, glowMaterial(tex.halo, [1, 1, 1])), new THREE.Mesh(plane, glowMaterial(tex.rays, [1, 1, 1]))];
  }
}
const _axis = new THREE.Vector3();

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindChestAnimations(events, anims) {
  const off = [
    events.on('container:open', (e) => anims.open(e)),
    events.on('container:close', () => anims.close()),
    events.on('chest:rummage', (e) => anims.rummage(e)),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
