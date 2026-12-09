// Écran de chargement du monde (après « Jouer », « Reprendre » ou le choix d'un monde) : une île
// flottante se construit cube par cube pendant que les chunks se génèrent, sous le logo Blokara, avec
// une barre en carrés et l'étape en cours. À la fin, l'île flotte, l'eau scintille, et un bouton fait
// entrer dans le monde (le verrouillage de la souris demande un clic).
// Styles : src/ui/loading.css. Île : src/ui/loadingIsland.js.
import { buildIsland, depthOf, project, facePixel, FACE_SHADE, dropOffset, rng } from './loadingIsland.js';

const BAR_SQUARES = 24;
const DROP_TIME = 0.42;  // s : chute d'un cube
const MAX_RATE = 60;     // cubes posés par seconde au plus (rattrapage après un bond de progression)
const N = 8;             // pixels par arête de face

const TIPS = [
  'Les minerais rares se cachent sous la couche de pierre.',
  'Une torche éloigne les créatures de la nuit.',
  'Maj + clic dans l\'inventaire range un objet instantanément.',
  'Un lit fixe ton point de réapparition.',
  'Les villages ont des coffres : fouille-les !',
  'F5 change de vue, F3 affiche les informations.',
];

export class LoadingScreen {
  constructor() {
    this.root = document.getElementById('loading');
    this.canvas = this.root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.label = this.root.querySelector('.loading-label');
    this.percent = this.root.querySelector('.loading-percent');
    this.bar = this.root.querySelector('.loading-bar');
    this.bar.innerHTML = '<i></i>'.repeat(BAR_SQUARES);
    this.squares = [...this.bar.children];
    this.enterBtn = this.root.querySelector('.loading-enter');
    this.tipEl = this.root.querySelector('.loading-tip p');
    this.cubes = buildIsland(7).map((c, i) => ({ ...c, i, born: -1 }));
    this.drawOrder = [...this.cubes].sort((a, b) => depthOf(a) - depthOf(b) || a.y - b.y);
    this.dust = [];
    this.target = 0;  // progression demandée (0..1)
    this.shown = 0;   // cubes déjà lâchés
    this.t = 0;
    this.ready = false;
    this.isOpen = false;
    this.lastFilled = -1;
    this.tip = Math.floor(Math.random() * TIPS.length);
  }

  /** Affiche l'écran ; `info` : { world, detail } (nom du monde, mode et graine). */
  show(info = {}) {
    if (this.isOpen) return;
    this.isOpen = true;
    this.root.querySelector('.loading-world b').textContent = info.world ?? '';
    this.root.querySelector('.loading-world small').textContent = info.detail ?? '';
    this.root.classList.remove('hidden');
    document.body.classList.add('loading-on');
    this.nextTip();
    this.tipTimer = setInterval(() => this.nextTip(), 6000);
    this.resize();
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
    this.last = performance.now();
    const loop = (now) => {
      if (!this.isOpen) return;
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  hide() {
    if (!this.isOpen) return;
    this.isOpen = false;
    cancelAnimationFrame(this.raf);
    clearInterval(this.tipTimer);
    window.removeEventListener('resize', this.onResize);
    this.root.classList.add('leaving');
    document.body.classList.remove('loading-on');
    setTimeout(() => { this.root.classList.add('hidden'); this.root.classList.remove('leaving'); }, 450);
  }

  nextTip() {
    this.tip = (this.tip + 1) % TIPS.length;
    this.tipEl.style.opacity = 0;
    setTimeout(() => { this.tipEl.textContent = TIPS[this.tip]; this.tipEl.style.opacity = 1; }, 250);
  }

  /** Progression totale du jeu (0..1) et étape en cours. */
  setProgress(p, label) {
    this.target = Math.max(this.target, Math.min(1, p));
    const pct = Math.round(this.target * 100);
    this.label.textContent = label;
    this.percent.textContent = `${pct} %`;
    const filled = Math.round(this.target * BAR_SQUARES);
    if (filled !== this.lastFilled) {
      this.lastFilled = filled;
      this.squares.forEach((sq, i) => sq.classList.toggle('on', i < filled));
    }
  }

  /** Monde prêt : l'île se termine, le bouton apparaît ; `onEnter` est appelé au clic (ou Entrée). */
  setReady(onEnter) {
    this.setProgress(1, 'Monde prêt');
    this.ready = true;
    this.root.classList.add('ready');
    const go = () => {
      if (!this.isOpen) return;
      document.removeEventListener('keydown', key, true);
      onEnter();
    };
    const key = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    this.enterBtn.onclick = go;
    document.addEventListener('keydown', key, true);
    this.enterBtn.focus({ preventScroll: true });
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.min(560, window.innerWidth * 0.8), h = Math.min(430, window.innerHeight * 0.48);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    // Demi-largeur d'un cube, en pixels de toile, entière pour des arêtes nettes.
    this.u = Math.max(6, Math.floor(Math.min(this.canvas.width / 15, this.canvas.height / 18.5)));
    this.sprites = new Map();
  }

  /** Sprite d'un cube (dessus et deux côtés, 8 × 8 pixels par face), dessiné une fois par type. */
  sprite(type, frame = 0) {
    const key = type + frame;
    let c = this.sprites.get(key);
    if (c) return c;
    const u = this.u;
    c = document.createElement('canvas');
    c.width = 2 * u; c.height = 2 * u;
    const g = c.getContext('2d');
    const rand = rng(type.length * 977 + frame * 31 + 5);
    // Quadrilatère d'un pixel de face, défini par l'origine de la face et deux vecteurs.
    const quad = (o, a, b, i, j, col) => {
      const p = (s, t) => [o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t];
      const p0 = p(i / N, j / N), p1 = p(i / N + 1 / N, j / N), p2 = p(i / N + 1 / N, j / N + 1 / N), p3 = p(i / N, j / N + 1 / N);
      g.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${col[3] / 255})`;
      g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.closePath(); g.fill();
      // Léger débord pour masquer les jointures entre pixels.
      g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.stroke();
    };
    const faces = {
      top: [[u, 0], [u, u / 2], [-u, u / 2]],
      left: [[0, u / 2], [u, u / 2], [0, u]],
      right: [[u, u], [u, -u / 2], [0, u]],
    };
    for (const [face, [o, a, b]] of Object.entries(faces)) {
      const shade = FACE_SHADE[face];
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const col = facePixel(type, face, i, j, rand);
          if (type === 'water' && face === 'top' && frame && (i + j) % 5 === frame % 5) { col[0] = 170; col[1] = 228; col[2] = 255; }
          quad(o, a, b, i, j, [col[0] * shade, col[1] * shade, col[2] * shade, col[3]]);
        }
      }
    }
    // Arêtes : un liseré clair en haut, sombre en bas (lecture des cubes).
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath(); g.moveTo(u, 0); g.lineTo(2 * u, u / 2); g.lineTo(u, u); g.lineTo(0, u / 2); g.closePath(); g.fill();
    this.sprites.set(key, c);
    return c;
  }

  frame(dt) {
    this.t += dt;
    const ctx = this.ctx, u = this.u, W = this.canvas.width, H = this.canvas.height;
    // Les cubes tombent au rythme de la progression (jamais plus de MAX_RATE par seconde).
    const want = this.ready ? this.cubes.length : Math.floor(this.target * this.cubes.length * 0.98);
    let budget = Math.max(1, Math.ceil(MAX_RATE * dt * (this.ready ? 2.5 : 1)));
    while (this.shown < want && budget-- > 0) this.cubes[this.shown++].born = this.t;

    ctx.clearRect(0, 0, W, H);
    const done = this.ready && this.cubes.every((c) => c.born >= 0 && this.t - c.born > DROP_TIME);
    // Île terminée : elle flotte doucement.
    this.float = done ? (this.float ?? 0) + dt : 0;
    const bob = Math.sin(this.float * 1.6) * u * 0.18 * Math.min(1, this.float);
    const ox = W / 2, oy = H * 0.6 + bob;

    // Ombre portée sous l'île, qui grandit avec elle.
    const grown = this.shown / this.cubes.length;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.22 * grown})`;
    const sw = u * 6 * grown;
    for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(ox - sw + k * u * 0.5), Math.round(H * 0.93 + k * 2), Math.round(2 * sw - k * u), Math.max(2, u / 3));

    const waterFrame = 1 + (Math.floor(this.t * 2.5) % 5);
    for (const c of this.drawOrder) {
      if (c.born < 0) continue;
      const k = (this.t - c.born) / DROP_TIME;
      const off = dropOffset(k) * u * 9;
      if (k >= 1 && !c.landed) {
        c.landed = true;
        this.puff(c, ox, oy);
      }
      const { sx, sy } = project(c, u);
      ctx.globalAlpha = Math.min(1, k * 4);
      ctx.drawImage(this.sprite(c.type, c.type === 'water' ? waterFrame : 0), Math.round(ox + sx), Math.round(oy + sy - off));
    }
    ctx.globalAlpha = 1;

    // Poussière carrée à chaque cube posé.
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const d = this.dust[i];
      d.age += dt;
      if (d.age > d.life) { this.dust.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 140 * dt;
      ctx.globalAlpha = 1 - d.age / d.life;
      ctx.fillStyle = d.color;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s);
    }
    ctx.globalAlpha = 1;

    // Monde prêt : éclats blancs qui scintillent autour de l'arbre et de l'eau.
    if (done) {
      const r = rng(Math.floor(this.t * 3));
      for (let k = 0; k < 6; k++) {
        const x = ox + (r() - 0.5) * u * 11, y = oy + (r() - 0.75) * u * 9;
        const s = Math.max(2, Math.round(u / 4));
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 9 + k);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(x), Math.round(y), s, s);
        ctx.fillRect(Math.round(x - s), Math.round(y + s / 2 - 1), s * 3, Math.max(1, s / 3));
      }
      ctx.globalAlpha = 1;
    }
  }

  puff(c, ox, oy) {
    if (this.dust.length > 160) return;
    const u = this.u;
    const { sx, sy } = project(c, u);
    const r = rng(c.i * 13 + 1);
    const base = { grass: '#7cc24a', water: '#8fd8ff', leaves: '#5ea544', sand: '#efe0a6', log: '#8a6a44' }[c.type] ?? '#b8b4ac';
    for (let k = 0; k < 4; k++) {
      this.dust.push({
        x: ox + sx + u * (0.4 + r() * 1.2), y: oy + sy + u * (0.9 + r() * 0.3),
        vx: (r() - 0.5) * u * 9, vy: -u * (2 + r() * 4), age: 0, life: 0.35 + r() * 0.25,
        s: Math.max(2, Math.round(u / (r() < 0.3 ? 2.5 : 4))), color: base,
      });
    }
  }
}
