// Météo (surface seulement) : temps clair, pluie, orage. Logique pure, sans rendu ni son, testée
// dans tests/weather.test.js. Le rendu (render/Weather.js) et les sons (audio/weatherSounds.js)
// lisent l'état courant ; les blocs (feu) et les créatures le consultent par `isRainingAt`.
//
// Le temps change comme dans la réalité, progressivement :
//  - les nuages arrivent d'abord (le ciel se couvre, la lumière baisse), puis les premières gouttes,
//    puis l'averse ; à la fin, la pluie faiblit avant que le ciel ne se dégage ;
//  - pendant une averse, l'intensité respire (rafales plus fortes, accalmies) ;
//  - le vent tourne lentement et forcit avec l'orage (la pluie tombe en biais) ;
//  - le sol se mouille sous la pluie et sèche ensuite (plus vite au soleil), la neige tient au sol.
// Le type de précipitation dépend de l'endroit : neige dans le froid (biomes enneigés, altitude),
// rien dans les déserts et les badlands (le vent y soulève du sable), pluie ailleurs.

import { BIOMES } from '../world/features/biomes.js';

/** Types de précipitation d'une colonne. */
export const PRECIP = { NONE: 0, RAIN: 1, SNOW: 2, DUST: 3 };

/** États du temps, dans l'ordre de gravité. */
export const WEATHER_STATES = ['clair', 'pluie', 'orage'];

// Biomes qui ne reçoivent jamais de pluie (le vent y soulève du sable pendant les intempéries).
const DRY = new Set(['desert', 'badlands']);
// Biomes où il neige toujours.
const SNOWY = new Set(['plaines_enneigees', 'taiga_enneigee', 'pics_enneiges', 'ocean_gele']);
/** Température (bruit du générateur, altitude déjà retranchée) sous laquelle la pluie devient neige. */
export const SNOW_TEMPERATURE = -0.45;
/** Altitude au-dessus de laquelle la pluie tombe en neige, quel que soit le biome. */
export const SNOW_LINE = 170;

/** Précipitation d'une colonne d'après son biome, sa température et l'altitude du point. */
export function precipitationFor(biome, temperature = 0, y = 64) {
  if (DRY.has(biome)) return PRECIP.DUST;
  if (SNOWY.has(biome) || temperature < SNOW_TEMPERATURE || y >= SNOW_LINE) return PRECIP.SNOW;
  return PRECIP.RAIN;
}

/**
 * Durées (secondes réelles) : temps clair, puis pluie ; part des pluies qui tournent à l'orage.
 * Le beau temps dure longtemps (de 20 à 45 minutes) : il pleut environ deux fois moins souvent
 * qu'avant. Les cultures, qui profitaient moins de la pluie, poussent plus vite en échange
 * (voir CROPS dans gameplay/simulation-hooks.js).
 */
export const DURATIONS = {
  clear: [20 * 60, 45 * 60],
  rain: [3.5 * 60, 9 * 60],
  thunderChance: 0.35,
  // Durée des transitions (le ciel se couvre / se dégage).
  ramp: 35,
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const approach = (v, target, rate) => (v < target ? Math.min(target, v + rate) : Math.max(target, v - rate));
const range = (rng, [a, b]) => a + (b - a) * rng();

/**
 * État du temps. Toutes les grandeurs visibles sont lissées (0..1) :
 *  - clouds : couverture nuageuse (le ciel se couvre avant la pluie, se dégage après)
 *  - rain   : intensité des précipitations (la même grandeur sert à la neige et au sable)
 *  - thunder: force de l'orage (ciel plus noir, vent, éclairs)
 *  - wet    : sol mouillé (flaques au-delà de 0,5), snow : neige déposée
 *  - wind   : direction (angle) et force du vent
 */
export class WeatherState {
  constructor({ rng = Math.random } = {}) {
    this.rng = rng;
    this.state = 'clair';
    this.timer = range(rng, [8 * 60, 16 * 60]); // première pluie au bout de 8 à 16 minutes dans un monde neuf
    this.clouds = 0; this.rain = 0; this.thunder = 0;
    this.wet = 0; this.snow = 0;
    this.windAngle = rng() * Math.PI * 2;
    this.windSpeed = 0.15;
    this.pulse = 1;       // respiration de l'averse (0,45..1)
    this.pulseTarget = 1;
    this.pulseTimer = 0;
    this.nextStrike = 4;
    this.flash = 0;       // éclair en cours (0..1), pour la lumière du ciel
    this.locked = false;  // /meteo … sans durée : le temps reste tel quel
    this.listeners = [];
  }

  /** Vise un état : 'clair', 'pluie' ou 'orage'. `seconds` : durée (sinon tirée au hasard). */
  set(state, seconds) {
    if (!WEATHER_STATES.includes(state)) throw new Error(`Météo inconnue : ${state}`);
    this.state = state;
    this.timer = seconds ?? range(this.rng, state === 'clair' ? DURATIONS.clear : DURATIONS.rain);
    if (state === 'orage') this.nextStrike = Math.min(this.nextStrike, 3);
  }

  /** Cibles des grandeurs lissées pour l'état courant. */
  get targets() {
    const s = this.state;
    // Les nuages arrivent avant la pluie et partent après elle : quand l'averse touche à sa fin
    // (moins de 20 s), la pluie s'arrête tandis que le ciel reste couvert encore un moment.
    const ending = s !== 'clair' && this.timer < 20 && !this.locked;
    return {
      clouds: s === 'clair' ? 0 : 1,
      rain: s === 'clair' || ending ? 0 : (s === 'orage' ? 1 : 0.72) * this.pulse,
      thunder: s === 'orage' && !ending ? 1 : 0,
    };
  }

  /**
   * Avance d'un pas (dt en secondes). `ctx` : { daylight, raining, snowing } : ce qui tombe chez le
   * joueur (le sol se mouille sous la pluie, la neige s'amasse sous la neige, rien dans le sable).
   */
  update(dt, ctx = {}) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 1);
    const rng = this.rng;
    if (!this.locked) {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (this.state === 'clair') this.set(rng() < DURATIONS.thunderChance ? 'orage' : 'pluie');
        else this.set('clair');
      }
    }
    // Respiration de l'averse : nouvelle cible toutes les 6 à 20 s.
    this.pulseTimer -= dt;
    if (this.pulseTimer <= 0) {
      this.pulseTimer = 6 + rng() * 14;
      this.pulseTarget = this.state === 'orage' ? 0.7 + rng() * 0.3 : 0.45 + rng() * 0.55;
    }
    this.pulse = approach(this.pulse, this.pulseTarget, dt * 0.05);

    const T = this.targets;
    const ramp = 1 / DURATIONS.ramp;
    // Les nuages viennent avant la pluie : la pluie ne dépasse jamais la couverture.
    this.clouds = approach(this.clouds, T.clouds, dt * ramp * (T.clouds > this.clouds ? 1 : 0.6));
    this.rain = Math.min(this.clouds, approach(this.rain, T.rain, dt * ramp * 1.2));
    this.thunder = Math.min(this.clouds, approach(this.thunder, T.thunder, dt * ramp));

    // Vent : il tourne lentement et forcit avec l'orage.
    this.windAngle += (rng() - 0.5) * dt * 0.05;
    const windTarget = 0.15 + this.clouds * 0.35 + this.thunder * 0.5;
    this.windSpeed = approach(this.windSpeed, windTarget, dt * 0.02);

    // Sol : mouillé en une minute environ sous l'averse ; sèche en quelques minutes (plus vite au soleil).
    const raining = this.rain > 0.05 && (ctx.raining ?? !ctx.snowing);
    if (raining) this.wet = clamp01(this.wet + dt * this.rain / 55);
    else this.wet = clamp01(this.wet - dt * (0.25 + 0.75 * (ctx.daylight ?? 1)) / 200);
    // Neige : la couche s'épaissit sous la neige et ne fond que lentement.
    if (ctx.snowing && this.rain > 0.05) this.snow = clamp01(this.snow + dt * this.rain / 80);
    else this.snow = clamp01(this.snow - dt / 420);

    // Éclairs : un toutes les 3 à 16 s au plus fort de l'orage.
    this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.thunder > 0.6) {
      this.nextStrike -= dt;
      if (this.nextStrike <= 0) {
        this.nextStrike = 3 + rng() * 13 / this.thunder;
        for (const fn of this.listeners) fn(this);
      }
    }
  }

  /** `fn(state)` est appelée à chaque éclair (le rendu choisit l'endroit). */
  onStrike(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter((f) => f !== fn); }; }

  /** Pleut-il (ou neige-t-il) assez pour éteindre un feu ou mouiller une créature ? */
  get raining() { return this.rain > 0.2; }

  serialize() {
    const r = (v) => Math.round(v * 1000) / 1000;
    return {
      state: this.state, timer: Math.round(this.timer), locked: this.locked || undefined,
      clouds: r(this.clouds), rain: r(this.rain), thunder: r(this.thunder), wet: r(this.wet), snow: r(this.snow),
      windAngle: r(this.windAngle), windSpeed: r(this.windSpeed),
    };
  }

  restore(data) {
    if (!data || !WEATHER_STATES.includes(data.state)) return;
    this.state = data.state;
    this.timer = Number.isFinite(data.timer) ? data.timer : this.timer;
    this.locked = !!data.locked;
    for (const k of ['clouds', 'rain', 'thunder', 'wet', 'snow']) if (Number.isFinite(data[k])) this[k] = clamp01(data[k]);
    if (Number.isFinite(data.windAngle)) this.windAngle = data.windAngle;
    if (Number.isFinite(data.windSpeed)) this.windSpeed = data.windSpeed;
  }
}

// --- État partagé de la partie en cours ----------------------------------------------------------
// Le feu (gameplay/fire.js) et les créatures demandent s'il pleut à un endroit. Hors de la surface,
// `current` reste null : jamais de pluie dans la Fournaise ni à Ελίζ.
export const weatherRef = { current: null };

/**
 * Pleut-il sur le bloc (x, y, z) ? Il faut de la pluie (pas de neige ni de sable), et que le bloc
 * voie le ciel (lumière du ciel 15 : rien au-dessus de lui).
 */
export function isRainingAt(world, x, y, z) {
  const w = weatherRef.current;
  if (!w || !w.raining || !world) return false;
  if ((world.getSkyLight?.(x, y, z) ?? 0) < 15) return false;
  const g = world.generator;
  if (!g?.sample) return true;
  const o = g.sample(x, z);
  return precipitationFor(BIOMES[o.b], o.t, y) === PRECIP.RAIN;
}
