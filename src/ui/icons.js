// Icônes de l'interface (SVG en ligne, couleur = currentColor sauf mention).
// decorate(root) ajoute l'icône de chaque élément [data-icon] qui n'en a pas encore.
const P = (d, extra = '') => `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ${extra}>${d}</svg>`;

export const UI_ICONS = {
  play: P('<path fill="currentColor" d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z"/>'),
  pause: P('<rect x="5" y="4" width="5" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="currentColor"/>'),
  gear: P('<path fill="currentColor" d="M10.3 2h3.4l.6 2.6 1.6.7 2.3-1.4 2.4 2.4-1.4 2.3.7 1.6 2.6.6v3.4l-2.6.6-.7 1.6 1.4 2.3-2.4 2.4-2.3-1.4-1.6.7-.6 2.6h-3.4l-.6-2.6-1.6-.7-2.3 1.4-2.4-2.4 1.4-2.3-.7-1.6L2 13.7v-3.4l2.6-.6.7-1.6-1.4-2.3 2.4-2.4 2.3 1.4 1.6-.7L10.3 2ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/>'),
  keys: P('<path fill="currentColor" d="M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm2 3v2h2V9H5Zm4 0v2h2V9H9Zm4 0v2h2V9h-2Zm4 0v2h2V9h-2ZM7 13v2h10v-2H7Z"/>'),
  chart: P('<path fill="currentColor" d="M4 20V10h4v10H4Zm6 0V4h4v16h-4Zm6 0v-7h4v7h-4Z"/>'),
  door: P('<path fill="currentColor" d="M5 3h10a1 1 0 0 1 1 1v3h-2V5H7v14h7v-2h2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm12.6 5.4L21.2 12l-3.6 3.6-1.4-1.4 1.2-1.2H10v-2h7.4l-1.2-1.2 1.4-1.4Z"/>'),
  globe: P('<path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3a15 15 0 0 0-1.3-4 8 8 0 0 1 4.3 4ZM12 4c.8 1 1.6 2.4 2 4h-4c.4-1.6 1.2-3 2-4ZM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3Zm.8 2h3a15 15 0 0 0 1.3 4 8 8 0 0 1-4.3-4Zm3-8h-3a8 8 0 0 1 4.3-4A15 15 0 0 0 8.1 8ZM12 20c-.8-1-1.6-2.4-2-4h4c-.4 1.6-1.2 3-2 4Zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4Zm.3 6a15 15 0 0 0 1.3-4h3a8 8 0 0 1-4.3 4Zm1.7-6a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4Z"/>'),
  heart: P('<path fill="currentColor" d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/>'),
  plus: P('<path fill="currentColor" d="M10.5 4h3v6.5H20v3h-6.5V20h-3v-6.5H4v-3h6.5Z"/>'),
  trash: P('<path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Zm4 2v8h1.6v-8H10Zm2.4 0v8H14v-8h-1.6Z"/>'),
  back: P('<path fill="currentColor" d="M10.6 5.4 4 12l6.6 6.6 2.1-2.1-3-3H20v-3H9.7l3-3-2.1-2.1Z"/>'),
  close: P('<path stroke="currentColor" stroke-width="3.4" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/>'),
  dice: P('<path fill="currentColor" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM7.5 15a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/>'),
  eye: P('<path fill="currentColor" d="M12 5c5 0 8.6 3.6 10 7-1.4 3.4-5 7-10 7S3.4 15.4 2 12c1.4-3.4 5-7 10-7Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"/>'),
  sound: P('<path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4V9Zm12.5-1.6a6 6 0 0 1 0 9.2l-1.4-1.5a4 4 0 0 0 0-6.2l1.4-1.5Zm2.6-2.8a10 10 0 0 1 0 14.8l-1.4-1.5a8 8 0 0 0 0-11.8l1.4-1.5Z"/>'),
  mouse: P('<path fill="currentColor" d="M12 2a6 6 0 0 1 6 6v8a6 6 0 0 1-12 0V8a6 6 0 0 1 6-6Zm-1 2.1A4 4 0 0 0 8 8v1h3V4.1Zm2 0V9h3V8a4 4 0 0 0-3-3.9Z"/>'),
  sword: P('<path fill="currentColor" d="M20 3v4l-9 9 1.5 1.5-1.4 1.4-1.6-1.6-2.5 2.5.6.6-1.4 1.4-3-3 1.4-1.4.6.6 2.5-2.5-1.6-1.6 1.4-1.4L8 13l9-9 3-1Z"/>'),
  sparkle: P('<path fill="currentColor" d="M12 2l2.2 6.3L20.5 10.5l-6.3 2.2L12 19l-2.2-6.3L3.5 10.5l6.3-2.2L12 2Zm7 12 1 2.8 2.8 1-2.8 1L19 21.6l-1-2.8-2.8-1 2.8-1L19 14Z"/>'),
  pick: P('<path fill="currentColor" d="M14.5 3c3 0 5.6 1.2 7 3l-1.6 1.2c-.9-.9-2-1.5-3.3-1.8l-1.2 1.2 1 1-1.4 1.4-1-1-9.6 9.6a1.5 1.5 0 0 1-2.1-2.1l9.6-9.6-1-1 1.4-1.4 1 1 1.2-1.2c-.3-1.3-.9-2.4-1.8-3.3L14.5 3Z"/>'),
  cube: P('<path fill="currentColor" d="M12 2 21 7v10l-9 5-9-5V7l9-5Zm0 2.3L5.6 7.8 12 11.3l6.4-3.5L12 4.3ZM5 9.5v6.3l6 3.4v-6.4L5 9.5Zm14 0-6 3.3v6.4l6-3.4V9.5Z"/>'),
  flame: P('<path fill="currentColor" d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4 2.4-5.3.3 1.6 1 2.6 2 3 .1-3 .5-5.6 1.1-8.7Z"/>'),
  chest: P('<path fill="currentColor" d="M5 4h14a2 2 0 0 1 2 2v4H3V6a2 2 0 0 1 2-2Zm-2 8h7v2h4v-2h7v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6Z"/>'),
  star: P('<path fill="currentColor" d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9L12 2.5Z"/>'),
  grid: P('<path fill="currentColor" d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z"/>'),
  bag: P('<path fill="currentColor" d="M8 7V6a4 4 0 0 1 8 0v1h3l1 14H4L5 7h3Zm2 0h4V6a2 2 0 0 0-4 0v1Z"/>'),
  search: P('<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  book: P('<path fill="currentColor" d="M5 3.5A2.5 2.5 0 0 1 7.5 1H20v17H7.5a.5.5 0 0 0 0 1H20v2H7.5A2.5 2.5 0 0 1 5 18.5v-15ZM9 5v2h8V5H9Zm0 4v2h6V9H9Z"/>'),
  info: P('<path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-1 8v8h2v-8h-2Zm0-4v2h2V6h-2Z"/>'),
};

export function icon(name) {
  return UI_ICONS[name] ?? '';
}

export function decorate(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) {
    if (el.querySelector(':scope > .ico')) continue;
    el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  }
  for (const el of root.querySelectorAll('.close-btn')) {
    if (!el.querySelector('.ico')) el.innerHTML = icon('close');
  }
}
