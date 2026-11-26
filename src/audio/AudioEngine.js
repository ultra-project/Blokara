// Moteur audio : contexte Web Audio, bus par catégorie, son 3D positionnel, polyphonie bornée.
//
// Chaîne du signal :
//   voix → [PannerNode] → bus de catégorie ─┐
//   musique (sec + réverbération) ──────────┼→ mix → passe-bas « sous l'eau » → général
//   ambiances en boucle ────────────────────┘        → compresseur → écrêteur doux → sortie
//
// Le contexte n'est créé qu'au premier geste de l'utilisateur (start()) : avant, play() ne fait rien.
import { VoicePool, RateLimiter } from './pools.js';
import { VolumeSettings, CATEGORIES } from './settings.js';

/** Portée par défaut d'un son 3D, en blocs (cahier des charges §11.4 : atténués sur 16 blocs). */
export const HEARING_DISTANCE = 16;
const UNDERWATER_CUTOFF = 650; // Hz

/** Courbe de l'écrêteur final : linéaire jusqu'à 0,7 puis arrondie, jamais au-delà de ±0,92. */
function softClipCurve() {
  const n = 2049;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(x);
    const y = a <= 0.7 ? a : 0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28);
    curve[i] = Math.sign(x) * y;
  }
  return curve;
}

/**
 * Construit la chaîne de sortie sur un contexte (temps réel ou hors ligne) :
 * retourne { buses: { catégorie → GainNode }, mix, lowpass, master }.
 */
export function buildOutputChain(ctx, volumes) {
  const mix = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 20000;
  lowpass.Q.value = 0.5;
  const master = ctx.createGain();
  master.gain.value = volumes.get('general');
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 10;
  compressor.ratio.value = 8;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.2;
  const clip = ctx.createWaveShaper();
  clip.curve = softClipCurve();
  mix.connect(lowpass).connect(master).connect(compressor).connect(clip).connect(ctx.destination);
  const buses = {};
  for (const c of CATEGORIES) {
    if (c === 'general') continue;
    buses[c] = ctx.createGain();
    buses[c].gain.value = volumes.get(c);
    buses[c].connect(mix);
  }
  return { buses, mix, lowpass, master };
}

export class AudioEngine {
  /**
   * @param storage localStorage (ou équivalent) pour les volumes ; null = pas de persistance
   * @param maxVoices polyphonie des bruitages (la musique et les boucles d'ambiance sont à part)
   */
  constructor({ storage = null, maxVoices = 32 } = {}) {
    this.volumes = new VolumeSettings(storage);
    this.pool = new VoicePool(maxVoices);
    this.limiter = new RateLimiter();
    this.ctx = null;
    this.chain = null;
    this.listenerPos = { x: 0, y: 0, z: 0 };
    this.underwater = false;
    this.startListeners = [];
    /** Compteurs pour le débogage et les vérifications automatiques. */
    this.stats = { played: 0, culled: 0, limited: 0, byName: {} };
    this.volumes.onChange((category, v) => this.applyVolume(category, v));
  }

  get categories() { return CATEGORIES; }
  get started() { return this.ctx !== null; }
  get running() { return this.ctx !== null && this.ctx.state === 'running'; }
  get now() { return this.ctx ? this.ctx.currentTime : 0; }
  /** Voix de bruitage en cours. */
  get activeVoices() { return this.pool.active; }

  /** Volume d'une catégorie (0..1) : 'general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance'. */
  setVolume(category, value) { return this.volumes.set(category, value); }
  getVolume(category) { return this.volumes.get(category); }

  applyVolume(category, v) {
    if (!this.ctx) return;
    const node = category === 'general' ? this.chain.master : this.chain.buses[category];
    node?.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
  }

  /** Appelle `fn(engine)` dès que le contexte existe (tout de suite s'il existe déjà). */
  onStart(fn) {
    if (this.ctx) fn(this);
    else this.startListeners.push(fn);
  }

  /**
   * Crée (ou réveille) le contexte audio. À appeler depuis un geste de l'utilisateur : les
   * navigateurs refusent de jouer du son avant. Retourne true si le contexte existe.
   */
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctor) return false;
    try {
      this.ctx = new Ctor({ latencyHint: 'interactive' });
    } catch (err) {
      console.warn('Audio indisponible', err);
      return false;
    }
    this.chain = buildOutputChain(this.ctx, this.volumes);
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    for (const fn of this.startListeners.splice(0)) fn(this);
    return true;
  }

  /** Met le son en pause (onglet caché) ou le reprend. */
  suspend() { if (this.ctx?.state === 'running') this.ctx.suspend().catch(() => {}); }
  resume() { if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {}); }

  bus(category) {
    return this.chain?.buses[category] ?? this.chain?.buses.joueur ?? null;
  }

  /** Place l'écouteur sur la caméra (position et orientation). `forward` et `up` : vecteurs unitaires. */
  setListener(position, forward, up) {
    this.listenerPos.x = position.x; this.listenerPos.y = position.y; this.listenerPos.z = position.z;
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if (l.positionX) {
      l.positionX.value = position.x; l.positionY.value = position.y; l.positionZ.value = position.z;
      l.forwardX.value = forward.x; l.forwardY.value = forward.y; l.forwardZ.value = forward.z;
      l.upX.value = up.x; l.upY.value = up.y; l.upZ.value = up.z;
    } else { // Firefox
      l.setPosition(position.x, position.y, position.z);
      l.setOrientation(forward.x, forward.y, forward.z, up.x, up.y, up.z);
    }
  }

  /** Sous l'eau, tout le mix est étouffé par un filtre passe-bas. */
  setUnderwater(flag) {
    if (flag === this.underwater) return;
    this.underwater = flag;
    if (this.ctx) this.chain.lowpass.frequency.setTargetAtTime(flag ? UNDERWATER_CUTOFF : 20000, this.ctx.currentTime, 0.08);
  }

  /**
   * Joue un bruitage.
   * @param name   nom pour les statistiques et l'anti-rafale ('block:break', 'mob:vache'…)
   * @param recipe (ctx, out, t, params) → durée (voir synth.js)
   * @param params paramètres de la recette
   * @param o      { category, x, y, z (son 3D si x est défini), gain, priority, maxDistance, burst: [max, fenêtre] }
   * @returns true si le son a été lancé
   */
  play(name, recipe, params = null, o = {}) {
    if (!this.running) return false;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const positional = o.x !== undefined;
    const maxDistance = o.maxDistance ?? HEARING_DISTANCE;
    if (positional) {
      const dx = o.x - this.listenerPos.x, dy = o.y - this.listenerPos.y, dz = o.z - this.listenerPos.z;
      if (dx * dx + dy * dy + dz * dz > maxDistance * maxDistance) { this.stats.culled++; return false; } // trop loin : rien à calculer
    }
    const burst = o.burst ?? DEFAULT_BURST;
    if (!this.limiter.allow(name, now, burst[0], burst[1])) { this.stats.limited++; return false; }

    const out = ctx.createGain();
    out.gain.value = o.gain ?? 1;
    let tail = out;
    if (positional) {
      const panner = ctx.createPanner();
      panner.panningModel = 'equalpower'; // HRTF serait plus beau mais bien plus coûteux
      panner.distanceModel = 'linear';
      panner.refDistance = 1.5;
      panner.maxDistance = maxDistance;
      panner.rolloffFactor = 1;
      if (panner.positionX) { panner.positionX.value = o.x; panner.positionY.value = o.y; panner.positionZ.value = o.z; }
      else panner.setPosition(o.x, o.y, o.z);
      out.connect(panner);
      tail = panner;
    }
    const t = now + 0.004;
    let duration;
    try {
      duration = recipe(ctx, out, t, params ?? NO_PARAMS); // les recettes lisent p.x sans tester null
    } catch (err) {
      console.error(`Son « ${name} » : erreur de synthèse`, err);
      return false;
    }
    const voice = this.pool.acquire(now, t + duration + 0.05, o.priority ?? 1, (stolen) => {
      if (stolen) { // coupure rapide mais sans clic, puis débranchement
        out.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
        setTimeout(() => tail.disconnect(), 80);
      } else tail.disconnect();
    });
    if (!voice) return false; // polyphonie pleine de sons plus importants : `out` n'est branché nulle part
    tail.connect(this.bus(o.category ?? 'joueur'));
    this.stats.played++;
    this.stats.byName[name] = (this.stats.byName[name] ?? 0) + 1;
    return true;
  }

  /** À appeler à chaque image : libère les voix terminées. */
  update() {
    if (this.ctx) this.pool.sweep(this.ctx.currentTime);
  }
}

const DEFAULT_BURST = [3, 0.06];
const NO_PARAMS = Object.freeze({});
