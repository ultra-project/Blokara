// Glissade sur la rampe de fer, en voxels : tout est carré.
//
//  1. Prise : un cadre carré chauffé à blanc claque autour de la barre à hauteur des mains, et une gerbe
//     d'étincelles part en couronne.
//  2. Frottement : des étincelles carrées jaillissent des mains, d'autant plus que l'on va vite (et bien
//     plus en freinant accroupi) ; elles retombent, rebondissent sur le sol et rougissent en refroidissant.
//  3. Trace chauffée : là où les mains sont passées, l'acier reste incandescent — une bande de petites
//     plaques blanc-jaune collées au tube, calées sur la grille des pixels, qui vire à l'orange, au rouge
//     sombre puis s'éteint. Sur une longue descente, toute la barre luit derrière le joueur.
//  4. Souffle : de fines baguettes de vent filent vers le haut autour du joueur, plus longues avec la
//     vitesse (on les voit défiler comme des traits de vitesse).
//  5. Arrivée : onde de choc en double cadre carré au ras du sol, couronne de poussière couleur du sol,
//     dernière gerbe d'étincelles au pied de la barre ; la caméra encaisse (PlayerView.js).
//
// Deux maillages instanciés (un appel de dessin chacun) : cubes opaques aux faces ombrées, et baguettes
// de vent en mélange additif. Les couleurs au-delà de 1 nourrissent le halo (bloom). Rien n'est alloué
// par image. Les rampes de couleur sont pures (tests/rampes.test.js).
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';

export const MAX_POLE_VOXELS = 2600;
const MAX_WIND = 260;
const GRAVITY = 20;
const R = 0.125;                // rayon (demi-côté) du tube
const PX = 1 / 16;

const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

/** Acier chauffé : blanc → jaune → orange → rouge sombre → éteint ([r, g, b], > 1 au début). */
const HEAT_RAMP = [
  [0.00, 1.9, 1.05, 0.38],
  [0.12, 1.6, 0.6, 0.12],
  [0.35, 1.1, 0.26, 0.05],
  [0.65, 1.1, 0.18, 0.04],
  [1.00, 0.3, 0.3, 0.32],
];
export function heatColor(t, out = [0, 0, 0]) {
  t = Math.min(1, Math.max(0, t));
  for (let i = 1; i < HEAT_RAMP.length; i++) {
    const b = HEAT_RAMP[i];
    if (t <= b[0]) {
      const a = HEAT_RAMP[i - 1], u = (t - a[0]) / (b[0] - a[0]);
      out[0] = lerp(a[1], b[1], u); out[1] = lerp(a[2], b[2], u); out[2] = lerp(a[3], b[3], u);
      return out;
    }
  }
  const l = HEAT_RAMP.at(-1);
  out[0] = l[1]; out[1] = l[2]; out[2] = l[3];
  return out;
}

/** Étincelles émises par seconde à la vitesse `speed` (blocs/s), plus nombreuses en freinant. */
export function sparkRate(speed, braking = false) {
  if (speed < 0.8) return 0;
  return Math.min(260, (braking ? 70 : 12) + speed * (braking ? 26 : 11));
}

function shadedCube() {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const shade = [0.82, 0.7, 1, 0.5, 0.9, 0.62]; // +x, −x, +y, −y, +z, −z
  const colors = new Float32Array(24 * 3);
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) colors.fill(shade[f], (f * 4 + k) * 3, (f * 4 + k) * 3 + 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

const KIND = { SPARK: 0, HEAT: 1, DUST: 2, FLASH: 3 };

export class PoleSlideFX {
  /**
   * @param scene  scène du monde
   * @param events bus d'événements (pole:grab, pole:land, pole:release ; émet pole:rub pour le son)
   * @param player joueur (player.pole pendant la glissade, player.yaw, player.position)
   * @param world  () => monde courant (sol sous les étincelles)
   * @param firstPerson () => vrai en vue à la 1re personne : la trace chauffée juste devant les yeux est
   *               masquée (elle boucherait la vue), on ne la voit que de loin
   */
  constructor({ scene, events, player, world, firstPerson = () => false }) {
    this.firstPerson = firstPerson;
    this.events = events;
    this.player = player;
    this.world = typeof world === 'function' ? world : () => world;
    this.group = new THREE.Group();
    this.group.name = 'rampes';
    scene.add(this.group);

    const n = MAX_POLE_VOXELS;
    this.mesh = new THREE.InstancedMesh(shadedCube(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.group.add(this.mesh);

    this.wind = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }), MAX_WIND);
    this.wind.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.wind.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_WIND * 3), 3);
    this.wind.frustumCulled = false;
    this.wind.count = 0;
    this.group.add(this.wind);

    this.count = 0;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.scl = new Float32Array(n * 3);
    this.rot = new Float32Array(n * 3);
    this.spin = new Float32Array(n * 3);
    this.age = new Float32Array(n);
    this.life = new Float32Array(n);
    this.kind = new Uint8Array(n);
    this.floor = new Float32Array(n);
    this.tint = new Float32Array(n * 3);

    this.wcount = 0;
    this.wpos = new Float32Array(MAX_WIND * 3);
    this.wlen = new Float32Array(MAX_WIND);
    this.wage = new Float32Array(MAX_WIND);
    this.wlife = new Float32Array(MAX_WIND);

    this.frames = [];        // cadres carrés (prise, onde de choc)
    this.barGeo = new THREE.BoxGeometry(1, 1, 1);
    this.sparkClock = 0;
    this.windClock = 0;
    this.rubClock = 0;
    this.lastBand = null;    // dernière bande chauffée posée (y calé sur la grille des pixels)

    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this._c = [0, 0, 0];

    this.off = [
      events.on('pole:grab', (e) => this.grab(e)),
      events.on('pole:land', (e) => this.land(e)),
      events.on('pole:release', (e) => this.release(e)),
    ];
  }

  add(kind, x, y, z, vx, vy, vz, sx, sy, sz, life, floor = -Infinity) {
    if (this.count >= MAX_POLE_VOXELS) return -1;
    const i = this.count++, k = i * 3;
    this.pos[k] = x; this.pos[k + 1] = y; this.pos[k + 2] = z;
    this.vel[k] = vx; this.vel[k + 1] = vy; this.vel[k + 2] = vz;
    this.scl[k] = sx; this.scl[k + 1] = sy; this.scl[k + 2] = sz;
    const spinning = kind === KIND.SPARK || kind === KIND.DUST;
    this.rot[k] = spinning ? rnd(0, 6.3) : 0; this.rot[k + 1] = spinning ? rnd(0, 6.3) : 0; this.rot[k + 2] = spinning ? rnd(0, 6.3) : 0;
    const sp = spinning ? (kind === KIND.DUST ? 2 : 9) : 0;
    this.spin[k] = rnd(-sp, sp); this.spin[k + 1] = rnd(-sp, sp); this.spin[k + 2] = rnd(-sp, sp);
    this.age[i] = 0; this.life[i] = life; this.kind[i] = kind; this.floor[i] = floor;
    this.tint[k] = 1; this.tint[k + 1] = 1; this.tint[k + 2] = 1;
    return i;
  }

  move(i, j) {
    const a = i * 3, b = j * 3;
    for (let c = 0; c < 3; c++) {
      this.pos[a + c] = this.pos[b + c]; this.vel[a + c] = this.vel[b + c]; this.scl[a + c] = this.scl[b + c];
      this.rot[a + c] = this.rot[b + c]; this.spin[a + c] = this.spin[b + c]; this.tint[a + c] = this.tint[b + c];
    }
    this.age[i] = this.age[j]; this.life[i] = this.life[j]; this.kind[i] = this.kind[j]; this.floor[i] = this.floor[j];
  }

  /** Hauteur du sol sous (x, z) en partant de y (pour faire rebondir les étincelles). */
  groundBelow(x, y, z) {
    const w = this.world();
    if (!w?.getBlock) return y - 64;
    const bx = Math.floor(x), bz = Math.floor(z);
    for (let cy = Math.floor(y); cy > y - 48; cy--) {
      const d = BLOCK_DEFS[w.getBlock(bx, cy, bz)];
      if (d?.solid) return cy + 1;
    }
    return y - 48;
  }

  /** Point de contact d'une main sur la barre (côté joueur). */
  contact(pole, y) {
    const p = this.player.position;
    let dx = p.x - pole.x, dz = p.z - pole.z;
    const d = Math.hypot(dx, dz) || 1;
    dx /= d; dz /= d;
    return [pole.x + dx * (R + 0.01), y, pole.z + dz * (R + 0.01), dx, dz];
  }

  spark(x, y, z, nx, nz, speed, burst = 1, floor = -Infinity) {
    // Tangente et normale sortante : les étincelles partent en éventail de part et d'autre des mains.
    const tx = -nz, tz = nx;
    // Sens sortant opposé au joueur : la gerbe part de l'autre côté de la barre et sur les flancs.
    const side = rnd(-1, 1), out = rnd(-3.2, 0.3) * burst, tan = side * rnd(1.5, 4.5) * burst;
    const vy = rnd(-1.5, 3.5) * burst - speed * rnd(0.05, 0.35);
    const s = rnd(0.025, 0.055);
    this.add(KIND.SPARK, x, y, z, nx * out + tx * tan, vy, nz * out + tz * tan, s, s, s, rnd(0.35, 0.9), floor);
  }

  /** Bande d'acier chauffé autour du tube : 4 plaques calées sur le pixel. */
  heatBand(pole, y, hot = 1) {
    const yy = Math.floor(y * 16) / 16 + PX / 2;
    const life = rnd(1.0, 1.3) * (0.7 + 0.3 * hot);
    const w = 2 * R + 0.012, t = 0.012, h = PX;
    const o = R + t / 2 - 0.002;
    this.add(KIND.HEAT, pole.x + o, yy, pole.z, 0, 0, 0, t, h, w, life);
    this.add(KIND.HEAT, pole.x - o, yy, pole.z, 0, 0, 0, t, h, w, life);
    this.add(KIND.HEAT, pole.x, yy, pole.z + o, 0, 0, 0, w, h, t, life);
    this.add(KIND.HEAT, pole.x, yy, pole.z - o, 0, 0, 0, w, h, t, life);
  }

  /** Cadre carré horizontal autour de (x, y, z) : demi-côté de `from` à `reach` en `life` s. */
  frame(x, y, z, from, reach, life, { yaw = 0, color = [5, 4.2, 3], end = [1.4, 0.35, 0.08], thick = 0.07, delay = 0 } = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, depthWrite: false, toneMapped: false });
    const bars = [];
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(this.barGeo, mat); g.add(m); bars.push(m); }
    g.visible = false;
    this.group.add(g);
    this.frames.push({ g, mat, bars, age: -delay, life, from, reach, color, end, thick });
  }

  grab(e) {
    const pole = { x: e.x, z: e.z };
    const hy = e.y + 1.3;
    const fl = this.groundBelow(e.x, hy, e.z);
    // Claquement : cadre blanc qui s'ouvre autour de la barre, et couronne d'étincelles.
    this.frame(e.x, hy, e.z, R + 0.02, 0.75, 0.28, { thick: 0.045 });
    this.frame(e.x, hy - 0.35, e.z, R + 0.02, 0.55, 0.3, { yaw: Math.PI / 4, thick: 0.04, delay: 0.04 });
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, Math.PI * 2);
      this.spark(e.x + Math.cos(a) * R, hy + rnd(-0.4, 0.05), e.z + Math.sin(a) * R, Math.cos(a), Math.sin(a), e.speed ?? 0, 1.3, fl);
    }
    this.heatBand(pole, hy, 1);
    this.lastBand = Math.floor(hy * 16);
  }

  release(e) {
    const fl = this.groundBelow(e.x, e.y + 1.4, e.z);
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, Math.PI * 2);
      this.spark(e.x + Math.cos(a) * R, e.y + 1.3, e.z + Math.sin(a) * R, Math.cos(a), Math.sin(a), e.speed ?? 0, 0.9, fl);
    }
    this.lastBand = null;
  }

  land(e) {
    const s = Math.min(1, (e.speed ?? 0) / 14);
    const y = e.y;
    this.lastBand = null;
    if (s < 0.08) return;
    // Onde de choc : deux cadres au ras du sol, le second en biais, un peu après.
    this.frame(e.x, y + 0.04, e.z, 0.3, 1.2 + 2.6 * s, 0.5, { color: [4.5, 4.5, 4.8], end: [0.5, 0.6, 0.9], thick: 0.1 });
    this.frame(e.x, y + 0.08, e.z, 0.2, 0.9 + 1.8 * s, 0.6, { yaw: Math.PI / 4, color: [4, 2.6, 1], end: [1.2, 0.25, 0.05], thick: 0.08, delay: 0.06 });
    // Poussière couleur du sol, en couronne.
    const ground = BLOCK_DEFS[e.num]?.top ?? [0.5, 0.5, 0.5];
    const dust = Math.round(18 + 40 * s);
    for (let i = 0; i < dust; i++) {
      const a = (i / dust) * Math.PI * 2 + rnd(-0.15, 0.15), v = rnd(2.5, 6.5) * (0.5 + s);
      const sz = rnd(0.08, 0.2);
      const k = this.add(KIND.DUST, e.x + Math.cos(a) * 0.3, y + rnd(0.05, 0.2), e.z + Math.sin(a) * 0.3,
        Math.cos(a) * v, rnd(0.6, 2.6), Math.sin(a) * v, sz, sz, sz, rnd(0.6, 1.2), y);
      if (k >= 0) { const v3 = rnd(0.8, 1.15); this.tint[k * 3] = ground[0] * v3; this.tint[k * 3 + 1] = ground[1] * v3; this.tint[k * 3 + 2] = ground[2] * v3; }
    }
    // Dernière gerbe au pied de la barre, et le bas du tube rougeoie.
    const sparks = Math.round(20 + 50 * s);
    for (let i = 0; i < sparks; i++) {
      const a = rnd(0, Math.PI * 2);
      this.spark(e.x + Math.cos(a) * R, y + rnd(0.1, 0.5), e.z + Math.sin(a) * R, Math.cos(a), Math.sin(a), 0, 1 + s, y);
    }
    for (let k = 0; k < 10; k++) this.heatBand({ x: e.x, z: e.z }, y + 0.1 + k * PX, 1);
    // Éclair blanc au point d'impact (un cube qui gonfle et s'éteint).
    this.add(KIND.FLASH, e.x, y + 0.1, e.z, 0, 0, 0, 0.3 + 0.4 * s, 0.12, 0.3 + 0.4 * s, 0.14);
  }

  /** Glissade en cours : étincelles, trace chauffée, souffle et frottement sonore. */
  sliding(pole, dt) {
    const p = this.player.position;
    const speed = pole.speed ?? 0;
    const hands = [p.y + 1.3, p.y + 0.95];
    // Étincelles des deux mains.
    this.sparkClock += dt * sparkRate(speed, pole.braking);
    if (this.sparkClock > 0) {
      const fl = this.groundBelow(pole.x, hands[0], pole.z);
      while (this.sparkClock >= 1) {
        this.sparkClock -= 1;
        const h = hands[Math.random() < 0.6 ? 0 : 1];
        const [x, y, z, nx, nz] = this.contact(pole, h + rnd(-0.05, 0.05));
        this.spark(x, y, z, nx, nz, speed, pole.braking ? 1.25 : 1, fl);
      }
    }
    // Trace chauffée : une bande par pixel parcouru par la main du haut.
    if (speed > 1.5) {
      const band = Math.floor(hands[0] * 16);
      if (this.lastBand === null || this.lastBand - band > 8) this.lastBand = band + 1;
      const hot = Math.min(1, speed / 10) * (pole.braking ? 1 : 0.85);
      for (let b = this.lastBand - 1; b >= band; b--) this.heatBand(pole, (b + 0.5) / 16, hot);
      this.lastBand = Math.min(this.lastBand, band);
    } else this.lastBand = null;
    // Souffle : baguettes immobiles dans le monde, le joueur passe devant en chutant.
    if (speed > 4) {
      this.windClock += dt * (speed - 3) * 5;
      while (this.windClock >= 1 && this.wcount < MAX_WIND) {
        this.windClock -= 1;
        const a = rnd(0, Math.PI * 2), d = rnd(0.55, 1.6);
        const i = this.wcount++;
        this.wpos[i * 3] = p.x + Math.cos(a) * d;
        this.wpos[i * 3 + 1] = p.y + rnd(-2.5, 0.5);
        this.wpos[i * 3 + 2] = p.z + Math.sin(a) * d;
        this.wlen[i] = 0.25 + speed * 0.07;
        this.wage[i] = 0;
        this.wlife[i] = rnd(0.25, 0.45);
      }
      this.windClock = Math.min(this.windClock, 1);
    }
    // Frottement sonore (src/audio/sounds.js) : grains rapprochés, plus aigus avec la vitesse.
    this.rubClock -= dt;
    if (this.rubClock <= 0 && speed > 0.8) {
      this.rubClock = pole.braking ? 0.06 : 0.085;
      this.events.emit('pole:rub', { x: pole.x, y: p.y + 1.3, z: pole.z, speed, braking: !!pole.braking });
    }
  }

  update(dt) {
    if (dt <= 0) return;
    dt = Math.min(dt, 0.1);
    const pole = this.player?.pole;
    if (pole) this.sliding(pole, dt);
    else this.sparkClock = 0;

    // Cadres.
    for (let i = this.frames.length - 1; i >= 0; i--) {
      const f = this.frames[i];
      f.age += dt;
      if (f.age < 0) continue;
      const t = f.age / f.life;
      if (t >= 1) { f.g.removeFromParent(); f.mat.dispose(); this.frames.splice(i, 1); continue; }
      f.g.visible = true;
      const e = 1 - (1 - t) * (1 - t) * (1 - t);
      const r = f.from + (f.reach - f.from) * e, th = f.thick * (1 - 0.6 * t), h = f.thick * (1.2 - 0.8 * t);
      const [a, b, c, d] = f.bars;
      a.position.set(0, 0, r); a.scale.set(2 * r + th, h, th);
      b.position.set(0, 0, -r); b.scale.set(2 * r + th, h, th);
      c.position.set(r, 0, 0); c.scale.set(th, h, 2 * r + th);
      d.position.set(-r, 0, 0); d.scale.set(th, h, 2 * r + th);
      f.mat.opacity = (1 - t) * (1 - t);
      f.mat.color.setRGB(lerp(f.color[0], f.end[0], t), lerp(f.color[1], f.end[1], t), lerp(f.color[2], f.end[2], t));
    }

    // Cubes.
    const m = this._m, q = this._q, eu = this._e, P = this._p, S = this._s, col = this._c;
    const colors = this.mesh.instanceColor.array;
    let n = 0;
    for (let i = 0; i < this.count; i++) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) continue;
      if (i !== n) this.move(n, i);
      const k = n * 3, kind = this.kind[n];
      if (kind === KIND.SPARK || kind === KIND.DUST) {
        const drag = Math.exp(-(kind === KIND.DUST ? 3.2 : 0.8) * dt);
        this.vel[k] *= drag; this.vel[k + 2] *= drag;
        this.vel[k + 1] = this.vel[k + 1] * drag + (kind === KIND.DUST ? 0.6 : -GRAVITY) * dt;
        this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
        if (this.pos[k + 1] < this.floor[n] + this.scl[k + 1] / 2) {
          this.pos[k + 1] = this.floor[n] + this.scl[k + 1] / 2;
          this.vel[k + 1] *= -0.4; this.vel[k] *= 0.55; this.vel[k + 2] *= 0.55;
        }
        this.rot[k] += this.spin[k] * dt; this.rot[k + 1] += this.spin[k + 1] * dt; this.rot[k + 2] += this.spin[k + 2] * dt;
      }
      n++;
    }
    this.count = n;
    const fp = this.firstPerson(), eye = this.player.position, eyeY = eye.y + 1.62;
    for (let i = 0; i < n; i++) {
      const k = i * 3, t = this.age[i] / this.life[i], kind = this.kind[i];
      let s = 1;
      if (kind === KIND.SPARK) {
        col[0] = lerp(4.2, 2.2, t); col[1] = lerp(3.0, 0.45, t); col[2] = lerp(1.0, 0.06, t);
        s = 1 - t * t;
      } else if (kind === KIND.HEAT) {
        heatColor(t, col);
        s = t > 0.85 ? 1 - (t - 0.85) / 0.15 * 0.6 : 1;
      } else if (kind === KIND.DUST) {
        col[0] = this.tint[k]; col[1] = this.tint[k + 1]; col[2] = this.tint[k + 2];
        s = (0.5 + 0.5 * Math.min(1, t * 6)) * (1 + t * 0.8) * (t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1);
      } else {
        col[0] = col[1] = col[2] = 3 * (1 - t);
        s = 1 + t * 2;
      }
      if (kind === KIND.HEAT && fp && this.pos[k + 1] > eyeY - 0.45 && this.pos[k + 1] < eyeY + 4
        && Math.abs(this.pos[k] - eye.x) < 1.2 && Math.abs(this.pos[k + 2] - eye.z) < 1.2) s = 0;
      P.set(this.pos[k], this.pos[k + 1], this.pos[k + 2]);
      q.setFromEuler(eu.set(this.rot[k], this.rot[k + 1], this.rot[k + 2]));
      S.set(this.scl[k] * s, this.scl[k + 1] * (kind === KIND.HEAT ? Math.min(1, s * 1e3) : s), this.scl[k + 2] * s);
      m.compose(P, q, S);
      this.mesh.setMatrixAt(i, m);
      colors[k] = col[0]; colors[k + 1] = col[1]; colors[k + 2] = col[2];
    }
    this.mesh.count = n;
    if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }

    // Souffle.
    let w = 0;
    const wc = this.wind.instanceColor.array;
    q.identity();
    for (let i = 0; i < this.wcount; i++) {
      this.wage[i] += dt;
      if (this.wage[i] >= this.wlife[i]) continue;
      if (i !== w) {
        this.wpos[w * 3] = this.wpos[i * 3]; this.wpos[w * 3 + 1] = this.wpos[i * 3 + 1]; this.wpos[w * 3 + 2] = this.wpos[i * 3 + 2];
        this.wlen[w] = this.wlen[i]; this.wage[w] = this.wage[i]; this.wlife[w] = this.wlife[i];
      }
      const t = this.wage[w] / this.wlife[w];
      const a = Math.sin(t * Math.PI) * 0.55;
      P.set(this.wpos[w * 3], this.wpos[w * 3 + 1], this.wpos[w * 3 + 2]);
      S.set(0.025, this.wlen[w], 0.025);
      m.compose(P, q, S);
      this.wind.setMatrixAt(w, m);
      wc[w * 3] = a * 0.85; wc[w * 3 + 1] = a * 0.92; wc[w * 3 + 2] = a;
      w++;
    }
    this.wcount = w;
    this.wind.count = w;
    if (w) { this.wind.instanceMatrix.needsUpdate = true; this.wind.instanceColor.needsUpdate = true; }
  }

  clear() {
    this.count = 0; this.mesh.count = 0; this.wcount = 0; this.wind.count = 0;
    for (const f of this.frames) { f.g.removeFromParent(); f.mat.dispose(); }
    this.frames.length = 0;
  }

  dispose() {
    this.clear();
    this.off.forEach((fn) => fn());
    this.group.removeFromParent();
  }
}
