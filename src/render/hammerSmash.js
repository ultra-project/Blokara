// Coup de marteau (gameplay/marteau.js émet `hammer:smash` après avoir cassé le carré de 3 × 3).
//
// Tout reste carré :
//  1. Éclair : une plaque de 3 × 3 tuiles, jointes sombres entre elles, s'allume sur la face frappée
//     et s'éteint aussitôt ; les tuiles s'éteignent du centre vers les coins, comme une onde.
//  2. Onde de choc : deux cadres carrés partent de la face, à plat sur le mur (ou le sol), et
//     s'élargissent en s'effaçant ; le second, plus lent, fait écho au premier.
//  3. Éclats : chaque bloc emporté se fend en huit coins qui portent sa vraie texture (mêmes cubes
//     instanciés que les arbres abattus, render/treeFall.js) et sont projetés hors du mur, vers le
//     joueur, d'autant plus vite qu'ils sont près du point d'impact.
//  4. Poussière : des carrés de la couleur de la roche filent au ras de la face, dans son plan ;
//     un marteau de métal fait jaillir une gerbe d'étincelles carrées.
// La secousse de la vue (player/PlayerView.js) et le son (audio/sounds.js) écoutent le même événement.
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { SHAPE, FLAG } from './particles.js';
import { faceAxis } from '../gameplay/marteau.js';

/** Durées (s). */
export const FLASH_TIME = 0.16;
export const WAVE_TIME = 0.42;
export const ECHO_TIME = 0.62;
/** Retard (s) entre deux anneaux de tuiles qui s'éteignent (centre, arêtes, coins). */
export const RIPPLE = 0.05;
/** Coups animés en même temps, au plus (les plus anciens sont remplacés). */
export const MAX_SMASHES = 4;
/** Au-delà de cette distance, pas d'animation. */
export const SMASH_DISTANCE = 64;
/** Marteaux de métal : étincelles au choc. */
export const METAL_TIERS = new Set(['fer', 'or', 'diamant', 'cuivre', 'equitine']);

const rnd = (a, b) => a + Math.random() * (b - a);

/**
 * Repère de la face : normale n et deux axes u, v dans son plan (mêmes conventions que
 * gameplay/marteau.js, hammerSquare : du le long de u, dv le long de v).
 */
export function faceFrame(normal) {
  const axis = faceAxis(normal);
  const s = Math.sign(normal?.[axis] ?? 1) || 1;
  const n = { x: 0, y: 0, z: 0 };
  n[axis] = s;
  const [u, v] = axis === 'x' ? ['y', 'z'] : axis === 'y' ? ['x', 'z'] : ['x', 'y'];
  const U = { x: 0, y: 0, z: 0 }, V = { x: 0, y: 0, z: 0 };
  U[u] = 1; V[v] = 1;
  return { n, u: U, v: V };
}

/** Opacité (0..1) de l'éclair d'une tuile de l'anneau `ring` (−1 : centre) au temps t. */
export function tileGlow(t, ring) {
  const start = (ring + 1) * RIPPLE;
  if (t < 0) return 0;
  const k = t < start ? 1 : 1 - (t - start) / FLASH_TIME;
  return Math.max(0, Math.min(1, k));
}

/** Demi-côté (blocs) et opacité de l'onde de choc à l'instant u (0..1). */
export function waveShape(u, from = 1.5, to = 4.6) {
  const e = 1 - (1 - u) ** 3; // part vite, ralentit
  return { half: from + (to - from) * e, alpha: Math.max(0, (1 - u) ** 1.6) };
}

/** Cadre carré (anneau carré) de demi-côté 1 et d'épaisseur relative `w`, à plat dans le plan XY. */
function squareFrameGeometry(w = 0.12) {
  const o = 1, i = 1 - w;
  const pos = [
    -o, -o, 0, o, -o, 0, o, o, 0, -o, o, 0,
    -i, -i, 0, i, -i, 0, i, i, 0, -i, i, 0,
  ];
  const idx = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}

/** Texture d'une tuile (16 px), joint sombre au bord : canal alpha seulement, la couleur vient du matériau. */
function tileTexture() {
  const S = 16, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const joint = x < 1 || x > 14 || y < 1 || y > 14;
      // Bord de tuile éclairé, cœur plus doux : chaque tuile se lit comme un petit carré bombé.
      const rim = x < 3 || x > 12 || y < 3 || y > 12;
      const k = (y * S + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = 255;
      data[k + 3] = joint ? 0 : rim ? 255 : 150;
    }
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export class HammerSmashes {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getSkyLight, getBlockLight } pour la lumière des éclats
   * @param particles  ParticleSystem (poussière, étincelles)
   * @param frags      render/treeFall.js TreeFalls : éclats texturés (spawnFrag)
   * @param eye        () => position de l'œil du joueur
   */
  constructor({ scene = null, world = null, particles = null, frags = null, eye = null } = {}) {
    this.scene = scene;
    this.world = world;
    this.particles = particles;
    this.frags = frags;
    this.eye = eye;
    this.enabled = true;
    this.smashes = [];
    this._q = new THREE.Quaternion();
    this._z = new THREE.Vector3(0, 0, 1);
    this._n = new THREE.Vector3();
    this._id = new THREE.Quaternion();
    if (scene) {
      this.frameGeo = squareFrameGeometry(0.13);
      this.echoGeo = squareFrameGeometry(0.07);
      this.tileGeo = new THREE.PlaneGeometry(1, 1);
      this.tileTex = tileTexture();
    }
  }

  get count() { return this.smashes.length; }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    return (e.x - x) ** 2 + (e.y - y) ** 2 + (e.z - z) ** 2 <= SMASH_DISTANCE ** 2;
  }

  /** Objets à préchauffer pendant le chargement (matériaux additifs : pas de gel au premier coup). */
  warmObjects() {
    if (!this.scene) return [];
    return [
      new THREE.Mesh(this.frameGeo, this.waveMaterial(0xffffff)),
      new THREE.Mesh(this.tileGeo, this.plateMaterial(0xffffff)),
    ];
  }

  waveMaterial(color) {
    return new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, fog: false,
    });
  }

  plateMaterial(color) {
    return new THREE.MeshBasicMaterial({
      color, map: this.tileTex, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2,
    });
  }

  /** Lumière (0..1) devant la face frappée, même formule que les particules. */
  lightAt(x, y, z) {
    return this.particles?.lightAt?.(x, y, z) ?? 1;
  }

  onSmash(e) {
    if (!this.enabled || (e.world && this.world && e.world !== this.world)) return;
    if (!this.near(e.x + 0.5, e.y + 0.5, e.z + 0.5)) return;
    if (this.smashes.length >= MAX_SMASHES) this.finish(this.smashes[0]);
    const f = faceFrame(e.normal);
    // Point d'impact : centre de la face frappée, à peine devant elle.
    const c = { x: e.x + 0.5 + f.n.x * 0.5, y: e.y + 0.5 + f.n.y * 0.5, z: e.z + 0.5 + f.n.z * 0.5 };
    const metal = METAL_TIERS.has(e.tier);
    const tint = new THREE.Color(e.color ?? '#ffffff').lerp(new THREE.Color(0xfff4dc), 0.55);
    const s = { e, f, c, t: 0, metal, objects: [], plate: null, waves: [] };
    const blocks = [{ x: e.x, y: e.y, z: e.z, num: e.num, du: 0, dv: 0, ring: -1 }, ...(e.blocks ?? [])];
    s.rings = blocks.map((b) => b.ring);

    if (this.scene) {
      this._n.set(f.n.x, f.n.y, f.n.z);
      const q = this._q.setFromUnitVectors(this._z, this._n);
      // Plaque de tuiles : seules les cases vraiment cassées s'allument (le reste du carré reste éteint).
      const plate = new THREE.Group();
      plate.position.set(c.x + f.n.x * 0.01, c.y + f.n.y * 0.01, c.z + f.n.z * 0.01);
      plate.quaternion.copy(q);
      const inv = q.clone().invert();
      s.tiles = [];
      for (const b of blocks) {
        const m = new THREE.Mesh(this.tileGeo, this.plateMaterial(tint));
        // Place dans le plan : axes u et v de la face exprimés dans le repère de la plaque.
        const w = new THREE.Vector3(f.u.x * b.du + f.v.x * b.dv, f.u.y * b.du + f.v.y * b.dv, f.u.z * b.du + f.v.z * b.dv).applyQuaternion(inv);
        m.position.set(w.x, w.y, 0);
        m.renderOrder = 3;
        plate.add(m);
        s.tiles.push({ mesh: m, ring: b.ring });
      }
      this.scene.add(plate);
      s.plate = plate;
      s.objects.push(plate);
      for (const [geo, life, from, to, delay] of [[this.frameGeo, WAVE_TIME, 1.5, 4.6, 0], [this.echoGeo, ECHO_TIME, 1.2, 6, 0.06]]) {
        const m = new THREE.Mesh(geo, this.waveMaterial(tint));
        m.position.set(c.x + f.n.x * 0.04, c.y + f.n.y * 0.04, c.z + f.n.z * 0.04);
        m.quaternion.copy(q);
        m.scale.setScalar(from);
        m.visible = delay === 0;
        m.renderOrder = 3;
        this.scene.add(m);
        s.waves.push({ mesh: m, life, from, to, delay });
        s.objects.push(m);
      }
    }

    this.burst(s, blocks);
    this.smashes.push(s);
  }

  /** Éclats texturés, poussière dans le plan de la face, étincelles d'un marteau de métal. */
  burst(s, blocks) {
    const { f, c } = s;
    const F = this.frags;
    if (F) {
      const w = this.world;
      const ax = Math.floor(c.x + f.n.x * 0.5), ay = Math.floor(c.y + f.n.y * 0.5), az = Math.floor(c.z + f.n.z * 0.5);
      const sky = (w?.getSkyLight?.(ax, ay, az) ?? 15) / 15, blk = (w?.getBlockLight?.(ax, ay, az) ?? 0) / 15;
      F.fragLight = [sky, blk];
      for (const b of blocks) {
        if (!BLOCK_DEFS[b.num]) continue;
        const near = b.ring < 0 ? 1.25 : b.ring === 0 ? 1 : 0.8; // le centre part le plus fort
        for (let k = 0; k < 8; k++) {
          const ox = (k & 1) * 0.5 - 0.25, oy = ((k >> 1) & 1) * 0.5 - 0.25, oz = ((k >> 2) & 1) * 0.5 - 0.25;
          const out = rnd(2.6, 5) * near; // hors du mur
          const side = rnd(1.4, 2.6); // en s'écartant du point d'impact
          const vx = f.n.x * out + (f.u.x * b.du + f.v.x * b.dv) * side + ox * 5;
          const vy = f.n.y * out + (f.u.y * b.du + f.v.y * b.dv) * side + oy * 5 + rnd(1.8, 3.2);
          const vz = f.n.z * out + (f.u.z * b.du + f.v.z * b.dv) * side + oz * 5;
          F.spawnFrag(b.x + 0.5 + ox, b.y + 0.5 + oy, b.z + 0.5 + oz, vx, vy, vz, rnd(0.82, 1), rnd(0.8, 1.35), b.num, k, this._id);
        }
      }
    }
    const P = this.particles;
    if (!P) return;
    const def = BLOCK_DEFS[s.e.num];
    const light = this.lightAt(c.x + f.n.x * 0.5, c.y + f.n.y * 0.5, c.z + f.n.z * 0.5);
    // Poussière : un anneau de carrés qui file à plat sur la face, depuis le bord du carré cassé.
    if (def) {
      const col = def.side ?? def.top;
      for (let i = 0; i < 44; i++) {
        const a = (i / 44) * Math.PI * 2 + rnd(-0.06, 0.06);
        const du = Math.cos(a), dv = Math.sin(a);
        const r = rnd(1.1, 1.6), sp = rnd(3.5, 6.5);
        const dx = f.u.x * du + f.v.x * dv, dy = f.u.y * du + f.v.y * dv, dz = f.u.z * du + f.v.z * dv;
        const k = light * rnd(0.8, 1.05);
        P.pool.spawn(c.x + dx * r + f.n.x * 0.15, c.y + dy * r + f.n.y * 0.15, c.z + dz * r + f.n.z * 0.15,
          dx * sp + f.n.x * rnd(0.2, 0.8), dy * sp + f.n.y * rnd(0.2, 0.8) + 0.3, dz * sp + f.n.z * rnd(0.2, 0.8),
          rnd(0.45, 0.8), rnd(0.12, 0.22), col[0] * k, col[1] * k, col[2] * k, 0.85, SHAPE.SQUARE, 0, 2.6, FLAG.FADE, 1.6);
      }
      // Nuage lent qui reste un instant devant le trou.
      for (let i = 0; i < 14; i++) {
        const k = light * rnd(0.85, 1.1);
        P.pool.spawn(c.x + rnd(-1.2, 1.2) * (1 - Math.abs(f.n.x)) + f.n.x * rnd(0.2, 0.7),
          c.y + rnd(-1.2, 1.2) * (1 - Math.abs(f.n.y)) + f.n.y * rnd(0.2, 0.7),
          c.z + rnd(-1.2, 1.2) * (1 - Math.abs(f.n.z)) + f.n.z * rnd(0.2, 0.7),
          f.n.x * rnd(0.3, 1), f.n.y * rnd(0.3, 1) + rnd(0.1, 0.4), f.n.z * rnd(0.3, 1),
          rnd(0.9, 1.5), rnd(0.25, 0.4), col[0] * k, col[1] * k, col[2] * k, 0.5, SHAPE.SQUARE, 0, 1.4, FLAG.FADE, 1.2);
      }
    }
    // Étincelles : petits carrés brûlants, projetés en éventail hors du mur, qui retombent.
    if (s.metal) {
      for (let i = 0; i < 26; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(4, 9);
        const du = Math.cos(a) * rnd(0.3, 1), dv = Math.sin(a) * rnd(0.3, 1);
        const vx = f.n.x * sp + (f.u.x * du + f.v.x * dv) * sp;
        const vy = f.n.y * sp + (f.u.y * du + f.v.y * dv) * sp + rnd(1, 3);
        const vz = f.n.z * sp + (f.u.z * du + f.v.z * dv) * sp;
        const hot = Math.random();
        P.pool.spawn(c.x + f.n.x * 0.05, c.y + f.n.y * 0.05, c.z + f.n.z * 0.05, vx, vy, vz,
          rnd(0.25, 0.6), rnd(0.035, 0.06), 1, 0.75 + hot * 0.25, 0.3 + hot * 0.5, 1, SHAPE.SQUARE, 18, 0.8, FLAG.COLLIDE | FLAG.SHRINK);
      }
    }
  }

  update(dt) {
    dt = Math.min(dt, 0.05);
    for (const s of [...this.smashes]) {
      s.t += dt;
      if (s.tiles) {
        for (const tl of s.tiles) {
          const g = tileGlow(s.t, tl.ring);
          tl.mesh.visible = g > 0;
          tl.mesh.material.opacity = g * 0.75;
        }
      }
      for (const w of s.waves) {
        const u = (s.t - w.delay) / w.life;
        if (u < 0) continue;
        const { half, alpha } = waveShape(Math.min(1, u), w.from, w.to);
        w.mesh.visible = u < 1;
        w.mesh.scale.setScalar(half);
        w.mesh.material.opacity = alpha * 0.85;
      }
      if (s.t > Math.max(ECHO_TIME + 0.1, 4 * RIPPLE + FLASH_TIME)) this.finish(s);
    }
  }

  finish(s) {
    const i = this.smashes.indexOf(s);
    if (i >= 0) this.smashes.splice(i, 1);
    for (const o of s.objects) {
      o.removeFromParent();
      o.traverse?.((m) => {
        if (!m.isMesh) return;
        m.material.dispose(); // géométries et texture partagées : gardées
      });
    }
  }

  clear() {
    for (const s of [...this.smashes]) this.finish(s);
  }
}

/** Abonne l'animation aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindHammerSmashes(events, smashes) {
  const off = [events.on('hammer:smash', (e) => smashes.onSmash(e))];
  return () => { off.forEach((fn) => fn()); smashes.clear(); };
}
