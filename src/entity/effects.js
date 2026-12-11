// Petits effets visuels des créatures : cœurs (élevage, apprivoisement), fumée, éclair d'explosion.
// Des sprites en pixels dessinés par code ; rien n'est créé sans scène (tests).
import * as THREE from 'three';
import { ExplosionFX } from '../render/explosionFX.js';

const SHAPES = {
  heart: { color: [232, 48, 72], light: [255, 150, 160], rows: ['.##.##.', '#+###+#', '#######', '#######', '.#####.', '..###..', '...#...'] },
  smoke: { color: [150, 150, 150], light: [205, 205, 205], rows: ['..###..', '.#+++#.', '#++++##', '#+++###', '#######', '.#####.', '..###..'] },
  spark: { color: [255, 190, 60], light: [255, 245, 190], rows: ['...#...', '..#+#..', '.#+++#.', '#+++++#', '.#+++#.', '..#+#..', '...#...'] },
  paper: { color: [236, 232, 218], light: [255, 255, 250], rows: ['.......', '..##+..', '.#++##.', '.#+###.', '.###+#.', '..###..', '.......'] },
  note: { color: [70, 70, 78], light: [120, 120, 130], rows: ['.......', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '.......'] },
  // Ιωάννα : larme (nuage en pleurs), croche (Grande Diva), étoile rose (bulles, fins de combat).
  larme: { color: [90, 160, 230], light: [200, 235, 255], rows: ['...#...', '...#...', '..#+#..', '..#+#..', '.#++##.', '.#+###.', '..###..'] },
  croche: { color: [190, 140, 255], light: [255, 240, 255], rows: ['...##..', '...#+#.', '...#..#', '...#...', '.###...', '#++#...', '.##....'] },
  erase: { color: [120, 170, 235], light: [235, 248, 255], rows: ['.......', '.#.#.#.', '..+++..', '.#+#+#.', '..+++..', '.#.#.#.', '.......'] },
  // Άβυσσος : bulle (jets du Léviathan, souffle du colosse endormi).
  bulle: { color: [120, 200, 230], light: [235, 252, 255], rows: ['.......', '..###..', '.#+..#.', '.#+...#', '.#....#', '..#..#.', '...##..'] },
  etoile: { color: [255, 130, 200], light: [255, 240, 250], rows: ['...#...', '...#...', '..#+#..', '##+++##', '..#+#..', '...#...', '...#...'] },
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

export class Effects {
  constructor(parent) {
    this.group = new THREE.Group();
    this.group.name = 'effets-entites';
    parent.add(this.group);
    this.particles = [];
    this.blast = new ExplosionFX(this.group);
    this.lastDt = 1 / 60;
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

  /**
   * Explosion de puissance `power` en voxels (render/explosionFX.js) ; `ground` : hauteur du sol ;
   * `style` : dessin propre à l'explosif (entity/explosives.js, champ fx).
   */
  explosion(x, y, z, power, ground, style) {
    this.blast.explode(x, y, z, power, ground ?? y - 1, style);
  }

  /** Bip de la charge de plastic ou éclat du gyrophare de la bombe (petit éclair rouge). */
  beep(x, y, z, siren = false) {
    this.blast.beep(x, y, z, siren);
  }

  /** Étincelles de la mèche d'une dynamite allumée. */
  fuseSparks(x, y, z, left) {
    this.blast.fuseSparks(x, y, z, left, this.lastDt);
  }

  update(dt) {
    this.lastDt = Math.min(0.1, dt);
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
    this.blast.update(dt);
    // Secousse des grosses explosions : la caméra (déjà placée pour l'image) tremble autour de sa place.
    const k = this.blast.shake, cam = globalThis.blokara?.camera;
    if (k > 0.01 && cam) {
      const a = Math.min(1.2, k) * k;
      cam.position.x += (Math.random() * 2 - 1) * 0.22 * a;
      cam.position.y += (Math.random() * 2 - 1) * 0.22 * a;
      cam.position.z += (Math.random() * 2 - 1) * 0.22 * a;
    }
  }

  clear() {
    for (const p of this.particles) { p.sprite.removeFromParent(); p.sprite.material.dispose(); }
    this.particles.length = 0;
    this.blast.clear();
  }
}
