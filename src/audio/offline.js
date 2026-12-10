// Rendu hors ligne : enregistre un bruitage ou un extrait de musique dans un fichier WAV, avec
// la même chaîne de sortie que le jeu (compresseur + écrêteur). Sert à écouter et à vérifier les
// sons sans jouer : window.blokara.audio.renderWav('bloc', { material: 'pierre', action: 'break' }).
import { buildOutputChain } from './AudioEngine.js';
import { VolumeSettings } from './settings.js';
import { blockSound, jumpSound, hurtSound, deathSound, eatSound, swingSound, splashSound, pickupSound,
  clickSound, thwackSound, explosionSound, fuseSound,
  portalFlameSound, portalBlastSound, portalOpenSound, gavelSlamSound,
  heartbeatSound, portalDroneSound, demonGrowlSound, demonRoarSound } from './synth.js';
import { mobVoice } from './mobVoices.js';
import { dripSound, rumbleSound, caveWhisper, birdSong, cricketSound, lavaSound, bubblesSound } from './ambience.js';
import { composePiece, scheduleEvent, createMusicBus } from './music.js';

/** Encode des canaux flottants (−1..1) en WAV PCM 16 bits. Fonction pure. */
export function encodeWav(channels, sampleRate) {
  const frames = channels[0].length;
  const n = channels.length;
  const buffer = new ArrayBuffer(44 + frames * n * 2);
  const view = new DataView(buffer);
  const text = (offset, s) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); };
  text(0, 'RIFF');
  view.setUint32(4, 36 + frames * n * 2, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, n, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * n * 2, true);
  view.setUint16(32, n * 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, frames * n * 2, true);
  let offset = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < n; c++) {
      const v = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, Math.round(v * 32767), true);
      offset += 2;
    }
  }
  return buffer;
}

/** Bruitages disponibles pour l'export : nom → [recette, catégorie]. */
export const RECIPES = {
  bloc: blockSound, saut: jumpSound, degats: hurtSound, mort: deathSound, manger: eatSound,
  coup: swingSound, eclaboussure: splashSound, ramassage: pickupSound, clic: clickSound,
  impact: thwackSound, explosion: explosionSound, meche: fuseSound, creature: mobVoice,
  goutte: dripSound, grondement: rumbleSound, souffle: caveWhisper, oiseau: birdSong,
  grillon: cricketSound, lave: lavaSound, bulles: bubblesSound,
  portail_flammes: portalFlameSound, portail_souffle: portalBlastSound, portail_ouverture: portalOpenSound,
  marteau_juge: gavelSlamSound, coeur: heartbeatSound, grondement_portail: portalDroneSound,
  grognement: demonGrowlSound, rugissement: demonRoarSound,
};

/**
 * Rend un son en WAV.
 * @param name   clé de RECIPES, ou 'musique'
 * @param params paramètres de la recette ; pour la musique : { mood, seed, seconds, from }
 * @param o      { repeat: nombre de fois (espacées), sampleRate, underwater }
 * @returns Promise<{ wav: ArrayBuffer, duration, peak }>
 */
export async function renderWav(name, params = {}, { repeat = 1, sampleRate = 44100, underwater = false } = {}) {
  const Offline = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  if (!Offline) throw new Error('OfflineAudioContext indisponible');
  const volumes = new VolumeSettings(null);
  let seconds;
  let build;
  if (name === 'musique') {
    seconds = params.seconds ?? 20;
    const piece = composePiece(params.mood ?? 'jour', params.seed ?? 1);
    const from = params.from ?? 0;
    build = (ctx, chain) => {
      const bus = createMusicBus(ctx);
      bus.output.connect(chain.buses.musique);
      for (const e of piece.events) {
        const t = e.t - from;
        if (t >= 0 && t < seconds) scheduleEvent(ctx, bus.input, t, e);
      }
    };
  } else {
    const recipe = RECIPES[name];
    if (!recipe) throw new Error(`Son inconnu : ${name}`);
    // Première passe « à blanc » impossible (les durées sont aléatoires) : on réserve large.
    const gap = params.gap ?? 0.35;
    seconds = Math.min(60, repeat * ((params.maxDuration ?? 2.2) + gap) + 0.3);
    build = (ctx, chain) => {
      let t = 0.05;
      let end = t;
      for (let i = 0; i < repeat; i++) {
        const dur = recipe(ctx, chain.buses.blocs, t, params);
        end = t + dur;
        t = end + gap;
      }
      return end;
    };
  }
  const ctx = new Offline(2, Math.ceil(seconds * sampleRate), sampleRate);
  const chain = buildOutputChain(ctx, volumes);
  if (underwater) chain.lowpass.frequency.value = 650;
  const end = build(ctx, chain);
  const rendered = await ctx.startRendering();
  // Les bruitages sont coupés juste après leur fin réelle.
  const frames = end ? Math.min(rendered.length, Math.ceil((end + 0.25) * sampleRate)) : rendered.length;
  const channels = [rendered.getChannelData(0).subarray(0, frames), rendered.getChannelData(1).subarray(0, frames)];
  let peak = 0;
  for (const ch of channels) for (let i = 0; i < ch.length; i++) peak = Math.max(peak, Math.abs(ch[i]));
  return { wav: encodeWav(channels, sampleRate), duration: frames / sampleRate, peak };
}
