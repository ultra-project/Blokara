/** Petit pool de Web Workers avec file d'attente et promesses. */
export class WorkerPool {
  constructor(seed, size = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)), dimension = 'surface') {
    this.size = size;
    this.workers = [];
    this.idle = [];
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
      this.idle.push(w);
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
    while (this.idle.length && this.queue.length) {
      const w = this.idle.pop();
      const job = this.queue.shift();
      this.pending.set(job.message.jobId, job);
      w.postMessage(job.message, job.transfer);
    }
  }

  onResult(worker, result) {
    const job = this.pending.get(result.jobId);
    this.pending.delete(result.jobId);
    this.idle.push(worker);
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
