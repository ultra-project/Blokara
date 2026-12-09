// Carte du monde en plein écran (touche M) : le terrain vu du dessus, nord en haut, avec le joueur,
// les créatures proches et le point de réapparition. Molette = zoom (vers le curseur), glisser =
// déplacer, double-clic ou « Recentrer » = revenir sur le joueur. M ou Échap pour fermer.
//
// Elle réutilise les images de chunks de la minicarte : tout ce qui a été chargé pendant la partie
// reste visible (zones explorées), même une fois le chunk déchargé.
import { CHUNK_SIZE as S } from '../world/constants.js';
import { icon } from './icons.js';

export const MAP_ZOOM = { min: 0.5, max: 12, start: 3 }; // pixels (CSS) par bloc
const TILES_PER_FRAME = 24;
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

  close() {
    if (!this.isOpen) return;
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

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, Hc);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(k, 0, 0, k, W / 2 - view.x * k, Hc / 2 - view.z * k);
    // Chunks visibles à l'écran.
    const x0 = Math.floor((view.x - W / 2 / k) / S), x1 = Math.floor((view.x + W / 2 / k) / S);
    const z0 = Math.floor((view.z - Hc / 2 / k) / S), z1 = Math.floor((view.z + Hc / 2 / k) / S);
    const pad = 1 / k; // un pixel de recouvrement : évite de fines lignes entre les chunks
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
