// HUD en jeu (cahier des charges §11.1) : barre d'action, cœurs, faim, bulles d'air,
// indicateur de recharge d'attaque, flash de dégâts, débogage F3, messages.
import { slotInner, itemName } from './InventoryScreen.js';
import { MAX_AIR } from '../player/Vitals.js';

const $ = (id) => document.getElementById(id);

// Petites icônes 9×9 dessinées en pixel-art (o = contour, x = couleur, w = reflet, d = vide).
const HUD_MASKS = {
  heart: ['.oo...oo.', 'oxxo.oxxo', 'oxwxoxxxo', 'oxxxxxxxo', 'oxxxxxxxo', '.oxxxxxo.', '..oxxxo..', '...oxo...', '....o....'],
  shank: ['....ooo..', '...oxxxo.', '..oxxxxxo', '..oxwxxxo', '...oxxxo.', '..owoooo.', '.owwo....', 'owwo.....', '.oo......'],
  bubble: ['..ooooo..', '.oxxxxxo.', 'oxwxxxxxo', 'oxwxxxxxo', 'oxxxxxxxo', 'oxxxxxxxo', 'oxxxxxxxo', '.oxxxxxo.', '..ooooo..'],
};

function hudIcon(mask, color, half = false, empty = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 18;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const ch = mask[y][x];
    if (ch === '.') continue;
    let col = ch === 'o' ? '#1a1410' : ch === 'w' ? '#ffffffcc' : color;
    if (ch !== 'o' && (empty || (half && x > 4))) col = '#3a3434';
    ctx.fillStyle = col;
    ctx.fillRect(x * 2, y * 2, 2, 2);
  }
  return c.toDataURL();
}

const ICONS = {
  heart: hudIcon(HUD_MASKS.heart, '#e0302a'),
  heartHalf: hudIcon(HUD_MASKS.heart, '#e0302a', true),
  heartEmpty: hudIcon(HUD_MASKS.heart, '#e0302a', false, true),
  shank: hudIcon(HUD_MASKS.shank, '#b8743a'),
  shankHalf: hudIcon(HUD_MASKS.shank, '#b8743a', true),
  shankEmpty: hudIcon(HUD_MASKS.shank, '#b8743a', false, true),
  bubble: hudIcon(HUD_MASKS.bubble, '#5aa8f0'),
};

function row(value, full, halfIcon, emptyIcon, reverse = false) {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const v = value - i * 2;
    out.push(`<img src="${v >= 2 ? full : v === 1 ? halfIcon : emptyIcon}" alt="">`);
  }
  if (reverse) out.reverse();
  return out.join('');
}

export class Hud {
  constructor(player) {
    this.player = player;
    this.hotbarEl = $('hotbar');
    this.barsEl = $('bars');
    this.debugEl = $('debug');
    this.itemNameEl = $('item-name');
    this.toastEl = $('toast');
    this.hurtEl = $('hurt');
    this.chargeEl = $('attack-charge');
    this.debugVisible = false;
    this.lastBars = '';
    this.renderHotbar();
    player.onHotbarChange = () => { this.renderHotbar(); this.showItemName(); };
  }

  renderHotbar() {
    const p = this.player;
    let html = '';
    for (let i = 0; i < 9; i++) {
      html += `<div class="slot${i === p.selected ? ' selected' : ''}">${slotInner(p.inventory.get(i))}</div>`;
    }
    this.hotbarEl.innerHTML = html;
  }

  showItemName() {
    const s = this.player.selectedStack;
    this.itemNameEl.textContent = s ? itemName(s.id) : '';
    this.itemNameEl.classList.add('show');
    clearTimeout(this.itemTimer);
    this.itemTimer = setTimeout(() => this.itemNameEl.classList.remove('show'), 1500);
  }

  /** Chaque image : barres de vie / faim / air (redessinées seulement si elles changent). */
  update() {
    const p = this.player;
    const v = p.vitals;
    const creative = p.creative;
    const air = Math.ceil((v.air / MAX_AIR) * 10);
    const sig = `${creative}|${Math.ceil(v.health)}|${v.hunger}|${air}`;
    if (sig !== this.lastBars) {
      this.lastBars = sig;
      if (creative) this.barsEl.innerHTML = '';
      else {
        const bubbles = air < 10 ? Array.from({ length: air }, () => `<img src="${ICONS.bubble}" alt="">`).join('') : '';
        this.barsEl.innerHTML = `
          <div class="bar-row"><div class="hearts">${row(Math.ceil(v.health), ICONS.heart, ICONS.heartHalf, ICONS.heartEmpty)}</div>
          <div class="bubbles">${bubbles}</div></div>
          <div class="bar-row right"><div class="food">${row(v.hunger, ICONS.shank, ICONS.shankHalf, ICONS.shankEmpty, true)}</div></div>`;
      }
    }
    // Indicateur de recharge d'attaque sous le viseur.
    const charge = p.attackCharge;
    this.chargeEl.style.display = charge < 1 ? 'block' : 'none';
    this.chargeEl.firstElementChild.style.width = `${Math.round(charge * 100)}%`;
    // Clignotement des cœurs quand la vie est basse.
    this.barsEl.classList.toggle('low', !creative && v.health <= 4);
  }

  flashHurt() {
    this.hurtEl.classList.remove('show');
    void this.hurtEl.offsetWidth; // relance l'animation
    this.hurtEl.classList.add('show');
  }

  toast(text) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 1800);
  }

  toggleDebug() {
    this.debugVisible = !this.debugVisible;
    this.debugEl.classList.toggle('hidden', !this.debugVisible);
  }

  updateDebug(lines) {
    if (this.debugVisible) this.debugEl.textContent = lines.join('\n');
  }
}
