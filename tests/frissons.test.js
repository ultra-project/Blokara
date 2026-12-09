// Frissons : yeux luisants, peur, screamer (gameplay/frissons.js, ui/Screamer.js, audio/fearSounds.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SPECIES } from '../src/entity/species.js';
import { sampleFace, buildModel } from '../src/entity/models.js';
import {
  Frissons, isScary, threatLevel, screamerAllowed, eyeClusters, faceOf, SCREAMER_COOLDOWN, SCREAMER_WARMUP,
} from '../src/gameplay/frissons.js';
import { buildScreamerFace, composeScreamer } from '../src/ui/Screamer.js';
import * as fear from '../src/audio/fearSounds.js';
import { DEFAULT_OPTIONS } from '../src/ui/Options.js';

test('sampleFace : la face avant du zombie, avec ses deux yeux lumineux', () => {
  const f = sampleFace('zombie');
  assert.equal(f.W, 7);
  assert.equal(f.pixels.length, f.W * f.H);
  assert.equal(f.glow.length, 2);
  for (const g of f.glow) assert.ok(g.z > 0.2, 'sur la face avant');
  assert.equal(sampleFace('pas_un_monstre'), null);
  assert.equal(sampleFace('zombie', '', 'aile'), null);
  // Plus fin : les peintures en pixels gardent leur dessin (toujours deux yeux, plus de pixels).
  const fine = sampleFace('zombie', '', 'head', 40);
  assert.ok(fine.W > f.W * 2);
  assert.ok(fine.glow.length > 2);
});

test('yeux : les monstres courants ont des yeux qui peuvent luire', () => {
  for (const type of ['zombie', 'squelette', 'araignee', 'rampeur', 'momie', 'noye', 'villageois_zombie']) {
    const eyes = eyeClusters(faceOf(type));
    assert.ok(eyes.length >= 1 && eyes.length <= 4, `${type} : ${eyes.length} yeux`);
  }
  assert.equal(eyeClusters(faceOf('zombie')).length, 2);
});

test('isScary : hostiles et neutres en colère, pas les petits ni les morts', () => {
  const player = {};
  assert.ok(isScary({ hostile: true }, player));
  assert.ok(!isScary({ hostile: true, dead: true }, player));
  assert.ok(!isScary({ hostile: true, baby: true }, player));
  assert.ok(!isScary({ hostile: false, base: {} }, player));
  assert.ok(isScary({ hostile: false, base: { neutral: true }, target: player }, player));
});

test('threatLevel : la peur monte quand le chasseur approche dans le noir', () => {
  assert.equal(threatLevel(5, 1, false), 0);
  assert.equal(threatLevel(30, 1, true), 0);
  assert.ok(threatLevel(3, 1, true) > threatLevel(10, 1, true));
  assert.ok(threatLevel(5, 1, true) > threatLevel(5, 0, true));
  assert.ok(threatLevel(0.5, 1, true) <= 1);
});

test('screamerAllowed : rare, dans le noir, de près, après être resté tapi dans le dos', () => {
  const ok = { enabled: true, survival: true, playTime: SCREAMER_WARMUP + 1, sinceLast: SCREAMER_COOLDOWN + 1, dark: 0.8, dist: 2.5, behindTime: 1.5, facingCos: 0.98 };
  assert.ok(screamerAllowed(ok));
  assert.ok(!screamerAllowed({ ...ok, enabled: false }), 'option coupée');
  assert.ok(!screamerAllowed({ ...ok, survival: false }), 'créatif');
  assert.ok(!screamerAllowed({ ...ok, playTime: 10 }), 'pas dès le début');
  assert.ok(!screamerAllowed({ ...ok, sinceLast: 30 }), 'pas deux de suite');
  assert.ok(!screamerAllowed({ ...ok, dark: 0.1 }), 'pas en plein jour');
  assert.ok(!screamerAllowed({ ...ok, dist: 8 }), 'trop loin');
  assert.ok(!screamerAllowed({ ...ok, behindTime: 0.1 }), 'pas resté tapi');
  assert.ok(!screamerAllowed({ ...ok, facingCos: 0.3 }), 'pas encore face à lui');
});

test('Screamer : visage agrandi en carrés, mâchoire qui s\'ouvre sur des crocs', () => {
  const f = buildScreamerFace(sampleFace('zombie'));
  assert.equal(f.w, 28);
  assert.equal(f.eyes.length, 2);
  assert.ok(f.jawRow > Math.max(...f.eyes.map((e) => e.y)), 'la mâchoire est sous les yeux');
  const H = f.h + f.jawMax;
  const img = { data: new Uint8ClampedArray(f.w * H * 4) }, ghost = { data: new Uint8ClampedArray(f.w * H * 4) };
  const filled = () => { let n = 0; for (let i = 3; i < img.data.length; i += 4) if (img.data[i]) n++; return n; };
  composeScreamer(f, img, ghost, { open: 0, veins: 0, dissolve: 0, seed: 1 });
  const closed = filled();
  assert.equal(closed, f.w * f.h);
  composeScreamer(f, img, ghost, { open: 1, veins: 1, dissolve: 0, seed: 1 });
  assert.ok(filled() > closed, 'la gueule ouverte agrandit le visage');
  composeScreamer(f, img, ghost, { open: 1, veins: 1, dissolve: 0.9, seed: 1 });
  assert.ok(filled() < closed * 0.4, 'il s\'effrite');
  // Visage sans yeux lumineux : on lui en invente deux, rouges.
  const blank = buildScreamerFace({ W: 7, H: 7, pixels: Array.from({ length: 49 }, () => [120, 110, 100, false]) });
  assert.equal(blank.eyes.length, 2);
});

test('Sons de la peur : toutes les recettes sont des fonctions', () => {
  for (const name of ['screamSound', 'stingerSound', 'distantScreamSound', 'creepStepsSound', 'breathSound', 'scratchSound', 'fearHeartSound']) {
    assert.equal(typeof fear[name], 'function', name);
  }
});

test('Options : les screamers sont actifs par défaut et se coupent', () => {
  assert.equal(DEFAULT_OPTIONS.screamers, true);
  const fr = new Frissons({ entities: { mobs: [] }, player: { mode: 'survie' }, camera: new THREE.PerspectiveCamera(), world: null, cycle: null });
  fr.setOptions({ screamers: false });
  assert.equal(fr.enabled, false);
  fr.setOptions({ screamers: true });
  assert.equal(fr.enabled, true);
});

test('Frissons : yeux accrochés à la tête, allumés dans le noir en chasse, éteints au soleil', () => {
  const player = { mode: 'survie', dead: false, eye: new THREE.Vector3(0, 1.6, 0) };
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 1.6, 0);
  camera.lookAt(0, 1.6, 10);
  camera.updateMatrixWorld();
  const model = buildModel('zombie');
  model.key = '';
  model.group.position.set(0, 0, 6);
  const mob = { id: 1, type: 'zombie', hostile: true, base: SPECIES.zombie, spec: SPECIES.zombie, model, brightness: 0.05, target: player };
  const fr = new Frissons({ entities: { mobs: [mob], lineOfSight: () => true }, player, camera, world: null, cycle: null });
  fr.update(0.05);
  const eyes = model.parts.head.children.find((c) => c.name === 'frissons-yeux');
  assert.ok(eyes, 'halos accrochés à la tête');
  assert.ok(eyes.visible);
  assert.ok(eyes.children[1].material.opacity > 0.5, 'le cœur de l\'œil brille');
  assert.equal(fr.state.get(mob).twitch > 0, true, 'la tête se tord au repérage');
  for (let i = 0; i < 40; i++) fr.update(0.05);
  assert.ok(fr.threat > 0.2, 'la peur monte');
  mob.brightness = 1;
  fr.update(0.05);
  assert.equal(eyes.visible, false, 'éteints en plein jour');
  mob.dead = true;
  fr.update(0.05);
  assert.equal(eyes.visible, false);
});

test('Frissons : le monstre tapi dans le dos saute au visage quand on se retourne (sans document : pas d\'écran)', () => {
  const player = { mode: 'survie', dead: false, eye: new THREE.Vector3(0, 1.6, 0) };
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 1.6, 0);
  camera.lookAt(0, 1.6, 10); // regarde vers +Z
  camera.updateMatrixWorld();
  const model = buildModel('zombie');
  model.key = '';
  model.group.position.set(0, 0, -2.2); // dans son dos
  const mob = { id: 2, type: 'zombie', hostile: true, base: SPECIES.zombie, spec: SPECIES.zombie, model, brightness: 0.05, target: player };
  const fr = new Frissons({ entities: { mobs: [mob], lineOfSight: () => true }, player, camera, world: null, cycle: null });
  fr.playTime = SCREAMER_WARMUP + 10;
  let calls = 0;
  fr.scream = () => { calls++; fr.lastScreamer = fr.time; return true; };
  const random = Math.random;
  Math.random = () => 0.01;
  try {
    for (let i = 0; i < 30; i++) fr.update(0.05); // 1,5 s tapi
    assert.equal(calls, 0);
    camera.lookAt(0, 1.6, -10); // il se retourne
    camera.updateMatrixWorld();
    fr.update(0.05);
    assert.equal(calls, 1);
    fr.update(0.05);
    assert.equal(calls, 1, 'une seule fois');
  } finally { Math.random = random; }
});
