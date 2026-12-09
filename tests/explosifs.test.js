// Gros explosifs (entity/explosives.js, entity/Blast.js) : cinq blocs réservés au mode Créatif,
// allumés en entités, cratère creusé sur plusieurs images dans un budget de temps, réactions en chaîne,
// sous-munitions, souffle thermique de la bombe atomique, textures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, BLOCK_STYLE } from '../src/world/blocks.js';
import { EntityManager } from '../src/entity/EntityManager.js';
import { EXPLOSIVES, CREATIVE_EXPLOSIVES, rayGrid } from '../src/entity/explosives.js';
import { ledOn } from '../src/entity/PrimedDynamite.js';
import { explosivePixel } from '../src/items/explosiveTexture.js';
import { ExplosionFX, STYLES, MAX_VOXELS } from '../src/render/explosionFX.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import { itemCategory } from '../src/items/categories.js';
import '../src/gameplay/index.js';
import { ignite } from '../src/gameplay/voltite.js';
import { events } from '../src/events.js';

const { PIERRE, AIR, TERRE, BLOC_HERBE } = BLOCK;

function makeWorld(surface = PIERRE) {
  const blocks = new Map();
  const k = (x, y, z) => `${x},${y},${z}`;
  return {
    blocks,
    setBlock(x, y, z, id) { blocks.set(k(x, y, z), id); return true; },
    getBlock(x, y, z) {
      const b = blocks.get(k(x, y, z));
      if (b !== undefined) return b;
      return y < 0 ? PIERRE : y === 0 ? surface : AIR;
    },
    isChunkReadyAt: () => true,
  };
}

function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setup(surface) {
  const world = makeWorld(surface);
  const player = {
    position: new THREE.Vector3(200.5, 1, 0.5), width: 0.6, height: 1.8, mode: 'survie', dead: false, hits: [],
    damage(amount, opts) { this.hits.push({ amount, ...opts }); return true; },
    inventory: { add: () => 0 },
  };
  const entities = new EntityManager({ scene: null, world, player, cycle: { daylight: 1 }, rng: seeded(5) });
  entities.spawning = false;
  globalThis.blokara = { entities };
  return { world, entities, player };
}
const ticks = (entities, n) => { for (let i = 0; i < n; i++) entities.tick(); };
const airCount = (world) => [...world.blocks.values()].filter((v) => v === AIR).length;

test('cinq gros explosifs : blocs du motif dynamite (variantes 1 à 5), rangés dans Mécanismes', () => {
  assert.equal(CREATIVE_EXPLOSIVES.length, 5);
  const styles = new Set();
  for (const key of CREATIVE_EXPLOSIVES) {
    const num = BLOCK[key.toUpperCase()];
    assert.ok(num !== undefined, key);
    assert.equal(BLOCK_DEFS[num].pattern, 'dynamite');
    styles.add(BLOCK_STYLE[key]);
    assert.equal(itemCategory(key), 'mecanismes');
    assert.ok(EXPLOSIVES[key].power > EXPLOSIVES.dynamite.power, `${key} plus puissant que la dynamite`);
  }
  assert.deepEqual([...styles].sort(), [1, 2, 3, 4, 5]);
});

test('aucune recette ne donne un gros explosif (pas fabricable en survie)', () => {
  const text = JSON.stringify(RECIPES);
  for (const key of CREATIVE_EXPLOSIVES) assert.ok(!text.includes(`"${key}"`), `recette de ${key}`);
});

test('allumé au briquet : le baril devient une entité de son espèce, puis une explosion différée', () => {
  const { world, entities } = setup();
  world.setBlock(0, 1, 0, BLOCK.BARIL_POUDRE);
  assert.ok(ignite(world, 0, 1, 0));
  assert.equal(world.getBlock(0, 1, 0), AIR);
  assert.equal(entities.dynamites.length, 1);
  assert.equal(entities.dynamites[0].kind, 'baril_poudre');
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  ticks(entities, EXPLOSIVES.baril_poudre.fuse + 30);
  off();
  assert.equal(booms.length, 1);
  assert.equal(booms[0].power, EXPLOSIVES.baril_poudre.power);
  assert.equal(entities.blasts.length, 1, 'le cratère se creuse sur plusieurs images');
  entities.finishBlasts();
  assert.equal(entities.blasts.length, 0);
  assert.ok(airCount(world) > 20, 'le baril creuse un vrai trou');
});

test('le cratère se creuse par étapes, du centre vers le bord, dans le budget de temps', () => {
  const { world, entities } = setup();
  const blast = entities.explodeKind('charge_plastique', 0.5, 0.5, 0.5);
  let steps = 0, last = 0;
  const fronts = [];
  while (!blast.done && steps < 2000) {
    const t0 = performance.now();
    blast.update(1 / 60, 2);
    const ms = performance.now() - t0;
    assert.ok(ms < 40, `une image a pris ${ms.toFixed(1)} ms`);
    fronts.push(blast.front);
    steps++;
    last = airCount(world);
  }
  assert.ok(blast.done);
  assert.ok(steps > 5, `réparti sur ${steps} images`);
  for (let i = 1; i < fronts.length; i++) assert.ok(fronts[i] >= fronts[i - 1], 'le front ne recule jamais');
  assert.ok(last > 150, `cratère du plastic : ${last} blocs`);
});

test('plus puissant que la dynamite : la bombe atomique creuse bien plus que le plastic', () => {
  const a = setup();
  a.entities.explodeKind('charge_plastique', 0.5, 0.5, 0.5);
  a.entities.finishBlasts();
  const plastic = airCount(a.world);
  const b = setup();
  b.entities.explodeKind('bombe_atomique', 0.5, 0.5, 0.5);
  b.entities.finishBlasts();
  const atomic = [...b.world.blocks.entries()].filter(([, v]) => v === AIR).length;
  assert.ok(atomic > plastic * 2, `atomique ${atomic} contre plastic ${plastic}`);
  // Fond vitrifié : magma, obsidienne ou basalte posés au fond du cratère.
  const glass = [...b.world.blocks.values()].filter((v) => v === BLOCK.MAGMA || v === BLOCK.OBSIDIENNE || v === BLOCK.BASALTE).length;
  assert.ok(glass > 20, `fond vitrifié : ${glass}`);
  assert.ok(rayGrid(20) > rayGrid(4));
});

test('souffle thermique : herbe brûlée et feuillages soufflés loin autour de la bombe', () => {
  const { world, entities } = setup(BLOC_HERBE);
  // Un « arbre » à 30 blocs : des feuilles au-dessus du sol.
  for (let y = 3; y <= 5; y++) world.setBlock(30, y, 0, BLOCK.FEUILLES_CHENE);
  entities.explodeKind('bombe_atomique', 0.5, 1.5, 0.5);
  entities.finishBlasts();
  assert.equal(world.getBlock(30, 4, 0), AIR, 'feuillage soufflé');
  assert.equal(world.getBlock(36, 0, 0), TERRE, 'herbe brûlée');
  assert.equal(world.getBlock(80, 0, 0), BLOC_HERBE, 'hors de portée, rien ne change');
});

test('réaction en chaîne : un gros explosif soufflé part à son tour, avec sa propre espèce', () => {
  const { world, entities } = setup();
  world.setBlock(3, 1, 0, BLOCK.NITROGLYCERINE);
  entities.explodeKind('baril_poudre', 0.5, 1.5, 0.5);
  entities.finishBlasts();
  const nitro = entities.dynamites.find((d) => d.kind === 'nitroglycerine');
  assert.ok(nitro, 'la nitroglycérine est allumée');
  assert.ok(nitro.fuse <= EXPLOSIVES.nitroglycerine.chain[1]);
});

test('bombe à sous-munitions : des petites bombes partent en gerbe et explosent au sol', () => {
  const { entities } = setup();
  entities.explodeKind('bombe_sous_munitions', 0.5, 1.5, 0.5);
  const subs = entities.dynamites.filter((d) => d.kind === 'sous_munition');
  assert.equal(subs.length, EXPLOSIVES.bombe_sous_munitions.bomblets);
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  ticks(entities, 120);
  off();
  assert.ok(booms.length >= subs.length - 2, `${booms.length} explosions de sous-munitions`);
  const spread = Math.max(...booms.map((e) => Math.hypot(e.x, e.z)));
  assert.ok(spread > 5, 'elles retombent loin du centre');
});

test('nitroglycérine cassée à la main : elle explose', () => {
  const { world, entities } = setup();
  world.setBlock(0, 1, 0, BLOCK.NITROGLYCERINE);
  world.setBlock(0, 1, 0, AIR);
  events.emit('block:break', { x: 0, y: 1, z: 0, num: BLOCK.NITROGLYCERINE, by: 'player', world });
  assert.equal(entities.dynamites.length, 1);
  const booms = [];
  const off = events.on('explosion', (e) => booms.push(e));
  ticks(entities, 4);
  off();
  assert.equal(booms.length, 1);
});

test('diode du plastic : bips de plus en plus rapprochés ; gyrophare régulier', () => {
  const total = EXPLOSIVES.charge_plastique.fuse;
  const count = (from, to) => { let n = 0, was = false; for (let l = from; l > to; l--) { const on = ledOn(l, total); if (on && !was) n++; was = on; } return n; };
  assert.ok(count(20, 0) > count(100, 80), 'plus de bips à la fin');
  let flips = 0, was = false;
  for (let l = 200; l > 0; l--) { const on = ledOn(l, 200, true); if (on !== was) flips++; was = on; }
  assert.ok(flips > 30);
});

test('textures : chaque variante a un dessin propre et des couleurs valides sur toutes les faces', () => {
  for (let v = 1; v <= 5; v++) {
    const colors = new Set();
    for (const face of [0, 1, 2]) for (let px = 0; px < 16; px++) for (let py = 0; py < 16; py++) {
      const [c, k, e] = explosivePixel(v, face, px, py, 0.5);
      for (const ch of c) assert.ok(Number.isFinite(ch * k) && ch * k >= 0 && ch * k < 2.5, `v${v} f${face} (${px},${py})`);
      assert.ok(e >= 0 && e <= 1);
      colors.add(c.map((ch) => Math.round(ch * k * 20)).join(','));
    }
    assert.ok(colors.size >= 8, `variante ${v} : ${colors.size} teintes`);
  }
});

test('explosions en cubes : chaque style tient dans le pool de voxels', () => {
  for (const style of Object.keys(STYLES)) {
    const fx = new ExplosionFX(new THREE.Group());
    const power = EXPLOSIVES[{ poudre: 'baril_poudre', nitro: 'nitroglycerine', plastic: 'charge_plastique', cluster: 'bombe_sous_munitions', bomblet: 'sous_munition', atomic: 'bombe_atomique' }[style]].power;
    fx.explode(0, 5, 0, power, 0, style);
    for (let i = 0; i < 60 * 12; i++) fx.update(1 / 60);
    assert.ok(fx.count <= MAX_VOXELS);
    fx.clear();
  }
});
