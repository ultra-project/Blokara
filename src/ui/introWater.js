// Animation d'ouverture : le logo Blokara se remplit d'eau, case par case.
// Ce module ne touche pas au DOM : il découpe le logo en cases, simule l'eau (niveau, vagues, gouttes,
// bulles, éclaboussures) et peint une image de la taille de la grille. Intro.js l'affiche agrandie
// sans lissage, ce qui donne des cases bien nettes.

/** Déroulé de l'animation, en secondes. */
// FULL : instant où l'eau atteint le haut des lettres ; tout ce qui suit est calé dessus. Le
// remplissage dure plus de 6 s : c'est l'écran du premier chargement (30 % du jeu).
const FULL = 7.2;
export const INTRO_TIMELINE = {
  build: [0.0, 0.75],                // le contour du logo se pose case par case, de gauche à droite
  fill: [0.6, FULL],                 // l'eau tombe en pluie de cases et monte dans les lettres
  shine: [FULL - 0.05, FULL + 0.55], // reflet qui balaie le logo plein
  burst: FULL + 0.02,                // gerbe de gouttes carrées quand l'eau atteint le haut
  resolve: [FULL + 0.25, FULL + 0.8], // les cases se fondent dans le logo net
  fly: [FULL + 0.9, FULL + 1.75],    // le logo file à sa place sur l'écran titre
};
export const INTRO_FULL = FULL;
export const INTRO_DURATION = INTRO_TIMELINE.fly[1];

/**
 * L'ouverture couvre le chargement : tant que le monde n'est pas chargé à HOLD_AT (90 %), le scénario
 * ne dépasse pas HOLD_T (eau presque en haut, houle encore vive, pluie qui tombe) et le niveau de l'eau
 * suit la progression. Ensuite seulement viennent le reflet, la gerbe et l'envol vers l'écran titre.
 */
export const HOLD_AT = 0.9;
export const HOLD_T = FULL - 0.45;

/** Instant du scénario que l'ouverture ne doit pas dépasser pour une progression `p` (0..1). */
export function introGate(p) {
  if (p >= HOLD_AT) return Infinity;
  const f0 = INTRO_TIMELINE.fill[0];
  return f0 + (HOLD_T - f0) * clamp01(p / HOLD_AT);
}

export const CELL_EMPTY = 0;
export const CELL_OUTLINE = 1;
export const CELL_FILL = 2;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const phase = ([a, b], t) => clamp01((t - a) / (b - a));

/** Petit générateur déterministe (mulberry32) : même animation à chaque ouverture. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Découpe l'image RGBA du logo en cases de `cell` pixels. Chaque case prend la couleur moyenne de ses
 * pixels et un type : contour (le bord violet foncé, le « bocal ») ou remplissage (le bleu, l'eau).
 */
export function buildCells(rgba, width, height, cell) {
  const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  const n = cols * rows;
  const kind = new Uint8Array(n);
  const color = new Uint8ClampedArray(n * 4);
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let r = 0, g = 0, b = 0, a = 0, count = 0;
      for (let y = cy * cell; y < Math.min(height, (cy + 1) * cell); y++) {
        for (let x = cx * cell; x < Math.min(width, (cx + 1) * cell); x++) {
          const k = (y * width + x) * 4, al = rgba[k + 3];
          r += rgba[k] * al; g += rgba[k + 1] * al; b += rgba[k + 2] * al; a += al; count++;
        }
      }
      const i = cy * cols + cx;
      const cover = count ? a / count / 255 : 0;
      if (cover < 0.4 || a === 0) continue;
      r /= a; g /= a; b /= a;
      color[i * 4] = r; color[i * 4 + 1] = g; color[i * 4 + 2] = b; color[i * 4 + 3] = 255;
      kind[i] = b > 110 ? CELL_FILL : CELL_OUTLINE;
    }
  }
  // Pour chaque colonne : plus haute et plus basse case d'eau (là où les gouttes entrent et où l'eau part).
  const topFill = new Int16Array(cols).fill(-1), botFill = new Int16Array(cols).fill(-1);
  let fillTop = rows, fillBot = -1, minX = cols, maxX = -1;
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      if (kind[y * cols + x] !== CELL_FILL) continue;
      if (topFill[x] < 0) topFill[x] = y;
      botFill[x] = y;
      fillTop = Math.min(fillTop, y); fillBot = Math.max(fillBot, y);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    }
  }
  return { cols, rows, cell, kind, color, topFill, botFill, fillTop, fillBot, minX, maxX };
}

const FOAM = [226, 252, 255];
const SHALLOW = [170, 244, 255];
const GLASS = [24, 34, 70];
const RIM = [92, 74, 190]; // contour éclairci tant que le bocal se remplit, pour qu'il se détache du fond

/**
 * Simulation de l'eau sur la grille. `step(dt)` avance la physique (gouttes, vagues, bulles),
 * `paint(t, data)` peint la grille dans `data` (Uint8ClampedArray de cols × rows × 4).
 */
export class WaterSim {
  constructor(cells, seed = 7) {
    this.c = cells;
    this.rand = rng(seed);
    const { cols, rows, kind } = cells;
    this.t = 0;      // temps du scénario (niveau de l'eau, reflet, gerbe) : peut attendre le chargement
    this.clock = 0;  // temps réel : houle, reflets du fond, bulles ne s'arrêtent jamais
    this.holding = false; // l'eau attend le chargement du monde : la pluie continue doucement
    // Vagues : une hauteur et une vitesse par colonne, propagées aux voisines.
    this.h = new Float32Array(cols);
    this.v = new Float32Array(cols);
    this.drops = [];   // gouttes qui tombent du haut, en cases
    this.splash = [];  // éclaboussures et gerbe finale
    this.bubbles = []; // bulles qui remontent dans l'eau
    this.burstDone = false;
    // Moment où chaque case du contour apparaît : balayage gauche → droite, un peu désordonné.
    this.appear = new Float32Array(cols * rows);
    const [b0, b1] = INTRO_TIMELINE.build;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (!kind[i]) continue;
        this.appear[i] = b0 + (b1 - b0) * 0.75 * (x / cols * 0.7 + (1 - y / rows) * 0.1 + this.rand() * 0.2);
      }
    }
    this.fillCols = [];
    for (let x = 0; x < cols; x++) if (cells.topFill[x] >= 0) this.fillCols.push(x);
  }

  /** Niveau de l'eau (rang de case, flottant) : part sous le logo et finit au-dessus des lettres. */
  level(t) {
    const { fillTop, fillBot } = this.c;
    const p = easeInOut(phase(INTRO_TIMELINE.fill, t));
    return fillBot + 1.2 - p * (fillBot - fillTop + 3.6);
  }

  /** Hauteur de la surface dans la colonne x : niveau + houle + vagues des gouttes. */
  surface(x, t) {
    const calm = 1 - smooth((t - (FULL - 0.4)) / 0.5); // la houle s'apaise quand le logo est plein
    const c = this.clock;
    const swell = (Math.sin(x * 0.33 + c * 5.2) * 0.9 + Math.sin(x * 0.12 - c * 3.1) * 0.7) * calm;
    return this.level(t) + swell + this.h[x];
  }

  /**
   * Avance la simulation de `dt` secondes réelles ; le scénario avance de `advance` (moins quand
   * l'ouverture attend le chargement du monde, rien du tout quand elle est en pause).
   */
  step(dt, advance = dt) {
    dt = Math.min(dt, 1 / 20);
    advance = Math.max(0, Math.min(advance, dt));
    const t = (this.t += advance);
    const clock = (this.clock += dt);
    const { cols, rows, kind, topFill } = this.c;
    const r = this.rand;

    // Vagues : ressort vers le repos + couplage aux voisines + amortissement.
    const { h, v } = this;
    for (let x = 0; x < cols; x++) {
      const l = h[x > 0 ? x - 1 : x], rr = h[x < cols - 1 ? x + 1 : x];
      v[x] += ((l + rr - 2 * h[x]) * 60 - h[x] * 14 - v[x] * 3.2) * dt;
    }
    for (let x = 0; x < cols; x++) h[x] += v[x] * dt;

    // Pluie de gouttes carrées pendant le remplissage, plus dense au milieu.
    const [f0, f1] = INTRO_TIMELINE.fill;
    if (t > f0 - 0.2 && t < f1 - 0.35 && this.fillCols.length) {
      const rate = Math.max(70 * Math.sin(Math.PI * clamp01((t - f0 + 0.2) / (f1 - f0 - 0.15))), this.holding ? 32 : 0);
      let count = rate * dt + r();
      while (count-- >= 1) {
        const x = this.fillCols[Math.floor(r() * this.fillCols.length)];
        this.drops.push({ x, y: -12 - r() * 10, vy: 30 + r() * 25, len: 1 + Math.floor(r() * 3) });
      }
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += 120 * dt;
      d.y += d.vy * dt;
      const s = Math.max(this.surface(d.x, t), topFill[d.x] - 0.5);
      if (d.y >= s) {
        // Plouf : la colonne s'enfonce, quelques cases d'eau rejaillissent.
        h[d.x] += 0.8; v[d.x] += 6;
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          this.splash.push({ x: d.x + 0.5, y: s - 0.5, vx: (r() - 0.5) * 18, vy: -14 - r() * 16, life: 0.35 + r() * 0.3, age: 0, size: 1, tone: 0 });
        }
        if (r() < 0.6) this.bubbles.push({ x: d.x, y: s + 2 + r() * 4, vy: 4 + r() * 4, wob: r() * 6 });
        this.drops.splice(i, 1);
      }
    }

    // Bulles qui montent du fond de l'eau.
    if (t > f0 && t < f1 + 0.3 && r() < dt * 30) {
      const x = this.fillCols[Math.floor(r() * this.fillCols.length)];
      const y = this.c.botFill[x];
      if (y >= 0 && y > this.surface(x, t) + 1) this.bubbles.push({ x, y, vy: 3 + r() * 5, wob: r() * 6 });
    }
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.vy += 6 * dt;
      const bx = Math.round(b.x + Math.sin(clock * 5 + b.wob) * 0.6);
      b.cx = Math.max(0, Math.min(cols - 1, bx));
      const cy = Math.floor(b.y);
      if (cy < 0 || cy <= this.surface(b.cx, t) || kind[cy * cols + b.cx] !== CELL_FILL) this.bubbles.splice(i, 1);
    }

    // Gerbe finale : quand l'eau touche le haut, des cases jaillissent de toutes les lettres.
    if (!this.burstDone && t >= INTRO_TIMELINE.burst) {
      this.burstDone = true;
      for (const x of this.fillCols) {
        if (r() > 0.55) continue;
        const n = 1 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) {
          const ang = -Math.PI / 2 + (r() - 0.5) * 2.2;
          const sp = 20 + r() * 38;
          this.splash.push({
            x: x + 0.5, y: topFill[x] - 0.5, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
            life: 0.7 + r() * 0.6, age: 0, size: r() < 0.25 ? 2 : 1, tone: r() < 0.3 ? 1 : 0,
          });
        }
      }
    }
    for (let i = this.splash.length - 1; i >= 0; i--) {
      const p = this.splash[i];
      p.age += dt;
      p.vy += 70 * dt;
      p.vx *= 1 - dt * 0.8;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age >= p.life || p.y > rows + 12) this.splash.splice(i, 1);
    }
  }

  /** Peint la grille du logo au temps t. */
  paint(t, data) {
    const { cols, rows, kind, color } = this.c;
    const [s0, s1] = INTRO_TIMELINE.shine;
    const shine = s0 <= t && t <= s1 ? -6 + phase(INTRO_TIMELINE.shine, t) * (cols + rows + 12) : -1e9;
    const full = smooth((t - (FULL - 0.15)) / 0.4); // à la fin, l'eau prend exactement les couleurs du logo
    const surf = new Float32Array(cols);
    for (let x = 0; x < cols; x++) surf[x] = this.surface(x, t);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x, o = i * 4, k = kind[i];
        if (!k) { data[o + 3] = 0; continue; }
        const since = t - this.appear[i];
        if (since < 0) { data[o + 3] = 0; continue; }
        let r = color[o], g = color[o + 1], b = color[o + 2], a = 255;
        const pop = 1 - smooth(since / 0.18); // éclat blanc quand la case se pose
        if (k === CELL_OUTLINE) {
          a = 255 * smooth(since / 0.08);
          const m = 0.38 * (1 - full);
          r += (RIM[0] - r) * m; g += (RIM[1] - g) * m; b += (RIM[2] - b) * m;
        } else {
          const s = surf[x];
          const depth = y + 0.5 - s;
          if (depth <= 0) {
            // Bocal vide : verre sombre, avec un reflet en biais.
            const glint = ((x - y * 0.45 + 400) % 23) < 1.6 ? 1 : 0;
            r = GLASS[0] + glint * 40; g = GLASS[1] + glint * 55; b = GLASS[2] + glint * 80;
            a = 230 * smooth(since / 0.12);
          } else {
            // Eau : couleurs du logo, plus claires près de la surface, reflets qui ondulent au fond.
            const top = Math.floor(s) === y ? 1 : 0;
            const shallow = top ? 0 : clamp01(1 - (depth - 1) / 2.5) * 0.45;
            const c = this.clock;
            const caustic = Math.sin(x * 0.9 + c * 3.1) + Math.sin(y * 1.3 - c * 2.4 + x * 0.35);
            const glow = caustic > 1.35 ? 0.22 : caustic > 0.9 ? 0.09 : 0;
            const live = 1 - full;
            if (top) { r += (FOAM[0] - r) * 0.85 * live; g += (FOAM[1] - g) * 0.85 * live; b += (FOAM[2] - b) * 0.85 * live; }
            const m = (shallow + glow) * live;
            r += (SHALLOW[0] - r) * m; g += (SHALLOW[1] - g) * m; b += (SHALLOW[2] - b) * m;
          }
        }
        // Reflet qui balaie le logo plein, en biais, sur cinq cases de large (cœur plus blanc).
        const d = x + y * 0.6 - shine;
        if (d > 0 && d < 5) { const m = d < 1 || d > 4 ? 0.3 : d < 2 || d > 3 ? 0.55 : 0.85; r += (255 - r) * m; g += (255 - g) * m; b += (255 - b) * m; }
        if (pop > 0) { r += (255 - r) * pop; g += (255 - g) * pop; b += (255 - b) * pop; }
        data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = a;
      }
    }
    // Bulles : une case plus claire, avec un liseré blanc dessus.
    for (const b of this.bubbles) {
      const y = Math.floor(b.y);
      if (y < 0 || b.cx === undefined) continue;
      const o = (y * cols + b.cx) * 4;
      data[o] += (235 - data[o]) * 0.7; data[o + 1] += (252 - data[o + 1]) * 0.7; data[o + 2] += (255 - data[o + 2]) * 0.7;
    }
  }
}
