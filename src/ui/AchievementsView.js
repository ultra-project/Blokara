// Écran des succès (ouvert depuis l'inventaire, à côté des Recettes) et notification de déblocage.
// L'écran reprend le style « Ardoise » : cartes creusées, icônes posées dans des puits carrés,
// jauges en briques. La notification est un petit spectacle tout en carrés : des éclats qui
// s'assemblent en panneau, l'icône qui tombe et frappe, une onde carrée, une gerbe d'éclats,
// puis le panneau qui se défait en pixels qui tombent. Les éclats sont dessinés sur un seul
// canevas, animé seulement pendant la notification (aucune boucle au repos).
import { ACHIEVEMENTS, ACH_CATEGORIES, ACH_BY_ID } from '../gameplay/achievements.js';
import { iconURL } from '../items/icons.js';
import { icon } from './icons.js';

const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

/** Coupe en carrés, comme le reste de l'interface : coupe trapue, anses, socle en marches. */
export const TROPHY = '<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M6 2h12v2h4v5h-2v2h-3v2h-2v3h2v2h2v4H5v-4h2v-2h2v-3H7v-2H4V9H2V4h4V2Zm0 4H4v3h2V6Zm12 0v3h2V6h-2Z"/><path fill="rgba(255,255,255,.35)" d="M8 4h2v6H8z"/></svg>';
const LOCK = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M3 5V3.5a3 3 0 0 1 6 0V5h1v6H2V5Zm1.6 0h2.8V3.5a1.4 1.4 0 0 0-2.8 0Z"/></svg>';
const CHECK = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M1 6h2v2h2V6h2V4h2V2h2v2h-1v2H8v2H6v2H4V8H2V7H1Z"/></svg>';

const TIER_LABEL = { objectif: 'Objectif', defi: 'Défi' };
const fmt = (n) => Math.round(n).toLocaleString('fr-FR');
const dateFmt = (ms) => {
  try { return new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; }
};

/** Jauge en briques : `n` segments carrés, remplis selon `ratio`. */
function bricks(ratio, n = 10) {
  const on = Math.round(ratio * n);
  let html = '';
  for (let i = 0; i < n; i++) html += `<i${i < on ? ' class="on"' : ''}></i>`;
  return `<span class="ach-bricks">${html}</span>`;
}

/** Une carte de succès. */
function cardHtml(ach, a) {
  const got = ach.has(a.id);
  const hidden = a.secret && !got;
  const tier = a.tier ?? 'normal';
  const ratio = ach.ratio(a.id);
  let foot = '';
  if (got) foot = `<span class="ach-date">${CHECK} Obtenu le ${dateFmt(ach.done[a.id])}</span>`;
  else if (hidden) foot = '';
  else if (a.goal) foot = `<span class="ach-prog">${bricks(ratio)}<b>${fmt(ach.value(a.id))} / ${fmt(a.goal)}${a.unit ? ` ${a.unit}` : ''}</b></span>`;
  else if (a.id === 'maitre') foot = `<span class="ach-prog">${bricks(ratio)}<b>${ach.coreCount} / ${ach.coreTotal}</b></span>`;
  return `<article class="ach-card ${got ? 'got' : 'locked'} tier-${tier}" data-ach="${a.id}"${a.secret ? ' data-secret' : ''}>
    <span class="ach-well">${hidden ? '<span class="ach-q">?</span>' : `<img src="${iconURL(a.icon)}" alt="" draggable="false" loading="lazy" decoding="async">`}
      <span class="ach-flag">${got ? CHECK : LOCK}</span></span>
    <span class="ach-text">
      <span class="ach-name">${hidden ? 'Succès secret' : escapeHtml(a.title)}${TIER_LABEL[tier] ? `<em class="ach-tier">${TIER_LABEL[tier]}</em>` : ''}</span>
      <span class="ach-desc">${hidden ? 'Continue d\'explorer pour le découvrir…' : escapeHtml(a.desc)}</span>
      ${foot}
    </span></article>`;
}

/**
 * Panneau complet des succès (remplace le cadre de l'inventaire tant qu'il est ouvert).
 * @param {import('../gameplay/achievements.js').Achievements} ach
 * @param {string} tab  'tout' ou l'id d'une catégorie
 */
export function achievementsHtml(ach, tab = 'tout') {
  const list = tab === 'tout' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.cat === tab);
  // Obtenus d'abord ? Non : l'ordre de la liste est celui d'une progression, on le garde.
  const catCount = (id) => {
    const xs = ACHIEVEMENTS.filter((a) => a.cat === id);
    return `${xs.filter((a) => ach.has(a.id)).length}/${xs.length}`;
  };
  const tabs = [{ id: 'tout', label: 'Tous' }, ...ACH_CATEGORIES].map((c) => `<button class="seg-tab${c.id === tab ? ' active' : ''}" data-ach-tab="${c.id}">
    ${escapeHtml(c.label)}<small>${c.id === 'tout' ? `${ach.count}/${ach.total}` : catCount(c.id)}</small></button>`).join('');
  const pct = Math.round((ach.count / ach.total) * 100);
  return `<div class="frame panel ach-panel">
      <header class="panel-head"><span class="panel-icon">${TROPHY}</span><h1>Succès</h1>
        <span class="panel-sub"><b>${ach.count}</b> sur ${ach.total} obtenus</span>
        <button class="head-btn on" data-ach-toggle title="Revenir à l'inventaire">${icon('back')}<span>Inventaire</span></button>
        <button class="close-btn" data-close aria-label="Fermer">${icon('close')}</button></header>
      <section class="panel-body">
        <div class="ach-summary">${bricks(ach.count / ach.total, 24)}<b class="ach-pct">${pct} %</b></div>
        <nav class="seg-tabs ach-tabs">${tabs}</nav>
        <div class="ach-list">${list.map((a) => cardHtml(ach, a)).join('')}</div>
      </section></div>`;
}

// --- Notification de déblocage -----------------------------------------------------------

const PALETTES = {
  normal: { accent: '#9be15d', edge: '#5c9a2c', sparks: ['#9be15d', '#d8ff9e', '#ffffff', '#5c9a2c', '#ffe07a'] },
  objectif: { accent: '#f2c744', edge: '#b08a1c', sparks: ['#f2c744', '#fff1a8', '#ffffff', '#ff9e3d', '#b08a1c'] },
  defi: { accent: '#b98cff', edge: '#8657d9', sparks: ['#b98cff', '#f2c744', '#ffffff', '#6ad7ff', '#ff7ad9', '#8657d9'] },
  // Secret découvert : rose de la Scène d'Ιωάννα, or et nacre.
  secret: { accent: '#ff8fd0', edge: '#c2508f', sparks: ['#ff8fd0', '#ffd6ee', '#ffffff', '#f2c744', '#c8a8ff', '#c2508f'] },
};
const SLATE = ['#171a24', '#1f2331', '#11131c', '#2c3243', '#262b3a'];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (xs) => xs[(Math.random() * xs.length) | 0];
const easeOut = (t) => 1 - (1 - t) ** 3;

/** File de notifications : une à la fois, environ six secondes chacune. */
export class AchievementToast {
  constructor() {
    this.queue = [];
    this.busy = false;
    this.parts = [];   // éclats en vol (canevas)
    this.rings = [];   // ondes carrées
    this.raf = 0;
    this.last = 0;
  }

  show(a) {
    this.queue.push(a);
    if (!this.busy) this.next();
  }

  ensureDom() {
    if (this.el) return;
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'ach-fx';
    this.ctx = this.canvas.getContext('2d');
    this.el = document.createElement('div');
    this.el.id = 'ach-toast';
    this.el.className = 'hidden';
    document.body.append(this.canvas, this.el);
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    this.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(window.innerWidth * this.dpr);
    this.canvas.height = Math.round(window.innerHeight * this.dpr);
  }

  next() {
    const a = this.queue.shift();
    if (!a) { this.busy = false; return; }
    this.busy = true;
    this.ensureDom();
    const tier = a.tier ?? 'normal';
    const secret = !!a.secret;
    const pal = secret ? PALETTES.secret : PALETTES[tier] ?? PALETTES.normal;
    const label = secret ? 'Secret découvert !' : tier === 'defi' ? 'Défi relevé !' : tier === 'objectif' ? 'Objectif atteint !' : 'Succès débloqué !';
    const el = this.el;
    el.className = `tier-${tier}${secret ? ' secret' : ''}`;
    el.style.setProperty('--ach', pal.accent);
    el.style.setProperty('--ach-edge', pal.edge);
    // Chaque lettre de l'étiquette arrive à son tour, en marche d'escalier.
    const letters = [...label].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : escapeHtml(c)}</i>`).join('');
    el.innerHTML = `<span class="ach-t-well"><img src="${iconURL(a.icon)}" alt="" draggable="false"></span>
      <span class="ach-t-text"><small>${letters}</small><b>${escapeHtml(a.title)}</b><span>${escapeHtml(a.desc)}</span></span>
      <i class="ach-t-shine"></i><i class="ach-t-corner tl"></i><i class="ach-t-corner tr"></i><i class="ach-t-corner bl"></i><i class="ach-t-corner br"></i>`;
    // Mesure du panneau (invisible), puis assemblage par les éclats.
    el.classList.add('measure');
    const r = el.getBoundingClientRect();
    el.classList.remove('measure');
    this.rect = r;
    this.assemble(r, pal);
    const T = (ms, fn) => setTimeout(fn, ms);
    T(480, () => { el.classList.add('show'); });
    T(820, () => {
      // Impact de l'icône : onde carrée, gerbe d'éclats, petite secousse du panneau.
      const w = el.querySelector('.ach-t-well').getBoundingClientRect();
      const cx = w.left + w.width / 2, cy = w.top + w.height / 2;
      this.burst(cx, cy, pal, secret ? 80 : tier === 'defi' ? 70 : tier === 'objectif' ? 52 : 38);
      for (let i = 0; i < (secret ? 4 : tier === 'normal' ? 2 : 3); i++) this.rings.push({ x: cx, y: cy, t: -i * 0.12, life: 0.7, color: i ? pal.accent : '#ffffff', rot: i % 2 ? Math.PI / 4 : 0 });
      if (tier === 'defi' || secret) this.confetti(pal);
      this.play();
    });
    T(5000, () => {
      const box = el.getBoundingClientRect();
      el.classList.remove('show');
      el.classList.add('hidden');
      this.dissolve(box, pal);
    });
    T(6200, () => this.next());
  }

  /** Éclats venus de partout qui se rangent en grille sur le panneau, puis disparaissent. */
  assemble(r, pal) {
    const cell = 14;
    for (let y = r.top; y < r.bottom - 2; y += cell) {
      for (let x = r.left; x < r.right - 2; x += cell) {
        if (Math.random() < 0.35) continue;
        const ang = rand(0, Math.PI * 2), d = rand(160, 420);
        this.parts.push({
          kind: 'gather', x0: x + Math.cos(ang) * d, y0: y + Math.sin(ang) * d, x1: x, y1: y, x, y,
          s: cell - 2, t: -rand(0, 0.18), dur: 0.42, life: 0.62, color: Math.random() < 0.2 ? pal.accent : pick(SLATE), rot: rand(-3, 3),
        });
      }
    }
    this.play();
  }

  /** Gerbe : carrés lancés en éventail, gravité, rotation, scintillement. */
  burst(cx, cy, pal, n) {
    for (let i = 0; i < n; i++) {
      const ang = rand(-Math.PI, 0.25) + (Math.random() < 0.5 ? 0 : Math.PI * 0.1);
      const sp = rand(140, 520);
      this.parts.push({
        kind: 'spark', x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, g: 900,
        s: rand(3, 9) | 0, t: 0, life: rand(0.7, 1.4), color: pick(pal.sparks), rot: rand(0, 6), vr: rand(-12, 12), drag: 1.6,
      });
    }
  }

  /** Défi : pluie de carrés colorés sur toute la largeur de l'écran. */
  confetti(pal) {
    const W = window.innerWidth;
    for (let i = 0; i < 110; i++) {
      this.parts.push({
        kind: 'spark', x: rand(0, W), y: rand(-160, -10), vx: rand(-40, 40), vy: rand(60, 220), g: 180,
        s: rand(5, 11) | 0, t: -rand(0, 0.9), life: rand(2.2, 3.4), color: pick(pal.sparks), rot: rand(0, 6), vr: rand(-6, 6), drag: 0.2, flip: true,
      });
    }
  }

  /** Le panneau se défait en pixels, de gauche à droite, qui tombent en tournant. */
  dissolve(r, pal) {
    const cell = 8;
    for (let y = r.top; y < r.bottom - 1; y += cell) {
      for (let x = r.left; x < r.right - 1; x += cell) {
        const edge = x - r.left < 10 || r.right - x < 12 || y - r.top < 8 || r.bottom - y < 10;
        const inIcon = x - r.left < 92 && y - r.top > 10 && r.bottom - y > 10;
        const color = edge ? '#2c3243' : inIcon && Math.random() < 0.5 ? pal.accent : pick(SLATE.slice(0, 3));
        this.parts.push({
          kind: 'spark', x, y, vx: rand(-30, 70), vy: rand(-120, -20), g: 700,
          s: cell, t: -((x - r.left) / r.width) * 0.45 - rand(0, 0.08), life: rand(0.8, 1.2), color, rot: 0, vr: rand(-8, 8), drag: 0.6, hold: true,
        });
      }
    }
    this.play();
  }

  play() {
    if (this.raf) return;
    this.last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.draw(dt);
      this.raf = this.parts.length || this.rings.length ? requestAnimationFrame(step) : 0;
      if (!this.raf) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    };
    this.raf = requestAnimationFrame(step);
  }

  draw(dt) {
    const c = this.ctx;
    const k = this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(k, 0, 0, k, 0, 0);
    // Ondes : carrés vides qui s'agrandissent et s'effacent.
    this.rings = this.rings.filter((r) => {
      r.t += dt;
      if (r.t < 0) return true;
      const f = r.t / r.life;
      if (f >= 1) return false;
      const size = 20 + easeOut(f) * 150;
      c.save();
      c.translate(r.x, r.y);
      c.rotate(r.rot + f * 0.6);
      c.globalAlpha = (1 - f) ** 1.5;
      c.strokeStyle = r.color;
      c.lineWidth = Math.max(2, 8 * (1 - f));
      c.strokeRect(-size / 2, -size / 2, size, size);
      c.restore();
      return true;
    });
    this.parts = this.parts.filter((p) => {
      p.t += dt;
      if (p.t < 0) {
        if (p.hold) { c.fillStyle = p.color; c.fillRect(p.x, p.y, p.s, p.s); } // pixel encore en place
        return true;
      }
      if (p.t >= p.life) return false;
      let alpha = 1, size = p.s;
      if (p.kind === 'gather') {
        const f = Math.min(1, p.t / p.dur);
        const e = easeOut(f);
        p.x = p.x0 + (p.x1 - p.x0) * e;
        p.y = p.y0 + (p.y1 - p.y0) * e;
        alpha = f < 1 ? 0.35 + 0.65 * f : 1 - (p.t - p.dur) / (p.life - p.dur);
        c.save();
        c.translate(p.x + size / 2, p.y + size / 2);
        c.rotate(p.rot * (1 - e));
        c.globalAlpha = Math.max(0, alpha);
        c.fillStyle = p.color;
        c.fillRect(-size / 2, -size / 2, size, size);
        if (f >= 1) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-size / 2, -size / 2, size, 2); }
        c.restore();
        return true;
      }
      p.vx -= p.vx * p.drag * dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const f = p.t / p.life;
      alpha = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1;
      c.save();
      c.translate(p.x + size / 2, p.y + size / 2);
      c.rotate(p.rot);
      if (p.flip) c.scale(Math.cos(p.t * 9 + p.vr), 1); // confettis qui tournent sur eux-mêmes
      c.globalAlpha = alpha;
      c.fillStyle = p.color;
      c.fillRect(-size / 2, -size / 2, size, size);
      // Reflet carré sur les gros éclats : petits blocs, pas des disques.
      if (size >= 6) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-size / 2, -size / 2, size / 2, size / 2 > 2 ? 2 : 1); }
      c.restore();
      return true;
    });
  }
}

export { ACH_BY_ID };
