// Villages (cahier des charges §3.5) : un emplacement possible par région de 24×24 chunks.
// Plan : un puits sur une place, 2 à 4 rues de chemin de terre, maisons (bois ou pierre) le long
// des rues avec porte tournée vers la rue, vitres et toit en escaliers, champs de blé irrigués,
// lanternes. Six styles selon le biome : plaines, taïga, savane, désert, neige, et « asie » (bosquets
// de cerisiers, prairies alpines, jungle) : murs de papier entre des poteaux laqués, tatamis, toits
// de tuiles aux coins relevés, rizières, lanternes de papier et portiques à l'entrée des rues.
import { BLOCK, withState } from '../blocks.js';
import { mulberry32, hash2D } from '../noise.js';
import { SEA_LEVEL } from '../constants.js';
import { B } from '../features/biomes.js';
import { int, regionSeed } from './common.js';
import { torii, TILES } from './asie.js';

export const VILLAGE_REGION = 384;      // 24 chunks
const VILLAGE_CHANCE = 0.75;            // part des régions qui tentent un village
const MARGIN = 64;                      // le village reste à l'intérieur de sa région
const K = BLOCK;

const STYLE_BY_BIOME = {
  [B.PLAINES]: 'plaines', [B.PLAINES_FLEURIES]: 'plaines', [B.FORET]: 'plaines',
  [B.SAVANE]: 'savane', [B.DESERT]: 'desert', [B.TAIGA]: 'taiga',
  [B.PLAINES_ENNEIGEES]: 'neige', [B.TAIGA_ENNEIGEE]: 'neige',
  [B.BOSQUET_CERISIERS]: 'asie', [B.PRAIRIE_ALPINE]: 'asie', [B.JUNGLE]: 'asie',
};

const wood = (w) => ({
  log: K[`BUCHE_${w}`], planks: K[`PLANCHES_${w}`], stairs: K[`ESCALIERS_${w}`], door: K[`PORTE_${w}`],
  fence: K[`BARRIERE_${w}`],
});
const STYLES = {
  plaines: { ...wood('CHENE'), base: K.PIERRE_TAILLEE, stoneWall: K.PIERRE_TAILLEE, stoneChance: 0.3 },
  taiga: { ...wood('EPICEA'), base: K.PIERRE_TAILLEE, stoneWall: K.PIERRE_TAILLEE, stoneChance: 0.35 },
  neige: { ...wood('EPICEA'), base: K.BRIQUES_PIERRE, stoneWall: K.BRIQUES_PIERRE, stoneChance: 0.4 },
  savane: { ...wood('ACACIA'), base: K.TERRE_CUITE, stoneWall: K.TERRE_CUITE, stoneChance: 0.25 },
  desert: {
    log: K.GRES_LISSE, planks: K.GRES_TAILLE, stairs: K.ESCALIERS_GRES, door: K.PORTE_ACACIA,
    fence: K.BARRIERE_ACACIA, base: K.GRES, stoneWall: K.GRES_TAILLE, stoneChance: 0, flat: true,
  },
  asie: {
    log: K.BOIS_LAQUE, planks: K.PLANCHES_BAMBOU, stairs: TILES.ardoise.stairs, door: K.PORTE_CERISIER,
    fence: K.BARRIERE_LAQUEE, base: K.PIERRE_TAILLEE, stoneWall: K.PAROI_PAPIER, stoneChance: 0.75,
    floor: K.TATAMI, tiles: TILES.ardoise, lantern: K.LANTERNE_PAPIER, crop: K.CULTURE_RIZ,
  },
};

const PATH = K.CHEMIN_TERRE;
const stairs = (num, facing) => withState(num, { facing, half: 'bottom' });
const door = (num, facing, half) => withState(num, { facing, half, hinge: 'left', open: false });

/**
 * Plan du village de la région (rx, rz), ou null. Fonction pure de la seed.
 * { style, cx, cz, x0, z0, x1, z1 (zone sans arbres), pieces: [{ x0, z0, x1, z1, build(w) }], chests }
 */
export function planVillage(gen, rx, rz) {
  const seed = gen.seed;
  const rng = mulberry32(regionSeed(seed, 1, rx, rz));
  if (rng() >= VILLAGE_CHANCE) return null;
  // Jusqu'à 6 emplacements essayés dans la région : le premier assez plat et sec l'emporte.
  let cx = 0, cz = 0, o = null, style = null;
  const tmp = {};
  for (let attempt = 0; attempt < 6 && !style; attempt++) {
    cx = rx * VILLAGE_REGION + MARGIN + int(rng, VILLAGE_REGION - 2 * MARGIN);
    cz = rz * VILLAGE_REGION + MARGIN + int(rng, VILLAGE_REGION - 2 * MARGIN);
    o = gen.sample(cx, cz, {});
    const st = STYLE_BY_BIOME[o.b];
    if (!st || o.h <= SEA_LEVEL + 1) continue;
    let land = 0, min = Infinity, max = -Infinity;
    for (let dx = -32; dx <= 32; dx += 8) {
      for (let dz = -32; dz <= 32; dz += 8) {
        const s = gen.sample(cx + dx, cz + dz, tmp);
        if (s.h > SEA_LEVEL && s.b !== B.RIVIERE) land++;
        if (Math.abs(dx) <= 16 && Math.abs(dz) <= 16) { min = Math.min(min, s.h); max = Math.max(max, s.h); }
      }
    }
    if (land >= 64 && max - min <= 14) style = st;
  }
  if (!style) return null;

  const M = STYLES[style];
  const heightAt = (x, z) => gen.sample(x, z, tmp).h;
  const pieces = [];
  const chests = [];
  const rects = [];   // emprises occupées (maisons, champs, puits) pour éviter les chevauchements
  const free = (x0, z0, x1, z1) => rects.every((r) => x1 < r[0] - 1 || x0 > r[2] + 1 || z1 < r[1] - 1 || z0 > r[3] + 1);

  // Place et puits.
  pieces.push(plaza(cx, cz));
  pieces.push(well(cx, cz, o.h));
  rects.push([cx - 2, cz - 2, cx + 3, cz + 3]);

  // Rues : est, sud, ouest, nord.
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let arms = DIRS.map(() => rng() < 0.8);
  if (arms.filter(Boolean).length < 2) arms = [true, false, true, false];
  const doorCells = new Set();
  for (let a = 0; a < 4; a++) {
    const len = 18 + int(rng, 18);
    if (!arms[a]) continue;
    const [dx, dz] = DIRS[a];
    pieces.push(road(cx, cz, dx, dz, len));
    // Lots de part et d'autre de la rue.
    let t = 6;
    while (t < len - 3) {
      const big = rng() < 0.35, field = rng() < (style === 'desert' ? 0.12 : style === 'asie' ? 0.3 : 0.24);
      const along = field ? 9 : big ? 7 : 5;
      const depth = field ? 7 : 5 + (big && rng() < 0.4 ? 2 : 0);
      for (const side of [-1, 1]) {
        if (rng() >= 0.82) continue;
        // Repère local : u le long de la rue (depuis le centre), v perpendiculaire (côté `side`).
        const u0 = t, u1 = t + along - 1, v0 = 3, v1 = 3 + depth - 1;
        const pts = [[u0, v0], [u1, v0], [u0, v1], [u1, v1], [(u0 + u1) >> 1, (v0 + v1) >> 1]];
        const world = ([u, v]) => (dx !== 0 ? [cx + dx * u, cz + side * v] : [cx + side * v, cz + dz * u]);
        const ws = pts.map(world);
        const xs = ws.map((p) => p[0]), zs = ws.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
        const hs = ws.map(([x, z]) => heightAt(x, z));
        const hmin = Math.min(...hs), hmax = Math.max(...hs);
        if (hmin <= SEA_LEVEL || hmax - hmin > 5 || !free(x0, z0, x1, z1)) continue;
        rects.push([x0, z0, x1, z1]);
        const fy = Math.round(hs.reduce((s, h) => s + h, 0) / hs.length);
        if (field) {
          const r = rng();
          const crop = M.crop && r < 0.8 ? M.crop : r < 0.7 ? K.CULTURE_BLE : r < 0.85 ? K.CULTURE_CAROTTES : K.CULTURE_POMMES_DE_TERRE;
          pieces.push(farm(x0, z0, x1, z1, fy, crop, regionSeed(seed, 5, x0, z0), crop === K.CULTURE_RIZ));
          continue;
        }
        // Porte au milieu du mur qui donne sur la rue ; elle « regarde » vers l'intérieur.
        const [mx, mz] = world([(u0 + u1) >> 1, v0]);
        const [ox, oz] = world([(u0 + u1) >> 1, 2]);
        const facing = dx !== 0 ? (side > 0 ? 's' : 'n') : (side > 0 ? 'e' : 'w');
        doorCells.add(`${ox},${oz}`);
        const stone = rng() < M.stoneChance;
        const chest = rng() < 0.3;
        const h = house(x0, z0, x1, z1, fy, M, stone, { x: mx, z: mz, facing, ox, oz }, chest, regionSeed(seed, 6, x0, z0));
        pieces.push(h);
        if (h.chest) chests.push(h.chest);
      }
      t += along + 2 + int(rng, 3);
    }
    // Lanternes sur poteau, en alternant les côtés.
    for (let u = 5, k = 0; u < len; u += 9, k++) {
      const side = k % 2 ? 1 : -1;
      const x = dx !== 0 ? cx + dx * u : cx + side * 2, z = dx !== 0 ? cz + side * 2 : cz + dz * u;
      if (doorCells.has(`${x},${z}`) || !free(x, z, x, z)) continue;
      pieces.push(lamp(x, z, M.fence, M.lantern));
    }
    // Village « asie » : un portique laqué au bout de chaque rue.
    if (style === 'asie') {
      const tx = cx + dx * (len - 1) + (dx > 0 ? 1 : 0), tz = cz + dz * (len - 1) + (dz > 0 ? 1 : 0);
      const ends = [[tx - (dz ? 4 : 0), tz - (dx ? 4 : 0)], [tx + (dz ? 4 : 0), tz + (dx ? 4 : 0)]];
      if (ends.every(([x, z]) => free(x, z, x, z) && heightAt(x, z) > SEA_LEVEL)) pieces.push(torii(tx, tz, dz ? 'x' : 'z', null));
    }
  }

  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of pieces) { x0 = Math.min(x0, p.x0); z0 = Math.min(z0, p.z0); x1 = Math.max(x1, p.x1); z1 = Math.max(z1, p.z1); }
  for (const c of chests) c.structure = 'village';
  return { kind: 'village', style, cx, cz, y: o.h, x0: x0 - 3, z0: z0 - 3, x1: x1 + 3, z1: z1 + 3, pieces, chests };
}

/** Pose un chemin de terre au sol naturel (pont de planches au-dessus de l'eau). */
function pathAt(w, x, z, bridge) {
  const h = w.height(x, z);
  if (h < SEA_LEVEL) { w.set(x, SEA_LEVEL, z, bridge); return; }
  const g = w.get(x, h, z);
  if (g === K.EAU) return;
  w.set(x, h, z, PATH);
  for (let y = h + 1; y <= h + 3; y++) w.set(x, y, z, 0);
}

function plaza(cx, cz) {
  return {
    x0: cx - 4, z0: cz - 4, x1: cx + 5, z1: cz + 5,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const dx = x - cx - 0.5, dz = z - cz - 0.5;
        if (dx * dx + dz * dz <= 22) pathAt(w, x, z, K.PLANCHES_CHENE);
      });
    },
  };
}

function road(cx, cz, dx, dz, len) {
  const a = dx !== 0 ? [cx + (dx > 0 ? 3 : -len), cz - 1, cx + (dx > 0 ? len : -3), cz + 1]
    : [cx - 1, cz + (dz > 0 ? 3 : -len), cx + 1, cz + (dz > 0 ? len : -3)];
  // Rues partant d'une place centrée sur 2×2 : l'est et le sud démarrent un bloc plus loin.
  if (dx > 0) { a[0]++; a[2]++; } if (dz > 0) { a[1]++; a[3]++; }
  return {
    x0: a[0], z0: a[1], x1: a[2], z1: a[3],
    build(w) { w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => pathAt(w, x, z, K.PLANCHES_CHENE)); },
  };
}

function well(cx, cz, h) {
  // Puits 4×4 : margelle de pierre, 2×2 d'eau, 4 poteaux, toit de dalles.
  return {
    x0: cx - 1, z0: cz - 1, x1: cx + 2, z1: cz + 2,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const inner = x >= cx && x <= cx + 1 && z >= cz && z <= cz + 1;
        const corner = (x === cx - 1 || x === cx + 2) && (z === cz - 1 || z === cz + 2);
        for (let y = h - 5; y <= h + 4; y++) w.set(x, y, z, 0);
        w.set(x, h - 5, z, K.PIERRE_TAILLEE);
        for (let y = h - 4; y <= h; y++) w.set(x, y, z, inner ? K.EAU : K.PIERRE_TAILLEE);
        if (!inner) w.foundation(x, h - 6, z, K.PIERRE_TAILLEE, 6);
        if (corner) { w.set(x, h + 1, z, K.BARRIERE_CHENE); w.set(x, h + 2, z, K.BARRIERE_CHENE); }
        w.set(x, h + 3, z, K.DALLE_PIERRE);
      });
    },
  };
}

function lamp(x, z, fence, lantern = K.LANTERNE) {
  return {
    x0: x, z0: z, x1: x, z1: z,
    build(w) {
      if (!w.inside(x, z)) return;
      const h = w.height(x, z);
      if (h < SEA_LEVEL) return;
      w.set(x, h + 1, z, fence); w.set(x, h + 2, z, fence);
      w.set(x, h + 3, z, withState(lantern, { hanging: false }));
    },
  };
}

function farm(x0, z0, x1, z1, fy, crop, seed, paddy = false) {
  const alongX = x1 - x0 >= z1 - z0;
  const mid = alongX ? (z0 + z1) >> 1 : (x0 + x1) >> 1;
  return {
    x0, z0, x1, z1,
    build(w) {
      w.each(x0, z0, x1, z1, (x, z) => {
        const edge = x === x0 || x === x1 || z === z0 || z === z1;
        for (let y = fy + 1; y <= fy + 4; y++) w.set(x, y, z, 0);
        w.foundation(x, fy - 1, z, K.TERRE);
        if (edge) { w.set(x, fy, z, paddy ? K.BOUE : K.BUCHE_CHENE); return; }
        // Rizière : un canal d'eau tous les trois rangs (sinon un seul canal au milieu).
        const canal = paddy ? (alongX ? z - z0 : x - x0) % 3 === 0 : (alongX ? z : x) === mid;
        if (canal) { w.set(x, fy, z, K.EAU); w.set(x, fy - 1, z, K.TERRE); return; }
        w.set(x, fy, z, K.TERRE_LABOUREE);
        const age = Math.floor(hash2D(x, z, seed) * 8);
        w.set(x, fy + 1, z, withState(crop, { age }));
      });
    },
  };
}

/**
 * Maison rectangulaire [x0..x1]×[z0..z1] (murs compris), plancher en fy, murs sur 3 blocs, toit à
 * deux pans en escaliers (ou toit plat dans le désert). `entry` : porte { x, z, facing } et case
 * de rue devant { ox, oz }.
 */
function house(x0, z0, x1, z1, fy, M, stone, entry, withChest, seed) {
  const rng = mulberry32(seed);
  const ridgeX = x1 - x0 >= z1 - z0;     // faîtage parallèle à X
  const wall = stone ? M.stoneWall : M.planks;
  const roofH = M.flat ? 1 : Math.ceil(((ridgeX ? z1 - z0 : x1 - x0) + 3) / 2);
  const top = fy + 3 + roofH + 1;
  // Mobilier : coin du fond (opposé à la porte) pour le coffre, établi et lanterne ailleurs.
  const corners = [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]
    .filter(([x, z]) => Math.abs(x - entry.x) + Math.abs(z - entry.z) > 2);
  const pickCorner = () => corners.splice(int(rng, corners.length), 1)[0];
  const chestAt = withChest && corners.length ? pickCorner() : null;
  const tableAt = corners.length ? pickCorner() : null;
  const lightAt = corners.length ? pickCorner() : null;
  const chest = chestAt ? { x: chestAt[0], y: fy + 1, z: chestAt[1], loot: 'village' } : null;
  const piece = {
    x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1, chest,
    build(w) {
      // 1. Dégagement (y compris un tour d'un bloc) et fondations.
      w.each(x0 - 1, z0 - 1, x1 + 1, z1 + 1, (x, z) => {
        const ring = x < x0 || x > x1 || z < z0 || z > z1;
        for (let y = fy + 1; y <= top + 1; y++) w.set(x, y, z, 0);
        if (!ring) { w.set(x, fy, z, (x === x0 || x === x1 || z === z0 || z === z1) ? M.base : M.floor ?? M.planks); w.foundation(x, fy - 1, z, M.base); }
      });
      // Seuil (entre la porte et la rue) : chemin au niveau du plancher.
      if (w.inside(entry.ox, entry.oz)) { w.set(entry.ox, fy, entry.oz, PATH); w.foundation(entry.ox, fy - 1, entry.oz, M.base); }
      // 2. Murs, poteaux d'angle, vitres, porte.
      w.each(x0, z0, x1, z1, (x, z) => {
        const ex = x === x0 || x === x1, ez = z === z0 || z === z1;
        if (!ex && !ez) return;
        const corner = ex && ez;
        for (let y = fy + 1; y <= fy + 3; y++) w.set(x, y, z, corner ? M.log : wall);
        if (corner) return;
        // Fenêtres : une case sur deux au milieu des murs (hors porte et angles adjacents).
        const along = ez ? x - x0 : z - z0, n = ez ? x1 - x0 : z1 - z0;
        if (along >= 2 && along <= n - 2 && (along - (n >> 1)) % 2 === 0) w.set(x, fy + 2, z, wall === K.PAROI_PAPIER ? M.log : K.VITRE);
      });
      w.set(entry.x, fy + 1, entry.z, door(M.door, entry.facing, 'lower'));
      w.set(entry.x, fy + 2, entry.z, door(M.door, entry.facing, 'upper'));
      // 3. Toit.
      if (M.flat) {
        w.each(x0, z0, x1, z1, (x, z) => {
          const edge = x === x0 || x === x1 || z === z0 || z === z1;
          w.set(x, fy + 4, z, M.planks);
          if (edge) w.set(x, fy + 5, z, (x + z) % 2 ? K.DALLE_GRES : 0);
        });
      } else if (ridgeX) {
        for (let k = 0; z0 - 1 + k <= z1 + 1 - k; k++) {
          const y = fy + 3 + k, za = z0 - 1 + k, zb = z1 + 1 - k;
          for (let x = x0 - 1; x <= x1 + 1; x++) {
            if (za === zb) { w.set(x, y, za, M.tiles?.block ?? M.planks); continue; }
            w.set(x, y, za, stairs(M.stairs, 's'));
            w.set(x, y, zb, stairs(M.stairs, 'n'));
          }
          if (k > 0) for (let z = za + 1; z < zb; z++) { w.set(x0, y, z, M.planks); w.set(x1, y, z, M.planks); }
        }
        if (M.tiles) upturn(w, [[x0 - 1, z0 - 1], [x1 + 1, z0 - 1], [x0 - 1, z1 + 1], [x1 + 1, z1 + 1]], fy + 3, M.tiles);
      } else {
        for (let k = 0; x0 - 1 + k <= x1 + 1 - k; k++) {
          const y = fy + 3 + k, xa = x0 - 1 + k, xb = x1 + 1 - k;
          for (let z = z0 - 1; z <= z1 + 1; z++) {
            if (xa === xb) { w.set(xa, y, z, M.tiles?.block ?? M.planks); continue; }
            w.set(xa, y, z, stairs(M.stairs, 'e'));
            w.set(xb, y, z, stairs(M.stairs, 'w'));
          }
          if (k > 0) for (let x = xa + 1; x < xb; x++) { w.set(x, y, z0, M.planks); w.set(x, y, z1, M.planks); }
        }
        if (M.tiles) upturn(w, [[x0 - 1, z0 - 1], [x1 + 1, z0 - 1], [x0 - 1, z1 + 1], [x1 + 1, z1 + 1]], fy + 3, M.tiles);
      }
      // 4. Mobilier.
      if (chestAt) w.set(chestAt[0], fy + 1, chestAt[1], K.COFFRE);
      if (tableAt) w.set(tableAt[0], fy + 1, tableAt[1], K.ETABLI);
      if (lightAt) w.set(lightAt[0], fy + 1, lightAt[1], withState(M.lantern ?? K.LANTERNE, { hanging: false }));
    },
  };
  return piece;
}

/** Toits de tuiles : coins d'avant-toit relevés (bloc de tuiles et demi-dalle au-dessus), lanterne dessous. */
function upturn(w, corners, y, tiles) {
  for (const [x, z] of corners) {
    w.set(x, y, z, tiles.block);
    w.set(x, y + 1, z, withState(tiles.slab, { type: 'bottom' }));
    if (w.get(x, y - 1, z) === 0) w.set(x, y - 1, z, withState(K.LANTERNE_PAPIER, { hanging: true }));
  }
}
