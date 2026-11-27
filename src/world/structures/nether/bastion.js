// Vestige de bastion (cahier des charges §3.5) : donjon en ruine de pierre noire (briques de pierre
// noire, pierre noire, pierre noire dorée), trois étages percés autour d'un atrium, salle du trésor
// (blocs d'or entourés d'un fossé de lave) et coffres. Fonction pure de la seed et de la région.
import { BLOCK } from '../../blocks.js';
import { mulberry32 } from '../../noise.js';
import { int, regionSeed, put, clear, pillarDown, cellHash, overlaps } from './common.js';

export const BASTION_REGION = 272; // 17 chunks
export const BASTION_EXTENT = 16;
const CHANCE = 0.6;
const HALF = 12;   // emprise : 25 × 25
const TOP = 22;    // hauteur des murs

const K = BLOCK;

export function planBastion(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 32, rx, rz));
  if (rng() >= CHANCE) return null;
  const M = 40;
  const cx = rx * BASTION_REGION + M + int(rng, BASTION_REGION - 2 * M);
  const cz = rz * BASTION_REGION + M + int(rng, BASTION_REGION - 2 * M);
  const box = { x0: cx - HALF, z0: cz - HALF, x1: cx + HALF, z1: cz + HALF };
  // Pas de bastion sur une citadelle.
  if (gen.structures.overlapsKind('citadelle', box, 6)) return null;
  // Posé sur le sol naturel du centre (au-dessus de la lave), sinon sur des fondations.
  let y = gen.floorAt(cx, cz, 18, 33, 90);
  if (y < 0) y = gen.floorAt(cx, cz, 8, 33, 90);
  y = y < 0 ? 36 + int(rng, 20) : y + 1;
  if (y + TOP > 118) y = 118 - TOP;
  const seed = Math.floor(rng() * 1e9);
  const chests = [
    { x: cx, y: y + 3, z: cz },                    // sur le trésor
    { x: cx - 8, y: y + 9, z: cz + 8 },            // 1er étage
    { x: cx + 8, y: y + 16, z: cz - 8 },           // 2e étage
  ];
  if (rng() < 0.5) chests.push({ x: cx + 9, y: y + 1, z: cz + 9 });
  for (const c of chests) { c.loot = 'bastion'; c.structure = 'vestige_bastion'; }
  const piece = {
    ...box,
    build(w) {
      w.each(box.x0, box.z0, box.x1, box.z1, (x, z) => column(w, x, z, x - cx, z - cz, y, seed));
      for (const c of chests) if (w.inside(c.x, c.z)) put(w, c.x, c.y, c.z, K.COFFRE);
    },
  };
  return { kind: 'vestige_bastion', cx, cy: y, cz, ...box, pieces: [piece], chests };
}

/** Matériau d'un bloc de mur : surtout des briques, de la pierre noire, un peu de dorée. */
function wallBlock(x, y, z, seed) {
  const h = cellHash(x, y, z, seed);
  if (h < 0.05) return K.PIERRE_NOIRE_DOREE;
  if (h < 0.06) return K.BLOC_OR;
  if (h < 0.3) return K.PIERRE_NOIRE;
  if (h < 0.36) return K.PIERRE_NOIRE_POLIE;
  return K.BRIQUES_PIERRE_NOIRE;
}

function column(w, x, z, u, v, y, seed) {
  const au = Math.abs(u), av = Math.abs(v), ring = Math.max(au, av);
  // Fondations jusqu'au sol (ou dans la lave jusqu'au fond).
  pillarDown(w, x, y - 1, z, ring >= HALF - 1 ? K.BRIQUES_PIERRE_NOIRE : K.PIERRE_NOIRE);
  const decay = cellHash(x, 0, z, seed + 1);
  if (ring >= HALF - 1) {
    // Mur extérieur (2 d'épaisseur) en ruine : sommet irrégulier, créneaux, portes et fenêtres.
    let top = TOP - Math.floor(decay * decay * 9);
    if (ring === HALF && (u + v) % 2 === 0) top += 1;
    const doorSide = (au <= 1 && av >= HALF - 1) || (av <= 1 && au >= HALF - 1);
    for (let k = 0; k <= top; k++) {
      const yy = y + k;
      if (doorSide && k >= 1 && k <= 4) { clear(w, x, yy, z); continue; }
      const window = (k === 11 || k === 12) && ((au % 5 === 2 && av >= HALF - 1) || (av % 5 === 2 && au >= HALF - 1));
      if (window) { clear(w, x, yy, z); continue; }
      put(w, x, yy, z, wallBlock(x, yy, z, seed));
    }
    for (let k = top + 1; k <= TOP + 2; k++) clear(w, x, y + k, z);
    return;
  }
  // Intérieur : vidé, puis planchers aux étages.
  for (let k = 1; k <= TOP + 2; k++) clear(w, x, y + k, z);
  put(w, x, y, z, ring <= 4 && ring >= 2 ? K.PIERRE_NOIRE : K.PIERRE_NOIRE_POLIE);
  const atrium = au <= 4 && av <= 4;
  for (const k of [8, 15, TOP]) {
    if (atrium) continue;
    // Trémie au-dessus de l'escalier.
    if (k !== TOP && v >= -(HALF - 2) && v <= -(HALF - 3) && u >= -8 + k - 4 && u <= -8 + k + 1) continue;
    const hole = cellHash(x, k, z, seed + 2) < (k === TOP ? 0.45 : 0.08);
    if (!hole) put(w, x, y + k, z, ring === 5 ? K.BRIQUES_PIERRE_NOIRE : K.PIERRE_NOIRE_POLIE);
    // Rambarde autour de l'atrium.
    if (ring === 5 && k !== TOP && (au + av) % 2 === 0) put(w, x, y + k + 1, z, K.BRIQUES_PIERRE_NOIRE);
  }
  // Piliers intérieurs.
  if ((au === 7 || au === 8) && (av === 7 || av === 8)) for (let k = 1; k <= TOP; k++) put(w, x, y + k, z, wallBlock(x, y + k, z, seed + 3));
  // Escaliers de fortune : blocs en colimaçon le long du mur nord.
  if (v === -(HALF - 2) && u >= -8 && u <= 6) {
    const step = Math.floor((u + 8) / 1);
    if (step >= 1 && step <= 15) put(w, x, y + step, z, K.BRIQUES_PIERRE_NOIRE);
  }
  // Trésor : fossé de lave, estrade de pierre noire dorée et de blocs d'or.
  if (ring <= 3) {
    if (ring >= 2) {
      put(w, x, y, z, K.LAVE);
      put(w, x, y - 1, z, K.PIERRE_NOIRE);
    } else {
      put(w, x, y, z, K.PIERRE_NOIRE_DOREE);
      put(w, x, y + 1, z, ring === 0 ? K.BLOC_OR : K.PIERRE_NOIRE_DOREE);
      put(w, x, y + 2, z, ring === 0 ? K.BLOC_OR : (au + av) % 2 ? K.BLOC_OR : K.PIERRE_NOIRE_POLIE);
    }
  }
  if (ring === 4 && au === 4 && av === 4) for (let k = 1; k <= 3; k++) put(w, x, y + k, z, K.BRIQUES_PIERRE_NOIRE);
  if (ring === 4 && au === 4 && av === 4) put(w, x, y + 4, z, K.FEU_AMES);
  // Blocs d'or isolés dans les étages.
  if (!atrium && cellHash(x, 3, z, seed + 4) < 0.012) put(w, x, y + 9, z, K.BLOC_OR);
}

export { overlaps };
