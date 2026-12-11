// Dessin des armures d'animaux (src/gameplay/bardes.js), tout en carrés.
//
//  Barde du cheval : chanfrein sur le front et les joues, crinière de plaques le long du cou (côtés et
//  gorge), caparaçon sur le dos et les flancs, poitrail et croupière, bordure en bas des flancs. Quatre
//  matières peintes pixel par pixel, qui se répètent à 32 pixels par bloc pour ne jamais s'étirer :
//   - cuir : grain irrégulier, pores, surpiqûres claires, tranche sombre ;
//   - fer : plaques d'acier brossé, joints sombres, rivets bombés avec leur ombre ;
//   - or : or poli gravé d'un treillis en losanges, reflets ; bordure de drap pourpre à points d'or ;
//   - diamant : facettes claires et sombres taillées en pointe de diamant, arêtes, éclats blancs.
//  Cuirasse du loup : carapace d'écailles de tatou imbriquées sur le dos et le garrot, sangles de cuir ;
//  elle se fend à mesure qu'elle s'use (trois états de fissures).
//  Mise en place : chaque pièce tombe du ciel, un peu trop grande, et se plaque sur l'animal en rebondissant,
//  de la tête vers la croupe.
import * as THREE from 'three';

const TEX = 16;          // pixels par tuile
const DENSITY = 32;      // pixels par bloc
const hasDOM = typeof document !== 'undefined';

function hashN(x, y, s) {
  let h = Math.imul(x * 374761393 + y * 668265263 + s * 1442695041, 1274126177);
  h ^= h >>> 13; h = Math.imul(h, 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

/** Tuile 16×16 répétable, peinte par `paint(x, y) → [r, g, b]` (0..255). */
function tile(paint) {
  const data = new Uint8Array(TEX * TEX * 4);
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      const c = paint(x, y), i = (y * TEX + x) * 4;
      data[i] = clamp(c[0]); data[i + 1] = clamp(c[1]); data[i + 2] = clamp(c[2]); data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, TEX, TEX);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
const scale = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// --- Matières ------------------------------------------------------------------------------------------

const PAINTERS = {
  // Cuir tanné : grain, pores, surpiqûre claire à deux pixels du bord, tranche sombre.
  cuir: (x, y) => {
    const base = [139, 90, 43];
    let k = 0.88 + hashN(x, y, 3) * 0.2;
    if (hashN(x, y, 9) < 0.07) k *= 0.8;
    if (y === 0 || x === 0) k *= 0.7;
    if ((y === 2 || y === 13) && x % 3 !== 1) k = 1.45;
    return scale(base, k);
  },
  cuir_bord: (x, y) => {
    const base = [94, 58, 26];
    let k = 0.86 + hashN(x, y, 5) * 0.2;
    if (y === 7 && x % 4 !== 0) k = 1.9;            // surpiqûre
    if (y === 0 || y === 15) k *= 0.75;
    return scale(base, k);
  },
  // Fer : plaques d'acier brossé de 16 pixels, joint sombre, quatre rivets bombés, stries horizontales.
  fer: (x, y) => {
    let k = 0.92 + (hashN(0, y, 11) - 0.5) * 0.12 + (hashN(x, y, 13) - 0.5) * 0.06;
    if (y === 1) k = 1.16;                           // biseau éclairé en haut de la plaque
    if (x === 0 || y === 0) k = 0.55;                // joint
    if (y === 15) k = 0.78;
    const r = [[3, 3], [12, 3], [3, 12], [12, 12]];
    for (const [rx, ry] of r) {
      if (x === rx && y === ry) k = 1.35;
      else if (x === rx + 1 && y === ry + 1) k = 0.6;  // ombre du rivet
      else if ((x === rx + 1 && y === ry) || (x === rx && y === ry + 1)) k = 1.05;
    }
    return scale([176, 181, 188], k);
  },
  fer_bord: (x, y) => {
    let k = 0.7 + (hashN(x, y, 17) - 0.5) * 0.08;
    if (y === 0) k = 1.0;
    if (y === 15) k = 0.5;
    if (y === 7 && x % 4 === 2) k = 1.3;             // clous
    if (y === 8 && x % 4 === 3) k = 0.45;
    return scale([150, 156, 166], k);
  },
  // Or : or poli gravé d'un treillis en losanges, reflets francs.
  or: (x, y) => {
    let k = 0.94 + (hashN(x, y, 19) - 0.5) * 0.08;
    const a = (x + y) % 8, b = (x - y + 16) % 8;
    if (a === 0 || b === 0) k = 0.72;                // gravure
    if ((a === 1 || b === 1) && hashN(x, y, 23) < 0.5) k = 1.12;
    if (x === 0 || y === 0) k = 0.62;
    if ((x === 5 && y === 4) || (x === 6 && y === 4) || (x === 12 && y === 11)) k = 1.3;
    return scale([232, 186, 62], k);
  },
  or_bord: (x, y) => {
    // Drap pourpre ourlé d'or, semé de points d'or.
    if (y <= 1) return y === 0 ? [168, 120, 30] : [236, 196, 80];
    if (y >= 14) return y === 15 ? [168, 120, 30] : [236, 196, 80];
    if ((x + (y >> 2) * 2) % 4 === 0 && y % 4 === 2) return [240, 200, 76];
    const k = 0.9 + hashN(x, y, 29) * 0.18;
    return scale([150, 34, 30], k);
  },
  // Diamant : pointes de diamant (quatre facettes par tuile de 8), arêtes sombres, éclats blancs.
  diamant: (x, y) => {
    const u = x % 8, v = y % 8;
    const du = u - 3.5, dv = v - 3.5;
    let k;
    if (Math.abs(du) > Math.abs(dv)) k = du > 0 ? 0.78 : 1.08;   // facettes gauche / droite
    else k = dv > 0 ? 0.68 : 1.2;                                 // facettes bas / haut
    if (Math.abs(Math.abs(du) - Math.abs(dv)) < 0.6) k *= 0.85;   // arêtes
    if (u === 0 || v === 0) k = 0.55;
    if ((u === 3 && v === 2) || (hashN(x, y, 31) < 0.03)) return [245, 255, 255];
    return scale([92, 222, 214], k);
  },
  diamant_bord: (x, y) => {
    let k = 0.85 + (hashN(x, y, 37) - 0.5) * 0.1;
    if (y === 0) k = 1.2;
    if (y === 15) k = 0.6;
    if (y === 7 && x % 4 === 1) return [120, 240, 232];
    return scale([58, 74, 106], k);
  },
  // Écailles de tatou imbriquées : rangées décalées de plaques de 4×4, bord sombre en bas, reflet en haut.
  ecaille: (x, y) => {
    const row = y >> 2, off = row % 2 ? 2 : 0, u = (x + off) % 4, v = y % 4;
    let k = 0.9 + (hashN(x, y, 41) - 0.5) * 0.14 + (hashN((x + off) >> 2, row, 43) - 0.5) * 0.16;
    if (v === 3) k = 0.6;
    if (u === 0) k *= 0.82;
    if (v === 0 && u > 0) k *= 1.14;
    return scale([190, 140, 106], k);
  },
  ecaille_bord: (x, y) => {
    let k = 0.86 + hashN(x, y, 47) * 0.2;
    if (y === 1 || y === 14) k = 0.62;
    if (y > 5 && y < 10 && (x === 6 || x === 9)) return [196, 170, 90];   // boucle de laiton
    if ((y === 6 || y === 9) && x > 5 && x < 10) return [196, 170, 90];
    return scale([84, 52, 34], k);
  },
};

/** Fissures de la cuirasse : `stage` 1..3, plus nombreuses et plus longues. */
function crackedScale(stage) {
  const cracks = new Set();
  const n = stage * 2;
  for (let i = 0; i < n; i++) {
    let x = Math.floor(hashN(i, stage, 53) * 16), y = Math.floor(hashN(stage, i, 59) * 16);
    const len = 3 + stage * 2;
    for (let s = 0; s < len; s++) {
      cracks.add(`${x & 15},${y & 15}`);
      const r = hashN(i * 31 + s, stage, 61);
      if (r < 0.45) x++; else if (r < 0.7) y++; else if (r < 0.85) x--; else y--;
    }
  }
  return (x, y) => (cracks.has(`${x},${y}`) ? [58, 36, 24] : PAINTERS.ecaille(x, y));
}

const materials = new Map();
function material(name) {
  let m = materials.get(name);
  if (m) return m;
  if (!hasDOM) m = new THREE.MeshLambertMaterial({ color: 0x999999 });
  else {
    const paint = name.startsWith('ecaille_f') ? crackedScale(Number(name.slice(-1))) : PAINTERS[name];
    m = new THREE.MeshLambertMaterial({ map: tile(paint) });
    if (name.startsWith('or') || name.startsWith('diamant')) m.emissive = new THREE.Color(name.startsWith('or') ? 0x2a1a00 : 0x062a2a);
  }
  materials.set(name, m);
  return m;
}

/** Boîte dont les UV répètent la tuile à densité constante (32 pixels par bloc). */
function plate(mat, w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  // Faces dans l'ordre : +x, −x, +y, −y, +z, −z ; quatre sommets chacune.
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const [su, sv] = dims[f];
    for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      uv.setXY(k, uv.getX(k) * su * DENSITY / TEX, uv.getY(k) * sv * DENSITY / TEX);
    }
  }
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// --- Pièces --------------------------------------------------------------------------------------------

/**
 * Pièces de la barde : [partie du modèle, liste de plaques [matière ('m' ou 'b' = bordure), w, h, d, x, y, z]].
 * Coordonnées dans le repère de la partie (avant son décalage de centre), modèle du cheval à l'échelle 1.
 */
const HORSE_PIECES = [
  ['head', [
    ['m', 0.2, 0.025, 0.26, 0, 0.1475, 0.0],               // chanfrein sur le front
    ['m', 0.025, 0.16, 0.18, 0.1325, -0.01, -0.03],        // joues (l'œil reste dégagé devant)
    ['m', 0.025, 0.16, 0.18, -0.1325, -0.01, -0.03],
    ['b', 0.05, 0.05, 0.08, 0, 0.17, -0.06],               // cimier entre les oreilles
  ]],
  ['muzzle', [
    ['m', 0.16, 0.025, 0.2, 0, 0.1075, -0.01],             // chanfrein le long du nez
    ['b', 0.17, 0.03, 0.04, 0, 0.11, 0.1],                 // ourlet du nez
  ]],
  ['neckUp', [
    ['m', 0.025, 0.3, 0.26, 0.1225, 0.0, 0.0],             // crinière de plaques
    ['m', 0.025, 0.3, 0.26, -0.1225, 0.0, 0.0],
    ['m', 0.16, 0.3, 0.025, 0, 0.0, 0.1925],               // gorgerin
  ]],
  ['neck', [
    ['m', 0.025, 0.44, 0.38, 0.1475, 0.0, 0.0],
    ['m', 0.025, 0.44, 0.38, -0.1475, 0.0, 0.0],
    ['m', 0.2, 0.44, 0.025, 0, 0.0, 0.2625],
  ]],
  ['chest', [
    ['m', 0.56, 0.03, 0.32, 0, 0.315, 0],                  // caparaçon sur les épaules
    ['m', 0.03, 0.34, 0.32, 0.275, 0.1, 0],                // flancs
    ['m', 0.03, 0.34, 0.32, -0.275, 0.1, 0],
    ['b', 0.04, 0.06, 0.34, 0.28, -0.08, 0],               // bordure
    ['b', 0.04, 0.06, 0.34, -0.28, -0.08, 0],
    ['m', 0.48, 0.36, 0.03, 0, 0.06, 0.175],               // poitrail
    ['b', 0.5, 0.05, 0.04, 0, -0.14, 0.18],
  ]],
  ['withers', [
    ['m', 0.25, 0.025, 0.27, 0, 0.04, 0],                  // garrot
  ]],
  ['body', [
    ['m', 0.55, 0.03, 0.88, 0, 0.275, 0],                  // caparaçon
    ['m', 0.03, 0.32, 0.86, 0.265, 0.09, 0],               // flancs
    ['m', 0.03, 0.32, 0.86, -0.265, 0.09, 0],
    ['b', 0.04, 0.06, 0.9, 0.27, -0.08, 0],                // bordure
    ['b', 0.04, 0.06, 0.9, -0.27, -0.08, 0],
  ]],
  ['croup', [
    ['m', 0.58, 0.03, 0.38, 0, 0.285, 0],                  // housse de croupe
    ['m', 0.03, 0.32, 0.36, 0.285, 0.09, 0],
    ['m', 0.03, 0.32, 0.36, -0.285, 0.09, 0],
    ['b', 0.04, 0.06, 0.38, 0.29, -0.08, 0],
    ['b', 0.04, 0.06, 0.38, -0.29, -0.08, 0],
    ['m', 0.48, 0.2, 0.03, 0, 0.02, -0.195],               // croupière (sous la queue)
  ]],
  ['rump', [
    ['m', 0.45, 0.025, 0.31, 0, 0.035, 0],
  ]],
];

const WOLF_PIECES = [
  ['body', [
    ['m', 0.42, 0.03, 0.5, 0, 0.195, -0.12],              // carapace du dos
    ['m', 0.025, 0.24, 0.48, 0.2, 0.07, -0.12],           // flancs
    ['m', 0.025, 0.24, 0.48, -0.2, 0.07, -0.12],
    ['b', 0.44, 0.24, 0.035, 0, 0.07, -0.08],             // sangle sous le ventre (dépasse des flancs)
  ]],
  ['mane', [
    ['m', 0.5, 0.03, 0.3, 0, 0.235, 0],                   // garrot
    ['m', 0.025, 0.28, 0.3, 0.24, 0.08, 0],
    ['m', 0.025, 0.28, 0.3, -0.24, 0.08, 0],
  ]],
];

function buildPieces(model, pieces, mat, trim) {
  const groups = [];
  pieces.forEach(([partName, plates], i) => {
    const joint = model.parts[partName];
    const def = model.def.parts.find((p) => p.name === partName);
    if (!joint || !def) return;
    const g = new THREE.Group();
    const c = def.center ?? [0, 0, 0];
    for (const [kind, w, h, d, x, y, z] of plates) g.add(plate(kind === 'm' ? mat : trim, w, h, d, x + c[0], y + c[1], z + c[2]));
    g.userData.delay = i * 0.14;
    joint.add(g);
    groups.push(g);
  });
  return groups;
}

function disposePieces(groups) {
  for (const g of groups ?? []) {
    g.traverse((o) => o.geometry?.dispose());
    g.removeFromParent();
  }
}

/** Mise en place d'une pièce : chute d'un demi-bloc, un peu trop grande, puis rebond amorti (t : 0 → 1). */
export function settle(t) {
  if (t <= 0) return { drop: 0.6, scale: 1.3, visible: false };
  if (t >= 1) return { drop: 0, scale: 1, visible: true };
  const fall = Math.min(1, t / 0.35);
  const after = Math.max(0, (t - 0.35) / 0.65);
  const drop = fall < 1 ? 0.6 * (1 - fall * fall) : -Math.sin(after * Math.PI * 2) * 0.05 * (1 - after);
  const sc = fall < 1 ? 1.3 - 0.3 * fall : 1 + Math.sin(after * Math.PI * 3) * 0.06 * (1 - after);
  return { drop, scale: sc, visible: true };
}

/** Clé d'apparence : matière de la barde, ou écailles avec leur état de fissures. */
function lookOf(mob) {
  if (mob.barding) return mob.barding;
  if (mob.wolfArmor) {
    const wear = mob.wolfArmor.damage / 64;
    return `loup${wear < 0.25 ? 0 : wear < 0.5 ? 1 : wear < 0.75 ? 2 : 3}`;
  }
  return null;
}

const MAT_OF = { barde_cuir: 'cuir', barde_fer: 'fer', barde_or: 'or', barde_diamant: 'diamant' };

/** Pose, met à jour ou retire l'armure dessinée de `mob` (appelé à chaque image par syncGear). */
export function syncArmor(mob, dt) {
  const model = mob.model;
  if (!model) return;
  const look = lookOf(mob);
  if (model.armorLook !== look) {
    const fresh = !model.armorLook || !look || model.armorLook[0] !== look[0] || (look.startsWith('barde') && model.armorLook !== look);
    disposePieces(model.armor);
    model.armor = null;
    model.armorLook = look;
    if (look) {
      if (look.startsWith('loup')) {
        const stage = Number(look.slice(4));
        model.armor = buildPieces(model, WOLF_PIECES, material(stage ? `ecaille_f${stage}` : 'ecaille'), material('ecaille_bord'));
      } else {
        const m = MAT_OF[look] ?? 'fer';
        model.armor = buildPieces(model, HORSE_PIECES, material(m), material(`${m}_bord`));
      }
      // Une fissure de plus n'est pas une nouvelle armure : pas de nouvelle chute.
      if (!fresh) mob.bardePop = 1;
    }
  }
  if (!model.armor) return;
  mob.bardePop = Math.min(2, (mob.bardePop ?? 2) + dt);
  for (const g of model.armor) {
    const s = settle((mob.bardePop - g.userData.delay) / 0.75);
    g.visible = s.visible;
    g.position.y = s.drop;
    g.scale.setScalar(s.scale);
  }
}

/** Libère les géométries de l'armure (les matières sont partagées). */
export function disposeArmor(model) {
  if (!model?.armor) return;
  disposePieces(model.armor);
  model.armor = null;
  model.armorLook = null;
}
