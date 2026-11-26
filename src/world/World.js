import { Chunk } from './Chunk.js';
import { TerrainGenerator } from './TerrainGenerator.js';
import { WorkerPool } from './WorkerPool.js';
import { PAD, paddedIndex } from './mesher.js';
import { isSolid, BLOCK } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y, blockIndex } from './constants.js';
import { createTerrainMaterial } from '../render/TerrainMaterial.js';
import { createWaterMaterial } from '../render/WaterMaterial.js';

/**
 * Gère les chunks autour du joueur (cahier des charges §2.4) :
 * demande -> lecture disque OU génération (worker) -> prêt -> maillage (worker) -> déchargement + sauvegarde.
 */
export class World {
  constructor(scene, { seed, renderDistance, storage, savedChunks }) {
    this.scene = scene;
    this.seed = seed;
    this.renderDistance = renderDistance;
    this.storage = storage;
    this.savedChunks = savedChunks ?? new Set(); // chunks présents sur disque
    this.generator = new TerrainGenerator(seed); // fil principal : hauteurs et biomes seulement
    this.pool = new WorkerPool(seed);
    this.chunks = new Map();
    this.unsaved = new Map(); // chunks modifiés pas encore écrits (y compris déchargés)
    this.materials = { solid: createTerrainMaterial(), water: createWaterMaterial() };
    this.center = null;
    this.wanted = [];
    this.urgent = new Set(); // chunks à remailler en priorité (bloc posé/cassé)
  }

  key(cx, cz) {
    return `${cx},${cz}`;
  }

  getChunk(cx, cz) {
    return this.chunks.get(this.key(cx, cz));
  }

  getBlock(wx, wy, wz) {
    if (wy < MIN_Y || wy > MAX_Y) return BLOCK.AIR;
    const cx = Math.floor(wx / S), cz = Math.floor(wz / S);
    const chunk = this.chunks.get(this.key(cx, cz));
    if (!chunk || !chunk.ready) return BLOCK.AIR;
    return chunk.data[blockIndex(wx - cx * S, wy, wz - cz * S)];
  }

  isChunkReadyAt(wx, wz) {
    return this.getChunk(Math.floor(wx / S), Math.floor(wz / S))?.ready ?? false;
  }

  setBlock(wx, wy, wz, id) {
    if (wy < MIN_Y || wy > MAX_Y) return false;
    const cx = Math.floor(wx / S), cz = Math.floor(wz / S);
    const chunk = this.getChunk(cx, cz);
    if (!chunk || !chunk.ready) return false;
    const lx = wx - cx * S, lz = wz - cz * S;
    chunk.setLocal(lx, wy, lz, id);
    this.unsaved.set(chunk.cx + ',' + chunk.cz, chunk);
    this.urgent.add(chunk);
    // Les voisins touchés (faces de bord + occlusion ambiante) sont remaillés aussi.
    const xs = [0, lx === 0 ? -1 : lx === S - 1 ? 1 : 0];
    const zs = [0, lz === 0 ? -1 : lz === S - 1 ? 1 : 0];
    for (const dx of xs) for (const dz of zs) {
      if (!dx && !dz) continue;
      const n = this.getChunk(cx + dx, cz + dz);
      if (n?.ready) { n.version++; this.urgent.add(n); }
    }
    return true;
  }

  isSolidAt(wx, wy, wz) {
    return isSolid(this.getBlock(Math.floor(wx), Math.floor(wy), Math.floor(wz)));
  }

  /** Y du premier bloc libre au-dessus du sol (données réelles du chunk). */
  getSurfaceHeight(wx, wz) {
    for (let y = MAX_Y; y >= MIN_Y; y--) {
      if (isSolid(this.getBlock(wx, y, wz))) return y + 1;
    }
    return MAX_Y;
  }

  update(playerPos) {
    const cx = Math.floor(playerPos.x / S), cz = Math.floor(playerPos.z / S);
    if (!this.center || this.center.cx !== cx || this.center.cz !== cz) {
      this.center = { cx, cz };
      this.rebuildWanted(cx, cz);
      this.unloadFar(cx, cz);
    }

    // Priorité aux chunks modifiés par le joueur.
    for (const chunk of this.urgent) {
      if (!chunk.ready || this.tryMesh(chunk) || !this.chunks.has(this.key(chunk.cx, chunk.cz))) this.urgent.delete(chunk);
    }
    // Puis du plus proche au plus loin : données (un anneau de plus que la distance de rendu,
    // pour les voisins) et maillage dès que les 8 voisins sont prêts.
    const maxInFlight = this.pool.size * 3;
    for (const w of this.wanted) {
      if (this.pool.busy >= maxInFlight) break;
      const chunk = this.chunks.get(w.key);
      if (!chunk) this.requestData(w.cx, w.cz);
      else if (w.dist <= this.renderDistance) this.tryMesh(chunk);
    }
  }

  rebuildWanted(cx, cz) {
    const r = this.renderDistance + 1;
    this.wanted = [];
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist > r + 0.5) continue;
        this.wanted.push({ cx: cx + dx, cz: cz + dz, key: this.key(cx + dx, cz + dz), dist });
      }
    }
    this.wanted.sort((a, b) => a.dist - b.dist);
  }

  async requestData(cx, cz) {
    const key = this.key(cx, cz);
    const chunk = new Chunk(cx, cz);
    this.chunks.set(key, chunk);
    let data = null;
    const pendingEdit = this.unsaved.get(key);
    if (pendingEdit) {
      data = pendingEdit.data; // déchargé avant d'être écrit : on reprend la copie en mémoire
    } else if (this.storage && this.savedChunks.has(key)) {
      try {
        data = await this.storage.loadChunk(cx, cz);
      } catch (err) {
        console.error(`Chunk ${key} illisible, régénéré :`, err);
      }
    }
    if (!data) data = (await this.pool.run({ type: 'generate', cx, cz })).data;
    if (this.chunks.get(key) !== chunk) return; // déchargé entre-temps
    chunk.setData(data);
    if (pendingEdit) {
      chunk.modified = true;
      this.unsaved.set(key, chunk);
    }
  }

  /** Lance le maillage si le chunk et ses 8 voisins ont leurs données. */
  tryMesh(chunk) {
    if (!chunk.needsMesh || this.chunks.get(this.key(chunk.cx, chunk.cz)) !== chunk) return false;
    const neighbors = [];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const n = this.getChunk(chunk.cx + dx, chunk.cz + dz);
        if (!n || !n.ready) return false;
        neighbors.push({ dx, dz, data: n.data });
      }
    }
    const padded = new Uint8Array(PAD * PAD * H);
    for (let px = -1; px <= S; px++) {
      for (let pz = -1; pz <= S; pz++) {
        const dx = px < 0 ? -1 : px >= S ? 1 : 0;
        const dz = pz < 0 ? -1 : pz >= S ? 1 : 0;
        const src = neighbors[(dx + 1) * 3 + (dz + 1)].data;
        const lx = px - dx * S, lz = pz - dz * S;
        const from = (lx * S + lz) * H;
        padded.set(src.subarray(from, from + H), paddedIndex(px, MIN_Y, pz));
      }
    }
    const version = chunk.version;
    chunk.meshing = true;
    this.pool.run({ type: 'mesh', cx: chunk.cx, cz: chunk.cz, padded }, [padded.buffer]).then(({ mesh }) => {
      chunk.meshing = false;
      if (this.chunks.get(this.key(chunk.cx, chunk.cz)) !== chunk) return;
      chunk.applyMesh(mesh, this.materials);
      chunk.meshedVersion = version;
      if (!chunk.group.parent) this.scene.add(chunk.group);
    });
    return true;
  }

  unloadFar(cx, cz) {
    const limit = this.renderDistance + 3;
    for (const [key, chunk] of this.chunks) {
      if (Math.max(Math.abs(chunk.cx - cx), Math.abs(chunk.cz - cz)) <= limit) continue;
      chunk.dispose();
      this.chunks.delete(key);
      this.urgent.delete(chunk);
      // Un chunk modifié reste dans `unsaved` jusqu'à la prochaine sauvegarde.
    }
  }

  /** Chunks modifiés à écrire, puis marque comme sauvegardés une fois l'écriture réussie. */
  takeUnsaved() {
    const list = [];
    for (const [key, chunk] of this.unsaved) list.push({ key, cx: chunk.cx, cz: chunk.cz, data: chunk.data.slice() });
    return list;
  }

  markSaved(list) {
    for (const c of list) {
      this.savedChunks.add(c.key);
      const live = this.unsaved.get(c.key);
      // Si le chunk a encore changé pendant l'écriture, on le garde pour la prochaine fois.
      if (live && equalBytes(live.data, c.data)) this.unsaved.delete(c.key);
    }
  }

  /** Proportion des chunks proches (rayon 2) déjà affichés, pour l'écran de chargement. */
  spawnProgress(pos, radius = 2) {
    const cx = Math.floor(pos.x / S), cz = Math.floor(pos.z / S);
    let total = 0, done = 0;
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        total++;
        const c = this.getChunk(cx + dx, cz + dz);
        if (c && c.meshedVersion >= 0) done++;
      }
    }
    return done / total;
  }

  get loadedChunkCount() {
    let n = 0;
    for (const c of this.chunks.values()) if (c.group.parent) n++;
    return n;
  }

  updateShaders(time, cycle) {
    this.materials.solid.userData.uniforms.uTime.value = time;
    const w = this.materials.water.userData.uniforms;
    w.uTime.value = time;
    w.uSunDir.value.copy(cycle.sunDir);
    w.uSunColor.value.copy(cycle.sunColor);
    w.uSkyColor.value.copy(cycle.horizon);
    w.uDaylight.value = cycle.daylight;
  }
}

function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
