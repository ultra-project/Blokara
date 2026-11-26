// Sons, musique et particules : logique pure, testée sans navigateur (pas de Web Audio ici).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, BLOCK_DEFS } from '../src/world/blocks.js';
import { soundMaterialOf, buildMaterialTable, SOUND_MATERIALS } from '../src/audio/materials.js';
import { VoicePool, RateLimiter } from '../src/audio/pools.js';
import { VolumeSettings, CATEGORIES, STORAGE_KEY } from '../src/audio/settings.js';
import { MATERIAL_SOUNDS } from '../src/audio/synth.js';
import { voiceKeyFor, hash01, KNOWN_VOICES } from '../src/audio/mobVoices.js';
import { composePiece, MOODS, MusicDirector, SILENCE } from '../src/audio/music.js';
import { Surroundings } from '../src/audio/surroundings.js';
import { AudioEngine } from '../src/audio/AudioEngine.js';
import { encodeWav } from '../src/audio/offline.js';
import { ParticlePool, ParticleSystem, bindParticleEvents, FLAG } from '../src/render/particles.js';

// --- Matériaux sonores -----------------------------------------------------------------------------

test('matériau sonore : un échantillon de blocs', () => {
  const expected = {
    PIERRE: 'pierre', PIERRE_TAILLEE: 'pierre', MINERAI_FER: 'pierre', BRIQUES: 'pierre', FOURNEAU: 'pierre',
    OBSIDIENNE: 'pierre', BLOC_CHARBON: 'pierre',
    PLANCHES_CHENE: 'bois', BUCHE_CHENE: 'bois', ETABLI: 'bois', COFFRE: 'bois', PORTE_CHENE: 'bois', TORCHE: 'bois',
    TERRE: 'terre', TERRE_LABOUREE: 'terre', ARGILE: 'terre',
    GRAVIER: 'gravier',
    SABLE: 'sable', SABLE_ROUGE: 'sable',
    BLOC_HERBE: 'herbe', BOTTE_FOIN: 'herbe',
    FEUILLES_CHENE: 'plante', HERBE_HAUTE: 'plante', COQUELICOT: 'plante', CULTURE_BLE: 'plante', CACTUS: 'plante',
    VERRE: 'verre', VITRE: 'verre', GLACE: 'verre', PIERRE_LUMINEUSE: 'verre',
    LAINE_BLANCHE: 'laine', LAINE_ROSE: 'laine', LIT: 'laine',
    BLOC_NEIGE: 'neige', COUCHE_NEIGE: 'neige',
    BLOC_FER: 'metal', BLOC_OR: 'metal', BARREAUX_FER: 'metal', LANTERNE: 'metal',
    EAU: 'liquide', LAVE: 'liquide',
  };
  for (const [name, material] of Object.entries(expected)) {
    assert.notEqual(BLOCK[name], undefined, `bloc ${name} absent du registre`);
    assert.equal(soundMaterialOf(BLOCK_DEFS[BLOCK[name]]), material, name);
  }
});

test('matériau sonore : air muet, tous les blocs couverts, chaque matériau a un timbre', () => {
  assert.equal(soundMaterialOf(BLOCK_DEFS[BLOCK.AIR]), null);
  assert.equal(soundMaterialOf(undefined), null);
  const table = buildMaterialTable(BLOCK_DEFS);
  assert.equal(table.length, BLOCK_DEFS.length);
  table.forEach((material, num) => {
    if (BLOCK_DEFS[num].layer === 'air') return;
    assert.ok(SOUND_MATERIALS.includes(material), `${BLOCK_DEFS[num].stateKey} → ${material}`);
  });
  for (const material of SOUND_MATERIALS) assert.ok(MATERIAL_SOUNDS[material], `timbre manquant : ${material}`);
  // Les états d'un même bloc partagent le matériau.
  assert.equal(table[BLOCK.PORTE_CHENE], table[BLOCK.PORTE_CHENE + 3]);
});

test('matériau sonore : blocs inconnus devinés par le nom puis par l\'outil', () => {
  assert.equal(soundMaterialOf({ key: 'verre_teinte_rouge', pattern: 'inconnu', layer: 'translucent' }), 'verre');
  assert.equal(soundMaterialOf({ key: 'tapis_bleu', pattern: 'inconnu', layer: 'cutout' }), 'laine');
  assert.equal(soundMaterialOf({ key: 'bloc_mystere', pattern: 'inconnu', layer: 'opaque', tool: 'hache' }), 'bois');
  assert.equal(soundMaterialOf({ key: 'bloc_mystere', pattern: 'inconnu', layer: 'opaque', tool: null }), 'pierre');
});

// --- Pool de voix ------------------------------------------------------------------------------------

test('pool de voix : jamais plus de voix que le plafond, libération à la fin', () => {
  const pool = new VoicePool(4);
  const released = [];
  for (let i = 0; i < 4; i++) assert.ok(pool.acquire(0, 1 + i, 1, (stolen) => released.push([i, stolen])));
  assert.equal(pool.active, 4);
  // Plein, même priorité : la voix qui finit le plus tôt est volée.
  assert.ok(pool.acquire(0.5, 9, 1, null));
  assert.equal(pool.active, 4);
  assert.deepEqual(released, [[0, true]]);
  assert.equal(pool.stolen, 1);
  // Les voix terminées sont libérées (release appelé une seule fois, sans « vol »).
  pool.sweep(3.5);
  assert.deepEqual(released, [[0, true], [1, false], [2, false]]);
  assert.equal(pool.active, 2);
  pool.sweep(100);
  assert.equal(pool.active, 0);
  assert.equal(released.length, 4);
});

test('pool de voix : un son peu important ne coupe pas un son important', () => {
  const pool = new VoicePool(2);
  let cut = 0;
  pool.acquire(0, 10, 5, () => cut++);
  pool.acquire(0, 10, 3, () => cut++);
  assert.equal(pool.acquire(1, 5, 1, null), null);
  assert.equal(pool.refused, 1);
  assert.equal(cut, 0);
  // Une demande plus prioritaire prend la voix la moins importante.
  assert.ok(pool.acquire(1, 5, 4, null));
  assert.equal(cut, 1);
  // Une voix déjà finie est réutilisée sans vol.
  const before = pool.stolen;
  assert.ok(pool.acquire(20, 21, 0, null));
  assert.equal(pool.stolen, before);
  for (let i = 0; i < 500; i++) pool.acquire(30 + i * 0.01, 40, 2, null);
  assert.ok(pool.active <= 2);
});

test('anti-rafale : au plus N sons identiques par fenêtre', () => {
  const limiter = new RateLimiter();
  let allowed = 0;
  for (let i = 0; i < 30; i++) if (limiter.allow('block:break', 1.0, 3, 0.06)) allowed++;
  assert.equal(allowed, 3);
  assert.ok(limiter.allow('player:step', 1.0, 3, 0.06), 'les clés sont indépendantes');
  assert.ok(limiter.allow('block:break', 1.1, 3, 0.06), 'la fenêtre suivante rouvre');
});

// --- Volumes -----------------------------------------------------------------------------------------

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
}

test('volumes : réglage, bornes et persistance', () => {
  const storage = fakeStorage();
  const a = new VolumeSettings(storage);
  for (const c of CATEGORIES) assert.equal(a.get(c), 1);
  assert.deepEqual(CATEGORIES, ['general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance']);
  assert.ok(a.set('musique', 0.3));
  assert.ok(a.set('blocs', 7));      // borné à 1
  assert.ok(a.set('ambiance', -2));  // borné à 0
  assert.equal(a.set('inconnu', 0.5), false);
  assert.equal(a.set('joueur', 'abc'), false);
  assert.equal(a.get('blocs'), 1);
  assert.equal(a.get('ambiance'), 0);
  assert.equal(a.get('joueur'), 1);
  // Un second jeu de réglages relit ce qui a été écrit.
  const b = new VolumeSettings(storage);
  assert.equal(b.get('musique'), 0.3);
  assert.equal(b.get('ambiance'), 0);
  assert.equal(JSON.parse(storage.data[STORAGE_KEY]).musique, 0.3);
});

test('volumes : stockage cassé ou contenu illisible sans plantage', () => {
  const broken = { getItem() { throw new Error('interdit'); }, setItem() { throw new Error('quota'); } };
  const a = new VolumeSettings(broken);
  assert.equal(a.get('general'), 1);
  assert.ok(a.set('general', 0.5));
  assert.equal(a.get('general'), 0.5);
  const b = new VolumeSettings(fakeStorage({ [STORAGE_KEY]: '{pas du json' }));
  assert.equal(b.get('musique'), 1);
  const c = new VolumeSettings(fakeStorage({ [STORAGE_KEY]: '{"musique":"x","blocs":0.25,"joueur":null,"general":3}' }));
  assert.equal(c.get('musique'), 1);
  assert.equal(c.get('blocs'), 0.25);
  assert.equal(c.get('joueur'), 1);
  assert.equal(c.get('general'), 1);
  assert.equal(new VolumeSettings(null).get('musique'), 1);
});

test('moteur audio : sans Web Audio, rien ne plante et les volumes restent réglables', () => {
  const storage = fakeStorage();
  const engine = new AudioEngine({ storage });
  assert.equal(engine.start(), false); // pas d'AudioContext sous Node
  assert.equal(engine.play('test', () => 1, null, {}), false);
  engine.setListener({ x: 1, y: 2, z: 3 }, { x: 0, y: 0, z: -1 }, { x: 0, y: 1, z: 0 });
  engine.setUnderwater(true);
  engine.update();
  assert.ok(engine.setVolume('creatures', 0.4));
  assert.equal(engine.getVolume('creatures'), 0.4);
  assert.equal(new AudioEngine({ storage }).getVolume('creatures'), 0.4);
});

// --- Créatures ---------------------------------------------------------------------------------------

test('cris : chaque espèce connue a sa voix, les inconnues une voix par défaut stable', () => {
  for (const type of ['vache', 'cochon', 'mouton', 'poulet', 'zombie', 'squelette', 'lapin', 'chevre', 'loup', 'araignee', 'rampeur', 'slime']) {
    assert.equal(voiceKeyFor(type), type);
    assert.ok(KNOWN_VOICES.includes(type));
  }
  assert.equal(voiceKeyFor('araignee_grotte'), 'araignee');
  assert.equal(voiceKeyFor('creeper'), 'rampeur');
  assert.equal(voiceKeyFor('licorne'), 'defaut');
  assert.equal(voiceKeyFor(undefined), 'defaut');
  assert.equal(hash01('licorne'), hash01('licorne'));
  assert.notEqual(hash01('licorne'), hash01('dragon'));
  assert.ok(hash01('licorne') >= 0 && hash01('licorne') < 1);
});

// --- Musique -----------------------------------------------------------------------------------------

test('musique : morceaux de 1 à 3 minutes, déterministes, mélodie dans la gamme pentatonique', () => {
  for (const mood of Object.keys(MOODS)) {
    for (let seed = 1; seed <= 25; seed++) {
      const piece = composePiece(mood, seed);
      assert.ok(piece.duration >= 55 && piece.duration <= 190, `${mood} #${seed} : ${piece.duration.toFixed(0)} s`);
      const melody = piece.events.filter((e) => e.inst === 'piano' || e.inst === 'cloche');
      assert.ok(melody.length >= 6, `${mood} #${seed} : ${melody.length} notes`);
      // Clairsemé : moins de deux notes par seconde en moyenne.
      assert.ok(melody.length / piece.duration < 2, `${mood} #${seed} trop dense`);
      const scale = MOODS[mood].scale;
      for (const e of piece.events) {
        assert.ok(e.t >= -0.05 && e.t < piece.duration, 'note hors du morceau');
        assert.ok(e.vel > 0 && e.vel <= 1);
        if (e.inst === 'piano' && e.midi >= 60) {
          assert.ok(scale.includes((((e.midi - piece.root) % 12) + 12) % 12), `${mood} #${seed} : note ${e.midi} hors gamme`);
        }
        if (e.midi !== undefined) assert.ok(e.midi >= 21 && e.midi <= 108);
      }
      for (let i = 1; i < piece.events.length; i++) assert.ok(piece.events[i].t >= piece.events[i - 1].t, 'événements triés');
    }
  }
  assert.deepEqual(composePiece('jour', 42), composePiece('jour', 42));
  assert.notDeepEqual(composePiece('jour', 42).events, composePiece('jour', 43).events);
});

test('musique : ambiance selon le contexte et longs silences', () => {
  assert.equal(MusicDirector.moodFor({ underground: true, daylight: 1 }), 'grotte');
  assert.equal(MusicDirector.moodFor({ underground: false, daylight: 1 }), 'jour');
  assert.equal(MusicDirector.moodFor({ underground: false, daylight: 0 }), 'nuit');
  assert.ok(SILENCE[0] >= 120 && SILENCE[1] <= 360);
  // Sans contexte audio, le chef d'orchestre ne fait rien (et ne plante pas).
  const director = new MusicDirector(new AudioEngine());
  director.update(1000, { underground: false, daylight: 1 });
  assert.equal(director.state, 'silence');
  assert.equal(director.play('jour'), null);
});

// --- Environnement -----------------------------------------------------------------------------------

test('environnement : torches, lave et feuillages trouvés par le balayage', () => {
  const blocks = new Map([
    ['3,64,0', BLOCK.TORCHE], ['-2,66,4', BLOCK.TORCHE],
    ['5,62,5', BLOCK.LAVE], ['1,62,0', BLOCK.LAVE],
    ['0,68,0', BLOCK.FEUILLES_CHENE], ['1,68,0', BLOCK.FEUILLES_CHENE], ['0,68,1', BLOCK.FEUILLES_BOULEAU],
    ['40,64,0', BLOCK.TORCHE], // hors de portée
  ]);
  let reads = 0;
  const world = {
    getBlock: (x, y, z) => { reads++; return blocks.get(`${x},${y},${z}`) ?? BLOCK.AIR; },
    getSkyLight: () => 15,
    generator: { getHeight: () => 63, getBiome: () => 'foret' },
  };
  const around = new Surroundings(world, BLOCK_DEFS, { perFrame: 200 });
  const eye = { x: 0.5, y: 64.6, z: 0.5 };
  around.update(0.016, eye);
  assert.equal(reads, 200, 'le balayage est étalé sur plusieurs images');
  assert.equal(around.torchCount, 0);
  while (around.passes < 1) around.update(0.016, eye);
  assert.equal(around.torchCount, 2);
  // Ordre de balayage indifférent : on compare l'ensemble des centres trouvés.
  const found = [0, 1].map((i) => [...around.torches.slice(i * 3, i * 3 + 3)].join(',')).sort();
  assert.deepEqual(found, ['-1.5,66.5,4.5', '3.5,64.5,0.5']);
  assert.equal(around.lavaCount, 2);
  assert.deepEqual([around.lava.x, around.lava.y, around.lava.z], [1.5, 62.5, 0.5]);
  assert.equal(around.leaves, 3);
  assert.equal(around.underground, false);
  assert.equal(around.biome, 'foret');
  // Au fond d'une grotte : pas de ciel, loin sous le terrain.
  world.getSkyLight = () => 0;
  around.contextTimer = 0;
  around.update(0.016, { x: 0.5, y: 20, z: 0.5 });
  assert.equal(around.underground, true);
  // Dans une maison fermée en surface : pas de ciel, mais pas sous terre.
  around.contextTimer = 0;
  around.update(0.016, { x: 0.5, y: 64.6, z: 0.5 });
  assert.equal(around.underground, false);
});

// --- WAV ---------------------------------------------------------------------------------------------

test('export WAV : en-tête et échantillons 16 bits', () => {
  const left = new Float32Array([0, 0.5, -1, 2]);
  const right = new Float32Array([0, -0.5, 1, -2]);
  const view = new DataView(encodeWav([left, right], 44100));
  const tag = (o) => String.fromCharCode(view.getUint8(o), view.getUint8(o + 1), view.getUint8(o + 2), view.getUint8(o + 3));
  assert.equal(tag(0), 'RIFF');
  assert.equal(tag(8), 'WAVE');
  assert.equal(view.getUint16(22, true), 2);
  assert.equal(view.getUint32(24, true), 44100);
  assert.equal(view.getUint32(40, true), 16);
  assert.equal(view.byteLength, 44 + 16);
  assert.equal(view.getInt16(44 + 4, true), 16384);   // 0,5
  assert.equal(view.getInt16(44 + 8, true), -32767);  // −1
  assert.equal(view.getInt16(44 + 12, true), 32767);  // 2 écrêté
});

// --- Particules --------------------------------------------------------------------------------------

test('particules : le pool ne dépasse jamais son plafond et recycle', () => {
  const pool = new ParticlePool(64);
  for (let i = 0; i < 1000; i++) {
    pool.spawn(i, 0, 0, 0, 0, 0, 1, 0.1, 1, 1, 1);
    assert.ok(pool.count <= 64);
  }
  assert.equal(pool.count, 64);
  assert.equal(pool.spawned, 1000);
  assert.equal(pool.recycled, 1000 - 64);
  // Les tampons n'ont pas grossi.
  assert.equal(pool.position.length, 64 * 3);
  // Les plus récentes ont remplacé les plus anciennes.
  const xs = new Set();
  for (let i = 0; i < pool.count; i++) xs.add(pool.position[i * 3]);
  assert.ok(xs.has(999) && !xs.has(0));
});

test('particules : durée de vie, tassement et réutilisation des places', () => {
  const pool = new ParticlePool(8);
  pool.spawn(1, 0, 0, 0, 0, 0, 0.5, 0.1, 1, 0, 0);
  pool.spawn(2, 0, 0, 0, 0, 0, 2.0, 0.1, 0, 1, 0);
  pool.spawn(3, 0, 0, 0, 0, 0, 0.5, 0.1, 0, 0, 1);
  pool.spawn(4, 0, 0, 1, 0, 0, 2.0, 0.1, 1, 1, 1);
  pool.update(1);
  assert.equal(pool.count, 2);
  const alive = [pool.position[0], pool.position[3]].sort();
  assert.deepEqual(alive, [2, 5]); // la n° 4 a avancé de 1 bloc/s
  // Les survivantes gardent leurs couleurs après le tassement.
  for (let i = 0; i < 2; i++) {
    const green = pool.position[i * 3] === 2;
    assert.deepEqual([...pool.color.slice(i * 4, i * 4 + 3)], green ? [0, 1, 0] : [1, 1, 1]);
  }
  pool.update(5);
  assert.equal(pool.count, 0);
  const buffer = pool.position;
  for (let i = 0; i < 20; i++) pool.spawn(0, 0, 0, 0, 0, 0, 1, 0.1, 1, 1, 1);
  assert.equal(pool.count, 8);
  assert.equal(pool.position, buffer, 'aucune réallocation');
});

test('particules : gravité, rebond sur le sol et bulles hors de l\'eau', () => {
  const pool = new ParticlePool(8);
  const world = { isSolidAt: (x, y) => y < 10 };
  pool.spawn(0.5, 12, 0.5, 1, 0, 0, 10, 0.1, 1, 1, 1, 1, 0, 20, 0, FLAG.COLLIDE);
  for (let i = 0; i < 200; i++) pool.update(1 / 60, world);
  assert.ok(pool.position[1] >= 10 && pool.position[1] < 10.2, `repose sur le sol (y = ${pool.position[1]})`);
  assert.ok(Math.abs(pool.velocity[0]) < 0.05, 'freinée par le sol');
  // Sans collision, elle traverse.
  pool.clear();
  pool.spawn(0.5, 12, 0.5, 0, 0, 0, 10, 0.1, 1, 1, 1, 1, 0, 20, 0, 0);
  for (let i = 0; i < 120; i++) pool.update(1 / 60, world);
  assert.ok(pool.position[1] < 5);
  // Une bulle meurt en quittant l'eau.
  pool.clear();
  pool.inWater = (x, y) => y < 3;
  pool.spawn(0, 1, 0, 0, 1, 0, 60, 0.1, 1, 1, 1, 1, 3, 0, 0, FLAG.WATER_ONLY);
  pool.update(1);
  assert.equal(pool.count, 1);
  for (let i = 0; i < 3; i++) pool.update(1);
  assert.equal(pool.count, 0);
});

test('particules : les événements du jeu émettent, sous le plafond', () => {
  const listeners = new Map();
  const events = {
    on(name, fn) { listeners.set(name, fn); return () => listeners.delete(name); },
    emit(name, data) { listeners.get(name)?.(data); },
  };
  const world = { isSolidAt: () => false, getBlock: () => BLOCK.AIR, getSkyLight: () => 15, getBlockLight: () => 0 };
  const system = new ParticleSystem({ world, cycle: { daylight: 1 }, capacity: 300 });
  const off = bindParticleEvents(events, system, { camera: null });
  const grew = (name, data) => {
    const before = system.pool.spawned;
    events.emit(name, data);
    assert.ok(system.pool.spawned > before, `${name} n'émet rien`);
  };
  grew('block:break', { x: 0, y: 64, z: 0, num: BLOCK.BLOC_HERBE, by: 'player' });
  // Couleur d'un éclat = couleur du dessus ou du côté du bloc (à la variation de teinte près).
  const def = BLOCK_DEFS[BLOCK.BLOC_HERBE];
  const ratio = system.pool.color[0] / system.pool.color[1];
  assert.ok([def.top, def.side].some((c) => Math.abs(c[0] / c[1] - ratio) < 1e-3));
  grew('block:hit', { x: 0, y: 64, z: 0, num: BLOCK.PIERRE, progress: 0.3 });
  grew('player:step', { x: 0, y: 65, z: 0, num: BLOCK.TERRE, sprint: true });
  grew('player:land', { x: 0, y: 65, z: 0, num: BLOCK.TERRE, fall: 5 });
  grew('player:splash', { x: 0, y: 63, z: 0 });
  grew('explosion', { x: 0, y: 64, z: 0, power: 4 });
  grew('mob:hurt', { x: 0, y: 64, z: 0, type: 'vache' });
  grew('mob:death', { x: 0, y: 64, z: 0, type: 'vache' });
  grew('mob:breed', { x: 0, y: 64, z: 0 });
  // Une explosion qui casse 500 blocs dans la même image reste bornée.
  const before = system.pool.spawned;
  for (let i = 0; i < 500; i++) events.emit('block:break', { x: i, y: 64, z: 0, num: BLOCK.PIERRE, by: 'explosion' });
  assert.ok(system.pool.spawned - before <= 240);
  assert.ok(system.pool.count <= 300);
  system.update(0.016);
  assert.equal(system.points.geometry.drawRange.count, system.pool.count);
  // Émetteurs continus : torche et bulles.
  const around = { torches: new Float32Array([0.5, 64.5, 0.5]), torchCount: 1, lavaCount: 0, lava: { distance: Infinity } };
  const n = system.pool.spawned;
  for (let i = 0; i < 300; i++) system.emitAmbient(0.016, around, { x: 0, y: 64, z: 0 }, true);
  assert.ok(system.pool.spawned > n + 20);
  off();
  assert.equal(listeners.size, 0);
});
