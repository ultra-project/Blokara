// Statistiques vitales du joueur (cahier des charges §7.2-7.3) : vie, faim, saturation, épuisement,
// oxygène, invulnérabilité après un coup, effets simples. Indépendant du rendu : testable sous Node.

export const MAX_HEALTH = 20;
export const MAX_HUNGER = 20;
export const MAX_AIR = 15; // secondes (10 bulles)

export class Vitals {
  constructor() {
    this.reset();
  }

  reset() {
    this.health = MAX_HEALTH;
    this.hunger = MAX_HUNGER;
    this.saturation = 5;
    this.exhaustion = 0;
    this.air = MAX_AIR;
    this.invulnerable = 0;    // s restantes d'invulnérabilité (0,5 s après un coup)
    this.fire = 0;            // s de combustion restantes
    this.effects = [];        // [{ type: 'faim', seconds }] : voir EFFECTS ci-dessous
    this.lastDamage = null;   // { source, amount, time }
    this.timers = { regen: 0, starve: 0, drown: 0, lava: 0, fire: 0, suffocate: 0, void: 0 };
    this.time = 0;
  }

  get dead() {
    return this.health <= 0;
  }

  get canSprint() {
    return this.hunger > 6;
  }

  /** Effet actif de ce type (le plus long), ou null. */
  effect(type) {
    let best = null;
    for (const e of this.effects) if (e.type === type && e.seconds > 0 && (!best || e.seconds > best.seconds)) best = e;
    return best;
  }

  hasEffect(type) {
    return this.effect(type) !== null;
  }

  /** Niveau de l'effet actif (0 s'il est absent ; 1 par défaut, 2 pour une balise au pouvoir renforcé). */
  effectLevel(type) {
    let lvl = 0;
    for (const e of this.effects) if (e.type === type && e.seconds > 0) lvl = Math.max(lvl, e.level ?? 1);
    return lvl;
  }

  /** Ajoute (ou prolonge) un effet. Les effets instantanés (soin) s'appliquent tout de suite. */
  addEffect(type, seconds, { amount = 0, level = 1 } = {}) {
    if (type === 'soin') { this.heal(amount || 4); return; }
    // Blessure (lot 10) : dégâts magiques immédiats, la résistance ne les arrête pas.
    if (type === 'blessure') { this.damage(amount || 6, 'magie', { bypass: true }); return; }
    const cur = this.effect(type);
    if (cur) { cur.seconds = Math.max(cur.seconds, seconds); if (level > 1 || cur.level) cur.level = Math.max(cur.level ?? 1, level); }
    else this.effects.push(level > 1 ? { type, seconds, level } : { type, seconds });
  }

  addExhaustion(x) {
    this.exhaustion += x;
    while (this.exhaustion >= 4) {
      this.exhaustion -= 4;
      if (this.saturation > 0) this.saturation = Math.max(0, this.saturation - 1);
      else this.hunger = Math.max(0, this.hunger - 1);
    }
  }

  /**
   * Inflige des dégâts. Retourne false si ignorés (invulnérable, déjà mort, quantité nulle).
   * `bypass` : ignore l'invulnérabilité (vide, faim, noyade…).
   */
  damage(amount, source = 'inconnu', { bypass = false } = {}) {
    if (this.dead || amount <= 0) return false;
    if (!bypass && this.invulnerable > 0) return false;
    // Résistance (balise) : -20 % des coups par niveau, jamais moins d'un demi-cœur.
    // Carapace : comme une résistance III (IV renforcée).
    const shell = this.effectLevel('carapace');
    const res = bypass ? 0 : Math.max(this.effectLevel('resistance'), shell ? 2 + shell : 0);
    if (res) amount = Math.max(1, Math.round(amount * (1 - 0.2 * res)));
    this.health = Math.max(0, this.health - amount);
    if (!bypass) this.invulnerable = 0.5;
    this.addExhaustion(0.1);
    this.lastDamage = { source, amount, time: this.time };
    return true;
  }

  heal(amount) {
    if (this.dead) return;
    this.health = Math.min(MAX_HEALTH, this.health + amount);
  }

  /** Manger un aliment (définition `food` de items.json). `rand` injectable pour les tests. */
  eat(food, rand = Math.random) {
    this.hunger = Math.min(MAX_HUNGER, this.hunger + food.hunger);
    this.saturation = Math.min(this.hunger, this.saturation + food.saturation);
    // addEffect prolonge un effet déjà actif au lieu de l'empiler (deux poisons ne doublaient pas les dégâts, mais s'additionnaient en durée affichée).
    if (food.effect && rand() < food.effect.chance) this.addEffect(food.effect.type, food.effect.seconds);
  }

  /**
   * Avance la simulation de dt secondes.
   * env : { headInWater, inLava, inSolid (tête dans un bloc), belowVoid, creative, difficulty }
   */
  tick(dt, env = {}) {
    this.time += dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    const t = this.timers;
    if (env.creative) {
      // Créatif : ni dégâts ni faim, mais les effets des potions (rapidité, saut, vision nocturne…)
      // durent comme en Survie ; seuls les effets néfastes disparaissent.
      this.air = MAX_AIR;
      this.fire = 0;
      for (const e of this.effects) e.seconds -= dt;
      this.effects = this.effects.filter((e) => e.seconds > 0 && e.type !== 'poison' && e.type !== 'faim' && e.type !== 'deperissement');
      return;
    }

    // Effets (faim : épuisement supplémentaire ; poison : 1 PV / 1,25 s sans tuer ; régénération : 1 PV / 2,5 s).
    for (const e of this.effects) {
      if (e.type === 'faim') this.addExhaustion(0.1 * dt);
      e.seconds -= dt;
    }
    this.effects = this.effects.filter((e) => e.seconds > 0);
    if (this.hasEffect('poison')) {
      t.poison = (t.poison ?? 0) + dt;
      if (t.poison >= 1.25 / this.effectLevel('poison')) { t.poison = 0; if (this.health > 1) this.damage(1, 'poison', { bypass: true }); }
    } else t.poison = 0;
    // Dépérissement : 1 PV toutes les 2 s (plus vite aux niveaux supérieurs), et il peut tuer.
    if (this.hasEffect('deperissement')) {
      t.wither = (t.wither ?? 0) + dt;
      if (t.wither >= 2 / this.effectLevel('deperissement')) { t.wither = 0; this.damage(1, 'deperissement', { bypass: true }); }
    } else t.wither = 0;
    if (this.hasEffect('regeneration')) {
      t.potionRegen = (t.potionRegen ?? 0) + dt;
      if (t.potionRegen >= 2.5 / this.effectLevel('regeneration')) { t.potionRegen = 0; this.heal(1); }
    } else t.potionRegen = 0;
    const fireProof = this.hasEffect('resistance_feu');
    const breathes = this.hasEffect('respiration') || !!env.pearl;

    // Régénération et famine (§7.2).
    if (this.hunger >= 18 && this.health < MAX_HEALTH) {
      const fast = this.hunger >= MAX_HUNGER && this.saturation > 0;
      t.regen += dt;
      const period = fast ? 0.5 : 4;
      if (t.regen >= period) {
        t.regen = 0;
        this.heal(1);
        this.addExhaustion(fast ? Math.min(this.saturation, 6) : 6);
      }
    } else t.regen = 0;

    if (this.hunger <= 0) {
      t.starve += dt;
      if (t.starve >= 4) {
        t.starve = 0;
        const floor = env.difficulty === 'difficile' ? 0 : env.difficulty === 'facile' ? 10 : 1;
        if (this.health > floor) this.damage(1, 'faim', { bypass: true });
      }
    } else t.starve = 0;

    // Oxygène : 15 s, puis 2 PV par seconde.
    // Dans une colonne de bulles du sable des âmes, on respire les bulles : l'oxygène remonte.
    if (env.headInWater && !breathes && !env.inBubbles) {
      // Apnée (casque enchanté) : l'oxygène baisse moins vite.
      this.air = Math.max(0, this.air - dt / (1 + (env.apnea ?? 0)));
      if (this.air <= 0) {
        t.drown += dt;
        if (t.drown >= 1) { t.drown = 0; this.damage(2, 'noyade', { bypass: true }); }
      }
    } else {
      this.air = Math.min(MAX_AIR, this.air + dt * 5);
      t.drown = 0;
    }

    // Lave : 4 PV / 0,5 s, puis le joueur brûle 1 PV/s pendant quelques secondes.
    if (env.inFire && !env.inLava) this.fire = Math.max(this.fire, 8);
    if (env.inLava) {
      this.fire = 8;
      t.lava += dt;
      if (t.lava >= 0.5) { t.lava = 0; if (!fireProof) this.damage(4, 'lave', { bypass: true }); }
    } else t.lava = 0.5; // premier contact : dégâts immédiats
    if (env.headInWater || env.inWater) this.fire = 0;
    if (this.fire > 0 && !env.inLava) {
      this.fire -= dt;
      t.fire += dt;
      if (t.fire >= 1) { t.fire = 0; if (!fireProof) this.damage(1, 'feu', { bypass: true }); }
    }

    // Suffocation (tête dans un bloc plein) : 1 PV / 0,5 s.
    if (env.inSolid) {
      t.suffocate += dt;
      if (t.suffocate >= 0.5) { t.suffocate = 0; this.damage(1, 'suffocation', { bypass: true }); }
    } else t.suffocate = 0;

    // Vide : 4 PV / 0,5 s.
    if (env.belowVoid) {
      t.void += dt;
      if (t.void >= 0.5) { t.void = 0; this.damage(4, 'vide', { bypass: true }); }
    } else t.void = 0;
  }

  serialize() {
    return { health: this.health, hunger: this.hunger, saturation: this.saturation, exhaustion: this.exhaustion,
      air: this.air, effects: this.effects };
  }

  restore(s) {
    if (!s) return;
    for (const k of ['health', 'hunger', 'saturation', 'exhaustion', 'air']) if (typeof s[k] === 'number') this[k] = s[k];
    if (Array.isArray(s.effects)) this.effects = s.effects.filter((e) => e && typeof e.type === 'string' && e.seconds > 0);
  }
}
