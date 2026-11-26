import { BLOCK_DEFS, PLACEABLE } from '../world/blocks.js';
import { blockName, t } from '../i18n.js';

const $ = (id) => document.getElementById(id);

/** Aperçu CSS d'un bloc : dessus sur la moitié haute, côté en dessous. */
function swatchStyle(id) {
  const d = BLOCK_DEFS[id];
  const c = (rgb) => `rgb(${rgb.map((v) => Math.round(v * 255)).join(',')})`;
  return `background: linear-gradient(${c(d.top)} 0 35%, ${c(d.side)} 35% 100%)`;
}

export class Hud {
  constructor(player) {
    this.player = player;
    this.hotbarEl = $('hotbar');
    this.debugEl = $('debug');
    this.itemNameEl = $('item-name');
    this.toastEl = $('toast');
    this.paletteEl = $('palette');
    this.debugVisible = false;
    this.itemTimer = null;
    this.toastTimer = null;
    this.buildPalette();
    this.renderHotbar();
    player.onHotbarChange = () => { this.renderHotbar(); this.showItemName(); };
  }

  renderHotbar() {
    const p = this.player;
    this.hotbarEl.innerHTML = p.hotbar.map((id, i) => `
      <div class="slot${i === p.selected ? ' selected' : ''}">
        <span class="num">${i + 1}</span>
        <div class="swatch" style="${swatchStyle(id)}" title="${blockName(id)}"></div>
      </div>`).join('');
  }

  showItemName() {
    this.itemNameEl.textContent = blockName(this.player.selectedBlock);
    this.itemNameEl.classList.add('show');
    clearTimeout(this.itemTimer);
    this.itemTimer = setTimeout(() => this.itemNameEl.classList.remove('show'), 1500);
  }

  toast(text) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 1800);
  }

  buildPalette() {
    $('palette-title').textContent = t('palette.title');
    const grid = $('palette-grid');
    grid.innerHTML = PLACEABLE.map((id) =>
      `<button data-id="${id}"><span class="swatch" style="${swatchStyle(id)}"></span>${blockName(id)}</button>`).join('');
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-id]');
      if (!btn) return;
      this.player.hotbar[this.player.selected] = Number(btn.dataset.id);
      this.player.onHotbarChange();
      this.closePalette(true);
    });
  }

  get paletteOpen() {
    return !this.paletteEl.classList.contains('hidden');
  }

  openPalette() {
    this.paletteEl.classList.remove('hidden');
    document.exitPointerLock();
  }

  closePalette(relock) {
    this.paletteEl.classList.add('hidden');
    if (relock) this.player.lock?.();
  }

  toggleDebug() {
    this.debugVisible = !this.debugVisible;
    this.debugEl.classList.toggle('hidden', !this.debugVisible);
  }

  updateDebug(lines) {
    if (this.debugVisible) this.debugEl.textContent = lines.join('\n');
  }
}
