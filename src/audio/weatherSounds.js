// Sons de la météo : nappes de pluie (dehors, sur un toit, au fond d'une grotte), sable soufflé,
// et coups de tonnerre synthétisés (claquement proche, déchirure, roulement qui s'éloigne).
// Le tonnerre arrive avec le retard du son : 1 bloc = 1 mètre, 340 m/s.
import { rand, noise, noiseBuffer, filter, envAD, sweepOsc } from './synth.js';

/** Vitesse du son, en blocs par seconde. */
export const SOUND_SPEED = 340;

/**
 * Tampon de crépitement : impulsions brèves et éparses (les gouttes qui frappent), bouclé.
 * `density` : gouttes par seconde.
 */
export function patterBuffer(ctx, density = 900, seconds = 2) {
  const rate = ctx.sampleRate;
  const n = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(1, n, rate);
  const d = buf.getChannelData(0);
  const drops = Math.floor(density * seconds);
  for (let k = 0; k < drops; k++) {
    const at = Math.floor(Math.random() * n);
    const amp = (Math.random() ** 2.2) * (Math.random() < 0.5 ? -1 : 1);
    const len = 20 + Math.floor(Math.random() * 90);
    const ring = 0.2 + Math.random() * 0.5; // petite résonance : « tic » plutôt que souffle
    for (let i = 0; i < len && at + i < n; i++) {
      const env = Math.exp(-i / (len * 0.25));
      d[at + i] += amp * env * (Math.random() * 2 - 1 + Math.sin(i * ring) * 0.8);
    }
  }
  return buf;
}

/**
 * Coup de tonnerre. p : { delay (s), near (0 loin … 1 tout près), pan (-1..1) }.
 * Proche : claquement sec, déchirure qui descend, puis le roulement. Loin : seulement le roulement,
 * grave et long, qui gronde par vagues.
 */
export function thunderSound(ctx, out, t, p = {}) {
  const t0 = t + (p.delay ?? 0);
  const near = Math.max(0, Math.min(1, p.near ?? 0.3));
  let dest = out;
  if (ctx.createStereoPanner) {
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, p.pan ?? 0)) * 0.7;
    pan.connect(out);
    dest = pan;
  }
  if (near > 0.35) {
    // Claquement : bruit blanc très court et très fort, puis crépitement de décharges.
    noise(ctx, t0, 0.3).connect(filter(ctx, 'highpass', 900, 0.6)).connect(envAD(ctx, t0, 0.002, 0.22, 1.3 * near)).connect(dest);
    let at = t0 + 0.03;
    for (let i = 0; i < 7; i++) {
      at += rand(0.02, 0.09);
      noise(ctx, at, 0.12).connect(filter(ctx, 'bandpass', rand(1500, 4200), 0.9)).connect(envAD(ctx, at, 0.001, rand(0.04, 0.1), rand(0.3, 0.7) * near)).connect(dest);
    }
    // Déchirure : bande de bruit qui descend de l'aigu au grave.
    const rip = filter(ctx, 'bandpass', 3200, 1.4);
    rip.frequency.setValueAtTime(3200, t0);
    rip.frequency.exponentialRampToValueAtTime(260, t0 + 0.7);
    noise(ctx, t0, 0.8).connect(rip).connect(envAD(ctx, t0, 0.01, 0.7, 0.9 * near)).connect(dest);
  }
  // Roulement : bruit brun grave, plusieurs vagues qui s'amortissent (échos sur le relief).
  const dur = 4 + rand(1.5, 4) * (1.2 - near * 0.4);
  const start = t0 + (near > 0.35 ? 0.12 : rand(0, 0.3));
  const lp = filter(ctx, 'lowpass', 120 + near * 260, 0.9);
  lp.frequency.setValueAtTime(120 + near * 260, start);
  lp.frequency.exponentialRampToValueAtTime(70 + near * 40, start + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, start);
  let at = start;
  const peak = 0.75 + near * 0.6;
  const waves = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < waves; i++) {
    const k = peak * (1 - i / (waves + 1)) * rand(0.7, 1.1);
    at += rand(0.25, 0.6);
    g.gain.linearRampToValueAtTime(k, at);
    at += rand(0.3, 0.9);
    g.gain.linearRampToValueAtTime(k * rand(0.3, 0.55), at);
  }
  g.gain.linearRampToValueAtTime(0, start + dur);
  noise(ctx, start, dur + 0.1, 'brown', 0.8).connect(lp).connect(g).connect(dest);
  // Infra-grave : la poitrine qui vibre.
  sweepOsc(ctx, start, 'sine', rand(48, 58), rand(30, 36), dur * 0.7).connect(envAD(ctx, start, 0.15, dur * 0.6, 0.35 * (0.4 + near))).connect(dest);
  return (p.delay ?? 0) + dur + 0.3;
}

const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

/**
 * Nappes de la météo, en boucle, dont le volume suit la pluie et l'abri du joueur :
 *  - dehors : souffle large de l'averse et crépitement des gouttes tout autour ;
 *  - sous un toit : tambourinement sourd (aigus coupés), plus fort près d'une ouverture ;
 *  - sous terre : presque rien ; sous l'eau : rien ;
 *  - sable : sifflement du vent chargé de grains.
 */
export class WeatherAudio {
  constructor(engine) {
    this.engine = engine;
    this.nodes = null;
    this.levels = { rain: 0, roof: 0, heavy: 0, sand: 0 };
    this.timer = 0;
    engine.onStart(() => this.build());
  }

  build() {
    const ctx = this.engine.ctx;
    const bus = this.engine.bus('ambiance');
    const loop = (buffer, rate) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.playbackRate.value = rate;
      src.start(0, Math.random());
      return src;
    };
    const gain = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const white = loop(noiseBuffer(ctx, 'white'), 0.91);
    const brown = loop(noiseBuffer(ctx, 'brown'), 0.77);
    const patter = loop(patterBuffer(ctx, 1400), 1);
    const patterSlow = loop(patterBuffer(ctx, 380, 3), 0.9);

    // Dehors : souffle (passe-haut + passe-bas) et crépitement clair.
    const rain = gain();
    const tone = filter(ctx, 'lowpass', 6500, 0.5);
    white.connect(filter(ctx, 'highpass', 420, 0.5)).connect(tone).connect(gain(0.55)).connect(rain);
    patter.connect(filter(ctx, 'highpass', 900, 0.6)).connect(gain(0.9)).connect(rain);
    patterSlow.connect(filter(ctx, 'bandpass', 2600, 0.8)).connect(gain(0.8)).connect(rain);
    rain.connect(bus);

    // Toit : les gouttes tambourinent, étouffées.
    const roof = gain();
    patter.connect(filter(ctx, 'lowpass', 750, 0.9)).connect(gain(1.4)).connect(roof);
    brown.connect(filter(ctx, 'lowpass', 380, 0.7)).connect(gain(0.6)).connect(roof);
    roof.connect(bus);

    // Grosse averse : grondement grave de l'eau qui tombe partout.
    const heavy = gain();
    brown.connect(filter(ctx, 'lowpass', 260, 0.7)).connect(heavy);
    heavy.connect(bus);

    // Sable : sifflement granuleux qui suit les rafales.
    const sand = gain();
    const sandBand = filter(ctx, 'bandpass', 2400, 1.1);
    white.connect(sandBand).connect(sand);
    patter.connect(filter(ctx, 'highpass', 3000, 0.6)).connect(gain(0.5)).connect(sand);
    sand.connect(bus);

    this.nodes = { rain, tone, roof, heavy, sand, sandBand };
  }

  /**
   * @param env { rain (pluie 0..1), dust (sable 0..1), exposure (ciel à la tête 0..1), underground,
   *              underwater, open (part de ciel autour 0..1), gust (0..1) }
   */
  update(dt, env) {
    if (!this.nodes || !this.engine.running) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.2;
    const now = this.engine.ctx.currentTime;
    const n = this.nodes, L = this.levels;
    const under = env.underwater ? 0 : 1;
    const outside = env.underground ? 0 : smooth(0.55, 0.95, env.exposure ?? 1);
    // Sous un toit, on entend toujours la pluie qui tombe autour (open : ciel visible à côté).
    const sheltered = env.underground ? 0.12 : (1 - outside);
    const r = env.rain ?? 0;
    L.rain = under * r * (0.12 + 0.3 * r) * Math.max(outside, (env.open ?? 0) * 0.45);
    L.roof = under * r * (0.25 + 0.35 * r) * sheltered;
    L.heavy = under * r * r * 0.35 * (0.3 + 0.7 * outside);
    L.sand = under * (env.dust ?? 0) * (0.08 + 0.14 * (env.gust ?? 0.5)) * (0.2 + 0.8 * outside);
    n.rain.gain.setTargetAtTime(L.rain, now, 0.5);
    n.tone.frequency.setTargetAtTime(3800 + 3500 * outside, now, 0.4);
    n.roof.gain.setTargetAtTime(L.roof, now, 0.5);
    n.heavy.gain.setTargetAtTime(L.heavy, now, 0.8);
    n.sand.gain.setTargetAtTime(L.sand, now, 0.8);
    n.sandBand.frequency.setTargetAtTime(1800 + 1400 * (env.gust ?? 0.5), now, 1);
  }

  /** Tonnerre d'un éclair tombé à `distance` blocs, dans la direction `pan` (-1 gauche … 1 droite). */
  thunder(distance, pan = 0) {
    const near = smooth(140, 12, distance);
    return this.engine.play('meteo:tonnerre', thunderSound, { delay: distance / SOUND_SPEED, near, pan }, {
      category: 'ambiance', priority: 3, gain: 0.55 + 0.6 * near, burst: [3, 0.2],
    });
  }
}
