// Modèles des créatures (cahier des charges §11.5) : boîtes articulées animées par code.
// Designs originaux ; les « textures » sont peintes pixel par pixel par des fonctions (aucun fichier externe).
// Repère d'un modèle : origine aux pieds, +Y vers le haut, +Z vers l'avant.
import * as THREE from 'three';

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
  constructor() {
    this.color = new Uint8Array(ATLAS * ATLAS * 4);
    this.glow = new Uint8Array(ATLAS * ATLAS * 4);
    this.x = 0; this.y = 0; this.rowH = 0;
  }

  alloc(w, h) {
    if (this.x + w > ATLAS) { this.x = 0; this.y += this.rowH + 1; this.rowH = 0; }
    if (this.y + h > ATLAS) throw new Error('Atlas de créature plein');
    const at = { x: this.x, y: this.y };
    this.x += w + 1;
    this.rowH = Math.max(this.rowH, h);
    return at;
  }

  set(x, y, c) {
    const i = (y * ATLAS + x) * 4;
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
    const t = new THREE.DataTexture(data, ATLAS, ATLAS, THREE.RGBAFormat);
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

/** Boîte dont chaque face reçoit sa zone de l'atlas, peinte par `paint(p)`. */
function paintedBox(atlas, size, origin, density, paint, seed) {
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
      uv.setXY(idx, (at.x + e + u * (W - 2 * e)) / ATLAS, (at.y + e + (1 - v) * (H - 2 * e)) / ATLAS);
    }
  });
  return geo;
}

// --- Définitions ----------------------------------------------------------------
// Une pièce : { name, size [l, h, p], pivot (articulation, relative au parent), center (centre de la boîte
// par rapport au pivot), rot (pose de repos), parent, geo (clé de géométrie partagée), paint }.

function vache() {
  const cream = rgb(0xece2c8), russet = rgb(0x96482a), hoof = rgb(0x3c3028), pink = rgb(0xe2a096);
  const coat = (p) => (vnoise(p.mx * 2.3 + 5, p.my * 2.3, p.mz * 2.3, 11) > 0.5 ? russet : cream);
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

function cochon() {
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

function mouton() {
  const wool = rgb(0xf6f1e4), face = rgb(0x363030), muzzle = rgb(0x5a504c), hoof = rgb(0x1c1818);
  const fleece = (p) => {
    // Boucles : petites taches claires et sombres.
    const n = vnoise(p.mx * 9, p.my * 9, p.mz * 9, 31);
    return mul(wool, n > 0.62 ? 1.0 : n < 0.36 ? 0.86 : 0.94);
  };
  const legSpec = { size: [0.16, 0.5, 0.16], center: [0, -0.25, 0], paint: (p) => (p.y < -0.18 ? hoof : p.y > 0.12 ? fleece(p) : face) };
  return {
    kind: 'quad', density: 16, legSwing: 0.65,
    parts: [
      { name: 'body', size: [0.8, 0.68, 1.12], pivot: [0, 0.8, 0], paint: fleece },
      { name: 'tuft1', parent: 'body', size: [0.56, 0.1, 0.8], pivot: [0, 0.38, -0.02], paint: fleece },
      { name: 'tuft2', parent: 'body', size: [0.9, 0.4, 0.86], pivot: [0, 0.02, -0.02], paint: fleece },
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
      { name: 'cap', parent: 'head', size: [0.42, 0.16, 0.34], pivot: [0, 0.2, 0.12], paint: fleece },
      { name: 'earL', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.06], pivot: [0.18, 0.06, 0.1], center: [0.08, 0, 0], rot: [0, 0, -0.5], paint: () => face },
      { name: 'earR', parent: 'head', geo: 'ear', size: [0.16, 0.08, 0.06], pivot: [-0.18, 0.06, 0.1], center: [-0.08, 0, 0], rot: [0, 0, 0.5] },
      { ...legSpec, name: 'legFL', geo: 'leg', pivot: [0.22, 0.5, 0.38] },
      { ...legSpec, name: 'legFR', geo: 'leg', pivot: [-0.22, 0.5, 0.38] },
      { ...legSpec, name: 'legBL', geo: 'leg', pivot: [0.22, 0.5, -0.38] },
      { ...legSpec, name: 'legBR', geo: 'leg', pivot: [-0.22, 0.5, -0.38] },
      { name: 'tail', size: [0.16, 0.2, 0.1], pivot: [0, 0.98, -0.58], center: [0, -0.06, 0], paint: fleece },
    ],
  };
}

function poulet() {
  const rust = rgb(0xa8542c), dark = rgb(0x7a3a20), cream = rgb(0xe8cea0), red = rgb(0xc82c2c), yellow = rgb(0xf0be3c);
  const feathers = (p) => {
    if (p.face === 'pz' || (p.mz > 0.1 && p.my < 0.36)) return cream; // plastron clair
    return hash(Math.round(p.mx * 24), Math.round(p.my * 24), Math.round(p.mz * 24), 41) < 0.28 ? dark : rust;
  };
  const tail = (p) => (vnoise(p.mx * 14, p.my * 14, p.mz * 14, 43) > 0.55 ? rgb(0x3e6e58) : rgb(0x223a30));
  const legSpec = { size: [0.05, 0.2, 0.05], center: [0, -0.1, 0], paint: () => yellow };
  return {
    kind: 'bird', density: 28, legSwing: 0.9,
    parts: [
      { name: 'body', size: [0.34, 0.3, 0.44], pivot: [0, 0.35, 0], paint: feathers },
      {
        name: 'head', size: [0.2, 0.26, 0.2], pivot: [0, 0.46, 0.17], center: [0, 0.1, 0.03],
        paint: (p) => {
          if ((p.face === 'px' || p.face === 'nx') && p.j === 2 && p.z > 0.02 && p.z < 0.07) return rgb(0x100c0a);
          return rgb(0xba6436);
        },
      },
      { name: 'beak', parent: 'head', size: [0.1, 0.06, 0.1], pivot: [0, 0.1, 0.17], paint: () => yellow },
      { name: 'wattle', parent: 'head', size: [0.06, 0.09, 0.05], pivot: [0, 0.02, 0.15], paint: () => red },
      { name: 'comb', parent: 'head', size: [0.05, 0.08, 0.16], pivot: [0, 0.27, 0.03], paint: () => red },
      { name: 'wingL', geo: 'wing', size: [0.05, 0.2, 0.32], pivot: [0.195, 0.47, 0], center: [0, -0.1, 0], paint: (p) => (p.z < -0.08 ? rgb(0x4a2a1c) : dark) },
      { name: 'wingR', geo: 'wing', size: [0.05, 0.2, 0.32], pivot: [-0.195, 0.47, 0], center: [0, -0.1, 0] },
      { name: 'tail', size: [0.22, 0.26, 0.06], pivot: [0, 0.42, -0.2], center: [0, 0.1, 0], rot: [-0.55, 0, 0], paint: tail },
      { ...legSpec, name: 'legL', geo: 'leg', pivot: [0.08, 0.2, 0.02] },
      { ...legSpec, name: 'legR', geo: 'leg', pivot: [-0.08, 0.2, 0.02] },
      { name: 'footL', parent: 'legL', geo: 'foot', size: [0.1, 0.03, 0.13], pivot: [0, -0.185, 0.03], paint: () => yellow },
      { name: 'footR', parent: 'legR', geo: 'foot', size: [0.1, 0.03, 0.13], pivot: [0, -0.185, 0.03] },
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

const DEFS = { vache, cochon, mouton, poulet, zombie, squelette, fleche };
const cache = new Map();

function prepare(type) {
  let entry = cache.get(type);
  if (entry) return entry;
  const def = DEFS[type]();
  const atlas = new Atlas();
  const geos = new Map();
  const origins = new Map(); // position du pivot de chaque pièce dans le repère du modèle (au repos)
  def.parts.forEach((part, n) => {
    const base = part.parent ? origins.get(part.parent) : [0, 0, 0];
    const pivot = [base[0] + part.pivot[0], base[1] + part.pivot[1], base[2] + part.pivot[2]];
    origins.set(part.name, pivot);
    const key = part.geo ?? part.name;
    if (!geos.has(key)) {
      const c = part.center ?? [0, 0, 0];
      geos.set(key, paintedBox(atlas, part.size, [pivot[0] + c[0], pivot[1] + c[1], pivot[2] + c[2]], def.density, part.paint, n));
    }
  });
  entry = {
    def, geos,
    map: atlas.texture(atlas.color),
    glow: atlas.texture(atlas.glow),
  };
  cache.set(type, entry);
  return entry;
}

/**
 * Construit une instance de modèle : { group, parts: { nom: Group }, material, kind, def }.
 * Les géométries et textures sont partagées par espèce ; le matériau est propre à l'instance (teinte).
 */
export function buildModel(type) {
  const { def, geos, map, glow } = prepare(type);
  const material = new THREE.MeshLambertMaterial({
    map, emissiveMap: glow, emissive: new THREE.Color(0xffffff), emissiveIntensity: EMISSIVE,
  });
  const group = new THREE.Group();
  const parts = {};
  for (const part of def.parts) {
    const joint = new THREE.Group();
    joint.position.fromArray(part.pivot);
    joint.rotation.order = 'YXZ';
    if (part.rot) joint.rotation.set(part.rot[0], part.rot[1], part.rot[2]);
    joint.userData.rest = part.rot ?? [0, 0, 0];
    const mesh = new THREE.Mesh(geos.get(part.geo ?? part.name), material);
    if (part.center) mesh.position.fromArray(part.center);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    joint.add(mesh);
    (part.parent ? parts[part.parent] : group).add(joint);
    parts[part.name] = joint;
  }
  return { group, parts, material, kind: def.kind, def };
}

/** Libère le matériau d'une instance (géométries et textures restent en cache). */
export function disposeModel(model) {
  model.group.removeFromParent();
  model.material.dispose();
}

/**
 * Anime un modèle. `s` : { walk (phase, rad), amount (0..1 intensité de marche), headYaw, headPitch, time,
 * airborne, attack (0..1), aiming (0..1), graze (0..1) }.
 */
export function animateModel(model, s) {
  const P = model.parts;
  const swing = Math.sin(s.walk) * model.def.legSwing * s.amount;
  if (P.head) {
    const rest = P.head.userData.rest;
    P.head.rotation.y = rest[1] + s.headYaw;
    P.head.rotation.x = rest[0] - s.headPitch + (s.graze ?? 0) * 0.9;
  }
  switch (model.kind) {
    case 'quad':
      P.legFL.rotation.x = swing; P.legBR.rotation.x = swing;
      P.legFR.rotation.x = -swing; P.legBL.rotation.x = -swing;
      if (P.tail) P.tail.rotation.z = Math.sin(s.time * 2.4) * 0.22 + swing * 0.3;
      if (P.earL) {
        const flick = Math.max(0, Math.sin(s.time * 1.7 + 1)) ** 8 * 0.4;
        P.earL.rotation.z = P.earL.userData.rest[2] - flick;
        P.earR.rotation.z = P.earR.userData.rest[2] + flick;
      }
      break;
    case 'bird': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const flap = s.airborne ? 1.0 + Math.sin(s.time * 34) * 0.7 : 0;
      P.wingL.rotation.z = flap; P.wingR.rotation.z = -flap;
      P.head.position.z = 0.17 + Math.sin(s.walk * 2) * 0.03 * s.amount; // tête qui picore en marchant
      P.tail.rotation.x = P.tail.userData.rest[0] + Math.sin(s.time * 3) * 0.05;
      break;
    }
    case 'zombie': {
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const sway = Math.sin(s.time * 1.6) * 0.07;
      const hit = Math.sin(Math.PI * (s.attack ?? 0)) * 0.9;
      P.armL.rotation.x = P.armL.userData.rest[0] + sway - hit;
      P.armR.rotation.x = P.armR.userData.rest[0] - sway - hit * 0.8;
      P.torso.rotation.x = P.torso.userData.rest[0] + Math.sin(s.walk * 2) * 0.03 * s.amount + hit * 0.15;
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
    default:
  }
}
