// Point d'entrée des sons, de la musique et des particules.
//
//   const fx = initAudioAndParticles({ events, scene, camera, player, cycle, world });
//   // dans la boucle de jeu :
//   fx.update(dt);
//   // réglages (écran d'options) :
//   fx.audio.setVolume('musique', 0.5);   fx.audio.getVolume('musique');   fx.audio.categories
//
// Le contexte audio démarre au premier clic ou à la première touche (politique des navigateurs).
import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks.js';
import { ITEMS } from '../items/items.js';
import { AudioEngine } from './AudioEngine.js';
import { Ambience } from './ambience.js';
import { MusicDirector } from './music.js';
import { Surroundings } from './surroundings.js';
import { WaterfallFX } from '../render/waterfalls.js';
import { BubbleColumnFX } from '../render/bubbleColumns.js';
import { buildMaterialTable } from './materials.js';
import { bindSoundEvents } from './sounds.js';
import { clickSound } from './synth.js';
import { ParticleSystem, bindParticleEvents } from '../render/particles.js';
import { DiscFX } from '../render/discFX.js';

function safeLocalStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; } // accès interdit (iframe, mode privé)
}

/**
 * @param events bus d'événements (src/events.js)
 * @param scene  scène Three.js (les particules s'y ajoutent)
 * @param camera caméra du joueur : l'écouteur la suit
 * @param player { headInWater }
 * @param cycle  { daylight } cycle jour/nuit
 * @param world  monde (getBlock, isSolidAt, getSkyLight, getBlockLight, generator)
 * @param o      { storage, uiClicks, maxVoices, maxParticles }
 *               uiClicks : joue le clic d'interface sur tout <button> ou [data-click] (défaut : oui)
 * @returns { update(dt), audio, particles, dispose() }
 */
export function initAudioAndParticles({ events, scene, camera, player, cycle, world, storage, uiClicks = true, maxVoices = 32, maxParticles }) {
  const engine = new AudioEngine({ storage: storage === undefined ? safeLocalStorage() : storage, maxVoices });
  const around = new Surroundings(world, BLOCK_DEFS);
  const ambience = new Ambience(engine, around);
  const music = new MusicDirector(engine);
  const particles = new ParticleSystem({ scene, world, cycle, capacity: maxParticles });
  // Embruns des cascades, et chute la plus proche pour son grondement (ambience.js).
  const waterfalls = new WaterfallFX({ world, particles, around });
  // Colonnes de bulles du sable des âmes, et la plus proche pour leur bouillonnement (ambience.js).
  const bubbleColumns = new BubbleColumnFX({ world, particles, around, player });

  // Tourne-disque : le disque inséré joue son morceau, composé d'après son ambiance et sa graine,
  // ou, pour un disque enregistré (`disc.src`), son fichier audio, lu en flux depuis le tourne-disque.
  // Un disque à effets (`disc.fx`) fait danser des cubes autour du bloc sur le son (render/discFX.js).
  let jukebox = null; // { x, y, z } du tourne-disque qui joue
  const discFx = scene ? new DiscFX(scene) : null;
  const onJukeboxPlay = ({ x, y, z, id }) => {
    const disc = ITEMS[id]?.disc;
    if (!disc) return;
    if (jukebox) onJukeboxStop(jukebox); // un seul tourne-disque à la fois
    jukebox = { x, y, z };
    if (disc.src) {
      engine.start(); // le clic droit qui insère le disque est un geste : le contexte peut démarrer
      if (music.playTrack(disc.src, jukebox) && disc.fx) discFx?.start(jukebox);
    } else music.play(disc.mood, disc.seed);
  };
  const onJukeboxStop = ({ x, y, z }) => {
    if (!jukebox || jukebox.x !== x || jukebox.y !== y || jukebox.z !== z) return;
    jukebox = null;
    music.stop(1);
    discFx?.stop();
  };
  const unbind = [
    events.on('jukebox:play', onJukeboxPlay),
    events.on('jukebox:stop', onJukeboxStop),
    events.on('block:break', onJukeboxStop), // tourne-disque cassé : la musique s'arrête
    bindSoundEvents(events, engine, buildMaterialTable(BLOCK_DEFS)),
    bindParticleEvents(events, particles, { camera, player }),
  ];

  // --- Démarrage au premier geste, pause quand l'onglet est caché --------------------------------
  const doc = globalThis.document;
  const onGesture = (e) => {
    engine.start();
    if (uiClicks && e.type === 'click' && e.target?.closest?.('button, [data-click]')) {
      engine.play('ui:click', clickSound, null, { category: 'joueur', priority: 3, burst: [1, 0.08] });
    }
  };
  const onVisibility = () => {
    if (doc.hidden) engine.suspend(); else engine.resume();
    music.pauseTrack(doc.hidden);
  };
  if (doc?.addEventListener) {
    // Phase de capture : le contexte démarre même si un écran arrête la propagation du clic.
    for (const type of ['pointerdown', 'keydown', 'click']) doc.addEventListener(type, onGesture, true);
    doc.addEventListener('visibilitychange', onVisibility);
  }

  const forward = new THREE.Vector3();
  const up = new THREE.Vector3();
  const env = { headInWater: false, daylight: 1, underground: false, y: 64 };
  const stats = { updateMs: 0 }; // coût moyen de update() (moyenne glissante), en millisecondes

  function update(dt) {
    const t0 = performance.now();
    const eye = camera.position;
    camera.getWorldDirection(forward);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    engine.setListener(eye, forward, up);
    engine.setUnderwater(!!player.headInWater);

    around.update(dt, eye);
    env.headInWater = !!player.headInWater;
    env.daylight = cycle?.daylight ?? 1;
    env.underground = around.underground;
    env.y = eye.y;
    ambience.update(dt, env);
    music.update(dt, env);
    if (discFx?.active) {
      if (discFx.playing && music.state !== 'disque') discFx.stop(); // fin du morceau
      discFx.update(dt, music.spectrum(), camera);
    }
    engine.update();

    particles.emitAmbient(dt, around, eye, env.headInWater);
    waterfalls.update(dt, eye);
    bubbleColumns.update(dt, eye);
    particles.update(dt);
    stats.updateMs += (performance.now() - t0 - stats.updateMs) * 0.05;
  }

  const audio = {
    engine, music, ambience, around, stats, waterfalls, bubbleColumns, discFx,
    /** Catégories de volume : 'general', 'musique', 'blocs', 'creatures', 'joueur', 'ambiance'. */
    categories: engine.categories,
    setVolume: (category, value) => engine.setVolume(category, value),
    getVolume: (category) => engine.getVolume(category),
    /** Démarre le contexte audio (à appeler depuis un geste si l'on n'attend pas le premier clic). */
    start: () => engine.start(),
    get started() { return engine.started; },
    get activeVoices() { return engine.activeVoices; },
    /** Joue un morceau tout de suite : 'jour', 'nuit' ou 'grotte'. */
    playMusic: (mood, seed) => music.play(mood, seed),
    stopMusic: () => music.stop(),
    /** Enregistre un son en WAV (débogage) ; voir offline.js. Le module n'est chargé qu'à la demande. */
    renderWav: async (name, params, o) => (await import('./offline.js')).renderWav(name, params, o),
  };

  function dispose() {
    unbind.forEach((fn) => fn());
    if (doc?.removeEventListener) {
      for (const type of ['pointerdown', 'keydown', 'click']) doc.removeEventListener(type, onGesture, true);
      doc.removeEventListener('visibilitychange', onVisibility);
    }
    particles.dispose();
    discFx?.dispose();
    music.track?.el.pause();
    engine.pool.clear();
    engine.ctx?.close().catch(() => {});
  }

  return { update, audio, particles, dispose };
}

export { AudioEngine } from './AudioEngine.js';
export { CATEGORIES } from './settings.js';
