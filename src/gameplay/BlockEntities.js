// Blocs à contenu (cahier des charges §1.5 « block entity ») : coffre (27 cases) et fourneau
// (entrée, combustible, sortie ; 10 s par objet, §6.2). Indexés par position "x,y,z".
import { smeltResult, fuelValue, SMELT_SECONDS } from './crafting.js';
import { maxStack } from '../items/items.js';
import { BLOCK } from '../world/blocks.js';
import { newBrewingStand, tickBrewingStand } from './potions.js';
import { SMELT_XP } from './xp.js';

export const CONTAINER_TYPES = {
  [BLOCK.COFFRE]: 'coffre',
  [BLOCK.FOURNEAU]: 'fourneau',
  [BLOCK.ALAMBIC]: 'alambic',
  [BLOCK.MALLE_VOYAGE]: 'coffre', // malle de voyage : un coffre qui garde son contenu une fois cassé
};

export class BlockEntities {
  constructor() {
    this.map = new Map();
  }

  key(x, y, z) {
    return `${x},${y},${z}`;
  }

  get(x, y, z) {
    return this.map.get(this.key(x, y, z)) ?? null;
  }

  /** Crée l'entité de bloc si besoin (à la pose ou à la première ouverture). */
  /**
   * `opts.placed` : le joueur vient de poser le bloc (pas de remplissage automatique).
   * Sinon, à la première création, `this.onCreate(be, x, y, z)` peut remplir le contenu
   * (coffres des villages, mines et donjons).
   */
  ensure(x, y, z, blockNum, opts = {}) {
    const type = CONTAINER_TYPES[blockNum];
    if (!type) return null;
    const k = this.key(x, y, z);
    let be = this.map.get(k);
    if (!be || be.type !== type) {
      be = type === 'coffre' ? { type, slots: new Array(27).fill(null) }
        : type === 'alambic' ? newBrewingStand()
        : { type, slots: [null, null, null], burn: 0, burnMax: 0, cook: 0 };
      this.map.set(k, be);
      if (!opts.placed) this.onCreate?.(be, x, y, z);
    }
    return be;
  }

  /** Supprime l'entité et retourne son contenu (à lâcher au sol quand le bloc est cassé). */
  remove(x, y, z, blockNum) {
    const k = this.key(x, y, z);
    // Coffre de structure jamais ouvert : on le remplit avant de le casser pour lâcher son butin.
    if (!this.map.has(k) && blockNum !== undefined) this.ensure(x, y, z, blockNum);
    const be = this.map.get(k);
    this.map.delete(k);
    return be ? be.slots.filter(Boolean) : [];
  }

  tick(dt) {
    for (const be of this.map.values()) {
      if (be.type === 'fourneau') tickFurnace(be, dt);
      else if (be.type === 'alambic') tickBrewingStand(be, dt);
    }
  }

  serialize() {
    return [...this.map.entries()].map(([k, be]) => ({ k, ...be }));
  }

  restore(list) {
    this.map.clear();
    if (!Array.isArray(list)) return;
    for (const { k, ...be } of list) this.map.set(k, be);
  }
}

/** Un pas de simulation d'un fourneau. Exporté pour les tests. */
export function tickFurnace(f, dt) {
  const [input, fuel, output] = f.slots;
  const result = input ? smeltResult(input.id) : null;
  const canOutput = !!result && (!output || (output.id === result && output.count < maxStack(result)));

  if (f.burn <= 0 && canOutput && fuel && fuelValue(fuel.id) > 0) {
    f.burnMax = f.burn = fuelValue(fuel.id) * SMELT_SECONDS;
    fuel.count--;
    if (fuel.count <= 0) f.slots[1] = null;
  }
  if (f.burn > 0) {
    f.burn = Math.max(0, f.burn - dt);
    if (canOutput) {
      f.cook += dt;
      if (f.cook >= SMELT_SECONDS) {
        f.cook -= SMELT_SECONDS;
        input.count--;
        if (input.count <= 0) f.slots[0] = null;
        if (output) output.count++;
        else f.slots[2] = { id: result, count: 1 };
        // Expérience en réserve, rendue quand le joueur retire la sortie (voir takeFurnaceXp).
        f.xp = (f.xp ?? 0) + (SMELT_XP[result] ?? 0);
      }
      return;
    }
  }
  // Sans feu ou sans recette valide, la cuisson en cours redescend.
  f.cook = Math.max(0, f.cook - dt * 2);
}

/** Expérience accumulée par un fourneau (points entiers, la fraction est tirée au sort), remise à zéro. */
export function takeFurnaceXp(f, rand = Math.random) {
  const total = f?.xp ?? 0;
  if (!total) return 0;
  f.xp = 0;
  const whole = Math.floor(total);
  return whole + (rand() < total - whole ? 1 : 0);
}
