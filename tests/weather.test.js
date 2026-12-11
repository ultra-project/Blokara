// Météo : états, transitions progressives, précipitations selon le biome, feu éteint par la pluie,
// sauvegarde, commande /meteo (gameplay/weather.js) ; sons du tonnerre (audio/weatherSounds.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WeatherState, PRECIP, precipitationFor, isRainingAt, weatherRef, SNOW_LINE, DURATIONS } from '../src/gameplay/weather.js';
import { runCommand } from '../src/gameplay/commands.js';
import { SOUND_SPEED } from '../src/audio/weatherSounds.js';
import { PRECIP_BUDGET } from '../src/render/Weather.js';
import { QUALITY_IDS } from '../src/render/Quality.js';
import { TerrainGenerator } from '../src/world/TerrainGenerator.js';
import { BIOMES } from '../src/world/features/biomes.js';

/** Générateur pseudo-aléatoire reproductible. */
function seq(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const run = (w, seconds, ctx = {}, step = 0.25) => { for (let t = 0; t < seconds; t += step) w.update(step, ctx); };

test('précipitations : neige dans le froid et en altitude, sable au désert, pluie ailleurs', () => {
  assert.equal(precipitationFor('plaines', 0.1, 70), PRECIP.RAIN);
  assert.equal(precipitationFor('foret', 0.1, 70), PRECIP.RAIN);
  assert.equal(precipitationFor('jungle', 0.5, 70), PRECIP.RAIN);
  assert.equal(precipitationFor('plaines_enneigees', 0, 70), PRECIP.SNOW);
  assert.equal(precipitationFor('taiga_enneigee', 0, 70), PRECIP.SNOW);
  assert.equal(precipitationFor('pics_enneiges', 0, 200), PRECIP.SNOW);
  assert.equal(precipitationFor('montagnes', 0.1, SNOW_LINE + 5), PRECIP.SNOW, 'au-dessus de la limite des neiges');
  assert.equal(precipitationFor('taiga', -0.6, 80), PRECIP.SNOW, 'température glaciale');
  assert.equal(precipitationFor('desert', 0.6, 70), PRECIP.DUST);
  assert.equal(precipitationFor('badlands', 0.6, 90), PRECIP.DUST);
});

test('chaque biome du générateur a son type de précipitation', () => {
  const g = new TerrainGenerator(4242);
  const seen = new Set();
  for (let x = -3000; x <= 3000; x += 150) {
    for (let z = -3000; z <= 3000; z += 150) {
      const o = g.sample(x, z);
      const p = precipitationFor(BIOMES[o.b], o.t, o.h);
      assert.ok([PRECIP.RAIN, PRECIP.SNOW, PRECIP.DUST].includes(p));
      seen.add(p);
    }
  }
  assert.ok(seen.has(PRECIP.RAIN) && seen.size >= 2, 'un grand monde connaît plusieurs climats');
});

test('le temps change progressivement : nuages, puis pluie ; la pluie cesse avant que le ciel ne se dégage', () => {
  const w = new WeatherState({ rng: seq(3) });
  w.set('pluie', 120);
  w.update(1);
  assert.ok(w.clouds > 0 && w.clouds < 0.1, 'les nuages arrivent doucement');
  assert.ok(w.rain <= w.clouds, 'jamais de pluie sans nuages');
  run(w, 60);
  assert.ok(w.clouds > 0.99, 'ciel couvert après une minute');
  assert.ok(w.rain > 0.3, 'il pleut');
  // Fin de l'averse : la pluie s'arrête d'abord, le ciel reste couvert un moment.
  run(w, 55);
  assert.ok(w.rain < 0.6 && w.clouds > 0.8, `pluie ${w.rain}, nuages ${w.clouds}`);
  run(w, 120);
  assert.equal(w.state, 'clair');
  assert.equal(w.rain, 0);
  assert.ok(w.clouds < 0.2, 'le ciel se dégage');
});

test('le cycle naturel alterne temps clair et intempéries, avec des orages', () => {
  const w = new WeatherState({ rng: seq(11) });
  const states = new Set();
  let wetMax = 0;
  for (let t = 0; t < 60 * 60 * 6; t += 1) { w.update(1, { daylight: 1, raining: true }); states.add(w.state); wetMax = Math.max(wetMax, w.wet); }
  assert.deepEqual([...states].sort(), ['clair', 'orage', 'pluie']);
  assert.ok(wetMax > 0.9, 'le sol finit trempé');
  assert.ok(DURATIONS.clear[0] > DURATIONS.rain[0], 'le beau temps dure plus longtemps que la pluie');
  assert.ok(DURATIONS.clear[0] >= 20 * 60, 'au moins 20 minutes de beau temps entre deux pluies');
});

test('il pleut rarement : une averse pour plusieurs dizaines de minutes de beau temps', () => {
  const w = new WeatherState({ rng: seq(3) });
  let clear = 0;
  for (let t = 0; t < 60 * 60 * 10; t++) { w.update(1, { daylight: 1 }); if (w.state === 'clair') clear++; }
  assert.ok(clear / (60 * 60 * 10) > 0.7, `beau temps ${Math.round(clear / 360)} % du temps`);
});

test('éclairs seulement pendant l\'orage, à quelques secondes d\'intervalle', () => {
  const w = new WeatherState({ rng: seq(5) });
  let strikes = 0;
  w.onStrike(() => strikes++);
  w.set('pluie', 600);
  run(w, 300);
  assert.equal(strikes, 0, 'pas d\'éclair sous une simple pluie');
  w.set('orage', 600);
  run(w, 300);
  assert.ok(strikes >= 10 && strikes <= 120, `${strikes} éclairs en 5 minutes`);
});

test('le sol se mouille sous la pluie et sèche ensuite ; la neige s\'amasse sous la neige', () => {
  const w = new WeatherState({ rng: seq(2) });
  w.set('pluie', 400); w.locked = true;
  run(w, 200, { daylight: 1, raining: true });
  assert.ok(w.wet > 0.9);
  assert.equal(w.snow, 0);
  w.set('clair'); w.locked = true;
  run(w, 600, { daylight: 1, raining: true });
  assert.ok(w.wet < 0.05, 'sec après dix minutes de soleil');
  // Au désert : ni mouillé, ni enneigé.
  const d = new WeatherState({ rng: seq(2) });
  d.set('pluie', 400); d.locked = true;
  run(d, 200, { daylight: 1, raining: false, snowing: false });
  assert.equal(d.wet, 0);
  assert.equal(d.snow, 0);
  // En montagne : la neige tient.
  const n = new WeatherState({ rng: seq(2) });
  n.set('pluie', 400); n.locked = true;
  run(n, 300, { daylight: 1, raining: false, snowing: true });
  assert.ok(n.snow > 0.9 && n.wet === 0);
});

test('sauvegarde : l\'état revient tel quel', () => {
  const w = new WeatherState({ rng: seq(9) });
  w.set('orage', 300);
  run(w, 40, { raining: true });
  const copy = new WeatherState({ rng: seq(1) });
  copy.restore(JSON.parse(JSON.stringify(w.serialize())));
  assert.equal(copy.state, 'orage');
  assert.ok(Math.abs(copy.rain - w.rain) < 0.01 && Math.abs(copy.clouds - w.clouds) < 0.01 && Math.abs(copy.wet - w.wet) < 0.01);
  copy.restore({ state: 'neige?' }); // sauvegarde abîmée : ignorée
  assert.equal(copy.state, 'orage');
});

test('/meteo change le temps ; refusée hors de la surface', () => {
  const state = new WeatherState({ rng: seq(4) });
  const weather = { state, set: (k, s) => state.set(k, s) };
  assert.ok(runCommand('/meteo orage 120', { weather }).ok);
  assert.equal(state.state, 'orage');
  assert.equal(Math.round(state.timer), 120);
  assert.ok(runCommand('/weather clear', { weather }).ok);
  assert.equal(state.state, 'clair');
  assert.ok(runCommand('/meteo', { weather }).text.includes('clair'));
  assert.equal(runCommand('/meteo grêle', { weather }).ok, false);
  assert.equal(runCommand('/meteo pluie', {}).ok, false);
});

test('la pluie éteint ce qui est sous le ciel, pas ce qui est abrité ni ce qui est au désert', () => {
  const g = new TerrainGenerator(4242);
  // Une colonne de pluie et une de sable.
  let wet = null, dry = null;
  for (let x = -4000; x < 4000 && (!wet || !dry); x += 97) {
    const o = g.sample(x, 300);
    const p = precipitationFor(BIOMES[o.b], o.t, o.h);
    if (p === PRECIP.RAIN && !wet) wet = { x, y: o.h + 1 };
    if (p === PRECIP.DUST && !dry) dry = { x, y: o.h + 1 };
  }
  assert.ok(wet && dry);
  const world = (sky) => ({ generator: g, getSkyLight: () => sky });
  const state = new WeatherState();
  state.rain = 1; state.clouds = 1;
  weatherRef.current = state;
  try {
    assert.equal(isRainingAt(world(15), wet.x, wet.y, 300), true);
    assert.equal(isRainingAt(world(13), wet.x, wet.y, 300), false, 'sous un toit');
    assert.equal(isRainingAt(world(15), dry.x, dry.y, 300), false, 'au désert');
    state.rain = 0;
    assert.equal(isRainingAt(world(15), wet.x, wet.y, 300), false, 'temps sec');
  } finally {
    weatherRef.current = null;
  }
  assert.equal(isRainingAt(world(15), wet.x, wet.y, 300), false, 'hors de la surface : jamais de pluie');
});

test('budget de gouttes pour chaque niveau de qualité, croissant ; tonnerre au retard du son', () => {
  let prev = 0;
  for (const id of QUALITY_IDS) {
    assert.ok(PRECIP_BUDGET[id] > prev, id);
    prev = PRECIP_BUDGET[id];
  }
  assert.ok(PRECIP_BUDGET['tres-bas'] <= 1500, 'les petites machines restent fluides');
  assert.ok(Math.abs(170 / SOUND_SPEED - 0.5) < 0.01, '170 blocs : une demi-seconde');
});
