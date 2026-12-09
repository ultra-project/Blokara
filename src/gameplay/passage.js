// Passages (lot 9) : ce qui transporte d'un point à l'autre, et le cristal d'Élise.
//
//  - Perle d'évasion (lâchée par le prévenu en fuite) : lancée, elle file en cloche ; là où elle touche,
//    le joueur est transporté (5 points de dégâts, sauf en créatif).
//  - Œil de Thémis (perle d'évasion + poudre de flambeur) : lancé, il s'élève et file vers la salle des
//    épreuves la plus proche (dans Élise : la barre du tribunal du parc), s'y arrête un instant, puis
//    retombe (4 fois sur 5) ou se brise.
//  - Fruit de lyrette : en le mangeant, on est transporté au hasard à moins de 8 blocs.
//  - Lyrette : la fleur pousse vers le haut ou se ramifie, puis se fane ; une tige sans appui s'effondre.
//  - Cristal d'Élise : posé sur de l'obsidienne ; il soigne le Grand Contentieux proche (rayon de soin
//    dessiné par src/render/passageFX.js) et explose quand on le casse.
//
// Les vols (perles, yeux) sont dans PASSAGE, que src/render/passageFX.js lit à chaque image.
import { registerItemUse } from './itemUse.js';
import { registerRandomTick, registerNeighborUpdate, registerPlacement, registerBreak, registerShape, resetShapeCache } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, withState } from '../world/blocks.js';
import { ELISE_CRYSTALS } from '../world/EliseGenerator.js';
import { events } from '../events.js';

export const PEARL = { speed: 26, gravity: 14, damage: 5, cooldown: 1, life: 8 };
export const EYE = { reach: 12, rise: 4, flight: 1.6, hover: 1.1, breakChance: 0.2 };
export const FRUIT_RANGE = 8;
export const CRYSTAL = { healRange: 40, healPerSecond: 1, power: 4 };
/** Cristaux du parc d'Élise (au-dessus des piliers d'obsidienne du bassin de la balance). */
export { ELISE_CRYSTALS };
/** Cible de l'œil de Thémis dans Élise : la barre du tribunal du parc. */
export const ELISE_BAR = { x: 0, z: -57 };

/** Vols en cours : { kind: 'perle'|'oeil', x, y, z, vx, vy, vz, age, … }. */
export const PASSAGE = { flights: [] };

const def = (n) => BLOCK_DEFS[n];
const isLyrette = (n) => def(n)?.model === 'lyrette';
const isStem = (n) => def(n)?.key === 'plante_lyrette';
const solidAt = (world, x, y, z) => !!def(world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)))?.solid;
const ground = (n) => n !== 0 && !!def(n)?.fullCube && !!def(n).solid && def(n).layer !== 'liquid';

/** Place sûre pour les pieds en (x, y, z) ou juste au-dessus : sol porteur, deux cases libres. */
export function landingSpot(world, x, y, z) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (const dy of [0, 1, -1, 2]) {
    const by = Math.floor(y) + dy;
    if (solidAt(world, bx, by, bz) || solidAt(world, bx, by + 1, bz)) continue;
    if (!solidAt(world, bx, by - 1, bz) && dy !== 0) continue;
    return { x: bx + 0.5, y: by, z: bz + 0.5 };
  }
  return null;
}

function teleport(player, to, kind, damage = 0) {
  const from = { x: player.position.x, y: player.position.y, z: player.position.z };
  if (player.vehicle) player.dismount?.();
  player.position.set(to.x, to.y, to.z);
  player.velocity?.set(0, 0, 0);
  player.fallDistance = 0;
  if (damage > 0) player.damage?.(damage, { source: 'chute' });
  events.emit('passage:teleport', { kind, from, to });
}

// --- Perle d'évasion ---------------------------------------------------------------------------------

export function throwPearl(player) {
  if ((player.pearlCooldown ?? 0) > 0) return true;
  const d = player.lookDir, e = player.eye;
  const f = { kind: 'perle', x: e.x + d.x * 0.4, y: e.y + d.y * 0.4 - 0.1, z: e.z + d.z * 0.4, vx: d.x * PEARL.speed, vy: d.y * PEARL.speed + 2, vz: d.z * PEARL.speed, age: 0, player };
  PASSAGE.flights.push(f);
  player.pearlCooldown = PEARL.cooldown;
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  events.emit('pearl:throw', { x: f.x, y: f.y, z: f.z });
  return true;
}
registerItemUse({ key: 'perle_evasion' }, ({ player }) => throwPearl(player));

function stepPearl(f, world, dt, mobs) {
  f.age += dt;
  const n = Math.max(1, Math.ceil((Math.hypot(f.vx, f.vy, f.vz) * dt) / 0.25));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    f.vy -= PEARL.gravity * h;
    const nx = f.x + f.vx * h, ny = f.y + f.vy * h, nz = f.z + f.vz * h;
    const mob = mobs?.find((m) => m.alive !== false && !m.dead && Math.abs(m.position.x - nx) < (m.base?.width ?? 0.6) / 2 + 0.15
      && Math.abs(m.position.z - nz) < (m.base?.width ?? 0.6) / 2 + 0.15 && ny > m.position.y && ny < m.position.y + (m.base?.height ?? 1.8));
    if (solidAt(world, nx, ny, nz) || mob) {
      if (mob) mob.damage?.(0);
      const spot = landingSpot(world, f.x, f.y, f.z) ?? landingSpot(world, f.x, f.y + 1, f.z);
      events.emit('pearl:land', { x: f.x, y: f.y, z: f.z });
      if (spot && f.player && !f.player.dead) teleport(f.player, spot, 'perle', f.player.creative ? 0 : PEARL.damage);
      return false;
    }
    f.x = nx; f.y = ny; f.z = nz;
  }
  return f.age < PEARL.life && f.y > -96;
}

// --- Œil de Thémis -------------------------------------------------------------------------------------

/** Ce que l'œil cherche depuis (x, z) dans le monde de `player` : { x, z } ou null. */
export function eyeTarget(world, x, z) {
  const dim = world?.dimension?.id ?? 'surface';
  if (dim === 'elise') return { ...ELISE_BAR };
  if (dim !== 'surface') return null;
  const st = world?.generator?.structures;
  for (const r of [480, 1200, 2400]) {
    const found = st?.find?.('epreuves', x - r, z - r, x + r, z + r) ?? [];
    if (!found.length) continue;
    const best = found.reduce((a, b) => (Math.hypot(b.cx - x, b.cz - z) < Math.hypot(a.cx - x, a.cz - z) ? b : a));
    return { x: best.cx, z: best.cz };
  }
  return null;
}

export function throwEye(player, rng = Math.random) {
  const world = player.world;
  const p = player.position;
  const target = eyeTarget(world, p.x, p.z);
  if (!target) { events.emit('eye:nothing', {}); return true; }
  const dx = target.x - p.x, dz = target.z - p.z, d = Math.hypot(dx, dz) || 1;
  const reach = Math.min(EYE.reach, d);
  const e = player.eye;
  const f = {
    kind: 'oeil', x: e.x, y: e.y - 0.2, z: e.z, sx: e.x, sy: e.y - 0.2, sz: e.z,
    tx: e.x + (dx / d) * reach, ty: e.y + EYE.rise, tz: e.z + (dz / d) * reach,
    age: 0, phase: 'vol', breaks: rng() < EYE.breakChance, target,
  };
  PASSAGE.flights.push(f);
  if (!player.creative) player.inventory.removeFrom(player.selected, 1);
  events.emit('eye:throw', { x: f.x, y: f.y, z: f.z, tx: f.tx, tz: f.tz });
  return true;
}
registerItemUse({ key: 'oeil_themis' }, ({ player }) => throwEye(player));

function stepEye(f, dt, entities) {
  f.age += dt;
  if (f.phase === 'vol') {
    const k = Math.min(1, f.age / EYE.flight), e = 1 - (1 - k) ** 2;
    f.x = f.sx + (f.tx - f.sx) * e; f.z = f.sz + (f.tz - f.sz) * e;
    f.y = f.sy + (f.ty - f.sy) * Math.sin((e * Math.PI) / 2);
    if (k >= 1) { f.phase = 'arret'; f.age = 0; events.emit('eye:hover', { x: f.x, y: f.y, z: f.z }); }
    return true;
  }
  if (f.age < EYE.hover) { f.y = f.ty + Math.sin(f.age * 6) * 0.08; return true; }
  if (f.breaks) events.emit('eye:shatter', { x: f.x, y: f.y, z: f.z });
  else {
    entities?.spawnItem?.(f.x, f.y, f.z, { id: 'oeil_themis', count: 1 }, { velocity: { x: 0, y: 0.5, z: 0 } });
    events.emit('eye:drop', { x: f.x, y: f.y, z: f.z });
  }
  return false;
}

// --- Fruit de lyrette --------------------------------------------------------------------------------

let pendingFruit = false;
events.on('player:eat', (e) => { if (e?.id === 'fruit_lyrette') pendingFruit = true; });

/** Transporte le joueur au hasard à moins de FRUIT_RANGE blocs (16 essais) ; rend la place ou null. */
export function fruitTeleport(player, world, rng = Math.random) {
  const p = player.position;
  for (let i = 0; i < 16; i++) {
    const x = p.x + (rng() * 2 - 1) * FRUIT_RANGE, y = p.y + Math.round((rng() * 2 - 1) * FRUIT_RANGE), z = p.z + (rng() * 2 - 1) * FRUIT_RANGE;
    const bx = Math.floor(x), bz = Math.floor(z);
    for (let by = Math.floor(y); by > Math.floor(y) - 8; by--) {
      if (!solidAt(world, bx, by - 1, bz)) continue;
      if (solidAt(world, bx, by, bz) || solidAt(world, bx, by + 1, bz)) break;
      const to = { x: bx + 0.5, y: by, z: bz + 0.5 };
      teleport(player, to, 'lyrette');
      return to;
    }
  }
  return null;
}

// --- Tick ----------------------------------------------------------------------------------------------

/** À chaque image : vols, fruit mangé, cristaux (soin du Grand Contentieux). */
export function tickPassage({ world, player, entities, dt, rng = Math.random, bes = null }) {
  if (player) player.pearlCooldown = Math.max(0, (player.pearlCooldown ?? 0) - dt);
  if (pendingFruit && player && world) { pendingFruit = false; fruitTeleport(player, world, rng); }
  PASSAGE.flights = PASSAGE.flights.filter((f) => (f.kind === 'perle' ? stepPearl(f, world, dt, entities?.mobs) : stepEye(f, dt, entities)));
  tickCrystals({ world, entities, dt, bes });
}

let crystalScan = 0;
export function tickCrystals({ world, entities, dt, bes }) {
  if (!world || !bes) return;
  crystalScan -= dt;
  if (crystalScan <= 0 && world.dimension?.id === 'elise') {
    crystalScan = 2;
    for (const c of ELISE_CRYSTALS) {
      const n = world.getBlock(c.x, c.y, c.z);
      if (def(n)?.key === 'cristal_elise') bes.ensure(c.x, c.y, c.z, n);
    }
  }
  const boss = entities?.boss;
  if (!boss || boss.dead || boss.hp >= boss.maxHp) return;
  for (const [k, be] of bes.map) {
    if (be.type !== 'cristal') continue;
    const [x, y, z] = k.split(',').map(Number);
    if (def(world.getBlock(x, y, z))?.key !== 'cristal_elise') continue;
    if (Math.hypot(boss.position.x - x, boss.position.y - y, boss.position.z - z) > CRYSTAL.healRange) continue;
    be.heal = (be.heal ?? 0) + CRYSTAL.healPerSecond * dt;
    if (be.heal >= 1) { boss.hp = Math.min(boss.maxHp, boss.hp + Math.floor(be.heal)); be.heal %= 1; }
  }
}

// --- Cristal d'Élise -------------------------------------------------------------------------------------

const FULL = () => [[0, 0, 0, 1, 1, 1]];
registerShape('cristal', { collision: FULL, selection: FULL });
registerShape('lyrette', { collision: (n) => (def(n)?.state?.age !== undefined ? [[2 / 16, 0, 2 / 16, 14 / 16, 1, 14 / 16]] : [[4 / 16, 0, 4 / 16, 12 / 16, 1, 12 / 16]]) });
resetShapeCache();

/** Socles où l'on peut poser un cristal d'Élise. */
export const CRYSTAL_BASES = new Set(['obsidienne', 'obsidienne_pleureuse']);
registerPlacement('cristal', (ctx) => {
  const below = ctx.world?.getBlock(ctx.x, ctx.y - 1, ctx.z);
  if (!CRYSTAL_BASES.has(def(below)?.key)) { events.emit('crystal:refused', { x: ctx.x, y: ctx.y, z: ctx.z }); return null; }
  events.emit('crystal:place', { x: ctx.x, y: ctx.y, z: ctx.z });
  return [{ x: ctx.x, y: ctx.y, z: ctx.z, num: ctx.num }];
});
registerBreak('cristal_elise', ({ world, player, x, y, z }) => {
  const em = player?.entities;
  events.emit('crystal:explode', { x: x + 0.5, y: y + 1, z: z + 0.5 });
  if (em?.explode) em.explode(x + 0.5, y + 1, z + 0.5, CRYSTAL.power, { breakBlocks: world?.dimension?.id !== 'elise' });
});

// --- Lyrette ---------------------------------------------------------------------------------------------

/** Une lyrette tient-elle en (x, y, z) ? Sur une tige ou un sol porteur ; ou suspendue à une tige voisine. */
export function lyretteHolds(world, x, y, z) {
  const below = world.getBlock(x, y - 1, z);
  if (isStem(below) || ground(below)) return true;
  if (below !== 0) return false;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    // Suspendue à une tige voisine qui, elle, repose sur une tige ou sur le sol.
    if (!isStem(world.getBlock(x + dx, y, z + dz))) continue;
    const under = world.getBlock(x + dx, y - 1, z + dz);
    if (isStem(under) || ground(under)) return true;
  }
  return false;
}

function destroy(world, x, y, z) {
  if (world.simulation?.destroyBlock) return world.simulation.destroyBlock(x, y, z, 'support');
  return world.setBlock(x, y, z, 0);
}
registerNeighborUpdate('lyrette', ({ world, x, y, z }) => { if (!lyretteHolds(world, x, y, z)) destroy(world, x, y, z); });

const freeAround = (world, x, y, z, except) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dz]) => (x + dx === except?.[0] && z + dz === except?.[1]) || world.getBlock(x + dx, y, z + dz) === 0);

/** Un pas de croissance d'une fleur de lyrette (tick aléatoire). Rend ce qui s'est passé. */
export function growLyrette(world, x, y, z, rng = Math.random) {
  const num = world.getBlock(x, y, z);
  const age = def(num)?.state?.age;
  if (age === undefined || age >= 5) return 'rien';
  let h = 0;
  while (h < 6 && isStem(world.getBlock(x, y - 1 - h, z))) h++;
  const onGround = ground(world.getBlock(x, y - 1, z));
  const canUp = world.getBlock(x, y + 1, z) === 0 && world.getBlock(x, y + 2, z) === 0 && freeAround(world, x, y + 1, z)
    && (onGround || h < 2 || (h < 5 && rng() < 1 / h));
  if (canUp) {
    world.setBlock(x, y, z, BLOCK.PLANTE_LYRETTE);
    world.setBlock(x, y + 1, z, withState(BLOCK.FLEUR_LYRETTE, { age }));
    events.emit('lyrette:grow', { x, y: y + 1, z });
    return 'monte';
  }
  if (age < 4) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => rng() - 0.5);
    const want = 1 + Math.floor(rng() * (age === 0 ? 4 : 3));
    let placed = 0;
    for (const [dx, dz] of dirs) {
      if (placed >= want) break;
      const tx = x + dx, tz = z + dz;
      if (world.getBlock(tx, y, tz) !== 0 || world.getBlock(tx, y - 1, tz) !== 0 || !freeAround(world, tx, y, tz, [x, z])) continue;
      world.setBlock(tx, y, tz, withState(BLOCK.FLEUR_LYRETTE, { age: age + 1 }));
      events.emit('lyrette:grow', { x: tx, y, z: tz });
      placed++;
    }
    if (placed) { world.setBlock(x, y, z, BLOCK.PLANTE_LYRETTE); return 'ramifie'; }
  }
  world.setBlock(x, y, z, withState(num, { age: 5 }));
  events.emit('lyrette:wilt', { x, y, z });
  return 'fane';
}
registerRandomTick('fleur_lyrette', ({ world, x, y, z, rng }) => { if ((rng ?? Math.random)() < 0.4) growLyrette(world, x, y, z, rng); });
