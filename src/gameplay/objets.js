// Objets du lot 5b :
//  - Pinceau : on brosse le sable ou le gravier suspect (4 coups) pour en dégager un trésor,
//    le plus souvent un tesson de poterie ; le bloc redevient du sable ou du gravier.
//  - Talisman de survie : tenu dans la barre d'accès rapide, il empêche une mort (une seule fois).
//  - Corne d'appel : un long appel qui porte loin (7 s de repos entre deux appels).
//  - Charge ardente : allume un feu comme le briquet, mais se consomme (géré avec le briquet).
//  - Carte vierge et carte : on déplie la carte du monde ; une carte vierge devient une carte.
import { registerUse } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, withState } from '../world/blocks.js';
import { registerItemUse, DEATH_SAVERS } from './itemUse.js';
import { events } from '../events.js';

const def = (n) => BLOCK_DEFS[n];

// --- Archéologie --------------------------------------------------------------------------------------

/** Trésors des blocs suspects : [objet, poids]. */
export const ARCHEO = {
  sable_suspect: [['tesson_soleil', 4], ['tesson_lune', 4], ['tesson_vague', 4], ['tesson_epi', 4], ['tesson_poisson', 4],
    ['tesson_oiseau', 4], ['tesson_cerf', 4], ['tesson_flamme', 4], ['tesson_etoile', 4], ['tesson_spirale', 4],
    ['emeraude', 6], ['pepite_or', 6], ['diamant', 1], ['poudre_a_canon', 4], ['disque_dune', 1]],
  gravier_suspect: [['tesson_montagne', 4], ['tesson_arbre', 4], ['tesson_oeil', 4], ['tesson_couronne', 4], ['tesson_clef', 4],
    ['tesson_cloche', 4], ['tesson_serpent', 4], ['tesson_fleur', 4], ['tesson_main', 4], ['tesson_pluie', 4],
    ['charbon', 6], ['lingot_fer', 4], ['emeraude', 3], ['fragment_disque', 2]],
};
export const ARCHEO_ITEMS = [...new Set(Object.values(ARCHEO).flat().map(([id]) => id))];
const REVEALED = { sable_suspect: 'sable', gravier_suspect: 'gravier' };
export const BRUSH_STROKES = 4; // coups de pinceau pour dégager le trésor

export function archeoPick(key, rng = Math.random) {
  const table = ARCHEO[key];
  let r = rng() * table.reduce((n, [, w]) => n + w, 0);
  for (const [id, w] of table) if ((r -= w) < 0) return id;
  return table[0][0];
}

function brush({ world, player, x, y, z, num }) {
  const held = player?.heldItem;
  if (held?.key !== 'pinceau') return false;
  const d = def(num);
  const stage = (d.state.brosse ?? 0) + 1;
  const face = player.target?.normal ?? { x: 0, y: 1, z: 0 };
  events.emit('archeo:brush', { x, y, z, num, nx: face.x, ny: face.y, nz: face.z, stage });
  player.useDurability?.(player.selected, 1);
  if (stage < BRUSH_STROKES) {
    world.setBlock(x, y, z, withState(num, { brosse: stage }));
    return true;
  }
  const id = archeoPick(d.key);
  world.setBlock(x, y, z, BLOCK[REVEALED[d.key].toUpperCase()]);
  const ox = x + 0.5 + face.x * 0.7, oy = y + 0.5 + face.y * 0.7, oz = z + 0.5 + face.z * 0.7;
  if (player.spawnDrop) player.spawnDrop(ox, oy, oz, { id, count: 1 }, { pickupDelay: 0.6 });
  events.emit('archeo:found', { x: ox, y: oy, z: oz, id });
  return true;
}
for (const key of Object.keys(ARCHEO)) registerUse(key, brush);

// --- Talisman de survie --------------------------------------------------------------------------------

/** Cherche un talisman dans la barre d'accès rapide ; s'il y en a un, il se brise et sauve le joueur. */
export function saveByTalisman(player) {
  if (player.creative) return false;
  for (let i = 0; i < 9; i++) {
    if (player.inventory.get(i)?.id !== 'talisman_survie') continue;
    player.inventory.removeFrom(i, 1);
    const v = player.vitals;
    v.health = 2;
    v.fire = 0;
    v.invulnerable = 1.5;
    v.addEffect('regeneration', 45);
    v.addEffect('resistance_feu', 40);
    const p = player.position;
    events.emit('talisman:use', { x: p.x, y: p.y, z: p.z });
    return true;
  }
  return false;
}
DEATH_SAVERS.push(saveByTalisman);

// --- Corne d'appel ---------------------------------------------------------------------------------------

export const HORN_COOLDOWN = 7;
registerItemUse({ key: 'corne_appel' }, ({ player }) => {
  const now = performance.now() / 1000;
  if (player.hornReady && now < player.hornReady) return true;
  player.hornReady = now + HORN_COOLDOWN;
  const p = player.position;
  events.emit('horn:blow', { x: p.x, y: p.y, z: p.z, yaw: player.yaw ?? 0 });
  return true;
});

// --- Cartes -------------------------------------------------------------------------------------------------

function openMap(player, item) {
  if (item.key === 'carte_vierge' && !player.creative) {
    player.inventory.removeFrom(player.selected, 1);
    const left = player.inventory.add('carte', 1);
    if (left > 0) player.spawnDrop?.(player.position.x, player.position.y + 1, player.position.z, { id: 'carte', count: 1 });
  }
  events.emit('map:open', {});
  return true;
}
registerItemUse({ key: 'carte_vierge' }, ({ player, item }) => openMap(player, item));
registerItemUse({ key: 'carte' }, ({ player, item }) => openMap(player, item));
