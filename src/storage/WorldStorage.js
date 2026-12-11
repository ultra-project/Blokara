// Sauvegarde des mondes dans IndexedDB (cahier des charges §2.7, adapté au navigateur).
// - store "worlds" : métadonnées (seed, heure, joueur, DataVersion)
// - store "chunks" : uniquement les chunks modifiés par le joueur, compressés en RLE
// Chaque sauvegarde est une seule transaction : tout est écrit, ou rien (écriture atomique).
import { rleEncode, rleDecode, rleDecode8 } from './rle.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../world/constants.js';
import { DATA_VERSION, BLOCK_DEFS, BLOCK_BY_KEY, V1_KEYS, blockFromStateKey } from '../world/blocks.js';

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

  /**
   * Mondes sauvegardés (sans les sauvegardes annexes des dimensions, « nom::dimension »),
   * du plus récemment joué au plus ancien : [{ name, meta }].
   */
  static async listWorlds() {
    const s = await WorldStorage.open('');
    if (!s) return [];
    const tx = s.db.transaction('worlds', 'readonly');
    const store = tx.objectStore('worlds');
    const [keys, metas] = await Promise.all([req(store.getAllKeys()), req(store.getAll())]);
    return keys.map((name, i) => ({ name, meta: metas[i] }))
      .filter((w) => typeof w.name === 'string' && !w.name.includes('::'))
      .sort((a, b) => (b.meta?.played ?? b.meta?.created ?? 0) - (a.meta?.played ?? a.meta?.created ?? 0));
  }

  /**
   * Toutes les sauvegardes du navigateur, telles quelles (fichier de sauvegarde unique) :
   * [{ name, meta, chunks: [[« cx,cz », enregistrement]] }], dimensions comprises.
   */
  static async exportAll() {
    const s = await WorldStorage.open('');
    if (!s) return [];
    const tx = s.db.transaction(['worlds', 'chunks'], 'readonly');
    const ws = tx.objectStore('worlds');
    const cs = tx.objectStore('chunks');
    const [wk, wv, ck, cv] = await Promise.all([req(ws.getAllKeys()), req(ws.getAll()), req(cs.getAllKeys()), req(cs.getAll())]);
    const byName = new Map();
    const entry = (name) => {
      if (!byName.has(name)) byName.set(name, { name, meta: null, chunks: [] });
      return byName.get(name);
    };
    wk.forEach((name, i) => { entry(name).meta = wv[i]; });
    ck.forEach((key, i) => {
      const slash = key.lastIndexOf('/');
      if (slash > 0) entry(key.slice(0, slash)).chunks.push([key.slice(slash + 1), cv[i]]);
    });
    return [...byName.values()].filter((w) => w.meta);
  }

  /** Métadonnées de toutes les sauvegardes du navigateur : nom → meta. */
  static async allMetas() {
    const s = await WorldStorage.open('');
    if (!s) return new Map();
    const store = s.db.transaction('worlds', 'readonly').objectStore('worlds');
    const [keys, metas] = await Promise.all([req(store.getAllKeys()), req(store.getAll())]);
    return new Map(keys.map((k, i) => [k, metas[i]]));
  }

  /**
   * Remplace, en une seule transaction, les mondes listés dans roots (et leurs dimensions)
   * par leur copie venue du fichier. Les dimensions absentes du fichier sont effacées.
   * @param {Array<{ name, meta, chunks }>} worlds
   * @param {Set<string>} roots noms des mondes principaux à remplacer
   */
  static async importWorlds(worlds, roots) {
    if (!roots.size) return;
    const s = await WorldStorage.open('');
    if (!s) throw new Error('Stockage du navigateur indisponible.');
    const tx = s.db.transaction(['worlds', 'chunks'], 'readwrite');
    const ws = tx.objectStore('worlds');
    const cs = tx.objectStore('chunks');
    const rootOf = (n) => (n.includes('::') ? n.slice(0, n.indexOf('::')) : n);
    const wipe = (name) => {
      ws.delete(name);
      cs.delete(IDBKeyRange.bound(`${name}/`, `${name}/\uffff`));
    };
    const finished = done(tx);
    const localNames = await req(ws.getAllKeys());
    for (const name of localNames) if (typeof name === 'string' && roots.has(rootOf(name))) wipe(name);
    for (const w of worlds) {
      if (!roots.has(rootOf(w.name)) || !w.meta) continue;
      ws.put(w.meta, w.name);
      for (const [key, rec] of w.chunks) cs.put(rec, `${w.name}/${key}`);
    }
    await finished;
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
    return decodeChunk(rec);
  }

  /**
   * Écrit les métadonnées et les chunks donnés dans une transaction unique.
   * @param {object} meta
   * @param {Array<{cx:number, cz:number, data:Uint8Array}>} chunks
   */
  async save(meta, chunks) {
    const encoded = chunks.map((c) => ({ key: this.chunkKey(c.cx, c.cz), rec: encodeChunk(c.data) }));
    const tx = this.db.transaction(['worlds', 'chunks'], 'readwrite');
    const store = tx.objectStore('chunks');
    for (const c of encoded) store.put(c.rec, c.key);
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

/**
 * Format d'un chunk sauvegardé (v2) : palette de clés d'état texte + indices compressés.
 * Les numéros de blocs changent d'une version à l'autre ; les clés texte, non.
 */
export function encodeChunk(data) {
  const palette = [];
  const index = new Map();
  const local = new Uint16Array(data.length);
  for (let i = 0; i < data.length; i++) {
    const id = data[i];
    let p = index.get(id);
    if (p === undefined) {
      p = palette.length;
      palette.push(BLOCK_DEFS[id]?.stateKey ?? 'air');
      index.set(id, p);
    }
    local[i] = p;
  }
  return { v: 2, palette, data: rleEncode(local) };
}

export function decodeChunk(rec) {
  if (rec.v === 2) {
    const local = rleDecode(rec.data, CHUNK_BYTES);
    const map = rec.palette.map((k) => blockFromStateKey(k) ?? 0);
    const out = new Uint16Array(CHUNK_BYTES);
    for (let i = 0; i < out.length; i++) out[i] = map[local[i]];
    return out;
  }
  // v1 : octets = anciens numéros de blocs (V1_KEYS).
  const old = rleDecode8(rec.data, CHUNK_BYTES);
  const map = V1_KEYS.map((k) => BLOCK_BY_KEY[k] ?? 0);
  const out = new Uint16Array(CHUNK_BYTES);
  for (let i = 0; i < out.length; i++) out[i] = map[old[i]] ?? 0;
  return out;
}
