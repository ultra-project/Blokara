import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanColumns, chunkPixels, columnColor } from '../src/ui/Minimap.js';
import { BLOCK } from '../src/world/blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, blockIndex } from '../src/world/constants.js';

function chunkWith(fill) {
  const data = new Uint16Array(S * S * H);
  for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) fill(data, x, z);
  return data;
}

test('minicarte : le plus haut bloc visible de chaque colonne, plantes et torches ignorées', () => {
  const data = chunkWith((d, x, z) => {
    for (let y = 0; y <= 64; y++) d[blockIndex(x, y, z)] = BLOCK.PIERRE;
    d[blockIndex(x, 65, z)] = BLOCK.BLOC_HERBE;
    if (x === 3) d[blockIndex(x, 66, z)] = BLOCK.TORCHE;
  });
  const { ids, heights } = scanColumns(data);
  assert.equal(ids[3 * S + 5], BLOCK.BLOC_HERBE);
  assert.equal(heights[3 * S + 5], 65);
});

test('minicarte : l\'eau profonde est plus sombre que l\'eau peu profonde', () => {
  const data = chunkWith((d, x, z) => {
    d[blockIndex(x, 40, z)] = BLOCK.SABLE;
    const depth = x < 8 ? 2 : 15;
    for (let y = 63 - depth + 1; y <= 63; y++) d[blockIndex(x, y, z)] = BLOCK.EAU;
  });
  const px = chunkPixels(data);
  const shallow = px[(0 * S + 0) * 4 + 2], deep = px[(0 * S + 12) * 4 + 2];
  assert.ok(deep < shallow, `${deep} < ${shallow}`);
});

test('minicarte : le relief éclaire les pentes qui montent et ombre celles qui descendent', () => {
  const flat = columnColor(BLOCK.PIERRE, 70, 70);
  assert.ok(columnColor(BLOCK.PIERRE, 72, 70)[0] > flat[0]);
  assert.ok(columnColor(BLOCK.PIERRE, 68, 70)[0] < flat[0]);
});

test('minicarte : plafond de la Fournaise ignoré quand on part de la hauteur du joueur', () => {
  const data = chunkWith((d, x, z) => {
    d[blockIndex(x, 30, z)] = BLOCK.SABLE;
    d[blockIndex(x, 127, z)] = BLOCK.ROCHE_MERE;
  });
  assert.equal(scanColumns(data).ids[0], BLOCK.ROCHE_MERE);
  assert.equal(scanColumns(data, 40).ids[0], BLOCK.SABLE);
});

test('carte du monde : le zoom garde le bloc sous le curseur et reste borné', async () => {
  const { zoomAt, screenToWorld, MAP_ZOOM } = await import('../src/ui/WorldMap.js');
  const view = { x: 100, z: -40, zoom: 3 };
  const before = screenToWorld(view, 120, -60);
  const after = zoomAt(view, 120, -60, 2);
  assert.equal(after.zoom, 6);
  const same = screenToWorld(after, 120, -60);
  assert.ok(Math.abs(same.x - before.x) < 1e-9 && Math.abs(same.z - before.z) < 1e-9);
  assert.equal(zoomAt(view, 0, 0, 1000).zoom, MAP_ZOOM.max);
  assert.equal(zoomAt(view, 0, 0, 0.001).zoom, MAP_ZOOM.min);
});

test('carte du monde : aperçu calculé depuis la seed (océan bleu, terre non bleue)', async () => {
  const { previewPixels, canPreview, PREVIEW_BLOCKS } = await import('../src/ui/mapPreview.js');
  const { TerrainGenerator } = await import('../src/world/TerrainGenerator.js');
  assert.ok(PREVIEW_BLOCKS.every(Boolean), 'feuillages connus');
  const g = new TerrainGenerator(1234);
  assert.ok(canPreview(g));
  // Cherche une colonne d'océan et une de terre, puis vérifie leur couleur dans l'aperçu.
  const o = {};
  let sea = null, land = null;
  for (let cx = -40; cx < 40 && !(sea && land); cx++) {
    const h = g.sample(cx * 16, 0, o).h;
    if (h < 50 && !sea) sea = cx;
    if (h > 70 && !land) land = cx;
  }
  const px = (cx) => previewPixels(g, cx, 0, 4).slice(0, 3);
  if (sea !== null) { const [r, , b] = px(sea); assert.ok(b > r, 'eau bleue'); }
  if (land !== null) { const [r, gg, b] = px(land); assert.ok(!(b > r && b > gg), 'terre pas bleue'); }
  assert.equal(previewPixels(g, 3, 5, 2).length, 8 * 8 * 4);
});
