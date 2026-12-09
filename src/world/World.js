import { Chunk } from './Chunk.js';
import { getDimension, createGenerator } from './dimensions.js';
import { WorkerPool } from './WorkerPool.js';
import { PAD, paddedIndex } from './mesher.js';
import { LightEngine, OPACITY, EMISSION, EDGE_XM, EDGE_XP, EDGE_ZM, EDGE_ZP } from './light.js';
import { Simulation } from './simulation.js';
import { isSolid, isLiquid, BLOCK, BLOCK_DEFS } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y, blockIndex } from './constants.js';
import { createTerrainMaterial } from '../render/TerrainMaterial.js';
import { createWaterMaterial } from '../render/WaterMaterial.js';

/**
 * Gère les chunks autour du joueur (cahier des charges §2.4) :
 * demande -> lecture disque OU génération (worker) -> lumière (worker) -> raccord de la lumière aux
 * voisins -> maillage (worker) -> déchargement + sauvegarde.
 * Lumière : voir light.js. Chaque chunk garde son tableau de lumière ; `getSkyLight` et
 * `getBlockLight` donnent les valeurs affichées.
 * Simulation : voir simulation.js. `update` fait avancer les ticks (20/s) ; chaque `setBlock`
 * prévient la simulation (voisins, liquides, gravité). Les blocs changés PAR la simulation sont
 * sauvegardés comme ceux du joueur, mais leurs chunks ne sont remaillés qu'une fois par
 * SIM_REMESH_MS au plus (`simDirty`), au lieu d'une fois par bloc.
 */

// Temps maximal consacré par image au raccord de la lumière des chunks qui arrivent (ms).
const STITCH_BUDGET_MS = 3;
// Délai minimal entre deux remaillages d'un même chunk demandés par la simulation (ms).
const SIM_REMESH_MS = 150;

export class World {
  /**
   * `pool` et `materials` peuvent être fournis (tests sans navigateur : pas de workers ni de shaders).
   */
  constructor(scene, { seed, renderDistance, storage, savedChunks, pool, materials, dimension = 'surface' }) {
    this.scene = scene;
    this.seed = seed;
    this.renderDistance = renderDistance;
    this.storage = storage;
    this.savedChunks = savedChunks ?? new Set(); // chunks présents sur disque
    this.dimension = getDimension(dimension);
    // Fil principal : hauteurs et biomes seulement (la génération se fait dans les workers).
    this.generator = createGenerator(this.dimension.id, seed);
    this.pool = pool ?? new WorkerPool(seed, undefined, this.dimension.id);
    this.chunks = new Map();
    this.unsaved = new Map(); // chunks modifiés pas encore écrits (y compris déchargés)
    this.materials = materials ?? { solid: createTerrainMaterial(), water: createWaterMaterial() };
    this.center = null;
    this.wanted = [];
    this.urgent = new Set(); // chunks à remailler en priorité (bloc posé/cassé)
    this.simDirty = new Set(); // chunks changés par la simulation : remaillage groupé
    this.batchEdits = false;     // grosse explosion en cours : remaillage groupé (setBlock)
    /** Cases masquées au maillage (bloc qui tombe, bloc qui apparaît) : animées à part, voir render/blockAnimations.js. */
    this.hidden = new Map();
    this.simulation = new Simulation(this, { seed, simDistance: Math.min(renderDistance ?? 8, 8) });
    // Cache du dernier chunk lu par getBlock (les lectures sont très locales).
    this._gc = null; this._gcx = 0; this._gcz = 0;
    this.light = new LightEngine((cx, cz) => this.chunks.get(this.key(cx, cz)));
    this.meshJobs = 0; // nombre de maillages lancés (diagnostic)
    /**
     * Maillages reçus des workers, posés dans la scène au fil des images dans la limite de
     * `meshBudgetMs` (envoi des géométries à la carte graphique) : sur une petite machine, une rafale
     * de chunks arrivés ensemble ne fige plus l'image. Pendant un chargement, tout est posé aussitôt.
     */
    this.meshQueue = [];
    this.meshBudgetMs = 4;
    this.toStitch = []; // chunks dont la lumière doit encore être raccordée à celle des voisins
    /** Mesures (ms cumulées et nombre) du raccord entre chunks et des mises à jour après modification. */
    this.lightStats = { stitchMs: 0, stitchCount: 0, editMs: 0, editCount: 0 };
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
    let chunk = this._gc;
    if (!chunk || cx !== this._gcx || cz !== this._gcz) {
      chunk = this.chunks.get(this.key(cx, cz));
      if (!chunk || !chunk.ready) return BLOCK.AIR;
      this._gc = chunk; this._gcx = cx; this._gcz = cz;
    }
    return chunk.data[blockIndex(wx - cx * S, wy, wz - cz * S)];
  }

  /** À appeler quand l'ensemble des chunks change (chargement, déchargement). */
  invalidateChunkCache() {
    this._gc = null;
    this.light.invalidateCache();
    this.simulation.invalidateCache();
  }

  /** Programme un tick du bloc en (x, y, z) dans `delay` ticks de jeu (20 par seconde). */
  scheduleTick(wx, wy, wz, delay = 1) {
    return this.simulation.scheduleTick(wx, wy, wz, delay);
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
    const old = chunk.data[blockIndex(lx, wy, lz)];
    if (old === id) return true;
    chunk.setLocal(lx, wy, lz, id);
    this.unsaved.set(chunk.cx + ',' + chunk.cz, chunk);
    // Bloc changé par le joueur : remaillage immédiat. Par la simulation ou une grosse explosion
    // (`batchEdits`, entity/Blast.js) : groupé, au plus un remaillage par SIM_REMESH_MS (voir update).
    const remesh = this.simulation.ticking || this.batchEdits ? this.simDirty : this.urgent;
    remesh.add(chunk);
    // Lumière : retrait puis re-propagation autour du bloc, tout de suite (travail borné par la
    // portée de 15 blocs), pour que l'API et le prochain maillage soient à jour. Inutile si le
    // nouveau bloc laisse passer et émet autant de lumière que l'ancien (niveau d'eau, âge d'une culture…).
    if (OPACITY[old] !== OPACITY[id] || EMISSION[old] !== EMISSION[id]) {
      const t0 = performance.now();
      this.light.invalidateCache();
      this.light.onBlockChanged(wx, wy, wz, id);
      this.flushLight(remesh);
      this.lightStats.editMs += performance.now() - t0;
      this.lightStats.editCount++;
    }
    // Les voisins touchés (faces de bord + occlusion ambiante) sont remaillés aussi.
    const xs = [0, lx === 0 ? -1 : lx === S - 1 ? 1 : 0];
    const zs = [0, lz === 0 ? -1 : lz === S - 1 ? 1 : 0];
    for (const dx of xs) for (const dz of zs) {
      if (!dx && !dz) continue;
      const n = this.getChunk(cx + dx, cz + dz);
      if (n?.ready) { n.version++; remesh.add(n); }
    }
    // Simulation : voisins prévenus, liquides et sable réveillés.
    this.simulation.onBlockChanged(wx, wy, wz, old, id);
    return true;
  }

  /**
   * Lumière du ciel (0–15) en coordonnées monde entières, telle qu'elle est affichée. C'est la
   * valeur « de jour » : la nuit, le rendu la ramène à 4 au plus (§10.1), le tableau ne change pas.
   * Au-dessus de Y = 319 : 15 ; sous Y = −64 : 0 ; chunk non chargé : 15 (inconnu, supposé à ciel ouvert).
   */
  getSkyLight(wx, wy, wz) {
    return this.light.getSkyLight(wx, wy, wz);
  }

  /**
   * Masque (ou réaffiche) la case (x, y, z) dans le maillage du terrain, sans toucher aux données :
   * collisions, lumière et sauvegarde voient toujours le bloc. Sert aux animations (un bloc de sable
   * qui tombe est dessiné à part, en mouvement continu). Rend le chunk de la case (ou null), dont la
   * `version` après l'appel indique quel maillage tiendra compte du changement.
   */
  setHidden(wx, wy, wz, on) {
    const key = `${wx},${wy},${wz}`;
    if (on ? this.hidden.has(key) : !this.hidden.has(key)) return this.getChunk(Math.floor(wx / S), Math.floor(wz / S));
    if (on) this.hidden.set(key, [wx, wy, wz]); else this.hidden.delete(key);
    const cx = Math.floor(wx / S), cz = Math.floor(wz / S);
    const lx = wx - cx * S, lz = wz - cz * S;
    const remesh = this.simulation.ticking ? this.simDirty : this.urgent;
    const xs = [0, lx === 0 ? -1 : lx === S - 1 ? 1 : 0];
    const zs = [0, lz === 0 ? -1 : lz === S - 1 ? 1 : 0];
    for (const dx of xs) for (const dz of zs) {
      const n = this.getChunk(cx + dx, cz + dz);
      if (n?.ready) { n.version++; remesh.add(n); }
    }
    return this.getChunk(cx, cz);
  }

  /** Lumière de bloc (0–15 : torches, lave) en coordonnées monde entières ; 0 si chunk non chargé. */
  getBlockLight(wx, wy, wz) {
    return this.light.getBlockLight(wx, wy, wz);
  }

  /**
   * Les chunks dont la lumière vient de changer (et leurs voisins touchés au bord) sont à remailler.
   * `urgent` : false, true (file prioritaire) ou l'ensemble où les inscrire (`urgent`, `simDirty`).
   */
  flushLight(urgent) {
    const target = urgent === true ? this.urgent : urgent || null;
    const dirty = this.light.dirty;
    if (dirty.size === 0) return;
    const remesh = new Set();
    for (const chunk of dirty) {
      const e = chunk.lightEdges;
      chunk.lightEdges = 0;
      remesh.add(chunk);
      // Les deux bords opposés peuvent être touchés à la fois : on teste chaque bit.
      for (const [bit, ox, oz] of [[EDGE_XM, -1, 0], [EDGE_XP, 1, 0], [EDGE_ZM, 0, -1], [EDGE_ZP, 0, 1]]) {
        if (!(e & bit)) continue;
        remesh.add(this.getChunk(chunk.cx + ox, chunk.cz + oz));
        // Coins : le voisin en diagonale lit aussi cette colonne (lumière douce).
        if (ox !== 0) for (const z2 of [-1, 1]) if (e & (z2 < 0 ? EDGE_ZM : EDGE_ZP)) remesh.add(this.getChunk(chunk.cx + ox, chunk.cz + z2));
      }
    }
    dirty.clear();
    for (const chunk of remesh) {
      if (!chunk?.ready) continue;
      chunk.version++;
      if (target) target.add(chunk);
    }
  }

  /** Raccorde la lumière des chunks arrivés depuis la dernière image, dans la limite du budget. */
  stitchPending() {
    if (this.toStitch.length === 0) return;
    const t0 = performance.now();
    let n = 0;
    while (this.toStitch.length) {
      const chunk = this.toStitch.shift();
      if (this.chunks.get(this.key(chunk.cx, chunk.cz)) !== chunk) continue; // déchargé entre-temps
      // Seulement avec les voisins déjà raccordés : les autres feront le raccord à leur tour.
      const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dx, dz]) => this.getChunk(chunk.cx + dx, chunk.cz + dz)?.lit);
      this.light.stitch(chunk.cx, chunk.cz, sides);
      chunk.lit = true;
      n++;
      if (performance.now() - t0 > STITCH_BUDGET_MS) break;
    }
    this.flushLight(false);
    this.lightStats.stitchMs += performance.now() - t0;
    this.lightStats.stitchCount += n;
  }

  /**
   * Point d'apparition sûr près de (wx, wz) : un sol « naturel » (ni feuillage ni tronc, pas sous
   * l'eau), cherché en spirale dans les chunks déjà chargés. Évite d'apparaître sur la cime d'un
   * arbre et de se blesser en descendant. Retourne { x, y, z } (y = premier bloc libre) ou null.
   */
  findSafeGround(wx, wz, radius = 12) {
    for (let r = 0; r <= radius; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const x = wx + dx, z = wz + dz;
          if (!this.isChunkReadyAt(x, z)) continue;
          const y = this.getSurfaceHeight(x, z);
          const ground = BLOCK_DEFS[this.getBlock(x, y - 1, z)];
          if (!ground || ground.pattern === 'leaves' || ground.pattern === 'log') continue;
          if (isLiquid(this.getBlock(x, y, z)) || isSolid(this.getBlock(x, y + 1, z))) continue;
          return { x, y, z };
        }
      }
    }
    return null;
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

    this.applyMeshes();
    this.stitchPending();
    this.simulation.update();

    // Chunks changés par la simulation : au plus un remaillage par SIM_REMESH_MS et par chunk.
    if (this.simDirty.size) {
      const now = performance.now();
      for (const chunk of this.simDirty) {
        if (now - (chunk.simMeshedAt ?? 0) < SIM_REMESH_MS) continue;
        chunk.simMeshedAt = now;
        this.simDirty.delete(chunk);
        this.urgent.add(chunk);
      }
    }
    this.dispatch();
  }

  /**
   * Mode « chargement » : tant qu'il est actif, chaque résultat de worker relance aussitôt la file
   * (raccord de lumière + nouveaux travaux) sans attendre l'image suivante. Le remplissage du monde ne
   * dépend alors plus du nombre d'images par seconde, souvent bas pendant le chargement.
   */
  setEager(on) {
    this.eager = on;
    // Au chargement, chaque worker garde plus de travaux d'avance : il continue de générer même
    // quand le fil principal est pris (compilation des shaders, première image).
    if (this.pool.depth !== undefined) this.pool.depth = on ? 4 : 2;
    if (on) this.kick();
  }

  /**
   * Lance la génération autour de `playerPos` dès l'ouverture de la page, avant la première image et
   * avant la préparation des shaders : les workers travaillent pendant que la page finit de s'installer.
   */
  prefetch(playerPos) {
    const cx = Math.floor(playerPos.x / S), cz = Math.floor(playerPos.z / S);
    this.center = { cx, cz };
    this.rebuildWanted(cx, cz);
    this.setEager(true);
    this.dispatch();
  }

  kick() {
    if (!this.eager || this.kickQueued || !this.center) return;
    this.kickQueued = true;
    setTimeout(() => {
      this.kickQueued = false;
      if (!this.eager) return;
      this.stitchPending();
      this.dispatch();
    }, 0);
  }

  /** Envoie aux workers les chunks à générer et à mailler, du plus urgent au plus lointain. */
  dispatch() {
    // Priorité aux chunks modifiés par le joueur.
    for (const chunk of this.urgent) {
      if (!chunk.ready || this.tryMesh(chunk) || !this.chunks.has(this.key(chunk.cx, chunk.cz))) this.urgent.delete(chunk);
    }
    // Puis du plus proche au plus loin : données (un anneau de plus que la distance de rendu,
    // pour les voisins) et maillage dès que les 8 voisins sont prêts.
    const maxInFlight = this.pool.size * ((this.pool.depth ?? 2) + 1);
    // Préparer un maillage (copie des voisins) prend un peu de temps sur le fil principal :
    // hors chargement, on s'arrête quand le budget de l'image est dépassé.
    const t0 = performance.now();
    for (const w of this.wanted) {
      if (this.pool.busy >= maxInFlight) break;
      if (!this.eager && performance.now() - t0 > this.meshBudgetMs) break;
      const chunk = this.chunks.get(w.key);
      if (!chunk) this.requestData(w.cx, w.cz);
      else if (w.dist <= this.renderDistance && !this.simDirty.has(chunk)) this.tryMesh(chunk);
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
    let light;
    if (data) {
      // Relu du disque ou repris en mémoire : la lumière n'est pas sauvegardée, le worker la recalcule
      // (les données sont copiées vers le worker, pas transférées).
      light = (await this.pool.run({ type: 'light', data })).light;
    } else {
      ({ data, light } = await this.pool.run({ type: 'generate', cx, cz }));
    }
    if (this.chunks.get(key) !== chunk) return; // déchargé entre-temps
    chunk.setData(data, light);
    this.invalidateChunkCache();
    this.toStitch.push(chunk);
    this.kick();
    this.simulation.onChunkReady(chunk);
    if (pendingEdit) {
      chunk.modified = true;
      this.unsaved.set(key, chunk);
    }
  }

  /** Lance le maillage si le chunk et ses 8 voisins ont leurs données et leur lumière raccordée. */
  tryMesh(chunk) {
    if (!chunk.needsMesh || this.chunks.get(this.key(chunk.cx, chunk.cz)) !== chunk) return false;
    const neighbors = [];
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const n = this.getChunk(chunk.cx + dx, chunk.cz + dz);
        if (!n || !n.lit) return false;
        neighbors.push(n);
      }
    }
    const padded = new Uint16Array(PAD * PAD * H);
    const paddedLight = new Uint8Array(PAD * PAD * H);
    for (let px = -1; px <= S; px++) {
      for (let pz = -1; pz <= S; pz++) {
        const dx = px < 0 ? -1 : px >= S ? 1 : 0;
        const dz = pz < 0 ? -1 : pz >= S ? 1 : 0;
        const src = neighbors[(dx + 1) * 3 + (dz + 1)];
        const lx = px - dx * S, lz = pz - dz * S;
        const from = (lx * S + lz) * H;
        const to = paddedIndex(px, MIN_Y, pz);
        padded.set(src.data.subarray(from, from + H), to);
        paddedLight.set(src.light.subarray(from, from + H), to);
      }
    }
    // Cases masquées (animations) : de l'air pour le maillage, éclairé comme la case du dessus.
    if (this.hidden.size) {
      const ox = chunk.cx * S, oz = chunk.cz * S;
      for (const [x, y, z] of this.hidden.values()) {
        const px = x - ox, pz = z - oz;
        if (px < -1 || px > S || pz < -1 || pz > S || y < MIN_Y || y > MAX_Y) continue;
        const i = paddedIndex(px, y, pz);
        padded[i] = BLOCK.AIR;
        if (y < MAX_Y) paddedLight[i] = paddedLight[i + 1];
      }
    }
    const version = chunk.version;
    const urgent = this.urgent.has(chunk);
    chunk.meshing = true;
    this.meshJobs++;
    this.pool.run({ type: 'mesh', cx: chunk.cx, cz: chunk.cz, padded, paddedLight }, [padded.buffer, paddedLight.buffer]).then(({ mesh }) => {
      // Bloc posé ou cassé par le joueur, ou chargement : tout de suite. Sinon, à la file.
      if (this.eager || urgent) this.placeMesh(chunk, mesh, version);
      else this.meshQueue.push({ chunk, mesh, version });
      this.kick();
    });
    return true;
  }

  placeMesh(chunk, mesh, version) {
    chunk.meshing = false;
    if (this.chunks.get(this.key(chunk.cx, chunk.cz)) !== chunk) return;
    chunk.applyMesh(mesh, this.materials);
    chunk.meshedVersion = version;
    if (!chunk.group.parent) this.scene.add(chunk.group);
  }

  /** Pose les maillages en attente, au moins un par image, dans la limite du budget (plus large au chargement). */
  applyMeshes() {
    if (!this.meshQueue.length) return;
    const t0 = performance.now();
    do {
      const { chunk, mesh, version } = this.meshQueue.shift();
      this.placeMesh(chunk, mesh, version);
    } while (this.meshQueue.length && performance.now() - t0 < (this.eager ? Math.max(10, this.meshBudgetMs) : this.meshBudgetMs));
  }

  unloadFar(cx, cz) {
    const limit = this.renderDistance + 3;
    for (const [key, chunk] of this.chunks) {
      if (Math.max(Math.abs(chunk.cx - cx), Math.abs(chunk.cz - cz)) <= limit) continue;
      chunk.dispose();
      this.chunks.delete(key);
      this.urgent.delete(chunk);
      this.simDirty.delete(chunk);
      this.invalidateChunkCache();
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
    const t = this.materials.solid.userData.uniforms;
    t.uTime.value = time;
    t.uDaylight.value = cycle.daylight;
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
