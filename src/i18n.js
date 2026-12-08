// Traductions (cahier des charges §1.3) : français par défaut, anglais selon la langue du navigateur
// ou ?lang=en dans l'URL.
import fr from './lang/fr.json' with { type: 'json' };
import en from './lang/en.json' with { type: 'json' };
import { BLOCK_DEFS } from './world/blocks.js';

export const LANGS = { fr, en };
// Gardé utilisable hors navigateur (tests Node).
const param = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lang') : null;
const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'fr').slice(0, 2);
let stored = null;
try { stored = typeof localStorage !== 'undefined' ? localStorage.getItem('blokara.lang') : null; } catch { /* stockage indisponible */ }
export const lang = LANGS[param] ? param : LANGS[stored] ? stored : LANGS[nav] ? nav : 'fr';

export function t(key) {
  return LANGS[lang][key] ?? fr[key] ?? key;
}

export function blockName(id) {
  return t(`block.${BLOCK_DEFS[id]?.key ?? 'air'}`);
}
