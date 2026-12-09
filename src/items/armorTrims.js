// Ornements d'armure : un gabarit (« Ornement des … »), une pièce d'armure et un matériau, à la table
// de forge, gravent un motif sur la pièce dans la couleur du matériau. Module pur (sans DOM ni
// Three.js) : le motif est une grille 16 × 16 (une face de pièce), lue par le modèle de l'armure,
// les icônes et les tests. Un ornement porté vaut { p: motif, m: matériau } sur la pile (`trim`).

const C = 7.5;
const border = (x, y, w = 1) => x < w || x > 15 - w || y < w || y > 15 - w;
const hash = (x, y, s) => {
  let h = Math.imul(x + 11, 73856093) ^ Math.imul(y + 5, 19349663) ^ Math.imul(s + 3, 83492791);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
};

/**
 * Motifs : nom affiché, d'où vient le gabarit (structure ou créature), et le dessin.
 * Chacun a son caractère : clous des bourgs, étais des galeries, toits relevés des pagodes…
 */
export const TRIMS = {
  bourgs: { name: 'des bourgs', from: 'village', f: (x, y) => border(x, y) || (x % 4 === 2 && y % 4 === 2) },
  galeries: { name: 'des galeries', from: 'mine', f: (x, y) => y === 5 || y === 6 || (x % 5 === 1 && y > 6) || (y < 5 && (x + y) % 5 === 0) },
  carriers: { name: 'des carriers', from: 'carriere', f: (x, y) => ((y - Math.abs(x - C) + 32) % 6) < 2 },
  pagodes: { name: 'des pagodes', from: 'temple', f: (x, y) => { const t = y % 6, d = Math.abs(x - C); const eave = d > 5.5 ? t <= 1 : t >= 1 && t <= 2; return eave || (d < 1 && t > 2) || (d > 2.5 && d < 3.5 && t === 4); } },
  sables: { name: 'des sables', from: 'pyramide', f: (x, y) => { const s = Math.floor(Math.abs(x - C)); return y >= 3 + s && y <= 4 + s && y < 15; } },
  cryptes: { name: 'des cryptes', from: 'pyramide_crypte', f: (x, y) => { const e = ((x - C) / 6.5) ** 2 + ((y - C) / 3.6) ** 2; return (e > 0.62 && e <= 1.05) || ((x - C) ** 2 + (y - C) ** 2 < 3.2) || (y > 12 && x % 3 === 1); } },
  cachots: { name: 'des cachots', from: 'donjon', f: (x, y) => y < 2 || y > 13 || (x % 4 === 1 && y > 1) },
  citadelles: { name: 'des citadelles', from: 'citadelle', f: (x, y) => (y < 3 && x % 4 < 2) || y === 3 || (y > 6 && y < 12 && (x === 4 || x === 11)) },
  remparts: { name: 'des remparts', from: 'bastion', f: (x, y) => y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 2) % 4 === 0 },
  braises: { name: 'des braises', from: 'ruines_portail', f: (x, y) => { const h = 4 + Math.round(4 * Math.abs(Math.sin(x * 1.3)) + hash(x, 0, 9) * 3); return y >= 15 - h && (y > 13 || (x + y) % 2 === 0 || y >= 15 - h + 2); } },
  justice: { name: 'de la justice', from: 'elise', f: (x, y) => (x === 7 || x === 8) || (y === 3 && x > 1 && x < 14) || ((x === 2 || x === 13) && y > 3 && y < 8) || (y === 8 && (x < 5 || x > 10)) },
  abimes: { name: 'des abîmes', from: 'guetteur', f: (x, y) => { const r = Math.hypot(x - C, y - C), a = Math.atan2(y - C, x - C) / (Math.PI * 2); return r < 7.8 && ((a + r / 5 + 2) % 1) < 0.3; } },
  vents: { name: 'des vents', from: 'bourrasque', f: (x, y) => Math.abs(y - (4 + 1.6 * Math.sin(x * 0.75))) < 0.8 || Math.abs(y - (11 + 1.6 * Math.sin(x * 0.75 + 2))) < 0.8 },
  marees: { name: 'des marées', from: 'peche', f: (x, y) => { const row = Math.floor(y / 3), xx = x + (row % 2) * 2; return y % 3 === 2 ? (xx % 4 !== 0) : (xx % 4 === 0 && y % 3 === 1); } },
  sylves: { name: 'des sylves', from: 'souche_errante', f: (x, y) => x === 7 || ((x - 7) === -(y - 13) && x < 7 && y > 6 && y % 3 !== 0) || ((x - 8) === (13 - y) && x > 8 && y > 6 && y % 3 !== 1) || (y < 5 && Math.abs(x - C) + y < 6 && (x + y) % 2 === 0) },
  runes: { name: 'des runes', from: 'merveilles', f: (x, y) => { const cx = Math.floor(x / 4), cy = Math.floor(y / 5); const lx = x % 4, ly = y % 5; if (lx === 3 || ly === 4) return false; return hash(cx, cy * 3 + ly, lx) < 0.55 && (lx === 1 || ly === 0 || hash(cx, cy, 7) < 0.4); } },
};
export const TRIM_KEYS = Object.keys(TRIMS);

/** Matériaux d'ornement : objet → couleur du métal ou de la pierre et éclat (0..1). */
export const TRIM_MATERIALS = {
  lingot_fer: { name: 'fer', color: '#e2e5e8', shine: 0.5 },
  lingot_or: { name: 'or', color: '#f6d040', shine: 0.75 },
  lingot_cuivre: { name: 'cuivre', color: '#e0814c', shine: 0.55 },
  diamant: { name: 'diamant', color: '#6ff0e6', shine: 0.9 },
  emeraude: { name: 'émeraude', color: '#2fd870', shine: 0.8 },
  lapis: { name: 'lapis', color: '#3060dc', shine: 0.45 },
  quartz_ardent: { name: 'quartz', color: '#f2ebe2', shine: 0.4 },
  eclat_amethyste: { name: 'améthyste', color: '#b48af0', shine: 0.7 },
  poudre_voltite: { name: 'voltite', color: '#ee3030', shine: 0.6 },
  eclat_recifite: { name: 'récifite', color: '#5cc8b2', shine: 0.55 },
  eclat_equitine: { name: 'équitine', color: '#8ff0b8', shine: 0.85 },
};

/** Le motif `p` couvre-t-il la case (x, y) d'une face 16 × 16 ? */
export function trimAt(p, x, y) {
  const t = TRIMS[p];
  return !!t && x >= 0 && y >= 0 && x < 16 && y < 16 && !!t.f(x, y);
}

/**
 * Pixels RGBA 16 × 16 de la gravure, en gris (le matériau la teinte) : relief éclairé en haut à gauche,
 * ombre en bas à droite, reflet en biais sur les métaux. Alpha 0 hors du motif.
 */
export function trimPixels(p) {
  const out = new Uint8ClampedArray(16 * 16 * 4);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (!trimAt(p, x, y)) continue;
      let v = 200;
      if (!trimAt(p, x, y - 1) || !trimAt(p, x - 1, y)) v = 255;     // arête éclairée
      else if (!trimAt(p, x, y + 1) || !trimAt(p, x + 1, y)) v = 150; // arête dans l'ombre
      if ((x + y) % 7 === 0) v = Math.min(255, v + 30);               // reflet en biais
      else v *= 0.84 + 0.16 * (((x + y) % 7) / 6);                     // éclat qui court le long du métal
      v -= hash(x, y, 1) * 18;
      const i = (y * 16 + x) * 4;
      out[i] = out[i + 1] = out[i + 2] = v; out[i + 3] = 255;
    }
  }
  return out;
}

/** Nom affiché d'un ornement porté (« Ornement des bourgs (or) »). */
export function trimLabel(trim) {
  if (!trim || !TRIMS[trim.p]) return '';
  return `Ornement ${TRIMS[trim.p].name} (${TRIM_MATERIALS[trim.m]?.name ?? trim.m})`;
}
