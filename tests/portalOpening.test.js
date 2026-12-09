// Ouverture des portails en cinématique : géométrie du cadre, allumage différé, déroulé complet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { neighborChanged } from '../src/world/behaviors.js';
import { lightByPlayer, openFrame, setPortalOpener, PORTAL_TYPES } from '../src/gameplay/portal.js';
import {
  frameBasis, frameRing, ignitionDistances, planeDistance, easeOutBack,
  PortalOpening, FOURNAISE_TIMES, ELISE_TIMES,
} from '../src/render/portalOpening.js';
import { ParticleSystem } from '../src/render/particles.js';

function fakeWorld() {
  const m = new Map();
  const w = {
    getBlock: (x, y, z) => m.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) {
      if (n) m.set(`${x},${y},${z}`, n); else m.delete(`${x},${y},${z}`);
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const num = w.getBlock(x + dx, y + dy, z + dz);
        if (num) neighborChanged({ world: w, x: x + dx, y: y + dy, z: z + dz, num });
      }
      return true;
    },
    count: (key) => [...m.values()].filter((n) => BLOCK_DEFS[n].key === key).length,
  };
  return w;
}

/** Sol de pierre et cadre 4×5 (intérieur 2×3) posé dessus, dans le plan X, en z = 0. */
function scene(frameBlock = BLOCK.OBSIDIENNE) {
  const w = fakeWorld();
  for (let x = -6; x <= 9; x++) for (let z = -10; z <= 10; z++) w.setBlock(x, 9, z, BLOCK.PIERRE);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    if (i === 0 || i === 3 || j === 0 || j === 4) w.setBlock(i, 10 + j, 0, frameBlock);
  }
  return w;
}

const F = { axis: 'x', x0: 1, y0: 11, z0: 0, w: 2, h: 3 };

test('repère et tour du cadre', () => {
  const b = frameBasis(F);
  assert.deepEqual(b.center, { x: 2, y: 12.5, z: 0.5 });
  assert.deepEqual(b.normal, { x: 0, y: 0, z: 1 });
  const ring = frameRing(F);
  assert.equal(ring.length, 2 * (F.w + 2) + 2 * F.h);
  const w = scene();
  for (const c of ring) assert.equal(w.getBlock(c.x, c.y, c.z), BLOCK.OBSIDIENNE, `${c.x},${c.y},${c.z}`);
  assert.equal(new Set(ring.map((c) => `${c.x},${c.y}`)).size, ring.length);
  // Les flammes partent du bloc allumé et se rejoignent à l'opposé.
  const d = ignitionDistances(ring, { x: 1.5, y: 10.5, z: 0.5 });
  assert.equal(d[ring.findIndex((c) => c.x === 1 && c.y === 10)], 0);
  assert.equal(Math.max(...d), Math.floor(ring.length / 2));
  assert.ok(planeDistance(b, { x: 2, y: 11, z: 4 }) > 0 && planeDistance(b, { x: 2, y: 11, z: -4 }) < 0);
  assert.equal(easeOutBack(0), 0);
  assert.ok(Math.abs(easeOutBack(1) - 1) < 1e-9);
});

test('allumage par le joueur : sans animation, remplissage immédiat ; avec, différé', () => {
  const w = scene();
  assert.ok(lightByPlayer(w, 1, 11, 0, PORTAL_TYPES.fournaise, null));
  assert.equal(w.count('portail_fournaise'), 6);

  const w2 = scene();
  let asked = null;
  setPortalOpener((ctx) => { asked = ctx; return true; });
  try {
    const f = lightByPlayer(w2, 1, 11, 0, PORTAL_TYPES.fournaise, null);
    assert.deepEqual(f, F);
    assert.equal(asked.type, PORTAL_TYPES.fournaise);
    assert.equal(w2.count('portail_fournaise'), 0);
    assert.ok(openFrame(w2, f, PORTAL_TYPES.fournaise));
    assert.equal(w2.count('portail_fournaise'), 6);
  } finally {
    setPortalOpener(null);
  }
  // Cadre cassé avant la fin de l'animation : rien ne s'ouvre.
  const w3 = scene();
  w3.setBlock(0, 12, 0, 0);
  assert.equal(openFrame(w3, F, PORTAL_TYPES.fournaise), null);
  assert.equal(w3.count('portail_fournaise'), 0);
});

function setup(w, at = new THREE.Vector3(2.5, 10, 4.5)) {
  const s = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
  const player = {
    position: at.clone(), velocity: new THREE.Vector3(), yaw: 0, pitch: 0, eye: at.clone().add(new THREE.Vector3(0, 1.6, 0)),
    target: { pos: new THREE.Vector3(1, 10, 0), normal: new THREE.Vector3(0, 1, 0) },
    updateCamera() { this.eye.copy(this.position).add(new THREE.Vector3(0, 1.6, 0)); camera.position.copy(this.eye); },
  };
  const particles = new ParticleSystem({ world: w });
  const po = new PortalOpening({ scene: s, camera, view: null, player, world: w, particles, audio: null }).install();
  return { s, camera, player, particles, po };
}

function run(po, seconds, onStep) {
  for (let t = 0; t < seconds; t += 1 / 60) { po.update(1 / 60); onStep?.(t); }
}

test('Fournaise : flammes, souffle qui repousse, puis portail ouvert', () => {
  const w = scene();
  const { s, player, particles, po } = setup(w);
  const before = s.children.length;
  try {
    assert.ok(lightByPlayer(w, 1, 11, 0, PORTAL_TYPES.fournaise, player));
    assert.ok(po.busy);
    assert.equal(w.count('portail_fournaise'), 0);
    let pushed = 0, pulled = 0, last = 0;
    run(po, FOURNAISE_TIMES.fill - 0.1, () => {
      pushed = Math.max(pushed, player.velocity.z - last); // saut de vitesse d'une image à l'autre
      pulled = Math.min(pulled, player.velocity.z);
      last = player.velocity.z;
    });
    assert.ok(particles.count > 50, 'des flammes et des braises');
    assert.ok(pulled < -0.5, 'l’aspiration attire le joueur vers le portail');
    assert.ok(pushed > 1, 'le rugissement repousse le joueur, loin du portail');
    assert.equal(w.count('portail_fournaise'), 0);
    run(po, FOURNAISE_TIMES.end - FOURNAISE_TIMES.fill + 0.3);
    assert.equal(po.busy, false);
    assert.equal(w.count('portail_fournaise'), 6);
    assert.equal(s.children.length, before, 'plus rien de l’animation dans la scène');
  } finally {
    po.dispose();
  }
});

test('Fournaise : cadre cassé pendant l’animation, le portail ne s’ouvre pas', () => {
  const w = scene();
  const { player, po } = setup(w);
  try {
    lightByPlayer(w, 1, 11, 0, PORTAL_TYPES.fournaise, player);
    run(po, 1);
    w.setBlock(3, 12, 0, 0);
    run(po, FOURNAISE_TIMES.end + 0.5);
    assert.equal(po.busy, false);
    assert.equal(w.count('portail_fournaise'), 0);
  } finally {
    po.dispose();
  }
});

test('Élise : cinématique, le joueur finit devant le portail ouvert', () => {
  const w = scene(BLOCK.BIBLIOTHEQUE);
  const { player, camera, po } = setup(w, new THREE.Vector3(3.2, 10, 3.5));
  try {
    assert.ok(lightByPlayer(w, 1, 11, 0, PORTAL_TYPES.elise, player));
    assert.equal(player.cinematic, true);
    run(po, ELISE_TIMES.camIn + 0.1);
    // Caméra de spectateur : loin des yeux, de côté.
    assert.ok(camera.position.distanceTo(player.eye) > 3);
    run(po, ELISE_TIMES.impact - ELISE_TIMES.camIn);
    assert.equal(w.count('portail_elise'), 0);
    run(po, ELISE_TIMES.end + 1);
    assert.equal(po.busy, false);
    assert.equal(player.cinematic, false);
    assert.equal(w.count('portail_elise'), 6);
    // Devant le portail, face à lui (regard vers −Z).
    assert.ok(player.position.z > 0.9 && player.position.z < 3, `z = ${player.position.z}`);
    assert.ok(player.position.x >= 1 && player.position.x <= 3);
    assert.ok(Math.abs(Math.sin(player.yaw)) < 1e-9 && Math.cos(player.yaw) > 0);
  } finally {
    po.dispose();
  }
});
