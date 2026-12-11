// Fichier de sauvegarde unique, choisi par le joueur (Options › Sauvegarde).
//
// - Le joueur choisit (ou crée) un fichier .blokara où il veut sur son disque.
// - Toutes les parties y sont réécrites automatiquement après chaque sauvegarde du jeu (pause,
//   sortie, voyage, sauvegarde auto, blocs modifiés : au plus une écriture toutes les 20 s).
// - Au lancement, le fichier est relu aussitôt, avant le chargement du monde : un monde plus récent
//   dans le fichier (joué sur un autre PC, copié depuis une clé USB…) remplace celui du navigateur.
//
// Écriture : File System Access API (Chrome, Edge, Opera). Le lien vers le fichier est gardé dans
// IndexedDB ; au lancement suivant, le navigateur peut redemander l'autorisation d'un clic (Chrome
// propose « Autoriser à chaque visite », après quoi plus rien n'est demandé).
// Ailleurs (Firefox, Safari) : export et import manuels du même fichier.
import { WorldStorage } from './WorldStorage.js';
import { packSave, unpackSave, worldsToImport, rootWorld, localKeyWorld, WORLD_LOCAL_PREFIXES, SAVE_FILE_EXTENSION } from './saveFormat.js';

const DB_NAME = 'blokara-fichier';
const HANDLE_KEY = 'fichier';
const WRITE_GAP = 20_000; // ms entre deux écritures « de routine »
const PICKER_TYPES = [{ description: 'Sauvegarde Blokara', accept: { 'application/x-blokara': [SAVE_FILE_EXTENSION] } }];

function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', mode);
      const r = fn(tx.objectStore('kv'));
      tx.oncomplete = () => { open.result.close(); resolve(r?.result); };
      tx.onerror = () => reject(tx.error);
    };
  });
}

function localSnapshot() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (WORLD_LOCAL_PREFIXES.some((p) => k.startsWith(p))) out[k] = localStorage.getItem(k);
    }
  } catch { /* stockage indisponible */ }
  return out;
}

class SaveFile {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'showSaveFilePicker' in window;
    this.handle = null;
    this.permission = 'none'; // none | granted | prompt
    this.lastWrite = 0;
    this.error = '';
    this.writing = null;   // promesse de l'écriture en cours
    this.again = false;    // une écriture a été demandée pendant la précédente
    this.timer = 0;
    this.listeners = new Set();
    this.worker = null; // worker d'écriture (false : indisponible, on écrit depuis la page)
  }

  get name() { return this.handle?.name ?? ''; }
  get linked() { return !!this.handle; }
  get active() { return !!this.handle && this.permission === 'granted'; }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) { try { fn(this); } catch (e) { console.error(e); } } }

  /**
   * Au lancement, avant de lire le monde : retrouve le fichier choisi et, si le navigateur
   * l'autorise déjà, reprend aussitôt les parties plus récentes qu'il contient.
   * @returns {Promise<Set<string>>} mondes repris du fichier
   */
  async init() {
    if (!this.supported) return new Set();
    try {
      this.handle = (await idb('readonly', (s) => s.get(HANDLE_KEY))) ?? null;
      if (!this.handle) return new Set();
      this.permission = (await this.handle.queryPermission({ mode: 'readwrite' })) === 'granted' ? 'granted' : 'prompt';
      if (this.permission !== 'granted') { this.emit(); return new Set(); }
      const roots = await this.load();
      this.queue(); // le fichier reçoit aussi les mondes plus récents du navigateur
      return roots;
    } catch (err) {
      this.fail(err);
      return new Set();
    }
  }

  fail(err) {
    console.warn('Fichier de sauvegarde :', err);
    this.error = err?.name === 'NotFoundError' ? 'Fichier introuvable (déplacé ou supprimé ?)' : (err?.message || String(err));
    this.emit();
  }

  /** Lit le fichier et reprend ce qui y est plus récent. */
  async load() {
    const file = await this.handle.getFile();
    if (!file.size) return new Set();
    const roots = await mergeIntoBrowser(new Uint8Array(await file.arrayBuffer()));
    this.error = '';
    this.emit();
    return roots;
  }

  async remember(handle) {
    this.handle = handle;
    this.permission = 'granted';
    this.error = '';
    await idb('readwrite', (s) => s.put(handle, HANDLE_KEY));
  }

  /**
   * Choisit le fichier (clic du joueur obligatoire). existing : ouvrir un fichier déjà là
   * plutôt qu'en créer un. Les parties du fichier et du navigateur sont fusionnées (la plus
   * récente de chaque monde gagne), puis le fichier est écrit.
   * before : appelé une fois le fichier choisi (sauvegarde de la partie en cours).
   * @returns {Promise<Set<string>|null>} mondes repris du fichier, null si annulé
   */
  async choose(existing = false, before = null) {
    let handle;
    try {
      handle = existing
        ? (await window.showOpenFilePicker({ types: PICKER_TYPES, excludeAcceptAllOption: false, multiple: false }))[0]
        : await window.showSaveFilePicker({ suggestedName: `blokara${SAVE_FILE_EXTENSION}`, types: PICKER_TYPES });
      if (existing && (await handle.requestPermission({ mode: 'readwrite' })) !== 'granted') return null;
    } catch (err) {
      if (err?.name === 'AbortError') return null;
      throw err;
    }
    await before?.(); // la partie en cours est d'abord sauvegardée dans le navigateur
    await this.remember(handle);
    let roots = new Set();
    try {
      roots = await this.load();
    } catch (err) {
      // Fichier vide, ou autre chose qu'une sauvegarde : on ne l'écrase pas sans le dire.
      if (existing) { await this.forget(); throw err; }
    }
    await this.write();
    return roots;
  }

  /** Redonne l'autorisation (clic du joueur) au fichier retenu, puis le relit. */
  async allow(before = null) {
    if (!this.handle) return null;
    if ((await this.handle.requestPermission({ mode: 'readwrite' })) !== 'granted') return null;
    await before?.();
    this.permission = 'granted';
    const roots = await this.load();
    await this.write();
    return roots;
  }

  async forget() {
    clearTimeout(this.timer);
    this.handle = null;
    this.permission = 'none';
    this.error = '';
    this.lastWrite = 0;
    await idb('readwrite', (s) => s.delete(HANDLE_KEY));
    this.emit();
  }

  /** Écrit tout de suite (les écritures se suivent, jamais deux à la fois). */
  write() {
    if (!this.active) return Promise.resolve();
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.writing) { this.again = true; return this.writing; }
    this.writing = (async () => {
      do {
        this.again = false;
        try {
          await this.writeOnce();
          this.lastWrite = Date.now();
          this.error = '';
        } catch (err) {
          if (err?.name === 'NotAllowedError') this.permission = 'prompt';
          this.fail(err);
          break;
        }
      } while (this.again);
      this.writing = null;
      this.emit();
    })();
    return this.writing;
  }

  /**
   * Une écriture complète, en tâche de fond (worker) pour ne pas figer le jeu. Si le navigateur
   * refuse le worker (ancien navigateur), on écrit depuis la page.
   */
  async writeOnce() {
    if (this.worker !== false) {
      try {
        if (!this.worker) {
          this.worker = new Worker(new URL('./saveFileWorker.js', import.meta.url), { type: 'module' });
          this.pending = new Map();
          this.seq = 0;
          this.worker.onmessage = (e) => {
            const p = this.pending.get(e.data.id);
            this.pending.delete(e.data.id);
            p?.(e.data);
          };
        }
        const id = ++this.seq;
        const res = await new Promise((resolve) => {
          this.pending.set(id, resolve);
          this.worker.postMessage({ id, handle: this.handle, local: localSnapshot() });
        });
        if (res.ok) return;
        const err = new Error(res.message);
        err.name = res.name;
        // Erreurs du fichier lui-même (autorisation, introuvable, disque plein) : pas la peine de réessayer ici.
        if (['NotAllowedError', 'NotFoundError', 'QuotaExceededError', 'NoModificationAllowedError'].includes(res.name)) throw err;
        console.warn('Fichier de sauvegarde : écriture en tâche de fond impossible, écriture depuis la page.', err);
      } catch (err) {
        if (err?.name && ['NotAllowedError', 'NotFoundError', 'QuotaExceededError', 'NoModificationAllowedError'].includes(err.name)) throw err;
        console.warn('Fichier de sauvegarde : worker indisponible.', err);
      }
      this.worker?.terminate?.();
      this.worker = false;
    }
    const bytes = await packBrowserSaves();
    const w = await this.handle.createWritable();
    await w.write(bytes);
    await w.close();
  }

  /** Écriture de routine : au plus une toutes les WRITE_GAP ms. */
  queue() {
    if (!this.active || this.timer) return;
    const wait = Math.max(0, this.lastWrite + WRITE_GAP - Date.now());
    this.timer = setTimeout(() => { this.timer = 0; this.write(); }, wait);
  }

  /** Après une sauvegarde du jeu. Les sorties (pause, quitter, voyage) écrivent tout de suite. */
  afterSave(reason) {
    if (['quit', 'travel', 'pause', 'hidden', 'pagehide', 'create'].includes(reason)) return this.write();
    this.queue();
    return Promise.resolve();
  }
}

/** Toutes les parties du navigateur → octets du fichier. */
export async function packBrowserSaves() {
  return packSave({ worlds: await WorldStorage.exportAll(), local: localSnapshot() });
}

/**
 * Octets d'un fichier → parties du navigateur : chaque monde absent ou plus ancien dans le
 * navigateur est remplacé par celui du fichier, avec ses statistiques et ses succès.
 */
export async function mergeIntoBrowser(bytes) {
  const data = await unpackSave(bytes);
  const roots = worldsToImport(data.worlds, await WorldStorage.allMetas());
  await WorldStorage.importWorlds(data.worlds, roots);
  try {
    for (const [k, v] of Object.entries(data.local)) {
      const w = localKeyWorld(k);
      if (w !== null && roots.has(rootWorld(w))) localStorage.setItem(k, v);
    }
  } catch { /* stockage indisponible */ }
  return roots;
}

/** Export manuel : télécharge toutes les parties dans un fichier .blokara. */
export async function downloadSaves() {
  const bytes = await packBrowserSaves();
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/x-blokara' }));
  const a = document.createElement('a');
  const day = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `blokara-${day}${SAVE_FILE_EXTENSION}`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const saveFile = new SaveFile();
