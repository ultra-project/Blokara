// Dimension « Élise » : une immense ville moderne vert clair sur le thème du droit (droit pénal,
// droit international, lutte contre le terrorisme). Au centre, dans un grand parc, la parcelle de
// la maison reproduite depuis OpenStreetMap (src/data/elise-osm.json, © contributeurs OSM, ODbL).
//
// Sous la ville : l'équitine (minerai propre à Élise, vert pâle et lumineux) en filons dans la pierre.
// Chaque palais de justice a une salle d'audience (estrade, barre du tribunal, bancs, coffre du greffe)
// et, par un escalier, des archives souterraines : rayonnages de bibliothèques dans le noir, coffres
// d'archives et, au centre, la salle des scellés. La barre du tribunal (dans les palais, et au pied de la
// grande balance du parc) accueille le Recueil du droit qui fait surgir le Grand Contentieux.
//
// Tout est une fonction pure de (x, y, z) et de la seed : les bâtiments, arbres et inscriptions
// chevauchent librement les frontières de chunks, chaque chunk n'écrit que sa partie.
import osm from '../data/elise-osm.json' with { type: 'json' };
import { hash2D } from './noise.js';
import { BLOCK, withState } from './blocks.js';
import { CHUNK_SIZE as S, MIN_Y, blockIndex } from './constants.js';
import { CELL, ROAD, WALK, districtOf, DISTRICT_BIOME, streetColumn, sidewalkColumn, blockColumn } from './EliseCity.js';

export const GROUND = 64;            // dessus du sol de la ville
const PARK = 120;                    // demi-côté du grand parc central
/** Cristaux d'Élise sur leurs piliers d'obsidienne, aux quatre coins du bassin de la balance (src/gameplay/passage.js). */
export const ELISE_CRYSTALS = [[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([dx, dz]) => ({ x: dx, y: 64 + 5, z: -60 + dz }));
export const ARCHIVE_FLOOR = GROUND - 12; // sol des archives souterraines des palais
const ORE_CELL = 6;                  // grille des filons d'équitine

/**
 * Butin des coffres d'Élise (même format que LOOT_TABLES de la surface) : greffe des salles d'audience,
 * archives souterraines, salle des scellés au cœur des archives.
 */
export const ELISE_LOOT_TABLES = {
  greffe_elise: {
    rolls: [3, 6],
    entries: [
      { item: 'ornement_justice', count: [1, 1], weight: 3 },
      { item: 'papier', count: [3, 12], weight: 25 }, { item: 'dossier', count: [1, 3], weight: 15 },
      { item: 'livre', count: [1, 3], weight: 10 }, { item: 'code_penal', count: [1, 1], weight: 6 },
      { item: 'resolution_1373', count: [1, 1], weight: 5 }, { item: 'emeraude', count: [1, 3], weight: 6 },
      { item: 'pain', count: [1, 3], weight: 8 }, { item: 'eclat_equitine', count: [1, 2], weight: 4 },
      { item: 'perle_evasion', count: [1, 2], weight: 4 }, { item: 'fruit_lyrette', count: [1, 4], weight: 5 },
    ],
  },
  archives_elise: {
    rolls: [4, 8],
    entries: [
      { item: 'ornement_runes', count: [1, 1], weight: 3 },
      { item: 'papier', count: [4, 16], weight: 20 }, { item: 'dossier', count: [1, 4], weight: 15 },
      { item: 'livre', count: [1, 4], weight: 12 }, { item: 'eclat_equitine', count: [1, 4], weight: 10 },
      { item: 'convention_1999', count: [1, 1], weight: 5 }, { item: 'statut_rome', count: [1, 1], weight: 5 },
      { item: 'code_penal', count: [1, 1], weight: 4 }, { item: 'resolution_1373', count: [1, 1], weight: 4 },
      { item: 'emeraude', count: [2, 5], weight: 8 }, { item: 'bibliotheque', count: [1, 2], weight: 3 },
      { item: 'lanterne', count: [1, 3], weight: 6 }, { item: 'pomme_doree', count: [1, 1], weight: 2 },
    ],
  },
  scelles_elise: {
    rolls: [4, 7],
    entries: [
      { item: 'eclat_equitine', count: [3, 8], weight: 20 }, { item: 'emeraude', count: [3, 9], weight: 15 },
      { item: 'diamant', count: [1, 3], weight: 8 }, { item: 'lingot_or', count: [2, 6], weight: 8 },
      { item: 'statut_rome', count: [1, 1], weight: 6 }, { item: 'convention_1999', count: [1, 1], weight: 6 },
      { item: 'pomme_doree', count: [1, 2], weight: 5 }, { item: 'bloc_equitine', count: [1, 1], weight: 3 },
      { item: 'epee_equitine', count: [1, 1], weight: 2 }, { item: 'sceau_justice', count: [1, 1], weight: 1 },
    ],
  },
};

/** Hash entier déterministe de (x, y, z) -> [0, 1). */
function hash3(x, y, z, seed) {
  let h = (x * 374761393 + y * 1103515245 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export const ELISE_BIOME_NAMES_FR = {
  elise_ville: 'Ville d’Élise',
  elise_parc: 'Parc d’Élise',
  elise_justice: 'Quartier de la Justice',
  elise_affaires: 'Quartier des Affaires',
  elise_residences: 'Quartier des Résidences',
  elise_ateliers: 'Quartier des Ateliers',
  elise_jardins: 'Square d’Élise',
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

// Plan d'un palais, en coordonnées locales de la parcelle (0 à 53) : escalier des archives (une marche par
// case vers le sud, de la salle d'audience jusqu'au sol des archives), coffres, salle des scellés.
const STAIR = { x0: 43, x1: 44, z0: 11, z1: 25 };
const COURT_CHEST = { lx: 8, lz: 8 };
const ARCHIVE_CHESTS = [{ lx: 9, lz: 12 }, { lx: 40, lz: 32 }, { lx: 12, lz: 36 }];
const VAULT = { x0: 20, x1: 33, z0: 17, z1: 28, door: 26, chest: { lx: 26, lz: 19 } };

/** Cases d'un massif de lyrette (dx, dy, dz depuis le pied ; `flower` : âge de la fleur), tiré de `r` (0..1). */
export function lyretteBush(r) {
  let s = Math.floor(r * 2147483647) || 1;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const cells = [], taken = new Set();
  const put = (dx, dy, dz, flower) => { const k = `${dx},${dy},${dz}`; if (taken.has(k)) return false; taken.add(k); cells.push({ dx, dy, dz, flower }); return true; };
  const trunk = 2 + Math.floor(rnd() * 3);
  for (let y = 0; y < trunk; y++) put(0, y, 0);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => rnd() - 0.5).slice(0, 2 + Math.floor(rnd() * 2));
  for (const [dx, dz] of dirs) {
    const at = 1 + Math.floor(rnd() * (trunk - 1));
    const len = 1, up = 1 + Math.floor(rnd() * 3);
    let x = 0, y = at, z = 0;
    for (let i = 0; i < len; i++) { x += dx; z += dz; put(x, y, z); }
    for (let i = 0; i < up; i++) { y++; put(x, y, z); }
    put(x, y + 1, z, rnd() < 0.6 ? 5 : Math.floor(rnd() * 4));
  }
  put(0, trunk, 0, rnd() < 0.5 ? 5 : 1);
  return cells;
}

export class EliseGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.dimension = 'elise';
    this.structures = { chestsInChunk: (cx, cz) => this.chestsInChunk(cx, cz) };
  }

  /** Coffres des palais de justice dans le chunk (cx, cz) : [{ x, y, z, loot, structure }] (calcul pur). */
  chestsInChunk(cx, cz) {
    const out = [];
    const x0 = cx * S, z0 = cz * S, x1 = x0 + S - 1, z1 = z0 + S - 1;
    for (let gx = Math.floor(x0 / CELL); gx <= Math.floor(x1 / CELL); gx++) {
      for (let gz = Math.floor(z0 / CELL); gz <= Math.floor(z1 / CELL); gz++) {
        for (const c of this.palaisChests(gx, gz)) if (c.x >= x0 && c.x <= x1 && c.z >= z0 && c.z <= z1) out.push(c);
      }
    }
    return out;
  }

  /** Coffres du palais de l'îlot (gx, gz), ou [] si l'îlot n'est pas un palais. */
  palaisChests(gx, gz) {
    const ox = gx * CELL + ROAD, oz = gz * CELL + ROAD;
    const plot = this.plotOf(ox, oz);
    if (plot?.landmark?.kind !== 'palais') return [];
    const at = (c, y, loot) => ({ x: ox + c.lx, y, z: oz + c.lz, loot, structure: 'palais' });
    return [
      at(COURT_CHEST, GROUND + 4, 'greffe_elise'),
      ...ARCHIVE_CHESTS.map((c) => at(c, ARCHIVE_FLOOR + 1, 'archives_elise')),
      at(VAULT.chest, ARCHIVE_FLOOR + 1, 'scelles_elise'),
    ].filter((c) => Math.abs(c.x) >= PARK || Math.abs(c.z) >= PARK); // la parcelle mord parfois sur le parc
  }

  getHeight() {
    return GROUND;
  }

  getBiome(x, z) {
    if (Math.abs(x) < PARK && Math.abs(z) < PARK) return 'elise_parc';
    const plot = this.plotOf(x, z);
    if (!plot) return 'elise_ville';
    return plot.landmark ? 'elise_justice' : DISTRICT_BIOME[plot.district] ?? 'elise_ville';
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
    const district = landmark ? 'justice' : districtOf(gx, gz, this.seed);
    return { gx, gz, lx: lx - ROAD, lz: lz - ROAD, x0, z0, size, h, landmark, district };
  }

  fillChunk(cx, cz, data) {
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = cx * S + lx, z = cz * S + lz;
        const col = (y, id) => { data[blockIndex(lx, y, lz)] = id; };
        // Sous-sol commun.
        col(MIN_Y, BLOCK.ROCHE_MERE);
        for (let y = MIN_Y + 1; y < GROUND - 3; y++) col(y, y < GROUND - 5 && this.oreAt(x, y, z) ? BLOCK.MINERAI_EQUITINE : BLOCK.PIERRE);
        for (let y = GROUND - 3; y < GROUND; y++) col(y, BLOCK.TERRE);
        if (Math.abs(x) < PARK && Math.abs(z) < PARK) this.parkColumn(x, z, col);
        else this.cityColumn(x, z, col);
      }
    }
  }

  /**
   * Filons d'équitine : au plus un petit amas (rayon 1 à 1,8) par case de 6×6×6, plus fréquents en
   * profondeur. Fonction pure de (x, y, z).
   */
  oreAt(x, y, z) {
    const cx = Math.floor(x / ORE_CELL), cy = Math.floor(y / ORE_CELL), cz = Math.floor(z / ORE_CELL);
    const chance = y < 0 ? 0.03 : 0.015;
    if (hash3(cx, cy, cz, this.seed + 500) >= chance) return false;
    const ox = cx * ORE_CELL + 1.5 + hash3(cx, cy, cz, this.seed + 501) * 3;
    const oy = cy * ORE_CELL + 1.5 + hash3(cx, cy, cz, this.seed + 502) * 3;
    const oz = cz * ORE_CELL + 1.5 + hash3(cx, cy, cz, this.seed + 503) * 3;
    const r = 1 + hash3(cx, cy, cz, this.seed + 504) * 0.8;
    const dx = x + 0.5 - ox, dy = y + 0.5 - oy, dz = z + 0.5 - oz;
    return dx * dx + dy * dy + dz * dz <= r * r;
  }

  // --- Le grand parc et la parcelle -------------------------------------------------------------

  parkColumn(x, z, col) {
    col(GROUND, BLOCK.BLOC_HERBE);
    // Allée périphérique et allées en croix vers la maison.
    const ring = Math.max(Math.abs(x), Math.abs(z));
    if (ring >= PARK - 6) { col(GROUND, BLOCK.TROTTOIR); return; }
    const nearHouse = x >= HOUSE_BOX.x0 - 14 && x <= HOUSE_BOX.x1 + 14 && z >= HOUSE_BOX.z0 - 14 && z <= HOUSE_BOX.z1 + 14;
    // Monument : la balance de la justice au nord de la maison, sur un bassin (avant les allées qui le traversent).
    if (!nearHouse && this.monument(x, z, col)) return;
    if (!nearHouse && (Math.abs(x) <= 2 || Math.abs(z) <= 2)) { col(GROUND, BLOCK.MARBRE_BLANC); this.parkLamp(x, z, col); return; }

    // Route OpenStreetMap (rue de la parcelle), en asphalte.
    for (const r of ROADS) {
      const d = distToLine(x + 0.5, z + 0.5, r.line);
      if (d <= r.width / 2) { col(GROUND, d < 0.5 ? BLOCK.MARQUAGE_ROUTE : BLOCK.ASPHALTE); return; }
    }
    if (nearHouse) { this.houseColumn(x, z, col); return; }

    // Arbres (bouleaux au feuillage clair) sur une grille irrégulière, massifs de lyrette entre eux.
    this.parkLyrette(x, z, col);
    this.parkTree(x, z, col);
  }

  parkLamp(x, z, col) {
    if (Math.abs(x) === 2 && Math.abs(z) % 12 === 0 || Math.abs(z) === 2 && Math.abs(x) % 12 === 0) {
      for (let y = GROUND + 1; y <= GROUND + 3; y++) col(y, BLOCK.BARREAUX_FER);
      col(GROUND + 4, BLOCK.LAMPADAIRE);
    }
  }

  /** Massifs de lyrette : une tige qui monte, des bras qui partent et remontent, fleurs (souvent fanées) au bout. */
  parkLyrette(x, z, col) {
    const G = 13;
    const gx = Math.floor(x / G), gz = Math.floor(z / G);
    for (let ax = gx - 1; ax <= gx + 1; ax++) for (let az = gz - 1; az <= gz + 1; az++) {
      if (hash2D(ax, az, this.seed + 31) > 0.3) continue;
      const tx = ax * G + 3 + Math.floor(hash2D(ax, az, this.seed + 32) * 7), tz = az * G + 3 + Math.floor(hash2D(ax, az, this.seed + 33) * 7);
      if (Math.max(Math.abs(tx), Math.abs(tz)) > PARK - 10 || Math.abs(tx) <= 4 || Math.abs(tz) <= 4 || Math.hypot(tx, tz + 60) < 16) continue;
      const key = `${ax},${az}`;
      let cells = this.bushes?.get(key);
      if (!cells) {
        this.bushes ??= new Map();
        if (this.bushes.size > 512) this.bushes.clear();
        cells = lyretteBush(hash2D(ax, az, this.seed + 34));
        this.bushes.set(key, cells);
      }
      for (const c of cells) if (tx + c.dx === x && tz + c.dz === z) col(GROUND + 1 + c.dy, c.flower === undefined ? BLOCK.PLANTE_LYRETTE : withState(BLOCK.FLEUR_LYRETTE, { age: c.flower }));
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
    if (Math.abs(dx) === 8 && Math.abs(dz) === 8) {
      // Piliers d'obsidienne sortant du bassin, coiffés d'un cristal d'Élise (il soigne le Grand Contentieux).
      for (let y = GROUND; y <= GROUND + 4; y++) col(y, BLOCK.OBSIDIENNE);
      col(GROUND + 5, BLOCK.CRISTAL_ELISE);
      return true;
    }
    if (d > 5.5) { col(GROUND, BLOCK.EAU); return true; }
    col(GROUND, BLOCK.MARBRE_BLANC);
    if (d <= 3.5) col(GROUND + 1, BLOCK.MARBRE_VERT);
    if (d <= 2.5) col(GROUND + 2, BLOCK.MARBRE_BLANC);
    // Barre du tribunal au pied de la balance, côté sud (face à l'arrivée) : on y pose le Recueil du droit.
    if (dz === 3 && Math.abs(dx) <= 1) col(GROUND + 2, BLOCK.BARRE_TRIBUNAL);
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
      const lx = ((x % CELL) + CELL) % CELL, lz = ((z % CELL) + CELL) % CELL;
      streetColumn(x, z, lx, lz, col, GROUND);
      return;
    }
    const { lx, lz, size } = plot;
    if (lx < WALK || lz < WALK || lx >= size - WALK || lz >= size - WALK) {
      sidewalkColumn(this, plot, x, z, col, GROUND);
      return;
    }
    col(GROUND, BLOCK.TROTTOIR);
    if (plot.landmark) this.landmarkColumn(plot, x, z, col);
    else blockColumn(this, plot, x, z, col, GROUND);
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
    if (lz <= front - 6) this.archiveColumn(plot, lx, lz, x, z, col);
    for (let y = GROUND + 1; y <= base; y++) col(y, BLOCK.MARBRE_BLANC);
    const colonnade = lz <= front - 3 && lz >= front - 5;
    const hallTop = base + 14;
    const mid = (a + bnd) / 2, half = (bnd - a) / 2;
    if (colonnade) {
      if ((lx - a) % 3 === 1) for (let y = base + 1; y <= hallTop; y++) col(y, BLOCK.MARBRE_BLANC);
    } else {
      const edge = lx === a || lx === bnd || lz === a || lz === front - 6;
      // Grande porte au milieu de la façade, sous la colonnade.
      const door = lz === front - 6 && Math.abs(lx - mid) < 2.5;
      for (let y = base + 1; y <= hallTop; y++) {
        if (door && y <= base + 5) continue;
        if (edge) col(y, (y - base) % 5 === 3 && (lx + lz) % 3 === 0 ? BLOCK.VERRE_VERT_CLAIR : BLOCK.MARBRE_BLANC);
      }
      if (!edge) this.courtroom(lx, lz, mid, base, hallTop, col);
    }
    // Entablement et fronton triangulaire en marbre vert.
    // Entablement plein au-dessus des colonnes : il porte l'inscription, bien visible.
    const frieze = hallTop + 13;
    for (let y = hallTop + 1; y <= frieze; y++) col(y, y === hallTop + 1 || y === frieze ? BLOCK.MARBRE_VERT : BLOCK.MARBRE_BLANC);
    // Plafonniers de la salle d'audience, encastrés sous l'entablement.
    if (lz > a && lz < front - 6 && lx > a && lx < bnd && (lx - a) % 6 === 3 && (lz - a) % 6 === 3) col(hallTop + 1, BLOCK.LAMPADAIRE);
    const roofH = Math.max(0, Math.round((half - Math.abs(lx - mid)) / 2));
    for (let y = frieze + 1; y <= frieze + roofH; y++) col(y, lz === front - 3 ? BLOCK.MARBRE_BLANC : BLOCK.MARBRE_VERT);
    // Inscription dorée sur l'entablement (face sud), centrée.
    if (lz === front - 3) this.inscription(L.lines, lx, mid, frieze - 1, col);
  }

  /**
   * Salle d'audience (intérieur du palais, coordonnées locales de la parcelle) : allée de tapis rouge,
   * estrade et pupitre du juge au nord, barre du tribunal, bancs du public, rayonnages le long des murs,
   * coffre du greffe, et l'escalier qui descend aux archives le long du mur est.
   */
  courtroom(lx, lz, mid, base, hallTop, col) {
    const y1 = base + 1;
    if (this.stairColumn(lx, lz, base, col)) return;
    // Garde-corps de la trémie de l'escalier.
    if ((lx === STAIR.x0 - 1 && lz >= STAIR.z0 && lz <= STAIR.z1 + 1) || (lz === STAIR.z1 + 1 && lx >= STAIR.x0 && lx <= STAIR.x1)) {
      col(y1, BLOCK.BARREAUX_FER);
      return;
    }
    if (Math.abs(lx - mid) < 2.5 && lz >= 18) { col(y1, BLOCK.TAPIS_ROUGE); return; }
    if (lz >= 8 && lz <= 12 && lx >= 14 && lx <= 39) {
      col(y1, BLOCK.MARBRE_VERT);                                          // estrade
      if (lz === 8 && Math.abs(lx - mid) < 1) for (let y = y1 + 1; y <= y1 + 3; y++) col(y, BLOCK.PLANCHES_CHENE_NOIR); // fauteuil
      return;
    }
    if (lz === 13 && lx >= 16 && lx <= 37) { col(y1, BLOCK.PLANCHES_CHENE_NOIR); col(y1 + 1, BLOCK.PLANCHES_CHENE_NOIR); return; }
    if (lz === 17 && Math.abs(lx - mid) < 1) { col(y1, BLOCK.BARRE_TRIBUNAL); return; }
    if ((lz - 24) % 3 === 0 && lz >= 24 && lz <= 36 && ((lx >= 10 && lx <= 22) || (lx >= 31 && lx <= 39))) { col(y1, BLOCK.DALLE_CHENE_NOIR); return; }
    if ((lx === 7 || lx === 46) && lz >= 14 && lz <= 38 && lz % 6 !== 2) { for (let y = y1; y <= y1 + 3; y++) col(y, BLOCK.BIBLIOTHEQUE); return; }
    if (lx === COURT_CHEST.lx && lz === COURT_CHEST.lz) col(y1, BLOCK.COFFRE);
  }

  /** Marche de l'escalier des archives en (lx, lz) : pleine sous la marche, vide au-dessus. */
  stairColumn(lx, lz, base, col) {
    if (lx < STAIR.x0 || lx > STAIR.x1 || lz < STAIR.z0 || lz > STAIR.z1) return false;
    const step = base - (lz - STAIR.z0 + 1);
    for (let y = ARCHIVE_FLOOR; y <= base; y++) col(y, y <= step ? BLOCK.BRIQUES_ARDOISOMBRE : 0);
    return true;
  }

  /**
   * Archives souterraines sous le palais (sol à ARCHIVE_FLOOR, 5 blocs de haut) : murs de briques
   * d'ardoisombre semés d'équitine, rangées de bibliothèques percées d'allées, toiles dans les coins,
   * trois coffres d'archives et la salle des scellés (marbre vert et barreaux) au centre.
   */
  archiveColumn(plot, lx, lz, x, z, col) {
    const F = ARCHIVE_FLOOR, top = F + 6;
    const a = 6, b = 47;
    const wall = lx === a || lx === b || lz === a || lz === b - 6;
    const ore = (y, s) => hash3(x, y, z, this.seed + s) < 0.05;
    if (wall) {
      for (let y = F; y <= top; y++) col(y, y > F && y < top && ore(y, 510) ? BLOCK.MINERAI_EQUITINE : BLOCK.BRIQUES_ARDOISOMBRE);
      return;
    }
    col(F, BLOCK.PLANCHES_EPICEA);
    col(top, ore(top, 511) ? BLOCK.MINERAI_EQUITINE : BLOCK.BRIQUES_ARDOISOMBRE);
    for (let y = F + 1; y < top; y++) col(y, 0);
    // L'escalier et son palier restent dégagés.
    if (lx >= STAIR.x0 - 1 && lx <= STAIR.x1 + 1 && lz >= STAIR.z0 && lz <= STAIR.z1 + 3) {
      if (lx === STAIR.x0 && lz === STAIR.z1 + 3) col(F + 1, BLOCK.LANTERNE);
      return;
    }
    const V = VAULT;
    if (lx >= V.x0 && lx <= V.x1 && lz >= V.z0 && lz <= V.z1) {
      const vEdge = lx === V.x0 || lx === V.x1 || lz === V.z0 || lz === V.z1;
      if (!vEdge) {
        col(F, BLOCK.MARBRE_BLANC);
        if (lx === V.chest.lx && lz === V.chest.lz) col(F + 1, BLOCK.COFFRE);
        return;
      }
      const door = lz === V.z1 && (lx === V.door || lx === V.door + 1);
      for (let y = F + 1; y < top; y++) {
        if (door && y <= F + 3) continue;
        col(y, (y === F + 2 || y === F + 3) && (lx + lz) % 2 === 0 ? BLOCK.BARREAUX_FER : BLOCK.MARBRE_VERT);
      }
      return;
    }
    for (const c of ARCHIVE_CHESTS) if (lx === c.lx && lz === c.lz) { col(F + 1, BLOCK.COFFRE); return; }
    // Rangées de rayonnages (une toutes les 4 cases), percées d'allées décalées d'une rangée à l'autre.
    const shelf = (lz - a) % 4 === 0 && lx > a + 1 && lx < b - 1
      && !(lx >= V.x0 - 1 && lx <= V.x1 + 1 && lz >= V.z0 - 1 && lz <= V.z1 + 1);
    if (shelf) {
      const off = Math.floor(hash2D(plot.gx * 31 + lz, plot.gz, this.seed + 512) * 9);
      if ((lx + off) % 9 > 1) for (let y = F + 1; y <= F + 4; y++) col(y, BLOCK.BIBLIOTHEQUE);
      return;
    }
    if (hash3(x, top - 1, z, this.seed + 513) < 0.035) col(top - 1, BLOCK.TOILE);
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
