// Sauvegarde des mondes dans IndexedDB (cahier des charges §2.7, adapté au navigateur).
// - store "worlds" : métadonnées (seed, heure, joueur, DataVersion)
// - store "chunks" : uniquement les chunks modifiés par le joueur, compressés en RLE
// Chaque sauvegarde est une seule transaction : tout est écrit, ou rien (écriture atomique).
import { rleEncode, rleDecode } from './rle.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../world/constants.js';
import { DATA_VERSION } from '../world/blocks.js';

const DB_NAME = 'blokara';
const DB_VERSION = 1;
const CHUNK_BYTES = CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT;

function req(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function done(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transaction annulée'));
  });
}

export class WorldStorage {
  constructor(db, world) {
    this.db = db;
    this.world = world;
  }

  /** Ouvre la base. Retourne null si IndexedDB est indisponible (navigation privée…). */
  static async open(world) {
    try {
      const open = indexedDB.open(DB_NAME, DB_VERSION);
      open.onupgradeneeded = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains('worlds')) db.createObjectStore('worlds');
        if (!db.objectStoreNames.contains('chunks')) db.createObjectStore('chunks');
      };
      return new WorldStorage(await req(open), world);
    } catch (err) {
      console.warn('Sauvegarde indisponible :', err);
      return null;
    }
  }

  chunkKey(cx, cz) {
    return `${this.world}/${cx},${cz}`;
  }

  get range() {
    return IDBKeyRange.bound(`${this.world}/`, `${this.world}/￿`);
  }

  async loadMeta() {
    const tx = this.db.transaction('worlds', 'readonly');
    const meta = await req(tx.objectStore('worlds').get(this.world));
    if (meta && meta.dataVersion > DATA_VERSION) {
      throw new Error(`Ce monde vient d'une version plus récente (DataVersion ${meta.dataVersion}).`);
    }
    return meta ?? null;
  }

  /** Clés "cx,cz" des chunks sauvegardés pour ce monde. */
  async listChunks() {
    const tx = this.db.transaction('chunks', 'readonly');
    const keys = await req(tx.objectStore('chunks').getAllKeys(this.range));
    return new Set(keys.map((k) => k.slice(this.world.length + 1)));
  }

  async loadChunk(cx, cz) {
    const tx = this.db.transaction('chunks', 'readonly');
    const rec = await req(tx.objectStore('chunks').get(this.chunkKey(cx, cz)));
    if (!rec) return null;
    return rleDecode(rec.data, CHUNK_BYTES);
  }

  /**
   * Écrit les métadonnées et les chunks donnés dans une transaction unique.
   * @param {object} meta
   * @param {Array<{cx:number, cz:number, data:Uint8Array}>} chunks
   */
  async save(meta, chunks) {
    const encoded = chunks.map((c) => ({ key: this.chunkKey(c.cx, c.cz), data: rleEncode(c.data) }));
    const tx = this.db.transaction(['worlds', 'chunks'], 'readwrite');
    const store = tx.objectStore('chunks');
    for (const c of encoded) store.put({ data: c.data }, c.key);
    tx.objectStore('worlds').put({ ...meta, dataVersion: DATA_VERSION, savedAt: Date.now() }, this.world);
    await done(tx);
  }

  async deleteWorld() {
    const tx = this.db.transaction(['worlds', 'chunks'], 'readwrite');
    tx.objectStore('chunks').delete(this.range);
    tx.objectStore('worlds').delete(this.world);
    await done(tx);
  }
}
