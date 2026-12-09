// Ville d'Élise : quartiers (affaires, résidences, ateliers, squares), rues et boulevards, autour du parc gardé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK } from '../src/world/blocks.js';
import { EliseGenerator, GROUND, ELISE_BIOME_NAMES_FR } from '../src/world/EliseGenerator.js';
import { CELL, ROAD, DISTRICTS, DISTRICT_BIOME } from '../src/world/EliseCity.js';
import { ELISE_SPAWNS } from '../src/entity/spawning.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT, blockIndex } from '../src/world/constants.js';

const gen = new EliseGenerator(12345);
const cache = new Map();
function get(x, y, z) {
  const cx = Math.floor(x / S), cz = Math.floor(z / S), key = `${cx},${cz}`;
  let d = cache.get(key);
  if (!d) { d = new Uint16Array(S * S * CHUNK_HEIGHT); gen.fillChunk(cx, cz, d); cache.set(key, d); }
  return d[blockIndex(x - cx * S, y, z - cz * S)];
}
function plotsOf(district) {
  const out = [];
  for (let gx = -8; gx <= 8; gx++) for (let gz = -8; gz <= 8; gz++) {
    const p = gen.plotOf(gx * CELL + ROAD + 5, gz * CELL + ROAD + 5);
    if (p?.district === district && Math.max(Math.abs(gx), Math.abs(gz)) >= 3) out.push(p);
  }
  return out;
}
/** Plus haut bloc non vide de la colonne (x, z). */
function topY(x, z) {
  for (let y = GROUND + 200; y > GROUND; y--) if (get(x, y, z) !== BLOCK.AIR) return y;
  return GROUND;
}

test('quatre quartiers, chacun avec son nom et sa foule, et le quartier de la Justice gardé', () => {
  for (const d of DISTRICTS) {
    assert.ok(plotsOf(d).length >= 3, `quartier ${d}`);
    assert.ok(ELISE_BIOME_NAMES_FR[DISTRICT_BIOME[d]], `nom de ${d}`);
    assert.ok(ELISE_SPAWNS[DISTRICT_BIOME[d]], `foule de ${d}`);
  }
  assert.ok(plotsOf('justice').length >= 8, 'palais et tours de la Justice');
  // Le grand parc ne change pas : la balance, la maison.
  assert.equal(gen.getBiome(0, 0), 'elise_parc');
  assert.equal(get(0, GROUND + 2, -57), BLOCK.BARRE_TRIBUNAL);
});

test('affaires : gratte-ciel de 48 à 158 blocs, verre et héliport', () => {
  const p = plotsOf('affaires')[0];
  const c = 26;
  let h = 0;
  for (let u = 6; u < 50; u += 4) for (let v = 6; v < 50; v += 4) h = Math.max(h, topY(p.x0 + u, p.z0 + v) - GROUND);
  assert.ok(h >= 40 && h <= 175, `hauteur ${h}`);
  let glass = 0;
  for (let y = GROUND + 10; y < GROUND + 40; y++) for (let l = 0; l < 54; l++) {
    const b = get(p.x0 + l, y, p.z0 + c), b2 = get(p.x0 + c, y, p.z0 + l);
    for (const q of [b, b2]) if ([BLOCK.VERRE_VERT_CLAIR, BLOCK.VERRE_BLEU_CLAIR, BLOCK.VERRE_CYAN, BLOCK.VERRE_GRIS_CLAIR].includes(q)) glass++;
  }
  assert.ok(glass > 20, 'façades de verre');
});

test('résidences : îlot fermé autour d’une cour, toits mansardés en cuivre, balcons et auvents', () => {
  const p = plotsOf('residences')[0];
  // Cour plantée au centre, à ciel ouvert.
  assert.equal(get(p.x0 + 20, GROUND, p.z0 + 20), BLOCK.BLOC_HERBE);
  assert.ok(topY(p.x0 + 20, p.z0 + 20) < GROUND + 10, 'la cour est ouverte');
  // Immeuble sur rue : 5 à 7 étages, toit de cuivre.
  const t = topY(p.x0 + 3 + 5, p.z0 + 20);
  assert.ok(t >= GROUND + 21 && t <= GROUND + 33, `hauteur ${t - GROUND}`);
  assert.equal(get(p.x0 + 3 + 5, t, p.z0 + 20), BLOCK.CUIVRE_PATINE);
  // Balcons (barreaux) et auvents de laine sur la rangée du trottoir contre la façade.
  let bars = 0, awnings = 0;
  for (let l = 4; l < 50; l++) {
    if (get(p.x0 + 2, GROUND + 10, p.z0 + l) === BLOCK.BARREAUX_FER) bars++;
    const a = get(p.x0 + 2, GROUND + 4, p.z0 + l);
    if (a !== BLOCK.AIR && a !== BLOCK.BARREAUX_FER) awnings++;
  }
  assert.ok(bars > 20 && awnings > 10, `balcons ${bars}, auvents ${awnings}`);
  // Porche vers la cour au milieu de la façade ouest.
  assert.equal(get(p.x0 + 3, GROUND + 2, p.z0 + 3 + 23), BLOCK.AIR);
});

test('ateliers et squares : maisons colorées à toits de tuiles, jardin public à fontaine', () => {
  const a = plotsOf('ateliers')[0];
  let tiles = 0;
  for (let l = 3; l < 51; l++) for (let y = GROUND + 8; y < GROUND + 26; y++) if (get(a.x0 + l, y, a.z0 + 7) === BLOCK.TUILES) tiles++;
  assert.ok(tiles > 20, 'toits de tuiles');
  const s = plotsOf('jardins')[0];
  let water = 0;
  for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) if (get(s.x0 + 26 + dx, GROUND, s.z0 + 26 + dz) === BLOCK.EAU) water++;
  assert.ok(water > 30, 'fontaine');
});

test('rues : passages piétons aux carrefours, boulevard planté une rue sur trois', () => {
  // Passage piéton juste après le carrefour (rue nord-sud de la maille 3, 2).
  const x0 = 3 * CELL, z0 = 2 * CELL;
  const stripes = [0, 1, 2, 3].map((i) => get(x0 + i, GROUND, z0 + ROAD + 2));
  assert.deepEqual(stripes, [BLOCK.MARQUAGE_ROUTE, BLOCK.ASPHALTE, BLOCK.MARQUAGE_ROUTE, BLOCK.ASPHALTE]);
  // Boulevard (maille 3 : 3 % 3 === 0) : terre-plein d'herbe et arbres au milieu.
  assert.equal(get(x0 + 4, GROUND, z0 + 30), BLOCK.BLOC_HERBE);
  let logs = 0;
  for (let z = z0 + ROAD; z < z0 + CELL; z++) if (get(x0 + 4, GROUND + 2, z) === BLOCK.BUCHE_CHENE) logs++;
  assert.ok(logs >= 3, 'arbres du terre-plein');
  // Rue ordinaire (maille 4) : ligne médiane pointillée.
  assert.equal(get(4 * CELL + 5, GROUND, 2 * CELL + 20), BLOCK.MARQUAGE_ROUTE);
});
