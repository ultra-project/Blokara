// Horloge « mini-ciel » : un petit paysage dont le ciel change de couleur avec l'heure
// (nuit étoilée, aube orangée, plein jour bleu, couchant), le soleil ou la lune suivant un arc
// au-dessus de l'horizon. Utilisée par le HUD et par le carnet du menu pause.

const lerp = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`;
};

// Couleurs du ciel (haut, horizon) par phase.
const NIGHT = ['#0a1430', '#1f3260'];
const TWILIGHT = ['#3b4f8f', '#ff9466'];
const DAY = ['#3d8fe8', '#bfe0ff'];

/**
 * État du ciel pour une fraction de jour (0 = minuit, 0.25 = lever, 0.5 = midi, 0.75 = coucher).
 * Rend les couleurs, la position de l'astre (x, y en %, y = hauteur au-dessus de l'horizon),
 * l'astre visible ('sun' ou 'moon'), l'opacité des étoiles et le nom de la période.
 */
export function skyState(frac) {
  const f = ((frac % 1) + 1) % 1;
  const elev = Math.sin((f - 0.25) * Math.PI * 2); // -1 minuit … 1 midi
  const isDay = f >= 0.25 && f < 0.75;
  const t = isDay ? (f - 0.25) / 0.5 : ((f + 0.25) % 1) / 0.5;
  // Mélange nuit → crépuscule → jour selon la hauteur du soleil.
  let top, bottom;
  if (elev < -0.25) { top = NIGHT[0]; bottom = NIGHT[1]; }
  else if (elev < 0.15) {
    const k = (elev + 0.25) / 0.4;
    top = mix(NIGHT[0], TWILIGHT[0], k); bottom = mix(NIGHT[1], TWILIGHT[1], k);
  } else {
    const k = Math.min(1, (elev - 0.15) / 0.35);
    top = mix(TWILIGHT[0], DAY[0], k); bottom = mix(TWILIGHT[1], DAY[1], k);
  }
  const period = elev < -0.2 ? 'nuit' : elev < 0.2 ? (f < 0.5 ? 'aube' : 'crépuscule') : f < 0.46 ? 'matin' : f < 0.54 ? 'midi' : 'après-midi';
  return {
    top, bottom, body: isDay ? 'sun' : 'moon',
    x: 8 + t * 84, y: Math.sin(Math.PI * t) * 100,
    stars: Math.max(0, Math.min(1, (-elev - 0.05) / 0.3)),
    glow: Math.max(0, 1 - Math.abs(elev) / 0.3), // lueur à l'horizon au lever et au coucher
    period,
  };
}

/** Balisage du mini-ciel (les valeurs sont posées par applySky). */
export function skyHtml(cls = '') {
  return `<span class="sky ${cls}" aria-hidden="true"><span class="sky-stars"></span><span class="sky-glow"></span>
    <span class="sky-arc"></span><span class="sky-body"></span><span class="sky-hills"></span></span>`;
}

export function applySky(el, frac) {
  const s = skyState(frac);
  el.style.setProperty('--sky-top', s.top);
  el.style.setProperty('--sky-bottom', s.bottom);
  el.style.setProperty('--body-x', `${s.x}%`);
  el.style.setProperty('--body-y', `${s.y}%`);
  el.style.setProperty('--stars', s.stars.toFixed(2));
  el.style.setProperty('--glow', s.glow.toFixed(2));
  el.dataset.body = s.body;
  return s;
}
