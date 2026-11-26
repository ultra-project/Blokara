// Icônes d'objets générées par code (cahier des charges §11.5 : style original, aucune texture reprise).
// Blocs : petit cube isométrique. Objets : silhouettes pixel-art 16×16 colorées selon le matériau.
import { getItem } from './items.js';
import { BLOCK_DEFS } from '../world/blocks.js';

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
};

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

function drawBlock(ctx, def) {
  // Cube isométrique 32×32 : dessus, côté gauche, côté droit, avec un grain pixelisé.
  const faces = [
    { pts: [[16, 2], [30, 9], [16, 16], [2, 9]], color: def.top, k: 1.0 },
    { pts: [[2, 9], [16, 16], [16, 30], [2, 23]], color: def.side, k: 0.8 },
    { pts: [[16, 16], [30, 9], [30, 23], [16, 30]], color: def.side, k: 0.62 },
  ];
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
        // Planches : lattes horizontales séparées par un joint sombre.
        if (def.pattern === 'planks' || def.pattern === 'chest' || def.pattern === 'table') {
          if (fi > 0 && (y >> 1) % 4 === 0) k *= 0.72;
        }
        if (def.pattern === 'cobble' || def.pattern === 'furnace') k *= hashPix(x >> 2, y >> 2, 5) > 0.5 ? 1.08 : 0.85;
        if (def.pattern === 'brick' && fi > 0) k *= ((y >> 1) % 3 === 0 || ((x >> 1) + ((y >> 3) % 2) * 2) % 5 === 0) ? 1.3 : 1;
        if (def.pattern === 'grass' && fi > 0) {
          const edgeY = fi === 1 ? 9 + (x - 2) / 2 : 16 - (x - 16) / 2; // haut du côté
          if (y < edgeY + 3 + hashPix(x, 0, 4) * 3) col = def.top;
        }
        ctx.fillStyle = rgbArr(col, k);
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.restore();
  });
}

function drawTorch(ctx) {
  ctx.fillStyle = '#5a3e1e'; ctx.fillRect(14, 12, 4, 18);
  ctx.fillStyle = '#8a6232'; ctx.fillRect(14, 12, 2, 18);
  ctx.fillStyle = '#ff8a1c'; ctx.fillRect(12, 6, 8, 8);
  ctx.fillStyle = '#ffd36a'; ctx.fillRect(14, 4, 4, 8);
  ctx.fillStyle = '#fff6c8'; ctx.fillRect(14, 8, 2, 2);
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
    const def = BLOCK_DEFS[item.block];
    if (def.model === 'torch') drawTorch(ctx);
    else drawBlock(ctx, def);
  } else if (item) {
    drawMask(ctx, MASKS[item.icon?.shape] ?? MASKS.lump, item.icon?.color ?? '#888888', item.icon?.shape === 'bucket');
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
