// Pyramides du désert : une grande pyramide de grès, parfois escortée d'une ou deux petites.
//  - la grande est creuse : une porte monumentale ouvre sur un couloir qui mène à la salle des
//    offrandes (piliers, lanternes, coffres), d'où un escalier descend à la crypte, sous le sol,
//    où reposent un sarcophage et les coffres les plus riches ;
//  - les petites sont pleines, coiffées d'or comme la grande.
// Plans : fonctions pures de la seed et de la région (voir common.js), calculées sur le relief naturel.
import { BLOCK, withState } from '../blocks.js';
import { mulberry32 } from '../noise.js';
import { SEA_LEVEL } from '../constants.js';
import { B } from '../features/biomes.js';
import { int, regionSeed, LOOSE } from './common.js';

const K = BLOCK;
const WET = new Set([B.OCEAN, B.OCEAN_PROFOND, B.OCEAN_GELE, B.RIVIERE, B.PLAGE, B.MARAIS]);

export const PYRAMID_REGION = 256;   // 16 chunks
export const PYRAMID_EXTENT = 60;    // grande pyramide + escorte + allée
const PYRAMID_CHANCE = 0.8;

// Salle des offrandes (coordonnées locales a, b : a vers la porte, b sur le côté) : intérieur
// |a|, |b| ≤ ROOM, du sol (0) au plafond (ROOM_H). Crypte : sous la salle, côté opposé à la porte.
const ROOM = 5, ROOM_H = 7;
const CRYPT = { a0: -10, a1: -4, b0: -5, b1: 1, floor: -8, top: -4 };
const STAIR_B = [-5, -4];            // l'escalier descend de a = 4 (salle) à a = -3 (crypte)

/**
 * Un emplacement de désert pour une pyramide de demi-base r : le centre et au moins 75 % des colonnes
 * (pas `step`) sont en désert, toutes au sec, et l'écart de hauteur ne dépasse pas `slope`.
 * Les dunes sont bosselées : la base est posée au niveau du tiers bas des colonnes ; le grès comble
 * les creux dessous, les dunes plus hautes sont arasées dans l'emprise. Retourne { base } ou null.
 */
function desertSite(gen, cx, cz, r, step, slope) {
  const tmp = {};
  const hs = [];
  let other = 0, total = 0, min = Infinity, max = -Infinity;
  for (let dx = -r; dx <= r; dx += step) {
    for (let dz = -r; dz <= r; dz += step) {
      const s = gen.sample(cx + dx, cz + dz, tmp);
      total++;
      if (s.b !== B.DESERT) {
        if ((dx === 0 && dz === 0) || WET.has(s.b)) return null;
        other++;
      }
      if (s.h <= SEA_LEVEL + 2) return null;
      min = Math.min(min, s.h); max = Math.max(max, s.h);
      if (max - min > slope) return null;
      hs.push(s.h);
    }
  }
  if (other > total * 0.25) return null;
  hs.sort((p, q) => p - q);
  return { base: hs[Math.floor(hs.length / 3)], slope: max - min };
}

/** Points de désert de la région, sur une grille de 16 blocs, dans l'ordre d'un tirage. */
function desertCandidates(gen, rng, rx, rz, margin) {
  const out = [], tmp = {};
  for (let x = rx * PYRAMID_REGION + margin; x <= (rx + 1) * PYRAMID_REGION - margin; x += 16) {
    for (let z = rz * PYRAMID_REGION + margin; z <= (rz + 1) * PYRAMID_REGION - margin; z += 16) {
      if (gen.sample(x, z, tmp).b === B.DESERT) out.push([x, z]);
    }
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(rng, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Une autre structure de surface (village, carrière, puits) touche-t-elle la boîte ? */
function crowded(gen, x0, z0, x1, z1) {
  for (const name of ['village', 'carriere', 'puits']) {
    for (const s of gen.structures.find(name, x0, z0, x1, z1)) {
      const [sx0, sz0, sx1, sz1] = s.clear ?? [s.x0, s.z0, s.x1, s.z1];
      if (x1 >= sx0 && x0 <= sx1 && z1 >= sz0 && z0 <= sz1) return true;
    }
  }
  return false;
}

/**
 * Plan de la pyramide de la région (rx, rz), ou null. La grande pyramide a une demi-base R
 * (14 à 18 blocs) et R + 1 gradins d'un bloc ; sa porte regarde vers `facing`.
 */
export function planPyramid(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 7, rx, rz));
  if (rng() >= PYRAMID_CHANCE) return null;
  const R = 14 + int(rng, 5);
  const m = PYRAMID_EXTENT;
  let cx = 0, cz = 0, site = null;
  // Parmi quelques points de désert tirés au hasard, le plus plat.
  for (const [x, z] of desertCandidates(gen, rng, rx, rz, m).slice(0, 16)) {
    const s = desertSite(gen, x, z, R + 2, 3, 16);
    if (!s || (site && s.slope >= site.slope)) continue;
    if (crowded(gen, x - R - 8, z - R - 8, x + R + 8, z + R + 8)) continue;
    site = s; cx = x; cz = z;
  }
  if (!site) return null;
  const base = site.base;
  const dir = int(rng, 4);
  const [fx, fz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir];
  const facing = 'nesw'[dir];
  // Local (a, b) -> monde : a vers la porte, b à sa gauche.
  const toWorld = (a, b) => [cx + a * fx - b * fz, cz + a * fz + b * fx];

  const chests = [];
  const chest = (a, b, yy, loot) => {
    const [x, z] = toWorld(a, b);
    chests.push({ x, y: base + yy, z, loot, structure: 'pyramide' });
  };
  chest(-ROOM, -2, 1, 'pyramide'); chest(-ROOM, 2, 1, 'pyramide');
  chest(CRYPT.a0, CRYPT.b0 + 1, CRYPT.floor + 1, 'pyramide_crypte');
  chest(CRYPT.a0, CRYPT.b1 - 1, CRYPT.floor + 1, 'pyramide_crypte');

  const pieces = [mainPiece(cx, cz, R, base, toWorld, chests)];
  const minis = [];
  // Escorte : une ou deux petites pyramides pleines, sur les côtés, un peu en retrait.
  const escort = rng() < 0.65 ? 1 + int(rng, 2) : 0;
  const firstSide = rng() < 0.5 ? -1 : 1;
  for (let k = 0; k < escort; k++) {
    const r = 5 + int(rng, 4);
    const side = k === 0 ? firstSide : -firstSide;
    const [mx, mz] = toWorld(-int(rng, R), side * (R + r + 4 + int(rng, 5)));
    const s = desertSite(gen, mx, mz, r + 1, 2, 10);
    if (!s || crowded(gen, mx - r - 2, mz - r - 2, mx + r + 2, mz + r + 2)) continue;
    minis.push({ cx: mx, cz: mz, r, base: s.base, side });
    pieces.push(miniPiece(mx, mz, r, s.base));
  }

  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of pieces) {
    x0 = Math.min(x0, p.x0); z0 = Math.min(z0, p.z0); x1 = Math.max(x1, p.x1); z1 = Math.max(z1, p.z1);
  }
  return {
    kind: 'pyramide', cx, cz, R, base, top: base + R, facing, door: toWorld(R, 0), minis,
    x0, z0, x1, z1, clear: [x0 - 2, z0 - 2, x1 + 2, z1 + 2], pieces, chests,
  };
}

/** Bloc du revêtement d'un gradin : grès lisse, une bande de grès taillé tous les 4 gradins. */
const facingBlock = (yy) => (yy % 4 === 3 ? K.GRES_TAILLE : K.GRES_LISSE);

/** Colonne de pyramide pleine : sol nivelé en grès, corps, revêtement, pointe dorée, air au-dessus. */
function solidColumn(w, x, z, base, top, capFrom) {
  const h = w.height(x, z);
  for (let y = Math.min(h, base - 1); y < base; y++) w.set(x, y, z, K.GRES);
  for (let yy = 0; yy <= top; yy++) {
    const y = base + yy;
    w.set(x, y, z, yy >= capFrom ? K.BLOC_OR : yy === top ? facingBlock(yy) : K.GRES);
  }
  for (let y = base + top + 1; y <= Math.max(h, base) + 2; y++) {
    const o = w.get(x, y, z);
    if (o !== K.EAU) w.set(x, y, z, 0);
  }
}

/**
 * Abords d'une pyramide, à `out` blocs de sa base : un talus de sable comble les creux (il descend
 * d'un bloc par bloc d'éloignement, la base ne se dresse pas en socle) et les dunes plus hautes
 * sont arasées en pente douce (elles n'enterrent pas les premiers gradins).
 */
const SKIRT = 10;
function skirtColumn(w, x, z, base, out) {
  const h = w.height(x, z);
  const low = base - out, high = base + out;
  if (h < low) {
    for (let y = h + 1; y <= low; y++) {
      const o = w.get(x, y, z);
      // Sable suspect : de loin en loin dans la couche du dessus du talus (vestiges à fouiller).
      if (o === 0 || o === K.EAU || LOOSE[o]) w.set(x, y, z, y === low && ((x * 31 + z * 17) & 63) === 5 ? K.SABLE_SUSPECT : K.SABLE);
    }
  } else if (h > high) {
    const ground = w.get(x, h, z);
    for (let y = high + 1; y <= h + 2; y++) if (w.get(x, y, z) !== K.EAU) w.set(x, y, z, 0);
    if (ground > 0) w.set(x, high, z, ground === K.SABLE_ROUGE ? K.SABLE_ROUGE : K.SABLE);
  }
}

function miniPiece(cx, cz, r, base) {
  return {
    x0: cx - r - SKIRT, z0: cz - r - SKIRT, x1: cx + r + SKIRT, z1: cz + r + SKIRT,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const d = Math.max(Math.abs(x - cx), Math.abs(z - cz));
        if (d <= r) solidColumn(w, x, z, base, r - d, r);
        else skirtColumn(w, x, z, base, d - r);
      });
    },
  };
}

function mainPiece(cx, cz, R, base, toWorld, chests) {
  const PATH = 7;  // allée dégagée devant la porte
  // Boîte englobante : pyramide + allée, dans toutes les orientations.
  const ext = R + Math.max(PATH, SKIRT);
  const inCrypt = (a, b) => a >= CRYPT.a0 && a <= CRYPT.a1 && b >= CRYPT.b0 && b <= CRYPT.b1;
  const inStair = (a, b) => b >= STAIR_B[0] && b <= STAIR_B[1] && a >= -3 && a <= 4;

  /** Bloc de la colonne locale (a, b) à la hauteur relative yy, ou undefined (corps plein). */
  function interior(a, b, yy) {
    const da = Math.abs(a), db = Math.abs(b);
    // Escalier vers la crypte : marche i en a = 4 - i, sol à −1 − i, trois blocs d'air au-dessus.
    if (inStair(a, b)) {
      const i = 4 - a, f = -1 - i;
      if (yy === f) return K.GRES_TAILLE;
      if (yy > f && yy <= f + 3) return 0;
    }
    // Crypte.
    if (a >= CRYPT.a0 - 1 && a <= CRYPT.a1 + 1 && b >= CRYPT.b0 - 1 && b <= CRYPT.b1 + 1
      && yy >= CRYPT.floor - 1 && yy <= CRYPT.top + 1) {
      if (!inCrypt(a, b) || yy === CRYPT.top + 1 || yy === CRYPT.floor - 1) return K.GRES_TAILLE;
      if (yy === CRYPT.floor) return (a + b) & 1 ? K.TERRE_CUITE_ORANGE : K.GRES_LISSE;
      // Sarcophage : 3 blocs de long au milieu de la crypte, couvercle d'or.
      const sb = -2, sa = -7;
      if (b === sb && a >= sa - 1 && a <= sa + 1) {
        if (yy === CRYPT.floor + 1) return K.GRES_TAILLE;
        if (yy === CRYPT.floor + 2) return a === sa ? K.BLOC_OR : K.DALLE_GRES_TAILLE;
      }
      if (yy === CRYPT.top && a === sa && b === sb) return withState(K.LANTERNE, { hanging: true });
      if (yy === CRYPT.floor + 1 && a === CRYPT.a1 && b === CRYPT.b1) return K.LANTERNE;
      return 0;
    }
    // Couloir d'entrée (3 de large, 4 de haut) jusqu'à la salle.
    if (db <= 1 && a > ROOM && yy >= 0 && yy <= 5) {
      if (yy === 0) return K.GRES_LISSE;
      if (yy === 5) return db === 0 ? K.TERRE_CUITE_ORANGE : K.GRES_TAILLE;
      return 0;
    }
    // Salle des offrandes.
    if (da <= ROOM + 1 && db <= ROOM + 1 && yy >= 0 && yy <= ROOM_H) {
      const wall = da === ROOM + 1 || db === ROOM + 1;
      if (wall) return yy === 3 ? K.TERRE_CUITE_ORANGE : K.GRES_TAILLE;
      if (yy === ROOM_H) return K.GRES_LISSE;
      if (yy === 0) {
        // Dallage : bordure orange, carré bleu autour du centre, grès lisse ailleurs, or au centre.
        const ring = Math.max(da, db);
        if (ring === 0) return K.BLOC_OR;
        if (ring === ROOM) return K.TERRE_CUITE_ORANGE;
        if (ring === 2) return K.TERRE_CUITE_BLEUE;
        return K.GRES_LISSE;
      }
      if (da === 3 && db === 3) return yy === 3 ? K.TERRE_CUITE_ORANGE : K.GRES_TAILLE;   // piliers
      if (yy === ROOM_H - 1 && ((da === 0 && db === 0) || (da === 3 && db === 0) || (da === 0 && db === 3))) {
        return withState(K.LANTERNE, { hanging: true });
      }
      if (yy === 1 && da === ROOM && db === ROOM) return K.LANTERNE;
      return 0;
    }
    return undefined;
  }

  /** Porche de la porte : massif de grès taillé qui dépasse de la pente, linteau orange. */
  function porch(a, b, yy) {
    const db = Math.abs(b);
    if (a < R - 5 || a > R || db > 3 || yy < 0 || yy > 7) return undefined;
    if (db <= 1 && yy >= 1 && yy <= 4) return 0;
    if (yy === 0) return db <= 1 ? K.GRES_LISSE : K.GRES_TAILLE;
    if (yy === 7) return db === 3 || db === 1 ? K.GRES_TAILLE : undefined;   // créneaux
    if (yy === 5 || yy === 6) return db <= 2 ? K.TERRE_CUITE_ORANGE : K.GRES_TAILLE;
    if (db === 2 && a === R && yy === 3) return withState(K.TORCHE, { facing: 'floor' });
    return K.GRES_TAILLE;
  }

  return {
    x0: cx - ext, z0: cz - ext, x1: cx + ext, z1: cz + ext,
    build(w) {
      // Inverse de toWorld (rotation d'un quart de tour, multiple de 90°).
      const [ax, az] = [toWorld(1, 0)[0] - cx, toWorld(1, 0)[1] - cz];
      const [bx, bz] = [toWorld(0, 1)[0] - cx, toWorld(0, 1)[1] - cz];
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const dx = x - cx, dz = z - cz;
        const a = dx * ax + dz * az, b = dx * bx + dz * bz;
        const d = Math.max(Math.abs(a), Math.abs(b));
        if (d <= R) {
          solidColumn(w, x, z, base, R - d, R - 1);
        } else if (a > R && a <= R + PATH && Math.abs(b) <= 2) {
          // Allée de grès lisse devant la porte, dégagée des dunes.
          const h = w.height(x, z);
          for (let y = Math.min(h, base - 1); y < base; y++) w.set(x, y, z, K.GRES);
          w.set(x, base, z, Math.abs(b) === 2 ? K.GRES_TAILLE : K.GRES_LISSE);
          for (let y = base + 1; y <= Math.max(h, base) + 2; y++) w.set(x, y, z, 0);
          if (Math.abs(b) === 2 && a === R + PATH) w.set(x, base + 1, z, K.LANTERNE);
          return;
        } else {
          skirtColumn(w, x, z, base, d - R);
          return;
        }
        for (let yy = CRYPT.floor - 2; yy <= ROOM_H + 1; yy++) {
          const v = porch(a, b, yy) ?? interior(a, b, yy);
          if (v !== undefined) w.set(x, base + yy, z, v);
        }
      });
      for (const c of chests) if (w.inside(c.x, c.z)) w.set(c.x, c.y, c.z, K.COFFRE);
    },
  };
}
