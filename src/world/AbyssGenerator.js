// Dimension « Άβυσσος » (les Abysses) : un océan sans fond et sans surface. L'eau monte jusqu'au plafond
// du monde ; il n'y a ni ciel ni air, sauf dans la Cloche d'arrivée.
//
// Zones (bruits à grande échelle, fonctions pures de (x, z) et de la seed) :
//   - plaine des Abysses : sable gris, herbiers, évents à bulles (on y reprend son souffle) ;
//   - forêts de coraux lumineux : récifs, coraux géants en arbres (cyan, magenta, or), varech qui luit,
//     bénitiers géants (perle abyssale) ;
//   - volcans sous-marins : cônes de basalte en coussins, cratère de magma, cheminées hydrothermales ;
//   - eaux noires : la plaine abyssale, très bas (Y ≈ −30), vase noire, squelettes géants, rares cristaux ;
//   - cités englouties : grille de 256 blocs, une cité par case ou presque (avenues, tours, coupoles, maisons,
//     places à obélisque, et au centre un temple colossal à colonnade) ; métal englouti dans leurs fondations ;
//   - ruines des sirènes : cercle de colonnes autour d'une fosse hérissée d'oursins, un coffre au fond ;
//   - grottes immenses sous le fond (cristaux des profondeurs aux voûtes, varech lumineux au sol) ;
//   - au nord, la Fosse du Léviathan : amphithéâtre en gradins jusqu'à Y = −44, huit piliers brisés et
//     l'autel abyssal où l'on souffle la conque du Léviathan. Un chemin de lanternes y mène depuis la Cloche.
//
// Chaque chunk n'écrit que sa partie : les décors (arbres de corail, cheminées, squelettes, ruines) sont des
// « tampons » calculés une fois par décor et gardés en cache, les cités sont décrites colonne par colonne.
import { SimplexNoise, hash2D } from './noise.js';
import { BLOCK, withState } from './blocks.js';
import { CHUNK_SIZE as S, MIN_Y, MAX_Y, blockIndex } from './constants.js';

export const FLOOR = 40;                 // fond moyen de la plaine
export const CLOCHE_Y = 44;              // plancher (intérieur) de la Cloche d'arrivée
export const CLOCHE_R = 8;               // rayon de la coupole de verre
/** Portail d'arrivée : centre de l'intérieur du cadre au sol, dans la Cloche. */
export const ARRIVAL_PORTAL = { x: 0, y: CLOCHE_Y, z: 0 };
export const FOSSE = { x: 0, z: -400, y: -44, r: 36, R: 112 };
/** Autel abyssal, au centre de la Fosse : on y souffle la conque du Léviathan. */
export const AUTEL = { x: FOSSE.x, y: FOSSE.y + 4, z: FOSSE.z };
export const CITY_Y = 38;                // sol des cités englouties
const CITY_CELL = 256;
const DEEP_Y = -30;                      // fond des eaux noires
const GRID_TOP = 136;                    // plus haut sommet possible (volcans) : pas de grotte au-dessus

export const ABYSS_BIOME_NAMES_FR = {
  abysses_cloche: 'La Cloche',
  abysses_plaine: 'Plaine des Abysses',
  abysses_coraux: 'Forêt de coraux lumineux',
  abysses_volcans: 'Volcans sous-marins',
  abysses_noir: 'Eaux noires',
  abysses_cite: 'Cité engloutie',
  abysses_grottes: 'Grottes immenses',
  abysses_fosse: 'Fosse du Léviathan',
  abysses_ruines: 'Ruines des sirènes',
};

/** Butin des coffres d'Άβυσσος (format de LOOT_TABLES). */
export const ABYSS_LOOT_TABLES = {
  cloche_abysses: {
    rolls: [3, 4],
    always: [{ item: 'lanterne_profondeurs', count: [4, 4] }],
    entries: [
      { item: 'pain', count: [2, 5], weight: 12 }, { item: 'morue_cuite', count: [2, 4], weight: 10 },
      { item: 'cristal_profondeurs', count: [1, 2], weight: 6 }, { item: 'algues', count: [2, 6], weight: 6 },
    ],
  },
  cite_engloutie: {
    rolls: [3, 6],
    entries: [
      { item: 'lingot_englouti', count: [1, 3], weight: 14 }, { item: 'metal_englouti_brut', count: [2, 5], weight: 14 },
      { item: 'cristal_profondeurs', count: [1, 3], weight: 10 }, { item: 'lingot_or', count: [2, 5], weight: 10 },
      { item: 'emeraude', count: [1, 4], weight: 8 }, { item: 'diamant', count: [1, 2], weight: 4 },
      { item: 'coquille_nautile', count: [1, 2], weight: 6 }, { item: 'glaive_englouti', count: [1, 1], weight: 1 },
      { item: 'perle_abyssale', count: [1, 1], weight: 2 },
    ],
  },
  temple_englouti: {
    rolls: [5, 8],
    always: [{ item: 'perle_abyssale', count: [1, 1] }],
    entries: [
      { item: 'lingot_englouti', count: [2, 6], weight: 14 }, { item: 'cristal_profondeurs', count: [2, 5], weight: 12 },
      { item: 'diamant', count: [1, 3], weight: 8 }, { item: 'lingot_or', count: [3, 7], weight: 10 },
      { item: 'lance_engloutie', count: [1, 1], weight: 2 }, { item: 'hache_engloutie', count: [1, 1], weight: 2 },
      { item: 'pomme_doree', count: [1, 1], weight: 3 }, { item: 'coquille_nautile', count: [1, 3], weight: 6 },
    ],
  },
  ruine_sirenes: {
    rolls: [3, 5],
    entries: [
      { item: 'perle_abyssale', count: [1, 1], weight: 6 }, { item: 'cristal_profondeurs', count: [1, 4], weight: 12 },
      { item: 'lingot_englouti', count: [1, 3], weight: 10 }, { item: 'lingot_or', count: [2, 6], weight: 10 },
      { item: 'emeraude', count: [2, 6], weight: 10 }, { item: 'pomme_doree', count: [1, 1], weight: 3 },
      { item: 'coquille_nautile', count: [1, 2], weight: 6 },
    ],
  },
};

const clamp01 = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => t * t * (3 - 2 * t);
const sstep = (a, b, v) => smooth(clamp01((v - a) / (b - a)));
const key2 = (dx, dz) => (dx + 1024) * 4096 + (dz + 1024);

/** Hash entier déterministe de (x, y, z) → [0, 1). */
function hash3(x, y, z, seed) {
  let h = (x * 374761393 + y * 1103515245 + z * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * Tampon d'un décor : liste de blocs par colonne, en coordonnées absolues.
 * put(x, y, z, id) ; at(x, z) → [y0, id0, y1, id1…] ou undefined.
 */
class Stamp {
  constructor(ox, oz) { this.ox = ox; this.oz = oz; this.cols = new Map(); }
  put(x, y, z, id) {
    const k = key2(x - this.ox, z - this.oz);
    let c = this.cols.get(k);
    if (!c) this.cols.set(k, (c = []));
    c.push(y, id);
  }
  at(x, z) { return this.cols.get(key2(x - this.ox, z - this.oz)); }
}

/** Décors posés sur une grille : [taille de case, portée (blocs) autour du centre]. */
const GRIDS = {
  arbre: [17, 9], cheminee: [13, 2], squelette: [72, 14], ruine: [176, 14], spire: [41, 4], benitier: [23, 1], lanterne: [24, 1],
};

export class AbyssGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.dimension = 'abysses';
    this.n = new SimplexNoise(this.seed ^ 0xab155);
    this.n2 = new SimplexNoise(this.seed ^ 0x5ea5ea);
    this.cave = new SimplexNoise(this.seed ^ 0xca7e);
    this.cave2 = new SimplexNoise(this.seed ^ 0x2ca7e);
    this.stamps = new Map();
    this.cities = new Map();
    this.ruins = new Map();
    this.structures = { chestsInChunk: (cx, cz) => this.chestsInChunk(cx, cz) };
  }

  // --- Zones --------------------------------------------------------------------------------------

  /** Poids des zones en (x, z) : { deep, coral, volc } entre 0 et 1. */
  zones(x, z) {
    const r0 = Math.hypot(x, z);
    const calm = sstep(60, 150, r0);                     // autour de la Cloche : plaine et jardin de corail
    const dn = this.n.noise2D(x / 520, z / 520) * 0.75 + this.n.noise2D(x / 170, z / 170) * 0.25;
    const tn = this.n2.noise2D(x / 330, z / 330) * 0.8 + this.n2.noise2D(x / 97, z / 97) * 0.2;
    let deep = sstep(-0.3, -0.5, dn) * calm;
    let coral = sstep(0.12, 0.3, tn);
    let volc = sstep(-0.22, -0.4, tn) * calm;
    // Jardin de corail autour de la Cloche.
    coral = Math.max(coral, 1 - sstep(40, 90, r0));
    // Près de la Fosse : eaux noires.
    const df = Math.hypot(x - FOSSE.x, z - FOSSE.z);
    deep = Math.max(deep, 1 - sstep(FOSSE.R, FOSSE.R + 90, df));
    coral *= 1 - deep; volc *= 1 - deep;
    return { deep, coral, volc };
  }

  // --- Cités englouties ---------------------------------------------------------------------------

  /** Cité de la case (gx, gz) : { cx, cz, half, seed } ou null (mémorisé). */
  cityOf(gx, gz) {
    const k = gx * 100003 + gz;
    let c = this.cities.get(k);
    if (c !== undefined) return c;
    c = null;
    const h = hash2D(gx, gz, this.seed + 4111);
    if (h < 0.62) {
      const cx = gx * CITY_CELL + 128 + Math.round((hash2D(gx, gz, this.seed + 4112) - 0.5) * 70);
      const cz = gz * CITY_CELL + 128 + Math.round((hash2D(gx, gz, this.seed + 4113) - 0.5) * 70);
      const half = 56 + Math.floor(hash2D(gx, gz, this.seed + 4114) * 26);
      const zz = this.zones(cx, cz);
      const farCloche = Math.hypot(cx, cz) > 170, farFosse = Math.hypot(cx - FOSSE.x, cz - FOSSE.z) > FOSSE.R + half + 60;
      if (farCloche && farFosse && zz.deep < 0.3 && zz.volc < 0.4) c = { cx, cz, half, seed: Math.floor(h * 1e6) };
    }
    if (this.cities.size > 4096) this.cities.clear();
    this.cities.set(k, c);
    return c;
  }

  /** Cité qui couvre (x, z) (marge comprise), ou null. */
  cityAt(x, z, margin = 0) {
    const gx = Math.floor(x / CITY_CELL), gz = Math.floor(z / CITY_CELL);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const c = this.cityOf(gx + i, gz + j);
      if (c && Math.abs(x - c.cx) <= c.half + margin && Math.abs(z - c.cz) <= c.half + margin) return c;
    }
    return null;
  }

  // --- Relief -------------------------------------------------------------------------------------

  /** Cônes volcaniques : hauteur ajoutée en (x, z) et { crater } si dans un cratère. */
  volcano(x, z, out) {
    const CELL = 112;
    const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL);
    let best = 0, crater = false, rim = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const a = gx + i, b = gz + j;
      if (hash2D(a, b, this.seed + 701) > 0.55) continue;
      const vx = a * CELL + 20 + Math.floor(hash2D(a, b, this.seed + 702) * (CELL - 40));
      const vz = b * CELL + 20 + Math.floor(hash2D(a, b, this.seed + 703) * (CELL - 40));
      const R = 30 + hash2D(a, b, this.seed + 704) * 16, H = 34 + hash2D(a, b, this.seed + 705) * 36;
      const d = Math.hypot(x - vx, z - vz) + this.n.noise2D(x / 9, z / 9) * 2.5;
      if (d >= R) continue;
      const w = this.zones(vx, vz).volc;
      if (w < 0.35) continue;
      let hh = H * Math.pow(1 - d / R, 1.35) * Math.min(1, w * 1.4);
      const rc = 4.5 + H / 14;
      if (d < rc) { hh = H * Math.pow(1 - rc / R, 1.35) * Math.min(1, w * 1.4) - (rc - d) * 1.4 - 2; if (hh > best) crater = true; }
      if (hh > best) { best = hh; rim = H; }
    }
    if (out) { out.crater = crater; out.rim = rim; }
    return best;
  }

  /** Dessus du fond naturel (dernier bloc plein) en (x, z), avant les grottes. */
  getHeight(x, z) {
    const zz = this.zones(x, z);
    const dune = this.n.noise2D(x / 46, z / 46) * 3 + this.n2.noise2D(x / 13, z / 13) * 1;
    let h = FLOOR + dune;
    // Récif : bosses de corail.
    const reef = 45 + Math.abs(this.n2.noise2D(x / 31, z / 31)) * 7 + this.n.noise2D(x / 9, z / 9) * 1.2;
    h += (reef - h) * zz.coral;
    // Volcans : plateau un peu plus bas, cônes.
    const vbase = 35 + this.n.noise2D(x / 60, z / 60) * 3;
    h += (vbase - h) * zz.volc;
    if (zz.volc > 0.01) h += this.volcano(x, z);
    // Eaux noires : la plaine abyssale.
    const deep = DEEP_Y + this.n2.noise2D(x / 70, z / 70) * 4 + this.n.noise2D(x / 17, z / 17) * 1.5;
    h += (deep - h) * smooth(zz.deep);
    // Cités : sol plat.
    const city = this.cityAt(x, z, 16);
    if (city) {
      const e = Math.max(Math.abs(x - city.cx), Math.abs(z - city.cz)) - city.half;
      const k = 1 - sstep(0, 16, e);
      h += (CITY_Y - 1 - h) * k;
    }
    // La Cloche : un plateau calme.
    const r0 = Math.hypot(x, z);
    if (r0 < 48) h += (CLOCHE_Y - 5 - h) * (1 - sstep(24, 48, r0));
    // La Fosse : gradins jusqu'au fond.
    const df = Math.hypot(x - FOSSE.x, z - FOSSE.z);
    if (df < FOSSE.R + 76) {
      if (df < FOSSE.R) h = FOSSE.y;
      else {
        const t = (df - FOSSE.R) / 76;
        const terr = FOSSE.y + Math.floor((h - FOSSE.y) * Math.pow(t, 0.85) / 7) * 7;
        h = terr + (h - terr) * sstep(0.85, 1, t);
      }
    }
    return Math.round(h);
  }

  getBiome(x, z) {
    if (Math.hypot(x, z) < 46) return 'abysses_cloche';
    if (Math.hypot(x - FOSSE.x, z - FOSSE.z) < FOSSE.R + 76) return 'abysses_fosse';
    if (this.cityAt(x, z)) return 'abysses_cite';
    if (this.ruinNear(x, z, 16)) return 'abysses_ruines';
    const zz = this.zones(x, z);
    if (zz.deep > 0.5) return 'abysses_noir';
    if (zz.volc > 0.5) return 'abysses_volcans';
    if (zz.coral > 0.5) return 'abysses_coraux';
    return 'abysses_plaine';
  }

  getBiome3D(x, y, z) {
    if (y < this.getHeight(x, z) - 4 && this.isCave(x, y, z)) return 'abysses_grottes';
    return this.getBiome(x, z);
  }

  // --- Grottes ------------------------------------------------------------------------------------

  /** Densité de grotte (> 0 : eau) ; immenses salles là où le masque le permet. */
  caveValue(x, y, z) {
    const big = 0.5 + 0.5 * this.n.noise2D(x / 240 + 31, z / 240 - 17);
    const a = this.cave.noise3D(x / 62, y / 30, z / 62);
    const b = this.cave2.noise3D(x / 24, y / 18, z / 24);
    const cheese = a * 0.85 + b * 0.15 - (0.62 - big * 0.22);
    // Tunnels (« spaghetti ») qui relient les salles.
    const t = Math.abs(this.cave2.noise3D(x / 41 + 9, y / 26, z / 41)) + Math.abs(this.cave.noise3D(x / 41, y / 26 + 4, z / 41 - 7));
    return Math.max(cheese, 0.075 - t);
  }

  /** Grille de densité des grottes du chunk : tous les 4 blocs à l'horizontale, 8 à la verticale. */
  caveGrid(cx, cz) {
    const NY = Math.ceil((GRID_TOP - MIN_Y) / 8) + 1;
    const g = (this.grid ??= new Float32Array(5 * 5 * NY));
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
      const x = cx * S + i * 4, z = cz * S + j * 4;
      for (let k = 0; k < NY; k++) g[(i * 5 + j) * NY + k] = this.caveValue(x, MIN_Y + k * 8, z);
    }
    this.gridNY = NY;
  }

  /** Densité interpolée dans la grille du chunk (lx, lz locaux). */
  caveAt(lx, y, lz) {
    if (y >= GRID_TOP) return -1;
    const NY = this.gridNY, g = this.grid;
    const fx = lx / 4, fz = lz / 4, fy = (y - MIN_Y) / 8;
    const i = fx < 4 ? Math.floor(fx) : 3, j = fz < 4 ? Math.floor(fz) : 3, k = Math.min(NY - 2, Math.floor(fy));
    const u = fx - i, v = fz - j, w = fy - k;
    const a = (i * 5 + j) * NY + k, b = a + 5 * NY, c = a + NY, d = b + NY;
    const l00 = g[a] + (g[a + 1] - g[a]) * w, l10 = g[b] + (g[b + 1] - g[b]) * w;
    const l01 = g[c] + (g[c + 1] - g[c]) * w, l11 = g[d] + (g[d + 1] - g[d]) * w;
    const x0 = l00 + (l10 - l00) * u, x1 = l01 + (l11 - l01) * u;
    return x0 + (x1 - x0) * v;
  }

  isCave(x, y, z) {
    if (y <= MIN_Y + 4) return false;
    return this.caveValue(x, y, z) > 0;
  }

  // --- Coffres ------------------------------------------------------------------------------------

  chestsInChunk(cx, cz) {
    const out = [];
    const x0 = cx * S, z0 = cz * S, inside = (x, z) => x >= x0 && x < x0 + S && z >= z0 && z < z0 + S;
    if (inside(0, -5)) out.push({ x: 0, y: CLOCHE_Y, z: -5, loot: 'cloche_abysses', structure: 'cloche_abysses' });
    // Cités : coffre du temple et un coffre au pied de chaque tour.
    const gx0 = Math.floor((x0 - 128) / CITY_CELL), gz0 = Math.floor((z0 - 128) / CITY_CELL);
    for (let i = gx0 - 1; i <= gx0 + 1; i++) for (let j = gz0 - 1; j <= gz0 + 1; j++) {
      const c = this.cityOf(i, j);
      if (!c) continue;
      if (inside(c.cx, c.cz)) out.push({ x: c.cx, y: CITY_Y + 4, z: c.cz, loot: 'temple_englouti', structure: 'cite_engloutie' });
      for (const lot of this.cityLots(c)) {
        if (lot.type !== 'tour' || !inside(lot.x, lot.z)) continue;
        out.push({ x: lot.x, y: CITY_Y + 1, z: lot.z, loot: 'cite_engloutie', structure: 'cite_engloutie' });
      }
    }
    // Ruines des sirènes.
    const [rc] = GRIDS.ruine;
    for (let i = Math.floor(x0 / rc) - 1; i <= Math.floor(x0 / rc) + 1; i++) for (let j = Math.floor(z0 / rc) - 1; j <= Math.floor(z0 / rc) + 1; j++) {
      const f = this.ruinOf(i, j);
      if (f && inside(f.x, f.z)) out.push({ x: f.x, y: f.y - 2, z: f.z, loot: 'ruine_sirenes', structure: 'ruine_sirenes' });
    }
    return out;
  }

  // --- Génération ---------------------------------------------------------------------------------

  fillChunk(cx, cz, data) {
    const water = BLOCK.EAU;
    this.caveGrid(cx, cz);
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = cx * S + lx, z = cz * S + lz;
        this.lx = lx; this.lz = lz;
        const base = blockIndex(lx, MIN_Y, lz);
        const col = (y, id) => { if (y >= MIN_Y && y <= MAX_Y) data[base + y - MIN_Y] = id; };
        const get = (y) => (y >= MIN_Y && y <= MAX_Y ? data[base + y - MIN_Y] : BLOCK.AIR);
        for (let y = MIN_Y; y <= MAX_Y; y++) data[base + y - MIN_Y] = water;
        this.column(x, z, col, get);
      }
    }
  }

  column(x, z, col, get) {
    const h = this.getHeight(x, z);
    const zz = this.zones(x, z);
    const seed = this.seed;
    const city = this.cityAt(x, z);
    const df = Math.hypot(x - FOSSE.x, z - FOSSE.z);
    const inFosse = df < FOSSE.R + 76;
    // Matières : dessus, sous-couche.
    let top = BLOCK.SABLE_ABYSSAL, sub = BLOCK.SABLE_ABYSSAL, subDepth = 3;
    if (zz.volc > 0.5) { top = BLOCK.BASALTE_COUSSIN; sub = BLOCK.BASALTE_COUSSIN; subDepth = 6; }
    if (zz.deep > 0.5 || inFosse) { top = BLOCK.VASE_NOIRE; sub = BLOCK.VASE_NOIRE; subDepth = 4; }
    if (zz.coral > 0.6 && hash2D(x, z, seed + 31) < 0.12) top = [BLOCK.BLOC_CORAIL_CERVEAU, BLOCK.BLOC_CORAIL_TUBULAIRE, BLOCK.BLOC_CORAIL_CORNE][Math.floor(hash2D(x, z, seed + 32) * 3)];
    if (city) { top = BLOCK.PIERRE_ENGLOUTIE; sub = BLOCK.ROCHE_ABYSSALE; }
    // Roche, grottes.
    col(MIN_Y, BLOCK.ROCHE_MERE);
    for (let y = MIN_Y + 1; y <= MIN_Y + 3; y++) col(y, hash2D(x * 7 + y, z, seed) < (MIN_Y + 4 - y) / 4 ? BLOCK.ROCHE_MERE : BLOCK.ROCHE_ABYSSALE);
    const crust = inFosse || city ? 6 : 3;
    // Grottes : densité lue dans la grille du chunk (4 × 8 × 4 blocs), interpolée.
    const caveTop = h - crust;
    const step = 4;
    for (let y0 = MIN_Y + 4; y0 <= h; y0 += step) {
      for (let k = 0; k < step && y0 + k <= h; k++) {
        const y = y0 + k;
        const c = this.caveAt(this.lx, y, this.lz);
        const surface = y > h - subDepth;
        let id = surface ? (y === h ? top : sub) : BLOCK.ROCHE_ABYSSALE;
        if (!surface) id = this.oreAt(x, y, z, city) || id;
        // Une entrée de grotte perce parfois le fond.
        const breach = y > caveTop && hash2D(Math.floor(x / 9), Math.floor(z / 9), seed + 51) < 0.08 && !city && !inFosse && Math.hypot(x, z) > 60;
        if (c > 0 && (y <= caveTop || breach)) id = BLOCK.EAU;
        col(y, id);
      }
    }
    // Décors des grottes : cristaux aux voûtes, varech lumineux au sol.
    for (let y = MIN_Y + 5; y < h - 1; y++) {
      if (get(y) !== BLOCK.EAU) continue;
      const below = get(y - 1), above = get(y + 1);
      const v = hash3(x, y, z, seed + 61);
      if (above === BLOCK.ROCHE_ABYSSALE && v < 0.05) col(y + 1, BLOCK.AMAS_CRISTAL_PROFONDEURS);
      else if (below === BLOCK.ROCHE_ABYSSALE) {
        if (v < 0.035) for (let k = 0, n = 1 + Math.floor(hash3(x, y, z, seed + 62) * 5); k < n && get(y + k) === BLOCK.EAU; k++) col(y + k, BLOCK.VARECH_LUMINEUX);
        else if (v < 0.045) col(y, BLOCK.CORAIL_LUMINEUX_CYAN);
        else if (v < 0.05) col(y - 1, BLOCK.AMAS_CRISTAL_PROFONDEURS);
      }
    }
    // Le dessus : décor de la zone.
    if (city) this.cityColumn(city, x, z, col, get);
    else if (inFosse) this.fosseColumn(x, z, h, df, col);
    else this.scatter(x, z, h, zz, col, get);
    if (Math.hypot(x, z) < CLOCHE_R + 4) this.clocheColumn(x, z, col);
    this.stamps2(x, z, col, get);
  }

  /** Minerais : métal englouti (surtout sous les cités), cristaux des profondeurs (surtout sous les eaux noires). */
  oreAt(x, y, z, city) {
    const gx = Math.floor(x / 5), gy = Math.floor(y / 5), gz = Math.floor(z / 5);
    const h = hash3(gx, gy, gz, this.seed + 901);
    const metal = city ? (y > CITY_Y - 24 ? 0.07 : 0.025) : y < 20 ? 0.007 : 0.0025;
    if (h < metal) {
      const ox = gx * 5 + 2, oy = gy * 5 + 2, oz = gz * 5 + 2;
      if ((x - ox) ** 2 + (y - oy) ** 2 + (z - oz) ** 2 <= 2.2) return BLOCK.MINERAI_METAL_ENGLOUTI;
    }
    if (h > 0.985 && y < 10) {
      const ox = gx * 5 + 2, oy = gy * 5 + 2, oz = gz * 5 + 2;
      if ((x - ox) ** 2 + (y - oy) ** 2 + (z - oz) ** 2 <= 1.1) return BLOCK.AMAS_CRISTAL_PROFONDEURS;
    }
    return 0;
  }

  /** Petits décors posés sur le fond. */
  scatter(x, z, h, zz, col, get) {
    const v = hash2D(x, z, this.seed + 77);
    const put = (id) => col(h + 1, id);
    if (get(h) === BLOCK.EAU) return;
    if (zz.deep > 0.5) {
      if (v < 0.004) put(BLOCK.AMAS_CRISTAL_PROFONDEURS);
      else if (v < 0.01) put(BLOCK.BLOC_OS);
      return;
    }
    if (zz.volc > 0.5) {
      const vo = {};
      this.volcano(x, z, vo);
      if (vo.crater) { col(h, BLOCK.MAGMA); if (v < 0.25) col(h - 1, BLOCK.MAGMA); if (v < 0.04) put(BLOCK.EVENT_HYDROTHERMAL); return; }
      if (v < 0.03) col(h, BLOCK.MAGMA);
      else if (v < 0.034) put(BLOCK.EVENT_BULLES);
      return;
    }
    if (zz.coral > 0.5) {
      if (v < 0.07) put([BLOCK.CORAIL_LUMINEUX_CYAN, BLOCK.CORAIL_LUMINEUX_MAGENTA, BLOCK.CORAIL_LUMINEUX_OR][Math.floor(v * 1000) % 3]);
      else if (v < 0.13) put([BLOCK.CORAIL_TUBULAIRE, BLOCK.CORAIL_CERVEAU, BLOCK.CORAIL_BULLES, BLOCK.CORAIL_FEU, BLOCK.CORAIL_CORNE, BLOCK.GORGONE_FEU][Math.floor(v * 1000) % 6]);
      else if (v < 0.18) put(BLOCK.ALGUES);
      else if (v < 0.2) for (let k = 1, n = 3 + Math.floor(hash2D(x, z, this.seed + 78) * 9); k <= n; k++) col(h + k, BLOCK.VARECH_LUMINEUX);
      else if (v < 0.202) put(BLOCK.EVENT_BULLES);
      return;
    }
    // Plaine : herbiers, varech, évents à bulles.
    if (v < 0.08) put(BLOCK.ALGUES);
    else if (v < 0.1) {
      const n = 2 + Math.floor(hash2D(x, z, this.seed + 79) * 8);
      for (let k = 1; k <= n; k++) col(h + k, k === n ? BLOCK.VARECH : withState(BLOCK.VARECH, { age: 3 }));
    } else if (v < 0.1035) put(BLOCK.EVENT_BULLES);
    else if (v < 0.106) put(BLOCK.CORAIL_LUMINEUX_CYAN);
  }

  // --- La Cloche d'arrivée ------------------------------------------------------------------------
  // Coupole de verre posée sur un socle de pierre engloutie : de l'air à l'intérieur, le portail au sol au
  // centre, un coffre, quatre lanternes. On en sort par le « puits » (une trappe d'eau dans le plancher, au
  // sud) qui mène à un tunnel ouvert sur le côté du socle : l'eau ne monte pas dans l'air de la Cloche.
  clocheColumn(x, z, col) {
    const r = Math.hypot(x, z), Y = CLOCHE_Y, R = CLOCHE_R;
    if (r > R + 1.5) return;
    // Socle (4 blocs au-dessus du plateau), dalle de mosaïque.
    for (let y = Y - 4; y < Y - 1; y++) col(y, BLOCK.PIERRE_ENGLOUTIE);
    col(Y - 1, r < R - 1.5 ? BLOCK.MOSAIQUE_ENGLOUTIE : BLOCK.PIERRE_ENGLOUTIE);
    // Coupole.
    for (let y = Y; y <= Y + R + 1; y++) {
      const d = Math.hypot(x, y - Y + 1, z);
      if (d <= R - 0.5) col(y, BLOCK.AIR);
      else if (d <= R + 0.6) col(y, BLOCK.VERRE);
    }
    // Puits de sortie (moon pool) et tunnel vers le sud.
    if (x === 0 && z >= 5 && z <= 6) for (let y = Y - 4; y <= Y - 1; y++) col(y, BLOCK.EAU);
    if (x === 0 && z >= 5 && z <= R + 2) { col(Y - 4, BLOCK.EAU); col(Y - 3, BLOCK.EAU); }
    if (Math.abs(x) === 1 && z >= 5 && z <= 6) col(Y - 1, BLOCK.BLOC_METAL_ENGLOUTI); // margelle du puits
    // Cadre du portail au sol, portail (le jeu complète ses états), coffre et lanternes.
    const ring = (Math.abs(x) === 2 && Math.abs(z) <= 1) || (Math.abs(z) === 2 && Math.abs(x) <= 1);
    if (ring) col(Y, BLOCK.CADRE_ABYSSES);
    if (Math.abs(x) <= 1 && Math.abs(z) <= 1) col(Y, BLOCK.PORTAIL_ABYSSES);
    if (x === 0 && z === -5) col(Y, withState(BLOCK.COFFRE, { facing: 's' }));
    if (Math.abs(x) === 4 && Math.abs(z) === 4) col(Y, BLOCK.LANTERNE_PROFONDEURS);
    if (x === 0 && z === 0) col(Y + R - 1, BLOCK.LANTERNE_PROFONDEURS);
  }

  // --- La Fosse du Léviathan ----------------------------------------------------------------------

  fosseColumn(x, z, h, df, col) {
    const F = FOSSE;
    const dx = x - F.x, dz = z - F.z;
    if (df < F.R) {
      col(F.y, df > 28 && df < 30.5 ? BLOCK.MOSAIQUE_ENGLOUTIE : df < 9 ? BLOCK.PIERRE_ENGLOUTIE : BLOCK.VASE_NOIRE);
      // Estrade de l'autel.
      const m = Math.max(Math.abs(dx), Math.abs(dz));
      if (m <= 5) col(F.y + 1, BLOCK.PIERRE_ENGLOUTIE);
      if (m <= 3) col(F.y + 2, BLOCK.BLOC_METAL_ENGLOUTI);
      if (m <= 1) col(F.y + 3, BLOCK.BLOC_METAL_ENGLOUTI);
      if (dx === 0 && dz === 0) col(AUTEL.y, BLOCK.AUTEL_ABYSSAL);
      if (m === 3 && (Math.abs(dx) === 3) && (Math.abs(dz) === 3)) col(F.y + 3, BLOCK.AMAS_CRISTAL_PROFONDEURS);
      // Huit piliers colossaux, brisés à des hauteurs différentes.
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.round(Math.cos(a) * 22), pz = Math.round(Math.sin(a) * 22);
        const d = Math.hypot(dx - px, dz - pz);
        if (d > 3.2) continue;
        const ht = 18 + Math.floor(hash2D(k, 7, this.seed + 5) * 26);
        const broken = hash2D(k, 9, this.seed + 6) < 0.5;
        const top = ht - (broken ? Math.floor(hash2D(dx, dz, this.seed + 7) * 5) : 0);
        for (let y = F.y + 1; y <= F.y + top; y++) col(y, d > 2.4 && (y - F.y) % 9 === 0 ? BLOCK.BLOC_METAL_ENGLOUTI : withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }));
        if (!broken && d < 1.5) col(F.y + top + 1, BLOCK.BLOC_CRISTAL_PROFONDEURS);
      }
    } else if (hash2D(x, z, this.seed + 81) < 0.006) col(h + 1, BLOCK.AMAS_CRISTAL_PROFONDEURS);
  }

  // --- Cités englouties ---------------------------------------------------------------------------
  // Grille de lots de 32 blocs (rues de 8) ; au centre, le Grand Temple. Chaque lot : tour, coupole, maisons,
  // place à obélisque ou jardin de corail. Tout est en ruine : des blocs manquent, des sommets sont tombés.

  /** Lots de la cité : [{ type, x, z, i, j, h }] (mémorisé). */
  cityLots(c) {
    if (c.lots) return c.lots;
    const lots = [];
    const n = Math.floor((c.half * 2) / 32);
    const x0 = c.cx - c.half;
    const z0 = c.cz - c.half;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const lx = x0 + i * 32 + 16, lz = z0 + j * 32 + 16;
      if (Math.abs(lx - c.cx) < 30 && Math.abs(lz - c.cz) < 30) continue; // le temple
      const r = hash2D(i, j, c.seed);
      const type = r < 0.3 ? 'tour' : r < 0.48 ? 'coupole' : r < 0.74 ? 'maisons' : r < 0.88 ? 'place' : 'jardin';
      lots.push({ type, x: lx, z: lz, i, j, h: 24 + Math.floor(hash2D(i, j, c.seed + 1) * 44), r });
    }
    c.lots = lots;
    return lots;
  }

  cityColumn(c, x, z, col, get) {
    const Y = CITY_Y;
    const u = x - c.cx, v = z - c.cz;
    const seed = this.seed;
    // Sol : dalles, mosaïque sur les avenues, sable qui s'y dépose par plaques.
    const lu = ((x - (c.cx - c.half)) % 32 + 32) % 32, lv = ((z - (c.cz - c.half)) % 32 + 32) % 32;
    const street = lu < 4 || lu >= 28 || lv < 4 || lv >= 28;
    const drift = this.n.noise2D(x / 11, z / 11) > 0.45;
    col(Y - 1, drift ? BLOCK.SABLE_ABYSSAL : street && (lu === 1 || lu === 30 || lv === 1 || lv === 30) ? BLOCK.MOSAIQUE_ENGLOUTIE : BLOCK.PIERRE_ENGLOUTIE);
    if (drift && hash2D(x, z, seed + 3) < 0.08) col(Y, BLOCK.ALGUES);
    // Réverbères éteints… sauf quelques cristaux encore vivants, au coin des rues.
    if ((lu === 2 || lu === 29) && (lv === 2 || lv === 29)) {
      for (let y = Y; y < Y + 4; y++) col(y, BLOCK.BLOC_METAL_ENGLOUTI);
      if (hash2D(x, z, seed + 4) < 0.55) col(Y + 4, BLOCK.LANTERNE_PROFONDEURS);
    }
    // Le Grand Temple.
    if (Math.abs(u) < 30 && Math.abs(v) < 30) { this.temple(c, u, v, x, z, col); return; }
    if (street) return;
    const lot = this.cityLots(c).find((l) => Math.abs(x - l.x) < 16 && Math.abs(z - l.z) < 16);
    if (!lot) return;
    const du = x - lot.x, dv = z - lot.z;
    const ruin = (y) => this.n2.noise3D(x / 7, y / 6, z / 7) > 0.55 - (y - Y) * 0.006; // trous et éboulements
    switch (lot.type) {
      case 'tour': {
        const m = Math.max(Math.abs(du), Math.abs(dv));
        if (m > 7) return;
        // Le sommet s'est effondré : il penche d'un côté (hauteur qui varie sur la tour).
        const top = Y + lot.h - Math.floor((du + 8) * (hash2D(lot.i, lot.j, c.seed + 5) - 0.3) * 1.4) - Math.floor(hash2D(x, z, seed + 8) * 3);
        for (let y = Y; y <= top; y++) {
          const level = (y - Y) % 8;
          if (m === 7) {
            const win = level >= 3 && level <= 5 && Math.abs(du) % 4 !== 3 && Math.abs(dv) % 4 !== 3 && m === 7 && (Math.abs(du) < 6 || Math.abs(dv) < 6);
            const door = y < Y + 4 && ((Math.abs(dv) === 7 && Math.abs(du) <= 1) || (Math.abs(du) === 7 && Math.abs(dv) <= 1));
            if (win || door || ruin(y)) continue;
            col(y, level === 0 ? BLOCK.PIERRE_ENGLOUTIE : (Math.abs(du) === 7 && Math.abs(dv) === 7) ? withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }) : BLOCK.BRIQUES_ENGLOUTIES);
          } else if (level === 0 && y > Y && !ruin(y) && !(du <= -4 && du >= -5 && dv <= -4 && dv >= -5)) col(y, BLOCK.PIERRE_ENGLOUTIE); // planchers (trémie dans un coin)
          if (m === 7 && y === top && !ruin(y)) col(y + 1, BLOCK.BLOC_METAL_ENGLOUTI);
        }
        if (du === 0 && dv === 0) { col(Y, BLOCK.PIERRE_ENGLOUTIE); col(Y + 1, withState(BLOCK.COFFRE, { facing: 's' })); }
        return;
      }
      case 'coupole': {
        const R = 10;
        const d2 = Math.hypot(du, dv);
        if (d2 > R + 0.5) return;
        const drum = 5;
        for (let y = Y; y <= Y + drum + R; y++) {
          let wall;
          if (y < Y + drum) wall = d2 > R - 1 && d2 <= R + 0.5 && !(Math.abs(du) <= 1 && y < Y + 4) && !(y === Y + 2 && Math.abs(dv) % 4 === 0);
          else {
            const d = Math.hypot(du, (y - Y - drum) * 1.05, dv);
            wall = d > R - 1 && d <= R + 0.4 && !(d2 < 2.5);
          }
          if (wall && !ruin(y)) col(y, y < Y + drum ? withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }) : (y + du + dv) % 5 === 0 ? BLOCK.BLOC_METAL_ENGLOUTI : BLOCK.PIERRE_ENGLOUTIE);
        }
        if (d2 < 2) col(Y, BLOCK.BLOC_CRISTAL_PROFONDEURS);
        return;
      }
      case 'maisons': {
        // Quatre maisons de 10 × 10 autour d'une cour.
        const hx = du >= 0 ? du - 3 : du + 3, hz = dv >= 0 ? dv - 3 : dv + 3;
        const q = (du >= 0 ? 1 : 0) + (dv >= 0 ? 2 : 0);
        if (Math.abs(du) < 2 || Math.abs(dv) < 2) return;
        const mx = Math.abs(hx - Math.sign(hx || 1) * 5.5), mz = Math.abs(hz - Math.sign(hz || 1) * 5.5);
        const edge = Math.max(mx, mz);
        if (edge > 5) return;
        const hh = 6 + Math.floor(hash2D(lot.i * 4 + q, lot.j, c.seed + 7) * 6);
        const fallen = hash2D(lot.i * 4 + q, lot.j, c.seed + 9) < 0.3;
        const roof = Y + (fallen ? Math.floor(hh / 2) : hh);
        for (let y = Y; y <= roof; y++) {
          const wall = edge >= 4.5;
          const opening = (y < Y + 3 && Math.min(mx, mz) < 1) || ((y - Y) % 4 === 2 && Math.min(mx, mz) % 3 < 1);
          if (y === roof && !fallen) { if (!ruin(y)) col(y, BLOCK.PIERRE_ENGLOUTIE); }
          else if (wall && !opening && !ruin(y)) col(y, BLOCK.BRIQUES_ENGLOUTIES);
        }
        return;
      }
      case 'place': {
        const d2 = Math.hypot(du, dv);
        if (d2 < 9) col(Y - 1, (Math.floor(d2) + Math.floor(Math.atan2(dv, du) * 3)) % 2 ? BLOCK.MOSAIQUE_ENGLOUTIE : BLOCK.PIERRE_ENGLOUTIE);
        // Obélisque de métal englouti, et un anneau de colonnes basses.
        const m = Math.max(Math.abs(du), Math.abs(dv));
        if (m <= 1) {
          const ht = 14 + Math.floor(hash2D(lot.i, lot.j, c.seed + 11) * 10);
          for (let y = Y; y < Y + ht - (m === 1 ? 2 : 0); y++) col(y, m === 0 ? BLOCK.BLOC_METAL_ENGLOUTI : BLOCK.PIERRE_ENGLOUTIE);
          if (m === 0) col(Y + ht, BLOCK.BLOC_CRISTAL_PROFONDEURS);
        }
        if (Math.abs(d2 - 10) < 0.6 && Math.round(Math.atan2(dv, du) * 16 / Math.PI) % 2 === 0) {
          const ht = 3 + Math.floor(hash2D(x, z, seed + 12) * 5);
          for (let y = Y; y < Y + ht; y++) col(y, withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }));
        }
        return;
      }
      default: { // jardin de corail retourné à l'état sauvage
        const vv = hash2D(x, z, seed + 13);
        if (vv < 0.12) col(Y, [BLOCK.CORAIL_LUMINEUX_CYAN, BLOCK.CORAIL_LUMINEUX_MAGENTA, BLOCK.CORAIL_LUMINEUX_OR, BLOCK.CORAIL_FEU][Math.floor(vv * 400) % 4]);
        else if (vv < 0.2) for (let y = Y, n = 2 + Math.floor(vv * 60); y < Y + n; y++) col(y, BLOCK.VARECH_LUMINEUX);
        else if (vv < 0.205) col(Y - 1, BLOCK.EVENT_BULLES);
      }
    }
  }

  /** Le Grand Temple : trois marches, colonnade de 26 blocs, toit à fronton, éboulé par endroits. */
  temple(c, u, v, x, z, col) {
    const Y = CITY_Y;
    const au = Math.abs(u), av = Math.abs(v);
    const m = Math.max(au, av);
    if (m > 26) return;
    // Emmarchement.
    for (let s = 0; s < 3; s++) if (m <= 26 - s * 2) col(Y + s, BLOCK.PIERRE_ENGLOUTIE);
    const floor = Y + 3;
    if (m <= 20) col(floor - 1, (au + av) % 4 < 2 ? BLOCK.MOSAIQUE_ENGLOUTIE : BLOCK.PIERRE_ENGLOUTIE);
    // Autel du trésor.
    if (au <= 1 && av <= 1) col(floor, BLOCK.BLOC_METAL_ENGLOUTI);
    if (u === 0 && v === 0) col(floor + 1, withState(BLOCK.COFFRE, { facing: 's' }));
    // Colonnade : colonnes de 3 × 3 tous les 6 blocs sur le pourtour.
    const H = 26;
    const onRing = (m >= 18 && m <= 20);
    const cu = ((u + 21) % 6 + 6) % 6, cv = ((v + 21) % 6 + 6) % 6;
    const isCol = onRing && cu <= 2 && cv <= 2 && (au >= 18 || av >= 18);
    const ruin = (y) => this.n2.noise3D(x / 9, y / 7, z / 9) > 0.5;
    const fallen = hash2D(Math.floor((u + 21) / 6), Math.floor((v + 21) / 6), c.seed + 21) < 0.22;
    if (isCol) {
      const top = fallen ? floor + 4 + Math.floor(hash2D(x, z, this.seed + 22) * 8) : floor + H;
      for (let y = floor; y < top; y++) col(y, cu === 1 && cv === 1 ? BLOCK.BLOC_METAL_ENGLOUTI : withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }));
    }
    // Mur de la cella (intérieur), avec une grande porte au sud.
    if (m === 12 && !(v === 12 && au <= 2)) for (let y = floor; y < floor + 16; y++) if (!ruin(y)) col(y, BLOCK.BRIQUES_ENGLOUTIES);
    // Entablement et toit à deux pans (pignon sur les faces nord et sud).
    if (m <= 21) {
      const ent = floor + H;
      if (!ruin(ent)) col(ent, BLOCK.PIERRE_ENGLOUTIE);
      if ((au === 21 || av === 21) && !ruin(ent + 1)) col(ent + 1, BLOCK.BLOC_METAL_ENGLOUTI);
      const ridge = ent + 1 + Math.floor((21 - au) * 0.45);
      if (!ruin(ridge) && hash2D(Math.floor(u / 4), Math.floor(v / 4), c.seed + 23) > 0.18) col(ridge, BLOCK.BRIQUES_ENGLOUTIES);
      if (av === 21) for (let y = ent + 1; y < ridge; y++) if (!ruin(y)) col(y, BLOCK.PIERRE_ENGLOUTIE);
    }
    // Lumières : cristaux suspendus dans la cella.
    if ((au === 6 || au === 0) && av === 6) col(floor + 10, BLOCK.BLOC_CRISTAL_PROFONDEURS);
  }

  // --- Décors en tampons --------------------------------------------------------------------------

  stampOf(kind, gx, gz) {
    const k = `${kind}:${gx}:${gz}`;
    let st = this.stamps.get(k);
    if (st !== undefined) return st;
    st = this.buildStamp(kind, gx, gz);
    if (this.stamps.size > 1024) this.stamps.clear();
    this.stamps.set(k, st);
    return st;
  }

  /** Centre (x, z) d'un décor de la case, et son tirage. */
  cellCenter(kind, gx, gz, margin) {
    const [cell] = GRIDS[kind];
    const r = hash2D(gx, gz, this.seed + kind.length * 131 + kind.charCodeAt(0));
    const x = gx * cell + margin + Math.floor(hash2D(gx, gz, this.seed + 17 + kind.charCodeAt(1)) * (cell - margin * 2));
    const z = gz * cell + margin + Math.floor(hash2D(gx, gz, this.seed + 19 + kind.charCodeAt(2)) * (cell - margin * 2));
    return { x, z, r };
  }

  /** Ruine des sirènes de la case : { x, z, y } ou null. */
  ruinOf(gx, gz) {
    const k = gx * 100003 + gz;
    let f = this.ruins.get(k);
    if (f === undefined) {
      f = this.findRuin(gx, gz);
      if (this.ruins.size > 4096) this.ruins.clear();
      this.ruins.set(k, f);
    }
    return f;
  }

  findRuin(gx, gz) {
    const { x, z, r } = this.cellCenter('ruine', gx, gz, 24);
    if (r > 0.5) return null;
    if (Math.hypot(x, z) < 120 || Math.hypot(x - FOSSE.x, z - FOSSE.z) < FOSSE.R + 120) return null;
    if (this.cityAt(x, z, 30)) return null;
    const zz = this.zones(x, z);
    if (zz.deep > 0.3 || zz.volc > 0.3) return null;
    return { x, z, y: this.getHeight(x, z) };
  }

  ruinNear(x, z, radius) {
    const [cell] = GRIDS.ruine;
    const gx = Math.floor(x / cell), gz = Math.floor(z / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const f = this.ruinOf(gx + i, gz + j);
      if (f && Math.abs(f.x - x) <= radius && Math.abs(f.z - z) <= radius) return f;
    }
    return null;
  }

  buildStamp(kind, gx, gz) {
    const [, reach] = GRIDS[kind];
    const { x, z, r } = this.cellCenter(kind, gx, gz, reach);
    const seed = this.seed;
    const zz = this.zones(x, z);
    const inCity = !!this.cityAt(x, z, 4), nearCloche = Math.hypot(x, z) < 18, inFosse = Math.hypot(x - FOSSE.x, z - FOSSE.z) < FOSSE.R + 80;
    if (nearCloche) return null;
    const st = new Stamp(x, z);
    const rnd = (k) => hash3(gx, gz, k, seed + 3001 + kind.charCodeAt(0));
    switch (kind) {
      case 'arbre': {
        // Corail géant en arbre : tronc noueux, bras qui partent en étages, boules de polypes au bout des branches.
        if (zz.coral < 0.55 || inCity || inFosse || r > 0.62) return null;
        const y0 = this.getHeight(x, z) + 1;
        const color = [BLOCK.BLOC_CORAIL_LUMINEUX_CYAN, BLOCK.BLOC_CORAIL_LUMINEUX_MAGENTA, BLOCK.BLOC_CORAIL_LUMINEUX_OR][Math.floor(rnd(1) * 3)];
        const trunk = [BLOCK.BLOC_CORAIL_CERVEAU, BLOCK.BLOC_CORAIL_TUBULAIRE, color][Math.floor(rnd(2) * 3)];
        const H = 7 + Math.floor(rnd(3) * 12);
        const thick = H > 13;
        for (let y = y0; y < y0 + H; y++) {
          st.put(x, y, z, trunk);
          if (thick && y < y0 + H * 0.6) { st.put(x + 1, y, z, trunk); st.put(x, y, z + 1, trunk); st.put(x + 1, y, z + 1, trunk); }
        }
        const branch = (bx, by, bz, dx, dz, len, rise) => {
          let px = bx, py = by, pz = bz;
          for (let i = 0; i < len; i++) {
            px += dx; pz += dz;
            if (i % 2 === 1) py += rise;
            st.put(px, py, pz, i < len - 1 ? trunk : color);
          }
          for (let k = 1; k <= 2 + Math.floor(rnd(px * 7 + pz) * 3); k++) st.put(px, py + k, pz, color);
          // Boule de polypes.
          const top = py + 3;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
            if (Math.abs(a) + Math.abs(b) + Math.abs(c) <= 2) st.put(px + a, top + b, pz + c, color);
          }
          st.put(px, top + 2, pz, [BLOCK.CORAIL_LUMINEUX_CYAN, BLOCK.CORAIL_LUMINEUX_MAGENTA, BLOCK.CORAIL_LUMINEUX_OR][Math.floor(rnd(py) * 3)]);
        };
        const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
        const levels = 2 + Math.floor(H / 6);
        for (let l = 0; l < levels; l++) {
          const by = y0 + 3 + Math.floor((H - 4) * (l / levels));
          for (let d = 0; d < 4; d++) {
            if (rnd(l * 4 + d + 10) < 0.35) continue;
            const [dx, dz] = dirs[(d + l) % 4];
            branch(x, by, z, dx, dz, 2 + Math.floor(rnd(l * 4 + d + 20) * 4), 1);
          }
        }
        branch(x, y0 + H - 1, z, 0, 0, 1, 1);
        return st;
      }
      case 'cheminee': {
        // Cheminée hydrothermale (fumeur noir) : colonne de basalte, évent au sommet, magma au pied.
        if (zz.volc < 0.5 || inCity || r > 0.45) return null;
        const y0 = this.getHeight(x, z) + 1;
        const H = 3 + Math.floor(rnd(1) * 6);
        for (let y = y0; y < y0 + H; y++) st.put(x, y, z, BLOCK.BASALTE_COUSSIN);
        st.put(x, y0 + H, z, BLOCK.EVENT_HYDROTHERMAL);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (rnd(dx * 3 + dz + 5) < 0.6) st.put(x + dx, y0 - 1, z + dz, BLOCK.MAGMA);
          if (rnd(dx * 3 + dz + 9) < 0.5) for (let y = y0; y < y0 + Math.floor(H / 2); y++) st.put(x + dx, y, z + dz, BLOCK.BASALTE_COUSSIN);
        }
        return st;
      }
      case 'squelette': {
        // Squelette d'une bête géante, couché dans les eaux noires : colonne vertébrale, côtes en arceaux, crâne.
        if (zz.deep < 0.6 || inFosse || r > 0.5) return null;
        const y0 = this.getHeight(x, z) + 1;
        const len = 18 + Math.floor(rnd(1) * 14);
        const ax = rnd(2) < 0.5;
        for (let i = 0; i < len; i++) {
          const px = ax ? x + i - (len >> 1) : x, pz = ax ? z : z + i - (len >> 1);
          st.put(px, y0 + 1, pz, BLOCK.BLOC_OS);
          if (i % 3 === 0 && i > 3 && i < len - 4) {
            const ribH = 3 + Math.floor(Math.sin((i / len) * Math.PI) * 4);
            for (const s of [-1, 1]) for (let k = 1; k <= ribH; k++) {
              const off = Math.round(Math.sin((k / ribH) * Math.PI * 0.9) * 3);
              st.put(ax ? px : px + s * off, y0 + 1 + k, ax ? pz + s * off : pz, BLOCK.BLOC_OS);
            }
          }
        }
        // Crâne au bout de l'échine.
        const hx = ax ? x + (len >> 1) + 2 : x, hz = ax ? z : z + (len >> 1) + 2;
        for (let a = -2; a <= 2; a++) for (let b = 0; b <= 2; b++) for (let c = -1; c <= 1; c++) {
          if (b === 1 && Math.abs(c) <= 0 && Math.abs(a) === 1) continue; // orbites
          st.put(ax ? hx + a : hx + c, y0 + b, ax ? hz + c : hz + a, BLOCK.BLOC_OS);
        }
        if (rnd(4) < 0.5) st.put(hx, y0 + 1, hz, BLOCK.AMAS_CRISTAL_PROFONDEURS);
        return st;
      }
      case 'spire': {
        // Aiguille de cristal dans les eaux noires : un phare naturel dans le noir.
        if (zz.deep < 0.6 || inFosse || r > 0.4) return null;
        const y0 = this.getHeight(x, z) + 1;
        const H = 5 + Math.floor(rnd(1) * 9);
        for (let y = y0; y < y0 + H; y++) {
          st.put(x, y, z, y > y0 + H - 3 ? BLOCK.BLOC_CRISTAL_PROFONDEURS : BLOCK.AMAS_CRISTAL_PROFONDEURS);
          if (y < y0 + H / 3) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (rnd(y * 4 + dx * 2 + dz) < 0.5) st.put(x + dx, y, z + dz, BLOCK.AMAS_CRISTAL_PROFONDEURS);
        }
        return st;
      }
      case 'benitier': {
        if (zz.coral < 0.6 || inCity || r > 0.16) return null;
        const y0 = this.getHeight(x, z) + 1;
        st.put(x, y0, z, BLOCK.BENITIER_GEANT);
        return st;
      }
      case 'lanterne': {
        // Chemin de lanternes de la Cloche à la Fosse (le long de l'axe nord, x ≈ 0).
        if (gx !== 0 && gx !== -1) return null;
        const pz = gz * 24 + 12;
        if (pz > -24 || pz < FOSSE.z + FOSSE.R + 70) return null;
        const px = gx === 0 ? 3 : -4;
        const y0 = this.getHeight(px, pz) + 1;
        const lt = new Stamp(px, pz);
        for (let y = y0; y < y0 + 3; y++) lt.put(px, y, pz, BLOCK.PIERRE_ENGLOUTIE);
        lt.put(px, y0 + 3, pz, BLOCK.LANTERNE_PROFONDEURS);
        return lt;
      }
      case 'ruine': {
        const f = this.ruinOf(gx, gz);
        if (!f) return null;
        return this.ruinStamp(f, gx, gz);
      }
      default: return null;
    }
  }

  /** Ruine des sirènes : fosse piégée, coffre au fond, cercle de colonnes brisées. */
  ruinStamp(f, gx, gz) {
    const seed = this.seed;
    const { x, z } = f;
    const st = new Stamp(x, z);
    {
        const y0 = f.y;
        // Fosse piégée : 3 blocs de profondeur, des oursins cachés dans les algues au fond et sur les bords.
        for (let dx = -7; dx <= 7; dx++) for (let dz = -7; dz <= 7; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > 7.4) continue;
          if (d < 6) {
            for (let y = y0 - 2; y <= y0; y++) st.put(x + dx, y, z + dz, BLOCK.EAU);
            st.put(x + dx, y0 - 3, z + dz, BLOCK.MOSAIQUE_ENGLOUTIE);
            const v = hash3(x + dx, 0, z + dz, seed + 81);
            if (d > 1.5 && v < 0.33) st.put(x + dx, y0 - 2, z + dz, BLOCK.OURSIN);
            else if (d > 1.5 && v < 0.6) st.put(x + dx, y0 - 2, z + dz, BLOCK.ALGUES);
          } else {
            for (let y = y0 - 3; y <= y0; y++) st.put(x + dx, y, z + dz, BLOCK.PIERRE_ENGLOUTIE);
            if (hash3(x + dx, 1, z + dz, seed + 82) < 0.3) st.put(x + dx, y0 + 1, z + dz, BLOCK.OURSIN);
          }
        }
        // Le coffre sur son piédestal, au fond.
        st.put(x, y0 - 3, z, BLOCK.BLOC_METAL_ENGLOUTI);
        st.put(x, y0 - 2, z, withState(BLOCK.COFFRE, { facing: 's' }));
        // Cercle de colonnes brisées.
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          const px = x + Math.round(Math.cos(a) * 10), pz = z + Math.round(Math.sin(a) * 10);
          const ht = 2 + Math.floor(hash3(k, 0, 0, seed + gx * 31 + gz) * 9);
          const py = this.getHeight(px, pz);
          for (let y = py + 1; y <= py + ht; y++) st.put(px, y, pz, withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'y' }));
          if (ht > 7) st.put(px, py + ht + 1, pz, BLOCK.PIERRE_ENGLOUTIE);
        }
        // Une colonne tombée, couchée en travers.
        for (let i = 0; i < 9; i++) st.put(x + 12 + i - 4, this.getHeight(x + 12, z + 3) + 1, z + 3, withState(BLOCK.COLONNE_ENGLOUTIE, { axis: 'x' }));
    }
    return st;
  }

  /** Applique les tampons qui touchent la colonne (x, z). */
  stamps2(x, z, col) {
    for (const kind in GRIDS) {
      const [cell, reach] = GRIDS[kind];
      const r = kind === 'ruine' ? 24 : reach;
      const gx0 = Math.floor((x - r) / cell), gx1 = Math.floor((x + r) / cell);
      const gz0 = Math.floor((z - r) / cell), gz1 = Math.floor((z + r) / cell);
      for (let gx = gx0; gx <= gx1; gx++) for (let gz = gz0; gz <= gz1; gz++) {
        const st = this.stampOf(kind, gx, gz);
        const c = st?.at(x, z);
        if (!c) continue;
        for (let i = 0; i < c.length; i += 2) col(c[i], c[i + 1]);
      }
    }
  }
}
