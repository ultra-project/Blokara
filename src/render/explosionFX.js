// Explosion en voxels : tout est carré, rien n'est rond.
//
//  1. Noyau : deux cubes blancs incandescents, l'un tourné de 45°, qui jaillissent puis s'éteignent.
//  2. Ondes de choc : des cadres carrés qui filent au ras du sol (et un second, en biais, un peu après).
//  3. Boule de feu : des dizaines de cubes qui partent du centre, passent du blanc au jaune, à l'orange,
//     au rouge, puis noircissent en fumée et montent.
//  4. Champignon : une colonne de cubes de fumée qui s'élève et s'élargit en chapeau.
//  5. Braises : petits cubes incandescents projetés en gerbe, qui retombent en rebondissant.
//
// Toutes les particules sont des instances d'un seul cube (un appel de dessin) ; les couleurs au-delà
// de 1 nourrissent le halo (bloom). Les faces du cube sont ombrées (dessus clair, dessous sombre) pour
// qu'on lise des blocs et pas des taches. Les fonctions de rampe sont pures (tests/dynamite.test.js).
//
// Les gros explosifs (entity/explosives.js) ont chacun leur dessin (`style`) :
//   poudre  : boule orange, épais nuage de fumée blanche de poudre noire, douelles du baril, pluie de braises.
//   nitro   : éclair blanc presque instantané, coquille de condensation, trois ondes sèches, éclats de
//             verre des bonbonnes, fumées rousses (vapeurs nitreuses).
//   plastic : détonation sèche, peu de flamme, gerbe de roche projetée très haut, anneau de poussière.
//   cluster : boule moyenne et traînées d'étincelles ; chaque sous-munition claque à son tour (bomblet).
//   atomic  : éclair qui blanchit l'écran, boule de feu qui monte et devient champignon (colonne, chapeau
//             torique qui roule), anneau de condensation, onde de sol géante, souffle de poussière, secousse.
import * as THREE from 'three';

export const MAX_VOXELS = 5000;
const GRAVITY = 18;

const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

// Rampe de la boule de feu : blanc incandescent → jaune → orange → rouge → suie.
const FIRE_RAMP = [
  [0.00, 6.0, 5.6, 4.6],
  [0.10, 4.2, 3.0, 0.9],
  [0.25, 3.0, 1.35, 0.25],
  [0.45, 1.6, 0.42, 0.08],
  [0.62, 0.55, 0.16, 0.06],
  [0.78, 0.16, 0.14, 0.13],
  [1.00, 0.22, 0.21, 0.2],
];

/** Couleur de la boule de feu à l'âge relatif `t` (0..1) : [r, g, b], au-delà de 1 au début (halo). */
export function fireColor(t, out = [0, 0, 0]) {
  t = Math.min(1, Math.max(0, t));
  for (let i = 1; i < FIRE_RAMP.length; i++) {
    const b = FIRE_RAMP[i];
    if (t <= b[0]) {
      const a = FIRE_RAMP[i - 1], u = (t - a[0]) / (b[0] - a[0]);
      out[0] = lerp(a[1], b[1], u); out[1] = lerp(a[2], b[2], u); out[2] = lerp(a[3], b[3], u);
      return out;
    }
  }
  const l = FIRE_RAMP.at(-1);
  out[0] = l[1]; out[1] = l[2]; out[2] = l[3];
  return out;
}

/** Taille relative d'un cube à l'âge relatif `t` : il gonfle vite, tient, puis fond à la fin. */
export function voxelScale(t, grow = 1) {
  const up = Math.min(1, t / 0.12);
  const body = 1 + grow * Math.min(1, t);
  const end = t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.25) : 1;
  return (0.35 + 0.65 * up) * body * end;
}

/** Cube unité aux faces ombrées (couleur de sommet multipliée par celle de l'instance). */
function shadedCube() {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  // Ordre des faces de BoxGeometry : +x, −x, +y, −y, +z, −z.
  const shade = [0.82, 0.7, 1, 0.5, 0.9, 0.62];
  const colors = new Float32Array(24 * 3);
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) colors.fill(shade[f], (f * 4 + k) * 3, (f * 4 + k) * 3 + 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

const KIND = { FIRE: 0, SMOKE: 1, EMBER: 2, SPARK: 3, DEBRIS: 4 };

export class ExplosionFX {
  constructor(parent) {
    this.group = new THREE.Group();
    this.group.name = 'explosions';
    parent.add(this.group);

    const n = MAX_VOXELS;
    this.mesh = new THREE.InstancedMesh(shadedCube(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.group.add(this.mesh);

    // Particules : tableaux à plat, les vivantes tassées au début.
    this.count = 0;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.rot = new Float32Array(n * 3);
    this.spin = new Float32Array(n * 3);
    this.age = new Float32Array(n);
    this.life = new Float32Array(n);
    this.delay = new Float32Array(n);
    this.size = new Float32Array(n);
    this.grow = new Float32Array(n);
    this.kind = new Uint8Array(n);
    this.drag = new Float32Array(n);
    this.lift = new Float32Array(n);
    this.tint = new Float32Array(n);
    this.floor = new Float32Array(n);
    this.hue = new Float32Array(n * 3);    // couleur propre (fumée teintée, gravats, verre)
    this.glow = new Float32Array(n);       // part de la vie pendant laquelle la particule rougeoie
    this.stretch = new Float32Array(n);    // allongement en x (douelles, éclats)
    this.anchor = new Int16Array(n);       // −1, ou point d'attache : la position est alors relative à lui
    this.anchors = [];                     // points d'attache qui bougent (chapeau du champignon)
    this.emitters = [];                    // émetteurs qui durent (champignon atomique)
    this.shake = 0;                        // secousse de la caméra (lue par entity/effects.js)

    this.cores = [];   // cubes incandescents du centre
    this.waves = [];   // cadres carrés de l'onde de choc
    this.coreGeo = new THREE.BoxGeometry(1, 1, 1);
    this.barGeo = new THREE.BoxGeometry(1, 1, 1);
    this.sparkClock = 0;

    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this._c = [0, 0, 0];
  }

  /** Une particule ; rend son indice ou −1 si le pool est plein. */
  add(kind, x, y, z, vx, vy, vz, { life = 1, size = 0.3, grow = 0, drag = 0, lift = 0, delay = 0, tint = 1, floor = -Infinity, hue = null, glow = 1 / 6, stretch = 1, anchor = -1 } = {}) {
    if (this.count >= MAX_VOXELS) return -1;
    const i = this.count++, k = i * 3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z;
    this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.rot[k] = rnd(0, 6.3); this.rot[k + 1] = rnd(0, 6.3); this.rot[k + 2] = rnd(0, 6.3);
    const sp = kind === KIND.SMOKE ? 1.2 : 6;
    this.spin[k] = rnd(-sp, sp); this.spin[k + 1] = rnd(-sp, sp); this.spin[k + 2] = rnd(-sp, sp);
    this.age[i] = 0; this.life[i] = life; this.delay[i] = delay;
    this.size[i] = size; this.grow[i] = grow; this.kind[i] = kind;
    this.drag[i] = drag; this.lift[i] = lift; this.tint[i] = tint; this.floor[i] = floor;
    this.hue[k] = hue ? hue[0] : 1; this.hue[k + 1] = hue ? hue[1] : 1; this.hue[k + 2] = hue ? hue[2] : 1;
    this.glow[i] = glow; this.stretch[i] = stretch; this.anchor[i] = anchor;
    return i;
  }

  /** Copie la particule j à la place i (pour tasser le pool). */
  move(i, j) {
    const a = i * 3, b = j * 3;
    for (let c = 0; c < 3; c++) {
      this.pos[a + c] = this.pos[b + c]; this.vel[a + c] = this.vel[b + c];
      this.rot[a + c] = this.rot[b + c]; this.spin[a + c] = this.spin[b + c];
      this.hue[a + c] = this.hue[b + c];
    }
    this.glow[i] = this.glow[j]; this.stretch[i] = this.stretch[j]; this.anchor[i] = this.anchor[j];
    this.age[i] = this.age[j]; this.life[i] = this.life[j]; this.delay[i] = this.delay[j];
    this.size[i] = this.size[j]; this.grow[i] = this.grow[j]; this.kind[i] = this.kind[j];
    this.drag[i] = this.drag[j]; this.lift[i] = this.lift[j]; this.tint[i] = this.tint[j]; this.floor[i] = this.floor[j];
  }

  /**
   * Explosion de puissance `power` (4 = dynamite) centrée en (x, y, z). `ground` : hauteur du sol
   * sous le centre (les braises y rebondissent), facultatif.
   */
  explode(x, y, z, power = 4, ground = y - 1, style = 'dynamite') {
    const styled = STYLES[style];
    if (styled) { styled(this, x, y, z, power, ground); return; }
    const r = Math.max(1, power * 0.85);       // rayon de la boule de feu (3,4 blocs pour la dynamite)
    const many = Math.min(1.6, 0.5 + power / 8); // nombre de cubes selon la puissance

    // 1. Noyau incandescent : deux cubes croisés.
    for (let k = 0; k < 2; k++) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5), transparent: true, depthWrite: false, toneMapped: false });
      const mesh = new THREE.Mesh(this.coreGeo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(k ? Math.PI / 4 : 0, k ? Math.PI / 4 : rnd(0, 1), k ? 0 : Math.PI / 4);
      this.group.add(mesh);
      this.cores.push({ mesh, age: 0, life: 0.26 + k * 0.06, size: r * (k ? 0.7 : 0.9), spin: k ? -3 : 4 });
    }

    // 2. Ondes de choc carrées au ras du sol.
    const wy = Math.max(ground + 1.05, y - r * 0.4);
    this.wave(x, wy, z, r * 3.2, 0.55, 0, 0);
    this.wave(x, wy + 0.2, z, r * 2.4, 0.7, 0.07, Math.PI / 4);
    
    // 3. Boule de feu.
    const fire = Math.round(110 * many);
    for (let i = 0; i < fire; i++) {
      const [dx, dy, dz] = cubeDir();
      const d = r * Math.cbrt(Math.random()) * 0.35;
      const s = rnd(4, 13) * (0.6 + power * 0.1);
      this.add(KIND.FIRE, x + dx * d, y + dy * d, z + dz * d, dx * s, dy * s * 0.8 + 1.5, dz * s, {
        life: rnd(0.9, 1.8), size: rnd(0.35, 0.8) * (0.6 + r * 0.12), grow: rnd(0.6, 1.4), drag: 5.5, lift: rnd(2, 4.5),
        delay: Math.random() * 0.06,
      });
    }

    // 4. Champignon de fumée : la colonne, puis le chapeau qui s'étale.
    const stem = Math.round(46 * many);
    for (let i = 0; i < stem; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0, r * 0.45);
      this.add(KIND.SMOKE, x + Math.cos(a) * d, y + rnd(-0.3, 0.6), z + Math.sin(a) * d,
        Math.cos(a) * rnd(0.2, 0.8), rnd(3.5, 7.5), Math.sin(a) * rnd(0.2, 0.8), {
          life: rnd(2.2, 3.6), size: rnd(0.45, 0.85) * (0.7 + r * 0.1), grow: rnd(0.6, 1.2), drag: 1.6, lift: 0.6,
          delay: rnd(0.12, 0.5), tint: rnd(0.06, 0.14),
        });
    }
    const cap = Math.round(40 * many);
    for (let i = 0; i < cap; i++) {
      const a = rnd(0, Math.PI * 2), out = rnd(1.5, 4.5);
      this.add(KIND.SMOKE, x + Math.cos(a) * 0.4, y + r * 0.6, z + Math.sin(a) * 0.4,
        Math.cos(a) * out, rnd(5, 8), Math.sin(a) * out, {
          life: rnd(2.6, 4), size: rnd(0.55, 1) * (0.7 + r * 0.1), grow: rnd(0.8, 1.5), drag: 1.4, lift: 0.3,
          delay: rnd(0.25, 0.7), tint: rnd(0.1, 0.2),
        });
    }
    // Poussière soulevée au sol, en anneau.
    const dust = Math.round(36 * many);
    for (let i = 0; i < dust; i++) {
      const a = (i / dust) * Math.PI * 2 + rnd(-0.1, 0.1), out = rnd(6, 12);
      this.add(KIND.SMOKE, x + Math.cos(a) * r * 0.3, ground + 1.2, z + Math.sin(a) * r * 0.3,
        Math.cos(a) * out, rnd(0.3, 1.5), Math.sin(a) * out, {
          life: rnd(1.2, 2.2), size: rnd(0.45, 0.8), grow: rnd(1, 2), drag: 3.2, lift: 0.4, delay: rnd(0.02, 0.1),
          tint: rnd(0.24, 0.34),
        });
    }

    // 5. Braises projetées.
    const embers = Math.round(60 * many);
    for (let i = 0; i < embers; i++) {
      const [dx, dy, dz] = cubeDir();
      const s = rnd(7, 17);
      this.add(KIND.EMBER, x, y, z, dx * s, Math.abs(dy) * s + rnd(3, 7), dz * s, {
        life: rnd(1.1, 2.4), size: rnd(0.08, 0.2), drag: 0.6, floor: ground + 1,
      });
    }
  }

  /** Noyau incandescent : cube blanc qui jaillit (`size` blocs) et s'éteint en `life` secondes. */
  core(x, y, z, size, life, { spin = 4, tilt = 0, color = [7, 6.4, 5], end = [4, 2, 0.6], delay = 0 } = {}) {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, depthWrite: false, toneMapped: false });
    const mesh = new THREE.Mesh(this.coreGeo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(tilt, tilt + rnd(0, 1), Math.PI / 4);
    mesh.visible = delay <= 0;
    this.group.add(mesh);
    this.cores.push({ mesh, age: -delay, life, size, spin, color, end });
  }

  /** Émetteur qui dure `life` secondes : `fn(fx, t, dt)` est appelé à chaque image (t de 0 à 1). */
  emit(life, fn, delay = 0) {
    this.emitters.push({ age: -delay, life, fn });
  }

  /** Éclair qui blanchit l'écran (bombe atomique, nitroglycérine), atténué par la distance. */
  flashScreen(x, y, z, strength = 1, fade = 1.6) {
    const cam = globalThis.blokara?.camera;
    const doc = globalThis.document;
    if (!doc?.body) return;
    const d = cam ? Math.hypot(cam.position.x - x, cam.position.y - y, cam.position.z - z) : 0;
    const k = Math.min(1, strength * 60 / Math.max(60, d));
    if (k < 0.05) return;
    let el = this.flashEl;
    if (!el) {
      el = this.flashEl = doc.createElement('div');
      el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;'
        + 'background:radial-gradient(circle,#fffef6 0%,#fff6d8 45%,#ffe2a8 100%);mix-blend-mode:screen';
      doc.body.appendChild(el);
    }
    el.style.transition = 'none';
    el.style.opacity = String(k);
    void el.offsetWidth; // relance la transition
    el.style.transition = `opacity ${fade}s cubic-bezier(.2,.7,.3,1)`;
    el.style.opacity = '0';
  }

  /** Secousse de la caméra, plus faible avec la distance. */
  quake(x, y, z, amount, reach) {
    const cam = globalThis.blokara?.camera;
    const d = cam ? Math.hypot(cam.position.x - x, cam.position.y - y, cam.position.z - z) : 0;
    const k = amount * Math.max(0, 1 - d / reach);
    this.shake = Math.max(this.shake, k);
  }

  /** Bip de la charge de plastic (petite gerbe rouge) ou éclat du gyrophare de la bombe. */
  beep(x, y, z, siren = false) {
    const n = siren ? 10 : 4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2), s = siren ? rnd(2, 3.5) : rnd(0.6, 1.2);
      this.add(KIND.SPARK, x, y, z, Math.cos(a) * s, rnd(0.4, 1.2), Math.sin(a) * s, {
        life: rnd(0.18, 0.3), size: siren ? 0.09 : 0.05, drag: 3, hue: [3, 0.15, 0.1],
      });
    }
  }

  /** Cadre carré qui s'agrandit jusqu'à `reach` (demi-côté) en `life` secondes. */
  wave(x, y, z, reach, life, delay = 0, yaw = 0, pitch = 0, color = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(pitch, yaw, 0, 'YXZ');
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.7, 0.6), transparent: true, depthWrite: false, toneMapped: false });
    const bars = [];
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(this.barGeo, mat); g.add(m); bars.push(m); }
    g.visible = false;
    this.group.add(g);
    this.waves.push({ g, mat, bars, age: -delay, life, reach, color, thick: Math.min(2.5, Math.max(1, reach / 30)) });
  }

  /** Étincelles carrées d'une mèche qui brûle ; `left` = part de mèche restante (1 → 0). */
  fuseSparks(x, y, z, left = 1, dt = 1 / 60) {
    const rate = 30 + (1 - left) * 50;
    this.sparkClock += dt * rate;
    while (this.sparkClock >= 1) {
      this.sparkClock -= 1;
      const a = rnd(0, Math.PI * 2), s = rnd(0.6, 2.2);
      this.add(KIND.SPARK, x + rnd(-0.06, 0.06), y, z + rnd(-0.06, 0.06), Math.cos(a) * s, rnd(1.5, 3.5), Math.sin(a) * s, {
        life: rnd(0.25, 0.55), size: rnd(0.05, 0.1), drag: 0.5,
      });
      if (Math.random() < 0.18) {
        this.add(KIND.SMOKE, x, y + 0.05, z, rnd(-0.2, 0.2), rnd(0.6, 1.2), rnd(-0.2, 0.2), {
          life: rnd(0.7, 1.2), size: rnd(0.1, 0.18), grow: 1.5, drag: 1, lift: 0.4, tint: rnd(0.35, 0.55),
        });
      }
    }
  }

  update(dt) {
    if (dt <= 0) return;
    this.shake = Math.max(0, this.shake - dt * 1.4 * Math.max(0.4, this.shake));
    // Émetteurs.
    for (let i = this.emitters.length - 1; i >= 0; i--) {
      const e = this.emitters[i];
      e.age += dt;
      if (e.age < 0) continue;
      const t = e.age / e.life;
      if (t >= 1) { this.emitters.splice(i, 1); continue; }
      e.fn(this, t, dt);
    }
    // Noyaux.
    for (let i = this.cores.length - 1; i >= 0; i--) {
      const c = this.cores[i];
      c.age += dt;
      if (c.age < 0) continue;
      c.mesh.visible = true;
      const t = c.age / c.life;
      if (t >= 1) { c.mesh.removeFromParent(); c.mesh.material.dispose(); this.cores.splice(i, 1); continue; }
      const up = Math.min(1, t / 0.18);
      c.mesh.scale.setScalar(c.size * (0.25 + 0.75 * (1 - (1 - up) * (1 - up))) * (1 - t * 0.25));
      c.mesh.rotation.y += c.spin * dt;
      c.mesh.rotation.x += c.spin * 0.6 * dt;
      c.mesh.material.opacity = (1 - t) * (1 - t);
      const c0 = c.color ?? [7, 6.4, 5], c1 = c.end ?? [4, 2, 0.6];
      c.mesh.material.color.setRGB(lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t), lerp(c0[2], c1[2], t));
    }
    // Ondes de choc.
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.age += dt;
      if (w.age < 0) continue;
      const t = w.age / w.life;
      if (t >= 1) { w.g.removeFromParent(); w.mat.dispose(); this.waves.splice(i, 1); continue; }
      w.g.visible = true;
      const e = 1 - (1 - t) * (1 - t) * (1 - t); // part vite, ralentit
      const R = 0.6 + (w.reach - 0.6) * e, th = (0.08 + 0.16 * (1 - t)) * w.thick, h = (0.08 + 0.12 * (1 - t)) * w.thick;
      const [a, b, c, d] = w.bars;
      a.position.set(0, 0, R); a.scale.set(2 * R + th, h, th);
      b.position.set(0, 0, -R); b.scale.set(2 * R + th, h, th);
      c.position.set(R, 0, 0); c.scale.set(th, h, 2 * R + th);
      d.position.set(-R, 0, 0); d.scale.set(th, h, 2 * R + th);
      w.mat.opacity = (1 - t) * (1 - t) * 0.85;
      if (w.color) w.mat.color.setRGB(w.color[0] * (1 - t * 0.6), w.color[1] * (1 - t * 0.6), w.color[2] * (1 - t * 0.6));
      else w.mat.color.setRGB(lerp(3, 1.4, t), lerp(1.7, 0.4, t), lerp(0.6, 0.1, t));
    }
    // Cubes.
    const m = this._m, q = this._q, eu = this._e, P = this._p, S = this._s, col = this._c;
    const colors = this.mesh.instanceColor.array;
    let n = 0;
    for (let i = 0; i < this.count; i++) {
      if (this.delay[i] > 0) { this.delay[i] -= dt; if (i !== n) this.move(n, i); n++; continue; }
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) continue;
      if (i !== n) this.move(n, i);
      const k = n * 3, kind = this.kind[n];
      const drag = Math.exp(-this.drag[n] * dt);
      this.vel[k] *= drag; this.vel[k + 2] *= drag;
      const falls = kind === KIND.EMBER || kind === KIND.SPARK || kind === KIND.DEBRIS;
      this.vel[k + 1] = this.vel[k + 1] * drag + (falls ? -GRAVITY : this.lift[n]) * dt;
      this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
      if (this.pos[k + 1] < this.floor[n]) { this.pos[k + 1] = this.floor[n]; this.vel[k + 1] *= -0.35; this.vel[k] *= 0.6; this.vel[k + 2] *= 0.6; }
      this.rot[k] += this.spin[k] * dt; this.rot[k + 1] += this.spin[k + 1] * dt; this.rot[k + 2] += this.spin[k + 2] * dt;
      n++;
    }
    this.count = n;
    let shown = 0;
    for (let i = 0; i < n; i++) {
      if (this.delay[i] > 0) continue;
      const k = i * 3, t = this.age[i] / this.life[i], kind = this.kind[i];
      let s;
      if (kind === KIND.FIRE) {
        fireColor(t, col);
        s = this.size[i] * voxelScale(t, this.grow[i]);
      } else if (kind === KIND.SMOKE) {
        // Suie encore rougeoyante à la naissance, qui s'éclaircit en se dispersant.
        const v = this.tint[i] * (0.85 + 0.55 * t), glow = Math.max(0, 1 - t / this.glow[i]);
        const h0 = this.hue[k], h1 = this.hue[k + 1], h2 = this.hue[k + 2];
        col[0] = v * h0 + glow * 0.9; col[1] = v * 0.96 * h1 + glow * 0.3; col[2] = v * 0.92 * h2 + glow * 0.04;
        if (glow > 0.6) { col[0] += (glow - 0.6) * 4; col[1] += (glow - 0.6) * 2.2; col[2] += (glow - 0.6) * 0.5; }
        s = this.size[i] * voxelScale(t, this.grow[i]);
      } else if (kind === KIND.DEBRIS) {
        // Gravats, douelles, éclats de verre : leur couleur ; les plus chauds rougeoient d'abord.
        const glow = Math.max(0, 1 - t / this.glow[i]);
        col[0] = this.hue[k] + glow * 2.4; col[1] = this.hue[k + 1] + glow * 0.8; col[2] = this.hue[k + 2] + glow * 0.1;
        s = this.size[i] * (t > 0.85 ? Math.max(0, 1 - (t - 0.85) / 0.15) : 1);
      } else {
        // Braise et étincelle : jaune vif qui rougit en refroidissant.
        col[0] = lerp(5, 2.2, t); col[1] = lerp(kind === KIND.SPARK ? 4.2 : 2.6, 0.45, t); col[2] = lerp(1.6, 0.1, t);
        if (this.hue[k] !== 1 || this.hue[k + 1] !== 1) { col[0] = this.hue[k] * (1 - t * 0.6); col[1] = this.hue[k + 1] * (1 - t * 0.6); col[2] = this.hue[k + 2] * (1 - t * 0.6); }
        s = this.size[i] * (1 - t * t);
      }
      P.set(this.pos[k], this.pos[k + 1], this.pos[k + 2]);
      const an = this.anchor[i] >= 0 ? this.anchors[this.anchor[i]] : null;
      if (an) { P.x += an.x; P.y += an.y; P.z += an.z; }
      q.setFromEuler(eu.set(this.rot[k], this.rot[k + 1], this.rot[k + 2]));
      S.set(s * this.stretch[i], s, s);
      m.compose(P, q, S);
      this.mesh.setMatrixAt(shown, m);
      colors[shown * 3] = col[0]; colors[shown * 3 + 1] = col[1]; colors[shown * 3 + 2] = col[2];
      shown++;
    }
    this.mesh.count = shown;
    if (shown) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  clear() {
    this.count = 0;
    this.mesh.count = 0;
    for (const c of this.cores) { c.mesh.removeFromParent(); c.mesh.material.dispose(); }
    for (const w of this.waves) { w.g.removeFromParent(); w.mat.dispose(); }
    this.cores.length = 0;
    this.waves.length = 0;
    this.emitters.length = 0;
    this.anchors.length = 0;
    this.shake = 0;
  }
}

/**
 * Direction au hasard tirée sur un cube plutôt qu'une sphère : la boule de feu reste « carrée »,
 * avec des pointes vers les arêtes.
 */
function cubeDir() {
  const x = rnd(-1, 1), y = rnd(-1, 1), z = rnd(-1, 1);
  const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1;
  // Moitié sur la surface du cube, moitié à l'intérieur : un volume plein mais anguleux.
  const k = Math.random() < 0.5 ? 1 / m : 1;
  const d = Math.hypot(x * k, y * k, z * k) || 1;
  const len = Math.min(1.5, d);
  return [x * k / d * len, y * k / d * len, z * k / d * len];
}

// --- Dessins des gros explosifs -------------------------------------------------------------------

const ROCK = [[0.34, 0.33, 0.32], [0.45, 0.43, 0.4], [0.27, 0.24, 0.21], [0.42, 0.33, 0.24], [0.22, 0.21, 0.21]];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Boule de feu en cubes : `n` cubes, rayon `r`, vitesse `speed`, durée de vie autour de `life`. */
function fireball(fx, x, y, z, n, r, speed, life, { lift = 3, drag = 5.5, sizeK = 1, up = 1.5 } = {}) {
  for (let i = 0; i < n; i++) {
    const [dx, dy, dz] = cubeDir();
    const d = r * Math.cbrt(Math.random()) * 0.35;
    const s = rnd(0.45, 1.1) * speed;
    fx.add(KIND.FIRE, x + dx * d, y + dy * d, z + dz * d, dx * s, dy * s * 0.8 + up, dz * s, {
      life: rnd(0.7, 1.3) * life, size: rnd(0.35, 0.8) * (0.6 + r * 0.12) * sizeK, grow: rnd(0.6, 1.4), drag, lift: rnd(0.6, 1.4) * lift,
      delay: Math.random() * 0.06,
    });
  }
}

/** Gravats projetés en gerbe (couleurs de roche), qui retombent et rebondissent au sol. */
function rubble(fx, x, y, z, n, speed, ground, { up = 1, hot = 0.15, size = 1, colors = ROCK } = {}) {
  for (let i = 0; i < n; i++) {
    const [dx, dy, dz] = cubeDir();
    const s = rnd(0.4, 1) * speed;
    const c = pick(colors), k = rnd(0.85, 1.15);
    fx.add(KIND.DEBRIS, x + dx * 0.5, y + 0.2, z + dz * 0.5, dx * s, (Math.abs(dy) * 0.7 + 0.5) * s * up, dz * s, {
      life: rnd(1.8, 3.4), size: rnd(0.12, 0.38) * size, drag: 0.25, floor: ground + 1,
      hue: [c[0] * k, c[1] * k, c[2] * k], glow: Math.random() < 0.5 ? hot : 0.0001,
    });
  }
}

/** Anneau de poussière qui roule au ras du sol jusqu'à `reach` blocs. */
function dustRing(fx, x, ground, z, n, reach, { tint = 0.3, hue = [1.12, 1, 0.84], size = 1, life = 2.2, delay = 0.02 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(-0.1, 0.1), out = reach * rnd(0.7, 1.1);
    fx.add(KIND.SMOKE, x + Math.cos(a) * 0.8, ground + 1.1 + rnd(0, 0.6), z + Math.sin(a) * 0.8,
      Math.cos(a) * out, rnd(0.3, 1.8), Math.sin(a) * out, {
        life: rnd(0.8, 1.2) * life, size: rnd(0.5, 0.95) * size, grow: rnd(1.2, 2.4), drag: 2.4, lift: 0.5,
        delay: delay + rnd(0, 0.08), tint: tint * rnd(0.85, 1.15), hue, glow: 0.0001,
      });
  }
}

/** Colonne et chapeau de fumée (champignon d'une explosion classique). */
function mushroom(fx, x, y, z, r, n, { tint = 0.12, hue = null, rise = 7, glow = 1 / 6 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), d = rnd(0, r * 0.45);
    fx.add(KIND.SMOKE, x + Math.cos(a) * d, y + rnd(-0.3, 0.6), z + Math.sin(a) * d,
      Math.cos(a) * rnd(0.2, 0.8), rnd(0.5, 1) * rise, Math.sin(a) * rnd(0.2, 0.8), {
        life: rnd(2.2, 3.8), size: rnd(0.45, 0.85) * (0.7 + r * 0.1), grow: rnd(0.6, 1.2), drag: 1.6, lift: 0.6,
        delay: rnd(0.1, 0.5), tint: tint * rnd(0.6, 1.3), hue, glow,
      });
  }
}

export const STYLES = {
  /** Baril de poudre noire : boule orange qui roule, gros nuage blanc de poudre, douelles, pluie de braises. */
  poudre(fx, x, y, z, power, ground) {
    const r = power * 0.85;
    fx.core(x, y, z, r * 0.9, 0.3, { color: [7, 5, 2.6], end: [4, 1.4, 0.3] });
    fx.wave(x, Math.max(ground + 1.05, y - r * 0.4), z, r * 3, 0.6, 0, 0);
    fireball(fx, x, y, z, 190, r * 1.15, 11, 1.7, { lift: 3.5, drag: 4, sizeK: 1.15 });
    // Fumée de poudre noire : blanche, épaisse, qui gonfle lentement et traîne longtemps.
    for (let i = 0; i < 230; i++) {
      const [dx, dy, dz] = cubeDir();
      const s = rnd(2.5, 9);
      fx.add(KIND.SMOKE, x + dx * r * 0.3, y + dy * r * 0.2, z + dz * r * 0.3, dx * s, Math.abs(dy) * s * 0.7 + rnd(0.8, 2.6), dz * s, {
        life: rnd(3.5, 7), size: rnd(0.35, 0.8), grow: rnd(0.7, 1.4), drag: 1.5, lift: rnd(0.35, 0.9),
        delay: rnd(0.08, 0.6), tint: rnd(0.3, 0.52), hue: [1, 0.98, 0.93], glow: 0.08,
      });
    }
    // Douelles du baril et cercles de fer : planches allongées qui tournoient.
    for (let i = 0; i < 26; i++) {
      const [dx, , dz] = cubeDir();
      const s = rnd(6, 14), iron = i % 6 === 0;
      const c = iron ? [0.2, 0.2, 0.22] : [0.42 * rnd(0.8, 1.1), 0.27 * rnd(0.8, 1.1), 0.15];
      fx.add(KIND.DEBRIS, x, y, z, dx * s, rnd(6, 14), dz * s, {
        life: rnd(2.4, 3.6), size: rnd(0.14, 0.2), stretch: iron ? 4 : rnd(3.5, 5.5), drag: 0.2, floor: ground + 1, hue: c, glow: 0.12,
      });
    }
    // Pluie de braises qui retombent longtemps (et allument des feux, côté jeu).
    for (let i = 0; i < 150; i++) {
      const [dx, dy, dz] = cubeDir();
      const s = rnd(5, 16);
      fx.add(KIND.EMBER, x, y, z, dx * s, Math.abs(dy) * s + rnd(4, 9), dz * s, {
        life: rnd(1.8, 3.6), size: rnd(0.08, 0.2), drag: 0.7, floor: ground + 1, delay: rnd(0, 0.15),
      });
    }
    rubble(fx, x, y, z, 50, 12, ground, { hot: 0.2 });
    dustRing(fx, x, ground, z, 40, 10, { tint: 0.36 });
    fx.quake(x, y, z, 0.55, 40);
  },

  /** Nitroglycérine : éclair blanc presque instantané, coquille de condensation, ondes sèches, verre, vapeurs rousses. */
  nitro(fx, x, y, z, power, ground) {
    const r = power * 0.85;
    fx.core(x, y, z, r * 1.25, 0.18, { color: [9, 9, 8], end: [6, 5, 3], spin: 7 });
    fx.core(x, y, z, r * 0.8, 0.26, { color: [8, 7.5, 5], end: [4, 2.5, 0.8], tilt: Math.PI / 4, spin: -6 });
    fx.flashScreen(x, y, z, 0.55, 0.6);
    const wy = Math.max(ground + 1.05, y - r * 0.35);
    fx.wave(x, wy, z, r * 4, 0.35, 0, 0, 0, [3.2, 3.1, 2.6]);
    fx.wave(x, wy + 0.3, z, r * 3.4, 0.42, 0.05, Math.PI / 4, 0, [3, 2.4, 1.2]);
    fx.wave(x, wy + 0.15, z, r * 2.4, 0.5, 0.1, Math.PI / 8);
    // Coquille de condensation : une sphère de cubes blancs qui file et s'évapore.
    for (let i = 0; i < 200; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), h = Math.sqrt(1 - u * u);
      const dx = h * Math.cos(a), dy = u, dz = h * Math.sin(a), s = rnd(28, 34);
      fx.add(KIND.SMOKE, x + dx * r * 0.4, y + dy * r * 0.4, z + dz * r * 0.4, dx * s, dy * s, dz * s, {
        life: rnd(0.3, 0.5), size: rnd(0.3, 0.55), grow: 0.6, drag: 5, lift: 0, tint: rnd(1, 1.4), hue: [1, 1.02, 1.06], glow: 0.0001,
      });
    }
    fireball(fx, x, y, z, 120, r * 0.9, 16, 0.75, { lift: 2, drag: 7, sizeK: 0.9 });
    // Éclats des bonbonnes : verre jaune pâle qui scintille.
    for (let i = 0; i < 90; i++) {
      const [dx, dy, dz] = cubeDir();
      const s = rnd(9, 22), g = rnd(1.4, 2.6);
      fx.add(KIND.DEBRIS, x, y, z, dx * s, Math.abs(dy) * s + 3, dz * s, {
        life: rnd(1.2, 2.2), size: rnd(0.06, 0.14), stretch: rnd(1, 2.4), drag: 0.6, floor: ground + 1,
        hue: [0.9 * g, 0.95 * g, 0.62 * g], glow: 0.0001,
      });
    }
    // Vapeurs nitreuses : fumée rousse qui monte en volutes.
    mushroom(fx, x, y, z, r, 90, { tint: 0.34, hue: [1.25, 0.72, 0.38], rise: 8, glow: 0.05 });
    rubble(fx, x, y, z, 70, 17, ground, { hot: 0.1 });
    dustRing(fx, x, ground, z, 46, 16, { tint: 0.4 });
    fx.quake(x, y, z, 0.8, 55);
  },

  /** Charge de plastic : détonation sèche et brève, gerbe de roche projetée haut, anneau de poussière brune. */
  plastic(fx, x, y, z, power, ground) {
    const r = power * 0.85;
    fx.core(x, y, z, r * 0.9, 0.16, { color: [9, 8.6, 8], end: [5, 3, 1], spin: 9 });
    fx.core(x, y, z, r * 0.55, 0.22, { color: [8, 7, 5], end: [5, 2, 0.5], tilt: Math.PI / 4, spin: -7 });
    fx.flashScreen(x, y, z, 0.35, 0.4);
    const wy = Math.max(ground + 1.05, y - r * 0.3);
    fx.wave(x, wy, z, r * 3.6, 0.45, 0, 0, 0, [4.5, 4, 3]);
    fx.wave(x, wy + 0.4, z, r * 2.8, 0.55, 0.06, Math.PI / 4);
    fx.wave(x, wy + 0.1, z, r * 4.4, 0.7, 0.12, 0, 0, [1.4, 1.1, 0.8]);
    fireball(fx, x, y, z, 90, r * 0.6, 14, 0.6, { lift: 2, drag: 8, sizeK: 0.8 });
    // Gerbe : la roche du trou part en colonne, très haut, et retombe en grêle.
    for (let i = 0; i < 240; i++) {
      const a = rnd(0, Math.PI * 2), spread = rnd(0.05, 0.6), s = rnd(14, 30);
      const c = pick(ROCK), k = rnd(0.8, 1.2);
      fx.add(KIND.DEBRIS, x + rnd(-1, 1), y, z + rnd(-1, 1), Math.cos(a) * spread * s, s * rnd(0.7, 1.1), Math.sin(a) * spread * s, {
        life: rnd(3, 4.8), size: rnd(0.15, 0.48), drag: 0.15, floor: ground + 1, hue: [c[0] * k, c[1] * k, c[2] * k],
        glow: Math.random() < 0.3 ? 0.12 : 0.0001, delay: rnd(0, 0.08),
      });
    }
    rubble(fx, x, y, z, 120, 22, ground, { hot: 0.12, size: 1.1 });
    // Colonne de poussière grise qui suit la gerbe.
    for (let i = 0; i < 140; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0, r * 0.35);
      fx.add(KIND.SMOKE, x + Math.cos(a) * d, y + rnd(0, 2), z + Math.sin(a) * d, Math.cos(a) * rnd(0.5, 2), rnd(8, 20), Math.sin(a) * rnd(0.5, 2), {
        life: rnd(3, 5.5), size: rnd(0.7, 1.3) * (0.7 + r * 0.08), grow: rnd(1, 1.8), drag: 1.9, lift: 0.4,
        delay: rnd(0.02, 0.4), tint: rnd(0.2, 0.34), hue: [1.08, 1, 0.9], glow: 0.04,
      });
    }
    dustRing(fx, x, ground, z, 90, 22, { tint: 0.34, size: 1.3, life: 3 });
    fx.quake(x, y, z, 1, 70);
  },

  /** Bombe à sous-munitions : boule moyenne, gerbe d'étincelles en traînées (les sous-munitions sont des entités). */
  cluster(fx, x, y, z, power, ground) {
    const r = power * 0.85;
    fx.core(x, y, z, r * 0.8, 0.26, { color: [7, 6, 4] });
    fx.wave(x, Math.max(ground + 1.05, y - r * 0.4), z, r * 3.2, 0.55, 0, 0);
    fx.wave(x, Math.max(ground + 1.05, y - r * 0.4) + 0.2, z, r * 2.4, 0.7, 0.07, Math.PI / 4);
    fireball(fx, x, y, z, 160, r, 10, 1.4);
    mushroom(fx, x, y, z, r, 110, { tint: 0.11 });
    // Traînées : chaque sous-munition part avec un sillage d'étincelles et de fumée (émetteur de 0,9 s).
    const trails = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rnd(-0.2, 0.2);
      trails.push({ x, y, z, vx: Math.cos(a) * rnd(5, 12), vy: rnd(7, 13), vz: Math.sin(a) * rnd(5, 12) });
    }
    fx.emit(0.9, (f, t, dt) => {
      for (const p of trails) {
        p.vy -= GRAVITY * 0.9 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        f.add(KIND.SPARK, p.x, p.y, p.z, rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5), { life: rnd(0.3, 0.6), size: rnd(0.06, 0.11), drag: 2 });
        if (Math.random() < 0.5) {
          f.add(KIND.SMOKE, p.x, p.y, p.z, 0, 0.4, 0, { life: rnd(1, 1.8), size: rnd(0.2, 0.32), grow: 1.4, drag: 1, lift: 0.3, tint: rnd(0.22, 0.32), glow: 0.1 });
        }
      }
    });
    rubble(fx, x, y, z, 60, 12, ground);
    dustRing(fx, x, ground, z, 40, 12);
    fx.quake(x, y, z, 0.6, 45);
  },

  /** Sous-munition : claquement court et sec, petite boule, fumée noire, éclats. */
  bomblet(fx, x, y, z, power, ground) {
    const r = power * 0.85;
    fx.core(x, y, z, r * 0.8, 0.18, { color: [8, 6.5, 4], spin: 8 });
    fx.wave(x, Math.max(ground + 1.05, y - 0.6), z, r * 2.6, 0.4, 0, rnd(0, 1.5));
    fireball(fx, x, y, z, 45, r, 9, 0.9, { sizeK: 0.9 });
    mushroom(fx, x, y, z, r, 26, { tint: 0.08, rise: 5 });
    rubble(fx, x, y, z, 18, 10, ground, { hot: 0.25 });
    for (let i = 0; i < 24; i++) {
      const [dx, dy, dz] = cubeDir();
      const s = rnd(8, 16);
      fx.add(KIND.SPARK, x, y, z, dx * s, Math.abs(dy) * s + 2, dz * s, { life: rnd(0.3, 0.6), size: rnd(0.05, 0.1), drag: 1 });
    }
    fx.quake(x, y, z, 0.25, 30);
  },

  /** Bombe atomique : éclair, boule de feu montante, champignon qui roule, anneau de condensation, souffle de sol. */
  atomic(fx, x, y, z, power, ground) {
    const R = power;                                  // ≈ 20 blocs
    fx.flashScreen(x, y, z, 1.6, 3.2);
    fx.quake(x, y, z, 1.6, 220);
    // Noyau : trois cubes blancs qui gonflent jusqu'à la taille de la boule de feu.
    fx.core(x, y + 2, z, R * 1.1, 1.1, { color: [12, 11.5, 10], end: [7, 3.5, 0.8], spin: 0.8 });
    fx.core(x, y + 2, z, R * 0.85, 1.5, { color: [10, 9, 7], end: [6, 2, 0.3], tilt: Math.PI / 4, spin: -0.6 });
    fx.core(x, y + 2, z, R * 0.6, 2.2, { color: [9, 7, 4], end: [4, 1.2, 0.2], tilt: Math.PI / 6, spin: 0.4 });
    // Ondes de sol : trois cadres géants, le dernier poussiéreux.
    const wy = ground + 1.1;
    fx.wave(x, wy, z, R * 4, 1.4, 0, 0, 0, [6, 5.5, 4.5]);
    fx.wave(x, wy + 0.6, z, R * 3.2, 1.8, 0.15, Math.PI / 4, 0, [5, 3, 1.2]);
    fx.wave(x, wy + 0.3, z, R * 2.4, 1.6, 0.3, Math.PI / 8);
    // Boule de feu initiale.
    fireball(fx, x, y + 2, z, 300, R * 1.2, 9, 3.2, { lift: 5, drag: 2.6, sizeK: 2.4, up: 4 });
    // Souffle de sol (base surge) : la poussière part en anneau très loin.
    dustRing(fx, x, ground, z, 160, 42, { tint: 0.34, size: 3.4, life: 5, delay: 0.25 });
    dustRing(fx, x, ground, z, 100, 26, { tint: 0.28, size: 2.6, life: 4, delay: 0.5 });
    rubble(fx, x, y, z, 180, 30, ground, { hot: 0.35, size: 2.2 });
    // Anneau de condensation (nuage de Wilson) : un cerceau blanc qui s'élargit à mi-hauteur.
    fx.emit(0.25, (f) => {
      for (let i = 0; i < 40; i++) {
        const a = rnd(0, Math.PI * 2), out = rnd(26, 34);
        f.add(KIND.SMOKE, x + Math.cos(a) * R * 0.8, y + R * 0.9 + rnd(-1, 1), z + Math.sin(a) * R * 0.8, Math.cos(a) * out, rnd(-0.5, 0.5), Math.sin(a) * out, {
          life: rnd(1.6, 2.4), size: rnd(1.4, 2.2), grow: 1.2, drag: 1.8, lift: 0, tint: rnd(1.2, 1.6), hue: [1, 1.02, 1.05], glow: 0.0001,
        });
      }
    }, 0.6);
    // Champignon : le chapeau monte (de 0 à 3,2 R en 11 s) en roulant sur lui-même ; ses cubes sont
    // attachés au chapeau (ils montent avec lui) ; la colonne de poussière le nourrit par-dessous.
    const head = { x, y: y + 2, z };
    const anchor = fx.anchors.push(head) - 1;
    const H = R * 3.2, T = 11;
    let radius = R * 0.5;
    fx.emit(T + 6, (f, tt, dt) => {
      const t = Math.min(1, tt * (T + 6) / T);
      const e = 1 - Math.pow(1 - t, 2.2);
      head.y = y + 2 + H * e;
      radius = R * (0.45 + 0.85 * Math.min(1, t * 1.6));
      const hot = Math.max(0, 1 - t * 2.4);
      if (t >= 1) return;
      // Chapeau : un tore aplati de cubes qui roulent (montent dehors, redescendent dedans).
      const n = Math.round((t < 0.4 ? 13 : t < 0.7 ? 7 : 3) * Math.min(1.5, dt * 60));
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2), b = rnd(0, Math.PI * 2);
        const ring = radius * 0.72, tube = radius * rnd(0.25, 0.42);
        const ox = Math.cos(a) * (ring + Math.cos(b) * tube), oz = Math.sin(a) * (ring + Math.cos(b) * tube);
        const oy = Math.sin(b) * tube * 0.62;
        const roll = rnd(1, 2.2);
        const vx = -Math.cos(a) * Math.sin(b) * roll, vz = -Math.sin(a) * Math.sin(b) * roll, vy = Math.cos(b) * roll * 0.7;
        if (Math.random() < hot * 0.85) {
          f.add(KIND.FIRE, ox * 0.85, oy, oz * 0.85, vx, vy, vz, {
            life: rnd(1.4, 2.6), size: rnd(1.4, 2.4), grow: rnd(0.3, 0.7), drag: 0.6, anchor,
          });
        } else {
          f.add(KIND.SMOKE, ox, oy, oz, vx, vy, vz, {
            life: rnd(4.5, 7.5), size: rnd(2.1, 3.5), grow: rnd(0.3, 0.8), drag: 0.5, lift: 0, tint: rnd(0.26, 0.46),
            hue: [1.16, 1.0, 0.86], glow: hot * 0.6 + 0.0001, anchor,
          });
        }
      }
      // Dessus du chapeau, plus clair (lumière du soleil sur la fumée), et cœur encore rouge.
      if (Math.random() < 0.4) {
        const a = rnd(0, Math.PI * 2), d = rnd(0, radius * 0.6);
        f.add(KIND.SMOKE, Math.cos(a) * d, radius * rnd(0.15, 0.4), Math.sin(a) * d, 0, rnd(0, 0.6), 0, {
          life: rnd(5, 8), size: rnd(2, 3.2), grow: 0.4, drag: 0.8, tint: rnd(0.45, 0.6), hue: [1.1, 1.02, 0.95], glow: hot * 0.4 + 0.0001, anchor,
        });
      }
      // Colonne : de la poussière aspirée du sol qui monte jusqu'au chapeau.
      if (t > 0.03) {
        const m = Math.round((t < 0.6 ? 6 : 3) * Math.min(1.5, dt * 60));
        const top = head.y - radius * 0.3;
        for (let i = 0; i < m; i++) {
          const a = rnd(0, Math.PI * 2), d = rnd(0, R * 0.22) * (0.6 + 0.4 * Math.random());
          const yy = ground + 1 + Math.random() * Math.max(1, top - ground - 1);
          const up = Math.min(14, (top - yy) / 2.5 + 2);
          f.add(KIND.SMOKE, x + Math.cos(a) * d, yy, z + Math.sin(a) * d, -Math.cos(a) * 0.4, up, -Math.sin(a) * 0.4, {
            life: rnd(2.2, 3.4), size: rnd(1.4, 2.3), grow: rnd(0.3, 0.7), drag: 1.2, lift: 0.3, tint: rnd(0.24, 0.36),
            hue: [1.2, 1.0, 0.8], glow: Math.max(0.0001, hot * 0.35),
          });
        }
      }
      // Braises qui pleuvent du chapeau encore chaud.
      if (hot > 0 && Math.random() < 0.7) {
        const a = rnd(0, Math.PI * 2);
        f.add(KIND.EMBER, x + Math.cos(a) * radius, head.y, z + Math.sin(a) * radius, Math.cos(a) * rnd(2, 6), rnd(-1, 3), Math.sin(a) * rnd(2, 6), {
          life: rnd(2, 3.5), size: rnd(0.15, 0.3), drag: 0.4, floor: ground + 1,
        });
      }
    }, 0.15);
  },
};
