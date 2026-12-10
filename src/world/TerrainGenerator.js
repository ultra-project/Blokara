import { SimplexNoise, hash2D, mulberry32 } from './noise.js';
import { BLOCK } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y, SEA_LEVEL, blockIndex } from './constants.js';
import { BIOMES, B, BIOME_NAMES_FR } from './features/biomes.js';
import { placeTrees } from './features/treePlacement.js';
import { placeVegetation, decorateCaves, decorateDeep, decorateSulfur } from './features/vegetation.js';
import { aquiferAt, cavernBoost, decorateLakes, floodStructures, placeCaveFalls, placeWaterfalls } from './features/water.js';
import { Structures } from './structures/index.js';

/**
 * Générateur déterministe (cahier des charges §3) : même seed = même monde, bloc pour bloc.
 * Étapes : climat (continentalité, érosion, crêtes, température, humidité, bizarrerie, rivières)
 * -> hauteur et biome -> remplissage -> grottes (fromage + spaghetti) et biomes de grotte
 * -> roches et minerais -> structures (villages, mines, donjons) -> arbres -> petite végétation.
 * Ne dépend pas du navigateur : utilisable dans un Worker et dans les tests Node.
 *
 * Tout ce qui peut chevaucher une frontière de chunk (arbres, structures) est une fonction pure
 * de la seed et de la position monde : chaque chunk n'écrit que sa partie, quel que soit l'ordre.
 */

// Spline continentalité -> hauteur de base.
const CONTINENT_SPLINE = [
  [-1.0, 20], [-0.5, 28], [-0.3, 40], [-0.2, 50], [-0.06, 58], [0.0, 64], [0.12, 69], [0.35, 82], [1.0, 105],
];

function spline(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    if (x <= x1) {
      const [x0, y0] = points[i - 1];
      const t = (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return points[points.length - 1][1];
}

const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// Seuils climatiques (température : bruit × 1,3 moins l'altitude ; humidité et bizarrerie : bruit brut).
const T_SNOW = -0.52;   // en dessous : neige et glace
const T_COLD = -0.22;   // taïga
const T_WARM = 0.22;    // savane, jungle
const T_HOT = 0.38;     // désert, badlands
const DEEP_OCEAN = 44;  // fond sous cette hauteur : océan profond
const MOUNTAIN_Y = 122; // au-dessus : famille des montagnes
const GORGE_WIDTH = 0.026; // demi-largeur du fond des gorges (en unités du bruit, environ 5 blocs)
const GORGE_WALL = 0.006;  // épaisseur des parois (environ 1 à 2 blocs : presque verticales)

// Minerais (§3.4) : plage Y, pic, tentatives par chunk, taille de veine.
const ORES = [
  { id: BLOCK.MINERAI_CHARBON, deep: BLOCK.MINERAI_CHARBON_ARDOISOMBRE, min: 0, max: 320, peak: 96, tries: 20, size: 10 },
  { id: BLOCK.MINERAI_CUIVRE, deep: BLOCK.MINERAI_CUIVRE_ARDOISOMBRE, min: -16, max: 112, peak: 48, tries: 12, size: 9 },
  { id: BLOCK.MINERAI_FER, deep: BLOCK.MINERAI_FER_ARDOISOMBRE, min: -64, max: 72, peak: 16, tries: 10, size: 7 },
  { id: BLOCK.MINERAI_FER, deep: BLOCK.MINERAI_FER_ARDOISOMBRE, min: 80, max: 320, peak: 232, tries: 8, size: 7 },
  { id: BLOCK.MINERAI_LAPIS, deep: BLOCK.MINERAI_LAPIS_ARDOISOMBRE, min: -64, max: 64, peak: 0, tries: 3, size: 6, airExposed: 0.7 },
  { id: BLOCK.MINERAI_OR, deep: BLOCK.MINERAI_OR_ARDOISOMBRE, min: -64, max: 32, peak: -16, tries: 4, size: 6 },
  { id: BLOCK.MINERAI_VOLTITE, deep: BLOCK.MINERAI_VOLTITE_ARDOISOMBRE, min: -64, max: 15, peak: -59, tries: 7, size: 7 },
  { id: BLOCK.MINERAI_DIAMANT, deep: BLOCK.MINERAI_DIAMANT_ARDOISOMBRE, min: -64, max: 16, peak: -59, tries: 4, size: 5, airExposed: 0.5 },
];
// Bonus par biome (§3.4) : charbon et émeraude en montagne, or en badlands, cuivre dans les concrétions.
const ORE_COAL_MOUNTAIN = { id: BLOCK.MINERAI_CHARBON, deep: BLOCK.MINERAI_CHARBON_ARDOISOMBRE, min: 90, max: 320, peak: 150, tries: 12, size: 10 };
// Roche infestée : des lépismes cachés dans la pierre des montagnes.
const ORE_INFESTED = { id: BLOCK.PIERRE_INFESTEE, deep: BLOCK.ARDOISOMBRE_INFESTEE, min: -64, max: 160, peak: 40, tries: 7, size: 9 };
const ORE_EMERALD = { id: BLOCK.MINERAI_EMERAUDE, deep: BLOCK.MINERAI_EMERAUDE_ARDOISOMBRE, min: -16, max: 320, peak: 236, tries: 26, size: 2 };
const ORE_GOLD_BADLANDS = { id: BLOCK.MINERAI_OR, deep: BLOCK.MINERAI_OR_ARDOISOMBRE, min: 32, max: 256, peak: 80, tries: 14, size: 6 };
const ORE_COPPER_DRIPSTONE = { id: BLOCK.MINERAI_CUIVRE, deep: BLOCK.MINERAI_CUIVRE_ARDOISOMBRE, min: -16, max: 112, peak: 30, tries: 16, size: 12 };

// Poches de roches décoratives dans la pierre.
const ROCK_BLOBS = [
  { id: BLOCK.GRANITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.DIORITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.ANDESITE, min: 0, max: 128, tries: 2, radius: 3.2 },
  { id: BLOCK.GRAVIER, min: -40, max: 100, tries: 2, radius: 2.4 },
  { id: BLOCK.TERRE, min: 0, max: 100, tries: 2, radius: 2.4 },
  { id: BLOCK.TUF, min: -60, max: 0, tries: 1, radius: 3.4 },
  { id: BLOCK.CALCITE, min: -30, max: 60, tries: 1, radius: 2.2 },
];

// Strates des badlands, de bas en haut, répétées (une entrée par niveau Y).
const STRATA = [
  BLOCK.TERRE_CUITE, BLOCK.TERRE_CUITE, BLOCK.GRES_ROUGE, BLOCK.TERRE_CUITE, BLOCK.TERRE_STERILE,
  BLOCK.TERRE_CUITE, BLOCK.TERRE_CUITE, BLOCK.CALCITE, BLOCK.TERRE_CUITE, BLOCK.GRES_ROUGE,
  BLOCK.GRES_ROUGE, BLOCK.TERRE_CUITE, BLOCK.GRES_LISSE, BLOCK.TERRE_CUITE, BLOCK.TERRE_CUITE,
  BLOCK.TERRE_STERILE, BLOCK.TERRE_CUITE, BLOCK.GRES_ROUGE, BLOCK.TERRE_CUITE, BLOCK.CALCITE,
  BLOCK.TERRE_CUITE, BLOCK.TERRE_CUITE, BLOCK.TERRE_STERILE, BLOCK.GRES_ROUGE,
];

const CAVE_STEP_XZ = 4;
const CAVE_STEP_Y = 8;
const GX = S / CAVE_STEP_XZ + 1;          // 5
const GY = H / CAVE_STEP_Y + 1;           // 49

export { BIOMES, B, BIOME_NAMES_FR };
const SCRATCH_AQ = { level: -999, barrier: -999 };

export class TerrainGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    const s = this.seed;
    this.continent = new SimplexNoise(s + 1);
    this.erosion = new SimplexNoise(s + 2);
    this.ridges = new SimplexNoise(s + 3);
    this.hills = new SimplexNoise(s + 4);
    this.temperature = new SimplexNoise(s + 5);
    this.humidity = new SimplexNoise(s + 6);
    this.cheese = new SimplexNoise(s + 7);
    this.spagA = new SimplexNoise(s + 8);
    this.spagB = new SimplexNoise(s + 9);
    this.surface = new SimplexNoise(s + 10);
    this.weird = new SimplexNoise(s + 12);
    this.river = new SimplexNoise(s + 13);
    this.caveBiome = new SimplexNoise(s + 14);
    this.cavern = new SimplexNoise(s + 16);
    this.gorge = new SimplexNoise(s + 17);
    this.structures = new Structures(this);
    this._o = {};
    this.colA = new Float64Array(GY);
    this.colB = new Float64Array(GY);
    this.colC = new Float64Array(GY);
    // Colonne en cours (fillChunk) : nappe souterraine et grandes salles (features/water.js).
    this.aq = { level: -999, barrier: -999 };
    this.colBoost = 0;
  }

  /**
   * Climat, hauteur et biome de la colonne (x, z). Remplit et retourne `o` :
   * h (hauteur du sol), b (numéro de biome), t (température), hu (humidité), w (bizarrerie),
   * c (continentalité), cave (0, ou numéro du biome de grotte présent en profondeur).
   * Le relief ne dépend que de grandeurs continues : pas de falaise aux frontières de biomes.
   */
  sample(x, z, o = this._o) {
    const c = this.continent.fbm2D(x * 0.0016, z * 0.0016, 4) * 1.4 + 0.2;
    const e = (this.erosion.fbm2D(x * 0.0022 + 300, z * 0.0022, 3) + 1) / 2; // 0 escarpé .. 1 plat
    const t0 = this.temperature.fbm2D(x * 0.0015 + 100, z * 0.0015, 2) * 1.3;
    const hu = this.humidity.fbm2D(x * 0.0019 - 100, z * 0.0019, 2);
    const w = this.weird.fbm2D(x * 0.0027, z * 0.0027 + 500, 2);

    const hn = this.hills.fbm2D(x * 0.011, z * 0.011, 4);
    let h = spline(CONTINENT_SPLINE, c) + hn * (4 + 9 * (1 - e)) * smooth(-0.1, 0.05, c);
    const r = this.ridges.fbm2D(x * 0.0045, z * 0.0045, 4);
    const mountain = (1 - Math.abs(r)) ** 2 * 150 * smooth(0.0, 0.35, c) * smooth(0.65, 0.2, e);
    h += mountain;

    // Badlands : mesas à deux étages, dont la hauteur s'annule en douceur à la frontière.
    const bad = smooth(T_HOT - 0.06, T_HOT + 0.06, t0) * smooth(0.05, -0.08, hu) * smooth(0.0, 0.15, w) * smooth(0.0, 0.1, c);
    if (bad > 0) {
      const m = this.hills.noise2D(x * 0.007 + 900, z * 0.007 - 900);
      h += bad * (4 + 15 * smooth(-0.2, -0.08, m) + 10 * smooth(0.28, 0.38, m));
    }
    // Marais : terrain aplati juste sous le niveau de la mer (eau peu profonde et îlots).
    const sw = smooth(0.1, 0.22, hu) * smooth(T_COLD - 0.03, T_COLD + 0.1, t0) * smooth(T_HOT + 0.08, T_HOT - 0.04, t0)
      * smooth(-0.03, 0.04, c) * smooth(0.45, 0.3, c);
    if (sw > 0) {
      const n = this.surface.noise2D(x * 0.04 + 40, z * 0.04);
      h += (62.6 + n * 1.9 - h) * sw;
    }
    // Champs de champignons : île au milieu de l'océan.
    const mu = smooth(0.36, 0.46, w) * smooth(-0.2, -0.32, c);
    if (mu > 0) h += (66.5 + hn * 5 - h) * mu;
    // Rivières : lignes de niveau zéro d'un bruit basse fréquence (elles serpentent), vallée puis lit.
    let riv = 0;
    const a = Math.abs(this.river.noise2D(x * 0.0013, z * 0.0013) + 0.2 * this.river.noise2D(x * 0.0055 + 77, z * 0.0055));
    if (a < 0.14) {
      const f = smooth(-0.14, -0.05, c) * smooth(70, 25, mountain) * (1 - mu);
      if (f > 0) {
        if (h > 66) h += (66 - h) * (1 - smooth(0.035, 0.14, a)) * 0.65 * f;
        riv = (1 - smooth(0.012, 0.036, a)) * f;
        if (h > 57.3) h += (57.3 - h) * riv;
      }
    }

    // Gorges : de longues entailles aux parois verticales, noyées quand leur fond passe sous la mer.
    // Les cascades des falaises (features/water.js) y tombent de haut.
    let gorge = 0;
    const ga = Math.abs(this.gorge.noise2D(x * 0.0016, z * 0.0016) + 0.15 * this.gorge.noise2D(x * 0.009 + 40, z * 0.009));
    if (ga < GORGE_WIDTH + GORGE_WALL) {
      const mask = smooth(0.05, 0.25, this.gorge.noise2D(x * 0.0009 + 500, z * 0.0009 - 500))
        * smooth(-0.02, 0.08, c) * (1 - mu) * (1 - riv);
      if (mask > 0) {
        gorge = (1 - smooth(GORGE_WIDTH, GORGE_WIDTH + GORGE_WALL, ga)) * mask;
        // Fond irrégulier ; parois en deux gradins (une corniche à mi-hauteur par endroits).
        const depth = 20 + 12 * this.surface.noise2D(x * 0.02 + 70, z * 0.02);
        const floor = Math.max(SEA_LEVEL - 5, h - depth);
        const step = gorge < 0.5 ? gorge * 2 * 0.45 : 0.45 + (gorge - 0.5) * 2 * 0.55;
        if (floor < h) h += (floor - h) * step;
      }
    }

    const hi = Math.max(MIN_Y + 8, Math.min(MAX_Y - 24, Math.floor(h)));
    o.gorge = gorge;
    o.h = hi; o.c = c; o.hu = hu; o.w = w; o.t0 = t0;
    o.bad = bad; o.sw = sw; o.mu = mu; o.riv = riv;
    o.t = t0 - Math.max(0, hi - SEA_LEVEL) / 400;
    o.b = this.classify(o, hi);
    // Biomes de grotte (§3.2) : présents en profondeur sous cette colonne.
    const cn = this.caveBiome.noise2D(x * 0.0045, z * 0.0045);
    o.cave = cn > 0.42 && hu > -0.15 ? B.GROTTES_LUXURIANTES : cn < -0.5 ? B.GROTTES_CONCRETIONS : 0;
    return o;
  }

  /** Biome de surface d'une colonne dont le climat est dans `o`, pour un sol à la hauteur `h`. */
  classify(o, h) {
    const t = o.t0 - Math.max(0, h - SEA_LEVEL) / 400;
    if (o.mu > 0.5 && h >= SEA_LEVEL - 1) return B.CHAMPS_CHAMPIGNONS;
    if (h < SEA_LEVEL - 3) {
      if ((o.riv > 0.4 || o.gorge > 0.5) && o.c > -0.1) return B.RIVIERE;
      if (o.sw > 0.5) return B.MARAIS;
      if (t < T_SNOW) return B.OCEAN_GELE;
      return h < DEEP_OCEAN ? B.OCEAN_PROFOND : B.OCEAN;
    }
    if (o.sw > 0.5 && h <= SEA_LEVEL + 3) return B.MARAIS;
    if ((o.riv > 0.4 || o.gorge > 0.5) && h < SEA_LEVEL) return B.RIVIERE;
    if (h <= SEA_LEVEL + 1) return B.PLAGE;
    if (h > MOUNTAIN_Y) {
      const snowline = Math.max(150, Math.min(200, 176 + o.t0 * 60));
      if (h >= snowline) return B.PICS_ENNEIGES;
      if (h > 146) return B.MONTAGNES;
      if (t >= T_SNOW) return B.PRAIRIE_ALPINE;
    }
    if (o.bad > 0.5) return B.BADLANDS;
    const { hu, w } = o;
    if (t < T_SNOW) return hu > 0 ? B.TAIGA_ENNEIGEE : B.PLAINES_ENNEIGEES;
    if (t < T_COLD) return hu > -0.15 ? B.TAIGA : B.PLAINES;
    if (t > T_HOT) return hu < 0 ? B.DESERT : hu < 0.2 ? B.SAVANE : B.JUNGLE;
    if (t > T_WARM) {
      if (hu < -0.1) return B.SAVANE;
      if (hu > 0.12) return B.JUNGLE;
      return w > -0.1 ? B.FORET : B.PLAINES;
    }
    if (hu < -0.28) return w > 0.1 ? B.PLAINES_FLEURIES : B.PLAINES;
    if (hu < 0.14) return w > 0.25 ? B.BOSQUET_CERISIERS : w < -0.2 ? B.FORET_BOULEAUX : B.FORET;
    return w > 0.3 ? B.BOSQUET_CERISIERS : w < -0.22 ? B.FORET_BOULEAUX : B.FORET_SOMBRE;
  }

  /** Hauteur du sol (dernier bloc plein) en (x, z) monde. */
  getHeight(x, z) {
    return this.sample(x, z).h;
  }

  /** Identifiant du biome de surface en (x, z) (voir BIOMES). `height` : hauteur déjà connue. */
  getBiome(x, z, height) {
    const o = this.sample(x, z);
    return BIOMES[height === undefined || height === o.h ? o.b : this.classify(o, height)];
  }

  /** Biome en un point 3D : biome de grotte en profondeur, biome de surface sinon. */
  getBiome3D(x, y, z) {
    const o = this.sample(x, z);
    return BIOMES[o.cave && this.inCaveBiomeRange(y, o.h) ? o.cave : o.b];
  }

  inCaveBiomeRange(y, height) {
    return y < height - 14 && y < 52 && y > -56;
  }

  /** Remplit `data` (Uint16Array CHUNK_SIZE² × CHUNK_HEIGHT) pour le chunk (cx, cz). */
  fillChunk(cx, cz, data) {
    const ox = cx * S;
    const oz = cz * S;
    const heights = new Int16Array(S * S);
    const biomes = new Uint8Array(S * S);
    const temps = new Float32Array(S * S);
    const caveBiomes = new Uint8Array(S * S);
    const lakeLevels = new Int16Array(S * S);
    const lakeBarriers = new Int16Array(S * S);
    const o = this._o;
    let anyCaveBiome = false;
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        this.sample(ox + lx, oz + lz, o);
        const i = lx * S + lz;
        heights[i] = o.h;
        biomes[i] = o.b;
        temps[i] = o.t;
        caveBiomes[i] = o.cave;
        if (o.cave) anyCaveBiome = true;
      }
    }

    const caves = this.sampleCaveGrids(ox, oz);

    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const wx = ox + lx, wz = oz + lz;
        const ci = lx * S + lz;
        const height = heights[ci];
        const biome = biomes[ci];
        const col = ci * H;
        const subDepth = 3 + Math.floor(hash2D(wx, wz, this.seed + 11) * 2);
        // Les grottes ne percent ni le fond de l'eau ni les berges (l'eau s'y engouffrerait).
        const carveTop = height <= SEA_LEVEL + 1 ? height - 6 : height;
        const top = this.surfaceBlock(biome, wx, wz, height);
        const sub = this.subSurfaceBlock(biome, wx, wz, height);
        const snowy = top === BLOCK.BLOC_NEIGE;
        const strata = biome === B.BADLANDS
          ? 240 + Math.floor(this.surface.noise2D(wx * 0.012, wz * 0.012) * 2.5) : -1;
        this.prepareCaveColumn(caves, lx, lz);
        // Nappes souterraines : sous leur niveau, les grottes sont noyées ; une paroi les sépare
        // des nappes voisines d'un autre niveau. Grandes salles là où le bruit des cavernes monte.
        const aq = aquiferAt(this, wx, wz, this.aq);
        this.colBoost = cavernBoost(this, wx, wz);
        lakeLevels[ci] = aq.level;
        lakeBarriers[ci] = aq.barrier;
        const frozen = temps[ci] < T_SNOW
          && (biome !== B.OCEAN_GELE || this.surface.noise2D(wx * 0.02 + 9, wz * 0.02) > -0.4);

        for (let y = MIN_Y; y <= Math.max(height, SEA_LEVEL); y++) {
          const i = col + (y - MIN_Y);
          let id;
          if (y > height) {
            id = y === SEA_LEVEL && frozen ? BLOCK.GLACE : BLOCK.EAU;
          } else if (y < MIN_Y + 5 && (y === MIN_Y || hash2D(wx * 31 + y, wz, this.seed) < (MIN_Y + 5 - y) / 5)) {
            id = BLOCK.ROCHE_MERE;
          } else {
            const depth = height - y;
            if (depth === 0) id = top;
            // Zones enneigées : 3 blocs de neige, pour que les côtés des marches et des falaises
            // basses soient blancs eux aussi, pas seulement le dessus.
            else if (depth <= 3 && snowy) id = BLOCK.BLOC_NEIGE;
            else if (strata >= 0 && depth <= 26 && y >= 58) id = STRATA[(y + strata) % STRATA.length];
            else if (depth <= subDepth) id = sub;
            else if (y < 0 || (y < 8 && hash2D(wx, wz * 17 + y, this.seed + 3) < (8 - y) / 8)) id = BLOCK.ARDOISOMBRE;
            else id = BLOCK.PIERRE;

            if (y <= carveTop && y > aq.barrier && this.isCave(y, height - y)) {
              id = y < -54 ? BLOCK.LAVE : y <= aq.level ? BLOCK.EAU : 0;
            }
          }
          data[i] = id;
        }
      }
    }

    const rng = mulberry32((this.seed ^ Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663)) >>> 0);
    const center = biomes[8 * S + 8];
    this.placeRocks(data, rng);
    for (const ore of ORES) this.placeOre(data, rng, ore);
    if (center === B.PRAIRIE_ALPINE || center === B.MONTAGNES || center === B.PICS_ENNEIGES) {
      this.placeOre(data, rng, ORE_COAL_MOUNTAIN);
      this.placeOre(data, rng, ORE_EMERALD);
      this.placeOre(data, rng, ORE_INFESTED);
    }
    if (center === B.BADLANDS) this.placeOre(data, rng, ORE_GOLD_BADLANDS);
    if (caveBiomes[8 * S + 8] === B.GROTTES_CONCRETIONS) this.placeOre(data, rng, ORE_COPPER_DRIPSTONE);

    const ctx = { gen: this, cx, cz, ox, oz, data, heights, biomes, temps, caveBiomes, lakeLevels, lakeBarriers };
    decorateLakes(ctx);
    if (anyCaveBiome) decorateCaves(ctx);
    decorateDeep(ctx);
    decorateSulfur(ctx);
    placeCaveFalls(ctx);
    this.structures.place(ctx);
    floodStructures(ctx);
    placeTrees(ctx);
    placeWaterfalls(ctx);
    placeVegetation(ctx);
  }

  /** Bloc de surface « naturel » de la colonne (fonction pure : sert aussi aux arbres des chunks voisins). */
  surfaceBlock(biome, x, z, height) {
    switch (biome) {
      case B.OCEAN: case B.RIVIERE: {
        const n = this.surface.noise2D(x * 0.05, z * 0.05);
        if (height > SEA_LEVEL - 8 && n > 0.45) return BLOCK.ARGILE;
        return n < -0.2 ? BLOCK.GRAVIER : BLOCK.SABLE;
      }
      case B.OCEAN_PROFOND: case B.OCEAN_GELE:
        return this.surface.noise2D(x * 0.05, z * 0.05) < 0.25 ? BLOCK.GRAVIER : BLOCK.SABLE;
      case B.PLAGE: return BLOCK.SABLE;
      case B.DESERT: return this.surface.noise2D(x * 0.02, z * 0.02) > 0.35 ? BLOCK.SABLE_ROUGE : BLOCK.SABLE;
      case B.BADLANDS:
        if (height < 70) return BLOCK.SABLE_ROUGE;
        return STRATA[(height + 240 + Math.floor(this.surface.noise2D(x * 0.012, z * 0.012) * 2.5)) % STRATA.length];
      case B.MARAIS: {
        if (height < SEA_LEVEL) return this.surface.noise2D(x * 0.07, z * 0.07) > 0.3 ? BLOCK.ARGILE : BLOCK.BOUE;
        return this.surface.noise2D(x * 0.06 + 31, z * 0.06) > 0.45 ? BLOCK.BOUE : BLOCK.BLOC_HERBE;
      }
      case B.SAVANE: return this.surface.noise2D(x * 0.025, z * 0.025) > -0.25 ? BLOCK.HERBE_SECHE : BLOCK.BLOC_HERBE;
      case B.TAIGA: return this.surface.noise2D(x * 0.035, z * 0.035) > 0.2 ? BLOCK.PODZOL : BLOCK.BLOC_HERBE;
      case B.FORET_SOMBRE: return this.surface.noise2D(x * 0.05, z * 0.05) > 0.55 ? BLOCK.PODZOL : BLOCK.BLOC_HERBE;
      case B.JUNGLE: return this.surface.noise2D(x * 0.05, z * 0.05) > 0.6 ? BLOCK.PODZOL : BLOCK.BLOC_HERBE;
      case B.CHAMPS_CHAMPIGNONS: return BLOCK.MYCELIUM;
      case B.PLAINES_ENNEIGEES: case B.PICS_ENNEIGES: return BLOCK.BLOC_NEIGE;
      // Taïga enneigée : clairières de podzol sans neige, les seuls endroits où poussent les épicéas.
      case B.TAIGA_ENNEIGEE: return this.surface.noise2D(x * 0.03 + 500, z * 0.03) > 0.12 ? BLOCK.PODZOL : BLOCK.BLOC_NEIGE;
      case B.MONTAGNES: {
        const n = this.surface.noise2D(x * 0.04, z * 0.04);
        if (n > 0.5) return BLOCK.GRAVIER;
        return n < -0.35 - (height - 146) / 60 ? BLOCK.BLOC_HERBE : BLOCK.PIERRE;
      }
      default: return BLOCK.BLOC_HERBE;
    }
  }

  subSurfaceBlock(biome, x, z, height) {
    switch (biome) {
      case B.OCEAN: case B.RIVIERE: case B.PLAGE: return BLOCK.SABLE;
      case B.OCEAN_PROFOND: case B.OCEAN_GELE: return BLOCK.GRAVIER;
      case B.DESERT: return BLOCK.GRES;
      case B.BADLANDS: return BLOCK.GRES_ROUGE;
      case B.MONTAGNES: return BLOCK.PIERRE;
      case B.PICS_ENNEIGES: return BLOCK.PIERRE;
      default: return BLOCK.TERRE;
    }
  }

  /** La colonne est-elle couverte de neige ? (fonction pure) */
  isSnowyColumn(biome, x, z, height) {
    return this.surfaceBlock(biome, x, z, height) === BLOCK.BLOC_NEIGE;
  }

  /** Bruits de grottes échantillonnés sur une grille grossière puis interpolés (bien plus rapide). */
  sampleCaveGrids(ox, oz) {
    const n = GX * GX * GY;
    const cheese = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n);
    for (let gx = 0; gx < GX; gx++) {
      for (let gz = 0; gz < GX; gz++) {
        for (let gy = 0; gy < GY; gy++) {
          const x = ox + gx * CAVE_STEP_XZ, z = oz + gz * CAVE_STEP_XZ, y = MIN_Y + gy * CAVE_STEP_Y;
          const k = (gx * GX + gz) * GY + gy;
          cheese[k] = this.cheese.noise3D(x * 0.018, y * 0.03, z * 0.018);
          a[k] = this.spagA.noise3D(x * 0.03, y * 0.045, z * 0.03);
          b[k] = this.spagB.noise3D(x * 0.03, y * 0.045, z * 0.03);
        }
      }
    }
    return { cheese, a, b };
  }

  /**
   * Prépare le test de grotte d'une colonne : interpolation bilinéaire (en X/Z) des trois bruits à
   * chaque niveau de la grille. Le test d'un bloc n'est plus qu'une interpolation linéaire en Y,
   * avec exactement les mêmes opérations que l'interpolation trilinéaire d'origine.
   */
  prepareCaveColumn(grids, lx, lz) {
    const fx = lx / CAVE_STEP_XZ, fz = lz / CAVE_STEP_XZ;
    const x0 = Math.floor(fx), z0 = Math.floor(fz);
    const tx = fx - x0, tz = fz - z0;
    const ix = GX * GY, iz = GY;
    const base = (x0 * GX + z0) * GY;
    const { colA, colB, colC } = this;
    for (let gy = 0; gy < GY; gy++) {
      const i = base + gy;
      for (let k = 0; k < 3; k++) {
        const g = k === 0 ? grids.a : k === 1 ? grids.b : grids.cheese;
        const v = (g[i] * (1 - tx) + g[i + ix] * tx) * (1 - tz) + (g[i + iz] * (1 - tx) + g[i + ix + iz] * tx) * tz;
        if (k === 0) colA[gy] = v; else if (k === 1) colB[gy] = v; else colC[gy] = v;
      }
    }
  }

  /** Le bloc à l'altitude y de la colonne préparée est-il creusé par une grotte ? */
  isCave(y, depthBelowSurface) {
    const fy = (y - MIN_Y) / CAVE_STEP_Y;
    const y0 = Math.min(GY - 2, Math.floor(fy));
    const ty = fy - y0;
    // Grottes "spaghetti" : intersection de deux surfaces de bruit -> tunnels.
    const sa = this.colA[y0] * (1 - ty) + this.colA[y0 + 1] * ty;
    const sb = this.colB[y0] * (1 - ty) + this.colB[y0 + 1] * ty;
    if (sa * sa + sb * sb < 0.0045) return true;
    // Grottes "fromage" : grandes cavités, seulement en profondeur.
    if (depthBelowSurface > 12 && y < 40) {
      const c = this.colC[y0] * (1 - ty) + this.colC[y0 + 1] * ty;
      const threshold = 0.5 + Math.max(0, (y - 0) / 40) * 0.2 - this.colBoost;
      if (c > threshold) return true;
    }
    return false;
  }

  /**
   * Même test que isCave, mais en un point monde quelconque (sans grille de chunk) : la grille
   * d'interpolation est alignée sur le monde, le résultat est donc identique d'un chunk à l'autre.
   * Sert aux arbres des chunks voisins et au choix de l'emplacement des donjons.
   */
  isCaveAt(x, y, z, depthBelowSurface) {
    if (y <= aquiferAt(this, x, z, SCRATCH_AQ).barrier) return false;
    const bx = Math.floor(x / CAVE_STEP_XZ) * CAVE_STEP_XZ, bz = Math.floor(z / CAVE_STEP_XZ) * CAVE_STEP_XZ;
    const gy = Math.min(GY - 2, Math.floor((y - MIN_Y) / CAVE_STEP_Y));
    const by = MIN_Y + gy * CAVE_STEP_Y;
    const tx = (x - bx) / CAVE_STEP_XZ, tz = (z - bz) / CAVE_STEP_XZ, ty = (y - by) / CAVE_STEP_Y;
    const lerp3 = (noise, fxz, fy) => {
      const at = (dx, dz, dy) => Math.fround(noise.noise3D(
        (bx + dx * CAVE_STEP_XZ) * fxz, (by + dy * CAVE_STEP_Y) * fy, (bz + dz * CAVE_STEP_XZ) * fxz));
      const c00 = at(0, 0, 0) * (1 - tx) + at(1, 0, 0) * tx;
      const c10 = at(0, 1, 0) * (1 - tx) + at(1, 1, 0) * tx;
      const c01 = at(0, 0, 1) * (1 - tx) + at(1, 0, 1) * tx;
      const c11 = at(0, 1, 1) * (1 - tx) + at(1, 1, 1) * tx;
      return (c00 * (1 - tz) + c10 * tz) * (1 - ty) + (c01 * (1 - tz) + c11 * tz) * ty;
    };
    const sa = lerp3(this.spagA, 0.03, 0.045), sb = lerp3(this.spagB, 0.03, 0.045);
    if (sa * sa + sb * sb < 0.0045) return true;
    if (depthBelowSurface > 12 && y < 40) {
      const c = lerp3(this.cheese, 0.018, 0.03);
      if (c > 0.5 + Math.max(0, y / 40) * 0.2 - cavernBoost(this, x, z)) return true;
    }
    return false;
  }

  placeRocks(data, rng) {
    for (const r of ROCK_BLOBS) {
      for (let t = 0; t < r.tries; t++) {
        const cx = rng() * S, cz = rng() * S, cy = r.min + rng() * (r.max - r.min);
        const rad = r.radius * (0.7 + rng() * 0.6);
        const from = r.id === BLOCK.TUF ? BLOCK.ARDOISOMBRE : BLOCK.PIERRE;
        this.blob(data, cx, cy, cz, rad, (old) => (old === from ? r.id : old));
      }
    }
  }

  placeOre(data, rng, ore) {
    for (let t = 0; t < ore.tries; t++) {
      const y = triangular(rng(), ore.min, ore.max, ore.peak);
      let x = Math.floor(rng() * S), z = Math.floor(rng() * S), yy = Math.round(y);
      for (let n = 0; n < ore.size; n++) {
        if (x >= 0 && x < S && z >= 0 && z < S && yy > MIN_Y && yy < MAX_Y) {
          const i = blockIndex(x, yy, z);
          const old = data[i];
          const target = old === BLOCK.PIERRE ? ore.id : old === BLOCK.ARDOISOMBRE ? ore.deep : 0;
          if (target && !(ore.airExposed && touchesAir(data, x, yy, z) && rng() < ore.airExposed)) {
            data[i] = target;
          }
        }
        // Marche aléatoire pour former une veine.
        const d = Math.floor(rng() * 6);
        if (d === 0) x++; else if (d === 1) x--; else if (d === 2) z++;
        else if (d === 3) z--; else if (d === 4) yy++; else yy--;
      }
    }
  }

  blob(data, cx, cy, cz, rad, replace) {
    const r2 = rad * rad;
    for (let x = Math.max(0, Math.floor(cx - rad)); x <= Math.min(S - 1, Math.ceil(cx + rad)); x++) {
      for (let z = Math.max(0, Math.floor(cz - rad)); z <= Math.min(S - 1, Math.ceil(cz + rad)); z++) {
        for (let y = Math.max(MIN_Y + 5, Math.floor(cy - rad)); y <= Math.min(MAX_Y, Math.ceil(cy + rad)); y++) {
          const dx = x - cx, dy = (y - cy) * 1.3, dz = z - cz;
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const i = blockIndex(x, y, z);
          data[i] = replace(data[i]);
        }
      }
    }
  }
}

/** Distribution triangulaire entre min et max, de mode `peak`. */
function triangular(u, min, max, peak) {
  const f = (peak - min) / (max - min);
  return u < f ? min + Math.sqrt(u * (max - min) * (peak - min)) : max - Math.sqrt((1 - u) * (max - min) * (max - peak));
}

function touchesAir(data, x, y, z) {
  const n = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [dx, dy, dz] of n) {
    const nx = x + dx, ny = y + dy, nz = z + dz;
    if (nx < 0 || nx >= S || nz < 0 || nz >= S || ny < MIN_Y || ny > MAX_Y) continue;
    if (data[blockIndex(nx, ny, nz)] === 0) return true;
  }
  return false;
}
