// Petits effets visuels des créatures : cœurs (élevage, apprivoisement), fumée, éclair d'explosion.
// Des sprites en pixels dessinés par code ; rien n'est créé sans scène (tests).
import * as THREE from 'three';

const SHAPES = {
  heart: { color: [232, 48, 72], light: [255, 150, 160], rows: ['.##.##.', '#+###+#', '#######', '#######', '.#####.', '..###..', '...#...'] },
  smoke: { color: [150, 150, 150], light: [205, 205, 205], rows: ['..###..', '.#+++#.', '#++++##', '#+++###', '#######', '.#####.', '..###..'] },
  spark: { color: [255, 190, 60], light: [255, 245, 190], rows: ['...#...', '..#+#..', '.#+++#.', '#+++++#', '.#+++#.', '..#+#..', '...#...'] },
  paper: { color: [236, 232, 218], light: [255, 255, 250], rows: ['.......', '..##+..', '.#++##.', '.#+###.', '.###+#.', '..###..', '.......'] },
  note: { color: [70, 70, 78], light: [120, 120, 130], rows: ['.......', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '.......'] },
};
const MAX_PARTICLES = 160;
const textures = new Map();

function texture(kind) {
  let tex = textures.get(kind);
  if (tex) return tex;
  const s = SHAPES[kind], n = s.rows.length;
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const ch = s.rows[j][i];
      if (ch === '.') continue;
      const c = ch === '+' ? s.light : s.color;
      const k = ((n - 1 - j) * n + i) * 4;
      data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = 255;
    }
  }
  tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  textures.set(kind, tex);
  return tex;
}

const FLASH_GEO = new THREE.SphereGeometry(1, 12, 8);

export class Effects {
  constructor(parent) {
    this.group = new THREE.Group();
    this.group.name = 'effets-entites';
    parent.add(this.group);
    this.particles = [];
    this.flashes = [];
  }

  /** Lance `n` particules d'un type ('heart', 'smoke', 'spark', 'note', 'paper') autour d'un point. */
  spawn(kind, x, y, z, n = 1, { spread = 0.35, speed = 1, life = 1.1, size = 0.28 } = {}) {
    for (let i = 0; i < n && this.particles.length < MAX_PARTICLES; i++) {
      const mat = new THREE.SpriteMaterial({ map: texture(kind), transparent: true, depthWrite: false, fog: false });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(x + (Math.random() - 0.5) * 2 * spread, y + (Math.random() - 0.5) * spread, z + (Math.random() - 0.5) * 2 * spread);
      const k = size * (0.8 + Math.random() * 0.5);
      sprite.scale.set(k, k, k);
      this.group.add(sprite);
      const a = Math.random() * Math.PI * 2, out = kind === 'heart' ? 0.15 : 0.6;
      this.particles.push({
        sprite, life: life * (0.7 + Math.random() * 0.6), age: 0, size: k, grow: kind === 'smoke' ? 1.2 : 0,
        vx: Math.cos(a) * out * speed, vy: (kind === 'spark' ? 0.2 : 0.7) * speed * (0.6 + Math.random() * 0.8), vz: Math.sin(a) * out * speed,
      });
    }
  }

  /** Éclair, fumée et étincelles d'une explosion de puissance `power`. */
  explosion(x, y, z, power) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(FLASH_GEO, mat);
    mesh.position.set(x, y, z);
    this.group.add(mesh);
    this.flashes.push({ mesh, age: 0, life: 0.4, radius: power * 1.25 });
    this.spawn('smoke', x, y, z, 26, { spread: power * 0.7, speed: 2.2, life: 1.6, size: 0.9 });
    this.spawn('spark', x, y, z, 14, { spread: power * 0.5, speed: 5, life: 0.6, size: 0.4 });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        p.sprite.removeFromParent();
        p.sprite.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.age / p.life;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      p.vx *= 1 - Math.min(1, dt * 2); p.vz *= 1 - Math.min(1, dt * 2);
      const k = p.size * (1 + p.grow * t);
      p.sprite.scale.set(k, k, k);
      p.sprite.material.opacity = t > 0.6 ? (1 - t) / 0.4 : 1;
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.age += dt;
      const t = f.age / f.life;
      if (t >= 1) {
        f.mesh.removeFromParent();
        f.mesh.material.dispose();
        this.flashes.splice(i, 1);
        continue;
      }
      f.mesh.scale.setScalar(f.radius * (0.3 + 0.7 * Math.sqrt(t)));
      f.mesh.material.opacity = 0.95 * (1 - t) * (1 - t);
    }
  }

  clear() {
    for (const p of this.particles) { p.sprite.removeFromParent(); p.sprite.material.dispose(); }
    for (const f of this.flashes) { f.mesh.removeFromParent(); f.mesh.material.dispose(); }
    this.particles.length = 0;
    this.flashes.length = 0;
  }
}
