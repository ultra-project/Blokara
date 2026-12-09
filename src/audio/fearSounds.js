// Sons de la peur (gameplay/frissons.js) : cri du screamer, crissement quand un monstre repère le joueur,
// pas et souffle dans son dos, griffes sur la pierre, hurlement lointain. Tout est synthétisé, comme synth.js.
import { rand, noise, filter, envAD, envASR, sweepOsc } from './synth.js';

const curves = new WeakMap();

/** Saturation douce partagée : rend les voix rauques et les cris déchirés. */
function distortion(ctx, amount = 40) {
  let byCtx = curves.get(ctx);
  if (!byCtx) { byCtx = {}; curves.set(ctx, byCtx); }
  if (!byCtx[amount]) {
    const n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
    }
    byCtx[amount] = curve;
  }
  const ws = ctx.createWaveShaper();
  ws.curve = byCtx[amount];
  ws.oversample = '2x';
  return ws;
}

/**
 * Voix hurlante : quelques dents de scie désaccordées passées dans des formants « aah », avec un trémolo nerveux.
 * `curve` : [[instant relatif, fréquence]…] ; renvoie le nœud de sortie (déjà enveloppé).
 */
function screamVoice(ctx, t, dur, curve, { voices = 4, detune = 0.035, wobble = 13, depth = 0.06, gain = 0.5, formants = [[820, 5, 1], [1250, 6, 0.8], [2750, 7, 0.45]] } = {}) {
  const sum = ctx.createGain();
  sum.gain.value = 1 / voices;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = wobble;
  lfo.start(t);
  lfo.stop(t + dur + 0.05);
  for (let v = 0; v < voices; v++) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const k = 1 + (v - (voices - 1) / 2) * detune + rand(-0.008, 0.008);
    o.frequency.setValueAtTime(curve[0][1] * k, t);
    for (const [at, f] of curve.slice(1)) o.frequency.exponentialRampToValueAtTime(f * k, t + at * dur);
    const lg = ctx.createGain();
    lg.gain.value = curve[0][1] * depth * k;
    lfo.connect(lg).connect(o.frequency);
    o.start(t);
    o.stop(t + dur + 0.05);
    o.connect(sum);
  }
  const shaped = sum.connect(distortion(ctx, 30));
  const mixOut = ctx.createGain();
  for (const [f, q, g] of formants) {
    const bp = filter(ctx, 'bandpass', f, q);
    const gg = ctx.createGain();
    gg.gain.value = g;
    shaped.connect(bp).connect(gg).connect(mixOut);
  }
  const env = envASR(ctx, t, 0.025, dur * 0.62, dur * 0.36, gain);
  return mixOut.connect(env);
}

/** Écho sombre (le cri résonne dans la grotte). */
function echo(ctx, out, time, feedback) {
  const d = ctx.createDelay(1);
  d.delayTime.value = time;
  const fb = ctx.createGain();
  fb.gain.value = feedback;
  const lp = filter(ctx, 'lowpass', 1800, 0.6);
  d.connect(lp).connect(fb).connect(d);
  lp.connect(out);
  return d;
}

/**
 * Cri du screamer : choc grave, hurlement déchiré qui monte d'un coup puis vibre, crissement aigu et
 * cordes dissonantes. `p.pitch` : timbre propre à l'espèce (squelette plus aigu, zombie plus grave).
 */
export function screamSound(ctx, out, t, p = {}) {
  const k = p.pitch ?? 1, dur = 1.35;
  // Choc : la porte qui claque dans la poitrine.
  sweepOsc(ctx, t, 'sine', 120, 28, 0.7).connect(envAD(ctx, t, 0.002, 0.7, 1.3)).connect(out);
  noise(ctx, t, 0.25, 'brown').connect(filter(ctx, 'lowpass', 420, 0.8)).connect(envAD(ctx, t, 0.002, 0.22, 1.1)).connect(out);
  noise(ctx, t, 0.08).connect(filter(ctx, 'bandpass', 1600, 0.7)).connect(envAD(ctx, t, 0.001, 0.07, 0.6)).connect(out);
  // Hurlement : deux voix, l'une une quinte au-dessus, qui grimpent puis retombent en tremblant.
  const tail = echo(ctx, out, 0.19, 0.32);
  for (const [mul, g] of [[1, 0.75], [1.49, 0.42]]) {
    const v = screamVoice(ctx, t + 0.015, dur, [[0, 230 * k * mul], [0.09, 640 * k * mul], [0.55, 560 * k * mul], [1, 300 * k * mul]],
      { gain: g, wobble: rand(11, 16), depth: 0.07 });
    v.connect(out);
    v.connect(tail);
  }
  // Crissement : bruit aigu très résonant dont la note tremble avec le cri.
  const screech = filter(ctx, 'bandpass', 3200 * k, 9);
  screech.frequency.setValueAtTime(2400 * k, t);
  screech.frequency.exponentialRampToValueAtTime(4200 * k, t + 0.12);
  screech.frequency.exponentialRampToValueAtTime(2600 * k, t + dur);
  noise(ctx, t, dur + 0.05).connect(screech).connect(envASR(ctx, t, 0.02, dur * 0.5, dur * 0.45, 0.55)).connect(out);
  // Cordes : grappe de demi-tons, coups d'archet frottés.
  for (const f of [587, 622, 659, 698]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * k, t);
    o.frequency.linearRampToValueAtTime(f * k * 1.06, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
    o.connect(filter(ctx, 'highpass', 900, 0.7)).connect(envASR(ctx, t, 0.01, 0.35, dur * 0.6, 0.06)).connect(out);
  }
  return dur + 1.2; // l'écho traîne
}

/**
 * Crissement d'alerte : un monstre vient de repérer le joueur dans le noir. Archets dissonants qui glissent
 * vers l'aigu, souffle rauque et coup sourd.
 */
export function stingerSound(ctx, out, t, p = {}) {
  const k = p.pitch ?? 1, dur = rand(1.1, 1.5);
  sweepOsc(ctx, t, 'sine', 70, 34, 0.9).connect(envAD(ctx, t, 0.004, 0.9, 0.8)).connect(out);
  for (const f of [466, 494, 698 * 1.02]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * k, t);
    o.frequency.exponentialRampToValueAtTime(f * k * rand(1.25, 1.45), t + dur);
    const vib = ctx.createOscillator();
    vib.frequency.value = rand(6, 9);
    const vg = ctx.createGain();
    vg.gain.value = f * 0.012;
    vib.connect(vg).connect(o.frequency);
    vib.start(t); vib.stop(t + dur + 0.05);
    o.start(t); o.stop(t + dur + 0.05);
    o.connect(filter(ctx, 'bandpass', 1800, 1.2)).connect(envASR(ctx, t, 0.015, dur * 0.25, dur * 0.7, 0.16)).connect(out);
  }
  const hiss = filter(ctx, 'bandpass', 900, 1.5);
  noise(ctx, t + 0.05, 0.9).connect(distortion(ctx, 20)).connect(hiss).connect(envASR(ctx, t + 0.05, 0.25, 0.2, 0.45, 0.22)).connect(out);
  return dur + 0.06;
}

/** Hurlement lointain, étouffé, qui résonne : quelque chose souffre (ou chasse) quelque part. */
export function distantScreamSound(ctx, out, t) {
  const dur = rand(1.4, 2.2), f = rand(330, 460);
  const muffled = filter(ctx, 'lowpass', 1100, 0.7);
  const tail = echo(ctx, out, rand(0.28, 0.42), 0.45);
  const v = screamVoice(ctx, t, dur, [[0, f], [0.15, f * 1.5], [0.6, f * 1.35], [1, f * 0.7]], { gain: 0.5, voices: 3, wobble: rand(5, 8), depth: 0.04 });
  v.connect(muffled);
  muffled.connect(out);
  muffled.connect(tail);
  return dur + 2;
}

/** Pas lents et lourds, juste derrière : trois ou quatre traînées dans la poussière. */
export function creepStepsSound(ctx, out, t) {
  const count = 3 + Math.floor(Math.random() * 2);
  let time = t;
  for (let i = 0; i < count; i++) {
    noise(ctx, time, 0.12, 'brown').connect(filter(ctx, 'lowpass', 380, 0.9)).connect(envAD(ctx, time, 0.006, 0.1, 1.1)).connect(out);
    noise(ctx, time + 0.02, 0.2).connect(filter(ctx, 'bandpass', 1500, 0.9)).connect(envASR(ctx, time + 0.02, 0.04, 0.03, 0.12, 0.12)).connect(out);
    time += rand(0.55, 0.8);
  }
  return time - t + 0.2;
}

/** Souffle rauque tout près : deux inspirations sifflantes et deux expirations gutturales. */
export function breathSound(ctx, out, t) {
  let time = t;
  for (let i = 0; i < 2; i++) {
    const inhale = rand(0.7, 0.95), exhale = rand(0.8, 1.1);
    const bi = filter(ctx, 'bandpass', 1400, 1.4);
    bi.frequency.setValueAtTime(1100, time);
    bi.frequency.linearRampToValueAtTime(1700, time + inhale);
    noise(ctx, time, inhale).connect(bi).connect(envASR(ctx, time, inhale * 0.7, 0, inhale * 0.3, 0.3)).connect(out);
    const te = time + inhale + 0.08;
    const be = filter(ctx, 'bandpass', 520, 1.8);
    noise(ctx, te, exhale, 'brown', 1.6).connect(distortion(ctx, 25)).connect(be).connect(envASR(ctx, te, 0.08, exhale * 0.3, exhale * 0.6, 0.6)).connect(out);
    sweepOsc(ctx, te, 'sawtooth', 78, 62, exhale).connect(filter(ctx, 'lowpass', 400, 1)).connect(envASR(ctx, te, 0.1, exhale * 0.3, exhale * 0.5, 0.12)).connect(out);
    time = te + exhale + rand(0.15, 0.35);
  }
  return time - t;
}

/** Griffes sur la pierre : raclements secs et aigus, en saccades. */
export function scratchSound(ctx, out, t) {
  const count = 3 + Math.floor(Math.random() * 3);
  let time = t;
  for (let i = 0; i < count; i++) {
    const d = rand(0.12, 0.3);
    const bp = filter(ctx, 'bandpass', rand(2200, 3600), 4);
    bp.frequency.linearRampToValueAtTime(rand(1500, 2400), time + d);
    noise(ctx, time, d + 0.02).connect(bp).connect(envASR(ctx, time, 0.01, d * 0.6, d * 0.4, 0.5)).connect(out);
    time += d + rand(0.05, 0.25);
  }
  return time - t + 0.05;
}

/** Cœur du joueur : grave, sourd, double. `p.strength` 0..1 ; plus fort et plus sec quand la peur monte. */
export function fearHeartSound(ctx, out, t, p = {}) {
  const k = 0.45 + (p.strength ?? 0.5) * 0.75;
  for (const [dt, a] of [[0, 1], [0.17, 0.75]]) {
    sweepOsc(ctx, t + dt, 'sine', 62, 34, 0.2).connect(envAD(ctx, t + dt, 0.005, 0.18, 1.0 * a * k)).connect(out);
    noise(ctx, t + dt, 0.09, 'brown').connect(filter(ctx, 'lowpass', 140, 0.7)).connect(envAD(ctx, t + dt, 0.004, 0.08, 0.7 * a * k)).connect(out);
  }
  return 0.45;
}
