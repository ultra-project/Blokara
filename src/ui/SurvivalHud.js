// HUD de la survie approfondie : barre d'expérience et niveau (au-dessus de la barre des blocs),
// effets actifs (potions, poison, repos) en haut à gauche, fondu au noir du sommeil.
import { EFFECT_INFO, ROMAN } from '../gameplay/potions.js';

export class SurvivalHud {
  constructor(player, sleep) {
    this.player = player;
    this.sleep = sleep;
    const bottom = document.getElementById('hud-bottom');
    this.xpEl = document.createElement('div');
    this.xpEl.id = 'xp';
    this.xpEl.innerHTML = '<div class="xp-track"><div class="xp-fill"></div></div><span class="xp-level"></span>';
    bottom?.insertBefore(this.xpEl, document.getElementById('hotbar'));
    this.fillEl = this.xpEl.querySelector('.xp-fill');
    this.levelEl = this.xpEl.querySelector('.xp-level');
    this.effectsEl = document.createElement('div');
    this.effectsEl.id = 'effects';
    document.body.appendChild(this.effectsEl);
    this.fadeEl = document.createElement('div');
    this.fadeEl.id = 'sleep-fade';
    document.body.appendChild(this.fadeEl);
    this.lastXp = '';
    this.lastEffects = '';
  }

  update() {
    const p = this.player;
    const xp = `${p.creative}|${p.xp.level}|${Math.round(p.xp.progress * 200)}`;
    if (xp !== this.lastXp) {
      this.lastXp = xp;
      this.xpEl.classList.toggle('off', p.creative);
      this.fillEl.style.width = `${Math.min(100, p.xp.progress * 100)}%`;
      this.levelEl.textContent = p.xp.level;
      this.levelEl.classList.toggle('zero', p.xp.level === 0);
    }
    const list = p.vitals.effects.filter((e) => EFFECT_INFO[e.type]);
    const sig = list.map((e) => `${e.type}${e.level ?? 1}:${Math.ceil(e.seconds)}`).join('|');
    if (sig !== this.lastEffects) {
      this.lastEffects = sig;
      this.effectsEl.innerHTML = list.map((e) => {
        const info = EFFECT_INFO[e.type];
        const s = Math.ceil(e.seconds);
        const time = s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        return `<div class="effect" style="--c:${info.color}"><i></i><span>${info.name}${ROMAN[e.level ?? 1] ?? ''}</span><b>${time}</b></div>`;
      }).join('');
    }
    const fade = this.sleep?.fade ?? 0;
    this.fadeEl.style.opacity = fade.toFixed(3);
    this.fadeEl.style.display = fade > 0 ? 'block' : 'none';
  }
}
