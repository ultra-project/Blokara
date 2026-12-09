// Frissons : rendre les monstres effrayants, dans le respect de l'univers carré.
//
//  · Yeux : dans le noir, les yeux des monstres s'allument (halos carrés en lumière additive, qui percent le
//    brouillard et la nuit) ; ils flambent quand le monstre a repéré le joueur.
//  · Repérage : le monstre qui vous voit dans le noir se fige, sa tête se tord par saccades, un crissement
//    d'archets dissonants retentit. En chasse dans l'ombre, il penche la tête, lentement.
//  · Peur : quand un chasseur approche, le cœur du joueur bat de plus en plus vite et l'obscurité gagne
//    les bords de l'écran par carrés, avec un liseré rouge qui pulse au rythme du cœur.
//  · Présences : la nuit et sous terre, des pas, un souffle, des griffes ou un hurlement lointain
//    surgissent dans le dos du joueur.
//  · Screamer : souvent (au plus un toutes les 90 s), un monstre resté tapi derrière le joueur dans le noir lui saute au visage quand il
//    se retourne (ui/Screamer.js). Désactivable : options, onglet Partie.
import * as THREE from 'three';
import { sampleFace } from '../entity/models.js';
import { effectiveSkyLight } from '../entity/spawning.js';
import { showScreamer } from '../ui/Screamer.js';
import {
  screamSound, stingerSound, distantScreamSound, creepStepsSound, breathSound, scratchSound, fearHeartSound,
} from '../audio/fearSounds.js';

export const SCREAMER_COOLDOWN = 90;     // s entre deux screamers
export const SCREAMER_WARMUP = 45;       // s de jeu avant le premier
export const SCREAMER_CHANCE = 0.9;      // chance qu'un monstre tapi saute au visage quand on se retourne
const STINGER_COOLDOWN = 25;             // s entre deux crissements de repérage
const HUNT_RANGE = 16;                   // distance où la peur commence
const VIG_W = 80, VIG_H = 45;            // grille de l'ombre des bords (carrés de 16 px en 1280 × 720)
const BEHIND_COS = Math.cos(THREE.MathUtils.degToRad(110));
const FACING_COS = Math.cos(THREE.MathUtils.degToRad(30));

const PITCH = { squelette: 1.25, squelette_givre: 1.2, squelette_marais: 1.15, squelette_sables: 1.2, squelette_fletri: 0.95, araignee: 1.35, araignee_venimeuse: 1.45, rampeur: 1.1, zombie: 0.85, noye: 0.8, momie: 0.9 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);
const cellNoise = (x, y, s) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Monstre qui fait peur : hostile, ou neutre en colère contre le joueur. */
export function isScary(m, player) {
  if (!m || m.dead || m.baby) return false;
  return !!m.hostile || (m.target === player && !!m.base?.neutral && !m.tamed);
}

/** Niveau de peur (0..1) d'un chasseur à `dist` blocs, dans une obscurité `dark` (0..1). */
export function threatLevel(dist, dark, hunting) {
  if (!hunting || dist > HUNT_RANGE) return 0;
  const near = 1 - dist / HUNT_RANGE;
  return clamp(near * near * (0.45 + 0.55 * dark) * 1.4, 0, 1);
}

/** Le screamer peut-il partir ? Toutes les conditions de rareté et de mise en scène. */
export function screamerAllowed({ enabled, survival, playTime, sinceLast, dark, dist, behindTime, facingCos }) {
  return !!enabled && !!survival && playTime >= SCREAMER_WARMUP && sinceLast >= SCREAMER_COOLDOWN
    && dark >= 0.35 && dist <= 5 && behindTime >= 0.5 && facingCos >= FACING_COS;
}

// --- Yeux luisants ------------------------------------------------------------------------------

let squareTexture = null;
/** Halo carré : anneaux concentriques en paliers, du cœur opaque au bord transparent. */
function haloTexture() {
  if (squareTexture) return squareTexture;
  const n = 16, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); // distance « carrée »
      const a = d < 1.5 ? 1 : d < 3.5 ? 0.42 : d < 5.5 ? 0.17 : 0.06;
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = Math.round(a * 255);
    }
  }
  squareTexture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  squareTexture.magFilter = THREE.NearestFilter;
  squareTexture.minFilter = THREE.NearestFilter;
  squareTexture.needsUpdate = true;
  return squareTexture;
}

const plane = new THREE.PlaneGeometry(1, 1);
const faceCache = new Map(); // `${type}|${clé}` → face échantillonnée (ou null)

export function faceOf(type, key = '', density = 0) {
  const id = `${type}|${key}|${density}`;
  if (!faceCache.has(id)) {
    let f = null;
    try { f = sampleFace(type, key, 'head', density); } catch { f = null; }
    faceCache.set(id, f);
  }
  return faceCache.get(id);
}

/** Amas de pixels lumineux de la face (au plus 4) : un halo par œil. */
export function eyeClusters(face) {
  if (!face?.glow.length) return [];
  const px = face.size[0] / face.W;
  const out = [];
  for (const g of face.glow) {
    const c = out.find((e) => Math.abs(e.i - g.i) <= 1.5 && Math.abs(e.j - g.j) <= 1.5);
    if (c) { c.n++; c.x += g.x; c.y += g.y; c.i = (c.i + g.i) / 2; c.j = (c.j + g.j) / 2; }
    else out.push({ n: 1, x: g.x, y: g.y, z: g.z, i: g.i, j: g.j, c: g.c });
  }
  for (const e of out) { e.x /= e.n; e.y /= e.n; e.size = px * Math.sqrt(e.n); }
  out.sort((a, b) => b.n - a.n);
  return out.slice(0, 4);
}

/** Accroche les halos des yeux à la tête du modèle. Rend { group, mats } ou null. */
function buildEyes(model, type, key) {
  const head = model.parts.head;
  if (!head) return null;
  const eyes = eyeClusters(faceOf(type, key));
  if (!eyes.length) return null;
  const group = new THREE.Group();
  group.name = 'frissons-yeux';
  const mats = [];
  for (const e of eyes) {
    const color = new THREE.Color(e.c[0] / 255, e.c[1] / 255, e.c[2] / 255);
    const halo = new THREE.MeshBasicMaterial({
      map: haloTexture(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, fog: false, toneMapped: false,
    });
    const core = new THREE.MeshBasicMaterial({ color: color.clone().lerp(new THREE.Color(1, 1, 0.92), 0.5), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
    const hm = new THREE.Mesh(plane, halo);
    hm.scale.setScalar(e.size * 4.2);
    hm.position.set(e.x, e.y, e.z + 0.012);
    hm.renderOrder = 3;
    hm.userData.base = hm.scale.x;
    const cm = new THREE.Mesh(plane, core);
    cm.scale.setScalar(e.size * 0.9);
    cm.position.set(e.x, e.y, e.z + 0.008);
    cm.renderOrder = 3;
    cm.userData.base = cm.scale.x;
    group.add(hm, cm);
    mats.push(halo, core);
  }
  head.add(group);
  return { group, mats, model };
}

// --- Directeur ----------------------------------------------------------------------------------

export class Frissons {
  /**
   * @param o { entities, player, camera, view, world, cycle, audio (AudioEngine), isPaused () => bool }
   */
  constructor({ entities, player, camera, view = null, world, cycle, audio = null, isPaused = () => false }) {
    Object.assign(this, { entities, player, camera, view, world, cycle, audio, isPaused });
    this.enabled = true;          // option « Screamers »
    this.state = new WeakMap();   // monstre → { eyes, hunting, twitch, behind, tilt }
    this.time = 0;
    this.playTime = 0;
    this.lastScreamer = -Infinity;
    this.lastStinger = -Infinity;
    this.threat = 0;              // peur lissée (0..1)
    this.beat = 0;                // pulsation du cœur (1 au battement, décroît)
    this.nextBeat = 0;
    this.nextPresence = rand(30, 60);
    this.screaming = null;
    this.forward = new THREE.Vector3();
    this.vignette = null;
    this.stats = { screamers: 0, stingers: 0, presences: 0 };
  }

  setOptions({ screamers = true } = {}) { this.enabled = screamers !== false; }

  /** Obscurité autour d'un point (0 plein jour … 1 nuit noire). */
  darkAt(x, y, z) {
    const w = this.world;
    if (!w?.getSkyLight) return 0;
    const bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
    const sky = w.getSkyLight(bx, by, bz) ?? 15, block = w.getBlockLight?.(bx, by, bz) ?? 0;
    const light = Math.max(effectiveSkyLight(sky, this.cycle?.daylight ?? 1), block) / 15;
    return 1 - smooth(0.22, 0.7, light);
  }

  play(name, recipe, params, o) {
    if (!this.audio) return false;
    return this.audio.play(name, recipe, params, o);
  }

  /** Un son placé dans le dos du joueur, à `near`..`far` blocs. */
  behind(name, recipe, near, far, gain) {
    const p = this.player.eye ?? this.camera.position;
    const f = this.forward;
    const a = Math.atan2(-f.z, -f.x) + rand(-0.6, 0.6), d = rand(near, far);
    return this.play(name, recipe, null, {
      category: 'creatures', priority: 2, gain, maxDistance: 24,
      x: p.x + Math.cos(a) * d, y: p.y + rand(-0.8, 0.4), z: p.z + Math.sin(a) * d,
    });
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    this.time += dt;
    const pl = this.player;
    const survival = pl.mode === 'survie' && !pl.dead;
    if (!this.isPaused()) this.playTime += dt;
    this.camera.getWorldDirection(this.forward);
    const eye = pl.eye ?? this.camera.position;
    const playerDark = this.darkAt(eye.x, eye.y, eye.z);

    let threat = 0, closest = Infinity, candidate = null;
    for (const m of this.entities.mobs ?? []) {
      if (!m.model) continue;
      let st = this.state.get(m);
      if (!isScary(m, pl)) {
        if (st?.eyes) st.eyes.group.visible = false; // mort, calmé : les yeux s'éteignent
        continue;
      }
      if (!st) { st = { eyes: undefined, hunting: false, twitch: 0, behind: 0, tilt: Math.random() * 6, zOff: 0, zSet: undefined }; this.state.set(m, st); }
      if (st.eyes === undefined || (st.eyes && st.eyes.model !== m.model)) {
        st.eyes?.mats.forEach((mat) => mat.dispose()); // modèle reconstruit : nouveaux halos
        st.eyes = buildEyes(m.model, m.base?.model ?? m.type, m.model.key ?? '') ?? null;
        st.zSet = undefined;
      }
      const g = m.model.group;
      const hx = g.position.x, hy = g.position.y + (m.spec?.eye ?? 1.5), hz = g.position.z;
      const dx = hx - eye.x, dy = hy - eye.y, dz = hz - eye.z;
      const dist = Math.hypot(dx, dy, dz);
      const dark = 1 - smooth(0.25, 0.7, m.brightness ?? m.light ?? 1); // lumière réelle (nuit comprise)
      const hunting = m.target === pl && survival;

      // Repérage : la tête se tord, un crissement si c'est dans le noir et assez près.
      if (hunting && !st.hunting) {
        st.twitch = 0.7;
        if (dark > 0.4 && dist < 20 && this.time - this.lastStinger > STINGER_COOLDOWN) {
          this.lastStinger = this.time;
          this.stats.stingers++;
          this.play('frissons:reperage', stingerSound, { pitch: PITCH[m.type] ?? 1 }, { category: 'creatures', priority: 3, gain: 0.85, x: hx, y: hy, z: hz, maxDistance: 28 });
        }
      }
      st.hunting = hunting;

      // Yeux : éteints en plein jour, ils s'allument dans l'ombre et flambent en chasse.
      if (st.eyes) {
        const flick = 0.85 + 0.15 * Math.sin(this.time * 9 + m.id) * Math.sin(this.time * 3.7 + m.id * 2);
        const k = dark * (hunting ? 1 : 0.55) * flick * (m.flash > 0 ? 0.3 : 1);
        st.eyes.mats.forEach((mat, i) => { mat.opacity = i % 2 ? Math.min(1, k * 1.6) : k * 0.7; });
        // En chasse, le halo enfle un peu à chaque battement du cœur du joueur.
        // De loin, les yeux restent deux points nets dans le noir (comme l'éclat des yeux d'une bête dans les phares).
        const swell = (1 + (hunting ? 0.25 + this.beat * 0.25 : 0)) * clamp(dist / 7, 1, 3);
        const far = clamp(dist / 9, 1, 2.6);
        st.eyes.group.children.forEach((mesh, i) => mesh.scale.setScalar(mesh.userData.base * (i % 2 === 0 ? swell : far)));
        st.eyes.group.visible = k > 0.02;
      }

      // Tête : saccades au repérage, inclinaison lente et malsaine en chasse dans l'ombre.
      const head = m.model.parts.head;
      if (head) {
        // L'animation ne remet pas toujours l'inclinaison (z) à zéro : on retire d'abord notre décalage précédent.
        const baseZ = st.zSet !== undefined && head.rotation.z === st.zSet ? st.zSet - st.zOff : head.rotation.z;
        let zOff = 0;
        if (st.twitch > 0) {
          st.twitch = Math.max(0, st.twitch - dt);
          const step = Math.floor(st.twitch * 18);
          zOff = (((step * 7919 + m.id * 31) % 11) / 10 - 0.5) * 1.1 * (st.twitch / 0.7);
          head.rotation.x += (((step * 104729 + m.id) % 7) / 6 - 0.5) * 0.4 * (st.twitch / 0.7);
        } else if (hunting && dark > 0.35) {
          st.tilt += dt * 0.6;
          zOff = Math.sin(st.tilt) * 0.38 * dark;
        }
        head.rotation.z = baseZ + zOff;
        st.zOff = zOff;
        st.zSet = head.rotation.z;
      }

      // Peur : le plus menaçant des chasseurs.
      threat = Math.max(threat, threatLevel(dist, Math.max(dark, playerDark), hunting));
      if (hunting) closest = Math.min(closest, dist);

      // Screamer : le monstre est resté tapi derrière le joueur, celui-ci se retourne et tombe nez à nez.
      const cos = dist > 0.01 ? (dx * this.forward.x + dy * this.forward.y + dz * this.forward.z) / dist : 1;
      if (dist < 5.5 && cos < BEHIND_COS) st.behind = Math.min(3, st.behind + dt);
      else if (cos >= FACING_COS) { if (st.behind > 0 && !candidate) candidate = { m, st, dist, cos, dark: Math.max(dark, playerDark) }; st.behind = Math.max(0, st.behind - dt * 2); }
      else st.behind = Math.max(0, st.behind - dt * 0.5);
    }

    if (candidate && !this.screaming) {
      const { m, st, dist, cos, dark } = candidate;
      if (screamerAllowed({ enabled: this.enabled, survival, playTime: this.playTime, sinceLast: this.time - this.lastScreamer, dark, dist, behindTime: st.behind, facingCos: cos })
        && this.entities.lineOfSight?.(m, pl) !== false) {
        st.behind = 0;
        if (Math.random() < SCREAMER_CHANCE) this.scream(m);
        else this.lastScreamer = this.time - SCREAMER_COOLDOWN * 0.8; // raté : on attend un peu avant de retenter
      }
    }

    // Cœur et bords de l'écran.
    this.threat += (threat - this.threat) * Math.min(1, dt * (threat > this.threat ? 3 : 0.8));
    this.beat = Math.max(0, this.beat - dt * 4);
    if (this.threat > 0.12 && survival) {
      this.nextBeat -= dt;
      if (this.nextBeat <= 0) {
        const bpm = 72 + 98 * this.threat;
        this.nextBeat = 60 / bpm;
        this.beat = 1;
        this.play('frissons:coeur', fearHeartSound, { strength: this.threat }, { category: 'joueur', priority: 3, gain: 0.35 + this.threat * 0.65, burst: [2, 0.3] });
      }
    } else this.nextBeat = 0.3;
    this.drawVignette(survival ? this.threat : 0);

    // Présences : pas, souffle, griffes, hurlement lointain, dans le dos, la nuit ou sous terre.
    if (survival && playerDark > 0.55 && !this.screaming) {
      this.nextPresence -= dt * (closest < 24 ? 1.6 : 1);
      if (this.nextPresence <= 0) {
        this.nextPresence = rand(40, 100);
        this.stats.presences++;
        const r = Math.random();
        if (closest < 10 && r < 0.35) this.behind('frissons:souffle', breathSound, 1.5, 3, 0.75);
        else if (r < 0.55) this.behind('frissons:pas', creepStepsSound, 3, 7, 0.9);
        else if (r < 0.75) this.behind('frissons:griffes', scratchSound, 3, 8, 0.6);
        else this.behind('frissons:hurlement', distantScreamSound, 14, 20, 0.9);
      }
    }
  }

  /** Le monstre `m` saute au visage du joueur. Utilisable seul (commande de test). */
  scream(m) {
    const type = m?.base?.model ?? m?.type ?? 'zombie';
    const face = faceOf(type, m?.model?.key ?? m?.variant ?? '');
    if (!face) return false;
    this.lastScreamer = this.time;
    this.stats.screamers++;
    this.play('frissons:screamer', screamSound, { pitch: PITCH[m?.type] ?? 1 }, { category: 'creatures', priority: 5, gain: 1.15, burst: [1, 1] });
    if (this.view?.springs?.shake) {
      this.view.springs.shake.kick(5);
      this.view.blastShake = Math.min(1.4, (this.view.blastShake ?? 0) + 1.1);
    }
    if (m) { m.attackAnim = 1; this.state.get(m) && (this.state.get(m).twitch = 0.7); }
    this.screaming = showScreamer(face, { onDone: () => { this.screaming = null; } });
    return true;
  }

  /** Assombrissement carré des bords de l'écran, liseré rouge au rythme du cœur. */
  drawVignette(level) {
    const doc = globalThis.document;
    if (!doc?.body) return;
    if (!this.vignette) {
      if (level < 0.02) return;
      const cv = doc.createElement('canvas');
      cv.width = VIG_W; cv.height = VIG_H;
      cv.className = 'frissons-vignette';
      cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;opacity:0;transition:none';
      const under = doc.getElementById('vignette'); // sous l'interface, comme le voile de blessure
      if (under) under.before(cv); else doc.body.appendChild(cv);
      this.vignette = { cv, ctx: cv.getContext('2d'), img: null, shown: 0, tick: -1 };
      this.vignette.img = this.vignette.ctx.createImageData(VIG_W, VIG_H);
    }
    const v = this.vignette;
    if (level < 0.02) {
      if (v.shown) { v.cv.style.opacity = '0'; v.shown = 0; }
      return;
    }
    const tick = Math.floor(this.time * 12);
    const pulse = this.beat;
    if (tick !== v.tick || pulse > 0.3) {
      v.tick = tick;
      const d = v.img.data, W = VIG_W, H = VIG_H;
      const reach = 0.2 + level * 0.38 + pulse * 0.03;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          // Distance « carrée » au bord, avec un front d'ombre qui grignote par à-coups.
          const ex = Math.min(x + 0.5, W - x - 0.5) / (W / 2), ey = Math.min(y + 0.5, H - y - 0.5) / (H / 2);
          const edge = Math.min(ex * 1.2, ey);
          const n = cellNoise(x >> 1, y >> 1, tick >> 2);
          const a = clamp((reach - edge) / reach + (n - 0.5) * 0.22, 0, 1);
          const i = (y * W + x) * 4;
          const rim = a > 0.12 && a < 0.5 ? pulse * level * (1 - Math.abs(a - 0.31) / 0.19) : 0;
          d[i] = Math.round(4 + 110 * rim); d[i + 1] = 0; d[i + 2] = Math.round(3 + 8 * rim);
          d[i + 3] = Math.round(255 * Math.min(1, a * a * 1.1 + rim * 0.22));
        }
      }
      v.ctx.putImageData(v.img, 0, 0);
    }
    const op = Math.min(0.9, level);
    if (Math.abs(op - v.shown) > 0.01) { v.cv.style.opacity = op.toFixed(2); v.shown = op; }
  }
}
