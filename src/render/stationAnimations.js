// Animations d'utilisation des postes de travail en 3D (stationModels.js), tout en pixels carrés :
//  - Table de forge : à la fermeture de l'écran, si une pièce a été forgée, un lingot chauffé au rouge
//    apparaît sur la plaque ; le marteau le frappe quatre fois dans des gerbes d'étincelles, puis le
//    lingot plonge dans le seau de trempe (nuage de vapeur, sifflement) et l'objet forgé en jaillit.
//  - Table de cartographie (clic droit) : la boussole s'affole puis se cale au nord ; un itinéraire se
//    trace en pointillés d'encre sur la carte et se termine par une croix dorée qui scintille.
//  - Table d'archerie (clic droit) : les plumes du tas s'envolent en spirale, une flèche s'assemble
//    au-dessus du plateau en tournoyant, puis part droit devant dans un sillage de duvet.
//  - Métier à tisser (clic droit) : la navette file d'un montant à l'autre (trois passes), le battant
//    tasse chaque duite, des brins de laine volent, le tissu monte puis s'enroule sur l'ensouple.
//  - Enclume (fermeture de l'écran) : la pièce se pose sur la table, un marteau de forgeron la frappe
//    trois fois (étincelles, onde de choc carrée, l'enclume plie), puis elle s'élève dans un tourbillon
//    de runes et file vers le joueur. Une enclume usée jusqu'à casser éclate en morceaux (shatter).
//  - Meule : la manivelle lance la roue, l'objet est plaqué contre le grès dans une gerbe d'étincelles,
//    ses enchantements s'arrachent en runes violettes et retombent en perles d'expérience.
//  - Alambic (potion prête) : la cucurbite tremble et bouillonne, le chapiteau saute dans un jet de
//    vapeur, une goutte lumineuse file dans le col de cygne et tombe dans le ballon, les fioles scintillent.
//    Pendant l'infusion, il bouillonne doucement (brewBubble).
//  - Composteur : l'objet jeté tombe dans le bac en tournoyant ; feuilles et terre volent, et quand le
//    compost est mûr, une couronne de poudre d'os scintille. Le vider fait jaillir la poudre d'os.
//  - Cloche : elle se balance sur son joug (chaque coup relance le balancement), le battant suit avec
//    retard, des ondes dorées carrées s'élargissent à chaque aller-retour.
//  - Pupitre, chaudron, feu de camp : effets sans maquette (pages qui volettent, éclaboussures et
//    ronds dans l'eau, bulles de lave, gerbe de flammes à l'allumage, fumée quand on l'éteint).
//  - Tailleur de pierre : la lame dentée prend de la vitesse, la pierre glisse sur la table et passe
//    sous la lame (éclats, poussière, étincelles), puis la pièce taillée saute vers le joueur.
//
// Comme pour les coffres et l'établi, la case est masquée au maillage le temps de l'animation et un
// maillage à part la remplace, découpé en pièces mobiles (par boîte du modèle).
import * as THREE from 'three';
import { BLOCK_DEFS, BLOCK_BY_KEY, withState } from '../world/blocks.js';
import { buildChunkMesh, PAD, paddedIndex, modelBoxes } from '../world/mesher.js';
import { CHUNK_HEIGHT } from '../world/constants.js';
import { STATION_MODELS, pixelDisc } from '../world/stationModels.js';
import { ITEMS } from '../items/items.js';
import { getTerrainMaterial, buildHeldItem, disposeHeldItem, tintHeldItem } from '../player/heldItem.js';
import { hammerAngle } from './workbenchAnimations.js';
import { SHAPE, FLAG } from './particles.js';

const MESH_WAIT = 1;
const DISTANCE = 48;
const DIR = { n: [0, 0, -1], s: [0, 0, 1], e: [1, 0, 0], w: [-1, 0, 0] };
/** Pièces mobiles de chaque poste : nom de la pièce → noms des boîtes. */
const PARTS = {
  smithing: { hammer: ['fhandle', 'fhead'] },
  cartography: { compass: ['ccompass'], map: ['cmap'] },
  fletching: {},
  loom: { shuttle: ['lshuttle'], beater: ['lbeater'], cloth: ['lcloth'], roll: ['lroll'] },
  anvil: {},
  grindstone: { wheel: ['gwheel', 'gcrank', 'gknob'] },
  stonecutter: { blade: ['sblade'] },
  alembic: { dome: ['hdome'], flask: ['hflask'] },
  bell: { bell: ['bbell', 'blip', 'byoke'], clapper: ['bclap'] },
  composter: {},
  jukebox: { platter: ['jplatter', 'jvinyl', 'jlabel', 'jspindle'], arm: ['jarm', 'jpivot', 'jweight', 'jhead'] },
};
/** Couleurs des trois fioles de l'alambic (comme la texture). */
const VIAL_COLORS = [[0.85, 0.16, 0.3], [0.24, 0.42, 0.95], [0.36, 0.85, 0.3]];

/** Poste animé (modèle des stationModels) d'un bloc, ou null. */
export function animatedStation(num) {
  const m = BLOCK_DEFS[num]?.model;
  return m && STATION_MODELS[m] ? m : null;
}

// --- Géométrie ------------------------------------------------------------------------------------

const buffer = () => ({ pos: [], nor: [], col: [], info: [], lit: [], idx: [] });
function geometryFrom(b) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  geo.setAttribute('blockInfo', new THREE.Float32BufferAttribute(b.info, 3));
  geo.setAttribute('lightLevels', new THREE.Float32BufferAttribute(b.lit, 2));
  geo.setIndex(b.idx);
  geo.computeBoundingSphere();
  return geo;
}
function meshOne(num) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  return buildChunkMesh(padded, 0, 0, null).solid;
}

/**
 * Découpe le maillage d'un poste en pièces : chaque quadrilatère va à la pièce dont une boîte le
 * contient (sinon au bâti, clé ''). parts : { nom → [noms de boîtes] }.
 */
export function splitStation(solid, def, parts) {
  const boxes = modelBoxes(def);
  const names = Object.keys(parts);
  const e = 1e-3;
  const inside = (b, x, y, z) => x >= b[0] - e && x <= b[3] + e && y >= b[1] - e && y <= b[4] + e && z >= b[2] - e && z <= b[5] + e;
  const owner = (x, y, z, q) => {
    for (const b of boxes) {
      if (!inside(b, x, y, z)) continue;
      // Les quatre sommets doivent être dans la boîte (la face d'une pièce, pas un grand plan qui la traverse).
      let all = true;
      for (let v = q; v < q + 4 && all; v++) all = inside(b, solid.pos[v * 3], solid.pos[v * 3 + 1], solid.pos[v * 3 + 2]);
      if (!all) continue;
      // Le quadrilatère doit être sur une face de la boîte (pas seulement dedans : plateau traversé par une lame).
      const on = Math.abs(x - b[0]) < e || Math.abs(x - b[3]) < e || Math.abs(y - b[1]) < e || Math.abs(y - b[4]) < e || Math.abs(z - b[2]) < e || Math.abs(z - b[5]) < e;
      if (!on) continue;
      const k = names.find((n) => parts[n].includes(b[6]));
      if (k) return k;
    }
    return '';
  };
  const out = { '': buffer() };
  for (const n of names) out[n] = buffer();
  const n = solid.pos.length / 3;
  const part = new Array(n), local = new Int32Array(n);
  for (let q = 0; q < n; q += 4) {
    let cx = 0, cy = 0, cz = 0;
    for (let v = q; v < q + 4; v++) { cx += solid.pos[v * 3]; cy += solid.pos[v * 3 + 1]; cz += solid.pos[v * 3 + 2]; }
    const k = owner(cx / 4, cy / 4, cz / 4, q);
    for (let v = q; v < q + 4; v++) {
      const p = out[k];
      part[v] = k;
      local[v] = p.pos.length / 3;
      p.pos.push(solid.pos[v * 3], solid.pos[v * 3 + 1], solid.pos[v * 3 + 2]);
      p.nor.push(solid.nor[v * 3], solid.nor[v * 3 + 1], solid.nor[v * 3 + 2]);
      p.col.push(solid.col[v * 3], solid.col[v * 3 + 1], solid.col[v * 3 + 2]);
      p.info.push(solid.info[v * 3], solid.info[v * 3 + 1], solid.info[v * 3 + 2]);
      p.lit.push(solid.lit[v * 2], solid.lit[v * 2 + 1]);
    }
  }
  for (let i = 0; i < solid.idx.length; i++) out[part[solid.idx[i]]].idx.push(local[solid.idx[i]]);
  return out;
}

const center = (b) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
const boxesOf = (def, name) => modelBoxes(def).filter((b) => b[6] === name);

/** Repère d'un poste orienté : façade, pivots et axes des pièces mobiles (coordonnées du bloc, 0..1). */
export function stationFrame(def) {
  const model = def.model;
  const f = { front: DIR[def.state.facing] ?? DIR.n, pivots: {}, axes: {} };
  if (model === 'smithing') {
    const head = boxesOf(def, 'fhead')[0], handle = boxesOf(def, 'fhandle')[0];
    const hc = center(head), mid = center(handle);
    const alongZ = handle[5] - handle[2] > handle[3] - handle[0];
    const pivot = alongZ ? [mid[0], handle[1], hc[2] > mid[2] ? handle[2] : handle[5]] : [hc[0] > mid[0] ? handle[0] : handle[3], handle[1], mid[2]];
    const d = alongZ ? [0, 0, Math.sign(hc[2] - pivot[2])] : [Math.sign(hc[0] - pivot[0]), 0, 0];
    f.pivots.hammer = pivot;
    f.axes.hammer = [-d[2], 0, d[0]];
    f.head = [hc[0], head[1], hc[2]];
    f.ingot = [head[3] - head[0], 1 / 16, head[5] - head[2]];
    const bucket = boxesOf(def, 'fbucket')[0];
    f.bucket = [(bucket[0] + bucket[3]) / 2, bucket[4], (bucket[2] + bucket[5]) / 2];
  } else if (model === 'cartography') {
    const c = boxesOf(def, 'ccompass')[0];
    f.pivots.compass = [(c[0] + c[3]) / 2, c[1], (c[2] + c[5]) / 2];
    f.axes.compass = [0, 1, 0];
    const m = boxesOf(def, 'cmap')[0];
    f.pivots.map = [(m[0] + m[3]) / 2, m[1], (m[2] + m[5]) / 2];
    f.map = m;
  } else if (model === 'fletching') {
    const p = boxesOf(def, 'afeather')[0];
    f.feathers = [(p[0] + p[3]) / 2, p[4], (p[2] + p[5]) / 2];
  } else if (model === 'loom') {
    const posts = boxesOf(def, 'lpost').map(center);
    const ax = [posts[1][0] - posts[0][0], 0, posts[1][2] - posts[0][2]];
    const len = Math.hypot(ax[0], ax[2]);
    f.along = [ax[0] / len, 0, ax[2] / len];
    const sh = boxesOf(def, 'lshuttle')[0];
    const shc = center(sh);
    // Course de la navette entre les montants (intérieur), mesurée le long de l'axe.
    const proj = (p) => (p[0] - posts[0][0]) * f.along[0] + (p[2] - posts[0][2]) * f.along[2];
    const half = (Math.abs((sh[3] - sh[0]) * f.along[0]) + Math.abs((sh[5] - sh[2]) * f.along[2])) / 2;
    f.shuttleRange = [1 / 16 + 1 / 16 + half - proj(shc), len - 2 / 16 - half - proj(shc)];
    const cl = boxesOf(def, 'lcloth')[0];
    f.pivots.cloth = [(cl[0] + cl[3]) / 2, cl[1], (cl[2] + cl[5]) / 2];
    const rl = boxesOf(def, 'lroll')[0];
    f.pivots.roll = center(rl);
    f.axes.roll = f.along;
    // Le battant tasse vers la nappe (de la façade vers l'arrière).
    f.beat = [-f.front[0], 0, -f.front[2]];
    f.shuttle = shc;
  } else if (model === 'anvil') {
    const face = boxesOf(def, 'kface')[0];
    f.face = [(face[0] + face[3]) / 2, face[4], (face[2] + face[5]) / 2];
    f.along = face[3] - face[0] > face[5] - face[2] ? [1, 0, 0] : [0, 0, 1];
    // Marteau : celui de la table de forge de même orientation, tête posée au centre de la table.
    f.hammerNum = withState(BLOCK_BY_KEY.table_forge, { facing: def.state.facing ?? 'n' });
    const ff = stationFrame(BLOCK_DEFS[f.hammerNum]);
    const pv = ff.pivots.hammer;
    f.hammerFrom = pv;
    f.hammerScale = 1.6;
    const S = f.hammerScale;
    f.pivots.hammer = [f.face[0] - (ff.head[0] - pv[0]) * S, f.face[1] + 0.035 - (ff.head[1] - pv[1]) * S, f.face[2] - (ff.head[2] - pv[2]) * S];
    f.axes.hammer = ff.axes.hammer;
  } else if (model === 'alembic') {
    const d = boxesOf(def, 'hdome')[0];
    f.pivots.dome = [(d[0] + d[3]) / 2, d[1], (d[2] + d[5]) / 2];
    const fl = boxesOf(def, 'hflask')[0];
    f.pivots.flask = [(fl[0] + fl[3]) / 2, fl[1], (fl[2] + fl[5]) / 2];
    f.flaskTop = [(fl[0] + fl[3]) / 2, fl[4], (fl[2] + fl[5]) / 2];
    f.domeTop = [(d[0] + d[3]) / 2, boxesOf(def, 'hdome')[1][4], (d[2] + d[5]) / 2];
    // Col de cygne : du haut du chapiteau au ballon, par le milieu de chaque tronçon.
    const neck = boxesOf(def, 'hneck');
    const up = neck[0], across = neck[1], down = neck[2];
    const mid = (b) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2];
    const a = mid(across), dn = mid(down);
    f.neck = [[mid(up)[0], up[1], mid(up)[2]], [mid(up)[0], a[1], mid(up)[2]], [dn[0], a[1], dn[2]], [dn[0], down[1], dn[2]]];
    f.vials = boxesOf(def, 'hvial').map((b) => [(b[0] + b[3]) / 2, b[4], (b[2] + b[5]) / 2]);
  } else if (model === 'bell') {
    const beam = boxesOf(def, 'bbeam')[0];
    const along = beam[3] - beam[0] > beam[5] - beam[2] ? [1, 0, 0] : [0, 0, 1];
    f.pivots.bell = [(beam[0] + beam[3]) / 2, beam[1], (beam[2] + beam[5]) / 2];
    f.pivots.clapper = f.pivots.bell;
    f.axes.bell = along;
    f.axes.clapper = along;
    const lip = boxesOf(def, 'blip')[0];
    f.lip = [(lip[0] + lip[3]) / 2, lip[1], (lip[2] + lip[5]) / 2];
  } else if (model === 'jukebox') {
    // Plateau : tourne sur lui-même (sens horaire vu de dessus) ; bras : pivote sur son pilier jusqu'à
    // poser la tête sur les sillons (angle cherché, le sens dépend de l'orientation du bloc).
    f.pivots.platter = [0.5, 0, 0.5];
    f.axes.platter = [0, -1, 0];
    const pv = center(boxesOf(def, 'jpivot')[0]);
    f.pivots.arm = [pv[0], boxesOf(def, 'jpivot')[0][1], pv[2]];
    f.axes.arm = [0, 1, 0];
    const hc = center(boxesOf(def, 'jhead')[0]);
    const rx = hc[0] - pv[0], rz = hc[2] - pv[2];
    let best = 0, err = Infinity;
    for (let a = -1; a <= 1; a += 0.01) {
      const x = pv[0] + rx * Math.cos(a) + rz * Math.sin(a), z = pv[2] - rx * Math.sin(a) + rz * Math.cos(a);
      const e = Math.abs(Math.hypot(x - 0.5, z - 0.5) - 4.6 / 16);
      if (e < err) { err = e; best = a; }
    }
    f.armAngle = best;
    f.armTip = hc;
    const v = boxesOf(def, 'jvinyl');
    f.vinyl = v.length ? Math.max(...v.map((b) => b[4])) : 12.25 / 16;
  } else if (model === 'composter') {
    const fill = modelBoxes(def).find((b) => b[6] === 'cfill' || b[6] === 'cready');
    f.fill = fill ? fill[4] : 1 / 16;
  } else if (model === 'grindstone' || model === 'stonecutter') {
    const name = model === 'grindstone' ? 'gwheel' : 'sblade';
    const part = model === 'grindstone' ? 'wheel' : 'blade';
    const c = center(boxesOf(def, name)[0]);
    const ns = def.state.facing === 'n' || def.state.facing === 's' || !def.state.facing;
    const xAxis = ns ? [1, 0, 0] : [0, 0, 1];      // axe x du modèle, une fois tourné
    f.pivots[part] = c;
    f.center = c;
    f.along = xAxis;
    // Meule : axe de la roue = x du modèle ; lame : axe = façade. Sens : le bord avant descend (meule),
    // le haut de la lame vient vers la pierre qui arrive (tailleur).
    const a = model === 'grindstone' ? xAxis : [Math.abs(f.front[0]), 0, Math.abs(f.front[2])];
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    let sign = 1;
    if (model === 'grindstone') sign = cross(a, f.front)[1] > 0 ? -1 : 1;
    else { const top = cross(a, [0, 1, 0]); sign = top[0] * xAxis[0] + top[2] * xAxis[2] > 0 ? -1 : 1; }
    f.axes[part] = a.map((v) => v * sign);
    if (model === 'grindstone') {
      f.radius = 6 / 16;
      f.contact = [c[0] + f.front[0] * f.radius, c[1], c[2] + f.front[2] * f.radius];
      const tray = boxesOf(def, 'gtray')[0];
      f.tray = [(tray[0] + tray[3]) / 2, tray[4], (tray[2] + tray[5]) / 2];
    } else {
      const top = boxesOf(def, 'stop')[0];
      f.table = top[4];
    }
  }
  return f;
}

// --- Matériaux -----------------------------------------------------------------------------------

let haloTex = null;
function haloTexture() {
  if (haloTex) return haloTex;
  const w = 16, data = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot(Math.floor(x / 2) * 2 + 1 - 8, Math.floor(y / 2) * 2 + 1 - 8) / 8;
    const a = Math.max(Math.abs(d - 0.62) < 0.16 ? 1 : 0, Math.round((1 - d) * 3) / 4);
    data.set([255, 255, 255, Math.round(Math.max(0, Math.min(1, a)) * 255)], (y * w + x) * 4);
  }
  haloTex = new THREE.DataTexture(data, w, w, THREE.RGBAFormat);
  haloTex.magFilter = haloTex.minFilter = THREE.NearestFilter;
  haloTex.generateMipmaps = false;
  haloTex.needsUpdate = true;
  return haloTex;
}
const haloMaterial = (color) => new THREE.MeshBasicMaterial({
  map: haloTexture(), color: new THREE.Color(...color), transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
});
/** Métal chauffé : couleur pleine (sans lumière de la scène), du blanc-jaune au rouge sombre. */
const hotMaterial = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.6, 0.15), fog: false, toneMapped: false });
/** Couleur du métal à la température k (1 : blanc-jaune, 0 : refroidi, teinte de l'équitine). */
export function heatColor(k) {
  const stops = [[0.24, 0.16, 0.3], [0.55, 0.08, 0.04], [0.95, 0.3, 0.05], [1, 0.62, 0.16], [1, 0.92, 0.6]];
  const t = Math.max(0, Math.min(1, k)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i;
  return stops[i].map((v, j) => v + (stops[i + 1][j] - v) * f);
}

const _axis = new THREE.Vector3();
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

// --- Scénarios -----------------------------------------------------------------------------------

/** Forge : instants des coups de marteau et de la trempe. */
export const FORGE = { start: 0.35, period: 0.4, hits: [0.7, 0.9, 1.0, 1.3], quench: 0.6 };
FORGE.lastHit = FORGE.start + (FORGE.hits.length - 1) * FORGE.period + 0.28;
FORGE.dunk = FORGE.lastHit + 0.3;
FORGE.steam = FORGE.dunk + FORGE.quench;
FORGE.end = FORGE.steam + 1.5;

/** Enclume : coups de marteau (début de chaque frappe), envol de la pièce. */
export const ANVIL = { hits: [0.35, 0.78, 1.2], forces: [0.75, 0.95, 1.3], strike: 0.28 };
ANVIL.rise = ANVIL.hits[2] + ANVIL.strike + 0.35;
ANVIL.fly = ANVIL.rise + 0.75;
ANVIL.end = ANVIL.fly + 0.45;
/** Meule : régime de la roue (montée, palier, arrêt), runes, envol. */
export const GRIND = { spinUp: 0.4, runes: [0.55, 1.6], xp: 1.7, release: 1.95, end: 2.6 };
/** Tailleur : course de la pierre sous la lame, envol. */
export const SAW = { feed: [0.35, 1.55], pop: 1.6, fly: 1.95, end: 2.4 };

/** Alambic : pression, chapiteau qui saute, goutte dans le col, fioles qui scintillent. */
export const BREW = { pop: 0.9, drop: [1.0, 1.65], sparkle: 1.8, end: 2.6 };

/** Cloche : balancement amorti après chaque coup. */
export const BELL = { amp: 0.75, omega: 7.5, damp: 1.6, ring: 2.6 };
export function bellAngle(rings, t) {
  let a = 0;
  for (const t0 of rings) {
    const k = t - t0;
    if (k > 0) a += BELL.amp * Math.sin(BELL.omega * k) * Math.exp(-BELL.damp * k);
  }
  return Math.max(-1.1, Math.min(1.1, a));
}

const DURATION = { bell: BELL.ring, alembic: BREW.end, toss: 0.9, smithing: FORGE.end, cartography: 2.4, fletching: 1.9, loom: 2.3, anvil: ANVIL.end, grindstone: GRIND.end, stonecutter: SAW.end, shatter: 1.7 };
/** Postes qui jouent leur animation à la fermeture de l'écran (sortie prise pendant qu'il était ouvert). */
const ON_CLOSE = /^(table_forge|enclume|enclume_ebrechee|enclume_endommagee|meule|tailleur_pierre|metier_a_tisser)$/;

// --- Animation -----------------------------------------------------------------------------------

export class StationAnimations {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param particles  ParticleSystem (facultatif)
   * @param events     bus d'événements (sons), facultatif
   * @param eye        () => position de l'œil du joueur, facultatif
   */
  constructor({ scene = null, world, particles = null, events = null, eye = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.eye = eye;
    this.enabled = true;
    this.runs = [];
    /** Pièces forgées pendant que l'écran de la table de forge est ouvert ("x,y,z" → ids). */
    this.forged = new Map();
    this.clock = 0;
  }

  get count() { return this.runs.length; }

  /** Pièce faite au poste (x, y, z) : l'animation se jouera à la fermeture de l'écran. */
  forge({ kind, id, x, y, z }) {
    if (!ON_CLOSE.test(kind ?? '') || x === undefined) return;
    const k = `${x},${y},${z}`;
    const list = this.forged.get(k) ?? [];
    if (id && !list.includes(id)) list.push(id);
    this.forged.set(k, list);
  }

  /** Écran fermé : la table de forge joue la pièce forgée. */
  closed(be) {
    if (!be || be.x === undefined) return null;
    const k = `${be.x},${be.y},${be.z}`;
    const made = this.forged.get(k);
    this.forged.delete(k);
    if (!made) return null;
    const num = this.world.getBlock?.(be.x, be.y, be.z);
    return this.play({ x: be.x, y: be.y, z: be.z, num, made });
  }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= DISTANCE * DISTANCE;
  }

  /** Lance l'animation du poste (x, y, z). made : objets fabriqués à montrer (forge). */
  play({ x, y, z, num, made = [], disc = null }) {
    const model = animatedStation(num);
    if (!this.enabled || !model || !this.near(x, y, z)) return null;
    const old = this.runs.find((r) => r.x === x && r.y === y && r.z === z && r.state !== 'done');
    if (old) {
      if (model === 'bell' && old.state === 'run') { old.rings.push(old.t); old.dur = old.t + BELL.ring; return old; } // relancée
      if (old.state === 'run' && old.t < DURATION[model] * 0.6 && !made.length) return old; // déjà en cours
      this.finish(old, true);
    }
    const def = BLOCK_DEFS[num];
    const r = {
      x, y, z, num, model, state: 'run', t: 0, made: made.slice(0, 3), frame: stationFrame(def),
      pose: {}, squash: 0, squashVel: 0, fired: new Set(), seed: Math.random() * 1000, spin: 0, rings: [0], disc,
    };
    if (model === 'jukebox') r.dur = Infinity; // tourne tant que le disque est dans le tourne-disque
    this.build(r);
    this.world.setHidden?.(x, y, z, true);
    r.hidden = true;
    this.runs.push(r);
    this.events?.emit('station:start', { x: x + 0.5, y: y + 1, z: z + 0.5, model });
    return r;
  }

  build(r) {
    const material = getTerrainMaterial();
    if (!this.scene || !material) return;
    const def = BLOCK_DEFS[r.num];
    const split = splitStation(meshOne(r.num), def, PARTS[r.model]);
    const root = new THREE.Group();
    root.name = 'poste-anime';
    const inner = new THREE.Group();
    inner.position.set(0.5, 0, 0.5);
    root.add(inner);
    const holder = new THREE.Group();
    holder.position.set(-0.5, 0, -0.5);
    inner.add(holder);
    const geos = [];
    const parts = {};
    for (const [name, buf] of Object.entries(split)) {
      if (!buf.idx.length) continue;
      const geo = geometryFrom(buf);
      geos.push(geo);
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = mesh.receiveShadow = true;
      if (!name) { holder.add(mesh); continue; }
      const pv = r.frame.pivots[name] ?? [0, 0, 0];
      const pivot = new THREE.Group();
      pivot.position.set(pv[0], pv[1], pv[2]);
      mesh.position.set(-pv[0], -pv[1], -pv[2]);
      pivot.add(mesh);
      holder.add(pivot);
      parts[name] = { pivot, base: pv };
    }
    const HALO = { smithing: [1, 0.55, 0.2], cartography: [1, 0.82, 0.4], anvil: [1, 0.7, 0.3], grindstone: [0.75, 0.45, 1], stonecutter: [1, 0.95, 0.85], alembic: [1, 0.7, 0.3], bell: [1, 0.8, 0.35] };
    const haloMat = haloMaterial(HALO[r.model] ?? [1, 0.95, 0.8]);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), haloMat);
    glow.rotation.x = -Math.PI / 2;
    glow.renderOrder = 11;
    glow.visible = false;
    holder.add(glow);
    // Enclume : marteau de forgeron (celui de la table de forge) qui flotte au-dessus de la table.
    let hammer = null;
    if (r.model === 'anvil') {
      const fdef = BLOCK_DEFS[r.frame.hammerNum];
      const buf = splitStation(meshOne(r.frame.hammerNum), fdef, PARTS.smithing).hammer;
      if (buf?.idx.length) {
        const geo = geometryFrom(buf);
        geos.push(geo);
        const mesh = new THREE.Mesh(geo, material);
        mesh.castShadow = true;
        const pv = r.frame.hammerFrom;
        mesh.position.set(-pv[0], -pv[1], -pv[2]);
        const pivot = new THREE.Group();
        pivot.add(mesh);
        pivot.visible = false;
        holder.add(pivot);
        hammer = pivot;
      }
    }
    // Tourne-disque : étiquette aux couleurs du disque, posée sur le vinyle et tournant avec lui.
    let label = null;
    if (r.model === 'jukebox' && parts.platter && r.disc?.color) {
      label = new THREE.MeshBasicMaterial({ color: new THREE.Color(r.disc.color) });
      label.userData.base = new THREE.Color(r.disc.color);
      const pv = r.frame.pivots.platter, top = r.frame.vinyl + 0.25 / 16 + 0.002;
      for (const b of pixelDisc(8, 8, 2, 0, 1, 'l')) {
        const geo = new THREE.BoxGeometry((b[3] - b[0]) / 16 - 0.004, 0.004, (b[5] - b[2]) / 16 - 0.004);
        label.userData.geos = [...(label.userData.geos ?? []), geo];
        const m = new THREE.Mesh(geo, label);
        m.position.set((b[0] + b[3]) / 32 - pv[0], top - pv[1], (b[2] + b[5]) / 32 - pv[2]);
        parts.platter.pivot.add(m);
      }
    }
    // Lingot chauffé (forge).
    let hot = null;
    if (r.model === 'smithing') {
      const s = r.frame.ingot;
      hot = new THREE.Mesh(new THREE.BoxGeometry(s[0] * 0.9, s[1], s[2] * 0.7), hotMaterial());
      hot.visible = false;
      holder.add(hot);
    }
    const items = [];
    const ids = r.model === 'fletching' ? ['fleche'] : r.made;
    ids.forEach((id, i) => {
      const held = buildHeldItem(id);
      if (held.kind === 'none') { disposeHeldItem(held); return; }
      held.group.visible = false;
      held.group.traverse((o) => { o.castShadow = false; });
      root.add(held.group);
      items.push({ held, i, base: held.kind === 'block' ? 0.24 : 0.4 });
    });
    root.position.set(r.x, r.y, r.z);
    this.scene.add(root);
    r.mesh = { root, inner, holder, parts, geos, glow, haloMat, hot, items, hammer, label };
  }

  once(r, key, t) {
    if (r.t < t || r.fired.has(key)) return false;
    r.fired.add(key);
    return true;
  }

  // --- Effets --------------------------------------------------------------------------------------

  spark(x, y, z, n, speed, color, size = 0.05, gravity = -6, life = 0.45) {
    const P = this.particles;
    if (!P) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random());
      const white = Math.random() < 0.3;
      P.pool.spawn(x, y, z, Math.cos(a) * sp, speed * (0.6 + Math.random() * 0.9), Math.sin(a) * sp,
        life * (0.6 + Math.random() * 0.8), size * (0.7 + Math.random() * 0.8),
        white ? 1 : color[0], white ? 0.95 : color[1], white ? 0.8 : color[2], 1, SHAPE.GLOW, gravity, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  dot(x, y, z, color, size, life, vy = 0, shape = SHAPE.SQUARE, drag = 8) {
    this.particles?.pool.spawn(x, y, z, 0, vy, 0, life, size, color[0], color[1], color[2], 1, shape, 0, drag, FLAG.FADE);
  }

  // --- Scénarios -----------------------------------------------------------------------------------

  stepSmithing(r) {
    const F = r.frame, X = r.x, Y = r.y, Z = r.z;
    const t = r.t;
    const head = [X + F.head[0], Y + F.head[1] + 1 / 16, Z + F.head[2]];
    // Marteau : se lève, puis quatre coups de plus en plus forts.
    const k = t - FORGE.start;
    const i = Math.floor(k / FORGE.period);
    r.pose.hammer = { angle: k > 0 && i < FORGE.hits.length ? hammerAngle(k - i * FORGE.period, FORGE.hits[i]) + 0.04 : k > 0 ? 0.04 : Math.min(0.04, t * 0.2) };
    FORGE.hits.forEach((force, n) => {
      if (!this.once(r, `hit${n}`, FORGE.start + n * FORGE.period + 0.28)) return;
      r.squashVel -= 2 * force;
      r.flat = (r.flat ?? 0) + 0.12;
      this.events?.emit('forge:hit', { x: head[0], y: head[1], z: head[2], force });
      this.spark(head[0], head[1] + 0.02, head[2], Math.round(14 + 22 * force * force), 2.6 * force, [1, 0.55, 0.12]);
      this.spark(head[0], head[1], head[2], 6, 1.2, [1, 0.85, 0.4], 0.07, -2, 0.3);
    });
    // Lingot : chauffé au blanc, il rougeoie, se refroidit en sortant de la trempe.
    let heat = t < FORGE.dunk ? 1 - Math.max(0, t - FORGE.start) / (FORGE.dunk - FORGE.start) * 0.35 : Math.max(0, 0.65 - (t - FORGE.dunk) / FORGE.quench * 0.65);
    if (t < 0.25) heat = t / 0.25;
    r.heat = heat;
    // Petites braises qui s'envolent du lingot tant qu'il est chaud.
    if (heat > 0.5 && t < FORGE.steam && Math.random() < 0.5) this.dot(head[0] + (Math.random() - 0.5) * 0.15, head[1] + 0.02, head[2] + (Math.random() - 0.5) * 0.1, [1, 0.5, 0.1], 0.03, 0.6, 0.5, SHAPE.GLOW, 1);
    if (this.once(r, 'dunk', FORGE.dunk)) this.events?.emit('forge:dunk', { x: X + F.bucket[0], y: Y + F.bucket[1], z: Z + F.bucket[2] });
    if (this.once(r, 'steam', FORGE.steam - FORGE.quench + 0.05)) {
      // Vapeur : gros pixels blancs qui montent en s'élargissant, gouttes projetées.
      this.events?.emit('forge:quench', { x: X + F.bucket[0], y: Y + F.bucket[1], z: Z + F.bucket[2] });
      const P = this.particles;
      if (P) {
        for (let n = 0; n < 34; n++) {
          const a = Math.random() * Math.PI * 2, sp = 0.2 + Math.random() * 0.5;
          P.pool.spawn(X + F.bucket[0] + Math.cos(a) * 0.1, Y + F.bucket[1] + 0.05, Z + F.bucket[2] + Math.sin(a) * 0.1,
            Math.cos(a) * sp, 0.9 + Math.random() * 1.4, Math.sin(a) * sp, 0.8 + Math.random() * 0.9, 0.06 + Math.random() * 0.07,
            0.92, 0.94, 0.96, 0.85, SHAPE.SQUARE, -0.4, 1.5, FLAG.FADE);
        }
        for (let n = 0; n < 12; n++) {
          const a = Math.random() * Math.PI * 2;
          P.pool.spawn(X + F.bucket[0], Y + F.bucket[1] + 0.05, Z + F.bucket[2], Math.cos(a) * 1.2, 2 + Math.random() * 1.5, Math.sin(a) * 1.2,
            0.5, 0.035, 0.45, 0.65, 0.85, 1, SHAPE.SQUARE, 9, 0.2, FLAG.FADE);
        }
      }
    }
    if (this.once(r, 'pop', FORGE.steam)) this.events?.emit('workbench:craft', { x: X + 0.5, y: Y + 1, z: Z + 0.5 });
  }

  stepCartography(r) {
    const F = r.frame, t = r.t;
    // Boussole : s'affole (trois tours et demi), puis oscille et se cale au nord.
    const k = Math.min(1, t / 1.5);
    const settle = t > 1.5 ? Math.sin((t - 1.5) * 18) * 0.25 * Math.exp(-(t - 1.5) * 5) : 0;
    r.pose.compass = { angle: (1 - (1 - k) ** 3) * Math.PI * 8 + settle, lift: Math.sin(Math.min(1, t / 0.2) * Math.PI) * 0.03 };
    r.pose.map = { lift: t < 0.4 ? Math.sin(t / 0.4 * Math.PI) * 0.04 : 0 };
    if (this.once(r, 'page', 0.01)) this.events?.emit('book:page', {});
    // Itinéraire : pointillés d'encre tracés point par point sur la carte, puis une croix dorée.
    const m = F.map, y = r.y + m[4] + 0.004;
    const rnd = (n) => { const s = Math.sin(r.seed + n * 12.9898) * 43758.5453; return s - Math.floor(s); };
    const pts = [];
    for (let n = 0; n < 6; n++) pts.push([m[0] + 0.15 + (m[3] - m[0] - 0.3) * rnd(n), m[2] + 0.15 + (m[5] - m[2] - 0.3) * rnd(n + 50)]);
    const steps = 48;
    for (let s = 0; s < steps; s++) {
      if (!this.once(r, `ink${s}`, 0.25 + s * (1.25 / steps)) || s % 2) continue;
      const u = (s / steps) * (pts.length - 1), seg = Math.floor(u), f = u - seg;
      const a = pts[seg], b = pts[Math.min(pts.length - 1, seg + 1)];
      this.dot(r.x + a[0] + (b[0] - a[0]) * f, y, r.z + a[1] + (b[1] - a[1]) * f, [0.45, 0.08, 0.06], 0.035, 1.6 - s * 0.012);
      if (s % 8 === 0) this.events?.emit('carto:scratch', {});
    }
    if (this.once(r, 'mark', 1.55)) {
      const e = pts[pts.length - 1];
      for (const d of [-2, -1, 0, 1, 2]) {
        this.dot(r.x + e[0] + d / 32, y + 0.002, r.z + e[1] + d / 32, [0.95, 0.72, 0.15], 0.045, 1.0, 0, SHAPE.GLOW);
        if (d) this.dot(r.x + e[0] + d / 32, y + 0.002, r.z + e[1] - d / 32, [0.95, 0.72, 0.15], 0.045, 1.0, 0, SHAPE.GLOW);
      }
      this.spark(r.x + e[0], y + 0.03, r.z + e[1], 16, 0.9, [1, 0.8, 0.3], 0.045, -1.5, 0.8);
      this.events?.emit('carto:mark', { x: r.x + e[0], y, z: r.z + e[1] });
      r.markAt = e;
    }
  }

  stepFletching(r) {
    const F = r.frame, t = r.t, P = this.particles;
    const cx = r.x + 0.5, cy = r.y + 1.15, cz = r.z + 0.5;
    // Plumes : s'envolent du tas en spirale vers le centre, au-dessus du plateau.
    if (P && t < 0.7 && Math.random() < 0.9) {
      for (let n = 0; n < 2; n++) {
        const fx = r.x + F.feathers[0] + (Math.random() - 0.5) * 0.25, fz = r.z + F.feathers[2] + (Math.random() - 0.5) * 0.25;
        const dx = cx - fx, dz = cz - fz;
        const red = Math.random() < 0.3;
        P.pool.spawn(fx, r.y + F.feathers[1] + 0.02, fz, dx * 1.8 - dz * 2.2, 1.6 + Math.random(), dz * 1.8 + dx * 2.2,
          0.6 + Math.random() * 0.3, 0.04 + Math.random() * 0.03, red ? 0.85 : 0.97, red ? 0.22 : 0.96, red ? 0.16 : 0.92, 1, SHAPE.SQUARE, 1.5, 2.5, FLAG.FADE | FLAG.SHRINK);
      }
    }
    if (this.once(r, 'pluck', 0.02)) this.events?.emit('fletch:feathers', { x: cx, y: cy, z: cz });
    if (this.once(r, 'ready', 0.7)) this.spark(cx, cy, cz, 14, 0.9, [1, 0.95, 0.8], 0.04, -1, 0.5);
    if (this.once(r, 'shoot', 1.25)) this.events?.emit('fletch:shoot', { x: cx, y: cy, z: cz });
    // Sillage de duvet derrière la flèche lancée.
    if (P && t > 1.25 && t < 1.6) {
      const k = (t - 1.25) / 0.35;
      const d = 2.6 * k * k;
      P.pool.spawn(cx + F.front[0] * d, cy, cz + F.front[2] * d, 0, 0.1, 0, 0.5, 0.035, 0.97, 0.96, 0.92, 1, SHAPE.SQUARE, -0.2, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  stepLoom(r) {
    const F = r.frame, t = r.t, P = this.particles;
    // Trois passes de navette (0,6 s chacune) ; le battant tasse à la fin de chaque passe.
    const pass = Math.min(2, Math.floor(t / 0.6)), k = Math.min(1, (t - pass * 0.6) / 0.42);
    const [lo, hi] = F.shuttleRange;
    const stops = [0, hi, lo, hi];
    const s = t < 1.8 ? stops[pass] + (stops[pass + 1] - stops[pass]) * ease(k) : hi * (1 - ease((t - 1.8) / 0.3));
    r.pose.shuttle = { along: s };
    const bk = t - pass * 0.6 - 0.42;
    const beat = t < 1.8 && bk > 0 && bk < 0.18 ? Math.sin(bk / 0.18 * Math.PI) : 0;
    r.pose.beater = { beat: beat * 1.6 / 16 };
    for (let n = 0; n < 3; n++) {
      if (this.once(r, `beat${n}`, n * 0.6 + 0.5)) {
        this.events?.emit('loom:beat', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5 });
        r.squashVel -= 0.5;
      }
      if (this.once(r, `throw${n}`, n * 0.6 + 0.01)) this.events?.emit('loom:shuttle', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5 });
    }
    // Brins de laine qui volent derrière la navette.
    if (P && t < 1.8 && k < 1 && Math.random() < 0.7) {
      const p = [r.x + F.shuttle[0] + F.along[0] * s, r.y + F.shuttle[1], r.z + F.shuttle[2] + F.along[2] * s];
      const c = [[0.72, 0.18, 0.16], [0.2, 0.38, 0.62], [0.92, 0.86, 0.66]][Math.floor(Math.random() * 3)];
      P.pool.spawn(p[0], p[1], p[2], (Math.random() - 0.5) * 0.6, 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6,
        0.7, 0.03, c[0], c[1], c[2], 1, SHAPE.SQUARE, 0.8, 2, FLAG.FADE);
    }
    // Le tissu monte d'une duite par passe, puis s'enroule sur l'ensouple du bas (quart de tour).
    const grown = Math.min(3, Math.floor((t - 0.5) / 0.6) + 1) * 0.12;
    const roll = t > 1.85 ? ease((t - 1.85) / 0.35) : 0;
    r.pose.cloth = { scaleY: 1 + (t > 0.5 ? grown : 0) * (1 - roll) };
    r.pose.roll = { angle: roll * Math.PI / 2 };
  }

  /** Onde de choc carrée : des pixels partent du bord d'un carré et s'écartent en restant carrés. */
  squareRing(x, y, z, n, speed, color, size = 0.04, life = 0.35) {
    const P = this.particles;
    if (!P) return;
    for (let i = 0; i < n; i++) {
      const u = (i / n) * 4, side = Math.floor(u), f = (u - side) * 2 - 1;
      const d = side === 0 ? [f, 1] : side === 1 ? [1, -f] : side === 2 ? [-f, -1] : [-1, f];
      P.pool.spawn(x + d[0] * 0.06, y, z + d[1] * 0.06, d[0] * speed, 0.15, d[1] * speed, life, size, color[0], color[1], color[2], 1, SHAPE.SQUARE, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Spirale de runes autour d'un point (enclume, meule). */
  runes(x, y, z, n, color, up = 1.2) {
    const P = this.particles;
    if (!P) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, rr = 0.12 + Math.random() * 0.15;
      P.pool.spawn(x + Math.cos(a) * rr, y + Math.random() * 0.1, z + Math.sin(a) * rr, -Math.sin(a) * 1.4, up * (0.6 + Math.random() * 0.6), Math.cos(a) * 1.4,
        0.7 + Math.random() * 0.4, 0.06 + Math.random() * 0.03, color[0], color[1], color[2], 1, SHAPE.RUNE, -0.3, 2.2, FLAG.FADE);
    }
  }

  stepAnvil(r) {
    const F = r.frame, t = r.t;
    const face = [r.x + F.face[0], r.y + F.face[1] + 0.02, r.z + F.face[2]];
    // Marteau : trois frappes de plus en plus fortes (même geste que l'établi et la forge).
    let angle = 0.5;
    ANVIL.hits.forEach((h, n) => { if (t >= h - 0.05 && t < h + ANVIL.strike + 0.12) angle = hammerAngle(t - h, ANVIL.forces[n]); });
    if (t < ANVIL.hits[0] - 0.05) angle = 0.5;
    if (t >= ANVIL.hits[2] + ANVIL.strike + 0.12) angle = 0.08;   // posé sur la pièce, puis remonte tout droit
    r.pose.hammer = { angle };
    ANVIL.hits.forEach((h, n) => {
      if (!this.once(r, `hit${n}`, h + ANVIL.strike)) return;
      const force = ANVIL.forces[n];
      r.squashVel -= 2.4 * force;
      r.flash = 1;
      this.events?.emit('anvil:clang', { x: face[0], y: face[1], z: face[2], force });
      this.spark(face[0], face[1] + 0.03, face[2], Math.round(16 + 26 * force * force), 2.8 * force, [1, 0.6, 0.15]);
      this.spark(face[0], face[1] + 0.02, face[2], 8, 1.3, [1, 0.9, 0.5], 0.075, -2, 0.3);
      this.squareRing(face[0], face[1] + 0.01, face[2], 28, 1.6 + force, [1, 0.85, 0.55], 0.035, 0.3);
      if (n === ANVIL.hits.length - 1) this.squareRing(face[0], r.y + 0.02, face[2], 36, 2.2, [0.75, 0.72, 0.68], 0.06, 0.45); // poussière au sol
    });
    r.flash = Math.max(0, (r.flash ?? 0) - 0.08);
    // La pièce s'élève dans un tourbillon de runes dorées, puis file vers le joueur.
    if (t > ANVIL.rise && t < ANVIL.fly && Math.random() < 0.7) this.runes(face[0], face[1] + 0.1 + (t - ANVIL.rise) * 0.5, face[2], 1, Math.random() < 0.5 ? [1, 0.8, 0.3] : [0.75, 0.5, 1], 0.8);
    if (this.once(r, 'rise', ANVIL.rise)) this.spark(face[0], face[1] + 0.2, face[2], 20, 1, [1, 0.85, 0.45], 0.045, -1, 0.7);
    if (this.once(r, 'pop', ANVIL.fly)) this.events?.emit('workbench:craft', { x: face[0], y: face[1] + 0.5, z: face[2] });
  }

  stepGrindstone(r) {
    const F = r.frame, t = r.t, P = this.particles, dt = r.dt ?? 0;
    // Régime : la manivelle lance la roue, palier, puis elle ralentit et s'arrête.
    const top = 17;
    const w = t < GRIND.spinUp ? top * ease(t / GRIND.spinUp) : t < GRIND.release ? top : top * Math.max(0, 1 - (t - GRIND.release) / 0.45);
    r.spin += w * dt;
    r.pose.wheel = { angle: r.spin };
    if (this.once(r, 'spin', 0.01)) this.events?.emit('grind:spin', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5, dur: GRIND.release + 0.3 });
    const c = [r.x + F.contact[0] + F.front[0] * 0.02, r.y + F.contact[1], r.z + F.contact[2] + F.front[2] * 0.02];
    // Étincelles arrachées au point de contact : elles partent vers le bas et vers l'avant.
    const pressed = t > 0.2 && t < GRIND.release;
    if (P && pressed && w > 6) {
      for (let n = 0; n < 6; n++) {
        const sp = 1.6 + Math.random() * 2.2;
        const white = Math.random() < 0.25;
        P.pool.spawn(c[0], c[1] - 0.03, c[2], F.front[0] * sp * 0.9 + (Math.random() - 0.5) * 0.8, -sp * 0.6 + Math.random() * 0.8, F.front[2] * sp * 0.9 + (Math.random() - 0.5) * 0.8,
          0.3 + Math.random() * 0.4, 0.04 + Math.random() * 0.035, 1, white ? 0.95 : 0.55 + Math.random() * 0.25, white ? 0.8 : 0.12, 1, SHAPE.GLOW, -9, 0.4, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
      }
      // Gouttes d'eau de l'auge projetées par la roue.
      if (Math.random() < 0.25) {
        P.pool.spawn(r.x + F.tray[0], r.y + F.tray[1] + 0.02, r.z + F.tray[2], F.front[0] * 1.2 + (Math.random() - 0.5) * 0.6, 1 + Math.random(), F.front[2] * 1.2 + (Math.random() - 0.5) * 0.6,
          0.5, 0.03, 0.45, 0.62, 0.78, 1, SHAPE.SQUARE, 9, 0.2, FLAG.FADE | FLAG.COLLIDE);
      }
    }
    // Les enchantements s'arrachent de l'objet en runes violettes...
    if (t > GRIND.runes[0] && t < GRIND.runes[1] && Math.random() < 0.55) this.runes(c[0] + F.front[0] * 0.12, c[1] + 0.05, c[2] + F.front[2] * 0.12, 1, Math.random() < 0.7 ? [0.72, 0.42, 1] : [0.95, 0.75, 1], 1.4);
    if (this.once(r, 'runes', GRIND.runes[0])) this.events?.emit('grind:runes', { x: c[0], y: c[1], z: c[2] });
    // ...et retombent en perles d'expérience vertes.
    if (this.once(r, 'xp', GRIND.xp) && P) {
      for (let n = 0; n < 18; n++) {
        const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 1.2;
        P.pool.spawn(c[0], c[1] + 0.35, c[2], Math.cos(a) * sp, 1.6 + Math.random() * 1.4, Math.sin(a) * sp, 0.8 + Math.random() * 0.4, 0.055 + Math.random() * 0.03,
          0.55 + Math.random() * 0.3, 1, 0.25, 1, SHAPE.GLOW, -7, 0.6, FLAG.FADE | FLAG.COLLIDE);
      }
      this.squareRing(c[0], c[1] + 0.3, c[2], 24, 1.4, [0.6, 1, 0.35], 0.04, 0.4);
    }
    if (this.once(r, 'pop', GRIND.release + 0.1)) this.events?.emit('workbench:craft', { x: c[0], y: c[1] + 0.4, z: c[2] });
  }

  stepStonecutter(r) {
    const F = r.frame, t = r.t, P = this.particles, dt = r.dt ?? 0;
    const top = 38;
    const w = t < 0.3 ? top * ease(t / 0.3) : t < SAW.pop + 0.1 ? top : top * Math.max(0, 1 - (t - SAW.pop - 0.1) / 0.5);
    r.spin += w * dt;
    r.pose.blade = { angle: r.spin };
    if (this.once(r, 'spin', 0.01)) this.events?.emit('saw:spin', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5 });
    // Course de la pierre le long de la lame.
    const k = Math.max(0, Math.min(1, (t - SAW.feed[0]) / (SAW.feed[1] - SAW.feed[0])));
    const s = -0.44 + 0.88 * ease(k);
    r.feed = s;
    const cutting = t > SAW.feed[0] && t < SAW.feed[1] && Math.abs(s) < 0.38;
    if (this.once(r, 'cut', SAW.feed[0] + 0.12)) this.events?.emit('saw:cut', { x: r.x + 0.5, y: r.y + 0.6, z: r.z + 0.5, dur: SAW.feed[1] - SAW.feed[0] - 0.2 });
    if (P && cutting) {
      // Point de coupe : le bord d'attaque de la pierre, au ras de la lame.
      const lead = s + 0.1;
      const p = [r.x + F.center[0] + F.along[0] * lead, r.y + F.table + 0.12, r.z + F.center[2] + F.along[2] * lead];
      for (let n = 0; n < 3; n++) {
        // Éclats de pierre : projetés vers l'arrière (contre l'avance) et vers le haut, ils rebondissent.
        const g = 0.45 + Math.random() * 0.25;
        P.pool.spawn(p[0], p[1], p[2], -F.along[0] * (1 + Math.random() * 1.6) + (Math.random() - 0.5) * 0.9, 1.2 + Math.random() * 1.8, -F.along[2] * (1 + Math.random() * 1.6) + (Math.random() - 0.5) * 0.9,
          0.6 + Math.random() * 0.4, 0.03 + Math.random() * 0.035, g, g * 0.98, g * 0.94, 1, SHAPE.SQUARE, 12, 0.3, FLAG.FADE | FLAG.COLLIDE);
      }
      if (Math.random() < 0.6) {
        // Poussière fine qui monte en volutes.
        const g = 0.78 + Math.random() * 0.1;
        P.pool.spawn(p[0], p[1] + 0.05, p[2], (Math.random() - 0.5) * 0.3, 0.3 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3,
          0.9 + Math.random() * 0.5, 0.06 + Math.random() * 0.05, g, g, g * 0.97, 0.7, SHAPE.SOFT, -0.2, 1.5, FLAG.FADE);
      }
      if (Math.random() < 0.35) this.spark(p[0], p[1] + 0.08, p[2], 2, 1.5, [1, 0.95, 0.85], 0.03, -7, 0.25);
    }
    if (this.once(r, 'pop', SAW.pop)) {
      const p = [r.x + F.center[0] + F.along[0] * s, r.y + F.table + 0.1, r.z + F.center[2] + F.along[2] * s];
      this.squareRing(p[0], p[1], p[2], 24, 1.3, [1, 1, 0.95], 0.04, 0.35);
      this.events?.emit('workbench:craft', { x: p[0], y: p[1] + 0.3, z: p[2] });
    }
  }

  /** Enclume brisée : chaque pièce part de son côté en tournoyant, rebondit, puis s'efface. */
  shatter({ x, y, z, num }) {
    const def = BLOCK_DEFS[num];
    if (!this.enabled || def?.model !== 'anvil' || !this.near(x, y, z)) return null;
    const names = [...new Set(modelBoxes(def).map((b) => b[6]))];
    const r = { x, y, z, num, model: 'shatter', state: 'run', t: 0, frame: { pivots: {}, axes: {} }, pose: {}, squash: 0, squashVel: 0, fired: new Set(), shards: [] };
    const material = getTerrainMaterial();
    if (this.scene && material) {
      const split = splitStation(meshOne(num), def, Object.fromEntries(names.map((n) => [n, [n]])));
      const root = new THREE.Group();
      root.name = 'enclume-brisee';
      const geos = [];
      for (const [name, buf] of Object.entries(split)) {
        if (!buf.idx.length) continue;
        const geo = geometryFrom(buf);
        geos.push(geo);
        const mesh = new THREE.Mesh(geo, material);
        mesh.castShadow = true;
        const bs = boxesOf(def, name);
        const c = bs.length ? center(bs[0]) : [0.5, 0.5, 0.5];
        mesh.position.set(-c[0], -c[1], -c[2]);
        const g = new THREE.Group();
        g.position.set(c[0], c[1], c[2]);
        g.add(mesh);
        root.add(g);
        const out = [c[0] - 0.5, 0, c[2] - 0.5];
        const len = Math.hypot(out[0], out[2]) || 1;
        const sp = 1.4 + Math.random() * 1.6;
        r.shards.push({
          g, half: bs.length ? (bs[0][4] - bs[0][1]) / 2 : 0.05,
          v: [out[0] / len * sp + (Math.random() - 0.5), 2.5 + Math.random() * 2.5 + c[1] * 2, out[2] / len * sp + (Math.random() - 0.5)],
          axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), w: 6 + Math.random() * 10, a: 0,
        });
      }
      root.position.set(x, y, z);
      this.scene.add(root);
      r.mesh = { root, inner: root, holder: root, parts: {}, geos, glow: null, haloMat: null, hot: null, items: [], hammer: null };
      this.light(r);
    }
    // Fracas : poussière, éclats de fonte, étincelles.
    const P = this.particles;
    if (P) {
      for (let n = 0; n < 26; n++) {
        const a = Math.random() * Math.PI * 2, sp = 0.4 + Math.random() * 1.2, g = 0.5 + Math.random() * 0.15;
        P.pool.spawn(x + 0.5, y + 0.3 + Math.random() * 0.4, z + 0.5, Math.cos(a) * sp, 0.3 + Math.random() * 0.8, Math.sin(a) * sp, 1 + Math.random() * 0.8, 0.1 + Math.random() * 0.08, g, g, g * 0.97, 0.75, SHAPE.SOFT, -0.3, 1.8, FLAG.FADE);
      }
      for (let n = 0; n < 30; n++) {
        const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 3, g = 0.12 + Math.random() * 0.15;
        P.pool.spawn(x + 0.5, y + 0.6, z + 0.5, Math.cos(a) * sp, 2 + Math.random() * 3, Math.sin(a) * sp, 0.9 + Math.random() * 0.6, 0.035 + Math.random() * 0.04, g, g, g * 1.1, 1, SHAPE.SQUARE, 14, 0.2, FLAG.FADE | FLAG.COLLIDE);
      }
      this.spark(x + 0.5, y + 0.8, z + 0.5, 30, 3, [1, 0.6, 0.15]);
      this.squareRing(x + 0.5, y + 0.03, z + 0.5, 40, 2.6, [0.7, 0.68, 0.64], 0.07, 0.5);
    }
    this.events?.emit('anvil:shatter', { x: x + 0.5, y: y + 0.5, z: z + 0.5 });
    this.runs.push(r);
    return r;
  }

  stepShatter(r, dt) {
    const fade = r.t > 1.2 ? Math.max(0, 1 - (r.t - 1.2) / 0.45) : 1;
    for (const sh of r.shards) {
      sh.v[1] -= 16 * dt;
      const p = sh.g.position;
      p.x += sh.v[0] * dt; p.y += sh.v[1] * dt; p.z += sh.v[2] * dt;
      if (p.y < sh.half && sh.v[1] < 0) {
        p.y = sh.half;
        sh.v[1] *= -0.35; sh.v[0] *= 0.55; sh.v[2] *= 0.55; sh.w *= 0.5;
      }
      sh.a += sh.w * dt;
      sh.g.quaternion.setFromAxisAngle(sh.axis, sh.a);
      sh.g.scale.setScalar(Math.max(0.001, fade));
    }
  }

  stepAlembic(r) {
    const F = r.frame, t = r.t, P = this.particles;
    const X = r.x, Y = r.y, Z = r.z;
    // Pression : la cucurbite tremble de plus en plus, les fioles bouillonnent.
    if (t < BREW.pop && Math.random() < 0.25 + t * 0.5) r.squashVel += (Math.random() - 0.5) * 0.9 * (0.3 + t);
    if (P && t < BREW.sparkle + 0.3 && Math.random() < 0.6) {
      const i = Math.floor(Math.random() * F.vials.length), v = F.vials[i], c = VIAL_COLORS[i % 3];
      P.pool.spawn(X + v[0] + (Math.random() - 0.5) * 0.06, Y + v[1] + 0.1, Z + v[2] + (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.1, 0.35 + Math.random() * 0.3, (Math.random() - 0.5) * 0.1,
        0.6 + Math.random() * 0.4, 0.035 + Math.random() * 0.03, c[0], c[1], c[2], 0.9, SHAPE.BUBBLE, -0.4, 1.5, FLAG.FADE);
    }
    if (P && t < BREW.pop && Math.random() < 0.3) {
      // Filets de vapeur à la jointure du chapiteau.
      const d = F.pivots.dome, a = Math.random() * Math.PI * 2;
      P.pool.spawn(X + d[0] + Math.cos(a) * 0.17, Y + d[1], Z + d[2] + Math.sin(a) * 0.17, Math.cos(a) * 0.3, 0.4, Math.sin(a) * 0.3, 0.5, 0.04, 0.94, 0.95, 0.96, 0.7, SHAPE.SQUARE, -0.3, 2, FLAG.FADE);
    }
    if (this.once(r, 'boil', 0.01)) this.events?.emit('brew:boil', { x: X + 0.5, y: Y + 0.6, z: Z + 0.5 });
    // Le chapiteau saute dans un jet de vapeur.
    const k = t - BREW.pop;
    r.pose.dome = { lift: k > 0 ? Math.max(0, Math.sin(Math.min(1, k / 0.45) * Math.PI)) * 0.14 : 0 };
    if (this.once(r, 'pop', BREW.pop)) {
      const d = F.domeTop;
      this.events?.emit('brew:pop', { x: X + d[0], y: Y + d[1], z: Z + d[2] });
      r.squashVel -= 1.6;
      if (P) {
        for (let n = 0; n < 30; n++) {
          const a = Math.random() * Math.PI * 2, sp = 0.3 + Math.random() * 0.6;
          P.pool.spawn(X + d[0], Y + d[1] - 0.1, Z + d[2], Math.cos(a) * sp, 1.2 + Math.random() * 1.6, Math.sin(a) * sp, 0.8 + Math.random() * 0.8, 0.07 + Math.random() * 0.07,
            0.95, 0.96, 0.97, 0.85, SHAPE.SQUARE, -0.5, 1.6, FLAG.FADE);
        }
      }
      this.squareRing(X + d[0], Y + d[1] - 0.12, Z + d[2], 24, 1.3, [1, 0.8, 0.45], 0.035, 0.4);
    }
    // Goutte lumineuse dans le col de cygne, puis dans le ballon.
    if (P && t > BREW.drop[0] && t < BREW.drop[1]) {
      const u = (t - BREW.drop[0]) / (BREW.drop[1] - BREW.drop[0]);
      const pts = [...F.neck, F.flaskTop];
      const seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - seg;
      const a = pts[seg], b = pts[seg + 1];
      const p = [X + a[0] + (b[0] - a[0]) * f, Y + a[1] + (b[1] - a[1]) * f, Z + a[2] + (b[2] - a[2]) * f];
      P.pool.spawn(p[0], p[1], p[2], 0, 0, 0, 0.35, 0.06, 1, 0.75, 0.3, 1, SHAPE.GLOW, 0, 0, FLAG.FADE | FLAG.SHRINK);
      P.pool.spawn(p[0], p[1], p[2], 0, 0, 0, 0.18, 0.035, 1, 1, 0.85, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
    }
    if (this.once(r, 'drip', BREW.drop[1])) {
      const fl = F.flaskTop;
      this.events?.emit('brew:drip', { x: X + fl[0], y: Y + fl[1], z: Z + fl[2] });
      this.spark(X + fl[0], Y + fl[1], Z + fl[2], 18, 0.9, [1, 0.75, 0.3], 0.04, -2, 0.6);
      r.pose.flask = { scaleY: 1 };
      r.flaskHit = t;
    }
    if (r.flaskHit !== undefined) {
      const e = t - r.flaskHit;
      r.pose.flask = { scaleY: 1 + Math.sin(Math.min(1, e / 0.3) * Math.PI) * 0.18 * Math.exp(-e * 3) };
    }
    // Les fioles scintillent, chacune de sa couleur.
    if (this.once(r, 'sparkle', BREW.sparkle)) {
      this.events?.emit('brew:sparkle', { x: X + 0.5, y: Y + 0.5, z: Z + 0.5 });
      F.vials.forEach((v, i) => {
        const c = VIAL_COLORS[i % 3];
        this.spark(X + v[0], Y + v[1] + 0.05, Z + v[2], 12, 0.7, c, 0.045, -0.6, 0.9);
        this.squareRing(X + v[0], Y + v[1] + 0.02, Z + v[2], 12, 0.7, c, 0.03, 0.35);
      });
    }
  }

  /** Infusion en cours : quelques bulles dans le ballon, un filet de vapeur au chapiteau. */
  brewBubble({ x, y, z }) {
    const P = this.particles;
    const num = this.world.getBlock?.(x, y, z);
    const def = BLOCK_DEFS[num];
    if (!P || def?.model !== 'alembic' || !this.near(x, y, z)) return;
    if (this.runs.some((r) => r.x === x && r.y === y && r.z === z && r.state === 'run')) return;
    const F = stationFrame(def);
    for (let n = 0; n < 3; n++) {
      P.pool.spawn(x + F.flaskTop[0] + (Math.random() - 0.5) * 0.05, y + F.flaskTop[1] - 0.05, z + F.flaskTop[2] + (Math.random() - 0.5) * 0.05, 0, 0.25 + Math.random() * 0.2, 0,
        0.5, 0.025 + Math.random() * 0.02, 1, 0.8, 0.4, 0.9, SHAPE.BUBBLE, -0.2, 1, FLAG.FADE);
    }
    const d = F.domeTop;
    P.pool.spawn(x + d[0], y + d[1], z + d[2], (Math.random() - 0.5) * 0.1, 0.35, (Math.random() - 0.5) * 0.1, 1.1, 0.05, 0.95, 0.95, 0.97, 0.5, SHAPE.SOFT, -0.2, 1.2, FLAG.FADE);
    this.events?.emit('brew:bubbling', { x: x + 0.5, y: y + 0.6, z: z + 0.5 });
  }

  /** Objet jeté dans le composteur (result : 'added', 'full', 'missed'). */
  toss({ id, x, y, z, compost }) {
    const num = this.world.getBlock?.(x, y, z);
    const def = BLOCK_DEFS[num];
    if (!this.enabled || def?.model !== 'composter' || !this.near(x, y, z)) return null;
    const r = { x, y, z, num, model: 'toss', state: 'run', t: 0, frame: stationFrame(def), pose: {}, squash: 0, squashVel: 0, fired: new Set(), result: compost, spin: Math.random() * 6 };
    if (this.scene && id) {
      const held = buildHeldItem(id);
      if (held.kind !== 'none') {
        const root = new THREE.Group();
        held.group.traverse((o) => { o.castShadow = false; });
        root.add(held.group);
        root.position.set(x, y, z);
        this.scene.add(root);
        r.mesh = { root, inner: root, holder: root, parts: {}, geos: [], glow: null, haloMat: null, hot: null, items: [{ held, i: 0, base: held.kind === 'block' ? 0.22 : 0.38 }], hammer: null };
        this.light(r);
      } else disposeHeldItem(held);
    }
    this.runs.push(r);
    return r;
  }

  stepToss(r) {
    const t = r.t, F = r.frame, P = this.particles;
    const land = 0.32;
    const it = r.mesh?.items[0];
    if (it) {
      const g = it.held.group;
      const k = Math.min(1, t / land);
      const yTop = 1.45, yEnd = F.fill + 0.06;
      g.visible = t < land + 0.12;
      g.position.set(0.5, yTop + (yEnd - yTop) * k * k, 0.5);
      g.rotation.set(t * 9 + r.spin, t * 6, 0);
      g.scale.setScalar(it.base * (t < land ? 1 : Math.max(0.001, 1 - (t - land) / 0.12)));
    }
    if (this.once(r, 'land', land)) {
      const X = r.x + 0.5, Yf = r.y + F.fill + 0.05, Z = r.z + 0.5;
      this.events?.emit('compost:fill', { x: X, y: Yf, z: Z, result: r.result });
      if (P) {
        const n = r.result === 'missed' ? 5 : 14;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = 0.5 + Math.random() * 1.2;
          const leaf = r.result !== 'missed' && Math.random() < 0.6;
          const c = leaf ? [0.3 + Math.random() * 0.15, 0.5 + Math.random() * 0.2, 0.15] : [0.3, 0.2, 0.11];
          P.pool.spawn(X + Math.cos(a) * 0.2, Yf, Z + Math.sin(a) * 0.2, Math.cos(a) * sp * 0.6, 1.4 + Math.random() * 1.4, Math.sin(a) * sp * 0.6,
            0.7 + Math.random() * 0.4, 0.035 + Math.random() * 0.035, c[0], c[1], c[2], 1, SHAPE.SQUARE, 9, 0.8, FLAG.FADE | FLAG.COLLIDE);
        }
      }
      if (r.result === 'full') {
        this.squareRing(X, r.y + 1.02, Z, 32, 1.2, [0.98, 0.96, 0.9], 0.05, 0.5);
        this.spark(X, r.y + 1.05, Z, 24, 1.1, [1, 0.98, 0.85], 0.05, -1.2, 0.9);
        this.events?.emit('compost:ready', { x: X, y: r.y + 1, z: Z });
      }
    }
  }

  /** Composteur vidé : la poudre d'os jaillit en gerbe blanche. */
  emptied({ key, x, y, z }) {
    const P = this.particles;
    if (key !== 'composteur' || !P || !this.near(x, y, z)) return;
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2, sp = 0.4 + Math.random() * 1.1;
      P.pool.spawn(x + 0.5, y + 0.9, z + 0.5, Math.cos(a) * sp, 2 + Math.random() * 1.8, Math.sin(a) * sp, 0.8 + Math.random() * 0.5, 0.04 + Math.random() * 0.04,
        0.95, 0.94, 0.88, 1, SHAPE.SQUARE, 9, 0.6, FLAG.FADE | FLAG.COLLIDE);
    }
    this.squareRing(x + 0.5, y + 1.01, z + 0.5, 28, 1.4, [0.98, 0.96, 0.9], 0.05, 0.45);
    this.events?.emit('compost:empty', { x: x + 0.5, y: y + 1, z: z + 0.5 });
  }

  /** Potion prête dans l'alambic (x, y, z). */
  brewed({ x, y, z }) {
    return this.play({ x, y, z, num: this.world.getBlock?.(x, y, z) });
  }

  stepBell(r) {
    const F = r.frame, t = r.t;
    const a = bellAngle(r.rings, t);
    // Le battant suit avec un temps de retard (il frappe la robe aux extrémités du balancement).
    r.pose.bell = { angle: a };
    r.pose.clapper = { angle: bellAngle(r.rings, t - 0.07) * 1.25 };
    // Ondes dorées carrées et notes lumineuses à chaque bout de course.
    const half = Math.PI / BELL.omega;
    r.rings.forEach((t0, n) => {
      for (let i = 0; i < 4; i++) {
        if (!this.once(r, `wave${n}_${i}`, t0 + half * (i + 0.5))) continue;
        const k = Math.exp(-BELL.damp * half * (i + 0.5));
        const p = [r.x + F.lip[0], r.y + F.lip[1] + 0.15, r.z + F.lip[2]];
        this.squareRing(p[0], p[1], p[2], 24 + Math.round(16 * k), 1 + 1.8 * k, [1, 0.82, 0.38], 0.04 + 0.03 * k, 0.45);
        if (this.particles) {
          for (let j = 0; j < 3; j++) {
            const ang = Math.random() * Math.PI * 2;
            this.particles.pool.spawn(p[0], p[1] + 0.2, p[2], Math.cos(ang) * 0.6, 0.8 + Math.random() * 0.5, Math.sin(ang) * 0.6, 1, 0.06, 1, 0.85, 0.4, 1, SHAPE.GLOW, -0.2, 1.4, FLAG.FADE);
          }
        }
      }
    });
  }

  /** Livre posé sur le pupitre (ou repris) : pages qui volettent, lettres dorées qui montent. */
  lecternFx({ x, y, z, put }) {
    const P = this.particles;
    if (!P || !this.near(x, y, z)) return;
    this.events?.emit('book:page', { x: x + 0.5, y: y + 1, z: z + 0.5 });
    for (let i = 0; i < (put ? 14 : 8); i++) {
      const a = Math.random() * Math.PI * 2, sp = 0.3 + Math.random() * 0.6;
      P.pool.spawn(x + 0.5 + Math.cos(a) * 0.2, y + 1.02, z + 0.5 + Math.sin(a) * 0.2, Math.cos(a) * sp, 0.8 + Math.random() * 0.8, Math.sin(a) * sp,
        0.9 + Math.random() * 0.5, 0.05 + Math.random() * 0.03, 0.95, 0.92, 0.82, 1, SHAPE.SQUARE, 1.2, 2.2, FLAG.FADE | FLAG.SHRINK);
    }
    if (put) this.runes(x + 0.5, y + 1.05, z + 0.5, 10, [1, 0.85, 0.45], 1);
  }

  /** Chaudron rempli, vidé ou mis à la lave : éclaboussures, ronds dans l'eau, bulles ou fumée. */
  cauldronFx({ x, y, z, from, to }) {
    const P = this.particles;
    if (!P || !this.near(x, y, z)) return;
    const a = BLOCK_DEFS[from]?.state ?? {}, b = BLOCK_DEFS[to]?.state ?? {};
    const surf = (st) => (st.lave ? 14 : 4 + 3.4 * (st.level ?? 0)) / 16;
    const yS = y + Math.max(surf(a), surf(b)) + 0.01;
    if (b.lave || a.lave) {
      // Lave : gros bouillons orangés, braises, fumée noire.
      for (let i = 0; i < 16; i++) {
        P.pool.spawn(x + 0.25 + Math.random() * 0.5, yS, z + 0.25 + Math.random() * 0.5, (Math.random() - 0.5) * 0.4, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 0.4,
          0.5 + Math.random() * 0.4, 0.04 + Math.random() * 0.03, 1, 0.45 + Math.random() * 0.3, 0.08, 1, SHAPE.GLOW, -6, 0.6, FLAG.FADE | FLAG.SHRINK);
      }
      for (let i = 0; i < 8; i++) {
        P.pool.spawn(x + 0.5, yS + 0.1, z + 0.5, (Math.random() - 0.5) * 0.3, 0.5 + Math.random() * 0.4, (Math.random() - 0.5) * 0.3, 1.2 + Math.random() * 0.6, 0.1 + Math.random() * 0.06, 0.2, 0.18, 0.17, 0.7, SHAPE.SOFT, -0.3, 1.2, FLAG.FADE);
      }
      this.events?.emit('brew:bubbling', { x: x + 0.5, y: yS, z: z + 0.5 });
      return;
    }
    // Eau : gouttes qui sautent, ronds carrés qui s'élargissent à la surface, quelques bulles.
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2, sp = 0.3 + Math.random() * 0.7;
      P.pool.spawn(x + 0.5, yS, z + 0.5, Math.cos(ang) * sp, 1.5 + Math.random() * 1.5, Math.sin(ang) * sp, 0.6, 0.035 + Math.random() * 0.025, 0.55, 0.72, 0.95, 1, SHAPE.SQUARE, 10, 0.3, FLAG.FADE | FLAG.COLLIDE);
    }
    this.squareRing(x + 0.5, yS, z + 0.5, 20, 0.5, [0.75, 0.88, 1], 0.03, 0.55);
    this.squareRing(x + 0.5, yS, z + 0.5, 12, 0.25, [0.85, 0.94, 1], 0.03, 0.7);
    for (let i = 0; i < 5; i++) P.pool.spawn(x + 0.3 + Math.random() * 0.4, yS - 0.05, z + 0.3 + Math.random() * 0.4, 0, 0.3, 0, 0.5, 0.03, 0.8, 0.9, 1, 0.9, SHAPE.BUBBLE, -0.2, 1, FLAG.FADE);
  }

  /** Feu de camp allumé (gerbe de flammes et d'étincelles) ou éteint (nuage de fumée, braises qui meurent). */
  campfireFx({ x, y, z, soul }, lit) {
    const P = this.particles;
    if (!P || !this.near(x, y, z)) return;
    const c0 = soul ? [0.35, 0.85, 1] : [1, 0.55, 0.12];
    if (lit) {
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, sp = 0.2 + Math.random() * 0.6;
        P.pool.spawn(x + 0.5 + Math.cos(a) * 0.15, y + 0.2, z + 0.5 + Math.sin(a) * 0.15, Math.cos(a) * sp, 1.6 + Math.random() * 1.6, Math.sin(a) * sp,
          0.5 + Math.random() * 0.4, 0.07 + Math.random() * 0.06, c0[0], c0[1], c0[2], 1, SHAPE.GLOW, -1.5, 1.4, FLAG.FADE | FLAG.SHRINK);
      }
      this.spark(x + 0.5, y + 0.4, z + 0.5, 22, 1.6, soul ? [0.5, 0.9, 1] : [1, 0.7, 0.2], 0.035, -3, 0.9);
      this.squareRing(x + 0.5, y + 0.05, z + 0.5, 28, 1.4, c0, 0.04, 0.4);
      this.events?.emit('campfire:whoosh', { x: x + 0.5, y: y + 0.4, z: z + 0.5 });
    } else {
      for (let i = 0; i < 22; i++) {
        const g = 0.35 + Math.random() * 0.3;
        P.pool.spawn(x + 0.3 + Math.random() * 0.4, y + 0.3, z + 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.5, 0.6 + Math.random() * 0.9, (Math.random() - 0.5) * 0.5,
          1.4 + Math.random() * 1, 0.1 + Math.random() * 0.1, g, g, g, 0.8, SHAPE.SOFT, -0.4, 1, FLAG.FADE);
      }
      this.spark(x + 0.5, y + 0.15, z + 0.5, 10, 0.6, c0, 0.03, -2, 0.5);
      this.events?.emit('campfire:hiss', { x: x + 0.5, y: y + 0.3, z: z + 0.5 });
    }
  }

  /**
   * Tourne-disque : le bras se lève, pivote et pose la tête sur les sillons (petit nuage de poussière),
   * le plateau prend sa vitesse (33 tours) ; une onde carrée aux couleurs du disque, puis des notes en
   * pixels qui montent en se balançant (sauf pour un disque à spectacle, qui a le sien : discFX.js).
   */
  stepJukebox(r) {
    const F = r.frame, t = r.t, X = r.x, Y = r.y, Z = r.z;
    const swing = ease(Math.min(1, t / 0.7));
    const lift = t < 0.15 ? t / 0.15 : t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.2);
    r.pose.arm = { angle: F.armAngle * swing, lift: lift * 0.035 };
    const spinUp = Math.min(1, Math.max(0, (t - 0.3) / 1.2));
    r.spin = (r.spin ?? 0) + (r.dt ?? 0) * 3.46 * spinUp * spinUp;
    r.pose.platter = { angle: r.spin };
    const col = r.disc?.color ? new THREE.Color(r.disc.color) : new THREE.Color(0.9, 0.8, 0.5);
    const c = [col.r, col.g, col.b];
    if (this.once(r, 'drop', 0.9)) {
      // La tête se pose : poussière et petite onde carrée sur le vinyle.
      const a = F.armAngle, pv = F.pivots.arm, rx = F.armTip[0] - pv[0], rz = F.armTip[2] - pv[2];
      const hx = pv[0] + rx * Math.cos(a) + rz * Math.sin(a), hz = pv[2] - rx * Math.sin(a) + rz * Math.cos(a);
      for (let i = 0; i < 8; i++) this.dot(X + hx + (Math.random() - 0.5) * 0.06, Y + F.vinyl + 0.02, Z + hz + (Math.random() - 0.5) * 0.06, [0.85, 0.82, 0.75], 0.018, 0.5, 0.15 + Math.random() * 0.2);
      this.squareRing(X + 0.5, Y + F.vinyl + 0.02, Z + 0.5, 24, 0.55, c, 0.03, 0.5);
      this.squareRing(X + 0.5, Y + 0.05, Z + 0.5, 32, 1.3, c, 0.04, 0.45);
      this.events?.emit('jukebox:needle', { x: X + 0.5, y: Y + 0.8, z: Z + 0.5 });
    }
    if (r.disc?.fx || t < 1.2) return;
    r.noteT = (r.noteT ?? 0) - (r.dt ?? 0);
    if (r.noteT <= 0) {
      r.noteT = 0.55 + Math.random() * 0.5;
      this.note(X + 0.5 + (Math.random() - 0.5) * 0.5, Y + 0.95, Z + 0.5 + (Math.random() - 0.5) * 0.5, c);
    }
  }

  /** Note de musique en pixels (♪ ou ♫) : petits cubes lancés ensemble, qui montent et s'effacent. */
  note(x, y, z, color) {
    const P = this.particles;
    if (!P) return;
    const NOTES = [['.##', '.#.', '.#.', '##.', '##.'], ['.####', '.#..#', '.#..#', '##.##', '##.##']];
    const rows = NOTES[Math.random() < 0.6 ? 0 : 1];
    const px = 0.045, vx = (Math.random() - 0.5) * 0.25, vz = (Math.random() - 0.5) * 0.25, vy = 0.55 + Math.random() * 0.2;
    const life = 1.6 + Math.random() * 0.5;
    const k = 0.7 + Math.random() * 0.5;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '#') continue;
        P.pool.spawn(x + (i - row.length / 2) * px, y + (rows.length - j) * px, z, vx, vy, vz, life, px * 1.05,
          Math.min(1, color[0] * k + 0.15), Math.min(1, color[1] * k + 0.15), Math.min(1, color[2] * k + 0.15), 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
      }
    });
  }

  step(r, dt) {
    if (r.state === 'settle') {
      r.wait += dt;
      if (!r.chunk || (r.chunk.meshedVersion ?? 0) >= r.version || r.chunk.disposed || r.wait > MESH_WAIT) this.finish(r, true);
      return;
    }
    if (r.model !== 'shatter' && r.model !== 'toss' && this.world.getBlock && this.world.getBlock(r.x, r.y, r.z) !== r.num) { this.finish(r, true); return; }
    r.t += dt;
    r.dt = dt;
    if (r.model === 'smithing') this.stepSmithing(r);
    else if (r.model === 'cartography') this.stepCartography(r);
    else if (r.model === 'fletching') this.stepFletching(r);
    else if (r.model === 'anvil') this.stepAnvil(r);
    else if (r.model === 'grindstone') this.stepGrindstone(r);
    else if (r.model === 'stonecutter') this.stepStonecutter(r);
    else if (r.model === 'alembic') this.stepAlembic(r);
    else if (r.model === 'bell') this.stepBell(r);
    else if (r.model === 'jukebox') this.stepJukebox(r);
    else if (r.model === 'toss') { this.stepToss(r); if (r.t >= DURATION.toss) this.finish(r, true); return; }
    else if (r.model === 'shatter') { this.stepShatter(r, dt); if (r.t >= DURATION.shatter) this.finish(r, true); return; }
    else this.stepLoom(r);
    r.squashVel += (-300 * r.squash - 16 * r.squashVel) * dt;
    r.squash += r.squashVel * dt;
    if (r.t >= (r.dur ?? DURATION[r.model])) { this.finish(r); return; }
    this.pose(r);
  }

  pose(r) {
    const M = r.mesh;
    if (!M) return;
    const F = r.frame, t = r.t;
    for (const [name, part] of Object.entries(M.parts)) {
      const p = r.pose[name] ?? {};
      const g = part.pivot;
      g.position.set(part.base[0], part.base[1] + (p.lift ?? 0), part.base[2]);
      const ax = F.axes[name];
      if (ax && p.angle !== undefined) g.quaternion.setFromAxisAngle(_axis.set(ax[0], ax[1], ax[2]), p.angle);
      else g.quaternion.identity();
      if (p.along !== undefined) g.position.x += F.along[0] * p.along, g.position.z += F.along[2] * p.along;
      if (p.beat !== undefined) g.position.x += F.beat[0] * p.beat, g.position.z += F.beat[2] * p.beat;
      g.scale.set(1, p.scaleY ?? 1, 1);
    }
    const sq = Math.max(-0.08, Math.min(0.08, r.squash));
    M.inner.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    // Enclume : le marteau descend du ciel, frappe, puis remonte et s'efface.
    if (M.hammer) {
      const h = M.hammer, pv = F.pivots.hammer, ax = F.axes.hammer;
      const inK = ease(t / 0.3), out = t > ANVIL.rise - 0.15 ? ease((t - ANVIL.rise + 0.15) / 0.4) : 0;
      h.visible = inK > 0.01 && out < 0.99;
      h.position.set(pv[0], pv[1] + (1 - inK) * 0.5 + out * 0.45, pv[2]);
      h.quaternion.setFromAxisAngle(_axis.set(ax[0], ax[1], ax[2]), r.pose.hammer?.angle ?? 0.5);
      h.scale.setScalar(Math.max(0.001, F.hammerScale * (0.4 + 0.6 * inK) * (1 - out)));
    }
    // Forge : lingot sous le marteau, puis dans le seau.
    if (M.hot) {
      const on = t < FORGE.steam - FORGE.quench + 0.08;
      M.hot.visible = on;
      if (on) {
        const flat = Math.min(0.5, r.flat ?? 0);
        M.hot.scale.set(1 + flat * 0.6, 1 - flat, 1 + flat * 0.3);
        const c = heatColor(r.heat ?? 1);
        M.hot.material.color.setRGB(c[0], c[1], c[2]);
        let p = [F.head[0], F.head[1] + (1 / 32) * (1 - flat), F.head[2]];
        if (t > FORGE.lastHit + 0.1) {
          // Saisi à la pince : arc jusqu'au seau, plongée.
          const k = Math.min(1, (t - FORGE.lastHit - 0.1) / (FORGE.dunk - FORGE.lastHit + 0.05));
          const b = [F.bucket[0], F.bucket[1] - 0.06, F.bucket[2]];
          p = [p[0] + (b[0] - p[0]) * ease(k), p[1] + (b[1] - p[1]) * k + Math.sin(k * Math.PI) * 0.35, p[2] + (b[2] - p[2]) * ease(k)];
        }
        M.hot.position.set(p[0], p[1], p[2]);
      }
    }
    // Halo : sous la flèche (archerie), sur le seau puis au-dessus de la forge (objet), croix (carte).
    let glowOn = 0, gp = null;
    if (r.model === 'smithing' && t > FORGE.steam - 0.1) { glowOn = Math.min(1, (t - FORGE.steam + 0.1) / 0.2) * (1 - Math.max(0, t - FORGE.steam - 0.9) / 0.5); gp = [F.bucket[0], F.bucket[1] + 0.01, F.bucket[2]]; }
    if (r.model === 'fletching' && t > 0.55 && t < 1.3) { glowOn = Math.min(1, (t - 0.55) / 0.15) * (t > 1.2 ? (1.3 - t) / 0.1 : 1); gp = [0.5, 14 / 16 + 0.01, 0.5]; }
    if (r.model === 'anvil') {
      const rise = t > ANVIL.rise ? Math.min(1, (t - ANVIL.rise) / 0.2) * Math.max(0, 1 - (t - ANVIL.fly) / 0.3) : 0;
      glowOn = Math.max((r.flash ?? 0) * 0.8, rise * 0.7);
      gp = [F.face[0], F.face[1] + 0.006, F.face[2]];
      M.glow.scale.setScalar(0.4 + 0.25 * (r.flash ?? 0));
    }
    if (r.model === 'grindstone' && t > GRIND.runes[0] && t < GRIND.end - 0.3) {
      glowOn = Math.min(1, (t - GRIND.runes[0]) / 0.2) * Math.max(0, 1 - (t - GRIND.release) / 0.35);
      gp = [F.tray[0], F.tray[1] + 0.01, F.tray[2]];
    }
    if (r.model === 'stonecutter' && t > SAW.pop - 0.05 && t < SAW.fly + 0.2) {
      glowOn = Math.min(1, (t - SAW.pop + 0.05) / 0.1) * Math.max(0, 1 - (t - SAW.pop) / 0.5);
      gp = [F.center[0] + F.along[0] * (r.feed ?? 0), F.table + 0.006, F.center[2] + F.along[2] * (r.feed ?? 0)];
    }
    if (r.model === 'alembic' && t > BREW.drop[1] - 0.05) {
      glowOn = Math.min(1, (t - BREW.drop[1] + 0.05) / 0.1) * Math.max(0, 1 - (t - BREW.drop[1]) / 0.8);
      gp = [F.pivots.flask[0], F.pivots.flask[1] + 0.01, F.pivots.flask[2]];
      M.glow.scale.setScalar(0.45);
    }
    if (r.model === 'cartography' && r.markAt) { glowOn = Math.max(0, 1 - (t - 1.55) / 0.8); gp = [r.markAt[0], F.map[4] + 0.006, r.markAt[1]]; M.glow.scale.setScalar(0.35); }
    M.glow.visible = glowOn > 0.01;
    if (gp) M.glow.position.set(gp[0], gp[1], gp[2]);
    M.haloMat.opacity = glowOn * 0.75 * (0.8 + 0.2 * Math.sin(this.clock * 9));
    this.poseItems(r);
    this.light(r);
  }

  /** Objets : la pièce forgée jaillit du seau ; la flèche s'assemble et part. */
  poseItems(r) {
    const M = r.mesh, F = r.frame, t = r.t;
    const eye = this.eye?.();
    for (const it of M.items) {
      const g = it.held.group;
      if (r.model === 'smithing') {
        const tp = t - FORGE.steam;
        g.visible = tp > 0;
        if (!g.visible) continue;
        const n = M.items.length, spread = n > 1 ? (it.i - (n - 1) / 2) * 0.3 : 0;
        const k = Math.min(1, tp / 0.45);
        let p = [F.bucket[0] + spread, F.bucket[1] + (0.6 + 0.06 * Math.sin(this.clock * 4 + it.i)) * (1 - (1 - k) ** 2), F.bucket[2]];
        let s = it.base * Math.min(1, k * 1.6) * (1 + Math.sin(k * Math.PI) * 0.35);
        const fly = Math.max(0, tp - 0.95) / 0.4;
        if (fly > 0 && eye) {
          const e = Math.min(1, fly) ** 2;
          p = [p[0] + (eye.x - r.x - p[0]) * e, p[1] + (eye.y - 0.35 - r.y - p[1]) * e, p[2] + (eye.z - r.z - p[2]) * e];
          s *= 1 - 0.8 * e;
        }
        g.position.set(p[0], p[1], p[2]);
        g.rotation.set(0.25 * Math.sin(this.clock * 3), this.clock * 4.5 + it.i * 2.1, 0);
        g.scale.setScalar(Math.max(0.001, s));
      } else if (r.model === 'fletching') {
        g.visible = t > 0.55 && t < 1.62;
        if (!g.visible) continue;
        const k = Math.min(1, (t - 0.55) / 0.3);
        const yaw = Math.atan2(-F.front[2], F.front[0]);
        let p = [0.5, 1.15 + 0.05 * Math.sin(this.clock * 5), 0.5];
        if (t < 1.1) {
          g.rotation.set(0, this.clock * 7, -Math.PI / 4);
        } else {
          // S'aligne vers la façade, recule un peu (on bande l'arc), puis part droit devant.
          const a = Math.min(1, (t - 1.1) / 0.15);
          g.rotation.set(0, yaw, -Math.PI / 4 * (1 - a) - Math.PI / 4);
          const back = t < 1.25 ? -0.12 * a : -0.12 + 2.6 * ((t - 1.25) / 0.35) ** 2;
          p = [p[0] + F.front[0] * back, p[1], p[2] + F.front[2] * back];
        }
        g.position.set(p[0], p[1], p[2]);
        g.scale.setScalar(it.base * 1.3 * ease(k));
      } else if (r.model === 'anvil' || r.model === 'grindstone' || r.model === 'stonecutter') {
        this.poseWorkItem(r, it, g, eye);
      } else g.visible = false;
    }
  }

  /** Objet travaillé à l'enclume, à la meule ou au tailleur : posé, travaillé, puis envolé vers le joueur. */
  poseWorkItem(r, it, g, eye) {
    const F = r.frame, t = r.t, n = r.mesh.items.length;
    const spread = n > 1 ? (it.i - (n - 1) / 2) * 0.22 : 0;
    let p, s = it.base, rot = [0, 0, 0], fly = 0, flyAt = 0;
    if (r.model === 'anvil') {
      // À plat sur la table, il tressaille à chaque coup, puis s'élève en tournant.
      const k = ease(t / 0.3);
      p = [F.face[0] + F.along[0] * spread, F.face[1] + 0.03 + (1 - k) * 0.3, F.face[2] + F.along[2] * spread];
      rot = [-Math.PI / 2, 0, 0];
      s *= 1.1 * k * (1 + 0.25 * (r.flash ?? 0));
      if (t > ANVIL.rise) {
        const u = ease((t - ANVIL.rise) / 0.4);
        p[1] += u * (0.42 + 0.04 * Math.sin(this.clock * 4));
        rot = [-Math.PI / 2 * (1 - u), this.clock * 4.5 * u, 0];
      }
      flyAt = ANVIL.fly;
    } else if (r.model === 'grindstone') {
      // Tenu contre la roue (il vibre), puis relâché : il saute au-dessus de la meule.
      const k = ease(t / 0.2);
      const c = F.contact;
      const d = 0.1 + (1 - k) * 0.25;
      p = [c[0] + F.front[0] * d + F.along[0] * spread, c[1] + 0.02, c[2] + F.front[2] * d + F.along[2] * spread];
      const yaw = Math.atan2(F.front[0], F.front[2]);
      rot = [0, yaw, -0.6];
      if (t > 0.2 && t < GRIND.release) { p[0] += (Math.random() - 0.5) * 0.008; p[1] += (Math.random() - 0.5) * 0.008; }
      s *= k;
      if (t > GRIND.release) {
        const u = ease((t - GRIND.release) / 0.3);
        p = [p[0] + (0.5 - p[0]) * u, p[1] + u * 0.55, p[2] + (0.5 - p[2]) * u];
        rot = [0, rot[1] + this.clock * 5 * u, -0.6 * (1 - u)];
      }
      flyAt = GRIND.release + 0.3;
    } else {
      // Pierre poussée le long de la lame, puis pièce taillée qui saute.
      const k = ease(t / 0.25);
      const fs = r.feed ?? -0.44;
      p = [F.center[0] + F.along[0] * fs, F.table + 0.12 * it.base / 0.24, F.center[2] + F.along[2] * fs];
      p[1] += (Math.random() - 0.5) * (Math.abs(fs) < 0.38 && t < SAW.feed[1] ? 0.01 : 0);
      s *= 0.95 * k;
      rot = [0, Math.atan2(F.along[0], F.along[2]), 0];
      if (t > SAW.pop) {
        const u = Math.min(1, (t - SAW.pop) / 0.35);
        p[1] += Math.sin(u * Math.PI * 0.5) * 0.45;
        rot = [u * Math.PI * 2, rot[1] + this.clock * 3 * u, 0];
      }
      flyAt = SAW.fly;
    }
    fly = Math.max(0, t - flyAt) / 0.4;
    if (fly > 0 && eye) {
      const e = Math.min(1, fly) ** 2;
      p = [p[0] + (eye.x - r.x - p[0]) * e, p[1] + (eye.y - 0.35 - r.y - p[1]) * e, p[2] + (eye.z - r.z - p[2]) * e];
      s *= 1 - 0.8 * e;
    }
    g.visible = s > 0.002;
    g.position.set(p[0], p[1], p[2]);
    g.rotation.set(rot[0], rot[1], rot[2]);
    g.scale.setScalar(Math.max(0.001, s));
  }

  light(r) {
    const w = this.world, M = r.mesh;
    if (!w.getSkyLight || !M) return;
    const sky = w.getSkyLight(r.x, r.y + 1, r.z) / 15, blk = w.getBlockLight(r.x, r.y + 1, r.z) / 15;
    const key = Math.round(sky * 60) * 64 + Math.round(blk * 60);
    if (key === r.lightKey) return;
    r.lightKey = key;
    for (const geo of M.geos) {
      const a = geo.getAttribute('lightLevels');
      for (let i = 0; i < a.count; i++) a.setXY(i, sky, blk);
      a.needsUpdate = true;
    }
    if (M.label) M.label.color.copy(M.label.userData.base).multiplyScalar(0.3 + 0.7 * Math.max(sky, blk));
    for (const it of M.items) {
      if (it.held.setLight) it.held.setLight(Math.max(0.6, sky), Math.max(0.6, blk));
      else tintHeldItem(it.held, 0.35 + 0.75 * Math.max(sky, blk));
    }
  }

  finish(r, now = false) {
    if (r.hidden) {
      r.hidden = false;
      const chunk = this.world.setHidden?.(r.x, r.y, r.z, false);
      r.chunk = chunk; r.version = chunk?.version;
      if (!now && chunk) {
        r.state = 'settle'; r.wait = 0;
        if (r.mesh) {
          for (const it of r.mesh.items) it.held.group.visible = false;
          if (r.mesh.glow) r.mesh.glow.visible = false;
          if (r.mesh.hot) r.mesh.hot.visible = false;
          if (r.mesh.hammer) r.mesh.hammer.visible = false;
        }
        return;
      }
    }
    r.state = 'done';
    const i = this.runs.indexOf(r);
    if (i >= 0) this.runs.splice(i, 1);
    this.dispose(r);
  }

  dispose(r) {
    const M = r.mesh;
    if (!M) return;
    M.root.removeFromParent();
    for (const g of M.geos) g.dispose();
    if (M.glow) { M.glow.geometry.dispose(); M.haloMat.dispose(); }
    if (M.hot) { M.hot.geometry.dispose(); M.hot.material.dispose(); }
    if (M.label) { for (const g of M.label.userData.geos ?? []) g.dispose(); M.label.dispose(); }
    for (const it of M.items) disposeHeldItem(it.held);
    r.mesh = null;
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.clock += dt;
    for (let i = this.runs.length - 1; i >= 0; i--) {
      const r = this.runs[i];
      if (r) this.step(r, dt);
    }
  }

  clear() {
    for (const r of [...this.runs]) this.finish(r, true);
    this.runs.length = 0;
    this.forged.clear();
  }

  /** Objets dont les shaders sont préparés au chargement (pas de gel à la première animation). */
  warmObjects() {
    const box = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    return [new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), haloMaterial([1, 1, 1])), new THREE.Mesh(box, hotMaterial())];
  }
}

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindStationAnimations(events, anims) {
  const off = [
    events.on('station:use', (e) => anims.forge(e)),
    events.on('container:close', (e) => anims.closed(e?.be)),
    events.on('station:play', (e) => anims.play(e)),
    events.on('anvil:break', (e) => { if (e?.num !== undefined) anims.shatter(e); }),
    events.on('brew:done', (e) => anims.brewed(e)),
    events.on('jukebox:play', (e) => {
      const it = ITEMS[e?.id];
      anims.play({ x: e.x, y: e.y, z: e.z, num: anims.world.getBlock?.(e.x, e.y, e.z), disc: { color: it?.icon?.color ?? null, fx: it?.disc?.fx ?? null } });
    }),
    events.on('bell:ring', (e) => anims.play({ ...e, num: anims.world.getBlock?.(e.x, e.y, e.z) })),
    events.on('lectern:book', (e) => anims.lecternFx(e)),
    events.on('cauldron:use', (e) => anims.cauldronFx(e)),
    events.on('campfire:lit', (e) => anims.campfireFx(e, true)),
    events.on('campfire:out', (e) => anims.campfireFx(e, false)),
    events.on('brew:bubble', (e) => anims.brewBubble(e)),
    events.on('item:use', (e) => { if (e?.compost) anims.toss(e); }),
    events.on('block:harvest', (e) => anims.emptied(e ?? {})),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
