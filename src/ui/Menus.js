// Écran titre (menu principal, liste et création des mondes), fenêtres génériques (commandes,
// statistiques, crédits, confirmation) et carnet de route du menu pause.
import { icon, decorate } from './icons.js';
import { formatDuration, formatDistance } from './Stats.js';
import { clockText } from './Hud.js';
import { skyState } from './SkyClock.js';
import { keybinds } from '../input/keybinds.js';

export const SPLASHES = [
  'Fait avec des cubes !', 'Cent pour cent carré !', 'Les lucioles approuvent !', 'Creuse, mais pas tout droit !',
  'Maintenant avec une boussole !', 'Plante un arbre aujourd\'hui !', 'Ça sent le feu de camp !', 'Attention à la lave !',
  'Plus de blocs que d\'étoiles !', 'La Fournaise t\'attend…', 'Objection retenue à Élise !', 'Les nuages aussi sont des blocs !',
  'Garanti sans pixel rond !', 'Une lanterne pour la nuit !', 'Bonne aventure !', 'Construis grand, rêve carré !',
];

export const TIPS = [
  'Quatre planches dans la grille de fabrication donnent un établi : il débloque la grille 3×3.',
  'Les monstres sortent la nuit et dans le noir : prépare un abri avant le coucher du soleil.',
  'Maj t\'empêche de tomber des bords : pratique pour construire au-dessus du vide.',
  'Appuie sur T pour taper une commande, par exemple /aide.',
  'F1 masque toute l\'interface : idéal pour les captures d\'écran.',
  'Si tu prends feu, saute dans l\'eau pour éteindre les flammes.',
  'Maj + clic dans l\'inventaire range un objet instantanément.',
  'Le fourneau cuit la viande et fond les minerais. Le charbon est un bon combustible.',
  'En Créatif, appuie deux fois sur Espace pour voler.',
  'Clic molette sur un bloc pour le prendre dans ta barre.',
  'Le cadran de l\'horloge, en haut à gauche, montre le jour et la nuit.',
  'Mange avant que ta barre de faim soit vide : sinon, ta vie descend.',
  'Un cadre de portail bien construit mène à d\'autres dimensions…',
  'Dans les options, tu peux afficher tes coordonnées et changer la taille de l\'interface.',
];

/** Liste des commandes, construite à partir des touches réglées dans Options › Contrôles. */
function groups() {
  const k = (id) => [keybinds.labelFor(id)];
  return [
    ['Déplacement', [
      ['Avancer, reculer, côtés', [[keybinds.labelFor('forward'), keybinds.labelFor('left'), keybinds.labelFor('back'), keybinds.labelFor('right')], 'ou flèches']],
      ['Sauter · nager', [k('jump')]],
      ['Voler (Créatif)', [k('jump'), '×2']],
      ['Sprinter', [k('sprint'), 'ou avant ×2']],
      ['S\'accroupir · descendre', [k('sneak')]],
    ]],
    ['Actions', [
      ['Casser · frapper', [['Clic gauche']]],
      ['Poser · utiliser · manger', [['Clic droit']]],
      ['Prendre le bloc visé', [['Clic molette']]],
      ['Choisir dans la barre', [['1'], '…', ['9'], 'ou molette']],
      ['Jeter l\'objet tenu', [k('drop')]],
      ['Jeter toute la pile', [['Ctrl'], '+', k('drop')]],
    ]],
    ['Interface', [
      ['Inventaire', [k('inventory')]],
      ['Commandes', [k('chat'), 'ou', ['/']]],
      ['Changer de vue', [k('perspective'), '1re · dos · face']],
      ['Pause', [['Échap']]],
      ['Masquer l\'interface', [k('hideHud')]],
      ['Débogage', [k('debug')]],
      ['Carte du monde', [k('minimap')]],
      ['Agrandir la minicarte', [['Maj'], '+', k('minimap')]],
    ]],
    ['Monde', [
      ['Survie / Créatif', [k('gamemode')]],
      ['Accélérer le temps', [k('fastTime')]],
      ['Rangement rapide', [['Maj'], '+ clic']],
      ['Moitié d\'une pile', [['Clic droit']]],
    ]],
  ];
}

export function controlsHtml() {
  const keys = (parts) => parts.map((p) => (Array.isArray(p) ? p.map((k) => `<kbd>${escapeHtml(k)}</kbd>`).join('') : `<em>${p}</em>`)).join('');
  return `<div class="keys-grid">${groups().map(([title, rows]) => `<div class="key-group"><span class="box-title">${title}</span>
    ${rows.map(([label, parts]) => `<div class="key-row"><span>${label}</span><span class="keys">${keys(parts)}</span></div>`).join('')}</div>`).join('')}</div>
    <p class="keys-note">Les touches se changent dans Options › Contrôles.</p>`;
}

export function creditsHtml() {
  return `<div class="credits">
    <div class="credits-brand"><img src="brand/icon-64.png" alt="" width="40" height="40" /><h3>Blokara</h3></div><p>Un monde de blocs à explorer, construire et habiter.</p>
    <h3>Moteur</h3><p>Three.js pour le rendu 3D · Vite pour le développement</p>
    <h3>Sons et musique</h3><p>Synthétisés en direct dans le navigateur, sans aucun fichier audio</p>
    <h3>Monde</h3><p>Généré à partir de bruit : chaque seed donne une terre différente</p>
    <h3>Interface</h3><p>Style « Lanterne » : ardoise nuit, ambre et menthe</p>
    <h3>Merci</h3><p>À toi d'y jouer !</p></div>`;
}

export function statsHtml(d) {
  const card = (ico, value, label) => `<div class="stat-card">${icon(ico)}<b>${value}</b><small>${label}</small></div>`;
  return `<div class="stats-grid">
    ${card('play', formatDuration(d.playTime), 'Temps de jeu')}
    ${card('globe', formatDistance(d.distance), 'Distance parcourue')}
    ${card('pick', d.blocksBroken, 'Blocs cassés')}
    ${card('cube', d.blocksPlaced, 'Blocs posés')}
    ${card('sword', d.mobsKilled, 'Créatures vaincues')}
    ${card('sparkle', d.itemsPicked, 'Objets ramassés')}
    ${card('heart', d.meals, 'Repas')}
    ${card('chart', d.jumps, 'Sauts')}
    ${card('info', d.deaths, 'Morts')}
  </div>`;
}

/** Fenêtre par-dessus tout le reste : contenu libre ou question oui / non. */
export class Sheet {
  constructor() {
    this.root = document.getElementById('sheet');
    this.onClose = null;
    this.root.addEventListener('click', (e) => {
      if (e.target === this.root || e.target.closest('[data-close]')) this.close(false);
      else if (e.target.closest('[data-ok]')) this.close(true);
    });
  }

  get isOpen() {
    return !this.root.classList.contains('hidden');
  }

  show(title, iconName, body, { wide = true, onClose = null } = {}) {
    this.onClose = onClose;
    this.root.innerHTML = `<div class="panel ${wide ? 'sheet-panel' : 'confirm-panel'}">
      <header class="panel-head"><span class="panel-icon" data-icon="${iconName}"></span><h1></h1><button class="close-btn" data-close aria-label="Fermer"></button></header>
      <div class="panel-body">${body}</div></div>`;
    this.root.querySelector('h1').textContent = title;
    decorate(this.root);
    this.root.classList.remove('hidden');
  }

  /** Question oui / non (rend une promesse de booléen). message : HTML. */
  confirm(title, message, okLabel = 'Confirmer', danger = true) {
    return new Promise((resolve) => {
      this.show(title, danger ? 'trash' : 'info', `<p>${message}</p>
        <div class="btn-pair"><button class="btn btn-ghost" data-close>Annuler</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${okLabel}</button></div>`, { wide: false, onClose: resolve });
    });
  }

  close(ok = false) {
    if (!this.isOpen) return;
    this.root.classList.add('hidden');
    this.root.innerHTML = '';
    const cb = this.onClose;
    this.onClose = null;
    cb?.(ok);
  }
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

/** Couleur de vignette d'un monde, tirée de sa seed. */
function worldColor(seed) {
  const h = ((Number(seed) || 0) * 2654435761 >>> 0) % 360;
  return `linear-gradient(180deg, hsl(${h} 60% 62%) 0 45%, hsl(${(h + 30) % 360} 35% 38%) 45% 100%)`;
}

function ago(ts) {
  if (!ts) return '';
  const s = (Date.now() - ts) / 1000;
  if (s < 90) return 'à l\'instant';
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return `il y a ${Math.round(s / 86400)} j`;
}

/**
 * Écran titre. opts : { worldName, listWorlds(), deleteWorld(name), openWorld(name, params),
 * onPlay(), onOptions(), sheet, dayLength }
 */
export class TitleScreen {
  constructor(opts) {
    this.opts = opts;
    this.root = document.getElementById('overlay');
    this.mainView = this.root.querySelector('[data-view="main"]');
    this.worldsView = this.root.querySelector('[data-view="worlds"]');
    this.playBtn = document.getElementById('play-btn');
    this.playLabel = this.playBtn.querySelector('.play-label');
    this.progressBar = document.getElementById('progress-bar');
    this.tipEl = document.getElementById('tip-text');
    this.ready = false;
    document.body.classList.add('in-title');
    decorate(this.root);
    document.getElementById('splash').textContent = SPLASHES[Math.floor(Math.random() * SPLASHES.length)];
    this.tipIndex = Math.floor(Math.random() * TIPS.length);
    this.nextTip();
    this.tipTimer = setInterval(() => this.nextTip(), 7000);

    this.playBtn.addEventListener('click', () => { if (this.ready) opts.onPlay(); });
    document.getElementById('worlds-btn').addEventListener('click', () => this.showWorlds());
    document.getElementById('title-options-btn').addEventListener('click', () => opts.onOptions());
    document.getElementById('title-controls-btn').addEventListener('click', () => opts.sheet.show('Commandes', 'keys', controlsHtml()));
    document.getElementById('credits-btn').addEventListener('click', () => opts.sheet.show('Crédits', 'heart', creditsHtml(), { wide: false }));
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen || opts.sheet.isOpen || e.target instanceof HTMLInputElement) return;
      if (e.key === 'Enter' && this.ready && !this.mainView.classList.contains('hidden')) opts.onPlay();
      if (e.key === 'Escape' && this.mainView.classList.contains('hidden')) this.showMain();
    });
  }

  get isOpen() {
    return !this.root.classList.contains('hidden');
  }

  show() {
    this.showMain();
    this.root.classList.remove('hidden');
    document.body.classList.add('in-title');
  }

  hide() {
    this.root.classList.add('hidden');
    document.body.classList.remove('in-title');
  }

  nextTip() {
    this.tipEl.style.opacity = 0;
    setTimeout(() => {
      this.tipIndex = (this.tipIndex + 1) % TIPS.length;
      this.tipEl.textContent = TIPS[this.tipIndex];
      this.tipEl.style.opacity = 1;
    }, this.tipEl.textContent ? 300 : 0);
  }

  setProgress(p, label = 'Génération') {
    this.progressBar.style.width = `${Math.round(p * 100)}%`;
    this.playLabel.textContent = `${label}… ${Math.round(p * 100)} %`;
  }

  setReady(label = 'Jouer') {
    this.ready = true;
    this.playBtn.disabled = false;
    this.playLabel.textContent = label;
  }

  showMain() {
    this.worldsView.classList.add('hidden');
    this.mainView.classList.remove('hidden');
  }

  async showWorlds(mode = 'list') {
    this.mainView.classList.add('hidden');
    this.worldsView.classList.remove('hidden');
    this.worldsView.innerHTML = `<div class="panel worlds-panel">
      <header class="panel-head"><span class="panel-icon" data-icon="globe"></span><h1>Mondes</h1>
        <button class="close-btn" data-back aria-label="Retour"></button></header>
      <nav class="seg-tabs"><button class="seg-tab${mode === 'list' ? ' active' : ''}" data-mode="list">${icon('globe')}Mes mondes</button>
        <button class="seg-tab${mode === 'new' ? ' active' : ''}" data-mode="new">${icon('plus')}Nouveau monde</button></nav>
      <div class="panel-body"></div></div>`;
    decorate(this.worldsView);
    const body = this.worldsView.querySelector('.panel-body');
    this.worldsView.querySelector('[data-back]').onclick = () => this.showMain();
    for (const b of this.worldsView.querySelectorAll('[data-mode]')) b.onclick = () => this.showWorlds(b.dataset.mode);
    if (mode === 'new') { this.buildNewWorld(body); return; }
    body.innerHTML = '<p class="empty-note">Chargement…</p>';
    const worlds = await this.opts.listWorlds();
    if (!worlds.length) {
      body.innerHTML = '<p class="empty-note">Aucun monde sauvegardé pour l\'instant.</p>';
      return;
    }
    body.innerHTML = `<div class="world-list">${worlds.map(({ name, meta }) => {
      const day = Math.floor((meta?.time ?? 0) / this.opts.dayLength) + 1;
      const mode = meta?.player?.mode === 'creatif' ? 'Créatif' : 'Survie';
      const current = name === this.opts.worldName;
      return `<div class="world-item${current ? ' current' : ''}" data-world="${escapeHtml(name)}">
        <span class="world-thumb" style="background:${worldColor(meta?.seed)}"></span>
        <span class="world-meta"><b>${escapeHtml(name)}</b>
          <small>${mode} · jour ${day} · seed ${meta?.seed ?? '?'}${meta?.played ? ` · ${ago(meta.played)}` : ''}</small></span>
        ${current ? '<span class="badge amber">Ouvert</span>' : ''}
        <button class="icon-btn" data-delete title="Supprimer">${icon('trash')}</button>
        <button class="icon-btn go" data-open title="Jouer">${icon('play')}</button>
      </div>`;
    }).join('')}</div>`;
    body.querySelector('.world-list').addEventListener('click', async (e) => {
      const item = e.target.closest('[data-world]');
      if (!item) return;
      const name = item.dataset.world;
      if (e.target.closest('[data-delete]')) {
        const ok = await this.opts.sheet.confirm('Supprimer le monde', `Le monde <b>${escapeHtml(name)}</b> et tout ce que tu y as construit seront effacés pour toujours.`, 'Supprimer');
        if (!ok) return;
        await this.opts.deleteWorld(name);
        if (name === this.opts.worldName) { this.opts.openWorld('monde-' + Math.floor(Math.random() * 1e4), {}); return; }
        this.showWorlds('list');
        return;
      }
      if (name === this.opts.worldName) { if (this.ready) this.opts.onPlay(); else this.showMain(); return; }
      this.opts.openWorld(name, {});
    });
  }

  buildNewWorld(body) {
    const state = { mode: 'survie', difficulty: 'normal' };
    const choices = (key, list) => `<div class="choice-row">${list.map(([id, label]) =>
      `<button class="choice${state[key] === id ? ' active' : ''}" data-${key}="${id}">${label}</button>`).join('')}</div>`;
    const render = () => {
      body.innerHTML = `<div class="form-grid">
        <label class="field"><span>Nom du monde</span><input class="input" id="nw-name" maxlength="32" placeholder="Mon royaume" value="${escapeHtml(state.name ?? '')}"></label>
        <label class="field"><span>Seed</span><div class="input-row"><input class="input" id="nw-seed" maxlength="40" placeholder="Vide = aléatoire" value="${escapeHtml(state.seed ?? '')}">
          <button class="icon-btn go" id="nw-dice" title="Seed au hasard">${icon('dice')}</button></div></label>
        <p class="form-hint">Une même seed donne toujours le même monde : partage-la avec tes amis.</p>
        <div class="field"><span>Mode de jeu</span>${choices('mode', [['survie', 'Survie'], ['creatif', 'Créatif']])}</div>
        <div class="field"><span>Difficulté</span>${choices('difficulty', [['paisible', 'Paisible'], ['facile', 'Facile'], ['normal', 'Normal'], ['difficile', 'Difficile']])}</div>
        <p class="form-error" id="nw-error"></p>
        <button class="btn btn-mint btn-wide" id="nw-create" data-icon="sparkle">Créer et jouer</button></div>`;
      decorate(body);
      const name = body.querySelector('#nw-name');
      const seed = body.querySelector('#nw-seed');
      name.oninput = () => { state.name = name.value; };
      seed.oninput = () => { state.seed = seed.value; };
      body.querySelector('#nw-dice').onclick = () => { state.seed = String(Math.floor(Math.random() * 2 ** 31)); seed.value = state.seed; };
      for (const b of body.querySelectorAll('[data-mode]')) b.onclick = () => { state.mode = b.dataset.mode; render(); };
      for (const b of body.querySelectorAll('[data-difficulty]')) b.onclick = () => { state.difficulty = b.dataset.difficulty; render(); };
      body.querySelector('#nw-create').onclick = async () => {
        const n = (state.name ?? '').trim() || `Monde ${new Date().toLocaleDateString('fr-FR')}`;
        const err = body.querySelector('#nw-error');
        if (n.includes('::') || n.includes('/')) { err.textContent = 'Le nom ne peut contenir ni « / » ni « :: ».'; return; }
        const worlds = await this.opts.listWorlds();
        if (worlds.some((w) => w.name === n)) { err.textContent = 'Un monde porte déjà ce nom.'; return; }
        this.opts.openWorld(n, { seed: (state.seed ?? '').trim(), mode: state.mode, difficulty: state.difficulty });
      };
    };
    render();
  }
}

/** Contenu du carnet de route du menu pause. */
export function pauseInfoHtml({ worldName, dimension, cycle, dayLength, fixedDay, player, stats }) {
  const frac = cycle.dayFraction;
  const day = Math.floor(cycle.time / dayLength) + 1;
  const p = player.position;
  const sky = skyState(fixedDay ? 0.5 : frac);
  return `<div class="sky-row"><div class="sky sky-card" data-body="${sky.body}" style="--sky-top:${sky.top};--sky-bottom:${sky.bottom};--body-x:${sky.x}%;--body-y:${sky.y}%;--stars:${sky.stars.toFixed(2)};--glow:${sky.glow.toFixed(2)}">
      <span class="sky-stars"></span><span class="sky-glow"></span><span class="sky-arc"></span><span class="sky-body"></span><span class="sky-hills"></span>
</div>
      <span class="sky-label"><b>Jour ${day}</b><small>${fixedDay ? 'Plein jour éternel' : `${clockText(frac)}`}</small><em>${fixedDay ? '' : sky.period}</em></span></div>
    <dl class="stat-list">
      <dt>Monde</dt><dd>${escapeHtml(worldName)}</dd>
      <dt>Dimension</dt><dd>${escapeHtml(dimension.name)}</dd>
      <dt>Mode</dt><dd>${player.creative ? 'Créatif' : 'Survie'}</dd>
      <dt>Difficulté</dt><dd style="text-transform:capitalize">${player.difficulty}</dd>
      <dt>Position</dt><dd>${Math.floor(p.x)} ${Math.floor(p.y)} ${Math.floor(p.z)}</dd>
      <dt>Temps de jeu</dt><dd>${formatDuration(stats.data.playTime)}</dd>
    </dl>`;
}
