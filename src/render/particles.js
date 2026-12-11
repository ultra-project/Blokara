// Particules : éclats de bloc, miettes de minage, poussière, bulles, éclaboussures, fumée et
// étincelles des torches, cœurs, fumée d'explosion, dégâts et mort des créatures.
//
// Tout tient dans un seul THREE.Points (un seul appel de dessin) alimenté par un pool de taille
// fixe : des tableaux typés alloués une fois, les particules vivantes tassées au début, aucune
// allocation par image. Quand le pool est plein, les plus anciennes sont recyclées.
import * as THREE from 'three';
import { BLOCK_DEFS, BASES } from '../world/blocks.js';
import { getItem } from '../items/items.js';

/**
 * Dessin du point : carré (éclat), rond flou (fumée), cœur, bulle, lueur (étincelle), rune.
 * Rune : glyphe pixelisé de 5×5 cases ; la partie décimale de la forme choisit le glyphe (voir rune()).
 * Bulle carrée : bulle en pixel art (cadre de 8×8 cases aux coins coupés, reflet en haut à gauche).
 * Âme : visage d'âme en pixel art (deux yeux et une bouche creusés dans un carré pâle qui luit).
 */
export const SHAPE = { SQUARE: 0, SOFT: 1, HEART: 2, BUBBLE: 3, GLOW: 4, RUNE: 5, CUBE_BUBBLE: 6, SOUL: 7 };

/** Forme « rune » avec le glyphe n (0..63, tiré au hasard si absent). */
export function rune(n = Math.floor(Math.random() * 64)) {
  return SHAPE.RUNE + (n & 63) / 64 + 1 / 256;
}
/** Comportements : rebondit sur le sol, n'existe que dans l'eau, s'efface en fin de vie, rétrécit. */
export const FLAG = { COLLIDE: 1, WATER_ONLY: 2, FADE: 4, SHRINK: 8 };

export const DEFAULT_CAPACITY = 3000;

/**
 * Pool de particules, sans dépendance au rendu (testé dans tests/audio.test.js).
 * `position`, `color` et `info` sont directement les tampons envoyés au GPU.
 */
export class ParticlePool {
  constructor(capacity = DEFAULT_CAPACITY) {
    this.capacity = capacity;
    this.count = 0;       // particules vivantes : indices 0 .. count-1
    this.cursor = 0;      // prochaine particule recyclée quand le pool est plein
    this.spawned = 0;
    this.recycled = 0;
    this.density = 1;     // part des particules gardées (qualité graphique, render/Quality.js)
    this.position = new Float32Array(capacity * 3);
    this.color = new Float32Array(capacity * 4);
    this.info = new Float32Array(capacity * 2); // (taille en blocs, forme)
    this.velocity = new Float32Array(capacity * 3);
    this.life = new Float32Array(capacity);
    this.maxLife = new Float32Array(capacity);
    this.size = new Float32Array(capacity);
    this.grow = new Float32Array(capacity);
    this.alpha = new Float32Array(capacity);
    this.gravity = new Float32Array(capacity);
    this.drag = new Float32Array(capacity);
    this.flags = new Uint8Array(capacity);
    this.spin = new Float32Array(capacity); // rad/s : la vitesse horizontale tourne (trajectoire en hélice)
    /** (x, y, z) → vrai si ce point est dans l'eau ; fourni par le système (bulles). */
    this.inWater = null;
  }

  /**
   * Fait naître une particule ; retourne son indice. Pool plein : la plus ancienne place du
   * tour est écrasée (le nombre de particules ne dépasse jamais la capacité).
   */
  spawn(x, y, z, vx, vy, vz, life, size, r, g, b, alpha = 1, shape = 0, gravity = 0, drag = 0, flags = 0, grow = 0, spin = 0) {
    if (this.density < 1 && Math.random() >= this.density) return -1;
    let i;
    if (this.count < this.capacity) i = this.count++;
    else { i = this.cursor; this.cursor = (this.cursor + 1) % this.capacity; this.recycled++; }
    this.spawned++;
    const p = i * 3, c = i * 4;
    this.position[p] = x; this.position[p + 1] = y; this.position[p + 2] = z;
    this.velocity[p] = vx; this.velocity[p + 1] = vy; this.velocity[p + 2] = vz;
    this.color[c] = r; this.color[c + 1] = g; this.color[c + 2] = b; this.color[c + 3] = alpha;
    this.info[i * 2] = size; this.info[i * 2 + 1] = shape;
    this.life[i] = life; this.maxLife[i] = life;
    this.size[i] = size; this.grow[i] = grow; this.alpha[i] = alpha;
    this.gravity[i] = gravity; this.drag[i] = drag; this.flags[i] = flags; this.spin[i] = spin;
    return i;
  }

  /** Retire la particule i en mettant la dernière à sa place (le tableau reste tassé). */
  kill(i) {
    const j = --this.count;
    if (i === j) return;
    const p = i * 3, q = j * 3, c = i * 4, d = j * 4;
    const { position, velocity, color, info } = this;
    position[p] = position[q]; position[p + 1] = position[q + 1]; position[p + 2] = position[q + 2];
    velocity[p] = velocity[q]; velocity[p + 1] = velocity[q + 1]; velocity[p + 2] = velocity[q + 2];
    color[c] = color[d]; color[c + 1] = color[d + 1]; color[c + 2] = color[d + 2]; color[c + 3] = color[d + 3];
    info[i * 2] = info[j * 2]; info[i * 2 + 1] = info[j * 2 + 1];
    this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j];
    this.size[i] = this.size[j]; this.grow[i] = this.grow[j]; this.alpha[i] = this.alpha[j];
    this.gravity[i] = this.gravity[j]; this.drag[i] = this.drag[j]; this.flags[i] = this.flags[j];
    this.spin[i] = this.spin[j];
  }

  clear() {
    this.count = 0;
    this.cursor = 0;
  }

  /**
   * Avance la simulation. `world` (optionnel) : { isSolidAt(x, y, z) } pour les rebonds.
   */
  update(dt, world = null) {
    const { position, velocity, color, info, life, maxLife, size, grow, alpha, gravity, drag, flags, spin } = this;
    for (let i = this.count - 1; i >= 0; i--) {
      life[i] -= dt;
      if (life[i] <= 0) { this.kill(i); continue; }
      const p = i * 3;
      const f = flags[i];
      let vx = velocity[p], vy = velocity[p + 1] - gravity[i] * dt, vz = velocity[p + 2];
      if (spin[i] !== 0) {
        // Hélice : la vitesse horizontale tourne autour de la verticale (cercle de rayon |v| / spin).
        const c = Math.cos(spin[i] * dt), s = Math.sin(spin[i] * dt);
        const rx = vx * c - vz * s;
        vz = vx * s + vz * c;
        vx = rx;
      }
      if (drag[i] > 0) {
        const k = Math.max(0, 1 - drag[i] * dt);
        vx *= k; vy *= k; vz *= k;
      }
      const x = position[p], y = position[p + 1], z = position[p + 2];
      let nx = x + vx * dt, ny = y + vy * dt, nz = z + vz * dt;
      if ((f & FLAG.COLLIDE) && world && world.isSolidAt(nx, ny, nz)) {
        if (!world.isSolidAt(nx, y, nz)) { // sol ou plafond
          ny = y;
          if (vy < 0) { vy = -vy * 0.25; vx *= 0.55; vz *= 0.55; if (vy < 0.6) vy = 0; } else vy = 0;
        } else { // mur
          nx = x; nz = z;
          vx = -vx * 0.3; vz = -vz * 0.3;
          if (world.isSolidAt(x, ny, z)) { ny = y; vy = vy < 0 ? -vy * 0.25 : 0; }
        }
      }
      if ((f & FLAG.WATER_ONLY) && this.inWater && !this.inWater(nx, ny, nz)) { this.kill(i); continue; }
      position[p] = nx; position[p + 1] = ny; position[p + 2] = nz;
      velocity[p] = vx; velocity[p + 1] = vy; velocity[p + 2] = vz;
      const u = life[i] / maxLife[i]; // 1 à la naissance, 0 à la mort
      color[i * 4 + 3] = (f & FLAG.FADE) ? alpha[i] * Math.min(1, u * 2.5) : alpha[i];
      let s = size[i] * (1 + grow[i] * (1 - u));
      if (f & FLAG.SHRINK) s *= Math.min(1, u * 3);
      info[i * 2] = s;
    }
  }
}

const VERTEX = /* glsl */ `
  attribute vec4 pColor;
  attribute vec2 pInfo;
  uniform float uScale;
  varying vec4 vColor;
  varying float vShape;
  #include <fog_pars_vertex>
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(pInfo.x * uScale / max(0.05, -mvPosition.z), 1.0, 256.0);
    vColor = pColor;
    vShape = pInfo.y;
    #include <fog_vertex>
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec4 vColor;
  varying float vShape;
  #include <fog_pars_fragment>
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    vec3 rgb = vColor.rgb;
    float a = vColor.a;
    if (vShape < 0.5) {
      // Éclat carré, bord légèrement assombri pour le relief.
      rgb *= 1.0 - 0.18 * step(0.6, max(abs(p.x), abs(p.y)));
    } else if (vShape < 1.5) {
      a *= smoothstep(1.0, 0.25, length(p)); // fumée : rond flou
    } else if (vShape < 2.5) {
      // Cœur : courbe implicite (x² + y² − 1)³ − x² y³ < 0.
      vec2 h = vec2(p.x * 1.25, -p.y * 1.25 + 0.25);
      // (pow() n'est pas défini en GLSL pour une base négative, c'est-à-dire à l'intérieur du cœur.)
      float q = h.x * h.x + h.y * h.y - 1.0;
      float v = q * q * q - h.x * h.x * h.y * h.y * h.y;
      if (v > 0.0) discard;
      rgb *= 0.8 + 0.4 * smoothstep(0.6, -0.4, p.y + p.x);
    } else if (vShape < 3.5) {
      // Bulle : anneau clair et reflet.
      float d = length(p);
      float ring = smoothstep(1.0, 0.86, d) * (0.25 + 0.75 * smoothstep(0.5, 0.82, d));
      float shine = smoothstep(0.3, 0.0, length(p - vec2(-0.35, -0.35)));
      a *= max(ring, shine);
    } else if (vShape < 4.5) {
      float d = max(0.0, 1.0 - length(p)); // lueur : cœur très clair qui déclenche le bloom
      a *= d;
      rgb *= 1.0 + 2.0 * d * d;
    } else if (vShape > 5.995) {
      // Bulle carrée (6) et âme (7) : pixel art sur une grille de 8×8 cases.
      vec2 c = floor(gl_PointCoord * 8.0);
      vec2 m = min(c, 7.0 - c);                 // distance au bord, en cases
      float edge = min(m.x, m.y);
      float corner = step(m.x + m.y, 0.5);      // coins coupés : la bulle reste ronde… en carré
      if (corner > 0.5) discard;
      if (vShape < 6.5) {
        float rim = clamp(step(edge, 0.5) + step(m.x + m.y, 2.5) * step(edge, 1.5), 0.0, 1.0); // cadre et coins intérieurs
        float shine = step(abs(c.x - 2.0) + abs(c.y - 2.0), 0.5) + step(abs(c.x - 3.0) + abs(c.y - 2.0), 0.5)
                    + step(abs(c.x - 2.0) + abs(c.y - 3.0), 0.5);
        float glint = step(abs(c.x - 5.0) + abs(c.y - 5.0), 0.5);
        a *= clamp(rim * 0.85 + shine + glint * 0.5 + 0.12, 0.0, 1.0);
        rgb *= 1.0 + 0.6 * clamp(shine + glint, 0.0, 1.0) - 0.15 * rim;
      } else {
        // Âme : carré pâle qui luit, yeux et bouche sombres, halo plus clair au bord.
        float eyes = step(abs(c.y - 3.0), 0.5) * (step(abs(c.x - 2.0), 0.5) + step(abs(c.x - 5.0), 0.5));
        float mouth = step(abs(c.y - 5.0), 0.5) * step(abs(c.x - 3.5), 1.0);
        float hollow = clamp(eyes + mouth, 0.0, 1.0);
        rgb = mix(rgb * (1.2 + 0.6 * step(edge, 0.5)), rgb * 0.12, hollow);
        a *= mix(0.55 + 0.45 * step(0.5, edge), 0.95, hollow);
      }
    } else {
      // Rune : glyphe de 5×5 cases, symétrique (moitié gauche miroir de la droite), toujours relié par
      // un trait central ; halo pâle autour des cases allumées pour la lueur magique.
      float g = floor(fract(vShape) * 64.0);
      vec2 q = gl_PointCoord * 7.0 - 1.0;      // cases 0..4 au centre, marge d'une case
      vec2 c = floor(q);
      float on = 0.0;
      if (c.x >= 0.0 && c.x <= 4.0 && c.y >= 0.0 && c.y <= 4.0) {
        float mx = min(c.x, 4.0 - c.x);         // symétrie gauche / droite
        float h = fract(sin(dot(vec2(mx, c.y) + g * vec2(3.17, 7.31), vec2(12.9898, 78.233))) * 43758.5453);
        on = mx == 2.0 ? step(0.25, h) : step(0.55, h);
        if (mx == 2.0 && (c.y == 0.0 || c.y == 4.0)) on = 1.0;
      }
      vec2 e = abs(fract(q) - 0.5);
      float core = on * step(max(e.x, e.y), 0.46);
      float halo = smoothstep(1.0, 0.1, length(p)) * 0.22;
      a *= max(core, halo);
      rgb *= mix(0.9, 1.0 + 1.6 * core, core);
    }
    if (a < 0.02) discard;
    gl_FragColor = vec4(rgb, a);
    #include <fog_fragment>
  }
`;

const rnd = (a, b) => a + Math.random() * (b - a);
const GRAVITY = 20;

export class ParticleSystem {
  /**
   * @param scene  scène Three.js (peut être null : simulation seule)
   * @param world  { isSolidAt, getBlock, getSkyLight, getBlockLight }
   * @param cycle  { daylight } pour assombrir les éclats la nuit
   */
  constructor({ scene = null, world = null, cycle = null, capacity = DEFAULT_CAPACITY } = {}) {
    this.world = world;
    this.cycle = cycle;
    this.pool = new ParticlePool(capacity);
    this.enabled = true;
    this.pool.inWater = (x, y, z) => {
      if (!world?.getBlock) return false;
      const def = BLOCK_DEFS[world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z))];
      return def !== undefined && def.layer === 'liquid';
    };

    const geometry = new THREE.BufferGeometry();
    this.attributes = {
      position: new THREE.BufferAttribute(this.pool.position, 3),
      pColor: new THREE.BufferAttribute(this.pool.color, 4),
      pInfo: new THREE.BufferAttribute(this.pool.info, 2),
    };
    for (const [name, attribute] of Object.entries(this.attributes)) {
      attribute.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(name, attribute);
    }
    geometry.setDrawRange(0, 0);
    this.material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uScale: { value: 500 } }]),
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false; // les particules sont partout autour du joueur
    this.points.renderOrder = 10;      // après l'eau et les nuages
    this.points.name = 'particules';
    const size = new THREE.Vector2();
    this.points.onBeforeRender = (renderer, _scene, camera) => {
      // Taille à l'écran : un point de 1 bloc à 1 bloc de distance occupe uScale pixels.
      const target = renderer.getRenderTarget();
      const height = target ? target.height : renderer.getDrawingBufferSize(size).y;
      this.material.uniforms.uScale.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    };
    scene?.add(this.points);

    // Accumulateurs des émetteurs continus (torches, bulles, lave, feux, fourneaux).
    this.acc = { bubbles: 0, lava: 0, pops: 0 };
    this.frame = 0;
  }

  get count() { return this.pool.count; }

  /** Luminosité (0..1) à un endroit : lumière du ciel selon l'heure, ou lumière des blocs. */
  lightAt(x, y, z) {
    const w = this.world;
    if (!w?.getSkyLight) return 1;
    const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    const day = this.cycle ? 0.22 + 0.78 * this.cycle.daylight : 1;
    const l = Math.max((w.getSkyLight(bx, by, bz) / 15) * day, w.getBlockLight(bx, by, bz) / 15);
    return 0.1 + 0.9 * l * Math.sqrt(l);
  }

  /** Un éclat aux couleurs du bloc `num` (dessus ou côté, avec une légère variation). */
  chip(num, x, y, z, vx, vy, vz, light, size, life, flags = FLAG.COLLIDE | FLAG.SHRINK) {
    const def = BLOCK_DEFS[num];
    if (!def) return;
    const c = Math.random() < 0.35 ? def.top : def.side;
    const k = light * rnd(0.78, 1.08);
    this.pool.spawn(x, y, z, vx, vy, vz, life, size, c[0] * k, c[1] * k, c[2] * k, 1, SHAPE.SQUARE, GRAVITY, 0.6, flags);
  }

  /** Casse d'un bloc : gerbe d'éclats partant de tout son volume. */
  blockBreak(x, y, z, num, count = 26) {
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < count; i++) {
      const ox = Math.random(), oy = Math.random(), oz = Math.random();
      this.chip(num, x + ox, y + oy, z + oz,
        (ox - 0.5) * 3 + rnd(-0.6, 0.6), (oy - 0.5) * 2 + rnd(1, 3), (oz - 0.5) * 3 + rnd(-0.6, 0.6),
        light, rnd(0.07, 0.15), rnd(0.5, 1.1));
    }
  }

  /** Coup de pioche : quelques miettes sur la face tournée vers (cx, cy, cz). */
  blockHit(x, y, z, num, cx, cy, cz, count = 4) {
    let dx = cx - (x + 0.5), dy = cy - (y + 0.5), dz = cz - (z + 0.5);
    const m = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) || 1;
    dx /= m; dy /= m; dz /= m; // point de la surface du cube en direction du joueur
    const light = this.lightAt(x + 0.5 + dx * 0.7, y + 0.5 + dy * 0.7, z + 0.5 + dz * 0.7);
    for (let i = 0; i < count; i++) {
      // Dispersion sur la face : seulement le long des axes qui ne sont pas la normale.
      const jx = Math.abs(dx) === 1 ? 0 : rnd(-0.3, 0.3), jy = Math.abs(dy) === 1 ? 0 : rnd(-0.3, 0.3), jz = Math.abs(dz) === 1 ? 0 : rnd(-0.3, 0.3);
      this.chip(num,
        x + 0.5 + Math.max(-0.5, Math.min(0.5, dx * 0.5 + jx)) + dx * 0.04,
        y + 0.5 + Math.max(-0.5, Math.min(0.5, dy * 0.5 + jy)) + dy * 0.04,
        z + 0.5 + Math.max(-0.5, Math.min(0.5, dz * 0.5 + jz)) + dz * 0.04,
        dx * rnd(0.3, 1.4) + rnd(-0.7, 0.7), dy * rnd(0.3, 1.2) + rnd(0.3, 1.8), dz * rnd(0.3, 1.4) + rnd(-0.7, 0.7),
        light, rnd(0.05, 0.1), rnd(0.3, 0.6));
    }
  }

  /** Poussière soulevée au sol (sprint, atterrissage), aux couleurs du bloc sous les pieds. */
  dust(x, y, z, num, count, spread = 1.2) {
    const light = this.lightAt(x, y + 0.2, z);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(0.3, spread);
      this.chip(num, x + Math.cos(a) * 0.25, y + 0.05, z + Math.sin(a) * 0.25,
        Math.cos(a) * s, rnd(0.6, 1.8), Math.sin(a) * s, light, rnd(0.05, 0.09), rnd(0.25, 0.5));
    }
  }

  /**
   * Sillage d'une barque : écume qui s'ouvre en V à l'étrave et s'étale derrière le tableau, gouttes
   * projetées par la proue quand elle va vite. `yaw` : cap (avant vers +Z à 0).
   */
  boatWake(x, y, z, yaw, speed) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw), k = Math.min(1, speed / 7);
    const light = this.lightAt(x, y + 0.5, z);
    const foam = (px, pz, vx, vz, life, size) => {
      const w = light * rnd(0.88, 1.02);
      this.pool.spawn(px, y + 0.02, pz, vx, 0, vz, life, size, 0.9 * w, 0.95 * w, 1.0 * w, 0.75, SHAPE.SQUARE, 0, 1.6, FLAG.FADE, 0.9);
    };
    for (const side of [1, -1]) {
      // Moustaches d'étrave : l'eau s'écarte des deux côtés de la proue.
      const bx = x + fx * 1.3 + fz * side * 0.25, bz = z + fz * 1.3 - fx * side * 0.25;
      if (Math.random() < 0.5 + k * 0.5) foam(bx, bz, fz * side * speed * 0.35 - fx * speed * 0.2, -fx * side * speed * 0.35 - fz * speed * 0.2, rnd(0.6, 1.1), rnd(0.07, 0.12));
      // Remous derrière le tableau.
      const sx = x - fx * 1.25 + fz * side * rnd(0, 0.45), sz = z - fz * 1.25 - fx * side * rnd(0, 0.45);
      foam(sx, sz, fz * side * 0.3 - fx * 0.4, -fx * side * 0.3 - fz * 0.4, rnd(1.0, 1.8), rnd(0.08, 0.15));
    }
    if (speed > 4.5 && Math.random() < k) {
      const s = rnd(0.4, 1.2) * (Math.random() < 0.5 ? 1 : -1);
      this.pool.spawn(x + fx * 1.35, y + 0.1, z + fz * 1.35, fz * s + fx * speed * 0.6, rnd(1.4, 2.6), -fx * s + fz * speed * 0.6,
        rnd(0.35, 0.6), rnd(0.04, 0.07), 0.7 * light, 0.85 * light, 1.0 * light, 0.85, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.SHRINK);
    }
  }

  /** Coup de rame : la pelle entre dans l'eau, petite gerbe et cercle d'écume. */
  oarSplash(x, y, z) {
    const light = this.lightAt(x, y + 0.5, z);
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(0.3, 1.1);
      this.pool.spawn(x, y + 0.05, z, Math.cos(a) * s, rnd(1.2, 2.6), Math.sin(a) * s, rnd(0.3, 0.55), rnd(0.035, 0.06),
        0.7 * light, 0.86 * light, 1.0 * light, 0.85, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.SHRINK);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.12, y + 0.02, z + Math.sin(a) * 0.12, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5,
        rnd(0.7, 1.1), rnd(0.06, 0.09), 0.9 * light, 0.95 * light, light, 0.7, SHAPE.SQUARE, 0, 1.5, FLAG.FADE, 0.8);
    }
  }

  /** Étincelles de roues (freinage, virage serré à grande vitesse, butée). */
  wheelSparks(x, y, z, n = 3) {
    for (let i = 0; i < n * 3; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(1, 3.5);
      this.spark(x + rnd(-0.35, 0.35), y, z + rnd(-0.35, 0.35), Math.cos(a) * s, rnd(0.8, 3), Math.sin(a) * s, rnd(0.2, 0.45), rnd(0.03, 0.06), 14);
    }
  }

  /** Véhicule cassé : éclats de planches (et de fer pour le wagonnet). */
  vehicleBreak(x, y, z, type, wood = 'chene') {
    const planks = BASES[`planches_${wood}`]?.first ?? BASES.planches_chene?.first;
    const iron = BASES.bloc_fer?.first;
    for (const [dx, dz] of [[0, -0.6], [0, 0.6], [0, 0]]) if (planks !== undefined) this.blockBreak(x - 0.5 + dx, y, z - 0.5 + dz, planks, 14);
    if (type === 'wagonnet' && iron !== undefined) this.blockBreak(x - 0.5, y, z - 0.5, iron, 14);
  }

  /** Éclaboussure : gouttes projetées en couronne et quelques bulles. */
  splash(x, y, z, count = 26) {
    const light = this.lightAt(x, y + 1, z);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(0.5, 2.4);
      const k = light * rnd(0.85, 1.1);
      this.pool.spawn(x + Math.cos(a) * 0.3, y + 0.1, z + Math.sin(a) * 0.3, Math.cos(a) * s, rnd(2, 5), Math.sin(a) * s,
        rnd(0.4, 0.8), rnd(0.05, 0.09), 0.62 * k, 0.8 * k, 1.0 * k, 0.85, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.SHRINK);
    }
    for (let i = 0; i < 8; i++) this.bubble(x + rnd(-0.4, 0.4), y - rnd(0.2, 1), z + rnd(-0.4, 0.4));
  }

  /** Bulle qui monte et disparaît en sortant de l'eau. */
  bubble(x, y, z) {
    this.pool.spawn(x, y, z, rnd(-0.1, 0.1), rnd(0.5, 1.1), rnd(-0.1, 0.1), rnd(1.2, 2.6), rnd(0.05, 0.11),
      0.85, 0.93, 1, 0.8, SHAPE.BUBBLE, 0, 0, FLAG.WATER_ONLY | FLAG.FADE);
  }

  /** Volute de fumée grise qui monte, grossit et s'efface. */
  smoke(x, y, z, shade = 0.3, size = 0.16, life = 1.3, spread = 0.1) {
    const s = shade * rnd(0.7, 1.2);
    this.pool.spawn(x, y, z, rnd(-spread, spread), rnd(0.3, 0.6), rnd(-spread, spread), life * rnd(0.8, 1.2), size,
      s, s, s, 0.55, SHAPE.SOFT, -0.3, 0.8, FLAG.FADE, 1.6);
  }

  /** Étincelle lumineuse (torche, lave, explosion). */
  spark(x, y, z, vx, vy, vz, life = 0.5, size = 0.07, gravity = 4) {
    this.pool.spawn(x, y, z, vx, vy, vz, life, size, 1.0, rnd(0.45, 0.75), 0.15, 1, SHAPE.GLOW, gravity, 0.5, FLAG.FADE | FLAG.SHRINK);
  }

  /** Cœurs au-dessus d'une créature (reproduction). */
  hearts(x, y, z, count = 7) {
    for (let i = 0; i < count; i++) {
      this.pool.spawn(x + rnd(-0.5, 0.5), y + rnd(0, 0.6), z + rnd(-0.5, 0.5), rnd(-0.1, 0.1), rnd(0.4, 0.9), rnd(-0.1, 0.1),
        rnd(0.9, 1.5), rnd(0.2, 0.28), 0.95, 0.16, 0.22, 1, SHAPE.HEART, 0, 0.6, FLAG.FADE);
    }
  }

  /** Coup de pinceau : la poussière du bloc s'envole de la face brossée, en petits carrés. */
  brushDust(x, y, z, num, nx, ny, nz, count = 10) {
    const light = this.lightAt(x + 0.5 + nx * 0.7, y + 0.5 + ny * 0.7, z + 0.5 + nz * 0.7);
    for (let i = 0; i < count; i++) {
      const jx = nx ? 0 : rnd(-0.45, 0.45), jy = ny ? 0 : rnd(-0.45, 0.45), jz = nz ? 0 : rnd(-0.45, 0.45);
      this.chip(num, x + 0.5 + nx * 0.52 + jx, y + 0.5 + ny * 0.52 + jy, z + 0.5 + nz * 0.52 + jz,
        nx * rnd(0.6, 1.8) + rnd(-0.8, 0.8), ny * rnd(0.6, 1.6) + rnd(0.4, 1.6), nz * rnd(0.6, 1.8) + rnd(-0.8, 0.8),
        light, rnd(0.04, 0.08), rnd(0.35, 0.7));
    }
  }

  /** Trésor dégagé : éclat doré en étoile, puis une pluie de paillettes carrées qui retombent. */
  archeoFound(x, y, z) {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, s = rnd(1.4, 2.6);
      this.pool.spawn(x, y, z, Math.cos(a) * s, rnd(-0.4, 0.6), Math.sin(a) * s, rnd(0.5, 0.8), rnd(0.06, 0.1),
        1, rnd(0.78, 0.92), 0.3, 1, SHAPE.GLOW, 0, 2.2, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 24; i++) {
      this.pool.spawn(x + rnd(-0.3, 0.3), y + rnd(0.2, 0.5), z + rnd(-0.3, 0.3), rnd(-1.2, 1.2), rnd(2.5, 4.5), rnd(-1.2, 1.2),
        rnd(0.8, 1.4), rnd(0.05, 0.08), 1, rnd(0.82, 0.95), rnd(0.35, 0.6), 1, SHAPE.SQUARE, 9, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /**
   * Talisman de survie : une gerbe d'émeraude et d'or jaillit du joueur, deux spirales de carrés
   * lumineux montent autour de lui, puis une couronne d'éclats retombe lentement.
   */
  talisman(x, y, z) {
    const mid = y + 1;
    for (let i = 0; i < 90; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u), s = rnd(2, 7);
      const gold = i % 3 === 0;
      this.pool.spawn(x, mid, z, h * Math.cos(a) * s, u * s + 1.5, h * Math.sin(a) * s, rnd(0.9, 1.8), rnd(0.08, 0.16),
        gold ? 1 : 0.25, gold ? 0.84 : 0.95, gold ? 0.25 : 0.4, 1, i % 4 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 3, 1.6, FLAG.FADE | FLAG.SHRINK);
    }
    const helix = (step) => {
      for (let k = 0; k < 2; k++) {
        const a = step * 0.55 + k * Math.PI, r = 1.1 - step * 0.02, yy = y + step * 0.11;
        this.pool.spawn(x + Math.cos(a) * r, yy, z + Math.sin(a) * r, -Math.sin(a) * 0.6, 0.9, Math.cos(a) * 0.6, rnd(0.9, 1.3), 0.12,
          k ? 1 : 0.3, k ? 0.86 : 1, k ? 0.3 : 0.45, 1, SHAPE.GLOW, 0, 0.5, FLAG.FADE | FLAG.SHRINK);
      }
    };
    for (let step = 0; step < 32; step++) setTimeout(() => helix(step), step * 28);
    setTimeout(() => {
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * 1.4, y + 3.6, z + Math.sin(a) * 1.4, Math.cos(a) * 0.4, rnd(-0.6, -0.2), Math.sin(a) * 0.4,
          rnd(1.4, 2.2), rnd(0.07, 0.11), 1, rnd(0.8, 0.95), 0.35, 1, SHAPE.SQUARE, 0.8, 0.8, FLAG.FADE);
      }
    }, 900);
  }

  /** Corne d'appel : trois ondes de carrés pâles s'élargissent autour du joueur, au ras du sol. */
  hornWave(x, y, z) {
    for (let w = 0; w < 3; w++) {
      setTimeout(() => {
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2, s = 6 + w * 1.5;
          this.pool.spawn(x + Math.cos(a) * 0.6, y + 0.15 + w * 0.5, z + Math.sin(a) * 0.6, Math.cos(a) * s, 0.2, Math.sin(a) * s,
            rnd(0.7, 0.9), 0.1, 0.95, 0.92, 0.8, 0.8, SHAPE.SQUARE, 0, 1.2, FLAG.FADE);
        }
      }, w * 220);
    }
  }

  /** Mise à feu (briquet, charge ardente) : gerbe d'étincelles et petite bouffée de fumée. */
  ignite(x, y, z) {
    for (let i = 0; i < 14; i++) this.spark(x + 0.5, y + 1, z + 0.5, rnd(-2, 2), rnd(1, 3.5), rnd(-2, 2), rnd(0.3, 0.6), rnd(0.05, 0.09), 8);
    for (let i = 0; i < 3; i++) this.smoke(x + 0.5 + rnd(-0.2, 0.2), y + 1.1, z + 0.5 + rnd(-0.2, 0.2), 0.35, 0.14, 0.9);
  }

  /** Braise d'un feu : carré lumineux qui monte en tournoyant, refroidit et s'éteint. */
  ember(x, y, z, soul = false, up = 1) {
    const hot = Math.random();
    const r = soul ? 0.35 + 0.3 * hot : 1, g = soul ? 0.85 + 0.15 * hot : 0.42 + 0.4 * hot, b = soul ? 1 : 0.08 + 0.2 * hot * hot;
    this.pool.spawn(x, y, z, rnd(-0.5, 0.5), rnd(1.2, 2.8) * up, rnd(-0.5, 0.5), rnd(0.8, 1.8), rnd(0.035, 0.07),
      r, g, b, 1, SHAPE.GLOW, -0.6, 0.9, FLAG.FADE | FLAG.SHRINK);
  }

  /** Fumée d'un feu : carrés gris sombre qui montent, s'élargissent et se dissipent. */
  fireSmoke(x, y, z, shade = 0.16, size = 0.22, life = 2.2) {
    const s = shade * rnd(0.75, 1.25);
    this.pool.spawn(x, y, z, rnd(-0.12, 0.12), rnd(0.7, 1.3), rnd(-0.12, 0.12), life * rnd(0.75, 1.25), size * rnd(0.8, 1.2),
      s, s * 0.97, s * 0.95, 0.62, SHAPE.SQUARE, -0.5, 0.7, FLAG.FADE, 2.4);
  }

  /** Bloc dévoré par les flammes : il s'effondre en braises, en cendres et en fumée noire. */
  burnUp(x, y, z, num) {
    const def = BLOCK_DEFS[num];
    for (let i = 0; i < 22; i++) this.ember(x + rnd(0.1, 0.9), y + rnd(0.1, 0.9), z + rnd(0.1, 0.9), false, rnd(0.6, 1.6));
    // Débris carbonisés : la couleur du bloc, noircie, qui retombe.
    const c = def?.side ?? [0.4, 0.3, 0.2];
    for (let i = 0; i < 12; i++) {
      const k = rnd(0.12, 0.3);
      this.pool.spawn(x + rnd(0.1, 0.9), y + rnd(0.2, 0.9), z + rnd(0.1, 0.9), rnd(-1.2, 1.2), rnd(0.5, 2.5), rnd(-1.2, 1.2),
        rnd(0.6, 1.2), rnd(0.06, 0.12), c[0] * k + 0.04, c[1] * k + 0.02, c[2] * k, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
    // Cendres grises qui flottent.
    for (let i = 0; i < 10; i++) {
      const g = rnd(0.45, 0.7);
      this.pool.spawn(x + rnd(0, 1), y + rnd(0.3, 1), z + rnd(0, 1), rnd(-0.4, 0.4), rnd(0.2, 0.9), rnd(-0.4, 0.4),
        rnd(1.5, 3), rnd(0.03, 0.05), g, g, g * 0.97, 0.9, SHAPE.SQUARE, 0.6, 1.4, FLAG.FADE);
    }
    for (let i = 0; i < 6; i++) this.fireSmoke(x + rnd(0.2, 0.8), y + rnd(0.5, 1), z + rnd(0.2, 0.8), 0.09, 0.32, 2.8);
  }

  /** Un feu prend : petite gerbe d'étincelles ; un feu s'éteint : bouffée de fumée, ou de vapeur. */
  fireSpread(x, y, z) {
    for (let i = 0; i < 6; i++) this.spark(x + 0.5 + rnd(-0.3, 0.3), y + 0.3, z + 0.5 + rnd(-0.3, 0.3), rnd(-1.2, 1.2), rnd(1, 2.5), rnd(-1.2, 1.2), rnd(0.3, 0.6), rnd(0.05, 0.08), 6);
  }
  fireOut(x, y, z, steam = false) {
    if (steam) {
      for (let i = 0; i < 12; i++) {
        const s = rnd(0.8, 0.95);
        this.pool.spawn(x + rnd(0.2, 0.8), y + rnd(0.1, 0.5), z + rnd(0.2, 0.8), rnd(-0.3, 0.3), rnd(1, 2), rnd(-0.3, 0.3),
          rnd(0.8, 1.4), rnd(0.18, 0.3), s, s, s, 0.6, SHAPE.SQUARE, -0.4, 1.2, FLAG.FADE, 1.8);
      }
      return;
    }
    for (let i = 0; i < 3; i++) this.fireSmoke(x + rnd(0.3, 0.7), y + 0.3, z + rnd(0.3, 0.7), 0.2, 0.16, 1.4);
  }

  /** Bulle de lave : un dôme de croûte gonfle, puis éclate en gouttes incandescentes. */
  lavaPop(x, y, z) {
    const big = Math.random() < 0.3;
    this.pool.spawn(x, y + 0.02, z, 0, 0.12, 0, 0.32, big ? 0.16 : 0.1, 0.55, 0.12, 0.03, 1, SHAPE.SQUARE, 0, 0, FLAG.SHRINK, big ? 1.4 : 1);
    setTimeout(() => {
      const n = big ? 12 : 6;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = rnd(0.4, big ? 1.8 : 1.1);
        const hot = Math.random();
        this.pool.spawn(x, y + 0.08, z, Math.cos(a) * sp, rnd(2.2, big ? 5 : 3.6), Math.sin(a) * sp, rnd(0.5, 1.1), rnd(0.05, 0.09),
          1, 0.35 + 0.45 * hot, 0.04 + 0.15 * hot, 1, i % 3 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 14, 0.2, FLAG.COLLIDE | FLAG.SHRINK);
      }
      if (big) for (let i = 0; i < 2; i++) this.fireSmoke(x + rnd(-0.2, 0.2), y + 0.2, z + rnd(-0.2, 0.2), 0.14, 0.18, 1.6);
    }, 300);
  }

  /** Fourneau allumé : fumée par le haut, braises qui s'échappent de la bouche, selon la sorte. */
  furnaceTick(x, y, z, sort, face, dt) {
    const fx = face === 1 ? 1 : face === 3 ? -1 : 0, fz = face === 0 ? -1 : face === 2 ? 1 : 0;
    const smokeRate = sort === 2 ? 3.2 : sort === 1 ? 1.6 : 1.1;
    if (Math.random() < dt * smokeRate) {
      if (sort === 2) this.fireSmoke(x + rnd(-0.25, 0.25), y + 1.05, z + rnd(-0.25, 0.25), 0.42, 0.28, 3.2); // fumoir : épaisse fumée claire
      else this.fireSmoke(x + rnd(-0.2, 0.2), y + 1.05, z + rnd(-0.2, 0.2), sort === 1 ? 0.3 : 0.2, 0.2, 2.2);
    }
    // Étincelles par la bouche (le haut fourneau en crache davantage, et par le haut aussi).
    if (Math.random() < dt * (sort === 1 ? 2.4 : sort === 2 ? 0.5 : 1.0)) {
      const out = rnd(0.6, 1.6);
      this.spark(x + fx * 0.52 + (fz ? rnd(-0.2, 0.2) : 0), y + rnd(0.2, 0.4), z + fz * 0.52 + (fx ? rnd(-0.2, 0.2) : 0),
        fx * out + rnd(-0.3, 0.3), rnd(0.6, 1.8), fz * out + rnd(-0.3, 0.3), rnd(0.4, 0.8), rnd(0.04, 0.07), 5);
    }
    if (sort === 1 && Math.random() < dt * 1.5) this.ember(x + rnd(-0.2, 0.2), y + 1.02, z + rnd(-0.2, 0.2), false, 1.3);
  }

  // --- Lot 6a : créatures --------------------------------------------------------------------------------

  /**
   * Vache à champignons tondue : les chapeaux éclatent en fragments colorés, puis un nuage de spores pâles
   * monte en tourbillon et retombe doucement.
   */
  sporeBurst(x, y, z, h = 1.4, w = 0.9, brown = false) {
    const cap = brown ? [0.6, 0.41, 0.27] : [0.82, 0.16, 0.13];
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(1.5, 4);
      const white = !brown && i % 4 === 0;
      this.pool.spawn(x + rnd(-w / 2, w / 2), y + h, z + rnd(-w / 2, w / 2), Math.cos(a) * s, rnd(2, 5), Math.sin(a) * s,
        rnd(0.6, 1), rnd(0.07, 0.13), white ? 0.98 : cap[0], white ? 0.96 : cap[1], white ? 0.92 : cap[2], 1,
        SHAPE.SQUARE, GRAVITY * 0.7, 0.6, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 6, r = 0.3 + (i / 70) * w;
      this.pool.spawn(x + Math.cos(a) * r, y + h * 0.7 + (i / 70) * 0.8, z + Math.sin(a) * r, -Math.sin(a) * 1.2, rnd(0.6, 1.4), Math.cos(a) * 1.2,
        rnd(1.2, 2), rnd(0.05, 0.09), 0.92, 0.9, 0.84, 0.85, i % 5 ? SHAPE.SQUARE : SHAPE.SOFT, -0.1, 1.2, FLAG.FADE);
    }
  }

  // --- Lot 6a : poisson-globe, têtard, calmar luisant ------------------------------------------------------

  /**
   * Poisson-globe qui se gonfle : une coquille de bulles jaillit tout autour (sphère de petits carrés
   * pâles qui remontent), un anneau d'onde s'étend à l'horizontale. Qui se dégonfle : un jet de bulles
   * part de la bouche vers l'avant et un nuage de petites bulles s'élève.
   */
  puffBurst(x, y, z, inflate, yaw = 0) {
    if (inflate) {
      for (let i = 0; i < 46; i++) {
        const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), r = Math.sqrt(1 - u * u), s = rnd(2, 3.6);
        this.pool.spawn(x, y, z, Math.cos(a) * r * s, u * s + 0.4, Math.sin(a) * r * s, rnd(0.5, 0.9), rnd(0.04, 0.08),
          0.86, 0.95, 1, 0.85, i % 3 ? SHAPE.SQUARE : SHAPE.SOFT, -1.2, 3, FLAG.FADE | FLAG.SHRINK);
      }
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * 0.3, y, z + Math.sin(a) * 0.3, Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2, 0.45, 0.05,
          1, 0.92, 0.55, 0.9, SHAPE.SQUARE, 0, 2.5, FLAG.FADE);
      }
      return;
    }
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let i = 0; i < 30; i++) {
      const s = rnd(2, 5);
      this.pool.spawn(x + fx * 0.25, y, z + fz * 0.25, fx * s + rnd(-0.6, 0.6), rnd(-0.3, 0.8), fz * s + rnd(-0.6, 0.6), rnd(0.4, 0.8), rnd(0.03, 0.06),
        0.86, 0.95, 1, 0.85, SHAPE.SQUARE, -1.5, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 14; i++) {
      this.pool.spawn(x + rnd(-0.2, 0.2), y + rnd(-0.1, 0.2), z + rnd(-0.2, 0.2), rnd(-0.3, 0.3), rnd(0.8, 1.6), rnd(-0.3, 0.3), rnd(0.8, 1.3), rnd(0.03, 0.05),
        0.9, 0.97, 1, 0.8, SHAPE.SOFT, -0.6, 1.2, FLAG.FADE);
    }
  }

  /**
   * Métamorphose du têtard : une double hélice de carrés couleur de la future grenouille monte en
   * tournoyant, un anneau d'eau s'ouvre au ras de l'eau, des lambeaux de peau brune tombent en virevoltant
   * et, au sommet, une étoile de lumière éclate en paillettes.
   */
  metamorph(x, y, z, color = 0x5a9a3a) {
    const [r, g, b] = hexRgb(color);
    for (let i = 0; i < 90; i++) {
      const strand = i % 2, k = i / 90, a = k * Math.PI * 6 + strand * Math.PI, rr = 0.55 - k * 0.3;
      const light = 0.85 + 0.3 * Math.sin(k * 20);
      this.pool.spawn(x + Math.cos(a) * rr, y + k * 1.6, z + Math.sin(a) * rr, -Math.sin(a) * 1.4, 0.9 + k * 0.6, Math.cos(a) * 1.4,
        rnd(0.7, 1.1), rnd(0.05, 0.09), Math.min(1, r * light), Math.min(1, g * light), Math.min(1, b * light), 1,
        i % 6 ? SHAPE.SQUARE : SHAPE.GLOW, -0.2, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.2, y + 0.05, z + Math.sin(a) * 0.2, Math.cos(a) * 2.6, rnd(0.6, 1.6), Math.sin(a) * 2.6,
        rnd(0.4, 0.7), rnd(0.05, 0.08), 0.78, 0.9, 1, 0.9, SHAPE.SQUARE, GRAVITY * 0.5, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 16; i++) {
      this.pool.spawn(x + rnd(-0.3, 0.3), y + rnd(0.2, 0.6), z + rnd(-0.3, 0.3), rnd(-1.2, 1.2), rnd(1, 2.4), rnd(-1.2, 1.2),
        rnd(1, 1.6), rnd(0.06, 0.1), 0.36, 0.3, 0.2, 1, SHAPE.SQUARE, GRAVITY * 0.3, 1.8, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 28; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), rr = Math.sqrt(1 - u * u), s = rnd(1.5, 3);
      this.pool.spawn(x, y + 1.6, z, Math.cos(a) * rr * s, u * s, Math.sin(a) * rr * s, rnd(0.5, 0.9), rnd(0.03, 0.06),
        1, 1, 0.75, 1, i % 3 ? SHAPE.GLOW : SHAPE.SQUARE, 0.3, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Ponte : une grappe d'œufs translucides (points sombres dans des carrés pâles) qui s'étale au fond de l'eau. */
  spawnLaid(x, y, z, n = 3) {
    for (let i = 0; i < 18 + n * 4; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.2, 1.1);
      const egg = i % 2 === 0;
      this.pool.spawn(x + rnd(-0.15, 0.15), y, z + rnd(-0.15, 0.15), Math.cos(a) * s, rnd(-0.4, 0.3), Math.sin(a) * s,
        rnd(1.4, 2.2), egg ? rnd(0.07, 0.1) : rnd(0.025, 0.035), egg ? 0.86 : 0.12, egg ? 0.9 : 0.1, egg ? 0.8 : 0.08, egg ? 0.55 : 1,
        egg ? SHAPE.SOFT : SHAPE.SQUARE, GRAVITY * 0.05, 2.5, FLAG.FADE);
    }
  }

  // --- Lot 6b : morts-vivants -----------------------------------------------------------------------------

  /**
   * Un mort-vivant sort de terre : le sol se fend en étoile (traits sombres posés à plat), une gerbe de
   * mottes jaillit aux couleurs du sol, une brume froide rampe tout autour.
   */
  emerge(x, y, z, num, w = 1, h = 1.6) {
    const light = this.lightAt(x, y + 0.5, z);
    const rays = 7, base = rnd(0, Math.PI * 2);
    for (let r = 0; r < rays; r++) {
      const a = base + (r / rays) * Math.PI * 2 + rnd(-0.2, 0.2), len = w * rnd(0.9, 1.5);
      for (let s = 0.15; s < len; s += 0.09) {
        const j = Math.sin(s * 9 + r) * 0.06;
        this.pool.spawn(x + Math.cos(a) * s - Math.sin(a) * j, y + 0.03, z + Math.sin(a) * s + Math.cos(a) * j, 0, 0, 0,
          rnd(1.8, 2.4), 0.11 - s * 0.025, 0.12, 0.09, 0.07, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
      }
    }
    for (let i = 0; i < 60; i++) {
      const a = rnd(0, Math.PI * 2), rr = rnd(0, w * 0.5), s = rnd(1, 3.2);
      this.chip(num, x + Math.cos(a) * rr, y + 0.1, z + Math.sin(a) * rr, Math.cos(a) * s, rnd(3, 7), Math.sin(a) * s, light, rnd(0.07, 0.16), rnd(0.8, 1.6));
    }
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.4, 1.4);
      this.pool.spawn(x + Math.cos(a) * w * 0.4, y + rnd(0.05, 0.4), z + Math.sin(a) * w * 0.4, Math.cos(a) * s, rnd(0.05, 0.3), Math.sin(a) * s,
        rnd(1.6, 2.6), rnd(0.22, 0.4), 0.62, 0.7, 0.66, 0.4, SHAPE.SOFT, -0.05, 1.2, FLAG.FADE);
    }
    for (let i = 0; i < 10; i++) {
      this.pool.spawn(x + rnd(-w, w) * 0.4, y + 0.2, z + rnd(-w, w) * 0.4, rnd(-0.3, 0.3), rnd(1, 2), rnd(-0.3, 0.3),
        rnd(1, 1.6), rnd(0.04, 0.07), 0.5, 1, 0.8, 1, SHAPE.GLOW, -0.3, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Pendant qu'il sort : des mottes giclent du bord du trou, des feux follets montent. `k` : 1 → 0. */
  emerging(x, y, z, num, w = 1, k = 1) {
    const light = this.lightAt(x, y + 0.5, z);
    for (let i = 0; i < 12; i++) {
      const a = rnd(0, Math.PI * 2), rr = w * rnd(0.45, 0.7);
      this.chip(num, x + Math.cos(a) * rr, y + 0.05, z + Math.sin(a) * rr, Math.cos(a) * rnd(0.5, 1.6), rnd(2, 4.5), Math.sin(a) * rnd(0.5, 1.6), light, rnd(0.06, 0.12), rnd(0.5, 0.9));
    }
    if (Math.random() < 0.6 * k) {
      this.pool.spawn(x + rnd(-w, w) * 0.5, y + 0.1, z + rnd(-w, w) * 0.5, rnd(-0.2, 0.2), rnd(0.8, 1.6), rnd(-0.2, 0.2),
        rnd(0.8, 1.3), rnd(0.04, 0.07), 0.55, 1, 0.85, 1, SHAPE.GLOW, -0.2, 1, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /**
   * Guérison en cours : une double hélice rouge (le mal) et or (la pomme) tourne autour du villageois, de plus
   * en plus serrée et rapide ; `t` : avancement de 0 à 1.
   */
  curing(x, y, z, h = 1.9, t = 0, age = 0) {
    const n = 12 + Math.round(t * 14), spin = 0.35 + t * 0.6, r = 0.8 - t * 0.3;
    for (let i = 0; i < n; i++) {
      const strand = i % 2, a = age * spin + strand * Math.PI + i * 0.2, k = Math.random();
      const gold = strand === 1;
      this.pool.spawn(x + Math.cos(a) * r, y + k * h, z + Math.sin(a) * r, -Math.sin(a) * (1 + t * 2), rnd(0.3, 1) * (gold ? 1 : -0.5), Math.cos(a) * (1 + t * 2),
        rnd(0.6, 1), rnd(0.07, 0.12), gold ? 1 : 0.85, gold ? 0.82 : 0.12, gold ? 0.28 : 0.14, 1,
        i % 3 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Battement de la guérison : un anneau d'or s'élargit à hauteur du cœur. */
  curePulse(x, y, z, t = 0) {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.3, y + 1.2, z + Math.sin(a) * 0.3, Math.cos(a) * (1.6 + t * 1.6), 0, Math.sin(a) * (1.6 + t * 1.6),
        rnd(0.4, 0.6), rnd(0.04, 0.06), 1, 0.7 + t * 0.2, 0.3, 1, SHAPE.SQUARE, 0, 1.5, FLAG.FADE);
    }
  }

  /**
   * Villageois guéri : colonne de lumière dorée, onde au sol, lambeaux de chair verte qui se détachent et
   * tombent, cœurs et gerbe d'étincelles.
   */
  cured(x, y, z, h = 1.9) {
    for (let i = 0; i < 120; i++) {
      const a = rnd(0, Math.PI * 2), rr = rnd(0, 0.4);
      this.pool.spawn(x + Math.cos(a) * rr, y + rnd(0, h), z + Math.sin(a) * rr, Math.cos(a) * 0.3, rnd(1.5, 6), Math.sin(a) * 0.3,
        rnd(1, 1.8), rnd(0.09, 0.18), 1, rnd(0.78, 0.95), rnd(0.3, 0.6), 1, i % 3 ? SHAPE.GLOW : SHAPE.SQUARE, -0.5, 0.8, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.3, y + 0.06, z + Math.sin(a) * 0.3, Math.cos(a) * 4.2, 0.2, Math.sin(a) * 4.2,
        rnd(0.6, 0.9), rnd(0.06, 0.09), 1, 0.86, 0.4, 1, SHAPE.SQUARE, 0, 1.6, FLAG.FADE);
    }
    for (let i = 0; i < 36; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(1, 3);
      const g = rnd(0.45, 0.6);
      this.pool.spawn(x + rnd(-0.25, 0.25), y + rnd(0.3, h), z + rnd(-0.25, 0.25), Math.cos(a) * s, rnd(1, 3), Math.sin(a) * s,
        rnd(1.2, 2), rnd(0.06, 0.11), g * 0.75, g, g * 0.5, 1, SHAPE.SQUARE, GRAVITY, 0.8, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 8; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4), y + h + rnd(0, 0.3), z + rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(0.8, 1.4), rnd(-0.3, 0.3),
        rnd(1.2, 1.8), rnd(0.12, 0.18), 1, 0.35, 0.45, 1, SHAPE.HEART, -0.3, 1, FLAG.FADE);
    }
    for (let i = 0; i < 40; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), rr = Math.sqrt(1 - u * u), s = rnd(2, 4.5);
      this.pool.spawn(x, y + h * 0.6, z, Math.cos(a) * rr * s, u * s, Math.sin(a) * rr * s, rnd(0.5, 0.9), rnd(0.03, 0.06),
        1, 1, 0.8, 1, SHAPE.GLOW, 0.4, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Zombification : fumerolles vert-de-gris et violettes qui montent, gouttes de pourriture qui tombent. */
  zombifying(x, y, z, h = 1.9, w = 0.6, t = 0) {
    const n = 2 + Math.round(t * 5);
    for (let i = 0; i < n; i++) {
      const violet = Math.random() < 0.35;
      this.pool.spawn(x + rnd(-w, w) * 0.6, y + rnd(0.2, h), z + rnd(-w, w) * 0.6, rnd(-0.2, 0.2), rnd(0.5, 1.2), rnd(-0.2, 0.2),
        rnd(0.9, 1.5), rnd(0.12, 0.24), violet ? 0.45 : 0.42, violet ? 0.28 : 0.6, violet ? 0.55 : 0.3, 0.55, SHAPE.SOFT, -0.1, 1, FLAG.FADE);
    }
    if (Math.random() < 0.3 + t * 0.5) {
      this.pool.spawn(x + rnd(-w, w) * 0.5, y + rnd(0.3, h * 0.8), z + rnd(-w, w) * 0.5, 0, -0.2, 0,
        rnd(0.8, 1.2), rnd(0.04, 0.07), 0.36, 0.5, 0.18, 1, SHAPE.SQUARE, GRAVITY * 0.7, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Fin de la zombification : éclatement de chair verte et violette, éclats d'os, fumée sombre, onde au sol. */
  zombified(x, y, z, h = 1.9, w = 0.6) {
    for (let i = 0; i < 90; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), rr = Math.sqrt(1 - u * u), s = rnd(2, 5);
      const violet = i % 3 === 0;
      this.pool.spawn(x, y + h * 0.5, z, Math.cos(a) * rr * s, u * s + 1, Math.sin(a) * rr * s, rnd(0.8, 1.4), rnd(0.09, 0.16),
        violet ? 0.5 : 0.4, violet ? 0.26 : 0.62, violet ? 0.6 : 0.26, 1, SHAPE.SQUARE, GRAVITY * 0.6, 1, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
    }
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(1.5, 3.5);
      this.pool.spawn(x, y + h * 0.6, z, Math.cos(a) * s, rnd(2, 5), Math.sin(a) * s, rnd(1.2, 1.8), rnd(0.05, 0.08),
        0.92, 0.88, 0.78, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 22; i++) {
      this.pool.spawn(x + rnd(-w, w), y + rnd(0, h), z + rnd(-w, w), rnd(-0.6, 0.6), rnd(0.4, 1.4), rnd(-0.6, 0.6),
        rnd(1.4, 2.2), rnd(0.3, 0.5), 0.2, 0.22, 0.16, 0.55, SHAPE.SOFT, -0.1, 0.8, FLAG.FADE);
    }
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      this.pool.spawn(x, y + 0.06, z, Math.cos(a) * 3.4, 0.1, Math.sin(a) * 3.4, rnd(0.5, 0.8), rnd(0.06, 0.09),
        0.4, 0.62, 0.28, 1, SHAPE.SQUARE, 0, 1.4, FLAG.FADE);
    }
  }

  /** Un lépisme sort de la roche infestée : éclats du bloc, poussière, reflets argentés. */
  lepismeOut(x, y, z, num) {
    this.blockBreak(x, y, z, num, 34);
    for (let i = 0; i < 12; i++) {
      this.pool.spawn(x + 0.5 + rnd(-0.4, 0.4), y + rnd(0.1, 0.9), z + 0.5 + rnd(-0.4, 0.4), rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1),
        rnd(0.4, 0.8), rnd(0.03, 0.05), 0.85, 0.9, 1, 1, SHAPE.GLOW, GRAVITY * 0.2, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 14; i++) {
      this.pool.spawn(x + 0.5 + rnd(-0.5, 0.5), y + rnd(0, 1), z + 0.5 + rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(0.2, 0.8), rnd(-0.5, 0.5),
        rnd(1, 1.6), rnd(0.18, 0.3), 0.55, 0.55, 0.55, 0.45, SHAPE.SOFT, -0.05, 1, FLAG.FADE);
    }
  }

  /** Calmar luisant : un point de lumière vert d'eau qui s'élève et s'éteint doucement. */
  glowMote(x, y, z, w = 0.7) {
    this.pool.spawn(x + rnd(-w / 2, w / 2), y + rnd(0.1, 0.7), z + rnd(-w / 2, w / 2), rnd(-0.15, 0.15), rnd(0.15, 0.4), rnd(-0.15, 0.15),
      rnd(1.2, 2), rnd(0.04, 0.07), 0.4, 1, 0.88, 1, SHAPE.GLOW, -0.05, 0.6, FLAG.FADE);
  }

  /**
   * Nuage d'encre : une bouffée sombre qui s'étale lentement ; celle du calmar luisant est semée de
   * paillettes lumineuses qui tournoient dans le nuage.
   */
  inkCloud(x, y, z, glow = false) {
    for (let i = 0; i < 40; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), rr = Math.sqrt(1 - u * u), s = rnd(0.6, 2.2);
      const k = rnd(0.7, 1.1);
      this.pool.spawn(x, y, z, Math.cos(a) * rr * s, u * s * 0.6, Math.sin(a) * rr * s, rnd(1.2, 2), rnd(0.12, 0.22),
        (glow ? 0.03 : 0.06) * k, (glow ? 0.16 : 0.06) * k, (glow ? 0.18 : 0.1) * k, 0.85, SHAPE.SQUARE, 0, 2.2, FLAG.FADE);
    }
    if (!glow) return;
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.5, 1.8);
      this.pool.spawn(x + rnd(-0.2, 0.2), y + rnd(-0.2, 0.2), z + rnd(-0.2, 0.2), Math.cos(a) * s, rnd(-0.3, 0.6), Math.sin(a) * s,
        rnd(1.4, 2.4), rnd(0.03, 0.06), 0.45, 1, 0.9, 1, SHAPE.GLOW, -0.05, 1.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  // --- Commerce ---------------------------------------------------------------------------------------------

  /**
   * Échange conclu : une gerbe d'éclats d'émeraude (carrés verts facettés, reflets clairs) jaillit du
   * villageois et retombe en arc vers le joueur, avec quelques étincelles.
   */
  tradeDone(x, y, z, px, py, pz) {
    const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz) || 1;
    const t = 0.55, vx = dx / t, vz = dz / t, vy = (py - y) / t + 0.5 * GRAVITY * 0.6 * t;
    for (let i = 0; i < 18; i++) {
      const tone = i % 3 === 0 ? [0.6, 1, 0.75] : i % 3 === 1 ? [0.18, 0.82, 0.42] : [0.1, 0.55, 0.28];
      this.pool.spawn(x + rnd(-0.15, 0.15), y, z + rnd(-0.15, 0.15), vx * rnd(0.85, 1.05), vy * rnd(0.9, 1.1), vz * rnd(0.85, 1.05),
        t * rnd(0.95, 1.1), rnd(0.05, 0.09), tone[0], tone[1], tone[2], 1, i % 5 ? SHAPE.SQUARE : SHAPE.GLOW, GRAVITY * 0.6, 0, FLAG.SHRINK);
    }
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, Math.PI * 2);
      this.pool.spawn(x, y + 0.3, z, Math.cos(a) * 1.2, rnd(1, 2.2), Math.sin(a) * 1.2, rnd(0.4, 0.7), rnd(0.03, 0.05),
        0.75, 1, 0.8, 1, SHAPE.GLOW, 0.2, 1.5, FLAG.FADE);
    }
    void d;
  }

  /**
   * Nouveau niveau : une colonne de lumière verte et or monte autour du villageois en spirale, puis une
   * couronne d'étincelles éclate au-dessus de sa tête.
   */
  tradeLevelUp(x, y, z, h = 1.9) {
    for (let i = 0; i < 80; i++) {
      const k = i / 80, a = k * Math.PI * 8, r = 0.55;
      const gold = i % 2 === 0;
      this.pool.spawn(x + Math.cos(a) * r, y + k * h * 1.1, z + Math.sin(a) * r, -Math.sin(a) * 0.8, 1.2, Math.cos(a) * 0.8,
        rnd(0.8, 1.2), rnd(0.05, 0.08), gold ? 1 : 0.3, gold ? 0.84 : 0.95, gold ? 0.3 : 0.5, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, -0.2, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      this.pool.spawn(x, y + h + 0.4, z, Math.cos(a) * 2.4, rnd(0.5, 2), Math.sin(a) * 2.4, rnd(0.6, 0.9), rnd(0.04, 0.07),
        1, 0.92, 0.5, 1, SHAPE.GLOW, GRAVITY * 0.3, 1.2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /**
   * Le marchand boit sa potion et s'évapore : un tourbillon violet l'enveloppe de bas en haut, des bulles
   * de potion éclatent, puis il ne reste qu'une bouffée de fumée bleutée.
   */
  traderVanish(x, y, z, h = 1.9) {
    for (let i = 0; i < 120; i++) {
      const k = i / 120, a = k * Math.PI * 10, r = 0.6 - k * 0.3;
      this.pool.spawn(x + Math.cos(a) * r, y + k * h, z + Math.sin(a) * r, -Math.sin(a) * 1.4, 0.9, Math.cos(a) * 1.4,
        rnd(1.1, 1.6), rnd(0.08, 0.13), 0.62 + rnd(-0.08, 0.08), 0.32, 0.95, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, -0.6, 0.8, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 24; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4), y + rnd(0.2, h), z + rnd(-0.4, 0.4), rnd(-0.6, 0.6), rnd(0.4, 1.2), rnd(-0.6, 0.6),
        rnd(1.2, 1.8), rnd(0.14, 0.24), 0.7, 0.72, 0.86, 0.6, SHAPE.SOFT, -0.2, 1.2, FLAG.FADE);
    }
  }

  /** Arrivée du marchand : poussière du chemin soulevée autour de lui et de ses lamas. */
  traderArrive(x, y, z) {
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.8, 2.4);
      this.pool.spawn(x + Math.cos(a) * 0.6, y + 0.1, z + Math.sin(a) * 0.6, Math.cos(a) * s, rnd(0.3, 1), Math.sin(a) * s,
        rnd(0.8, 1.4), rnd(0.08, 0.16), 0.72, 0.62, 0.46, 0.75, SHAPE.SQUARE, -0.1, 1.6, FLAG.FADE);
    }
  }

  // --- Lot 5e : sacs et livres -----------------------------------------------------------------------------

  /** Sac vidé : bouffée de poussière de cuir, puis une gerbe de petits carrés qui suit les objets lancés. */
  bundleEmpty(x, y, z, dx, dz, color = 0xa0703c) {
    const [r, g, b] = hexRgb(color);
    for (let i = 0; i < 26; i++) {
      const a = rnd(-0.9, 0.9), s = rnd(1.5, 3.5);
      const vx = (dx * Math.cos(a) - dz * Math.sin(a)) * s, vz = (dz * Math.cos(a) + dx * Math.sin(a)) * s;
      const k = rnd(0.75, 1.15);
      this.pool.spawn(x, y, z, vx, rnd(1, 3.5), vz, rnd(0.5, 0.9), rnd(0.06, 0.11),
        Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k), 1, SHAPE.SQUARE, GRAVITY * 0.6, 0.8, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 10; i++) {
      this.pool.spawn(x + rnd(-0.2, 0.2), y + rnd(-0.1, 0.2), z + rnd(-0.2, 0.2), rnd(-0.6, 0.6), rnd(0.3, 1), rnd(-0.6, 0.6),
        rnd(0.6, 1), rnd(0.1, 0.18), 0.85, 0.78, 0.66, 0.7, SHAPE.SQUARE, -0.3, 1.5, FLAG.FADE);
    }
  }

  /** Livre signé : petite pluie dorée en spirale devant le joueur. */
  bookSigned(x, y, z) {
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 4, rr = 0.25 + i * 0.008;
      this.pool.spawn(x + Math.cos(a) * rr, y - 0.3 + i * 0.015, z + Math.sin(a) * rr, -Math.sin(a) * 0.8, 0.6, Math.cos(a) * 0.8,
        rnd(0.7, 1.1), rnd(0.03, 0.05), 1, 0.85, 0.35, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, 0.2, 1, FLAG.FADE | FLAG.SHRINK);
    }
  }

  // --- Lot 5d : flèches à effets, étiquette, selle, monture, laisse ------------------------------------------

  /** Traînée d'une flèche à effet : carrés de la couleur de la potion qui se détachent et retombent en tournoyant. */
  arrowTrail(x, y, z, vx, vy, vz, color) {
    const [r, g, b] = hexRgb(color);
    for (let i = 0; i < 3; i++) {
      const t = Math.random() * 0.05;
      this.pool.spawn(x - vx * t + rnd(-0.04, 0.04), y - vy * t + rnd(-0.04, 0.04), z - vz * t + rnd(-0.04, 0.04),
        rnd(-0.5, 0.5), rnd(-0.2, 0.7), rnd(-0.5, 0.5), rnd(0.35, 0.65), rnd(0.05, 0.09),
        r, g, b, 0.95, i === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 2, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Impact d'une flèche à effet : éclair, étoile de carrés colorés, anneau qui s'élargit, pluie de carrés. */
  arrowEffect(x, y, z, color) {
    const [r, g, b] = hexRgb(color);
    this.pool.spawn(x, y, z, 0, 0, 0, 0.25, 0.7, Math.min(1, r * 1.3), Math.min(1, g * 1.3), Math.min(1, b * 1.3), 0.9, SHAPE.GLOW, 0, 0, FLAG.FADE);
    for (let i = 0; i < 48; i++) {
      const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), q = Math.sqrt(1 - u * u), s = rnd(2.5, 5.5), k = rnd(0.8, 1.25);
      this.pool.spawn(x, y, z, Math.cos(a) * q * s, u * s + 1, Math.sin(a) * q * s, rnd(0.5, 0.95), rnd(0.08, 0.15),
        Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k), 0.95, i % 6 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 6, 2.2, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 4.5, 0, Math.sin(a) * 4.5, 0.45, 0.08, r, g, b, 0.85, SHAPE.SQUARE, 0, 3, FLAG.FADE);
    }
    setTimeout(() => {
      for (let i = 0; i < 18; i++) {
        this.pool.spawn(x + rnd(-0.7, 0.7), y + rnd(0.3, 0.9), z + rnd(-0.7, 0.7), 0, rnd(-0.5, 0), 0, rnd(0.6, 1), rnd(0.05, 0.09),
          r, g, b, 0.9, SHAPE.SQUARE, 3, 1, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
      }
    }, 120);
  }

  /** Créature sous l'effet d'une flèche : carrés colorés qui montent en spirale autour d'elle. */
  mobEffect(x, y, z, h, w, color, age) {
    const [r, g, b] = hexRgb(color);
    const rad = (w ?? 0.6) * 0.6 + 0.12;
    for (let k = 0; k < 2; k++) {
      const a = age * 0.45 + k * Math.PI;
      this.pool.spawn(x + Math.cos(a) * rad, y + rnd(0, (h ?? 1) * 0.5), z + Math.sin(a) * rad,
        -Math.sin(a) * 0.9, rnd(0.9, 1.5), Math.cos(a) * 0.9, rnd(0.6, 0.9), rnd(0.05, 0.085),
        r, g, b, 0.9, k ? SHAPE.SQUARE : SHAPE.GLOW, -0.4, 0.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /**
   * Créature nommée : une spirale de confettis dorés carrés s'enroule autour d'elle de bas en haut, puis
   * éclate en étoile au-dessus de sa tête, là où le nom apparaît.
   */
  named(x, y, z, h = 1, w = 0.6) {
    const gold = [[1, 0.84, 0.3], [1, 0.95, 0.62], [0.95, 0.68, 0.18], [1, 1, 1]];
    const rad = Math.max(0.55, w * 0.85), N = 84;
    for (let j = 0; j < 7; j++) {
      setTimeout(() => {
        for (let k = 0; k < 12; k++) {
          const n = j * 12 + k, a = (n / N) * Math.PI * 6, c = gold[n % gold.length];
          this.pool.spawn(x + Math.cos(a) * rad, y + (n / N) * (h + 0.4), z + Math.sin(a) * rad,
            -Math.sin(a) * 1.6, 0.5, Math.cos(a) * 1.6, rnd(0.8, 1.2), rnd(0.08, 0.13),
            c[0], c[1], c[2], 1, n % 7 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 0.4, 1, FLAG.FADE | FLAG.SHRINK);
        }
      }, j * 55);
    }
    setTimeout(() => {
      const top = y + h + 0.55;
      for (let i = 0; i < 4; i++) this.pool.spawn(x, top, z, 0, 0, 0, 0.35, 0.9 - i * 0.15, 1, 0.9, 0.5, 0.8, SHAPE.GLOW, 0, 0, FLAG.FADE);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2, s = i % 2 ? 3.6 : 2.2, c = gold[i % gold.length];
        this.pool.spawn(x, top, z, Math.cos(a) * s, rnd(0.5, 2.5), Math.sin(a) * s, rnd(0.6, 1), rnd(0.07, 0.12),
          c[0], c[1], c[2], 1, SHAPE.SQUARE, 4, 1.6, FLAG.FADE | FLAG.SHRINK);
      }
    }, 420);
  }

  /** Selle posée : éclats de cuir qui tombent avec elle, puis au rebond une bouffée de poussière en anneau. */
  saddle(x, y, z, h = 1.4, w = 1) {
    for (let i = 0; i < 20; i++) {
      const k = rnd(0.7, 1.1);
      this.pool.spawn(x + rnd(-w / 2, w / 2), y + h + rnd(0.5, 1.1), z + rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(-3, -1.5), rnd(-0.3, 0.3),
        rnd(0.4, 0.7), rnd(0.06, 0.11), 0.55 * k, 0.35 * k, 0.17 * k, 1, SHAPE.SQUARE, 4, 0.8, FLAG.FADE | FLAG.SHRINK);
    }
    setTimeout(() => {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * w * 0.4, y + h * 0.95, z + Math.sin(a) * w * 0.4, Math.cos(a) * 2.6, rnd(0.4, 1.2), Math.sin(a) * 2.6,
          rnd(0.5, 0.8), rnd(0.07, 0.12), 0.82, 0.72, 0.55, 0.85, SHAPE.SQUARE, 1, 2.4, FLAG.FADE);
      }
      for (let i = 0; i < 6; i++) {
        this.pool.spawn(x + rnd(-0.3, 0.3), y + h + 0.2, z + rnd(-0.3, 0.3), rnd(-0.5, 0.5), rnd(1.5, 2.5), rnd(-0.5, 0.5),
          rnd(0.5, 0.8), rnd(0.05, 0.08), 0.92, 0.92, 0.96, 1, SHAPE.GLOW, 2, 1, FLAG.FADE | FLAG.SHRINK);
      }
    }, 260);
  }

  /** Montée en selle : anneau de poussière sous les sabots, quelques reflets dorés. */
  // ─── Lot 6c : pillards, esprits, veilleurs, nautiles ───────────────────────────────────────────

  /**
   * Mâchoire d'os qui jaillit du sol : deux rangées de cinq crocs (colonnes de carrés blancs qui
   * s'effilent, ombrés à la base) montent face à face et restent dressées le temps de la morsure.
   */
  fangRise(x, y, z, yaw = 0) {
    const cx = Math.cos(yaw), cz = -Math.sin(yaw); // de part et d'autre de la ligne des crocs
    const ax = Math.sin(yaw), az = Math.cos(yaw);  // le long de la ligne
    // Les crocs sont une forme : jamais clairsemés, même en qualité réduite.
    const density = this.pool.density;
    this.pool.density = 1;
    for (const side of [-1, 1]) {
      for (let k = -2; k <= 2; k++) {
        const ox = x + ax * k * 0.17 + cx * side * 0.32, oz = z + az * k * 0.17 + cz * side * 0.32;
        const tall = 5 - Math.abs(k);                 // les crocs du milieu sont les plus longs
        for (let h = 0; h < tall; h++) {
          const w = 0.17 - h * 0.024, b = 0.62 + h * 0.08 + rnd(-0.03, 0.03); // base ombrée, pointe claire
          const lean = h * 0.035;                       // la pointe penche déjà vers l'autre rangée
          this.pool.spawn(ox - cx * side * lean, y - 0.35 + h * 0.15, oz - cz * side * lean, 0, 3.2, 0,
            0.42, w, b, b * 0.97, b * 0.86, 1, SHAPE.SQUARE, 0, 9, 0);
        }
      }
      // Gencive : rangée de carrés gris-brun à la racine.
      for (let k = -3; k <= 3; k++) {
        this.pool.spawn(x + ax * k * 0.13 + cx * side * 0.36, y + 0.02, z + az * k * 0.13 + cz * side * 0.36, 0, 1.2, 0,
          0.42, 0.12, 0.42, 0.36, 0.32, 1, SHAPE.SQUARE, 0, 9, 0);
      }
    }
    this.pool.density = density;
    const light = this.lightAt(x, y + 0.5, z);
    for (let i = 0; i < 18; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(0.8, 2.2);
      this.pool.spawn(x, y + 0.05, z, Math.cos(a) * sp, rnd(1.5, 3.5), Math.sin(a) * sp,
        rnd(0.4, 0.8), rnd(0.05, 0.1), 0.42 * light, 0.34 * light, 0.26 * light, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 6; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4), y + 0.1, z + rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3),
        rnd(0.8, 1.3), rnd(0.22, 0.34), 0.55, 0.5, 0.45, 0.45, SHAPE.SOFT, -0.1, 1.4, FLAG.FADE);
    }
  }

  /** Les crocs se referment : les deux rangées claquent l'une contre l'autre, éclats d'os, éclair blanc-violet, puis elles s'enfoncent. */
  fangSnap(x, y, z, yaw = 0) {
    const cx = Math.cos(yaw), cz = -Math.sin(yaw), ax = Math.sin(yaw), az = Math.cos(yaw);
    const density = this.pool.density;
    this.pool.density = 1;
    for (const side of [-1, 1]) {
      for (let k = -2; k <= 2; k++) {
        const tall = 5 - Math.abs(k);
        for (let h = 0; h < tall; h++) {
          // Rangée refermée : la pointe touche le milieu, puis tout redescend sous terre.
          const t = h / 4, off = 0.32 * (1 - t) + 0.02, b = 0.66 + h * 0.07;
          this.pool.spawn(x + ax * k * 0.17 + cx * side * off, y + 0.12 + h * 0.15, z + az * k * 0.17 + cz * side * off, 0, -2.4, 0,
            0.45, 0.17 - h * 0.024, b, b * 0.97, b * 0.86, 1, SHAPE.SQUARE, 0, 0.5, FLAG.SHRINK);
        }
      }
    }
    this.pool.density = density;
    for (let i = 0; i < 22; i++) {
      const side = i % 2 ? 1 : -1, b = rnd(0.82, 0.98), sp = rnd(1, 2.4);
      this.pool.spawn(x, y + rnd(0.5, 0.8), z, cx * side * sp + rnd(-0.6, 0.6), rnd(1.5, 4.5), cz * side * sp + rnd(-0.6, 0.6),
        rnd(0.5, 0.9), rnd(0.05, 0.09), b, b * 0.96, b * 0.86, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 8; i++) {
      this.pool.spawn(x + rnd(-0.15, 0.15), y + rnd(0.5, 0.8), z + rnd(-0.15, 0.15), rnd(-0.5, 0.5), rnd(0.5, 1.5), rnd(-0.5, 0.5),
        rnd(0.25, 0.45), rnd(0.12, 0.2), 0.86, 0.72, 1, 1, SHAPE.GLOW, 0, 2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Début d'incantation : un anneau de carrés s'ouvre aux pieds du conjureur. */
  castStart(x, y, z, spell) {
    const [r, g, b] = spell === 'summon' ? [0.72, 0.78, 0.86] : [0.56, 0.32, 0.72];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2, s = 2.6;
      this.pool.spawn(x + Math.cos(a) * 0.4, y + 0.08, z + Math.sin(a) * 0.4, Math.cos(a) * s, 0.2, Math.sin(a) * s,
        0.7, 0.08, r, g, b, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 2.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Pendant l'incantation : deux spirales montent autour des mains levées (violet pour les crocs, gris-bleu pour l'invocation). */
  casting(x, y, z, h = 1.95, yaw = 0, spell = 'line', t = 0) {
    const summon = spell === 'summon';
    const [r, g, b] = summon ? [0.7, 0.76, 0.86] : [0.54, 0.3, 0.7];
    const sx = Math.cos(yaw), sz = -Math.sin(yaw);
    for (const side of [-1, 1]) {
      const hx = x + sx * side * 0.42 + Math.sin(yaw) * 0.15, hz = z + sz * side * 0.42 + Math.cos(yaw) * 0.15, hy = y + h * 0.95;
      for (let i = 0; i < 3; i++) {
        const a = t * 0.9 + i * 2.1 + side, rr = 0.25;
        this.pool.spawn(hx + Math.cos(a) * rr, hy, hz + Math.sin(a) * rr, -Math.sin(a) * 1.2, rnd(1.2, 2), Math.cos(a) * 1.2,
          rnd(0.6, 0.9), rnd(0.06, 0.1), r * rnd(0.85, 1.15), g * rnd(0.85, 1.15), b, 1, i ? SHAPE.SQUARE : SHAPE.GLOW, -0.6, 1.2, FLAG.FADE | FLAG.SHRINK);
      }
    }
    if (!summon) {
      // Runes au sol qui tournent.
      for (let i = 0; i < 4; i++) {
        const a = t * 0.3 + (i / 4) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * 1.1, y + 0.06, z + Math.sin(a) * 1.1, 0, 0.05, 0,
          0.45, 0.09, 0.62, 0.36, 0.82, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
      }
    }
  }

  /** Tourmentin invoqué : il se déchire hors de l'air, éclat bleu pâle et anneau de fumée grise. */
  vexSummoned(x, y, z) {
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), s = rnd(1.5, 3.2), c = Math.sqrt(1 - e * e);
      this.pool.spawn(x, y + 0.4, z, Math.cos(a) * c * s, e * s, Math.sin(a) * c * s,
        rnd(0.4, 0.7), rnd(0.05, 0.09), 0.78, 0.86, 1, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 2.4, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.pool.spawn(x, y + 0.4, z, Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4,
        rnd(0.6, 1), rnd(0.18, 0.26), 0.5, 0.52, 0.58, 0.55, SHAPE.SOFT, -0.2, 1.6, FLAG.FADE);
    }
  }

  /** Traînée du tourmentin qui fonce : petits carrés rouges et gris qui s'éteignent. */
  vexTrail(x, y, z) {
    for (let i = 0; i < 2; i++) {
      const red = i === 0;
      this.pool.spawn(x + rnd(-0.1, 0.1), y + rnd(-0.1, 0.1), z + rnd(-0.1, 0.1), 0, rnd(-0.1, 0.1), 0,
        rnd(0.3, 0.5), rnd(0.05, 0.08), red ? 1 : 0.6, red ? 0.25 : 0.64, red ? 0.2 : 0.7, 0.9, red ? SHAPE.GLOW : SHAPE.SQUARE, 0, 0, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Le tourmentin s'épuise : il se défait en éclats gris qui retombent. */
  vexFade(x, y, z) {
    for (let i = 0; i < 18; i++) {
      this.pool.spawn(x + rnd(-0.2, 0.2), y + rnd(0.1, 0.6), z + rnd(-0.2, 0.2), rnd(-0.6, 0.6), rnd(-0.2, 0.8), rnd(-0.6, 0.6),
        rnd(0.8, 1.4), rnd(0.04, 0.08), 0.58, 0.62, 0.7, 0.9, SHAPE.SQUARE, 1.2, 1, FLAG.FADE);
    }
  }

  /**
   * Rayon du veilleur en charge : une rangée de carrés le long du trait, violet sombre qui vire au jaune
   * puis au blanc à mesure que `t` (0 → 1) approche du tir ; l'œil scintille.
   */
  laserCharge(x, y, z, tx, ty, tz, t = 0) {
    const dx = tx - x, dy = ty - y, dz = tz - z, len = Math.hypot(dx, dy, dz) || 1;
    const r = 0.45 + 0.55 * t, g = 0.15 + 0.75 * t * t, b = 0.55 * (1 - t) + 0.25 * t * t;
    const step = 0.16, off = (performance.now() / 60) % 1;
    const density = this.pool.density;
    this.pool.density = 1; // le rayon est une ligne : jamais troué, même en qualité réduite
    for (let s = step * off; s < len; s += step) {
      const k = s / len, j = (1 - t) * 0.05;
      this.pool.spawn(x + dx * k + rnd(-j, j), y + dy * k + rnd(-j, j), z + dz * k + rnd(-j, j), 0, 0, 0,
        0.2, 0.08 + t * 0.08, r, g, b, 1, t > 0.6 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 0, FLAG.FADE);
    }
    this.pool.density = density;
    for (let i = 0; i < 2 + Math.floor(t * 4); i++) {
      this.pool.spawn(x + rnd(-0.15, 0.15), y + rnd(-0.15, 0.15), z + rnd(-0.15, 0.15), rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(-0.4, 0.4),
        rnd(0.2, 0.4), rnd(0.06, 0.1), 1, 0.85, 0.35, 1, SHAPE.GLOW, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Tir du rayon : trait blanc-jaune éclatant, gerbe d'étincelles et bulles à l'impact. */
  laserFire(x, y, z, tx, ty, tz) {
    const dx = tx - x, dy = ty - y, dz = tz - z, len = Math.hypot(dx, dy, dz) || 1;
    const density = this.pool.density;
    this.pool.density = 1;
    for (let s = 0; s < len; s += 0.1) {
      const k = s / len;
      this.pool.spawn(x + dx * k, y + dy * k, z + dz * k, 0, 0, 0, 0.3, 0.16, 1, 0.96, 0.7, 1, SHAPE.GLOW, 0, 0, FLAG.FADE | FLAG.SHRINK);
      if (k > 0.05) this.pool.spawn(x + dx * k, y + dy * k, z + dz * k, 0, 0, 0, 0.18, 0.3, 1, 0.85, 0.35, 0.5, SHAPE.GLOW, 0, 0, FLAG.FADE);
    }
    this.pool.density = density;
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), s = rnd(2, 5), c = Math.sqrt(1 - e * e);
      this.pool.spawn(tx, ty, tz, Math.cos(a) * c * s, e * s, Math.sin(a) * c * s,
        rnd(0.3, 0.6), rnd(0.05, 0.1), 1, rnd(0.7, 0.95), 0.3, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, 3, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 10; i++) {
      this.pool.spawn(tx + rnd(-0.4, 0.4), ty + rnd(-0.4, 0.4), tz + rnd(-0.4, 0.4), 0, rnd(0.6, 1.4), 0,
        rnd(0.8, 1.4), rnd(0.06, 0.12), 0.85, 0.93, 1, 0.8, SHAPE.BUBBLE, 0, 0, FLAG.WATER_ONLY | FLAG.FADE);
    }
  }

  /** Souffle du saccageur qui rugit : bave et vapeur projetées devant la gueule. */
  roaring(x, y, z, yaw = 0) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let i = 0; i < 4; i++) {
      const s = rnd(2, 4);
      this.pool.spawn(x, y, z, fx * s + rnd(-0.8, 0.8), rnd(-0.2, 0.8), fz * s + rnd(-0.8, 0.8),
        rnd(0.5, 0.9), rnd(0.16, 0.28), 0.78, 0.76, 0.72, 0.5, SHAPE.SOFT, -0.2, 1.4, FLAG.FADE);
    }
    this.pool.spawn(x, y - 0.1, z, fx * 2 + rnd(-0.5, 0.5), rnd(0.5, 1.5), fz * 2 + rnd(-0.5, 0.5),
      rnd(0.5, 0.8), 0.05, 0.88, 0.9, 0.86, 0.9, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.COLLIDE | FLAG.SHRINK);
  }

  /** Onde du rugissement : deux anneaux de carrés qui filent au ras du sol, poussière soulevée, cailloux qui sautent. */
  roarWave(x, y, z, range = 6) {
    const light = this.lightAt(x, y + 0.5, z);
    for (const [n, speed, yy, col] of [[64, range * 2.4, 0.15, 0.82], [48, range * 1.6, 0.55, 0.7]]) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * 0.8, y + yy, z + Math.sin(a) * 0.8, Math.cos(a) * speed, 0.3, Math.sin(a) * speed,
          0.42, 0.13, col * light, col * light * 0.97, col * light * 0.9, 1, SHAPE.SQUARE, 0, 2.2, FLAG.FADE | FLAG.SHRINK);
      }
    }
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(2, range * 1.4);
      this.pool.spawn(x + Math.cos(a), y + 0.2, z + Math.sin(a), Math.cos(a) * s, rnd(0.2, 1.2), Math.sin(a) * s,
        rnd(1.2, 2), rnd(0.3, 0.5), 0.6 * light, 0.55 * light, 0.48 * light, 0.45, SHAPE.SOFT, -0.05, 1.6, FLAG.FADE);
    }
    for (let i = 0; i < 24; i++) {
      const a = rnd(0, Math.PI * 2), rr = rnd(1, range);
      this.pool.spawn(x + Math.cos(a) * rr, y + 0.1, z + Math.sin(a) * rr, rnd(-0.5, 0.5), rnd(3, 6), rnd(-0.5, 0.5),
        rnd(0.6, 1), rnd(0.06, 0.12), 0.45 * light, 0.42 * light, 0.38 * light, 1, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Ruée du nautile monté : cône de bulles derrière lui, sillage clair. */
  nautileDash(x, y, z, yaw = 0, pitch = 0) {
    const k = Math.cos(pitch), fx = Math.sin(yaw) * k, fy = Math.sin(pitch), fz = Math.cos(yaw) * k;
    for (let i = 0; i < 40; i++) {
      const s = rnd(2, 5), spread = 1.4;
      this.pool.spawn(x - fx * 0.8, y - fy * 0.8, z - fz * 0.8, -fx * s + rnd(-spread, spread), -fy * s + rnd(-spread, spread) + 0.6, -fz * s + rnd(-spread, spread),
        rnd(0.8, 1.6), rnd(0.05, 0.14), 0.85, 0.93, 1, 0.85, SHAPE.BUBBLE, -1.2, 2, FLAG.WATER_ONLY | FLAG.FADE);
    }
    for (let i = 0; i < 12; i++) {
      this.pool.spawn(x - fx * rnd(0.5, 2), y - fy * rnd(0.5, 2), z - fz * rnd(0.5, 2), 0, 0, 0,
        rnd(0.5, 0.9), rnd(0.2, 0.3), 0.75, 0.9, 1, 0.35, SHAPE.SOFT, 0, 0, FLAG.FADE);
    }
  }

  /** Malédiction du grand veilleur : volute de carrés gris-vert qui s'enroule autour du joueur. */
  curse(x, y, z) {
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 4, rr = 1.2 - i * 0.02;
      this.pool.spawn(x + Math.cos(a) * rr, y + i * 0.05, z + Math.sin(a) * rr, -Math.sin(a) * 0.8, 0.3, Math.cos(a) * 0.8,
        rnd(1, 1.6), rnd(0.06, 0.1), 0.42, 0.58, 0.48, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, -0.1, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  // ─── Lot 6d : profondeurs ───────────────────────────────────────────────────────────────────────

  /** Vibration perçue par le guetteur : un carré cyan file de la source vers ses oreilles, en laissant une traînée. */
  vibration(x, y, z, tx, ty, tz) {
    const dx = tx - x, dy = ty - y, dz = tz - z, len = Math.hypot(dx, dy, dz) || 1, sp = 14, life = len / sp;
    this.pool.spawn(x, y, z, dx / len * sp, dy / len * sp, dz / len * sp, life, 0.16, 0.35, 0.95, 0.9, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
    this.pool.spawn(x, y, z, dx / len * sp, dy / len * sp, dz / len * sp, life, 0.09, 0.8, 1, 1, 1, SHAPE.SQUARE, 0, 0, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6, 0.5, 0.07, 0.3, 0.85, 0.85, 1, SHAPE.SQUARE, 0, 2.5, FLAG.FADE);
    }
  }

  /** Le guetteur renifle : des volutes cyan sont aspirées vers sa tête. */
  sniff(x, y, z) {
    for (let i = 0; i < 10; i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(0.8, 1.4);
      this.pool.spawn(x + Math.cos(a) * r, y + rnd(-0.3, 0.3), z + Math.sin(a) * r, -Math.cos(a) * r * 1.6, 0, -Math.sin(a) * r * 1.6,
        0.6, rnd(0.05, 0.08), 0.4, 0.9, 0.88, 0.8, SHAPE.SQUARE, 0, 0, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Le guetteur se met en colère : souffle sombre et étincelles d'âmes. */
  guetteurRoar(x, y, z) {
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-0.4, 0.8), s = rnd(2, 5);
      this.pool.spawn(x, y, z, Math.cos(a) * s, e * s, Math.sin(a) * s, rnd(0.4, 0.9), rnd(0.06, 0.12),
        i % 3 ? 0.08 : 0.35, i % 3 ? 0.18 : 0.95, i % 3 ? 0.22 : 0.9, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Charge de l'onde sonore : des carrés cyan convergent en spirale vers la poitrine. `t` : 0 → 1. */
  sonicCharge(x, y, z, t = 0) {
    for (let i = 0; i < 6 + Math.floor(t * 8); i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(1, 2) * (1.2 - t * 0.5), up = rnd(-0.8, 0.8);
      this.pool.spawn(x + Math.cos(a) * r, y + up, z + Math.sin(a) * r, (-Math.cos(a) - Math.sin(a) * 0.8) * r * 2.6, -up * 2.6, (-Math.sin(a) + Math.cos(a) * 0.8) * r * 2.6,
        0.38, rnd(0.06, 0.11), 0.3 + t * 0.6, 0.95, 0.92, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 0, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /**
   * Onde sonore : une rafale d'anneaux de carrés, perpendiculaires au trait, qui partent de la poitrine
   * du guetteur et vont s'élargissant jusqu'à la cible, puis un éclat à l'impact.
   */
  sonicBoom(x, y, z, tx, ty, tz) {
    const dx = tx - x, dy = ty - y, dz = tz - z, len = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / len, fy = dy / len, fz = dz / len;
    // Base orthonormée autour du trait.
    let ux = -fz, uy = 0, uz = fx; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const vx = fy * uz - fz * uy, vy = fz * ux - fx * uz, vz = fx * uy - fy * ux;
    const density = this.pool.density;
    this.pool.density = 1; // l'onde est une forme : jamais trouée
    for (let s = 0.8, k = 0; s < len; s += 0.7, k++) {
      const r = 0.25 + s * 0.05, n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * 0.3, c = Math.cos(a) * r, sn = Math.sin(a) * r;
        const px = x + fx * s + ux * c + vx * sn, py = y + fy * s + uy * c + vy * sn, pz = z + fz * s + uz * c + vz * sn;
        this.pool.spawn(px, py, pz, (ux * c + vx * sn) * 1.5, (uy * c + vy * sn) * 1.5, (uz * c + vz * sn) * 1.5,
          0.45 + s * 0.02, 0.11, 0.42, 0.98, 0.94, 1, (i + k) % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
      }
    }
    this.pool.density = density;
    for (let i = 0; i < 24; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), sp = rnd(2, 5), c = Math.sqrt(1 - e * e);
      this.pool.spawn(tx, ty, tz, Math.cos(a) * c * sp, e * sp, Math.sin(a) * c * sp, rnd(0.3, 0.6), rnd(0.06, 0.12), 0.5, 1, 0.95, 1, SHAPE.GLOW, 0, 2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  // --- Lot 6e : nuageons, automate de cuivre, gélisoufre, flétrisseur -------------------------------------------

  /** Couleur [r, g, b] (0 à 1) d'un objet : celle du bloc, ou celle de son icône. */
  itemColor(id) {
    const it = getItem(id);
    if (it && typeof it.block === 'number' && BLOCK_DEFS[it.block]) return BLOCK_DEFS[it.block].side;
    const hex = it?.icon?.color;
    if (typeof hex === 'string' && hex[0] === '#') {
      const n = parseInt(hex.slice(1), 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }
    return [0.85, 0.78, 0.6];
  }

  /** Spectre desséché qui boit : gouttelettes bleues aspirées de tous côtés, bulles qui remontent sa peau. */
  hydrate(x, y, z, stage = 1) {
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < 14 + stage * 6; i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(0.9, 1.6), h = rnd(-0.5, 0.5);
      this.pool.spawn(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, -Math.cos(a) * r * 2.4, -h * 2.4, -Math.sin(a) * r * 2.4,
        0.42, rnd(0.05, 0.08), 0.45 * light, 0.7 * light, 1.0 * light, 0.95, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 0, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 6 + stage * 3; i++) {
      this.pool.spawn(x + rnd(-0.45, 0.45), y + rnd(-0.5, 0.2), z + rnd(-0.45, 0.45), 0, rnd(0.6, 1.4), 0,
        rnd(0.6, 1.1), rnd(0.04, 0.07), 0.85, 0.95, 1, 0.9, SHAPE.BUBBLE, -0.5, 0.5, FLAG.FADE);
    }
  }

  /**
   * Éclosion du nuageonnet : la peau sèche éclate en écailles grises qui retombent, une gerbe d'eau gicle,
   * un nuage de bouffées blanches s'arrondit, une couronne d'étincelles tourne et s'élève.
   */
  cloudBirth(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < 28; i++) {
      const g = rnd(0.48, 0.62);
      this.pool.spawn(x + rnd(-0.4, 0.4), y + rnd(-0.4, 0.4), z + rnd(-0.4, 0.4), rnd(-3.5, 3.5), rnd(2, 6), rnd(-3.5, 3.5),
        rnd(0.9, 1.5), rnd(0.07, 0.12), g * light, g * 0.93 * light, g * 0.86 * light, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      this.pool.spawn(x, y - 0.3, z, Math.cos(a) * 4, rnd(3, 5), Math.sin(a) * 4, rnd(0.6, 0.9), rnd(0.05, 0.08),
        0.55 * light, 0.78 * light, 1 * light, 0.9, SHAPE.SQUARE, GRAVITY, 0.8, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-0.6, 1), c = Math.sqrt(1 - e * e), sp = rnd(1, 2.4), w = rnd(0.9, 1);
      this.pool.spawn(x, y, z, Math.cos(a) * c * sp, e * sp + 0.5, Math.sin(a) * c * sp, rnd(1.2, 2), rnd(0.3, 0.55),
        w * light, w * light, light, 0.75, SHAPE.SOFT, -0.2, 1.8, FLAG.FADE, 1.6);
    }
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2, r = 0.9;
      this.pool.spawn(x + Math.cos(a) * r, y + i * 0.03, z + Math.sin(a) * r, -Math.sin(a) * 2.2, 1.8, Math.cos(a) * 2.2,
        rnd(0.8, 1.2), rnd(0.06, 0.1), 1, 1, 0.85, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 1, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Le nuageonnet devient grand : une explosion de bouffées blanches en anneau, puis une pluie d'étincelles. */
  cloudGrow(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 6, rnd(-0.5, 0.5), Math.sin(a) * 6, rnd(0.8, 1.2), rnd(0.12, 0.2),
        light, light, light, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 36; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), c = Math.sqrt(1 - e * e), sp = rnd(1.5, 3.5);
      this.pool.spawn(x + Math.cos(a) * c, y + e, z + Math.sin(a) * c, Math.cos(a) * c * sp, e * sp, Math.sin(a) * c * sp,
        rnd(1.4, 2.2), rnd(0.5, 0.9), 0.97 * light, 0.98 * light, light, 0.7, SHAPE.SOFT, -0.1, 1.6, FLAG.FADE, 1.7);
    }
    for (let i = 0; i < 26; i++) {
      this.pool.spawn(x + rnd(-2, 2), y + rnd(1, 2.5), z + rnd(-2, 2), rnd(-0.4, 0.4), rnd(-1.2, -0.4), rnd(-0.4, 0.4),
        rnd(1, 1.8), rnd(0.06, 0.1), 1, 0.95, 0.7, 1, SHAPE.GLOW, 0.5, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Boule de neige donnée : flocons qui jaillissent et petits cœurs. */
  cloudFeed(x, y, z, w = 1) {
    for (let i = 0; i < 18; i++) {
      this.pool.spawn(x + rnd(-0.3, 0.3) * w, y + rnd(-0.2, 0.3) * w, z + rnd(-0.3, 0.3) * w, rnd(-2, 2), rnd(1, 3.5), rnd(-2, 2),
        rnd(0.7, 1.2), rnd(0.05, 0.09), 0.96, 0.98, 1, 1, SHAPE.SQUARE, GRAVITY * 0.4, 0.6, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 3; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4) * w, y + w * 0.4, z + rnd(-0.4, 0.4) * w, 0, 1.2, 0,
        rnd(0.9, 1.4), rnd(0.2, 0.26), 0.95, 0.4, 0.55, 1, SHAPE.HEART, 0, 0.6, FLAG.FADE);
    }
  }

  /** Harnais posé (ou ôté) : lanières de cuir et éclats de laiton qui tombent autour du dos. */
  harness(x, y, z, w = 3.6, off = false) {
    for (let i = 0; i < 26; i++) {
      const a = rnd(0, Math.PI * 2), r = w * 0.5 * rnd(0.6, 1);
      const brass = i % 4 === 0;
      this.pool.spawn(x + Math.cos(a) * r, y + rnd(0, 0.4), z + Math.sin(a) * r, Math.cos(a) * (off ? 2 : -0.5), off ? 2.5 : -0.4, Math.sin(a) * (off ? 2 : -0.5),
        rnd(0.6, 1), rnd(0.06, 0.1), brass ? 0.95 : 0.55, brass ? 0.78 : 0.36, brass ? 0.3 : 0.2, 1, brass ? SHAPE.GLOW : SHAPE.SQUARE,
        off ? GRAVITY : 2, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Nuageon en vol sous son cavalier : traînée de bouffées sous le ventre. */
  cloudTrail(x, y, z, w = 3.6) {
    const light = this.lightAt(x, y + 1, z);
    for (let i = 0; i < 2; i++) {
      this.pool.spawn(x + rnd(-0.5, 0.5) * w, y + rnd(0, 0.4), z + rnd(-0.5, 0.5) * w, rnd(-0.3, 0.3), -0.4, rnd(-0.3, 0.3),
        rnd(0.8, 1.3), rnd(0.25, 0.45), 0.95 * light, 0.96 * light, light, 0.5, SHAPE.SOFT, 0, 1.4, FLAG.FADE, 1.5);
    }
  }

  /**
   * Naissance de l'automate : éclats de citrouille, gerbe d'étincelles de cuivre qui monte en spirale,
   * arcs électriques en zigzag jusqu'au paratonnerre, éclair blanc.
   */
  golemBuild(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 20; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4), y + 1.4 + rnd(-0.3, 0.3), z + rnd(-0.4, 0.4), rnd(-3, 3), rnd(1, 4), rnd(-3, 3),
        rnd(0.8, 1.3), rnd(0.06, 0.11), 0.9, 0.52, 0.12, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 40; i++) {
      const a = i * 0.5, r = 0.7 - i * 0.012;
      this.pool.spawn(x + Math.cos(a) * r, y + i * 0.04, z + Math.sin(a) * r, -Math.sin(a) * 3, 2.5, Math.cos(a) * 3,
        rnd(0.5, 0.9), rnd(0.05, 0.09), 1, rnd(0.55, 0.75), 0.3, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
    for (let arc = 0; arc < 3; arc++) {
      let px = x + rnd(-1.5, 1.5), py = y + 3.2, pz = z + rnd(-1.5, 1.5);
      const tx = x, ty = y + 1.25, tz = z;
      for (let s = 0; s < 10; s++) {
        const k = (s + 1) / 10;
        const nx = px + (tx - px) * 0.3 + rnd(-0.2, 0.2), ny = py + (ty - py) * 0.3, nz = pz + (tz - pz) * 0.3 + rnd(-0.2, 0.2);
        for (let j = 0; j < 3; j++) {
          const f = j / 3;
          this.pool.spawn(px + (nx - px) * f, py + (ny - py) * f, pz + (nz - pz) * f, 0, 0, 0, 0.18 + arc * 0.06, 0.07, 0.75, 0.92, 1, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
        }
        px = nx; py = ny; pz = nz;
        if (k > 1) break;
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.pool.spawn(x, y + 1.25, z, Math.cos(a) * 5, rnd(-1, 1), Math.sin(a) * 5, 0.3, 0.1, 1, 1, 0.95, 1, SHAPE.GLOW, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Objets qui volent en arc d'un coffre aux mains de l'automate (ou l'inverse) : carrés à leurs couleurs. */
  itemArc(fx, fy, fz, tx, ty, tz, id) {
    const c = this.itemColor(id), light = this.lightAt(fx, fy, fz);
    const dx = tx - fx, dz = tz - fz, life = 0.45;
    for (let i = 0; i < 12; i++) {
      const delay = i * 0.02, t = life - delay;
      const vx = dx / t, vz = dz / t, vy = (ty - fy) / t + GRAVITY * 0.5 * 0.4 * t;
      const k = light * rnd(0.85, 1.1);
      this.pool.spawn(fx + rnd(-0.12, 0.12), fy + rnd(-0.1, 0.1), fz + rnd(-0.12, 0.12), vx, vy, vz, t, rnd(0.07, 0.11),
        c[0] * k, c[1] * k, c[2] * k, 1, SHAPE.SQUARE, GRAVITY * 0.4, 0, FLAG.SHRINK);
    }
    for (let i = 0; i < 6; i++) {
      this.pool.spawn(fx + rnd(-0.3, 0.3), fy, fz + rnd(-0.3, 0.3), rnd(-0.4, 0.4), rnd(0.4, 1), rnd(-0.4, 0.4), rnd(0.5, 0.9), rnd(0.12, 0.2),
        0.8 * light, 0.78 * light, 0.72 * light, 0.5, SHAPE.SOFT, 0, 1, FLAG.FADE);
    }
  }

  /** Cuivre : la patine s'étend (flocons vert-de-gris), statue (poussière grise et anneau qui descend),
   * décapage (copeaux orange en vrille), cire (gouttes de miel et reflets dorés). */
  copper(x, y, z, kind) {
    const light = this.lightAt(x, y + 0.5, z);
    if (kind === 'oxidize') {
      for (let i = 0; i < 16; i++) {
        const a = rnd(0, Math.PI * 2);
        this.pool.spawn(x + Math.cos(a) * 0.4, y + rnd(0.1, 1), z + Math.sin(a) * 0.4, -Math.sin(a) * 1.2, rnd(0.2, 0.8), Math.cos(a) * 1.2,
          rnd(0.8, 1.3), rnd(0.04, 0.07), 0.36 * light, 0.72 * light, 0.58 * light, 1, SHAPE.SQUARE, -0.4, 1, FLAG.FADE | FLAG.SHRINK);
      }
      return;
    }
    if (kind === 'statue') {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        this.pool.spawn(x + Math.cos(a) * 0.5, y + 1.3, z + Math.sin(a) * 0.5, 0, -1.4, 0, 0.9, 0.08, 0.5 * light, 0.62 * light, 0.56 * light, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
      }
      for (let i = 0; i < 14; i++) {
        this.pool.spawn(x + rnd(-0.4, 0.4), y + rnd(0, 1), z + rnd(-0.4, 0.4), rnd(-0.5, 0.5), rnd(0, 0.5), rnd(-0.5, 0.5),
          rnd(1, 1.6), rnd(0.15, 0.25), 0.55 * light, 0.6 * light, 0.56 * light, 0.5, SHAPE.SOFT, 0.5, 1, FLAG.FADE);
      }
      return;
    }
    if (kind === 'wax') {
      for (let i = 0; i < 14; i++) {
        this.pool.spawn(x + rnd(-0.35, 0.35), y + rnd(0.2, 1), z + rnd(-0.35, 0.35), 0, rnd(-0.5, 0), 0,
          rnd(0.8, 1.3), rnd(0.05, 0.08), 1, 0.72, 0.18, 1, SHAPE.SQUARE, GRAVITY * 0.3, 1.5, FLAG.COLLIDE | FLAG.SHRINK);
      }
      for (let i = 0; i < 10; i++) {
        this.pool.spawn(x + rnd(-0.4, 0.4), y + rnd(0.1, 1.1), z + rnd(-0.4, 0.4), 0, 0.3, 0, rnd(0.4, 0.8), rnd(0.06, 0.1), 1, 0.95, 0.6, 1, SHAPE.GLOW, 0, 1, FLAG.FADE | FLAG.SHRINK);
      }
      return;
    }
    for (let i = 0; i < 22; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(1.5, 3.5);
      this.pool.spawn(x, y + rnd(0.3, 0.9), z, Math.cos(a) * sp, rnd(1, 3), Math.sin(a) * sp, rnd(0.6, 1.1), rnd(0.04, 0.08),
        i % 3 ? 0.92 : 0.4, i % 3 ? 0.55 : 0.72, i % 3 ? 0.3 : 0.6, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Gélisoufre : gouttes de gelée au bond, éclaboussure en couronne à l'atterrissage (plus large s'il est lourd). */
  jelly(x, y, z, kind = 'hop', heavy = false) {
    const light = this.lightAt(x, y + 0.5, z);
    const n = kind === 'land' ? (heavy ? 22 : 14) : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd(0, 0.3), sp = kind === 'land' ? (heavy ? 3.5 : 2.5) : 1.2;
      this.pool.spawn(x + Math.cos(a) * 0.4, y + 0.05, z + Math.sin(a) * 0.4, Math.cos(a) * sp, rnd(1, 2.5), Math.sin(a) * sp,
        rnd(0.4, 0.7), rnd(0.05, 0.09), 0.95 * light, 0.85 * light, 0.3 * light, 0.9, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    if (heavy && kind === 'land') {
      for (let i = 0; i < 8; i++) {
        this.pool.spawn(x + rnd(-0.6, 0.6), y + 0.1, z + rnd(-0.6, 0.6), rnd(-1, 1), rnd(0.2, 0.8), rnd(-1, 1), rnd(0.6, 1), rnd(0.2, 0.3),
          0.55 * light, 0.5 * light, 0.42 * light, 0.5, SHAPE.SOFT, 0, 1.5, FLAG.FADE);
      }
    }
  }

  /** Coup de pied dans le gélisoufre « ballon » : étoile d'impact et traînée de gelée. */
  jellyKick(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a + 1) * 2, 0.22, 0.09, 1, 0.95, 0.6, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 4, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
    this.jelly(x, y - 0.5, z, 'land');
  }

  /** Le gélisoufre avale un bloc : des éclats aux couleurs du bloc s'engouffrent dans la gelée, qui frémit. */
  jellyAbsorb(x, y, z, num) {
    const density = this.pool.density;
    this.pool.density = 1;
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < 30; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), c = Math.sqrt(1 - e * e), r = rnd(0.9, 1.4);
      const sx = Math.cos(a) * c * r, sy = e * r, sz = Math.sin(a) * c * r;
      if (num !== undefined && BLOCK_DEFS[num]) {
        const col = Math.random() < 0.35 ? BLOCK_DEFS[num].top : BLOCK_DEFS[num].side, k = light * rnd(0.8, 1.05);
        this.pool.spawn(x + sx, y + sy, z + sz, -sx * 2.4, -sy * 2.4, -sz * 2.4, 0.4, rnd(0.06, 0.1), col[0] * k, col[1] * k, col[2] * k, 1, SHAPE.SQUARE, 0, 0, FLAG.SHRINK);
      }
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.55, y, z + Math.sin(a) * 0.55, Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5, 0.35, 0.07, 1, 0.92, 0.4, 1, SHAPE.GLOW, 0, 2, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Le gélisoufre rend son bloc : gros éclats projetés et bouffée jaune. */
  jellyEject(x, y, z) {
    for (let i = 0; i < 14; i++) {
      this.pool.spawn(x, y, z, rnd(-2.5, 2.5), rnd(2, 4), rnd(-2.5, 2.5), rnd(0.5, 0.9), rnd(0.06, 0.1), 0.98, 0.88, 0.35, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Éveil du flétrisseur : le T des âmes s'effondre en sable, des âmes bleues s'en échappent en spirale. */
  witherSummon(x, y, z, ax, az) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let k = -1; k <= 1; k++) {
      for (let i = 0; i < 14; i++) {
        this.pool.spawn(x + k * ax + rnd(-0.5, 0.5), y + rnd(0, 1), z + k * az + rnd(-0.5, 0.5), rnd(-1, 1), rnd(-0.5, 1), rnd(-1, 1),
          rnd(0.8, 1.4), rnd(0.07, 0.12), 0.33, 0.25, 0.18, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
      }
    }
    for (let i = 0; i < 40; i++) {
      const a = i * 0.45, r = 1.6 - i * 0.03;
      this.pool.spawn(x + Math.cos(a) * r, y - 0.5 + i * 0.06, z + Math.sin(a) * r, -Math.sin(a) * 2, 1.5, Math.cos(a) * 2,
        rnd(1, 1.6), rnd(0.07, 0.12), 0.35, 0.7, 1, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, -0.5, 1, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 18; i++) {
      this.pool.spawn(x + rnd(-1, 1), y + rnd(-0.5, 1.5), z + rnd(-1, 1), rnd(-0.3, 0.3), rnd(0.5, 1.2), rnd(-0.3, 0.3),
        rnd(1.5, 2.5), rnd(0.35, 0.6), 0.08, 0.08, 0.1, 0.65, SHAPE.SOFT, -0.2, 0.8, FLAG.FADE, 1.6);
    }
    this.pool.density = density;
  }

  /** Charge du flétrisseur (`t` 0 → 1) : spirales de carrés bleus aspirés, éclairs, fumée noire au sol. */
  witherCharge(x, y, z, t = 0) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 6 + Math.floor(t * 12); i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(2.5, 4.5) * (1.1 - t * 0.4), up = rnd(-1.5, 1.5);
      this.pool.spawn(x + Math.cos(a) * r, y + up, z + Math.sin(a) * r, (-Math.cos(a) - Math.sin(a)) * r * 2, -up * 2, (-Math.sin(a) + Math.cos(a)) * r * 2,
        0.45, rnd(0.07, 0.13), 0.25 + t * 0.5, 0.5 + t * 0.4, 1, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 0, FLAG.FADE | FLAG.SHRINK);
    }
    if (Math.random() < 0.25 + t * 0.5) {
      // Éclair : un zigzag de lueurs entre le corps et un point au hasard.
      let px = x, py = y, pz = z;
      const a = rnd(0, Math.PI * 2), len = rnd(1.5, 3);
      for (let s = 0; s < 8; s++) {
        px += Math.cos(a) * len / 8 + rnd(-0.15, 0.15); py += rnd(-0.25, 0.25); pz += Math.sin(a) * len / 8 + rnd(-0.15, 0.15);
        this.pool.spawn(px, py, pz, 0, 0, 0, 0.15, 0.09, 0.8, 0.9, 1, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
      }
    }
    this.pool.density = density;
    this.pool.spawn(x + rnd(-1, 1), y - 1.8, z + rnd(-1, 1), rnd(-0.3, 0.3), rnd(0.3, 0.8), rnd(-0.3, 0.3), rnd(1.2, 2), rnd(0.35, 0.55), 0.06, 0.06, 0.08, 0.6, SHAPE.SOFT, -0.1, 0.8, FLAG.FADE, 1.5);
  }

  /** Naissance du flétrisseur : sphère de carrés bleus et blancs qui s'ouvre, onde au ras du sol, âmes, fumée noire. */
  witherBirth(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 120; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), c = Math.sqrt(1 - e * e), sp = rnd(9, 13);
      const w = i % 4 === 0;
      this.pool.spawn(x, y, z, Math.cos(a) * c * sp, e * sp, Math.sin(a) * c * sp, rnd(0.6, 0.9), rnd(0.12, 0.2),
        w ? 0.9 : 0.3, w ? 0.95 : 0.55, 1, 1, w ? SHAPE.GLOW : SHAPE.SQUARE, 0, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      this.pool.spawn(x, y - 1.5, z, Math.cos(a) * 14, 0.5, Math.sin(a) * 14, 0.8, 0.18, 0.4, 0.65, 1, 1, i % 2 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 40; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(1, 4);
      this.pool.spawn(x + Math.cos(a) * 1.5, y + rnd(-1, 1), z + Math.sin(a) * 1.5, Math.cos(a) * sp, rnd(1, 4), Math.sin(a) * sp,
        rnd(2, 3.5), rnd(0.5, 0.9), 0.05, 0.05, 0.07, 0.75, SHAPE.SOFT, -0.3, 1.2, FLAG.FADE, 1.8);
    }
    for (let i = 0; i < 30; i++) {
      this.pool.spawn(x + rnd(-3, 3), y + rnd(-1, 1), z + rnd(-3, 3), rnd(-0.3, 0.3), rnd(1.5, 3), rnd(-0.3, 0.3),
        rnd(1.5, 2.5), rnd(0.08, 0.13), 0.4, 0.8, 1, 1, SHAPE.GLOW, -0.6, 0.6, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Crâne en vol : fumée noire (bleue pour le crâne bleu) qui s'effiloche derrière lui. */
  skullTrail(x, y, z, blue = false) {
    this.pool.spawn(x + rnd(-0.08, 0.08), y + rnd(-0.08, 0.08), z + rnd(-0.08, 0.08), rnd(-0.2, 0.2), rnd(0.1, 0.4), rnd(-0.2, 0.2),
      rnd(0.5, 0.8), rnd(0.18, 0.28), blue ? 0.25 : 0.08, blue ? 0.4 : 0.08, blue ? 0.9 : 0.1, 0.7, SHAPE.SOFT, -0.2, 1.2, FLAG.FADE, 1.6);
    this.pool.spawn(x, y, z, rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5), 0.3, rnd(0.05, 0.08),
      blue ? 0.5 : 0.25, blue ? 0.7 : 0.25, blue ? 1 : 0.3, 1, SHAPE.SQUARE, 0, 1, FLAG.FADE | FLAG.SHRINK);
  }

  /** Tir d'un crâne : bouffée noire en anneau devant la bouche, deux étincelles pâles. */
  skullShot(x, y, z, blue = false) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 1.6, Math.sin(a) * 1.6, Math.cos(a + 1.3) * 1.6, 0.4, rnd(0.12, 0.18),
        blue ? 0.3 : 0.1, blue ? 0.45 : 0.1, blue ? 0.9 : 0.12, 0.8, SHAPE.SOFT, 0, 2.5, FLAG.FADE, 1.4);
    }
    for (let i = 0; i < 4; i++) this.pool.spawn(x, y, z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 0.25, 0.06, 0.9, 0.92, 1, 1, SHAPE.GLOW, 0, 2, FLAG.FADE | FLAG.SHRINK);
  }

  /** Impact d'un crâne : éclats d'os noirs et volutes de flétrissement grises. */
  skullHit(x, y, z, blue = false) {
    for (let i = 0; i < 18; i++) {
      this.pool.spawn(x, y, z, rnd(-4, 4), rnd(1, 5), rnd(-4, 4), rnd(0.6, 1), rnd(0.06, 0.1), blue ? 0.3 : 0.12, blue ? 0.45 : 0.12, blue ? 0.85 : 0.14, 1,
        SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 10; i++) {
      this.pool.spawn(x + rnd(-0.6, 0.6), y + rnd(-0.3, 0.6), z + rnd(-0.6, 0.6), rnd(-0.4, 0.4), rnd(0.3, 1), rnd(-0.4, 0.4), rnd(1.2, 2), rnd(0.3, 0.5),
        0.2, 0.2, 0.22, 0.6, SHAPE.SOFT, -0.2, 1, FLAG.FADE, 1.5);
    }
  }

  /** Armure du flétrisseur : une coque de carrés bleus se referme sur lui, puis un anneau éclate. */
  witherArmor(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 80; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), c = Math.sqrt(1 - e * e), r = 3;
      const sx = Math.cos(a) * c * r, sy = e * r * 0.9, sz = Math.sin(a) * c * r;
      this.pool.spawn(x + sx, y + sy, z + sz, -sx * 1.6, -sy * 1.6, -sz * 1.6, 0.42, rnd(0.1, 0.15), 0.4, 0.7, 1, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 0, FLAG.FADE);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 8, rnd(-1, 1), Math.sin(a) * 8, 0.5, 0.14, 0.7, 0.85, 1, 1, SHAPE.GLOW, 0, 3, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
  }

  /** Coup qui ricoche sur l'armure (ou pendant la charge) : gerbe d'étincelles bleues. */
  witherDeflect(x, y, z, charging = false) {
    for (let i = 0; i < 14; i++) {
      this.pool.spawn(x, y, z, rnd(-3, 3), rnd(0, 4), rnd(-3, 3), rnd(0.3, 0.6), rnd(0.05, 0.08),
        charging ? 0.5 : 0.45, charging ? 0.75 : 0.7, 1, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, GRAVITY * 0.5, 0.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Ruée : cône d'air déchiré au départ, puis traînée noire et bleue derrière lui. */
  witherDash(x, y, z, start = false) {
    if (start) {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        this.pool.spawn(x, y, z, Math.cos(a) * 6, rnd(-1, 1), Math.sin(a) * 6, 0.35, 0.12, 0.6, 0.75, 1, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 3, FLAG.FADE | FLAG.SHRINK);
      }
      return;
    }
    for (let i = 0; i < 4; i++) {
      this.pool.spawn(x + rnd(-0.5, 0.5), y + rnd(-1, 1), z + rnd(-0.5, 0.5), 0, 0, 0, rnd(0.4, 0.7), rnd(0.15, 0.3),
        i % 2 ? 0.08 : 0.3, i % 2 ? 0.08 : 0.5, i % 2 ? 0.1 : 1, 0.8, i % 2 ? SHAPE.SOFT : SHAPE.SQUARE, 0, 0.5, FLAG.FADE);
    }
  }

  /** Renfort : colonne de feu des âmes et fumée noire là où surgit un squelette flétri. */
  witherGuard(x, y, z) {
    for (let i = 0; i < 24; i++) {
      this.pool.spawn(x + rnd(-0.4, 0.4), y + rnd(0, 0.3), z + rnd(-0.4, 0.4), rnd(-0.2, 0.2), rnd(2, 4), rnd(-0.2, 0.2),
        rnd(0.5, 0.9), rnd(0.07, 0.12), 0.3, 0.75, 1, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, -0.5, 0.8, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 8; i++) {
      this.pool.spawn(x + rnd(-0.5, 0.5), y + rnd(0, 1.5), z + rnd(-0.5, 0.5), 0, rnd(0.5, 1), 0, rnd(1, 1.6), rnd(0.3, 0.5), 0.06, 0.06, 0.08, 0.7, SHAPE.SOFT, 0, 1, FLAG.FADE, 1.5);
    }
  }

  /**
   * Mort du flétrisseur : ses os éclatent en une gerbe de carrés noirs, trois colonnes d'âmes jaillissent des
   * crânes, un anneau blanc s'élargit et une étoile pâle reste un instant suspendue.
   */
  witherDeath(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 70; i++) {
      this.pool.spawn(x + rnd(-0.6, 0.6), y + rnd(-1.2, 1.2), z + rnd(-0.6, 0.6), rnd(-5, 5), rnd(2, 7), rnd(-5, 5), rnd(1, 1.8), rnd(0.08, 0.16),
        0.12, 0.12, 0.14, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (const ox of [-1, 0, 1]) {
      for (let i = 0; i < 26; i++) {
        this.pool.spawn(x + ox + rnd(-0.2, 0.2), y + 1.2, z + rnd(-0.2, 0.2), rnd(-0.4, 0.4), rnd(4, 9), rnd(-0.4, 0.4), rnd(0.8, 1.5), rnd(0.08, 0.14),
          0.55, 0.85, 1, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, -1, 1, FLAG.FADE | FLAG.SHRINK);
      }
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 10, 0.2, Math.sin(a) * 10, 0.9, 0.14, 1, 1, 1, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.25 : 0.6;
      this.pool.spawn(x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, 0, 1.8, 0.12, 1, 0.96, 0.85, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
    }
    this.pool.density = density;
  }

  /** Bond de la bourrasque : bouffée de poussière et tourbillon d'air au sol. */
  gustHop(x, y, z) {
    const light = this.lightAt(x, y + 0.5, z);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * 0.3, y + 0.05, z + Math.sin(a) * 0.3, Math.cos(a) * 3 - Math.sin(a), 0.4, Math.sin(a) * 3 + Math.cos(a),
        rnd(0.4, 0.7), rnd(0.12, 0.2), 0.85 * light, 0.88 * light, 0.92 * light, 0.6, SHAPE.SOFT, 0, 2.5, FLAG.FADE);
    }
  }

  /** Charge de vent en vol : une boule de carrés blancs qui tourbillonnent autour de sa course. */
  windTrail(x, y, z, t = 0) {
    for (let i = 0; i < 3; i++) {
      const a = t * 1.3 + (i / 3) * Math.PI * 2, r = 0.22;
      this.pool.spawn(x + Math.cos(a) * r, y + Math.sin(a) * r, z + Math.sin(a + 1) * r, -Math.sin(a) * 2, Math.cos(a) * 2, 0,
        0.25, rnd(0.06, 0.1), 0.88, 0.95, 1, 1, i ? SHAPE.SQUARE : SHAPE.GLOW, 0, 1, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.spawn(x, y, z, 0, 0, 0, 0.12, 0.28, 0.82, 0.92, 1, 0.55, SHAPE.SOFT, 0, 0, FLAG.FADE);
  }

  /** Éclatement de la charge de vent : anneau horizontal de carrés, spirale qui monte, poussière soufflée. */
  windBurst(x, y, z) {
    const density = this.pool.density;
    this.pool.density = 1;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      this.pool.spawn(x, y, z, Math.cos(a) * 9, 0.4, Math.sin(a) * 9, 0.4, 0.12, 0.9, 0.96, 1, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 4, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 30; i++) {
      const a = i * 0.55, r = 0.3 + i * 0.03;
      this.pool.spawn(x + Math.cos(a) * r, y + i * 0.04, z + Math.sin(a) * r, -Math.sin(a) * 4, 3, Math.cos(a) * 4,
        0.6, rnd(0.07, 0.11), 0.8, 0.9, 1, 1, SHAPE.SQUARE, 0, 2.5, FLAG.FADE | FLAG.SHRINK);
    }
    this.pool.density = density;
    for (let i = 0; i < 12; i++) {
      const a = rnd(0, Math.PI * 2);
      this.pool.spawn(x, y, z, Math.cos(a) * 4, rnd(0.5, 1.5), Math.sin(a) * 4, rnd(0.6, 1), rnd(0.25, 0.4), 0.9, 0.93, 0.98, 0.45, SHAPE.SOFT, 0, 2, FLAG.FADE);
    }
  }

  /** Souche errante : éclats d'écorce (elle se fige ou se remet en marche). */
  barkChips(x, y, z, n = 6, h = 2.7) {
    for (let i = 0; i < n; i++) {
      const g = rnd(0.42, 0.6);
      this.pool.spawn(x + rnd(-0.3, 0.3), y + rnd(0.2, h), z + rnd(-0.3, 0.3), rnd(-1, 1), rnd(0, 2), rnd(-1, 1),
        rnd(0.5, 1), rnd(0.05, 0.09), g, g * 0.95, g * 0.85, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Un coup qui ne lui fait rien : gerbe d'étincelles de résine orange. */
  resinSpark(x, y, z) {
    for (let i = 0; i < 14; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-0.2, 1), s = rnd(1.5, 3.5);
      this.pool.spawn(x, y, z, Math.cos(a) * s, e * s, Math.sin(a) * s, rnd(0.4, 0.8), rnd(0.05, 0.09), 1, rnd(0.5, 0.7), 0.15, 1, i % 3 ? SHAPE.SQUARE : SHAPE.GLOW, 9, 0.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Fil de résine du cœur vers sa souche : des carrés orange qui courent le long du trait. */
  resinLine(x, y, z, tx, ty, tz) {
    const dx = tx - x, dy = ty - y, dz = tz - z, len = Math.hypot(dx, dy, dz) || 1, sp = 10;
    for (let i = 0; i < 4; i++) {
      this.pool.spawn(x, y, z, dx / len * sp, dy / len * sp, dz / len * sp, len / sp, 0.1, 1, 0.6 + i * 0.05, 0.15, 1, i ? SHAPE.SQUARE : SHAPE.GLOW, 0, 0, FLAG.FADE);
      x += dx / len * 0.3; y += dy / len * 0.3; z += dz / len * 0.3;
    }
  }

  /** La souche tombe en miettes : écorce qui s'effondre, braises de résine, poussière. */
  stumpCrumble(x, y, z, h = 2.7) {
    this.barkChips(x, y, z, 60, h);
    for (let i = 0; i < 16; i++) {
      this.pool.spawn(x + rnd(-0.3, 0.3), y + rnd(0.5, h), z + rnd(-0.3, 0.3), rnd(-0.6, 0.6), rnd(0.5, 1.5), rnd(-0.6, 0.6),
        rnd(0.8, 1.4), rnd(0.05, 0.08), 1, 0.55, 0.12, 1, SHAPE.GLOW, -0.4, 1, FLAG.FADE | FLAG.SHRINK);
    }
    for (let i = 0; i < 12; i++) {
      this.pool.spawn(x + rnd(-0.5, 0.5), y + rnd(0, h * 0.6), z + rnd(-0.5, 0.5), rnd(-0.4, 0.4), rnd(0.1, 0.5), rnd(-0.4, 0.4),
        rnd(1, 1.8), rnd(0.25, 0.4), 0.55, 0.52, 0.46, 0.5, SHAPE.SOFT, -0.05, 1.2, FLAG.FADE);
    }
  }

  /** Projectile du clapet : petite étoile blanc-jaune qui pulse, traînée de carrés. */
  bulletTrail(x, y, z, t = 0) {
    const k = 0.5 + 0.5 * Math.sin(t * 0.8);
    this.pool.spawn(x, y, z, 0, 0, 0, 0.1, 0.22 + k * 0.08, 1, 0.96, 0.75, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
    this.pool.spawn(x + rnd(-0.08, 0.08), y + rnd(-0.08, 0.08), z + rnd(-0.08, 0.08), 0, 0, 0, 0.5, 0.07, 1, 1, 0.9, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE | FLAG.SHRINK);
  }

  bulletPop(x, y, z) {
    for (let i = 0; i < 18; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(-1, 1), s = rnd(1.5, 3), c = Math.sqrt(1 - e * e);
      this.pool.spawn(x, y, z, Math.cos(a) * c * s, e * s, Math.sin(a) * c * s, rnd(0.3, 0.6), rnd(0.05, 0.09), 1, 0.95, 0.8, 1, i % 2 ? SHAPE.GLOW : SHAPE.SQUARE, 0, 2, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Téléportation du clapet ou apparition de la mite : nuage de carrés violet-gris. */
  shellBlink(x, y, z, purple = false) {
    for (let i = 0; i < 22; i++) {
      const g = rnd(0.5, 0.75);
      this.pool.spawn(x + rnd(-0.5, 0.5), y + rnd(0, 1), z + rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(0.2, 1.2), rnd(-0.6, 0.6),
        rnd(0.5, 0.9), rnd(0.06, 0.1), purple ? 0.6 : g, purple ? 0.3 : g, purple ? 0.8 : g * 1.15, 1, i % 4 ? SHAPE.SQUARE : SHAPE.GLOW, 0, 1.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  mount(x, y, z, w = 1) {
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      this.pool.spawn(x + Math.cos(a) * w * 0.5, y + 0.08, z + Math.sin(a) * w * 0.5, Math.cos(a) * rnd(2, 3.2), rnd(0.3, 1), Math.sin(a) * rnd(2, 3.2),
        rnd(0.5, 0.8), rnd(0.08, 0.14), 0.78, 0.7, 0.55, 0.8, SHAPE.SQUARE, 1, 2.6, FLAG.FADE);
    }
  }

  /** Saut d'une monture : petite gerbe de poussière sous elle. */
  mountJump(x, y, z) {
    for (let i = 0; i < 16; i++) {
      const a = rnd(0, Math.PI * 2);
      this.pool.spawn(x, y + 0.05, z, Math.cos(a) * 2, rnd(0.2, 0.8), Math.sin(a) * 2, rnd(0.35, 0.55), rnd(0.06, 0.1),
        0.76, 0.68, 0.52, 0.8, SHAPE.SQUARE, 1, 2.5, FLAG.FADE);
    }
  }

  /** Laisse attachée : brins de corde qui s'enroulent et se resserrent autour du cou. */
  leashAttach(x, y, z) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 4, r0 = 0.7;
      const c = i % 2 ? [0.78, 0.66, 0.47] : [0.56, 0.42, 0.27];
      this.pool.spawn(x + Math.cos(a) * r0, y + (i / 22 - 0.5) * 0.4, z + Math.sin(a) * r0, -Math.cos(a) * 2.2, 0, -Math.sin(a) * 2.2,
        0.32, 0.08, c[0], c[1], c[2], 1, SHAPE.SQUARE, 0, 0, FLAG.SHRINK);
    }
  }

  /** Laisse qui casse : claquement en étoile au point de rupture, fibres projetées vers les deux bouts. */
  leashSnap(x, y, z, hx, hy, hz) {
    const mx = (x + hx) / 2, my = (y + hy) / 2, mz = (z + hz) / 2;
    this.pool.spawn(mx, my, mz, 0, 0, 0, 0.2, 0.6, 1, 0.95, 0.85, 0.9, SHAPE.GLOW, 0, 0, FLAG.FADE);
    for (const [ex, ey, ez] of [[x, y, z], [hx, hy, hz]]) {
      const dx = ex - mx, dy = ey - my, dz = ez - mz, n = Math.hypot(dx, dy, dz) || 1;
      for (let i = 0; i < 22; i++) {
        const t = Math.random();
        const c = i % 2 ? [0.78, 0.66, 0.47] : [0.56, 0.42, 0.27];
        this.pool.spawn(mx + dx * t, my + dy * t, mz + dz * t, dx / n * rnd(2, 5) + rnd(-1, 1), rnd(0, 2.5), dz / n * rnd(2, 5) + rnd(-1, 1),
          rnd(0.5, 0.9), rnd(0.05, 0.09), c[0], c[1], c[2], 1, SHAPE.SQUARE, GRAVITY, 0.6, FLAG.COLLIDE | FLAG.SHRINK);
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.pool.spawn(mx, my, mz, Math.cos(a) * 3.5, Math.sin(a) * 3.5 * 0.6, Math.sin(a) * 3.5 * 0.4, 0.3, 0.07, 1, 0.92, 0.75, 0.9, SHAPE.SQUARE, 0, 3, FLAG.FADE);
    }
  }

  /** Nœud sur un piquet de barrière : anneau de corde qui se resserre, un peu de poussière de bois. */
  leashKnot(x, y, z) {
    const cx = x + 0.5, cy = y + 0.7, cz = z + 0.5;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      this.pool.spawn(cx + Math.cos(a) * 0.6, cy, cz + Math.sin(a) * 0.6, -Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4,
        0.3, 0.08, 0.78, 0.66, 0.47, 1, SHAPE.SQUARE, 0, 0, FLAG.SHRINK);
    }
    for (let i = 0; i < 8; i++) {
      this.pool.spawn(cx + rnd(-0.2, 0.2), cy, cz + rnd(-0.2, 0.2), rnd(-1, 1), rnd(0.5, 1.5), rnd(-1, 1), rnd(0.4, 0.6), rnd(0.04, 0.07),
        0.62, 0.48, 0.3, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /**
   * Potion qui éclate : éclats de verre blanc, puis un dôme de carrés de la couleur de la potion qui
   * s'ouvre en corolle et retombe ; une persistante laisse en plus une nappe au sol.
   */
  potionSplash(x, y, z, color, lingering = false) {
    const r = ((color >> 16) & 255) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255;
    for (let i = 0; i < 14; i++) {
      this.pool.spawn(x, y, z, rnd(-3, 3), rnd(1.5, 4.5), rnd(-3, 3), rnd(0.4, 0.8), rnd(0.03, 0.06),
        0.92, 0.97, 1, 0.9, SHAPE.SQUARE, GRAVITY, 0.3, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * Math.PI * 2 + rnd(-0.05, 0.05), up = rnd(0.25, 1);
      const s = rnd(2.5, 4.5);
      const k = rnd(0.85, 1.2);
      this.pool.spawn(x, y + 0.1, z, Math.cos(a) * s * (1.1 - up * 0.5), up * 4.5, Math.sin(a) * s * (1.1 - up * 0.5),
        rnd(0.8, 1.3), rnd(0.14, 0.24), Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k), 0.95,
        i % 5 === 0 ? SHAPE.GLOW : SHAPE.SQUARE, 6, 1.4, FLAG.FADE | FLAG.SHRINK);
    }
    if (lingering) for (let i = 0; i < 60; i++) this.potionCloud(x, Math.floor(y) + 0.05, z, 2.6, color, 1);
  }

  /** Nuage de potion persistante : carrés colorés qui montent doucement au-dessus du disque. */
  potionCloud(x, y, z, radius, color, count = 3) {
    const r = ((color >> 16) & 255) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, d = radius * Math.sqrt(Math.random());
      const k = rnd(0.8, 1.15);
      this.pool.spawn(x + Math.cos(a) * d, y + rnd(0, 0.2), z + Math.sin(a) * d, rnd(-0.1, 0.1), rnd(0.25, 0.7), rnd(-0.1, 0.1),
        rnd(0.9, 1.6), rnd(0.14, 0.24), Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k), 0.85,
        Math.random() < 0.2 ? SHAPE.GLOW : SHAPE.SQUARE, -0.15, 0.6, FLAG.FADE, 0.4);
    }
  }

  /** Traînée de la fusée : étincelles chaudes qui tombent et un peu de fumée claire. */
  rocketTrail(x, y, z) {
    for (let i = 0; i < 3; i++) this.spark(x + rnd(-0.05, 0.05), y, z + rnd(-0.05, 0.05), rnd(-0.6, 0.6), rnd(-2.5, -0.5), rnd(-0.6, 0.6), rnd(0.4, 0.8), rnd(0.1, 0.16), 6);
    if (Math.random() < 0.35) this.smoke(x, y - 0.1, z, 0.75, 0.12, 0.9, 0.05);
  }

  /**
   * Gerbe de feu d'artifice : des centaines de carrés lumineux partent selon la forme tirée (sphère,
   * anneau, étoile à cinq branches, saule qui retombe), puis crépitent en petits éclairs blancs.
   */
  fireworkBurst(x, y, z, palette, shape = 'sphere') {
    const n = 240;
    const col = (i) => palette[i % palette.length];
    for (let i = 0; i < n; i++) {
      let dx, dy, dz;
      if (shape === 'anneau') {
        const a = (i / n) * Math.PI * 2;
        dx = Math.cos(a); dy = rnd(-0.08, 0.08); dz = Math.sin(a);
      } else if (shape === 'etoile') {
        const a = (i / n) * Math.PI * 2, arm = Math.abs(Math.cos(a * 2.5));
        const len = 0.45 + 0.55 * arm ** 3;
        dx = Math.cos(a) * len; dy = Math.sin(a) * len; dz = rnd(-0.1, 0.1);
      } else {
        const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u);
        dx = h * Math.cos(a); dy = u; dz = h * Math.sin(a);
      }
      const willow = shape === 'saule';
      const s = willow ? rnd(5, 7) : rnd(8.5, 10.5);
      const [r, g, b] = col(i);
      this.pool.spawn(x, y, z, dx * s, dy * s, dz * s, willow ? rnd(2.2, 3) : rnd(1.3, 2), rnd(0.3, 0.46),
        r, g, b, 1, i % 4 === 0 ? SHAPE.SQUARE : SHAPE.GLOW, willow ? 3.5 : 1.6, willow ? 1.2 : 2.6, FLAG.FADE | FLAG.SHRINK);
    }
    // Éclair central.
    for (let i = 0; i < 8; i++) this.pool.spawn(x, y, z, 0, 0, 0, 0.22, 3.2 - i * 0.3, 1, 1, 0.9, 0.55, SHAPE.GLOW, 0, 0, FLAG.FADE);
    // Crépitement : petits éclairs blancs disséminés là où la gerbe est passée.
    setTimeout(() => {
      for (let i = 0; i < 46; i++) {
        const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u), d = rnd(4, 9);
        this.pool.spawn(x + h * Math.cos(a) * d, y + u * d - 1.2, z + h * Math.sin(a) * d, 0, -0.6, 0, rnd(0.12, 0.3), rnd(0.25, 0.4),
          1, 1, 0.95, 1, SHAPE.GLOW, 0, 0, FLAG.FADE);
      }
    }, 650);
  }

  /**
   * Explosion : poussière et gravats carrés qui retombent (le gros de l'effet, boule de feu en
   * cubes, ondes de choc et champignon, est dans render/explosionFX.js).
   */
  explosion(x, y, z, power = 4) {
    const n = Math.min(70, Math.round(12 + power * 7));
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u);
      const s = rnd(3, 9), shade = rnd(0.18, 0.4);
      this.pool.spawn(x, y, z, h * Math.cos(a) * s, Math.abs(u) * s + 2, h * Math.sin(a) * s,
        rnd(0.8, 1.6), rnd(0.07, 0.16), shade, shade * 0.95, shade * 0.9, 1, SHAPE.SQUARE, GRAVITY, 0.4, FLAG.COLLIDE | FLAG.SHRINK);
    }
    for (let i = 0; i < n * 0.5; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, h = Math.sqrt(1 - u * u);
      const s = rnd(5, 12);
      this.pool.spawn(x, y, z, h * Math.cos(a) * s, u * s + 2, h * Math.sin(a) * s, rnd(0.4, 0.9), rnd(0.06, 0.12),
        1.0, rnd(0.45, 0.75), 0.15, 1, SHAPE.SQUARE, 12, 0.5, FLAG.FADE | FLAG.SHRINK);
    }
  }

  /** Créature blessée : éclats rouge sombre. */
  mobHurt(x, y, z, count = 9) {
    const light = this.lightAt(x, y, z);
    for (let i = 0; i < count; i++) {
      const k = light * rnd(0.7, 1.1);
      this.pool.spawn(x + rnd(-0.25, 0.25), y + rnd(-0.2, 0.3), z + rnd(-0.25, 0.25), rnd(-1.6, 1.6), rnd(0.8, 2.8), rnd(-1.6, 1.6),
        rnd(0.3, 0.6), rnd(0.05, 0.09), 0.7 * k, 0.07 * k, 0.07 * k, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.COLLIDE | FLAG.SHRINK);
    }
  }

  /** Créature morte : nuage blanc qui se dissipe. */
  mobDeath(x, y, z, count = 18) {
    const light = 0.35 + 0.65 * this.lightAt(x, y, z);
    for (let i = 0; i < count; i++) {
      const s = light * rnd(0.8, 1);
      this.pool.spawn(x + rnd(-0.45, 0.45), y + rnd(-0.4, 0.5), z + rnd(-0.45, 0.45), rnd(-0.5, 0.5), rnd(0.1, 0.8), rnd(-0.5, 0.5),
        rnd(0.6, 1.2), rnd(0.2, 0.34), s, s, s, 0.75, SHAPE.SOFT, -0.2, 1.2, FLAG.FADE, 0.8);
    }
  }

  /**
   * Émetteurs continus : fumée et étincelles des torches, bulles autour du joueur sous l'eau,
   * braises au-dessus de la lave.
   * @param around Surroundings (src/audio/surroundings.js) ou null
   * @param eye    position de la caméra
   */
  emitAmbient(dt, around, eye, headInWater) {
    if (around) {
      const t = around.torches;
      for (let i = 0; i < around.torchCount; i++) {
        const x = t[i * 3], y = t[i * 3 + 1] + 0.22, z = t[i * 3 + 2];
        if (Math.random() < dt * 1.3) this.smoke(x + rnd(-0.03, 0.03), y, z + rnd(-0.03, 0.03), 0.28, 0.09, 1.1, 0.04);
        if (Math.random() < dt * 0.9) this.spark(x, y - 0.05, z, rnd(-0.25, 0.25), rnd(0.4, 1), rnd(-0.25, 0.25), rnd(0.3, 0.6), 0.05, 1.5);
      }
      if (around.lavaCount > 0 && around.lava.distance < 14) {
        this.acc.lava += dt * Math.min(4, 0.6 + around.lavaCount * 0.05);
        while (this.acc.lava >= 1) {
          this.acc.lava -= 1;
          const l = around.lava;
          this.spark(l.x + rnd(-0.5, 0.5), l.y + 0.45, l.z + rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(1.5, 4), rnd(-0.6, 0.6), rnd(0.5, 1.1), rnd(0.06, 0.11), 7);
        }
      }
      // Bulles qui éclatent à la surface de la lave.
      const tops = around.lavaTopCount ?? 0;
      if (tops > 0) {
        this.acc.pops += dt * Math.min(5, tops * 0.12);
        while (this.acc.pops >= 1) {
          this.acc.pops -= 1;
          const k = Math.floor(Math.random() * tops) * 3, L = around.lavaTops;
          this.lavaPop(L[k] + rnd(-0.4, 0.4), L[k + 1], L[k + 2] + rnd(-0.4, 0.4));
        }
      }
      // Feux : braises qui montent, fumée sombre, étincelles qui crépitent.
      const fires = around.fireCount ?? 0;
      const F = around.fires;
      const share = fires > 16 ? 16 / fires : 1; // un grand incendie ne sature pas le pool
      for (let i = 0; i < fires; i++) {
        const x = F[i * 4], y = F[i * 4 + 1], z = F[i * 4 + 2], soul = F[i * 4 + 3] > 0.5;
        if (Math.random() < dt * 3 * share) this.ember(x + rnd(-0.4, 0.4), y + rnd(0.2, 0.9), z + rnd(-0.4, 0.4), soul);
        if (!soul && Math.random() < dt * 1.4 * share) this.fireSmoke(x + rnd(-0.3, 0.3), y + rnd(1, 1.4), z + rnd(-0.3, 0.3));
        if (Math.random() < dt * 0.35 * share) this.fireSpread(x - 0.5, y, z - 0.5);
      }
      const furn = around.furnaceCount ?? 0, U = around.furnaces;
      for (let i = 0; i < furn; i++) this.furnaceTick(U[i * 5], U[i * 5 + 1], U[i * 5 + 2], U[i * 5 + 3], U[i * 5 + 4], dt);
      // Ruches : des abeilles (pixels jaunes et noirs) volettent devant le trou de vol.
      const hn = around.hiveCount ?? 0, Hv = around.hives;
      for (let i = 0; i < hn; i++) {
        if (Math.random() > dt * 2.5) continue;
        const f = Hv[i * 4 + 3], dx = f === 1 ? 1 : f === 3 ? -1 : 0, dz = f === 0 ? -1 : f === 2 ? 1 : 0;
        const x = Hv[i * 4] + dx * 0.55 + rnd(-0.3, 0.3), y = Hv[i * 4 + 1] + rnd(0.2, 0.6), z = Hv[i * 4 + 2] + dz * 0.55 + rnd(-0.3, 0.3);
        const a = Math.random() * Math.PI * 2, sp = rnd(0.4, 0.9), vy = rnd(-0.2, 0.4), life = rnd(0.6, 1.1);
        const vx = Math.cos(a) * sp + dx * 0.4, vz = Math.sin(a) * sp + dz * 0.4;
        this.pool.spawn(x, y, z, vx, vy, vz, life, 0.045, 0.98, 0.78, 0.12, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
        this.pool.spawn(x - vx * 0.03, y - vy * 0.03, z - vz * 0.03, vx, vy, vz, life, 0.035, 0.08, 0.06, 0.04, 1, SHAPE.SQUARE, 0, 0, FLAG.FADE);
      }
      // Conduits : des lucioles carrées bleu-vert et dorées naissent autour et plongent dans le cœur.
      const cn = around.conduitCount ?? 0, C = around.conduits;
      for (let i = 0; i < cn; i++) {
        if (Math.random() > dt * 6) continue;
        const a = Math.random() * Math.PI * 2, b = rnd(-0.8, 0.8), d = rnd(0.9, 1.6);
        const ox = Math.cos(a) * Math.cos(b) * d, oy = Math.sin(b) * d, oz = Math.sin(a) * Math.cos(b) * d;
        const life = rnd(0.9, 1.4), gold = Math.random() < 0.3;
        this.pool.spawn(C[i * 3] + ox, C[i * 3 + 1] + oy, C[i * 3 + 2] + oz, -ox / life, -oy / life, -oz / life, life, rnd(0.03, 0.055),
          gold ? 1 : 0.35, gold ? 0.85 : 0.95, gold ? 0.4 : 0.9, 1, SHAPE.GLOW, 0, 0, FLAG.FADE | FLAG.SHRINK);
      }
    }
    if (headInWater) {
      this.acc.bubbles += dt * 7;
      while (this.acc.bubbles >= 1) {
        this.acc.bubbles -= 1;
        this.bubble(eye.x + rnd(-4, 4), eye.y + rnd(-2.5, 1), eye.z + rnd(-4, 4));
      }
    } else this.acc.bubbles = 0;
  }

  /** À appeler chaque image, après les émissions. */
  update(dt) {
    const pool = this.pool;
    this.frame++;
    pool.update(Math.min(dt, 0.1), this.world?.isSolidAt ? this.world : null);
    const n = pool.count;
    this.points.geometry.setDrawRange(0, n);
    this.points.visible = this.enabled && n > 0;
    if (n > 0) {
      const { position, pColor, pInfo } = this.attributes;
      position.clearUpdateRanges(); position.addUpdateRange(0, n * 3); position.needsUpdate = true;
      pColor.clearUpdateRanges(); pColor.addUpdateRange(0, n * 4); pColor.needsUpdate = true;
      pInfo.clearUpdateRanges(); pInfo.addUpdateRange(0, n * 2); pInfo.needsUpdate = true;
    }
  }

  dispose() {
    this.points.parent?.remove(this.points);
    this.points.geometry.dispose();
    this.material.dispose();
  }
}

/**
 * Abonne le système de particules aux événements du jeu. Retourne une fonction de désabonnement.
 * @param ctx { camera } pour orienter les miettes de minage et placer les miettes de repas
 */
export function bindParticleEvents(events, particles, { camera = null, player = null } = {}) {
  // Yeux du joueur (la caméra peut être derrière lui en vue à la 3e personne).
  const eyes = () => player?.eye ?? camera?.position;
  const dir = new THREE.Vector3();
  let burst = 0; // éclats déjà émis pendant cette image par des casses « non joueur » (explosion)
  let burstFrame = -1;
  const off = [
    events.on('block:break', (e) => {
      if (e.by === 'ignite') return; // dynamite qui devient entité : elle ne se brise pas
      // Voisin emporté par un marteau : ses éclats texturés font l'essentiel (render/hammerSmash.js).
      if (e.hammer) { particles.blockBreak(e.x, e.y, e.z, e.num, 8); return; }
      if (e.by === 'player' || e.by === undefined) { particles.blockBreak(e.x, e.y, e.z, e.num); return; }
      // Explosion, physique… : beaucoup de blocs d'un coup, donc peu d'éclats chacun et un plafond par image.
      if (burstFrame !== particles.frame) { burstFrame = particles.frame; burst = 0; }
      if (burst >= 240) return;
      burst += 6;
      particles.blockBreak(e.x, e.y, e.z, e.num, 6);
    }),
    events.on('block:hit', (e) => {
      const c = eyes();
      if (c) particles.blockHit(e.x, e.y, e.z, e.num, c.x, c.y, c.z);
      else particles.blockHit(e.x, e.y, e.z, e.num, e.x + 0.5, e.y + 2, e.z + 0.5);
    }),
    events.on('player:step', (e) => { if (e.sprint && e.num) particles.dust(e.x, e.y, e.z, e.num, 3, 0.8); }),
    events.on('player:land', (e) => { if (e.fall > 1.5 && e.num) particles.dust(e.x, e.y, e.z, e.num, Math.min(22, Math.round(e.fall * 3)), 1.8); }),
    events.on('player:splash', (e) => particles.splash(e.x, Math.floor(e.y) + 0.9, e.z)),
    events.on('vehicle:wake', (e) => particles.boatWake(e.x, e.y, e.z, e.yaw, e.speed)),
    events.on('vehicle:oar', (e) => particles.oarSplash(e.x, e.y, e.z)),
    events.on('vehicle:sparks', (e) => particles.wheelSparks(e.x, e.y, e.z, e.n)),
    events.on('vehicle:bump', (e) => {
      if (e.type === 'wagonnet') particles.wheelSparks(e.x, e.y + 0.2, e.z, 5);
      else particles.splash(e.x, e.y + 0.1, e.z, 14);
    }),
    events.on('vehicle:break', (e) => particles.vehicleBreak(e.x, e.y, e.z, e.type, e.wood)),
    events.on('vehicle:place', (e) => { if (e.type === 'bateau') particles.splash(e.x, e.y + 0.3, e.z, 18); }),
    events.on('player:eat', () => {
      if (!camera && !player) return;
      if (player) dir.copy(player.lookDir); else camera.getWorldDirection(dir);
      const p = eyes();
      for (let i = 0; i < 6; i++) {
        particles.pool.spawn(p.x + dir.x * 0.45, p.y - 0.22 + dir.y * 0.45, p.z + dir.z * 0.45, rnd(-0.6, 0.6), rnd(0.2, 1.2), rnd(-0.6, 0.6),
          rnd(0.25, 0.45), rnd(0.025, 0.045), 0.8, 0.62, 0.36, 1, SHAPE.SQUARE, GRAVITY, 0.5, FLAG.SHRINK);
      }
    }),
    events.on('explosion', (e) => particles.explosion(e.x, e.y, e.z, e.power ?? 4)),
    events.on('mob:hurt', (e) => particles.mobHurt(e.x, e.y + mobMid(e), e.z)),
    events.on('mob:death', (e) => particles.mobDeath(e.x, e.y + mobMid(e), e.z)),
    events.on('mob:breed', (e) => particles.hearts(e.x, e.y + mobMid(e) * 2 + 0.2, e.z)),
    events.on('archeo:brush', (e) => particles.brushDust(e.x, e.y, e.z, e.num, e.nx, e.ny, e.nz)),
    events.on('archeo:found', (e) => particles.archeoFound(e.x, e.y, e.z)),
    events.on('talisman:use', (e) => particles.talisman(e.x, e.y, e.z)),
    events.on('horn:blow', (e) => particles.hornWave(e.x, e.y, e.z)),
    events.on('potion:splash', (e) => particles.potionSplash(e.x, e.y, e.z, e.color, e.lingering)),
    events.on('potion:cloud', (e) => particles.potionCloud(e.x, e.y, e.z, e.radius, e.color)),
    events.on('firework:trail', (e) => particles.rocketTrail(e.x, e.y, e.z)),
    events.on('firework:burst', (e) => particles.fireworkBurst(e.x, e.y, e.z, e.palette, e.shape)),
    events.on('fire:charge', (e) => { if (Number.isFinite(e.x)) particles.ignite(e.x, e.y, e.z); }),
    events.on('fire:burn', (e) => particles.burnUp(e.x, e.y, e.z, e.num)),
    events.on('fire:spread', (e) => particles.fireSpread(e.x, e.y, e.z)),
    events.on('fire:out', (e) => particles.fireOut(e.x, e.y, e.z, e.steam)),
    events.on('arrow:trail', (e) => particles.arrowTrail(e.x, e.y, e.z, e.vx, e.vy, e.vz, e.color)),
    events.on('arrow:effect', (e) => particles.arrowEffect(e.x, e.y, e.z, e.color)),
    events.on('mob:effect', (e) => particles.mobEffect(e.x, e.y, e.z, e.h, e.w, e.color, e.age)),
    events.on('mob:named', (e) => particles.named(e.x, e.y, e.z, e.h, e.w)),
    events.on('mob:saddle', (e) => particles.saddle(e.x, e.y, e.z, e.h, e.w)),
    events.on('mount:ride', (e) => particles.mount(e.x, e.y, e.z, e.w)),
    events.on('mount:jump', (e) => particles.mountJump(e.x, e.y, e.z)),
    events.on('leash:attach', (e) => particles.leashAttach(e.x, e.y, e.z)),
    events.on('leash:detach', (e) => particles.leashAttach(e.x, e.y, e.z)),
    events.on('leash:snap', (e) => particles.leashSnap(e.x, e.y, e.z, e.hx, e.hy, e.hz)),
    events.on('leash:knot', (e) => particles.leashKnot(e.x, e.y, e.z)),
    events.on('leash:untie', (e) => particles.leashKnot(e.x, e.y, e.z)),
    events.on('mob:puff', (e) => particles.puffBurst(e.x, e.y, e.z, e.inflate, e.yaw)),
    events.on('mob:emerge', (e) => particles.emerge(e.x, e.y, e.z, e.num, e.w, e.h)),
    events.on('mob:emerging', (e) => particles.emerging(e.x, e.y, e.z, e.num, e.w, e.k)),
    events.on('mob:curing', (e) => particles.curing(e.x, e.y, e.z, e.h, e.t, e.age)),
    events.on('mob:cure-pulse', (e) => particles.curePulse(e.x, e.y, e.z, e.t)),
    events.on('mob:cured', (e) => particles.cured(e.x, e.y, e.z, e.h)),
    events.on('mob:zombifying', (e) => particles.zombifying(e.x, e.y, e.z, e.h, e.w, e.t)),
    events.on('mob:zombified', (e) => particles.zombified(e.x, e.y, e.z, e.h, e.w)),
    events.on('fang:rise', (e) => particles.fangRise(e.x, e.y, e.z, e.yaw)),
    events.on('fang:snap', (e) => particles.fangSnap(e.x, e.y, e.z, e.yaw)),
    events.on('mob:cast', (e) => particles.castStart(e.x, e.y, e.z, e.spell)),
    events.on('mob:casting', (e) => particles.casting(e.x, e.y, e.z, e.h, e.yaw, e.spell, e.t)),
    events.on('vex:summoned', (e) => particles.vexSummoned(e.x, e.y, e.z)),
    events.on('vex:trail', (e) => particles.vexTrail(e.x, e.y, e.z)),
    events.on('vex:fade', (e) => particles.vexFade(e.x, e.y, e.z)),
    events.on('laser:charge', (e) => particles.laserCharge(e.x, e.y, e.z, e.tx, e.ty, e.tz, e.t)),
    events.on('laser:fire', (e) => particles.laserFire(e.x, e.y, e.z, e.tx, e.ty, e.tz)),
    events.on('mob:roaring', (e) => particles.roaring(e.x, e.y, e.z, e.yaw)),
    events.on('mob:roar', (e) => particles.roarWave(e.x, e.y, e.z, e.range)),
    events.on('mount:dash', (e) => particles.nautileDash(e.x, e.y, e.z, e.yaw, e.pitch)),
    events.on('veilleur:curse', (e) => particles.curse(e.x, e.y, e.z)),
    events.on('guetteur:sense', (e) => particles.vibration(e.x, e.y, e.z, e.tx, e.ty, e.tz)),
    events.on('guetteur:sniff', (e) => particles.sniff(e.x, e.y, e.z)),
    events.on('guetteur:roar', (e) => particles.guetteurRoar(e.x, e.y, e.z)),
    events.on('sonic:charge', (e) => particles.sonicCharge(e.x, e.y, e.z, e.t)),
    events.on('spectre:hydrate', (e) => particles.hydrate(e.x, e.y, e.z, e.stage)),
    events.on('nuageonnet:birth', (e) => particles.cloudBirth(e.x, e.y, e.z)),
    events.on('nuageon:grow', (e) => particles.cloudGrow(e.x, e.y + 1.5, e.z)),
    events.on('nuageon:feed', (e) => particles.cloudFeed(e.x, e.y, e.z, e.w)),
    events.on('nuageon:harness', (e) => particles.harness(e.x, e.y, e.z, e.w)),
    events.on('nuageon:unharness', (e) => particles.harness(e.x, e.y, e.z, e.w, true)),
    events.on('nuageon:fly', (e) => particles.cloudTrail(e.x, e.y, e.z, e.w)),
    events.on('golem:build', (e) => particles.golemBuild(e.x, e.y, e.z)),
    events.on('golem:take', (e) => particles.itemArc(e.x, e.y, e.z, e.to.x, e.to.y, e.to.z, e.id)),
    events.on('golem:give', (e) => particles.itemArc(e.from.x, e.from.y, e.from.z, e.x, e.y, e.z, e.id)),
    events.on('golem:oxidize', (e) => particles.copper(e.x, e.y, e.z, 'oxidize')),
    events.on('golem:statue', (e) => particles.copper(e.x, e.y, e.z, 'statue')),
    events.on('golem:scrape', (e) => particles.copper(e.x, e.y - 0.5, e.z, 'scrape')),
    events.on('golem:wax', (e) => particles.copper(e.x, e.y - 0.5, e.z, 'wax')),
    events.on('gelisoufre:hop', (e) => particles.jelly(e.x, e.y, e.z, 'hop', e.kind === 'lourd')),
    events.on('gelisoufre:land', (e) => particles.jelly(e.x, e.y, e.z, 'land', e.kind === 'lourd')),
    events.on('gelisoufre:kick', (e) => particles.jellyKick(e.x, e.y, e.z)),
    events.on('gelisoufre:absorb', (e) => particles.jellyAbsorb(e.x, e.y, e.z, e.num)),
    events.on('gelisoufre:eject', (e) => particles.jellyEject(e.x, e.y, e.z)),
    events.on('gelisoufre:spawn', (e) => particles.jelly(e.x, e.y, e.z, 'land')),
    events.on('fletri:summon', (e) => particles.witherSummon(e.x, e.y, e.z, e.ax, e.az)),
    events.on('fletri:charge', (e) => particles.witherCharge(e.x, e.y, e.z, e.t)),
    events.on('fletri:birth', (e) => particles.witherBirth(e.x, e.y, e.z)),
    events.on('fletri:shoot', (e) => particles.skullShot(e.x, e.y, e.z, e.blue)),
    events.on('fletri:skull-trail', (e) => particles.skullTrail(e.x, e.y, e.z, e.blue)),
    events.on('fletri:skull-hit', (e) => particles.skullHit(e.x, e.y, e.z, e.blue)),
    events.on('fletri:armor', (e) => particles.witherArmor(e.x, e.y, e.z)),
    events.on('fletri:deflect', (e) => particles.witherDeflect(e.x, e.y, e.z, e.charging)),
    events.on('fletri:dash', (e) => particles.witherDash(e.x, e.y, e.z, true)),
    events.on('fletri:dashing', (e) => particles.witherDash(e.x, e.y, e.z)),
    events.on('fletri:guard', (e) => particles.witherGuard(e.x, e.y, e.z)),
    events.on('fletri:death', (e) => particles.witherDeath(e.x, e.y, e.z)),
    events.on('sonic:boom', (e) => particles.sonicBoom(e.x, e.y, e.z, e.tx, e.ty, e.tz)),
    events.on('bourrasque:hop', (e) => particles.gustHop(e.x, e.y, e.z)),
    events.on('wind:trail', (e) => particles.windTrail(e.x, e.y, e.z, e.t)),
    events.on('wind:burst', (e) => particles.windBurst(e.x, e.y, e.z)),
    events.on('souche:freeze', (e) => particles.barkChips(e.x, e.y, e.z, 4)),
    events.on('souche:creak', (e) => particles.barkChips(e.x, e.y, e.z, 1)),
    events.on('souche:shrug', (e) => particles.resinSpark(e.x, e.y, e.z)),
    events.on('souche:resin', (e) => particles.resinLine(e.x, e.y, e.z, e.tx, e.ty, e.tz)),
    events.on('souche:rise', (e) => particles.stumpCrumble(e.x, e.y, e.z, 0.6)),
    events.on('souche:crumble', (e) => particles.stumpCrumble(e.x, e.y, e.z, e.h)),
    events.on('bullet:trail', (e) => particles.bulletTrail(e.x, e.y, e.z, e.t)),
    events.on('bullet:pop', (e) => particles.bulletPop(e.x, e.y, e.z)),
    events.on('clapet:teleport', (e) => { particles.shellBlink(e.from.x, e.from.y, e.from.z); particles.shellBlink(e.x, e.y, e.z); }),
    events.on('mite:spawn', (e) => particles.shellBlink(e.x, e.y, e.z, true)),
    events.on('lepisme:out', (e) => particles.lepismeOut(e.x, e.y, e.z, e.num)),
    events.on('mob:metamorph', (e) => particles.metamorph(e.x, e.y, e.z, e.color)),
    events.on('mob:spawnlaid', (e) => particles.spawnLaid(e.x, e.y, e.z, e.n)),
    events.on('mob:glowmote', (e) => particles.glowMote(e.x, e.y, e.z, e.w)),
    events.on('mob:ink', (e) => particles.inkCloud(e.x, e.y, e.z, e.glow)),
    events.on('trade:done', (e) => particles.tradeDone(e.x, e.y, e.z, e.px, e.py, e.pz)),
    events.on('trade:levelup', (e) => particles.tradeLevelUp(e.x, e.y, e.z, e.h)),
    events.on('trader:leave', (e) => particles.traderVanish(e.x, e.y, e.z, e.h)),
    events.on('trader:arrive', (e) => particles.traderArrive(e.x, e.y, e.z)),
    events.on('mob:unshroom', (e) => particles.sporeBurst(e.x, e.y, e.z, e.h, e.w, e.brown)),
    events.on('bundle:empty', (e) => particles.bundleEmpty(e.x, e.y, e.z, e.dx, e.dz, e.color ? parseInt(String(e.color).slice(1), 16) : undefined)),
    events.on('book:signed', () => {
      const p = eyes();
      if (!p) return;
      if (player) dir.copy(player.lookDir); else camera?.getWorldDirection(dir);
      particles.bookSigned(p.x + dir.x * 0.8, p.y + dir.y * 0.8, p.z + dir.z * 0.8);
    }),
  ];
  return () => off.forEach((fn) => fn());
}

/** Couleur 0xRRGGBB → [r, g, b] (0..1). */
function hexRgb(c = 0xffffff) {
  return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
}

/** Mi-hauteur de la créature d'un événement (les positions publiées sont aux pieds). */
function mobMid(e) {
  const h = e.mob?.spec?.height ?? e.mob?.body?.height ?? e.mob?.height ?? 1;
  return h * 0.5;
}
