// Préparation en tâche de fond : le travail lourd (icônes, shaders, aperçus 3D de l'inventaire) est
// découpé en petits morceaux exécutés quelques millisecondes par image, pour que le navigateur ne gèle
// jamais. Une tâche est un générateur : chaque `yield` rend la main ; `yield promesse` attend la
// promesse (compilation de shaders par le GPU, encodage d'image) sans bloquer.

export class Preparation {
  constructor() {
    this.jobs = [];
    this.total = 0;
    this.done = 0;
    this.waiting = 0;
  }

  /** Ajoute une tâche de `units` étapes (une étape = un `yield`). */
  add(name, units, gen) {
    this.jobs.push({ name, units, it: gen, waiting: false, finished: false, steps: 0, start: performance.now(), end: 0 });
    this.total += units;
    return this;
  }

  get finished() {
    return this.jobs.every((j) => j.finished);
  }

  get progress() {
    if (this.finished) return 1;
    return this.total ? Math.min(0.99, this.done / this.total) : 0;
  }

  /** Durée de chaque tâche terminée (journal de chargement) : « monde 1.2 s, icônes 3.4 s… ». */
  get report() {
    return this.jobs.filter((j) => j.finished).map((j) => `${j.name} ${((j.end - j.start) / 1000).toFixed(1)} s`).join(', ');
  }

  /** Avance les tâches pendant au plus `budgetMs` millisecondes. */
  pump(budgetMs) {
    const end = performance.now() + budgetMs;
    for (const job of this.jobs) {
      while (!job.finished && !job.waiting && performance.now() < end) {
        let r;
        try {
          r = job.it.next();
        } catch (e) {
          console.warn(`Préparation « ${job.name} » interrompue`, e);
          r = { done: true };
        }
        if (r.done) {
          job.finished = true;
          job.end = performance.now();
          this.done += Math.max(0, job.units - job.steps);
          break;
        }
        if (job.steps < job.units) { job.steps++; this.done++; }
        if (r.value && typeof r.value.then === 'function') {
          job.waiting = true;
          r.value.catch((e) => console.warn(`Préparation « ${job.name} »`, e)).finally(() => { job.waiting = false; });
        }
      }
      if (performance.now() >= end) return;
    }
  }
}
