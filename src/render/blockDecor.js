// Décors posés sur les blocs (lot 3b) : texte des pancartes, objets des cadres et des étagères,
// peinture des tableaux.
//
// Le maillage des chunks ne sait dessiner que des couleurs et des motifs procéduraux ; ces décors
// sont donc de petits plans texturés (canvas) posés devant la face avant du bloc. On parcourt les
// entités de bloc proches du joueur quelques fois par seconde et on ne reconstruit un décor que
// quand son contenu change. Leur teinte suit la lumière de la case (jour, nuit, torches).
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { iconCanvas } from '../items/icons.js';

const DECOR_MODELS = new Set(['sign', 'hanging_sign', 'frame', 'shelf', 'painting']);
const RANGE = 40;
const SCAN_EVERY = 0.25;
const YAW = { n: 0, e: -Math.PI / 2, s: Math.PI, w: Math.PI / 2 };

/** Position (centre du bloc = 0) et taille du plan avant, pour `facing = n` (face avant vers −Z). */
function frontOf(def) {
  const st = def.state;
  switch (def.model) {
    case 'sign': return st.mur ? { y: 8 / 16, z: 14.5 / 16 - 0.5, w: 1, h: 0.5 } : { y: 12 / 16, z: 7.25 / 16 - 0.5, w: 1, h: 0.5 };
    case 'hanging_sign': return { y: 5 / 16, z: 7.25 / 16 - 0.5, w: 14 / 16, h: 10 / 16 };
    case 'painting': return { y: 0.5, z: 14.85 / 16 - 0.5, w: 14 / 16, h: 14 / 16 };
    case 'frame': return { y: 0.5, z: 15 / 16 - 0.5, w: 9 / 16, h: 9 / 16 };
    default: return null;
  }
}

/** Texte d'une pancarte : 4 lignes centrées, encre sombre sur fond transparent. */
export function signCanvas(lines, w = 256, h = 128) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#1e140a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold ${Math.floor(h / 5.2)}px system-ui, sans-serif`;
  (lines ?? []).slice(0, 4).forEach((t, i) => g.fillText(String(t ?? '').slice(0, 18), w / 2, h * (0.14 + i * 0.24), w * 0.94));
  return c;
}

// --- Tableaux : 8 motifs originaux en pixel art 16 × 16, tirés d'une graine -----------------------

function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
const MOTIFS = [
  // [ciel haut, ciel bas, sol, détail, astre]
  ['#f2b05a', '#f7dd9a', '#3a6a3a', '#24452a', '#fff2b0'], // coucher de soleil sur collines
  ['#1a2448', '#33407a', '#1e2a2a', '#c8d0f0', '#f0f0d8'], // nuit, lune et pins
  ['#7ac0e8', '#c8e8f8', '#2a6aa8', '#e8f0f8', '#fff8c0'], // mer et voilier
  ['#a8c8d8', '#e0ecf0', '#8a8a92', '#f4f4f8', null],      // montagnes enneigées
  ['#d8e8b0', '#f0f4d0', '#5a8a2a', '#c83a3a', '#fff0a0'], // champ de fleurs
  ['#3a2a4a', '#6a3a5a', '#2a1a20', '#f08a3a', '#ffd070'], // volcan
  ['#8ad0c0', '#d0f0e8', '#3a7a6a', '#f0d8a0', null],      // lagon
  ['#e8d8c8', '#f8f0e8', '#a87a5a', '#4a3a2a', null],      // nature morte (vase)
];
export function paintingCanvas(motif) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const g = c.getContext('2d');
  const [top, low, ground, detail, star] = MOTIFS[motif % MOTIFS.length];
  const r = rng(motif + 3);
  const grad = g.createLinearGradient(0, 0, 0, 16);
  grad.addColorStop(0, top); grad.addColorStop(1, low);
  g.fillStyle = grad; g.fillRect(0, 0, 16, 16);
  if (star) { g.fillStyle = star; g.fillRect(10 + Math.floor(r() * 3), 2 + Math.floor(r() * 2), 3, 3); }
  g.fillStyle = ground;
  if (motif === 3 || motif === 5) {
    // Pics.
    for (let x = 0; x < 16; x++) {
      const h = Math.max(0, 9 - Math.abs(x - (motif === 5 ? 8 : 5)) * 1.3) + (motif === 3 ? Math.max(0, 6 - Math.abs(x - 12)) : 0);
      g.fillRect(x, 16 - 5 - h, 1, 5 + h);
      if (h > 4) { g.fillStyle = detail; g.fillRect(x, 16 - 5 - h, 1, motif === 5 ? 1 : 2); g.fillStyle = ground; }
    }
  } else if (motif === 7) {
    g.fillRect(0, 11, 16, 5);
    g.fillStyle = detail; g.fillRect(6, 5, 4, 7); g.fillRect(7, 3, 2, 2);
    g.fillStyle = '#c83a3a'; g.fillRect(5, 2, 2, 2); g.fillStyle = '#f0c840'; g.fillRect(9, 1, 2, 2);
  } else {
    for (let x = 0; x < 16; x++) {
      const h = 4 + Math.round(Math.sin(x * 0.5 + motif) * 1.5 + r());
      g.fillRect(x, 16 - h, 1, h);
    }
    g.fillStyle = detail;
    if (motif === 1) for (const x of [2, 6, 13]) { g.fillRect(x, 8, 1, 5); g.fillRect(x - 1, 10, 3, 2); }
    else if (motif === 2) { g.fillRect(6, 8, 1, 4); g.fillRect(4, 9, 2, 2); g.fillRect(7, 9, 2, 3); g.fillStyle = '#5a3a20'; g.fillRect(4, 12, 6, 1); }
    else if (motif === 4) for (let i = 0; i < 9; i++) g.fillRect(Math.floor(r() * 16), 11 + Math.floor(r() * 5), 1, 1);
    else if (motif === 6) { g.fillRect(3, 9, 1, 3); g.fillStyle = '#2a8a3a'; g.fillRect(1, 8, 5, 1); }
    else for (let i = 0; i < 4; i++) g.fillRect(Math.floor(r() * 16), 12 + Math.floor(r() * 2), 2, 1);
  }
  return c;
}

const texCache = new Map();
function texture(key, make) {
  let t = texCache.get(key);
  if (!t) {
    t = new THREE.CanvasTexture(make());
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(key, t);
  }
  return t;
}

function plane(tex, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.FrontSide }));
  m.renderOrder = 1;
  return m;
}

export class BlockDecor {
  /** @param opts { scene, world: () => world, blockEntities: () => BlockEntities, cycle } */
  constructor({ scene, world, blockEntities, cycle }) {
    this.scene = scene;
    this.world = world;
    this.blockEntities = blockEntities;
    this.cycle = cycle;
    this.items = new Map(); // "x,y,z" → { sig, group }
    this.timer = 0;
  }

  lightAt(w, x, y, z) {
    if (!w?.getSkyLight) return 1;
    const day = this.cycle ? 0.22 + 0.78 * this.cycle.daylight : 1;
    return Math.max(0.12, Math.max((w.getSkyLight(x, y, z) / 15) * day, w.getBlockLight(x, y, z) / 15));
  }

  update(dt, eye) {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = SCAN_EVERY;
    const w = this.world(), bes = this.blockEntities();
    const seen = new Set();
    if (w && bes && eye) {
      for (const [k, be] of bes.map) {
        const [x, y, z] = k.split(',').map(Number);
        if (!Number.isFinite(z) || Math.abs(x - eye.x) > RANGE || Math.abs(z - eye.z) > RANGE || Math.abs(y - eye.y) > RANGE) continue;
        const def = BLOCK_DEFS[w.getBlock(x, y, z)];
        if (!def || !DECOR_MODELS.has(def.model)) continue;
        seen.add(k);
        const sig = `${def.num}|${JSON.stringify(be.text ?? null)}|${(be.slots ?? []).map((s) => s?.id ?? '').join(',')}`;
        let it = this.items.get(k);
        if (!it || it.sig !== sig) {
          if (it) this.dispose(it);
          it = { sig, group: this.build(def, be, x, y, z) };
          this.items.set(k, it);
          if (it.group) this.scene.add(it.group);
        }
        if (it.group) {
          const glow = def.key === 'cadre_luisant';
          const l = glow ? 1 : this.lightAt(w, x, y, z);
          it.group.traverse((o) => o.material?.color?.setScalar(l));
        }
      }
    }
    for (const [k, it] of this.items) if (!seen.has(k)) { this.dispose(it); this.items.delete(k); }
  }

  dispose(it) {
    if (!it.group) return;
    this.scene.remove(it.group);
    it.group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  }

  /** Groupe de plans du décor (null s'il n'y a rien à montrer). */
  build(def, be, x, y, z) {
    const st = def.state;
    const g = new THREE.Group();
    g.position.set(x + 0.5, y, z + 0.5);
    const f = frontOf(def);
    const add = (mesh, px, py, pz) => { mesh.position.set(px, py, pz); mesh.rotation.y = Math.PI; g.add(mesh); };
    // Le plan regarde −Z (vers l'avant du bloc orienté au nord) : rotation de π, puis le groupe tourne.
    switch (def.model) {
      case 'sign': case 'hanging_sign': {
        const lines = be.text ?? [];
        if (!lines.some((l) => l)) return null;
        add(plane(texture(`sign:${JSON.stringify(lines)}`, () => signCanvas(lines)), f.w * 0.94, f.h * 0.9), 0, f.y, f.z - 0.004);
        break;
      }
      case 'painting':
        add(plane(texture(`painting:${st.motif}`, () => paintingCanvas(st.motif ?? 0)), f.w, f.h), 0, f.y, f.z - 0.004);
        break;
      case 'frame': {
        const s = be.slots?.[0];
        if (!s) return null;
        const m = plane(texture(`icon:${s.id}`, () => iconCanvas(s.id)), f.w, f.h);
        if (st.facing === 'up' || st.facing === 'down') {
          m.position.set(0, st.facing === 'up' ? 1.5 / 16 : 1 - 1.5 / 16, 0);
          m.rotation.x = st.facing === 'up' ? -Math.PI / 2 : Math.PI / 2;
          g.add(m);
          return g;
        }
        add(m, 0, f.y, f.z - 0.02);
        break;
      }
      case 'shelf': {
        const slots = be.slots ?? [];
        if (!slots.some(Boolean)) return null;
        slots.forEach((s, i) => {
          if (!s) return;
          add(plane(texture(`icon:${s.id}`, () => iconCanvas(s.id)), 0.32, 0.32), (i - 1) * (5 / 16), 2 / 16 + 0.16, -0.1);
        });
        break;
      }
      default: return null;
    }
    g.rotation.y = YAW[st.facing] ?? 0;
    return g;
  }
}
