// Armures des animaux (listes de Nath, lot 5).
//
//  - Bardes du cheval (cuir, fer, or, diamant) : clic droit sur un cheval adulte pour l'en vêtir ; une
//    autre barde prend la place de la première (rendue au joueur), les cisailles la lui ôtent. Chaque
//    point d'armure retire 4 % des dégâts (cuir 3, fer 5, or 7, diamant 11). La barde de cuir se fabrique ;
//    les autres se trouvent dans les coffres (villages, pyramides, donjons).
//  - Cuirasse de loup (six écailles de tatou) : sur un loup apprivoisé. Elle encaisse tous les coups à sa
//    place et s'use d'autant ; à bout, elle éclate. Une écaille de tatou la répare d'un quart, les
//    cisailles l'ôtent (usure gardée).
//  - Écaille de tatou : on la récolte en brossant un tatou au pinceau (une fois toutes les cinq minutes).
// Le dessin des armures (plaques texturées posées sur le modèle, mise en place animée) est dans
// src/entity/mobArmorModel.js ; les gerbes et les sons dans src/render/mobArmorFX.js et src/audio.
import { MOB_INTERACTIONS } from '../entity/hooks.js';
import { getItem, maxDurability } from '../items/items.js';
import { events } from '../events.js';

export const WOLF_ARMOR = 'armure_loup';
export const SCUTE = 'ecaille_tatou';
export const SCUTE_REPAIR = 16;              // points d'usure rendus par écaille
export const BRUSH_COOLDOWN = 5 * 60 * 20;   // ticks entre deux écailles d'un même tatou

/** Points d'armure de la barde `key` (0 si ce n'en est pas une). */
export const bardeArmor = (key) => getItem(key)?.barde?.armor ?? 0;

/** Le cheval peut-il porter une barde ? */
export const canBard = (mob) => mob?.type === 'cheval' && !mob.baby && !mob.dead;

/** Le loup peut-il porter une cuirasse ? */
export const canArmorWolf = (mob) => mob?.type === 'loup' && mob.tamed && !mob.baby && !mob.dead;

/**
 * Dégâts restants après l'armure de la créature. La cuirasse du loup prend tout (et s'use) ; la barde du
 * cheval retire 4 % par point d'armure. À appeler juste avant de retirer les points de vie.
 */
export function absorbMobArmor(mob, amount, opts = {}) {
  if (!(amount > 0) || opts.bypassArmor) return amount;
  if (mob.wolfArmor && mob.type === 'loup') {
    const max = maxDurability(WOLF_ARMOR);
    const wear = Math.max(1, Math.ceil(amount));
    mob.wolfArmor.damage += wear;
    const p = mob.position;
    if (mob.wolfArmor.damage >= max) {
      mob.wolfArmor = null;
      events.emit('loup:armorbreak', { mob, x: p.x, y: p.y + mob.spec.height * 0.6, z: p.z });
    } else {
      events.emit('loup:armorhit', { mob, x: p.x, y: p.y + mob.spec.height * 0.6, z: p.z, wear: mob.wolfArmor.damage / max });
    }
    return 0;
  }
  const a = mob.barding ? bardeArmor(mob.barding) : 0;
  return a > 0 ? amount * (1 - Math.min(20, a) * 0.04) : amount;
}

const creative = (player) => !!(player?.creative || player?.mode === 'creatif');

function dropAt(manager, mob, stack) {
  const p = mob.position;
  manager?.spawnItem?.(p.x, p.y + mob.spec.height * 0.6, p.z, stack);
}

function give(manager, mob, player, stack) {
  if (creative(player)) return;
  const left = player.inventory?.add?.(stack.id, stack.count ?? 1, stack.damage ?? 0) ?? 1;
  if (left > 0) dropAt(manager, mob, stack);
}

// Avant la selle et la monture : la barde se pose même sur un cheval sellé.
MOB_INTERACTIONS.unshift(({ manager, mob, player, held }) => {
  const p = mob.position, h = mob.spec.height, w = mob.spec.width;
  const stack = player.selectedStack;

  // Cheval.
  if (canBard(mob)) {
    if (bardeArmor(held) > 0 && mob.barding !== held) {
      const old = mob.barding;
      mob.barding = held;
      mob.bardePop = 0;
      if (!creative(player)) manager.consumeHeld(player);
      if (old) give(manager, mob, player, { id: old, count: 1 });
      events.emit('barde:equip', { mob, kind: getItem(held).barde.mat, x: p.x, y: p.y + h * 0.7, z: p.z, w, h });
      return true;
    }
    if (held === 'cisailles' && mob.barding && !mob.rider) {
      const old = mob.barding;
      mob.barding = null;
      dropAt(manager, mob, { id: old, count: 1 });
      if (!creative(player)) player.useDurability?.(player.selected, 1);
      events.emit('barde:remove', { mob, kind: getItem(old).barde.mat, x: p.x, y: p.y + h * 0.7, z: p.z, w, h });
      return true;
    }
    return false;
  }

  // Loup apprivoisé.
  if (canArmorWolf(mob)) {
    if (held === WOLF_ARMOR && !mob.wolfArmor) {
      mob.wolfArmor = { damage: stack?.damage ?? 0 };
      mob.bardePop = 0;
      if (!creative(player)) manager.consumeHeld(player);
      events.emit('barde:equip', { mob, kind: 'ecaille', x: p.x, y: p.y + h * 0.7, z: p.z, w, h });
      return true;
    }
    if (held === SCUTE && mob.wolfArmor?.damage > 0) {
      mob.wolfArmor.damage = Math.max(0, mob.wolfArmor.damage - SCUTE_REPAIR);
      if (!creative(player)) manager.consumeHeld(player);
      events.emit('loup:armorrepair', { mob, x: p.x, y: p.y + h * 0.7, z: p.z, wear: mob.wolfArmor.damage / maxDurability(WOLF_ARMOR) });
      return true;
    }
    if (held === 'cisailles' && mob.wolfArmor) {
      const dmg = mob.wolfArmor.damage;
      mob.wolfArmor = null;
      dropAt(manager, mob, { id: WOLF_ARMOR, count: 1, ...(dmg > 0 ? { damage: dmg } : {}) });
      if (!creative(player)) player.useDurability?.(player.selected, 1);
      events.emit('barde:remove', { mob, kind: 'ecaille', x: p.x, y: p.y + h * 0.7, z: p.z, w, h });
      return true;
    }
    return false;
  }

  // Tatou : un coup de pinceau sur la carapace fait tomber une écaille.
  if (mob.type === 'tatou' && held === 'pinceau' && !mob.baby) {
    const now = manager.tickCount ?? 0;
    if (mob.brushedAt !== undefined && now - mob.brushedAt < BRUSH_COOLDOWN) {
      events.emit('tatou:brush', { mob, x: p.x, y: p.y + h, z: p.z, scute: false });
      return true;
    }
    mob.brushedAt = now;
    dropAt(manager, mob, { id: SCUTE, count: 1 });
    if (!creative(player)) player.useDurability?.(player.selected, 16);
    events.emit('tatou:brush', { mob, x: p.x, y: p.y + h, z: p.z, scute: true });
    return true;
  }
  return false;
});

// Mort : l'armure tombe (la cuirasse avec son usure).
events.on('mob:death', ({ mob }) => {
  if (!mob) return;
  const m = mob.ctx;
  if (mob.barding) { dropAt(m, mob, { id: mob.barding, count: 1 }); mob.barding = null; }
  if (mob.wolfArmor) {
    const dmg = mob.wolfArmor.damage;
    dropAt(m, mob, { id: WOLF_ARMOR, count: 1, ...(dmg > 0 ? { damage: dmg } : {}) });
    mob.wolfArmor = null;
  }
});
