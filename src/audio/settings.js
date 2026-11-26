// Volumes par catégorie (cahier des charges §11.4), persistés dans localStorage.
// Logique pure : le stockage est injecté (un faux suffit pour les tests).

/** Catégories réglables. « general » multiplie toutes les autres. */
export const CATEGORIES = ['general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance'];
export const DEFAULT_VOLUMES = { general: 1, musique: 1, blocs: 1, creatures: 1, joueur: 1, ambiance: 1 };
export const STORAGE_KEY = 'blokara.volumes';

function clamp01(value) {
  if (value === null || value === undefined || value === '') return null;
  const v = Number(value);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : null;
}

export class VolumeSettings {
  /** @param storage objet de type localStorage (getItem/setItem) ou null */
  constructor(storage = null) {
    this.storage = storage;
    this.values = { ...DEFAULT_VOLUMES };
    this.listeners = new Set();
    this.load();
  }

  load() {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      for (const c of CATEGORIES) {
        const v = clamp01(saved?.[c]);
        if (v !== null) this.values[c] = v;
      }
    } catch { /* stockage interdit ou contenu illisible : volumes par défaut */ }
  }

  save() {
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.values)); } catch { /* quota, mode privé… */ }
  }

  get(category) {
    return this.values[category] ?? 0;
  }

  /** Règle un volume (0..1). Retourne false si la catégorie est inconnue ou la valeur invalide. */
  set(category, value) {
    const v = clamp01(value);
    if (!CATEGORIES.includes(category) || v === null) return false;
    this.values[category] = v;
    this.save();
    for (const fn of this.listeners) fn(category, v);
    return true;
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
