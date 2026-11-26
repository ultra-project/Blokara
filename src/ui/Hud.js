// HUD en jeu (cahier des charges §11.1, maquette « HUD + barre des blocs ») :
// nom de l'objet tenu, barres de vie / faim / oxygène, barre des blocs, recharge d'attaque,
// flash de dégâts, débogage F3, messages.
import { slotInner, itemName } from './InventoryScreen.js';
import { MAX_HEALTH, MAX_HUNGER, MAX_AIR } from '../player/Vitals.js';

const $ = (id) => document.getElementById(id);

export const ICONS = {
  heart: `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#e8574b" stroke="#2a1c17" stroke-width="2" stroke-linejoin="round" d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/><path fill="#fff" opacity=".5" d="M6.5 7.5c1-.9 2.3-.8 3 .2-1.2.1-2 .7-2.5 1.6-.6-.3-.9-1.2-.5-1.8Z"/></svg>`,
  apple: `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#f5b921" stroke="#2a1c17" stroke-width="2" stroke-linejoin="round" d="M12 7.5c-1.4-1.2-3.5-1.6-5.2-.8C4.3 7.9 3.7 11 4.6 14c1 3.3 3.4 6.3 5.6 6.3 1 0 1.3-.5 1.8-.5s.8.5 1.8.5c2.2 0 4.6-3 5.6-6.3.9-3-.3-6.1-2.2-7.3-1.7-.8-3.8-.4-5.2.8Z"/><path fill="none" stroke="#2a1c17" stroke-width="2" stroke-linecap="round" d="M12 7.5c0-2 .8-3.6 2.4-4.5"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#b8c2cc" stroke="#2a1c17" stroke-width="2" stroke-linejoin="round" d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6Z"/><path fill="#fff" opacity=".45" d="M12 5 7 7v4c0 2 .6 3.6 1.6 4.8L12 5Z"/></svg>`,
  drop: `<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#1fa9a6" stroke="#2a1c17" stroke-width="2" stroke-linejoin="round" d="M12 2.8c3 4 6.5 7.8 6.5 11.4a6.5 6.5 0 0 1-13 0c0-3.6 3.5-7.4 6.5-11.4Z"/><path fill="#fff" opacity=".5" d="M9 14c0-1.3.6-2.6 1.4-3.6-.1 1.3.3 2.6 1 3.6-.8.4-1.7.4-2.4 0Z"/></svg>`,
};

function bar(kind, icon) {
  return `<div class="bar ${kind}">${icon}<div class="track"><div class="fill"></div></div><span class="value"></span></div>`;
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
    this.barsEl.innerHTML = bar('health', ICONS.heart) + bar('armor', ICONS.shield) + bar('hunger', ICONS.apple) + bar('air', ICONS.drop);
    this.bars = {
      health: this.barsEl.querySelector('.health'),
      hunger: this.barsEl.querySelector('.hunger'),
      air: this.barsEl.querySelector('.air'),
      armor: this.barsEl.querySelector('.armor'),
    };
    this.renderHotbar();
    player.onHotbarChange = () => { this.renderHotbar(); this.showItemName(); };
  }

  renderHotbar() {
    const p = this.player;
    let html = '';
    for (let i = 0; i < 9; i++) {
      const s = p.inventory.get(i);
      html += `<div class="slot${s ? '' : ' empty'}${i === p.selected ? ' selected' : ''}"><span class="num">${i + 1}</span>${slotInner(s)}</div>`;
    }
    this.hotbarEl.innerHTML = html;
  }

  showItemName() {
    const s = this.player.selectedStack;
    this.itemNameEl.textContent = s ? itemName(s.id) : '';
    this.itemNameEl.classList.add('show');
    clearTimeout(this.itemTimer);
    this.itemTimer = setTimeout(() => this.itemNameEl.classList.remove('show'), 2000);
  }

  setBar(el, value, max) {
    el.querySelector('.fill').style.width = `${Math.max(0, Math.min(1, value / max)) * 100}%`;
    el.querySelector('.value').textContent = Math.ceil(value);
  }

  /** Chaque image : barres (mises à jour seulement si elles changent), recharge d'attaque. */
  update() {
    const p = this.player;
    const v = p.vitals;
    const creative = p.creative;
    const armor = p.armorStats?.defense ?? 0;
    const sig = `${creative}|${Math.ceil(v.health)}|${v.hunger}|${Math.ceil(v.air)}|${armor}`;
    if (sig !== this.lastBars) {
      this.lastBars = sig;
      this.barsEl.classList.toggle('creative', creative);
      this.setBar(this.bars.health, v.health, MAX_HEALTH);
      this.setBar(this.bars.hunger, v.hunger, MAX_HUNGER);
      this.setBar(this.bars.air, v.air, MAX_AIR);
      // L'oxygène n'apparaît que lorsqu'il diminue (sous l'eau), comme les bulles du cahier des charges.
      this.bars.air.classList.toggle('off', v.air >= MAX_AIR);
      this.setBar(this.bars.armor, armor, 20);
      this.bars.armor.classList.toggle('gone', armor <= 0);
      this.barsEl.classList.toggle('low', !creative && v.health <= 4);
    }
    const charge = p.attackCharge;
    this.chargeEl.style.display = charge < 1 ? 'block' : 'none';
    this.chargeEl.firstElementChild.style.width = `${Math.round(charge * 100)}%`;
  }

  flashHurt() {
    this.hurtEl.classList.remove('show');
    void this.hurtEl.offsetWidth; // relance l'animation
    this.hurtEl.classList.add('show');
  }

  toast(text) {
    this.toastEl.innerHTML = `<span class="label-paper">${text}</span>`;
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
