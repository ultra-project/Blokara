// Sons d'ambiance : trois nappes en boucle (vent en surface, souffle des grottes, fond sous-marin)
// dont le volume suit l'endroit où se trouve le joueur, et des événements aléatoires placés en 3D
// autour de lui (gouttes et grondements sous terre, oiseaux le jour près des arbres, grillons la
// nuit, bulles sous l'eau, crépitement de la lave).
import { rand, pick, noise, noiseBuffer, filter, envAD, envASR, sweepOsc, bubble } from './synth.js';

// --- Recettes des événements ---------------------------------------------------------------------

/** Goutte d'eau dans une grotte, avec trois échos (lignes à retard, sans boucle). */
export function dripSound(ctx, out, t) {
  const f = rand(900, 1700);
  const dry = ctx.createGain();
  sweepOsc(ctx, t, 'sine', f, f * 1.9, 0.045).connect(envAD(ctx, t, 0.002, 0.06, 0.4)).connect(dry);
  sweepOsc(ctx, t + 0.012, 'sine', f * 0.5, f * 0.75, 0.05).connect(envAD(ctx, t + 0.012, 0.003, 0.07, 0.15)).connect(dry);
  dry.connect(out);
  const base = rand(0.13, 0.21);
  [0.4, 0.2, 0.09].forEach((level, i) => {
    const d = ctx.createDelay(1);
    d.delayTime.value = base * (i + 1);
    const g = ctx.createGain();
    g.gain.value = level;
    dry.connect(d).connect(filter(ctx, 'lowpass', 2600 - i * 600, 0.5)).connect(g).connect(out);
  });
  return base * 3 + 0.2;
}

/** Grondement lointain : bruit brun très grave qui enfle et retombe. */
export function rumbleSound(ctx, out, t) {
  const dur = rand(3, 5);
  const lp = filter(ctx, 'lowpass', rand(70, 110), 1.2);
  noise(ctx, t, dur + 0.05, 'brown', 0.6).connect(lp).connect(envASR(ctx, t, dur * 0.4, dur * 0.1, dur * 0.5, 1.6)).connect(out);
  sweepOsc(ctx, t, 'sine', rand(42, 55), rand(34, 40), dur).connect(envASR(ctx, t, dur * 0.45, 0, dur * 0.55, 0.3)).connect(out);
  return dur + 0.06;
}

/** Souffle étrange des profondeurs : courant d'air qui chante dans une galerie. */
export function caveWhisper(ctx, out, t) {
  const dur = rand(3.5, 6);
  const f0 = rand(260, 520);
  const band = filter(ctx, 'bandpass', f0, 14);
  band.frequency.setValueAtTime(f0, t);
  band.frequency.linearRampToValueAtTime(f0 * rand(1.1, 1.35), t + dur * 0.5);
  band.frequency.linearRampToValueAtTime(f0 * rand(0.85, 1), t + dur);
  noise(ctx, t, dur + 0.05).connect(band).connect(envASR(ctx, t, dur * 0.45, dur * 0.1, dur * 0.45, 0.9)).connect(out);
  const band2 = filter(ctx, 'bandpass', f0 * 1.5, 18);
  noise(ctx, t, dur + 0.05).connect(band2).connect(envASR(ctx, t, dur * 0.5, 0, dur * 0.5, 0.35)).connect(out);
  return dur + 0.06;
}

/** Chant d'oiseau : trois façons de chanter tirées au hasard. */
export function birdSong(ctx, out, t) {
  const p = rand(0.8, 1.3);
  const style = Math.floor(Math.random() * 3);
  let time = t;
  const note = (f0, f1, dur, gain = 0.22) => {
    sweepOsc(ctx, time, 'sine', f0 * p, f1 * p, dur).connect(envASR(ctx, time, dur * 0.2, dur * 0.3, dur * 0.5, gain)).connect(out);
    time += dur;
  };
  if (style === 0) { // « tsip tsip tsiu » : petites notes qui tombent
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) { note(4600, 3100, rand(0.05, 0.08)); time += rand(0.05, 0.11); }
  } else if (style === 1) { // trille entre deux hauteurs
    const n = 6 + Math.floor(Math.random() * 6);
    const lo = rand(2900, 3400), hi = lo * rand(1.15, 1.3);
    for (let i = 0; i < n; i++) { note(i % 2 ? hi : lo, i % 2 ? hi * 0.97 : lo * 1.04, 0.045, 0.18); time += 0.012; }
  } else { // deux notes liées, sifflées
    note(2300, 3000, rand(0.14, 0.2));
    time += rand(0.05, 0.1);
    note(2900, 2150, rand(0.2, 0.3));
    if (Math.random() < 0.5) { time += 0.08; note(2500, 2600, 0.12); }
  }
  return time - t + 0.05;
}

/** Grillon : salves de trois impulsions aiguës. */
export function cricketSound(ctx, out, t) {
  const f = rand(3900, 4700);
  const chirps = 2 + Math.floor(Math.random() * 3);
  let time = t;
  for (let c = 0; c < chirps; c++) {
    for (let k = 0; k < 3; k++) {
      sweepOsc(ctx, time, 'sine', f, f, 0.025).connect(envASR(ctx, time, 0.006, 0.008, 0.012, 0.12)).connect(out);
      time += 0.04;
    }
    time += rand(0.22, 0.4);
  }
  return time - t;
}

/** Lave : bulle épaisse qui éclate, ou crépitement. */
export function lavaSound(ctx, out, t) {
  if (Math.random() < 0.45) {
    const f = rand(70, 130);
    sweepOsc(ctx, t, 'sine', f, f * 2.2, 0.16).connect(envAD(ctx, t, 0.03, 0.15, 0.6)).connect(out);
    noise(ctx, t + 0.15, 0.12).connect(filter(ctx, 'lowpass', 900, 1)).connect(envAD(ctx, t + 0.15, 0.003, 0.09, 0.4)).connect(out);
    return 0.32;
  }
  const n = 2 + Math.floor(Math.random() * 5);
  let time = t;
  for (let i = 0; i < n; i++) {
    noise(ctx, time, 0.03).connect(filter(ctx, 'bandpass', rand(1200, 3500), 2)).connect(envAD(ctx, time, 0.001, rand(0.008, 0.02), rand(0.3, 0.7))).connect(out);
    time += rand(0.02, 0.12);
  }
  return time - t + 0.05;
}

const BIG_FIRE = { big: true };
/** Feu : crépitements secs (bois qui éclate) sur un souffle sourd ; `big` : incendie, plus de souffle. */
export function fireSound(ctx, out, t, p = null) {
  const big = !!p?.big;
  noise(ctx, t, 0.5).connect(filter(ctx, 'lowpass', big ? 520 : 380, 0.7)).connect(envAD(ctx, t, 0.12, 0.38, big ? 0.55 : 0.28)).connect(out);
  const n = 3 + Math.floor(Math.random() * (big ? 9 : 5));
  let time = t + rand(0, 0.05);
  for (let i = 0; i < n; i++) {
    noise(ctx, time, 0.025).connect(filter(ctx, 'bandpass', rand(1800, 5200), 3)).connect(envAD(ctx, time, 0.0008, rand(0.006, 0.018), rand(0.25, 0.75))).connect(out);
    if (Math.random() < 0.18) noise(ctx, time, 0.05).connect(filter(ctx, 'bandpass', rand(500, 900), 2)).connect(envAD(ctx, time, 0.002, 0.04, 0.5)).connect(out);
    time += rand(0.015, 0.09);
  }
  return Math.max(0.5, time - t + 0.05);
}

/** Quelques bulles (sous l'eau). */
export function bubblesSound(ctx, out, t) {
  const n = 2 + Math.floor(Math.random() * 4);
  let time = t;
  for (let i = 0; i < n; i++) { bubble(ctx, out, time, rand(250, 700), 0.3); time += rand(0.05, 0.14); }
  return time - t + 0.1;
}

/**
 * Colonne de bulles du sable des âmes : un chapelet serré de bulles qui montent (leur note grimpe)
 * sur un gargouillis sourd.
 */
export function columnSound(ctx, out, t) {
  noise(ctx, t, 0.35).connect(filter(ctx, 'bandpass', rand(220, 380), 3)).connect(envAD(ctx, t, 0.04, 0.3, 0.35)).connect(out);
  const n = 5 + Math.floor(Math.random() * 7);
  let time = t + rand(0, 0.03);
  for (let i = 0; i < n; i++) {
    bubble(ctx, out, time, rand(320, 620) * (1 + i * 0.06), rand(0.12, 0.26));
    time += rand(0.018, 0.06);
  }
  return time - t + 0.12;
}

/** Grosse bulle qui crève la surface : « bloop » grave qui remonte, et un petit clapot. */
export function bloopSound(ctx, out, t) {
  const f = rand(150, 240);
  sweepOsc(ctx, t, 'sine', f, f * rand(2.4, 3.2), 0.11).connect(envAD(ctx, t, 0.006, 0.12, 0.42)).connect(out);
  noise(ctx, t + 0.07, 0.16).connect(filter(ctx, 'bandpass', rand(1400, 2600), 1.5)).connect(envAD(ctx, t + 0.07, 0.004, 0.12, 0.16)).connect(out);
  return 0.35;
}

// --- Nappes en boucle et déclenchement -----------------------------------------------------------

const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** Volume du grondement d'une cascade : fort tout près, éteint à 40 blocs, plus fort pour une haute chute. */
export function waterfallLevel(fall) {
  if (!fall || !(fall.distance < 40)) return 0;
  const near = 1 - smooth(2, 40, fall.distance);
  return 0.55 * near * near * (0.45 + 0.55 * Math.min(1, fall.height / 20));
}

export class Ambience {
  /**
   * @param engine AudioEngine
   * @param around Surroundings (exposition au ciel, profondeur, lave, feuillages)
   */
  constructor(engine, around) {
    this.engine = engine;
    this.around = around;
    this.nodes = null;
    this.levels = { wind: 0, cave: 0, water: 0, fall: 0 }; // volumes visés des nappes (lisibles pour le débogage)
    this.timer = 0;
    this.gust = 0.5;
    this.gustTimer = 0;
    // Délais avant le prochain événement de chaque famille (secondes).
    this.next = { drip: rand(2, 6), deep: rand(25, 60), bird: rand(2, 6), cricket: rand(1, 3), lava: 1, bubbles: 1, fire: 0.5, column: 0.2 };
    this.lastBloop = 0;
    engine.onStart(() => this.build());
  }

  /** Crée les trois nappes (silencieuses tant que le joueur n'est pas au bon endroit). */
  build() {
    const ctx = this.engine.ctx;
    const bus = this.engine.bus('ambiance');
    const loop = (kind, rate) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx, kind);
      src.loop = true;
      src.playbackRate.value = rate;
      src.start(0, Math.random());
      return src;
    };
    const gain = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };

    // Vent : bruit passe-bande large, dont la couleur bouge avec les rafales, plus un sifflement.
    const white = loop('white', 0.83);
    const windBand = filter(ctx, 'bandpass', 420, 0.5);
    const windLow = filter(ctx, 'lowpass', 1400, 0.5);
    const wind = gain();
    white.connect(windBand).connect(windLow).connect(wind);
    const whistleBand = filter(ctx, 'bandpass', 1300, 9);
    const whistle = gain();
    white.connect(whistleBand).connect(whistle);
    whistle.connect(wind);
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { wind.connect(pan); pan.connect(bus); } else wind.connect(bus);

    // Grotte : grave sourd et résonance creuse.
    const brown = loop('brown', 0.71);
    const cave = gain();
    brown.connect(filter(ctx, 'lowpass', 150, 0.7)).connect(cave);
    const hollow = ctx.createGain();
    hollow.gain.value = 0.25;
    brown.connect(filter(ctx, 'bandpass', 230, 6)).connect(hollow).connect(cave);
    cave.connect(bus);

    // Sous l'eau : fond grave et flou.
    const water = gain();
    const waterBand = filter(ctx, 'bandpass', 420, 2.5);
    const waterMid = ctx.createGain();
    waterMid.gain.value = 0.6;
    brown.connect(filter(ctx, 'lowpass', 380, 0.7)).connect(water);
    brown.connect(waterBand).connect(waterMid).connect(water);
    water.connect(bus);

    // Cascade : souffle blanc adouci (le rideau d'eau) et grondement grave (l'impact), dont le volume
    // suit la distance de la chute la plus proche et sa hauteur.
    const fall = gain();
    const fallHiss = ctx.createGain();
    fallHiss.gain.value = 0.55;
    white.connect(filter(ctx, 'highpass', 300, 0.5)).connect(filter(ctx, 'lowpass', 2200, 0.6)).connect(fallHiss).connect(fall);
    brown.connect(filter(ctx, 'lowpass', 260, 0.8)).connect(fall);
    fall.connect(bus);

    this.nodes = { wind, windBand, whistle, whistleBand, pan, cave, water, waterBand, fall };
  }

  /** Un événement placé au hasard autour de l'écouteur, entre `near` et `far` blocs. */
  around3D(name, recipe, near, far, gain, up = 0, maxDistance = 24) {
    const a = Math.random() * Math.PI * 2;
    const d = rand(near, far);
    const l = this.engine.listenerPos;
    return this.engine.play(name, recipe, null, {
      category: 'ambiance', priority: 0, gain, maxDistance,
      x: l.x + Math.cos(a) * d, y: l.y + up + rand(-1, 2), z: l.z + Math.sin(a) * d,
    });
  }

  /**
   * @param dt  secondes
   * @param env { headInWater, daylight, y } état du joueur et du ciel
   */
  update(dt, env) {
    if (!this.nodes || !this.engine.running) return;
    const { around, engine, nodes, next } = this;
    const ctx = engine.ctx;
    const now = ctx.currentTime;
    const underwater = !!env.headInWater;
    const surface = around.underground ? 0 : smooth(0.25, 0.85, around.exposure);

    // Rafales : le vent respire lentement.
    this.gustTimer -= dt;
    if (this.gustTimer <= 0) { this.gustTimer = rand(2.5, 7); this.gust = rand(0.25, 1); }

    this.timer -= dt;
    if (this.timer <= 0) { // les volumes des nappes sont recalculés quatre fois par seconde
      this.timer = 0.25;
      const altitude = Math.min(1, Math.max(0, (env.y - 70) / 90));
      const L = this.levels;
      // windBoost : vent de la météo (neige, sable, orage), voir render/Weather.js.
      L.wind = underwater ? 0 : surface * (0.05 + 0.1 * this.gust) * (1 + 1.5 * altitude) + surface * (this.windBoost ?? 0);
      L.cave = underwater ? 0 : (around.underground ? 0.5 : 0) * (1 - around.exposure);
      L.water = underwater ? 0.55 : 0;
      L.fall = waterfallLevel(around.fall) * (underwater ? 0.3 : 1);
      nodes.wind.gain.setTargetAtTime(L.wind, now, 1.2);
      nodes.windBand.frequency.setTargetAtTime(300 + 420 * this.gust + 300 * altitude, now, 1.5);
      nodes.whistle.gain.setTargetAtTime(0.5 * this.gust * this.gust * (0.3 + altitude), now, 1.5);
      nodes.whistleBand.frequency.setTargetAtTime(900 + 900 * this.gust, now, 2);
      nodes.pan?.pan.setTargetAtTime((this.gust - 0.6) * 0.8, now, 3);
      nodes.cave.gain.setTargetAtTime(L.cave, now, 1.5);
      nodes.water.gain.setTargetAtTime(L.water, now, 0.15);
      nodes.fall.gain.setTargetAtTime(L.fall, now, 0.6);
      nodes.waterBand.frequency.setTargetAtTime(300 + 250 * this.gust, now, 2);
    }

    // Colonne de bulles du sable des âmes la plus proche (render/bubbleColumns.js) : bouillonnement
    // continu au point de la colonne le plus proche, « bloop » quand une grosse bulle crève la surface.
    const col = around.column;
    if (col && col.distance < 20) {
      if ((next.column -= dt) <= 0) {
        next.column = rand(0.12, 0.3) * (1 + col.distance / 6);
        const y = Math.max(col.y, Math.min(col.surface, engine.listenerPos.y));
        engine.play('ambiance:colonne', columnSound, null, {
          category: 'ambiance', priority: 0, gain: underwater ? 0.65 : 0.4, maxDistance: 20,
          x: col.x + rand(-0.3, 0.3), y, z: col.z + rand(-0.3, 0.3),
        });
      }
      if (col.bloop !== this.lastBloop) {
        this.lastBloop = col.bloop;
        if (col.open && col.distance < 16) {
          engine.play('ambiance:bloop', bloopSound, null, {
            category: 'ambiance', priority: 0, gain: 0.55, maxDistance: 18, x: col.x, y: col.surface, z: col.z,
          });
        }
      }
    }

    // Événements aléatoires.
    if (underwater) {
      if ((next.bubbles -= dt) <= 0) {
        next.bubbles = rand(1.5, 5);
        this.around3D('ambiance:bulles', bubblesSound, 1, 5, 0.5);
      }
      return;
    }
    if (around.underground) {
      if ((next.drip -= dt) <= 0) {
        next.drip = rand(3, 14);
        this.around3D('ambiance:goutte', dripSound, 3, 14, 0.7);
      }
      if ((next.deep -= dt) <= 0) {
        next.deep = rand(40, 120);
        if (Math.random() < 0.5) this.around3D('ambiance:grondement', rumbleSound, 8, 16, 0.9);
        else this.around3D('ambiance:souffle', caveWhisper, 6, 14, 0.5);
      }
    } else if (surface > 0.6) {
      const snowy = around.biome === 'plaines_enneigees' || around.biome === 'ocean' || around.biome === 'desert';
      if (env.daylight > 0.6 && around.leaves >= 10) {
        if ((next.bird -= dt) <= 0) {
          next.bird = rand(2.5, 11) * (around.leaves > 80 ? 0.6 : 1);
          this.around3D('ambiance:oiseau', birdSong, 7, 18, 0.5, 4);
        }
      } else if (env.daylight < 0.15 && !snowy) {
        if ((next.cricket -= dt) <= 0) {
          next.cricket = rand(1.2, 4.5);
          this.around3D('ambiance:grillon', cricketSound, 5, 16, 0.5, -1);
        }
      }
    }
    if ((around.fireCount ?? 0) > 0 && around.fire.distance < 14) {
      if ((next.fire -= dt) <= 0) {
        const f = around.fire, big = around.fireCount > 6;
        next.fire = rand(0.18, 0.6) * (1 + f.distance / 8) / (big ? 1.8 : 1);
        engine.play('ambiance:feu', fireSound, big ? BIG_FIRE : null, {
          category: 'ambiance', priority: 0, gain: big ? 0.8 : 0.6,
          x: f.x + rand(-1, 1), y: f.y, z: f.z + rand(-1, 1),
        });
      }
    }
    if (around.lavaCount > 0 && around.lava.distance < 12) {
      if ((next.lava -= dt) <= 0) {
        next.lava = rand(0.25, 1.4) * (1 + around.lava.distance / 6);
        const l = around.lava;
        engine.play('ambiance:lave', lavaSound, null, {
          category: 'ambiance', priority: 0, gain: 0.7,
          x: l.x + rand(-1.5, 1.5), y: l.y + 0.5, z: l.z + rand(-1.5, 1.5),
        });
      }
    }
  }
}
