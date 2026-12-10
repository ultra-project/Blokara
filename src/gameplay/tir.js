// Arc et arbalète (chantier « transport et tir ») : flèches tirées par le joueur.
//   - Arc : maintenir le clic droit pour bander (1 s pour la pleine puissance), relâcher pour tirer.
//     La flèche part plus vite et frappe plus fort selon la tension (jusqu'à 9 dégâts).
//   - Arbalète : maintenir le clic droit 1,25 s la charge (une flèche) ; elle reste chargée, même
//     rangée, et un clic droit tire aussitôt un carreau puissant (9 dégâts, trajectoire plus tendue).
// Il faut une flèche dans l'inventaire (sauf en Créatif). Chaque tir use l'arme d'un point.
import { registerItemUse } from './itemUse.js';
import { getItem } from '../items/items.js';
import { events } from '../events.js';

export const BOW_FULL = 1.0;        // s de tension pour la pleine puissance
export const BOW_MIN = 0.15;        // en deçà, la flèche ne part pas
export const CROSSBOW_LOAD = 1.25;  // s de chargement
export const CROSSBOW_DAMAGE = 9;

/** Flèche simple ou flèche à effet (trempée dans une potion persistante). */
export const isArrow = (id) => id === 'fleche' || !!getItem(id)?.arrow;

/** Emplacement de la flèche qui partira : la barre d'action d'abord, puis le reste du sac. */
function arrowSlot(inv) {
  const n = inv.slots.length;
  for (let i = 0; i < n; i++) if (isArrow(inv.slots[i]?.id)) return i;
  return -1;
}

const hasArrow = (player) => player.creative || arrowSlot(player.inventory) >= 0;

/**
 * Retire une flèche de l'inventaire et rend son identifiant (null s'il n'y en a pas). En Créatif, rien
 * n'est retiré : la flèche à effet présente dans l'inventaire part quand même, une flèche simple sinon.
 */
export function takeArrow(player) {
  const inv = player.inventory;
  const i = inv ? arrowSlot(inv) : -1;
  if (player.creative) return i >= 0 ? inv.slots[i].id : 'fleche';
  if (i < 0) return null;
  const id = inv.slots[i].id;
  inv.removeFrom(i, 1);
  return id;
}

/** Effet et couleur portés par une flèche (null pour une flèche simple). */
export function arrowPayload(id) {
  const it = getItem(id);
  if (!it?.arrow) return null;
  const c = it.icon?.color ?? '#ffffff';
  return { effect: it.arrow.effect, color: parseInt(c.slice(1), 16) };
}

/** Dégâts d'une flèche d'arc tirée avec la tension `power` (0..1). */
export function bowDamage(power) {
  return Math.max(1, Math.round(1 + 8 * power));
}

function fire(player, power, weapon, arrowId = 'fleche') {
  const damage = weapon === 'arbalete' ? CROSSBOW_DAMAGE : bowDamage(power);
  const speed = weapon === 'arbalete' ? 1.25 : 0.3 + 0.7 * power;
  player.entities?.shootPlayerArrow?.(player, speed, damage, arrowPayload(arrowId));
  player.useDurability?.(player.selected, 1);
  events.emit('player:shoot', { weapon, power });
}

registerItemUse({ key: 'arc' }, ({ player }) => {
  if (hasArrow(player)) player.drawing = 1e-4;
  return true;
});

registerItemUse({ key: 'arbalete' }, ({ player }) => {
  const s = player.selectedStack;
  if (s?.loaded) {
    const id = typeof s.loaded === 'string' ? s.loaded : 'fleche';
    s.loaded = false;
    player.inventory.changed();
    fire(player, 1, 'arbalete', id);
    return true;
  }
  if (hasArrow(player)) player.drawing = 1e-4;
  return true;
});

/** À chaque pas du joueur : tension de l'arc, chargement de l'arbalète, tir au relâcher. */
export function updateDrawing(player, dt) {
  if (!(player.drawing > 0)) return;
  const key = player.heldItem?.key;
  if (key === 'trident') return; // le trident a son propre lever (src/gameplay/trident.js)
  if (key !== 'arc' && key !== 'arbalete') { player.drawing = 0; return; }
  if (player.mouse.right) {
    player.drawing += dt;
    if (key === 'arbalete' && player.drawing >= CROSSBOW_LOAD) {
      player.drawing = 0;
      const id = takeArrow(player);
      if (id) {
        player.selectedStack.loaded = id;
        player.inventory.changed();
        events.emit('player:crossbow-load', {});
      }
    }
    return;
  }
  // Clic relâché : l'arc tire, l'arbalète pas encore chargée se détend.
  const held = player.drawing;
  player.drawing = 0;
  if (key === 'arc' && held >= BOW_MIN) {
    const id = takeArrow(player);
    if (id) fire(player, Math.min(1, held / BOW_FULL), 'arc', id);
  }
}
