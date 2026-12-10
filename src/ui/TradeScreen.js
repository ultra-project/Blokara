// Écran d'échange (src/gameplay/commerce.js) : un étal de bois brut (planches texturées en gros pixels, veines
// et nœuds, clous) sur lequel est cloué le parchemin des offres. Chaque ligne : ce que l'on donne → ce que l'on
// reçoit, et les échanges restants. Un clic échange : la ligne s'illumine d'émeraude, l'objet reçu rebondit.
// Au passage d'un niveau, une bannière dorée se déroule. Les offres épuisées sont barrées d'un trait rouge.
import { t } from '../i18n.js';
import { iconURL } from '../items/icons.js';
import { itemName } from './InventoryScreen.js';
import { LEVEL_KEYS } from '../gameplay/commerce.js';

function rng(seed) {
  let h = seed >>> 0;
  return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Planches de chêne, 64×64 sans raccord : quatre lames, veines ondulées, nœuds, joints sombres, clous. */
function plankTexture() {
  const N = 64, c = document.createElement('canvas');
  c.width = N; c.height = N;
  const ctx = c.getContext('2d'), img = ctx.createImageData(N, N), a = img.data, r = rng(4321);
  const knots = [[14, 9], [44, 26], [27, 41], [52, 58]];
  for (let y = 0; y < N; y++) {
    const board = Math.floor(y / 16), by = y % 16;
    for (let x = 0; x < N; x++) {
      let k = 0.92 + r() * 0.08;
      const vein = Math.sin((x + board * 17) * 0.21 + Math.sin((y + x * 0.1) * 0.9) * 1.4);
      if (vein > 0.78) k *= 0.84;
      for (const [kx, ky] of knots) {
        const d = Math.hypot((x - kx) * 0.8, y - ky);
        if (d < 2.4) k *= 0.6; else if (d < 4) k *= 0.85;
      }
      if (by === 0) k *= 0.55;                                  // joint
      if (by === 1) k *= 1.12;                                  // arête éclairée
      if (by === 15) k *= 0.78;
      const nail = (by === 4 || by === 11) && (x === 4 || x === 59);
      const i = (y * N + x) * 4;
      if (nail) { a[i] = 70; a[i + 1] = 70; a[i + 2] = 74; a[i + 3] = 255; continue; }
      a[i] = Math.min(255, 168 * k); a[i + 1] = Math.min(255, 118 * k); a[i + 2] = Math.min(255, 70 * k); a[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/** Parchemin, 48×64 : fibres, taches, bords plus sombres. */
function parchmentTexture() {
  const W = 48, H = 64, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), a = img.data, r = rng(777);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      let k = 0.95 + r() * 0.06;
      if (edge < 2) k *= 0.84 + edge * 0.06;
      if (r() < 0.015) k *= 0.9;
      const i = (y * W + x) * 4;
      a[i] = 242 * k; a[i + 1] = 228 * k; a[i + 2] = 192 * k; a[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

const LEVEL_NAMES = { novice: 'Novice', apprenti: 'Apprenti', compagnon: 'Compagnon', expert: 'Expert', maitre: 'Maître' };

export class TradeScreen {
  constructor() {
    this.onClose = () => {};
    this.session = null;
    this.root = document.createElement('div');
    this.root.className = 'modal hidden';
    this.root.id = 'trade-screen';
    this.root.innerHTML = `
      <div class="stall">
        <div class="stall-head"><h1 class="trade-title"></h1><span class="trade-level"></span></div>
        <div class="trade-xp"><i></i></div>
        <div class="trade-sheet"><ul class="trade-list"></ul></div>
        <div class="trade-foot"><span class="trade-purse"></span>
          <button class="btn btn-primary trade-close">${t('trade.close', 'Fermer')}</button></div>
        <div class="trade-banner hidden"></div>
      </div>`;
    document.body.appendChild(this.root);
    if (typeof document !== 'undefined' && document.documentElement?.style) {
      document.documentElement.style.setProperty('--planks', `url(${plankTexture()})`);
      document.documentElement.style.setProperty('--parchment', `url(${parchmentTexture()})`);
    }
    this.list = this.root.querySelector('.trade-list');
    this.root.querySelector('.trade-close').addEventListener('click', () => this.close());
    this.root.addEventListener('mousedown', (e) => { if (e.target === this.root) this.close(); });
  }

  get isOpen() { return !this.root.classList.contains('hidden'); }

  open(session) {
    this.session = session;
    this.root.classList.remove('hidden');
    document.exitPointerLock?.();
    this.render();
  }

  render(flashKey = null) {
    const s = this.session;
    if (!s) return;
    const v = s.view();
    const title = v.job === 'marchand' ? t('mob.marchand_ambulant', 'Marchand ambulant') : t(`job.${v.job}`, v.job);
    this.root.querySelector('.trade-title').textContent = title;
    const lvl = v.level ? LEVEL_KEYS[v.level - 1] : null;
    this.root.querySelector('.trade-level').textContent = lvl ? t(`trade.level.${lvl}`, LEVEL_NAMES[lvl]) : '';
    const bar = this.root.querySelector('.trade-xp');
    bar.classList.toggle('hidden', !v.level);
    bar.querySelector('i').style.width = `${Math.round(v.progress * 100)}%`;
    const purse = s.player?.inventory?.count?.('emeraude') ?? 0;
    this.root.querySelector('.trade-purse').innerHTML = `<img src="${iconURL('emeraude')}" alt=""> × ${purse}`;
    const cell = (st) => `<span class="trade-item" title="${itemName(st.id)}"><img src="${iconURL(st.id)}" alt=""><b>${st.count > 1 ? st.count : ''}</b></span>`;
    this.list.innerHTML = v.offers.map((o) => `
      <li class="trade-row${o.soldOut ? ' sold' : ''}${o.affordable ? '' : ' poor'}${o.key === flashKey ? ' flash' : ''}" data-key="${o.key}">
        <span class="trade-give">${o.give.map(cell).join('<em>+</em>')}</span>
        <span class="trade-arrow">➜</span>
        <span class="trade-get${o.key === flashKey ? ' pop' : ''}">${cell(o.get)}</span>
        <span class="trade-left">${o.soldOut ? t('trade.soldout', 'Épuisé') : `${o.max - o.used}/${o.max}`}</span>
      </li>`).join('');
    for (const li of this.list.querySelectorAll('.trade-row')) li.addEventListener('click', () => this.trade(li.dataset.key, li));
  }

  trade(key, li) {
    const res = this.session?.trade(key);
    if (!res?.ok) {
      li.classList.remove('nope'); void li.offsetWidth; li.classList.add('nope');
      if (res?.reason === 'gone') this.close();
      return;
    }
    this.render(key);
    if (res.levelUp) {
      const b = this.root.querySelector('.trade-banner');
      const lvl = LEVEL_KEYS[res.level - 1];
      b.textContent = `${t('trade.levelup', 'Nouveau niveau')} : ${t(`trade.level.${lvl}`, LEVEL_NAMES[lvl])} !`;
      b.classList.remove('hidden', 'show'); void b.offsetWidth; b.classList.add('show');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => b.classList.add('hidden'), 2200);
    }
  }

  close() {
    if (!this.isOpen) return;
    this.root.classList.add('hidden');
    this.session?.close?.();
    this.session = null;
    this.onClose();
  }
}
