// Écran des livres (src/gameplay/livres.js) : un livre ouvert, couverture de cuir et page de papier vieilli,
// texturés en gros pixels (grain du cuir, surpiqûre, fibres et taches du papier, bords roussis). On tourne
// les pages avec les flèches : la page se soulève et se rabat. En écriture, « Signer » demande un titre.
import { t } from '../i18n.js';
import { PAGE_CHARS, TITLE_CHARS } from '../gameplay/livres.js';
import { events } from '../events.js';

/** Petit générateur à graine : la texture est la même à chaque ouverture. */
function rng(seed) {
  let h = seed >>> 0;
  return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Papier vieilli, 48×64 pixels : fibres, piqûres de rousseur, bords plus sombres. */
function paperTexture() {
  const W = 48, H = 64, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), a = img.data, r = rng(91);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
      let k = 0.96 + r() * 0.06;
      if (edge < 3) k *= 0.86 + edge * 0.04;                   // bords roussis
      if (r() < 0.012) k *= 0.88;                               // piqûres
      if ((y * 7 + x * 3) % 23 === 0 && r() < 0.5) k *= 0.97;   // fibres
      const i = (y * W + x) * 4;
      a[i] = 240 * k; a[i + 1] = 226 * k; a[i + 2] = 190 * k; a[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

/** Cuir de la couverture, 32×32 sans raccord visible : grain, pores sombres, éraflures claires. */
function leatherTexture() {
  const N = 32, c = document.createElement('canvas');
  c.width = N; c.height = N;
  const ctx = c.getContext('2d'), img = ctx.createImageData(N, N), a = img.data, r = rng(17);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let rr = 122, gg = 66, bb = 36;
      let k = 0.86 + r() * 0.2;
      if (r() < 0.05) k *= 0.8;
      if (r() < 0.02) k *= 1.25;
      const i = (y * N + x) * 4;
      a[i] = Math.min(255, rr * k); a[i + 1] = Math.min(255, gg * k); a[i + 2] = Math.min(255, bb * k); a[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export class BookScreen {
  constructor() {
    this.onClose = () => {};
    this.root = document.createElement('div');
    this.root.className = 'modal hidden';
    this.root.id = 'book-screen';
    this.root.innerHTML = `
      <div class="book">
        <div class="book-page">
          <div class="book-head"><span class="book-title"></span><span class="book-num"></span></div>
          <textarea class="book-text" maxlength="${PAGE_CHARS}" spellcheck="false"></textarea>
          <div class="book-read"></div>
          <div class="book-sign hidden">
            <label>${t('book.titleLabel', 'Titre')}<input class="book-sign-title" maxlength="${TITLE_CHARS}" spellcheck="false"></label>
            <label>${t('book.author', 'Auteur')}<input class="book-sign-author" maxlength="24" spellcheck="false"></label>
            <p>${t('book.warning', 'Une fois signé, le livre ne pourra plus être modifié.')}</p>
          </div>
          <div class="page-flip"></div>
        </div>
        <div class="book-nav">
          <button class="book-btn book-prev" aria-label="Page précédente">◀</button>
          <button class="book-btn book-next" aria-label="Page suivante">▶</button>
        </div>
        <div class="book-actions">
          <button class="btn btn-ghost book-signbtn">${t('book.sign', 'Signer')}</button>
          <button class="btn btn-ghost book-cancel hidden">${t('book.cancel', 'Annuler')}</button>
          <button class="btn btn-primary book-done">${t('book.done', 'Terminé')}</button>
        </div>
      </div>`;
    document.body.appendChild(this.root);
    const book = this.root.querySelector('.book');
    book.style.setProperty('--leather', `url(${leatherTexture()})`);
    book.style.setProperty('--paper', `url(${paperTexture()})`);
    this.$ = (sel) => this.root.querySelector(sel);
    this.$('.book-prev').addEventListener('click', () => this.turn(-1));
    this.$('.book-next').addEventListener('click', () => this.turn(1));
    this.$('.book-done').addEventListener('click', () => this.done());
    this.$('.book-signbtn').addEventListener('click', () => this.startSign());
    this.$('.book-cancel').addEventListener('click', () => this.showSign(false));
    this.$('.book-text').addEventListener('input', (e) => { this.pages[this.page] = e.target.value; });
  }

  get isOpen() { return !this.root.classList.contains('hidden'); }

  open(opts) {
    this.opts = opts;
    this.mode = opts.mode;
    this.pages = [...opts.pages];
    this.page = 0;
    this.signing = false;
    this.root.classList.toggle('reading', this.mode === 'read');
    this.$('.book-signbtn').classList.toggle('hidden', this.mode !== 'edit');
    this.showSign(false);
    this.render();
    this.root.classList.remove('hidden');
    document.exitPointerLock?.();
    if (this.mode === 'edit') setTimeout(() => this.$('.book-text').focus(), 0);
  }

  render() {
    const last = this.pages.length - 1;
    this.$('.book-num').textContent = `${t('book.page', 'Page')} ${this.page + 1} / ${this.pages.length}`;
    this.$('.book-title').textContent = this.mode === 'read' ? `${this.opts.title} · ${this.opts.author}` : '';
    this.$('.book-text').value = this.pages[this.page] ?? '';
    this.$('.book-read').textContent = this.pages[this.page] ?? '';
    this.$('.book-prev').disabled = this.page === 0;
    // En écriture, la flèche suivante ajoute une page (jusqu'à 50).
    this.$('.book-next').disabled = this.mode === 'read' ? this.page >= last : this.pages.length >= 50 && this.page >= last;
  }

  /** Tourne la page : la feuille se soulève d'un côté et se rabat (animation par paliers, en pixels). */
  turn(dir) {
    if (this.signing) return;
    const next = this.page + dir;
    if (next < 0) return;
    if (next > this.pages.length - 1) {
      if (this.mode !== 'edit' || this.pages.length >= 50) return;
      this.pages.push('');
    }
    const flip = this.$('.page-flip');
    flip.textContent = this.pages[this.page] ?? '';
    flip.className = `page-flip ${dir > 0 ? 'fwd' : 'back'}`;
    void flip.offsetWidth;
    flip.classList.add('go');
    this.page = next;
    this.render();
    events.emit('book:page', {});
  }

  startSign() {
    if (!this.signing) { this.showSign(true); return; }
    const ok = this.opts.sign?.({ title: this.$('.book-sign-title').value, author: this.$('.book-sign-author').value, pages: this.pages });
    if (!ok) { this.$('.book-sign-title').classList.add('shake'); setTimeout(() => this.$('.book-sign-title').classList.remove('shake'), 400); return; }
    try { localStorage.setItem('blokara.author', this.$('.book-sign-author').value); } catch { /* stockage indisponible */ }
    this.close(false);
  }

  showSign(on) {
    this.signing = on;
    this.root.classList.toggle('signing', on);
    this.$('.book-sign').classList.toggle('hidden', !on);
    this.$('.book-cancel').classList.toggle('hidden', !on);
    this.$('.book-signbtn').textContent = on ? t('book.signClose', 'Signer et fermer') : t('book.sign', 'Signer');
    if (on) {
      let author = '';
      try { author = localStorage.getItem('blokara.author') ?? ''; } catch { /* stockage indisponible */ }
      this.$('.book-sign-author').value = author;
      setTimeout(() => this.$('.book-sign-title').focus(), 0);
    }
  }

  done() { this.close(this.mode === 'edit'); }

  close(save = this.mode === 'edit') {
    if (!this.isOpen) return;
    if (save && this.mode === 'edit') this.opts.save?.(this.pages);
    this.root.classList.add('hidden');
    this.onClose();
  }
}
