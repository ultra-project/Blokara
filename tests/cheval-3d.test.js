// Cheval en 3D : anatomie articulée, sabots au sol, allures animées, robes, barde ajustée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildModel, animateModel, disposeModel, horseEye } from '../src/entity/models.js';
import { VARIANTS } from '../src/entity/species.js';

const ROBES = VARIANTS.cheval.map(([k]) => k);
const pose = (o = {}) => ({ walk: 0, amount: 0, headYaw: 0, headPitch: 0, time: 1, attack: 1, ...o });

function bottomOf(model, name) {
  model.group.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(model.parts[name]).min.y;
}

test('cheval : anatomie articulée (encolure, tête, jambes à genou et jarret, queue en trois mèches)', () => {
  const m = buildModel('cheval', 'bai');
  for (const n of ['body', 'chest', 'croup', 'neck', 'neckUp', 'mane', 'head', 'muzzle', 'nose', 'chin', 'forelock', 'earL', 'earR', 'tail', 'tail2', 'tail3']) {
    assert.ok(m.parts[n], n);
  }
  for (const L of ['FL', 'FR', 'BL', 'BR']) for (const seg of ['leg', 'shin', 'fet', 'hoof']) assert.ok(m.parts[`${seg}${L}`], `${seg}${L}`);
  assert.equal(m.kind, 'horse');
  // La tête et la crinière suivent l'encolure.
  assert.equal(m.parts.head.parent, m.parts.neckUp);
  disposeModel(m);
});

test('cheval : les quatre sabots posent au sol, la tête dépasse le garrot', () => {
  const m = buildModel('cheval', 'alezan');
  animateModel(m, pose());
  for (const L of ['FL', 'FR', 'BL', 'BR']) assert.ok(Math.abs(bottomOf(m, `hoof${L}`)) < 0.04, `sabot ${L} : ${bottomOf(m, `hoof${L}`)}`);
  m.group.updateMatrixWorld(true);
  const head = new THREE.Box3().setFromObject(m.parts.head), withers = new THREE.Box3().setFromObject(m.parts.withers);
  assert.ok(head.max.y > withers.max.y + 0.2);
  disposeModel(m);
});

test('cheval : il broute le nez dans l\'herbe, galope, saute, sans valeur invalide', () => {
  const m = buildModel('cheval', 'gris');
  animateModel(m, pose({ graze: 1 }));
  m.group.updateMatrixWorld(true);
  assert.ok(new THREE.Box3().setFromObject(m.parts.nose).min.y < 0.3, 'le nez descend jusqu\'à l\'herbe');
  for (const s of [{ speed: 1.5 }, { speed: 3.5 }, { speed: 8.5 }, { speed: 8.5, airborne: true }]) {
    for (let w = 0; w < 7; w += 0.5) {
      animateModel(m, pose({ walk: w, amount: 1, ...s }));
      for (const j of Object.values(m.parts)) assert.ok(Number.isFinite(j.rotation.x) && Number.isFinite(j.position.y));
    }
  }
  disposeModel(m);
});

test('cheval : chaque robe se construit ; les yeux sont sur les côtés de la tête', () => {
  for (const k of ROBES) disposeModel(buildModel('cheval', k));
  for (const t of ['cheval_zombie', 'cheval_squelette']) disposeModel(buildModel(t));
  assert.equal(horseEye({ face: 'px', z: 0, y: 0.045 }), 'pupil');
  assert.equal(horseEye({ face: 'pz', z: 0, y: 0.045 }), null);
});
