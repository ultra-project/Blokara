// Chute d'un arbre abattu à la hache (gameplay/abattage.js émet `tree:fell`).
//
// L'arbre retiré de la grille est redessiné d'un seul bloc rigide, avec le shader du terrain (mêmes
// textures, même ombrage que dans le monde), puis :
//  1. Craquement : le tronc frissonne, des copeaux jaillissent de l'entaille, quelques feuilles tombent.
//  2. Chute : l'arbre s'affaisse dans l'entaille et bascule autour de son pied, comme une vraie tige
//     rigide (couple de la pesanteur sur chaque bloc, moment d'inertie de l'arbre entier). Les
//     feuilles se détachent d'autant plus qu'il prend de la vitesse.
//  3. Impact : quand un bloc touche le sol, l'arbre rebondit (deux fois au plus), la caméra tremble
//     selon la distance, la poussière du sol et le feuillage giclent tout le long du tronc.
//  4. Éclatement : du pied vers la cime, chaque bloc se fend en huit morceaux (2 × 2 × 2) qui portent
//     chacun leur coin de la vraie texture du bloc (écorce, cernes, feuillage ajouré), dans l'axe de
//     l'arbre couché, puis volent, tournoient, rebondissent et fondent. Les objets
//     récoltés apparaissent là où chaque bloc s'est brisé.
//
// Tout est carré : l'arbre reste une grille de cubes, les éclats sont des cubes, les particules des
// carrés. Les éclats sont dessinés avec le shader du terrain : un maillage instancié par bloc et par
// coin (huitième de cube), soit quelques appels de dessin pour des centaines de morceaux.
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { CHUNK_HEIGHT, MIN_Y } from '../world/constants.js';
import { buildChunkMesh, PAD, paddedIndex } from '../world/mesher.js';
import { getTerrainMaterial, terrainGeometry } from '../player/heldItem.js';
import { SHAPE, FLAG } from './particles.js';
import { isTreeLog } from '../gameplay/abattage.js';

/** Durées (s) des étapes. */
export const CREAK_TIME = 0.32;
export const REST_TIME = 0.4;
export const SHATTER_SPREAD = 1.0;
export const SHRINK_TIME = 0.16;
/** Pesanteur de la bascule (un peu plus forte que la vraie : la chute reste nerveuse). */
export const TIP_GRAVITY = 26;
export const SINK_GRAVITY = 24;
export const MAX_ANGLE = 2.2;
/** Au-delà de cette distance (blocs), pas d'animation : l'arbre se brise sur place. */
export const FELL_DISTANCE = 96;
export const MAX_FRAGMENTS = 900;
export const MAX_FALLS = 4;

const rnd = (a, b) => a + Math.random() * (b - a);

/**
 * Bascule d'une tige rigide autour d'un pivot au sol.
 * Pour des blocs de masse m aux coordonnées (a le long de la chute, b vers le haut, c sur le côté)
 * relatives au pivot : couple = g · Σ m (a cos θ + b sin θ), inertie = Σ m (a² + b² + c² + 1/6).
 */
export function tipModel(blocks) {
  let A = 0, B = 0, I = 0, M = 0;
  for (const b of blocks) {
    A += b.m * b.a; B += b.m * b.b; I += b.m * (b.a * b.a + b.b * b.b + b.c * b.c + 1 / 6); M += b.m;
  }
  return { A, B, I: Math.max(I, 1e-3), M };
}

/** Accélération angulaire à l'angle θ (jamais nulle : l'arbre part toujours du côté de la coupe). */
export function tipAcceleration(model, theta, g = TIP_GRAVITY) {
  const a = (g * (model.A * Math.cos(theta) + model.B * Math.sin(theta))) / model.I;
  return Math.max(a, 0.9);
}

/** Coins d'un bloc (huitièmes) : origine (0 ou 0,5 sur chaque axe) du coin n° k. */
export function octant(k) {
  return [(k & 1) * 0.5, ((k >> 1) & 1) * 0.5, ((k >> 2) & 1) * 0.5];
}

/**
 * Géométrie du coin k du bloc `num` : la géométrie du terrain ramenée dans ce huitième de cube. Le
 * shader local tire ses motifs de la position du sommet : le morceau montre exactement le coin de
 * texture qu'il occupait dans le bloc (écorce et cernes pour une bûche, trous du feuillage…).
 */
function octantGeometry(num, k) {
  const base = terrainGeometry(num);
  if (!base) return null;
  const [ox, oy, oz] = octant(k);
  const geo = new THREE.BufferGeometry();
  const pos = base.getAttribute('position').array.slice();
  for (let i = 0; i < pos.length; i += 3) { pos[i] = ox + pos[i] * 0.5; pos[i + 1] = oy + pos[i + 1] * 0.5; pos[i + 2] = oz + pos[i + 2] * 0.5; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  for (const name of ['normal', 'color', 'blockInfo']) geo.setAttribute(name, base.getAttribute(name));
  geo.setAttribute('lightLevels', base.getAttribute('lightLevels').clone());
  geo.setIndex(base.index);
  return geo;
}

/**
 * Maillage d'un ensemble de blocs, découpé en tuiles de 16 × 16 passées au mailleur du terrain.
 * Les positions restent en coordonnées du monde (les motifs tombent pile comme sur le terrain).
 * Retourne { group, tiles: [{ mesh, geo }], verts: Int32Array[] (sommets de chaque bloc par tuile) }.
 */
function buildTreeMesh(blocks, material) {
  const byKey = new Map();
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  blocks.forEach((b, i) => {
    byKey.set(`${b.x},${b.y},${b.z}`, i);
    x0 = Math.min(x0, b.x); z0 = Math.min(z0, b.z); x1 = Math.max(x1, b.x); z1 = Math.max(z1, b.z);
  });
  const group = new THREE.Group();
  const tiles = [];
  const owner = blocks.map(() => []); // bloc → [[tuile, premier sommet, nb], …]
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  const tileBlocks = new Map();
  for (const b of blocks) {
    const tk = `${Math.floor((b.x - x0) / 16)},${Math.floor((b.z - z0) / 16)}`;
    if (!tileBlocks.has(tk)) tileBlocks.set(tk, []);
    tileBlocks.get(tk).push(b);
  }
  for (const tk of tileBlocks.keys()) {
    const [tx, tz] = tk.split(',').map(Number);
    const ox = x0 + tx * 16, oz = z0 + tz * 16;
    padded.fill(0);
    // La tuile et une bordure d'un bloc (faces cachées entre tuiles voisines).
    for (const b of blocks) {
      const lx = b.x - ox, lz = b.z - oz;
      if (lx < -1 || lx > 16 || lz < -1 || lz > 16 || b.y < MIN_Y || b.y >= MIN_Y + CHUNK_HEIGHT) continue;
      padded[paddedIndex(lx, b.y, lz)] = b.num;
    }
    const { solid } = buildChunkMesh(padded, ox / 16, oz / 16, null);
    if (!solid.idx.length) continue;
    const pos = solid.pos;
    for (let i = 0; i < pos.length; i += 3) { pos[i] += ox; pos[i + 2] += oz; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(solid.nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(solid.col, 3));
    geo.setAttribute('blockInfo', new THREE.BufferAttribute(solid.info, 3));
    geo.setAttribute('lightLevels', new THREE.BufferAttribute(solid.lit, 2));
    geo.setIndex(new THREE.BufferAttribute(solid.idx, 1));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // le groupe tourne : la sphère englobante ne suit pas le pivot
    group.add(mesh);
    const t = tiles.length;
    tiles.push({ mesh, geo, base: Float32Array.from(pos) });
    // Sommets par bloc : chaque face est un quad de 4 sommets ; son centre, reculé le long de la
    // normale, tombe dans le bloc qui la porte.
    const nor = solid.nor;
    let start = -1, current = -1;
    const flush = (end) => { if (current >= 0 && start >= 0) owner[current].push([t, start, end - start]); };
    for (let v = 0; v < pos.length / 3; v += 4) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 4; k++) { cx += pos[(v + k) * 3]; cy += pos[(v + k) * 3 + 1]; cz += pos[(v + k) * 3 + 2]; }
      cx = cx / 4 - nor[v * 3] * 0.02; cy = cy / 4 - nor[v * 3 + 1] * 0.02; cz = cz / 4 - nor[v * 3 + 2] * 0.02;
      const bi = byKey.get(`${Math.floor(cx)},${Math.floor(cy)},${Math.floor(cz)}`) ?? -1;
      if (bi !== current) { flush(v); current = bi; start = v; }
    }
    flush(pos.length / 3);
  }
  return { group, tiles, owner };
}

export class TreeFalls {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getBlock, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (copeaux, feuilles, poussière), facultatif
   * @param cycle      { daylight }
   * @param eye        () => position de l'œil du joueur
   * @param events     bus d'événements (impact : secousse et son)
   */
  constructor({ scene = null, world, particles = null, cycle = null, eye = null, events = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.cycle = cycle;
    this.eye = eye;
    this.events = events;
    this.enabled = true;
    this.falls = [];

    // Éclats : petits cubes instanciés.
    const n = MAX_FRAGMENTS;
    this.frag = {
      count: 0,
      pos: new Float32Array(n * 3), vel: new Float32Array(n * 3), rot: new Float32Array(n * 3), spin: new Float32Array(n * 3),
      age: new Float32Array(n), life: new Float32Array(n), size: new Float32Array(n),
      num: new Uint16Array(n), oct: new Uint8Array(n), quat: new Float32Array(n * 4),
    };
    /** Maillages instanciés des morceaux, par « bloc:coin », créés à la demande. */
    this.batches = new Map();
    this.fragLight = [1, 0];
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._v = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this._t = new THREE.Matrix4();
    this._q2 = new THREE.Quaternion();
  }

  /**
   * Objets à préchauffer pendant le chargement (render/warmObjects.js) : l'arbre qui tombe (shader du
   * terrain, ombres portées et reçues) et ses éclats (même shader, en version instanciée, qui est un
   * autre programme). Sans cela, leur première compilation gelait le jeu au premier arbre abattu.
   */
  warmObjects() {
    const material = getTerrainMaterial();
    const geo = material && terrainGeometry(BLOCK.FEUILLES_CHENE);
    if (!geo) return [];
    const tree = new THREE.Mesh(geo, material);
    tree.castShadow = true;
    tree.receiveShadow = true;
    tree.frustumCulled = false;
    const frags = new THREE.InstancedMesh(geo, material, 1);
    frags.castShadow = true;
    frags.frustumCulled = false;
    frags.setMatrixAt(0, new THREE.Matrix4());
    return [tree, frags];
  }

  /**
   * Amorce, à appeler à chaque image pendant le chargement : l'arbre et ses éclats sont vraiment
   * dessinés quelques images (minuscules, devant la caméra, ombres comprises). Compiler un shader ne
   * suffit pas : certains pilotes (ANGLE sur Direct3D, rendu logiciel) préparent encore le programme
   * au premier dessin d'une nouvelle disposition de sommets (version instanciée), ce qui gelait le jeu
   * plus d'une seconde au premier arbre abattu puis au premier éclat.
   */
  prime(camera) {
    if (this.primed || !this.scene) return;
    if (!this.primer) {
      this.primer = this.warmObjects();
      if (!this.primer.length) { this.primed = true; return; }
      this.primeFrames = 0;
      for (const o of this.primer) this.scene.add(o);
    }
    const dir = camera.getWorldDirection(this._v);
    for (const o of this.primer) {
      o.position.copy(camera.position).addScaledVector(dir, 2);
      o.scale.setScalar(0.002);
      if (o.isInstancedMesh) { o.setMatrixAt(0, this._m.makeScale(0.002, 0.002, 0.002).setPosition(o.position)); o.position.set(0, 0, 0); o.scale.setScalar(1); o.instanceMatrix.needsUpdate = true; }
    }
    if (++this.primeFrames > 4) {
      for (const o of this.primer) o.removeFromParent();
      this.primer = null;
      this.primed = true;
    }
  }

  get count() { return this.falls.length; }

  near(x, y, z, d = FELL_DISTANCE) {
    const e = this.eye?.();
    if (!e) return true;
    return (e.x - x) ** 2 + (e.y - y) ** 2 + (e.z - z) ** 2 <= d * d;
  }

  /** Luminosité (0..1) d'une case, même formule que les particules. */
  lightAt(x, y, z) {
    const w = this.world;
    if (!w?.getSkyLight) return 1;
    const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    const day = this.cycle ? 0.22 + 0.78 * this.cycle.daylight : 1;
    const l = Math.max((w.getSkyLight(bx, by, bz) / 15) * day, w.getBlockLight(bx, by, bz) / 15);
    return 0.1 + 0.9 * l * Math.sqrt(l);
  }

  /** Case pleine sur laquelle un arbre peut s'écraser (pas les plantes, l'eau ni les feuilles). */
  hard(x, y, z) {
    const id = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
    if (!id) return false;
    const def = BLOCK_DEFS[id];
    return isSolid(id) && def.layer !== 'liquid' && def.pattern !== 'leaves';
  }

  // --- Départ ------------------------------------------------------------------------------------

  onFell(e) {
    // Arbre d'un autre monde que celui qu'on dessine : rien à animer (il se brise sur place).
    if (!this.enabled || (e.world && this.world && e.world !== this.world)) return;
    const { base, blocks } = e;
    if (!blocks?.length || !this.near(base.x + 0.5, base.y + 0.5, base.z + 0.5)) return;
    if (this.falls.length >= MAX_FALLS) this.finish(this.falls[0], true);
    e.claimed = true;

    const dir = new THREE.Vector3(e.dir.x, 0, e.dir.z).normalize();
    if (dir.lengthSq() < 0.5) dir.set(1, 0, 0);
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    // Pied : les bûches les plus basses. Le pivot est au ras du sol, sur le bord avant du tronc.
    let minLog = Infinity;
    for (const b of blocks) if (isTreeLog(b.num)) minLog = Math.min(minLog, b.y);
    const foot = blocks.filter((b) => isTreeLog(b.num) && b.y === minLog);
    const cx = foot.reduce((s, b) => s + b.x + 0.5, 0) / foot.length;
    const cz = foot.reduce((s, b) => s + b.z + 0.5, 0) / foot.length;
    let ext = 0;
    for (const b of foot) ext = Math.max(ext, (b.x + 0.5 - cx) * dir.x + (b.z + 0.5 - cz) * dir.z);
    ext += 0.5 * (Math.abs(dir.x) + Math.abs(dir.z)) * 0.85;
    const pivot = new THREE.Vector3(cx + dir.x * ext, base.y, cz + dir.z * ext);
    const sink = Math.max(0, minLog - base.y);
    // Centre de rotation dans la position d'origine des blocs (avant l'affaissement dans l'entaille).
    const origin = new THREE.Vector3(pivot.x, pivot.y + sink, pivot.z);

    const parts = blocks.map((b) => {
      const rx = b.x + 0.5 - origin.x, ry = b.y + 0.5 - origin.y, rz = b.z + 0.5 - origin.z;
      return {
        a: rx * dir.x + rz * dir.z, b: ry, c: rx * side.x + rz * side.z,
        m: isTreeLog(b.num) ? 1 : 0.28,
        log: isTreeLog(b.num),
      };
    });
    const model = tipModel(parts);
    let reach = 0;
    for (const p of parts) reach = Math.max(reach, Math.hypot(p.a, p.b, p.c));

    const f = {
      e, blocks, parts, model, pivot, origin, dir, sink, reach, shrinking: [],
      axis: new THREE.Vector3(dir.z, 0, -dir.x), // tourner autour de cet axe amène le haut vers `dir`
      phase: 'creak', t: 0, theta: 0, omega: 0, drop: 0, dropV: 0, bounces: 0,
      quat: new THREE.Quaternion(), mesh: null, shatter: null, done: new Uint8Array(blocks.length),
      light: this.lightAt(base.x + 0.5, base.y + 1.5, base.z + 0.5),
      shed: 0, lastSound: -1e9, logNum: foot[0]?.num ?? blocks[0].num,
    };
    const sky = (this.world.getSkyLight?.(base.x, base.y + 1, base.z) ?? 15) / 15;
    const blk = (this.world.getBlockLight?.(base.x, base.y + 1, base.z) ?? 0) / 15;
    f.blockLight = [sky, blk];
    const material = getTerrainMaterial();
    if (this.scene && material) {
      f.mesh = buildTreeMesh(blocks, material);
      // Même lumière qu'au pied de l'arbre pour tout l'arbre (il ne quitte pas l'endroit).
      for (const t of f.mesh.tiles) {
        const lit = t.geo.getAttribute('lightLevels');
        for (let i = 0; i < lit.count; i++) lit.setXY(i, sky, blk);
        lit.needsUpdate = true;
        t.mesh.position.set(-origin.x, -origin.y, -origin.z);
      }
      f.mesh.group.position.copy(origin);
      f.mesh.group.name = 'arbre-qui-tombe';
      this.scene.add(f.mesh.group);
    }
    this.falls.push(f);

    // Entaille : gerbe de copeaux et sciure.
    const P = this.particles;
    if (P) {
      P.blockBreak(base.x, base.y, base.z, f.logNum, 22);
      for (let i = 0; i < 10; i++) {
        P.chip(f.logNum, base.x + 0.5 + rnd(-0.5, 0.5), base.y + rnd(0.6, 1.1), base.z + 0.5 + rnd(-0.5, 0.5),
          -dir.x * rnd(1, 3.5) + rnd(-1, 1), rnd(2, 4.5), -dir.z * rnd(1, 3.5) + rnd(-1, 1), f.light, rnd(0.08, 0.16), rnd(0.8, 1.4));
      }
    }
    this.events?.emit('tree:creak', { x: base.x + 0.5, y: base.y + 1.5, z: base.z + 0.5, size: e.logs ?? 1 });
  }

  /** Position monde du bloc i dans la pose actuelle. */
  worldPos(f, i, out = this._v) {
    const b = f.blocks[i];
    const o = f.origin;
    out.set(b.x + 0.5 - o.x, b.y + 0.5 - o.y, b.z + 0.5 - o.z);
    out.applyQuaternion(f.quat);
    out.x += o.x; out.y += o.y - f.drop; out.z += o.z;
    return out;
  }

  pose(f, jitter = 0) {
    f.quat.setFromAxisAngle(f.axis, f.theta);
    if (jitter) {
      this._q.setFromEuler(this._e.set(rnd(-jitter, jitter), 0, rnd(-jitter, jitter)));
      f.quat.premultiply(this._q);
    }
    if (f.mesh) {
      f.mesh.group.quaternion.copy(f.quat);
      f.mesh.group.position.set(f.origin.x, f.origin.y - f.drop, f.origin.z);
    }
  }

  // --- Chute ---------------------------------------------------------------------------------------

  /**
   * Un bloc touche-t-il le sol ? Seules les bûches arrêtent l'arbre (le dessous de chaque bûche,
   * loin du pied) ; les feuilles qui rentrent dans le sol s'écrasent et éclatent (crush).
   */
  touching(f) {
    const n = f.blocks.length;
    const v = this._s;
    if (!f.contacts) {
      f.contacts = [];
      for (let i = 0; i < n; i++) if (f.parts[i].log && Math.hypot(f.parts[i].a, f.parts[i].b) >= 1.6) f.contacts.push(i);
      if (!f.contacts.length) for (let i = 0; i < n; i++) if (Math.hypot(f.parts[i].a, f.parts[i].b) >= 1.6) f.contacts.push(i);
    }
    for (const i of f.contacts) {
      if (f.done[i]) continue;
      this.worldPos(f, i, v);
      if (this.hard(v.x, v.y - 0.45, v.z)) return true;
    }
    return false;
  }

  /** Feuilles écrasées contre le sol pendant la chute : elles éclatent aussitôt. */
  crush(f) {
    const v = this._s;
    let budget = 40;
    for (let i = 0; i < f.blocks.length && budget > 0; i++) {
      if (f.done[i] || f.parts[i].log) continue;
      this.worldPos(f, i, v);
      if (!this.hard(v.x, v.y, v.z)) continue;
      f.done[i] = 1;
      budget--;
      this.burst(f, i);
      f.shrinking.push({ i, t: 0 });
    }
  }

  updateFall(f, dt) {
    // Affaissement dans l'entaille, en même temps que la bascule s'amorce.
    if (f.drop < f.sink) {
      f.dropV += SINK_GRAVITY * dt;
      f.drop = Math.min(f.sink, f.drop + f.dropV * dt);
    }
    const prev = f.theta;
    f.omega += tipAcceleration(f.model, f.theta) * dt;
    f.theta += f.omega * dt;
    if (f.theta > MAX_ANGLE) f.theta = MAX_ANGLE;
    this.pose(f);
    // Feuilles arrachées par le vent de la chute.
    if (this.particles) {
      f.shed += dt * Math.min(40, 6 + f.omega * 14);
      while (f.shed >= 1) { f.shed--; this.leafFlutter(f); }
    }
    if (f.theta > 0.25) this.crush(f);
    if ((f.theta > 0.12 && this.touching(f)) || f.theta >= MAX_ANGLE) {
      const speed = f.omega;
      f.theta = Math.max(prev, Math.min(f.theta, MAX_ANGLE));
      this.pose(f);
      if (f.bounces === 0) this.impact(f, speed);
      if (speed > 1.1 && f.bounces < 2) {
        f.omega = -speed * (f.bounces === 0 ? 0.24 : 0.18);
        f.bounces++;
        if (f.bounces > 1) this.events?.emit('tree:crash', { ...this.centerOf(f), size: (f.e.logs ?? 1) * 0.35, dist: 0 });
      } else {
        f.omega = 0;
        f.phase = 'rest';
        f.t = 0;
      }
    }
  }

  centerOf(f) {
    const i = Math.floor(f.blocks.length / 2);
    const v = this.worldPos(f, f.parts.reduce((best, p, k) => (p.log && Math.hypot(p.a, p.b) > Math.hypot(f.parts[best].a, f.parts[best].b) ? k : best), i));
    return { x: (v.x + f.pivot.x) / 2, y: (v.y + f.pivot.y) / 2, z: (v.z + f.pivot.z) / 2 };
  }

  /** Une feuille qui se détache de la couronne et descend en voletant. */
  leafFlutter(f, at = null) {
    const P = this.particles;
    if (!P) return;
    let i = at;
    if (i === null) {
      for (let k = 0; k < 4; k++) { i = Math.floor(Math.random() * f.blocks.length); if (!f.parts[i].log) break; }
    }
    const def = BLOCK_DEFS[f.blocks[i].num];
    if (!def) return;
    const v = this.worldPos(f, i);
    const c = Math.random() < 0.5 ? def.top : def.side;
    const k = f.light * rnd(0.75, 1.1);
    P.pool.spawn(v.x + rnd(-0.5, 0.5), v.y + rnd(-0.5, 0.5), v.z + rnd(-0.5, 0.5),
      rnd(-0.8, 0.8), rnd(-0.3, 0.6), rnd(-0.8, 0.8), rnd(1.6, 3), rnd(0.07, 0.12),
      c[0] * k, c[1] * k, c[2] * k, 1, SHAPE.SQUARE, 2.2, 2.4, FLAG.COLLIDE | FLAG.FADE);
  }

  /** Impact au sol : secousse, poussière du sol et feuillage le long de l'arbre. */
  impact(f, speed) {
    const P = this.particles;
    const v = this._s;
    let budget = 420;
    const n = f.blocks.length;
    for (let i = 0; i < n && budget > 0; i++) {
      this.worldPos(f, i, v);
      const x = v.x, y = v.y, z = v.z;
      // Bloc au ras du sol : il soulève la poussière du sol.
      let ground = 0, gy = 0;
      for (let d = 1; d <= 2; d++) {
        const id = this.world.getBlock(Math.floor(x), Math.floor(y - 0.5 - d + 1), Math.floor(z));
        if (id && this.hard(x, y - 0.5 - d + 1, z)) { ground = id; gy = Math.floor(y - 0.5 - d + 1) + 1; break; }
      }
      if (!P) continue;
      if (ground) {
        P.dust(x, gy, z, ground, f.parts[i].log ? 5 : 2, 2.6);
        budget -= f.parts[i].log ? 5 : 2;
      }
      if (f.parts[i].log) {
        // Onde de poussière : des carrés filent au ras du sol, de part et d'autre du tronc.
        for (const s of [-1, 1]) {
          const sx = f.axis.x * s, sz = f.axis.z * s;
          P.chip(ground || f.blocks[i].num, x + sx * 0.5, (ground ? gy : y - 0.4) + 0.05, z + sz * 0.5,
            sx * rnd(3, 6), rnd(0.4, 1.4), sz * rnd(3, 6), f.light, rnd(0.08, 0.14), rnd(0.5, 0.9));
        }
        budget -= 2;
      } else if (Math.random() < 0.6) {
        P.blockBreak(Math.floor(x), Math.floor(y), Math.floor(z), f.blocks[i].num, 2);
        this.leafFlutter(f, i);
        budget -= 3;
      }
    }
    const c = this.centerOf(f);
    this.events?.emit('tree:crash', { ...c, size: Math.min(3, 0.6 + (f.e.logs ?? 1) * 0.15) * Math.min(1.3, speed / 3) });
  }

  // --- Éclatement ----------------------------------------------------------------------------------

  startShatter(f) {
    f.phase = 'shatter';
    f.t = 0;
    const order = f.parts.map((p, i) => [i, Math.hypot(p.a, p.b, p.c)]);
    f.shatter = new Float32Array(f.blocks.length);
    for (const [i, d] of order) f.shatter[i] = (d / Math.max(1, f.reach)) * SHATTER_SPREAD + rnd(0, 0.08);
    f.lastSound = -1e9;
  }

  updateShatter(f, dt) {
    for (let i = 0; i < f.blocks.length; i++) {
      if (f.done[i] || f.t < f.shatter[i]) continue;
      f.done[i] = 1;
      this.burst(f, i);
      f.shrinking.push({ i, t: 0 });
    }
    if (f.t > SHATTER_SPREAD + 0.1 && !f.shrinking.length && f.done.every((d) => d)) this.finish(f);
  }

  /** Chaque bloc brisé se ramasse sur son centre (petit gonflement, puis plus rien). */
  updateShrink(f, dt) {
    let dirty = false;
    for (let k = f.shrinking.length - 1; k >= 0; k--) {
      const s = f.shrinking[k];
      s.t += dt;
      const u = Math.min(1, s.t / SHRINK_TIME);
      const scale = u < 0.3 ? 1 + 0.12 * (u / 0.3) : Math.max(0, 1.12 * (1 - (u - 0.3) / 0.7));
      if (f.mesh) { this.scaleBlock(f, s.i, scale); dirty = true; }
      if (u >= 1) f.shrinking.splice(k, 1);
    }
    if (dirty) for (const t of f.mesh.tiles) t.geo.getAttribute('position').needsUpdate = true;
  }

  scaleBlock(f, i, s) {
    const b = f.blocks[i];
    const cx = b.x + 0.5, cy = b.y + 0.5, cz = b.z + 0.5;
    for (const [t, start, count] of f.mesh.owner[i]) {
      const tile = f.mesh.tiles[t];
      const pos = tile.geo.getAttribute('position').array;
      const base = tile.base;
      for (let v = start; v < start + count; v++) {
        const o = v * 3;
        pos[o] = cx + (base[o] - cx) * s;
        pos[o + 1] = cy + (base[o + 1] - cy) * s;
        pos[o + 2] = cz + (base[o + 2] - cz) * s;
      }
    }
  }

  /** Le bloc i éclate : petits cubes, copeaux ou feuilles, son, et les objets récoltés. */
  burst(f, i) {
    const b = f.blocks[i];
    const v = this.worldPos(f, i, new THREE.Vector3());
    const log = f.parts[i].log;
    const def = BLOCK_DEFS[b.num];
    // Le bloc se fend en huit coins texturés, encore alignés sur l'arbre couché, qui s'écartent.
    const q = f.quat;
    if (def) {
      this.fragLight = f.blockLight ?? this.fragLight;
      for (let k = 0; k < 8; k++) {
        if (!log && Math.random() < 0.45) continue; // feuillage : moins de morceaux, plus de feuilles volantes
        const [ox, oy, oz] = octant(k);
        const o = this._s.set(ox - 0.25, oy - 0.25, oz - 0.25).applyQuaternion(q);
        const kick = log ? rnd(3, 6) : rnd(2, 4);
        this.spawnFrag(v.x + o.x, v.y + o.y, v.z + o.z,
          o.x * kick * 2 + rnd(-0.6, 0.6), rnd(2.5, 5.5) + o.y * 3, o.z * kick * 2 + rnd(-0.6, 0.6),
          log ? rnd(0.85, 1) : rnd(0.7, 0.95), rnd(0.9, 1.5), b.num, k, q);
      }
    }
    const P = this.particles;
    if (P) {
      P.blockBreak(v.x - 0.5, v.y - 0.5, v.z - 0.5, b.num, log ? 12 : 4);
      if (!log) this.leafFlutter(f, i);
    }
    if (f.t - f.lastSound > (log ? 0.06 : 0.12)) {
      f.lastSound = f.t;
      this.events?.emit('tree:shatter', { x: Math.floor(v.x), y: Math.floor(v.y), z: Math.floor(v.z), num: b.num });
    }
    f.e.deliver?.(i, v.x, v.y + 0.1, v.z);
  }

  /** Morceau : coin `k` du bloc `num`, taille relative `size`, orientation de départ `q`. */
  spawnFrag(x, y, z, vx, vy, vz, size, life, num, k, q) {
    const F = this.frag;
    if (F.count >= MAX_FRAGMENTS) return;
    const i = F.count++;
    F.pos[i * 3] = x; F.pos[i * 3 + 1] = y; F.pos[i * 3 + 2] = z;
    F.vel[i * 3] = vx; F.vel[i * 3 + 1] = vy; F.vel[i * 3 + 2] = vz;
    F.rot[i * 3] = 0; F.rot[i * 3 + 1] = 0; F.rot[i * 3 + 2] = 0;
    F.spin[i * 3] = rnd(-8, 8); F.spin[i * 3 + 1] = rnd(-8, 8); F.spin[i * 3 + 2] = rnd(-8, 8);
    F.age[i] = 0; F.life[i] = life; F.size[i] = size;
    F.num[i] = num; F.oct[i] = k;
    F.quat[i * 4] = q.x; F.quat[i * 4 + 1] = q.y; F.quat[i * 4 + 2] = q.z; F.quat[i * 4 + 3] = q.w;
    if (this.scene) this.batch(num, k);
  }

  /** Maillage instancié du coin k du bloc num (créé au premier morceau). */
  batch(num, k) {
    const key = num * 8 + k;
    let b = this.batches.get(key);
    if (b !== undefined) return b;
    b = null;
    const material = getTerrainMaterial();
    const geo = material ? octantGeometry(num, k) : null;
    if (geo) {
      const mesh = new THREE.InstancedMesh(geo, material, MAX_FRAGMENTS);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.count = 0;
      mesh.name = 'eclats-arbres';
      this.scene.add(mesh);
      b = { mesh, geo, n: 0, light: [-1, -1] };
    }
    this.batches.set(key, b);
    return b;
  }

  killFrag(i) {
    const F = this.frag;
    const j = --F.count;
    if (i === j) return;
    for (const a of [F.pos, F.vel, F.rot, F.spin]) { a[i * 3] = a[j * 3]; a[i * 3 + 1] = a[j * 3 + 1]; a[i * 3 + 2] = a[j * 3 + 2]; }
    for (let c = 0; c < 4; c++) F.quat[i * 4 + c] = F.quat[j * 4 + c];
    F.age[i] = F.age[j]; F.life[i] = F.life[j]; F.size[i] = F.size[j]; F.num[i] = F.num[j]; F.oct[i] = F.oct[j];
  }

  updateFrags(dt) {
    const F = this.frag;
    for (let i = F.count - 1; i >= 0; i--) {
      F.age[i] += dt;
      if (F.age[i] >= F.life[i]) { this.killFrag(i); continue; }
      const p = i * 3;
      F.vel[p + 1] -= 20 * dt;
      const k = Math.max(0, 1 - 0.8 * dt);
      F.vel[p] *= k; F.vel[p + 2] *= k;
      let nx = F.pos[p] + F.vel[p] * dt, ny = F.pos[p + 1] + F.vel[p + 1] * dt, nz = F.pos[p + 2] + F.vel[p + 2] * dt;
      const h = F.size[i] / 2;
      if (F.vel[p + 1] < 0 && this.hard(nx, ny - h, nz)) {
        // Rebond : le cube se pose sur la face du dessus du bloc touché.
        ny = Math.floor(ny - h) + 1 + h;
        F.vel[p + 1] = Math.abs(F.vel[p + 1]) > 2 ? -F.vel[p + 1] * 0.3 : 0;
        F.vel[p] *= 0.55; F.vel[p + 2] *= 0.55;
        F.spin[p] *= 0.5; F.spin[p + 1] *= 0.5; F.spin[p + 2] *= 0.5;
      } else if (this.hard(nx, ny, nz)) {
        nx = F.pos[p]; nz = F.pos[p + 2];
        F.vel[p] *= -0.3; F.vel[p + 2] *= -0.3;
      }
      F.pos[p] = nx; F.pos[p + 1] = ny; F.pos[p + 2] = nz;
      F.rot[p] += F.spin[p] * dt; F.rot[p + 1] += F.spin[p + 1] * dt; F.rot[p + 2] += F.spin[p + 2] * dt;
    }
    if (!this.batches.size) return;
    for (const b of this.batches.values()) if (b) b.n = 0;
    const m = this._m, q = this._q, q2 = this._q2, e = this._e, s = this._s, t = this._v, tc = this._t;
    const [sky, blk] = this.fragLight;
    for (let i = 0; i < F.count; i++) {
      const b = this.batches.get(F.num[i] * 8 + F.oct[i]);
      if (!b) continue;
      const p = i * 3;
      const u = F.age[i] / F.life[i];
      const sc = F.size[i] * (u < 0.7 ? 1 : Math.max(0.001, 1 - (u - 0.7) / 0.3));
      // Orientation : celle de l'arbre au moment de l'éclatement, puis le morceau tournoie.
      q2.set(F.quat[i * 4], F.quat[i * 4 + 1], F.quat[i * 4 + 2], F.quat[i * 4 + 3]);
      q.setFromEuler(e.set(F.rot[p], F.rot[p + 1], F.rot[p + 2])).premultiply(q2);
      const [ox, oy, oz] = octant(F.oct[i]);
      // Le coin tourne autour de son propre centre (ox + 0,25…), posé en F.pos.
      m.compose(t.set(F.pos[p], F.pos[p + 1], F.pos[p + 2]), q, s.set(sc, sc, sc));
      m.multiply(tc.makeTranslation(-(ox + 0.25), -(oy + 0.25), -(oz + 0.25)));
      b.mesh.setMatrixAt(b.n++, m);
    }
    for (const b of this.batches.values()) {
      if (!b) continue;
      b.mesh.count = b.n;
      if (b.n) b.mesh.instanceMatrix.needsUpdate = true;
      if (b.n && (b.light[0] !== sky || b.light[1] !== blk)) {
        b.light = [sky, blk];
        const lit = b.geo.getAttribute('lightLevels');
        for (let v = 0; v < lit.count; v++) lit.setXY(v, sky, blk);
        lit.needsUpdate = true;
      }
    }
  }

  // --- Boucle ------------------------------------------------------------------------------------

  update(dt) {
    dt = Math.min(dt, 0.05);
    for (const f of [...this.falls]) {
      f.t += dt;
      if (f.phase === 'creak') {
        // Le tronc frissonne, de plus en plus fort, puis lâche.
        this.pose(f, 0.012 * Math.min(1, f.t / CREAK_TIME));
        if (this.particles && Math.random() < dt * 14) this.leafFlutter(f);
        if (f.t >= CREAK_TIME) { f.phase = 'fall'; f.t = 0; f.omega = 0.15; }
      } else if (f.phase === 'fall') {
        this.updateFall(f, dt);
      } else if (f.phase === 'rest') {
        if (f.omega !== 0 || f.t < 0.02) this.pose(f);
        if (f.t >= REST_TIME) this.startShatter(f);
      } else if (f.phase === 'shatter') {
        this.updateShatter(f, dt);
      }
      if (f.shrinking.length) this.updateShrink(f, dt);
    }
    if (this.frag.count || this.fragsShown) { this.updateFrags(dt); this.fragsShown = this.frag.count > 0; }
  }

  /** Termine une chute : objets non encore rendus, maillage retiré. */
  finish(f, now = false) {
    if (now) {
      for (let i = 0; i < f.blocks.length; i++) {
        if (f.done[i]) continue;
        f.done[i] = 1;
        const v = this.worldPos(f, i);
        f.e.deliver?.(i, v.x, v.y, v.z);
      }
    }
    const k = this.falls.indexOf(f);
    if (k >= 0) this.falls.splice(k, 1);
    if (f.mesh) {
      f.mesh.group.removeFromParent();
      for (const t of f.mesh.tiles) t.geo.dispose();
      f.mesh = null;
    }
  }

  /** Arrête tout (changement de monde, fermeture) : les objets tombent là où en était l'arbre. */
  clear() {
    for (const f of [...this.falls]) this.finish(f, true);
    this.frag.count = 0;
    for (const b of this.batches.values()) if (b) b.mesh.count = 0;
  }
}

/** Abonne l'animation aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindTreeFalls(events, falls) {
  const off = [events.on('tree:fell', (e) => falls.onFell(e))];
  return () => { off.forEach((fn) => fn()); falls.clear(); };
}
