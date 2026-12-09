// Élytres : une paire d'ailes rigides de coléoptère géant, portée à la place du plastron, pour planer.
//
//  - Sauter en l'air (en tombant, sans voler) les déploie ; on plane alors en dirigeant du regard :
//    piquer fait prendre de la vitesse, relever le nez la retransforme en altitude.
//  - Une fusée d'artifice utilisée en plané donne une poussée vers où l'on regarde.
//  - Toucher le sol, l'eau, ou monter dans un véhicule les replie.
//  - Elles s'usent d'un point par seconde de vol et ne cassent jamais : à un point, elles refusent de
//    s'ouvrir (on les répare à l'enclume avec une membrane d'engoulevent).
//  - Choc : percuter un mur ou le sol trop vite fait mal (énergie du choc, comme une chute).
// Physique par tick (20 par seconde) en blocs/tick, appliquée au prorata du pas de temps.
import { getItem, maxDurability } from '../items/items.js';
import { ignoresWear } from './enchanting.js';

export const CHEST = 1;                   // case du torse dans l'inventaire d'armure
export const BOOST_SECONDS = 1.6;         // poussée d'une fusée
export const WEAR_SECONDS = 1;            // un point d'usure par seconde de vol

/** Le joueur porte-t-il des élytres en état de voler ? */
export function wearsElytra(player) {
  const s = player?.armor?.get?.(CHEST) ?? player?.armor?.slots?.[CHEST] ?? null;
  if (!s || !getItem(s.id)?.elytra) return false;
  return (s.damage ?? 0) < maxDurability(s.id) - 1;
}

/** Peut-il les déployer maintenant ? (en l'air, en train de tomber, ni vol, ni eau, ni véhicule, ni rampe) */
export function canGlide(player) {
  if (!player || player.dead || player.flying || player.vehicle || player.pole || player.inLiquid || player.onGround) return false;
  if (player.climbing || player.gliding) return false;
  return wearsElytra(player);
}

/** Direction du regard (yaw : 0 = nord, −Z ; pitch > 0 : vers le haut). */
export function lookVector(yaw, pitch) {
  const c = Math.cos(pitch);
  return { x: -Math.sin(yaw) * c, y: Math.sin(pitch), z: -Math.cos(yaw) * c };
}

/**
 * Un pas de vol plané. `v` : vitesse en blocs/s (modifiée sur place). `boost` : une fusée pousse.
 * Rend `v`.
 */
export function glideStep(v, yaw, pitch, dt, boost = false) {
  const f = dt * 20;                       // fraction de tick
  const look = lookVector(yaw, pitch);
  // En blocs/tick, comme la référence.
  let x = v.x / 20, y = v.y / 20, z = v.z / 20;
  const hlen = Math.hypot(look.x, look.z);
  const hspeed = Math.hypot(x, z);
  const cos2 = Math.cos(pitch) ** 2;
  y += (-0.08 + cos2 * 0.06) * f;
  if (y < 0 && hlen > 0) {
    // Portance : la chute se change en vitesse vers l'avant.
    const lift = y * -0.1 * cos2 * f;
    y += lift;
    x += (look.x * lift) / hlen;
    z += (look.z * lift) / hlen;
  }
  if (pitch > 0 && hlen > 0) {
    // Nez relevé : la vitesse se change en montée.
    const climb = hspeed * Math.sin(pitch) * 0.04 * f;
    y += climb * 3.2;
    x -= (look.x * climb) / hlen;
    z -= (look.z * climb) / hlen;
  }
  if (hlen > 0) {
    // Les ailes ramènent la trajectoire dans l'axe du regard.
    x += ((look.x / hlen) * hspeed - x) * 0.1 * f;
    z += ((look.z / hlen) * hspeed - z) * 0.1 * f;
  }
  if (boost) {
    x += (look.x * 0.1 + (look.x * 1.5 - x) * 0.5) * f;
    y += (look.y * 0.1 + (look.y * 1.5 - y) * 0.5) * f;
    z += (look.z * 0.1 + (look.z * 1.5 - z) * 0.5) * f;
  }
  const dh = Math.pow(0.99, f), dv = Math.pow(0.98, f);
  v.x = x * dh * 20; v.y = y * dv * 20; v.z = z * dh * 20;
  return v;
}

/** Hauteur de chute équivalente à une vitesse verticale (blocs/s, gravité 32) : pour les dégâts d'atterrissage. */
export function fallFromSpeed(vy) {
  return vy < 0 ? (vy * vy) / 64 : 0;
}

/** Dégâts d'un choc contre un mur : vitesse horizontale perdue (blocs/s). */
export function wallDamage(lost) {
  return Math.max(0, Math.floor(lost / 2 - 3));
}

/** Use les élytres de `seconds` ; rend false quand elles n'ont plus qu'un point (elles se replient). */
export function wearElytra(player, seconds) {
  const s = player.armor?.get?.(CHEST);
  if (!s || !getItem(s.id)?.elytra) return false;
  player.glideWear = (player.glideWear ?? 0) + seconds;
  while (player.glideWear >= WEAR_SECONDS) {
    player.glideWear -= WEAR_SECONDS;
    if (player.creative || ignoresWear(s)) continue;
    s.damage = Math.min(maxDurability(s.id) - 1, (s.damage ?? 0) + 1);
    player.armor.changed?.();
  }
  return (s.damage ?? 0) < maxDurability(s.id) - 1;
}
