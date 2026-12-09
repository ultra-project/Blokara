// Grosse explosion (baril de poudre, nitroglycérine, plastic, bombe à sous-munitions, bombe atomique) :
// le même calcul que l'explosion de la dynamite (rayons qui perdent de la force dans chaque bloc
// traversé), mais réparti sur plusieurs images pour ne jamais geler le navigateur.
//
//  1. Rayons : tous avancent ensemble, d'un pas de 0,3 bloc à la fois. Le front du cratère grossit
//     donc comme une sphère, au rythme de l'onde de choc (`speed` blocs par seconde), et chaque bloc
//     atteint avec une force restante file dans la file de casse.
//  2. Casse : la file se vide dans le budget de temps de l'image (le coût d'un bloc, c'est surtout
//     la lumière recalculée autour) ; les blocs partent donc du centre vers le bord.
//  3. Onde de choc : à chaque image, les êtres entre l'ancien et le nouveau front sont touchés.
//  4. Après : feu (cases soufflées qui s'embrasent), fond du cratère vitrifié (bombe atomique),
//     souffle thermique en anneau qui s'élargit (feuillages soufflés, herbe brûlée, arbres en feu).
//
// Le budget est mesuré à l'horloge : `update(dt, budgetMs)` rend la main dès qu'il est dépassé.
import { BlockReader, LIQUID, SOLID } from './blockReader.js';
import { EXPLOSIVES, rayGrid } from './explosives.js';
import { events } from '../events.js';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { MIN_Y } from '../world/constants.js';

const STEP = 0.3;           // longueur d'un pas de rayon (blocs)
const AIR_LOSS = 0.225;     // force perdue à chaque pas, même dans l'air
const OFF = 1 << 9;         // décalage des clés (coordonnées relatives au centre sur 10 bits)

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Clé numérique d'une case relative au centre (|d| < 512). */
const keyOf = (dx, dy, dz) => ((dx + OFF) * 1024 + (dy + OFF)) * 1024 + (dz + OFF);

// Ce que le souffle thermique fait aux blocs de surface (bombe atomique).
const BURNT = new Map();
const VITRIFY = new Map();
function burntOf(def) {
  if (BURNT.has(def.num)) return BURNT.get(def.num);
  let r = null;
  if (def.pattern === 'leaves' || def.model === 'cross' || def.model === 'crop' || def.model === 'vine' || def.model === 'layer'
    || def.model === 'lily' || def.pattern === 'plant') r = 'air';
  else if (def.key === 'bloc_herbe' || def.key === 'mycelium' || def.key === 'podzol' || def.key === 'terre_labouree' || def.key === 'chemin_terre') r = 'terre';
  else if (def.pattern === 'log' || def.pattern === 'planks') r = 'fire';
  BURNT.set(def.num, r);
  return r;
}
/** Fond du cratère : le sable fond en verre, la roche en basalte, en magma et en obsidienne près du centre. */
function vitrified(def, near, roll) {
  if (def.key === 'sable' || def.key === 'sable_rouge') return 'verre';
  if (!def.solid || !def.fullCube || def.hardness < 0) return null;
  if (near) return roll < 0.38 ? 'magma' : roll < 0.55 ? 'obsidienne' : 'basalte';
  return roll < 0.12 ? 'magma' : roll < 0.6 ? 'basalte' : null;
}

export class Blast {
  /**
   * @param mgr  EntityManager (monde, joueur, effets, casse des blocs)
   * @param kind clé de l'explosif (entity/explosives.js)
   */
  constructor(mgr, x, y, z, kind, { source = null, breakBlocks = true } = {}) {
    const cfg = EXPLOSIVES[kind];
    this.mgr = mgr;
    this.kind = kind;
    this.cfg = cfg;
    this.x = x; this.y = y; this.z = z;
    this.cx = Math.floor(x); this.cy = Math.floor(y); this.cz = Math.floor(z);
    this.power = cfg.power;
    this.source = source;
    this.reader = new BlockReader(mgr.world);
    this.done = false;
    this.phase = 'rays';
    this.front = 0;                       // rayon atteint par l'onde de choc (blocs)
    this.hitFront = 0;                    // couronne déjà blessée
    this.speed = cfg.power >= 16 ? 26 : 48; // blocs par seconde : la bombe creuse en un souffle visible
    this.stepsDue = 0;
    this.piles = new Map();
    this.dropChance = cfg.drops ?? Math.min(1, 2.5 / cfg.power);
    this.broken = 0;
    this.chained = 0;
    this.destroyed = new Set();
    this.queue = [];                      // [x, y, z, id] à plat
    this.qi = 0;
    this.fireCells = [];                  // cases soufflées, pour le feu et le fond du cratère

    // Rayons : directions sur la surface d'un cube N × N × N, normalisées.
    const rng = mgr.rng;
    const N = breakBlocks ? rayGrid(cfg.power) : 0;
    const count = N ? N * N * 6 - 12 * N + 8 : 0;
    this.rays = new Float32Array(count * 7);
    let r = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      if (i > 0 && i < N - 1 && j > 0 && j < N - 1 && k > 0 && k < N - 1) continue;
      let dx = i / (N - 1) * 2 - 1, dy = j / (N - 1) * 2 - 1, dz = k / (N - 1) * 2 - 1;
      const len = Math.hypot(dx, dy, dz);
      const o = r * 7;
      this.rays[o] = x; this.rays[o + 1] = y; this.rays[o + 2] = z;
      this.rays[o + 3] = dx / len * STEP; this.rays[o + 4] = dy / len * STEP; this.rays[o + 5] = dz / len * STEP;
      this.rays[o + 6] = cfg.power * (0.7 + rng() * 0.6);
      r++;
    }
    this.rayCount = r;
    this.alive = r;
    this.lossScale = 0.3 / (cfg.pierce ?? 1);

    // Effet et son tout de suite : la boule de feu n'attend pas le cratère.
    if (mgr.effects) {
      let gy = this.cy - 1;
      for (let k = 0; k < 8 && gy > MIN_Y && !SOLID[this.reader.get(this.cx, gy, this.cz)]; k++) gy--;
      mgr.effects.explosion(x, y, z, cfg.power, gy, cfg.fx);
    }
    events.emit('explosion', { x, y, z, power: cfg.power, kind });
  }

  /** Avance l'explosion de `dt` secondes sans dépasser `budgetMs`. */
  update(dt, budgetMs = 4) {
    if (this.done) return;
    // Des milliers de blocs changent : les chunks sont remaillés par lots (World.batchEdits).
    const world = this.mgr.world;
    const was = world.batchEdits;
    world.batchEdits = true;
    try {
      this.advance(dt, budgetMs);
    } finally {
      world.batchEdits = was;
    }
  }

  advance(dt, budgetMs) {
    const t0 = now();
    const over = () => now() - t0 > budgetMs;
    this.reader.reset();

    if (this.phase === 'rays') {
      this.stepsDue += dt * this.speed / STEP;
      while (this.stepsDue >= 1 && this.alive > 0) {
        this.stepRays();
        this.stepsDue -= 1;
        this.front += STEP;
        if (over()) break;
      }
      if (this.alive === 0) this.front = Math.max(this.front, this.power * 2);
    } else {
      this.front += dt * this.speed;
    }
    this.hurtRing();
    this.drain(t0, budgetMs);
    if (this.phase === 'rays' && this.alive === 0 && this.qi >= this.queue.length) this.phase = 'after';
    if (this.phase === 'after' && !over()) this.after(t0, budgetMs);
  }

  /** Un pas pour tous les rayons encore vivants. */
  stepRays() {
    const R = this.rays, reader = this.reader, scale = this.lossScale;
    let alive = 0;
    for (let r = 0; r < this.rayCount; r++) {
      const o = r * 7;
      let force = R[o + 6];
      if (force <= 0) continue;
      const px = R[o], py = R[o + 1], pz = R[o + 2];
      const bx = Math.floor(px), by = Math.floor(py), bz = Math.floor(pz);
      const id = reader.get(bx, by, bz);
      if (id !== 0) {
        const def = BLOCK_DEFS[id];
        force -= ((def.resistance ?? 0) + 0.3) * scale;
        if (force > 0 && !LIQUID[id] && def.hardness >= 0 && by > MIN_Y) {
          const key = keyOf(bx - this.cx, by - this.cy, bz - this.cz);
          if (!this.destroyed.has(key)) {
            this.destroyed.add(key);
            this.queue.push(bx, by, bz, id);
          }
        }
      }
      R[o] = px + R[o + 3]; R[o + 1] = py + R[o + 4]; R[o + 2] = pz + R[o + 5];
      force -= AIR_LOSS;
      R[o + 6] = force;
      if (force > 0) alive++;
    }
    this.alive = alive;
  }

  /** Casse les blocs en file tant que le budget le permet. */
  drain(t0, budgetMs) {
    const q = this.queue, mgr = this.mgr;
    let n = 0;
    while (this.qi < q.length) {
      const b = { x: q[this.qi], y: q[this.qi + 1], z: q[this.qi + 2], id: q[this.qi + 3] };
      this.qi += 4;
      const r = mgr.shatter(b, this.x, this.z, this.piles, this.dropChance);
      if (r) { this.broken++; this.fireCells.push(b.x, b.y, b.z); }
      if (r === 'chained') this.chained++;
      // Horloge lue tous les deux blocs : un bloc qui rouvre le ciel peut coûter cher en lumière.
      if ((++n & 1) === 0 && now() - t0 > budgetMs) break;
    }
    if (this.qi >= q.length && this.qi > 0) { this.queue = []; this.qi = 0; }
  }

  /** Onde de choc : blesse et souffle ce qui se trouve dans la couronne que le front vient de passer. */
  hurtRing() {
    const to = Math.min(this.front + 1, this.power * 2);
    if (to <= this.hitFront) return;
    this.mgr.blastHit(this.x, this.y, this.z, this.power, this.source, this.hitFront, to);
    this.hitFront = to;
  }

  /** Feu, fond vitrifié, souffle thermique ; chaque étape reprend où le budget l'a arrêtée. */
  after(t0, budgetMs) {
    const mgr = this.mgr, rng = mgr.rng, cfg = this.cfg, world = mgr.world;
    const cells = this.fireCells;
    // Feu et fond du cratère : une passe sur les cases soufflées.
    this.ci ??= 0;
    const near2 = (this.power * 0.55) ** 2;
    while (this.ci < cells.length) {
      const x = cells[this.ci], y = cells[this.ci + 1], z = cells[this.ci + 2];
      this.ci += 3;
      if (cfg.scorch) {
        const below = this.reader.get(x, y - 1, z);
        if (below && !this.destroyed.has(keyOf(x - this.cx, y - 1 - this.cy, z - this.cz))) {
          const d2 = (x - this.x) ** 2 + (y - this.y) ** 2 + (z - this.z) ** 2;
          const to = vitrified(BLOCK_DEFS[below], d2 < near2, rng());
          if (to && BLOCK[to.toUpperCase()] !== undefined) world.setBlock(x, y - 1, z, BLOCK[to.toUpperCase()]);
        }
      }
      if (cfg.fire && rng() < cfg.fire) mgr.ignite(x, y, z);
      if ((this.ci & 31) === 0 && now() - t0 > budgetMs) return;
    }
    // Baril de poudre : gerbe de braises qui allument des feux autour du trou.
    if (cfg.fire && !this.ringFire) {
      this.ringFire = true;
      const R = this.power * 1.6;
      for (let i = 0; i < 14; i++) {
        const a = rng() * Math.PI * 2, d = R * (0.4 + rng() * 0.6);
        const fx = Math.floor(this.x + Math.cos(a) * d), fz = Math.floor(this.z + Math.sin(a) * d);
        for (let fy = this.cy + 3; fy >= this.cy - 4; fy--) if (mgr.ignite(fx, fy, fz)) break;
      }
    }
    // Souffle thermique en anneau (bombe atomique) : colonnes rangées par distance, traitées au rythme du front.
    if (cfg.thermal) {
      if (!this.columns) this.columns = ringColumns(cfg.thermal);
      const cols = this.columns;
      this.ti ??= 0;
      while (this.ti < cols.length) {
        const c = cols[this.ti];
        if (Math.sqrt(c[0] * c[0] + c[1] * c[1]) > this.front) return;
        this.ti++;
        this.burnColumn(this.cx + c[0], this.cz + c[1], rng);
        if ((this.ti & 15) === 0 && now() - t0 > budgetMs) return;
      }
    }
    this.done = true;
    events.emit('explosion:done', { x: this.x, y: this.y, z: this.z, kind: this.kind, blocks: this.broken });
  }

  /** Colonne (x, z) au passage du souffle : feuillages et plantes soufflés, herbe brûlée, bois en feu. */
  burnColumn(x, z, rng) {
    const mgr = this.mgr, world = mgr.world, reader = this.reader;
    if (!reader.ready(x, z)) return;
    let burns = 0;
    for (let y = this.cy + 28; y >= this.cy - 14 && burns < 12; y--) {
      const id = reader.get(x, y, z);
      if (!id) continue;
      const def = BLOCK_DEFS[id];
      if (def.liquid) return;
      const r = burntOf(def);
      if (r === 'air') {
        if (world.setBlock(x, y, z, BLOCK.AIR)) events.emit('block:break', { x, y, z, num: id, by: 'explosion' });
        burns++;
        continue;
      }
      if (r === 'fire') {
        // Tronc : il flambe (feu posé contre lui, côté souffle).
        if (rng() < 0.18) {
          const sx = Math.sign(x - this.cx) || 1;
          if (!reader.get(x - sx, y, z)) mgr.ignite(x - sx, y, z) || (!reader.get(x, y + 1, z) && mgr.ignite(x, y + 1, z));
        }
        burns++;
        continue;
      }
      if (r === 'terre') world.setBlock(x, y, z, BLOCK.TERRE);
      if (def.solid) {
        if (rng() < 0.035) mgr.ignite(x, y + 1, z);
        return;
      }
    }
  }
}

/** Colonnes (dx, dz) d'un disque de rayon `R`, de la plus proche à la plus lointaine. */
const RING_CACHE = new Map();
function ringColumns(R) {
  if (RING_CACHE.has(R)) return RING_CACHE.get(R);
  const out = [];
  for (let dx = -R; dx <= R; dx++) for (let dz = -R; dz <= R; dz++) if (dx * dx + dz * dz <= R * R) out.push([dx, dz]);
  out.sort((a, b) => (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]));
  RING_CACHE.set(R, out);
  return out;
}
