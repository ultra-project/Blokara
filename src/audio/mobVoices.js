// Cris des créatures, synthétisés : une source riche en harmoniques (dent de scie) passe dans
// des filtres « formants » comme une voix, avec un contour de hauteur, du vibrato, de la
// rugosité et un peu de souffle. Chaque espèce a sa recette ; les espèces inconnues reçoivent
// une voix par défaut dont la hauteur dépend de leur nom (stable d'un cri à l'autre).
import { rand, noise, filter, envAD, envASR } from './synth.js';

/**
 * Une syllabe vocale.
 * v : { f: [f0, f1, …] contour de hauteur réparti sur la durée, dur, formants: [[freq, Q, niveau]],
 *       vibrato: [Hz, profondeur en Hz], rough: [Hz, profondeur 0..1], breath, attack, release, gain, wave }
 */
function vocal(ctx, out, t, v) {
  const dur = v.dur;
  const attack = Math.min(v.attack ?? 0.03, dur * 0.4);
  const release = Math.min(v.release ?? dur * 0.4, dur - attack);
  const o = ctx.createOscillator();
  o.type = v.wave ?? 'sawtooth';
  const n = v.f.length;
  o.frequency.setValueAtTime(v.f[0], t);
  for (let i = 1; i < n; i++) o.frequency.linearRampToValueAtTime(v.f[i], t + (dur * i) / (n - 1));
  o.start(t);
  o.stop(t + dur + 0.03);
  if (v.vibrato) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = v.vibrato[0];
    const depth = ctx.createGain();
    depth.gain.value = v.vibrato[1];
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t); lfo.stop(t + dur + 0.03);
  }
  const body = envASR(ctx, t, attack, Math.max(0, dur - attack - release), release, v.gain ?? 0.5);
  let source = o;
  if (v.rough) { // modulation d'amplitude rapide : grognement, râle
    const am = ctx.createGain();
    am.gain.value = 1 - v.rough[1] / 2;
    const lfo = ctx.createOscillator();
    lfo.type = 'triangle';
    lfo.frequency.value = v.rough[0];
    const depth = ctx.createGain();
    depth.gain.value = v.rough[1] / 2;
    lfo.connect(depth).connect(am.gain);
    lfo.start(t); lfo.stop(t + dur + 0.03);
    o.connect(am);
    source = am;
  }
  const breath = v.breath ? noise(ctx, t, dur + 0.03) : null;
  for (const [freq, q, level] of v.formants) {
    const band = filter(ctx, 'bandpass', freq, q);
    const g = ctx.createGain();
    g.gain.value = level;
    source.connect(band);
    if (breath) {
      const bg = ctx.createGain();
      bg.gain.value = v.breath;
      breath.connect(bg).connect(band);
    }
    band.connect(g).connect(body);
  }
  body.connect(out);
  return dur;
}

/** Claquement résonant (os du squelette, pattes de l'araignée). */
function clack(ctx, out, t, freq, q, gain, decay = 0.035) {
  noise(ctx, t, decay + 0.03).connect(filter(ctx, 'bandpass', freq, q)).connect(envAD(ctx, t, 0.001, decay, gain)).connect(out);
  return decay;
}

/** Sifflement (araignée, rampeur). */
function hiss(ctx, out, t, dur, freq, gain, flutter = 0) {
  const g = envASR(ctx, t, dur * 0.2, dur * 0.3, dur * 0.5, gain);
  let node = noise(ctx, t, dur + 0.03).connect(filter(ctx, 'bandpass', freq, 1.5));
  if (flutter) {
    const am = ctx.createGain();
    am.gain.value = 0.55;
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = flutter;
    const depth = ctx.createGain();
    depth.gain.value = 0.45;
    lfo.connect(depth).connect(am.gain);
    lfo.start(t); lfo.stop(t + dur + 0.03);
    node = node.connect(am);
  }
  node.connect(g).connect(out);
  return dur;
}

/** Modifie une syllabe selon la situation : cri de douleur plus aigu et bref, râle de mort plus grave et long. */
function shape(kind, v) {
  if (kind === 'hurt') {
    return { ...v, f: v.f.map((f) => f * 1.28), dur: v.dur * 0.6, gain: (v.gain ?? 0.5) * 1.15, attack: 0.01 };
  }
  if (kind === 'death') {
    const n = v.f.length;
    return { ...v, f: v.f.map((f, i) => f * (0.95 - 0.35 * (i / Math.max(1, n - 1)))), dur: v.dur * 1.35, release: v.dur * 0.8 };
  }
  return v;
}

/**
 * Recettes par espèce : (ctx, out, t, kind, p) → durée. `kind` : 'ambient', 'hurt' ou 'death' ;
 * `p` est un facteur de hauteur aléatoire propre à ce cri.
 */
const VOICES = {
  // Béluga, « canari des mers » : trilles et sifflements aigus qui montent et descendent.
  beluga(ctx, out, t, kind, p) {
    const count = kind === 'ambient' ? 2 + Math.floor(Math.random() * 3) : 1;
    let time = t;
    for (let i = 0; i < count; i++) {
      const dur = rand(0.12, 0.3), f = rand(900, 1500) * p;
      vocal(ctx, out, time, shape(kind, {
        f: [f, f * rand(1.2, 1.5), f * rand(0.8, 1.1)], dur, attack: 0.02, release: dur * 0.4, gain: 0.32, wave: 'sine',
        formants: [[f * 1.2, 1.5, 1], [2600, 3, 0.4]], vibrato: [rand(14, 22), 40],
      }));
      time += dur + rand(0.03, 0.09);
    }
    return time - t;
  },
  // Baleine : long chant grave et plaintif qui glisse lentement.
  baleine(ctx, out, t, kind, p) {
    const dur = rand(1.6, 2.4);
    return vocal(ctx, out, t, shape(kind, {
      f: [70 * p, 110 * p, 160 * p, 95 * p], dur, attack: 0.4, release: 0.8, gain: 0.6, wave: 'triangle',
      formants: [[220, 3, 1], [480, 4, 0.5]], vibrato: [3, 4],
    }));
  },
  // « Meuh » : grave, long, qui descend ; la bouche s'ouvre puis se referme (formants qui montent).
  vache(ctx, out, t, kind, p) {
    const dur = rand(0.8, 1.15);
    return vocal(ctx, out, t, shape(kind, {
      f: [105 * p, 122 * p, 112 * p, 88 * p], dur, attack: 0.09, release: 0.35, gain: 0.55, breath: 0.03,
      formants: [[310, 4, 1], [820, 5, 0.6], [2300, 6, 0.12]], vibrato: [5, 2],
    }));
  },
  // Grognement nasillard et rugueux, souvent doublé.
  cochon(ctx, out, t, kind, p) {
    const count = kind === 'ambient' ? (Math.random() < 0.5 ? 2 : 1) : 1;
    let time = t;
    for (let i = 0; i < count; i++) {
      const dur = rand(0.16, 0.26);
      vocal(ctx, out, time, shape(kind, {
        f: [170 * p, 215 * p, 150 * p], dur, attack: 0.02, release: 0.1, gain: 0.55, breath: 0.12,
        formants: [[480, 3, 1], [1450, 4, 0.7], [2600, 5, 0.2]], rough: [rand(32, 42), 0.85],
      }));
      time += dur * (kind === 'death' ? 1.4 : 1) + rand(0.04, 0.1);
    }
    return time - t;
  },
  // « Bêê » : médium, très chevrotant.
  mouton(ctx, out, t, kind, p) {
    const dur = rand(0.5, 0.75);
    return vocal(ctx, out, t, shape(kind, {
      f: [330 * p, 350 * p, 335 * p, 300 * p], dur, attack: 0.04, release: 0.2, gain: 0.45, breath: 0.05,
      formants: [[720, 4, 1], [1750, 5, 0.75], [2800, 6, 0.25]], vibrato: [rand(8, 10), 16], rough: [rand(8, 10), 0.45],
    }));
  },
  // « Cot cot » : deux à quatre gloussements brefs, le dernier parfois plus haut.
  poulet(ctx, out, t, kind, p) {
    const count = kind === 'hurt' ? 1 : kind === 'death' ? 2 : 2 + Math.floor(Math.random() * 3);
    let time = t;
    for (let i = 0; i < count; i++) {
      const last = i === count - 1 && count > 2 && Math.random() < 0.5;
      const dur = last ? rand(0.16, 0.24) : rand(0.06, 0.09);
      const f = (last ? 760 : 560) * p * rand(0.94, 1.08);
      vocal(ctx, out, time, shape(kind, {
        f: [f, f * 1.45, f * 0.9], dur, attack: 0.008, release: dur * 0.5, gain: 0.4,
        formants: [[1250, 4, 1], [2700, 5, 0.6]],
      }));
      time += dur + rand(0.06, 0.13);
    }
    return time - t;
  },
  // Râle guttural, lent et rauque.
  zombie(ctx, out, t, kind, p) {
    const dur = rand(0.9, 1.4);
    const f = rand(72, 92) * p;
    return vocal(ctx, out, t, shape(kind, {
      f: [f, f * 1.18, f * 1.05, f * 0.82], dur, attack: 0.12, release: 0.4, gain: 0.6, breath: 0.2,
      formants: [[430, 3, 1], [760, 4, 0.7], [1900, 5, 0.12]], rough: [rand(20, 30), 0.7], vibrato: [3, 3],
    }));
  },
  // Cliquetis d'os : claquements secs et accordés, au rythme irrégulier.
  squelette(ctx, out, t, kind, p) {
    const count = kind === 'hurt' ? 3 : kind === 'death' ? 9 : 4 + Math.floor(Math.random() * 3);
    let time = t;
    for (let i = 0; i < count; i++) {
      const fall = kind === 'death' ? 1 - 0.05 * i : 1;
      clack(ctx, out, time, rand(1400, 3000) * p * fall, rand(8, 14), rand(0.9, 1.4), rand(0.025, 0.05));
      if (Math.random() < 0.5) clack(ctx, out, time + 0.004, rand(600, 900) * p, 6, 0.6, 0.04);
      time += rand(0.045, kind === 'death' ? 0.1 : 0.14);
    }
    return time - t + 0.05;
  },
  // Coin-coin nasal, en deux ou trois syllabes.
  canard(ctx, out, t, kind, p) {
    const count = kind === 'death' ? 1 : 2 + Math.floor(Math.random() * 2);
    let time = t;
    for (let i = 0; i < count; i++) {
      const dur = kind === 'death' ? 0.4 : rand(0.1, 0.15);
      const f = rand(380, 440) * p;
      vocal(ctx, out, time, shape(kind, {
        f: [f * 1.1, f, f * 0.85], dur, attack: 0.01, release: dur * 0.5, gain: 0.45, breath: 0.1,
        formants: [[900, 3, 1], [1800, 4, 0.9], [3000, 6, 0.3]], rough: [55, 0.6],
      }));
      time += dur + rand(0.04, 0.08);
    }
    return time - t;
  },
  // Brame grave et soufflé, qui monte puis s'éteint.
  cerf(ctx, out, t, kind, p) {
    const dur = kind === 'ambient' ? rand(0.8, 1.2) : rand(0.25, 0.4);
    return vocal(ctx, out, t, shape(kind, {
      f: [120 * p, 170 * p, 150 * p, 100 * p], dur, attack: 0.08, release: dur * 0.5, gain: 0.5, breath: 0.25,
      formants: [[380, 3, 1], [900, 4, 0.5], [2200, 6, 0.1]], rough: [18, 0.4], vibrato: [4, 4],
    }));
  },
  // Reniflements et petits cris pointus.
  herisson(ctx, out, t, kind, p) {
    let time = t;
    for (let i = 0; i < (kind === 'ambient' ? 3 : 1); i++) {
      const dur = rand(0.04, 0.07);
      noise(ctx, time, dur).connect(filter(ctx, 'bandpass', rand(2000, 3200) * p, 3)).connect(envAD(ctx, time, 0.005, dur, 0.35)).connect(out);
      time += dur + rand(0.03, 0.06);
    }
    if (kind !== 'ambient') {
      vocal(ctx, out, time, { wave: 'triangle', f: [2200 * p, 2600 * p, 1900 * p], dur: 0.09, attack: 0.005, release: 0.05, gain: 0.25, formants: [[2400, 2, 1]] });
      time += 0.1;
    }
    return time - t;
  },
  // Craquement de bois et ronronnement sourd de souche.
  moussard(ctx, out, t, kind, p) {
    const dur = rand(0.5, 0.8);
    clack(ctx, out, t, rand(300, 500) * p, 6, 0.8, 0.05);
    return vocal(ctx, out, t + 0.04, shape(kind, {
      wave: 'triangle', f: [90 * p, 110 * p, 95 * p], dur, attack: 0.1, release: dur * 0.5, gain: 0.45, breath: 0.15,
      formants: [[260, 3, 1], [620, 4, 0.5]], rough: [11, 0.5],
    })) + 0.04;
  },
  // Petit couinement aigu.
  lapin(ctx, out, t, kind, p) {
    const dur = rand(0.07, 0.11);
    return vocal(ctx, out, t, shape(kind, {
      wave: 'triangle', f: [1300 * p, 1750 * p, 1500 * p], dur, attack: 0.008, release: dur * 0.6, gain: 0.3,
      formants: [[1600, 2, 1], [3200, 3, 0.4]],
    }));
  },
  // Bêlement plus grave et plus saccadé que le mouton.
  chevre(ctx, out, t, kind, p) {
    const dur = rand(0.45, 0.7);
    return vocal(ctx, out, t, shape(kind, {
      f: [250 * p, 285 * p, 270 * p, 235 * p], dur, attack: 0.03, release: 0.18, gain: 0.5, breath: 0.06,
      formants: [[640, 4, 1], [1350, 5, 0.8], [2500, 6, 0.2]], vibrato: [13, 14], rough: [13, 0.6],
    }));
  },
  // Aboiement bref (parfois double) ; hurlement long et montant à la mort.
  loup(ctx, out, t, kind, p) {
    if (kind === 'death') {
      return vocal(ctx, out, t, {
        f: [300 * p, 430 * p, 400 * p, 250 * p], dur: 1.1, attack: 0.1, release: 0.5, gain: 0.45, breath: 0.05,
        formants: [[560, 4, 1], [1150, 5, 0.5]], vibrato: [5, 5],
      });
    }
    const count = kind === 'ambient' && Math.random() < 0.4 ? 2 : 1;
    let time = t;
    for (let i = 0; i < count; i++) {
      const dur = rand(0.11, 0.16);
      vocal(ctx, out, time, shape(kind, {
        f: [260 * p, 205 * p, 150 * p], dur, attack: 0.008, release: dur * 0.6, gain: 0.6, breath: 0.35,
        formants: [[520, 3, 1], [1100, 4, 0.7], [2200, 4, 0.2]], rough: [45, 0.5],
      }));
      time += dur + rand(0.08, 0.14);
    }
    return time - t;
  },
  // Sifflement haché et cliquetis de pattes.
  araignee(ctx, out, t, kind, p) {
    const dur = kind === 'death' ? 0.7 : kind === 'hurt' ? 0.22 : rand(0.35, 0.5);
    hiss(ctx, out, t, dur, 3600 * p, 0.3, rand(34, 46));
    for (let i = 0; i < 3; i++) clack(ctx, out, t + rand(0, dur), rand(2200, 3600), 10, 0.5, 0.02);
    return dur + 0.05;
  },
  // Souffle sourd et court (le sifflement de la mèche est un son à part : fuseSound).
  rampeur(ctx, out, t, kind, p) {
    const dur = kind === 'death' ? 0.6 : rand(0.25, 0.4);
    hiss(ctx, out, t, dur, (kind === 'hurt' ? 2600 : 1800) * p, 0.3);
    return dur + 0.03;
  },
  // Bruit mouillé : note qui plonge puis remonte, et un clapotis.
  slime(ctx, out, t, kind, p) {
    const dur = rand(0.16, 0.24) * (kind === 'death' ? 1.6 : 1);
    const f = rand(170, 230) * p * (kind === 'hurt' ? 1.3 : 1);
    vocal(ctx, out, t, {
      wave: 'sine', f: [f, f * 0.5, f * 1.25], dur, attack: 0.01, release: dur * 0.5, gain: 0.6,
      formants: [[f, 0.7, 1]],
    });
    noise(ctx, t, dur).connect(filter(ctx, 'lowpass', 900, 2)).connect(envAD(ctx, t, 0.01, dur * 0.8, 0.25)).connect(out);
    return dur + 0.03;
  },
};

/** Autres orthographes et noms anglais possibles des espèces. */
const ALIASES = {
  cow: 'vache', pig: 'cochon', sheep: 'mouton', chicken: 'poulet', poule: 'poulet', skeleton: 'squelette',
  rabbit: 'lapin', goat: 'chevre', 'chèvre': 'chevre', wolf: 'loup', chien: 'loup', spider: 'araignee',
  'araignée': 'araignee', creeper: 'rampeur', gelee: 'slime', 'gelée': 'slime',
  duck: 'canard', deer: 'cerf', hedgehog: 'herisson', 'hérisson': 'herisson',
};

/** Espèce dont la recette sera utilisée pour ce type (ou 'defaut'). Logique pure, testée. */
export function voiceKeyFor(type) {
  const key = String(type ?? '').toLowerCase();
  if (VOICES[key]) return key;
  if (ALIASES[key]) return ALIASES[key];
  // Variantes : « zombie_momifie », « araignee_grotte »… prennent la voix de l'espèce de base.
  for (const name of Object.keys(VOICES)) if (key.startsWith(name + '_') || key.endsWith('_' + name)) return name;
  return 'defaut';
}

/** Nombre stable entre 0 et 1 tiré d'un nom (pour donner sa propre voix à une espèce inconnue). */
export function hash01(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10007) / 10007;
}

/** Voix par défaut : grognement neutre, hauteur et timbre fixés par le nom de l'espèce. */
function defaultVoice(ctx, out, t, kind, p, type) {
  const h = hash01(String(type ?? '?'));
  const h2 = hash01(String(type ?? '?') + '#');
  const f = (130 + 260 * h) * p;
  const dur = rand(0.25, 0.4) + 0.3 * h2;
  return vocal(ctx, out, t, shape(kind, {
    f: [f, f * 1.15, f * 0.85], dur, attack: 0.03, release: dur * 0.45, gain: 0.5, breath: 0.08,
    formants: [[420 + 400 * h2, 4, 1], [1100 + 900 * h, 5, 0.6]], rough: h2 > 0.5 ? [28, 0.5] : null,
  }));
}

/**
 * Cri d'une créature. params : { type, kind: 'ambient'|'hurt'|'death' }.
 */
export function mobVoice(ctx, out, t, p = {}) {
  const key = voiceKeyFor(p.type);
  const kind = p.kind ?? 'ambient';
  const pitch = rand(0.93, 1.08);
  if (key === 'defaut') return defaultVoice(ctx, out, t, kind, pitch, p.type) + 0.05;
  return VOICES[key](ctx, out, t, kind, pitch) + 0.05;
}

export const KNOWN_VOICES = Object.keys(VOICES);
