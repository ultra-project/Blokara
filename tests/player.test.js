// Physique du joueur (cahier des charges §7.5), simulée sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const { Player } = await import('../src/player/Player.js');

function makePlayer(solidBlocks) {
  const solid = new Set(solidBlocks);
  const k = (x, y, z) => `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
  const world = {
    isSolidAt: (x, y, z) => solid.has(k(x, y, z)),
    getBlock: (x, y, z) => (solid.has(k(x, y, z)) ? 2 : 0),
    isChunkReadyAt: () => true,
  };
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.frozen = false;
  p.updateTarget = () => {};
  p.updateActions = () => {};
  return p;
}

// Plateforme 5 × 63 à Y = 249, le joueur posé dessus à (0.5, 250, 0.5).
function platform() {
  const blocks = [];
  for (let x = -2; x <= 2; x++) for (let z = -60; z <= 2; z++) blocks.push(`${x},249,${z}`);
  const p = makePlayer(blocks);
  p.position.set(0.5, 250, 0.5);
  p.onGround = true;
  p.setMode('survie');
  return p;
}

function speed(p, keys, secs = 2) {
  p.keys = new Set(keys);
  for (let i = 0; i < 20; i++) p.step(0.05);
  const a = p.position.clone();
  for (let i = 0; i < secs * 20; i++) p.step(0.05);
  return Math.hypot(p.position.x - a.x, p.position.z - a.z) / secs;
}

test('vitesses : marche 4,3 · sprint 5,6 · accroupi 1,3 m/s', () => {
  assert.ok(Math.abs(speed(platform(), ['KeyW']) - 4.3) < 0.05);
  const s = platform(); s.sprinting = true;
  assert.ok(Math.abs(speed(s, ['KeyW']) - 5.6) < 0.05);
  assert.ok(Math.abs(speed(platform(), ['KeyW', 'ShiftLeft']) - 1.3) < 0.05);
});

test('sprint : Ctrl maintenu en avançant, même pressé avant d\'avancer', () => {
  // Ctrl seul (sans avancer) ne lance pas le sprint, mais il démarre dès qu'on avance.
  const p = platform();
  p.keys = new Set(['ControlLeft']);
  p.step(0.05);
  assert.equal(p.sprinting, false);
  assert.ok(Math.abs(speed(p, ['ControlLeft', 'KeyW']) - 5.6) < 0.05);
  // On lâche Ctrl en avançant : le sprint continue ; on s'arrête : il se coupe.
  assert.ok(Math.abs(speed(p, ['KeyW']) - 5.6) < 0.05);
  p.keys = new Set(); p.step(0.05);
  assert.equal(p.sprinting, false);
  // Affamé : pas de sprint en Survie.
  const h = platform(); h.vitals.hunger = 4;
  assert.ok(Math.abs(speed(h, ['ControlLeft', 'KeyW']) - 4.3) < 0.05);
});

test('regard : lookDir suit yaw et pitch sans dépendre de la caméra', () => {
  const p = platform();
  p.yaw = Math.PI / 2; p.pitch = 0;
  const d = p.lookDir;
  assert.ok(Math.abs(d.x + 1) < 1e-9 && Math.abs(d.y) < 1e-9 && Math.abs(d.z) < 1e-9, 'yaw π/2 : vers −X');
  p.pitch = Math.PI / 4;
  assert.ok(p.lookDir.y > 0.7, 'pitch positif : vers le haut');
  p.step(0.05);
  assert.ok(Math.abs(p.eye.y - p.position.y - p.eyeHeight) < 1e-9, 'yeux à 1,62 au-dessus des pieds');
});

test('saut : environ 1,25 bloc, jamais 2', () => {
  const p = platform();
  p.keys = new Set(['Space']);
  const y0 = p.position.y;
  let max = y0;
  for (let i = 0; i < 40; i++) { p.step(0.05); p.keys.delete('Space'); max = Math.max(max, p.position.y); }
  const h = max - y0;
  assert.ok(h > 1.15 && h < 1.4, `hauteur de saut ${h.toFixed(2)}`);
  assert.equal(p.position.y, y0, 'retombe sur la plateforme');
});

test('accroupi : ne tombe pas du bord', () => {
  const p = platform();
  p.yaw = Math.PI / 2; // vers -X, bord de la plateforme à x = -2
  p.keys = new Set(['KeyW', 'ShiftLeft']);
  for (let i = 0; i < 100; i++) p.step(0.05);
  assert.equal(p.position.y, 250);
  assert.ok(p.position.x > -2.4, `x = ${p.position.x}`);
});

test('sans s\'accroupir, on tombe du bord', () => {
  const p = platform();
  p.yaw = Math.PI / 2;
  p.keys = new Set(['KeyW']);
  for (let i = 0; i < 100; i++) p.step(0.05);
  assert.ok(p.position.y < 249);
});

test('collision avec un mur : le joueur s\'arrête contre le bloc', () => {
  const blocks = [];
  for (let x = -2; x <= 2; x++) for (let z = -10; z <= 2; z++) blocks.push(`${x},249,${z}`);
  blocks.push('0,250,-3', '0,251,-3', '-1,250,-3', '1,250,-3', '-1,251,-3', '1,251,-3');
  const p = makePlayer(blocks);
  p.position.set(0.5, 250, 0.5); p.onGround = true;
  p.keys = new Set(['KeyW']); // yaw 0 -> vers -Z
  for (let i = 0; i < 60; i++) p.step(0.05);
  assert.ok(Math.abs(p.position.z - (-2 + 0.3)) < 0.01, `z = ${p.position.z}`);
});

test('modèle du joueur (3e personne) : construit et animé sans erreur', async () => {
  const { buildModel, animateModel, disposeModel } = await import('../src/entity/models.js');
  const m = buildModel('joueur');
  for (const s of [0, 0.5, 1]) {
    animateModel(m, { walk: s * 3, amount: s, headYaw: 0.3, headPitch: -0.2, time: s, attack: s, sneak: s, holding: true, eat: 0 });
  }
  for (const part of ['head', 'torso', 'armL', 'armR', 'legL', 'legR']) assert.ok(m.parts[part], part);
  assert.ok(m.parts.armR.rotation.x !== 0, 'le bras droit bouge');
  disposeModel(m);
});

test('eau : nager contre la berge et sauter permet de sortir de l\'eau', async () => {
  const { BLOCK } = await import('../src/world/blocks.js');
  // Bassin : eau de Y 58 à 62 pour x ≤ 0, berge pleine jusqu'à Y 62 (dessus à 63) pour x ≥ 1.
  const k = (x, y, z) => `${Math.floor(x)},${Math.floor(y)},${Math.floor(z)}`;
  const solid = new Set(), water = new Set();
  for (let x = -6; x <= 30; x++) for (let z = -3; z <= 3; z++) {
    solid.add(`${x},57,${z}`);
    for (let y = 58; y <= 62; y++) (x >= 1 ? solid : water).add(`${x},${y},${z}`);
  }
  const world = {
    isSolidAt: (x, y, z) => solid.has(k(x, y, z)),
    getBlock: (x, y, z) => (solid.has(k(x, y, z)) ? 2 : water.has(k(x, y, z)) ? BLOCK.EAU : 0),
    isChunkReadyAt: () => true,
  };
  const p = new Player(new THREE.PerspectiveCamera(), world, { addEventListener() {} });
  p.frozen = false; p.updateTarget = () => {}; p.updateActions = () => {};
  p.setMode('survie');
  p.position.set(-1.5, 61.6, 0.5); // à la surface, la tête hors de l'eau
  p.yaw = -Math.PI / 2; // vers +X (la berge)
  p.pitch = 0;
  p.keys = new Set(['KeyW', 'Space']);
  for (let i = 0; i < 20 * 4; i++) p.step(0.05);
  assert.ok(p.position.x > 1.2 && p.position.y >= 63 - 1e-6, `sorti de l'eau : (${p.position.x.toFixed(2)}, ${p.position.y.toFixed(2)})`);
});

test('modèle du joueur : gestes d\'arme (taille, coup de hache, estoc, arc, arbalète, bouclier, boire)', async () => {
  const { buildModel, animateModel, disposeModel } = await import('../src/entity/models.js');
  const m = buildModel('joueur');
  const base = { walk: 0, amount: 0, headYaw: 0, headPitch: 0, time: 0, attack: 1 };
  const armX = (extra) => { animateModel(m, { ...base, ...extra }); return m.parts.armR.rotation.x; };
  const rest = armX({});
  for (const kind of ['slash', 'chop', 'thrust', 'default']) {
    const x = armX({ attack: 0.5, swingKind: kind });
    assert.ok(Number.isFinite(x) && x < rest, `${kind} : le bras se lève`);
  }
  assert.ok(Math.abs(armX({ aim: 1 }) + Math.PI / 2) < 0.05, 'arc bandé : bras à l\'horizontale');
  assert.ok(armX({ block: 1 }) < rest - 0.5, 'bouclier levé');
  assert.ok(armX({ drink: 1 }) < rest - 1, 'boire : la fiole à la bouche');
  disposeModel(m);
});

test('armure dessinée sur le modèle du joueur : pièces ajoutées, retirées, inchangées sans modification', async () => {
  const { buildModel } = await import('../src/entity/models.js');
  const { applyArmor } = await import('../src/player/armorModel.js');
  const m = buildModel('joueur');
  assert.equal(applyArmor(m, [null, null, null, null]), true);
  assert.equal(m.armorMeshes.length, 0);
  applyArmor(m, [{ id: 'casque_fer', count: 1 }, { id: 'plastron_diamant', count: 1 }, null, { id: 'bottes_cuir', count: 1 }]);
  assert.equal(m.armorMaterials.length, 3);
  assert.ok(m.armorMeshes.length >= 10);
  assert.equal(applyArmor(m, [{ id: 'casque_fer', count: 1 }, { id: 'plastron_diamant', count: 1 }, null, { id: 'bottes_cuir', count: 1 }]), false);
  applyArmor(m, [null, null, null, null]);
  assert.equal(m.armorMeshes.length, 0);
});
