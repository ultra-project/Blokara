// Coffres en 3D (modèle 'chest' : caisse, couvercle, moraillon), ouverture animée vue de l'extérieur
// (render/chestAnimations.js) et fouille du joueur (player/PlayerView.js). Sans navigateur : la logique
// tourne sans maillage (scene = null).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BLOCK, BLOCK_DEFS, withState } from '../src/world/blocks.js';
import { modelBoxes, buildChunkMesh, PAD, paddedIndex, setChestOpenMeshing, chestStyle, CHEST_ROLE } from '../src/world/mesher.js';
import { CHUNK_HEIGHT } from '../src/world/constants.js';
import { collisionBoxes, placementFor } from '../src/world/behaviors.js';
import {
  ChestAnimations, animatedContainer, splitChest, splitBarrel, roleOf, OPEN_ANGLE, HINGE_STOP, barrelFrame,
} from '../src/render/chestAnimations.js';
import { rummageGrab, isRummaged } from '../src/player/PlayerView.js';
import { chestPixel } from '../src/items/icons.js';

const CHESTS = ['coffre', 'coffre_piege', 'malle_voyage', 'coffre_cuivre', 'coffre_cuivre_patine_cire', 'coffre_elise'];

function meshOne(num, open) {
  const padded = new Uint16Array(PAD * PAD * CHUNK_HEIGHT);
  padded[paddedIndex(0, 0, 0)] = num;
  setChestOpenMeshing(open);
  try { return buildChunkMesh(padded, 0, 0, null).solid; } finally { setChestOpenMeshing(false); }
}

test('les coffres ne sont plus des blocs pleins : caisse de 14 × 14, couvercle, moraillon en façade', () => {
  for (const key of CHESTS) {
    const def = BLOCK_DEFS[BLOCK[key.toUpperCase()]];
    assert.equal(def.model, 'chest', key);
    assert.equal(def.fullCube, false, key);
    assert.equal(def.lightOpacity, 0, key); // la lumière passe autour
    const boxes = modelBoxes(def);
    assert.deepEqual(boxes.map((b) => b[6]), ['cbody', 'clid', 'clatch']);
    const [body, lid] = boxes;
    assert.deepEqual(body.slice(0, 6).map((v) => v * 16), [1, 0, 1, 15, 10, 15]);
    assert.deepEqual(lid.slice(0, 6).map((v) => v * 16), [1, 10, 1, 15, 14, 15]);
    assert.deepEqual(collisionBoxes(def.num).map((b) => b.map((v) => v * 16)), [[1, 0, 1, 15, 14, 15]]);
  }
  // Le moraillon est sur la façade : au nord pour facing = n, au sud pour facing = s.
  const n = modelBoxes(BLOCK_DEFS[withState(BLOCK.COFFRE, { facing: 'n' })])[2];
  const s = modelBoxes(BLOCK_DEFS[withState(BLOCK.COFFRE, { facing: 's' })])[2];
  assert.ok(n[5] <= 1 / 16 && s[2] >= 15 / 16);
});

test('un coffre posé a sa façade tournée vers le joueur', () => {
  // Joueur qui regarde le nord (yaw 0) : la façade regarde le sud.
  const [p] = placementFor({ num: BLOCK.COFFRE, x: 0, y: 0, z: 0, yaw: 0, world: { getBlock: () => 0 } });
  assert.equal(BLOCK_DEFS[p.num].state.facing, 's');
  const [q] = placementFor({ num: BLOCK.COFFRE_PIEGE, x: 0, y: 0, z: 0, yaw: Math.PI / 2, world: { getBlock: () => 0 } });
  assert.equal(BLOCK_DEFS[q.num].state.facing, 'e');
  // Anciennes sauvegardes : « coffre » sans orientation reste un coffre (état par défaut).
  assert.equal(BLOCK_DEFS[BLOCK.COFFRE].key, 'coffre');
});

test('styles de coffre et rôles des faces envoyés au shader', () => {
  assert.equal(chestStyle('coffre'), 0);
  assert.equal(chestStyle('coffre_piege'), 1);
  assert.equal(chestStyle('malle_voyage'), 2);
  assert.equal(chestStyle('coffre_cuivre_vert_de_gris_cire'), 3);
  assert.equal(chestStyle('coffre_elise'), 4);
  const solid = meshOne(withState(BLOCK.COFFRE, { facing: 'n' }), false);
  const roles = new Set();
  for (let v = 0; v < solid.pos.length / 3; v++) roles.add(roleOf(solid.info[v * 3]));
  // Fermé : caisse, façade, couvercle, façade du couvercle, moraillon ; pas d'intérieur.
  assert.deepEqual([...roles].sort(), [0, 1, 2, 3, 4]);
  // La façade (rôle 1) est bien au nord : normale −Z.
  for (let v = 0; v < solid.pos.length / 3; v++) {
    if (roleOf(solid.info[v * 3]) === CHEST_ROLE.front) assert.equal(solid.nor[v * 3 + 2], -1);
  }
});

test('le maillage ouvert se découpe en caisse creuse et couvercle', () => {
  const num = withState(BLOCK.MALLE_VOYAGE, { facing: 'e' });
  const { body, lid } = splitChest(meshOne(num, true));
  assert.ok(body.idx.length > 0 && lid.idx.length > 0);
  const ys = (b) => b.pos.filter((_, i) => i % 3 === 1);
  // Le couvercle est au-dessus de la fente, la caisse en dessous (moraillon compris dans le couvercle).
  assert.ok(Math.min(...ys(lid)) >= 7 / 16 - 1e-6);
  assert.ok(Math.max(...ys(body)) <= 10 / 16 + 1e-6);
  // Intérieur visible : des faces de rôle « intérieur » dans la caisse (parois, fond).
  const inside = body.info.filter((_, i) => i % 3 === 0).map(roleOf).filter((r) => r === CHEST_ROLE.inside);
  assert.ok(inside.length >= 5 * 4);
});

test('tonneau : couvercle sur la face avant, fût creux, charnière dans le plan avant', () => {
  const num = withState(BLOCK.TONNEAU, { facing: 'up' });
  const { body, lid, hinge, axis, normal } = splitBarrel(meshOne(num, false), 'up', [1, 0, 0]);
  assert.deepEqual(normal, [0, 1, 0]);
  assert.ok(Math.abs(hinge[1] - 1) < 1e-6);
  assert.equal(axis[1], 0);
  assert.ok(lid.idx.length >= 6 * 6 && body.idx.length > 6 * 5);
  // Couché vers l'est : il s'ouvre comme une porte, autour d'un axe vertical.
  const f = barrelFrame('e');
  assert.deepEqual(f.u.map(Math.abs), [0, 1, 0]);
});

function fakeWorld(map) {
  const hidden = new Set();
  return {
    hidden,
    getBlock: (x, y, z) => map.get(`${x},${y},${z}`) ?? 0,
    setHidden: (x, y, z, h) => { if (h) hidden.add(`${x},${y},${z}`); else hidden.delete(`${x},${y},${z}`); return null; },
  };
}

test('le couvercle se soulève, rebondit en butée, puis claque en se refermant', () => {
  const num = withState(BLOCK.COFFRE, { facing: 's' });
  const world = fakeWorld(new Map([['3,64,5', num]]));
  const emitted = [];
  const anims = new ChestAnimations({ world, events: { emit: (n, e) => emitted.push([n, e]) } });
  const be = { slots: [{ id: 'diamant', count: 3 }, null, null] };
  const c = anims.open({ x: 3, y: 64, z: 5, num, be });
  assert.ok(c);
  assert.ok(world.hidden.has('3,64,5'));
  let max = 0;
  for (let i = 0; i < 90; i++) { anims.update(1 / 60); max = Math.max(max, c.angle); }
  assert.ok(max > OPEN_ANGLE && max <= HINGE_STOP + 1e-9, `dépassement en butée (${max})`);
  assert.ok(Math.abs(c.angle - OPEN_ANGLE) < 0.15, `ouvert (${c.angle})`);
  assert.equal(emitted[0][0], 'chest:open');
  assert.ok(c.glow > 0.2);
  // Un objet pris : le couvercle tressaute.
  const before = c.vel;
  anims.rummage({ taking: true });
  assert.ok(c.vel > before);
  anims.close();
  for (let i = 0; i < 240 && anims.count; i++) anims.update(1 / 60);
  assert.equal(anims.count, 0);
  assert.ok(emitted.some(([n, e]) => n === 'chest:slam' && e.force > 1));
  assert.equal(world.hidden.size, 0);
});

test('seuls les coffres et le tonneau s\'animent ; un coffre cassé arrête l\'animation', () => {
  assert.equal(animatedContainer(BLOCK.COFFRE), 'chest');
  assert.equal(animatedContainer(BLOCK.TONNEAU), 'barrel');
  assert.equal(animatedContainer(BLOCK.FOURNEAU), null);
  assert.ok(isRummaged(BLOCK.COFFRE_ELISE) && !isRummaged(BLOCK.FOURNEAU));
  const map = new Map([['0,64,0', BLOCK.COFFRE_PIEGE]]);
  const world = fakeWorld(map);
  const anims = new ChestAnimations({ world });
  anims.open({ x: 0, y: 64, z: 0, num: BLOCK.COFFRE_PIEGE });
  // Le coffre piégé s'alimente en s'ouvrant : même bloc, autre état, l'animation continue.
  map.set('0,64,0', withState(BLOCK.COFFRE_PIEGE, { powered: true }));
  anims.update(0.05);
  assert.equal(anims.count, 1);
  map.set('0,64,0', 0);
  anims.update(0.05);
  assert.equal(anims.count, 0);
  assert.equal(world.hidden.size, 0);
  assert.equal(anims.open({ x: 1, y: 64, z: 0, num: BLOCK.FOURNEAU }), null);
});

test('geste de fouille : la main plonge vite puis ressort', () => {
  assert.equal(rummageGrab(1), 0);
  assert.equal(rummageGrab(0), 0);
  assert.ok(Math.abs(rummageGrab(0.75) - 1) < 1e-9);
  assert.ok(rummageGrab(0.9) > 0 && rummageGrab(0.3) > 0);
});

test('icône : moraillon, coins en fer, rivets de cuivre, gravures lumineuses', () => {
  const wood = [0.6, 0.42, 0.17];
  assert.deepEqual(chestPixel(0, 4, 2, 8, 10, wood).map((v) => Math.round(v * 100)), [44, 44, 48]); // fer clair en haut
  const lockHole = chestPixel(0, 1, 2, 7, 5, wood);
  assert.ok(lockHole.every((v) => v < 0.1));
  const rune = chestPixel(4, 0, 2, 2, 4, [0.12, 0.23, 0.24]);
  assert.deepEqual(rune, [0.32, 0.98, 0.86]);
});

test('tonneau : fonds dans l\'axe du tonneau (bonde devant), douelles le long de l\'axe', () => {
  const variantOf = (solid, nx, ny, nz) => {
    for (let v = 0; v < solid.pos.length / 3; v += 4) {
      if (solid.nor[v * 3] === nx && solid.nor[v * 3 + 1] === ny && solid.nor[v * 3 + 2] === nz) return Math.floor(solid.info[v * 3] / 64 + 1e-4);
    }
    return null;
  };
  const up = meshOne(withState(BLOCK.TONNEAU, { facing: 'up' }), false);
  assert.equal(variantOf(up, 0, 1, 0), 8);  // fond avant, avec la bonde
  assert.equal(variantOf(up, 0, -1, 0), 6); // fond arrière
  assert.equal(variantOf(up, 1, 0, 0), 6);  // douelles verticales
  const east = meshOne(withState(BLOCK.TONNEAU, { facing: 'e' }), false);
  assert.equal(variantOf(east, 1, 0, 0), 8);
  assert.equal(variantOf(east, 0, 0, 1), 7); // douelles couchées dans le sens de l'axe
  assert.equal(variantOf(east, 0, 1, 0), 7);
  const north = meshOne(withState(BLOCK.TONNEAU, { facing: 'n' }), false);
  assert.equal(variantOf(north, 0, 0, -1), 8);
  assert.equal(variantOf(north, 1, 0, 0), 7);
  assert.equal(variantOf(north, 0, 1, 0), 6);
});

// --- Grands coffres ----------------------------------------------------------------------------------------
import { chestPartner } from '../src/world/mesher.js';
import { neighborChanged } from '../src/world/behaviors.js';
import { doubleChest } from '../src/player/Player.js';

function blockWorld(blocks = {}) {
  return {
    blocks,
    getBlock(x, y, z) { return this.blocks[`${x},${y},${z}`] ?? 0; },
    setBlock(x, y, z, n) { this.blocks[`${x},${y},${z}`] = n; return true; },
  };
}

test('deux coffres côte à côte, même façade, forment un grand coffre', () => {
  // Façade au sud (joueur qui regarde le nord) : la moitié « right » est à gauche du joueur (−x).
  const single = withState(BLOCK.COFFRE, { facing: 's' });
  const world = blockWorld({ '1,0,0': single });
  const writes = placementFor({ num: BLOCK.COFFRE, x: 0, y: 0, z: 0, yaw: 0, world });
  assert.equal(writes.length, 2);
  const [mine, other] = writes;
  assert.equal(BLOCK_DEFS[mine.num].state.type, 'right');
  assert.equal(BLOCK_DEFS[other.num].state.type, 'left');
  assert.ok(other.restate);
  assert.deepEqual([other.x, other.z], [1, 0]);
  // Chaque moitié pointe vers l'autre.
  assert.deepEqual(chestPartner(BLOCK_DEFS[mine.num]), [1, 0]);
  assert.deepEqual(chestPartner(BLOCK_DEFS[other.num]), [-1, 0]);
  // Moitiés : caisse et couvercle prolongés jusqu'au joint, sans paroi au milieu.
  const [body] = modelBoxes(BLOCK_DEFS[mine.num]);
  assert.ok(body[3] === 1 || body[0] === 0, 'la caisse touche le bord du bloc côté jumelle');
});

test('pas de grand coffre : coffre d\'Élise, autre bloc, autre façade, accroupi, déjà jumelé', () => {
  const cases = [
    [BLOCK.COFFRE_ELISE, withState(BLOCK.COFFRE_ELISE, { facing: 's' }), {}],
    [BLOCK.COFFRE, withState(BLOCK.COFFRE_PIEGE, { facing: 's' }), {}],
    [BLOCK.COFFRE, withState(BLOCK.COFFRE, { facing: 'n' }), {}],
    [BLOCK.COFFRE, withState(BLOCK.COFFRE, { facing: 's' }), { player: { sneaking: true } }],
    [BLOCK.COFFRE, withState(BLOCK.COFFRE, { facing: 's', type: 'left' }), {}],
  ];
  for (const [num, neighbor, extra] of cases) {
    const world = blockWorld({ '1,0,0': neighbor, '-1,0,0': neighbor });
    const writes = placementFor({ num, x: 0, y: 0, z: 0, yaw: 0, world, ...extra });
    assert.equal(writes.length, 1, BLOCK_DEFS[neighbor].name);
    assert.equal(BLOCK_DEFS[writes[0].num].state.type ?? 'single', 'single');
  }
  assert.equal(BLOCK_DEFS[BLOCK.COFFRE_ELISE].base.states.type, undefined);
  // Les coffres en cuivre et la malle se jumellent aussi.
  for (const key of ['COFFRE_CUIVRE', 'COFFRE_CUIVRE_PATINE_CIRE', 'MALLE_VOYAGE', 'COFFRE_PIEGE']) {
    const world = blockWorld({ '1,0,0': withState(BLOCK[key], { facing: 's' }) });
    assert.equal(placementFor({ num: BLOCK[key], x: 0, y: 0, z: 0, yaw: 0, world }).length, 2, key);
  }
});

test('une moitié dont la jumelle disparaît redevient un coffre seul', () => {
  const left = withState(BLOCK.COFFRE, { facing: 's', type: 'left' });
  const right = withState(BLOCK.COFFRE, { facing: 's', type: 'right' });
  const world = blockWorld({ '0,0,0': right, '1,0,0': left });
  neighborChanged({ world, x: 0, y: 0, z: 0, num: right });
  assert.equal(world.getBlock(0, 0, 0), right); // jumelle toujours là
  world.blocks['1,0,0'] = 0;
  neighborChanged({ world, x: 0, y: 0, z: 0, num: right });
  assert.equal(BLOCK_DEFS[world.getBlock(0, 0, 0)].state.type, 'single');
});

test('grand coffre : 54 cases qui écrivent dans les deux moitiés', () => {
  const a = { slots: new Array(27).fill(null) }, b = { slots: new Array(27).fill(null) };
  const be = doubleChest([{ be: a }, { be: b }], 'coffre');
  assert.equal(be.slots.length, 54);
  assert.ok(be.double);
  be.slots[3] = { id: 'pomme', count: 2 };
  be.slots[30] = { id: 'pain', count: 1 };
  assert.equal(a.slots[3].id, 'pomme');
  assert.equal(b.slots[3].id, 'pain');
  assert.equal(be.slots.map((s) => s?.id ?? null).filter(Boolean).length, 2);
  assert.ok(JSON.stringify(be.slots).includes('pain'));
});

test('le shader reçoit le côté de la jumelle (joint) en plus du style et du rôle', () => {
  const right = withState(BLOCK.COFFRE_PIEGE, { facing: 's', type: 'right' });
  const mesh = meshOne(right, false);
  const vars = new Set();
  for (let i = 0; i < mesh.info.length; i += 3) vars.add(Math.floor(mesh.info[i] / 64));
  const joins = [...vars].map((v) => Math.floor(v / 40));
  assert.ok(joins.every((j) => j === 1), `joint +x attendu : ${joins}`);
  assert.ok([...vars].every((v) => Math.floor((v % 40) / 8) === 1), 'style piégé conservé');
});
