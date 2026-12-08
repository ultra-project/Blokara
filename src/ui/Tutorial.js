// Petit tutoriel du premier lancement : une carte en verre, à gauche de l'écran, qui propose une
// action à la fois (regarder, bouger, sauter, courir, casser, poser, inventaire, vue) et passe à la
// suivante dès qu'elle est faite. Les touches affichées sont celles réglées dans Options › Contrôles.
// L'avancement est retenu dans le navigateur : on reprend où on en était, et on ne le revoit plus une
// fois fini ou passé (Options › Partie › Tutoriel pour le relancer).
import { keybinds } from '../input/keybinds.js';
import { events as gameEvents } from '../events.js';

const STORAGE_KEY = 'blokara.tutorial';
const kbd = (id) => `<kbd>${esc(keybinds.labelFor(id))}</kbd>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

/**
 * Étapes. text() est recalculé à chaque affichage (touches à jour). check(t, ctx, dt) rend vrai quand
 * c'est fait ; `t` est l'état de l'étape (remis à zéro en y entrant). on : événements du jeu écoutés.
 */
export const STEPS = [
  {
    id: 'look', title: 'Regarde autour de toi',
    text: () => 'Bouge la souris pour tourner la tête.',
    check: (t, { player }) => {
      if (t.yaw === undefined) { t.yaw = player.yaw; t.pitch = player.pitch; t.sum = 0; }
      t.sum += Math.abs(player.yaw - t.yaw) + Math.abs(player.pitch - t.pitch);
      t.yaw = player.yaw; t.pitch = player.pitch;
      return t.sum > 1.2;
    },
  },
  {
    id: 'move', title: 'Déplace-toi',
    text: () => `${kbd('forward')} ${kbd('left')} ${kbd('back')} ${kbd('right')} pour marcher.`,
    check: (t, { player }) => {
      const p = player.position;
      if (!t.from) t.from = { x: p.x, z: p.z };
      return Math.hypot(p.x - t.from.x, p.z - t.from.z) > 6;
    },
  },
  {
    id: 'jump', title: 'Saute',
    text: () => `${kbd('jump')} pour sauter sur un bloc. Dans l'eau, maintiens-la pour nager vers le haut.`,
    on: { 'player:jump': (t) => { t.done = true; } },
  },
  {
    id: 'sprint', title: 'Cours',
    text: () => `Maintiens ${kbd('sprint')} en avançant, ou appuie deux fois sur ${kbd('forward')}. Courir donne faim plus vite.`,
    check: (t, { player }, dt) => {
      if (player.sprinting) t.time = (t.time ?? 0) + dt;
      return t.time > 1;
    },
  },
  {
    id: 'break', title: 'Casse un bloc',
    text: () => 'Vise un bloc (de la terre, un tronc d\'arbre…) et <b>maintiens le clic gauche</b> jusqu\'à ce qu\'il cède. Ramasse ce qui tombe en marchant dessus.',
    on: { 'block:break': (t, e) => { if (e.by === 'player') t.done = true; } },
  },
  {
    id: 'place', title: 'Pose un bloc',
    text: () => 'Choisis-le dans la barre du bas avec <kbd>1</kbd>…<kbd>9</kbd> ou la molette, puis <b>clic droit</b> sur une surface.',
    on: { 'block:place': (t, e) => { if (e.by === 'player') t.done = true; } },
  },
  {
    id: 'inventory', title: 'Ouvre ton inventaire',
    text: () => `${kbd('inventory')} pour voir tes objets et fabriquer : 4 planches donnent un établi.`,
    check: (t, { isScreenOpen }) => isScreenOpen(),
  },
  {
    id: 'view', title: 'Change de vue',
    text: () => `${kbd('perspective')} change de vue : première personne, de dos, de face.`,
    key: 'perspective',
  },
  {
    id: 'end', title: 'C\'est parti !', final: true,
    text: () => 'Prépare un abri avant la nuit : les monstres sortent dans le noir. Toutes les touches sont dans le menu pause, et se changent dans Options › Contrôles.',
  },
];

export class Tutorial {
  /**
   * ctx : { player, isScreenOpen() }. root : élément #tutorial (créé s'il manque).
   * storage : localStorage (ou un double pour les tests).
   */
  constructor(ctx, { storage = safeStorage(), events = gameEvents, root = null } = {}) {
    this.ctx = ctx;
    this.storage = storage;
    const saved = this.read();
    this.index = saved === 'done' ? STEPS.length : Math.max(0, STEPS.findIndex((s) => s.id === saved));
    this.state = {};
    this.started = false;
    this.endTimer = 0;
    this.root = root ?? (typeof document !== 'undefined' ? createRoot() : null);
    this.root?.querySelector('[data-tuto-skip]')?.addEventListener('click', () => this.skip());
    for (const step of STEPS) {
      for (const [name, fn] of Object.entries(step.on ?? {})) {
        events.on(name, (e) => { if (this.started && this.step === step) { fn(this.state, e ?? {}); this.advanceIfDone(); } });
      }
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', (e) => {
        const s = this.step;
        if (this.started && s?.key && keybinds.matches(s.key, e.code) && ctx.player?.locked) { this.state.done = true; this.advanceIfDone(); }
      });
    }
    keybinds.onChange(() => this.render());
  }

  read() {
    try { return this.storage?.getItem(STORAGE_KEY) ?? null; } catch { return null; }
  }

  write(v) {
    try { this.storage?.setItem(STORAGE_KEY, v); } catch { /* stockage indisponible */ }
  }

  get step() {
    return STEPS[this.index] ?? null;
  }

  /** Le tutoriel a encore quelque chose à montrer. */
  get active() {
    return this.index < STEPS.length;
  }

  /** À appeler quand le joueur entre en jeu (souris capturée). Ne fait rien si déjà fini. */
  start() {
    if (!this.active || this.started) return;
    this.started = true;
    this.state = {};
    this.render();
  }

  update(dt) {
    const s = this.step;
    if (!this.started || !s || !this.ctx.player?.locked) return;
    if (s.final) {
      this.endTimer += dt;
      if (this.endTimer > 9) this.finish();
      return;
    }
    if (s.check?.(this.state, this.ctx, dt)) this.state.done = true;
    this.advanceIfDone();
  }

  advanceIfDone() {
    if (!this.state.done) return;
    this.index++;
    this.state = {};
    this.endTimer = 0;
    if (!this.active) { this.finish(); return; }
    this.write(this.step.id);
    this.render(true);
  }

  finish() {
    this.index = STEPS.length;
    this.started = false;
    this.write('done');
    this.render();
  }

  skip() {
    this.finish();
  }

  restart() {
    this.index = 0;
    this.state = {};
    this.started = false;
    this.write(STEPS[0].id);
    this.start();
  }

  render(bump = false) {
    if (!this.root) return;
    const s = this.step;
    const visible = this.started && !!s;
    this.root.classList.toggle('hidden', !visible);
    if (!visible) return;
    const total = STEPS.length - 1; // la carte de fin ne compte pas
    this.root.querySelector('.tuto-count').textContent = s.final ? 'Tutoriel terminé' : `Premiers pas · ${this.index + 1} sur ${total}`;
    this.root.querySelector('.tuto-title').textContent = s.title;
    this.root.querySelector('.tuto-text').innerHTML = s.text();
    this.root.querySelector('.tuto-bar span').style.width = `${(Math.min(this.index, total) / total) * 100}%`;
    this.root.querySelector('[data-tuto-skip]').textContent = s.final ? 'Fermer' : 'Passer le tutoriel';
    this.root.classList.toggle('final', !!s.final);
    if (bump) { this.root.classList.remove('bump'); void this.root.offsetWidth; this.root.classList.add('bump'); }
  }
}

function safeStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function createRoot() {
  const el = document.createElement('aside');
  el.id = 'tutorial';
  el.className = 'hidden';
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<div class="tuto-count"></div><h3 class="tuto-title"></h3><p class="tuto-text"></p>
    <div class="tuto-bar"><span></span></div>
    <div class="tuto-foot"><small class="tuto-hint">Échap pour libérer la souris</small><button class="tuto-skip" data-tuto-skip></button></div>`;
  document.body.appendChild(el);
  return el;
}
