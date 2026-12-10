// Options (depuis l'écran titre ou la pause), en cinq onglets : affichage, interface, contrôles
// (sensibilité et touches reconfigurables), sons et partie (difficulté, tutoriel). Réglages persistés dans le navigateur (try/catch : stockage parfois indisponible).
import { icon, decorate } from './icons.js';
import { lang } from '../i18n.js';
import { keybinds, ACTIONS, RESERVED } from '../input/keybinds.js';

const KEY = 'blokara.options';
const VOLUME_LABELS = { general: 'Volume général', musique: 'Musique', blocs: 'Blocs', creatures: 'Créatures', joueur: 'Joueur', ambiance: 'Ambiance' };
export const DEFAULT_OPTIONS = {
  quality: 'auto', renderDistance: 8, fov: 75, sensitivity: 1, invertY: false,
  uiScale: 1, showFps: false, showCoords: false, showCompass: true, showMinimap: true, screamers: true,
};
const DIFFICULTIES = [
  ['paisible', 'Aucun monstre, la vie remonte seule'],
  ['facile', 'Dégâts réduits'],
  ['normal', 'L\'aventure telle que prévue'],
  ['difficile', 'Dégâts augmentés, faim impitoyable'],
];

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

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
  constructor({ apply, getAudio, getDifficulty, setDifficulty, onClose, tutorial = null, getQuality = null }) {
    this.getQuality = getQuality; // () => { levels: [{ id, label }], current: { id, label }, renderDistance }
    this.tutorial = tutorial; // { restart(), skip(), active } facultatif
    this.capturing = null; // action dont on attend la nouvelle touche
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
      const bind = e.target.closest('[data-bind]');
      if (bind) { this.capturing = this.capturing === bind.dataset.bind ? null : bind.dataset.bind; this.build(); return; }
      if (e.target.closest('[data-keys-reset]')) { keybinds.reset(); this.capturing = null; this.build(); return; }
      const tuto = e.target.closest('[data-tutorial]');
      if (tuto && this.tutorial) {
        if (tuto.dataset.tutorial === 'skip') this.tutorial.skip(); else this.tutorial.restart();
        this.build();
        return;
      }
      const q = e.target.closest('[data-quality]');
      if (q) { this.set('quality', q.dataset.quality); this.build(); return; }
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
        keybinds.reset();
        this.capturing = null;
        saveOptions(this.options);
        this.apply(this.options);
        this.build();
      }
    });
    // Capture de la nouvelle touche : avant tous les autres gestionnaires (Échap ne ferme pas les options).
    window.addEventListener('keydown', (e) => this.onCaptureKey(e), true);
    keybinds.onChange(() => { if (this.isOpen && this.tab === 'controles' && !this.capturing) this.build(); });
    this.apply(this.options);
  }

  onCaptureKey(e) {
    if (!this.capturing || !this.isOpen) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code === 'Escape') { this.capturing = null; this.build(); return; }
    if (RESERVED.has(e.code) || !e.code) { this.flash = 'Cette touche est réservée (Échap, 1 à 9).'; this.build(); return; }
    const id = this.capturing;
    const swapped = keybinds.set(id, e.code);
    this.capturing = null;
    const label = (a) => ACTIONS.find((x) => x.id === a).label;
    this.flash = swapped ? `« ${label(swapped)} » passe sur ${keybinds.labelFor(swapped)}.` : '';
    this.build();
  }

  keysHtml() {
    let html = '<div class="opt-sep">Touches</div>';
    let group = '';
    for (const a of ACTIONS) {
      if (a.group !== group) { group = a.group; html += `<div class="opt-sub">${group}</div>`; }
      const busy = this.capturing === a.id;
      const changed = keybinds.get(a.id) !== a.def;
      html += `<div class="opt opt-key"><span class="opt-label">${a.label}${a.alt.length ? `<small>aussi ${a.alt.map((c) => keybinds.label(c)).join(', ')}</small>` : ''}</span>
        <button class="key-btn${busy ? ' listening' : ''}${changed ? ' changed' : ''}" data-bind="${a.id}" aria-label="${a.label} : changer la touche">${busy ? 'Appuie sur une touche…' : `<kbd>${escapeHtml(keybinds.labelFor(a.id))}</kbd>`}</button></div>`;
    }
    const note = this.flash ? `<p class="keys-flash">${escapeHtml(this.flash)}</p>` : '';
    this.flash = '';
    return html + note + `<div class="opt-foot-row"><small>Clique sur une touche puis appuie sur la nouvelle. Échap annule.</small>
      <button class="btn btn-ghost btn-small" data-keys-reset${keybinds.isDefault() ? ' disabled' : ''}>Touches par défaut</button></div>`;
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
    this.capturing = null;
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
      const q = this.getQuality?.();
      if (q) {
        const auto = o.quality === 'auto';
        const hint = auto ? `S'adapte tout seul à ton PC · en ce moment : ${q.current.label}` : 'Niveau fixe, choisi à la main';
        html += `<div class="opt"><span class="opt-label">Qualité graphique<small>${escapeHtml(hint)}</small></span><div class="opt-choices">
          ${[{ id: 'auto', label: 'Auto' }, ...q.levels].map(({ id, label }) => `<button class="choice${id === o.quality ? ' active' : ''}" data-quality="${id}">${escapeHtml(label)}</button>`).join('')}
          </div></div>`;
      }
      const capped = q && q.renderDistance < o.renderDistance;
      html += this.slider('renderDistance', 'Distance de rendu', 2, 16, 1, o.renderDistance, FORMATS.renderDistance,
        capped ? `Limitée à ${q.renderDistance} chunks par la qualité « ${q.current.label} »` : 'Plus loin = plus beau, mais plus lourd')
        + this.slider('fov', 'Champ de vision', 50, 110, 1, o.fov, FORMATS.fov, 'Angle de vue de la caméra');
    } else if (this.tab === 'interface') {
      html = this.slider('uiScale', 'Taille de l\'interface', 0.75, 1.3, 0.05, o.uiScale, FORMATS.uiScale)
        + this.toggle('showCompass', 'Boussole', 'En haut de l\'écran')
        + this.toggle('showMinimap', 'Minicarte', 'En haut à droite · Maj + M pour l\'agrandir, M pour la carte')
        + this.toggle('showCoords', 'Coordonnées', 'Position X Y Z à côté de l\'horloge')
        + this.toggle('showFps', 'Images par seconde', 'Compteur de FPS')
        + `<div class="opt"><span class="opt-label">Langue<small>Recharge la page</small></span><div class="opt-choices">
          ${[['fr', 'Français'], ['en', 'English']].map(([id, l]) => `<button class="choice${id === lang ? ' active' : ''}" data-lang="${id}">${l}</button>`).join('')}
          </div></div>`;
    } else if (this.tab === 'controles') {
      html = this.slider('sensitivity', 'Sensibilité', 0.2, 2.5, 0.05, o.sensitivity, FORMATS.sensitivity)
        + this.toggle('invertY', 'Inverser l\'axe vertical', 'Pousser la souris vers le haut fait regarder en bas')
        + this.keysHtml();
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
      html += '<div class="opt-sep">Frissons</div>'
        + this.toggle('screamers', 'Screamers', 'Un monstre tapi dans ton dos te saute au visage quand tu te retournes dans le noir');
      if (this.tutorial) {
        html += `<div class="opt-sep">Premiers pas</div><div class="opt"><span class="opt-label">Tutoriel<small>${this.tutorial.active ? 'En cours' : 'Les bases : regarder, bouger, casser, poser, inventaire'}</small></span><span></span>
          <button class="btn btn-small" data-tutorial="${this.tutorial.active ? 'skip' : 'restart'}">${this.tutorial.active ? 'Passer' : 'Revoir'}</button></div>`;
      }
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
