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
import * as THREE from 'three';

export const MAX_VOXELS = 1400;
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

const KIND = { FIRE: 0, SMOKE: 1, EMBER: 2, SPARK: 3 };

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
  add(kind, x, y, z, vx, vy, vz, { life = 1, size = 0.3, grow = 0, drag = 0, lift = 0, delay = 0, tint = 1, floor = -Infinity } = {}) {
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
    return i;
  }

  /** Copie la particule j à la place i (pour tasser le pool). */
  move(i, j) {
    const a = i * 3, b = j * 3;
    for (let c = 0; c < 3; c++) {
      this.pos[a + c] = this.pos[b + c]; this.vel[a + c] = this.vel[b + c];
      this.rot[a + c] = this.rot[b + c]; this.spin[a + c] = this.spin[b + c];
    }
    this.age[i] = this.age[j]; this.life[i] = this.life[j]; this.delay[i] = this.delay[j];
    this.size[i] = this.size[j]; this.grow[i] = this.grow[j]; this.kind[i] = this.kind[j];
    this.drag[i] = this.drag[j]; this.lift[i] = this.lift[j]; this.tint[i] = this.tint[j]; this.floor[i] = this.floor[j];
  }

  /**
   * Explosion de puissance `power` (4 = dynamite) centrée en (x, y, z). `ground` : hauteur du sol
   * sous le centre (les braises y rebondissent), facultatif.
   */
  explode(x, y, z, power = 4, ground = y - 1) {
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

  /** Cadre carré qui s'agrandit jusqu'à `reach` (demi-côté) en `life` secondes. */
  wave(x, y, z, reach, life, delay = 0, yaw = 0, pitch = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(pitch, yaw, 0, 'YXZ');
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.7, 0.6), transparent: true, depthWrite: false, toneMapped: false });
    const bars = [];
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(this.barGeo, mat); g.add(m); bars.push(m); }
    g.visible = false;
    this.group.add(g);
    this.waves.push({ g, mat, bars, age: -delay, life, reach });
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
    // Noyaux.
    for (let i = this.cores.length - 1; i >= 0; i--) {
      const c = this.cores[i];
      c.age += dt;
      const t = c.age / c.life;
      if (t >= 1) { c.mesh.removeFromParent(); c.mesh.material.dispose(); this.cores.splice(i, 1); continue; }
      const up = Math.min(1, t / 0.18);
      c.mesh.scale.setScalar(c.size * (0.25 + 0.75 * (1 - (1 - up) * (1 - up))) * (1 - t * 0.25));
      c.mesh.rotation.y += c.spin * dt;
      c.mesh.rotation.x += c.spin * 0.6 * dt;
      c.mesh.material.opacity = (1 - t) * (1 - t);
      c.mesh.material.color.setRGB(lerp(7, 4, t), lerp(6.4, 2, t), lerp(5, 0.6, t));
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
      const R = 0.6 + (w.reach - 0.6) * e, th = 0.08 + 0.16 * (1 - t), h = 0.08 + 0.12 * (1 - t);
      const [a, b, c, d] = w.bars;
      a.position.set(0, 0, R); a.scale.set(2 * R + th, h, th);
      b.position.set(0, 0, -R); b.scale.set(2 * R + th, h, th);
      c.position.set(R, 0, 0); c.scale.set(th, h, 2 * R + th);
      d.position.set(-R, 0, 0); d.scale.set(th, h, 2 * R + th);
      w.mat.opacity = (1 - t) * (1 - t) * 0.85;
      w.mat.color.setRGB(lerp(3, 1.4, t), lerp(1.7, 0.4, t), lerp(0.6, 0.1, t));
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
      this.vel[k + 1] = this.vel[k + 1] * drag + (kind === KIND.EMBER || kind === KIND.SPARK ? -GRAVITY : this.lift[n]) * dt;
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
        const v = this.tint[i] * (0.85 + 0.55 * t), glow = Math.max(0, 1 - t * 6);
        col[0] = v + glow * 0.9; col[1] = v * 0.96 + glow * 0.3; col[2] = v * 0.92;
        s = this.size[i] * voxelScale(t, this.grow[i]);
      } else {
        // Braise et étincelle : jaune vif qui rougit en refroidissant.
        col[0] = lerp(5, 2.2, t); col[1] = lerp(kind === KIND.SPARK ? 4.2 : 2.6, 0.45, t); col[2] = lerp(1.6, 0.1, t);
        s = this.size[i] * (1 - t * t);
      }
      P.set(this.pos[k], this.pos[k + 1], this.pos[k + 2]);
      q.setFromEuler(eu.set(this.rot[k], this.rot[k + 1], this.rot[k + 2]));
      S.set(s, s, s);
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
