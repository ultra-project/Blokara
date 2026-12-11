import * as THREE from 'three';
import { World } from './world/World.js';
import { Player } from './player/Player.js';
import { PlayerView } from './player/PlayerView.js';
import { setTerrainMaterial } from './player/heldItem.js';
import { createTerrainMaterial } from './render/TerrainMaterial.js';
import { keybinds } from './input/keybinds.js';
import { CHUNK_SIZE, DEFAULT_RENDER_DISTANCE, SEA_LEVEL } from './world/constants.js';
import { Sky } from './render/Sky.js';
import { Clouds } from './render/Clouds.js';
import { DayCycle, DAY_LENGTH } from './render/DayCycle.js';
import { PostFX } from './render/PostFX.js';
import { Weather } from './render/Weather.js';
import { WeatherAudio } from './audio/weatherSounds.js';
import { QualityGovernor, QUALITY_LEVELS, detectLevel, levelById, pixelRatioFor, renderDistanceFor } from './render/Quality.js';
import { WorldStorage } from './storage/WorldStorage.js';
import { saveFile, downloadSaves, mergeIntoBrowser } from './storage/SaveFile.js';
import { Minimap } from './ui/Minimap.js';
import { WorldMap } from './ui/WorldMap.js';
import { Hud } from './ui/Hud.js';
import { InventoryScreen } from './ui/InventoryScreen.js';
import { AvatarPreview, previewWarmObjects } from './ui/AvatarPreview.js';
import { Chat } from './ui/Chat.js';
import { Options } from './ui/Options.js';
import { TitleScreen, Sheet, controlsHtml, statsHtml, pauseInfoHtml } from './ui/Menus.js';
import { Stats, formatDuration, removeStats } from './ui/Stats.js';
import { Achievements, removeAchievements } from './gameplay/achievements.js';
import { AchievementToast } from './ui/AchievementsView.js';
import { decorate } from './ui/icons.js';
import { Tutorial } from './ui/Tutorial.js';
import { BlockEntities } from './gameplay/BlockEntities.js';
import { EntityManager } from './entity/EntityManager.js';
import './gameplay/index.js';
import { setSimulationContext } from './gameplay/simulation-hooks.js';
import { voltiteFrame } from './gameplay/voltite.js';
import { initSurvival } from './gameplay/survival.js';
import { SurvivalHud } from './ui/SurvivalHud.js';
import { events } from './events.js';
import { initAudioAndParticles } from './audio/index.js';
import { BlockAnimations, bindBlockAnimations } from './render/blockAnimations.js';
import { TreeFalls, bindTreeFalls } from './render/treeFall.js';
import { HammerSmashes, bindHammerSmashes } from './render/hammerSmash.js';
import { ChestAnimations, bindChestAnimations } from './render/chestAnimations.js';
import { FenetreAnimations, bindFenetreAnimations } from './render/fenetresAnimations.js';
import { PoleSlideFX } from './render/poleSlideFX.js';
import { WorkbenchAnimations, bindWorkbenchAnimations } from './render/workbenchAnimations.js';
import { StationAnimations, bindStationAnimations } from './render/stationAnimations.js';
import { BlockDecor } from './render/blockDecor.js';
import { SignEditor } from './ui/SignEditor.js';
import { NameTagEditor } from './ui/NameTagEditor.js';
import { BookScreen } from './ui/BookScreen.js';
import { TradeScreen } from './ui/TradeScreen.js';
import { LeashRenderer } from './render/leashes.js';
import { showTalismanFlash } from './ui/TalismanFlash.js';
import { showCurseFlash } from './ui/CurseFlash.js';
import { Frissons } from './gameplay/frissons.js';
import { setFireSpread } from './gameplay/fire.js';
import { Throwables } from './gameplay/throwables.js';
import { PortalOpening } from './render/portalOpening.js';
import { EnchantTables, bindEnchantTables } from './render/enchantTable.js';
import { BeaconBeams, bindBeaconBeams } from './render/beaconBeams.js';
import { ShellBoxes, bindShellBoxes } from './render/shellBoxes.js';
import { Mannequins, bindMannequins } from './render/mannequins.js';
import { ElytraFX, bindElytraFX } from './render/elytraFX.js';
import { WeaponFX, bindWeaponFX } from './render/weaponFX.js';
import { MobArmorFX, bindMobArmorFX } from './render/mobArmorFX.js';
import { BannerCloth, bindBannerCloth } from './render/bannerCloth.js';
import { TrialFX, bindTrialFX } from './render/trialFX.js';
import { PassageFX, bindPassageFX } from './render/passageFX.js';
import { IoannaFX, bindIoannaFX } from './render/ioannaFX.js';
import { AbyssFX, bindAbyssFX } from './render/abyssFX.js';
import { abyssFog, blendFog } from './render/abyssAmbience.js';
import { PotionFX, bindPotionFX } from './render/potionFX.js';
import { tickPassage } from './gameplay/passage.js';
import { buildTrident, disposeTrident, tintTridents } from './render/tridentModel.js';
import { setTridentModel } from './gameplay/trident.js';
import { tickBeacons } from './gameplay/balise.js';
import { tickTrials, tickVaults } from './gameplay/epreuves.js';
import { updateGlint } from './render/enchantGlint.js';
import { t, blockName } from './i18n.js';
import { guardShaders, warmUp } from './render/shaderGuard.js';
import { Preparation } from './render/preparation.js';
import { sceneWarmObjects } from './render/warmObjects.js';
import { ItemPreview } from './ui/ItemPreview.js';
import { ITEMS } from './items/items.js';
import { prepareIcons, iconURL } from './items/icons.js';

import { BIOME_NAMES_FR as SURFACE_BIOME_NAMES } from './world/TerrainGenerator.js';
import { LOOT_TABLES as SURFACE_LOOT_TABLES } from './world/structures/index.js';
import { NETHER_BIOME_NAMES_FR } from './world/NetherGenerator.js';
import { ELISE_BIOME_NAMES_FR, ELISE_LOOT_TABLES } from './world/EliseGenerator.js';
import { IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES } from './world/IoannaGenerator.js';
import { ABYSS_BIOME_NAMES_FR, ABYSS_LOOT_TABLES } from './world/AbyssGenerator.js';
import { NETHER_LOOT_TABLES } from './world/structures/nether/index.js';
// Noms des biomes (F3) et butin des coffres de structure, toutes dimensions confondues.
const BIOME_NAMES = { ...SURFACE_BIOME_NAMES, ...NETHER_BIOME_NAMES_FR, ...ELISE_BIOME_NAMES_FR, ...IOANNA_BIOME_NAMES_FR, ...ABYSS_BIOME_NAMES_FR };
const LOOT_TABLES = { ...SURFACE_LOOT_TABLES, ...NETHER_LOOT_TABLES, ...ELISE_LOOT_TABLES, ...IOANNA_LOOT_TABLES, ...ABYSS_LOOT_TABLES };
import { mulberry32 } from './world/noise.js';
import { Intro } from './ui/Intro.js';
import { DIMENSIONS, getDimension } from './world/dimensions.js';
import { BLOCK } from './world/blocks.js';
import { findNearbyPortal, findPortalSite, buildPortal, buildFloorPortal, floorFrameAround, portalTypeOf, PORTAL_TYPES } from './gameplay/portal.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
// Chargement en deux temps :
//  1. l'ouverture (le logo se remplit d'eau) couvre les 30 premiers % : la page, l'interface, les
//     icônes et les shaders du terrain ; puis l'écran titre ;
//  2. au clic sur « Jouer », « Reprendre » ou un monde, l'écran de chargement (île de cubes) couvre
//     les 70 % restants : la génération du monde et le reste de la préparation.
// Après un voyage entre dimensions ou le choix d'un monde dans la liste, le 2e temps suit directement.
const BOOT_SHARE = 0.3;
let introTarget = '#overlay .logo-img'; // où le logo de l'ouverture va se poser
const intro = new Intro({ logoTarget: () => document.querySelector(introTarget) });
const loadingScreen = new LoadingScreen();
const OLD_BIOME_NAMES = {
  ocean: 'Océan', plage: 'Plage', plaines: 'Plaines', foret: 'Forêt', desert: 'Désert',
  plaines_enneigees: 'Plaines enneigées', montagnes: 'Montagnes',
};
const AUTOSAVE_INTERVAL = 5 * 60; // s (cahier des charges §1.2)
const EDIT_SAVE_DELAY = 3;        // s : les blocs modifiés sont écrits peu après

const params = new URLSearchParams(location.search);
const worldName = params.get('world') || 'monde';
// ?jouer=1 : monde choisi dans la liste (ou créé) depuis l'écran titre : on entre directement.
const playAsked = params.get('jouer') === '1';
if (playAsked) {
  params.delete('jouer');
  const clean = new URL(location.href);
  clean.searchParams.delete('jouer');
  history.replaceState(null, '', clean); // un rechargement de la page revient à l'écran titre
}
const renderDistance = Math.max(2, Math.min(32, Number(params.get('rd')) || DEFAULT_RENDER_DISTANCE));

// --- Sauvegarde : lecture du monde existant ---------------------------------
// Fichier de sauvegarde choisi par le joueur (Options › Sauvegarde) : relu tout de suite, avant le
// monde, pour reprendre les parties plus récentes qu'il contient.
const fromFile = await saveFile.init();
const storage = await WorldStorage.open(worldName);
let meta = null;
let savedChunks = new Set();
if (storage) {
  try {
    meta = await storage.loadMeta();
    savedChunks = await storage.listChunks();
  } catch (err) {
    alert(`Impossible de charger le monde : ${err.message}`);
  }
}
const seed = meta?.seed ?? parseSeed(params.get('seed')) ?? Math.floor(Math.random() * 2 ** 31);

// --- Dimension courante (§3.6) ----------------------------------------------
// La surface garde la sauvegarde principale ; chaque autre dimension a ses chunks à part.
// Les données propres à une dimension (coffres, créatures, simulation) sont dans meta.dims.
const dimensionId = meta?.dimension ?? 'surface';
const dimension = getDimension(dimensionId);
const chunkStorage = dimensionId === 'surface' || !storage ? storage : await WorldStorage.open(`${worldName}::${dimensionId}`);
let dimChunks = savedChunks;
if (chunkStorage && chunkStorage !== storage) dimChunks = await chunkStorage.listChunks();
const dimMeta = meta?.dims?.[dimensionId] ?? (dimensionId === 'surface' ? meta : null) ?? {};

// --- Rendu -------------------------------------------------------------------
// Pas d'anticrénelage sur le canevas : l'image passe par le post-traitement (PostFX), qui dessine
// dans des textures sans anticrénelage ; il ne faisait que coûter de la mémoire et du remplissage.
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Les ombres sont recalculées à la demande (toutes les N images selon la qualité).
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);
// Shaders compilés en tâche de fond, jamais au milieu d'une image (pas de gel du navigateur).
guardShaders(renderer);

// Carte graphique réellement utilisée par le navigateur (F3) : un rendu logiciel
// (SwiftShader, llvmpipe, Basic Render) ou un GPU intégré explique un FPS bas.
const gpuName = (() => {
  const gl = renderer.getContext();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String((ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || 'inconnu');
})();
const gpuSoftware = /swiftshader|llvmpipe|software|basic render/i.test(gpuName);

// --- Qualité graphique adaptative (render/Quality.js) ------------------------
// En « Auto », le premier niveau vient de la machine (ou de la dernière partie), puis le régulateur
// le corrige d'après les FPS réels. Un niveau choisi à la main dans les options reste fixe.
const QUALITY_KEY = 'blokara.quality.auto';
const storedAuto = (() => { try { return localStorage.getItem(QUALITY_KEY); } catch { return null; } })();
const hwLevel = detectLevel({
  gpu: gpuName,
  cores: navigator.hardwareConcurrency || 4,
  memory: navigator.deviceMemory,
  mobile: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),
  pixels: window.screen.width * window.screen.height * (window.devicePixelRatio || 1) ** 2,
});
// Plafond : jamais plus haut que deux crans au-dessus de ce que la machine laisse supposer.
const governor = new QualityGovernor({
  level: QUALITY_LEVELS.some((l) => l.id === storedAuto) ? storedAuto : hwLevel,
  max: Math.min(QUALITY_LEVELS.length - 1, QUALITY_LEVELS.findIndex((l) => l.id === hwLevel) + 2),
});
let qualityChoice = 'auto';
let shadowEvery = 1;
let minimapEvery = 1;
const qualityLevel = () => (qualityChoice === 'auto' ? governor.level : levelById(qualityChoice));

const scene = new THREE.Scene();
let fogFar = renderDistance * CHUNK_SIZE;
scene.fog = new THREE.Fog(0x87b7e8, fogFar * 0.72, fogFar * 1.02);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1200);

const cycle = new DayCycle(scene, 0.3);
if (meta?.time !== undefined) cycle.time = meta.time;
const sky = new Sky();
scene.add(sky.mesh);
const clouds = new Clouds(200);
scene.add(clouds.mesh);
const postfx = new PostFX(renderer, scene, camera);
// Ombres et nuages selon la dimension (ᾍδης n'en a pas), puis selon la qualité.
const dimShadows = dimension.hasSky || dimension.fixedDay === true;
const dimClouds = dimension.hasSky || dimension.fixedDay === true;

// --- Monde & joueur ----------------------------------------------------------
const world = new World(scene, { seed, renderDistance, storage: chunkStorage, savedChunks: dimChunks, dimension: dimensionId });
const player = new Player(camera, world, renderer.domElement);
scene.add(player.highlight, player.crack, player.crackArea);
// Vues (1re personne, 3e personne de dos et de face), main à l'écran, champ de vision du sprint.
const view = new PlayerView({ renderer, scene, camera, player, world, cycle });
view.overlayPass = postfx.addOverlay(view.handScene, view.handCamera);
// Blocs tenus en main et blocs animés : même shader que les blocs posés (motifs liés au bloc).
setTerrainMaterial(createTerrainMaterial({ local: true, shareWith: world.materials.solid }));
if (meta?.player) player.restore(meta.player);
else {
  const s = findSpawn(world.generator);
  player.spawnAt(s.x + 0.5, s.z + 0.5);
  // Monde tout neuf créé depuis l'écran « Mondes » : mode et difficulté choisis.
  if (params.get('mode') === 'creatif') player.setMode('creatif');
  if (['paisible', 'facile', 'normal', 'difficile'].includes(params.get('difficulty'))) player.difficulty = params.get('difficulty');
}
// Arrivée après un voyage : on charge d'abord les chunks autour du point d'arrivée, puis on place
// le joueur (portail existant, nouveau portail, point de réapparition…) avant qu'il ne bouge.
let arrival = meta?.arrival ?? null;
if (arrival) {
  if (arrival.spawn) {
    const s = findSpawn(world.generator);
    arrival = { x: s.x + 0.5, z: s.z + 0.5, spawn: true };
  }
  player.position.set(arrival.x, arrival.y ?? 64, arrival.z);
  player.velocity.set(0, 0, 0);
  player.frozen = true;
}
// La génération ne démarre qu'au lancement de la partie (startWorld) : l'écran titre arrive vite, sans
// que la machine soit déjà occupée à générer un monde que le joueur n'a peut-être pas choisi.

function completeArrival() {
  const a = arrival;
  arrival = null;
  const { minY, maxY } = dimension;
  if (a.exact) { player.spawnAt(a.x, a.z, a.y); return; }
  if (a.spawn) { player.spawnAt(a.x, a.z); return; }
  // Portail : un portail existant à proximité, sinon on en construit un (du type emprunté).
  // Sans portail emprunté (commande, retour forcé) : le portail propre à Ιωάννα ou à Άβυσσος, sinon celui d’ᾍδης.
  const key = a.portalKey ?? (dimensionId === 'ioanna' ? 'portail_ioanna' : dimensionId === 'abysses' ? 'portail_abysses' : 'portail_fournaise');
  const T = portalTypeOf(BLOCK[key.toUpperCase()]) ?? PORTAL_TYPES.fournaise;
  const radius = dimensionId === 'fournaise' ? 16 : 32;
  const found = findNearbyPortal(world, a.x, a.z, radius, minY, maxY, T);
  let spot;
  if (T.floor) {
    // Portail au sol (Ιωάννα) : on arrive debout sur le cadre, au sud du trou, face au portail.
    let f = found ? floorFrameAround(world, found.x, found.y, found.z, T) : null;
    if (!f) {
      const site = dimension.fixedArrival ? null : findPortalSite(world, Math.floor(a.x), Math.floor(a.z), minY, maxY, 16);
      const x = site ? site.x + 1 : Math.floor(a.x), z = site ? site.z : Math.floor(a.z);
      const y = site ? site.y : (dimension.fixedArrival ? world.generator.getHeight(x, z) + 1 : world.getSurfaceHeight(x, z) + 1);
      f = buildFloorPortal(world, x, y, z, T);
    }
    player.spawnAt(f.x0 + 1.5, f.z0 + 4.5, f.y0 + 1);
    player.yaw = 0;
    player.portalCooldown = true;
    return;
  }
  if (found) spot = found;
  else if (dimension.fixedArrival) {
    // Arrivée fixe (Ελίζ) : portail posé au sol, sur l'allée du parc.
    const x = Math.floor(a.x), z = Math.floor(a.z);
    const y = world.generator.getHeight(x, z) + 1;
    buildPortal(world, x, y, z, 'x', T);
    spot = { x, y, z };
  } else {
    const site = findPortalSite(world, Math.floor(a.x), Math.floor(a.z), minY, maxY, 16);
    const y = site ? site.y : dimensionId === 'fournaise' ? 70 : world.getSurfaceHeight(Math.floor(a.x), Math.floor(a.z));
    const x = site ? site.x : Math.floor(a.x), z = site ? site.z : Math.floor(a.z);
    buildPortal(world, x, y, z, 'x', T);
    spot = { x, y, z };
  }
  player.spawnAt(spot.x + 0.5, spot.z + 0.5, spot.y);
  player.yaw = dimension.fixedArrival ? Math.PI : 0; // Ελίζ : face à la maison
  player.portalCooldown = true; // il faut sortir du portail avant de pouvoir repartir
}
const blockEntities = new BlockEntities();
blockEntities.restore(dimMeta.blockEntities);
player.blockEntities = blockEntities;
// Coffres des villages, mines et donjons : remplis à la première ouverture, tirage déterministe
// par position (le même monde donne le même butin).
blockEntities.onCreate = (be, x, y, z) => {
  if (be.type !== 'coffre') return;
  const cx = Math.floor(x / CHUNK_SIZE), cz = Math.floor(z / CHUNK_SIZE);
  const chest = world.generator.structures?.chestsInChunk(cx, cz).find((c) => c.x === x && c.y === y && c.z === z);
  const table = chest && LOOT_TABLES[chest.loot ?? chest.structure];
  if (!table) return;
  const rng = mulberry32((seed ^ Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0);
  const total = table.entries.reduce((n, e) => n + e.weight, 0);
  const rolls = table.rolls[0] + Math.floor(rng() * (table.rolls[1] - table.rolls[0] + 1));
  // Objets toujours présents (clé d'un sanctuaire de Ιωάννα…), au milieu du coffre.
  for (const [i, e] of (table.always ?? []).entries()) {
    be.slots[13 + i] = { id: e.item, count: e.count[0] + Math.floor(rng() * (e.count[1] - e.count[0] + 1)) };
  }
  for (let r = 0; r < rolls; r++) {
    let pick = rng() * total;
    const e = table.entries.find((en) => (pick -= en.weight) < 0) ?? table.entries[0];
    const count = e.count[0] + Math.floor(rng() * (e.count[1] - e.count[0] + 1));
    let slot = Math.floor(rng() * 27);
    for (let k = 0; k < 27 && be.slots[slot]; k++) slot = (slot + 1) % 27;
    if (!be.slots[slot]) be.slots[slot] = { id: e.item, count };
  }
};
// Ambiance de la dimension : ciel, nuages, ombres, lumière ambiante des shaders.
if (!dimension.hasSky) {
  sky.mesh.visible = false;
  scene.background = new THREE.Color(dimension.fogColor);
}
// Ελίζ : plein jour permanent, soleil fixe (ombres des tours), pour les shaders et les créatures.
const FIXED_SUN = new THREE.Vector3(0.45, 0.82, 0.35).normalize();
const IOANNA_SUN = new THREE.Vector3(-0.62, 0.48, 0.62).normalize();
const IOANNA_SUN_COLOR = new THREE.Color(0xffd2b4);
const ABYSS_SUN = new THREE.Vector3(0.2, 160, 0.3);
// Άβυσσος : brouillard qui suit la zone traversée (lu deux fois par seconde) et la profondeur.
const abyssFogState = { r: 0.04, g: 0.2, b: 0.3, near: 2, far: 34, biome: 'abysses_plaine', at: -1 };
const fixedDayCycle = {
  daylight: 1, sunDir: FIXED_SUN, sunColor: new THREE.Color(0xfffbe8),
  horizon: new THREE.Color(dimension.fogColor ?? 0xffffff),
};
for (const m of [world.materials.solid, world.materials.water]) {
  const u = m.userData.uniforms;
  u.uAmbient?.value.setRGB(...dimension.ambient);
  if (u.uFogFloor) u.uFogFloor.value = dimension.fogFloor;
}
const hud = new Hud(player);
const stats = new Stats(worldName, events);
events.on('item:pickup', (e) => hud.pickup(e.id, e.count ?? 1));
events.on('elise:message', (e) => hud.toast(e.text, e.kind ?? 'info', e.kind === 'warn' ? 'sword' : undefined));
events.on('ioanna:message', (e) => hud.toast(e.text, e.kind ?? 'info', e.kind === 'warn' ? 'sword' : undefined));
events.on('abysses:message', (e) => hud.toast(e.text, e.kind ?? 'info', e.kind === 'warn' ? 'sword' : undefined));
events.on('elise:boss', (e) => { if (e.phase === 2) hud.toast('Le Grand Contentieux fait appel !', 'warn', 'sword'); });
hud.setContext({
  cycle, dayLength: DAY_LENGTH,
  fixedTime: dimension.hasSky ? undefined : 0.5,
  getFps: () => fps,
  // Ελίζ : barre de vie du boss, piste du prévenu quand on tient le mandat d'arrêt.
  getBoss: () => {
    const b = entities.bossInfo?.();
    return b ? { ...b, name: t(`mob.${b.type}`) } : null;
  },
  getTracker: () => (player.heldItem?.key === 'mandat_arret' ? entities.warrantInfo?.(player) : null),
  getPlace: () => {
    if (readyTime === null || title.isOpen) return null;
    const p = player.position;
    const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
    const g = world.generator;
    const id = g.getBiome3D?.(bx, by, bz) ?? g.getBiome(bx, bz);
    const name = BIOME_NAMES[id] ?? OLD_BIOME_NAMES[id];
    return name ? { title: name, subtitle: dimension.name } : null;
  },
});

// Créatures et objets au sol (§8) : le joueur s'en sert pour lâcher des objets et frapper.
const entities = new EntityManager({ scene, world, player, cycle });
// Sons, musique et particules (branchement provisoire) : abonnés au bus d'événements.
const fx = initAudioAndParticles({ events, scene, camera, player, cycle, world });
// Frissons : yeux luisants, cœur qui bat, présences et screamers (gameplay/frissons.js).
const frissons = new Frissons({ entities, player, camera, view, world, cycle, audio: fx.audio.engine, isPaused: () => !player.locked });
// Météo (surface seulement) : pluie, neige ou sable selon le biome, orages, sol mouillé (render/Weather.js).
const weatherFX = dimension.hasSky ? new Weather({
  scene, camera, world, player, cycle, particles: fx.particles, sky, clouds, view, events,
  weatherAudio: new WeatherAudio(fx.audio.engine), ambience: fx.audio.ambience, around: fx.audio.around,
  materials: world.materials, quality: qualityLevel,
}) : null;
weatherFX?.restore(meta?.weather);
// Animations de blocs : chute du sable et du gravier, casse et pose (render/blockAnimations.js).
// Ouverture des portails en cinématique (flammes et souffle d’ᾍδης, marteau de juge d'Ελίζ).
const portalOpening = new PortalOpening({ scene, camera, view, player, world, particles: fx.particles, audio: fx.audio.engine }).install();
const blockAnims = new BlockAnimations({ scene, world, cycle, particles: fx.particles, eye: () => player.eye ?? camera.position });
bindBlockAnimations(events, blockAnims);
// Arbres abattus à la hache : bascule, impact, éclatement en cubes (render/treeFall.js).
const treeFalls = new TreeFalls({ scene, world, particles: fx.particles, cycle, events, eye: () => player.eye ?? camera.position });
bindTreeFalls(events, treeFalls);
// Coup de marteau (3 × 3) : éclair de tuiles, onde de choc carrée, éclats texturés (render/hammerSmash.js).
const hammerSmashes = new HammerSmashes({ scene, world, particles: fx.particles, frags: treeFalls, eye: () => player.eye ?? camera.position });
bindHammerSmashes(events, hammerSmashes);
// Tables d'enchantement : livre flottant, sceau de runes, transe quand on enchante (render/enchantTable.js).
const enchantTables = new EnchantTables({
  scene, world: () => player.world ?? world, particles: fx.particles, cycle,
  eye: () => player.eye ?? camera.position,
  activeTable: () => (screen?.kind === 'enchantement' ? screen.be : null),
});
bindEnchantTables(events, enchantTables);
// Balises : faisceau carré jusqu'au ciel, allumage en cinématique, ondes des pouvoirs (render/beaconBeams.js).
const beaconBeams = new BeaconBeams({ scene, particles: fx.particles, eye: () => player.eye ?? camera.position });
bindBeaconBeams(events, beaconBeams);
// Boîtes à clapet : le couvercle se dévisse et se soulève, nacre, claquement (render/shellBoxes.js).
const shellBoxes = new ShellBoxes({ scene, world: () => player.world ?? world, particles: fx.particles, events });
bindShellBoxes(events, shellBoxes);
// Coffres qui s'ouvrent vus de l'extérieur (render/chestAnimations.js) ; la fouille du joueur est dans PlayerView.js.
const chestAnims = new ChestAnimations({ scene, world, particles: fx.particles, events, eye: () => player.eye ?? camera.position });
bindChestAnimations(events, chestAnims);
// Portes qui pivotent ou coulissent, rideaux et stores qui s'ouvrent (render/fenetresAnimations.js).
const fenetreAnims = new FenetreAnimations({ scene, world, particles: fx.particles, events, cycle, eye: () => player.eye ?? camera.position });
bindFenetreAnimations(events, fenetreAnims);
// Rampes de fer : étincelles, acier chauffé, souffle et onde de choc à l'arrivée (render/poleSlideFX.js).
const poleFX = new PoleSlideFX({ scene, events, player, world: () => player.world ?? world, firstPerson: () => view.firstPerson });
const workbenchAnims = new WorkbenchAnimations({ scene, world, particles: fx.particles, events, eye: () => player.eye ?? camera.position });
bindWorkbenchAnimations(events, workbenchAnims);
const stationAnims = new StationAnimations({ scene, world, particles: fx.particles, events, eye: () => player.eye ?? camera.position });
bindStationAnimations(events, stationAnims);
// Élytres : éclats du déploiement, sillages des ailes, poussée de fusée, atterrissage (render/elytraFX.js).
const elytraFX = new ElytraFX({ particles: fx.particles, player: () => player });
bindElytraFX(events, elytraFX);
// Trident et masse : lancer, sillages, loyauté, impulsion, coup écrasant (render/weaponFX.js).
setTridentModel(buildTrident, disposeTrident, tintTridents);
const weaponFX = new WeaponFX({ particles: fx.particles, world, player: () => player });
bindWeaponFX(events, weaponFX);
// Bardes et cuirasse de loup : éclats, reflets, écailles qui sautent (render/mobArmorFX.js).
bindMobArmorFX(events, new MobArmorFX({ particles: fx.particles }));
events.on('trident:channel', (e) => weatherFX?.strikeAt(e.x, e.y, e.z));
// Bannières à motifs : étoffe tissée devant et derrière la toile, tissage animé à la pose (render/bannerCloth.js).
const bannerCloth = new BannerCloth({ scene, cycle, world: () => player.world ?? world, blockEntities: () => player.blockEntities, particles: fx.particles });
bindBannerCloth(events, bannerCloth);
// Générateurs et coffres-forts : miniature dans la cage, flammes, comètes d'apparition, clé en voxels (render/trialFX.js).
const trialFX = new TrialFX({ scene, world: () => player.world ?? world, blockEntities: () => player.blockEntities ?? blockEntities, particles: fx.particles });
bindTrialFX(events, trialFX);
// Perle d'évasion, œil de Thémis, lyrette, cristal d'Ελίζ (render/passageFX.js).
const passageFX = new PassageFX({ scene, world: () => player.world ?? world, blockEntities: () => player.blockEntities ?? blockEntities, entities: () => entities, particles: fx.particles });
bindPassageFX(events, passageFX);
// Ιωάννα : clés en voxels au-dessus des socles, cérémonie des neuf clés, Grande Diva (render/ioannaFX.js).
const ioannaFX = new IoannaFX({ scene, world: () => player.world ?? world, entities: () => entities, particles: fx.particles, audio: fx.audio.engine, view });
bindIoannaFX(events, ioannaFX);
// Άβυσσος : corps du Léviathan, son réveil et sa mort, chant des sirènes, lueurs, phares (render/abyssFX.js).
const abyssFX = new AbyssFX({ scene, world: () => player.world ?? world, entities: () => entities, particles: fx.particles, audio: fx.audio.engine, view, player: () => player });
bindAbyssFX(events, abyssFX);
// Potions du lot 10 : alambic renforcé, présage funeste, effets à la mort (render/potionFX.js).
const potionFX = new PotionFX({ scene, particles: fx.particles, player: () => player });
bindPotionFX(events, potionFX);
// Mannequins d'armurier : support de bois articulé, armure, poses, vacillement, casse (render/mannequins.js).
const mannequins = new Mannequins({ scene, cycle, world: () => player.world ?? world, blockEntities: () => player.blockEntities, particles: fx.particles, player: () => player });
bindMannequins(events, mannequins);
// Texte des pancartes, objets des cadres et des étagères, tableaux (render/blockDecor.js).
const blockDecor = new BlockDecor({ scene, cycle, world: () => player.world ?? world, blockEntities: () => player.blockEntities });
const signEditor = new SignEditor();
signEditor.onClose = () => { if (!player.dead) player.lock(); };
// Talisman de survie (gameplay/objets.js) : éclair à l'écran ; cartes : on déplie la carte du monde.
events.on('talisman:use', () => showTalismanFlash());
events.on('veilleur:curse', () => showCurseFlash());
// Potions lancées et fusées de feu d'artifice (gameplay/throwables.js).
const throwables = new Throwables({ world, player, entities, scene, THREE });
events.on('map:open', () => { if (!worldMap.isOpen) worldMap.open(); });
// Cartes d'exploration (gameplay/cartes.js) : chemin tracé et croix tamponnée sur la carte du monde.
events.on('map:explore', (e) => { if (!worldMap.isOpen) worldMap.open(); worldMap.showTarget(e); });
events.on('eye:nothing', () => hud.toast('L’œil de Thémis reste inerte : aucun prétoire à chercher par ici', 'warn'));
events.on('crystal:refused', () => hud.toast('Le cristal d’Ελίζ ne tient que sur de l’obsidienne', 'warn'));
events.on('map:nothing', (e) => hud.toast(`Aucun lieu « ${e.name} » assez proche pour cette carte`, 'warn'));
events.on('trial:omen', (e) => hud.toast(e.level > 1 ? `Le présage s’accomplit : l’épreuve sera funeste (niveau ${e.level})` : 'Le présage s’accomplit : l’épreuve sera funeste', 'warn'));
// Étiquette (gameplay/attelage.js) : on écrit le nom de la créature ; laisses dessinées en cubes tressés.
const nameTagEditor = new NameTagEditor();
nameTagEditor.onClose = () => { if (!player.dead) player.lock(); };
events.on('nametag:open', (e) => nameTagEditor.open(e));
const leashes = new LeashRenderer(scene, entities, player);
// Livre et plume, livre écrit (gameplay/livres.js).
const bookScreen = new BookScreen();
bookScreen.onClose = () => { if (!player.dead) player.lock(); };
events.on('book:open', (e) => bookScreen.open(e));
// Échanges avec les villageois et le marchand ambulant (gameplay/commerce.js).
const tradeScreen = new TradeScreen();
tradeScreen.onClose = () => { if (!player.dead) player.lock(); };
events.on('trade:open', (e) => tradeScreen.open(e));
events.on('sign:edit', ({ x, y, z }) => {
  const w = player.world ?? world;
  const be = player.blockEntities?.ensure(x, y, z, w.getBlock(x, y, z), { placed: true });
  if (be) signEditor.open(be);
});
if (dimMeta.entities) entities.restore(dimMeta.entities);
player.entities = entities;
const minimap = new Minimap({
  root: document.getElementById('minimap'), world, player,
  getMobs: () => entities.mobs ?? [],
  ceiling: dimensionId === 'fournaise',
});
// Carte du monde en plein écran (M) : réutilise les images de chunks de la minicarte.
const worldMap = new WorldMap({
  root: document.getElementById('worldmap'), minimap, world, player,
  getMobs: () => entities.mobs ?? [],
  title: dimension.name,
  placeAt: (x, z) => {
    const g = world.generator;
    const id = g.getBiome3D?.(x, Math.floor(player.position.y), z) ?? g.getBiome?.(x, z);
    return BIOME_NAMES[id] ?? OLD_BIOME_NAMES[id] ?? null;
  },
});
worldMap.onClose = () => { if (!player.dead) player.lock(); };
// Simulation du monde : le lit a besoin de l'heure et de l'écran, les blocs détruits par l'eau ou
// le sable lâchent leur butin, les écoulements en cours reprennent après un chargement.
setSimulationContext({ world, cycle, hud, entities, player, t });
world.simulation.restore(dimMeta.simulation);
// Survie : expérience (orbes), pêche, sommeil, enchantement, potions, composteur, arrosoir.
const survival = initSurvival({ scene, world, player, entities, cycle, hud });
const survivalHud = new SurvivalHud(player, survival.sleep);
const screen = new InventoryScreen(player);
// Personnage en 3D dans l'inventaire : le même modèle qu'en vue à la 3e personne (F5).
screen.avatar = new AvatarPreview(player);
player.onOpenScreen = (kind, be) => screen.open(kind, be);
screen.onClose = () => { if (!player.dead) player.lock(); };
// Succès (bouton à côté des Recettes dans l'inventaire) et notification en carrés au déblocage.
const achievements = new Achievements(worldName, events, { player, stats, dimension: dimensionId });
const achToast = new AchievementToast();
screen.achievements = achievements;
achievements.onUnlock = (a) => {
  achToast.show(a);
  events.emit('achievement:unlock', { id: a.id, tier: a.tier ?? 'normal' });
  if (screen.isOpen && screen.achOpen) screen.build(); // écran des succès ouvert : la carte s'allume
};

// --- Préparation pendant l'écran de chargement --------------------------------
// Tout ce qui gelait le navigateur à sa première utilisation (shaders des créatures, des explosions,
// des portails ; icônes et aperçu 3D de l'inventaire) est préparé par petits morceaux à chaque image,
// en même temps que la génération du monde. « Jouer » attend seulement ce qui sert dès la première
// seconde de jeu (`prep`) ; le reste (`later`) se fait ensuite en tâche de fond quand le navigateur sait
// compiler les shaders en parallèle (aucun gel possible). Sans cette capacité, tout est fait pendant
// le chargement, car une compilation en cours de partie gèlerait le jeu.
const boot = new Preparation();  // 1er temps (ouverture) : ce qu'il faut avant l'écran titre
const prep = new Preparation();  // 2e temps (écran de chargement) : après « Jouer »
const later = new Preparation(); // lancé une fois le monde prêt
const parallelShaders = renderer.extensions.has('KHR_parallel_shader_compile');
const deferred = parallelShaders ? later : prep;
screen.prep = prep;
const warmTarget = postfx.composer.readBuffer; // le monde et la main sont dessinés dans le post-traitement
// Essentiel : shaders du monde visible (terrain, eau, ciel…) et des objets tenus en main.
boot.add('monde', 2, (function* () {
  // Le terrain et l'eau n'ont pas encore de chunk dans la scène au démarrage : un représentant de chacun.
  const solid = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), world.materials.solid);
  solid.castShadow = solid.receiveShadow = true;
  const water = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), world.materials.water);
  // Pluie, neige, sable et éclairs : une partie peut s'ouvrir sous l'averse.
  yield warmUp(renderer, scene, camera, [solid, water, ...(weatherFX?.warmObjects() ?? [])], { target: warmTarget });
  yield warmUp(renderer, view.handScene, view.handCamera, previewWarmObjects(), { target: warmTarget });
})());
// Tout ce qui peut apparaître ensuite : créatures, objets au sol, explosions, portails, coffres…
// Qualité automatique : les ombres peuvent être coupées ou rallumées en jeu ; l'autre variante des
// shaders est préparée aussi.
deferred.add('apparitions', 8, (function* () {
  const objs = [];
  yield* sceneWarmObjects(objs, [portalOpening.warmObjects(), enchantTables.warmObjects(), beaconBeams.warmObjects(), shellBoxes.warmObjects(), mannequins.warmObjects(), ...chestAnims.warmObjects(), ...fenetreAnims.warmObjects(), ...workbenchAnims.warmObjects(), ...stationAnims.warmObjects(), ...treeFalls.warmObjects(), ...hammerSmashes.warmObjects(), trialFX.warmObjects(), passageFX.warmObjects(), ioannaFX.warmObjects(), abyssFX.warmObjects(), potionFX.warmObjects()]);
  const flip = qualityChoice === 'auto' && dimShadows ? () => { cycle.sun.castShadow = !cycle.sun.castShadow; } : null;
  yield warmUp(renderer, scene, camera, objs, { flip, target: warmTarget, sliced: parallelShaders });
})());
prep.add('avatar', 4, screen.avatar.prepare());
// Icônes : dessinées et encodées par un worker, en parallèle du monde (rien sur le fil principal).
const iconKeys = Object.keys(ITEMS);
const icons = { ready: 0, finished: false, ok: false, wake: null };
prepareIcons(iconKeys, {
  // La génération du monde ne prend que peu de calcul : les icônes peuvent occuper les autres cœurs.
  workers: Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 4) - 2)),
  onProgress: (n) => { icons.ready = n; icons.wake?.(); },
}).then((ok) => { icons.ok = ok; icons.finished = true; icons.wake?.(); });
boot.add('icônes', iconKeys.length, (function* () {
  let counted = 0;
  for (;;) {
    while (counted < icons.ready) { counted++; yield; }
    if (icons.finished) break;
    yield new Promise((r) => { icons.wake = r; });
  }
  // Repli (navigateur sans OffscreenCanvas dans les workers) : dessin découpé sur le fil principal.
  if (!icons.ok) for (const key of iconKeys) { iconURL(key); yield; }
})());
if (player.creative) {
  screen.preview ??= new ItemPreview();
  deferred.add('aperçu', 8, screen.preview.prepare());
}
player.onHurt = () => hud.flashHurt();

// --- Mort et réapparition (§7.3) --------------------------------------------
const DEATH_MESSAGES = {
  chute: ['Tu es tombé de trop haut', () => `Une chute de ${player.lastFallBlocks ?? '?'} blocs.`],
  lave: ['Tu as nagé dans la lave', () => 'Mauvaise idée.'],
  feu: ['Tu as brûlé vif', () => 'Saute dans l\'eau pour éteindre les flammes.'],
  noyade: ['Tu t\'es noyé', () => 'Remonte respirer avant que l\'oxygène s\'épuise.'],
  faim: ['Tu es mort de faim', () => 'Mange avant que la barre de faim soit vide.'],
  vide: ['Tu es tombé hors du monde', () => 'Il n\'y a rien sous la roche-mère.'],
  suffocation: ['Tu as suffoqué', () => 'Ta tête était coincée dans un bloc.'],
  mob: ['Une créature t\'a eu', () => 'Les monstres sortent la nuit et dans le noir.'],
  projectile: ['Abattu par une flèche', () => 'Les squelettes tirent de loin : abrite-toi.'],
  foudre: ['Foudroyé', () => 'Pendant l\'orage, mieux vaut s\'abriter.'],
  oursin: ['Piqué à mort par un oursin', () => 'Leurs piquants ne pardonnent pas : contourne-les.'],
};
const deathEl = document.getElementById('death');
const pauseEl = document.getElementById('pause');
player.onDeath = (cause) => {
  const [title, detail] = DEATH_MESSAGES[cause] ?? ['Tu es mort', () => ''];
  document.getElementById('death-cause').textContent = title;
  document.getElementById('death-detail').textContent = detail();
  const p = player.position;
  document.getElementById('death-stats').innerHTML = `
    <div><dt>Survie</dt><dd>${formatDuration(stats.sinceDeath)}</dd></div>
    <div><dt>Jour</dt><dd>${Math.floor(cycle.time / DAY_LENGTH) + 1}</dd></div>
    <div><dt>Position</dt><dd>${Math.floor(p.x)} ${Math.floor(p.y)} ${Math.floor(p.z)}</dd></div>`;
  stats.sinceDeath = 0;
  screen.close();
  chat.close?.();
  sheet.close();
  deathEl.classList.remove('hidden');
  document.exitPointerLock();
};
document.getElementById('respawn-btn').addEventListener('click', () => {
  // On réapparaît toujours en surface (point de réapparition ou point de départ).
  if (dimensionId !== 'surface') {
    player.vitals.reset();
    player.dead = false;
    const bed = player.bedSpawn;
    const sp = bed ? { x: bed.x + 0.5, y: bed.y + 0.6, z: bed.z + 0.5 } : player.spawnPoint;
    travel('surface', sp ? { x: sp.x, y: sp.y, z: sp.z, exact: true } : { spawn: true });
    return;
  }
  player.respawn();
  deathEl.classList.add('hidden');
  player.lock();
});
document.getElementById('death-menu-btn').addEventListener('click', async () => {
  if (dimensionId !== 'surface') { document.getElementById('respawn-btn').click(); return; }
  player.respawn();
  deathEl.classList.add('hidden');
  await quitToTitle();
});

// --- Écran titre / chargement ------------------------------------------------
const overlay = document.getElementById('overlay');
const sheet = new Sheet();
decorate(document);
document.getElementById('version').textContent = 'v0.4 · Ardoise';
document.getElementById('overlay-world').textContent = worldName;
document.getElementById('world-badge').textContent = dimension.name;
document.getElementById('overlay-status').textContent =
  `${meta ? 'Seed' : 'Nouveau monde · seed'} ${seed}${storage ? '' : ' · sauvegarde indisponible'}`;

const startTime = performance.now();
let readyTime = null;
let worldReadyAt = null; // fin de la génération du point d'apparition (journal de chargement)
let booted = false;      // 1er temps fini : écran titre utilisable
let bootTime = 0;
let started = false;     // 2e temps lancé (« Jouer ») : le monde se génère
let playTime = 0;
// Voyage entre dimensions (arrivée en attente) ou monde choisi dans la liste : pas d'écran titre.
const autoStart = playAsked || !!meta?.arrival;
document.body.classList.add('no-world');
const showLoading = () => loadingScreen.show({
  world: worldName,
  detail: `${dimension.name} · ${meta ? 'seed' : 'nouveau monde · seed'} ${seed}`,
});
// Entrée directe : l'écran de chargement est déjà là sous l'ouverture, le logo vient s'y poser.
if (autoStart) { introTarget = '#loading .loading-logo'; showLoading(); }

/** Lance le 2e temps : écran de chargement, génération du monde autour du joueur. */
function startWorld() {
  if (started) return;
  started = true;
  playTime = performance.now();
  title.hide();
  showLoading();
  loadingScreen.setProgress(BOOT_SHARE, 'Génération du terrain');
  world.prefetch(player.position);
}
let titleYaw = null; // panorama : orientation à rendre au joueur en reprenant la partie

/** Ouvre (ou crée) un autre monde : la page est rechargée avec ses paramètres. */
async function openWorld(name, opts = {}) {
  await save('quit');
  stopSaving = true;
  const url = new URL(location.href);
  for (const k of ['seed', 'mode', 'difficulty', 'world']) url.searchParams.delete(k);
  url.searchParams.set('world', name);
  url.searchParams.set('jouer', '1'); // le joueur a choisi ce monde : il se charge aussitôt
  if (opts.seed) url.searchParams.set('seed', opts.seed);
  if (opts.mode) url.searchParams.set('mode', opts.mode);
  if (opts.difficulty) url.searchParams.set('difficulty', opts.difficulty);
  location.href = url.toString();
}
async function deleteWorld(name) {
  if (name === worldName) stopSaving = true;
  await (await WorldStorage.open(name))?.deleteWorld();
  for (const d of Object.keys(DIMENSIONS)) if (d !== 'surface') await (await WorldStorage.open(`${name}::${d}`))?.deleteWorld();
  removeStats(name);
  removeAchievements(name);
  await saveFile.write(); // sinon le monde reviendrait du fichier au prochain lancement
}
const title = new TitleScreen({
  worldName, sheet, dayLength: DAY_LENGTH,
  listWorlds: () => WorldStorage.listWorlds(),
  deleteWorld, openWorld,
  onPlay: () => (started ? player.lock() : startWorld()),
  onOptions: () => options.open(() => {}),
});

// Fichier de sauvegarde en attente d'autorisation (le navigateur la redemande parfois au lancement) :
// un bouton sur l'écran titre la redonne d'un clic et relit le fichier.
const saveFileBtn = document.getElementById('savefile-btn');
function refreshSaveFileBtn() {
  const waiting = saveFile.linked && saveFile.permission !== 'granted';
  saveFileBtn.classList.toggle('hidden', !waiting);
  if (waiting) saveFileBtn.lastChild.textContent = ` Reprendre « ${saveFile.name} »`;
}
saveFile.onChange(refreshSaveFileBtn);
refreshSaveFileBtn();
saveFileBtn.addEventListener('click', async () => {
  try {
    afterSavesImported(await saveFile.allow(() => save('fichier')));
  } catch (err) {
    hud.toast(`Fichier de sauvegarde : ${err?.message || err}`, 'warn');
  }
  refreshSaveFileBtn();
});
if (fromFile.size) hud.toast(`${fromFile.size} monde${fromFile.size > 1 ? 's' : ''} repris du fichier « ${saveFile.name} »`, 'ok', 'globe');

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  const busy = worldMap.isOpen || screen.isOpen || signEditor.isOpen || nameTagEditor.isOpen || bookScreen.isOpen || tradeScreen.isOpen || chat.isOpen || options.isOpen || sheet.isOpen || !deathEl.classList.contains('hidden') || title.isOpen;
  if (locked) {
    if (title.isOpen && titleYaw !== null) { player.yaw = titleYaw; titleYaw = null; }
    title.hide(); pauseEl.classList.add('hidden'); sheet.close();
    tutorial.start();
  } else if (!busy && readyTime !== null) {
    // Menu pause : la partie est sauvegardée à chaque pause.
    showPause();
    save('pause');
  }
});

function showPause() {
  document.getElementById('pause-info').innerHTML = pauseInfoHtml({
    worldName, dimension, cycle, dayLength: DAY_LENGTH, fixedDay: dimension.fixedDay === true, player, stats,
  });
  pauseEl.classList.remove('hidden');
}

async function quitToTitle() {
  await save('quit');
  stats.save();
  achievements.save();
  pauseEl.classList.add('hidden');
  title.setReady('Reprendre');
  title.show();
  hud.toast(t('hud.saved'), 'ok');
}

document.getElementById('resume-btn').addEventListener('click', () => player.lock());
document.getElementById('pause-controls-btn').addEventListener('click', () => sheet.show('Commandes', 'keys', controlsHtml()));
document.getElementById('pause-stats-btn').addEventListener('click', () => sheet.show(`Statistiques · ${worldName}`, 'chart', statsHtml(stats.data)));
pauseEl.addEventListener('click', (e) => { if (e.target === pauseEl) player.lock(); });

// --- Difficulté, commandes, options ----------------------------------------
function setDifficulty(d) {
  player.difficulty = d;
  if (d === 'paisible') removeHostiles();
  hud.toast(`Difficulté : ${d}`, 'info', 'sword');
}
function removeHostiles() {
  for (const m of entities.mobs ?? []) if (m.hostile && !m.dead && !m.persistent) m.removed = true; // disparaissent sans butin (pas ceux posés à l'œuf)
}
let wantedRenderDistance = renderDistance;
/** Distance de rendu : celle des options, plafonnée par la qualité ; celle de l'URL (?rd=) prime. */
function applyRenderDistance() {
  const rd = params.get('rd') ? renderDistance : renderDistanceFor(qualityLevel(), wantedRenderDistance);
  if (world.renderDistance !== rd) {
    world.renderDistance = rd;
    world.center = null; // recalcule les chunks voulus et décharge les lointains
  }
  fogFar = rd * CHUNK_SIZE;
}
/** Applique le niveau de qualité courant au rendu (résolution, ombres, halo, nuages, particules…). */
function applyQuality() {
  const L = qualityLevel();
  const pr = pixelRatioFor(L, window.devicePixelRatio);
  if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
  postfx.setQuality({ bloom: L.bloom, pixelRatio: pr });
  const sun = cycle.sun;
  const shadows = dimShadows && L.shadows > 0;
  if (shadows && sun.shadow.mapSize.x !== L.shadows) {
    sun.shadow.mapSize.set(L.shadows, L.shadows);
    sun.shadow.map?.dispose();
    sun.shadow.map = null; // recréée à la bonne taille au prochain rendu
  }
  sun.castShadow = shadows;
  renderer.shadowMap.needsUpdate = true;
  shadowEvery = L.shadowEvery;
  minimapEvery = L.minimapEvery;
  clouds.mesh.visible = dimClouds && L.clouds;
  fx.particles.pool.density = L.particles;
  world.meshBudgetMs = L.meshBudgetMs;
  applyRenderDistance();
}
const chat = new Chat(() => ({ player, world, cycle, entities, seed, DAY_LENGTH, setDifficulty, weather: weatherFX }));
chat.onClose = () => { if (!player.dead && !screen.isOpen) player.lock(); };
// Tutoriel du premier lancement : démarre à la première entrée en jeu.
const tutorial = new Tutorial({ player, isScreenOpen: () => screen.isOpen });
/** Après la reprise de mondes depuis un fichier : le monde ouvert est relu s'il en fait partie. */
function afterSavesImported(roots) {
  if (roots?.has(worldName)) { stopSaving = true; location.reload(); return; }
  if (roots?.size) hud.toast(`${roots.size} monde${roots.size > 1 ? 's' : ''} repris du fichier de sauvegarde`, 'ok', 'globe');
}
const options = new Options({
  tutorial,
  saves: {
    file: saveFile,
    before: () => save('fichier'),
    after: afterSavesImported,
    download: downloadSaves,
    importBytes: mergeIntoBrowser,
  },
  apply: (o) => {
    view.setBaseFov(o.fov);
    player.sensitivity = o.sensitivity;
    player.invertY = !!o.invertY;
    document.documentElement.style.setProperty('--ui-scale', o.uiScale ?? 1);
    hud.applySettings({ showCoords: o.showCoords, showFps: o.showFps, showCompass: o.showCompass });
    minimap.setEnabled(o.showMinimap !== false);
    frissons.setOptions({ screamers: o.screamers !== false });
    setFireSpread(o.fireSpread !== false);
    screen.fit?.();
    wantedRenderDistance = o.renderDistance;
    if (qualityChoice !== (o.quality ?? 'auto')) {
      qualityChoice = o.quality ?? 'auto';
      applyQuality();
    } else applyRenderDistance();
  },
  getQuality: () => ({
    levels: QUALITY_LEVELS.map(({ id, label }) => ({ id, label })),
    current: qualityLevel(),
    renderDistance: renderDistanceFor(qualityLevel(), 99),
  }),
  getAudio: () => window.blokara?.audio ?? null,
  getDifficulty: () => player.difficulty,
  setDifficulty,
  onClose: () => {},
});
applyQuality(); // niveau de départ (Auto : selon la machine ou la dernière partie)

document.getElementById('options-btn').addEventListener('click', () => {
  pauseEl.classList.add('hidden');
  options.open(() => showPause());
});
document.getElementById('quit-btn').addEventListener('click', () => quitToTitle());

document.addEventListener('keydown', (e) => {
  // Recherche (qui prend le focus à l'ouverture) : toutes les lettres s'y écrivent, « e » compris.
  // Seule la touche d'ouverture tenue enfoncée (répétition) ne remplit pas un champ encore vide.
  if (screen.isOpen && e.target instanceof HTMLInputElement && e.target.classList.contains('search')
    && keybinds.matches('inventory', e.code) && e.repeat && e.target.value === '') {
    e.preventDefault();
    return;
  }
  // Écran ouvert, recherche quittée (clic dans la palette) : une lettre autre que la touche d'inventaire y retourne.
  if (screen.isOpen && !(e.target instanceof HTMLInputElement) && !e.ctrlKey && !e.metaKey && !e.altKey
    && e.key.length === 1 && /\p{L}/u.test(e.key) && !keybinds.matches('inventory', e.code)) {
    if (screen.focusSearch()) return;
  }
  if (signEditor.isOpen) { if (e.code === 'Escape') signEditor.close(); return; }
  if (nameTagEditor.isOpen) { if (e.code === 'Escape') nameTagEditor.close(false); return; }
  if (bookScreen.isOpen) { if (e.code === 'Escape') bookScreen.close(); return; }
  if (tradeScreen.isOpen) { if (e.code === 'Escape' || e.code === 'KeyE') tradeScreen.close(); return; }
  if (e.target instanceof HTMLInputElement && e.code !== 'Escape') return; // saisie dans un champ (recherche, seed)
  if (worldMap.isOpen) {
    if (e.code === 'Escape' || keybinds.matches('minimap', e.code)) { e.preventDefault(); worldMap.close(); }
    return;
  }
  if (keybinds.matches('hideHud', e.code)) { e.preventDefault(); document.body.classList.toggle('no-hud'); }
  if (keybinds.matches('debug', e.code)) { e.preventDefault(); hud.toggleDebug(); }
  if (keybinds.matches('perspective', e.code) && player.locked && !player.dead) {
    e.preventDefault(); // F5 recharge la page sinon
    hud.toast(view.cyclePerspective(), 'info', 'eye');
    return;
  }
  const chatKey = keybinds.matches('chat', e.code);
  if ((chatKey || e.code === 'Slash' || e.key === '/') && player.locked && !player.dead) {
    e.preventDefault();
    chat.open(chatKey ? '' : '/');
    return;
  }
  if (keybinds.matches('inventory', e.code)) {
    if (screen.isOpen) screen.close();
    else if (player.locked && !player.dead) {
      e.preventDefault(); // sinon la touche d'ouverture (E) s'écrit dans la recherche du Créatif, qui prend le focus
      screen.open(player.creative ? 'creatif' : 'inventaire');
    }
  }
  if (e.code === 'Escape' && sheet.isOpen) { sheet.close(); return; }
  if (e.code === 'Escape' && options.isOpen) options.close();
  else if (e.code === 'Escape' && screen.isOpen) screen.close();
  else if (e.code === 'Escape' && !pauseEl.classList.contains('hidden')) player.lock();
  if (!player.locked) return;
  if (keybinds.matches('fastTime', e.code)) cycle.speed = cycle.speed === 1 ? 60 : 1;
  if (keybinds.matches('minimap', e.code) && e.shiftKey && minimap.enabled) {
    hud.toast(minimap.toggleSize() === 'large' ? 'Minicarte agrandie' : 'Minicarte normale', 'info', 'eye');
  } else if (keybinds.matches('minimap', e.code) && !player.dead) {
    e.preventDefault();
    worldMap.open();
    return;
  }
  if (keybinds.matches('gamemode', e.code)) {
    player.setMode(player.mode === 'creatif' ? 'survie' : 'creatif');
    hud.toast(`Mode ${t('mode.' + player.mode)}`, 'ok', player.mode === 'creatif' ? 'sparkle' : 'heart');
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  postfx.setSize(window.innerWidth, window.innerHeight);
  view.resize(window.innerWidth, window.innerHeight);
});

// --- Sauvegarde --------------------------------------------------------------
let saving = false;
let pendingDimension = null; // voyage en cours : dimension d'arrivée
let pendingArrival = null;   // { x, z, portal } enregistré pour la dimension d'arrivée

/**
 * Voyage vers une autre dimension : position convertie (1 bloc d’ᾍδης = 8 en surface),
 * sauvegarde, puis rechargement de la page dans la nouvelle dimension.
 * opts : { portal: true } (chercher ou construire un portail), { exact: true, x, y, z }, { spawn: true }.
 */
async function travel(target, opts = {}) {
  if (pendingDimension) return;
  const to = getDimension(target);
  const k = dimension.scale / to.scale;
  const p = player.position;
  // Points de retour : en quittant une dimension, on retient où l'on était (pour y revenir quand
  // la dimension visée a une arrivée fixe, comme Ελίζ).
  const returnPoints = { ...(meta?.returnPoints ?? {}), [dimensionId]: { x: p.x, z: p.z } };
  meta = { ...(meta ?? {}), returnPoints };
  const back = target === 'surface' && to.scale === dimension.scale ? returnPoints.surface : null;
  pendingArrival = opts.exact ? { x: opts.x, y: opts.y, z: opts.z, exact: true }
    : opts.spawn ? { spawn: true }
    : to.fixedArrival ? { ...to.fixedArrival, portal: !!opts.portal, portalKey: opts.portalKey }
    : back ? { x: back.x, z: back.z, portal: true, portalKey: opts.portalKey }
    : { x: Math.floor(p.x * k) + 0.5, z: Math.floor(p.z * k) + 0.5, portal: !!opts.portal, portalKey: opts.portalKey };
  pendingDimension = target;
  hud.toast(target === 'surface' ? 'Retour à la surface…' : target === 'fournaise' ? 'Voyage vers ᾍδης…' : `Voyage vers ${to.name}…`);
  document.exitPointerLock();
  // Attendre une éventuelle sauvegarde en cours, puis sauvegarder avec la nouvelle dimension.
  while (saving) await new Promise((r) => setTimeout(r, 50));
  await save('travel');
  location.reload();
}
// Portail : de la surface vers la dimension du portail, et de toute autre dimension vers la surface.
player.onPortal = (key) => {
  const target = dimensionId !== 'surface' ? 'surface'
    : key === 'portail_elise' ? 'elise' : key === 'portail_ioanna' ? 'ioanna' : key === 'portail_abysses' ? 'abysses' : 'fournaise';
  travel(target, { portal: true, portalKey: key });
};
let stopSaving = false;
let lastAutosave = 0;
let editTimer = 0;

async function save(reason) {
  if (!storage || saving || stopSaving || readyTime === null) return;
  saving = true;
  const chunks = world.takeUnsaved();
  try {
    const dims = { ...(meta?.dims ?? {}) };
    dims[dimensionId] = {
      blockEntities: blockEntities.serialize(), entities: entities.serialize(), simulation: world.simulation.serialize(),
    };
    const nextMeta = {
      seed, time: cycle.time, player: player.serialize(), dimension: pendingDimension ?? dimensionId, dims,
      arrival: pendingArrival, returnPoints: meta?.returnPoints, created: meta?.created ?? Date.now(), played: Date.now(),
      weather: weatherFX?.serialize() ?? meta?.weather,
    };
    if (chunkStorage !== storage) {
      await chunkStorage.save({ of: worldName }, chunks);
      await storage.save(nextMeta, []);
    } else {
      await storage.save(nextMeta, chunks);
    }
    meta = nextMeta;
    world.markSaved(chunks);
    if (reason === 'autosave') hud.toast(t('hud.saved'), 'ok', 'cube');
    if (reason !== 'travel') stats.save();
    achievements.save();
    const fileWrite = saveFile.afterSave(reason);
    if (reason === 'quit' || reason === 'travel') await fileWrite; // la page va changer
  } catch (err) {
    console.error('Échec de la sauvegarde', err);
    hud.toast('Échec de la sauvegarde', 'warn');
  } finally {
    saving = false;
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save('hidden'); });
window.addEventListener('pagehide', () => save('pagehide'));

// --- Boucle ------------------------------------------------------------------
const clock = new THREE.Clock();
let elapsed = 0;
let fps = 0, frames = 0, fpsTimer = 0;
let lastLoadingRender = -1;
let frameNo = 0;

function frame() {
  const dt = clock.getDelta();
  // Chargement : les workers reçoivent leurs travaux avant la préparation (qui peut bloquer la page
  // le temps d'une compilation de shader) ; ils génèrent ainsi le monde pendant ce temps.
  if (started && (readyTime === null || arrival)) { world.setEager(true); world.update(player.position); }
  // Préparation découpée : quelques millisecondes par image (plus pendant le chargement).
  // Pendant les animations (ouverture, île), on leur laisse de la marge pour rester fluides.
  if (!boot.finished) boot.pump(intro.done ? 16 : 10);
  else if (started && !prep.finished) prep.pump(readyTime !== null ? 4 : 12);
  else if (readyTime !== null && !later.finished) later.pump(3);
  elapsed += dt;
  frames++; fpsTimer += dt;
  if (fpsTimer >= 0.5) { fps = Math.round(frames / fpsTimer); frames = 0; fpsTimer = 0; }
  frameNo++;
  // Qualité automatique : mesurée seulement en jeu (ni chargement, ni menu, ni écran de mort).
  if (qualityChoice === 'auto' && readyTime !== null && !arrival && player.locked && !document.hidden) {
    const change = governor.tick(dt);
    if (change) {
      applyQuality();
      try { localStorage.setItem(QUALITY_KEY, governor.level.id); } catch { /* ignoré */ }
      hud.toast(`Qualité ${change < 0 ? 'baissée' : 'remontée'} : ${governor.level.label}`, 'info', 'eye');
    }
  }

  if (arrival) {
    if (world.spawnProgress(player.position, 2) >= 1) completeArrival();
  } else {
    player.update(dt);
  }
  view.update(dt, elapsed);
  portalOpening.update(dt);
  blockEntities.tick(dt, world);
  if (readyTime !== null) tickBeacons(player.blockEntities ?? blockEntities, player.world ?? world, player, dt);
  if (readyTime !== null && !arrival) {
    // Générateurs (donjons, salles des épreuves) et coffres-forts : l'épreuve est funeste la nuit.
    const bes = player.blockEntities ?? blockEntities, w = player.world ?? world;
    tickTrials({ bes, world: w, player, entities, dt, night: dimension.hasSky && !dimension.fixedDay && cycle.daylight < 0.35 });
    tickVaults({ bes, world: w, entities, dt });
    tickPassage({ world: w, player, entities, dt, bes });
  }
  // Pendant un chargement (écran titre ou arrivée dans une dimension), les workers sont relancés
  // dès qu'ils rendent un résultat, sans attendre l'image suivante.
  if (started) {
    world.setEager(readyTime === null || !!arrival);
    world.update(player.position);
  }
  cycle.update(dt, player.position);
  if (dimension.id === 'ioanna') {
    // Ιωάννα : éternel soir rose, soleil bas et doré (ombres longues), ambiance lilas moins forte que le
    // soleil pour garder du relief sur le marbre clair.
    cycle.sun.intensity = 2.6;
    cycle.sun.color.copy(IOANNA_SUN_COLOR);
    cycle.sun.position.copy(player.position).addScaledVector(IOANNA_SUN, 160);
    cycle.sun.target.position.copy(player.position);
    cycle.ambient.intensity = 0.72;
    cycle.ambient.color.setRGB(1.0, 0.8, 0.92);
    cycle.ambient.groundColor.setRGB(0.46, 0.32, 0.44);
    cycle.daylight = 1;
  } else if (dimension.fixedDay) {
    // Ελίζ : soleil fixe, ciel vert clair, lumière douce.
    cycle.sun.intensity = 2.2;
    cycle.sun.color.copy(fixedDayCycle.sunColor);
    cycle.sun.position.copy(player.position).addScaledVector(FIXED_SUN, 160);
    cycle.sun.target.position.copy(player.position);
    cycle.ambient.intensity = 1.05;
    cycle.ambient.color.setRGB(0.86, 1.0, 0.84);
    cycle.ambient.groundColor.setRGB(0.42, 0.52, 0.38);
    cycle.daylight = 1;
  } else if (dimension.underwater) {
    // Άβυσσος : une lueur bleue qui filtre de très haut (de plus en plus faible en descendant), le reste
    // vient des cristaux, des coraux et des créatures qui luisent.
    const lift = Math.max(0, Math.min(1, (player.position.y + 30) / 150));
    cycle.sun.intensity = 0.15 + 0.35 * lift;
    cycle.sun.color.setRGB(0.42, 0.72, 1.0);
    cycle.sun.position.copy(player.position).add(ABYSS_SUN);
    cycle.sun.target.position.copy(player.position);
    cycle.ambient.intensity = (0.45 + 0.25 * lift) * (1 - 0.6 * abyssFX.darkness);
    cycle.ambient.color.setRGB(0.48, 0.74, 1.0);
    cycle.ambient.groundColor.setRGB(0.06, 0.12, 0.18);
    cycle.daylight = 0;
  } else if (!dimension.hasSky) {
    // ᾍδης : ni soleil ni lune, lumière ambiante fixe et chaude.
    cycle.sun.intensity = 0;
    cycle.ambient.intensity = 0.55;
    cycle.ambient.color.setRGB(1.0, 0.55, 0.42);
    cycle.ambient.groundColor.setRGB(0.45, 0.12, 0.08);
  }
  weatherFX?.update(dt); // après le cycle : ciel couvert, lumière grise, éclairs
  if (readyTime !== null) { entities.update(dt); survival.update(dt); voltiteFrame({ world, player, entities }); }
  updateNightVision();
  if (player.difficulty === 'paisible') removeHostiles();
  sky.update(camera, cycle);
  clouds.update(camera, cycle, elapsed);
  world.updateShaders(elapsed, dimension.fixedDay ? fixedDayCycle : cycle);
  updateFog();
  weatherFX?.postUpdate(scene.fog, player.headInWater || player.headInLava);
  fx.update(dt);
  if (readyTime !== null) frissons.update(dt);
  blockAnims.update(dt);
  treeFalls.update(dt);
  hammerSmashes.update(dt);
  enchantTables.update(dt);
  beaconBeams.update(dt);
  shellBoxes.update(dt);
  mannequins.update(dt, player.position);
  bannerCloth.update(dt, player.position);
  trialFX.update(dt, player.position);
  passageFX.update(dt, player.position);
  ioannaFX.update(dt, player.position);
  abyssFX.update(dt, player.position);
  potionFX.update(dt);
  elytraFX.update(dt);
  weaponFX.update(dt);
  updateGlint(elapsed);
  chestAnims.update(dt);
  fenetreAnims.update(dt);
  poleFX.update(dt);
  workbenchAnims.update(dt);
  stationAnims.update(dt);
  throwables.update(dt);
  leashes.update();
  blockDecor.update(dt, player.position);

  if (!booted) {
    // 1er temps : l'ouverture couvre les 30 premiers % (interface, icônes, shaders du terrain).
    const a = boot.progress;
    intro.setProgress(a, 'Chargement', a * BOOT_SHARE);
    title.setProgress(a * BOOT_SHARE, 'Chargement');
    if (boot.finished) {
      booted = true;
      bootTime = (performance.now() - startTime) / 1000;
      title.setReady(meta?.player ? 'Reprendre' : 'Jouer');
      if (autoStart) startWorld();
    }
  } else if (started && readyTime === null) {
    treeFalls.prime(camera); // arbre abattu et éclats dessinés une fois : pas de gel au premier abattage
    // 2e temps : génération du monde et fin de la préparation, sur l'écran de chargement.
    const worldProgress = world.spawnProgress(player.position);
    if (worldProgress >= 1) worldReadyAt ??= performance.now();
    const b = worldProgress * 0.8 + prep.progress * 0.2;
    const stage = worldProgress < 0.35 ? 'Génération du terrain' : worldProgress < 1 ? 'Lumière et maillage des chunks' : 'Préparation des créatures et des effets';
    loadingScreen.setProgress(BOOT_SHARE + (1 - BOOT_SHARE) * b, stage);
    intro.setProgress(1, 'Chargement', BOOT_SHARE);
    if (worldProgress >= 1 && prep.finished && treeFalls.primed && !player.frozen) {
      readyTime = (performance.now() - startTime) / 1000;
      console.info(`Blokara : prêt en ${readyTime.toFixed(1)} s (écran titre ${bootTime.toFixed(1)} s, monde ${(((worldReadyAt ?? performance.now()) - playTime) / 1000).toFixed(1)} s après « Jouer », compilation ${parallelShaders ? 'en parallèle' : 'bloquante'} ; ${boot.report}, ${prep.report} ; ${world.pool.size} workers)`);
      document.body.classList.remove('no-world');
      if (!meta) save('create');
      events.emit('world:ready', {});
      if (gpuSoftware) hud.toast('Accélération matérielle désactivée dans le navigateur : le jeu sera lent', 'warn');
      loadingScreen.setReady(() => {
        loadingScreen.hide();
        player.lock();
      });
    }
  } else if (readyTime !== null) {
    // Écran titre : la caméra tourne lentement pour faire un panorama du monde.
    if (title.isOpen && !player.locked) {
      if (titleYaw === null) titleYaw = player.yaw;
      player.yaw += dt * 0.04;
    }
    // Sauvegarde : peu après une modification, et toutes les 5 minutes.
    if (world.unsaved.size > 0) {
      editTimer += dt;
      if (editTimer > EDIT_SAVE_DELAY) { editTimer = 0; save('edit'); }
    } else editTimer = 0;
    if (elapsed - lastAutosave > AUTOSAVE_INTERVAL) { lastAutosave = elapsed; save('autosave'); }
  }

  stats.tick(dt, player, player.locked && readyTime !== null);
  if (readyTime !== null) achievements.tick(dt);
  tutorial.update(dt);
  hud.update();
  if (readyTime !== null && !title.isOpen && frameNo % minimapEvery === 0) minimap.update();
  worldMap.update();
  survivalHud.update();
  screen.update();
  // Pendant la génération du point d'apparition, l'image de fond est rendue au plus 2 fois par
  // seconde : le temps ainsi libéré va au chargement des chunks (gros gain sur les petites machines).
  const loading = readyTime === null || !!arrival;
  // Avant « Jouer », il n'y a pas encore de monde à dessiner (l'écran titre a son propre fond).
  if (started && (!loading || elapsed - lastLoadingRender >= 0.5)) {
    lastLoadingRender = elapsed;
    if (frameNo % shadowEvery === 0 || loading) renderer.shadowMap.needsUpdate = true;
    view.renderHand(readyTime !== null && !title.isOpen && !document.body.classList.contains('no-hud'));
    postfx.render(elapsed, player.headInWater || player.headInLava);
  }
  hud.updateDebug(debugLines());
  requestAnimationFrame(frame);
}
frame();
if (import.meta.env.DEV) window.__blokara = { renderer, scene, camera, player, world, entities, screen, fx, portalOpening, view, events, title, bannerCloth, frissons, trialFX, passageFX, ioannaFX, abyssFX, potionFX, blockEntities, cycle, get ready() { return readyTime !== null; } };

// Vision nocturne (potion) : le terrain reçoit une lumière ambiante forte.
function updateNightVision() {
  const on = player.vitals.hasEffect('vision_nocturne');
  if (on === !!updateNightVision.on) return;
  updateNightVision.on = on;
  for (const m of [world.materials.solid, world.materials.water]) {
    const u = m.userData.uniforms;
    if (on) u.uAmbient?.value.setRGB(...dimension.ambient.map((a) => Math.max(a, 0.55)));
    else u.uAmbient?.value.setRGB(...dimension.ambient);
  }
}

function updateFog() {
  if (dimension.underwater && !player.headInLava) {
    const now = performance.now() / 1000, p = player.position;
    if (now - abyssFogState.at > 0.5) {
      abyssFogState.at = now;
      const g = world.generator;
      abyssFogState.biome = g.getBiome3D?.(Math.floor(p.x), Math.floor(p.y + 1.6), Math.floor(p.z)) ?? 'abysses_plaine';
    }
    const target = abyssFog(p.y + 1.6, abyssFogState.biome, abyssFX.darkness, !player.headInWater);
    blendFog(abyssFogState, target, Math.min(1, (now - (abyssFogState.last ?? now)) * 1.6) || 0.05);
    abyssFogState.last = now;
    // Couleurs données en sRGB (comme les teintes des blocs), pas en linéaire : sinon l'eau paraît délavée.
    scene.fog.color.setRGB(abyssFogState.r, abyssFogState.g, abyssFogState.b, THREE.SRGBColorSpace);
    scene.fog.near = abyssFogState.near; scene.fog.far = abyssFogState.far;
    scene.background?.setRGB?.(abyssFogState.r, abyssFogState.g, abyssFogState.b, THREE.SRGBColorSpace);
    return;
  }
  if (player.headInLava) {
    scene.fog.color.set(0xb33a0a);
    scene.fog.near = 0.1; scene.fog.far = 3;
  } else if (player.headInWater) {
    scene.fog.color.set(0x12407f).multiplyScalar(0.4 + 0.6 * cycle.daylight);
    scene.fog.near = 1; scene.fog.far = 22;
  } else if (!dimension.hasSky) {
    scene.fog.color.set(dimension.fogColor);
    scene.fog.near = fogFar * dimension.fogNear; scene.fog.far = fogFar * dimension.fogFar;
  } else {
    scene.fog.color.copy(cycle.horizon);
    scene.fog.near = fogFar * 0.72; scene.fog.far = fogFar * 1.02;
  }
}

function debugLines() {
  const p = player.position;
  const bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
  const cx = Math.floor(bx / CHUNK_SIZE), cz = Math.floor(bz / CHUNK_SIZE);
  const yaw = ((player.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const facing = ['Nord (-Z)', 'Ouest (-X)', 'Sud (+Z)', 'Est (+X)'][Math.round(yaw / (Math.PI / 2)) % 4];
  const tg = player.target;
  const mem = performance.memory ? `${Math.round(performance.memory.usedJSHeapSize / 1048576)} Mo` : 'n/d';
  return [
    `Blokara · ${fps} FPS · distance ${world.renderDistance} chunks`,
    `Qualité ${qualityLevel().label}${qualityChoice === 'auto' ? ` (auto, machine : ${levelById(hwLevel).label})` : ''} · résolution ×${renderer.getPixelRatio().toFixed(2)} · ombres ${cycle.sun.castShadow ? cycle.sun.shadow.mapSize.x : 'non'} · halo ${postfx.bloom.enabled ? 'oui' : 'non'}`,
    `XYZ ${p.x.toFixed(2)} / ${p.y.toFixed(2)} / ${p.z.toFixed(2)}`,
    `Bloc ${bx} ${by} ${bz} · chunk ${cx} ${cz} (local ${bx - cx * CHUNK_SIZE} ${bz - cz * CHUNK_SIZE})`,
    `${dimension.name} · biome ${BIOME_NAMES[world.generator.getBiome3D?.(bx, by, bz) ?? world.generator.getBiome(bx, bz)] ?? world.generator.getBiome(bx, bz)} · face ${facing}`,
    `Visé ${tg ? `${blockName(tg.id)} @ ${tg.pos.x} ${tg.pos.y} ${tg.pos.z}` : '—'}`,
    `Lumière ciel ${world.getSkyLight(bx, by + 1, bz)} · bloc ${world.getBlockLight(bx, by + 1, bz)} · calcul ${world.pool.averageLightMs?.toFixed(2) ?? '?'} ms/chunk`,
    `Mode ${t('mode.' + player.mode)}${player.flying ? ' (vol)' : ''}${player.sprinting ? ' · sprint' : ''}${player.sneaking ? ' · accroupi' : ''}`,
    `Niveau ${player.xp.level} (${player.xp.points} pts) · effets ${player.vitals.effects.map((e) => `${e.type} ${Math.ceil(e.seconds)} s`).join(', ') || 'aucun'}`,
    `Vie ${player.vitals.health.toFixed(1)} · faim ${player.vitals.hunger} · saturation ${player.vitals.saturation.toFixed(1)} · épuisement ${player.vitals.exhaustion.toFixed(2)} · air ${player.vitals.air.toFixed(1)}`,
    `Chunks affichés ${world.loadedChunkCount} / chargés ${world.chunks.size} · tâches ${world.pool.busy}`,
    `Génération ${world.pool.averageGenMs.toFixed(1)} ms/chunk · ${world.pool.size} workers`,
    `Entités ${entities.count} (${entities.passiveCount} passives, ${entities.hostileCount} hostiles) · IA ${entities.stats.aiMs.toFixed(2)} ms`,
    `Jour ${Math.floor(cycle.time / DAY_LENGTH)} · tick ${cycle.ticks} · lune ${cycle.moonPhase}/8`,
    ...(weatherFX ? [weatherFX.debugLine()] : []),
    `Simulation tick ${world.simulation.tickCount} · ${world.simulation.pendingCount} en attente · ${world.simulation.stats.lastTickMs.toFixed(2)} ms/tick`,
    `Mémoire JS ${mem} · non sauvegardés ${world.unsaved.size}`,
    `GPU ${gpuName}${gpuSoftware ? ' ⚠ RENDU LOGICIEL : activer l\'accélération matérielle' : ''}`,
    `Écran ${renderer.domElement.width}×${renderer.domElement.height} px (ratio ${renderer.getPixelRatio()})`,
    `Monde prêt en ${readyTime?.toFixed(1) ?? '…'} s · seed ${seed}`,
  ];
}

function findSpawn(gen) {
  // Spirale depuis l'origine jusqu'à un sol émergé, pas trop haut et assez plat : sur un flanc de
  // montagne, les premiers pas faisaient dévaler une pente de 20 blocs et coûtaient la moitié de la vie.
  const flat = (x, z, h) => [[4, 0], [-4, 0], [0, 4], [0, -4]].every(([dx, dz]) => Math.abs(gen.getHeight(x + dx, z + dz) - h) <= 3);
  let fallback = null;
  for (let r = 0; r < 64; r++) {
    const n = Math.max(1, r * 8);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = Math.round(Math.cos(a) * r * 8), z = Math.round(Math.sin(a) * r * 8);
      const h = gen.getHeight(x, z);
      if (h <= SEA_LEVEL + 1 || h >= SEA_LEVEL + 40) continue;
      if (flat(x, z, h)) return { x, z };
      fallback ??= { x, z };
    }
  }
  return fallback ?? { x: 0, z: 0 };
}

function parseSeed(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (Number.isFinite(n)) return Math.floor(n) | 0;
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h | 0;
}

// Pour bidouiller dans la console du navigateur.
window.blokara = { weather: weatherFX, intro, enchantTables, beaconBeams, shellBoxes, mannequins, elytraFX, weaponFX, throwables, nameTagEditor, bookScreen, tradeScreen, leashes, view, portalOpening, stats, title, sheet, showPause, audio: fx.audio, particles: fx.particles, blockAnims, treeFalls, hammerSmashes, chestAnims, fenetreAnims, workbenchAnims, stationAnims, poleFX, blockDecor, signEditor, chat, options, events, world, player, entities, scene, camera, seed, cycle, renderer, postfx, save, storage, blockEntities, screen, hud, minimap, worldMap, dimension, BLOCK, travel, survival };
