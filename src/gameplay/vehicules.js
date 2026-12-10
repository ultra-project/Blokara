// Pose des véhicules (chantier « transport et tir ») : clic droit avec un bateau sur l'eau (ou au sol),
// avec un wagonnet sur un rail. Le véhicule part dans la direction du regard.
import { registerItemUse, lookedAtLiquid } from './itemUse.js';
import { BLOCK_DEFS } from '../world/blocks.js';

/** Cap d'un véhicule (+Z à 0) qui regarde comme le joueur (−Z à 0). */
const headingOf = (player) => (player.yaw ?? 0) + Math.PI;

registerItemUse({ kind: 'vehicle' }, ({ player, item, target }) => {
  const entities = player.entities;
  if (!entities?.spawnVehicle) return false;
  let at = null;
  if (item.vehicle === 'bateau') {
    const water = lookedAtLiquid(player);
    if (water?.water) at = { x: water.x + 0.5, y: water.y + 0.5, z: water.z + 0.5 };
    else if (target && target.normal?.y > 0) at = { x: target.pos.x + 0.5, y: target.pos.y + 1, z: target.pos.z + 0.5 };
  } else if (target && BLOCK_DEFS[target.id]?.rail) {
    at = { x: target.pos.x + 0.5, y: target.pos.y, z: target.pos.z + 0.5 };
  }
  if (!at) return true; // l'objet ne fait rien ailleurs (pas de pose de bloc)
  entities.spawnVehicle(item.vehicle, at.x, at.y, at.z, { wood: item.wood ?? 'chene', yaw: headingOf(player), item: item.key });
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  return true;
});
