// Animation d'ouverture : le logo apparaît en cases, se remplit d'eau, brille, puis file à sa place
// sur l'écran titre. La grille est peinte en petit (une case = un pixel) puis agrandie sans lissage :
// quelques milliers de cases par image, rien qui puisse ralentir la génération du monde derrière.
// Styles : src/ui/intro.css, chargé dans index.html pour que le fond soit là avant le script.
import { buildCells, WaterSim, INTRO_TIMELINE, INTRO_DURATION, INTRO_FULL, HOLD_AT, introGate } from './introWater.js';

// Chemin relatif (le jeu est publié dans un sous-dossier) : on reprend de préférence l'adresse du logo
// de l'écran titre, déjà résolue par le navigateur.
const LOGO_SRC = 'brand/logo.webp';
const CELL = 8;          // pixels du logo source par case
const PAD = { x: 10, top: 24, bottom: 12 }; // marge en cases autour du logo (pluie au-dessus, gerbe autour)
const BAR_SQUARES = 16;
const HOLD_MAX = 180; // s : garde-fou si le chargement ne donne plus de nouvelles

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

export class Intro {
  /** @param {{ logoTarget: () => HTMLElement | null, onDone?: () => void }} opts */
  constructor(opts) {
    this.opts = opts;
    this.root = document.getElementById('intro');
    this.done = false;
    this.t = 0;
    this.wall = 0;     // s écoulées depuis le début de l'animation
    this.progress = 0; // chargement du monde (0..1), donné par main.js
    if (!this.root) { this.done = true; return; }
    // L'écran de chargement s'affiche à chaque ouverture (et après chaque voyage entre dimensions).
    document.body.classList.add('intro-on');
    this.root.classList.add('running');
    this.caption = this.root.querySelector('.intro-label');
    this.bar = this.root.querySelector('.intro-bar');
    if (this.bar) this.bar.innerHTML = '<i></i>'.repeat(BAR_SQUARES);
    this.squares = this.bar ? [...this.bar.children] : [];
    this.lastFilled = -1;

    this.skip = (e) => {
      if (this.done) return;
      if (e.type === 'keydown') { if (e.key === 'Tab') return; e.stopImmediatePropagation(); e.preventDefault(); }
      // On ne passe qu'une fois le monde chargé à 90 % : l'écran de chargement couvre le chargement.
      if (!this.released) return;
      // Passer : on saute au logo net, puis il file à sa place.
      if (this.t < INTRO_TIMELINE.resolve[1]) {
        this.t = INTRO_TIMELINE.resolve[1];
        if (this.sim) { this.sim.t = this.t; this.sim.drops.length = 0; this.sim.bubbles.length = 0; }
      }
    };
    window.addEventListener('keydown', this.skip, true);
    this.root.addEventListener('pointerdown', this.skip);

    const img = new Image();
    img.decoding = 'async';
    img.src = opts.logoTarget?.()?.currentSrc || opts.logoTarget?.()?.src || LOGO_SRC;
    img.decode().then(() => this.start(img), () => this.finish());
  }

  start(img) {
    if (this.done) return;
    this.img = img;
    const w = img.naturalWidth, h = img.naturalHeight;
    const read = document.createElement('canvas');
    read.width = w; read.height = h;
    const rctx = read.getContext('2d', { willReadFrequently: true });
    rctx.drawImage(img, 0, 0);
    const cells = buildCells(rctx.getImageData(0, 0, w, h).data, w, h, CELL);
    this.sim = new WaterSim(cells);
    this.sim.t = this.t;

    // Petite toile : une case = un pixel, logo au centre de la marge.
    this.gridCanvas = document.createElement('canvas');
    this.gridCanvas.width = cells.cols; this.gridCanvas.height = cells.rows;
    this.gctx = this.gridCanvas.getContext('2d');
    this.gridData = this.gctx.createImageData(cells.cols, cells.rows);

    // Grande toile : taille d'écran, cases de `cpx` pixels.
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = Math.min(760, window.innerWidth * 0.84);
    this.cpx = Math.max(2, Math.round((cssW * dpr) / cells.cols));
    this.cols = cells.cols + PAD.x * 2;
    this.rows = cells.rows + PAD.top + PAD.bottom;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'intro-logo';
    this.canvas.width = this.cols * this.cpx;
    this.canvas.height = this.rows * this.cpx;
    this.scale = cssW / (cells.cols * this.cpx); // pixels CSS par pixel de toile
    this.cssW = this.canvas.width * this.scale;
    this.cssH = this.canvas.height * this.scale;
    this.canvas.style.width = `${this.cssW}px`;
    this.canvas.style.height = `${this.cssH}px`;
    this.place();
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.root.querySelector('.intro-stage').appendChild(this.canvas);

    // Joints entre les cases : un quadrillage fin, dessiné une fois, seulement sur le logo.
    this.joints = document.createElement('canvas');
    this.joints.width = cells.cols * this.cpx; this.joints.height = cells.rows * this.cpx;
    const jctx = this.joints.getContext('2d');
    jctx.fillStyle = 'rgba(4, 6, 20, 0.28)';
    const line = Math.max(1, Math.round(this.cpx / 6));
    for (let y = 0; y < cells.rows; y++) {
      for (let x = 0; x < cells.cols; x++) {
        if (!cells.kind[y * cells.cols + x]) continue;
        jctx.fillRect(x * this.cpx, y * this.cpx, this.cpx, line);
        jctx.fillRect(x * this.cpx, y * this.cpx, line, this.cpx);
      }
    }

    this.last = performance.now();
    const loop = (now) => {
      if (this.done) return;
      // Pas de temps borné : si un onglet est masqué ou une image lente, l'animation reprend où elle était.
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      if (!this.done) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Position de départ : centré, un peu au-dessus du milieu de l'écran. */
  place() {
    this.x0 = (window.innerWidth - this.cssW) / 2;
    this.y0 = (window.innerHeight - this.cssH) / 2 - 40;
    this.canvas.style.transform = `translate(${this.x0}px, ${this.y0}px)`;
  }

  /** Vrai quand l'ouverture peut aller au bout : monde chargé à 90 % (ou garde-fou écoulé). */
  get released() {
    return this.progress >= HOLD_AT || this.wall > HOLD_MAX;
  }

  frame(dt) {
    this.wall += dt;
    // Le scénario avance au rythme réel, sans dépasser ce que permet le chargement du monde :
    // l'eau monte avec la progression, et le logo ne file vers l'écran titre qu'à 90 %.
    const gate = this.released ? Infinity : introGate(this.progress);
    const next = Math.min(this.t + dt, Math.max(this.t, gate));
    const advance = next - this.t;
    this.t = next;
    const t = this.t, sim = this.sim, ctx = this.ctx, cpx = this.cpx;
    sim.holding = !this.released;
    // Physique en sous-pas réguliers pour des vagues stables même à 30 images/s.
    const steps = Math.max(1, Math.ceil(dt / (1 / 60)));
    for (let k = 0; k < steps; k++) sim.step(dt / steps, advance / steps);
    sim.t = t;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const ox = PAD.x * cpx, oy = PAD.top * cpx;

    // Logo en cases.
    const resolve = easeInOut((t - INTRO_TIMELINE.resolve[0]) / (INTRO_TIMELINE.resolve[1] - INTRO_TIMELINE.resolve[0]));
    if (resolve < 1) {
      sim.paint(t, this.gridData.data);
      this.gctx.putImageData(this.gridData, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(this.gridCanvas, ox, oy, this.gridCanvas.width * cpx, this.gridCanvas.height * cpx);
      ctx.globalAlpha = 1 - resolve;
      ctx.drawImage(this.joints, ox, oy);
    }
    // Les cases se fondent dans le logo net.
    if (resolve > 0) {
      ctx.globalAlpha = resolve;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.img, ox, oy, (this.img.naturalWidth / CELL) * cpx, (this.img.naturalHeight / CELL) * cpx);
      ctx.imageSmoothingEnabled = false;
    }
    ctx.globalAlpha = 1;

    // Gouttes qui tombent : une colonne de cases claires, la tête plus blanche.
    for (const d of sim.drops) {
      const x = ox + d.x * cpx, y = oy + Math.floor(d.y) * cpx;
      ctx.fillStyle = 'rgba(120, 225, 255, 0.55)';
      ctx.fillRect(x, y - d.len * cpx, cpx, d.len * cpx);
      ctx.fillStyle = '#e4fbff';
      ctx.fillRect(x, y, cpx, cpx);
    }
    // Éclaboussures et gerbe finale, calées sur la grille.
    for (const p of sim.splash) {
      const life = 1 - p.age / p.life;
      ctx.globalAlpha = Math.min(1, life * 1.6);
      ctx.fillStyle = p.tone ? '#ffffff' : life > 0.5 ? '#bff4ff' : '#3fc8ff';
      const s = p.size * cpx;
      ctx.fillRect(ox + Math.floor(p.x) * cpx, oy + Math.floor(p.y) * cpx, s, s);
    }
    ctx.globalAlpha = 1;

    this.animateStage(t);
    if (t >= INTRO_DURATION) this.finish();
  }

  /** Mise en scène autour du logo : petit rebond au moment où il est plein, puis envol vers l'écran titre. */
  animateStage(t) {
    const [f0, f1] = INTRO_TIMELINE.fly;
    const bump = t > INTRO_FULL && t < INTRO_FULL + 0.5 ? Math.sin(((t - INTRO_FULL) / 0.5) * Math.PI) * 0.035 : 0;
    if (t < f0) {
      if (bump) {
        const cx = this.x0 + this.cssW / 2, cy = this.y0 + this.cssH / 2, s = 1 + bump;
        this.canvas.style.transform = `translate(${cx - (this.cssW * s) / 2}px, ${cy - (this.cssH * s) / 2}px) scale(${s})`;
      } else if (this.bumped) this.place();
      this.bumped = !!bump;
      return;
    }
    if (!this.target) {
      const el = this.opts.logoTarget?.();
      const r = el?.getBoundingClientRect();
      this.target = r && r.width ? r : { left: this.x0, top: this.y0 - 200, width: 0, height: 0 };
      this.root.classList.add('leaving');
    }
    // La zone du logo dans la toile (sans la marge) doit couvrir exactement le logo de l'écran titre.
    const p = easeInOut((t - f0) / (f1 - f0));
    const logoW = (this.img.naturalWidth / CELL) * this.cpx * this.scale; // largeur CSS du logo dans la toile
    const s1 = this.target.width ? this.target.width / logoW : 0.5;
    const s = 1 + (s1 - 1) * p;
    const lx0 = this.x0 + PAD.x * this.cpx * this.scale, ly0 = this.y0 + PAD.top * this.cpx * this.scale;
    const lx = lx0 + (this.target.left - lx0) * p, ly = ly0 + (this.target.top - ly0) * p - Math.sin(p * Math.PI) * 30;
    const x = lx - PAD.x * this.cpx * this.scale * s, y = ly - PAD.top * this.cpx * this.scale * s;
    this.canvas.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }

  /**
   * Avancement de ce que couvre l'ouverture (`p`, 0..1 : l'eau monte avec) ; `shown` : la part du
   * chargement complet affichée en pourcentage (l'ouverture n'en couvre que le début).
   */
  setProgress(p, label, shown = p) {
    this.progress = Math.max(this.progress, p);
    if (this.released) this.root?.classList.add('can-skip');
    if (this.done || !this.caption) return;
    this.caption.textContent = `${label}… ${Math.round(shown * 100)} %`;
    const filled = Math.round(clamp01(p) * BAR_SQUARES);
    if (filled !== this.lastFilled) {
      this.lastFilled = filled;
      this.squares.forEach((sq, i) => sq.classList.toggle('on', i < filled));
    }
  }

  finish() {
    if (this.done && !this.root) return;
    this.done = true;
    cancelAnimationFrame(this.raf);
    if (this.skip) {
      window.removeEventListener('keydown', this.skip, true);
      this.root?.removeEventListener('pointerdown', this.skip);
    }
    document.body.classList.remove('intro-on');
    this.root?.remove();
    this.root = null;
    this.opts.onDone?.();
  }
}
