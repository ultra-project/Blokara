// Succès : liste, progression, déblocage par les événements du jeu, sauvegarde par monde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, ACH_CATEGORIES, Achievements } from '../src/gameplay/achievements.js';
import { BLOCK } from '../src/world/blocks.js';
import { ITEMS } from '../src/items/items.js';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };

function bus() {
  const map = new Map();
  return { on: (n, f) => { (map.get(n) ?? map.set(n, new Set()).get(n)).add(f); }, emit: (n, d) => { for (const f of map.get(n) ?? []) f(d); } };
}

test('chaque succès a une catégorie connue, une icône qui existe et un identifiant unique', () => {
  const cats = new Set(ACH_CATEGORIES.map((c) => c.id));
  const ids = new Set();
  for (const a of ACHIEVEMENTS) {
    assert.ok(cats.has(a.cat), a.id);
    assert.ok(ITEMS[a.icon], `icône ${a.icon}`);
    assert.ok(!ids.has(a.id), a.id);
    ids.add(a.id);
    assert.ok(a.title && a.desc);
  }
  assert.ok(ACHIEVEMENTS.length >= 30);
});

test('les événements débloquent les succès, une seule fois, et préviennent l’interface', () => {
  store.clear();
  const ev = bus();
  const ach = new Achievements('test', ev);
  const got = [];
  ach.onUnlock = (a) => got.push(a.id);
  ev.emit('craft:make', { id: 'etabli', count: 1 });
  ev.emit('craft:make', { id: 'etabli', count: 1 });
  ev.emit('item:pickup', { id: 'buche_chene', count: 1 });
  ev.emit('mob:death', { type: 'zombie', mob: { hitByPlayer: true } });
  ev.emit('mob:death', { type: 'rampeur', mob: {} }); // pas tué par le joueur
  assert.deepEqual(got, ['etabli', 'bois', 'premier_sang']);
  assert.equal(ach.value('chasseur'), 1);
  assert.equal(ach.value('artisan'), 2);
});

test('succès à objectif : progression, puis déblocage au but ; sauvegardés par monde', () => {
  store.clear();
  const ev = bus();
  const ach = new Achievements('monde', ev);
  for (let i = 0; i < 9; i++) ev.emit('block:place', { by: 'player', num: BLOCK.TORCHE });
  assert.equal(ach.has('torches'), false);
  assert.equal(ach.ratio('torches'), 0.9);
  ev.emit('block:place', { by: 'player', num: BLOCK.TORCHE });
  assert.equal(ach.has('torches'), true);
  for (const id of ['pain', 'pomme', 'pain']) ev.emit('player:eat', { id });
  assert.equal(ach.value('gourmet'), 2);
  ach.save();
  const again = new Achievements('monde', bus());
  assert.equal(again.has('torches'), true);
  assert.equal(again.value('gourmet'), 2);
  assert.equal(new Achievements('autre', bus()).has('torches'), false);
});

test('inventaire, armure, altitude et dimension regardés à chaque demi-seconde ; rien en Créatif', () => {
  store.clear();
  const player = { creative: false, dead: false, position: { y: -10 }, inventory: { slots: [{ id: 'diamant', count: 1 }] }, armor: { slots: [1, 1, 1, 1] } };
  const ach = new Achievements('t2', bus(), { player, dimension: 'surface' });
  ach.tick(0.6);
  for (const id of ['diamant', 'armure', 'profondeurs']) assert.ok(ach.has(id), id);
  const ev = bus();
  const creatif = new Achievements('t3', ev, { player: { ...player, creative: true }, dimension: 'fournaise' });
  ev.emit('craft:make', { id: 'etabli' });
  creatif.tick(1);
  assert.equal(creatif.count, 0);
  const nether = new Achievements('t4', bus(), { player: { ...player, position: { y: 60 } }, dimension: 'fournaise' });
  nether.tick(1);
  assert.ok(nether.has('fournaise'));
});

test('tout obtenir débloque « Maître de Blokara »', () => {
  store.clear();
  const ach = new Achievements('t5', bus());
  for (const a of ACHIEVEMENTS) if (a.id !== 'maitre') ach.unlock(a.id);
  assert.ok(ach.has('maitre'));
  assert.equal(ach.count, ach.total);
});
