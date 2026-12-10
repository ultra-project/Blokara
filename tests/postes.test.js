// Postes de travail en 3D (stationModels.js) et leurs animations (render/stationAnimations.js).
import { stationOf } from '../src/gameplay/stations.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, withState, blockFromStateKey } from '../src/world/blocks.js';
import { modelBoxes, buildChunkMesh, PAD, paddedIndex } from '../src/world/mesher.js';
import { CHUNK_HEIGHT } from '../src/world/constants.js';
import { collisionBoxes, placementFor, useBlock } from '../src/world/behaviors.js';
import { STATION_MODELS, STATION_VARIANT } from '../src/world/stationModels.js';
import { StationAnimations, stationFrame, splitStation, heatColor, FORGE, bellAngle } from '../src/render/stationAnimations.js';
import { stationPixel } from '../src/items/icons.js';
import { events } from '../src/events.js';

const KEYS = { table_forge: 'smithing', table_cartographie: 'cartography', table_archerie: 'fletching', metier_a_tisser: 'loom' };
const num = (k, f = 'n') => withState(BLOCK[k.toUpperCase()], { facing: f });
const mesh = (n) => { const p = new Uint16Array(PAD * PAD * CHUNK_HEIGHT); p[paddedIndex(0, 0, 0)] = n; return buildChunkMesh(p, 0, 0, null).solid; };

test('les postes ne sont plus des blocs pleins : modèle orienté, boîtes dans le bloc, variante par pièce', () => {
  for (const [key, model] of Object.entries(KEYS)) {
    const def = BLOCK_DEFS[num(key)];
    assert.equal(def.model, model, key);
    assert.equal(def.fullCube, false, key);
    assert.equal(BLOCK_DEFS[blockFromStateKey(key)].key, key, 'anciennes sauvegardes');
    for (const f of ['n', 'e', 's', 'w']) {
      for (const b of modelBoxes(BLOCK_DEFS[num(key, f)])) for (let i = 0; i < 6; i++) assert.ok(b[i] >= -1e-9 && b[i] <= 1 + 1e-9, `${key} ${f} ${b[6]}`);
      const m = mesh(num(key, f));
      const kind = STATION_MODELS[model].kind;
      for (let i = 0; i < m.info.length; i += 3) {
        const v = Math.floor(m.info[i] / 64);
        assert.ok(v >= STATION_VARIANT + 16 * kind && v < STATION_VARIANT + 16 * (kind + 1), `${key} variante ${v}`);
      }
    }
    const [p] = placementFor({ num: BLOCK[key.toUpperCase()], x: 0, y: 0, z: 0, yaw: 0, world: { getBlock: () => 0 } });
    assert.equal(BLOCK_DEFS[p.num].state.facing, 's', `${key} tourné vers le joueur`);
    assert.equal(collisionBoxes(p.num).length, 1);
  }
});

test('clic droit sur cartographie, archerie : le poste s\'anime (le métier à tisser a son écran)', () => {
  const seen = [];
  const off = events.on('station:play', (e) => seen.push(e.num));
  for (const key of ['table_cartographie', 'table_archerie']) assert.equal(useBlock({ x: 0, y: 0, z: 0, num: num(key), world: {} }), true);
  off();
  assert.equal(seen.length, 2);
  assert.equal(stationOf(num('metier_a_tisser')), 'metier_a_tisser');
});

function stationWorld(n) {
  const hidden = new Set();
  return { hidden, getBlock: (x, y, z) => (x === 0 && y === 0 && z === 0 ? n : 0), setHidden: (x, y, z, h) => { if (h) hidden.add(`${x},${y},${z}`); else hidden.delete(`${x},${y},${z}`); return null; } };
}

test('forge : la pièce forgée se joue à la fermeture, quatre coups, trempe, la case réapparaît', () => {
  const n = num('table_forge', 'e');
  const world = stationWorld(n);
  const got = [];
  const a = new StationAnimations({ world, events: { emit: (k, e) => got.push(k) } });
  a.forge({ kind: 'table_forge', id: 'epee_equitine', x: 0, y: 0, z: 0 });
  assert.equal(a.closed({ x: 5, y: 0, z: 0 }), null);
  const r = a.closed({ x: 0, y: 0, z: 0 });
  assert.ok(r);
  assert.deepEqual(r.made, ['epee_equitine']);
  for (let t = 0; t < FORGE.end + 0.5; t += 1 / 60) a.update(1 / 60);
  assert.equal(got.filter((k) => k === 'forge:hit').length, 4);
  assert.ok(got.includes('forge:quench') && got.includes('forge:dunk'));
  assert.equal(a.count, 0);
  assert.equal(world.hidden.size, 0);
  // Chaleur : du blanc-jaune au violet de l'équitine.
  assert.ok(heatColor(1)[2] > 0.5 && heatColor(0)[2] > heatColor(0)[0]);
});

test('chaque animation va au bout, sans laisser de case masquée', () => {
  for (const key of ['table_cartographie', 'table_archerie', 'metier_a_tisser']) {
    for (const f of ['n', 'e', 's', 'w']) {
      const n = num(key, f);
      const world = stationWorld(n);
      const a = new StationAnimations({ world });
      assert.ok(a.play({ x: 0, y: 0, z: 0, num: n }), key);
      assert.ok(world.hidden.has('0,0,0'));
      for (let t = 0; t < 3; t += 1 / 30) a.update(1 / 30);
      assert.equal(a.count, 0, `${key} ${f}`);
      assert.equal(world.hidden.size, 0);
    }
  }
});

test('repères : la navette reste entre les montants, le marteau bascule sur son manche, pièces découpées', () => {
  for (const f of ['n', 'e', 's', 'w']) {
    const loom = BLOCK_DEFS[num('metier_a_tisser', f)];
    const F = stationFrame(loom);
    assert.ok(F.shuttleRange[0] < 0 && F.shuttleRange[1] > 0, f);
    const parts = splitStation(mesh(loom.num), loom, { shuttle: ['lshuttle'], beater: ['lbeater'] });
    assert.ok(parts.shuttle.idx.length >= 6 * 4 && parts[''].idx.length > parts.shuttle.idx.length);
    const forge = BLOCK_DEFS[num('table_forge', f)];
    const H = stationFrame(forge);
    const d = [H.head[0] - H.pivots.hammer[0], H.head[2] - H.pivots.hammer[2]];
    assert.ok(H.axes.hammer[2] * d[0] - H.axes.hammer[0] * d[1] > 0, `marteau ${f}`);
  }
});

test('icônes : les fils de chaîne du métier sont ajourés', () => {
  assert.equal(stationPixel(3, 3, 2, 5, 9), null);
  assert.ok(stationPixel(3, 3, 2, 4, 9));
  assert.ok(stationPixel(0, 1, 0, 1, 3));
});

// --- Lot 2 : enclumes, meule, tailleur de pierre ---------------------------------------------------------

const KEYS2 = { enclume: 'anvil', enclume_ebrechee: 'anvil', enclume_endommagee: 'anvil', meule: 'grindstone', tailleur_pierre: 'stonecutter' };

test('enclumes, meule, tailleur : modèles 3D orientés, l\'usure de l\'enclume change sa texture', () => {
  const variants = {};
  for (const [key, model] of Object.entries(KEYS2)) {
    const def = BLOCK_DEFS[num(key)];
    assert.equal(def.model, model, key);
    for (const f of ['n', 'e', 's', 'w']) {
      for (const b of modelBoxes(BLOCK_DEFS[num(key, f)])) for (let i = 0; i < 6; i++) assert.ok(b[i] >= -1e-9 && b[i] <= 1 + 1e-9, `${key} ${f} ${b[6]}`);
      const m = mesh(num(key, f));
      const kind = STATION_MODELS[model].kind;
      const vs = new Set();
      for (let i = 0; i < m.info.length; i += 3) {
        const v = Math.floor(m.info[i] / 64);
        assert.ok(v >= STATION_VARIANT + 16 * kind && v < STATION_VARIANT + 16 * (kind + 1), `${key} variante ${v}`);
        vs.add(v);
      }
      if (f === 'n') variants[key] = [...vs].sort().join();
    }
  }
  assert.notEqual(variants.enclume, variants.enclume_ebrechee);
  assert.notEqual(variants.enclume_ebrechee, variants.enclume_endommagee);
});

test('enclume, meule, tailleur : l\'objet pris se joue à la fermeture et chaque animation va au bout', () => {
  for (const [key, ev] of [['enclume', 'anvil:clang'], ['enclume_endommagee', 'anvil:clang'], ['meule', 'grind:runes'], ['tailleur_pierre', 'saw:cut']]) {
    for (const f of ['n', 'e', 's', 'w']) {
      const n = num(key, f);
      const world = stationWorld(n);
      const got = [];
      const a = new StationAnimations({ world, events: { emit: (k) => got.push(k) } });
      a.forge({ kind: key, id: 'epee_fer', x: 0, y: 0, z: 0 });
      const r = a.closed({ x: 0, y: 0, z: 0 });
      assert.ok(r, `${key} ${f}`);
      assert.ok(world.hidden.has('0,0,0'));
      for (let t = 0; t < 3.5; t += 1 / 30) a.update(1 / 30);
      assert.ok(got.includes(ev), `${key} ${ev}`);
      if (key.startsWith('enclume')) assert.equal(got.filter((k) => k === 'anvil:clang').length, 3);
      assert.equal(a.count, 0, `${key} ${f}`);
      assert.equal(world.hidden.size, 0);
    }
  }
});

test('repères : la roue et la lame tournent sur leur axe, seules leurs faces tournent', () => {
  for (const f of ['n', 'e', 's', 'w']) {
    const g = BLOCK_DEFS[num('meule', f)];
    const G = stationFrame(g);
    // Le bord avant de la roue descend (étincelles vers le bas et l'avant).
    const a = G.axes.wheel, fr = G.front;
    assert.ok(a[2] * fr[0] - a[0] * fr[2] < 0, `meule ${f}`);
    const s = BLOCK_DEFS[num('tailleur_pierre', f)];
    const S = stationFrame(s);
    const parts = splitStation(mesh(s.num), s, { blade: ['sblade'] });
    for (let i = 0; i < parts.blade.pos.length; i += 3) assert.ok(parts.blade.pos[i + 1] >= 3 / 16 - 1e-6, 'la table ne tourne pas avec la lame');
    assert.ok(Math.abs(S.axes.blade[0]) + Math.abs(S.axes.blade[2]) === 1);
    const anvil = BLOCK_DEFS[num('enclume', f)];
    const A = stationFrame(anvil);
    assert.ok(A.face[1] > 0.9 && A.hammerNum !== undefined);
  }
});

test('enclume brisée : elle éclate en morceaux qui retombent, puis tout disparaît', () => {
  const n = num('enclume_endommagee', 'w');
  const got = [];
  const a = new StationAnimations({ world: { getBlock: () => 0 }, events: { emit: (k) => got.push(k) } });
  assert.ok(a.shatter({ x: 0, y: 0, z: 0, num: n }));
  assert.equal(a.shatter({ x: 0, y: 0, z: 0, num: num('meule') }), null);
  for (let t = 0; t < 2; t += 1 / 30) a.update(1 / 30);
  assert.ok(got.includes('anvil:shatter'));
  assert.equal(a.count, 0);
});

test('icônes : enclume, meule, tailleur', () => {
  for (const k of [4, 5, 6]) for (let role = 0; role < 7; role++) assert.ok(stationPixel(k, role, 0, 7, 7), `${k}/${role}`);
});

// --- Lot 3 : alambic, composteur ---------------------------------------------------------------------

test('alambic et composteur en 3D : variantes de leur sorte, le compost monte avec le niveau', () => {
  for (const [n, model] of [[num('alambic', 'e'), 'alembic'], [withState(BLOCK.COMPOSTEUR, { level: 3 }), 'composter']]) {
    const def = BLOCK_DEFS[n];
    assert.equal(def.model, model);
    const kind = STATION_MODELS[model].kind;
    const m = mesh(n);
    for (let i = 0; i < m.info.length; i += 3) {
      const v = Math.floor(m.info[i] / 64);
      assert.ok(v >= STATION_VARIANT + 16 * kind && v < STATION_VARIANT + 16 * (kind + 1), `${model} variante ${v}`);
    }
  }
  const top = (lv) => Math.max(0, ...modelBoxes(BLOCK_DEFS[withState(BLOCK.COMPOSTEUR, { level: lv })]).filter((b) => b[6] === 'cfill' || b[6] === 'cready').map((b) => b[4]));
  assert.equal(top(0), 0);
  assert.ok(top(2) < top(5) && top(5) < top(8));
  assert.ok(modelBoxes(BLOCK_DEFS[withState(BLOCK.COMPOSTEUR, { level: 8 })]).some((b) => b[6] === 'cready'));
  assert.deepEqual(collisionBoxes(BLOCK.COMPOSTEUR), [[0, 0, 0, 1, 1, 1]]);
});

test('alambic : la potion prête lance l\'animation (chapiteau, goutte, fioles), puis la case réapparaît', () => {
  for (const f of ['n', 'e', 's', 'w']) {
    const n = num('alambic', f);
    const world = stationWorld(n);
    const got = [];
    const a = new StationAnimations({ world, events: { emit: (k) => got.push(k) } });
    assert.ok(a.brewed({ x: 0, y: 0, z: 0 }));
    assert.ok(world.hidden.has('0,0,0'));
    for (let t = 0; t < 3; t += 1 / 30) a.update(1 / 30);
    for (const k of ['brew:pop', 'brew:drip', 'brew:sparkle']) assert.ok(got.includes(k), `${f} ${k}`);
    assert.equal(a.count, 0);
    assert.equal(world.hidden.size, 0);
    const F = stationFrame(BLOCK_DEFS[n]);
    assert.equal(F.vials.length, 3);
    assert.ok(F.neck.every((p) => p.every((v) => v >= 0 && v <= 1)));
  }
});

test('composteur : l\'objet jeté tombe dans le bac, le compost mûr scintille', () => {
  const n = withState(BLOCK.COMPOSTEUR, { level: 8 });
  const got = [];
  const a = new StationAnimations({ world: { getBlock: () => n }, events: { emit: (k) => got.push(k) } });
  assert.ok(a.toss({ id: 'pomme', x: 0, y: 0, z: 0, compost: 'full' }));
  for (let t = 0; t < 1.2; t += 1 / 30) a.update(1 / 30);
  assert.ok(got.includes('compost:fill') && got.includes('compost:ready'));
  assert.equal(a.count, 0);
  const b = new StationAnimations({ world: { getBlock: () => num('alambic') } });
  assert.equal(b.toss({ id: 'pomme', x: 0, y: 0, z: 0, compost: 'added' }), null);
});

// --- Lot 4 : pupitre, chaudron, cloche, feu de camp ------------------------------------------------------

test('pupitre, chaudron, cloche, feu de camp : pièces texturées dans leur sorte, flammes et liquides gardent leur style', () => {
  const cases = [[withState(BLOCK.PUPITRE, { facing: 'e', livre: true }), 'lectern'], [withState(BLOCK.CHAUDRON, { level: 2 }), 'cauldron'],
    [withState(BLOCK.CLOCHE, { facing: 'w' }), 'bell'], [BLOCK.FEU_DE_CAMP, 'campfire']];
  for (const [n, model] of cases) {
    const def = BLOCK_DEFS[n];
    assert.equal(def.model, model);
    const kind = STATION_MODELS[model].kind;
    const m = mesh(n);
    let inKind = 0, other = 0;
    for (let i = 0; i < m.info.length; i += 3) {
      const v = Math.floor(m.info[i] / 64);
      if (v >= STATION_VARIANT + 16 * kind && v < STATION_VARIANT + 16 * (kind + 1)) inKind++; else other++;
    }
    assert.ok(inKind > 0, model);
    if (model === 'cauldron' || model === 'campfire') assert.ok(other > 0, `${model} : eau ou flammes`);
    else assert.equal(other, 0, model);
  }
  assert.ok(modelBoxes(BLOCK_DEFS[withState(BLOCK.PUPITRE, { livre: true })]).some((b) => b[6] === 'pbook'));
  assert.ok(!modelBoxes(BLOCK_DEFS[withState(BLOCK.PUPITRE, { livre: false })]).some((b) => b[6] === 'pbook'));
  assert.ok(modelBoxes(BLOCK_DEFS[withState(BLOCK.CHAUDRON, { lave: true })]).some((b) => b[6] === 'lava'));
});

test('cloche : chaque coup relance le balancement, la case réapparaît à la fin', () => {
  const n = withState(BLOCK.CLOCHE, { facing: 'n' });
  const world = stationWorld(n);
  const a = new StationAnimations({ world });
  const r = a.play({ x: 0, y: 0, z: 0, num: n });
  for (let t = 0; t < 1; t += 1 / 30) a.update(1 / 30);
  assert.equal(a.play({ x: 0, y: 0, z: 0, num: n }), r);
  assert.equal(r.rings.length, 2);
  assert.ok(Math.abs(bellAngle([0], 0.2)) > 0.3 && Math.abs(bellAngle([0], 3)) < 0.01);
  for (let t = 0; t < 3; t += 1 / 30) a.update(1 / 30);
  assert.equal(a.count, 0);
  assert.equal(world.hidden.size, 0);
});

test('chaudron, feu de camp, pupitre : les gestes déclenchent leurs effets', () => {
  const seen = [];
  const offs = ['cauldron:use', 'campfire:lit', 'campfire:out', 'lectern:book'].map((k) => events.on(k, () => seen.push(k)));
  const w = new Map();
  const world = { getBlock: (x, y, z) => w.get(`${x},${y},${z}`) ?? 0, setBlock: (x, y, z, n) => w.set(`${x},${y},${z}`, n) };
  const player = (id) => ({ selectedStack: id ? { id, count: 1 } : null, heldItem: null, creative: true, selected: 0, inventory: { set() {}, removeFrom() {}, add: () => 0 } });
  w.set('0,0,0', withState(BLOCK.CHAUDRON, { level: 0 }));
  useBlock({ x: 0, y: 0, z: 0, num: world.getBlock(0, 0, 0), world, player: player('seau_eau') });
  w.set('1,0,0', withState(BLOCK.PUPITRE, { livre: false }));
  useBlock({ x: 1, y: 0, z: 0, num: world.getBlock(1, 0, 0), world, player: player('livre') });
  offs.forEach((f) => f());
  assert.ok(seen.includes('cauldron:use') && seen.includes('lectern:book'));
});

// --- Lot 5 : tourne-disque et table d'enchantement ----------------------------------------------------

test('pixelDisc : bandes sans recouvrement, rondes et symétriques', async () => {
  const { pixelDisc } = await import('../src/world/stationModels.js');
  const d = pixelDisc(8, 8, 6, 0, 1, 'p');
  for (let i = 1; i < d.length; i++) assert.equal(d[i][2], d[i - 1][5], 'bandes jointives');
  assert.equal(d[0][2], 2); assert.equal(d[d.length - 1][5], 14);
  for (const b of d) assert.ok(b[0] >= 2 && b[3] <= 14 && Math.abs(8 - b[0] - (b[3] - 8)) < 1e-9);
});

test('tourne-disque : modèle orienté, disque posé ou tapis, plateau et bras animés', () => {
  const k = BLOCK.TOURNE_DISQUE;
  const on = withState(k, { facing: 'e', disque: true }), off = withState(k, { facing: 'e', disque: false });
  assert.equal(BLOCK_DEFS[on].model, 'jukebox');
  assert.equal(BLOCK_DEFS[on].fullCube, false);
  assert.equal(BLOCK_DEFS[blockFromStateKey('tourne_disque[disque=true]')].state.disque, true, 'anciennes sauvegardes');
  assert.ok(modelBoxes(BLOCK_DEFS[on]).some((b) => b[6] === 'jvinyl'));
  assert.ok(!modelBoxes(BLOCK_DEFS[off]).some((b) => b[6] === 'jvinyl'));
  assert.ok(modelBoxes(BLOCK_DEFS[off]).some((b) => b[6] === 'jmat'));
  for (const f of ['n', 'e', 's', 'w']) {
    const def = BLOCK_DEFS[withState(k, { facing: f, disque: true })];
    const F = stationFrame(def);
    // La tête du bras, pivotée, se pose sur les sillons (≈ 4,6 px du centre).
    const pv = F.pivots.arm, rx = F.armTip[0] - pv[0], rz = F.armTip[2] - pv[2], a = F.armAngle;
    const x = pv[0] + rx * Math.cos(a) + rz * Math.sin(a), z = pv[2] - rx * Math.sin(a) + rz * Math.cos(a);
    assert.ok(Math.abs(Math.hypot(x - 0.5, z - 0.5) - 4.6 / 16) < 0.5 / 16, f);
    const parts = splitStation(mesh(def.num), def, { platter: ['jplatter', 'jvinyl', 'jlabel', 'jspindle'], arm: ['jarm', 'jpivot', 'jweight', 'jhead'] });
    assert.ok(parts.platter.idx.length > 0 && parts.arm.idx.length > 0 && parts[''].idx.length > 0, f);
  }
});

test('tourne-disque : la lecture fait tourner le plateau tant que le disque est là', () => {
  const k = withState(BLOCK.TOURNE_DISQUE, { facing: 'n', disque: true });
  let block = k;
  const world = { getBlock: () => block, setHidden: () => null };
  const anims = new StationAnimations({ world });
  const r = anims.play({ x: 0, y: 0, z: 0, num: k, disc: { color: '#f0b860' } });
  assert.ok(r);
  for (let i = 0; i < 300; i++) anims.update(0.05);
  assert.equal(anims.count, 1, 'tourne encore après 15 s');
  assert.ok(r.spin > 20, 'le plateau a pris sa vitesse');
  assert.ok(Math.abs(r.pose.arm.angle - r.frame.armAngle) < 1e-6, 'tête sur le disque');
  block = withState(BLOCK.TOURNE_DISQUE, { facing: 'n', disque: false });
  anims.update(0.05);
  assert.equal(anims.count, 0, 'disque retiré : arrêt');
});

test("table d'enchantement : modèle 3D (velours à 12/16), plus un bloc plein", async () => {
  const { TABLE_TOP } = await import('../src/render/enchantTable.js');
  const def = BLOCK_DEFS[BLOCK.TABLE_ENCHANTEMENT];
  assert.equal(def.model, 'enchanting');
  assert.equal(def.fullCube, false);
  const top = Math.max(...modelBoxes(def).filter((b) => b[6] === 'ecloth').map((b) => b[4]));
  assert.equal(top, TABLE_TOP);
  const kind = STATION_MODELS.enchanting.kind;
  for (let r = 0; r < 5; r++) assert.ok(Array.isArray(stationPixel(kind, r, 2, 5, 6)));
});

// --- Lot 6 : torches, lanternes, conduit --------------------------------------------------------------

test('lanternes : ferronnerie, vitres éclairées et chaîne quand elle pend, toutes dans le bloc', async () => {
  const { lanternBoxes, LIGHT_ROLE } = await import('../src/world/mesher.js');
  for (const key of ['lanterne', 'lanterne_ames', 'lanterne_cuivre', 'lanterne_papier']) {
    for (const hanging of [false, true]) {
      const n = withState(BLOCK[key.toUpperCase()], { hanging });
      const boxes = modelBoxes(BLOCK_DEFS[n]);
      assert.deepEqual(boxes.map((b) => b[6]), lanternBoxes(key, hanging).map((b) => b[6]));
      for (const b of boxes) {
        for (let i = 0; i < 6; i++) assert.ok(b[i] >= 0 && b[i] <= 1, `${key} ${b[6]}`);
        assert.ok(LIGHT_ROLE[b[6]] !== undefined, b[6]);
      }
      const top = Math.max(...boxes.map((b) => b[4]));
      if (hanging) assert.equal(top, 1, `${key} : accrochée au plafond`);
      const m = mesh(n);
      assert.ok(m.idx.length > 0);
    }
  }
});

test('conduit : cage de laiton, coins de nacre et cœur, dessinés par le shader des postes', () => {
  const def = BLOCK_DEFS[BLOCK.CONDUIT];
  const boxes = modelBoxes(def);
  assert.equal(boxes.filter((b) => b[6] === 'ccorner').length, 8);
  assert.equal(boxes.filter((b) => b[6] === 'cedge').length, 12);
  assert.ok(boxes.some((b) => b[6] === 'cheart'));
  const m = mesh(BLOCK.CONDUIT);
  const kind = STATION_MODELS.conduit.kind;
  for (let i = 0; i < m.info.length; i += 3) assert.equal(Math.floor((Math.floor(m.info[i] / 64) - STATION_VARIANT) / 16), kind);
});

// --- Lot 7 : pancartes, cadres, ruche -----------------------------------------------------------------

test('pancartes : la face avant reste là où le texte se pose ; pièces dans le bloc', () => {
  const sign = BLOCK_DEFS[withState(BLOCK.PANCARTE_CHENE, { facing: 'n', mur: false })];
  const wall = BLOCK_DEFS[withState(BLOCK.PANCARTE_CHENE, { facing: 'n', mur: true })];
  const hang = BLOCK_DEFS[withState(BLOCK.PANCARTE_SUSPENDUE_CHENE, { facing: 'n' })];
  const front = (def, name) => Math.min(...modelBoxes(def).filter((b) => b[6] === name).map((b) => b[2]));
  assert.equal(front(sign, 'sboard'), 7.25 / 16);
  assert.equal(front(wall, 'sboard'), 14.5 / 16);
  assert.equal(front(hang, 'shang'), 7.25 / 16);
  for (const def of [sign, wall, hang]) for (const b of modelBoxes(def)) for (let i = 0; i < 6; i++) assert.ok(b[i] >= 0 && b[i] <= 1, `${def.key} ${b[6]}`);
  assert.ok(mesh(hang.num).idx.length > 0);
});

test('cadre : moulure en relief autour du creux où se pose l\'objet', () => {
  const def = BLOCK_DEFS[withState(BLOCK.CADRE, { facing: 'n' })];
  const boxes = modelBoxes(def);
  assert.equal(boxes.filter((b) => b[6] === 'fwood').length, 4);
  // Collé au mur (z = 1), l'objet se pose devant le feutre, dans l'épaisseur de la moulure.
  assert.equal(Math.max(...boxes.map((b) => b[5])), 1);
  const back = boxes.find((b) => b[6] === 'fback');
  const item = 15 / 16 - 0.02; // render/blockDecor.js (frontOf, cadre)
  assert.ok(item < back[2] && item > Math.min(...boxes.map((b) => b[2])));
});

test('ruche : modèle 3D orienté (hausses, toit, plateau d\'envol), plus un cube texturé', () => {
  for (const f of ['n', 'e', 's', 'w']) {
    const def = BLOCK_DEFS[withState(BLOCK.RUCHE, { facing: f })];
    assert.equal(def.model, 'beehive');
    const names = new Set(modelBoxes(def).map((b) => b[6]));
    for (const n of ['hbox', 'hbox2', 'hroof', 'hboard', 'hleg']) assert.ok(names.has(n), `${f} ${n}`);
    assert.ok(mesh(def.num).idx.length > 0);
  }
});
