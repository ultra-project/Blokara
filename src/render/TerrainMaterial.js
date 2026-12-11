import * as THREE from 'three';
import { GLSL_NOISE, GLSL_LIGHT } from './shaderLib.js';
import { PATTERNS, BLOCK_COUNT } from '../world/blocks.js';
import { SPRITE_TILE, SPRITE_COUNT } from '../world/mesher.js';
import { spritePixels } from '../items/icons.js';
import { EXPLOSIVE_GLSL } from '../items/explosiveTexture.js';
import { LOG_WOODS } from '../world/logWoods.js';
import { texAtlasPixels, texAtlasSize, TEX_VARIANT, TEX_ROLES, TEX_DRAWS } from '../world/blockTextures.js';

// Constantes GLSL générées depuis la liste des motifs (blocks.js) : P_STONE, P_GRASS…
const PATTERN_DEFINES = PATTERNS.map((p, i) => `#define P_${p.toUpperCase()} ${i}.0`).join('\n');

/**
 * Matériau du terrain : MeshStandardMaterial (PBR, ombres, brouillard) enrichi par injection :
 *  - motifs pixel-art 16×16 calculés en espace monde (pas d'atlas de textures)
 *  - éclairage par sommet (ombrage directionnel × occlusion ambiante) cuit par le mailleur
 *  - feuilles et plantes animées par le vent, lave animée et émissive, flamme des torches
 *  - lumière du ciel et des blocs (attribut `lightLevels`, 0..1 par sommet, lissée par le mailleur) :
 *      · le soleil/la lune (lumière directe + ombres portées) et l'ambiance hémisphérique sont
 *        modulés par la lumière du ciel du sommet : une grotte reste sombre en plein jour ;
 *      · la lumière des blocs (torches, lave) s'ajoute en teinte chaude, seulement pour la part qui
 *        dépasse la lumière du ciel du moment : luminosité = max(ciel × jour/nuit, bloc) ;
 *      · un minimum très faible évite le noir total ;
 *      · sous terre, le brouillard tire vers le noir et non vers la couleur du ciel.
 *  - couches de rendu :
 *      · « cutout » : les pixels transparents des motifs (feuilles ajourées, verre, fenêtres de porte,
 *        échelles, barreaux) et des sprites (plantes, cultures, lianes, nénuphar) sont rejetés (discard) ;
 *        les sprites viennent d'un petit atlas généré par code (items/icons.js), une tuile 16×16 par état ;
 *      · « translucent » (glace) : rendue opaque, bleutée, givrée et striée — une vraie translucidité
 *        demanderait un troisième maillage trié par chunk (Chunk.js / World.js), hors de ce module.
 *  - ombres portées : un matériau de profondeur dédié rejette les mêmes pixels (sprites et motifs
 *    ajourés) ; le verre ne projette pas d'ombre.
 *
 * Attributs du mailleur (voir mesher.js) : blockInfo = (motif + 64 × variante,
 * type de face + 8 × (u + 64 × v), ombrage). Variante : essence de bois (planches), 4 × essence + partie
 * (portes, trappes), fil du bois tourné (bûches, foin), partie de vitre/barreaux, ou tuile de sprite.
 */

/** Atlas des sprites : 16 tuiles de 16×16 par ligne, ligne 0 de chaque tuile = bas du sprite. */
function createSpriteAtlas() {
  const rows = Math.max(1, Math.ceil(SPRITE_COUNT / 16));
  const w = 256, h = rows * 16;
  const data = new Uint8Array(w * h * 4);
  for (let num = 0; num < BLOCK_COUNT; num++) {
    const tile = SPRITE_TILE[num];
    if (tile < 0) continue;
    const px = spritePixels(num);
    const ox = (tile % 16) * 16, oy = Math.floor(tile / 16) * 16;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const from = ((15 - y) * 16 + x) * 4, to = ((oy + y) * w + ox + x) * 4;
        data[to] = px[from]; data[to + 1] = px[from + 1]; data[to + 2] = px[from + 2]; data[to + 3] = px[from + 3];
      }
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Atlas des textures peintes (world/blockTextures.js) : 64 tuiles de 16×16 par ligne. Peint dans un
 * worker (texAtlasWorker.js) pendant que les premiers chunks se génèrent ; sans worker, sur place.
 */
function createBlockTexAtlas() {
  const { width, height } = texAtlasSize();
  const tex = new THREE.DataTexture(new Uint8Array(width * height * 4), width, height, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  const fill = (data) => { tex.image.data.set(data); tex.needsUpdate = true; };
  let worker = null;
  try {
    if (typeof Worker !== 'undefined') worker = new Worker(new URL('../world/texAtlasWorker.js', import.meta.url), { type: 'module' });
  } catch { worker = null; }
  if (worker) {
    worker.onmessage = (e) => { fill(e.data); worker.terminate(); };
    worker.onerror = () => { worker.terminate(); fill(texAtlasPixels().data); };
  } else fill(texAtlasPixels().data);
  return tex;
}

// Décodage des attributs, commun au matériau de terrain et au matériau de profondeur.
const GLSL_DECODE_PARS = /* glsl */ `
  attribute vec3 blockInfo;
  varying vec3 vBlockInfo;  // (motif, type de face, ombrage × AO)
  varying float vVariant;   // variante du motif ou tuile de sprite
  varying vec2 vSprite;     // coordonnées dans le sprite, 0..1
  varying vec3 vWorldPos;   // position au repos (les motifs ne glissent pas quand le vent agite le bloc)
  varying vec3 vFaceNormal;
  uniform float uTime;
  uniform float uStorm;     // vent de la météo (render/Weather.js) : feuillages et plantes s'agitent
`;
const GLSL_DECODE = /* glsl */ `
  float bVariantV = floor(blockInfo.x / 64.0 + 0.004);
  float bPatV = blockInfo.x - 64.0 * bVariantV;
  float bUvV = floor(blockInfo.y / 8.0 + 0.03);
  float bTypeV = blockInfo.y - 8.0 * bUvV;
  float bVV = floor(bUvV / 64.0 + 0.004);
  vSprite = vec2(bUvV - 64.0 * bVV, bVV) / 16.0;
  vVariant = bVariantV;
  vBlockInfo = vec3(bPatV, bTypeV, blockInfo.z);
  vec3 transformed = vec3(position);
  vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
  vWorldPos = wp;
  vFaceNormal = normal;
  if (abs(bPatV - P_LEAVES) < 0.5) {
    // Tempête : l'amplitude grandit et des rafales rapides s'ajoutent (la fréquence ne change pas,
    // sinon la phase sauterait pendant que le vent forcit).
    float sway = (sin(uTime * 1.6 + wp.x * 0.5 + wp.z * 0.3) * 0.05
               + sin(uTime * 2.7 + wp.y * 0.8) * 0.025) * (1.0 + uStorm * 1.6)
               + sin(uTime * 6.3 + wp.x * 1.1 + wp.y * 0.7) * 0.035 * uStorm;
    transformed.x += sway;
    transformed.z += sway * 0.6;
  }
  if (bTypeV > 4.5) {
    // Plantes : le haut se balance, le pied reste fixe (plantes hautes : continuité entre les moitiés).
    float amount = bTypeV < 5.5 ? vSprite.y : bTypeV < 6.5 ? vSprite.y * 0.5 : 0.5 + vSprite.y * 0.5;
    vec2 cellP = floor(wp.xz + 0.5);
    float sway = (sin(uTime * 1.9 + cellP.x * 0.9 + cellP.y * 0.6) * 0.06
               + sin(uTime * 3.1 + cellP.y * 1.3) * 0.025) * (1.0 + uStorm * 1.8)
               + sin(uTime * 7.1 + cellP.x * 1.7 + cellP.y * 0.4) * 0.05 * uStorm;
    transformed.x += sway * amount;
    transformed.z += sway * 0.7 * amount;
  }
`;

// Fonctions communes des fragments : plan de face, sprites, pixels ajourés.
const GLSL_FRAG_COMMON = /* glsl */ `
  uniform sampler2D uSprites;
  uniform sampler2D uBlockTex;
  // Texture peinte : variante = ${TEX_VARIANT} + ${TEX_ROLES} × jeu + rôle ; ${TEX_DRAWS} tirages par rôle.
  vec3 blockTexel(float variant, float draw, vec2 p) {
    float tile = (variant - ${TEX_VARIANT}.0) * ${TEX_DRAWS}.0 + draw;
    float row = floor(tile / 64.0 + 0.004);
    return texelFetch(uBlockTex, ivec2(int(tile - row * 64.0) * 16 + int(p.x), int(row) * 16 + int(p.y)), 0).rgb;
  }
  /** Opacité du même texel : < 0,5 ajouré (verre, grilles, fenêtres) ; < 0,98 visible sans ombre portée. */
  float blockTexA(float variant, float draw, vec2 p) {
    float tile = (variant - ${TEX_VARIANT}.0) * ${TEX_DRAWS}.0 + draw;
    float row = floor(tile / 64.0 + 0.004);
    return texelFetch(uBlockTex, ivec2(int(tile - row * 64.0) * 16 + int(p.x), int(row) * 16 + int(p.y)), 0).a;
  }
  /** Tirage (0..${TEX_DRAWS - 1}) d'une face peinte, choisi par bloc et par face. */
  float blockTexDraw(vec3 wpos, vec3 n) {
    vec3 bp = floor(wpos - n * 0.01);
    return min(floor(hash21(bp.xz * 1.31 + bp.y * vec2(0.71, 1.93) + n.xz * 3.7 + n.y * 5.3) * ${TEX_DRAWS}.0), ${TEX_DRAWS - 1}.0);
  }
  vec4 spriteTexel(float tile, vec2 uv) {
    vec2 px = clamp(floor(uv * 16.0), 0.0, 15.0);
    float row = floor(tile / 16.0 + 0.004);
    return texelFetch(uSprites, ivec2(int(tile - row * 16.0) * 16 + int(px.x), int(row) * 16 + int(px.y)), 0);
  }
  vec2 facePlane(vec3 p, vec3 n) {
    vec3 a = abs(n);
    if (a.y > 0.5) return p.xz;
    if (a.x > 0.5) return vec2(p.z, p.y);
    return vec2(p.x, p.y);
  }
  bool inPx(vec2 p, vec2 lo, vec2 hi) { // pixels lo..hi inclus (coordonnées 0..15)
    return p.x >= lo.x && p.x <= hi.x && p.y >= lo.y && p.y <= hi.y;
  }
  // Fenêtres des portes (part 1 = haut de porte) et des trappes (part 3), une forme par essence.
  bool woodWindow(float ess, float part, vec2 p) {
    if (part == 3.0) {
      if (ess == 0.0) return inPx(p, vec2(3.0, 3.0), vec2(6.0, 6.0)) || inPx(p, vec2(9.0, 3.0), vec2(12.0, 6.0))
                          || inPx(p, vec2(3.0, 9.0), vec2(6.0, 12.0)) || inPx(p, vec2(9.0, 9.0), vec2(12.0, 12.0));
      if (ess == 2.0) return inPx(p, vec2(3.0), vec2(12.0)) && mod(p.x, 3.0) == 1.0 && mod(p.y, 3.0) == 1.0;
      if (ess == 3.0) return inPx(p, vec2(4.0), vec2(11.0)) && p.x != 7.0 && p.x != 8.0;
      if (ess == 4.0) return (p.x == 4.0 || p.x == 5.0 || p.x == 10.0 || p.x == 11.0) && inPx(p, vec2(0.0, 3.0), vec2(15.0, 12.0));
      if (ess == 6.0) return length(p + 0.5 - 8.0) < 4.6 && p.x != 7.0 && p.x != 8.0 && p.y != 7.0 && p.y != 8.0;
      return false;
    }
    if (part != 1.0) return false;
    if (ess == 0.0) return (inPx(p, vec2(3.0, 5.0), vec2(6.0, 12.0)) || inPx(p, vec2(9.0, 5.0), vec2(12.0, 12.0)));
    if (ess == 2.0) return inPx(p, vec2(3.0, 4.0), vec2(12.0, 12.0)) && mod(p.x, 3.0) != 2.0 && mod(p.y, 3.0) != 0.0;
    if (ess == 3.0) return inPx(p, vec2(4.0, 6.0), vec2(11.0, 12.0)) && p.x != 7.0 && p.x != 8.0 && p.y != 9.0;
    if (ess == 4.0) return (p.x == 4.0 || p.x == 5.0 || p.x == 10.0 || p.x == 11.0) && inPx(p, vec2(0.0, 3.0), vec2(15.0, 12.0));
    if (ess == 5.0) return inPx(p, vec2(6.0, 7.0), vec2(9.0, 11.0));
    if (ess == 6.0) return length(p + 0.5 - vec2(8.0, 8.5)) < 4.6 && p.x != 7.0 && p.x != 8.0 && p.y != 8.0;
    return false;
  }
  // Verre : cadre d'un pixel et quelques reflets, le reste est transparent.
  bool glassPixel(vec2 p) {
    if (p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0) return true;
    float d = p.x + p.y;
    if ((d == 17.0 || d == 18.0) && p.x >= 9.0 && p.x <= 13.0) return true;
    if (d == 10.0 && p.x >= 3.0 && p.x <= 6.0) return true;
    return false;
  }
  /**
   * Verre raccordé (mesher.js, GLASS_CONNECTED) : masque des voisins du même verre dans le plan de la face,
   * −1 si la face n'est pas raccordée. Le code voyage dans les coordonnées de sprite (inutiles aux cubes).
   */
  float glassMask(vec2 spr) {
    vec2 uv = floor(spr * 16.0 + 0.5);
    float c = uv.x + 64.0 * uv.y;
    return c > 255.5 ? c - 256.0 : -1.0;
  }
  bool glassBit(float m, float bit) { return mod(floor(m / bit + 0.01), 2.0) > 0.5; }
  /**
   * Pixel d'une grande vitre : 0 ajouré, 1 cadre clair (haut, gauche), 2 cadre sombre (bas, droite),
   * 3 reflet vif, 4 reflet doux, 5 et 6 liseré intérieur (verre teinté). Le cadre n'existe que sur les bords
   * libres (et aux coins rentrants) ; les reflets sont tracés en coordonnées monde : de longues diagonales qui
   * traversent la vitre d'un bloc à l'autre, comme sur une vraie baie vitrée.
   */
  float glassKind(vec2 p, vec2 plane, float m, bool inner) {
    bool cL = glassBit(m, 1.0), cR = glassBit(m, 2.0), cD = glassBit(m, 4.0), cU = glassBit(m, 8.0);
    if ((p.x == 0.0 && !cL) || (p.y == 15.0 && !cU)) return 1.0;
    if ((p.x == 15.0 && !cR) || (p.y == 0.0 && !cD)) return 2.0;
    // Coins rentrants (vitre en L) : un pixel de cadre là où la diagonale manque.
    if (p.x == 0.0 && p.y == 0.0 && !glassBit(m, 16.0)) return 1.0;
    if (p.x == 15.0 && p.y == 0.0 && !glassBit(m, 32.0)) return 2.0;
    if (p.x == 0.0 && p.y == 15.0 && !glassBit(m, 64.0)) return 1.0;
    if (p.x == 15.0 && p.y == 15.0 && !glassBit(m, 128.0)) return 1.0;
    if (inner) {
      bool spanY = (p.y >= 2.0 || cD) && (p.y <= 13.0 || cU);
      bool spanX = (p.x >= 2.0 || cL) && (p.x <= 13.0 || cR);
      if ((p.x == 2.0 && !cL && spanY) || (p.y == 13.0 && !cU && spanX)) return 5.0;
      if ((p.x == 13.0 && !cR && spanY) || (p.y == 2.0 && !cD && spanX)) return 6.0;
    }
    // Reflets : bandes en diagonale tous les 40 pixels (2,5 blocs), coupées en longs tronçons au hasard.
    vec2 w = floor(plane * 16.0);
    float d = w.y - w.x, s = w.x + w.y;
    float band = floor(d / 40.0), k = d - 40.0 * band;
    if (k < 1.5 && hash21(vec2(band, floor(s / 26.0)) + 3.7) > 0.42) return k < 0.5 ? 3.0 : 4.0;
    if (k > 6.5 && k < 7.5 && hash21(vec2(band, floor(s / 10.0)) + 9.1) > 0.55) return 4.0;
    return 0.0;
  }
  bool glassInner(float pat, float variant) {
    return pat == P_NONE && variant >= ${TEX_VARIANT}.0 && blockTexA(variant, 0.0, vec2(2.0, 12.0)) > 0.5;
  }
  /**
   * Pixel transparent d'un motif « cutout » ? (même test pour le rendu et pour les ombres)
   * face : type de face (0..3), variant : variante (voir l'en-tête).
   */
  /** Feu de camp : hauteur (pixels au-dessus des bûches) de chaque colonne des langues de flamme. */
  float campFlameH(float c) {
    return c < 0.5 ? 5.0 : c < 1.5 ? 9.0 : c < 2.5 ? 7.0 : c < 3.5 ? 11.0 : c < 4.5 ? 12.0 : c < 5.5 ? 8.0 : c < 6.5 ? 10.0 : 4.0;
  }
  bool patternHole(float pat, float variant, float face, vec3 wpos, vec3 n) {
    if (face > 2.5) {
      // Flammes du feu de camp (variantes 12 et 13) : langues découpées.
      if (face > 3.5 || variant < 11.5 || variant > 13.5) return false;
      // Ni dessus ni dessous (la bande du haut flotterait au-dessus des langues courtes), ni les bouts
      // d'un pixel des deux nappes croisées (en x ou z = 4 et 12).
      if (abs(n.y) > 0.5) return true;
      float d = dot(fract(wpos - n * 0.01), abs(n)) * 16.0;
      if (abs(d - 4.0) < 0.6 || abs(d - 12.0) < 0.6) return true;
      vec2 fp = floor(fract(facePlane(wpos - n * 0.01, n)) * 16.0);
      float c = fp.x - 4.0;
      return c < 0.0 || c > 7.0 || fp.y - 1.0 >= campFlameH(c);
    }
    vec2 plane = facePlane(wpos - n * 0.01, n);
    vec2 p = floor(fract(plane) * 16.0);
    float gm = glassMask(vSprite);
    if (gm >= 0.0) return glassKind(p, plane, gm, glassInner(pat, variant)) < 0.5;
    if (pat == P_NONE && variant >= ${TEX_VARIANT}.0) return blockTexA(variant, blockTexDraw(wpos, n), p) < 0.5;
    if (pat == P_LEAVES) return hash21(floor(plane * 16.0) / 16.0 + 31.7) > 0.84;
    if (pat == P_GLASS) return variant < 0.5 && !glassPixel(p);
    if (pat == P_LADDER) {
      bool rail = p.x == 2.0 || p.x == 3.0 || p.x == 12.0 || p.x == 13.0;
      bool rung = mod(p.y, 4.0) == 2.0 && p.x > 1.0 && p.x < 14.0;
      return !(rail || rung);
    }
    if (pat == P_METAL && variant > 0.5 && variant < 1.5) {
      // Barreaux de fer : barres verticales de 2 pixels, traverses en haut et en bas.
      return !(mod(p.x, 4.0) == 1.0 || mod(p.x, 4.0) == 2.0 || p.y == 1.0 || p.y == 14.0);
    }
    // Établi : dents de la scie accrochée au flanc (un pixel sur deux au bas de la lame).
    // La lame s'effile vers la pointe (variante 29 + pixel de la pointe, voir mesher.js sawRole).
    // Métier à tisser : fils de chaîne d'un pixel, un sur deux.
    if (pat == P_TABLE && variant > 98.5 && variant < 99.5) return face > 1.5 && mod(p.x, 2.0) == 1.0;
    if (pat == P_TABLE && variant > 28.5 && variant < 47.5 && face > 1.5) {
      float tip = variant - 29.0;
      float d = tip < 8.0 ? p.x - tip : tip - p.x;
      return (p.y == 5.0 && mod(p.x, 2.0) == 1.0) || p.y > 6.0 + d * 0.6;
    }
    if (pat == P_DOOR) {
      float ess = floor(variant / 4.0 + 0.01);
      return woodWindow(ess, variant - 4.0 * ess, p);
    }
    return false;
  }
`;

/** Couleurs des livres de la bibliothèque (choisies au hasard par pixel de colonne). */
/**
 * Bûches (motif 'log') : écorce et cernes. Tout est tracé en pixels du monde (16 par bloc) : deux bûches
 * empilées, ou couchées bout à bout, forment un seul tronc dont les sillons, plaques et lenticelles se
 * poursuivent d'un bloc à l'autre. Variante = 4 × n° de bois (world/logWoods.js) + 2 × tout écorce + fil tourné.
 */
const LOG_WOOD_COUNT = Math.max(1, LOG_WOODS.length);
const LOG_WOOD_LIST = (LOG_WOODS.length ? LOG_WOODS : [{ bark: [0.42, 0.29, 0.17], style: 0 }])
  .map((w) => `vec4(${w.bark.map((c) => c.toFixed(4)).join(', ')}, ${w.style.toFixed(1)})`).join(',\n    ');
const GLSL_LOGS = /* glsl */ `
  const vec4 LOG_WOODS[${LOG_WOOD_COUNT}] = vec4[${LOG_WOOD_COUNT}](
    ${LOG_WOOD_LIST}
  );
  vec4 logWood(float i) { return LOG_WOODS[int(clamp(i, 0.0, ${LOG_WOOD_COUNT - 1}.0))]; }

  // Chêne, érable, saule… : crêtes liégeuses séparées par des sillons profonds qui serpentent le long du
  // tronc ; les crêtes se cassent en plaques, plus claires sur l'arête éclairée.
  float barkFurrowed(float a, float s) {
    float wa = a + (valueNoise(vec2(s * 0.085, a * 0.06)) - 0.5) * 6.0 + (valueNoise(vec2(s * 0.31, a * 0.2 + 7.0)) - 0.5) * 1.4;
    float r = floor(wa / 5.0), q = wa - r * 5.0;
    float ph = hash21(vec2(r, 3.3)) * 17.0;
    float seg = floor((s + ph) / 10.0), sq = s + ph - seg * 10.0;
    float d = q < 1.0 ? 0.42 : q < 1.8 ? 0.66 : q < 3.4 ? 0.98 : q < 4.3 ? 1.1 : 0.9;
    d *= 0.88 + 0.24 * hash21(vec2(r, seg) + 4.1);
    if (sq < 1.0 && q > 1.4 && hash21(vec2(r, seg) + 8.7) > 0.3) d *= 0.6;       // cassure entre deux plaques
    else if (sq < 2.0 && q > 1.4 && q < 3.4) d *= 1.06;                           // bord relevé de la plaque
    return d * mix(0.93, 1.07, hash21(vec2(a, s) + 0.5));
  }
  // Épicéa, acacia : écailles qui se chevauchent en quinconce ; le bas de chaque écaille fait de l'ombre.
  float barkPlated(float a, float s) {
    float c = floor(a / 4.0), qx = a - c * 4.0;
    float off = floor(hash21(vec2(c, 1.7)) * 7.0);
    float row = floor((s + off) / 6.0), qy = s + off - row * 6.0;
    float d = 0.82 + 0.3 * hash21(vec2(c, row) + 2.3);
    if (qy < 1.0) d *= 0.5;
    else if (qy < 2.0) d *= 0.8;
    else if (qy > 4.5) d *= 1.12;
    if (qx < 1.0) d *= 0.72;
    else if (qx > 2.5) d *= 1.05;
    return d * mix(0.94, 1.06, hash21(vec2(a, s) + 1.5));
  }
  // Bouleau : écorce claire et mate, lenticelles noires en tirets horizontaux, grandes cicatrices sombres.
  float barkBirch(float a, float s, out float scar) {
    float d = 0.95 + 0.07 * valueNoise(vec2(a * 0.35, s * 0.05)) + 0.03 * hash21(vec2(a, s));
    float sh = floor(hash21(vec2(s, 5.1)) * 8.0);
    float seg = floor((a + sh) / 7.0), qa = a + sh - seg * 7.0;
    float len = 2.0 + floor(hash21(vec2(seg, s) + 6.2) * 3.0);
    scar = 0.0;
    if (hash21(vec2(seg, s) + 1.9) > 0.8 && qa < len) { d = 0.34; scar = 0.5; }
    // Cicatrices : taches noires étirées en travers du tronc, plus sombres au cœur.
    float n = valueNoise(vec2(a * 0.16 + 3.0, s * 0.26));
    float m = valueNoise(vec2(a * 0.09 + 11.0, s * 0.045));
    if (n * 0.55 + m * 0.45 > 0.72) { d = 0.17 + 0.06 * hash21(vec2(a, s) + 2.0); scar = 1.0; }
    else if (n * 0.55 + m * 0.45 > 0.67) { d = min(d, 0.55); scar = 0.5; }
    return d;
  }
  // Cerisier, peuplier : écorce lisse et satinée, rangées de lenticelles claires en travers du tronc.
  float barkSmooth(float a, float s) {
    float d = 0.9 + 0.14 * valueNoise(vec2(a * 0.45, s * 0.035)) + 0.04 * hash21(vec2(a, s));
    float ph = floor(hash21(vec2(floor(s / 7.0), 4.4)) * 3.0);
    if (mod(s + ph, 7.0) < 1.0) {
      float seg = floor((a + s * 3.0) / 3.0);
      if (hash21(vec2(seg, s) + 7.7) > 0.45) d *= mod(a, 3.0) < 2.0 ? 1.22 : 0.85;
    }
    if (mod(s + ph, 7.0) > 0.5 && mod(s + ph, 7.0) < 1.5) d *= 0.93;
    return d;
  }
  // Bois écorcé : fibres longues dans le sens du tronc, veines plus sombres, rares nœuds.
  float woodStripped(float a, float s) {
    float d = 0.9 + 0.16 * valueNoise(vec2(a * 0.6, s * 0.04));
    float lane = floor(hash21(vec2(a, 2.2)) * 11.0);
    if (hash21(vec2(a, floor((s + lane) / 13.0)) + 3.3) > 0.78) d *= 0.86;
    vec2 kc = floor(vec2(a / 14.0, s / 26.0));
    if (hash21(kc + 5.5) > 0.72) {
      vec2 c = kc * vec2(14.0, 26.0) + vec2(4.0, 8.0) + floor(vec2(hash21(kc + 1.1) * 6.0, hash21(kc + 2.2) * 10.0));
      vec2 k = (vec2(a, s) - c) / vec2(1.6, 2.6);
      float r = length(k);
      if (r < 0.7) d *= 0.5; else if (r < 1.5) d *= 0.74; else if (r < 2.2 && abs(k.x) < 1.2) d *= 0.9;
    }
    return d * mix(0.95, 1.05, hash21(vec2(a, s) + 0.3));
  }
  // Botte de bambou : tiges de 4 pixels serrées, nœuds en anneau à des hauteurs propres à chaque tige.
  float barkBamboo(float a, float s) {
    float c = floor(a / 4.0), qx = a - c * 4.0;
    float off = floor(hash21(vec2(c, 9.9)) * 16.0);
    float node = mod(s + off, 16.0);
    float d = (0.86 + 0.18 * hash21(vec2(c, 0.7))) * (qx < 1.0 ? 0.6 : qx < 2.0 ? 1.14 : qx < 3.0 ? 1.0 : 0.86);
    if (node < 1.0) d *= 0.68; else if (node < 2.0) d *= 1.16;
    return d * mix(0.96, 1.04, hash21(vec2(a, s)));
  }
  /** Écorce d'une sorte donnée (BARK, logWoods.js) ; scar > 0 : pixel noir du bouleau (garde sa couleur). */
  float logBark(float style, float a, float s, out float scar) {
    scar = 0.0;
    if (style < 0.5) return barkFurrowed(a, s);
    if (style < 1.5) return barkPlated(a, s);
    if (style < 2.5) return barkBirch(a, s, scar);
    if (style < 3.5) return barkSmooth(a, s);
    if (style < 4.5) return woodStripped(a, s);
    return barkBamboo(a, s);
  }
  /**
   * Bout coupé : cernes de croissance un peu décentrés et ondulés, bois de cœur plus sombre, aubier clair,
   * moelle, fente de séchage ; écorce d'un pixel tout autour (ou bois plus sombre si la bûche est écorcée).
   */
  vec3 logEnd(vec3 wood, vec4 info, vec2 p, vec2 cell) {
    float style = info.a;
    vec3 bark = info.rgb;
    float h = hash21(cell + 0.37);
    if (style > 4.5) {
      // Bambou : tiges coupées vues par le bout, creuses.
      vec2 q = mod(p, 4.0);
      float r = length(q + 0.5 - 2.0);
      if (r > 1.9) return wood * 0.55;
      return r < 0.9 ? wood * 0.5 : wood * (r > 1.45 ? 0.82 : 1.05);
    }
    float edge = min(min(p.x, p.y), min(15.0 - p.x, 15.0 - p.y));
    if (edge < 0.5) {
      float g = mix(0.85, 1.12, hash21(p + cell * 3.1));
      return style > 3.5 ? wood * 0.78 * g : bark * g;
    }
    vec2 c = vec2(8.0) + (vec2(h, hash21(cell + 5.1)) - 0.5) * 1.6;
    vec2 q = p + 0.5 - c;
    float ang = atan(q.y, q.x);
    float r = length(q) + (valueNoise(vec2(ang * 1.3 + h * 20.0, 0.5)) - 0.5) * 1.3;
    float ringW = 1.5 + 0.4 * hash21(cell + 2.9);
    float t = fract(r / ringW);
    float d = t < 0.34 ? 0.8 : 1.0;                                   // bois d'été, plus dense et sombre
    vec3 w = r < 3.6 ? wood * vec3(0.9, 0.84, 0.8) : wood;           // bois de cœur
    if (edge < 1.5) { w = mix(wood, vec3(1.0), 0.08); d = 1.04; }     // aubier clair sous l'écorce
    if (r < 0.9) d = 0.62;                                            // moelle
    // Fente de séchage : un rayon sombre, du cœur vers l'écorce, sur une bûche sur deux.
    float ca = h * 6.2832 - 3.1416;
    float da = abs(mod(ang - ca + 3.1416, 6.2832) - 3.1416);
    if (hash21(cell + 7.3) > 0.45 && r > 1.4 && r < 6.2 && da * length(q) < 0.55) d = 0.55;
    return w * d * mix(0.95, 1.05, hash21(p + cell * 1.7));
  }
`;

const GLSL_BOOKS = /* glsl */ `
  vec3 bookColor(float h) {
    if (h < 0.2) return vec3(0.55, 0.16, 0.14);
    if (h < 0.4) return vec3(0.16, 0.3, 0.55);
    if (h < 0.55) return vec3(0.2, 0.45, 0.2);
    if (h < 0.7) return vec3(0.6, 0.48, 0.2);
    if (h < 0.85) return vec3(0.42, 0.22, 0.45);
    return vec3(0.75, 0.7, 0.6);
  }
`;

// --- Météo (render/Weather.js) -----------------------------------------------------------------------
// Sol mouillé, flaques, anneaux des gouttes, ruissellement sur les murs, neige déposée. Une petite
// texture autour du joueur dit ce qui tombe où (pluie, neige, sable : selon le biome) ; seules les
// faces qui voient le ciel (lumière du ciel au maximum) sont touchées : rien sous un toit.

/** Uniforms de la météo, partagés par le terrain (valeurs neutres hors de la surface). */
export function weatherUniforms() {
  const empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  empty.needsUpdate = true;
  return {
    uStorm: { value: 0 }, uWet: { value: 0 }, uSnowCover: { value: 0 }, uRainAmt: { value: 0 },
    uSkyTint: { value: new THREE.Color(0.6, 0.65, 0.7) },
    uPrecipMap: { value: empty }, uPrecipOrigin: { value: new THREE.Vector2(0, 0) },
    uPrecipSize: { value: 256 }, uPrecipEdge: { value: new THREE.Vector3(1, 0, 0) },
  };
}

const GLSL_WEATHER_PARS = /* glsl */ `
  uniform float uWet;        // sol mouillé 0..1 (monte sous la pluie, sèche ensuite)
  uniform float uSnowCover;  // neige déposée 0..1
  uniform float uRainAmt;    // pluie qui tombe en ce moment 0..1
  uniform vec3 uSkyTint;     // couleur du ciel (reflets des flaques)
  uniform sampler2D uPrecipMap;
  uniform vec2 uPrecipOrigin;
  uniform float uPrecipSize;
  uniform vec3 uPrecipEdge;
`;

const GLSL_WEATHER = /* glsl */ `
  float wPuddle = 0.0, wRipple = 0.0;
  if ((uWet > 0.002 || uSnowCover > 0.002) && bFace != 3.0 && bPat != P_LAVA && bPat != P_FIRE && bPat != P_PORTAL) {
    vec2 pUv = (vWorldPos.xz - uPrecipOrigin) / uPrecipSize;
    vec3 pc = (pUv.x < 0.0 || pUv.y < 0.0 || pUv.x > 1.0 || pUv.y > 1.0) ? uPrecipEdge : texture2D(uPrecipMap, pUv).rgb;
    float open = smoothstep(0.86, 0.985, vLight.x);
    bool wTop = vFaceNormal.y > 0.5;
    bool wSide = abs(vFaceNormal.y) < 0.5;
    bool wSprite = bFace > 3.5;
    vec2 wPx = floor(facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal) * 16.0); // pixel de la face, continu d'un bloc à l'autre
    float wG = hash21(wPx * 0.37 + 3.1);

    // Neige : elle se dépose pixel par pixel sur les dessus, ourle le haut des côtés, poudre les plantes.
    float sn = uSnowCover * pc.g * open;
    bool snowed = false;
    if (sn > 0.002) {
      if (wSprite) snowed = vSprite.y > 1.0 - sn * 0.35 - wG * 0.08;
      else if (wTop) snowed = valueNoise(wPx * 0.19) * 0.75 + wG * 0.25 < sn * 1.3;
      else if (wSide) {
        float fromTop = floor((1.0 - fract(vWorldPos.y - 0.0005)) * 16.0); // 0 = rangée du haut
        snowed = fromTop < floor(sn * 2.5 + hash21(vec2(wPx.x, floor(vWorldPos.y)) + 9.0) * sn * 2.2);
      }
      if (snowed) {
        diffuseColor.rgb = vec3(0.9, 0.93, 0.98) * mix(0.9, 1.04, wG) * (wSprite ? 1.0 : bLight);
        roughnessFactor = 0.85;
      }
    }

    // Pluie : tout fonce et luit ; flaques sur les dessus, filets d'eau sur les murs.
    float wet = uWet * pc.r * open;
    if (!snowed && wet > 0.002) {
      float porous = (bPat == P_GLASS || bPat == P_METAL || bPat == P_ICE) ? 0.25 : 1.0;
      diffuseColor.rgb *= 1.0 - 0.44 * wet * porous * (wTop ? 1.0 : 0.8);
      roughnessFactor = mix(roughnessFactor, 0.32, wet);
      if (wTop && !wSprite && bPat != P_LEAVES) {
        // Flaques : taches aux bords en marches de 2 pixels, qui s'étendent quand le sol est trempé.
        // L'eau stagne sur la terre, les chemins, la pierre et le bois ; une pelouse la boit (rares flaques).
        vec2 q = floor(wPx / 2.0);
        float n = valueNoise(q * 0.07 + 13.7) * 0.85 + hash21(q) * 0.15;
        float soak = bPat == P_GRASS ? 0.4 : (bPat == P_SAND || bPat == P_SNOW) ? 0.0 : 1.0;
        float th = 1.0 - smoothstep(0.35, 1.0, wet) * 0.34 * soak;
        wPuddle = step(th, n) * smoothstep(0.3, 0.6, wet) * step(0.01, soak);
        // L'eau assombrit le fond et le teinte du ciel (le reflet s'ajoute avec l'éclairage).
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45 + uSkyTint * 0.06, wPuddle);
        roughnessFactor = mix(roughnessFactor, 0.05, wPuddle);
        // Gouttes : un pixel d'impact, puis un anneau carré qui s'élargit et s'efface (cases de 8 pixels).
        vec2 cellR = floor(wPx / 8.0);
        vec2 lp = wPx - cellR * 8.0 - 3.5;
        float d = max(abs(lp.x), abs(lp.y));
        float ph = uTime * 2.2 + hash21(cellR + 0.71) * 7.0;
        float r = fract(ph);
        float on = step(hash21(cellR + floor(ph) * 1.37), uRainAmt * (0.12 + 0.75 * wPuddle));
        float ring = r < 0.18 ? step(d, 0.5) : step(abs(d - 0.5 - (r - 0.18) * 3.6), 0.5);
        wRipple = on * ring * (1.0 - r) * mix(0.25, 1.0, wPuddle) * smoothstep(0.1, 0.45, wet);
        diffuseColor.rgb += uSkyTint * wRipple * 0.1;
      } else if (wSide && !wSprite) {
        // Ruissellement : filets d'un pixel qui descendent le mur, chacun à sa vitesse.
        float speed = 3.0 + hash21(vec2(wPx.x, 1.3)) * 4.0;
        float v = floor((floor(vWorldPos.y * 16.0) + floor(uTime * speed * 16.0)) / 3.0);
        float streak = step(0.91, hash21(vec2(wPx.x, v))) * uRainAmt * wet;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.3 + uSkyTint * 0.12, streak);
        roughnessFactor = mix(roughnessFactor, 0.12, streak);
      }
    }
  }
`;

/**
 * Matériau du terrain. Options (bloc tenu en main, blocs animés) :
 *   `local` : les motifs suivent la position locale du maillage (0..1) et non la position dans le monde,
 *             pour qu'ils ne glissent pas quand le bloc bouge ;
 *   `shareWith` : autre matériau de terrain dont on reprend les uniforms (heure, jour, lumière de la dimension).
 */
export function createTerrainMaterial({ local = false, shareWith = null } = {}) {
  const uniforms = shareWith?.userData.uniforms ?? { uTime: { value: 0 }, uDaylight: { value: 1 }, uSprites: { value: createSpriteAtlas() }, uBlockTex: { value: createBlockTexAtlas() },
    uAmbient: { value: new THREE.Color(0, 0, 0) }, uFogFloor: { value: 0.02 }, ...weatherUniforms() };
  const decode = local ? GLSL_DECODE.replace('vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;', 'vec3 wp = position;') : GLSL_DECODE;
  const key = local ? '-local' : '';
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });

  // Ombres : même découpe que le terrain. Le maillage de chunk (Chunk.js) ne connaît pas
  // ce matériau : on le lui attache au premier rendu.
  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${PATTERN_DEFINES}\n${GLSL_DECODE_PARS}`)
      .replace('#include <begin_vertex>', decode);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${PATTERN_DEFINES}
        varying vec3 vBlockInfo;
        varying float vVariant;
        varying vec2 vSprite;
        varying vec3 vWorldPos;
        varying vec3 vFaceNormal;
        ${GLSL_NOISE}
        ${GLSL_FRAG_COMMON}`)
      .replace('#include <map_fragment>', /* glsl */ `
        {
          float dPat = floor(vBlockInfo.x + 0.5), dFace = floor(vBlockInfo.y + 0.5), dVar = floor(vVariant + 0.5);
          if (dFace > 3.5 && spriteTexel(dVar, vSprite).a < 0.5) discard;
          if (dPat == P_GLASS || dPat == P_FIRE) discard; // le verre et les flammes ne font pas d'ombre
          if (patternHole(dPat, dVar, dFace, vWorldPos, vFaceNormal)) discard;
          // Verre peint : visible, mais la lumière le traverse.
          if (dPat == P_NONE && dVar >= ${TEX_VARIANT}.0 && dFace < 3.5) {
            vec2 dp = floor(fract(facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal)) * 16.0);
            if (blockTexA(dVar, blockTexDraw(vWorldPos, vFaceNormal), dp) < 0.98) discard;
          }
        }
      `);
  };
  depthMaterial.customProgramCacheKey = () => 'blokara-terrain-depth-v6' + key;
  material.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    if (object.customDepthMaterial !== depthMaterial) object.customDepthMaterial = depthMaterial;
  };
  material.userData.depthMaterial = depthMaterial;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        ${PATTERN_DEFINES}
        ${GLSL_DECODE_PARS}
        attribute vec2 lightLevels; // (lumière du ciel, lumière des blocs) du sommet, 0..1
        varying vec2 vLight;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        ${decode}
        vLight = lightLevels;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        ${PATTERN_DEFINES}
        varying vec3 vWorldPos;
        varying vec3 vBlockInfo;
        varying float vVariant;
        varying vec2 vSprite;
        varying vec3 vFaceNormal;
        varying vec2 vLight;
        uniform float uTime;
        uniform float uDaylight;
        ${GLSL_NOISE}
        ${GLSL_LIGHT}
        ${GLSL_FRAG_COMMON}
        ${GLSL_LOGS}
        ${GLSL_BOOKS}
        ${EXPLOSIVE_GLSL}
        ${GLSL_WEATHER_PARS}

        bool inRect(vec2 f, vec2 lo, vec2 hi) {
          return f.x > lo.x && f.x < hi.x && f.y > lo.y && f.y < hi.y;
        }
        // Coffres (motif P_CHEST, voir mesher.js pushChest) : couleur finale (rgb) et émission (a) d'un
        // pixel. style : chêne cerclé de fer, piégé, malle de cuir, cuivre riveté, Ελίζ. role : face de
        // la caisse, du couvercle, moraillon, intérieur, tranche. Caisse : pixels 1..14 de large, 0..9
        // de haut ; couvercle : 10..13.
        vec4 chestTexel(float style, float role, float join, float face, vec2 p, vec2 cell, vec3 base) {
          float g = hash21(p + cell * 7.13);
          bool side = face == 2.0, top = face == 0.0;
          bool lid = role == 2.0 || role == 3.0, front = role == 1.0 || role == 3.0;
          float x = p.x, y = p.y;
          // Double coffre (join : moitié jumelle en +x, −x, +z, −z) : coordonnées sur les deux moitiés,
          // de 1 à 30, pour que coins, sangles et serrure se placent sur le grand coffre entier.
          float Wx = 14.0, Wy = 14.0;
          if (join > 0.0) {
            bool alongX = join < 2.5;
            float shift = (join == 2.0 || join == 4.0) ? 16.0 : 0.0;
            bool nx = abs(vFaceNormal.x) > 0.5;
            if (top || face == 1.0) { if (alongX) { x += shift; Wx = 30.0; } else { y += shift; Wy = 30.0; } }
            else if (alongX != nx) { x += shift; Wx = 30.0; }
          }
          float ex = min(x - 1.0, Wx - x);                // 0 sur les colonnes du bord
          float ey = top || face == 1.0 ? min(y - 1.0, Wy - y) : 99.0;
          float cx = x - (Wx + 1.0) * 0.5;                // 0 au milieu (serrure)
          vec3 iron = vec3(0.3, 0.3, 0.33), ironHi = vec3(0.62, 0.62, 0.66), ironDk = vec3(0.14, 0.14, 0.16);
          vec3 brass = vec3(0.86, 0.66, 0.26), brassDk = vec3(0.52, 0.36, 0.12);
          float pulse = 0.75 + 0.25 * sin(uTime * 2.2 + cell.x * 0.7 + cell.y * 1.3);
          vec3 rune = vec3(0.32, 0.98, 0.86);
          vec3 c = base;
          float emit = 0.0;

          // --- Moraillon ---------------------------------------------------------------------------
          if (role == 4.0) {
            if (style == 4.0) return vec4(rune * (0.75 + 0.35 * pulse), 1.1 * pulse);
            vec3 m = style == 2.0 ? brass : style == 3.0 ? base * 0.72 : iron;
            if (style == 1.0) m = vec3(0.46, 0.13, 0.11);
            float hi = side && y >= 10.0 ? 1.45 : side && y <= 7.0 ? 0.7 : top ? 1.3 : 1.0;
            if (side && y == 8.0 && style != 2.0) return vec4(ironDk, 0.0); // fente de la serrure
            return vec4(m * hi * mix(0.94, 1.06, g), 0.0);
          }

          // --- Intérieur ---------------------------------------------------------------------------
          if (role == 5.0) {
            float depth = side ? 0.55 + 0.45 * clamp(y / 9.0, 0.0, 1.0) : face == 1.0 ? 0.8 : 0.5;
            if (style == 2.0) {
              // Malle : doublure de velours bordeaux capitonnée en losanges, boutons dorés.
              vec3 vel = vec3(0.34, 0.07, 0.12);
              vec2 q = vec2(x + y, x - y);
              float seam = (mod(q.x, 6.0) == 0.0 || mod(q.y, 6.0) == 0.0) ? 0.62 : 1.0;
              if (mod(q.x, 6.0) == 0.0 && mod(q.y, 6.0) == 0.0) return vec4(brass * depth, 0.0);
              return vec4(vel * seam * depth * mix(0.9, 1.1, g), 0.0);
            }
            if (style == 3.0) return vec4(base * 0.4 * depth * (mod(x + y, 7.0) < 1.0 ? 1.25 : 1.0), 0.0);
            if (style == 4.0) {
              float spark = step(0.965, hash21(p + cell * 3.1 + floor(uTime * 1.5)));
              return vec4(mix(base * 0.5 * depth, rune, spark * 0.8), spark * 1.2);
            }
            // Bois : planches verticales dans l'ombre, joints sombres.
            float boardIn = side ? x : y;
            float seamIn = mod(boardIn, 3.0) == 0.0 ? 0.62 : 1.0;
            float streak = 0.88 + 0.2 * hash21(vec2(floor(boardIn / 3.0), floor((side ? y : x) / 4.0)) + cell);
            return vec4(base * 0.5 * depth * seamIn * streak * mix(0.93, 1.07, g), 0.0);
          }
          // --- Tranche des parois (coffre ouvert) -------------------------------------------------
          if (role == 6.0) {
            if (style == 4.0) return vec4(rune * pulse, 0.9 * pulse);
            if (style == 3.0) return vec4(base * 1.15, 0.0);
            if (style == 2.0) return vec4(brass * mix(0.9, 1.05, g), 0.0);
            return vec4(base * 1.12 * mix(0.9, 1.06, g) * (mod(x + y, 3.0) == 0.0 ? 0.85 : 1.0), 0.0);
          }

          // --- Faces extérieures ---------------------------------------------------------------------
          if (style <= 1.0) {
            // Chêne : lattes horizontales de 3 pixels, veinage, montants d'angle plus sombres.
            float along = side ? x : x, across = side ? y : y;
            float seamW = side ? (lid ? (y == 10.0 ? 0.72 : 1.0) : (mod(y + 1.0, 3.0) == 0.0 ? 0.68 : 1.0)) : (mod(y, 3.0) == 1.0 ? 0.7 : 1.0);
            float board = floor((across + 1.0) / 3.0);
            float streak = 0.86 + 0.24 * hash21(vec2(floor((along + hash21(vec2(board, 3.0) + cell) * 5.0) / 4.0), board) + cell);
            c = base * seamW * streak * mix(0.92, 1.08, g);
            if (side && (ex == 0.0)) c *= 0.74;
            if (!side && (ex == 0.0 || ey == 0.0)) c *= 0.76;
            if (side && !lid && y == 9.0) c *= 0.55;               // ombre sous le couvercle
            if (side && lid && y == 13.0) c *= 1.1;
            if (hash21(vec2(along, across) + cell * 2.7) > 0.985) c *= 0.6; // nœuds du bois
            // Fer : cerclage au bas du couvercle et équerres rivetées aux coins.
            vec3 fe = style == 1.0 ? vec3(0.27, 0.25, 0.26) : iron;
            vec3 rivet = style == 1.0 ? vec3(0.85, 0.2, 0.14) : ironHi;
            bool cxEdge = ex <= 2.0;
            bool bracket = side ? (cxEdge && (y <= 2.0 || (y >= 7.0 && y <= 8.0) || y >= 11.0)) : (cxEdge && ey <= 2.0);
            if (side && lid && y == 10.0) { c = fe * mix(0.9, 1.15, g); if (mod(x, 4.0) == 2.0) c = rivet; }
            else if (bracket) {
              c = fe * mix(0.88, 1.12, g);
              bool inner = side ? (ex == 2.0 || y == 2.0 || y == 7.0 || y == 11.0) : (ex == 2.0 || ey == 2.0);
              if (inner) c = ironDk;
              if (ex == 1.0 && (side ? (y == 1.0 || y == 8.0 || y == 12.0) : ey == 1.0)) c = rivet;
              if (style == 1.0 && ex == 1.0 && (side ? (y == 1.0 || y == 12.0) : ey == 1.0)) emit = 0.35;
            }
            // Serrure sous le moraillon.
            if (front && !lid && abs(cx) <= 1.5 && y >= 4.0 && y <= 7.0) {
              c = style == 1.0 ? vec3(0.42, 0.11, 0.09) : fe * 1.15;
              if (abs(cx) == 1.5 || y == 4.0) c *= 0.6;
              if (abs(cx) == 0.5 && y == 5.0) c = vec3(0.03);
            }
            if (face == 1.0) c = base * 0.62 * mix(0.9, 1.1, g);
            return vec4(c, emit);
          }
          if (style == 2.0) {
            // Malle : cuir marbré, coutures claires, deux sangles brunes à boucles de laiton, coins de laiton.
            float mott = valueNoise(p * 0.45 + cell * 3.7) * 0.6 + valueNoise(p * 1.3 + cell) * 0.4;
            c = base * (0.82 + 0.3 * mott) * mix(0.95, 1.05, g);
            if (side && ex == 0.0) c *= 0.8;
            if (side && !lid && y == 9.0) c *= 0.55;
            if (side && lid && y == 10.0) c *= 0.7;
            bool stitch = side ? (ex == 1.0 && mod(y, 2.0) == 0.0) || ((y == 1.0 || y == 12.0) && mod(x, 2.0) == 0.0)
                               : ((ex == 1.0 || ey == 1.0) && mod(x + y, 2.0) == 0.0);
            if (stitch) c = mix(c, vec3(0.86, 0.8, 0.66), 0.65);
            bool strap = ex == 3.0 || ex == 4.0;
            if (strap && !front) {
              c = vec3(0.36, 0.22, 0.12) * mix(0.88, 1.1, g) * ((cx < 0.0 ? ex == 3.0 : ex == 4.0) ? 0.85 : 1.05);
              if (side && (y == 9.0 || y == 10.0)) { c = brass * (y == 10.0 ? 1.1 : 0.85); if (cx < 0.0 ? ex == 4.0 : ex == 3.0) c = brassDk; }
            }
            bool corner = side ? (ex <= 1.0 && (y <= 1.0 || y >= 12.0)) : (ex <= 1.0 && ey <= 1.0);
            if (corner) c = brass * mix(0.85, 1.15, g) * (ex == 1.0 ? 0.85 : 1.0);
            if (front && !lid && abs(cx) <= 1.5 && y >= 4.0 && y <= 7.0) {
              c = brass * (cx == -1.5 || y == 4.0 ? 0.75 : 1.05);
              if (abs(cx) == 0.5 && y == 5.0) c = vec3(0.05);
            }
            if (face == 1.0) c = base * 0.6;
            return vec4(c, 0.0);
          }
          if (style == 3.0) {
            // Cuivre : tôles rivetées, reflet en biais, vert-de-gris qui gagne les creux.
            float sheen = mod(x + y + floor(cell.x + cell.y) * 3.0, 11.0) < 2.0 ? 1.14 : 1.0;
            c = base * sheen * mix(0.93, 1.07, g);
            float green = clamp((base.g - base.r * 0.75) * 3.0, 0.0, 1.0);
            float pat = smoothstep(0.55, 0.7, valueNoise(p * 0.35 + cell * 5.1));
            c = mix(c, vec3(0.36, 0.66, 0.55), pat * (0.25 + 0.5 * green));
            if (side ? ex == 0.0 : (ex == 0.0 || ey == 0.0)) c *= 0.72;
            if (side && !lid && y == 9.0) c *= 0.55;
            if (side && lid && y == 10.0) c *= 0.8;
            bool rv = side ? ((ex == 1.0 && mod(y, 3.0) == 1.0) || ((y == 1.0 || y == 8.0 || y == 12.0) && mod(x, 3.0) == 1.0 && ex > 0.0))
                           : ((ex == 1.0 || ey == 1.0) && mod(x + y, 3.0) == 0.0 && ex >= 1.0 && ey >= 1.0);
            if (rv) c = base * 1.42 + 0.04;
            if (front && !lid && abs(cx) <= 1.5 && y >= 4.0 && y <= 7.0) {
              c = base * (cx == -1.5 || y == 4.0 ? 0.55 : 0.8);
              if (abs(cx) == 0.5 && y == 5.0) c = vec3(0.04);
            }
            if (face == 1.0) c = base * 0.6;
            return vec4(c, 0.0);
          }
          // Ελίζ : pierre sombre polie, gravures lumineuses qui respirent.
          c = base * (0.86 + 0.24 * valueNoise(p * 0.3 + cell * 2.3)) * mix(0.94, 1.06, g);
          if (side ? ex == 0.0 : (ex == 0.0 || ey == 0.0)) c *= 0.7;
          if (side && !lid && y == 9.0) c *= 0.5;
          bool line = side ? ((ex == 1.0 && ((!lid && y >= 1.0 && y <= 8.0) || (lid && y >= 11.0))) || (!lid && (y == 1.0 || y == 8.0) && ex >= 1.0) || (lid && y == 11.0 && ex >= 1.0))
                           : (((ex == 2.0 && ey >= 2.0) || (ey == 2.0 && ex >= 2.0)) || abs(x - 7.5) + abs(y - 7.5) == 3.0);
          if (front && !lid) line = line || abs(x - 7.5) + abs(y - 4.5) == 2.0;
          if (line) { c = rune * pulse; emit = 0.9 * pulse; }
          if (face == 1.0) { c = base * 0.6; emit = 0.0; }
          return vec4(c, emit);
        }
        float cobble(vec2 plane, vec2 cell, float grain) {
          vec2 q = plane * 4.0;
          q.x += mod(floor(q.y), 2.0) * 0.5;
          vec2 f = fract(q);
          float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
          float stone = 0.78 + 0.36 * hash21(floor(q) + cell * 7.0);
          return stone * (edge < 0.13 ? 0.62 : 1.0) * mix(0.93, 1.07, grain);
        }
        // Briques de pierre : deux rangées de 8 pixels par bloc, décalées d'une demi-brique.
        // --- Établi (motif P_TABLE, variante 16 + pièce ; voir mesher.js pushWorkbench) ---------------------------------
        // Bois le long du fil (u) : veinage étiré, fibres fines, teinte qui varie d'une planche à l'autre.
        vec3 benchWood(vec3 tone, float u, float v, vec2 cell, float seed) {
          // Chaque rangée de pixels est une fibre : teinte propre, longues traînées lentes le long du fil.
          float row = hash21(vec2(v, seed * 1.3) + cell * 0.7);
          float streak = valueNoise(vec2(u * 0.11 + seed * 1.7, v * 0.45) + cell * 1.9);
          float fibre = hash21(vec2(floor(u / 5.0 + row * 3.0), v) + cell + seed);
          vec3 c = tone * (0.86 + 0.16 * row) * (0.86 + 0.2 * streak) * (0.97 + 0.05 * fibre);
          if (hash21(vec2(floor(u / 2.0), v) + cell * 1.3 + seed * 5.1) > 0.985) c *= 0.62; // petit nœud
          return c;
        }
        // Bois de bout : cernes concentriques autour du cœur, fentes de séchage.
        vec3 benchEnd(vec3 tone, vec2 q, vec2 heart, vec2 cell, float seed) {
          float d = length(q - heart) + 0.35 * valueNoise(q * 0.7 + cell + seed);
          float ring = mod(floor(d * 1.2), 2.0);
          vec3 c = tone * (ring > 0.5 ? 0.8 : 1.02) * mix(0.94, 1.06, hash21(q + cell * 2.1 + seed));
          if (d < 0.9) c *= 0.72;
          return c;
        }
        // Couleur d'un pixel de l'établi. role : 0 plateau, 1 pied, 2 ceinture, 3 façade du tiroir, 4 étagère,
        // 5 planches en réserve (12 : leur bois de bout), 6 acier, 7 manche, 8 lame de scie, 9 équerre de
        // laiton, 10 mâchoire de la presse (11 : sa façade avec la vis).
        vec3 workbenchTexel(float role, float face, vec2 p, vec2 cell, vec3 base) {
          bool top = face == 0.0, bottom = face == 1.0;
          bool nx = abs(vFaceNormal.x) > 0.5;
          float x = p.x, y = p.y;
          float g = hash21(p + cell * 5.3);
          vec3 oak = base;
          vec3 oakDk = base * vec3(0.74, 0.69, 0.64);
          vec3 steel = vec3(0.47, 0.49, 0.53);
          vec3 brass = vec3(0.86, 0.66, 0.26);
          vec3 walnut = vec3(0.34, 0.21, 0.12);

          if (role == 0.0) {
            if (top) {
              // Plateau : quatre madriers de 4 pixels le long de x, chacun sa teinte, chevillés aux bouts.
              float b = floor(y / 4.0), ly = mod(y, 4.0);
              vec3 c = benchWood(oak * (0.88 + 0.22 * hash21(vec2(b, 7.0) + cell)), x, y, cell, b);
              if (ly == 0.0) c *= 0.58;                       // joint entre madriers
              if (ly == 1.0) c *= 1.07;
              // Usure : le centre, frotté par le travail, est plus clair et plus lisse.
              float wear = 1.0 - smoothstep(1.5, 7.0, length(p - vec2(7.5)));
              c = mix(c, c * 1.16 + 0.025, wear * 0.55);
              // Grille de travail gravée (3 × 3) : sillon sombre, lèvre claire.
              bool inGrid = x >= 3.0 && x <= 12.0 && y >= 3.0 && y <= 12.0;
              if (inGrid && (mod(x, 3.0) == 0.0 || mod(y, 3.0) == 0.0)) c = c * 0.7;
              else if (inGrid && (mod(x, 3.0) == 1.0 || mod(y, 3.0) == 1.0)) c *= 1.05;
              // Une entaille de couteau, en biais, à un endroit différent sur chaque établi.
              float k = floor(hash21(cell * 1.7) * 6.0) + 2.0;
              if (x - y == k - 6.0 && x >= k && x <= k + 3.0 && !inGrid) c = c * 0.72;
              // Tache de colle sombre dans un coin, chevilles aux bouts des madriers.
              if (length(p - vec2(12.5, 13.5)) < 1.3) c *= 0.66;
              if ((x == 1.0 || x == 14.0) && ly == 2.0) c = oakDk * 0.62;
              // Sciure sur les bords.
              if ((x <= 1.0 || x >= 14.0 || y <= 1.0 || y >= 14.0) && hash21(p + cell * 1.7 + 4.0) > 0.93) c = vec3(0.86, 0.72, 0.48);
              return c;
            }
            if (bottom) return benchWood(oak * 0.66, x, y, cell, 3.0) * (mod(y, 4.0) == 0.0 ? 0.7 : 1.0);
            // Chant du plateau (4 pixels d'épaisseur) : bois de bout des madriers sur les faces est/ouest.
            float ly = y - 11.0;
            vec3 c;
            if (nx) {
              float b = floor(x / 4.0);
              c = benchEnd(oak * (0.86 + 0.2 * hash21(vec2(b, 7.0) + cell)), vec2(mod(x, 4.0) + 0.5, ly + 0.5),
                           vec2(0.5 + 3.0 * hash21(vec2(b, 1.0) + cell), -1.5), cell, b);
              if (mod(x, 4.0) == 0.0) c *= 0.6;
            } else {
              c = benchWood(oak * 0.94, x, ly, cell, 9.0);
            }
            if (ly >= 3.0) c = c * 1.14 + 0.02;              // arête arrondie par l'usure
            if (ly < 1.0) c *= 0.7;
            return c;
          }
          if (role == 1.0) {
            // Pieds : fil vertical, arêtes chanfreinées (une claire, une sombre), pied encrassé.
            if (top || bottom) return benchEnd(oakDk, mod(p, 4.0) + 0.5, vec2(2.0), cell, 5.0);
            vec3 c = benchWood(oakDk, y, x, cell, 21.0);
            float lx = x - (x >= 8.0 ? 12.0 : 1.0);
            if (lx == 0.0) c = c * 1.15 + 0.02;
            if (lx == 2.0) c *= 0.8;
            if (y < 1.0) c *= 0.55;
            else if (y < 2.0) c *= 0.8;
            if (lx == 1.0 && (y == 9.0 || y == 3.0)) c = walnut * 0.7;   // chevilles des tenons
            return c;
          }
          if (role == 2.0 || role == 3.0 || role == 10.0 || role == 11.0) {
            bool jaw = role >= 10.0;
            vec3 tone = jaw ? oakDk * 0.86 : oak * 0.84;
            vec3 c = top || bottom ? benchWood(tone * 0.8, x, y, cell, 33.0) : benchWood(tone, x, y, cell, jaw ? 41.0 : 31.0);
            if (role == 3.0) {
              // Tiroir : cadre mouluré, panneau, poignée de laiton et son ombre.
              bool frame = x == 4.0 || x == 11.0 || y <= 7.0 || y == 10.0;
              c = frame ? benchWood(oak * 0.7, x, y, cell, 51.0) : benchWood(oak * 0.92, x, y, cell, 52.0);
              if (y == 10.0) c *= 0.7;                       // ombre sous le plateau
              if (!frame && (x == 5.0 || y == 9.0)) c *= 1.08;
              if ((x == 7.0 || x == 8.0) && y == 9.0) c = brass * (x == 7.0 ? 1.15 : 0.9);
              if ((x == 7.0 || x == 8.0) && y == 8.0) c *= 0.55;
              return c;
            }
            if (role == 11.0) {
              // Presse : bossage d'acier de la vis, tige qui dépasse, mâchoire marquée par le serrage.
              float jx = mod(x, 4.0);
              if ((jx == 1.0 || jx == 2.0) && (y == 9.0 || y == 10.0)) c = steel * (jx == 1.0 && y == 10.0 ? 1.35 : 0.95);
              if (jx == 2.0 && y == 9.0) c = vec3(0.12, 0.12, 0.14);
              if (y == 8.0) c *= 0.75;
              return c;
            }
            if (!jaw && !top && !bottom) {
              if (y < 9.0) c *= 0.78;
              if (hash21(vec2(x, 3.0) + cell) > 0.82 && y == 9.0) c = walnut * 0.7;
            }
            return c;
          }
          if (role == 4.0) {
            // Étagère : planches dans l'ombre de l'établi, copeaux clairs.
            vec3 c = benchWood(oak * 0.7, x, y, cell, 61.0);
            if (top && mod(y, 4.0) == 1.0) c *= 0.66;
            if (top && hash21(p + cell * 3.3 + 2.0) > 0.9) c = vec3(0.82, 0.68, 0.44) * (hash21(p + 9.0) > 0.5 ? 1.0 : 0.85);
            return c;
          }
          if (role == 5.0 || role == 12.0) {
            // Réserve : planches de sapin clair, cernes serrés sur leurs bouts.
            vec3 pine = vec3(0.8, 0.64, 0.42);
            if (role == 12.0) return pine * (mod(x + y, 3.0) == 0.0 ? 0.72 : 0.94) * mix(0.9, 1.1, g);
            vec3 c = benchWood(pine, top ? max(x, y) : x, top ? min(x, y) : y, cell, 72.0);
            if (!top && y == 4.0) c *= 0.75;
            return c;
          }
          if (role == 6.0) {
            // Acier : tête du marteau, reflet sur le dessus, piqûres de rouille.
            vec3 c = steel * (top ? 1.3 : 0.85) * mix(0.92, 1.08, g);
            if (hash21(p + cell * 4.1 + 1.0) > 0.93) c = vec3(0.45, 0.25, 0.12);
            return c;
          }
          if (role == 7.0) {
            // Manche de noyer verni : veine claire, reflet.
            vec3 c = walnut * (top ? 1.25 : 0.95) * mix(0.88, 1.12, hash21(vec2(floor((x + y) / 2.0), 3.0) + cell));
            if (mod(x + y, 5.0) == 0.0) c *= 1.2;
            return c;
          }
          if (role >= 13.0) role = 8.0;
          if (role == 8.0) {
            // Lame de scie : acier poli, reflet en biais, dents en bas, trou pour la pendre.
            vec3 c = vec3(0.68, 0.7, 0.74) * (0.88 + 0.03 * (y - 5.0)) * mix(0.95, 1.05, g);
            if (mod(x + y, 7.0) < 1.0) c *= 1.22;
            if (y == 5.0) c = vec3(0.5, 0.52, 0.56);
            if (y == 9.0 && mod(x, 16.0) == 6.0) c = vec3(0.1, 0.1, 0.12);
            return c;
          }
          if (role == 9.0) {
            // Équerre de laiton graduée.
            vec3 c = brass * (top ? 1.0 : 0.75) * mix(0.92, 1.08, g);
            if (top && mod(x + y, 2.0) == 0.0) c *= 0.72;
            return c;
          }
          return base;
        }
        // --- Postes de travail (motif P_TABLE, variante 48 + 16 × sorte + rôle ; voir stationModels.js) ------
        // Planches le long de x (dessus) ou fil vertical (pieds) dans la teinte wood.
        vec3 stationPlanks(vec3 wood, vec2 p, vec2 cell, float face, float seed) {
          if (face == 0.0 || face == 1.0) {
            vec3 c = benchWood(wood * (0.9 + 0.18 * hash21(vec2(floor(p.y / 4.0), seed) + cell)), p.x, p.y, cell, seed);
            return mod(p.y, 4.0) == 0.0 ? c * 0.62 : c;
          }
          return benchWood(wood, p.x, p.y, cell, seed + 3.0);
        }
        float stationGlow = 0.0; // lueur propre (runes de la table d'enchantement), lue après stationTexel
        vec3 stationTexel(float kind, float role, float face, vec2 p, vec2 cell, vec3 base) {
          bool top = face == 0.0, bottom = face == 1.0, side = face == 2.0;
          float x = p.x, y = p.y;
          float g = hash21(p + cell * 5.7 + kind);
          vec3 steel = vec3(0.3, 0.31, 0.34), brass = vec3(0.86, 0.66, 0.26), parch = vec3(0.86, 0.78, 0.6);
          float lx = mod(x, 16.0) - (mod(x, 16.0) >= 8.0 ? 12.0 : 1.0); // pieds : colonne dans le pied (0 = arête)

          if (kind == 0.0) {
            vec3 oak = vec3(0.3, 0.2, 0.12);
            if (role == 0.0) {
              vec3 c = stationPlanks(oak, p, cell, face, 11.0);
              if (side && y == 12.0) c = c * 1.2 + 0.02;
              return c;
            }
            if (role == 1.0) {
              // Plaque d'acier : brossée, rivets aux coins et sur les bords, traces de chauffe bleutées.
              vec3 c = steel * (0.86 + 0.18 * valueNoise(vec2(x * 0.25, y * 2.0) + cell)) * mix(0.95, 1.05, g);
              if (!top) return steel * (y == 13.0 ? 0.7 : 1.1);
              float sc = smoothstep(0.62, 0.8, valueNoise(p * 0.22 + cell * 2.3));
              c = mix(c, vec3(0.2, 0.22, 0.34), sc * 0.6);
              bool rim = x == 1.0 || x == 14.0 || y == 1.0 || y == 14.0;
              if (rim && mod(x + y, 4.0) == 0.0) c = steel * 1.9;
              if (rim && mod(x + y, 4.0) == 1.0) c = steel * 0.6;
              if (hash21(p + cell * 9.3) > 0.97) c = vec3(0.75, 0.78, 0.82);
              return c;
            }
            if (role == 2.0) {
              if (top || bottom) return oak * 0.8;
              vec3 c = benchWood(oak, y, x, cell, 21.0);
              if (lx == 0.0) c = c * 1.25 + 0.02;
              if (y < 2.0) c = steel * (y == 1.0 ? 1.3 : 0.9);         // sabot de fer
              if (y == 2.0) c *= 0.6;
              return c;
            }
            if (role == 3.0 || role == 4.0 || role == 12.0) {
              vec3 c = stationPlanks(oak * (role == 4.0 ? 0.75 : 0.95), p, cell, face, 31.0);
              if (role == 12.0) {
                // Façade : enclume de fer forgé en applique, deux clous.
                bool body = (y == 8.0 && x >= 5.0 && x <= 10.0) || (y == 9.0 && x >= 5.0 && x <= 11.0) || (y == 7.0 && x >= 7.0 && x <= 8.0);
                if (body) c = steel * (y == 9.0 ? 1.5 : 1.0);
                if (y == 8.0 && (x == 4.0 || x == 11.0)) c = steel * 0.7;
              }
              return c;
            }
            if (role == 5.0) {
              // Seau de trempe : douelles, deux cercles de fer.
              vec3 c = benchWood(vec3(0.42, 0.29, 0.17) * (mod(x, 2.0) == 0.0 ? 0.88 : 1.0), y, x, cell, 41.0);
              if (y == 4.0 || y == 6.0) c = steel * (1.1 + 0.2 * g);
              return c;
            }
            if (role == 6.0) {
              // Eau du seau : rebord de bois, eau sombre qui miroite.
              float sh = 0.5 + 0.5 * sin(uTime * 2.0 + x * 1.3 + y * 0.7);
              return mix(vec3(0.08, 0.16, 0.24), vec3(0.24, 0.42, 0.55), sh * 0.6);
            }
            if (role == 7.0) {
              // Tas d'acier : trous carrés en grille sur le dessus, flancs martelés.
              vec3 c = vec3(0.2, 0.2, 0.23) * (0.85 + 0.3 * hash21(floor(p / 2.0) + cell));
              if (top && mod(x, 2.0) == 1.0 && mod(y, 2.0) == 1.0) c = vec3(0.04);
              if (side && y == 15.0) c *= 1.6;
              return c;
            }
            if (role == 8.0) return vec3(0.34, 0.21, 0.12) * (top ? 1.25 : 0.95) * mix(0.88, 1.12, g);
            if (role == 9.0) return steel * (top ? 1.6 : 1.05) * mix(0.9, 1.1, g);
            if (role == 10.0) return vec3(0.68, 0.68, 0.72) * (top ? 1.15 : 0.85) * mix(0.92, 1.08, g);
            return base;
          }

          if (kind == 1.0) {
            vec3 walnut = vec3(0.32, 0.21, 0.13);
            if (role == 0.0) {
              vec3 c = stationPlanks(walnut, p, cell, face, 51.0);
              if (side && y == 14.0) c = c * 1.2 + 0.02;
              return c;
            }
            if (role == 1.0) {
              if (top || bottom) return walnut * 0.8;
              vec3 c = benchWood(walnut, y, x, cell, 52.0);
              return (lx == 0.0 ? c * 1.2 : c) * (y < 1.0 ? 0.6 : 1.0);
            }
            if (role == 2.0 || role == 7.0) return stationPlanks(walnut * (role == 7.0 ? 0.72 : 0.9), p, cell, face, 53.0);
            if (role == 3.0) {
              // Tiroir : cadre, porte-étiquette de laiton avec sa carte, bouton.
              vec3 c = benchWood(walnut * (x == 3.0 || x == 12.0 || y == 8.0 || y == 11.0 ? 0.7 : 1.0), x, y, cell, 54.0);
              if (y == 10.0 && x >= 6.0 && x <= 9.0) c = (x == 6.0 || x == 9.0) ? brass : parch * 0.95;
              if (y == 9.0 && (x == 7.0 || x == 8.0)) c = brass * (x == 7.0 ? 1.15 : 0.85);
              return c;
            }
            if (role == 4.0) {
              // Carte : terres et mers tirées du bruit (différentes sur chaque table), côtes à l'encre,
              // quadrillage léger, bords jaunis, rose des vents et itinéraire en pointillés rouges.
              if (!top) return parch * 0.8;
              // Même carte sur toutes les tables (le maillage animé n'a pas la position du monde).
              vec2 q = p + vec2(37.0, 11.0);
              float land = valueNoise(q * 0.22) * 0.7 + valueNoise(q * 0.5 + 3.1) * 0.3;
              vec3 c = land > 0.5 ? mix(vec3(0.78, 0.72, 0.48), vec3(0.5, 0.62, 0.34), smoothstep(0.55, 0.72, land)) : mix(vec3(0.5, 0.66, 0.74), vec3(0.62, 0.76, 0.8), smoothstep(0.3, 0.5, land));
              float landR = valueNoise((q + vec2(1.0, 0.0)) * 0.22) * 0.7 + valueNoise((q + vec2(1.0, 0.0)) * 0.5 + 3.1) * 0.3;
              float landU = valueNoise((q + vec2(0.0, 1.0)) * 0.22) * 0.7 + valueNoise((q + vec2(0.0, 1.0)) * 0.5 + 3.1) * 0.3;
              if ((land > 0.5) != (landR > 0.5) || (land > 0.5) != (landU > 0.5)) c = vec3(0.3, 0.22, 0.14);
              if (land > 0.72 && hash21(p + 4.4) > 0.75) c = vec3(0.42, 0.36, 0.26);   // reliefs
              if (mod(x, 4.0) == 3.0 || mod(y, 4.0) == 3.0) c *= 0.94;
              float e = min(min(x - 1.0, 13.0 - x), min(y - 1.0, 14.0 - y));
              if (e < 1.0) c *= 0.82;
              // Rose des vents.
              vec2 rc = vec2(3.5, 12.5);
              if (abs(x - rc.x) + abs(y - rc.y) <= 1.0) c = vec3(0.55, 0.12, 0.1);
              if ((x == rc.x - 0.5 || x == rc.x + 0.5) && abs(y - rc.y) == 2.5) c = vec3(0.3, 0.22, 0.14);
              // Itinéraire : pointillés rouges, croix d'arrivée.
              float path = abs(y - (5.0 + 3.0 * sin(x * 0.5)));
              if (path < 0.5 && mod(x, 3.0) == 0.0 && x > 3.0 && x < 11.0) c = vec3(0.55, 0.12, 0.1);
              if (abs(x - 11.5) == abs(y - 8.5) && abs(x - 11.5) <= 1.5) c = vec3(0.68, 0.12, 0.1);
              return c * mix(0.96, 1.04, g);
            }
            if (role == 5.0) {
              // Boussole : boîtier de laiton, cadran crème, aiguille rouge et noire, verre qui brille.
              if (!top) return brass * (y == 15.0 ? 1.15 : 0.8) * mix(0.9, 1.1, g);
              // Cadran crème, aiguille aimantée rouge et noire, reflet du verre.
              vec3 c = vec3(0.92, 0.88, 0.76) * (mod(x + y, 2.0) == 0.0 ? 0.94 : 1.0);
              if (hash21(floor(p) + cell * 1.3) > 0.8) c = vec3(0.72, 0.14, 0.1);
              return c;
            }
            if (role == 6.0) {
              if (top) return (mod(x, 2.0) == 0.0 && mod(y, 2.0) == 0.0) ? vec3(0.04, 0.05, 0.12) : vec3(0.1, 0.12, 0.25);
              return vec3(0.12, 0.16, 0.28) * (y == 15.0 ? 1.8 : 1.0) * mix(0.85, 1.15, g);
            }
            if (role == 8.0) {
              vec3 c = parch * (0.86 + 0.14 * hash21(vec2(y, 7.0) + cell));
              if (mod(x, 16.0) == 7.0 || mod(x, 16.0) == 8.0 || mod(y, 16.0) == 7.0 || mod(y, 16.0) == 8.0) c = vec3(0.62, 0.12, 0.12);
              return c;
            }
            if (role == 9.0) {
              // Bout du rouleau : spirale de parchemin.
              return parch * (mod(floor((x + y) * 0.7), 2.0) == 0.0 ? 0.75 : 0.95);
            }
            if (role == 10.0) return brass * (top ? (mod(x + y, 2.0) == 0.0 ? 0.72 : 1.05) : 0.8);
            return base;
          }

          if (kind == 2.0) {
            vec3 birch = vec3(0.84, 0.76, 0.58);
            if (role == 0.0) {
              vec3 c = stationPlanks(birch, p, cell, face, 61.0);
              if (top && hash21(p + cell * 3.1) > 0.95) c = vec3(0.92, 0.9, 0.84);  // duvet de plume
              if (side && y == 13.0) c = c * 1.1;
              return c;
            }
            if (role == 1.0) {
              if (top || bottom) return birch * 0.85;
              vec3 c = benchWood(birch * 0.92, y, x, cell, 62.0);
              if (hash21(vec2(lx, floor(y / 2.0)) + cell * 2.0) > 0.86) c = vec3(0.2, 0.18, 0.16); // marques de bouleau
              return c;
            }
            if (role == 3.0) {
              // Ceinture : cible peinte, anneaux rouges et blancs, mouche dorée.
              vec3 c = benchWood(birch * 0.9, x, y, cell, 63.0);
              if (top || bottom) return c;
              float cx = mod(x, 16.0);
              float d = max(abs(cx - 7.5), abs(y - 7.5) * 1.15);
              float ring = floor(d);
              if (d < 4.6) c = mod(ring, 2.0) == 0.0 ? vec3(0.78, 0.16, 0.12) : vec3(0.93, 0.9, 0.82);
              if (d < 1.0) c = vec3(0.95, 0.76, 0.2);
              return c * mix(0.93, 1.05, g);
            }
            if (role == 4.0) return vec3(0.72, 0.56, 0.34) * (top ? 1.15 : 0.9) * mix(0.9, 1.1, g);
            if (role == 5.0) return vec3(0.22, 0.22, 0.24) * (top ? 1.5 : 1.0) * (hash21(p + cell) > 0.7 ? 1.4 : 1.0);
            if (role == 6.0) return (mod(y, 2.0) == 0.0 && top ? vec3(0.8, 0.18, 0.14) : vec3(0.95, 0.94, 0.9)) * mix(0.9, 1.05, g);
            if (role == 7.0) {
              float h = hash21(floor(p / vec2(1.0, 2.0)) + cell * 1.9);
              vec3 c = h > 0.75 ? vec3(0.78, 0.2, 0.14) : h > 0.45 ? vec3(0.95, 0.94, 0.9) : h > 0.2 ? vec3(0.72, 0.72, 0.7) : vec3(0.32, 0.3, 0.3);
              return c * mix(0.9, 1.1, g);
            }
            if (role == 8.0) {
              vec3 c = vec3(0.17, 0.17, 0.19) * (0.8 + 0.5 * hash21(floor(p / 2.0) + cell * 3.0));
              if (top && hash21(p + cell * 7.0) > 0.8) c = vec3(0.55, 0.55, 0.6);
              return c;
            }
            return base;
          }

          if (kind == 4.0) {
            // Enclume (ébréchée : rôle + 5, endommagée : + 10). Fer forgé sombre, table d'acier trempé.
            float tier = floor(role / 5.0 + 0.01);
            float r = role - 5.0 * tier;
            vec3 iron = vec3(0.13, 0.13, 0.145);
            vec3 c;
            bool sideF = !top && !bottom;
            if (r == 0.0) {
              // Socle de fonte : grain grossier, arête chanfreinée claire, ombre au pied.
              c = iron * (0.72 + 0.36 * valueNoise(p * 0.6 + cell * 3.1)) * mix(0.9, 1.1, g);
              if (top) c *= 1.12;
              if (sideF && y == 0.0) c *= 0.6;
              if (sideF && (y == 1.0 || y == 3.0)) c = c * 1.35 + 0.02;
            } else if (r == 1.0) {
              // Taille : facettes de martelage (plaques de 2 × 2 plus ou moins claires), reflet vertical.
              c = iron * (0.78 + 0.32 * hash21(floor(p / 2.0) + cell * 1.7)) * mix(0.94, 1.06, g);
              if (sideF && mod(x, 16.0) == 7.0) c *= 1.25;
            } else if (r == 2.0) {
              // Corps : fer martelé, liseré poli sous la table, ombre portée sous le corps.
              c = iron * (0.82 + 0.28 * hash21(floor(p / vec2(3.0, 2.0)) + cell * 2.3)) * mix(0.93, 1.07, g);
              if (sideF && y == 13.0) c = vec3(0.3, 0.31, 0.34) * mix(0.9, 1.1, g);
              if (sideF && y == 9.0) c *= 0.62;
              if (bottom) c *= 0.7;
            } else if (r == 3.0) {
              // Table d'acier trempé : poli brossé, rayures en biais, reflet bleuté ; chants vifs.
              if (!top) c = vec3(0.42, 0.44, 0.48) * mix(0.9, 1.1, g);
              else {
                c = vec3(0.34, 0.36, 0.4) * (0.9 + 0.14 * valueNoise(vec2(x * 0.15, y * 1.3) + cell));
                if (hash21(vec2(floor(x + y), 3.0) + cell * 0.7) > 0.86 && hash21(p + cell) > 0.4) c *= 1.28;    // rayures
                if (hash21(vec2(floor(x - y), 9.0) + cell * 0.3) > 0.9 && hash21(p + 2.0) > 0.5) c *= 0.8;
                c = mix(c, vec3(0.4, 0.46, 0.6), 0.25 * valueNoise(p * 0.18 + cell * 5.0));                    // reflet
              }
            } else {
              // Bigorne : acier effilé, dos poli, dessous sombre.
              c = top ? vec3(0.36, 0.38, 0.42) : bottom ? iron * 0.6 : iron * (y >= 13.0 ? 1.7 : 1.0);
              c *= mix(0.92, 1.08, g);
            }
            // Usure : fissures en zigzag (ébréchée), puis éclats de métal nu et rouille (endommagée).
            if (tier >= 1.0) {
              // Une fissure fine en zigzag par face, bordée d'un liseré de métal à vif.
              float k = floor(hash21(cell + role) * 4.0);
              float cr = abs(y - floor(7.0 + k + 2.0 * sin(x * 0.8 + k)));
              bool seg = mod(x + k * 3.0, 11.0) < 6.0 && r != 0.0;
              if (seg && cr < 0.5) c = vec3(0.02, 0.02, 0.025);
              else if (seg && cr < 1.5 && y > floor(7.0 + k + 2.0 * sin(x * 0.8 + k))) c = c * 1.3 + 0.03;
            }
            if (tier >= 2.0) {
              if (hash21(floor(p / 2.0) + cell * 4.1 + role) > 0.95) c = vec3(0.46, 0.46, 0.46) * mix(0.85, 1.1, g);  // éclats
              float rust = smoothstep(0.64, 0.78, valueNoise(p * 0.3 + cell * 2.9 + role * 1.7));
              c = mix(c, vec3(0.36, 0.17, 0.07) * mix(0.8, 1.2, g), rust * 0.65);
              float cr3 = abs(x + y - floor(16.0 + 2.0 * sin(y * 0.7)));
              if (cr3 < 0.5 && r != 0.0 && y > 3.0 && y < 12.0) c = vec3(0.02, 0.02, 0.025);
            }
            return c;
          }

          if (kind == 5.0) {
            // Meule : bâti de chêne sombre, roue de grès sur axe de fer.
            vec3 dark = vec3(0.26, 0.17, 0.1), sand = vec3(0.6, 0.55, 0.45), ironG = vec3(0.24, 0.24, 0.26);
            if (role == 0.0) {
              if (top || bottom) return benchEnd(dark, mod(p, 3.0) + 0.5, vec2(1.5), cell, 81.0);
              vec3 c = benchWood(dark, y, x, cell, 82.0);
              if (y == 10.0) c *= 1.25;
              return c;
            }
            if (role == 1.0) return benchWood(dark * 0.9, x + y, y, cell, 83.0);
            if (role == 2.0) {
              // Auge : douelles de chêne cerclées de fer.
              vec3 c = benchWood(dark * 1.25 * (mod(x, 3.0) == 0.0 ? 0.8 : 1.0), y, x, cell, 84.0);
              if (y == 3.0) c = ironG * (1.2 + 0.2 * g);
              return c;
            }
            if (role == 3.0) {
              // Eau boueuse de l'auge : grès en suspension, reflets qui bougent.
              float sh = 0.5 + 0.5 * sin(uTime * 1.7 + x * 1.1 - y * 0.6);
              vec3 c = mix(vec3(0.2, 0.24, 0.24), vec3(0.42, 0.46, 0.44), sh * 0.5);
              if (hash21(p + cell * 2.0) > 0.8) c = mix(c, sand * 0.8, 0.5);
              return c;
            }
            if (role == 4.0) {
              // Bande de roulement : grès strié par l'usure, une zone mouillée plus sombre en bas.
              vec3 c = sand * (0.84 + 0.2 * hash21(vec2(floor(x / 3.0), y) + cell)) * mix(0.93, 1.06, g);
              if (mod(x + floor(y * 0.5), 5.0) == 0.0) c *= 0.82;
              if (y < 7.0) c *= 0.72;
              if (hash21(p + cell * 6.0) > 0.94) c = vec3(0.92, 0.9, 0.82);   // grain de quartz
              return c;
            }
            if (role == 5.0) {
              // Flanc de la roue : cernes concentriques taillés, moyeu de fer, coups de ciseau.
              float r = length(p + 0.5 - vec2(8.0, 10.0));
              vec3 c = sand * (0.88 + 0.16 * hash21(vec2(floor(r * 1.4), 5.0) + cell)) * mix(0.93, 1.06, g);
              if (mod(floor(r * 1.4), 3.0) == 0.0) c *= 0.88;
              if (r > 5.4) c *= 0.8;
              if (r < 2.2) c = ironG * (r < 1.2 ? 0.6 : 1.3) * mix(0.9, 1.1, g);
              if (r >= 2.2 && r < 2.9 && mod(floor(atan(p.y + 0.5 - 10.0, p.x + 0.5 - 8.0) * 2.0), 2.0) == 0.0) c = ironG * 1.6; // boulons
              return c;
            }
            if (role == 6.0) return ironG * (top ? 1.5 : 1.0) * mix(0.9, 1.1, g);
            if (role == 7.0) return ironG * (mod(y, 3.0) == 0.0 ? 1.4 : 1.1) * mix(0.9, 1.1, g);
            if (role == 8.0) return benchWood(vec3(0.42, 0.28, 0.16), y, x, cell, 86.0) * (top ? 1.2 : 1.0);
            return base;
          }

          if (kind == 6.0) {
            // Tailleur de pierre : socle de pierre de taille cerclé de fer, table d'acier, lame dentée.
            vec3 stoneC = vec3(0.56, 0.55, 0.53), ironS = vec3(0.25, 0.25, 0.27);
            if (role == 0.0 || role == 6.0) {
              if (bottom) return stoneC * 0.6;
              // Assises de pierre taillée (joints décalés), plinthe sombre, cornières de fer rivetées.
              float row = floor(y / 3.5);
              float bx = mod(x + mod(row, 2.0) * 4.0, 8.0);
              vec3 c = stoneC * (0.86 + 0.18 * hash21(vec2(floor((x + mod(row, 2.0) * 4.0) / 8.0), row) + cell)) * mix(0.92, 1.08, g);
              if (bx == 0.0 || mod(y, 3.5) < 1.0 && y > 0.5) c *= 0.7;
              if (y < 1.0) c = stoneC * 0.5;
              float ex = mod(x, 16.0);
              if (ex < 1.5 || ex > 13.5) { c = ironS * (mod(y, 3.0) == 1.0 ? 1.8 : 1.0) * mix(0.9, 1.1, g); }
              if (role == 6.0) {
                // Façade : engrenage de fonte en applique.
                float r = length(p + 0.5 - vec2(8.0, 3.5));
                float a = atan(p.y + 0.5 - 3.5, p.x + 0.5 - 8.0);
                bool tooth = r < 3.4 && r >= 2.4 && mod(floor(a * 8.0 / 3.14159 + 0.5), 2.0) == 0.0;
                if ((r < 2.6 && r >= 1.4) || tooth) c = ironS * (y > 3.0 ? 1.5 : 1.0);
                if (r < 0.8) c = brass;
              }
              return c;
            }
            if (role == 1.0) {
              // Chant de la table : bande d'acier à rivets.
              vec3 c = ironS * (y == 8.0 ? 1.45 : 1.05) * mix(0.9, 1.1, g);
              if (y == 8.0 && mod(x, 3.0) == 1.0) c = vec3(0.6, 0.6, 0.62);
              return c;
            }
            if (role == 2.0) {
              // Table : acier brossé, poussière de pierre, réglet gradué sur le pourtour.
              vec3 c = vec3(0.4, 0.41, 0.44) * (0.9 + 0.14 * valueNoise(vec2(x * 1.3, y * 0.12) + cell));
              float e = min(min(x, 15.0 - x), min(y, 15.0 - y));
              if (e < 1.0) c = mix(c, mod(x + y, 2.0) == 0.0 ? brass : vec3(0.12), 0.4);
              if (hash21(p + cell * 3.0) > 0.84 && e >= 1.0) c = mix(c, vec3(0.78, 0.77, 0.74), 0.7);  // poussière
              return c * mix(0.94, 1.06, g);
            }
            if (role == 3.0) {
              // Tranche de la lame : dents affûtées, une claire, une sombre.
              vec3 c = mod(x + y, 2.0) == 0.0 ? vec3(0.86, 0.88, 0.92) : vec3(0.32, 0.33, 0.36);
              return c * mix(0.92, 1.08, g);
            }
            if (role == 4.0) {
              // Disque : acier poli à reflet radial, couronne de dents, fentes de dilatation, moyeu.
              vec2 d = p + 0.5 - vec2(8.0, 9.0);
              float r = length(d), a = atan(d.y, d.x);
              vec3 c = vec3(0.62, 0.64, 0.68) * (0.82 + 0.22 * abs(sin(a * 2.0 + 0.6)));
              if (r > 5.0) c = mod(floor(a * 12.0 / 3.14159), 2.0) == 0.0 ? vec3(0.9, 0.92, 0.95) : vec3(0.36, 0.37, 0.4);
              if (r > 3.0 && r <= 4.8 && mod(floor(a * 4.0 / 3.14159 + 0.25), 2.0) == 0.0 && abs(fract(a * 2.0 / 3.14159 + 0.125) - 0.5) < 0.08) c *= 0.35;
              if (r < 1.6) c = r < 0.8 ? vec3(0.2) : brass * 0.9;
              return c * mix(0.95, 1.05, g);
            }
            return base;
          }

          if (kind == 7.0) {
            // Alambic : foyer de briques, cuivre martelé, verre et potions.
            vec3 copper = vec3(0.7, 0.38, 0.2), brick = vec3(0.52, 0.3, 0.22), glassC = vec3(0.78, 0.86, 0.88);
            if (role == 0.0 || role == 1.0) {
              if (top) return vec3(0.42, 0.41, 0.4) * (0.85 + 0.2 * hash21(floor(p / 4.0) + cell)) * mix(0.92, 1.08, g);
              // Petites briques réfractaires, joints clairs, suie qui monte.
              float row = floor(y / 2.0);
              float bx = mod(x + mod(row, 2.0) * 2.0, 4.0);
              vec3 c = brick * (0.82 + 0.25 * hash21(vec2(floor((x + mod(row, 2.0) * 2.0) / 4.0), row) + cell)) * mix(0.92, 1.08, g);
              if (bx == 0.0 || mod(y, 2.0) == 0.0) c = vec3(0.6, 0.56, 0.5) * mix(0.9, 1.05, g);
              c *= 1.0 - 0.25 * smoothstep(1.0, 4.0, y);
              if (role == 1.0) {
                // Gueule du foyer : voûte, braises qui palpitent.
                float fx = abs(mod(x, 16.0) - 7.5);
                bool mouth = fx < 3.0 && y < 3.0 && !(y == 2.0 && fx > 2.0);
                if (mouth) {
                  float fl = 0.5 + 0.5 * sin(uTime * 5.0 + x * 1.7 + hash21(p + cell) * 6.0);
                  c = mix(vec3(0.35, 0.05, 0.02), vec3(1.0, 0.55, 0.12), fl * (y == 0.0 ? 1.0 : 0.6) * (0.6 + 0.4 * hash21(p + floor(uTime * 3.0))));
                }
                if (!mouth && fx < 4.0 && y == 3.0) c = vec3(0.3, 0.3, 0.32);   // linteau de fer
              }
              return c;
            }
            if (role == 2.0 || role == 4.0 || role == 5.0 || role == 11.0) {
              // Cuivre martelé : facettes, reflet vertical, quelques taches de vert-de-gris.
              vec3 c = copper * (0.8 + 0.3 * hash21(floor(p / 2.0) + cell * 1.3 + role)) * mix(0.94, 1.06, g);
              if (!top && !bottom && mod(x, 16.0) >= 6.0 && mod(x, 16.0) <= 7.0) c = c * 1.35 + 0.04;
              if (valueNoise(p * 0.45 + cell * 3.7 + role) > 0.78 && hash21(p + cell) > 0.35) c = mix(c, vec3(0.3, 0.62, 0.5), 0.45);
              if (role == 4.0 && top) c = c * 1.3;
              if (role == 11.0) {
                float r = length(p + 0.5 - 8.0);
                if (abs(r - 3.6) < 0.5) c *= 0.7;
              }
              return c;
            }
            if (role == 3.0) {
              vec3 c = vec3(0.62, 0.48, 0.2) * mix(0.9, 1.1, g);
              if (mod(x, 3.0) == 1.0) c = vec3(0.86, 0.72, 0.38);
              return c;
            }
            if (role == 6.0 || role == 7.0) {
              // Ballon de verre : liqueur ambrée qui luit, reflet.
              vec3 c = glassC * 0.9;
              if (y < 6.5 && !top) c = mix(vec3(0.85, 0.5, 0.12), vec3(1.0, 0.78, 0.3), 0.5 + 0.5 * sin(uTime * 2.0 + y));
              if (top) c = vec3(0.85, 0.55, 0.15);
              if (!top && mod(x, 16.0) == 12.0 + mod(floor(cell.x), 1.0)) c = c * 1.4 + 0.08;
              return c * mix(0.94, 1.06, g);
            }
            if (role == 8.0 || role == 9.0) {
              // Fioles : potions rouge, bleue, verte ; verre clair au-dessus du liquide.
              float k = mod(floor(mod(x, 16.0) / 4.0) + floor(cell.x + cell.y), 3.0);
              vec3 liq = k == 0.0 ? vec3(0.85, 0.16, 0.3) : k == 1.0 ? vec3(0.24, 0.42, 0.95) : vec3(0.36, 0.85, 0.3);
              liq *= 0.8 + 0.25 * sin(uTime * 2.5 + x + y * 0.7);
              if (top) return glassC;
              vec3 c = y < 6.0 ? liq : glassC * 0.95;
              if (y == 5.0) c = liq * 1.35;
              return c;
            }
            if (role == 10.0) return vec3(0.6, 0.44, 0.28) * (0.85 + 0.3 * hash21(p + cell)) * (top ? 1.1 : 0.95);
            return base;
          }

          if (kind == 8.0) {
            // Composteur : poteaux d'épicéa, lattes de chêne patinées, compost.
            vec3 spruce = vec3(0.3, 0.21, 0.13), oakW = vec3(0.55, 0.42, 0.27);
            if (role == 0.0) {
              if (top || bottom) return benchEnd(spruce, mod(p, 2.0) + 0.5, vec2(1.0), cell, 91.0);
              return benchWood(spruce, y, x, cell, 92.0) * (lx == 0.0 ? 1.15 : 1.0);
            }
            if (role == 1.0) {
              // Lattes clouées : fil horizontal, bords usés, deux clous à chaque bout.
              vec3 c = benchWood(oakW * (0.9 + 0.15 * hash21(vec2(floor(y / 5.0), 3.0) + cell)), x, y, cell, 93.0);
              float sx = mod(x, 16.0);
              if ((sx == 3.0 || sx == 12.0) && mod(y, 5.0) == 3.0 && !top) c = vec3(0.24, 0.24, 0.26);
              if (top || bottom) c *= 0.85;
              return c * (1.0 - 0.15 * valueNoise(p * 0.5 + cell));
            }
            if (role == 2.0) return stationPlanks(oakW * 0.8, p, cell, face, 94.0);
            // Compost : terre sombre, brins verts, épluchures, brindilles ; mûr : poudre d'os.
            float h = hash21(p + cell * 7.1);
            vec3 c = vec3(0.24, 0.16, 0.09) * (0.7 + 0.5 * valueNoise(p * 0.6 + cell));
            if (h > 0.86) c = vec3(0.3, 0.46, 0.16) * mix(0.8, 1.2, g);
            else if (h > 0.8) c = vec3(0.6, 0.36, 0.14);
            else if (h < 0.06) c = vec3(0.42, 0.32, 0.2);
            if (role == 4.0 && mod(y, 3.0) == 0.0) c *= 0.8;
            if (role == 5.0 && (hash21(floor(p / 2.0) + cell * 3.3) > 0.6 || h > 0.75)) c = vec3(0.92, 0.9, 0.84) * mix(0.85, 1.05, g);
            return c;
          }

          if (kind == 9.0) {
            // Pupitre : chêne ciré, colonne cannelée, pupitre en lattes ; livre ouvert.
            vec3 oakP = vec3(0.56, 0.4, 0.24);
            if (role == 0.0) {
              vec3 c = stationPlanks(oakP * 0.9, p, cell, face, 101.0);
              if (side && (y == 1.0 || y == 2.0)) c = c * 1.18;
              return c;
            }
            if (role == 1.0) {
              if (top || bottom) return benchEnd(oakP, mod(p, 5.0) + 0.5, vec2(2.5), cell, 102.0);
              vec3 c = benchWood(oakP, y, x, cell, 103.0);
              if (mod(x, 2.0) == 0.0) c *= 0.82;                  // cannelures
              return c;
            }
            if (role == 2.0) return benchWood(oakP * 0.72, x, y, cell, 104.0) * (top ? 1.15 : 1.0);
            if (role == 3.0 || role == 5.0) return benchWood(oakP * 0.85, x, y, cell, 105.0) * (top ? 1.1 : 1.0);
            if (role == 4.0) {
              vec3 c = stationPlanks(oakP, p, cell, face, 106.0);
              if (top && hash21(p + cell * 2.0) > 0.93) c *= 1.18;   // cire qui brille
              return c;
            }
            if (role == 6.0) {
              // Tranche du livre : feuillets crème, couverture de cuir rouge sombre dessous.
              if (bottom) return vec3(0.42, 0.14, 0.1);
              return mod(y, 1.0) < 0.5 && y > 13.0 ? vec3(0.9, 0.86, 0.74) * (mod(x, 2.0) == 0.0 ? 0.9 : 1.0) : vec3(0.48, 0.16, 0.12);
            }
            // Pages ouvertes : lignes d'écriture, lettrine rouge, ruban.
            vec3 c = vec3(0.93, 0.89, 0.78) * mix(0.95, 1.03, g);
            float sx = mod(x, 16.0);
            if (abs(sx - 7.5) < 0.6) c = vec3(0.7, 0.62, 0.48);                    // pli
            else if (mod(y, 2.0) == 0.0 && hash21(vec2(floor(sx / 2.0), y) + cell) > 0.25 && sx > 2.0 && sx < 13.0) c = vec3(0.28, 0.22, 0.18);
            if (sx == 4.0 && mod(y, 8.0) == 2.0) c = vec3(0.7, 0.12, 0.1);
            if (sx == 9.0 || sx == 10.0) { if (hash21(vec2(y, 2.0) + cell) > 0.92) c = vec3(0.72, 0.1, 0.12); }
            return c;
          }

          if (kind == 10.0) {
            // Chaudron de fonte : surface granuleuse, couture de moulage, lèvre usée par les seaux.
            vec3 castI = vec3(0.15, 0.15, 0.165);
            vec3 c = castI * (0.75 + 0.45 * valueNoise(p * 0.7 + cell * 2.1 + role)) * mix(0.9, 1.1, g);
            if (hash21(p + cell * 3.7) > 0.985) c = vec3(0.26, 0.15, 0.08);             // rouille
            if (role == 0.0) {
              if (side && y == 14.0) c = vec3(0.34, 0.34, 0.37) * mix(0.9, 1.1, g);   // lèvre
              if (side && y == 13.0) c *= 0.6;
              if (side && y == 9.0) c *= 1.35;                                        // couture
              if (side && y < 5.0) c *= 0.75;
              return c;
            }
            if (role == 4.0) return vec3(0.38, 0.38, 0.4) * (0.85 + 0.25 * hash21(p + cell)) ;
            if (role == 1.0) return c * 0.6 + (hash21(p + cell * 9.0) > 0.9 ? vec3(0.05) : vec3(0.0));
            if (role == 3.0) return c * 1.2;
            return c * 0.9;
          }

          if (kind == 11.0) {
            // Cloche : socles de pierre, chêne sombre, joug de fer ; bronze doré à frise gravée.
            vec3 bronze = vec3(0.7, 0.46, 0.16);
            if (role == 0.0) {
              vec3 c = vec3(0.5, 0.5, 0.48) * (0.78 + 0.3 * hash21(floor(p / vec2(3.0, 2.0)) + cell)) * mix(0.9, 1.08, g);
              if (side && y == 1.0) c *= 1.15;
              return c;
            }
            if (role == 1.0) {
              if (top || bottom) return benchEnd(vec3(0.3, 0.2, 0.12), mod(p, 2.0) + 0.5, vec2(1.0), cell, 111.0);
              return benchWood(vec3(0.3, 0.2, 0.12), y, x, cell, 112.0);
            }
            if (role == 2.0) return benchWood(vec3(0.28, 0.19, 0.11), x + y, y, cell, 113.0) * (top ? 1.12 : 1.0);
            if (role == 3.0) return vec3(0.2, 0.2, 0.22) * (top ? 1.5 : 1.0) * mix(0.85, 1.15, g);
            if (role == 4.0 || role == 5.0) {
              // Bronze : reflet vertical, frise gravée, quelques taches de vert-de-gris.
              vec3 c = bronze * (0.7 + 0.35 * valueNoise(vec2(x * 0.6, y * 0.2) + cell));
              float sx = mod(x, 16.0);
              if (!top && !bottom && (sx == 6.0 || sx == 7.0)) c = c * 1.45 + 0.06;
              if (!top && !bottom && (sx == 10.0 || sx == 11.0)) c *= 0.7;
              if (!top && (y == 7.0 || y == 10.0)) c *= 0.7;
              if (!top && y == 8.0 && mod(sx, 2.0) == 0.0) c *= 0.8;
              if (hash21(p + cell * 4.3) > 0.94) c = mix(c, vec3(0.32, 0.62, 0.48), 0.6);
              if (role == 5.0) c = bronze * (top ? 1.25 : 1.1);
              if (bottom) c = vec3(0.12, 0.1, 0.06);
              return c * mix(0.94, 1.06, g);
            }
            return base;
          }

          if (kind == 12.0) {
            // Feu de camp : galets, bûches d'écorce (lichen, suie), bouts sciés à cernes.
            if (role == 0.0) {
              vec3 c = vec3(0.46, 0.45, 0.43) * (0.75 + 0.4 * valueNoise(p * 0.9 + cell * 2.0)) * mix(0.9, 1.1, g);
              if (top) c *= 1.12;
              return c;
            }
            vec3 bark = vec3(0.3, 0.21, 0.13);
            if (role == 2.0) {
              // Bout scié : aubier clair, cernes, écorce en couronne, noirci au centre.
              vec2 q = mod(p, 4.0);
              float r = length(q + 0.5 - 2.0);
              vec3 c = r > 1.6 ? bark * 0.8 : vec3(0.66, 0.5, 0.31) * (mod(floor(r * 2.0), 2.0) == 0.0 ? 0.88 : 1.0);
              return c * mix(0.92, 1.06, g);
            }
            // Écorce : sillons le long de la bûche, plaques de lichen, suie en dessous.
            vec3 c = bark * (0.7 + 0.45 * hash21(vec2(floor(x * 0.5), floor(y)) + cell * 1.7)) * mix(0.9, 1.1, g);
            if (mod(x + floor(y * 1.7), 3.0) == 0.0) c *= 0.7;
            if (valueNoise(p * 0.5 + cell * 3.3) > 0.82) c = mix(c, vec3(0.42, 0.5, 0.28), 0.4);
            if (bottom || (side && y < 1.0)) c *= 0.45;
            return c;
          }

          if (kind == 22.0) {
            // Lyrette : tige charnue violet grisé à fibres verticales et lenticelles pâles ; coupe en anneaux ;
            // fleur en coupe de pétales nacrés veinés, calice sombre ; bouton crème ; fleur fanée brune.
            float n = valueNoise(p * 0.5 + cell * 3.1 + role);
            vec2 q = mod(p, 16.0);
            if (role == 0.0) {
              vec3 bark = vec3(0.42, 0.3, 0.45) * (0.8 + 0.35 * n) * mix(0.9, 1.1, hash21(vec2(floor(x), cell.x + cell.y)));
              if (hash21(p + cell * 7.3) > 0.94) bark = vec3(0.78, 0.68, 0.82);
              if (mod(x + floor(y / 5.0), 3.0) == 0.0) bark *= 0.86;
              return bark;
            }
            if (role == 1.0) {
              float d = length(q + 0.5 - 8.0);
              if (d < 1.6) return vec3(0.86, 0.76, 0.84);
              if (d < 2.6) return vec3(0.66, 0.52, 0.66) * (0.9 + 0.2 * n);
              if (d < 3.4) return vec3(0.52, 0.4, 0.55);
              return vec3(0.4, 0.28, 0.43) * (0.85 + 0.3 * n);
            }
            bool dead = role >= 4.0;
            if (role == 2.0 || role == 4.0) {
              if (top) {
                float a = atan(q.y + 0.5 - 8.0, q.x + 0.5 - 8.0);
                float seg = abs(sin(a * 3.0));
                vec3 c = dead ? vec3(0.4, 0.3, 0.27) : mix(vec3(0.62, 0.45, 0.7), vec3(0.93, 0.84, 0.96), seg);
                return c * (0.9 + 0.2 * n);
              }
              if (y < 3.0) return (dead ? vec3(0.26, 0.19, 0.17) : vec3(0.36, 0.26, 0.4)) * (0.85 + 0.3 * n);
              float k = mod(x, 4.0);
              vec3 c = dead ? vec3(0.42, 0.31, 0.27) : mix(vec3(0.62, 0.44, 0.7), vec3(0.95, 0.88, 0.97), (y - 3.0) / 9.0);
              if (k == 0.0) c *= 0.7;                               // jointure de deux pétales
              else if (k == 2.0 && mod(y, 3.0) != 0.0) c *= 0.9;    // nervure
              if (dead && hash21(p + cell) > 0.8) c *= 0.7;         // craquelures
              return c * (0.92 + 0.16 * n);
            }
            vec3 bud = dead ? vec3(0.3, 0.22, 0.2) : vec3(0.95, 0.86, 0.94);
            if (top && length(q + 0.5 - 8.0) < 1.5) bud = dead ? vec3(0.18, 0.12, 0.1) : vec3(0.46, 0.2, 0.52);
            return bud * (0.92 + 0.16 * n);
          }
          if (kind == 23.0) {
            // Socle du cristal d'Ελίζ : obsidienne polie aux reflets violets, filet d'or carré sur le dessus.
            vec2 q = mod(p, 16.0);
            if (role == 1.0) return vec3(0.86, 0.66, 0.26) * (mod(x + y, 3.0) == 0.0 ? 1.25 : 0.95);
            vec3 c = vec3(0.08, 0.06, 0.11) * (0.8 + 0.5 * valueNoise(p * 0.7 + cell * 2.0));
            if (hash21(p + cell * 3.3) > 0.93) c = vec3(0.36, 0.22, 0.5);
            if (role == 2.0 && (q.x == 2.0 || q.x == 13.0 || q.y == 2.0 || q.y == 13.0) && q.x >= 2.0 && q.x <= 13.0 && q.y >= 2.0 && q.y <= 13.0) c = vec3(0.86, 0.66, 0.26);
            if (!top && !bottom && y == 2.0) c *= 1.6;
            return c;
          }

          if (kind >= 17.0 && kind <= 19.0) {
            bool sd = !top && !bottom;
            float n = valueNoise(p * 0.5 + cell * 2.3 + role);
            vec2 q = mod(p, 16.0);
            if (kind == 17.0) {
              // Générateur de créatures : fer forgé noirci, martelé, piqué de rouille, suie au fond.
              vec3 iron = vec3(0.13, 0.13, 0.15);
              vec3 c = iron * (0.72 + 0.55 * n) * mix(0.9, 1.1, g);
              if (hash21(p + cell * 5.1) > 0.97) c = vec3(0.3, 0.15, 0.07);
              if (role == 0.0 || role == 6.0) {
                if (sd && y == 1.0) c *= 1.4;
                if (sd && y == 1.0 && mod(x, 4.0) == 1.0) c = vec3(0.46, 0.46, 0.5);
                if (top) c *= (q.x < 2.0 || q.x > 13.0 || q.y < 2.0 || q.y > 13.0) ? 1.2 : 0.45;
                return c;
              }
              if (role == 5.0) {
                bool hole = mod(q.x, 3.0) != 0.0 && mod(q.y, 3.0) != 0.0 && q.x > 1.0 && q.x < 14.0 && q.y > 1.0 && q.y < 14.0;
                return hole ? vec3(0.02, 0.015, 0.02) : c * 1.2;
              }
              if (role == 1.0) { if (sd && y == 14.0) c *= 0.6; if (sd && y == 15.0) c *= 1.35; return c; }
              if (role == 2.0) return c * 1.2 * (mod(y, 3.0) == 0.0 ? 0.8 : 1.0);
              if (role == 3.0) return c * (mod(y + x, 2.0) == 0.0 ? 0.95 : 1.25);
              return c * 1.3;
            }
            vec3 tuff = vec3(0.36, 0.37, 0.33), copper = vec3(0.74, 0.43, 0.27), patina = vec3(0.3, 0.6, 0.5);
            vec3 cu = mix(copper, patina, smoothstep(0.55, 0.8, valueNoise(p * 0.35 + cell * 4.1))) * (0.85 + 0.3 * n) * mix(0.92, 1.08, g);
            bool fun = kind == 18.0 ? role >= 8.0 : (role >= 7.0);
            vec3 cold = vec3(0.24, 0.42, 0.62);
            // Briques de tuf (socle du générateur, caisson du coffre-fort ; bleuies si funeste).
            if ((kind == 18.0 && role == 0.0) || (kind == 19.0 && (role == 0.0 || role == 10.0))) {
              float row = floor(y / 4.0), sx = x + mod(row, 2.0) * 4.0;
              vec3 t = (kind == 19.0 && role == 10.0) ? mix(tuff, cold, 0.35) : tuff;
              vec3 c = t * (0.78 + 0.35 * hash21(vec2(floor(sx / 8.0), row) + cell)) * (0.9 + 0.2 * n);
              if (top || bottom) { row = floor(q.y / 4.0); sx = q.x + mod(row, 2.0) * 4.0; }
              if (mod(top || bottom ? q.y : y, 4.0) == 0.0 || mod(sx, 8.0) == 0.0) c = t * 0.55;
              if (hash21(p + cell * 3.3) > 0.93) c *= 0.7;
              return c;
            }
            if (kind == 18.0) {
              if (role == 1.0 || role == 10.0) { vec3 c = role == 10.0 ? mix(cu, cold, 0.55) : cu; if (sd && mod(x, 4.0) == 2.0) c *= 1.35; return c; }
              if (role == 2.0) return cu * (mod(x, 16.0) == 0.0 ? 0.8 : 1.1);
              if (role == 3.0) return cu * (mod(y, 2.0) == 0.0 ? 0.95 : 1.15);
              if (role == 9.0) return mix(cu, cold, 0.6) * (mod(y, 2.0) == 0.0 ? 0.95 : 1.15);
              if (role == 4.0) { vec3 c = cu; if (sd && y == 14.0) c *= 0.6; return c; }
              // Dessus : l'œil (endormi, ouvert, éteint ; orangé, ou bleu glacé si funeste).
              vec2 e = q - 7.5;
              float d = length(e * vec2(1.0, 1.6));
              vec3 glow = fun ? vec3(0.4, 0.8, 1.15) : vec3(1.25, 0.7, 0.2);
              vec3 c = cu * ((abs(e.x) > 6.0 || abs(e.y) > 6.0) ? 1.2 : 1.0);
              if (d < 6.2) c = vec3(0.12, 0.1, 0.09);
              if (role == 5.0 || role == 8.0) { if (d < 6.2 && abs(e.y) < 0.8) c = glow * 0.55; }
              else if (role == 6.0 || role == 11.0) { if (d < 5.2) c = glow * (1.25 - d * 0.12); if (d < 1.6) c = vec3(0.05); }
              return c;
            }
            // Coffre-fort.
            if (role == 2.0) { vec3 c = cu; if (abs(q.x - 7.5) + abs(q.y - 7.5) < 5.0 && abs(q.x - 7.5) + abs(q.y - 7.5) > 3.5) c *= 1.35; return c; }
            if (role == 3.0 || role == 11.0) return (role == 11.0 ? mix(cu, cold, 0.5) : cu) * (mod(y, 4.0) == 0.0 ? 0.75 : 1.1);
            if (role == 4.0) return cu * 0.75;
            // Porte blindée : cadre de cuivre, grille en haut (fond éclairé quand le coffre s'ouvre), serrure.
            bool open = role == 5.0 || role == 8.0, empty = role == 6.0 || role == 9.0;
            vec3 glow = fun ? vec3(0.45, 0.85, 1.2) : vec3(1.3, 0.85, 0.35);
            vec3 c = mix(cu, cold, fun ? 0.4 : 0.0);
            if (q.x < 2.0 || q.x > 13.0 || y < 2.0 || y > 13.0) return c * 1.15;
            if (y >= 8.0 && y <= 12.0) {
              bool bar = mod(q.x, 3.0) == 1.0 || y == 8.0 || y == 12.0;
              if (bar) return c * 1.25;
              return open ? glow * (0.85 + 0.3 * hash21(p + cell)) : empty ? vec3(0.06) : vec3(0.1, 0.09, 0.08);
            }
            vec3 plate = c * (0.85 + 0.2 * n);
            vec2 k = vec2(q.x - 7.5, y - 4.5);
            bool hole = (length(k - vec2(0.0, 0.8)) < 1.3) || (abs(k.x) < 0.6 && k.y < 0.5 && k.y > -2.6);
            if (length(k) < 3.0 && !hole) return fun ? vec3(0.86, 0.84, 0.76) : vec3(0.8, 0.62, 0.3) * 1.1;
            if (hole) return open ? glow : vec3(0.03);
            return plate;
          }

          if (kind == 13.0) {
            // Tourne-disque : noyer ronceux verni, toile tressée, laiton, aluminium, vinyle à sillons.
            vec3 walnut = vec3(0.26, 0.14, 0.075);
            vec2 q = p + 0.5 - 8.0;
            float r = length(q);
            vec3 wood = benchWood(walnut, y, x, cell, 131.0) * (0.8 + 0.4 * valueNoise(vec2(x * 0.3 + sin(y * 0.7) * 2.0, y * 0.8) + cell * 3.1));
            if (role == 0.0 || role == 2.0) {
              if (role == 2.0) {
                if (x >= 2.0 && x <= 13.0 && y >= 4.0 && y <= 8.0) {
                  // Toile de haut-parleur : armure tressée, trois lattes de laiton, filet tout autour.
                  if (x == 2.0 || x == 13.0 || y == 4.0 || y == 8.0) return brass * (y == 8.0 ? 1.2 : 0.8);
                  if (x == 5.0 || x == 10.0) return brass * (0.7 + 0.08 * y);
                  float w = mod(x + floor(y / 2.0) * 1.0, 2.0);
                  vec3 cl = vec3(0.4, 0.29, 0.17) * (w == 0.0 ? 1.0 : 0.7) * (0.9 + 0.2 * hash21(p + cell));
                  return mod(y, 2.0) == 0.0 ? cl * 0.88 : cl;
                }
                if (y == 2.0 && x >= 6.0 && x <= 9.0) return brass * (x == 6.0 || x == 9.0 ? 0.75 : 1.2); // plaque gravée
              }
              vec3 c = wood;
              if (top || bottom) c *= 0.7;
              if (side && y == 9.0) c = c * 1.3 + 0.03; // reflet du vernis sous la platine
              if (side && y == 1.0) c *= 0.7;
              return c;
            }
            if (role == 1.0) {
              vec3 c = brass * (0.78 + 0.3 * valueNoise(vec2(x * 0.4, y * 3.0) + cell));
              if (mod(x, 4.0) == 0.0) c *= 1.15;
              return bottom ? c * 0.6 : c;
            }
            if (role == 3.0) {
              // Platine : simili-cuir noir grainé, liseré de laiton.
              vec3 c = vec3(0.09, 0.075, 0.07) * (0.75 + 0.5 * hash21(p + cell * 3.0));
              if (top && (x == 0.0 || x == 15.0 || y == 0.0 || y == 15.0)) c = brass * 0.9;
              return c;
            }
            vec3 alu = vec3(0.72, 0.74, 0.77);
            if (role == 4.0) {
              // Plateau : tranche à points stroboscopiques.
              if (!top) return mod(x, 2.0) == 0.0 ? alu * 1.25 : alu * 0.55;
              return alu * (0.85 + 0.15 * sin(r * 3.0));
            }
            if (role == 5.0) {
              vec3 c = vec3(0.1, 0.1, 0.11) * (mod(floor(r), 2.0) == 0.0 ? 1.0 : 0.65);
              return r < 1.5 ? alu : c;
            }
            if (role == 6.0) {
              // Vinyle : sillons concentriques, plage morte, reflet en diagonale.
              if (!top) return vec3(0.06, 0.06, 0.07);
              vec3 c = vec3(0.05, 0.05, 0.06) * (0.8 + 0.5 * mod(floor(r * 1.5), 2.0));
              if (r > 5.4) c = vec3(0.1, 0.1, 0.11);
              if (r > 3.3 && r < 3.8) c *= 0.6;
              if (abs(q.x - q.y) < 1.0 && r > 2.5) c += 0.14;
              return c;
            }
            if (role == 7.0) {
              vec3 c = vec3(0.78, 0.16, 0.14);
              if (r > 1.45) c = vec3(0.9, 0.75, 0.35);
              if (hash21(p + cell * 2.0) > 0.8) c *= 0.85;
              return c;
            }
            if (role == 8.0) {
              vec3 chrome = vec3(0.78, 0.8, 0.84);
              return chrome * (top ? 1.15 : 0.75 + 0.35 * valueNoise(vec2(x, y * 2.0) + cell));
            }
            if (role == 9.0) {
              vec3 c = brass * (0.85 + 0.3 * hash21(p + cell));
              return top ? c * 1.1 : c * 0.85;
            }
            if (role == 10.0) return vec3(0.13, 0.13, 0.14) * (mod(x + y, 2.0) == 0.0 ? 1.25 : 0.8);
            if (role == 11.0) return brass * (top ? 1.15 : mod(x, 2.0) == 0.0 ? 1.2 : 0.7);
            if (role == 12.0) return vec3(0.06, 0.055, 0.05);
            return vec3(0.1, 0.1, 0.11) * (top ? 1.2 : 1.0);
          }

          if (kind == 14.0) {
            // Table d'enchantement : obsidienne aux reflets violets et runes gravées qui luisent, piliers de
            // diamant, velours rouge brodé d'or, améthystes.
            if (role == 0.0) {
              vec3 c = vec3(0.075, 0.05, 0.11) * (0.7 + 0.6 * valueNoise(p * 0.6 + cell));
              float v = valueNoise(p * 0.35 + cell * 2.0 + kind);
              if (v > 0.72) c = mix(c, vec3(0.34, 0.17, 0.52), (v - 0.72) * 2.4);
              if (hash21(p + cell * 7.0) > 0.96) c = vec3(0.45, 0.3, 0.62);
              if (side && (y == 1.0 || y == 2.0)) c *= y == 1.0 ? 1.35 : 0.8; // chanfrein poli
              // Frise de runes sur le corps : glyphes de 3 × 3, chacun luit à son rythme.
              if (side && y >= 5.0 && y <= 7.0 && x >= 4.0 && x <= 11.0) {
                float gx = floor((x - 4.0) / 3.0), lx = mod(x - 4.0, 3.0);
                if (lx < 2.0 && hash21(vec2(gx * 3.0 + lx, y) + cell * 1.7 + kind) > 0.42) {
                  float pulse = 0.55 + 0.45 * sin(uTime * 2.2 + gx * 1.7 + cell.x * 0.9 + cell.y);
                  stationGlow = 0.35 + 0.45 * pulse;
                  return mix(vec3(0.45, 0.25, 0.85), vec3(0.85, 0.6, 1.0), pulse);
                }
              }
              return c;
            }
            if (role == 1.0) {
              // Diamant : facettes claires et sombres en biais, arêtes brillantes.
              vec3 dia = vec3(0.4, 0.86, 0.84);
              float f = mod(x + y, 4.0);
              vec3 c = dia * (f == 0.0 ? 1.3 : f == 1.0 ? 1.05 : f == 2.0 ? 0.85 : 0.7);
              if (hash21(p + cell * 3.3) > 0.9) c = vec3(0.92, 1.0, 1.0);
              if (side && (y == 3.0 || y == 9.0)) c *= 0.6;
              return c;
            }
            vec3 velvet = vec3(0.55, 0.06, 0.09), gold = vec3(0.95, 0.74, 0.28);
            if (role == 2.0) {
              vec3 c = velvet * (0.78 + 0.35 * valueNoise(p * 0.7 + cell * 4.0));
              if (top) {
                // Broderie : liseré d'or, cercle et carré tournés au centre.
                if (x == 1.0 || x == 14.0 || y == 1.0 || y == 14.0) return gold * (mod(x + y, 2.0) == 0.0 ? 1.0 : 0.75);
                vec2 q = p + 0.5 - 8.0;
                float rr = length(q), dm = abs(q.x) + abs(q.y);
                if (abs(rr - 4.8) < 0.5 || abs(dm - 4.5) < 0.5) return gold * 0.8;
                return c;
              }
              if (side && y == 10.0) return mod(x, 2.0) == 0.0 ? gold : velvet * 0.5; // frange
              return c;
            }
            if (role == 3.0) {
              // Pans de velours : bordure d'or, franges et glands en bas.
              vec3 c = velvet * (0.8 + 0.3 * valueNoise(vec2(x * 0.8, y * 0.4) + cell));
              float lx = mod(x, 16.0);
              if (lx == 5.0 || lx == 10.0) c = gold * 0.85;
              if (y == 6.0) c = mod(x, 2.0) == 0.0 ? gold : velvet * 0.45;
              if (y == 9.0) c *= 0.7;
              return c;
            }
            if (role == 4.0) {
              // Améthyste : facettes, éclat au sommet ; luit doucement.
              vec3 am = vec3(0.6, 0.35, 0.88);
              stationGlow = 0.25;
              if (top) return am * (mod(x + y, 2.0) == 0.0 ? 1.4 : 1.1);
              return am * (mod(x, 2.0) == 0.0 ? 1.1 : 0.75) * (y >= 13.0 ? 1.2 : 1.0);
            }
            return base;
          }

          if (kind == 15.0) {
            // Lumières : torche (bâton d'écorce, bague de fer, mèche goudronnée qui rougeoie), lanterne (fer
            // forgé de la couleur du bloc, vitres éclairées par une flamme qui vacille), lanterne de papier.
            if (role == 0.0) {
              vec3 c = base * (0.7 + 0.45 * hash21(vec2(floor(x * 0.5), floor(y * 0.5)) + cell * 2.1));
              if (mod(y + floor(x * 0.5), 3.0) == 0.0) c *= 0.72; // nœuds et sillons de l'écorce
              return c;
            }
            if (role == 1.0) return vec3(0.24, 0.24, 0.27) * (top ? 1.4 : mod(x, 2.0) == 0.0 ? 1.15 : 0.8);
            if (role == 2.0) {
              // Chiffon goudronné : noir, fibres, braises qui palpitent près de la flamme.
              vec3 c = vec3(0.1, 0.07, 0.05) * (0.7 + 0.6 * hash21(p + cell * 3.3));
              float e = hash21(p + cell * 7.1);
              float pulse = 0.5 + 0.5 * sin(uTime * 5.0 + e * 20.0);
              if ((top || y >= 8.0) && e > 0.82) { stationGlow = 0.5 * pulse; return mix(c, vec3(1.0, 0.38, 0.08), 0.3 + 0.5 * pulse); }
              return c;
            }
            if (role == 3.0 || role == 8.0) {
              // Fer forgé (ou cuivre) martelé, rivets, arêtes claires ; coiffes de bois de la lanterne de papier.
              vec3 c = base * (0.75 + 0.45 * valueNoise(p * 0.8 + cell * 1.9));
              if (hash21(p + cell * 5.5) > 0.93) c *= 1.6;
              if (top) c *= 1.15;
              if (bottom) c *= 0.6;
              return c;
            }
            if (role == 4.0 || role == 5.0) {
              // Vitres : la bougie et sa flamme vues au travers, halo chaud, reflet vertical.
              float rel = y - (role == 4.0 ? 1.0 : 3.0);
              float cx = abs(x + 0.5 - 8.0);
              float fl = sin(uTime * 7.0 + cell.x * 1.3 + cell.y) * sin(uTime * 4.3 + 0.7);
              if (rel <= 1.0 && cx < 1.0) return vec3(0.82, 0.76, 0.62) * (rel == 1.0 ? 1.0 : 0.8);
              bool flame = cx < 1.0 && (rel <= 4.0 || (rel == 5.0 && fl > -0.1));
              if (flame) {
                stationGlow = 1.0;
                return mix(vec3(1.0, 0.78, 0.35), base * 1.1, clamp((rel - 2.0) / 2.5, 0.0, 1.0));
              }
              float haze = 0.2 + 0.1 * (1.0 - cx / 3.0) + 0.04 * fl;
              stationGlow = 0.1 + 0.04 * fl;
              vec3 c = base * haze;
              if (x == 6.0 || x == 9.0 && rel == 5.0) c = c * 1.35 + 0.08;
              return c;
            }
            if (role == 6.0 || role == 7.0) {
              // Papier huilé tendu sur des côtes de bambou ; plus lumineux au centre, où brûle la mèche.
              float rel = y - (role == 6.0 ? 4.5 : 7.5);
              float cx = abs(x + 0.5 - 8.0);
              float fl = sin(uTime * 6.0 + cell.x + cell.y * 1.7) * 0.06;
              float k = clamp(1.0 - (cx * cx * 0.03 + rel * rel * 0.05), 0.3, 1.0);
              vec3 c = base * (0.55 + 0.6 * k + fl);
              if (mod(y, 2.0) == 0.0 && !top && !bottom) c *= 0.62; // côtes de bambou
              if (top || bottom) c *= 0.75;
              stationGlow = 0.45 + 0.45 * k + fl;
              return c;
            }
            // Gland de soie : fils serrés.
            return base * (mod(x, 2.0) == 0.0 ? 0.95 : 0.7);
          }

          if (kind == 16.0) {
            // Conduit : laiton vert-de-grisé, nacre irisée, cœur d'océan vivant.
            if (role == 0.0) {
              vec3 c = brass * 0.62 * (0.65 + 0.45 * valueNoise(p * 0.9 + cell * 1.3));
              float vg = valueNoise(p * 0.45 + cell * 3.7);
              if (vg > 0.6) c = mix(c, vec3(0.3, 0.62, 0.52), (vg - 0.6) * 2.2);
              return c;
            }
            if (role == 1.0) {
              // Nacre : reflets irisés qui glissent avec le temps.
              float h = hash21(p + cell * 2.3);
              vec3 c = vec3(0.92, 0.88, 0.84) * (0.82 + 0.25 * h);
              c += 0.12 * vec3(sin(uTime * 0.8 + x * 0.9 + y), sin(uTime * 0.8 + x * 0.9 + y + 2.1), sin(uTime * 0.8 + x * 0.9 + y + 4.2));
              return c;
            }
            // Cœur : globe bleu-vert profond, iris doré qui pulse, pupille fendue qui cligne parfois.
            vec2 q = vec2(x + 0.5 - 8.0, y + 0.5 - 8.0);
            if (top || bottom) q = p + 0.5 - 8.0;
            float r = length(q);
            float pulse = 0.5 + 0.5 * sin(uTime * 2.4 + cell.x * 0.7 + cell.y * 1.1);
            float blink = step(0.93, fract(uTime * 0.21 + hash21(cell) ));
            vec3 c = mix(vec3(0.05, 0.32, 0.42), vec3(0.2, 0.75, 0.85), 0.4 + 0.6 * pulse) * (1.2 - r * 0.15);
            stationGlow = 0.7 + 0.5 * pulse;
            if (!top && !bottom && r < 1.6) {
              c = mix(vec3(0.95, 0.72, 0.25), vec3(1.0, 0.92, 0.55), pulse);
              if (abs(q.x) < 0.6 && blink < 0.5) { c = vec3(0.02, 0.05, 0.08); stationGlow = 0.0; }
              if (blink > 0.5) c = vec3(0.12, 0.55, 0.65);
            }
            return c;
          }

          if (kind == 20.0) {
            // Ruche : hausses de cèdre (poignées creusées, joint de cire, coulures de miel), trou de vol,
            // plateau et pieds de bois grisé, toit de tôle galvanisée.
            vec3 cedar = vec3(0.62, 0.42, 0.22), grey = vec3(0.42, 0.34, 0.26);
            float grain = valueNoise(vec2(x * 0.18, y * 1.4) + cell * 2.2);
            if (role == 0.0) return grey * (0.75 + 0.4 * grain) * (top ? 1.1 : 1.0);
            if (role == 3.0) {
              vec3 c = vec3(0.6, 0.62, 0.64) * (0.8 + 0.3 * valueNoise(p * 0.6 + cell * 3.0));
              if (hash21(p + cell * 4.0) > 0.92) c *= 1.25;                // fleurs de zinc
              if (valueNoise(p * 0.4 + cell * 5.0) > 0.78) c = mix(c, vec3(0.55, 0.3, 0.14), 0.6); // rouille
              if (side && y == 13.0) c *= 0.7;
              return c;
            }
            vec3 c = cedar * (0.75 + 0.45 * grain);
            if (top || bottom) return c * 0.8;
            if (mod(y, 5.0) == 2.0) c *= 0.8;                                 // joints des planches
            if (y == 8.0 || y == 3.0) c *= 0.6;                               // joint entre les hausses
            float lx = x;
            // Coulures de miel sous le joint.
            float drip = hash21(vec2(lx, 3.0) + cell * 1.9);
            if (y < 8.0 && y >= 8.0 - floor((drip - 0.86) * 20.0) && drip > 0.86) return vec3(0.78, 0.45, 0.06) * (1.0 + 0.15 * (8.0 - y));
            bool handle = lx >= 5.0 && lx <= 10.0 && (y == 5.0 || y == 10.0);
            if (handle && (role == 1.0 || role == 4.0)) return c * 0.35;      // poignée creusée
            if (role == 2.0 && y == 3.0 && lx >= 4.0 && lx <= 11.0) return vec3(0.05, 0.035, 0.02); // trou de vol
            if (role == 2.0 && y == 4.0 && lx >= 4.0 && lx <= 11.0) return c * 0.6 + vec3(0.25, 0.15, 0.0) * hash21(p + cell); // cire au bord
            return c;
          }

          if (kind == 21.0) {
            // Pancartes et cadres : bois de l'essence (couleur du bloc), fil le long des lattes, chanfreins,
            // clous ; fer forgé ; feutre ; moulure dorée du cadre luisant.
            float grain = valueNoise(vec2(x * 0.15, y * 1.3) + cell * 1.7) * 0.6 + hash21(vec2(x * 0.25, y) + cell) * 0.4;
            if (role == 0.0 || role == 4.0) {
              vec3 c = base * (0.72 + 0.45 * grain);
              float ly = mod(y, 4.0);
              if (!top && !bottom && (ly == 0.0 || ly == 3.0)) c *= ly == 0.0 ? 0.72 : 1.12; // chanfrein de la latte
              if (!top && !bottom && ly == 1.0 && (x == 1.0 || x == 14.0)) return vec3(0.26, 0.26, 0.28) * (hash21(p + cell) > 0.5 ? 1.5 : 1.0); // clous
              if (role == 4.0) {
                if (!top && !bottom && (x <= 2.0 || x >= 13.0) && (y <= 1.0 || y >= 8.0)) return vec3(0.22, 0.22, 0.25) * (mod(x + y, 2.0) == 0.0 ? 1.4 : 1.0); // coins ferrés
                if (!top && !bottom && (y == 0.0 || y == 9.0)) c *= 0.7;
              }
              if (valueNoise(p * 0.3 + cell * 6.0) > 0.75) c *= 0.8; // usure, eau
              return c;
            }
            if (role == 1.0) {
              vec3 c = base * (0.7 + 0.45 * valueNoise(vec2(x * 1.3, y * 0.15) + cell * 2.5));
              if (top) c *= 1.1;
              if (y < 2.0) c *= 0.55 + 0.2 * y;                               // pied en terre
              return c;
            }
            if (role == 2.0 || role == 3.0) {
              vec3 iron = vec3(0.25, 0.25, 0.28) * (0.8 + 0.4 * hash21(p + cell * 3.0));
              if (role == 3.0 && mod(y, 2.0) == 0.0) iron *= 1.35;
              return top ? iron * 1.3 : iron;
            }
            // Moulure du cadre : profil en doucine, plus clair sur l'arête, ombre vers le creux.
            float e = min(min(x - 2.0, 13.0 - x), min(y - 2.0, 13.0 - y));
            if (role == 6.0) return vec3(0.32, 0.1, 0.12) * (0.75 + 0.4 * valueNoise(p * 1.3 + cell)); // feutre
            float prof = e <= 0.0 ? 0.7 : e == 1.0 ? 1.2 : 0.85;
            if (role == 7.0) {
              vec3 gold = vec3(0.95, 0.74, 0.28);
              vec3 c = gold * prof * (0.85 + 0.3 * hash21(p + cell * 2.0));
              if (mod(x + y, 3.0) == 0.0 && e == 1.0) c *= 1.25;               // perles de la moulure
              stationGlow = 0.25;
              return c;
            }
            return base * prof * (0.8 + 0.35 * grain);
          }

          // Métier à tisser.
          vec3 oakL = vec3(0.56, 0.39, 0.22);
          vec3 wool0 = vec3(0.72, 0.18, 0.16), wool1 = vec3(0.2, 0.38, 0.62), wool2 = vec3(0.92, 0.86, 0.66);
          if (role == 0.0) return top || bottom ? benchEnd(oakL, mod(p, 2.0) + 0.5, vec2(1.0), cell, 71.0) : benchWood(oakL, y, x, cell, 72.0);
          if (role == 1.0) {
            // Ensouple du haut : laine enroulée en bandes de couleur.
            float b = floor(mod(x, 16.0) / 2.0);
            vec3 c = mod(b, 3.0) == 0.0 ? wool0 : mod(b, 3.0) == 1.0 ? wool1 : wool2;
            return c * (mod(y + x, 2.0) == 0.0 ? 0.85 : 1.0) * mix(0.92, 1.08, g);
          }
          if (role == 2.0 || role == 4.0) {
            // Tissu : armure en losanges rouge, bleu et crème ; enroulé sur l'ensouple du bas.
            vec2 q = vec2(mod(x, 16.0), y);
            float dm = abs(q.x - 7.5) + abs(mod(q.y, 6.0) - 3.0);
            vec3 c = dm < 2.0 ? wool0 : dm < 3.5 ? wool2 : wool1;
            if (mod(q.x + q.y, 2.0) == 0.0) c *= 0.86;
            if (role == 2.0 && side && mod(y, 2.0) == 0.0) c *= 0.8;
            return c;
          }
          if (role == 3.0) return wool2 * (0.9 + 0.1 * hash21(vec2(x, 3.0) + cell));
          if (role == 5.0) return benchWood(oakL * 0.78, x, y, cell, 75.0) * (top ? 1.1 : 1.0);
          if (role == 6.0) {
            // Navette : bois poli effilé, bobine de laine rouge au milieu.
            vec3 c = vec3(0.62, 0.44, 0.26) * (top ? 1.2 : 1.0);
            float sx = mod(x, 16.0);
            if (sx >= 6.0 && sx <= 7.0) c = wool0 * (top ? 1.1 : 0.95);
            return c * mix(0.92, 1.08, g);
          }
          return base;
        }
        float stoneBricks(vec2 p, vec2 cell, float grain, out float mortar, out vec2 brick) {
          float row = floor(p.y / 8.0);
          float bx = p.x + mod(row + cell.y, 2.0) * 8.0;
          brick = vec2(floor(bx / 16.0) + cell.x * 2.0, row + cell.y * 2.0);
          float lx = mod(bx, 16.0), ly = mod(p.y, 8.0);
          mortar = (lx == 0.0 || ly == 0.0) ? 1.0 : 0.0;
          float bevel = (lx == 1.0 || ly == 7.0) ? 1.1 : (lx == 15.0 || ly == 1.0) ? 0.9 : 1.0;
          return mix((0.9 + 0.12 * hash21(brick)) * bevel * mix(0.94, 1.06, grain), 0.62, mortar);
        }
        // Mousse : taches vertes irrégulières (pierre moussue, briques moussues).
        float mossAmount(vec2 plane) {
          float n = valueNoise(plane * 3.0) * 0.7 + valueNoise(plane * 9.0) * 0.3;
          return smoothstep(0.52, 0.6, n);
        }
        // Planches selon l'essence : nombre de lattes, joints, veinage.
        // Terre : mottes de 2-3 pixels, grains d'humus sombres, grains de sable clairs,
        // petits cailloux gris éclairés par le haut (p.y vers le haut sur les côtés).
        // Les coordonnées de bloc sont ramenées à une petite période avant le hachage : loin de
        // l'origine, hash21 perd sa précision (float 32 bits) et dessinerait des rayures.
        vec3 dirtColor(vec3 base, vec2 p, vec2 cell) {
          vec2 sc = mod(cell, 97.0) * 1.731;
          float g = hash21(p + sc);
          float lump = hash21(floor(p / 3.0) + sc * 0.37);
          float lump2 = hash21(floor((p + 1.0) / 2.0) + sc * 0.71);
          vec3 c = base * mix(0.82, 1.1, lump) * mix(0.9, 1.07, lump2) * mix(0.94, 1.05, g);
          if (g > 0.9) c = base * vec3(0.52, 0.47, 0.45);                        // humus
          else if (g > 0.86) c = base * vec3(0.68, 0.62, 0.58);
          else if (g < 0.045) c = mix(base, vec3(0.8, 0.68, 0.5), 0.5);          // sable, argile
          // Cailloux : au plus un par carré de 4×4, 2×1 ou 2×2 pixels.
          vec2 q = floor(p / 4.0);
          vec2 lp = p - q * 4.0;
          float h = hash21(q + sc + 0.5);
          if (h > 0.9) {
            vec2 o = floor(vec2(hash21(q + sc + 1.3), hash21(q + sc + 2.9)) * 2.0);
            vec2 d = lp - o;
            float tall = step(0.96, h);
            if (d.x >= 0.0 && d.x <= 1.0 && d.y >= 0.0 && d.y <= tall) {
              vec3 stone = mix(vec3(0.5, 0.46, 0.4), vec3(0.63, 0.56, 0.46), hash21(q + sc + 4.1));
              float lit = (d.y == tall && d.x == 0.0) ? 1.28 : (d.y == 0.0 && d.x == 1.0) ? 0.72 : 1.0;
              c = stone * lit * mix(0.94, 1.06, g);
            } else if (d.x >= 0.0 && d.x <= 1.0 && d.y == -1.0) {
              c *= 0.7;                                                           // ombre sous le caillou
            }
          }
          return c;
        }
        // Terre labourée, dessus : la même terre grumeleuse que le bloc de terre, creusée de 4 sillons
        // dans l'axe x. Les bords des billons sont irréguliers (décalés par tronçons de 2-3 pixels),
        // des mottes retombent dans les sillons, le fond est plus sombre et humide ; rares brins de paille.
        vec3 farmlandTop(vec3 base, vec2 p, vec2 cell) {
          vec2 wc = mod(cell, 64.0);
          vec2 sc = wc * 1.317;
          float g = hash21(p + sc + 0.37);
          vec3 soil = dirtColor(base, p, cell);
          float gx = p.x + wc.x * 16.0;
          float band = floor(p.y / 4.0) + wc.y * 4.0;
          float off = floor(hash21(vec2(floor(gx / 3.0), band) + 1.7) * 2.0);
          float ly = mod(p.y + off, 4.0);
          float prof = ly == 0.0 ? 0.66 : ly == 1.0 ? 0.9 : ly == 2.0 ? 1.06 : 0.86;
          if (ly == 0.0 && g > 0.72) prof = 0.84;                       // motte tombée dans le sillon
          if (ly == 2.0 && g < 0.2) prof = 0.94;                        // crête émiettée
          vec3 c = soil * prof;
          if (ly == 0.0) c *= vec3(0.92, 0.9, 0.9);                     // fond humide
          // Brin de paille isolé, posé en biais sur un versant.
          if (ly <= 1.0 && hash21(p + sc + 9.1) > 0.988) c = vec3(0.74, 0.62, 0.36) * mix(0.85, 1.05, g);
          return c;
        }
        float planks(vec2 plane, vec2 p, vec2 cell, float ess, float grain) {
          float board = floor(p.y / 4.0);
          float ly = mod(p.y, 4.0);
          float seamX = mod(floor(hash21(vec2(board, cell.y) + cell.x * 3.7) * 4.0) * 4.0 + 2.0 + board * 6.0, 16.0);
          float tone = 0.9 + 0.2 * hash21(vec2(board + cell.y * 4.0, cell.x));
          float d = tone;
          if (ess == 0.0) {        // chêne : lattes larges, veinage doux, joints décalés
            d *= mix(0.92, 1.06, hash21(vec2(floor(p.x / 3.0), p.y) + cell));
            if (ly == 0.0) d *= 0.74;
            if (p.x == seamX) d *= 0.88;
          } else if (ess == 1.0) { // épicéa : lattes étroites et sombres, veines marquées
            d *= mix(0.86, 1.08, hash21(vec2(floor(p.x / 5.0), p.y) + cell));
            if (ly == 0.0) d *= 0.66;
            if (mod(p.x + board * 5.0, 16.0) == 0.0) d *= 0.85;
          } else if (ess == 2.0) { // bouleau : lisse, clair, quelques nœuds
            d = mix(0.96, 1.04, tone - 0.9 + 0.5) * mix(0.97, 1.03, grain);
            if (ly == 0.0) d *= 0.8;
            if (hash21(vec2(p.x, board) + cell * 1.3) > 0.94 && ly == 2.0) d *= 0.72;
            if (p.x == seamX) d *= 0.84;
          } else if (ess == 3.0) { // acajou : courts tronçons rectangulaires
            float seg = floor((p.x + board * 3.0) / 5.0);
            d = (0.88 + 0.22 * hash21(vec2(seg, board) + cell)) * mix(0.95, 1.05, grain);
            if (ly == 0.0) d *= 0.7;
            if (mod(p.x + board * 3.0, 5.0) == 0.0) d *= 0.9;
          } else if (ess == 4.0) { // acacia : longues veines contrastées
            float streak = step(0.72, hash21(vec2(floor(p.x / 6.0) + board * 9.0, p.y) + cell));
            d *= mix(1.0, 0.78, streak) * mix(0.95, 1.05, grain);
            if (ly == 0.0) d *= 0.7;
            if (p.x == seamX) d *= 0.86;
          } else if (ess == 5.0) { // chêne noir : contraste fort, joints profonds
            d *= mix(0.85, 1.12, hash21(vec2(floor(p.x / 2.0), p.y) + cell));
            if (ly == 0.0 || ly == 3.0) d *= ly == 0.0 ? 0.55 : 0.85;
            if (p.x == seamX) d *= 0.8;
          } else {                 // cerisier : reflets clairs le long des lattes
            d *= mix(0.95, 1.05, grain);
            if (ly == 1.0 && hash21(vec2(floor(p.x / 4.0), board) + cell) > 0.5) d *= 1.1;
            if (ly == 0.0) d *= 0.76;
            if (p.x == seamX) d *= 0.9;
          }
          return d;
        }
      `)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        // Les valeurs interpolées ne sont pas exactement entières sur tous les GPU : on arrondit.
        float bPat = floor(vBlockInfo.x + 0.5);
        float bFace = floor(vBlockInfo.y + 0.5);
        float bLight = vBlockInfo.z;
        float bVar = floor(vVariant + 0.5);
        float bEmit = 0.0;
        if (bFace > 3.5) {
          // Sprites (plantes, cultures, lianes, nénuphar) : couleur de l'atlas, pixels vides rejetés.
          vec4 s = spriteTexel(bVar, vSprite);
          if (bPat == P_FIRE) {
            // Feu : brasier pixelisé. Des langues de flammes montent en se tordant (deux bruits qui
            // défilent vers le haut, colonne par colonne), se détachent en lambeaux au sommet et
            // laissent filer des étincelles ; au pied, des braises qui palpitent. Couleurs en paliers
            // nets (pixel art) : rouge sombre au bord, orange, jaune, cœur presque blanc.
            vec2 px = floor(vSprite * 16.0);
            vec2 cellF = floor(vWorldPos.xz + 0.001);
            float seed = hash21(cellF + 0.37) * 61.0;
            float t = uTime;
            float fx = fract((px.x + 0.5) / 16.0);
            float n1 = valueNoise(vec2(px.x * 0.26 + seed, px.y * 0.2 - t * 3.3));
            float n2 = valueNoise(vec2(px.x * 0.83 - seed * 0.7, px.y * 0.43 - t * 5.6 + sin(t * 1.7 + px.x * 0.3) * 0.6));
            float n3 = valueNoise(vec2(px.x * 0.18 + seed * 1.3 + t * 0.4, t * 1.3));          // poussée de tout un pan de flammes
            float sides = pow(abs(fx - 0.5) * 2.0, 3.0) * 0.5;                                  // pointes moins hautes aux bords du plan
            float body = mix(0.7, 1.15, smoothstep(0.0, 4.0, px.y)) * (1.0 - max(0.0, px.y - 4.0) / 17.0);
            float heat = body + n1 * 0.78 + n2 * 0.34 + n3 * 0.22 - 0.62 - sides;
            vec3 tint = spriteTexel(bVar, vec2(0.5, 0.06)).rgb;
            bool soul = tint.b > tint.r;
            float spark = step(0.985, hash21(vec2(px.x, floor(px.y * 0.5 - t * 9.0)) + seed)) * step(heat, 0.08) * step(-0.35, heat);
            if (heat < 0.08 && spark < 0.5) discard;
            // Braises au pied : pixels de charbon rouge qui palpitent.
            float ember = px.y < 2.0 ? step(0.45, hash21(vec2(px.x, floor(t * 5.0 + hash21(px) * 3.0)) + seed)) : 0.0;
            float lvl = spark > 0.5 ? 4.0 : heat < 0.2 ? 0.0 : heat < 0.4 ? 1.0 : heat < 0.62 ? 2.0 : heat < 0.86 ? 3.0 : heat < 1.08 ? 4.0 : 5.0;
            vec3 r0 = soul ? vec3(0.02, 0.16, 0.32) : vec3(0.5, 0.06, 0.02);
            vec3 r1 = soul ? vec3(0.05, 0.4, 0.62) : vec3(0.86, 0.17, 0.03);
            vec3 r2 = soul ? vec3(0.14, 0.66, 0.86) : vec3(1.0, 0.4, 0.05);
            vec3 r3 = soul ? vec3(0.34, 0.86, 0.96) : vec3(1.0, 0.64, 0.12);
            vec3 r4 = soul ? vec3(0.68, 0.97, 1.0) : vec3(1.0, 0.86, 0.38);
            vec3 r5 = soul ? vec3(0.93, 1.0, 1.0) : vec3(1.0, 0.97, 0.8);
            vec3 fc = lvl < 0.5 ? r0 : lvl < 1.5 ? r1 : lvl < 2.5 ? r2 : lvl < 3.5 ? r3 : lvl < 4.5 ? r4 : r5;
            if (ember > 0.5 && lvl < 3.5) fc = soul ? vec3(0.4, 0.9, 1.0) : vec3(1.0, 0.5 + 0.25 * hash21(px + floor(t * 3.0)), 0.1);
            float flick = 0.9 + 0.1 * sin(t * 13.0 + seed) * sin(t * 7.3 + seed * 0.5);
            diffuseColor.rgb = fc * flick;
            bEmit = 0.45 + lvl * 0.17;
          } else {
          if (s.a < 0.5) discard;
          diffuseColor.rgb = mix(s.rgb, s.rgb * s.rgb, 0.4) * bLight; // un peu plus saturé : les sprites n'ont pas de grain
          }
        } else {
          if (patternHole(bPat, bVar, bFace, vWorldPos, vFaceNormal)) discard;
          // Verre teinté des rampes (railingTextures.js) : opacité 0,52 à 0,74 = voile en trame d'écran
          // ordonnée (Bayer 4 × 4 : 3, 8 ou 12 pixels d'écran sur 16 gardés) : une teinte transparente
          // régulière, sans fondu.
          if (bPat == P_NONE && bVar >= ${TEX_VARIANT}.0) {
            float va = blockTexA(bVar, blockTexDraw(vWorldPos, vFaceNormal), floor(fract(facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal)) * 16.0));
            if (va > 0.51 && va < 0.75) {
              vec2 q = mod(floor(gl_FragCoord.xy), 4.0);
              vec2 q1 = mod(q, 2.0), q2 = floor(q / 2.0);
              float bayer = (4.0 * mod(2.0 * q1.x + 3.0 * q1.y, 4.0) + mod(2.0 * q2.x + 3.0 * q2.y, 4.0)) / 16.0;
              float keep = va < 0.58 ? 0.1875 : va < 0.66 ? 0.5 : 0.75;
              if (bayer >= keep) discard;
            }
          }
          vec2 plane = facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal);
          vec2 texel = floor(plane * 16.0) / 16.0;
          vec2 cell = floor(plane);
          vec2 f = fract(plane);
          vec2 p = floor(f * 16.0);
          float grain = hash21(texel);
          float coarse = hash21(floor(plane * 4.0) / 4.0);
          vec3 col = diffuseColor.rgb;
          float detail = mix(0.9, 1.1, grain);

          float gMask = bFace < 2.5 ? glassMask(vSprite) : -1.0;
          if (gMask >= 0.0) {
            // Grande vitre (verre raccordé) : cadre sur les bords libres, reflets continus d'un bloc à l'autre.
            float kind = glassKind(p, plane, gMask, glassInner(bPat, bVar));
            vec3 g = diffuseColor.rgb;
            col = kind < 1.5 ? mix(g, vec3(1.0), 0.6)
                : kind < 2.5 ? mix(g * 1.06, vec3(1.0), 0.15)
                : kind < 3.5 ? mix(g, vec3(1.0), 0.9)
                : kind < 4.5 ? mix(g, vec3(1.0), 0.62)
                : kind < 5.5 ? mix(g, vec3(1.0), 0.25) : g * 0.9;
            detail = 1.0;
          } else if (bPat == P_NONE && bVar >= ${TEX_VARIANT}.0) {
            // Texture peinte (world/blockTextures.js) : un des 4 tirages, choisi par bloc et par face.
            col = blockTexel(bVar, blockTexDraw(vWorldPos, vFaceNormal), p);
            detail = 1.0;
          } else if (bPat == P_STONE) {
            detail *= 0.86 + 0.28 * coarse;
            detail *= 1.0 - step(0.965, hash21(texel + 7.0)) * 0.35;
          } else if (bPat == P_BEDROCK) {
            detail = mix(0.45, 1.7, hash21(floor(plane * 8.0) / 8.0));
          } else if (bPat == P_COBBLE) {
            detail = cobble(plane, cell, grain);
          } else if (bPat == P_COBBLE_MOSSY) {
            detail = cobble(plane, cell, grain);
            float m = mossAmount(plane);
            col = mix(vec3(0.48, 0.5, 0.47), vec3(0.3, 0.46, 0.18) * mix(0.85, 1.15, grain), m);
          } else if (bPat == P_DEEPSLATE) {
            detail = mix(0.8, 1.15, hash21(vec2(floor(texel.x * 4.0), texel.y))) * mix(0.95, 1.05, grain);
          } else if (bPat == P_SPECKLE) {
            detail = mix(0.72, 1.22, grain) * (0.9 + 0.2 * coarse);
          } else if (bPat == P_DIRT) {
            col = dirtColor(col, p, cell);
            detail = 1.0;
          } else if (bPat == P_GRASS) {
            float tuft = valueNoise(plane * 1.5);
            detail = mix(0.93, 1.07, grain);
            if (bFace == 2.0) {
              // Côté : la même terre que le bloc de terre, sous une frange d'herbe irrégulière.
              float edge = 1.0 - (2.0 + floor(hash21(vec2(texel.x, cell.y)) * 3.0)) / 16.0;
              if (f.y > edge) col = vec3(0.37, 0.68, 0.23) * mix(vec3(0.92, 1.0, 0.88), vec3(1.05, 1.0, 0.95), tuft);
              else { col = dirtColor(col, p, cell); detail = 1.0; if (f.y > edge - 1.0 / 16.0) col *= 0.78; }
            } else {
              col *= mix(vec3(0.92, 1.0, 0.88), vec3(1.05, 1.0, 0.95), tuft);
            }
          } else if (bPat == P_FARMLAND) {
            detail = 1.0;
            if (bFace == 0.0) col = farmlandTop(col, p, cell);
            else {
              // Côtés : terre ordinaire, couche arable plus sombre et humide en haut, au bord irrégulier.
              col = dirtColor(col, p, cell);
              float topsoil = 13.0 - floor(hash21(vec2(p.x + mod(cell.x, 64.0) * 16.0, mod(cell.y, 64.0)) + 5.0) * 2.0);
              if (bFace == 2.0 && p.y >= topsoil) col *= p.y == 15.0 ? 0.6 : 0.72;
            }
          } else if (bPat == P_SAND) {
            detail = mix(0.94, 1.06, grain) * (0.96 + 0.08 * valueNoise(plane * 3.0));
          } else if (bPat == P_SANDSTONE) {
            detail = mix(0.95, 1.05, grain);
            if (bFace == 2.0 && fract(plane.y * 4.0) < 0.14) detail *= 0.86;
          } else if (bPat == P_GRAVEL) {
            detail = mix(0.62, 1.28, hash21(floor(plane * 5.0) / 5.0 + cell)) * mix(0.92, 1.08, grain);
          } else if (bPat == P_CLAY) {
            detail = mix(0.96, 1.04, grain);
          } else if (bPat == P_ORE || bPat == P_ORE_DEEP) {
            vec3 host = bPat == P_ORE ? vec3(0.518) : vec3(0.306, 0.306, 0.341);
            float hostDetail = bPat == P_ORE ? (0.86 + 0.28 * coarse) * mix(0.9, 1.1, grain)
                                             : mix(0.8, 1.15, hash21(vec2(floor(texel.x * 4.0), texel.y)));
            // Amas de pépites sur une grille 5×5 par face.
            vec2 q = plane * 5.0;
            float nug = step(0.6, hash21(floor(q) + cell * 3.1)) * step(0.28, hash21(texel + 11.0));
            col = mix(host * hostDetail, col * mix(0.85, 1.15, grain), nug);
            detail = 1.0;
          } else if (bPat == P_LOG) {
            // Écorce en pixels du monde (continue d'un bloc à l'autre) ; bouts : cernes. Fil tourné : bûche couchée.
            float rot = mod(bVar, 2.0);
            float allBark = mod(floor(bVar / 2.0 + 0.01), 2.0);
            vec4 lw = logWood(floor(bVar / 4.0 + 0.01));
            if (bFace == 2.0 || allBark > 0.5) {
              vec2 w = mod(floor(plane * 16.0), 4096.0);
              float a = rot > 0.5 ? w.y : w.x, s = rot > 0.5 ? w.x : w.y;
              float scar;
              detail = logBark(lw.a, a, s, scar);
              // Bouleau : marques noires (couleur propre, pas un simple assombrissement du blanc).
              if (scar > 0.75) { col = vec3(0.12, 0.11, 0.1); detail = mix(0.85, 1.15, grain); }
              else if (scar > 0.25) { col = mix(col, vec3(0.22, 0.2, 0.19), 0.75); detail = mix(0.9, 1.05, grain); }
            } else {
              col = logEnd(col, lw, p, cell);
              detail = 1.0;
            }
          } else if (bPat == P_PLANKS) {
            detail = planks(plane, p, cell, bVar, grain);
          } else if (bPat == P_LEAVES) {
            detail = mix(0.72, 1.18, grain);
            if (grain > 0.92) detail *= 0.6;
          } else if (bPat == P_LAVA) {
            // Lave : roche en fusion pixelisée. Des plaques de croûte refroidie, presque noires, dérivent
            // lentement sur la lave ; entre elles, des fissures incandescentes (rouge, orange, jaune au
            // cœur). Les zones les plus chaudes fondent la croûte et forment des mares vives, striées
            // dans le sens du courant. Lave qui coule (variante = direction 1..8) : plus vive, plus
            // rapide ; lave qui tombe (variante 9) et faces latérales : la matière descend.
            vec2 q = (floor(plane * 16.0) + 0.5) / 16.0;
            float t = uTime;
            float dirI = bVar;
            vec2 flow = vec2(0.0);
            float speed = 0.05;
            if (bFace == 2.0) { flow = vec2(0.0, -1.0); speed = dirI > 8.5 ? 1.5 : 0.12; }
            else if (dirI > 0.5 && dirI < 8.5) { float a = (dirI - 1.0) * 0.7853982; flow = vec2(cos(a), sin(a)); speed = 0.5; }
            bool moving = speed > 0.3;
            vec2 uv = q - flow * t * speed;
            float heat = fbm(uv * 0.5 + vec2(t * 0.031, -t * 0.023));
            // Plaques de croûte (Voronoï, à peu près une par bloc), qui se déplacent un peu sur place.
            vec2 g = uv * 1.15;
            vec2 gi = floor(g), gf = fract(g);
            float d1 = 8.0, d2 = 8.0;
            vec2 cid = gi;
            for (int j = -1; j <= 1; j++) {
              for (int i = -1; i <= 1; i++) {
                vec2 o = vec2(float(i), float(j));
                float ha = hash21(gi + o), hb = hash21(gi + o + 17.31);
                vec2 pnt = o + 0.5 + 0.36 * vec2(sin(t * 0.33 + 6.2831 * ha), cos(t * 0.27 + 6.2831 * hb));
                float d = length(pnt - gf);
                if (d < d1) { d2 = d1; d1 = d; cid = gi + o; } else if (d < d2) d2 = d;
              }
            }
            float edge = d2 - d1;
            float plateT = heat + (hash21(cid) - 0.5) * 0.32 + 0.07 * sin(t * 0.7 + hash21(cid + 3.1) * 6.2831) + (moving ? 0.22 : 0.0);
            float crackW = 0.05 + 0.16 * smoothstep(0.38, 0.72, heat) + (moving ? 0.08 : 0.0);
            float m = edge < crackW ? 0.5 + 0.42 * (1.0 - edge / crackW) : plateT > 0.56 ? 0.22 + 0.6 * smoothstep(0.56, 0.86, plateT) : 0.0;
            // Mares vives : rides le long du courant, reflets qui scintillent.
            vec2 across = flow == vec2(0.0) ? vec2(0.7071, 0.7071) : vec2(-flow.y, flow.x);
            float ripple = sin(dot(uv, across) * 22.0 + fbm(uv * 3.0) * 6.0 - t * 1.3) * 0.5 + 0.5;
            if (m > 0.0 && edge >= crackW) m = clamp(m * (0.82 + 0.25 * ripple), 0.0, 1.0);
            float shimmer = step(0.985, hash21(floor(plane * 16.0) + floor(t * 4.0) * 0.731));
            if (m < 0.05) {
              // Croûte : roche sombre granuleuse ; ses bords rougeoient près des fissures.
              col = mix(vec3(0.11, 0.03, 0.02), vec3(0.24, 0.065, 0.03), hash21(floor(plane * 16.0) + 4.7));
              if (edge < crackW * 1.9) col = vec3(0.42, 0.07, 0.02);
              bEmit = 0.2;
            } else {
              float lv = floor(clamp(m, 0.0, 0.999) * 5.0);
              col = lv < 0.5 ? vec3(0.66, 0.09, 0.01) : lv < 1.5 ? vec3(0.92, 0.26, 0.02) : lv < 2.5 ? vec3(1.0, 0.47, 0.05)
                  : lv < 3.5 ? vec3(1.0, 0.7, 0.16) : vec3(1.0, 0.9, 0.5);
              if (shimmer > 0.5 && lv >= 2.0) col = vec3(1.0, 0.97, 0.78);
              bEmit = 0.8 + 0.32 * lv;
            }
            detail = 1.0;
          } else if (bPat == P_TABLE && bVar >= 48.0) {
            // Postes de travail en 3D (stationModels.js).
            float sKind = floor((bVar - 48.0) / 16.0 + 0.01);
            col = stationTexel(sKind, bVar - 48.0 - 16.0 * sKind, bFace, p, cell, col);
            bEmit = max(bEmit, stationGlow);
            detail = 1.0;
          } else if (bPat == P_TABLE && bVar >= 16.0) {
            // Établi en 3D (variante 16 + pièce).
            col = workbenchTexel(bVar - 16.0, bFace, p, cell, col);
            detail = 1.0;
          } else if (bPat == P_TABLE && bVar == 1.0) {
            // Table d'enchantement : livre ouvert sur le dessus, coins de diamant ; runes lumineuses sur les côtés.
            detail = mix(0.88, 1.1, grain);
            if (bFace == 0.0) {
              if ((p.x <= 1.0 || p.x >= 14.0) && (p.y <= 1.0 || p.y >= 14.0)) { col = vec3(0.36, 0.86, 0.82); detail = (p.x == 0.0 || p.x == 15.0) ? 1.0 : 1.15; }
              if (inPx(p, vec2(2.0, 4.0), vec2(13.0, 11.0))) { col = vec3(0.5, 0.11, 0.11); detail = 1.0; }
              if (inPx(p, vec2(3.0, 5.0), vec2(12.0, 10.0))) {
                col = vec3(0.92, 0.88, 0.74);
                detail = (mod(p.y, 2.0) == 0.0 && p.x != 3.0 && p.x != 12.0 && p.x != 7.0 && p.x != 8.0) ? 0.72 : 1.0;
              }
              if (inPx(p, vec2(7.0, 4.0), vec2(8.0, 11.0))) { col = vec3(0.36, 0.07, 0.07); detail = 1.0; }
            } else if (bFace == 2.0) {
              if (p.y >= 13.0) { col = vec3(0.29, 0.16, 0.54); detail = p.y == 15.0 ? 1.15 : 1.0; }
              else if (p.y == 12.0) detail = 0.6;
              float gx = floor(p.x / 4.0), lx = mod(p.x, 4.0), ly = p.y - 5.0;
              if (lx < 3.0 && ly >= 0.0 && ly <= 3.0 && hash21(vec2(gx * 4.0 + lx, ly) + cell * 1.3) > 0.5) {
                col = vec3(0.55, 0.85, 1.0);
                detail = 1.0;
                bEmit = 0.55 + 0.3 * sin(uTime * 1.7 + gx * 1.9 + cell.x);
              }
            }
          } else if (bPat == P_TABLE) {
            float plank = 0.9 + 0.2 * hash21(vec2(texel.x, floor(plane.y * 2.0)));
            if (bFace == 0.0) {
              vec2 g = fract(plane * 2.0);
              detail = plank * ((g.x < 0.08 || g.y < 0.08) ? 0.6 : 1.0);
            } else {
              detail = plank;
              if (inRect(f, vec2(0.2, 0.5), vec2(0.42, 0.85))) col = vec3(0.35);         // scie
              if (inRect(f, vec2(0.58, 0.45), vec2(0.66, 0.85))) col = vec3(0.25, 0.15, 0.07); // manche
            }
          } else if (bPat == P_FURNACE) {
            // Fourneaux. Variante : 4 × sorte (0 fourneau, 1 haut fourneau, 2 fumoir) + 2 × allumé + face avant.
            float kind = floor(bVar / 4.0 + 0.01);
            float rest = bVar - kind * 4.0;
            bool lit = rest >= 2.0;
            bool front = mod(rest, 2.0) == 1.0;
            vec3 fc;
            float glow = 0.0;
            if (kind == 1.0) {
              // Haut fourneau : pierre lisse cerclée de bandes de fer rivetées.
              detail = mix(0.9, 1.08, hash21(vec2(floor(p.x / 4.0), floor(p.y / 4.0)) + cell)) * mix(0.95, 1.05, grain);
              if (p.y == 0.0 || p.y == 15.0 || p.y == 13.0) { col = vec3(0.24, 0.25, 0.28); detail = p.y == 13.0 ? 0.85 : 1.0; }
              if ((p.y == 0.0 || p.y == 15.0) && mod(p.x, 5.0) == 2.0) { col = vec3(0.6, 0.6, 0.64); detail = 1.0; }
              if (p.x == 0.0 || p.x == 15.0) detail *= 0.8;
            } else if (kind == 2.0) {
              // Fumoir : moellons sombres sous un cadre de bois brûlé.
              detail = cobble(plane, cell, grain);
              if (p.y >= 13.0 || p.x <= 1.0 || p.x >= 14.0) {
                col = vec3(0.36, 0.24, 0.14);
                detail = (p.y == 13.0 || p.x == 1.0 || p.x == 14.0 ? 0.7 : 1.0) * mix(0.85, 1.1, hash21(vec2(p.x, floor(p.y / 3.0)) + cell));
              }
            } else {
              detail = cobble(plane, cell, grain);
            }
            if (bFace == 0.0) {
              // Dessus : cheminée au centre ; elle rougeoie quand le fourneau est allumé.
              if (inPx(p, vec2(6.0), vec2(9.0))) {
                col = vec3(0.05); detail = 1.0;
                if (lit) {
                  float fl = 0.55 + 0.45 * valueNoise(vec2(p.x * 0.7 + uTime * 2.0, p.y * 0.7 - uTime * 3.0));
                  col = kind == 2.0 ? vec3(0.35, 0.08, 0.02) * fl : vec3(0.9, 0.32, 0.04) * fl;
                  bEmit = kind == 2.0 ? 0.6 : 1.1;
                }
              } else if (inPx(p, vec2(5.0), vec2(10.0))) { col = kind == 2.0 ? vec3(0.16, 0.12, 0.1) : vec3(0.3); detail = 1.0; }
            }
            if (front) {
              // Bouche : ouverture voûtée (fourneau), grille de fer (haut fourneau), foyer bas (fumoir).
              vec2 lo = kind == 2.0 ? vec2(5.0, 2.0) : kind == 1.0 ? vec2(3.0, 2.0) : vec2(4.0, 2.0);
              vec2 hi = kind == 2.0 ? vec2(10.0, 6.0) : kind == 1.0 ? vec2(12.0, 8.0) : vec2(11.0, 7.0);
              bool arch = kind == 0.0 && p.y == hi.y && (p.x == lo.x || p.x == hi.x);
              bool mouth = inPx(p, lo, hi) && !arch;
              bool rim = !mouth && inPx(p, lo - 1.0, hi + 1.0);
              float t = uTime;
              if (rim) {
                col = kind == 1.0 ? vec3(0.2, 0.2, 0.23) : kind == 2.0 ? vec3(0.22, 0.15, 0.09) : vec3(0.4, 0.4, 0.42);
                detail = p.y == lo.y - 1.0 ? 1.15 : 0.9;
                if (lit) {
                  // Pierres du pourtour chauffées au rouge, qui vacillent avec les flammes.
                  float h = 0.55 + 0.45 * sin(t * 9.0 + p.x * 1.7) * sin(t * 5.3 + p.y);
                  col = mix(col, vec3(0.75, 0.22, 0.05), (kind == 1.0 ? 0.55 : 0.35) * h);
                  glow = 0.25 * h;
                }
              }
              // Évent au-dessus de la bouche (fourneau et haut fourneau) ; suie au-dessus du foyer (fumoir).
              if (kind != 2.0 && p.y == hi.y + 3.0 && p.x >= 5.0 && p.x <= 10.0 && mod(p.x, 2.0) == 1.0) {
                col = lit ? vec3(0.85, 0.3, 0.05) * (0.7 + 0.3 * sin(t * 4.0 + p.x)) : vec3(0.05);
                detail = 1.0; glow = lit ? 0.8 : 0.0;
              }
              if (kind == 2.0 && !mouth && !rim && p.y > hi.y + 1.0 && p.y < 13.0 && p.x > 2.0 && p.x < 13.0) detail *= mix(0.45, 1.0, (p.y - hi.y - 2.0) / 5.0);
              if (mouth) {
                detail = 1.0;
                vec2 m = p - lo;                     // pixel dans la bouche, (0, 0) en bas à gauche
                float mh = hi.y - lo.y + 1.0;
                bool bar = kind == 1.0 && mod(m.x, 2.0) == 1.0;  // barreaux de la grille
                if (!lit) {
                  // Éteint : foyer noir, cendres grises au fond, grille de fer.
                  col = vec3(0.035, 0.03, 0.03);
                  if (m.y == 0.0 && hash21(vec2(p.x, 3.0) + cell) > 0.4) col = vec3(0.32, 0.3, 0.28);
                  if (kind == 0.0 && m.y == 1.0) col = vec3(0.12);
                  if (bar) col = vec3(0.16, 0.16, 0.18);
                } else {
                  // Allumé : braises qui palpitent au fond, langues de flammes qui montent et vacillent.
                  float n1 = valueNoise(vec2(p.x * 0.7 + cell.x * 3.1, m.y * 0.55 - t * 4.2));
                  float n2 = valueNoise(vec2(p.x * 1.3 - cell.y, m.y * 0.9 - t * 6.5));
                  float power = kind == 1.0 ? 1.35 : kind == 2.0 ? 0.62 : 1.0;
                  float heat = (1.0 - m.y / mh) * 1.1 * power + n1 * 0.55 + n2 * 0.25 - 0.48;
                  vec3 back = vec3(0.22, 0.04, 0.02);
                  fc = heat < 0.15 ? back : heat < 0.32 ? vec3(0.8, 0.16, 0.03) : heat < 0.5 ? vec3(1.0, 0.42, 0.05)
                     : heat < 0.7 ? vec3(1.0, 0.66, 0.14) : heat < 0.9 ? vec3(1.0, 0.86, 0.4) : vec3(1.0, 0.97, 0.8);
                  if (m.y == 0.0) {
                    float c = hash21(vec2(p.x, floor(t * 3.0 + hash21(p + cell) * 4.0)) + cell);
                    fc = c > 0.66 ? vec3(1.0, 0.62, 0.12) : c > 0.33 ? vec3(0.85, 0.22, 0.03) : vec3(0.42, 0.07, 0.02);
                  }
                  if (kind == 1.0) {
                    // Haut fourneau : chaleur blanche derrière la grille, qui pulse.
                    float pulse = 0.85 + 0.15 * sin(t * 2.4 + p.y * 0.8);
                    fc = mix(fc, vec3(1.0, 0.9, 0.62), 0.35 * pulse * (1.0 - m.y / mh));
                  }
                  col = fc;
                  glow = heat < 0.15 ? 0.35 : 0.9 + 0.5 * clamp(heat, 0.0, 1.0);
                  if (bar) { col = mix(vec3(0.2, 0.18, 0.18), vec3(0.6, 0.18, 0.05), 0.5 + 0.3 * sin(t * 3.0)); glow = 0.3; }
                }
              }
            }
            if (glow > 0.0) bEmit = glow;
          } else if (bPat == P_CHEST) {
            float cJoin = floor(bVar / 40.0 + 0.01);
            float cRest = bVar - 40.0 * cJoin;
            float cStyle = floor(cRest / 8.0 + 0.01);
            vec4 ct = chestTexel(cStyle, cRest - 8.0 * cStyle, cJoin, bFace, p, cell, col);
            col = ct.rgb;
            detail = 1.0;
            if (ct.a > 0.0) bEmit = ct.a;
          } else if (bPat == P_SNOW) {
            // Neige : congères douces, creux légèrement bleutés, grains fins et quelques cristaux brillants.
            float drift = valueNoise(plane * 1.7 + cell * 0.31);
            float fineN = hash21(floor(plane * 8.0) / 8.0 + cell);
            col *= mix(vec3(0.74, 0.82, 0.98), vec3(1.0), smoothstep(0.15, 0.85, drift));
            detail = mix(0.95, 1.04, grain) * mix(0.95, 1.03, fineN);
            if (bFace == 2.0) {
              // Côtés : strates de neige tassée, plus marquées vers le bas du bloc.
              float layer = fract(plane.y * 4.0 + hash21(vec2(cell.x + cell.y * 7.0, 1.0)) * 0.5);
              detail *= layer < 0.12 ? 0.9 : 1.0;
              detail *= mix(0.94, 1.0, f.y);
            }
            detail += step(0.988, hash21(texel + 3.0)) * 0.35 + step(0.996, hash21(texel + 9.0)) * 0.4;
          } else if (bPat == P_BRICK && bVar == 1.0) {
            // Tuiles de toit (ardoise, jade) : colonnes de tuiles rondes, recouvrement tous les 8 pixels, vernis.
            float tx = mod(p.x, 4.0), ty = mod(p.y, 8.0);
            detail = tx == 0.0 ? 0.62 : tx == 1.0 ? 1.18 : tx == 2.0 ? 1.06 : 0.86;
            if (ty == 0.0) detail *= 0.7;
            else if (ty == 1.0) detail *= 1.12;
            detail *= mix(0.95, 1.05, grain);
          } else if (bPat == P_BRICK) {
            float row = floor(plane.y * 4.0);
            vec2 b = fract(vec2(plane.x * 2.0 + mod(row, 2.0) * 0.5, plane.y * 4.0));
            float mortar = clamp(step(b.x, 0.08) + step(b.y, 0.12), 0.0, 1.0);
            detail = mix(detail, 1.35, mortar);
            col *= mix(vec3(1.0), vec3(0.75, 0.72, 0.7), mortar);
          } else if (bPat == P_DYNAMITE && bVar > 0.5) {
            // Gros explosifs (baril de poudre, nitroglycérine, plastic, bombes) : items/explosiveTexture.js.
            vec4 ex = explosiveTexel(bVar, bFace == 0.0 ? 0.0 : bFace == 2.0 ? 2.0 : 1.0, p, grain);
            col = ex.rgb;
            detail = 1.0;
            bEmit = max(bEmit, ex.a);
          } else if (bPat == P_DYNAMITE) {
            // Dynamite : faisceau de 4 × 4 bâtons de papier rouge, deux bandes de chatterton noir ;
            // dessus et dessous, bouts des bâtons (papier roulé puis replié), mèche tressée dessus.
            // Même dessin que dynamitePixel (items/icons.js).
            float g = 0.95 + grain * 0.1;
            float lx = mod(p.x, 4.0), stick = floor(p.x / 4.0);
            if (bFace == 2.0) {
              float shade = lx == 0.0 ? 0.62 : lx == 1.0 ? 1.14 : lx == 2.0 ? 1.0 : 0.72;
              bool tape = p.y == 3.0 || p.y == 4.0 || p.y == 11.0 || p.y == 12.0;
              if (tape) {
                if (lx == 1.0 && (p.y == 4.0 || p.y == 12.0)) { col = vec3(0.26, 0.26, 0.27); detail = 1.0; }
                else { col = vec3(0.085, 0.08, 0.08); detail = shade * (p.y == 3.0 || p.y == 11.0 ? 0.85 : 1.1) * g; }
              } else {
                detail = shade * (stick == 0.0 ? 1.0 : stick == 1.0 ? 0.94 : stick == 2.0 ? 1.05 : 0.97) * g;
                if (p.y == 2.0 || p.y == 10.0) detail *= 0.78;
                if (p.y == 5.0 || p.y == 13.0) detail *= 0.9;
                if (p.y == 15.0) detail *= 1.1;
                if (p.y == 0.0) detail *= 0.68;
                if (lx == 2.0 && mod(p.y + stick * 5.0, 7.0) == 0.0) detail *= 0.86;
                if (lx == 1.0 && p.y >= 6.0 && p.y <= 9.0 && mod(stick, 2.0) == 0.0) detail *= 1.06;
              }
            } else {
              float ly = mod(p.y, 4.0);
              bool corner = (lx == 0.0 || lx == 3.0) && (ly == 0.0 || ly == 3.0);
              bool fuse = false;
              if (bFace == 0.0) {
                bool inStick = stick == 1.0 && floor(p.y / 4.0) == 2.0 && lx >= 1.0 && lx <= 2.0 && ly >= 1.0 && ly <= 2.0;
                bool trail = (p.x == 7.0 && p.y == 10.0) || (p.x == 8.0 && p.y == 10.0) || (p.x == 9.0 && p.y == 11.0)
                  || (p.x == 10.0 && p.y == 11.0) || (p.x == 11.0 && p.y == 12.0);
                fuse = inStick || trail;
              }
              if (fuse) {
                col = mod(p.x + p.y, 2.0) == 1.0 ? vec3(0.25, 0.22, 0.18) : vec3(0.13, 0.12, 0.1);
                detail = (p.x == 6.0 && p.y == 10.0) ? 1.4 : g;
              } else if (corner) {
                col = vec3(0.17, 0.05, 0.04); detail = 1.0; // creux entre les bâtons
              } else if (lx == 0.0 || lx == 3.0 || ly == 0.0 || ly == 3.0) {
                detail = (lx == 0.0 || ly == 3.0 ? 1.1 : 0.8) * g;
              } else {
                // Bout du bâton : papier replié vers le centre, un pli clair et un creux sombre.
                detail = (lx == 1.0 && ly == 2.0 ? 0.95 : lx == 2.0 && ly == 1.0 ? 0.58 : 0.76) * g;
              }
            }
          } else if (bPat == P_WOOL && bVar == 1.0) {
            // Tatami : paille tressée en rangs serrés, bordée de tissu vert sombre.
            detail = (mod(p.y, 2.0) == 0.0 ? 0.9 : 1.06) * mix(0.95, 1.05, grain) * (mod(p.x + p.y * 3.0, 7.0) == 0.0 ? 0.9 : 1.0);
            bool hem = bFace == 0.0 ? (p.x <= 1.0 || p.x >= 14.0) : p.y >= 13.0;
            if (hem) {
              col = vec3(0.16, 0.28, 0.2);
              detail = (p.x == 1.0 || p.x == 14.0 || p.y == 13.0) ? 0.8 : mix(0.95, 1.05, grain);
            }
          } else if (bPat == P_WOOL) {
            // Laine : mailles en chevrons, duvet léger.
            float knit = mod(p.x + abs(mod(p.y, 4.0) - 2.0), 4.0);
            detail = (knit < 1.0 ? 0.88 : knit > 2.5 ? 1.06 : 1.0) * mix(0.95, 1.05, grain) * (0.97 + 0.06 * coarse);
          } else if (bPat == P_POLISHED && bVar == 1.0) {
            // Marquage au sol : peinture blanche un peu usée sur le dessus, enrobé sombre sur les côtés.
            vec3 asph = vec3(0.21, 0.21, 0.23) * mix(0.8, 1.2, grain);
            if (bFace == 0.0) detail = hash21(texel + 4.4) > 0.9 ? 0.0 : mix(0.95, 1.03, grain);
            else if (bFace == 2.0 && p.y >= 14.0) detail = mix(0.92, 1.02, grain);
            else detail = 0.0;
            col = detail == 0.0 ? asph : col;
            detail = detail == 0.0 ? 1.0 : detail;
          } else if (bPat == P_POLISHED && bVar == 2.0) {
            // Paroi de papier : papier crème tendu sur un quadrillage de bois sombre.
            bool bar = p.x == 0.0 || p.x == 15.0 || p.y == 0.0 || p.y == 15.0 || p.x == 5.0 || p.x == 10.0 || p.y == 5.0 || p.y == 10.0;
            if (bar) {
              col = vec3(0.4, 0.26, 0.15);
              detail = (p.x == 0.0 || p.y == 15.0) ? 1.15 : mix(0.9, 1.05, grain);
            } else detail = mix(0.97, 1.03, grain) * (0.97 + 0.06 * valueNoise(plane * 6.0));
          } else if (bPat == P_POLISHED && bVar == 3.0) {
            // Bois laqué : laque rouge brillante, un reflet vertical, arêtes plus sombres.
            detail = mix(0.97, 1.03, grain);
            if (p.x == 3.0 || p.x == 4.0) detail *= 1.2;
            if (p.x == 0.0 || p.x == 15.0) detail *= 0.78;
            if (bFace == 0.0 && (p.y == 0.0 || p.y == 15.0)) detail *= 0.78;
          } else if (bPat == P_POLISHED && bVar == 4.0) {
            // Terre cuite émaillée : losanges concentriques vernis, coins plus clairs.
            float dd = abs(p.x - 7.5) + abs(p.y - 7.5);
            detail = mod(floor(dd / 2.5), 2.0) == 0.0 ? 1.2 : 0.72;
            if (abs(p.x - 7.5) > 5.0 && abs(p.y - 7.5) > 5.0) detail = 1.35;
            detail *= mix(0.96, 1.04, grain);
          } else if (bPat == P_POLISHED && bVar > 8.5 && bVar < 10.5) {
            // Boîte à clapet (9 ; 10 : dessus ouvert). Coque de mollusque : stries de croissance ondulées, nacre
            // irisée sur les arêtes, joint sombre du couvercle (y = 11) et lèvre claire, fermoir au milieu.
            // Dessus : couvercle bombé en anneaux concentriques autour d'un bouton ; ouvert, l'intérieur sombre
            // et nacré luit faiblement. Dessous : semelle bordée.
            float wav = p.y + floor(1.3 * sin(p.x * 0.7 + cell.x * 2.3 + cell.y * 1.1));
            if (bFace == 2.0) {
              bool lid = p.y >= 12.0;
              float band = mod(wav, 3.0);
              detail = (band == 0.0 ? 0.84 : band == 1.0 ? 1.06 : 0.98) * mix(0.95, 1.05, grain);
              if (p.x == 0.0 || p.x == 15.0) detail *= 0.72;
              if (p.y == 0.0) detail *= 0.7;
              if (p.y == 11.0) { detail = 0.42; }                                    // joint du couvercle
              if (p.y == 12.0) detail = 1.22;                                          // lèvre du couvercle
              if (p.y == 15.0) detail = 1.15;
              if (lid && (p.x == 0.0 || p.x == 15.0)) detail = 0.8;
              if ((p.x == 7.0 || p.x == 8.0) && (p.y >= 10.0 && p.y <= 13.0)) { detail = p.y == 11.0 ? 0.35 : 0.68; } // fermoir
              // Nacre : reflets irisés sur les crêtes des stries.
              if (band == 1.0 && hash21(vec2(floor(p.x / 2.0), wav) + cell) > 0.72) col = mix(col, vec3(0.86, 0.82, 0.95), 0.28);
            } else if (bFace == 0.0 && bVar > 9.5) {
              // Ouvert : bord de coque, cavité sombre et nacrée.
              bool rim = p.x < 1.0 || p.y < 1.0 || p.x > 14.0 || p.y > 14.0;
              if (rim) detail = 1.15;
              else {
                float r = max(abs(p.x - 7.5), abs(p.y - 7.5));
                col = mix(vec3(0.24, 0.16, 0.3), vec3(0.07, 0.04, 0.09), clamp(r / 6.5, 0.0, 1.0));
                detail = mix(0.92, 1.08, grain);
                if (hash21(texel + 5.1) > 0.93) { col = vec3(0.62, 0.55, 0.72); detail = 1.0; }
                bEmit = 0.12 * (1.0 - r / 7.0) * (0.8 + 0.2 * sin(uTime * 2.0));
              }
            } else {
              float r = max(abs(p.x - 7.5), abs(p.y - 7.5));
              detail = mod(floor(r), 2.0) == 0.0 ? 1.04 : 0.9;
              detail *= mix(0.95, 1.05, grain);
              if (r > 7.0) detail = 0.7;
              if (bFace == 0.0 && r < 2.0) detail = r < 1.0 ? 0.6 : 1.25;           // bouton du couvercle
              if (bFace == 1.0 && r < 6.0) detail *= 0.92;
            }
          } else if (bPat == P_POLISHED) {
            // Pierre polie : surface lisse, liseré clair en haut à gauche et sombre en bas à droite.
            detail = mix(0.97, 1.03, grain) * (0.98 + 0.04 * valueNoise(plane * 2.0));
            if (p.x == 0.0 || p.y == 15.0) detail *= 1.1;
            if (p.x == 15.0 || p.y == 0.0) detail *= 0.8;
          } else if (bPat == P_STONE_BRICKS && bVar == 1.0) {
            // Pierre sculptée : cadre en relief, carré creusé et motif central.
            bool frame = p.x <= 1.0 || p.x >= 14.0 || p.y <= 1.0 || p.y >= 14.0;
            bool inner = p.x >= 4.0 && p.x <= 11.0 && p.y >= 4.0 && p.y <= 11.0;
            bool core = p.x >= 6.0 && p.x <= 9.0 && p.y >= 6.0 && p.y <= 9.0;
            detail = frame ? ((p.x == 0.0 || p.y == 15.0) ? 1.2 : 0.95) : core ? 1.15 : inner ? 0.72 : 1.02;
            detail *= mix(0.95, 1.05, grain);
          } else if (bPat == P_STONE_BRICKS || bPat == P_STONE_BRICKS_MOSSY || bPat == P_STONE_BRICKS_CRACKED) {
            float mortar; vec2 brick;
            detail = stoneBricks(p, cell, grain, mortar, brick);
            if (bPat == P_STONE_BRICKS_MOSSY) {
              float m = max(mossAmount(plane), mortar * step(0.4, valueNoise(plane * 4.0)));
              col = mix(col, vec3(0.3, 0.47, 0.18) * mix(0.85, 1.15, grain), m * 0.9);
            }
            if (bPat == P_STONE_BRICKS_CRACKED) {
              // Fissures : un chemin d'un pixel qui serpente dans certaines briques.
              float line = abs(p.x - (8.0 + floor(4.0 * sin(p.y * 0.9 + hash21(cell) * 6.0))));
              if (line < 0.5 && hash21(brick + 2.3) > 0.35) detail *= 0.5;
              if (hash21(texel + 5.1) > 0.97) detail *= 0.7;
            }
          } else if (bPat == P_OBSIDIAN && bVar == 1.0) {
            // Ancre de retour : obsidienne cerclée, cœur lumineux (anneau sur le dessus, fentes sur les côtés).
            detail = mix(0.82, 1.15, grain);
            bool rim = p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0;
            if (rim) detail *= 0.7;
            float pulse = 0.75 + 0.25 * sin(uTime * 2.2 + cell.x + cell.y);
            vec3 glow = vec3(0.95, 0.55, 1.0);
            if (bFace == 0.0) {
              float d = length(p - 7.5);
              if (d > 3.2 && d < 5.4) { col = mix(glow * 0.75, glow, grain); detail = 1.0; bEmit = 0.8 * pulse; }
              else if (d <= 1.6) { col = vec3(0.98, 0.85, 1.0); detail = 1.0; bEmit = pulse; }
            } else if (bFace == 2.0 && (p.x == 3.0 || p.x == 4.0 || p.x == 11.0 || p.x == 12.0) && p.y >= 4.0 && p.y <= 11.0) {
              col = mix(glow * 0.7, glow, grain); detail = 1.0; bEmit = 0.7 * pulse;
            }
          } else if (bPat == P_OBSIDIAN) {
            // Obsidienne : noir violacé, éclats vitreux plus clairs.
            float shard = step(0.82, hash21(floor(plane * 6.0 + vec2(p.y * 0.0, 0.0)) / 6.0 + cell));
            col = mix(col, vec3(0.32, 0.2, 0.45), shard * step(0.4, grain));
            detail = mix(0.85, 1.15, grain);
            if (hash21(texel + 13.0) > 0.985) col = vec3(0.6, 0.5, 0.8);
          } else if (bPat == P_MAGMA) {
            // Magma : croûte sombre en plaques, fissures incandescentes qui pulsent.
            vec2 q = plane * 3.0;
            vec2 g = fract(q + vec2(hash21(floor(q)) * 0.3, 0.0));
            float edge = min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y));
            float glow = (1.0 - smoothstep(0.04, 0.12, edge)) * (0.75 + 0.25 * sin(uTime * 2.0 + hash21(floor(q)) * 6.28));
            col = mix(col * mix(0.7, 1.0, grain), vec3(1.0, 0.45, 0.08), glow);
            bEmit = glow * 1.3;
            detail = 1.0;
          } else if (bPat == P_ICE) {
            // Glace : bleu clair, givre en surface et longues fissures blanches obliques.
            float frost = valueNoise(plane * 2.5) * 0.5 + 0.5 * valueNoise(plane * 7.0);
            col = mix(col * 0.9, col * 1.15 + 0.05, frost);
            float crack = abs(fract((p.x + p.y * 0.6 + hash21(cell) * 16.0) / 11.0) - 0.5);
            if (crack < 0.04) col = mix(col, vec3(0.92, 0.96, 1.0), 0.75);
            if (p.x == 0.0 || p.y == 15.0) col *= 1.08;
            detail = mix(0.97, 1.03, grain);
          } else if (bPat == P_DRIPSTONE) {
            // Concrétion : bandes verticales ondulées.
            float band = sin(p.x * 1.1 + sin(p.y * 0.5 + cell.x) * 1.5 + cell.y * 3.0);
            detail = (0.9 + 0.12 * band) * mix(0.93, 1.07, grain);
          } else if (bPat == P_GLOWSTONE && bVar == 1.0) {
            // Lanterne de ville / phare : cadre de fer, croisillons, quatre vitres lumineuses.
            bool frame = p.x <= 1.0 || p.x >= 14.0 || p.y <= 1.0 || p.y >= 14.0;
            bool bar = p.x == 7.0 || p.x == 8.0 || p.y == 7.0 || p.y == 8.0;
            if (frame || bar) {
              col = vec3(0.17, 0.18, 0.2);
              detail = (p.x == 0.0 || p.y == 15.0) ? 1.35 : mix(0.9, 1.1, grain);
            } else {
              vec2 q = mod(p, 8.0) - 4.5;
              col = mix(col * 0.82, vec3(1.0, 0.98, 0.9), clamp(1.0 - length(q) / 3.6, 0.0, 1.0));
              detail = 1.0;
              bEmit = 0.85;
            }
          } else if (bPat == P_GLOWSTONE) {
            // Pierre lumineuse : cristaux clairs et éclats sombres, émissive.
            float c = hash21(floor(plane * 5.0) / 5.0 + cell);
            col = mix(col * 0.6, mix(col, vec3(1.0, 0.95, 0.75), 0.5), smoothstep(0.25, 0.75, c));
            if (grain > 0.9) col = vec3(1.0, 0.98, 0.85);
            bEmit = 0.65;
            detail = 1.0;
          } else if (bPat == P_BOOKSHELF) {
            detail = planks(plane, p, cell, 0.0, grain);
            col = vec3(0.72, 0.58, 0.37);
            if (bFace == 2.0) {
              // Deux étagères de livres entre trois planches.
              bool shelf = p.y <= 1.0 || p.y >= 14.0 || (p.y >= 7.0 && p.y <= 8.0);
              if (!shelf) {
                float row = p.y > 8.0 ? 1.0 : 0.0;
                float slot = floor((p.x + row * 2.0) / 2.0);
                float h = hash21(vec2(slot, row) + cell * 1.7);
                float top = row == 1.0 ? 13.0 - floor(h * 2.5) : 6.0 - floor(h * 2.5);
                if (p.y > top) col = vec3(0.16, 0.1, 0.06);
                else {
                  col = bookColor(h);
                  detail = (mod(p.x + row * 2.0, 2.0) == 1.0 ? 0.82 : 1.0) * mix(0.95, 1.05, grain);
                  if (p.y == top - 1.0 || p.y == (row == 1.0 ? 10.0 : 3.0)) detail *= 1.25; // filets dorés
                }
              } else detail *= p.y == 1.0 || p.y == 8.0 || p.y == 15.0 ? 1.08 : 0.82;
            }
          } else if (bPat == P_LADDER) {
            bool rail = p.x == 2.0 || p.x == 3.0 || p.x == 12.0 || p.x == 13.0;
            detail = rail ? (p.x == 2.0 || p.x == 12.0 ? 1.08 : 0.85) : (mod(p.y, 4.0) == 2.0 ? 1.0 : 0.9);
            detail *= mix(0.93, 1.07, grain);
          } else if (bPat == P_DOOR) {
            float ess = floor(bVar / 4.0 + 0.01);
            float part = bVar - 4.0 * ess;
            if (part == 2.0) {
              detail = planks(plane, p, cell, ess, grain);
            } else {
              // Cadre de 2 pixels, panneaux de lattes verticales, ferrures.
              bool frame = p.x <= 1.0 || p.x >= 14.0 || (part == 3.0 ? (p.y <= 1.0 || p.y >= 14.0) : (part == 0.0 ? p.y <= 1.0 : p.y >= 14.0));
              if (part == 0.0 && (p.y == 9.0 || p.y == 10.0)) frame = true;
              if (part == 1.0 && (p.y == 2.0 || p.y == 3.0)) frame = true;
              if (frame) detail = (p.x == 0.0 || p.y == 15.0 ? 1.1 : 0.95) * mix(0.94, 1.06, grain);
              else {
                float slat = floor((p.x - 2.0) / 3.0);
                detail = (0.82 + 0.14 * hash21(vec2(slat, ess) + cell)) * (mod(p.x - 2.0, 3.0) == 0.0 ? 0.8 : 1.0);
              }
              if (ess == 1.0 || ess == 5.0) {
                // Épicéa et chêne noir : clous et ferrures sombres.
                if ((p.y == 4.0 || p.y == 12.0) && part != 3.0) detail *= 0.55;
              }
              if (part == 0.0 && (p.x == 12.0 || p.x == 3.0) && p.y >= 11.0 && p.y <= 12.0) { col = vec3(0.3); detail = 1.0; }
            }
          } else if (bPat == P_GLASS && bVar > 39.5) {
            // Balise : cœur de cristal (10 pixels) où brûle l'étoile de la Fournaise. Liseré de facettes sarcelle
            // au bord, dégradé cyan qui blanchit vers le centre, étoile à quatre branches blanche qui respire,
            // reflets en diagonale et éclats qui scintillent au hasard.
            float dx = p.x - 7.5, dy = p.y - 7.5;
            float ring = max(abs(dx), abs(dy));                                   // 0,5 (centre) à 4,5 (bord)
            float pulse = 0.82 + 0.18 * sin(uTime * 2.2 + cell.x * 0.7 + cell.y * 1.3);
            vec3 rim = vec3(0.07, 0.36, 0.42), mid = vec3(0.18, 0.7, 0.78), hot = vec3(0.55, 0.95, 0.98);
            col = ring > 4.0 ? rim : mix(hot, mid, clamp((ring - 0.5) / 3.5, 0.0, 1.0));
            detail = ring > 4.0 ? (mod(p.x + p.y, 2.0) == 0.0 ? 0.85 : 1.0) : mix(0.94, 1.06, grain);
            bEmit = ring > 4.0 ? 0.12 : 0.22 + 0.18 * (1.0 - ring / 4.5);
            bool arm = (abs(dx) < 1.0 && abs(dy) < 3.6) || (abs(dy) < 1.0 && abs(dx) < 3.6);
            bool diag = abs(abs(dx) - abs(dy)) < 0.1 && ring < 2.1;
            if (arm || diag) {
              float k = 1.0 - (ring - 0.5) / 4.0;
              col = mix(vec3(0.62, 0.98, 1.0), vec3(1.0, 1.0, 0.92), k);
              detail = 1.0;
              bEmit = (0.55 + 0.5 * k) * pulse;
            }
            if (ring < 1.0) { col = vec3(1.0, 0.98, 0.88); bEmit = 1.2 * pulse; }
            // Reflet : une diagonale claire sur le cristal, et quelques éclats qui s'allument tour à tour.
            if (ring > 1.0 && ring < 4.0 && abs(dx + dy - 3.0) < 0.6) detail *= 1.12;
            if (ring > 1.0 && ring < 4.0 && hash21(texel + floor(uTime * 2.0) * 0.17 + vec2(bFace)) > 0.93) { col = vec3(1.0); detail = 1.0; bEmit = 1.2; }
          } else if (bPat == P_GLASS) {
            // Pixels restants du verre : cadre et reflets ; chants des vitres pleins.
            col = mix(col, vec3(1.0), 0.35);
            detail = bVar > 0.5 ? 0.9 : (p.x == 0.0 || p.y == 15.0 ? 1.1 : 1.0);
          } else if (bPat == P_METAL && bVar > 15.5) {
            // Rampe de fer (16 fût, 17 manchon, 18 platine, 19 boulon, 20 bouchon). Le fût est un tube
            // d'acier poli de 4 pixels : chaque colonne de pixels prend la normale d'un cylindre virtuel,
            // d'où un reflet net qui suit le regard (il glisse d'une face à l'autre quand on tourne
            // autour) et des bords assombris ; stries de brossage verticales, rayures fines, poli plus
            // clair là où les mains frottent. Dessus et dessous : la tranche du tube creux.
            vec3 vd = normalize(cameraPosition - vWorldPos);
            vec3 nn = vFaceNormal;
            vec3 tg = abs(nn.x) > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
            float part = bVar - 16.0;
            if (part < 0.5 || part > 3.5) {
              if (bFace == 2.0) {
                float w = part < 0.5 ? 4.0 : 3.0;
                float lo = part < 0.5 ? 6.0 : 6.5;
                float u = clamp((f.x * 16.0 - lo) / w, 0.0, 1.0);
                u = (floor(u * w) + 0.5) / w;                        // un pixel = une facette
                float a = (u - 0.5) * 2.6;
                vec3 cn = normalize(nn * cos(a) + tg * sin(a));
                vec3 vh = normalize(vec3(vd.x, 0.0, vd.z) + 1e-4);
                float facing = max(dot(cn, vh), 0.0);
                float spec = pow(facing, 18.0);
                // Reflets de l'environnement : bandes claires et sombres selon l'azimut du rayon réfléchi
                // (fixes dans le monde, elles glissent sur le tube quand on se déplace).
                vec3 rr = reflect(-vh, cn);
                float az = atan(rr.z, rr.x);
                float env = 0.55 + 0.28 * sin(az * 2.0 + 0.7) + 0.17 * sin(az * 5.0 + 2.0);
                float edge = pow(facing, 0.7);
                float brush = hash21(vec2(p.x + cell.x * 16.0, floor(plane.y * 16.0 / 5.0) + p.x * 3.0));
                float scratch = step(0.975, hash21(texel + 3.1)) * 0.2;
                detail = (0.38 + 0.62 * env) * (0.42 + 0.58 * edge) * mix(0.94, 1.06, brush) * 1.25 - scratch;
                col = mix(col, vec3(0.72, 0.8, 0.95), 0.3 * (1.0 - edge));            // le ciel au bord (Fresnel)
                col = mix(col, vec3(1.0, 0.99, 0.96), spec * 0.9);
                detail += spec * 0.75;
                // Poli des mains : à mi-hauteur de chaque segment, l'acier est plus clair.
                detail *= 1.0 + 0.08 * (1.0 - abs(f.y - 0.55) * 2.0);
              } else {
                float r = max(abs(p.x - 7.5), abs(p.y - 7.5));
                detail = r < 1.0 ? 0.25 : mix(1.05, 1.2, grain); // tube creux
              }
            } else if (part < 1.5) {
              // Manchon d'accouplement : acier plus sombre, deux gorges usinées, un boulon six pans.
              bool groove = mod(p.y, 2.0) == 0.0;
              detail = mix(0.86, 0.96, grain) * (groove ? 0.74 : 1.0);
              if (bFace == 2.0 && (p.x == 7.0 || p.x == 8.0) && !groove) detail = p.x == 7.0 ? 1.3 : 1.0;
              if (bFace != 2.0) detail = mix(0.9, 1.05, grain);
            } else if (part < 2.5) {
              // Platine en tôle larmée : losanges en relief, alternés d'un carreau à l'autre.
              if (bFace == 0.0 || bFace == 1.0) {
                vec2 q = mod(p, 4.0);
                bool alt = mod(floor(p.x / 4.0) + floor(p.y / 4.0), 2.0) < 0.5;
                bool bump = alt ? (q.x == q.y && q.x >= 1.0) : (q.x + q.y == 3.0 && q.x >= 1.0 && q.x <= 2.0);
                detail = bump ? 1.22 : mix(0.78, 0.88, grain);
                if (p.x <= 2.0 || p.y <= 2.0 || p.x >= 13.0 || p.y >= 13.0) detail *= 0.92;
              } else detail = mix(0.62, 0.72, grain);
            } else {
              // Boulon : tête claire, fente sombre.
              detail = bFace == 0.0 ? 1.3 : 0.85;
            }
          } else if (bPat == P_METAL) {
            if (bVar == 4.0) {
              // Alambic : cuve de cuivre rivetée, hublot de verre sur les côtés, couvercle rond dessus.
              bool rim = p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0;
              detail = rim ? 0.7 : (0.92 + 0.14 * sin(p.y * 0.9 + p.x * 0.2)) * mix(0.95, 1.05, grain);
              if ((p.x == 1.0 || p.x == 14.0) && mod(p.y, 4.0) == 2.0) detail = 1.3;
              float d = length(p - vec2(7.5, 8.0));
              if (bFace == 2.0) {
                if (d < 3.6) { col = vec3(0.32, 0.55, 0.52) * (d < 2.2 && p.x < 7.0 && p.y > 8.0 ? 1.6 : 1.0); detail = 1.0; bEmit = 0.15; }
                else if (d < 4.6) { col = vec3(0.45, 0.32, 0.16); detail = 1.0; }
              } else if (bFace == 0.0) {
                if (d < 2.0) { col = vec3(0.3, 0.2, 0.1); detail = 1.0; }
                else if (d < 5.0) detail *= 1.15;
                else if (d < 6.0) detail *= 0.7;
              }
            } else if (bVar > 0.5) {
              // Barreaux (1) et leur chant (2) : métal arrondi.
              float r = mod(p.x, 4.0);
              detail = bVar < 1.5 ? (r == 1.0 ? 1.15 : 0.85) : mix(0.9, 1.05, grain);
            } else {
              // Blocs de ressources : plaque biseautée, reflets diagonaux et rivets aux coins.
              bool rim = p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0;
              detail = rim ? ((p.x == 0.0 || p.y == 15.0) ? 1.18 : 0.72) : 1.0;
              float diag = mod(p.x + p.y, 7.0);
              if (!rim && diag < 1.0) detail *= 1.12;
              if (inPx(p, vec2(2.0), vec2(13.0)) && (p.x == 2.0 || p.x == 13.0) && (p.y == 2.0 || p.y == 13.0)) detail *= 0.7;
              if (!rim && (p.x == 1.0 || p.y == 14.0)) detail *= 1.06;
              detail *= mix(0.96, 1.04, grain);
            }
          } else if (bPat == P_BED) {
            // Lit : couverture avec un ourlet et un liseré, draps et oreiller unis.
            detail = mix(0.95, 1.04, grain);
            if (bFace == 0.0 && mod(p.y + p.x * 0.0, 8.0) == 0.0) detail *= 0.88;
            if (bFace == 2.0 && p.y == 9.0) detail *= 0.82;
          } else if (bPat == P_CACTUS && bVar == 1.0) {
            // Bambou : tige lisse, un nœud par bloc (anneau sombre puis bourrelet clair) ; dessus creux.
            if (bFace == 2.0) {
              detail = (p.x == 5.0 || p.x == 10.0) ? 0.82 : p.x == 7.0 ? 1.12 : 1.0;
              if (p.y == 0.0) detail = 0.62;
              else if (p.y == 1.0) { col = mix(col, vec3(0.8, 0.82, 0.48), 0.5); detail = 1.15; }
            } else {
              float d = max(abs(p.x - 7.5), abs(p.y - 7.5));
              detail = d < 1.6 ? 0.5 : 1.12;
            }
            detail *= mix(0.95, 1.05, grain);
          } else if (bPat == P_CACTUS) {
            // Cactus : côtes verticales, épines claires ; dessus en étoile.
            if (bFace == 2.0) {
              float rib = mod(p.x, 4.0);
              detail = rib == 0.0 ? 0.75 : rib == 2.0 ? 1.12 : 1.0;
              if (rib == 0.0 && mod(p.y + floor(p.x / 4.0) * 2.0, 5.0) == 0.0) { col = vec3(0.92, 0.9, 0.7); detail = 1.0; }
            } else {
              float d = length(f - 0.5);
              detail = d < 0.12 ? 1.25 : (mod(floor(atan(f.y - 0.5, f.x - 0.5) * 2.55), 2.0) == 0.0 ? 1.0 : 0.88);
            }
            detail *= mix(0.95, 1.05, grain);
          } else if (bPat == P_PUMPKIN) {
            // Citrouille : côtes verticales ; dessus avec la tige.
            if (bFace == 2.0) {
              float rib = mod(p.x, 4.0);
              detail = (rib == 0.0 ? 0.72 : rib == 2.0 ? 1.08 : 1.0) * mix(0.95, 1.05, grain);
              if (p.y == 15.0 || p.y == 0.0) detail *= 0.85;
            } else {
              detail = (0.9 + 0.1 * sin(length(f - 0.5) * 30.0)) * mix(0.95, 1.05, grain);
              if (bFace == 0.0 && inPx(p, vec2(7.0), vec2(8.0))) col = vec3(0.35, 0.28, 0.12);
            }
            // Citrouille sculptée (variante 1) et citrouille-lanterne (2) : yeux triangulaires et bouche dentée.
            if (bFace == 2.0 && bVar > 0.5) {
              bool eyeL = p.y >= 9.0 && p.y <= 11.0 && p.x >= 3.0 + (11.0 - p.y) && p.x <= 6.0 - (11.0 - p.y) + 1.0;
              bool eyeR = p.y >= 9.0 && p.y <= 11.0 && p.x >= 9.0 + (11.0 - p.y) && p.x <= 12.0 - (11.0 - p.y) + 1.0;
              bool mouth = p.y >= 4.0 && p.y <= 6.0 && p.x >= 3.0 && p.x <= 12.0
                && !(p.y == 6.0 && (p.x == 5.0 || p.x == 10.0)) && !(p.y == 4.0 && (p.x == 7.0 || p.x == 8.0));
              if (eyeL || eyeR || mouth) {
                if (bVar > 1.5) { col = mix(vec3(1.0, 0.62, 0.12), vec3(1.0, 0.86, 0.4), grain); bEmit = 1.4; }
                else col = vec3(0.13, 0.07, 0.02);
                detail = 1.0;
              }
            }
          } else if (bPat == P_MELON) {
            // Pastèque : rayures vertes claires et foncées ; dessus en cercles.
            if (bFace == 2.0) {
              float s = mod(p.x + floor(sin(p.y * 0.8 + cell.x) * 1.2), 5.0);
              col = s < 2.0 ? col * 1.25 + vec3(0.05, 0.08, 0.0) : col * 0.9;
            } else {
              col *= 0.9 + 0.2 * step(0.5, fract(length(f - 0.5) * 5.0));
            }
            detail = mix(0.93, 1.07, grain);
          } else if (bPat == P_HAY) {
            // Variante = axe tourné (0/1) + 2 × style : 0 foin, 1 pilier (os, opaline), 2 composteur.
            float hayStyle = floor(bVar / 2.0 + 0.01);
            float ax = bVar - 2.0 * hayStyle;
            float along = ax == 1.0 ? p.y : p.x;
            float across = ax == 1.0 ? p.x : p.y;
            bool frame = p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0;
            if (hayStyle >= 3.0) {
              // Tonneau (mesher.js : style 3 douelles et fond, 4 fond avant avec la bonde ; ax = douelles
              // tournées). Côtés : douelles de 4 pixels bombées (plus sombres vers les bords de la face),
              // joints sombres, veinage ; cercles de fer rivetés, larges près des fonds, fins au quart.
              // Fonds : planches du fond dans un cercle, rainure, couronne des bouts de douelles.
              float sv = ax == 1.0 ? p.y : p.x;
              float hv = ax == 1.0 ? p.x : p.y;
              if (bFace == 2.0) {
                float stave = floor(sv / 4.0), ls = mod(sv, 4.0);
                float curve = 0.8 + 0.28 * sin(3.14159 * (sv + 0.5) / 16.0);
                float tone = 0.86 + 0.22 * hash21(vec2(stave, cell.x * 3.0 + cell.y));
                float streak = mix(0.92, 1.08, hash21(vec2(sv, floor((hv + stave * 3.0) / 5.0)) + cell));
                detail = curve * tone * streak * mix(0.96, 1.04, grain);
                if (ls == 0.0) detail *= 0.55;
                else if (ls == 1.0) detail *= 1.08;
                if (hash21(vec2(sv, hv) + cell * 2.3) > 0.985) detail *= 0.65; // nœud
                if (hv == 0.0 || hv == 15.0) detail *= 0.72;
                bool hoop = hv == 1.0 || hv == 2.0 || hv == 13.0 || hv == 14.0 || hv == 5.0 || hv == 10.0;
                if (hoop) {
                  col = vec3(0.25, 0.25, 0.27);
                  detail = curve * (hv == 1.0 || hv == 13.0 || hv == 5.0 ? 1.28 : hv == 10.0 ? 0.95 : 0.82) * mix(0.9, 1.1, grain);
                  if ((hv == 2.0 || hv == 14.0) && ls == 2.0) { col = vec3(0.62, 0.62, 0.66); detail = curve; }
                  if (hash21(vec2(sv, hv) + cell * 1.7) > 0.86) col = mix(col, vec3(0.45, 0.24, 0.12), 0.6); // rouille
                }
              } else {
                vec2 q = p + 0.5 - 8.0;
                float d = length(q);
                if (d > 6.2) {
                  float seg = floor((atan(q.y, q.x) + 3.14159) / 6.28318 * 18.0);
                  float edgeA = fract((atan(q.y, q.x) + 3.14159) / 6.28318 * 18.0);
                  detail = (0.74 + 0.22 * hash21(vec2(seg, cell.x + cell.y))) * mix(0.9, 1.1, grain);
                  if (edgeA < 0.12) detail *= 0.55;
                  if (d > 8.2) detail *= 0.8;
                } else if (d > 5.3) {
                  detail = 0.46 * mix(0.9, 1.1, grain);
                } else {
                  float bx = p.x - 1.0;
                  float board = floor(bx / 4.0);
                  detail = (0.92 + 0.18 * hash21(vec2(board, cell.y + cell.x * 5.0))) * mix(0.9, 1.08, hash21(vec2(board, floor(p.y / 3.0)) + cell));
                  if (mod(bx, 4.0) == 0.0) detail *= 0.6;
                  detail *= 1.0 - 0.18 * smoothstep(3.5, 5.3, d); // le fond s'enfonce sous la couronne
                  if (hayStyle == 4.0) {
                    // Bonde : bouchon de bois cerclé, et deux clous.
                    float b = length(p + 0.5 - vec2(8.0, 11.5));
                    if (b < 1.6) { col = vec3(0.42, 0.28, 0.15); detail = mix(0.9, 1.1, grain); }
                    else if (b < 2.3) detail = 0.5;
                    if ((p.x == 4.0 || p.x == 11.0) && p.y == 5.0) { col = vec3(0.55, 0.55, 0.58); detail = 1.0; }
                  }
                }
              }
            } else if (hayStyle == 2.0) {
              // Composteur : caisse de lattes verticales disjointes, deux traverses ; compost sombre dessus.
              if (bFace == 2.0) {
                detail = (0.88 + 0.22 * hash21(vec2(floor(p.x / 4.0), cell.x + cell.y))) * mix(0.94, 1.06, grain);
                if (mod(p.x, 4.0) == 0.0) detail = 0.38;
                if (p.y == 2.0 || p.y == 13.0) detail = 0.95 * mix(0.95, 1.05, grain);
                if (p.y == 1.0 || p.y == 12.0) detail = 0.62;
                if (frame) detail = 0.6;
              } else if (bFace == 0.0 && !(p.x <= 1.0 || p.y <= 1.0 || p.x >= 14.0 || p.y >= 14.0)) {
                col = mix(vec3(0.2, 0.13, 0.07), vec3(0.34, 0.23, 0.12), grain);
                if (hash21(texel + 6.6) > 0.88) col = vec3(0.3, 0.42, 0.15);
                detail = 1.0;
              } else detail = frame ? 0.6 : mix(0.9, 1.08, grain);
            } else if (hayStyle == 1.0) {
              // Pilier : cannelures dans le sens de l'axe, bagues aux deux bouts ; bouts à cercles concentriques.
              if (bFace == 2.0) {
                float r = mod(along, 4.0);
                detail = r == 0.0 ? 0.74 : r == 1.0 ? 1.12 : 1.0;
                if (across <= 1.0 || across >= 14.0) detail = (across == 0.0 || across == 15.0) ? 0.8 : 1.12;
              } else {
                float d = max(abs(p.x - 7.5), abs(p.y - 7.5));
                detail = d > 6.6 ? 0.8 : d > 5.6 ? 1.12 : 0.94 + 0.1 * sin(length(f - 0.5) * 30.0);
              }
              detail *= mix(0.95, 1.05, grain);
            } else if (bFace == 2.0) {
              detail = 0.86 + 0.24 * hash21(vec2(along, cell.x + cell.y));
              if (across == 3.0 || across == 4.0 || across == 11.0 || across == 12.0) { col = vec3(0.55, 0.22, 0.15); detail = across == 3.0 || across == 11.0 ? 1.1 : 0.9; }
            } else {
              detail = mix(0.7, 1.15, grain);
              if (p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0) detail *= 0.85;
            }
          } else if (bPat == P_PORTAL && bFace == 0.0 && bVar > 0.5) {
            // Portail des Abysses (style 1) : un tourbillon vu d'en haut. Eau sombre aspirée en spirale
            // (domaine qui tourne d'autant plus vite qu'on va vers le fond), bandes d'écume carrées qui
            // filent, gouffre presque noir au cœur des remous, points de bioluminescence qui dérivent.
            vec2 q = texel * 0.8;
            float t = uTime;
            float ang = t * 0.6;
            mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
            vec2 w = rot * q;
            float n = fbm(w * 0.9 + vec2(sin(t * 0.7 + q.y), cos(t * 0.5 + q.x)) * 0.6);
            float n2 = fbm(rot * rot * q * 1.7 - t * 0.2 + 5.3);
            float swirl = sin((n * 9.0 + n2 * 4.0) - t * 3.2) * 0.5 + 0.5;
            vec3 deep = vec3(0.005, 0.03, 0.06), sea = vec3(0.04, 0.24, 0.32), teal = vec3(0.16, 0.62, 0.62);
            col = mix(deep, sea, smoothstep(0.25, 0.7, n));
            col = mix(col, teal, smoothstep(0.62, 0.95, swirl) * 0.7);
            if (swirl > 0.9 && n2 > 0.5) col = mix(col, vec3(0.86, 0.98, 1.0), 0.8);            // écume
            if (n < 0.3) col *= 0.45 + n;                                                            // le gouffre
            float sp = hash21(floor(texel * 16.0 + vec2(t * 2.3, -t * 1.7)));
            if (sp > 0.992) col = mix(col, vec3(0.37, 1.0, 0.9), 0.6 + 0.4 * sin(t * 6.0 + sp * 50.0)); // bioluminescence
            bEmit = 0.95;
            detail = 1.0;
          } else if (bPat == P_PORTAL && bFace == 0.0) {
            // Portail au sol de Ιωάννα : un ciel de nuit vu d'en haut, comme un puits ouvert sur les étoiles.
            // Nébuleuse rose et lilas qui tourne lentement, trois couches d'étoiles carrées qui dérivent à des
            // vitesses différentes (parallaxe), certaines scintillent ; tout reste en pixels de 1/16.
            vec2 q = texel * 0.9;
            float t = uTime;
            vec3 pc = diffuseColor.rgb;
            float ang = t * 0.08;
            mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
            float neb = fbm(rot * q * 0.6 + vec2(t * 0.05, -t * 0.03));
            float neb2 = fbm(q * 1.3 - vec2(t * 0.07, t * 0.04) + 3.1);
            col = mix(vec3(0.02, 0.01, 0.06), vec3(0.16, 0.05, 0.26), smoothstep(0.25, 0.75, neb));
            col = mix(col, pc * 0.9, smoothstep(0.55, 0.9, neb2) * 0.75);
            for (int L = 0; L < 3; L++) {
              float fl = float(L);
              vec2 sp = floor(texel * 16.0 + vec2(t * (1.2 + fl * 1.8), t * (0.5 + fl * 0.8)) + fl * 37.0);
              float h = hash21(sp * (1.0 + fl * 0.13));
              float tw = 0.6 + 0.4 * sin(t * (3.0 + fl * 2.0) + h * 40.0);
              if (h > 0.985 - fl * 0.004) col = mix(col, mix(vec3(1.0), pc, 0.25 * fl), tw);
            }
            bEmit = 1.0;
            detail = 1.0;
          } else if (bPat == P_PORTAL) {
            // Portail : nappe violette continue d'un bloc à l'autre, tourbillons qui dérivent
            // lentement (déformation du domaine qui tourne avec le temps), pixelisée, émissive.
            vec2 q = texel * 1.4;
            float t = uTime;
            vec2 warp = vec2(sin(t * 0.9 + q.y * 2.3), cos(t * 0.7 + q.x * 2.1)) * 0.45;
            float ang = t * 0.35;
            mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
            float n = fbm(rot * (q + warp) + vec2(t * 0.15, -t * 0.25));
            float band = sin(n * 14.0 - t * 2.4) * 0.5 + 0.5;
            float v = n * 0.7 + band * 0.3;
            // Teinte du bloc : violet pour la Fournaise, vert clair pour Ελίζ.
            vec3 pc = diffuseColor.rgb;
            col = mix(pc * 0.33, pc * 1.08, smoothstep(0.3, 0.75, v));
            if (band > 0.93 && n > 0.45) col = mix(pc, vec3(1.0), 0.55);
            if (hash21(texel + floor(t * 5.0) * 0.37) > 0.99) col = mix(pc, vec3(1.0), 0.85); // étincelles
            bEmit = 0.9;
            detail = 1.0;
          } else if (bPat == P_NETHERRACK) {
            // Roche ardente : grumeaux de 2×2 pixels de tons variés, veines sombres sinueuses.
            float clump = hash21(floor(plane * 8.0) / 8.0 + cell * 0.13);
            detail = mix(0.78, 1.16, clump) * mix(0.92, 1.06, grain);
            float vein = abs(fract((p.y + floor(3.0 * sin(p.x * 0.55 + hash21(cell) * 6.0))) / 7.0) - 0.5);
            if (vein < 0.05 && hash21(vec2(p.x, cell.x + cell.y)) > 0.3) detail *= 0.62;
            if (hash21(texel + 3.7) > 0.95) col = col * vec3(1.3, 0.95, 0.85);
          } else if (bPat == P_SOUL_SAND && bVar > 19.5) {
            // Spectre desséché : peau grise racornie en plis ondulés, craquelée, sel blanc des larmes séchées ;
            // la face avant porte un visage endormi (yeux clos, bouche pincée). Variante : stade d'hydratation
            // (0 à 2, la peau pâlit, s'assouplit et luit d'humidité) + 20, ou + 30 sur la face du visage (motif du
            // sable des âmes, dont les variantes 20 et plus sont réservées au spectre desséché).
            float front = step(29.5, bVar);
            float stage = bVar - 20.0 - front * 10.0;
            float wav = p.y + floor(1.6 * sin(p.x * 0.75 + cell.x * 3.1 + cell.y * 1.7 + p.y * 0.35));
            float fold = mod(wav, 3.0 + stage);
            detail = (fold == 0.0 ? 0.68 : fold == 1.0 ? 1.1 : 0.98) * mix(0.96, 1.03, grain) * (0.98 + 0.04 * coarse);
            if (stage < 0.5 && fold == 0.0 && hash21(vec2(floor(p.x / 3.0), floor(wav / 3.0)) + cell * 1.3 + vec2(bFace)) > 0.7) detail *= 0.8; // craquelures dans les plis
            col = mix(col, vec3(0.88, 0.89, 0.93), stage * 0.36);
            if (bFace == 1.0) {
              // Dessous : neuf moignons de filaments ratatinés.
              vec2 g = mod(p - 1.0, 5.0);
              if (g.x < 2.0 && g.y < 2.0) { col *= 0.62; detail = g.x + g.y < 1.0 ? 0.75 : 1.0; }
            } else if (bFace == 0.0) {
              // Dessus : peau tirée vers une fronce centrale.
              float r = length(p - 7.5);
              detail *= (mod(floor(r + atan(p.y - 7.5, p.x - 7.5) * 1.3), 4.0) == 0.0 ? 0.8 : 1.0);
            }
            if (front > 0.5) {
              bool lid = p.y == 9.0 && ((p.x >= 3.0 && p.x <= 6.0) || (p.x >= 9.0 && p.x <= 12.0));
              bool lash = p.y == 8.0 && (p.x == 3.0 || p.x == 5.0 || p.x == 10.0 || p.x == 12.0);
              bool brow = p.y == 10.0 && (p.x == 4.0 || p.x == 5.0 || p.x == 10.0 || p.x == 11.0);
              bool mouth = (p.y == 4.0 && p.x >= 6.0 && p.x <= 9.0) || (p.y == 3.0 && (p.x == 5.0 || p.x == 10.0));
              bool tear = (p.x == 4.0 || p.x == 11.0) && p.y >= 5.0 && p.y <= 7.0;
              if (lid || lash || mouth) { col = vec3(0.17, 0.14, 0.15); detail = 1.0; }
              else if (brow) detail = 1.18;
              else if (tear) {
                // Sec : traînée de sel ; mouillé : vraie larme bleutée qui brille.
                col = stage < 0.5 ? vec3(0.93, 0.92, 0.88) : vec3(0.62, 0.8, 1.0);
                detail = 1.0;
                if (stage > 0.5) bEmit = 0.25 + 0.2 * sin(uTime * 3.0 + p.y);
              }
            }
            if (stage > 0.5 && hash21(texel + floor(uTime * 1.5) * 0.13) > 0.985) { col = vec3(0.85, 0.95, 1.0); detail = 1.15; }
          } else if (bPat == P_SOUL_SAND) {
            // Sable des âmes : grain sombre et, çà et là, des visages discrets (yeux, bouche).
            vec2 qd = floor(p / 8.0);
            vec2 lp = p - qd * 8.0;
            float hf = hash21(qd + cell * 2.0 + 5.3);
            detail = mix(0.82, 1.12, grain) * (0.92 + 0.16 * coarse);
            if (hf > 0.5) {
              float ox = floor(hash21(qd + cell + 1.7) * 2.0);
              vec2 lq = lp - vec2(ox, 0.0);
              bool eye = lq.y == 5.0 && (lq.x == 1.0 || lq.x == 4.0);
              bool mouth = (lq.y == 2.0 && lq.x >= 2.0 && lq.x <= 3.0) || (hf > 0.8 && lq.y == 1.0 && lq.x >= 2.0 && lq.x <= 3.0);
              if (eye || mouth) detail *= 0.5;
              else if (lq.y == 6.0 && (lq.x == 1.0 || lq.x == 4.0)) detail *= 1.12;
            }
          } else if (bPat == P_SOUL_SOIL) {
            // Terre des âmes : terre sombre, cailloux pâles, strates sur les côtés.
            detail = mix(0.84, 1.1, grain) * (0.94 + 0.12 * coarse);
            if (hash21(floor(plane * 5.0) / 5.0 + cell) > 0.82 && grain > 0.4) detail *= 1.25;
            if (bFace == 2.0 && mod(p.y + floor(hash21(vec2(floor(p.x / 4.0), cell.y)) * 3.0), 5.0) == 0.0) detail *= 0.8;
          } else if (bPat == P_ORE_NETHER) {
            // Minerais ardents : roche ardente et cristaux (quartz) ou paillettes (or) de la couleur du bloc.
            vec3 host = vec3(0.43, 0.165, 0.15);
            float clump = hash21(floor(plane * 8.0) / 8.0 + cell * 0.13);
            vec2 q = plane * 5.0;
            float nug = step(0.58, hash21(floor(q) + cell * 3.1)) * step(0.3, hash21(texel + 11.0));
            // Cristaux allongés en diagonale.
            float diag = mod(p.x + p.y, 3.0) == 0.0 ? 1.0 : 0.0;
            vec3 gem = col * mix(0.8, 1.18, grain) * (1.0 + diag * 0.12);
            col = mix(host * mix(0.8, 1.12, clump), gem, nug);
            detail = 1.0;
          } else if (bPat == P_ANCIENT_DEBRIS) {
            // Scories anciennes : couches tourbillonnantes sur les côtés, cernes sur le dessus.
            if (bFace == 2.0) {
              float band = sin(p.y * 1.25 + sin(p.x * 0.7 + cell.x) * 1.6);
              detail = (0.88 + 0.16 * band) * mix(0.92, 1.08, grain);
              if (p.x == 0.0 || p.x == 15.0) detail *= 0.75;
            } else {
              float ring = sin(length(f - 0.5) * 34.0 + atan(f.y - 0.5, f.x - 0.5) * 2.0);
              detail = (0.86 + 0.18 * ring) * mix(0.92, 1.08, grain);
            }
            if (hash21(texel + 4.2) > 0.94) col = mix(col, vec3(0.62, 0.52, 0.48), 0.5);
          } else if (bPat == P_BASALT) {
            // Basalte : stries dans le sens de l'axe sur les côtés, bout rugueux bordé.
            if (bFace == 2.0) {
              float along = bVar == 1.0 ? p.y : p.x;
              float across = bVar == 1.0 ? cell.x + cell.y : cell.y + cell.x;
              detail = 0.66 + 0.32 * hash21(vec2(floor(along / 2.0), across));
              if (mod(along, 2.0) == 0.0) detail *= 0.86;
              detail *= mix(0.94, 1.06, grain);
            } else {
              detail = mix(0.72, 1.0, hash21(floor(plane * 8.0) / 8.0));
              if (p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0) detail *= 0.72;
              else if (p.x == 1.0 || p.y == 14.0) detail *= 1.12;
            }
          } else if (bPat == P_BLACKSTONE || bPat == P_BLACKSTONE_GILDED) {
            // Pierre noire : très sombre, éclats gris bleutés ; dorée : pépites d'or brillantes.
            detail = mix(0.78, 1.2, grain) * (0.88 + 0.24 * coarse);
            if (hash21(texel + 6.1) > 0.93) col = mix(col, vec3(0.38, 0.36, 0.42), 0.7);
            if (bPat == P_BLACKSTONE_GILDED) {
              float g = valueNoise(plane * 3.5 + cell * 1.7);
              if (g > 0.62 && hash21(texel + 2.0) > 0.25) {
                col = mix(vec3(0.85, 0.62, 0.12), vec3(1.0, 0.86, 0.35), grain);
                detail = 1.0;
                bEmit = 0.12;
              }
            }
          } else if (bPat == P_NYLIUM) {
            // Champylium : dessus duveteux (carmin ou biscornu selon la variante), côtés de roche ardente.
            vec3 moss = bVar == 1.0 ? vec3(0.1, 0.5, 0.45) : vec3(0.6, 0.11, 0.13);
            float clump = hash21(floor(plane * 8.0) / 8.0 + cell * 0.13);
            if (bFace == 0.0) {
              col = moss * mix(0.82, 1.18, valueNoise(plane * 4.0)) ;
              detail = mix(0.85, 1.12, grain);
              if (hash21(texel + 8.0) > 0.93) detail *= 1.3;
            } else {
              detail = mix(0.78, 1.16, clump) * mix(0.92, 1.06, grain);
              float edge = 1.0 - (2.0 + floor(hash21(vec2(texel.x, cell.y)) * 4.0)) / 16.0;
              if (bFace == 2.0 && f.y > edge) { col = moss; detail = mix(0.85, 1.1, grain); }
            }
          } else if (bPat == P_STEM) {
            // Tige : fibres verticales et pores lumineux ; bout : écorce autour d'une chair plus claire.
            if (bFace == 2.0) {
              float along = bVar == 1.0 ? p.y : p.x;
              detail = 0.58 + 0.28 * hash21(vec2(along, cell.x + cell.y));
              if (mod(along, 4.0) == 0.0) detail *= 0.78;
              if (hash21(texel + 1.3) > 0.988) { col = col * 1.3 + vec3(0.08, 0.04, 0.0); detail = 1.0; bEmit = 0.15; }
            } else {
              bool bark = p.x == 0.0 || p.y == 0.0 || p.x == 15.0 || p.y == 15.0 || p.x == 1.0 || p.y == 14.0;
              detail = bark ? 0.72 : (0.98 + 0.12 * sin(length(f - 0.5) * 26.0)) * 1.15;
              if (!bark) col = mix(col, col * vec3(1.35, 1.2, 1.25), 0.6);
            }
            detail *= mix(0.95, 1.05, grain);
          } else if (bPat == P_WART) {
            // Bloc de verrue : bosses charnues et petits pores sombres.
            float bump = valueNoise(texel * 6.0 + cell * 3.0) * 0.6 + valueNoise(texel * 13.0) * 0.4;
            detail = (0.62 + 0.55 * bump) * mix(0.9, 1.08, grain);
            if (hash21(texel + 2.7) > 0.93) detail *= 0.5;
            if (bump > 0.72) detail *= 1.12;
          } else if (bPat == P_SHROOMLIGHT) {
            // Lumichampi : cellules orangées lumineuses aux bords plus sombres.
            vec2 q = plane * 4.0;
            vec2 g = fract(q + vec2(hash21(floor(q.yy)) * 0.5, 0.0));
            float edge = min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y));
            col = mix(col * vec3(0.72, 0.45, 0.3), col * vec3(1.05, 0.95, 0.8), smoothstep(0.05, 0.22, edge));
            if (grain > 0.94) col = vec3(1.0, 0.82, 0.5);
            bEmit = 0.35;
            detail = 1.0;
          } else if (bPat == P_NETHER_BRICKS) {
            // Briques ardentes : petites briques de 8×4 pixels, joints épais, arêtes claires.
            float row = floor(p.y / 4.0);
            float bx = p.x + mod(row, 2.0) * 4.0;
            vec2 brick = vec2(floor(bx / 8.0) + cell.x * 2.0, row + cell.y * 4.0);
            float lx = mod(bx, 8.0), ly = mod(p.y, 4.0);
            bool mortar = lx == 0.0 || ly == 0.0;
            detail = mortar ? 0.45 : (0.88 + 0.22 * hash21(brick)) * (ly == 3.0 ? 1.12 : lx == 7.0 ? 0.88 : 1.0) * mix(0.94, 1.06, grain);
          }
          if (bFace == 3.0) {
            // Flamme de torche, cœur de lanterne : dégradé jaune -> orange qui vacille, émissif.
            float flick = 0.85 + 0.15 * sin(uTime * 11.0 + cell.x * 3.1 + cell.y * 1.7) * sin(uTime * 6.3 + 1.3);
            // Variante 7 (voltite : fil, plots du répéteur, torche) : lueur de la couleur du sommet.
            vec3 vc = col;
            col = bVar == 7.0 ? col * (0.92 + 0.08 * flick) : mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.86, 0.4), grain) * flick;
            if (bVar >= 11.5 && bVar <= 13.5) {
              // Feu de camp : chaque langue monte du blanc-jaune au rouge, ondule et crépite.
              float c = clamp(p.x - 4.0, 0.0, 7.0);
              float k = clamp((p.y - 1.0) / campFlameH(c) + 0.14 * sin(uTime * 9.0 + c * 1.7) * sin(uTime * 5.3 + c), 0.0, 1.0);
              float tw = hash21(p + cell * 2.9 + floor(uTime * 10.0));
              vec3 fc = k < 0.3 ? vec3(1.0, 0.78, 0.32) : k < 0.55 ? vec3(1.0, 0.52, 0.1) : k < 0.8 ? vec3(0.95, 0.3, 0.04) : vec3(0.7, 0.12, 0.02);
              col = (bVar < 12.5 ? fc : vc * (1.1 - 0.6 * k) + (k < 0.3 ? 0.08 : 0.0)) * (0.8 + 0.35 * tw) * 0.6;
            }
            if (bVar >= 7.5 && bVar <= 11.5) {
              // Flamme de torche : cœur blanc-jaune, orange, pointe rouge ; les pixels crépitent. Variantes
              // 8 et 9 (orange), 10 et 11 (couleur du sommet : cuivre, âmes, voltite) ; 9 et 11 au mur (+3 px).
              float off = (bVar == 9.0 || bVar == 11.0) ? 3.0 : 0.0;
              float k = clamp((p.y - 9.5 - off) / 2.5, 0.0, 1.0);
              if (abs(vFaceNormal.y) > 0.5) k = 0.5; // dessus : la couleur du milieu de la flamme
              float tw = hash21(p + cell * 3.7 + floor(uTime * 9.0));
              vec3 hot = vec3(1.0, 0.62, 0.16), mid = vec3(0.95, 0.36, 0.05), tip = vec3(0.75, 0.13, 0.02);
              vec3 fc = k < 0.34 ? hot : k < 0.67 ? mid : tip;
              col = (bVar < 9.5 ? fc * (0.85 + 0.3 * tw) * flick : vc * (1.4 - 0.65 * k) * (0.85 + 0.3 * tw) + (k < 0.34 ? 0.12 : 0.0)) * 0.5;
            }
            detail = 1.0;
          }
          diffuseColor.rgb = col * detail * (bPat == P_LAVA ? 0.5 : bPat == P_PORTAL ? 1.0 : bLight);
        }
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        ${local ? 'float wPuddle = 0.0, wRipple = 0.0;' : GLSL_WEATHER}
      `)
      .replace('#include <emissivemap_fragment>', /* glsl */ `
        #include <emissivemap_fragment>
        if (bFace == 3.0) totalEmissiveRadiance += diffuseColor.rgb * 2.2;
        totalEmissiveRadiance += diffuseColor.rgb * bEmit;
      `)
      .replace('#include <lights_fragment_end>', /* glsl */ `
        #include <lights_fragment_end>
        {
          float skyC = lightCurve(vLight.x);
          // Soleil et lune n'atteignent que ce qui voit le ciel (les ombres portées font le reste).
          float sunMask = smoothstep(0.3, 0.85, vLight.x);
          reflectedLight.directDiffuse *= sunMask;
          reflectedLight.directSpecular *= sunMask;
          reflectedLight.indirectDiffuse *= skyC;
          reflectedLight.indirectSpecular *= skyC;
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (blockGlow(vLight, uDaylight) + LIGHT_FLOOR + uAmbient);
          // Flaques : reflet du ciel, fort en rasant ; les anneaux des gouttes accrochent la lumière.
          if (wPuddle + wRipple > 0.0) {
            float fres = pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), 4.0);
            reflectedLight.indirectSpecular += uSkyTint * (wPuddle * (0.04 + 0.4 * fres) + wRipple * 0.3) * skyC;
          }
        }
      `)
      .replace('#include <fog_fragment>', /* glsl */ `
        #ifdef USE_FOG
          #ifdef FOG_EXP2
            float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
          #else
            float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
          #endif
          // Sous terre, le lointain se perd dans le noir, pas dans la couleur du ciel.
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * max(lightCurve(vLight.x), uFogFloor), fogFactor);
        #endif
      `);
  };

  material.customProgramCacheKey = () => 'blokara-terrain-v10' + key;
  material.userData.uniforms = uniforms;
  return material;
}
