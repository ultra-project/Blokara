// Harnachement des créatures : selle (posée sur le dos, avec une petite chute qui rebondit), nom donné avec
// une étiquette (écrit en lettres pixelisées au-dessus de la tête, qui jaillit avec un rebond) et réglages
// des montures (vitesse, saut, hauteur de selle).
import * as THREE from 'three';
import { syncArmor } from './mobArmorModel.js';

/**
 * Montures : vitesse (blocs/s) au galop sous le cavalier, vitesse verticale d'un saut, partie du modèle qui
 * porte la selle (le dos, la bosse du dromadaire).
 */
export const RIDEABLE = {
  cheval: { speed: 8.5, jump: 13.5, part: 'body' },
  ane: { speed: 6, jump: 11 },
  mule: { speed: 7.5, jump: 12, part: 'body' },
  dromadaire: { speed: 5.5, jump: 10.5, part: 'hump' },
  cheval_zombie: { speed: 7.5, jump: 12.5, part: 'body' },
  cheval_squelette: { speed: 9, jump: 13, part: 'body' },
  dromadaire_momie: { speed: 5.2, jump: 10.5, part: 'hump' },
  nautile: { speed: 6.5, jump: 0, part: 'shell', swims: true },
  nautile_zombie: { speed: 6, jump: 0, part: 'shell', swims: true },
  cochon: { speed: 3.6, jump: 9.6 },
  arpenteur: { speed: 3.8, jump: 9.6 },
  // Nuageon : il ne prend pas de selle mais un harnais (src/gameplay/merveilles.js) ; il vole.
  nuageon: { speed: 7, jump: 0, part: 'body', harness: true, flies: true },
};

export const canSaddle = (mob) => !!RIDEABLE[mob.type] && !RIDEABLE[mob.type].harness && !mob.baby && !mob.dead && (!mob.base?.tameFirst || !!mob.trusting);

/** Hauteur (repère du modèle, échelle 1) du dessus de la partie qui porte la selle. */
export function saddleTop(mob) {
  const name = RIDEABLE[mob.type]?.part ?? 'body';
  const part = mob.model?.def?.parts?.find((p) => p.name === name);
  if (!part) return mob.spec.height * 0.8;
  let y = part.pivot[1] + (part.center?.[1] ?? 0) + part.size[1] / 2;
  if (part.parent) {
    const parent = mob.model.def.parts.find((p) => p.name === part.parent);
    if (parent) y += parent.pivot[1];
  }
  return y;
}

// --- Selle -------------------------------------------------------------------------------------------

/**
 * Texture de cuir 16×16 en pixels francs : grain irrégulier (taches plus claires et plus sombres, comme un
 * cuir patiné), surpiqûre claire en pointillés le long du bord, coins assombris par l'usure.
 */
function leatherTexture(base, seed) {
  const N = 16, data = new Uint8Array(N * N * 4);
  let h = seed;
  const rnd = () => ((h = (h * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const [r0, g0, b0] = [(base >> 16) & 255, (base >> 8) & 255, base & 255];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let k = 0.9 + rnd() * 0.18;                                  // grain
      if (rnd() < 0.08) k *= 0.82;                                 // pores sombres
      const edge = Math.min(x, y, N - 1 - x, N - 1 - y);
      if (edge === 0) k *= 0.72;                                   // tranche du cuir
      if (edge === 1 && (x + y) % 3 !== 0) k = 1.55;               // surpiqûre claire
      if ((x < 3 || x > 12) && (y < 3 || y > 12)) k *= 0.9;        // usure des coins
      const i = (y * N + x) * 4;
      data[i] = Math.min(255, r0 * k); data[i + 1] = Math.min(255, g0 * k); data[i + 2] = Math.min(255, b0 * k); data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, N, N);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Acier brossé : stries horizontales claires et sombres, un reflet. */
function ironTexture() {
  const N = 8, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = y === 1 && x > 1 && x < 6 ? 240 : 170 + ((y * 37 + x * 11) % 5) * 9 - (y === N - 1 ? 40 : 0);
    const i = (y * N + x) * 4;
    data[i] = v; data[i + 1] = v; data[i + 2] = v + 6; data[i + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, N, N);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const hasDOM = typeof document !== 'undefined';
const LEATHER = new THREE.MeshLambertMaterial(hasDOM ? { map: leatherTexture(0x8b5a2b, 7) } : { color: 0x8b5a2b });
const LEATHER_DARK = new THREE.MeshLambertMaterial(hasDOM ? { map: leatherTexture(0x5e3a1a, 19) } : { color: 0x5e3a1a });
const IRON = new THREE.MeshLambertMaterial(hasDOM ? { map: ironTexture() } : { color: 0xc8c8cc });
const BOX = new THREE.BoxGeometry(1, 1, 1);

function box(mat, w, h, d, x, y, z) {
  const m = new THREE.Mesh(BOX, mat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

/** Selle carrée : assise, troussequin et pommeau, quartiers qui tombent sur les flancs, étriers d'acier. */
function buildSaddle(width) {
  const g = new THREE.Group();
  const w = width + 0.04, half = w / 2;
  g.add(box(LEATHER, w * 0.82, 0.06, 0.42, 0, 0.03, 0));
  g.add(box(LEATHER_DARK, w * 0.7, 0.08, 0.07, 0, 0.09, -0.19));  // troussequin
  g.add(box(LEATHER_DARK, w * 0.4, 0.1, 0.06, 0, 0.1, 0.2));      // pommeau
  for (const s of [-1, 1]) {
    g.add(box(LEATHER, 0.04, 0.28, 0.3, s * half, -0.12, 0));      // quartier
    g.add(box(LEATHER_DARK, 0.03, 0.34, 0.04, s * (half + 0.01), -0.42, 0.02)); // étrivière
    g.add(box(IRON, 0.05, 0.05, 0.12, s * (half + 0.02), -0.6, 0.02));         // étrier
  }
  return g;
}

/** Position de la selle : posée sur le dos ; juste posée, elle tombe d'un demi-bloc et rebondit deux fois. */
function saddleDropOffset(t) {
  if (t >= 1) return 0;
  const k = t / 1;
  // Rebonds amortis : |cos| décroissant.
  return Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 2 * 0.7;
}

// --- Nom -----------------------------------------------------------------------------------------------

/** Texture du nom : lettres seuillées (pixels francs), ombre portée, plaque sombre translucide. */
function nameTexture(text) {
  const font = 'bold 18px sans-serif';
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const tw = Math.ceil(probe.measureText(text).width);
  const W = tw + 10, H = 24;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, 5, H / 2 + 1);
  const img = ctx.getImageData(0, 0, W, H);
  const a = img.data;
  const on = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) on[i] = a[i * 4 + 3] > 110 ? 1 : 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x, o = i * 4;
      if (on[i]) { a[o] = 255; a[o + 1] = 255; a[o + 2] = 255; a[o + 3] = 255; continue; }
      const shadow = x > 1 && y > 1 && (on[i - W - 1] || on[i - 2 * W - 2]);
      a[o] = shadow ? 40 : 0; a[o + 1] = shadow ? 40 : 0; a[o + 2] = shadow ? 50 : 0;
      a[o + 3] = shadow ? 255 : 120; // plaque translucide
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, W, H };
}

const PX = 0.017; // taille d'un pixel du nom, en blocs

function buildLabel(text) {
  const { tex, W, H } = nameTexture(text);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
  const s = new THREE.Sprite(mat);
  s.userData.size = [W * PX, H * PX];
  s.scale.set(W * PX, H * PX, 1);
  s.renderOrder = 5;
  return s;
}

/** Rebond d'apparition du nom (0 → 1, dépassement à 1,25). */
export function popScale(t) {
  if (t >= 1) return 1;
  if (t <= 0) return 0;
  const c = 2.4;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
}

/** Met à jour la selle et le nom d'une créature (appelé par Mob.render). */
export function syncGear(mob, dt) {
  const model = mob.model;
  if (!model) return;
  // Selle.
  if (mob.saddled && !model.saddle && !RIDEABLE[mob.type]?.harness) {
    const partName = RIDEABLE[mob.type]?.part ?? 'body';
    const part = model.def.parts.find((p) => p.name === partName);
    const joint = model.parts[partName];
    if (part && joint) {
      const saddle = buildSaddle(part.size[0]);
      saddle.userData.top = (part.center?.[1] ?? 0) + part.size[1] / 2;
      joint.add(saddle);
      model.saddle = saddle;
    }
  } else if (!mob.saddled && model.saddle) {
    model.saddle.removeFromParent();
    model.saddle = null;
  }
  if (model.saddle) {
    mob.saddleDrop = Math.min(1, (mob.saddleDrop ?? 1) + dt * 1.1);
    model.saddle.position.y = model.saddle.userData.top + saddleDropOffset(mob.saddleDrop);
  }
  // Barde du cheval, cuirasse du loup (src/entity/mobArmorModel.js).
  if (mob.barding || mob.wolfArmor || model.armor) syncArmor(mob, dt);
  // Nom.
  if (mob.label && mob.label.userData.text !== mob.name) {
    mob.label.removeFromParent();
    mob.label.material.map.dispose();
    mob.label.material.dispose();
    mob.label = null;
  }
  if (mob.name && !mob.label && mob.parent) {
    mob.label = buildLabel(mob.name);
    mob.label.userData.text = mob.name;
    mob.parent.add(mob.label);
  }
  if (mob.label) {
    const g = model.group;
    mob.labelPop = Math.min(1, (mob.labelPop ?? 1) + dt * 2.2);
    const k = popScale(mob.labelPop);
    const [w, h] = mob.label.userData.size;
    mob.label.scale.set(w * k, h * k, 1);
    mob.label.position.set(g.position.x, g.position.y + mob.spec.height * g.scale.y + 0.35 + (1 - Math.min(1, mob.labelPop * 1.5)) * 0.4, g.position.z);
    mob.label.visible = g.visible && !mob.dead;
  }
}

/** Libère le nom (la selle part avec le modèle). */
export function disposeGear(mob) {
  if (!mob.label) return;
  mob.label.removeFromParent();
  mob.label.material.map.dispose();
  mob.label.material.dispose();
  mob.label = null;
}
