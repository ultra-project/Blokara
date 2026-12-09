// Écran de l'étiquette : on écrit le nom d'une créature (24 caractères au plus), validé par « Nommer »
// ou Entrée. Le nom s'affiche ensuite au-dessus d'elle (src/entity/harness.js).
import { t } from '../i18n.js';
import { NAME_CHARS } from '../gameplay/attelage.js';

export class NameTagEditor {
  constructor() {
    this.done = null;
    this.onClose = () => {};
    this.root = document.createElement('div');
    this.root.className = 'modal hidden';
    this.root.id = 'nametag-editor';
    this.root.innerHTML = `
      <div class="panel sign-panel">
        <div class="panel-head small"><h1>${t('nametag.title', 'Étiquette')}</h1></div>
        <div class="sign-board nametag-board"><input class="sign-line nametag-input" maxlength="${NAME_CHARS}" spellcheck="false"
          placeholder="${t('nametag.placeholder', 'Nom de la créature')}"></div>
        <div class="sign-actions"><button class="btn btn-ghost nametag-cancel">${t('nametag.cancel', 'Annuler')}</button>
          <button class="btn btn-primary nametag-done">${t('nametag.done', 'Nommer')}</button></div>
      </div>`;
    document.body.appendChild(this.root);
    this.input = this.root.querySelector('.nametag-input');
    this.root.querySelector('.nametag-done').addEventListener('click', () => this.close(true));
    this.root.querySelector('.nametag-cancel').addEventListener('click', () => this.close(false));
    this.input.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); this.close(true); }
    });
  }

  get isOpen() { return !this.root.classList.contains('hidden'); }

  open({ name = '', done }) {
    this.done = done;
    this.input.value = name;
    this.root.classList.remove('hidden');
    document.exitPointerLock?.();
    setTimeout(() => { this.input.focus(); this.input.select(); }, 0);
  }

  close(ok = false) {
    if (!this.isOpen) return;
    const done = this.done;
    this.done = null;
    this.root.classList.add('hidden');
    if (ok) done?.(this.input.value);
    this.onClose();
  }
}
