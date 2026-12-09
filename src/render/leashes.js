// Laisses : une corde faite de petits cubes tressés (deux teintes en alternance) qui pend en chaînette
// entre la main du joueur (ou le nœud d'une barrière) et le cou de l'animal ; elle se tend en ligne droite
// quand l'animal est tiré. Un nœud carré entoure le piquet de barrière.
import * as THREE from 'three';
import { collarPoint, holderPoint, LEASH_SLACK } from '../gameplay/attelage.js';

const MAX_CUBES = 900;
const CUBE = 0.055;
const ROPE_A = new THREE.Color(0xc8a878);
const ROPE_B = new THREE.Color(0x8e6c44);
const KNOT = new THREE.Color(0xa8865a);

/** Points d'une corde pendante entre a et b (flèche selon le mou restant). */
export function ropePoints(a, b, slack = LEASH_SLACK) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const d = Math.hypot(dx, dy, dz);
  const sag = Math.max(0.03, (slack + 0.6 - d) * 0.3);
  const n = Math.max(2, Math.min(90, Math.ceil(d / (CUBE * 1.15))));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push({ x: a.x + dx * t, y: a.y + dy * t - Math.sin(Math.PI * t) * sag, z: a.z + dz * t });
  }
  return out;
}

export class LeashRenderer {
  constructor(scene, entities, player) {
    this.entities = entities;
    this.player = player;
    const geo = new THREE.BoxGeometry(CUBE, CUBE, CUBE);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, mat, MAX_CUBES);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CUBES * 3), 3);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.e = new THREE.Euler();
    this.v = new THREE.Vector3();
    this.s = new THREE.Vector3(1, 1, 1);
  }

  put(i, x, y, z, color, scale = 1, spin = 0) {
    this.e.set(spin * 0.7, spin, 0);
    this.q.setFromEuler(this.e);
    this.v.set(x, y, z);
    this.s.setScalar(scale);
    this.m.compose(this.v, this.q, this.s);
    this.mesh.setMatrixAt(i, this.m);
    this.mesh.setColorAt(i, color);
  }

  update() {
    let i = 0;
    const knots = new Set();
    for (const mob of this.entities.mobs) {
      if (!mob.leash || !mob.alive || !mob.model) continue;
      const a = holderPoint(mob.leash, this.player);
      if (!a) continue;
      // Le cou suit la position affichée (lissée) de l'animal.
      const g = mob.model.group.position, c = collarPoint(mob);
      const b = { x: c.x + (g.x - mob.position.x), y: c.y + (g.y - mob.position.y), z: c.z + (g.z - mob.position.z) };
      const pts = ropePoints(a, b);
      for (let k = 0; k < pts.length && i < MAX_CUBES; k++) {
        const p = pts[k];
        this.put(i++, p.x, p.y, p.z, k % 2 ? ROPE_B : ROPE_A, 1, k * 0.6);
      }
      // Collier : quatre cubes autour du cou.
      for (let k = 0; k < 4 && i < MAX_CUBES; k++) {
        const ang = mob.yaw + k * Math.PI / 2;
        this.put(i++, b.x + Math.sin(ang) * 0.08, b.y, b.z + Math.cos(ang) * 0.08, ROPE_B, 1.3);
      }
      if (!mob.leash.player && !mob.leash.mob) knots.add(`${mob.leash.x},${mob.leash.y},${mob.leash.z}`);
    }
    // Nœud sur le piquet : un anneau de cubes.
    for (const key of knots) {
      const [x, y, z] = key.split(',').map(Number);
      for (let k = 0; k < 8 && i < MAX_CUBES; k++) {
        const ang = k * Math.PI / 4;
        this.put(i++, x + 0.5 + Math.cos(ang) * 0.17, y + 0.7, z + 0.5 + Math.sin(ang) * 0.17, k % 2 ? KNOT : ROPE_B, 1.6);
      }
    }
    this.mesh.count = i;
    if (i) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.mesh.instanceColor.needsUpdate = true;
    }
  }
}
