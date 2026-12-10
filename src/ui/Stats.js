// Statistiques de la partie, par monde : blocs cassés et posés, créatures vaincues, distance,
// temps de jeu… Abonnées au bus d'événements, gardées dans le navigateur (localStorage).
const FIELDS = ['blocksBroken', 'blocksPlaced', 'mobsKilled', 'deaths', 'distance', 'playTime', 'itemsPicked', 'jumps', 'meals'];

export class Stats {
  constructor(worldName, events) {
    this.key = `blokara.stats.${worldName}`;
    this.data = Object.fromEntries(FIELDS.map((f) => [f, 0]));
    this.sinceDeath = 0; // temps de survie depuis la dernière mort
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key) ?? '{}')); } catch { /* ignoré */ }
    const add = (f, n = 1) => { this.data[f] += n; };
    events.on('block:break', (e) => { if (e.by === 'player') add('blocksBroken'); });
    events.on('block:place', (e) => { if (e.by === 'player') add('blocksPlaced'); });
    events.on('mob:death', () => add('mobsKilled'));
    events.on('player:death', () => add('deaths'));
    events.on('player:jump', () => add('jumps'));
    events.on('player:eat', () => add('meals'));
    events.on('item:pickup', (e) => add('itemsPicked', e.count ?? 1));
    this.last = null;
    this.saveTimer = 0;
  }

  /** Chaque image : temps de jeu et distance parcourue (en mètres = blocs). */
  tick(dt, player, playing) {
    if (!playing) { this.last = null; return; }
    this.data.playTime += dt;
    if (!player.dead) this.sinceDeath += dt;
    const p = player.position;
    if (this.last) {
      const d = Math.hypot(p.x - this.last.x, p.z - this.last.z);
      if (d < 20) this.data.distance += d; // pas de téléportation comptée
    }
    this.last = { x: p.x, z: p.z };
    this.saveTimer += dt;
    if (this.saveTimer > 10) this.save();
  }

  save() {
    this.saveTimer = 0;
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* ignoré */ }
  }

  reset() {
    try { localStorage.removeItem(this.key); } catch { /* ignoré */ }
  }
}

/** « 1 h 05 min », « 12 min », « 45 s ». */
export function formatDuration(s) {
  s = Math.floor(s);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

/** « 850 m », « 12,4 km ». */
export function formatDistance(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

export function removeStats(worldName) {
  try { localStorage.removeItem(`blokara.stats.${worldName}`); } catch { /* ignoré */ }
}
