// Écriture du fichier de sauvegarde en tâche de fond : lire toutes les parties, les compresser et
// les écrire prend une demi-seconde ou plus sur un gros monde ; dans la page, l'image du jeu se
// figeait pendant ce temps. Ici, la page ne fait qu'envoyer le lien vers le fichier.
import { dumpWorlds } from './idbDump.js';
import { packSave } from './saveFormat.js';

self.onmessage = async (e) => {
  const { id, handle, local } = e.data;
  try {
    const bytes = await packSave({ worlds: await dumpWorlds(), local });
    const w = await handle.createWritable(); // fichier temporaire, remplacé d'un coup à close()
    await w.write(bytes);
    await w.close();
    self.postMessage({ id, ok: true, size: bytes.length });
  } catch (err) {
    self.postMessage({ id, ok: false, name: err?.name ?? 'Error', message: err?.message ?? String(err) });
  }
};
