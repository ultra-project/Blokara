// HUD en jeu : barre des blocs, barres de vie / armure / faim / oxygène, nom de l'objet tenu,
// horloge du jour, boussole, coordonnées, FPS, titre du lieu (biome, dimension), messages,
// objets ramassés, recharge d'attaque, flash de dégâts et vignette de santé basse, débogage F3.
import { slotInner, itemName } from './InventoryScreen.js';
import { MAX_HEALTH, MAX_HUNGER, MAX_AIR } from '../player/Vitals.js';
import { iconURL } from '../items/icons.js';
import { icon } from './icons.js';
import { skyState } from './SkyClock.js';

const $ = (id) => document.getElementById(id);

export const ICONS = {
  heart: `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#ff5d73" stroke="#0b0f19" stroke-width="2.2" stroke-linejoin="round" d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/><path fill="#fff" opacity=".55" d="M6.5 7.5c1-.9 2.3-.8 3 .2-1.2.1-2 .7-2.5 1.6-.6-.3-.9-1.2-.5-1.8Z"/></svg>`,
  apple: `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#ffb347" stroke="#0b0f19" stroke-width="2.2" stroke-linejoin="round" d="M12 7.5c-1.4-1.2-3.5-1.6-5.2-.8C4.3 7.9 3.7 11 4.6 14c1 3.3 3.4 6.3 5.6 6.3 1 0 1.3-.5 1.8-.5s.8.5 1.8.5c2.2 0 4.6-3 5.6-6.3.9-3-.3-6.1-2.2-7.3-1.7-.8-3.8-.4-5.2.8Z"/><path fill="none" stroke="#0b0f19" stroke-width="2.2" stroke-linecap="round" d="M12 7.5c0-2 .8-3.6 2.4-4.5"/><path fill="#5fe3b4" stroke="#0b0f19" stroke-width="1.6" d="M13 5.5c1.5-1.6 3.4-1.8 4.6-1.2-.6 1.6-2.6 2.4-4.6 1.2Z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#c9d3e6" stroke="#0b0f19" stroke-width="2.2" stroke-linejoin="round" d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6Z"/><path fill="#fff" opacity=".5" d="M12 5 7 7v4c0 2 .6 3.6 1.6 4.8L12 5Z"/></svg>`,
  drop: `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#6cc6ff" stroke="#0b0f19" stroke-width="2.2" stroke-linejoin="round" d="M12 2.8c3 4 6.5 7.8 6.5 11.4a6.5 6.5 0 0 1-13 0c0-3.6 3.5-7.4 6.5-11.4Z"/><path fill="#fff" opacity=".55" d="M9 14c0-1.3.6-2.6 1.4-3.6-.1 1.3.3 2.6 1 3.6-.8.4-1.7.4-2.4 0Z"/></svg>`,
};

function bar(kind, svg, right = false) {
  return `<div class="bar ${kind}${right ? ' right' : ''}">${svg}<div class="track"><div class="fill"></div></div><span class="value"></span></div>`;
}

/** Heure lisible (« 14:20 ») à partir d'une fraction de jour (0 = minuit). */
export function clockText(fraction) {
  const minutes = Math.floor(((fraction % 1) + 1) % 1 * 24 * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Cap en degrés (0 = nord, 90 = est) à partir du lacet du joueur (0 = nord / -Z, π/2 = ouest). */
export function headingOf(yaw) {
  return ((-yaw * 180) / Math.PI % 360 + 360) % 360;
}

const COMPASS_STEP = 15; // degrés par graduation
const COMPASS_PX = 30;   // largeur d'une graduation
const CARDINALS = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' };

export class Hud {
  constructor(player) {
    this.player = player;
    this.hotbarEl = $('hotbar');
    this.barsEl = $('bars');
    this.debugEl = $('debug');
    this.itemNameEl = $('item-name');
    this.toastsEl = $('toasts');
    this.pickupsEl = $('pickups');
    this.hurtEl = $('hurt');
    this.vignetteEl = $('vignette');
    this.chargeEl = $('attack-charge');
    this.timeEl = $('hud-time');
    this.coordsEl = $('hud-coords');
    this.fpsEl = $('hud-fps');
    this.compassStrip = document.querySelector('#compass .compass-strip');
    this.placeEl = $('place-title');
    this.debugVisible = false;
    this.lastBars = '';
    this.context = null;
    this.settings = { showCoords: false, showFps: false, showCompass: true };
    this.barsEl.innerHTML = bar('health', ICONS.heart) + bar('hunger', ICONS.apple, true) + bar('armor', ICONS.shield) + bar('air', ICONS.drop, true);
    this.bars = {
      health: this.barsEl.querySelector('.health'),
      hunger: this.barsEl.querySelector('.hunger'),
      air: this.barsEl.querySelector('.air'),
      armor: this.barsEl.querySelector('.armor'),
    };
    // Boussole : graduations de -360° à +720° pour pouvoir défiler sans couture.
    let strip = '';
    for (let d = -360; d <= 720; d += COMPASS_STEP) {
      const n = ((d % 360) + 360) % 360;
      const c = CARDINALS[n];
      strip += c ? `<span class="card${n === 0 ? ' n' : ''}">${c}</span>` : `<span>${n % 45 === 0 ? n : '·'}</span>`;
    }
    this.compassStrip.innerHTML = strip;
    this.renderHotbar();
    player.onHotbarChange = () => { this.renderHotbar(); this.showItemName(); };
  }

  /** ctx : { cycle, dayLength, fixedTime, getPlace() → { title, subtitle } | null, getFps() } */
  setContext(ctx) {
    this.context = ctx;
  }

  applySettings(o) {
    this.settings = { ...this.settings, ...o };
    this.coordsEl.classList.toggle('hidden', !this.settings.showCoords);
    this.fpsEl.classList.toggle('hidden', !this.settings.showFps);
    document.body.classList.toggle('no-compass', !this.settings.showCompass);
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

  /** Chaque image : barres (mises à jour seulement si elles changent), horloge, boussole… */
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
      // L'oxygène n'apparaît que lorsqu'il diminue (sous l'eau).
      this.bars.air.classList.toggle('off', v.air >= MAX_AIR);
      this.setBar(this.bars.armor, armor, 20);
      this.bars.armor.classList.toggle('off', armor <= 0);
      const low = !creative && v.health <= 4 && !p.dead;
      this.barsEl.classList.toggle('low', low);
      this.vignetteEl.classList.toggle('on', low);
    }
    const charge = p.attackCharge;
    this.chargeEl.style.display = charge < 1 ? 'block' : 'none';
    this.chargeEl.firstElementChild.style.width = `${Math.round(charge * 100)}%`;

    const ctx = this.context;
    if (!ctx) return;
    this.updateElise(ctx);
    // Horloge : texte « Jour 3 · 14:20 · après-midi », sans fond.
    const frac = ctx.fixedTime ?? ctx.cycle.dayFraction;
    const day = Math.floor(ctx.cycle.time / ctx.dayLength) + 1;
    const text = ctx.fixedTime !== undefined ? `Jour ${day} · plein jour` : `Jour ${day} · ${clockText(frac)} · ${skyState(frac).period}`;
    if (text !== this.lastTime) { this.lastTime = text; this.timeEl.textContent = text; }
    if (this.settings.showCoords) {
      const pos = p.position;
      const c = `${Math.floor(pos.x)} ${Math.floor(pos.y)} ${Math.floor(pos.z)}`;
      if (c !== this.lastCoords) { this.lastCoords = c; this.coordsEl.textContent = `XYZ ${c}`; }
    }
    if (this.settings.showFps) {
      const f = `${ctx.getFps()} FPS`;
      if (f !== this.lastFps) { this.lastFps = f; this.fpsEl.textContent = f; }
    }
    if (this.settings.showCompass) {
      const h = headingOf(p.yaw);
      const offset = ((h + 360) / COMPASS_STEP) * COMPASS_PX + COMPASS_PX / 2;
      this.compassStrip.style.transform = `translateX(${-offset}px)`;
    }
    // Titre du lieu quand on change de biome (vérifié deux fois par seconde).
    const now = performance.now();
    if (now - (this.lastPlaceCheck ?? 0) > 500 && ctx.getPlace) {
      this.lastPlaceCheck = now;
      const place = ctx.getPlace();
      if (place && place.title !== this.lastPlace) {
        // On attend que le biome se confirme un instant avant de l'annoncer.
        if (this.pendingPlace === place.title && now - this.pendingSince > 1200) {
          this.lastPlace = place.title;
          this.showPlace(place.title, place.subtitle);
        } else if (this.pendingPlace !== place.title) {
          this.pendingPlace = place.title;
          this.pendingSince = now;
        }
      }
    }
  }

  /**
   * Élise : barre de vie du boss (ctx.getBoss() → { name, hp, maxHp, enraged } | null) et, mandat d'arrêt en
   * main, la piste du prévenu en fuite (ctx.getTracker() → { distance, direction } | null).
   */
  updateElise(ctx) {
    const boss = ctx.getBoss?.() ?? null;
    if (boss || this.bossEl) {
      if (!this.bossEl) {
        this.bossEl = document.createElement('div');
        this.bossEl.id = 'boss-bar';
        this.bossEl.innerHTML = '<strong></strong><div class="track"><div class="fill"></div></div>';
        document.body.appendChild(this.bossEl);
      }
      this.bossEl.classList.toggle('show', !!boss);
      if (boss) {
        const sig = `${boss.name}|${Math.ceil(boss.hp)}|${boss.enraged}`;
        if (sig !== this.lastBoss) {
          this.lastBoss = sig;
          this.bossEl.querySelector('strong').textContent = boss.enraged ? `${boss.name} — furieux` : boss.name;
          this.bossEl.querySelector('.fill').style.width = `${Math.max(0, Math.min(1, boss.hp / boss.maxHp)) * 100}%`;
          this.bossEl.classList.toggle('enraged', !!boss.enraged);
        }
      }
    }
    const track = ctx.getTracker?.() ?? null;
    if (track || this.trackEl) {
      if (!this.trackEl) {
        this.trackEl = document.createElement('div');
        this.trackEl.id = 'warrant-tracker';
        document.body.appendChild(this.trackEl);
      }
      const text = track ? `Prévenu en fuite · ${track.distance} blocs ${track.direction}` : '';
      if (text !== this.lastTrack) { this.lastTrack = text; this.trackEl.textContent = text; }
      this.trackEl.classList.toggle('show', !!track);
    }
  }

  showPlace(title, subtitle = '') {
    this.placeEl.querySelector('strong').textContent = title;
    this.placeEl.querySelector('small').textContent = subtitle;
    this.placeEl.classList.remove('show');
    void this.placeEl.offsetWidth;
    this.placeEl.classList.add('show');
    clearTimeout(this.placeTimer);
    this.placeTimer = setTimeout(() => this.placeEl.classList.remove('show'), 3200);
  }

  flashHurt() {
    this.hurtEl.classList.remove('show');
    void this.hurtEl.offsetWidth; // relance l'animation
    this.hurtEl.classList.add('show');
  }

  /** Message en haut à droite. kind : 'info' (ambre), 'ok' (menthe), 'warn' (rose). */
  toast(text, kind = 'info', iconName) {
    const cls = kind === 'ok' ? 'mint' : kind === 'warn' ? 'rose' : '';
    const ico = iconName ?? (kind === 'ok' ? 'sparkle' : kind === 'warn' ? 'info' : 'info');
    // Même message déjà affiché : on le prolonge au lieu de l'empiler.
    const existing = [...this.toastsEl.children].find((el) => el.dataset.text === String(text));
    if (existing) { clearTimeout(existing._t); existing.classList.remove('out'); this.scheduleOut(existing, 2600); return; }
    const el = document.createElement('div');
    el.className = `toast ${cls}`;
    el.dataset.text = String(text);
    el.innerHTML = `${icon(ico)}<span></span>`;
    el.querySelector('span').textContent = text;
    this.toastsEl.appendChild(el);
    while (this.toastsEl.children.length > 4) this.toastsEl.firstChild.remove();
    this.scheduleOut(el, 2600);
  }

  scheduleOut(el, ms) {
    el._t = setTimeout(() => { el.classList.add('out'); el._t = setTimeout(() => el.remove(), 400); }, ms);
  }

  /** Objet ramassé : « +3 Bûche de chêne », les ramassages successifs du même objet s'additionnent. */
  pickup(id, count) {
    let el = [...this.pickupsEl.children].find((e) => e.dataset.id === id && !e.classList.contains('out'));
    if (!el) {
      el = document.createElement('div');
      el.className = 'pickup';
      el.dataset.id = id;
      el.dataset.count = '0';
      el.innerHTML = `<img src="${iconURL(id)}" alt=""><span><b></b> </span>`;
      el.querySelector('span').append(itemName(id));
      this.pickupsEl.appendChild(el);
      while (this.pickupsEl.children.length > 5) this.pickupsEl.firstChild.remove();
    }
    el.dataset.count = String(Number(el.dataset.count) + count);
    el.querySelector('b').textContent = `+${el.dataset.count}`;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.classList.add('out'); el._t = setTimeout(() => el.remove(), 500); }, 2400);
  }

  toggleDebug() {
    this.debugVisible = !this.debugVisible;
    this.debugEl.classList.toggle('hidden', !this.debugVisible);
  }

  updateDebug(lines) {
    if (this.debugVisible) this.debugEl.textContent = lines.join('\n');
  }
}
