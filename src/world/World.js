import * as THREE from 'three';
import { Chunk, blockIndex } from './Chunk.js';
import { TerrainGenerator } from './TerrainGenerator.js';
import { BLOCK, isSolid } from './blocks.js';
import { CHUNK_SIZE, CHUNK_HEIGHT, RENDER_DISTANCE, CHUNKS_PER_FRAME } from './constants.js';
import { createTerrainMaterial } from '../render/TerrainMaterial.js';
import { createWaterMaterial } from '../render/WaterMaterial.js';

/**
 * Gère l'ensemble des chunks : génération à la demande autour du joueur,
 * maillage incrémental, déchargement, accès aux blocs en coordonnées monde.
 */
export class World {
  constructor(scene, seed = 1337) {
    this.scene = scene;
    this.generator = new TerrainGenerator(seed);
    this.chunks = new Map(); // "cx,cz" -> Chunk
    this.materials = {
      solid: createTerrainMaterial(),
      water: createWaterMaterial(),
    };
    this.lastCenter = { cx: Infinity, cz: Infinity };
    this.queue = []; // chunks à générer/mailler, triés par distance
  }

  key(cx, cz) {
    return `${cx},${cz}`;
  }

  getChunk(cx, cz) {
    return this.chunks.get(this.key(cx, cz));
  }

  /** Crée le chunk (données uniquement) s'il n'existe pas. */
  ensureChunkData(cx, cz) {
    let chunk = this.getChunk(cx, cz);
    if (!chunk) {
      chunk = new Chunk(cx, cz);
      this.chunks.set(this.key(cx, cz), chunk);
    }
    if (!chunk.hasData) {
      this.generator.fillChunk(cx, cz, chunk.data, blockIndex);
      chunk.hasData = true;
    }
    return chunk;
  }

  getBlock(wx, wy, wz) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return BLOCK.AIR;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const chunk = this.getChunk(cx, cz);
    if (!chunk || !chunk.hasData) return BLOCK.AIR;
    return chunk.getLocal(wx - cx * CHUNK_SIZE, wy, wz - cz * CHUNK_SIZE);
  }

  setBlock(wx, wy, wz, id) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const chunk = this.getChunk(cx, cz);
    if (!chunk || !chunk.hasData) return;
    const lx = wx - cx * CHUNK_SIZE;
    const lz = wz - cz * CHUNK_SIZE;
    chunk.setLocal(lx, wy, lz, id);
    // Les voisins en bordure doivent aussi être remaillés.
    if (lx === 0) this.markDirty(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.markDirty(cx + 1, cz);
    if (lz === 0) this.markDirty(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.markDirty(cx, cz + 1);
  }

  markDirty(cx, cz) {
    const c = this.getChunk(cx, cz);
    if (c) c.dirty = true;
  }

  isSolidAt(wx, wy, wz) {
    return isSolid(this.getBlock(Math.floor(wx), Math.floor(wy), Math.floor(wz)));
  }

  /** Hauteur du premier bloc solide sous le ciel (pour le spawn). */
  getSurfaceHeight(wx, wz) {
    for (let y = CHUNK_HEIGHT - 1; y >= 0; y--) {
      const id = this.getBlock(wx, y, wz);
      if (isSolid(id)) return y + 1;
    }
    return CHUNK_HEIGHT;
  }

  /**
   * À appeler chaque frame avec la position du joueur. Charge les chunks
   * manquants dans le rayon de rendu (quelques-uns par frame), remaille les
   * chunks modifiés, décharge ceux trop loin.
   */
  update(playerPos) {
    const cx = Math.floor(playerPos.x / CHUNK_SIZE);
    const cz = Math.floor(playerPos.z / CHUNK_SIZE);

    if (cx !== this.lastCenter.cx || cz !== this.lastCenter.cz) {
      this.lastCenter = { cx, cz };
      this.rebuildQueue(cx, cz);
      this.unloadFar(cx, cz);
    }

    let budget = CHUNKS_PER_FRAME;
    while (budget > 0 && this.queue.length > 0) {
      const [qx, qz] = this.queue.shift();
      const chunk = this.getChunk(qx, qz);
      if (chunk && !chunk.dirty) continue;
      this.loadChunk(qx, qz);
      budget--;
    }

    // Remaillage des chunks modifiés (pose/casse de blocs) dans le rayon visible.
    if (budget > 0) {
      for (const chunk of this.chunks.values()) {
        if (!chunk.dirty || !chunk.group.parent) continue;
        this.meshChunk(chunk);
        if (--budget === 0) break;
      }
    }
  }

  rebuildQueue(cx, cz) {
    this.queue.length = 0;
    const r = RENDER_DISTANCE;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz > r * r + r) continue; // disque plutôt que carré
        const chunk = this.getChunk(cx + dx, cz + dz);
        if (chunk && !chunk.dirty && chunk.group.parent) continue;
        this.queue.push([cx + dx, cz + dz, dx * dx + dz * dz]);
      }
    }
    this.queue.sort((a, b) => a[2] - b[2]);
  }

  loadChunk(cx, cz) {
    // Les 4 voisins doivent avoir leurs données pour un culling correct des bords.
    this.ensureChunkData(cx + 1, cz);
    this.ensureChunkData(cx - 1, cz);
    this.ensureChunkData(cx, cz + 1);
    this.ensureChunkData(cx, cz - 1);
    const chunk = this.ensureChunkData(cx, cz);
    this.meshChunk(chunk);
    if (!chunk.group.parent) this.scene.add(chunk.group);
  }

  meshChunk(chunk) {
    chunk.buildMesh((x, y, z) => this.getBlock(x, y, z), this.materials);
  }

  unloadFar(cx, cz) {
    const limit = RENDER_DISTANCE + 3;
    for (const [key, chunk] of this.chunks) {
      const dx = chunk.cx - cx, dz = chunk.cz - cz;
      if (Math.max(Math.abs(dx), Math.abs(dz)) > limit) {
        this.scene.remove(chunk.group);
        chunk.dispose();
        this.chunks.delete(key);
      }
    }
  }

  /** Précharge de façon synchrone la zone de spawn pour ne pas tomber dans le vide. */
  preload(wx, wz, radius = 2) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) this.loadChunk(cx + dx, cz + dz);
    }
  }

  /** Met à jour les uniforms des shaders (temps, soleil). */
  updateShaders(time, cycle) {
    this.materials.solid.userData.uniforms.uTime.value = time;
    const w = this.materials.water.userData.uniforms;
    w.uTime.value = time;
    w.uSunDir.value.copy(cycle.sunDir);
    w.uSunColor.value.copy(cycle.sunColor);
    w.uSkyColor.value.copy(cycle.horizon);
    w.uDaylight.value = cycle.daylight;
  }

  get loadedChunkCount() {
    let n = 0;
    for (const c of this.chunks.values()) if (c.group.parent) n++;
    return n;
  }
}
