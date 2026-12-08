// Arc et arbalète (chantier « transport et tir ») : flèches tirées par le joueur.
//   - Arc : maintenir le clic droit pour bander (1 s pour la pleine puissance), relâcher pour tirer.
//     La flèche part plus vite et frappe plus fort selon la tension (jusqu'à 9 dégâts).
//   - Arbalète : maintenir le clic droit 1,25 s la charge (une flèche) ; elle reste chargée, même
//     rangée, et un clic droit tire aussitôt un carreau puissant (9 dégâts, trajectoire plus tendue).
// Il faut une flèche dans l'inventaire (sauf en Créatif). Chaque tir use l'arme d'un point.
import { registerItemUse } from './itemUse.js';
import { events } from '../events.js';

export const BOW_FULL = 1.0;        // s de tension pour la pleine puissance
export const BOW_MIN = 0.15;        // en deçà, la flèche ne part pas
export const CROSSBOW_LOAD = 1.25;  // s de chargement
export const CROSSBOW_DAMAGE = 9;

const hasArrow = (player) => player.creative || player.inventory.count('fleche') > 0;

/** Retire une flèche de l'inventaire (rien en Créatif). */
function takeArrow(player) {
  if (player.creative) return true;
  const inv = player.inventory;
  for (let i = inv.slots.length - 1; i >= 0; i--) {
    if (inv.slots[i]?.id === 'fleche') { inv.removeFrom(i, 1); return true; }
  }
  return false;
}

/** Dégâts d'une flèche d'arc tirée avec la tension `power` (0..1). */
export function bowDamage(power) {
  return Math.max(1, Math.round(1 + 8 * power));
}

function fire(player, power, weapon) {
  const damage = weapon === 'arbalete' ? CROSSBOW_DAMAGE : bowDamage(power);
  const speed = weapon === 'arbalete' ? 1.25 : 0.3 + 0.7 * power;
  player.entities?.shootPlayerArrow?.(player, speed, damage);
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
    s.loaded = false;
    player.inventory.changed();
    fire(player, 1, 'arbalete');
    return true;
  }
  if (hasArrow(player)) player.drawing = 1e-4;
  return true;
});

/** À chaque pas du joueur : tension de l'arc, chargement de l'arbalète, tir au relâcher. */
export function updateDrawing(player, dt) {
  if (!(player.drawing > 0)) return;
  const key = player.heldItem?.key;
  if (key !== 'arc' && key !== 'arbalete') { player.drawing = 0; return; }
  if (player.mouse.right) {
    player.drawing += dt;
    if (key === 'arbalete' && player.drawing >= CROSSBOW_LOAD) {
      player.drawing = 0;
      if (takeArrow(player)) {
        player.selectedStack.loaded = true;
        player.inventory.changed();
        events.emit('player:crossbow-load', {});
      }
    }
    return;
  }
  // Clic relâché : l'arc tire, l'arbalète pas encore chargée se détend.
  const held = player.drawing;
  player.drawing = 0;
  if (key === 'arc' && held >= BOW_MIN && takeArrow(player)) fire(player, Math.min(1, held / BOW_FULL), 'arc');
}
