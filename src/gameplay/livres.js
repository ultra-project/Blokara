// Livres (lot 5e) :
//  - Livre et plume : clic droit pour écrire (jusqu'à 50 pages de 256 caractères). « Signer » demande un
//    titre et un auteur : le livre devient un livre écrit, qu'on ne peut plus modifier.
//  - Livre écrit : clic droit pour le lire, page après page.
// Le texte voyage avec la pile (stack.book) : sol, coffres, sauvegarde.
import { registerItemUse } from './itemUse.js';
import { events } from '../events.js';

export const BOOK_PAGES = 50;
export const PAGE_CHARS = 256;
export const TITLE_CHARS = 32;

/** Pages nettoyées : texte coupé, au plus 50 pages, au moins une. */
export function cleanPages(pages) {
  const out = (Array.isArray(pages) ? pages : []).slice(0, BOOK_PAGES).map((p) => String(p ?? '').slice(0, PAGE_CHARS));
  return out.length ? out : [''];
}

/** Brouillon enregistré dans le livre et plume. */
export function saveDraft(stack, pages) {
  stack.book = { pages: cleanPages(pages) };
  return stack;
}

/** Signature : le livre et plume devient un livre écrit (titre obligatoire). */
export function signBook(stack, { title, author, pages }) {
  const t = String(title ?? '').trim().slice(0, TITLE_CHARS);
  if (!t) return null;
  const signed = { id: 'livre_ecrit', count: 1, book: { title: t, author: String(author ?? '').trim().slice(0, 24) || 'Anonyme', pages: cleanPages(pages ?? stack.book?.pages) } };
  for (const k of Object.keys(stack)) delete stack[k];
  Object.assign(stack, signed);
  return stack;
}

registerItemUse({ key: 'livre_plume' }, ({ player }) => {
  const stack = player?.selectedStack;
  if (!stack) return false;
  events.emit('book:open', {
    mode: 'edit', pages: cleanPages(stack.book?.pages),
    save: (pages) => { saveDraft(stack, pages); player.inventory?.changed?.(); },
    sign: (info) => {
      const ok = signBook(stack, info);
      if (ok) { player.inventory?.changed?.(); events.emit('book:signed', { title: ok.book.title }); }
      return !!ok;
    },
  });
  events.emit('book:page', {});
  return true;
});

registerItemUse({ key: 'livre_ecrit' }, ({ player }) => {
  const book = player?.selectedStack?.book;
  events.emit('book:open', { mode: 'read', title: book?.title ?? '', author: book?.author ?? '', pages: cleanPages(book?.pages) });
  events.emit('book:page', {});
  return true;
});
