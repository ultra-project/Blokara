// Animations des générateurs et des coffres-forts (src/gameplay/epreuves.js), toutes en carrés.
//
//  - Dans chaque cage, la créature du générateur tourne en miniature ; elle s'emballe quand une
//    apparition approche. Des flammes carrées montent dans la cage (orangées ; bleu glacé si funeste).
//  - Apparition : une comète de carrés file de la cage jusqu'à la place de la créature, qui surgit dans
//    un carré de flammes qui se resserre et un panache de fumée carrée.
//  - Début d'épreuve : l'œil s'ouvre, un carré de feu s'étend au sol depuis le générateur, une colonne
//    de carrés jaillit du chapeau. Victoire : gerbe de carrés et trois carrés dorés qui s'élèvent ; chaque
//    objet craché laisse une traînée (dorée et scintillante pour la clé).
//  - Coffre-fort : la clé (en voxels, d'après son icône) apparaît devant la serrure en tournoyant,
//    s'enfonce, tourne d'un quart de tour, clic ; elle éclate en ses pixels, la porte s'illumine et
//    un éventail de rayons carrés s'en échappe. Chaque objet sort dans une gerbe ; refus : une croix
//    rouge de carrés sur la serrure.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { buildModel } from '../entity/models.js';
import { MASKS_OBJETS } from '../items/iconMasks.js';
import { SHAPE, FLAG } from './particles.js';

const RANGE = 40;
const SCAN_EVERY = 0.4;
const ITEM_GRAVITY = 32;
/** Grossissement de tous les carrés (lisibles de loin, même en plein jour). */
const SIZE = 1.3;
/** Teintes (0..1) : flamme, cœur de flamme, étincelle. */
export const TINTS = {
  normal: { flame: [1, 0.38, 0.04], core: [1, 0.66, 0.12], spark: [1, 0.88, 0.4] },
  funeste: { flame: [0.1, 0.5, 1], core: [0.4, 0.85, 1], spark: [0.8, 0.97, 1] },
  spawner: { flame: [0.95, 0.22, 0.04], core: [1, 0.55, 0.1], spark: [1, 0.85, 0.35] },
};
const FACING_N = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const rnd = (a, b) => a + Math.random() * (b - a);
/** Durées de l'ouverture du coffre-fort (s) : apparition, entrée, quart de tour, éclat. */
export const UNLOCK = { appear: 0.45, insert: 0.75, turn: 1.05, burst: 1.1, end: 1.6 };

/** Palette de la clé en voxels (mêmes lettres que les masques d'icônes). */
function keyPalette(funeste) {
  const body = funeste ? [0.37, 0.35, 0.42] : [0.78, 0.45, 0.24];
  const gem = funeste ? [0.35, 0.84, 0.9] : [0.96, 0.72, 0.27];
  const k = (c, f) => c.map((v) => Math.min(1, v * f));
  return { h: body, H: k(body, 1.35), D: k(body, 0.62), o: [0.08, 0.06, 0.05], p: gem, P: k(gem, 0.72) };
}

/**
 * Géométrie de la clé : un cube par pixel du masque (épaisseur 2 pixels, contour 1), couleurs aux
 * sommets. La pointe est tournée vers +x. Rend aussi la liste des pixels (pour l'éclat).
 */
export function keyVoxels(funeste) {
  const mask = MASKS_OBJETS.cle_epreuves;
  const pal = keyPalette(funeste);
  const px = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const ch = mask[y][x];
    if (pal[ch]) px.push({ x, y, c: pal[ch], depth: ch === 'o' ? 1 : 2 });
  }
  const s = 1 / 32; // la clé fait un demi-bloc
  const pos = [], col = [], idx = [];
  const ang = Math.PI / 4, ca = Math.cos(ang), sa = Math.sin(ang);
  for (const p of px) {
    // Pixel → plan xy (y vers le haut), puis quart de diagonale : la pointe (bas droite) vers +x.
    const lx = (p.x - 7.5) * s, ly = (7.5 - p.y) * s;
    const cx = lx * ca - ly * sa, cy = lx * sa + ly * ca;
    p.wx = cx; p.wy = cy;
    const hz = (p.depth * s) / 2;
    const box = new THREE.BoxGeometry(s * 1.02, s * 1.02, hz * 2);
    box.rotateZ(ang);
    box.translate(cx, cy, 0);
    const base = pos.length / 3;
    const a = box.attributes.position.array;
    const n = box.attributes.normal.array;
    for (let i = 0; i < a.length; i += 3) {
      pos.push(a[i], a[i + 1], a[i + 2]);
      // Faces du dessus un peu plus claires, dessous plus sombres : relief sans lumière.
      const shade = n[i + 1] > 0.5 ? 1.12 : n[i + 1] < -0.5 ? 0.7 : n[i + 2] !== 0 ? 1 : 0.85;
      col.push(Math.min(1, p.c[0] * shade), Math.min(1, p.c[1] * shade), Math.min(1, p.c[2] * shade));
    }
    for (const i of box.index.array) idx.push(base + i);
    box.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return { geo, pixels: px };
}

export class TrialFX {
  /** @param opts { scene, world: () => World, blockEntities: () => BlockEntities, particles } */
  constructor({ scene, world, blockEntities, particles }) {
    this.scene = scene;
    this.world = world;
    this.blockEntities = blockEntities;
    this.particles = particles;
    this.sites = new Map(); // "x,y,z" → { kind, mini, mob, glow, emit }
    this.comets = [];
    this.unlocks = [];
    this.timer = 0;
    this.time = 0;
    this.keys = { normal: keyVoxels(false), funeste: keyVoxels(true) };
    // Même programme que les objets au sol (sommets colorés) et que l'éclair d'explosion : préchauffés.
    this.keyMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.glowGeo = new THREE.BoxGeometry(1, 1, 1);
  }

  get pool() { return this.particles?.pool ?? null; }

  sq(x, y, z, vx, vy, vz, life, size, c, { alpha = 1, shape = SHAPE.SQUARE, grav = 0, drag = 1, flags = FLAG.FADE | FLAG.SHRINK, grow = 0 } = {}) {
    this.pool?.spawn(x, y, z, vx, vy, vz, life, size * SIZE, c[0], c[1], c[2], alpha, shape, grav, drag, flags, grow);
  }

  // --- Sites (générateurs et coffres-forts proches) ---------------------------------------------------

  scan(center) {
    const bes = this.blockEntities?.();
    const w = this.world?.();
    const seen = new Set();
    if (bes && w) {
      for (const [k, be] of bes.map) {
        if (be.type !== 'generateur' && be.type !== 'epreuve' && be.type !== 'coffre_fort') continue;
        const [x, y, z] = k.split(',').map(Number);
        if (Math.abs(center.x - x) > RANGE || Math.abs(center.y - y) > RANGE || Math.abs(center.z - z) > RANGE) continue;
        const def = BLOCK_DEFS[w.getBlock(x, y, z)];
        if (!['generateur_creatures', 'generateur_epreuves', 'coffre_fort'].includes(def?.key)) continue;
        seen.add(k);
        let s = this.sites.get(k);
        if (!s) { s = { x, y, z, kind: be.type, emit: Math.random() * 0.2 }; this.sites.set(k, s); }
        s.be = be;
        s.state = def.state;
        this.syncMini(s);
        this.syncGlow(s);
      }
    }
    for (const [k, s] of this.sites) if (!seen.has(k)) { this.drop(s); this.sites.delete(k); }
  }

  /** Créature miniature dans la cage (pas au repos, ni dans un coffre-fort). */
  syncMini(s) {
    const want = s.kind !== 'coffre_fort' && s.be.mob && !(s.kind === 'epreuve' && s.state?.etat === 'repos') ? s.be.mob : null;
    if (s.mob === want) return;
    if (s.mini) { this.scene.remove(s.mini.group); s.mini = null; }
    s.mob = want;
    if (!want) return;
    let m;
    try { m = buildModel(want); } catch { return; }
    const box = new THREE.Box3().setFromObject(m.group);
    const size = box.getSize(new THREE.Vector3());
    const k = (s.kind === 'epreuve' ? 0.44 : 0.5) / Math.max(size.x, size.y, size.z, 0.3);
    m.group.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const holder = new THREE.Group();
    m.group.scale.setScalar(k);
    m.group.position.y = -box.min.y * k;
    holder.add(m.group);
    const cy = s.kind === 'epreuve' ? 6.8 / 16 : 2.4 / 16;
    holder.position.set(s.x + 0.5, s.y + cy, s.z + 0.5);
    s.mini = { group: holder, model: m, pop: 0, height: size.y * k, base: cy };
    this.scene.add(holder);
  }

  /** Lueur de la porte du coffre-fort ouvert (plaque translucide devant la porte). */
  syncGlow(s) {
    const open = s.kind === 'coffre_fort' && s.state?.etat === 'ouvert';
    if (open && !s.glow) {
      const f = !!s.state.funeste;
      const mat = new THREE.MeshBasicMaterial({ color: f ? 0x7fe6ff : 0xffc860, transparent: true, opacity: 0.0, depthWrite: false, fog: false });
      const m = new THREE.Mesh(this.glowGeo, mat);
      const [nx, nz] = FACING_N[s.state.facing] ?? [0, -1];
      m.position.set(s.x + 0.5 + nx * 0.445, s.y + 8 / 16, s.z + 0.5 + nz * 0.445);
      m.scale.set(nx ? 0.02 : 10 / 16, 10 / 16, nx ? 10 / 16 : 0.02);
      s.glow = m;
      s.glowT = 0;
      this.scene.add(m);
    } else if (!open && s.glow) {
      // La porte se ferme sur un coffre vide : la lueur s'éteint doucement (voir update).
      s.glowFade = s.glowFade ?? 1;
    }
  }

  drop(s) {
    if (s.mini) this.scene.remove(s.mini.group);
    if (s.glow) { this.scene.remove(s.glow); s.glow.material.dispose(); }
  }

  // --- Événements ---------------------------------------------------------------------------------------

  tint(funeste, spawner = false) { return spawner ? TINTS.spawner : funeste ? TINTS.funeste : TINTS.normal; }

  /** Comète de carrés de `a` à `b` (arc au-dessus), puis `onEnd`. */
  comet(a, b, dur, tint, { arc = 1.2, onEnd = null, ballistic = null, trail = 3 } = {}) {
    this.comets.push({ a, b, dur, t: 0, tint, arc, onEnd, ballistic, trail });
  }

  cagePoint(e, kind) {
    return { x: e.x + 0.5, y: e.y + (kind === 'epreuve' ? 10 / 16 : 8 / 16), z: e.z + 0.5 };
  }

  /** Carré de flammes au sol qui se resserre sur (x, y, z) ; puis la créature surgit dans la fumée. */
  summon(x, y, z, tint, big = false) {
    const half = big ? 0.9 : 0.7, n = big ? 9 : 7, life = 0.55;
    for (let i = 0; i < n; i++) {
      const u = -half + (2 * half * i) / (n - 1);
      for (const [px, pz] of [[u, -half], [u, half], [-half, u], [half, u]]) {
        // Vitesse vers le centre proportionnelle à la distance : le carré garde sa forme en se resserrant.
        this.sq(x + px, y + 0.06, z + pz, -px / life, 0.4, -pz / life, life, rnd(0.07, 0.1), i % 2 ? tint.flame : tint.core, { flags: FLAG.FADE, drag: 0 });
      }
    }
    for (let i = 0; i < (big ? 26 : 18); i++) {
      const g = rnd(0.18, 0.32);
      this.sq(x + rnd(-0.35, 0.35), y + rnd(0, 1.4), z + rnd(-0.35, 0.35), rnd(-0.6, 0.6), rnd(0.8, 2), rnd(-0.6, 0.6),
        rnd(0.8, 1.4), rnd(0.12, 0.2), [g, g, g * 1.05], { alpha: 0.75, grav: -0.6, drag: 1.4, flags: FLAG.FADE, grow: 1.2 });
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this.sq(x, y + 0.3, z, Math.cos(a) * 3, rnd(1, 3), Math.sin(a) * 3, rnd(0.4, 0.7), rnd(0.05, 0.08), tint.spark, { shape: SHAPE.SQUARE, grav: 6 });
    }
  }

  /** Carré qui s'étend au sol depuis (x, y, z) (bords de `n` carrés), vitesse `v`. */
  squareWave(x, y, z, tint, v = 5, n = 16, life = 0.7) {
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * i) / (n - 1);
      for (const [px, pz] of [[u, -1], [u, 1], [-1, u], [1, u]]) {
        this.sq(x + px * 0.5, y, z + pz * 0.5, px * v, 0.2, pz * v, life, 0.12, i % 3 ? tint.flame : tint.core, { flags: FLAG.FADE, drag: 1.2 });
      }
    }
  }

  onSpawn(e) {
    const tint = this.tint(false, true);
    const a = this.cagePoint(e, 'generateur');
    this.pop(e);
    for (const s of e.spots ?? []) {
      this.comet(a, { x: s.x, y: s.y + 0.4, z: s.z }, 0.45, tint, { onEnd: () => this.summon(s.x, s.y, s.z, tint) });
    }
    this.burstCage(a, tint, 22);
  }

  onTrialStart(e) {
    const tint = this.tint(e.funeste);
    const c = this.cagePoint(e, 'epreuve');
    this.pop(e);
    this.squareWave(e.x + 0.5, e.y + 0.05, e.z + 0.5, tint, 6, 14, 0.8);
    this.squareWave(e.x + 0.5, e.y + 0.1, e.z + 0.5, tint, 3.2, 10, 0.9);
    // Colonne de carrés qui jaillit du chapeau (l'œil s'ouvre).
    for (let i = 0; i < 40; i++) {
      this.sq(e.x + 0.5 + rnd(-0.2, 0.2), e.y + 1.02, e.z + 0.5 + rnd(-0.2, 0.2), rnd(-0.3, 0.3), rnd(3, 7), rnd(-0.3, 0.3),
        rnd(0.5, 1), rnd(0.07, 0.13), i % 3 ? tint.flame : tint.core, { shape: SHAPE.SQUARE, grav: 2, drag: 1 });
    }
    this.burstCage(c, tint, 30);
  }

  onTrialSpawn(e) {
    const tint = this.tint(e.funeste);
    const a = { x: e.x + 0.5, y: e.y + 1.05, z: e.z + 0.5 };
    this.pop(e);
    this.comet(a, { x: e.sx, y: e.sy + 0.4, z: e.sz }, 0.55, tint, { arc: 1.8, onEnd: () => this.summon(e.sx, e.sy, e.sz, tint, true) });
  }

  onTrialWon(e) {
    const tint = this.tint(e.funeste);
    const gold = [1, 0.84, 0.3];
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(0.5, 3);
      this.sq(e.x + 0.5, e.y + 1.05, e.z + 0.5, Math.cos(a) * r, rnd(4, 9), Math.sin(a) * r, rnd(0.8, 1.6), rnd(0.07, 0.13),
        i % 4 === 0 ? gold : i % 2 ? tint.flame : tint.core, { shape: SHAPE.SQUARE, grav: 9, drag: 0.4 });
    }
    // Trois carrés dorés qui s'élèvent en s'élargissant.
    for (let k = 0; k < 3; k++) {
      const n = 8, y = e.y + 1.1 + k * 0.25, v = 1.6 + k * 0.9;
      for (let i = 0; i < n; i++) {
        const u = -1 + (2 * i) / (n - 1);
        for (const [px, pz] of [[u, -1], [u, 1], [-1, u], [1, u]]) {
          this.sq(e.x + 0.5 + px * 0.3, y, e.z + 0.5 + pz * 0.3, px * v, 1.4 + k * 0.6, pz * v, 1.1, 0.09, gold, { shape: SHAPE.SQUARE, flags: FLAG.FADE, drag: 0.8 });
        }
      }
    }
  }

  onTrialEject(e) {
    const tint = this.tint(e.funeste);
    const p0 = { x: e.x + 0.5, y: e.y + 1.05, z: e.z + 0.5 };
    const col = e.key ? { flame: [1, 0.8, 0.3], core: [1, 0.95, 0.6], spark: [1, 1, 0.8] } : tint;
    this.comet(p0, null, 0.7, col, { ballistic: { vx: e.vx, vy: e.vy, vz: e.vz }, trail: e.key ? 5 : 2 });
    for (let i = 0; i < (e.key ? 24 : 10); i++) {
      this.sq(p0.x, p0.y, p0.z, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), rnd(0.4, 0.8), rnd(0.05, 0.09), i % 2 ? col.core : col.flame, { shape: SHAPE.SQUARE, grav: 6 });
    }
  }

  onTrialRest(e) {
    for (let i = 0; i < 24; i++) {
      const g = rnd(0.2, 0.34);
      this.sq(e.x + 0.5 + rnd(-0.3, 0.3), e.y + 1 + rnd(0, 0.3), e.z + 0.5 + rnd(-0.3, 0.3), rnd(-0.2, 0.2), rnd(0.6, 1.4), rnd(-0.2, 0.2),
        rnd(1.2, 2), rnd(0.1, 0.16), [g, g, g], { alpha: 0.7, grav: -0.3, drag: 0.8, flags: FLAG.FADE, grow: 1 });
    }
  }

  onWake(e) {
    this.squareWave(e.x + 0.5, e.y + 0.05, e.z + 0.5, TINTS.normal, 2.2, 8, 0.6);
  }

  onEgg(e) {
    const s = this.sites.get(`${e.x},${e.y},${e.z}`);
    if (s) s.mob = null; // reconstruite au prochain passage avec la nouvelle espèce
    this.timer = 0;
    const c = this.cagePoint(e, 'generateur');
    this.burstCage(c, TINTS.spawner, 30);
    this.squareWave(e.x + 0.5, e.y + 0.05, e.z + 0.5, TINTS.spawner, 3, 10, 0.6);
  }

  /** Gerbe de carrés qui s'échappe de la cage entre les barreaux. */
  burstCage(c, tint, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(1.2, 3.4);
      this.sq(c.x, c.y, c.z, Math.cos(a) * r, rnd(-0.5, 2.5), Math.sin(a) * r, rnd(0.35, 0.7), rnd(0.05, 0.1), i % 3 ? tint.flame : tint.core, { shape: SHAPE.SQUARE, grav: 3, drag: 1.4 });
    }
  }

  /** La miniature bondit (apparition, œuf). */
  pop(e) {
    const s = this.sites.get(`${e.x},${e.y},${e.z}`);
    if (s?.mini) s.mini.pop = 1;
  }

  // --- Coffre-fort ---------------------------------------------------------------------------------------

  doorFrame(e) {
    const [nx, nz] = FACING_N[e.facing] ?? [0, -1];
    const c = { x: e.x + 0.5 + nx * 0.5, y: e.y + 0.47, z: e.z + 0.5 + nz * 0.5 };
    return { nx, nz, c, tx: -nz, tz: nx }; // t : le long de la porte
  }

  onUnlock(e) {
    const f = !!e.funeste;
    const { geo, pixels } = this.keys[f ? 'funeste' : 'normal'];
    const fr = this.doorFrame(e);
    const outer = new THREE.Group();
    const roll = new THREE.Group();
    const mesh = new THREE.Mesh(geo, this.keyMat);
    roll.add(mesh);
    outer.add(roll);
    // +x de la clé vers l'intérieur du coffre-fort (−normale).
    const yaw = Math.atan2(fr.nz, -fr.nx);
    outer.rotation.y = yaw;
    outer.position.set(fr.c.x + fr.nx * 0.7, fr.c.y, fr.c.z + fr.nz * 0.7);
    outer.scale.setScalar(0.001);
    this.scene.add(outer);
    this.unlocks.push({ e, f, fr, outer, roll, pixels, yaw, t: 0, clicked: false, burst: false });
  }

  stepUnlock(u, dt) {
    u.t += dt;
    const { fr, outer, roll } = u;
    const t = u.t;
    const tint = this.tint(u.f);
    const ease = (x) => 1 - (1 - x) ** 3;
    if (t < UNLOCK.appear) {
      // Arrive de côté en tournoyant, face au joueur, puis s'aligne sur la serrure.
      const k = ease(t / UNLOCK.appear);
      outer.scale.setScalar(Math.max(0.001, k * 1.15));
      outer.rotation.y = u.yaw + (1 - k) * Math.PI * 3;
      const side = (1 - k) * 0.7;
      outer.position.set(fr.c.x + fr.nx * 0.7 + fr.tx * side, fr.c.y + (1 - k) * 0.5, fr.c.z + fr.nz * 0.7 + fr.tz * side);
      if (Math.random() < 0.7) this.sq(outer.position.x + rnd(-0.2, 0.2), outer.position.y + rnd(-0.2, 0.2), outer.position.z + rnd(-0.2, 0.2), 0, rnd(0.2, 0.8), 0, 0.5, 0.06, tint.spark, { shape: SHAPE.SQUARE });
    } else if (t < UNLOCK.insert) {
      const k = ease((t - UNLOCK.appear) / (UNLOCK.insert - UNLOCK.appear));
      outer.scale.setScalar(1.15 - 0.15 * k);
      outer.rotation.y = u.yaw;
      // Glisse jusqu'à la serrure : la tige disparaît dans la porte, l'anneau reste dehors.
      const d = 0.7 - 0.62 * k;
      outer.position.set(fr.c.x + fr.nx * d, fr.c.y, fr.c.z + fr.nz * d);
    } else if (t < UNLOCK.turn) {
      const k = ease((t - UNLOCK.insert) / (UNLOCK.turn - UNLOCK.insert));
      roll.rotation.x = -k * Math.PI / 2;
      if (!u.clicked && k > 0.9) {
        u.clicked = true;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          this.sq(fr.c.x + fr.nx * 0.05, fr.c.y, fr.c.z + fr.nz * 0.05, Math.cos(a) * 1.6 * fr.tx + fr.nx * 0.8, Math.sin(a) * 1.6, Math.cos(a) * 1.6 * fr.tz + fr.nz * 0.8, 0.35, 0.05, tint.spark, { shape: SHAPE.SQUARE, drag: 2 });
        }
      }
    } else if (!u.burst) {
      u.burst = true;
      this.scene.remove(outer);
      // La clé éclate en ses pixels.
      outer.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      for (const p of u.pixels) {
        v.set(p.wx, p.wy, 0).applyMatrix4(roll.matrixWorld);
        const dx = v.x - fr.c.x, dy = v.y - fr.c.y, dz = v.z - fr.c.z;
        this.sq(v.x, v.y, v.z, dx * 6 + fr.nx * rnd(1, 2.5), dy * 6 + rnd(0.5, 2.5), dz * 6 + fr.nz * rnd(1, 2.5), rnd(0.6, 1.1), 1 / 32 * 1.3, p.c, { grav: 10, drag: 0.6, flags: FLAG.SHRINK | FLAG.COLLIDE });
      }
      // Rayons carrés en éventail depuis les jointures de la porte.
      for (let i = 0; i < 48; i++) {
        const side = rnd(-1, 1), up = rnd(-1, 1);
        const sp = rnd(2, 5);
        this.sq(fr.c.x + fr.tx * side * 0.35 + fr.nx * 0.05, fr.c.y + up * 0.35, fr.c.z + fr.tz * side * 0.35 + fr.nz * 0.05,
          fr.nx * sp + fr.tx * side * 1.5, up * 1.5 + 0.4, fr.nz * sp + fr.tz * side * 1.5, rnd(0.4, 0.8), rnd(0.06, 0.12), i % 3 ? tint.core : tint.spark, { shape: SHAPE.SQUARE, drag: 1.6 });
      }
      this.squareWave(fr.c.x + fr.nx * 0.6, u.e.y + 0.05, fr.c.z + fr.nz * 0.6, tint, 3.4, 10, 0.7);
    }
    return t < UNLOCK.end;
  }

  onVaultEject(e) {
    const tint = this.tint(e.funeste);
    const fr = this.doorFrame(e);
    const p0 = { x: fr.c.x + fr.nx * 0.05, y: e.y + 0.55, z: fr.c.z + fr.nz * 0.05 };
    this.comet(p0, null, 0.5, tint, { ballistic: { vx: e.vx, vy: e.vy, vz: e.vz }, trail: 3 });
    for (let i = 0; i < 16; i++) {
      this.sq(p0.x, p0.y, p0.z, fr.nx * rnd(1, 3) + fr.tx * rnd(-1.5, 1.5), rnd(0, 2.5), fr.nz * rnd(1, 3) + fr.tz * rnd(-1.5, 1.5), rnd(0.3, 0.6), rnd(0.05, 0.09), i % 2 ? tint.core : tint.spark, { shape: SHAPE.SQUARE, drag: 2 });
    }
    const s = this.sites.get(`${e.x},${e.y},${e.z}`);
    if (s) s.glowT = 0.2; // la porte flamboie à chaque objet
  }

  onLocked(e) {
    const fr = this.doorFrame(e);
    const o = { x: fr.c.x + fr.nx * 0.06, y: fr.c.y, z: fr.c.z + fr.nz * 0.06 };
    if (e.empty) {
      for (let i = 0; i < 10; i++) {
        const g = rnd(0.35, 0.5);
        this.sq(o.x + fr.tx * rnd(-0.3, 0.3), o.y + rnd(-0.3, 0.3), o.z + fr.tz * rnd(-0.3, 0.3), fr.nx * 0.4, rnd(0.1, 0.5), fr.nz * 0.4, rnd(0.7, 1.1), rnd(0.06, 0.1), [g, g, g], { alpha: 0.7, flags: FLAG.FADE, grow: 0.8 });
      }
      return;
    }
    // Croix rouge de carrés sur la serrure : refusé.
    const red = [0.95, 0.2, 0.16], dark = [0.55, 0.08, 0.06];
    for (let i = -3; i <= 3; i++) {
      for (const sgn of [1, -1]) {
        const d = i * 0.055;
        this.sq(o.x + fr.tx * d, o.y + d * sgn, o.z + fr.tz * d, fr.nx * 0.3, 0, fr.nz * 0.3, 0.6, 0.065, Math.abs(i) === 3 ? dark : red, { flags: FLAG.FADE, drag: 3 });
      }
    }
  }

  onVaultEmpty(e) {
    const s = this.sites.get(`${e.x},${e.y},${e.z}`);
    if (s) s.glowFade = 1;
    this.onLocked({ ...e, empty: true });
  }

  // --- Image -----------------------------------------------------------------------------------------------

  update(dt, center) {
    this.time += dt;
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = SCAN_EVERY; this.scan(center); }
    for (const s of this.sites.values()) this.ambient(s, dt);
    this.comets = this.comets.filter((c) => this.stepComet(c, dt));
    this.unlocks = this.unlocks.filter((u) => this.stepUnlock(u, dt));
  }

  stepComet(c, dt) {
    c.t += dt;
    const k = Math.min(1, c.t / c.dur);
    let x, y, z;
    if (c.ballistic) {
      const t = c.t;
      x = c.a.x + c.ballistic.vx * t; y = c.a.y + c.ballistic.vy * t - 0.5 * ITEM_GRAVITY * 0.5 * t * t; z = c.a.z + c.ballistic.vz * t;
    } else {
      const e = k * k * (3 - 2 * k);
      x = c.a.x + (c.b.x - c.a.x) * e; z = c.a.z + (c.b.z - c.a.z) * e;
      y = c.a.y + (c.b.y - c.a.y) * e + Math.sin(Math.PI * e) * c.arc;
    }
    for (let i = 0; i < c.trail + 2; i++) {
      this.sq(x + rnd(-0.06, 0.06), y + rnd(-0.06, 0.06), z + rnd(-0.06, 0.06), rnd(-0.3, 0.3), rnd(-0.2, 0.4), rnd(-0.3, 0.3), rnd(0.25, 0.5), rnd(0.06, 0.11), i % 2 ? c.tint.flame : c.tint.core, { flags: FLAG.FADE | FLAG.SHRINK });
    }
    this.sq(x, y, z, 0, 0, 0, 0.1, 0.17, c.tint.spark, { flags: FLAG.FADE });
    this.sq(x, y, z, 0, 0, 0, 0.16, 0.1, c.tint.core, { flags: FLAG.FADE });
    if (k >= 1) { c.onEnd?.(); return false; }
    return true;
  }

  /** Flammes et lueurs permanentes, miniature qui tourne. */
  ambient(s, dt) {
    const be = s.be;
    if (s.mini) {
      const m = s.mini;
      const charge = s.kind === 'generateur' ? (be.near ? be.charge ?? 0 : 0) : s.state?.etat === 'actif' ? 0.6 : 0.05;
      m.group.rotation.y += dt * (0.9 + charge * 9);
      m.pop = Math.max(0, m.pop - dt * 3);
      const k = 1 + Math.sin(m.pop * Math.PI) * 0.35;
      m.group.scale.setScalar(k);
      m.group.position.y = s.y + m.base + Math.sin(this.time * 2 + s.x) * 0.02 + m.pop * 0.08;
    }
    if (s.glow) {
      if (s.glowFade !== undefined) {
        s.glowFade -= dt * 0.8;
        s.glow.material.opacity = Math.max(0, s.glowFade) * 0.22;
        if (s.glowFade <= 0) { this.scene.remove(s.glow); s.glow.material.dispose(); s.glow = null; s.glowFade = undefined; }
      } else {
        s.glowT = Math.max(0, (s.glowT ?? 0) - dt * 1.5);
        s.glow.material.opacity = 0.16 + 0.07 * Math.sin(this.time * 5) + Math.min(0.2, s.glowT);
      }
    }
    s.emit -= dt;
    if (s.emit > 0) return;
    if (s.kind === 'generateur') {
      if (!be.near) { s.emit = 0.6; return; }
      const charge = be.charge ?? 0;
      s.emit = 0.06 - charge * 0.04;
      const t = TINTS.spawner;
      this.sq(s.x + 0.5 + rnd(-0.32, 0.32), s.y + 0.15, s.z + 0.5 + rnd(-0.32, 0.32), 0, rnd(0.5, 1.2) + charge * 1.5, 0, rnd(0.4, 0.8), rnd(0.07, 0.12), Math.random() < 0.5 ? t.flame : t.core, { flags: FLAG.FADE | FLAG.SHRINK });
      if (Math.random() < 0.35) {
        const g = rnd(0.12, 0.22);
        this.sq(s.x + 0.5 + rnd(-0.3, 0.3), s.y + 0.9, s.z + 0.5 + rnd(-0.3, 0.3), 0, rnd(0.4, 0.8), 0, rnd(0.8, 1.4), rnd(0.08, 0.12), [g, g, g], { alpha: 0.6, flags: FLAG.FADE, grow: 0.8 });
      }
    } else if (s.kind === 'epreuve') {
      const f = !!s.state?.funeste, etat = s.state?.etat;
      const t = this.tint(f);
      if (etat === 'actif') {
        s.emit = 0.05;
        // Flammes aux quatre coins du chapeau et dans la cage.
        const [ox, oz] = [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]][Math.floor(Math.random() * 4)];
        this.sq(s.x + ox, s.y + 1.02, s.z + oz, rnd(-0.1, 0.1), rnd(0.8, 1.6), rnd(-0.1, 0.1), rnd(0.35, 0.6), rnd(0.06, 0.1), Math.random() < 0.5 ? t.flame : t.core);
        if (Math.random() < 0.5) this.sq(s.x + 0.5 + rnd(-0.3, 0.3), s.y + 0.42, s.z + 0.5 + rnd(-0.3, 0.3), 0, rnd(0.4, 0.9), 0, rnd(0.3, 0.5), rnd(0.05, 0.08), t.flame);
      } else if (etat === 'veille') {
        s.emit = 0.35;
        this.sq(s.x + 0.5 + rnd(-0.4, 0.4), s.y + 0.5 + rnd(0, 0.4), s.z + 0.5 + rnd(-0.4, 0.4), 0, rnd(0.1, 0.3), 0, rnd(1, 1.6), 0.05, t.core, { alpha: 0.7, shape: SHAPE.SQUARE });
      } else {
        s.emit = 0.9;
        const g = 0.3;
        this.sq(s.x + 0.5 + rnd(-0.2, 0.2), s.y + 1.02, s.z + 0.5 + rnd(-0.2, 0.2), 0, 0.4, 0, 1.4, 0.09, [g, g, g], { alpha: 0.5, flags: FLAG.FADE, grow: 0.6 });
      }
    } else {
      // Pendant que la clé tourne, la porte reste close : ni lueur ni rayons avant l'éclat.
      if (this.unlocks.some((u) => !u.burst && u.e.x === s.x && u.e.y === s.y && u.e.z === s.z)) {
        if (s.glow) s.glow.material.opacity = 0;
        s.emit = 0.05;
        return;
      }
      const f = !!s.state?.funeste, etat = s.state?.etat, t = this.tint(f);
      const fr = this.doorFrame({ x: s.x, y: s.y, z: s.z, facing: s.state?.facing });
      if (etat === 'ferme') {
        // Reflets qui courent sur la porte : la serrure appelle sa clé.
        s.emit = 0.3;
        const side = rnd(-0.35, 0.35);
        this.sq(fr.c.x + fr.tx * side + fr.nx * 0.03, s.y + rnd(0.15, 0.85), fr.c.z + fr.tz * side + fr.nz * 0.03, fr.nx * 0.15, rnd(0.1, 0.3), fr.nz * 0.15, rnd(0.6, 1), 0.045, t.spark, { shape: SHAPE.SQUARE, alpha: 0.8 });
      } else if (etat === 'ouvert') {
        s.emit = 0.06;
        const side = rnd(-0.3, 0.3), up = rnd(-0.3, 0.3);
        this.sq(fr.c.x + fr.tx * side + fr.nx * 0.04, fr.c.y + up, fr.c.z + fr.tz * side + fr.nz * 0.04, fr.nx * rnd(0.6, 1.4), rnd(0, 0.4), fr.nz * rnd(0.6, 1.4), rnd(0.4, 0.7), rnd(0.04, 0.07), Math.random() < 0.5 ? t.core : t.spark, { shape: SHAPE.SQUARE, drag: 1 });
      } else s.emit = 1;
    }
  }

  /** Objets à préchauffer pendant le chargement : la clé en voxels, la lueur de porte. */
  warmObjects() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(this.keys.normal.geo, this.keyMat));
    g.add(new THREE.Mesh(this.glowGeo, new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0.5, depthWrite: false, fog: false })));
    return g;
  }
}

export function bindTrialFX(events, fx) {
  const offs = [
    events.on('spawner:spawn', (e) => fx.onSpawn(e)),
    events.on('spawner:egg', (e) => fx.onEgg(e)),
    events.on('trial:start', (e) => fx.onTrialStart(e)),
    events.on('trial:spawn', (e) => fx.onTrialSpawn(e)),
    events.on('trial:won', (e) => fx.onTrialWon(e)),
    events.on('trial:eject', (e) => fx.onTrialEject(e)),
    events.on('trial:rest', (e) => fx.onTrialRest(e)),
    events.on('trial:wake', (e) => fx.onWake(e)),
    events.on('vault:unlock', (e) => fx.onUnlock(e)),
    events.on('vault:eject', (e) => fx.onVaultEject(e)),
    events.on('vault:locked', (e) => fx.onLocked(e)),
    events.on('vault:empty', (e) => fx.onVaultEmpty(e)),
  ];
  return () => offs.forEach((f) => f());
}
