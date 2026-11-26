// Menu d'options (depuis la pause) : distance de rendu, champ de vision, sensibilité, difficulté,
// volumes si le moteur audio est présent. Réglages persistés dans le navigateur (try/catch).
const KEY = 'blokara.options';
const VOLUME_LABELS = { general: 'Volume général', musique: 'Musique', blocs: 'Blocs', creatures: 'Créatures', joueur: 'Joueur', ambiance: 'Ambiance' };
export const DEFAULT_OPTIONS = { renderDistance: 8, fov: 75, sensitivity: 1, showFps: false };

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

export class Options {
  /** apply(options) applique les réglages ; getAudio() rend le moteur audio ou null. */
  constructor({ apply, getAudio, getDifficulty, setDifficulty, onClose }) {
    this.apply = apply;
    this.getAudio = getAudio;
    this.getDifficulty = getDifficulty;
    this.setDifficulty = setDifficulty;
    this.onClose = onClose;
    this.options = loadOptions();
    this.root = document.getElementById('options');
    this.root.addEventListener('input', (e) => this.onInput(e));
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) this.close();
      const d = e.target.closest('[data-difficulty]');
      if (d) { this.setDifficulty(d.dataset.difficulty); this.build(); }
    });
    this.apply(this.options);
  }

  get isOpen() {
    return !this.root.classList.contains('hidden');
  }

  open() {
    this.build();
    this.root.classList.remove('hidden');
  }

  close() {
    this.root.classList.add('hidden');
    this.onClose();
  }

  slider(key, label, min, max, step, value, format) {
    return `<label class="opt"><span class="opt-label">${label}</span>
      <input type="range" data-key="${key}" min="${min}" max="${max}" step="${step}" value="${value}">
      <span class="opt-value" data-value="${key}">${format(value)}</span></label>`;
  }

  build() {
    const o = this.options;
    const audio = this.getAudio();
    const volumes = audio?.getVolume ? ['general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance']
      .map((c) => this.slider(`vol:${c}`, VOLUME_LABELS[c] ?? `Volume ${c}`, 0, 1, 0.05, audio.getVolume(c) ?? 1, (v) => `${Math.round(v * 100)} %`)).join('') : '';
    const diff = this.getDifficulty();
    this.root.querySelector('.opt-body').innerHTML = `
      ${this.slider('renderDistance', 'Distance de rendu', 2, 16, 1, o.renderDistance, (v) => `${v} chunks`)}
      ${this.slider('fov', 'Champ de vision', 50, 110, 1, o.fov, (v) => `${v}°`)}
      ${this.slider('sensitivity', 'Sensibilité', 0.2, 2.5, 0.05, o.sensitivity, (v) => `${Math.round(v * 100)} %`)}
      <div class="opt"><span class="opt-label">Difficulté</span><div class="opt-choices">
        ${['paisible', 'facile', 'normal', 'difficile'].map((d) => `<button class="choice${d === diff ? ' active' : ''}" data-difficulty="${d}">${d}</button>`).join('')}
      </div></div>
      ${volumes ? `<div class="opt-sep">Sons</div>${volumes}` : ''}`;
  }

  onInput(e) {
    const key = e.target.dataset.key;
    if (!key) return;
    const v = Number(e.target.value);
    const fmt = this.root.querySelector(`[data-value="${CSS.escape(key)}"]`);
    if (key.startsWith('vol:')) {
      this.getAudio()?.setVolume?.(key.slice(4), v);
      if (fmt) fmt.textContent = `${Math.round(v * 100)} %`;
      return;
    }
    this.options[key] = v;
    if (fmt) fmt.textContent = key === 'renderDistance' ? `${v} chunks` : key === 'fov' ? `${v}°` : `${Math.round(v * 100)} %`;
    saveOptions(this.options);
    this.apply(this.options);
  }
}
