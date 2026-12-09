// Bannières à motifs posées : la toile du bloc (couleur unie, dessinée par le mailleur) reçoit devant et
// derrière une étoffe de 14 × 26 pixels carrés où sont tissées les couches (src/items/bannerPatterns.js).
//
// Pose d'une bannière à motifs : la dernière couche se tisse sous nos yeux, ligne après ligne, de haut en bas.
// Une navette carrée file d'une lisière à l'autre en tirant son fil de la couleur du motif ; chaque passe
// est tassée (la toile frémit), des brins carrés s'envolent ; à la dernière ligne, la toile se gonfle et une
// gerbe de carrés teints jaillit des bords.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { composeBanner, bannerSig, BANNER_W, BANNER_H, DYE_HEX, hexRGB } from '../items/bannerPatterns.js';
import { SHAPE, FLAG } from './particles.js';

const RANGE = 48;
const SCAN_EVERY = 0.4;
/** Durée du tissage (s) et de la gerbe finale. */
export const WEAVE = { rows: 1.7, burst: 0.35, end: 2.3 };
const ROT = { n: 0, e: -Math.PI / 2, s: Math.PI, w: Math.PI / 2 };

/** Rectangle de la toile dans le bloc (en 1/16, décrit pour `facing = n`) : x0, y0, largeur, hauteur, z avant, z arrière. */
export function clothRect(state) {
  return state?.mur ? { x0: 1, y0: -12, w: 14, h: 26, zf: 14.5, zb: 15.5 } : { x0: 1, y0: 3, w: 14, h: 25, zf: 6.25, zb: 7.25 };
}

/** Rangées déjà tissées à l'instant `t` du tissage (0..BANNER_H). */
export function rowsAt(t) {
  return Math.max(0, Math.min(BANNER_H, Math.floor((t / WEAVE.rows) * BANNER_H)));
}

export class BannerCloth {
  /** @param opts { scene, world: () => World, blockEntities: () => BlockEntities, cycle, particles } */
  constructor({ scene, world, blockEntities, cycle = null, particles = null }) {
    this.scene = scene;
    this.world = world;
    this.blockEntities = blockEntities;
    this.cycle = cycle;
    this.particles = particles;
    this.cloths = new Map();  // "x,y,z" → { group, tex, mat, sig, weave }
    this.timer = SCAN_EVERY;
    this.geo = new THREE.PlaneGeometry(1, 1);
    this.shuttleGeo = new THREE.BoxGeometry(3 / 16, 1.2 / 16, 1.2 / 16);
    this.threadGeo = new THREE.BoxGeometry(1, 0.35 / 16, 0.35 / 16);
  }

  lightAt(w, x, y, z) {
    if (!w?.getSkyLight) return 1;
    const day = this.cycle ? 0.25 + 0.75 * this.cycle.daylight : 1;
    return Math.max(0.12, Math.max((w.getSkyLight(x, y, z) / 15) * day, w.getBlockLight(x, y, z) / 15));
  }

  /** Remplit la texture de la toile (toutes les couches, la dernière jusqu'à la rangée `rows`). */
  paint(c, rows = BANNER_H) {
    const pix = composeBanner(c.base, c.layers, { reveal: rows / BANNER_H });
    const d = c.tex.image.data;
    // Ligne 0 d'une DataTexture = bas de l'image.
    for (let y = 0; y < BANNER_H; y++) d.set(pix.subarray(y * BANNER_W * 4, (y + 1) * BANNER_W * 4), (BANNER_H - 1 - y) * BANNER_W * 4);
    c.tex.needsUpdate = true;
    c.rows = rows;
  }

  build(x, y, z, num, be) {
    const def = BLOCK_DEFS[num];
    const r = clothRect(def.state);
    const group = new THREE.Group();
    group.position.set(x + 0.5, y, z + 0.5);
    group.rotation.y = ROT[def.state?.facing ?? 'n'] ?? 0;
    const tex = new THREE.DataTexture(new Uint8Array(BANNER_W * BANNER_H * 4), BANNER_W, BANNER_H, THREE.RGBAFormat);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    // Même programme que les objets plats au sol (carte + alphaTest) : rien à compiler en jeu.
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.FrontSide });
    const cloth = new THREE.Group();          // pivot en haut de la toile (frémissement)
    cloth.position.set((r.x0 + r.w / 2) / 16 - 0.5, (r.y0 + r.h) / 16, 0);
    group.add(cloth);
    const w = r.w / 16, h = r.h / 16;
    const front = new THREE.Mesh(this.geo, mat);
    front.scale.set(w, h, 1);
    front.position.set(0, -h / 2, r.zf / 16 - 0.5 - 0.002);
    front.rotation.y = Math.PI;               // regarde −Z, comme la face avant du bloc
    const back = new THREE.Mesh(this.geo, mat);
    back.scale.set(w, h, 1);
    back.position.set(0, -h / 2, r.zb / 16 - 0.5 + 0.002);
    cloth.add(front, back);
    this.scene?.add(group);
    const c = { x, y, z, num, group, cloth, front, back, zf: front.position.z, zb: back.position.z, tex, mat, w, h, r, base: def.colors?.side ?? '#eeeeea', layers: be.banner, sig: '', weave: null, light: 1 };
    c.sig = bannerSig(def.key, be.banner);
    this.paint(c);
    return c;
  }

  dispose(k, c) {
    c.group.removeFromParent();
    c.tex.dispose();
    c.mat.dispose();
    c.weave?.shuttleMat?.dispose();
    c.weave?.threadMat?.dispose();
    this.cloths.delete(k);
  }

  /** Recherche les bannières à motifs proches ; crée, met à jour ou retire leurs toiles. */
  scan(eye) {
    const w = this.world?.(), bes = this.blockEntities?.();
    const seen = new Set();
    if (w && bes && eye) {
      for (const [k, be] of bes.map) {
        if (be.type !== 'banniere' || !be.banner?.length) continue;
        const [x, y, z] = k.split(',').map(Number);
        if (Math.abs(x - eye.x) > RANGE || Math.abs(z - eye.z) > RANGE || Math.abs(y - eye.y) > RANGE) continue;
        const num = w.getBlock(x, y, z);
        if (BLOCK_DEFS[num]?.model !== 'banner') continue;
        seen.add(k);
        let c = this.cloths.get(k);
        if (c && (c.num !== num || c.sig !== bannerSig(BLOCK_DEFS[num].key, be.banner))) { this.dispose(k, c); c = null; }
        if (!c) { c = this.build(x, y, z, num, be); this.cloths.set(k, c); c.light = this.lightAt(w, x, y, z); }
        c.lightTarget = this.lightAt(w, x, y, z);
      }
    }
    for (const [k, c] of this.cloths) if (!seen.has(k)) this.dispose(k, c);
  }

  /** Bannière à motifs posée : la dernière couche se tisse. */
  onPlace(e) {
    this.scan({ x: e.x, y: e.y, z: e.z });
    const c = this.cloths.get(`${e.x},${e.y},${e.z}`);
    if (!c) return null;
    const last = c.layers[c.layers.length - 1];
    const color = new THREE.Color(DYE_HEX[last.c] ?? '#ffffff');
    // Couleurs pleines (programme déjà préparé), assombries à la main selon la lumière du lieu.
    const shuttleMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9a6a3a).multiplyScalar(c.light), fog: false });
    const threadMat = new THREE.MeshBasicMaterial({ color: color.multiplyScalar(c.light), fog: false });
    const shuttle = new THREE.Mesh(this.shuttleGeo, shuttleMat);
    const thread = new THREE.Mesh(this.threadGeo, threadMat);
    c.cloth.add(shuttle, thread);
    c.weave = { t: 0, shuttle, thread, shuttleMat, threadMat, rgb: hexRGB(DYE_HEX[last.c] ?? '#ffffff'), lastRow: 0, burst: false };
    this.paint(c, 0);
    return c;
  }

  /** Une passe de navette : brins carrés qui s'échappent de la rangée tassée. */
  fibers(c, row, n = 3) {
    const pool = this.particles?.pool;
    if (!pool) return;
    const [r, g, b] = c.weave.rgb.map((v) => (v / 255) * c.light);
    for (let i = 0; i < n; i++) {
      const p = this.worldPoint(c, (Math.random() - 0.5) * c.w, -(row / BANNER_H) * c.h, Math.random() < 0.5 ? c.zf - 0.03 : c.zb + 0.03);
      pool.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * 0.8, 0.4 + Math.random() * 0.6, (Math.random() - 0.5) * 0.8,
        0.5 + Math.random() * 0.5, 0.025 + Math.random() * 0.025, r, g, b, 1, SHAPE.SQUARE, 1.5, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Fin du tissage : gerbe de carrés teints depuis les lisières, quelques éclats lumineux. */
  burst(c) {
    const pool = this.particles?.pool;
    if (!pool) return;
    const [r, g, b] = c.weave.rgb.map((v) => v / 255);
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1;
      const v = Math.random();
      const p = this.worldPoint(c, side * c.w / 2, -v * c.h, (c.zf + c.zb) / 2 + (Math.random() - 0.5) * 0.06);
      const out = this.worldDir(c, side * (1.2 + Math.random() * 1.6), 0.8 + Math.random() * 1.8, (Math.random() - 0.5) * 1.6);
      const k = 0.8 + Math.random() * 0.35;
      pool.spawn(p.x, p.y, p.z, out.x, out.y, out.z, 0.7 + Math.random() * 0.6, 0.04 + Math.random() * 0.05,
        Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k), 1, i % 7 ? SHAPE.SQUARE : SHAPE.GLOW, 5, 0.9, FLAG.FADE | FLAG.SHRINK);
    }
  }

  worldPoint(c, lx, ly, lz) {
    return c.cloth.localToWorld(new THREE.Vector3(lx, ly, lz));
  }

  worldDir(c, dx, dy, dz) {
    return new THREE.Vector3(dx, dy, dz).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.group.rotation.y);
  }

  update(dt, eye) {
    this.timer += dt;
    if (this.timer >= SCAN_EVERY) { this.timer = 0; this.scan(eye); }
    for (const c of this.cloths.values()) {
      c.light += ((c.lightTarget ?? c.light) - c.light) * Math.min(1, dt * 4);
      c.mat.color.setScalar(c.light);
      const wv = c.weave;
      if (!wv) continue;
      wv.t += dt;
      const rows = rowsAt(wv.t);
      if (rows !== c.rows) {
        this.paint(c, rows);
        if (rows > wv.lastRow) { this.fibers(c, rows, 2 + (rows % 3)); wv.lastRow = rows; }
      }
      // Navette : un aller ou un retour par rangée, à hauteur de la rangée en cours.
      const f = (wv.t / WEAVE.rows) * BANNER_H;
      const row = Math.min(BANNER_H - 1, Math.floor(f)), u = f - Math.floor(f);
      const dir = row % 2 ? -1 : 1;
      const sx = dir * (u - 0.5) * (c.w + 0.12);
      const sy = -((row + 0.5) / BANNER_H) * c.h;
      const weaving = wv.t < WEAVE.rows;
      wv.shuttle.visible = wv.thread.visible = weaving;
      wv.shuttle.position.set(sx, sy, c.zf - 0.04);
      wv.shuttle.rotation.z = Math.sin(wv.t * 40) * 0.08;
      // Fil tiré derrière la navette, de la lisière de départ jusqu'à elle.
      const from = -dir * (c.w / 2), len = Math.max(0.001, Math.abs(sx - from));
      wv.thread.scale.x = len;
      wv.thread.position.set((sx + from) / 2, sy, c.zf - 0.02);
      // Tassement à chaque rangée (la toile frémit), puis gonflement final.
      const beat = Math.exp(-u * 9) * (weaving ? 0.025 : 0);
      let swell = 0;
      if (!weaving) {
        const k = (wv.t - WEAVE.rows) / (WEAVE.end - WEAVE.rows);
        swell = Math.sin(Math.min(1, k) * Math.PI) * 0.12;
        if (!wv.burst) { wv.burst = true; this.burst(c); }
      }
      // L'étoffe se décolle de la toile du bloc (jamais vers l'intérieur : elle resterait cachée dedans).
      const puff = beat + swell * 0.5;
      c.front.position.z = c.zf - puff;
      c.back.position.z = c.zb + puff;
      c.cloth.scale.set(1 + swell * 0.25, 1 + swell * 0.06, 1);
      if (wv.t >= WEAVE.end) {
        c.cloth.remove(wv.shuttle, wv.thread);
        wv.shuttleMat.dispose(); wv.threadMat.dispose();
        c.front.position.z = c.zf; c.back.position.z = c.zb; c.cloth.scale.set(1, 1, 1);
        c.weave = null;
        if (c.rows !== BANNER_H) this.paint(c);
      }
    }
  }

  get count() { return this.cloths.size; }
}

export function bindBannerCloth(events, cloth) {
  const offs = [events.on('banner:place', (e) => cloth.onPlace(e))];
  return () => offs.forEach((f) => f());
}
