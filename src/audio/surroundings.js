// Ce qui entoure le joueur, vu par les sons d'ambiance, la musique et les particules :
// est-il sous terre ? y a-t-il de la lave, des torches, des feuillages, des feux, des fourneaux allumés tout près ?
//
// Le monde ne tient pas de liste des torches : on balaie donc un petit volume autour du joueur,
// quelques blocs par image (un tour complet en moins d'une seconde), ce qui ne coûte presque rien.
// Logique pure (le monde est injecté) : testée dans tests/audio.test.js.

const KIND_TORCH = 1, KIND_LAVA = 2, KIND_LEAVES = 3, KIND_FIRE = 4, KIND_SOUL_FIRE = 5, KIND_FURNACE = 6, KIND_CONDUIT = 7, KIND_HIVE = 8;
export const MAX_TORCHES = 24;
export const MAX_FIRES = 40;
export const MAX_LAVA_TOPS = 32;
export const MAX_FURNACES = 12;
export const MAX_CONDUITS = 8;
export const MAX_HIVES = 8;
const FURNACE_KIND = { fourneau: 0, haut_fourneau: 1, fumoir: 2 };
const FACING_INDEX = { n: 0, e: 1, s: 2, w: 3 };

/** Classe chaque numéro de bloc : torche, lave, feuillage, feu, fourneau allumé ou rien. */
export function buildKindTable(blockDefs) {
  const kinds = new Uint8Array(blockDefs.length);
  blockDefs.forEach((def, i) => {
    if (def.model === 'torch') kinds[i] = KIND_TORCH;
    else if (def.layer === 'lava' || def.pattern === 'lava') kinds[i] = KIND_LAVA;
    else if (def.pattern === 'leaves') kinds[i] = KIND_LEAVES;
    else if (def.pattern === 'fire') kinds[i] = def.key === 'feu_ames' ? KIND_SOUL_FIRE : KIND_FIRE;
    else if (def.pattern === 'furnace' && def.state?.lit === true) kinds[i] = KIND_FURNACE;
    else if (def.model === 'conduit') kinds[i] = KIND_CONDUIT;
    else if (def.model === 'beehive') kinds[i] = KIND_HIVE;
  });
  return kinds;
}

/** Fourneau allumé `def` : (sorte 0 fourneau / 1 haut fourneau / 2 fumoir, direction de la bouche 0..3 = n e s w). */
function furnaceInfo(def) {
  return [FURNACE_KIND[def.key] ?? 0, FACING_INDEX[def.state.facing] ?? 0];
}

export class Surroundings {
  /**
   * @param world     { getBlock, getSkyLight, generator? }
   * @param blockDefs BLOCK_DEFS
   * @param o         { radius, halfHeight, perFrame }
   */
  constructor(world, blockDefs, { radius = 8, halfHeight = 5, perFrame = 220 } = {}) {
    this.world = world;
    this.kinds = buildKindTable(blockDefs);
    this.radius = radius;
    this.halfHeight = halfHeight;
    this.perFrame = perFrame;
    this.side = radius * 2 + 1;
    this.height = halfHeight * 2 + 1;
    this.total = this.side * this.side * this.height;

    // Résultats du dernier tour complet.
    this.torches = new Float32Array(MAX_TORCHES * 3); // centres des blocs torche
    this.torchCount = 0;
    this.lavaCount = 0;
    this.lava = { x: 0, y: 0, z: 0, distance: Infinity }; // lave la plus proche
    this.leaves = 0;
    this.fires = new Float32Array(MAX_FIRES * 4);       // (x, y, z, âmes ? 1 : 0), centres des feux
    this.fireCount = 0;
    this.fire = { x: 0, y: 0, z: 0, distance: Infinity }; // feu le plus proche (crépitement)
    this.lavaTops = new Float32Array(MAX_LAVA_TOPS * 3); // surfaces de lave à l'air libre (bulles)
    this.lavaTopCount = 0;
    this.furnaces = new Float32Array(MAX_FURNACES * 5);  // (x, y, z, sorte, bouche) des fourneaux allumés
    this.furnaceCount = 0;
    this.conduits = new Float32Array(MAX_CONDUITS * 3);  // centres des conduits (lucioles qui y plongent)
    this.conduitCount = 0;
    this.hives = new Float32Array(MAX_HIVES * 4);        // (x, y, z, façade 0..3 = n e s w) des ruches
    this.hiveCount = 0;
    this.blockDefs = blockDefs;
    // État courant (mis à jour par updateContext).
    this.exposure = 1;       // lumière du ciel à la tête, 0..1
    this.underground = false;
    this.depth = 0;          // blocs sous la surface du terrain
    this.biome = null;

    // Tour en cours.
    this.cursor = 0;
    this.origin = { x: 0, y: 0, z: 0 };
    this.pending = {
      torches: new Float32Array(MAX_TORCHES * 3), torchCount: 0, lavaCount: 0, lava: { x: 0, y: 0, z: 0, d2: Infinity }, leaves: 0,
      fires: new Float32Array(MAX_FIRES * 4), fireCount: 0, fire: { x: 0, y: 0, z: 0, d2: Infinity },
      lavaTops: new Float32Array(MAX_LAVA_TOPS * 3), lavaTopCount: 0, furnaces: new Float32Array(MAX_FURNACES * 5), furnaceCount: 0,
      conduits: new Float32Array(MAX_CONDUITS * 3), conduitCount: 0, hives: new Float32Array(MAX_HIVES * 4), hiveCount: 0,
    };
    this.contextTimer = 0;
    this.passes = 0;
  }

  /** Avance le balayage de `perFrame` blocs ; `p` = position des yeux du joueur. */
  scan(p) {
    const { side, height, radius, halfHeight, pending, kinds, world } = this;
    let budget = this.perFrame;
    while (budget-- > 0) {
      if (this.cursor === 0) {
        this.origin.x = Math.floor(p.x); this.origin.y = Math.floor(p.y); this.origin.z = Math.floor(p.z);
        pending.torchCount = 0; pending.lavaCount = 0; pending.leaves = 0; pending.lava.d2 = Infinity;
        pending.fireCount = 0; pending.fire.d2 = Infinity; pending.lavaTopCount = 0; pending.furnaceCount = 0; pending.conduitCount = 0; pending.hiveCount = 0;
      }
      const i = this.cursor;
      const lx = i % side, lz = Math.floor(i / side) % side, ly = Math.floor(i / (side * side));
      const x = this.origin.x + lx - radius, y = this.origin.y + ly - halfHeight, z = this.origin.z + lz - radius;
      const num = world.getBlock(x, y, z);
      const kind = kinds[num];
      if (kind === KIND_TORCH) {
        if (pending.torchCount < MAX_TORCHES) {
          const k = pending.torchCount++ * 3;
          pending.torches[k] = x + 0.5; pending.torches[k + 1] = y + 0.5; pending.torches[k + 2] = z + 0.5;
        }
      } else if (kind === KIND_LAVA) {
        pending.lavaCount++;
        const dx = x + 0.5 - p.x, dy = y + 0.5 - p.y, dz = z + 0.5 - p.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < pending.lava.d2) { pending.lava.d2 = d2; pending.lava.x = x + 0.5; pending.lava.y = y + 0.5; pending.lava.z = z + 0.5; }
        // Surface à l'air libre : on y fait éclater des bulles (une case sur deux au hasard, pour varier).
        if (pending.lavaTopCount < MAX_LAVA_TOPS && ((x * 7 + z * 13 + this.passes) & 1) === 0 && world.getBlock(x, y + 1, z) === 0) {
          const k = pending.lavaTopCount++ * 3;
          pending.lavaTops[k] = x + 0.5; pending.lavaTops[k + 1] = y + 0.9; pending.lavaTops[k + 2] = z + 0.5;
        }
      } else if (kind === KIND_LEAVES) pending.leaves++;
      else if (kind === KIND_FIRE || kind === KIND_SOUL_FIRE) {
        if (pending.fireCount < MAX_FIRES) {
          const k = pending.fireCount++ * 4;
          pending.fires[k] = x + 0.5; pending.fires[k + 1] = y; pending.fires[k + 2] = z + 0.5; pending.fires[k + 3] = kind === KIND_SOUL_FIRE ? 1 : 0;
        }
        const dx = x + 0.5 - p.x, dy = y + 0.5 - p.y, dz = z + 0.5 - p.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < pending.fire.d2) { pending.fire.d2 = d2; pending.fire.x = x + 0.5; pending.fire.y = y + 0.5; pending.fire.z = z + 0.5; }
      } else if (kind === KIND_HIVE && pending.hiveCount < MAX_HIVES) {
        const k = pending.hiveCount++ * 4;
        pending.hives[k] = x + 0.5; pending.hives[k + 1] = y; pending.hives[k + 2] = z + 0.5; pending.hives[k + 3] = FACING_INDEX[this.blockDefs[num].state.facing] ?? 0;
      } else if (kind === KIND_CONDUIT && pending.conduitCount < MAX_CONDUITS) {
        const k = pending.conduitCount++ * 3;
        pending.conduits[k] = x + 0.5; pending.conduits[k + 1] = y + 0.5; pending.conduits[k + 2] = z + 0.5;
      } else if (kind === KIND_FURNACE && pending.furnaceCount < MAX_FURNACES) {
        const [sort, face] = furnaceInfo(this.blockDefs[num]);
        const k = pending.furnaceCount++ * 5;
        pending.furnaces[k] = x + 0.5; pending.furnaces[k + 1] = y; pending.furnaces[k + 2] = z + 0.5; pending.furnaces[k + 3] = sort; pending.furnaces[k + 4] = face;
      }

      if (++this.cursor >= this.total) { // tour terminé : on publie
        this.cursor = 0;
        this.passes++;
        const swap = this.torches; this.torches = pending.torches; pending.torches = swap;
        this.torchCount = pending.torchCount;
        this.lavaCount = pending.lavaCount;
        this.leaves = pending.leaves;
        this.lava.x = pending.lava.x; this.lava.y = pending.lava.y; this.lava.z = pending.lava.z;
        this.lava.distance = Math.sqrt(pending.lava.d2);
        for (const [list, count] of [['fires', 'fireCount'], ['lavaTops', 'lavaTopCount'], ['furnaces', 'furnaceCount'], ['conduits', 'conduitCount'], ['hives', 'hiveCount']]) {
          const sw = this[list]; this[list] = pending[list]; pending[list] = sw;
          this[count] = pending[count];
        }
        this.fire.x = pending.fire.x; this.fire.y = pending.fire.y; this.fire.z = pending.fire.z;
        this.fire.distance = Math.sqrt(pending.fire.d2);
      }
    }
  }

  /** Lumière du ciel à la tête, profondeur sous le terrain, biome (appelé deux fois par seconde). */
  updateContext(p) {
    const x = Math.floor(p.x), y = Math.floor(p.y), z = Math.floor(p.z);
    const world = this.world;
    const sky = world.getSkyLight ? world.getSkyLight(x, y, z) : 15;
    this.exposure = sky / 15;
    let surface = null;
    try {
      surface = world.generator?.getHeight(x, z) ?? null;
      this.biome = surface !== null ? world.generator.getBiome?.(x, z, surface) ?? null : null;
    } catch { surface = null; }
    this.depth = surface !== null ? surface - p.y : (sky <= 2 ? 10 : 0);
    // Sous terre = presque pas de ciel ET nettement sous le niveau du terrain (une maison fermée
    // ou le dessous d'un arbre ne comptent pas).
    this.underground = sky <= 4 && this.depth > 6;
  }

  update(dt, eye) {
    this.scan(eye);
    this.contextTimer -= dt;
    if (this.contextTimer <= 0) { this.contextTimer = 0.5; this.updateContext(eye); }
  }
}
