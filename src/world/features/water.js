// Eau du monde : nappes souterraines (lacs dans les grottes), grandes salles, cascades et chutes de
// lave dans les grottes, cascades qui jaillissent des falaises.
//
// Tout est une fonction pure de la seed et de la position monde (comme les arbres) : une cascade à
// cheval sur deux chunks est écrite moitié par l'un, moitié par l'autre, à l'identique.
import { hash2D } from '../noise.js';
import { BLOCK, BLOCK_DEFS, withState } from '../blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, SEA_LEVEL, MAX_Y, blockIndex } from '../constants.js';

const K = BLOCK;
/** Eau qui tombe (colonne pleine) et lave qui tombe : ce que dessine le mailleur pour une chute. */
export const WATER_FALLING = withState(K.EAU, { level: 0, falling: true });
export const LAVA_FALLING = withState(K.LAVE, { level: 0, falling: true });

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// --- Nappes souterraines --------------------------------------------------------------------------

/** Côté (en blocs) des cellules de nappe ; largeur de la paroi laissée entre deux nappes. */
export const AQUIFER_CELL = 40;
const AQUIFER_BAND = 2;
const NO_WATER = -999;

/** Niveau d'eau de la cellule (gx, gz), ou NO_WATER (une cellule sur deux reste sèche). */
function cellLevel(seed, gx, gz) {
  if (hash2D(gx, gz, seed + 1600) >= 0.5) return NO_WATER;
  return -44 + Math.floor(hash2D(gx, gz, seed + 1601) * 60); // −44 .. 15
}

/**
 * Nappe de la colonne (x, z) : `level` (les grottes sont noyées jusqu'à ce Y) et `barrier` (rien
 * n'est creusé jusqu'à ce Y : paroi entre deux nappes de niveaux différents, pour que l'eau ne
 * touche jamais de l'air à sa hauteur). Les cellules sont déformées par un bruit : bords organiques.
 */
export function aquiferAt(gen, x, z, out) {
  const seed = gen.seed;
  const wx = x + gen.surface.noise2D(x * 0.03 + 911, z * 0.03) * 7;
  const wz = z + gen.surface.noise2D(x * 0.03, z * 0.03 - 911) * 7;
  const gx = Math.floor(wx / AQUIFER_CELL), gz = Math.floor(wz / AQUIFER_CELL);
  const level = cellLevel(seed, gx, gz);
  const fx = wx - gx * AQUIFER_CELL, fz = wz - gz * AQUIFER_CELL;
  const nx = fx < AQUIFER_BAND ? -1 : fx > AQUIFER_CELL - AQUIFER_BAND ? 1 : 0;
  const nz = fz < AQUIFER_BAND ? -1 : fz > AQUIFER_CELL - AQUIFER_BAND ? 1 : 0;
  let barrier = NO_WATER;
  if (nx !== 0 || nz !== 0) {
    for (let k = 1; k < 4; k++) {
      const dx = k & 1 ? nx : 0, dz = k & 2 ? nz : 0;
      if ((dx === 0 && dz === 0) || (k === 3 && (nx === 0 || nz === 0))) continue;
      const other = cellLevel(seed, gx + dx, gz + dz);
      if (other !== level) barrier = Math.max(barrier, level, other);
    }
  }
  out.level = level;
  out.barrier = barrier;
  return out;
}

/** Abaissement du seuil des grottes « fromage » : de grandes salles par endroits. */
export function cavernBoost(gen, x, z) {
  return 0.17 * smooth(0.25, 0.65, gen.cavern.noise2D(x * 0.006, z * 0.006));
}

const ROCK = new Uint8Array(BLOCK_DEFS.length);
for (const k of [K.PIERRE, K.ARDOISOMBRE, K.GRANITE, K.DIORITE, K.ANDESITE, K.TUF, K.CALCITE, K.GRAVIER, K.TERRE]) ROCK[k] = 1;
const LICHEN = { e: withState(K.LICHEN_LUMINEUX, { facing: 'e' }), w: withState(K.LICHEN_LUMINEUX, { facing: 'w' }),
  s: withState(K.LICHEN_LUMINEUX, { facing: 's' }), n: withState(K.LICHEN_LUMINEUX, { facing: 'n' }) };

/**
 * Bords des lacs souterrains : plages de sable, de gravier et d'argile, mousse un peu au-dessus,
 * lichen lumineux sur les parois (on voit briller l'eau), varech au fond. Colonne par colonne.
 */
export function decorateLakes(ctx) {
  const { gen, ox, oz, data, lakeLevels } = ctx;
  if (!lakeLevels) return;
  const seed = gen.seed;
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const L = lakeLevels[lx * S + lz];
      if (L === NO_WATER) continue;
      const wx = ox + lx, wz = oz + lz;
      const base = blockIndex(lx, 0, lz);
      const shore = gen.surface.noise2D(wx * 0.09 + 300, wz * 0.09);
      for (let y = Math.max(-53, L - 8); y <= L + 6; y++) {
        const i = base + y;
        const id = data[i];
        const r = hash2D(wx * 7 + y, wz, seed + 1650);
        if (ROCK[id]) {
          const above = data[i + 1];
          if (above === K.EAU) data[i] = y < L - 3 ? (shore > 0.3 ? K.ARGILE : K.GRAVIER) : shore > 0.1 ? K.SABLE : K.GRAVIER;
          else if (above === 0 && y <= L + 1) data[i] = shore > -0.2 ? K.SABLE : K.GRAVIER;
          else if (above === 0 && y <= L + 4) data[i] = r < 0.55 ? K.BLOC_MOUSSE : id;
        } else if (id === K.EAU && y < L - 1 && ROCK[data[i - 1]] === 0 && data[i - 1] !== K.EAU && r < 0.12) {
          // Fond déjà décoré (sable) : un brin de varech.
          if (data[i - 1] === K.SABLE || data[i - 1] === K.GRAVIER || data[i - 1] === K.ARGILE) data[i] = K.VARECH;
        } else if (id === 0 && y > L && r < 0.07) {
          // Lichen lumineux contre une paroi (dans le chunk) : il éclaire le lac.
          const f = lx > 0 && ROCK[data[i - S * H]] ? 'e' : lx < S - 1 && ROCK[data[i + S * H]] ? 'w'
            : lz > 0 && ROCK[data[i - H]] ? 's' : lz < S - 1 && ROCK[data[i + H]] ? 'n' : null;
          if (f) data[i] = LICHEN[f];
        }
      }
    }
  }
}

/**
 * Après les structures : une galerie de mine ou un donjon creusé sous le niveau d'une nappe est
 * noyé lui aussi (sinon l'eau du lac toucherait l'air de la galerie à sa hauteur).
 */
export function floodStructures(ctx) {
  const { data, heights, lakeLevels, lakeBarriers } = ctx;
  if (!lakeLevels) return;
  for (let ci = 0; ci < S * S; ci++) {
    const L = Math.min(lakeLevels[ci], heights[ci] - 10);
    // Dans la paroi entre deux nappes, la galerie est éboulée (sinon l'eau d'à côté toucherait l'air).
    const B = Math.min(lakeBarriers[ci], heights[ci] - 10);
    const top = Math.max(L, B);
    if (top < -53) continue;
    const base = ci * H + blockIndexOffset;
    for (let y = -53; y <= top; y++) {
      if (data[base + y] !== 0) continue;
      data[base + y] = y <= L ? K.EAU : y < 0 ? K.ARDOISOMBRE : K.PIERRE;
    }
  }
}
const blockIndexOffset = blockIndex(0, 0, 0);

// --- Cascades et chutes de lave dans les grottes ----------------------------------------------------

const CAVE_FALL_TRIES = 4;
const CAVE_FALL_MIN = 5;

/**
 * Sources qui percent le plafond des grottes : une colonne d'eau (ou de lave, en profondeur) tombe
 * jusqu'au sol et y creuse une petite vasque. Tout tient dans une colonne du chunk.
 */
export function placeCaveFalls(ctx) {
  const { gen, cx, cz, data, heights } = ctx;
  const seed = gen.seed;
  for (let k = 0; k < CAVE_FALL_TRIES; k++) {
    const roll = hash2D(cx * 8 + k, cz, seed + 1700);
    if (roll > 0.6) continue;
    const lx = Math.floor(hash2D(cx * 8 + k, cz, seed + 1701) * S);
    const lz = Math.floor(hash2D(cx * 8 + k, cz, seed + 1702) * S);
    const base = blockIndex(lx, 0, lz);
    const top = Math.min(heights[lx * S + lz] - 10, 45);
    for (let y = top; y > -50; y--) {
      const i = base + y;
      if (data[i] !== 0 || !ROCK[data[i + 1]]) continue;
      let d = 0;
      while (data[i - d - 1] === 0 && y - d - 1 > -54) d++;
      const floor = data[i - d - 1];
      if (d + 1 < CAVE_FALL_MIN || (!ROCK[floor] && floor !== K.EAU && floor !== K.SABLE && floor !== K.GRAVIER)) { y -= d; continue; }
      const lava = y < -8 && roll < 0.22;
      data[i + 1] = lava ? K.LAVE : K.EAU;
      for (let n = 0; n <= d; n++) data[i - n] = lava ? LAVA_FALLING : WATER_FALLING;
      // Une pierre lumineuse sertie dans le plafond, contre la source : la chute d'eau brille dans le noir.
      if (!lava) {
        const ci = i + 1;
        const side = [lx > 0 ? ci - S * H : -1, lx < S - 1 ? ci + S * H : -1, lz > 0 ? ci - H : -1, lz < S - 1 ? ci + H : -1];
        const first = Math.floor(roll * 40) % 4;
        for (let s2 = 0; s2 < 4; s2++) {
          const j = side[(first + s2) % 4];
          if (j >= 0 && ROCK[data[j]]) { data[j] = K.PIERRE_LUMINEUSE; break; }
        }
      }
      // Vasque : le sol sous la chute devient une source, si ses voisins la retiennent.
      const fi = i - d - 1;
      if (floor !== K.EAU && lx > 0 && lx < S - 1 && lz > 0 && lz < S - 1
        && data[fi - S * H] !== 0 && data[fi + S * H] !== 0 && data[fi - H] !== 0 && data[fi + H] !== 0) {
        data[fi] = lava ? K.LAVE : K.EAU;
      }
      break;
    }
  }
}

// --- Cascades des falaises --------------------------------------------------------------------------

/** Dénivelé minimal (en blocs) d'une falaise qui porte une cascade ; part des pieds de falaise retenus. */
export const WATERFALL_MIN_DROP = 8;
export const WATERFALL_CHANCE = 0.09;
/** Les chutes se décident par carrés de 3×3 colonnes : un rideau d'eau fait 1 à 3 blocs de large. */
const WATERFALL_CELL = 3;
const M = 2;              // marge (en colonnes) autour du chunk
const W = S + 2 * M;
const DX = [1, -1, 0, 0], DZ = [0, 0, 1, -1];
const SCRATCH = {};

/** Peut-on remplacer ce bloc par la chute d'eau ? (air, feuillage, plantes) */
const SOFT = new Uint8Array(BLOCK_DEFS.length);
for (const d of BLOCK_DEFS) if (d.num === 0 || d.pattern === 'leaves' || d.replaceable || (d.collision === false && d.pattern === 'plant')) SOFT[d.num] = 1;

/**
 * Cascades qui jaillissent d'une falaise : au pied d'un dénivelé d'au moins WATERFALL_MIN_DROP
 * blocs, une source s'ouvre dans la paroi et l'eau tombe jusqu'en bas, dans une vasque (ou dans la
 * rivière, la mer). La décision ne dépend que des hauteurs du terrain : chaque chunk écrit sa part.
 */
export function placeWaterfalls(ctx) {
  const { gen, ox, oz, data, heights } = ctx;
  const seed = gen.seed;
  // Hauteurs avec une marge de 2 colonnes (les voisins hors du chunk sont recalculés).
  const hp = ctx.paddedHeights ?? new Int16Array(W * W);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < W; i++) {
    for (let j = 0; j < W; j++) {
      const lx = i - M, lz = j - M;
      const h = lx >= 0 && lx < S && lz >= 0 && lz < S ? heights[lx * S + lz] : gen.sample(ox + lx, oz + lz, SCRATCH).h;
      hp[i * W + j] = h;
      if (h < lo) lo = h;
      if (h > hi) hi = h;
    }
  }
  if (hi - Math.max(lo, SEA_LEVEL) < WATERFALL_MIN_DROP) return;
  const Hp = (lx, lz) => hp[(lx + M) * W + lz + M];

  // Chute éventuelle de chaque colonne du chunk et de la première couronne autour.
  const F = W - 2; // colonnes -1 .. S
  const top = new Int16Array(F * F), dir = new Int8Array(F * F).fill(-1);
  for (let lx = -1; lx <= S; lx++) {
    for (let lz = -1; lz <= S; lz++) {
      const wx = ox + lx, wz = oz + lz;
      const gx = Math.floor(wx / WATERFALL_CELL), gz = Math.floor(wz / WATERFALL_CELL);
      if (hash2D(gx, gz, seed + 1500) >= WATERFALL_CHANCE) continue;
      const h = Hp(lx, lz), base = Math.max(h, SEA_LEVEL);
      let best = -1, bestH = 0;
      for (let d = 0; d < 4; d++) {
        const hn = Hp(lx + DX[d], lz + DZ[d]);
        if (hn - base >= WATERFALL_MIN_DROP && hn > bestH) { best = d; bestH = hn; }
      }
      if (best < 0 || bestH > MAX_Y - 30) continue;
      if (gen.structures.blocksTree(wx, wz, 2)) continue;
      const spring = Math.max(base + 4, Math.min(bestH - 4, base + Math.floor((bestH - base) * (0.55 + 0.35 * hash2D(gx, gz, seed + 1501)))));
      const k = (lx + 1) * F + lz + 1;
      top[k] = spring; dir[k] = best;
    }
  }
  const fall = (lx, lz) => (lx + 1) * F + lz + 1;

  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const col = blockIndex(lx, 0, lz);
      const h = Hp(lx, lz);
      const k = fall(lx, lz);
      // Colonne de la chute.
      if (dir[k] >= 0) {
        const base = Math.max(h, SEA_LEVEL);
        for (let y = top[k]; y > base; y--) {
          if (!SOFT[data[col + y]]) break;
          data[col + y] = WATER_FALLING;
        }
      }
      // Source dans la paroi : une chute voisine vient d'ici.
      for (let d = 0; d < 4; d++) {
        const nk = fall(lx - DX[d], lz - DZ[d]);
        if (dir[nk] === d) data[col + top[nk]] = K.EAU;
      }
      // Vasque au pied de la chute (sur la terre ferme, entourée de terrain au moins aussi haut).
      if (h < SEA_LEVEL || data[col + h + 1] !== 0 && data[col + h + 1] !== WATER_FALLING) continue;
      let pool = dir[k] >= 0;
      for (let d = 0; d < 4 && !pool; d++) {
        const nk = fall(lx + DX[d], lz + DZ[d]);
        if (dir[nk] >= 0 && dir[nk] !== (d ^ 1) && Hp(lx + DX[d], lz + DZ[d]) === h) pool = true;
      }
      if (!pool) continue;
      let held = true;
      for (let d = 0; d < 4 && held; d++) if (Hp(lx + DX[d], lz + DZ[d]) < h) held = false;
      if (!held) continue;
      data[col + h] = K.EAU;
      if (dir[k] >= 0 && h - 1 > SEA_LEVEL - 20) {
        data[col + h - 1] = K.EAU;
        if (data[col + h - 2] !== K.EAU) data[col + h - 2] = K.GRAVIER;
      } else if (data[col + h - 1] !== K.EAU) data[col + h - 1] = K.SABLE;
    }
  }
}
