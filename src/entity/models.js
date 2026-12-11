// Modèles des créatures (cahier des charges §11.5) : boîtes articulées animées par code.
// Designs originaux ; les « textures » sont peintes pixel par pixel par des fonctions (aucun fichier externe).
// Repère d'un modèle : origine aux pieds, +Y vers le haut, +Z vers l'avant.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { ioannaModels, animateIoanna } from './ioannaModels.js';
import { abyssModels, animateAbyss } from './abyssModels.js';

// --- Outils de peinture --------------------------------------------------------
const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (c, f) => [c[0] * f, c[1] * f, c[2] * f];

function hash(x, y, z, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Bruit de valeur 3D lissé, dans [0, 1]. */
function vnoise(x, y, z, s = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z);
  const fx = x - x0, fy = y - y0, fz = z - z0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash(x0 + i, y0 + j, z0 + k, s);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), sx), l(c(0, 1, 0), c(1, 1, 0), sx), sy),
    l(l(c(0, 0, 1), c(1, 0, 1), sx), l(c(0, 1, 1), c(1, 1, 1), sx), sy),
    sz,
  );
}

/** Grain par pixel (stable) pour casser les aplats. */
const grain = (p, s = 0) => hash(Math.round(p.mx * 64), Math.round(p.my * 64), Math.round(p.mz * 64), s);

// --- Atlas ----------------------------------------------------------------------
const ATLAS = 128;
const EMISSIVE = 1.6;          // intensité émissive du matériau
const GLOW = 1;                // pixels lumineux (yeux)
const FILL = 0.22 / EMISSIVE;   // lueur minimale du reste du corps

class Atlas {
  constructor(size = ATLAS) {
    this.size = size; // modèles détaillés (joueur) : atlas plus grand
    this.color = new Uint8Array(size * size * 4);
    this.glow = new Uint8Array(size * size * 4);
    this.x = 0; this.y = 0; this.rowH = 0;
  }

  alloc(w, h) {
    if (this.x + w > this.size) { this.x = 0; this.y += this.rowH + 1; this.rowH = 0; }
    if (this.y + h > this.size) throw new Error('Atlas de créature plein');
    const at = { x: this.x, y: this.y };
    this.x += w + 1;
    this.rowH = Math.max(this.rowH, h);
    return at;
  }

  set(x, y, c) {
    const i = (y * this.size + x) * 4;
    this.color[i] = Math.max(0, Math.min(255, c[0]));
    this.color[i + 1] = Math.max(0, Math.min(255, c[1]));
    this.color[i + 2] = Math.max(0, Math.min(255, c[2]));
    this.color[i + 3] = 255;
    // Texture émissive : les pixels lumineux (yeux) à pleine intensité, le reste à peine, pour que la
    // créature ne soit jamais une silhouette noire (faces à contre-jour la nuit, grottes).
    const k = c[3] ? GLOW : FILL;
    this.glow[i] = this.color[i] * k;
    this.glow[i + 1] = this.color[i + 1] * k;
    this.glow[i + 2] = this.color[i + 2] * k;
    this.glow[i + 3] = 255;
  }

  texture(data) {
    const t = new THREE.DataTexture(data, this.size, this.size, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }
}

// Ordre des faces de BoxGeometry, avec la position 3D (locale à la boîte) du pixel (u, v) de chaque face
// (u de gauche à droite, v de haut en bas dans la texture).
const FACES = [
  { name: 'px', dims: (w, h, d) => [d, h], pos: (u, v, w, h, d) => [w / 2, h / 2 - v * h, d / 2 - u * d] },
  { name: 'nx', dims: (w, h, d) => [d, h], pos: (u, v, w, h, d) => [-w / 2, h / 2 - v * h, -d / 2 + u * d] },
  { name: 'py', dims: (w, h, d) => [w, d], pos: (u, v, w, h, d) => [-w / 2 + u * w, h / 2, -d / 2 + v * d] },
  { name: 'ny', dims: (w, h, d) => [w, d], pos: (u, v, w, h, d) => [-w / 2 + u * w, -h / 2, d / 2 - v * d] },
  { name: 'pz', dims: (w, h, d) => [w, h], pos: (u, v, w, h, d) => [-w / 2 + u * w, h / 2 - v * h, d / 2] },
  { name: 'nz', dims: (w, h, d) => [w, h], pos: (u, v, w, h, d) => [w / 2 - u * w, h / 2 - v * h, -d / 2] },
];

/**
 * Boîte dont chaque face reçoit sa zone de l'atlas, peinte par `paint(p)`. `legacy` : densité d'origine
 * d'un modèle repeint plus finement ; ses peintures qui comptent les pixels (p.i, p.j, p.W, p.H)
 * gardent ainsi leur dessin, tandis que celles en coordonnées (p.x, p.y) profitent de la finesse.
 */
function paintedBox(atlas, size, origin, density, paint, seed, legacy = 0) {
  const [w, h, d] = size;
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  FACES.forEach((face, f) => {
    const [fw, fh] = face.dims(w, h, d);
    const W = Math.max(1, Math.round(fw * density)), H = Math.max(1, Math.round(fh * density));
    const at = atlas.alloc(W, H);
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const [x, y, z] = face.pos((i + 0.5) / W, (j + 0.5) / H, w, h, d);
        const p = { face: face.name, i, j, W, H, x, y, z, mx: origin[0] + x, my: origin[1] + y, mz: origin[2] + z };
        if (legacy) {
          p.W = Math.max(1, Math.round(fw * legacy)); p.H = Math.max(1, Math.round(fh * legacy));
          p.i = Math.min(p.W - 1, Math.floor(((i + 0.5) / W) * p.W)); p.j = Math.min(p.H - 1, Math.floor(((j + 0.5) / H) * p.H));
        }
        let c = paint(p);
        if (!c[3]) {
          let f2 = 0.93 + 0.14 * grain(p, seed);
          if (face.name === 'ny') f2 *= 0.8;
          c = mul(c, f2);
        }
        atlas.set(at.x + i, at.y + j, c);
      }
    }
    const e = 0.02; // léger retrait : pas de bavure entre zones voisines
    for (let k = 0; k < 4; k++) {
      const idx = f * 4 + k;
      const u = uv.getX(idx), v = uv.getY(idx);
      uv.setXY(idx, (at.x + e + u * (W - 2 * e)) / atlas.size, (at.y + e + (1 - v) * (H - 2 * e)) / atlas.size);
    }
  });
  return geo;
}

// --- Définitions ----------------------------------------------------------------
// Une pièce : { name, size [l, h, p], pivot (articulation, relative au parent), center (centre de la boîte
// par rapport au pivot), rot (pose de repos), parent, geo (clé de géométrie partagée), paint }.

/**
 * Vache. Robes de climat : « froid » (race des hautes terres : longs poils roux en mèches, frange sur les yeux,
 * franges du ventre, larges cornes claires à pointe sombre, mufle noir) ; « chaud » (race à bosse : robe
 * gris perle, bosse au garrot, fanon sous le cou, longues oreilles tombantes, cornes courtes sombres).
 */
function vache(key = '') {
  if (key === 'froid') return vacheFroide();
  if (key === 'chaud') return vacheChaude();
  return vacheTemperee();
}

function vacheTemperee(pal = {}) {
  const cream = rgb(pal.cream ?? 0xece2c8), russet = rgb(pal.russet ?? 0x96482a), hoof = rgb(0x3c3028), pink = rgb(0xe2a096);
  const coat = pal.coat ?? ((p) => (vnoise(p.mx * 2.3 + 5, p.my * 2.3, p.mz * 2.3, 11) > 0.5 ? russet : cream));
  const leg = (p) => (p.y < -0.2 ? hoof : coat(p));
  const legSpec = { size: [0.22, 0.62, 0.22], center: [0, -0.31, 0], paint: leg };
  return {
    kind: 'quad', density: 16, legSwing: 0.6,
    parts: [
      { name: 'body', size: [0.74, 0.7, 1.24], pivot: [0, 0.95, 0], paint: (p) => (p.face === 'ny' ? mix(coat(p), cream, 0.6) : coat(p)) },
      { name: 'udder', parent: 'body', size: [0.3, 0.1, 0.3], pivot: [0, -0.38, -0.3], paint: () => pink },
      {
        name: 'head', size: [0.5, 0.5, 0.44], pivot: [0, 1.2, 0.6], center: [0, 0, 0.2],
        paint: (p) => {
          if (p.face === 'pz') {
            if (p.j === 3 && (p.i === 1 || p.i === p.W - 2)) return rgb(0x15110f);
            if (Math.abs(p.x) < 0.07) return cream; // liste claire
          }
          if (p.face === 'py' && Math.abs(p.x) < 0.07 && p.z > 0) return cream;
          return russet;
        },
      },
      {
        name: 'muzzle', parent: 'head', size: [0.36, 0.24, 0.14], pivot: [0, -0.11, 0.47],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x8a5450) : pink),
      },
      { name: 'hornL', parent: 'head', geo: 'horn', size: [0.08, 0.22, 0.08], pivot: [0.2, 0.25, 0.12], center: [0, 0.11, 0], rot: [0, 0, -0.45], paint: (p) => (p.y > 0.04 ? rgb(0xb8a888) : rgb(0xe8dec4)) },
      { name: 'hornR', parent: 'head', geo: 'horn', size: [0.08, 0.22, 0.08], pivot: [-0.2, 0.25, 0.12], center: [0, 0.11, 0], rot: [0, 0, 0.45] },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.1, 0.05], pivot: [0.25, 0.1, 0.1], center: [0.08, 0, 0], rot: [0, 0, -0.25], paint: (p) => (p.face === 'pz' ? pink : russet) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.1, 0.05], pivot: [-0.25, 0.1, 0.1], center: [-0.08, 0, 0], rot: [0, 0, 0.25] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.24, 0.62, 0.46] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.24, 0.62, 0.46] },
      { ...legSpec, name: 'legBL', geo: 'legB', pivot: [0.24, 0.62, -0.46] },
      { ...legSpec, name: 'legBR', geo: 'legB', pivot: [-0.24, 0.62, -0.46] },
      { name: 'tail', size: [0.07, 0.56, 0.07], pivot: [0, 1.24, -0.62], center: [0, -0.28, -0.02], rot: [0.12, 0, 0], paint: (p) => (p.y < -0.14 ? rgb(0x4a2a1a) : russet) },
    ],
  };
}

/**
 * Vache à champignons (champs de champignons) : robe rouge vif marbrée de mycélium blanc et chapeaux rouges
 * à points blancs ; robe « brune » : brun chocolat et chapeaux bruns aplatis. Les chapeaux poussent sur le
 * dos et sur la tête.
 */
function vache_champignon(key = 'rouge') {
  const brown = key === 'brune';
  const base = rgb(brown ? 0x6e4a32 : 0xa8241c), myc = rgb(brown ? 0xcab69a : 0xe8e0d4);
  const coat = (p) => {
    const n = vnoise(p.mx * 3 + 9, p.my * 3, p.mz * 3, 1141);
    if (n > 0.62) return vnoise(p.mx * 18, p.my * 18, p.mz * 18, 1142) > 0.5 ? myc : mul(myc, 0.92); // mycélium
    return hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 1143) > 0.9 ? mul(base, 0.85) : base;
  };
  const def = vacheTemperee({ cream: brown ? 0xcab69a : 0xe8e0d4, russet: brown ? 0x6e4a32 : 0xa8241c, coat });
  const capC = rgb(brown ? 0x9a6a44 : 0xd02a22), gill = rgb(0xe8dcc8), stipe = rgb(0xece4d6);
  const cap = (p) => {
    if (p.face === 'ny') return gill;
    if (!brown && hash(p.i, p.j, p.face.length, 1144) > 0.72) return rgb(0xfaf6ee); // points blancs
    return hash(p.i, p.j, 3, 1145) > 0.8 ? mul(capC, 0.86) : capC;
  };
  const shroom = (name, parent, x, y, z, s = 1, tilt = 0) => [
    { name: `${name}S`, parent, geo: 'shroomStipe', size: [0.06, 0.14, 0.06], pivot: [x, y, z], center: [0, 0.07, 0], rot: [0, 0, tilt], paint: () => stipe },
    { name: `${name}C`, parent: `${name}S`, geo: brown ? 'shroomCapFlat' : 'shroomCap', size: brown ? [0.24 * s, 0.05, 0.24 * s] : [0.18 * s, 0.1, 0.18 * s], pivot: [0, 0.15, 0], paint: cap },
  ];
  def.parts.push(
    ...shroom('mA', 'body', 0.14, 0.35, 0.3, 1, 0.1), ...shroom('mB', 'body', -0.16, 0.35, -0.05, 1.2, -0.15),
    ...shroom('mC', 'body', 0.1, 0.35, -0.38, 0.9, 0.2), ...shroom('mD', 'head', 0.02, 0.25, 0.05, 0.9, 0),
  );
  return def;
}

function vacheFroide() {
  const ginger = rgb(0xb0602c), light = rgb(0xd08a48), dark = rgb(0x70361a), muzzle = rgb(0x2e2420), hoof = rgb(0x2a201a);
  // Mèches : bruit étiré à la verticale, reflets clairs et creux sombres.
  const shag = (p) => {
    const n = vnoise(p.mx * 16, p.my * 3.5, p.mz * 16, 1101);
    return n > 0.66 ? light : n < 0.3 ? dark : mix(ginger, light, (n - 0.3) * 0.6);
  };
  const legSpec = { size: [0.24, 0.6, 0.24], center: [0, -0.3, 0], paint: (p) => (p.y < -0.22 ? hoof : shag(p)) };
  const horn = (p) => (Math.abs(p.x) > 0.11 ? rgb(0x3a3028) : Math.abs(p.x) > 0.05 ? rgb(0xc8b894) : rgb(0xeee2c4));
  return {
    kind: 'quad', density: 16, legSwing: 0.55,
    parts: [
      { name: 'body', size: [0.8, 0.74, 1.26], pivot: [0, 0.97, 0], paint: shag },
      { name: 'skirt', parent: 'body', size: [0.86, 0.18, 1.2], pivot: [0, -0.36, 0], paint: (p) => mul(shag(p), 0.85) },
      {
        name: 'head', size: [0.52, 0.5, 0.44], pivot: [0, 1.18, 0.62], center: [0, 0, 0.2],
        paint: (p) => (p.face === 'pz' && p.j === 3 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x15110f) : shag(p)),
      },
      { name: 'fringe', parent: 'head', size: [0.56, 0.16, 0.1], pivot: [0, 0.14, 0.42], paint: (p) => mul(shag(p), 1.05) },
      { name: 'muzzle', parent: 'head', size: [0.36, 0.24, 0.14], pivot: [0, -0.11, 0.47],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x0e0a08) : muzzle) },
      { name: 'hornL', parent: 'head', geo: 'hornLong', size: [0.34, 0.08, 0.08], pivot: [0.24, 0.2, 0.14], center: [0.17, 0, 0], rot: [0, 0, 0.3], paint: horn },
      { name: 'hornR', parent: 'head', geo: 'hornLong', size: [0.34, 0.08, 0.08], pivot: [-0.24, 0.2, 0.14], center: [-0.17, 0, 0], rot: [0, 0, -0.3] },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.1, 0.06], pivot: [0.26, 0.04, 0.08], center: [0.08, 0, 0], rot: [0, 0, -0.3], paint: shag },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.1, 0.06], pivot: [-0.26, 0.04, 0.08], center: [-0.08, 0, 0], rot: [0, 0, 0.3] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.25, 0.6, 0.46] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.25, 0.6, 0.46] },
      { ...legSpec, name: 'legBL', geo: 'legB', pivot: [0.25, 0.6, -0.46] },
      { ...legSpec, name: 'legBR', geo: 'legB', pivot: [-0.25, 0.6, -0.46] },
      { name: 'tail', size: [0.08, 0.6, 0.08], pivot: [0, 1.26, -0.64], center: [0, -0.3, -0.02], rot: [0.12, 0, 0], paint: (p) => (p.y < -0.12 ? dark : ginger) },
    ],
  };
}

function vacheChaude() {
  const pearl = rgb(0xdcd8d0), ash = rgb(0xa49e96), shade = rgb(0xbcb6ae), muzzle = rgb(0x4a4442), hoof = rgb(0x2e2a28);
  // Robe courte : gris perle, garrot et bosse plus sombres, poil fin moucheté.
  const coat = (p) => {
    const k = vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1111) > 0.7 ? 0.95 : 1;
    return mul(p.mz > 0.25 && p.my > 0.55 ? ash : p.my < 0.3 ? shade : pearl, k);
  };
  const legSpec = { size: [0.2, 0.66, 0.2], center: [0, -0.33, 0], paint: (p) => (p.y < -0.24 ? hoof : coat(p)) };
  const horn = (p) => (p.y > 0.05 ? rgb(0x2a2624) : rgb(0x5a524a));
  return {
    kind: 'quad', density: 16, legSwing: 0.6,
    parts: [
      { name: 'body', size: [0.68, 0.66, 1.24], pivot: [0, 0.99, 0], paint: coat },
      { name: 'hump', parent: 'body', size: [0.36, 0.26, 0.32], pivot: [0, 0.42, 0.38], paint: (p) => mul(ash, vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1112) > 0.6 ? 0.92 : 1) },
      { name: 'dewlap', parent: 'body', size: [0.1, 0.3, 0.3], pivot: [0, -0.24, 0.58], paint: () => shade },
      {
        name: 'head', size: [0.44, 0.48, 0.46], pivot: [0, 1.24, 0.62], center: [0, 0, 0.2],
        paint: (p) => (p.face === 'pz' && p.j === 3 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x15110f) : coat(p)),
      },
      { name: 'muzzle', parent: 'head', size: [0.32, 0.22, 0.14], pivot: [0, -0.12, 0.47],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x1a1414) : muzzle) },
      { name: 'hornL', parent: 'head', geo: 'horn', size: [0.07, 0.16, 0.07], pivot: [0.16, 0.26, 0.1], center: [0, 0.08, 0], rot: [-0.2, 0, -0.25], paint: horn },
      { name: 'hornR', parent: 'head', geo: 'horn', size: [0.07, 0.16, 0.07], pivot: [-0.16, 0.26, 0.1], center: [0, 0.08, 0], rot: [-0.2, 0, 0.25] },
      { name: 'earL', parent: 'head', geo: 'earLong', size: [0.08, 0.28, 0.06], pivot: [0.24, 0.08, 0.14], center: [0, -0.14, 0], rot: [0, 0, 0.55], paint: (p) => (p.face === 'pz' ? rgb(0xc8a8a0) : coat(p)) },
      { name: 'earR', parent: 'head', geo: 'earLong', size: [0.08, 0.28, 0.06], pivot: [-0.24, 0.08, 0.14], center: [0, -0.14, 0], rot: [0, 0, -0.55] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.22, 0.66, 0.46] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.22, 0.66, 0.46] },
      { ...legSpec, name: 'legBL', geo: 'legB', pivot: [0.22, 0.66, -0.46] },
      { ...legSpec, name: 'legBR', geo: 'legB', pivot: [-0.22, 0.66, -0.46] },
      { name: 'tail', size: [0.06, 0.66, 0.06], pivot: [0, 1.28, -0.62], center: [0, -0.33, -0.02], rot: [0.1, 0, 0], paint: (p) => (p.y < -0.2 ? rgb(0x2a2624) : ash) },
    ],
  };
}

/**
 * Cochon. « froid » : cochon laineux (toison bouclée blond crème, groin et sabots ardoise) ; « chaud » : cochon
 * de garrigue (peau gris-noir aux soies éparses, crête de soies le long du dos, groin allongé).
 */
function cochon(key = '') {
  if (key === 'froid') return cochonLaineux();
  if (key === 'chaud') return cochonGarrigue();
  return cochonTempere();
}

function cochonTempere() {
  const peach = rgb(0xe8aa96), belly = rgb(0xf2c6b2), dark = rgb(0x4e3e3c), snout = rgb(0xd4827a), hoof = rgb(0x5a4640);
  const coat = (p) => {
    // Large selle sombre sur l'arrière-train, au bord irrégulier.
    const edge = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 23) * 0.22;
    if (p.mz < 0.02 + edge && p.mz > -0.42 - edge && p.my > 0.36) return dark;
    return p.my < 0.4 ? belly : peach;
  };
  const legSpec = { size: [0.2, 0.32, 0.2], center: [0, -0.16, 0], paint: (p) => (p.y < -0.09 ? hoof : peach) };
  return {
    kind: 'quad', density: 16, legSwing: 0.7,
    parts: [
      { name: 'body', size: [0.7, 0.56, 1.04], pivot: [0, 0.58, 0], paint: coat },
      {
        name: 'head', size: [0.5, 0.46, 0.4], pivot: [0, 0.62, 0.5], center: [0, 0.02, 0.18],
        paint: (p) => {
          if (p.face === 'pz' && p.j === 2) {
            if (p.i === 1 || p.i === p.W - 2) return rgb(0x1a1414);
            if (p.i === 0 || p.i === p.W - 1) return rgb(0xfaf4ee);
          }
          return peach;
        },
      },
      {
        name: 'snout', parent: 'head', size: [0.26, 0.18, 0.1], pivot: [0, -0.07, 0.42],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 0 || p.i === p.W - 1) ? rgb(0x7a403c) : snout),
      },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.16, 0.05], pivot: [0.17, 0.23, 0.26], center: [0, -0.04, 0.03], rot: [0.9, 0, -0.2], paint: () => rgb(0xcf8e80) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.16, 0.05], pivot: [-0.17, 0.23, 0.26], center: [0, -0.04, 0.03], rot: [0.9, 0, 0.2] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.22, 0.32, 0.36] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.22, 0.32, 0.36] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.22, 0.32, -0.36] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.22, 0.32, -0.36] },
      { name: 'tail', size: [0.06, 0.16, 0.06], pivot: [0, 0.72, -0.52], center: [0, 0.04, -0.03], rot: [-0.6, 0, 0], paint: () => peach },
      { name: 'tailTip', parent: 'tail', size: [0.06, 0.06, 0.12], pivot: [0.03, 0.13, -0.06], rot: [0, 0.5, 0], paint: () => peach },
    ],
  };
}

function cochonLaineux() {
  const fleece = rgb(0xe6d2a4), curlL = rgb(0xf6e6c0), curlD = rgb(0xb89a68), skin = rgb(0x4a3e3c), hoof = rgb(0x2e2626);
  // Boucles : petites spirales claires et creux sombres, irréguliers.
  const wool = (p) => {
    const n = vnoise(p.mx * 14, p.my * 14, p.mz * 14, 1121);
    const c = hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 1122);
    return n > 0.62 ? curlL : n < 0.34 || c > 0.86 ? curlD : fleece;
  };
  const legSpec = { size: [0.2, 0.3, 0.2], center: [0, -0.15, 0], paint: (p) => (p.y < -0.08 ? hoof : wool(p)) };
  return {
    kind: 'quad', density: 16, legSwing: 0.7,
    parts: [
      { name: 'body', size: [0.8, 0.66, 1.1], pivot: [0, 0.6, 0], paint: wool },
      {
        name: 'head', size: [0.52, 0.48, 0.42], pivot: [0, 0.64, 0.52], center: [0, 0.02, 0.18],
        paint: (p) => (p.face === 'pz' && p.j === 2 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x100c0c) : p.face === 'pz' && p.j < 3 ? mul(wool(p), 0.9) : wool(p)),
      },
      { name: 'snout', parent: 'head', size: [0.26, 0.18, 0.1], pivot: [0, -0.08, 0.43],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 0 || p.i === p.W - 1) ? rgb(0x161010) : skin) },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.18, 0.18, 0.06], pivot: [0.17, 0.22, 0.26], center: [0, -0.05, 0.03], rot: [1.1, 0, -0.25], paint: wool },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.18, 0.18, 0.06], pivot: [-0.17, 0.22, 0.26], center: [0, -0.05, 0.03], rot: [1.1, 0, 0.25] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.24, 0.3, 0.38] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.24, 0.3, 0.38] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.24, 0.3, -0.38] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.24, 0.3, -0.38] },
      { name: 'tail', size: [0.08, 0.14, 0.08], pivot: [0, 0.78, -0.56], center: [0, 0.04, -0.03], rot: [-0.6, 0, 0], paint: wool },
    ],
  };
}

function cochonGarrigue() {
  const slate = rgb(0x46403e), slateL = rgb(0x5e5652), bristle = rgb(0x24201e), snoutC = rgb(0x6a5450), hoof = rgb(0x1e1a18);
  const hide = (p) => {
    const h = hash(Math.round(p.mx * 32), Math.round(p.my * 32), Math.round(p.mz * 32), 1131);
    return h > 0.9 ? bristle : h > 0.8 ? slateL : vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1132) > 0.6 ? slateL : slate;
  };
  const legSpec = { size: [0.16, 0.36, 0.16], center: [0, -0.18, 0], paint: (p) => (p.y < -0.12 ? hoof : hide(p)) };
  return {
    kind: 'quad', density: 16, legSwing: 0.75,
    parts: [
      { name: 'body', size: [0.62, 0.54, 1.06], pivot: [0, 0.62, 0], paint: hide },
      { name: 'crest', parent: 'body', size: [0.08, 0.1, 0.9], pivot: [0, 0.31, 0.04], paint: (p) => (hash(p.i, p.j, p.k ?? 0, 1133) > 0.4 ? bristle : slateL) },
      {
        name: 'head', size: [0.44, 0.42, 0.42], pivot: [0, 0.66, 0.52], center: [0, 0.02, 0.18],
        paint: (p) => (p.face === 'pz' && p.j === 2 && (p.i === 1 || p.i === p.W - 2) ? rgb(0xc89030) : hide(p)),
      },
      { name: 'snout', parent: 'head', size: [0.22, 0.16, 0.18], pivot: [0, -0.08, 0.46],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 0 || p.i === p.W - 1) ? rgb(0x1a1212) : snoutC) },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.12, 0.18, 0.05], pivot: [0.15, 0.24, 0.2], center: [0, 0.06, 0], rot: [-0.2, 0, -0.3], paint: hide },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.12, 0.18, 0.05], pivot: [-0.15, 0.24, 0.2], center: [0, 0.06, 0], rot: [-0.2, 0, 0.3] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.2, 0.36, 0.38] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.2, 0.36, 0.38] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.2, 0.36, -0.38] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.2, 0.36, -0.38] },
      { name: 'tail', size: [0.05, 0.24, 0.05], pivot: [0, 0.8, -0.54], center: [0, -0.12, 0], rot: [0.3, 0, 0], paint: (p) => (p.y < -0.08 ? bristle : slate) },
    ],
  };
}

/** Couleurs de laine des moutons (clé de robe -> [laine, ombre]). */
export const WOOL_COLORS = {
  blanche: 0xf6f1e4, gris_clair: 0xb4b2aa, grise: 0x5e5e62, noire: 0x2a2628, marron: 0x76502e, rose: 0xf2aac2,
};

function mouton(key = '') {
  const [color, state] = key.split('+');
  const sheared = state === 'tondu';
  const wool = rgb(WOOL_COLORS[color] ?? WOOL_COLORS.blanche), face = rgb(0x363030), muzzle = rgb(0x5a504c), hoof = rgb(0x1c1818);
  const skin = rgb(0xd8c4a8);
  const fleece = (p) => {
    if (sheared) return mul(skin, vnoise(p.mx * 9, p.my * 9, p.mz * 9, 31) > 0.6 ? 0.94 : 1); // peau rase
    // Boucles : petites taches claires et sombres.
    const n = vnoise(p.mx * 9, p.my * 9, p.mz * 9, 31);
    return mul(wool, n > 0.62 ? 1.0 : n < 0.36 ? 0.86 : 0.94);
  };
  const legSpec = { size: [0.16, 0.5, 0.16], center: [0, -0.25, 0], paint: (p) => (p.y < -0.18 ? hoof : p.y > 0.12 ? fleece(p) : face) };
  const parts = [
    { name: 'body', size: sheared ? [0.66, 0.56, 1.0] : [0.8, 0.68, 1.12], pivot: [0, 0.8, 0], paint: fleece },
    {
      name: 'head', size: [0.36, 0.4, 0.4], pivot: [0, 0.98, 0.52], center: [0, 0, 0.2],
      paint: (p) => {
        if (p.face === 'pz') {
          if (p.j === 2 && (p.i === 0 || p.i === p.W - 1)) return rgb(0xe8b040);
          if (p.j >= 4) return p.j === 5 && (p.i === 2 || p.i === 3) ? rgb(0x1c1818) : muzzle;
        }
        return face;
      },
    },
    { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.06], pivot: [0.18, 0.06, 0.1], center: [0.08, 0, 0], rot: [0, 0, -0.5], paint: () => face },
    { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.06], pivot: [-0.18, 0.06, 0.1], center: [-0.08, 0, 0], rot: [0, 0, 0.5] },
    { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.22, 0.5, 0.38] },
    { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.22, 0.5, 0.38] },
    { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.22, 0.5, -0.38] },
    { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.22, 0.5, -0.38] },
    { name: 'tail', size: [0.16, 0.2, 0.1], pivot: [0, 0.98, sheared ? -0.52 : -0.58], center: [0, -0.06, 0], paint: fleece },
  ];
  if (!sheared) {
    parts.splice(1, 0,
      { name: 'tuft1', parent: 'body', size: [0.56, 0.1, 0.8], pivot: [0, 0.38, -0.02], paint: fleece },
      { name: 'tuft2', parent: 'body', size: [0.9, 0.4, 0.86], pivot: [0, 0.02, -0.02], paint: fleece });
    parts.splice(4, 0, { name: 'cap', parent: 'head', size: [0.42, 0.16, 0.34], pivot: [0, 0.2, 0.12], paint: fleece });
  }
  return { kind: 'quad', density: 16, legSwing: 0.65, parts };
}

/**
 * Poule. « froid » : poule des neiges, grosse boule de plumes blanches, camail et queue liserés de noir,
 * pattes emplumées ; « chaud » : coq de combat élancé, camail doré, poitrail noir aux reflets verts.
 */
const CHICKEN_PAL = {
  '': { rust: 0xa8542c, dark: 0x7a3a20, cream: 0xe8cea0, head: 0xba6436, tailA: 0x3e6e58, tailB: 0x223a30, feet: 0xf0be3c, wing: 0x4a2a1c },
  froid: { rust: 0xf4f0e8, dark: 0xd8d2c8, cream: 0xffffff, head: 0xece6dc, tailA: 0x2a2a30, tailB: 0x101014, feet: 0xf4f0e8, wing: 0xc8c2b8 },
  chaud: { rust: 0xc8782a, dark: 0x1e2a24, cream: 0x2a3a30, head: 0xd89a3a, tailA: 0x2e6a48, tailB: 0x0e1a14, feet: 0xe0b030, wing: 0x8a3a1a },
};

function poulet(key = '') {
  const P = CHICKEN_PAL[key] ?? CHICKEN_PAL[''];
  const rust = rgb(P.rust), dark = rgb(P.dark), cream = rgb(P.cream), red = rgb(0xc82c2c), yellow = rgb(0xf0be3c);
  const fluffy = key === 'froid', slim = key === 'chaud';
  const feathers = (p) => {
    // Poule des neiges : camail liseré de noir (petites écailles) ; coq de combat : camail doré sur le dos.
    if (fluffy && p.my > 0.44 && hash(Math.round(p.mx * 24), Math.round(p.my * 24), Math.round(p.mz * 24), 47) < 0.4) return rgb(0x26262c);
    if (slim && p.my > 0.42 && p.mz > -0.05) return rgb(0xe0a040);
    if (p.face === 'pz' || (p.mz > 0.1 && p.my < 0.36)) return cream; // plastron
    return hash(Math.round(p.mx * 24), Math.round(p.my * 24), Math.round(p.mz * 24), 41) < 0.28 ? dark : rust;
  };
  const tail = (p) => (vnoise(p.mx * 14, p.my * 14, p.mz * 14, 43) > 0.55 ? rgb(P.tailA) : rgb(P.tailB));
  const legSpec = { size: fluffy ? [0.08, 0.2, 0.08] : [0.05, slim ? 0.26 : 0.2, 0.05], center: [0, slim ? -0.13 : -0.1, 0], paint: (p) => (fluffy && p.y > -0.12 ? rgb(P.feet) : yellow) };
  return {
    kind: 'bird', density: 28, legSwing: 0.9,
    parts: [
      { name: 'body', size: fluffy ? [0.42, 0.38, 0.48] : slim ? [0.28, 0.3, 0.42] : [0.34, 0.3, 0.44], pivot: [0, slim ? 0.42 : 0.35, 0], paint: feathers },
      {
        name: 'head', size: [0.2, 0.26, 0.2], pivot: [0, 0.46, 0.17], center: [0, 0.1, 0.03],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z > 0.02 && p.z < 0.07) return rgb(0x100c0a);
          return rgb(P.head);
        },
      },
      { name: 'beak', parent: 'head', size: [0.1, 0.06, 0.1], pivot: [0, 0.1, 0.17], paint: () => yellow },
      { name: 'wattle', parent: 'head', size: [0.06, 0.09, 0.05], pivot: [0, 0.02, 0.15], paint: () => red },
      { name: 'comb', parent: 'head', size: [0.05, 0.08, 0.16], pivot: [0, 0.27, 0.03], paint: () => red },
      { name: 'wingL', geo: 'wing', size: [0.05, 0.2, 0.32], pivot: [0.195, 0.47, 0], center: [0, -0.1, 0], paint: (p) => (p.z < -0.08 ? rgb(P.wing) : dark) },
      { name: 'wingR', geo: 'wing', size: [0.05, 0.2, 0.32], pivot: [-0.195, 0.47, 0], center: [0, -0.1, 0] },
      { name: 'tail', size: [0.22, 0.26, 0.06], pivot: [0, 0.42, -0.2], center: [0, 0.1, 0], rot: [-0.55, 0, 0], paint: tail },
      { ...legSpec, name: 'legL', geo: 'leg', pivot: [0.08, slim ? 0.27 : 0.2, 0.02] },
      { ...legSpec, name: 'legR', geo: 'leg', pivot: [-0.08, slim ? 0.27 : 0.2, 0.02] },
      { name: 'footL', parent: 'legL', geo: 'foot', size: [0.1, 0.03, 0.13], pivot: [0, slim ? -0.245 : -0.185, 0.03], paint: () => (fluffy ? rgb(P.feet) : yellow) },
      { name: 'footR', parent: 'legR', geo: 'foot', size: [0.1, 0.03, 0.13], pivot: [0, slim ? -0.245 : -0.185, 0.03] },
    ],
  };
}

function zombie() {
  const skin = rgb(0x968ea8), skinDark = rgb(0x746c8c), rot = rgb(0x788c6e);
  const tunic = rgb(0xaa622c), tunicDark = rgb(0x7e4420), belt = rgb(0x3a2c24), cloth = rgb(0x3e3848);
  const flesh = (p) => {
    const n = vnoise(p.mx * 6, p.my * 6, p.mz * 6, 51);
    return n > 0.68 ? rot : n < 0.34 ? skinDark : skin;
  };
  const rag = (p) => (Math.round(p.my * 16) % 3 === 0 ? tunicDark : tunic);
  const torn = (p, s) => vnoise(p.mx * 8, p.my * 8, p.mz * 8, s);
  const armSpec = {
    parent: 'torso', size: [0.2, 0.68, 0.2], center: [0, -0.28, 0],
    paint: (p) => (p.y > 0.06 + torn(p, 53) * 0.2 ? rag(p) : p.y < -0.26 ? skinDark : flesh(p)),
  };
  const legSpec = {
    size: [0.24, 0.72, 0.24], center: [0, -0.36, 0],
    paint: (p) => (p.y < -0.2 + torn(p, 57) * 0.22 ? flesh(p) : cloth),
  };
  return {
    kind: 'zombie', density: 16, legSwing: 0.55,
    parts: [
      {
        name: 'torso', size: [0.52, 0.68, 0.28], pivot: [0, 0.72, 0], center: [0, 0.34, 0], rot: [0.2, 0, 0],
        paint: (p) => {
          if (p.y < -0.26) return torn(p, 59) > 0.6 ? flesh(p) : belt;
          if (torn(p, 61) > 0.7) return flesh(p); // déchirures
          return rag(p);
        },
      },
      {
        name: 'head', parent: 'torso', size: [0.44, 0.44, 0.44], pivot: [0, 0.68, 0.02], center: [0, 0.22, 0], rot: [-0.05, 0, 0.06],
        paint: (p) => {
          const hair = rgb(0x2c2632);
          if (p.face === 'py') return vnoise(p.mx * 7, 3, p.mz * 7, 63) > 0.3 ? hair : flesh(p);
          if (p.face !== 'pz' && p.j <= 1 && hash(p.i, p.j, p.face.charCodeAt(1), 65) > 0.3) return hair;
          if (p.face === 'pz') {
            if (p.j === 0 && hash(p.i, 0, 0, 67) > 0.5) return hair;
            const socket = (p.j === 2 || p.j === 3) && (p.i === 1 || p.i === 2 || p.i === 4 || p.i === 5);
            if (socket) return p.j === 3 && (p.i === 2 || p.i === 4) ? [255, 176, 48, 1] : rgb(0x1e1826);
            if (p.j === 5 && p.i >= 1 && p.i <= 5) return p.i === 2 || p.i === 5 ? rgb(0xd8d0b8) : rgb(0x221a22);
          }
          return flesh(p);
        },
      },
      { ...armSpec, name: 'armL', geo: 'arm', pivot: [0.36, 0.6, 0], rot: [-1.4, 0, 0] },
      { ...armSpec, name: 'armR', geo: 'arm', pivot: [-0.36, 0.6, 0], rot: [-1.15, 0, 0] },
      { ...legSpec, name: 'legL', geo: 'leg', pivot: [0.13, 0.72, 0] },
      { ...legSpec, name: 'legR', geo: 'leg', pivot: [-0.13, 0.72, 0] },
    ],
  };
}

function squelette() {
  const bone = rgb(0xe4dcc4), boneDark = rgb(0xb4a888), hollow = rgb(0x28221e);
  const moss = rgb(0x4e6c3c), mossDark = rgb(0x385030), wood = rgb(0x785430), leather = rgb(0x6e482c);
  const limb = (len) => (p) => (Math.abs(p.y) < 0.04 || Math.abs(p.y) > len / 2 - 0.05 ? boneDark : bone);
  const scarf = (p) => (Math.round((p.mx + p.mz) * 16) % 3 === 0 ? mossDark : moss);
  const armSpec = { size: [0.1, 0.66, 0.1], center: [0, -0.3, 0], paint: limb(0.66) };
  const legSpec = { size: [0.12, 0.74, 0.12], center: [0, -0.37, 0], paint: limb(0.74) };
  return {
    kind: 'squelette', density: 16, legSwing: 0.6,
    parts: [
      { name: 'pelvis', size: [0.34, 0.1, 0.18], pivot: [0, 0.79, 0], paint: () => bone },
      {
        name: 'torso', size: [0.4, 0.56, 0.22], pivot: [0, 0.84, 0], center: [0, 0.28, 0],
        paint: (p) => {
          if (p.face === 'py' || p.face === 'ny') return hollow;
          const spine = (p.face === 'pz' || p.face === 'nz') && Math.abs(p.x) < 0.04;
          if (spine) return bone;
          if (p.j % 2 === 0 && p.j < p.H - 2) return p.j === 0 ? bone : mul(bone, 0.95);
          return hollow;
        },
      },
      { name: 'scarf', parent: 'torso', size: [0.48, 0.13, 0.32], pivot: [0, 0.55, 0], paint: scarf },
      { name: 'scarfEnd', parent: 'torso', size: [0.13, 0.34, 0.05], pivot: [0.12, 0.5, 0.15], center: [0, -0.17, 0], rot: [-0.12, 0, 0.08], paint: (p) => (p.y < -0.12 && hash(p.i, p.j, 0, 71) > 0.5 ? mossDark : scarf(p)) },
      { name: 'quiver', parent: 'torso', size: [0.13, 0.42, 0.1], pivot: [-0.06, 0.3, -0.17], rot: [0, 0, 0.45], paint: (p) => (p.face === 'py' ? rgb(0xd8d4c8) : p.j % 4 === 1 ? rgb(0x4c3020) : leather) },
      {
        name: 'head', size: [0.44, 0.44, 0.44], pivot: [0, 1.44, 0], center: [0, 0.22, 0],
        paint: (p) => {
          if (p.face === 'pz') {
            const socket = (p.j === 2 || p.j === 3) && (p.i === 1 || p.i === 2 || p.i === 4 || p.i === 5);
            if (socket) return p.j === 3 && (p.i === 1 || p.i === 5) ? [120, 236, 255, 1] : hollow;
            if (p.j === 4 && p.i === 3) return hollow;
            if (p.j === 5) return p.i % 2 === 0 ? boneDark : hollow;
            if (p.j === 6) return boneDark;
          }
          if (p.face === 'py' && p.i === p.j + 1 && p.j < 4) return boneDark; // fêlure
          if (p.face === 'px' && p.j === p.i && p.i < 3) return boneDark;
          return bone;
        },
      },
      { ...armSpec, name: 'armL', geo: 'arm', pivot: [0.27, 1.36, 0] },
      { ...armSpec, name: 'armR', geo: 'arm', pivot: [-0.27, 1.36, 0] },
      // Arc tenu dans la main gauche : le bois est le long de l'axe Z du bras (vertical bras tendu).
      { name: 'bow', parent: 'armL', size: [0.04, 0.05, 0.44], pivot: [0, -0.62, 0], paint: () => wood },
      { name: 'bowTipA', parent: 'bow', geo: 'bowTip', size: [0.04, 0.05, 0.24], pivot: [0, 0, 0.22], center: [0, 0, 0.1], rot: [0.6, 0, 0], paint: () => wood },
      { name: 'bowTipB', parent: 'bow', geo: 'bowTip', size: [0.04, 0.05, 0.24], pivot: [0, 0, -0.22], center: [0, 0, -0.1], rot: [-0.6, 0, 0] },
      { name: 'bowString', parent: 'bow', size: [0.012, 0.012, 0.8], pivot: [0, 0.15, 0], paint: () => rgb(0xdcdcd0) },
      { ...legSpec, name: 'legL', geo: 'leg', pivot: [0.11, 0.74, 0] },
      { ...legSpec, name: 'legR', geo: 'leg', pivot: [-0.11, 0.74, 0] },
    ],
  };
}

// --- Nouvelles créatures (jalon 3) -------------------------------------------------

/** Yeux sur la face avant : `rows` lignes (depuis le haut), colonnes à `inset` pixels des bords. */
const eyes = (p, row, inset, color, rows = 1) => p.face === 'pz' && p.j >= row && p.j < row + rows
  && (p.i === inset || p.i === p.W - 1 - inset) ? color : null;

const RABBIT_COATS = {
  brun: [0x8a6440, 0xb89070], creme: [0xd8c39a, 0xf0e2c4], gris: [0x8c8a86, 0xbcb8b2],
  noir: [0x2e2a28, 0x5a5450], pie: [0xf2efe8, 0x2e2a28], blanc: [0xf2f0ea, 0xfaf8f4],
};

function lapin(key = 'brun') {
  const [a, b] = RABBIT_COATS[key] ?? RABBIT_COATS.brun;
  const main = rgb(a), light = rgb(b), white = rgb(0xf6f2ec), pink = rgb(0xe8a0a8);
  const coat = key === 'pie'
    ? (p) => (vnoise(p.mx * 6 + 3, p.my * 6, p.mz * 6, 81) > 0.62 ? light : main)
    : (p) => (p.my < 0.16 || (p.face === 'pz' && p.my < 0.3) ? mix(main, light, 0.7) : main);
  return {
    kind: 'rabbit', density: 32, legSwing: 0.5,
    parts: [
      { name: 'body', size: [0.28, 0.24, 0.4], pivot: [0, 0.22, -0.02], rot: [-0.12, 0, 0], paint: coat },
      {
        name: 'head', size: [0.22, 0.2, 0.2], pivot: [0, 0.3, 0.16], center: [0, 0.04, 0.08],
        paint: (p) => eyes(p, 2, 1, rgb(0x141010)) ?? (p.face === 'pz' && p.j === 4 && Math.abs(p.x) < 0.03 ? pink : coat(p)),
      },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.06, 0.22, 0.035], pivot: [0.05, 0.13, 0.03], center: [0, 0.11, 0], rot: [-0.25, 0, -0.12], paint: (p) => (p.face === 'pz' && Math.abs(p.y) < 0.08 ? pink : main) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.06, 0.22, 0.035], pivot: [-0.05, 0.13, 0.03], center: [0, 0.11, 0], rot: [-0.25, 0, 0.12] },
      { name: 'tail', size: [0.1, 0.1, 0.08], pivot: [0, 0.28, -0.24], paint: () => white },
      { name: 'legFL', geo: 'leg', size: [0.05, 0.14, 0.05], pivot: [0.07, 0.13, 0.12], center: [0, -0.065, 0], paint: (p) => (p.y < -0.04 ? light : main) },
      { name: 'legFR', geo: 'leg', size: [0.05, 0.14, 0.05], pivot: [-0.07, 0.13, 0.12], center: [0, -0.065, 0] },
      { name: 'legBL', geo: 'haunch', size: [0.08, 0.12, 0.2], pivot: [0.12, 0.12, -0.12], center: [0, -0.06, 0.03], paint: (p) => (p.y < -0.03 ? light : main) },
      { name: 'legBR', geo: 'haunch', size: [0.08, 0.12, 0.2], pivot: [-0.12, 0.12, -0.12], center: [0, -0.06, 0.03] },
    ],
  };
}

function chevre() {
  const coat = rgb(0xe2dac8), shade = rgb(0xb8ae98), stripe = rgb(0x8a7c66), horn = rgb(0x6a7280), hoof = rgb(0x3a3430);
  const fleece = (p) => {
    if (Math.abs(p.mx) < 0.06 && p.my > 0.98) return stripe;           // raie dorsale
    const n = vnoise(p.mx * 8, p.my * 8, p.mz * 8, 91);
    return p.my < 0.62 && n > 0.4 ? shade : mul(coat, n > 0.7 ? 0.92 : 1); // franges du ventre
  };
  const legSpec = { size: [0.13, 0.54, 0.13], center: [0, -0.27, 0], paint: (p) => (p.y < -0.2 ? hoof : mix(coat, shade, 0.4)) };
  const hornPaint = (p) => mul(horn, 0.85 + 0.3 * ((Math.round(p.my * 30) % 2)));
  return {
    kind: 'quad', density: 16, legSwing: 0.6,
    parts: [
      { name: 'body', size: [0.5, 0.5, 0.86], pivot: [0, 0.8, 0], paint: fleece },
      {
        name: 'head', size: [0.28, 0.3, 0.34], pivot: [0, 1.02, 0.42], center: [0, 0.02, 0.15],
        paint: (p) => eyes(p, 1, 0, rgb(0xd8a020)) ?? coat,
      },
      { name: 'muzzle', parent: 'head', size: [0.2, 0.16, 0.12], pivot: [0, -0.06, 0.36], paint: (p) => (p.face === 'pz' && p.j === 0 && (p.i === 0 || p.i === p.W - 1) ? rgb(0x4a3a30) : shade) },
      { name: 'beard', parent: 'head', size: [0.08, 0.18, 0.06], pivot: [0, -0.14, 0.32], center: [0, -0.08, 0], paint: () => stripe },
      { name: 'hornL', parent: 'head', geo: 'horn', size: [0.07, 0.22, 0.07], pivot: [0.08, 0.15, 0.06], center: [0, 0.1, 0], rot: [-0.6, 0, -0.18], paint: hornPaint },
      { name: 'hornR', parent: 'head', geo: 'horn', size: [0.07, 0.22, 0.07], pivot: [-0.08, 0.15, 0.06], center: [0, 0.1, 0], rot: [-0.6, 0, 0.18] },
      { name: 'hornTipL', parent: 'hornL', geo: 'hornTip', size: [0.06, 0.16, 0.06], pivot: [0, 0.2, 0], center: [0, 0.07, 0], rot: [-0.9, 0, 0], paint: hornPaint },
      { name: 'hornTipR', parent: 'hornR', geo: 'hornTip', size: [0.06, 0.16, 0.06], pivot: [0, 0.2, 0], center: [0, 0.07, 0], rot: [-0.9, 0, 0] },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.14, 0.06, 0.05], pivot: [0.14, 0.06, 0.06], center: [0.07, 0, 0], rot: [0, 0, 0.3], paint: () => shade },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.14, 0.06, 0.05], pivot: [-0.14, 0.06, 0.06], center: [-0.07, 0, 0], rot: [0, 0, -0.3] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.15, 0.54, 0.3] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.15, 0.54, 0.3] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.15, 0.54, -0.3] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.15, 0.54, -0.3] },
      { name: 'tail', size: [0.08, 0.14, 0.06], pivot: [0, 1.0, -0.44], center: [0, 0.05, 0], rot: [-0.5, 0, 0], paint: () => stripe },
    ],
  };
}

function renard() {
  const fur = rgb(0xd2692e), dark = rgb(0xa04a22), white = rgb(0xf2ebe0), black = rgb(0x221a18);
  const coat = (p) => (p.my < 0.36 && p.face !== 'py' ? white : vnoise(p.mx * 7, p.my * 7, p.mz * 7, 101) > 0.66 ? dark : fur);
  const legSpec = { size: [0.08, 0.3, 0.08], center: [0, -0.15, 0], paint: (p) => (p.y < -0.02 ? black : fur) };
  return {
    kind: 'quad', density: 20, legSwing: 0.75,
    parts: [
      { name: 'body', size: [0.34, 0.28, 0.64], pivot: [0, 0.44, 0], paint: coat },
      {
        name: 'head', size: [0.32, 0.26, 0.26], pivot: [0, 0.5, 0.32], center: [0, 0.03, 0.11],
        paint: (p) => eyes(p, 2, 1, rgb(0x1a1210)) ?? (p.y < -0.04 || (p.face === 'pz' && Math.abs(p.x) > 0.1 && p.y < 0.02) ? white : fur),
      },
      { name: 'snout', parent: 'head', size: [0.13, 0.1, 0.14], pivot: [0, -0.05, 0.3], paint: (p) => (p.face === 'pz' && p.j === 0 ? black : p.y < -0.01 ? white : fur) },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.09, 0.13, 0.04], pivot: [0.09, 0.15, 0.06], center: [0, 0.06, 0], paint: (p) => (p.y > 0.03 ? black : p.face === 'pz' ? white : fur) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.09, 0.13, 0.04], pivot: [-0.09, 0.15, 0.06], center: [0, 0.06, 0] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.1, 0.3, 0.22] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.1, 0.3, 0.22] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.1, 0.3, -0.22] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.1, 0.3, -0.22] },
      { name: 'tail', size: [0.16, 0.16, 0.46], pivot: [0, 0.5, -0.3], center: [0, -0.02, -0.21], rot: [-0.35, 0, 0], paint: (p) => (p.z < -0.14 ? white : fur) },
    ],
  };
}

const PARROT_PLUMES = {
  rouge: [0xd2302a, 0x2e5ad0, 0xf0c43a], bleu: [0x2e6ad8, 0xf0c43a, 0x2a2a6a],
  vert: [0x3aa83a, 0xd8382c, 0x2e6ad8], jaune: [0xe8c030, 0x2ea0a0, 0xd8582c],
};

function perroquet(key = 'rouge') {
  const [a, b, c] = (PARROT_PLUMES[key] ?? PARROT_PLUMES.rouge).map(rgb);
  const beak = rgb(0x3a3636), feet = rgb(0x5a5450);
  return {
    kind: 'bird', density: 32, legSwing: 0.8,
    parts: [
      { name: 'body', size: [0.2, 0.3, 0.2], pivot: [0, 0.32, 0], rot: [0.3, 0, 0], paint: (p) => (p.face === 'pz' && p.y < 0 ? c : a) },
      {
        name: 'head', size: [0.18, 0.18, 0.2], pivot: [0, 0.48, 0.06], center: [0, 0.08, 0.02],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z > 0.02) return rgb(0x0c0a0a);
          if ((p.face === 'px' || p.face === 'nx') && p.j >= 1 && p.j <= 3 && p.z > -0.02) return rgb(0xf2f0ea);
          return a;
        },
      },
      { name: 'beak', parent: 'head', size: [0.07, 0.11, 0.09], pivot: [0, 0.06, 0.14], rot: [0.35, 0, 0], paint: () => beak },
      { name: 'crest', parent: 'head', size: [0.04, 0.1, 0.12], pivot: [0, 0.2, -0.04], rot: [-0.5, 0, 0], paint: () => c },
      { name: 'wingL', geo: 'wing', size: [0.04, 0.26, 0.16], pivot: [0.12, 0.44, -0.02], center: [0, -0.12, 0], paint: (p) => (p.y < -0.06 ? b : a) },
      { name: 'wingR', geo: 'wing', size: [0.04, 0.26, 0.16], pivot: [-0.12, 0.44, -0.02], center: [0, -0.12, 0] },
      { name: 'tail', size: [0.1, 0.32, 0.04], pivot: [0, 0.24, -0.1], center: [0, -0.14, 0], rot: [0.55, 0, 0], paint: (p) => (p.y < -0.06 ? b : a) },
      { name: 'legL', geo: 'leg', size: [0.04, 0.12, 0.04], pivot: [0.05, 0.13, 0.02], center: [0, -0.06, 0], paint: () => feet },
      { name: 'legR', geo: 'leg', size: [0.04, 0.12, 0.04], pivot: [-0.05, 0.13, 0.02], center: [0, -0.06, 0] },
    ],
  };
}

function tortue() {
  const shell = rgb(0x4a7a3a), shellDark = rgb(0x2e5226), rim = rgb(0x6e5a32), skin = rgb(0x7aa266), belly = rgb(0xd8cc94);
  const plates = (p) => {
    // Écailles hexagonales approximées : un réseau décalé de lignes sombres.
    const u = p.mx * 7, v = p.mz * 6 + (Math.floor(p.mx * 7) % 2) * 0.5;
    return (u - Math.floor(u) < 0.14 || v - Math.floor(v) < 0.14) ? shellDark : shell;
  };
  const flipper = (p) => (hash(p.i, p.j, 3, 111) > 0.8 ? mul(skin, 0.85) : skin);
  return {
    kind: 'turtle', density: 16, legSwing: 0.5,
    parts: [
      { name: 'shell', size: [0.82, 0.2, 0.88], pivot: [0, 0.24, 0], paint: (p) => (p.face === 'py' ? plates(p) : p.face === 'ny' ? belly : rim) },
      { name: 'dome', parent: 'shell', size: [0.6, 0.12, 0.66], pivot: [0, 0.16, -0.02], paint: plates },
      {
        name: 'head', size: [0.22, 0.18, 0.24], pivot: [0, 0.22, 0.42], center: [0, 0, 0.1],
        paint: (p) => ((p.face === 'px' || p.face === 'nx') && p.j === 1 && p.z > 0.04 ? rgb(0x101010) : skin),
      },
      { name: 'legFL', geo: 'flipF', size: [0.28, 0.05, 0.14], pivot: [0.36, 0.14, 0.26], center: [0.13, 0, 0], paint: flipper },
      { name: 'legFR', geo: 'flipF', size: [0.28, 0.05, 0.14], pivot: [-0.36, 0.14, 0.26], center: [-0.13, 0, 0] },
      { name: 'legBL', geo: 'flipB', size: [0.18, 0.05, 0.14], pivot: [0.3, 0.14, -0.34], center: [0.08, 0, -0.02], paint: flipper },
      { name: 'legBR', geo: 'flipB', size: [0.18, 0.05, 0.14], pivot: [-0.3, 0.14, -0.34], center: [-0.08, 0, -0.02] },
    ],
  };
}

function poisson() {
  const back = rgb(0x4a6e6a), belly = rgb(0xe6dcc0), stripe = rgb(0xc8902e), fin = rgb(0x7a9890);
  const scales = (p) => {
    if (p.my < 0.1) return belly;
    if (Math.abs(p.my - 0.15) < 0.025) return stripe;                     // ligne latérale ocre
    return hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 121) > 0.85 ? mul(back, 0.7) : back;
  };
  return {
    kind: 'fish', density: 40,
    parts: [
      { name: 'body', size: [0.14, 0.22, 0.32], pivot: [0, 0.15, 0], paint: scales },
      {
        name: 'snout', size: [0.12, 0.17, 0.08], pivot: [0, 0.14, 0.2],
        paint: (p) => ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z < 0.01 ? rgb(0x0e0c0a) : scales(p)),
      },
      { name: 'tail', size: [0.02, 0.22, 0.14], pivot: [0, 0.15, -0.16], center: [0, 0, -0.07], paint: () => fin },
      { name: 'dorsal', size: [0.02, 0.08, 0.16], pivot: [0, 0.29, -0.02], paint: () => fin },
      { name: 'finL', geo: 'fin', size: [0.08, 0.02, 0.06], pivot: [0.07, 0.08, 0.06], center: [0.04, 0, 0], paint: () => fin },
      { name: 'finR', geo: 'fin', size: [0.08, 0.02, 0.06], pivot: [-0.07, 0.08, 0.06], center: [-0.04, 0, 0] },
    ],
  };
}

function calmar() {
  const mantle = rgb(0x2c3a6e), spot = rgb(0x5a4a96), inner = rgb(0x6a3a6e), eye = rgb(0xe8e0c8);
  const skin = (p) => (vnoise(p.mx * 9, p.my * 9, p.mz * 9, 131) > 0.64 ? spot : mantle);
  const parts = [
    {
      name: 'body', size: [0.5, 0.52, 0.5], pivot: [0, 0.46, 0],
      paint: (p) => {
        if ((p.face === 'px' || p.face === 'nx') && p.j >= 4 && p.j <= 5 && p.z > 0.05 && p.z < 0.16) {
          return p.j === 5 ? rgb(0x101018) : eye;
        }
        return skin(p);
      },
    },
  ];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const part = { name: `t${k}`, geo: 'tentacle', size: [0.08, 0.44, 0.08], pivot: [Math.sin(a) * 0.17, 0.22, Math.cos(a) * 0.17], center: [0, -0.22, 0], rot: [0.25, a + Math.PI, 0] };
    if (k === 0) part.paint = (p) => (p.y < -0.12 ? inner : skin(p));
    parts.push(part);
  }
  return { kind: 'squid', density: 20, parts };
}

function chauve_souris() {
  const fur = rgb(0x4a3a30), membrane = rgb(0x2e2420), bone = rgb(0x5a4a40);
  const wing = (p) => (Math.abs(p.my - 0.34) < 0.015 || hash(p.i, p.j, 0, 141) > 0.93 ? bone : membrane);
  return {
    kind: 'bat', density: 32,
    parts: [
      { name: 'body', size: [0.16, 0.22, 0.14], pivot: [0, 0.26, 0], paint: () => fur },
      {
        name: 'head', size: [0.16, 0.14, 0.14], pivot: [0, 0.37, 0], center: [0, 0.07, 0.02],
        paint: (p) => eyes(p, 1, 1, [255, 176, 96, 1]) ?? fur,
      },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.05, 0.08, 0.03], pivot: [0.05, 0.16, 0.02], center: [0, 0.03, 0], paint: () => membrane },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.05, 0.08, 0.03], pivot: [-0.05, 0.16, 0.02], center: [0, 0.03, 0] },
      { name: 'wingL', geo: 'wing', size: [0.24, 0.2, 0.02], pivot: [0.08, 0.34, 0], center: [0.12, -0.07, 0], paint: wing },
      { name: 'wingR', geo: 'wing', size: [0.24, 0.2, 0.02], pivot: [-0.08, 0.34, 0], center: [-0.12, -0.07, 0] },
      { name: 'tipL', parent: 'wingL', geo: 'tip', size: [0.2, 0.16, 0.02], pivot: [0.24, 0, 0], center: [0.1, -0.06, 0], paint: wing },
      { name: 'tipR', parent: 'wingR', geo: 'tip', size: [0.2, 0.16, 0.02], pivot: [-0.24, 0, 0], center: [-0.1, -0.06, 0] },
      { name: 'feet', size: [0.1, 0.06, 0.04], pivot: [0, 0.13, 0], paint: () => bone },
    ],
  };
}

/**
 * Tenues des métiers : robe, liseré, chapeau éventuel, et un détail propre (`apron` : tablier ; `mail` :
 * tablier de mailles ; `stain` : taches de sang ; `stole` : étole dorée ; `dust` : poussière de pierre ;
 * `wool` : laine écrue mouchetée ; `goggles`, `monocle`, `band` : lunettes, monocle, bandeau).
 */
const VILLAGER_ROBES = {
  fermier: { robe: 0x6a7a3a, trim: 0x8a6a3a, hat: 0xd8b85a },
  forgeron: { robe: 0x4a4644, trim: 0x7a5230, hat: null, apron: true },
  erudit: { robe: 0x6a3e86, trim: 0xd8c47a, hat: null },
  armurier: { robe: 0x3e4452, trim: 0x9a9ea6, hat: null, mail: true, goggles: true },
  boucher: { robe: 0xd8d2c8, trim: 0x9a2a24, hat: null, stain: true, band: 0x9a2a24 },
  cartographe: { robe: 0x2e4a7a, trim: 0xd8b040, hat: null, monocle: true },
  pretre: { robe: 0x5e2450, trim: 0xe0b840, hat: null, stole: true },
  pecheur: { robe: 0x4a6878, trim: 0xe0c040, hat: 0xe8c43a },
  flechier: { robe: 0x58663a, trim: 0x6a4a2a, hat: 0x4e5a2e, feather: true },
  tanneur: { robe: 0x7a5636, trim: 0x4a3020, hat: null, apron: true },
  macon: { robe: 0x8a8478, trim: 0x5a5048, hat: null, dust: true },
  berger: { robe: 0xb0a07a, trim: 0xf0ece0, hat: 0x6a4a2a, wool: true },
  outilleur: { robe: 0x343638, trim: 0x8a5a2a, hat: null, apron: true, goggles: true },
  // Marchand ambulant : longue robe de voyage bleu nuit à galon safran, capuche, sac à dos et couverture roulée.
  marchand: { robe: 0x24427e, trim: 0xd89a2a, hat: null, hood: true, pack: true },
};

function villageois(key = 'fermier') {
  const style = VILLAGER_ROBES[key] ?? VILLAGER_ROBES.fermier;
  const skin = rgb(0xc89a78), skinDark = rgb(0xa87a5a), hair = rgb(0x4a3424);
  const robe = rgb(style.robe), trim = rgb(style.trim);
  const cloth = (p) => {
    const front = p.face === 'pz' && Math.abs(p.x) < 0.16 && p.my < 1.2;
    const h = hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 153);
    if (style.apron && front) return h > 0.85 ? mul(trim, 0.8) : trim;                            // tablier de cuir
    if (style.mail && front) return (Math.round(p.mx * 40) + Math.round(p.my * 40)) % 2 ? rgb(0xb8bcc4) : rgb(0x6a6e76); // mailles
    if (style.stain && front) return h > 0.88 ? trim : rgb(0xf2eee6);                            // tablier taché
    if (style.stole && p.face === 'pz' && Math.abs(p.x) < 0.06) return h > 0.8 ? rgb(0xfff0a0) : trim; // étole
    if (Math.abs(p.my - 0.62) < 0.03) return trim;                                            // ceinture
    if (style.wool && p.my > 1.18) return h > 0.7 ? mul(trim, 0.9) : trim;                    // col de laine
    if (style.wool) return h > 0.8 ? mul(robe, 0.86) : h < 0.15 ? rgb(0xd8ccb0) : robe;        // laine écrue
    if (style.dust && h > 0.82) return rgb(0xc8c2b4);                                         // poussière de pierre
    return Math.round(p.my * 20) % 4 === 0 ? mul(robe, 0.88) : robe;
  };
  const parts = [
    { name: 'legL', geo: 'leg', size: [0.18, 0.6, 0.18], pivot: [0.1, 0.6, 0], center: [0, -0.3, 0], paint: (p) => (p.y < -0.22 ? rgb(0x3a2a20) : mul(robe, 0.7)) },
    { name: 'legR', geo: 'leg', size: [0.18, 0.6, 0.18], pivot: [-0.1, 0.6, 0], center: [0, -0.3, 0] },
    { name: 'torso', size: [0.46, 0.72, 0.28], pivot: [0, 0.6, 0], center: [0, 0.36, 0], paint: cloth },
    { name: 'skirt', parent: 'torso', size: [0.5, 0.36, 0.32], pivot: [0, 0, 0], center: [0, -0.16, 0], paint: cloth },
    { name: 'arms', parent: 'torso', size: [0.54, 0.16, 0.16], pivot: [0, 0.44, 0.2], paint: (p) => (Math.abs(p.x) < 0.1 ? skin : robe) },
    {
      name: 'head', size: [0.4, 0.46, 0.4], pivot: [0, 1.32, 0], center: [0, 0.23, 0],
      paint: (p) => {
        if (p.face === 'py' || (p.face !== 'pz' && p.j <= 1)) return hair;
        if (p.face === 'pz') {
          if (p.j === 0) return hair;
          if (style.band && p.j === 1) return rgb(style.band);                                    // bandeau
          if (style.goggles && p.j === 3 && p.i >= 1 && p.i <= p.W - 2) return p.i === 2 || p.i === p.W - 3 ? rgb(0x8ac0d0) : rgb(0x3a3028); // lunettes de protection
          if (style.monocle && p.j >= 2 && p.j <= 4 && p.i >= p.W - 4 && p.i <= p.W - 2 && !(p.j === 3 && p.i === p.W - 3)) return rgb(0xd8b040); // monocle
          if (p.j === 2 && p.i >= 1 && p.i <= p.W - 2) return key === 'erudit' && (p.i === 2 || p.i === p.W - 3) ? rgb(0xd8c47a) : hair; // sourcils, lunettes
          const e = eyes(p, 3, 1, rgb(0x2e6a3a));
          if (e) return e;
          if ((key === 'forgeron' || key === 'armurier' || key === 'pecheur') && p.j >= 5 && p.j <= 6 && p.i >= 1 && p.i <= p.W - 2) return key === 'pecheur' ? rgb(0x8a7a6a) : hair; // moustache, barbe grise
        }
        return skin;
      },
    },
    { name: 'nose', parent: 'head', size: [0.09, 0.17, 0.09], pivot: [0, 0.14, 0.24], paint: () => skinDark },
  ];
  if (style.hat) {
    parts.push(
      { name: 'brim', parent: 'head', size: [0.62, 0.04, 0.62], pivot: [0, 0.47, 0], paint: (p) => (hash(p.i, p.j, 7, 151) > 0.7 ? mul(rgb(style.hat), 0.8) : rgb(style.hat)) },
      { name: 'crown', parent: 'head', size: [0.42, 0.12, 0.42], pivot: [0, 0.54, 0], paint: (p) => (p.j === p.H - 1 ? rgb(key === 'fermier' ? 0x9a3a2a : style.trim) : rgb(style.hat)) },
    );
    if (style.feather) parts.push({ name: 'feather', parent: 'head', size: [0.03, 0.26, 0.08], pivot: [0.2, 0.62, -0.06], center: [0, 0.1, 0], rot: [-0.4, 0, -0.3], paint: (p) => (p.y > 0.06 ? rgb(0xc83a2a) : rgb(0xf0e8d8)) });
  }
  if (style.hood) {
    // Capuche : posée sur le crâne, retombe derrière et sur les côtés ; doublure safran au bord du visage.
    const hood = (p) => {
      if (p.face === 'pz') return trim;
      const h = hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 157);
      return h > 0.86 ? mul(robe, 0.8) : Math.round(p.my * 24) % 5 === 0 ? mul(robe, 0.9) : robe;
    };
    parts.push(
      { name: 'hoodTop', parent: 'head', size: [0.48, 0.06, 0.46], pivot: [0, 0.49, -0.01], paint: hood },
      { name: 'hoodBack', parent: 'head', size: [0.48, 0.52, 0.05], pivot: [0, 0.24, -0.225], paint: hood },
      { name: 'hoodL', parent: 'head', geo: 'hoodSide', size: [0.04, 0.5, 0.42], pivot: [0.22, 0.25, 0.0], paint: hood },
      { name: 'hoodR', parent: 'head', geo: 'hoodSide', size: [0.04, 0.5, 0.42], pivot: [-0.22, 0.25, 0.0] },
      { name: 'cape', parent: 'torso', size: [0.5, 0.9, 0.04], pivot: [0, 0.0, -0.16], center: [0, 0.27, 0], paint: hood },
    );
  }
  if (style.pack) {
    // Sac à dos de cuir (rabat, boucles de laiton, coutures) et couverture roulée par-dessus.
    const leather = rgb(0x7a4e2a);
    const bag = (p) => {
      if (p.face === 'nz' && p.y > 0.08) return p.y > 0.09 && Math.abs(p.x) < 0.03 && p.y < 0.12 ? rgb(0xd8b040) : mul(leather, 0.82); // rabat et boucle
      if (Math.abs(Math.abs(p.x) - 0.1) < 0.015 && p.face === 'nz') return rgb(0x3a2414);                               // sangles
      return hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 159) > 0.85 ? mul(leather, 0.88) : leather;
    };
    const roll = (p) => (Math.round(p.x * 40) % 4 === 0 ? rgb(0x9a2a24) : Math.abs(p.x) > 0.17 ? rgb(0x6a5a40) : rgb(0x4e6a4a));
    parts.push(
      { name: 'pack', parent: 'torso', size: [0.38, 0.42, 0.18], pivot: [0, 0.38, -0.27], paint: bag },
      { name: 'bedroll', parent: 'torso', size: [0.44, 0.13, 0.13], pivot: [0, 0.66, -0.26], paint: roll },
      { name: 'cup', parent: 'pack', size: [0.07, 0.08, 0.07], pivot: [0.22, -0.1, 0], paint: () => rgb(0xa8acb0) },
    );
  }
  return { kind: 'villager', density: 16, legSwing: 0.5, parts };
}

function loup(key = '') {
  const grey = rgb(0x9c9a96), back = rgb(0x6e6c6a), cream = rgb(0xe4ddd0), black = rgb(0x1e1a1a);
  const fur = (p) => (p.my < 0.48 ? cream : vnoise(p.mx * 8, p.my * 8, p.mz * 8, 161) > 0.55 && p.my > 0.66 ? back : grey);
  const eye = key === 'colere' ? [255, 60, 40, 1] : key === 'apprivoise' ? rgb(0x3a2a1a) : [232, 196, 80, 1];
  const legSpec = { size: [0.12, 0.38, 0.12], center: [0, -0.19, 0], paint: (p) => (p.y < -0.14 ? cream : grey) };
  const parts = [
    { name: 'body', size: [0.38, 0.36, 0.76], pivot: [0, 0.56, -0.04], paint: fur },
    { name: 'mane', parent: 'body', size: [0.46, 0.44, 0.32], pivot: [0, 0.03, 0.28], paint: fur },
    {
      name: 'head', size: [0.32, 0.28, 0.28], pivot: [0, 0.7, 0.44], center: [0, 0.02, 0.11],
      paint: (p) => eyes(p, 2, 1, eye) ?? (p.y < -0.06 ? cream : grey),
    },
    { name: 'snout', parent: 'head', size: [0.15, 0.12, 0.16], pivot: [0, -0.06, 0.32], paint: (p) => (p.face === 'pz' && p.j === 0 ? black : p.y < 0 ? cream : grey) },
    { name: 'earL', parent: 'head', geo: 'ear', size: [0.08, 0.12, 0.05], pivot: [0.09, 0.15, 0.06], center: [0, 0.06, 0], paint: (p) => (p.y > 0.03 ? back : grey) },
    { name: 'earR', parent: 'head', geo: 'ear', size: [0.08, 0.12, 0.05], pivot: [-0.09, 0.15, 0.06], center: [0, 0.06, 0] },
    { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.12, 0.38, 0.24] },
    { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.12, 0.38, 0.24] },
    { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.12, 0.38, -0.3] },
    { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.12, 0.38, -0.3] },
    { name: 'tail', size: [0.1, 0.42, 0.1], pivot: [0, 0.68, -0.42], center: [0, -0.2, 0], rot: [key === 'apprivoise' ? -0.2 : 0.5, 0, 0], paint: (p) => (p.y < -0.14 ? back : grey) },
  ];
  if (key === 'apprivoise') {
    parts.splice(2, 0, { name: 'collar', parent: 'mane', size: [0.5, 0.07, 0.36], pivot: [0, 0.16, 0], paint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.04 ? rgb(0xe8c040) : rgb(0xc42a2a)) });
  }
  return { kind: 'quad', density: 16, legSwing: 0.7, parts };
}

function ours_polaire() {
  const fur = rgb(0xf0ece2), shade = rgb(0xd4cebe), black = rgb(0x1a1616);
  const coat = (p) => (vnoise(p.mx * 6, p.my * 6, p.mz * 6, 171) > 0.62 ? shade : p.face === 'ny' ? shade : fur);
  const legSpec = { size: [0.26, 0.54, 0.28], center: [0, -0.27, 0], paint: (p) => (p.y < -0.22 && p.face === 'pz' ? mul(shade, 0.85) : coat(p)) };
  return {
    kind: 'quad', density: 12, legSwing: 0.45, rears: true,
    parts: [
      { name: 'body', size: [0.82, 0.7, 1.36], pivot: [0, 0.9, -0.04], paint: coat },
      { name: 'hump', parent: 'body', size: [0.7, 0.14, 0.5], pivot: [0, 0.38, 0.3], paint: coat },
      {
        name: 'head', size: [0.44, 0.4, 0.4], pivot: [0, 1.04, 0.66], center: [0, 0, 0.16],
        paint: (p) => eyes(p, 1, 1, black) ?? coat(p),
      },
      { name: 'snout', parent: 'head', size: [0.24, 0.18, 0.18], pivot: [0, -0.08, 0.42], paint: (p) => (p.face === 'pz' && p.j <= 1 && Math.abs(p.x) < 0.06 ? black : fur) },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.1, 0.1, 0.06], pivot: [0.17, 0.22, 0.1], paint: () => shade },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.1, 0.1, 0.06], pivot: [-0.17, 0.22, 0.1] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.26, 0.54, 0.46] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.26, 0.54, 0.46] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.26, 0.54, -0.5] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.26, 0.54, -0.5] },
      { name: 'tail', size: [0.16, 0.14, 0.1], pivot: [0, 1.06, -0.74], paint: () => shade },
    ],
  };
}

function araignee() {
  const umber = rgb(0x3a2c26), dark = rgb(0x241a16), ochre = rgb(0xc08a3a), hair = rgb(0x5a463a);
  const red = [255, 54, 40, 1];
  const abdomen = (p) => {
    // Chevrons ocre sur le dos.
    if (p.face === 'py' || p.face === 'nz') {
      const v = (p.face === 'py' ? -p.mz : p.my) * 7, u = Math.abs(p.mx) * 7;
      if (Math.abs(((v + u) % 1.4) - 0.7) < 0.18 && Math.abs(p.mx) < 0.28) return ochre;
    }
    return hash(p.i, p.j, p.face.charCodeAt(1), 181) > 0.8 ? hair : umber;
  };
  const parts = [
    { name: 'thorax', size: [0.42, 0.3, 0.38], pivot: [0, 0.48, 0.04], paint: (p) => (hash(p.i, p.j, 1, 183) > 0.75 ? hair : dark) },
    { name: 'abdomen', size: [0.72, 0.54, 0.72], pivot: [0, 0.56, -0.46], rot: [-0.12, 0, 0], paint: abdomen },
    {
      name: 'head', size: [0.36, 0.3, 0.3], pivot: [0, 0.5, 0.22], center: [0, 0, 0.13],
      paint: (p) => {
        if (p.face === 'pz') {
          // Six yeux rouges luisants : deux gros, quatre petits.
          if (p.j === 2 && (p.i === 1 || p.i === p.W - 2)) return red;
          if (p.j === 1 && (p.i === 2 || p.i === p.W - 3)) return red;
        }
        return dark;
      },
    },
    { name: 'fangL', parent: 'head', geo: 'fang', size: [0.05, 0.1, 0.05], pivot: [0.06, -0.13, 0.25], center: [0, -0.04, 0], paint: () => rgb(0xd8c8a8) },
    { name: 'fangR', parent: 'head', geo: 'fang', size: [0.05, 0.1, 0.05], pivot: [-0.06, -0.13, 0.25], center: [0, -0.04, 0] },
  ];
  const spread = [-0.75, -0.25, 0.25, 0.75], zs = [0.16, 0.06, -0.04, -0.14];
  for (let k = 0; k < 8; k++) {
    const s = k < 4 ? 1 : -1, n = k % 4;
    const upper = { name: `leg${k}`, geo: 'legUp', size: [0.36, 0.07, 0.07], pivot: [s * 0.18, 0.5, zs[n]], center: [s * 0.18, 0, 0], rot: [0, s * spread[n], s * 0.5] };
    const lower = { name: `foot${k}`, parent: `leg${k}`, geo: 'legLow', size: [0.66, 0.06, 0.06], pivot: [s * 0.36, 0, 0], center: [s * 0.33, 0, 0], rot: [0, 0, -s * 1.55] };
    if (k === 0) { upper.paint = (p) => (Math.abs(p.x) > 0.14 ? ochre : umber); lower.paint = (p) => (Math.abs(p.x) > 0.3 ? dark : umber); }
    if (k === 4) { upper.geo = 'legUpR'; lower.geo = 'legLowR'; upper.paint = (p) => (Math.abs(p.x) > 0.14 ? ochre : umber); lower.paint = (p) => (Math.abs(p.x) > 0.3 ? dark : umber); }
    if (k > 4) { upper.geo = 'legUpR'; lower.geo = 'legLowR'; }
    parts.push(upper, lower);
  }
  return { kind: 'spider', density: 16, legSwing: 0.45, parts };
}

function rampeur() {
  // Golem d'écorce et de lichen, fendu de braises qui s'embrasent quand il va exploser.
  const bark = rgb(0x5e6650), lichen = rgb(0x8fa262), moss = rgb(0x3e4a36), ember = [255, 146, 52, 1];
  const crust = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 191);
    if (Math.abs(n - 0.5) < 0.025) return ember;                          // fissures incandescentes
    if (n > 0.66) return lichen;
    return n < 0.32 ? moss : bark;
  };
  const legSpec = { size: [0.2, 0.36, 0.2], center: [0, -0.18, 0], paint: (p) => (p.y < -0.12 ? moss : crust(p)) };
  return {
    kind: 'quad', density: 16, legSwing: 0.55,
    parts: [
      { name: 'body', size: [0.46, 0.8, 0.34], pivot: [0, 0.36, 0], center: [0, 0.4, 0], paint: crust },
      {
        name: 'head', size: [0.5, 0.46, 0.46], pivot: [0, 1.15, 0], center: [0, 0.23, 0.02],
        paint: (p) => {
          if (p.face === 'pz') {
            const socket = (p.j === 2 || p.j === 3) && (p.i === 1 || p.i === 2 || p.i === p.W - 2 || p.i === p.W - 3);
            if (socket) return p.j === 3 ? ember : rgb(0x161410);
            // Bouche : une fente dentelée qui rougeoie.
            if (p.j === 5 && p.i >= 2 && p.i <= p.W - 3) return (p.i % 2 === 0) ? ember : rgb(0x161410);
            if (p.j === 6 && p.i >= 3 && p.i <= p.W - 4) return rgb(0x161410);
          }
          if (p.face === 'py') return vnoise(p.mx * 9, 1, p.mz * 9, 193) > 0.45 ? lichen : moss;
          return crust(p);
        },
      },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.12, 0.36, 0.1] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.12, 0.36, 0.1] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.12, 0.36, -0.1] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.12, 0.36, -0.1] },
    ],
  };
}

// Brioche vapeur kawaii : pâte pastel plissée au sommet, grands yeux brillants, joues roses et petit sourire.
// Robes : menthe, ciel, lilas, rose, fraise et, plus rare, arc-en-ciel pailleté.
const BAO_COLORS = {
  menthe: 0x62e2b4, ciel: 0x62c0f6, lilas: 0xb48cf2, rose: 0xffa2c4, fraise: 0xff6680,
};
function slime(variant = 'rose') {
  const rainbow = variant === 'arc_en_ciel';
  const base = rgb(BAO_COLORS[variant] ?? BAO_COLORS.rose);
  const cream = rgb(0xfff6e6), ink = rgb(0x2a1838), iris = rgb(0x5a3a8c), shine = [255, 255, 255, 1];
  const blush = rgb(0xff8fa8), smile = rgb(0x4a2030);
  const RAINBOW = [0xfff0a0, 0xffc6a8, 0xffa8cc, 0xd8b0f4, 0xa8c8f8, 0x9ce8d8].map(rgb);
  // Teinte de la pâte : unie (un peu plus claire en haut), ou en bandes pastel pour l'arc-en-ciel.
  const dough = (p) => {
    if (!rainbow) return mix(base, cream, Math.max(0, Math.min(0.35, (p.my - 0.4) * 0.3)));
    const a = Math.atan2(p.mz, p.mx) / (Math.PI * 2) + 0.5 + p.my * 0.25 + vnoise(p.mx * 2, p.my * 2, p.mz * 2, 211) * 0.2;
    const t = ((a % 1) + 1) % 1 * RAINBOW.length, k = Math.floor(t);
    return mix(RAINBOW[k], RAINBOW[(k + 1) % RAINBOW.length], t - k);
  };
  // Plis rayonnants depuis le nœud du sommet, quelques paillettes.
  const pleat = (p) => Math.cos(Math.atan2(p.mz, p.mx) * 9) > 0.72;
  const sparkle = (p) => hash(Math.round(p.mx * 16), Math.round(p.my * 16), Math.round(p.mz * 16), 213) > (rainbow ? 0.95 : 0.993);
  const skin = (p, { top = false } = {}) => {
    if (sparkle(p)) return [...mix(dough(p), [255, 255, 255], 0.75), 1];
    let c = dough(p);
    if (top && pleat(p)) c = mul(c, 0.86);
    if (p.face === 'ny') c = mul(c, 0.8);
    return c;
  };
  // Visage, peint sur l'avant du corps (repère du modèle : x vers la gauche du mob, y vers le haut).
  const face = (p) => {
    if (p.face !== 'pz') return skin(p);
    const x = p.mx, y = p.my;
    for (const ex of [0.36, -0.36]) {
      const dx = (x - ex) / 0.17, dy = (y - 0.6) / 0.2;
      if (dx * dx + dy * dy < 1) {
        if ((x - (ex + 0.06)) ** 2 + (y - 0.68) ** 2 < 0.004) return shine;           // reflet
        if ((x - (ex - 0.06)) ** 2 + (y - 0.52) ** 2 < 0.0018) return shine;          // petit reflet
        return y < 0.56 ? iris : ink;
      }
      const bx = (x - ex * 1.65) / 0.16, by = (y - 0.43) / 0.07;
      if (bx * bx + by * by < 1) return mix(skin(p), blush, 0.75);                  // joues
    }
    const sy = 0.37 + 6 * x * x;                                                      // sourire
    if (Math.abs(x) < 0.15 && Math.abs(y - sy) < 0.045) return smile;
    return skin(p);
  };
  return {
    kind: 'slime', density: 14,
    parts: [
      { name: 'foot', size: [1.6, 0.14, 1.6], pivot: [0, 0.07, 0], paint: (p) => mul(skin(p), 0.9) },
      { name: 'core', size: [1.9, 0.72, 1.9], pivot: [0, 0.5, 0], paint: face },
      { name: 'shoulder', size: [1.62, 0.34, 1.62], pivot: [0, 1.03, 0], paint: (p) => skin(p, { top: true }) },
      { name: 'crown', size: [1.12, 0.24, 1.12], pivot: [0, 1.32, 0], paint: (p) => skin(p, { top: true }) },
      { name: 'knot', size: [0.42, 0.16, 0.42], pivot: [0, 1.52, 0], paint: (p) => mul(skin(p, { top: true }), 0.94) },
    ],
  };
}

function fleche() {
  const wood = rgb(0x8a6a44);
  return {
    kind: 'static', density: 32,
    parts: [
      { name: 'shaft', size: [0.035, 0.035, 0.6], pivot: [0, 0, 0], paint: (p) => (p.z > 0.24 ? rgb(0x9a9a9a) : wood) },
      { name: 'tip', size: [0.07, 0.07, 0.07], pivot: [0, 0, 0.3], paint: () => rgb(0x8c8c90) },
      { name: 'fletchA', size: [0.13, 0.012, 0.14], pivot: [0, 0, -0.24], paint: () => rgb(0xe6e2d8) },
      { name: 'fletchB', size: [0.012, 0.13, 0.14], pivot: [0, 0, -0.24], paint: () => rgb(0xe6e2d8) },
    ],
  };
}

// --- Créatures d’ᾍδης -------------------------------------------------------
// Designs originaux : peuple-sanglier aux crêtes tressées, sanglier à crinière de braises, flambeur en
// cage de basalte entourée d'éclats de flamme, spectre-lanterne aux longs filaments, arpenteur échassier.

const glow = (hex, k = 1) => [...mul(rgb(hex), k), 1];

/**
 * Bipède d’ᾍδης (groinard, groinard zombifié, squelette flétri) : jambes, torse, bras, tête,
 * une épée dans la main droite, un lingot d'or (troc) dans la main gauche, masqué au repos.
 */
function biped({ legH, legW, torso, armW, armL, head, legPaint, torsoPaint, armPaint, headPaint, extras = [], sword, ingot = false }) {
  const hipY = legH, shoulderY = legH + torso[1];
  const parts = [
    { name: 'legL', geo: 'leg', size: [legW, legH, legW], pivot: [torso[0] / 4, hipY, 0], center: [0, -legH / 2, 0], paint: legPaint },
    { name: 'legR', geo: 'leg', size: [legW, legH, legW], pivot: [-torso[0] / 4, hipY, 0], center: [0, -legH / 2, 0] },
    { name: 'torso', size: torso, pivot: [0, hipY, 0], center: [0, torso[1] / 2, 0], paint: torsoPaint },
    { name: 'head', size: head, pivot: [0, shoulderY, 0], center: [0, head[1] / 2, 0.02], paint: headPaint },
    { name: 'armL', geo: 'arm', size: [armW, armL, armW], pivot: [torso[0] / 2 + armW / 2, shoulderY - 0.06, 0], center: [0, -armL / 2 + 0.06, 0], paint: armPaint },
    { name: 'armR', geo: 'arm', size: [armW, armL, armW], pivot: [-torso[0] / 2 - armW / 2, shoulderY - 0.06, 0], center: [0, -armL / 2 + 0.06, 0] },
  ];
  if (sword) {
    // Lame tenue horizontalement vers l'avant, bras au repos.
    const { blade, grip, guard, length } = sword;
    parts.push(
      { name: 'grip', parent: 'armR', size: [0.05, 0.05, 0.16], pivot: [0, -armL + 0.1, 0.02], paint: () => grip },
      { name: 'guard', parent: 'grip', size: [0.2, 0.05, 0.05], pivot: [0, 0, 0.1], paint: () => guard },
      {
        name: 'blade', parent: 'grip', size: [0.07, 0.035, length], pivot: [0, 0, 0.12 + length / 2],
        paint: (p) => (p.face === 'py' && Math.abs(p.x) < 0.012 ? mul(blade, 1.25) : sword.broken && p.z > length / 2 - 0.06 ? mul(blade, 0.6) : blade),
      },
    );
  }
  if (ingot) {
    parts.push({
      name: 'ingot', parent: 'armL', size: [0.1, 0.07, 0.18], pivot: [0, -armL + 0.08, 0.06],
      paint: (p) => (p.face === 'py' ? glow(0xffe680, 0.95) : glow(0xd8a828, 0.85)),
    });
  }
  parts.push(...extras);
  return parts;
}

function groinard() {
  const skin = rgb(0xd89878), skinDark = rgb(0xb06e54), snout = rgb(0xeab494), crest = rgb(0x5a2e22);
  const leather = rgb(0x6e4226), leatherDark = rgb(0x4e2c18), gold = rgb(0xe8be3c), trousers = rgb(0x3c2c2a);
  const torsoPaint = (p) => {
    if (Math.abs(p.y + 0.18) < 0.035) return gold;                          // ceinture à plaques d'or
    if ((p.face === 'pz' || p.face === 'nz') && Math.abs(p.x) < 0.04 && p.y > -0.1) return gold; // lacet doré
    if (p.y > 0.2 && Math.abs(p.x) > 0.15) return skin;                    // épaules nues
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 301) > 0.6 ? leatherDark : leather;
  };
  const headPaint = (p) => {
    if (p.face === 'py') return Math.abs(p.x) < 0.07 ? crest : skinDark;
    if (p.face === 'pz') {
      if (p.j === 3 && (p.i === 1 || p.i === p.W - 2)) return [255, 178, 60, 1];  // yeux ambrés
      if (p.j === 2 && p.i >= 1 && p.i <= p.W - 2 && p.i !== 4 && p.i !== p.W - 5) return skinDark; // arcades
    }
    if (p.face !== 'pz' && p.face !== 'ny' && p.y > 0.12) return hash(p.i, p.j, p.face.charCodeAt(1), 303) > 0.6 ? crest : skinDark;
    return vnoise(p.mx * 7, p.my * 7, p.mz * 7, 305) > 0.66 ? skinDark : skin;
  };
  const parts = biped({
    legH: 0.72, legW: 0.22, torso: [0.52, 0.62, 0.3], armW: 0.18, armL: 0.62, head: [0.56, 0.48, 0.5],
    legPaint: (p) => (p.y < -0.26 ? leatherDark : p.y > 0.26 ? leather : trousers),
    torsoPaint,
    armPaint: (p) => (p.y < -0.22 ? skinDark : Math.abs(p.y + 0.05) < 0.03 ? gold : skin), // bracelet d'or
    headPaint,
    sword: { blade: rgb(0xf2cc46), grip: rgb(0x5a3a20), guard: rgb(0xc89a28), length: 0.62 },
    ingot: true,
    extras: [
      {
        name: 'snout', parent: 'head', size: [0.3, 0.22, 0.14], pivot: [0, 0.13, 0.31],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x6a3428) : snout),
      },
      { name: 'tuskL', parent: 'head', geo: 'tusk', size: [0.05, 0.12, 0.05], pivot: [0.12, 0.06, 0.36], center: [0, 0.05, 0], paint: () => rgb(0xf0e6cc) },
      { name: 'tuskR', parent: 'head', geo: 'tusk', size: [0.05, 0.12, 0.05], pivot: [-0.12, 0.06, 0.36], center: [0, 0.05, 0] },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.18, 0.06, 0.2], pivot: [0.28, 0.36, 0.02], center: [0.08, 0, 0], rot: [0, 0, -0.7], paint: (p) => (p.face === 'ny' ? rgb(0xe8a088) : skinDark) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.18, 0.06, 0.2], pivot: [-0.28, 0.36, 0.02], center: [-0.08, 0, 0], rot: [0, 0, 0.7] },
      // Crête tressée qui retombe dans le dos, nouée d'anneaux d'or.
      { name: 'braid', parent: 'head', size: [0.09, 0.42, 0.09], pivot: [0, 0.4, -0.26], center: [0, -0.2, -0.02], rot: [0.35, 0, 0], paint: (p) => (Math.abs(p.y + 0.12) < 0.03 ? gold : crest) },
    ],
  });
  return { kind: 'biped', density: 16, legSwing: 0.6, parts };
}

function groinard_zombifie() {
  const flesh = rgb(0x9aae8a), rot = rgb(0x6e8462), pinkish = rgb(0xc89a8a), bone = rgb(0xe2dac6), rag = rgb(0x4e4436);
  const skin = (p) => {
    const n = vnoise(p.mx * 7, p.my * 7, p.mz * 7, 311);
    return n > 0.68 ? rot : n < 0.3 ? pinkish : flesh;
  };
  const torsoPaint = (p) => {
    // Côtes à nu sur le flanc gauche, haillons de l'ancienne tunique.
    if (p.face === 'pz' && p.x > 0.04 && p.y > -0.12 && p.y < 0.2) return p.j % 2 === 0 ? bone : rgb(0x3a2a26);
    if (p.y < -0.12) return hash(p.i, p.j, p.face.charCodeAt(1), 313) > 0.75 ? skin(p) : rag;
    return skin(p);
  };
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (p.j === 3 && p.i === 1) return [236, 240, 160, 1];             // un œil pâle
      if (p.j === 3 && p.i === p.W - 2) return rgb(0x2a2a22);             // orbite vide
      if (p.j === 2 && p.i >= p.W - 3) return bone;                       // os du front à nu
    }
    if (p.face === 'nx' && p.j < 3 && p.i > 2) return bone;
    return skin(p);
  };
  const parts = biped({
    legH: 0.72, legW: 0.22, torso: [0.52, 0.62, 0.3], armW: 0.18, armL: 0.62, head: [0.56, 0.48, 0.5],
    legPaint: (p) => (p.y > 0.0 && hash(p.i, p.j, 1, 315) > 0.3 ? rag : skin(p)),
    torsoPaint,
    armPaint: (p) => (p.y < -0.1 && p.face === 'px' ? bone : skin(p)),
    headPaint,
    sword: { blade: rgb(0xc8a440), grip: rgb(0x3a2a1a), guard: rgb(0x8a7230), length: 0.4, broken: true },
    extras: [
      {
        name: 'snout', parent: 'head', size: [0.3, 0.22, 0.14], pivot: [0, 0.13, 0.31],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x3a2a22) : skin(p)),
      },
      { name: 'tuskL', parent: 'head', size: [0.05, 0.14, 0.05], pivot: [0.12, 0.06, 0.36], center: [0, 0.06, 0], paint: () => bone },
      // Une seule oreille, déchirée.
      { name: 'earL', parent: 'head', size: [0.16, 0.06, 0.14], pivot: [0.28, 0.36, 0.02], center: [0.07, 0, 0], rot: [0, 0, -0.9], paint: (p) => (p.i === p.W - 1 ? rot : skin(p)) },
    ],
  });
  return { kind: 'biped', density: 16, legSwing: 0.45, armsForward: true, parts };
}

function squelette_fletri() {
  const bone = rgb(0x2c2a2c), boneEdge = rgb(0x4c4a4e), ash = rgb(0x6a6670), hollow = rgb(0x0c0a0c);
  const ember = [255, 92, 40, 1], sash = rgb(0x3a1e22);
  const limb = (len) => (p) => (Math.abs(p.y) < 0.04 ? boneEdge : Math.abs(p.y) > len / 2 - 0.05 ? ash : bone);
  const parts = biped({
    legH: 0.95, legW: 0.13, torso: [0.46, 0.7, 0.24], armW: 0.12, armL: 0.82, head: [0.48, 0.48, 0.48],
    legPaint: limb(0.95),
    torsoPaint: (p) => {
      if (p.face === 'py' || p.face === 'ny') return hollow;
      if (Math.abs(p.y + 0.24) < 0.06) return vnoise(p.mx * 9, 1, p.mz * 9, 321) > 0.45 ? sash : mul(sash, 0.7); // ceinture d'étoffe
      if ((p.face === 'pz' || p.face === 'nz') && Math.abs(p.x) < 0.04) return boneEdge;
      return p.j % 2 === 0 && p.j < p.H - 3 ? bone : hollow;
    },
    armPaint: limb(0.82),
    headPaint: (p) => {
      if (p.face === 'pz') {
        const socket = (p.j === 2 || p.j === 3) && (p.i === 1 || p.i === 2 || p.i === p.W - 2 || p.i === p.W - 3);
        if (socket) return p.j === 3 && (p.i === 2 || p.i === p.W - 3) ? ember : hollow;
        if (p.j === 4 && (p.i === 3 || p.i === 4)) return hollow;
        if (p.j === 5) return p.i % 2 === 0 ? ash : hollow;
      }
      // Fêlures cendrées sur le crâne.
      if (p.face === 'py' && (p.i === p.j || p.i === p.j + 1) && p.j < 5) return ash;
      if (p.face === 'px' && p.j === p.W - 1 - p.i) return ash;
      return bone;
    },
    sword: { blade: rgb(0x8c8c90), grip: rgb(0x4a3020), guard: rgb(0x5c5c60), length: 0.66 },
    extras: [
      { name: 'pelvis', parent: 'torso', size: [0.38, 0.1, 0.2], pivot: [0, -0.02, 0], paint: () => bone },
      { name: 'sashEnd', parent: 'torso', size: [0.12, 0.42, 0.04], pivot: [0.12, 0.12, 0.13], center: [0, -0.2, 0], rot: [-0.1, 0, 0.06], paint: (p) => (p.y < -0.16 && hash(p.i, p.j, 0, 323) > 0.5 ? mul(sash, 0.6) : sash) },
    ],
  });
  return { kind: 'biped', density: 14, legSwing: 0.55, parts };
}

function sanglier_ardent() {
  const hide = rgb(0x8a3a2c), hideDark = rgb(0x5e2420), mane = rgb(0xd0501e), maneTip = [255, 150, 60, 1];
  const tusk = rgb(0xeee2c4), snout = rgb(0xb06450), hoof = rgb(0x2e2020);
  const coat = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 331);
    if (p.face === 'ny') return hideDark;
    return n > 0.64 ? hideDark : hash(p.i, p.j, p.face.charCodeAt(1), 333) > 0.85 ? mul(hide, 1.18) : hide;
  };
  const legSpec = { size: [0.26, 0.55, 0.26], center: [0, -0.27, 0], paint: (p) => (p.y < -0.19 ? hoof : coat(p)) };
  return {
    kind: 'quad', density: 12, legSwing: 0.55,
    parts: [
      { name: 'body', size: [0.98, 0.78, 1.42], pivot: [0, 0.94, -0.06], paint: coat },
      // Crinière de braises le long de l'échine.
      {
        name: 'mane', parent: 'body', size: [0.26, 0.26, 1.3], pivot: [0, 0.46, 0.06],
        paint: (p) => (p.face === 'py' && hash(p.i, p.j, 0, 335) > 0.55 ? maneTip : vnoise(p.mx * 10, p.my * 10, p.mz * 10, 337) > 0.5 ? mane : mul(mane, 0.7)),
      },
      {
        name: 'head', size: [0.66, 0.56, 0.6], pivot: [0, 0.98, 0.66], center: [0, -0.14, 0.26], rot: [0.35, 0, 0],
        paint: (p) => {
          if (p.face === 'pz' && p.j === 1 && (p.i === 0 || p.i === p.W - 1)) return [255, 120, 40, 1]; // petits yeux de braise
          return coat(p);
        },
      },
      {
        name: 'snout', parent: 'head', size: [0.36, 0.26, 0.14], pivot: [0, -0.26, 0.6],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x3a1a16) : snout),
      },
      { name: 'tuskL', parent: 'head', geo: 'tusk', size: [0.08, 0.32, 0.08], pivot: [0.22, -0.3, 0.5], center: [0, 0.14, 0], rot: [-0.35, 0, -0.25], paint: (p) => (p.y > 0.08 ? rgb(0xfaf4e2) : tusk) },
      { name: 'tuskR', parent: 'head', geo: 'tusk', size: [0.08, 0.32, 0.08], pivot: [-0.22, -0.3, 0.5], center: [0, 0.14, 0], rot: [-0.35, 0, 0.25] },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.2, 0.06, 0.12], pivot: [0.33, 0.08, 0.1], center: [0.08, 0, 0], rot: [0, 0, -0.4], paint: () => hideDark },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.2, 0.06, 0.12], pivot: [-0.33, 0.08, 0.1], center: [-0.08, 0, 0], rot: [0, 0, 0.4] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.3, 0.56, 0.42] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.3, 0.56, 0.42] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.3, 0.56, -0.52] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.3, 0.56, -0.52] },
      { name: 'tail', size: [0.08, 0.36, 0.08], pivot: [0, 1.22, -0.76], center: [0, -0.16, 0], rot: [0.4, 0, 0], paint: (p) => (p.y < -0.1 ? maneTip : hideDark) },
    ],
  };
}

const ROD_COUNT = 12;

function flambeur() {
  const basalt = rgb(0x2e2626), basaltLight = rgb(0x4a3e3a), crack = [255, 196, 70, 1], eye = [255, 244, 170, 1];
  const parts = [
    {
      name: 'head', size: [0.5, 0.5, 0.5], pivot: [0, 1.25, 0], center: [0, 0.25, 0],
      paint: (p) => {
        if (p.face === 'pz') {
          if (p.j === 3 && (p.i === 1 || p.i === 2 || p.i === p.W - 2 || p.i === p.W - 3)) return eye; // fentes lumineuses
          if (p.j === 5 && p.i >= 2 && p.i <= p.W - 3) return crack;                                    // bouche de braise
        }
        const n = vnoise(p.mx * 9, p.my * 9, p.mz * 9, 341);
        if (Math.abs(n - 0.5) < 0.04) return crack;                                                     // fissures
        return n > 0.62 ? basaltLight : basalt;
      },
    },
    // Cœur : brasero suspendu sous la tête.
    {
      name: 'core', size: [0.26, 0.5, 0.26], pivot: [0, 0.98, 0],
      paint: (p) => (Math.abs(p.y) < 0.18 && hash(p.i, p.j, 1, 343) > 0.35 ? glow(0xff9a2a) : basalt),
    },
  ];
  // Éclats de flamme qui tournent en trois anneaux autour du cœur (positions animées).
  for (let k = 0; k < ROD_COUNT; k++) {
    parts.push({
      name: `rod${k}`, geo: 'rod', size: [0.11, 0.46, 0.11], pivot: [0, 0.9, 0], rot: [0, 0, 0],
      paint: (p) => (p.y > 0.12 ? glow(0xffe070) : p.y < -0.14 ? glow(0xd8501a) : glow(0xff9a28)),
    });
  }
  return { kind: 'blaze', density: 20, parts };
}

function cube_magma() {
  const crust = rgb(0x3a2220), crustLight = rgb(0x5a3428), seam = [255, 120, 30, 1], hot = [255, 196, 80, 1];
  // Une tranche : croûte sombre, bords incandescents (la fente entre deux tranches), quelques braises ;
  // ses faces internes (dessus et dessous, sauf en haut et en bas du cube) sont en fusion.
  const slab = (k) => (p) => {
    const inner = (p.face === 'py' && k < 3) || (p.face === 'ny' && k > 0);
    if (inner) return hash(p.i, p.j, k, 357) > 0.5 ? seam : hot;
    if (p.face !== 'py' && p.face !== 'ny' && p.j === p.H - 1 && k > 0 && hash(p.i, k, 1, 359) > 0.25) return seam;
    const h = hash(p.i, p.j, p.face.charCodeAt(1) + k * 7, 355);
    if (h > 0.96) return seam;                                           // braises
    return vnoise(p.mx * 6, p.my * 6, p.mz * 6, 353 + k) > 0.58 ? crustLight : crust;
  };
  const parts = [
    { name: 'core', size: [1.3, 1.6, 1.3], pivot: [0, 1.0, 0], paint: (p) => (vnoise(p.mx * 3, p.my * 3, p.mz * 3, 351) > 0.5 ? hot : seam) },
  ];
  for (let k = 0; k < 4; k++) {
    parts.push({ name: `slab${k}`, size: [2.0, 0.5, 2.0], pivot: [0, 0.25 + k * 0.5, 0], paint: slab(k) });
  }
  parts.push(
    { name: 'eyeL', geo: 'eye', size: [0.34, 0.2, 0.06], pivot: [0.42, 1.38, 1.02], paint: (p) => (p.i === 0 && p.j === 0 ? [255, 255, 220, 1] : [255, 200, 60, 1]) },
    { name: 'eyeR', geo: 'eye', size: [0.34, 0.2, 0.06], pivot: [-0.42, 1.38, 1.02] },
  );
  return { kind: 'magma', density: 8, parts };
}

function spectre() {
  const pale = rgb(0xe6e0ea), mist = rgb(0xc6bed8), soul = [120, 200, 255, 1], tearC = rgb(0x8aa2c0), dark = rgb(0x2a2232);
  const body = (p) => {
    if (p.face === 'pz') {
      // Visage triste : yeux clos en arc, traînées de larmes, bouche tombante.
      const cx = p.W / 2;
      if (p.j === 5 && Math.abs(Math.abs(p.i + 0.5 - cx) - 3.5) < 1.5) return dark;
      if (p.j >= 6 && p.j <= 9 && Math.abs(Math.abs(p.i + 0.5 - cx) - 3.5) < 0.6) return tearC;
      if (p.j === 11 && Math.abs(p.i + 0.5 - cx) < 2) return dark;
      if (p.j === 12 && Math.abs(Math.abs(p.i + 0.5 - cx) - 2.5) < 0.6) return dark;
    }
    const n = vnoise(p.mx * 1.6, p.my * 1.6, p.mz * 1.6, 361);
    if (n > 0.74 && p.face !== 'pz') return soul;                     // lueurs d'âmes sous la peau
    return n > 0.56 ? mist : pale;
  };
  const parts = [
    { name: 'body', size: [3.2, 2.8, 3.2], pivot: [0, 2.2, 0], paint: body },
    // Yeux et bouche qui s'ouvrent avant le tir (animés à l'échelle).
    { name: 'eyeL', geo: 'eye', size: [0.5, 0.36, 0.06], pivot: [0.7, 2.6, 1.62], paint: () => [255, 70, 60, 1] },
    { name: 'eyeR', geo: 'eye', size: [0.5, 0.36, 0.06], pivot: [-0.7, 2.6, 1.62] },
    { name: 'mouth', size: [0.9, 0.5, 0.06], pivot: [0, 1.6, 1.62], paint: (p) => (p.j === 0 ? dark : [255, 120, 60, 1]) },
  ];
  // Filaments : 9 longs voiles qui pendent sous le corps.
  const lengths = [1.3, 1.0, 1.5, 0.9, 1.6, 1.1, 1.4, 1.0, 1.2];
  let k = 0;
  for (const x of [-1, 0, 1]) {
    for (const z of [-1, 0, 1]) {
      const len = lengths[k];
      parts.push({
        name: `t${k}`, geo: `t${len}`, size: [0.28, len, 0.28], pivot: [x * 1.05, 0.85, z * 1.05], center: [0, -len / 2, 0],
        paint: (p) => (p.y < -len / 2 + 0.2 ? soul : p.y > 0 ? pale : mist),
      });
      k++;
    }
  }
  return { kind: 'spectre', density: 5, parts };
}

function arpenteur() {
  const red = rgb(0xd8483a), redDark = rgb(0x9e2c28), lip = rgb(0x4a1214), eye = [255, 220, 120, 1];
  const parts = [
    {
      name: 'body', size: [0.9, 0.66, 0.84], pivot: [0, 1.24, 0],
      paint: (p) => {
        if (p.face === 'pz') {
          if (p.j === 3 && (p.i === 3 || p.i === p.W - 4)) return eye;
          if (p.j === 7 && p.i >= 2 && p.i <= p.W - 3) return lip;                       // large bouche
          if (p.j === 8 && (p.i === 2 || p.i === p.W - 3)) return lip;
        }
        return vnoise(p.mx * 6, p.my * 6, p.mz * 6, 371) > 0.62 ? redDark : red;
      },
    },
    { name: 'legL', geo: 'leg', size: [0.16, 0.92, 0.16], pivot: [0.24, 0.92, 0], center: [0, -0.46, 0], paint: (p) => (p.y < -0.38 ? rgb(0x2e1012) : redDark) },
    { name: 'legR', geo: 'leg', size: [0.16, 0.92, 0.16], pivot: [-0.24, 0.92, 0], center: [0, -0.46, 0] },
  ];
  // Filaments dressés sur le dos (ils retombent quand il a froid).
  for (let k = 0; k < 6; k++) {
    const x = ((k % 3) - 1) * 0.28, z = k < 3 ? 0.18 : -0.18;
    parts.push({
      name: `spine${k}`, geo: 'spine', size: [0.06, 0.4, 0.06], pivot: [x, 0.33, z], center: [0, 0.2, 0], parent: 'body',
      paint: (p) => (p.y > 0.1 ? [255, 150, 70, 1] : redDark),
    });
  }
  return { kind: 'strider', density: 18, legSwing: 0.7, parts };
}

function boule_feu(key = 'petite') {
  const big = key === 'grosse';
  const s = big ? 0.9 : 0.32;
  return {
    kind: 'static', density: big ? 12 : 24,
    parts: [
      {
        name: 'ball', size: [s, s, s], pivot: [0, 0, 0],
        paint: (p) => {
          const n = vnoise(p.mx * 6, p.my * 6, p.mz * 6, 381);
          if (big && n > 0.68) return glow(0x5a2a1a);                     // croûte sombre
          return n > 0.5 ? glow(0xffd060) : glow(0xff7a20);
        },
      },
      { name: 'halo', size: [s * 0.7, s * 1.3, s * 0.7], pivot: [0, 0, 0], paint: () => glow(0xffa030, 0.95) },
    ],
  };
}

// --- Ελίζ : la foule de la ville du droit ------------------------------------------------------
// Personnages en boîtes : jambes, torse, bras, tête (7 × 7 pixels de face), coiffures et couvre-chefs
// peints par code. Repère : la créature regarde vers +Z, sa gauche est en +X.

const SKINS = [0xf0c8a0, 0xe0b08a, 0xc8946a, 0xa87048, 0x7a4e30, 0x5a3622];

/**
 * Peinture d'une tête de 0,44 bloc : visage (yeux, nez, bouche), coiffure et accessoires.
 * `style` : 'court', 'long', 'chignon', 'chauve' (couronne de cheveux), 'aucun' (sous un casque).
 */
function headPainter({ skin, hair, style = 'court', eye = 0x2a2220, mouth = 0x8e4a44, brows = null, mustache = null, glasses = null, blush = false }) {
  const S = rgb(skin), H = rgb(hair), E = rgb(eye), M = rgb(mouth), shade = mul(rgb(skin), 0.86);
  const isHair = (p) => {
    const side = p.face === 'px' || p.face === 'nx';
    switch (style) {
      case 'aucun': return false;
      case 'chauve': return (side || p.face === 'nz') && p.y > -0.08 && p.y < 0.1 && (p.face === 'nz' || p.z < 0.08);
      case 'long':
        return p.face === 'py' || p.face === 'nz' || p.y > 0.15 || (side && (p.z < 0.08 || p.y > 0.02))
          || (p.face === 'pz' && Math.abs(p.x) > 0.16 && p.y > -0.14);
      default: // court, chignon
        return p.face === 'py' || p.y > 0.16 || (p.face === 'nz' && p.y > -0.06) || (side && p.z < -0.04 && p.y > -0.06)
          || (side && p.y > 0.08);
    }
  };
  // Visage peint en coordonnées (tête de 0,44 : yeux à ±0,115, bouche à −0,14) : net à toute densité.
  const G = glasses !== null ? rgb(glasses) : null, B = brows !== null ? rgb(brows) : null, MU = mustache !== null ? rgb(mustache) : null;
  const WHITE = [250, 250, 244], PUPIL = [20, 18, 18];
  return (p) => {
    if (p.face === 'pz') {
      const { x, y } = p, ax = Math.abs(x);
      const dx = ax - 0.115;
      if (G && Math.abs(dx) < 0.062 && Math.abs(y) < 0.048 && (Math.abs(dx) > 0.048 || Math.abs(y) > 0.034)) return G; // monture
      if (G && ax < 0.055 && y > 0.012 && y < 0.03) return mul(G, 0.85);                                              // pont
      if (Math.abs(dx) < 0.045 && Math.abs(y) < 0.028) {                                                             // œil
        if (y > 0.016) return shade;                                                                                  // paupière
        const ix = x > 0 ? x - 0.115 : x + 0.115;
        if (Math.abs(ix) < 0.024) {
          if (Math.abs(ix) < 0.01 && y > -0.012) return PUPIL;
          if (ix > 0.008 && ix < 0.018 && y > 0.002) return [255, 255, 255];                                         // reflet
          return y < -0.012 ? mul(E, 0.8) : E;
        }
        return WHITE;
      }
      if (B && ax > 0.06 && ax < 0.17 && y > 0.05 && y < 0.078) return B;
      if (MU && ax < 0.1 && y > -0.118 && y < -0.088) return ax > 0.085 ? mul(MU, 0.85) : MU;
      if (ax < 0.06 && y > -0.158 && y < -0.128) return ax > 0.048 ? mix(M, S, 0.6) : y > -0.143 ? mul(M, 0.82) : M; // bouche
      if (ax < 0.022 && y > -0.09 && y < -0.065) return shade;                                                         // sous le nez
      if (blush && ax > 0.1 && ax < 0.17 && y < -0.045 && y > -0.1) return mix(S, [230, 120, 110], 0.3);
      if (y < -0.19 && !isHair(p)) return mix(S, shade, 0.6);                                                          // menton
    }
    if (isHair(p)) return vnoise(p.mx * 14, p.my * 14, p.mz * 14, 701) > 0.62 ? mul(H, 0.82) : H;
    return p.face === 'ny' ? shade : S;
  };
}

/** Nez et oreilles : la couleur de peau du visage (lue sous l'œil, côté joue), plus sombre dessous. */
const skinOf = (headPaint) => headPaint({ face: 'pz', x: 0.06, y: -0.04, z: 0.21, i: 2, j: 4, W: 7, H: 7, mx: 0.06, my: 1.56, mz: 0.21 });
const noseOf = (headPaint) => { const c = skinOf(headPaint); return (p) => (p.face === 'ny' ? mul(c, 0.8) : p.face === 'pz' ? mul(c, 1.05) : c); };
const earOf = (headPaint) => { const c = skinOf(headPaint); return (p) => (p.face === 'px' && Math.abs(p.y) < 0.025 && Math.abs(p.z) < 0.015 ? mul(c, 0.8) : c); };

/** Jambe : pantalon (ou bas de robe), chaussures en bas. */
const legPainter = (trousers, shoes = 0x2a2420, sock = null) => (p) => {
  if (p.y < -0.29) return p.face === 'py' ? rgb(trousers) : rgb(shoes);
  if (sock !== null && p.y < -0.2) return rgb(sock);
  return rgb(trousers);
};

/** Bras : manche, main nue en bas (ou gant). */
const armPainter = (sleeve, skin, { cuff = null, glove = null, sleeveLen = 0.24 } = {}) => (p) => {
  if (p.y < -sleeveLen) return glove !== null ? rgb(glove) : p.face === 'ny' ? mul(rgb(skin), 0.85) : rgb(skin);
  if (cuff !== null && p.y < -sleeveLen + 0.05) return rgb(cuff);
  if (typeof sleeve === 'function') return sleeve(p);
  return rgb(sleeve);
};

/**
 * Personnage d'Ελίζ : { legs, torso, head, arms } et pièces en plus. `torsoW` : carrure,
 * `gown` : peinture d'un bas de robe (robe d'audience, robe d'été) qui couvre le haut des jambes.
 */
function person({ legPaint, torsoPaint, armPaint, headPaint, torsoW = 0.5, gown = null, gownLen = 0.5, extras = [] }) {
  const parts = [
    { name: 'legL', geo: 'leg', size: [0.2, 0.72, 0.2], pivot: [0.12, 0.72, 0], center: [0, -0.36, 0], paint: legPaint },
    { name: 'legR', geo: 'leg', size: [0.2, 0.72, 0.2], pivot: [-0.12, 0.72, 0], center: [0, -0.36, 0] },
    { name: 'torso', size: [torsoW, 0.66, 0.28], pivot: [0, 0.72, 0], center: [0, 0.33, 0], paint: torsoPaint },
    { name: 'head', size: [0.44, 0.44, 0.42], pivot: [0, 1.38, 0], center: [0, 0.22, 0], paint: headPaint },
    { name: 'armL', geo: 'arm', size: [0.16, 0.66, 0.18], pivot: [torsoW / 2 + 0.08, 1.32, 0], center: [0, -0.27, 0], paint: armPaint },
    { name: 'armR', geo: 'arm', size: [0.16, 0.66, 0.18], pivot: [-torsoW / 2 - 0.08, 1.32, 0], center: [0, -0.27, 0] },
  ];
  // Nez et oreilles en relief.
  parts.push(
    { name: 'nose', parent: 'head', size: [0.06, 0.07, 0.04], pivot: [0, 0.155, 0.225], paint: noseOf(headPaint) },
    { name: 'earL', parent: 'head', geo: 'ear', size: [0.04, 0.1, 0.07], pivot: [0.235, 0.22, 0], paint: earOf(headPaint) },
    { name: 'earR', parent: 'head', geo: 'ear', size: [0.04, 0.1, 0.07], pivot: [-0.235, 0.22, 0] },
  );
  if (gown) {
    parts.push({ name: 'gown', parent: 'torso', size: [torsoW + 0.06, gownLen, 0.34], pivot: [0, 0.04, 0], center: [0, -gownLen / 2, 0], paint: gown });
  }
  parts.push(...extras);
  return parts;
}

/** Robe d'audience noire : plis verticaux, reflets discrets. */
const ROBE = 0x1a1a22;
const robeCloth = (p) => {
  const c = rgb(ROBE);
  const fold = Math.round((p.face === 'px' || p.face === 'nx' ? p.mz : p.mx) * 16) % 3 === 0;
  return fold ? mul(c, 0.8) : vnoise(p.mx * 6, p.my * 3, p.mz * 6, 711) > 0.7 ? mix(c, [70, 70, 90], 0.35) : c;
};
/** Rabat blanc (deux pans) sous le col, sur le devant du torse. */
const rabat = (p) => p.face === 'pz' && Math.abs(p.x) < 0.08 && p.y > 0.1
  ? (Math.abs(p.x) < 0.012 ? rgb(0xc8c8c8) : rgb(0xf6f6f2)) : null;

function juge() {
  const skin = 0xe2b48e;
  const torsoPaint = (p) => {
    const r = rabat(p);
    if (r) return r;
    if (p.face === 'pz' && p.x > 0.12 && p.x < 0.18 && Math.abs(p.y - 0.12) < 0.03) return rgb(0xc83030); // ruban rouge
    if (p.face === 'pz' && Math.abs(p.x) < 0.02 && p.y < 0.08 && Math.round(p.my * 16) % 3 === 0) return rgb(0x55555e); // boutons
    return robeCloth(p);
  };
  const parts = person({
    legPaint: legPainter(ROBE, 0x141010),
    torsoPaint,
    armPaint: armPainter(robeCloth, skin, { cuff: 0x2a2a34, sleeveLen: 0.22 }),
    headPaint: headPainter({ skin, hair: 0xd8d8d4, style: 'chauve', brows: 0xe8e8e4, mustache: 0xf0f0ec }),
    gown: robeCloth, gownLen: 0.56,
    extras: [
      // Toque à deux galons dorés.
      {
        name: 'toque', parent: 'head', size: [0.42, 0.22, 0.42], pivot: [0, 0.42, 0], center: [0, 0.11, 0],
        paint: (p) => (p.face !== 'py' && p.face !== 'ny' && p.j === 2 ? rgb(0xd8b040) : p.face === 'py' ? rgb(0x22222a) : rgb(0x141418)),
      },
      { name: 'pompon', parent: 'toque', size: [0.08, 0.04, 0.08], pivot: [0, 0.24, 0], paint: () => rgb(0x2a2a32) },
      // Marteau de juge dans la main droite.
      { name: 'handle', parent: 'armR', size: [0.05, 0.05, 0.3], pivot: [0, -0.54, 0.05], center: [0, 0, 0.12], paint: () => rgb(0x6a3e20) },
      {
        name: 'gavel', parent: 'handle', size: [0.22, 0.12, 0.12], pivot: [0, 0, 0.3],
        paint: (p) => (Math.abs(p.x) > 0.07 && Math.abs(p.x) < 0.09 ? rgb(0xd8b040) : p.face === 'py' ? rgb(0x9a6436) : rgb(0x7e4c28)),
      },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.4, parts };
}

function avocat() {
  const skin = 0xc8946a;
  const parts = person({
    legPaint: legPainter(0x24242c, 0x101010),
    torsoPaint: (p) => rabat(p) ?? robeCloth(p),
    armPaint: armPainter(robeCloth, skin, { cuff: 0xf2f2ee, sleeveLen: 0.22 }),
    headPaint: headPainter({ skin, hair: 0x2e2018, style: 'court', brows: 0x2e2018 }),
    gown: robeCloth, gownLen: 0.5,
    extras: [
      // Épitoge sur l'épaule gauche : bande noire, terminée par l'hermine (blanche mouchetée de noir).
      { name: 'epaule', parent: 'torso', size: [0.14, 0.05, 0.32], pivot: [0.17, 0.68, 0], paint: () => rgb(0x101014) },
      {
        name: 'epitoge', parent: 'torso', size: [0.12, 0.52, 0.03], pivot: [0.17, 0.66, 0.16], center: [0, -0.26, 0],
        paint: (p) => (p.y < -0.12 ? (hash(p.i, p.j, 3, 721) > 0.8 ? rgb(0x141414) : rgb(0xf8f6f0)) : rgb(0x101014)),
      },
      {
        name: 'epitogeDos', parent: 'torso', size: [0.12, 0.42, 0.03], pivot: [0.17, 0.66, -0.16], center: [0, -0.21, 0],
        paint: (p) => (p.y < -0.1 ? (hash(p.i, p.j, 5, 723) > 0.8 ? rgb(0x141414) : rgb(0xf8f6f0)) : rgb(0x101014)),
      },
      // Serviette de cuir (main gauche) ; feuille et stylo pendant qu'il rédige un conseil.
      {
        name: 'briefcase', parent: 'armL', size: [0.08, 0.24, 0.34], pivot: [0.02, -0.66, 0], center: [0, -0.1, 0],
        paint: (p) => (Math.abs(p.y - 0.08) < 0.02 ? rgb(0xc8a040) : p.face === 'py' ? rgb(0x5a2e18) : rgb(0x7a4222)),
      },
      {
        name: 'sheet', parent: 'armL', size: [0.24, 0.02, 0.3], pivot: [-0.08, -0.58, 0.08],
        paint: (p) => (p.face === 'py' && p.j % 2 === 1 && p.i > 0 && p.i < p.W - 1 ? rgb(0x8aa0c8) : rgb(0xfaf8f0)),
      },
      { name: 'pen', parent: 'armR', size: [0.03, 0.03, 0.2], pivot: [0.02, -0.6, 0.08], paint: (p) => (p.z > 0.07 ? rgb(0xd8b040) : rgb(0x2a3a8a)) },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.5, parts };
}

function greffier() {
  const skin = 0xe8bc94;
  const jacket = rgb(0x5e5a54);
  const torsoPaint = (p) => {
    if (p.face === 'pz' && Math.abs(p.x) < 0.07 && p.y > -0.05) return Math.abs(p.x) < 0.025 ? rgb(0x8a2a3a) : rgb(0xf2f2ec); // chemise, cravate
    if (p.face === 'pz' && Math.abs(Math.abs(p.x) - 0.09) < 0.02) return mul(jacket, 0.75); // revers
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 731) > 0.65 ? mul(jacket, 0.9) : jacket;
  };
  // Pile de dossiers portée à bout de bras : chemises de couleur, tranches de papier, sangle rouge.
  const COLORS = [0xd8c08a, 0xd88a9a, 0x7a9ad0, 0x8ac08a];
  const file = (k) => (p) => {
    if (p.face === 'py' && Math.abs(p.x) < 0.025) return rgb(0xc83a30);           // sangle
    if (p.face !== 'py' && p.face !== 'ny' && Math.abs(p.y) < 0.02) return rgb(0xf6f2e4); // tranche des feuilles
    if ((p.face === 'pz' || p.face === 'nz') && Math.abs(p.x) < 0.025) return rgb(0xc83a30);
    return rgb(COLORS[k]);
  };
  const parts = person({
    legPaint: legPainter(0x3e3c44, 0x4a2e1e),
    torsoPaint,
    armPaint: armPainter(jacket, skin, { cuff: 0xf2f2ec }),
    headPaint: headPainter({ skin, hair: 0x9a4a28, style: 'chignon', glasses: 0x3a2a1a, blush: true }),
    extras: [
      { name: 'bun', parent: 'head', size: [0.18, 0.16, 0.14], pivot: [0, 0.34, -0.24], paint: (p) => (vnoise(p.mx * 14, p.my * 14, p.mz * 14, 733) > 0.6 ? rgb(0x7e3a1e) : rgb(0x9a4a28)) },
      { name: 'file0', parent: 'torso', size: [0.46, 0.08, 0.34], pivot: [0, 0.38, 0.36], paint: file(0) },
      { name: 'file1', parent: 'file0', size: [0.44, 0.08, 0.32], pivot: [0.02, 0.08, -0.01], rot: [0, 0.12, 0], paint: file(1) },
      { name: 'file2', parent: 'file1', size: [0.42, 0.08, 0.3], pivot: [-0.03, 0.08, 0.01], rot: [0, -0.22, 0], paint: file(2) },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.45, carries: true, parts };
}

function gendarme() {
  const skin = 0xd0a07a, navy = rgb(0x1c2a4a), silver = rgb(0xc8ccd6);
  const torsoPaint = (p) => {
    if (Math.abs(p.y + 0.2) < 0.03) return Math.abs(p.x) < 0.04 && p.face === 'pz' ? silver : rgb(0x101014); // ceinturon
    if (p.face === 'pz' && p.y > 0.25 && Math.abs(p.x) < 0.05) return rgb(0x9ab8e0);               // col de chemise
    if (p.face === 'pz' && p.x > 0.1 && p.x < 0.17 && Math.abs(p.y - 0.12) < 0.035) return silver; // écusson
    if (p.face === 'pz' && Math.abs(p.x) < 0.015 && p.y < 0.22 && p.y > -0.15) return mul(navy, 0.7);
    if (p.face === 'py' && Math.abs(p.x) > 0.17) return silver;                                     // épaulettes
    return vnoise(p.mx * 8, p.my * 8, p.mz * 8, 741) > 0.7 ? mul(navy, 0.88) : navy;
  };
  const parts = person({
    legPaint: (p) => (p.y < -0.27 ? rgb(0x0c0c10) : (p.face === 'px' || p.face === 'nx') && Math.abs(p.z) < 0.02 ? rgb(0x0e1626) : rgb(0x18223a)),
    torsoPaint,
    armPaint: armPainter(navy, skin, { glove: 0xf0f0ec, sleeveLen: 0.25 }),
    headPaint: headPainter({ skin, hair: 0x2a2018, style: 'court', brows: 0x2a2018 }),
    extras: [
      // Képi bleu nuit à bandeau argenté, visière noire.
      {
        name: 'kepi', parent: 'head', size: [0.42, 0.15, 0.42], pivot: [0, 0.42, 0], center: [0, 0.075, -0.01],
        paint: (p) => (p.face === 'py' ? rgb(0x1a2440) : p.y < -0.025 ? silver : rgb(0x16203a)),
      },
      { name: 'visor', parent: 'head', size: [0.4, 0.03, 0.14], pivot: [0, 0.43, 0.24], rot: [0.12, 0, 0], paint: () => rgb(0x08080c) },
      { name: 'insigne', parent: 'kepi', size: [0.06, 0.06, 0.02], pivot: [0, 0.09, 0.21], paint: () => silver },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.55, parts };
}

function agent_antiterroriste() {
  const skin = 0xb8845c, suit = rgb(0x22262e), vest = rgb(0x30363e), strap = rgb(0x1a1c20);
  const torsoPaint = (p) => (Math.abs(p.y + 0.2) < 0.03 ? strap : suit);
  const vestPaint = (p) => {
    const front = p.face === 'pz', back = p.face === 'nz';
    // Bande d'identification claire, lettres sombres stylisées (pas un vrai logo).
    if ((front && Math.abs(p.y - 0.08) < 0.04) || (back && Math.abs(p.y - 0.06) < 0.07)) {
      const letter = (p.i % 3 === 1) && p.i > 0 && p.i < p.W - 1 && hash(p.i, p.j, 9, 751) > 0.25;
      return letter ? rgb(0x1a2030) : rgb(0xe8eaee);
    }
    if (front && p.y < -0.02 && Math.abs(Math.abs(p.x) - 0.12) < 0.06) return p.j % 3 === 0 ? strap : mul(vest, 0.85); // poches
    if (p.face === 'px' && p.y > 0.02 && p.y < 0.1 && Math.abs(p.z) < 0.08) {
      // Petit drapeau bleu-blanc-rouge sur l'épaule gauche.
      return p.z > 0.03 ? rgb(0x2a4ab0) : p.z > -0.03 ? rgb(0xf2f2f2) : rgb(0xd03030);
    }
    return vnoise(p.mx * 10, p.my * 10, p.mz * 10, 753) > 0.66 ? mul(vest, 0.85) : vest;
  };
  const parts = person({
    torsoW: 0.54,
    legPaint: (p) => (p.y < -0.27 ? rgb(0x0e0e10) : Math.abs(p.y + 0.02) < 0.07 && p.face === 'pz' ? rgb(0x3a3e46) : rgb(0x262a32)), // genouillères
    torsoPaint,
    armPaint: armPainter((p) => (Math.abs(p.y - 0.16) < 0.04 ? rgb(0x2a8ac8) : suit), skin, { glove: 0x16181c, sleeveLen: 0.24 }),
    headPaint: headPainter({ skin, hair: 0x1a1410, style: 'aucun', brows: 0x1a1410 }),
    extras: [
      { name: 'vest', parent: 'torso', size: [0.6, 0.46, 0.36], pivot: [0, 0.4, 0], paint: vestPaint },
      // Casque d'intervention, visière relevée, mentonnière.
      {
        name: 'helmet', parent: 'head', size: [0.52, 0.2, 0.5], pivot: [0, 0.31, -0.01],
        paint: (p) => (p.face === 'py' && p.x < -0.06 && p.z > 0.02 && p.x > -0.16 ? rgb(0x6a7484) : vnoise(p.mx * 10, p.my * 10, p.mz * 10, 755) > 0.7 ? rgb(0x323a46) : rgb(0x3c4452)),
      },
      { name: 'dome', parent: 'helmet', size: [0.4, 0.08, 0.38], pivot: [0, 0.13, 0], paint: (p) => (p.face === 'py' && p.x < -0.04 && p.x > -0.14 ? rgb(0x6a7484) : rgb(0x3c4452)) },
      { name: 'rim', parent: 'helmet', size: [0.56, 0.04, 0.54], pivot: [0, -0.1, 0], paint: () => rgb(0x262c36) },
      { name: 'visor', parent: 'helmet', size: [0.48, 0.07, 0.06], pivot: [0, 0.06, 0.27], rot: [-0.35, 0, 0], paint: (p) => (p.face === 'pz' ? [70, 120, 170, 1] : rgb(0x202630)) },
      { name: 'chinL', parent: 'head', size: [0.02, 0.26, 0.04], pivot: [0.23, 0.12, 0.04], paint: () => strap },
      { name: 'chinR', parent: 'head', size: [0.02, 0.26, 0.04], pivot: [-0.23, 0.12, 0.04], paint: () => strap },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.6, parts };
}

/** Tenues de la foule : haut, bas, chaussures, peau, cheveux, coiffure et accessoire. */
const OUTFITS = {
  promeneuse: { top: 0xd8584a, bottom: 0xd8584a, shoes: 0xe8e2d4, skin: SKINS[0], hair: 0xe0c060, style: 'long', dress: true, pattern: 'pois' },
  etudiant: { top: 0x4a8a5a, bottom: 0x3a5a8a, shoes: 0xf2f2f2, skin: SKINS[4], hair: 0x16120e, style: 'court', extra: 'sac', hood: true },
  joggeuse: { top: 0x2aa8a0, bottom: 0x2aa8a0, shoes: 0xf06a8a, skin: SKINS[5], hair: 0x16120e, style: 'chignon', stripes: true },
  touriste: { top: 0xe8c040, bottom: 0xd8c8a0, shoes: 0x8a5a3a, skin: SKINS[1], hair: 0x8a5a30, style: 'court', hat: 'chapeau', pattern: 'fleurs', extra: 'appareil', shorts: true },
  cadre: { top: 0x3a3e48, bottom: 0x3a3e48, shoes: 0x1a1210, skin: SKINS[2], hair: 0x4a3020, style: 'court', tie: 0x2a5ab0 },
  artiste: { top: 0x7a4aa0, bottom: 0x2a2a30, shoes: 0x6a3a20, skin: SKINS[3], hair: 0x5a3a22, style: 'long', hat: 'beret', scarf: 0xe8b830 },
  retraite: { top: 0xc8b490, bottom: 0x7a7a80, shoes: 0x4a3a2a, skin: SKINS[1], hair: 0xd0d0cc, style: 'chauve', glasses: 0x6a5a4a, brows: 0xd0d0cc },
  cycliste: { top: 0xf0d020, bottom: 0x1a1a1e, shoes: 0x2a2a30, skin: SKINS[2], hair: 0x2a1a10, style: 'court', hat: 'casque_velo', stripes: true, shorts: true },
  // Prévenu en fuite (pas une tenue de la foule) : combinaison orange, capuche, sac de billets.
  prevenu: { top: 0xe8701a, bottom: 0xe8701a, shoes: 0xe8e8e8, skin: SKINS[3], hair: 0x16120e, style: 'court', hood: true, extra: 'sac', glasses: 0x101010 },
};

/** Prévenu en fuite : un citoyen en combinaison orange, lunettes noires et sac sur le dos. */
function prevenu_en_fuite() {
  return citoyen('prevenu');
}

function citoyen(key = 'promeneuse') {
  const o = OUTFITS[key] ?? OUTFITS.promeneuse;
  const top = rgb(o.top);
  const cloth = (p) => {
    if (o.pattern === 'pois' && hash(Math.round(p.mx * 16), Math.round(p.my * 16), Math.round(p.mz * 16), 761) > 0.86) return rgb(0xf8f0e8);
    if (o.pattern === 'fleurs' && hash(Math.round(p.mx * 16), Math.round(p.my * 16), Math.round(p.mz * 16), 763) > 0.8) return hash(p.i, p.j, 1, 765) > 0.5 ? rgb(0xe0503a) : rgb(0x3aa060);
    if (o.stripes && (p.face === 'px' || p.face === 'nx') && Math.abs(p.z) < 0.03) return rgb(0xf4f4f4);
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 767) > 0.7 ? mul(top, 0.9) : top;
  };
  const torsoPaint = (p) => {
    if (o.tie && p.face === 'pz' && Math.abs(p.x) < 0.07 && p.y > -0.08) return Math.abs(p.x) < 0.025 ? rgb(o.tie) : rgb(0xf4f4f0);
    if (o.extra === 'appareil' && p.face === 'pz' && Math.abs(p.x - 0.06) < 0.012 && p.y > 0.02) return rgb(0x1a1a1a); // courroie
    if (o.hood && p.face === 'nz' && p.y > 0.18) return mul(top, 0.8);
    if (!o.dress && Math.abs(p.y + 0.3) < 0.03) return mul(rgb(o.bottom), 0.85); // ceinture
    return cloth(p);
  };
  const legPaint = (p) => {
    if (p.y < -0.29) return rgb(o.shoes);
    if ((o.shorts || o.dress) && p.y < (o.dress ? 0.05 : -0.02)) return rgb(o.skin);
    if (o.stripes && (p.face === 'px' || p.face === 'nx') && Math.abs(p.z) < 0.03) return rgb(0xf4f4f4);
    return rgb(o.bottom);
  };
  const extras = [];
  if (o.hat === 'chapeau') {
    extras.push(
      { name: 'brim', parent: 'head', size: [0.62, 0.04, 0.62], pivot: [0, 0.44, 0], paint: (p) => (hash(p.i, p.j, 7, 771) > 0.7 ? rgb(0xc8b080) : rgb(0xe0cc9a)) },
      { name: 'crown', parent: 'head', size: [0.4, 0.12, 0.4], pivot: [0, 0.52, 0], paint: (p) => (p.j === p.H - 1 && p.face !== 'py' ? rgb(0x2a6ab0) : rgb(0xe0cc9a)) },
    );
  } else if (o.hat === 'beret') {
    extras.push(
      { name: 'beret', parent: 'head', size: [0.48, 0.08, 0.46], pivot: [0.03, 0.46, -0.01], rot: [0, 0, -0.12], paint: () => rgb(0xb02a30) },
      { name: 'queue', parent: 'beret', size: [0.04, 0.05, 0.04], pivot: [0, 0.06, 0], paint: () => rgb(0x8a1a20) },
    );
  } else if (o.hat === 'casque_velo') {
    extras.push({
      name: 'casque', parent: 'head', size: [0.48, 0.14, 0.5], pivot: [0, 0.47, -0.01],
      paint: (p) => (p.face === 'py' && p.i % 3 === 1 ? rgb(0x1a1a20) : rgb(0x2a8ad8)),
    });
  }
  if (o.style === 'chignon') extras.push({ name: 'bun', parent: 'head', size: [0.18, 0.16, 0.14], pivot: [0, 0.38, -0.2], paint: () => rgb(o.hair) });
  if (o.extra === 'sac') {
    extras.push({
      name: 'sac', parent: 'torso', size: [0.38, 0.44, 0.14], pivot: [0, 0.34, -0.21],
      paint: (p) => (Math.abs(p.y + 0.06) < 0.025 ? rgb(0x2a2a2a) : rgb(0xe07a2a)),
    });
  }
  if (o.extra === 'appareil') {
    extras.push({
      name: 'appareil', parent: 'torso', size: [0.16, 0.11, 0.08], pivot: [0.06, 0.34, 0.18],
      paint: (p) => (p.face === 'pz' && p.i >= 1 && p.i <= 2 && p.j >= 0 && p.j <= 1 ? [120, 170, 220, 1] : rgb(0x222224)),
    });
  }
  if (o.scarf) extras.push({ name: 'scarf', parent: 'torso', size: [0.44, 0.08, 0.32], pivot: [0, 0.62, 0], paint: () => rgb(o.scarf) });
  const parts = person({
    legPaint,
    torsoPaint,
    armPaint: armPainter(cloth, o.skin, { sleeveLen: o.shorts || o.dress ? 0.02 : 0.24 }),
    headPaint: headPainter({ skin: o.skin, hair: o.hair, style: o.style, glasses: o.glasses ?? null, brows: o.brows ?? null, blush: o.style === 'long' }),
    gown: o.dress ? cloth : null, gownLen: 0.42,
    extras,
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.5, parts };
}

/**
 * Vice de procédure : une feuille de cahier volante, pliée en trois et froissée, l'air vexé. Elle bat
 * des pans comme des ailes, se froisse avant de lancer une boulette.
 */
function vice_de_procedure() {
  const paper = rgb(0xf2eedc), line = rgb(0x9cb4d8), margin = rgb(0xd84a4a), ink = rgb(0x22264a);
  const sheet = (p, seed) => {
    const crease = vnoise(p.mx * 9, p.my * 9, p.mz * 9, seed);
    const base = crease > 0.68 ? mul(paper, 0.84) : crease < 0.2 ? mul(paper, 1.04) : paper;
    if (p.face !== 'pz' && p.face !== 'nz') return mul(paper, 0.9);
    if (p.j % 4 === 3) return mix(base, line, 0.6);
    return base;
  };
  return {
    kind: 'feuille', density: 24,
    parts: [
      {
        name: 'body', size: [0.42, 0.92, 0.03], pivot: [0, 0.52, 0],
        paint: (p) => {
          if (p.face === 'pz') {
            const { i, j, W } = p;
            if (j === 7 && (i === 2 || i === W - 3)) return [70, 90, 210, 1];                     // yeux d'encre
            if (j === 5 && (i === 1 || i === 2 || i === W - 3 || i === W - 2)) return ink;        // sourcils froncés
            if (j === 6 && (i === 3 || i === W - 4)) return ink;
            if (j === 11 && i >= 3 && i <= W - 4) return ink;                                     // moue
            if (j === 12 && (i === 2 || i === W - 3)) return ink;
          }
          return sheet(p, 781);
        },
      },
      {
        name: 'wingL', parent: 'body', size: [0.34, 0.86, 0.025], pivot: [0.21, 0.01, 0], center: [0.17, 0, 0], rot: [0, 0.55, 0.04],
        paint: (p) => {
          // Tampon rouge « nul » (cadre et barre) sur le pan gauche.
          if (p.face === 'pz' && p.my > 0.44 && p.my < 0.62) {
            const edge = p.my < 0.46 || p.my > 0.6 || p.i === 1 || p.i === p.W - 2;
            if (p.i >= 1 && p.i <= p.W - 2 && (edge || Math.abs(p.my - 0.53) < 0.012)) return mix(margin, paper, 0.15);
          }
          return sheet(p, 783);
        },
      },
      {
        name: 'wingR', parent: 'body', size: [0.34, 0.86, 0.025], pivot: [-0.21, -0.01, 0], center: [-0.17, 0, 0], rot: [0, -0.55, -0.05],
        paint: (p) => (p.face === 'pz' && p.i === p.W - 3 ? margin : sheet(p, 785)),
      },
      { name: 'corner', parent: 'wingL', size: [0.12, 0.12, 0.02], pivot: [0.28, 0.37, 0.02], rot: [0.5, -0.6, 0.78], paint: (p) => sheet(p, 787) },
      { name: 'flap', parent: 'body', size: [0.32, 0.09, 0.02], pivot: [0, -0.46, 0.02], rot: [0.7, 0, 0.1], paint: (p) => sheet(p, 789) },
    ],
  };
}

/**
 * Pile de dossiers : golem de chemises cartonnées ficelées de rouge (« paperasse »), tête en boîte
 * d'archives dont la poignée sert de bouche, bras en rouleaux de documents scellés à la cire.
 */
function pile_de_dossiers() {
  const COLORS = [0xd4b478, 0xcaa868, 0xd88a8a, 0xd4b478, 0x8aa6d4, 0xc8a464, 0x96c08a, 0xd4b478];
  const ribbon = rgb(0xc8302a), pages = rgb(0xf4f0e2);
  const stack = (seed, band = 0.16) => (p) => {
    const layer = Math.floor((p.my + 10) / band);
    const c = rgb(COLORS[(layer * 7 + seed) % COLORS.length]);
    const within = ((p.my + 10) / band) % 1;
    if (within < 0.14) return pages;                                   // tranches de feuilles entre deux chemises
    if (p.face !== 'py' && p.face !== 'ny' && hash(layer, seed, p.face.charCodeAt(1), 791) > 0.5 && (p.face === 'px' || p.face === 'nx')) return mul(pages, 0.94);
    return vnoise(p.mx * 8, p.my * 8, p.mz * 8, 793 + seed) > 0.7 ? mul(c, 0.88) : c;
  };
  const body = stack(0);
  const torsoPaint = (p) => {
    if ((p.face === 'pz' || p.face === 'nz' || p.face === 'py') && Math.abs(p.x) < 0.035) return ribbon; // ficelle rouge
    if ((p.face === 'px' || p.face === 'nx' || p.face === 'py') && Math.abs(p.z) < 0.035) return ribbon;
    if (p.face === 'pz' && p.x > 0.12 && p.x < 0.34 && p.y > 0.04 && p.y < 0.18) {
      // Étiquette « URGENT » : cadre rouge, lignes.
      const edge = p.y < 0.06 || p.y > 0.16 || p.x < 0.14 || p.x > 0.32;
      return edge ? ribbon : p.j % 2 === 0 ? mix(ribbon, pages, 0.4) : pages;
    }
    return body(p);
  };
  const box = rgb(0xc8a070), boxDark = rgb(0xa07c50);
  return {
    kind: 'golem', density: 16, legSwing: 0.4,
    parts: [
      { name: 'legL', geo: 'leg', size: [0.3, 0.7, 0.32], pivot: [0.21, 0.7, 0], center: [0, -0.35, 0], paint: stack(3, 0.14) },
      { name: 'legR', geo: 'leg', size: [0.3, 0.7, 0.32], pivot: [-0.21, 0.7, 0], center: [0, -0.35, 0] },
      { name: 'torso', size: [0.84, 0.68, 0.5], pivot: [0, 0.7, 0], center: [0, 0.34, 0], paint: torsoPaint },
      {
        name: 'head', parent: 'torso', size: [0.5, 0.42, 0.44], pivot: [0, 0.68, 0], center: [0, 0.21, 0.02],
        paint: (p) => {
          if (p.face === 'pz') {
            const { i, j } = p;
            if (j === 2 && (i === 2 || i === 5)) return [255, 214, 70, 1];                  // yeux
            if (j === 1 && (i === 1 || i === 2 || i === 5 || i === 6)) return mul(boxDark, 0.6); // sourcils
            if (j >= 4 && j <= 5 && i >= 2 && i <= 5) return rgb(0x2a1a10);               // poignée-bouche
          }
          if (Math.abs(p.y - 0.13) < 0.03 && p.face !== 'py') return boxDark;               // couvercle
          if (p.face === 'px' && p.y < 0.08 && p.y > -0.12 && Math.abs(p.z) < 0.13) return p.j % 2 ? rgb(0x3a3a3a) : pages; // étiquette de cote
          return vnoise(p.mx * 10, p.my * 10, p.mz * 10, 795) > 0.7 ? boxDark : box;
        },
      },
      {
        name: 'armL', geo: 'arm', parent: 'torso', size: [0.2, 0.7, 0.2], pivot: [0.53, 0.6, 0], center: [0, -0.3, 0], rot: [0, 0, 0.08],
        paint: (p) => (p.y < -0.29 ? (p.face === 'ny' ? ribbon : mul(ribbon, 0.8)) : Math.abs(p.y + 0.05) < 0.03 || Math.abs(p.y - 0.2) < 0.03 ? ribbon
          : p.face === 'ny' || p.face === 'py' ? mix(pages, [200, 190, 160], 0.4) : pages),
      },
      { name: 'armR', geo: 'arm', parent: 'torso', size: [0.2, 0.7, 0.2], pivot: [-0.53, 0.6, 0], center: [0, -0.3, 0], rot: [0, 0, -0.08] },
      { name: 'feuillet', parent: 'torso', size: [0.24, 0.3, 0.02], pivot: [0.22, 0.5, 0.26], rot: [0.1, 0.3, 0.2], paint: (p) => (p.j % 2 === 1 && p.face === 'pz' ? rgb(0x9cb4d8) : pages) },
    ],
  };
}

function boulette_papier() {
  const paper = rgb(0xf0ecdc);
  const crumple = (s) => (p) => (vnoise(p.mx * 30, p.my * 30, p.mz * 30, s) > 0.6 ? mul(paper, 0.78) : vnoise(p.mx * 20, p.my * 20, p.mz * 20, s + 1) > 0.75 ? rgb(0x9cb4d8) : paper);
  return {
    kind: 'static', density: 40,
    parts: [
      { name: 'ball', size: [0.22, 0.2, 0.22], pivot: [0, 0, 0], paint: crumple(801) },
      { name: 'pli', size: [0.17, 0.25, 0.17], pivot: [0, 0, 0], rot: [0.6, 0.7, 0.3], paint: crumple(803) },
    ],
  };
}

// --- Faune « nature » : cerf, canard, hérisson, papillon, moussard -----------------------------

function cerf() {
  const coat = rgb(0x9a6640), dark = rgb(0x6e4428), belly = rgb(0xe8dcc4), white = rgb(0xf4efe6), black = rgb(0x1c1614);
  const antler = rgb(0xd8c8a4);
  const fur = (p) => {
    if (p.my < 0.82 && p.face !== 'py') return mix(coat, belly, 0.75);            // ventre clair
    if (Math.abs(p.mx) < 0.05 && p.my > 1.15) return dark;                         // raie du dos
    return vnoise(p.mx * 6, p.my * 6, p.mz * 6, 901) > 0.66 ? mul(coat, 0.9) : coat;
  };
  const legSpec = { size: [0.11, 0.72, 0.11], center: [0, -0.36, 0], paint: (p) => (p.y < -0.32 ? black : p.y < -0.2 ? dark : coat) };
  const tine = (p) => mul(antler, 0.85 + 0.25 * ((Math.round(p.my * 40) % 2)));
  return {
    kind: 'quad', density: 16, legSwing: 0.65,
    parts: [
      { name: 'body', size: [0.46, 0.46, 0.96], pivot: [0, 0.98, 0], paint: fur },
      { name: 'neck', parent: 'body', size: [0.22, 0.42, 0.24], pivot: [0, 0.22, 0.4], center: [0, 0.14, 0.04], rot: [0.5, 0, 0], paint: fur },
      {
        name: 'head', size: [0.24, 0.26, 0.3], pivot: [0, 1.42, 0.6], center: [0, 0.02, 0.1],
        paint: (p) => eyes(p, 1, 0, black) ?? coat,
      },
      { name: 'snout', parent: 'head', size: [0.16, 0.14, 0.16], pivot: [0, -0.05, 0.3], paint: (p) => (p.face === 'pz' && p.j <= 1 ? black : p.y < -0.02 ? belly : coat) },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.04], pivot: [0.12, 0.1, 0.0], center: [0.08, 0, 0], rot: [0, 0, 0.35], paint: (p) => (p.face === 'pz' ? belly : coat) },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.04], pivot: [-0.12, 0.1, 0.0], center: [-0.08, 0, 0], rot: [0, 0, -0.35] },
      // Bois : merrain incliné vers l'arrière, deux andouillers vers l'avant.
      { name: 'antlerL', parent: 'head', geo: 'antler', size: [0.05, 0.36, 0.05], pivot: [0.07, 0.12, 0.02], center: [0, 0.18, 0], rot: [-0.35, 0, -0.35], paint: tine },
      { name: 'antlerR', parent: 'head', geo: 'antler', size: [0.05, 0.36, 0.05], pivot: [-0.07, 0.12, 0.02], center: [0, 0.18, 0], rot: [-0.35, 0, 0.35] },
      { name: 'tineL1', parent: 'antlerL', geo: 'tine', size: [0.04, 0.16, 0.04], pivot: [0, 0.14, 0], center: [0, 0.08, 0], rot: [0.9, 0, 0], paint: tine },
      { name: 'tineR1', parent: 'antlerR', geo: 'tine', size: [0.04, 0.16, 0.04], pivot: [0, 0.14, 0], center: [0, 0.08, 0], rot: [0.9, 0, 0] },
      { name: 'tineL2', parent: 'antlerL', geo: 'tine', size: [0.04, 0.16, 0.04], pivot: [0, 0.3, 0], center: [0, 0.08, 0], rot: [0.7, 0, -0.3] },
      { name: 'tineR2', parent: 'antlerR', geo: 'tine', size: [0.04, 0.16, 0.04], pivot: [0, 0.3, 0], center: [0, 0.08, 0], rot: [0.7, 0, 0.3] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.14, 0.76, 0.36] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.14, 0.76, 0.36] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.14, 0.76, -0.36] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.14, 0.76, -0.36] },
      { name: 'tail', size: [0.12, 0.14, 0.06], pivot: [0, 1.14, -0.48], center: [0, -0.05, 0], rot: [0.4, 0, 0], paint: (p) => (p.face === 'nz' ? white : coat) },
    ],
  };
}

const DUCK_PLUMES = {
  colvert: { head: 0x2a6a3a, body: 0xb8b0a0, back: 0x7a6a58, chest: 0x7a4a30, collar: true },
  cane: { head: 0x8a6a48, body: 0x9a7a58, back: 0x6a5038, chest: 0x8a6a48, collar: false },
  blanc: { head: 0xf2f0ea, body: 0xf4f2ec, back: 0xe4e0d6, chest: 0xf4f2ec, collar: false },
};

function canard(key = 'colvert') {
  const c = DUCK_PLUMES[key] ?? DUCK_PLUMES.colvert;
  const head = rgb(c.head), body = rgb(c.body), back = rgb(c.back), chest = rgb(c.chest);
  const bill = key === 'colvert' ? rgb(0xd8c040) : rgb(0xe8902a), foot = rgb(0xec8a2a), speculum = rgb(0x3a5ac8);
  const feathers = (p) => {
    if (p.mz > 0.12 && p.face !== 'py') return chest;
    if (p.face === 'py') return back;
    return key === 'cane' && hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 911) < 0.3 ? mul(body, 0.75) : body;
  };
  const legSpec = { size: [0.05, 0.14, 0.05], center: [0, -0.07, 0], paint: () => foot };
  return {
    kind: 'bird', density: 28, legSwing: 0.8,
    parts: [
      { name: 'body', size: [0.32, 0.24, 0.48], pivot: [0, 0.27, 0], paint: feathers },
      {
        name: 'head', size: [0.18, 0.2, 0.2], pivot: [0, 0.38, 0.2], center: [0, 0.12, 0.04],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z > 0.02 && p.z < 0.08) return rgb(0x0c0a08);
          if (c.collar && p.y < -0.07) return rgb(0xf4f2ec);
          return head;
        },
      },
      { name: 'beak', parent: 'head', size: [0.12, 0.05, 0.14], pivot: [0, 0.06, 0.2], paint: () => bill },
      { name: 'wingL', geo: 'wing', size: [0.04, 0.16, 0.34], pivot: [0.17, 0.36, -0.02], center: [0, -0.08, 0], paint: (p) => (p.z < -0.06 && p.z > -0.12 ? speculum : back) },
      { name: 'wingR', geo: 'wing', size: [0.04, 0.16, 0.34], pivot: [-0.17, 0.36, -0.02], center: [0, -0.08, 0] },
      { name: 'tail', size: [0.18, 0.08, 0.1], pivot: [0, 0.33, -0.24], center: [0, 0.02, -0.03], rot: [-0.5, 0, 0], paint: () => (key === 'colvert' ? rgb(0x1a1a1a) : back) },
      { ...legSpec, name: 'legL', geo: 'leg', pivot: [0.08, 0.14, 0.02] },
      { ...legSpec, name: 'legR', geo: 'leg', pivot: [-0.08, 0.14, 0.02] },
      { name: 'footL', parent: 'legL', geo: 'foot', size: [0.12, 0.025, 0.12], pivot: [0, -0.13, 0.04], paint: () => foot },
      { name: 'footR', parent: 'legR', geo: 'foot', size: [0.12, 0.025, 0.12], pivot: [0, -0.13, 0.04] },
    ],
  };
}

function herisson() {
  const spine = rgb(0x5a4430), tip = rgb(0xe6dcc6), face = rgb(0xc8a880), belly = rgb(0xd8c4a4), black = rgb(0x141010);
  const quills = (p) => {
    if (p.face === 'ny') return belly;
    const h = hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 921);
    return h > 0.55 ? tip : h > 0.2 ? spine : mul(spine, 0.7);
  };
  const legSpec = { size: [0.06, 0.08, 0.06], center: [0, -0.04, 0], paint: () => mul(face, 0.7) };
  return {
    kind: 'quad', density: 40, legSwing: 0.8,
    parts: [
      { name: 'body', size: [0.36, 0.24, 0.44], pivot: [0, 0.2, -0.02], paint: quills },
      { name: 'crest', parent: 'body', size: [0.28, 0.06, 0.36], pivot: [0, 0.14, 0], paint: quills },
      {
        name: 'head', size: [0.2, 0.16, 0.16], pivot: [0, 0.16, 0.2], center: [0, 0, 0.06],
        paint: (p) => eyes(p, 1, 2, black) ?? (p.face === 'py' || p.z < -0.04 ? quills(p) : face),
      },
      { name: 'snout', parent: 'head', size: [0.08, 0.07, 0.09], pivot: [0, -0.03, 0.17], paint: (p) => (p.face === 'pz' && p.j === 0 ? black : face) },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.11, 0.08, 0.12] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.11, 0.08, 0.12] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.11, 0.08, -0.14] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.11, 0.08, -0.14] },
    ],
  };
}

const BUTTERFLY_WINGS = {
  monarque: [0xe8781a, 0x1a1410, 0xf4f0e8],
  azur: [0x4a8ae8, 0x1c2a58, 0xd8ecff],
  citron: [0xf2dc48, 0x8a7a20, 0xfffbe0],
  nacre: [0xf4eef0, 0xc87aa8, 0xffffff],
};

function papillon(key = 'monarque') {
  const [main, vein, spot] = (BUTTERFLY_WINGS[key] ?? BUTTERFLY_WINGS.monarque).map(rgb);
  const wing = (p) => {
    const ax = Math.abs(p.mx);
    if (ax > 0.2 || Math.abs(p.mz) > 0.11) return vein;                                    // liseré
    if ((ax > 0.15 && hash(Math.round(p.mx * 60), 0, Math.round(p.mz * 60), 931) > 0.6)) return spot; // points du bord
    if (Math.abs(ax - 0.1) < 0.012 || Math.abs(p.mz) < 0.01) return vein;                 // nervures
    return main;
  };
  const body = rgb(0x221a14);
  return {
    kind: 'butterfly', density: 64,
    parts: [
      { name: 'body', size: [0.04, 0.04, 0.18], pivot: [0, 0.12, 0], paint: () => body },
      { name: 'head', size: [0.05, 0.05, 0.05], pivot: [0, 0.13, 0.1], paint: () => body },
      { name: 'antL', parent: 'head', geo: 'ant', size: [0.01, 0.01, 0.1], pivot: [0.015, 0.02, 0.02], center: [0, 0, 0.05], rot: [-0.6, 0.3, 0], paint: () => body },
      { name: 'antR', parent: 'head', geo: 'ant', size: [0.01, 0.01, 0.1], pivot: [-0.015, 0.02, 0.02], center: [0, 0, 0.05], rot: [-0.6, -0.3, 0] },
      { name: 'wingL', size: [0.22, 0.01, 0.24], pivot: [0.02, 0.13, 0], center: [0.11, 0, 0], paint: wing },
      { name: 'wingR', size: [0.22, 0.01, 0.24], pivot: [-0.02, 0.13, 0], center: [-0.11, 0, 0], paint: wing },
    ],
  };
}

function moussard() {
  const bark = rgb(0x5a3e28), barkD = rgb(0x3e2a1a), ring = rgb(0xc8a070), moss = rgb(0x5e9a34), mossL = rgb(0x86c04a);
  const glow = [220, 255, 150, 1];
  const trunk = (p) => {
    if (p.face === 'py') return vnoise(p.mx * 10, 0, p.mz * 10, 941) > 0.3 ? (vnoise(p.mx * 20, 3, p.mz * 20, 942) > 0.6 ? mossL : moss) : ring;
    // Mousse qui coule sur les flancs, écorce à sillons.
    if (p.my > 0.62 - vnoise(p.mx * 9, 0, p.mz * 9, 943) * 0.25) return vnoise(p.mx * 20, p.my * 20, p.mz * 20, 944) > 0.55 ? mossL : moss;
    return Math.round((p.mx + p.mz) * 30) % 3 === 0 ? barkD : bark;
  };
  const face = (p) => {
    if (p.face === 'pz') {
      // Deux yeux de luciole et une bouche en creux.
      if (p.j === 3 && (p.i === 2 || p.i === 3 || p.i === p.W - 3 || p.i === p.W - 4)) return glow;
      if (p.j === 4 && (p.i === 2 || p.i === 3 || p.i === p.W - 3 || p.i === p.W - 4)) return [160, 230, 110, 1];
      if (p.j === 7 && p.i > 3 && p.i < p.W - 4) return barkD;
    }
    return trunk(p);
  };
  const root = (p) => (p.y < -0.06 ? barkD : bark);
  const legSpec = { size: [0.12, 0.22, 0.12], center: [0, -0.11, 0], paint: root };
  return {
    kind: 'quad', density: 20, legSwing: 0.5,
    parts: [
      { name: 'body', size: [0.5, 0.48, 0.5], pivot: [0, 0.44, 0], paint: face },
      { name: 'lid', size: [0.56, 0.1, 0.56], pivot: [0, 0.7, 0], paint: (p) => (p.face === 'ny' ? bark : trunk({ ...p, face: 'py' })) },
      { name: 'stipe', parent: 'lid', size: [0.06, 0.12, 0.06], pivot: [0.12, 0.1, -0.1], center: [0, 0.06, 0], paint: () => rgb(0xe8dcc8) },
      { name: 'cap', parent: 'stipe', size: [0.18, 0.08, 0.18], pivot: [0, 0.14, 0], paint: (p) => (p.face === 'ny' ? rgb(0xe0c8b0) : hash(p.i, p.j, 0, 945) > 0.8 ? rgb(0xf4ece0) : rgb(0xc8462a)) },
      { name: 'sprout', parent: 'lid', size: [0.04, 0.14, 0.1], pivot: [-0.14, 0.1, 0.12], center: [0, 0.07, 0], rot: [0.3, 0, 0.2], paint: () => mossL },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.16, 0.22, 0.16] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.16, 0.22, 0.16] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.16, 0.22, -0.16] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.16, 0.22, -0.16] },
    ],
  };
}

// --- Faune réelle (chantier « créatures ») --------------------------------------------------------
// Quadrupèdes construits par un même gabarit : corps, tête, museau, oreilles, quatre pattes, queue.

/**
 * Gabarit de quadrupède. `o` : { bodyY, body [l, h, p], head [l, h, p], headAt [y, z], snout?, ear?, earTilt,
 * leg [l, h], legX, legZ, tail?, coat (p) → couleur, headPaint?, legPaint?, eye, extras: [] }.
 */
function quadAnimal(o) {
  const [bw, bh, bd] = o.body;
  const [lw, lh] = o.leg;
  const legPaint = o.legPaint ?? o.coat;
  const legSpec = { size: [lw, lh, lw], center: [0, -lh / 2, 0], paint: legPaint };
  const top = o.bodyY - bh / 2 + 0.02;
  const parts = [
    { name: 'body', size: o.body, pivot: [0, o.bodyY, 0], paint: o.coat },
    {
      name: 'head', size: o.head, pivot: [0, o.headAt[0], o.headAt[1]], center: [0, 0, o.head[2] / 2 - 0.02],
      rot: o.headRot, paint: (p) => eyes(p, o.eyeRow ?? 1, o.eyeInset ?? 0, o.eye ?? rgb(0x141010)) ?? (o.headPaint ?? o.coat)(p),
    },
    { ...legSpec, name: 'legFL', geo: 'leg', pivot: [o.legX, top, o.legZ] },
    { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-o.legX, top, o.legZ] },
    { ...legSpec, name: 'legBL', geo: 'leg', pivot: [o.legX, top, -o.legZ] },
    { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-o.legX, top, -o.legZ] },
  ];
  if (o.snout) parts.push({ name: 'snout', parent: 'head', size: o.snout, pivot: [0, o.snoutY ?? -0.03, o.head[2] - 0.02 + o.snout[2] / 2], paint: o.snoutPaint ?? o.headPaint ?? o.coat });
  if (o.ear) {
    const t = o.earTilt ?? 0.3, ex = o.head[0] / 2 - o.ear[0] / 2;
    parts.push({ name: 'earL', parent: 'head', geo: 'ear', size: o.ear, pivot: [ex, o.head[1] / 2, o.head[2] * 0.3], center: [0, o.ear[1] / 2, 0], rot: [0, 0, -t], paint: o.earPaint ?? o.headPaint ?? o.coat });
    parts.push({ name: 'earR', parent: 'head', geo: 'ear', size: o.ear, pivot: [-ex, o.head[1] / 2, o.head[2] * 0.3], center: [0, o.ear[1] / 2, 0], rot: [0, 0, t] });
  }
  if (o.tail) parts.push({ name: 'tail', size: o.tail, pivot: [0, o.tailY ?? o.bodyY + bh * 0.3, -bd / 2], center: [0, -o.tail[1] / 2, -0.02], rot: [o.tailRot ?? 0.3, 0, 0], paint: o.tailPaint ?? o.coat });
  parts.push(...(o.extras ?? []));
  return { kind: 'quad', density: o.density ?? 16, legSwing: o.legSwing ?? 0.6, parts };
}

// --- Cheval -----------------------------------------------------------------------------------------
// Anatomie en blocs : tronc avec ventre arrondi, épaules et garrot, croupe musclée ; encolure en deux
// tronçons (épaisse à la base, fine sous la nuque) portant la crinière ; tête longue (ganaches, chanfrein,
// bout du nez, lèvre inférieure), yeux sur les côtés, oreilles pointues ; jambes articulées (avant-bras,
// genou, canon, boulet, paturon, sabot ; à l'arrière jarret coudé) ; queue en trois mèches. Robes peintes
// poil à poil : reflets des muscles (épaule, hanche, avant-bras), ventre dans l'ombre, poil qui file vers
// l'arrière, extrémités noires du bai, pommelures du gris, liste et balzanes de l'alezan.

const HORSE_COATS = {
  bai: {
    coat: 0x8a4722, shade: 0x5a2a12, light: 0xb4693a, points: 0x1b1613, pointsUp: 0.5, ears: 0x1b1613,
    mane: [0x1a1513, 0x3a2a20], muzzle: 0x3c2e28, muzzleMix: 0x5a4032, hoof: 0x2e2824, star: true,
  },
  alezan: {
    coat: 0xa85a28, shade: 0x7a3c16, light: 0xd08648, mane: [0xe2c890, 0xb08a52], muzzle: 0x7a5c54,
    muzzleMix: 0xc8a8a0, hoof: 0x3a302a, blaze: true, socks: { legBL: 0.3, legBR: 0.22, legFL: 0.12 },
  },
  gris: {
    coat: 0x9e9b96, shade: 0x6a6764, light: 0xdedbd4, dapple: 0xe2dfd8, points: 0x4e4b48, pointsUp: 0.32,
    mane: [0xd8d4cc, 0x8a8682], muzzle: 0x34302e, muzzleMix: 0x5a5452, hoof: 0x34302c, ears: 0x5a5754,
  },
  noir: {
    coat: 0x2c2523, shade: 0x151110, light: 0x5c5250, sheen: 0x4a5464, mane: [0x131010, 0x2c2624],
    muzzle: 0x302724, muzzleMix: 0x4a3a30, hoof: 0x26221f,
  },
  blanc: {
    coat: 0xe6e1d6, shade: 0xb8b0a2, light: 0xfaf8f2, mane: [0xf4f1ea, 0xcfc8ba], muzzle: 0xc49c96,
    muzzleMix: 0x6e5c5a, hoof: 0xb4a07c, pinkSkin: true,
  },
};

const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Bosse douce (1 au centre, 0 à `r`) dans le plan (y, z). */
const bump = (y, z, cy, cz, r) => { const d = Math.hypot(y - cy, z - cz) / r; return d >= 1 ? 0 : (1 - d * d) ** 2; };

/** Œil du cheval, sur le côté de la tête (repère de la boîte) : pupille, reflet, iris, paupière, ou null. */
export function horseEye(p) {
  if (p.face !== 'px' && p.face !== 'nx') return null;
  const dz = p.z, dy = p.y - 0.045; // dz > 0 : vers l'avant de la tête
  if (Math.abs(dz) < 0.05 && Math.abs(dy) < 0.032) {
    if (dy > 0.016 && dz > 0.02 && dz < 0.04) return 'glint';
    if (dy < -0.012 && dz < 0) return 'iris';
    return 'pupil';
  }
  if (Math.abs(dz) < 0.06 && dy >= 0.032 && dy < 0.06) return 'lid';
  return null;
}

/**
 * Cheval. `key` : robe (bai, alezan, gris, noir, blanc). Rend une définition de modèle de genre 'horse'
 * (allures animées : pas, trot, galop, saut ; il broute encolure baissée, chasse les mouches de la queue).
 */
function cheval(key = 'bai') {
  const R = HORSE_COATS[key] ?? HORSE_COATS.bai;
  const coat = rgb(R.coat), shade = rgb(R.shade), light = rgb(R.light);
  const maneA = rgb(R.mane[0]), maneB = rgb(R.mane[1]);
  const muzzleC = rgb(R.muzzle), muzzleM = rgb(R.muzzleMix), hoofC = rgb(R.hoof);
  const white = rgb(0xf4f2ec), whiteShade = rgb(0xd6d0c4), pinkSkin = rgb(0xc8a49c);
  const points = R.points != null ? rgb(R.points) : null;

  /** Couleur de robe d'après un éclairage « sculpté » `L` (0 creux, 0,5 neutre, 1 reflet). */
  const tone = (L) => (L < 0.5 ? mix(shade, coat, Math.max(0, L) * 2) : mix(coat, light, Math.min(1, (L - 0.5) * 2)));

  /** Poil : stries fines dans le sens du poil (`flow` : 'z' le long du corps, 'y' le long des jambes). */
  const hairGrain = (p, flow = 'z') => {
    const n = flow === 'y'
      ? vnoise(p.mx * 34, p.my * 7, p.mz * 34, 951)
      : vnoise(p.mx * 30, p.my * 30, p.mz * 6, 952);
    const fleck = hash(Math.round(p.mx * 32), Math.round(p.my * 32), Math.round(p.mz * 32), 953);
    return 0.93 + n * 0.1 + (fleck > 0.93 ? 0.06 : fleck < 0.05 ? -0.06 : 0);
  };

  /** Robe en un point du corps : base sculptée, pommelures, reflets, puis grain du poil. */
  const hair = (p, L, flow) => {
    let c = tone(L);
    if (R.dapple != null) {
      // Pommelures : ronds clairs cernés d'un réseau plus sombre, effacés sur les jambes et la tête.
      const d = vnoise(p.mx * 13, p.my * 13, p.mz * 13, 961);
      const k = flow === 'y' ? 0.35 : 1;
      if (d > 0.6) c = mix(c, rgb(R.dapple), 0.7 * k);
      else if (d > 0.53) c = mix(c, shade, 0.22 * k);
    }
    if (R.sheen != null && L > 0.62) c = mix(c, rgb(R.sheen), (L - 0.62) * 1.4); // reflet bleuté du noir
    return mul(c, hairGrain(p, flow));
  };

  // --- Corps : épaule, hanche, ventre, ligne du dos, sillon du flanc -----------------------------
  const sculptBody = (p) => {
    let L = 0.5;
    const side = p.face === 'px' || p.face === 'nx';
    L += 0.34 * bump(p.my, p.mz, 1.2, 0.5, 0.3);              // épaule
    L += 0.36 * bump(p.my, p.mz, 1.24, -0.5, 0.32);           // hanche et cuisse
    L += 0.16 * bump(p.my, p.mz, 1.0, 0.0, 0.34);             // côtes
    L -= 0.42 * sstep(1.02, 0.8, p.my);                       // ventre et passage de sangle dans l'ombre
    if (p.face === 'py') L += 0.12;                           // ligne du dos au soleil
    if (side) {
      // Sillon derrière l'épaule et pli du grasset.
      if (Math.abs(p.mz - (0.24 + (p.my - 1.1) * 0.3)) < 0.03 && p.my < 1.32) L -= 0.12;
      if (Math.abs(p.mz - (-0.28 - (p.my - 1.0) * 0.5)) < 0.025 && p.my < 1.25) L -= 0.14;
    }
    if (p.face === 'pz' && Math.abs(p.mx) < 0.025) L -= 0.18;   // creux entre les pectoraux
    if (p.face === 'nz' && Math.abs(p.mx) < 0.03) L -= 0.22;    // raie des fesses
    if (p.face === 'ny') L -= 0.2;
    return L;
  };
  const body = (p) => hair(p, sculptBody(p), 'z');

  // --- Jambes : extrémités (bai, gris), balzanes (alezan), sabots ---------------------------------
  const sockTop = (leg) => R.socks?.[leg] ?? -1;
  const legHair = (leg) => (p) => {
    let L = 0.5 - 0.1 * sstep(0.7, 0.2, p.my);
    if (p.face === 'nz') L -= 0.12;                             // tendons à l'ombre
    if (p.face === 'pz') L += 0.08;
    L += 0.22 * bump(p.my, 0, 0.72, 0, 0.18) * (leg[3] === 'F' ? 1 : 0); // avant-bras musclé
    let c = hair(p, L, 'y');
    // Châtaigne : callosité gris sombre sur l'intérieur de l'avant-bras (au-dessus du genou).
    const inner = (p.face === 'nx' && leg.endsWith('L')) || (p.face === 'px' && leg.endsWith('R'));
    if (leg[3] === 'F' && inner && Math.abs(p.my - 0.66) < 0.04 && Math.abs(p.z) < 0.04) return rgb(0x5a5048);
    if (points) {
      const edge = R.pointsUp + (vnoise(p.mx * 20, 0, p.mz * 20, 971) - 0.5) * 0.08;
      if (p.my < edge) c = mul(points, hairGrain(p, 'y'));
      else if (p.my < edge + 0.06) c = mix(points, c, (p.my - edge) / 0.06);
    }
    const st = sockTop(leg);
    if (st > 0) {
      const e = st + (vnoise(p.mx * 26, 3, p.mz * 26, 973) - 0.5) * 0.06;
      if (p.my < e) c = mul(p.face === 'nz' ? whiteShade : white, hairGrain(p, 'y'));
    }
    return c;
  };

  /** Paturon et boulet : poil de la jambe, fanon un peu plus long et sombre derrière, couronne au bas. */
  const pastern = (leg) => {
    const base = legHair(leg);
    return (p) => {
      let c = base(p);
      if (p.face === 'nz' && p.y < 0) c = mul(c, 0.8);               // fanon
      if (p.y < -0.035 && p.face !== 'ny') c = mul(c, 0.86);         // bourrelet de la couronne
      return c;
    };
  };

  /** Sabot : corne striée à la verticale, plus claire sous une balzane ; sole et fourchette en dessous. */
  const hoof = (leg) => {
    const light = sockTop(leg) > 0 || R.pinkSkin;
    const horn = light ? rgb(0xc4ae84) : hoofC;
    return (p) => {
      if (p.face === 'ny') {
        const fr = Math.abs(p.x) < 0.02 + (p.z + 0.08) * 0.12 && p.z > -0.06;  // fourchette en V
        return fr ? mul(horn, 0.55) : Math.hypot(p.x, p.z) > 0.06 ? mul(horn, 0.85) : mul(horn, 0.7);
      }
      const col = p.face === 'pz' || p.face === 'nz' ? p.x : p.z;
      let k = 0.9 + hash(Math.round(col * 64), 0, 0, 977) * 0.16;          // stries verticales
      if (p.y > 0.035) k *= 0.82;                                           // ombre sous la couronne
      if (p.y < -0.04) k *= 1.08;                                           // corne usée, plus claire au sol
      if (p.face === 'nz') k *= 0.85;                                       // talons
      return mul(horn, k);
    };
  };

  // --- Tête -------------------------------------------------------------------------------------
  const faceWhite = (p, onTop) => {
    // Liste (alezan) : bande blanche de l'entre-deux yeux au bout du nez ; étoile (bai) sur le front.
    if (!onTop) return false;
    const wob = (vnoise(p.mz * 20, 1, 0, 981) - 0.5) * 0.025;
    if (R.blaze) return Math.abs(p.x + wob) < 0.045 + Math.max(0, p.z) * 0.04;
    return false;
  };
  const headPaint = (p) => {
    const e = horseEye(p);
    if (e === 'pupil') return rgb(0x120c0a);
    if (e === 'iris') return rgb(0x3e2416);
    if (e === 'glint') return rgb(0x9a9a94);
    if (e === 'lid') return mul(tone(0.22), 0.9);
    let L = 0.5;
    if (p.face === 'px' || p.face === 'nx') {
      L += 0.26 * bump(p.y, p.z, -0.07, -0.05, 0.11);                     // ganache ronde
      if (Math.abs(p.y + 0.01) < 0.016 && p.z > 0.03) L += 0.22;          // crête zygomatique
      if (p.y > 0.06 && p.y < 0.1 && p.z > -0.04 && p.z < 0.05) L -= 0.2; // salière au-dessus de l'œil
    }
    if (p.face === 'ny') L -= 0.25;
    if (p.face === 'py') {
      L += 0.12;
      if (R.star && Math.hypot(p.x, p.z - 0.075) < 0.04 + vnoise(p.x * 40, p.z * 40, 0, 983) * 0.02) return white; // étoile
      if (faceWhite(p, true)) return white;
    }
    return mul(hair({ ...p, mx: p.mx, my: 1.2, mz: p.mz }, L, 'z'), 1);
  };
  const muzzlePaint = (p) => {
    // Chanfrein : le poil se mêle peu à peu à la peau fine et sombre du bout du nez.
    const t = sstep(0.0, 0.12, p.z);
    let c = hair({ ...p, my: 1.2 }, p.face === 'ny' ? 0.3 : p.face === 'py' ? 0.6 : 0.5, 'z');
    if (p.face === 'py' && faceWhite(p, true)) c = white;
    else if (points) c = mix(c, mix(points, muzzleC, 0.5), t * 0.8);
    else c = mix(c, muzzleC, t * 0.5);
    return c;
  };
  const noseSkin = (p) => {
    const mott = vnoise(p.x * 60, p.y * 60, p.z * 60, 987);
    let c = R.blaze && p.face !== 'ny' && Math.abs(p.x) < 0.07 ? pinkSkin : muzzleC;
    if (mott > 0.66) c = mix(c, muzzleM, 0.6);                              // marbrures de la peau
    if (p.face !== 'py' && hash(Math.round(p.x * 64), Math.round(p.y * 64), Math.round(p.z * 64), 989) > 0.95) c = mix(c, rgb(0xd8d0c4), 0.25); // vibrisses
    return c;
  };
  const nosePaint = (p) => {
    const nostril = rgb(0x080606);
    if (p.face === 'pz') {
      // Naseaux en virgule, de part et d'autre, ouverts vers le bas et le côté.
      const ax = Math.abs(p.x), y = p.y;
      if (ax > 0.03 && ax < 0.085 && y > -0.035 && y < 0.06 && !(ax < 0.055 && y > 0.025)) return ax > 0.07 && y < -0.01 ? mul(nostril, 2.5) : nostril;
      if (y < -0.05) return mul(muzzleC, 0.6);           // commissure des lèvres
    }
    if ((p.face === 'px' || p.face === 'nx') && p.z > 0.0 && p.y > 0.0 && p.y < 0.05) return mul(muzzleC, 0.55); // aile du naseau
    if (p.face === 'py' && R.blaze && Math.abs(p.x) < 0.07) return pinkSkin;
    return noseSkin(p);
  };

  // --- Crins : mèches claires et sombres, reflets ------------------------------------------------
  const strands = (p, across, along) => {
    const s = hash(Math.round(across * 40), 0, 0, 991);
    const n = vnoise(across * 40, along * 5, 0, 993);
    let c = mix(maneA, maneB, Math.min(1, s * 0.7 + n * 0.5));
    if (n > 0.72) c = mul(c, 1.25);                                         // reflet
    if (s < 0.12) c = mul(c, 0.7);                                          // mèche dans l'ombre
    return c;
  };
  const manePaint = (p) => strands(p, p.face === 'px' || p.face === 'nx' ? p.y + p.z * 0.3 : p.y + p.x, p.face === 'py' ? p.z : p.x + p.z);
  const tailPaint = (p) => strands(p, p.face === 'px' || p.face === 'nx' ? p.z : p.x, p.y);
  const earPaint = (p) => {
    const ec = R.ears != null ? rgb(R.ears) : null;
    if (p.face === 'pz') {
      // Pavillon : creux sombre bordé de poils clairs.
      if (Math.abs(p.x) < 0.018 && p.y < 0.05) return mix(mul(coat, 0.3), maneA, hash(p.i, p.j, 0, 995) > 0.6 ? 0.5 : 0);
    }
    const base = hair({ ...p, my: 1.3 }, 0.55, 'y');
    return ec && p.y > 0.02 ? mix(base, ec, 0.8) : base;
  };

  const legParts = (leg, x, y, z, front) => {
    const up = front ? [0.15, 0.48, 0.18] : [0.17, 0.5, 0.22];
    const shinLen = front ? 0.32 : 0.37;
    const L = leg.slice(3);
    const parts = [
      { name: leg, size: up, pivot: [x, y, z], center: [0, -up[1] / 2, front ? 0 : -0.01], rot: [front ? 0 : 0.28, 0, 0], paint: legHair(leg) },
      // Masse musculaire du haut de la jambe (bras, cuisse) : la jambe s'affine vers le bas.
      front
        ? { name: `arm${L}`, parent: leg, size: [0.17, 0.2, 0.24], pivot: [0, -0.1, 0.0], paint: legHair(leg) }
        : { name: `thigh${L}`, parent: leg, size: [0.19, 0.22, 0.25], pivot: [0, -0.1, 0.04], paint: legHair(leg) },
      { name: `shin${L}`, parent: leg, size: [0.11, shinLen, front ? 0.12 : 0.13], pivot: [0, -up[1], 0], center: [0, -shinLen / 2, 0], rot: [front ? 0 : -0.28, 0, 0], paint: legHair(leg) },
      // Genou en avant (devant), pointe du jarret en arrière (derrière).
      front
        ? { name: `knee${L}`, parent: `shin${L}`, size: [0.13, 0.08, 0.05], pivot: [0, 0.0, 0.055], paint: legHair(leg) }
        : { name: `hock${L}`, parent: `shin${L}`, size: [0.1, 0.1, 0.06], pivot: [0, 0.0, -0.08], paint: legHair(leg) },
      { name: `fet${L}`, parent: `shin${L}`, size: [0.12, 0.1, 0.13], pivot: [0, -shinLen, 0], center: [0, -0.05, 0], rot: [-0.12, 0, 0], paint: pastern(leg) },
      { name: `hoof${L}`, parent: `fet${L}`, size: [0.14, 0.11, 0.16], pivot: [0, -0.09, 0.012], center: [0, -0.055, 0.01], rot: [0.12, 0, 0], paint: hoof(leg) },
    ];
    return parts;
  };

  const parts = [
    // Tronc, ventre, épaules et garrot, croupe : le dos se creuse là où vient la selle.
    { name: 'body', size: [0.5, 0.52, 0.86], pivot: [0, 1.12, 0], paint: body },
    { name: 'belly', parent: 'body', size: [0.44, 0.06, 0.5], pivot: [0, -0.29, 0.12], paint: body },
    { name: 'chest', parent: 'body', size: [0.52, 0.6, 0.32], pivot: [0, 0.02, 0.5], paint: body },
    { name: 'brisket', parent: 'chest', size: [0.36, 0.07, 0.22], pivot: [0, -0.33, 0.02], paint: body },
    { name: 'withers', parent: 'chest', size: [0.22, 0.05, 0.24], pivot: [0, 0.32, -0.05], paint: body },
    { name: 'croup', parent: 'body', size: [0.54, 0.54, 0.36], pivot: [0, 0.07, -0.5], paint: body },
    { name: 'rump', parent: 'croup', size: [0.42, 0.04, 0.28], pivot: [0, 0.29, 0.01], paint: body },
    // Encolure : base épaisse, haut plus fin ; crinière sur le bord supérieur, retombant à droite.
    { name: 'neck', parent: 'chest', size: [0.27, 0.5, 0.5], pivot: [0, 0.12, 0.08], center: [0, 0.22, 0], rot: [0.72, 0, 0],
      paint: (p) => hair(p, 0.5 + (p.face === 'nz' ? 0.1 : 0) - (p.face === 'pz' ? 0.12 : 0) + 0.25 * bump(p.y, p.z, -0.05, -0.02, 0.2), 'z') },
    { name: 'neckUp', parent: 'neck', size: [0.22, 0.34, 0.36], pivot: [0, 0.44, -0.05], center: [0, 0.15, 0],
      paint: (p) => hair(p, 0.5 + (p.face === 'nz' ? 0.12 : 0) - (p.face === 'pz' ? 0.14 : 0), 'z') },
    { name: 'mane', parent: 'neck', size: [0.07, 0.52, 0.07], pivot: [0, 0.22, -0.255], paint: manePaint },
    { name: 'maneSide', parent: 'neck', size: [0.03, 0.46, 0.14], pivot: [-0.145, 0.22, -0.18], paint: manePaint },
    { name: 'maneUp', parent: 'neckUp', size: [0.07, 0.36, 0.07], pivot: [0, 0.15, -0.185], paint: manePaint },
    { name: 'maneUpSide', parent: 'neckUp', size: [0.03, 0.32, 0.12], pivot: [-0.12, 0.15, -0.12], paint: manePaint },
    // Tête : ganaches et front, chanfrein, bout du nez, lèvre inférieure mobile.
    { name: 'head', parent: 'neckUp', size: [0.24, 0.27, 0.28], pivot: [0, 0.3, -0.02], center: [0, -0.02, 0.1], rot: [0.08, 0, 0], paint: headPaint },
    { name: 'muzzle', parent: 'head', size: [0.18, 0.19, 0.24], pivot: [0, 0.02, 0.34], paint: muzzlePaint },
    { name: 'nose', parent: 'head', size: [0.19, 0.18, 0.08], pivot: [0, 0.02, 0.49], paint: nosePaint },
    { name: 'chin', parent: 'head', size: [0.12, 0.045, 0.1], pivot: [0, -0.07, 0.42], center: [0, -0.022, 0.05], paint: noseSkin },
    { name: 'forelock', parent: 'head', size: [0.09, 0.025, 0.17], pivot: [0, 0.122, 0.055], paint: (p) => strands(p, p.x, p.z) },
    { name: 'earL', parent: 'head', size: [0.06, 0.11, 0.045], pivot: [0.07, 0.11, -0.01], center: [0, 0.055, 0], rot: [-0.75, 0, -0.12], paint: earPaint },
    { name: 'earR', parent: 'head', size: [0.06, 0.11, 0.045], pivot: [-0.07, 0.11, -0.01], center: [0, 0.055, 0], rot: [-0.75, 0, 0.12], paint: earPaint },
    { name: 'earTipL', parent: 'earL', size: [0.034, 0.04, 0.03], pivot: [0, 0.11, 0.0], center: [0, 0.02, 0], paint: earPaint },
    { name: 'earTipR', parent: 'earR', size: [0.034, 0.04, 0.03], pivot: [0, 0.11, 0.0], center: [0, 0.02, 0], paint: earPaint },
    // Jambes.
    ...legParts('legFL', 0.15, 1.0, 0.5, true),
    ...legParts('legFR', -0.15, 1.0, 0.5, true),
    ...legParts('legBL', 0.16, 1.05, -0.5, false),
    ...legParts('legBR', -0.16, 1.05, -0.5, false),
    // Queue : tronçon de la queue (couvert de crins), puis deux mèches qui s'évasent.
    { name: 'tail', parent: 'croup', size: [0.1, 0.24, 0.11], pivot: [0, 0.23, -0.18], center: [0, -0.12, 0], rot: [0.55, 0, 0], paint: tailPaint },
    { name: 'tail2', parent: 'tail', size: [0.17, 0.38, 0.14], pivot: [0, -0.22, 0], center: [0, -0.19, 0], rot: [-0.38, 0, 0], paint: tailPaint },
    { name: 'tail3', parent: 'tail2', size: [0.2, 0.32, 0.13], pivot: [0, -0.36, 0], center: [0, -0.16, 0], rot: [-0.12, 0, 0], paint: tailPaint },
  ];
  return { kind: 'horse', density: 32, atlas: 256, legSwing: 0.55, parts };
}

function ane() {
  const coat = rgb(0x8a8078), belly = rgb(0xd8d0c4), dark = rgb(0x3a3430);
  const fur = (p) => (p.my < 0.9 && p.face !== 'py' ? mix(coat, belly, 0.6) : Math.abs(p.mx) < 0.04 && p.face === 'py' ? dark : coat);
  return quadAnimal({
    bodyY: 0.96, body: [0.44, 0.44, 0.92], head: [0.22, 0.24, 0.42], headAt: [1.36, 0.56], headRot: [0.5, 0, 0],
    ear: [0.06, 0.26, 0.05], earTilt: 0.15, leg: [0.12, 0.74], legX: 0.14, legZ: 0.34, coat: fur,
    headPaint: (p) => (p.z > 0.32 ? belly : coat), tail: [0.06, 0.4, 0.06], tailPaint: () => dark,
    legPaint: (p) => (p.y < -0.64 ? dark : belly),
  });
}

const CAT_COATS = { tigre: [0xb08a5a, 0x5a4026], noir: [0x24201e, 0x18140f], roux: [0xd8823a, 0xa85a22], siamois: [0xece0cc, 0x5a4030] };
function chat(key = 'tigre') {
  const [a, b] = CAT_COATS[key] ?? CAT_COATS.tigre;
  const coat = rgb(a), mark = rgb(b);
  const fur = (p) => {
    if (key === 'siamois') return p.my < 0.25 || p.mz < -0.3 ? mark : coat;
    return key === 'tigre' && Math.round(p.mz * 22) % 3 === 0 ? mark : coat;
  };
  return quadAnimal({
    density: 32, bodyY: 0.34, body: [0.22, 0.22, 0.56], head: [0.22, 0.2, 0.2], headAt: [0.46, 0.26],
    ear: [0.06, 0.07, 0.03], earTilt: 0.15, leg: [0.07, 0.24], legX: 0.07, legZ: 0.2, coat: fur,
    headPaint: (p) => (key === 'siamois' && p.face === 'pz' ? mark : coat), eye: rgb(0x6ac83a),
    snout: [0.1, 0.06, 0.04], snoutPaint: () => (key === 'noir' ? mark : rgb(0xf0e6d8)),
    tail: [0.05, 0.42, 0.05], tailRot: -0.9, tailY: 0.4, tailPaint: (p) => (key === 'siamois' ? mark : fur(p)),
  });
}

function panda() {
  const white = rgb(0xf0eeea), black = rgb(0x1e1c1e);
  return quadAnimal({
    density: 14, bodyY: 0.66, body: [0.74, 0.62, 1.02], head: [0.46, 0.4, 0.36], headAt: [0.82, 0.56],
    ear: [0.12, 0.12, 0.06], earTilt: 0.2, earPaint: () => black, leg: [0.22, 0.4], legX: 0.24, legZ: 0.32,
    coat: (p) => (p.mz > 0.12 && p.mz < 0.36 ? black : white), legPaint: () => black, eye: rgb(0xf0f0f0), eyeRow: 2, eyeInset: 1,
    headPaint: (p) => (p.face === 'pz' && p.j >= 1 && p.j <= 3 && (p.i <= 2 || p.i >= p.W - 3) ? black : white),
    snout: [0.18, 0.12, 0.08], snoutPaint: (p) => (p.face === 'pz' && p.j === 0 ? black : white), legSwing: 0.4,
  });
}

function tatou() {
  const plate = rgb(0xb88a6a), band = rgb(0x8a5a44), skin = rgb(0xd8a890);
  return quadAnimal({
    density: 32, bodyY: 0.22, body: [0.28, 0.24, 0.48], head: [0.14, 0.12, 0.2], headAt: [0.2, 0.24],
    ear: [0.05, 0.07, 0.02], earTilt: 0.4, leg: [0.06, 0.12], legX: 0.1, legZ: 0.16, legPaint: () => skin,
    coat: (p) => (p.face === 'ny' ? skin : Math.round(p.mz * 26) % 2 === 0 ? band : plate), headPaint: () => plate,
    snout: [0.07, 0.06, 0.1], snoutPaint: () => skin, tail: [0.05, 0.26, 0.05], tailRot: -1.2, tailY: 0.2, tailPaint: () => band,
  });
}

function dromadaire() {
  const coat = rgb(0xc89a5e), dark = rgb(0x9a7040);
  const fur = (p) => (vnoise(p.mx * 4, p.my * 4, p.mz * 4, 961) > 0.7 ? mul(coat, 0.94) : coat);
  return quadAnimal({
    density: 12, bodyY: 1.5, body: [0.6, 0.6, 1.2], head: [0.24, 0.24, 0.44], headAt: [2.16, 0.98],
    ear: [0.05, 0.08, 0.04], earTilt: 0.5, leg: [0.16, 1.2], legX: 0.2, legZ: 0.44, coat: fur, legSwing: 0.5,
    tail: [0.06, 0.4, 0.06], tailPaint: () => dark, eyeRow: 1,
    extras: [
      { name: 'hump', parent: 'body', size: [0.4, 0.34, 0.46], pivot: [0, 0.42, -0.04], paint: fur },
      { name: 'neck', parent: 'body', size: [0.2, 0.66, 0.24], pivot: [0, 0.14, 0.56], center: [0, 0.26, 0.1], rot: [0.45, 0, 0], paint: fur },
    ],
  });
}

const LLAMA_COATS = { creme: 0xe4d4b0, brun: 0x8a6440, blanc: 0xf0ece4, gris: 0x9a9690 };
function lama(key = 'creme') {
  const coat = rgb(LLAMA_COATS[key] ?? LLAMA_COATS.creme);
  const wool = (p) => (hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 971) > 0.7 ? mul(coat, 0.9) : coat);
  return quadAnimal({
    density: 14, bodyY: 1.0, body: [0.5, 0.5, 0.86], head: [0.22, 0.24, 0.34], headAt: [1.86, 0.42],
    ear: [0.06, 0.16, 0.05], earTilt: 0.05, leg: [0.14, 0.76], legX: 0.15, legZ: 0.3, coat: wool,
    snout: [0.14, 0.12, 0.1], snoutPaint: () => mul(coat, 0.85), tail: [0.1, 0.18, 0.08],
    extras: [{ name: 'neck', parent: 'body', size: [0.22, 0.7, 0.24], pivot: [0, 0.2, 0.36], center: [0, 0.3, 0], paint: wool }],
  });
}

/**
 * Lama de marchand : le lama, paré d'une couverture de laine bleue tissée de losanges d'or, bordée de rouge,
 * aux pompons rouges aux quatre coins, et d'un licol tressé.
 */
function lama_marchand(key = 'creme') {
  const def = lama(key);
  const blue = rgb(0x2a4a9a), gold = rgb(0xe0b040), red = rgb(0xb8322a), cream = rgb(0xf0e4c4);
  const weave = (u, v) => {
    if (v < 0.12 || v > 0.88 || u < 0.06 || u > 0.94) return red;                 // bordure
    const du = Math.abs(((u * 4) % 1) - 0.5), dv = Math.abs(((v * 2) % 1) - 0.5);
    const d = du + dv;
    if (d < 0.18) return gold;                                                     // losange
    if (Math.abs(d - 0.32) < 0.05) return cream;                                   // liseré
    return hash(Math.round(u * 40), Math.round(v * 40), 0, 977) > 0.9 ? mul(blue, 0.85) : blue;
  };
  const top = (p) => weave((p.z + 0.31) / 0.62, (p.x + 0.28) / 0.56);
  const side = (p) => weave((p.z + 0.31) / 0.62, (0.16 - p.y) / 0.32);
  def.parts.push(
    { name: 'blanket', parent: 'body', size: [0.56, 0.05, 0.62], pivot: [0, 0.27, 0], paint: top },
    { name: 'drapeL', parent: 'body', geo: 'drape', size: [0.03, 0.32, 0.62], pivot: [0.28, 0.1, 0], paint: side },
    { name: 'drapeR', parent: 'body', geo: 'drape', size: [0.03, 0.32, 0.62], pivot: [-0.28, 0.1, 0] },
    ...[[0.29, 0.3], [0.29, -0.3], [-0.29, 0.3], [-0.29, -0.3]].map(([x, z], i) => ({
      name: `tassel${i}`, parent: 'body', geo: 'tassel', size: [0.05, 0.1, 0.05], pivot: [x, -0.1, z], ...(i === 0 ? { paint: (p) => (p.y > 0.03 ? gold : red) } : {}),
    })),
    { name: 'halter', parent: 'head', size: [0.24, 0.05, 0.26], pivot: [0, -0.02, 0.12], paint: (p) => (Math.round((p.x + p.z) * 50) % 2 ? red : gold) },
  );
  return def;
}

const FROG_SKINS = { vert: [0x5a9a3a, 0xc8d890], brun: [0x9a6a3a, 0xe0c890], gris: [0x8a948a, 0xe0e4d8] };
function grenouille(key = 'vert') {
  const [a, b] = FROG_SKINS[key] ?? FROG_SKINS.vert;
  const skin = rgb(a), belly = rgb(b);
  return quadAnimal({
    density: 32, bodyY: 0.16, body: [0.3, 0.16, 0.32], head: [0.3, 0.12, 0.2], headAt: [0.24, 0.1],
    leg: [0.07, 0.1], legX: 0.13, legZ: 0.12, legSwing: 0.9, coat: (p) => (p.face === 'ny' || p.my < 0.12 ? belly : skin),
    headPaint: (p) => (p.y < -0.03 ? belly : skin), eye: rgb(0x1a1410), eyeRow: 0,
    extras: [
      { name: 'eyeL', parent: 'head', geo: 'bulb', size: [0.08, 0.06, 0.08], pivot: [0.09, 0.08, 0.06], paint: (p) => (p.face === 'pz' ? rgb(0x1a1410) : skin) },
      { name: 'eyeR', parent: 'head', geo: 'bulb', size: [0.08, 0.06, 0.08], pivot: [-0.09, 0.08, 0.06] },
    ],
  });
}

const AXOLOTL_SKINS = { rose: 0xf0a8c0, sauvage: 0x7a6a4a, or: 0xf0c860, bleu: 0x6a8ad8 };
function axolotl(key = 'rose') {
  const skin = rgb(AXOLOTL_SKINS[key] ?? AXOLOTL_SKINS.rose), gill = mul(skin, 0.75);
  return quadAnimal({
    density: 32, bodyY: 0.12, body: [0.2, 0.14, 0.4], head: [0.26, 0.14, 0.18], headAt: [0.14, 0.2],
    leg: [0.05, 0.08], legX: 0.1, legZ: 0.12, legSwing: 0.8, coat: () => skin, eyeRow: 1, eyeInset: 1,
    tail: [0.03, 0.12, 0.32], tailY: 0.14, tailRot: 0, tailPaint: () => gill,
    extras: [
      { name: 'gillL', parent: 'head', geo: 'gill', size: [0.1, 0.12, 0.02], pivot: [0.15, 0.04, 0.04], center: [0.04, 0.04, 0], rot: [0, 0, -0.4], paint: () => gill },
      { name: 'gillR', parent: 'head', geo: 'gill', size: [0.1, 0.12, 0.02], pivot: [-0.15, 0.04, 0.04], center: [-0.04, 0.04, 0], rot: [0, 0, 0.4] },
    ],
  });
}

function abeille() {
  const yellow = rgb(0xf0c030), black = rgb(0x1e1a14), wing = rgb(0xdceef4);
  return {
    kind: 'butterfly', density: 40,
    parts: [
      { name: 'body', size: [0.2, 0.2, 0.28], pivot: [0, 0.22, 0], paint: (p) => (p.face === 'pz' ? (eyes(p, 1, 0, black) ?? yellow) : Math.round(p.mz * 28) % 3 === 0 ? black : yellow) },
      { name: 'sting', parent: 'body', size: [0.03, 0.03, 0.06], pivot: [0, -0.02, -0.16], paint: () => black },
      { name: 'antL', parent: 'body', geo: 'ant', size: [0.02, 0.08, 0.02], pivot: [0.05, 0.1, 0.12], center: [0, 0.04, 0], rot: [0.5, 0, 0], paint: () => black },
      { name: 'antR', parent: 'body', geo: 'ant', size: [0.02, 0.08, 0.02], pivot: [-0.05, 0.1, 0.12], center: [0, 0.04, 0], rot: [0.5, 0, 0] },
      { name: 'wingL', geo: 'wing', size: [0.16, 0.01, 0.12], pivot: [0.05, 0.33, 0], center: [0.08, 0, 0], paint: () => wing },
      { name: 'wingR', geo: 'wing', size: [0.16, 0.01, 0.12], pivot: [-0.05, 0.33, 0], center: [-0.08, 0, 0] },
    ],
  };
}

function dauphin() {
  const back = rgb(0x6a7a8a), belly = rgb(0xd8dce0), fin = rgb(0x5a6878);
  const skin = (p) => (p.my < 0.32 ? belly : back);
  return {
    kind: 'fish', density: 18,
    parts: [
      { name: 'body', size: [0.4, 0.4, 0.9], pivot: [0, 0.4, 0], paint: skin },
      { name: 'head', size: [0.32, 0.3, 0.24], pivot: [0, 0.4, 0.5], paint: (p) => eyes(p, 2, 0, rgb(0x141418)) ?? skin(p) },
      { name: 'snout', parent: 'head', size: [0.12, 0.08, 0.2], pivot: [0, -0.07, 0.2], paint: () => belly },
      { name: 'tail', size: [0.12, 0.12, 0.4], pivot: [0, 0.42, -0.45], center: [0, 0, -0.2], paint: () => back },
      { name: 'fluke', parent: 'tail', size: [0.5, 0.04, 0.16], pivot: [0, 0, -0.4], paint: () => fin },
      { name: 'dorsal', size: [0.04, 0.22, 0.18], pivot: [0, 0.66, -0.04], rot: [-0.4, 0, 0], paint: () => fin },
      { name: 'finL', geo: 'fin', size: [0.22, 0.04, 0.12], pivot: [0.2, 0.28, 0.18], center: [0.1, 0, 0], paint: () => fin },
      { name: 'finR', geo: 'fin', size: [0.22, 0.04, 0.12], pivot: [-0.2, 0.28, 0.18], center: [-0.1, 0, 0] },
    ],
  };
}

// --- Faune marine (chantier « animaux marins ») ----------------------------------------------------

/** Béluga : baleine blanche au front bombé (le « melon »), sans aileron, petit bec et sourire. */
function beluga() {
  const white = rgb(0xeef2f0), shade = rgb(0xd2dcdc), crease = rgb(0xbcc8ca), dark = rgb(0x1a2024);
  const skin = (p) => (p.my < 0.24 ? shade : vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1301) > 0.7 ? crease : white);
  return {
    kind: 'fish', density: 14,
    parts: [
      { name: 'body', size: [0.56, 0.5, 1.0], pivot: [0, 0.42, 0], paint: skin },
      {
        name: 'head', size: [0.48, 0.44, 0.3], pivot: [0, 0.42, 0.62],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === Math.floor(p.H / 2) && p.z > 0) return dark; // petits yeux sur les côtés
          return skin(p);
        },
      },
      { name: 'melon', parent: 'head', size: [0.4, 0.2, 0.16], pivot: [0, 0.14, 0.2], paint: () => white },
      {
        name: 'snout', parent: 'head', size: [0.22, 0.1, 0.12], pivot: [0, -0.12, 0.2],
        paint: (p) => ((p.face === 'px' || p.face === 'nx') && p.j === p.H - 1 ? crease : white), // le sourire
      },
      { name: 'tail', size: [0.22, 0.2, 0.5], pivot: [0, 0.44, -0.5], center: [0, 0, -0.25], paint: skin },
      { name: 'fluke', parent: 'tail', size: [0.62, 0.04, 0.18], pivot: [0, 0, -0.5], paint: () => shade },
      { name: 'ridge', size: [0.08, 0.05, 0.42], pivot: [0, 0.68, -0.12], paint: () => crease }, // crête dorsale (pas d'aileron)
      { name: 'finL', geo: 'fin', size: [0.26, 0.04, 0.16], pivot: [0.28, 0.24, 0.3], center: [0.12, 0, 0], paint: () => shade },
      { name: 'finR', geo: 'fin', size: [0.26, 0.04, 0.16], pivot: [-0.28, 0.24, 0.3], center: [-0.12, 0, 0] },
    ],
  };
}

/** Orque : dos noir, ventre blanc, tache blanche derrière l'œil, selle grise et grand aileron droit. */
function orque() {
  const black = rgb(0x141618), white = rgb(0xf2f2ee), grey = rgb(0x6a7074);
  const skin = (p) => {
    if (p.my < 0.32 && Math.abs(p.mx) < 0.3) return white;                     // ventre
    if (p.my > 0.7 && p.mz < -0.1 && p.mz > -0.5) return grey;                // selle
    return black;
  };
  return {
    kind: 'fish', density: 10,
    parts: [
      { name: 'body', size: [0.7, 0.66, 1.5], pivot: [0, 0.5, 0], paint: skin },
      {
        name: 'head', size: [0.6, 0.54, 0.44], pivot: [0, 0.48, 0.96],
        paint: (p) => {
          const side = p.face === 'px' || p.face === 'nx';
          if (side && p.my > 0.56 && p.my < 0.68 && p.z < 0.06) return white;   // tache blanche
          if (side && p.my > 0.46 && p.my < 0.52 && p.z > 0.06 && p.z < 0.16) return rgb(0x050505);
          return p.my < 0.34 ? white : black;
        },
      },
      { name: 'tail', size: [0.26, 0.24, 0.62], pivot: [0, 0.54, -0.74], center: [0, 0, -0.3], paint: skin },
      { name: 'fluke', parent: 'tail', size: [0.92, 0.06, 0.26], pivot: [0, 0, -0.62], paint: (p) => (p.face === 'ny' ? white : black) },
      { name: 'dorsal', size: [0.08, 0.62, 0.3], pivot: [0, 0.82, 0.0], center: [0, 0.3, 0], rot: [-0.12, 0, 0], paint: () => black },
      { name: 'finL', geo: 'fin', size: [0.42, 0.06, 0.26], pivot: [0.34, 0.24, 0.44], center: [0.2, 0, 0], paint: () => black },
      { name: 'finR', geo: 'fin', size: [0.42, 0.06, 0.26], pivot: [-0.34, 0.24, 0.44], center: [-0.2, 0, 0] },
    ],
  };
}

/** Baleine à bosse : géante gris-bleu au ventre sillonné, très longues nageoires pectorales blanches. */
function baleine() {
  const back = rgb(0x3a4654), backDark = rgb(0x2a323c), belly = rgb(0xd8dcd8), groove = rgb(0x9aa2a4), barnacle = rgb(0xc8c2b4);
  const skin = (p) => {
    if (p.my < 0.5) return Math.round(p.mx * 10) % 2 === 0 ? groove : belly;   // sillons ventraux
    if (hash(p.i, p.j, p.face.charCodeAt(1), 1311) > 0.94) return barnacle;      // balanes
    return vnoise(p.mx * 3, p.my * 3, p.mz * 3, 1313) > 0.6 ? backDark : back;
  };
  return {
    kind: 'fish', density: 6,
    parts: [
      { name: 'body', size: [1.5, 1.2, 2.8], pivot: [0, 0.82, 0], paint: skin },
      {
        name: 'head', size: [1.3, 1.0, 1.0], pivot: [0, 0.74, 1.8],
        paint: (p) => ((p.face === 'px' || p.face === 'nx') && p.j === 4 && p.z < -0.2 ? rgb(0x0c0c10) : skin(p)),
      },
      { name: 'jaw', parent: 'head', size: [1.2, 0.26, 0.9], pivot: [0, -0.5, 0.02], paint: (p) => (p.face === 'py' ? back : groove) },
      { name: 'tail', size: [0.6, 0.56, 1.5], pivot: [0, 0.9, -1.3], center: [0, 0, -0.75], paint: skin },
      { name: 'fluke', parent: 'tail', size: [2.2, 0.12, 0.7], pivot: [0, 0, -1.5], paint: (p) => (p.face === 'ny' ? belly : backDark) },
      { name: 'hump', size: [0.2, 0.24, 0.5], pivot: [0, 1.5, -0.7], paint: () => backDark },
      { name: 'finL', geo: 'fin', size: [1.6, 0.1, 0.42], pivot: [0.7, 0.5, 0.9], center: [0.8, 0, 0], rot: [0, -0.3, 0], paint: (p) => (hash(p.i, p.j, 0, 1317) > 0.9 ? groove : belly) },
      { name: 'finR', geo: 'fin', size: [1.6, 0.1, 0.42], pivot: [-0.7, 0.5, 0.9], center: [-0.8, 0, 0], rot: [0, 0.3, 0] },
    ],
  };
}

/** Requin : gris dessus, blanc dessous, aileron triangulaire, queue haute et rangée de dents. */
function requin() {
  const grey = rgb(0x6a7680), greyDark = rgb(0x4e5862), white = rgb(0xe8eaea), tooth = rgb(0xf8f8f0);
  const skin = (p) => (p.my < 0.3 ? white : grey);
  return {
    kind: 'fish', density: 16,
    parts: [
      { name: 'body', size: [0.46, 0.44, 1.1], pivot: [0, 0.4, 0], paint: skin },
      {
        name: 'head', size: [0.42, 0.36, 0.42], pivot: [0, 0.4, 0.74],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z > 0.05) return rgb(0x060606);
          if (p.face === 'pz' && p.j === p.H - 2) return p.i % 2 === 0 ? tooth : rgb(0x3a1818); // gueule
          return skin(p);
        },
      },
      { name: 'tail', size: [0.12, 0.18, 0.46], pivot: [0, 0.42, -0.55], center: [0, 0, -0.22], paint: () => grey },
      { name: 'caudal', parent: 'tail', size: [0.06, 0.64, 0.2], pivot: [0, 0.08, -0.44], rot: [0.35, 0, 0], paint: () => greyDark },
      { name: 'dorsal', size: [0.06, 0.4, 0.28], pivot: [0, 0.6, 0.05], center: [0, 0.18, -0.04], rot: [-0.25, 0, 0], paint: () => greyDark },
      { name: 'finL', geo: 'fin', size: [0.34, 0.04, 0.2], pivot: [0.22, 0.24, 0.3], center: [0.16, 0, 0], rot: [0, -0.3, -0.25], paint: () => greyDark },
      { name: 'finR', geo: 'fin', size: [0.34, 0.04, 0.2], pivot: [-0.22, 0.24, 0.3], center: [-0.16, 0, 0], rot: [0, 0.3, 0.25] },
    ],
  };
}

/** Raie manta : grand losange plat noir dessus, blanc dessous ; les ailes battent lentement. */
function raie() {
  const top = rgb(0x24282e), shoulder = rgb(0xdcdcd4), under = rgb(0xf0f0ea);
  const back = (p) => (p.face === 'ny' ? under : p.face === 'py' && Math.abs(p.mx) > 0.18 && p.mz > 0.1 && p.mz < 0.3 ? shoulder : top);
  return {
    kind: 'fish', density: 16,
    parts: [
      { name: 'body', size: [0.56, 0.16, 0.8], pivot: [0, 0.2, 0], paint: back },
      { name: 'hornL', geo: 'horn', size: [0.08, 0.1, 0.2], pivot: [0.2, 0.2, 0.46], paint: () => top },
      { name: 'hornR', geo: 'horn', size: [0.08, 0.1, 0.2], pivot: [-0.2, 0.2, 0.46] },
      { name: 'tail', size: [0.04, 0.04, 0.8], pivot: [0, 0.2, -0.4], center: [0, 0, -0.4], paint: () => top },
      { name: 'finL', geo: 'fin', size: [0.7, 0.06, 0.5], pivot: [0.28, 0.2, -0.02], center: [0.35, 0, 0], paint: back },
      { name: 'finR', geo: 'fin', size: [0.7, 0.06, 0.5], pivot: [-0.28, 0.2, -0.02], center: [-0.35, 0, 0] },
    ],
  };
}

/** Méduse : cloche translucide qui luit doucement, cœur rose et huit longs filaments. */
function meduse() {
  const bell = glow(0x88b0f0, 0.6), rim = glow(0xc880e0, 0.7), core = glow(0xe05a9a, 0.75), thread = rgb(0xc8b0e8);
  const parts = [
    { name: 'core', size: [0.26, 0.16, 0.26], pivot: [0, 0.62, 0], paint: () => core },
    { name: 'body', size: [0.56, 0.34, 0.56], pivot: [0, 0.66, 0], shell: true, paint: (p) => (p.my < 0.52 ? rim : bell) },
  ];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const part = { name: `t${k}`, geo: 'tentacle', size: [0.03, 0.5, 0.03], pivot: [Math.sin(a) * 0.2, 0.5, Math.cos(a) * 0.2], center: [0, -0.25, 0], rot: [0.1, a + Math.PI, 0] };
    if (k === 0) part.paint = (p) => (p.y < -0.18 ? rim : thread);
    parts.push(part);
  }
  return { kind: 'squid', density: 24, parts };
}

/** Pieuvre : manteau rouge orangé tacheté, gros yeux dorés, huit bras aux ventouses claires. */
function pieuvre() {
  const red = rgb(0xc8502e), redDark = rgb(0x9a3a22), sucker = rgb(0xf0c8a8), gold = rgb(0xe8c040);
  const skin = (p) => (vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1321) > 0.62 ? redDark : red);
  const parts = [
    {
      name: 'body', size: [0.44, 0.48, 0.48], pivot: [0, 0.56, -0.04], rot: [-0.3, 0, 0],
      paint: (p) => {
        if ((p.face === 'px' || p.face === 'nx') && p.my < 0.48 && p.my > 0.4 && p.z > 0.04 && p.z < 0.18) {
          return p.my < 0.43 ? rgb(0x101010) : gold;
        }
        return skin(p);
      },
    },
  ];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const part = { name: `t${k}`, geo: 'tentacle', size: [0.07, 0.4, 0.07], pivot: [Math.sin(a) * 0.14, 0.3, Math.cos(a) * 0.14], center: [0, -0.2, 0], rot: [0.5, a + Math.PI, 0] };
    if (k === 0) part.paint = (p) => (p.face === 'pz' && p.j % 2 === 0 ? sucker : skin(p));
    parts.push(part);
  }
  return { kind: 'squid', density: 22, parts };
}

const SEAHORSE_COLORS = { jaune: [0xe8c030, 0xb08a20], orange: [0xe8782a, 0xb05420], corail: [0xe86070, 0xa83a4a] };

/** Hippocampe : petit cheval de mer dressé, museau en tube, queue enroulée sous lui. */
function hippocampe(key = 'jaune') {
  const [a, b] = SEAHORSE_COLORS[key] ?? SEAHORSE_COLORS.jaune;
  const main = rgb(a), dark = rgb(b), fin = mix(rgb(a), [255, 255, 255], 0.4);
  const rings = (p) => (Math.round(p.my * 40) % 3 === 0 ? dark : main);
  return {
    kind: 'fish', density: 40,
    parts: [
      { name: 'body', size: [0.1, 0.24, 0.14], pivot: [0, 0.32, 0], rot: [0.15, 0, 0], paint: rings },
      {
        name: 'head', size: [0.1, 0.1, 0.12], pivot: [0, 0.48, 0.03], center: [0, 0, 0.02],
        paint: (p) => ((p.face === 'px' || p.face === 'nx') && p.j === 1 && p.z > 0 ? rgb(0x101010) : main),
      },
      { name: 'snout', parent: 'head', size: [0.04, 0.04, 0.1], pivot: [0, -0.02, 0.1], paint: () => dark },
      { name: 'crown', parent: 'head', size: [0.04, 0.06, 0.04], pivot: [0, 0.07, -0.02], paint: () => dark },
      { name: 'tail', size: [0.06, 0.18, 0.06], pivot: [0, 0.2, -0.02], center: [0, -0.09, 0], rot: [-0.3, 0, 0], paint: rings },
      { name: 'curl', parent: 'tail', size: [0.05, 0.05, 0.1], pivot: [0, -0.18, -0.03], paint: () => dark },
      { name: 'dorsal', size: [0.02, 0.08, 0.06], pivot: [0, 0.3, -0.08], paint: () => fin },
      { name: 'finL', geo: 'fin', size: [0.04, 0.03, 0.04], pivot: [0.05, 0.42, 0.02], center: [0.02, 0, 0], paint: () => fin },
      { name: 'finR', geo: 'fin', size: [0.04, 0.03, 0.04], pivot: [-0.05, 0.42, 0.02], center: [-0.02, 0, 0] },
    ],
  };
}

/** Crabe : carapace rouge large et plate, yeux sur pédoncules, deux pinces et huit pattes. */
function crabe() {
  const shell = rgb(0xc83a28), shellDark = rgb(0x8a2618), belly = rgb(0xe8c8a0), claw = rgb(0xd84a30), tip = rgb(0x2a1a14);
  const carapace = (p) => (p.face === 'ny' ? belly : vnoise(p.mx * 14, 1, p.mz * 14, 1331) > 0.68 ? shellDark : shell);
  const parts = [
    { name: 'body', size: [0.5, 0.16, 0.36], pivot: [0, 0.22, 0], paint: carapace },
    { name: 'head', size: [0.2, 0.04, 0.04], pivot: [0, 0.26, 0.18], paint: () => shellDark },
    { name: 'stalkL', parent: 'head', geo: 'stalk', size: [0.03, 0.1, 0.03], pivot: [0.06, 0.05, 0], center: [0, 0.03, 0], paint: (p) => (p.y > 0.03 ? tip : shell) },
    { name: 'stalkR', parent: 'head', geo: 'stalk', size: [0.03, 0.1, 0.03], pivot: [-0.06, 0.05, 0] , center: [0, 0.03, 0] },
    { name: 'fangL', geo: 'claw', size: [0.14, 0.1, 0.18], pivot: [0.22, 0.2, 0.24], center: [0.02, 0, 0.06], rot: [0, -0.35, 0], paint: (p) => (p.z > 0.1 ? tip : claw) },
    { name: 'fangR', geo: 'claw', size: [0.14, 0.1, 0.18], pivot: [-0.22, 0.2, 0.24], center: [-0.02, 0, 0.06], rot: [0, 0.35, 0] },
  ];
  const spread = [-0.6, -0.2, 0.2, 0.6], zs = [0.1, 0.03, -0.04, -0.11];
  for (let k = 0; k < 8; k++) {
    const s = k < 4 ? 1 : -1, n = k % 4;
    const upper = { name: `leg${k}`, geo: k < 4 ? 'legUp' : 'legUpR', size: [0.16, 0.035, 0.035], pivot: [s * 0.22, 0.2, zs[n]], center: [s * 0.08, 0, 0], rot: [0, s * spread[n], s * 0.4] };
    const lower = { name: `foot${k}`, parent: `leg${k}`, geo: k < 4 ? 'legLow' : 'legLowR', size: [0.2, 0.03, 0.03], pivot: [s * 0.16, 0, 0], center: [s * 0.1, 0, 0], rot: [0, 0, -s * 1.3] };
    if (k === 0 || k === 4) { upper.paint = () => shell; lower.paint = (p) => (Math.abs(p.x) > 0.07 ? shellDark : shell); }
    parts.push(upper, lower);
  }
  return { kind: 'spider', density: 32, legSwing: 0.5, parts };
}

/** Phoque : corps fuselé gris tacheté, grands yeux noirs, moustaches et nageoires. */
function phoque() {
  const grey = rgb(0x8a8e8c), spot = rgb(0x5a605e), belly = rgb(0xc8c8c0), black = rgb(0x0c0c0e), whisker = rgb(0xe8e8e0);
  const coat = (p) => (p.my < 0.14 ? belly : vnoise(p.mx * 12, p.my * 12, p.mz * 12, 1341) > 0.66 ? spot : grey);
  const flipper = () => spot;
  return {
    kind: 'turtle', density: 18,
    parts: [
      { name: 'body', size: [0.46, 0.38, 0.86], pivot: [0, 0.22, 0], paint: coat },
      {
        name: 'head', size: [0.3, 0.28, 0.28], pivot: [0, 0.3, 0.44], center: [0, 0.02, 0.06],
        paint: (p) => {
          if (p.face === 'pz') {
            if (p.j === 1 && (p.i === 1 || p.i === p.W - 2)) return black;               // grands yeux
            if (p.j === 3 && p.i > 1 && p.i < p.W - 2) return black;                     // truffe
            if (p.j === 4 && (p.i === 0 || p.i === p.W - 1)) return whisker;             // moustaches
          }
          return coat(p);
        },
      },
      { name: 'tailpiece', size: [0.3, 0.2, 0.24], pivot: [0, 0.14, -0.52], paint: coat },
      { name: 'legFL', geo: 'flipF', size: [0.2, 0.04, 0.14], pivot: [0.24, 0.06, 0.24], center: [0.09, 0, 0], paint: flipper },
      { name: 'legFR', geo: 'flipF', size: [0.2, 0.04, 0.14], pivot: [-0.24, 0.06, 0.24], center: [-0.09, 0, 0] },
      { name: 'legBL', geo: 'flipB', size: [0.12, 0.04, 0.2], pivot: [0.08, 0.1, -0.66], center: [0.04, 0, -0.08], paint: flipper },
      { name: 'legBR', geo: 'flipB', size: [0.12, 0.04, 0.2], pivot: [-0.08, 0.1, -0.66], center: [-0.04, 0, -0.08] },
    ],
  };
}

// --- Créatures inventées (chantier « créatures ») --------------------------------------------------

/** Recolore toutes les pièces d'un modèle (les pixels lumineux, comme les yeux, gardent leur couleur). */
function retint(def, fn) {
  for (const part of def.parts) {
    if (!part.paint) continue;
    const base = part.paint;
    part.paint = (p) => { const c = base(p); return c[3] ? c : fn(c, p); };
  }
  return def;
}
const lum = (c) => (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15) / 255;

/** Momie des sables : mort-vivant du désert, emmailloté de bandelettes jaunies. */
function momie() {
  const cloth = rgb(0xd8c49a), clothDark = rgb(0xa88e62), gap = rgb(0x4a3a2a);
  return retint(zombie(), (c, p) => {
    const band = (Math.round(p.my * 22 + p.mx * 5 + p.mz * 3) % 4 + 4) % 4;
    if (band === 0) return clothDark;
    if (lum(c) < 0.14) return gap;
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1101) > 0.72 ? mul(cloth, 0.9) : cloth;
  });
}

/** Noyé des marées : mort-vivant gorgé d'eau, peau verdâtre et algues accrochées. */
function noye() {
  const sea = [52, 128, 118], weed = rgb(0x2e6a32);
  return retint(zombie(), (c, p) => {
    if (vnoise(p.mx * 7, p.my * 5, p.mz * 7, 1103) > 0.74) return weed;
    return mix(c, sea, 0.5);
  });
}

/** Squelette givré : squelette des terres gelées, os bleutés et écharpe de givre. */
function squelette_givre() {
  const ice = [176, 214, 240];
  return retint(squelette(), (c, p) => {
    const frost = vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1107) > 0.7;
    return frost ? mix(c, [240, 250, 255], 0.7) : mix(c, ice, 0.4);
  });
}

/** Sentinelle de pierre : grand gardien de pierre taillée, mousse aux épaules, rune lumineuse au torse. */
function sentinelle() {
  const stone = rgb(0x8e8c86), stoneDark = rgb(0x6a6862), moss = rgb(0x4e7a3a), rune = glow(0x6ae0e8, 0.95);
  const rock = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 1111);
    if (p.face === 'py' && n > 0.55) return moss;
    if (Math.abs(Math.round(p.my * 6) - p.my * 6) < 0.06) return stoneDark; // assises de pierre
    return n > 0.7 ? mul(stone, 0.9) : n < 0.25 ? mul(stone, 1.08) : stone;
  };
  const torsoPaint = (p) => {
    if (p.face === 'pz' && Math.abs(p.x) < 0.1 && Math.abs(p.y) < 0.14 && (Math.abs(p.x) < 0.03 || Math.abs(Math.abs(p.y) - 0.1) < 0.03)) return rune;
    return rock(p);
  };
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (p.j === 2 && (p.i === 1 || p.i === p.W - 2)) return glow(0x7af0ff);
      if (p.j === 1 && p.i >= 1 && p.i <= p.W - 2) return stoneDark; // arcade
    }
    return rock(p);
  };
  const parts = biped({
    legH: 0.95, legW: 0.34, torso: [0.98, 0.95, 0.56], armW: 0.3, armL: 1.3, head: [0.48, 0.5, 0.48],
    legPaint: rock, torsoPaint, armPaint: (p) => (p.y < -0.5 ? stoneDark : rock(p)), headPaint,
    extras: [
      { name: 'brow', parent: 'head', size: [0.52, 0.1, 0.12], pivot: [0, 0.34, 0.24], paint: rock },
      { name: 'mossL', parent: 'torso', geo: 'moss', size: [0.3, 0.08, 0.5], pivot: [0.32, 0.98, 0], paint: () => moss },
      { name: 'mossR', parent: 'torso', geo: 'moss', size: [0.3, 0.08, 0.5], pivot: [-0.32, 0.98, 0] },
    ],
  });
  return { kind: 'biped', density: 12, legSwing: 0.4, parts };
}

/** Bonhomme de givre : trois boules de neige, bras en branches, bonnet et écharpe tricotés. */
function bonhomme_givre() {
  const snow = rgb(0xf2f6fa), shade = rgb(0xd4e0ea), twig = rgb(0x5a3e26), coal = rgb(0x1a1a1e);
  const red = rgb(0xc8323a), stripe = rgb(0xf0e6d0);
  const snowy = (p) => (vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1121) > 0.7 ? shade : snow);
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (p.j === 2 && (p.i === 1 || p.i === p.W - 2)) return coal;
      if (p.j === 5 && p.i >= 2 && p.i <= p.W - 3 && p.i % 2 === 0) return coal; // sourire de charbon
    }
    return snowy(p);
  };
  const parts = biped({
    legH: 0.45, legW: 0.34, torso: [0.62, 0.6, 0.56], armW: 0.06, armL: 0.62, head: [0.46, 0.44, 0.44],
    legPaint: snowy,
    torsoPaint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.04 && (p.j % 3 === 1) ? coal : snowy(p)),
    armPaint: () => twig, headPaint,
    extras: [
      { name: 'base', size: [0.78, 0.46, 0.7], pivot: [0, 0.23, 0], paint: snowy },
      { name: 'nose', parent: 'head', size: [0.06, 0.06, 0.18], pivot: [0, 0.18, 0.3], paint: () => rgb(0xe8782a) },
      { name: 'cap', parent: 'head', size: [0.48, 0.16, 0.46], pivot: [0, 0.48, 0], paint: (p) => (Math.round(p.my * 24) % 2 === 0 ? red : stripe) },
      { name: 'pompon', parent: 'cap', size: [0.12, 0.12, 0.12], pivot: [0, 0.14, 0], paint: () => stripe },
      { name: 'scarf', parent: 'torso', size: [0.5, 0.1, 0.5], pivot: [0, 0.6, 0], paint: (p) => (Math.round((p.mx + p.mz) * 20) % 3 === 0 ? stripe : red) },
    ],
  });
  return { kind: 'biped', density: 16, legSwing: 0.15, parts };
}

/** Rôdeur d'ombre : longue silhouette encapuchonnée, cape en lambeaux, yeux ambrés dans l'ombre du capuchon. */
function rodeur() {
  const cloak = rgb(0x2e2838), cloakDark = rgb(0x1c1824), trim = rgb(0x5a4a6a), shadow = rgb(0x0c0a10);
  const cloth = (p) => (Math.round((p.face === 'px' || p.face === 'nx' ? p.mz : p.mx) * 14) % 3 === 0 ? cloakDark
    : vnoise(p.mx * 6, p.my * 3, p.mz * 6, 1131) > 0.72 ? mix(cloak, trim, 0.4) : cloak);
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (p.j === 3 && (p.i === 1 || p.i === p.W - 2)) return glow(0xffb040);
      if (p.j >= 1) return shadow; // visage noyé d'ombre
    }
    return cloth(p);
  };
  const parts = biped({
    legH: 1.4, legW: 0.16, torso: [0.46, 0.9, 0.26], armW: 0.13, armL: 1.25, head: [0.42, 0.46, 0.42],
    legPaint: (p) => (p.y < -0.62 ? shadow : cloakDark), torsoPaint: cloth,
    armPaint: (p) => (p.y < -1.0 ? rgb(0x3a3442) : cloth(p)), headPaint,
    extras: [
      { name: 'hood', parent: 'head', size: [0.48, 0.2, 0.48], pivot: [0, 0.44, -0.02], paint: cloth },
      {
        name: 'cape', parent: 'torso', size: [0.5, 1.5, 0.06], pivot: [0, 0.86, -0.16], center: [0, -0.75, 0], rot: [0.08, 0, 0],
        paint: (p) => (p.y < -0.62 && hash(p.i, 0, 0, 1133) > 0.5 ? shadow : cloth(p)),
      },
      // Bloc emporté, tenu à deux mains devant lui (masqué au repos).
      {
        name: 'held', parent: 'torso', size: [0.42, 0.42, 0.42], pivot: [0, 0.28, 0.5],
        paint: (p) => (p.face === 'py' ? rgb(0x5a9a3a) : vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1135) > 0.6 ? rgb(0x6a4a30) : rgb(0x86603c)),
      },
    ],
  });
  return { kind: 'biped', density: 16, legSwing: 0.45, holds: true, parts };
}

/** Herboriste : ermite des marais en robe de mousse, capuche, fioles vertes à la ceinture. */
function herboriste() {
  const skin = 0xc8a07a, robe = rgb(0x3e5a32), robeDark = rgb(0x2a4022), sash = rgb(0x7a5a2e);
  const cloth = (p) => (vnoise(p.mx * 7, p.my * 7, p.mz * 7, 1141) > 0.68 ? robeDark : robe);
  const parts = person({
    legPaint: legPainter(0x2a4022, 0x3a2a1a), torsoW: 0.5,
    torsoPaint: (p) => {
      if (Math.abs(p.y + 0.22) < 0.035) return sash;
      if (p.face === 'pz' && Math.abs(p.y + 0.29) < 0.04 && Math.abs(p.x - 0.14) < 0.04) return glow(0x7af05a, 0.9); // fiole
      return cloth(p);
    },
    armPaint: armPainter(cloth, skin, { sleeveLen: 0.22 }),
    headPaint: headPainter({ skin, hair: 0xb8b4a8, style: 'long', eye: 0x3a7a2a, brows: 0x9a968a }),
    gown: cloth, gownLen: 0.56,
    extras: [
      { name: 'hood', parent: 'head', size: [0.5, 0.22, 0.48], pivot: [0, 0.4, -0.02], paint: cloth },
      { name: 'hoodTip', parent: 'hood', size: [0.18, 0.18, 0.18], pivot: [0, 0.1, -0.2], rot: [0.6, 0, 0], paint: cloth },
      { name: 'pouch', parent: 'torso', size: [0.12, 0.14, 0.08], pivot: [-0.16, 0.06, 0.16], paint: () => sash },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.5, parts };
}

/** Brigand : bandit en gilet de cuir, foulard rouge sur le visage, chapeau à large bord, arc à la main. */
function brigand() {
  const skin = 0xb8865a, leather = rgb(0x6a4626), leatherDark = rgb(0x4a2e18), shirt = rgb(0x8a8270), red = rgb(0xa82a2a);
  const face = headPainter({ skin, hair: 0x2a1a10, style: 'court', brows: 0x2a1a10 });
  const parts = person({
    legPaint: legPainter(0x3a3430, 0x2a1a10),
    torsoPaint: (p) => {
      if (Math.abs(p.y + 0.2) < 0.03) return leatherDark;
      if (p.face === 'pz' && Math.abs(p.x) < 0.07) return shirt; // chemise sous le gilet ouvert
      return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1151) > 0.7 ? leatherDark : leather;
    },
    armPaint: armPainter(shirt, skin, { glove: 0x4a2e18, sleeveLen: 0.2 }),
    headPaint: (p) => (p.face !== 'py' && p.y < -0.02 && p.y > -0.2 && p.face !== 'nz' ? red : face(p)),
    extras: [
      { name: 'brim', parent: 'head', size: [0.64, 0.04, 0.62], pivot: [0, 0.44, 0], paint: () => leatherDark },
      { name: 'crown', parent: 'head', size: [0.4, 0.16, 0.4], pivot: [0, 0.46, 0], center: [0, 0.08, 0], paint: (p) => (p.y < -0.04 ? red : leather) },
      { name: 'bow', parent: 'armL', size: [0.04, 0.05, 0.44], pivot: [0, -0.56, 0.04], paint: () => rgb(0x785430) },
      { name: 'bowTipA', parent: 'bow', geo: 'bowTip', size: [0.04, 0.05, 0.22], pivot: [0, 0, 0.22], center: [0, 0, 0.1], rot: [0.6, 0, 0], paint: () => rgb(0x785430) },
      { name: 'bowTipB', parent: 'bow', geo: 'bowTip', size: [0.04, 0.05, 0.22], pivot: [0, 0, -0.22], center: [0, 0, -0.1], rot: [-0.6, 0, 0] },
      { name: 'quiver', parent: 'torso', size: [0.13, 0.42, 0.1], pivot: [0.08, 0.36, -0.18], rot: [0, 0, -0.45], paint: (p) => (p.face === 'py' ? rgb(0xd8d4c8) : leatherDark) },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.55, parts };
}

/** Engoulevent de nuit : grand oiseau crépusculaire au plumage gris-bleu tacheté, yeux pâles luisants. */
function engoulevent() {
  const plume = rgb(0x4a5068), dark = rgb(0x2a2e40), pale = rgb(0x9aa0b8);
  const mottled = (p) => (vnoise(p.mx * 14, p.my * 14, p.mz * 14, 1161) > 0.66 ? pale : hash(p.i, p.j, p.face.charCodeAt(1), 1163) > 0.8 ? dark : plume);
  return {
    kind: 'bird', density: 24, legSwing: 0.4,
    parts: [
      { name: 'body', size: [0.36, 0.22, 0.6], pivot: [0, 0.24, 0], paint: mottled },
      {
        name: 'head', size: [0.28, 0.2, 0.22], pivot: [0, 0.3, 0.32], center: [0, 0.02, 0.08],
        paint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 0 || p.i === p.W - 1) ? glow(0xe8f0a0) : p.face === 'pz' && p.j === 3 && p.i > 0 && p.i < p.W - 1 ? dark : mottled(p)),
      },
      { name: 'wingL', geo: 'wing', size: [0.04, 0.7, 0.3], pivot: [0.18, 0.3, 0.02], center: [0, -0.34, 0], paint: (p) => (p.y < -0.26 ? dark : mottled(p)) },
      { name: 'wingR', geo: 'wing', size: [0.04, 0.7, 0.3], pivot: [-0.18, 0.3, 0.02], center: [0, -0.34, 0] },
      { name: 'tail', size: [0.34, 0.34, 0.03], pivot: [0, 0.26, -0.3], center: [0, -0.16, 0], rot: [1.3, 0, 0], paint: (p) => (Math.round(p.my * 30) % 3 === 0 ? pale : dark) },
      { name: 'legL', geo: 'leg', size: [0.04, 0.12, 0.04], pivot: [0.08, 0.13, 0.02], center: [0, -0.06, 0], paint: () => dark },
      { name: 'legR', geo: 'leg', size: [0.04, 0.12, 0.04], pivot: [-0.08, 0.13, 0.02], center: [0, -0.06, 0] },
    ],
  };
}

/** Baudroie des abysses : gros poisson sombre à la gueule hérissée, lanterne bleue au bout d'une antenne. */
function baudroie() {
  const skin = rgb(0x3a3a2e), skinDark = rgb(0x24241c), belly = rgb(0x6a6650), tooth = rgb(0xe8e4d0);
  const hide = (p) => (p.my < 0.25 ? belly : vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1171) > 0.65 ? skinDark : skin);
  return {
    kind: 'fish', density: 18,
    parts: [
      {
        name: 'body', size: [0.66, 0.56, 0.62], pivot: [0, 0.36, 0],
        paint: (p) => {
          if (p.face === 'pz') {
            if (p.j === 2 && (p.i === 1 || p.i === p.W - 2)) return glow(0xd8f0a0, 0.8);
            if (p.j === 6 || p.j === 8) return p.i % 2 === 0 ? tooth : skinDark;            // rangées de dents
            if (p.j === 7) return rgb(0x120e0c);                                          // gueule
          }
          return hide(p);
        },
      },
      { name: 'jaw', parent: 'body', size: [0.7, 0.12, 0.2], pivot: [0, -0.24, 0.26], paint: hide },
      { name: 'stalk', parent: 'body', size: [0.04, 0.04, 0.42], pivot: [0, 0.32, 0.12], center: [0, 0, 0.2], rot: [-0.5, 0, 0], paint: () => skinDark },
      { name: 'lure', parent: 'stalk', size: [0.12, 0.12, 0.12], pivot: [0, 0, 0.44], paint: () => glow(0x7ad8ff) },
      { name: 'tail', size: [0.1, 0.3, 0.3], pivot: [0, 0.38, -0.3], center: [0, 0, -0.15], paint: () => skinDark },
      { name: 'finL', geo: 'fin', size: [0.22, 0.04, 0.16], pivot: [0.32, 0.26, 0.05], center: [0.1, 0, 0], paint: () => skinDark },
      { name: 'finR', geo: 'fin', size: [0.22, 0.04, 0.16], pivot: [-0.32, 0.26, 0.05], center: [-0.1, 0, 0] },
    ],
  };
}

/** Lucine : grande luciole paisible, abdomen qui luit d'un vert doré, ailes translucides bleutées. */
function lucine() {
  const shell = rgb(0x2a2a3a), wing = rgb(0xc8e0f4), light = glow(0xd8f06a, 1.0);
  return {
    kind: 'butterfly', density: 40,
    parts: [
      { name: 'body', size: [0.18, 0.18, 0.32], pivot: [0, 0.2, 0], paint: (p) => (p.mz < -0.02 ? light : p.face === 'pz' ? (eyes(p, 2, 0, glow(0xf0f0ff)) ?? shell) : shell) },
      { name: 'antL', parent: 'body', geo: 'ant', size: [0.02, 0.1, 0.02], pivot: [0.04, 0.09, 0.14], center: [0, 0.05, 0], rot: [0.6, 0, -0.3], paint: () => shell },
      { name: 'antR', parent: 'body', geo: 'ant', size: [0.02, 0.1, 0.02], pivot: [-0.04, 0.09, 0.14], center: [0, 0.05, 0], rot: [0.6, 0, 0.3] },
      { name: 'wingL', geo: 'wing', size: [0.2, 0.01, 0.16], pivot: [0.05, 0.3, 0.02], center: [0.1, 0, 0], paint: (p) => (hash(p.i, p.j, 0, 1181) > 0.85 ? mul(wing, 1.1) : wing) },
      { name: 'wingR', geo: 'wing', size: [0.2, 0.01, 0.16], pivot: [-0.05, 0.3, 0.02], center: [-0.1, 0, 0] },
    ],
  };
}

/** Fouisseur : gros herbivore trapu à la fourrure ocre rayée, long museau fouisseur et griffes claires. */
function fouisseur() {
  const fur = rgb(0xb07a3e), stripe = rgb(0x6a4422), moss = rgb(0x5a8a3a), claw = rgb(0xe8dcc4);
  const coat = (p) => {
    if (p.face === 'py' && vnoise(p.mx * 5, 1, p.mz * 5, 1191) > 0.6) return moss; // mousse sur le dos
    if ((Math.round(p.mz * 8) % 3 + 3) % 3 === 0 && p.face !== 'ny') return stripe;
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1193) > 0.7 ? mul(fur, 0.9) : fur;
  };
  return quadAnimal({
    density: 12, bodyY: 0.86, body: [1.0, 0.76, 1.3], head: [0.56, 0.48, 0.44], headAt: [0.96, 0.72], headRot: [0.25, 0, 0],
    ear: [0.12, 0.14, 0.06], earTilt: 0.5, leg: [0.26, 0.5], legX: 0.32, legZ: 0.44,
    coat, headPaint: coat, legPaint: (p) => (p.y < -0.2 ? claw : stripe), eyeRow: 1, eyeInset: 0,
    snout: [0.24, 0.2, 0.46], snoutY: -0.1, snoutPaint: (p) => (p.face === 'pz' ? rgb(0x3a2418) : mul(fur, 0.8)),
    tail: [0.12, 0.36, 0.12], tailPaint: () => stripe, legSwing: 0.35,
  });
}

// --- Dragons (dimension à venir) ------------------------------------------------------------------
// Un même gabarit : corps écailleux, cou dressé, tête cornue à mâchoire articulée, quatre pattes, deux
// ailes membraneuses en deux pans, queue en quatre segments terminée par une pointe. Designs originaux.

/**
 * Gabarit de dragon. `o` : { k (échelle), density, pal: { scale, dark, belly, membrane, horn, eye, vein? },
 * veins (p) → bool (lueur sur le dos), wingSpan (multiplicateur), neck (longueur), hornStyle ('droites',
 * 'arrière', 'couronne'), spikes (nombre de piques dorsales) }.
 */
function dragonModel(o) {
  const k = o.k;
  const S = (a) => a.map((v) => v * k);
  const pal = Object.fromEntries(Object.entries(o.pal).map(([n, v]) => [n, rgb(v)]));
  const eyeC = glow(o.pal.eye);
  const veinC = o.pal.vein != null ? glow(o.pal.vein, 0.9) : null;
  // Écailles : damier décalé assombri, ventre clair, veines lumineuses éventuelles sur le dessus.
  const hide = (p) => {
    if (p.face === 'ny' || p.my < (o.bellyY ?? 0) * k) return pal.belly;
    if (veinC && p.face === 'py' && o.veins?.(p)) return veinC;
    const row = Math.floor(p.my * 14 / k), col = Math.floor((p.mx + p.mz) * 10 / k + (row % 2) * 0.5);
    return (row + col) % 3 === 0 ? mix(pal.scale, pal.dark, 0.45) : pal.scale;
  };
  const membrane = (p) => (p.i % 4 === 0 ? pal.dark : hash(p.i, p.j, 3, 2011) > 0.9 ? mul(pal.membrane, 0.85) : pal.membrane);
  const legH = 0.45 * k, legW = 0.18 * k;
  const [bw, bh, bd] = S([0.7, 0.55, 1.1]);
  const bodyY = legH + bh / 2 - 0.05 * k;
  const neckL = (o.neck ?? 0.65) * k, neckW = 0.26 * k;
  const [hw, hh, hd] = S([0.38, 0.3, 0.5]);
  const span = 1.1 * k * (o.wingSpan ?? 1), chord = 0.6 * k;
  const legSpec = { size: [legW, legH, legW], center: [0, -legH / 2, 0], paint: (p) => (p.y < -legH / 2 + 0.06 * k ? pal.horn : hide(p)) };
  const top = bodyY - bh / 2 + 0.04 * k;
  const parts = [
    { name: 'body', size: [bw, bh, bd], pivot: [0, bodyY, 0], paint: hide },
    { name: 'neck', size: [neckW, neckW, neckL], pivot: [0, bodyY + bh * 0.2, bd / 2 - 0.08 * k], center: [0, 0, neckL / 2], rot: [-0.65, 0, 0], paint: hide },
    {
      name: 'head', parent: 'neck', size: [hw, hh, hd], pivot: [0, 0.02 * k, neckL], center: [0, 0.02 * k, hd / 2 - 0.04 * k], rot: [0.65, 0, 0],
      paint: (p) => {
        if ((p.face === 'px' || p.face === 'nx') && p.j === 1 && p.z > hd * 0.05 && p.z < hd * 0.3) return eyeC;
        if (p.face === 'pz' && p.j <= 1 && (p.i === 1 || p.i === p.W - 2)) return pal.dark;   // naseaux
        return hide(p);
      },
    },
    { name: 'jaw', parent: 'head', size: S([0.32, 0.08, 0.42]), pivot: [0, -hh / 2 + 0.02 * k, 0], center: [0, -0.04 * k, 0.21 * k], paint: (p) => (p.face === 'py' ? rgb(0x5a1a1a) : p.face === 'pz' && p.i % 2 === 0 ? rgb(0xf0ead8) : pal.belly) },
    { ...legSpec, name: 'legFL', geo: 'leg', pivot: [bw / 2 - legW / 2, top, bd / 2 - 0.16 * k] },
    { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-bw / 2 + legW / 2, top, bd / 2 - 0.16 * k] },
    { ...legSpec, name: 'legBL', geo: 'leg', pivot: [bw / 2 - legW / 2, top, -bd / 2 + 0.18 * k] },
    { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-bw / 2 + legW / 2, top, -bd / 2 + 0.18 * k] },
    // Ailes : pan intérieur puis pan extérieur (l'extrémité), membrane tendue sur un bras sombre.
    { name: 'wingL', geo: 'wing', size: [span * 0.55, 0.04 * k, chord], pivot: [bw / 2 - 0.05 * k, bodyY + bh / 2, 0.12 * k], center: [span * 0.275, 0, -chord / 2 + 0.1 * k], paint: membrane },
    { name: 'wingR', geo: 'wing', size: [span * 0.55, 0.04 * k, chord], pivot: [-bw / 2 + 0.05 * k, bodyY + bh / 2, 0.12 * k], center: [-span * 0.275, 0, -chord / 2 + 0.1 * k] },
    { name: 'tipL', parent: 'wingL', geo: 'tip', size: [span * 0.45, 0.03 * k, chord * 0.75], pivot: [span * 0.55, 0, 0], center: [span * 0.225, 0, -chord * 0.375 + 0.1 * k], paint: membrane },
    { name: 'tipR', parent: 'wingR', geo: 'tip', size: [span * 0.45, 0.03 * k, chord * 0.75], pivot: [-span * 0.55, 0, 0], center: [-span * 0.225, 0, -chord * 0.375 + 0.1 * k] },
  ];
  // Queue : quatre segments de plus en plus fins, puis une pointe.
  let parent = null;
  const segs = [0.3, 0.24, 0.18, 0.13];
  segs.forEach((w, n) => {
    const len = 0.38 * k, sw = w * k;
    parts.push({
      name: `tail${n}`, parent: parent ?? undefined, size: [sw, sw, len],
      pivot: parent ? [0, 0, -0.38 * k + 0.02 * k] : [0, bodyY + 0.04 * k, -bd / 2 + 0.04 * k], center: [0, 0, -len / 2],
      rot: [parent ? 0.08 : 0.25, 0, 0], paint: hide,
    });
    parent = `tail${n}`;
  });
  parts.push({ name: 'tailTip', parent, size: S([0.24, 0.05, 0.22]), pivot: [0, 0, -0.36 * k], center: [0, 0, -0.1 * k], paint: () => pal.horn });
  // Cornes.
  const hornStyle = o.hornStyle ?? 'arriere';
  const hornRot = hornStyle === 'droites' ? [-0.2, 0, 0.25] : hornStyle === 'couronne' ? [-0.9, 0, 0.5] : [-1.1, 0, 0.18];
  const hornSize = S(hornStyle === 'couronne' ? [0.06, 0.2, 0.06] : [0.07, 0.26, 0.07]);
  parts.push({ name: 'hornL', parent: 'head', geo: 'horn', size: hornSize, pivot: [hw * 0.3, hh / 2, 0.02 * k], center: [0, hornSize[1] / 2, 0], rot: hornRot, paint: () => pal.horn });
  parts.push({ name: 'hornR', parent: 'head', geo: 'horn', size: hornSize, pivot: [-hw * 0.3, hh / 2, 0.02 * k], center: [0, hornSize[1] / 2, 0], rot: [hornRot[0], 0, -hornRot[2]] });
  if (hornStyle === 'couronne') {
    parts.push({ name: 'hornM', parent: 'head', geo: 'horn', size: hornSize, pivot: [0, hh / 2, -0.02 * k], center: [0, hornSize[1] / 2, 0], rot: [-1.0, 0, 0] });
  }
  // Piques dorsales le long du dos.
  const n = o.spikes ?? 3;
  for (let i = 0; i < n; i++) {
    const z = bd / 2 - 0.2 * k - i * ((bd - 0.3 * k) / Math.max(1, n - 1));
    parts.push({ name: `spike${i}`, geo: 'spike', size: S([0.05, 0.14, 0.12]), pivot: [0, bodyY + bh / 2, z], center: [0, 0.06 * k, 0], rot: [-0.35, 0, 0], paint: () => pal.horn });
  }
  return { kind: 'dragon', density: o.density, legSwing: 0.5, parts };
}

/** Dragon de braise : écailles rouge sombre veinées de lave, ventre ambré, cornes noires. */
function dragon_braise() {
  return dragonModel({
    k: 1.0, density: 16, neck: 0.7, wingSpan: 1.1, hornStyle: 'arriere', spikes: 4,
    pal: { scale: 0x7a1e12, dark: 0x3a0e0a, belly: 0xe8a03a, membrane: 0xb8361e, horn: 0x2a1a16, eye: 0xffd23a, vein: 0xff7a1a },
    veins: (p) => vnoise(p.mx * 7, 0, p.mz * 7, 2101) > 0.66,
  });
}

/** Dragon de givre : bleu glacier, ventre blanc, cornes droites d'un blanc de neige, givre scintillant. */
function dragon_givre() {
  return dragonModel({
    k: 1.2, density: 13, neck: 0.75, wingSpan: 0.9, hornStyle: 'droites', spikes: 4,
    pal: { scale: 0x9fd4ec, dark: 0x5a8ab0, belly: 0xeaf6fc, membrane: 0xc8eaf8, horn: 0xf4fbff, eye: 0x4ae0ff, vein: 0xe8fbff },
    veins: (p) => hash(Math.round(p.mx * 20), 0, Math.round(p.mz * 20), 2111) > 0.9,
  });
}

/** Dragon des tempêtes : wyverne gris d'orage aux très grandes ailes, éclairs bleutés le long du dos. */
function dragon_tempete() {
  return dragonModel({
    k: 0.7, density: 22, neck: 0.85, wingSpan: 1.9, hornStyle: 'arriere', spikes: 2,
    pal: { scale: 0x3a4a6a, dark: 0x1e2638, belly: 0x8a9ab8, membrane: 0x5a6a9a, horn: 0xd8dce8, eye: 0xf8f06a, vein: 0xa8e0ff },
    veins: (p) => Math.abs(Math.sin(p.mz * 14) * 0.08 - p.mx) < 0.025,
  });
}

/** Dragon d'obsidienne : colosse noir violacé, veines d'améthyste lumineuses, couronne de cornes. */
function dragon_obsidienne() {
  return dragonModel({
    k: 1.6, density: 10, neck: 0.6, wingSpan: 0.8, hornStyle: 'couronne', spikes: 5,
    pal: { scale: 0x241e2e, dark: 0x120e18, belly: 0x4a3e5a, membrane: 0x3a2a4a, horn: 0x8a5ac8, eye: 0xc87aff, vein: 0xb070ff },
    veins: (p) => Math.abs(vnoise(p.mx * 4, 0, p.mz * 4, 2121) - 0.5) < 0.04,
  });
}

/** Dragon de jade : petit dragon vert vif tacheté de jaune venimeux, cornes sombres. */
function dragon_jade() {
  return dragonModel({
    k: 0.7, density: 22, neck: 0.65, wingSpan: 0.8, hornStyle: 'droites', spikes: 3,
    pal: { scale: 0x2e8a4a, dark: 0x1a5a30, belly: 0xd8e07a, membrane: 0x6ac88a, horn: 0x1e2a1e, eye: 0xd8ff3a, vein: 0xb8f03a },
    veins: (p) => vnoise(p.mx * 12, 0, p.mz * 12, 2131) > 0.72,
  });
}

// --- Véhicules (bateaux, wagonnet) ----------------------------------------------------------------
// L'avant est vers +Z (comme les créatures : yaw = atan2(dx, dz)).

/** Couleur des planches de chaque essence (bateaux). */
export const BOAT_WOODS = {
  chene: 0xa8834e, epicea: 0x6e5131, bouleau: 0xc8b47a, acajou: 0x9a5a3a, acacia: 0xb8643a,
  chene_noir: 0x4a3220, cerisier: 0xe0a8a0, erable: 0xc87a4a, saule: 0x9a9a6a, sylvelune: 0x7a8ab8,
  paletuvier: 0x8a3a30, chene_pale: 0xe6dcd4, peuplier: 0xe0cc96,
};

/**
 * Barque à rames, bordée à clin : trois virures de planches qui se chevauchent et s'évasent vers le haut,
 * étrave inclinée montée en gradins, tableau arrière plat et gouvernail, quille, couples cloués de cuivre,
 * plancher à lattes, trois bancs, plat-bord, dames de nage en fer et deux avirons à pelle. Les œuvres vives
 * (sous la flottaison) sont goudronnées. Longueur 2,8 blocs, largeur 1,3.
 */
const BOAT_RIBS = [-0.62, -0.2, 0.22, 0.64];
function bateau(key = 'chene') {
  const base = rgb(BOAT_WOODS[key] ?? BOAT_WOODS.chene);
  const light = mul(base, 1.14), dark = mul(base, 0.76), seam = mul(base, 0.46), inner = mul(base, 0.84);
  const tar = rgb(0x2c2219), tarHi = rgb(0x463628), copper = rgb(0xc08048), copperDk = rgb(0x7a4a2a);
  const iron = rgb(0x4a4b52), ironHi = rgb(0x8a8c96);
  // Bois : veinage étiré dans le sens de la planche, nœuds, chaque planche un peu différente.
  const grainZ = (p, row) => {
    const g = vnoise(p.mx * 5 + row * 3.1, p.my * 34 + row * 7, p.mz * 1.3, 1201);
    let c = g > 0.7 ? dark : g < 0.24 ? light : base;
    if (vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1207) > 0.9) c = seam; // nœud
    return mul(c, 0.9 + 0.18 * hash(row, 5, 9, 1203));
  };
  // Bordé : planches de 7 cm, joints calfatés, abouts décalés, clous de cuivre sur les couples ; goudron
  // sous la flottaison (y < 0,16).
  const strake = (p) => {
    const row = Math.floor(p.my / 0.075), f = p.my / 0.075 - row;
    if (p.my < 0.16 && p.face !== 'py') return f < 0.14 ? tar : mul(vnoise(p.mx * 6, p.my * 20, p.mz * 3, 1211) > 0.6 ? tarHi : tar, 1);
    if (f < 0.14) return seam;
    const off = hash(row, 3, 7, 1205) * 1.3;
    const zz = (((p.mz + off) % 1.3) + 1.3) % 1.3;
    if (zz < 0.022) return seam; // about de planche
    if (f > 0.35 && f < 0.7 && BOAT_RIBS.some((rz) => Math.abs(p.mz - rz) < 0.022)) return p.face === 'px' || p.face === 'nx' ? copper : copperDk;
    let c = grainZ(p, row);
    // Virure de tonture (la plus haute) et liston : bois huilé plus sombre, qui dessine la ligne de la coque.
    if (p.my > 0.43) c = mul(c, 0.78);
    // Faces intérieures un peu plus sombres (ombre de la coque).
    return (p.face === 'px' || p.face === 'nx') && Math.sign(p.mx) !== (p.face === 'px' ? 1 : -1) ? mul(c, 0.82) : c;
  };
  // Pièces transversales (étrave, tableau) : planches horizontales le long de x.
  const crossPlank = (p) => {
    if (p.my < 0.16) return tar;
    const row = Math.floor(p.my / 0.075), f = p.my / 0.075 - row;
    if (f < 0.14) return seam;
    const g = vnoise(p.mx * 1.3, p.my * 34 + row * 7, p.mz * 5, 1213);
    return mul(g > 0.7 ? dark : g < 0.24 ? light : base, 0.9 + 0.18 * hash(row, 11, 3, 1215));
  };
  const solid = (c) => (p) => mul(vnoise(p.mx * 4, p.my * 18, p.mz * 4, 1217) > 0.68 ? dark : c, 1);
  const slats = (p) => (Math.abs(((p.mx + 0.3) % 0.1 + 0.1) % 0.1 - 0.05) > 0.042 ? seam : mul(inner, 0.9 + 0.2 * vnoise(p.mx * 3, 0, p.mz * 12, 1219)));
  const thwart = (p) => {
    if (p.face === 'py') return Math.abs(p.mz % 0.15) < 0.01 ? seam : mul(light, 0.92 + 0.12 * vnoise(p.mx * 14, 0, p.mz * 2, 1221));
    return dark;
  };
  const gunwale = (p) => (p.face === 'py' ? mul(light, 0.95 + 0.1 * vnoise(0, 0, p.mz * 16, 1223)) : mul(dark, 0.75));
  const ironPaint = (p) => (p.face === 'py' || p.y > 0.03 ? ironHi : iron);
  const loom = (p) => {
    const lx = Math.abs(p.mx) - 0.62; // distance à la dame de nage
    if (lx < -0.18) return mul(rgb(0x5a3a22), 0.85 + 0.15 * vnoise(p.mx * 30, 0, 0, 1225)); // poignée polie par les mains
    if (Math.abs(lx) < 0.05) return rgb(0x3a2a1a); // garniture de cuir
    return mul(rgb(0xb89060), 0.9 + 0.12 * vnoise(p.mx * 6, p.my * 40, p.mz * 40, 1227));
  };
  const blade = (p) => (Math.abs(p.x) > 0.18 || Math.abs(p.y) > 0.07 ? rgb(0x7a5432) : mul(rgb(0xc8a070), 0.9 + 0.12 * vnoise(p.mx * 6, p.my * 22, 0, 1229)));
  const rudder = (p) => (p.my < 0.16 ? tar : Math.abs(p.my - 0.4) < 0.02 ? iron : solid(dark)(p));
  const parts = [
    // Quille et fond.
    { name: 'keel', size: [0.14, 0.08, 2.4], pivot: [0, 0.04, 0.02], paint: () => tar },
    { name: 'bottom', size: [0.74, 0.1, 2.0], pivot: [0, 0.11, -0.02], paint: strake },
    // Bordé à clin : chaque virure déborde à l'extérieur de celle du dessous.
    { name: 'strake1L', size: [0.1, 0.16, 2.0], pivot: [0.41, 0.22, -0.02], paint: strake },
    { name: 'strake1R', size: [0.1, 0.16, 2.0], pivot: [-0.41, 0.22, -0.02], paint: strake },
    { name: 'strake2L', size: [0.1, 0.16, 2.12], pivot: [0.5, 0.36, 0.0], paint: strake },
    { name: 'strake2R', size: [0.1, 0.16, 2.12], pivot: [-0.5, 0.36, 0.0], paint: strake },
    { name: 'strake3L', size: [0.1, 0.15, 2.2], pivot: [0.59, 0.5, 0.02], paint: strake },
    { name: 'strake3R', size: [0.1, 0.15, 2.2], pivot: [-0.59, 0.5, 0.02], paint: strake },
    { name: 'gunwaleL', geo: 'gunwale', size: [0.16, 0.05, 2.2], pivot: [0.6, 0.6, 0.02], paint: gunwale },
    { name: 'gunwaleR', geo: 'gunwale', size: [0.16, 0.05, 2.2], pivot: [-0.6, 0.6, 0.02] },
    // Étrave en gradins (elle s'avance en montant) et étrave.
    { name: 'bow1a', size: [0.72, 0.16, 0.14], pivot: [0, 0.22, 1.05], paint: crossPlank },
    { name: 'bow1b', size: [0.4, 0.16, 0.12], pivot: [0, 0.22, 1.18], paint: crossPlank },
    { name: 'bow2a', size: [0.9, 0.16, 0.14], pivot: [0, 0.36, 1.13], paint: crossPlank },
    { name: 'bow2b', size: [0.5, 0.16, 0.12], pivot: [0, 0.36, 1.26], paint: crossPlank },
    { name: 'bow3a', size: [1.08, 0.15, 0.14], pivot: [0, 0.5, 1.19], paint: crossPlank },
    { name: 'bow3b', size: [0.64, 0.15, 0.12], pivot: [0, 0.5, 1.32], paint: crossPlank },
    { name: 'bow3c', size: [0.26, 0.15, 0.1], pivot: [0, 0.5, 1.42], paint: crossPlank },
    { name: 'bowDeck', size: [0.9, 0.04, 0.36], pivot: [0, 0.6, 1.22], paint: thwart },
    { name: 'stem', size: [0.13, 0.72, 0.12], pivot: [0, 0.03, 1.24], center: [0, 0.34, 0], rot: [0.32, 0, 0], paint: (p) => (p.my < 0.16 ? tar : solid(dark)(p)) },
    // Tableau arrière, gouvernail et sa barre.
    { name: 'transom1', size: [0.74, 0.16, 0.1], pivot: [0, 0.22, -1.06], paint: crossPlank },
    { name: 'transom2', size: [0.92, 0.16, 0.1], pivot: [0, 0.36, -1.1], paint: crossPlank },
    { name: 'transom3', size: [1.1, 0.15, 0.1], pivot: [0, 0.5, -1.13], paint: crossPlank },
    { name: 'rudder', size: [0.05, 0.56, 0.26], pivot: [0, 0.3, -1.3], paint: rudder },
    { name: 'tiller', size: [0.05, 0.05, 0.4], pivot: [0, 0.6, -1.12], center: [0, 0, 0.16], rot: [-0.15, 0, 0], paint: (p) => mul(rgb(0x5a3a22), 0.9 + 0.2 * vnoise(0, 0, p.mz * 20, 1231)) },
    // Intérieur : couples, plancher à lattes, bancs.
    ...BOAT_RIBS.flatMap((z, i) => [
      { name: `ribL${i}`, geo: 'rib', size: [0.05, 0.42, 0.06], pivot: [0.43, 0.37, z], paint: solid(inner) },
      { name: `ribR${i}`, geo: 'rib', size: [0.05, 0.42, 0.06], pivot: [-0.43, 0.37, z] },
    ]),
    { name: 'floor', size: [0.6, 0.03, 1.7], pivot: [0, 0.175, 0], paint: slats },
    { name: 'thwart', size: [1.02, 0.06, 0.3], pivot: [0, 0.42, -0.08], paint: thwart },
    { name: 'sternSeat', size: [0.96, 0.06, 0.34], pivot: [0, 0.42, -0.84], paint: thwart },
    { name: 'bowSeat', size: [0.86, 0.06, 0.2], pivot: [0, 0.44, 0.86], paint: thwart },
    // Dames de nage et avirons (la rame tourne autour de sa dame : voir Vehicle.render).
    { name: 'lockL', geo: 'lock', size: [0.06, 0.12, 0.06], pivot: [0.62, 0.68, 0.06], paint: ironPaint },
    { name: 'lockR', geo: 'lock', size: [0.06, 0.12, 0.06], pivot: [-0.62, 0.68, 0.06] },
    { name: 'oarL', geo: 'loomL', size: [1.75, 0.055, 0.055], pivot: [0.62, 0.68, 0.06], center: [0.45, 0, 0], rot: [0, 0.42, -0.36], paint: loom },
    { name: 'oarR', geo: 'loomR', size: [1.75, 0.055, 0.055], pivot: [-0.62, 0.68, 0.06], center: [-0.45, 0, 0], rot: [0, -0.42, 0.36], paint: loom },
    { name: 'bladeL', parent: 'oarL', geo: 'blade', size: [0.46, 0.18, 0.035], pivot: [1.3, 0, 0], center: [0.22, 0, 0], paint: blade },
    { name: 'bladeR', parent: 'oarR', geo: 'blade', size: [0.46, 0.18, 0.035], pivot: [-1.3, 0, 0], center: [-0.22, 0, 0] },
  ];
  return { kind: 'vehicle', density: 16, atlas: 256, parts };
}

/**
 * Wagonnet de mine : caisse de planches de chêne évasée vers le haut, cerclée de feuillards rivetés,
 * cornières et rebord en fer, châssis sur deux essieux, quatre roues à rayons et boudin (elles tournent),
 * tampons et maillons d'attelage, lanterne de mineur accrochée à l'avant.
 */
function wagonnet() {
  const oak = rgb(0x8a6a42), oakDk = rgb(0x5e4428), oakLt = rgb(0xa8845a), seam = rgb(0x3a2816);
  const iron = rgb(0x4e5158), ironDk = rgb(0x2e3036), ironHi = rgb(0x9a9ea8), rust = rgb(0x7a4a2a), rustLt = rgb(0x9a6034);
  const rusty = (p, c) => {
    const r = vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1241);
    return r > 0.8 ? rustLt : r > 0.7 ? rust : c;
  };
  // Planches horizontales (8 cm), joints sombres, veinage ; feuillards de fer rivetés à deux hauteurs.
  const BANDS = [0.47, 0.8];
  const wall = (p) => {
    const band = BANDS.find((y) => Math.abs(p.my - y) < 0.032);
    if (band !== undefined) {
      const along = p.face === 'px' || p.face === 'nx' ? p.mz : p.mx;
      const rivet = Math.abs(p.my - band) < 0.014 && Math.abs(((along + 1) % 0.16) - 0.08) < 0.016;
      return rivet ? ironHi : rusty(p, Math.abs(p.my - band) > 0.024 ? ironDk : iron);
    }
    const row = Math.floor(p.my / 0.08), f = p.my / 0.08 - row;
    if (f < 0.12) return seam;
    const along = p.face === 'px' || p.face === 'nx' ? p.mz : p.mx;
    const g = vnoise(along * 1.5 + row * 3, p.my * 30, row * 2.3, 1243);
    let c = g > 0.7 ? oakDk : g < 0.24 ? oakLt : oak;
    if (vnoise(along * 10, p.my * 10, row, 1245) > 0.9) c = seam; // nœud
    c = mul(c, 0.88 + 0.2 * hash(row, Math.floor((along + 2) / 0.7), 1, 1247));
    // Intérieur noirci par le minerai et la poussière.
    const inside = (p.face === 'px' && p.mx < 0) || (p.face === 'nx' && p.mx > 0) || (p.face === 'pz' && p.mz < 0) || (p.face === 'nz' && p.mz > 0);
    return inside ? mul(c, 0.62) : c;
  };
  const floor = (p) => (Math.abs(((p.mx + 1) % 0.14) - 0.07) > 0.062 ? seam : mul(oakDk, 0.75 + 0.2 * vnoise(p.mx * 4, 0, p.mz * 20, 1249)));
  const ironPaint = (p) => rusty(p, p.face === 'py' ? ironHi : p.face === 'ny' ? ironDk : iron);
  const rim = (p) => (p.face === 'py' ? (Math.abs(((p.mz + p.mx + 2) % 0.2) - 0.1) < 0.012 ? ironHi : mix(iron, ironHi, 0.4)) : rusty(p, iron));
  // Roue : bandage d'acier luisant, boudin, rayons, moyeu ; entre les rayons, l'ombre du châssis.
  const wheel = (p) => {
    if (p.face !== 'px' && p.face !== 'nx') return mix(ironHi, iron, 0.3 + 0.4 * vnoise(p.my * 30, p.mz * 30, 0, 1251));
    const r = Math.hypot(p.y, p.z), a = Math.atan2(p.y, p.z);
    if (r > 0.15) return ironHi;           // bandage
    if (r > 0.125) return iron;            // jante
    if (r < 0.035) return r < 0.018 ? ironHi : iron; // moyeu et écrou
    const spoke = Math.abs(((a / (Math.PI / 3)) % 1 + 1) % 1 - 0.5) > 0.36;
    return spoke ? rusty(p, mix(iron, ironHi, 0.25)) : ironDk;
  };
  const beam = (p) => rusty(p, p.face === 'py' ? mix(oak, oakDk, 0.4) : oakDk);
  const lantern = (p) => {
    if (Math.abs(p.y) > 0.055) return ironDk;           // chapeau et socle
    if (Math.abs(p.x) > 0.04 && Math.abs(p.z) > 0.04) return iron; // montants
    return [255, 196, 96, 1];                           // flamme derrière le verre
  };
  const parts = [
    // Châssis, essieux, roues.
    { name: 'beamL', geo: 'beam', size: [0.1, 0.1, 1.26], pivot: [0.3, 0.3, 0], paint: beam },
    { name: 'beamR', geo: 'beam', size: [0.1, 0.1, 1.26], pivot: [-0.3, 0.3, 0] },
    { name: 'axleF', geo: 'axle', size: [0.74, 0.05, 0.05], pivot: [0, 0.17, 0.37], paint: ironPaint },
    { name: 'axleB', geo: 'axle', size: [0.74, 0.05, 0.05], pivot: [0, 0.17, -0.37] },
    ...[['FL', 0.33, 0.37], ['FR', -0.33, 0.37], ['BL', 0.33, -0.37], ['BR', -0.33, -0.37]].flatMap(([k, x, z]) => [
      { name: `wheel${k}`, geo: 'wheel', size: [0.07, 0.34, 0.34], pivot: [x, 0.17, z], paint: wheel },
      { name: `wheel${k}2`, parent: `wheel${k}`, geo: 'wheel2', size: [0.07, 0.34, 0.34], pivot: [0, 0, 0], rot: [Math.PI / 4, 0, 0], paint: wheel },
    ]),
    // Caisse évasée : parois basses, puis parois hautes un peu plus larges.
    { name: 'floor', size: [0.84, 0.06, 1.12], pivot: [0, 0.38, 0], paint: floor },
    { name: 'sideL', geo: 'sideLow', size: [0.06, 0.3, 1.12], pivot: [0.42, 0.56, 0], paint: wall },
    { name: 'sideR', geo: 'sideLowR', size: [0.06, 0.3, 1.12], pivot: [-0.42, 0.56, 0], paint: wall },
    { name: 'front', geo: 'endLow', size: [0.78, 0.3, 0.06], pivot: [0, 0.56, 0.53], paint: wall },
    { name: 'back', geo: 'endLowB', size: [0.78, 0.3, 0.06], pivot: [0, 0.56, -0.53], paint: wall },
    { name: 'sideL2', geo: 'sideHigh', size: [0.06, 0.26, 1.26], pivot: [0.48, 0.84, 0], paint: wall },
    { name: 'sideR2', geo: 'sideHighR', size: [0.06, 0.26, 1.26], pivot: [-0.48, 0.84, 0], paint: wall },
    { name: 'front2', geo: 'endHigh', size: [0.9, 0.26, 0.06], pivot: [0, 0.84, 0.6], paint: wall },
    { name: 'back2', geo: 'endHighB', size: [0.9, 0.26, 0.06], pivot: [0, 0.84, -0.6], paint: wall },
    // Rebord et cornières de fer.
    { name: 'rimL', geo: 'rimS', size: [0.1, 0.05, 1.32], pivot: [0.48, 0.99, 0], paint: rim },
    { name: 'rimR', geo: 'rimS', size: [0.1, 0.05, 1.32], pivot: [-0.48, 0.99, 0] },
    { name: 'rimF', geo: 'rimE', size: [1.06, 0.05, 0.1], pivot: [0, 0.99, 0.6], paint: rim },
    { name: 'rimB', geo: 'rimE', size: [1.06, 0.05, 0.1], pivot: [0, 0.99, -0.6] },
    ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz], i) => (
      { name: `corner${i}`, geo: 'corner', size: [0.07, 0.6, 0.07], pivot: [sx * 0.49, 0.69, sz * 0.61], paint: ironPaint })),
    // Tampons, attelage, lanterne.
    { name: 'bufferF', geo: 'buffer', size: [0.72, 0.1, 0.08], pivot: [0, 0.3, 0.67], paint: beam },
    { name: 'bufferB', geo: 'buffer', size: [0.72, 0.1, 0.08], pivot: [0, 0.3, -0.67] },
    { name: 'linkF', geo: 'link', size: [0.06, 0.05, 0.14], pivot: [0, 0.3, 0.76], paint: ironPaint },
    { name: 'linkB', geo: 'link', size: [0.06, 0.05, 0.14], pivot: [0, 0.3, -0.76] },
    { name: 'hook', size: [0.03, 0.12, 0.03], pivot: [0.3, 1.04, 0.66], paint: () => ironDk },
    { name: 'lantern', size: [0.12, 0.16, 0.12], pivot: [0.3, 0.92, 0.7], paint: lantern },
  ];
  return { kind: 'vehicle', density: 16, atlas: 256, parts };
}

/**
 * Le joueur (vue à la 3e personne, aperçu de l'inventaire) : sweat à capuche sarcelle, jean, baskets
 * blanches. Design original, peint finement (32 pixels par bloc) : visage expressif (yeux à iris et
 * reflet, sourcils, nez, bouche), cheveux en volume avec mèche, oreilles, mains, coutures, poche
 * kangourou, cordons, poignets et bas côtelés, coutures du jean, semelles et lacets.
 * Peinture en coordonnées continues (p.x, p.y) : indépendante de la densité.
 */
function joueur() {
  const SKIN = rgb(0xe0ac84), SKIN_SH = rgb(0xc48e68), SKIN_HI = rgb(0xeec09a), BLUSH = rgb(0xe49a86);
  const HAIR = rgb(0x5a3822), HAIR_SH = rgb(0x3e2616), HAIR_HI = rgb(0x7a5034);
  const HOOD = rgb(0x2f9a92), HOOD_SH = rgb(0x237670), HOOD_DK = rgb(0x1a5a56), HOOD_HI = rgb(0x46b4aa);
  const RIB = rgb(0x267e78), CORD = rgb(0xf2efe6), ZIP = rgb(0xc9ccd0);
  const DENIM = rgb(0x34558a), DENIM_SH = rgb(0x263f68), DENIM_HI = rgb(0x5274a8), STITCH = rgb(0xd8a860);
  const SHOE = rgb(0xf4f4f0), SHOE_SH = rgb(0xd4d4d0), SOLE = rgb(0x4a4a52), ACCENT = rgb(0x2f9a92);
  const IRIS = rgb(0x4a7a3a), PUPIL = rgb(0x141414), WHITE = rgb(0xfbfbf6), BROW = rgb(0x3e2616), LIP = rgb(0xb8645a);
  const fine = (p, s) => hash(Math.round(p.mx * 32), Math.round(p.my * 32), Math.round(p.mz * 32), s);
  // Ombrage doux : plus sombre vers le bas d'une pièce et sur ses bords (occlusion ambiante peinte).
  const ao = (c, p, h, w) => {
    const k = 0.9 + 0.12 * Math.max(-1, Math.min(1, p.y / (h / 2)));
    const edge = w ? Math.min(1, (w / 2 - Math.abs(p.x)) / 0.03) : 1;
    return mul(c, k * (0.9 + 0.1 * edge));
  };
  const knit = (c, p) => (fine(p, 811) > 0.82 ? mul(c, 0.93) : fine(p, 813) < 0.08 ? mul(c, 1.06) : c);

  // --- Tête : visage peint sur la face avant (x vers la gauche du personnage, y vers le haut).
  const headPaint = (p) => {
    const { x, y } = p;
    if (p.face === 'pz') {
      const ax = Math.abs(x);
      // Yeux : blanc, iris, pupille, reflet ; paupière supérieure plus sombre.
      if (ax > 0.045 && ax < 0.135 && y > -0.035 && y < 0.035) {
        if (y > 0.02) return SKIN_SH;
        const cx = x > 0 ? 0.088 : -0.088;
        const d = Math.abs(x - cx);
        if (d < 0.032) {
          if (d < 0.012 && y > -0.012) return PUPIL;
          if (Math.abs(x - cx - 0.016) < 0.01 && y > 0.004) return [255, 255, 255];
          return y < -0.015 ? mul(IRIS, 0.8) : IRIS;
        }
        return WHITE;
      }
      // Sourcils.
      if (ax > 0.04 && ax < 0.15 && y > 0.06 && y < 0.09 - (ax - 0.04) * 0.15) return BROW;
      // Nez : arête claire, narines.
      if (ax < 0.025 && y < -0.04 && y > -0.1) return y < -0.085 ? SKIN_SH : SKIN_HI;
      // Bouche : lèvres et coin des lèvres.
      if (ax < 0.07 && y < -0.13 && y > -0.165) return ax > 0.055 ? SKIN_SH : y > -0.148 ? mul(LIP, 0.8) : LIP;
      // Joues.
      if (ax > 0.1 && ax < 0.17 && y < -0.06 && y > -0.12) return mix(SKIN, BLUSH, 0.35);
      // Mâchoire ombrée.
      if (y < -0.19) return SKIN_SH;
      return y > 0.16 ? HAIR : SKIN;
    }
    // Côtés et arrière : cheveux en haut et à l'arrière, tempes, peau en bas.
    if (p.face === 'py') return HAIR;
    if (p.face === 'ny') return SKIN_SH;
    if (p.face === 'nz') return y > -0.17 ? (fine(p, 821) > 0.7 ? HAIR_SH : HAIR) : SKIN_SH;
    // Côtés : patte devant l'oreille.
    const front = p.face === 'px' ? -p.z : p.z; // −1 arrière … +1 avant (approx.)
    if (y > 0.1 || (front < 0.05 && y > -0.12) || (front < 0.12 && y > 0.02)) return fine(p, 823) > 0.75 ? HAIR_SH : HAIR;
    return SKIN;
  };
  const hairPaint = (p) => {
    const strand = Math.round((p.face === 'px' || p.face === 'nx' ? p.mz : p.mx) * 40);
    const c = strand % 3 === 0 ? HAIR_SH : strand % 5 === 0 ? HAIR_HI : HAIR;
    return p.face === 'ny' ? HAIR_SH : c;
  };

  // --- Sweat à capuche.
  const torsoPaint = (p) => {
    const { x, y } = p;
    let c = knit(HOOD, p);
    if (y < -0.25) c = Math.round(p.mx * 40) % 2 === 0 ? RIB : mul(RIB, 0.88);                  // bas côtelé
    if (p.face === 'pz') {
      const ax = Math.abs(x);
      if (ax < 0.012 && y > -0.25) return ZIP;                                                    // fermeture éclair
      if (ax < 0.025 && y > 0.25) return ZIP;                                                     // tirette
      if (ax > 0.05 && ax < 0.07 && y > 0.12 && y < 0.3) return CORD;                             // cordons
      if (ax > 0.045 && ax < 0.075 && y > 0.09 && y < 0.12) return mul(CORD, 0.9);                // embouts
      if (ax < 0.21 && y < -0.08 && y > -0.24) {                                                  // poche kangourou
        if (y > -0.1 || ax > 0.19) return HOOD_DK;
        c = mul(c, 0.94);
      }
      if (y > 0.29) return HOOD_SH;                                                               // encolure
    }
    if (p.face === 'nz' && Math.abs(x) < 0.006) return HOOD_SH;                                  // couture du dos
    if ((p.face === 'px' || p.face === 'nx') && Math.abs(p.z) < 0.006) return HOOD_SH;           // coutures latérales
    if (p.face === 'py') return HOOD_SH;
    return ao(c, p, 0.66, 0.52);
  };
  const hoodPaint = (p) => {
    if (p.face === 'py') return HOOD_DK;                                   // ouverture de la capuche
    if (p.face === 'nz') return Math.abs(p.x) < 0.006 ? HOOD_DK : p.y < -0.06 ? HOOD_SH : knit(HOOD, p);
    return HOOD_SH;
  };
  const armPaint = (p) => {
    const { y } = p;
    if (y < -0.5) return Math.round(p.my * 60) % 2 === 0 ? RIB : mul(RIB, 0.88);                // poignet côtelé
    if (Math.abs(y - 0.24) < 0.01 && p.face !== 'py') return HOOD_SH;                             // couture d'épaule
    let c = knit(HOOD, p);
    if (p.face === 'py') c = HOOD_HI;
    return mul(c, 0.92 + 0.1 * Math.max(-1, Math.min(1, (y + 0.3) / 0.4)));
  };
  const handPaint = (p) => {
    if (p.face === 'ny') return SKIN_SH;
    if (p.face === 'pz' && Math.round((p.x + 0.08) * 40) % 3 === 0 && p.y < 0) return SKIN_SH; // doigts
    return p.y > 0.04 ? SKIN : mix(SKIN, SKIN_SH, 0.2);
  };

  // --- Jean et baskets.
  const legPaint = (p) => {
    const { y } = p;
    // Toile sergée : fines diagonales, quelques fils clairs.
    const twill = (Math.round(p.my * 32) + Math.round((p.face === 'px' || p.face === 'nx' ? p.mz : p.mx) * 32)) % 4 === 0;
    let c = twill ? mul(DENIM, 0.94) : fine(p, 833) < 0.06 ? DENIM_HI : DENIM;
    if ((p.face === 'px' || p.face === 'nx') && Math.abs(p.z) < 0.008) return STITCH;            // couture latérale
    if (p.face === 'pz' && Math.abs(y + 0.36) < 0.05) c = mix(c, DENIM_HI, 0.35);                // genou délavé
    if (p.face === 'pz' && Math.abs(y + 0.3) < 0.012) c = DENIM_SH;                              // pli du genou
    if (y > 0.3) c = mul(c, 0.85);                                                               // sous le sweat
    if (y < -0.56) c = Math.abs(y + 0.58) < 0.01 ? STITCH : mul(c, 0.9);                         // ourlet
    return mul(c, 0.94 + 0.06 * Math.max(-1, Math.min(1, (y + 0.37) / 0.37)));
  };
  const shoePaint = (p) => {
    const { x, y, z } = p;
    if (y < -0.035) return p.face === 'ny' ? mul(SOLE, 0.8) : SOLE;                              // semelle
    if (y < -0.02) return SHOE_SH;
    if (p.face === 'py' && z > -0.02 && Math.abs(x) < 0.06) return Math.round(z * 60) % 2 === 0 ? SOLE : SHOE; // lacets
    if ((p.face === 'px' || p.face === 'nx') && Math.abs(y - (z * 0.4)) < 0.012 && z < 0.08) return ACCENT;   // bande latérale
    if (p.face === 'nz') return ACCENT;                                                           // talon
    return p.face === 'pz' ? SHOE_SH : SHOE;
  };

  const parts = [
    { name: 'legL', geo: 'leg', size: [0.22, 0.74, 0.24], pivot: [0.118, 0.78, 0], center: [0, -0.37, 0], paint: legPaint },
    { name: 'legR', geo: 'leg', size: [0.22, 0.74, 0.24], pivot: [-0.118, 0.78, 0], center: [0, -0.37, 0] },
    { name: 'shoeL', parent: 'legL', geo: 'shoe', size: [0.24, 0.12, 0.33], pivot: [0, -0.72, 0.04], paint: shoePaint },
    { name: 'shoeR', parent: 'legR', geo: 'shoe', size: [0.24, 0.12, 0.33], pivot: [0, -0.72, 0.04] },
    { name: 'torso', size: [0.52, 0.66, 0.28], pivot: [0, 0.76, 0], center: [0, 0.33, 0], paint: torsoPaint },
    { name: 'hood', parent: 'torso', size: [0.4, 0.17, 0.07], pivot: [0, 0.56, -0.17], paint: hoodPaint },
    { name: 'head', size: [0.46, 0.46, 0.44], pivot: [0, 1.42, 0], center: [0, 0.23, 0], paint: headPaint },
    { name: 'hair', parent: 'head', size: [0.5, 0.13, 0.48], pivot: [0, 0.43, -0.01], paint: hairPaint },
    { name: 'hairBack', parent: 'head', size: [0.5, 0.26, 0.05], pivot: [0, 0.29, -0.235], paint: hairPaint },
    { name: 'fringe', parent: 'head', size: [0.4, 0.07, 0.05], pivot: [0.04, 0.38, 0.235], rot: [0, 0, -0.12], paint: hairPaint },
    { name: 'earL', parent: 'head', geo: 'ear', size: [0.04, 0.1, 0.07], pivot: [0.245, 0.22, 0], paint: (p) => (p.face === 'px' && Math.abs(p.y) < 0.025 && Math.abs(p.z) < 0.015 ? SKIN_SH : SKIN) },
    { name: 'earR', parent: 'head', geo: 'ear', size: [0.04, 0.1, 0.07], pivot: [-0.245, 0.22, 0] },
    { name: 'nose', parent: 'head', size: [0.06, 0.07, 0.04], pivot: [0, 0.16, 0.235], paint: (p) => (p.face === 'ny' ? SKIN_SH : p.face === 'pz' ? SKIN_HI : SKIN) },
    { name: 'armL', geo: 'arm', size: [0.16, 0.6, 0.2], pivot: [0.34, 1.36, 0], center: [0, -0.24, 0], paint: armPaint },
    { name: 'armR', geo: 'arm', size: [0.16, 0.6, 0.2], pivot: [-0.34, 1.36, 0], center: [0, -0.24, 0] },
    { name: 'handL', parent: 'armL', geo: 'hand', size: [0.15, 0.12, 0.18], pivot: [0, -0.6, 0], paint: handPaint },
    { name: 'handR', parent: 'armR', geo: 'hand', size: [0.15, 0.12, 0.18], pivot: [0, -0.6, 0] },
  ];
  return { kind: 'player', density: 32, atlas: 256, legSwing: 0.62, parts };
}

// --- Lot 6a : mule, ocelot, poissons, calmar luisant, têtard ------------------------------------

/**
 * Mule : gabarit du cheval, longues oreilles de l'âne. Robe bai brun, ventre et mufle farineux, raie de mulet
 * sombre le long du dos, crinière courte et dressée, queue à toupet.
 */
function mule() {
  const coat = rgb(0x4e3322), belly = rgb(0x9a7a58), dark = rgb(0x22170f), mealy = rgb(0xc0a482), hoof = rgb(0x1e1814);
  const fur = (p) => {
    if (p.face === 'py' && Math.abs(p.mx) < 0.035) return dark;
    const base = p.face !== 'py' && p.my < 0.92 ? mix(coat, belly, 0.45) : coat;
    return vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1201) > 0.7 ? mul(base, 0.9) : base;
  };
  return quadAnimal({
    bodyY: 1.04, body: [0.48, 0.48, 1.02], head: [0.23, 0.25, 0.48], headAt: [1.52, 0.62], headRot: [0.55, 0, 0],
    ear: [0.07, 0.25, 0.05], earTilt: 0.2, earPaint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.015 ? mealy : p.y > 0.09 ? dark : coat),
    leg: [0.13, 0.8], legX: 0.15, legZ: 0.37, legSwing: 0.55, coat: fur, eyeRow: 2,
    headPaint: (p) => (p.z > 0.3 || (p.face === 'pz') ? mealy : p.face === 'ny' ? mix(coat, mealy, 0.5) : coat),
    legPaint: (p) => (p.y < -0.72 ? hoof : p.y < -0.5 ? mul(coat, 0.72) : fur(p)),
    tail: [0.08, 0.56, 0.08], tailRot: 0.3, tailPaint: (p) => (p.y < -0.3 ? dark : coat),
    extras: [
      { name: 'neck', parent: 'body', size: [0.2, 0.48, 0.25], pivot: [0, 0.17, 0.43], center: [0, 0.19, 0], rot: [0.6, 0, 0], paint: fur },
      { name: 'mane', parent: 'neck', size: [0.05, 0.46, 0.07], pivot: [0, 0.21, -0.14], paint: (p) => (hash(p.i, p.j, 0, 1203) > 0.7 ? mul(dark, 1.5) : dark) },
    ],
  });
}

/**
 * Ocelot : fauve de la jungle. Robe fauve semée de rosettes (anneau sombre, cœur ocre), ventre crème, front
 * rayé, larmes noires sous les yeux verts, oreilles noires à tache blanche, queue annelée au bout noir.
 */
function ocelot() {
  const tan = rgb(0xdcae5e), cream = rgb(0xf4e6c4), ring = rgb(0x34220f), core = rgb(0xb07a38), pink = rgb(0xc8766e);
  const coat = (p) => {
    if (p.face === 'ny' || (p.face !== 'py' && p.my < 0.27)) return cream;
    const v = vnoise(p.mx * 26 + 5, p.my * 26, p.mz * 26, 991);
    if (v > 0.73) return core;
    if (v > 0.62) return ring;
    return p.face !== 'py' && p.my < 0.31 ? mix(tan, cream, 0.5) : tan;
  };
  const head = (p) => {
    if (p.face === 'py' && Math.abs(p.mx) < 0.06 && Math.round(Math.abs(p.mx) * 70) % 2 === 0) return ring; // front rayé
    if (p.face === 'pz') {
      const side = Math.abs(p.x);
      if (p.j >= 2 && p.j <= 4 && side > 0.04 && side < 0.07) return ring;  // larmes noires sous les yeux
      if (p.j >= p.H - 2) return cream;
    }
    if (p.face === 'ny') return cream;
    return coat(p);
  };
  return quadAnimal({
    density: 32, bodyY: 0.35, body: [0.24, 0.23, 0.6], head: [0.22, 0.2, 0.2], headAt: [0.47, 0.28],
    ear: [0.06, 0.07, 0.03], earTilt: 0.12, eye: rgb(0x8ad04a),
    earPaint: (p) => (p.face === 'nz' ? (Math.abs(p.x) < 0.012 && Math.abs(p.y) < 0.02 ? cream : ring) : tan),
    leg: [0.075, 0.25], legX: 0.075, legZ: 0.21, coat, headPaint: head,
    legPaint: (p) => (p.y < -0.21 ? cream : coat(p)),
    snout: [0.1, 0.06, 0.04], snoutPaint: (p) => (p.face === 'pz' && p.j === 0 && Math.abs(p.x) < 0.02 ? pink : cream),
    tail: [0.05, 0.44, 0.05], tailRot: -0.85, tailY: 0.41,
    tailPaint: (p) => (p.y < -0.36 ? ring : Math.floor((p.y + 1) * 22) % 3 === 0 ? ring : tan),
  });
}

/** Œil de poisson sur les flancs : pupille noire, reflet, iris (couleur `iris`). Coordonnées du modèle. */
function fishEye(p, ey, ez, r, iris = [216, 180, 60]) {
  if (p.face !== 'px' && p.face !== 'nx') return null;
  const d = Math.hypot(p.my - ey, p.mz - ez);
  if (d > r) return null;
  if (d > r * 0.62) return iris;
  return p.my > ey && p.mz > ez ? [240, 240, 236] : [10, 10, 12];
}

/**
 * Poisson générique : corps, museau, queue, dorsale, pectorales. `paint(p, t, v)` reçoit la position le long
 * du corps (t : 0 à la queue, 1 au museau) et dans la hauteur (v : 0 au ventre, 1 au dos).
 */
function fishModel(o) {
  const [w, h, d] = o.body, y0 = o.y ?? 0.15;
  const sn = o.snout ?? [w * 0.8, h * 0.72, 0.07];
  const zBack = -d / 2, zFront = d / 2 + sn[2];
  const ey = y0 + h * (o.eyeV ?? 0.16), ez = zFront - (o.eyeBack ?? 0.07);
  const body = (p) => {
    const t = (p.mz - zBack) / (zFront - zBack), v = (p.my - (y0 - h / 2)) / h;
    return fishEye(p, ey, ez, o.eyeR ?? 0.032, o.iris) ?? o.paint(p, t, v);
  };
  const fin = o.fin ?? body;
  const [tw, th, td] = o.tail ?? [0.02, h, 0.15];
  const parts = [
    { name: 'body', size: o.body, pivot: [0, y0, 0], paint: body },
    { name: 'snout', size: sn, pivot: [0, y0 + (o.snoutY ?? -h * 0.06), d / 2 + sn[2] / 2], paint: body },
    { name: 'tail', size: [tw, th, td], pivot: [0, y0, -d / 2], center: [0, 0, -td / 2], paint: o.tailPaint ?? fin },
    { name: 'dorsal', size: o.dorsal ?? [0.02, 0.08, d * 0.5], pivot: [0, y0 + h / 2 + (o.dorsal?.[1] ?? 0.08) / 2 - 0.01, o.dorsalZ ?? -0.02], paint: o.dorsalPaint ?? fin },
    { name: 'finL', geo: 'fin', size: [0.08, 0.02, 0.06], pivot: [w / 2, y0 - h * 0.25, d * 0.2], center: [0.04, 0, 0], paint: o.pectoral ?? fin },
    { name: 'finR', geo: 'fin', size: [0.08, 0.02, 0.06], pivot: [-w / 2, y0 - h * 0.25, d * 0.2], center: [-0.04, 0, 0] },
  ];
  if (o.anal) parts.push({ name: 'anal', size: o.anal, pivot: [0, y0 - h / 2 - o.anal[1] / 2 + 0.01, -d * 0.15], paint: o.dorsalPaint ?? fin });
  parts.push(...(o.extras ?? []));
  return { kind: 'fish', density: o.density ?? 40, parts };
}

/**
 * Saumon : dos vert olive moucheté de noir, flancs argentés lavés de rose avec une bande rouge de frai,
 * ventre nacré, mâchoire inférieure en crochet, adipeuse, queue sombre tachetée.
 */
function saumon() {
  const back = rgb(0x45574a), spot = rgb(0x16181a), silver = rgb(0xc8c4bc), pinkish = rgb(0xd08a84), red = rgb(0xb84038), belly = rgb(0xf0ece4);
  const paint = (p, t, v) => {
    if (p.face === 'ny' || v < 0.28) return belly;
    const speck = hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1301) > 0.8;
    if (v > 0.68 || p.face === 'py') return speck ? spot : back;
    if (t > 0.86) return v > 0.5 ? mul(back, 1.1) : silver;                           // tête argentée
    if (v > 0.46 && v < 0.6) return mix(red, pinkish, hash(p.i, p.j, 0, 1302) * 0.4);  // bande de frai
    return speck && v > 0.55 ? spot : mix(silver, pinkish, (v - 0.28) * 1.6);
  };
  const fin = (p) => (hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1303) > 0.8 ? spot : rgb(0x3a4238));
  return fishModel({
    body: [0.16, 0.24, 0.5], snout: [0.12, 0.16, 0.09], snoutY: -0.03, paint, fin, eyeR: 0.026, eyeBack: 0.06,
    tail: [0.02, 0.26, 0.16], dorsal: [0.02, 0.09, 0.12], dorsalZ: 0.04, iris: [190, 170, 120],
    extras: [
      { name: 'kype', parent: 'snout', size: [0.09, 0.04, 0.05], pivot: [0, -0.075, 0.035], rot: [-0.5, 0, 0], paint: () => mul(silver, 0.85) },
      { name: 'adipose', size: [0.02, 0.04, 0.04], pivot: [0, 0.29, -0.18], paint: fin },
    ],
  });
}

/** Les huit poissons des récifs : { corps, motif, nageoires, queue, dorsale }. */
const REEF = {
  // Poisson-clown : orange, trois bandes blanches cernées de noir, nageoires liserées.
  clown: {
    body: [0.11, 0.17, 0.27],
    paint: (p, t) => {
      const orange = rgb(0xf06a18);
      for (const c of [0.84, 0.5, 0.1]) {
        const dz = Math.abs(t - c);
        if (dz < 0.055) return rgb(0xf8f6f0);
        if (dz < 0.08) return rgb(0x141214);
      }
      return p.face === 'ny' ? mul(orange, 1.08) : orange;
    },
    fin: (p) => (p.face === 'pz' || p.face === 'nz' || Math.abs(p.y) > 0.03 ? rgb(0x141214) : rgb(0xf06a18)),
    tailPaint: (p) => (p.z < -0.11 ? rgb(0xf8f6f0) : p.z < -0.09 ? rgb(0x141214) : rgb(0xf06a18)),
  },
  // Chirurgien bleu : bleu roi, grande « palette » noire sur le flanc, queue jaune vif.
  chirurgien: {
    body: [0.08, 0.22, 0.3], dorsal: [0.02, 0.05, 0.26],
    paint: (p, t, v) => {
      const blue = rgb(0x1f50d0), black = rgb(0x10121c);
      if (p.face === 'px' || p.face === 'nx') {
        const inLoop = v > 0.58 && v < 0.76 && t > 0.36 && t < 0.62;
        if (inLoop) return blue;
        if ((v > 0.5 && v < 0.84 && t > 0.24 && t < 0.86) || (v > 0.3 && v < 0.52 && t > 0.08 && t < 0.3)) return black;
      }
      return t > 0.97 ? rgb(0x0e1830) : blue;
    },
    fin: (p) => (Math.abs(p.y) > 0.015 ? rgb(0x10121c) : rgb(0x2a6ae8)),
    tailPaint: (p) => (Math.abs(p.y) > 0.1 ? rgb(0x10121c) : rgb(0xf4d018)),
  },
  // Poisson-papillon : blanc nacré, arrière jaune, bande noire sur l'œil, ocelle noir près de la queue.
  papillon: {
    body: [0.06, 0.26, 0.26], dorsal: [0.02, 0.06, 0.22], anal: [0.02, 0.05, 0.12], eyeV: 0.1,
    paint: (p, t, v) => {
      const white = rgb(0xf6f2e2), yellow = rgb(0xf2c820), black = rgb(0x121214);
      if (t > 0.74 && t < 0.84) return black;
      if (Math.hypot(t - 0.24, v - 0.7) < 0.08) return Math.hypot(t - 0.24, v - 0.7) < 0.055 ? black : white;
      if (t < 0.42 || v > 0.86) return yellow;
      return (Math.round((p.mz * 1.0 + p.my * 0.8) * 60) % 4 === 0) ? rgb(0xd8d4c4) : white;   // fines chevrons
    },
    fin: () => rgb(0xf2c820),
    tailPaint: (p) => (p.z < -0.1 ? rgb(0xf6f2e2) : rgb(0xf2c820)),
  },
  // Demoiselle : bleu électrique pailleté, ventre et queue jaune citron.
  demoiselle: {
    body: [0.08, 0.17, 0.24],
    paint: (p, t, v) => {
      if (v < 0.38 || p.face === 'ny') return rgb(0xf8d820);
      return hash(p.i, p.j, p.face.length, 1311) > 0.9 ? rgb(0x7ac8ff) : rgb(0x1670ea);
    },
    fin: (p) => (p.my < 0.1 ? rgb(0xf8d820) : rgb(0x1670ea)),
    tailPaint: () => rgb(0xf8d820),
  },
  // Mandarin : orange marbré de volutes bleu turquoise cernées de sombre.
  mandarin: {
    body: [0.1, 0.15, 0.26],
    paint: (p) => {
      const s = Math.sin(p.mz * 70 + Math.sin(p.my * 55 + p.mx * 30) * 2.2);
      if (Math.abs(s) < 0.18) return rgb(0x18283a);
      return s > 0 ? rgb(0x1a90c8) : rgb(0xe8681e);
    },
    fin: (p) => (Math.round((p.my + p.mz) * 50) % 3 === 0 ? rgb(0xe8681e) : rgb(0x1a90c8)),
  },
  // Poisson-ange empereur : haut et plat, bleu nuit rayé de jaune, masque noir sur l'œil, queue jaune.
  ange: {
    body: [0.06, 0.3, 0.26], dorsal: [0.02, 0.06, 0.24], anal: [0.02, 0.06, 0.16], eyeV: 0.15,
    paint: (p, t, v) => {
      if (t > 0.78 && t < 0.88 && v > 0.45) return rgb(0x0e0e1a);
      if (t > 0.88) return v < 0.3 ? rgb(0xf4f2ea) : rgb(0x2a3a9a);
      const f = ((p.my * 1.0 + p.mz * 0.35) * 26) % 1;
      return f < 0.42 ? rgb(0xf2d030) : rgb(0x1a2a92);
    },
    fin: () => rgb(0x1a2a92),
    tailPaint: () => rgb(0xf2d030),
  },
  // Idole des Maures : grandes bandes noires sur blanc et jaune, long fanion blanc, museau orangé.
  idole: {
    body: [0.05, 0.3, 0.24], dorsal: [0.02, 0.07, 0.12], dorsalZ: 0.04, anal: [0.02, 0.07, 0.12], eyeV: 0.12,
    paint: (p, t, v) => {
      if ((t > 0.58 && t < 0.76) || (t > 0.16 && t < 0.34)) return rgb(0x121214);
      if (t > 0.92) return v < 0.6 ? rgb(0xe8782a) : rgb(0xf4f0e2);
      return v > 0.55 && t < 0.58 ? rgb(0xf2d040) : rgb(0xf4f0e2);
    },
    fin: () => rgb(0x121214),
    tailPaint: (p) => (p.z < -0.09 ? rgb(0xf4f0e2) : rgb(0x121214)),
    extras: [{ name: 'banner', parent: 'dorsal', size: [0.012, 0.24, 0.03], pivot: [0, 0.14, -0.04], center: [0, 0, -0.01], rot: [-0.6, 0, 0], paint: () => rgb(0xf6f4ec) }],
  },
  // Poisson-perroquet : turquoise aux écailles bordées de rose, bec nacré.
  perroquet: {
    body: [0.11, 0.2, 0.3], snout: [0.09, 0.12, 0.06],
    paint: (p, t, v) => {
      if (t > 0.9) return p.my < 0.13 ? rgb(0xe0f4ec) : rgb(0x2aa890);
      const gi = Math.floor(p.mz * 40), gj = Math.floor(p.my * 40 + (gi % 2) * 0.5);
      const edge = (p.mz * 40 - gi) < 0.34 || (p.my * 40 + (gi % 2) * 0.5 - gj) < 0.34;
      if (v < 0.25) return edge ? rgb(0xf0a0c0) : rgb(0x8ad8c8);
      return edge ? rgb(0xe878a8) : rgb(0x2ab8a0);
    },
    fin: (p) => (Math.abs(p.y) > 0.02 ? rgb(0x3a7ad8) : rgb(0xe878a8)),
    tailPaint: (p) => (Math.abs(p.y) > 0.08 ? rgb(0x3a7ad8) : rgb(0xe878a8)),
  },
};

function poisson_tropical(key = 'clown') {
  const r = REEF[key] ?? REEF.clown;
  return fishModel({ ...r, y: 0.16, eyeR: 0.026, eyeBack: 0.05, iris: [230, 200, 80] });
}

/**
 * Poisson-globe. Dégonflé : petit, jaune sable taché de brun sur le dos, ventre blanc, gros yeux cerclés d'or.
 * Gonflé (`gonfle`) : une boule d'eau tendue, peau plus pâle, hérissée d'épines à pointe sombre.
 */
function poisson_globe(key = '') {
  const puffed = key === 'gonfle';
  const top = rgb(puffed ? 0xe8cf72 : 0xd8b84a), blot = rgb(0x6e4e22), belly = rgb(0xf6f2e4);
  const paint = (p, t, v) => {
    if (v < (puffed ? 0.42 : 0.36) || p.face === 'ny') return belly;
    const n = vnoise(p.mx * (puffed ? 18 : 30), p.my * (puffed ? 18 : 30), p.mz * (puffed ? 18 : 30), 1321);
    if (n > 0.68) return blot;
    return v < 0.48 ? mix(top, belly, 0.5) : top;
  };
  const fin = () => rgb(0xe0c060);
  const body = puffed ? [0.46, 0.44, 0.46] : [0.22, 0.2, 0.28];
  const y0 = puffed ? 0.24 : 0.14;
  const extras = [];
  if (puffed) {
    const spine = (p) => (p.y > 0.02 ? rgb(0x3a2a14) : rgb(0xf0e6c0));
    let k = 0;
    const add = (x, y, z, rx, rz) => extras.push({ name: `spine${k}`, geo: 'spine', size: [0.035, 0.07, 0.035], pivot: [x, y, z], center: [0, 0.035, 0], rot: [rx, 0, rz], ...(k++ === 0 ? { paint: spine } : {}) });
    for (const sx of [-0.12, 0.12]) for (const sz of [-0.12, 0.12]) add(sx, y0 + 0.22, sz, 0, 0);            // dessus
    for (const sx of [-0.12, 0.12]) for (const sz of [-0.12, 0.12]) add(sx, y0 - 0.22, sz, Math.PI, 0);      // dessous
    for (const s of [-1, 1]) for (const sy of [-0.1, 0.1]) for (const sz of [-0.12, 0.12]) add(s * 0.23, y0 + sy, sz, 0, -s * Math.PI / 2); // flancs
    for (const sy of [-0.1, 0.12]) for (const sx of [-0.12, 0.12]) add(sx, y0 + sy, -0.23, -Math.PI / 2, 0); // arrière
    add(0.13, y0 + 0.14, 0.23, Math.PI / 2, 0); add(-0.13, y0 + 0.14, 0.23, Math.PI / 2, 0);
  }
  return fishModel({
    body, y: y0, snout: puffed ? [0.16, 0.12, 0.04] : [0.12, 0.1, 0.05], snoutY: puffed ? -0.08 : -0.02, paint, fin,
    eyeR: puffed ? 0.05 : 0.035, eyeV: puffed ? 0.2 : 0.18, eyeBack: puffed ? 0.1 : 0.06, iris: [226, 182, 40],
    tail: [0.02, puffed ? 0.14 : 0.12, 0.08], dorsal: [0.02, 0.05, 0.06], dorsalZ: -0.08, extras,
    density: puffed ? 32 : 40,
  });
}

/**
 * Calmar luisant : manteau bleu canard profond, taches et anneaux qui brillent d'un vert d'eau (pixels
 * lumineux), grands yeux luisants, ventouses et pointes des tentacules lumineuses.
 */
function calmar_luisant() {
  const mantle = rgb(0x0f4652), deep = rgb(0x0a2e38), lit = [96, 255, 226, 1], soft = [52, 196, 190, 1];
  const skin = (p) => {
    const v = vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1331);
    if (v > 0.72) return lit;
    if (v > 0.66) return soft;
    if (Math.abs(((p.my * 9) % 1) - 0.5) < 0.05 && hash(p.i, 0, 0, 1332) > 0.4) return soft; // anneaux de lumière
    return v < 0.35 ? deep : mantle;
  };
  const parts = [
    {
      name: 'body', size: [0.5, 0.52, 0.5], pivot: [0, 0.46, 0],
      paint: (p) => {
        if ((p.face === 'px' || p.face === 'nx') && p.j >= 4 && p.j <= 5 && p.z > 0.05 && p.z < 0.16) {
          return p.j === 5 ? [20, 60, 60, 1] : [200, 255, 240, 1];
        }
        return skin(p);
      },
    },
  ];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const part = { name: `t${k}`, geo: 'tentacle', size: [0.08, 0.44, 0.08], pivot: [Math.sin(a) * 0.17, 0.22, Math.cos(a) * 0.17], center: [0, -0.22, 0], rot: [0.25, a + Math.PI, 0] };
    if (k === 0) {
      part.paint = (p) => {
        if (p.y < -0.17) return lit;                                          // pointes lumineuses
        if (p.face === 'pz' && p.j % 3 === 1) return soft;                    // ventouses
        return p.y < -0.1 ? mix(mantle, rgb(0x2a8a8a), 0.4) : mantle;
      };
    }
    parts.push(part);
  }
  return { kind: 'squid', density: 20, parts };
}

/**
 * Têtard : tête ronde brun olive pailletée d'or, ventre plus clair, petits yeux sur le dessus, longue queue
 * aplatie aux bords translucides, et les deux bourgeons des pattes arrière.
 */
function tetard() {
  const skin = rgb(0x3e3424), fleck = rgb(0x9a8a4a), belly = rgb(0x6a5a3a), tail = rgb(0x5e5038), edge = rgb(0x9c9070);
  const body = (p) => {
    if ((p.face === 'px' || p.face === 'nx') && p.my > 0.1 && Math.abs(p.mz - 0.05) < 0.02) return p.my > 0.115 ? [12, 10, 8] : rgb(0xc8a440);
    if (p.face === 'ny' || p.my < 0.05) return belly;
    return hash(p.i, p.j, p.face.length, 1341) > 0.86 ? fleck : skin;
  };
  return {
    kind: 'fish', density: 48,
    parts: [
      { name: 'body', size: [0.15, 0.12, 0.17], pivot: [0, 0.08, 0.03], paint: body },
      { name: 'snout', size: [0.11, 0.08, 0.04], pivot: [0, 0.07, 0.13], paint: body },
      { name: 'tail', size: [0.02, 0.1, 0.24], pivot: [0, 0.08, -0.05], center: [0, 0, -0.12], paint: (p) => (Math.abs(p.y) > 0.03 ? edge : tail) },
      { name: 'finL', geo: 'fin', size: [0.04, 0.02, 0.04], pivot: [0.06, 0.03, -0.04], center: [0.02, 0, 0], paint: () => belly },
      { name: 'finR', geo: 'fin', size: [0.04, 0.02, 0.04], pivot: [-0.06, 0.03, -0.04], center: [-0.02, 0, 0] },
    ],
  };
}

// --- Lot 6b : morts-vivants et variantes ---------------------------------------------------------------

/** Repeint toutes les pièces, pixels lumineux compris : fn(couleur, pixel, nom de la pièce). */
function retintAll(def, fn) {
  for (const part of def.parts) {
    if (!part.paint) continue;
    const base = part.paint, name = part.name;
    part.paint = (p) => fn(base(p), p, name);
  }
  return def;
}

/** Cheval zombie : robe verdâtre marbrée de pourriture, plaie au flanc qui laisse voir les côtes, mâchoire à nu. */
function cheval_zombie() {
  const hide = rgb(0x5f7a50), hideDark = rgb(0x405636), pale = rgb(0x8aa27a), raw = rgb(0x7e3a32);
  const bone = rgb(0xdcd2b4), hollow = rgb(0x261e1a), mane = rgb(0x262c20);
  const rot = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 1201);
    if (n > 0.72) return hideDark;
    if (n < 0.26) return pale;
    return hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1202) > 0.9 ? mul(hide, 0.85) : hide;
  };
  const teeth = (p) => (Math.round(p.x * 40) % 2 ? bone : mul(bone, 0.8));
  return retintAll(cheval('bai'), (c, p, name) => {
    if (name === 'body' && (p.face === 'px' || p.face === 'nx')) {
      // Plaie au flanc : bord à vif, côtes blanches sur le creux sombre du ventre.
      const w = vnoise(p.mx * 4, p.my * 4, p.mz * 4, 1203) + (0.22 - Math.abs(p.mz - 0.08)) * 0.9;
      if (p.my > 0.98 && p.my < 1.3 && w > 0.62) {
        if (w < 0.7) return raw;
        return (Math.round(p.mz * 20) % 2 === 0) ? bone : hollow;
      }
    }
    if (/^(mane|tail|forelock)/.test(name)) return hash(p.i, p.j, p.face.charCodeAt(1), 1205) > 0.55 ? mul(mane, 0.6) : mane; // crins éteints
    if (name.startsWith('hoof')) return mul(rgb(0x23201c), 0.9 + hash(p.i, 0, 0, 1206) * 0.2);                                  // sabots
    if (name.startsWith('shin') && p.face === 'pz' && vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1207) > 0.58) return bone;          // canon à nu
    if (name === 'head') {
      if (horseEye(p) && horseEye(p) !== 'lid') return [196, 224, 110, 1];                                                     // yeux vitreux
      if ((p.face === 'px' || p.face === 'nx') && p.y < -0.05 && vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1209) > 0.5) return bone; // mâchoire
    }
    if (name === 'muzzle' && (p.face === 'px' || p.face === 'nx') && p.y < -0.03 && p.z > 0) return p.y < -0.06 ? teeth(p) : raw; // lèvre arrachée
    if (name === 'nose' && p.face === 'pz' && p.y < -0.02) return teeth(p);
    if (name === 'nose' && lum(c) < 0.05) return hollow;                                                                       // naseaux
    if (name === 'chin') return p.face === 'py' ? teeth(p) : mix(raw, hide, 0.4);
    return rot(p);
  });
}

/** Cheval squelette : échine, côtes, omoplates et bassin d'os blanchis sur le creux du corps, crâne aux orbites bleutées. */
function cheval_squelette() {
  const bone = rgb(0xe8e0ca), boneDark = rgb(0xb4a88a), hollow = rgb(0x1e1a18), marrow = rgb(0x8e826a);
  const ring = (v, n) => (Math.round(v * n) % 2 === 0 ? bone : boneDark);
  const ribs = (p) => (Math.round((p.mz + 0.3) * 17) % 2 === 0 && p.my > 0.9 - (p.mz + 0.3) * 0.1 ? bone : hollow);
  const teeth = (p) => (Math.round(p.x * 40) % 2 ? bone : hollow);
  return retintAll(cheval('blanc'), (c, p, name) => {
    switch (name) {
      case 'body':
        if (p.face === 'py') return Math.abs(p.mx) < 0.05 ? ring(p.mz, 22) : hollow;           // échine
        if (p.face === 'ny') return hollow;
        if (p.my > 1.3) return boneDark;                                                       // attache des côtes
        return ribs(p);
      case 'belly': return hollow;
      case 'chest':
        if (p.face === 'py') return Math.abs(p.mx) < 0.05 ? ring(p.mz, 22) : hollow;
        if (p.face === 'pz') return Math.abs(p.mx) < 0.05 ? bone : hollow;                    // sternum
        if (p.face === 'ny') return Math.abs(p.mx) < 0.05 ? boneDark : hollow;
        if (p.face === 'px' || p.face === 'nx') {
          const blade = Math.abs(p.mz - (0.5 - (p.my - 1.3) * 0.35)) < 0.07 && p.my > 1.0;     // omoplate
          return blade ? (vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1211) > 0.7 ? boneDark : bone) : ribs(p);
        }
        return hollow;
      case 'brisket': return ring(p.mz, 20);
      case 'croup':
        if (p.face === 'py') return Math.abs(p.mx) < 0.05 ? ring(p.mz, 22) : p.mz < -0.4 ? bone : hollow; // sacrum, bassin
        if (p.face === 'nz') return p.my > 1.0 && Math.abs(p.mx) > 0.08 ? bone : Math.abs(p.mx) < 0.04 ? boneDark : hollow;
        if (p.face === 'ny') return hollow;
        if (p.face === 'px' || p.face === 'nx') return p.my > 1.0 ? (vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1213) > 0.7 ? boneDark : bone) : hollow; // hanche
        return hollow;
      case 'withers': case 'rump': return p.face === 'py' ? ring(p.mz, 22) : boneDark;         // apophyses
      case 'neck': case 'neckUp':
        return p.face === 'nz' || p.face === 'py' ? ring(p.y, 18) : Math.round(p.y * 18) % 2 === 0 ? boneDark : hollow; // vertèbres
      case 'mane': case 'maneUp': return p.j % 2 === 0 ? bone : hollow;
      case 'maneSide': case 'maneUpSide': return hollow;
      case 'forelock': return boneDark;
      case 'tail': case 'tail2': case 'tail3': return ring(p.y, 22);
      case 'head': {
        if (p.face === 'px' || p.face === 'nx') {
          const sock = Math.hypot(p.z, p.y - 0.045);
          if (sock < 0.03) return [140, 220, 255, 1];                                          // lueur au fond de l'orbite
          if (sock < 0.065) return hollow;
          if (Math.abs(p.y + 0.06) < 0.015 && p.z < 0.06) return boneDark;                     // jointure de la mâchoire
        }
        if (p.face === 'py' && Math.abs(p.x) < 0.012) return boneDark;                         // suture du crâne
        return bone;
      }
      case 'muzzle':
        if (p.face === 'py' && Math.abs(p.x) < 0.012) return boneDark;
        if ((p.face === 'px' || p.face === 'nx') && p.y < -0.04) return teeth({ x: p.z });       // dents de côté
        if ((p.face === 'px' || p.face === 'nx') && Math.hypot(p.z - 0.02, p.y - 0.03) < 0.03) return hollow; // trou sous l'orbite
        return bone;
      case 'nose':
        if (p.face === 'pz') return p.y < -0.02 ? teeth(p) : Math.abs(p.x) < 0.05 && p.y > 0.0 ? hollow : bone; // dents, cavité nasale
        return bone;
      case 'chin': return p.face === 'py' || p.face === 'pz' ? teeth(p) : bone;
      default:
        if (name.startsWith('hoof') || name.startsWith('fet')) return boneDark;                // sabot d'os, boulet
        if (name.startsWith('knee') || name.startsWith('hock')) return boneDark;               // genou, jarret
        if (name.startsWith('leg') || name.startsWith('shin')) return p.face === 'px' && Math.abs(p.z) < 0.02 ? marrow : bone;
        return bone;
    }
  });
}

/** Villageois zombie : peau verdie, robe du métier salie et déchirée, bras tendus en avant, yeux de braise. */
function villageois_zombie(key = 'fermier') {
  const def = villageois(key);
  const style = VILLAGER_ROBES[key] ?? VILLAGER_ROBES.fermier;
  const skin = rgb(0x6a8a48), skinDark = rgb(0x4c6834), skinPale = rgb(0x8aa868), grime = [62, 58, 44];
  const SKIN = [rgb(0xc89a78), rgb(0xa87a5a)], HAIR = rgb(0x4a3424), EYE = rgb(0x2e6a3a);
  const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 3;
  const flesh = (p) => {
    const n = vnoise(p.mx * 7, p.my * 7, p.mz * 7, 1211);
    return n > 0.7 ? skinDark : n < 0.3 ? skinPale : skin;
  };
  const dirty = (c, p) => {
    if (vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1215) > 0.79) return flesh(p);                 // accrocs : la peau verte dessous
    const h = hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1217);
    if (h > 0.9) return mix(c, [40, 34, 26], 0.6);                                       // taches de terre
    return mix(c, grime, 0.32 + vnoise(p.mx * 3, p.my * 3, p.mz * 3, 1219) * 0.2);
  };
  def.parts = def.parts.filter((q) => q.name !== 'arms');
  retintAll(def, (c, p, name) => {
    if (same(c, SKIN[0])) return flesh(p);
    if (same(c, SKIN[1])) return skinDark;
    if (name === 'head' && same(c, EYE)) return [255, 150, 40, 1];
    if (name === 'head' && p.face === 'pz' && p.j === 5 && p.i >= 1 && p.i <= p.W - 2) return p.i % 2 ? rgb(0xd8d0b0) : rgb(0x1e1a16); // bouche édentée
    if (same(c, HAIR)) return hash(p.i, p.j, p.face.charCodeAt(1), 1221) > 0.4 ? rgb(0x2c2a22) : flesh(p);          // cheveux clairsemés
    return dirty(c, p);
  });
  const robe = rgb(style.robe);
  const armPaint = (p) => {
    if (p.y < -0.2) return p.y < -0.27 && p.face === 'ny' ? skinDark : flesh(p);           // mains
    if (Math.abs(p.y + 0.18) < 0.02) return dirty(rgb(style.trim), p);                     // poignet
    return dirty(Math.round(p.my * 20) % 4 === 0 ? mul(robe, 0.88) : robe, p);
  };
  const arm = { parent: 'torso', size: [0.16, 0.6, 0.16], center: [0, -0.26, 0], paint: armPaint };
  def.parts.push(
    { ...arm, name: 'armL', geo: 'zarm', pivot: [0.31, 0.64, 0.02], rot: [-1.45, 0, 0] },
    { ...arm, name: 'armR', geo: 'zarm', pivot: [-0.31, 0.64, 0.02], rot: [-1.2, 0, 0] },
  );
  def.kind = 'zombie';
  return def;
}

/** Araignée venimeuse : plus petite, chitine bleu nuit, chevrons turquoise, crochets luisants de venin. */
function araignee_venimeuse() {
  const deep = rgb(0x0c1420), navy = rgb(0x1c2c44), teal = rgb(0x2a9a9a), tealDark = rgb(0x1a6a70), hair = rgb(0x34486a);
  return retintAll(araignee(), (c, p, name) => {
    if (c[3]) return c;                                                                     // six yeux rouges
    if ((name === 'fangL') && p.y < -0.02) return [120, 255, 150, 1];                       // goutte de venin
    if (c[0] > 150 && c[1] > 100) return vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1225) > 0.5 ? teal : tealDark; // chevrons
    if (name === 'abdomen' && p.face === 'ny') return mix(deep, teal, 0.15);
    const L = lum(c);
    if (L > 0.3) return hair;
    return mix(deep, navy, Math.min(1, L * 4.5));
  });
}

/** Lépisme : petit insecte argenté en écailles, corps segmenté qui ondule, longues antennes et trois soies. */
function lepisme() {
  const silver = rgb(0x9aa2aa), sheen = rgb(0xdce2e8), dark = rgb(0x4e5660), blue = rgb(0x8496b0), belly = rgb(0xbcb4a2);
  const scales = (d) => (p) => {
    if (p.face === 'ny') return belly;
    if (p.z < -d / 2 + 0.012 && p.face !== 'nz') return dark;                               // bord de l'anneau
    if (p.face === 'py' && Math.abs(p.x) < 0.012) return sheen;                             // reflet de l'échine
    const n = vnoise(p.mx * 40, p.my * 40, p.mz * 40, 1231);
    return n > 0.7 ? sheen : n < 0.26 ? blue : silver;
  };
  const seg = (name, parent, size, pivot, center) => ({ name, parent, size, pivot, center, paint: scales(size[2]) });
  return {
    kind: 'silverfish', density: 64,
    parts: [
      seg('s0', undefined, [0.2, 0.12, 0.12], [0, 0.075, 0.1], [0, 0, -0.04]),
      {
        name: 'head', parent: 's0', size: [0.15, 0.1, 0.09], pivot: [0, -0.005, 0.02], center: [0, 0, 0.045],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && Math.abs(p.y - 0.015) < 0.016 && Math.abs(p.z - 0.01) < 0.016) return rgb(0x0c0c10); // yeux
          if (p.face === 'pz' && p.y < -0.02) return rgb(0x6a6258);                         // pièces buccales
          return scales(0.09)(p);
        },
      },
      seg('s1', 's0', [0.22, 0.12, 0.12], [0, 0, -0.1], [0, 0, -0.055]),
      seg('s2', 's1', [0.19, 0.105, 0.11], [0, 0, -0.11], [0, -0.005, -0.05]),
      seg('s3', 's2', [0.14, 0.085, 0.095], [0, 0, -0.1], [0, -0.012, -0.045]),
      seg('s4', 's3', [0.09, 0.065, 0.08], [0, 0, -0.09], [0, -0.018, -0.04]),
      { name: 'antL', parent: 'head', geo: 'ant', size: [0.012, 0.012, 0.2], pivot: [0.04, 0.03, 0.08], center: [0, 0, 0.1], rot: [-0.35, 0.45, 0], paint: (p) => (p.z > 0.06 ? rgb(0xc8ccd2) : rgb(0x6a7078)) },
      { name: 'antR', parent: 'head', geo: 'ant', size: [0.012, 0.012, 0.2], pivot: [-0.04, 0.03, 0.08], center: [0, 0, 0.1], rot: [-0.35, -0.45, 0] },
      { name: 'cerA', parent: 's4', geo: 'cer', size: [0.012, 0.012, 0.16], pivot: [0, -0.015, -0.075], center: [0, 0, -0.08], rot: [0.12, 0, 0], paint: (p) => (p.z < -0.05 ? rgb(0xc8ccd2) : rgb(0x6a7078)) },
      { name: 'cerB', parent: 's4', geo: 'cer', size: [0.012, 0.012, 0.16], pivot: [0.02, -0.015, -0.07], center: [0, 0, -0.08], rot: [0.12, 0.55, 0] },
      { name: 'cerC', parent: 's4', geo: 'cer', size: [0.012, 0.012, 0.16], pivot: [-0.02, -0.015, -0.07], center: [0, 0, -0.08], rot: [0.12, -0.55, 0] },
      { name: 'legs0', parent: 's0', geo: 'legs', size: [0.3, 0.014, 0.022], pivot: [0, -0.06, -0.02], paint: () => rgb(0x6a7078) },
      { name: 'legs1', parent: 's1', geo: 'legs', size: [0.3, 0.014, 0.022], pivot: [0, -0.06, -0.04] },
      { name: 'legs2', parent: 's1', geo: 'legs', size: [0.3, 0.014, 0.022], pivot: [0, -0.06, -0.09] },
    ],
  };
}

/** Squelette des marais : os verdis, mousse et boue séchée, champignons poussés sur le crâne et l'épaule. */
function squelette_marais() {
  const def = retintAll(squelette(), (c, p) => {
    if (c[3]) return [176, 255, 110, 1];                                                    // lueur de feu follet
    const L = lum(c);
    if (L < 0.18) return mix(c, [18, 30, 14], 0.45);                                        // creux : vase
    const m = vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1235);
    if (m > 0.66) return m > 0.8 ? rgb(0x3a5624) : rgb(0x5a7a32);                           // mousse
    if (m < 0.22) return rgb(0x7a6a46);                                                     // boue séchée
    return mix(c, [150, 162, 106], 0.38);                                                   // os verdis
  });
  const cap = (red) => (p) => {
    if (p.face === 'ny') return red ? rgb(0xe0d4bc) : rgb(0x6a4a30);                         // lamelles
    if (red && hash(p.i, p.j, p.face.charCodeAt(1), 1237) > 0.78) return rgb(0xf4f0e6);     // points blancs
    const base = red ? rgb(0xc8302a) : rgb(0x9a6a46);
    return p.face === 'py' && Math.abs(p.x) < 0.02 && Math.abs(p.z) < 0.02 ? mul(base, 1.15) : base;
  };
  const stem = () => rgb(0xe6dcc6);
  def.parts.push(
    { name: 'mushStemA', parent: 'head', size: [0.05, 0.09, 0.05], pivot: [0.1, 0.44, 0.06], center: [0, 0.045, 0], paint: stem },
    { name: 'mushCapA', parent: 'head', size: [0.15, 0.06, 0.15], pivot: [0.1, 0.55, 0.06], rot: [0, 0.3, 0.1], paint: cap(true) },
    { name: 'mushStemB', parent: 'head', size: [0.04, 0.06, 0.04], pivot: [-0.12, 0.44, -0.08], center: [0, 0.03, 0], paint: stem },
    { name: 'mushCapB', parent: 'head', size: [0.17, 0.04, 0.17], pivot: [-0.12, 0.51, -0.08], rot: [0.12, 0, -0.08], paint: cap(false) },
    { name: 'mushStemC', parent: 'torso', size: [0.035, 0.05, 0.035], pivot: [0.15, 0.56, 0.02], center: [0, 0.025, 0], paint: stem },
    { name: 'mushCapC', parent: 'torso', size: [0.11, 0.035, 0.11], pivot: [0.15, 0.6, 0.02], paint: cap(false) },
    { name: 'vine', parent: 'armR', size: [0.03, 0.34, 0.03], pivot: [0.055, -0.12, 0.02], center: [0, -0.17, 0], paint: (p) => (Math.round(p.y * 30) % 3 === 0 ? rgb(0x3a6a2a) : rgb(0x2a5020)) },
  );
  return def;
}

/** Squelette des sables : os blanchis et craquelés par le soleil, chèche de toile rayée, braises ambrées dans les orbites. */
function squelette_sables() {
  const cloth = rgb(0xd6b884), clothDark = rgb(0xa88a5a), stripe = rgb(0x8e3a28);
  const weave = (p) => {
    const r = Math.round(p.my * 34 + p.mx * 4);
    if (r % 6 === 0) return stripe;
    return vnoise(p.mx * 12, p.my * 12, p.mz * 12, 1241) > 0.62 ? clothDark : cloth;
  };
  const def = retintAll(squelette(), (c, p, name) => {
    if (c[3]) return [255, 192, 86, 1];
    if (name === 'scarf' || name === 'scarfEnd') return weave(p);
    const L = lum(c);
    if (L < 0.18) return mix(c, [62, 44, 26], 0.45);                                        // creux : sable tassé
    const k = vnoise(p.mx * 16, p.my * 16, p.mz * 16, 1243);
    if (k > 0.47 && k < 0.51) return rgb(0x8e7a58);                                         // craquelures
    if (hash(Math.round(p.mx * 48), Math.round(p.my * 48), Math.round(p.mz * 48), 1245) > 0.93) return rgb(0xd8c49a); // grains de sable
    return mix(c, [252, 244, 226], 0.45);                                                   // os blanchis
  });
  def.parts.push(
    { name: 'wrap', parent: 'head', size: [0.48, 0.13, 0.48], pivot: [0, 0.43, 0], paint: weave },
    { name: 'wrapTail', parent: 'head', size: [0.14, 0.34, 0.04], pivot: [0.1, 0.42, -0.25], center: [0, -0.17, 0], rot: [0.25, 0, 0.12], paint: (p) => (p.y < -0.13 && hash(p.i, p.j, 0, 1247) > 0.5 ? clothDark : weave(p)) },
  );
  return def;
}

/** Dromadaire momie : emmailloté de bandelettes jaunies dont les trous laissent voir un cuir desséché, yeux de braise. */
function dromadaire_momie() {
  const linen = rgb(0xd8c69c), linenDark = rgb(0xb49e6c), hide = rgb(0x6a4a30), hideDark = rgb(0x46301e), gap = rgb(0x8a7650);
  const wrap = (p) => {
    const torn = vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1251);
    if (torn > 0.64) return torn > 0.76 ? hideDark : hide;
    const band = ((Math.round(p.my * 24 + p.mz * 5 + p.mx * 3) % 6) + 6) % 6;
    if (band === 0) return gap;
    if (band === 1) return linenDark;
    return vnoise(p.mx * 12, p.my * 12, p.mz * 12, 1253) > 0.7 ? mul(linen, 0.9) : linen;
  };
  const def = retintAll(dromadaire(), (c, p, name) => {
    if (name === 'head' && p.face === 'pz' && lum(c) < 0.12) return [255, 180, 64, 1];
    if (name === 'legFL' && p.y < -1.1) return rgb(0x2a2018);
    return wrap(p);
  });
  const strip = (p) => (p.y < -0.12 && hash(p.i, p.j, 0, 1255) > 0.45 ? linenDark : linen);
  def.parts.push(
    { name: 'stripA', parent: 'body', geo: 'strip', size: [0.02, 0.42, 0.09], pivot: [0.31, -0.12, 0.22], center: [0, -0.2, 0], rot: [0.06, 0, 0.05], paint: strip },
    { name: 'stripB', parent: 'body', geo: 'strip', size: [0.02, 0.42, 0.09], pivot: [-0.31, -0.08, -0.3], center: [0, -0.2, 0], rot: [-0.05, 0, -0.06] },
    { name: 'stripC', parent: 'neck', size: [0.02, 0.3, 0.07], pivot: [0.11, 0.1, 0.0], center: [0, -0.15, 0], rot: [0.1, 0, 0.1], paint: strip },
  );
  return def;
}

/** Sanglier zombifié : chair rose pourrie marbrée de vert, côtes et crâne à nu, crinière éteinte. */
function sanglier_zombifie() {
  const flesh = rgb(0xc4948a), fleshDark = rgb(0x9a6a62), rot = rgb(0x7a8c5a), rotDark = rgb(0x55663e);
  const bone = rgb(0xe8e0c8), hollow = rgb(0x2a1e1c), mane = rgb(0x8a8c78);
  const skin = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 1261);
    return n > 0.68 ? rot : n > 0.6 ? rotDark : n < 0.24 ? fleshDark : flesh;
  };
  return retintAll(sanglier_ardent(), (c, p, name) => {
    if (name === 'head' && c[3]) return [214, 255, 150, 1];                                  // yeux blafards
    if (name === 'mane' || name === 'tail') return hash(p.i, p.j, p.face.charCodeAt(1), 1263) > 0.5 ? mane : mul(mane, 0.66);
    if (name === 'tuskL') return p.y > 0.08 ? rgb(0xf6f0de) : bone;
    if (name === 'snout') return p.face === 'pz' && lum(c) < 0.15 ? hollow : mix(flesh, rot, 0.25);
    if (name === 'legFL' && p.y < -0.19) return rgb(0x2a2420);
    if (name === 'body' && (p.face === 'px' || p.face === 'nx') && p.my > 0.72 && p.my < 1.16 && Math.abs(p.mz + 0.06) < 0.36
      && vnoise(p.mx * 3, p.my * 3, p.mz * 3, 1265) > 0.42) return Math.round(p.mz * 14) % 2 === 0 ? bone : hollow; // côtes
    if (name === 'head' && (p.face === 'py' || p.face === 'px') && vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1267) > 0.58) return bone; // crâne à nu
    return skin(p);
  });
}

/** Groinard barbare : cuir noir clouté d'or, épaulière, balafre, grande hache d'or. */
function groinard_barbare() {
  const def = groinard();
  def.parts = def.parts.filter((q) => !['ingot', 'grip', 'guard', 'blade'].includes(q.name));
  const black = rgb(0x221e1c), blackHi = rgb(0x3a3430), gold = rgb(0xe8be3c), goldDark = rgb(0xa8801e), scar = rgb(0xa8604c);
  const leather = (p) => {
    const h = hash(Math.round(p.mx * 32), Math.round(p.my * 32), Math.round(p.mz * 32), 1271);
    if (h > 0.94) return gold;                                                              // clous d'or
    return vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1273) > 0.6 ? blackHi : black;
  };
  retintAll(def, (c, p, name) => {
    if (c[3]) return [255, 90, 40, 1];                                                      // regard rouge
    const isGold = c[0] > 200 && c[1] > 160 && c[2] < 110;
    if (isGold) return c;
    if (name === 'head' && p.face === 'px' && Math.abs(p.y - p.z * 0.9) < 0.025 && p.y > -0.1) return scar; // balafre
    if ((name === 'torso' || name === 'legL') && lum(c) < 0.36) return leather(p);
    return c;
  });
  const haft = (p) => (Math.abs(p.z + 0.18) < 0.03 || Math.abs(p.z - 0.1) < 0.025 ? goldDark : Math.round(p.z * 40) % 5 === 0 ? rgb(0x3a2414) : rgb(0x5a3a22));
  def.parts.push(
    { name: 'pauldron', parent: 'torso', size: [0.26, 0.12, 0.36], pivot: [0.27, 0.6, 0], rot: [0, 0, -0.25], paint: (p) => (p.face === 'py' && (p.i + p.j) % 4 === 0 ? gold : p.j === p.H - 1 ? goldDark : leather(p)) },
    { name: 'haft', parent: 'armR', size: [0.05, 0.05, 0.78], pivot: [0, -0.52, 0.22], paint: haft },
    {
      name: 'axeHead', parent: 'haft', size: [0.045, 0.32, 0.2], pivot: [0, 0.08, 0.3],
      paint: (p) => {
        if (p.z > 0.075) return rgb(0xfff0a8);                                             // fil de la lame
        if (Math.abs(p.y) < 0.03 && p.z < -0.04) return goldDark;                          // douille
        return vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1275) > 0.6 ? mul(gold, 1.08) : gold;
      },
    },
  );
  return def;
}

// --- Lot 6c : pillards, esprits et monstres marins ---------------------------------------------------------

/** Tête de pillard : peau grise, sourcil unique, gros nez. */
function pillardHead(skin, extra = null) {
  const face = headPainter({ skin, hair: 0x18181c, style: 'court', eye: 0x2e5a3a, brows: null, mouth: 0x3e3036 });
  return (p) => {
    const e = extra?.(p);
    if (e) return e;
    if (p.face === 'pz' && Math.abs(p.x) < 0.18 && p.y > 0.048 && p.y < 0.082) return rgb(0x141416);   // sourcil d'un seul tenant
    if (p.face === 'pz' && p.y < -0.17 && Math.abs(p.x) < 0.17 && hash(Math.round(p.x * 60), Math.round(p.y * 60), 0, 1301) > 0.6) return mul(rgb(skin), 0.8); // barbe de trois jours
    return face(p);
  };
}
const bigNose = (skin) => ({ name: 'bigNose', parent: 'head', size: [0.09, 0.17, 0.09], pivot: [0, 0.11, 0.25], paint: (p) => (p.face === 'ny' ? mul(rgb(skin), 0.75) : p.face === 'pz' && p.y < -0.06 ? mul(rgb(skin), 0.88) : rgb(skin)) });

/** Pourfendeur : pillard en manteau d'ardoise, ceinturon de cuir, hache de fer. */
function pourfendeur() {
  const skin = 0x9aa2a4;
  const coat = rgb(0x2e3440), coatDark = rgb(0x1e222a), trim = rgb(0x5a4a38), belt = rgb(0x3a2a1c), buckle = rgb(0xa8a8a0);
  const cloth = (p) => (vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1303) > 0.66 ? coatDark : Math.round(p.my * 30) % 6 === 0 ? mul(coat, 0.9) : coat);
  const parts = person({
    legPaint: legPainter(0x24262c, 0x1a1410),
    torsoPaint: (p) => {
      if (Math.abs(p.y + 0.18) < 0.035) return p.face === 'pz' && Math.abs(p.x) < 0.04 ? buckle : belt;     // ceinturon
      if (p.face === 'pz' && Math.abs(p.x) < 0.015) return trim;                                             // fermeture
      if (p.face === 'pz' && Math.abs(p.x - 0.05) < 0.012 && Math.round(p.y * 12) % 2 === 0 && p.y > -0.14) return buckle; // boutons
      if (p.y > 0.27) return trim;                                                                           // col
      return cloth(p);
    },
    armPaint: armPainter(cloth, skin, { cuff: 0x5a4a38, sleeveLen: 0.22 }),
    headPaint: pillardHead(skin),
    extras: [
      bigNose(skin),
      { name: 'haft', parent: 'armR', size: [0.05, 0.05, 0.66], pivot: [0, -0.5, 0.18], paint: (p) => (Math.round(p.z * 30) % 4 === 0 ? rgb(0x4a3018) : rgb(0x6a4a2a)) },
      {
        name: 'axeHead', parent: 'haft', size: [0.04, 0.26, 0.17], pivot: [0, 0.07, 0.26],
        paint: (p) => {
          if (p.z > 0.06) return rgb(0xe8eef2);                                                              // fil affûté
          if (Math.abs(p.y) < 0.03 && p.z < -0.03) return rgb(0x4a4c50);                                    // œil de la hache
          return vnoise(p.mx * 30, p.my * 30, p.mz * 30, 1305) > 0.65 ? rgb(0x8a8e94) : rgb(0xa8acb2);
        },
      },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.6, parts };
}

/** Conjureur : longue robe noire brodée d'or, col montant ; il lève les bras pour ses sorts. */
function conjureur() {
  const skin = 0xa0a6a8;
  const robe = rgb(0x1c1a22), robeHi = rgb(0x2c2834), gold = rgb(0xd8aa3a), goldDark = rgb(0x9a7420);
  const cloth = (p) => (vnoise(p.mx * 8, p.my * 12, p.mz * 8, 1311) > 0.62 ? robeHi : robe);
  const embroider = (p) => {
    if (p.face === 'pz' && Math.abs(p.x) < 0.035) return Math.round(p.my * 24) % 3 === 0 ? goldDark : gold; // bande d'or
    if (p.face === 'pz' && Math.abs(Math.abs(p.x) - 0.09) < 0.012 && Math.round(p.my * 16) % 2 === 0) return goldDark; // points brodés
    return null;
  };
  const parts = person({
    legPaint: legPainter(0x1c1a22, 0x140f0c),
    torsoPaint: (p) => embroider(p) ?? (p.y > 0.26 ? gold : cloth(p)),
    armPaint: armPainter((p) => (p.y < -0.18 ? gold : cloth(p)), skin, { sleeveLen: 0.26 }),
    headPaint: pillardHead(skin),
    gown: (p) => {
      if (p.y < -0.27) return p.y < -0.3 ? goldDark : gold;                                                  // ourlet doré
      return embroider(p) ?? cloth(p);
    },
    gownLen: 0.62,
    extras: [
      bigNose(skin),
      { name: 'collar', parent: 'torso', size: [0.56, 0.12, 0.34], pivot: [0, 0.66, 0], paint: (p) => (p.face === 'py' ? robe : p.j === 0 ? gold : goldDark) },
    ],
  });
  return { kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.4, caster: true, parts };
}

/** Tourmentin : petit esprit gris-bleu à la queue de fumée, ailes translucides veinées, yeux blancs, lame de fer. */
function tourmentin() {
  const pale = rgb(0xa8b8cc), paleDark = rgb(0x7a8aa4), robe = rgb(0x5a6a88);
  const ghost = (p) => (vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1321) > 0.68 ? [196, 214, 236, 1] : pale);
  return {
    kind: 'vex', density: 32,
    parts: [
      { name: 'body', size: [0.22, 0.26, 0.14], pivot: [0, 0.42, 0], paint: (p) => (Math.abs(p.x) < 0.03 && p.face === 'pz' ? paleDark : Math.round(p.my * 40) % 3 === 0 ? mul(robe, 0.9) : robe) },
      { name: 'tail', parent: 'body', size: [0.14, 0.2, 0.1], pivot: [0, -0.13, 0], center: [0, -0.1, -0.01], rot: [0.3, 0, 0], paint: (p) => (p.y < -0.06 ? [150, 170, 210, 1] : robe) },
      {
        name: 'head', size: [0.26, 0.26, 0.26], pivot: [0, 0.55, 0], center: [0, 0.13, 0],
        paint: (p) => {
          if (p.face === 'pz') {
            if (Math.abs(Math.abs(p.x) - 0.06) < 0.025 && Math.abs(p.y - 0.01) < 0.02) return [240, 250, 255, 1];          // yeux blancs luisants
            if (Math.abs(p.x) < 0.05 && p.y < -0.06 && p.y > -0.1) return rgb(0x1a1c2a);                                  // bouche
          }
          if (p.face === 'py' || p.y > 0.09) return Math.round(p.x * 50) % 2 ? rgb(0xd8e0ea) : rgb(0xbcc8d8);               // mèches pâles
          return ghost(p);
        },
      },
      { name: 'armL', geo: 'varm', size: [0.07, 0.22, 0.07], pivot: [0.15, 0.53, 0], center: [0, -0.1, 0], paint: (p) => (p.y < -0.06 ? pale : robe) },
      { name: 'armR', geo: 'varm', size: [0.07, 0.22, 0.07], pivot: [-0.15, 0.53, 0], center: [0, -0.1, 0] },
      { name: 'blade', parent: 'armR', size: [0.03, 0.035, 0.34], pivot: [0, -0.19, 0.17], paint: (p) => (p.face === 'py' ? rgb(0xf0f4f8) : p.z < -0.12 ? rgb(0x5a3a20) : rgb(0xb8c0c8)) },
      { name: 'guard', parent: 'blade', size: [0.12, 0.03, 0.03], pivot: [0, 0, -0.1], paint: () => rgb(0x8a8e94) },
      { name: 'wingL', geo: 'vwing', shell: true, size: [0.02, 0.34, 0.36], pivot: [0.05, 0.52, -0.08], center: [0.01, 0.05, -0.17], rot: [0, 0.5, 0], paint: (p) => (Math.abs(p.y - p.z * 0.6) < 0.02 || Math.abs(p.y + p.z * 0.3 + 0.08) < 0.015 ? [220, 236, 255, 1] : [180, 200, 236]) },
      { name: 'wingR', geo: 'vwing', shell: true, size: [0.02, 0.34, 0.36], pivot: [-0.05, 0.52, -0.08], center: [-0.01, 0.05, -0.17], rot: [0, -0.5, 0] },
    ],
  };
}

// ─── Lot 6d : créatures des profondeurs ──────────────────────────────────────────────────────────

/**
 * Guetteur des abîmes : colosse aveugle à la peau bleu-noir craquelée, sans yeux ; deux longues
 * antennes-oreilles sur le crâne, une cage thoracique entrouverte où battent des âmes cyan luisantes.
 */
function guetteur() {
  const skin = rgb(0x12303a), skinDark = rgb(0x0a1c24), skinPale = rgb(0x1e4a54), crack = rgb(0x2a6a70);
  const soul = [90, 240, 228, 1], soulDim = [40, 160, 160, 1], bone = rgb(0xb8c4b4), boneDark = rgb(0x7a887c);
  const hide = (p) => {
    const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, 1601), c = vnoise(p.mx * 16, p.my * 16, p.mz * 16, 1603);
    if (c > 0.74 && c < 0.79) return crack;                                                          // craquelures
    if (n > 0.68) return skinDark;
    if (n < 0.25) return skinPale;
    return hash(Math.round(p.mx * 24), Math.round(p.my * 24), Math.round(p.mz * 24), 1605) > 0.9 ? mul(skin, 1.25) : skin;
  };
  const torsoPaint = (p) => {
    if (p.face === 'pz' && Math.abs(p.x) < 0.36 && p.y > -0.3 && p.y < 0.42) {
      // Cage thoracique : côtes d'os en arcs, âmes qui luisent entre elles.
      const rib = Math.abs(((p.y + 0.3) * 9) % 1 - 0.5) < 0.17 && Math.abs(p.x) > 0.05;
      if (Math.abs(p.x) < 0.05) return p.y > 0.3 ? boneDark : bone;                                // sternum
      if (rib) return Math.abs(p.x) > 0.3 ? boneDark : bone;
      const s = vnoise(p.mx * 30, p.my * 30, 0, 1607);
      return s > 0.62 ? soul : s > 0.45 ? soulDim : skinDark;
    }
    return hide(p);
  };
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (p.y < -0.14 && Math.abs(p.x) < 0.3) return p.y < -0.2 ? skinDark : [30, 90, 96];          // gueule sombre
      if (Math.abs(p.y - 0.05) < 0.05 && Math.abs(Math.abs(p.x) - 0.2) < 0.08) return skinDark;      // orbites vides
    }
    if (p.face === 'py' && vnoise(p.mx * 18, 0, p.mz * 18, 1609) > 0.7) return soulDim;              // âmes sous le crâne
    return hide(p);
  };
  const ear = (p) => {
    if (p.face === 'pz' || p.face === 'nz') return Math.abs(p.y) < 0.12 ? [70, 200, 196] : crack;   // membrane intérieure
    return hide(p);
  };
  const limb = (p) => (p.y < -0.5 ? skinDark : hide(p));
  return {
    kind: 'guetteur', density: 14, atlas: 256,
    parts: [
      { name: 'torso', size: [1.1, 1.05, 0.62], pivot: [0, 1.45, 0], center: [0, 0.2, 0], paint: torsoPaint },
      { name: 'head', parent: 'torso', size: [0.9, 0.72, 0.68], pivot: [0, 0.72, 0.02], center: [0, 0.36, 0.04], paint: headPaint },
      { name: 'earL', parent: 'head', geo: 'gear', size: [0.08, 0.62, 0.36], pivot: [0.45, 0.52, 0], center: [0.04, 0.22, 0], rot: [0, 0, -0.5], paint: ear },
      { name: 'earR', parent: 'head', geo: 'gear', size: [0.08, 0.62, 0.36], pivot: [-0.45, 0.52, 0], center: [-0.04, 0.22, 0], rot: [0, 0, 0.5] },
      { name: 'armL', geo: 'garm', size: [0.36, 1.35, 0.36], pivot: [0.73, 2.1, 0], center: [0, -0.6, 0], paint: limb },
      { name: 'armR', geo: 'garm', size: [0.36, 1.35, 0.36], pivot: [-0.73, 2.1, 0], center: [0, -0.6, 0] },
      { name: 'legL', geo: 'gleg', size: [0.4, 0.95, 0.4], pivot: [0.3, 0.95, 0], center: [0, -0.47, 0], paint: limb },
      { name: 'legR', geo: 'gleg', size: [0.4, 0.95, 0.4], pivot: [-0.3, 0.95, 0], center: [0, -0.47, 0] },
    ],
  };
}

/**
 * Bourrasque : tête pâle bleu-lavande striée, yeux-fentes qui luisent ; dessous, une colonne de vent en
 * trois anneaux qui tournent, et trois tiges claires qui gravitent autour.
 */
function bourrasque() {
  const pale = rgb(0xb4c2e4), mid = rgb(0x8496c8), deep = rgb(0x5a6aa0), glowEye = [210, 250, 255, 1];
  const headPaint = (p) => {
    if (p.face === 'pz' && Math.abs(p.y + 0.01) < 0.03 && Math.abs(Math.abs(p.x) - 0.1) < 0.07) return glowEye;  // fentes luisantes
    if (p.face === 'pz' && p.y < -0.12 && Math.abs(p.x) < 0.12) return deep;                                     // bouche-évent
    const stripe = Math.abs(((p.my * 12 + Math.sin(p.mx * 9) * 0.4) % 1) - 0.5) < 0.12;
    return stripe ? mid : vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1611) > 0.7 ? rgb(0xd4def4) : pale;
  };
  const wind = (seed) => (p) => {
    const a = Math.atan2(p.mz, p.mx), band = Math.sin(a * 3 + p.my * 22 + seed);
    return band > 0.55 ? [226, 240, 252, 1] : band > 0 ? rgb(0xc4d6ec) : rgb(0x9ab0d4);
  };
  const rod = (p) => (Math.abs(p.y) > 0.13 ? rgb(0xf0f4ff) : Math.round(p.y * 30) % 2 ? rgb(0xb8c8e8) : rgb(0xd8e2f6));
  return {
    kind: 'bourrasque', density: 28,
    parts: [
      { name: 'head', size: [0.5, 0.44, 0.5], pivot: [0, 1.42, 0], center: [0, 0.1, 0], paint: headPaint },
      { name: 'w1', shell: true, size: [0.5, 0.26, 0.5], pivot: [0, 1.16, 0], paint: wind(0) },
      { name: 'w2', shell: true, size: [0.38, 0.28, 0.38], pivot: [0, 0.88, 0], paint: wind(1.7) },
      { name: 'w3', shell: true, size: [0.24, 0.3, 0.24], pivot: [0, 0.6, 0], paint: wind(3.1) },
      { name: 'w4', shell: true, size: [0.12, 0.26, 0.12], pivot: [0, 0.34, 0], paint: wind(4.4) },
      { name: 'orbit', size: [0.02, 0.02, 0.02], pivot: [0, 1.05, 0], paint: () => pale },
      { name: 'rod0', parent: 'orbit', geo: 'brod', size: [0.07, 0.36, 0.07], pivot: [0.42, 0, 0], rot: [0, 0, 0.2], paint: rod },
      { name: 'rod1', parent: 'orbit', geo: 'brod', size: [0.07, 0.36, 0.07], pivot: [-0.21, 0, 0.36], rot: [0.2, 0, -0.1] },
      { name: 'rod2', parent: 'orbit', geo: 'brod', size: [0.07, 0.36, 0.07], pivot: [-0.21, 0, -0.36], rot: [-0.2, 0, -0.1] },
    ],
  };
}

/**
 * Souche errante : grand corps sec d'écorce de chêne pâle, fendu de fissures sombres ; deux yeux de
 * résine orange qui luisent, des rameaux secs qui lui sortent du crâne et des épaules.
 */
function souche_errante() {
  const bark = rgb(0x8c8678), barkDark = rgb(0x5a554c), barkPale = rgb(0xb0aa9a), heartwood = rgb(0xc8b088), resin = [255, 150, 40, 1];
  const barkPaint = (p) => {
    const f = vnoise(p.mx * 3, p.my * 14, p.mz * 3, 1621);                                                     // fissures verticales
    if (f > 0.72) return barkDark;
    if (f < 0.2) return barkPale;
    return hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 1623) > 0.9 ? heartwood : bark;
  };
  const headPaint = (p) => {
    if (p.face === 'pz') {
      if (Math.abs(p.y - 0.02) < 0.04 && Math.abs(Math.abs(p.x) - 0.1) < 0.045) return Math.abs(p.x) < 0.07 ? [255, 210, 120, 1] : resin; // yeux de résine
      if (p.y < -0.12 && Math.abs(p.x) < 0.1) return barkDark;                                                // bouche-fente
    }
    return barkPaint(p);
  };
  const twig = (p) => (p.y > 0.1 ? rgb(0x6a6458) : barkDark);
  return {
    kind: 'souche', density: 24,
    parts: [
      { name: 'torso', size: [0.62, 0.95, 0.36], pivot: [0, 1.35, 0], center: [0, 0.47, 0], paint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.08 && p.y > 0 && p.y < 0.2 ? [255, 140, 40, 1] : barkPaint(p)) },
      { name: 'head', parent: 'torso', size: [0.44, 0.48, 0.4], pivot: [0, 0.95, 0], center: [0, 0.24, 0], paint: headPaint },
      { name: 'twigA', parent: 'head', geo: 'twig', size: [0.05, 0.5, 0.05], pivot: [0.12, 0.46, 0], center: [0, 0.22, 0], rot: [0.1, 0, -0.35], paint: twig },
      { name: 'twigB', parent: 'head', geo: 'twig', size: [0.05, 0.5, 0.05], pivot: [-0.14, 0.46, 0.04], center: [0, 0.22, 0], rot: [-0.15, 0, 0.5] },
      { name: 'twigC', parent: 'torso', geo: 'twig', size: [0.05, 0.5, 0.05], pivot: [0.3, 0.9, 0], center: [0, 0.22, 0], rot: [0, 0, -0.9] },
      { name: 'armL', geo: 'sarm', size: [0.17, 1.2, 0.17], pivot: [0.4, 2.25, 0], center: [0, -0.58, 0], paint: (p) => (p.y < -0.52 ? barkDark : barkPaint(p)) },
      { name: 'armR', geo: 'sarm', size: [0.17, 1.2, 0.17], pivot: [-0.4, 2.25, 0], center: [0, -0.58, 0] },
      { name: 'fingL', parent: 'armL', geo: 'fing', size: [0.03, 0.26, 0.03], pivot: [0.04, -1.18, 0.03], center: [0, -0.12, 0], rot: [0.2, 0, -0.2], paint: twig },
      { name: 'fingR', parent: 'armR', geo: 'fing', size: [0.03, 0.26, 0.03], pivot: [-0.04, -1.18, 0.03], center: [0, -0.12, 0], rot: [0.2, 0, 0.2] },
      { name: 'legL', geo: 'sleg', size: [0.2, 1.35, 0.2], pivot: [0.17, 1.35, 0], center: [0, -0.67, 0], paint: (p) => (p.y < -0.62 ? barkDark : barkPaint(p)) },
      { name: 'legR', geo: 'sleg', size: [0.2, 1.35, 0.2], pivot: [-0.17, 1.35, 0], center: [0, -0.67, 0] },
    ],
  };
}

/** Mite d'ombre : la vermine des rôdeurs, violet profond moucheté de pourpre, yeux magenta luisants. */
function mite_ombre() {
  return retintAll(lepisme(), (c, p, name) => {
    if (name === 'head' && (p.face === 'px' || p.face === 'nx') && Math.abs(p.y - 0.015) < 0.016 && Math.abs(p.z - 0.01) < 0.016) return [255, 90, 230, 1];
    const L = lum(c), n = vnoise(p.mx * 50, p.my * 50, p.mz * 50, 1631);
    if (n > 0.74) return [150, 80, 200, 1];                                                                     // paillettes luisantes
    return mix([30, 14, 42], [96, 56, 130], Math.min(1, L * 1.1));
  });
}

/**
 * Clapet : coquillage des cimes en deux valves d'ardoise bleu-gris, côtelées en éventail, tachées de
 * lichen ; dedans, une nacre rosée et une petite tête jaune-vert aux yeux noirs qui guette.
 */
function clapet() {
  const slate = rgb(0x8a8ea8), slateDark = rgb(0x5a5e7a), slatePale = rgb(0xaeb2c6), lichen = rgb(0x9aa86a), lichenDark = rgb(0x6e7a46);
  const nacre = rgb(0xead0d4), nacreDeep = rgb(0xc89aa8);
  const valve = (top) => (p) => {
    if ((top && p.face === 'ny') || (!top && p.face === 'py')) {
      const r = Math.hypot(p.x, p.z);
      return r < 0.18 ? nacreDeep : vnoise(p.mx * 30, 0, p.mz * 30, 1641) > 0.6 ? rgb(0xf6e6ea) : nacre;       // nacre
    }
    const l = vnoise(p.mx * 7, p.my * 7, p.mz * 7, 1643);
    if (l > 0.72) return l > 0.82 ? lichenDark : lichen;                                                        // lichen
    const a = Math.atan2(p.x, -p.z), rib = Math.abs(((a * 8 / Math.PI) % 1 + 1) % 1 - 0.5) < 0.12;           // côtes en éventail
    if (rib) return slateDark;
    const growth = Math.abs((Math.hypot(p.x, p.z) * 11) % 1 - 0.5) < 0.08;                                     // stries de croissance
    return growth ? mul(slate, 0.9) : vnoise(p.mx * 25, p.my * 25, p.mz * 25, 1645) > 0.7 ? slatePale : slate;
  };
  const headPaint = (p) => {
    if (p.face === 'pz' && Math.abs(p.y - 0.03) < 0.04 && Math.abs(Math.abs(p.x) - 0.09) < 0.035) return rgb(0x14141a);
    if (p.face === 'pz' && Math.abs(p.y + 0.08) < 0.015 && Math.abs(p.x) < 0.06) return rgb(0x6a7a3a);
    return vnoise(p.mx * 30, p.my * 30, p.mz * 30, 1647) > 0.7 ? rgb(0xdce8a0) : rgb(0xc4d48a);
  };
  return {
    kind: 'clapet', density: 24,
    parts: [
      { name: 'base', size: [1.0, 0.46, 1.0], pivot: [0, 0.23, 0], paint: valve(false) },
      { name: 'headc', parent: 'base', size: [0.42, 0.42, 0.42], pivot: [0, 0.05, 0.05], center: [0, 0.1, 0], paint: headPaint },
      { name: 'lid', parent: 'base', size: [1.0, 0.5, 1.0], pivot: [0, 0.23, -0.5], center: [0, 0.25, 0.5], paint: valve(true) },
    ],
  };
}

/** Saccageur : énorme bête de guerre gris-brun, crinière sombre, sangles de cuir, cornes recourbées, mâchoire lourde. */
function saccageur() {
  const hide = rgb(0x5c5650), hideDark = rgb(0x3e3a36), hidePale = rgb(0x7a746c), mane = rgb(0x2a2624), leather = rgb(0x6a4628);
  const horn = rgb(0xd8ccb0), hornDark = rgb(0xa89a7a), hoof = rgb(0x1e1a18);
  const skin = (p) => {
    const n = vnoise(p.mx * 4, p.my * 4, p.mz * 4, 1331);
    if (n > 0.7) return hideDark;
    if (n < 0.24) return hidePale;
    return hash(Math.round(p.mx * 20), Math.round(p.my * 20), Math.round(p.mz * 20), 1333) > 0.88 ? mul(hide, 0.88) : hide;
  };
  const leg = (p) => (p.y < -0.42 ? hoof : p.y < -0.36 ? hideDark : skin(p));
  const hornPaint = (p) => (Math.round((p.z + p.y) * 30) % 3 === 0 ? hornDark : horn);
  return {
    kind: 'saccageur', density: 10, atlas: 256,
    parts: [
      {
        name: 'body', size: [1.2, 1.1, 1.9], pivot: [0, 1.38, -0.1],
        paint: (p) => {
          if (p.face === 'py' && Math.abs(p.mx) < 0.24) return hash(p.i, p.j, 0, 1335) > 0.4 ? mane : mul(mane, 1.4);      // crinière
          if (Math.abs(p.mz - 0.35) < 0.08 && p.face !== 'ny') return Math.abs(p.my - 1.6) < 0.06 && p.face === 'px' ? rgb(0xa8a8a0) : leather; // sangle et boucle
          return skin(p);
        },
      },
      { name: 'neck', parent: 'body', size: [0.74, 0.74, 0.6], pivot: [0, 0.14, 0.95], center: [0, 0, 0.2], paint: (p) => (p.face === 'py' ? mane : skin(p)) },
      {
        name: 'head', parent: 'neck', size: [0.82, 0.9, 0.84], pivot: [0, -0.05, 0.5], center: [0, 0, 0.36],
        paint: (p) => {
          if (p.face === 'pz') {
            if (Math.abs(Math.abs(p.x) - 0.26) < 0.05 && Math.abs(p.y - 0.2) < 0.04) return [255, 170, 60, 1];                 // petits yeux ambrés
            if (Math.abs(Math.abs(p.x) - 0.12) < 0.04 && Math.abs(p.y + 0.18) < 0.04) return rgb(0x1a1412);                    // naseaux
            if (p.y < -0.32) return hideDark;
          }
          if (p.face === 'py') return mane;
          return skin(p);
        },
      },
      {
        name: 'jaw', parent: 'head', size: [0.7, 0.22, 0.66], pivot: [0, -0.45, 0.1], center: [0, -0.08, 0.3],
        paint: (p) => (p.face === 'py' ? rgb(0x6a2a26) : p.face === 'pz' && p.y > 0.06 ? (p.i % 2 ? horn : rgb(0x3a1e1a)) : hideDark),
      },
      { name: 'hornL', parent: 'head', geo: 'horn', size: [0.16, 0.16, 0.5], pivot: [0.4, 0.3, 0.2], center: [0, 0, -0.22], rot: [-0.5, 0.35, 0], paint: hornPaint },
      { name: 'hornR', parent: 'head', geo: 'horn', size: [0.16, 0.16, 0.5], pivot: [-0.4, 0.3, 0.2], center: [0, 0, -0.22], rot: [-0.5, -0.35, 0] },
      { name: 'hornTipL', parent: 'hornL', geo: 'hornTip', size: [0.12, 0.12, 0.34], pivot: [0, 0, -0.45], center: [0, 0, -0.15], rot: [-0.9, 0, 0], paint: (p) => (p.z < -0.1 ? rgb(0xf0e8d4) : hornPaint(p)) },
      { name: 'hornTipR', parent: 'hornR', geo: 'hornTip', size: [0.12, 0.12, 0.34], pivot: [0, 0, -0.45], center: [0, 0, -0.15], rot: [-0.9, 0, 0] },
      { name: 'legFL', geo: 'leg', size: [0.42, 1.0, 0.42], pivot: [0.38, 1.0, 0.55], center: [0, -0.5, 0], paint: leg },
      { name: 'legFR', geo: 'leg', size: [0.42, 1.0, 0.42], pivot: [-0.38, 1.0, 0.55], center: [0, -0.5, 0] },
      { name: 'legBL', geo: 'leg', size: [0.42, 1.0, 0.42], pivot: [0.38, 1.0, -0.75], center: [0, -0.5, 0] },
      { name: 'legBR', geo: 'leg', size: [0.42, 1.0, 0.42], pivot: [-0.38, 1.0, -0.75], center: [0, -0.5, 0] },
      { name: 'tail', parent: 'body', size: [0.16, 0.5, 0.16], pivot: [0, 0.4, -0.95], center: [0, -0.24, 0], rot: [0.3, 0, 0], paint: (p) => (p.y < -0.12 ? mane : skin(p)) },
    ],
  };
}

/** Veilleur des abysses : cube cuirassé de plaques, épines aux arêtes, grand œil unique, queue en trois tronçons. */
function veilleurModel({ plate, plateDark, belly, spike, spikeTip, sclera, iris, moss = null }) {
  const plates = (p) => {
    const gx = Math.abs(((p.mx + 0.4) * 5) % 1 - 0.5) < 0.08, gy = Math.abs(((p.my) * 5) % 1 - 0.5) < 0.08, gz = Math.abs(((p.mz + 0.4) * 5) % 1 - 0.5) < 0.08;
    if (moss && vnoise(p.mx * 6, p.my * 6, p.mz * 6, 1343) > 0.68) return moss;
    if (p.face === 'ny') return belly;
    const seam = (p.face === 'px' || p.face === 'nx') ? gy || gz : (p.face === 'py') ? gx || gz : gx || gy;
    if (seam) return plateDark;
    return vnoise(p.mx * 14, p.my * 14, p.mz * 14, 1341) > 0.64 ? mul(plate, 1.1) : plate;
  };
  const parts = [
    {
      name: 'body', size: [0.8, 0.8, 0.8], pivot: [0, 0.42, 0],
      paint: (p) => {
        if (p.face === 'pz' && Math.abs(p.x) < 0.25 && Math.abs(p.y) < 0.17) {
          return Math.abs(p.x) > 0.22 || Math.abs(p.y) > 0.14 ? plateDark : sclera;                        // blanc de l'œil, paupière
        }
        return plates(p);
      },
    },
    {
      name: 'pupil', parent: 'body', size: [0.14, 0.14, 0.04], pivot: [0, 0, 0.41],
      paint: (p) => (Math.abs(p.x) < 0.03 && Math.abs(p.y) < 0.03 ? [20, 10, 24, 1] : iris),
    },
    { name: 't1', parent: 'body', size: [0.38, 0.38, 0.5], pivot: [0, 0, -0.4], center: [0, 0, -0.25], paint: plates },
    { name: 't2', parent: 't1', size: [0.26, 0.26, 0.46], pivot: [0, 0, -0.5], center: [0, 0, -0.22], paint: plates },
    { name: 't3', parent: 't2', size: [0.06, 0.44, 0.36], pivot: [0, 0, -0.45], center: [0, 0, -0.17], paint: (p) => (Math.abs(p.y) > 0.16 ? spikeTip : spike) },
  ];
  // Douze épines, une au milieu de chaque arête, pointées vers l'extérieur.
  const spikePaint = (p) => (p.z > 0.06 ? spikeTip : spike);
  let k = 0;
  for (const [a, b, c] of [[0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]]) {
    const n = Math.hypot(a, b, c), dx = a / n, dy = b / n, dz = c / n;
    parts.push({
      name: `spike${k}`, parent: 'body', geo: 'spike', size: [0.07, 0.07, 0.34], pivot: [a * 0.4, b * 0.4, c * 0.4], center: [0, 0, 0.14],
      rot: [-Math.asin(dy), Math.atan2(dx, dz), 0], paint: k === 0 ? spikePaint : undefined,
    });
    k++;
  }
  return { kind: 'veilleur', density: 20, parts };
}
const veilleur = () => veilleurModel({
  plate: rgb(0x4e8a7e), plateDark: rgb(0x2e5a54), belly: rgb(0xd89a5a), spike: rgb(0xd8a050), spikeTip: rgb(0xf4e4c0),
  sclera: rgb(0xe8eedc), iris: [200, 120, 220, 1],
});
const grand_veilleur = () => veilleurModel({
  plate: rgb(0xb4b2a4), plateDark: rgb(0x7a786c), belly: rgb(0xc8a886), spike: rgb(0xb8a07a), spikeTip: rgb(0xece2cc),
  sclera: rgb(0xe4e2d4), iris: [150, 90, 200, 1], moss: rgb(0x6a7a4a),
});

/** Nautile : coquille spiralée crème zébrée de flammes brun-orangé, nacre à l'ombilic, capuchon, yeux et bouquet de tentacules. */
function nautileModel({ cream, flame, flameDark, nacre, hood, hoodDark, tentacle, eye, rot = null }) {
  const cz = -0.08, cy = 0.45;
  const shellPaint = (p) => {
    if (rot) { const r = rot(p); if (r) return r; }
    const dz = p.mz - cz, dy = p.my - cy, r = Math.hypot(dz, dy), th = Math.atan2(dy, -dz);
    if (p.face === 'px' || p.face === 'nx') {
      if (r < 0.07) return r < 0.035 ? mul(nacre, 0.7) : nacre;                                                     // ombilic nacré
      const turn = ((Math.log(r / 0.07) / 0.28 - th) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (turn < 0.22) return mul(cream, 0.72);                                                                     // suture de la spirale
    }
    if (p.face === 'pz' && p.my < 0.55 && Math.abs(p.mx) < 0.18) return rgb(0x2a1e1a);                             // ouverture sombre
    // Flammes : rayures ondulées sur l'arrière et le dessus (la partie jeune, devant, reste crème).
    const along = th + (p.face === 'py' ? 0 : 0) + Math.sin(r * 18) * 0.25;
    const stripe = Math.sin(along * 7 + (p.face === 'py' ? p.mz * 14 : 0));
    const old = p.mz < 0.22 || p.face === 'py' && p.mz < 0.3;
    if (old && stripe > 0.35) return stripe > 0.75 ? flameDark : flame;
    return hash(Math.round(p.mx * 50), Math.round(p.my * 50), Math.round(p.mz * 50), 1351) > 0.9 ? mul(cream, 0.94) : cream;
  };
  const parts = [
    { name: 'shell', size: [0.5, 0.84, 0.8], pivot: [0, cy, cz], paint: shellPaint },
    { name: 'shellTop', parent: 'shell', size: [0.42, 0.06, 0.6], pivot: [0, 0.44, -0.04], paint: shellPaint },
    { name: 'shellBack', parent: 'shell', size: [0.42, 0.6, 0.06], pivot: [0, 0.02, -0.42], paint: shellPaint },
    {
      name: 'head', size: [0.36, 0.3, 0.2], pivot: [0, 0.4, 0.38], center: [0, 0, 0.06],
      paint: (p) => {
        if ((p.face === 'px' || p.face === 'nx') && Math.hypot(p.z - 0.02, p.y - 0.03) < 0.06) {
          return Math.hypot(p.z - 0.02, p.y - 0.03) < 0.03 ? eye : rgb(0xb8b4a8);                                 // œil cerclé d'argent
        }
        return vnoise(p.mx * 30, p.my * 30, p.mz * 30, 1353) > 0.6 ? hoodDark : hood;
      },
    },
    { name: 'hood', parent: 'head', size: [0.4, 0.1, 0.26], pivot: [0, 0.17, 0.04], paint: (p) => (Math.round(p.mz * 60) % 3 === 0 ? hoodDark : hood) },
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, x = Math.cos(a) * 0.1, y = Math.sin(a) * 0.08;
    parts.push({
      name: `tent${i}`, parent: 'head', geo: 'tent', size: [0.045, 0.045, 0.34], pivot: [x, y - 0.04, 0.14], center: [0, 0, 0.16],
      rot: [0.25 - y * 2, x * 2.5, 0], paint: i === 0 ? (p) => (p.z > 0.1 ? mul(tentacle, 1.12) : Math.round(p.z * 40) % 3 === 0 ? mul(tentacle, 0.85) : tentacle) : undefined,
    });
  }
  return { kind: 'nautile', density: 24, parts };
}
const nautile = () => nautileModel({
  cream: rgb(0xf0e6d4), flame: rgb(0xc0643a), flameDark: rgb(0x8a3e24), nacre: rgb(0xd8d4e4),
  hood: rgb(0x9a5a3a), hoodDark: rgb(0x6a3a24), tentacle: rgb(0xd8b0a0), eye: rgb(0x141010),
});
const nautile_zombie = () => nautileModel({
  cream: rgb(0xb4b8a4), flame: rgb(0x6a7a5a), flameDark: rgb(0x4a5a3e), nacre: rgb(0x8a9a8a),
  hood: rgb(0x5a6a4a), hoodDark: rgb(0x3a4a30), tentacle: rgb(0x7a9a6a), eye: [190, 255, 150, 1],
  rot: (p) => {
    const n = vnoise(p.mx * 7, p.my * 7, p.mz * 7, 1355);
    if (n > 0.76) return hash(Math.round(p.mx * 40), Math.round(p.my * 40), 0, 1357) > 0.5 ? rgb(0xd86a7a) : rgb(0xe8945a); // corail accroché
    if (n < 0.16) return rgb(0x1e2420);                                                                                       // coquille percée
    if (n > 0.62) return rgb(0x3e6a3a);                                                                                       // algues
    return null;
  },
});

// --- Lot 6e : nuageons, automate de cuivre, gélisoufre, flétrisseur ----------------------------------------------

/**
 * Nuageon et nuageonnet : nuage vivant d'un blanc cotonneux (bouffées plus claires en haut, ombre bleutée en
 * bas), grand visage doux (yeux noirs brillants, joues roses, petit sourire), neuf filaments courts. Les yeux
 * « heureux » (arcs fermés) remplacent les yeux ouverts quand on lui tend une boule de neige. Harnaché (clé
 * 'harnais') : plateforme de cuir sanglée sur le dos, garde-corps, et lunettes de vol sur le front.
 */
function cloudModel(small, key) {
  const S = small ? 0.9 : 3.2, H = small ? 0.86 : 3.0, bodyY = small ? 0.62 : 2.1;
  const snow = rgb(0xfbfbfd), puff = rgb(0xffffff), shade = rgb(0xd6dcea), deep = rgb(0xb4bed6), ink = rgb(0x1c1e2a);
  const blush = rgb(0xf4b6c2), smile = rgb(0x4a3a4a);
  const body = (p) => {
    // Bouffées de nuage : bruit à deux échelles, ombre bleutée vers le bas.
    const n = vnoise(p.mx * (small ? 9 : 2.4), p.my * (small ? 9 : 2.4), p.mz * (small ? 9 : 2.4), 1901);
    const n2 = vnoise(p.mx * (small ? 22 : 6), p.my * (small ? 22 : 6), p.mz * (small ? 22 : 6), 1903);
    const low = Math.max(0, Math.min(1, (bodyY - p.my) / (H * 0.5)));
    // Peu de contraste : un nuage reste blanc ; les creux des bouffées à peine bleutés.
    let c = n > 0.6 ? puff : n < 0.28 ? mix(snow, shade, 0.28) : snow;
    if (n2 > 0.8) c = mix(c, shade, 0.22);
    c = mix(c, p.face === 'ny' ? deep : shade, low * 0.45);
    if (p.face === 'ny') c = mix(c, deep, 0.4);
    if (p.face === 'pz') {
      // Joues : deux taches rosées, de part et d'autre de la bouche.
      const cy = small ? 0.0 : 0.0, k = S / 3.2;
      for (const cx of [-0.95 * k, 0.95 * k]) {
        const dx = (p.x - cx) / (0.32 * k), dy = (p.y - (cy - 0.35 * k * 3.2 / 3.2)) / (0.16 * k);
        if (dx * dx + dy * dy < 1) c = mix(c, blush, 0.65);
      }
      // Petit sourire : un arc de pixels sombres.
      const sx = p.x / k, sy = p.y / k;
      if (Math.abs(sx) < 0.42 && Math.abs(sy - (-0.55 + sx * sx * 0.9)) < 0.07) c = smile;
    }
    return c;
  };
  const k = S / 3.2, fz = S / 2 + 0.01;
  const eyeY = bodyY + 0.3 * k * (small ? 1.3 : 1);
  const eyePaint = (p) => {
    // Grand œil noir à deux reflets (un gros en haut à gauche, un petit en bas).
    const u = p.i / Math.max(1, p.W - 1), v = p.j / Math.max(1, p.H - 1);
    if (u < 0.45 && v < 0.45) return [255, 255, 255, 1];
    if (u > 0.7 && v > 0.7) return [200, 220, 255, 1];
    return ink;
  };
  const arcPaint = (p) => (p.j === 0 || (p.j === 1 && (p.i === 0 || p.i === p.W - 1)) ? ink : snow);
  const parts = [
    { name: 'body', size: [S, H, S], pivot: [0, bodyY, 0], paint: body },
    { name: 'eyeL', geo: 'ceye', parent: 'body', size: [0.36 * k * (small ? 1.4 : 1), 0.42 * k * (small ? 1.4 : 1), 0.04], pivot: [0.62 * k, eyeY - bodyY, fz], paint: eyePaint },
    { name: 'eyeR', geo: 'ceye', parent: 'body', size: [0.36 * k * (small ? 1.4 : 1), 0.42 * k * (small ? 1.4 : 1), 0.04], pivot: [-0.62 * k, eyeY - bodyY, fz] },
    { name: 'happyL', geo: 'carc', parent: 'body', size: [0.4 * k * (small ? 1.4 : 1), 0.14 * k * (small ? 1.4 : 1), 0.04], pivot: [0.62 * k, eyeY - bodyY, fz + 0.005], paint: arcPaint },
    { name: 'happyR', geo: 'carc', parent: 'body', size: [0.4 * k * (small ? 1.4 : 1), 0.14 * k * (small ? 1.4 : 1), 0.04], pivot: [-0.62 * k, eyeY - bodyY, fz + 0.005] },
  ];
  // Neuf filaments courts et dodus, au bout bleuté.
  const lens = small ? [0.22, 0.18, 0.26, 0.2, 0.28, 0.2, 0.24, 0.18, 0.22] : [0.7, 0.55, 0.8, 0.6, 0.9, 0.62, 0.75, 0.55, 0.68];
  let n = 0;
  for (const x of [-1, 0, 1]) {
    for (const z of [-1, 0, 1]) {
      const len = lens[n], tw = small ? 0.1 : 0.32;
      parts.push({
        name: `t${n}`, geo: `ct${len}`, size: [tw, len, tw], pivot: [x * S * 0.32, bodyY - H / 2 + 0.02, z * S * 0.32], center: [0, -len / 2, 0],
        paint: (p) => (p.y < -len / 2 + len * 0.3 ? mix(shade, rgb(0xa8c4f0), 0.5) : p.y > len * 0.2 ? snow : shade),
      });
      n++;
    }
  }
  if (key === 'harnais' && !small) {
    const leather = rgb(0x8a5a32), leatherDark = rgb(0x5e3a1e), leatherLight = rgb(0xa8743e), brass = rgb(0xd8b04a), stitch = rgb(0xe8cf9a);
    const deck = (p) => {
      // Plateforme : cuir épais, coutures claires, sangles croisées, rivets de laiton aux coins.
      const ax = Math.abs(p.x), az = Math.abs(p.z), edge = Math.max(ax, az);
      if (p.face === 'py') {
        if (edge > 1.5) return leatherDark;
        if (ax > 1.38 && az > 1.38) return brass;
        if (Math.abs(edge - 1.42) < 0.03 && (p.i + p.j) % 2 === 0) return stitch;
        if (Math.abs(p.x) < 0.14 || Math.abs(p.z) < 0.14) return leatherDark;                 // sangles
        return vnoise(p.mx * 9, 0, p.mz * 9, 1911) > 0.66 ? leatherLight : grain(p, 1913) > 0.9 ? mul(leather, 0.85) : leather;
      }
      return p.j === 0 ? leatherLight : leatherDark;
    };
    const rail = (p) => (hash(p.i, p.j, 0, 1917) > 0.85 ? brass : grain(p, 1915) > 0.5 ? leatherDark : mul(leatherDark, 0.85));
    const band = (p) => (p.j === 0 || p.j === p.H - 1 ? leatherDark : (p.i % 6 === 0 ? brass : leather));
    const lens = (p) => {
      const u = (p.i + 0.5) / p.W - 0.5, v = (p.j + 0.5) / p.H - 0.5, r = Math.hypot(u, v);
      if (r > 0.42) return brass;
      if (u < -0.05 && v < -0.05 && r < 0.3) return [230, 250, 255, 1];
      return mix(rgb(0x5ab0e0), rgb(0x9ad8f8), (0.5 - v) * 0.8);
    };
    const top = H / 2;
    parts.push(
      { name: 'harness', parent: 'body', size: [3.3, 0.16, 3.3], pivot: [0, top + 0.06, 0], paint: deck },
      { name: 'railF', geo: 'crailx', parent: 'body', size: [3.3, 0.12, 0.12], pivot: [0, top + 0.5, 1.6], paint: rail },
      { name: 'railB', geo: 'crailx', parent: 'body', size: [3.3, 0.12, 0.12], pivot: [0, top + 0.5, -1.6] },
      { name: 'railL', geo: 'crailz', parent: 'body', size: [0.12, 0.12, 3.3], pivot: [1.6, top + 0.5, 0], paint: rail },
      { name: 'railR', geo: 'crailz', parent: 'body', size: [0.12, 0.12, 3.3], pivot: [-1.6, top + 0.5, 0] },
    );
    for (const [i, x, z] of [[0, 1.6, 1.6], [1, -1.6, 1.6], [2, 1.6, -1.6], [3, -1.6, -1.6]]) {
      parts.push({ name: `post${i}`, geo: 'cpost', parent: 'body', size: [0.14, 0.5, 0.14], pivot: [x, top + 0.3, z], paint: rail });
    }
    parts.push(
      // Sangle du front et lunettes de vol, au-dessus des yeux.
      { name: 'band', parent: 'body', size: [S + 0.04, 0.24, 0.06], pivot: [0, eyeY - bodyY + 0.62, fz + 0.01], paint: band },
      { name: 'lensL', geo: 'clens', parent: 'body', size: [0.62, 0.5, 0.1], pivot: [0.62, eyeY - bodyY + 0.62, fz + 0.05], paint: lens },
      { name: 'lensR', geo: 'clens', parent: 'body', size: [0.62, 0.5, 0.1], pivot: [-0.62, eyeY - bodyY + 0.62, fz + 0.05] },
    );
  }
  return { kind: 'nuage', density: small ? 26 : 6, parts };
}
const nuageon = (key) => cloudModel(false, key);
const nuageonnet = (key) => cloudModel(true, key);

/**
 * Automate de cuivre : petit robot de tôle rivetée. Grosse tête au nez en tige, paratonnerre sur le crâne,
 * visière à deux yeux, bras qui pendent. La patine gagne par plaques selon le stade (clé : neuf, terni,
 * vert_de_gris, patine ; « +statue » : figé, yeux éteints).
 */
const OX_PAL = {
  neuf: { base: 0xc8703a, light: 0xeaa070, dark: 0x8a4422, patina: 0x5fb89a, amount: 0 },
  terni: { base: 0xa8704e, light: 0xc88e68, dark: 0x6e4430, patina: 0x5fa88a, amount: 0.18 },
  vert_de_gris: { base: 0x7e8a62, light: 0xa09a72, dark: 0x4e5a3e, patina: 0x54a888, amount: 0.55 },
  patine: { base: 0x4fa48c, light: 0x7ac8ae, dark: 0x2e6e5c, patina: 0x5ec4a4, amount: 0.92 },
};
function golem_cuivre(key = 'neuf') {
  const [stage, statue] = (key || 'neuf').split('+');
  const pal = OX_PAL[stage] ?? OX_PAL.neuf;
  const base = rgb(pal.base), light = rgb(pal.light), dark = rgb(pal.dark), patina = rgb(pal.patina), raw = rgb(0xc8703a);
  const metal = (seed) => (p) => {
    // Tôle : reflets doux, plaques de patine qui gagnent du terrain, coulures vert-de-gris sous les rivets.
    const n = vnoise(p.mx * 14, p.my * 14, p.mz * 14, seed);
    const blot = vnoise(p.mx * 6, p.my * 6, p.mz * 6, seed + 1);
    let c = n > 0.66 ? light : n < 0.26 ? dark : base;
    if (pal.amount > 0 && blot < pal.amount * 0.9) c = mix(c, patina, 0.55 + (pal.amount - blot) * 0.4);
    if (pal.amount > 0.5 && blot > 0.85) c = mix(raw, light, 0.3);                                  // cuivre qui perce
    if (grain(p, seed + 2) > 0.94) c = mul(c, 0.86);
    if (p.face === 'py') c = mix(c, light, 0.15);
    if (p.face === 'ny') c = mul(c, 0.82);
    return c;
  };
  const dead = statue === 'statue';
  const eye = dead ? [40, 46, 44] : [255, 214, 120, 1];
  const head = (p) => {
    if (p.face === 'pz') {
      const u = p.x, v = p.y;
      if (Math.abs(v - 0.03) < 0.055 && Math.abs(Math.abs(u) - 0.15) < 0.06) return Math.abs(u) > 0.17 && v > 0.04 && !dead ? [255, 250, 220, 1] : eye; // yeux
      if (Math.abs(v - 0.03) < 0.09 && Math.abs(u) < 0.27) return mix(dark, rgb(0x2a1a12), 0.6);                    // visière
      if (Math.abs(v + 0.11) < 0.02 && Math.abs(u) < 0.14) return dark;                                             // bouche-grille
    }
    if ((p.face === 'px' || p.face === 'nx') && Math.abs(p.y) < 0.05 && Math.abs(p.z) < 0.05) return light;          // boulons
    if (Math.abs(p.y + 0.17) < 0.012) return dark;                                                                   // jointure du crâne
    return metal(1951)(p);
  };
  const body = (p) => {
    if (p.face === 'pz' && Math.abs(p.x) < 0.11 && Math.abs(p.y) < 0.09) {
      // Plaque frontale : un petit cadran.
      return Math.hypot(p.x, p.y) < 0.05 ? (dead ? dark : [255, 190, 90, 1]) : mix(light, base, 0.4);
    }
    if (Math.abs(Math.abs(p.x) - 0.2) < 0.02 && Math.abs(Math.abs(p.y) - 0.15) < 0.02) return light;                 // rivets
    if (Math.abs(p.y - 0.12) < 0.01) return dark;                                                                    // soudure
    return metal(1961)(p);
  };
  const rod = (p) => (p.y > 0.06 ? mix(light, rgb(0xffe0c0), 0.3) : metal(1971)(p));
  const crate = (p) => {
    // Ballot porté : toile écrue serrée d'une ficelle.
    if (Math.abs(p.x) < 0.02 || Math.abs(p.y) < 0.02) return rgb(0x8a6a3a);
    return vnoise(p.mx * 40, p.my * 40, p.mz * 40, 1981) > 0.6 ? rgb(0xe8dcc0) : rgb(0xd4c6a4);
  };
  return {
    kind: 'golem_cuivre', density: 40, legSwing: 0.7,
    parts: [
      { name: 'legL', geo: 'gleg', size: [0.15, 0.3, 0.16], pivot: [0.12, 0.3, 0], center: [0, -0.15, 0], paint: metal(1941) },
      { name: 'legR', geo: 'gleg', size: [0.15, 0.3, 0.16], pivot: [-0.12, 0.3, 0], center: [0, -0.15, 0] },
      { name: 'body', size: [0.46, 0.4, 0.32], pivot: [0, 0.5, 0], paint: body },
      { name: 'head', parent: 'body', size: [0.6, 0.36, 0.46], pivot: [0, 0.2, 0], center: [0, 0.18, 0], paint: head },
      { name: 'nose', parent: 'head', size: [0.08, 0.14, 0.1], pivot: [0, 0.14, 0.23], center: [0, 0, 0.05], paint: metal(1945) },
      { name: 'rod', parent: 'head', size: [0.06, 0.26, 0.06], pivot: [0, 0.36, 0], center: [0, 0.13, 0], paint: rod },
      { name: 'rodTip', parent: 'rod', size: [0.12, 0.08, 0.12], pivot: [0, 0.26, 0], center: [0, 0.04, 0], paint: (p) => (dead ? dark : grain(p, 1977) > 0.5 ? light : rgb(0xffd8a8)) },
      { name: 'armL', geo: 'garm', parent: 'body', size: [0.11, 0.38, 0.12], pivot: [0.29, 0.14, 0], center: [0, -0.17, 0], paint: metal(1947) },
      { name: 'armR', geo: 'garm', parent: 'body', size: [0.11, 0.38, 0.12], pivot: [-0.29, 0.14, 0], center: [0, -0.17, 0] },
      { name: 'cargo', parent: 'body', size: [0.3, 0.26, 0.26], pivot: [0, -0.02, 0.32], paint: crate },
    ],
  };
}

/**
 * Gélisoufre : cube de gelée jaune soufre translucide (reflets, bulles, liseré plus dense aux arêtes) avec un
 * visage ; au centre, le bloc avalé (ses couleurs et un grain de texture) ou, à vide, une pépite de soufre.
 */
function gelisoufre(key) {
  const jelly = rgb(0xf0dc4a), jellyDeep = rgb(0xc8a820), jellyPale = rgb(0xfff4a0), ink = rgb(0x3a2a08);
  const shell = (p) => {
    const ax = Math.abs(p.x), ay = Math.abs(p.y), az = Math.abs(p.z);
    const edge = [ax, ay, az].sort((a, b) => b - a)[1] > 0.43;
    if (p.face === 'pz') {
      for (const ex of [-0.18, 0.18]) {
        const dx = (p.x - ex) / 0.07, dy = (p.y - 0.1) / 0.1;
        if (dx * dx + dy * dy < 1) return (p.x - ex) < -0.02 && p.y > 0.13 ? [255, 255, 230, 1] : ink;
      }
      if (Math.abs(p.y + 0.12) < 0.025 && Math.abs(p.x) < 0.12) return ink;
    }
    if (edge) return jellyDeep;
    if (p.face === 'py' && p.x < -0.15 && p.z < -0.15 && p.x > -0.35 && p.z > -0.35) return jellyPale;                  // reflet
    if (hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 1991) > 0.95) return jellyPale;      // bulles
    return vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1993) > 0.6 ? mix(jelly, jellyPale, 0.3) : jelly;
  };
  let core;
  const def = key ? BLOCK_DEFS.find((b) => b?.key === key) : null;
  if (def) {
    const hex = (h) => rgb(parseInt(String(h).slice(1), 16));
    const side = hex(def.colors?.side ?? '#888888'), top = hex(def.colors?.top ?? def.colors?.side ?? '#888888');
    core = (p) => {
      const c = p.face === 'py' ? top : p.face === 'ny' ? hex(def.colors?.bottom ?? def.colors?.side ?? '#888888') : side;
      const n = vnoise(p.mx * 26, p.my * 26, p.mz * 26, 1997), g = grain(p, 1999);
      return mul(c, (n > 0.6 ? 1.12 : n < 0.3 ? 0.84 : 1) * (0.94 + g * 0.1));
    };
  } else {
    core = (p) => (grain(p, 2001) > 0.6 ? [255, 236, 120, 1] : mix(jellyDeep, rgb(0xb08a10), vnoise(p.mx * 30, p.my * 30, p.mz * 30, 2003)));
  }
  const cs = def ? 0.5 : 0.22;
  return {
    kind: 'gelisoufre', density: 32,
    parts: [
      { name: 'core', size: [cs, cs, cs], pivot: [0, 0.44, 0], rot: def ? [0, 0.4, 0] : [0.5, 0.7, 0.3], paint: core },
      { name: 'body', size: [0.95, 0.95, 0.95], pivot: [0, 0.475, 0], paint: shell, shell: true },
      // Bulles qui montent lentement dans la gelée.
      { name: 'bubble0', geo: 'gbub', size: [0.07, 0.07, 0.07], pivot: [0.26, 0.2, 0.18], paint: () => [255, 250, 200, 1] },
      { name: 'bubble1', geo: 'gbub', size: [0.07, 0.07, 0.07], pivot: [-0.22, 0.3, -0.2] },
      { name: 'bubble2', geo: 'gbub', size: [0.07, 0.07, 0.07], pivot: [0.1, 0.1, -0.28] },
    ],
  };
}

/**
 * Flétrisseur : squelette noir charbon à trois crânes posés sur une barre d'épaules, colonne vertébrale et
 * côtes, queue osseuse. Os poreux veinés de gris, orbites où brûle une lueur blanche. Une carapace d'énergie
 * bleue (translucide) l'enveloppe pendant sa charge et quand son armure se lève.
 */
function fletrisseur() {
  const bone = rgb(0x1e1e22), boneLight = rgb(0x3a3a42), boneDark = rgb(0x101012), crack = rgb(0x4a4a56);
  const osPaint = (seed) => (p) => {
    const n = vnoise(p.mx * 18, p.my * 18, p.mz * 18, seed);
    if (n > 0.74) return boneLight;
    if (n < 0.2) return boneDark;
    return grain(p, seed + 1) > 0.93 ? crack : bone;
  };
  const skull = (big) => (p) => {
    if (p.face === 'pz') {
      const u = p.x / (big ? 1 : 0.78), v = p.y / (big ? 1 : 0.78);
      for (const ex of [-0.13, 0.13]) {
        if (Math.abs(u - ex) < 0.075 && Math.abs(v - 0.06) < 0.07) return Math.abs(u - ex) < 0.035 && Math.abs(v - 0.06) < 0.035 ? [235, 238, 250, 1] : [10, 10, 12];
      }
      if (Math.abs(v + 0.08) < 0.03 && Math.abs(u) < 0.03) return boneDark;                                          // nez
      if (v < -0.16 && v > -0.27 && Math.abs(u) < 0.2) return (Math.round(u * 40) % 2 === 0) ? rgb(0x8a8a92) : boneDark; // dents
    }
    return osPaint(2011)(p);
  };
  const aura = (p) => {
    const n = vnoise(p.mx * 6, p.my * 6, p.mz * 6, 2021);
    return n > 0.6 ? [150, 200, 255, 1] : n > 0.35 ? [70, 120, 240, 1] : [40, 70, 190, 1];
  };
  const parts = [
    { name: 'shoulders', size: [2.2, 0.3, 0.34], pivot: [0, 2.62, 0], paint: osPaint(2031) },
    { name: 'head', parent: 'shoulders', size: [0.62, 0.62, 0.62], pivot: [0, 0.15, 0], center: [0, 0.31, 0], paint: skull(true) },
    { name: 'headL', geo: 'wsk', parent: 'shoulders', size: [0.48, 0.48, 0.48], pivot: [0.98, 0.1, 0], center: [0, 0.24, 0], paint: skull(false) },
    { name: 'headR', geo: 'wsk', parent: 'shoulders', size: [0.48, 0.48, 0.48], pivot: [-0.98, 0.1, 0] , center: [0, 0.24, 0] },
    { name: 'spine', parent: 'shoulders', size: [0.2, 1.05, 0.2], pivot: [0, -0.1, 0], center: [0, -0.52, 0], rot: [0.18, 0, 0], paint: osPaint(2041) },
    { name: 'tail', parent: 'spine', size: [0.16, 0.95, 0.16], pivot: [0, -1.02, 0], center: [0, -0.47, 0], rot: [0.35, 0, 0], paint: osPaint(2051) },
  ];
  for (let i = 0; i < 3; i++) {
    parts.push({ name: `rib${i}`, geo: `wrib${i}`, parent: 'spine', size: [0.8 - i * 0.14, 0.1, 0.36], pivot: [0, -0.22 - i * 0.26, 0.1], paint: osPaint(2061 + i) });
  }
  // Armure : des plaques d'énergie bleue posées sur les os (visibles pendant la charge et à mi-vie).
  parts.push(
    { name: 'armor', parent: 'shoulders', size: [2.3, 0.4, 0.44], pivot: [0, 0, 0], paint: aura, shell: true },
    { name: 'armorChest', parent: 'spine', size: [0.9, 0.85, 0.46], pivot: [0, -0.5, 0.08], paint: aura, shell: true },
  );
  return { kind: 'fletrisseur', density: 16, parts };
}

/** Crâne tiré par le flétrisseur (clé 'bleu' : crâne bleu, plus lent et plus fort). */
function crane_fletrisseur(key) {
  const blue = key === 'bleu';
  const bone = blue ? rgb(0x3a6ad8) : rgb(0x1e1e22), light = blue ? rgb(0x7aa8ff) : rgb(0x3a3a42);
  const paint = (p) => {
    if (p.face === 'pz') {
      for (const ex of [-0.07, 0.07]) if (Math.abs(p.x - ex) < 0.04 && Math.abs(p.y - 0.03) < 0.04) return blue ? [200, 240, 255, 1] : [235, 238, 250, 1];
      if (p.y < -0.08 && Math.abs(p.x) < 0.1) return (Math.round(p.x * 50) % 2 === 0) ? rgb(0x8a8a92) : mul(bone, 0.6);
    }
    return vnoise(p.mx * 20, p.my * 20, p.mz * 20, 2071) > 0.62 ? light : bone;
  };
  return { kind: 'crane', density: 32, parts: [{ name: 'skull', size: [0.36, 0.36, 0.36], pivot: [0, 0.18, 0], paint }] };
}

const DEFS = {
  joueur,
  nuageon, nuageonnet, golem_cuivre, gelisoufre, fletrisseur, crane_fletrisseur,
  vache, vache_champignon, cochon, mouton, poulet, zombie, squelette, fleche,
  lapin, chevre, renard, perroquet, tortue, poisson, calmar, chauve_souris, villageois, loup, ours_polaire,
  araignee, rampeur, slime,
  cerf, canard, herisson, papillon, moussard,
  lama_marchand, marchand_ambulant: () => villageois('marchand'),
  cheval, ane, mule, chat, ocelot, saumon, poisson_tropical, poisson_globe, calmar_luisant, tetard, panda, tatou, dromadaire, lama, grenouille, axolotl, abeille, dauphin,
  beluga, orque, baleine, requin, raie, meduse, pieuvre, hippocampe, crabe, phoque,
  momie, noye, squelette_givre, sentinelle, bonhomme_givre, rodeur, herboriste, brigand, engoulevent, baudroie,
  lucine, fouisseur,
  cheval_zombie, cheval_squelette, villageois_zombie, araignee_venimeuse, lepisme, squelette_marais, squelette_sables,
  dromadaire_momie, sanglier_zombifie, groinard_barbare,
  pourfendeur, conjureur, tourmentin, saccageur, veilleur, grand_veilleur, nautile, nautile_zombie,
  guetteur, bourrasque, souche_errante, mite_ombre, clapet,
  dragon_braise, dragon_givre, dragon_tempete, dragon_obsidienne, dragon_jade,
  bateau, wagonnet,
  groinard, groinard_zombifie, sanglier_ardent, flambeur, squelette_fletri, cube_magma, spectre, arpenteur, boule_feu,
  juge, avocat, greffier, gendarme, agent_antiterroriste, citoyen, vice_de_procedure, pile_de_dossiers, boulette_papier,
  prevenu_en_fuite, grand_contentieux: pile_de_dossiers,
};
// Ιωάννα : créatures et projectiles (src/entity/ioannaModels.js).
Object.assign(DEFS, ioannaModels({ rgb, mix, mul, hash, vnoise, eyes, glow, headPainter, legPainter, armPainter, person, quadAnimal, SKINS }));
// Άβυσσος : créatures, corps du Léviathan et jet de pression (src/entity/abyssModels.js).
Object.assign(DEFS, abyssModels({ rgb, mix, mul, hash, vnoise }));
const cache = new Map();

/** Espèces qui ont un modèle (tests). */
export const MODEL_TYPES = Object.keys(DEFS);

/** Prépare (une fois par espèce et par robe) géométries peintes et textures. `key` : robe, tonte, etc. */
function prepare(type, key = '') {
  const id = `${type}|${key}`;
  let entry = cache.get(id);
  if (entry) return entry;
  const make = DEFS[type];
  if (!make) throw new Error(`Modèle inconnu : ${type}`);
  const def = make(key || undefined);
  const atlas = new Atlas(def.atlas);
  const geos = new Map();
  const origins = new Map(); // position du pivot de chaque pièce dans le repère du modèle (au repos)
  const paints = new Map();  // peinture partagée par les pièces d'une même géométrie
  def.parts.forEach((part, n) => {
    const base = part.parent ? origins.get(part.parent) : [0, 0, 0];
    const pivot = [base[0] + part.pivot[0], base[1] + part.pivot[1], base[2] + part.pivot[2]];
    origins.set(part.name, pivot);
    const gk = part.geo ?? part.name;
    if (part.paint) paints.set(gk, part.paint);
    if (!geos.has(gk)) {
      const c = part.center ?? [0, 0, 0];
      geos.set(gk, paintedBox(atlas, part.size, [pivot[0] + c[0], pivot[1] + c[1], pivot[2] + c[2]], def.density, paints.get(gk), n, def.legacy));
    }
  });
  entry = {
    def, geos,
    map: atlas.texture(atlas.color),
    glow: atlas.texture(atlas.glow),
  };
  cache.set(id, entry);
  return entry;
}

/**
 * Face avant (+Z) d'une pièce, repeinte à `density` pixels par bloc (les peintures qui comptent les pixels
 * gardent leur dessin, comme pour `legacy`) : visages des screamers et halos des yeux (gameplay/frissons.js).
 * Rend { W, H, size: [l, h, p], center, pixels: [[r, g, b, lumineux]] ligne par ligne, glow: [{ x, y, z, c }] }
 * (positions dans le repère de l'articulation de la pièce), ou null si l'espèce ou la pièce n'existe pas.
 */
export function sampleFace(type, key = '', partName = 'head', density = 0) {
  if (!DEFS[type]) return null;
  const { def } = prepare(type, key);
  const origins = new Map();
  let part = null, paint = null, origin = null;
  for (const pt of def.parts) {
    const base = pt.parent ? origins.get(pt.parent) : [0, 0, 0];
    const pivot = [base[0] + pt.pivot[0], base[1] + pt.pivot[1], base[2] + pt.pivot[2]];
    origins.set(pt.name, pivot);
    if (pt.name === partName) {
      part = pt;
      const c = pt.center ?? [0, 0, 0];
      origin = [pivot[0] + c[0], pivot[1] + c[1], pivot[2] + c[2]];
    }
  }
  if (!part) return null;
  paint = part.paint ?? def.parts.find((pt) => (pt.geo ?? pt.name) === (part.geo ?? part.name) && pt.paint)?.paint;
  if (!paint) return null;
  const [w, h, d] = part.size;
  const face = FACES[4]; // pz
  const legacy = def.legacy || (density && density !== def.density ? def.density : 0);
  const dens = density || def.density;
  const W = Math.max(1, Math.round(w * dens)), H = Math.max(1, Math.round(h * dens));
  const c0 = part.center ?? [0, 0, 0];
  const pixels = [], glow = [];
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const [x, y, z] = face.pos((i + 0.5) / W, (j + 0.5) / H, w, h, d);
      const p = { face: 'pz', i, j, W, H, x, y, z, mx: origin[0] + x, my: origin[1] + y, mz: origin[2] + z };
      if (legacy) {
        p.W = Math.max(1, Math.round(w * legacy)); p.H = Math.max(1, Math.round(h * legacy));
        p.i = Math.min(p.W - 1, Math.floor(((i + 0.5) / W) * p.W)); p.j = Math.min(p.H - 1, Math.floor(((j + 0.5) / H) * p.H));
      }
      let c = paint(p);
      const lit = !!c[3];
      if (!lit) c = mul(c, 0.93 + 0.14 * grain(p, 0));
      pixels.push([Math.round(Math.max(0, Math.min(255, c[0]))), Math.round(Math.max(0, Math.min(255, c[1]))), Math.round(Math.max(0, Math.min(255, c[2]))), lit]);
      if (lit) glow.push({ i, j, x: c0[0] + x, y: c0[1] + y, z: c0[2] + z, c: [c[0], c[1], c[2]] });
    }
  }
  return { W, H, size: part.size, center: c0, pixels, glow };
}

/**
 * Construit une instance de modèle : { group, parts: { nom: Group }, material, shell, kind, def, emissiveBase }.
 * Les géométries et textures sont partagées par espèce et par robe ; les matériaux sont propres à l'instance
 * (teinte). `shell` : matériau translucide des pièces `shell` (gelée du slime), ou null.
 */
/**
 * Espèces à préchauffer (render/warmObjects.js) : une créature ordinaire et une à pièces translucides,
 * trouvées en lisant les définitions, sans construire tous les modèles.
 */
export function warmModelTypes() {
  let plain = null, shell = null;
  for (const [type, make] of Object.entries(DEFS)) {
    let def;
    try { def = make(undefined); } catch { continue; }
    if (def.parts.some((p) => p.shell)) shell ??= type; else plain ??= type;
    if (plain && shell) break;
  }
  return [plain, shell].filter(Boolean);
}

export function buildModel(type, key = '') {
  const { def, geos, map, glow } = prepare(type, key);
  const material = new THREE.MeshLambertMaterial({
    map, emissiveMap: glow, emissive: new THREE.Color(0xffffff), emissiveIntensity: EMISSIVE,
  });
  let shell = null;
  const group = new THREE.Group();
  const parts = {};
  for (const part of def.parts) {
    const joint = new THREE.Group();
    joint.position.fromArray(part.pivot);
    joint.rotation.order = 'YXZ';
    if (part.rot) joint.rotation.set(part.rot[0], part.rot[1], part.rot[2]);
    joint.userData.rest = part.rot ?? [0, 0, 0];
    joint.userData.pos = part.pivot;
    let mat = material;
    if (part.shell) {
      shell ??= new THREE.MeshLambertMaterial({
        map, emissiveMap: glow, emissive: new THREE.Color(0xffffff), emissiveIntensity: EMISSIVE,
        transparent: true, opacity: 0.62, depthWrite: false,
      });
      mat = shell;
    }
    const mesh = new THREE.Mesh(geos.get(part.geo ?? part.name), mat);
    if (part.center) mesh.position.fromArray(part.center);
    mesh.castShadow = !part.shell;
    mesh.receiveShadow = false;
    if (part.shell) mesh.renderOrder = 1; // après le noyau opaque
    joint.add(mesh);
    (part.parent ? parts[part.parent] : group).add(joint);
    parts[part.name] = joint;
  }
  return { group, parts, material, shell, kind: def.kind, def, emissiveBase: EMISSIVE };
}

/** Libère les matériaux d'une instance (géométries et textures restent en cache). */
export function disposeModel(model) {
  model.group.removeFromParent();
  model.material.dispose();
  model.shell?.dispose();
}

// --- Allures du cheval ------------------------------------------------------------------------------
// Décalage de phase de chaque jambe (en fraction de foulée) pour le pas (quatre temps), le trot (diagonales)
// et le galop (bipèdes postérieur puis antérieur, avec projection) ; on passe de l'un à l'autre selon la vitesse.
const HORSE_GAITS = {
  pas: { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 },
  trot: { FL: 0, BR: 0, FR: 0.5, BL: 0.5 },
  galop: { BL: 0, BR: 0.12, FL: 0.42, FR: 0.54 },
};
const lerp = (a, b, t) => a + (b - a) * t;

function animateHorse(P, s, hit) {
  const speed = s.speed ?? 0, amt = s.amount ?? 0, t = s.time ?? 0;
  const trot = Math.min(1, Math.max(0, (speed - 2.4) / 1.6));
  const gal = Math.min(1, Math.max(0, (speed - 5) / 1.8));
  const air = s.airborne ? 1 : 0;
  const graze = s.graze ?? 0;
  const amp = lerp(lerp(0.32, 0.5, trot), 0.78, gal) * amt;
  const lift = lerp(lerp(0.9, 1.3, trot), 1.6, gal) * amt;
  // Repos : le cheval met un postérieur au repos (hanche basse, sabot en pince), en alternant.
  const idle = Math.max(0, 1 - amt * 3) * (1 - graze) * (1 - air);
  const restLeg = Math.floor(t / 9) % 2 ? 'BL' : 'BR';
  for (const L of ['FL', 'FR', 'BL', 'BR']) {
    const front = L[0] === 'F';
    const off = lerp(lerp(HORSE_GAITS.pas[L], HORSE_GAITS.trot[L], trot), HORSE_GAITS.galop[L], gal) * Math.PI * 2;
    const ph = s.walk + off;
    const swing = Math.sin(ph) * amp;                     // + : jambe en arrière
    const flex = Math.max(0, -Math.cos(ph)) * lift;       // jambe ramenée en avant : on plie
    const upper = P[`leg${L}`], shin = P[`shin${L}`], fet = P[`fet${L}`], hoof = P[`hoof${L}`];
    const r = upper.userData.rest[0], rs = shin.userData.rest[0], rf = fet.userData.rest[0], rh = hoof.userData.rest[0];
    if (front) {
      // Saut : antérieurs repliés sous le poitrail.
      upper.rotation.x = lerp(r + swing - flex * 0.25 + graze * (L === 'FL' ? -0.2 : 0.16), -0.75, air);
      shin.rotation.x = lerp(rs + flex * 1.1, 1.7, air);
      fet.rotation.x = lerp(rf + flex * 0.5, 0.5, air);
      hoof.rotation.x = rh + flex * 0.2;
    } else {
      const cock = L === restLeg ? idle : 0;
      upper.rotation.x = lerp(r + swing - flex * 0.2, 0.75, air) - cock * 0.1;
      shin.rotation.x = lerp(rs - flex * 0.55, -0.35, air) - cock * 0.12;
      fet.rotation.x = lerp(rf + flex * 0.7, 0.4, air) + cock * 0.5;
      hoof.rotation.x = rh + flex * 0.25 + cock * 0.55;
    }
  }
  // Tronc : léger tangage au galop, petit balancement au pas, respiration au repos.
  const b = P.body;
  b.rotation.x = Math.sin(s.walk) * 0.06 * gal - air * 0.12;
  b.rotation.z = Math.sin(s.walk) * 0.015 * amt * (1 - gal);
  b.position.y = b.userData.pos[1] - Math.abs(Math.sin(s.walk)) * 0.02 * amt + gal * Math.sin(s.walk * 2) * 0.025;
  P.belly.scale.set(1 + Math.sin(t * 1.6) * 0.03, 1, 1);
  // Encolure : elle hoche au pas, s'étire au galop, descend jusqu'à l'herbe pour brouter.
  const nod = Math.sin(s.walk * 2) * 0.05 * amt * (1 - gal) + Math.sin(s.walk) * 0.08 * gal;
  P.neck.rotation.x = P.neck.userData.rest[0] + graze * 1.75 + nod + gal * 0.22 - s.headPitch * 0.35 - (s.riding ? 0.12 : 0);
  P.neck.rotation.y = s.headYaw * 0.45;
  P.neckUp.rotation.x = graze * 0.3 - s.headPitch * 0.25;
  const head = P.head, hr = head.userData.rest;
  head.rotation.y = hr[1] + s.headYaw * 0.55;
  head.rotation.x = hr[0] - s.headPitch * 0.4 - graze * 0.95 - gal * 0.12 - hit * 0.6 - (s.riding ? 0.1 : 0);
  head.scale.setScalar(s.baby ? 1.45 : 1);
  // Mâchonnement en broutant ; ébrouement de temps en temps.
  P.chin.rotation.x = graze * (0.12 + Math.sin(t * 9) * 0.12);
  const snort = Math.max(0, Math.sin(t * 0.7 + 2)) ** 30;
  P.nose.scale.set(1 + snort * 0.08, 1, 1);
  // Oreilles : mobiles chacune de son côté ; couchées au galop.
  const flickL = Math.max(0, Math.sin(t * 1.3 + 1)) ** 10, flickR = Math.max(0, Math.sin(t * 1.1 + 3)) ** 10;
  P.earL.rotation.x = P.earL.userData.rest[0] + gal * 0.7 - hit * 0.6;
  P.earR.rotation.x = P.earR.userData.rest[0] + gal * 0.7 - hit * 0.6;
  P.earL.rotation.y = flickL * 0.9; P.earR.rotation.y = -flickR * 0.9;
  // Queue : coups de queue contre les mouches (le haut d'abord, la mèche suit), portée haute au galop.
  const fly = Math.max(0, Math.sin(t * 0.9)) ** 6;
  const sw = Math.sin(t * 6.5) * 0.45 * fly + Math.sin(t * 1.4) * 0.06;
  P.tail.rotation.z = sw;
  P.tail.rotation.x = P.tail.userData.rest[0] + gal * 0.3 + air * 0.15 + amt * 0.08;
  P.tail2.rotation.z = Math.sin(t * 6.5 - 0.9) * 0.35 * fly;
  P.tail2.rotation.x = P.tail2.userData.rest[0] + gal * 0.15;
  P.tail3.rotation.z = Math.sin(t * 6.5 - 1.8) * 0.3 * fly;
  P.tail3.rotation.x = P.tail3.userData.rest[0] + gal * 0.1 + Math.sin(s.walk) * 0.1 * amt;
  P.mane.rotation.z = P.maneUp.rotation.z = Math.sin(s.walk * 2) * 0.05 * gal;
}

/**
 * Anime un modèle. `s` : { walk (phase, rad), amount (0..1 intensité de marche), headYaw, headPitch, time,
 * airborne, attack (0..1), aiming (0..1), graze (0..1), sit (0..1), flying, hanging, inWater, vy, speed, baby,
 * charge (0..1 : flambeur, spectre avant le tir ; vice de procédure qui se froisse), barter (groinard qui examine
 * un lingot), cold (arpenteur), counsel (avocat qui rédige) }.
 */
export function animateModel(model, s) {
  const P = model.parts;
  const swing = Math.sin(s.walk) * (model.def.legSwing ?? 0.5) * s.amount;
  const hit = Math.sin(Math.PI * (s.attack ?? 1)); // 0 au repos, 1 au milieu d'un coup
  if (P.head) {
    const rest = P.head.userData.rest;
    P.head.rotation.y = rest[1] + s.headYaw;
    P.head.rotation.x = rest[0] - s.headPitch + (s.graze ?? 0) * 0.9;
    // Le petit a une grosse tête (proportions d'un jeune animal).
    P.head.scale.setScalar(s.baby ? 1.5 : 1);
  }
  switch (model.kind) {
    case 'quad': {
      const sit = s.sit ?? 0;
      P.legFL.rotation.x = swing; P.legBR.rotation.x = swing * (1 - sit) - 1.3 * sit;
      P.legFR.rotation.x = -swing; P.legBL.rotation.x = -swing * (1 - sit) - 1.3 * sit;
      if (sit > 0 && P.body) {
        // Assis (loup) : l'arrière-train s'abaisse, le buste se redresse.
        P.body.rotation.x = -0.45 * sit;
        P.body.position.y = P.body.userData.pos[1] - 0.16 * sit;
        P.legBL.position.y = P.legBR.position.y = P.legBL.userData.pos[1] - 0.2 * sit;
      } else if (P.body) {
        P.body.rotation.x = 0;
        P.body.position.y = P.body.userData.pos[1];
        if (P.legBL.userData.pos) P.legBL.position.y = P.legBR.position.y = P.legBL.userData.pos[1];
      }
      if (P.head && hit > 0) P.head.rotation.x -= hit * 0.5; // coup de tête / de crocs
      if (model.def.rears && hit > 0) { P.legFL.rotation.x -= hit * 1.2; P.legFR.rotation.x -= hit * 1.2; } // l'ours se dresse
      if (P.tail) {
        const rest = P.tail.userData.rest;
        P.tail.rotation.z = Math.sin(s.time * 2.4) * 0.22 + swing * 0.3;
        P.tail.rotation.x = rest[0];
      }
      if (P.earL) {
        const flick = Math.max(0, Math.sin(s.time * 1.7 + 1)) ** 8 * 0.4;
        P.earL.rotation.z = P.earL.userData.rest[2] - flick;
        P.earR.rotation.z = P.earR.userData.rest[2] + flick;
      }
      break;
    }
    case 'horse': {
      animateHorse(P, s, hit);
      break;
    }
    case 'butterfly': {
      // Ailes repliées au-dessus du dos au repos, battements rapides en vol.
      const fly = s.flying || s.airborne;
      const beat = fly ? 0.35 + Math.sin(s.time * 24) * 0.95 : 1.25 + Math.sin(s.time * 1.3) * 0.12;
      P.wingL.rotation.z = beat; P.wingR.rotation.z = -beat;
      P.body.rotation.x = fly ? -0.25 : 0;
      break;
    }
    case 'bird': {
      const fly = s.airborne || s.flying;
      P.legL.rotation.x = fly ? 0.6 : swing; P.legR.rotation.x = fly ? 0.6 : -swing;
      const flap = fly ? 1.0 + Math.sin(s.time * 34) * 0.7 : 0;
      P.wingL.rotation.z = flap; P.wingR.rotation.z = -flap;
      P.head.position.z = P.head.userData.pos[2] + Math.sin(s.walk * 2) * 0.03 * s.amount; // tête qui picore
      P.tail.rotation.x = P.tail.userData.rest[0] + Math.sin(s.time * 3) * 0.05 + (fly ? 0.3 : 0);
      break;
    }
    case 'rabbit': {
      const air = s.airborne ? 1 : 0;
      P.legBL.rotation.x = P.legBR.rotation.x = 0.9 * air;   // les pattes arrière se détendent
      P.legFL.rotation.x = P.legFR.rotation.x = -0.7 * air;
      const ear = Math.max(-0.4, Math.min(0.4, (s.vy ?? 0) * 0.08));
      P.earL.rotation.x = P.earR.rotation.x = P.earL.userData.rest[0] - ear;
      P.body.rotation.x = P.body.userData.rest[0] - 0.25 * air;
      break;
    }
    case 'turtle': {
      const paddle = s.inWater ? Math.sin(s.time * 5) * 0.6 : Math.sin(s.walk) * 0.35 * s.amount;
      P.legFL.rotation.y = paddle; P.legFR.rotation.y = -paddle;
      P.legBL.rotation.y = -paddle * 0.7; P.legBR.rotation.y = paddle * 0.7;
      const flap = s.inWater ? Math.sin(s.time * 5 + 1) * 0.3 : 0;
      P.legFL.rotation.z = flap; P.legFR.rotation.z = -flap;
      break;
    }
    case 'fish': {
      const beat = s.inWater ? 6 + (s.speed ?? 0) * 6 : 22;
      P.tail.rotation.y = Math.sin(s.time * beat) * (s.inWater ? 0.45 : 0.8);
      P.finL.rotation.z = Math.sin(s.time * 7) * 0.4; P.finR.rotation.z = -P.finL.rotation.z;
      break;
    }
    case 'squid': {
      // Les tentacules s'ouvrent puis se referment : la poussée du calmar.
      const pulse = s.inWater ? 0.25 + 0.55 * Math.max(0, Math.sin(s.time * 2.6)) : 0.05;
      for (let k = 0; k < 8; k++) {
        const t = P[`t${k}`];
        t.rotation.x = pulse + Math.sin(s.time * 3 + k) * 0.06;
      }
      break;
    }
    case 'bat': {
      if (s.hanging) {
        P.wingL.rotation.set(0, -1.25, -0.2); P.wingR.rotation.set(0, 1.25, 0.2);
        P.tipL.rotation.y = -1.4; P.tipR.rotation.y = 1.4;
      } else {
        const f = Math.sin(s.time * 26);
        P.wingL.rotation.set(0, 0, f * 0.9); P.wingR.rotation.set(0, 0, -f * 0.9);
        P.tipL.rotation.y = 0; P.tipR.rotation.y = 0;
        P.tipL.rotation.z = f * 0.5; P.tipR.rotation.z = -f * 0.5;
      }
      break;
    }
    case 'guetteur': {
      // Guetteur : pas lourds, longs bras ballants ; il renifle tête levée, oreilles qui frémissent ; avant
      // l'onde sonore il gonfle la poitrine et rejette la tête en arrière.
      const ch = Math.min(1, s.charge ?? 0), sniff = s.sniff ?? 0, anger = s.anger ?? 0;
      P.legL.rotation.x = swing * 0.8; P.legR.rotation.x = -swing * 0.8;
      P.armL.rotation.x = -swing * 0.7 - hit * 1.9 - ch * 0.5; P.armR.rotation.x = swing * 0.7 - hit * 1.9 - ch * 0.5;
      P.armL.rotation.z = -0.08 - ch * 0.5; P.armR.rotation.z = 0.08 + ch * 0.5;
      P.torso.rotation.x = 0.12 * s.amount - ch * 0.25 + hit * 0.3;
      P.torso.scale.set(1 + ch * 0.12, 1, 1 + ch * 0.35);
      P.head.rotation.x = -sniff * 0.45 - ch * 0.55 + Math.sin(s.time * 1.3) * 0.04;
      P.head.rotation.y = sniff * Math.sin(s.time * 3) * 0.35;
      const quiver = Math.sin(s.time * (6 + anger * 30)) * (0.08 + anger * 0.2 + sniff * 0.15);
      P.earL.rotation.z = P.earL.userData.rest[2] + quiver; P.earR.rotation.z = P.earR.userData.rest[2] - quiver;
      break;
    }
    case 'bourrasque': {
      // Bourrasque : les anneaux de vent tournent à des vitesses différentes, les tiges gravitent, la tête flotte.
      const t = s.time;
      P.w1.rotation.y = t * 4; P.w2.rotation.y = -t * 5.5; P.w3.rotation.y = t * 7; P.w4.rotation.y = -t * 9;
      for (const [k, n] of [['w2', 1], ['w3', 2], ['w4', 3]]) P[k].position.x = P[k].userData.pos[0] + Math.sin(t * 3 + n) * 0.04 * n;
      P.orbit.rotation.y = t * 2.4;
      for (const k of ['rod0', 'rod1', 'rod2']) P[k].rotation.y = t * 3;
      P.head.position.y = P.head.userData.pos[1] + Math.sin(t * 2.2) * 0.05;
      P.head.rotation.x = -hit * 0.5;
      break;
    }
    case 'souche': {
      // Souche errante : démarche raide et saccadée (pose par crans), bras longs ; figée, elle ne bouge plus d'un poil.
      if (s.frozen) break;
      const step = Math.round(s.walk * 2) / 2, sw = Math.sin(step) * 0.55 * s.amount;
      P.legL.rotation.x = sw; P.legR.rotation.x = -sw;
      P.armL.rotation.x = -sw * 0.8 - hit * 1.6; P.armR.rotation.x = sw * 0.8 - hit * 1.6;
      P.torso.rotation.z = Math.sin(step) * 0.06 * s.amount;
      const twitch = Math.sin(s.time * 0.7) > 0.96 ? Math.sin(s.time * 40) * 0.25 : 0;              // tic de la tête
      P.head.rotation.z = twitch; P.head.rotation.y = Math.sin(s.time * 0.4) * 0.3;
      break;
    }
    case 'clapet': {
      // Clapet : le couvercle s'entrouvre, la tête monte guetter ; il tressaute quand il tire.
      const o = Math.max(0, Math.min(1, s.open ?? 0));
      P.lid.rotation.x = -o * 1.05 - hit * 0.15;
      P.headc.position.y = P.headc.userData.pos[1] + o * 0.18;
      P.headc.rotation.y = (s.headYaw ?? 0) * o;
      break;
    }
    case 'vex': {
      // Tourmentin : ailes qui vibrent, corps qui flotte ; en charge, la lame pointe vers l'avant.
      const flap = Math.sin(s.time * 34) * 0.55, ch = s.charge ?? 0;
      P.wingL.rotation.y = P.wingL.userData.rest[1] + flap; P.wingR.rotation.y = P.wingR.userData.rest[1] - flap;
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 3) * 0.03;
      P.head.position.y = P.head.userData.pos[1] + Math.sin(s.time * 3) * 0.03;
      P.armR.rotation.x = -0.4 - ch * 1.2 - hit * 0.8 + Math.sin(s.time * 2) * 0.1;
      P.armL.rotation.x = -0.2 - ch * 0.4 + Math.sin(s.time * 2 + 1) * 0.1;
      P.tail.rotation.x = P.tail.userData.rest[0] + Math.sin(s.time * 5) * 0.15 + ch * 0.4;
      P.body.rotation.x = ch * 0.35;
      break;
    }
    case 'saccageur': {
      // Saccageur : pas lourds, tête qui dodeline ; rugissement : tête levée, gueule grande ouverte.
      P.legFL.rotation.x = swing; P.legBR.rotation.x = swing; P.legFR.rotation.x = -swing; P.legBL.rotation.x = -swing;
      const roar = s.roar ?? 0;
      P.neck.rotation.x = Math.sin(s.walk * 2) * 0.05 * s.amount - roar * 0.55 + hit * 0.35;
      P.jaw.rotation.x = Math.max(hit * 0.5, roar * 0.75) + Math.sin(s.time * 1.3) * 0.03;
      P.head.rotation.z = roar * Math.sin(s.time * 30) * 0.06;
      P.tail.rotation.z = Math.sin(s.time * 2) * 0.2;
      break;
    }
    case 'veilleur': {
      // Veilleur : la queue ondule ; les épines rentrent quand il nage vite et sortent quand il charge son rayon.
      const beat = Math.sin(s.time * (s.inWater ? 5 : 14));
      P.t1.rotation.y = beat * 0.25; P.t2.rotation.y = beat * 0.35; P.t3.rotation.y = beat * 0.45;
      const out = Math.min(1, Math.max(0.35, 1 - (s.speed ?? 0) * 0.4 + (s.charge ?? 0)));
      for (let k = 0; k < 12; k++) P[`spike${k}`].scale.z = out;
      P.pupil.position.x = Math.max(-0.12, Math.min(0.12, s.headYaw * 0.12));
      P.pupil.position.y = Math.max(-0.1, Math.min(0.1, s.headPitch * 0.12));
      break;
    }
    case 'nautile': {
      // Nautile : les tentacules ondulent ; il tangue doucement dans l'eau.
      for (let k = 0; k < 8; k++) {
        const t = P[`tent${k}`];
        t.rotation.x = t.userData.rest[0] + Math.sin(s.time * 4 + k * 0.8) * 0.18;
        t.rotation.y = t.userData.rest[1] + Math.cos(s.time * 3 + k) * 0.1;
      }
      P.shell.rotation.x = Math.sin(s.time * 1.2) * 0.05 - (s.speed ?? 0) * 0.04;
      break;
    }
    case 'silverfish': {
      // Lépisme : le corps ondule d'un anneau à l'autre, plus vite et plus fort quand il court ; les antennes palpent.
      const sp = 9 + s.amount * 16, amp = 0.1 + s.amount * 0.32;
      P.s0.rotation.y = Math.sin(s.time * sp) * amp * 0.4;
      ['s1', 's2', 's3', 's4'].forEach((n, k) => { P[n].rotation.y = Math.sin(s.time * sp - (k + 1) * 1.1) * amp; });
      P.antL.rotation.x = P.antL.userData.rest[0] + Math.sin(s.time * 7) * 0.2;
      P.antR.rotation.x = P.antR.userData.rest[0] + Math.sin(s.time * 7 + 1.3) * 0.2;
      P.antL.rotation.y = P.antL.userData.rest[1] + Math.sin(s.time * 5) * 0.15;
      P.antR.rotation.y = P.antR.userData.rest[1] - Math.sin(s.time * 5 + 0.7) * 0.15;
      break;
    }
    case 'villager': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      P.torso.rotation.z = Math.sin(s.walk) * 0.03 * s.amount;
      break;
    }
    case 'spider': {
      // Marche en quinconce : les pattes 0, 2, 5, 7 avancent pendant que 1, 3, 4, 6 reculent.
      const climb = s.airborne ? 0.15 : 0;
      for (let k = 0; k < 8; k++) {
        const leg = P[`leg${k}`], rest = leg.userData.rest;
        const side = k < 4 ? 1 : -1, phase = (k % 2 === 0) === (k < 4) ? 1 : -1;
        const sw = Math.sin(s.walk * 1.5) * phase * 0.35 * s.amount;
        leg.rotation.y = rest[1] + sw;
        leg.rotation.z = rest[2] + side * (Math.max(0, Math.cos(s.walk * 1.5) * phase) * 0.3 * s.amount + climb);
      }
      if (P.fangL) { P.fangL.rotation.z = -hit * 0.5; P.fangR.rotation.z = hit * 0.5; }
      break;
    }
    case 'player': {
      // Joueur : bras ballants ; coups selon l'arme (taille d'épée, coup de hache, estoc de lance, coup
      // de poing ou d'outil) ; arc bandé, arbalète chargée ou en chargement ; bouclier levé ; manger,
      // boire ; accroupi (buste penché).
      const sneak = s.sneak ?? 0;
      const aim = s.aim ?? 0, block = s.block ?? 0, load = s.load ?? 0, eat = s.eat ?? 0, drink = s.drink ?? 0;
      const kind = s.swingKind ?? 'default';
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const hold = s.holding ? 0.25 : 0;
      // Bras droit : balancement, puis le geste en cours.
      let rx = swing * 0.9 - hold, ry = 0, rz = 0.05;
      const sb = s.swingBody; // geste par images clés (vues du joueur) : armé, frappe, accompagnement
      if (sb) { rx += sb.armX; ry += sb.armY; rz += sb.armZ; }
      else if (kind === 'slash') { rx -= hit * 1.5; ry = -0.9 + 1.8 * (s.attack ?? 1); rz += hit * 0.5; ry *= hit; }
      else if (kind === 'chop') { rx -= hit * 2.6 - Math.max(0, (s.attack ?? 1) - 0.5) * 2; }
      else if (kind === 'thrust') { rx = rx * (1 - hit) - hit * 1.45; }
      else { rx -= hit * 1.6; ry = hit * 0.4; rz += hit * 0.2; }
      const level = -Math.PI / 2 - s.headPitch; // bras à l'horizontale du regard
      // Arc : le bras droit tire la corde vers la joue (il se replie vers le visage avec la tension), puis
      // file vers l'arrière à la décoche.
      const pull = s.bowString ?? 0, rel = s.bowRelease ?? 0;
      rx = rx * (1 - aim) + (level - 0.05 * pull + 0.25 * rel) * aim;
      ry = ry * (1 - aim) + (0.3 + 0.75 * pull - 0.5 * rel) * aim; // vers l'intérieur
      rx = rx * (1 - block) - 1.05 * block; ry = ry * (1 - block) + 0.55 * block;
      rx = rx * (1 - load) - 0.75 * load; ry = ry * (1 - load) + 0.35 * load;
      // Trident levé : bras armé au-dessus de la tête, un peu en arrière, prêt à lancer.
      const spear = s.spear ?? 0;
      rx = rx * (1 - spear) + (-2.85 - s.headPitch * 0.4) * spear; ry *= 1 - spear; rz = rz * (1 - spear) + 0.12 * spear;
      rx -= eat * 1.3 + drink * 1.6; ry += eat * 0.5 + drink * 0.45;
      P.armR.rotation.x = rx; P.armR.rotation.y = ry; P.armR.rotation.z = rz;
      // Bras gauche : il tient l'arc ou l'arbalète (le droit tire la corde) ou aide à charger.
      const lAim = Math.max(aim, load * 0.8);
      P.armL.rotation.x = (-swing * 0.9 - 0.1 * sneak) * (1 - lAim) + (level - pull * 0.04 + rel * 0.3) * aim - 0.9 * load;
      P.armL.rotation.y = -0.45 * aim - 0.45 * load;
      P.armL.rotation.z = -0.05;
      P.torso.rotation.x = 0.45 * sneak;
      if (sb) { P.torso.rotation.y = sb.torsoY; P.torso.rotation.x += sb.torsoX; }
      else {
        P.torso.rotation.y = kind === 'slash' ? -hit * 0.5 : kind === 'chop' ? 0 : -hit * 0.35;
        if (kind === 'chop') P.torso.rotation.x += hit * 0.25;
      }
      // Marche : le corps monte et descend à chaque pas, les épaules tournent à l'opposé des hanches,
      // la tête reste stable. Au repos : respiration (épaules qui se soulèvent, bras qui s'écartent à peine).
      const amt = s.amount ?? 0;
      const bob = (Math.abs(Math.cos(s.walk)) - 1) * 0.035 * amt;
      const breath = Math.sin((s.time ?? 0) * 1.7) * (1 - Math.min(1, amt));
      const twist = Math.sin(s.walk) * 0.09 * amt;
      P.torso.rotation.y += twist;
      P.torso.position.y = P.torso.userData.pos[1] + bob;
      P.head.rotation.y -= twist * 0.6;
      P.head.rotation.x += breath * 0.015;
      P.head.position.z = P.head.userData.pos[2] + 0.28 * sneak;
      P.head.position.y = P.head.userData.pos[1] - 0.1 * sneak + bob + breath * 0.004;
      for (const a of [P.armL, P.armR]) { a.position.z = a.userData.pos[2] + 0.28 * sneak; a.position.y = a.userData.pos[1] - 0.1 * sneak + bob + breath * 0.006; }
      P.armL.rotation.z -= 0.03 + breath * 0.02;
      P.armR.rotation.z += 0.03 + breath * 0.02;
      // Pieds : la pointe se relève quand la jambe passe devant.
      if (P.shoeL) { P.shoeL.rotation.x = Math.min(0, swing) * 0.5; P.shoeR.rotation.x = Math.min(0, -swing) * 0.5; }
      for (const l of [P.legL, P.legR]) l.position.z = l.userData.pos[2] - 0.12 * sneak;
      // Fouille d'un coffre : buste penché, tête baissée, les deux bras plongés devant soi qui remuent
      // en décalé ; un objet pris : un bras plonge plus loin et remonte.
      const rum = s.rummage ?? 0;
      if (rum > 0.001) {
        const t = s.time ?? 0, g = s.grab ?? 0, gs = s.grabSide ?? 1;
        const digR = Math.sin(t * 7.5), digL = Math.sin(t * 7.5 + 2.2);
        const reach = -1.05;
        const mix = (a, b) => a * (1 - rum) + b * rum;
        P.armR.rotation.x = mix(P.armR.rotation.x, reach + digR * 0.22 - (gs > 0 ? g * 0.45 : 0));
        P.armR.rotation.y = mix(P.armR.rotation.y, -0.25 + Math.sin(t * 3.7) * 0.15);
        P.armR.rotation.z = mix(P.armR.rotation.z, 0.08);
        P.armL.rotation.x = mix(P.armL.rotation.x, reach + digL * 0.22 - (gs < 0 ? g * 0.45 : 0));
        P.armL.rotation.y = mix(P.armL.rotation.y, 0.25 + Math.sin(t * 3.7 + 1.4) * 0.15);
        P.armL.rotation.z = mix(P.armL.rotation.z, -0.08);
        P.torso.rotation.x += rum * (0.42 + g * 0.08);
        P.torso.rotation.y += rum * Math.sin(t * 3.7) * 0.06;
        P.head.rotation.x += rum * 0.35;
        P.head.position.z += rum * 0.24;
        P.head.position.y -= rum * 0.09;
        for (const a of [P.armL, P.armR]) { a.position.z += rum * 0.24; a.position.y -= rum * 0.09; }
      }
      // En selle : jambes écartées de part et d'autre de la monture, pieds vers l'avant.
      const ride = s.ride ?? 0;
      P.legL.rotation.x = P.legL.rotation.x * (1 - ride) - 1.05 * ride;
      P.legR.rotation.x = P.legR.rotation.x * (1 - ride) - 1.05 * ride;
      P.legL.rotation.z = 0.5 * ride;
      P.legR.rotation.z = -0.5 * ride;
      // Rampe de fer : les deux bras levés serrent la barre devant soi (le droit au-dessus), les jambes
      // se croisent autour, le buste se colle ; tout vibre un peu avec la vitesse.
      const pole = s.pole ?? 0;
      if (pole > 0.001) {
        const t = s.time ?? 0, v = Math.min(1, (s.poleSpeed ?? 0) / 14);
        const jit = Math.sin(t * 43) * 0.035 * v, jit2 = Math.sin(t * 37 + 1.3) * 0.035 * v;
        const mix = (a, b) => a * (1 - pole) + b * pole;
        P.armR.rotation.x = mix(P.armR.rotation.x, -2.6 + jit);
        P.armR.rotation.y = mix(P.armR.rotation.y, 0.42);
        P.armR.rotation.z = mix(P.armR.rotation.z, -0.18);
        P.armL.rotation.x = mix(P.armL.rotation.x, -1.85 + jit2);
        P.armL.rotation.y = mix(P.armL.rotation.y, -0.42);
        P.armL.rotation.z = mix(P.armL.rotation.z, 0.18);
        P.legL.rotation.x = mix(P.legL.rotation.x, -0.42 + jit2 * 0.5);
        P.legR.rotation.x = mix(P.legR.rotation.x, -0.12);
        P.legL.rotation.z = mix(P.legL.rotation.z, -0.1);
        P.legR.rotation.z = mix(P.legR.rotation.z, 0.1);
        P.torso.rotation.x += pole * 0.1;
        P.head.rotation.x -= pole * 0.12;
      }
      // Assis dans une barque ou un wagonnet : jambes allongées vers l'avant, genoux un peu écartés ;
      // en ramant, les bras tirent les avirons d'avant en arrière.
      const seat = s.seat ?? 0;
      if (seat > 0) {
        P.legL.rotation.x = P.legL.rotation.x * (1 - seat) - 1.45 * seat;
        P.legR.rotation.x = P.legR.rotation.x * (1 - seat) - 1.45 * seat;
        P.legL.rotation.z = 0.1 * seat;
        P.legR.rotation.z = -0.1 * seat;
        const row = s.row ?? 0;
        if (row > 0.01) {
          const ph = s.rowPhase ?? 0;
          for (const [arm, side] of [[P.armL, 1], [P.armR, -1]]) {
            arm.rotation.x = arm.rotation.x * (1 - row) + (-1.25 + Math.sin(ph) * 0.45) * row;
            arm.rotation.z = arm.rotation.z * (1 - row) + side * 0.18 * row;
          }
          P.torso.rotation.x += Math.sin(ph) * 0.12 * row;
        }
      }
      break;
    }
    case 'zombie': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const sway = Math.sin(s.time * 1.6) * 0.07;
      P.armL.rotation.x = P.armL.userData.rest[0] + sway - hit * 0.9;
      P.armR.rotation.x = P.armR.userData.rest[0] - sway - hit * 0.72;
      P.torso.rotation.x = P.torso.userData.rest[0] + Math.sin(s.walk * 2) * 0.03 * s.amount + hit * 0.135;
      P.torso.rotation.z = Math.sin(s.walk) * 0.05 * s.amount;
      break;
    }
    case 'squelette': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const a = s.aiming ?? 0;
      // Au repos les bras balancent ; en visée le bras gauche tend l'arc, le droit tire la corde.
      P.armL.rotation.x = -swing * 0.7 * (1 - a) + (-Math.PI / 2 - s.headPitch) * a;
      P.armL.rotation.y = 0.25 * a;
      P.armR.rotation.x = swing * 0.7 * (1 - a) + (-Math.PI / 2 - s.headPitch) * 0.85 * a;
      P.armR.rotation.y = -0.5 * a;
      P.scarfEnd.rotation.x = P.scarfEnd.userData.rest[0] - Math.abs(swing) * 0.4 + Math.sin(s.time * 2) * 0.04;
      break;
    }
    case 'biped': {
      // Groinards et squelette flétri : épée dans la main droite, lingot examiné dans la main gauche.
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const fwd = model.def.armsForward ? -1.1 : 0;
      const barter = s.barter ?? 0;
      P.armL.rotation.x = (fwd - swing * 0.6) * (1 - barter) - 0.95 * barter;
      P.armL.rotation.y = 0.35 * barter;
      P.armR.rotation.x = fwd * 0.5 + swing * 0.6 - hit * 1.5;
      P.armR.rotation.z = hit * 0.25;
      if (P.ingot) P.ingot.scale.setScalar(barter > 0 ? 1 : 0.001);
      if (P.held) {
        // Rôdeur d'ombre : il porte un bloc à deux mains.
        const hold = s.holding ?? 0;
        P.held.scale.setScalar(hold > 0 ? 1 : 0.001);
        if (hold > 0) { P.armL.rotation.x = -1.0; P.armR.rotation.x = -1.0; }
      }
      if (barter > 0 && P.head) P.head.rotation.x += Math.sin(s.time * 3) * 0.08; // il retourne le lingot du regard
      P.torso.rotation.z = Math.sin(s.walk) * 0.04 * s.amount;
      if (P.braid) P.braid.rotation.x = P.braid.userData.rest[0] + Math.abs(swing) * 0.4 + Math.sin(s.time * 1.5) * 0.05;
      if (P.sashEnd) P.sashEnd.rotation.x = P.sashEnd.userData.rest[0] - Math.abs(swing) * 0.4;
      break;
    }
    case 'blaze': {
      // Trois anneaux d'éclats qui tournent en sens alternés, plus vite quand il s'embrase.
      const spin = 1.3 + (s.charge ?? 0) * 3.5;
      for (let k = 0; k < ROD_COUNT; k++) {
        const ring = k % 3, idx = Math.floor(k / 3);
        const a = (idx / 4) * Math.PI * 2 + s.time * spin * (ring === 1 ? -1 : 1) + ring * 0.4;
        const r = [0.5, 0.42, 0.32][ring], y = [1.2, 0.84, 0.48][ring] + Math.sin(s.time * 3 + k) * 0.06;
        const rod = P[`rod${k}`];
        rod.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        rod.rotation.set(0, -a, Math.sin(s.time * 2 + k) * 0.18);
      }
      P.core.rotation.y = s.time * 2.5;
      P.head.position.y = P.head.userData.pos[1] + Math.sin(s.time * 2) * 0.04;
      break;
    }
    case 'magma': {
      // Les tranches s'écartent en plein saut et laissent voir le cœur en fusion.
      const spread = s.airborne ? Math.min(0.32, 0.1 + Math.abs(s.vy ?? 0) * 0.025) : 0.015 + Math.sin(s.time * 2.2) * 0.012;
      for (let k = 0; k < 4; k++) {
        const slab = P[`slab${k}`];
        slab.position.y = slab.userData.pos[1] + k * spread;
        slab.rotation.y = Math.sin(s.time * 1.3 + k) * 0.04 * (s.airborne ? 2 : 1);
      }
      P.eyeL.position.y = P.eyeL.userData.pos[1] + 2 * spread;
      P.eyeR.position.y = P.eyeR.userData.pos[1] + 2 * spread;
      P.core.scale.y = 1 + spread * 1.6;
      P.core.position.y = P.core.userData.pos[1] + spread * 1.5;
      break;
    }
    case 'nuage': {
      // Nuageon : respiration lente, filaments qui ondulent (et filent vers l'arrière en vol rapide),
      // yeux ouverts ou plissés de joie.
      const happy = (s.happy ?? 0) > 0.5;
      for (const e of ['eyeL', 'eyeR']) P[e].scale.set(1, happy ? 0.001 : 1 - Math.max(0, Math.sin(s.time * 0.7) ** 60) * 0.9, 1);
      for (const e of ['happyL', 'happyR']) P[e].scale.set(happy ? 1 : 0.001, happy ? 1 : 0.001, 1);
      const trail = Math.min(0.9, (s.speed ?? 0) * 0.18);
      for (let k = 0; k < 9; k++) {
        const t = P[`t${k}`];
        t.rotation.x = Math.sin(s.time * 2.1 + k * 0.8) * 0.28 + trail;
        t.rotation.z = Math.cos(s.time * 1.7 + k * 1.3) * 0.22;
      }
      const breathe = 1 + Math.sin(s.time * 1.4) * 0.025;
      P.body.scale.set(breathe, 2 - breathe, breathe);
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 1.1) * 0.05 + (happy ? Math.abs(Math.sin(s.time * 6)) * 0.08 : 0);
      if (P.lensL) {
        const glint = Math.max(0, Math.sin(s.time * 0.9)) ** 30;
        P.lensL.scale.setScalar(1 + glint * 0.06); P.lensR.scale.setScalar(1 + glint * 0.06);
      }
      break;
    }
    case 'golem_cuivre': {
      // Automate : pas raides, bras qui balancent ; il porte son ballot à bout de bras, plonge les mains
      // dans le coffre (act), le paratonnerre oscille. Statue : figé dans sa dernière pose.
      const frozen = (s.statue ?? 0) > 0;
      const w = frozen ? 0 : swing;
      P.legL.rotation.x = w; P.legR.rotation.x = -w;
      const carry = s.carrying > 0, act = s.act ?? 0;
      const reach = act > 0 ? Math.sin(act * Math.PI) : 0;
      const armX = frozen ? -0.35 : carry ? -1.25 - reach * 0.4 : -w * 0.8 - reach * 1.6;
      P.armL.rotation.x = armX; P.armR.rotation.x = frozen ? 0.2 : carry ? armX : w * 0.8 - reach * 1.6;
      P.armL.rotation.z = carry ? -0.12 : 0.06; P.armR.rotation.z = carry ? 0.12 : -0.06;
      P.cargo.scale.setScalar(carry ? 1 : 0.001);
      P.cargo.position.y = P.cargo.userData.pos[1] + (carry ? Math.abs(Math.sin(s.walk)) * 0.03 : 0);
      P.body.rotation.z = frozen ? 0.08 : Math.sin(s.walk) * 0.06 * s.amount;
      P.body.position.y = P.body.userData.pos[1] + (frozen ? 0 : Math.abs(Math.sin(s.walk)) * 0.03 * s.amount);
      P.rod.rotation.z = frozen ? 0.1 : Math.sin(s.time * 3) * 0.08 + Math.sin(s.walk) * 0.15 * s.amount;
      if (frozen) { P.head.rotation.set(0.15, 0.3, 0); }
      break;
    }
    case 'gelisoufre': {
      // Gélisoufre : la gelée tremble, le bloc avalé tourne lentement en son centre.
      P.core.rotation.y = P.core.userData.rest[1] + s.time * 0.4;
      P.core.position.y = P.core.userData.pos[1] + Math.sin(s.time * 2.2) * 0.03;
      const wob = 1 + Math.sin(s.time * 7) * 0.015;
      P.body.scale.set(wob, 2 - wob, wob);
      for (let i = 0; i < 3; i++) {
        const b = P[`bubble${i}`], t = (s.time * 0.22 + i * 0.37) % 1;
        b.position.y = 0.1 + t * 0.75;
        b.position.x = b.userData.pos[0] + Math.sin(s.time * 2 + i * 2) * 0.03;
        b.scale.setScalar(t > 0.92 ? 0.001 : 0.6 + t * 0.6);
      }
      break;
    }
    case 'fletrisseur': {
      // Flétrisseur : les crânes latéraux cherchent leurs proies, chaque tir rejette la tête en arrière ;
      // la queue ondule, les côtes respirent ; la carapace bleue palpite pendant la charge et l'armure.
      const rc = s.recoil ?? [0, 0, 0];
      P.head.position.z = P.head.userData.pos[2] - (rc[0] ?? 0) * 0.18;
      P.headL.rotation.y = Math.sin(s.time * 1.3) * 0.5; P.headL.rotation.x = Math.sin(s.time * 0.9 + 1) * 0.2 - (rc[1] ?? 0) * 0.4;
      P.headR.rotation.y = Math.sin(s.time * 1.1 + 2) * 0.5; P.headR.rotation.x = Math.sin(s.time * 0.8 + 3) * 0.2 - (rc[2] ?? 0) * 0.4;
      P.spine.rotation.x = P.spine.userData.rest[0] + Math.sin(s.time * 1.6) * 0.06 + (s.dash ? 0.5 : 0);
      P.tail.rotation.x = P.tail.userData.rest[0] + Math.sin(s.time * 2.2) * 0.25;
      P.tail.rotation.z = Math.sin(s.time * 1.5) * 0.2;
      for (let i = 0; i < 3; i++) P[`rib${i}`].scale.x = 1 + Math.sin(s.time * 2 + i) * 0.04;
      P.shoulders.position.y = P.shoulders.userData.pos[1] + Math.sin(s.time * 1.2) * 0.08;
      const charging = (s.spawn ?? 1) < 1;
      const shown = charging || s.enraged > 0;
      const pulse = 1 + Math.sin(s.time * (charging ? 14 : 4)) * 0.04;
      for (const n of ['armor', 'armorChest']) P[n].scale.setScalar(shown ? pulse : 0.001);
      if (charging) P.shoulders.rotation.y = s.time * (1 + (s.spawn ?? 0) * 3);
      else P.shoulders.rotation.y = 0;
      break;
    }
    case 'crane': break;
    case 'spectre': {
      const open = Math.min(1, (s.charge ?? 0) * 1.6);
      P.eyeL.scale.set(1, Math.max(0.001, open), 1);
      P.eyeR.scale.set(1, Math.max(0.001, open), 1);
      P.mouth.scale.set(1, Math.max(0.001, open), 1);
      for (let k = 0; k < 9; k++) {
        const t = P[`t${k}`];
        t.rotation.x = Math.sin(s.time * 1.3 + k * 0.9) * 0.2 - Math.min(0.4, (s.speed ?? 0) * 0.2);
        t.rotation.z = Math.cos(s.time * 1.1 + k * 1.7) * 0.15;
      }
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 1.2) * 0.06;
      break;
    }
    case 'strider': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const shiver = s.cold ? Math.sin(s.time * 47) * 0.045 : 0;
      P.body.rotation.z = shiver + Math.sin(s.walk) * 0.06 * s.amount;
      P.body.position.y = P.body.userData.pos[1] + Math.abs(Math.sin(s.walk)) * 0.05 * s.amount - (s.cold ? 0.04 : 0);
      for (let k = 0; k < 6; k++) {
        const sp = P[`spine${k}`];
        sp.rotation.x = (s.cold ? 1.2 : 0) + Math.sin(s.time * 3 + k) * 0.12;
        sp.rotation.z = ((k % 3) - 1) * 0.35;
      }
      break;
    }
    case 'human': {
      // Foule d'Ελίζ : bras ballants ; le greffier porte ses dossiers à bout de bras ; l'avocat rédige.
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const counsel = s.counsel ?? 0;
      if (model.def.carries) {
        const bob = Math.sin(s.walk * 2) * 0.04 * s.amount;
        P.armL.rotation.x = -1.2 + bob - hit * 0.6;
        P.armR.rotation.x = -1.2 + bob - hit * 0.6;
        P.armL.rotation.z = -0.12; P.armR.rotation.z = 0.12;
      } else {
        P.armL.rotation.x = -swing * 0.8 * (1 - counsel) - 1.0 * counsel;
        P.armL.rotation.z = -0.3 * counsel;
        const write = Math.sin(s.time * 16) * 0.1;
        P.armR.rotation.x = swing * 0.8 * (1 - counsel) - (0.85 + write) * counsel - hit * 1.7;
        P.armR.rotation.z = 0.4 * counsel + hit * 0.15;
      }
      if (P.sheet) {
        P.sheet.scale.setScalar(counsel > 0 ? 1 : 0.001);
        P.pen.scale.setScalar(counsel > 0 ? 1 : 0.001);
        P.briefcase.scale.setScalar(counsel > 0 ? 0.001 : 1);
      }
      if (counsel > 0 && P.head) P.head.rotation.x += 0.3 + Math.sin(s.time * 2.5) * 0.05; // penché sur sa feuille
      if (s.cast) {
        // Conjureur : bras levés au ciel, mains qui tremblent pendant l'incantation.
        const q = Math.sin(s.time * 22) * 0.06;
        P.armL.rotation.x = -2.6 + q; P.armR.rotation.x = -2.6 - q;
        P.armL.rotation.z = -0.45; P.armR.rotation.z = 0.45;
      }
      P.torso.rotation.z = Math.sin(s.walk) * 0.03 * s.amount;
      if (P.gown) P.gown.rotation.x = Math.abs(swing) * 0.15; // la robe s'évase en marchant
      break;
    }
    case 'feuille': {
      // Les pans battent comme des ailes ; la feuille se froisse (pans repliés) avant de tirer.
      const crumple = Math.min(1, (s.charge ?? 0) * 2);
      const flap = Math.sin(s.time * 7) * 0.35 * (1 - crumple);
      P.wingL.rotation.y = P.wingL.userData.rest[1] + flap + 0.9 * crumple;
      P.wingR.rotation.y = P.wingR.userData.rest[1] - flap - 0.9 * crumple;
      P.body.rotation.z = Math.sin(s.time * 2.1) * 0.12;
      P.body.rotation.x = Math.sin(s.time * 1.7) * 0.08 - hit * 0.7;
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 3) * 0.05;
      P.flap.rotation.x = P.flap.userData.rest[0] + Math.sin(s.time * 9) * 0.25;
      break;
    }
    case 'dragon': {
      // Dragons : pattes repliées et ailes qui battent en vol ; au sol, ailes rabattues le long du dos.
      const fly = s.flying || s.airborne;
      const tuck = s.flying ? 0.9 : 0;
      P.legFL.rotation.x = swing * (1 - tuck) + tuck * 0.6; P.legBR.rotation.x = swing * (1 - tuck) + tuck * 0.9;
      P.legFR.rotation.x = -swing * (1 - tuck) + tuck * 0.6; P.legBL.rotation.x = -swing * (1 - tuck) + tuck * 0.9;
      if (fly) {
        const f = Math.sin(s.time * (s.flying ? 7 : 12));
        P.wingL.rotation.set(0, 0, 0.15 + f * 0.75); P.wingR.rotation.set(0, 0, -0.15 - f * 0.75);
        P.tipL.rotation.z = 0.1 + f * 0.45; P.tipR.rotation.z = -0.1 - f * 0.45;
      } else {
        const breathe = Math.sin(s.time * 1.4) * 0.04;
        P.wingL.rotation.set(0, 1.2, 0.75 + breathe); P.wingR.rotation.set(0, -1.2, -0.75 - breathe);
        P.tipL.rotation.z = -1.2; P.tipR.rotation.z = 1.2;
      }
      if (P.body) P.body.position.y = P.body.userData.pos[1] + (s.flying ? Math.sin(s.time * 7 + 1) * 0.04 : 0);
      // Gueule qui s'ouvre pour mordre ou avant de cracher du feu ; coup de tête en avant.
      const open = Math.max(hit, Math.min(1, (s.charge ?? 0) * 1.5));
      P.jaw.rotation.x = open * 0.55;
      if (P.neck) P.neck.rotation.x = P.neck.userData.rest[0] + hit * 0.35;
      for (let k = 0; k < 4; k++) {
        const t = P[`tail${k}`];
        t.rotation.y = Math.sin(s.time * 2.2 - k * 0.7) * (0.12 + 0.05 * k) + swing * 0.15;
        t.rotation.x = t.userData.rest[0] + (s.flying ? -0.1 : 0);
      }
      break;
    }
    case 'golem': {
      // Pile de dossiers : pas lourds, les bras-rouleaux s'abattent ensemble.
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      P.armL.rotation.x = -swing * 0.7 - hit * 2.0;
      P.armR.rotation.x = swing * 0.7 - hit * 2.0;
      P.torso.rotation.x = hit * 0.2;
      P.torso.rotation.z = Math.sin(s.walk) * 0.05 * s.amount;
      P.torso.position.y = P.torso.userData.pos[1] + Math.abs(Math.sin(s.walk)) * 0.05 * s.amount;
      P.feuillet.rotation.x = P.feuillet.userData.rest[0] + Math.sin(s.time * 4) * 0.15 + Math.abs(swing) * 0.3;
      break;
    }
    default:
      if (!animateIoanna(model, s, P, swing, hit)) animateAbyss(model, s, P, swing, hit);
  }
}
