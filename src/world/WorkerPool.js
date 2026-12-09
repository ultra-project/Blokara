/**
 * Nombre de workers adapté à la machine : un cœur reste au fil principal (rendu, interface), un
 * deuxième au worker des icônes sur les machines qui en ont assez. Peu de mémoire (≤ 4 Go annoncés) :
 * moins de workers, chacun garde son générateur et ses caches en mémoire.
 */
export function workerCount({ cores = 4, memory } = {}) {
  // Générer un chunk ne prend que quelques millisecondes : au-delà de 4 workers, on ne gagne rien
  // et on charge la machine (mémoire, démarrage de chaque worker).
  let n = Math.max(1, Math.min(4, cores - (cores >= 6 ? 2 : 1)));
  if (memory !== undefined && memory <= 2) n = Math.min(n, 1);
  else if (memory !== undefined && memory <= 4) n = Math.min(n, 2);
  return n;
}

const nav = typeof navigator === 'object' ? navigator : {};

/**
 * Petit pool de Web Workers avec file d'attente et promesses.
 * Chaque worker reçoit jusqu'à `depth` travaux d'avance : quand le fil principal est occupé
 * (compilation d'un shader au chargement…), le worker enchaîne sur le suivant au lieu d'attendre
 * que la page lui en envoie un autre.
 */
export class WorkerPool {
  constructor(seed, size = workerCount({ cores: nav.hardwareConcurrency || 4, memory: nav.deviceMemory }), dimension = 'surface', depth = 2) {
    this.size = size;
    this.depth = depth;
    this.workers = [];
    this.load = new Map(); // worker → travaux envoyés et pas encore rendus
    this.queue = [];
    this.pending = new Map();
    this.nextId = 1;
    this.genTimes = [];
    this.lightTimes = [];
    for (let i = 0; i < size; i++) {
      const w = new Worker(new URL('./chunkWorker.js', import.meta.url), { type: 'module' });
      w.postMessage({ type: 'init', seed, dimension });
      w.onmessage = (e) => this.onResult(w, e.data);
      w.onerror = (e) => console.error('Erreur worker', e.message);
      this.workers.push(w);
      this.load.set(w, 0);
    }
  }

  get busy() {
    return this.pending.size + this.queue.length;
  }

  run(message, transfer = []) {
    return new Promise((resolve) => {
      const jobId = this.nextId++;
      this.queue.push({ message: { ...message, jobId }, transfer, resolve });
      this.pump();
    });
  }

  pump() {
    // D'abord un travail à chaque worker libre, puis un d'avance à chacun (jusqu'à `depth`).
    for (let level = 0; level < this.depth && this.queue.length; level++) {
      for (const w of this.workers) {
        if (!this.queue.length) return;
        if (this.load.get(w) > level) continue;
        const job = this.queue.shift();
        this.pending.set(job.message.jobId, job);
        this.load.set(w, this.load.get(w) + 1);
        w.postMessage(job.message, job.transfer);
      }
    }
  }

  onResult(worker, result) {
    const job = this.pending.get(result.jobId);
    this.pending.delete(result.jobId);
    this.load.set(worker, Math.max(0, this.load.get(worker) - 1));
    if (result.ms !== undefined) {
      this.genTimes.push(result.ms);
      if (this.genTimes.length > 60) this.genTimes.shift();
    }
    if (result.lightMs !== undefined) {
      this.lightTimes.push(result.lightMs);
      if (this.lightTimes.length > 60) this.lightTimes.shift();
    }
    job?.resolve(result);
    this.pump();
  }

  get averageGenMs() {
    if (!this.genTimes.length) return 0;
    return this.genTimes.reduce((a, b) => a + b, 0) / this.genTimes.length;
  }

  /** Temps moyen du calcul de lumière d'un chunk dans le worker (ms). */
  get averageLightMs() {
    if (!this.lightTimes.length) return 0;
    return this.lightTimes.reduce((a, b) => a + b, 0) / this.lightTimes.length;
  }
}
