// Simulation du monde (cahier des charges §2.6) : ticks à pas fixe (20/s), ticks programmés,
// ticks aléatoires, notifications de voisins, liquides et gravité.
//
// MOTEUR
//  - `Simulation.update()` est appelé à chaque image par `World.update` ; il exécute les ticks dus
//    (50 ms chacun), avec un rattrapage borné quand l'affichage est lent.
//  - Ticks programmés : `world.scheduleTick(x, y, z, délai)` ; un seul tick en attente par case. À
//    l'échéance, le bloc présent reçoit `scheduledTick` (behaviors.js) — les liquides et les blocs
//    soumis à la gravité sont traités ici directement, sans passer par le registre.
//  - Ticks aléatoires : 3 cases au hasard par section 16³ et par tick dans les chunks proches du
//    joueur ; `randomTick` n'est appelé que si le bloc tiré a un comportement enregistré.
//  - Notifications : chaque `world.setBlock` appelle `onBlockChanged`, qui réveille les 6 voisins
//    (`neighborChanged` du registre, tick programmé pour les liquides et le sable).
//  - Budget : au plus MAX_UPDATES_PER_TICK ticks programmés et TICK_BUDGET_MS par tick ; le reste
//    est reporté au tick suivant (l'ordre est conservé). Les ticks d'un chunk non chargé sont mis
//    de côté et reprennent quand le chunk (ou un voisin) arrive.
//
// LIQUIDES (états `level` 0..7 et `falling`)
//  - Source : level = 0, falling = false (c'est l'eau de la génération : elle ne reçoit aucun tick
//    tant qu'aucun voisin ne change).
//  - Courant : level = 1..7, de moins en moins haut (1 = presque plein, 7 = filet d'eau).
//  - Chute : falling = true (level = 0) : colonne pleine alimentée par le dessus ; au sol elle
//    s'étale comme un courant de niveau 1.
//  - Eau : −1 niveau par bloc (7 blocs de portée), 5 ticks par bloc, pente cherchée à 4 blocs,
//    source infinie entre 2 sources. Lave : −2 par bloc (3 blocs), 30 ticks, pente à 2 blocs.
//  - Eau + lave : lave source touchée par l'eau → obsidienne ; lave qui coule touchée par l'eau →
//    pierre taillée ; lave qui tombe sur de l'eau → pierre.
//
// GRAVITÉ (champ `gravity` de blocks.json) : choix simple, sans entité — le bloc descend case par
// case (une case tous les GRAVITY_DELAY ticks, soit 10 blocs/s) tant que la case du dessous est
// vide, liquide ou occupée par un bloc non solide (plante, torche), qu'il casse au passage.
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT, withState } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y } from './constants.js';
import { hasRandomTick, randomTick, scheduledTick, neighborChanged, tickOnSet } from './behaviors.js';
import { events } from '../events.js';

export const TICKS_PER_SECOND = 20;
export const TICK_SECONDS = 1 / TICKS_PER_SECOND;
/** Ticks aléatoires par section 16³ et par tick (§2.6). */
export const RANDOM_TICKS_PER_SECTION = 3;
/** Rayon (en chunks) des ticks aléatoires autour du joueur. */
export const DEFAULT_SIM_DISTANCE = 8;

const MAX_UPDATES_PER_TICK = 256; // ticks programmés traités par tick ; le reste attend
const TICK_BUDGET_MS = 2;         // temps maximal des ticks programmés d'un tick
const FRAME_BUDGET_MS = 3;        // au-delà, on ne lance pas d'autre tick dans la même image
const MAX_TICKS_PER_FRAME = 4;    // rattrapage quand l'affichage descend sous 20 images/s
const MAX_PARKED = 60000;         // ticks mis de côté (chunks non chargés), au plus

export const WATER_TICK_RATE = 5;
export const LAVA_TICK_RATE = 30;
export const GRAVITY_DELAY = 2;

const AIR = BLOCK.AIR;
const UNLOADED = -1;
const KIND_WATER = 1, KIND_LAVA = 2, KIND_GRAVITY = 3;

// --- Tables par numéro de bloc ---------------------------------------------------------------
const KIND = new Uint8Array(BLOCK_COUNT);     // 0 = autre, 1 = eau, 2 = lave, 3 = soumis à la gravité
const LEVEL = new Uint8Array(BLOCK_COUNT);    // 0..7 ; 8 = colonne qui tombe
const SOURCE = new Uint8Array(BLOCK_COUNT);   // liquide source
const BLOCKED = new Uint8Array(BLOCK_COUNT);  // arrête les liquides et le sable
/** Plantes que l'eau contourne au lieu de les arracher. */
const WATERPROOF = new Set(['canne_a_sucre', 'varech', 'cornichon_mer', 'pointe_concretion', 'lichen_lumineux', 'pointe_soufre', 'amas_resine', 'racines_paletuvier',
  'petit_cristal_amethyste', 'cristal_moyen_amethyste', 'grand_cristal_amethyste', 'cristal_amethyste']);
// Coraux morts : ils restent posés au fond de l'eau.
for (const d of BLOCK_DEFS) if (/^(corail|gorgone)_.*_morte?$/.test(d.key)) WATERPROOF.add(d.key);
for (let n = 0; n < BLOCK_COUNT; n++) {
  const d = BLOCK_DEFS[n];
  if (d.key === 'eau' || d.key === 'lave') {
    KIND[n] = d.key === 'eau' ? KIND_WATER : KIND_LAVA;
    LEVEL[n] = d.state.falling ? 8 : d.state.level;
    SOURCE[n] = !d.state.falling && d.state.level === 0 ? 1 : 0;
  } else if (d.gravity) KIND[n] = KIND_GRAVITY;
  BLOCKED[n] = d.solid || d.waterlogged || WATERPROOF.has(d.key) ? 1 : 0;
}
/** Béton en poudre : numéro du béton qu'il devient au contact de l'eau (0 = aucun). */
const HARDENS = new Uint16Array(BLOCK_COUNT);
for (let n = 0; n < BLOCK_COUNT; n++) {
  const to = BLOCK_DEFS[n].hardensTo;
  if (to && BLOCK[to.toUpperCase()] !== undefined) HARDENS[n] = BLOCK[to.toUpperCase()];
}
/** Numéro du liquide `kind` au niveau 0..7, ou 8 pour la colonne qui tombe. */
const FLUID = [null, new Uint16Array(9), new Uint16Array(9)];
for (const [kind, base] of [[KIND_WATER, BLOCK.EAU], [KIND_LAVA, BLOCK.LAVE]]) {
  for (let l = 0; l < 8; l++) FLUID[kind][l] = withState(base, { level: l, falling: false });
  FLUID[kind][8] = withState(base, { level: 0, falling: true });
}

const DX = [1, -1, 0, 0], DZ = [0, 0, 1, -1];
const OPPOSITE = [1, 0, 3, 2];
const N6 = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

export const isWater = (num) => KIND[num] === KIND_WATER;
export const isLava = (num) => KIND[num] === KIND_LAVA;
export const isLiquidSource = (num) => SOURCE[num] === 1;
/** Numéro d'un bloc d'eau ou de lave : niveau 0 (source) à 7, ou 'falling'. */
export function liquidBlock(key, level) {
  return FLUID[key === 'lave' ? KIND_LAVA : KIND_WATER][level === 'falling' ? 8 : level];
}

function blocked(num) {
  return num < 0 || BLOCKED[num] === 1;
}

/** Clé numérique exacte d'une case (deux cases chargées en même temps ne se confondent jamais). */
function posKey(x, y, z) {
  return ((x & 0x3fffff) * 0x400000 + (z & 0x3fffff)) * 512 + (y - MIN_Y);
}

export class Simulation {
  /**
   * @param world monde : getChunk(cx, cz), chunks (Map), setBlock, center ({ cx, cz } ou null)
   * @param opts.seed graine du générateur aléatoire de la simulation
   * @param opts.simDistance rayon des ticks aléatoires, en chunks
   * @param opts.budget false = pas de limite de temps ni de nombre (tests)
   */
  constructor(world, { seed = 1, simDistance = DEFAULT_SIM_DISTANCE, budget = true } = {}) {
    this.world = world;
    this.simDistance = simDistance;
    this.budget = budget;
    this.enabled = true;
    this.tickCount = 0;
    /** Vrai pendant un tick : World regroupe alors les remaillages au lieu de les lancer aussitôt. */
    this.ticking = false;
    this.acc = 0;
    this.last = null;
    this.queue = new Map();   // tick d'échéance -> [x, y, z, x, y, z, …]
    this.pending = new Map(); // clé de case -> tick d'échéance (un seul tick en attente par case)
    this.parked = new Map();  // "cx,cz" -> [x, y, z, …] : ticks d'un chunk non chargé
    this.parkedCount = 0;
    this.active = [];         // chunks qui reçoivent des ticks aléatoires
    this.activeAge = Infinity;
    this.randomTable = null;  // blocs qui ont un tick aléatoire (construit au premier tick)
    this.seedState = (seed ^ 0x9e3779b9) | 0 || 1;
    let s = (seed ^ 0x6d2b79f5) | 0;
    /** Générateur 0..1 passé aux comportements (ctx.rng). */
    this.rng = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    /** Appelé quand la simulation détruit un bloc (x, y, z, num, cause) : sert à lâcher son butin. */
    this.onBlockDestroyed = null;
    // Cache d'un chunk pour les lectures (remis à zéro à chaque tick et à chaque notification).
    this._c = null; this._cx = 0; this._cz = 0; this._has = false;
    /** Mesures : temps cumulé, nombre de ticks et de mises à jour, pour l'écran F3 et les essais. */
    this.stats = { frames: 0, ticks: 0, totalMs: 0, maxFrameMs: 0, lastTickMs: 0, scheduled: 0, random: 0, deferred: 0 };
  }

  // --- Lecture ---------------------------------------------------------------------------------

  /** Bloc en (x, y, z) ; −1 si le chunk n'est pas chargé ou sous le monde ; air au-dessus. */
  get(x, y, z) {
    if (y > MAX_Y) return AIR;
    if (y < MIN_Y) return UNLOADED;
    const cx = x >> 4, cz = z >> 4;
    if (!this._has || cx !== this._cx || cz !== this._cz) {
      const c = this.world.getChunk(cx, cz);
      this._c = c && c.ready ? c : null;
      this._cx = cx; this._cz = cz; this._has = true;
    }
    return this._c ? this._c.data[((x & 15) * S + (z & 15)) * H + (y - MIN_Y)] : UNLOADED;
  }

  /** À appeler quand l'ensemble des chunks change (chargement, déchargement). */
  invalidateCache() {
    this._has = false;
    this._c = null;
    this.activeAge = Infinity;
  }

  /** La case et ses environs (portée de la recherche de pente) sont-ils chargés ? */
  areaReady(x, z) {
    const w = this.world;
    const ok = (cx, cz) => w.getChunk(cx, cz)?.ready === true;
    const cx = x >> 4, cz = z >> 4;
    if (!ok(cx, cz)) return false;
    const x0 = (x - 5) >> 4, x1 = (x + 5) >> 4, z0 = (z - 5) >> 4, z1 = (z + 5) >> 4;
    return (x0 === cx || ok(x0, cz)) && (x1 === cx || ok(x1, cz)) && (z0 === cz || ok(cx, z0)) && (z1 === cz || ok(cx, z1));
  }

  // --- Ticks programmés ------------------------------------------------------------------------

  /**
   * Programme un tick du bloc en (x, y, z) dans `delay` ticks (1 au minimum). Sans effet si un
   * tick est déjà en attente pour cette case. Rend true si le tick a été ajouté.
   */
  scheduleTick(x, y, z, delay = 1) {
    if (y < MIN_Y || y > MAX_Y) return false;
    const key = posKey(x, y, z);
    if (this.pending.has(key)) return false;
    const due = this.tickCount + Math.max(1, delay | 0);
    this.pending.set(key, due);
    let list = this.queue.get(due);
    if (!list) this.queue.set(due, list = []);
    list.push(x, y, z);
    return true;
  }

  /** Nombre de ticks programmés en attente (hors chunks non chargés). */
  get pendingCount() {
    return this.pending.size;
  }

  park(x, y, z) {
    if (this.parkedCount >= MAX_PARKED) {
      // Trop de ticks en réserve : on abandonne ceux du chunk le plus ancien.
      const [first, list] = this.parked.entries().next().value;
      this.parked.delete(first);
      this.parkedCount -= list.length / 3;
    }
    const k = `${x >> 4},${z >> 4}`;
    let list = this.parked.get(k);
    if (!list) this.parked.set(k, list = []);
    list.push(x, y, z);
    this.parkedCount++;
  }

  /** Un chunk vient d'arriver : ses ticks mis de côté (et ceux de ses 4 voisins) reprennent. */
  onChunkReady(chunk) {
    this._has = false;
    this.activeAge = Infinity;
    if (this.parked.size === 0) return;
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${chunk.cx + dx},${chunk.cz + dz}`;
      const list = this.parked.get(k);
      if (!list) continue;
      this.parked.delete(k);
      this.parkedCount -= list.length / 3;
      for (let i = 0; i < list.length; i += 3) this.scheduleTick(list[i], list[i + 1], list[i + 2], 2 + (i / 3) % 8);
    }
  }

  // --- Boucle ----------------------------------------------------------------------------------

  /** Délai de la lave : 30 ticks en surface, 10 dans la Fournaise. */
  lavaRate() {
    return this.world.dimension?.fastLava ? 10 : LAVA_TICK_RATE;
  }

  /**
   * Avance la simulation du temps écoulé depuis le dernier appel (ou de `dt` secondes).
   * Rend le nombre de ticks exécutés.
   */
  update(dt) {
    const now = performance.now();
    if (dt === undefined) dt = this.last === null ? 0 : (now - this.last) / 1000;
    this.last = now;
    if (!this.enabled) return 0;
    this.acc = Math.min(this.acc + dt, MAX_TICKS_PER_FRAME * 2 * TICK_SECONDS);
    let n = 0;
    // Les ticks d'une même image se partagent FRAME_BUDGET_MS : un rattrapage (affichage lent)
    // ne fait pas exploser le temps de l'image, le travail en trop est reporté.
    const frameDeadline = now + FRAME_BUDGET_MS;
    while (this.acc >= TICK_SECONDS && n < MAX_TICKS_PER_FRAME) {
      this.acc -= TICK_SECONDS;
      this.tick(frameDeadline);
      n++;
      if (this.budget && performance.now() > frameDeadline) break;
    }
    const ms = performance.now() - now;
    const st = this.stats;
    st.frames++;
    st.totalMs += ms;
    if (ms > st.maxFrameMs) st.maxFrameMs = ms;
    return n;
  }

  /** Exécute `n` ticks d'affilée (tests, commandes). */
  run(n = 1) {
    for (let i = 0; i < n; i++) this.tick();
  }

  /**
   * Un tick de jeu : ticks programmés dus, puis ticks aléatoires. Les ticks programmés s'arrêtent
   * à TICK_BUDGET_MS, ou plus tôt à `frameDeadline` (horodatage performance.now()).
   */
  tick(frameDeadline = Infinity) {
    const t0 = performance.now();
    this.tickCount++;
    this._has = false;
    this.ticking = true;
    try {
      this.runScheduled(Math.min(t0 + TICK_BUDGET_MS, frameDeadline));
      this.runRandom();
    } finally {
      this.ticking = false;
    }
    this.stats.ticks++;
    this.stats.lastTickMs = performance.now() - t0;
  }

  runScheduled(deadline) {
    const list = this.queue.get(this.tickCount);
    if (!list) return;
    this.queue.delete(this.tickCount);
    const world = this.world;
    let i = 0, done = 0;
    for (; i < list.length; i += 3) {
      // Temps vérifié à chaque bloc : une mise à jour qui change la lumière coûte jusqu'à ~1 ms.
      if (this.budget && done > 0 && (done >= MAX_UPDATES_PER_TICK || performance.now() > deadline)) break;
      const x = list[i], y = list[i + 1], z = list[i + 2];
      this.pending.delete(posKey(x, y, z));
      if (!this.areaReady(x, z)) { this.park(x, y, z); continue; }
      const num = this.get(x, y, z);
      done++;
      const kind = KIND[num];
      if (kind === KIND_GRAVITY) this.gravityTick(x, y, z, num);
      else if (kind !== 0) this.liquidTick(x, y, z, num, kind);
      else if (num !== AIR) scheduledTick({ world, x, y, z, num, rng: this.rng });
    }
    this.stats.scheduled += done;
    if (i < list.length) {
      // Budget atteint : le reste passe en tête du tick suivant.
      const rest = list.slice(i);
      this.stats.deferred += rest.length / 3;
      const due = this.tickCount + 1;
      for (let j = 0; j < rest.length; j += 3) this.pending.set(posKey(rest[j], rest[j + 1], rest[j + 2]), due);
      const next = this.queue.get(due);
      this.queue.set(due, next ? rest.concat(next) : rest);
    }
  }

  /** Reconstruit la table des blocs à tick aléatoire (à rappeler si on enregistre un comportement en cours de partie). */
  refreshBehaviors() {
    const t = new Uint8Array(BLOCK_COUNT);
    for (let n = 1; n < BLOCK_COUNT; n++) t[n] = hasRandomTick(n) ? 1 : 0;
    this.randomTable = t;
  }

  refreshActive() {
    const c = this.world.center, r = this.simDistance;
    this.active.length = 0;
    for (const chunk of this.world.chunks.values()) {
      if (!chunk.ready) continue;
      if (c && (Math.abs(chunk.cx - c.cx) > r || Math.abs(chunk.cz - c.cz) > r)) continue;
      this.active.push(chunk);
    }
    this.activeAge = 0;
  }

  runRandom() {
    if (!this.randomTable) this.refreshBehaviors();
    if (++this.activeAge > 10) this.refreshActive();
    const table = this.randomTable, world = this.world, sections = H >> 4;
    let s = this.seedState, hits = 0;
    for (const chunk of this.active) {
      const data = chunk.data;
      if (!data || !chunk.ready) continue;
      for (let sy = 0; sy < sections; sy++) {
        for (let k = 0; k < RANDOM_TICKS_PER_SECTION; k++) {
          s ^= s << 13; s ^= s >>> 17; s ^= s << 5; // xorshift32 : 12 bits = une case de la section
          const yi = (sy << 4) | ((s >>> 8) & 15);
          const num = data[(((s & 15) << 4) | ((s >>> 4) & 15)) * H + yi];
          if (table[num] === 0) continue;
          hits++;
          randomTick({ world, x: chunk.cx * S + (s & 15), y: yi + MIN_Y, z: chunk.cz * S + ((s >>> 4) & 15), num, rng: this.rng });
        }
      }
    }
    this.seedState = s;
    this.stats.random += hits;
  }

  // --- Notifications ---------------------------------------------------------------------------

  /** Appelé par `World.setBlock` après chaque changement : réveille le bloc et ses 6 voisins. */
  onBlockChanged(x, y, z, old, num) {
    this._has = false;
    const kind = KIND[num];
    if (kind === KIND_LAVA) { if (this.mixLava(x, y, z, num)) return; }
    if (kind !== 0) this.scheduleTick(x, y, z, kind === KIND_GRAVITY ? GRAVITY_DELAY : kind === KIND_WATER ? WATER_TICK_RATE : this.lavaRate());
    else if (num > 0) { const d = tickOnSet(num); if (d) this.scheduleTick(x, y, z, d); }
    const world = this.world;
    for (let i = 0; i < 6; i++) {
      const nx = x + N6[i][0], ny = y + N6[i][1], nz = z + N6[i][2];
      const n = this.get(nx, ny, nz);
      if (n <= 0) continue;
      const k = KIND[n];
      if (k === KIND_GRAVITY) this.scheduleTick(nx, ny, nz, GRAVITY_DELAY);
      else if (k === KIND_WATER) this.scheduleTick(nx, ny, nz, WATER_TICK_RATE);
      else if (k === KIND_LAVA) { if (!this.mixLava(nx, ny, nz, n)) this.scheduleTick(nx, ny, nz, this.lavaRate()); }
      else neighborChanged({ world, x: nx, y: ny, z: nz, num: n, from: { x, y, z } });
    }
  }

  /**
   * Détruit le bloc en (x, y, z) (remplacé par `replacement`) comme le ferait un outil : publie
   * `block:break` et lâche son butin via `onBlockDestroyed`. `cause` : 'water', 'lava', 'gravity',
   * 'support'… Rend false si la case est vide ou non chargée.
   */
  destroyBlock(x, y, z, cause = 'physics', replacement = AIR) {
    this._has = false;
    const num = this.get(x, y, z);
    if (num <= 0) return false;
    if (!this.world.setBlock(x, y, z, replacement)) return false;
    events.emit('block:break', { x, y, z, num, by: 'physics', cause });
    this.onBlockDestroyed?.(x, y, z, num, cause);
    return true;
  }

  /** Écrit `num` en (x, y, z) ; si un bloc non solide s'y trouve (plante, torche), il est cassé. */
  replace(x, y, z, existing, num, cause) {
    if (existing !== AIR && KIND[existing] === 0) return this.destroyBlock(x, y, z, cause, num);
    return this.world.setBlock(x, y, z, num);
  }

  // --- Liquides --------------------------------------------------------------------------------

  /**
   * Lave au contact de l'eau (dessus ou côtés) : obsidienne si c'est une source, pierre taillée
   * sinon. Rend true si la lave a été changée en roche.
   */
  mixLava(x, y, z, num) {
    let wet = KIND[this.get(x, y + 1, z)] === KIND_WATER;
    for (let d = 0; d < 4 && !wet; d++) wet = KIND[this.get(x + DX[d], y, z + DZ[d])] === KIND_WATER;
    if (!wet) return false;
    const rock = SOURCE[num] ? BLOCK.OBSIDIENNE : BLOCK.PIERRE_TAILLEE;
    this.world.setBlock(x, y, z, rock);
    events.emit('liquid:mix', { x, y, z, num: rock });
    return true;
  }

  liquidTick(x, y, z, num, kind) {
    const world = this.world;
    const water = kind === KIND_WATER;
    // Fournaise : la lave coule loin (7 blocs) et vite comme l'eau (§9).
    const fast = this.world.dimension?.fastLava;
    const drop = water || fast ? 1 : 2;
    let level = LEVEL[num]; // 0 = source, 1..7 = courant, 8 = chute

    if (!SOURCE[num]) {
      // Niveau attendu d'après les voisins : le plus plein des 4 côtés + la perte, ou une chute
      // si le même liquide est au-dessus ; rien du tout si plus rien n'alimente la case.
      let min = 99, sources = 0;
      for (let d = 0; d < 4; d++) {
        const n = this.get(x + DX[d], y, z + DZ[d]);
        if (n < 0 || KIND[n] !== kind) continue;
        if (SOURCE[n]) sources++;
        const l = LEVEL[n] === 8 ? 0 : LEVEL[n];
        if (l < min) min = l;
      }
      let next = min + drop;
      if (next >= 8) next = -1;
      if (KIND[this.get(x, y + 1, z)] === kind) next = 8;
      if (water && sources >= 2) {
        // Source infinie : entre deux sources, au-dessus d'un bloc plein ou d'une autre source.
        const b = this.get(x, y - 1, z);
        if (blocked(b) || (KIND[b] === kind && SOURCE[b])) next = 0;
      }
      if (next !== level) {
        if (next < 0) { world.setBlock(x, y, z, AIR); return; }
        level = next;
        world.setBlock(x, y, z, FLUID[kind][level]);
      }
    }

    const b = this.get(x, y - 1, z);
    if (!blocked(b) && KIND[b] !== KIND_WATER && KIND[b] !== KIND_LAVA) {
      // La chute est prioritaire : tant que le dessous est libre, le liquide ne s'étale pas.
      this.replace(x, y - 1, z, b, FLUID[kind][8], water ? 'water' : 'lava');
      return;
    }
    if (!water && KIND[b] === KIND_WATER) {
      // La lave tombe sur de l'eau : pierre.
      world.setBlock(x, y - 1, z, BLOCK.PIERRE);
      events.emit('liquid:mix', { x, y: y - 1, z, num: BLOCK.PIERRE });
      return;
    }
    // Sur un sol (ou une source, même au-dessus d'un liquide) : étalement vers la pente la plus proche.
    if (level !== 0 && !blocked(b)) return;
    const next = level === 8 ? 1 : level + drop;
    if (next >= 8) return;
    const cost = this.flowCosts(x, y, z, kind);
    let best = Math.min(cost[0], cost[1], cost[2], cost[3]);
    if (best >= 1000) return;
    for (let d = 0; d < 4; d++) {
      if (cost[d] !== best) continue;
      const nx = x + DX[d], nz = z + DZ[d];
      const n = this.get(nx, y, nz);
      if (blocked(n) || KIND[n] === KIND_WATER || KIND[n] === KIND_LAVA) continue;
      this.replace(nx, y, nz, n, FLUID[kind][next], water ? 'water' : 'lava');
    }
  }

  /** Le liquide `kind` peut-il passer par cette case (pour la recherche de pente) ? */
  passable(n, kind) {
    if (n < 0 || BLOCKED[n]) return false;
    const k = KIND[n];
    if (k === KIND_WATER || k === KIND_LAVA) return k === kind && !SOURCE[n];
    return true;
  }

  /** Coût de chaque direction : distance au trou le plus proche (0 = trou juste à côté, 1000 = fermé). */
  flowCosts(x, y, z, kind) {
    const cost = [1000, 1000, 1000, 1000];
    const reach = kind === KIND_WATER ? 4 : 2;
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d], nz = z + DZ[d];
      if (!this.passable(this.get(nx, y, nz), kind)) continue;
      cost[d] = blocked(this.get(nx, y - 1, nz)) ? this.slope(nx, y, nz, 1, d, kind, reach) : 0;
    }
    // Sol plat sans trou à portée : toutes les directions ouvertes valent 999, le liquide s'étale partout.
    return cost;
  }

  slope(x, y, z, dist, from, kind, reach) {
    let min = 999;
    for (let d = 0; d < 4; d++) {
      if (d === OPPOSITE[from]) continue;
      const nx = x + DX[d], nz = z + DZ[d];
      if (!this.passable(this.get(nx, y, nz), kind)) continue;
      if (!blocked(this.get(nx, y - 1, nz))) return dist;
      if (dist < reach) {
        const c = this.slope(nx, y, nz, dist + 1, d, kind, reach);
        if (c < min) min = c;
      }
    }
    return min;
  }

  // --- Gravité ---------------------------------------------------------------------------------

  gravityTick(x, y, z, num) {
    // Béton en poudre : durcit dès qu'il touche de l'eau (au repos comme en tombant dedans).
    if (HARDENS[num]) {
      for (let i = 0; i < 6; i++) {
        if (KIND[this.get(x + N6[i][0], y + N6[i][1], z + N6[i][2])] !== KIND_WATER) continue;
        this.world.setBlock(x, y, z, HARDENS[num]);
        return;
      }
    }
    const b = this.get(x, y - 1, z);
    // block:settle / block:fall : seulement pour l'affichage (chute animée, render/blockAnimations.js).
    if (blocked(b)) { events.emit('block:settle', { x, y, z, num }); return; }
    // La case quittée devient de l'air (les liquides voisins la rempliront), puis le bloc prend
    // la place du dessous : son arrivée programme le tick suivant, et le départ réveille le bloc
    // du dessus (une colonne de sable descend d'un seul tenant).
    this.world.setBlock(x, y, z, AIR);
    if (this.replace(x, y - 1, z, KIND[b] !== 0 ? AIR : b, num, 'gravity')) events.emit('block:fall', { x, y, z, num });
  }

  // --- Sauvegarde ------------------------------------------------------------------------------

  /** Ticks en attente (écoulements en cours…), pour les reprendre au prochain chargement. */
  serialize() {
    const ticks = [];
    for (const [due, list] of this.queue) {
      for (let i = 0; i < list.length; i += 3) ticks.push(list[i], list[i + 1], list[i + 2], Math.max(1, due - this.tickCount));
    }
    for (const list of this.parked.values()) {
      for (let i = 0; i < list.length; i += 3) ticks.push(list[i], list[i + 1], list[i + 2], 1);
    }
    return { ticks: ticks.slice(0, MAX_PARKED * 4) };
  }

  /** Reprend les ticks sauvegardés : ils attendent l'arrivée de leur chunk. */
  restore(saved) {
    const ticks = saved?.ticks;
    if (!Array.isArray(ticks)) return;
    for (let i = 0; i + 3 < ticks.length; i += 4) {
      const x = ticks[i], y = ticks[i + 1], z = ticks[i + 2];
      if (this.world.getChunk(x >> 4, z >> 4)?.ready) this.scheduleTick(x, y, z, ticks[i + 3]);
      else this.park(x, y, z);
    }
  }
}
