// Écran d'enchantement animé : bandeau de runes qui défile dans chaque offre, et explosion de runes
// carrées autour de l'objet quand l'enchantement réussit (onde carrée, éclair violet sur le cadre).
// Les glyphes sont dessinés une fois sur un petit canevas (5×5 cases, symétriques, comme les runes
// des particules) et servent de masque CSS : nets en pixels à toutes les tailles.

const GLYPHS = 16;
let sheet = null;
let glyphs = null;

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0; return s / 4294967296; };
}

/** Dessine un glyphe 5×5 symétrique (trait central toujours relié) en (ox, oy). */
function drawGlyph(g, ox, oy, r) {
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      const on = x === 2 ? (y === 0 || y === 4 || r() < 0.75) : r() < 0.45;
      if (!on) continue;
      g.fillRect(ox + x, oy + y, 1, 1);
      g.fillRect(ox + 4 - x, oy + y, 1, 1);
    }
  }
}

function build() {
  if (sheet || typeof document === 'undefined') return;
  const r = rng(1337);
  // Bandeau : glyphes de 5 cases séparés d'une case, sur 7 cases de haut.
  const c = document.createElement('canvas');
  c.width = GLYPHS * 6; c.height = 7;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  for (let i = 0; i < GLYPHS; i++) drawGlyph(g, i * 6, 1, r);
  sheet = c.toDataURL();
  glyphs = [];
  for (let i = 0; i < 8; i++) {
    const one = document.createElement('canvas');
    one.width = 7; one.height = 7;
    const o = one.getContext('2d');
    o.fillStyle = '#fff';
    drawGlyph(o, 1, 1, r);
    glyphs.push(one.toDataURL());
  }
}

/** URL du bandeau de runes (masque CSS). */
export function runeSheetURL() {
  build();
  return sheet ?? '';
}

/** Bandeau de runes d'une offre : chaque offre a son propre décalage et sa vitesse. */
export function offerRunes(i) {
  build();
  if (!sheet) return '';
  return `<span class="offer-runes" style="--runes:url(${sheet});--shift:${(i * 37) % 96}px;--speed:${6 + i * 1.7}s"></span>`;
}

/**
 * Explosion de runes autour de `slot` (élément de la case de l'objet) dans `frame` (le cadre de
 * l'écran). `power` 0..1 : nombre et portée des runes.
 */
export function enchantBurstUI(slot, frame, power = 0.5) {
  build();
  if (!slot || !frame || !glyphs) return;
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  frame.classList.remove('ench-flash');
  slot.classList.remove('ench-pop');
  void slot.offsetWidth; // relance l'animation CSS
  frame.classList.add('ench-flash');
  slot.classList.add('ench-pop');
  setTimeout(() => { frame.classList.remove('ench-flash'); slot.classList.remove('ench-pop'); }, 1300);
  if (reduce) return;
  const box = slot.getBoundingClientRect();
  const host = frame.getBoundingClientRect();
  const zoom = host.width / (frame.offsetWidth || host.width) || 1;
  const cx = (box.left + box.width / 2 - host.left) / zoom, cy = (box.top + box.height / 2 - host.top) / zoom;
  const layer = document.createElement('div');
  layer.className = 'ench-burst';
  // Deux ondes carrées.
  for (let i = 0; i < 2; i++) {
    const w = document.createElement('i');
    w.className = 'ench-wave';
    w.style.cssText = `left:${cx}px;top:${cy}px;animation-delay:${i * 0.14}s`;
    layer.appendChild(w);
  }
  const n = Math.round(14 + power * 14);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 60 + Math.random() * (70 + power * 90);
    const s = document.createElement('i');
    s.className = 'ench-rune';
    const size = 14 + Math.round(Math.random() * 3) * 4;
    s.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;--g:url(${glyphs[i % glyphs.length]});`
      + `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 20}px;--rot:${Math.round((Math.random() - 0.5) * 4) * 45}deg;`
      + `animation-delay:${(Math.random() * 0.12).toFixed(2)}s;--hue:${i % 3 === 0 ? '#ff9af0' : '#b47aff'}`;
    layer.appendChild(s);
  }
  // Éclats carrés.
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 120;
    const s = document.createElement('i');
    s.className = 'ench-chip';
    s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${(Math.random() * 0.1).toFixed(2)}s`;
    layer.appendChild(s);
  }
  frame.appendChild(layer);
  setTimeout(() => layer.remove(), 1600);
}
