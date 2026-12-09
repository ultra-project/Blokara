// Animations des armes et des outils : courbes d'images clés (armé, frappe, accompagnement, retour), à
// la 1re personne (main à l'écran) et à la 3e personne (bras et buste du modèle), ressorts pour l'inertie,
// et physique de l'arc (branches qui fléchissent, corde qui vibre après la décoche).
// Module pur (sans Three.js) : testé sans navigateur.

// Geste selon l'arme : taille d'épée, coup de hache par-dessus l'épaule, estoc de lance, coup de poing.
export const SWING_KIND = { epee: 'slash', hache: 'chop', lance: 'thrust', marteau: 'chop', canne: 'chop' };
// Durée d'un geste (s). Les armes lourdes prennent plus d'élan.
export const SWING_TIMES = { slash: 0.42, chop: 0.55, thrust: 0.4, punch: 0.3, default: 0.34 };
// Deux coups d'épée rapprochés s'enchaînent en revers (droite → gauche, puis gauche → droite).
export const COMBO_WINDOW = 0.45;

/**
 * Courbe d'images clés : [[t, v0, v1, …], …] (t de 0 à 1, croissant). Interpolation cubique d'Hermite
 * avec tangentes de Catmull-Rom : vitesse continue, pas d'à-coups entre deux phases du geste.
 */
export function sampleTrack(track, t, out = []) {
  const n = track.length;
  const dims = track[0].length - 1;
  if (t <= track[0][0]) { for (let d = 0; d < dims; d++) out[d] = track[0][d + 1]; return out; }
  if (t >= track[n - 1][0]) { for (let d = 0; d < dims; d++) out[d] = track[n - 1][d + 1]; return out; }
  let i = 0;
  while (track[i + 1][0] < t) i++;
  const a = track[i], b = track[i + 1];
  const h = b[0] - a[0];
  const u = (t - a[0]) / h;
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const prev = track[i - 1], next = track[i + 2];
  for (let d = 1; d <= dims; d++) {
    // Tangentes nulles aux extrémités (départ et arrivée au repos) ; Catmull-Rom ailleurs.
    const m0 = prev ? (b[d] - prev[d]) / (b[0] - prev[0]) : 0;
    const m1 = next ? (next[d] - a[d]) / (next[0] - a[0]) : 0;
    out[d - 1] = h00 * a[d] + h10 * h * m0 + h01 * b[d] + h11 * h * m1;
  }
  return out;
}

// --- 1re personne : décalage de la main [x, y, z, rx, ry, rz] par rapport à la pose de repos ----------
// Repère de la caméra : +x à droite, +y en haut, −z devant ; rx > 0 renverse la pointe vers soi,
// rz > 0 penche la pointe vers la gauche (rotations appliquées dans l'ordre X, Y puis Z : le roulis se
// fait dans le plan de l'écran).
const FP = {
  slash: [ // coup droit : armé en haut à droite, la lame traverse l'écran vers le bas à gauche
    [0, 0, 0, 0, 0, 0, 0],
    [0.22, 0.1, 0.18, 0.06, 0.45, 0.1, -0.85],
    [0.4, -0.3, 0.15, -0.2, 0.6, -0.15, 1.3],
    [0.52, -0.6, 0.04, -0.1, 0.35, -0.3, 1.9],
    [0.72, -0.42, 0, -0.04, 0.2, -0.2, 1.35],
    [1, 0, 0, 0, 0, 0, 0],
  ],
  backslash: [ // revers : armé en travers du corps, la lame repart vers la droite
    [0, 0, 0, 0, 0, 0, 0],
    [0.2, -0.55, 0.14, 0.04, 0.45, -0.1, 1.5],
    [0.38, -0.2, 0.13, -0.22, 0.65, 0.15, 0.15],
    [0.5, 0.16, 0.06, -0.1, 0.4, 0.3, -1.6],
    [0.72, 0.1, 0.02, -0.04, 0.25, 0.2, -1.0],
    [1, 0, 0, 0, 0, 0, 0],
  ],
  chop: [ // hache, marteau : on lève l'arme au-dessus de l'épaule, on l'abat, elle rebondit à l'impact
    [0, 0, 0, 0, 0, 0, 0],
    [0.3, 0.02, 0.17, 0.06, 0.95, 0.1, -0.15],
    [0.46, -0.12, 0.1, -0.28, -0.62, -0.05, 0.1],
    [0.54, -0.12, 0.07, -0.26, -0.5, -0.05, 0.1],
    [0.76, -0.06, 0.03, -0.12, -0.26, 0, 0.05],
    [1, 0, 0, 0, 0, 0, 0],
  ],
  thrust: [ // lance : recul, estoc droit devant, la pointe reste un instant tendue
    [0, 0, 0, 0, 0, 0, 0],
    [0.25, 0.06, -0.04, 0.24, 0.14, 0, 0],
    [0.42, -0.14, 0.06, -0.6, -0.16, 0, 0],
    [0.58, -0.13, 0.05, -0.54, -0.13, 0, 0],
    [1, 0, 0, 0, 0, 0, 0],
  ],
  punch: [ // coup de poing : petit armé, détente, retour
    [0, 0, 0, 0, 0, 0, 0],
    [0.15, 0.03, -0.03, 0.08, 0.1, 0, 0],
    [0.36, -0.2, 0.07, -0.42, -0.2, 0, 0],
    [0.55, -0.11, 0.03, -0.22, -0.1, 0, 0],
    [1, 0, 0, 0, 0, 0, 0],
  ],
  default: [ // pioche, pelle, poser un bloc : petit armé puis coup vers le bas et la gauche
    [0, 0, 0, 0, 0, 0, 0],
    [0.2, 0.04, 0.1, 0.06, 0.45, 0.05, -0.1],
    [0.45, -0.2, 0.08, -0.18, -0.65, 0.3, 0.25],
    [0.6, -0.17, 0.05, -0.14, -0.52, 0.27, 0.2],
    [1, 0, 0, 0, 0, 0, 0],
  ],
};

// Moment (0..1) où l'arme passe au point d'impact : arrêt sur image si le coup touche.
export const IMPACT_T = { slash: 0.4, backslash: 0.38, chop: 0.46, thrust: 0.42, punch: 0.36, default: 0.45 };

// Réaction de la caméra [tangage, lacet, roulis] : le corps accompagne le coup.
const CAM = {
  slash: [[0, 0, 0, 0], [0.22, 0.006, -0.012, 0.01], [0.42, -0.012, 0.022, -0.016], [0.65, -0.004, 0.008, -0.006], [1, 0, 0, 0]],
  backslash: [[0, 0, 0, 0], [0.2, 0.006, 0.012, -0.01], [0.4, -0.012, -0.022, 0.016], [0.65, -0.004, -0.008, 0.006], [1, 0, 0, 0]],
  chop: [[0, 0, 0, 0], [0.3, 0.014, 0, 0], [0.48, -0.03, 0, 0.004], [0.7, -0.008, 0, 0], [1, 0, 0, 0]],
  thrust: [[0, 0, 0, 0], [0.25, 0.004, 0, 0], [0.44, -0.008, 0, 0], [1, 0, 0, 0]],
  punch: [[0, 0, 0, 0], [0.36, -0.006, 0.004, 0], [1, 0, 0, 0]],
  default: [[0, 0, 0, 0], [0.2, 0.004, 0, 0], [0.46, -0.008, 0.003, 0], [1, 0, 0, 0]],
};

// --- 3e personne : [bras droit rx, ry, rz, buste ry, buste rx], ajoutés à la pose de marche -------
// Bras : rx < 0 lève le bras vers l'avant ; ry > 0 et rz > 0 le ramènent en travers du corps.
const TP = {
  slash: [
    [0, 0, 0, 0, 0, 0],
    [0.22, -2.3, -0.7, -0.35, 0.4, -0.04],
    [0.4, -1.55, 0.3, 0.45, -0.2, 0.1],
    [0.52, -0.95, 0.9, 0.85, -0.5, 0.16],
    [0.72, -0.65, 0.6, 0.55, -0.35, 0.1],
    [1, 0, 0, 0, 0, 0],
  ],
  backslash: [
    [0, 0, 0, 0, 0, 0],
    [0.2, -1.9, 0.95, 0.9, -0.45, -0.02],
    [0.38, -1.6, 0, 0.15, 0, 0.08],
    [0.5, -1.15, -0.85, -0.45, 0.42, 0.12],
    [0.72, -0.75, -0.5, -0.25, 0.25, 0.06],
    [1, 0, 0, 0, 0, 0],
  ],
  chop: [
    [0, 0, 0, 0, 0, 0],
    [0.3, -2.95, 0.1, 0.1, 0.12, -0.14],
    [0.46, -0.85, 0.12, 0.05, -0.1, 0.32],
    [0.54, -0.98, 0.12, 0.05, -0.1, 0.3],
    [0.76, -0.6, 0.06, 0.03, -0.05, 0.15],
    [1, 0, 0, 0, 0, 0],
  ],
  thrust: [
    [0, 0, 0, 0, 0, 0],
    [0.25, -1.15, 0.2, 0, 0.32, 0],
    [0.42, -1.62, 0.08, 0, -0.38, 0.1],
    [0.58, -1.56, 0.08, 0, -0.32, 0.1],
    [1, 0, 0, 0, 0, 0],
  ],
  punch: [
    [0, 0, 0, 0, 0, 0],
    [0.15, -0.95, 0.2, 0, 0.25, 0],
    [0.36, -1.62, 0.12, 0.1, -0.35, 0.05],
    [0.55, -1.3, 0.1, 0.05, -0.2, 0],
    [1, 0, 0, 0, 0, 0],
  ],
  default: [
    [0, 0, 0, 0, 0, 0],
    [0.2, -2.05, 0.1, 0, 0.1, -0.03],
    [0.45, -0.9, 0.4, 0.3, -0.3, 0.15],
    [0.6, -1.02, 0.36, 0.26, -0.26, 0.1],
    [1, 0, 0, 0, 0, 0],
  ],
};

const trackName = (kind, side) => (kind === 'slash' && side < 0 ? 'backslash' : FP[kind] ? kind : 'default');

/** Décalage de la main à la 1re personne au temps `t` (0..1) du geste. */
export function swingHand(kind, t, side = 1, out = []) {
  return sampleTrack(FP[trackName(kind, side)], t, out);
}

/** Réaction de la caméra [tangage, lacet, roulis] (radians). */
export function swingCamera(kind, t, side = 1, out = []) {
  return sampleTrack(CAM[trackName(kind, side)], t, out);
}

/** Bras droit et buste du modèle à la 3e personne : { armX, armY, armZ, torsoY, torsoX }. */
export function swingBody(kind, t, side = 1) {
  const v = sampleTrack(TP[trackName(kind, side)], t);
  return { armX: v[0], armY: v[1], armZ: v[2], torsoY: v[3], torsoX: v[4] };
}

/** Moment (0..1) où l'arme atteint sa cible. */
export function impactTime(kind, side = 1) {
  return IMPACT_T[trackName(kind, side)];
}

// --- Ressort amorti (inertie de l'arme, rebonds) -----------------------------------------------------

/** Ressort amorti scalaire : `k` raideur, `c` amortissement. Pas fixe interne pour rester stable. */
export class Spring {
  constructor(k = 120, c = 14, x = 0) {
    this.k = k; this.c = c; this.x = x; this.v = 0;
  }

  step(target, dt) {
    let left = Math.min(dt, 0.1);
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 240);
      this.v += (this.k * (target - this.x) - this.c * this.v) * h;
      this.x += this.v * h;
      left -= h;
    }
    return this.x;
  }

  /** Donne un coup (vitesse ajoutée). */
  kick(v) {
    this.v += v;
  }
}

// --- Arc ---------------------------------------------------------------------------------------------

/**
 * Tension visible de la corde selon la fraction du temps de bandage (0..1) : on tire vite au début,
 * puis la force de l'arc ralentit la main jusqu'à l'ancrage.
 */
export function drawCurve(f) {
  const x = Math.max(0, Math.min(1, f));
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

/**
 * Vibration de la corde après la décoche (déplacement relatif du point d'encoche, en fraction de
 * l'allonge) : la corde claque vers l'avant, dépasse sa position de repos puis oscille en s'amortissant.
 */
export function stringVibration(tSince, power = 1) {
  if (tSince < 0 || tSince > 0.6) return 0;
  return -0.22 * power * Math.exp(-tSince * 11) * Math.sin(tSince * 75);
}

/**
 * Tremblement du bras qui retient la corde (somme de sinus incommensurables : pas de motif régulier).
 * L'amplitude croît avec le temps passé à pleine tension (fatigue), jusqu'à un plafond.
 */
export function holdTremble(time, heldFull) {
  if (heldFull <= 0) return [0, 0];
  const amp = Math.min(1, 0.25 + heldFull * 0.4);
  const x = Math.sin(time * 23.1) * 0.5 + Math.sin(time * 37.7 + 1.3) * 0.3 + Math.sin(time * 6.3) * 0.4;
  const y = Math.sin(time * 19.3 + 0.7) * 0.5 + Math.sin(time * 41.9) * 0.25 + Math.sin(time * 5.1 + 2) * 0.4;
  return [x * amp, y * amp];
}

/**
 * Suivi de la décoche (0..1 → 0) : l'arc part en avant et bascule (la main d'arc s'ouvre), la main
 * de corde file vers l'arrière le long de la joue, puis tout revient en position.
 */
export function releaseFollow(tSince) {
  if (tSince < 0 || tSince > 0.55) return 0;
  const rise = Math.min(1, tSince / 0.05);
  const fall = Math.exp(-Math.max(0, tSince - 0.05) * 7);
  return rise * fall;
}

/**
 * Courbure de chaque branche de l'arc (rad d'angle total) selon la tension : l'arc monté a déjà une
 * courbure (corde à hauteur de bracing) qui s'accentue à l'allonge.
 */
export function limbBend(draw, vib = 0) {
  return 0.32 + 0.75 * Math.max(0, draw) + 0.5 * vib;
}
