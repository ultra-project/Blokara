// Synthèse des bruitages : tout est fabriqué par code avec la Web Audio API (bruit filtré,
// oscillateurs, enveloppes), sans aucun fichier audio. Chaque son varie un peu à chaque fois
// (hauteur, durée, nombre de grains) pour ne pas sonner répétitif.
//
// Une « recette » a la forme (ctx, out, t, params) → durée en secondes : elle branche ses nœuds
// sur `out` à partir de l'instant `t` et tous ses nœuds s'arrêtent d'eux-mêmes. Elle fonctionne
// aussi bien dans un AudioContext que dans une OfflineAudioContext (export WAV, offline.js).

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

// --- Briques de base ---------------------------------------------------------------------------

const resources = new WeakMap(); // contexte → tampons de bruit et formes d'onde partagés

function shared(ctx) {
  let r = resources.get(ctx);
  if (!r) { r = { noise: {}, waves: {} }; resources.set(ctx, r); }
  return r;
}

/** Tampon de bruit de 2 s partagé par tous les sons : blanc, ou brun (grave, pour les grondements). */
export function noiseBuffer(ctx, kind = 'white') {
  const r = shared(ctx);
  if (r.noise[kind]) return r.noise[kind];
  const length = Math.floor(ctx.sampleRate * 2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * white) / 1.02; data[i] = last * 3.5; }
    else data[i] = white;
  }
  r.noise[kind] = buffer;
  return buffer;
}

/** Source de bruit démarrée à `t` pour `dur` secondes (départ aléatoire dans le tampon). */
export function noise(ctx, t, dur, kind = 'white', rate = 1) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, kind);
  src.loop = true;
  src.playbackRate.value = rate;
  src.start(t, Math.random() * 1.8);
  src.stop(t + dur);
  return src;
}

export function filter(ctx, type, frequency, q = 0.7) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = Math.min(frequency, ctx.sampleRate * 0.45);
  f.Q.value = q;
  return f;
}

/** Gain avec enveloppe attaque / décroissance exponentielle (percussive). */
export function envAD(ctx, t, attack, decay, peak) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(Math.max(peak, 0.00011), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

/** Gain avec enveloppe attaque / tenue / relâchement (sons tenus : cris, souffles). */
export function envASR(ctx, t, attack, hold, release, peak) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + attack + hold);
  g.gain.linearRampToValueAtTime(0, t + attack + hold + release);
  return g;
}

/** Oscillateur glissant de f0 à f1 sur `dur`, arrêté tout seul. */
export function sweepOsc(ctx, t, type, f0, f1, dur) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(f0, 1), t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  o.start(t);
  o.stop(t + dur + 0.03);
  return o;
}

/** Forme d'onde périodique partagée, définie par l'amplitude de ses harmoniques. */
export function wave(ctx, name, harmonics) {
  const r = shared(ctx);
  if (!r.waves[name]) {
    const real = new Float32Array(harmonics.length + 1);
    const imag = new Float32Array(harmonics.length + 1);
    harmonics.forEach((h, i) => { imag[i + 1] = h; });
    r.waves[name] = ctx.createPeriodicWave(real, imag);
  }
  return r.waves[name];
}

// --- Blocs : casse, pose, coup de pioche, pas, atterrissage ---------------------------------------

/**
 * Timbre de chaque matériau : un ou deux bruits filtrés (le « grain »), un ton grave optionnel
 * (le « corps » du choc) et des partiels sinusoïdaux pour ce qui tinte (verre, métal).
 */
export const MATERIAL_SOUNDS = {
  pierre: {
    noise: [{ type: 'bandpass', f: 1900, q: 0.9, dur: 0.055, gain: 0.9 }],
    tone: { wave: 'sine', f: 170, to: 85, dur: 0.05, gain: 0.5 },
    grains: 4, gap: 0.045,
  },
  bois: {
    noise: [
      { type: 'bandpass', f: 520, q: 4, dur: 0.08, gain: 1.5 },
      { type: 'bandpass', f: 1150, q: 5, dur: 0.05, gain: 0.6 },
    ],
    tone: { wave: 'triangle', f: 240, to: 165, dur: 0.07, gain: 0.45 },
    grains: 3, gap: 0.055,
  },
  terre: {
    noise: [{ type: 'lowpass', f: 900, q: 0.7, dur: 0.09, gain: 0.8, attack: 0.004 }],
    tone: { wave: 'sine', f: 110, to: 60, dur: 0.06, gain: 0.35 },
    grains: 3, gap: 0.05,
  },
  gravier: {
    noise: [{ type: 'bandpass', f: 1500, q: 0.8, dur: 0.045, gain: 0.8 }],
    tone: { wave: 'sine', f: 130, to: 70, dur: 0.04, gain: 0.2 },
    grains: 6, gap: 0.032, stepGrains: 3,
  },
  sable: {
    noise: [{ type: 'bandpass', f: 3800, q: 0.6, dur: 0.11, gain: 0.5, attack: 0.015 }],
    grains: 3, gap: 0.05, stepGrains: 2,
  },
  herbe: {
    noise: [{ type: 'bandpass', f: 2600, q: 0.7, dur: 0.08, gain: 0.5, attack: 0.008 }],
    tone: { wave: 'sine', f: 120, to: 70, dur: 0.05, gain: 0.3 },
    grains: 3, gap: 0.05,
  },
  plante: {
    noise: [{ type: 'highpass', f: 3500, q: 0.5, dur: 0.06, gain: 0.32, attack: 0.01 }],
    grains: 4, gap: 0.035, stepGrains: 2,
  },
  verre: {
    noise: [{ type: 'highpass', f: 4500, q: 0.7, dur: 0.05, gain: 0.35 }],
    partials: { f: 2100, gain: 0.16, list: [[1, 1, 0.25], [1.52, 0.7, 0.2], [2.41, 0.5, 0.15], [3.37, 0.35, 0.1]] },
    grains: 5, gap: 0.04,
  },
  laine: {
    noise: [{ type: 'lowpass', f: 420, q: 0.5, dur: 0.1, gain: 1.1, attack: 0.01 }],
    grains: 2, gap: 0.06,
  },
  neige: {
    noise: [
      { type: 'bandpass', f: 1100, q: 1.5, dur: 0.09, gain: 0.8, attack: 0.012 },
      { type: 'highpass', f: 5000, q: 0.7, dur: 0.05, gain: 0.16, attack: 0.02 },
    ],
    grains: 3, gap: 0.06, stepGrains: 2,
  },
  metal: {
    noise: [{ type: 'highpass', f: 3000, q: 0.7, dur: 0.02, gain: 0.35 }],
    tone: { wave: 'sine', f: 180, to: 120, dur: 0.04, gain: 0.3 },
    partials: { f: 620, gain: 0.14, list: [[1, 1, 0.45], [2.76, 0.6, 0.35], [5.4, 0.35, 0.2], [8.9, 0.2, 0.12]] },
    grains: 2, gap: 0.08,
  },
  liquide: {
    noise: [{ type: 'lowpass', f: 700, q: 0.7, dur: 0.12, gain: 0.5, attack: 0.01 }],
    tone: { wave: 'sine', f: 260, to: 620, dur: 0.09, gain: 0.35 },
    grains: 2, gap: 0.07,
  },
};

/** Façon de jouer le matériau selon l'action. */
const ACTIONS = {
  break: { grains: 'all', gain: 0.9, pitch: 0.95, dur: 1.3, tone: 1 },
  place: { grains: 1, gain: 0.7, pitch: 0.8, dur: 1.0, tone: 1.4 },
  hit: { grains: 1, gain: 0.42, pitch: 1.18, dur: 0.8, tone: 0.6 },
  step: { grains: 'step', gain: 0.3, pitch: 1.05, dur: 0.9, tone: 0.5 },
  land: { grains: 'step', gain: 0.5, pitch: 0.85, dur: 1.2, tone: 1.2 },
};

function grain(ctx, out, t, m, gain, pitch, durMul, toneMul) {
  let end = t;
  for (const layer of m.noise) {
    const dur = layer.dur * durMul * rand(0.85, 1.2);
    const attack = layer.attack ?? 0.002;
    const src = noise(ctx, t, attack + dur + 0.02);
    const f = filter(ctx, layer.type, layer.f * pitch * rand(0.88, 1.14), layer.q);
    const g = envAD(ctx, t, attack, dur, layer.gain * gain);
    src.connect(f).connect(g).connect(out);
    end = Math.max(end, t + attack + dur);
  }
  if (m.tone && toneMul > 0) {
    const dur = m.tone.dur * durMul;
    const o = sweepOsc(ctx, t, m.tone.wave, m.tone.f * pitch, m.tone.to * pitch, dur);
    o.connect(envAD(ctx, t, 0.002, dur, m.tone.gain * gain * toneMul)).connect(out);
    end = Math.max(end, t + dur);
  }
  if (m.partials) {
    const base = m.partials.f * pitch * rand(0.85, 1.2);
    for (const [ratio, level, decay] of m.partials.list) {
      const dur = decay * durMul;
      const o = sweepOsc(ctx, t, 'sine', base * ratio, base * ratio, dur);
      o.connect(envAD(ctx, t, 0.001, dur, level * gain * m.partials.gain)).connect(out);
      end = Math.max(end, t + dur);
    }
  }
  return end;
}

/**
 * Son d'un bloc. params : { material, action: 'break'|'place'|'hit'|'step'|'land', intensity }.
 * Pour 'land', intensity suit la hauteur de chute : un choc sourd s'ajoute.
 */
export function blockSound(ctx, out, t, p = {}) {
  const m = MATERIAL_SOUNDS[p.material] ?? MATERIAL_SOUNDS.pierre;
  const a = ACTIONS[p.action] ?? ACTIONS.hit;
  const intensity = p.intensity ?? 1;
  const count = a.grains === 'all' ? m.grains : a.grains === 'step' ? (m.stepGrains ?? 1) : a.grains;
  let time = t;
  let end = t;
  for (let i = 0; i < count; i++) {
    const gain = a.gain * intensity * (i === 0 ? 1 : rand(0.45, 0.8));
    end = Math.max(end, grain(ctx, out, time, m, gain, a.pitch * rand(0.92, 1.1), a.dur, a.tone));
    time += m.gap * rand(0.6, 1.5);
  }
  if (p.action === 'land') {
    const dur = 0.09 + 0.03 * intensity;
    sweepOsc(ctx, t, 'sine', 95, 45, dur).connect(envAD(ctx, t, 0.003, dur, 0.35 * intensity)).connect(out);
    end = Math.max(end, t + dur);
  }
  return end - t + 0.02;
}

// --- Joueur --------------------------------------------------------------------------------------

/** Saut : léger froissement, presque inaudible. */
export function jumpSound(ctx, out, t) {
  const src = noise(ctx, t, 0.14);
  const f = filter(ctx, 'bandpass', 500, 0.8);
  f.frequency.setValueAtTime(380 * rand(0.9, 1.1), t);
  f.frequency.exponentialRampToValueAtTime(900, t + 0.1);
  src.connect(f).connect(envAD(ctx, t, 0.025, 0.09, 0.16)).connect(out);
  return 0.16;
}

/** Voix courte du joueur : « ouf » quand il prend un coup, plus long et descendant à la mort. */
function playerVoice(ctx, out, t, f0, f1, dur, gain) {
  const o = sweepOsc(ctx, t, 'sawtooth', f0, f1, dur);
  const mix = envASR(ctx, t, 0.012, dur * 0.35, dur * 0.6, gain);
  for (const [freq, q, level] of [[650, 4, 1], [1150, 5, 0.5], [2500, 6, 0.15]]) {
    const band = filter(ctx, 'bandpass', freq * rand(0.94, 1.06), q);
    const g = ctx.createGain();
    g.gain.value = level;
    o.connect(band).connect(g).connect(mix);
  }
  mix.connect(out);
}

export function hurtSound(ctx, out, t) {
  const p = rand(0.92, 1.1);
  playerVoice(ctx, out, t, 250 * p, 150 * p, 0.17, 0.75);
  // Le choc lui-même.
  noise(ctx, t, 0.08).connect(filter(ctx, 'lowpass', 600, 0.7)).connect(envAD(ctx, t, 0.002, 0.06, 0.5)).connect(out);
  sweepOsc(ctx, t, 'sine', 140, 60, 0.07).connect(envAD(ctx, t, 0.002, 0.07, 0.4)).connect(out);
  return 0.24;
}

export function deathSound(ctx, out, t) {
  playerVoice(ctx, out, t, 230, 70, 0.75, 0.7);
  sweepOsc(ctx, t + 0.05, 'sine', 110, 38, 0.6).connect(envAD(ctx, t + 0.05, 0.01, 0.6, 0.5)).connect(out);
  noise(ctx, t + 0.55, 0.25).connect(filter(ctx, 'lowpass', 300, 0.7)).connect(envAD(ctx, t + 0.55, 0.004, 0.2, 0.5)).connect(out);
  return 0.9;
}

/** Manger : trois « croc » rapprochés (bruit haché, comme une bouchée croquante). */
export function eatSound(ctx, out, t) {
  let time = t;
  for (let bite = 0; bite < 3; bite++) {
    const freq = rand(900, 1500);
    for (let k = 0; k < 4; k++) { // chaque croc = 4 éclats de 12 ms
      const tk = time + k * rand(0.011, 0.017);
      const band = filter(ctx, 'bandpass', freq * rand(0.8, 1.3), 1.6);
      noise(ctx, tk, 0.03).connect(band).connect(envAD(ctx, tk, 0.001, 0.016, rand(0.35, 0.6))).connect(out);
    }
    sweepOsc(ctx, time, 'sine', 210, 150, 0.05).connect(envAD(ctx, time, 0.003, 0.05, 0.12)).connect(out);
    time += rand(0.15, 0.2);
  }
  return time - t + 0.05;
}

/** Coup dans le vide : souffle bref qui monte puis redescend. */
export function swingSound(ctx, out, t) {
  const dur = rand(0.16, 0.2);
  const f = filter(ctx, 'bandpass', 600, 1.4);
  const p = rand(0.85, 1.2);
  f.frequency.setValueAtTime(450 * p, t);
  f.frequency.exponentialRampToValueAtTime(1700 * p, t + dur * 0.45);
  f.frequency.exponentialRampToValueAtTime(700 * p, t + dur);
  noise(ctx, t, dur + 0.02).connect(f).connect(envASR(ctx, t, dur * 0.4, 0, dur * 0.6, 0.3)).connect(out);
  return dur + 0.03;
}

/** Bulle : petite note sinusoïdale qui monte. */
export function bubble(ctx, out, t, freq = rand(350, 900), gain = 0.2) {
  const dur = rand(0.05, 0.09);
  sweepOsc(ctx, t, 'sine', freq, freq * rand(1.6, 2.2), dur).connect(envAD(ctx, t, 0.004, dur, gain)).connect(out);
  return dur;
}

/** Éclaboussure : gerbe de bruit qui s'assourdit, corps grave et quelques bulles. */
export function splashSound(ctx, out, t, p = {}) {
  const k = p.intensity ?? 1;
  const f = filter(ctx, 'lowpass', 3000, 0.8);
  f.frequency.setValueAtTime(3500, t);
  f.frequency.exponentialRampToValueAtTime(450, t + 0.45);
  noise(ctx, t, 0.55).connect(f).connect(envAD(ctx, t, 0.012, 0.5, 0.5 * k)).connect(out);
  const hp = filter(ctx, 'highpass', 2500, 0.7);
  noise(ctx, t, 0.3).connect(hp).connect(envAD(ctx, t, 0.02, 0.25, 0.12 * k)).connect(out);
  sweepOsc(ctx, t, 'sine', 160, 70, 0.14).connect(envAD(ctx, t, 0.004, 0.14, 0.35 * k)).connect(out);
  for (let i = 0; i < 5; i++) bubble(ctx, out, t + 0.12 + i * rand(0.04, 0.09), rand(300, 800), 0.12 * k);
  return 0.75;
}

/** Ramassage d'objet : « pop ». */
export function pickupSound(ctx, out, t) {
  const f = rand(520, 760);
  sweepOsc(ctx, t, 'sine', f, f * 2.1, 0.07).connect(envAD(ctx, t, 0.003, 0.09, 0.3)).connect(out);
  sweepOsc(ctx, t, 'triangle', f * 2, f * 3, 0.04).connect(envAD(ctx, t, 0.002, 0.04, 0.06)).connect(out);
  return 0.12;
}

/** Clic d'interface : tic sec et discret. */
export function clickSound(ctx, out, t) {
  sweepOsc(ctx, t, 'triangle', 1250, 900, 0.03).connect(envAD(ctx, t, 0.001, 0.035, 0.22)).connect(out);
  noise(ctx, t, 0.02).connect(filter(ctx, 'highpass', 3500, 0.7)).connect(envAD(ctx, t, 0.001, 0.012, 0.12)).connect(out);
  return 0.06;
}

/** Coup porté sur une créature : claque sourde. */
export function thwackSound(ctx, out, t) {
  noise(ctx, t, 0.09).connect(filter(ctx, 'bandpass', rand(700, 1000), 1.1)).connect(envAD(ctx, t, 0.002, 0.07, 0.55)).connect(out);
  sweepOsc(ctx, t, 'sine', 190, 80, 0.08).connect(envAD(ctx, t, 0.002, 0.08, 0.45)).connect(out);
  return 0.12;
}

// --- Explosion -----------------------------------------------------------------------------------

/** Explosion : claquement, grondement de bruit brun qui s'assourdit, infra-basse. `power` ≈ 4 pour la dynamite. */
export function explosionSound(ctx, out, t, p = {}) {
  const k = Math.min(1.4, 0.6 + (p.power ?? 4) * 0.12);
  const dur = 1.1 + 0.25 * k;
  const pitch = rand(0.85, 1.15);
  // Claquement initial.
  noise(ctx, t, 0.12).connect(filter(ctx, 'bandpass', 1400 * pitch, 0.6)).connect(envAD(ctx, t, 0.001, 0.1, 0.7 * k)).connect(out);
  // Corps : bruit brun dont le passe-bas se referme.
  const lp = filter(ctx, 'lowpass', 1000, 0.8);
  lp.frequency.setValueAtTime(1200 * pitch, t);
  lp.frequency.exponentialRampToValueAtTime(70, t + dur);
  noise(ctx, t, dur + 0.05, 'brown', rand(0.8, 1.1)).connect(lp).connect(envAD(ctx, t, 0.006, dur, 1.5 * k)).connect(out);
  // Débris qui retombent.
  const hp = filter(ctx, 'bandpass', 2600, 0.5);
  noise(ctx, t + 0.05, 0.7).connect(hp).connect(envAD(ctx, t + 0.05, 0.05, 0.6, 0.1 * k)).connect(out);
  // Infra-basse.
  sweepOsc(ctx, t, 'sine', 85 * pitch, 30, 0.7).connect(envAD(ctx, t, 0.004, 0.7, 0.8 * k)).connect(out);
  return dur + 0.08;
}

/**
 * Grosse explosion (power ≥ 6 : baril, nitroglycérine, plastic, bombes) : claquement sec, souffle,
 * grondement très long qui roule et revient en écho, infra-basse qui fait trembler. Bombe atomique :
 * près de six secondes de tonnerre.
 */
export function bigExplosionSound(ctx, out, t, p = {}) {
  const power = p.power ?? 8;
  const k = Math.min(1.8, 0.9 + power * 0.045);
  const dur = Math.min(6, 1.6 + power * 0.2);
  const pitch = rand(0.9, 1.1) * (power >= 16 ? 0.7 : 1);
  const tail = echo(ctx, out, t, 0.23, 0.45, dur + 1);
  // Claquement de la détonation (double : l'onde, puis son retour sur le sol).
  for (const [dt, g] of [[0, 1], [0.035, 0.55]]) {
    noise(ctx, t + dt, 0.14).connect(filter(ctx, 'bandpass', 1800 * pitch, 0.5)).connect(envAD(ctx, t + dt, 0.001, 0.12, 0.9 * k * g)).connect(out);
  }
  // Souffle : bruit blanc qui se referme vite.
  const hs = filter(ctx, 'lowpass', 6000, 0.6);
  hs.frequency.setValueAtTime(7000, t);
  hs.frequency.exponentialRampToValueAtTime(400, t + 0.9);
  noise(ctx, t, 1).connect(hs).connect(envAD(ctx, t, 0.004, 0.9, 0.6 * k)).connect(out);
  // Grondement : deux bruits bruns décalés, le second plus grave, envoyés aussi dans l'écho.
  for (const [dt, f0, g] of [[0, 1100, 1.6], [0.25, 420, 1.2]]) {
    const lp = filter(ctx, 'lowpass', f0, 0.8);
    lp.frequency.setValueAtTime(f0 * pitch, t + dt);
    lp.frequency.exponentialRampToValueAtTime(45, t + dt + dur);
    const env = envAD(ctx, t + dt, 0.02, dur, g * k);
    noise(ctx, t + dt, dur + 0.1, 'brown', rand(0.7, 0.9)).connect(lp).connect(env);
    env.connect(out);
    env.connect(tail);
  }
  // Débris qui retombent en pluie.
  noise(ctx, t + 0.3, 1.6).connect(filter(ctx, 'bandpass', 2400, 0.6)).connect(envASR(ctx, t + 0.3, 0.2, 0.5, 0.9, 0.08 * k)).connect(out);
  // Infra-basse.
  sweepOsc(ctx, t, 'sine', 70 * pitch, 22, dur * 0.8).connect(envAD(ctx, t, 0.01, dur * 0.8, 0.95 * k)).connect(out);
  return dur + 1.2;
}

/**
 * Charge de plastic armée : bips aigus qui se rapprochent (mêmes périodes que la diode,
 * entity/PrimedDynamite.js, ledOn) jusqu'à la détonation. `duration` en secondes.
 */
export function armedSound(ctx, out, t, p = {}) {
  const total = Math.round((p.duration ?? 5) * 20);
  for (let e = 0; e < total; e++) {
    const left = total - e;
    const period = left > 60 ? 20 : left > 30 ? 10 : left > 12 ? 5 : 2;
    if (e % period !== 0) continue;
    const tt = t + e / 20;
    sweepOsc(ctx, tt, 'square', 2900, 2900, 0.06).connect(filter(ctx, 'lowpass', 5000, 0.7)).connect(envASR(ctx, tt, 0.003, 0.045, 0.01, 0.09)).connect(out);
  }
  return total / 20 + 0.1;
}

/** Bombe atomique : sirène d'alerte qui monte et descend, de plus en plus vite. `duration` en secondes. */
export function sirenSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 10;
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  const o2 = ctx.createOscillator();
  o2.type = 'triangle';
  let tt = t, cycle = 2.6;
  o.frequency.setValueAtTime(420, t);
  o2.frequency.setValueAtTime(421.5, t);
  while (tt < t + dur) {
    const up = Math.min(t + dur, tt + cycle * 0.6), down = Math.min(t + dur, tt + cycle);
    o.frequency.linearRampToValueAtTime(980, up); o2.frequency.linearRampToValueAtTime(983, up);
    o.frequency.linearRampToValueAtTime(420, down); o2.frequency.linearRampToValueAtTime(421.5, down);
    tt = down;
    cycle = Math.max(0.7, cycle * 0.86);
  }
  const lp = filter(ctx, 'lowpass', 2200, 1.2);
  const g = envASR(ctx, t, 0.4, dur - 0.6, 0.2, 0.16);
  o.connect(lp); o2.connect(lp);
  lp.connect(g).connect(out);
  o.start(t); o2.start(t);
  o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  return dur + 0.1;
}

/** Mèche d'un rampeur : sifflement qui enfle avant l'explosion. */
export function fuseSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 1.5;
  const f = filter(ctx, 'bandpass', 5200, 1.2);
  f.frequency.setValueAtTime(4200, t);
  f.frequency.linearRampToValueAtTime(7000, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.14, t + 0.08);
  g.gain.linearRampToValueAtTime(0.3, t + dur - 0.05);
  g.gain.linearRampToValueAtTime(0, t + dur);
  noise(ctx, t, dur + 0.02).connect(f).connect(g).connect(out);
  return dur + 0.03;
}

// --- Ouverture des portails (render/portalOpening.js) ---------------------------------------------

/** Écho simple (délai réinjecté) : donne de l'ampleur aux grands chocs. Rend l'entrée du délai. */
function echo(ctx, out, t, time, feedback, dur) {
  const d = ctx.createDelay(1);
  d.delayTime.value = time;
  const fb = ctx.createGain();
  fb.gain.setValueAtTime(feedback, t);
  fb.gain.linearRampToValueAtTime(0, t + dur);
  const lp = filter(ctx, 'lowpass', 2400, 0.5);
  d.connect(lp).connect(fb).connect(d);
  lp.connect(out);
  return d;
}

/** Flammes qui courent sur le cadre : grondement qui enfle, crépitements. `duration` en secondes. */
export function portalFlameSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 1.2;
  const bp = filter(ctx, 'bandpass', 300, 0.6);
  bp.frequency.setValueAtTime(260, t);
  bp.frequency.exponentialRampToValueAtTime(1100, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.7, t + dur * 0.85);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.15);
  noise(ctx, t, dur + 0.2, 'brown', 1.4).connect(bp).connect(g).connect(out);
  // Crépitements : petits claquements aigus de plus en plus nombreux.
  for (let i = 0; i < 26; i++) {
    const at = t + dur * Math.sqrt(Math.random());
    noise(ctx, at, 0.03).connect(filter(ctx, 'highpass', rand(2500, 5000), 0.8)).connect(envAD(ctx, at, 0.001, 0.025, rand(0.1, 0.3))).connect(out);
  }
  return dur + 0.2;
}

/** Souffle : aspiration (bruit qui monte) puis déflagration de feu (choc grave et ronflement). */
export function portalBlastSound(ctx, out, t, p = {}) {
  const inhale = p.inhale ?? 0.4;
  const hp = filter(ctx, 'bandpass', 400, 0.9);
  hp.frequency.setValueAtTime(300, t);
  hp.frequency.exponentialRampToValueAtTime(3200, t + inhale);
  const gi = ctx.createGain();
  gi.gain.setValueAtTime(0.0001, t);
  gi.gain.exponentialRampToValueAtTime(0.5, t + inhale);
  gi.gain.linearRampToValueAtTime(0, t + inhale + 0.02);
  noise(ctx, t, inhale + 0.03).connect(hp).connect(gi).connect(out);
  const b = t + inhale;
  const tail = echo(ctx, out, b, 0.13, 0.35, 1.2);
  // Choc.
  noise(ctx, b, 0.1).connect(filter(ctx, 'bandpass', 900, 0.6)).connect(envAD(ctx, b, 0.001, 0.09, 0.9)).connect(out);
  sweepOsc(ctx, b, 'sine', 95, 28, 0.9).connect(envAD(ctx, b, 0.003, 0.9, 1.1)).connect(out);
  // Ronflement du feu qui s'échappe.
  const lp = filter(ctx, 'lowpass', 1800, 0.7);
  lp.frequency.setValueAtTime(2600, b);
  lp.frequency.exponentialRampToValueAtTime(120, b + 1.4);
  const roar = envAD(ctx, b, 0.01, 1.4, 1.3);
  noise(ctx, b, 1.5, 'brown', 0.9).connect(lp).connect(roar);
  roar.connect(out); roar.connect(tail);
  return inhale + 1.6;
}

/** Ouverture du portail : nappe tourbillonnante qui monte (`tone` : 'fournaise' grave, 'elise' cristalline). */
export function portalOpenSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 1.4;
  const bright = p.tone === 'elise';
  const base = bright ? 392 : 110;
  const notes = bright ? [1, 1.25, 1.5, 2, 2.5] : [1, 1.5, 2, 3];
  for (const [i, k] of notes.entries()) {
    const o = sweepOsc(ctx, t, bright ? 'sine' : 'sawtooth', base * k * 0.5, base * k, dur);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5 + i * 1.3;
    const depth = ctx.createGain();
    depth.gain.value = base * k * 0.012;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t); lfo.stop(t + dur + 0.05);
    const lp = filter(ctx, 'lowpass', bright ? 6000 : 900, 0.8);
    o.connect(lp).connect(envASR(ctx, t + i * 0.06, dur * 0.4, dur * 0.3, dur * 0.3, (bright ? 0.12 : 0.1) / Math.sqrt(i + 1))).connect(out);
  }
  // Souffle tourbillonnant.
  const bp = filter(ctx, 'bandpass', 600, 2);
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(bright ? 3000 : 1400, t + dur);
  noise(ctx, t, dur).connect(bp).connect(envASR(ctx, t, dur * 0.5, dur * 0.2, dur * 0.3, 0.25)).connect(out);
  return dur + 0.1;
}

/** Coup de marteau de juge géant : claquement du bois, choc énorme, cloche du tribunal et écho. */
export function gavelSlamSound(ctx, out, t) {
  const tail = echo(ctx, out, t, 0.21, 0.45, 2.2);
  // Bois dur.
  for (const f of [1100, 1700]) {
    const n = noise(ctx, t, 0.12).connect(filter(ctx, 'bandpass', f, 2.5)).connect(envAD(ctx, t, 0.001, 0.11, 1.0));
    n.connect(out); n.connect(tail);
  }
  sweepOsc(ctx, t, 'triangle', 420, 160, 0.12).connect(envAD(ctx, t, 0.001, 0.12, 0.8)).connect(out);
  // Choc et infra-basse.
  const lp = filter(ctx, 'lowpass', 1400, 0.8);
  lp.frequency.setValueAtTime(1400, t);
  lp.frequency.exponentialRampToValueAtTime(60, t + 1.6);
  const body = envAD(ctx, t, 0.004, 1.6, 1.6);
  noise(ctx, t, 1.7, 'brown', 0.8).connect(lp).connect(body);
  body.connect(out); body.connect(tail);
  sweepOsc(ctx, t, 'sine', 70, 22, 1.4).connect(envAD(ctx, t, 0.003, 1.4, 1.3)).connect(out);
  // Cloche : partiels inharmoniques qui résonnent longtemps.
  for (const [k, a] of [[1, 0.22], [2.76, 0.12], [5.4, 0.07], [8.93, 0.04]]) {
    const o = sweepOsc(ctx, t, 'sine', 196 * k, 196 * k, 2.6);
    const g = envAD(ctx, t + 0.01, 0.005, 2.5, a);
    o.connect(g); g.connect(out); g.connect(tail);
  }
  return 3.2;
}

/** Battement de cœur : deux coups sourds (« boum-boum »). `strength` 0..1,2. */
export function heartbeatSound(ctx, out, t, p = {}) {
  const k = p.strength ?? 1;
  for (const [dt, a] of [[0, 1], [0.2, 0.7]]) {
    sweepOsc(ctx, t + dt, 'sine', 70, 38, 0.18).connect(envAD(ctx, t + dt, 0.006, 0.17, 0.9 * a * k)).connect(out);
    noise(ctx, t + dt, 0.08, 'brown').connect(filter(ctx, 'lowpass', 160, 0.7)).connect(envAD(ctx, t + dt, 0.004, 0.07, 0.6 * a * k)).connect(out);
  }
  return 0.45;
}

/** Grondement des profondeurs : basses qui battent entre elles et bruit sourd qui enfle. */
export function portalDroneSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 2.2;
  for (const f of [41, 43.5, 55]) {
    const o = sweepOsc(ctx, t, 'sawtooth', f, f * 0.94, dur);
    o.connect(filter(ctx, 'lowpass', 180, 1.2)).connect(envASR(ctx, t, dur * 0.6, dur * 0.3, dur * 0.1, 0.22)).connect(out);
  }
  const lp = filter(ctx, 'lowpass', 120, 0.8);
  lp.frequency.setValueAtTime(120, t);
  lp.frequency.exponentialRampToValueAtTime(600, t + dur);
  noise(ctx, t, dur, 'brown').connect(lp).connect(envASR(ctx, t, dur * 0.8, dur * 0.1, dur * 0.1, 0.9)).connect(out);
  return dur + 0.05;
}

/** Grognement de bête : voix rauque très grave (dents de scie filtrées en formants, vibrato instable). */
export function demonGrowlSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 1.4;
  const o = sweepOsc(ctx, t, 'sawtooth', 62, 48, dur);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 9;
  const depth = ctx.createGain();
  depth.gain.value = 9;
  lfo.connect(depth).connect(o.frequency);
  lfo.start(t); lfo.stop(t + dur + 0.05);
  const env = envASR(ctx, t, dur * 0.3, dur * 0.5, dur * 0.2, 0.55);
  for (const [f, q] of [[320, 4], [700, 5], [1100, 6]]) o.connect(filter(ctx, 'bandpass', f, q)).connect(env);
  env.connect(out);
  // Râle : bruit filtré qui gratte.
  noise(ctx, t, dur).connect(filter(ctx, 'bandpass', 450, 3)).connect(envASR(ctx, t, dur * 0.4, dur * 0.4, dur * 0.2, 0.3)).connect(out);
  return dur + 0.1;
}

/** Rugissement : hurlement rauque qui monte puis retombe, sur un choc énorme et un écho de caverne. */
export function demonRoarSound(ctx, out, t) {
  const dur = 1.9;
  const tail = echo(ctx, out, t, 0.27, 0.5, 2.4);
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(70, t);
  o.frequency.exponentialRampToValueAtTime(150, t + 0.25);
  o.frequency.exponentialRampToValueAtTime(55, t + dur);
  o.start(t); o.stop(t + dur + 0.05);
  const o2 = sweepOsc(ctx, t, 'square', 74, 52, dur);
  const env = envASR(ctx, t, 0.06, dur * 0.55, dur * 0.4, 0.5);
  for (const [f, q] of [[380, 3], [850, 4], [1500, 5], [2600, 6]]) { o.connect(filter(ctx, 'bandpass', f, q)).connect(env); o2.connect(filter(ctx, 'bandpass', f, q)).connect(env); }
  env.connect(out); env.connect(tail);
  noise(ctx, t, dur).connect(filter(ctx, 'bandpass', 900, 1.2)).connect(envASR(ctx, t, 0.05, dur * 0.5, dur * 0.45, 0.5)).connect(tail);
  sweepOsc(ctx, t, 'sine', 60, 20, 1.6).connect(envAD(ctx, t, 0.004, 1.6, 1.4)).connect(out);
  return dur + 2;
}

// --- Voltite (src/gameplay/voltite.js) -------------------------------------------------------------

/** Fréquence d'une note de bloc musical : 0 = fa dièse grave (185 Hz) à 24 = deux octaves plus haut. */
export const noteFrequency = (note) => 185 * Math.pow(2, note / 12);

/** Note d'un bloc musical. `instrument` : harpe, basse, cloche, tambour, caisse, clic, guitare. */
export function noteSound(ctx, out, t, p = {}) {
  const f = noteFrequency(p.note ?? 12);
  switch (p.instrument) {
    case 'basse':
      sweepOsc(ctx, t, 'triangle', f / 4, f / 4, 0.5).connect(envAD(ctx, t, 0.004, 0.45, 0.5)).connect(out);
      return 0.55;
    case 'cloche':
      sweepOsc(ctx, t, 'sine', f * 2, f * 2, 1.4).connect(envAD(ctx, t, 0.002, 1.3, 0.35)).connect(out);
      sweepOsc(ctx, t, 'sine', f * 5.4, f * 5.4, 0.6).connect(envAD(ctx, t, 0.002, 0.5, 0.08)).connect(out);
      return 1.45;
    case 'tambour':
      sweepOsc(ctx, t, 'sine', f * 0.6, f * 0.25, 0.18).connect(envAD(ctx, t, 0.002, 0.18, 0.6)).connect(out);
      noise(ctx, t, 0.06).connect(filter(ctx, 'lowpass', 900, 0.7)).connect(envAD(ctx, t, 0.001, 0.05, 0.25)).connect(out);
      return 0.22;
    case 'caisse':
      noise(ctx, t, 0.15).connect(filter(ctx, 'bandpass', f * 6, 0.9)).connect(envAD(ctx, t, 0.001, 0.13, 0.45)).connect(out);
      return 0.17;
    case 'clic':
      sweepOsc(ctx, t, 'square', f * 4, f * 4, 0.03).connect(filter(ctx, 'highpass', 1500, 0.7)).connect(envAD(ctx, t, 0.001, 0.03, 0.18)).connect(out);
      return 0.06;
    case 'guitare':
      sweepOsc(ctx, t, 'sawtooth', f, f, 0.6).connect(filter(ctx, 'lowpass', f * 4, 1.2)).connect(envAD(ctx, t, 0.003, 0.55, 0.3)).connect(out);
      return 0.65;
    default: // harpe : corde pincée
      sweepOsc(ctx, t, 'triangle', f, f, 0.8).connect(envAD(ctx, t, 0.003, 0.75, 0.45)).connect(out);
      sweepOsc(ctx, t, 'sine', f * 2, f * 2, 0.4).connect(envAD(ctx, t, 0.002, 0.35, 0.12)).connect(out);
      return 0.85;
  }
}

/** Piston : souffle mécanique et choc sourd. `extended` : sortie (plus aigu) ou retour. */
export function pistonSound(ctx, out, t, p = {}) {
  const k = p.extended ? 1 : 0.8;
  noise(ctx, t, 0.16).connect(filter(ctx, 'bandpass', 900 * k, 0.8)).connect(envAD(ctx, t, 0.01, 0.14, 0.35)).connect(out);
  sweepOsc(ctx, t, 'square', 160 * k, 90 * k, 0.1).connect(filter(ctx, 'lowpass', 600, 0.7)).connect(envAD(ctx, t, 0.002, 0.1, 0.25)).connect(out);
  return 0.2;
}

// --- Objets du lot 5b -------------------------------------------------------------------------------

/** Pinceau : frottement sec et court (bruit filtré qui glisse). */
export function brushSound(ctx, out, t) {
  const src = noise(ctx, t, 0.22, 'white');
  const f = filter(ctx, 'bandpass', 2600 * rand(0.85, 1.15), 1.2);
  f.frequency.setValueAtTime(1800, t);
  f.frequency.linearRampToValueAtTime(3400, t + 0.2);
  src.connect(f).connect(envASR(ctx, t, 0.02, 0.1, 0.08, 0.18)).connect(out);
  return 0.24;
}

/** Trésor dégagé : arpège de clochettes qui monte. */
export function treasureSound(ctx, out, t) {
  [76, 81, 85, 88].forEach((m, i) => {
    const f = 440 * 2 ** ((m - 69) / 12);
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    o.connect(envAD(ctx, t + i * 0.07, 0.004, 0.5, 0.22)).connect(out);
    o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.6);
  });
  return 0.9;
}

/** Talisman de survie : souffle qui enfle, accord majeur éclatant et scintillement. */
export function talismanSound(ctx, out, t) {
  noise(ctx, t, 0.6, 'pink').connect(filter(ctx, 'lowpass', 1800, 0.8)).connect(envASR(ctx, t, 0.35, 0.05, 0.3, 0.3)).connect(out);
  for (const [m, d] of [[60, 0.4], [64, 0.45], [67, 0.5], [72, 0.55], [76, 0.62]]) {
    const o = sweepOsc(ctx, t + 0.35, 'sawtooth', 440 * 2 ** ((m - 69) / 12) * 0.985, 440 * 2 ** ((m - 69) / 12), 1.6);
    o.connect(filter(ctx, 'lowpass', 2400, 0.7)).connect(envASR(ctx, t + 0.35, 0.02, d, 1.0, 0.09)).connect(out);
  }
  for (let i = 0; i < 8; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(1800, 3600);
    const s = t + 0.4 + i * 0.09;
    o.connect(envAD(ctx, s, 0.003, 0.25, 0.07)).connect(out); o.start(s); o.stop(s + 0.3);
  }
  return 2.2;
}

/**
 * Enchantement : souffle qui aspire (0,55 s, comme les runes qui affluent), puis accord mystérieux
 * (lydien) en verre chantant, grave sourd et pluie de clochettes qui s'éteignent en écho.
 * `power` 0..1 : plus l'offre est chère, plus l'accord est riche.
 */
export function enchantSound(ctx, out, t, p = {}) {
  const power = p.power ?? 0.5;
  const charge = 0.55;
  // Aspiration : bruit rose dont le filtre monte.
  const n = noise(ctx, t, charge + 0.15, 'pink');
  const f = filter(ctx, 'bandpass', 400, 2.2);
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(3800, t + charge);
  n.connect(f).connect(envASR(ctx, t, charge * 0.8, 0.05, 0.1, 0.32)).connect(out);
  const r = t + charge;
  // Coup sourd de la libération.
  sweepOsc(ctx, r, 'sine', 140, 48, 0.9).connect(envAD(ctx, r, 0.005, 0.8, 0.55)).connect(out);
  // Accord lydien (do, mi, fa#, sol, si, ré) en sinus doublés légèrement désaccordés : verre chantant.
  const notes = [60, 64, 66, 67, 71, 74, 78].slice(0, 4 + Math.round(power * 3));
  notes.forEach((m, i) => {
    const fr = 440 * 2 ** ((m - 69) / 12);
    for (const det of [0.997, 1.004]) {
      const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = fr * det;
      o.connect(envASR(ctx, r + i * 0.025, 0.02, 0.5, 1.5, 0.07)).connect(out);
      o.start(r); o.stop(r + 2.2);
    }
  });
  // Clochettes qui tombent en pluie.
  for (let i = 0; i < 10 + Math.round(power * 8); i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(1600, 4200);
    const s = r + 0.05 + i * rand(0.05, 0.1);
    o.connect(envAD(ctx, s, 0.002, 0.35, 0.05)).connect(out); o.start(s); o.stop(s + 0.4);
  }
  return charge + 2.3;
}

/** Corne d'appel : note grave et longue, un peu rauque, qui monte légèrement puis retombe. */
export function hornSound(ctx, out, t) {
  const base = rand(150, 175);
  const o = sweepOsc(ctx, t, 'sawtooth', base * 0.94, base * 1.02, 0.5);
  o.frequency.linearRampToValueAtTime(base * 0.97, t + 2.2);
  const o2 = sweepOsc(ctx, t, 'square', base * 1.497, base * 1.53, 2.4);
  const mix = envASR(ctx, t, 0.12, 1.6, 0.6, 0.32);
  o.connect(filter(ctx, 'lowpass', 1100, 1.4)).connect(mix);
  const g2 = ctx.createGain(); g2.gain.value = 0.25;
  o2.connect(filter(ctx, 'lowpass', 900, 1)).connect(g2).connect(mix);
  mix.connect(out);
  return 2.5;
}

// --- Lot 5c : verre qui éclate, fusée, gerbe ----------------------------------------------------------

/** Fiole qui éclate : tintement aigu et bruit de verre. */
export function glassSound(ctx, out, t) {
  noise(ctx, t, 0.3).connect(filter(ctx, 'highpass', 3500, 0.7)).connect(envAD(ctx, t, 0.002, 0.25, 0.35)).connect(out);
  for (let i = 0; i < 5; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(2500, 5200);
    const s = t + rand(0, 0.12);
    o.connect(envAD(ctx, s, 0.002, 0.18, 0.08)).connect(out); o.start(s); o.stop(s + 0.22);
  }
  return 0.4;
}

/** Fusée qui décolle : sifflement qui monte. */
export function rocketSound(ctx, out, t) {
  const src = noise(ctx, t, 1.3);
  const f = filter(ctx, 'bandpass', 900, 3);
  f.frequency.setValueAtTime(700, t);
  f.frequency.exponentialRampToValueAtTime(3200, t + 1.2);
  src.connect(f).connect(envASR(ctx, t, 0.05, 0.9, 0.3, 0.25)).connect(out);
  return 1.3;
}

/** Gerbe : détonation sourde, puis crépitement. */
export function fireworkSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 120, 35, 0.7).connect(envAD(ctx, t, 0.004, 0.7, 0.7)).connect(out);
  noise(ctx, t, 0.6, 'pink').connect(filter(ctx, 'lowpass', 900, 0.7)).connect(envAD(ctx, t, 0.003, 0.5, 0.55)).connect(out);
  for (let i = 0; i < 26; i++) {
    const s = t + 0.65 + rand(0, 0.9);
    noise(ctx, s, 0.03).connect(filter(ctx, 'highpass', 2500, 0.7)).connect(envAD(ctx, s, 0.001, 0.025, rand(0.08, 0.2))).connect(out);
  }
  return 1.8;
}

// --- Lot 5d : flèches à effets, étiquette, laisse, selle --------------------------------------------------

/** Flèche à effet qui touche : petit choc mat et grappe de tintements cristallins. */
export function tippedHitSound(ctx, out, t) {
  noise(ctx, t, 0.12, 'pink').connect(filter(ctx, 'lowpass', 1400, 0.8)).connect(envAD(ctx, t, 0.002, 0.1, 0.4)).connect(out);
  for (let i = 0; i < 6; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(1800, 4200);
    const s = t + 0.02 + i * rand(0.02, 0.05);
    o.connect(envAD(ctx, s, 0.002, 0.3, 0.06)).connect(out); o.start(s); o.stop(s + 0.34);
  }
  return 0.6;
}

/** Créature nommée : arpège qui monte, scintillement par-dessus. */
export function nameSound(ctx, out, t) {
  [0, 4, 7, 12, 16].forEach((m, i) => {
    const f = 660 * 2 ** (m / 12), s = t + i * 0.07;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    o.connect(envAD(ctx, s, 0.004, 0.45, 0.12)).connect(out); o.start(s); o.stop(s + 0.5);
  });
  for (let i = 0; i < 7; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(3000, 5200);
    const s = t + 0.38 + rand(0, 0.25);
    o.connect(envAD(ctx, s, 0.002, 0.2, 0.05)).connect(out); o.start(s); o.stop(s + 0.24);
  }
  return 0.9;
}

/** Corde qu'on noue ou qu'on tend : deux frottements grinçants. */
export function ropeSound(ctx, out, t) {
  for (let i = 0; i < 2; i++) {
    const s = t + i * 0.12;
    const f = filter(ctx, 'bandpass', rand(500, 800), 4);
    f.frequency.setValueAtTime(rand(450, 650), s);
    f.frequency.linearRampToValueAtTime(rand(900, 1300), s + 0.1);
    noise(ctx, s, 0.14).connect(f).connect(envAD(ctx, s, 0.01, 0.12, 0.5)).connect(out);
  }
  return 0.35;
}

/** Laisse qui casse : claquement sec et corde qui vibre en retombant. */
export function snapSound(ctx, out, t) {
  noise(ctx, t, 0.06).connect(filter(ctx, 'highpass', 1800, 0.7)).connect(envAD(ctx, t, 0.001, 0.05, 0.6)).connect(out);
  const o = sweepOsc(ctx, t, 'sawtooth', rand(380, 440), 110, 0.35);
  o.connect(filter(ctx, 'lowpass', 1600, 2)).connect(envAD(ctx, t, 0.002, 0.32, 0.22)).connect(out);
  return 0.45;
}

/** Selle posée : cuir qui claque sur le dos, puis grince. */
export function saddleSound(ctx, out, t) {
  noise(ctx, t, 0.18, 'pink').connect(filter(ctx, 'lowpass', 700, 1)).connect(envAD(ctx, t, 0.003, 0.15, 0.8)).connect(out);
  sweepOsc(ctx, t, 'sine', 140, 70, 0.18).connect(envAD(ctx, t, 0.002, 0.16, 0.5)).connect(out);
  const s = t + 0.22;
  const f = filter(ctx, 'bandpass', 600, 6);
  f.frequency.setValueAtTime(420, s);
  f.frequency.linearRampToValueAtTime(760, s + 0.2);
  noise(ctx, s, 0.22).connect(f).connect(envAD(ctx, s, 0.02, 0.18, 0.4)).connect(out);
  // Boucles d'acier qui tintent.
  for (let i = 0; i < 2; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rand(2200, 2800);
    const b = t + 0.08 + i * 0.09;
    o.connect(envAD(ctx, b, 0.002, 0.15, 0.08)).connect(out); o.start(b); o.stop(b + 0.18);
  }
  return 0.6;
}

/** En selle : grincement du cuir et deux coups de sabot. */
export function mountSound(ctx, out, t) {
  const f = filter(ctx, 'bandpass', 520, 5);
  f.frequency.setValueAtTime(380, t);
  f.frequency.linearRampToValueAtTime(700, t + 0.25);
  noise(ctx, t, 0.28).connect(f).connect(envAD(ctx, t, 0.03, 0.22, 0.4)).connect(out);
  for (let i = 0; i < 2; i++) {
    const s = t + 0.15 + i * 0.13;
    sweepOsc(ctx, s, 'sine', 200, 80, 0.1).connect(envAD(ctx, s, 0.001, 0.09, 0.5)).connect(out);
    noise(ctx, s, 0.05).connect(filter(ctx, 'bandpass', 1200, 1.5)).connect(envAD(ctx, s, 0.001, 0.04, 0.3)).connect(out);
  }
  return 0.5;
}

// --- Lot 5e : sacs et livres ----------------------------------------------------------------------------

/** Objet glissé dans un sac (ou tiré dehors : plus aigu) : froissement de cuir étouffé. */
export function bundleSound(ctx, out, t, { out: taking = false } = {}) {
  const f = filter(ctx, 'bandpass', taking ? 1400 : 700, 1.2);
  f.frequency.setValueAtTime(taking ? 900 : 1100, t);
  f.frequency.linearRampToValueAtTime(taking ? 1800 : 500, t + 0.14);
  noise(ctx, t, 0.16, 'pink').connect(f).connect(envAD(ctx, t, 0.01, 0.13, 0.55)).connect(out);
  sweepOsc(ctx, t + 0.02, 'sine', taking ? 220 : 160, taking ? 300 : 90, 0.1).connect(envAD(ctx, t + 0.02, 0.003, 0.08, 0.25)).connect(out);
  return 0.25;
}

/** Sac vidé : froissement long et objets qui se déversent. */
export function bundleEmptySound(ctx, out, t) {
  noise(ctx, t, 0.35, 'pink').connect(filter(ctx, 'bandpass', 900, 0.9)).connect(envASR(ctx, t, 0.03, 0.15, 0.18, 0.5)).connect(out);
  for (let i = 0; i < 6; i++) {
    const s = t + 0.12 + i * rand(0.03, 0.06);
    noise(ctx, s, 0.05).connect(filter(ctx, 'bandpass', rand(1500, 3000), 2)).connect(envAD(ctx, s, 0.002, 0.04, 0.3)).connect(out);
  }
  return 0.55;
}

/** Page qu'on tourne : souffle de papier qui monte puis retombe. */
export function pageSound(ctx, out, t) {
  const f = filter(ctx, 'bandpass', 2400, 0.8);
  f.frequency.setValueAtTime(1600, t);
  f.frequency.linearRampToValueAtTime(3600, t + 0.12);
  f.frequency.linearRampToValueAtTime(1800, t + 0.28);
  noise(ctx, t, 0.3).connect(f).connect(envASR(ctx, t, 0.04, 0.1, 0.14, 0.32)).connect(out);
  return 0.32;
}

/** Livre signé : grattement de plume puis petit carillon. */
export function signSound(ctx, out, t) {
  for (let i = 0; i < 5; i++) {
    const s = t + i * 0.07;
    noise(ctx, s, 0.05).connect(filter(ctx, 'highpass', 3000, 1)).connect(envAD(ctx, s, 0.003, 0.045, 0.3)).connect(out);
  }
  [0, 7, 12].forEach((m, i) => {
    const s = t + 0.42 + i * 0.09, o = ctx.createOscillator();
    o.type = 'triangle'; o.frequency.value = 784 * 2 ** (m / 12);
    o.connect(envAD(ctx, s, 0.004, 0.5, 0.12)).connect(out); o.start(s); o.stop(s + 0.55);
  });
  return 1;
}

// --- Lot 6a : créatures ---------------------------------------------------------------------------------

/** Champignons coupés : coups de ciseaux, petits « pops » mous, souffle de spores. */
export function sporeSound(ctx, out, t) {
  for (let i = 0; i < 2; i++) {
    const s = t + i * 0.09;
    noise(ctx, s, 0.04).connect(filter(ctx, 'highpass', 4000, 1)).connect(envAD(ctx, s, 0.001, 0.03, 0.5)).connect(out);
  }
  for (let i = 0; i < 5; i++) {
    const s = t + 0.15 + i * rand(0.04, 0.08);
    sweepOsc(ctx, s, 'sine', rand(500, 800), rand(180, 260), 0.06).connect(envAD(ctx, s, 0.002, 0.05, 0.3)).connect(out);
  }
  noise(ctx, t + 0.2, 0.7, 'pink').connect(filter(ctx, 'lowpass', 1200, 0.7)).connect(envASR(ctx, t + 0.2, 0.2, 0.2, 0.3, 0.25)).connect(out);
  return 0.95;
}

// --- Lot 6a : poisson-globe, têtard, calmar luisant ------------------------------------------------

/**
 * Poisson-globe. Gonflement : longue aspiration d'eau qui monte, « bloup » élastique et grappe de bulles.
 * Dégonflement : pet d'eau qui retombe, en vibrato, et chapelet de bulles.
 */
export function puffSound(ctx, out, t, p = {}) {
  if (p.inflate) {
    const f = filter(ctx, 'bandpass', 600, 2);
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(2200, t + 0.28);
    noise(ctx, t, 0.32, 'pink').connect(f).connect(envASR(ctx, t, 0.05, 0.15, 0.1, 0.35)).connect(out);
    sweepOsc(ctx, t + 0.22, 'sine', 160, 520, 0.14).connect(envAD(ctx, t + 0.22, 0.004, 0.16, 0.55)).connect(out);
    for (let i = 0; i < 6; i++) bubble(ctx, out, t + 0.3 + i * rand(0.03, 0.06), rand(500, 1100), 0.18);
    return 0.7;
  }
  const o = sweepOsc(ctx, t, 'sawtooth', 240, 70, 0.32);
  const am = ctx.createGain();
  am.gain.value = 0.6;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 38;
  const depth = ctx.createGain();
  depth.gain.value = 0.4;
  lfo.connect(depth).connect(am.gain);
  lfo.start(t); lfo.stop(t + 0.36);
  o.connect(am).connect(filter(ctx, 'lowpass', 900, 1)).connect(envAD(ctx, t, 0.01, 0.3, 0.32)).connect(out);
  for (let i = 0; i < 5; i++) bubble(ctx, out, t + 0.05 + i * rand(0.04, 0.07), rand(400, 800), 0.14);
  return 0.6;
}

/** Métamorphose du têtard : arpège scintillant qui monte, remous, puis le premier coassement. */
export function metamorphSound(ctx, out, t) {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((f, i) => {
    const s = t + i * 0.09;
    sweepOsc(ctx, s, 'triangle', f, f * 1.01, 0.3).connect(envAD(ctx, s, 0.005, 0.28, 0.16)).connect(out);
    sweepOsc(ctx, s, 'sine', f * 2, f * 2.02, 0.2).connect(envAD(ctx, s, 0.003, 0.18, 0.05)).connect(out);
  });
  for (let i = 0; i < 8; i++) bubble(ctx, out, t + rand(0, 0.5), rand(500, 1200), 0.12);
  // Coassement : deux impulsions graves et rugueuses.
  for (let i = 0; i < 2; i++) {
    const s = t + 0.62 + i * 0.16;
    const o = sweepOsc(ctx, s, 'square', 150, 120, 0.12);
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 55;
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth).connect(am.gain);
    lfo.start(s); lfo.stop(s + 0.15);
    o.connect(am).connect(filter(ctx, 'bandpass', 700, 2)).connect(envAD(ctx, s, 0.008, 0.11, 0.5)).connect(out);
  }
  return 1.0;
}

/** Ponte de la grenouille : petits « ploc » mous qui coulent. */
export function spawnLaidSound(ctx, out, t) {
  for (let i = 0; i < 6; i++) bubble(ctx, out, t + i * rand(0.05, 0.1), rand(250, 500), 0.16);
  return 0.6;
}

/** Calmar touché : jet d'encre (souffle étouffé qui gicle) et bulles. */
export function inkSound(ctx, out, t) {
  const f = filter(ctx, 'lowpass', 1400, 1.2);
  f.frequency.setValueAtTime(1800, t);
  f.frequency.exponentialRampToValueAtTime(300, t + 0.35);
  noise(ctx, t, 0.4, 'pink').connect(f).connect(envAD(ctx, t, 0.01, 0.35, 0.45)).connect(out);
  for (let i = 0; i < 4; i++) bubble(ctx, out, t + 0.05 + i * rand(0.04, 0.08), rand(300, 700), 0.12);
  return 0.5;
}

// --- Coffres -------------------------------------------------------------------------------------
// style : 0 chêne, 1 piégé, 2 malle de cuir, 3 cuivre, 4 Ελίζ ; -1 tonneau.

function ping(ctx, out, t, f, decay, peak, type = 'sine') {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
  o.connect(envAD(ctx, t, 0.002, decay, peak)).connect(out);
  o.start(t); o.stop(t + decay + 0.05);
}

/** Coffre qui s'ouvre : le moraillon claque, les charnières grincent, un souffle sort du coffre. */
export function chestOpenSound(ctx, out, t, { style = 0 } = {}) {
  const leather = style === 2;
  // Moraillon.
  noise(ctx, t, 0.04).connect(filter(ctx, 'highpass', leather ? 900 : 2200, 0.8)).connect(envAD(ctx, t, 0.001, 0.035, leather ? 0.25 : 0.45)).connect(out);
  ping(ctx, out, t + 0.004, leather ? rand(1300, 1500) : rand(2300, 2700), 0.09, leather ? 0.08 : 0.12);
  // Grincement des charnières (le cuir craque plus bas).
  const s = t + 0.07;
  const creak = sweepOsc(ctx, s, 'sawtooth', leather ? 120 : 170, leather ? 190 : 330, 0.34);
  const wob = ctx.createOscillator(); wob.frequency.value = rand(26, 34);
  const wobGain = ctx.createGain(); wobGain.gain.value = 18;
  wob.connect(wobGain).connect(creak.frequency); wob.start(s); wob.stop(s + 0.4);
  creak.connect(filter(ctx, 'bandpass', leather ? 700 : 1100, 3)).connect(envASR(ctx, s, 0.05, 0.18, 0.12, style === 3 ? 0.05 : 0.11)).connect(out);
  // Souffle de l'ouverture.
  const air = filter(ctx, 'lowpass', 500, 0.7);
  air.frequency.setValueAtTime(500, s);
  air.frequency.linearRampToValueAtTime(2200, s + 0.3);
  noise(ctx, s, 0.45, 'pink').connect(air).connect(envASR(ctx, s, 0.12, 0.08, 0.25, 0.16)).connect(out);
  // Cuivre : la tôle sonne ; Ελίζ : carillon cristallin.
  if (style === 3) { ping(ctx, out, s, rand(880, 940), 0.7, 0.06, 'triangle'); ping(ctx, out, s, rand(1310, 1380), 0.5, 0.04); }
  if (style === 4) [88, 92, 95, 100].forEach((m, i) => ping(ctx, out, s + i * 0.06, 440 * 2 ** ((m - 69) / 12), 0.6, 0.07, 'triangle'));
  return 0.8;
}

/** Couvercle qui retombe : coup sourd du bois (plus fort selon la vitesse), cliquetis du moraillon. */
export function chestSlamSound(ctx, out, t, { style = 0, force = 4 } = {}) {
  const k = Math.min(1.2, 0.45 + force / 8);
  sweepOsc(ctx, t, 'sine', style === 2 ? 120 : 150, 50, 0.2).connect(envAD(ctx, t, 0.002, 0.18, 0.6 * k)).connect(out);
  noise(ctx, t, 0.12, 'pink').connect(filter(ctx, 'lowpass', style === 2 ? 500 : 900, 1)).connect(envAD(ctx, t, 0.001, 0.1, 0.5 * k)).connect(out);
  if (style !== 2) {
    noise(ctx, t + 0.045, 0.03).connect(filter(ctx, 'highpass', 2500, 0.8)).connect(envAD(ctx, t + 0.045, 0.001, 0.025, 0.3 * k)).connect(out);
    ping(ctx, out, t + 0.05, rand(2000, 2400), 0.07, 0.08 * k);
  }
  if (style === 3) { ping(ctx, out, t, rand(620, 680), 0.9, 0.09 * k, 'triangle'); ping(ctx, out, t, rand(1010, 1080), 0.6, 0.05 * k); }
  if (style === 4) ping(ctx, out, t, 440 * 2 ** ((76 - 69) / 12), 0.8, 0.06, 'triangle');
  return 0.9;
}

// --- Établi ----------------------------------------------------------------------------------------------

/** Coup de marteau sur l'établi : choc sourd du plateau, claquement de l'acier, petit tintement. */
export function workbenchHitSound(ctx, out, t, { force = 1 } = {}) {
  const k = Math.min(1.3, 0.4 + force * 0.7);
  sweepOsc(ctx, t, 'sine', rand(190, 220), 70, 0.14).connect(envAD(ctx, t, 0.001, 0.13, 0.55 * k)).connect(out);
  noise(ctx, t, 0.06, 'pink').connect(filter(ctx, 'bandpass', rand(700, 900), 1.2)).connect(envAD(ctx, t, 0.001, 0.05, 0.45 * k)).connect(out);
  noise(ctx, t, 0.025).connect(filter(ctx, 'highpass', 3000, 0.8)).connect(envAD(ctx, t, 0.0005, 0.02, 0.28 * k)).connect(out);
  ping(ctx, out, t + 0.002, rand(2900, 3300), 0.12, 0.05 * k);
  if (force > 1) ping(ctx, out, t + 0.002, rand(1900, 2100), 0.25, 0.05, 'triangle');
  return 0.35;
}

/** Objets fabriqués qui jaillissent de l'établi : souffle qui monte, arpège clair. */
export function workbenchCraftSound(ctx, out, t) {
  const air = filter(ctx, 'bandpass', 600, 0.9);
  air.frequency.setValueAtTime(600, t);
  air.frequency.exponentialRampToValueAtTime(3200, t + 0.35);
  noise(ctx, t, 0.4, 'pink').connect(air).connect(envASR(ctx, t, 0.08, 0.1, 0.22, 0.12)).connect(out);
  [72, 76, 79, 84].forEach((m, i) => ping(ctx, out, t + 0.04 + i * 0.055, 440 * 2 ** ((m - 69) / 12), 0.5, 0.06, 'triangle'));
  return 0.8;
}

/** Résultat pris dans la grille de fabrication : petit « toc » de bois. */
export function craftTakeSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', rand(330, 380), 160, 0.06).connect(envAD(ctx, t, 0.001, 0.06, 0.25)).connect(out);
  noise(ctx, t, 0.03, 'pink').connect(filter(ctx, 'bandpass', 1400, 1.5)).connect(envAD(ctx, t, 0.001, 0.025, 0.18)).connect(out);
  return 0.15;
}

// --- Postes de travail (render/stationAnimations.js) ------------------------------------------------------

/** Marteau sur le métal chauffé : choc, tintement d'enclume qui résonne (plus aigu et long si fort). */
export function forgeHitSound(ctx, out, t, { force = 1 } = {}) {
  const k = Math.min(1.3, 0.5 + force * 0.6);
  noise(ctx, t, 0.04).connect(filter(ctx, 'bandpass', 2600, 1.5)).connect(envAD(ctx, t, 0.0005, 0.035, 0.4 * k)).connect(out);
  sweepOsc(ctx, t, 'sine', 160, 80, 0.1).connect(envAD(ctx, t, 0.001, 0.09, 0.35 * k)).connect(out);
  const f = rand(1150, 1250) * (0.95 + force * 0.08);
  ping(ctx, out, t + 0.002, f, 0.5 + force * 0.4, 0.09 * k, 'triangle');
  ping(ctx, out, t + 0.002, f * 2.76, 0.3, 0.04 * k);
  ping(ctx, out, t + 0.002, f * 5.4, 0.15, 0.02 * k);
  return 1;
}
/** Lingot plongé dans l'eau : plouf bref. */
export function forgeDunkSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 700, 260, 0.08).connect(envAD(ctx, t, 0.002, 0.08, 0.2)).connect(out);
  noise(ctx, t, 0.12, 'pink').connect(filter(ctx, 'bandpass', 900, 1)).connect(envAD(ctx, t, 0.005, 0.1, 0.25)).connect(out);
  return 0.2;
}
/** Trempe : sifflement de vapeur qui s'éteint, bouillonnement. */
export function forgeQuenchSound(ctx, out, t) {
  const hiss = filter(ctx, 'highpass', 3000, 0.7);
  hiss.frequency.setValueAtTime(5000, t);
  hiss.frequency.exponentialRampToValueAtTime(1800, t + 1.1);
  noise(ctx, t, 1.2).connect(hiss).connect(envASR(ctx, t, 0.02, 0.35, 0.8, 0.22)).connect(out);
  for (let i = 0; i < 6; i++) sweepOsc(ctx, t + 0.05 + i * rand(0.06, 0.12), 'sine', rand(380, 620), rand(700, 1000), 0.04).connect(envAD(ctx, t + 0.05 + i * 0.09, 0.002, 0.04, 0.05)).connect(out);
  return 1.3;
}
/** Plume qui gratte le parchemin. */
export function quillSound(ctx, out, t) {
  noise(ctx, t, 0.09).connect(filter(ctx, 'bandpass', rand(3500, 4500), 3)).connect(envASR(ctx, t, 0.02, 0.03, 0.04, 0.08)).connect(out);
  return 0.12;
}
/** Croix tracée sur la carte : petit carillon doré. */
export function mapMarkSound(ctx, out, t) {
  [79, 84, 88].forEach((m, i) => ping(ctx, out, t + i * 0.07, 440 * 2 ** ((m - 69) / 12), 0.6, 0.06, 'triangle'));
  return 0.8;
}
/** Plumes qui s'envolent : froissements doux. */
export function featherSound(ctx, out, t) {
  for (let i = 0; i < 4; i++) noise(ctx, t + i * 0.09, 0.08, 'pink').connect(filter(ctx, 'bandpass', rand(1400, 2200), 1.2)).connect(envASR(ctx, t + i * 0.09, 0.02, 0.02, 0.05, 0.08)).connect(out);
  return 0.5;
}
/** Flèche qui part : vibration de la corde, sifflement. */
export function arrowWhooshSound(ctx, out, t) {
  sweepOsc(ctx, t, 'triangle', 220, 140, 0.12).connect(envAD(ctx, t, 0.001, 0.12, 0.18)).connect(out);
  const f = filter(ctx, 'bandpass', 1200, 2);
  f.frequency.setValueAtTime(1200, t);
  f.frequency.exponentialRampToValueAtTime(3800, t + 0.3);
  noise(ctx, t, 0.32).connect(f).connect(envASR(ctx, t, 0.03, 0.08, 0.2, 0.22)).connect(out);
  return 0.4;
}
/** Navette lancée à travers la nappe : souffle glissant. */
export function shuttleSound(ctx, out, t) {
  const f = filter(ctx, 'bandpass', 900, 1.5);
  f.frequency.setValueAtTime(700, t);
  f.frequency.linearRampToValueAtTime(1500, t + 0.35);
  noise(ctx, t, 0.4, 'pink').connect(f).connect(envASR(ctx, t, 0.08, 0.15, 0.15, 0.12)).connect(out);
  return 0.45;
}
/** Battant qui tasse la duite : claquement de bois. */
export function loomBeatSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', rand(240, 280), 110, 0.07).connect(envAD(ctx, t, 0.001, 0.07, 0.35)).connect(out);
  noise(ctx, t, 0.04, 'pink').connect(filter(ctx, 'bandpass', 1300, 1.4)).connect(envAD(ctx, t, 0.001, 0.035, 0.3)).connect(out);
  return 0.15;
}

// --- Commerce ---------------------------------------------------------------------------------------------

/** Échange conclu : « hmm » satisfait du villageois, tintement d'émeraudes qui s'entrechoquent. */
export function tradeSound(ctx, out, t) {
  const o = sweepOsc(ctx, t, 'triangle', 190, 240, 0.22);
  o.connect(filter(ctx, 'bandpass', 600, 3)).connect(envAD(ctx, t, 0.03, 0.2, 0.5)).connect(out);
  for (let i = 0; i < 4; i++) {
    const s = t + 0.12 + i * rand(0.05, 0.09), f = rand(2400, 3600);
    sweepOsc(ctx, s, 'sine', f, f * 1.003, 0.25).connect(envAD(ctx, s, 0.001, 0.22, 0.12)).connect(out);
    sweepOsc(ctx, s, 'sine', f * 2.76, f * 2.76, 0.12).connect(envAD(ctx, s, 0.001, 0.1, 0.04)).connect(out);
  }
  return 0.6;
}

/** Nouveau niveau : petite fanfare montante, accord final qui scintille. */
export function levelUpSound(ctx, out, t) {
  [392, 523, 659, 784].forEach((f, i) => {
    const s = t + i * 0.11;
    sweepOsc(ctx, s, 'square', f, f, 0.16).connect(filter(ctx, 'lowpass', 2400, 0.8)).connect(envAD(ctx, s, 0.005, 0.15, 0.14)).connect(out);
  });
  for (const f of [784, 988, 1175]) {
    sweepOsc(ctx, t + 0.46, 'triangle', f, f * 1.004, 0.7).connect(envAD(ctx, t + 0.46, 0.01, 0.65, 0.12)).connect(out);
  }
  return 1.2;
}

/** Le marchand boit sa potion (glouglou) et s'évapore dans un souffle qui monte. */
export function vanishSound(ctx, out, t) {
  for (let i = 0; i < 4; i++) bubble(ctx, out, t + i * 0.09, rand(300, 500), 0.2);
  const f = filter(ctx, 'bandpass', 500, 2);
  f.frequency.setValueAtTime(500, t + 0.4);
  f.frequency.exponentialRampToValueAtTime(4000, t + 1.1);
  noise(ctx, t + 0.4, 0.8, 'pink').connect(f).connect(envASR(ctx, t + 0.4, 0.1, 0.3, 0.35, 0.35)).connect(out);
  sweepOsc(ctx, t + 0.4, 'sine', 300, 1400, 0.7).connect(envAD(ctx, t + 0.4, 0.05, 0.65, 0.08)).connect(out);
  return 1.3;
}

/** Arrivée du marchand : clochette de lama, deux coups clairs. */
export function traderBellSound(ctx, out, t) {
  for (let i = 0; i < 2; i++) {
    const s = t + i * 0.32;
    for (const [m, g] of [[1, 0.2], [2.4, 0.08], [3.9, 0.04]]) {
      sweepOsc(ctx, s, 'sine', 1180 * m, 1180 * m, 0.9).connect(envAD(ctx, s, 0.002, 0.85, g)).connect(out);
    }
  }
  return 1.6;
}

// --- Lot 6b : morts-vivants -----------------------------------------------------------------------------

/** Sortie de terre : grondement sourd, mottes qui roulent, puis un râle creux. */
export function emergeSound(ctx, out, t) {
  const lp = filter(ctx, 'lowpass', 140, 0.9);
  lp.frequency.setValueAtTime(140, t);
  lp.frequency.exponentialRampToValueAtTime(520, t + 1.2);
  noise(ctx, t, 1.6, 'brown').connect(lp).connect(envASR(ctx, t, 0.15, 0.9, 0.5, 1.1)).connect(out);
  for (let i = 0; i < 14; i++) {
    const s = t + rand(0, 1.4);
    noise(ctx, s, 0.06).connect(filter(ctx, 'bandpass', rand(300, 900), 2)).connect(envAD(ctx, s, 0.003, 0.05, rand(0.1, 0.25))).connect(out);
  }
  const o = sweepOsc(ctx, t + 1.1, 'sawtooth', 110, 70, 0.7);
  o.connect(filter(ctx, 'bandpass', 420, 4)).connect(envASR(ctx, t + 1.1, 0.12, 0.35, 0.25, 0.22)).connect(out);
  return 1.9;
}

/** Guérison en cours : battement de cœur qui s'accélère et nappe qui monte (t : avancement). */
export function cureBeatSound(ctx, out, t, p = {}) {
  const k = p.t ?? 0;
  heartbeatSound(ctx, out, t, { strength: 0.6 + k * 0.5 });
  const f = 220 * Math.pow(2, k);
  sweepOsc(ctx, t, 'triangle', f, f * 1.06, 0.9).connect(envASR(ctx, t, 0.2, 0.4, 0.3, 0.06 + k * 0.06)).connect(out);
  return 1.0;
}

/** Guéri : accord majeur de chœur qui s'ouvre, carillon clair et souffle lumineux. */
export function curedSound(ctx, out, t) {
  for (const [f, d] of [[262, 0], [330, 0.06], [392, 0.12], [523, 0.18], [659, 0.24]]) {
    for (const det of [0.996, 1.004]) {
      const o = sweepOsc(ctx, t + d, 'sawtooth', f * det, f * det, 2.2);
      o.connect(filter(ctx, 'lowpass', 1600, 0.7)).connect(envASR(ctx, t + d, 0.25, 1.2, 0.7, 0.045)).connect(out);
    }
  }
  [1046, 1318, 1568, 2093].forEach((f, i) => {
    const s = t + 0.3 + i * 0.1;
    sweepOsc(ctx, s, 'sine', f, f, 1).connect(envAD(ctx, s, 0.003, 0.95, 0.1)).connect(out);
  });
  const hp = filter(ctx, 'bandpass', 2000, 0.8);
  hp.frequency.setValueAtTime(800, t);
  hp.frequency.exponentialRampToValueAtTime(6000, t + 1.2);
  noise(ctx, t, 1.3, 'pink').connect(hp).connect(envASR(ctx, t, 0.3, 0.5, 0.5, 0.18)).connect(out);
  return 2.4;
}

/** Zombification : grognement qui se brise en râle, chair qui se déchire. */
export function zombifySound(ctx, out, t) {
  const o = sweepOsc(ctx, t, 'sawtooth', 180, 60, 1.2);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 13;
  const depth = ctx.createGain();
  depth.gain.value = 14;
  lfo.connect(depth).connect(o.frequency);
  lfo.start(t); lfo.stop(t + 1.25);
  const env = envASR(ctx, t, 0.05, 0.8, 0.35, 0.4);
  for (const [f, q] of [[380, 4], [900, 5]]) o.connect(filter(ctx, 'bandpass', f, q)).connect(env);
  env.connect(out);
  for (let i = 0; i < 5; i++) {
    const s = t + 0.15 + i * rand(0.08, 0.16);
    noise(ctx, s, 0.12).connect(filter(ctx, 'bandpass', rand(600, 1400), 3)).connect(envAD(ctx, s, 0.005, 0.1, 0.3)).connect(out);
    bubble(ctx, out, s + 0.03, rand(150, 300), 0.15);
  }
  return 1.4;
}

/** Lépisme : craquement de pierre et petit grésillement de pattes. */
export function lepismeSound(ctx, out, t) {
  noise(ctx, t, 0.1).connect(filter(ctx, 'bandpass', 1800, 1.5)).connect(envAD(ctx, t, 0.002, 0.09, 0.4)).connect(out);
  for (let i = 0; i < 9; i++) {
    const s = t + 0.08 + i * 0.03;
    noise(ctx, s, 0.02).connect(filter(ctx, 'highpass', 5000, 1)).connect(envAD(ctx, s, 0.001, 0.015, 0.18)).connect(out);
  }
  return 0.45;
}

// --- Lot 6c : pillards, esprits, veilleurs ------------------------------------------------------

/** Crocs qui jaillissent : craquement sec de terre puis claquement d'os. */
export function fangSound(ctx, out, t) {
  noise(ctx, t, 0.25, 'brown').connect(filter(ctx, 'lowpass', 600, 1)).connect(envAD(ctx, t, 0.005, 0.2, 0.5)).connect(out);
  for (let i = 0; i < 2; i++) {
    const s = t + 0.1 + i * 0.03;
    noise(ctx, s, 0.05).connect(filter(ctx, 'bandpass', rand(1800, 2600), 6)).connect(envAD(ctx, s, 0.001, 0.04, 0.5)).connect(out);
  }
  sweepOsc(ctx, t + 0.1, 'square', 420, 160, 0.08).connect(filter(ctx, 'lowpass', 1200, 2)).connect(envAD(ctx, t + 0.1, 0.002, 0.07, 0.12)).connect(out);
  return 0.4;
}

/** Incantation : nappe chuchotée qui monte, deux voix qui frottent (violet : grave, invocation : aigu). */
export function castSound(ctx, out, t, p = {}) {
  const base = p.spell === 'summon' ? 330 : 196;
  for (const det of [1, 1.06, 1.5]) {
    sweepOsc(ctx, t, 'sawtooth', base * det, base * det * 1.5, 1.2).connect(filter(ctx, 'bandpass', 900, 3)).connect(envASR(ctx, t, 0.3, 0.6, 0.3, 0.05)).connect(out);
  }
  const hp = filter(ctx, 'bandpass', 3000, 1.2);
  hp.frequency.setValueAtTime(1500, t);
  hp.frequency.exponentialRampToValueAtTime(5000, t + 1.2);
  noise(ctx, t, 1.3).connect(hp).connect(envASR(ctx, t, 0.4, 0.5, 0.3, 0.16)).connect(out);
  return 1.3;
}

/** Tourmentin invoqué : déchirure d'air aiguë et ricanement de clochettes. */
export function vexSound(ctx, out, t) {
  const bp = filter(ctx, 'bandpass', 2000, 4);
  bp.frequency.setValueAtTime(5000, t);
  bp.frequency.exponentialRampToValueAtTime(900, t + 0.4);
  noise(ctx, t, 0.45).connect(bp).connect(envAD(ctx, t, 0.01, 0.4, 0.35)).connect(out);
  for (let i = 0; i < 4; i++) {
    const s = t + 0.15 + i * 0.07, f = rand(1400, 2200);
    sweepOsc(ctx, s, 'triangle', f, f * 0.8, 0.1).connect(envAD(ctx, s, 0.003, 0.09, 0.08)).connect(out);
  }
  return 0.6;
}

/** Rayon du veilleur : bourdonnement qui grimpe pendant la charge (t : 0 → 1). */
export function laserChargeSound(ctx, out, t, p = {}) {
  const k = p.t ?? 0, f = 110 * Math.pow(2, k * 2.5);
  for (const det of [1, 1.01]) {
    sweepOsc(ctx, t, 'sawtooth', f * det, f * det * 1.08, 0.35).connect(filter(ctx, 'lowpass', 600 + k * 2400, 3)).connect(envASR(ctx, t, 0.04, 0.22, 0.08, 0.05 + k * 0.05)).connect(out);
  }
  return 0.4;
}

/** Tir du rayon : claquement électrique et sifflement qui retombe. */
export function laserFireSound(ctx, out, t) {
  noise(ctx, t, 0.35).connect(filter(ctx, 'highpass', 2500, 0.7)).connect(envAD(ctx, t, 0.002, 0.3, 0.45)).connect(out);
  sweepOsc(ctx, t, 'square', 1800, 120, 0.5).connect(filter(ctx, 'lowpass', 3000, 2)).connect(envAD(ctx, t, 0.002, 0.45, 0.2)).connect(out);
  sweepOsc(ctx, t, 'sine', 90, 40, 0.5).connect(envAD(ctx, t, 0.005, 0.45, 0.5)).connect(out);
  return 0.6;
}

/** Rugissement du saccageur : grondement rauque à deux formants qui enfle et retombe. */
export function roarSound(ctx, out, t) {
  for (const [f0, f1, q] of [[70, 55, 1], [140, 95, 2]]) {
    sweepOsc(ctx, t, 'sawtooth', f0, f1, 1.4).connect(filter(ctx, 'lowpass', 500, q)).connect(envASR(ctx, t, 0.25, 0.7, 0.45, 0.35)).connect(out);
  }
  const bp = filter(ctx, 'bandpass', 400, 1.5);
  bp.frequency.setValueAtTime(300, t);
  bp.frequency.linearRampToValueAtTime(700, t + 0.6);
  bp.frequency.linearRampToValueAtTime(250, t + 1.4);
  noise(ctx, t, 1.5, 'brown').connect(bp).connect(envASR(ctx, t, 0.2, 0.8, 0.5, 0.6)).connect(out);
  return 1.6;
}

/** Onde du rugissement : coup sourd qui fait trembler le sol. */
export function shockSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 80, 30, 0.6).connect(envAD(ctx, t, 0.005, 0.55, 0.8)).connect(out);
  noise(ctx, t, 0.6, 'brown').connect(filter(ctx, 'lowpass', 300, 1)).connect(envAD(ctx, t, 0.01, 0.5, 0.6)).connect(out);
  return 0.7;
}

/** Ruée du nautile : bouillonnement de bulles qui file. */
export function dashSound(ctx, out, t) {
  const bp = filter(ctx, 'bandpass', 600, 2);
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(1400, t + 0.5);
  noise(ctx, t, 0.6, 'pink').connect(bp).connect(envAD(ctx, t, 0.03, 0.55, 0.4)).connect(out);
  for (let i = 0; i < 8; i++) {
    const s = t + rand(0, 0.5), f = rand(500, 1200);
    sweepOsc(ctx, s, 'sine', f, f * 1.8, 0.06).connect(envAD(ctx, s, 0.003, 0.05, 0.12)).connect(out);
  }
  return 0.7;
}

/** Malédiction du grand veilleur : plainte spectrale grave, trois notes qui descendent dans l'écho. */
export function curseSound(ctx, out, t) {
  for (const [f, d] of [[220, 0], [185, 0.35], [147, 0.7]]) {
    for (const det of [0.995, 1.005]) {
      sweepOsc(ctx, t + d, 'triangle', f * det, f * det * 0.97, 1.4).connect(filter(ctx, 'lowpass', 900, 1)).connect(envASR(ctx, t + d, 0.15, 0.6, 0.6, 0.12)).connect(out);
    }
  }
  noise(ctx, t, 2.2, 'pink').connect(filter(ctx, 'bandpass', 500, 0.8)).connect(envASR(ctx, t, 0.5, 1, 0.7, 0.08)).connect(out);
  return 2.3;
}

// --- Rampes de fer (render/poleSlideFX.js) --------------------------------------------------------

/** Partiels inharmoniques d'un tube d'acier frappé (rapport des modes d'une barre libre). */
function steelRing(ctx, out, t, f0, dur, peak) {
  for (const [r, g] of [[1, 1], [2.76, 0.55], [5.4, 0.3], [8.93, 0.16]]) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f0 * r * rand(0.995, 1.005);
    o.connect(envAD(ctx, t, 0.002, dur / Math.sqrt(r), peak * g)).connect(out);
    o.start(t); o.stop(t + dur + 0.05);
  }
}

/** On attrape la barre : « clang » métallique bref et sonnant. */
export function poleGrabSound(ctx, out, t) {
  const f0 = rand(420, 520);
  noise(ctx, t, 0.04).connect(filter(ctx, 'highpass', 2500, 0.7)).connect(envAD(ctx, t, 0.001, 0.035, 0.5)).connect(out);
  steelRing(ctx, out, t, f0, 0.9, 0.18);
  return 0.95;
}

/** Frottement des mains sur l'acier : grain de chuintement qui monte avec la vitesse (crissement au freinage). */
export function poleRubSound(ctx, out, t, p = {}) {
  const s = Math.min(1, (p.speed ?? 6) / 14);
  const dur = rand(0.09, 0.13);
  const bp = filter(ctx, 'bandpass', (p.braking ? 5200 : 2400 + 3400 * s) * rand(0.92, 1.08), p.braking ? 9 : 2.5);
  noise(ctx, t, dur + 0.02).connect(bp).connect(envASR(ctx, t, 0.02, dur - 0.05, 0.04, (p.braking ? 0.24 : 0.1) + 0.12 * s)).connect(out);
  if (p.braking) {
    // Crissement : une note aiguë qui grince un peu.
    sweepOsc(ctx, t, 'sawtooth', rand(1900, 2300), rand(1800, 2200), dur).connect(filter(ctx, 'bandpass', 2100, 6))
      .connect(envASR(ctx, t, 0.02, dur - 0.05, 0.03, 0.05)).connect(out);
  }
  return dur + 0.05;
}

/** Arrivée en bas : choc sourd des pieds, le tube qui résonne, petite pluie d'étincelles. */
export function poleLandSound(ctx, out, t, p = {}) {
  const s = Math.min(1, (p.speed ?? 10) / 14);
  const lp = filter(ctx, 'lowpass', 600, 0.8);
  noise(ctx, t, 0.3, 'brown').connect(lp).connect(envAD(ctx, t, 0.003, 0.25, 0.9 * (0.4 + s))).connect(out);
  sweepOsc(ctx, t, 'sine', 120, 45, 0.3).connect(envAD(ctx, t, 0.003, 0.28, 0.6 * s)).connect(out);
  steelRing(ctx, out, t + 0.005, rand(300, 360), 1.4, 0.14 * (0.5 + s));
  for (let i = 0; i < 6; i++) {
    const tt = t + 0.05 + Math.random() * 0.35;
    noise(ctx, tt, 0.02).connect(filter(ctx, 'bandpass', rand(5000, 8000), 4)).connect(envAD(ctx, tt, 0.001, 0.02, 0.12)).connect(out);
  }
  return 1.5;
}

// --- Lot 6d : profondeurs ----------------------------------------------------------------------------

/** Vibration perçue : claquement sec et humide, comme une langue qui claque dans la roche. */
export function vibrationSound(ctx, out, t) {
  for (let i = 0; i < 2; i++) {
    const s = t + i * 0.07, f = rand(700, 1100);
    sweepOsc(ctx, s, 'sine', f, f * 0.4, 0.08).connect(envAD(ctx, s, 0.002, 0.07, 0.2)).connect(out);
    noise(ctx, s, 0.05).connect(filter(ctx, 'bandpass', 2400, 5)).connect(envAD(ctx, s, 0.001, 0.04, 0.15)).connect(out);
  }
  return 0.25;
}

/** Le guetteur renifle : trois inspirations rauques. */
export function sniffSound(ctx, out, t) {
  for (let i = 0; i < 3; i++) {
    const s = t + i * 0.22;
    const bp = filter(ctx, 'bandpass', 900, 2);
    bp.frequency.setValueAtTime(600, s);
    bp.frequency.linearRampToValueAtTime(1400, s + 0.15);
    noise(ctx, s, 0.18).connect(bp).connect(envAD(ctx, s, 0.04, 0.14, 0.3)).connect(out);
  }
  return 0.8;
}

/** Colère du guetteur : rugissement caverneux, grave et tremblé. */
export function guetteurRoarSound(ctx, out, t) {
  for (const [f0, f1] of [[55, 38], [82, 60], [110, 70]]) {
    const o = sweepOsc(ctx, t, 'sawtooth', f0, f1, 1.8);
    o.connect(filter(ctx, 'lowpass', 380, 1.5)).connect(envASR(ctx, t, 0.3, 0.9, 0.6, 0.3)).connect(out);
  }
  noise(ctx, t, 1.9, 'brown').connect(filter(ctx, 'bandpass', 260, 1)).connect(envASR(ctx, t, 0.3, 0.9, 0.6, 0.7)).connect(out);
  return 2;
}

/** Charge de l'onde : aspiration qui monte, bourdon qui s'étrangle. */
export function sonicChargeSound(ctx, out, t) {
  const bp = filter(ctx, 'bandpass', 300, 3);
  bp.frequency.setValueAtTime(200, t);
  bp.frequency.exponentialRampToValueAtTime(2400, t + 1.6);
  noise(ctx, t, 1.7, 'pink').connect(bp).connect(envASR(ctx, t, 1.2, 0.3, 0.1, 0.4)).connect(out);
  sweepOsc(ctx, t, 'sawtooth', 50, 160, 1.7).connect(filter(ctx, 'lowpass', 600, 4)).connect(envASR(ctx, t, 1, 0.5, 0.1, 0.2)).connect(out);
  return 1.8;
}

/** Onde sonore : détonation sourde, puis un sifflement déchirant qui file. */
export function sonicBoomSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 120, 28, 0.9).connect(envAD(ctx, t, 0.003, 0.85, 1)).connect(out);
  noise(ctx, t, 0.9, 'brown').connect(filter(ctx, 'lowpass', 500, 1)).connect(envAD(ctx, t, 0.003, 0.8, 0.9)).connect(out);
  for (const det of [1, 1.5, 2.01]) {
    sweepOsc(ctx, t, 'square', 900 * det, 220 * det, 0.6).connect(filter(ctx, 'bandpass', 1500, 2)).connect(envAD(ctx, t, 0.002, 0.55, 0.07)).connect(out);
  }
  return 1;
}

/** Charge de vent : souffle qui tourbillonne (tir), ou bourrasque qui éclate (impact). */
export function windSound(ctx, out, t, p = {}) {
  const burst = !!p.burst, dur = burst ? 0.7 : 0.4;
  const bp = filter(ctx, 'bandpass', 800, 1.5);
  bp.frequency.setValueAtTime(burst ? 2500 : 500, t);
  bp.frequency.exponentialRampToValueAtTime(burst ? 300 : 1800, t + dur);
  noise(ctx, t, dur, 'pink').connect(bp).connect(envAD(ctx, t, burst ? 0.005 : 0.05, dur - 0.05, burst ? 0.9 : 0.4)).connect(out);
  if (burst) sweepOsc(ctx, t, 'sine', 140, 50, 0.3).connect(envAD(ctx, t, 0.003, 0.28, 0.6)).connect(out);
  return dur + 0.05;
}

/** Souche errante : craquement de bois sec (pas) ou grincement long (elle se fige). */
export function creakSound(ctx, out, t, p = {}) {
  const long = !!p.long, n = long ? 1 : 3;
  for (let i = 0; i < n; i++) {
    const s = t + i * 0.05, f = rand(120, 220), d = long ? 0.6 : 0.06;
    const o = sweepOsc(ctx, s, 'sawtooth', f, f * (long ? 0.7 : 0.9), d);
    o.connect(filter(ctx, 'bandpass', rand(700, 1300), 6)).connect(envAD(ctx, s, 0.003, d, long ? 0.25 : 0.18)).connect(out);
  }
  noise(ctx, t, 0.08).connect(filter(ctx, 'bandpass', 1600, 3)).connect(envAD(ctx, t, 0.001, 0.07, 0.2)).connect(out);
  return long ? 0.7 : 0.2;
}

/** La souche tombe en miettes : craquements en cascade, chute de copeaux. */
export function crumbleSound(ctx, out, t) {
  for (let i = 0; i < 12; i++) creakSound(ctx, out, t + rand(0, 0.8));
  noise(ctx, t, 1.2, 'brown').connect(filter(ctx, 'lowpass', 900, 0.8)).connect(envASR(ctx, t, 0.05, 0.5, 0.6, 0.5)).connect(out);
  return 1.3;
}

/** Tir du clapet : « plop » du couvercle, petite note aiguë qui ondule. */
export function shellShotSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 300, 900, 0.08).connect(envAD(ctx, t, 0.002, 0.07, 0.3)).connect(out);
  sweepOsc(ctx, t + 0.05, 'triangle', 1300, 1600, 0.35).connect(envAD(ctx, t + 0.05, 0.01, 0.3, 0.08)).connect(out);
  return 0.45;
}

/** Projectile du clapet qui éclate, ou clapet qui se téléporte : tintement creux. */
export function shellPopSound(ctx, out, t) {
  noise(ctx, t, 0.1).connect(filter(ctx, 'bandpass', 3000, 3)).connect(envAD(ctx, t, 0.001, 0.09, 0.3)).connect(out);
  sweepOsc(ctx, t, 'sine', 1800, 600, 0.15).connect(envAD(ctx, t, 0.002, 0.14, 0.15)).connect(out);
  return 0.2;
}
// --- Abattage ------------------------------------------------------------------------------------

/** Arbre qui lâche : fibres du bois qui craquent en rafale, plainte grave du tronc qui ploie. */
export function treeCreakSound(ctx, out, t, p = {}) {
  const k = Math.min(1.3, 0.7 + (p.size ?? 4) * 0.05);
  // Gémissement du tronc : dent de scie grave, filtrée, qui glisse vers le bas.
  const groan = sweepOsc(ctx, t, 'sawtooth', rand(95, 120), rand(55, 70), 0.9);
  groan.connect(filter(ctx, 'bandpass', 320, 2.5)).connect(envASR(ctx, t, 0.12, 0.45, 0.35, 0.12 * k)).connect(out);
  // Craquements : une rafale de claquements secs qui s'accélère.
  let at = t;
  for (let i = 0; i < 9; i++) {
    at += 0.09 * (1 - i / 12) * rand(0.6, 1.3);
    noise(ctx, at, 0.03).connect(filter(ctx, 'bandpass', rand(1500, 3200), 1.4)).connect(envAD(ctx, at, 0.001, 0.025, rand(0.15, 0.35) * k)).connect(out);
  }
  // Rupture finale.
  noise(ctx, at + 0.04, 0.12).connect(filter(ctx, 'bandpass', 900, 0.9)).connect(envAD(ctx, at + 0.04, 0.002, 0.11, 0.5 * k)).connect(out);
  return at + 0.3 - t;
}

/** Arbre qui s'écrase : coup sourd énorme, branches qui se brisent, froissement du feuillage. */
export function treeCrashSound(ctx, out, t, p = {}) {
  const k = Math.min(1.4, 0.5 + (p.size ?? 1) * 0.4);
  sweepOsc(ctx, t, 'sine', rand(85, 100), 32, 0.5).connect(envAD(ctx, t, 0.003, 0.5, 0.9 * k)).connect(out);
  const lp = filter(ctx, 'lowpass', 700, 0.8);
  lp.frequency.setValueAtTime(900, t);
  lp.frequency.exponentialRampToValueAtTime(90, t + 0.7);
  noise(ctx, t, 0.8, 'brown').connect(lp).connect(envAD(ctx, t, 0.004, 0.7, 1.1 * k)).connect(out);
  // Branches qui cassent.
  for (let i = 0; i < 6; i++) {
    const at = t + rand(0.01, 0.35);
    noise(ctx, at, 0.05).connect(filter(ctx, 'bandpass', rand(1200, 2600), 1.2)).connect(envAD(ctx, at, 0.001, 0.04, rand(0.12, 0.3) * k)).connect(out);
  }
  // Feuillage : souffle aigu qui retombe.
  noise(ctx, t, 0.9, 'pink').connect(filter(ctx, 'highpass', 2500, 0.6)).connect(envAD(ctx, t, 0.02, 0.8, 0.18 * k)).connect(out);
  return 1;
}

/**
 * Coup de marteau qui emporte un carré de roche : choc sourd très grave, éclatement de la pierre
 * (grêle de petits craquements qui s'étale avec le nombre de blocs), éboulis qui roule, et pour un
 * marteau de métal le « tang » de l'acier sur la roche (partiels inharmoniques, court).
 */
export function hammerSmashSound(ctx, out, t, p = {}) {
  const n = Math.max(1, Math.min(9, p.count ?? 9));
  const k = 0.55 + n * 0.06;
  // Choc : sinus qui plonge, et corps de bruit brun étouffé.
  sweepOsc(ctx, t, 'sine', rand(120, 140), 38, 0.32).connect(envAD(ctx, t, 0.002, 0.3, 1.0 * k)).connect(out);
  const lp = filter(ctx, 'lowpass', 1400, 0.9);
  lp.frequency.setValueAtTime(1600, t);
  lp.frequency.exponentialRampToValueAtTime(120, t + 0.45);
  noise(ctx, t, 0.5, 'brown').connect(lp).connect(envAD(ctx, t, 0.002, 0.42, 1.2 * k)).connect(out);
  // La roche éclate : des craquements secs, du centre vers les coins.
  for (let i = 0; i < 4 + n * 2; i++) {
    const at = t + 0.005 + (i / (4 + n * 2)) * 0.14 + rand(0, 0.02);
    noise(ctx, at, 0.04).connect(filter(ctx, 'bandpass', rand(900, 3200), 1.4)).connect(envAD(ctx, at, 0.001, rand(0.02, 0.05), rand(0.12, 0.28) * k)).connect(out);
  }
  // Éboulis : les éclats retombent et roulent.
  for (let i = 0; i < 3 + n; i++) {
    const at = t + rand(0.18, 0.6);
    noise(ctx, at, 0.06, 'pink').connect(filter(ctx, 'bandpass', rand(400, 1400), 1.1)).connect(envAD(ctx, at, 0.002, 0.05, rand(0.05, 0.12))).connect(out);
  }
  if (p.metal) {
    const f = rand(1500, 1900);
    for (const [r, g, d] of [[1, 0.16, 0.35], [2.76, 0.08, 0.22], [5.4, 0.05, 0.12]]) {
      ping(ctx, out, t + 0.003, f * r, d, g, 'sine');
    }
  }
  return 0.9;
}

// --- Lot 6e : nuageons, automate de cuivre, gélisoufre, flétrisseur ------------------------------------------------

/** Spectre desséché qui boit : glouglous de bulles qui montent, de plus en plus aigus avec le stade. */
export function gurgleSound(ctx, out, t, p = {}) {
  const st = p.stage ?? 1;
  for (let i = 0; i < 5 + st * 2; i++) {
    const s = t + i * rand(0.04, 0.09), f = rand(300, 520) * (1 + st * 0.2);
    sweepOsc(ctx, s, 'sine', f, f * 1.8, 0.07).connect(envAD(ctx, s, 0.004, 0.06, 0.12)).connect(out);
  }
  noise(ctx, t, 0.5, 'pink').connect(filter(ctx, 'bandpass', 700, 2)).connect(envASR(ctx, t, 0.05, 0.25, 0.2, 0.06)).connect(out);
  return 0.7;
}

/** Naissance du nuageonnet : craquement de peau sèche, « pouf » cotonneux et petite mélodie qui monte. */
export function cloudBirthSound(ctx, out, t) {
  noise(ctx, t, 0.12).connect(filter(ctx, 'bandpass', 2200, 1.5)).connect(envAD(ctx, t, 0.002, 0.1, 0.35)).connect(out);
  noise(ctx, t + 0.08, 0.5, 'pink').connect(filter(ctx, 'lowpass', 900, 0.7)).connect(envAD(ctx, t + 0.08, 0.02, 0.45, 0.5)).connect(out);
  [523, 659, 784, 1047].forEach((f, i) => ping(ctx, out, t + 0.2 + i * 0.09, f, 0.45, 0.13, 'triangle'));
  sweepOsc(ctx, t + 0.55, 'sine', 600, 1100, 0.25).connect(envAD(ctx, t + 0.55, 0.02, 0.22, 0.12)).connect(out);
  return 1.2;
}

/** Nuageon content : roucoulement doux qui monte (nourri), ou grand souffle en accord (il grandit). */
export function cloudCooSound(ctx, out, t, p = {}) {
  if (p.grow) {
    noise(ctx, t, 1.0, 'pink').connect(filter(ctx, 'lowpass', 600, 0.7)).connect(envASR(ctx, t, 0.2, 0.4, 0.4, 0.45)).connect(out);
    [262, 330, 392, 523].forEach((f) => sweepOsc(ctx, t + 0.1, 'triangle', f * 0.98, f, 1.1).connect(envASR(ctx, t + 0.1, 0.15, 0.6, 0.35, 0.06)).connect(out));
    return 1.3;
  }
  const f = rand(380, 460);
  sweepOsc(ctx, t, 'sine', f, f * 1.5, 0.25).connect(envAD(ctx, t, 0.03, 0.22, 0.22)).connect(out);
  sweepOsc(ctx, t + 0.22, 'sine', f * 1.2, f * 1.9, 0.22).connect(envAD(ctx, t + 0.22, 0.03, 0.2, 0.18)).connect(out);
  noise(ctx, t, 0.12, 'white').connect(filter(ctx, 'highpass', 3500, 0.7)).connect(envAD(ctx, t, 0.002, 0.1, 0.1)).connect(out); // neige qui crisse
  return 0.5;
}

/** Harnais : le cuir craque, deux boucles de laiton cliquettent (à l'envers quand on l'ôte). */
export function harnessSound(ctx, out, t, p = {}) {
  const off = !!p.off;
  noise(ctx, t, 0.25, 'pink').connect(filter(ctx, 'bandpass', 900, 3)).connect(envAD(ctx, t, 0.02, 0.22, 0.25)).connect(out);
  for (let i = 0; i < 2; i++) ping(ctx, out, t + (off ? 0.02 : 0.15) + i * 0.08, rand(2600, 3100), 0.12, 0.12, 'square');
  return 0.45;
}

/** Automate qui s'éveille : arc électrique, claquement de tôle, bip de démarrage montant. */
export function golemBuildSound(ctx, out, t) {
  for (let i = 0; i < 6; i++) {
    const s = t + rand(0, 0.25);
    noise(ctx, s, 0.05).connect(filter(ctx, 'highpass', 4000, 1)).connect(envAD(ctx, s, 0.001, 0.04, 0.35)).connect(out);
  }
  sweepOsc(ctx, t, 'sawtooth', 60, 120, 0.4).connect(filter(ctx, 'lowpass', 1200, 4)).connect(envAD(ctx, t, 0.01, 0.38, 0.25)).connect(out);
  noise(ctx, t + 0.35, 0.12, 'brown').connect(filter(ctx, 'bandpass', 500, 2)).connect(envAD(ctx, t + 0.35, 0.002, 0.1, 0.6)).connect(out);
  ping(ctx, out, t + 0.36, 880, 0.3, 0.2, 'triangle');
  [660, 880, 1320].forEach((f, i) => ping(ctx, out, t + 0.6 + i * 0.12, f, 0.12, 0.12, 'square'));
  return 1.0;
}

/** Automate qui prend ou pose : petit claquement de tôle et cliquetis de ses doigts. */
export function golemClankSound(ctx, out, t, p = {}) {
  const f = p.give ? rand(900, 1100) : rand(1200, 1400);
  noise(ctx, t, 0.05).connect(filter(ctx, 'bandpass', 1800, 2)).connect(envAD(ctx, t, 0.001, 0.045, 0.3)).connect(out);
  ping(ctx, out, t + 0.01, f, 0.18, 0.12, 'triangle');
  ping(ctx, out, t + 0.09, f * 1.33, 0.12, 0.08, 'triangle');
  return 0.3;
}

/** Cuivre : patine (léger sifflement), statue (raclement de pierre), décapage (crissement), cire (écrasement collant). */
export function copperSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'scrape';
  if (k === 'oxidize') {
    noise(ctx, t, 0.6, 'pink').connect(filter(ctx, 'highpass', 5000, 0.7)).connect(envASR(ctx, t, 0.1, 0.3, 0.2, 0.08)).connect(out);
    return 0.7;
  }
  if (k === 'statue') {
    noise(ctx, t, 0.9, 'brown').connect(filter(ctx, 'bandpass', 300, 1.5)).connect(envASR(ctx, t, 0.05, 0.6, 0.25, 0.4)).connect(out);
    sweepOsc(ctx, t, 'sawtooth', 160, 70, 0.9).connect(filter(ctx, 'lowpass', 400, 2)).connect(envAD(ctx, t, 0.05, 0.85, 0.15)).connect(out);
    return 1.0;
  }
  if (k === 'wax') {
    noise(ctx, t, 0.25, 'pink').connect(filter(ctx, 'lowpass', 700, 3)).connect(envAD(ctx, t, 0.01, 0.22, 0.4)).connect(out);
    ping(ctx, out, t + 0.12, 1760, 0.3, 0.08);
    return 0.45;
  }
  const bp = filter(ctx, 'bandpass', 3000, 6);
  bp.frequency.setValueAtTime(2200, t);
  bp.frequency.linearRampToValueAtTime(4200, t + 0.35);
  noise(ctx, t, 0.4).connect(bp).connect(envASR(ctx, t, 0.02, 0.25, 0.1, 0.35)).connect(out);
  return 0.45;
}

/** Gélisoufre : bond (squish), atterrissage (splat), coup de pied (« boing »), avaler (glou), rendre (plop). */
export function jellySound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'hop', heavy = !!p.heavy;
  if (k === 'gulp') {
    sweepOsc(ctx, t, 'sine', 420, 90, 0.35).connect(envAD(ctx, t, 0.01, 0.32, 0.5)).connect(out);
    noise(ctx, t, 0.3, 'pink').connect(filter(ctx, 'lowpass', 600, 4)).connect(envAD(ctx, t, 0.02, 0.28, 0.3)).connect(out);
    return 0.4;
  }
  if (k === 'plop') {
    sweepOsc(ctx, t, 'sine', 140, 520, 0.12).connect(envAD(ctx, t, 0.003, 0.1, 0.45)).connect(out);
    return 0.2;
  }
  if (k === 'kick') {
    sweepOsc(ctx, t, 'sine', 180, 520, 0.25).connect(envAD(ctx, t, 0.002, 0.24, 0.6)).connect(out);
    noise(ctx, t, 0.06, 'pink').connect(filter(ctx, 'lowpass', 1500, 1)).connect(envAD(ctx, t, 0.001, 0.05, 0.5)).connect(out);
    return 0.3;
  }
  const f = heavy ? rand(70, 90) : k === 'land' ? rand(120, 160) : rand(200, 260);
  sweepOsc(ctx, t, 'sine', f * 1.5, f, 0.15).connect(envAD(ctx, t, 0.004, 0.14, heavy ? 0.6 : 0.35)).connect(out);
  noise(ctx, t, 0.12, 'pink').connect(filter(ctx, 'lowpass', heavy ? 400 : 1100, 3)).connect(envAD(ctx, t, 0.003, 0.1, k === 'land' ? 0.4 : 0.2)).connect(out);
  return 0.2;
}

/**
 * Flétrisseur : éveil (grondement des âmes), charge (bourdon qui monte, `t` 0 → 1), naissance (détonation
 * et cri), tir (souffle creux), armure (accord métallique), ruée (rugissement), mort (long gémissement).
 */
export function witherSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'shoot';
  if (k === 'summon') {
    noise(ctx, t, 2.0, 'brown').connect(filter(ctx, 'lowpass', 250, 1)).connect(envASR(ctx, t, 0.3, 1.2, 0.5, 0.7)).connect(out);
    for (let i = 0; i < 4; i++) sweepOsc(ctx, t + i * 0.3, 'sine', rand(200, 300), rand(500, 700), 0.6).connect(envAD(ctx, t + i * 0.3, 0.2, 0.4, 0.06)).connect(out);
    return 2.1;
  }
  if (k === 'charge') {
    const f = 60 + (p.t ?? 0) * 140;
    sweepOsc(ctx, t, 'sawtooth', f, f * 1.08, 0.5).connect(filter(ctx, 'lowpass', 500 + (p.t ?? 0) * 1500, 3)).connect(envASR(ctx, t, 0.08, 0.3, 0.12, 0.18)).connect(out);
    return 0.55;
  }
  if (k === 'birth') {
    sweepOsc(ctx, t, 'sine', 90, 25, 1.6).connect(envAD(ctx, t, 0.005, 1.5, 1)).connect(out);
    noise(ctx, t, 1.8, 'brown').connect(filter(ctx, 'lowpass', 700, 0.8)).connect(envAD(ctx, t, 0.005, 1.7, 0.9)).connect(out);
    for (const d of [1, 1.26, 1.5]) sweepOsc(ctx, t + 0.15, 'sawtooth', 700 * d, 180 * d, 1.4).connect(filter(ctx, 'bandpass', 1200, 3)).connect(envAD(ctx, t + 0.15, 0.05, 1.3, 0.12)).connect(out);
    return 2.0;
  }
  if (k === 'armor') {
    [392, 494, 587, 784].forEach((f, i) => ping(ctx, out, t + i * 0.04, f, 1.2, 0.09, 'triangle'));
    noise(ctx, t, 0.8, 'white').connect(filter(ctx, 'highpass', 6000, 0.7)).connect(envASR(ctx, t, 0.1, 0.4, 0.3, 0.06)).connect(out);
    return 1.3;
  }
  if (k === 'dash') {
    noise(ctx, t, 0.7, 'pink').connect(filter(ctx, 'bandpass', 600, 1.2)).connect(envAD(ctx, t, 0.02, 0.65, 0.6)).connect(out);
    sweepOsc(ctx, t, 'sawtooth', 220, 90, 0.6).connect(filter(ctx, 'lowpass', 900, 2)).connect(envAD(ctx, t, 0.02, 0.55, 0.3)).connect(out);
    return 0.75;
  }
  if (k === 'death') {
    for (const d of [1, 1.19, 1.5]) sweepOsc(ctx, t, 'sawtooth', 520 * d, 70 * d, 3).connect(filter(ctx, 'bandpass', 900, 2)).connect(envASR(ctx, t, 0.1, 2, 0.9, 0.1)).connect(out);
    noise(ctx, t + 0.5, 2.5, 'brown').connect(filter(ctx, 'lowpass', 500, 0.8)).connect(envASR(ctx, t + 0.5, 0.2, 1.5, 0.8, 0.5)).connect(out);
    return 3.2;
  }
  if (k === 'deflect') {
    ping(ctx, out, t, rand(1800, 2400), 0.25, 0.15, 'triangle');
    noise(ctx, t, 0.08).connect(filter(ctx, 'highpass', 3000, 1)).connect(envAD(ctx, t, 0.001, 0.07, 0.2)).connect(out);
    return 0.3;
  }
  // Tir : souffle creux et claquement de mâchoire ; le crâne bleu siffle plus aigu.
  noise(ctx, t, 0.3, 'pink').connect(filter(ctx, 'bandpass', p.blue ? 1400 : 500, 2)).connect(envAD(ctx, t, 0.005, 0.28, 0.5)).connect(out);
  noise(ctx, t, 0.04).connect(filter(ctx, 'bandpass', 2500, 3)).connect(envAD(ctx, t, 0.001, 0.035, 0.3)).connect(out);
  if (p.blue) sweepOsc(ctx, t, 'sine', 1600, 900, 0.4).connect(envAD(ctx, t, 0.01, 0.38, 0.08)).connect(out);
  return 0.45;
}

// --- Balise ------------------------------------------------------------------------------------------------------

/**
 * Allumage de la balise : un bourdon grave qui gonfle pendant l'éveil, arpège cristallin qui monte étage par
 * étage, puis le jaillissement (souffle qui file vers le ciel et grand accord lumineux qui résonne).
 */
export function beaconActivateSound(ctx, out, t, p = {}) {
  const lvl = p.level ?? 1;
  sweepOsc(ctx, t, 'sawtooth', 55, 110, 1.2).connect(filter(ctx, 'lowpass', 500, 6)).connect(envASR(ctx, t, 0.9, 0.2, 0.2, 0.22)).connect(out);
  sweepOsc(ctx, t, 'sine', 110, 220, 1.2).connect(envASR(ctx, t, 0.9, 0.2, 0.2, 0.2)).connect(out);
  const notes = [392, 494, 587, 784, 988, 1175];
  for (let i = 0; i < 2 + lvl; i++) ping(ctx, out, t + 0.15 + i * (0.85 / (2 + lvl)), notes[i % notes.length], 0.5, 0.14, 'triangle');
  const s = t + 1.1;
  noise(ctx, s, 1.0, 'white').connect(filter(ctx, 'bandpass', 1800, 0.8)).connect(envAD(ctx, s, 0.01, 0.9, 0.3)).connect(out);
  sweepOsc(ctx, s, 'sine', 300, 2400, 0.8).connect(envAD(ctx, s, 0.01, 0.75, 0.12)).connect(out);
  noise(ctx, s, 0.6, 'brown').connect(filter(ctx, 'lowpass', 220, 0.8)).connect(envAD(ctx, s, 0.005, 0.55, 0.7)).connect(out);
  [262, 392, 523, 659, 784].forEach((f, i) => sweepOsc(ctx, s + 0.05 + i * 0.02, 'triangle', f * 0.99, f, 2.2).connect(envASR(ctx, s + 0.05 + i * 0.02, 0.04, 0.6, 1.5, 0.09)).connect(out));
  return 3.4;
}

/** Extinction : l'accord descend et s'étouffe, crépitement de cubes qui retombent. */
export function beaconDeactivateSound(ctx, out, t) {
  [523, 392, 330].forEach((f, i) => sweepOsc(ctx, t + i * 0.05, 'triangle', f, f * 0.5, 0.9).connect(envAD(ctx, t + i * 0.05, 0.01, 0.85, 0.12)).connect(out));
  sweepOsc(ctx, t, 'sawtooth', 110, 40, 0.9).connect(filter(ctx, 'lowpass', 400, 3)).connect(envAD(ctx, t, 0.02, 0.85, 0.2)).connect(out);
  for (let i = 0; i < 8; i++) {
    const s = t + 0.3 + i * 0.07 + Math.random() * 0.04;
    ping(ctx, out, s, 1800 + Math.random() * 1600, 0.08, 0.05, 'square');
  }
  return 1.2;
}

/** Onde de la balise (toutes les 4 s) : un tintement de verre doux ; plus clair quand le joueur reçoit les pouvoirs. */
export function beaconPulseSound(ctx, out, t, p = {}) {
  const f = p.hit ? 1319 : 988;
  ping(ctx, out, t, f, 0.9, p.hit ? 0.06 : 0.035, 'sine');
  ping(ctx, out, t + 0.04, f * 1.5, 0.6, p.hit ? 0.03 : 0.015, 'sine');
  return 1;
}

/** Nouveau pouvoir choisi : deux accords qui montent, éclat de cristal. */
export function beaconPowerSound(ctx, out, t) {
  [523, 659, 784].forEach((f) => ping(ctx, out, t, f, 0.6, 0.08, 'triangle'));
  [659, 784, 1047].forEach((f) => ping(ctx, out, t + 0.14, f, 0.9, 0.08, 'triangle'));
  noise(ctx, t + 0.14, 0.3, 'white').connect(filter(ctx, 'highpass', 5000, 0.7)).connect(envAD(ctx, t + 0.14, 0.002, 0.25, 0.12)).connect(out);
  return 1.1;
}

// --- Boîte à clapet ----------------------------------------------------------------------------------------------

/** Ouverture : la coquille se dévisse (frottement qui monte), petit souffle creux et tintement de nacre. */
export function shellOpenSound(ctx, out, t) {
  noise(ctx, t, 0.35, 'pink').connect(filter(ctx, 'bandpass', 1400, 4)).connect(envASR(ctx, t, 0.04, 0.2, 0.1, 0.22)).connect(out);
  sweepOsc(ctx, t, 'triangle', 220, 330, 0.35).connect(filter(ctx, 'lowpass', 900, 2)).connect(envAD(ctx, t, 0.03, 0.3, 0.12)).connect(out);
  noise(ctx, t + 0.25, 0.3, 'brown').connect(filter(ctx, 'lowpass', 500, 0.8)).connect(envAD(ctx, t + 0.25, 0.02, 0.25, 0.25)).connect(out);
  ping(ctx, out, t + 0.42, 1760, 0.35, 0.05, 'sine');
  return 0.8;
}

/** Fermeture : le couvercle se revisse puis claque, coque creuse. */
export function shellCloseSound(ctx, out, t) {
  noise(ctx, t, 0.25, 'pink').connect(filter(ctx, 'bandpass', 1100, 4)).connect(envAD(ctx, t, 0.02, 0.22, 0.16)).connect(out);
  const s = t + 0.3;
  noise(ctx, s, 0.08, 'white').connect(filter(ctx, 'bandpass', 2400, 2)).connect(envAD(ctx, s, 0.001, 0.06, 0.4)).connect(out);
  sweepOsc(ctx, s, 'sine', 300, 140, 0.15).connect(envAD(ctx, s, 0.002, 0.14, 0.3)).connect(out);
  return 0.6;
}

// --- Mannequin d'armurier -------------------------------------------------------------------------

/**
 * Mannequin : `kind` = 'place' (le bois s'emboîte, pas lourd sur la pierre), 'hit' (toc creux), 'dress'
 * (la pièce d'armure s'emboîte : clinquement), 'undress' (on la décroche), 'pose' (les articulations
 * grincent), 'break' (le bois s'effondre et rebondit sur la pierre).
 */
export function mannequinSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'hit';
  const knock = (at, f, peak) => {
    noise(ctx, at, 0.05, 'pink').connect(filter(ctx, 'bandpass', f * 2.2, 3)).connect(envAD(ctx, at, 0.001, 0.05, peak)).connect(out);
    sweepOsc(ctx, at, 'triangle', f, f * 0.8, 0.09).connect(envAD(ctx, at, 0.001, 0.08, peak * 0.7)).connect(out);
  };
  if (k === 'hit') {
    knock(t, rand(330, 380), 0.45);
    noise(ctx, t + 0.03, 0.18, 'brown').connect(filter(ctx, 'lowpass', 700, 1)).connect(envAD(ctx, t + 0.03, 0.01, 0.16, 0.12)).connect(out);
    return 0.3;
  }
  if (k === 'place') {
    knock(t, 260, 0.4);
    knock(t + 0.09, 380, 0.3);
    knock(t + 0.17, 470, 0.26);
    noise(ctx, t, 0.12, 'brown').connect(filter(ctx, 'lowpass', 400, 0.8)).connect(envAD(ctx, t, 0.003, 0.11, 0.35)).connect(out);
    return 0.4;
  }
  if (k === 'dress' || k === 'undress') {
    const metal = p.metal !== false;
    const f = metal ? rand(1500, 1800) : rand(500, 600);
    noise(ctx, t, 0.06).connect(filter(ctx, 'bandpass', metal ? 2600 : 1200, 2)).connect(envAD(ctx, t, 0.001, 0.05, 0.3)).connect(out);
    if (metal) {
      ping(ctx, out, t + 0.005, f, 0.22, 0.1, 'triangle');
      ping(ctx, out, t + (k === 'dress' ? 0.08 : 0.04), f * (k === 'dress' ? 1.26 : 0.84), 0.16, 0.07, 'triangle');
    } else {
      noise(ctx, t + 0.02, 0.15, 'pink').connect(filter(ctx, 'lowpass', 1300, 1)).connect(envAD(ctx, t + 0.02, 0.01, 0.13, 0.2)).connect(out);
    }
    knock(t + (k === 'dress' ? 0.06 : 0), 420, 0.18);
    return 0.4;
  }
  if (k === 'pose') {
    for (let i = 0; i < 3; i++) {
      const at = t + i * rand(0.05, 0.08);
      sweepOsc(ctx, at, 'sawtooth', rand(600, 800), rand(380, 480), 0.07).connect(filter(ctx, 'bandpass', 900, 5)).connect(envAD(ctx, at, 0.005, 0.07, 0.07)).connect(out);
    }
    knock(t + 0.22, 400, 0.2);
    return 0.4;
  }
  // Casse : craquement, puis les morceaux rebondissent.
  noise(ctx, t, 0.12, 'white').connect(filter(ctx, 'bandpass', 1800, 1.4)).connect(envAD(ctx, t, 0.001, 0.1, 0.4)).connect(out);
  knock(t, 300, 0.5);
  for (let i = 0; i < 7; i++) knock(t + 0.18 + i * rand(0.06, 0.12), rand(320, 620), 0.32 / (1 + i * 0.4));
  return 1.2;
}

// --- Enclume, meule, tailleur de pierre ---------------------------------------------------------------

/** Coup de marteau sur l'enclume : frappe sèche et longue résonance d'acier (partiels inharmoniques). */
export function anvilClangSound(ctx, out, t, { force = 1 } = {}) {
  const k = Math.min(1.3, 0.55 + force * 0.55);
  noise(ctx, t, 0.03).connect(filter(ctx, 'bandpass', 3800, 1.2)).connect(envAD(ctx, t, 0.0005, 0.025, 0.45 * k)).connect(out);
  sweepOsc(ctx, t, 'sine', 210, 90, 0.08).connect(envAD(ctx, t, 0.001, 0.07, 0.3 * k)).connect(out);
  const f = rand(1480, 1560) * (0.97 + force * 0.05);
  [[1, 1.4, 0.1], [2.41, 1.0, 0.05], [3.93, 0.7, 0.035], [5.6, 0.45, 0.02], [8.1, 0.25, 0.012]]
    .forEach(([m, d, a]) => ping(ctx, out, t + 0.002, f * m, d * (0.8 + force * 0.3), a * k, m === 1 ? 'triangle' : 'sine'));
  return 1.6;
}
/** Enclume qui éclate : fracas métallique, débris qui retombent en tintant. */
export function anvilShatterSound(ctx, out, t) {
  noise(ctx, t, 0.5, 'pink').connect(filter(ctx, 'lowpass', 1400, 0.8)).connect(envAD(ctx, t, 0.002, 0.45, 0.6)).connect(out);
  sweepOsc(ctx, t, 'sine', 120, 40, 0.35).connect(envAD(ctx, t, 0.002, 0.3, 0.5)).connect(out);
  for (let i = 0; i < 7; i++) {
    const d = 0.05 + i * rand(0.07, 0.13);
    ping(ctx, out, t + d, rand(900, 2600), rand(0.2, 0.5), rand(0.03, 0.07), 'triangle');
  }
  return 1.4;
}
/** Meule qui tourne : frottement de grès qui monte en régime puis ralentit, crissement du métal. */
export function grindSound(ctx, out, t, { dur = 1.8 } = {}) {
  const bp = filter(ctx, 'bandpass', 600, 1.4);
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(1500, t + 0.5);
  bp.frequency.setValueAtTime(1500, t + dur - 0.5);
  bp.frequency.exponentialRampToValueAtTime(350, t + dur);
  noise(ctx, t, dur, 'pink').connect(bp).connect(envASR(ctx, t, 0.15, dur - 0.55, 0.4, 0.3)).connect(out);
  const hi = filter(ctx, 'bandpass', 5200, 4);
  noise(ctx, t + 0.4, dur - 0.7).connect(hi).connect(envASR(ctx, t + 0.4, 0.1, dur - 1.1, 0.3, 0.12)).connect(out);
  return dur + 0.1;
}
/** Enchantements arrachés par la meule : arpège descendant cristallin, puis tintement d'expérience. */
export function disenchantSound(ctx, out, t) {
  [88, 84, 81, 76, 72].forEach((m, i) => ping(ctx, out, t + i * 0.06, 440 * 2 ** ((m - 69) / 12), 0.5, 0.045, 'triangle'));
  ping(ctx, out, t + 0.36, 1760, 0.4, 0.05);
  ping(ctx, out, t + 0.42, 2637, 0.4, 0.04);
  return 0.9;
}
/** Lame du tailleur qui démarre : sifflement qui monte. */
export function sawSpinSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sawtooth', 90, 420, 0.5).connect(filter(ctx, 'lowpass', 1600, 0.9)).connect(envASR(ctx, t, 0.05, 0.3, 0.3, 0.06)).connect(out);
  return 0.7;
}
/** Lame qui mord la pierre : crissement aigu et grain de la pierre qui s'effrite. */
export function sawCutSound(ctx, out, t, { dur = 0.9 } = {}) {
  const o = sweepOsc(ctx, t, 'sawtooth', 1250, 980, dur);
  o.connect(filter(ctx, 'bandpass', 2400, 2)).connect(envASR(ctx, t, 0.04, dur - 0.2, 0.16, 0.07)).connect(out);
  noise(ctx, t, dur).connect(filter(ctx, 'bandpass', 3200, 0.9)).connect(envASR(ctx, t, 0.03, dur - 0.2, 0.17, 0.16)).connect(out);
  for (let i = 0; i < 6; i++) noise(ctx, t + i * dur / 6, 0.03).connect(filter(ctx, 'highpass', 2000)).connect(envAD(ctx, t + i * dur / 6, 0.001, 0.03, 0.1)).connect(out);
  return dur + 0.2;
}

// --- Élytres -----------------------------------------------------------------------------------------

/**
 * Élytres : 'open' (les étuis claquent et s'ouvrent, souffle), 'wind' (vent du vol plané, selon `speed`),
 * 'boost' (la fusée part dans le dos), 'land' (on se pose en glissant), 'crash' (choc).
 */
export function elytraSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'wind';
  if (k === 'open') {
    noise(ctx, t, 0.05).connect(filter(ctx, 'bandpass', 3200, 3)).connect(envAD(ctx, t, 0.001, 0.04, 0.4)).connect(out);
    ping(ctx, out, t + 0.005, rand(1900, 2200), 0.06, 0.08, 'triangle');
    noise(ctx, t + 0.03, 0.08).connect(filter(ctx, 'bandpass', 2600, 3)).connect(envAD(ctx, t + 0.03, 0.001, 0.05, 0.3)).connect(out);
    noise(ctx, t + 0.05, 0.5, 'pink').connect(filter(ctx, 'bandpass', 700, 0.8)).connect(envASR(ctx, t + 0.05, 0.08, 0.15, 0.25, 0.3)).connect(out);
    return 0.6;
  }
  if (k === 'wind') {
    const s = Math.min(1, (p.speed ?? 10) / 35);
    const f = filter(ctx, 'bandpass', 300 + s * 900, 0.6 + s);
    noise(ctx, t, 0.7, 'pink').connect(f).connect(envASR(ctx, t, 0.2, 0.25, 0.25, 0.05 + 0.2 * s)).connect(out);
    if (s > 0.5) noise(ctx, t, 0.6, 'white').connect(filter(ctx, 'highpass', 3500, 0.7)).connect(envASR(ctx, t, 0.2, 0.2, 0.2, (s - 0.5) * 0.12)).connect(out);
    return 0.7;
  }
  if (k === 'boost') {
    noise(ctx, t, 0.08).connect(filter(ctx, 'highpass', 1500, 0.7)).connect(envAD(ctx, t, 0.002, 0.07, 0.4)).connect(out);
    noise(ctx, t + 0.02, 1.2, 'pink').connect(filter(ctx, 'bandpass', 1100, 0.9)).connect(envASR(ctx, t + 0.02, 0.05, 0.9, 0.3, 0.32)).connect(out);
    sweepOsc(ctx, t, 'sawtooth', 180, 90, 1.2).connect(filter(ctx, 'lowpass', 600, 1)).connect(envASR(ctx, t, 0.05, 0.8, 0.35, 0.08)).connect(out);
    return 1.3;
  }
  if (k === 'crash') {
    noise(ctx, t, 0.25, 'brown').connect(filter(ctx, 'lowpass', 600, 1)).connect(envAD(ctx, t, 0.002, 0.22, 0.6)).connect(out);
    sweepOsc(ctx, t, 'sine', 160, 60, 0.25).connect(envAD(ctx, t, 0.002, 0.22, 0.4)).connect(out);
    return 0.4;
  }
  // Atterrissage : les étuis se referment (deux petits clics) et on glisse.
  noise(ctx, t, 0.35, 'pink').connect(filter(ctx, 'lowpass', 900, 0.8)).connect(envAD(ctx, t, 0.01, 0.3, 0.25)).connect(out);
  ping(ctx, out, t + 0.12, rand(1800, 2100), 0.05, 0.06, 'triangle');
  ping(ctx, out, t + 0.16, rand(1600, 1900), 0.05, 0.05, 'triangle');
  return 0.5;
}

// --- Alambic, composteur ------------------------------------------------------------------------------

/** Bouillonnement : petites bulles qui éclatent (sinus qui montent très vite). */
export function bubblingSound(ctx, out, t, { n = 5, dur = 0.6 } = {}) {
  for (let i = 0; i < n; i++) {
    const d = t + Math.random() * dur, f = rand(300, 700);
    sweepOsc(ctx, d, 'sine', f, f * rand(1.6, 2.4), 0.05).connect(envAD(ctx, d, 0.004, 0.045, rand(0.03, 0.07))).connect(out);
  }
  return dur + 0.1;
}
/** Chapiteau qui saute : « pop » creux puis jet de vapeur. */
export function brewPopSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 240, 620, 0.06).connect(envAD(ctx, t, 0.002, 0.07, 0.35)).connect(out);
  ping(ctx, out, t + 0.01, 1320, 0.25, 0.05, 'triangle');
  const hiss = filter(ctx, 'highpass', 2500, 0.7);
  noise(ctx, t + 0.02, 0.7).connect(hiss).connect(envASR(ctx, t + 0.02, 0.02, 0.2, 0.45, 0.2)).connect(out);
  return 0.8;
}
/** Goutte de potion dans le ballon : « plic » cristallin. */
export function brewDripSound(ctx, out, t) {
  sweepOsc(ctx, t, 'sine', 900, 2200, 0.04).connect(envAD(ctx, t, 0.002, 0.05, 0.16)).connect(out);
  ping(ctx, out, t + 0.05, 1760, 0.5, 0.05, 'triangle');
  ping(ctx, out, t + 0.1, 2637, 0.5, 0.035);
  return 0.7;
}
/** Fioles prêtes : arpège montant scintillant. */
export function brewSparkleSound(ctx, out, t) {
  [76, 81, 84, 88, 93].forEach((m, i) => ping(ctx, out, t + i * 0.055, 440 * 2 ** ((m - 69) / 12), 0.55, 0.04, 'triangle'));
  return 0.9;
}
/** Objet qui tombe dans le compost : « floc » mou et froissement de feuilles. */
export function compostFillSound(ctx, out, t, { result = 'added' } = {}) {
  noise(ctx, t, 0.16, 'brown').connect(filter(ctx, 'lowpass', 700, 1)).connect(envAD(ctx, t, 0.004, 0.14, 0.45)).connect(out);
  sweepOsc(ctx, t, 'sine', 180, 90, 0.1).connect(envAD(ctx, t, 0.003, 0.09, 0.25)).connect(out);
  if (result !== 'missed') noise(ctx, t + 0.04, 0.2, 'pink').connect(filter(ctx, 'bandpass', 2400, 1.2)).connect(envASR(ctx, t + 0.04, 0.02, 0.06, 0.1, 0.1)).connect(out);
  return 0.35;
}
/** Compost mûr / vidé : bruissement sec et petit carillon. */
export function compostReadySound(ctx, out, t) {
  noise(ctx, t, 0.3, 'pink').connect(filter(ctx, 'bandpass', 3000, 1)).connect(envASR(ctx, t, 0.02, 0.1, 0.18, 0.12)).connect(out);
  [84, 88, 91].forEach((m, i) => ping(ctx, out, t + 0.05 + i * 0.06, 440 * 2 ** ((m - 69) / 12), 0.4, 0.035, 'triangle'));
  return 0.6;
}
/**
 * Trident : `kind` = throw (sifflement d'air qui s'éloigne), hit (chair touchée, éclaboussure), stuck
 * (acier planté qui vibre), return (appel aigu en glissando), catch (claquement dans la main), riptide
 * (vague qui s'enroule et rugit).
 */
export function tridentSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'throw';
  if (k === 'throw') {
    noise(ctx, t, 0.35).connect(filter(ctx, 'bandpass', 2400, 2)).connect(envAD(ctx, t, 0.005, 0.3, 0.35)).connect(out);
    sweepOsc(ctx, t, 'triangle', 900, 420, 0.3).connect(envAD(ctx, t, 0.005, 0.28, 0.06)).connect(out);
    return 0.4;
  }
  if (k === 'hit') {
    noise(ctx, t, 0.12, 'brown').connect(filter(ctx, 'lowpass', 900, 1)).connect(envAD(ctx, t, 0.002, 0.1, 0.55)).connect(out);
    noise(ctx, t + 0.02, 0.3, 'pink').connect(filter(ctx, 'bandpass', 1800, 1.2)).connect(envAD(ctx, t + 0.02, 0.005, 0.25, 0.25)).connect(out);
    ping(ctx, out, t, rand(2600, 2900), 0.12, 0.05, 'triangle');
    return 0.4;
  }
  if (k === 'stuck') {
    noise(ctx, t, 0.06, 'brown').connect(filter(ctx, 'lowpass', 1200, 1)).connect(envAD(ctx, t, 0.001, 0.05, 0.6)).connect(out);
    // L'acier vibre : deux partiels qui battent.
    ping(ctx, out, t + 0.005, rand(1150, 1250), 0.5, 0.07, 'triangle');
    ping(ctx, out, t + 0.005, rand(1170, 1280) * 2.01, 0.35, 0.03, 'sine');
    return 0.6;
  }
  if (k === 'return') {
    sweepOsc(ctx, t, 'sine', 600, 1500, 0.5).connect(envASR(ctx, t, 0.05, 0.3, 0.2, 0.08)).connect(out);
    sweepOsc(ctx, t + 0.04, 'triangle', 900, 2200, 0.5).connect(envASR(ctx, t + 0.04, 0.05, 0.3, 0.2, 0.04)).connect(out);
    noise(ctx, t, 0.5, 'pink').connect(filter(ctx, 'bandpass', 3000, 3)).connect(envASR(ctx, t, 0.1, 0.25, 0.2, 0.06)).connect(out);
    return 0.6;
  }
  if (k === 'catch') {
    noise(ctx, t, 0.05).connect(filter(ctx, 'bandpass', 1400, 1.5)).connect(envAD(ctx, t, 0.001, 0.04, 0.45)).connect(out);
    ping(ctx, out, t + 0.01, rand(1700, 1900), 0.18, 0.05, 'triangle');
    return 0.25;
  }
  // Impulsion : grondement de vague, puis l'eau siffle autour de soi.
  const L = Math.max(1, p.level ?? 1);
  noise(ctx, t, 1.1, 'brown').connect(filter(ctx, 'lowpass', 500 + L * 120, 0.9)).connect(envASR(ctx, t, 0.03, 0.6, 0.45, 0.5)).connect(out);
  noise(ctx, t + 0.05, 1, 'pink').connect(filter(ctx, 'bandpass', 1200, 1)).connect(envASR(ctx, t + 0.05, 0.08, 0.5, 0.4, 0.28)).connect(out);
  sweepOsc(ctx, t, 'sawtooth', 110, 220 + L * 40, 0.9).connect(filter(ctx, 'lowpass', 700, 1)).connect(envASR(ctx, t, 0.05, 0.5, 0.35, 0.07)).connect(out);
  return 1.2;
}

/** Masse : coup écrasant (impact sourd, craquement du sol, souffle grave), plus fort avec la chute. */
export function maceSound(ctx, out, t, p = {}) {
  const k = Math.min(1, (p.fall ?? 3) / 12);
  noise(ctx, t, 0.5, 'brown').connect(filter(ctx, 'lowpass', 300 + 400 * k, 1.2)).connect(envAD(ctx, t, 0.002, 0.45, 0.8)).connect(out);
  sweepOsc(ctx, t, 'sine', 120, 38, 0.5 + 0.3 * k).connect(envAD(ctx, t, 0.002, 0.5 + 0.3 * k, 0.7)).connect(out);
  noise(ctx, t, 0.12).connect(filter(ctx, 'bandpass', 2200, 1.5)).connect(envAD(ctx, t, 0.001, 0.1, 0.35)).connect(out);
  ping(ctx, out, t + 0.004, rand(700, 800), 0.25, 0.08, 'triangle');
  // Le sol craque autour.
  for (let i = 0; i < 4; i++) noise(ctx, t + 0.05 + i * 0.05, 0.06, 'pink').connect(filter(ctx, 'bandpass', rand(600, 1400), 2)).connect(envAD(ctx, t + 0.05 + i * 0.05, 0.002, 0.05, 0.2)).connect(out);
  if (p.burst) noise(ctx, t + 0.05, 0.9, 'pink').connect(filter(ctx, 'bandpass', 900, 0.8)).connect(envASR(ctx, t + 0.05, 0.05, 0.4, 0.4, 0.3)).connect(out);
  return 1;
}

// --- Feu de camp ----------------------------------------------------------------------------------------

/** Feu qui prend : souffle grave qui enfle et crépitements. */
export function fireWhooshSound(ctx, out, t) {
  const lp = filter(ctx, 'lowpass', 300, 0.8);
  lp.frequency.setValueAtTime(300, t);
  lp.frequency.exponentialRampToValueAtTime(1800, t + 0.35);
  noise(ctx, t, 0.7, 'pink').connect(lp).connect(envASR(ctx, t, 0.12, 0.15, 0.4, 0.4)).connect(out);
  for (let i = 0; i < 6; i++) noise(ctx, t + 0.1 + i * rand(0.05, 0.12), 0.02).connect(filter(ctx, 'highpass', 2500)).connect(envAD(ctx, t + 0.1 + i * 0.08, 0.001, 0.02, 0.15)).connect(out);
  return 0.8;
}
/** Feu étouffé : sifflement de braises qui s'éteignent. */
export function fireHissSound(ctx, out, t) {
  const hp = filter(ctx, 'highpass', 3500, 0.7);
  hp.frequency.setValueAtTime(4500, t);
  hp.frequency.exponentialRampToValueAtTime(1500, t + 0.8);
  noise(ctx, t, 0.9).connect(hp).connect(envASR(ctx, t, 0.02, 0.25, 0.55, 0.22)).connect(out);
  return 1;
}
/** Tourne-disque : la tête se pose (petit choc sourd), puis crépitement du sillon d'entrée. */
export function needleDropSound(ctx, out, t) {
  noise(ctx, t, 0.08, 'pink').connect(filter(ctx, 'lowpass', 400, 0.8)).connect(envAD(ctx, t, 0.002, 0.07, 0.35)).connect(out);
  for (let i = 0; i < 9; i++) {
    const at = t + 0.06 + i * rand(0.05, 0.11);
    noise(ctx, at, 0.012, 'white').connect(filter(ctx, 'bandpass', rand(2500, 5000), 3)).connect(envAD(ctx, at, 0.001, 0.01, rand(0.06, 0.14))).connect(out);
  }
  return 0.4;
}
/**
 * Armures d'animaux : `kind` = cuir (cuir qui se tend et boucles), fer / or / diamant (plaques qui
 * claquent, résonance du métal ; le diamant tinte), remove (sangles défaites), hit (écailles qui
 * craquent), break (carapace qui éclate), repair (écaille qui se clipse).
 */
export function bardeSound(ctx, out, t, p = {}) {
  const k = p.kind ?? 'fer';
  if (k === 'cuir' || k === 'ecaille') {
    noise(ctx, t, 0.3, 'pink').connect(filter(ctx, 'bandpass', 900, 1.2)).connect(envAD(ctx, t, 0.02, 0.25, 0.3)).connect(out);
    ping(ctx, out, t + 0.18, rand(1500, 1700), 0.06, 0.05, 'triangle');
    ping(ctx, out, t + 0.26, rand(1300, 1500), 0.06, 0.04, 'triangle');
    if (k === 'ecaille') noise(ctx, t + 0.05, 0.12, 'white').connect(filter(ctx, 'bandpass', 3000, 2)).connect(envAD(ctx, t + 0.05, 0.002, 0.1, 0.18)).connect(out);
    return 0.4;
  }
  if (k === 'remove') {
    noise(ctx, t, 0.25, 'pink').connect(filter(ctx, 'bandpass', 700, 1)).connect(envAD(ctx, t, 0.01, 0.22, 0.25)).connect(out);
    ping(ctx, out, t + 0.1, rand(1100, 1300), 0.08, 0.05, 'triangle');
    return 0.35;
  }
  if (k === 'hit') {
    for (let i = 0; i < 3; i++) noise(ctx, t + i * 0.025, 0.04, 'white').connect(filter(ctx, 'bandpass', rand(1800, 3200), 2)).connect(envAD(ctx, t + i * 0.025, 0.001, 0.035, 0.3)).connect(out);
    noise(ctx, t, 0.1, 'brown').connect(filter(ctx, 'lowpass', 700, 1)).connect(envAD(ctx, t, 0.002, 0.08, 0.35)).connect(out);
    return 0.2;
  }
  if (k === 'break') {
    noise(ctx, t, 0.35, 'brown').connect(filter(ctx, 'lowpass', 900, 1)).connect(envAD(ctx, t, 0.002, 0.3, 0.6)).connect(out);
    for (let i = 0; i < 7; i++) noise(ctx, t + i * 0.03, 0.05, 'white').connect(filter(ctx, 'bandpass', rand(1500, 4200), 2)).connect(envAD(ctx, t + i * 0.03, 0.001, 0.05, 0.3)).connect(out);
    return 0.5;
  }
  if (k === 'repair') {
    ping(ctx, out, t, rand(1700, 1900), 0.05, 0.06, 'triangle');
    noise(ctx, t, 0.06, 'white').connect(filter(ctx, 'bandpass', 2400, 2)).connect(envAD(ctx, t, 0.001, 0.05, 0.2)).connect(out);
    return 0.2;
  }
  // Métal : deux plaques qui claquent, puis la résonance (plus claire pour l'or, cristalline pour le diamant).
  const f0 = k === 'diamant' ? 2400 : k === 'or' ? 1300 : 900;
  noise(ctx, t, 0.06).connect(filter(ctx, 'bandpass', 2000, 1.5)).connect(envAD(ctx, t, 0.001, 0.05, 0.45)).connect(out);
  ping(ctx, out, t + 0.004, f0 * rand(0.97, 1.03), 0.45, 0.07, 'triangle');
  ping(ctx, out, t + 0.004, f0 * 2.76 * rand(0.98, 1.02), 0.3, 0.03, 'sine');
  noise(ctx, t + 0.12, 0.05).connect(filter(ctx, 'bandpass', 2400, 1.5)).connect(envAD(ctx, t + 0.12, 0.001, 0.05, 0.35)).connect(out);
  ping(ctx, out, t + 0.124, f0 * 1.18 * rand(0.97, 1.03), 0.4, 0.05, 'triangle');
  if (k === 'diamant') for (let i = 0; i < 3; i++) ping(ctx, out, t + 0.2 + i * 0.07, rand(3500, 5200), 0.2, 0.025, 'sine');
  return 0.8;
}

// --- Ιωάννα ------------------------------------------------------------------------------------------

/**
 * Carillon d'un bloc du cadre de Ιωάννα qui s'allume : cloche de verre (partiels presque harmoniques),
 * `step` 0..11 monte la gamme (pentatonique majeure) jusqu'à la note sifflée.
 */
export function ioannaChimeSound(ctx, out, t, p = {}) {
  const scale = [0, 2, 4, 7, 9];
  const step = p.step ?? 0;
  const semi = scale[step % 5] + 12 * Math.floor(step / 5);
  const f = 523.25 * 2 ** (semi / 12);
  const tail = echo(ctx, out, t, 0.18, 0.35, 1.4);
  for (const [k, a] of [[1, 0.16], [2.01, 0.07], [3.02, 0.035], [4.2, 0.02]]) {
    const g = envAD(ctx, t, 0.003, 1.2 / Math.sqrt(k), a);
    sweepOsc(ctx, t, 'sine', f * k, f * k, 1.3).connect(g);
    g.connect(out); g.connect(tail);
  }
  noise(ctx, t, 0.05).connect(filter(ctx, 'highpass', 6000, 0.8)).connect(envAD(ctx, t, 0.001, 0.05, 0.08)).connect(out);
  return 1.5;
}

/**
 * Note sifflée : une voix montée tout en haut du registre, en glissando jusqu'au sol aigu, avec un vibrato
 * qui s'élargit, doublée à l'octave par un souffle cristallin. `duration` en secondes.
 */
export function whistleNoteSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 1.8;
  const f0 = p.from ?? 1568, f1 = p.to ?? 3136;
  const tail = echo(ctx, out, t, 0.24, 0.42, dur + 1.2);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.45);
  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(4.5, t);
  lfo.frequency.linearRampToValueAtTime(6.5, t + dur);
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, t);
  depth.gain.linearRampToValueAtTime(f1 * 0.018, t + dur);
  lfo.connect(depth).connect(o.frequency);
  const g = envASR(ctx, t, 0.12, dur * 0.7, dur * 0.3, 0.12);
  o.connect(g); g.connect(out); g.connect(tail);
  o.start(t); o.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05);
  // Souffle de la voix et harmonique.
  noise(ctx, t, dur).connect(filter(ctx, 'bandpass', f1, 6)).connect(envASR(ctx, t, 0.2, dur * 0.6, dur * 0.2, 0.05)).connect(out);
  sweepOsc(ctx, t, 'triangle', f0 * 2, f1 * 2, dur).connect(envASR(ctx, t + 0.1, 0.2, dur * 0.5, dur * 0.3, 0.02)).connect(tail);
  return dur + 1.3;
}

/** Plongée des neuf orbes dans le portail : coup sourd, éclat de verre, nappe d'accord majeur qui s'ouvre. */
export function ioannaImpactSound(ctx, out, t) {
  const tail = echo(ctx, out, t, 0.27, 0.5, 3);
  sweepOsc(ctx, t, 'sine', 90, 28, 1.6).connect(envAD(ctx, t, 0.003, 1.5, 1.2)).connect(out);
  const lp = filter(ctx, 'lowpass', 2000, 0.7);
  lp.frequency.setValueAtTime(2000, t);
  lp.frequency.exponentialRampToValueAtTime(80, t + 1.4);
  noise(ctx, t, 1.5, 'brown').connect(lp).connect(envAD(ctx, t, 0.004, 1.4, 1.1)).connect(out);
  for (const f of [3100, 4700, 6200]) noise(ctx, t, 0.4).connect(filter(ctx, 'bandpass', f, 8)).connect(envAD(ctx, t, 0.001, 0.4, 0.25)).connect(tail);
  for (const [k, a] of [[1, 0.1], [1.25, 0.08], [1.5, 0.08], [2, 0.06], [2.5, 0.04]]) {
    const g = envASR(ctx, t + 0.05, 0.5, 1.4, 1.6, a);
    sweepOsc(ctx, t, 'sawtooth', 261.6 * k, 261.6 * k, 3.6).connect(filter(ctx, 'lowpass', 2400, 0.7)).connect(g);
    g.connect(out); g.connect(tail);
  }
  return 4;
}

// --- Άβυσσος (src/render/abyssFX.js) -------------------------------------------------------------

/**
 * Rugissement du Léviathan : un chant de baleine monstrueux (deux plaintes graves qui glissent l'une
 * contre l'autre), un râle de bulles et un écho de cathédrale engloutie. `big` : celui de l'émergence.
 */
export function leviathanRoarSound(ctx, out, t, p = {}) {
  const dur = p.big ? 3.4 : 2.2;
  const tail = echo(ctx, out, t, 0.38, 0.55, dur + 2.5);
  for (const [f0, fm, f1, type, q] of [[48, 96, 38, 'sawtooth', 3], [72, 128, 55, 'square', 4], [140, 240, 110, 'triangle', 6]]) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(fm, t + dur * 0.35);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
    const env = envASR(ctx, t, dur * 0.2, dur * 0.5, dur * 0.3, 0.32);
    o.connect(filter(ctx, 'bandpass', f0 * 6, q)).connect(env);
    o.connect(filter(ctx, 'lowpass', 420, 1)).connect(env);
    env.connect(out); env.connect(tail);
  }
  const bp = filter(ctx, 'bandpass', 500, 2);
  bp.frequency.setValueAtTime(260, t);
  bp.frequency.linearRampToValueAtTime(900, t + dur * 0.4);
  bp.frequency.linearRampToValueAtTime(200, t + dur);
  noise(ctx, t, dur, 'brown').connect(bp).connect(envASR(ctx, t, 0.3, dur * 0.5, dur * 0.4, 0.5)).connect(tail);
  for (let i = 0; i < 14; i++) {
    const s = t + rand(0, dur), f = rand(300, 900);
    sweepOsc(ctx, s, 'sine', f, f * 2.2, 0.08).connect(envAD(ctx, s, 0.004, 0.07, 0.1)).connect(out);
  }
  sweepOsc(ctx, t, 'sine', 55, 22, dur).connect(envAD(ctx, t, 0.01, dur, 0.9)).connect(out);
  return dur + 2.5;
}

/** Chant d'une sirène déchue : voix pure, vibrato lent, trois notes qui descendent et se perdent dans l'écho. */
export function sirenSongSound(ctx, out, t, p = {}) {
  const base = 440 * Math.pow(2, ((p.step ?? 0) % 5) / 12);
  const tail = echo(ctx, out, t, 0.31, 0.6, 3.2);
  const notes = [1, 0.84, 0.75, 0.67];
  notes.forEach((k, i) => {
    const s = t + i * 0.42, f = base * k;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.01, s);
    o.frequency.linearRampToValueAtTime(f, s + 0.12);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2;
    const depth = ctx.createGain();
    depth.gain.value = f * 0.012;
    lfo.connect(depth).connect(o.frequency);
    o.start(s); o.stop(s + 0.6); lfo.start(s); lfo.stop(s + 0.6);
    const env = envASR(ctx, s, 0.08, 0.3, 0.2, 0.22);
    o.connect(env);
    // Souffle de voix (formant « a »).
    noise(ctx, s, 0.5).connect(filter(ctx, 'bandpass', f * 2, 12)).connect(envASR(ctx, s, 0.08, 0.25, 0.15, 0.05)).connect(env);
    env.connect(out); env.connect(tail);
  });
  return 3.6;
}

/** Cri de la sirène qui se dévoile : glissando strident qui se brise en grésillement. */
export function sirenScreamSound(ctx, out, t) {
  const o = sweepOsc(ctx, t, 'sawtooth', 900, 2400, 0.25);
  const o2 = sweepOsc(ctx, t + 0.2, 'sawtooth', 2400, 300, 0.7);
  const env = envASR(ctx, t, 0.02, 0.6, 0.3, 0.22);
  for (const [f, q] of [[1200, 4], [2600, 6]]) { o.connect(filter(ctx, 'bandpass', f, q)).connect(env); o2.connect(filter(ctx, 'bandpass', f, q)).connect(env); }
  env.connect(out);
  noise(ctx, t + 0.15, 0.8).connect(filter(ctx, 'highpass', 1800, 1)).connect(envAD(ctx, t + 0.15, 0.02, 0.7, 0.25)).connect(out);
  return 1;
}

/** Grondement des abysses : la fosse qui tremble (émergence), le colosse qui s'éveille. */
export function abyssRumbleSound(ctx, out, t, p = {}) {
  const dur = p.duration ?? 2.5;
  noise(ctx, t, dur, 'brown').connect(filter(ctx, 'lowpass', 140, 1.5)).connect(envASR(ctx, t, dur * 0.4, dur * 0.3, dur * 0.3, 0.9)).connect(out);
  sweepOsc(ctx, t, 'sine', 38, 26, dur).connect(envASR(ctx, t, dur * 0.3, dur * 0.4, dur * 0.3, 0.6)).connect(out);
  for (let i = 0; i < 10; i++) {
    const s = t + rand(0, dur), f = rand(150, 500);
    sweepOsc(ctx, s, 'sine', f, f * 1.9, 0.1).connect(envAD(ctx, s, 0.005, 0.09, 0.08)).connect(out);
  }
  return dur + 0.1;
}
