// Marteau : outil qui casse un carré de 3 × 3 (gameplay/marteau.js), son coup (render/hammerSmash.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { getItem } from '../src/items/items.js';
import { iconMask } from '../src/items/icons.js';
import { findRecipe, canHarvest, breakTime, fuelValue } from '../src/gameplay/crafting.js';
import { applicableEnchants } from '../src/gameplay/enchanting.js';
import { smithingResult } from '../src/gameplay/stations.js';
import { hammerSquare, hammerTargets, hammerTakes, isHammer, faceAxis } from '../src/gameplay/marteau.js';
import { HammerSmashes, bindHammerSmashes, faceFrame, tileGlow, waveShape, RIPPLE, FLASH_TIME } from '../src/render/hammerSmash.js';
import { SWING_KIND } from '../src/player/weaponAnim.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { Player } = await import('../src/player/Player.js');

const TIERS = ['bois', 'pierre', 'cuivre', 'fer', 'or', 'diamant', 'equitine'];
const MATERIAL = { bois: 'planches_chene', pierre: 'pierre_taillee', cuivre: 'lingot_cuivre', fer: 'lingot_fer', or: 'lingot_or', diamant: 'diamant' };

test('un marteau par matériau de pioche, même niveau, plus lent, plus solide', () => {
  for (const t of TIERS) {
    const h = getItem(`marteau_${t}`), p = getItem(`pioche_${t}`);
    assert.ok(h, `marteau_${t}`);
    assert.equal(h.tool.type, 'marteau');
    assert.equal(h.tool.mines, 'pioche');
    assert.equal(h.tool.tier, t);
    assert.equal(h.tool.level, p.tool.level, `${t} : même niveau de récolte que la pioche`);
    assert.ok(h.tool.speed < p.tool.speed, `${t} : plus lent`);
    assert.ok(h.tool.durability > p.tool.durability, `${t} : plus solide`);
    assert.ok(isHammer(h));
    assert.equal(h.icon.shape, 'hammer');
    assert.ok(iconMask(`marteau_${t}`)?.length === 16);
    assert.ok(fr[`item.marteau_${t}`] && en[`item.marteau_${t}`] && fr[`desc.marteau_${t}`]);
  }
  assert.ok(!isHammer(getItem('pioche_fer')));
  assert.equal(SWING_KIND.marteau, 'chop'); // geste lourd, par-dessus l'épaule
});

test('recettes : cinq matériaux en tête, un bâton en manche ; équitine à la table de forge', () => {
  for (const [t, m] of Object.entries(MATERIAL)) {
    const grid = [m, m, m, m, 'baton', m, null, 'baton', null];
    const r = findRecipe(grid, 3, 3);
    assert.equal(r?.id, `marteau_${t}`, t);
  }
  const up = smithingResult([{ id: 'gabarit_equitine', count: 1 }, { id: 'marteau_diamant', count: 1 }, { id: 'eclat_equitine', count: 1 }]);
  assert.equal(up?.stack.id, 'marteau_equitine');
  assert.ok(fuelValue('marteau_bois') > 0);
});

test('il mine comme une pioche : mêmes blocs, même niveau', () => {
  const fer = getItem('marteau_fer'), bois = getItem('marteau_bois');
  assert.ok(canHarvest(BLOCK.PIERRE, bois));
  assert.ok(canHarvest(BLOCK.MINERAI_DIAMANT, fer));
  assert.ok(!canHarvest(BLOCK.MINERAI_DIAMANT, getItem('marteau_pierre')));
  assert.ok(breakTime(BLOCK.PIERRE, fer) < breakTime(BLOCK.PIERRE, null));
  assert.ok(breakTime(BLOCK.PIERRE, fer) > breakTime(BLOCK.PIERRE, getItem('pioche_fer')));
  for (const e of ['efficacite', 'fortune', 'toucher_soie', 'solidite']) assert.ok(applicableEnchants('marteau_fer').includes(e), e);
});

test('carré de 3 × 3 dans le plan de la face visée', () => {
  const at = { x: 10, y: 20, z: 30 };
  const wall = hammerSquare(at, { x: 0, y: 0, z: 1 });
  assert.equal(wall.length, 8);
  assert.ok(wall.every((p) => p.z === 30 && Math.abs(p.x - 10) <= 1 && Math.abs(p.y - 20) <= 1));
  const floor = hammerSquare(at, { x: 0, y: 1, z: 0 });
  assert.ok(floor.every((p) => p.y === 20));
  const side = hammerSquare(at, { x: -1, y: 0, z: 0 });
  assert.ok(side.every((p) => p.x === 10));
  // Du centre vers les coins : les quatre arêtes d'abord.
  assert.deepEqual(wall.map((p) => p.ring), [0, 0, 0, 0, 1, 1, 1, 1]);
  assert.equal(faceAxis({ x: 0, y: 0, z: 0 }), 'y');
});

/** Mur de pierre plein autour de (0, 64, 0), quelques blocs choisis. */
function stoneWorld(extra = {}) {
  const cells = new Map(Object.entries(extra));
  return {
    cells,
    getBlock(x, y, z) { return cells.get(`${x},${y},${z}`) ?? (z === 0 ? BLOCK.PIERRE : BLOCK.AIR); },
    setBlock(x, y, z, id) { cells.set(`${x},${y},${z}`, id); return true; },
    getSkyLight: () => 15, getBlockLight: () => 0,
  };
}

test('règles du carré : roche à la pioche seulement, pas l’obsidienne, pas les coffres, rien accroupi', () => {
  const fer = getItem('marteau_fer');
  const w = stoneWorld({ '1,64,0': BLOCK.OBSIDIENNE, '-1,64,0': BLOCK.TERRE, '0,65,0': BLOCK.COFFRE, '1,65,0': BLOCK.MINERAI_FER });
  const n = { x: 0, y: 0, z: -1 };
  const got = hammerTargets(w, { x: 0, y: 64, z: 0 }, n, BLOCK.PIERRE, fer);
  const keys = got.map((p) => `${p.x},${p.y}`).sort();
  assert.deepEqual(keys, ['-1,63', '-1,65', '0,63', '1,63', '1,65'].sort());
  assert.ok(got.find((p) => p.x === 1 && p.y === 65).num === BLOCK.MINERAI_FER);
  assert.deepEqual(hammerTargets(w, { x: 0, y: 64, z: 0 }, n, BLOCK.PIERRE, fer, { sneaking: true }), []);
  assert.deepEqual(hammerTargets(w, { x: 0, y: 64, z: 0 }, n, BLOCK.TERRE, fer), []); // frapper de la terre
  assert.deepEqual(hammerTargets(w, { x: 0, y: 64, z: 0 }, n, BLOCK.PIERRE, getItem('pioche_fer')), []);
  // Un marteau de bois ne récolte pas le fer : le minerai voisin reste.
  assert.ok(!hammerTakes(BLOCK.MINERAI_FER, BLOCK.PIERRE, getItem('marteau_bois')));
  assert.ok(BLOCK_DEFS[BLOCK.OBSIDIENNE].hardness > BLOCK_DEFS[BLOCK.PIERRE].hardness * 2 + 1);
});

test('Player : un coup casse les neuf blocs, lâche leur butin et use le marteau d’autant', () => {
  const world = stoneWorld({ '1,64,0': BLOCK.MINERAI_FER });
  world.isSolidAt = () => false;
  world.isChunkReadyAt = () => true;
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.inventory.set(p.selected, { id: 'marteau_fer', count: 1 });
  const drops = [];
  p.spawnDrop = (x, y, z, s) => drops.push(s);
  p.target = { pos: new THREE.Vector3(0, 64, 0), normal: new THREE.Vector3(0, 0, -1), id: BLOCK.PIERRE };
  let smash = null;
  const off = events.on('hammer:smash', (e) => { smash = e; });
  p.breakTarget();
  off();
  for (let x = -1; x <= 1; x++) for (let y = 63; y <= 65; y++) assert.equal(world.getBlock(x, y, 0), BLOCK.AIR, `${x},${y}`);
  assert.equal(world.getBlock(2, 64, 0), BLOCK.PIERRE); // hors du carré
  assert.equal(drops.length, 9);
  assert.ok(drops.some((d) => d.id === 'fer_brut' || d.id === 'minerai_fer'));
  assert.equal(p.inventory.get(p.selected).damage, 9);
  assert.equal(smash.blocks.length, 8);
  assert.equal(smash.tier, 'fer');
  // Accroupi : un seul bloc.
  world.setBlock(0, 64, 0, BLOCK.PIERRE); world.setBlock(1, 64, 0, BLOCK.PIERRE);
  p.sneaking = true;
  p.breakTarget();
  assert.equal(world.getBlock(0, 64, 0), BLOCK.AIR);
  assert.equal(world.getBlock(1, 64, 0), BLOCK.PIERRE);
});

test('animation : repère de face, onde des tuiles, onde de choc, sans scène', () => {
  const f = faceFrame({ x: 0, y: 0, z: -1 });
  assert.deepEqual(f.n, { x: 0, y: 0, z: -1 });
  assert.equal(f.u.x, 1); assert.equal(f.v.y, 1);
  // Le centre s'éteint avant les arêtes, les arêtes avant les coins.
  const t = RIPPLE + FLASH_TIME * 0.5;
  assert.ok(tileGlow(t, -1) < tileGlow(t, 0) && tileGlow(t, 0) < tileGlow(t, 1));
  assert.equal(tileGlow(10, 1), 0);
  assert.ok(waveShape(1).half > waveShape(0).half && waveShape(1).alpha === 0);

  const frags = [];
  const sm = new HammerSmashes({ frags: { spawnFrag: (...a) => frags.push(a) } });
  const off = bindHammerSmashes(events, sm);
  events.emit('hammer:smash', { x: 0, y: 64, z: 0, num: BLOCK.PIERRE, normal: { x: 0, y: 0, z: -1 }, tier: 'fer',
    blocks: hammerSquare({ x: 0, y: 64, z: 0 }, { x: 0, y: 0, z: -1 }).map((b) => ({ ...b, num: BLOCK.PIERRE })) });
  assert.equal(sm.count, 1);
  assert.equal(frags.length, 9 * 8); // huit coins texturés par bloc
  // Les éclats partent hors du mur, vers le joueur (z < 0).
  assert.ok(frags.reduce((s, a) => s + a[5], 0) < 0);
  for (let i = 0; i < 60; i++) sm.update(1 / 60);
  assert.equal(sm.count, 0);
  off();
});
