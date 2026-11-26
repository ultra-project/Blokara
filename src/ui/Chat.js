// Fenêtre de commandes (touche T ou /) : saisie, historique (flèches), messages qui s'estompent.
import { runCommand } from '../gameplay/commands.js';

export class Chat {
  constructor(getContext) {
    this.getContext = getContext;
    this.history = [];
    this.historyIndex = -1;
    this.root = document.getElementById('chat');
    this.log = this.root.querySelector('.chat-log');
    this.input = this.root.querySelector('input');
    this.onClose = () => {};
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { this.submit(); e.preventDefault(); }
      else if (e.key === 'Escape') { this.close(); e.preventDefault(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        if (!this.history.length) return;
        e.preventDefault();
        this.historyIndex = Math.max(0, Math.min(this.history.length - 1, this.historyIndex + (e.key === 'ArrowUp' ? 1 : -1)));
        this.input.value = this.history[this.history.length - 1 - this.historyIndex];
      }
    });
  }

  get isOpen() {
    return this.root.classList.contains('open');
  }

  open(prefix = '') {
    this.root.classList.add('open');
    this.input.value = prefix;
    this.historyIndex = -1;
    document.exitPointerLock();
    this.input.focus();
  }

  close() {
    this.root.classList.remove('open');
    this.input.blur();
    this.onClose();
  }

  submit() {
    const line = this.input.value.trim();
    if (line) {
      this.history.push(line);
      if (line.startsWith('/')) {
        const res = runCommand(line, this.getContext());
        if (res.text) this.print(res.text, res.ok ? 'ok' : 'error');
      } else {
        this.print(line, 'say');
      }
    }
    this.close();
  }

  print(text, kind = 'info') {
    for (const lineText of String(text).split('\n')) {
      const line = document.createElement('div');
      line.className = `chat-line ${kind}`;
      line.textContent = lineText;
      this.log.appendChild(line);
      setTimeout(() => line.classList.add('faded'), 8000);
    }
    while (this.log.children.length > 50) this.log.firstChild.remove();
  }
}
