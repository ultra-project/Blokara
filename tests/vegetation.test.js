// Végétation (lot 4a) : gorgones et coraux morts, herbes sèches, fleurs, lianes, plantes des grottes,
// améthyste qui pousse, écholithe des profondeurs, citrouilles sculptées ; génération, noms, onglets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS, BLOCK_BY_KEY, BASES, withState } from '../src/world/blocks.js';
import { useBlock, placementFor, randomTick, collisionBoxes } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import { createGenerator } from '../src/world/dimensions.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from '../src/world/constants.js';
import '../src/gameplay/index.js';
import { AMETHYST_STAGES } from '../src/gameplay/vegetation.js';
import { canSurvive } from '../src/gameplay/blocks-behaviors.js';
import { itemCategory } from '../src/items/categories.js';
import { spritePixels } from '../src/items/icons.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const NEW = ['gorgone_tubulaire', 'gorgone_feu_morte', 'corail_bulles_mort', 'herbe_aquatique', 'cornichon_mer', 'petales_roses', 'fleurs_sauvages',
  'fleur_cactus', 'buisson', 'buisson_lucioles', 'tas_feuilles', 'herbe_courte_seche', 'hautes_herbes_seches', 'grande_fougere', 'rose_noire',
  'flammeche', 'nepenthes', 'oeil_de_nuit_ferme', 'oeil_de_nuit_ouvert', 'lianes_pleureuses', 'lianes_tortueuses', 'pousses_biscornues',
  'feuille_pluie_petite', 'feuille_pluie_grande', 'fleur_sporifere', 'racines_suspendues', 'lichen_lumineux', 'veine_echolithe', 'azalee',
  'azalee_fleurie', 'mousse_pale', 'tapis_mousse_pale', 'mousse_pale_suspendue', 'pointe_concretion', 'druse_amethyste', 'petit_cristal_amethyste',
  'bloc_echolithe', 'catalyseur_echolithe', 'hurleur_echolithe', 'capteur_echolithe', 'perle_lumineuse_nacree', 'ruche', 'nid_abeilles',
  'citrouille_sculptee', 'citrouille_lanterne', 'bloc_algues_sechees', 'neige_poudreuse', 'sable_suspect', 'gravier_suspect'];

/** Monde minuscule en mémoire (une colonne de blocs posés à la main). */
function tinyWorld() {
  const m = new Map();
  return {
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) { m.set(`${x},${y},${z}`, n); return true; },
  };
}

test('végétation : présente, nommée, rangée', () => {
  for (const k of NEW) {
    assert.ok(BASES[k], k);
    assert.ok(fr[`block.${k}`] && en[`block.${k}`], `noms de ${k}`);
    assert.ok(itemCategory(k), `onglet de ${k}`);
  }
  assert.equal(itemCategory('gorgone_cerveau'), 'plantes');
  assert.equal(fr['block.citrouille_lanterne'], 'Citrouille-lanterne');
});

test('chaque plante en croix a sa propre image (pas le dessin par défaut)', () => {
  const plain = Buffer.from(spritePixels(BLOCK_BY_KEY.cristal_amethyste)).toString('base64');
  const seen = new Map();
  for (const k of NEW) {
    const n = BLOCK_BY_KEY[k];
    if (BLOCK_DEFS[n].model !== 'cross') continue;
    const px = spritePixels(n);
    let opaque = 0;
    for (let i = 3; i < px.length; i += 4) opaque += px[i] > 0;
    assert.ok(opaque > 12, `image vide pour ${k}`);
    const sig = Buffer.from(px).toString('base64');
    assert.notEqual(sig, plain, k);
    seen.set(k, sig);
  }
});

test('plantes pendantes, concrétions et cristaux tiennent à leur support', () => {
  const w = tinyWorld();
  w.setBlock(0, 10, 0, BLOCK.PIERRE);
  assert.ok(canSurvive(w, BLOCK_BY_KEY.lianes_pleureuses, 0, 9, 0));
  assert.ok(!canSurvive(w, BLOCK_BY_KEY.lianes_pleureuses, 0, 11, 0));
  const down = withState(BLOCK_BY_KEY.pointe_concretion, { sens: 'bas' });
  assert.ok(canSurvive(w, down, 0, 9, 0));
  assert.ok(!canSurvive(w, withState(down, { sens: 'haut' }), 0, 9, 0));
  const placed = placementFor({ world: w, num: BLOCK_BY_KEY.pointe_concretion, x: 0, y: 9, z: 0, face: { x: 0, y: -1, z: 0 }, yaw: 0 });
  assert.equal(BLOCK_DEFS[placed[0].num].state.sens, 'bas');
  assert.ok(canSurvive(w, BLOCK_BY_KEY.grand_cristal_amethyste, 0, 11, 0));
});

test('druse d\'améthyste : un petit cristal naît puis grandit jusqu\'au cristal', () => {
  const w = tinyWorld();
  w.setBlock(0, 0, 0, BLOCK_BY_KEY.druse_amethyste);
  const tick = () => randomTick({ world: w, x: 0, y: 0, z: 0, num: w.getBlock(0, 0, 0), rng: () => 0 });
  for (const stage of AMETHYST_STAGES) { tick(); assert.equal(BLOCK_DEFS[w.getBlock(0, 1, 0)].key, stage); }
  tick();
  assert.equal(BLOCK_DEFS[w.getBlock(0, 1, 0)].key, 'cristal_amethyste');
});

test('cisailles sur une citrouille : citrouille sculptée et graines ; la lanterne éclaire', () => {
  const w = tinyWorld();
  w.setBlock(0, 0, 0, BLOCK_BY_KEY.citrouille);
  const drops = [];
  const player = { yaw: 0, selected: 0, heldItem: { key: 'cisailles' }, selectedStack: { id: 'cisailles', count: 1 }, spawnDrop: (x, y, z, s) => drops.push(s) };
  assert.ok(useBlock({ world: w, player, x: 0, y: 0, z: 0, num: w.getBlock(0, 0, 0) }));
  const d = BLOCK_DEFS[w.getBlock(0, 0, 0)];
  assert.equal(d.key, 'citrouille_sculptee');
  assert.equal(d.state.facing, 's');
  assert.deepEqual(drops, [{ id: 'graines_citrouille', count: 4 }]);
  assert.ok(d.fullCube, 'toujours un cube plein');
  assert.equal(BLOCK_DEFS[BLOCK_BY_KEY.citrouille_lanterne].light, 15);
});

test('cornichons de mer : jusqu\'à 4, et plus ils sont nombreux, plus ils éclairent', () => {
  const lights = [1, 2, 3, 4].map((count) => BLOCK_DEFS[withState(BLOCK_BY_KEY.cornichon_mer, { count })].light);
  assert.deepEqual(lights, [6, 9, 12, 15]);
  assert.equal(modelBoxes(BLOCK_DEFS[withState(BLOCK_BY_KEY.cornichon_mer, { count: 3 })]).filter((b) => b[6] === 'tip').length, 3);
  assert.deepEqual(collisionBoxes(BLOCK_BY_KEY.neige_poudreuse), [], 'on s\'enfonce dans la neige poudreuse');
});

test('génération : gorgones, herbes aquatiques et écholithe apparaissent dans le monde', () => {
  const gen = createGenerator('surface', 12345);
  const found = new Set();
  const data = new Uint16Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
  for (let i = 0; i < 400; i++) {
    data.fill(0);
    gen.fillChunk((i % 20 - 10) * 31, (Math.floor(i / 20) - 10) * 31, data);
    for (const n of new Set(data)) found.add(BLOCK_DEFS[n].key);
  }
  for (const k of ['herbe_aquatique', 'bloc_echolithe', 'pointe_concretion', 'herbe_courte_seche']) assert.ok(found.has(k), k);
});
