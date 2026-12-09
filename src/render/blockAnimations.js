// Animations de blocs : chute continue du sable et du gravier, bloc qui rapetisse quand on le casse,
// bloc qui apparaît en « pop » quand on le pose.
//
// Le terrain est un maillage par chunk : un bloc ne peut pas y bouger. Chaque animation est donc un
// petit maillage à part (cube texturé, voir player/heldItem.js) posé par-dessus :
//  - Chute : la simulation déplace le bloc d'une case tous les GRAVITY_DELAY ticks (block:fall). La
//    case occupée est masquée au maillage (world.setHidden) et le cube glisse en continu d'une case
//    à l'autre. À l'arrêt (block:settle) : petit tassement, poussière, puis la case est réaffichée ;
//    le cube reste jusqu'à ce que le nouveau maillage du chunk soit en place (pas de trou d'une image).
//  - Casse (par le joueur) : le cube rapetisse et tourne un peu en 0,18 s, avec les éclats habituels.
//  - Pose (par le joueur) : la case est masquée le temps que le cube grandisse avec un léger rebond.
//
// Rien ici ne touche aux données du monde : collisions, lumière et sauvegarde ne voient que la grille.
import { BLOCK_DEFS } from '../world/blocks.js';
import { GRAVITY_DELAY, TICK_SECONDS } from '../world/simulation.js';
import { buildBlockMesh } from '../player/heldItem.js';
import { isFlatBlockIcon } from '../items/icons.js';

/** Durée d'un pas de chute (s) : le cube met exactement ce temps à descendre d'une case. */
export const FALL_STEP = GRAVITY_DELAY * TICK_SECONDS;
export const BREAK_TIME = 0.18;
export const PLACE_TIME = 0.16;
export const LAND_TIME = 0.16;
/** Animations de casse et de pose simultanées au plus (les plus anciennes finissent tout de suite). */
export const MAX_POPS = 24;
/** Blocs en chute animés au plus ; au-delà, ils descendent case par case comme avant. */
export const MAX_FALLING = 96;
/** Au-delà de cette distance (blocs), pas d'animation de casse ni de pose. */
export const POP_DISTANCE = 48;
/** Délai maximal d'attente du nouveau maillage avant de retirer un cube. */
const MESH_WAIT = 1;

const key = (x, y, z) => `${x},${y},${z}`;

/** Rebond en fin de course (easeOutBack). */
export function easeOutBack(t) {
  const c = 1.9, u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

/** Le bloc `num` a-t-il un rendu en cube animable (pas de liquide, de plante, de torche…) ? */
export function animatable(num) {
  const def = BLOCK_DEFS[num];
  return !!def && num !== 0 && def.layer !== 'liquid' && def.model !== 'liquid' && !isFlatBlockIcon(num);
}

const NEIGHBORS = [[0, 0, 0], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

/**
 * Lumière (ciel, blocs ; 0..15) d'un cube animé dans la case (x, y, z). Un bloc opaque n'a pas de
 * lumière dans sa propre case (elle vaut 0 dès qu'il est posé) : le terrain éclaire chaque face avec
 * la case voisine qu'elle regarde. On prend donc la plus forte de la case et de ses six voisines, sans
 * quoi un bloc tout juste posé (ou du sable qui tombe) s'affichait noir jusqu'au remaillage du chunk.
 */
export function cubeLight(world, x, y, z) {
  let sky = 0, block = 0;
  for (const [dx, dy, dz] of NEIGHBORS) {
    sky = Math.max(sky, world.getSkyLight(x + dx, y + dy, z + dz));
    block = Math.max(block, world.getBlockLight(x + dx, y + dy, z + dz));
  }
  return [sky, block];
}

export class BlockAnimations {
  /**
   * @param scene      scène Three.js (null en test)
   * @param world      { getBlock, setHidden, getSkyLight, getBlockLight }
   * @param cycle      { daylight } pour assombrir les cubes la nuit
   * @param particles  ParticleSystem (poussière à l'atterrissage), facultatif
   * @param eye        () => position de l'œil du joueur (distance des animations), facultatif
   * @param makeMesh   num → { group, materials } | null (par défaut : cube texturé de heldItem.js)
   */
  constructor({ scene = null, world, cycle = null, particles = null, eye = null, makeMesh = buildBlockMesh } = {}) {
    this.scene = scene;
    this.world = world;
    this.cycle = cycle;
    this.particles = particles;
    this.eye = eye;
    this.makeMesh = makeMesh;
    this.enabled = true;
    /** Blocs en chute, par case occupée : { num, x, y, z, from, t, mesh, settling, land, ... } */
    this.falling = new Map();
    /** Cubes de casse, de pose et d'atterrissage en cours. */
    this.pops = [];
  }

  get count() { return this.falling.size + this.pops.length; }

  near(x, y, z) {
    const e = this.eye?.();
    if (!e) return true;
    const dx = e.x - x - 0.5, dy = e.y - y - 0.5, dz = e.z - z - 0.5;
    return dx * dx + dy * dy + dz * dz <= POP_DISTANCE * POP_DISTANCE;
  }

  /** Luminosité (0..1) d'une case, même formule que les particules. */
  lightAt(x, y, z) {
    const w = this.world;
    if (!w?.getSkyLight) return 1;
    const day = this.cycle ? 0.22 + 0.78 * this.cycle.daylight : 1;
    const l = Math.max((w.getSkyLight(x, y, z) / 15) * day, w.getBlockLight(x, y, z) / 15);
    return 0.1 + 0.9 * l * Math.sqrt(l);
  }

  mesh(num) {
    const m = this.makeMesh(num);
    if (m && this.scene) this.scene.add(m.group);
    return m;
  }

  dropMesh(m) {
    if (!m) return;
    m.group.removeFromParent?.();
    for (const mat of m.materials ?? []) mat.dispose?.();
    m.dispose?.();
  }

  place(m, x, y, z, scale = 1, light = null) {
    if (!m) return;
    const g = m.group;
    g.position.set(x + 0.5, y + 0.5, z + 0.5);
    g.scale.setScalar(scale);
    // Bloc dessiné avec le shader du terrain : mêmes niveaux de lumière qu'un bloc posé dans cette case.
    if (m.setLight && this.world?.getSkyLight) {
      const [sky, block] = cubeLight(this.world, Math.floor(x), Math.floor(y + 0.5), Math.floor(z));
      m.setLight(sky / 15, block / 15);
    } else if (light !== null) for (const mat of m.materials ?? []) mat.color?.setScalar(0.25 + 0.8 * light);
  }

  // --- Chute -------------------------------------------------------------------------------------

  /** Le bloc `num` vient de descendre de (x, y, z) à (x, y − 1, z). */
  onFall({ x, y, z, num }) {
    if (!this.enabled || !animatable(num)) return;
    const from = key(x, y, z);
    let f = this.falling.get(from);
    if (f) this.falling.delete(from);
    else {
      // Bloc tout juste posé qui tombe aussitôt : son « pop » laisse la place à la chute.
      const placed = this.pops.find((p) => p.kind !== 'break' && p.x === x && p.y === y && p.z === z);
      if (placed) { placed.hidden = false; this.finishPop(placed, true); }
      if (this.falling.size >= MAX_FALLING) return;
      const mesh = this.mesh(num);
      if (!mesh) return;
      f = { num, x, y, z, display: y, mesh };
    }
    this.world.setHidden?.(x, y, z, false);
    this.world.setHidden?.(x, y - 1, z, true);
    f.y = y - 1;
    f.from = f.display;
    f.t = 0;
    f.settling = false;
    this.falling.set(key(x, y - 1, z), f);
  }

  /** Le bloc en (x, y, z) ne descend plus : il finit sa glissade puis se pose. */
  onSettle({ x, y, z }) {
    const f = this.falling.get(key(x, y, z));
    if (f) f.settling = true;
  }

  updateFalling(dt) {
    for (const [k, f] of this.falling) {
      // Bloc changé entre-temps (cassé, remplacé) : l'animation s'arrête là.
      if (this.world.getBlock(f.x, f.y, f.z) !== f.num) {
        this.falling.delete(k);
        this.world.setHidden?.(f.x, f.y, f.z, false);
        this.dropMesh(f.mesh);
        continue;
      }
      f.t += dt;
      const u = Math.min(1, f.t / FALL_STEP);
      f.display = f.from + (f.y - f.from) * u;
      // Arrêt annoncé, ou plus de nouvelles bien après la fin du pas (simulation en retard, chunk non chargé…).
      if (u >= 1 && (f.settling || f.t > FALL_STEP + 0.5)) {
        this.falling.delete(k);
        this.land(f);
        continue;
      }
      if (f.mesh) {
        this.place(f.mesh, f.x, f.display, f.z, 1, this.lightAt(f.x, Math.ceil(f.display), f.z));
      }
    }
  }

  land(f) {
    // La case reste masquée pendant le tassement, puis finishPop la réaffiche.
    this.pops.push({ kind: 'land', num: f.num, x: f.x, y: f.y, z: f.z, t: 0, mesh: f.mesh, hidden: true });
    if (this.particles) {
      const below = this.world.getBlock(f.x, f.y - 1, f.z);
      this.particles.dust(f.x + 0.5, f.y, f.z + 0.5, f.num, 8, 1.4);
      if (below > 0 && animatable(below)) this.particles.dust(f.x + 0.5, f.y, f.z + 0.5, below, 3, 1);
    }
  }

  // --- Casse et pose -----------------------------------------------------------------------------

  pushPop(p) {
    if (this.pops.length >= MAX_POPS) {
      const old = this.pops.find((q) => q.kind !== 'land');
      if (old) this.finishPop(old, true);
    }
    this.pops.push(p);
  }

  onBreak({ x, y, z, num, by }) {
    if (!this.enabled || (by !== 'player' && by !== undefined) || !animatable(num) || !this.near(x, y, z)) return;
    // Un bloc cassé en pleine chute : son cube de chute disparaît.
    const f = this.falling.get(key(x, y, z));
    if (f) { this.falling.delete(key(x, y, z)); this.dropMesh(f.mesh); this.world.setHidden?.(x, y, z, false); }
    const mesh = this.mesh(num);
    if (!mesh) return;
    this.pushPop({ kind: 'break', num, x, y, z, t: 0, mesh, light: this.lightAt(x, y, z), spin: Math.random() < 0.5 ? -1 : 1 });
  }

  onPlace({ x, y, z, num, by }) {
    if (!this.enabled || by !== 'player' || !animatable(num) || !this.near(x, y, z)) return;
    const mesh = this.mesh(num);
    if (!mesh) return;
    this.world.setHidden?.(x, y, z, true);
    this.pushPop({ kind: 'place', num, x, y, z, t: 0, mesh, hidden: true });
  }

  /** Termine un cube : réaffiche la case et attend (au plus MESH_WAIT s) le maillage qui la montre. */
  finishPop(p, now = false) {
    if (p.hidden) {
      p.hidden = false;
      const chunk = this.world.setHidden?.(p.x, p.y, p.z, false);
      p.chunk = chunk; p.version = chunk?.version;
      if (!now && chunk) { p.waiting = 0; return; }
    }
    const i = this.pops.indexOf(p);
    if (i >= 0) this.pops.splice(i, 1);
    this.dropMesh(p.mesh);
  }

  /** Le maillage du chunk montre-t-il la case réaffichée ? */
  meshed(p) {
    return !p.chunk || (p.chunk.meshedVersion ?? 0) >= p.version || p.chunk.disposed;
  }

  updatePops(dt) {
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.t += dt;
      if (p.waiting !== undefined) {
        p.waiting += dt;
        this.place(p.mesh, p.x, p.y, p.z, 1.002);
        if (this.meshed(p) || p.waiting > MESH_WAIT) this.finishPop(p, true);
        continue;
      }
      // Bloc posé ou tombé puis cassé ou remplacé pendant l'animation : on arrête.
      if (p.kind !== 'break' && this.world.getBlock(p.x, p.y, p.z) !== p.num) { this.finishPop(p, true); continue; }
      if (p.kind === 'break') {
        const u = Math.min(1, p.t / BREAK_TIME);
        this.place(p.mesh, p.x, p.y, p.z, Math.max(0.001, 1 - u * u), p.light);
        if (p.mesh) p.mesh.group.rotation.y = p.spin * u * 0.6;
        if (u >= 1) this.finishPop(p, true);
      } else if (p.kind === 'place') {
        const u = Math.min(1, p.t / PLACE_TIME);
        this.place(p.mesh, p.x, p.y, p.z, 0.55 + 0.45 * easeOutBack(u), this.lightAt(p.x, p.y + 1, p.z));
        if (u >= 1) this.finishPop(p);
      } else {
        // Atterrissage : léger tassement (plus large, moins haut) qui revient à la normale.
        const u = Math.min(1, p.t / LAND_TIME);
        const s = Math.sin(u * Math.PI) * 0.12;
        if (p.mesh) {
          this.place(p.mesh, p.x, p.y, p.z, 1, this.lightAt(p.x, p.y + 1, p.z));
          p.mesh.group.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5);
          p.mesh.group.position.y -= s * 0.5;
        }
        if (u >= 1) this.finishPop(p);
      }
    }
  }

  update(dt) {
    dt = Math.min(dt, 0.1);
    if (this.falling.size) this.updateFalling(dt);
    if (this.pops.length) this.updatePops(dt);
  }

  /** Arrête tout (changement de dimension, fermeture) et réaffiche les cases masquées. */
  clear() {
    for (const f of this.falling.values()) { this.world.setHidden?.(f.x, f.y, f.z, false); this.dropMesh(f.mesh); }
    this.falling.clear();
    for (const p of this.pops) { if (p.hidden) this.world.setHidden?.(p.x, p.y, p.z, false); this.dropMesh(p.mesh); }
    this.pops.length = 0;
  }
}

/** Abonne les animations aux événements du jeu ; retourne la fonction de désabonnement. */
export function bindBlockAnimations(events, anims) {
  const off = [
    events.on('block:fall', (e) => anims.onFall(e)),
    events.on('block:settle', (e) => anims.onSettle(e)),
    events.on('block:break', (e) => anims.onBreak(e)),
    events.on('block:place', (e) => anims.onPlace(e)),
  ];
  return () => { off.forEach((fn) => fn()); anims.clear(); };
}
