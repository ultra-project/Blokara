// Touches reconfigurables : chaque action a une touche principale (modifiable dans Options › Contrôles)
// et, parfois, des touches de secours fixes (flèches, Maj et Ctrl droits). Les codes sont des codes
// physiques (KeyboardEvent.code) : « KeyW » est la touche Z sur un clavier AZERTY.
//
// Pour ajouter une action : une ligne dans ACTIONS, puis `keybinds.matches('mon-action', e.code)`
// (appui) ou `keybinds.isDown('mon-action', keysSet)` (maintien).

const STORAGE_KEY = 'blokara.keys';

/** [id, libellé, groupe, touche par défaut, touches de secours] */
export const ACTIONS = [
  ['forward', 'Avancer', 'Déplacement', 'KeyW', ['ArrowUp']],
  ['back', 'Reculer', 'Déplacement', 'KeyS', ['ArrowDown']],
  ['left', 'Aller à gauche', 'Déplacement', 'KeyA', ['ArrowLeft']],
  ['right', 'Aller à droite', 'Déplacement', 'KeyD', ['ArrowRight']],
  ['jump', 'Sauter · nager · voler', 'Déplacement', 'Space', []],
  ['sneak', 'S\'accroupir · descendre', 'Déplacement', 'ShiftLeft', ['ShiftRight']],
  ['sprint', 'Sprinter', 'Déplacement', 'ControlLeft', ['ControlRight']],
  ['inventory', 'Inventaire', 'Actions', 'KeyE', []],
  ['drop', 'Jeter l\'objet tenu', 'Actions', 'KeyQ', []],
  ['chat', 'Commandes', 'Actions', 'KeyT', []],
  ['perspective', 'Changer de vue', 'Interface', 'F5', []],
  ['hideHud', 'Masquer l\'interface', 'Interface', 'F1', []],
  ['debug', 'Débogage', 'Interface', 'F3', []],
  ['minimap', 'Carte du monde (Maj : agrandir la minicarte)', 'Interface', 'KeyM', []],
  ['gamemode', 'Survie / Créatif', 'Monde', 'KeyG', []],
  ['fastTime', 'Accélérer le temps', 'Monde', 'KeyN', []],
].map(([id, label, group, def, alt]) => ({ id, label, group, def, alt }));

const BY_ID = new Map(ACTIONS.map((a) => [a.id, a]));
/** Touches qu'on ne peut pas attribuer : Échap (pause) et les chiffres (barre d'action). */
export const RESERVED = new Set(['Escape', ...Array.from({ length: 9 }, (_, i) => `Digit${i + 1}`)]);

export function defaultBindings() {
  return Object.fromEntries(ACTIONS.map((a) => [a.id, a.def]));
}

function load(storage) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? '{}');
    const b = defaultBindings();
    for (const [id, code] of Object.entries(saved)) if (BY_ID.has(id) && typeof code === 'string' && !RESERVED.has(code)) b[id] = code;
    return b;
  } catch {
    return defaultBindings();
  }
}

const ls = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

class Keybinds {
  constructor(storage = ls()) {
    this.storage = storage;
    this.bindings = load(storage);
    this.listeners = new Set();
    this.layout = null; // Map code → caractère du clavier réel (si le navigateur le permet)
    this.rebuild();
    globalThis.navigator?.keyboard?.getLayoutMap?.().then((m) => { this.layout = m; this.emit(); }).catch(() => {});
  }

  rebuild() {
    const bound = new Set(Object.values(this.bindings));
    // Une touche de secours cède la place si le joueur l'a donnée à une autre action.
    this.codes = new Map(ACTIONS.map((a) => [a.id, [this.bindings[a.id], ...a.alt.filter((c) => !bound.has(c))]]));
  }

  save() {
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.bindings)); } catch { /* stockage indisponible */ }
  }

  emit() {
    for (const fn of this.listeners) fn();
  }

  /** fn() est appelée à chaque changement de touche (ou quand la disposition du clavier est connue). */
  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  get(id) {
    return this.bindings[id];
  }

  /** Tous les codes qui déclenchent l'action (principale + secours encore libres). */
  codesFor(id) {
    return this.codes.get(id) ?? [];
  }

  matches(id, code) {
    return this.codesFor(id).includes(code);
  }

  /** keys : Set des codes enfoncés. */
  isDown(id, keys) {
    return this.codesFor(id).some((c) => keys.has(c));
  }

  /**
   * Attribue `code` à l'action. Si une autre action l'utilisait déjà, elle récupère l'ancienne touche
   * (échange) : aucune action ne se retrouve sans touche. Rend l'id de l'action échangée, ou null.
   */
  set(id, code) {
    if (!BY_ID.has(id) || RESERVED.has(code)) return null;
    const old = this.bindings[id];
    const other = ACTIONS.find((a) => a.id !== id && this.bindings[a.id] === code);
    if (other) this.bindings[other.id] = old;
    this.bindings[id] = code;
    this.rebuild();
    this.save();
    this.emit();
    return other?.id ?? null;
  }

  reset() {
    this.bindings = defaultBindings();
    this.rebuild();
    this.save();
    this.emit();
  }

  isDefault() {
    return ACTIONS.every((a) => this.bindings[a.id] === a.def);
  }

  /** Nom lisible d'une touche, selon la disposition réelle du clavier quand elle est connue. */
  label(code) {
    if (NAMES[code]) return NAMES[code];
    const ch = this.layout?.get?.(code);
    if (ch && ch.trim()) return ch.toUpperCase();
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit\d$/.test(code)) return code.slice(5);
    if (/^Numpad\d$/.test(code)) return `Pavé ${code.slice(6)}`;
    if (/^F\d+$/.test(code)) return code;
    return code;
  }

  /** Nom de la touche principale d'une action. */
  labelFor(id) {
    return this.label(this.bindings[id]);
  }
}

const NAMES = {
  Space: 'Espace', ShiftLeft: 'Maj', ShiftRight: 'Maj droite', ControlLeft: 'Ctrl', ControlRight: 'Ctrl droit',
  AltLeft: 'Alt', AltRight: 'Alt Gr', MetaLeft: 'Cmd', MetaRight: 'Cmd droit', Tab: 'Tab', CapsLock: 'Verr. Maj',
  Enter: 'Entrée', Backspace: 'Retour', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Insert: 'Inser', Delete: 'Suppr', Home: 'Début', End: 'Fin', PageUp: 'Pg préc', PageDown: 'Pg suiv',
  NumpadEnter: 'Entrée (pavé)', ContextMenu: 'Menu',
};

export { Keybinds };
export const keybinds = new Keybinds();
