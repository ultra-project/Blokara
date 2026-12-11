// Bruitages des ouvertures (render/fenetresAnimations.js) : portes qui pivotent, claquent ou coulissent,
// rideaux tirés sur leur tringle, stores qu'on remonte ou qui retombent. Même principe que synth.js :
// recette (ctx, out, t, params) → durée, rien que des oscillateurs, du bruit filtré et des enveloppes.
import { rand, noise, filter, envAD, envASR, sweepOsc } from './synth.js';

function ping(ctx, out, t, f, decay, peak, type = 'sine') {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
  o.connect(envAD(ctx, t, 0.002, decay, peak)).connect(out);
  o.start(t); o.stop(t + decay + 0.05);
}

/**
 * Porte qui pivote : grincement des gonds (bois), souffle d'air, et pour une porte vitrée un léger
 * frémissement du verre dans sa feuillure.
 */
export function doorSwingSound(ctx, out, t, { kind = 'wood', open = true } = {}) {
  const s = t + 0.02;
  if (kind !== 'glass') {
    // Gonds : dent de scie modulée qui monte (ouverture) ou descend (fermeture).
    const f0 = kind === 'metal' ? rand(240, 300) : rand(150, 200);
    const creak = sweepOsc(ctx, s, 'sawtooth', open ? f0 : f0 * 1.5, open ? f0 * 1.6 : f0, 0.42);
    const wob = ctx.createOscillator(); wob.frequency.value = rand(22, 30);
    const wg = ctx.createGain(); wg.gain.value = 14;
    wob.connect(wg).connect(creak.frequency); wob.start(s); wob.stop(s + 0.45);
    creak.connect(filter(ctx, 'bandpass', kind === 'metal' ? 1700 : 1000, 4)).connect(envASR(ctx, s, 0.04, 0.2, 0.16, 0.07)).connect(out);
  }
  const air = filter(ctx, 'lowpass', 420, 0.7);
  air.frequency.setValueAtTime(420, s);
  air.frequency.linearRampToValueAtTime(1300, s + 0.3);
  noise(ctx, s, 0.5, 'pink').connect(air).connect(envASR(ctx, s, 0.08, 0.1, 0.25, 0.09)).connect(out);
  if (kind === 'glass') for (let i = 0; i < 3; i++) ping(ctx, out, s + 0.05 + i * rand(0.04, 0.09), rand(3200, 4800), 0.25, 0.018);
  return 0.7;
}

/** Porte qui se referme : coup sourd du vantail, déclic du pêne, la vitre qui tinte (porte vitrée). */
export function doorShutSound(ctx, out, t, { kind = 'wood', force = 2 } = {}) {
  const k = Math.min(1.25, 0.45 + force / 5);
  const low = kind === 'metal' ? 110 : kind === 'glass' ? 160 : 130;
  sweepOsc(ctx, t, 'sine', low, low * 0.4, 0.2).connect(envAD(ctx, t, 0.002, 0.18, 0.55 * k)).connect(out);
  noise(ctx, t, 0.1, 'pink').connect(filter(ctx, 'lowpass', kind === 'metal' ? 1400 : 800, 1)).connect(envAD(ctx, t, 0.001, 0.09, 0.42 * k)).connect(out);
  // Pêne qui entre dans la gâche.
  noise(ctx, t + 0.03, 0.03).connect(filter(ctx, 'highpass', 2800, 0.9)).connect(envAD(ctx, t + 0.03, 0.0008, 0.022, 0.32 * k)).connect(out);
  ping(ctx, out, t + 0.032, rand(2100, 2500), 0.06, 0.07 * k);
  if (kind === 'metal') { ping(ctx, out, t, rand(380, 420), 0.7, 0.07 * k, 'triangle'); ping(ctx, out, t, rand(950, 1020), 0.45, 0.04 * k); }
  if (kind === 'glass') {
    // Le grand verre vibre : quelques harmoniques claires qui s'éteignent lentement.
    for (const f of [rand(1250, 1350), rand(2600, 2800), rand(4100, 4400)]) ping(ctx, out, t + 0.01, f, 0.9, 0.035 * k);
  }
  return 1;
}

/**
 * Porte coulissante : roulements sur le rail (bruit grave qui file, petites irrégularités du rail), puis
 * le vantail qui rentre dans le mur.
 */
export function doorSlideSound(ctx, out, t, { kind = 'glass' } = {}) {
  const d = 0.75;
  const roll = filter(ctx, 'bandpass', kind === 'wood' ? 260 : 380, 1.4);
  noise(ctx, t, d, 'brown').connect(roll).connect(envASR(ctx, t, 0.12, 0.35, 0.28, 0.5)).connect(out);
  const hiss = filter(ctx, 'bandpass', 2200, 1.5);
  hiss.frequency.setValueAtTime(1800, t);
  hiss.frequency.linearRampToValueAtTime(2600, t + d);
  noise(ctx, t, d).connect(hiss).connect(envASR(ctx, t, 0.1, 0.4, 0.25, 0.035)).connect(out);
  // Joints du rail.
  for (let i = 0; i < 3; i++) {
    const s = t + 0.15 + i * rand(0.13, 0.2);
    noise(ctx, s, 0.02).connect(filter(ctx, 'bandpass', rand(900, 1300), 3)).connect(envAD(ctx, s, 0.001, 0.02, 0.08)).connect(out);
  }
  return d + 0.1;
}

/** Fin de course amortie d'une porte coulissante : souffle du frein, déclic feutré. */
export function doorSoftCloseSound(ctx, out, t, { open = false } = {}) {
  noise(ctx, t, 0.18, 'pink').connect(filter(ctx, 'lowpass', 700, 0.8)).connect(envAD(ctx, t, 0.03, 0.14, 0.12)).connect(out);
  const s = t + 0.12;
  noise(ctx, s, 0.025).connect(filter(ctx, 'highpass', 2000, 0.9)).connect(envAD(ctx, s, 0.001, 0.02, open ? 0.08 : 0.16)).connect(out);
  ping(ctx, out, s, rand(1500, 1700), 0.05, open ? 0.03 : 0.05);
  return 0.35;
}

/**
 * Rideau qu'on tire : froissement du tissu (bruit filtré qui ondule, plus sourd pour un velours, plus
 * soyeux pour un voilage) et anneaux qui glissent et cliquettent sur la tringle de fer.
 */
export function curtainSound(ctx, out, t, { fabric = '', size = 1 } = {}) {
  const d = 0.85;
  const heavy = /vert|rouge|violet|gris/.test(fabric), sheer = /blanc/.test(fabric);
  const cloth = filter(ctx, 'bandpass', heavy ? 900 : sheer ? 3800 : 2200, 0.9);
  const lfo = ctx.createOscillator(); lfo.frequency.value = rand(7, 11);
  const lg = ctx.createGain(); lg.gain.value = heavy ? 300 : 700;
  lfo.connect(lg).connect(cloth.frequency); lfo.start(t); lfo.stop(t + d + 0.1);
  const k = Math.min(1.3, 0.8 + size * 0.04);
  noise(ctx, t, d, heavy ? 'pink' : 'white').connect(cloth).connect(envASR(ctx, t, 0.1, 0.45, 0.3, (heavy ? 0.22 : 0.12) * k)).connect(out);
  // Anneaux sur la tringle : petits chocs métalliques rapprochés.
  const rings = 6 + Math.min(10, size * 2);
  for (let i = 0; i < rings; i++) {
    const s = t + 0.05 + (i / rings) * 0.6 + rand(-0.02, 0.02);
    ping(ctx, out, s, rand(2600, 3400), 0.05, 0.02);
    noise(ctx, s, 0.015).connect(filter(ctx, 'highpass', 4000, 0.8)).connect(envAD(ctx, s, 0.0005, 0.012, 0.05)).connect(out);
  }
  return d + 0.15;
}

/**
 * Store : on remonte (le cordon file par tirées successives, les lames s'empilent en cliquetant) ou on
 * relâche (les lames se déplient en cascade). Enrouleur : ronronnement du ressort et toile qui glisse.
 */
export function blindSound(ctx, out, t, { kind = 'venetian', open = true } = {}) {
  if (kind === 'venetian') {
    const d = open ? 1.3 : 0.9;
    if (open) for (let i = 0; i < 4; i++) {
      const s = t + i * 0.33;
      noise(ctx, s, 0.22).connect(filter(ctx, 'bandpass', rand(1800, 2400), 2)).connect(envASR(ctx, s, 0.03, 0.12, 0.08, 0.07)).connect(out); // cordon
    }
    const clicks = open ? 14 : 18;
    for (let i = 0; i < clicks; i++) {
      const s = t + (open ? (i / clicks) * 1.25 : Math.sqrt(i / clicks) * 0.7) + rand(0, 0.02);
      noise(ctx, s, 0.012).connect(filter(ctx, 'bandpass', rand(3000, 4500), 4)).connect(envAD(ctx, s, 0.0005, 0.01, 0.07)).connect(out);
      ping(ctx, out, s, rand(5000, 6200), 0.03, 0.012);
    }
    return d;
  }
  const d = 1.05;
  const whirr = sweepOsc(ctx, t, 'sawtooth', open ? 70 : 110, open ? 120 : 60, d);
  whirr.connect(filter(ctx, 'lowpass', 600, 1)).connect(envASR(ctx, t, 0.08, 0.6, 0.3, 0.05)).connect(out);
  noise(ctx, t, d, 'pink').connect(filter(ctx, 'bandpass', 1500, 0.8)).connect(envASR(ctx, t, 0.1, 0.55, 0.3, 0.07)).connect(out);
  return d + 0.1;
}

/** Barre de charge du store vénitien qui touche l'appui : choc léger d'alu, lames qui s'entrechoquent. */
export function blindLandSound(ctx, out, t) {
  noise(ctx, t, 0.05).connect(filter(ctx, 'bandpass', 1800, 2)).connect(envAD(ctx, t, 0.001, 0.05, 0.18)).connect(out);
  ping(ctx, out, t, rand(1100, 1300), 0.18, 0.05, 'triangle');
  for (let i = 0; i < 4; i++) { const s = t + 0.03 + i * 0.03; ping(ctx, out, s, rand(4200, 5200), 0.03, 0.02); }
  return 0.3;
}

/** Fleur plantée dans une jardinière : terreau qu'on tasse. */
export function plantSound(ctx, out, t) {
  for (let i = 0; i < 3; i++) {
    const s = t + i * 0.07;
    noise(ctx, s, 0.06, 'brown').connect(filter(ctx, 'lowpass', 900, 0.8)).connect(envAD(ctx, s, 0.003, 0.05, 0.3)).connect(out);
  }
  return 0.3;
}
