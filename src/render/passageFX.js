// Animations des passages (src/gameplay/passage.js), toutes en carrés.
//
//  - Perle d'évasion en vol : une perle de voxels nacrés qui tournoie, traînée de carrés turquoise.
//    Au départ, le joueur se défait en carrés aspirés vers le haut ; à l'arrivée, une colonne de carrés
//    tourne autour de lui, un carré de lumière s'étend au sol, des éclats de nacre giclent.
//  - Œil de Thémis : il s'élève en spirale vers sa cible, laisse une traînée d'or, s'arrête en
//    tournant dans un anneau de carrés, puis retombe ou éclate en ses pixels.
//  - Fruit de lyrette : même passage, en carrés lilas ; la lyrette qui pousse lâche des pétales carrés.
//  - Cristal d'Élise : au-dessus de son socle, trois cubes emboîtés tournent sur des axes différents
//    (arêtes de verre vert, cube translucide, cœur d'or) en flottant ; quand le Grand Contentieux est
//    proche, un flot de carrés va du cœur au boss. Cassé : éclair, gerbe de carrés d'or et d'émeraude,
//    éclats de verre, carré de choc qui s'étend.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { PASSAGE, CRYSTAL } from '../gameplay/passage.js';
import { MASKS_OBJETS } from '../items/iconMasks.js';
import { SHAPE, FLAG } from './particles.js';

const RANGE = 64;
const SCAN_EVERY = 0.5;
const rnd = (a, b) => a + Math.random() * (b - a);
export const TINTS = {
  perle: { a: [0.12, 0.55, 0.52], b: [0.55, 0.95, 0.86], c: [0.9, 1, 0.97] },
  lyrette: { a: [0.55, 0.32, 0.62], b: [0.85, 0.66, 0.92], c: [0.98, 0.9, 1] },
  oeil: { a: [0.85, 0.6, 0.12], b: [1, 0.84, 0.3], c: [1, 0.97, 0.75] },
  cristal: { a: [0.2, 0.75, 0.42], b: [0.62, 1, 0.72], c: [1, 0.86, 0.35] },
};

/**
 * Perle (ou œil) en voxels : boule de 6 × 6 × 6 cubes arrondie, nacre ombrée ; l'œil reçoit sur sa face
 * avant (+z) l'iris d'or et la pupille de son icône. Couleurs aux sommets.
 */
export function orbGeometry(eye = false) {
  const pos = [], col = [], idx = [];
  const s = 0.055, N = 6, c = (N - 1) / 2;
  const mask = eye ? MASKS_OBJETS.oeil_themis : null;
  const box = new THREE.BoxGeometry(s, s, s);
  const a = box.attributes.position.array, nrm = box.attributes.normal.array;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    const d = Math.hypot(i - c, j - c, k - c);
    if (d > c + 0.6) continue;
    let rgb = [0.12, 0.44, 0.42];
    const l = ((c - i) + (j - c) + (c - k) * 0.3) / (N * 1.2);
    rgb = rgb.map((v) => v * (1 + l));
    if (i === 1 && j === N - 2 && k === 1) rgb = [0.92, 1, 0.97];
    if ((i * 3 + j * 5 + k) % 7 === 0) rgb = [0.4, 0.82, 0.74];
    if (eye && k === N - 1) {
      // Face avant : iris et pupille de l'icône (échantillonnée au milieu de chaque groupe de pixels).
      const ch = mask[Math.round(((N - 1 - j) + 0.5) * 16 / N) - 1]?.[Math.round((i + 0.5) * 16 / N) - 1];
      if (ch === 'p') rgb = [0.95, 0.75, 0.25]; else if (ch === 'P') rgb = [0.7, 0.5, 0.12]; else if (ch === 'k') rgb = [0.08, 0.08, 0.1];
    }
    const base = pos.length / 3;
    for (let v = 0; v < a.length; v += 3) {
      pos.push(a[v] + (i - c) * s, a[v + 1] + (j - c) * s, a[v + 2] + (k - c) * s);
      const sh = nrm[v + 1] > 0.5 ? 1.15 : nrm[v + 1] < -0.5 ? 0.7 : 0.92;
      col.push(Math.min(1, rgb[0] * sh), Math.min(1, rgb[1] * sh), Math.min(1, rgb[2] * sh));
    }
    for (const q of box.index.array) idx.push(base + q);
  }
  box.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

export class PassageFX {
  /** @param opts { scene, world: () => World, blockEntities: () => BlockEntities, entities: () => EntityManager, particles } */
  constructor({ scene, world, blockEntities, entities, particles }) {
    this.scene = scene;
    this.world = world;
    this.blockEntities = blockEntities;
    this.entities = entities;
    this.particles = particles;
    this.time = 0;
    this.timer = 0;
    this.meshes = new Map();   // vol → mesh
    this.crystals = new Map(); // "x,y,z" → { group, outer, mid, core }
    this.orbMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.pearlGeo = orbGeometry(false);
    this.eyeGeo = orbGeometry(true);
    this.edgeMat = new THREE.MeshBasicMaterial({ color: 0x9ff7c0, fog: false });
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0xffd860, fog: false });
    this.glassMat = new THREE.MeshBasicMaterial({ color: 0x5fe08f, transparent: true, opacity: 0.38, depthWrite: false, fog: false });
    this.boxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.flashes = [];
  }

  sq(x, y, z, vx, vy, vz, life, size, c, { alpha = 1, grav = 0, drag = 1, flags = FLAG.FADE | FLAG.SHRINK, grow = 0 } = {}) {
    this.particles?.pool?.spawn(x, y, z, vx, vy, vz, life, size * 1.5, c[0], c[1], c[2], alpha, SHAPE.SQUARE, grav, drag, flags, grow);
  }

  // --- Téléportations ---------------------------------------------------------------------------------

  onTeleport(e) {
    const t = TINTS[e.kind] ?? TINTS.perle;
    const { from, to } = e;
    // Départ : le corps se défait en carrés aspirés vers le haut, en tourbillon.
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(0.2, 0.5), h = rnd(0, 1.8);
      this.sq(from.x + Math.cos(a) * r, from.y + h, from.z + Math.sin(a) * r, -Math.sin(a) * 2.2 - Math.cos(a) * 0.6, rnd(1.5, 4), Math.cos(a) * 2.2 - Math.sin(a) * 0.6,
        rnd(0.4, 0.8), rnd(0.06, 0.11), i % 3 === 0 ? t.c : i % 2 ? t.b : t.a, { drag: 1.2 });
    }
    // Arrivée : colonne de carrés en spirale montante, carré de lumière au sol, éclats.
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 8, h = (i / 90) * 2.4;
      this.sq(to.x + Math.cos(a) * 0.7, to.y + h, to.z + Math.sin(a) * 0.7, -Math.sin(a) * 1.6, 1.2, Math.cos(a) * 1.6, rnd(0.5, 0.9), 0.1, i % 2 ? t.b : t.c, { drag: 1.4 });
    }
    const n = 10, life = 0.6;
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * i) / (n - 1);
      for (const [px, pz] of [[u, -1], [u, 1], [-1, u], [1, u]]) {
        this.sq(to.x + px * 0.3, to.y + 0.05, to.z + pz * 0.3, px * 4, 0.3, pz * 4, life, 0.12, i % 2 ? t.a : t.b, { flags: FLAG.FADE, drag: 1.5 });
      }
    }
    for (let i = 0; i < 20; i++) this.sq(to.x, to.y + 1, to.z, rnd(-3, 3), rnd(1, 4), rnd(-3, 3), rnd(0.4, 0.8), rnd(0.05, 0.08), t.c, { grav: 9 });
  }

  onPearlLand(e) {
    const t = TINTS.perle;
    for (let i = 0; i < 24; i++) this.sq(e.x, e.y, e.z, rnd(-3, 3), rnd(0.5, 4), rnd(-3, 3), rnd(0.3, 0.7), rnd(0.04, 0.08), i % 2 ? t.b : t.c, { grav: 12, flags: FLAG.SHRINK | FLAG.COLLIDE });
  }

  onEyeHover(e) {
    const t = TINTS.oeil;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      this.sq(e.x + Math.cos(a) * 0.5, e.y, e.z + Math.sin(a) * 0.5, -Math.sin(a) * 2, 0, Math.cos(a) * 2, 0.9, 0.07, i % 2 ? t.b : t.c, { drag: 0.5, flags: FLAG.FADE });
    }
  }

  onEyeShatter(e) {
    const mask = MASKS_OBJETS.oeil_themis;
    const pal = { o: [0.08, 0.06, 0.05], h: [0.12, 0.44, 0.42], H: [0.16, 0.58, 0.55], D: [0.08, 0.28, 0.27], p: [0.95, 0.75, 0.25], P: [0.7, 0.5, 0.12], k: [0.08, 0.08, 0.1], w: [0.95, 1, 0.97] };
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const c = pal[mask[y][x]];
      if (!c) continue;
      const px = (x - 7.5) / 32, py = (7.5 - y) / 32;
      this.sq(e.x + px, e.y + py, e.z, px * 9 + rnd(-0.5, 0.5), py * 9 + rnd(0, 2), rnd(-1.5, 1.5), rnd(0.6, 1.1), 0.045, c, { grav: 10, drag: 0.4, flags: FLAG.SHRINK | FLAG.COLLIDE });
    }
  }

  onEyeDrop(e) {
    for (let i = 0; i < 10; i++) this.sq(e.x + rnd(-0.2, 0.2), e.y + rnd(-0.2, 0.2), e.z + rnd(-0.2, 0.2), 0, rnd(0.2, 0.6), 0, rnd(0.5, 0.9), 0.05, TINTS.oeil.c);
  }

  onGrow(e) {
    const t = TINTS.lyrette;
    for (let i = 0; i < 12; i++) this.sq(e.x + 0.5, e.y + 0.6, e.z + 0.5, rnd(-1.2, 1.2), rnd(0.5, 1.8), rnd(-1.2, 1.2), rnd(0.8, 1.4), rnd(0.05, 0.08), i % 2 ? t.b : t.c, { grav: 1.5, drag: 1.5 });
  }

  onWilt(e) {
    for (let i = 0; i < 8; i++) this.sq(e.x + 0.5 + rnd(-0.4, 0.4), e.y + 0.7, e.z + 0.5 + rnd(-0.4, 0.4), 0, rnd(-0.2, 0.2), 0, rnd(1, 1.6), 0.05, [0.4, 0.3, 0.26], { grav: 1.2 });
  }

  // --- Cristal d'Élise ------------------------------------------------------------------------------------

  buildCrystal(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x + 0.5, y + 1.25, z + 0.5);
    const outer = new THREE.Group();
    const E = 0.86, w = 0.07;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      for (const [sx, sy, sz, px, py, pz] of [[E, w, w, 0, a, b], [w, E, w, a, 0, b], [w, w, E, a, b, 0]]) {
        const m = new THREE.Mesh(this.boxGeo, this.edgeMat);
        m.scale.set(sx + w, sy + w, sz + w);
        m.position.set(px * E / 2, py * E / 2, pz * E / 2);
        outer.add(m);
      }
    }
    const mid = new THREE.Mesh(this.boxGeo, this.glassMat);
    mid.scale.setScalar(0.58);
    const core = new THREE.Mesh(this.boxGeo, this.coreMat);
    core.scale.setScalar(0.28);
    group.add(outer, mid, core);
    outer.rotation.set(0.6, 0, 0.6);
    this.scene.add(group);
    return { group, outer, mid, core, x, y, z, emit: 0 };
  }

  onExplode(e) {
    const t = TINTS.cristal;
    // Éclair : un cube de lumière qui gonfle et s'efface.
    const flash = new THREE.Mesh(this.boxGeo, new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    flash.position.set(e.x, e.y, e.z);
    this.scene.add(flash);
    this.flashes.push({ mesh: flash, t: 0 });
    for (let i = 0; i < 140; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(rnd(-1, 1)), v = rnd(3, 11);
      this.sq(e.x, e.y, e.z, Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v, rnd(0.5, 1.3), rnd(0.12, 0.3),
        i % 4 === 0 ? [1, 1, 0.9] : i % 3 === 0 ? t.c : i % 2 ? t.a : t.b, { grav: 6, drag: 0.8 });
    }
    // Éclats de verre qui retombent.
    for (let i = 0; i < 40; i++) this.sq(e.x, e.y, e.z, rnd(-4, 4), rnd(2, 7), rnd(-4, 4), rnd(1, 1.8), rnd(0.05, 0.1), [0.62, 1, 0.72], { alpha: 0.7, grav: 16, flags: FLAG.SHRINK | FLAG.COLLIDE });
    // Carré de choc au sol.
    const n = 16;
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * i) / (n - 1);
      for (const [px, pz] of [[u, -1], [u, 1], [-1, u], [1, u]]) this.sq(e.x + px * 0.5, e.y - 0.8, e.z + pz * 0.5, px * 9, 0.4, pz * 9, 0.8, 0.18, i % 2 ? t.b : t.c, { flags: FLAG.FADE, drag: 1.4 });
    }
  }

  onRefused(e) {
    const red = [0.95, 0.2, 0.16];
    for (let i = -3; i <= 3; i++) for (const s of [1, -1]) this.sq(e.x + 0.5 + i * 0.06, e.y + 0.5 + i * 0.06 * s, e.z + 0.5, 0, 0, 0, 0.6, 0.07, red, { flags: FLAG.FADE });
  }

  scan(center) {
    const bes = this.blockEntities?.(), w = this.world?.();
    const seen = new Set();
    if (bes && w) {
      for (const [k, be] of bes.map) {
        if (be.type !== 'cristal') continue;
        const [x, y, z] = k.split(',').map(Number);
        if (Math.abs(center.x - x) > RANGE || Math.abs(center.z - z) > RANGE || Math.abs(center.y - y) > RANGE) continue;
        if (BLOCK_DEFS[w.getBlock(x, y, z)]?.key !== 'cristal_elise') continue;
        seen.add(k);
        if (!this.crystals.has(k)) this.crystals.set(k, this.buildCrystal(x, y, z));
      }
    }
    for (const [k, c] of this.crystals) if (!seen.has(k)) { this.scene.remove(c.group); this.crystals.delete(k); }
  }

  // --- Image ------------------------------------------------------------------------------------------------

  update(dt, center) {
    this.time += dt;
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = SCAN_EVERY; this.scan(center); }
    // Vols : un maillage par vol, traînée.
    const live = new Set(PASSAGE.flights);
    for (const [f, m] of this.meshes) if (!live.has(f)) { this.scene.remove(m); this.meshes.delete(f); }
    for (const f of PASSAGE.flights) {
      let m = this.meshes.get(f);
      if (!m) {
        m = new THREE.Mesh(f.kind === 'oeil' ? this.eyeGeo : this.pearlGeo, this.orbMat);
        this.scene.add(m);
        this.meshes.set(f, m);
      }
      m.position.set(f.x, f.y, f.z);
      if (f.kind === 'oeil') {
        m.rotation.y += dt * (f.phase === 'vol' ? 5 : 9);
        m.scale.setScalar(1 + (f.phase === 'arret' ? 0.15 * Math.sin(this.time * 12) : 0));
        const t = TINTS.oeil;
        for (let i = 0; i < 2; i++) this.sq(f.x + rnd(-0.08, 0.08), f.y + rnd(-0.08, 0.08), f.z + rnd(-0.08, 0.08), rnd(-0.3, 0.3), rnd(-0.1, 0.3), rnd(-0.3, 0.3), rnd(0.4, 0.8), rnd(0.05, 0.09), i ? t.b : t.c);
        if (f.phase === 'arret') {
          const a = this.time * 7;
          this.sq(f.x + Math.cos(a) * 0.35, f.y, f.z + Math.sin(a) * 0.35, 0, 0.2, 0, 0.5, 0.06, TINTS.perle.b);
        }
      } else {
        m.rotation.x += dt * 9; m.rotation.y += dt * 6;
        const t = TINTS.perle;
        for (let i = 0; i < 3; i++) this.sq(f.x + rnd(-0.06, 0.06), f.y + rnd(-0.06, 0.06), f.z + rnd(-0.06, 0.06), rnd(-0.2, 0.2), rnd(-0.2, 0.2), rnd(-0.2, 0.2), rnd(0.3, 0.6), rnd(0.05, 0.09), i === 0 ? t.c : i === 1 ? t.b : t.a);
      }
    }
    this.flashes = this.flashes.filter((f) => {
      f.t += dt;
      const k = f.t / 0.4;
      f.mesh.scale.setScalar(0.6 + 4.5 * k);
      f.mesh.rotation.set(k * 2, k * 3, 0);
      f.mesh.material.opacity = Math.max(0, 0.9 * (1 - k));
      if (k < 1) return true;
      this.scene.remove(f.mesh); f.mesh.material.dispose();
      return false;
    });
    // Cristaux : trois cubes qui tournent, flot de soin vers le boss.
    const boss = this.entities?.()?.boss;
    for (const c of this.crystals.values()) {
      const tt = this.time + c.x * 0.37 + c.z * 0.21;
      c.group.position.y = c.y + 1.25 + Math.sin(tt * 1.6) * 0.15;
      c.outer.rotation.x += dt * 0.9; c.outer.rotation.y += dt * 1.3;
      c.mid.rotation.y -= dt * 1.8; c.mid.rotation.z += dt * 1.1;
      c.core.rotation.x += dt * 3; c.core.rotation.z -= dt * 2.4;
      c.core.scale.setScalar(0.28 + 0.04 * Math.sin(tt * 5));
      c.emit -= dt;
      if (c.emit <= 0) {
        c.emit = 0.18;
        const a = Math.random() * Math.PI * 2;
        this.sq(c.group.position.x + Math.cos(a) * 0.5, c.group.position.y, c.group.position.z + Math.sin(a) * 0.5, 0, rnd(0.2, 0.5), 0, rnd(0.7, 1.2), 0.05, Math.random() < 0.5 ? TINTS.cristal.b : TINTS.cristal.c, { alpha: 0.85 });
      }
      if (boss && !boss.dead && boss.hp < boss.maxHp) {
        const bx = boss.position.x, by = boss.position.y + (boss.base?.height ?? 2) * 0.6, bz = boss.position.z;
        const sx = c.group.position.x, sy = c.group.position.y, sz = c.group.position.z;
        const d = Math.hypot(bx - sx, by - sy, bz - sz);
        if (d < CRYSTAL.healRange) {
          const v = 14, life = d / v;
          for (let i = 0; i < 5; i++) {
            const o = Math.random();
            this.sq(sx + (bx - sx) * o * 0.15 + rnd(-0.08, 0.08), sy + (by - sy) * o * 0.15 + rnd(-0.08, 0.08), sz + (bz - sz) * o * 0.15 + rnd(-0.08, 0.08), ((bx - sx) / d) * v, ((by - sy) / d) * v, ((bz - sz) / d) * v,
              life * (1 - o * 0.15), rnd(0.1, 0.17), i === 0 ? TINTS.cristal.c : TINTS.cristal.b, { drag: 0, flags: 0 });
          }
        }
      }
    }
  }

  /** Objets à préchauffer pendant le chargement : la perle, l'œil, le cristal. */
  warmObjects() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(this.pearlGeo, this.orbMat), new THREE.Mesh(this.boxGeo, this.edgeMat), new THREE.Mesh(this.boxGeo, this.glassMat));
    return g;
  }
}

export function bindPassageFX(events, fx) {
  const offs = [
    events.on('passage:teleport', (e) => fx.onTeleport(e)),
    events.on('pearl:land', (e) => fx.onPearlLand(e)),
    events.on('eye:hover', (e) => fx.onEyeHover(e)),
    events.on('eye:shatter', (e) => fx.onEyeShatter(e)),
    events.on('eye:drop', (e) => fx.onEyeDrop(e)),
    events.on('lyrette:grow', (e) => fx.onGrow(e)),
    events.on('lyrette:wilt', (e) => fx.onWilt(e)),
    events.on('crystal:explode', (e) => fx.onExplode(e)),
    events.on('crystal:refused', (e) => fx.onRefused(e)),
  ];
  return () => offs.forEach((f) => f());
}
