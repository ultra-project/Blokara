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

test('les secrets bonus d’Ιωάννα ne sont pas demandés pour « Maître de Blokara »', () => {
  store.clear();
  const ach = new Achievements('t6', bus());
  const bonus = ACHIEVEMENTS.filter((a) => a.bonus);
  assert.ok(bonus.length >= 10);
  for (const a of bonus) { assert.equal(a.cat, 'secrets'); assert.ok(a.secret, a.id); }
  for (const a of ACHIEVEMENTS) if (!a.bonus && a.id !== 'maitre') ach.unlock(a.id);
  assert.ok(ach.has('maitre'));
  assert.equal(ach.coreCount, ach.coreTotal);
  assert.ok(ach.count < ach.total);
});

test('beaucoup de nouveaux succès, branchés sur les événements du jeu', () => {
  store.clear();
  const ev = bus();
  const ach = new Achievements('t7', ev);
  assert.ok(ACHIEVEMENTS.length >= 80);
  ev.emit('player:death', {});
  ev.emit('bell:ring', {});
  ev.emit('vehicle:mount', { type: 'bateau' });
  ev.emit('elytres:open', {});
  ev.emit('beacon:choose', {});
  ev.emit('mob:cured', {});
  ev.emit('mob:death', { type: 'guetteur', mob: { hitByPlayer: true } });
  ev.emit('mob:death', { type: 'zombie', mob: { hitByPlayer: true } });
  for (const id of ['mort', 'cloche', 'bateau', 'envol', 'balise', 'docteur', 'guetteur']) assert.ok(ach.has(id), id);
  assert.equal(ach.value('centurion'), 1);
  for (let i = 0; i < 10; i++) ev.emit('jukebox:play', { id: i % 2 ? 'disque_aube' : `disque_${i}` });
  assert.equal(ach.value('discotheque'), 6, 'disques différents seulement');
  assert.ok(ach.has('melomane'));
});

test('grande chute : réussie seulement si l’on est encore en vie une seconde après', () => {
  store.clear();
  const ev = bus();
  const player = { creative: false, dead: false, position: { y: 70 }, inventory: { slots: [] }, armor: { slots: [] } };
  const ach = new Achievements('t8', ev, { player });
  ev.emit('player:land', { fall: 12 });
  ach.tick(1.2);
  assert.equal(ach.has('chute'), false);
  ev.emit('player:land', { fall: 34 });
  player.dead = true;
  ach.tick(1.2);
  assert.equal(ach.has('chute'), false, 'mort de la chute');
  player.dead = false;
  ev.emit('player:land', { fall: 34 });
  ach.tick(0.5);
  ach.tick(0.6);
  assert.ok(ach.has('chute'));
});

test('Ιωάννα : entrée (titre en grec), clés, Diva, et collectors qui se comptent une seule fois', () => {
  store.clear();
  const ev = bus();
  const found = [];
  ev.on('collector:found', (e) => found.push(e));
  const player = { creative: false, dead: false, position: { x: 1, y: 70, z: 2 }, inventory: { slots: [{ id: 'collector_petal', count: 1 }, { id: 'cle_glinda', count: 1 }] }, armor: { slots: [] } };
  const ach = new Achievements('t9', ev, { player, dimension: 'ioanna' });
  ach.tick(0.6);
  assert.ok(ach.has('ioanna'));
  assert.match(ACHIEVEMENTS.find((a) => a.id === 'ioanna').title, /Ιωάννα/);
  assert.ok(ach.has('collector'));
  assert.equal(ach.value('collection'), 1);
  assert.equal(ach.value('trousseau'), 1);
  ach.tick(0.6);
  assert.equal(found.length, 1, 'une seule fois par collector');
  assert.equal(found[0].n, 1);
  ev.emit('ioanna:key', { n: 9 });
  ev.emit('mob:death', { type: 'grande_diva', mob: { hitByPlayer: true } });
  for (const lesson of [0, 1, 1, 2]) ev.emit('ioanna:next', { lesson });
  for (const id of ['ioanna_cle', 'ioanna_neuf', 'diva', 'lecons']) assert.ok(ach.has(id), id);
  for (const b of ['yours_truly', 'my_everything', 'dangerous_woman', 'sweetener', 'thank_u_next', 'positions', 'eternal_sunshine', 'glinda']) {
    ev.emit('item:pickup', { id: `collector_${b}` });
  }
  assert.ok(ach.has('collection'));
  assert.equal(found.at(-1).n, 9);
  ach.save();
  const again = new Achievements('t9', bus());
  assert.equal(again.sets.collectors.length, 9);
});
