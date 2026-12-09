// Mannequins d'armurier vus dans le monde (src/gameplay/mannequin.js).
//
// Le maillage du terrain ne dessine que le socle de pierre ; le support de bois (jambes, bassin, buste,
// épaules, bras, cou et tête ronde) est un petit squelette articulé aux mêmes pivots que le joueur, pour
// que les pièces d'armure s'y posent exactement comme sur lui (player/armorModel.js). Le bois est un
// chêne tourné et ciré, peint pixel par pixel (veines dans le sens du fil, nœuds, arêtes patinées).
//
// Animations, toutes en carrés :
//  - pose du bloc : les jambes sortent du socle, le buste s'emboîte, les bras pivotent, la tête tombe
//    en place avec un petit rebond, et une bouffée de sciure carrée s'échappe ;
//  - coup : il vacille sur son socle, à l'opposé du joueur, et perd quelques échardes ;
//  - pièce posée : elle descend en tournoyant, s'emboîte avec un léger écrasement, un éclat de métal
//    (ou de cuir) jaillit et un anneau de carrés court autour ;
//  - pièce reprise : elle s'envole vers le joueur en rétrécissant ;
//  - nouvelle pose : les membres y glissent avec un ressort ;
//  - casse : le squelette se démembre, chaque morceau part en tournoyant, rebondit sur le sol, puis se
//    défait en sciure carrée.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem } from '../items/items.js';
import { applyArmor, tintArmor } from '../player/armorModel.js';
import { POSES } from '../gameplay/mannequin.js';
import { SHAPE, FLAG } from './particles.js';

const RANGE = 72;
const SCAN_EVERY = 0.25;
const PX = 32;                          // texels par bloc (comme les modèles détaillés)
const APPEAR = 0.9;                      // durée de l'assemblage
const DRESS = 0.42;                      // descente d'une pièce d'armure
const POSE_TIME = 0.45;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutBack = (t) => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const isMannequin = (num) => BLOCK_DEFS[num]?.model === 'mannequin';

// --- Bois ---------------------------------------------------------------------------------------------

function hash(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1274126177);
  h ^= h >>> 13; h = Math.imul(h, 1103515245); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Chêne ciré : couleur de base, cernes clairs et sombres, pores, nœuds. */
const OAK = [0.69, 0.52, 0.32];
const OAK_DARK = [0.47, 0.33, 0.19];
const OAK_LIGHT = [0.8, 0.63, 0.41];

/**
 * Texture d'une face : `w` × `h` texels, fil du bois selon `along` ('u' ou 'v'), arêtes patinées.
 * `head` : bois de bout (cernes concentriques) pour le dessus et le dessous des montants.
 */
function woodCanvas(w, h, seed, { along = 'v', endGrain = false, tone = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const knotU = Math.floor(hash(seed, 1, 7) * w), knotV = Math.floor(hash(seed, 2, 7) * h);
  const hasKnot = !endGrain && w * h > 60 && hash(seed, 3, 7) < 0.55;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let col;
      if (endGrain) {
        // Cernes autour du cœur.
        const r = Math.hypot(x - (w - 1) / 2 + 0.3, y - (h - 1) / 2 - 0.2);
        const ring = (Math.sin(r * 2.4 + hash(seed, 0, 1) * 6) + 1) / 2;
        col = mix(OAK_DARK, OAK_LIGHT, 0.35 + ring * 0.45);
      } else {
        const u = along === 'v' ? x : y, v = along === 'v' ? y : x;
        // Fil : bandes le long du montant, qui ondulent un peu, plus un nœud qui les fait dévier.
        let bend = Math.sin(v * 0.35 + seed) * 0.6;
        if (hasKnot) {
          const du = (along === 'v' ? x - knotU : y - knotV), dv = (along === 'v' ? y - knotV : x - knotU);
          const d = Math.hypot(du, dv * 0.7);
          bend += 3.2 * Math.exp(-d * d / 6) * Math.sign(du || 1);
        }
        const band = Math.sin((u + bend) * 1.9 + hash(seed, Math.floor(u), 4) * 3);
        const k = 0.5 + 0.28 * band + 0.18 * (hash(x, y, seed) - 0.5);
        col = mix(OAK_DARK, OAK_LIGHT, k);
        // Pores sombres en petits traits.
        if (hash(Math.floor(u), Math.floor(v / 3), seed + 9) < 0.07) col = mix(col, OAK_DARK, 0.6);
        if (hasKnot) {
          const d = Math.hypot(x - knotU, y - knotV);
          if (d < 1.6) col = mix(OAK_DARK, [0.3, 0.2, 0.11], 1 - d / 1.6);
        }
      }
      // Arêtes : plus claires en haut à gauche (vernis usé), plus sombres en bas à droite.
      if (x === 0 || y === 0) col = mix(col, OAK_LIGHT, 0.35);
      if (x === w - 1 || y === h - 1) col = mix(col, OAK_DARK, 0.45);
      const i = (y * w + x) * 4;
      img.data[i] = Math.round(clamp01(col[0] * tone) * 255);
      img.data[i + 1] = Math.round(clamp01(col[1] * tone) * 255);
      img.data[i + 2] = Math.round(clamp01(col[2] * tone) * 255);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }

function canvasTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Les six matériaux d'une pièce de bois de taille `size` (blocs), fil le long de son grand axe. */
function woodMaterials(size, seed, tone = 1) {
  const [sx, sy, sz] = size.map((s) => Math.max(1, Math.round(s * PX)));
  const long = sy >= sx && sy >= sz ? 'y' : sx >= sz ? 'x' : 'z';
  // Faces de BoxGeometry : +x, -x (largeur z, hauteur y), +y, -y (x, z), +z, -z (x, y).
  const face = (w, h, along, end, s) => canvasTexture(woodCanvas(w, h, seed * 7 + s, { along, endGrain: end, tone }));
  const maps = [
    face(sz, sy, long === 'y' ? 'v' : 'u', long === 'x', 1), face(sz, sy, long === 'y' ? 'v' : 'u', long === 'x', 2),
    face(sx, sz, long === 'x' ? 'u' : 'v', long === 'y', 3), face(sx, sz, long === 'x' ? 'u' : 'v', long === 'y', 4),
    face(sx, sy, long === 'y' ? 'v' : 'u', long === 'z', 5), face(sx, sy, long === 'y' ? 'v' : 'u', long === 'z', 6),
  ];
  return maps.map((map) => {
    const m = new THREE.MeshLambertMaterial({ map });
    m.userData.wood = true;
    return m;
  });
}

// Squelette : [partie, taille, centre (depuis le pivot), teinte]. Pivots : ceux du joueur.
const PIVOTS = {
  torso: [0, 0.76, 0], head: [0, 1.42, 0],
  armL: [0.34, 1.36, 0], armR: [-0.34, 1.36, 0],
  legL: [0.118, 0.78, 0], legR: [-0.118, 0.78, 0],
};
const BONES = [
  ['legL', [0.11, 0.7, 0.11], [0, -0.36, 0]],
  ['legR', [0.11, 0.7, 0.11], [0, -0.36, 0]],
  ['torso', [0.46, 0.1, 0.13], [0, 0.03, 0]],          // bassin
  ['torso', [0.11, 0.5, 0.11], [0, 0.32, 0]],          // colonne
  ['torso', [0.72, 0.11, 0.15], [0, 0.6, 0]],          // épaules
  ['torso', [0.2, 0.12, 0.12], [0, 0.2, 0.04], 0.92],  // nœud de la colonne (renfort)
  ['armL', [0.1, 0.6, 0.1], [0.02, -0.28, 0]],
  ['armR', [0.1, 0.6, 0.1], [-0.02, -0.28, 0]],
  ['head', [0.1, 0.08, 0.1], [0, 0.03, 0]],            // cou
  ['head', [0.34, 0.34, 0.34], [0, 0.23, 0], 1.08],    // tête ronde, plus claire
  ['head', [0.26, 0.04, 0.26], [0, 0.42, 0], 1.04],    // arrondi du dessus
];

// --- Mannequin -----------------------------------------------------------------------------------------

export class Mannequins {
  /** @param opts { scene, world: () => World, blockEntities: () => BlockEntities, cycle, particles, player: () => Player } */
  constructor({ scene, world, blockEntities, cycle = null, particles = null, player = null }) {
    this.scene = scene;
    this.world = world;
    this.blockEntities = blockEntities;
    this.cycle = cycle;
    this.particles = particles;
    this.player = player;
    this.rigs = new Map();     // "x,y,z" → rig
    this.debris = [];
    this.ghosts = [];
    this.timer = 0;
    this.time = 0;
    this.geos = new Map();
    this.mats = BONES.map((b, i) => woodMaterials(b[1], i + 3, b[3] ?? 1));
  }

  geo(size) {
    const k = size.join(',');
    let g = this.geos.get(k);
    if (!g) { g = new THREE.BoxGeometry(...size); this.geos.set(k, g); }
    return g;
  }

  build(x, y, z, be) {
    const group = new THREE.Group();
    group.position.set(x + 0.5, y + 1 / 16, z + 0.5);
    const body = new THREE.Group();           // vacille autour du socle
    group.add(body);
    const parts = {};
    for (const [name, pivot] of Object.entries(PIVOTS)) {
      const j = new THREE.Group();
      j.position.fromArray(pivot);
      j.rotation.order = 'YXZ';
      j.userData.pivot = pivot;
      body.add(j);
      parts[name] = j;
    }
    const bones = [];
    // Matériaux propres à ce mannequin (textures partagées) : chacun a sa lumière.
    const woods = this.mats.map((mats) => mats.map((m) => m.clone()));
    BONES.forEach(([part, size, center], i) => {
      const mesh = new THREE.Mesh(this.geo(size), woods[i]);
      mesh.position.fromArray(center);
      mesh.castShadow = true;
      parts[part].add(mesh);
      bones.push(mesh);
    });
    const model = { group, parts };
    const rig = {
      x, y, z, group, body, parts, model, bones, be, woods,
      yaw: be.yaw ?? 0, pose: be.pose ?? 0, from: null, poseT: 1,
      wobble: 0, wobbleDir: [0, 1], wobbleT: 0,
      appear: 1, light: 1, dress: [0, 0, 0, 0].map(() => 1), sig: '',
    };
    this.applyPose(rig, POSES[rig.pose], 1);
    this.scene.add(group);
    return rig;
  }

  lightAt(w, x, y, z) {
    if (!w?.getSkyLight) return 1;
    const day = this.cycle ? 0.25 + 0.75 * this.cycle.daylight : 1;
    return Math.max(0.1, Math.max((w.getSkyLight(x, y, z) / 15) * day, w.getBlockLight(x, y, z) / 15));
  }

  /** Recherche les mannequins proches (entités de bloc) ; crée ou retire les squelettes. */
  scan(eye) {
    const w = this.world?.(), bes = this.blockEntities?.();
    const seen = new Set();
    if (w && bes && eye) {
      for (const [k, be] of bes.map) {
        if (be.type !== 'mannequin') continue;
        const [x, y, z] = k.split(',').map(Number);
        if (Math.abs(x - eye.x) > RANGE || Math.abs(z - eye.z) > RANGE || Math.abs(y - eye.y) > RANGE) continue;
        if (!isMannequin(w.getBlock(x, y, z))) continue;
        seen.add(k);
        let rig = this.rigs.get(k);
        if (!rig) { rig = this.build(x, y, z, be); this.rigs.set(k, rig); }
        rig.be = be;
        rig.lightTarget = this.lightAt(w, x, y + 1, z);
      }
    }
    for (const [k, rig] of this.rigs) if (!seen.has(k)) this.dispose(k, rig);
  }

  dispose(k, rig) {
    rig.group.removeFromParent();
    for (const m of rig.model.armorMaterials ?? []) m.dispose();
    for (const m of rig.model.armorMeshes ?? []) m.geometry.dispose();
    for (const mats of rig.woods) for (const m of mats) m.dispose();
    this.rigs.delete(k);
  }

  rigAt(x, y, z) {
    let rig = this.rigs.get(`${x},${y},${z}`);
    if (!rig) {
      const be = this.blockEntities?.()?.get?.(x, y, z);
      const w = this.world?.();
      if (be?.type === 'mannequin' && w && isMannequin(w.getBlock(x, y, z))) {
        rig = this.build(x, y, z, be);
        rig.lightTarget = this.lightAt(w, x, y + 1, z);
        rig.light = rig.lightTarget;
        this.rigs.set(`${x},${y},${z}`, rig);
      }
    }
    return rig ?? null;
  }

  // --- Événements ----------------------------------------------------------------------------------------

  onPlace(e) {
    const rig = this.rigAt(e.x, e.y, e.z);
    if (!rig) return;
    rig.yaw = e.yaw ?? rig.be.yaw ?? 0;
    rig.appear = 0;
    this.sawdust(rig, 18, 1.6, 0.1);
  }

  onHit(e) {
    const rig = this.rigAt(e.x, e.y, e.z);
    if (!rig) return;
    const len = Math.hypot(e.dx, e.dz) || 1;
    rig.wobbleDir = [e.dx / len, e.dz / len];
    rig.wobble = Math.min(1.4, rig.wobble + 0.8);
    rig.wobbleT = 0;
    this.splinters(rig, 5);
  }

  onDress(e) {
    const rig = this.rigAt(e.x, e.y, e.z);
    if (!rig) return;
    rig.dress[e.slot] = 0;
    rig.dressColor = new THREE.Color(getItem(e.id)?.icon?.color ?? '#c8c8c8');
    rig.dressSlot = e.slot;
    rig.dressMetal = e.metal !== false;
    rig.sig = '';                              // reconstruit l'armure tout de suite
  }

  onUndress(e) {
    const rig = this.rigAt(e.x, e.y, e.z);
    if (!rig) return;
    // Fantômes des pièces reprises : ils filent vers le joueur en rétrécissant.
    const slot = ['head', 'chest', 'legs', 'feet'][e.slot];
    const target = this.player?.()?.eye ?? this.player?.()?.position ?? null;
    for (const m of rig.model.armorMeshes ?? []) {
      if (m.userData.slot !== slot) continue;
      const ghost = new THREE.Mesh(m.geometry.clone(), m.material.clone());
      m.updateWorldMatrix(true, false);
      m.matrixWorld.decompose(ghost.position, ghost.quaternion, ghost.scale);
      this.scene.add(ghost);
      this.ghosts.push({ mesh: ghost, from: ghost.position.clone(), to: target ? new THREE.Vector3(target.x, target.y - 0.3, target.z) : ghost.position.clone().setY(ghost.position.y + 1), t: 0, spin: rnd(-6, 6) });
    }
    rig.sig = '';
  }

  onPose(e) {
    const rig = this.rigAt(e.x, e.y, e.z);
    if (!rig) return;
    rig.from = this.capture(rig);
    rig.pose = e.pose;
    rig.poseT = 0;
    this.sawdust(rig, 6, 0.8, 1.2);
  }

  onBreak(e) {
    const k = `${e.x},${e.y},${e.z}`;
    const rig = this.rigs.get(k);
    if (!rig) return;
    rig.group.updateMatrixWorld(true);
    const center = new THREE.Vector3(e.x + 0.5, e.y + 1, e.z + 0.5);
    // Chaque os du squelette devient un morceau libre (l'armure tombe en objets, elle).
    for (const bone of rig.bones) {
      const mesh = new THREE.Mesh(bone.geometry, bone.material.map((m) => m.clone()));
      bone.matrixWorld.decompose(mesh.position, mesh.quaternion, mesh.scale);
      const out = mesh.position.clone().sub(center).setY(0);
      if (out.lengthSq() < 1e-4) out.set(rnd(-1, 1), 0, rnd(-1, 1));
      out.normalize();
      const v = new THREE.Vector3(out.x * rnd(1.4, 3), rnd(2.5, 5.5), out.z * rnd(1.4, 3));
      const half = (bone.geometry.parameters?.height ?? 0.2) / 2;
      this.scene.add(mesh);
      this.debris.push({ mesh, v, w: new THREE.Vector3(rnd(-9, 9), rnd(-5, 5), rnd(-9, 9)), t: 0, life: rnd(1.1, 1.6), floor: e.y + 1 / 16, half, light: rig.light, bounced: 0 });
    }
    this.dispose(k, rig);
    this.splinters(rig, 26, 1.8);
    this.dustRing(rig);
  }

  // --- Carrés ------------------------------------------------------------------------------------------

  /** Sciure : petits carrés de chêne qui sortent du socle. */
  sawdust(rig, n, speed, h = 0.1) {
    const p = this.particles;
    if (!p) return;
    const L = rig.light ?? 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
      const c = mix(OAK_DARK, OAK_LIGHT, Math.random());
      p.pool.spawn(rig.x + 0.5 + Math.cos(a) * 0.3, rig.y + h + rnd(0, 0.1), rig.z + 0.5 + Math.sin(a) * 0.3,
        Math.cos(a) * speed * rnd(0.4, 1), rnd(0.6, 1.6), Math.sin(a) * speed * rnd(0.4, 1),
        rnd(0.5, 0.9), rnd(0.035, 0.07), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 6, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Échardes : bâtonnets carrés arrachés au buste. */
  splinters(rig, n, k = 1) {
    const p = this.particles;
    if (!p) return;
    const L = rig.light ?? 1;
    for (let i = 0; i < n; i++) {
      const c = mix(OAK_DARK, OAK_LIGHT, Math.random());
      p.pool.spawn(rig.x + 0.5 + rnd(-0.2, 0.2), rig.y + rnd(0.3, 1.7), rig.z + 0.5 + rnd(-0.2, 0.2),
        rnd(-2, 2) * k, rnd(1, 3.2) * k, rnd(-2, 2) * k,
        rnd(0.6, 1.1), rnd(0.04, 0.085), c[0] * L, c[1] * L, c[2] * L, 1, SHAPE.SQUARE, 14, 0.8, FLAG.SHRINK);
    }
  }

  /** Anneau de poussière de pierre autour du socle. */
  dustRing(rig) {
    const p = this.particles;
    if (!p) return;
    const L = rig.light ?? 1;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      p.pool.spawn(rig.x + 0.5 + Math.cos(a) * 0.45, rig.y + 0.08, rig.z + 0.5 + Math.sin(a) * 0.45, Math.cos(a) * 2.6, rnd(0.1, 0.5), Math.sin(a) * 2.6,
        rnd(0.5, 0.8), rnd(0.05, 0.09), 0.62 * L, 0.6 * L, 0.57 * L, 0.9, SHAPE.SQUARE, 1, 3.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Éclat de la pièce d'armure qui s'emboîte : carrés de sa couleur et anneau qui s'élargit. */
  clank(rig, slot, color, metal) {
    const p = this.particles;
    if (!p) return;
    const L = Math.max(0.5, rig.light ?? 1);
    const hy = [1.78, 1.2, 0.62, 0.12][slot];
    const cx = rig.x + 0.5, cy = rig.y + hy, cz = rig.z + 0.5;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const shine = metal && Math.random() < 0.4;
      p.pool.spawn(cx + Math.cos(a) * 0.3, cy, cz + Math.sin(a) * 0.3, Math.cos(a) * 2.4, rnd(-0.2, 0.8), Math.sin(a) * 2.4,
        rnd(0.35, 0.6), rnd(0.03, 0.06), (shine ? 1 : color.r) * L, (shine ? 1 : color.g) * L, (shine ? 0.92 : color.b) * L, 1, SHAPE.SQUARE, 0, 4, FLAG.FADE | FLAG.SHRINK);
    }
    if (metal) {
      for (let i = 0; i < 8; i++) {
        p.pool.spawn(cx + rnd(-0.25, 0.25), cy + rnd(-0.15, 0.2), cz + rnd(-0.25, 0.25), rnd(-1, 1), rnd(1.5, 3), rnd(-1, 1),
          rnd(0.25, 0.45), rnd(0.025, 0.04), 1.4, 1.35, 1.1, 1, SHAPE.SQUARE, 8, 1, FLAG.FADE);
      }
    }
  }

  // --- Poses --------------------------------------------------------------------------------------------

  capture(rig) {
    const out = {};
    for (const [name, j] of Object.entries(rig.parts)) out[name] = [j.rotation.x, j.rotation.y, j.rotation.z];
    return out;
  }

  applyPose(rig, pose, k, from = null) {
    for (const [name, j] of Object.entries(rig.parts)) {
      const to = pose[name] ?? [0, 0, 0];
      const a = from?.[name] ?? to;
      j.rotation.set(a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k, a[2] + (to[2] - a[2]) * k);
    }
  }

  // --- Image ----------------------------------------------------------------------------------------------

  update(dt, eye) {
    dt = Math.min(dt, 0.1);
    this.time += dt;
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = SCAN_EVERY; this.scan(eye); }
    for (const rig of this.rigs.values()) this.animate(rig, dt);
    this.updateDebris(dt);
    this.updateGhosts(dt);
  }

  animate(rig, dt) {
    const be = rig.be;
    rig.light += ((rig.lightTarget ?? rig.light) - rig.light) * Math.min(1, dt * 4);
    // Armure.
    const sig = (be.slots ?? []).map((s) => s?.id ?? '').join('|');
    if (sig !== rig.sig) { applyArmor(rig.model, be.slots ?? [null, null, null, null]); rig.sig = sig; }
    const k = 0.22 + 0.9 * rig.light;
    for (const mats of rig.woods) for (const m of mats) m.color.setScalar(k);
    tintArmor(rig.model, k);

    // Orientation, assemblage.
    rig.group.rotation.y = rig.yaw = be.yaw ?? rig.yaw;
    rig.appear = Math.min(1, rig.appear + dt / APPEAR);
    const ap = rig.appear;
    const stage = (a, b) => clamp01((ap - a) / (b - a));
    const legs = easeOutBack(stage(0, 0.35)), torso = easeOutBack(stage(0.2, 0.55)), arms = easeOutBack(stage(0.4, 0.75)), head = stage(0.6, 1);
    rig.parts.legL.scale.y = rig.parts.legR.scale.y = Math.max(0.001, legs);
    rig.parts.torso.position.y = PIVOTS.torso[1] * legs - (1 - torso) * 0.25;
    rig.parts.torso.scale.setScalar(Math.max(0.001, torso));
    for (const a of ['armL', 'armR']) {
      rig.parts[a].position.y = PIVOTS[a][1] * legs - (1 - torso) * 0.25;
      rig.parts[a].scale.setScalar(Math.max(0.001, arms));
    }
    // La tête tombe d'un demi-bloc et rebondit.
    const fall = head < 1 ? (head < 0.6 ? (1 - head / 0.6) ** 2 * 0.55 : Math.sin((head - 0.6) / 0.4 * Math.PI) * 0.06) : 0;
    rig.parts.head.position.y = PIVOTS.head[1] * legs - (1 - torso) * 0.25 + fall;
    rig.parts.head.scale.setScalar(head > 0 ? 1 : 0.001);
    if (rig.appear < 1 && head >= 0.6 && !rig.landed) { rig.landed = true; this.sawdust(rig, 10, 1.1, 1.75); }
    if (rig.appear >= 1) rig.landed = false;

    // Pose (ressort).
    if (rig.poseT < 1) {
      rig.poseT = Math.min(1, rig.poseT + dt / POSE_TIME);
      this.applyPose(rig, POSES[rig.pose] ?? POSES[0], easeOutBack(rig.poseT), rig.from);
    } else if ((be.pose ?? 0) !== rig.pose) {
      rig.from = this.capture(rig); rig.pose = be.pose ?? 0; rig.poseT = 0;
    }

    // Vacillement amorti autour du socle.
    if (rig.wobble > 0.001) {
      rig.wobbleT += dt;
      rig.wobble *= Math.exp(-dt * 3.2);
      const s = Math.sin(rig.wobbleT * 17) * rig.wobble * 0.22;
      // Inclinaison dans le repère du mannequin : vers l'avant (x) et sur le côté (z).
      const c = Math.cos(-rig.yaw), sn = Math.sin(-rig.yaw);
      const lx = rig.wobbleDir[0] * c - rig.wobbleDir[1] * sn, lz = rig.wobbleDir[0] * sn + rig.wobbleDir[1] * c;
      rig.body.rotation.set(s * lz, 0, -s * lx);
    } else rig.body.rotation.set(0, 0, 0);

    // Pièce d'armure qui descend en tournoyant puis s'emboîte.
    for (let i = 0; i < 4; i++) {
      if (rig.dress[i] >= 1) continue;
      rig.dress[i] = Math.min(1, rig.dress[i] + dt / DRESS);
      if (rig.dress[i] >= 1 && i === rig.dressSlot) this.clank(rig, i, rig.dressColor ?? new THREE.Color(1, 1, 1), rig.dressMetal);
    }
    const slots = ['head', 'chest', 'legs', 'feet'];
    for (const m of rig.model.armorMeshes ?? []) {
      const t = rig.dress[slots.indexOf(m.userData.slot)] ?? 1;
      const home = m.userData.home;
      if (!home) continue;
      if (t >= 1) { m.position.copy(home); m.rotation.set(0, 0, 0); m.scale.setScalar(1); continue; }
      const e = easeOutCubic(t);
      m.position.set(home.x, home.y + (1 - e) * 0.7, home.z);
      m.rotation.set(0, (1 - e) * Math.PI * 1.5, 0);
      const squash = t > 0.8 ? Math.sin((t - 0.8) / 0.2 * Math.PI) * 0.12 : 0;
      m.scale.set(1 + squash + (1 - e) * 0.25, 1 - squash + (1 - e) * 0.25, 1 + squash + (1 - e) * 0.25);
    }
  }

  updateDebris(dt) {
    const p = this.particles;
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.t += dt;
      d.v.y -= 18 * dt;
      d.mesh.position.addScaledVector(d.v, dt);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(d.w.x * dt, d.w.y * dt, d.w.z * dt));
      d.mesh.quaternion.multiply(q);
      const floor = d.floor + Math.min(0.06, d.half * 0.4);
      if (d.mesh.position.y < floor) {
        d.mesh.position.y = floor;
        if (d.v.y < -1) {
          d.v.y = -d.v.y * 0.38; d.v.x *= 0.6; d.v.z *= 0.6; d.w.multiplyScalar(0.55);
          if (d.bounced++ < 2 && p) {
            const pos = d.mesh.position;
            for (let k = 0; k < 4; k++) {
              p.pool.spawn(pos.x, pos.y, pos.z, rnd(-1, 1), rnd(0.5, 1.5), rnd(-1, 1), 0.4, 0.04, 0.6 * d.light, 0.58 * d.light, 0.55 * d.light, 0.9, SHAPE.SQUARE, 5, 2, FLAG.FADE);
            }
          }
        } else { d.v.y = 0; d.v.x *= 0.85; d.v.z *= 0.85; d.w.multiplyScalar(0.8); }
      }
      for (const m of d.mesh.material) m.color.setScalar(0.22 + 0.9 * d.light);
      if (d.t >= d.life) {
        // Le morceau se défait en sciure carrée.
        if (p) {
          const pos = d.mesh.position, n = 10;
          for (let k = 0; k < n; k++) {
            const c = mix(OAK_DARK, OAK_LIGHT, Math.random());
            p.pool.spawn(pos.x + rnd(-0.12, 0.12), pos.y + rnd(0, 0.15), pos.z + rnd(-0.12, 0.12), rnd(-1.2, 1.2), rnd(0.8, 2.2), rnd(-1.2, 1.2),
              rnd(0.4, 0.8), rnd(0.035, 0.07), c[0] * d.light, c[1] * d.light, c[2] * d.light, 1, SHAPE.SQUARE, 8, 1.5, FLAG.FADE | FLAG.SHRINK);
          }
        }
        d.mesh.removeFromParent();
        for (const m of d.mesh.material) m.dispose();
        this.debris.splice(i, 1);
      } else if (d.t > d.life - 0.2) {
        d.mesh.scale.multiplyScalar(Math.max(0.6, 1 - dt * 4));
      }
    }
  }

  updateGhosts(dt) {
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i];
      g.t += dt / 0.35;
      const t = Math.min(1, g.t), e = t * t;
      g.mesh.position.lerpVectors(g.from, g.to, e);
      g.mesh.position.y += Math.sin(t * Math.PI) * 0.35;
      g.mesh.rotation.y += g.spin * dt;
      g.mesh.scale.setScalar(Math.max(0.01, 1 - e * 0.9));
      if (t >= 1) {
        g.mesh.removeFromParent(); g.mesh.geometry.dispose(); g.mesh.material.dispose();
        this.ghosts.splice(i, 1);
      }
    }
  }

  /** Objets à préchauffer : un mannequin complet. */
  warmObjects() {
    const g = new THREE.Group();
    BONES.forEach(([, size], i) => g.add(new THREE.Mesh(this.geo(size), this.mats[i])));
    return g;
  }
}

export function bindMannequins(events, mannequins) {
  const offs = [
    events.on('mannequin:place', (e) => mannequins.onPlace(e)),
    events.on('mannequin:hit', (e) => mannequins.onHit(e)),
    events.on('mannequin:dress', (e) => mannequins.onDress(e)),
    events.on('mannequin:undress', (e) => mannequins.onUndress(e)),
    events.on('mannequin:pose', (e) => mannequins.onPose(e)),
    events.on('mannequin:break', (e) => mannequins.onBreak(e)),
  ];
  return () => offs.forEach((f) => f());
}
