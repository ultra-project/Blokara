// Cartes d'exploration : chacune mène à une sorte de lieu (trésor enfoui, pyramide, sanctuaire, carrière).
// Au premier dépliage, la carte se lie au plus proche de ces lieux autour du joueur (`map` sur la pile :
// { kind, x, z }) ; ensuite elle montre toujours ce lieu. La carte du monde trace alors le chemin en
// pointillés carrés et tamponne une croix sur la destination (src/ui/WorldMap.js).
import { registerItemUse } from './itemUse.js';
import { ITEMS } from '../items/items.js';
import { events } from '../events.js';

/** Sorte de lieu → nom affiché sur la carte. */
export const EXPLORE_NAMES = {
  tresor: 'Trésor enfoui', pyramide: 'Pyramide du désert', temple: 'Sanctuaire', carriere: 'Carrière abandonnée', epreuves: 'Salle des épreuves',
};
/** Rayons de recherche successifs (blocs) : le plus proche dans la première boîte qui en contient. */
export const SEARCH_RADII = [320, 720, 1440];

/** Lieu de sorte `kind` le plus proche de (x, z), ou null : { x, z }. */
export function nearestPlace(structures, kind, x, z) {
  if (!structures?.find) return null;
  for (const r of SEARCH_RADII) {
    const found = structures.find(kind, x - r, z - r, x + r, z + r);
    if (!found.length) continue;
    const d = (s) => Math.hypot(s.cx - x, s.cz - z);
    const best = found.reduce((a, b) => (d(b) < d(a) ? b : a));
    return { x: best.cx, z: best.cz };
  }
  return null;
}

/** Déplie une carte d'exploration tenue en main ; la lie à son lieu la première fois. */
export function useExplorationMap(player, item, world = player.world) {
  const stack = player.inventory.get(player.selected);
  if (!stack) return false;
  let fresh = false;
  let map = stack.map;
  if (!map) {
    const p = player.position;
    const at = nearestPlace(world?.generator?.structures, item.explore, p.x, p.z);
    if (!at) {
      events.emit('map:nothing', { kind: item.explore, name: EXPLORE_NAMES[item.explore] });
      return true;
    }
    map = { kind: item.explore, x: at.x, z: at.z };
    fresh = true;
    // Une carte d'une pile de plusieurs : seule celle qu'on déplie se lie.
    if (stack.count > 1) {
      player.inventory.removeFrom(player.selected, 1);
      const left = player.inventory.add(stack.id, 1, 0, null, { map });
      if (left > 0) player.spawnDrop?.(p.x, p.y + 1, p.z, { id: stack.id, count: 1, map });
    } else player.inventory.set(player.selected, { ...stack, map });
  }
  events.emit('map:explore', { ...map, name: EXPLORE_NAMES[map.kind], fresh });
  return true;
}

for (const it of Object.values(ITEMS)) {
  if (it.explore) registerItemUse({ key: it.key }, ({ player, item }) => useExplorationMap(player, item));
}
