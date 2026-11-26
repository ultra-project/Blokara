// Traductions (cahier des charges §1.3) : français par défaut, anglais selon la langue du navigateur
// ou ?lang=en dans l'URL.
import fr from './lang/fr.json' with { type: 'json' };
import en from './lang/en.json' with { type: 'json' };
import { BLOCK_DEFS } from './world/blocks.js';

const LANGS = { fr, en };
const param = new URLSearchParams(location.search).get('lang');
const nav = (navigator.language || 'fr').slice(0, 2);
export const lang = LANGS[param] ? param : LANGS[nav] ? nav : 'fr';

export function t(key) {
  return LANGS[lang][key] ?? fr[key] ?? key;
}

export function blockName(id) {
  return t(`block.${BLOCK_DEFS[id]?.key ?? 'air'}`);
}
