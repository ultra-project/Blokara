// Faisceaux des balises, tout en carrés.
//
// Une balise allumée projette jusqu'au plafond du monde une colonne de lumière carrée : un cœur étroit
// de pixels qui défilent vers le haut comme des braises aspirées, et une gaine plus large, trouée de
// carrés, qui tourne en sens inverse. Des cadres carrés montent le long du faisceau, des cubes de
// lumière s'en échappent au pied ; le verre teinté posé au-dessus colore la suite du faisceau.
//
// Allumage (beacon:activate), en trois temps :
//  1. Éveil (1,1 s) : les étages de la pyramide s'illuminent l'un après l'autre, du bas vers le haut
//     (un cadre carré flambe sur chaque étage), et des cubes de lumière s'arrachent des blocs précieux
//     pour plonger en spirale vers le cœur de la balise, qui gonfle et palpite.
//  2. Jaillissement : éclair cubique, le faisceau s'élance du pied jusqu'au ciel (tête de cubes qui
//     tournoient), onde de choc carrée qui balaie la pyramide, gerbe de cubes, double cadre qui grimpe.
//  3. Régime : le faisceau s'élargit un instant puis se pose.
// Extinction (beacon:deactivate) : le faisceau se rétracte vers la balise et s'effondre en cubes qui
// retombent en pluie. Toutes les 4 s, une onde (beacon:pulse) remonte le faisceau ; si le joueur reçoit
// les pouvoirs, quelques carrés de lumière s'enroulent autour de lui.
//
// Matériaux et géométries construits une fois et préchauffés (warmObjects) : aucune compilation en jeu.
import * as THREE from 'three';
import { MAX_Y } from '../world/constants.js';
import { litBeacons } from '../gameplay/balise.js';
import { SHAPE, FLAG } from './particles.js';

export const IGNITE_CHARGE = 1.1;          // s d'éveil avant le jaillissement
export const IGNITE_RISE = 0.75;           // s pour que le faisceau atteigne le ciel
export const COLLAPSE_TIME = 0.9;
export const RING_EVERY = 1.25;            // s entre deux cadres qui montent
const TOP = MAX_Y + 1;
const MAX_SHARDS = 420;
const MAX_RINGS = 10;
const CORE_TINT = new THREE.Color(0.55, 0.95, 1.0); // lueur du cœur : cyan de l'étoile

const clamp01 = (v) => Math.max(0, Math.min(1, v));
/** Couleur du verre rendue plus vive pour la lumière (les teintes des blocs sont un peu ternes). */
export const vivid = (c) => { const m = (c[0] + c[1] + c[2]) / 3; const k = 1 / Math.max(0.35, Math.max(...c.map((v) => m + (v - m) * 1.9))); return c.map((v) => clamp01((m + (v - m) * 1.9) * k)); };
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t * t;
const rnd = (a, b) => a + Math.random() * (b - a);

// --- Shaders ---------------------------------------------------------------------------------------------

const BEAM_VERT = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vNrm;
  varying float vY;
  void main() {
    vObj = position;
    vNrm = normal;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vY = w.y;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

// Colonne : pixels carrés qui défilent vers le haut. uShell = 0 cœur (4 colonnes de pixels, plein),
// 1 gaine (8 colonnes, trouée). uHead : sommet visible (croissance, rétraction), uBase : pied.
const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime, uAlpha, uHead, uBase, uShell, uBoost;
  varying vec3 vObj;
  varying vec3 vNrm;
  varying float vY;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    if (vY > uHead || vY < uBase) discard;
    if (abs(vNrm.y) > 0.5) discard;                         // pas de couvercle : on voit la colonne de profil
    float u = (abs(vNrm.x) > 0.5 ? vObj.z : vObj.x) + 0.5;  // 0..1 en travers de la face
    float cols = uShell > 0.5 ? 8.0 : 4.0;
    float px = floor(u * cols);
    float speed = uShell > 0.5 ? 2.5 : 6.0;                 // blocs par seconde
    float py = floor(vY * 8.0 - uTime * speed * 8.0 - px * 3.0);
    float n = hash(vec2(px, py));
    float band = hash(vec2(px + 17.0, floor(py / 5.0)));
    float a;
    vec3 c;
    if (uShell > 0.5) {
      if (n < 0.38) discard;                                  // gaine trouée de carrés
      a = 0.16 + 0.16 * band;
      c = uColor;
    } else {
      float edge = (px == 0.0 || px == cols - 1.0) ? 0.0 : 1.0;
      float hot = step(0.62, band) * 0.5 + step(0.86, n) * 0.5;
      a = 0.55 + 0.3 * band + 0.15 * edge;
      // Couleur saturée du verre ; les pixels « chauds » blanchissent un peu.
      c = mix(uColor * uColor * 1.3, vec3(1.0), 0.12 * edge + 0.3 * hot);
    }
    // Tête : les derniers blocs sous le sommet brillent ; pied : naissance progressive.
    float tip = clamp(1.0 - (uHead - vY) / 6.0, 0.0, 1.0);
    c = mix(c, vec3(1.0), tip * 0.6);
    a *= 1.0 + tip * 1.5;
    a *= clamp((vY - uBase) * 2.0, 0.0, 1.0);
    // Vers le ciel, le faisceau s'amenuise un peu (lisible de loin sans éblouir).
    a *= mix(1.0, 0.55, clamp((vY - uBase) / 260.0, 0.0, 1.0));
    gl_FragColor = vec4(c * (1.0 + uBoost), clamp(a * uAlpha * (1.0 + uBoost), 0.0, 1.0));
  }
`;

// Cadre carré (bord de 2 pixels sur 16) : anneaux qui montent, étages de la pyramide, onde de choc.
const FRAME_VERT = /* glsl */ `
  varying vec3 vObj;
  void main() {
    vObj = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const FRAME_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha, uWidth, uTime;
  varying vec3 vObj;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    float d = max(abs(vObj.x), abs(vObj.z));
    if (d < 0.5 - uWidth) discard;
    // Bord en pixels : quelques carrés plus clairs qui courent le long du cadre.
    float s = floor((vObj.x + vObj.z) * 24.0 + uTime * 10.0);
    float k = 0.75 + 0.25 * step(0.6, hash(vec2(s, 3.0)));
    gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.35) * k, uAlpha);
  }
`;

function beamMaterial(shell) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(1, 1, 1) }, uTime: { value: 0 }, uAlpha: { value: 1 },
      uHead: { value: TOP }, uBase: { value: 0 }, uShell: { value: shell ? 1 : 0 }, uBoost: { value: 0 },
    },
    vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

function frameMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(1, 1, 1) }, uAlpha: { value: 1 }, uWidth: { value: 2 / 16 }, uTime: { value: 0 } },
    vertexShader: FRAME_VERT, fragmentShader: FRAME_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

// Géométries partagées : colonne (pied à l'origine), cadre plat, cube.
const COLUMN = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
const FRAME = new THREE.BoxGeometry(1, 0.06, 1);
const CUBE = new THREE.BoxGeometry(1, 1, 1);

export class BeaconBeams {
  /** @param opts { scene, particles, eye: () => Vector3 } */
  constructor({ scene, particles = null, eye = null }) {
    this.scene = scene;
    this.particles = particles;
    this.eye = eye;
    this.time = 0;
    this.rigs = new Map();                   // "x,y,z" → rig
    this.root = new THREE.Group();
    this.root.name = 'faisceaux de balises';
    scene?.add(this.root);
    // Cubes des cinématiques : un seul InstancedMesh (un appel de dessin), couleurs par instance.
    this.shardMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: false });
    this.shardMesh = new THREE.InstancedMesh(CUBE, this.shardMat, MAX_SHARDS);
    this.shardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.shardMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_SHARDS * 3), 3);
    this.shardMesh.frustumCulled = false;
    this.shardMesh.renderOrder = 12;
    this.shardMesh.count = 0;
    this.root.add(this.shardMesh);
    this.shards = [];
    this.tmp = new THREE.Object3D();
    this.tmpColor = new THREE.Color();
    this.pending = new Map();                // allumages annoncés avant que la balise soit suivie
  }

  // --- Événements ----------------------------------------------------------------------------------------

  activate(e) {
    const k = `${e.x},${e.y},${e.z}`;
    const rig = this.rigs.get(k) ?? this.buildRig(e.x, e.y, e.z);
    this.rigs.set(k, rig);
    rig.state = 'ignite';
    rig.t = 0;
    rig.level = e.level ?? 1;
    rig.beam = e.beam ?? rig.beam;
    rig.fired = false;
    rig.tiersLit = 0;
    this.setColors(rig, e.beam);
  }

  deactivate(e) {
    const rig = this.rigs.get(`${e.x},${e.y},${e.z}`);
    if (!rig || rig.state === 'collapse') return;
    rig.state = 'collapse';
    rig.t = 0;
    rig.headAt = rig.head;
    // Le faisceau s'effondre en cubes qui retombent le long de la colonne.
    const c = rig.color;
    for (let i = 0; i < 70; i++) {
      const y = rig.y + 1 + Math.random() * Math.min(40, rig.head - rig.y);
      this.shard({ x: rig.x + 0.5 + rnd(-0.3, 0.3), y, z: rig.z + 0.5 + rnd(-0.3, 0.3), vx: rnd(-1.5, 1.5), vy: rnd(-1, 2), vz: rnd(-1.5, 1.5),
        g: 14, life: rnd(0.8, 1.6), size: rnd(0.08, 0.2), color: c, spin: rnd(-8, 8) });
    }
  }

  pulse(e) {
    const rig = this.rigs.get(`${e.x},${e.y},${e.z}`);
    if (!rig || rig.state === 'collapse') return;
    this.launchRing(rig, 1.7, 22, 0.95);
    rig.boost = Math.max(rig.boost, 0.6);
    if (e.hit) rig.hitT = 0;                       // carrés autour du joueur (updateRig)
  }

  /** Nouveau choix de pouvoirs alors que la balise brûlait déjà : sursaut de lumière et double cadre. */
  powerUp(e) {
    const rig = this.rigs.get(`${e.x},${e.y},${e.z}`);
    if (!rig || rig.state !== 'on' || !e.relit) return;
    rig.boost = 1.6;
    rig.flash = 1;
    this.launchRing(rig, 1.4, 30, 1.2);
    this.launchRing(rig, 2.4, 24, 1, 0.12);
    this.burst(rig, 40, 7);
  }

  // --- Construction ---------------------------------------------------------------------------------------

  buildRig(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x + 0.5, 0, z + 0.5);
    this.root.add(g);
    const rig = {
      x, y, z, group: g, segments: [], rings: [], tiers: [], state: 'on', t: 0, level: 1, beam: null, sig: '',
      head: TOP, headAt: TOP, spin: 0, boost: 0, flash: 0, ringT: 0, color: new THREE.Color(1, 1, 1), hitT: -1, fired: true,
    };
    // Lueur cubique autour du cœur (gonfle à l'éveil, éclate au jaillissement).
    rig.glow = new THREE.Mesh(CUBE, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    rig.glow.position.y = y + 0.5;
    rig.glow.renderOrder = 12;
    g.add(rig.glow);
    // Onde de choc : un cadre plat qui s'élargit au ras de la balise.
    rig.shock = new THREE.Mesh(FRAME, frameMaterial());
    rig.shock.position.y = y + 0.04;
    rig.shock.visible = false;
    rig.shock.renderOrder = 12;
    g.add(rig.shock);
    for (let i = 0; i < MAX_RINGS; i++) {
      const m = new THREE.Mesh(FRAME, frameMaterial());
      m.visible = false;
      m.renderOrder = 12;
      g.add(m);
      rig.rings.push({ mesh: m, on: false, t: 0, speed: 0, life: 0, size: 1, alpha: 1 });
    }
    for (let k = 1; k <= 4; k++) {
      const m = new THREE.Mesh(FRAME, frameMaterial());
      m.position.y = y - k + 1 + 0.03;
      m.scale.set(2 * k + 1 + 0.08, 1, 2 * k + 1 + 0.08);
      m.material.uniforms.uWidth.value = 1 / (2 * k + 1) * 0.5;
      m.visible = false;
      m.renderOrder = 12;
      g.add(m);
      rig.tiers.push({ mesh: m, t: -1 });
    }
    return rig;
  }

  /** (Re)crée les segments de colonne : un cœur et une gaine par couleur (verre teinté). */
  setColors(rig, beam) {
    if (!beam?.length) return;
    const sig = beam.map((s) => `${s.y}:${s.color.map((c) => c.toFixed(2)).join('/')}`).join('|');
    if (sig === rig.sig) return;
    rig.sig = sig;
    for (const s of rig.segments) { s.core.removeFromParent(); s.shell.removeFromParent(); s.core.material.dispose(); s.shell.material.dispose(); }
    rig.segments = beam.map((s, i) => {
      const y0 = s.y, y1 = beam[i + 1]?.y ?? TOP;
      const core = new THREE.Mesh(COLUMN, beamMaterial(false));
      const shell = new THREE.Mesh(COLUMN, beamMaterial(true));
      for (const [m, w] of [[core, 0.26], [shell, 0.5]]) {
        m.position.y = y0;
        m.scale.set(w, Math.max(0.01, y1 - y0), w);
        m.material.uniforms.uColor.value.setRGB(...vivid(s.color));
        m.material.uniforms.uBase.value = y0;
        m.frustumCulled = false;
        m.renderOrder = 11;
        rig.group.add(m);
      }
      return { core, shell, y0, y1 };
    });
    const last = beam[beam.length - 1].color;
    rig.color.setRGB(...vivid(last));
    rig.baseColor = new THREE.Color(...vivid(beam[0].color));
  }

  launchRing(rig, size, speed, alpha, delay = 0) {
    const r = rig.rings.find((q) => !q.on) ?? rig.rings.reduce((a, b) => (a.t > b.t ? a : b));
    r.on = true; r.t = -delay; r.speed = speed; r.size = size; r.alpha = alpha; r.life = 70 / speed;
    r.mesh.material.uniforms.uColor.value.copy(rig.color);
  }

  shard(s) {
    if (this.shards.length >= MAX_SHARDS) this.shards.shift();
    s.age = 0;
    s.rot = Math.random() * 6;
    this.shards.push(s);
  }

  burst(rig, n, power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, up = rnd(0.2, 1);
      this.shard({ x: rig.x + 0.5, y: rig.y + 1, z: rig.z + 0.5, vx: Math.cos(a) * power * rnd(0.3, 1), vy: up * power * 1.2, vz: Math.sin(a) * power * rnd(0.3, 1),
        g: 9, drag: 1.2, life: rnd(0.7, 1.5), size: rnd(0.08, 0.22), color: Math.random() < 0.4 ? new THREE.Color(1, 1, 1) : rig.color, spin: rnd(-10, 10) });
    }
  }

  // --- Image par image -----------------------------------------------------------------------------------

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.time += dt;
    // Balises allumées suivies par le jeu (chargées d'une sauvegarde, ou revenues à portée).
    const live = new Set();
    for (const be of litBeacons()) {
      const k = `${be.x},${be.y},${be.z}`;
      live.add(k);
      let rig = this.rigs.get(k);
      if (!rig) { rig = this.buildRig(be.x, be.y, be.z); this.rigs.set(k, rig); }
      if (rig.state === 'collapse') { rig.state = 'on'; rig.head = TOP; }
      rig.level = be.level;
      this.setColors(rig, be.beam);
    }
    for (const [k, rig] of this.rigs) {
      // Hors de portée de suivi (ou partie rechargée) : le rig disparaît sans cinématique.
      const gone = !live.has(k) && rig.state === 'on';
      if (gone || this.updateRig(rig, dt)) {
        for (const s of rig.segments) { s.core.material.dispose(); s.shell.material.dispose(); }
        rig.group.removeFromParent();
        this.rigs.delete(k);
      }
    }
    this.updateShards(dt);
  }

  /** Rend true quand le rig a fini de s'éteindre. */
  updateRig(rig, dt) {
    const t = (rig.t += dt);
    const cx = rig.x + 0.5, cz = rig.z + 0.5;
    rig.spin += dt * (0.55 + rig.boost * 2);
    rig.boost = Math.max(0, rig.boost - dt * 1.2);
    rig.flash = Math.max(0, rig.flash - dt * 2.2);
    let alpha = 1, width = 1, glow = 0.1;

    if (rig.state === 'ignite') {
      if (t < IGNITE_CHARGE) {
        // Éveil : étages du bas vers le haut, cubes aspirés vers le cœur, lueur qui gonfle et tremble.
        const k = clamp01(t / IGNITE_CHARGE);
        const lit = Math.min(rig.level, Math.floor(k * (rig.level + 0.6)) + 1);
        while (rig.tiersLit < lit) {
          const tier = rig.level - rig.tiersLit;             // le plus bas d'abord
          rig.tiers[tier - 1].t = 0;
          this.tierSparks(rig, tier);
          rig.tiersLit++;
        }
        if (Math.random() < dt * 60) this.suck(rig);
        glow = 0.25 + 0.75 * easeIn(k) + 0.1 * Math.sin(t * 40) * k;
        rig.head = rig.y + 1;
        alpha = 0;
      } else {
        const r = t - IGNITE_CHARGE;
        if (!rig.fired) {
          rig.fired = true;
          rig.flash = 1;
          rig.boost = 1.8;
          rig.shockT = 0;
          this.burst(rig, 90, 9);
          this.launchRing(rig, 1.2, 60, 1.3);
          this.launchRing(rig, 2.2, 45, 1.1, 0.1);
          this.launchRing(rig, 3.2, 32, 0.9, 0.22);
        }
        const k = clamp01(r / IGNITE_RISE);
        rig.head = rig.y + 1 + (TOP - rig.y - 1) * easeIn(k * 0.6 + 0.4 * k * k);
        width = 1 + 1.6 * (1 - clamp01(r / 1.4));
        glow = 0.35 + 1.2 * rig.flash;
        // Tête du faisceau : des cubes qui tournoient et se détachent en montant.
        if (k < 1 && Math.random() < dt * 90) {
          this.shard({ x: cx + rnd(-0.4, 0.4), y: rig.head - rnd(0, 2), z: cz + rnd(-0.4, 0.4), vx: rnd(-2, 2), vy: rnd(-4, 2), vz: rnd(-2, 2),
            g: 3, life: rnd(0.4, 0.9), size: rnd(0.12, 0.3), color: Math.random() < 0.5 ? new THREE.Color(1, 1, 1) : rig.color, spin: rnd(-12, 12) });
        }
        if (r > 1.6) { rig.state = 'on'; rig.head = TOP; }
      }
    } else if (rig.state === 'collapse') {
      // Le faisceau se rétracte vers la balise, de plus en plus vite.
      const k = clamp01(t / COLLAPSE_TIME);
      rig.head = rig.y + 1 + (rig.headAt - rig.y - 1) * (1 - easeIn(k));
      width = 1 - 0.6 * k;
      alpha = 1 - k * 0.5;
      glow = 0.6 * (1 - k);
      if (k < 1 && Math.random() < dt * 50) {
        this.shard({ x: cx + rnd(-0.3, 0.3), y: rig.head, z: cz + rnd(-0.3, 0.3), vx: rnd(-1.5, 1.5), vy: rnd(-2, 1), vz: rnd(-1.5, 1.5),
          g: 16, life: rnd(0.6, 1.2), size: rnd(0.1, 0.22), color: rig.color, spin: rnd(-8, 8) });
      }
      if (k >= 1 && !rig.puffed) {
        rig.puffed = true;
        for (let i = 0; i < 26; i++) {
          this.particles?.pool.spawn(cx + rnd(-0.5, 0.5), rig.y + 1.05, cz + rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(0.2, 0.9), rnd(-0.6, 0.6),
            rnd(0.6, 1.2), rnd(0.06, 0.12), 0.75, 0.8, 0.85, 0.8, SHAPE.SQUARE, 0.4, 0.6, FLAG.FADE | FLAG.SHRINK);
        }
      }
      if (t > COLLAPSE_TIME + 0.4) return true;
    } else {
      rig.head = TOP;
      width = 1 + 0.25 * rig.boost;
      glow = 0.1 + 0.04 * Math.sin(this.time * 3) + 0.3 * rig.flash;
      // Ambiance : cadres réguliers et cubes de lumière qui s'échappent au pied du faisceau.
      rig.ringT -= dt;
      if (rig.ringT <= 0) { rig.ringT = RING_EVERY; this.launchRing(rig, 1.05, 9, 0.55); }
      this.ambient(rig, dt);
    }

    // Colonne.
    const boost = rig.boost * 0.35 + rig.flash * 0.6;
    for (const [i, s] of rig.segments.entries()) {
      for (const [m, w, dir] of [[s.core, 0.26, 1], [s.shell, 0.5, -0.6]]) {
        const u = m.material.uniforms;
        u.uTime.value = this.time;
        u.uHead.value = rig.head;
        u.uAlpha.value = alpha;
        u.uBoost.value = boost;
        m.visible = rig.head > s.y0 + 0.01;
        m.scale.x = m.scale.z = w * width;
        m.rotation.y = rig.spin * dir + i * 0.3;
      }
    }
    // Lueur du cœur (cube qui tourne sur lui-même).
    const gm = rig.glow.material;
    gm.color.copy(rig.baseColor ?? rig.color).multiply(CORE_TINT);
    gm.opacity = Math.min(0.55, glow * 0.7);
    const gs = 0.75 + glow * 0.9 + rig.flash * 1.8;
    rig.glow.scale.set(gs, gs, gs);
    rig.glow.rotation.set(rig.spin * 0.7, rig.spin, 0);
    // Étages de la pyramide qui flambent.
    for (const tier of rig.tiers) {
      if (tier.t < 0) { tier.mesh.visible = false; continue; }
      tier.t += dt;
      const k = tier.t / 1.3;
      tier.mesh.visible = k < 1;
      tier.mesh.material.uniforms.uAlpha.value = (1 - k) * (k < 0.08 ? k / 0.08 : 1) * 1.2;
      tier.mesh.material.uniforms.uColor.value.copy(rig.baseColor ?? rig.color);
      tier.mesh.material.uniforms.uTime.value = this.time;
      if (k >= 1) tier.t = -1;
    }
    // Onde de choc au jaillissement.
    if (rig.shockT !== undefined && rig.shockT >= 0) {
      rig.shockT += dt;
      const k = rig.shockT / 0.9;
      rig.shock.visible = k < 1;
      const size = 1 + (2 * rig.level + 1 + 8) * easeOut(Math.min(1, k));
      rig.shock.scale.set(size, 1, size);
      rig.shock.rotation.y = k * 0.5;
      const u = rig.shock.material.uniforms;
      u.uAlpha.value = (1 - k) ** 1.5 * 1.3;
      u.uWidth.value = Math.min(0.5, 0.6 / size);
      u.uColor.value.copy(rig.color);
      u.uTime.value = this.time;
      if (k >= 1) rig.shockT = -1;
    }
    // Cadres qui montent le long du faisceau.
    for (const r of rig.rings) {
      if (!r.on) { r.mesh.visible = false; continue; }
      r.t += dt;
      if (r.t < 0) { r.mesh.visible = false; continue; }
      const k = r.t / r.life;
      if (k >= 1 || rig.state === 'collapse') { r.on = false; r.mesh.visible = false; continue; }
      const y = rig.y + 1 + r.speed * r.t;
      if (y > rig.head) { r.mesh.visible = false; continue; }
      r.mesh.visible = true;
      r.mesh.position.y = y;
      const s = r.size * (1 + 0.6 * k);
      r.mesh.scale.set(s, 1, s);
      r.mesh.rotation.y = rig.spin * 1.5 + k * 2;
      const u = r.mesh.material.uniforms;
      u.uAlpha.value = r.alpha * (1 - k) * Math.min(1, r.t * 8);
      u.uWidth.value = 2 / 16 / Math.max(1, s * 0.6);
      u.uTime.value = this.time;
    }
    // Pouvoirs reçus : carrés de lumière qui s'enroulent autour du joueur.
    if (rig.hitT >= 0) {
      rig.hitT += dt;
      const e = this.eye?.();
      if (e && rig.hitT < 0.6) {
        for (let i = 0; i < 2; i++) {
          const a = this.time * 9 + i * Math.PI + rig.hitT * 4;
          this.particles?.pool.spawn(e.x + Math.cos(a) * 0.95, e.y - 1.6 + rig.hitT * 1.2, e.z + Math.sin(a) * 0.95, 0, 0.5, 0, 0.6, 0.045,
            rig.color.r, rig.color.g, rig.color.b, 0.95, SHAPE.SQUARE, 0, 0.5, FLAG.FADE | FLAG.SHRINK);
        }
      } else if (rig.hitT >= 0.6) rig.hitT = -1;
    }
    return false;
  }

  /** Cubes aspirés d'un bloc de la pyramide vers le cœur (trajectoire en spirale). */
  suck(rig) {
    const k = 1 + Math.floor(Math.random() * rig.level);
    const side = Math.floor(Math.random() * 4), off = rnd(-k, k);
    const bx = side < 2 ? (side ? k : -k) : off, bz = side < 2 ? off : (side === 2 ? k : -k);
    const from = new THREE.Vector3(rig.x + 0.5 + bx, rig.y - k + 1.05, rig.z + 0.5 + bz);
    this.shard({ path: true, from, to: new THREE.Vector3(rig.x + 0.5, rig.y + 0.5, rig.z + 0.5), turn: rnd(1.5, 3) * (Math.random() < 0.5 ? -1 : 1),
      life: rnd(0.45, 0.8), size: rnd(0.1, 0.2), color: Math.random() < 0.35 ? new THREE.Color(1, 1, 1) : (rig.baseColor ?? rig.color), spin: rnd(-10, 10) });
  }

  /** Étincelles carrées qui jaillissent du pourtour d'un étage. */
  tierSparks(rig, k) {
    const n = 10 + k * 6;
    for (let i = 0; i < n; i++) {
      const side = i % 4, off = rnd(-k - 0.5, k + 0.5);
      const ox = side < 2 ? (side ? k + 0.5 : -k - 0.5) : off, oz = side < 2 ? off : (side === 2 ? k + 0.5 : -k - 0.5);
      this.shard({ x: rig.x + 0.5 + ox, y: rig.y - k + 1.05, z: rig.z + 0.5 + oz, vx: ox * 0.4, vy: rnd(2, 4.5), vz: oz * 0.4,
        g: 7, drag: 1.5, life: rnd(0.5, 0.9), size: rnd(0.08, 0.16), color: rig.baseColor ?? rig.color, spin: rnd(-8, 8) });
    }
  }

  ambient(rig, dt) {
    const e = this.eye?.();
    if (!this.particles || (e && Math.hypot(e.x - rig.x, e.z - rig.z) > 64)) return;
    rig.motes = (rig.motes ?? 0) + dt * 14;
    while (rig.motes >= 1) {
      rig.motes -= 1;
      const a = Math.random() * Math.PI * 2, r = rnd(0.25, 1.1);
      const c = Math.random() < 0.3 ? [1, 1, 1] : [rig.color.r, rig.color.g, rig.color.b];
      this.particles.pool.spawn(rig.x + 0.5 + Math.cos(a) * r, rig.y + 1 + rnd(0, 3), rig.z + 0.5 + Math.sin(a) * r, -Math.cos(a) * 0.15, rnd(1.2, 2.6), -Math.sin(a) * 0.15,
        rnd(1.2, 2.4), rnd(0.04, 0.09), c[0], c[1], c[2], 0.9, SHAPE.SQUARE, -0.2, 0.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  updateShards(dt) {
    const o = this.tmp;
    let n = 0;
    for (const s of this.shards) {
      s.age += dt;
      const k = s.age / s.life;
      if (k >= 1) continue;
      if (s.path) {
        // Spirale vers le cœur : interpolation qui accélère, rayon qui tourne et se resserre.
        const e = easeIn(k * 0.7 + 0.3 * k * k);
        const dx = s.from.x - s.to.x, dz = s.from.z - s.to.z;
        const a = s.turn * e, r = 1 - e;
        o.position.set(s.to.x + (dx * Math.cos(a) - dz * Math.sin(a)) * r, s.from.y + (s.to.y - s.from.y) * e + Math.sin(k * Math.PI) * 1.2, s.to.z + (dx * Math.sin(a) + dz * Math.cos(a)) * r);
      } else {
        s.vy -= (s.g ?? 0) * dt;
        const d = Math.exp(-(s.drag ?? 0) * dt);
        s.vx *= d; s.vz *= d;
        s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        o.position.set(s.x, s.y, s.z);
      }
      s.rot += s.spin * dt;
      o.rotation.set(s.rot, s.rot * 0.7, 0);
      const size = s.size * (s.path ? 1 - 0.5 * k : 1 - k * k);
      o.scale.setScalar(Math.max(0.001, size));
      o.updateMatrix();
      this.shardMesh.setMatrixAt(n, o.matrix);
      const fade = s.path ? 1 : 1 - k * k;
      this.tmpColor.copy(s.color).multiplyScalar(fade * 1.2);
      this.shardMesh.setColorAt(n, this.tmpColor);
      n++;
      if (n >= MAX_SHARDS) break;
    }
    this.shards = this.shards.filter((s) => s.age < s.life);
    this.shardMesh.count = n;
    this.shardMesh.instanceMatrix.needsUpdate = true;
    if (this.shardMesh.instanceColor) this.shardMesh.instanceColor.needsUpdate = true;
  }

  /** Objets à préchauffer : un rig complet et ses matériaux. */
  warmObjects() {
    const g = new THREE.Group();
    const rig = this.buildRig(0, 0, 0);
    this.setColors(rig, [{ y: 1, color: [1, 1, 1] }]);
    rig.group.removeFromParent();
    rig.shock.visible = true;
    for (const r of rig.rings) r.mesh.visible = true;
    g.add(rig.group);
    this.shardMesh.count = 1;
    g.userData.cleanup = () => { this.shardMesh.count = 0; };
    return g;
  }
}

/** Branche les faisceaux sur les événements des balises. Rend une fonction de désabonnement. */
export function bindBeaconBeams(events, beams) {
  const offs = [
    events.on('beacon:activate', (e) => beams.activate(e)),
    events.on('beacon:deactivate', (e) => beams.deactivate(e)),
    events.on('beacon:pulse', (e) => beams.pulse(e)),
    events.on('beacon:choose', (e) => beams.powerUp(e)),
  ];
  return () => offs.forEach((f) => f());
}
