// Mise à jour Asie : temples (pagode à étages ou sanctuaire), portiques laqués et lanternes de pierre.
// Un temple possible par région de 32×32 chunks, dans les bosquets de cerisiers, les prairies
// alpines, les forêts et la jungle : une esplanade de pierre, un bassin aux nénuphars, des bambous
// autour et, au fond, un coffre d'offrandes. Les portiques (`torii`) servent aussi aux villages
// du style « asie » (village.js).
import { BLOCK, withState } from '../blocks.js';
import { mulberry32, hash2D } from '../noise.js';
import { SEA_LEVEL } from '../constants.js';
import { B } from '../features/biomes.js';
import { int, regionSeed } from './common.js';

export const TEMPLE_REGION = 512;      // 32 chunks
export const TEMPLE_EXTENT = 24;       // l'emprise reste à moins de 24 blocs du centre
const TEMPLE_CHANCE = 0.8;
const MARGIN = 48;                     // le temple reste à l'intérieur de sa région
const P = 13;                          // demi-côté de l'esplanade (27 × 27)
const K = BLOCK;

const TEMPLE_BIOMES = new Set([
  B.BOSQUET_CERISIERS, B.PRAIRIE_ALPINE, B.JUNGLE, B.FORET, B.FORET_SOMBRE, B.FORET_BOULEAUX,
  B.PLAINES_FLEURIES, B.TAIGA, B.MONTAGNES,
]);

/** Matériaux de toit : tuiles d'ardoise (gris bleu) ou de jade (vert vernissé). */
export const TILES = {
  ardoise: { block: K.TUILES_ARDOISE, stairs: K.ESCALIERS_TUILES_ARDOISE, slab: K.DALLE_TUILES_ARDOISE },
  jade: { block: K.TUILES_JADE, stairs: K.ESCALIERS_TUILES_JADE, slab: K.DALLE_TUILES_JADE },
};

const stairs = (num, facing, half = 'bottom') => withState(num, { facing, half });
const slab = (num, type = 'bottom') => withState(num, { type });
const HANGING_LANTERN = withState(K.LANTERNE_PAPIER, { hanging: true });
const STANDING_LANTERN = withState(K.LANTERNE_PAPIER, { hanging: false });

/** Marche d'escalier « tournée vers le centre » (la partie haute côté centre) sur un anneau carré. */
function inward(dx, dz) {
  if (Math.abs(dx) >= Math.abs(dz)) return dx < 0 ? 'e' : 'w';
  return dz < 0 ? 's' : 'n';
}

/**
 * Plan du temple de la région (rx, rz), ou null. Fonction pure de la seed.
 * { kind: 'temple', style: 'pagode' | 'sanctuaire', cx, cz, top, x0, z0, x1, z1, pieces, chests }
 */
export function planTemple(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 31, rx, rz));
  if (rng() >= TEMPLE_CHANCE) return null;
  const tmp = {};
  let cx = 0, cz = 0, y0 = 0, found = false;
  for (let attempt = 0; attempt < 12 && !found; attempt++) {
    cx = rx * TEMPLE_REGION + MARGIN + int(rng, TEMPLE_REGION - 2 * MARGIN);
    cz = rz * TEMPLE_REGION + MARGIN + int(rng, TEMPLE_REGION - 2 * MARGIN);
    const o = gen.sample(cx, cz, tmp);
    if (!TEMPLE_BIOMES.has(o.b) || o.h <= SEA_LEVEL + 2) continue;
    let min = Infinity, max = -Infinity, sum = 0, n = 0, dry = true;
    for (let dx = -P - 2; dx <= P + 2 && dry; dx += 3) {
      for (let dz = -P - 2; dz <= P + 6; dz += 3) {
        const s = gen.sample(cx + dx, cz + dz, tmp);
        if (s.h <= SEA_LEVEL || s.b === B.RIVIERE) { dry = false; break; }
        min = Math.min(min, s.h); max = Math.max(max, s.h); sum += s.h; n++;
      }
    }
    if (!dry || max - min > 14) continue;
    // Pas sur un village, une carrière ou un chevalement.
    const box = [cx - P - 12, cz - P - 12, cx + P + 12, cz + P + 12];
    if (gen.structures && ['village', 'carriere', 'puits', 'pyramide'].some((k) => gen.structures.find(k, ...box).length)) continue;
    y0 = Math.round(sum / n) + 1;
    found = true;
  }
  if (!found) return null;

  const style = rng() < 0.5 ? 'pagode' : 'sanctuaire';
  const tiles = style === 'sanctuaire' || rng() < 0.3 ? TILES.ardoise : TILES.jade;
  const pieces = [platform(cx, cz, y0, style)];
  const chests = [];
  const seed = regionSeed(gen.seed, 32, rx, rz);

  if (style === 'pagode') {
    const tiers = 3 + int(rng, 3);
    const p = pagoda(cx, cz - 1, y0, tiers, tiles);
    pieces.push(p);
    chests.push(p.chest);
    pieces.push(torii(cx, cz + 10, 'x', y0));
    pieces.push(pond(cx - 11, cz + 1, cx - 6, cz + 7, y0, seed));
    pieces.push(pond(cx + 6, cz + 1, cx + 11, cz + 7, y0, seed + 1));
    for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9], [-3, 7], [3, 7]]) pieces.push(stoneLantern(cx + x, cz + z, y0));
  } else {
    const h = shrine(cx, cz, y0, tiles);
    pieces.push(h);
    chests.push(h.chest);
    for (const z of [2, 6, 10]) pieces.push(torii(cx, cz + z, 'x', y0));
    pieces.push(pond(cx - 11, cz + 1, cx - 6, cz + 7, y0, seed));
    pieces.push(pond(cx + 6, cz + 1, cx + 11, cz + 7, y0, seed + 1));
    for (const z of [0, 4, 8]) { pieces.push(stoneLantern(cx - 4, cz + z, y0)); pieces.push(stoneLantern(cx + 4, cz + z, y0)); }
    pieces.push(stoneLantern(cx - 10, cz - 10, y0));
    pieces.push(stoneLantern(cx + 10, cz - 10, y0));
  }
  // Bosquets de bambous autour de l'esplanade.
  for (let i = 0; i < 6; i++) {
    const a = rng() * Math.PI * 2, r = P + 4 + rng() * 5;
    pieces.push(bambooClump(Math.round(cx + Math.cos(a) * r), Math.round(cz + Math.sin(a) * r), seed + 10 + i));
  }
  for (const c of chests) c.structure = 'temple';
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of pieces) { x0 = Math.min(x0, p.x0); z0 = Math.min(z0, p.z0); x1 = Math.max(x1, p.x1); z1 = Math.max(z1, p.z1); }
  return {
    kind: 'temple', style, tiles: tiles === TILES.jade ? 'jade' : 'ardoise', cx, cz, top: y0 + 1,
    x0, z0, x1, z1, clear: [cx - P - 3, cz - P - 3, cx + P + 7, cz + P + 3], pieces, chests,
  };
}

/** Esplanade : dallage de pierre, cour de gravier ratissé, allée centrale et escalier au sud. */
function platform(cx, cz, y0, style) {
  return {
    x0: cx - P - 1, z0: cz - P - 1, x1: cx + P + 1, z1: cz + P + 6,
    build(w) {
      w.each(cx - P, cz - P, cx + P, cz + P, (x, z) => {
        const dx = x - cx, dz = z - cz;
        const d = Math.max(Math.abs(dx), Math.abs(dz));
        for (let y = y0 + 1; y <= y0 + 40; y++) w.set(x, y, z, 0);
        const path = Math.abs(dx) <= 1 && dz > (style === 'pagode' ? 3 : -4);
        const rim = d === P;
        w.set(x, y0, z, rim || path ? K.BRIQUES_PIERRE : (style === 'sanctuaire' ? K.GRAVIER : (dx + dz) & 1 ? K.PIERRE_TAILLEE : K.BRIQUES_PIERRE));
        w.set(x, y0 - 1, z, K.BRIQUES_PIERRE);
        w.foundation(x, y0 - 2, z, K.PIERRE_TAILLEE, 16);
        // Muret bas tout autour, sauf l'entrée au sud.
        if (rim && !(dz === P && Math.abs(dx) <= 1)) w.set(x, y0 + 1, z, K.MURET_PIERRE_TAILLEE);
      });
      // Escalier qui descend de l'esplanade vers le sol, au sud.
      for (let k = 1; k <= 6; k++) {
        const z = cz + P + k, y = y0 - k + 1;
        w.each(cx - 1, z, cx + 1, z, (x) => {
          if (w.height(x, z) >= y) return;
          for (let yy = y; yy <= y + 4; yy++) w.set(x, yy, z, 0);
          w.set(x, y, z, stairs(K.ESCALIERS_BRIQUES_PIERRE, 'n'));
          w.foundation(x, y - 1, z, K.PIERRE_TAILLEE, 10);
        });
      }
    },
  };
}

/**
 * Pagode : `tiers` étages carrés qui rétrécissent, murs de papier entre des poteaux laqués, avant-toits
 * de tuiles aux coins relevés, lanternes sous les coins, flèche dorée. Une échelle contre un pilier
 * central mène au sommet ; le coffre est au rez-de-chaussée.
 */
function pagoda(cx, cz, y0, tiers, tiles) {
  const sizes = [[4, 3, 2], [4, 3, 3, 2], [4, 4, 3, 3, 2]][tiers - 3];
  const top = y0 + tiers * 5 + sizes[tiers - 1] + 8;
  const chest = { x: cx + 2, y: y0 + 1, z: cz - sizes[0] + 1, loot: 'temple' };
  const W = sizes[0] + 2;
  return {
    x0: cx - W, z0: cz - W, x1: cx + W, z1: cz + W, chest,
    build(w) {
      for (let i = 0; i < tiers; i++) {
        const s = sizes[i], F = y0 + i * 5, R = F + 4;
        const next = sizes[i + 1];
        w.each(cx - s - 2, cz - s - 2, cx + s + 2, cz + s + 2, (x, z) => {
          const dx = x - cx, dz = z - cz, d = Math.max(Math.abs(dx), Math.abs(dz));
          const corner = Math.abs(dx) === Math.abs(dz);
          const hole = dx === 0 && dz === 0;
          if (d <= s) {
            // Plancher, murs, plafond.
            w.set(x, F, z, i > 0 && hole ? 0 : K.PLANCHES_CERISIER);
            if (d === s) {
              for (let y = F + 1; y <= F + 3; y++) w.set(x, y, z, corner || (i === 0 && dx === 0 && dz === -s) ? K.BOIS_LAQUE : K.PAROI_PAPIER);
              if (i === 0 && dz === s && Math.abs(dx) <= 1) { w.set(x, F + 1, z, 0); w.set(x, F + 2, z, 0); }
              // Une fenêtre au milieu de chaque mur des étages.
              if (i > 0 && (dx === 0 || dz === 0)) w.set(x, F + 2, z, K.VITRE);
            }
            w.set(x, R, z, hole && i < tiers - 1 ? 0 : K.PLANCHES_CERISIER);
            if (d === s - 1 && corner && s > 2) w.set(x, F + 3, z, HANGING_LANTERN);
          } else if (d === s + 1) {
            w.set(x, R, z, tiles.block);
          } else {
            // Avant-toit : marches tournées vers le centre, coins relevés et lanterne dessous.
            if (corner) {
              w.set(x, R, z, tiles.block);
              w.set(x, R + 1, z, slab(tiles.slab));
              w.set(x, R - 1, z, HANGING_LANTERN);
            } else w.set(x, R, z, stairs(tiles.stairs, inward(dx, dz)));
          }
          // Second rang du toit, autour de l'étage suivant.
          if (next !== undefined && d > next && d <= s + 1) {
            if (d === s + 1) w.set(x, R + 1, z, corner ? tiles.block : stairs(tiles.stairs, inward(dx, dz)));
            else w.set(x, R + 1, z, slab(tiles.slab));
          }
        });
      }
      // Dernier toit : pyramide de tuiles, puis la flèche.
      const s = sizes[tiers - 1], R = y0 + (tiers - 1) * 5 + 4;
      for (let k = 1; k <= s + 2; k++) {
        const ring = s + 2 - k;
        w.each(cx - ring, cz - ring, cx + ring, cz + ring, (x, z) => {
          const dx = x - cx, dz = z - cz, d = Math.max(Math.abs(dx), Math.abs(dz));
          if (d === ring && ring > 0 && Math.abs(dx) !== Math.abs(dz)) w.set(x, R + k, z, stairs(tiles.stairs, inward(dx, dz)));
          else w.set(x, R + k, z, tiles.block);
        });
      }
      const spire = R + s + 3;
      if (w.inside(cx, cz)) {
        w.set(cx, spire, cz, K.BLOC_OR);
        w.set(cx, spire + 1, cz, K.BARRIERE_LAQUEE);
        w.set(cx, spire + 2, cz, K.BARRIERE_LAQUEE);
        w.set(cx, spire + 3, cz, K.BLOC_OR);
      }
      // Pilier central et échelle jusqu'au dernier étage.
      const last = y0 + (tiers - 1) * 5;
      for (let y = y0 + 1; y <= last + 3; y++) {
        w.set(cx, y, cz - 1, K.BOIS_LAQUE);
        if (y <= last + 1) w.set(cx, y, cz, withState(K.ECHELLE, { facing: 's' }));
      }
      for (let i = 1; i < tiers; i++) w.set(cx, y0 + i * 5, cz, withState(K.ECHELLE, { facing: 's' }));
      // Rez-de-chaussée : coffre d'offrandes, tatamis, lanternes de part et d'autre de l'entrée.
      w.each(cx - sizes[0] + 1, cz - sizes[0] + 1, cx + sizes[0] - 1, cz + sizes[0] - 1, (x, z) => {
        if (Math.abs(x - cx) >= 2) w.set(x, y0, z, K.TATAMI);
      });
      w.set(chest.x, chest.y, chest.z, K.COFFRE);
      w.set(cx - 2, y0 + 1, cz - sizes[0] + 1, STANDING_LANTERN);
      for (const x of [cx - 2, cx + 2]) w.set(x, y0 + 1, cz + sizes[0] + 1, STANDING_LANTERN);
    },
  };
}

/**
 * Sanctuaire : salle surélevée (véranda de cerisier, tatamis), murs de papier entre des poteaux
 * laqués, grand toit à deux pans d'ardoise débordant de 2 blocs aux coins relevés, faîte orné.
 */
function shrine(cx, cz, y0, tiles) {
  const hx0 = cx - 4, hx1 = cx + 4, hz0 = cz - 11, hz1 = cz - 5;
  const chest = { x: cx, y: y0 + 2, z: hz0 + 1, loot: 'temple' };
  return {
    x0: hx0 - 3, z0: hz0 - 3, x1: hx1 + 3, z1: hz1 + 3, chest,
    build(w) {
      // Véranda et plancher.
      w.each(hx0 - 1, hz0 - 1, hx1 + 1, hz1 + 1, (x, z) => {
        const inside = x > hx0 && x < hx1 && z > hz0 && z < hz1;
        w.set(x, y0 + 1, z, inside ? K.TATAMI : K.PLANCHES_CERISIER);
      });
      w.each(cx - 1, hz1 + 2, cx + 1, hz1 + 2, (x, z) => w.set(x, y0 + 1, z, stairs(K.ESCALIERS_BAMBOU, 'n')));
      // Murs : poteaux tous les deux blocs, panneaux de papier, grande ouverture au sud.
      w.each(hx0, hz0, hx1, hz1, (x, z) => {
        const ex = x === hx0 || x === hx1, ez = z === hz0 || z === hz1;
        if (!ex && !ez) { w.set(x, y0 + 6, z, K.PLANCHES_CERISIER); return; }
        const post = (ex && ez) || (ez ? (x - hx0) % 2 === 0 : (z - hz0) % 2 === 0);
        for (let y = y0 + 2; y <= y0 + 5; y++) w.set(x, y, z, post ? K.BOIS_LAQUE : K.PAROI_PAPIER);
        if (z === hz1 && Math.abs(x - cx) <= 1) for (let y = y0 + 2; y <= y0 + 4; y++) w.set(x, y, z, 0);
        w.set(x, y0 + 6, z, K.BOIS_LAQUE);
      });
      // Toit à deux pans, faîtage parallèle à X, débord de 2.
      const za0 = hz0 - 2, zb0 = hz1 + 2;
      for (let k = 0; za0 + k <= zb0 - k; k++) {
        const y = y0 + 5 + k, za = za0 + k, zb = zb0 - k;
        for (let x = hx0 - 2; x <= hx1 + 2; x++) {
          const end = x === hx0 - 2 || x === hx1 + 2;
          if (za === zb) {
            w.set(x, y, za, tiles.block);
            if (end) w.set(x, y + 1, za, tiles.block); // faîte relevé aux deux bouts
            continue;
          }
          w.set(x, y, za, stairs(tiles.stairs, 's'));
          w.set(x, y, zb, stairs(tiles.stairs, 'n'));
          if (k === 0 && end) {
            w.set(x, y, za, tiles.block); w.set(x, y + 1, za, slab(tiles.slab));
            w.set(x, y, zb, tiles.block); w.set(x, y + 1, zb, slab(tiles.slab));
            w.set(x, y - 1, za, HANGING_LANTERN); w.set(x, y - 1, zb, HANGING_LANTERN);
          }
        }
        // Pignons en bois laqué sous le toit.
        if (k >= 2) for (let z = za + 1; z < zb; z++) { w.set(hx0, y, z, K.BOIS_LAQUE); w.set(hx1, y, z, K.BOIS_LAQUE); }
      }
      // Intérieur : coffre d'offrandes au fond, lanternes suspendues, deux lanternes à l'entrée.
      w.set(chest.x, chest.y, chest.z, K.COFFRE);
      for (const x of [cx - 2, cx + 2]) w.set(x, y0 + 5, hz0 + 3, HANGING_LANTERN);
      for (const x of [cx - 2, cx + 2]) w.set(x, y0 + 2, hz1 + 1, STANDING_LANTERN);
    },
  };
}

/**
 * Portique laqué (torii) centré en (cx, cz). `axis` : 'x' si le portique s'étend le long de X (on
 * le traverse en marchant selon Z). `base` : niveau du sol, ou null pour suivre le relief.
 */
export function torii(cx, cz, axis, base) {
  const at = (u) => (axis === 'x' ? [cx + u, cz] : [cx, cz + u]);
  const [ax0, az0] = at(-4), [ax1, az1] = at(4);
  return {
    x0: Math.min(ax0, ax1), z0: Math.min(az0, az1), x1: Math.max(ax0, ax1), z1: Math.max(az0, az1),
    build(w) {
      const y = base ?? Math.max(w.height(...at(-2)), w.height(...at(2)));
      for (const u of [-2, 2]) {
        const [x, z] = at(u);
        if (!w.inside(x, z)) continue;
        for (let k = 1; k <= 5; k++) w.set(x, y + k, z, K.BOIS_LAQUE);
        if (base === null) w.foundation(x, y, z, K.PIERRE_TAILLEE, 8);
      }
      for (let u = -4; u <= 4; u++) {
        const [x, z] = at(u);
        if (Math.abs(u) <= 3) { w.set(x, y + 4, z, K.BOIS_LAQUE); w.set(x, y + 6, z, K.BOIS_LAQUE); }
        w.set(x, y + 7, z, Math.abs(u) === 4 ? K.TUILES_ARDOISE : slab(K.DALLE_TUILES_ARDOISE));
      }
      const [x, z] = at(0);
      w.set(x, y + 5, z, K.BOIS_LAQUE); // plaque
    },
  };
}

/** Lanterne de pierre : socle, fût de muret, lanterne de papier, chapeau de pierre. */
export function stoneLantern(x, z, base) {
  return {
    x0: x, z0: z, x1: x, z1: z,
    build(w) {
      if (!w.inside(x, z)) return;
      const y = base ?? w.height(x, z);
      w.set(x, y + 1, z, K.PIERRE_TAILLEE);
      w.set(x, y + 2, z, K.MURET_PIERRE_TAILLEE);
      w.set(x, y + 3, z, STANDING_LANTERN);
      w.set(x, y + 4, z, slab(K.DALLE_PIERRE_TAILLEE));
    },
  };
}

/** Bassin bordé de pierre, eau sur deux blocs, nénuphars. */
function pond(x0, z0, x1, z1, y0, seed) {
  return {
    x0, z0, x1, z1,
    build(w) {
      w.each(x0, z0, x1, z1, (x, z) => {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        if (edge) { w.set(x, y0, z, K.PIERRE_TAILLEE); return; }
        w.set(x, y0, z, K.EAU); w.set(x, y0 - 1, z, K.EAU); w.set(x, y0 - 2, z, K.ARGILE);
        if (hash2D(x, z, seed) > 0.72) w.set(x, y0 + 1, z, K.NENUPHAR);
      });
    },
  };
}

/** Touffe de bambous de hauteurs variées, sur l'herbe ou la terre naturelle. */
export function bambooClump(cx, cz, seed) {
  return {
    x0: cx - 2, z0: cz - 2, x1: cx + 2, z1: cz + 2,
    build(w) {
      w.each(cx - 2, cz - 2, cx + 2, cz + 2, (x, z) => {
        const r = hash2D(x, z, seed);
        if (r > 0.45) return;
        const h = w.height(x, z);
        const g = w.get(x, h, z);
        if (g !== K.BLOC_HERBE && g !== K.TERRE && g !== K.PODZOL) return;
        if (w.get(x, h + 1, z) !== 0) return;
        const len = 4 + Math.floor(hash2D(x, z, seed + 1) * 7);
        for (let k = 1; k <= len; k++) {
          if (w.get(x, h + k, z) !== 0) break;
          w.set(x, h + k, z, K.BAMBOU);
        }
      });
    },
  };
}
