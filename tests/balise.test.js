// Balise : pyramide, faisceau (verre teinté, blocs opaques), pouvoirs, ondes et effets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../src/gameplay/index.js';
import { BASES, BLOCK_DEFS } from '../src/world/blocks.js';
import { BlockEntities, CONTAINER_TYPES } from '../src/gameplay/BlockEntities.js';
import { RECIPES } from '../src/gameplay/crafting.js';
import { Vitals } from '../src/player/Vitals.js';
import { speedFactor, strengthBonus, hasteFactor, jumpFactor } from '../src/gameplay/potions.js';
import {
  pyramidLevel, beamPath, beaconEffects, powersFor, validChoice, chooseBeaconPowers, tickBeacons, litBeacons, beaconRange, PULSE_SECONDS,
} from '../src/gameplay/balise.js';
import { useBlock } from '../src/world/behaviors.js';
import { modelBoxes } from '../src/world/mesher.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const num = (key) => BASES[key].first;

function makeWorld() {
  const blocks = new Map();
  return {
    blocks,
    getBlock: (x, y, z) => blocks.get(`${x},${y},${z}`) ?? 0,
    setBlock(x, y, z, n) { blocks.set(`${x},${y},${z}`, n); return true; },
  };
}

/** Pyramide de `levels` étages sous (0, 64, 0), balise posée dessus. */
function buildPyramid(world, levels, key = 'bloc_fer') {
  for (let k = 1; k <= levels; k++) {
    for (let dx = -k; dx <= k; dx++) for (let dz = -k; dz <= k; dz++) world.setBlock(dx, 64 - k, dz, num(k % 2 ? key : 'bloc_or'));
  }
  world.setBlock(0, 64, 0, num('balise'));
}

function makePlayer(world, bes) {
  return { world, blockEntities: bes, vitals: new Vitals(), position: { x: 3, y: 65, z: 2 }, creative: false, opened: null, onOpenScreen(kind, be) { this.opened = { kind, be }; } };
}

test('balise : bloc, modèle, recette avec l\'étoile de la Fournaise, noms', () => {
  const d = BLOCK_DEFS[num('balise')];
  assert.equal(d.model, 'beacon');
  assert.equal(d.light, 15);
  assert.equal(modelBoxes(d).length, 3);
  assert.equal(CONTAINER_TYPES[num('balise')], 'balise');
  const r = RECIPES.shaped.find((x) => x.result.id === 'balise');
  assert.ok(r && Object.values(r.key).includes('etoile_fournaise') && Object.values(r.key).includes('obsidienne'));
  assert.ok(fr['block.balise'] && en['block.balise']);
});

test('balise : niveau de la pyramide (étages pleins, métaux mélangés)', () => {
  for (let lvl = 0; lvl <= 4; lvl++) {
    const w = makeWorld();
    buildPyramid(w, lvl);
    assert.equal(pyramidLevel(w, 0, 64, 0), lvl);
  }
  const w = makeWorld();
  buildPyramid(w, 3);
  w.setBlock(2, 62, -2, num('pierre'));          // un trou au 2e étage
  assert.equal(pyramidLevel(w, 0, 64, 0), 1);
});

test('balise : faisceau coupé par un bloc opaque, coloré par le verre teinté', () => {
  const w = makeWorld();
  buildPyramid(w, 1);
  assert.deepEqual(beamPath(w, 0, 64, 0).length, 1);
  w.setBlock(0, 70, 0, num('verre'));
  assert.equal(beamPath(w, 0, 64, 0).length, 1, 'le verre clair laisse passer sans colorer');
  w.setBlock(0, 72, 0, num('verre_rouge'));
  w.setBlock(0, 75, 0, num('verre_bleu'));
  const path = beamPath(w, 0, 64, 0);
  assert.equal(path.length, 3);
  const red = BLOCK_DEFS[num('verre_rouge')].top, blue = BLOCK_DEFS[num('verre_bleu')].top;
  assert.deepEqual(path[1].color, red);
  assert.ok(Math.abs(path[2].color[2] - (red[2] + blue[2]) / 2) < 1e-9, 'deux verres : couleurs mélangées');
  w.setBlock(0, 90, 0, num('pierre'));
  assert.equal(beamPath(w, 0, 64, 0), null);
});

test('balise : pouvoirs offerts par niveau et second pouvoir au niveau 4', () => {
  assert.deepEqual(powersFor(1).primary, ['rapidite', 'celerite']);
  assert.deepEqual(powersFor(3).primary, ['rapidite', 'celerite', 'resistance', 'saut', 'force']);
  assert.deepEqual(powersFor(3).secondary, []);
  assert.deepEqual(powersFor(4, 'force').secondary, ['regeneration', 'force']);
  assert.ok(!validChoice(1, 'force'));
  assert.ok(validChoice(4, 'force', 'force'));
  assert.deepEqual(beaconEffects({ level: 4, primary: 'force', secondary: 'force' }), [{ type: 'force', level: 2 }]);
  assert.deepEqual(beaconEffects({ level: 4, primary: 'saut', secondary: 'regeneration' }).map((e) => e.type), ['saut', 'regeneration']);
  assert.deepEqual(beaconEffects({ level: 2, primary: 'force' }), [], 'pouvoir au-dessus du niveau : rien');
  assert.equal(beaconRange(4), 50);
});

test('balise : clic droit ouvre l\'écran, le choix l\'allume, les ondes donnent les pouvoirs à portée', () => {
  const w = makeWorld();
  buildPyramid(w, 4);
  const bes = new BlockEntities();
  const pl = makePlayer(w, bes);
  assert.ok(useBlock({ world: w, player: pl, x: 0, y: 64, z: 0, num: num('balise') }));
  assert.equal(pl.opened.kind, 'balise');
  const be = pl.opened.be;
  assert.equal(be.level, 4);
  assert.ok(!be.active, 'pas de pouvoir choisi : éteinte');
  const seen = [];
  const offs = ['beacon:activate', 'beacon:pulse', 'beacon:deactivate'].map((n) => events.on(n, (e) => seen.push([n, e])));
  assert.ok(!chooseBeaconPowers(w, be, 'force', 'saut'), 'second pouvoir invalide');
  assert.ok(chooseBeaconPowers(w, be, 'rapidite', 'rapidite'));
  assert.ok(be.active);
  assert.equal(seen[0][0], 'beacon:activate');
  for (let i = 0; i < 30; i++) tickBeacons(bes, w, pl, 0.1);
  assert.ok(seen.some(([n, e]) => n === 'beacon:pulse' && e.hit));
  assert.equal(pl.vitals.effectLevel('rapidite'), 2);
  assert.ok(speedFactor(pl.vitals) > 1.6);
  assert.equal(litBeacons().length, 1);
  // Hors de portée : plus rien de nouveau.
  const far = makePlayer(w, bes);
  far.position = { x: 80, y: 65, z: 0 };
  for (let i = 0; i < PULSE_SECONDS * 10 + 5; i++) tickBeacons(bes, w, far, 0.1);
  assert.equal(far.vitals.effectLevel('rapidite'), 0);
  // Un bloc opaque au-dessus : la balise s'éteint.
  w.setBlock(0, 100, 0, num('pierre'));
  for (let i = 0; i < 12; i++) tickBeacons(bes, w, pl, 0.1);
  assert.ok(!be.active);
  assert.ok(seen.some(([n]) => n === 'beacon:deactivate'));
  offs.forEach((f) => f());
});

test('effets de la balise : célérité, résistance, force II, saut, régénération II', () => {
  const v = new Vitals();
  assert.equal(hasteFactor(v), 1);
  v.addEffect('celerite', 10);
  assert.ok(hasteFactor(v) > 1.2);
  v.addEffect('force', 10, { level: 2 });
  assert.equal(strengthBonus(v), 6);
  v.addEffect('saut', 10);
  assert.ok(jumpFactor(v) > 1.3);
  v.addEffect('resistance', 10);
  v.damage(10, 'mob');
  assert.equal(v.health, 12, 'résistance I : 10 → 8');
  v.addEffect('regeneration', 10, { level: 2 });
  v.health = 10;
  v.hunger = 10;
  v.tick(1.3, {});
  assert.equal(v.health, 11, 'régénération II : un point en 1,25 s');
});
