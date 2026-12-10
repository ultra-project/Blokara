import { maxStack, getItem } from './items.js';

/**
 * Inventaire du joueur (cahier des charges §7.6) : 36 cases, les 9 premières forment la barre d'action.
 * Une pile : { id: 'pierre', count: 12, damage?: 0 } (damage = usure des outils). null = case vide.
 */
export class Inventory {
  constructor(size = 36) {
    this.slots = new Array(size).fill(null);
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  changed() {
    for (const fn of this.listeners) fn();
  }

  get(i) {
    return this.slots[i];
  }

  set(i, stack) {
    this.slots[i] = stack && stack.count > 0 ? stack : null;
    this.changed();
  }

  /**
   * Ajoute `count` objets ; complète d'abord les piles existantes (barre d'action en premier),
   * puis les cases vides. `extra` : champs de plus (contenu d'une malle de voyage). Retourne le nombre d'objets qui n'ont pas trouvé de place.
   */
  add(id, count = 1, damage = 0, ench = null, extra = null) {
    if (!getItem(id)) throw new Error(`Objet inconnu : ${id}`);
    const max = maxStack(id);
    let left = count;
    if (max > 1 && !ench && !extra) {
      for (let i = 0; i < this.slots.length && left > 0; i++) {
        const s = this.slots[i];
        if (s && s.id === id && s.count < max && !s.damage && !s.ench) {
          const n = Math.min(left, max - s.count);
          s.count += n;
          left -= n;
        }
      }
    }
    for (let i = 0; i < this.slots.length && left > 0; i++) {
      if (!this.slots[i]) {
        const n = Math.min(left, max);
        this.slots[i] = { id, count: n, ...(damage ? { damage } : {}), ...(ench ? { ench: { ...ench } } : {}), ...(extra ?? {}) };
        left -= n;
      }
    }
    if (left !== count) this.changed();
    return left;
  }

  /** Retire jusqu'à `count` objets de la case i. Retourne le nombre retiré. */
  removeFrom(i, count = 1) {
    const s = this.slots[i];
    if (!s) return 0;
    const n = Math.min(count, s.count);
    s.count -= n;
    if (s.count <= 0) this.slots[i] = null;
    this.changed();
    return n;
  }

  count(id) {
    return this.slots.reduce((n, s) => n + (s && s.id === id ? s.count : 0), 0);
  }

  /** Vide l'inventaire et retourne les piles (mort du joueur). */
  takeAll() {
    const all = this.slots.filter(Boolean);
    this.slots.fill(null);
    this.changed();
    return all;
  }

  serialize() {
    return this.slots.map((s) => (s ? { ...s } : null));
  }

  restore(list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < this.slots.length; i++) {
      const s = list[i];
      this.slots[i] = s && getItem(s.id) && s.count > 0 ? { ...s } : null;
    }
    this.changed();
  }
}
