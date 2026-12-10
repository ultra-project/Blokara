// Mines à ciel ouvert, pour aller miner sans chercher une grotte :
//  - carrières : fosses en gradins creusées depuis la surface, parois semées de filons, échelles
//    d'un palier à l'autre, barrière, lanternes et torches, coffre de carrier au fond ;
//  - puits de mine : chevalement en bois au-dessus d'un puits équipé d'une échelle, qui descend
//    jusqu'à un réseau de galeries étayées, avec rails et filons dans les parois.
// Plans : fonctions pures de la seed et de la région (voir common.js), calculées sur le relief naturel.
import { BLOCK, withState } from '../blocks.js';
import { mulberry32, hash2D } from '../noise.js';
import { SEA_LEVEL, MIN_Y } from '../constants.js';
import { B } from '../features/biomes.js';
import { int, regionSeed } from './common.js';
import { growGalleries, oreAt, MINE_EXTENT } from './underground.js';

const K = BLOCK;

/** Biomes où l'on ne creuse pas : eau, rivages, marais, champignons. */
const WET = new Set([B.OCEAN, B.OCEAN_PROFOND, B.OCEAN_GELE, B.RIVIERE, B.PLAGE, B.MARAIS, B.CHAMPS_CHAMPIGNONS]);

/**
 * Un emplacement sec et assez plat : toutes les colonnes de la boîte (rayon r, pas `step`) sont
 * au-dessus de la mer, hors des biomes humides, et l'écart de hauteur ne dépasse pas `slope`.
 * Retourne { min, max } des hauteurs, ou null.
 */
function siteOk(gen, cx, cz, rx, rz, step, slope) {
  const tmp = {};
  let min = Infinity, max = -Infinity;
  for (let dx = -rx; dx <= rx; dx += step) {
    for (let dz = -rz; dz <= rz; dz += step) {
      const s = gen.sample(cx + dx, cz + dz, tmp);
      if (s.h <= SEA_LEVEL + 3 || WET.has(s.b)) return null;
      min = Math.min(min, s.h); max = Math.max(max, s.h);
      if (max - min > slope) return null;
    }
  }
  return { min, max };
}

/** Le site est-il loin des villages ? (une carrière au milieu des maisons n'a pas de sens) */
const nearVillage = (gen, x0, z0, x1, z1) => gen.structures.find('village', x0 - 8, z0 - 8, x1 + 8, z1 + 8)
  .some((v) => x1 + 8 >= v.x0 && x0 - 8 <= v.x1 && z1 + 8 >= v.z0 && z0 - 8 <= v.z1);

// --- Carrières -----------------------------------------------------------------------------------

export const QUARRY_REGION = 192;   // 12 chunks
export const QUARRY_EXTENT = 24;
const QUARRY_CHANCE = 0.75;
const STEP_H = 3;                   // hauteur d'un gradin
const STEP_W = 2;                   // largeur d'un palier

/**
 * Plan de la carrière de la région (rx, rz), ou null. Fosse rectangulaire en gradins : le palier k
 * (k = 0 au bord) est à STEP_H × (k + 1) blocs sous le sol, et chaque palier est STEP_W blocs plus
 * étroit que le précédent. Une échelle relie chaque palier au suivant, du côté nord.
 */
export function planQuarry(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 4, rx, rz));
  if (rng() >= QUARRY_CHANCE) return null;
  const hx = 10 + int(rng, 6), hz = 9 + int(rng, 6);
  let cx = 0, cz = 0, site = null;
  for (let attempt = 0; attempt < 10 && !site; attempt++) {
    cx = rx * QUARRY_REGION + 32 + int(rng, QUARRY_REGION - 64);
    cz = rz * QUARRY_REGION + 32 + int(rng, QUARRY_REGION - 64);
    site = siteOk(gen, cx, cz, hx + 4, hz + 4, 3, 12);
    if (site && nearVillage(gen, cx - hx, cz - hz, cx + hx, cz + hz)) site = null;
  }
  if (!site) return null;
  const x0 = cx - hx, x1 = cx + hx, z0 = cz - hz, z1 = cz + hz;
  const top = site.min;                                           // sol de référence
  const levels = Math.min(4 + int(rng, 4), Math.floor((Math.min(hx, hz) + 1) / STEP_W));
  const floorOf = (k) => top - STEP_H * (k + 1);
  const seed = Math.floor(rng() * 4294967296);
  /** Palier d'une colonne de la fosse (−1 hors de la fosse). */
  const levelAt = (x, z) => {
    const d = Math.min(x - x0, x1 - x, z - z0, z1 - z);
    return d < 0 ? -1 : Math.min(levels - 1, Math.floor(d / STEP_W));
  };
  const bottom = levels - 1, inset = STEP_W * bottom;
  // Coffre du carrier : dans un coin du fond, contre la paroi.
  const chest = {
    x: rng() < 0.5 ? x0 + inset : x1 - inset, y: floorOf(bottom) + 1,
    z: rng() < 0.5 ? z0 + inset : z1 - inset, loot: 'carriere', structure: 'carriere',
  };
  const piece = {
    x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const h = w.height(x, z);
        const k = levelAt(x, z);
        if (k < 0) {
          // Bord : parois semées de filons et barrière (sauf au départ de l'échelle).
          const f = floorOf(0);
          for (let y = f + 1; y <= h; y++) w.set(x, y, z, oreAt(x, y, z, w.get(x, y, z), seed, 0.06));
          if (x === cx && z === z0 - 1) return;
          const ground = w.get(x, h, z);
          if (ground > 0 && ground !== K.EAU && w.get(x, h + 1, z) === 0) {
            w.set(x, h + 1, z, K.BARRIERE_CHENE);
            const corner = (x === x0 - 1 || x === x1 + 1) && (z === z0 - 1 || z === z1 + 1);
            if (corner) w.set(x, h + 2, z, K.LANTERNE);
          }
          return;
        }
        const f = floorOf(k);
        for (let y = f + 1; y <= Math.max(h, top); y++) {
          const o = w.get(x, y, z);
          if (o !== K.EAU && o !== K.LAVE) w.set(x, y, z, 0);
        }
        // Sol et contremarche sous ce palier : filons.
        for (let y = f - (k < bottom ? STEP_H : 1); y <= f; y++) w.set(x, y, z, oreAt(x, y, z, w.get(x, y, z), seed, 0.06));
        // Sol percé par une grotte : on le reborde en pierre taillée, pour rester praticable.
        if (w.get(x, f, z) === 0) w.set(x, f, z, K.PIERRE_TAILLEE);
        // Déblais : tas de pierre taillée et de gravier au fond.
        const r = hash2D(x * 5 + f, z, seed + 9);
        if (k === bottom && r < 0.025) w.set(x, f + 1, z, r < 0.002 ? K.GRAVIER_SUSPECT : r < 0.012 ? K.GRAVIER : K.PIERRE_TAILLEE);
      });
      // Échelles côté nord (−Z), au milieu : du sol jusqu'au palier du dessous.
      for (let k = 0; k < levels; k++) {
        const z = z0 + STEP_W * k;
        if (!w.inside(cx, z)) continue;
        const support = k === 0 ? w.height(cx, z0 - 1) : floorOf(k - 1);
        for (let y = floorOf(k) + 1; y <= support; y++) w.set(cx, y, z, withState(K.ECHELLE, { facing: 's' }));
      }
      // Torches sur les parois sud et est de chaque palier.
      for (let k = 0; k < levels; k++) {
        const y = floorOf(k) + 2;
        const zs = z1 - STEP_W * k, xe = x1 - STEP_W * k;
        if (w.inside(cx, zs) && w.get(cx, y, zs) === 0) w.set(cx, y, zs, withState(K.TORCHE, { facing: 'n' }));
        if (w.inside(xe, cz) && w.get(xe, y, cz) === 0) w.set(xe, y, cz, withState(K.TORCHE, { facing: 'w' }));
      }
      if (w.inside(chest.x, chest.z)) w.set(chest.x, chest.y, chest.z, K.COFFRE);
    },
  };
  return {
    kind: 'carriere', cx, cz, cy: floorOf(bottom), levels, top,
    x0: piece.x0, z0: piece.z0, x1: piece.x1, z1: piece.z1, clear: [x0 - 2, z0 - 2, x1 + 2, z1 + 2],
    pieces: [piece], chests: [chest],
  };
}

// --- Puits de mine -------------------------------------------------------------------------------

export const SHAFT_REGION = 224;    // 14 chunks
const SHAFT_CHANCE = 0.6;

/**
 * Plan du puits de mine de la région (rx, rz), ou null. Chevalement 5×5 au sol ; le puits (3×3) est
 * creusé jusqu'à la salle centrale d'un réseau de galeries, entre Y = −20 et Y = 30.
 * L'échelle est contre la paroi nord du puits ; on en sort au sol par l'ouverture nord.
 */
export function planShaft(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 5, rx, rz));
  if (rng() >= SHAFT_CHANCE) return null;
  let sx = 0, sz = 0, site = null;
  for (let attempt = 0; attempt < 6 && !site; attempt++) {
    sx = rx * SHAFT_REGION + 24 + int(rng, SHAFT_REGION - 48);
    sz = rz * SHAFT_REGION + 24 + int(rng, SHAFT_REGION - 48);
    site = siteOk(gen, sx, sz, 4, 4, 1, 3);
    if (site && nearVillage(gen, sx - 4, sz - 4, sx + 4, sz + 4)) site = null;
  }
  if (!site) return null;
  const h = gen.getHeight(sx, sz);
  const cy = Math.min(-20 + int(rng, 51), h - 30);
  if (cy < MIN_Y + 14) return null;
  // Salle centrale juste à l'est du puits : on y débouche en descendant.
  const { pieces, chests } = growGalleries(gen, rng, sx, cy, sz, { rails: true, ores: 0.05, max: 22 });
  const seed = Math.floor(rng() * 4294967296);
  const chest = { x: sx + 3, y: gen.getHeight(sx + 3, sz + 1) + 1, z: sz + 1, loot: 'mine', structure: 'puits' };
  for (const c of chests) c.structure = 'puits';
  pieces.push(shaftPiece(sx, sz, h, cy, seed, chest));
  return {
    kind: 'puits', cx: sx, cy, cz: sz, top: h,
    x0: sx - MINE_EXTENT, z0: sz - MINE_EXTENT, x1: sx + MINE_EXTENT, z1: sz + MINE_EXTENT,
    clear: [sx - 4, sz - 4, sx + 4, sz + 4], pieces, chests: [...chests, chest],
  };
}

function shaftPiece(sx, sz, h, cy, seed, chest) {
  const top = h + 5;   // poutres du chevalement
  return {
    x0: sx - 3, z0: sz - 3, x1: sx + 3, z1: sz + 3,
    carve(w) {
      w.each(sx - 1, sz - 1, sx + 1, sz + 1, (x, z) => {
        for (let y = cy; y <= h + 6; y++) {
          const o = w.get(x, y, z);
          if (o !== K.EAU && o !== K.LAVE) w.set(x, y, z, 0);
        }
      });
    },
    decorate(w) {
      // Cuvelage : la paroi du puits est complétée en planches là où une grotte la perce.
      w.each(sx - 2, sz - 2, sx + 2, sz + 2, (x, z) => {
        const ring = Math.max(Math.abs(x - sx), Math.abs(z - sz)) === 2;
        if (!ring) {
          // Fond du puits : planches au-dessus du vide éventuel.
          if (w.get(x, cy - 1, z) === 0 || w.get(x, cy - 1, z) === K.LAVE) w.set(x, cy - 1, z, K.PLANCHES_CHENE);
          return;
        }
        for (let y = cy + 3; y < h; y++) if (w.get(x, y, z) === 0 || w.get(x, y, z) === K.LAVE) w.set(x, y, z, K.PLANCHES_CHENE);
        // Margelle au niveau du sol, en pierre taillée (fondation si le sol est un peu plus bas).
        w.foundation(x, h, z, K.PIERRE_TAILLEE, 4);
        w.set(x, h, z, K.PIERRE_TAILLEE);
        for (let y = h + 1; y <= top + 1; y++) if (w.get(x, y, z) !== K.EAU) w.set(x, y, z, 0);
        const corner = Math.abs(x - sx) === 2 && Math.abs(z - sz) === 2;
        if (corner) {
          for (let y = h + 1; y < top; y++) w.set(x, y, z, K.BUCHE_CHENE);
          w.set(x, top, z, K.BUCHE_CHENE);
        } else {
          // Poutres du chevalement, et garde-corps sauf à la sortie nord.
          w.set(x, top, z, K.PLANCHES_CHENE);
          if (!(x === sx && z === sz - 2)) w.set(x, h + 1, z, K.BARRIERE_CHENE);
        }
      });
      // Chemin de terre autour de la margelle.
      w.each(sx - 3, sz - 3, sx + 3, sz + 3, (x, z) => {
        if (Math.max(Math.abs(x - sx), Math.abs(z - sz)) !== 3) return;
        const gh = w.height(x, z);
        const g = w.get(x, gh, z);
        if ((g === K.BLOC_HERBE || g === K.TERRE || g === K.PODZOL || g === K.HERBE_SECHE) && hash2D(x, z, seed) < 0.7) {
          w.set(x, gh, z, K.CHEMIN_TERRE);
        }
      });
      // Poulie : barrière et lanterne suspendues sous la traverse centrale.
      w.set(sx, top, sz, K.PLANCHES_CHENE);
      w.set(sx, top - 1, sz, K.BARRIERE_CHENE);
      w.set(sx, top - 2, sz, withState(K.LANTERNE, { hanging: true }));
      // Échelle contre la paroi nord, du fond jusqu'au sol.
      // Dans la salle du fond, la paroi manque : un poteau de planches porte le bas de l'échelle.
      for (let y = cy; y <= h; y++) {
        if (w.get(sx, y, sz - 2) === 0) w.set(sx, y, sz - 2, K.PLANCHES_CHENE);
        w.set(sx, y, sz - 1, withState(K.ECHELLE, { facing: 's' }));
      }
      // Torches dans le puits, tous les 8 blocs, contre la paroi sud.
      for (let y = cy + 6; y < h - 1; y += 8) w.set(sx, y, sz + 1, withState(K.TORCHE, { facing: 'n' }));
      // Coffre du mineur à côté du chevalement.
      if (w.inside(chest.x, chest.z)) {
        w.foundation(chest.x, chest.y - 1, chest.z, K.PIERRE_TAILLEE, 4);
        w.set(chest.x, chest.y, chest.z, K.COFFRE);
        w.set(chest.x, chest.y + 1, chest.z, 0);
      }
    },
  };
}
