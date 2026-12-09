// Balise (bloc) : l'étoile de la Fournaise enchâssée dans du verre et de l'obsidienne.
//  - Posée au sommet d'une pyramide de blocs précieux (fer, or, émeraude, diamant, équitine), elle s'allume
//    si rien d'opaque ne la sépare du ciel. Pyramide de 1 à 4 étages : le niveau fixe la portée
//    (20 à 50 blocs) et les pouvoirs offerts.
//  - Clic droit : écran de la balise. On choisit un pouvoir (rapidité, célérité ; résistance, saut ; force)
//    et, au niveau 4, un second (régénération, ou le même pouvoir renforcé), contre un lingot de fer, un
//    lingot d'or, une émeraude, un diamant ou un éclat d'équitine.
//  - Toutes les 4 s, une onde part du faisceau et donne les pouvoirs au joueur à portée.
//  - Le verre teinté au-dessus colore le faisceau (deux verres de couleurs différentes : mélange).
// Le faisceau, ses ondes et la cinématique d'allumage sont dessinés par src/render/beaconBeams.js.
import { registerUse } from '../world/behaviors.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { MAX_Y } from '../world/constants.js';
import { events } from '../events.js';

export const PYRAMID_KEYS = new Set(['bloc_fer', 'bloc_or', 'bloc_emeraude', 'bloc_diamant', 'bloc_equitine']);
export const PAYMENTS = new Set(['lingot_fer', 'lingot_or', 'emeraude', 'diamant', 'eclat_equitine']);
/** Pouvoirs principaux et niveau de pyramide requis ; au niveau 4, second pouvoir. */
export const POWERS = [
  { id: 'rapidite', tier: 1 }, { id: 'celerite', tier: 1 },
  { id: 'resistance', tier: 2 }, { id: 'saut', tier: 2 },
  { id: 'force', tier: 3 },
];
export const SECONDARY = 'regeneration';
export const PULSE_SECONDS = 4;
export const SCAN_SECONDS = 1;
export const MAX_LEVEL = 4;
/** Portée horizontale (et vers le bas) selon le niveau ; vers le haut, jusqu'au plafond du monde. */
export const beaconRange = (level) => 10 + 10 * level;
/** Durée des pouvoirs donnés à chaque onde (ils se prolongent tant qu'on reste à portée). */
export const effectSeconds = (level) => 9 + 2 * level;
/** Distance au joueur au-delà de laquelle une balise n'est plus suivie. */
export const TRACK_DISTANCE = 160;

const keyOf = (num) => BLOCK_DEFS[num]?.key;
const WHITE = [1, 1, 1];

/** Niveau de la pyramide sous la balise (0 à 4) : chaque étage est un carré plein de blocs précieux. */
export function pyramidLevel(world, x, y, z) {
  let level = 0;
  for (let k = 1; k <= MAX_LEVEL; k++) {
    for (let dx = -k; dx <= k; dx++) {
      for (let dz = -k; dz <= k; dz++) if (!PYRAMID_KEYS.has(keyOf(world.getBlock(x + dx, y - k, z + dz)))) return level;
    }
    level = k;
  }
  return level;
}

/** Couleur d'un verre ou d'une vitre teintés (null pour le verre clair et les autres blocs). */
export function tintOf(def) {
  if (!def || !/^(verre|vitre)_/.test(def.key) || def.pattern !== 'glass') return null;
  return def.top;
}

/** Le faisceau passe-t-il à travers ce bloc ? (tout sauf les blocs opaques ; la roche-mère aussi) */
export function letsBeamThrough(def) {
  return !def || def.key === 'air' || def.layer !== 'opaque' || def.key === 'roche_mere';
}

/**
 * Trajet du faisceau au-dessus de la balise : segments [{ y, color }] (y de départ, couleur jusqu'au suivant),
 * ou null si un bloc opaque le coupe. Chaque verre teinté mélange sa couleur à la précédente.
 */
export function beamPath(world, x, y, z, top = MAX_Y) {
  const segs = [{ y: y + 1, color: WHITE }];
  let tinted = false;
  for (let yy = y + 1; yy <= top; yy++) {
    const def = BLOCK_DEFS[world.getBlock(x, yy, z)];
    if (!letsBeamThrough(def)) return null;
    const tint = tintOf(def);
    if (!tint) continue;
    const prev = segs[segs.length - 1].color;
    const color = tinted ? prev.map((c, i) => (c + tint[i]) / 2) : [...tint];
    tinted = true;
    if (segs[segs.length - 1].y === yy) segs[segs.length - 1].color = color;
    else segs.push({ y: yy, color });
  }
  return segs;
}

/** Pouvoirs offerts à ce niveau : { primary: [...ids], secondary: [...ids] }. */
export function powersFor(level, primary = null) {
  const prim = POWERS.filter((p) => p.tier <= level).map((p) => p.id);
  const sec = level >= MAX_LEVEL ? [SECONDARY, ...(primary && prim.includes(primary) ? [primary] : [])] : [];
  return { primary: prim, secondary: sec };
}

/** Choix valide pour ce niveau ? */
export function validChoice(level, primary, secondary = null) {
  const { primary: prim, secondary: sec } = powersFor(level, primary);
  if (!prim.includes(primary)) return false;
  return secondary == null || sec.includes(secondary);
}

/** Effets à donner : [{ type, level }]. Second pouvoir identique au premier : niveau II. */
export function beaconEffects(be) {
  if (!be?.primary || !(be.level > 0)) return [];
  const { primary, secondary } = be;
  const lvl = Math.min(be.level, MAX_LEVEL);
  if (!validChoice(lvl, primary, lvl >= MAX_LEVEL ? secondary : null)) return [];
  if (lvl >= MAX_LEVEL && secondary === primary) return [{ type: primary, level: 2 }];
  const out = [{ type: primary, level: 1 }];
  if (lvl >= MAX_LEVEL && secondary === SECONDARY) out.push({ type: SECONDARY, level: 1 });
  return out;
}

export function inRange(be, x, y, z, pos) {
  const r = beaconRange(be.level);
  return Math.abs(pos.x - (x + 0.5)) <= r + 0.5 && Math.abs(pos.z - (z + 0.5)) <= r + 0.5 && pos.y >= y - r;
}

/** Couleur visible du faisceau (dernier segment, celle qu'on voit dans le ciel). */
export const beamColor = (be) => be?.beam?.[be.beam.length - 1]?.color ?? WHITE;

/**
 * Met à jour une balise (niveau, faisceau, état allumé) et émet beacon:activate / beacon:deactivate
 * quand elle change d'état. Rend `be`.
 */
export function refreshBeacon(world, be, x, y, z) {
  be.x = x; be.y = y; be.z = z;
  be.level = pyramidLevel(world, x, y, z);
  const path = be.level > 0 ? beamPath(world, x, y, z) : null;
  be.beam = path;
  const lit = !!path && be.level > 0 && beaconEffects(be).length > 0;
  if (lit !== !!be.active) {
    be.active = lit;
    events.emit(lit ? 'beacon:activate' : 'beacon:deactivate', { x, y, z, level: be.level, color: beamColor(be), beam: path });
  }
  return be;
}

/** Donne les pouvoirs d'une balise allumée au joueur s'il est à portée. Rend true si le joueur les a reçus. */
export function pulseBeacon(be, player) {
  const effects = beaconEffects(be);
  if (!be.active || !effects.length || !player?.vitals || player.dead) return false;
  if (!inRange(be, be.x, be.y, be.z, player.position)) return false;
  const secs = effectSeconds(be.level);
  for (const e of effects) player.vitals.addEffect(e.type, secs, { level: e.level });
  return true;
}

let scanTimer = 0;
const tracked = new Map();                  // clé "x,y,z" → balise suivie (pour remarquer une balise cassée)

/** Avance toutes les balises proches : à appeler à chaque image. */
export function tickBeacons(bes, world, player, dt) {
  if (!bes || !world) return;
  scanTimer -= dt;
  const scan = scanTimer <= 0;
  if (scan) scanTimer = SCAN_SECONDS;
  const seen = new Set();
  const p = player?.position;
  for (const [k, be] of bes.map) {
    if (be.type !== 'balise') continue;
    const [x, y, z] = k.split(',').map(Number);
    if (p && Math.hypot(p.x - x, p.z - z) > TRACK_DISTANCE) continue;
    seen.add(k);
    if (scan || be.x === undefined) {
      if (keyOf(world.getBlock(x, y, z)) !== 'balise') continue; // chunk pas chargé (ou bloc remplacé)
      refreshBeacon(world, be, x, y, z);
    }
    tracked.set(k, be);
    if (!be.active) { be.pulse = 0; continue; }
    be.pulse = (be.pulse ?? 0) - dt;
    if (be.pulse <= 0) {
      be.pulse = PULSE_SECONDS;
      const hit = pulseBeacon(be, player);
      events.emit('beacon:pulse', { x, y, z, level: be.level, color: beamColor(be), hit });
    }
  }
  for (const [k, be] of tracked) {
    if (seen.has(k)) continue;
    tracked.delete(k);
    if (be.active && !bes.map.has(k)) {
      be.active = false;
      events.emit('beacon:deactivate', { x: be.x, y: be.y, z: be.z, level: be.level, color: beamColor(be), broken: true });
    }
  }
}

/** Balises allumées suivies (pour le rendu du faisceau). */
export function litBeacons() {
  return [...tracked.values()].filter((be) => be.active && be.beam);
}

/** Valide le choix de l'écran : rend true si les pouvoirs ont changé. Le paiement est pris par l'écran. */
export function chooseBeaconPowers(world, be, primary, secondary = null) {
  if (!validChoice(be.level, primary, be.level >= MAX_LEVEL ? secondary : null)) return false;
  be.primary = primary;
  be.secondary = be.level >= MAX_LEVEL ? secondary : null;
  be.pulse = 2.2;                              // première onde une fois le faisceau monté au ciel
  const wasActive = !!be.active;
  refreshBeacon(world, be, be.x, be.y, be.z);
  events.emit('beacon:choose', { x: be.x, y: be.y, z: be.z, level: be.level, color: beamColor(be), primary, secondary: be.secondary, relit: wasActive });
  return true;
}

registerUse('balise', ({ world, player, x, y, z, num }) => {
  const be = player?.blockEntities?.ensure(x, y, z, num);
  if (!be) return false;
  refreshBeacon(world, be, x, y, z);
  player.onOpenScreen?.('balise', be);
  return true;
});
