import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Keybinds, ACTIONS, defaultBindings } from '../src/input/keybinds.js';
import { Tutorial, STEPS } from '../src/ui/Tutorial.js';

function memoryStorage(init = {}) {
  const data = new Map(Object.entries(init));
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
}

test('touches par défaut : ZQSD physiques, sprint, vue, et secours fléchés', () => {
  const k = new Keybinds(memoryStorage());
  assert.equal(k.get('forward'), 'KeyW');
  assert.equal(k.get('sprint'), 'ControlLeft');
  assert.equal(k.get('perspective'), 'F5');
  assert.ok(k.matches('forward', 'ArrowUp'));
  assert.ok(k.isDown('sneak', new Set(['ShiftRight'])));
  assert.ok(k.isDefault());
  const codes = Object.values(defaultBindings());
  assert.equal(new Set(codes).size, codes.length, 'aucune touche en double');
  assert.equal(new Set(ACTIONS.map((a) => a.id)).size, ACTIONS.length);
});

test('changer une touche déjà prise échange les deux actions et sauvegarde', () => {
  const store = memoryStorage();
  const k = new Keybinds(store);
  let changes = 0;
  k.onChange(() => changes++);
  const swapped = k.set('jump', 'KeyE');
  assert.equal(swapped, 'inventory');
  assert.equal(k.get('jump'), 'KeyE');
  assert.equal(k.get('inventory'), 'Space');
  assert.equal(changes, 1);
  const reloaded = new Keybinds(store);
  assert.equal(reloaded.get('jump'), 'KeyE');
  assert.equal(reloaded.get('inventory'), 'Space');
  reloaded.reset();
  assert.ok(reloaded.isDefault());
});

test('touches réservées refusées, secours libérée si donnée à une autre action', () => {
  const k = new Keybinds(memoryStorage());
  assert.equal(k.set('jump', 'Escape'), null);
  assert.equal(k.set('jump', 'Digit3'), null);
  assert.equal(k.get('jump'), 'Space');
  k.set('jump', 'ArrowUp');
  assert.ok(k.matches('jump', 'ArrowUp'));
  assert.ok(!k.matches('forward', 'ArrowUp'), 'la flèche ne fait plus avancer');
});

test('sauvegarde abîmée ou inconnue : retour aux défauts', () => {
  const k = new Keybinds(memoryStorage({ 'blokara.keys': '{"jump":"Escape","inconnue":"KeyZ","drop":42' }));
  assert.ok(k.isDefault());
  const k2 = new Keybinds(memoryStorage({ 'blokara.keys': '{"jump":"Escape","inconnue":"KeyZ","drop":"KeyX"}' }));
  assert.equal(k2.get('jump'), 'Space');
  assert.equal(k2.get('drop'), 'KeyX');
});

test('noms lisibles des touches', () => {
  const k = new Keybinds(memoryStorage());
  assert.equal(k.label('KeyW'), 'W');
  assert.equal(k.label('Space'), 'Espace');
  assert.equal(k.label('ShiftLeft'), 'Maj');
  assert.equal(k.label('F5'), 'F5');
  k.layout = new Map([['KeyW', 'z']]); // clavier AZERTY
  assert.equal(k.label('KeyW'), 'Z');
});

function fakeEvents() {
  const ls = new Map();
  return {
    on: (n, fn) => { if (!ls.has(n)) ls.set(n, []); ls.get(n).push(fn); },
    emit: (n, e) => { for (const fn of ls.get(n) ?? []) fn(e); },
  };
}

test('tutoriel : avance étape par étape et se souvient de la fin', () => {
  const store = memoryStorage();
  const events = fakeEvents();
  const player = { locked: true, yaw: 0, pitch: 0, position: { x: 0, y: 70, z: 0 }, sprinting: false };
  let screenOpen = false;
  const tuto = new Tutorial({ player, isScreenOpen: () => screenOpen }, { storage: store, events });
  const id = () => tuto.step?.id;
  tuto.update(0.1);
  assert.equal(id(), 'look', 'rien avant start()');
  tuto.start();
  tuto.update(0.1); player.yaw = 2; tuto.update(0.1);
  assert.equal(id(), 'move');
  tuto.update(0.1); player.position.x = 7; tuto.update(0.1);
  assert.equal(id(), 'jump');
  assert.equal(store.getItem('blokara.tutorial'), 'jump', 'avancement retenu');
  events.emit('player:jump', {});
  assert.equal(id(), 'sprint');
  player.sprinting = true; for (let i = 0; i < 12; i++) tuto.update(0.1);
  assert.equal(id(), 'break');
  events.emit('block:break', { by: 'explosion' });
  assert.equal(id(), 'break', 'une explosion ne compte pas');
  events.emit('block:break', { by: 'player' });
  events.emit('block:place', { by: 'player' });
  assert.equal(id(), 'inventory');
  screenOpen = true; tuto.update(0.1);
  assert.equal(id(), 'view');
  tuto.state.done = true; tuto.advanceIfDone();
  assert.equal(id(), 'end');
  for (let i = 0; i < 100; i++) tuto.update(0.1);
  assert.ok(!tuto.active);
  assert.equal(store.getItem('blokara.tutorial'), 'done');
  assert.equal(STEPS.at(-1).id, 'end');

  const again = new Tutorial({ player, isScreenOpen: () => false }, { storage: store, events: fakeEvents() });
  again.start();
  assert.ok(!again.active, 'pas de tutoriel au lancement suivant');
  again.restart();
  assert.equal(again.step.id, 'look');
});

test('tutoriel : reprise à l\'étape en cours, passer le termine', () => {
  const store = memoryStorage({ 'blokara.tutorial': 'place' });
  const tuto = new Tutorial({ player: { locked: true }, isScreenOpen: () => false }, { storage: store, events: fakeEvents() });
  assert.equal(tuto.step.id, 'place');
  tuto.skip();
  assert.ok(!tuto.active);
  assert.equal(store.getItem('blokara.tutorial'), 'done');
});
