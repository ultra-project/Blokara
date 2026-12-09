// Table d'enchantement vivante.
//
// Au-dessus de chaque table proche flotte un livre en cubes (couverture de cuir clouée d'or, pages
// couvertes d'écriture) qui respire, se tourne vers le joueur et s'ouvre quand il approche ; ses
// pages tournent toutes seules. Sous lui, un sceau carré de runes tourne au ras de la table, et des
// runes s'échappent des bibliothèques autour pour plonger dans le livre en décrivant un arc.
//
// Quand un enchantement est accompli (événement player:enchant), la table entre en transe :
//  1. Appel (0,55 s) : les runes affluent de toute part, les pages s'emballent, le sceau accélère
//     et grandit, le halo se gonfle.
//  2. Libération : éclair, colonne de lumière carrée qui jaillit vers le ciel, deux ondes de choc
//     carrées qui balaient le sol, gerbe d'éclats violets et roses, double hélice de runes qui monte.
//  3. Rémanence (2 s) : le sceau ralentit, des runes flottent et s'éteignent une à une.
// Plus l'offre coûtait de niveaux, plus la transe est forte.
//
// Tout est construit une fois (textures, géométries, matériaux) et préchauffé au chargement :
// aucune compilation de shader ni allocation lourde pendant le jeu. Trois tables au plus sont animées.
import * as THREE from 'three';
import { BLOCK } from '../world/blocks.js';
import { SHAPE, FLAG, rune } from './particles.js';

/** Rayon horizontal et vertical de recherche des tables autour du joueur. */
export const SCAN_R = 10;
export const SCAN_H = 5;
/** Tables animées au plus (les plus proches). */
export const MAX_RIGS = 3;
/** Distance à laquelle le livre s'ouvre en grand. */
export const OPEN_DISTANCE = 4.5;
/** Durées de la transe d'enchantement (s). */
export const CHARGE_TIME = 0.55;
export const BURST_TIME = 2.6;
/** Hauteur de la nappe de velours du modèle 3D (stationModels.js, enchanting) : le sceau s'y pose. */
export const TABLE_TOP = 12 / 16;

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - t) * (1 - t) * (1 - t);

// --- Textures pixelisées (16 px par bloc, comme le reste du jeu) -----------------------------------

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Petit générateur déterministe (textures identiques d'une partie à l'autre). */
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
const shade = ([r, g, b], k) => `rgb(${Math.round(Math.min(255, r * k))},${Math.round(Math.min(255, g * k))},${Math.round(Math.min(255, b * k))})`;

/** Couverture : cuir bordeaux grainé, usé aux coins, filets et coins de laiton, losange central gravé. */
function coverTexture() {
  return canvasTexture(16, 24, (g, w, h) => {
    const r = seeded(7);
    const leather = [104, 30, 34];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Grain du cuir : bruit fin + légers plis horizontaux.
        let k = 0.82 + r() * 0.3 + (y % 5 === 0 ? -0.06 : 0);
        const edge = Math.min(x, y, w - 1 - x, h - 1 - y);
        if (edge === 0) k *= 0.62;                     // tranche sombre
        else if (edge === 1 && r() < 0.35) k *= 1.22;   // cuir usé, plus clair sur les bords
        px(g, x, y, shade(leather, k));
      }
    }
    const gold = (x, y, k = 1) => px(g, x, y, shade([214, 168, 64], k * (0.9 + r() * 0.2)));
    // Filet doré à deux cases du bord.
    for (let x = 2; x < w - 2; x++) { gold(x, 2, 0.85); gold(x, h - 3, 0.85); }
    for (let y = 2; y < h - 2; y++) { gold(2, y, 0.85); gold(w - 3, y, 0.85); }
    // Coins de laiton (2×2, reflet en haut à gauche).
    for (const [cx, cy] of [[0, 0], [w - 2, 0], [0, h - 2], [w - 2, h - 2]]) {
      gold(cx, cy, 1.25); gold(cx + 1, cy, 1.05); gold(cx, cy + 1, 1.05); gold(cx + 1, cy + 1, 0.8);
    }
    // Losange central et œil de rune.
    const mx = 7.5, my = 11.5;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.abs(x - mx) + Math.abs(y - my);
        if (d >= 4.5 && d < 5.5) gold(x, y, 1.1);
        if (d < 1.5) px(g, x, y, d < 0.6 ? '#f2d8ff' : '#a45cff');
      }
    }
  });
}

/** Page : papier crème piqué, marges, lignes d'écriture serrée et quelques glyphes violets. */
function pageTexture() {
  return canvasTexture(16, 24, (g, w, h) => {
    const r = seeded(31);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let k = 0.95 + r() * 0.08;
        if (x === 0 || y === 0 || y === h - 1) k *= 0.88; // bord jauni
        px(g, x, y, shade([236, 224, 192], k));
      }
    }
    for (let y = 3; y < h - 3; y += 2) {
      let x = 2;
      while (x < w - 2) {
        const len = 1 + Math.floor(r() * 4);
        for (let i = 0; i < len && x + i < w - 2; i++) px(g, x + i, y, shade([62, 48, 40], 0.9 + r() * 0.3));
        x += len + 1;
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 3 + Math.floor(r() * 9), y = 4 + Math.floor(r() * 7) * 2;
      px(g, x, y, '#8a3ee0'); px(g, x + 1, y, '#b47aff');
    }
  });
}

/** Tranche des pages : feuillets empilés, alternance crème et ombre. */
function edgeTexture() {
  return canvasTexture(4, 16, (g, w, h) => {
    const r = seeded(5);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px(g, x, y, shade([228, 214, 178], x % 2 ? 0.8 + r() * 0.08 : 1 + r() * 0.05));
  });
}

/** Sceau : cadres carrés imbriqués (l'un tourné de 45°) bordés de runes, en pixels lumineux. */
function sigilTexture() {
  const S = 64;
  return canvasTexture(S, S, (g) => {
    const r = seeded(91);
    const c = S / 2 - 0.5;
    const light = (x, y, a) => { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - c, dy = y - c;
        const sq = Math.max(Math.abs(dx), Math.abs(dy));        // carré
        const di = (Math.abs(dx) + Math.abs(dy)) / Math.SQRT2;  // carré tourné de 45°
        let a = 0;
        if (sq >= 29 && sq < 30.2) a = 1;
        if (sq >= 26 && sq < 27) a = 0.55;
        if (di >= 21 && di < 22.2) a = 0.95;
        if (sq >= 12 && sq < 13) a = 0.8;
        if (di >= 8 && di < 9) a = 0.6;
        // Bande de runes entre les deux grands cadres.
        if (sq >= 27.5 && sq < 28.6 && r() < 0.55) a = Math.max(a, 0.75);
        // Rayons en croix et en diagonale, pointillés.
        if ((Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6) && sq > 13 && sq < 21 && (sq | 0) % 2 === 0) a = Math.max(a, 0.7);
        if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.6 && sq > 9 && sq < 15 && (sq | 0) % 2 === 1) a = Math.max(a, 0.6);
        if (a > 0) light(x, y, a);
      }
    }
    // Quatre petites runes aux pointes du losange.
    for (const [ox, oy] of [[29, 3], [29, 56], [3, 29], [56, 29]]) {
      for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
        if (r() < 0.6) { light(ox + x, oy + y, 0.95); light(ox + 4 - x, oy + y, 0.95); }
      }
    }
  });
}

/** Halo : dégradé carré en paliers (lueur « pixel »). */
function haloTexture() {
  const S = 32;
  return canvasTexture(S, S, (g) => {
    const c = S / 2 - 0.5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.max(Math.abs(x - c), Math.abs(y - c)) / (S / 2);
      const e = Math.hypot(x - c, y - c) / (S / 2);
      const v = Math.max(0, 1 - (d * 0.5 + e * 0.5));
      const step = Math.floor(v * 6) / 6;
      g.fillStyle = `rgba(255,255,255,${(step * step).toFixed(3)})`;
      g.fillRect(x, y, 1, 1);
    }
  });
}

/** Onde de choc : un cadre carré épais, bord avant brillant. */
function waveTexture() {
  const S = 64;
  return canvasTexture(S, S, (g) => {
    const c = S / 2 - 0.5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const sq = Math.max(Math.abs(x - c), Math.abs(y - c));
      let a = 0;
      if (sq >= 30) a = 1;
      else if (sq >= 27) a = 0.55;
      else if (sq >= 24) a = 0.25;
      else if (sq >= 22 && (x + y) % 2 === 0) a = 0.12;
      if (a) { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); }
    }
  });
}

// --- Ressources partagées --------------------------------------------------------------------------

let shared = null;

function sharedResources() {
  if (shared) return shared;
  const hasDom = typeof document !== 'undefined';
  const tex = (f) => (hasDom ? f() : null);
  const cover = tex(coverTexture), page = tex(pageTexture), edge = tex(edgeTexture);
  const additive = (map, color) => new THREE.MeshBasicMaterial({
    map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  });
  shared = {
    // Livre : MeshLambert (éclairé comme les objets au sol), teinté selon la lumière de la case.
    // Lueur propre (emissiveMap) : le livre reste lisible la nuit, et rosit pendant la transe.
    coverMat: new THREE.MeshLambertMaterial({ map: cover, emissiveMap: cover, emissive: 0x000000 }),
    pageMat: new THREE.MeshLambertMaterial({ map: page, emissiveMap: page, emissive: 0x000000 }),
    edgeMat: new THREE.MeshLambertMaterial({ map: edge, emissiveMap: edge, emissive: 0x000000 }),
    spineMat: new THREE.MeshLambertMaterial({ color: 0x4a1418, emissive: 0x000000 }),
    sigilTex: tex(sigilTexture),
    haloTex: tex(haloTexture),
    waveTex: tex(waveTexture),
    additive,
    plane: new THREE.PlaneGeometry(1, 1),
    box: new THREE.BoxGeometry(1, 1, 1),
  };
  return shared;
}

// --- Livre en cubes --------------------------------------------------------------------------------

const BOOK_W = 0.36, BOOK_H = 0.5, COVER_T = 0.03, PAGES_T = 0.05;

/** Boîte texturée : couverture (face cuir dehors), pages (papier dessus) ou tranche. */
function bookBox(w, h, d, faces) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, faces);
  return mesh;
}

/**
 * Une moitié du livre, articulée sur le dos (axe Y). Elle s'étend vers +Z ; `side` = -1 (gauche) ou
 * +1 (droite) place la couverture à l'extérieur et le bloc de pages à l'intérieur.
 */
function buildLeaf(R, side) {
  const leaf = new THREE.Group();
  const { coverMat, pageMat, edgeMat } = R;
  // Ordre des faces d'une BoxGeometry : +x, -x, +y, -y, +z, -z.
  const cover = bookBox(COVER_T, BOOK_H, BOOK_W, [coverMat, coverMat, R.spineMat, R.spineMat, R.spineMat, R.spineMat]);
  cover.position.set(side * (PAGES_T + COVER_T / 2), 0, BOOK_W / 2);
  const pageFaces = [edgeMat, edgeMat, edgeMat, edgeMat, edgeMat, edgeMat];
  pageFaces[side < 0 ? 0 : 1] = pageMat; // face intérieure : la page écrite
  const pages = bookBox(PAGES_T, BOOK_H - 0.04, BOOK_W - 0.025, pageFaces);
  pages.position.set(side * (PAGES_T / 2), 0, (BOOK_W - 0.025) / 2 + 0.005);
  leaf.add(cover, pages);
  return leaf;
}

/** Feuille qui tourne : une page fine articulée sur le dos. */
function buildFlipPage(R) {
  const pivot = new THREE.Group();
  const page = new THREE.Mesh(new THREE.BoxGeometry(0.004, BOOK_H - 0.05, BOOK_W - 0.03), R.pageMat);
  page.position.set(0, 0, (BOOK_W - 0.03) / 2 + 0.006);
  pivot.add(page);
  return pivot;
}

/** Livre complet : { group, left, right, flips, spine }. Le lecteur se tient du côté +Z. */
export function buildEnchantBook() {
  const R = sharedResources();
  const group = new THREE.Group();
  const left = buildLeaf(R, -1), right = buildLeaf(R, 1);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(2 * (PAGES_T + COVER_T), BOOK_H, 0.03), R.spineMat);
  spine.position.z = -0.012;
  const flips = [buildFlipPage(R), buildFlipPage(R), buildFlipPage(R)];
  group.add(left, right, spine, ...flips);
  group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { group, left, right, flips, spine };
}

/** Pose l'ouverture (0 fermé .. 1 grand ouvert) et l'avancement des pages qui tournent. */
export function poseEnchantBook(book, open, flipPhase) {
  const a = 0.08 + open * 1.18; // demi-angle d'ouverture
  // Rotation autour de Y : chaque moitié part vers ∓X, les pages regardent vers +Z (le lecteur).
  book.left.rotation.y = -a;
  book.right.rotation.y = a;
  book.flips.forEach((f, i) => {
    const u = (flipPhase + i / book.flips.length) % 1;
    // Une page part de la droite et retombe à gauche (ralentie aux deux bouts).
    const s = u < 0.75 ? 0.5 - 0.5 * Math.cos((u / 0.75) * Math.PI) : 1;
    f.rotation.y = a * 0.96 - s * a * 1.92;
    f.visible = open > 0.25;
  });
}

// --- Animateur -------------------------------------------------------------------------------------

/** Rang d'anneau à deux blocs autour d'une table, comme countBookshelves (gameplay/enchanting.js). */
function shelfPositions(world, x, y, z) {
  const out = [];
  for (let dy = 0; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== 2) continue;
        if (world.getBlock(x + dx, y + dy, z + dz) === BLOCK.BIBLIOTHEQUE) out.push([x + dx + 0.5, y + dy + 0.5, z + dz + 0.5]);
      }
    }
  }
  return out;
}

export class EnchantTables {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      () => monde courant ({ getBlock, getSkyLight, getBlockLight })
   * @param particles  ParticleSystem (runes et éclats)
   * @param eye        () => position des yeux du joueur
   * @param activeTable () => { x, y, z } de la table dont l'écran est ouvert, ou null
   * @param cycle      { daylight } pour assombrir le livre la nuit
   */
  constructor({ scene = null, world, particles = null, eye, activeTable = () => null, cycle = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.eye = eye;
    this.activeTable = activeTable;
    this.cycle = cycle;
    this.enabled = true;
    /** Tables connues (clé « x,y,z »), retrouvées par le balayage progressif. */
    this.found = new Map();
    this.scan = null;      // balayage en cours : { cx, cy, cz, dx, hits }
    this.scanWait = 0;
    /** Livres animés, par clé de table. */
    this.rigs = new Map();
    this.pool = [];        // livres libres, réutilisés
    this.time = 0;
  }

  // --- Recherche des tables ---

  /** Avance le balayage : quelques tranches de colonnes par image, jamais tout d'un coup. */
  stepScan(dt) {
    const w = this.world?.();
    const e = this.eye?.();
    if (!w?.getBlock || !e) return;
    if (!this.scan) {
      this.scanWait -= dt;
      if (this.scanWait > 0) return;
      this.scan = { cx: Math.floor(e.x), cy: Math.floor(e.y), cz: Math.floor(e.z), dx: -SCAN_R, hits: new Map() };
    }
    const s = this.scan, T = BLOCK.TABLE_ENCHANTEMENT;
    for (let n = 0; n < 7 && s.dx <= SCAN_R; n++, s.dx++) {
      const x = s.cx + s.dx;
      for (let dz = -SCAN_R; dz <= SCAN_R; dz++) {
        const z = s.cz + dz;
        for (let y = s.cy - SCAN_H; y <= s.cy + SCAN_H; y++) {
          if (w.getBlock(x, y, z) === T) s.hits.set(`${x},${y},${z}`, { x, y, z });
        }
      }
    }
    if (s.dx > SCAN_R) {
      this.found = s.hits;
      this.scan = null;
      this.scanWait = 0.6;
    }
  }

  /** Signale une table à coup sûr (écran ouvert, pose) sans attendre le balayage. */
  note(x, y, z) {
    this.found.set(`${x},${y},${z}`, { x, y, z });
  }

  /** Garde les MAX_RIGS tables les plus proches ; crée ou recycle leurs livres. */
  syncRigs() {
    const e = this.eye?.();
    const w = this.world?.();
    if (!e || !w) return;
    const act = this.activeTable?.();
    if (act) this.note(act.x, act.y, act.z);
    const list = [...this.found.values()]
      .filter((t) => w.getBlock(t.x, t.y, t.z) === BLOCK.TABLE_ENCHANTEMENT)
      .map((t) => ({ t, d: (t.x + 0.5 - e.x) ** 2 + (t.y + 0.5 - e.y) ** 2 + (t.z + 0.5 - e.z) ** 2 }))
      .filter((o) => o.d < (SCAN_R + 4) ** 2)
      .sort((a, b) => a.d - b.d)
      .slice(0, MAX_RIGS);
    const keep = new Set(list.map(({ t }) => `${t.x},${t.y},${t.z}`));
    for (const [k, rig] of this.rigs) {
      if (keep.has(k)) continue;
      if (rig.burst) continue; // on laisse finir une transe en cours
      this.release(rig);
      this.rigs.delete(k);
    }
    for (const { t } of list) {
      const k = `${t.x},${t.y},${t.z}`;
      if (!this.rigs.has(k)) this.rigs.set(k, this.acquire(t));
    }
  }

  acquire(t) {
    const rig = this.pool.pop() ?? this.buildRig();
    rig.x = t.x; rig.y = t.y; rig.z = t.z;
    rig.open = 0; rig.flip = Math.random(); rig.flipSpeed = 0.15; rig.yaw = Math.random() * 6.28;
    rig.spin = 0; rig.spinSpeed = 0.25; rig.burst = null; rig.runeAcc = 0; rig.shelfTimer = 0;
    rig.shelves = shelfPositions(this.world(), t.x, t.y, t.z);
    rig.root.position.set(t.x + 0.5, t.y, t.z + 0.5);
    rig.root.visible = true;
    rig.appear = 0;
    this.scene?.add(rig.root);
    return rig;
  }

  release(rig) {
    rig.root.removeFromParent();
    rig.root.visible = false;
    rig.burst = null;
    this.pool.push(rig);
  }

  /** Construit un livre, son sceau, son halo et les pièces de la transe (une fois par livre). */
  buildRig() {
    const R = sharedResources();
    const root = new THREE.Group();
    root.name = 'table-enchantement';
    const book = buildEnchantBook();
    const bookHolder = new THREE.Group();
    bookHolder.add(book.group);
    root.add(bookHolder);
    const add = (map, color, w, h, rotX = 0) => {
      const m = new THREE.Mesh(R.plane, R.additive(map, color));
      m.scale.set(w, h, 1);
      m.rotation.x = rotX;
      m.renderOrder = 11;
      m.frustumCulled = false;
      root.add(m);
      return m;
    };
    // Sceau : deux couches qui tournent en sens contraire, juste au-dessus du plateau.
    const sigilA = add(R.sigilTex, 0x9a4dff, 1.7, 1.7, -Math.PI / 2);
    const sigilB = add(R.sigilTex, 0xff7ae8, 1.05, 1.05, -Math.PI / 2);
    sigilA.position.y = TABLE_TOP + 0.012; sigilB.position.y = TABLE_TOP + 0.016;
    // Halo derrière le livre (tourné vers le joueur avec lui).
    const halo = new THREE.Mesh(R.plane, R.additive(R.haloTex, 0x7a2cff));
    halo.renderOrder = 10;
    halo.frustumCulled = false;
    root.add(halo);
    // Colonne de lumière (deux pavés : gaine violette, cœur blanc rosé) et ondes de choc au sol.
    const pillar = new THREE.Mesh(R.box, R.additive(null, 0x8c3cff));
    const core = new THREE.Mesh(R.box, R.additive(null, 0xffd6ff));
    for (const m of [pillar, core]) { m.renderOrder = 12; m.frustumCulled = false; m.visible = false; root.add(m); }
    const waves = [add(R.waveTex, 0xb070ff, 1, 1, -Math.PI / 2), add(R.waveTex, 0xff8af0, 1, 1, -Math.PI / 2)];
    waves.forEach((w) => { w.visible = false; w.position.y = 0.04; }); // au sol, autour du pied de la table
    // Matériaux du livre propres à cette table (lumière et reflet de transe), même shader.
    const clones = new Map();
    const own = (m) => {
      if (!clones.has(m)) { const c = m.clone(); c.userData.base = m.color.clone(); clones.set(m, c); }
      return clones.get(m);
    };
    book.group.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
    return { root, book, bookHolder, sigilA, sigilB, halo, pillar, core, waves, bookMaterials: [...clones.values()] };
  }

  // --- Transe d'enchantement ---

  /** Déclenche la transe sur la table (x, y, z) ; `power` 0..1 (coût de l'offre / 30). */
  enchant(x, y, z, power = 0.5) {
    if (!Number.isFinite(x)) return;
    this.note(x, y, z);
    this.syncRigs();
    const rig = this.rigs.get(`${x},${y},${z}`);
    if (!rig) return;
    rig.burst = { t: 0, power: clamp01(power), released: false, helix: 0, after: 0 };
  }

  /** Point où plongent les runes : le cœur du livre. */
  bookPoint(rig) {
    return { x: rig.x + 0.5, y: rig.y + 1.22 + Math.sin(this.time * 2) * 0.05, z: rig.z + 0.5 };
  }

  /** Rune qui part de (sx, sy, sz) et retombe dans le livre au bout de `life` secondes, en arc. */
  runeTo(rig, sx, sy, sz, life, size = 0.13, bright = 1) {
    const P = this.particles?.pool;
    if (!P) return;
    const b = this.bookPoint(rig);
    const G = 2.6;
    const vx = (b.x - sx) / life, vz = (b.z - sz) / life;
    const vy = (b.y - sy) / life + (G * life) / 2;
    const pink = Math.random() < 0.3;
    P.spawn(sx, sy, sz, vx, vy, vz, life, size, (pink ? 1 : 0.72) * bright, (pink ? 0.62 : 0.5) * bright, 1 * bright, 0.95,
      rune(), G, 0, FLAG.SHRINK);
  }

  emitAmbient(rig, dt) {
    const P = this.particles?.pool;
    if (!P) return;
    // Runes des bibliothèques : plus il y en a, plus le flot est dense.
    const n = rig.shelves.length;
    const rate = rig.open > 0.5 ? (n ? 0.8 + n * 0.35 : 0.9) * rig.open : 0.25;
    rig.runeAcc += dt * rate;
    while (rig.runeAcc >= 1) {
      rig.runeAcc -= 1;
      if (n) {
        const [sx, sy, sz] = rig.shelves[(Math.random() * n) | 0];
        this.runeTo(rig, sx + rnd(-0.4, 0.4), sy + rnd(0.1, 0.5), sz + rnd(-0.4, 0.4), rnd(1.1, 1.6));
      } else {
        const a = Math.random() * Math.PI * 2, r = rnd(0.9, 1.5);
        this.runeTo(rig, rig.x + 0.5 + Math.cos(a) * r, rig.y + rnd(1.0, 1.6), rig.z + 0.5 + Math.sin(a) * r, rnd(0.9, 1.3), 0.1, 0.8);
      }
    }
    // Poussière d'étoile violette qui monte du plateau.
    if (Math.random() < dt * (1 + rig.open * 3)) {
      P.spawn(rig.x + rnd(0.1, 0.9), rig.y + TABLE_TOP + 0.05, rig.z + rnd(0.1, 0.9), rnd(-0.05, 0.05), rnd(0.25, 0.5), rnd(-0.05, 0.05),
        rnd(1.2, 2), rnd(0.035, 0.06), 0.7, 0.4, 1, 0.9, SHAPE.GLOW, -0.05, 0.3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  updateBurst(rig, dt) {
    const B = rig.burst;
    const P = this.particles?.pool;
    B.t += dt;
    const k = 0.6 + B.power * 0.8; // intensité selon le coût
    const cx = rig.x + 0.5, cz = rig.z + 0.5, top = rig.y + TABLE_TOP;
    if (B.t < CHARGE_TIME) {
      // 1. Appel : runes en masse depuis une sphère autour de la table.
      const want = Math.round(dt * 110 * k);
      for (let i = 0; i < want; i++) {
        const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u), r = rnd(2.2, 3.4);
        const life = Math.max(0.12, CHARGE_TIME - B.t + rnd(-0.05, 0.08));
        this.runeTo(rig, cx + h * Math.cos(a) * r, top + 0.5 + Math.abs(u) * r * 0.8, cz + h * Math.sin(a) * r, life, rnd(0.11, 0.18), 1.2);
      }
      for (const [sx, sy, sz] of rig.shelves) if (Math.random() < dt * 12) this.runeTo(rig, sx, sy + 0.3, sz, rnd(0.35, 0.5), 0.15, 1.3);
    } else if (!B.released) {
      // 2. Libération.
      B.released = true;
      if (P) {
        const n = Math.round(110 * k);
        for (let i = 0; i < n; i++) {
          const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u), s = rnd(2.5, 8) * (0.8 + B.power * 0.4);
          const c = i % 5;
          const [r, g, b] = c === 0 ? [1, 0.9, 1] : c < 3 ? [0.66, 0.32, 1] : [1, 0.5, 0.95];
          P.spawn(cx, top + 0.45, cz, h * Math.cos(a) * s, u * s * 0.7 + 2, h * Math.sin(a) * s, rnd(0.6, 1.4), rnd(0.06, 0.14),
            r, g, b, 1, i % 3 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 6, 2.2, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
        }
        // Couronne de runes projetée à plat, comme soufflée par l'onde.
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          P.spawn(cx + Math.cos(a) * 0.6, top + 0.15, cz + Math.sin(a) * 0.6, Math.cos(a) * 4.5, rnd(0.3, 1), Math.sin(a) * 4.5,
            rnd(0.8, 1.1), 0.16, 0.85, 0.6, 1, 1, rune(), 0.5, 2.6, FLAG.FADE);
        }
      }
    }
    // Double hélice de runes qui monte (pendant 0,9 s après la libération).
    const since = B.t - CHARGE_TIME;
    if (since >= 0 && since < 0.9 && P) {
      B.helix += dt * 40;
      while (B.helix >= 1) {
        B.helix -= 1;
        const step = since * 40;
        for (let s = 0; s < 2; s++) {
          const a = step * 0.5 + s * Math.PI, r = 1.05 - since * 0.4;
          P.spawn(cx + Math.cos(a) * r, top + since * 3.2, cz + Math.sin(a) * r, -Math.sin(a) * 0.5, 1.6, Math.cos(a) * 0.5,
            rnd(0.8, 1.2), 0.15, s ? 1 : 0.7, s ? 0.6 : 0.45, 1, 1, rune(), -0.4, 0.6, FLAG.FADE | FLAG.SHRINK);
        }
      }
    }
    // 3. Rémanence : quelques runes flottent et s'éteignent.
    if (since > 0.6 && P && Math.random() < dt * 14 * k) {
      const a = Math.random() * Math.PI * 2, r = rnd(0.6, 2.2);
      P.spawn(cx + Math.cos(a) * r, top + rnd(0, 1.5), cz + Math.sin(a) * r, 0, rnd(0.2, 0.5), 0, rnd(0.9, 1.6), rnd(0.1, 0.15),
        0.75, 0.5, 1, 0.9, rune(), 0, 0.5, FLAG.FADE);
    }
    if (B.t >= CHARGE_TIME + BURST_TIME) rig.burst = null;
  }

  /** Lumière (0..1) de la case au-dessus de la table. */
  lightAt(rig) {
    const w = this.world?.();
    if (!w?.getSkyLight) return 1;
    const day = this.cycle ? 0.22 + 0.78 * this.cycle.daylight : 1;
    const l = Math.max((w.getSkyLight(rig.x, rig.y + 1, rig.z) / 15) * day, w.getBlockLight(rig.x, rig.y + 1, rig.z) / 15);
    return 0.28 + 0.72 * l;
  }

  update(dt) {
    if (!this.enabled) return;
    dt = Math.min(dt, 0.1);
    this.time += dt;
    this.stepScan(dt);
    this.syncTimer = (this.syncTimer ?? 0) - dt;
    if (this.syncTimer <= 0) { this.syncTimer = 0.25; this.syncRigs(); }
    const e = this.eye?.();
    const act = this.activeTable?.();
    for (const rig of this.rigs.values()) this.updateRig(rig, dt, e, act);
  }

  updateRig(rig, dt, e, act) {
    const t = this.time;
    const cx = rig.x + 0.5, cz = rig.z + 0.5;
    const dx = e ? e.x - cx : 0, dz = e ? e.z - cz : 1;
    const dist = Math.hypot(dx, dz, e ? e.y - rig.y - 1.4 : 0);
    const isActive = act && act.x === rig.x && act.y === rig.y && act.z === rig.z;
    const B = rig.burst;
    const charge = B ? clamp01(B.t / CHARGE_TIME) : 0;
    const since = B ? B.t - CHARGE_TIME : -1;
    const after = since >= 0 ? clamp01(1 - since / BURST_TIME) : 0; // 1 à la libération → 0

    rig.appear = Math.min(1, rig.appear + dt * 2);
    // Ouverture : grand ouvert près du joueur, entrouvert sinon ; ressort à la libération.
    const target = B ? 1 : isActive ? 1 : dist < OPEN_DISTANCE ? 0.85 : 0.08;
    rig.open += (target - rig.open) * Math.min(1, dt * (B ? 9 : 3));
    // Pages : lentes au repos, folles pendant la transe.
    const flipTarget = B ? 0.6 + 4.5 * (charge < 1 ? charge : after) : rig.open > 0.5 ? 0.22 : 0.05;
    rig.flipSpeed += (flipTarget - rig.flipSpeed) * Math.min(1, dt * 4);
    rig.flip = (rig.flip + dt * rig.flipSpeed) % 1;
    poseEnchantBook(rig.book, rig.open, rig.flip);

    // Le livre se tourne vers le joueur proche (le lecteur est du côté +Z du livre), sinon il dérive.
    const want = dist < OPEN_DISTANCE * 2 ? Math.atan2(dx, dz) : rig.yaw + dt * 0.4;
    let d = want - rig.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    rig.yaw += d * Math.min(1, dt * 3.5);
    const bob = Math.sin(t * 2) * 0.05;
    const lift = (B ? 0.18 * (charge < 1 ? easeOut(charge) : after) : 0) + 0.04 * rig.open;
    const shake = B && charge < 1 ? Math.sin(t * 70) * 0.012 * charge : 0;
    const s = rig.appear;
    rig.bookHolder.position.set(shake, 1.2 + bob + lift, -shake);
    rig.bookHolder.rotation.set(0, rig.yaw, 0);
    rig.book.group.rotation.set(-0.38 + 0.12 * (1 - rig.open), 0, 0);
    rig.bookHolder.scale.setScalar(s * (1 + (B ? 0.12 * after : 0)));

    // Lumière du livre (cuir et papier), avec un reflet violet pendant la transe.
    const L = this.lightAt(rig);
    const glow = B ? Math.max(charge < 1 ? charge * 0.6 : 0, after) : 0;
    for (const m of rig.bookMaterials) {
      const c = m.userData.base;
      m.color.setRGB(c.r * L, c.g * L, c.b * L);
      const em = 0.35 * (1 - L) + 0.12 * rig.open;
      m.emissive.setRGB(c.r * (em + glow * 0.5), c.g * (em + glow * 0.15), c.b * (em + glow * 0.7));
    }

    // Sceau : apparaît avec l'ouverture, accélère et grandit pendant la transe.
    const spinTarget = B ? (charge < 1 ? 0.4 + 6 * charge : 0.4 + 6 * after) : 0.25 + rig.open * 0.25;
    rig.spinSpeed += (spinTarget - rig.spinSpeed) * Math.min(1, dt * 5);
    rig.spin += dt * rig.spinSpeed;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    const sigil = (0.25 + 0.5 * rig.open + 0.1 * pulse) * s;
    const burstGlow = B ? (charge < 1 ? charge : 0.6 + 0.4 * after) : 0;
    const sigScale = 1 + (B ? (charge < 1 ? 0.35 * easeOut(charge) : 0.35 + 0.6 * (1 - after) ** 0.5 * after * 2.2) : 0);
    rig.sigilA.rotation.z = rig.spin;
    rig.sigilB.rotation.z = -rig.spin * 1.6;
    rig.sigilA.scale.set(1.7 * sigScale, 1.7 * sigScale, 1);
    rig.sigilB.scale.set(1.05 * sigScale, 1.05 * sigScale, 1);
    rig.sigilA.material.opacity = Math.min(1, sigil * 0.75 + burstGlow * 0.6);
    rig.sigilB.material.opacity = Math.min(1, sigil * 0.55 + burstGlow * 0.7);

    // Halo derrière le livre, tourné vers la caméra (axe Y seulement, pour rester carré et droit).
    rig.halo.position.set(0, rig.bookHolder.position.y, 0);
    rig.halo.rotation.set(0, Math.atan2(dx, dz), 0);
    const flash = since >= 0 ? Math.max(0, 1 - since / 0.35) : 0;
    const haloS = 1.1 + 0.25 * pulse + (B ? (charge < 1 ? 1.2 * charge : 0) + 4.5 * flash : 0);
    rig.halo.scale.set(haloS, haloS, 1);
    rig.halo.material.opacity = (0.18 + 0.2 * rig.open + (B ? 0.5 * Math.max(charge < 1 ? charge : 0, flash) : 0)) * s;

    // Colonne de lumière et ondes de choc.
    const showPillar = since >= 0 && since < 1.4;
    rig.pillar.visible = rig.core.visible = showPillar;
    if (showPillar) {
      const u = since / 1.4;
      const h = 2 + 9 * easeOut(Math.min(1, since / 0.25));
      const w = (0.8 * (1 - u) + 0.05) * (0.75 + 0.35 * (B?.power ?? 0.5));
      rig.pillar.scale.set(w, h, w);
      rig.pillar.position.set(0, TABLE_TOP + h / 2, 0);
      rig.pillar.rotation.y = rig.spin * 0.5;
      rig.pillar.material.opacity = 0.42 * (1 - u);
      rig.core.scale.set(w * 0.35, h * 1.02, w * 0.35);
      rig.core.position.copy(rig.pillar.position);
      rig.core.rotation.y = -rig.spin;
      rig.core.material.opacity = 0.6 * (1 - u) ** 1.5;
    }
    rig.waves.forEach((w, i) => {
      const ws = since - i * 0.16;
      w.visible = ws >= 0 && ws < 0.95;
      if (!w.visible) return;
      const u = ws / 0.95;
      const size = 1.2 + (4 + 2 * (B?.power ?? 0.5)) * easeOut(u);
      w.scale.set(size, size, 1);
      w.rotation.z = i ? Math.PI / 4 + u * 0.6 : -u * 0.4;
      w.material.opacity = 0.9 * (1 - u) * (1 - u);
    });

    if (B) this.updateBurst(rig, dt);
    else if (dist < SCAN_R + 2) this.emitAmbient(rig, dt);
  }

  /** Objets à préchauffer (livre, sceau, halo, colonne) : premier passage près d'une table sans gel. */
  warmObjects() {
    const rig = this.buildRig();
    rig.pillar.visible = rig.core.visible = true;
    rig.waves.forEach((w) => { w.visible = true; });
    this.pool.push(rig);
    const g = new THREE.Group();
    g.add(rig.root);
    // Le livre reste au pool : sa première utilisation le rattache à la scène.
    return g;
  }

  dispose() {
    for (const rig of this.rigs.values()) rig.root.removeFromParent();
    this.rigs.clear();
  }
}

/** Branche la transe sur l'événement d'enchantement. Rend une fonction de désabonnement. */
export function bindEnchantTables(events, tables) {
  const offs = [
    events.on('player:enchant', (e) => tables.enchant(e?.x, e?.y, e?.z, (e?.cost ?? 15) / 30)),
    events.on('block:place', (e) => { if (e?.num === BLOCK.TABLE_ENCHANTEMENT) tables.note(e.x, e.y, e.z); }),
  ];
  return () => offs.forEach((f) => f());
}
