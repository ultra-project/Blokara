// Textures peintes (world/blockTextures.js) : chaque bloc visé a ses tuiles, sans trou ni valeur
// aberrante, qui se raccordent d'un bloc à l'autre ; le mailleur envoie bien la tuile de chaque face
// (face avant du nid et de la ruche, brins tournés des bottes couchées) ; l'icône lit la même texture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BLOCK_BY_KEY, PATTERNS } from '../src/world/blocks.js';
import { CHUNK_HEIGHT as H, MIN_Y, CHUNK_SIZE as S } from '../src/world/constants.js';
import { buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import {
  TEXTURED_KEYS, TEX_SET, TEX_ROLE, TEX_ROLES, TEX_DRAWS, TEX_VARIANT, TEX_FRONT, texTile, texVariant, texAtlasPixels,
} from '../src/world/blockTextures.js';
import { blockFacePixels } from '../src/items/icons.js';

test('textures peintes : blocs connus, tuiles complètes et bornées', () => {
  assert.ok(PATTERNS.length <= 64, 'pas de nouveau motif de shader');
  for (const key of TEXTURED_KEYS) {
    const num = BLOCK_BY_KEY[key];
    assert.ok(num !== undefined, `bloc inconnu : ${key}`);
    assert.ok(TEX_SET[num] >= 0, key);
    for (let role = 0; role < TEX_ROLES; role++) for (let d = 0; d < TEX_DRAWS; d++) {
      const px = texTile(TEX_SET[num], role, d);
      assert.equal(px.length, 16 * 16 * 3);
      for (const v of px) assert.ok(v >= 0 && v <= 1, `${key} : valeur hors bornes`);
      // Une vraie texture : des pixels de teintes différentes, pas un aplat.
      assert.ok(new Set(Array.from({ length: 256 }, (_, i) => Math.round((px[i * 3] + px[i * 3 + 1] + px[i * 3 + 2]) * 20))).size >= 4, `${key} : aplat`);
    }
  }
});

test('textures peintes : le nid n\'est plus une botte de foin, escaliers et dalles reprennent la pierre', () => {
  const nid = TEX_SET[BLOCK.NID_ABEILLES], foin = TEX_SET[BLOCK.BOTTE_FOIN];
  assert.notEqual(nid, foin);
  // Nid : dessous en alvéoles (couleur du miel), face avant percée d'un trou sombre.
  const front = texTile(nid, TEX_ROLE.front, 0), side = texTile(nid, TEX_ROLE.side, 0);
  const lum = (t, x, y) => t[(y * 16 + x) * 3] + t[(y * 16 + x) * 3 + 1] + t[(y * 16 + x) * 3 + 2];
  assert.ok(lum(front, 8, 10) < lum(side, 8, 10) * 0.5, 'trou d\'envol sur la face avant');
  for (const k of ['escaliers_granite', 'dalle_granite', 'muret_granite']) assert.equal(TEX_SET[BLOCK_BY_KEY[k]], TEX_SET[BLOCK.GRANITE], k);
  assert.equal(TEX_SET[BLOCK_BY_KEY.tapis_mousse_pale], TEX_SET[BLOCK.MOUSSE_PALE]);
  assert.equal(TEX_SET[BLOCK.PIERRE], -1, 'la pierre garde son motif');
});

test('textures peintes : côté tourné = côté transposé, atlas de la bonne taille', () => {
  const set = TEX_SET[BLOCK.BOTTE_FOIN];
  const side = texTile(set, TEX_ROLE.side, 1), rot = texTile(set, TEX_ROLE.sideRot, 1);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) assert.equal(rot[(y * 16 + x) * 3], side[(x * 16 + y) * 3]);
  const atlas = texAtlasPixels();
  assert.equal(atlas.width, 1024);
  assert.ok(atlas.height * atlas.width / 256 >= TEXTURED_KEYS.length * TEX_ROLES * TEX_DRAWS);
});

/** Variantes (motif 0) envoyées pour les faces d'un bloc posé seul. */
function faceVariants(num) {
  const padded = new Uint16Array(PAD * PAD * H);
  padded[paddedIndex(5, 70 - MIN_Y, 5)] = num;
  const { solid } = buildChunkMesh(padded, 0, 0, null);
  const out = new Map();
  for (let v = 0; v < solid.info.length / 3; v++) {
    const info = solid.info[v * 3];
    const pat = info % 64, variant = Math.floor(info / 64);
    const n = [solid.nor[v * 3], solid.nor[v * 3 + 1], solid.nor[v * 3 + 2]].join(',');
    out.set(n, [pat, variant]);
  }
  return out;
}

test('textures peintes : le mailleur envoie la bonne tuile à chaque face', () => {
  const base = (num) => TEX_VARIANT + TEX_SET[num] * TEX_ROLES;
  // Nid tourné vers le nord (-z) : face avant au nord, alvéoles dessous, branche dessus.
  const nid = BLOCK_BY_KEY['nid_abeilles'];
  assert.equal(BLOCK_DEFS[nid].state.facing, 'n');
  const f = faceVariants(nid);
  assert.deepEqual(f.get('0,0,-1'), [0, base(nid) + TEX_ROLE.front]);
  assert.deepEqual(f.get('0,0,1'), [0, base(nid) + TEX_ROLE.side]);
  assert.deepEqual(f.get('0,1,0'), [0, base(nid) + TEX_ROLE.top]);
  assert.deepEqual(f.get('0,-1,0'), [0, base(nid) + TEX_ROLE.bottom]);
  // Botte couchée selon x : bouts coupés sur ±x, brins tournés dessus et sur ±z.
  const lying = BLOCK.BOTTE_FOIN + 1;
  assert.equal(BLOCK_DEFS[lying].state.axis, 'x');
  const b = faceVariants(lying);
  assert.deepEqual(b.get('1,0,0'), [0, base(lying) + TEX_ROLE.top]);
  assert.deepEqual(b.get('0,1,0'), [0, base(lying) + TEX_ROLE.sideRot]);
  assert.deepEqual(b.get('0,0,1'), [0, base(lying) + TEX_ROLE.sideRot]);
  // Botte debout : dessus coupé, brins verticaux sur les côtés.
  const up = faceVariants(BLOCK.BOTTE_FOIN);
  assert.deepEqual(up.get('1,0,0'), [0, base(BLOCK.BOTTE_FOIN) + TEX_ROLE.side]);
  assert.deepEqual(up.get('0,1,0'), [0, base(BLOCK.BOTTE_FOIN) + TEX_ROLE.top]);
  assert.equal(texVariant(BLOCK.GRANITE, 3), base(BLOCK.GRANITE) + TEX_ROLE.side);
  assert.equal(TEX_FRONT[BLOCK.GRANITE], 255);
});

test('textures peintes : l\'icône et le bloc tenu en main lisent la même texture', () => {
  const px = blockFacePixels(BLOCK.GRANITE, 'side');
  const t = texTile(TEX_SET[BLOCK.GRANITE], TEX_ROLE.side, 0);
  // blockFacePixels : ligne 0 = haut, comme la tuile.
  for (const [i, j] of [[0, 0], [7, 3], [15, 15]]) {
    const o = (j * 16 + i);
    assert.ok(Math.abs(px[o * 4] - Math.round(t[o * 3] * 255)) <= 1, `pixel ${i},${j}`);
  }
});
