// Musique générative : des morceaux calmes de 1 à 3 minutes, composés au moment de les jouer
// (jamais deux fois le même), séparés par 2 à 6 minutes de silence.
//
// Trois ambiances :
//   jour   — pentatonique majeure, piano clair sur nappe douce ;
//   nuit   — pentatonique mineure, plus lent, plus grave, quelques notes de cloche ;
//   grotte — très lent et clairsemé, bourdon grave, notes isolées.
//
// La composition (composePiece) est une fonction pure : une liste de notes datées, tirée d'une
// graine. Le rendu (scheduleEvent) fabrique chaque note avec des oscillateurs : aucun fichier
// audio, aucune mélodie existante — seulement des marches aléatoires sur une gamme.
// Exception : un disque enregistré (`disc.src` dans items.json) joue son fichier (playTrack).
import { wave } from './synth.js';

/** Générateur pseudo-aléatoire à graine (mulberry32). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const midiToFreq = (m) => 440 * 2 ** ((m - 69) / 12);

/**
 * Ambiances. `roots` : toniques possibles (MIDI) ; `prog` : suites d'accords, en demi-tons par
 * rapport à la tonique ; `register` : étendue de la mélodie ; `density` : part des mesures jouées.
 */
export const MOODS = {
  jour: {
    scale: [0, 2, 4, 7, 9], roots: [48, 50, 53, 55, 46, 51], bpm: [58, 70],
    prog: [[0, 5, -3, 7], [0, -3, 5, 0], [5, 0, 7, -3], [0, 7, -3, 5]],
    register: [62, 86], density: 0.72, sparkle: 0.12, bass: 0.6, drone: false,
  },
  nuit: {
    scale: [0, 3, 5, 7, 10], roots: [45, 47, 50, 52, 43], bpm: [46, 56],
    prog: [[0, -4, 3, -2], [0, 3, -4, -2], [0, -2, -4, 0]],
    register: [57, 81], density: 0.5, sparkle: 0.4, bass: 0.45, drone: false,
  },
  grotte: {
    scale: [0, 3, 5, 7, 10], roots: [38, 40, 41, 43, 36], bpm: [38, 46],
    prog: [[0, 0, -2, 0], [0, 3, 0, -2], [0, -4, 0, 0]],
    register: [53, 77], density: 0.3, sparkle: 0.22, bass: 0.25, drone: true,
  },
  // Ambiances réservées aux disques de musique.
  vif: {
    scale: [0, 2, 4, 5, 7, 9, 11], roots: [50, 52, 55, 57], bpm: [84, 104],
    prog: [[0, 5, 7, 0], [0, -3, 5, 7], [0, 7, -3, 5]],
    register: [64, 88], density: 0.9, sparkle: 0.2, bass: 0.75, drone: false,
  },
  songe: {
    scale: [0, 2, 4, 7, 9], roots: [44, 46, 49, 51], bpm: [50, 60],
    prog: [[0, -3, 5, 0], [0, 5, -3, 7], [0, 7, 5, -3]],
    register: [60, 84], density: 0.55, sparkle: 0.5, bass: 0.4, drone: true,
  },
};

const CHORD_BEATS = 8;
const STEPS = [-2, -1, -1, -1, 1, 1, 1, 2, 0, 3, -3];
const LENGTHS = [1, 1, 1, 2, 2, 0.5, 0.5, 1.5, 3];

/** Toutes les notes de la gamme (toutes octaves) entre deux hauteurs MIDI. */
export function scaleLadder(root, scale, lo, hi) {
  const notes = [];
  for (let n = lo; n <= hi; n++) if (scale.includes((((n - root) % 12) + 12) % 12)) notes.push(n);
  return notes;
}

function nearestIndex(ladder, midi) {
  let best = 0;
  for (let i = 1; i < ladder.length; i++) if (Math.abs(ladder[i] - midi) < Math.abs(ladder[best] - midi)) best = i;
  return best;
}

/**
 * Compose un morceau.
 * @param mood 'jour' | 'nuit' | 'grotte'
 * @param seed graine (même graine = même morceau)
 * @param o    { minDuration, maxDuration } en secondes (1 à 3 minutes par défaut)
 * @returns { mood, seed, root, bpm, duration, events: [{ t, inst, midi | notes, dur, vel }] }
 *          inst : 'piano', 'cloche', 'nappe' (accord tenu, `notes`), 'bourdon'
 */
export function composePiece(mood, seed, { minDuration = 60, maxDuration = 180 } = {}) {
  const m = MOODS[mood] ?? MOODS.jour;
  const rng = seededRandom(seed);
  const pickR = (list) => list[Math.floor(rng() * list.length)];
  const range = (a, b) => a + rng() * (b - a);

  const root = pickR(m.roots);
  const bpm = Math.round(range(m.bpm[0], m.bpm[1]));
  const beat = 60 / bpm;
  const chordDur = CHORD_BEATS * beat;
  const prog = pickR(m.prog);
  const target = range(minDuration, maxDuration);
  const tail = 7; // les dernières notes et la réverbération s'éteignent
  const nChords = Math.max(3, Math.round((target - tail) / chordDur));
  const ladder = scaleLadder(root, m.scale, m.register[0], m.register[1]);
  const high = scaleLadder(root, m.scale, m.register[1] - 5, m.register[1] + 12);
  const key = scaleLadder(root, m.scale, 24, 108);
  const events = [];

  const makeMotif = () => {
    const n = 3 + Math.floor(rng() * 4);
    const notes = [];
    for (let i = 0; i < n; i++) notes.push({ step: i === 0 ? 0 : pickR(STEPS), len: pickR(LENGTHS) });
    return notes;
  };
  const motifs = [makeMotif(), makeMotif()];

  for (let c = 0; c < nChords; c++) {
    const t0 = c * chordDur;
    const last = c === nChords - 1;
    const chordRoot = root + (c === 0 || last ? 0 : prog[c % prog.length]);
    let bass = chordRoot - 12;
    while (bass < 33) bass += 12;
    while (bass > 47) bass -= 12;

    // Nappe : fondamentale, quinte, et deux notes de la gamme autour de la dixième.
    const notes = [bass, bass + 7, key[nearestIndex(key, bass + 16)], key[nearestIndex(key, bass + 21)]];
    events.push({ t: t0, inst: 'nappe', notes: [...new Set(notes)], dur: chordDur * (last ? 1.4 : 1.12), vel: 0.5 });
    if (m.drone && c % 2 === 0) events.push({ t: t0, inst: 'bourdon', midi: root - (root > 40 ? 12 : 0), dur: chordDur * 2.1, vel: 0.5 });

    if (c === 0) { // introduction : la nappe seule, puis une note
      events.push({ t: t0 + 5 * beat, inst: 'piano', midi: ladder[nearestIndex(ladder, root + 24)], dur: 3 * beat, vel: 0.4 });
      continue;
    }
    if (last) { // fin : la tonique égrenée, de plus en plus haut
      const top = nearestIndex(ladder, root + 24);
      [[0, bass + 12, 0.5], [1.5, bass + 19, 0.42], [3, ladder[top], 0.4], [5, ladder[Math.min(ladder.length - 1, top + 2)], 0.3]]
        .forEach(([b, midi, vel]) => events.push({ t: t0 + b * beat * 1.1, inst: 'piano', midi, dur: 6 * beat, vel }));
      continue;
    }

    // La densité respire : plus fournie au milieu du morceau.
    const u = c / (nChords - 1);
    const density = m.density * (0.75 + 0.5 * Math.sin(Math.PI * u));
    if (rng() < density) {
      // Phrase : un des deux motifs, transposé, parfois renversé ou raccourci.
      let motif = motifs[c % 4 < 2 ? 0 : 1].slice();
      if (rng() < 0.2) motif.reverse();
      if (motif.length > 3 && rng() < 0.25) motif.pop();
      let index = nearestIndex(ladder, chordRoot + 24) + Math.floor(range(-1, 3));
      let b = pickR([0, 0, 0.5, 1, 2]);
      for (let i = 0; i < motif.length && b < CHORD_BEATS - 0.5; i++) {
        index = Math.min(ladder.length - 1, Math.max(0, index + (i === 0 ? 0 : motif[i].step)));
        const len = i === motif.length - 1 ? Math.max(2, motif[i].len) : motif[i].len;
        const arch = 0.75 + 0.25 * Math.sin((Math.PI * (i + 0.5)) / motif.length);
        events.push({
          t: t0 + b * beat + range(-0.012, 0.012), inst: 'piano', midi: ladder[index],
          dur: Math.max(1.5, len * 1.5) * beat, vel: range(0.5, 0.72) * arch,
        });
        b += len;
      }
      if (rng() < m.bass) events.push({ t: t0 + range(0, 0.02), inst: 'piano', midi: bass + 12, dur: 4 * beat, vel: 0.38 });
      if (rng() < m.bass * 0.6) events.push({ t: t0 + 4 * beat, inst: 'piano', midi: bass + 19, dur: 3 * beat, vel: 0.3 });
    } else if (rng() < 0.4) { // mesure de repos : une seule note, en écho de la phrase précédente
      events.push({ t: t0 + pickR([1, 2, 3]) * beat, inst: 'piano', midi: ladder[nearestIndex(ladder, chordRoot + 19)], dur: 4 * beat, vel: 0.36 });
    }
    if (rng() < m.sparkle) { // quelques notes de cloche, très haut
      const n = 1 + Math.floor(rng() * 3);
      let b = range(2, 5);
      for (let i = 0; i < n; i++) {
        events.push({ t: t0 + b * beat, inst: 'cloche', midi: pickR(high), dur: 3 * beat, vel: range(0.2, 0.34) });
        b += pickR([0.5, 1, 1.5]);
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  return { mood: MOODS[mood] ? mood : 'jour', seed, root, bpm, duration: nChords * chordDur + tail, events };
}

// --- Instruments ---------------------------------------------------------------------------------

const PIANO_HARMONICS = [1, 0.5, 0.28, 0.14, 0.08, 0.04, 0.025, 0.012];
const PAD_HARMONICS = [1, 0.32, 0.12, 0.05, 0.02];

/** Note de piano doux : deux oscillateurs à peine désaccordés, filtre qui se referme, longue décroissance. */
function piano(ctx, out, t, midi, vel, dur) {
  const f = midiToFreq(midi);
  const decay = Math.min(2.2, Math.max(0.45, 1.5 * Math.sqrt(262 / f))); // les graves résonnent plus longtemps
  const length = Math.min(7, Math.max(dur, decay * 3));
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.4;
  lp.frequency.setValueAtTime(Math.min(9000, f * (3 + 6 * vel)), t);
  lp.frequency.setTargetAtTime(Math.min(4000, f * 2), t + 0.01, 0.25);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.2, t + 0.007);
  g.gain.setTargetAtTime(0, t + 0.007, decay);
  g.gain.setTargetAtTime(0, t + length - 0.4, 0.1);
  for (const cents of [-3, 4]) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(wave(ctx, 'piano', PIANO_HARMONICS));
    o.frequency.value = f;
    o.detune.value = cents;
    o.start(t);
    o.stop(t + length);
    o.connect(lp);
  }
  lp.connect(g).connect(out);
  return length;
}

/** Cloche : fondamentale pure et deux partiels inharmoniques discrets. */
function bell(ctx, out, t, midi, vel) {
  const f = midiToFreq(midi);
  const length = 4;
  [[1, 1, 1.0], [2.76, 0.16, 0.5], [5.4, 0.05, 0.25]].forEach(([ratio, level, decay]) => {
    const o = ctx.createOscillator();
    o.frequency.value = f * ratio;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel * 0.16 * level, t + 0.004);
    g.gain.setTargetAtTime(0, t + 0.004, decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + length);
  });
  return length;
}

/** Nappe : accord tenu qui entre et sort très lentement. */
function pad(ctx, out, t, notes, vel, dur) {
  const attack = Math.min(3.5, dur * 0.4), release = Math.min(4.5, dur * 0.45);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.075, t + attack);
  g.gain.setValueAtTime(vel * 0.075, t + dur - release);
  g.gain.linearRampToValueAtTime(0, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1500;
  lp.Q.value = 0.3;
  notes.forEach((midi, i) => {
    for (const cents of [-6, 7]) {
      const o = ctx.createOscillator();
      o.setPeriodicWave(wave(ctx, 'nappe', PAD_HARMONICS));
      o.frequency.value = midiToFreq(midi);
      o.detune.value = cents + i;
      o.start(t);
      o.stop(t + dur + 0.05);
      o.connect(lp);
    }
  });
  lp.connect(g).connect(out);
  return dur + 0.05;
}

/** Bourdon : note très grave et immobile sous la grotte. */
function drone(ctx, out, t, midi, vel, dur) {
  const f = midiToFreq(midi);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.22, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(0, t + dur);
  [[1, 1, 'sine'], [2, 0.22, 'triangle'], [1.498, 0.1, 'sine']].forEach(([ratio, level, type]) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f * ratio;
    const og = ctx.createGain();
    og.gain.value = level;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
  g.connect(out);
  return dur + 0.05;
}

/** Joue un événement de composePiece à l'instant `t` ; retourne sa durée sonore. */
export function scheduleEvent(ctx, out, t, e) {
  if (e.inst === 'nappe') return pad(ctx, out, t, e.notes, e.vel, e.dur);
  if (e.inst === 'bourdon') return drone(ctx, out, t, e.midi, e.vel, e.dur);
  if (e.inst === 'cloche') return bell(ctx, out, t, e.midi, e.vel);
  return piano(ctx, out, t, e.midi, e.vel, e.dur);
}

/**
 * Bus de la musique : signal direct + réverbération à convolution (réponse impulsionnelle
 * synthétique : bruit qui décroît et s'assombrit). Retourne { input, output }.
 */
export function createMusicBus(ctx, { reverbSeconds = 2.6, wet = 0.55 } = {}) {
  const input = ctx.createGain();
  const output = ctx.createGain();
  const length = Math.floor(ctx.sampleRate * reverbSeconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < length; i++) {
      const u = i / length;
      const k = 0.55 - 0.45 * u; // le passe-bas se referme au fil de la queue
      low += k * ((Math.random() * 2 - 1) - low);
      data[i] = low * Math.exp(-5.5 * u) * (i < 400 ? i / 400 : 1);
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  const wetGain = ctx.createGain();
  wetGain.gain.value = wet;
  input.connect(output);
  input.connect(convolver).connect(wetGain).connect(output);
  return { input, output };
}

// --- Chef d'orchestre ----------------------------------------------------------------------------

/** Silence entre deux morceaux, en secondes (comme dans Minecraft : la musique est rare). */
export const SILENCE = [120, 360];
const FIRST_DELAY = [15, 45];
const LOOKAHEAD = 1.5; // s : les notes sont programmées un peu à l'avance
/** Distance (en blocs) à laquelle un disque enregistré s'éteint tout à fait. */
export const TRACK_HEARING = 48;

function setPannerPosition(p, x, y, z) {
  if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z);
}

export class MusicDirector {
  /** @param engine AudioEngine */
  constructor(engine, { random = Math.random } = {}) {
    this.engine = engine;
    this.random = random;
    this.state = 'silence'; // 'silence' | 'morceau' | 'disque' (fichier audio d'un disque)
    this.track = null;
    this.wait = FIRST_DELAY[0] + random() * (FIRST_DELAY[1] - FIRST_DELAY[0]);
    this.piece = null;
    this.cursor = 0;      // prochain événement à programmer
    this.startTime = 0;   // instant (horloge audio) du début du morceau
    this.bus = null;
    this.played = 0;
    this.scheduled = 0;
    // Le bus (réverbération : ~20-40 ms de calcul bloquant) est préparé dès le démarrage du
    // contexte, pendant le premier clic, plutôt qu'au lancement d'un morceau en plein jeu.
    engine.onStart?.(() => this.ensureBus());
  }

  ensureBus() {
    if (this.bus || !this.engine.ctx) return;
    this.bus = createMusicBus(this.engine.ctx);
    this.bus.output.connect(this.engine.bus('musique'));
  }

  /** Ambiance à jouer selon le contexte : sous terre > nuit > jour. */
  static moodFor({ underground, daylight }) {
    if (underground) return 'grotte';
    return daylight < 0.35 ? 'nuit' : 'jour';
  }

  /** Lance un morceau tout de suite (débogage, ou choix d'un écran d'options). */
  play(mood = 'jour', seed = Math.floor(this.random() * 2 ** 31)) {
    if (!this.engine.running) return null;
    const ctx = this.engine.ctx;
    this.stop(0.5);
    this.ensureBus();
    // Chaque morceau a son propre gain : stop() peut ainsi le faire taire en fondu.
    this.pieceGain = ctx.createGain();
    this.pieceGain.connect(this.bus.input);
    this.piece = composePiece(mood, seed);
    this.cursor = 0;
    this.startTime = ctx.currentTime + 0.2;
    this.state = 'morceau';
    this.played++;
    return this.piece;
  }

  /**
   * Joue un vrai fichier audio (disque enregistré) depuis le tourne-disque en (x, y, z).
   * Le fichier est lu en flux par un <audio> : rien n'est téléchargé avant la première écoute, et
   * rien n'est décodé d'un bloc (le jeu ne gèle pas). Le son passe par un analyseur (pour les effets
   * visuels, voir spectrum()) puis par un panoramique : on l'entend depuis le tourne-disque.
   */
  playTrack(url, pos = null) {
    if (!this.engine.running) return false;
    const ctx = this.engine.ctx;
    this.stop(0.5);
    const t = this.ensureTrack();
    if (!t) return false;
    if (t.url !== url) { t.el.src = url; t.url = url; } else t.el.currentTime = 0;
    if (pos) setPannerPosition(t.panner, pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
    t.gain.gain.cancelScheduledValues(ctx.currentTime);
    t.gain.gain.setValueAtTime(0, ctx.currentTime);
    t.gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.4);
    clearTimeout(t.pauseTimer);
    t.el.play().catch((err) => {
      if (err?.name === 'AbortError') return; // un autre play()/pause() a pris la main
      console.warn('Disque illisible', url, err);
      if (this.track === t && this.state === 'disque') this.endTrack();
    });
    this.state = 'disque';
    this.played++;
    return true;
  }

  /** Lecteur du disque enregistré : <audio> → analyseur → panoramique → gain → bus de la musique. */
  ensureTrack() {
    if (this.track) return this.track;
    const Audio = globalThis.Audio;
    const ctx = this.engine.ctx;
    if (!Audio || !ctx?.createMediaElementSource) return null;
    const el = new Audio();
    el.preload = 'auto';
    const source = ctx.createMediaElementSource(el);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.55;
    const panner = ctx.createPanner();
    panner.panningModel = 'equalpower';
    panner.distanceModel = 'linear';
    panner.refDistance = 4;
    panner.maxDistance = TRACK_HEARING;
    panner.rolloffFactor = 1;
    const gain = ctx.createGain();
    source.connect(analyser).connect(panner).connect(gain).connect(this.engine.bus('musique'));
    this.track = { el, analyser, panner, gain, url: null, data: new Uint8Array(analyser.frequencyBinCount), pauseTimer: 0 };
    return this.track;
  }

  /** Spectre du disque qui joue (octets 0..255, graves d'abord), ou null. */
  spectrum() {
    if (this.state !== 'disque' || !this.track) return null;
    this.track.analyser.getByteFrequencyData(this.track.data);
    return this.track.data;
  }

  /** Onglet caché : le contexte est suspendu, mais un <audio> continuerait d'avancer en silence. */
  pauseTrack(paused) {
    if (this.state !== 'disque' || !this.track) return;
    if (paused) this.track.el.pause();
    else this.track.el.play().catch(() => {});
  }

  endTrack() {
    this.state = 'silence';
    this.wait = SILENCE[0] + this.random() * (SILENCE[1] - SILENCE[0]);
  }

  /** Arrête le morceau en cours par un fondu de `fade` secondes. */
  stop(fade = 2) {
    if (this.state === 'disque') {
      const t = this.track, ctx = this.engine.ctx;
      t.gain.gain.cancelScheduledValues(ctx.currentTime);
      t.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
      clearTimeout(t.pauseTimer);
      t.pauseTimer = setTimeout(() => t.el.pause(), fade * 1000 + 200);
      this.endTrack();
      return;
    }
    if (this.state !== 'morceau') return;
    const ctx = this.engine.ctx;
    const g = this.pieceGain;
    g.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
    setTimeout(() => g.disconnect(), fade * 1000 + 8000);
    this.pieceGain = null;
    this.piece = null;
    this.state = 'silence';
    this.wait = SILENCE[0] + this.random() * (SILENCE[1] - SILENCE[0]);
  }

  /**
   * @param dt  secondes
   * @param env { underground, daylight }
   */
  update(dt, env) {
    if (!this.engine.running) return;
    const now = this.engine.ctx.currentTime;
    if (this.state === 'disque') {
      if (this.track.el.ended || this.track.el.error) this.endTrack();
      return;
    }
    if (this.state === 'silence') {
      this.wait -= dt;
      // Volume de musique à zéro : on ne compose rien, on réessaiera plus tard.
      if (this.wait <= 0) {
        if (this.engine.getVolume('musique') > 0 && this.engine.getVolume('general') > 0) this.play(MusicDirector.moodFor(env));
        else this.wait = 30;
      }
      return;
    }
    const piece = this.piece;
    const horizon = now - this.startTime + LOOKAHEAD;
    while (this.cursor < piece.events.length && piece.events[this.cursor].t <= horizon) {
      const e = piece.events[this.cursor++];
      const t = this.startTime + e.t;
      if (t < now - 0.3) continue; // image très en retard (onglet en arrière-plan) : note sautée
      scheduleEvent(this.engine.ctx, this.pieceGain, Math.max(t, now), e);
      this.scheduled++;
    }
    if (now - this.startTime >= piece.duration) {
      const g = this.pieceGain;
      setTimeout(() => g.disconnect(), 6000); // la queue de réverbération finit de sonner
      this.pieceGain = null;
      this.piece = null;
      this.state = 'silence';
      this.wait = SILENCE[0] + this.random() * (SILENCE[1] - SILENCE[0]);
    }
  }
}
