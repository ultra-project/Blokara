// Carte du monde en plein écran (touche M) : le terrain vu du dessus, nord en haut, avec le joueur,
// les créatures proches et le point de réapparition. Molette = zoom (vers le curseur), glisser =
// déplacer, double-clic ou « Recentrer » = revenir sur le joueur. M ou Échap pour fermer.
//
// La carte n'a pas de limite : au-delà des chunks chargés, le terrain est calculé depuis la seed
// (mapPreview.js : relief, biomes, eau, forêts). Les chunks chargés pendant la partie (images de la
// minicarte, avec arbres, structures et constructions) s'affichent par-dessus.
import { CHUNK_SIZE as S } from '../world/constants.js';
import { icon } from './icons.js';
import { canPreview, previewPixels } from './mapPreview.js';

export const MAP_ZOOM = { min: 1, max: 12, start: 3 }; // pixels (CSS) par bloc
const TILES_PER_FRAME = 24;
const PREVIEW_MS = 7;          // temps de calcul des aperçus par image
const MAX_PREVIEWS = 24000;    // aperçus gardés en mémoire
const chunkKey = (cx, cz) => (cx + 32768) * 65536 + (cz + 32768);
const BG = '#121826';

/** Bloc du monde sous un point de l'écran (coordonnées CSS, relatives au centre du canvas). */
export function screenToWorld(view, sx, sy) {
  return { x: view.x + sx / view.zoom, z: view.z + sy / view.zoom };
}

/** Zoom vers un point : le bloc sous le curseur reste sous le curseur. */
export function zoomAt(view, sx, sy, factor) {
  const before = screenToWorld(view, sx, sy);
  const zoom = Math.max(MAP_ZOOM.min, Math.min(MAP_ZOOM.max, view.zoom * factor));
  return { zoom, x: before.x - sx / zoom, z: before.z - sy / zoom };
}

export class WorldMap {
  /**
   * @param {object} o
   * @param {HTMLElement} o.root    conteneur #worldmap
   * @param {import('./Minimap.js').Minimap} o.minimap  fournit les images des chunks
   * @param {object} o.world
   * @param {object} o.player
   * @param {() => object[]} [o.getMobs]
   * @param {string} [o.title]      nom de la dimension
   * @param {(x: number, z: number) => string|null} [o.placeAt]  nom du biome sous le curseur
   */
  constructor({ root, minimap, world, player, getMobs = () => [], title = '', placeAt = null }) {
    this.root = root;
    this.minimap = minimap;
    this.world = world;
    this.player = player;
    this.getMobs = getMobs;
    this.placeAt = placeAt;
    this.view = { x: 0, z: 0, zoom: MAP_ZOOM.start };
    this.follow = true; // suit le joueur tant qu'on n'a pas déplacé la carte
    this.cursor = null;
    this.previews = new Map(); // aperçus calculés depuis la seed (chunks jamais chargés)
    root.innerHTML = `<canvas></canvas>
      <header class="wm-head chip"><span class="wm-badge">${icon('globe')}</span><strong>Carte</strong><span class="wm-dim"></span></header>
      <button class="close-btn wm-close" aria-label="Fermer">${icon('close')}</button>
      <div class="wm-zoom"><button class="wm-btn" data-zoom="1.5" aria-label="Zoomer">${icon('plus')}</button><button class="wm-btn" data-zoom="0.6667" aria-label="Dézoomer"><b>−</b></button></div>
      <footer class="wm-foot">
        <span class="chip wm-coords"></span>
        <button class="btn btn-small wm-center">${icon('eye')}Recentrer</button>
        <span class="chip wm-hint">Molette : zoom · Glisser : déplacer · M ou Échap : fermer</span>
      </footer>`;
    root.querySelector('.wm-dim').textContent = title;
    this.canvas = root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.coordsEl = root.querySelector('.wm-coords');
    this.onClose = null;

    root.querySelector('.wm-close').addEventListener('click', () => this.close());
    root.querySelector('.wm-center').addEventListener('click', () => this.recenter());
    for (const b of root.querySelectorAll('[data-zoom]')) {
      b.addEventListener('click', () => { this.view = zoomAt(this.view, 0, 0, Number(b.dataset.zoom)); });
    }
    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const { sx, sy } = this.local(e);
      this.view = zoomAt(this.view, sx, sy, Math.exp(-e.deltaY * 0.0015));
      this.follow = false;
    }, { passive: false });
    this.canvas.addEventListener('pointerdown', (e) => {
      this.drag = { x: e.clientX, y: e.clientY, vx: this.view.x, vz: this.view.z };
      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.classList.add('grabbing');
    });
    this.canvas.addEventListener('pointermove', (e) => {
      this.cursor = this.local(e);
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) this.follow = false;
      this.view.x = this.drag.vx - dx / this.view.zoom;
      this.view.z = this.drag.vz - dy / this.view.zoom;
    });
    const end = () => { this.drag = null; this.canvas.classList.remove('grabbing'); };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
    this.canvas.addEventListener('pointerleave', () => { this.cursor = null; });
    this.canvas.addEventListener('dblclick', () => this.recenter());
  }

  get isOpen() {
    return !this.root.classList.contains('hidden');
  }

  /** Position du pointeur relative au centre du canvas (pixels CSS). */
  local(e) {
    const r = this.canvas.getBoundingClientRect();
    return { sx: e.clientX - r.left - r.width / 2, sy: e.clientY - r.top - r.height / 2 };
  }

  open() {
    this.recenter();
    this.root.classList.remove('hidden');
    document.exitPointerLock?.();
    this.resize();
  }

  /**
   * Carte d'exploration dépliée : la vue se cadre sur le joueur et la destination ; le chemin se trace en
   * pointillés carrés puis la croix est tamponnée (animation jouée seulement si `fresh`, à la première
   * lecture ; sinon tout est déjà dessiné).
   */
  showTarget({ x, z, name = '', fresh = false }) {
    const p = this.player.position;
    this.target = { x, z, name, t0: performance.now() / 1000 - (fresh ? 0 : 10), fresh };
    this.follow = false;
    const r = this.canvas.getBoundingClientRect();
    const W = r.width || window.innerWidth, H = r.height || window.innerHeight;
    const span = Math.max(Math.abs(x - p.x) / (W * 0.7), Math.abs(z - p.z) / (H * 0.7), 1e-3);
    this.view.zoom = Math.max(MAP_ZOOM.min, Math.min(4, 1 / span));
    // Centrée entre les deux, sans laisser sortir le joueur si la destination est trop loin.
    const half = { x: (W * 0.42) / this.view.zoom, z: (H * 0.42) / this.view.zoom };
    const cx = (p.x + x) / 2, cz = (p.z + z) / 2;
    this.view.x = Math.max(p.x - half.x, Math.min(p.x + half.x, cx));
    this.view.z = Math.max(p.z - half.z, Math.min(p.z + half.z, cz));
  }

  /** Chemin pointillé, croix et étiquette de la destination (pixels carrés). */
  drawTarget(toScreen, W, Hc, u) {
    const tg = this.target;
    if (!tg) return;
    const ctx = this.ctx;
    const t = performance.now() / 1000 - tg.t0;
    const p = this.player.position;
    const [ax, ay] = toScreen(p.x, p.z);
    let [bx, by] = toScreen(tg.x, tg.z);
    const off = bx < 24 * u || by < 24 * u || bx > W - 24 * u || by > Hc - 24 * u;
    if (off) {
      // Hors de l'écran : la croix se pose sur le bord, dans la bonne direction.
      const dx = bx - W / 2, dy = by - Hc / 2;
      const k = Math.min((W / 2 - 30 * u) / Math.abs(dx || 1e-6), (Hc / 2 - 30 * u) / Math.abs(dy || 1e-6));
      bx = W / 2 + dx * k; by = Hc / 2 + dy * k;
    }
    const PATH = 1.6, STAMP = 0.3;
    const len = Math.hypot(bx - ax, by - ay);
    const step = 14 * u, n = Math.max(1, Math.floor(len / step));
    const shown = Math.min(n, Math.floor(n * Math.min(1, t / PATH)));
    const sq = (x, y, s, fill) => { ctx.fillStyle = '#2a140c'; ctx.fillRect(Math.round(x - s / 2 - u), Math.round(y - s / 2 - u), Math.round(s + 2 * u), Math.round(s + 2 * u)); ctx.fillStyle = fill; ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); };
    for (let i = 1; i < shown; i++) {
      const f = i / n;
      // Le dernier pas posé grossit un instant, comme une goutte d'encre.
      const fresh = i >= shown - 2 && t < PATH ? 1.6 : 1;
      sq(ax + (bx - ax) * f, ay + (by - ay) * f, 5 * u * fresh, i % 2 ? '#c8402e' : '#e0623e');
    }
    // Plume : un carré clair qui court en tête du tracé.
    if (t < PATH) {
      const f = Math.min(1, t / PATH);
      sq(ax + (bx - ax) * f, ay + (by - ay) * f, 8 * u, '#fff1c8');
      return;
    }
    // Tampon : la croix tombe de haut (grande, puis à sa taille), gerbe de carrés d'encre.
    const ts = t - PATH;
    const k = ts < STAMP ? 2.4 - 1.4 * (ts / STAMP) ** 2 : 1 + Math.max(0, 0.12 * Math.sin((ts - STAMP) * 20) * Math.exp(-(ts - STAMP) * 6));
    // Croix épaisse en pixels : contour d'encre sèche, puis l'encre rouge, puis un reflet humide.
    const cell = 4 * u * k;
    const cells = [];
    for (let i = -3; i <= 3; i++) cells.push([i, i], [i, -i]);
    const pass = (grow, col, dx = 0, dy = 0) => {
      ctx.fillStyle = col;
      for (const [i, j] of cells) ctx.fillRect(Math.round(bx + i * cell - cell / 2 - grow + dx), Math.round(by + j * cell - cell / 2 - grow + dy), Math.round(cell + 2 * grow), Math.round(cell + 2 * grow));
    };
    pass(1.5 * u, '#2a140c', 1.5 * u, 1.5 * u);
    pass(1.5 * u, '#2a140c');
    pass(0, '#b8281c');
    ctx.fillStyle = '#ff7a5a';
    for (const [i, j] of cells) if ((i + 3) % 2 === 0) ctx.fillRect(Math.round(bx + i * cell - cell / 2), Math.round(by + j * cell - cell / 2), Math.round(cell / 2), Math.round(cell / 2));
    if (ts >= STAMP && ts < STAMP + 0.7) {
      const e = (ts - STAMP) / 0.7;
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2 + i;
        const r = (20 + 64 * e) * u * (0.7 + (i % 3) * 0.2);
        ctx.globalAlpha = 1 - e;
        sq(bx + Math.cos(a) * r, by + Math.sin(a) * r, (5 - 3 * e) * u, i % 2 ? '#c8402e' : '#5a2a1a');
      }
      ctx.globalAlpha = 1;
    }
    // Anneau carré qui pulse autour de la destination.
    if (ts > STAMP) {
      const pulse = ((ts - STAMP) % 1.6) / 1.6;
      const R = (14 + pulse * 22) * u;
      ctx.globalAlpha = 0.9 * (1 - pulse);
      ctx.strokeStyle = '#ffe2a0';
      ctx.lineWidth = 3 * u;
      ctx.strokeRect(Math.round(bx - R), Math.round(by - R), Math.round(2 * R), Math.round(2 * R));
      ctx.globalAlpha = 1;
    }
    // Étiquette : nom du lieu et distance.
    const dist = Math.round(Math.hypot(tg.x - p.x, tg.z - p.z));
    const label = `${tg.name} · ${dist} blocs`;
    ctx.font = `600 ${13 * u}px system-ui, sans-serif`;
    const tw = ctx.measureText(label).width + 16 * u;
    const lx = Math.max(4 * u, Math.min(W - tw - 4 * u, bx - tw / 2)), ly = by + (off ? -50 : 44) * u;
    ctx.fillStyle = 'rgba(15, 20, 30, 0.88)';
    ctx.fillRect(lx, ly - 15 * u, tw, 22 * u);
    ctx.fillStyle = '#ffe2a0';
    ctx.fillText(label, lx + 8 * u, ly + 1 * u);
  }

  close() {
    if (!this.isOpen) return;
    this.target = null;
    this.root.classList.add('hidden');
    this.drag = null;
    this.onClose?.();
  }

  recenter() {
    this.follow = true;
    this.view.x = this.player.position.x;
    this.view.z = this.player.position.z;
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.dpr = dpr;
  }

  /**
   * Aperçus calculés depuis la seed pour les chunks visibles jamais chargés, du centre vers les
   * bords, dans la limite de PREVIEW_MS par image. Plus on zoome, plus l'aperçu est fin.
   * Renvoie true si de nouveaux aperçus ont été peints.
   */
  fillPreviews(x0, x1, z0, z1, zoom) {
    const gen = this.world.generator;
    if (!canPreview(gen)) return false;
    const step = zoom >= 6 ? 1 : zoom >= 1.5 ? 2 : 4;
    const sig = `${x0}|${x1}|${z0}|${z1}|${step}`;
    if (sig === this.previewDone) return false; // tout l'écran est déjà calculé
    const t0 = performance.now();
    const ccx = (x0 + x1) >> 1, ccz = (z0 + z1) >> 1;
    const R = Math.max(ccx - x0, x1 - ccx, ccz - z0, z1 - ccz) + 1;
    let added = false;
    for (let r = 0; r <= R; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue; // seulement l'anneau
          const cx = ccx + dx, cz = ccz + dz;
          if (cx < x0 || cx > x1 || cz < z0 || cz > z1) continue;
          const key = chunkKey(cx, cz);
          const prev = this.previews.get(key);
          if (prev && prev.step <= step) continue;
          if (this.minimap.tiles.has(`${cx},${cz}`)) continue; // le vrai chunk est déjà connu
          if (performance.now() - t0 > PREVIEW_MS) return added;
          const n = S / step;
          const c = prev?.canvas.width === n ? prev.canvas : document.createElement('canvas');
          c.width = c.height = n;
          c.getContext('2d').putImageData(new ImageData(previewPixels(gen, cx, cz, step), n, n), 0, 0);
          this.previews.set(key, { canvas: c, step, cx, cz });
          added = true;
        }
      }
    }
    this.previewDone = sig;
    this.prunePreviews(ccx, ccz);
    return added;
  }

  prunePreviews(ccx, ccz) {
    if (this.previews.size <= MAX_PREVIEWS) return;
    const far = [...this.previews].map(([key, t]) => [key, Math.max(Math.abs(t.cx - ccx), Math.abs(t.cz - ccz))])
      .sort((a, b) => b[1] - a[1]);
    for (let i = 0; this.previews.size > MAX_PREVIEWS * 0.85 && i < far.length; i++) this.previews.delete(far[i][0]);
  }

  /** Terrain (aperçus, puis vrais chunks par-dessus) dans le canvas `base`. */
  drawBase(x0, x1, z0, z1, k) {
    const W = this.canvas.width, Hc = this.canvas.height, view = this.view;
    if (!this.base) this.base = document.createElement('canvas');
    if (this.base.width !== W || this.base.height !== Hc) { this.base.width = W; this.base.height = Hc; }
    const ctx = this.base.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, Hc);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(k, 0, 0, k, W / 2 - view.x * k, Hc / 2 - view.z * k);
    const pad = 1 / k; // un pixel de recouvrement : évite de fines lignes entre les chunks
    for (const t of this.previews.values()) {
      if (t.cx < x0 || t.cx > x1 || t.cz < z0 || t.cz > z1) continue;
      ctx.drawImage(t.canvas, t.cx * S, t.cz * S, S + pad, S + pad);
    }
    for (const [key, t] of this.minimap.tiles) {
      const [cx, cz] = t.pos ?? (t.pos = key.split(',').map(Number));
      if (cx < x0 || cx > x1 || cz < z0 || cz > z1) continue;
      ctx.drawImage(t.canvas, cx * S, cz * S, S + pad, S + pad);
    }
    // Quadrillage des chunks quand on est très près.
    if (view.zoom >= 6) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1 / k;
      ctx.beginPath();
      for (let cx = x0; cx <= x1 + 1; cx++) { ctx.moveTo(cx * S, z0 * S); ctx.lineTo(cx * S, (z1 + 1) * S); }
      for (let cz = z0; cz <= z1 + 1; cz++) { ctx.moveTo(x0 * S, cz * S); ctx.lineTo((x1 + 1) * S, cz * S); }
      ctx.stroke();
    }
  }

  update() {
    if (!this.isOpen) return;
    this.resize();
    const { ctx, canvas, view, player } = this;
    const p = player.position;
    if (this.follow) { view.x = p.x; view.z = p.z; }
    const W = canvas.width, Hc = canvas.height;
    const k = view.zoom * this.dpr; // pixels du canvas par bloc

    // Peint les chunks chargés qui n'ont pas encore d'image (ou qui ont changé).
    this.minimap.budget = TILES_PER_FRAME;
    const startY = this.minimap.startYFor(p.y);
    for (const chunk of this.world.chunks.values()) {
      if (this.minimap.budget <= 0) break;
      if (chunk.ready) this.minimap.tile(chunk.cx, chunk.cz, startY);
    }

    // Chunks visibles à l'écran.
    const x0 = Math.floor((view.x - W / 2 / k) / S), x1 = Math.floor((view.x + W / 2 / k) / S);
    const z0 = Math.floor((view.z - Hc / 2 / k) / S), z1 = Math.floor((view.z + Hc / 2 / k) / S);
    const added = this.fillPreviews(x0, x1, z0, z1, view.zoom);

    // Le terrain n'est redessiné que s'il a changé (vue déplacée, nouveaux chunks) ; sinon on
    // recopie l'image précédente et on ne redessine que les repères.
    const sig = `${W}|${Hc}|${view.x}|${view.z}|${view.zoom}|${this.minimap.paints ?? 0}|${this.minimap.tiles.size}`;
    if (added || sig !== this.baseSig) {
      this.baseSig = sig;
      this.drawBase(x0, x1, z0, z1, k);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.base, 0, 0);

    // Repères dessinés à taille fixe (en pixels CSS), quel que soit le zoom.
    const toScreen = (x, z) => [W / 2 + (x - view.x) * k, Hc / 2 + (z - view.z) * k];
    const u = this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const m of this.getMobs()) {
      if (m.dead || m.removed) continue;
      const [sx, sy] = toScreen(m.position.x, m.position.z);
      if (sx < -10 || sy < -10 || sx > W + 10 || sy > Hc + 10) continue;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2 * u, 0, Math.PI * 2);
      ctx.fillStyle = m.hostile ? '#ff4d5e' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.4 * u;
      ctx.strokeStyle = 'rgba(15, 36, 64, 0.85)';
      ctx.stroke();
    }
    // Point de réapparition (lit s'il y en a un) : petite maison.
    const home = player.bedSpawn ?? player.spawnPoint;
    if (home) {
      const [sx, sy] = toScreen(home.x, home.z);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(u, u);
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(8, -2); ctx.lineTo(6, -2); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.lineTo(-6, -2); ctx.lineTo(-8, -2); ctx.closePath();
      ctx.fillStyle = '#f5a524';
      ctx.strokeStyle = '#0f2440';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
    // Joueur : flèche tournée dans la direction regardée (nord en haut).
    const [px, py] = toScreen(p.x, p.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(u, u);
    ctx.rotate(-player.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(8, 8); ctx.lineTo(0, 4); ctx.lineTo(-8, 8); ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1f5fd1';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fill();
    ctx.restore();

    this.drawTarget(toScreen, W, Hc, u);

    // Coordonnées : sous le curseur s'il est sur la carte, sinon celles du joueur.
    const at = this.cursor ? screenToWorld(view, this.cursor.sx, this.cursor.sy) : { x: p.x, z: p.z };
    const bx = Math.floor(at.x), bz = Math.floor(at.z);
    const key = `${this.cursor ? '' : 'moi '}${bx} ${bz}`;
    if (key !== this.lastCoords) {
      this.lastCoords = key;
      const place = this.placeAt?.(bx, bz);
      this.coordsEl.textContent = `${this.cursor ? '' : 'Toi · '}X ${bx} · Z ${bz}${place ? ` · ${place}` : ''}`;
    }
  }
}
