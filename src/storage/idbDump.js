// Lecture brute de toutes les sauvegardes IndexedDB (mondes + chunks), sans dépendance :
// utilisée par la page (WorldStorage.exportAll) et par le worker qui écrit le fichier de sauvegarde.
const DB_NAME = 'blokara';

function req(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** [{ name, meta, chunks: [[« cx,cz », enregistrement]] }], dimensions comprises. */
export async function dumpWorlds() {
  const open = indexedDB.open(DB_NAME, 1);
  open.onupgradeneeded = () => {
    const db = open.result;
    if (!db.objectStoreNames.contains('worlds')) db.createObjectStore('worlds');
    if (!db.objectStoreNames.contains('chunks')) db.createObjectStore('chunks');
  };
  const db = await req(open);
  try {
    const tx = db.transaction(['worlds', 'chunks'], 'readonly');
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
  } finally {
    db.close();
  }
}
