// Minicarte carrée en haut à droite : le terrain vu du dessus autour du joueur, qui tourne avec lui (ce qui
// est devant toi est toujours en haut). Le « N » sur le bord indique le nord, les points montrent les
// créatures proches (rouge = hostile). Touche M : taille normale ↔ agrandie ; option pour la masquer.
//
// Chaque chunk est peint une fois dans une petite image 16 × 16 (une couleur par colonne : le bloc le
// plus haut, assombri ou éclairci selon le relief), refaite seulement quand le chunk change. Les
// images sont ensuite posées sur le canvas à chaque image, tournées et agrandies.
import { BLOCK_DEFS } from '../world/blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y } from '../world/constants.js';

const AIR_COLOR = [18, 24, 38];
/** Rayon visible (en blocs) selon la taille de la carte. */
export const MINIMAP_SIZES = {
  normal: { px: 168, radius: 48 },
  large: { px: 260, radius: 96 },
};
const TILES_PER_FRAME = 6;
const MAX_TILES = 8000;   // images de chunks gardées (≈ 2 Mo) pour la carte des zones explorées // chunks peints au plus par image (évite les à-coups en arrivant)

/** Le bloc compte-t-il pour la carte ? Air, plantes, torches… (traversables) sont ignorés. */
function visible(def) {
  if (!def || def.layer === 'air' || !def.colors) return false;
  return def.liquid || def.collision !== false;
}

/**
 * Plus haut bloc visible de chaque colonne d'un chunk (à partir de `startY` vers le bas).
 * Renvoie { ids, heights, depths } : 256 entrées, index lx * 16 + lz ; `depths` = profondeur d'eau.
 */
export function scanColumns(data, startY = MAX_Y) {
  const ids = new Uint16Array(S * S);
  const heights = new Int16Array(S * S).fill(MIN_Y - 1);
  const depths = new Uint8Array(S * S);
  const top = Math.min(MAX_Y, startY) - MIN_Y;
  for (let col = 0; col < S * S; col++) {
    const base = col * H; // les 384 blocs d'une colonne se suivent dans le tableau du chunk
    for (let i = top; i >= 0; i--) {
      const def = BLOCK_DEFS[data[base + i]];
      if (!visible(def)) continue;
      if (def.liquid && def.layer === 'liquid') {
        // Eau : on garde sa couleur, mais on mesure la profondeur pour la foncer.
        let d = 0;
        while (i - d > 0 && BLOCK_DEFS[data[base + i - d]]?.layer === 'liquid' && d < 24) d++;
        depths[col] = d;
      }
      ids[col] = data[base + i];
      heights[col] = i + MIN_Y;
      break;
    }
  }
  return { ids, heights, depths };
}

/** Couleur RGB (0..255) d'une colonne : couleur du dessus du bloc, ombrée par le relief. */
export function columnColor(id, height, northHeight, depth = 0) {
  const def = BLOCK_DEFS[id];
  if (!def || height < MIN_Y) return AIR_COLOR;
  let [r, g, b] = def.top;
  if (depth > 0) {
    const k = Math.max(0.45, 1 - depth * 0.05); // plus c'est profond, plus c'est sombre
    return [r * 255 * k, g * 255 * k, b * 255 * k].map(Math.round);
  }
  // Relief : une pente qui monte vers le sud est éclairée, une qui descend est dans l'ombre.
  const diff = northHeight === undefined ? 0 : Math.max(-4, Math.min(4, height - northHeight));
  const k = 1 + diff * 0.07;
  return [r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, c * 255 * k))));
}

/** Pixels RGBA (16 × 16, ligne = z, colonne = x) d'un chunk, prêts pour un ImageData. */
export function chunkPixels(data, startY = MAX_Y) {
  const { ids, heights, depths } = scanColumns(data, startY);
  const px = new Uint8ClampedArray(S * S * 4);
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const col = lx * S + lz;
      const north = lz > 0 ? heights[col - 1] : undefined;
      const [r, g, b] = columnColor(ids[col], heights[col], north, depths[col]);
      const o = (lz * S + lx) * 4;
      px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
    }
  }
  return px;
}

export class Minimap {
  /**
   * @param {object} o
   * @param {HTMLElement} o.root  conteneur #minimap (contient un <canvas>)
   * @param {object} o.world      monde (chunks)
   * @param {object} o.player     joueur (position, yaw)
   * @param {() => object[]} [o.getMobs]  créatures à afficher
   * @param {boolean} [o.ceiling] dimension à plafond (Fournaise) : la carte part de la tête du joueur
   */
  constructor({ root, world, player, getMobs = () => [], ceiling = false }) {
    this.root = root;
    this.canvas = root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.world = world;
    this.player = player;
    this.getMobs = getMobs;
    this.ceiling = ceiling;
    this.tiles = new Map(); // « cx,cz » -> { canvas, version, startY }
    this.size = 'normal';
    this.enabled = true;
    this.northEl = root.querySelector('.minimap-n');
    this.applySize();
  }

  setEnabled(on) {
    this.enabled = on;
    this.root.classList.toggle('hidden', !on);
    document.body.classList.toggle('has-minimap', on);
  }

  /** Maj + M : normale ↔ agrandie. Renvoie la nouvelle taille. */
  toggleSize() {
    this.size = this.size === 'normal' ? 'large' : 'normal';
    this.applySize();
    return this.size;
  }

  applySize() {
    const { px } = MINIMAP_SIZES[this.size];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.canvas.height = Math.round(px * dpr);
    this.canvas.style.width = this.canvas.style.height = `${px}px`;
    this.root.style.setProperty('--minimap-size', `${px}px`);
    this.root.classList.toggle('large', this.size === 'large');
    document.body.classList.toggle('minimap-large', this.size === 'large');
  }

  /** Image 16 × 16 d'un chunk, refaite si le chunk a changé (dans la limite du budget par image). */
  tile(cx, cz, startY) {
    const key = `${cx},${cz}`;
    let t = this.tiles.get(key);
    const chunk = this.world.getChunk(cx, cz);
    // Chunk déchargé : on garde l'image déjà peinte (zone explorée, pour la carte du monde).
    if (!chunk?.ready || !chunk.data) return t?.canvas ?? null;
    if (t && t.version === chunk.version && t.startY === startY) return t.canvas;
    if (this.budget <= 0) return t?.canvas ?? null; // l'ancienne image en attendant
    this.budget--;
    this.paints = (this.paints ?? 0) + 1; // la carte du monde sait ainsi quand se redessiner
    if (!t) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = S;
      t = { canvas, ctx: canvas.getContext('2d') };
      this.tiles.set(key, t);
    }
    t.version = chunk.version;
    t.startY = startY;
    t.ctx.putImageData(new ImageData(chunkPixels(chunk.data, startY), S, S), 0, 0);
    return t.canvas;
  }

  /** Hauteur de départ du balayage : tout en haut, ou au-dessus du joueur sous un plafond. */
  startYFor(y) {
    // Fournaise : on part juste au-dessus du joueur pour voir sous le plafond (par paliers de 4).
    return this.ceiling ? Math.min(MAX_Y, Math.floor(y / 4) * 4 + 6) : MAX_Y;
  }

  /** Les zones explorées restent en mémoire ; au-delà de MAX_TILES, on oublie les plus lointaines. */
  prune(pcx, pcz) {
    if (this.tiles.size <= MAX_TILES) return;
    const far = [...this.tiles.keys()].map((key) => {
      const [cx, cz] = key.split(',').map(Number);
      return [key, Math.max(Math.abs(cx - pcx), Math.abs(cz - pcz))];
    }).sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < this.tiles.size - MAX_TILES * 0.9 && i < far.length; i++) this.tiles.delete(far[i][0]);
  }

  update() {
    if (!this.enabled) return;
    const { px, radius } = MINIMAP_SIZES[this.size];
    const ctx = this.ctx;
    const w = this.canvas.width;
    const scale = w / (radius * 2); // pixels du canvas par bloc
    const p = this.player.position;
    const yaw = this.player.yaw;
    const startY = this.startYFor(p.y);
    this.budget = TILES_PER_FRAME;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, w);
    ctx.save();
    ctx.fillStyle = `rgb(${AIR_COLOR.join(',')})`;
    ctx.fillRect(0, 0, w, w);
    ctx.imageSmoothingEnabled = false;
    // Repère : centre = joueur, la direction regardée vers le haut.
    ctx.translate(w / 2, w / 2);
    ctx.rotate(yaw);
    ctx.scale(scale, scale);
    ctx.translate(-p.x, -p.z);
    const reach = Math.ceil((radius * Math.SQRT2) / S);
    const pcx = Math.floor(p.x / S), pcz = Math.floor(p.z / S);
    // Du centre vers le bord : les chunks proches sont peints en premier.
    const order = [];
    for (let dx = -reach; dx <= reach; dx++) for (let dz = -reach; dz <= reach; dz++) order.push([dx, dz, dx * dx + dz * dz]);
    order.sort((a, b) => a[2] - b[2]);
    for (const [dx, dz] of order) {
      const img = this.tile(pcx + dx, pcz + dz, startY);
      // +0.02 : évite de fines lignes entre les chunks une fois agrandis et tournés.
      if (img) ctx.drawImage(img, (pcx + dx) * S, (pcz + dz) * S, S + 0.02, S + 0.02);
    }
    // Créatures proches : petits points (rouge = hostile, blanc = paisible).
    const dot = 2.6 / scale * (w / px);
    for (const m of this.getMobs()) {
      if (m.dead || m.removed) continue;
      const q = m.position;
      const dx = q.x - p.x, dz = q.z - p.z;
      if (dx * dx + dz * dz > 2 * radius * radius) continue; // coins du carré compris
      ctx.beginPath();
      ctx.arc(q.x, q.z, dot, 0, Math.PI * 2);
      ctx.fillStyle = m.hostile ? '#ff4d5e' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = dot * 0.5;
      ctx.strokeStyle = 'rgba(15, 36, 64, 0.8)';
      ctx.stroke();
    }
    ctx.restore();

    // Joueur : flèche fixe au centre, pointe vers le haut.
    const u = w / px; // pixels du canvas par pixel CSS
    ctx.save();
    ctx.translate(w / 2, w / 2);
    ctx.scale(u, u);
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(6, 6); ctx.lineTo(0, 3); ctx.lineTo(-6, 6); ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1f5fd1';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fill();
    ctx.restore();

    // « N » sur le bord, du côté du nord (−Z) une fois la carte tournée.
    // Sur le bord du carré : on prolonge la direction du nord jusqu'au côté le plus proche.
    const sx = Math.sin(yaw), sy = -Math.cos(yaw);
    const r = (px / 2 - 2) / Math.max(Math.abs(sx), Math.abs(sy));
    this.northEl.style.transform = `translate(${sx * r}px, ${sy * r}px)`;
    if ((this.frame = (this.frame ?? 0) + 1) % 120 === 0) this.prune(pcx, pcz);
  }
}
