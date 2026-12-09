// Icône d'une pile précise : une bannière à motifs ou une armure ornée n'a pas l'icône de son objet de
// base (src/items/patternIcons.js). Les autres piles gardent iconURL(id). Cache par signature.
import { iconURL, iconCanvas } from './icons.js';
import { getItem } from './items.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { bannerSig } from './bannerPatterns.js';
import { drawBannerIcon, overlayTrimIcon } from './patternIcons.js';

const cache = new Map();
const MAX = 256;

function canvas32() {
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(32, 32);
  c.width = c.height = 32;
  return c;
}

/** Signature de ce qui change l'icône d'une pile (vide : l'icône de l'objet suffit). */
export function stackIconSig(stack) {
  if (!stack) return '';
  if (stack.banner?.length) return bannerSig(stack.id, stack.banner);
  if (stack.trim?.p) return `${stack.id}#${stack.trim.p}.${stack.trim.m}`;
  return '';
}

/** Canvas 32 × 32 de la pile (null si l'icône de l'objet suffit). */
export function stackIconCanvas(stack) {
  const sig = stackIconSig(stack);
  if (!sig) return null;
  const c = canvas32();
  const ctx = c.getContext('2d');
  if (stack.banner?.length) {
    const def = BLOCK_DEFS[getItem(stack.id)?.block];
    drawBannerIcon(ctx, def?.colors?.side ?? '#eeeeea', stack.banner);
  } else {
    ctx.drawImage(iconCanvas(stack.id), 0, 0);
    overlayTrimIcon(ctx, stack.trim);
  }
  return c;
}

/** URL de l'icône d'une pile (bannière à motifs, armure ornée) ou de son objet. */
export function stackIconURL(stack) {
  const sig = stackIconSig(stack);
  if (!sig) return iconURL(stack.id);
  let url = cache.get(sig);
  if (!url) {
    url = stackIconCanvas(stack).toDataURL();
    if (cache.size >= MAX) cache.delete(cache.keys().next().value);
    cache.set(sig, url);
  }
  return url;
}
