// Icônes d'objets générées par code (cahier des charges §11.5 : style original, aucune texture reprise).
// Blocs : petit cube isométrique, boîtes isométriques (escaliers, dalles…) ou sprite plat (plantes, portes…). Objets : silhouettes pixel-art 16×16 colorées selon le matériau.
import { drawBannerPatternIcon, drawTemplateIcon } from './patternIcons.js';
import { getItem } from './items.js';
import { BLOCK_DEFS, BLOCK_STYLE, withState } from '../world/blocks.js';
import { explosivePixel } from './explosiveTexture.js';
import { modelBoxes, CONN, POLE, ESSENCES, boxStyleColor, WORKBENCH_ROLE, sawRole } from '../world/mesher.js';
import { STATION_MODELS, stationRole, stationOffset, stationEndsX } from '../world/stationModels.js';
import { MASKS_OBJETS } from './iconMasks.js';
import { TEX_SET, TEX_FRONT, TEX_ROLE, TEX_ROLES, TEX_VARIANT, texPixel, texPixelA, texTile, texAlpha } from '../world/blockTextures.js';
import { fenetreVariant } from '../world/mesher.js';
import { drawFlowerSprite, drawSunflowerHead, drawBlackRose } from './flowerSprites.js';

// Légende : h = couleur du matériau, H = matériau clair, D = matériau sombre,
// s = bois du manche, S = manche sombre, o = contour, w = blanc, r = rouge.
const MASKS = {
  // Œuf d'apparition : coquille (h) mouchetée de taches (p, P : couleur des taches).
  spawn_egg: [
    '................', '.......oo.......', '......oHHo......', '.....oHHhho.....', '....oHHpphho....',
    '....oHppphho....', '...oHhhhhhpDo...', '...ohhhhhppDo...', '...ophhhhhhDo...', '...oPphhhhDDo...',
    '...ohhhhpPhDo...', '....ohhhPPDo....', '....oDhhhDDo....', '.....oDDDDo.....', '......oooo......', '................'],
  pickaxe: [
    '................', '...ooooooooo....', '..oHhhhhhhhDo...', '...oDDoooDDDo...', '.......osSoDo...',
    '......osSo.oo...', '.....osSo.......', '....osSo........', '...osSo.........', '..osSo..........',
    '.osSo...........', '.oSo............', '..o.............', '................', '................', '................'],
  // Marteau : lourde tête carrée posée en travers du manche (face de frappe éclairée en haut à gauche).
  hammer: [
    '................', '.......oo.......', '......owHo......', '.....owhDHo.....', '....owhDhhHo....',
    '....oDDhhhhHo...', '.....oDDhhhhHo..', '......oDDhhDhDo.', '......osDDDhDo..', '.....osSoDDDo...',
    '....osSo.oDo....', '...osSo...o.....', '..osSo..........', '.osSo...........', '.oSo............', '..o.............'],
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
  // Grappe de baies sur un brin feuillu (s/S : tige).
  berries: [
    '................', '.........oo.....', '........oSSo....', '.......oSo.oo...', '......oSo.oSSo..',
    '....oooooo.oo...', '...oHhooHho.....', '...ohDooohDo....', '....ooHhooo.....', '....ooohDo......',
    '...oHhooooHho...', '...ohDo..ohDo...', '....oo....oo....', '................', '................', '................'],
  // Tarte : croûte dorée (w) et garniture couleur de l'objet.
  pie: [
    '................', '................', '................', '................', '.....oooooo.....',
    '...ooHhhhhhoo...', '..oHhwhhhwhhDo..', '.oHhhhhwhhhhhDo.', '.owhhhhhhhhhhwo.', '.owwwwwwwwwwwwo.',
    '.oDwwwwwwwwwwDo.', '..oDDDDDDDDDDo..', '...oooooooooo...', '................', '................', '................'],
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
  // Survie : fiole, potion, livre, canne à pêche, poisson, bol, arrosoir.
  bottle: [
    '................', '......oooo......', '......owwo......', '......oSSo......', '......owwo......', '.....owwwwo.....', '....owwwwwwo....', '...owwhhwwwwo...', '...owhwwwwwwo...', '...owwwwwwwwo...', '...owwwwwwwwo...', '...owwwwwwwDo...', '....owwwwwDo....', '.....oooooo.....', '................', '................'],
  potion: [
    '................', '......oooo......', '......owwo......', '......oSSo......', '......owwo......', '.....owwwwo.....', '....owHHhhwo....', '...owHwhhhhho...', '...ohHhhhhhhDo..', '...ohhhhhhhhDo..', '...ohhhhhhhDDo..', '...oDhhhhhhDDo..', '....oDDhhDDDo...', '.....oooooo.....', '................', '................'],
  book: [
    '................', '................', '...ooooooooo....', '..oHhhhhhhhDo...', '..oHhhhhhhhDwo..', '..ohhhHHhhhDwo..', '..ohhHwwHhhDwo..', '..ohhhHHhhhDwo..', '..ohhhhhhhhDwo..', '..ohhhhhhhhDwo..', '..ohhhhhhhhDwo..', '..oDDDDDDDDDwo..', '...owwwwwwwwwo..', '....ooooooooo...', '................', '................'],
  rod: [
    '................', '............oo..', '...........osSo.', '..........osSow.', '.........osSo.w.', '........osSo..w.', '.......osSo...w.', '......osSo....w.', '.....osSo.....w.', '....osSo......w.', '...osSo.......w.', '..oDDo.......ow.', '.oDDo.......oro.', '..oo.........o..', '................', '................'],
  fish: [
    '................', '................', '................', '................', '..........oo....', '.ooo....ooHHoo..', 'oHHHo.ooHHhhhho.', '.ohhDoHHhhhwohho', '..ohhhhhhhhhhhho', '.ohhDoDhhhhhhhDo', 'oDDDo.ooDDDDDDo.', '.ooo....ooDDoo..', '..........oo....', '................', '................', '................'],
  bowl: [
    '................', '................', '................', '................', '................', '................', '..oooooooooooo..', '.oHHHhhhhhhhhDo.', '.oSssssssssssSo.', '..oSsssssssSSo..', '...oSSsssSSSo...', '....ooSSSSoo....', '.....oooooo.....', '................', '................', '................'],
  can: [
    '................', '................', '.....oooooo.....', '....o......o....', '....o.oooooooo..', '..oooHHHHhhhDo..', '.oHoHhhhhhhhDo..', 'oHo.ohhhhhhhDo..', 'oo..ohhhhhhhDo..', '....ohhhhhhhDoo.', '....ohhhhhhhDDHo', '....ohhhhhhhDo.o', '....oDDDDDDDDo..', '.....oooooooo...', '................', '................'],
  // Objets génériques : lance, alvéole, cookie, gâteau, boussole, montre, longue-vue, bouclier.
  spear: [
    '..............oo', '.............oHo', '............oHDo', '...........oHDo.', '..........oDDo..', '.........osoo...', '........osSo....', '.......osSo.....', '......osSo......', '.....osSo.......', '....osSo........', '...osSo.........', '..osSo..........', '.oSo............', '..o.............', '................'],
  honeycomb: [
    '................', '................', '.....oooooo.....', '....oHHhhhDo....', '...oHoohhooDo...', '..oHhohhhhohDo..', '..ohhhoooohhDo..', '..oHhohhhhohDo..', '..ohhhoooohhDo..', '..oHhohhhhohDo..', '...ohoohhooDo...', '....oDhhhhDo....', '.....oooooo.....', '................', '................', '................'],
  cookie: [
    '................', '................', '................', '.....oooooo.....', '....oHhhhhhDo...', '...oHhSHhhShDo..', '..oHhhhhhhhhhDo.', '..ohhShhhhShhDo.', '..ohhhhhShhhhDo.', '..oHhhhhhhhhDDo.', '...ohShhhhShDo..', '....oDhhhhhDo...', '.....oooooo.....', '................', '................', '................'],
  cake: [
    '................', '................', '................', '......oooo......', '...oooHrrHooo...', '..oHHHHHHHHHHo..', '.oHwHwHHwHHwHDo.', '.owhwhwwhwwhwDo.', '.oSSSSSSSSSSSSo.', '.ohhhhhhhhhhhDo.', '.oSSSSSSSSSSSSo.', '.ohhhhhhhhhhhDo.', '.oDDDDDDDDDDDDo.', '..oooooooooooo..', '................', '................'],
  compass: [
    '................', '................', '.....oooooo.....', '...ooHHHHHHoo...', '..oHHwwwwwwHDo..', '..oHwwwwrwwwDo..', '.oHwwwwwrwwwwDo.', '.oHwwwwrrwwwwDo.', '.oHwwwwSwwwwwDo.', '.oHwwwSSwwwwwDo.', '..oDwwwSwwwwDo..', '..oDwwwwwwwwDo..', '...ooDDDDDDoo...', '.....oooooo.....', '................', '................'],
  clock: [
    '................', '................', '.....oooooo.....', '...ooHHHHHHoo...', '..oHHwwwwwwHDo..', '..oHwwwwowwwDo..', '.oHwwwwwowwwwDo.', '.oHwwwwwowwwwDo.', '.oHwwwwwoooowDo.', '.oHwwwwwwwwwwDo.', '..oDwwwwwwwwDo..', '..oDwwwwwwwwDo..', '...ooDDDDDDoo...', '.....oooooo.....', '................', '................'],
  spyglass: [
    '................', '................', '...........ooo..', '..........oHHHo.', '.........oHhhwo.', '........oHhhDo..', '.......oHhhDo...', '......oSShDo....', '.....oSSSDo.....', '....oHhhDo......', '...oHhhDo.......', '..oHhhDo........', '..ohhDo.........', '..oDDo..........', '...oo...........', '................'],
  crossbow: [
    '................', '..ooo.......ooo.', '.oSSSo.....oSSo.', '.oSssSo...oSsSo.', '..oSssSo.oSsSo..', '...oSsSSoSsSo...', '....oSSHhSSo....', '.....oSHhSo.....', '....oSoHhoSo....', '...oSo.oswo.....', '..oSo...oswo....', '..oo.....oswo...', '..........osSo..', '...........osSo.', '............oSo.', '.............o..'],
  // Wagonnet de mine : caisse de planches (couleur de l'objet), rebord et feuillards de fer, roues, lanterne.
  minecart: [
    '................', '.............oo.', '.GGGGGGGGGGGoyo.', '.oggggggggggoyo.', '.gHhhhhhhhhhhDg.', '.ghhhhhhhhhhhDg.', '.gSSSSSSSSSSSSg.', '.gGggGggGggGggg.', '..ghhhhhhhhhDg..', '..gSSSSSSSSSSg..', '..ghhhhhhhhhDg..', '..gggggggggggg..', '..oGgo....oGgo..', '..ogGo....ogGo..', '...oo......oo...', '................'],
  // Barque à clin vue de côté : étrave relevée, virures, œuvres vives goudronnées, un aviron.
  boat: [
    '................', '................', '................', '..oo............', '..oso...........', '...oso.......oo.', '....oso.....oHo.', 'oo...osoooooHho.', 'oHooooooHHHHhho.', 'ohHHHHHHhhhhhDo.', '.ohhhhhhhhhhhDo.', '.oDDDDDDDDDDDDo.', '..ohhhhhhhhhDo..', '...okkkkkkkko...', '....oooooooo....', '................'],
  shield: [
    '................', '..oooooooooooo..', '..oHHHHsHHHHHo..', '..oHhhhsShhhDo..', '..oHhhhsShhhDo..', '..oHhhhsShhhDo..', '..ossssssSSSSo..', '..oSSSSsSSSSSo..', '..oHhhhsShhhDo..', '...oHhhsShhDo...', '...oHhhsShhDo...', '....oHhsShDo....', '.....oHsSDo.....', '......oSSo......', '.......oo.......', '................'],
};

/** Formes propres à certains objets (sinon : forme `icon.shape` de items.json). */
Object.assign(MASKS, MASKS_OBJETS);

const SHAPE_BY_KEY = { quartz_ardent: 'quartz', pepite_or: 'nugget', pepite_fer: 'nugget', pepite_cuivre: 'nugget', verrue_ardente: 'wart', fragment_scories: 'scrap' };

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

function drawMask(ctx, mask, color, metal = false, spots = '#4a4a4a') {
  const pal = {
    p: spots, P: shade(spots, 0.7),
    h: color, H: shade(color, 1.3), D: shade(color, 0.62), o: 'rgba(20,16,12,0.9)',
    s: '#8a6232', S: '#5a3e1e', w: metal ? '#c8ccd2' : '#f4f1ea', r: '#9a2a22',
    g: '#3a3840', G: '#6c6a74',
    k: '#26283a', b: '#9cb4d8', W: '#cdc6b0', y: '#e8c040', Y: '#a8821e', l: '#4f9a32', L: '#2f6a1e',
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
  /** Contour sombre d'un pixel autour de la forme (icônes des récoltes). */
  outline(c) {
    const add = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (this.has(x, y)) continue;
      if (this.has(x + 1, y) || this.has(x - 1, y) || this.has(x, y + 1) || this.has(x, y - 1)) add.push([x, y]);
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

/**
 * Rail vu de dessus : traverses (couleur `tie`) et deux rails (`metal`). L'image est posée à plat :
 * colonne 0 = ouest, rangée 0 = nord. `shape` : ns, ew, ou un virage (ne, nw, se, sw) qui relie deux côtés.
 */
function drawRail(p, shape, metal, tie, boost, mark = null) {
  const hi = sh(metal, 1.25), lo = sh(metal, 0.7), dark = sh(tie, 0.7);
  if (shape === 'ns' || shape === 'ew') {
    const put = (a, b, col) => (shape === 'ns' ? p.set(a, b, col) : p.set(b, a, col));
    // Traverses de bois : veinage, bouts plus sombres, une fente ; selles d'acier et crampons sous les rails.
    const plate = sh(metal, 0.5), spike = sh(metal, 0.85);
    for (const y of [1, 5, 9, 13]) for (let x = 1; x <= 14; x++) {
      const grain = ((x * 7 + y * 3) % 5 === 0 ? 0.86 : 1) * (x === 1 || x === 14 ? 0.8 : 1);
      put(x, y, sh(tie, grain * 1.06)); put(x, y + 1, sh(dark, grain));
      if (x >= 2 && x <= 5 && y === 9) put(x + 6, y, sh(tie, 0.72)); // fente du bois
    }
    for (const y of [1, 5, 9, 13]) for (const x of [2, 5, 11, 14]) { put(x, y, plate); put(x, y + 1, plate); }
    for (const y of [1, 5, 9, 13]) for (const x of [2, 14]) put(x, y, spike);
    for (let y = 0; y < 16; y++) {
      for (const x of [3, 12]) { put(x, y, (y + x) % 7 === 0 ? sh(hi, 0.92) : hi); put(x + 1, y, lo); }
      if (boost && y % 4 === 2) for (let x = 6; x <= 9; x++) put(x, y, [220, 60, 40]); // repères rouges
    }
    // Rail détecteur : une plaque au milieu ; rail déclencheur : une barre de voltite (vive si alimenté).
    if (mark) for (let a = 6; a <= 9; a++) for (let b = 5; b <= 10; b++) put(a, b, (a === 6 || a === 9) && mark.edge ? mark.edge : mark.color);
    return;
  }
  // Virage : arcs centrés sur le coin commun aux deux côtés reliés.
  const cx = shape.includes('e') ? 16 : 0, cy = shape.includes('s') ? 16 : 0;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx);
    const band = Math.round(a / (Math.PI / 2) * 5 * 2) % 2 === 0;
    if (d >= 2 && d <= 15 && band) p.set(x, y, Math.abs(d - 8.5) < 5.5 ? tie : dark);
  }
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (Math.abs(d - 4) < 0.6 || Math.abs(d - 13) < 0.6) p.set(x, y, hi);
    else if (Math.abs(d - 4.9) < 0.45 || Math.abs(d - 13.9) < 0.45) p.set(x, y, lo);
    else if (boost && Math.abs(d - 8.5) < 0.6 && Math.round(d * 7 + x) % 5 === 0) p.set(x, y, [220, 60, 40]);
  }
}

/** Végétation du lot 4a (gorgones, herbes sèches, lianes, cristaux…). Rend true si l'image est faite. */
function drawVegetation(p, def, key, st, c, r) {
  const dark = sh(c, 0.7), light = sh(c, 1.25);
  if (key.startsWith('gorgone_')) {
    // Éventail : rayons partant du pied, reliés par une fine membrane.
    for (let a = 0; a < 9; a++) {
      const t = (a / 8) * Math.PI;
      const tx = 8 - Math.cos(t) * 7, ty = 14 - Math.sin(t) * 9;
      p.line(8, 15, tx, ty, (u) => sh(c, 0.8 + u * 0.4));
    }
    for (let y = 6; y < 14; y++) for (let x = 1; x < 15; x++) if (!p.has(x, y) && Math.hypot(x - 8, (y - 15) * 1.1) < 8.5 && (x + y) % 2) p.set(x, y, sh(c, 0.9));
    return true;
  }
  if (key.startsWith('corail_') && key.endsWith('_mort')) {
    for (const [tx, ty] of [[3, 3], [7, 1], [11, 2], [14, 5], [5, 7]]) p.line(8, 15, tx, ty, (u) => sh(c, 0.75 + u * 0.4));
    return true;
  }
  if (key.startsWith('petit_cristal') || key.startsWith('cristal_moyen') || key.startsWith('grand_cristal')) {
    const h = key.startsWith('petit') ? 4 : key.startsWith('cristal_moyen') ? 7 : 10;
    for (const [x, hh, w] of [[8, h, 2], [5, h - 2, 1], [11, h - 1, 1]]) {
      if (hh <= 0) continue;
      for (let y = 15; y > 15 - hh; y--) for (let dx = -w; dx <= w; dx++) p.set(x + dx, y, sh(c, dx < 0 ? 1.25 : dx > 0 ? 0.8 : 1));
      p.set(x, 15 - hh, light);
    }
    return true;
  }
  switch (key) {
    case 'herbe_aquatique':
      blades(p, r, c, 12, 9, 16, 15, 1.2, true);
      return true;
    case 'herbe_courte_seche':
      blades(p, r, c, 12, 3, 8, 15, 2.5);
      return true;
    case 'hautes_herbes_seches':
      if (st.half === 'upper') blades(p, r, c, 9, 5, 13, 15, 3);
      else blades(p, r, c, 16, 12, 16, 15, 1.5, true);
      return true;
    case 'grande_fougere': {
      const fronds = st.half === 'upper' ? [[4, 2], [12, 3], [8, 0], [2, 8], [14, 7]] : [[3, 0], [13, 0], [8, 0], [1, 6], [15, 6]];
      for (const [x1, top] of fronds) {
        p.line(8, 15, x1, top, sh(c, 0.85));
        for (let i = 1; i < 7; i++) {
          const t = i / 7, fx = 8 + (x1 - 8) * t, fy = 15 + (top - 15) * t;
          p.set(fx - 1, fy, sh(c, 1.1)); p.set(fx + 1, fy - 1, sh(c, 0.95));
        }
      }
      return true;
    }
    case 'buisson': case 'buisson_lucioles':
      p.disc(8, 10, 6.5, (x, y) => sh(c, 0.75 + r() * 0.45), 5.5);
      for (let i = 0; i < 8; i++) p.set(2 + Math.floor(r() * 12), 4 + Math.floor(r() * 11), [0, 0, 0], 0);
      if (key === 'buisson_lucioles') for (const [x, y] of [[4, 3], [12, 5], [9, 1], [2, 8], [14, 10]]) p.set(x, y, [250, 240, 120]);
      return true;
    case 'tas_feuilles':
      for (let i = 0; i < 26; i++) {
        const x = 1 + Math.floor(r() * 14), y = 11 + Math.floor(r() * 5);
        const col = [c, sh(c, 0.8), hex('#c8902a'), hex('#9a5a22')][Math.floor(r() * 4)];
        p.set(x, y, col); p.set(x + 1, y, sh(col, 0.9));
      }
      return true;
    case 'petales_roses':
      blades(p, r, GREEN, 4, 2, 4);
      for (const [x, y] of [[3, 12], [6, 10], [10, 11], [13, 13], [8, 13], [4, 14], [11, 14]]) {
        p.set(x, y, c); p.set(x + 1, y, light); p.set(x, y + 1, dark); p.set(x + 1, y + 1, c);
      }
      return true;
    case 'fleurs_sauvages':
      blades(p, r, GREEN, 7, 4, 9);
      for (const [x, y, col] of [[3, 7, c], [7, 5, hex('#f4f4ee')], [11, 6, hex('#b080e0')], [5, 10, c], [13, 9, hex('#f4f4ee')], [9, 9, hex('#e07090')]]) {
        p.set(x, y, col); p.set(x - 1, y, sh(col, 0.85)); p.set(x + 1, y, sh(col, 0.85)); p.set(x, y - 1, sh(col, 1.1));
      }
      return true;
    case 'fleur_cactus':
      p.rect(6, 11, 9, 15, hex('#5a9a3a'));
      p.disc(7.5, 8, 3.6, (x, y) => ((x + y) % 2 ? c : light), 3);
      p.set(7, 8, hex('#f8e070')); p.set(8, 8, hex('#f8e070'));
      return true;
    case 'rose_noire':
      drawBlackRose(p, c);
      return true;
    case 'flammeche':
      stem(p, 8, 6, 15); leaf(p, 8, 13, -1); leaf(p, 8, 11, 1);
      for (const [x, y, k] of [[8, 1, 1.3], [7, 2, 1.1], [9, 2, 1.1], [6, 3, 0.95], [8, 3, 1.2], [10, 3, 0.95], [7, 4, 1], [9, 4, 1], [8, 5, 0.9]]) p.set(x, y, sh(c, k));
      p.set(8, 2, hex('#f8e070'));
      return true;
    case 'nepenthes':
      if (st.half === 'upper') {
        p.rect(5, 6, 11, 15, (x, y) => sh(c, x === 5 ? 1.2 : x === 11 ? 0.75 : 1));
        p.rect(6, 6, 10, 7, hex('#2a3a30'));
        p.line(4, 5, 12, 3, hex('#c04060')); p.line(4, 4, 7, 1, hex('#c04060'));
      } else { blades(p, r, STEM, 8, 10, 16, 15, 1.5, true); p.rect(6, 0, 10, 4, sh(c, 0.85)); }
      return true;
    case 'oeil_de_nuit_ferme': case 'oeil_de_nuit_ouvert': {
      stem(p, 8, 8, 15, hex('#4a5a50')); leaf(p, 8, 12, -1, hex('#4a5a50')); leaf(p, 8, 13, 1, hex('#4a5a50'));
      const open = key.endsWith('ouvert');
      p.disc(8, 5, open ? 4 : 2.6, (x, y) => (open ? sh(c, (x + y) % 2 ? 1 : 1.2) : sh(c, 0.9)), open ? 3 : 2);
      if (open) { p.set(8, 5, hex('#2a1a10')); p.set(7, 5, hex('#f8f0d0')); p.set(9, 5, hex('#f8f0d0')); }
      return true;
    }
    case 'lianes_pleureuses': case 'racines_suspendues': case 'mousse_pale_suspendue':
      // Brins continus : chacun entre en haut et ressort en bas dans la même colonne, pour se raccorder
      // au bloc du dessous quand la plante pend sur plusieurs blocs.
      for (const [x0, ph] of [[3, 0.4], [6, 2.2], [9, 4.1], [12, 1.3]]) {
        for (let y = 0; y < 16; y++) {
          const x = x0 + vineSway(y, ph, 1);
          p.set(x, y, sh(c, 0.8 + 0.35 * ((y * 7 + x0 * 3) % 5) / 4));
          if (key === 'mousse_pale_suspendue' && (y + x0) % 3 === 0) p.set(x + ((y >> 2) % 2 ? 1 : -1), y, sh(c, 1.1)); // touffes
          if (key === 'lianes_pleureuses' && (y + x0 * 5) % 7 === 0) { p.set(x + 1, y, sh(c, 1.15)); p.set(x - 1, y + 1, sh(c, 1.0)); }
          if (key === 'racines_suspendues' && (y + x0 * 3) % 6 === 0) p.set(x + ((y + x0) % 2 ? 1 : -1), y + 1, sh(c, 0.75)); // radicelles
        }
      }
      if (key === 'lianes_pleureuses') for (const [x, y] of [[4, 6], [10, 12]]) p.set(x, y, light); // baies luisantes
      return true;
    case 'lianes_tortueuses':
      for (const x0 of [5, 10]) {
        for (let y = 15; y >= 0; y--) {
          const x = x0 + vineSway(y, x0, 1.5); // période de 16 px : la tige se raccorde au bloc du dessus
          p.set(x, y, sh(c, 0.85 + (y % 3) * 0.12));
          if (y % 4 === 0) p.set(x + 1, y, light);
        }
      }
      return true;
    case 'pousses_biscornues':
      blades(p, r, c, 10, 3, 7, 15, 2);
      return true;
    case 'feuille_pluie_petite':
      if (st.half === 'upper') { p.rect(3, 4, 7, 7, c); p.rect(9, 5, 13, 8, sh(c, 0.85)); p.line(8, 15, 5, 7, STEM); p.line(8, 15, 11, 8, STEM); }
      else { p.line(8, 15, 6, 0, STEM); p.line(8, 15, 10, 0, STEM); }
      return true;
    case 'fleur_sporifere':
      p.disc(8, 2, 5, (x, y) => sh(GREEN, 0.9 + (x % 2) * 0.15), 4);
      for (const [x, y] of [[5, 4], [11, 4], [8, 6], [3, 2], [13, 2]]) { p.set(x, y, c); p.set(x, y + 1, light); }
      return true;
    case 'pointe_concretion': case 'pointe_soufre': {
      const down = st.sens === 'bas';
      for (let k = 0; k < 16; k++) {
        const w = Math.max(0, Math.round((15 - k) / 4));
        const y = down ? k : 15 - k;
        for (let dx = -w; dx <= w; dx++) p.set(8 + dx, y, sh(c, dx < 0 ? 1.15 : dx > 0 ? 0.8 : 1));
      }
      return true;
    }
    case 'lichen_lumineux': case 'veine_echolithe': case 'amas_resine':
      for (let i = 0; i < 40; i++) {
        const x = Math.floor(r() * 16), y = Math.floor(r() * 16);
        p.set(x, y, sh(c, 0.8 + r() * 0.5));
        if (key === 'lichen_lumineux' && r() < 0.2) p.set(x, y, hex('#d8f0c8'));
      }
      return true;
    default:
      return false;
  }
}

/** Décalage horizontal d'une tige de liane à la rangée y, périodique sur 16 px (raccord exact entre blocs empilés). */
const vineSway = (y, phase, amp) => Math.round(Math.sin((y / 16) * Math.PI * 2 + phase) * amp);

const shapeIsCurve = (shape) => shape && shape !== 'ns' && shape !== 'ew' && shape[0] !== 'a';
/** Pente (an, as, ae, aw) : la même image que le rail droit dans son axe. */
const railImage = (shape) => (shape?.[0] === 'a' ? (shape[1] === 'n' || shape[1] === 's' ? 'ns' : 'ew') : shape ?? 'ns');

/** Image 16×16 d'un état de bloc (modèles cross, crop, lily, vine, rail). */
export function spritePixels(num) {
  const def = BLOCK_DEFS[num];
  const p = new Px();
  if (!def) return p.d;
  const key = def.key;
  const st = def.state ?? {};
  const r = rng(strHash(key + (st.half ?? '') + (st.age ?? '')));
  const c = toByte(def.top);
  if (def.model === 'rail') {
    const lit = [230, 40, 30], dim = [110, 30, 24];
    const mark = def.detector ? { color: st.powered ? [200, 70, 60] : [150, 150, 156], edge: lit.map((v, i) => (st.powered ? v : dim[i])) }
      : def.activator ? { color: st.powered ? lit : dim } : null;
    drawRail(p, railImage(st.shape), c, toByte(def.side), !!def.boost, mark);
    if (mark && shapeIsCurve(st.shape)) for (let a = 6; a <= 9; a++) for (let b = 6; b <= 9; b++) p.set(a, b, mark.color);
    return p.d;
  }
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
  if (drawVegetation(p, def, key, st, c, r)) return p.d;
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
        drawSunflowerHead(p, c);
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
      // Lianes plaquées au mur : chaque tige traverse tout le bloc et ressort en bas dans la même colonne qu'en
      // haut, si bien que les blocs empilés forment des brins continus. Feuilles en cœur alternées le long des tiges.
      const vineStem = sh(c, 0.6), leafHi = sh(c, 1.18), leafMid = sh(c, 1.0), leafLo = sh(c, 0.8);
      for (const [x0, ph, amp, off] of [[2, 0.3, 1, 0], [6, 2.1, 0.8, 2], [10, 3.7, 1, 1], [13, 5.2, 0.7, 3]]) {
        const xs = (y) => x0 + vineSway(y, ph, amp);
        for (let y = 0; y < 16; y++) p.set(xs(y), y, sh(vineStem, 0.9 + ((y + x0) % 3) * 0.08));
        for (let y = off; y < 16; y += 4) {
          const side = ((y - off) / 4) % 2 ? 1 : -1, x = xs(y);
          // Feuille : deux lobes en haut, pointe en bas, éclairée d'en haut à gauche.
          p.set(x + side, y, side < 0 ? leafHi : leafMid); p.set(x + 2 * side, y, side < 0 ? leafMid : leafLo);
          p.set(x + side, y + 1, leafMid); p.set(x + 2 * side, y + 1, leafLo);
          p.set(x + side, y + 2, leafLo);
        }
      }
      return p.d;
    }
    case 'champignon_carmin': case 'champignon_biscornu': {
      // Champignons d’ᾍδης : pied clair, chapeau en dôme ; taches orange (biscornu)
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
    case 'trefle': {
      // Tapis de trèfles à trois feuilles, une fleur rose de-ci de-là.
      for (const [x, y] of [[3, 12], [7, 10], [11, 12], [5, 14], [13, 9], [9, 13], [2, 9]]) {
        p.line(x, 15, x, y + 1, sh(c, 0.75));
        p.set(x - 1, y, sh(c, 1.1)); p.set(x + 1, y, c); p.set(x, y - 1, sh(c, 1.2)); p.set(x, y, sh(c, 0.85));
      }
      p.disc(7, 7, 1.3, [236, 150, 190]); p.set(7, 6, [250, 200, 220]); p.line(7, 9, 7, 10, sh(c, 0.75));
      return p.d;
    }
    case 'roseau': {
      // Tiges raides ; la moitié haute porte des massettes brunes.
      const stems = [[3, 0], [7, 1], [11, 0], [13, 2]];
      if (st.half === 'lower') {
        for (const [x] of stems) p.line(x, 15, x, 0, (t) => sh(c, 0.8 + t * 0.3));
        p.line(5, 15, 2, 4, sh(GREEN, 0.9)); p.line(9, 15, 12, 5, GREEN);
      } else {
        for (const [x, off] of stems) {
          p.line(x, 15, x, 3 + off, sh(c, 1.05));
          if (x !== 13) p.rect(x, 4 + off, x + 1, 8 + off, (xx) => (xx === x ? [110, 72, 40] : [88, 56, 30]));
        }
        p.line(9, 15, 12, 3, GREEN_L);
      }
      return p.d;
    }
    case 'buisson_baies': {
      // Buisson bas ; les baies rougissent en mûrissant (âges 2 et 3).
      const age = st.age ?? 0;
      const h = 6 + age * 2;
      for (let i = 0; i < 10 + age * 3; i++) {
        p.disc(2 + r() * 12, 16 - h + r() * (h - 2), 1.4 + r() * 1.3, () => sh(c, 0.75 + r() * 0.5));
      }
      p.line(8, 15, 8, 16 - h + 2, BARK); p.line(8, 13, 4, 16 - h + 3, BARK); p.line(8, 12, 12, 16 - h + 3, BARK);
      if (age >= 2) {
        const berry = age === 3 ? [214, 40, 60] : [150, 170, 70];
        for (let i = 0; i < (age === 3 ? 9 : 5); i++) {
          const x = 3 + Math.floor(r() * 10), y = 16 - h + 1 + Math.floor(r() * (h - 3));
          p.set(x, y, berry); p.set(x + 1, y, sh(berry, 0.75)); if (age === 3) p.set(x, y - 1, [255, 140, 150]);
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
    case 'varech_lumineux': {
      // Varech des abysses : ruban vert d'eau qui ondule, flotteurs qui luisent (cyan pâle, cœur blanc).
      for (let y = 0; y < 16; y++) {
        const x = 7 + Math.round(Math.sin(y * 0.6 + 1) * 1.6);
        p.set(x, y, sh(c, 0.85)); p.set(x + 1, y, sh(c, 1.2)); p.set(x + 2, y, sh(c, 0.7));
        if (y % 5 === 2) { p.set(x - 1, y, [170, 255, 236]); p.set(x - 2, y, [235, 255, 250]); p.set(x - 2, y - 1, [120, 240, 220]); }
        if (y % 7 === 5) p.set(x + 3, y, [150, 250, 230]);
      }
      return p.d;
    }
    case 'cristal_amethyste': {
      // Faisceau de prismes violets qui partent d'un socle, pointes claires.
      for (const [x0, x1, top, w] of [[8, 8, 1, 2], [5, 3, 5, 1], [11, 13, 4, 1], [6, 6, 8, 1], [10, 10, 7, 1]]) {
        for (let i = 0; i <= 15 - top; i++) {
          const t = i / (15 - top), x = x0 + (x1 - x0) * t, y = 15 - i;
          for (let k = -w; k <= w; k++) p.set(x + k, y, sh(c, (k < 0 ? 1.25 : 0.85) * (0.8 + 0.4 * t)));
        }
        p.set(x1, top, sh(c, 1.6));
      }
      return p.d;
    }
    default:
      break;
  }
  if (key.startsWith('corail_')) {
    // Corail : branches ramifiées (tubes, boules ou éventail selon l'espèce).
    const kind = key.slice(7);
    if (kind === 'cerveau' || kind === 'bulles') {
      for (const [cx, cy, rad] of [[8, 9, 4], [4, 12, 2.5], [12, 11, 3], [7, 4, 2.5]]) {
        p.disc(cx, cy, rad, (x, y) => sh(c, ((x + y) % 3 === 0 ? 0.8 : 1.05) + (kind === 'bulles' && (x * y) % 5 === 0 ? 0.35 : 0)));
      }
    } else {
      const tips = kind === 'tubulaire' ? [[3, 3], [7, 1], [11, 2], [14, 5]] : [[2, 4], [6, 1], [10, 2], [14, 3], [8, 6]];
      for (const [tx, ty] of tips) {
        p.line(8, 15, tx, ty, (t) => sh(c, 0.75 + t * 0.4));
        if (kind !== 'tubulaire') p.line((8 + tx) / 2, (15 + ty) / 2, tx + (tx < 8 ? -2 : 2), ty + 4, sh(c, 0.95));
        else p.set(tx, ty, sh(c, 1.35));
      }
    }
    return p.d;
  }
  if (def.model === 'crop') return cropSprite(p, def, r);
  drawFlowerSprite(p, key, c, r); // pétales modelés un à un, sans contour (flowerSprites.js)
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

const RICE_LEAF = hex('#5a9c48');
const RICE_LEAF_D = hex('#3d7638');
const RICE_GRAIN = hex('#e6dcb0');
const RICE_PANICLE = hex('#d8b54e');

function riceSprite(p, age) {
  const R = rng(0x41ce);
  if (age === 0) {
    // Semis : grains de riz paddy (enveloppe paille) posés, un germe pointe.
    sownSeeds(p, [[1, 15], [6, 14], [11, 15]], hex('#d8c48a'));
    p.set(7, 13, RICE_LEAF); p.set(7, 12, sh(RICE_LEAF, 1.15)); p.set(13, 14, RICE_LEAF);
    return p.d;
  }
  const t = age / 7, ripe = age === 7;
  const leafC = ripe ? mixc(RICE_LEAF, hex('#b8a850'), 0.55) : age === 6 ? mixc(RICE_LEAF, hex('#a8a850'), 0.2) : RICE_LEAF;
  // Touffes en fontaine : feuilles fines qui montent puis s'arquent vers l'extérieur.
  for (const cx of [3, 8, 13]) {
    const n = Math.min(5, 2 + Math.floor(age / 1.5));
    const h = 3 + t * 10 + R();
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2);
      curve(p, cx + spread * 0.6, 15, -Math.PI / 2 + spread * 0.25, h * (1 - Math.abs(spread) * 0.25), spread * (0.6 + t * 0.8),
        (u) => sh(i % 2 ? leafC : sh(RICE_LEAF_D, ripe ? 1.3 : 1), 0.85 + u * 0.3));
    }
    if (age >= 5) {
      // Panicule : tige qui sort de la touffe puis retombe en arc, chargée de grains de part et d'autre.
      const side = cx < 8 ? -1 : 1;
      const len = age === 5 ? 3 : age === 6 ? 5 : 7;
      const col = ripe ? RICE_PANICLE : age === 6 ? mixc(hex('#9cc060'), RICE_PANICLE, 0.35) : hex('#8cb85a');
      const top = 15 - Math.round(h);
      curve(p, cx, top + 2, -Math.PI / 2 + side * 0.2, len, side * (ripe ? 2.6 : 1.8), (u) => {
        return sh(col, 0.75 + u * 0.15);
      });
      // grains : pixels le long de l'arc, en quinconce
      let a = -Math.PI / 2 + side * 0.2, x = cx, y = top + 2;
      const steps = len * 2;
      for (let i = 0; i <= steps; i++) {
        if (i > 3 && i % 2 === 0) {
          p.set(x + side * 0.9, y + 0.4, sh(ripe ? RICE_GRAIN : col, 1.12));
          p.set(x - side * 0.9, y - 0.2, sh(col, 0.92));
        }
        x += Math.cos(a) * (len / steps); y += Math.sin(a) * (len / steps); a += side * (ripe ? 2.6 : 1.8) / steps;
      }
    }
  }
  return p.d;
}

/** Feuille lobée de cucurbitacée (citrouille : grande et rugueuse ; pastèque : découpée). */
function gourdLeaf(p, x, y, r, col, melon) {
  for (const [dx, dy, k] of melon ? [[-1, 0, 0.9], [1, -1, 1.1], [0, -2, 1.2], [1, 1, 0.8]] : [[-1, 0, 0.92], [1, 0, 0.85], [0, -1, 1.15], [-1, -1, 1.05], [1, -1, 1.0]]) {
    p.disc(x + dx * r * 0.7, y + dy * r * 0.6, r * (melon ? 0.55 : 0.65), (xx, yy) => sh(col, k * (hashPix(xx, yy, 77) > 0.8 ? 0.85 : 1)));
  }
  p.set(x, y, sh(col, 0.65)); p.set(x, y - 1, sh(col, 0.75));
}

function gourdSprite(p, age, melon) {
  const leafC = melon ? hex('#4c8a34') : hex('#5c9a38');
  const stemC = melon ? hex('#5e9238') : hex('#76a040');
  if (age === 0) {
    // Graine plate posée, germe en crosse.
    const seed = melon ? hex('#2e2218') : hex('#ecdcaa');
    p.rect(6, 15, 8, 15, (x) => sh(seed, x === 6 ? 1.2 : 0.9)); p.set(7, 14, sh(seed, 1.05)); p.set(9, 15, sh(seed, 0.7));
    p.set(10, 15, stemC); p.set(10, 14, stemC); p.set(11, 13, sh(stemC, 1.2));
    return p.d;
  }
  const t = age / 7, ripe = age === 7;
  if (age <= 2) {
    // Plantule : deux cotylédons ovales lisses, puis la première vraie feuille.
    const h = age === 1 ? 3 : 5;
    p.line(8, 15, 8, 15 - h, stemC);
    leafBlade(p, 8, 15 - h, -Math.PI + 0.35, 3, 1.1, sh(leafC, 1.1));
    leafBlade(p, 8, 15 - h, -0.35, 3, 1.1, sh(leafC, 1.1));
    if (age === 2) gourdLeaf(p, 8, 15 - h - 2, 1.4, leafC, melon);
    return p.d;
  }
  if (ripe) {
    // Mûr : la tige se couche vers le fruit, feuilles larges au pied, vrille.
    p.line(8, 15, 8, 10, sh(stemC, 0.85)); p.line(8, 10, 15, 8, (u) => sh(stemC, 0.9 + u * 0.2));
    gourdLeaf(p, 4, 10, 2.6, leafC, melon); gourdLeaf(p, 11, 5, 2.2, sh(leafC, 0.92), melon);
    curve(p, 13, 8, -Math.PI / 2, 3, 3.2, sh(stemC, 1.2));
    return p.d;
  }
  // Croissance : tige qui monte, feuilles lobées alternées, vrilles, puis une fleur jaune.
  const h = Math.round(5 + t * 8);
  p.line(8, 15, 8, 15 - h, (u) => sh(stemC, 0.8 + u * 0.3)); p.line(7, 15, 7, 15 - h + 3, sh(stemC, 0.7));
  const leaves = age >= 5 ? 3 : 2;
  for (let k = 0; k < leaves; k++) {
    const ly = 15 - Math.round(h * (0.35 + k * 0.3)), dir = k % 2 ? 1 : -1;
    p.line(8, ly, 8 + dir * 2, ly - 1, stemC);
    gourdLeaf(p, 8 + dir * 3.5, ly - 1.5, 1.6 + t * 1.2, k % 2 ? leafC : sh(leafC, 1.08), melon);
  }
  if (age >= 4) curve(p, 9, 15 - h + 2, -0.3, 3, 3, sh(stemC, 1.2));
  if (age === 6) {
    const fc = melon ? hex('#f2d23a') : hex('#f4a826');
    p.set(8, 15 - h - 1, fc); p.set(7, 15 - h - 2, sh(fc, 1.12)); p.set(9, 15 - h - 2, sh(fc, 0.9)); p.set(8, 15 - h - 2, sh(fc, 0.75));
    if (!melon) { p.set(6, 15 - h - 3, sh(fc, 1.15)); p.set(10, 15 - h - 3, sh(fc, 0.85)); }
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
    case 'culture_riz': return riceSprite(p, st.age ?? 0);
    case 'pied_citrouille': return gourdSprite(p, st.age ?? 0, false);
    case 'pied_pasteque': return gourdSprite(p, st.age ?? 0, true);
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
    case 'grains_riz': {
      // Grains de riz : fins, nacrés, une pointe translucide.
      for (const [x, y, a] of [[4, 4, 0.9], [9, 3, -0.3], [12, 7, 0.5], [6, 9, -0.8], [10, 12, 0.2], [3, 13, 0.6], [13, 13, -0.6]]) {
        blob(p, x, y, 2.1, 1.0, a, RICE_GRAIN, (xx, yy, u, v, k, c) => (u > 0.55 ? sh(hex('#f8f4e4'), k) : c));
      }
      break;
    }
    case 'graines_pasteque': {
      // Pépins de pastèque : gouttes noires brillantes, liseré brun.
      for (const [x, y, a] of [[4, 4, 0.5], [11, 4, -0.6], [7, 10, 0.1], [12, 12, 1.0], [3, 12, -0.3]]) {
        blob(p, x, y, 2.2, 1.4, a, hex('#3a2a1c'), (xx, yy, u, v, k, c) => (u * u + v * v > 0.7 ? sh(hex('#6a4a2a'), k) : k > 0.95 ? hex('#8a7a6a') : c));
      }
      break;
    }
    case 'riz': {
      // Bottillon de riz : tiges liées en éventail, panicules dorées lourdes qui pendent vers l'extérieur.
      for (const [tx, side] of [[3, -1], [6, -1], [10, 1], [13, 1]]) {
        p.line(8, 15, tx, 4, (u) => sh(STRAW, 0.8 + u * 0.25));
        p.set(tx, 3, sh(STRAW, 1.1)); p.set(tx + side, 2, sh(RICE_PANICLE, 0.9));
        for (let k = 0; k < 6; k++) {
          const x = tx + side * (1 + (k > 2 ? 1 : 0)), y = 3 + k;
          p.set(x, y, sh(RICE_PANICLE, k % 2 ? 0.78 : 1.1));
          if (k % 2 === 0) p.set(x + side, y + 1, sh(RICE_GRAIN, 0.95));
        }
      }
      p.rect(6, 10, 9, 11, (x, y) => sh(hex('#7a5a2a'), y === 10 ? 1.1 : 0.8));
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

const ICON_GLOW = {
  glowrod: (def) => def.top,
  lava: () => [1, 0.45, 0.08],
  flame: (def) => (def.key === 'feu_de_camp_ames' ? [0.35, 0.85, 0.95] : [1, 0.72, 0.25]),
};

// --- Coffres : même dessin que le shader du terrain (TerrainMaterial.js, chestTexel), en plus simple ---
const CHEST_KINDS = (key) => (key === 'coffre_piege' ? 1 : key === 'malle_voyage' ? 2 : key.startsWith('coffre_cuivre') ? 3 : key === 'coffre_elise' ? 4 : 0);

/**
 * Couleur d'un pixel (x, y en seizièmes) d'une face de coffre. face : 0 dessus, 2 côté ;
 * role : 0 caisse, 1 façade, 2 couvercle, 3 façade du couvercle, 4 moraillon.
 */
export function chestPixel(style, role, face, x, y, base, seed = 0) {
  const g = hashPix(x, y, 31 + seed);
  const side = face === 2, lid = role === 2 || role === 3, front = role === 1 || role === 3;
  const ex = Math.min(x - 1, 14 - x), ey = side ? 99 : Math.min(y - 1, 14 - y);
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const iron = [0.3, 0.3, 0.33], ironHi = [0.62, 0.62, 0.66], ironDk = [0.14, 0.14, 0.16];
  const brass = [0.86, 0.66, 0.26], rune = [0.32, 0.98, 0.86];
  const lock = front && !lid && x >= 6 && x <= 9 && y >= 4 && y <= 7;
  if (role === 4) {
    if (style === 4) return rune;
    const m = style === 2 ? brass : style === 3 ? mul(base, 0.72) : style === 1 ? [0.46, 0.13, 0.11] : iron;
    return mul(m, side && y >= 10 ? 1.45 : side && y <= 7 ? 0.7 : 1.1);
  }
  if (style <= 1) {
    const seam = side ? (lid ? (y === 10 ? 0.72 : 1) : ((y + 1) % 3 === 0 ? 0.68 : 1)) : (y % 3 === 1 ? 0.7 : 1);
    const board = Math.floor((y + 1) / 3);
    let c = mul(base, seam * (0.86 + 0.24 * hashPix(x >> 2, board, 7 + seed)) * (0.92 + 0.16 * g));
    if (ex === 0 || ey === 0) c = mul(c, 0.75);
    if (side && !lid && y === 9) c = mul(c, 0.55);
    const fe = style === 1 ? [0.27, 0.25, 0.26] : iron;
    const rivet = style === 1 ? [0.85, 0.2, 0.14] : ironHi;
    const cx = x <= 3 || x >= 12;
    const bracket = side ? cx && (y <= 2 || (y >= 7 && y <= 8) || y >= 11) : cx && (y <= 3 || y >= 12);
    if (side && lid && y === 10) c = x % 4 === 2 ? rivet : mul(fe, 0.9 + 0.25 * g);
    else if (bracket) {
      c = mul(fe, 0.88 + 0.24 * g);
      const inner = side ? (x === 3 || x === 12 || y === 2 || y === 7 || y === 11) : (x === 3 || x === 12 || y === 3 || y === 12);
      if (inner) c = ironDk;
      if ((x === 2 || x === 13) && (side ? (y === 1 || y === 8 || y === 12) : (y === 2 || y === 13))) c = rivet;
    }
    if (lock) { c = style === 1 ? [0.42, 0.11, 0.09] : mul(fe, 1.15); if (x === 6 || x === 9 || y === 4) c = mul(c, 0.6); if ((x === 7 || x === 8) && y === 5) c = [0.03, 0.03, 0.03]; }
    return c;
  }
  if (style === 2) {
    const mott = hashPix(x >> 2, y >> 2, 5 + seed) * 0.6 + g * 0.4;
    let c = mul(base, 0.82 + 0.3 * mott);
    if (side && ex === 0) c = mul(c, 0.8);
    if (side && !lid && y === 9) c = mul(c, 0.55);
    if (side && lid && y === 10) c = mul(c, 0.7);
    const stitch = side ? ((x === 2 || x === 13) && y % 2 === 0) || ((y === 1 || y === 12) && x % 2 === 0) : ((ex === 1 || ey === 1) && (x + y) % 2 === 0);
    if (stitch) c = c.map((v, i) => v * 0.35 + [0.86, 0.8, 0.66][i] * 0.65);
    if ((x === 4 || x === 5 || x === 10 || x === 11) && !front) {
      c = mul([0.36, 0.22, 0.12], (0.88 + 0.22 * g) * (x === 4 || x === 10 ? 0.85 : 1.05));
      if (side && (y === 9 || y === 10)) c = x === 5 || x === 11 ? [0.52, 0.36, 0.12] : mul(brass, y === 10 ? 1.1 : 0.85);
    }
    if (side ? ex <= 1 && (y <= 1 || y >= 12) : ex <= 1 && ey <= 1) c = mul(brass, (0.85 + 0.3 * g) * (ex === 1 ? 0.85 : 1));
    if (lock) { c = mul(brass, x === 6 || y === 4 ? 0.75 : 1.05); if ((x === 7 || x === 8) && y === 5) c = [0.05, 0.05, 0.05]; }
    return c;
  }
  if (style === 3) {
    let c = mul(base, ((x + y) % 11 < 2 ? 1.14 : 1) * (0.93 + 0.14 * g));
    const green = Math.max(0, Math.min(1, (base[1] - base[0] * 0.75) * 3));
    if (hashPix(x >> 2, y >> 2, 9 + seed) > 0.7) c = c.map((v, i) => v + ([0.36, 0.66, 0.55][i] - v) * (0.25 + 0.5 * green));
    if (side ? ex === 0 : ex === 0 || ey === 0) c = mul(c, 0.72);
    if (side && !lid && y === 9) c = mul(c, 0.55);
    if (side && lid && y === 10) c = mul(c, 0.8);
    const rv = side ? (ex === 1 && y % 3 === 1) || ((y === 1 || y === 8 || y === 12) && x % 3 === 1 && ex > 0)
      : (ex === 1 || ey === 1) && (x + y) % 3 === 0 && ex >= 1 && ey >= 1;
    if (rv) c = base.map((v) => v * 1.42 + 0.04);
    if (lock) { c = mul(base, x === 6 || y === 4 ? 0.55 : 0.8); if ((x === 7 || x === 8) && y === 5) c = [0.04, 0.04, 0.04]; }
    return c;
  }
  let c = mul(base, 0.86 + 0.24 * hashPix(x >> 2, y >> 2, 3 + seed));
  if (side ? ex === 0 : ex === 0 || ey === 0) c = mul(c, 0.7);
  if (side && !lid && y === 9) c = mul(c, 0.5);
  let line = side ? (ex === 1 && ((!lid && y >= 1 && y <= 8) || (lid && y >= 11))) || (!lid && (y === 1 || y === 8) && ex >= 1) || (lid && y === 11 && ex >= 1)
    : ((ex === 2 && ey >= 2) || (ey === 2 && ex >= 2)) || Math.abs(x - 7.5) + Math.abs(y - 7.5) === 3;
  if (front && !lid) line = line || Math.abs(x - 7.5) + Math.abs(y - 4.5) === 2;
  return line ? rune : c;
}

/** Remplit le parallélogramme (o, o + a, o + b) pixel par pixel : fn(u, v) avec u, v dans 0..1. */
function fillParallelogram(ctx, o, a, b, fn) {
  const det = a[0] * b[1] - a[1] * b[0];
  if (Math.abs(det) < 1e-6) return;
  const xs = [o[0], o[0] + a[0], o[0] + b[0], o[0] + a[0] + b[0]], ys = [o[1], o[1] + a[1], o[1] + b[1], o[1] + a[1] + b[1]];
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(32, Math.ceil(Math.max(...ys))); y++) {
    for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(32, Math.ceil(Math.max(...xs))); x++) {
      const px = x + 0.5 - o[0], py = y + 0.5 - o[1];
      const u = (px * b[1] - py * b[0]) / det, v = (a[0] * py - a[1] * px) / det;
      if (u < -0.001 || u > 1.001 || v < -0.001 || v > 1.001) continue;
      const c = fn(Math.min(0.999, Math.max(0, u)), Math.min(0.999, Math.max(0, v)));
      if (!c) continue;
      ctx.fillStyle = rgbArr(c, 1);
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

/** Coffre en perspective isométrique, façade à gauche (+z) : caisse, couvercle, moraillon. */
function drawChestIcon(ctx, def) {
  const style = CHEST_KINDS(def.key);
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  // Boîtes en seizièmes : [x0, y0, z0, x1, y1, z1, rôle de côté, rôle de façade]. La façade est en +z.
  const boxes = [[1, 0, 1, 15, 10, 15, 0, 1], [1, 10, 1, 15, 14, 15, 2, 3], [7, 7, 15, 9, 11, 15.8, 4, 4]];
  for (const [x0, y0, z0, x1, y1, z1, sideRole, frontRole] of boxes) {
    const P = (x, y, z) => iso(x / 16, y / 16, z / 16);
    const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    // Dessus (y = y1) : u le long de x, v le long de z.
    if (sideRole !== 0) fillParallelogram(ctx, P(x0, y1, z0), sub(P(x1, y1, z0), P(x0, y1, z0)), sub(P(x0, y1, z1), P(x0, y1, z0)),
      (u, v) => shade(sideRole === 4 ? chestPixel(style, 4, 0, 8, 8, def.top) : chestPixel(style, 2, 0, Math.floor(x0 + u * (x1 - x0)), Math.floor(z0 + v * (z1 - z0)), def.top, def.num), 1.0));
    // Façade (+z) : u le long de x, v du haut vers le bas.
    fillParallelogram(ctx, P(x0, y1, z1), sub(P(x1, y1, z1), P(x0, y1, z1)), sub(P(x0, y0, z1), P(x0, y1, z1)),
      (u, v) => shade(chestPixel(style, frontRole, 2, Math.floor(x0 + u * (x1 - x0)), Math.floor(y1 - v * (y1 - y0) - 0.001), def.side, def.num), 0.82));
    // Côté (+x) : u le long de z (de l'arrière vers l'avant), v du haut vers le bas.
    fillParallelogram(ctx, P(x1, y1, z0), sub(P(x1, y1, z1), P(x1, y1, z0)), sub(P(x1, y0, z0), P(x1, y1, z0)),
      (u, v) => shade(chestPixel(style, sideRole, 2, Math.floor(z0 + u * (z1 - z0)), Math.floor(y1 - v * (y1 - y0) - 0.001), def.side, def.num), 0.64));
  }
}

// --- Établi : mêmes pièces et même dessin que le shader du terrain (TerrainMaterial.js, workbenchTexel) ---
/**
 * Couleur d'un pixel (x, y en seizièmes) d'une pièce d'établi. face : 0 dessus, 2 côté ; endX : face
 * tournée vers ±x (bois de bout du plateau). Rôles : voir mesher.js WORKBENCH_ROLE.
 */
const R_SAW_TIP = 13;
export function workbenchPixel(role, face, x, y, base, endX = false) {
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const top = face === 0;
  const wood = (tone, u, v, seed) => mul(tone, (0.84 + 0.22 * hashPix(u >> 2, v, seed)) * (0.95 + 0.1 * hashPix(u, v, seed + 1)));
  const oakDk = [base[0] * 0.74, base[1] * 0.69, base[2] * 0.64];
  const steel = [0.47, 0.49, 0.53], brass = [0.86, 0.66, 0.26], walnut = [0.34, 0.21, 0.12];
  switch (role) {
    case 0: {
      if (top) {
        const b = y >> 2, ly = y % 4;
        let c = wood(mul(base, 0.88 + 0.22 * hashPix(b, 7, 3)), x, y, b + 10);
        if (ly === 0) c = mul(c, 0.58);
        const wear = 1 - Math.min(1, Math.max(0, (Math.hypot(x - 7.5, y - 7.5) - 1.5) / 5.5));
        c = c.map((v) => v * (1 + 0.16 * wear * 0.55) + 0.014 * wear);
        const inGrid = x >= 3 && x <= 12 && y >= 3 && y <= 12;
        if (inGrid && (x % 3 === 0 || y % 3 === 0)) c = mul(c, 0.7);
        if ((x === 1 || x === 14) && ly === 2) c = mul(oakDk, 0.62);
        if ((x <= 1 || x >= 14 || y <= 1 || y >= 14) && hashPix(x, y, 44) > 0.93) c = [0.86, 0.72, 0.48];
        return c;
      }
      const ly = y - 11;
      let c = endX ? mul(base, (Math.hypot((x % 4) - 1.5, ly + 1.5) | 0) % 2 ? 0.8 : 1) : wood(mul(base, 0.94), x, ly, 9);
      if (endX && x % 4 === 0) c = mul(c, 0.6);
      if (ly >= 3) c = c.map((v) => v * 1.14 + 0.02);
      if (ly < 1) c = mul(c, 0.7);
      return c;
    }
    case 1: {
      if (top) return mul(oakDk, (x + y) % 2 ? 0.85 : 1);
      let c = wood(oakDk, y, x, 21);
      const lx = x - (x >= 8 ? 12 : 1);
      if (lx === 0) c = c.map((v) => v * 1.15 + 0.02);
      if (lx === 2) c = mul(c, 0.8);
      if (y < 1) c = mul(c, 0.55);
      if (lx === 1 && (y === 9 || y === 3)) c = mul(walnut, 0.7);
      return c;
    }
    case 2: case 10: return mul(wood(role === 10 ? mul(oakDk, 0.86) : mul(base, 0.84), x, y, 31), !top && role === 2 && y < 9 ? 0.78 : 1);
    case 3: {
      const frame = x === 4 || x === 11 || y <= 7 || y === 10;
      let c = wood(mul(base, frame ? 0.7 : 0.92), x, y, 51);
      if (y === 10) c = mul(c, 0.7);
      if ((x === 7 || x === 8) && y === 9) c = mul(brass, x === 7 ? 1.15 : 0.9);
      if ((x === 7 || x === 8) && y === 8) c = mul(c, 0.55);
      return c;
    }
    case 11: {
      let c = wood(mul(oakDk, 0.86), x, y, 41);
      const jx = x % 4;
      if ((jx === 1 || jx === 2) && (y === 9 || y === 10)) c = mul(steel, jx === 1 && y === 10 ? 1.35 : 0.95);
      if (jx === 2 && y === 9) c = [0.12, 0.12, 0.14];
      return c;
    }
    case 4: {
      let c = wood(mul(base, 0.7), x, y, 61);
      if (top && hashPix(x, y, 62) > 0.9) c = [0.9, 0.77, 0.5];
      return c;
    }
    case 5: return mul(wood([0.8, 0.64, 0.42], x, y, 72), !top && y === 4 ? 0.75 : 1);
    case 12: return mul([0.8, 0.64, 0.42], (x + y) % 3 === 0 ? 0.72 : 0.94);
    case 6: return mul(steel, top ? 1.3 : 0.85);
    case 7: return mul(walnut, top ? 1.25 : 0.95);
    case 8: return y === 5 ? (x % 2 ? null : [0.5, 0.52, 0.56]) : mul([0.68, 0.7, 0.74], (x + y) % 7 < 1 ? 1.1 : 0.9);
    default:
      if (role >= R_SAW_TIP) {
        // Lame effilée vers la pointe (même découpe que le shader).
        const tip = role - R_SAW_TIP, d = tip < 8 ? x - tip : tip - x;
        if (face === 2 && ((y === 5 && x % 2) || y > 6 + d * 0.6)) return null;
        return workbenchPixel(8, face, x, y, base);
      }
      return base;
    case 9: return mul(brass, top ? ((x + y) % 2 ? 1 : 0.72) : 0.75);
  }
}

/** Établi en 3D vu de trois quarts : tiroir et presse face au spectateur (+z). */
function drawWorkbenchIcon(ctx, def) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const R = WORKBENCH_ROLE;
  const boxes = modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 's' })]).map((b) => b.map((v, i) => (i < 6 ? v * 16 : v)));
  // Ordre du peintre : dessous et arrière d'abord, plateau, puis les objets posés dessus.
  const rank = (b) => {
    const n = b[6];
    if (n === 'wleg') return b[2] < 8 ? 0 : 5;
    return { wshelf: 1, wstock: 2, wapron: 3, wdrawer: 4, wjaw: 6, wsaw: 7, wtop: 9, wsquare: 10, wiron: 12 }[n]
      ?? (n === 'whandle' ? (b[1] >= 15 ? 11 : 8) : 3);
  };
  boxes.sort((a, b) => rank(a) - rank(b) || (a[0] + a[2]) - (b[0] + b[2]));
  const P = (x, y, z) => iso(x / 16, y / 16, z / 16);
  const saw = sawRole(boxes.map((b) => b.map((v, i) => (i < 6 ? v / 16 : v))));
  for (const [x0, y0, z0, x1, y1, z1, name] of boxes) {
    const role = name === 'wsaw' ? saw : R[name];
    const draw = (fn, k) => (u, v) => { const c = fn(u, v); return c && [c[0] * k, c[1] * k, c[2] * k]; };
    const onlyFront = name === 'wdrawer';
    const sideRole = name === 'wstock' ? (x1 - x0 > z1 - z0 ? R.stockEnd : role) : role;
    const frontRole = name === 'wdrawer' ? R.drawerFront : name === 'wjaw' ? R.jawFront : name === 'wstock' ? (x1 - x0 > z1 - z0 ? role : R.stockEnd) : role;
    if (!onlyFront) fillParallelogram(ctx, P(x0, y1, z0), sub(P(x1, y1, z0), P(x0, y1, z0)), sub(P(x0, y1, z1), P(x0, y1, z0)),
      draw((u, v) => workbenchPixel(role, 0, Math.floor(x0 + u * (x1 - x0)), Math.floor(z0 + v * (z1 - z0)), def.top), 1.0));
    fillParallelogram(ctx, P(x0, y1, z1), sub(P(x1, y1, z1), P(x0, y1, z1)), sub(P(x0, y0, z1), P(x0, y1, z1)),
      draw((u, v) => workbenchPixel(frontRole, 2, Math.floor(x0 + u * (x1 - x0)), Math.floor(y1 - v * (y1 - y0) - 0.001), def.side), 0.82));
    if (!onlyFront) fillParallelogram(ctx, P(x1, y1, z0), sub(P(x1, y1, z1), P(x1, y1, z0)), sub(P(x1, y0, z0), P(x1, y1, z0)),
      draw((u, v) => workbenchPixel(sideRole, 2, Math.floor(z0 + u * (z1 - z0)), Math.floor(y1 - v * (y1 - y0) - 0.001), def.side, true), 0.64));
  }
}

// --- Postes de travail en 3D (stationModels.js) : mêmes pièces, dessin simplifié du shader (stationTexel) ---
/** Couleur d'un pixel d'une pièce de poste (face : 0 dessus, 2 côté), ou null (trou). */
export function stationPixel(kind, role, face, x, y) {
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const top = face === 0;
  const g = 0.92 + hashPix(x, y, 13 + kind * 7 + role) * 0.16;
  const planks = (w, seed) => mul(w, (top && y % 4 === 0 ? 0.62 : 1) * (0.86 + 0.2 * hashPix(x >> 2, y, seed)) * g);
  const steel = [0.3, 0.31, 0.34], brass = [0.86, 0.66, 0.26], parch = [0.86, 0.78, 0.6];
  if (kind === 0) {
    const oak = [0.3, 0.2, 0.12];
    switch (role) {
      case 0: return planks(oak, 11);
      case 1: return top ? ((x === 1 || x === 14 || y === 1 || y === 14) && (x + y) % 4 === 0 ? mul(steel, 1.9) : mul(steel, 0.95 * g)) : mul(steel, 1.1);
      case 2: return y < 2 ? mul(steel, 1.1) : mul(oak, g);
      case 12: return (y === 8 && x >= 5 && x <= 10) || (y === 9 && x >= 5 && x <= 11) ? mul(steel, 1.3) : planks(oak, 31);
      case 3: case 4: return planks(mul(oak, role === 4 ? 0.75 : 0.95), 31);
      case 5: return y === 4 || y === 6 ? mul(steel, 1.2) : mul([0.42, 0.29, 0.17], x % 2 ? 1 : 0.88);
      case 6: return [0.14, 0.26, 0.38];
      case 7: return top && x % 2 && y % 2 ? [0.04, 0.04, 0.04] : mul([0.2, 0.2, 0.23], g);
      case 8: return mul([0.34, 0.21, 0.12], top ? 1.25 : 0.95);
      case 9: return mul(steel, top ? 1.6 : 1.05);
      case 10: return mul([0.68, 0.68, 0.72], top ? 1.15 : 0.85);
      default: return oak;
    }
  }
  if (kind === 1) {
    const walnut = [0.32, 0.21, 0.13];
    switch (role) {
      case 0: case 1: case 2: case 7: return planks(mul(walnut, role === 7 ? 0.72 : 1), 51);
      case 3: return y === 10 && x >= 6 && x <= 9 ? parch : y === 9 && (x === 7 || x === 8) ? brass : planks(walnut, 54);
      case 4: {
        const land = hashPix(x >> 2, y >> 2, 91) * 0.6 + hashPix(x >> 1, y >> 1, 92) * 0.4;
        if (Math.abs(y - (5 + 3 * Math.sin(x * 0.5))) < 0.6 && x % 2 === 0 && x > 3 && x < 12) return [0.68, 0.12, 0.1];
        return land > 0.5 ? [0.66, 0.68, 0.44] : [0.66, 0.72, 0.7];
      }
      case 5: return top ? ((x + y) % 2 ? [0.92, 0.88, 0.76] : [0.72, 0.14, 0.1]) : mul(brass, 0.85);
      case 6: return [0.1, 0.12, 0.25];
      case 8: return x % 16 === 7 || x % 16 === 8 ? [0.62, 0.12, 0.12] : mul(parch, g);
      case 9: return mul(parch, (x + y) % 2 ? 0.75 : 0.95);
      case 10: return mul(brass, top && (x + y) % 2 === 0 ? 0.72 : 1);
      default: return walnut;
    }
  }
  if (kind === 2) {
    const birch = [0.84, 0.76, 0.58];
    switch (role) {
      case 0: return planks(birch, 61);
      case 1: return hashPix(x, y >> 1, 62) > 0.86 ? [0.2, 0.18, 0.16] : mul(birch, 0.92 * g);
      case 3: {
        if (top) return planks(birch, 63);
        const d = Math.max(Math.abs((x % 16) - 7.5), Math.abs(y - 7.5) * 1.15);
        if (d < 1) return [0.95, 0.76, 0.2];
        if (d < 4.6) return Math.floor(d) % 2 === 0 ? [0.78, 0.16, 0.12] : [0.93, 0.9, 0.82];
        return planks(birch, 63);
      }
      case 4: return mul([0.72, 0.56, 0.34], top ? 1.15 : 0.9);
      case 5: return mul([0.22, 0.22, 0.24], top ? 1.5 : 1);
      case 6: return top && y % 2 === 0 ? [0.8, 0.18, 0.14] : [0.95, 0.94, 0.9];
      case 7: { const h = hashPix(x, y >> 1, 77); return h > 0.75 ? [0.78, 0.2, 0.14] : h > 0.4 ? [0.95, 0.94, 0.9] : [0.72, 0.72, 0.7]; }
      case 8: return mul([0.17, 0.17, 0.19], 0.8 + 0.5 * hashPix(x >> 1, y >> 1, 78));
      default: return birch;
    }
  }
  if (kind === 4) {
    const tier = Math.floor(role / 5), r = role - 5 * tier;
    const iron = [0.15, 0.15, 0.165];
    let c;
    if (r === 0) c = mul(iron, (top ? 1.1 : 0.9) * g * (y === 1 || y === 3 ? 1.3 : 1));
    else if (r === 1) c = mul(iron, 0.8 + 0.3 * hashPix(x >> 1, y >> 1, 41));
    else if (r === 2) c = y === 13 && !top ? [0.42, 0.43, 0.46] : mul(iron, 0.85 + 0.25 * hashPix(x >> 1, y >> 1, 42));
    else if (r === 3) c = top ? mul([0.5, 0.52, 0.57], g) : [0.58, 0.6, 0.64];
    else c = top ? [0.5, 0.52, 0.56] : mul(iron, y >= 13 ? 1.7 : 1);
    if (tier >= 1 && Math.abs(y - (8 + 2.5 * Math.sin(x * 0.9))) < 0.5 && x % 9 < 5) c = [0.03, 0.03, 0.035];
    if (tier >= 2 && hashPix(x >> 1, y >> 1, 43) > 0.85) c = [0.4, 0.19, 0.08];
    return c;
  }
  if (kind === 5) {
    const dark = [0.26, 0.17, 0.1], sand = [0.6, 0.55, 0.45], iron = [0.24, 0.24, 0.26];
    switch (role) {
      case 0: return mul(dark, g * (y === 10 ? 1.25 : 1));
      case 1: return planks(mul(dark, 0.9), 83);
      case 2: return y === 3 ? mul(iron, 1.3) : mul(dark, 1.25 * g);
      case 3: return [0.3, 0.34, 0.34];
      case 4: return mul(sand, (y < 7 ? 0.72 : 1) * g);
      case 5: {
        const r = Math.hypot(x + 0.5 - 8, y + 0.5 - 10);
        if (r < 2.2) return mul(iron, r < 1.2 ? 0.6 : 1.3);
        return mul(sand, (Math.floor(r * 1.4) % 3 === 0 ? 0.88 : 1) * (r > 5.4 ? 0.8 : 1) * g);
      }
      case 8: return mul([0.42, 0.28, 0.16], g);
      default: return mul(iron, top ? 1.5 : 1.1);
    }
  }
  if (kind === 6) {
    const stone = [0.56, 0.55, 0.53], iron = [0.25, 0.25, 0.27];
    switch (role) {
      case 0: case 6: {
        const ex = x % 16;
        if (ex < 1.5 || ex > 13.5) return mul(iron, y % 3 === 1 ? 1.8 : 1);
        if (role === 6 && Math.hypot(x + 0.5 - 8, y + 0.5 - 3.5) < 2.6) return mul(iron, 1.4);
        const row = Math.floor(y / 3.5);
        return mul(stone, (((x + (row % 2) * 4) % 8 === 0) || y % 3.5 < 1 ? 0.7 : 1) * g);
      }
      case 1: return mul(iron, y === 8 ? 1.45 : 1.05);
      case 2: return mul([0.42, 0.43, 0.46], g);
      case 3: return (x + y) % 2 ? [0.32, 0.33, 0.36] : [0.86, 0.88, 0.92];
      case 4: {
        const r = Math.hypot(x + 0.5 - 8, y + 0.5 - 9), a = Math.atan2(y + 0.5 - 9, x + 0.5 - 8);
        if (r > 5) return Math.floor(a * 12 / Math.PI) % 2 === 0 ? [0.9, 0.92, 0.95] : [0.36, 0.37, 0.4];
        if (r < 1.6) return brass;
        return mul([0.62, 0.64, 0.68], 0.82 + 0.22 * Math.abs(Math.sin(a * 2 + 0.6)));
      }
      default: return stone;
    }
  }
  if (kind === 7) {
    const copper = [0.7, 0.38, 0.2], glass = [0.78, 0.86, 0.88];
    switch (role) {
      case 0: case 1: {
        if (top) return mul([0.42, 0.41, 0.4], g);
        if (role === 1 && Math.abs((x % 16) - 7.5) < 3 && y < 3) return y === 0 ? [1, 0.55, 0.12] : [0.8, 0.25, 0.05];
        const row = y >> 1;
        return ((x + (row % 2) * 2) % 4 === 0 || y % 2 === 0) ? [0.6, 0.56, 0.5] : mul([0.52, 0.3, 0.22], g);
      }
      case 2: case 4: case 5: case 11: return mul(copper, (x % 16 === 6 || x % 16 === 7) && !top ? 1.35 : (0.85 + 0.25 * hashPix(x >> 1, y >> 1, 71)));
      case 3: return x % 3 === 1 ? [0.86, 0.72, 0.38] : [0.62, 0.48, 0.2];
      case 6: case 7: return top ? [0.85, 0.55, 0.15] : y < 6.5 ? [0.92, 0.62, 0.2] : glass;
      case 8: case 9: {
        const k = Math.floor((x % 16) / 4) % 3;
        const liq = k === 0 ? [0.85, 0.16, 0.3] : k === 1 ? [0.24, 0.42, 0.95] : [0.36, 0.85, 0.3];
        return top ? glass : y < 6 ? liq : glass;
      }
      case 10: return mul([0.6, 0.44, 0.28], g);
      default: return copper;
    }
  }
  if (kind === 8) {
    const spruce = [0.3, 0.21, 0.13], oak = [0.55, 0.42, 0.27];
    switch (role) {
      case 0: return mul(spruce, g);
      case 1: return ((x % 16 === 3 || x % 16 === 12) && y % 5 === 3 && !top) ? [0.22, 0.22, 0.24] : mul(oak, g * (top ? 0.85 : 1));
      case 2: return planks(mul(oak, 0.8), 94);
      case 5: return hashPix(x >> 1, y >> 1, 81) > 0.45 ? [0.92, 0.9, 0.84] : [0.24, 0.16, 0.09];
      default: { const h = hashPix(x, y, 82); return h > 0.86 ? [0.3, 0.46, 0.16] : h > 0.8 ? [0.6, 0.36, 0.14] : mul([0.24, 0.16, 0.09], 0.8 + 0.4 * hashPix(x >> 1, y >> 1, 83)); }
    }
  }
  if (kind === 9) {
    const oak = [0.56, 0.4, 0.24];
    if (role === 7) return (x % 16 === 7 || x % 16 === 8) ? [0.7, 0.62, 0.48] : y % 2 === 0 && x > 2 && x < 13 && hashPix(x >> 1, y, 91) > 0.3 ? [0.28, 0.22, 0.18] : [0.93, 0.89, 0.78];
    if (role === 6) return [0.48, 0.16, 0.12];
    if (role === 1) return mul(oak, x % 2 ? 1 : 0.82);
    if (role === 2) return mul(oak, 0.72);
    return planks(mul(oak, role === 0 ? 0.9 : 1), 101);
  }
  if (kind === 10) {
    const c = mul([0.15, 0.15, 0.165], 0.8 + 0.4 * hashPix(x >> 1, y >> 1, 101));
    if (role === 4) return [0.38, 0.38, 0.4];
    if (role === 0 && !top && y === 14) return [0.34, 0.34, 0.37];
    if (role === 0 && !top && y === 9) return mul(c, 1.35);
    return c;
  }
  if (kind === 11) {
    const bronze = [0.7, 0.46, 0.16];
    switch (role) {
      case 0: return mul([0.5, 0.5, 0.48], g);
      case 1: case 2: return mul([0.3, 0.2, 0.12], g);
      case 3: return [0.22, 0.22, 0.24];
      default: return mul(bronze, ((x % 16 === 6 || x % 16 === 7) && !top ? 1.3 : 1) * (y === 7 || y === 10 ? 0.7 : 1) * g);
    }
  }
  if (kind === 12) {
    if (role === 0) return mul([0.46, 0.45, 0.43], g);
    if (role === 2) return Math.hypot((x % 4) + 0.5 - 2, (y % 4) + 0.5 - 2) > 1.6 ? [0.24, 0.17, 0.1] : [0.66, 0.5, 0.31];
    return mul([0.3, 0.21, 0.13], (x + y) % 3 === 0 ? 0.7 : g);
  }
  if (kind === 22) {
    const q = { x: x % 16, y: y % 16 };
    const dead = role >= 4;
    if (role === 0) return hashPix(x, y, 221) > 0.94 ? [0.78, 0.68, 0.82] : mul([0.42, 0.3, 0.45], g * ((x + (y / 5 | 0)) % 3 === 0 ? 0.86 : 1));
    if (role === 1) {
      const d = Math.hypot(q.x + 0.5 - 8, q.y + 0.5 - 8);
      return d < 1.6 ? [0.86, 0.76, 0.84] : d < 2.6 ? [0.66, 0.52, 0.66] : d < 3.4 ? [0.52, 0.4, 0.55] : mul([0.4, 0.28, 0.43], g);
    }
    if (role === 2 || role === 4) {
      if (top) {
        const seg = Math.abs(Math.sin(Math.atan2(q.y + 0.5 - 8, q.x + 0.5 - 8) * 3));
        return dead ? mul([0.4, 0.3, 0.27], g) : mul([0.62 + 0.31 * seg, 0.45 + 0.39 * seg, 0.7 + 0.26 * seg], g);
      }
      if (q.y > 12) return mul(dead ? [0.26, 0.19, 0.17] : [0.36, 0.26, 0.4], g);
      const t = (12 - q.y) / 9;
      let c = dead ? [0.42, 0.31, 0.27] : [0.62 + 0.33 * t, 0.44 + 0.44 * t, 0.7 + 0.27 * t];
      if (q.x % 4 === 0) c = mul(c, 0.7);
      return mul(c, g);
    }
    if (top && Math.hypot(q.x + 0.5 - 8, q.y + 0.5 - 8) < 1.5) return dead ? [0.18, 0.12, 0.1] : [0.46, 0.2, 0.52];
    return mul(dead ? [0.3, 0.22, 0.2] : [0.95, 0.86, 0.94], g);
  }
  if (kind === 23) {
    const q = { x: x % 16, y: y % 16 };
    if (role === 1) return mul([0.86, 0.66, 0.26], (x + y) % 3 === 0 ? 1.25 : 0.95);
    if (role === 2 && (q.x === 2 || q.x === 13 || q.y === 2 || q.y === 13) && q.x >= 2 && q.x <= 13 && q.y >= 2 && q.y <= 13) return [0.86, 0.66, 0.26];
    return hashPix(x, y, 231) > 0.93 ? [0.36, 0.22, 0.5] : mul([0.08, 0.06, 0.11], 0.9 + 0.4 * hashPix(x >> 1, y >> 1, 232));
  }
  if (kind >= 17 && kind <= 19) {
    const n = 0.85 + 0.3 * hashPix(x >> 1, y >> 1, 131 + kind);
    const q = { x: x % 16, y: y % 16 };
    if (kind === 17) {
      const iron = mul([0.13, 0.13, 0.15], n * g);
      if (role === 5) return q.x % 3 && q.y % 3 && q.x > 1 && q.x < 14 && q.y > 1 && q.y < 14 ? [0.02, 0.015, 0.02] : mul(iron, 1.2);
      if (role === 3) return mul(iron, (x + y) % 2 ? 1.25 : 0.95);
      return mul(iron, role === 4 ? 1.3 : role === 2 ? 1.2 : 1);
    }
    const tuff = [0.36, 0.37, 0.33], cu0 = [0.74, 0.43, 0.27], cold = [0.24, 0.42, 0.62];
    const cu = mul(hashPix(x >> 2, y >> 2, 141) > 0.7 ? [0.3, 0.6, 0.5] : cu0, n * g);
    const fun = kind === 18 ? role >= 8 : role >= 7;
    const bricks = (t) => {
      const row = Math.floor(y / 4), sx = x + (row % 2) * 4;
      return y % 4 === 0 || sx % 8 === 0 ? mul(t, 0.55) : mul(t, (0.8 + 0.3 * hashPix(sx >> 3, row, 151)) * g);
    };
    if ((kind === 18 && role === 0) || (kind === 19 && (role === 0 || role === 10))) return bricks(role === 10 ? [0.3, 0.36, 0.42] : tuff);
    if (kind === 18) {
      if (role === 10 || role === 9) return mul([0.5, 0.5, 0.55], g);
      if (role >= 5 && role !== 9 && role !== 10) {
        const d = Math.hypot(q.x - 7.5, (q.y - 7.5) * 1.6);
        const glow = fun ? [0.4, 0.8, 1] : [1, 0.62, 0.18];
        if (d < 6.2) return (role === 6 || role === 11) && d < 5.2 && d > 1.6 ? glow : (role === 5 || role === 8) && Math.abs(q.y - 7.5) < 0.8 ? mul(glow, 0.6) : [0.12, 0.1, 0.09];
        return cu;
      }
      return mul(cu, role === 3 && y % 2 ? 1.15 : 1);
    }
    if (role === 2 || role === 3 || role === 4 || role === 11) return mul(role === 11 ? [0.45, 0.5, 0.6] : cu, role === 4 ? 0.75 : 1.05);
    const open = role === 5 || role === 8, empty = role === 6 || role === 9;
    if (q.x < 2 || q.x > 13 || y < 2 || y > 13) return mul(cu, 1.15);
    if (y >= 8 && y <= 12) return q.x % 3 === 1 || y === 8 || y === 12 ? mul(cu, 1.25) : open ? (fun ? [0.45, 0.85, 1] : [1, 0.8, 0.35]) : empty ? [0.06, 0.06, 0.06] : [0.1, 0.09, 0.08];
    if (Math.hypot(q.x - 7.5, y - 4.5) < 3) return fun ? [0.86, 0.84, 0.76] : [0.85, 0.66, 0.32];
    return cu;
  }
  if (kind === 13) {
    const walnut = [0.26, 0.14, 0.075], alu = [0.72, 0.74, 0.77];
    const r = Math.hypot((x % 16) + 0.5 - 8, (y % 16) + 0.5 - 8);
    switch (role) {
      case 0: return mul(walnut, (0.8 + 0.4 * hashPix(x >> 1, y, 131)) * (top ? 0.75 : 1));
      case 1: return mul(brass, g);
      case 2: {
        const lx = x % 16;
        if (lx >= 2 && lx <= 13 && y >= 4 && y <= 8) {
          if (lx === 2 || lx === 13 || y === 4 || y === 8) return mul(brass, 0.85);
          return mul([0.4, 0.29, 0.17], (lx + (y >> 1)) % 2 ? 0.7 : 1);
        }
        return mul(walnut, 0.8 + 0.4 * hashPix(x >> 1, y, 131));
      }
      case 3: return mul([0.09, 0.075, 0.07], g);
      case 4: return top ? alu : mul(alu, x % 2 ? 0.55 : 1.25);
      case 5: return mul([0.1, 0.1, 0.11], Math.floor(r) % 2 ? 0.65 : 1);
      case 6: return top ? mul([0.05, 0.05, 0.06], (Math.floor(r * 1.5) % 2 ? 1.3 : 0.8) + (Math.abs((x % 16) - (y % 16)) < 1 && r > 2.5 ? 2 : 0)) : [0.06, 0.06, 0.07];
      case 7: return r > 1.45 ? [0.9, 0.75, 0.35] : [0.78, 0.16, 0.14];
      case 8: return mul([0.78, 0.8, 0.84], top ? 1.15 : 0.9);
      case 9: return mul(brass, g);
      case 10: return [0.13, 0.13, 0.14];
      case 11: return mul(brass, x % 2 ? 0.7 : 1.2);
      default: return [0.07, 0.07, 0.08];
    }
  }
  if (kind === 14) {
    switch (role) {
      case 0: {
        const lx = x % 16;
        if (!top && y >= 5 && y <= 7 && lx >= 4 && lx <= 11 && (lx - 4) % 3 < 2 && hashPix(x, y, 141) > 0.42) return [0.75, 0.5, 1];
        return mul([0.075, 0.05, 0.11], 0.8 + 0.6 * hashPix(x, y, 142));
      }
      case 1: return mul([0.4, 0.86, 0.84], [1.3, 1.05, 0.85, 0.7][(x + y) % 4]);
      case 2: {
        const lx = x % 16, ly = y % 16;
        if (top && (lx === 1 || lx === 14 || ly === 1 || ly === 14)) return [0.95, 0.74, 0.28];
        if (top) { const q = Math.hypot(lx + 0.5 - 8, ly + 0.5 - 8); if (Math.abs(q - 4.8) < 0.5) return [0.76, 0.59, 0.22]; }
        if (!top && y === 10) return x % 2 ? [0.28, 0.03, 0.05] : [0.95, 0.74, 0.28];
        return mul([0.55, 0.06, 0.09], g);
      }
      case 3: return y === 6 ? (x % 2 ? [0.25, 0.03, 0.04] : [0.95, 0.74, 0.28]) : mul([0.55, 0.06, 0.09], g);
      default: return mul([0.6, 0.35, 0.88], (x + y) % 2 ? 0.8 : 1.25);
    }
  }
  if (kind === 16) {
    if (role === 0) return mul((x + y) % 5 === 0 ? [0.3, 0.62, 0.52] : brass, 0.62 * g);
    if (role === 1) return mul([0.92, 0.88, 0.84], g);
    const r = Math.hypot((x % 16) + 0.5 - 8, (y % 16) + 0.5 - 8);
    return r < 1.6 ? (Math.abs((x % 16) + 0.5 - 8) < 0.6 ? [0.02, 0.05, 0.08] : [0.95, 0.75, 0.3]) : [0.15, 0.6, 0.7];
  }
  if (kind === 20) {
    const cedar = [0.62, 0.42, 0.22];
    if (role === 0) return mul([0.42, 0.34, 0.26], g);
    if (role === 3) return mul([0.6, 0.62, 0.64], top ? 1.1 : 0.9);
    if (!top && (y === 8 || y === 3)) return mul(cedar, 0.6);
    if (role === 2 && y === 3 && x % 16 >= 4 && x % 16 <= 11) return [0.05, 0.035, 0.02];
    if ((role === 1 || role === 4) && !top && x % 16 >= 5 && x % 16 <= 10 && (y === 5 || y === 10)) return mul(cedar, 0.35);
    return mul(cedar, (top ? 0.8 : 1) * g);
  }
  const oakL = [0.56, 0.39, 0.22], w0 = [0.72, 0.18, 0.16], w1 = [0.2, 0.38, 0.62], w2 = [0.92, 0.86, 0.66];
  switch (role) {
    case 0: return mul(oakL, g);
    case 1: { const b = ((x % 16) >> 1) % 3; return b === 0 ? w0 : b === 1 ? w1 : w2; }
    case 2: case 4: { const dm = Math.abs((x % 16) - 7.5) + Math.abs((y % 6) - 3); return mul(dm < 2 ? w0 : dm < 3.5 ? w2 : w1, (x + y) % 2 ? 1 : 0.86); }
    case 3: return face === 2 && x % 2 ? null : w2;
    case 5: return mul(oakL, 0.78 * g);
    case 6: return (x % 16 === 6 || x % 16 === 7) ? w0 : mul([0.62, 0.44, 0.26], top ? 1.2 : 1);
    default: return oakL;
  }
}

/**
 * Icône d'un modèle en boîtes, à la profondeur près (tampon de profondeur par pixel) : on voit le dessus
 * et les faces +z (façade, vers le spectateur) et +x de chaque boîte. pixel(boîte, face, x, y) → couleur.
 */
function drawDepthBoxes(ctx, boxes, pixel) {
  const depth = new Float32Array(32 * 32).fill(-1e9);
  const out = new Array(32 * 32).fill(null);
  const faces = (b) => {
    const [x0, y0, z0, x1, y1, z1] = b;
    return [
      { o: [x0, y1, z0], a: [x1 - x0, 0, 0], c: [0, 0, z1 - z0], face: 0, k: 1, px: (p) => [p[0], p[2]] },
      { o: [x0, y1, z1], a: [x1 - x0, 0, 0], c: [0, y0 - y1, 0], face: 2, k: 0.82, px: (p) => [p[0], p[1]] },
      { o: [x1, y1, z0], a: [0, 0, z1 - z0], c: [0, y0 - y1, 0], face: 2, k: 0.64, px: (p) => [p[2], p[1]], endX: true },
    ];
  };
  for (const b of boxes) {
    for (const f of faces(b)) {
      const P = (q) => iso(q[0] / 16, q[1] / 16, q[2] / 16);
      const o = P(f.o), A = P([f.o[0] + f.a[0], f.o[1] + f.a[1], f.o[2] + f.a[2]]), C = P([f.o[0] + f.c[0], f.o[1] + f.c[1], f.o[2] + f.c[2]]);
      const a = [A[0] - o[0], A[1] - o[1]], c = [C[0] - o[0], C[1] - o[1]];
      const det = a[0] * c[1] - a[1] * c[0];
      if (Math.abs(det) < 1e-6) continue;
      const xs = [o[0], A[0], C[0], A[0] + c[0]], ys = [o[1], A[1], C[1], A[1] + c[1]];
      for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(32, Math.ceil(Math.max(...ys))); y++) {
        for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(32, Math.ceil(Math.max(...xs))); x++) {
          const px = x + 0.5 - o[0], py = y + 0.5 - o[1];
          const u = (px * c[1] - py * c[0]) / det, v = (a[0] * py - a[1] * px) / det;
          if (u < -0.001 || u > 1.001 || v < -0.001 || v > 1.001) continue;
          const q = [f.o[0] + f.a[0] * u + f.c[0] * v, f.o[1] + f.a[1] * u + f.c[1] * v, f.o[2] + f.a[2] * u + f.c[2] * v];
          const d = q[0] + q[1] + q[2];
          const i = y * 32 + x;
          if (d < depth[i] - 0.01) continue;
          const [tx, ty] = f.px(q);
          const col = pixel(b, f.face, Math.min(15, Math.floor(tx)), Math.min(15, Math.floor(ty - 0.001)), f.endX);
          if (!col) continue;
          depth[i] = d;
          out[i] = [col[0] * f.k, col[1] * f.k, col[2] * f.k];
        }
      }
    }
  }
  for (let i = 0; i < out.length; i++) {
    if (!out[i]) continue;
    ctx.fillStyle = rgbArr(out[i], 1);
    ctx.fillRect(i % 32, Math.floor(i / 32), 1, 1);
  }
}

function drawStationIcon(ctx, def) {
  const model = STATION_MODELS[def.model];
  const sdef = BLOCK_DEFS[withState(def.num, def.model === 'composter' ? { level: 6 } : { facing: 's', disque: true })];
  const boxes = modelBoxes(sdef).map((b) => [...b.slice(0, 6).map((v) => v * 16), b[6]]);
  drawDepthBoxes(ctx, boxes, (b, face, x, y, endX) => {
    const alongX = stationEndsX(model, b[6], b, 's');
    // Faces vues : dessus (0), façade +z (FACES 4 ; la façade du modèle tourné vers le sud) et +x (FACES 2).
    const f = face === 0 ? 0 : endX ? 2 : 4;
    // Pièces hors du poste (flammes, braises, eau, lave) : leur couleur de style.
    if (model.roles[b[6]] === undefined) {
      const c = boxStyleColor(sdef, b[6]);
      return c && (b[6] !== 'flame' || (x + y * 3) % 5 !== 0) ? c.map((v) => Math.min(1, v * (b[6] === 'flame' ? 1.15 : 1))) : null;
    }
    return stationPixel(model.kind, stationRole(model, b[6], f, 4, alongX, def.state) + stationOffset(model, def), face, x, y);
  });
}

/** Icône en boîtes isométriques (escaliers, dalles, barrières, murets, lits…). */
function drawIsoBoxes(ctx, def, boxes) {
  const sorted = [...boxes].sort((a, b) => (a[0] + a[2] + a[1] * 0.01) - (b[0] + b[2] + b[1] * 0.01));
  const boards = def.pattern === 'planks' || def.pattern === 'door';
  for (const [bi, b] of sorted.entries()) {
    const [x0, y0, z0, x1, y1, z1] = b;
    // Mécanismes de voltite (manche, plots, face de piston…) ; lueurs plus vives qu'en jeu (pas d'émission ici).
    const styled = ICON_GLOW[b[6]]?.(def) ?? boxStyleColor(def, b[6]);
    const top = styled ?? (b[6] === 'blanket' ? def.top : b[6] === 'sheet' || b[6] === 'pillow' ? [0.94, 0.94, 0.9] : def.top);
    const side = styled ?? (b[6] === 'blanket' ? def.top : b[6] === 'sheet' || b[6] === 'pillow' ? [0.9, 0.9, 0.86] : def.side);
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
  if (TEX_SET[def.num] >= 0) { // porte peinte (cuivre) : haut puis bas, 16 × 32
    drawPaintedTile(ctx, def, TEX_ROLE.top, 8, 0, 1, 0);
    drawPaintedTile(ctx, def, TEX_ROLE.bottom, 8, 16, 1, 0);
    return;
  }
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

/** Tuile peinte (world/blockTextures.js) dessinée à plat, pixels de `scale` ; ajourés : voile léger ou vide. */
function drawPaintedTile(ctx, def, role, x0, y0, scale, veil) {
  for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
    const a = texPixelA(def.num, role, px, 15 - py);
    if (a < 0.5 && !veil) continue;
    ctx.globalAlpha = a < 0.5 ? veil : 1;
    ctx.fillStyle = rgbArr(texPixel(def.num, role, px, 15 - py), a < 0.5 ? 1.1 : 1);
    ctx.fillRect(x0 + px * scale, y0 + py * scale, scale, scale);
  }
  ctx.globalAlpha = 1;
}

function drawPane(ctx, def) {
  if (TEX_SET[def.num] >= 0) { drawPaintedTile(ctx, def, TEX_ROLE.side, 0, 0, 2, def.pattern === 'glass' ? 0.3 : 0); return; }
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

/**
 * Couleur d'un pixel (pas de 2) d'une face de bloc : `fi` 0 = dessus, 1 et 2 = côtés.
 * `flat` : face carrée vue de face (texture du bloc tenu en main) au lieu du losange isométrique.
 */
/**
 * Pixel (0..15, y vers le haut comme dans le shader) d'une face de l'icône : `fi` 0 = dessus, 1 = gauche,
 * 2 = droite ; (x, y) en pixels de l'icône 32×32 (cube isométrique) ou de la face à plat.
 */
function facePx(fi, x, y, flat) {
  const cx = x + 1, cy = y + 1;
  let u, v;
  if (flat) { u = cx / 32; v = cy / 32; }
  else if (fi === 0) { u = ((cx - 16) / 14 + (cy - 2) / 7) / 2; v = ((cy - 2) / 7 - (cx - 16) / 14) / 2; }
  else if (fi === 1) { u = (cx - 2) / 14; v = (cy - 2 - (u + 1) * 7) / 14; }
  else { u = (cx - 16) / 14; v = (cy - 2 - (2 - u) * 7) / 14; }
  const c = (t) => Math.max(0, Math.min(15, Math.floor(t * 16)));
  return [c(u), 15 - c(v)];
}

/** Motifs propres (BLOCK_STYLE) : mêmes dessins que le shader de terrain, en plus simple. */
function stylePixel(def, fi, x, y, col, k, flat) {
  const st = BLOCK_STYLE[def.key];
  if (!st) return null;
  const [px, py] = facePx(fi, x, y, flat);
  const top = fi === 0;
  const g = 0.92 + hashPix(px, py, def.num) * 0.16;
  const rim = px === 0 || py === 0 || px === 15 || py === 15;
  const inPx = (x0, y0, x1, y1) => px >= x0 && px <= x1 && py >= y0 && py <= y1;
  const P = def.pattern;
  if (P === 'table') {
    if (top) {
      if ((px <= 1 || px >= 14) && (py <= 1 || py >= 14)) return [[0.36, 0.86, 0.82], 1];
      if (inPx(7, 4, 8, 11)) return [[0.36, 0.07, 0.07], 1];
      if (inPx(3, 5, 12, 10)) return [[0.92, 0.88, 0.74], py % 2 === 0 && px !== 3 && px !== 12 ? 0.72 : 1];
      if (inPx(2, 4, 13, 11)) return [[0.5, 0.11, 0.11], 1];
      return [col, g];
    }
    if (py >= 13) return [[0.29, 0.16, 0.54], (py === 15 ? 1.15 : 1)];
    if (py === 12) return [col, 0.6];
    const gx = px >> 2, lx = px % 4, ly = py - 5;
    if (lx < 3 && ly >= 0 && ly <= 3 && hashPix(gx * 4 + lx, ly, 77) > 0.5) return [[0.55, 0.85, 1.0], 1];
    return [col, g];
  }
  if (P === 'glowstone') {
    if (px <= 1 || px >= 14 || py <= 1 || py >= 14 || (!top || flat) && (px === 8 || py === 8) || (flat && (px === 7 || py === 7))) return [[0.17, 0.18, 0.2], (px === 0 || py === 15 ? 1.35 : g)];
    const qx = (px % 8) - 4.5, qy = (py % 8) - 4.5;
    const t = Math.max(0.35, Math.min(1, 1.2 - Math.hypot(qx, qy) / 3.6));
    return [col.map((c, i) => c * 0.82 + ([1, 0.98, 0.9][i] - c * 0.82) * t), 1];
  }
  if (P === 'polished' && st === 2) { // paroi de papier
    if ([0, 15, 5, 10].includes(px) || [0, 15, 5, 10].includes(py)) return [[0.4, 0.26, 0.15], px === 0 || py === 15 ? 1.15 : g];
    return [col, g];
  }
  if (P === 'polished' && st === 4) { // terre cuite émaillée
    let k = Math.floor((Math.abs(px - 7.5) + Math.abs(py - 7.5)) / 2.5) % 2 === 0 ? 1.2 : 0.72;
    if (Math.abs(px - 7.5) > 5 && Math.abs(py - 7.5) > 5) k = 1.35;
    return [col, k * g];
  }
  if (P === 'stone_bricks' && st === 1) { // pierre sculptée
    const frame = px <= 1 || px >= 14 || py <= 1 || py >= 14;
    const core = inPx(6, 6, 9, 9), inner = inPx(4, 4, 11, 11);
    return [col, g * (frame ? (px === 0 || py === 15 ? 1.2 : 0.95) : core ? 1.15 : inner ? 0.72 : 1.02)];
  }
  if (P === 'polished' && st === 3) return [col, g * (px === 3 || px === 4 ? 1.2 : px === 0 || px === 15 ? 0.78 : 1)]; // bois laqué
  if (P === 'brick' && st === 1) { // tuiles de toit
    const tx = px % 4, ty = py % 8;
    const d = (tx === 0 ? 0.62 : tx === 1 ? 1.18 : tx === 2 ? 1.06 : 0.86) * (ty === 0 ? 0.7 : ty === 1 ? 1.12 : 1);
    return [col, d * g];
  }
  if (P === 'wool' && st === 1) { // tatami
    if (top ? px <= 1 || px >= 14 : py >= 13) return [[0.16, 0.28, 0.2], g];
    return [col, (py % 2 === 0 ? 0.9 : 1.06) * g];
  }
  if (P === 'cactus' && st === 1) { // bambou
    if (top) return [col, Math.max(Math.abs(px - 7.5), Math.abs(py - 7.5)) < 1.6 ? 0.5 : g];
    if (py === 0) return [col, 0.62];
    if (py === 1) return [[0.8, 0.82, 0.48], 1.1];
    return [col, g * (px === 7 ? 1.12 : 1)];
  }
  if (P === 'polished') {
    const asph = [0.21, 0.21, 0.23];
    if (top) return hashPix(px, py, 44) > 0.9 ? [asph, g] : [col, g];
    return py >= 14 ? [col, g] : [asph, g * 1.1];
  }
  if (P === 'obsidian') {
    const glow = [0.95, 0.55, 1.0];
    if (top) {
      const d = Math.hypot(px - 7.5, py - 7.5);
      if (d > 3.2 && d < 5.4) return [glow, g];
      if (d <= 1.6) return [[0.98, 0.85, 1.0], 1];
    } else if ([3, 4, 11, 12].includes(px) && py >= 4 && py <= 11) return [glow, g];
    return [col, g * (rim ? 0.7 : 1)];
  }
  if (P === 'metal') {
    const d = Math.hypot(px - 7.5, py - 8);
    if (!top && d < 3.6) return [[0.32, 0.55, 0.52], d < 2.2 && px < 7 && py > 8 ? 1.6 : 1];
    if (!top && d < 4.6) return [[0.45, 0.32, 0.16], 1];
    if (top && d < 2) return [[0.3, 0.2, 0.1], 1];
    if ((px === 1 || px === 14) && py % 4 === 2) return [col, 1.3];
    return [col, g * (rim ? 0.7 : 1) * (top && d >= 5 && d < 6 ? 0.7 : 1)];
  }
  if (P === 'hay' && st === 6) {
    // Tonneau debout : douelles bombées cerclées de fer ; dessus, le fond avec sa bonde (TerrainMaterial.js).
    if (top) {
      const qx = px + 0.5 - 8, qy = py + 0.5 - 8, d = Math.hypot(qx, qy);
      if (d > 6.2) {
        const a = (Math.atan2(qy, qx) + Math.PI) / (2 * Math.PI) * 18;
        return [col, (0.74 + 0.22 * hashPix(Math.floor(a), 0, 3)) * (a % 1 < 0.12 ? 0.55 : 1) * (d > 8.2 ? 0.8 : 1)];
      }
      if (d > 5.3) return [col, 0.46];
      const b = Math.hypot(px + 0.5 - 8, py + 0.5 - 11.5);
      if (b < 1.6) return [[0.42, 0.28, 0.15], 1];
      if (b < 2.3) return [col, 0.5];
      const bx = px - 1;
      return [col, (0.92 + 0.18 * hashPix(Math.floor(bx / 4), 1, 5)) * ((bx % 4 + 4) % 4 === 0 ? 0.6 : 1) * g];
    }
    const ls = px % 4, curve = 0.8 + 0.28 * Math.sin(Math.PI * (px + 0.5) / 16);
    const hv = 15 - py;
    if ([1, 2, 13, 14, 5, 10].includes(hv)) {
      if ((hv === 2 || hv === 14) && ls === 2) return [[0.62, 0.62, 0.66], curve];
      return [[0.4, 0.4, 0.43], curve * (hv === 1 || hv === 13 || hv === 5 ? 1.28 : hv === 10 ? 0.95 : 0.82)];
    }
    let d = curve * (0.86 + 0.22 * hashPix(px >> 2, 2, 7)) * g;
    if (ls === 0) d *= 0.55; else if (ls === 1) d *= 1.08;
    if (hv === 0 || hv === 15) d *= 0.72;
    return [col, d];
  }
  if (P === 'hay' && st === 4) {
    if (top) {
      if (px <= 1 || py <= 1 || px >= 14 || py >= 14) return [def.side, rim ? 0.6 : g];
      return hashPix(px, py, 66) > 0.88 ? [[0.3, 0.42, 0.15], 1] : [[0.2 + 0.14 * hashPix(px, py, 5), 0.13 + 0.1 * hashPix(px, py, 5), 0.07 + 0.05 * hashPix(px, py, 5)], 1];
    }
    let d = (0.88 + 0.22 * hashPix(px >> 2, 0, def.num)) * g;
    if (px % 4 === 0) d = 0.38;
    if (py === 2 || py === 13) d = 0.95;
    if (py === 1 || py === 12) d = 0.62;
    if (rim) d = 0.6;
    return [col, d];
  }
  if (P === 'hay') {
    if (top) {
      const d = Math.max(Math.abs(px - 7.5), Math.abs(py - 7.5));
      return [col, g * (d > 6.6 ? 0.8 : d > 5.6 ? 1.12 : 0.97)];
    }
    const r = px % 4;
    let d = r === 0 ? 0.74 : r === 1 ? 1.12 : 1;
    if (py <= 1 || py >= 14) d = py === 0 || py === 15 ? 0.8 : 1.12;
    return [col, d * g];
  }
  return null;
}

/**
 * Dynamite : faisceau de 4 × 4 bâtons de papier rouge, deux bandes de chatterton noir sur les côtés ;
 * dessus et dessous, les bouts des bâtons (papier roulé puis replié) et, sur le dessus,
 * la mèche tressée. `face` : 0 dessus, 1 dessous, 2 côté ; (px, py) de 0 à 15, py = 15 en haut.
 * Même dessin que le shader du terrain (render/TerrainMaterial.js, P_DYNAMITE).
 * @returns [[r, g, b], k]
 */
export function dynamitePixel(face, px, py, paper, grain = 0.5) {
  const g = 0.95 + grain * 0.1;
  const lx = px & 3, stick = px >> 2;
  if (face === 2) {
    const shade = [0.62, 1.14, 1.0, 0.72][lx];
    const tape = py === 3 || py === 4 || py === 11 || py === 12;
    if (tape) {
      if (lx === 1 && (py === 4 || py === 12)) return [[0.26, 0.26, 0.27], 1];            // reflet du ruban
      return [[0.085, 0.08, 0.08], shade * (py === 3 || py === 11 ? 0.85 : 1.1) * g];
    }
    let k = shade * [1, 0.94, 1.05, 0.97][stick] * g;
    if (py === 2 || py === 10) k *= 0.78;                                                 // ombre sous le ruban
    if (py === 5 || py === 13) k *= 0.9;
    if (py === 15) k *= 1.1;                                                              // bord roulé
    if (py === 0) k *= 0.68;
    if (lx === 2 && (py + stick * 5) % 7 === 0) k *= 0.86;                                // spirale du papier
    if (lx === 1 && py >= 6 && py <= 9 && stick % 2 === 0) k *= 1.06;
    return [paper, k];
  }
  const ly = py & 3;
  const corner = (lx === 0 || lx === 3) && (ly === 0 || ly === 3);
  // Mèche : sort du bâton (1, 2) et se couche vers le coin.
  if (face === 0) {
    const inFuseStick = stick === 1 && (py >> 2) === 2 && lx >= 1 && lx <= 2 && ly >= 1 && ly <= 2;
    const trail = (px === 7 && py === 10) || (px === 8 && py === 10) || (px === 9 && py === 11) || (px === 10 && py === 11) || (px === 11 && py === 12);
    if (inFuseStick || trail) return [(px + py) % 2 ? [0.25, 0.22, 0.18] : [0.13, 0.12, 0.1], px === 6 && py === 10 ? 1.4 : g];
  }
  if (corner) return [[0.17, 0.05, 0.04], 1];                                            // creux entre les bâtons
  if (lx === 0 || lx === 3 || ly === 0 || ly === 3) return [paper, (lx === 0 || ly === 3 ? 1.1 : 0.8) * g];
  // Bout du bâton : papier replié vers le centre, un pli clair et un creux sombre.
  return [paper, (lx === 1 && ly === 2 ? 0.95 : lx === 2 && ly === 1 ? 0.58 : 0.76) * g];
}

function blockPixel(def, fi, x, y, color, k, flat = false) {
  if (TEX_SET[def.num] >= 0) {
    // Texture peinte (world/blockTextures.js), la même que sur le terrain ; face avant à gauche.
    const [px, py] = facePx(fi, x, y, flat);
    const role = fi === 0 ? TEX_ROLE.top : fi === 1 && !flat && TEX_FRONT[def.num] !== 255 ? TEX_ROLE.front : TEX_ROLE.side;
    return [texPixel(def.num, role, px, py), flat ? 1 : [1, 0.8, 0.62][fi]];
  }
  if (def.key === 'spectre_desseche') {
    // Spectre desséché : mêmes plis, craquelures et visage endormi que le shader de terrain (stade 0).
    const [px, py] = facePx(fi, x, y, flat);
    const g = hashPix(px, py, 71);
    let kk = ((py + Math.floor(1.6 * Math.sin(px * 0.75 + py * 0.35))) % 3 + 3) % 3;
    kk = (kk === 0 ? 0.72 : kk === 1 ? 1.1 : 0.95) * (0.9 + g * 0.17);
    if (hashPix(px >> 1, py >> 1, 73 + fi) > 0.84 && g > 0.35) kk *= 0.68;
    let col = color;
    if (fi === 1 || flat) {
      const lid = py === 9 && ((px >= 3 && px <= 6) || (px >= 9 && px <= 12));
      const lash = py === 8 && [3, 5, 10, 12].includes(px);
      const mouth = (py === 4 && px >= 6 && px <= 9) || (py === 3 && (px === 5 || px === 10));
      const tear = (px === 4 || px === 11) && py >= 5 && py <= 7;
      if (lid || lash || mouth) { col = [0.17, 0.14, 0.15]; kk = 1; }
      else if (tear) { col = [0.93, 0.92, 0.88]; kk = 1; }
    }
    return [col, kk * (flat ? 1 : [1, 0.8, 0.62][fi])];
  }
  if (def.pattern === 'dirt' || def.pattern === 'farmland') {
    // Terre et terre labourée : mêmes mottes, humus, cailloux et billons que le shader de terrain.
    const [px, py] = facePx(fi, x, y, flat);
    const g = hashPix(px, py, 31), lump = hashPix((px / 3) | 0, (py / 3) | 0, 33);
    let kk = (0.82 + 0.28 * lump) * (0.94 + 0.11 * g);
    let col = color;
    if (g > 0.9) kk *= 0.52;
    else if (g < 0.04) col = [0.8, 0.68, 0.5];
    if (def.pattern === 'farmland') {
      if (fi === 0 && !flat) {
        const ly = py & 3;
        kk = [0.68, 0.92, 1.06, 0.86][ly] * (0.9 + 0.2 * lump) * (0.94 + 0.11 * g);
        if (ly === 2 && hashPix(px >> 1, py, 35) > 0.7) kk *= (px & 1) ? 0.85 : 1.2;
      } else if (py >= 13) kk *= py === 15 ? 0.6 : 0.72;
    }
    return [col, kk * (flat ? 1 : [1, 0.8, 0.62][fi])];
  }
  if (def.pattern === 'dynamite' && BLOCK_STYLE[def.key]) {
    // Gros explosifs : même dessin que le shader (items/explosiveTexture.js).
    const [px, py] = facePx(fi, x, y, flat);
    const [c, kk] = explosivePixel(BLOCK_STYLE[def.key], fi === 0 ? 0 : 2, px, py, hashPix(px, py, 13));
    return [c, kk * (flat ? 1 : [1, 0.8, 0.62][fi])];
  }
  if (def.pattern === 'dynamite') {
    const [px, py] = facePx(fi, x, y, flat);
    const face = fi === 0 ? 0 : 2;
    const [c, kk] = dynamitePixel(face, px, py, color, hashPix(px, py, 13));
    return [c, kk * (flat ? 1 : [1, 0.8, 0.62][fi])];
  }
  const styled = stylePixel(def, fi, x, y, color, k, flat);
  if (styled) return [styled[0], styled[1] * (flat ? 1 : [1, 0.8, 0.62][fi])];
  let col = color;
  if (def.pattern === 'ore' || def.pattern === 'ore_deep') {
    const speck = hashPix(x >> 2, y >> 2, def.num) > 0.62 && hashPix(x, y, 9) > 0.3;
    if (!speck) col = def.pattern === 'ore' ? [0.52, 0.52, 0.52] : [0.31, 0.31, 0.34];
  }
  // Bûche : stries verticales d'écorce sur les côtés, cernes sur le dessus.
  if (def.pattern === 'log') {
    if (fi > 0) k *= (x >> 1) % 3 === 0 ? 0.7 : 1.05;
    else { const d = Math.hypot(x - 16, flat ? y - 16 : (y - 9) * 2); k *= Math.floor(d / 4) % 2 ? 0.85 : 1.05; }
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
  // ᾍδης.
  if (def.pattern === 'netherrack' || def.pattern === 'nylium') k *= hashPix(x >> 2, y >> 2, 41) > 0.5 ? 1.1 : 0.82;
  if (def.pattern === 'nylium' && fi > 0) {
    const edgeY = flat ? 0 : fi === 1 ? 9 + (x - 2) / 2 : 16 - (x - 16) / 2;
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
    const edgeY = flat ? 0 : fi === 1 ? 9 + (x - 2) / 2 : 16 - (x - 16) / 2; // haut du côté
    if (y < edgeY + 3 + hashPix(x, 0, 4) * 3) col = def.top;
  }
  return [col, k];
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
        const [col, k] = blockPixel(def, fi, x, y, f.color, f.k * (0.9 + hashPix(x, y, def.num * 3 + fi) * 0.2));
        if (glass) {
          const painted = TEX_SET[def.num] >= 0;
          const edge = painted ? texPixelA(def.num, fi === 0 ? TEX_ROLE.top : TEX_ROLE.side, ...facePx(fi, x, y, false)) >= 0.5
            : x < 4 || x > 27 || hashPix(x, y, 3) > 0.92;
          ctx.fillStyle = edge ? rgbArr(col, painted ? k * 1.1 : 1.05) : rgbArr(col, k);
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

const TORCH_FLAMES = {
  torche: ['#ff8a1c', '#ffd36a', '#fff6c8'],
  torche_voltite: ['#a01810', '#ff3a22', '#ffb0a0'],
  torche_cuivre: ['#2e9a3a', '#6ae07a', '#e0ffe0'],
  torche_ames: ['#1e7a9a', '#5ad0ea', '#e0f8ff'],
};

function drawTorch(ctx, def) {
  // Torche de voltite : tête rouge braise au lieu de la flamme.
  // Torches de cuivre et des âmes : flamme verte ou bleue.
  const [outer, inner, core] = TORCH_FLAMES[def?.key] ?? TORCH_FLAMES.torche;
  ctx.fillStyle = '#5a3e1e'; ctx.fillRect(14, 12, 4, 18);
  ctx.fillStyle = '#8a6232'; ctx.fillRect(14, 12, 2, 18);
  ctx.fillStyle = outer; ctx.fillRect(12, 6, 8, 8);
  ctx.fillStyle = inner; ctx.fillRect(14, 4, 4, 8);
  ctx.fillStyle = core; ctx.fillRect(14, 8, 2, 2);
}

const MANNEQUIN_ICON = [
  [2, 0, 2, 14, 1, 14, 'stone'],
  [5.5, 1, 7.25, 7, 7, 8.75, 'handle'], [9, 1, 7.25, 10.5, 7, 8.75, 'handle'],
  [4.5, 7, 7, 11.5, 8, 9, 'handle'],
  [7.25, 8, 7.25, 8.75, 11.5, 8.75, 'handle'],
  [3.25, 11.5, 7, 12.75, 12.5, 9, 'handle'],
  [3.25, 7, 7.4, 4.5, 11.5, 8.6, 'handle'], [11.5, 7, 7.4, 12.75, 11.5, 8.6, 'handle'],
  [7.4, 12.5, 7.4, 8.6, 13, 8.6, 'handle'],
  [6.25, 13, 6.25, 9.75, 16, 9.75, 'body'],
].map(([a, b, c, d, e, f, s]) => [a / 16, b / 16, c / 16, d / 16, e / 16, f / 16, s]);

/** Boîtes représentatives d'un modèle pour son icône (barrières raccordées, lit entier…). */
function iconBoxes(def) {
  switch (def.model) {
    case 'fence': case 'wall': return modelBoxes(def, CONN.n | CONN.s);
    case 'pane': return modelBoxes(def, CONN.n | CONN.s);
    case 'stairs': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'w' })]);
    case 'fence_gate': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e' })]);
    // Piston et observateur : la face (tête, œil) vers le haut ; levier et répéteur de profil.
    case 'piston': case 'observer': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'up' })]);
    case 'repeater': case 'comparator': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e' })]);
    case 'dispenser': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 's' })]);
    case 'rod': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'up' })]);
    // Mobilier : la face avant (texte, image, objets) vers le spectateur.
    case 'sign': case 'hanging_sign': case 'shelf': case 'painting': case 'frame': case 'vase':
      return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 's' })]);
    case 'banner': return modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 's' })]).map((b) => [b[0], b[1] * 0.53, b[2], b[3], b[4] * 0.53, b[5], b[6]]);
    case 'bed': {
      // Pied et tête à l'échelle d'un seul bloc.
      const foot = modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e', part: 'foot' })]);
      const head = modelBoxes(BLOCK_DEFS[withState(def.num, { facing: 'e', part: 'head' })]);
      const s = (b, dx) => [(b[0] + dx) / 2, b[1], b[2], (b[3] + dx) / 2, b[4], b[5], b[6]];
      return [...foot.map((b) => s(b, 0)), ...head.map((b) => s(b, 1))].map((b) => [b[0], b[1] * 0.9, b[2], b[3], b[4] * 0.9 + 0.05, b[5], b[6]]);
    }
    // Mannequin d'armurier : tout le support (deux blocs de haut) ramené à la hauteur d'un bloc.
    case 'mannequin': return MANNEQUIN_ICON;
    // Rampe de fer : un simple tronçon de tube (la platine n'apparaît que posée sur un bloc).
    case 'pole': return modelBoxes(def, POLE.up | POLE.down);
    default: return modelBoxes(def);
  }
}

/** Pixel du cœur de la balise (x, y de 3 à 12) : mêmes facettes et même étoile que le shader du terrain. */
export function beaconCorePixel(x, y) {
  const dx = x - 7.5, dy = y - 7.5, ring = Math.max(Math.abs(dx), Math.abs(dy));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  if (ring < 1) return [1, 0.98, 0.9];
  const arm = (Math.abs(dx) < 1 && Math.abs(dy) < 3.6) || (Math.abs(dy) < 1 && Math.abs(dx) < 3.6);
  const diag = Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.1 && ring < 2.1;
  if (arm || diag) return mix([0.7, 1, 1], [1, 1, 0.94], 1 - (ring - 0.5) / 4);
  if (ring > 4) return (x + y) % 2 === 0 ? [0.06, 0.31, 0.36] : [0.07, 0.36, 0.42];
  return mix([0.55, 0.95, 0.98], [0.18, 0.7, 0.78], Math.min(1, (ring - 0.5) / 3.5));
}

/** Balise : socle d'obsidienne, cœur d'étoile, coque de verre (cadre clair et reflets, intérieur visible). */
function drawBeaconIcon(ctx) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const P = (x, y, z) => iso(x / 16, y / 16, z / 16);
  const box = (x0, y0, z0, x1, y1, z1, pix) => {
    fillParallelogram(ctx, P(x0, y1, z0), sub(P(x1, y1, z0), P(x0, y1, z0)), sub(P(x0, y1, z1), P(x0, y1, z0)),
      (u, v) => pix(0, Math.floor(x0 + u * (x1 - x0)), Math.floor(z0 + v * (z1 - z0)), 1.0));
    fillParallelogram(ctx, P(x0, y1, z1), sub(P(x1, y1, z1), P(x0, y1, z1)), sub(P(x0, y0, z1), P(x0, y1, z1)),
      (u, v) => pix(1, Math.floor(x0 + u * (x1 - x0)), Math.floor(y1 - v * (y1 - y0) - 0.001), 0.8));
    fillParallelogram(ctx, P(x1, y1, z1), sub(P(x1, y1, z0), P(x1, y1, z1)), sub(P(x1, y0, z1), P(x1, y1, z1)),
      (u, v) => pix(2, Math.floor(z1 - u * (z1 - z0) - 0.001), Math.floor(y1 - v * (y1 - y0) - 0.001), 0.64));
  };
  const k3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // Fond de verre (faces arrière, très pâles) pour qu'on lise une boîte creuse.
  ctx.globalAlpha = 0.28;
  box(0, 0, 0, 16, 16, 16, (f, a, b, k) => k3([0.8, 0.93, 0.95], k));
  ctx.globalAlpha = 1;
  box(2, 0, 2, 14, 3, 14, (f, a, b, k) => {
    const h = hashPix(a, b, 91 + f);
    return h > 0.9 ? k3([0.36, 0.22, 0.52], k) : k3([0.08 + h * 0.06, 0.06 + h * 0.03, 0.12 + h * 0.08], k);
  });
  box(3, 3, 3, 13, 13, 13, (f, a, b, k) => k3(beaconCorePixel(a, b), f === 0 ? 1.08 : Math.min(1, k + 0.18)));
  // Coque : cadre d'un pixel et deux reflets en diagonale, comme le verre du terrain.
  const glass = (a, b) => a === 0 || b === 0 || a === 15 || b === 15 || ((a + b === 17 || a + b === 18) && a >= 9 && a <= 13) || (a + b === 10 && a >= 3 && a <= 6);
  box(0, 0, 0, 16, 16, 16, (f, a, b, k) => (glass(a, b) ? k3([0.92, 0.99, 1], Math.min(1, k + 0.1)) : null));
}

/**
 * Pixel de boîte à clapet (même dessin que le shader, cellule 0) : face 0 dessus, 1 dessous, 2 côté ;
 * x, y de 0 à 15 (y vers le haut). Rend [couleur, éclat].
 */
export function shellPixel(face, x, y, color, open = false) {
  const g = hashPix(x, y, 57 + face);
  let k = 1, col = color;
  if (face === 2) {
    const wav = y + Math.floor(1.3 * Math.sin(x * 0.7));
    const band = ((wav % 3) + 3) % 3;
    k = (band === 0 ? 0.84 : band === 1 ? 1.06 : 0.98) * (0.95 + 0.1 * g);
    if (x === 0 || x === 15) k *= 0.72;
    if (y === 0) k *= 0.7;
    if (y === 11) k = 0.42;
    if (y === 12) k = 1.22;
    if (y === 15) k = 1.15;
    if (y >= 12 && (x === 0 || x === 15)) k = 0.8;
    if ((x === 7 || x === 8) && y >= 10 && y <= 13) k = y === 11 ? 0.35 : 0.68;
    if (band === 1 && hashPix(x >> 1, wav, 61) > 0.72) col = col.map((c, i) => c + ([0.86, 0.82, 0.95][i] - c) * 0.28);
    return [col, k];
  }
  if (face === 0 && open) {
    if (x < 1 || y < 1 || x > 14 || y > 14) return [col, 1.15];
    const r = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)), t = Math.min(1, r / 6.5);
    return [[0.24 + (0.07 - 0.24) * t, 0.16 + (0.04 - 0.16) * t, 0.3 + (0.09 - 0.3) * t], 0.92 + 0.16 * g];
  }
  const r = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
  k = (Math.floor(r) % 2 === 0 ? 1.04 : 0.9) * (0.95 + 0.1 * g);
  if (r > 7) k = 0.7;
  if (face === 0 && r < 2) k = r < 1 ? 0.6 : 1.25;
  return [col, k];
}

/** Boîte à clapet en perspective : coque striée, joint du couvercle, fermoir, couvercle à anneaux. */
function drawShellIcon(ctx, def) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const P = (x, y, z) => iso(x / 16, y / 16, z / 16);
  const px = (face, base, u, v, shadeK) => { const [c, k] = shellPixel(face, u, v, base); return [c[0] * k * shadeK, c[1] * k * shadeK, c[2] * k * shadeK]; };
  fillParallelogram(ctx, P(0, 16, 0), sub(P(16, 16, 0), P(0, 16, 0)), sub(P(0, 16, 16), P(0, 16, 0)), (u, v) => px(0, def.top, Math.floor(u * 16), Math.floor(v * 16), 1));
  fillParallelogram(ctx, P(0, 16, 16), sub(P(16, 16, 16), P(0, 16, 16)), sub(P(0, 0, 16), P(0, 16, 16)), (u, v) => px(2, def.side, Math.floor(u * 16), 15 - Math.floor(v * 16), 0.8));
  fillParallelogram(ctx, P(16, 16, 16), sub(P(16, 16, 0), P(16, 16, 16)), sub(P(16, 0, 16), P(16, 16, 16)), (u, v) => px(2, def.side, Math.floor(u * 16), 15 - Math.floor(v * 16), 0.64));
}

function drawBlockIcon(ctx, def) {
  switch (def.model) {
    case 'shellbox': drawShellIcon(ctx, def); return;
    case 'beacon': drawBeaconIcon(ctx); return;
    case 'torch': drawTorch(ctx, def); return;
    case 'cross': case 'crop': case 'lily': case 'vine': case 'rail': {
      const n = def.base.states?.half ? withState(def.num, { half: def.key === 'grande_herbe' ? 'lower' : 'upper' }) : def.num;
      drawSprite(ctx, spritePixels(n));
      return;
    }
    case 'door': drawDoor(ctx, def); return;
    case 'curtain': case 'blind': case 'sill': case 'planter': drawFenetreIcon(ctx, def); return;
    case 'ladder': drawLadder(ctx, def); return;
    case 'pane': drawPane(ctx, def); return;
    case 'lantern': drawLantern(ctx, def); return;
    case 'cube': case 'liquid': drawBlock(ctx, def); return;
    case 'chest': drawChestIcon(ctx, def); return;
    case 'workbench': drawWorkbenchIcon(ctx, def); return;
    case 'smithing': case 'cartography': case 'fletching': case 'loom': case 'anvil': case 'grindstone': case 'stonecutter': case 'alembic': case 'composter': case 'lectern': case 'cauldron': case 'bell': case 'campfire': case 'jukebox': case 'enchanting': case 'conduit': case 'beehive': case 'spawner': case 'trial_spawner': case 'vault': case 'lyrette': case 'cristal': drawStationIcon(ctx, def); return;
    default: drawIsoBoxes(ctx, def, iconBoxes(def));
  }
}

// --- Fenêtres (world/fenetres.js) : boîtes en perspective, peintes avec les vraies textures ---------------

/** Pixel peint d'une face de pièce : variante du mailleur (fenetreVariant), colonne et ligne de tuile. */
function fenetrePixel(def, part, f, col, row) {
  const v = fenetreVariant(def, part, f) - TEX_VARIANT;
  const set = Math.floor(v / TEX_ROLES), role = v % TEX_ROLES;
  const a = texAlpha(set, role, 0)[row * 16 + col];
  if (a < 0.5) return null;
  const t = texTile(set, role, 0), o = (row * 16 + col) * 3;
  return [t[o], t[o + 1], t[o + 2], a];
}

/** Rideau, store, rebord ou jardinière vus en perspective, face avant vers le spectateur. */
function drawFenetreIcon(ctx, def) {
  const st = { facing: 's' };
  if (def.model === 'sill') st.half = 'bottom';
  const d = BLOCK_DEFS[withState(def.num, st)];
  const conn = def.model === 'blind' ? 1 << 4 : def.model === 'planter' ? 1 : 0;
  // Rebord : la tablette agrandie et centrée ; les autres à leur taille réelle.
  const fit = def.model === 'sill' ? (b) => [b[0] * 0.9 + 0.05, 0.3 + b[1] * 1.8, b[2] * 1.5 - 0.15, b[3] * 0.9 + 0.05, 0.3 + b[4] * 1.8, b[5] * 1.5 - 0.15, b[6]] : (b) => b;
  const boxes = modelBoxes(d, conn).map(fit).sort((a, b) => (a[0] + a[2] + a[1] * 0.01) - (b[0] + b[2] + b[1] * 0.01));
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const cell = (v) => Math.min(15, Math.max(0, Math.floor(((v * 16) % 16 + 16) % 16)));
  for (const b of boxes) {
    const [x0, y0, z0, x1, y1, z1, part] = b;
    const paint = (f, shade, wx, wy, wz, horizontal) => {
      const px = horizontal ? fenetrePixel(d, part, f, cell(wx), cell(wz)) : fenetrePixel(d, part, f, cell(f === 2 ? wz : wx), 15 - cell(wy));
      return px ? [px[0] * shade, px[1] * shade, px[2] * shade] : null;
    };
    const o0 = iso(x0, y1, z0);
    fillParallelogram(ctx, o0, sub(iso(x1, y1, z0), o0), sub(iso(x0, y1, z1), o0), (u, v) => paint(0, 1, x0 + u * (x1 - x0), y1, z0 + v * (z1 - z0), true));
    const o1 = iso(x0, y1, z1);
    fillParallelogram(ctx, o1, sub(iso(x1, y1, z1), o1), sub(iso(x0, y0, z1), o1), (u, v) => paint(4, 0.82, x0 + u * (x1 - x0), y1 - v * (y1 - y0) - 1e-4, z1, false));
    const o2 = iso(x1, y1, z1);
    fillParallelogram(ctx, o2, sub(iso(x1, y1, z0), o2), sub(iso(x1, y0, z1), o2), (u, v) => paint(2, 0.64, x1, y1 - v * (y1 - y0) - 1e-4, z1 - u * (z1 - z0), false));
  }
}

/** Masque 16×16 dessiné pour un objet (hors blocs), ou null s'il n'a pas de forme propre. */
export function iconMask(key) {
  const item = getItem(key);
  return MASKS[key] ?? MASKS[SHAPE_BY_KEY[key] ?? item?.icon?.shape] ?? null;
}

/** Lettres comprises par drawMask. */
export const MASK_PALETTE = '.pPhHDoSswrgGkbWyYlL';

const cache = new Map(); // clé → { canvas, url }

/** Dessine l'icône `key` dans un contexte 2D de 32×32. */
function drawIcon(ctx, key) {
  const item = getItem(key);
  if (item?.kind === 'block') {
    drawBlockIcon(ctx, BLOCK_DEFS[item.block]);
  } else if (item && itemSprite(key)) {
    drawSprite(ctx, itemSprite(key));
  } else if (item?.bannerPattern) {
    drawBannerPatternIcon(ctx, item.bannerPattern, item.icon?.color, item.icon?.spots);
  } else if (item?.trimTemplate || item?.upgradeTemplate) {
    drawTemplateIcon(ctx, item.trimTemplate ?? 'amelioration', item.icon?.color ?? '#555', item.icon?.spots ?? '#5fe0d8');
  } else if (item) {
    const shape = SHAPE_BY_KEY[key] ?? item.icon?.shape;
    drawMask(ctx, iconMask(key) ?? MASKS.lump, item.icon?.color ?? '#888888', shape === 'bucket', item.icon?.spots);
    if (item.icon?.badge) drawBadge(ctx, item.icon.badge);
  }
}

// Marque des potions renforcées (lot 10), en haut à droite : chiffres romains dorés (II, IV…) ou
// croix de voltite (+) pour une potion prolongée. Pixels de 2 × 2, comme le reste de l'icône.
const ROMAN_GLYPHS = { I: ['x', 'x', 'x', 'x'], V: ['x.x', 'x.x', 'x.x', '.x.'] };
export function badgeRows(badge) {
  if (badge === 'prolongee') return ['.x.', 'xxx', '.x.'];
  const rows = ['', '', '', ''];
  [...badge].forEach((ch, i) => {
    const g = ROMAN_GLYPHS[ch];
    for (let r = 0; r < 4; r++) rows[r] += (i ? '.' : '') + g[r];
  });
  return rows;
}
function drawBadge(ctx, badge) {
  const rows = badgeRows(badge);
  const w = rows[0].length, x0 = 15 - w, y0 = badge === 'prolongee' ? 1 : 0;
  const [fill, light] = badge === 'prolongee' ? ['#e02b2b', '#ff8a6a'] : ['#e8b830', '#fff0a0'];
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < w; c++) {
    if (rows[r][c] !== 'x') continue;
    // Contour sombre (un pixel autour), puis le glyphe, éclairé en haut.
    ctx.fillStyle = 'rgba(20,16,12,0.9)';
    ctx.fillRect((x0 + c) * 2 - 1, (y0 + r) * 2 - 1, 4, 4);
  }
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < w; c++) {
    if (rows[r][c] !== 'x') continue;
    ctx.fillStyle = r === 0 ? light : fill;
    ctx.fillRect((x0 + c) * 2, (y0 + r) * 2, 2, 2);
  }
}

/** Canvas 32×32 de l'icône (mis en cache). Dans un worker, c'est un OffscreenCanvas. */
export function iconCanvas(key) {
  const entry = cache.get(key);
  if (entry?.canvas) return entry.canvas;
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(32, 32);
  canvas.width = canvas.height = 32;
  drawIcon(canvas.getContext('2d'), key);
  if (entry) entry.canvas = canvas;
  else cache.set(key, { canvas, url: null });
  return canvas;
}

/**
 * URL de l'icône, pour les <img> / background CSS. Une fois l'icône préparée (`prepareIcons`), c'est une
 * courte URL blob: ; sinon une URL data: calculée sur le moment.
 */
export function iconURL(key) {
  const entry = cache.get(key);
  if (entry?.url) return entry.url;
  const canvas = iconCanvas(key);
  const e = cache.get(key);
  e.url = canvas.toDataURL();
  return e.url;
}

// Cache des icônes d'une visite à l'autre (Cache Storage du navigateur) : un seul fichier, les PNG mis
// bout à bout derrière un petit index. La clé est le nom du fichier publié qui contient ce module
// (index-XXXX.js) : son empreinte change à chaque version du jeu (code ou données), et les icônes sont
// alors redessinées une fois. En développement (pas d'empreinte), pas de cache.
const ICON_CACHE = 'blokara-icones';

export function iconCacheKey(moduleUrl) {
  const m = /-([\w-]{6,})\.js(?:$|\?)/.exec(String(moduleUrl));
  if (!m || typeof caches === 'undefined') return null;
  return new URL(`icones-${m[1]}.bin`, moduleUrl).href;
}

/** Assemble les icônes [clé, Blob PNG] en un seul Blob : longueur de l'index (4 octets), index JSON, PNG. */
export function packIcons(entries) {
  const index = new TextEncoder().encode(JSON.stringify({ keys: entries.map(([k]) => k), sizes: entries.map(([, b]) => b.size) }));
  const head = new Uint8Array(4);
  new DataView(head.buffer).setUint32(0, index.length, true);
  return new Blob([head, index, ...entries.map(([, b]) => b)]);
}

/** Inverse de packIcons : [clé, Blob PNG] (des tranches du Blob d'origine, sans copie ni décodage). */
export async function unpackIcons(blob) {
  const len = new DataView(await blob.slice(0, 4).arrayBuffer()).getUint32(0, true);
  const { keys, sizes } = JSON.parse(new TextDecoder().decode(await blob.slice(4, 4 + len).arrayBuffer()));
  let at = 4 + len;
  return keys.map((k, i) => {
    const part = blob.slice(at, at + sizes[i], 'image/png');
    at += sizes[i];
    return [k, part];
  });
}

async function readIconCache(key) {
  try {
    const res = await (await caches.open(ICON_CACHE)).match(key);
    return res ? await unpackIcons(await res.blob()) : null;
  } catch {
    return null;
  }
}

async function writeIconCache(key, entries) {
  try {
    const cache = await caches.open(ICON_CACHE);
    // Les icônes d'une ancienne version du jeu ne servent plus.
    for (const req of await cache.keys()) if (req.url !== key) await cache.delete(req);
    await cache.put(key, new Response(packIcons(entries), { headers: { 'Content-Type': 'application/octet-stream' } }));
  } catch { /* quota, navigation privée : tant pis, elles seront redessinées */ }
}

/**
 * Prépare les icônes de `keys` hors du fil principal : elles sont dessinées et encodées en PNG par des
 * workers (OffscreenCanvas), en parallèle de la génération du monde ; chacune devient une courte URL
 * blob:, légère à poser par centaines dans l'inventaire. `onProgress(n)` : icônes prêtes.
 * Les icônes encodées sont gardées en cache : aux lancements suivants, elles sont prêtes tout de suite.
 * Sans OffscreenCanvas dans les workers, les icônes restent dessinées à la demande sur le fil principal.
 */
export async function prepareIcons(keys, { workers = 2, onProgress = () => {} } = {}) {
  let todo = keys.filter((k) => !cache.get(k)?.url);
  if (!todo.length || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof URL?.createObjectURL !== 'function') {
    return false;
  }
  const cacheKey = iconCacheKey(import.meta.url);
  let done = 0;
  const made = new Map(); // clé → Blob PNG (pour le cache)
  const add = (key, blob) => {
    made.set(key, blob);
    const entry = cache.get(key);
    const url = URL.createObjectURL(blob);
    if (entry) { if (!entry.url) entry.url = url; } else cache.set(key, { canvas: null, url });
  };
  if (cacheKey) {
    const saved = await readIconCache(cacheKey);
    if (saved) {
      const wanted = new Set(todo);
      for (const [key, blob] of saved) if (wanted.has(key)) { add(key, blob); done++; }
      onProgress(done);
      todo = todo.filter((k) => !made.has(k));
      if (!todo.length) return true;
    }
  }
  const n = Math.max(1, Math.min(workers, todo.length));
  const parts = Array.from({ length: n }, (_, i) => todo.filter((_, j) => j % n === i));
  const ok = (await Promise.all(parts.map((part) => new Promise((resolve) => {
    let w;
    try {
      w = new Worker(new URL('./iconWorker.js', import.meta.url), { type: 'module' });
    } catch {
      resolve(false);
      return;
    }
    w.onmessage = (e) => {
      if (e.data.done) { w.terminate(); resolve(true); return; }
      for (const [key, blob] of e.data.icons) add(key, blob);
      done += e.data.icons.length;
      onProgress(done);
    };
    w.onerror = () => { w.terminate(); resolve(false); };
    w.postMessage({ keys: part });
  })))).every(Boolean);
  if (ok && cacheKey) writeIconCache(cacheKey, [...made]); // en tâche de fond, sans attendre
  return ok;
}

/** Dans le worker d'icônes : dessine et encode les icônes demandées, par paquets (encodages en parallèle). */
export async function encodeIcons(keys, post) {
  for (let i = 0; i < keys.length; i += 128) {
    const part = keys.slice(i, i + 128);
    const blobs = await Promise.all(part.map((key) => {
      const canvas = new OffscreenCanvas(32, 32);
      drawIcon(canvas.getContext('2d'), key);
      return canvas.convertToBlob({ type: 'image/png' });
    }));
    post(part.map((key, j) => [key, blobs[j]]));
  }
}

/**
 * Pixels 16×16 (RGBA) d'une face de bloc pour le bloc tenu en main. `face` : 'top', 'side' ou 'bottom'.
 * Mêmes motifs que l'icône de l'inventaire, vus de face.
 */
export function blockFacePixels(num, face) {
  const def = BLOCK_DEFS[num];
  const out = new Uint8ClampedArray(16 * 16 * 4);
  if (!def) return out;
  const fi = face === 'side' ? 1 : 0;
  const base = face === 'top' ? def.top : face === 'bottom' ? def.bottom : def.side;
  const glass = def.pattern === 'glass';
  for (let j = 0; j < 16; j++) {
    for (let i = 0; i < 16; i++) {
      const x = i * 2, y = j * 2;
      let [col, k] = blockPixel(def, fi, x, y, base, 0.9 + hashPix(x, y, def.num * 3 + fi) * 0.2, true);
      // Herbe, nylium : liseré du dessus en haut des côtés.
      if (face === 'side' && (def.pattern === 'grass' || def.pattern === 'nylium')) col = j < 3 + hashPix(x, 0, 4) * 3 ? def.top : def.side;
      let a = 255;
      if (glass) {
        const edge = TEX_SET[def.num] >= 0 ? texPixelA(def.num, face === 'top' ? TEX_ROLE.top : TEX_ROLE.side, i, 15 - j) >= 0.5
          : i === 0 || i === 15 || j === 0 || j === 15 || hashPix(x, y, 3) > 0.92;
        if (edge) k = 1.05; else a = 70;
      } else if (TEX_SET[def.num] >= 0 && texPixelA(def.num, face === 'top' ? TEX_ROLE.top : TEX_ROLE.side, i, 15 - j) < 0.5) a = 0; // grilles
      const o = (j * 16 + i) * 4;
      out[o] = col[0] * 255 * k; out[o + 1] = col[1] * 255 * k; out[o + 2] = col[2] * 255 * k; out[o + 3] = a;
    }
  }
  return out;
}

/** Boîtes (unités de bloc, [x0, y0, z0, x1, y1, z1]) d'un bloc non cubique, telles que dessinées dans l'icône. */
export { iconBoxes };

/** Le bloc se dessine-t-il comme un sprite plat (plante, torche, porte…) plutôt qu'en volume ? */
export function isFlatBlockIcon(num) {
  return ['torch', 'cross', 'crop', 'lily', 'vine', 'door', 'ladder', 'pane', 'lantern'].includes(BLOCK_DEFS[num]?.model);
}
