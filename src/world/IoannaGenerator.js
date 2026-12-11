// Dimension « Ιωάννα » : neuf biomes, un par ère de la chanteuse, rangés en couronne autour de la Scène.
//
// Dans le sens des aiguilles d'une montre depuis le nord, les biomes suivent l'ordre de sortie des albums
// (la couronne est une discographie) : yours truly, my everything, dangerous woman, sweetener, thank u,
// next, positions, eternal sunshine, glinda, petal. Au centre, la Scène : un disque de marbre rose où neuf
// socles attendent chacun la clé d'un biome ; au sud, le portail au sol par lequel on arrive.
//
// Plus loin, entre 215 et 290 blocs du centre, chaque biome cache aussi un écrin : une petite vitrine dorée aux
// vitres roses sur une estrade, entre quatre poteaux lumineux, avec dans son coffre le collector du biome (un souvenir sans pouvoir,
// src/gameplay/achievements.js compte la collection). Sa place est tirée de la seed : il faut explorer.
//
// Chaque biome garde sa clé dans un sanctuaire, à 150 blocs du centre sur l'axe du biome (un coffre posé
// sur un socle, sous un toit soutenu par quatre piliers, dans les matières du biome). Les décors (îles à
// l'envers de sweetener, anneaux géants de thank u, next, oreilles de lapin de dangerous woman, manoirs de
// positions, cratères de comète de my everything, lits sur la glace d'eternal sunshine, tours d'émeraude et
// bulles de glinda, fleurs géantes de petal, cupcakes au velours rouge de yours truly) sont posés sur une
// grille de cases de 40 blocs : fonctions pures de (x, z) et de la seed, qui chevauchent les chunks.
import { SimplexNoise, hash2D } from './noise.js';
import { BLOCK, withState } from './blocks.js';
import { CHUNK_SIZE as S, MIN_Y, MAX_Y, blockIndex } from './constants.js';

export const GROUND = 64;
export const SCENE_Y = 66;          // dessus du marbre de la Scène
export const SCENE_R = 34;          // rayon de la Scène
export const SOCLE_R = 13;          // rayon du cercle des socles
export const SHRINE_R = 150;        // distance des sanctuaires au centre
/** Portail d'arrivée : centre de l'intérieur (le cadre est posé sur la Scène). */
export const ARRIVAL_PORTAL = { x: 0, y: SCENE_Y + 1, z: 22 };

/** Les neuf biomes, dans l'ordre de la couronne (nord, puis sens horaire). */
export const IOANNA_BIOMES = [
  'yours_truly', 'my_everything', 'dangerous_woman', 'sweetener', 'thank_u_next',
  'positions', 'eternal_sunshine', 'glinda', 'petal',
];
export const IOANNA_BIOME_NAMES_FR = {
  ioanna_scene: 'La Scène',
  ioanna_yours_truly: 'Yours Truly',
  ioanna_my_everything: 'My Everything',
  ioanna_dangerous_woman: 'Dangerous Woman',
  ioanna_sweetener: 'Sweetener',
  ioanna_thank_u_next: 'Thank U, Next',
  ioanna_positions: 'Positions',
  ioanna_eternal_sunshine: 'Eternal Sunshine',
  ioanna_glinda: 'Glinda',
  ioanna_petal: 'Petal',
};

const TAU = Math.PI * 2;
const SECTOR = TAU / 9;
/** Angle (atan2(z, x)) de l'axe du biome k : le premier au nord (−z). */
export const biomeAngle = (k) => -Math.PI / 2 + k * SECTOR;

/** Socle k (clé du biome k) : position sur la Scène, du côté de son biome. */
export const SOCLES = IOANNA_BIOMES.map((b, k) => ({
  biome: b, x: Math.round(Math.cos(biomeAngle(k)) * SOCLE_R), y: SCENE_Y + 1, z: Math.round(Math.sin(biomeAngle(k)) * SOCLE_R),
}));

export const ECRIN_R = [215, 290];  // distance des écrins au centre (tirée de la seed, dans cet intervalle)
/** Collector caché dans l'écrin du biome. */
export const COLLECTORS = IOANNA_BIOMES.map((b) => `collector_${b}`);

/** Centre de chaque sanctuaire. */
export const SHRINES = IOANNA_BIOMES.map((b, k) => ({
  biome: b, k, x: Math.round(Math.cos(biomeAngle(k)) * SHRINE_R), z: Math.round(Math.sin(biomeAngle(k)) * SHRINE_R),
}));

// Butin des sanctuaires : la clé du biome toujours (`always`), et quelques trésors à son image.
const shrineTable = (biome, extra) => ({
  rolls: [2, 4],
  always: [{ item: `cle_${biome}`, count: [1, 1] }],
  entries: [
    { item: 'diamant', count: [1, 2], weight: 6 }, { item: 'lingot_or', count: [2, 5], weight: 10 },
    { item: 'pomme_doree', count: [1, 1], weight: 3 }, { item: 'emeraude', count: [1, 4], weight: 8 },
    ...extra,
  ],
});
// Écrins : le collector du biome toujours, et une poignée de matières du biome (aucun trésor : c'est un souvenir).
const ecrinTable = (biome, extra) => ({
  rolls: [1, 2],
  always: [{ item: `collector_${biome}`, count: [1, 1] }],
  entries: extra.map((e) => ({ ...e, count: [1, Math.max(1, Math.ceil(e.count[1] / 2))] })),
});
const ECRIN_EXTRA = {
  yours_truly: [{ item: 'velours_rouge', count: [2, 8], weight: 1 }],
  my_everything: [{ item: 'cristal_comete', count: [1, 4], weight: 1 }],
  dangerous_woman: [{ item: 'rose_noire', count: [1, 3], weight: 1 }],
  sweetener: [{ item: 'sucre', count: [4, 16], weight: 1 }],
  thank_u_next: [{ item: 'marbre_rose', count: [4, 12], weight: 1 }],
  positions: [{ item: 'marbre_blanc', count: [4, 12], weight: 1 }],
  eternal_sunshine: [{ item: 'fragment_souvenir', count: [1, 4], weight: 1 }],
  glinda: [{ item: 'bulle_rose', count: [2, 8], weight: 1 }],
  petal: [{ item: 'petale_geant', count: [2, 8], weight: 1 }],
};
export const IOANNA_LOOT_TABLES = {
  ...Object.fromEntries(IOANNA_BIOMES.map((b) => [`ecrin_${b}`, ecrinTable(b, ECRIN_EXTRA[b])])),
  sanctuaire_yours_truly: shrineTable('yours_truly', [{ item: 'velours_rouge', count: [2, 8], weight: 12 }, { item: 'damier_retro', count: [4, 12], weight: 10 }]),
  sanctuaire_my_everything: shrineTable('my_everything', [{ item: 'cristal_comete', count: [1, 4], weight: 12 }, { item: 'metal_galactique', count: [2, 8], weight: 10 }]),
  sanctuaire_dangerous_woman: shrineTable('dangerous_woman', [{ item: 'latex_noir', count: [2, 6], weight: 12 }, { item: 'rose_noire', count: [1, 3], weight: 10 }]),
  sanctuaire_sweetener: shrineTable('sweetener', [{ item: 'sucre', count: [4, 16], weight: 14 }, { item: 'bloc_miel', count: [1, 3], weight: 8 }]),
  sanctuaire_thank_u_next: shrineTable('thank_u_next', [{ item: 'diamant_taille', count: [1, 2], weight: 8 }, { item: 'marbre_rose', count: [4, 12], weight: 12 }]),
  sanctuaire_positions: shrineTable('positions', [{ item: 'moquette_ovale', count: [2, 8], weight: 12 }, { item: 'marbre_blanc', count: [4, 12], weight: 10 }]),
  sanctuaire_eternal_sunshine: shrineTable('eternal_sunshine', [{ item: 'fragment_souvenir', count: [1, 4], weight: 12 }, { item: 'glace_charles', count: [4, 12], weight: 10 }]),
  sanctuaire_glinda: shrineTable('glinda', [{ item: 'emeraude_oz', count: [1, 4], weight: 12 }, { item: 'bulle_rose', count: [2, 8], weight: 10 }]),
  sanctuaire_petal: shrineTable('petal', [{ item: 'fleur_fissure', count: [2, 6], weight: 12 }, { item: 'petale_geant', count: [2, 8], weight: 10 }]),
};

/** Relief de chaque biome : [hauteur moyenne (au-dessus du sol), amplitude, échelle du bruit]. */
const RELIEF = {
  yours_truly: [3, 6, 70], my_everything: [2, 4, 50], dangerous_woman: [5, 14, 45], sweetener: [3, 5, 80],
  thank_u_next: [2, 3, 90], positions: [2, 1.5, 120], eternal_sunshine: [0, 6, 60], glinda: [4, 8, 60], petal: [1, 2.5, 70],
};

/** Matières : [surface, sous-sol]. */
const B = () => ({
  yours_truly: [BLOCK.HERBE_LAVANDE, BLOCK.TERRE], my_everything: [BLOCK.REGOLITHE, BLOCK.PIERRE],
  dangerous_woman: [BLOCK.HERBE_NOCTURNE, BLOCK.PIERRE_NOCTURNE], sweetener: [BLOCK.HERBE_SUCREE, BLOCK.TERRE_MIEL],
  thank_u_next: [BLOCK.HERBE_ROSE, BLOCK.TERRE], positions: [BLOCK.PELOUSE_PRESIDENTIELLE, BLOCK.TERRE],
  eternal_sunshine: [BLOCK.NEIGE_BLEUTEE, BLOCK.TERRE], glinda: [BLOCK.HERBE_OZ, BLOCK.TERRE],
  petal: [BLOCK.BETON_FISSURE, BLOCK.PIERRE_MONOCHROME],
});

/** Sanctuaire de chaque biome : [sol, piliers, toit, lumière du toit]. */
const SHRINE_MAT = () => ({
  yours_truly: [BLOCK.DAMIER_RETRO, BLOCK.VELOURS_ROUGE, BLOCK.DAMIER_RETRO, BLOCK.DIAMANT_TAILLE],
  my_everything: [BLOCK.METAL_GALACTIQUE, BLOCK.METAL_GALACTIQUE, BLOCK.METAL_GALACTIQUE, BLOCK.CRISTAL_COMETE],
  dangerous_woman: [BLOCK.PIERRE_NOCTURNE, BLOCK.LATEX_NOIR, BLOCK.LATEX_NOIR, BLOCK.DIAMANT_TAILLE],
  sweetener: [BLOCK.SUCRE_CRISTAL, BLOCK.BUCHE_BOULEAU, BLOCK.BLOC_MIEL, BLOCK.DIAMANT_TAILLE],
  thank_u_next: [BLOCK.MARBRE_ROSE, BLOCK.MARBRE_ROSE, BLOCK.MARBRE_ROSE, BLOCK.DIAMANT_TAILLE],
  positions: [BLOCK.MARBRE_BLANC, BLOCK.PILIER_QUARTZ, BLOCK.MARBRE_BLANC, BLOCK.PIERRE_LUMINEUSE],
  eternal_sunshine: [BLOCK.GLACE_CHARLES, BLOCK.FRAGMENT_SOUVENIR, BLOCK.NEIGE_BLEUTEE, BLOCK.FRAGMENT_SOUVENIR],
  glinda: [BLOCK.BRIQUE_JAUNE, BLOCK.EMERAUDE_OZ, BLOCK.BULLE_ROSE, BLOCK.EMERAUDE_OZ],
  petal: [BLOCK.BETON_FISSURE, BLOCK.PIERRE_MONOCHROME, BLOCK.PETALE_GEANT, BLOCK.DIAMANT_TAILLE],
});

const CELL = 40;           // grille des décors
const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));

export class IoannaGenerator {
  constructor(seed = 1337) {
    this.seed = seed | 0;
    this.dimension = 'ioanna';
    this.noise = new SimplexNoise(this.seed ^ 0x10a77a);
    this.warp = new SimplexNoise(this.seed ^ 0x5ea7);
    this.mat = B();
    this.shrineMat = SHRINE_MAT();
    this.featureCache = new Map();
    this.structures = { chestsInChunk: (cx, cz) => this.chestsInChunk(cx, cz) };
    this.ecrins = this.placeEcrins();
  }

  /**
   * Écrins des neuf collectors : { biome, k, x, z }, un par biome, à une distance et un angle tirés de la seed
   * (au plus un dixième de secteur de part et d'autre de l'axe), en gardant une place qui tombe bien dans le biome.
   */
  placeEcrins() {
    return IOANNA_BIOMES.map((biome, k) => {
      let pick = null;
      for (let tries = 0; tries < 12 && !pick; tries++) {
        const u = hash2D(k * 17 + tries * 3, 91, this.seed + 4242), v = hash2D(k * 29 + tries * 5, 37, this.seed + 4243);
        const a = biomeAngle(k) + (u - 0.5) * SECTOR * 0.2, r = ECRIN_R[0] + v * (ECRIN_R[1] - ECRIN_R[0]);
        const x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
        if (this.sectorAt(x, z).k === k) pick = { biome, k, x, z };
      }
      const a = biomeAngle(k), r = (ECRIN_R[0] + ECRIN_R[1]) / 2;
      return pick ?? { biome, k, x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) };
    });
  }

  /** Écrin à moins de `radius` blocs de (x, z), ou null. */
  ecrinNear(x, z, radius) {
    for (const e of this.ecrins) if (Math.abs(x - e.x) <= radius && Math.abs(z - e.z) <= radius) return e;
    return null;
  }

  ecrinBase(e) {
    return GROUND + Math.round(RELIEF[e.biome][0]);
  }

  // --- Biomes et relief ---------------------------------------------------------------------------

  /** { k (biome), t (0..1 dans le secteur, 0,5 au centre), r } en (x, z). */
  sectorAt(x, z) {
    const r = Math.hypot(x, z);
    const warp = this.warp.noise2D(x / 170, z / 170) * 0.32 * Math.min(1, r / 160);
    let a = Math.atan2(z, x) - biomeAngle(0) + SECTOR / 2 + warp;
    a = ((a % TAU) + TAU) % TAU;
    const f = a / SECTOR;
    const k = Math.floor(f) % 9;
    return { k, t: f - Math.floor(f), r };
  }

  getBiome(x, z) {
    const { k, r } = this.sectorAt(x, z);
    if (r < SCENE_R + 4) return 'ioanna_scene';
    return `ioanna_${IOANNA_BIOMES[k]}`;
  }

  getBiome3D(x, y, z) {
    return this.getBiome(x, z);
  }

  /** Biome (clé courte) en (x, z), hors Scène. */
  biomeKey(x, z) {
    return IOANNA_BIOMES[this.sectorAt(x, z).k];
  }

  /** Hauteur du sol naturel (dessus du dernier bloc plein). */
  getHeight(x, z) {
    const { k, t, r } = this.sectorAt(x, z);
    const reliefOf = (kk) => {
      const [base, amp, sc] = RELIEF[IOANNA_BIOMES[(kk + 9) % 9]];
      const n = this.noise.noise2D(x / sc, z / sc) * 0.7 + this.noise.noise2D(x / (sc * 0.37), z / (sc * 0.37)) * 0.3;
      return base + n * amp;
    };
    // Fondu avec le voisin près des frontières (pas de falaise entre deux biomes).
    let h = reliefOf(k);
    if (t < 0.18) h = h + (reliefOf(k - 1) - h) * (1 - smooth(t / 0.18)) * 0.5;
    else if (t > 0.82) h = h + (reliefOf(k + 1) - h) * smooth((t - 0.82) / 0.18) * 0.5;
    // La Scène : plateau de marbre, et une pente douce pour y monter.
    const k2 = smooth(clamp01((r - SCENE_R) / 22));
    h = (SCENE_Y - GROUND) * (1 - k2) + h * k2;
    // Les sanctuaires reposent sur une terrasse plane.
    const sh = this.shrineNear(x, z, 14);
    if (sh) {
      const d = Math.hypot(x - sh.x, z - sh.z);
      const flat = this.shrineBase(sh) - GROUND;
      h = flat + (h - flat) * smooth(clamp01((d - 8) / 6));
    }
    // Les écrins aussi, sur une plus petite terrasse.
    const ec = this.ecrinNear(x, z, 11);
    if (ec) {
      const d = Math.hypot(x - ec.x, z - ec.z);
      const flat = this.ecrinBase(ec) - GROUND;
      h = flat + (h - flat) * smooth(clamp01((d - 5) / 6));
    }
    return GROUND + Math.round(h);
  }

  /** Sanctuaire à moins de `radius` blocs de (x, z), ou null. */
  shrineNear(x, z, radius) {
    for (const s of SHRINES) if (Math.abs(x - s.x) <= radius && Math.abs(z - s.z) <= radius) return s;
    return null;
  }

  shrineBase(s) {
    if (s._base !== undefined) return s._base;
    const [base] = RELIEF[s.biome];
    return GROUND + Math.round(base);
  }

  // --- Coffres ------------------------------------------------------------------------------------

  chestsInChunk(cx, cz) {
    const out = [];
    const x0 = cx * S, z0 = cz * S;
    for (const s of SHRINES) {
      if (s.x < x0 || s.x >= x0 + S || s.z < z0 || s.z >= z0 + S) continue;
      out.push({ x: s.x, y: this.shrineBase(s) + 2, z: s.z, loot: `sanctuaire_${s.biome}`, structure: 'sanctuaire_ioanna' });
    }
    for (const e of this.ecrins) {
      if (e.x < x0 || e.x >= x0 + S || e.z < z0 || e.z >= z0 + S) continue;
      out.push({ x: e.x, y: this.ecrinBase(e) + 3, z: e.z, loot: `ecrin_${e.biome}`, structure: 'ecrin_ioanna' });
    }
    return out;
  }

  // --- Génération ---------------------------------------------------------------------------------

  fillChunk(cx, cz, data) {
    for (let lx = 0; lx < S; lx++) {
      for (let lz = 0; lz < S; lz++) {
        const x = cx * S + lx, z = cz * S + lz;
        const col = (y, id) => { if (y >= MIN_Y && y <= MAX_Y) data[blockIndex(lx, y, lz)] = id; };
        const get = (y) => data[blockIndex(lx, y, lz)];
        this.column(x, z, col, get);
      }
    }
  }

  column(x, z, col, get) {
    const h = this.getHeight(x, z);
    const { k, r } = this.sectorAt(x, z);
    const biome = IOANNA_BIOMES[k];
    const [top, sub] = this.mat[biome];
    col(MIN_Y, BLOCK.ROCHE_MERE);
    for (let y = MIN_Y + 1; y < h - 4; y++) col(y, this.oreAt(x, y, z) ? BLOCK.CRISTAL_COMETE : BLOCK.PIERRE);
    for (let y = Math.max(MIN_Y + 1, h - 4); y < h; y++) col(y, sub);
    if (r < SCENE_R + 1) { this.sceneColumn(x, z, h, col); return; }
    // Eternal sunshine : rivière gelée dans les creux.
    if (biome === 'eternal_sunshine' && h < GROUND) {
      col(h, BLOCK.GRAVIER);
      for (let y = h + 1; y < GROUND - 1; y++) col(y, BLOCK.EAU);
      col(GROUND - 1, BLOCK.GLACE_CHARLES);
    } else {
      col(h, r < SCENE_R + 6 ? BLOCK.MARBRE_SCENE : top);
      if (r >= SCENE_R + 6) this.scatter(x, z, h, biome, col);
    }
    // Route de briques jaunes de glinda : du bord de la Scène jusqu'au sanctuaire.
    if (r >= SCENE_R + 1 && this.onYellowRoad(x, z) && h >= GROUND - 1) { col(h, BLOCK.BRIQUE_JAUNE); col(h + 1, BLOCK.AIR); col(h + 2, BLOCK.AIR); }
    this.features(x, z, h, col, get);
    const sh = this.shrineNear(x, z, 6);
    if (sh) this.shrineColumn(sh, x - sh.x, z - sh.z, col);
    const ec = this.ecrinNear(x, z, 3);
    if (ec) this.ecrinColumn(ec, x - ec.x, z - ec.z, col);
  }

  /** Cristaux de comète, rares, dans la pierre profonde (sous Y = 30). */
  oreAt(x, y, z) {
    if (y > 30) return false;
    const gx = Math.floor(x / 7), gy = Math.floor(y / 7), gz = Math.floor(z / 7);
    const h = hash2D(gx * 31 + gy, gz, this.seed + 901);
    if (h > 0.035) return false;
    const ox = gx * 7 + 3, oy = gy * 7 + 3, oz = gz * 7 + 3;
    return (x - ox) ** 2 + (y - oy) ** 2 + (z - oz) ** 2 <= 1.6;
  }

  onYellowRoad(x, z) {
    const a = biomeAngle(IOANNA_BIOMES.indexOf('glinda'));
    const ux = Math.cos(a), uz = Math.sin(a);
    const along = x * ux + z * uz, across = -x * uz + z * ux;
    if (along < SCENE_R - 1 || along > SHRINE_R - 6) return false;
    // La route serpente un peu (elle « suit » la route de briques jaunes, pas une règle).
    const wig = Math.sin(along / 13) * 4;
    return Math.abs(across - wig) <= 1.6;
  }

  /** Herbes, fleurs et petits décors posés sur la surface. */
  scatter(x, z, h, biome, col) {
    const v = hash2D(x, z, this.seed + 77);
    const put = (id) => col(h + 1, id);
    switch (biome) {
      case 'sweetener': if (v < 0.06) put(BLOCK.HERBE_HAUTE); else if (v < 0.075) put(BLOCK.PISSENLIT); else if (v < 0.082) { col(h + 1, withState(BLOCK.TOURNESOL, { half: 'lower' })); col(h + 2, withState(BLOCK.TOURNESOL, { half: 'upper' })); } break;
      case 'thank_u_next': if (v < 0.05) put(BLOCK.TULIPE_ROSE); else if (v < 0.07) put(BLOCK.PETALES_ROSES); else if (v < 0.075) put(BLOCK.TULIPE_BLANCHE); break;
      case 'dangerous_woman': if (v < 0.03) put(BLOCK.ROSE_NOIRE); else if (v < 0.045) { col(h + 1, withState(BLOCK.ROSIER, { half: 'lower' })); col(h + 2, withState(BLOCK.ROSIER, { half: 'upper' })); } break;
      case 'positions': if (v < 0.004) { col(h + 1, withState(BLOCK.ROSIER, { half: 'lower' })); col(h + 2, withState(BLOCK.ROSIER, { half: 'upper' })); } break;
      case 'yours_truly': if (v < 0.04) put(BLOCK.LAVANDE); else if (v < 0.055) put(BLOCK.MYOSOTIS); else if (v < 0.065) put(BLOCK.HERBE_HAUTE); break;
      case 'petal': if (v < 0.035) put(BLOCK.FLEUR_FISSURE); break;
      case 'glinda': if (v < 0.05) put(BLOCK.HERBE_HAUTE); else if (v < 0.065) put(BLOCK.ALLIUM); else if (v < 0.075) put(BLOCK.TULIPE_ROSE); break;
      case 'eternal_sunshine': if (v < 0.01) put(BLOCK.BUISSON_MORT); break;
      case 'my_everything': if (v < 0.006) put(BLOCK.PETIT_CRISTAL_AMETHYSTE); break;
      default: break;
    }
  }

  // --- La Scène -----------------------------------------------------------------------------------

  sceneColumn(x, z, h, col) {
    const r = Math.hypot(x, z);
    col(h, BLOCK.MARBRE_SCENE);
    // Liserés d'or (deux cercles) et rayons vers les neuf biomes.
    const ring = Math.abs(r - 20) < 0.55 || Math.abs(r - 31) < 0.55;
    const a = Math.atan2(z, x) - biomeAngle(0);
    const spoke = r > 6 && r < SOCLE_R - 1.5 && Math.abs(((a / SECTOR) % 1 + 1) % 1 - 0) * SECTOR * r < 0.6;
    if (ring || spoke) col(h, BLOCK.BLOC_OR);
    // Étoile centrale : diamants taillés.
    if (Math.abs(x) + Math.abs(z) <= 3 || (Math.abs(x) <= 5 && z === 0) || (Math.abs(z) <= 5 && x === 0)) col(h, BLOCK.DIAMANT_TAILLE);
    // Socles des clés, chacun sur une marche de marbre.
    for (const s of SOCLES) {
      if (x === s.x && z === s.z) { col(h + 1, BLOCK.SOCLE_CLE); return; }
    }
    // Portail d'arrivée (cadre et portail au sol).
    const dx = x - ARRIVAL_PORTAL.x, dz = z - ARRIVAL_PORTAL.z;
    if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2) {
      const corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      if (!corner) col(h + 1, Math.abs(dx) <= 1 && Math.abs(dz) <= 1 ? BLOCK.PORTAIL_IOANNA : BLOCK.CADRE_IOANNA);
    }
    // Colonnes autour de la Scène (une entre deux biomes), coiffées d'un cristal.
    for (let k = 0; k < 9; k++) {
      const ca = biomeAngle(k) + SECTOR / 2;
      const px = Math.round(Math.cos(ca) * 28), pz = Math.round(Math.sin(ca) * 28);
      if (x === px && z === pz) {
        for (let y = h + 1; y <= h + 6; y++) col(y, withState(BLOCK.PILIER_QUARTZ, { axis: 'y' }));
        col(h + 7, BLOCK.DIAMANT_TAILLE);
      }
    }
  }

  // --- Sanctuaires --------------------------------------------------------------------------------

  shrineColumn(s, dx, dz, col) {
    const base = this.shrineBase(s);
    const [floor, pillar, roof, light] = this.shrineMat[s.biome];
    const ax = Math.abs(dx), az = Math.abs(dz);
    if (ax > 6 || az > 6) return;
    for (let y = base - 3; y < base; y++) col(y, this.mat[s.biome][1]);
    col(base, ax === 6 || az === 6 ? this.mat[s.biome][0] : floor);
    for (let y = base + 1; y <= base + 8; y++) col(y, BLOCK.AIR);
    if (ax > 5 || az > 5) return;
    if (ax === 4 && az === 4) for (let y = base + 1; y <= base + 5; y++) col(y, pillar === BLOCK.PILIER_QUARTZ || pillar === BLOCK.BUCHE_BOULEAU ? withState(pillar, { axis: 'y' }) : pillar);
    if (ax <= 5 && az <= 5) col(base + 6, roof);
    if (ax <= 3 && az <= 3) col(base + 7, roof); // second gradin du toit
    if (ax === 0 && az === 0) {
      col(base + 1, BLOCK.MARBRE_SCENE);
      col(base + 2, withState(BLOCK.COFFRE, { facing: 's' }));
      col(base + 6, light);
    }
    if ((ax === 2 && az === 0) || (ax === 0 && az === 2)) col(base + 6, light);
  }

  // --- Écrins des collectors ---------------------------------------------------------------------
  // 7 × 7 : terrasse aux matières du sanctuaire, estrade de 5 × 5, quatre poteaux coiffés de leur lumière ; au
  // centre, une vitrine de 3 × 3 à montants d'or et vitres roses, posée sur un socle de marbre : le coffre est
  // dedans, une vitre manque au sud pour l'atteindre, et une lumière brille au milieu du toit.

  ecrinColumn(e, dx, dz, col) {
    const base = this.ecrinBase(e);
    const [floor, pillar, roof, light] = this.shrineMat[e.biome];
    const [top, sub] = this.mat[e.biome];
    const ax = Math.abs(dx), az = Math.abs(dz);
    if (ax > 3 || az > 3) return;
    for (let y = base - 3; y < base; y++) col(y, sub);
    col(base, ax === 3 || az === 3 ? top : floor);
    for (let y = base + 1; y <= base + 8; y++) col(y, BLOCK.AIR);
    if (ax === 3 || az === 3) return;
    col(base + 1, floor);                                   // estrade
    if (ax === 2 && az === 2) {
      const post = pillar === BLOCK.PILIER_QUARTZ || pillar === BLOCK.BUCHE_BOULEAU ? withState(pillar, { axis: 'y' }) : pillar;
      for (let y = base + 2; y <= base + 4; y++) col(y, post);
      col(base + 5, light);
      return;
    }
    if (ax > 1 || az > 1) return;
    col(base + 2, BLOCK.MARBRE_SCENE);                      // socle de la vitrine
    const corner = ax === 1 && az === 1;
    if (ax === 0 && az === 0) {
      col(base + 3, withState(BLOCK.COFFRE, { facing: 's' }));
      col(base + 5, light);
      return;
    }
    const opening = dx === 0 && dz === 1;                   // vitre manquante au sud, devant le coffre
    col(base + 3, corner ? BLOCK.BLOC_OR : opening ? BLOCK.AIR : BLOCK.VERRE_ROSE);
    col(base + 4, corner ? BLOCK.BLOC_OR : BLOCK.VERRE_ROSE);
    col(base + 5, corner ? BLOCK.BLOC_OR : roof);
  }

  // --- Décors sur la grille -----------------------------------------------------------------------

  /** Décor de la case (gx, gz) : { type, x, z, biome, h, rnd } ou null (mémorisé). */
  featureOf(gx, gz) {
    const key = gx * 100003 + gz;
    let f = this.featureCache.get(key);
    if (f !== undefined) return f;
    if (this.featureCache.size > 8192) this.featureCache.clear();
    f = null;
    const hv = (i) => hash2D(gx * 7 + i, gz * 13 - i, this.seed + 515);
    const x = gx * CELL + 10 + Math.floor(hv(1) * 20), z = gz * CELL + 10 + Math.floor(hv(2) * 20);
    const r = Math.hypot(x, z);
    if (r > SCENE_R + 18 && !this.shrineNear(x, z, 22) && !this.ecrinNear(x, z, 18)) {
      const biome = this.biomeKey(x, z);
      const pick = hv(3);
      const T = {
        yours_truly: pick < 0.6 ? 'cupcake' : 'piste',
        my_everything: pick < 0.6 ? 'cratere' : 'antenne',
        dangerous_woman: pick < 0.45 ? 'oreilles' : pick < 0.8 ? 'obelisque' : 'roseraie',
        sweetener: pick < 0.4 ? 'ile_envers' : pick < 0.85 ? 'arbre_soleil' : 'sucre',
        thank_u_next: pick < 0.55 ? 'anneau' : 'kiosque',
        positions: pick < 0.55 ? 'manoir' : 'roseraie',
        eternal_sunshine: pick < 0.4 ? 'lit_glace' : pick < 0.75 ? 'souvenirs' : 'maison_effacee',
        glinda: pick < 0.5 ? 'tour_emeraude' : 'bulle',
        petal: pick < 0.8 ? 'fleur_geante' : 'fleur_geante',
      }[biome];
      f = { type: T, x, z, biome, h: this.getHeight(x, z), v: hv(4), w: hv(5), axis: hv(6) < 0.5 ? 'x' : 'z' };
    }
    this.featureCache.set(key, f);
    return f;
  }

  features(x, z, h, col, get) {
    const gx0 = Math.floor(x / CELL), gz0 = Math.floor(z / CELL);
    for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) for (let gz = gz0 - 1; gz <= gz0 + 1; gz++) {
      const f = this.featureOf(gx, gz);
      if (!f) continue;
      const dx = x - f.x, dz = z - f.z;
      if (Math.abs(dx) > 14 || Math.abs(dz) > 14) continue;
      const fn = FEATURES[f.type];
      if (fn) fn(this, f, dx, dz, h, col, get);
    }
  }
}

// --- Décors ------------------------------------------------------------------------------------------
// fn(gen, f, dx, dz, h, col, get) : écrit la colonne (x = f.x + dx, z = f.z + dz), de sol h.

const FEATURES = {
  /** Cupcake au velours rouge (yours truly) : génoise rouge, glaçage crème qui coule, cerise. */
  cupcake(g, f, dx, dz, h, col) {
    const R = 3 + Math.round(f.v * 2), d = Math.hypot(dx, dz);
    if (d > R + 0.5) return;
    const base = f.h;
    const cake = 3 + Math.round(f.w * 2);
    for (let y = base + 1; y <= base + cake; y++) col(y, (dx + dz + y) % 3 === 0 ? BLOCK.VELOURS_ROUGE : BLOCK.LAINE_ROUGE);
    // Glaçage : dôme crème qui déborde un peu.
    const top = base + cake;
    const dome = Math.round(Math.sqrt(Math.max(0, (R + 0.5) ** 2 - d * d)) * 0.8);
    for (let y = top + 1; y <= top + dome; y++) col(y, BLOCK.LAINE_BLANCHE);
    if (d > R - 0.5 && hash2D(f.x + dx, f.z + dz, 31) < 0.5) col(top, BLOCK.LAINE_BLANCHE); // coulure
    if (dx === 0 && dz === 0) { col(top + dome + 1, BLOCK.LAINE_ROUGE); col(top + dome + 2, BLOCK.HERBE_HAUTE); }
  },
  /** Piste de danse rétro (yours truly) : damier, lampadaires aux coins. */
  piste(g, f, dx, dz, h, col) {
    const R = 5;
    if (Math.abs(dx) > R || Math.abs(dz) > R) return;
    col(f.h, BLOCK.DAMIER_RETRO);
    for (let y = f.h + 1; y <= f.h + 4; y++) col(y, BLOCK.AIR);
    if (Math.abs(dx) === R && Math.abs(dz) === R) { col(f.h + 1, BLOCK.LAMPADAIRE); col(f.h + 2, BLOCK.LAMPADAIRE); }
  },
  /** Cratère de comète (my everything) : cuvette, rebord, cristaux au fond. */
  cratere(g, f, dx, dz, h, col) {
    const R = 6 + f.v * 5, d = Math.hypot(dx, dz);
    if (d > R + 1.5) return;
    if (d > R) { col(h + 1, BLOCK.REGOLITHE); return; } // rebord
    const depth = Math.round((1 - (d / R) ** 2) * R * 0.55);
    for (let y = h - depth + 1; y <= h + 2; y++) col(y, BLOCK.AIR);
    col(h - depth, d < R * 0.3 ? BLOCK.CRISTAL_COMETE : BLOCK.REGOLITHE);
    if (d < R * 0.25 && hash2D(f.x + dx, f.z + dz, 41) < 0.5) col(h - depth + 1, BLOCK.CRISTAL_COMETE);
    if (dx === 0 && dz === 0) for (let y = h - depth + 1; y <= h - depth + 3; y++) col(y, BLOCK.CRISTAL_COMETE);
  },
  /** Antenne de métal (my everything, clip de Break Free) : mât, plateau, feu au sommet. */
  antenne(g, f, dx, dz, h, col) {
    const H = 10 + Math.round(f.v * 8);
    if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) {
      if (dx === 0 && dz === 0) { for (let y = f.h + 1; y <= f.h + H; y++) col(y, BLOCK.METAL_GALACTIQUE); col(f.h + H + 1, BLOCK.CRISTAL_COMETE); }
      else if (Math.abs(dx) + Math.abs(dz) === 1) { col(f.h + 1, BLOCK.METAL_GALACTIQUE); col(f.h + Math.round(H * 0.6), BLOCK.METAL_GALACTIQUE); }
    }
  },
  /** Oreilles de lapin (dangerous woman) : deux grandes oreilles de latex noir qui sortent de terre. */
  oreilles(g, f, dx, dz, h, col) {
    const H = 9 + Math.round(f.v * 6);
    const along = f.axis === 'x' ? dx : dz, across = f.axis === 'x' ? dz : dx;
    if (Math.abs(across) > 1) return;
    for (const side of [-3, 3]) {
      for (let i = 0; i <= H; i++) {
        const lean = Math.round((i / H) ** 2 * 2) * Math.sign(side); // les oreilles s'écartent en montant
        const w = i < H - 2 ? 1 : 0;
        if (Math.abs(along - side - lean) <= w && (across === 0 || i < H - 3)) {
          col(f.h + 1 + i, Math.abs(along - side - lean) === 0 && across === 0 && i > 2 && i < H - 2 ? BLOCK.VELOURS_ROUGE : BLOCK.LATEX_NOIR);
        }
      }
    }
  },
  /** Obélisque de latex (dangerous woman). */
  obelisque(g, f, dx, dz, h, col) {
    const H = 8 + Math.round(f.v * 10);
    const ad = Math.max(Math.abs(dx), Math.abs(dz));
    if (ad > 2) return;
    for (let i = 0; i <= H; i++) {
      const w = i < H * 0.3 ? 2 : i < H * 0.75 ? 1 : 0;
      if (ad <= w) col(f.h + 1 + i, i === H ? BLOCK.VELOURS_ROUGE : BLOCK.LATEX_NOIR);
    }
  },
  /** Massif de rosiers (dangerous woman, positions). */
  roseraie(g, f, dx, dz, h, col) {
    const d = Math.hypot(dx, dz);
    if (d > 4.5 || hash2D(f.x + dx, f.z + dz, 51) > 0.55) return;
    col(h + 1, withState(BLOCK.ROSIER, { half: 'lower' }));
    col(h + 2, withState(BLOCK.ROSIER, { half: 'upper' }));
  },
  /** Arbre du soleil (sweetener) : tronc de bouleau, couronne de feuilles crème. */
  arbre_soleil(g, f, dx, dz, h, col) {
    const H = 5 + Math.round(f.v * 3), R = 3;
    const d = Math.hypot(dx, dz);
    if (d > R + 0.5) return;
    if (dx === 0 && dz === 0) for (let y = f.h + 1; y <= f.h + H; y++) col(y, withState(BLOCK.BUCHE_BOULEAU, { axis: 'y' }));
    for (let y = f.h + H - 2; y <= f.h + H + 2; y++) {
      const rr = R - Math.abs(y - (f.h + H)) * 0.6;
      if (d <= rr && !(dx === 0 && dz === 0 && y <= f.h + H)) col(y, BLOCK.FEUILLES_SOLEIL);
    }
  },
  /**
   * Île à l'envers (sweetener, la pochette et le clip de no tears left to cry) : une île flottante dont
   * l'herbe est dessous, et un arbre qui pend vers le sol.
   */
  ile_envers(g, f, dx, dz, h, col) {
    const R = 5 + f.v * 3, d = Math.hypot(dx, dz);
    if (d > R) return;
    const y0 = f.h + 22 + Math.round(f.w * 10); // dessous de l'île (le côté herbe)
    const thick = Math.round((1 - (d / R) ** 2) * R * 0.8) + 1;
    col(y0, BLOCK.HERBE_SUCREE);
    for (let y = y0 + 1; y <= y0 + thick; y++) col(y, y === y0 + thick ? BLOCK.SUCRE_CRISTAL : BLOCK.TERRE_MIEL);
    // L'arbre pend sous l'île.
    const td = Math.hypot(dx, dz);
    if (dx === 0 && dz === 0) for (let y = y0 - 5; y < y0; y++) col(y, withState(BLOCK.BUCHE_BOULEAU, { axis: 'y' }));
    for (let y = y0 - 8; y <= y0 - 4; y++) {
      const rr = 2.6 - Math.abs(y - (y0 - 6)) * 0.6;
      if (td <= rr && !(dx === 0 && dz === 0 && y >= y0 - 5)) col(y, BLOCK.FEUILLES_SOLEIL);
    }
  },
  /** Amas de cristaux de sucre (sweetener). */
  sucre(g, f, dx, dz, h, col) {
    const d = Math.hypot(dx, dz);
    if (d > 3.5) return;
    const H = Math.round((3.5 - d) * 1.4 + hash2D(f.x + dx, f.z + dz, 61) * 2);
    for (let y = h + 1; y <= h + H; y++) col(y, BLOCK.SUCRE_CRISTAL);
  },
  /** Anneau géant (thank u, next, 7 rings) : un anneau d'or dressé, une pierre taillée au sommet. */
  anneau(g, f, dx, dz, h, col) {
    const along = f.axis === 'x' ? dx : dz, across = f.axis === 'x' ? dz : dx;
    if (Math.abs(across) > 0) return;
    const R = 5 + Math.round(f.v * 2), cy = f.h + R + 1;
    for (let y = f.h + 1; y <= cy + R + 3; y++) {
      const d = Math.hypot(along, y - cy);
      if (Math.abs(d - R) < 0.62) col(y, BLOCK.BLOC_OR);
    }
    // Le brillant, serti au sommet de l'anneau.
    if (Math.abs(along) <= 1) { col(cy + R + 1, BLOCK.DIAMANT_TAILLE); if (along === 0) col(cy + R + 2, BLOCK.DIAMANT_TAILLE); }
  },
  /** Kiosque de marbre rose (thank u, next). */
  kiosque(g, f, dx, dz, h, col) {
    const ax = Math.abs(dx), az = Math.abs(dz);
    if (ax > 4 || az > 4) return;
    col(f.h, BLOCK.MARBRE_ROSE);
    for (let y = f.h + 1; y <= f.h + 5; y++) col(y, BLOCK.AIR);
    if (ax === 3 && az === 3) for (let y = f.h + 1; y <= f.h + 4; y++) col(y, BLOCK.MARBRE_ROSE);
    if (ax <= 4 && az <= 4) col(f.h + 5, BLOCK.MARBRE_ROSE);
    if (ax <= 2 && az <= 2) col(f.h + 6, BLOCK.MARBRE_ROSE);
    if (ax === 0 && az === 0) { col(f.h + 7, BLOCK.DIAMANT_TAILLE); col(f.h + 1, BLOCK.LAINE_ROSE); }
  },
  /** Manoir blanc (positions) : façade à colonnes, toit plat, moquette du bureau ovale. */
  manoir(g, f, dx, dz, h, col) {
    const along = f.axis === 'x' ? dx : dz, across = f.axis === 'x' ? dz : dx;
    const L = 9, Wd = 5, H = 6;
    const aa = Math.abs(along), ac = Math.abs(across);
    if (aa > L + 1 || ac > Wd + 3) return;
    const y0 = f.h;
    // Pelouse et allée.
    if (ac > Wd) { col(y0, across > 0 && aa <= 1 ? BLOCK.MARBRE_BLANC : BLOCK.PELOUSE_PRESIDENTIELLE); for (let y = y0 + 1; y <= y0 + H + 2; y++) col(y, BLOCK.AIR); }
    // Portique : colonnes devant la façade.
    if (across === Wd + 2 && aa <= 4 && aa % 2 === 0) { for (let y = y0 + 1; y <= y0 + H; y++) col(y, withState(BLOCK.PILIER_QUARTZ, { axis: 'y' })); }
    if (across >= Wd + 1 && across <= Wd + 2 && aa <= 5) col(y0 + H + 1, BLOCK.MARBRE_BLANC);
    if (ac > Wd || aa > L) return;
    col(y0, BLOCK.MARBRE_BLANC);
    const wall = aa === L || ac === Wd;
    for (let y = y0 + 1; y <= y0 + H; y++) {
      if (wall) {
        const window = (y === y0 + 2 || y === y0 + 3 || y === y0 + 5) && (aa % 3 === 1) && !(aa === L && ac === Wd);
        const door = across === Wd && aa === 0 && y <= y0 + 2;
        col(y, door ? BLOCK.AIR : window ? BLOCK.VITRE : BLOCK.MARBRE_BLANC);
      } else col(y, y === y0 + 4 ? BLOCK.MARBRE_BLANC : BLOCK.AIR);
    }
    if (!wall) { col(y0, BLOCK.MOQUETTE_OVALE); col(y0 + 4, BLOCK.MARBRE_BLANC); }
    if (!wall && aa === 0 && across === 0) col(y0 + 3, BLOCK.LANTERNE);
    col(y0 + H + 1, aa === L || ac === Wd ? BLOCK.QUARTZ_LISSE : BLOCK.MARBRE_BLANC);
    if (aa === 0 && ac === 0) { col(y0 + H + 2, BLOCK.PILIER_QUARTZ); col(y0 + H + 3, BLOCK.PILIER_QUARTZ); col(y0 + H + 4, BLOCK.BANNIERE_ROUGE); }
  },
  /** Lit sur la glace (eternal sunshine : le lit sur la plage, le lac gelé), avec un souvenir à côté. */
  lit_glace(g, f, dx, dz, h, col) {
    const along = f.axis === 'x' ? dx : dz, across = f.axis === 'x' ? dz : dx;
    if (Math.abs(across) > 2 || along < -2 || along > 3) return;
    const y = Math.max(h, GROUND - 1);
    if (across === 0 && (along === 0 || along === 1)) {
      const facing = f.axis === 'x' ? 'e' : 's';
      col(y + 1, withState(BLOCK.LIT_BLEU, { facing, part: along === 0 ? 'foot' : 'head' }));
    }
    if (across === 2 && along === 1) { col(y + 1, BLOCK.NEIGE_BLEUTEE); col(y + 2, BLOCK.FRAGMENT_SOUVENIR); }
  },
  /** Souvenirs flottants (eternal sunshine) : des instantanés suspendus en l'air, qui s'effacent. */
  souvenirs(g, f, dx, dz, h, col) {
    if (Math.abs(dx) > 7 || Math.abs(dz) > 7) return;
    const v = hash2D(f.x + dx, f.z + dz, 71);
    if (v > 0.06) return;
    col(Math.max(h, GROUND - 1) + 3 + Math.floor(v * 120), BLOCK.FRAGMENT_SOUVENIR);
  },
  /** Maison effacée (eternal sunshine) : un chalet dont des pans entiers ont disparu. */
  maison_effacee(g, f, dx, dz, h, col) {
    const ax = Math.abs(dx), az = Math.abs(dz);
    if (ax > 4 || az > 3) return;
    const y0 = Math.max(f.h, GROUND - 1);
    col(y0, BLOCK.PLANCHES_CHENE);
    // Effacement : plus on va vers l'est, plus il manque de blocs.
    const gone = (y) => hash2D(f.x + dx * 3 + y, f.z + dz * 5, 81) < (dx + 4) / 9;
    for (let y = y0 + 1; y <= y0 + 4; y++) {
      const wall = ax === 4 || az === 3;
      if (wall && !gone(y)) col(y, y === y0 + 2 && (ax === 2 || az === 1) && !(ax === 4 && az === 3) ? BLOCK.VITRE : BLOCK.PLANCHES_CHENE);
      else col(y, BLOCK.AIR);
    }
    const roofY = y0 + 5 + Math.max(0, 3 - az);
    if (!gone(roofY)) col(roofY, BLOCK.NEIGE_BLEUTEE);
    if (dx === -2 && dz === 0) col(y0 + 1, BLOCK.FRAGMENT_SOUVENIR);
  },
  /** Tour d'émeraude (glinda, la Cité d'émeraude). */
  tour_emeraude(g, f, dx, dz, h, col) {
    const H = 14 + Math.round(f.v * 14), d = Math.hypot(dx, dz);
    if (d > 3.6) return;
    for (let i = 0; i <= H + 6; i++) {
      const R = i < H ? 3.2 - (i / H) * 0.8 : 2.4 * (1 - (i - H) / 6);
      if (d <= R) col(f.h + 1 + i, i < H && d > R - 1 && i % 5 === 3 && (dx + dz) % 2 === 0 ? BLOCK.BULLE_ROSE : BLOCK.EMERAUDE_OZ);
    }
  },
  /** Bulle (glinda arrive dans sa bulle rose) : une grande sphère creuse posée en l'air. */
  bulle(g, f, dx, dz, h, col) {
    const R = 4 + f.v * 2, d2 = dx * dx + dz * dz;
    if (d2 > R * R) return;
    const cy = f.h + R + 3 + Math.round(f.w * 6);
    const half = Math.sqrt(R * R - d2);
    const lo = Math.round(cy - half), hi = Math.round(cy + half);
    col(lo, BLOCK.BULLE_ROSE); col(hi, BLOCK.BULLE_ROSE);
    if (R * R - d2 < R * 2.2) for (let y = lo; y <= hi; y++) col(y, BLOCK.BULLE_ROSE); // bord de la sphère
  },
  /** Fleur géante (petal : la vie qui pousse dans les fissures du béton froid). */
  fleur_geante(g, f, dx, dz, h, col) {
    const H = 7 + Math.round(f.v * 8), R = 3 + Math.round(f.w * 2);
    const d = Math.hypot(dx, dz);
    if (d > R + 0.5) return;
    if (dx === 0 && dz === 0) for (let y = f.h + 1; y <= f.h + H; y++) col(y, withState(BLOCK.TIGE_GEANTE, { axis: 'y' }));
    const top = f.h + H;
    // Corolle : pétales en couronne qui se relèvent au bord, cœur doré.
    if (d <= 1.2) col(top + 1, BLOCK.BLOC_OR);
    else if (d <= R + 0.5) {
      const ang = Math.atan2(dz, dx);
      const petal = Math.cos(ang * 5) > -0.2;
      if (petal) col(top + 1 + (d > R - 0.8 ? 1 : 0), BLOCK.PETALE_GEANT);
    }
    // Deux feuilles sur la tige.
    if (Math.abs(dz) === 0 && Math.abs(dx) <= 2 && dx !== 0) col(f.h + Math.round(H * 0.45) + (dx > 0 ? 0 : 2), BLOCK.FEUILLES_SOLEIL);
  },
};
