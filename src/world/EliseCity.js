// La ville d'Élise (hors du grand parc central et du quartier de la Justice) : une métropole vert clair
// découpée en quartiers, tout en fonctions pures de (x, z) et de la seed, colonne par colonne.
//
//   Quartier des Affaires   gratte-ciel sur socle : tour de verre à ailettes, tour en gradins, tour ronde,
//                           tours jumelles reliées par une passerelle ; parvis dallé, jardinières, héliports
//   Quartier des Résidences immeubles haussmanniens en îlot fermé autour d'une cour plantée : façades de pierre
//                           claire, balcons filants, boutiques à auvents rayés, toits mansardés en cuivre
//                           patiné, cheminées, porches vers la cour
//   Quartier des Ateliers   maisons de ville colorées, toits de tuiles en pignon, jardinets à l'arrière
//   Squares                 jardins publics : haie, allées en croix, fontaine, cerisiers et érables, kiosque
//
// Les rues gardent la grille de 64 blocs (les palais de justice en dépendent) : passages piétons aux
// carrefours, et un boulevard planté (terre-plein central d'arbres et de lampadaires) toutes les trois rues.
import { hash2D } from './noise.js';
import { BLOCK } from './blocks.js';

export const CELL = 64;     // pas de la grille des rues
export const ROAD = 10;     // largeur des rues
export const WALK = 3;      // trottoir
const SIZE = CELL - ROAD;   // côté d'un îlot (trottoirs compris)
const IN0 = WALK, IN1 = SIZE - 1 - WALK; // bornes intérieures d'un îlot (3..50)

export const DISTRICTS = ['affaires', 'residences', 'ateliers', 'jardins'];
export const DISTRICT_BIOME = {
  affaires: 'elise_affaires', residences: 'elise_residences', ateliers: 'elise_ateliers', jardins: 'elise_jardins',
};

const floorDiv = (a, b) => Math.floor(a / b);

/** Quartier de l'îlot (gx, gz) hors Justice : quartiers groupés par 3 × 3 îlots, les affaires vers le centre. */
export function districtOf(gx, gz, seed) {
  if (hash2D(gx, gz, seed + 601) < 0.09) return 'jardins';
  const h = hash2D(floorDiv(gx, 3), floorDiv(gz, 3), seed + 600);
  const r = Math.max(Math.abs(gx * CELL + CELL / 2), Math.abs(gz * CELL + CELL / 2));
  if (h < (r < 450 ? 0.5 : 0.22)) return 'affaires';
  if (h < 0.78) return 'residences';
  return 'ateliers';
}

// --- Rues ----------------------------------------------------------------------------------------

/** Boulevard (terre-plein planté) : une rue sur trois dans chaque sens. */
const isBoulevard = (g) => ((g % 3) + 3) % 3 === 0;

/**
 * Colonne de rue. (lx, lz) : position dans la maille de 64 (0..63), ix / iz : sur la rue nord-sud / est-ouest.
 */
export function streetColumn(x, z, lx, lz, col, GROUND) {
  const ix = lx < ROAD, iz = lz < ROAD;
  if (ix && iz) { col(GROUND, BLOCK.ASPHALTE); return; }              // carrefour
  // Rue nord-sud (ix) : on court le long de z ; « along » le long de la rue, « across » en travers.
  const across = ix ? lx : lz, along = ix ? lz : lx;
  const g = ix ? floorDiv(x, CELL) : floorDiv(z, CELL);
  // Passages piétons : bandes blanches parallèles à la rue, juste après chaque carrefour.
  if ((along >= ROAD + 1 && along <= ROAD + 3) || (along >= CELL - 4 && along <= CELL - 2)) {
    col(GROUND, across % 2 === 0 ? BLOCK.MARQUAGE_ROUTE : BLOCK.ASPHALTE);
    return;
  }
  if (isBoulevard(g)) {
    const k = (along - ROAD) % 12;
    // Couronne des arbres du terre-plein (au-dessus des voies voisines aussi).
    const d = Math.abs(k - 6), side = Math.abs(across - 4);
    if (d <= 2 && side <= 2 && d + side <= 3) for (let y = GROUND + 4; y <= GROUND + 6; y++) {
      if (y === GROUND + 6 && d + side > 1) continue;
      if (!(d === 0 && side === 0 && y <= GROUND + 5)) col(y, BLOCK.FEUILLES_CHENE);
    }
    if (across === 4 || across === 5) {
      // Terre-plein : bordure, herbe, arbres et lampadaires en alternance.
      col(GROUND, BLOCK.BLOC_HERBE);
      if (k === 6 && across === 4) for (let y = GROUND + 1; y <= GROUND + 5; y++) col(y, BLOCK.BUCHE_CHENE);
      else if (k === 0 && across === 5) {
        for (let y = GROUND + 1; y <= GROUND + 5; y++) col(y, BLOCK.BARREAUX_FER);
        col(GROUND + 6, BLOCK.LAMPADAIRE);
      } else if (Math.abs(k - 6) > 2) col(GROUND + 1, BLOCK.FEUILLES_AZALEE);
      return;
    }
  }
  const mid = !isBoulevard(g) && across === ROAD >> 1 && along % 6 < 3;
  col(GROUND, mid ? BLOCK.MARQUAGE_ROUTE : BLOCK.ASPHALTE);
}

/** Trottoir d'un îlot (bordure de 3 blocs) : dalles, lampadaires, bancs. */
export function sidewalkColumn(gen, plot, x, z, col, GROUND) {
  const { lx, lz } = plot;
  col(GROUND, BLOCK.TROTTOIR);
  if (plot.district === 'residences') {
    // Rangée contre les façades : auvents rayés des boutiques, balcons filants des 2e et 5e étages.
    const row = lx === WALK - 1 ? 0 : lx === SIZE - WALK ? 1 : lz === WALK - 1 ? 2 : lz === SIZE - WALK ? 3 : -1;
    const along = row < 2 ? lz - IN0 : lx - IN0;
    if (row >= 0 && along >= 1 && along <= IN1 - IN0 - 1) {
      const b = haussBuilding(gen, plot, row, along);
      const k = along % 16;
      if (k >= 2 && k <= 13 && k !== 5 && k !== 10 && !(b.seg === 1 && (k === 7 || k === 8))) col(GROUND + 4, k % 2 ? b.awning : BLOCK.LAINE_BLANCHE);
      if (k !== 0) for (const f of [1, 4]) {
        if (f >= b.floors) continue;
        const y = GROUND + 5 + f * 4;
        col(y, BLOCK.DALLE_QUARTZ);
        col(y + 1, BLOCK.BARREAUX_FER);
      }
    }
  }
  const along = lx < WALK || lx > SIZE - 1 - WALK ? lz : lx;
  const edge = lx === 0 || lz === 0 || lx === SIZE - 1 || lz === SIZE - 1;
  if (edge && along % 16 === 8) {
    for (let y = GROUND + 1; y <= GROUND + 4; y++) col(y, BLOCK.BARREAUX_FER);
    col(GROUND + 5, BLOCK.LAMPADAIRE);
  } else if (edge && along % 16 === 0 && along > 0 && along < SIZE - 1 && plot.district !== 'residences') {
    col(GROUND + 1, BLOCK.DALLE_CHENE_NOIR); // banc
  }
}

// --- Petits outils ---------------------------------------------------------------------------------

/** Distance au bord intérieur de l'îlot (0 sur la première rangée après le trottoir), côté et abscisse le long. */
function ring(lx, lz) {
  const dW = lx - IN0, dE = IN1 - lx, dN = lz - IN0, dS = IN1 - lz;
  const e = Math.min(dW, dE, dN, dS);
  // Côté : 0 ouest, 1 est, 2 nord, 3 sud ; « along » de 0 à 47 le long de ce côté.
  if (e === dN) return { e, side: 2, along: lx - IN0 };
  if (e === dS) return { e, side: 3, along: lx - IN0 };
  if (e === dW) return { e, side: 0, along: lz - IN0 };
  return { e, side: 1, along: lz - IN0 };
}

/** Couronne d'un arbre feuillu centré en (tx, tz) : tronc de `trunk` blocs, rayon ~2,6. */
function tree(x, z, tx, tz, base, trunk, log, leaves, col) {
  const dx = x - tx, dz = z - tz;
  if (Math.abs(dx) > 3 || Math.abs(dz) > 3) return;
  if (dx === 0 && dz === 0) for (let y = base + 1; y <= base + trunk; y++) col(y, log);
  for (let y = base + trunk - 2; y <= base + trunk + 2; y++) {
    const r = y > base + trunk ? 1.7 : 2.7;
    if (dx * dx + dz * dz <= r * r && !(dx === 0 && dz === 0 && y <= base + trunk)) col(y, leaves);
  }
}

const FACADES = [BLOCK.QUARTZ_LISSE, BLOCK.GRES_LISSE, BLOCK.PIERRE_LISSE, BLOCK.TERRE_CUITE_BLANCHE, BLOCK.BETON_BLANC];
const AWNINGS = [BLOCK.LAINE_VERTE, BLOCK.LAINE_ROUGE, BLOCK.LAINE_BLEUE, BLOCK.LAINE_JAUNE, BLOCK.LAINE_VERT_CLAIR, BLOCK.LAINE_NOIRE];
const HOUSES = [
  BLOCK.TERRE_CUITE_JAUNE, BLOCK.TERRE_CUITE_ROSE, BLOCK.TERRE_CUITE_BLEU_CLAIR, BLOCK.TERRE_CUITE_VERT_CLAIR,
  BLOCK.TERRE_CUITE_ORANGE, BLOCK.TERRE_CUITE_BLANCHE, BLOCK.BETON_CYAN, BLOCK.TERRE_CUITE_MAGENTA,
];
const GLASS = [BLOCK.VERRE_VERT_CLAIR, BLOCK.VERRE_BLEU_CLAIR, BLOCK.VERRE_CYAN, BLOCK.VERRE_GRIS_CLAIR, BLOCK.VERRE_VERT_CLAIR];
const FLOWERS = [BLOCK.TULIPE_ROSE, BLOCK.LAVANDE, BLOCK.IRIS, BLOCK.MYOSOTIS, BLOCK.COQUELICOT, BLOCK.PISSENLIT];

/** Colonne d'un îlot de la ville, hors trottoir (lx, lz entre 3 et 50). */
export function blockColumn(gen, plot, x, z, col, GROUND) {
  switch (plot.district) {
    case 'affaires': return towerPlot(gen, plot, x, z, col, GROUND);
    case 'residences': return haussmann(gen, plot, x, z, col, GROUND);
    case 'ateliers': return rowHouses(gen, plot, x, z, col, GROUND);
    default: return square(gen, plot, x, z, col, GROUND);
  }
}

// --- Résidences : îlot haussmannien ----------------------------------------------------------------

const DEPTH = 11; // profondeur des immeubles (de la rue à la cour)

/** Immeuble n° seg (0 à 2) du côté `side` : étages, pierre, couleur des auvents (fonction pure). */
function haussBuilding(gen, plot, side, along) {
  const { gx, gz } = plot, seed = gen.seed;
  const seg = Math.min(2, Math.floor(along / 16));
  const hs = hash2D(gx * 4 + side, gz * 4 + seg, seed + 610);
  return {
    seg,
    floors: 5 + Math.floor(hs * 3),
    wall: FACADES[Math.floor(hash2D(gx * 4 + side, gz * 4 + seg, seed + 611) * FACADES.length)],
    awning: AWNINGS[Math.floor(hs * 97) % AWNINGS.length],
  };
}

function haussmann(gen, plot, x, z, col, GROUND) {
  const { lx, lz } = plot;
  const { e, side, along } = ring(lx, lz);
  if (e >= DEPTH) return courtyard(gen, plot, x, z, col, GROUND, e);
  // Immeuble : trois par côté (16 blocs de façade), chacun sa pierre et sa hauteur.
  const { seg, floors, wall } = haussBuilding(gen, plot, side, along);
  const top = GROUND + 5 + (floors - 1) * 4; // rez-de-chaussée de 5, étages de 4
  const inner = e === DEPTH - 1;
  const facade = e === 0 || inner;
  const k = along % 16;               // position dans la façade de l'immeuble
  const porch = !inner && seg === 1 && (k === 7 || k === 8); // porche vers la cour, au milieu de chaque côté
  const passage = seg === 1 && (k === 7 || k === 8);
  col(GROUND, BLOCK.PIERRE_LISSE);
  for (let y = GROUND + 1; y <= top; y++) {
    if (passage && y <= GROUND + 4) { if (porch && y === GROUND + 4 && e === 0) col(y, wall); continue; } // passage cocher
    const ground = y <= GROUND + 5;
    const storey = ground ? y - GROUND : (y - GROUND - 5) % 4;
    if (!facade) {
      // Planchers à chaque étage.
      if (y === GROUND + 5 || (!ground && storey === 0)) col(y, BLOCK.PLANCHES_CHENE);
      continue;
    }
    if (ground && !inner) {
      // Rez-de-chaussée : boutiques (grandes vitrines), soubassement, corniche.
      if (y === GROUND + 5) col(y, BLOCK.QUARTZ_LISSE);
      else if (k >= 2 && k <= 13 && k !== 5 && k !== 10 && y >= GROUND + 1 && y <= GROUND + 3) col(y, BLOCK.VERRE);
      else col(y, wall);
      continue;
    }
    // Étages : fenêtres hautes une travée sur deux, bandeau à chaque étage.
    const bay = k % 3 === 1;
    if (storey === 0) col(y, wall === BLOCK.QUARTZ_LISSE ? BLOCK.GRES_LISSE : BLOCK.QUARTZ_LISSE);
    else if (bay && (storey === 1 || storey === 2)) col(y, BLOCK.VERRE);
    else col(y, wall);
  }
  // Toit mansardé en cuivre patiné : pente vers la rue et vers la cour, faîte plat au milieu.
  const m = Math.min(e, DEPTH - 1 - e);
  for (let s = 0; s <= Math.min(m, 3); s++) col(top + 1 + s, BLOCK.CUIVRE_PATINE);
  // Lucarnes dans le brisis, côté rue.
  if (e === 1 && k % 3 === 1) col(top + 2, BLOCK.VERRE);
  // Cheminées de briques sur le faîte.
  if (m >= 4 && k === 12 && e === 5) for (let y = top + 5; y <= top + 7; y++) col(y, BLOCK.BRIQUES);
  // Mitoyens : une fine séparation de hauteur entre deux immeubles (pignon visible).
  if (k === 0 && along > 0) col(top + 1, BLOCK.BRIQUES);
}

/** Cour intérieure : pelouse, allées, un grand arbre, bancs et massifs. */
function courtyard(gen, plot, x, z, col, GROUND, e) {
  const { lx, lz } = plot;
  col(GROUND, BLOCK.BLOC_HERBE);
  const c = (IN0 + IN1) / 2;
  const dx = Math.abs(lx - c), dz = Math.abs(lz - c);
  if (dx < 1 || dz < 1) { col(GROUND, BLOCK.GRAVIER); return; }       // allées en croix vers les porches
  if (e === DEPTH) {
    // Massif de fleurs le long des façades de la cour.
    const f = hash2D(x, z, gen.seed + 620);
    if (f < 0.5) col(GROUND + 1, FLOWERS[Math.floor(f * 12) % FLOWERS.length]);
    return;
  }
  // Quatre arbres, un par quartier de la cour.
  const tx = c + (lx < c ? -6.5 : 6.5), tz = c + (lz < c ? -6.5 : 6.5);
  tree(lx, lz, tx, tz, GROUND, 5, BLOCK.BUCHE_BOULEAU, (lx < c) === (lz < c) ? BLOCK.FEUILLES_ERABLE : BLOCK.FEUILLES_CERISIER, col);
  if (dx < 2.5 && dz > 4 && dz < 8 && (lx + lz) % 2 === 0) col(GROUND + 1, BLOCK.DALLE_CHENE_NOIR); // bancs le long des allées
}

// --- Affaires : gratte-ciel ---------------------------------------------------------------------------

const STYLES = ['verre', 'gradins', 'cylindre', 'jumelles'];

function towerPlot(gen, plot, x, z, col, GROUND) {
  const { lx, lz, gx, gz } = plot;
  const seed = gen.seed;
  const h = hash2D(gx, gz, seed + 630);
  const style = STYLES[Math.floor(hash2D(gx, gz, seed + 631) * STYLES.length)];
  const glass = GLASS[Math.floor(hash2D(gx, gz, seed + 632) * GLASS.length)];
  const frame = hash2D(gx, gz, seed + 633) < 0.5 ? BLOCK.BETON_BLANC : BLOCK.BETON_GRIS_CLAIR;
  const height = 48 + Math.floor(h * h * 110);
  const c = (IN0 + IN1) / 2;
  // Parvis : dallage à damier discret, jardinières d'arbustes.
  col(GROUND, (lx + lz) % 4 === 0 ? BLOCK.PIERRE_LISSE : BLOCK.BETON_GRIS_CLAIR);
  const planter = (lx === 5 || lx === 48 || lz === 5 || lz === 48) && (lx + lz) % 8 < 3;
  // Socle commun : deux niveaux vitrés en retrait du parvis (sauf les tours jumelles et rondes).
  const podium = (style === 'verre' || style === 'gradins') && lx >= 8 && lx <= 45 && lz >= 8 && lz <= 45;
  let inTower = false;
  if (style === 'verre') inTower = shaftColumn(lx, lz, 14, 39, 14, 39, GROUND, height, glass, frame, col, 'ailettes');
  else if (style === 'gradins') {
    // Trois gradins de plus en plus étroits.
    const t1 = Math.floor(height * 0.45), t2 = Math.floor(height * 0.75);
    const d = Math.max(Math.abs(lx - c), Math.abs(lz - c));
    const top = d <= 7.5 ? height : d <= 10.5 ? t2 : d <= 13.5 ? t1 : -1;
    if (top > 0) { inTower = true; boxColumn(lx, lz, c, d, top, GROUND, glass, frame, col, d > 10.5 ? 13.5 : d > 7.5 ? 10.5 : 7.5); }
  } else if (style === 'cylindre') {
    const r = Math.hypot(lx - c, lz - c);
    if (r <= 13) {
      inTower = true;
      const top = GROUND + height;
      const shell = r > 11.9;
      for (let y = GROUND + 1; y <= top; y++) {
        const band = (y - GROUND) % 4 === 0;
        if (shell) col(y, band ? frame : glass);
        else if (band) col(y, frame);
      }
      if (shell && Math.abs(lx - c) < 2 && lz > c) for (let y = GROUND + 1; y <= GROUND + 3; y++) col(y, 0); // entrée
      // Couronne en cône et flèche.
      const cone = Math.max(0, Math.floor((13 - r) * 0.8));
      for (let y = top + 1; y <= top + cone; y++) col(y, y === top + cone ? glass : frame);
      if (r < 0.8) for (let y = top + cone + 1; y <= top + cone + 12; y++) col(y, BLOCK.BARREAUX_FER);
    }
  } else {
    // Tours jumelles côte à côte, reliées par une passerelle vitrée à mi-hauteur.
    const h2 = Math.floor(height * 0.9);
    inTower = shaftColumn(lx, lz, 8, 21, 14, 39, GROUND, height, glass, frame, col, 'grille')
      || shaftColumn(lx, lz, 32, 45, 14, 39, GROUND, h2, glass, frame, col, 'grille');
    const bridgeY = GROUND + Math.floor(h2 * 0.55);
    if (!inTower && lx > 21 && lx < 32 && lz >= 25 && lz <= 28) {
      const side = lz === 25 || lz === 28;
      col(bridgeY, frame);
      col(bridgeY + 1, side ? glass : 0); col(bridgeY + 2, side ? glass : 0);
      col(bridgeY + 3, frame);
    }
  }
  if (!inTower && podium) {
    const edge = lx === 8 || lx === 45 || lz === 8 || lz === 45;
    const door = lz === 45 && Math.abs(lx - c) < 2.5;
    for (let y = GROUND + 1; y <= GROUND + 8; y++) {
      if (door && y <= GROUND + 3) continue;
      if (edge) col(y, y === GROUND + 4 || y === GROUND + 8 ? frame : (lx + lz) % 6 === 0 ? frame : BLOCK.VERRE);
      else if (y === GROUND + 4) col(y, frame);
    }
    if (!edge) {
      // Toit-terrasse du socle planté.
      col(GROUND + 8, BLOCK.BLOC_HERBE);
      if ((lx * 7 + lz * 3) % 11 === 0) col(GROUND + 9, BLOCK.FEUILLES_AZALEE_FLEURIE);
    }
    // Entrée : auvent devant la façade sud.
    return;
  }
  if (!inTower && !podium) {
    if (planter) { col(GROUND, BLOCK.BLOC_HERBE); col(GROUND + 1, BLOCK.FEUILLES_AZALEE); }
    else if (style === 'jumelles' || style === 'cylindre') {
      // Parvis des tours sans socle : bassin miroir et arbres.
      const dq = Math.hypot(lx - c, lz - c);
      if (style === 'jumelles' && lx >= 12 && lx <= 41 && lz >= 42 && lz <= 47) col(GROUND, lx === 12 || lx === 41 || lz === 42 || lz === 47 ? BLOCK.QUARTZ_LISSE : BLOCK.EAU);
      else if (style === 'cylindre' && dq > 15 && dq < 19 && (Math.round(Math.atan2(lz - c, lx - c) * 4) % 2 === 0) && Math.abs(dq - 17) < 0.6) {
        tree(lx, lz, lx, lz, GROUND, 4, BLOCK.BUCHE_CERISIER, BLOCK.FEUILLES_CERISIER, col);
      }
    }
  }
}

/**
 * Fût rectangulaire de tour [x0, x1] × [z0, z1] : mur-rideau de verre à ailettes ou en grille, planchers tous les
 * 4 blocs, entrée côté sud, couronne lumineuse, héliport et antenne. Rend true si (lx, lz) est dans le fût.
 */
function shaftColumn(lx, lz, x0, x1, z0, z1, GROUND, height, glass, frame, col, kind) {
  if (lx < x0 || lx > x1 || lz < z0 || lz > z1) return false;
  const edge = lx === x0 || lx === x1 || lz === z0 || lz === z1;
  const corner = (lx === x0 || lx === x1) && (lz === z0 || lz === z1);
  const top = GROUND + height;
  const door = lz === z1 && Math.abs(lx - (x0 + x1) / 2) < 1.5;
  for (let y = GROUND + 1; y <= top; y++) {
    const band = (y - GROUND) % 4 === 0;
    if (!edge) { if (band) col(y, frame); continue; }
    if (door && y <= GROUND + 3) { col(y, 0); continue; }
    const along = lz === z0 || lz === z1 ? lx : lz;
    const fin = kind === 'ailettes' ? along % 3 === 0 : along % 4 === 0 || band;
    const crown = y > top - 6;
    col(y, corner || fin ? frame : crown && (y - GROUND) % 2 === 0 ? BLOCK.LAMPADAIRE : glass);
  }
  // Toit : acrotère, héliport (H blanc), antenne dans un coin.
  if (edge) { col(top + 1, frame); return true; }
  col(top, BLOCK.BETON_GRIS);
  const u = lx - (x0 + x1) / 2, v = lz - (z0 + z1) / 2;
  if ((Math.abs(Math.abs(u) - 2.5) < 0.6 && Math.abs(v) <= 3) || (Math.abs(v) < 0.6 && Math.abs(u) <= 2.5)) col(top, BLOCK.MARQUAGE_ROUTE);
  if (lx === x0 + 2 && lz === z0 + 2) for (let y = top + 1; y <= top + 10; y++) col(y, BLOCK.BARREAUX_FER);
  return true;
}

/** Un gradin carré de demi-côté `half` : verre, bandeaux, planchers ; terrasse plantée sur son toit. */
function boxColumn(lx, lz, c, d, top, GROUND, glass, frame, col, half) {
  const edge = d > half - 1;
  const y1 = GROUND + top;
  for (let y = GROUND + 1; y <= y1; y++) {
    const band = (y - GROUND) % 4 === 0;
    if (!edge) { if (band) col(y, frame); continue; }
    const along = Math.abs(lx - c) > Math.abs(lz - c) ? lz : lx;
    col(y, band || along % 4 === 0 ? frame : glass);
  }
  if (edge) col(y1 + 1, frame);
  else if (half < 8) {
    col(y1, BLOCK.BETON_GRIS);
    if (d < 1) for (let y = y1 + 1; y <= y1 + 14; y++) col(y, BLOCK.BARREAUX_FER);
  } else {
    col(y1, BLOCK.BLOC_HERBE);
    if ((lx + lz) % 5 === 0) col(y1 + 1, BLOCK.FEUILLES_AZALEE_FLEURIE);
  }
}

// --- Ateliers : maisons de ville colorées ---------------------------------------------------------

const HOUSE_DEPTH = 9;

function rowHouses(gen, plot, x, z, col, GROUND) {
  const { lx, lz, gx, gz } = plot;
  const { e, side, along } = ring(lx, lz);
  if (e >= HOUSE_DEPTH) {
    // Jardinets à l'arrière : pelouse, clôtures entre parcelles, un arbre fruitier de temps en temps.
    col(GROUND, BLOCK.BLOC_HERBE);
    if (e === HOUSE_DEPTH + 4 && along % 6 === 0) { col(GROUND + 1, BLOCK.BARRIERE_CHENE); return; }
    const f = hash2D(x, z, gen.seed + 640);
    if (f < 0.04) col(GROUND + 1, FLOWERS[Math.floor(f * 150) % FLOWERS.length]);
    return;
  }
  const n = Math.floor(along / 6), k = along % 6; // maisons de 6 blocs de large
  const hh = hash2D(gx * 16 + side * 4 + n, gz, gen.seed + 641);
  const color = HOUSES[Math.floor(hh * HOUSES.length)];
  const floors = 2 + Math.floor(hash2D(gx * 16 + side * 4 + n, gz, gen.seed + 642) * 3);
  const top = GROUND + floors * 4;
  const facade = e === 0 || e === HOUSE_DEPTH - 1;
  const party = k === 0;   // mur mitoyen
  col(GROUND, BLOCK.PLANCHES_CHENE);
  for (let y = GROUND + 1; y <= top; y++) {
    const storey = (y - GROUND) % 4;
    if (storey === 0) { col(y, facade || party ? BLOCK.QUARTZ_LISSE : BLOCK.PLANCHES_CHENE); continue; }
    if (!facade && !party) continue;
    if (facade && !party) {
      const door = e === 0 && k === 3 && y <= GROUND + 2;
      if (door) { col(y, y === GROUND + 1 ? BLOCK.PLANCHES_CHENE_NOIR : BLOCK.PLANCHES_CHENE_NOIR); continue; }
      const win = (k === 1 || k === 2 || k === 4 || k === 5) && (storey === 1 || storey === 2) && !(e === 0 && y <= GROUND + 3 && k >= 2 && k <= 4);
      col(y, win ? BLOCK.VERRE : color);
    } else col(y, color);
  }
  // Toit à deux pans en tuiles, faîte parallèle à la rue ; pignons colorés sur les murs mitoyens.
  const m = Math.min(e, HOUSE_DEPTH - 1 - e);
  for (let s = 0; s <= m; s++) col(top + 1 + s, party && s < m ? color : BLOCK.TUILES);
  if (m === 4 && k === 2 && hh > 0.5) for (let y = top + 6; y <= top + 7; y++) col(y, BLOCK.BRIQUES);
}

// --- Squares : jardins publics ---------------------------------------------------------------------

function square(gen, plot, x, z, col, GROUND) {
  const { lx, lz, gx, gz } = plot;
  const c = (IN0 + IN1) / 2;
  const dx = lx - c, dz = lz - c, r = Math.hypot(dx, dz);
  col(GROUND, BLOCK.BLOC_HERBE);
  const { e } = ring(lx, lz);
  // Haie basse et grilles, ouverte au milieu de chaque côté.
  if (e === 0) {
    if (Math.abs(dx) < 2.5 || Math.abs(dz) < 2.5) { col(GROUND, BLOCK.GRAVIER); return; }
    col(GROUND + 1, BLOCK.FEUILLES_CHENE);
    return;
  }
  // Fontaine ronde au centre.
  if (r <= 6.5) {
    col(GROUND, BLOCK.QUARTZ_LISSE);
    if (r > 5.5) { col(GROUND + 1, BLOCK.QUARTZ_LISSE); return; }
    if (r > 1.5) { col(GROUND, BLOCK.EAU); return; }
    for (let y = GROUND + 1; y <= GROUND + 3; y++) col(y, BLOCK.QUARTZ_LISSE);
    col(GROUND + 4, BLOCK.EAU);
    return;
  }
  // Allées en croix et en diagonale, gravier.
  if (Math.abs(dx) < 1.5 || Math.abs(dz) < 1.5 || Math.abs(Math.abs(dx) - Math.abs(dz)) < 1.2 || (r > 7 && r < 9)) {
    col(GROUND, BLOCK.GRAVIER);
    if (r > 8 && r < 9 && (lx + lz) % 7 === 0) col(GROUND + 1, BLOCK.DALLE_CHENE_NOIR); // bancs autour de la fontaine
    return;
  }
  // Kiosque à musique dans un coin.
  const kx = c + 13, kz = c - 13, kr = Math.hypot(lx - kx, lz - kz);
  if (kr <= 4.5) {
    col(GROUND + 1, BLOCK.QUARTZ_LISSE);
    if (kr > 3.6 && (Math.round(Math.atan2(lz - kz, lx - kx) * 3) % 3 === 0)) for (let y = GROUND + 2; y <= GROUND + 5; y++) col(y, BLOCK.QUARTZ_LISSE);
    col(GROUND + 6, BLOCK.CUIVRE_PATINE);
    if (kr < 3) col(GROUND + 7, BLOCK.CUIVRE_PATINE);
    if (kr < 1.5) { col(GROUND + 8, BLOCK.CUIVRE_PATINE); col(GROUND + 2, BLOCK.LANTERNE); }
    return;
  }
  // Arbres en quinconce : cerisiers et érables.
  const G = 9;
  for (let tx0 = Math.floor(lx / G) - 1; tx0 <= Math.floor(lx / G) + 1; tx0++) {
    for (let tz0 = Math.floor(lz / G) - 1; tz0 <= Math.floor(lz / G) + 1; tz0++) {
      const tx = tx0 * G + 4 + ((tz0 & 1) ? 4 : 0), tz = tz0 * G + 4;
      if (tx < 6 || tx > 47 || tz < 6 || tz > 47) continue;
      const tr = Math.hypot(tx - c, tz - c);
      if (tr < 11 || Math.abs(tx - c) < 3 || Math.abs(tz - c) < 3 || Math.hypot(tx - kx, tz - kz) < 7) continue;
      if (Math.abs(Math.abs(tx - c) - Math.abs(tz - c)) < 3) continue;
      const cherry = hash2D(gx * 64 + tx, gz * 64 + tz, gen.seed + 650) < 0.5;
      tree(lx, lz, tx, tz, GROUND, 5, cherry ? BLOCK.BUCHE_CERISIER : BLOCK.BUCHE_ERABLE, cherry ? BLOCK.FEUILLES_CERISIER : BLOCK.FEUILLES_ERABLE, col);
    }
  }
  const f = hash2D(x, z, gen.seed + 651);
  if (f < 0.06) col(GROUND + 1, FLOWERS[Math.floor(f * 100) % FLOWERS.length]);
}
