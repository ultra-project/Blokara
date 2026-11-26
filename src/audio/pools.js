// Outils de limitation, sans dépendance au navigateur (testés dans tests/audio.test.js) :
//  - VoicePool : polyphonie bornée, avec vol de la voix la moins importante quand tout est pris ;
//  - RateLimiter : évite les rafales du même son (30 blocs soufflés par une explosion = 3 sons).

/**
 * Pool de voix. Une « voix » est un son en cours : on retient sa fin prévue, sa priorité et de
 * quoi la couper. Les objets voix sont alloués une fois pour toutes et réutilisés.
 */
export class VoicePool {
  constructor(max = 32) {
    this.max = max;
    this.voices = [];
    for (let i = 0; i < max; i++) this.voices.push({ index: i, active: false, end: 0, priority: 0, release: null });
    this.stolen = 0;
    this.refused = 0;
  }

  /** Nombre de voix en cours. */
  get active() {
    let n = 0;
    for (const v of this.voices) if (v.active) n++;
    return n;
  }

  /** Libère les voix dont le son est terminé. */
  sweep(now) {
    for (const v of this.voices) if (v.active && v.end <= now) this.free(v, false);
  }

  /**
   * Réserve une voix jusqu'à `end`. S'il n'y en a plus, la voix la moins prioritaire (à égalité :
   * celle qui finit le plus tôt) est coupée, sauf si elle est plus importante que la demande :
   * dans ce cas la demande est refusée (retourne null).
   * `release(stolen)` sera appelé une seule fois, à la fin du son ou quand la voix est volée.
   */
  acquire(now, end, priority = 0, release = null) {
    let slot = null;
    let victim = null;
    for (const v of this.voices) {
      if (v.active && v.end <= now) this.free(v, false);
      if (!v.active) { slot = v; break; }
      if (!victim || v.priority < victim.priority || (v.priority === victim.priority && v.end < victim.end)) victim = v;
    }
    if (!slot) {
      if (!victim || victim.priority > priority) { this.refused++; return null; }
      this.free(victim, true);
      this.stolen++;
      slot = victim;
    }
    slot.active = true;
    slot.end = end;
    slot.priority = priority;
    slot.release = release;
    return slot;
  }

  free(voice, stolen) {
    if (!voice.active) return;
    voice.active = false;
    const release = voice.release;
    voice.release = null;
    if (release) release(stolen);
  }

  /** Coupe tout (arrêt du moteur). */
  clear() {
    for (const v of this.voices) this.free(v, true);
  }
}

/** Au plus `max` déclenchements par fenêtre de `window` secondes, par clé. */
export class RateLimiter {
  constructor() {
    this.slots = new Map();
  }

  allow(key, now, max = 3, window = 0.06) {
    let s = this.slots.get(key);
    if (!s) { s = { start: -Infinity, count: 0 }; this.slots.set(key, s); }
    if (now - s.start >= window) { s.start = now; s.count = 0; }
    if (s.count >= max) return false;
    s.count++;
    return true;
  }
}
