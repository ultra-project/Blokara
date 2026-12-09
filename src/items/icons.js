// Icônes d'objets générées par code (cahier des charges §11.5 : style original, aucune texture reprise).
// Blocs : petit cube isométrique, boîtes isométriques (escaliers, dalles…) ou sprite plat (plantes, portes…). Objets : silhouettes pixel-art 16×16 colorées selon le matériau.
import { getItem } from './items.js';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { modelBoxes, CONN, ESSENCES } from '../world/mesher.js';

// Légende : h = couleur du matériau, H = matériau clair, D = matériau sombre,
// s = bois du manche, S = manche sombre, o = contour, w = blanc, r = rouge.
const MASKS = {
  pickaxe: [
    '................', '...ooooooooo....', '..oHhhhhhhhDo...', '...oDDoooDDDo...', '.......osSoDo...',
    '......osSo.oo...', '.....osSo.......', '....osSo........', '...osSo.........', '..osSo..........',
    '.osSo...........', '.oSo............', '..o.............', '................', '................', '................'],
  shovel: [
    '................', '..........ooo...', '.........oHhho..', '........oHhhDo..', '........ohhDDo..',
    '.......osoDDo...', '......osSooo....', '.....osSo.......', '....osSo........', '...osSo.........',
    '..osSo..........', '.oSo............', '..o.............', '................', '................', '................'],
  axe: [
    '................', '.......ooo......', '......oHhhoo....', '.....oHhhhDDo...', '.....ohhhsSDo...',
    '......oDosSoo...', '.......osSo.....', '......osSo......', '.....osSo.......', '....osSo........',
    '...osSo.........', '..osSo..........', '..oSo...........', '...o............', '................', '................'],
  hoe: [
    '................', '.......oooo.....', '......oHhhhoo...', '.......oooDDo...', '.........osSo...',
    '........osSo....', '.......osSo.....', '......osSo......', '.....osSo.......', '....osSo........',
    '...osSo.........', '..osSo..........', '..oSo...........', '...o............', '................', '................'],
  sword: [
    '................', '............ooo.', '...........oHho.', '..........oHhDo.', '.........oHhDo..',
    '........oHhDo...', '.......oHhDo....', '...oo.oHhDo.....', '...oDoHhDo......', '....oDhDo.......',
    '....osDDo.......', '...osSooDo......', '..osSo..oo......', '..oSo...........', '...o............', '................'],
  stick: [
    '................', '................', '...........oo...', '..........osSo..', '.........osSo...',
    '........osSo....', '.......osSo.....', '......osSo......', '.....osSo.......', '....osSo........',
    '...osSo.........', '...oSo..........', '....o...........', '................', '................', '................'],
  lump: [
    '................', '................', '................', '.....oooo.......', '....oHhhhoo.....',
    '...oHhhhhhDo....', '...ohhhhhhhDo...', '..oHhhhDhhhDo...', '..ohhhhhhhDDo...', '..ohhDhhhhDDo...',
    '...ohhhhhDDo....', '....ooDDDDo.....', '......oooo......', '................', '................', '................'],
  ingot: [
    '................', '................', '................', '................', '................',
    '.....ooooooooo..', '....oHHHHHHHhDo.', '...oHhhhhhhhDDo.', '..oHhhhhhhhDDo..', '.oHhhhhhhhDDDo..',
    '.ooooooooooooo..', '................', '................', '................', '................', '................'],
  gem: [
    '................', '................', '.....oooooo.....', '....oHHwHHhho...', '...oHHHHhhhhDo..',
    '..oHHhhhhhhhDDo.', '..oohhhhhhhDDoo.', '...oohhhhhDDoo..', '....oohhhDDoo...', '.....oohhDoo....',
    '......ohDo......', '.......oo.......', '................', '................', '................', '................'],
  leather: [
    '................', '................', '...oo......oo...', '..oHhooooooHho..', '..ohhhhhhhhhhDo.',
    '...ohhhhhhhhDo..', '...ohhhhhhhhDo..', '..ohhhhhhhhhhDo.', '..ohhhhhhhhhhDo.', '...ohhhhhhhhDo..',
    '..oHhhhhhhhhhDo.', '..oDDooooooDDo..', '...oo......oo...', '................', '................', '................'],
  feather: [
    '................', '..........ooo...', '.........oHHho..', '........oHHhho..', '.......oHHhhDo..',
    '......oHHhhDo...', '.....oHHhhDo....', '....oHHhhDo.....', '...oHhhhDo......', '...ohhhDo.......',
    '..oShDDo........', '..oSoo..........', '.oSo............', '.oo.............', '................', '................'],
  string: [
    '................', '................', '..........oo....', '.........oHho...', '........oHo.....',
    '.......oHo......', '......oHo.......', '.....oHo.ooo....', '....oHo.oHHho...', '...oHo.oHo.oho..',
    '...oHoohHo..oho.', '....oHHHo....oo.', '.....ooo........', '................', '................', '................'],
  bone: [
    '................', '...........oo...', '..........oHHo..', '.........oHHHo..', '........oHHhoo..',
    '.......oHhho....', '......oHhho.....', '.....oHhho......', '....oHhho.......', '..oohhho........',
    '.oHHhDo.........', '.oHHDo..........', '..ooo...........', '................', '................', '................'],
  arrow: [
    '................', '...........ooo..', '..........oHHHo.', '...........oHHo.', '..........oSoHo.',
    '.........oSo.o..', '........oSo.....', '.......oSo......', '......oSo.......', '..o..oSo........',
    '.owooSo.........', '..owwo..........', '.owowwo.........', '..o.oo..........', '................', '................'],
  bow: [
    '................', '.......oooo.....', '.....oosSSow....', '....osSoo..w....', '...osSo....w....',
    '...oSo.....w....', '..osSo.....w....', '..oSo......w....', '..oSo......w....', '..osSo.....w....',
    '...oSo.....w....', '...osSo....w....', '....osSoo..w....', '.....oosSSow....', '.......oooo.....', '................'],
  bucket: [
    '................', '................', '...oooooooooo...', '..oHHHHHHHHHHo..', '..oDhhhhhhhhDo..',
    '..oHDDDDDDDDHo..', '..owwwwwwwwwwo..', '...owwwwwwwwo...', '...owwwwwwwwo...', '....owwwwwwo....',
    '....owwwwwwo....', '.....oooooo.....', '................', '................', '................', '................'],
  apple: [
    '................', '........o.......', '.......oSo......', '......ooSoo.....', '....ooHhohhoo...',
    '...oHHhhhhhhDo..', '...oHhhhhhhhDo..', '..oHhhhhhhhhDDo.', '..ohhhhhhhhhDDo.', '..ohhhhhhhhDDDo.',
    '...ohhhhhhhDDo..', '...ohhhhhhDDDo..', '....oohhoDDoo...', '......oooo......', '................', '................'],
  meat: [
    '................', '................', '......oooo......', '....ooHhhhoo....', '...oHhhhhhhhoo..',
    '..oHhhwwhhhhhDo.', '..ohhwwwwhhhhDo.', '..ohhhwwhhhhhDo.', '..ohhhhhhhhhDDo.', '...ohhhhhhhDDo..',
    '...oohhhhhDDoo..', '.....ooDDDoo....', '.......ooo......', '................', '................', '................'],
  drumstick: [
    '................', '................', '.....oooo.......', '...ooHhhhoo.....', '..oHhhhhhhDo....',
    '..ohhhhhhhhDo...', '..ohhhhhhhhDo...', '..oHhhhhhhDDo...', '...ohhhhhDDo....', '....ooDDDDoo....',
    '........owwo....', '.........owwo...', '.........owwwo..', '..........oowo..', '............o...', '................'],
  flesh: [
    '................', '................', '.....ooo........', '....oHhhoo......', '...oHhDhhhoo....',
    '...ohhhhDhhho...', '..oHhrhhhhhhDo..', '..ohhhhhhrhhDo..', '..ohhDhhhhhDDo..', '...ohhhhrhhDo...',
    '....oohhhhDo....', '......ooDDo.....', '........oo......', '................', '................', '................'],
  // Briquet : anneau d'acier (couleur de l'objet) et éclat de silex (g/G).
  flint_steel: [
    '................', '..oooooo........', '.oHHhhhDo.......', '.oHooooDo.......', '.oho...oo.......',
    '.oho............', '.ohDo...........', '..oDDoo.........', '...ooo..ooo.....', '.......oGGgo....',
    '......oGGggGo...', '......oGgggGgo..', '.......ogggggo..', '........ogggo...', '.........ooo....', '................'],
  seeds: [
    '................', '................', '................', '.........oo.....', '....oo..oHho....',
    '...oHho..oDo....', '...ohDo...o..oo.', '....oo......oHho', '.......oo...ohDo', '......oHho...oo.',
    '..oo..ohDo......', '.oHho..oo...oo..', '.ohDo.......oHo.', '..oo........oDo.', '.............o..', '................'],
  nugget: [
    '................', '................', '................', '................', '..........oo....',
    '.........oHho...', '...ooo...ohDo...', '..oHhho...oo....', '..ohhDo.........', '...oDo...ooo....',
    '....o...oHhho...', '.......oHhhDo...', '........ohDDo...', '.........ooo....', '................', '................'],
  quartz: [
    '................', '..........o.....', '.........oHo....', '....o...oHhDo...', '...oHo..oHhDo...',
    '...oHho.oHhDo...', '...oHhDooHhDo.o.', '....oHhDoHhDooHo', '....oHhhDhhDoHDo', '.....oHhhhhDoHDo',
    '...ooohhhhhhDDo.', '..oHHhhhhhhhDo..', '...ooDDDDDDDo...', '.....oooooooo...', '................', '................'],
  wart: [
    '................', '................', '................', '......oo........', '.....oHho.oo....',
    '....oHhhooHho...', '...oHhhhhhhhDo..', '..oHhohhhDhhhDo.', '..ohhhhhhhhohDo.', '..oHhhDhhhhhhDo.',
    '...ohhhhhohhDDo.', '...oohhhhhhDDo..', '.....ooDDDDoo...', '.......oooo.....', '................', '................'],
  scrap: [
    '................', '................', '................', '....oooooo......', '...oHhhhhhoo....',
    '..oHDhhhhDhhoo..', '..ohhDDhhhDhhDo.', '..ohhhhDDhhhhDo.', '..oDhhhhhDDhhDo.', '..ohDDhhhhhhDDo.',
    '...ohhDDhhhDDo..', '...oohhhDDDDo...', '.....oooooo.....', '................', '................', '................'],
};

/** Formes propres à certains objets (sinon : forme `icon.shape` de items.json). */
const SHAPE_BY_KEY = { quartz_ardent: 'quartz', pepite_or: 'nugget', verrue_ardente: 'wart', fragment_scories: 'scrap' };

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c.join(',')})`;
}

function rgbArr(arr, k = 1) {
  return `rgb(${arr.map((v) => Math.max(0, Math.min(255, Math.round(v * 255 * k)))).join(',')})`;
}

function hashPix(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 1442695041, 1274126177);
  h ^= h >>> 13;
  return ((h >>> 0) % 1000) / 1000;
}

function drawMask(ctx, mask, color, metal = false) {
  const pal = {
    h: color, H: shade(color, 1.3), D: shade(color, 0.62), o: 'rgba(20,16,12,0.9)',
    s: '#8a6232', S: '#5a3e1e', w: metal ? '#c8ccd2' : '#f4f1ea', r: '#9a2a22',
    g: '#3a3840', G: '#6c6a74',
  };
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = mask[y][x];
      if (ch === '.') continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(x * 2, y * 2, 2, 2);
    }
  }
}

// --- Sprites 16×16 des plantes (atlas du terrain et icônes) ---------------------------------------
// Dessinés par code, une image par état de bloc : rangée 0 = haut de l'image, RGBA 0..255.

const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toByte = (c) => c.map((v) => Math.round(v * 255));
const sh = (c, k) => c.map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const GREEN = hex('#4f9a32');
const GREEN_D = hex('#356e22');
const GREEN_L = hex('#78c04a');
const STEM = hex('#3f7f2a');
const BARK = hex('#6b4a2b');
const WHITE_P = hex('#f4f4ee');
const YELLOW_P = hex('#f4d23a');

function strHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Petit générateur pseudo-aléatoire déterministe (mulberry32). */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Px {
  constructor() { this.d = new Uint8Array(16 * 16 * 4); }
  set(x, y, c, a = 255) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > 15 || y > 15) return;
    const i = (y * 16 + x) * 4;
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a;
  }
  has(x, y) { return x >= 0 && y >= 0 && x < 16 && y < 16 && this.d[(y * 16 + x) * 4 + 3] > 0; }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, typeof c === 'function' ? c(i / n) : c);
  }
  disc(cx, cy, r, c, r2 = r) {
    for (let y = Math.floor(cy - r2); y <= Math.ceil(cy + r2); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if (((x - cx) / r) ** 2 + ((y - cy) / r2) ** 2 <= 1) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
  }
  rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
  }
  /** Contour sombre d'un pixel autour de la forme (lisibilité des fleurs). */
  outline(c, only = null) {
    const add = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (this.has(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!this.has(x + dx, y + dy)) continue;
        const i = ((y + dy) * 16 + x + dx) * 4;
        if (only && !only(this.d[i], this.d[i + 1], this.d[i + 2])) continue;
        add.push([x, y]); break;
      }
    }
    for (const [x, y] of add) this.set(x, y, c);
  }
}

/** Touffe de brins : `n` brins de hauteur `h0..h1` partant du bas (ou de `base`). */
function blades(p, r, color, n, h0, h1, base = 15, lean = 1.5, full = false) {
  for (let i = 0; i < n; i++) {
    const x0 = 1 + Math.floor(r() * 14);
    const h = h0 + Math.floor(r() * (h1 - h0 + 1));
    const dx = (r() - 0.5) * 2 * lean;
    const top = base - h;
    const c = sh(color, 0.78 + r() * 0.4);
    p.line(x0, base, x0 + dx, Math.max(full ? 0 : -1, top), (t) => sh(c, 0.85 + t * 0.25));
  }
}

function stem(p, x, y0, y1, c = STEM) {
  for (let y = y0; y <= y1; y++) p.set(x, y, sh(c, y === y0 ? 1.15 : 1));
}

function leaf(p, x, y, dir, c = GREEN) {
  p.set(x + dir, y, c); p.set(x + 2 * dir, y - 1, sh(c, 1.1)); p.set(x + dir, y - 1, sh(c, 0.85));
}

/** Fleurs d'un bloc (forme selon la clé), couleur principale `c`. */
function drawFlower(p, key, c, r) {
  const dark = sh(c, 0.7), light = sh(c, 1.2);
  switch (key) {
    case 'pissenlit': // pompon jaune sur tige courte
      stem(p, 8, 9, 15); leaf(p, 8, 13, -1); leaf(p, 8, 12, 1);
      p.disc(8, 7, 2.6, (x, y) => ((x + y) % 2 ? c : light));
      p.set(8, 7, dark);
      break;
    case 'coquelicot': // quatre pétales rouges, cœur noir
      stem(p, 8, 8, 15); leaf(p, 8, 12, 1);
      p.disc(8, 6, 3.2, c, 2.6); p.disc(6, 5, 1.4, light); p.disc(10, 5, 1.2, dark);
      p.set(8, 6, [30, 24, 20]); p.set(8, 7, [30, 24, 20]);
      break;
    case 'orchidee_bleue': // plusieurs petites fleurs étoilées
      p.line(8, 15, 8, 6, STEM); p.line(8, 10, 5, 6, STEM); p.line(8, 9, 11, 5, STEM);
      for (const [x, y] of [[8, 4], [5, 5], [11, 4]]) {
        p.set(x, y, c); p.set(x - 1, y, light); p.set(x + 1, y, c); p.set(x, y - 1, light); p.set(x, y + 1, dark);
      }
      break;
    case 'allium': // boule violette au bout d'une longue tige
      stem(p, 8, 7, 15); leaf(p, 8, 14, -1);
      p.disc(8, 4, 3.2, (x, y) => (((x * 3 + y * 5) % 4) ? c : light));
      break;
    case 'houstonie': // touffe de minuscules fleurs blanches
      blades(p, r, GREEN, 5, 3, 6);
      for (const [x, y] of [[4, 9], [8, 7], [11, 9], [6, 11], [10, 11], [13, 8]]) {
        p.set(x, y, c); p.set(x + 1, y, c); p.set(x, y + 1, c); p.set(x + 1, y + 1, YELLOW_P);
      }
      break;
    case 'tulipe_rouge': case 'tulipe_orange': case 'tulipe_blanche': case 'tulipe_rose': // coupe
      stem(p, 8, 8, 15); leaf(p, 8, 13, -1); leaf(p, 8, 11, 1);
      p.rect(6, 4, 10, 7, (x) => (x === 6 ? dark : x === 10 ? sh(c, 0.85) : c));
      p.set(6, 3, c); p.set(8, 3, light); p.set(10, 3, c); p.set(7, 4, light);
      break;
    case 'marguerite': // pétales blancs, cœur jaune
      stem(p, 8, 9, 15); leaf(p, 8, 13, 1);
      for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]]) p.line(8, 6, 8 + dx, 6 + dy, c);
      p.disc(8, 6, 1.1, YELLOW_P);
      break;
    case 'bleuet': // fleur bleue hérissée
      stem(p, 8, 8, 15); leaf(p, 8, 12, -1);
      for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 1], [2, 1], [-1, -3], [1, -3]]) p.line(8, 5, 8 + dx, 5 + dy, (t) => (t > 0.6 ? light : c));
      p.set(8, 5, dark);
      break;
    case 'muguet': // tige courbée et clochettes
      p.line(7, 15, 7, 5, STEM); p.line(7, 5, 11, 4, STEM); leaf(p, 7, 14, -1); leaf(p, 7, 12, -1);
      for (const [x, y] of [[8, 6], [10, 6], [12, 5], [11, 8]]) { p.set(x, y, c); p.set(x, y + 1, c); p.set(x - 1, y + 1, sh(c, 0.85)); }
      break;
    default:
      stem(p, 8, 8, 15); p.disc(8, 6, 2.5, c);
  }
}

/** Image 16×16 d'un état de bloc (modèles cross, crop, lily, vine). */
export function spritePixels(num) {
  const def = BLOCK_DEFS[num];
  const p = new Px();
  if (!def) return p.d;
  const key = def.key;
  const st = def.state ?? {};
  const r = rng(strHash(key + (st.half ?? '') + (st.age ?? '')));
  const c = toByte(def.top);
  if (key.startsWith('pousse_')) {
    // Pousse : tige de bois et houppier (conique pour l'épicéa, fleuri pour le cerisier).
    p.line(8, 15, 8, 8, BARK); p.set(7, 15, BARK); p.line(8, 11, 10, 9, BARK);
    if (key === 'pousse_epicea') {
      for (let y = 2; y <= 11; y++) { const w = Math.floor((y - 1) / 2.2); for (let x = 8 - w; x <= 8 + w; x++) if (r() > 0.15) p.set(x, y, sh(c, 0.8 + r() * 0.4)); }
    } else {
      p.disc(8, 6, 5, (x, y) => sh(c, 0.75 + r() * 0.45), 4.2);
      p.disc(11, 9, 2.2, (x, y) => sh(c, 0.7 + r() * 0.3));
      for (let i = 0; i < 10; i++) { const x = 3 + Math.floor(r() * 11), y = 2 + Math.floor(r() * 9); if (p.has(x, y)) p.set(x, y, sh(c, 1.25)); }
      for (let i = 0; i < 6; i++) p.set(3 + Math.floor(r() * 11), 2 + Math.floor(r() * 9), [0, 0, 0], 0); // trous
    }
    return p.d;
  }
  switch (key) {
    case 'canne_a_sucre':
      for (const x of [3, 8, 12]) {
        const off = Math.floor(r() * 4);
        for (let y = 0; y < 16; y++) {
          const node = (y + off) % 5 === 0;
          p.set(x, y, sh(c, node ? 0.72 : 1.08)); p.set(x + 1, y, sh(c, node ? 0.62 : 0.86));
        }
        p.line(x + 2, 6 + off, x + 4, 3 + off, sh(c, 0.9));
      }
      return p.d;
    case 'toile': {
      const w = [232, 232, 236];
      for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) p.line(8 - dx * 8, 8 - dy * 8, 8 + dx * 7, 8 + dy * 7, w);
      for (const rad of [3, 6]) for (let a = 0; a < 32; a++) {
        const t = (a / 32) * Math.PI * 2;
        if ((a % 4) !== 0) p.set(8 + Math.cos(t) * rad, 8 + Math.sin(t) * rad * 0.95, w);
      }
      return p.d;
    }
    case 'herbe_haute':
      blades(p, r, c, 16, 4, 11);
      return p.d;
    case 'grande_herbe':
      if (st.half === 'upper') blades(p, r, c, 11, 6, 14, 15, 2.5);
      else { blades(p, r, c, 18, 12, 16, 15, 1.5, true); }
      return p.d;
    case 'algues':
      blades(p, r, c, 9, 7, 15, 15, 2.5);
      return p.d;
    case 'fougere': {
      for (const [x0, x1, top] of [[8, 4, 3], [8, 12, 4], [7, 8, 1], [8, 2, 8], [9, 14, 8]]) {
        p.line(8, 15, x1, top, sh(c, 0.85));
        // folioles le long de la fronde
        for (let i = 1; i < 6; i++) {
          const t = i / 6, fx = 8 + (x1 - 8) * t, fy = 15 + (top - 15) * t;
          p.set(fx - 1, fy, sh(c, 1.1)); p.set(fx + 1, fy - 1, sh(c, 0.95));
        }
        void x0;
      }
      return p.d;
    }
    case 'buisson_mort': {
      const b = sh(c, 0.9);
      p.line(8, 15, 8, 9, b); p.line(8, 10, 4, 5, b); p.line(8, 9, 12, 4, b); p.line(6, 8, 3, 8, b);
      p.line(11, 6, 13, 7, b); p.line(5, 6, 5, 3, b); p.line(8, 12, 11, 10, b); p.line(11, 10, 13, 10, b); p.line(10, 5, 10, 2, b);
      return p.d;
    }
    case 'champignon_brun':
      p.rect(7, 10, 8, 15, (x) => (x === 7 ? [232, 220, 200] : [200, 186, 166]));
      p.disc(7.5, 9, 5, (x, y) => sh(c, y < 8 ? 1.12 : 0.9), 2.2);
      return p.d;
    case 'champignon_rouge':
      p.rect(7, 10, 8, 15, (x) => (x === 7 ? [232, 220, 200] : [200, 186, 166]));
      p.disc(7.5, 8, 4.2, (x, y) => sh(c, y < 7 ? 1.1 : 0.9), 3.2);
      for (const [x, y] of [[5, 7], [9, 6], [7, 5], [10, 9], [5, 9]]) p.set(x, y, WHITE_P);
      p.rect(4, 10, 11, 10, sh(c, 0.6)); p.rect(7, 10, 8, 10, [232, 220, 200]);
      return p.d;
    case 'tournesol':
      if (st.half === 'lower') {
        p.rect(7, 0, 8, 15, (x) => (x === 7 ? sh(STEM, 1.1) : STEM));
        for (const y of [4, 10]) { p.line(8, y, 13, y - 3, GREEN); p.line(9, y, 13, y - 2, GREEN_D); p.line(7, y + 3, 2, y, GREEN); }
      } else {
        p.rect(7, 9, 8, 15, (x) => (x === 7 ? sh(STEM, 1.1) : STEM));
        leaf(p, 8, 13, 1);
        p.disc(8, 5, 5, (x, y) => sh(c, 0.85 + r() * 0.3), 4.5);
        p.disc(8, 5, 2.4, (x, y) => ((x + y) % 2 ? [92, 58, 24] : [70, 42, 16]), 2.2);
      }
      return p.d;
    case 'lilas': case 'rosier': case 'pivoine': {
      // Arbuste à fleurs : feuillage dense en bas, grappes de fleurs en haut.
      const leafC = key === 'rosier' ? GREEN_D : GREEN;
      if (st.half === 'lower') {
        for (let i = 0; i < 9; i++) p.disc(2 + r() * 12, 2 + r() * 12, 1.6 + r() * 1.4, () => sh(leafC, 0.72 + r() * 0.5));
        p.line(8, 15, 8, 4, BARK); p.line(8, 10, 4, 6, BARK); p.line(8, 9, 12, 5, BARK);
        if (key === 'rosier') for (const [x, y] of [[4, 5], [11, 8]]) p.disc(x, y, 1.3, c);
      } else {
        for (let i = 0; i < 6; i++) p.disc(3 + r() * 10, 8 + r() * 7, 1.4 + r() * 1.2, () => sh(leafC, 0.72 + r() * 0.5));
        const spots = key === 'lilas' ? [[5, 4], [10, 3], [8, 7], [12, 7], [4, 8]] : key === 'rosier' ? [[5, 6], [10, 5], [8, 9], [12, 10], [4, 11]] : [[6, 5], [11, 6], [8, 9]];
        for (const [x, y] of spots) {
          if (key === 'lilas') p.disc(x, y, 1.6, (xx, yy) => sh(c, (xx + yy) % 2 ? 1.15 : 0.85), 2.4);
          else if (key === 'rosier') { p.disc(x, y, 1.4, c); p.set(x, y, sh(c, 0.6)); p.set(x - 1, y - 1, sh(c, 1.25)); }
          else { p.disc(x, y, 2.6, (xx, yy) => sh(c, 0.85 + ((xx * 7 + yy * 3) % 5) * 0.08), 2.2); p.set(x, y, sh(c, 1.25)); }
        }
      }
      return p.d;
    }
    case 'nenuphar': {
      // Feuille ronde vue de dessus, encoche en pointe, nervures claires.
      p.disc(7.5, 7.5, 7.2, () => sh(c, 0.85 + r() * 0.3));
      const d = p.d;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const a = Math.atan2(y - 7.5, x - 7.5);
        if (a > 0.2 && a < 0.75) d[(y * 16 + x) * 4 + 3] = 0;
      }
      for (const a of [-2.6, -1.6, -0.6, 1.4, 2.4]) p.line(7.5, 7.5, 7.5 + 5.5 * Math.cos(a), 7.5 + 5.5 * Math.sin(a), sh(c, 1.25));
      return p.d;
    }
    case 'lianes': {
      // Tiges pendantes avec feuilles, ajourées.
      for (const x0 of [1, 5, 9, 13]) {
        let x = x0 + Math.floor(r() * 2);
        const len = 9 + Math.floor(r() * 7);
        for (let y = 0; y < len; y++) {
          p.set(x, y, sh(c, 0.75));
          if (r() > 0.55) { p.set(x + 1, y, sh(c, 1.1)); p.set(x - 1, y + 1, sh(c, 1.0)); }
          if (r() > 0.8) x += r() > 0.5 ? 1 : -1;
        }
      }
      return p.d;
    }
    case 'champignon_carmin': case 'champignon_biscornu': {
      // Champignons de la Fournaise : pied clair, chapeau en dôme ; taches orange (biscornu)
      // ou jaunes (carmin), liseré sombre sous le chapeau.
      const carmin = key === 'champignon_carmin';
      const foot = carmin ? [214, 190, 170] : [200, 196, 176];
      p.rect(7, 9, 8, 15, (x, y) => (x === 7 ? foot : sh(foot, 0.8)));
      p.set(6, 15, sh(foot, 0.75)); p.set(9, 15, sh(foot, 0.7));
      p.disc(7.5, 7, 5.2, (x, y) => sh(c, y < 6 ? 1.15 : 0.92), 3.4);
      p.rect(3, 9, 12, 9, sh(c, 0.55));
      p.rect(7, 9, 8, 9, foot);
      const spot = carmin ? [250, 210, 90] : [250, 140, 50];
      for (const [x, y] of carmin ? [[5, 5], [9, 4], [11, 7], [4, 8]] : [[6, 4], [10, 6], [4, 7]]) p.set(x, y, spot);
      return p.d;
    }
    case 'racines_carmin': case 'racines_biscornues': {
      // Racines : touffe de filaments tordus qui se terminent en petites boules.
      for (let i = 0; i < 7; i++) {
        let x = 2 + i * 2 + (r() > 0.5 ? 1 : 0);
        const top = 3 + Math.floor(r() * 8);
        for (let y = 15; y >= top; y--) {
          p.set(x, y, sh(c, 0.7 + (15 - y) * 0.03));
          if (r() > 0.75) x += r() > 0.5 ? 1 : -1;
        }
        p.set(x, top - 1, sh(c, 1.25)); p.set(x + 1, top, sh(c, 1.1));
      }
      return p.d;
    }
    case 'feu': case 'feu_ames': {
      // Feu : silhouette de flammes (le terrain l'anime dans le shader ; l'icône reste fixe).
      const soul = key === 'feu_ames';
      const c0 = soul ? [20, 110, 150] : [190, 40, 8], c1 = soul ? [80, 210, 240] : [255, 140, 20], c2 = soul ? [210, 255, 255] : [255, 230, 120];
      for (let x = 0; x < 16; x++) {
        const h = 6 + Math.round((Math.sin(x * 1.3) * 0.5 + 0.5) * 6 + r() * 3 - Math.abs(x - 7.5) * 0.4);
        for (let y = 15; y >= 15 - h; y--) {
          const t = (15 - y) / Math.max(1, h);
          p.set(x, y, t > 0.75 ? c0 : t > 0.35 ? c1 : (Math.abs(x - 7.5) < 4 ? c2 : c1));
        }
      }
      return p.d;
    }
    case 'varech': {
      // Ruban ondulé avec des flotteurs.
      for (let y = 0; y < 16; y++) {
        const x = 7 + Math.round(Math.sin(y * 0.7) * 1.5);
        p.set(x, y, sh(c, 0.9)); p.set(x + 1, y, sh(c, 1.15)); p.set(x + 2, y, sh(c, 0.8));
        if (y % 6 === 3) { p.set(x - 1, y, sh(c, 1.3)); p.set(x - 2, y - 1, [200, 180, 60]); }
      }
      return p.d;
    }
    default:
      break;
  }
  if (def.model === 'crop') return cropSprite(p, def, r);
  drawFlower(p, key, c, r);
  p.outline([34, 60, 24], (rr, gg, bb) => !(gg > rr + 10 && gg > bb + 10)); // contour discret autour des pétales
  return p.d;
}

// --- Agriculture : cultures et récoltes ------------------------------------------------------------
// Pixel-art 16×16 dessiné d'après nature : chaque stade a sa silhouette (graines posées, levée,
// tallage, épiaison, maturité), les feuilles sont ombrées (dessus clair, dessous sombre, nervure).

const WHEAT_LEAF = hex('#5c9e34');
const WHEAT_LEAF_D = hex('#3f7826');
const STRAW = hex('#d4b260');
const STRAW_D = hex('#a07428');
const GRAIN = hex('#cf9530');
const AWN = hex('#f1e2a6');
const SEED_TAN = hex('#c79a52');
const CARROT_LEAF = hex('#4f9c2c');
const CARROT_LEAF_L = hex('#79c24a');
const CARROT = hex('#ec7a1c');
const POTATO_LEAF = hex('#3d7a2b');
const POTATO_LEAF_L = hex('#5f9c3c');
const POTATO_SKIN = hex('#c49a5c');
const BEET_LEAF = hex('#2a6226');
const BEET_LEAF_L = hex('#4c8e36');
const BEET_RED = hex('#8e1c3c');
const BEET_RIB = hex('#b8284a');
const BEET_VEIN = hex('#7e2a3a');
const SOIL_SPECK = hex('#4a3020');

/** Feuille ovale de longueur `len` partant de (x0, y0) dans la direction `ang` (y vers le bas). */
function leafBlade(p, x0, y0, ang, len, wid, col, rib = null, curl = 0, ribEnd = 0.85) {
  const steps = Math.max(2, Math.ceil(len * 2.5));
  let a = ang, x = x0, y = y0;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w = Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) * wid;
    const nx = -Math.sin(a), ny = Math.cos(a);
    for (let s = -w; s <= w + 0.01; s += 0.45) {
      const up = ny * s < -0.2 || (Math.abs(ny * s) <= 0.2 && nx * s < 0);
      p.set(x + nx * s, y + ny * s, sh(col, up ? 1.14 : 0.8));
    }
    if (rib && t > 0.08 && t < ribEnd) p.set(x, y, rib);
    x += Math.cos(a) * (len / steps); y += Math.sin(a) * (len / steps);
    a += curl / steps;
  }
  return [x, y];
}

/** Ligne courbe : de (x0, y0), angle `ang`, longueur `len`, courbure totale `curl` (radians). */
function curve(p, x0, y0, ang, len, curl, colFn) {
  const steps = Math.max(2, Math.ceil(len * 2));
  let a = ang, x = x0, y = y0;
  for (let i = 0; i <= steps; i++) {
    p.set(x, y, typeof colFn === 'function' ? colFn(i / steps) : colFn);
    x += Math.cos(a) * (len / steps); y += Math.sin(a) * (len / steps);
    a += curl / steps;
  }
  return [x, y];
}

/** Graines posées sur la terre (bas du sprite) : grains ombrés, comme fraîchement semés. */
function sownSeeds(p, spots, col, kind = 'grain') {
  for (const [x, y] of spots) {
    if (kind === 'grain') {         // grain allongé, sillon sombre
      p.set(x, y, sh(col, 1.18)); p.set(x + 1, y, col); p.set(x + 1, y - 1, sh(col, 1.05)); p.set(x + 2, y - 1, sh(col, 0.75));
      p.set(x + 1, y + 1, SOIL_SPECK);
    } else if (kind === 'cluster') { // glomérule de betterave : bosselé, liégeux
      p.set(x, y, sh(col, 1.15)); p.set(x + 1, y, sh(col, 0.85)); p.set(x, y - 1, sh(col, 1.0)); p.set(x + 1, y - 1, sh(col, 1.25));
      p.set(x + 2, y, sh(col, 0.7)); p.set(x + 1, y + 1, SOIL_SPECK);
    } else {                          // tubercule entamé (pomme de terre)
      p.rect(x, y - 1, x + 2, y, (xx, yy) => sh(col, yy < y ? 1.15 : 0.85) );
      p.set(x + 3, y, sh(col, 0.7)); p.set(x + 1, y - 2, sh(col, 1.05));
      p.set(x + 1, y, sh(col, 0.6));
    }
  }
}

function wheatSprite(p, age) {
  const R = rng(0x5eed);
  const stalks = [1, 3, 5, 7, 9, 11, 13, 14].map((x) => ({ x: x + (R() > 0.5 ? 0.4 : -0.4), h: R(), lean: (R() - 0.5) * 1.4, side: R() > 0.5 ? 1 : -1 }));
  if (age === 0) {
    // Semis : grains de blé posés dans la terre, deux germes pointent.
    sownSeeds(p, [[1, 15], [5, 14], [9, 15], [12, 14]], SEED_TAN);
    p.set(6, 13, GREEN_L); p.set(10, 14, GREEN_L); p.set(10, 13, sh(GREEN_L, 1.15));
    return p.d;
  }
  if (age <= 2) {
    // Levée : fines pousses en cornet, une ou deux feuilles qui s'écartent.
    for (const s of stalks) {
      const h = (age === 1 ? 2 : 4) + Math.round(s.h * (age === 1 ? 1 : 2));
      curve(p, s.x, 15, -Math.PI / 2 + s.lean * 0.15, h, s.side * 0.5, (t) => sh(GREEN_L, 0.85 + t * 0.3));
      if (age === 2) curve(p, s.x, 13, -Math.PI / 2 - s.side * 0.7, 2.5, s.side * 0.6, sh(WHEAT_LEAF, 1.05));
    }
    return p.d;
  }
  const t = (age - 3) / 4; // 0..1 de la montaison à la maturité
  const ripe = age === 7;
  const stemC = ripe ? STRAW : mixc(WHEAT_LEAF, STRAW, Math.max(0, (age - 5) / 2) * 0.7);
  const leafC = ripe ? STRAW_D : mixc(WHEAT_LEAF, hex('#a8a040'), Math.max(0, age - 5) * 0.3);
  for (const s of stalks) {
    const h = Math.min(15, Math.round(6 + t * 8 + s.h * 2 - (age === 3 ? 1 : 0)));
    const top = 15 - h;
    const lean = s.lean * (ripe ? 1.6 : 1);
    // Tige (paille) avec nœuds un peu plus sombres.
    p.line(s.x, 15, s.x + lean, top, (u) => sh(stemC, (Math.round(u * h) % 4 === 0 ? 0.78 : 0.95) + u * 0.12));
    // Feuilles : courtes lames qui partent de la tige vers le haut puis s'inclinent ; sèches à maturité.
    const nLeaves = ripe ? 0 : age >= 5 ? 1 : 2;
    for (let k = 0; k < nLeaves; k++) {
      const ly = 13 - k * 4 - Math.round(s.h * 2);
      if (ly <= top + 3) break;
      const dir = (k % 2 ? 1 : -1) * s.side;
      const sx = s.x + lean * ((15 - ly) / h);
      curve(p, sx + dir * 0.6, ly, -Math.PI / 2 + dir * 0.45, 3.5 + t * 2, dir * 1.3, (u) => sh(leafC, 1.12 - u * 0.3));
    }
    if (age >= 5) {
      // Épi : épillets alternés de part et d'autre de l'axe, barbes au-dessus.
      const ex = s.x + lean, len = age === 5 ? 2 : ripe ? 5 : 4;
      const earC = ripe ? GRAIN : age === 6 ? mixc(hex('#9cbf4a'), GRAIN, 0.4) : hex('#86b444');
      const nod = ripe ? Math.sign(lean || 1) : 0;
      for (let k = 0; k < len; k++) {
        const y = top + k, xo = ex + (ripe && k < 1 ? nod : 0);
        p.set(xo, y, sh(earC, k % 2 ? 0.8 : 1.15));
        p.set(xo + (k % 2 ? 1 : -1), y, sh(earC, k % 2 ? 1.08 : 0.68));
        if (ripe && k > 0 && k < len - 1) p.set(xo + (k % 2 ? -1 : 1), y, sh(earC, 0.92));
      }
      if (age >= 6) {
        const awnC = ripe ? AWN : sh(earC, 1.2);
        p.set(ex - 1 + (ripe ? nod : 0), top - 1, awnC); p.set(ex + 1 + (ripe ? nod : 0), top - 1, awnC);
        if (ripe) {
          p.set(ex + nod, top - 2, awnC); p.set(ex - 2 + nod, top, sh(awnC, 0.9)); p.set(ex + 2 + nod, top + 1, sh(awnC, 0.85));
          p.set(ex - 2 + nod, top - 2, sh(awnC, 0.8)); p.set(ex + 2 + nod, top - 1, sh(awnC, 0.8));
        }
      }
    }
  }
  return p.d;
}

/** Fane de carotte : pétioles fins et folioles très découpées. */
function carrotFrond(p, x0, y0, ang, len, col) {
  const [ex, ey] = curve(p, x0, y0, ang, len, 0.25, (u) => sh(col, 0.8 + u * 0.15));
  const steps = Math.ceil(len);
  for (let i = 2; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (ex - x0) * t, y = y0 + (ey - y0) * t;
    const side = i % 2 ? 1 : -1;
    const nx = -Math.sin(ang) * side, ny = Math.cos(ang) * side;
    p.set(x + nx, y + ny - 0.4, sh(CARROT_LEAF_L, 0.85 + (i % 3) * 0.12));
    if (t > 0.4) p.set(x + nx * 1.8, y + ny * 1.8 - 1, sh(CARROT_LEAF, 1.1));
  }
  p.set(ex, ey - 1, CARROT_LEAF_L);
}

function carrotSprite(p, age) {
  const R = rng(0xca77);
  const plants = [3, 8, 13];
  if (age === 0) {
    // Levée : deux cotylédons étroits par plant.
    for (const cx of plants) { p.set(cx, 15, STEM); p.set(cx, 14, STEM); p.set(cx - 1, 13, CARROT_LEAF_L); p.set(cx + 1, 13, CARROT_LEAF_L); p.set(cx - 2, 12, sh(CARROT_LEAF_L, 0.9)); }
    p.set(5, 15, SOIL_SPECK); p.set(11, 15, SOIL_SPECK);
    return p.d;
  }
  const t = age / 7;
  for (const cx of plants) {
    const n = Math.min(5, 2 + Math.floor(age / 2));
    const len = 2.5 + t * 8.5 + R();
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2);
      const ang = -Math.PI / 2 + spread * (0.35 + t * 0.55);
      const l = len * (1 - Math.abs(spread) * 0.25);
      if (age <= 2) curve(p, cx, 15, ang, l, 0, (u) => sh(CARROT_LEAF_L, 0.85 + u * 0.3));
      else carrotFrond(p, cx, 14, ang, l, CARROT_LEAF);
    }
    if (age >= 5) {
      // Collet orange qui sort de terre, cerné de stries.
      const w = age === 7 ? 1 : 0;
      p.rect(cx - 1, 15 - w, cx + 1, 15, (x, y) => sh(CARROT, x === cx - 1 ? 1.15 : x === cx + 1 ? 0.78 : 1));
      if (age === 7) { p.set(cx, 14, sh(CARROT, 1.2)); p.set(cx + 1, 15, sh(CARROT, 0.65)); p.set(cx - 1, 13, STEM); p.set(cx + 1, 13, STEM); }
    }
  }
  return p.d;
}

function potatoSprite(p, age) {
  const R = rng(0x9071);
  if (age === 0) {
    // Plant juste mis en terre : morceaux de tubercule, germes violacés.
    sownSeeds(p, [[2, 15], [11, 15]], POTATO_SKIN, 'tuber');
    p.set(3, 12, hex('#8a5a8a')); p.set(4, 12, hex('#b07ab0')); p.set(12, 12, hex('#8a5a8a')); p.set(12, 11, hex('#b07ab0'));
    p.set(7, 15, SOIL_SPECK);
    return p.d;
  }
  const t = age / 7, ripe = age === 7;
  for (const cx of [3, 8, 13]) {
    const h = Math.round(2 + t * 9 + R() * 1.5);
    const stems = age < 3 ? 1 : 3;
    for (let s = 0; s < stems; s++) {
      const ang = -Math.PI / 2 + (s - (stems - 1) / 2) * 0.55;
      const [ex, ey] = curve(p, cx, 15, ang, h, (s - 1) * 0.25, (u) => sh(STEM, 0.8 + u * 0.3));
      // Feuilles composées : folioles ovales opposées le long de la tige, une terminale.
      const nl = age < 3 ? 1 : Math.min(3, 1 + Math.floor(age / 2.5));
      for (let k = 0; k < nl; k++) {
        const u = 0.45 + (k / Math.max(1, nl)) * 0.5;
        const lx = cx + (ex - cx) * u, ly = 15 + (ey - 15) * u;
        const leafC = ripe && k === 0 ? mixc(POTATO_LEAF, hex('#9a9a3a'), 0.5) : (k % 2 ? POTATO_LEAF : POTATO_LEAF_L);
        const sz = 1.2 + t * 1.3;
        leafBlade(p, lx, ly, ang - 1.1, sz + 0.8, 0.9 + t * 0.5, leafC, null, -0.4);
        leafBlade(p, lx, ly, ang + 1.1, sz + 0.8, 0.9 + t * 0.5, leafC, null, 0.4);
      }
      leafBlade(p, ex, ey + 1, ang, 1.5 + t * 1.5, 0.9 + t * 0.6, POTATO_LEAF_L, sh(POTATO_LEAF, 0.8));
      if (age >= 6 && s === 1) {
        // Fleurs : cinq pétales blancs (mauves en bord) et cœur jaune en cône.
        const fx = Math.round(ex), fy = Math.round(ey) - 2;
        const pet = ripe ? WHITE_P : hex('#e8dcef');
        p.set(fx - 1, fy, pet); p.set(fx + 1, fy, sh(pet, 0.92)); p.set(fx, fy - 1, pet); p.set(fx, fy + 1, hex('#c9b0d8'));
        p.set(fx, fy, YELLOW_P);
        if (ripe) { p.set(fx - 1, fy - 1, hex('#d9c3e6')); p.set(fx + 1, fy + 1, hex('#bda0cf')); }
      }
    }
    if (ripe) { p.set(cx - 2, 15, POTATO_SKIN); p.set(cx - 1, 15, sh(POTATO_SKIN, 0.8)); }
  }
  return p.d;
}

function beetSprite(p, age) {
  if (age === 0) {
    // Glomérules semés, deux germes à tige rouge.
    sownSeeds(p, [[1, 15], [6, 15], [11, 14]], hex('#8c6038'), 'cluster');
    p.set(4, 14, BEET_RIB); p.set(4, 13, BEET_RIB); p.set(3, 12, BEET_LEAF_L); p.set(5, 12, BEET_LEAF_L);
    p.set(13, 13, BEET_RIB); p.set(12, 12, BEET_LEAF_L); p.set(14, 12, sh(BEET_LEAF_L, 0.85));
    return p.d;
  }
  const t = age / 3;
  for (const [cx, phase] of [[3, 0.2], [8, -0.1], [13, 0.15]]) {
    const n = age === 1 ? 2 : 3;
    const len = 4 + t * 7;
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) / Math.max(0.5, (n - 1) / 2);
      const ang = -Math.PI / 2 + spread * (0.25 + t * 0.4) + phase * t;
      // Pétiole rouge, puis limbe ovale gaufré à nervure rouge.
      const pl = len * 0.35;
      const [px, py] = curve(p, cx, 15, ang, pl, 0, BEET_RIB);
      const col = i % 2 ? BEET_LEAF : BEET_LEAF_L;
      leafBlade(p, px, py, ang, len * 0.7, age === 1 ? 0.75 : 0.8 + t * 1.2, col, age >= 2 ? BEET_VEIN : null, spread * 0.35 * t, 0.6);
    }
    if (age >= 2) {
      // Racine : collet bombé pourpre qui sort de terre, reflet, radicelle.
      const r = age === 3 ? 1.6 : 0.9;
      p.disc(cx, 15 - r + 0.6, r + 0.4, (x, y) => sh(BEET_RED, (x < cx && y < 15 - r + 0.6) ? 1.3 : x > cx ? 0.72 : 1), r);
      if (age === 3) { p.set(cx - 1, 13, sh(BEET_RED, 1.45)); p.set(cx, 12, BEET_RIB); }
    }
  }
  return p.d;
}

function cropSprite(p, def, r) {
  const st = def.state;
  const max = def.base.states.age.length - 1;
  const t = (st.age ?? 0) / max; // 0..1
  const ripe = st.age === max;
  const c = toByte(def.top);
  switch (def.key) {
    case 'culture_ble': return wheatSprite(p, st.age ?? 0);
    case 'culture_carottes': return carrotSprite(p, st.age ?? 0);
    case 'culture_pommes_de_terre': return potatoSprite(p, st.age ?? 0);
    case 'culture_betteraves': return beetSprite(p, st.age ?? 0);
    case 'culture_verrue_ardente': {
      // Verrue ardente : bourgeons charnus qui gonflent et rougissent avec l'âge.
      const age = st.age ?? 0;
      const col = mixc([150, 60, 50], c, Math.min(1, t + 0.2));
      const spots = [[3, 13], [8, 12], [12, 13], [5, 9], [10, 8], [7, 5], [13, 10], [2, 10]];
      const n = 3 + age * 2;
      for (let i = 0; i < Math.min(n, spots.length); i++) {
        const [x, y0] = spots[i];
        const y = Math.max(y0, 15 - 2 - age * 3 + (i % 3));
        p.line(x, 15, x, y + 1, sh(col, 0.6));
        p.disc(x, y, 0.8 + age * 0.45, (xx, yy) => sh(col, yy < y ? 1.2 : 0.85));
        if (ripe) p.set(x - 1, y - 1, [255, 120, 100]);
      }
      return p.d;
    }
    default:
      blades(p, r, c, 8, 2, 2 + Math.round(t * 12));
      return p.d;
  }
}

// --- Récoltes : icônes d'objets dessinées pixel par pixel ------------------------------------------
// Volumes ombrés (lumière en haut à gauche), reflets, détails de surface et contour sombre.

const OUTLINE = [38, 26, 18];

/** Ellipse pleine tournée de `ang`, ombrée selon la lumière haut-gauche ; `tex(x, y, u, v, k)` affine la couleur. */
function blob(p, cx, cy, rx, ry, ang, col, tex = null) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const R = Math.ceil(Math.max(rx, ry)) + 1;
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      // Normale approchée de la sphère aplatie, éclairée depuis le haut-gauche.
      const nz = Math.sqrt(Math.max(0, 1 - d));
      const lx = dx / Math.max(rx, ry), ly = dy / Math.max(rx, ry);
      let k = 0.62 + 0.42 * Math.max(0, -lx * 0.55 - ly * 0.65 + nz * 0.55) + (d > 0.72 ? -0.1 : 0);
      let c = sh(col, k);
      if (tex) c = tex(x, y, u, v, k, c) ?? c;
      if (c) p.set(x, y, c);
    }
  }
}

function itemSprite(key) {
  const p = new Px();
  const R = rng(strHash(key));
  switch (key) {
    case 'graines_ble': {
      // Grains de blé : ovales dorés, sillon ventral sombre, pointe claire.
      for (const [x, y, a] of [[4, 4, 0.6], [10, 3, -0.4], [7, 8, 0.2], [3, 11, -0.7], [12, 9, 0.9], [9, 13, -0.2], [13, 14, 0.4]]) {
        blob(p, x, y, 2.0, 1.2, a, SEED_TAN, (xx, yy, u, v, k, c) => (Math.abs(v) < 0.25 && Math.abs(u) < 0.7 ? sh(SEED_TAN, k * 0.72) : c));
      }
      break;
    }
    case 'graines_betterave': {
      // Glomérules de betterave : grappes liégeuses bosselées, brun-ocre.
      const col = hex('#8f6238');
      for (const [x, y] of [[4, 4], [11, 5], [6, 11], [12, 12]]) {
        for (let i = 0; i < 4; i++) blob(p, x + (R() - 0.5) * 2.4, y + (R() - 0.5) * 2.4, 1.4, 1.3, 0, sh(col, 0.9 + R() * 0.25));
        p.set(x, y, sh(col, 0.55));
      }
      break;
    }
    case 'graines_citrouille': {
      // Pépins de courge : plats, en goutte, ourlet plus clair.
      for (const [x, y, a] of [[4, 4, 0.5], [11, 4, -0.6], [7, 10, 0.1], [12, 12, 1.0], [3, 12, -0.3]]) {
        blob(p, x, y, 2.4, 1.6, a, hex('#e9dcae'), (xx, yy, u, v, k, c) => (u * u + v * v > 0.6 ? sh(hex('#f6efd2'), k) : c));
      }
      break;
    }
    case 'ble': {
      // Gerbe de blé : tiges liées par un brin, épis barbus en éventail.
      for (const [x1, y1] of [[2, 3], [5, 1], [9, 1], [12, 3], [7, 2]]) {
        p.line(7.5, 15, x1 + 1, y1 + 4, (u) => sh(STRAW, 0.85 + u * 0.2));
        for (let k = 0; k < 4; k++) { p.set(x1 + 1 + (k % 2 ? 0 : -1), y1 + k + 1, sh(GRAIN, k % 2 ? 0.82 : 1.12)); p.set(x1 + 1 + (k % 2 ? 1 : 0), y1 + k + 1, sh(GRAIN, k % 2 ? 1.05 : 0.75)); }
        p.set(x1, y1, AWN); p.set(x1 + 2, y1 - 1, sh(AWN, 0.9));
      }
      p.rect(6, 10, 9, 11, (x, y) => sh(hex('#8a5a24'), y === 10 ? 1.1 : 0.8));
      break;
    }
    case 'pain': {
      // Bâtard : croûte dorée foncée au bord, grignes claires, farine.
      const crust = hex('#c47c32');
      blob(p, 8, 8.5, 7, 4, -0.55, crust, (x, y, u, v, k, c) => {
        if (Math.abs(((u + 1) * 3.2) % 2 - 1) < 0.35 && Math.abs(v) < 0.55 && Math.abs(u) < 0.8) return sh(hex('#ecc27a'), k * 1.05);
        if (hashPix(x, y, 7) > 0.93 && v < 0) return hex('#f2e6cc');
        return c;
      });
      break;
    }
    case 'carotte': {
      // Racine effilée en diagonale, stries annulaires, fanes au collet.
      blob(p, 8.5, 8.5, 7.2, 2.4, 0.78, CARROT, (x, y, u, v, k, c) => {
        const w = 2.4 * (0.45 + 0.55 * (1 - (u + 1) / 2));
        if (Math.abs(v * 2.4) > w + 0.4) return null;
        if (Math.abs(((u + 1) * 5.5) % 1 - 0.5) < 0.1 && v > -0.3) return sh(CARROT, k * 0.72);
        return c;
      });
      for (const [dx, dy] of [[-2, -4], [0, -5], [-4, -2], [-5, 0]]) {
        p.line(4, 4, 4 + dx, 4 + dy, sh(CARROT_LEAF, 0.9));
        p.set(4 + dx - 1, 4 + dy, CARROT_LEAF_L); p.set(4 + dx, 4 + dy - 1, CARROT_LEAF_L);
      }
      p.set(3, 3, sh(CARROT_LEAF, 0.7));
      break;
    }
    case 'pomme_de_terre': case 'pomme_de_terre_cuite': {
      // Tubercule irrégulier : yeux en creux, lenticelles, reflet ; cuite : peau brune, chair qui éclate.
      const cooked = key === 'pomme_de_terre_cuite';
      const skin = cooked ? hex('#9a6430') : POTATO_SKIN;
      blob(p, 8, 8.5, 6.4, 4.8, 0.35, skin, (x, y, u, v, k, c) => {
        if (hashPix(x, y, 3) > 0.9) return sh(skin, k * 0.8);
        if (hashPix(x, y, 5) > 0.95) return sh(skin, k * 1.15);
        return c;
      });
      blob(p, 12.5, 11, 2.2, 2, 0, skin);
      if (cooked) {
        for (let x = 4; x <= 12; x++) { const y = 7 + Math.round(Math.sin(x * 1.3) * 0.7 + (x - 8) * 0.35); p.set(x, y, hex('#f6dc78')); p.set(x, y - 1, hex('#fbeaa2')); if (x > 5 && x < 11) p.set(x, y + 1, hex('#e3b84e')); }
      } else {
        for (const [x, y] of [[5, 6], [10, 8], [7, 11], [12, 11]]) { p.set(x, y, sh(skin, 0.55)); p.set(x + 1, y, sh(skin, 0.8)); }
      }
      break;
    }
    case 'betterave': {
      // Racine ronde pourpre, reflet, radicelle pivotante, pétioles rouges et feuilles.
      blob(p, 8, 9.5, 5, 4.6, 0, BEET_RED, (x, y, u, v, k, c) => (Math.abs(u - v * 0.3) < 0.08 && v > 0 ? sh(BEET_RED, k * 0.75) : c));
      p.line(8, 14, 9, 15, sh(BEET_RED, 0.7)); p.set(10, 15, sh(BEET_RED, 0.6));
      p.set(6, 7, sh(BEET_RED, 1.6)); p.set(5, 8, sh(BEET_RED, 1.35));
      for (const [x1, y1, a] of [[4, 1, -2.0], [8, 0, -1.6], [12, 1, -1.1]]) {
        p.line(8, 5, x1, y1 + 3, BEET_RIB);
        leafBlade(p, x1, y1 + 3, a, 3, 1.3, BEET_LEAF_L, BEET_RIB);
      }
      break;
    }
    default: return null;
  }
  p.outline(OUTLINE);
  return p.d;
}

// --- Icônes des blocs -----------------------------------------------------------------------

// Projection isométrique de l'icône : (x, y, z) dans 0..1 → pixels du canvas 32×32.
const iso = (x, y, z) => [16 + (x - z) * 14, 2 + (x + z) * 7 + (1 - y) * 14];

/** Remplit un polygone avec un grain pixelisé (comme les faces des cubes). */
function fillFace(ctx, pts, color, k, seed, opts = {}) {
  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.clip();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs) / 2) * 2), x1 = Math.min(32, Math.max(...xs));
  const y0 = Math.max(0, Math.floor(Math.min(...ys) / 2) * 2), y1 = Math.min(32, Math.max(...ys));
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      let kk = k * (0.9 + hashPix(x, y, seed) * 0.2);
      if (opts.boards && (y >> 1) % 4 === 0) kk *= 0.75;
      ctx.fillStyle = rgbArr(color, kk);
      if (opts.alpha) ctx.globalAlpha = opts.alpha;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.restore();
}

/** Icône en boîtes isométriques (escaliers, dalles, barrières, murets, lits…). */
function drawIsoBoxes(ctx, def, boxes) {
  const sorted = [...boxes].sort((a, b) => (a[0] + a[2] + a[1] * 0.01) - (b[0] + b[2] + b[1] * 0.01));
  const boards = def.pattern === 'planks' || def.pattern === 'door';
  for (const [bi, b] of sorted.entries()) {
    const [x0, y0, z0, x1, y1, z1] = b;
    const top = b[6] === 'blanket' ? def.top : b[6] === 'sheet' || b[6] === 'pillow' ? [0.94, 0.94, 0.9] : def.top;
    const side = b[6] === 'blanket' ? def.top : b[6] === 'sheet' || b[6] === 'pillow' ? [0.9, 0.9, 0.86] : def.side;
    const wood = b[6] === 'wood';
    const o = { boards: boards || wood };
    fillFace(ctx, [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)], wood ? def.side : top, 1.0, def.num + bi, o);
    fillFace(ctx, [iso(x0, y1, z1), iso(x1, y1, z1), iso(x1, y0, z1), iso(x0, y0, z1)], side, 0.8, def.num + bi + 7, o);
    fillFace(ctx, [iso(x1, y1, z1), iso(x1, y1, z0), iso(x1, y0, z0), iso(x1, y0, z1)], side, 0.62, def.num + bi + 13, o);
  }
}

/** Sprite 16×16 agrandi ×2 (plantes). */
function drawSprite(ctx, pixels) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const i = (y * 16 + x) * 4;
    if (pixels[i + 3] < 128) continue;
    ctx.fillStyle = `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`;
    ctx.fillRect(x * 2, y * 2, 2, 2);
  }
}

/** Porte vue de face : cadre, lattes et fenêtre (même forme que le motif du terrain, par essence). */
function drawDoor(ctx, def) {
  const ess = ESSENCES.indexOf(def.key.replace(/^porte_/, ''));
  const c = def.side;
  for (let y = 0; y < 32; y++) {
    for (let x = 8; x < 24; x++) {
      const px = (x - 8), py = y;           // 16 × 32
      const lp = [px, 15 - (py % 16)];      // pixel dans la moitié (y vers le haut)
      const upper = py < 16;
      let k = 0.85 + 0.12 * hashPix(px >> 1, py, ess + 3);
      const frame = px <= 1 || px >= 14 || py <= 1 || py >= 30 || py === 15 || py === 16;
      if (frame) k = 1.0;
      else if ((px - 2) % 3 === 0) k *= 0.82;
      if (upper && doorWindow(ess, lp)) { ctx.fillStyle = 'rgba(0,0,0,0)'; continue; }
      ctx.fillStyle = rgbArr(c, k);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#4a4a4a'; ctx.fillRect(20, 19, 2, 2);
}

function doorWindow(ess, [x, y]) {
  const inR = (x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  if (ess === 0) return inR(3, 5, 6, 12) || inR(9, 5, 12, 12);
  if (ess === 2) return inR(3, 4, 12, 12) && x % 3 !== 2 && y % 3 !== 0;
  if (ess === 3) return inR(4, 6, 11, 12) && x !== 7 && x !== 8 && y !== 9;
  if (ess === 4) return [4, 5, 10, 11].includes(x) && y >= 3 && y <= 12;
  if (ess === 5) return inR(6, 7, 9, 11);
  if (ess === 6) return Math.hypot(x + 0.5 - 8, y + 0.5 - 8.5) < 4.6 && x !== 7 && x !== 8 && y !== 8;
  return false;
}

function drawLadder(ctx, def) {
  for (const x of [6, 22]) { ctx.fillStyle = rgbArr(def.side, 1.05); ctx.fillRect(x, 1, 2, 30); ctx.fillStyle = rgbArr(def.side, 0.75); ctx.fillRect(x + 2, 1, 2, 30); }
  for (let y = 4; y < 32; y += 8) { ctx.fillStyle = rgbArr(def.side, 0.95); ctx.fillRect(8, y, 14, 2); ctx.fillStyle = rgbArr(def.side, 0.7); ctx.fillRect(8, y + 2, 14, 1); }
}

function drawPane(ctx, def) {
  if (def.pattern === 'glass') {
    ctx.fillStyle = 'rgba(200,228,236,0.35)'; ctx.fillRect(2, 2, 28, 28);
    ctx.fillStyle = rgbArr(def.side, 1.05);
    ctx.fillRect(2, 2, 28, 2); ctx.fillRect(2, 28, 28, 2); ctx.fillRect(2, 2, 2, 28); ctx.fillRect(28, 2, 2, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 5; i++) { ctx.fillRect(18 + i * 2, 22 - i * 2, 2, 2); ctx.fillRect(8 + i * 2, 14 - i * 2, 2, 2); }
  } else {
    for (let x = 2; x < 32; x += 8) { ctx.fillStyle = rgbArr(def.side, 1.15); ctx.fillRect(x + 2, 2, 2, 28); ctx.fillStyle = rgbArr(def.side, 0.75); ctx.fillRect(x + 4, 2, 2, 28); }
    ctx.fillStyle = rgbArr(def.side, 0.95); ctx.fillRect(2, 4, 28, 2); ctx.fillRect(2, 26, 28, 2);
  }
}

function drawLantern(ctx, def) {
  const frame = def.side;
  ctx.fillStyle = rgbArr(frame, 1.1); ctx.fillRect(13, 2, 6, 2); ctx.fillRect(14, 4, 4, 2);
  ctx.fillStyle = rgbArr(frame, 1.0); ctx.fillRect(9, 8, 14, 3); ctx.fillRect(9, 26, 14, 3);
  ctx.fillStyle = rgbArr(frame, 0.8); ctx.fillRect(9, 11, 2, 15); ctx.fillRect(21, 11, 2, 15);
  ctx.fillStyle = rgbArr(def.top, 1.0); ctx.fillRect(11, 11, 10, 15);
  ctx.fillStyle = '#fff1b8'; ctx.fillRect(14, 14, 4, 8);
  ctx.fillStyle = rgbArr(frame, 0.8); ctx.fillRect(15, 11, 2, 15);
}

function drawBlock(ctx, def) {
  // Cube isométrique 32×32 : dessus, côté gauche, côté droit, avec un grain pixelisé.
  const faces = [
    { pts: [[16, 2], [30, 9], [16, 16], [2, 9]], color: def.top, k: 1.0 },
    { pts: [[2, 9], [16, 16], [16, 30], [2, 23]], color: def.side, k: 0.8 },
    { pts: [[16, 16], [30, 9], [30, 23], [16, 30]], color: def.side, k: 0.62 },
  ];
  const glass = def.pattern === 'glass';
  faces.forEach((f, fi) => {
    ctx.save();
    ctx.beginPath();
    f.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        let k = f.k * (0.9 + hashPix(x, y, def.num * 3 + fi) * 0.2);
        let col = f.color;
        if (def.pattern === 'ore' || def.pattern === 'ore_deep') {
          const speck = hashPix(x >> 2, y >> 2, def.num) > 0.62 && hashPix(x, y, 9) > 0.3;
          if (!speck) col = def.pattern === 'ore' ? [0.52, 0.52, 0.52] : [0.31, 0.31, 0.34];
        }
        // Bûche : stries verticales d'écorce sur les côtés, cernes sur le dessus.
        if (def.pattern === 'log') {
          if (fi > 0) k *= (x >> 1) % 3 === 0 ? 0.7 : 1.05;
          else { const d = Math.hypot(x - 16, (y - 9) * 2); k *= Math.floor(d / 4) % 2 ? 0.85 : 1.05; }
        }
        // Terre : grains d'humus et petits cailloux ; terre labourée : billons sur le dessus, couche arable sombre.
        if (def.pattern === 'dirt' || def.pattern === 'farmland' || (def.pattern === 'grass' && fi > 0 && y > 12 + (fi === 1 ? (x - 2) / 2 : (30 - x) / 2))) {
          const hp = hashPix(x, y, 31);
          if (hp > 0.88) k *= 0.62;
          else if (hp < 0.03) col = [0.55, 0.5, 0.45];
        }
        if (def.pattern === 'farmland') {
          if (fi === 0) {
            const z = ((y + 1 - 2) / 7 - (x + 1 - 16) / 14) / 2;
            k *= Math.floor(z * 7 + 0.3) & 1 ? 1.12 : 0.66;
          } else {
            const top = fi === 1 ? 9 + (x - 2) / 2 : 9 + (30 - x) / 2;
            if (y < top + 3) k *= 0.7;
          }
        }
        // Planches : lattes horizontales séparées par un joint sombre.
        if (def.pattern === 'planks' || def.pattern === 'chest' || def.pattern === 'table') {
          if (fi > 0 && (y >> 1) % 4 === 0) k *= 0.72;
        }
        if (def.pattern === 'cobble' || def.pattern === 'furnace' || def.pattern === 'cobble_mossy') k *= hashPix(x >> 2, y >> 2, 5) > 0.5 ? 1.08 : 0.85;
        if (def.pattern === 'cobble_mossy' && hashPix(x >> 2, y >> 2, 17) > 0.6) col = [0.32, 0.46, 0.2];
        if (def.pattern === 'brick' && fi > 0) k *= ((y >> 1) % 3 === 0 || ((x >> 1) + ((y >> 3) % 2) * 2) % 5 === 0) ? 1.3 : 1;
        if (def.pattern.startsWith('stone_bricks') && fi > 0 && ((y >> 1) % 4 === 0 || ((x >> 1) + ((y >> 3) % 2) * 4) % 8 === 0)) k *= 0.7;
        if (def.pattern === 'stone_bricks_mossy' && hashPix(x >> 2, y >> 2, 23) > 0.65) col = [0.32, 0.46, 0.2];
        if (def.pattern === 'wool') k *= ((x >> 1) + (y >> 1)) % 3 === 0 ? 0.9 : 1.02;
        if (def.pattern === 'metal') k *= (x + y) % 12 < 2 ? 1.15 : 1;
        if (def.pattern === 'bookshelf' && fi > 0) {
          const row = (y >> 1) % 8;
          if (row > 1 && row < 7) { col = [[0.55, 0.16, 0.14], [0.16, 0.3, 0.55], [0.2, 0.45, 0.2], [0.6, 0.48, 0.2]][((x >> 2) + (y >> 4)) % 4]; }
        }
        if ((def.pattern === 'pumpkin' || def.pattern === 'cactus') && fi > 0) k *= (x >> 1) % 4 === 0 ? 0.75 : 1;
        if (def.pattern === 'melon' && fi > 0) k *= (x >> 1) % 4 < 2 ? 1.2 : 0.9;
        if (def.pattern === 'hay' && fi > 0 && ((y >> 1) % 8 === 2 || (y >> 1) % 8 === 5)) col = [0.55, 0.22, 0.15];
        if (def.pattern === 'glowstone' || def.pattern === 'magma') k *= hashPix(x >> 2, y >> 2, 31) > 0.5 ? 1.2 : 0.75;
        // Fournaise.
        if (def.pattern === 'netherrack' || def.pattern === 'nylium') k *= hashPix(x >> 2, y >> 2, 41) > 0.5 ? 1.1 : 0.82;
        if (def.pattern === 'nylium' && fi > 0) {
          const edgeY = fi === 1 ? 9 + (x - 2) / 2 : 16 - (x - 16) / 2;
          if (y < edgeY + 3 + hashPix(x, 0, 4) * 3) col = def.top; else col = def.side;
        }
        if (def.pattern === 'ore_nether') {
          const speck = hashPix(x >> 2, y >> 2, def.num) > 0.6 && hashPix(x, y, 9) > 0.3;
          if (!speck) col = [0.43, 0.165, 0.15];
        }
        if (def.pattern === 'nether_bricks' && fi > 0 && ((y >> 1) % 3 === 0 || ((x >> 1) + ((y >> 2) % 2) * 2) % 4 === 0)) k *= 0.5;
        if (def.pattern === 'nether_bricks' && fi === 0 && ((x + y) >> 1) % 4 === 0) k *= 0.6;
        if ((def.pattern === 'basalt' || def.pattern === 'stem') && fi > 0) k *= (x >> 1) % 2 === 0 ? 0.8 : 1.08;
        if (def.pattern === 'blackstone_gilded' && hashPix(x >> 2, y >> 2, 51) > 0.7) col = [0.95, 0.75, 0.22];
        if (def.pattern === 'shroomlight') k *= ((x >> 2) + (y >> 2)) % 2 ? 1.15 : 0.85;
        if (def.pattern === 'wart') k *= hashPix(x >> 2, y >> 2, 61) > 0.5 ? 1.15 : 0.8;
        if (def.pattern === 'soul_sand' && fi > 0 && (x >> 1) % 4 === 1 && (y >> 1) % 6 === 3) k *= 0.5;
        if (def.pattern === 'ancient_debris') k *= ((y >> 1) + Math.round(Math.sin(x * 0.4) * 2)) % 3 === 0 ? 0.75 : 1.05;
        if (def.pattern === 'grass' && fi > 0) {
          const edgeY = fi === 1 ? 9 + (x - 2) / 2 : 16 - (x - 16) / 2; // haut du côté
          if (y < edgeY + 3 + hashPix(x, 0, 4) * 3) col = def.top;
        }
        if (glass) {
          const edge = x < 4 || x > 27 || hashPix(x, y, 3) > 0.92;
          ctx.fillStyle = edge ? rgbArr(col, 1.05) : rgbArr(col, k);
          ctx.globalAlpha = edge ? 1 : 0.3;
        } else ctx.fillStyle = rgbArr(col, k);
        ctx.fillRect(x, y, 2, 2);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  });
  if (glass) {
    ctx.strokeStyle = rgbArr(def.side, 1.1);
    ctx.lineWidth = 1.5;
    for (const f of faces) {
      ctx.beginPath();
      f.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.stroke();
    }
  }
}

function drawTorch(ctx) {
  ctx.fillStyle = '#5a3e1e'; ctx.fillRect(14, 12, 4, 18);
  ctx.fillStyle = '#8a6232'; ctx.fillRect(14, 12, 2, 18);
  ctx.fillStyle = '#ff8a1c'; ctx.fillRect(12, 6, 8, 8);
  ctx.fillStyle = '#ffd36a'; ctx.fillRect(14, 4, 4, 8);
  ctx.fillStyle = '#fff6c8'; ctx.fillRect(14, 8, 2, 2);
}

/** Boîtes représentatives d'un modèle pour son icône (barrières raccordées, lit entier…). */
function iconBoxes(def) {
  switch (def.model) {
    case 'fence': case 'wall': return modelBoxes(def, CONN.n | CONN.s);
    case 'pane': return modelBoxes(def, CONN.n | CONN.s);
    case 'stairs': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'w' })]);
    case 'fence_gate': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e' })]);
    case 'bed': {
      // Pied et tête à l'échelle d'un seul bloc.
      const foot = modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e', part: 'foot' })]);
      const head = modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e', part: 'head' })]);
      const s = (b, dx) => [(b[0] + dx) / 2, b[1], b[2], (b[3] + dx) / 2, b[4], b[5], b[6]];
      return [...foot.map((b) => s(b, 0)), ...head.map((b) => s(b, 1))].map((b) => [b[0], b[1] * 0.9, b[2], b[3], b[4] * 0.9 + 0.05, b[5], b[6]]);
    }
    default: return modelBoxes(def);
  }
}

function drawBlockIcon(ctx, def) {
  switch (def.model) {
    case 'torch': drawTorch(ctx); return;
    case 'cross': case 'crop': case 'lily': case 'vine': {
      const n = def.base.states?.half ? withState(def.num, { half: def.key === 'grande_herbe' ? 'lower' : 'upper' }) : def.num;
      drawSprite(ctx, spritePixels(n));
      return;
    }
    case 'door': drawDoor(ctx, def); return;
    case 'ladder': drawLadder(ctx, def); return;
    case 'pane': drawPane(ctx, def); return;
    case 'lantern': drawLantern(ctx, def); return;
    case 'cube': case 'liquid': drawBlock(ctx, def); return;
    default: drawIsoBoxes(ctx, def, iconBoxes(def));
  }
}

const cache = new Map();

/** Canvas 32×32 de l'icône (mis en cache). */
export function iconCanvas(key) {
  if (cache.has(key)) return cache.get(key).canvas;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  const item = getItem(key);
  if (item?.kind === 'block') {
    drawBlockIcon(ctx, BLOCK_DEFS[item.block]);
  } else if (item && itemSprite(key)) {
    drawSprite(ctx, itemSprite(key));
  } else if (item) {
    const shape = SHAPE_BY_KEY[key] ?? item.icon?.shape;
    drawMask(ctx, MASKS[shape] ?? MASKS.lump, item.icon?.color ?? '#888888', shape === 'bucket');
  }
  cache.set(key, { canvas, url: null });
  return canvas;
}

/** URL data: de l'icône, pour les <img> / background CSS. */
export function iconURL(key) {
  iconCanvas(key);
  const entry = cache.get(key);
  if (!entry.url) entry.url = entry.canvas.toDataURL();
  return entry.url;
}
