// Boîtes à clapet qui s'ouvrent vues de l'extérieur.
//
// À l'ouverture (container:open), le bloc passe à l'état `ouvert` (le maillage du terrain ne garde que la
// coque basse et sa cavité nacrée) et un couvercle en pixels prend le relais : il se soulève d'un
// demi-bloc en tournant de trois quarts de tour, comme une coquille qui se dévisse, avec un petit
// rebond. Une bouffée de carrés de la couleur de la boîte s'échappe du joint, puis des éclats de nacre
// montent de la cavité tant qu'elle reste ouverte. À la fermeture, le couvercle redescend en se
// revissant, claque, et un anneau de poussière carrée court autour du joint ; le bloc redevient plein.
import * as THREE from 'three';
import { BLOCK_DEFS, withState } from '../world/blocks.js';
import { shellPixel } from '../items/icons.js';
import { SHAPE, FLAG } from './particles.js';

export const OPEN_TIME = 0.5;
export const CLOSE_TIME = 0.38;
const LIFT = 0.5;
const TWIST = Math.PI * 1.5;

const isBox = (num) => BLOCK_DEFS[num]?.model === 'shellbox';
const rnd = (a, b) => a + Math.random() * (b - a);
const easeOutBack = (t) => { const c = 1.6; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const easeIn = (t) => t * t;

function tex(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [col, k] = fn(x, h - 1 - y);
      g.fillStyle = `rgb(${Math.round(Math.min(1, col[0] * k) * 255)},${Math.round(Math.min(1, col[1] * k) * 255)},${Math.round(Math.min(1, col[2] * k) * 255)})`;
      g.fillRect(x, y, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  // Comme les couleurs de sommet du terrain : valeurs prises telles quelles (pas de décodage sRGB).
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export class ShellBoxes {
  /** @param opts { scene, world: () => World, particles, events } */
  constructor({ scene, world, particles = null, events = null }) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.events = events;
    this.rigs = new Map();
    this.geo = new THREE.BoxGeometry(1, 0.25, 1);
    this.materials = new Map();               // clé du bloc → matériaux du couvercle
  }

  lidMaterials(def) {
    let m = this.materials.get(def.key);
    if (m) return m;
    const side = tex(16, 4, (x, y) => shellPixel(2, x, y + 12, def.side));
    const top = tex(16, 16, (x, y) => shellPixel(0, x, y, def.top));
    const under = tex(16, 16, (x, y) => (x < 1 || y < 1 || x > 14 || y > 14 ? [def.bottom, 1] : [[0.18, 0.12, 0.22], 0.9 + 0.1 * ((x * 7 + y * 3) % 5) / 5]));
    const mk = (map) => new THREE.MeshBasicMaterial({ map });
    // Ordre des faces de BoxGeometry : +x, -x, +y, -y, +z, -z.
    m = [mk(side), mk(side), mk(top), mk(under), mk(side), mk(side)];
    this.materials.set(def.key, m);
    return m;
  }

  open({ x, y, z, num, world }) {
    if (!isBox(num)) return;
    const w = world ?? this.world();
    const k = `${x},${y},${z}`;
    let rig = this.rigs.get(k);
    const def = BLOCK_DEFS[num];
    if (!rig) {
      const mesh = new THREE.Mesh(this.geo, this.lidMaterials(def));
      mesh.position.set(x + 0.5, y + 0.875, z + 0.5);
      this.scene.add(mesh);
      rig = { x, y, z, mesh, t: 0, phase: 'open', key: def.key, world: w, color: new THREE.Color(...def.side), from: 0 };
      this.rigs.set(k, rig);
    } else {
      rig.from = rig.lift ?? 0;
      rig.phase = 'open';
      rig.t = 0;
    }
    const n = w.getBlock(x, y, z);
    if (isBox(n) && !BLOCK_DEFS[n].state.ouvert) w.setBlock(x, y, z, withState(n, { ouvert: true }));
    this.events?.emit('clapet:open', { x: x + 0.5, y: y + 0.8, z: z + 0.5 });
    this.puff(rig, 16, 1.6);
  }

  close() {
    for (const rig of this.rigs.values()) {
      if (rig.phase !== 'open' && rig.phase !== 'held') continue;
      rig.phase = 'close';
      rig.t = 0;
      rig.from = rig.lift ?? LIFT;
    }
  }

  /** Carrés de la couleur de la boîte qui fusent du joint du couvercle. */
  puff(rig, n, speed) {
    const p = this.particles;
    if (!p) return;
    const L = p.lightAt?.(rig.x + 0.5, rig.y + 1, rig.z + 0.5) ?? 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2);
      const c = rig.color;
      const pearl = Math.random() < 0.3;
      p.pool.spawn(rig.x + 0.5 + Math.cos(a) * 0.5, rig.y + 0.76, rig.z + 0.5 + Math.sin(a) * 0.5, Math.cos(a) * speed * rnd(0.4, 1), rnd(0.2, 1.1), Math.sin(a) * speed * rnd(0.4, 1),
        rnd(0.4, 0.8), rnd(0.05, 0.09), (pearl ? 0.86 : c.r) * L, (pearl ? 0.82 : c.g) * L, (pearl ? 0.95 : c.b) * L, 0.95, SHAPE.SQUARE, 2.5, 2.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    for (const [k, rig] of this.rigs) {
      const w = rig.world;
      const n = w.getBlock(rig.x, rig.y, rig.z);
      if (!isBox(n)) { this.drop(k, rig); continue; }                   // cassée pendant l'ouverture
      rig.t += dt;
      let lift, turn, wobble = 0;
      if (rig.phase === 'open') {
        const t = Math.min(1, rig.t / OPEN_TIME);
        const e = easeOutBack(t);
        lift = rig.from + (LIFT - rig.from) * e;
        turn = TWIST * Math.min(1, e);
        wobble = Math.sin(rig.t * 22) * 0.06 * (1 - t);
        if (t >= 1) rig.phase = 'held';
      } else if (rig.phase === 'held') {
        lift = LIFT + Math.sin(rig.t * 2.2) * 0.012;                   // la coquille « respire »
        turn = TWIST;
        if (this.particles && Math.random() < dt * 5) {
          const L = this.particles.lightAt?.(rig.x + 0.5, rig.y + 1, rig.z + 0.5) ?? 1;
          this.particles.pool.spawn(rig.x + 0.5 + rnd(-0.32, 0.32), rig.y + 0.78, rig.z + 0.5 + rnd(-0.32, 0.32), 0, rnd(0.25, 0.6), 0,
            rnd(0.6, 1.1), rnd(0.03, 0.05), 0.88 * L + 0.1, 0.8 * L + 0.1, 0.98 * L + 0.1, 0.9, SHAPE.SQUARE, -0.1, 0.4, FLAG.FADE | FLAG.SHRINK);
        }
      } else {
        const t = Math.min(1, rig.t / CLOSE_TIME);
        const e = easeIn(t);
        lift = rig.from * (1 - e);
        turn = TWIST * (1 - e);
        if (t >= 1) {
          // Claquement : le bloc redevient plein, anneau de poussière autour du joint.
          if (BLOCK_DEFS[n].state.ouvert) w.setBlock(rig.x, rig.y, rig.z, withState(n, { ouvert: false }));
          this.events?.emit('clapet:close', { x: rig.x + 0.5, y: rig.y + 0.8, z: rig.z + 0.5 });
          this.puff(rig, 20, 2.4);
          this.drop(k, rig);
          continue;
        }
      }
      rig.lift = lift;
      const L = this.particles?.lightAt?.(rig.x + 0.5, rig.y + 1.2, rig.z + 0.5) ?? 1;
      for (const m of rig.mesh.material) m.color.setScalar(Math.max(0.2, L) * 0.76); // même luminosité que la coque du terrain
      rig.mesh.position.set(rig.x + 0.5, rig.y + 0.875 + lift, rig.z + 0.5);
      rig.mesh.rotation.set(wobble, turn, -wobble * 0.6);
    }
  }

  drop(k, rig) {
    rig.mesh.removeFromParent();
    this.rigs.delete(k);
  }

  /** Objets à préchauffer : un couvercle. */
  warmObjects() {
    const def = BLOCK_DEFS.find((d) => d?.model === 'shellbox');
    const g = new THREE.Group();
    if (def) g.add(new THREE.Mesh(this.geo, this.lidMaterials(def)));
    return g;
  }
}

export function bindShellBoxes(events, boxes) {
  const offs = [
    events.on('container:open', (e) => boxes.open(e)),
    events.on('container:close', () => boxes.close()),
  ];
  return () => offs.forEach((f) => f());
}
