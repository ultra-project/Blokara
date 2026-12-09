// L'alambic signale l'infusion (bouillonnement) et la potion prête (render/stationAnimations.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockEntities } from '../src/gameplay/BlockEntities.js';
import { events } from '../src/events.js';
import { BLOCK } from '../src/world/blocks.js';

test('alambic : brew:bubble pendant l\'infusion, brew:done quand la potion est prête', () => {
  const be = new BlockEntities();
  const s = be.ensure(3, 4, 5, BLOCK.ALAMBIC);
  s.slots[0] = { id: 'fiole_eau', count: 1 };
  s.slots[3] = { id: 'verrue_ardente', count: 1 };
  s.slots[4] = { id: 'poudre_flambeur', count: 1 };
  const got = [];
  const off = [events.on('brew:done', (e) => got.push(['done', e])), events.on('brew:bubble', (e) => got.push(['bubble', e]))];
  for (let t = 0; t < 30; t += 0.1) be.tick(0.1);
  off.forEach((f) => f());
  assert.ok(got.some(([k]) => k === 'bubble'));
  const done = got.find(([k]) => k === 'done');
  assert.ok(done, 'potion prête');
  assert.deepEqual(done[1], { x: 3, y: 4, z: 5, kind: 'infusion', out: 'potion_etrange', color: '#4a62c8', badge: null });
});
