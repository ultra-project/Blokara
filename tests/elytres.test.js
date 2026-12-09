// Élytres : vol plané (portée, piqué, montée), fusée, usure, atterrissage, obtention.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { Player } = await import('../src/player/Player.js');
const { glideStep, canGlide, fallFromSpeed, wallDamage, BOOST_SECONDS } = await import('../src/gameplay/elytres.js');
const { getItem, maxDurability } = await import('../src/items/items.js');
const { repairMaterial } = await import('../src/gameplay/stations.js');
const { LOOT_TABLES } = await import('../src/world/structures/index.js');
const { useItem } = await import('../src/gameplay/itemUse.js');
await import('../src/gameplay/index.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;

function sky(groundY = 100) {
  const world = {
    getBlock: (x, y) => (y <= groundY ? 2 : 0),
    isSolidAt: (x, y) => y <= groundY,
    isChunkReadyAt: () => true,
  };
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.frozen = false;
  p.updateTarget = () => {};
  p.updateActions = () => {};
  p.setMode('survie');
  p.armor.set(1, { id: 'elytres', count: 1 });
  return p;
}

test('élytres : objet, emplacement du torse, réparation, obtention en survie', () => {
  const it = getItem('elytres');
  assert.ok(it.elytra && it.armor.slot === 'chest');
  assert.equal(maxDurability('elytres'), 432);
  assert.equal(repairMaterial('elytres'), 'membrane_engoulevent');
  assert.ok(fr['item.elytres'] && fr['item.membrane_engoulevent']);
  assert.ok(LOOT_TABLES.pyramide_crypte.entries.some((e) => e.item === 'elytres'));
});

test('élytres : planer va loin, piquer accélère, relever le nez fait remonter', () => {
  // Plané nez légèrement bas : on avance bien plus qu'on ne descend.
  const v = new THREE.Vector3(0, -2, -4);
  let x = 0, y = 0;
  for (let i = 0; i < 400; i++) { glideStep(v, 0, -0.1, 0.05); x += v.z * 0.05; y += v.y * 0.05; }
  assert.ok(-x / -y > 6, `finesse ${(-x / -y).toFixed(1)}`);
  // Piqué : plus vite.
  const dive = new THREE.Vector3(0, -2, -4);
  for (let i = 0; i < 60; i++) glideStep(dive, 0, -1.2, 0.05);
  assert.ok(dive.length() > 25);
  // Ressource : relever le nez transforme la vitesse en montée.
  for (let i = 0; i < 30; i++) glideStep(dive, 0, 0.9, 0.05);
  assert.ok(dive.y > 0);
  // Fusée : vers où l'on regarde, environ 30 blocs/s.
  const b = new THREE.Vector3(0, 0, 0);
  for (let i = 0; i < 30; i++) glideStep(b, Math.PI / 2, 0, 0.05, true);
  assert.ok(b.x < -25 && Math.abs(b.z) < 1);
  assert.ok(Math.abs(fallFromSpeed(-32) - 16) < 1e-9);
  assert.equal(wallDamage(10), 2);
});

test('élytres : déploiement en sautant en l\'air, usure, fusée, atterrissage', () => {
  const p = sky();
  p.position.set(0.5, 160, 0.5);
  p.onGround = false;
  p.velocity.set(0, -3, 0);
  assert.ok(canGlide(p));
  p.onKeyPress('Space');
  assert.ok(p.gliding);
  p.pitch = -0.2;
  for (let i = 0; i < 20 * 5; i++) p.step(0.05);
  assert.ok(p.gliding && p.position.z < -20, `parcouru ${p.position.z}`);
  assert.equal(p.armor.get(1).damage, 5, 'un point par seconde');
  // Fusée en plané : poussée et fusée consommée.
  p.inventory.set(0, { id: 'fusee_artifice', count: 2 });
  p.selected = 0;
  assert.ok(useItem({ player: p, item: getItem('fusee_artifice') }));
  assert.equal(p.boostTime, BOOST_SECONDS);
  assert.equal(p.inventory.get(0).count, 1);
  // On finit par toucher le sol : elles se replient.
  for (let i = 0; i < 20 * 60 && p.gliding; i++) p.step(0.05);
  assert.ok(!p.gliding && p.onGround);
  // Usées jusqu'au dernier point : elles ne s'ouvrent plus (et ne cassent pas).
  p.armor.get(1).damage = maxDurability('elytres') - 1;
  p.position.y += 20; p.onGround = false;
  assert.ok(!canGlide(p));
  assert.ok(p.armor.get(1));
});
