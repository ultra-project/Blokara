// Dimension « Élise » : une immense ville moderne vert clair sur le thème du droit (droit pénal,
// droit international, lutte contre le terrorisme). Au centre, dans un grand parc, la parcelle de
// la maison reproduite depuis OpenStreetMap (src/data/elise-osm.json, © contributeurs OSM, ODbL).
//
// Tout est une fonction pure de (x, y, z) et de la seed : les bâtiments, arbres et inscriptions
// chevauchent librement les frontières de chunks, chaque chunk n'écrit que sa partie.
import osm from '../data/elise-osm.json' with { type: 'json' };
import { hash2D } from './noise.js';
import { BLOCK, withState } from './blocks.js';
import { CHUNK_SIZE as S, MIN_Y, blockIndex } from './constants.js';

export const GROUND = 64;            // dessus du sol de la ville
const CELL = 64;                     // pas de la grille des rues
const ROAD = 10;                     // largeur des rues (asphalte + marquage)
const WALK = 3;                      // trottoir
const PARK = 120;                    // demi-côté du grand parc central

export const ELISE_BIOME_NAMES_FR = {
  elise_ville: 'Ville d’Élise',
  elise_parc: 'Parc d’Élise',
  elise_justice: 'Quartier de la Justice',
};

// --- La parcelle OpenStreetMap ---------------------------------------------------------------
// Centre de la maison (les deux grands bâtiments accolés) placé à l'origine du monde.
const MAIN = osm.buildings.filter((b) => b.area >= 60);
const centroid = (() => {
  let sx = 0, sz = 0, n = 0;
  for (const b of MAIN) for (const [x, z] of b.polygon) { sx += x; sz += z; n++; }
  return [sx / n, sz / n];
})();
const OX = -Math.round(centroid[0]), OZ = -Math.round(centroid[1]);

function inPolygon(px, pz, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > pz) !== (zj > pz) && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * Bâtiments de la parcelle rastérisés : pour chacun, un ensemble de cases (centres de blocs dans
 * le polygone), la hauteur des murs, et la carte de distance au bord (pour le toit en croupe).
 */
const HOUSE = osm.buildings.map((b, idx) => {
  const poly = b.polygon.map(([x, z]) => [x + OX, z + OZ]);
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  const z0 = Math.floor(Math.min(...zs)), z1 = Math.ceil(Math.max(...zs));
  const cells = new Map();
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (inPolygon(x + 0.5, z + 0.5, poly)) cells.set(`${x},${z}`, 0);
  }
  return { idx, poly, x0, x1, z0, z1, cells, levels: Number(b.levels) || (b.area >= 60 ? 2 : 1), area: b.area };
});
// Cases occupées par n'importe quel bâtiment (les bâtiments accolés partagent un toit continu).
const ALL_CELLS = new Map();
for (const h of HOUSE) for (const k of h.cells.keys()) ALL_CELLS.set(k, h);
// Distance au bord (4-voisinage) sur l'ensemble : sert au toit en croupe.
{
  const dist = new Map();
  let frontier = [];
  for (const k of ALL_CELLS.keys()) {
    const [x, z] = k.split(',').map(Number);
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => !ALL_CELLS.has(`${x + dx},${z + dz}`));
    if (edge) { dist.set(k, 1); frontier.push([x, z]); }
  }
  for (let d = 2; frontier.length; d++) {
    const next = [];
    for (const [x, z] of frontier) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${z + dz}`;
      if (ALL_CELLS.has(k) && !dist.has(k)) { dist.set(k, d); next.push([x + dx, z + dz]); }
    }
    frontier = next;
  }
  for (const h of HOUSE) for (const k of h.cells.keys()) h.cells.set(k, dist.get(k));
}
const HOUSE_BOX = (() => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const h of HOUSE) { x0 = Math.min(x0, h.x0); x1 = Math.max(x1, h.x1); z0 = Math.min(z0, h.z0); z1 = Math.max(z1, h.z1); }
  return { x0, x1, z0, z1 };
})();
const ROADS = osm.roads.map((r) => ({ ...r, line: r.line.map(([x, z]) => [x + OX, z + OZ]) }));
const MAIN_HOUSE = HOUSE.find((h) => h.area === Math.max(...HOUSE.map((b) => b.area)));
// Porte : case de bord du plus grand bâtiment la plus proche de la route.
const DOOR = (() => {
  if (!MAIN_HOUSE || !ROADS.length) return null;
  let best = null;
  for (const [k, d] of MAIN_HOUSE.cells) {
    if (d !== 1) continue;
    const [x, z] = k.split(',').map(Number);
    for (const [dx, dz, facing] of [[1, 0, 'w'], [-1, 0, 'e'], [0, 1, 'n'], [0, -1, 's']]) {
      if (ALL_CELLS.has(`${x + dx},${z + dz}`)) continue;
      const dr = Math.min(...ROADS.map((r) => distToLine(x + dx, z + dz, r.line)));
      if (!best || dr < best.dr) best = { x, z, ox: x + dx, oz: z + dz, facing, dr };
    }
  }
  return best;
})();

function distToLine(px, pz, line) {
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    const vx = bx - ax, vz = bz - az;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1)));
    best = Math.min(best, Math.hypot(px - (ax + t * vx), pz - (az + t * vz)));
  }
  return best;
}

// --- Police de caractères 3×5 pour les inscriptions ------------------------------------------
const FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'], L: ['100', '100', '100', '100', '111'], M: ['101', '111', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], X: ['101', '101', '010', '101', '101'],
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'],
  3: ['110', '001', '010', '001', '110'], 4: ['101', '101', '111', '001', '001'], 7: ['111', '001', '010', '010', '010'],
  9: ['111', '101', '111', '001', '111'], '-': ['000', '000', '111', '000', '000'], '.': ['000', '000', '000', '000', '010'],
  "'": ['010', '010', '000', '000', '000'], ' ': ['000', '000', '000', '000', '000'],
};
/** Le pixel (u, v) d'un texte est-il allumé ? u de gauche à droite, v de haut en bas. */
function textPixel(text, u, v) {
  if (v < 0 || v >= 5 || u < 0) return false;
  const ch = Math.floor(u / 4), col = u % 4;
  if (ch >= text.length || col === 3) return false;
  const g = FONT[text[ch]] ?? FONT[' '];
  return g[v][col] === '1';
}
const textWidth = (text) => text.length * 4 - 1;

// --- Bâtiments-symboles du quartier de la Justice ---------------------------------------------
// Références réelles : Code pénal art. 111-3 (légalité) et 421-1 (actes de terrorisme),
// résolution 1373 (2001) du Conseil de sécurité, Cour pénale internationale (Statut de Rome, 1998),
// Déclaration des droits de l'homme et du citoyen (1789), parquet national antiterroriste (2019).
const LANDMARKS = [
  { kind: 'palais', lines: ['JUSTICE'] },
  { kind: 'tour', lines: ['CPI'], color: 'marbre_blanc' },
  { kind: 'tour', lines: ['ONU', 'RES 1373'], color: 'beton_blanc' },
  { kind: 'palais', lines: ['CODE PENAL', 'ART 421-1'] },
  { kind: 'palais', lines: ['DDHC', '1789'] },
  { kind: 'tour', lines: ['PNAT'], color: 'beton_vert_clair' },
  { kind: 'palais', lines: ['ART 111-3', 'LEGALITE'] },
];

export class EliseGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.dimension = 'elise';
  }

  getHeight() {
    return GROUND;
  }

  getBiome(x, z) {
    if (Math.abs(x) < PARK && Math.abs(z) < PARK) return 'elise_parc';
    const plot = this.plotOf(x, z);
    return plot && plot.landmark ? 'elise_justice' : 'elise_ville';
  }

  getBiome3D(x, y, z) {
    return this.getBiome(x, z);
  }

  /** Parcelle de la grille des rues contenant (x, z), ou null si on est sur une rue. */
  plotOf(x, z) {
    const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL);
    const lx = x - gx * CELL, lz = z - gz * CELL;
    if (lx < ROAD || lz < ROAD) return null;
    const h = hash2D(gx, gz, this.seed + 404);
    // La première couronne autour du parc est le quartier de la Justice, puis quelques îlots épars.
    const ring = Math.max(Math.abs(gx * CELL + CELL / 2), Math.abs(gz * CELL + CELL / 2)) < PARK + CELL * 1.2;
    const landmark = ring || h < 0.12 ? LANDMARKS[Math.floor(hash2D(gx, gz, this.seed + 405) * LANDMARKS.length)] : null;
    const x0 = gx * CELL + ROAD, z0 = gz * CELL + ROAD, size = CELL - ROAD;
    return { gx, gz, lx: lx - ROAD, lz: lz - ROAD, x0, z0, size, h, landmark };
  }

  fillChunk(cx, cz, data) {
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = cx * S + lx, z = cz * S + lz;
        const col = (y, id) => { data[blockIndex(lx, y, lz)] = id; };
        // Sous-sol commun.
        col(MIN_Y, BLOCK.ROCHE_MERE);
        for (let y = MIN_Y + 1; y < GROUND - 3; y++) col(y, BLOCK.PIERRE);
        for (let y = GROUND - 3; y < GROUND; y++) col(y, BLOCK.TERRE);
        if (Math.abs(x) < PARK && Math.abs(z) < PARK) this.parkColumn(x, z, col);
        else this.cityColumn(x, z, col);
      }
    }
  }

  // --- Le grand parc et la parcelle -------------------------------------------------------------

  parkColumn(x, z, col) {
    col(GROUND, BLOCK.BLOC_HERBE);
    // Allée périphérique et allées en croix vers la maison.
    const ring = Math.max(Math.abs(x), Math.abs(z));
    if (ring >= PARK - 6) { col(GROUND, BLOCK.TROTTOIR); return; }
    const nearHouse = x >= HOUSE_BOX.x0 - 14 && x <= HOUSE_BOX.x1 + 14 && z >= HOUSE_BOX.z0 - 14 && z <= HOUSE_BOX.z1 + 14;
    if (!nearHouse && (Math.abs(x) <= 2 || Math.abs(z) <= 2)) { col(GROUND, BLOCK.MARBRE_BLANC); this.parkLamp(x, z, col); return; }

    // Route OpenStreetMap (rue de la parcelle), en asphalte.
    for (const r of ROADS) {
      const d = distToLine(x + 0.5, z + 0.5, r.line);
      if (d <= r.width / 2) { col(GROUND, d < 0.5 ? BLOCK.MARQUAGE_ROUTE : BLOCK.ASPHALTE); return; }
    }
    if (nearHouse) { this.houseColumn(x, z, col); return; }

    // Monument : la balance de la justice au nord de la maison, sur un bassin.
    if (this.monument(x, z, col)) return;
    // Arbres (bouleaux au feuillage clair) sur une grille irrégulière.
    this.parkTree(x, z, col);
  }

  parkLamp(x, z, col) {
    if (Math.abs(x) === 2 && Math.abs(z) % 12 === 0 || Math.abs(z) === 2 && Math.abs(x) % 12 === 0) {
      for (let y = GROUND + 1; y <= GROUND + 3; y++) col(y, BLOCK.BARREAUX_FER);
      col(GROUND + 4, BLOCK.LAMPADAIRE);
    }
  }

  parkTree(x, z, col) {
    const G = 9;
    for (let gx = Math.floor(x / G) - 1; gx <= Math.floor(x / G) + 1; gx++) {
      for (let gz = Math.floor(z / G) - 1; gz <= Math.floor(z / G) + 1; gz++) {
        if (hash2D(gx, gz, this.seed + 7) < 0.45) continue;
        const tx = gx * G + 2 + Math.floor(hash2D(gx, gz, this.seed + 8) * 5);
        const tz = gz * G + 2 + Math.floor(hash2D(gx, gz, this.seed + 9) * 5);
        if (Math.max(Math.abs(tx), Math.abs(tz)) > PARK - 10 || Math.abs(tx) <= 4 || Math.abs(tz) <= 4) continue;
        if (Math.hypot(tx, tz + 60) < 16) continue; // pas sur le monument
        const trunk = 5 + Math.floor(hash2D(gx, gz, this.seed + 10) * 3);
        const dx = x - tx, dz = z - tz;
        if (dx === 0 && dz === 0) for (let y = GROUND + 1; y <= GROUND + trunk; y++) col(y, BLOCK.BUCHE_BOULEAU);
        for (let y = GROUND + trunk - 2; y <= GROUND + trunk + 2; y++) {
          const r = y > GROUND + trunk ? 1.6 : 2.6;
          if (dx * dx + dz * dz <= r * r && !(dx === 0 && dz === 0 && y <= GROUND + trunk)) col(y, BLOCK.FEUILLES_BOULEAU);
        }
      }
    }
  }

  /** Balance de la justice géante sur un socle de marbre, au milieu d'un bassin (au nord). */
  monument(x, z, col) {
    const mx = 0, mz = -60;
    const dx = x - mx, dz = z - mz, d = Math.hypot(dx, dz);
    if (d > 12.5) return false;
    if (d > 11.5) { col(GROUND, BLOCK.MARBRE_BLANC); col(GROUND + 1, BLOCK.MARBRE_BLANC); return true; }
    if (d > 5.5) { col(GROUND, BLOCK.EAU); return true; }
    col(GROUND, BLOCK.MARBRE_BLANC);
    if (d <= 3.5) col(GROUND + 1, BLOCK.MARBRE_VERT);
    if (d <= 2.5) col(GROUND + 2, BLOCK.MARBRE_BLANC);
    // Fléau de la balance : poteau central, traverse en X, deux plateaux suspendus.
    if (dx === 0 && dz === 0) for (let y = GROUND + 3; y <= GROUND + 18; y++) col(y, BLOCK.BLOC_OR);
    if (dz === 0 && Math.abs(dx) <= 8) col(GROUND + 17, BLOCK.BLOC_OR);
    if (Math.abs(dx) === 8 && dz === 0) for (let y = GROUND + 12; y <= GROUND + 16; y++) col(y, BLOCK.BARREAUX_FER);
    if (Math.abs(Math.abs(dx) - 8) <= 2 && Math.abs(dz) <= 2) col(GROUND + 11, BLOCK.BLOC_OR);
    return true;
  }

  /** La parcelle : jardin, haie, allée de gravier vers la route, maison et annexe d'après OSM. */
  houseColumn(x, z, col) {
    const { x0, x1, z0, z1 } = HOUSE_BOX;
    // Haie autour du jardin (à 8 blocs des bâtiments), ouverte devant la porte.
    const hedge = (x === x0 - 8 || x === x1 + 8) && z >= z0 - 8 && z <= z1 + 8
      || (z === z0 - 8 || z === z1 + 8) && x >= x0 - 8 && x <= x1 + 8;
    const k = `${x},${z}`;
    const b = ALL_CELLS.get(k);
    if (!b) {
      // Allée de gravier de la porte jusqu'à la route.
      if (DOOR && this.onPath(x, z)) { col(GROUND, BLOCK.GRAVIER); return; }
      if (hedge) { col(GROUND + 1, BLOCK.FEUILLES_CHENE); col(GROUND + 2, BLOCK.FEUILLES_CHENE); return; }
      // Quelques fleurs dans le jardin.
      const f = hash2D(x, z, this.seed + 21);
      if (f < 0.05) col(GROUND + 1, [BLOCK.COQUELICOT, BLOCK.PISSENLIT, BLOCK.BLEUET, BLOCK.TULIPE_ROSE][Math.floor(f * 80)]);
      return;
    }
    this.buildingColumn(b, x, z, col);
  }

  onPath(x, z) {
    // Ligne droite de la case devant la porte à la route la plus proche.
    const sx = DOOR.ox + 0.5, sz = DOOR.oz + 0.5;
    let best = null;
    for (const r of ROADS) for (let i = 0; i + 1 < r.line.length; i++) {
      const [ax, az] = r.line[i], [bx, bz] = r.line[i + 1];
      const vx = bx - ax, vz = bz - az;
      const t = Math.max(0, Math.min(1, ((sx - ax) * vx + (sz - az) * vz) / (vx * vx + vz * vz || 1)));
      const px = ax + t * vx, pz = az + t * vz, d = Math.hypot(px - sx, pz - sz);
      if (!best || d < best.d) best = { px, pz, d };
    }
    if (!best || best.d > 40) return false;
    const vx = best.px - sx, vz = best.pz - sz, len = Math.hypot(vx, vz) || 1;
    const t = ((x + 0.5 - sx) * vx + (z + 0.5 - sz) * vz) / (len * len);
    if (t < -0.05 || t > 1) return false;
    return Math.hypot(sx + t * vx - x - 0.5, sz + t * vz - z - 0.5) <= 1.2;
  }

  /**
   * Une colonne d'un bâtiment de la parcelle : murs en crépi avec fenêtres, plancher, étages,
   * toit en croupe en tuiles (hauteur = distance au bord), cheminée.
   */
  buildingColumn(b, x, z, col) {
    const d = b.cells.get(`${x},${z}`);
    const wallTop = GROUND + b.levels * 3;
    const edge = d === 1;
    col(GROUND, BLOCK.PLANCHES_CHENE);
    if (edge) {
      for (let y = GROUND + 1; y <= wallTop; y++) {
        const storey = (y - GROUND - 1) % 3;
        // Fenêtres : une case sur trois le long du mur, à mi-hauteur de chaque étage.
        const window = storey === 1 && (x + z) % 3 === 0;
        col(y, window ? BLOCK.VERRE : BLOCK.CREPI);
      }
      // Soubassement en pierre.
      col(GROUND + 1, BLOCK.PIERRE_TAILLEE);
    } else {
      // Plafonds des étages.
      for (let lvl = 1; lvl < b.levels; lvl++) col(GROUND + lvl * 3, BLOCK.PLANCHES_CHENE);
    }
    // Toit : une marche par case vers l'intérieur.
    const roofY = wallTop + d;
    col(roofY, BLOCK.TUILES);
    // Combles fermés en crépi sous le toit au bord des pignons (sinon on verrait à travers).
    if (edge) col(wallTop + 1, BLOCK.TUILES);
    // Porte d'entrée.
    if (DOOR && x === DOOR.x && z === DOOR.z) {
      col(GROUND + 1, withState(BLOCK.PORTE_CHENE, { facing: DOOR.facing, half: 'lower', hinge: 'left', open: false }));
      col(GROUND + 2, withState(BLOCK.PORTE_CHENE, { facing: DOOR.facing, half: 'upper', hinge: 'left', open: false }));
    }
    // Cheminée de briques au point le plus haut du plus grand bâtiment.
    if (b === MAIN_HOUSE && this.isChimney(b, x, z)) for (let y = roofY + 1; y <= roofY + 2; y++) col(y, BLOCK.BRIQUES);
    // Lumière intérieure.
    if (!edge && d === 3 && (x * 7 + z) % 11 === 0) col(GROUND + 1, BLOCK.LANTERNE);
  }

  isChimney(b, x, z) {
    if (!this._chimney) {
      let best = null;
      for (const [k, d] of b.cells) if (!best || d > best.d) best = { k, d };
      this._chimney = best?.k;
    }
    return this._chimney === `${x},${z}`;
  }

  // --- La ville ---------------------------------------------------------------------------------

  cityColumn(x, z, col) {
    const plot = this.plotOf(x, z);
    if (!plot) {
      // Rue : asphalte, ligne médiane pointillée, trottoirs le long des parcelles.
      const lx = ((x % CELL) + CELL) % CELL, lz = ((z % CELL) + CELL) % CELL;
      const ix = lx < ROAD, iz = lz < ROAD;
      const cross = ix && iz;
      const mid = (ix && !iz && lx === ROAD >> 1 && lz % 6 < 3) || (iz && !ix && lz === ROAD >> 1 && lx % 6 < 3);
      col(GROUND, cross || !mid ? BLOCK.ASPHALTE : BLOCK.MARQUAGE_ROUTE);
      return;
    }
    const { lx, lz, size } = plot;
    // Trottoir autour de chaque îlot, avec lampadaires.
    if (lx < WALK || lz < WALK || lx >= size - WALK || lz >= size - WALK) {
      col(GROUND, BLOCK.TROTTOIR);
      if ((lx === 1 || lx === size - 2) && lz % 16 === 8 || (lz === 1 || lz === size - 2) && lx % 16 === 8) {
        for (let y = GROUND + 1; y <= GROUND + 4; y++) col(y, BLOCK.BARREAUX_FER);
        col(GROUND + 5, BLOCK.LAMPADAIRE);
      }
      return;
    }
    col(GROUND, BLOCK.TROTTOIR);
    if (plot.landmark) this.landmarkColumn(plot, x, z, col);
    else this.towerColumn(plot, x, z, col);
  }

  /** Tour de bureaux : façade de verre vert clair, poteaux et dalles en béton, toit technique. */
  towerColumn(plot, x, z, col) {
    const { lx, lz, size, h, gx, gz } = plot;
    const inset = 6 + Math.floor(hash2D(gx, gz, this.seed + 406) * 6);
    const a = inset, bnd = size - 1 - inset;
    if (lx < a || lz < a || lx > bnd || lz > bnd) {
      // Esplanade : pelouse et bancs d'arbustes.
      col(GROUND, BLOCK.BLOC_HERBE);
      if ((lx + lz) % 7 === 0 && hash2D(x, z, this.seed + 30) < 0.25) col(GROUND + 1, BLOCK.FEUILLES_BOULEAU);
      return;
    }
    const height = 24 + Math.floor(h * h * 120);
    const top = GROUND + height;
    const edge = lx === a || lz === a || lx === bnd || lz === bnd;
    const corner = (lx === a || lx === bnd) && (lz === a || lz === bnd);
    const white = hash2D(gx, gz, this.seed + 407) < 0.35;
    const frame = white ? BLOCK.BETON_BLANC : BLOCK.BETON_VERT_CLAIR;
    for (let y = GROUND + 1; y <= top; y++) {
      const floorLine = (y - GROUND) % 4 === 0;
      if (edge) {
        const pillar = corner || (lx - a) % 5 === 0 && (lz === a || lz === bnd) || (lz - a) % 5 === 0 && (lx === a || lx === bnd);
        col(y, pillar || floorLine ? frame : BLOCK.VERRE_VERT_CLAIR);
      } else if (floorLine) {
        col(y, frame);
      }
    }
    // Toit : rebord et petit édicule.
    col(top + 1, edge ? frame : 0);
    if (!edge && Math.abs(lx - (a + bnd) / 2) < 3 && Math.abs(lz - (a + bnd) / 2) < 3) {
      for (let y = top + 1; y <= top + 3; y++) col(y, frame);
    }
  }

  /** Palais de justice (colonnade, fronton, marches) ou tour institutionnelle, avec inscription. */
  landmarkColumn(plot, x, z, col) {
    const L = plot.landmark;
    const { lx, lz, size } = plot;
    if (L.kind === 'tour') return this.institutionTower(plot, L, x, z, col);
    const a = 6, bnd = size - 7;
    if (lx < a || lz < a || lx > bnd || lz > bnd) { col(GROUND, BLOCK.MARBRE_BLANC); return; }
    // Marches sur la façade sud (z max), colonnade, salle, fronton.
    const front = bnd;
    const steps = front - lz; // 0 au bord sud
    if (steps < 3) {
      for (let y = GROUND + 1; y <= GROUND + 3 - steps; y++) col(y, BLOCK.MARBRE_BLANC);
      return;
    }
    const base = GROUND + 3;
    for (let y = GROUND + 1; y <= base; y++) col(y, BLOCK.MARBRE_BLANC);
    const colonnade = lz <= front - 3 && lz >= front - 5;
    const hallTop = base + 14;
    if (colonnade) {
      if ((lx - a) % 3 === 1) for (let y = base + 1; y <= hallTop; y++) col(y, BLOCK.MARBRE_BLANC);
    } else {
      const edge = lx === a || lx === bnd || lz === a || lz === front - 6;
      for (let y = base + 1; y <= hallTop; y++) {
        if (edge) col(y, (y - base) % 5 === 3 && (lx + lz) % 3 === 0 ? BLOCK.VERRE_VERT_CLAIR : BLOCK.MARBRE_BLANC);
        else if (y === base + 1 && (lx + lz) % 4 === 0) col(y, BLOCK.BIBLIOTHEQUE);
      }
    }
    // Entablement et fronton triangulaire en marbre vert.
    // Entablement plein au-dessus des colonnes : il porte l'inscription, bien visible.
    const frieze = hallTop + 13;
    for (let y = hallTop + 1; y <= frieze; y++) col(y, y === hallTop + 1 || y === frieze ? BLOCK.MARBRE_VERT : BLOCK.MARBRE_BLANC);
    const mid = (a + bnd) / 2, half = (bnd - a) / 2;
    const roofH = Math.max(0, Math.round((half - Math.abs(lx - mid)) / 2));
    for (let y = frieze + 1; y <= frieze + roofH; y++) col(y, lz === front - 3 ? BLOCK.MARBRE_BLANC : BLOCK.MARBRE_VERT);
    // Inscription dorée sur l'entablement (face sud), centrée.
    if (lz === front - 3) this.inscription(L.lines, lx, mid, frieze - 1, col);
  }

  institutionTower(plot, L, x, z, col) {
    const { lx, lz, size, gx, gz } = plot;
    const a = 8, bnd = size - 9;
    if (lx < a || lz < a || lx > bnd || lz > bnd) { col(GROUND, BLOCK.MARBRE_BLANC); return; }
    const height = 70 + Math.floor(hash2D(gx, gz, this.seed + 408) * 50);
    const top = GROUND + height;
    const edge = lx === a || lz === a || lx === bnd || lz === bnd;
    const mat = BLOCK[L.color.toUpperCase()];
    for (let y = GROUND + 1; y <= top; y++) {
      if (!edge) { if ((y - GROUND) % 4 === 0) col(y, mat); continue; }
      const band = (y - GROUND) % 4 === 0 || (lx - a) % 4 === 0 && (lz === a || lz === bnd) || (lz - a) % 4 === 0 && (lx === a || lx === bnd);
      col(y, band ? mat : BLOCK.VERRE_VERT_CLAIR);
    }
    col(top + 1, mat);
    // Grande inscription en haut de la façade sud.
    if (lz === bnd) {
      const mid = (a + bnd) / 2;
      const lines = L.lines;
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i], w = textWidth(t) * 2, u = lx - Math.round(mid - w / 2);
        for (let y = top - 6 - i * 13; y > top - 18 - i * 13; y--) {
          const v = Math.floor((top - 6 - i * 13 - y) / 2);
          if (u >= 0 && textPixel(t, Math.floor(u / 2), v)) col(y, BLOCK.LETTRE_OR);
        }
      }
    }
  }

  /** Lignes de texte dorées centrées en `mid`, la première ligne commençant à `yTop` (vers le bas). */
  inscription(lines, lx, mid, yTop, col) {
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i], u = lx - Math.round(mid - textWidth(t) / 2);
      for (let v = 0; v < 5; v++) if (textPixel(t, u, v)) col(yTop - i * 6 - v, BLOCK.LETTRE_OR);
    }
  }
}

export const ELISE_ORIGIN = { x: 0, z: 0 };
export const ELISE_HOUSE = { box: HOUSE_BOX, door: DOOR, buildings: HOUSE.length };
