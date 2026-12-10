// Écran d'écriture d'une pancarte : quatre lignes (18 caractères au plus), validées par « Terminé »
// ou Entrée sur la dernière ligne. Le texte va dans l'entité de bloc (be.text) ; le décor
// (src/render/blockDecor.js) le dessine sur la pancarte.
import { t } from '../i18n.js';

export const SIGN_LINES = 4;
export const SIGN_CHARS = 18;

export class SignEditor {
  constructor() {
    this.be = null;
    this.onClose = () => {};
    this.root = document.createElement('div');
    this.root.className = 'modal hidden';
    this.root.id = 'sign-editor';
    this.root.innerHTML = `
      <div class="panel sign-panel">
        <div class="panel-head small"><h1>${t('sign.title', 'Pancarte')}</h1></div>
        <div class="sign-board">${Array.from({ length: SIGN_LINES }, () => `<input class="sign-line" maxlength="${SIGN_CHARS}" spellcheck="false">`).join('')}</div>
        <div class="sign-actions"><button class="btn btn-primary sign-done">${t('sign.done', 'Terminé')}</button></div>
      </div>`;
    document.body.appendChild(this.root);
    this.inputs = [...this.root.querySelectorAll('.sign-line')];
    this.root.querySelector('.sign-done').addEventListener('click', () => this.close());
    this.inputs.forEach((el, i) => el.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        if (i + 1 < this.inputs.length) this.inputs[i + 1].focus();
        else this.close();
      } else if (e.code === 'ArrowDown' && i + 1 < this.inputs.length) this.inputs[i + 1].focus();
      else if (e.code === 'ArrowUp' && i > 0) this.inputs[i - 1].focus();
    }));
  }

  get isOpen() { return !this.root.classList.contains('hidden'); }

  open(be) {
    this.be = be;
    const lines = be.text ?? [];
    this.inputs.forEach((el, i) => { el.value = lines[i] ?? ''; });
    this.root.classList.remove('hidden');
    document.exitPointerLock?.();
    setTimeout(() => this.inputs[0].focus(), 0);
  }

  close() {
    if (!this.isOpen) return;
    if (this.be) this.be.text = this.inputs.map((el) => el.value.slice(0, SIGN_CHARS));
    this.be = null;
    this.root.classList.add('hidden');
    this.onClose();
  }
}
