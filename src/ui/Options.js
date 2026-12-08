// Options (depuis l'écran titre ou la pause), en quatre onglets : affichage, interface, contrôles,
// sons et partie. Réglages persistés dans le navigateur (try/catch : stockage parfois indisponible).
import { icon, decorate } from './icons.js';
import { lang } from '../i18n.js';

const KEY = 'blokara.options';
const VOLUME_LABELS = { general: 'Volume général', musique: 'Musique', blocs: 'Blocs', creatures: 'Créatures', joueur: 'Joueur', ambiance: 'Ambiance' };
export const DEFAULT_OPTIONS = {
  renderDistance: 8, fov: 75, sensitivity: 1, invertY: false,
  uiScale: 1, showFps: false, showCoords: false, showCompass: true,
};
const DIFFICULTIES = [
  ['paisible', 'Aucun monstre, la vie remonte seule'],
  ['facile', 'Dégâts réduits'],
  ['normal', 'L\'aventure telle que prévue'],
  ['difficile', 'Dégâts augmentés, faim impitoyable'],
];

export function loadOptions() {
  try {
    return { ...DEFAULT_OPTIONS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULT_OPTIONS };
  }
}

export function saveOptions(o) {
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* stockage indisponible : réglages non retenus */ }
}

const FORMATS = {
  renderDistance: (v) => `${v} chunks`,
  fov: (v) => `${v}°`,
  sensitivity: (v) => `${Math.round(v * 100)} %`,
  uiScale: (v) => `${Math.round(v * 100)} %`,
};

const TABS = [
  ['affichage', 'Affichage', 'eye'],
  ['interface', 'Interface', 'cube'],
  ['controles', 'Contrôles', 'mouse'],
  ['sons', 'Sons', 'sound'],
  ['partie', 'Partie', 'sword'],
];

export class Options {
  /** apply(options) applique les réglages ; getAudio() rend le moteur audio ou null. */
  constructor({ apply, getAudio, getDifficulty, setDifficulty, onClose }) {
    this.apply = apply;
    this.getAudio = getAudio;
    this.getDifficulty = getDifficulty;
    this.setDifficulty = setDifficulty;
    this.onClose = onClose;
    this.tab = 'affichage';
    this.options = loadOptions();
    this.root = document.getElementById('options');
    this.body = this.root.querySelector('.opt-body');
    this.tabsEl = this.root.querySelector('.opt-tabs');
    decorate(this.root);
    this.root.addEventListener('input', (e) => this.onInput(e));
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { this.close(); return; }
      if (e.target === this.root) { this.close(); return; }
      const tab = e.target.closest('[data-tab]');
      if (tab) { this.tab = tab.dataset.tab; this.build(); return; }
      const d = e.target.closest('[data-difficulty]');
      if (d) { this.setDifficulty(d.dataset.difficulty); this.build(); return; }
      const sw = e.target.closest('[data-toggle]');
      if (sw) { this.set(sw.dataset.toggle, !this.options[sw.dataset.toggle]); this.build(); return; }
      const l = e.target.closest('[data-lang]');
      if (l && l.dataset.lang !== lang) {
        try { localStorage.setItem('blokara.lang', l.dataset.lang); } catch { /* ignoré */ }
        const url = new URL(location.href);
        url.searchParams.set('lang', l.dataset.lang);
        location.href = url.toString();
        return;
      }
      if (e.target.closest('[data-reset]')) {
        this.options = { ...DEFAULT_OPTIONS };
        saveOptions(this.options);
        this.apply(this.options);
        this.build();
      }
    });
    this.apply(this.options);
  }

  get isOpen() {
    return !this.root.classList.contains('hidden');
  }

  /** onClose facultatif : où revenir en fermant (écran titre ou pause). */
  open(onClose) {
    if (onClose) this.onClose = onClose;
    this.build();
    this.root.classList.remove('hidden');
  }

  close() {
    this.root.classList.add('hidden');
    this.onClose();
  }

  set(key, value) {
    this.options[key] = value;
    saveOptions(this.options);
    this.apply(this.options);
  }

  slider(key, label, min, max, step, value, format, hint = '') {
    const fill = ((value - min) / (max - min)) * 100;
    return `<label class="opt"><span class="opt-label">${label}${hint ? `<small>${hint}</small>` : ''}</span>
      <input type="range" data-key="${key}" min="${min}" max="${max}" step="${step}" value="${value}" style="--fill:${fill}%">
      <span class="opt-value" data-value="${key}">${format(value)}</span></label>`;
  }

  toggle(key, label, hint = '') {
    return `<div class="opt"><span class="opt-label">${label}${hint ? `<small>${hint}</small>` : ''}</span><span></span>
      <button class="switch${this.options[key] ? ' on' : ''}" data-toggle="${key}" role="switch" aria-checked="${!!this.options[key]}" aria-label="${label}"></button></div>`;
  }

  build() {
    const o = this.options;
    this.tabsEl.innerHTML = TABS.map(([id, label, ico]) =>
      `<button class="seg-tab${id === this.tab ? ' active' : ''}" data-tab="${id}">${icon(ico)}${label}</button>`).join('');
    let html = '';
    if (this.tab === 'affichage') {
      html = this.slider('renderDistance', 'Distance de rendu', 2, 16, 1, o.renderDistance, FORMATS.renderDistance, 'Plus loin = plus beau, mais plus lourd')
        + this.slider('fov', 'Champ de vision', 50, 110, 1, o.fov, FORMATS.fov, 'Angle de vue de la caméra');
    } else if (this.tab === 'interface') {
      html = this.slider('uiScale', 'Taille de l\'interface', 0.75, 1.3, 0.05, o.uiScale, FORMATS.uiScale)
        + this.toggle('showCompass', 'Boussole', 'En haut de l\'écran')
        + this.toggle('showCoords', 'Coordonnées', 'Position X Y Z à côté de l\'horloge')
        + this.toggle('showFps', 'Images par seconde', 'Compteur de FPS')
        + `<div class="opt"><span class="opt-label">Langue<small>Recharge la page</small></span><div class="opt-choices">
          ${[['fr', 'Français'], ['en', 'English']].map(([id, l]) => `<button class="choice${id === lang ? ' active' : ''}" data-lang="${id}">${l}</button>`).join('')}
          </div></div>`;
    } else if (this.tab === 'controles') {
      html = this.slider('sensitivity', 'Sensibilité', 0.2, 2.5, 0.05, o.sensitivity, FORMATS.sensitivity)
        + this.toggle('invertY', 'Inverser l\'axe vertical', 'Pousser la souris vers le haut fait regarder en bas');
    } else if (this.tab === 'sons') {
      const audio = this.getAudio();
      html = audio?.getVolume
        ? ['general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance'].map((c) =>
          this.slider(`vol:${c}`, VOLUME_LABELS[c] ?? `Volume ${c}`, 0, 1, 0.05, audio.getVolume(c) ?? 1, (v) => `${Math.round(v * 100)} %`)).join('')
        : '<p class="empty-note">Le son démarre au premier clic dans le jeu.</p>';
    } else if (this.tab === 'partie') {
      const diff = this.getDifficulty();
      html = `<div class="opt-sep">Difficulté</div>` + DIFFICULTIES.map(([d, hint]) =>
        `<div class="opt"><span class="opt-label" style="text-transform:capitalize">${d}<small>${hint}</small></span><span></span>
          <button class="switch${d === diff ? ' on' : ''}" data-difficulty="${d}" role="radio" aria-checked="${d === diff}" aria-label="${d}"></button></div>`).join('');
    }
    this.body.innerHTML = html;
  }

  onInput(e) {
    const key = e.target.dataset.key;
    if (!key) return;
    const v = Number(e.target.value);
    e.target.style.setProperty('--fill', `${((v - e.target.min) / (e.target.max - e.target.min)) * 100}%`);
    const fmt = this.root.querySelector(`[data-value="${CSS.escape(key)}"]`);
    if (key.startsWith('vol:')) {
      this.getAudio()?.setVolume?.(key.slice(4), v);
      if (fmt) fmt.textContent = `${Math.round(v * 100)} %`;
      return;
    }
    if (fmt) fmt.textContent = FORMATS[key](v);
    this.set(key, v);
  }
}
