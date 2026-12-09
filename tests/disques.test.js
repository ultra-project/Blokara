// Lot 5a : disques de musique (titres et morceaux originaux), fragments de disque, tourne-disque.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/items/items.js';
import { MOODS, composePiece } from '../src/audio/music.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { LOOT_TABLES } from '../src/world/structures/index.js';
import { itemCategory } from '../src/items/categories.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const ALL_DISCS = Object.values(ITEMS).filter((it) => it.kind === 'disc');
// Disques composés par le code (les disques enregistrés, comme « Joan », jouent un fichier).
const DISCS = ALL_DISCS.filter((it) => !it.disc.src);

test('21 disques composés, chacun avec un titre original, une ambiance connue et une graine propre', () => {
  assert.equal(DISCS.length, 21);
  const seeds = new Set();
  for (const d of DISCS) {
    assert.ok(MOODS[d.disc.mood], `${d.key} : ambiance ${d.disc.mood}`);
    assert.equal(d.stack, 1);
    assert.match(fr[`item.${d.key}`], /^Disque de musique : /);
    assert.match(en[`item.${d.key}`], /^Music disc: /);
    seeds.add(d.disc.seed);
    assert.equal(itemCategory(d.key), 'fonctionnels');
  }
  assert.equal(seeds.size, DISCS.length);
});

test('chaque disque compose un morceau différent et déterministe', () => {
  const first = new Set();
  for (const d of DISCS) {
    const a = composePiece(d.disc.mood, d.disc.seed), b = composePiece(d.disc.mood, d.disc.seed);
    assert.ok(a.events.length > 8 && a.duration >= 50, d.key);
    assert.deepEqual(a.events.slice(0, 10), b.events.slice(0, 10));
    first.add(JSON.stringify(a.events.slice(0, 6)));
  }
  assert.equal(first.size, DISCS.length);
});

test('les disques se trouvent dans des coffres ; 9 fragments donnent le disque « Éclats »', () => {
  const inLoot = new Set(Object.values(LOOT_TABLES).flatMap((t) => t.entries.map((e) => e.item)));
  for (const d of DISCS) if (d.key !== 'disque_eclats') assert.ok(inLoot.has(d.key), d.key);
  assert.ok(inLoot.has('fragment_disque'));
  assert.equal(findRecipe(Array(9).fill('fragment_disque'), 3, 3)?.id, 'disque_eclats');
});

// --- Disque « Joan » : vrai fichier audio, rose, effets en cubes ------------------------------------
import { existsSync, statSync } from 'node:fs';
import { iconMask } from '../src/items/icons.js';
import { bandLevels, bassLevel, BeatDetector, BANDS, GLYPHS, squarePath, DiscFX } from '../src/render/discFX.js';

test('disque Joan : objet rose, fichier audio servi par le jeu, trouvable en coffre', () => {
  const joan = ITEMS.disque_joan;
  assert.equal(ALL_DISCS.length, 22);
  assert.equal(joan.kind, 'disc');
  assert.equal(joan.stack, 1);
  assert.equal(joan.disc.fx, 'joan');
  assert.match(joan.disc.src, /^audio\/.+\.mp3$/); // chemin relatif : marche aussi en sous-dossier (GitHub Pages)
  const file = new URL(`../public/${joan.disc.src}`, import.meta.url);
  assert.ok(existsSync(file) && statSync(file).size > 100_000);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(joan.icon.color.slice(i, i + 2), 16));
  assert.ok(r > 200 && b > g && r > b, 'rose');
  assert.equal(fr['item.disque_joan'], 'Disque de musique : Joan');
  assert.equal(en['item.disque_joan'], 'Music disc: Joan');
  assert.equal(itemCategory('disque_joan'), 'fonctionnels');
  const mask = iconMask('disque_joan');
  assert.equal(mask.length, 16);
  assert.ok(mask.every((row) => row.length === 16));
  assert.ok(mask.join('').includes('r'), 'un cœur sur l\'étiquette');
  const inLoot = new Set(Object.values(LOOT_TABLES).flatMap((t) => t.entries.map((e) => e.item)));
  assert.ok(inLoot.has('disque_joan'));
});

test('effets du disque Joan : bandes, graves et temps forts', () => {
  const silence = new Uint8Array(256);
  assert.ok(bandLevels(silence).every((v) => v === 0));
  const loud = new Uint8Array(256).fill(230);
  const lv = bandLevels(loud);
  assert.equal(lv.length, BANDS);
  assert.ok(lv.every((v) => v > 0.8 && v <= 1));
  assert.ok(bassLevel(loud) > 0.85);
  const beats = new BeatDetector();
  let n = 0;
  for (let i = 0; i < 240; i++) if (beats.push(i % 30 === 0 ? 0.9 : 0.2, 1 / 60)) n++; // un coup toutes les 0,5 s pendant 4 s
  assert.ok(n >= 7 && n <= 8, `${n} temps forts`);
  for (const rows of Object.values(GLYPHS)) assert.ok(rows.length === 7 && rows.every((r) => r.length === 7));
  const p = squarePath(0.125, 2);
  assert.deepEqual(p, [0, -2]); // milieu du premier côté
  assert.equal(Math.max(...[0, 0.3, 0.6, 0.9].map((s) => Math.max(...squarePath(s, 1).map(Math.abs)))), 1);
});

test('effets du disque Joan : spectacle autour du tourne-disque, puis tout s\'éteint', () => {
  const fx = new DiscFX(null);
  fx.start({ x: 10, y: 64, z: -3 });
  const spec = new Uint8Array(256);
  const cam = { position: { x: 14, y: 66, z: 0 } };
  for (let i = 0; i < 180; i++) {
    spec.fill(i % 20 < 3 ? 240 : 90); // grosse caisse régulière
    fx.update(1 / 60, spec, cam);
  }
  assert.ok(fx.mesh.count > 300, `${fx.mesh.count} cubes`);
  assert.ok(fx.glyphs.length > 0 && fx.beatCount > 3);
  fx.stop();
  for (let i = 0; i < 400; i++) fx.update(1 / 60, null, cam);
  assert.equal(fx.active, false);
  assert.equal(fx.mesh.count, 0);
  fx.dispose();
});
