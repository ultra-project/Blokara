// Ouverture des portails en cinématique.
//
// Fournaise : les flammes courent tout autour du cadre d'obsidienne à partir du point allumé, le
// portail aspire l'air puis le recrache dans un souffle de feu qui repousse le joueur, et la surface
// du portail s'ouvre depuis le centre en tourbillonnant.
//
// Ελίζ : la caméra quitte les yeux du joueur et se place en spectatrice, de côté ; le joueur recule
// pour prendre de l'élan, lève un marteau de juge qui grandit jusqu'à devenir énorme, court, saute et
// frappe le portail. Ralenti, éclair, onde de choc, pluie de feuillets et d'or : le portail s'ouvre.
//
// Le portail n'est rempli (openFrame) qu'à la fin de l'animation ; s'il a été cassé entre-temps, rien
// ne s'ouvre. Les fonctions de géométrie et les horaires sont purs (tests/portalOpening.test.js).
import * as THREE from 'three';
import { SHAPE, FLAG } from './particles.js';
import { animateModel } from '../entity/models.js';
import { buildHeldItem, disposeHeldItem } from '../player/heldItem.js';
import { BLOCK_DEFS, isSolid } from '../world/blocks.js';
import { openFrame, setPortalOpener } from '../gameplay/portal.js';
import { IoannaOpening } from './ioannaPortalOpening.js';
import { AbyssOpening } from './abyssPortalOpening.js';
import { portalFlameSound, portalBlastSound, portalOpenSound, gavelSlamSound,
  heartbeatSound, portalDroneSound, demonGrowlSound, demonRoarSound } from '../audio/synth.js';

// --- Horaires (secondes de cinématique) ----------------------------------------------------------

/**
 * Fournaise : flammes autour du cadre (le cœur se met à battre), ténèbres qui montent dans le cadre,
 * deux yeux rouges qui s'ouvrent, une gueule de crocs, aspiration qui attire le joueur, rugissement
 * et souffle de feu, puis ouverture.
 */
export const FOURNAISE_TIMES = {
  dark: 1.1, eyes: 1.9, mouth: 2.5, inhale: 2.75, blast: 3.35, open: 3.45, fill: 4.5, end: 5.2,
};
/** Ελίζ : recul, armé du coup, course, frappe, ouverture, remplissage, retour de la caméra, fin. */
export const ELISE_TIMES = {
  camIn: 0.6, back: 0.35, backEnd: 1.3, windEnd: 2.05, runEnd: 2.8, impact: 2.92,
  open: 3.05, fill: 4.15, camBack: 4.55, end: 5.35,
};
/** Ralenti au moment du choc : durée réelle et vitesse du temps. */
export const HIT_STOP = { duration: 0.28, scale: 0.12 };

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
/** Avancement (0..1) entre a et b. */
export const phase = (t, a, b) => clamp01((t - a) / (b - a));
/** Dépassement en fin de course (ouverture qui « claque ») : 0 → 1 en passant un peu au-dessus. */
export const easeOutBack = (t) => { const c = 1.9; const u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const rnd = (a, b) => a + Math.random() * (b - a);

// --- Géométrie du cadre (pure) -------------------------------------------------------------------

/**
 * Repère d'un cadre { axis, x0, y0, z0, w, h } : centre de l'intérieur, axe du portail (le long de sa
 * largeur), normale (perpendiculaire au plan), taille de l'intérieur.
 */
export function frameBasis(f) {
  const dx = f.axis === 'x' ? 1 : 0, dz = f.axis === 'z' ? 1 : 0;
  return {
    center: { x: f.x0 + dx * (f.w / 2) + dz * 0.5, y: f.y0 + f.h / 2, z: f.z0 + dz * (f.w / 2) + dx * 0.5 },
    along: { x: dx, y: 0, z: dz },
    normal: { x: dz, y: 0, z: dx },
    w: f.w, h: f.h,
  };
}

/**
 * Blocs du cadre dans l'ordre du tour (coins compris) : bas de gauche à droite, côté droit en montant,
 * haut de droite à gauche, côté gauche en descendant. u, v : position dans le plan (−1..w, −1..h).
 */
export function frameRing(f) {
  const dx = f.axis === 'x' ? 1 : 0, dz = f.axis === 'z' ? 1 : 0;
  const uv = [];
  for (let u = -1; u <= f.w; u++) uv.push([u, -1]);
  for (let v = 0; v <= f.h; v++) uv.push([f.w, v]);
  for (let u = f.w - 1; u >= -1; u--) uv.push([u, f.h]);
  for (let v = f.h - 1; v >= 0; v--) uv.push([-1, v]);
  return uv.map(([u, v], k) => ({ x: f.x0 + dx * u, y: f.y0 + v, z: f.z0 + dz * u, u, v, k }));
}

/**
 * Distance de chaque bloc du tour au bloc allumé (en blocs, dans le sens le plus court) : les flammes
 * partent du point d'allumage et se rejoignent de l'autre côté du cadre.
 */
export function ignitionDistances(ring, at) {
  let k0 = 0, best = Infinity;
  for (const c of ring) {
    const d = (c.x + 0.5 - at.x) ** 2 + (c.y + 0.5 - at.y) ** 2 + (c.z + 0.5 - at.z) ** 2;
    if (d < best) { best = d; k0 = c.k; }
  }
  const L = ring.length;
  return ring.map((c) => { const d = Math.abs(c.k - k0); return Math.min(d, L - d); });
}

/** Distance signée d'un point au plan du portail (positive du côté de la normale). */
export function planeDistance(basis, p) {
  const n = basis.normal, c = basis.center;
  return (p.x - c.x) * n.x + (p.z - c.z) * n.z;
}

// --- Système ---------------------------------------------------------------------------------------

const VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAG = /* glsl */`
uniform float uTime, uOpen, uFade, uFlash, uDark, uEyes, uMouth, uRage;
uniform vec3 uA, uB, uRim;
uniform vec2 uSize;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Rectangle (centre c, demi-taille h) en coordonnées de blocs : 1 dedans, 0 dehors.
float box(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return step(max(d.x, d.y), 0.0); }
void main() {
  // Pixels de 1/16 de bloc, comme les textures : tout l'effet est fait de carrés.
  vec2 cells = uSize * 16.0;
  vec2 uv = (floor(vUv * cells) + 0.5) / cells;
  vec2 p = (uv - 0.5) * uSize;
  float r = length((uv - 0.5) * 2.0);            // 0 au centre, 1 au milieu des bords, 1,41 aux coins
  float a = atan(p.y, p.x);
  float tStep = floor(uTime * 12.0) / 12.0;      // animation par à-coups, comme les textures animées
  float swirl = floor((sin(a * 3.0 + r * 9.0 - tStep * 5.0) * 0.5 + 0.5) * 5.0) / 4.0; // teintes en paliers
  float n = vnoise(p * 1.8 + vec2(tStep * 0.8, -tStep * 1.3)) * 0.6 + vnoise(p * 4.0 - tStep * 2.0) * 0.4;
  vec3 col = mix(uA, uB, clamp(swirl * 0.55 + n * 0.6, 0.0, 1.0));
  col += uB * pow(max(0.0, 1.0 - r), 3.0) * 1.2;  // cœur lumineux
  float edge = uOpen * 1.5;
  float mask = step(r, edge - 0.07);
  float rim = step(abs(r - edge), 0.08) * step(0.001, uOpen) * (1.0 - smoothstep(1.3, 1.5, edge));

  // Ténèbres : un noir qui monte du bas du cadre, veiné de pixels rouge sombre qui palpitent.
  float rise = (uv.y + (hash(vec2(floor(uv.x * cells.x), 7.0)) - 0.5) * 0.08) ;
  float dark = step(rise, uDark * 1.1);
  float vein = step(0.78, vnoise(p * 3.0 + vec2(0.0, -tStep * 0.7))) * (0.5 + 0.5 * sin(uTime * 7.0));
  vec3 voidCol = vec3(0.03, 0.0, 0.01) + vec3(0.45, 0.02, 0.0) * vein * (0.4 + uRage);
  // Visage : deux yeux (fentes à pupille noire) et une gueule de crocs, à l'échelle du cadre.
  float k = min(uSize.x / 2.0, uSize.y / 3.0);
  vec2 q = p / k;
  float blink = step(0.06, fract(uTime * 0.37 + 0.3)); // un clignement de temps en temps
  float eyeH = 0.15 * uEyes * blink;
  float eyes = box(q, vec2(-0.42, 0.42), vec2(0.24, eyeH)) + box(q, vec2(0.42, 0.42), vec2(0.24, eyeH));
  eyes *= step(0.001, eyeH);
  // Paupières inclinées (air mauvais) : on retire un coin en escalier.
  eyes *= step(q.y - 0.42, eyeH * (1.0 - 1.6 * (0.66 - abs(q.x)) / 0.48));
  float pupil = box(vec2(abs(q.x), q.y), vec2(0.42, 0.42), vec2(0.035, eyeH));
  vec3 eyeCol = mix(vec3(1.9, 0.04, 0.0), vec3(2.6, 0.45, 0.08), uRage); // rouge braise, plus vif avec la rage
  float mouthH = 0.36 * uMouth;
  float mouth = box(q, vec2(0.0, -0.45), vec2(0.62, mouthH)) * step(0.001, mouthH);
  // Crocs : dents triangulaires en escalier en haut et en bas de la gueule.
  float tx = fract(q.x * 4.0 + 0.5);
  float tooth = abs(tx - 0.5) * 2.0;             // 0 au milieu d'une dent, 1 entre deux
  float top = step(q.y, -0.45 + mouthH) * step(-0.45 + mouthH - (1.0 - tooth) * 0.2 * uMouth, q.y);
  float bot = step(-0.45 - mouthH, q.y) * step(q.y, -0.45 - mouthH + (1.0 - tooth) * 0.2 * uMouth);
  vec3 face = voidCol;
  face = mix(face, vec3(0.9, 0.12, 0.02) * (0.6 + 0.8 * uRage), mouth);           // gorge en feu
  face = mix(face, vec3(1.0, 0.95, 0.8), mouth * max(top, bot));                  // crocs
  face = mix(face, eyeCol, eyes);
  face = mix(face, vec3(0.0), eyes * pupil);
  // Le visage s'efface dans le tourbillon quand le portail s'ouvre.
  vec3 closed = face;
  float closedA = dark * (1.0 - mask);

  col = col * mask + closed * closedA + uRim * rim * 2.2 + vec3(uFlash);
  gl_FragColor = vec4(col, clamp(mask * 0.92 + closedA + rim, 0.0, 1.0) * uFade);
}`;

const STYLES = {
  fournaise: { a: 0x3a0a6a, b: 0xff5a1e, rim: 0xffc040, light: 0xff6a20, flash: 'rgba(255,120,30,0.55)' },
  elise: { a: 0x0e5a3a, b: 0x9cffb0, rim: 0xffe27a, light: 0xffe9a0, flash: 'rgba(255,250,220,0.95)' },
};

export class PortalOpening {
  /**
   * @param o { scene, camera, view (PlayerView), player, world, particles (ParticleSystem), audio (AudioEngine) }
   */
  constructor({ scene, camera, view, player, world, particles, audio }) {
    Object.assign(this, { scene, camera, view, player, world, particles, audio });
    this.active = null;
    this.flashEl = null;
    // Lumière du portail : posée une fois pour toutes, éteinte hors animation. Ajouter ou retirer une
    // lumière de la scène obligerait Three.js à recompiler tous les shaders (gel du navigateur).
    this.light = new THREE.PointLight(0xffffff, 0, 14, 1.6);
    this.light.position.set(0, -10000, 0);
    scene?.add(this.light);
    // Portail au sol de Ιωάννα : sa propre cinématique (ioannaPortalOpening.js), qui emprunte nos outils.
    this.ioanna = new IoannaOpening(this);
    // Portail au sol des Abysses : le tourbillon (abyssPortalOpening.js), même grue de caméra.
    this.abyss = new AbyssOpening(this);
  }

  /** Objets à préchauffer (shaders du voile et des anneaux), pour un premier portail sans gel. */
  warmObjects() {
    const s = { basis: { w: 2, h: 3 }, style: STYLES.fournaise, C: new THREE.Vector3(), n: new THREE.Vector3(0, 0, 1) };
    const scene = this.scene;
    const group = new THREE.Group();
    this.scene = group;
    try {
      this.buildVisuals(s);
      this.addRing(s, s.C, s.n, 0xffffff);
    } finally {
      this.scene = scene;
    }
    this.light.position.set(0, -10000, 0);
    return group;
  }

  /** Branche l'animation sur l'allumage des portails. */
  install() {
    setPortalOpener((ctx) => this.start(ctx));
    return this;
  }

  dispose() {
    setPortalOpener(null);
    if (this.active) this.finish(true);
    if (this.ioanna.active) this.ioanna.finish(true);
    if (this.abyss.active) this.abyss.finish(true);
  }

  get busy() { return !!this.active || this.ioanna.busy || this.abyss.busy; }

  /** Démarre l'ouverture d'un cadre ; rend true (le cadre sera rempli à la fin de l'animation). */
  start(ctx) {
    const { world, frame, type, player } = ctx;
    if (this.active || this.ioanna.busy || this.abyss.busy) return true; // une ouverture à la fois : le second clic est sans effet
    if (player && player !== this.player) return false;
    if (type.floor) return type.dimension === 'abysses' ? this.abyss.start(ctx) : this.ioanna.start(ctx);
    const kind = type.dimension === 'elise' ? 'elise' : 'fournaise';
    const basis = frameBasis(frame);
    const style = STYLES[kind];
    const ring = frameRing(frame);
    const p0 = this.player.position.clone();
    // Normale tournée vers le joueur.
    const side = planeDistance(basis, p0) < 0 ? -1 : 1;
    const n = new THREE.Vector3(basis.normal.x * side, 0, basis.normal.z * side);
    const a = new THREE.Vector3(basis.along.x, 0, basis.along.z);
    const C = new THREE.Vector3(basis.center.x, basis.center.y, basis.center.z);
    const at = this.player.target ? this.player.target.pos.clone().addScalar(0.5) : C.clone();
    const s = {
      kind, world, frame, type, basis, style, ring, n, a, C,
      dist: ignitionDistances(ring, at), lit: new Uint8Array(ring.length),
      t: 0, hitStop: 0, filled: false, events: new Set(), shake: 0, fovKick: 0,
    };
    s.maxDist = Math.max(...s.dist);
    this.active = s;
    this.buildVisuals(s);
    if (kind === 'elise') this.startElise(s, p0);
    else this.sound('portail:flammes', portalFlameSound, { duration: FOURNAISE_TIMES.dark + 0.1 }, C);
    return true;
  }

  // --- Visuels partagés ---------------------------------------------------------------------------

  buildVisuals(s) {
    const { basis, style, C, n } = s;
    const uniforms = {
      uTime: { value: 0 }, uOpen: { value: 0 }, uFade: { value: 1 }, uFlash: { value: 0 },
      uDark: { value: 0 }, uEyes: { value: 0 }, uMouth: { value: 0 }, uRage: { value: 0 },
      uA: { value: new THREE.Color(style.a) }, uB: { value: new THREE.Color(style.b) },
      uRim: { value: new THREE.Color(style.rim) }, uSize: { value: new THREE.Vector2(basis.w, basis.h) },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms, vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(basis.w, basis.h), mat);
    plane.position.copy(C);
    plane.lookAt(C.clone().add(n));
    plane.renderOrder = 11;
    plane.frustumCulled = false;
    s.plane = plane;
    s.uniforms = uniforms;
    this.scene.add(plane);

    s.light = this.light ?? new THREE.PointLight(style.light, 0, 14, 1.6);
    s.light.color.set(style.light);
    s.light.intensity = 0;
    s.light.position.copy(C).addScaledVector(n, 0.8);
    if (!s.light.parent) this.scene.add(s.light);
    s.rings = [];
  }

  /**
   * Onde de choc : anneau de petits cubes (pas de cercle lisse : on est dans un monde de blocs) qui
   * s'élargit et s'efface. `normal` : axe de l'anneau.
   */
  addRing(s, pos, normal, color, { from = 0.4, to = 7, life = 0.7, width = 0.18 } = {}) {
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const count = Math.round(28 + to * 7);
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, count);
    mesh.renderOrder = 12;
    mesh.frustumCulled = false;
    // Repère de l'anneau : deux axes dans son plan.
    const nrm = normal.clone().normalize();
    const u = Math.abs(nrm.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const v = new THREE.Vector3().crossVectors(nrm, u).normalize();
    u.crossVectors(v, nrm).normalize();
    this.scene.add(mesh);
    s.rings.push({ mesh, from, to, life, age: 0, pos: pos.clone(), u, v, count, width, jitter: Array.from({ length: count }, () => rnd(-1, 1)) });
    this.placeRing(s.rings[s.rings.length - 1], 0);
  }

  placeRing(r, k) {
    const e = 1 - (1 - k) ** 3;
    const radius = r.from + (r.to - r.from) * e;
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    // Cubes alignés sur la grille du monde (sans rotation), taille qui diminue en fin de vie.
    const size = Math.max(0.02, (0.16 + r.width * 0.9) * (1 - k * 0.6));
    for (let i = 0; i < r.count; i++) {
      const ang = (i / r.count) * Math.PI * 2;
      const rr = radius * (1 + r.jitter[i] * r.width * 0.35);
      p.copy(r.pos).addScaledVector(r.u, Math.cos(ang) * rr).addScaledVector(r.v, Math.sin(ang) * rr);
      // Petit cran sur la grille de 1/16 de bloc, comme les pixels des textures.
      p.set(Math.round(p.x * 16) / 16, Math.round(p.y * 16) / 16, Math.round(p.z * 16) / 16);
      sc.setScalar(size);
      m.compose(p, q, sc);
      r.mesh.setMatrixAt(i, m);
    }
    r.mesh.instanceMatrix.needsUpdate = true;
  }

  updateRings(s, dt) {
    for (const r of s.rings) {
      r.age += dt;
      const k = clamp01(r.age / r.life);
      r.mesh.visible = k < 1;
      if (!r.mesh.visible) continue;
      this.placeRing(r, k);
      r.mesh.material.opacity = (1 - k) ** 1.5;
    }
  }

  /** Voile rouge sombre plein écran (multiplié) : l'image entière vire au rouge sang. */
  dread(level) {
    const doc = globalThis.document;
    if (!doc) return;
    if (!this.dreadEl) {
      if (level <= 0) return;
      this.dreadEl = doc.createElement('div');
      this.dreadEl.id = 'portal-dread';
      doc.body.appendChild(this.dreadEl);
    }
    this.dreadEl.style.opacity = String(Math.max(0, Math.min(1, level)));
  }

  flash(color, strength = 1) {
    const doc = globalThis.document;
    if (!doc) return;
    if (!this.flashEl) {
      this.flashEl = doc.createElement('div');
      this.flashEl.id = 'portal-flash';
      doc.body.appendChild(this.flashEl);
    }
    const el = this.flashEl;
    el.style.transition = 'none';
    el.style.background = color;
    el.style.opacity = String(strength);
    void el.offsetWidth; // relance la transition
    el.style.transition = 'opacity 0.7s ease-out';
    el.style.opacity = '0';
  }

  sound(name, recipe, params, pos, o = {}) {
    this.audio?.play(name, recipe, params, {
      category: 'blocs', x: pos.x, y: pos.y, z: pos.z, priority: 5, maxDistance: 64, burst: [1, 0.05], ...o,
    });
  }

  /** Une seule fois par nom d'étape. */
  once(s, name) {
    if (s.events.has(name)) return false;
    s.events.add(name);
    return true;
  }

  // --- Boucle -------------------------------------------------------------------------------------

  /** À appeler après view.update() : anime et, le cas échéant, prend la main sur la caméra. */
  update(dt) {
    if (this.ioanna.active) { this.ioanna.update(dt); return; }
    if (this.abyss.active) { this.abyss.update(dt); return; }
    const s = this.active;
    if (!s) return;
    dt = Math.min(dt, 0.1);
    if (this.player.dead) { this.finish(true); return; }
    // Ralenti du choc : le temps de la cinématique avance au ralenti.
    let sdt = dt;
    if (s.hitStop > 0) { s.hitStop -= dt; sdt = dt * HIT_STOP.scale; }
    s.t += sdt;
    s.uniforms.uTime.value += sdt;
    if (s.kind === 'elise') this.updateElise(s, sdt);
    else this.updateFournaise(s, sdt);
    this.updateRings(s, sdt);
    this.applyShake(s, dt);
    const T = s.kind === 'elise' ? ELISE_TIMES : FOURNAISE_TIMES;
    if (s.t >= T.fill && this.once(s, 'fill')) {
      s.filled = true;
      openFrame(s.world, s.frame, s.type);
    }
    // Après le remplissage, la surface animée s'efface sur les vrais blocs de portail.
    s.uniforms.uFade.value = 1 - phase(s.t, T.fill, T.end);
    if (s.t >= T.end) this.finish(false);
  }

  applyShake(s, dt) {
    s.shake = Math.max(0, s.shake - dt * 1.6);
    s.fovKick = Math.max(0, s.fovKick - dt * 2.2);
    const cam = this.camera;
    const k = Math.max(s.shake * s.shake, s.tremor ?? 0);
    if (k > 0) {
      cam.position.x += rnd(-1, 1) * 0.18 * k;
      cam.position.y += rnd(-1, 1) * 0.18 * k;
      cam.position.z += rnd(-1, 1) * 0.18 * k;
      cam.rotateZ(rnd(-1, 1) * 0.05 * k);
    }
    const zoom = s.zoom ?? 0; // travelling compensé : le champ se resserre sur le portail
    if (s.fovKick > 0 || zoom > 0 || s.fovApplied) {
      cam.fov = (this.view?.baseFov ?? cam.fov) * (this.view?.fovScale ?? 1) * (1 + 0.18 * s.fovKick - 0.3 * zoom);
      cam.updateProjectionMatrix();
      s.fovApplied = s.fovKick > 0 || zoom > 0;
    }
  }

  /** Flammes sur les blocs du cadre atteints, éclats quand un bloc s'embrase. `power` : densité. */
  burnFrame(s, dt, reach, power = 1) {
    const pool = this.particles?.pool;
    if (!pool) return;
    const { n, a } = s;
    for (let i = 0; i < s.ring.length; i++) {
      if (s.dist[i] > reach) continue;
      const c = s.ring[i];
      const cx = c.x + 0.5, cy = c.y + 0.5, cz = c.z + 0.5;
      if (!s.lit[i]) {
        s.lit[i] = 1;
        for (let k = 0; k < 7; k++) {
          pool.spawn(cx, cy, cz, rnd(-2, 2), rnd(1, 4), rnd(-2, 2), rnd(0.3, 0.6), rnd(0.07, 0.13),
            1.6, rnd(0.8, 1.2), 0.25, 1, SHAPE.SQUARE, 6, 0.5, FLAG.FADE | FLAG.SHRINK);
        }
      }
      const count = dt * 46 * power;
      for (let k = Math.floor(count + Math.random()); k > 0; k--) {
        // Sur les faces avant et arrière du bloc (pas dedans, où on ne les verrait pas).
        const off = rnd(-0.5, 0.5), side = (Math.random() < 0.65 ? 1 : -1) * rnd(0.52, 0.8), up = rnd(-0.5, 0.5);
        const hot = Math.random();
        // Langues de feu : grosses lueurs orange qui montent, cœur jaune plus petit.
        pool.spawn(
          cx + a.x * off + n.x * side, cy + up, cz + a.z * off + n.z * side,
          rnd(-0.3, 0.3), rnd(1.4, 3), rnd(-0.3, 0.3), rnd(0.35, 0.75), hot < 0.6 ? rnd(0.16, 0.3) : rnd(0.08, 0.16),
          1.6, 0.45 + hot * 0.8, 0.06 + hot * 0.2, 1, SHAPE.SQUARE, -2.5, 1.2, FLAG.FADE | FLAG.SHRINK,
        );
        if (Math.random() < 0.08) {
          pool.spawn(cx + rnd(-0.4, 0.4), cy + 0.6, cz + rnd(-0.4, 0.4), rnd(-0.2, 0.2), rnd(0.3, 0.6), rnd(-0.2, 0.2),
            rnd(1.1, 1.7), rnd(0.2, 0.3), 0.14, 0.12, 0.12, 0.6, SHAPE.SQUARE, -0.3, 0.8, FLAG.FADE, 1.2);
        }
      }
    }
  }

  // --- Fournaise ----------------------------------------------------------------------------------

  updateFournaise(s, dt) {
    const T = FOURNAISE_TIMES;
    const { C, n, a, basis } = s;
    const pool = this.particles?.pool;
    const t = s.t;
    const U = s.uniforms;
    // 1. Les flammes courent autour du cadre.
    const reach = s.maxDist * smooth(phase(t, 0, T.dark));
    const after = 1 - phase(t, T.fill, T.end);
    this.burnFrame(s, dt, t < T.fill ? reach : s.maxDist, t < T.blast ? 1 : 0.35 + 0.65 * after);

    // Battements de cœur, de plus en plus rapides jusqu'au rugissement.
    if (t < T.blast) {
      s.beatAt = s.beatAt ?? 0.35;
      if (t >= s.beatAt) {
        const urgency = phase(t, 0, T.blast);
        this.sound('portail:coeur', heartbeatSound, { strength: 0.6 + urgency * 0.6 }, this.player.position, { category: 'joueur', burst: [2, 0.05] });
        s.lastBeat = t;
        s.beatAt = t + 0.95 - 0.55 * urgency;
      }
    }
    const sinceBeat = s.lastBeat === undefined ? 9 : t - s.lastBeat;
    const pulse = Math.max(0, 1 - sinceBeat * 5) + Math.max(0, 1 - Math.abs(sinceBeat - 0.22) * 6) * 0.6;
    // Voile rouge : il monte avec les ténèbres, bat avec le cœur, culmine au rugissement, puis se retire.
    const dreadBase = 0.15 * phase(t, 0.3, T.dark) + 0.35 * phase(t, T.dark, T.blast);
    const roarDread = Math.max(0, 1 - Math.abs(t - T.blast - 0.1) * 2.2) * 0.5;
    this.dread((dreadBase + pulse * 0.12 * phase(t, 0.3, T.blast) + roarDread) * (1 - phase(t, T.open + 0.4, T.end)));

    // 2. Ténèbres qui montent dans le cadre ; le sol tremble, la lave jaillit autour.
    U.uDark.value = smooth(phase(t, T.dark, T.eyes - 0.1)) * (t < T.fill ? 1 : 0);
    if (t >= T.dark && this.once(s, 'drone')) this.sound('portail:grondement', portalDroneSound, { duration: T.blast - T.dark + 0.2 }, C);
    s.tremor = t < T.blast ? 0.05 + 0.35 * phase(t, T.dark, T.blast) + pulse * 0.08 : 0;
    if (t >= T.dark && t < T.open + 0.6 && pool) {
      s.geyserAt = s.geyserAt ?? t;
      while (t >= s.geyserAt) {
        s.geyserAt += Math.max(0.06, 0.3 - 0.22 * phase(t, T.dark, T.blast));
        this.geyser(s);
      }
    }
    s.light.intensity = 3 + 14 * phase(t, 0, T.dark) - 10 * phase(t, T.dark, T.eyes) + 18 * U.uRage.value
      + 45 * Math.max(0, 1 - Math.abs(t - T.blast) * 3) - 20 * phase(t, T.fill, T.end);
    s.light.color.setRGB(1, 0.42 - 0.3 * phase(t, T.dark, T.blast), 0.12);

    // 3. Les yeux s'ouvrent, la gueule se fend ; grondement de bête.
    U.uEyes.value = smooth(phase(t, T.eyes, T.eyes + 0.35)) * (1 - phase(t, T.open, T.open + 0.5));
    U.uMouth.value = easeOutBack(phase(t, T.mouth, T.inhale + 0.1)) * (1 - phase(t, T.open, T.open + 0.5));
    U.uRage.value = phase(t, T.mouth, T.blast) * (1 - phase(t, T.open, T.fill));
    if (t >= T.eyes && this.once(s, 'growl')) this.sound('portail:grognement', demonGrowlSound, { duration: T.blast - T.eyes }, C);
    // Le champ de vision se resserre sur le visage (travelling « vertige »).
    s.zoom = smooth(phase(t, T.eyes, T.blast)) * (t < T.blast ? 1 : 0);

    // 4. Aspiration : l'air, les braises et le joueur sont attirés vers la gueule.
    if (t >= T.inhale && t < T.blast) {
      if (this.once(s, 'inhale')) this.sound('portail:souffle', portalBlastSound, { inhale: T.blast - T.inhale }, C);
      const p = this.player, d = p.position.distanceTo(C);
      if (d < 9 && p.velocity) {
        const pull = (1 - d / 9) * 26 * dt;
        p.velocity.x -= n.x * pull; p.velocity.z -= n.z * pull;
      }
      if (pool) {
        for (let k = Math.floor(dt * 300); k > 0; k--) {
          const u = Math.random() * 2 - 1, ang = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u);
          const dir = new THREE.Vector3(h * Math.cos(ang), u, h * Math.sin(ang));
          const r = rnd(2.5, 5), life = Math.max(0.12, T.blast - t);
          const ember = Math.random() < 0.5;
          pool.spawn(C.x + dir.x * r, C.y + dir.y * r, C.z + dir.z * r, -dir.x * r / life, -dir.y * r / life, -dir.z * r / life,
            life, ember ? rnd(0.06, 0.12) : rnd(0.12, 0.22), ember ? 1.4 : 0.2, ember ? 0.5 : 0.05, ember ? 0.1 : 0.05,
            ember ? 1 : 0.6, SHAPE.SQUARE, 0, 0, FLAG.FADE);
        }
      }
    }

    // 5. Rugissement : déflagration de feu qui sort de la gueule, ondes de choc, recul.
    if (t >= T.blast && this.once(s, 'blast')) {
      this.flash('rgba(255,40,0,0.9)', 0.85);
      this.sound('portail:rugissement', demonRoarSound, null, C, { maxDistance: 96 });
      s.shake = 1.35; s.fovKick = 1.3;
      const plane = new THREE.Vector3(basis.normal.x, 0, basis.normal.z);
      this.addRing(s, C, plane, 0xffa040, { from: 0.5, to: 11, life: 0.9, width: 0.22 });
      this.addRing(s, C, plane, 0xff2a08, { from: 0.3, to: 7, life: 0.7, width: 0.4 });
      this.addRing(s, C, plane, 0x3a0000, { from: 0.2, to: 14, life: 1.3, width: 0.3 });
      const ground = new THREE.Vector3(C.x, s.frame.y0 + 0.05, C.z);
      this.addRing(s, ground, new THREE.Vector3(0, 1, 0), 0xff7a20, { from: 0.5, to: 10, life: 1.0, width: 0.15 });
      this.addRing(s, ground, new THREE.Vector3(0, 1, 0), 0xff2000, { from: 0.3, to: 6, life: 0.8, width: 0.3 });
      if (pool) {
        for (let i = 0; i < 260; i++) {
          // Cône de feu craché par la gueule, surtout vers le joueur.
          const dirSide = Math.random() < 0.8 ? 1 : -1;
          const v = n.clone().multiplyScalar(dirSide * rnd(6, 17))
            .addScaledVector(a, rnd(-5, 5)).add(new THREE.Vector3(0, rnd(-2, 6), 0));
          const hot = Math.random();
          const x = C.x + a.x * rnd(-basis.w / 2, basis.w / 2), y = C.y + rnd(-basis.h / 2, basis.h / 2), z = C.z + a.z * rnd(-basis.w / 2, basis.w / 2);
          if (i % 3 === 0) pool.spawn(x, y, z, v.x, v.y, v.z, rnd(0.8, 1.5), rnd(0.22, 0.4), 0.12, 0.04, 0.04, 0.8, SHAPE.SQUARE, -1, 2.6, FLAG.FADE, 0.6);
          else pool.spawn(x, y, z, v.x, v.y, v.z, rnd(0.4, 0.9), rnd(0.12, 0.26), 1.6, 0.35 + hot * 0.6, 0.05 + hot * 0.1, 1, SHAPE.SQUARE, 2, 2.2, FLAG.FADE | FLAG.SHRINK);
        }
      }
      for (let i = 0; i < 6; i++) this.geyser(s, 1.6);
      // Le souffle repousse violemment le joueur s'il est proche.
      const p = this.player, d = p.position.distanceTo(C);
      if (d < 8 && p.velocity) {
        const push = (1 - d / 8) * 12;
        p.velocity.x += n.x * push; p.velocity.z += n.z * push;
        p.velocity.y = Math.max(p.velocity.y, 4 * (1 - d / 8));
      }
    }

    // 6. Ouverture : le visage se dissout, la surface s'ouvre en tourbillonnant depuis le centre.
    if (t >= T.open) {
      if (this.once(s, 'open')) this.sound('portail:ouverture', portalOpenSound, { tone: 'fournaise', duration: T.fill - T.open + 0.3 }, C);
      U.uOpen.value = Math.max(0.05, easeOutBack(phase(t, T.open, T.fill - 0.15)));
      U.uFlash.value = 0.6 * Math.max(0, 1 - (t - T.open) * 4);
      if (pool) {
        // Volutes violettes aspirées par le portail.
        for (let k = Math.floor(dt * 40); k > 0; k--) {
          const x = C.x + a.x * rnd(-basis.w / 2, basis.w / 2), y = C.y + rnd(-basis.h / 2, basis.h / 2), z = C.z + a.z * rnd(-basis.w / 2, basis.w / 2);
          pool.spawn(x + n.x * 1.2, y, z + n.z * 1.2, -n.x * 1.2, rnd(-0.2, 0.2), -n.z * 1.2, 0.9, rnd(0.08, 0.14), 0.75, 0.3, 1, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
        }
      }
    }
  }

  /** Éruption de lave : une gerbe de carrés incandescents qui jaillit du sol autour du portail. */
  geyser(s, power = 1) {
    const pool = this.particles?.pool;
    if (!pool) return;
    const { C, n, a } = s;
    const side = Math.random() < 0.75 ? 1 : -1;
    const g = C.clone().addScaledVector(n, side * rnd(1.2, 5.5)).addScaledVector(a, rnd(-5, 5));
    const gx = Math.floor(g.x) + 0.5, gz = Math.floor(g.z) + 0.5, gy = s.frame.y0 + 0.05;
    for (let i = 0; i < 16 * power; i++) {
      const hot = Math.random();
      pool.spawn(gx + rnd(-0.4, 0.4), gy, gz + rnd(-0.4, 0.4), rnd(-1.2, 1.2), rnd(4, 9) * power, rnd(-1.2, 1.2), rnd(0.7, 1.3), rnd(0.1, 0.22),
        1.6, 0.25 + hot * 0.6, 0.02 + hot * 0.08, 1, SHAPE.SQUARE, 14, 0.4, FLAG.COLLIDE | FLAG.FADE);
    }
    for (let i = 0; i < 4; i++) {
      pool.spawn(gx + rnd(-0.3, 0.3), gy + 0.3, gz + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(1, 2), rnd(-0.3, 0.3), rnd(1, 1.8), rnd(0.2, 0.32),
        0.1, 0.06, 0.06, 0.7, SHAPE.SQUARE, -0.5, 0.8, FLAG.FADE, 0.8);
    }
  }

  // --- Ελίζ --------------------------------------------------------------------------------------

  /** Sol sous (x, z) près de la hauteur y : hauteur des pieds, ou null s'il n'y a pas de place. */
  standY(x, y, z) {
    const w = this.world;
    const bx = Math.floor(x), bz = Math.floor(z);
    const free = (yy) => !isSolid(w.getBlock(bx, yy, bz)) && BLOCK_DEFS[w.getBlock(bx, yy, bz)]?.model !== 'portal';
    for (let dy = 1; dy >= -2; dy--) {
      const fy = Math.floor(y) + dy;
      if (isSolid(w.getBlock(bx, fy - 1, bz)) && free(fy) && free(fy + 1)) return fy;
    }
    return null;
  }

  startElise(s, p0) {
    const { n, a, C, basis } = s;
    const player = this.player;
    // Point de frappe : devant le portail, face à lui ; point d'élan : quelques blocs en arrière.
    const lat = Math.max(-basis.w / 2 + 0.5, Math.min(basis.w / 2 - 0.5, (p0.x - C.x) * a.x + (p0.z - C.z) * a.z));
    let S = C.clone().addScaledVector(n, 1.4).addScaledVector(a, lat);
    let sy = this.standY(S.x, s.frame.y0, S.z);
    if (sy === null) { S = p0.clone(); sy = p0.y; }
    S.y = sy;
    let B = null;
    for (const run of [4.5, 3.5, 2.5]) {
      const b = S.clone().addScaledVector(n, run);
      const by = this.standY(b.x, S.y, b.z);
      if (by !== null) { b.y = by; B = b; break; }
    }
    if (!B) B = S.clone().addScaledVector(n, 2.5);
    s.p0 = p0; s.S = S; s.B = B;
    s.faceYaw = Math.atan2(n.x, n.z); // regard tourné vers le portail (direction −n)
    s.walk = 0;

    // Caméra : de côté, en hauteur, en spectatrice ; du côté le plus dégagé.
    const focus = S.clone().lerp(B, 0.35).setY(S.y + 1.6);
    focus.lerp(C, 0.25);
    let best = null;
    for (const sideSign of [1, -1]) {
      const dir = n.clone().multiplyScalar(0.95).addScaledVector(a, sideSign * 1.05).add(new THREE.Vector3(0, 0.5, 0)).normalize();
      const d = this.view?.obstacleDistance ? this.view.obstacleDistance(focus, dir, 10) : 10;
      if (!best || d > best.d) best = { dir, d };
    }
    s.focus = focus;
    s.camDir = best.dir;
    s.camDist = Math.max(3.5, best.d);
    s.camFrom = { pos: this.camera.position.clone(), quat: this.camera.quaternion.clone() };

    // Le joueur ne bouge plus ; son modèle joue la scène.
    player.cinematic = true;
    if (player.velocity) player.velocity.set(0, 0, 0);
    if (this.view) this.view.cinematic = true;
    globalThis.document?.body.classList.add('cinematic');
    // Marteau : celui tenu en main (modèle 3e personne) ; sinon un marteau de juge prêté à la scène.
    s.ownGavel = null;
    if (this.view?.handSocket && !this.view.held3) {
      s.ownGavel = buildHeldItem('marteau_juge');
      this.view?.handSocket?.add(s.ownGavel.group);
    }
    const held = this.view?.held3 ?? s.ownGavel;
    s.gavel = held?.group ?? null;
    s.gavelScale = s.gavel ? s.gavel.scale.x : 1;
  }

  updateElise(s, dt) {
    const T = ELISE_TIMES;
    const { C, n, a, S, B } = s;
    const pool = this.particles?.pool;
    const view = this.view;
    const model = view?.model;
    const t = s.t;

    // --- Le joueur (modèle) ---
    let pos = S, walkAmount = 0, jump = 0;
    if (t < T.backEnd) {
      // Recule pour prendre de l'élan, toujours face au portail.
      const k = smooth(phase(t, T.back, T.backEnd));
      pos = s.p0.clone().lerp(B, k);
      walkAmount = t > T.back && t < T.backEnd ? 0.7 : 0;
      s.walk -= dt * 2.4 * 2.2 * walkAmount;
    } else if (t < T.windEnd) {
      pos = B;
    } else if (t < T.runEnd) {
      // Course vers le portail puis saut.
      const k = phase(t, T.windEnd, T.runEnd);
      pos = B.clone().lerp(S, k * k * (2 - k) * 0.6 + k * 0.4);
      walkAmount = k < 0.7 ? 1.3 : 0;
      s.walk += dt * 2.4 * 7 * (k < 0.7 ? 1 : 0);
      const j = phase(k, 0.6, 1);
      jump = Math.sin(Math.PI * j) * 1.3;
    }
    const wind = smooth(phase(t, T.backEnd + 0.1, T.windEnd));          // bras levés
    const slam = phase(t, T.runEnd - 0.06, T.impact);                    // coup vers le bas
    const recover = smooth(phase(t, T.impact + 0.6, T.fill));            // retour au repos
    const crouch = Math.max(0, Math.sin(Math.PI * phase(t, T.backEnd, T.windEnd))) * 0.18 + (t >= T.impact ? 0.2 * (1 - recover) : 0);
    if (model) {
      const g = model.group;
      g.visible = true;
      g.position.set(pos.x, pos.y + jump - crouch * 0.6, pos.z);
      g.rotation.set(0, s.faceYaw + Math.PI, 0);
      animateModel(model, {
        walk: s.walk, amount: walkAmount, headYaw: 0, headPitch: -0.1 * wind, time: s.t,
        attack: 1, swingKind: 'chop', airborne: jump > 0.05, sneak: crouch, holding: true,
      });
      const P = model.parts;
      // Deux mains sur le manche, au-dessus de la tête, puis abattues vers l'avant.
      const m = Math.max(wind, slam > 0 ? 1 : 0) * (1 - recover);
      if (m > 0) {
        const pose = -2.95 + (2.95 - 1.15) * slam;
        P.armR.rotation.x = P.armR.rotation.x * (1 - m) + pose * m;
        P.armL.rotation.x = P.armL.rotation.x * (1 - m) + (pose + 0.08) * m;
        P.armR.rotation.y = -0.18 * m; P.armL.rotation.y = 0.32 * m;
        P.armR.rotation.z *= 1 - m; P.armL.rotation.z *= 1 - m;
        P.torso.rotation.x += (-0.22 + 0.64 * slam) * m;
      }
      model.material?.color?.setScalar(1);
      if (view.held3?.setLight) view.held3.setLight(view.skyLevel ?? 1, view.blockLevel ?? 0);
    }
    // Le marteau grandit pendant l'armé, puis reprend sa taille.
    if (s.gavel) {
      const grow = smooth(phase(t, T.backEnd, T.windEnd)) * (1 - smooth(phase(t, T.fill, T.camBack + 0.3)));
      s.gavel.scale.setScalar(s.gavelScale * (1 + 2.6 * grow));
    }
    // Charge : étincelles d'or en spirale autour du marteau levé.
    if (t > T.backEnd && t < T.impact && pool && model) {
      if (this.once(s, 'charge')) this.sound('portail:charge', portalOpenSound, { tone: 'elise', duration: T.impact - T.backEnd }, pos);
      const head = new THREE.Vector3(pos.x, pos.y + jump + 2.4 + 1.2 * wind, pos.z);
      for (let k = Math.floor(dt * 70); k > 0; k--) {
        const ang = rnd(0, Math.PI * 2), r = rnd(0.6, 1.4);
        pool.spawn(head.x + Math.cos(ang) * r, head.y + rnd(-0.5, 0.5), head.z + Math.sin(ang) * r,
          -Math.cos(ang) * r * 1.5, rnd(0.2, 0.8), -Math.sin(ang) * r * 1.5, rnd(0.4, 0.7), rnd(0.06, 0.12),
          1, 0.85, 0.35, 1, SHAPE.SQUARE, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
      }
    }

    // --- Le choc ---
    if (t >= T.impact && this.once(s, 'impact')) this.impactElise(s);
    s.light.intensity = 4 * phase(t, T.backEnd, T.impact) + Math.max(0, 1 - Math.max(0, t - T.impact) * 1.5) * 70 + 10 * phase(t, T.open, T.fill) * (1 - phase(t, T.fill, T.end));
    if (t >= T.open) {
      if (this.once(s, 'open')) this.sound('portail:ouverture', portalOpenSound, { tone: 'elise', duration: T.fill - T.open + 0.4 }, C);
      s.uniforms.uOpen.value = easeOutBack(phase(t, T.open, T.fill - 0.2));
      s.uniforms.uFlash.value = 0.8 * Math.max(0, 1 - (t - T.open) * 3);
      if (pool) {
        for (let k = Math.floor(dt * 30); k > 0; k--) {
          const x = C.x + a.x * rnd(-s.basis.w / 2, s.basis.w / 2), y = C.y + rnd(-s.basis.h / 2, s.basis.h / 2), z = C.z + a.z * rnd(-s.basis.w / 2, s.basis.w / 2);
          pool.spawn(x, y, z, n.x * rnd(0.3, 1), rnd(0.3, 1.2), n.z * rnd(0.3, 1), rnd(0.8, 1.4), rnd(0.07, 0.13), 0.7, 1, 0.75, 1, SHAPE.SQUARE, -0.3, 0.5, FLAG.FADE);
        }
      }
    }
    // Cadre de bibliothèques : lueur dorée une fois frappé.
    if (t > T.impact && t < T.fill + 0.4) this.burnGold(s, dt);

    // --- Caméra spectatrice ---
    this.eliseCamera(s);
  }

  /** Étincelles dorées le long du cadre (le choc se propage dans les bibliothèques). */
  burnGold(s, dt) {
    const pool = this.particles?.pool;
    if (!pool) return;
    const reach = s.maxDist * smooth(phase(s.t, ELISE_TIMES.impact, ELISE_TIMES.open + 0.4));
    for (let i = 0; i < s.ring.length; i++) {
      if (s.dist[i] > reach || Math.random() > dt * 10) continue;
      const c = s.ring[i];
      pool.spawn(c.x + 0.5 + rnd(-0.5, 0.5), c.y + 0.5 + rnd(-0.5, 0.5), c.z + 0.5 + rnd(-0.5, 0.5), rnd(-0.4, 0.4), rnd(0.5, 1.5), rnd(-0.4, 0.4),
        rnd(0.5, 0.9), rnd(0.08, 0.14), 1, 0.85, 0.4, 1, SHAPE.SQUARE, -0.5, 1, FLAG.FADE | FLAG.SHRINK);
    }
  }

  impactElise(s) {
    const { C, n, a, S, basis } = s;
    const pool = this.particles?.pool;
    s.hitStop = HIT_STOP.duration;
    s.shake = 1.25; s.fovKick = 1;
    this.flash(s.style.flash, 1);
    this.sound('portail:marteau', gavelSlamSound, null, C, { category: 'joueur', maxDistance: 96 });
    // Point de frappe : la tête du marteau sur la surface du portail.
    const hit = new THREE.Vector3(S.x, Math.min(C.y, S.y + 1.4), S.z).addScaledVector(n, -1.2);
    const plane = new THREE.Vector3(basis.normal.x, 0, basis.normal.z);
    this.addRing(s, hit, plane, 0xffe27a, { from: 0.3, to: 11, life: 1.0, width: 0.12 });
    this.addRing(s, hit, plane, 0xffffff, { from: 0.2, to: 6, life: 0.55, width: 0.35 });
    this.addRing(s, hit, plane, 0x7fe08a, { from: 0.2, to: 8, life: 1.3, width: 0.08 });
    const ground = new THREE.Vector3(S.x, S.y + 0.05, S.z);
    this.addRing(s, ground, new THREE.Vector3(0, 1, 0), 0xffe27a, { from: 0.5, to: 13, life: 1.1, width: 0.1 });
    this.addRing(s, ground, new THREE.Vector3(0, 1, 0), 0xffffff, { from: 0.3, to: 7, life: 0.7, width: 0.25 });
    if (!pool) return;
    // Gerbe d'or.
    for (let i = 0; i < 160; i++) {
      const u = Math.random() * 2 - 1, ang = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u), sp = rnd(4, 16);
      pool.spawn(hit.x, hit.y, hit.z, h * Math.cos(ang) * sp, Math.abs(u) * sp * 0.8 + 2, h * Math.sin(ang) * sp,
        rnd(0.5, 1.2), rnd(0.08, 0.2), 1, rnd(0.75, 0.92), rnd(0.25, 0.5), 1, SHAPE.SQUARE, 9, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
    // Pluie de feuillets (les bibliothèques du cadre).
    for (let i = 0; i < 130; i++) {
      const v = n.clone().multiplyScalar(rnd(-2, 7)).addScaledVector(a, rnd(-6, 6)).add(new THREE.Vector3(0, rnd(3, 9), 0));
      const shade = rnd(0.88, 1);
      pool.spawn(hit.x + rnd(-1, 1), hit.y + rnd(-1, 1), hit.z + rnd(-1, 1), v.x, v.y, v.z, rnd(2.4, 3.8), rnd(0.16, 0.26),
        shade, shade * 0.97, shade * 0.86, 1, SHAPE.SQUARE, 3.2, 1.8, FLAG.COLLIDE | FLAG.FADE);
    }
    // Souffle vert et poussière au sol.
    for (let i = 0; i < 50; i++) {
      const ang = Math.random() * Math.PI * 2, sp = rnd(3, 8);
      pool.spawn(S.x, S.y + 0.2, S.z, Math.cos(ang) * sp, rnd(0.2, 1), Math.sin(ang) * sp, rnd(0.8, 1.4), rnd(0.2, 0.4),
        0.55, 0.85, 0.6, 0.55, SHAPE.SQUARE, -0.2, 2.4, FLAG.FADE, 0.6);
    }
    const below = this.world.getBlock(Math.floor(S.x), Math.floor(S.y) - 1, Math.floor(S.z));
    if (below) this.particles.dust?.(S.x, S.y, S.z, below, 24, 3);
  }

  /** Caméra : des yeux vers la place de spectateur, lent travelling, puis retour aux yeux. */
  eliseCamera(s) {
    const T = ELISE_TIMES;
    const cam = this.camera;
    const t = s.t;
    // Caméra « normale » de cette image (yeux, ou 3e personne), placée par Player et PlayerView.
    const natural = { pos: cam.position.clone(), quat: cam.quaternion.clone() };
    // Place de spectateur, qui se rapproche doucement pendant la scène.
    const dolly = 1 - 0.18 * smooth(phase(t, 0, T.fill));
    const spec = s.focus.clone().addScaledVector(s.camDir, s.camDist * dolly);
    const look = new THREE.Matrix4().lookAt(spec, s.focus, new THREE.Vector3(0, 1, 0));
    const specQuat = new THREE.Quaternion().setFromRotationMatrix(look);
    if (t < T.camIn) {
      const k = smooth(phase(t, 0, T.camIn));
      cam.position.copy(s.camFrom.pos).lerp(spec, k);
      cam.quaternion.copy(s.camFrom.quat).slerp(specQuat, k);
    } else if (t < T.camBack) {
      cam.position.copy(spec);
      cam.quaternion.copy(specQuat);
    } else {
      // Retour à la caméra du joueur, désormais devant le portail.
      if (this.once(s, 'teleport')) {
        this.placePlayer(s);
        this.view?.updateCamera?.(0);
        natural.pos.copy(cam.position); natural.quat.copy(cam.quaternion);
      }
      const k = smooth(phase(t, T.camBack, T.end));
      cam.position.copy(spec).lerp(natural.pos, k);
      cam.quaternion.copy(specQuat).slerp(natural.quat, k);
    }
  }

  /** Le joueur se retrouve là où son modèle a frappé, face au portail. */
  placePlayer(s) {
    const p = this.player;
    p.position.set(s.S.x, s.S.y + 0.01, s.S.z);
    p.yaw = s.faceYaw;
    p.pitch = 0;
    if (p.velocity) p.velocity.set(0, 0, 0);
    p.updateCamera?.();
    if (this.view) this.view.bodyYaw = p.yaw;
  }

  /** Fin (ou abandon) : remplit le portail si ce n'est pas fait, rend la main au joueur. */
  finish(aborted) {
    const s = this.active;
    if (!s) return;
    this.active = null;
    if (!s.filled) openFrame(s.world, s.frame, s.type);
    if (s.kind === 'elise') {
      if (!s.events.has('teleport') && !aborted) this.placePlayer(s);
      this.player.cinematic = false;
      if (this.view) this.view.cinematic = false;
      globalThis.document?.body.classList.remove('cinematic');
      if (s.gavel) s.gavel.scale.setScalar(s.gavelScale);
      if (s.ownGavel) { s.ownGavel.group.removeFromParent(); disposeHeldItem(s.ownGavel); }
    }
    for (const r of s.rings) { this.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); r.mesh.dispose?.(); }
    this.scene.remove(s.plane); s.plane.geometry.dispose(); s.plane.material.dispose();
    s.light.intensity = 0; s.light.position.y = -10000; // la lumière reste dans la scène (pas de recompilation)
    if (s.fovApplied) { s.fovKick = 0; s.zoom = 0; s.tremor = 0; this.applyShake(s, 0); }
    this.dread(0);
  }
}
