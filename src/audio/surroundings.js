// Ce qui entoure le joueur, vu par les sons d'ambiance, la musique et les particules :
// est-il sous terre ? y a-t-il de la lave, des torches, des feuillages tout près ?
//
// Le monde ne tient pas de liste des torches : on balaie donc un petit volume autour du joueur,
// quelques blocs par image (un tour complet en moins d'une seconde), ce qui ne coûte presque rien.
// Logique pure (le monde est injecté) : testée dans tests/audio.test.js.

const KIND_TORCH = 1, KIND_LAVA = 2, KIND_LEAVES = 3;
export const MAX_TORCHES = 24;

/** Classe chaque numéro de bloc : torche, lave, feuillage ou rien. */
export function buildKindTable(blockDefs) {
  const kinds = new Uint8Array(blockDefs.length);
  blockDefs.forEach((def, i) => {
    if (def.model === 'torch') kinds[i] = KIND_TORCH;
    else if (def.layer === 'lava' || def.pattern === 'lava') kinds[i] = KIND_LAVA;
    else if (def.pattern === 'leaves') kinds[i] = KIND_LEAVES;
  });
  return kinds;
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
    // État courant (mis à jour par updateContext).
    this.exposure = 1;       // lumière du ciel à la tête, 0..1
    this.underground = false;
    this.depth = 0;          // blocs sous la surface du terrain
    this.biome = null;

    // Tour en cours.
    this.cursor = 0;
    this.origin = { x: 0, y: 0, z: 0 };
    this.pending = { torches: new Float32Array(MAX_TORCHES * 3), torchCount: 0, lavaCount: 0, lava: { x: 0, y: 0, z: 0, d2: Infinity }, leaves: 0 };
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
      }
      const i = this.cursor;
      const lx = i % side, lz = Math.floor(i / side) % side, ly = Math.floor(i / (side * side));
      const x = this.origin.x + lx - radius, y = this.origin.y + ly - halfHeight, z = this.origin.z + lz - radius;
      const kind = kinds[world.getBlock(x, y, z)];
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
      } else if (kind === KIND_LEAVES) pending.leaves++;

      if (++this.cursor >= this.total) { // tour terminé : on publie
        this.cursor = 0;
        this.passes++;
        const swap = this.torches; this.torches = pending.torches; pending.torches = swap;
        this.torchCount = pending.torchCount;
        this.lavaCount = pending.lavaCount;
        this.leaves = pending.leaves;
        this.lava.x = pending.lava.x; this.lava.y = pending.lava.y; this.lava.z = pending.lava.z;
        this.lava.distance = Math.sqrt(pending.lava.d2);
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
