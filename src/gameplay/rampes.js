// Rampes de fer (barre de pompier) : un tube d'acier vertical qu'on empile. Dès que deux rampes au
// moins sont alignées, le joueur qui entre dans la colonne s'y agrippe et glisse vers le bas, de plus
// en plus vite. Impossible de remonter : la vitesse verticale ne peut jamais être positive sur la
// rampe, et avancer contre elle ne fait pas grimper (ce n'est pas une échelle).
//
//   accroupi  freine (descente lente et contrôlée)
//   saut      lâche la rampe (petite poussée vers l'arrière)
//   regard    on tourne autour de la barre en regardant ailleurs
//
// La physique est ici (fonctions pures, testées dans tests/rampes.test.js) ; Player.js l'applique, et
// l'animation (étincelles, trace chauffée, souffle, onde au sol) est dans render/poleSlideFX.js.
import { registerShape, resetShapeCache } from '../world/behaviors.js';
import { BLOCK_DEFS } from '../world/blocks.js';

/** Vitesse de chute maximale sur la rampe (blocs/s), accélération, vitesse en freinant. */
export const POLE_MAX_SPEED = 14;
export const POLE_ACCEL = 24;
export const POLE_BRAKE_SPEED = 2.2;
const POLE_BRAKE_DECEL = 30;
/** Distance entre l'axe de la barre et le centre du joueur qui l'enlace, et léger décalage à droite
 * (la barre passe un peu à gauche du regard, la main droite par-dessus). */
export const POLE_HUG = 0.45;
export const POLE_SIDE = 0.1;
/** Nombre minimal de rampes alignées pour glisser. */
export const POLE_MIN_STACK = 2;
/** Après avoir lâché la barre, temps avant de pouvoir la reprendre (s). */
export const POLE_REGRIP = 0.4;

const B = (x0, y0, z0, x1, y1, z1) => [x0 / 16, y0 / 16, z0 / 16, x1 / 16, y1 / 16, z1 / 16];
// On la vise un peu plus large que le tube ; on la traverse (collision: false dans blocks.json).
registerShape('pole', { selection: () => [B(5, 0, 5, 11, 16, 11)] });
resetShapeCache();

export const isPole = (num) => !!BLOCK_DEFS[num]?.slidePole;

/**
 * Rampe à laquelle s'agripper pour un corps aux pieds en `pos` (x, y, z) : la colonne du joueur doit
 * contenir une rampe à hauteur des pieds ou du torse, dans une pile d'au moins POLE_MIN_STACK.
 * Rend { x, z, bottom, top } (axe de la barre, bas et haut de la pile) ou null.
 */
export function poleGrip(world, pos) {
  const bx = Math.floor(pos.x), bz = Math.floor(pos.z);
  let y = null;
  for (const dy of [0.1, 1]) {
    const cy = Math.floor(pos.y + dy);
    if (isPole(world.getBlock(bx, cy, bz))) { y = cy; break; }
  }
  if (y === null) return null;
  let bottom = y, top = y;
  while (bottom - 1 > y - 512 && isPole(world.getBlock(bx, bottom - 1, bz))) bottom--;
  while (top + 1 < y + 512 && isPole(world.getBlock(bx, top + 1, bz))) top++;
  if (top - bottom + 1 < POLE_MIN_STACK) return null;
  return { x: bx + 0.5, z: bz + 0.5, bottom, top: top + 1 };
}

/**
 * Vitesse verticale suivante sur la rampe : jamais vers le haut, accélère jusqu'à POLE_MAX_SPEED,
 * ou se cale sur POLE_BRAKE_SPEED en freinant.
 */
export function slideVelocity(vy, dt, braking = false) {
  vy = Math.min(vy, 0);
  const target = -(braking ? POLE_BRAKE_SPEED : POLE_MAX_SPEED);
  if (vy > target) return Math.max(target, vy - POLE_ACCEL * dt);
  return Math.min(target, vy + POLE_BRAKE_DECEL * dt);
}

/** Point où se place le centre du joueur qui enlace la barre en regardant selon `yaw`. */
export function hugPoint(grip, yaw) {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return { x: grip.x + s * POLE_HUG + c * POLE_SIDE, z: grip.z + c * POLE_HUG - s * POLE_SIDE };
}
