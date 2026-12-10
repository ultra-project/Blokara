// Qualité graphique adaptative : le jeu choisit un niveau selon la machine, puis le corrige en
// direct d'après les images par seconde réellement obtenues. Logique pure (testée sans navigateur) ;
// l'application des réglages au rendu se fait dans main.js (`applyQuality`).

/**
 * Niveaux, du plus léger au plus beau.
 * - scale : résolution de rendu (multiplie la taille CSS du canevas ; plafonnée par l'écran)
 * - shadows : taille de la carte d'ombres (0 = pas d'ombres), shadowEvery : ombres recalculées
 *   toutes les N images
 * - bloom : halo lumineux (post-traitement)
 * - clouds : nuages
 * - particles : part des particules gardées (0..1)
 * - maxRenderDistance : distance de rendu maximale en chunks (le réglage du joueur reste un plafond)
 * - meshBudgetMs : temps maximal par image pour poser les chunks maillés (évite les à-coups)
 * - minimapEvery : minicarte redessinée toutes les N images
 */
export const QUALITY_LEVELS = [
  { id: 'tres-bas', label: 'Très basse', scale: 0.6, shadows: 0, shadowEvery: 1, bloom: false, clouds: false, particles: 0.35, maxRenderDistance: 4, meshBudgetMs: 2, minimapEvery: 4 },
  { id: 'bas', label: 'Basse', scale: 0.75, shadows: 0, shadowEvery: 1, bloom: false, clouds: true, particles: 0.5, maxRenderDistance: 6, meshBudgetMs: 3, minimapEvery: 3 },
  { id: 'moyen', label: 'Moyenne', scale: 1, shadows: 1024, shadowEvery: 2, bloom: true, clouds: true, particles: 0.75, maxRenderDistance: 8, meshBudgetMs: 4, minimapEvery: 2 },
  { id: 'haut', label: 'Haute', scale: 1.5, shadows: 2048, shadowEvery: 1, bloom: true, clouds: true, particles: 1, maxRenderDistance: 12, meshBudgetMs: 6, minimapEvery: 1 },
  { id: 'ultra', label: 'Ultra', scale: 2, shadows: 2048, shadowEvery: 1, bloom: true, clouds: true, particles: 1, maxRenderDistance: 32, meshBudgetMs: 8, minimapEvery: 1 },
];

export const QUALITY_IDS = QUALITY_LEVELS.map((l) => l.id);
export const levelIndex = (id) => Math.max(0, QUALITY_IDS.indexOf(id));
export const levelById = (id) => QUALITY_LEVELS[levelIndex(id)];

/** Rapport de pixels effectif : la résolution du niveau, jamais au-delà de l'écran (ni de 2). */
export function pixelRatioFor(level, devicePixelRatio = 1) {
  return Math.max(0.5, Math.min(level.scale, devicePixelRatio || 1, 2));
}

/** Distance de rendu effective : le réglage du joueur, plafonné par le niveau. */
export function renderDistanceFor(level, wanted) {
  return Math.max(2, Math.min(wanted, level.maxRenderDistance));
}

/**
 * Premier niveau supposé, d'après ce que le navigateur dit de la machine.
 * hw : { gpu (nom du GPU), cores, memory (Go, souvent absent), mobile, pixels (largeur × hauteur × dpr²) }.
 */
export function detectLevel({ gpu = '', cores = 4, memory, mobile = false, pixels = 1920 * 1080 } = {}) {
  const g = String(gpu).toLowerCase();
  // Rendu logiciel (pas d'accélération matérielle) : le minimum, et encore.
  if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/.test(g)) return 'tres-bas';
  let score = 3; // « haut » par défaut sur un ordinateur correct
  // GPU intégrés anciens ou d'entrée de gamme.
  if (/intel.*(hd graphics|gma|hd \d{3,4}\b)|mali-[4t]|adreno.*[3-5]\d\d|powervr|videocore|mesa intel.*hd/.test(g)) score = 1;
  else if (/intel|uhd|iris|radeon\(tm\) graphics|radeon graphics|vega \d|mali|adreno|apple gpu/.test(g)) score = 2;
  else if (/apple m\d|rtx|radeon rx [5-9]\d{3}|rx [67]\d{3}|arc a/.test(g)) score = 4;
  if (cores <= 2) score = Math.min(score, 1);
  else if (cores <= 4) score = Math.min(score, 2);
  if (memory !== undefined && memory <= 2) score = Math.min(score, 0);
  else if (memory !== undefined && memory <= 4) score = Math.min(score, 1);
  if (mobile) score = Math.min(score, 1);
  // Très grand écran (4K…) : beaucoup de pixels à remplir.
  if (pixels > 3840 * 2160 * 0.9 && score > 2) score--;
  return QUALITY_IDS[Math.max(0, Math.min(QUALITY_LEVELS.length - 1, score))];
}

/**
 * Régulateur : mesure les images par seconde par fenêtres de quelques secondes et descend d'un
 * niveau quand le jeu rame, remonte (prudemment) quand il reste fluide longtemps.
 * Un niveau qui a déjà ramé deux fois n'est plus retenté pendant la partie (pas de va-et-vient).
 */
export class QualityGovernor {
  constructor({ level = 'moyen', min = 0, max = QUALITY_LEVELS.length - 1, lowFps = 40, highFps = 57, window = 2, upAfter = 20, cooldown = 4 } = {}) {
    this.index = levelIndex(level);
    this.min = min;
    this.max = max;
    this.lowFps = lowFps;     // en dessous (sur une fenêtre) : ça rame
    this.highFps = highFps;   // au-dessus : marge pour monter
    this.window = window;     // s par mesure
    this.upAfter = upAfter;   // s de fluidité continue avant de monter
    this.cooldown = cooldown; // s sans décision après un changement (recompilation des shaders, etc.)
    this.failures = new Array(QUALITY_LEVELS.length).fill(0);
    this.reset();
  }

  get level() { return QUALITY_LEVELS[this.index]; }

  reset() {
    this.time = 0; this.frames = 0; this.worst = 0;
    this.slow = 0;   // fenêtres lentes d'affilée
    this.smooth = 0; // s fluides d'affilée
    this.wait = this.cooldown;
  }

  /**
   * Une image de plus (dt en s). Les images trop longues (onglet caché, chargement, pause) ne
   * comptent pas. Retourne -1 (descendre), +1 (monter) ou 0, et change déjà `index`.
   */
  tick(dt) {
    if (!(dt > 0) || dt > 0.5) return 0;
    if (this.wait > 0) { this.wait -= dt; return 0; }
    this.time += dt; this.frames++;
    if (this.time < this.window) return 0;
    const fps = this.frames / this.time;
    const span = this.time;
    this.time = 0; this.frames = 0;
    this.lastFps = fps;
    if (fps < this.lowFps) {
      this.smooth = 0;
      // Très lent : on descend tout de suite ; un peu lent : deux fenêtres de suite.
      if (++this.slow >= (fps < this.lowFps * 0.6 ? 1 : 2)) return this.step(-1);
      return 0;
    }
    this.slow = 0;
    if (fps >= this.highFps) {
      this.smooth += span;
      if (this.smooth >= this.upAfter && this.index < this.max && this.failures[this.index + 1] < 2) return this.step(+1);
    } else this.smooth = 0;
    return 0;
  }

  step(dir) {
    const next = this.index + dir;
    if (next < this.min || next > this.max) { this.slow = 0; this.smooth = 0; return 0; }
    if (dir < 0) this.failures[this.index]++;
    this.index = next;
    this.reset();
    // Après une montée, on attend plus longtemps avant de remonter encore.
    if (dir > 0) this.upAfter = Math.min(this.upAfter * 1.5, 120);
    return dir;
  }
}
