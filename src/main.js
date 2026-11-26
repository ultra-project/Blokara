import * as THREE from 'three';
import { World } from './world/World.js';
import { Player } from './player/Player.js';
import { CHUNK_SIZE, RENDER_DISTANCE } from './world/constants.js';
import { Sky } from './render/Sky.js';
import { Clouds } from './render/Clouds.js';
import { DayCycle } from './render/DayCycle.js';
import { PostFX } from './render/PostFX.js';

// --- Rendu -------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const fogFar = RENDER_DISTANCE * CHUNK_SIZE;
scene.fog = new THREE.Fog(0x87b7e8, fogFar * 0.72, fogFar * 1.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 900);

const cycle = new DayCycle(scene, 0.32);
const sky = new Sky();
scene.add(sky.mesh);
const clouds = new Clouds(118);
scene.add(clouds.mesh);
const postfx = new PostFX(renderer, scene, camera);

// --- Monde & joueur ----------------------------------------------------------
const seedParam = new URLSearchParams(location.search).get('seed');
const seed = seedParam ? Number(seedParam) || hashString(seedParam) : Math.floor(Math.random() * 1e9);

const world = new World(scene, seed);
const player = new Player(camera, world, renderer.domElement);
scene.add(player.highlight);

// Spawn : on cherche un point au-dessus de l'eau près de l'origine.
const spawn = findSpawn(world);
world.preload(spawn.x, spawn.z, 2);
player.spawnAt(spawn.x + 0.5, spawn.z + 0.5);

// --- UI ----------------------------------------------------------------------
const overlay = document.getElementById('overlay');
const hud = document.getElementById('hud');
overlay.addEventListener('click', () => player.lock());
document.addEventListener('pointerlockchange', () => {
  overlay.classList.toggle('hidden', document.pointerLockElement === renderer.domElement);
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyN') cycle.speed = cycle.speed === 1 ? 60 : 1; // accélérer le temps
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  postfx.setSize(window.innerWidth, window.innerHeight);
});

// --- Boucle ------------------------------------------------------------------
const clock = new THREE.Clock();
let elapsed = 0;
let fps = 0, frames = 0, fpsTimer = 0;

function frame() {
  const dt = clock.getDelta();
  elapsed += dt;
  frames++; fpsTimer += dt;
  if (fpsTimer >= 0.5) { fps = Math.round(frames / fpsTimer); frames = 0; fpsTimer = 0; }

  player.update(dt);
  world.update(player.position);
  cycle.update(dt, player.position);
  sky.update(camera, cycle);
  clouds.update(camera, cycle, elapsed);
  world.updateShaders(elapsed, cycle);

  // Brouillard : couleur de l'horizon, resserré sous l'eau.
  const underwater = player.headInWater;
  if (underwater) {
    scene.fog.color.set(0x12407f).multiplyScalar(0.4 + 0.6 * cycle.daylight);
    scene.fog.near = 1;
    scene.fog.far = 22;
  } else {
    scene.fog.color.copy(cycle.horizon);
    scene.fog.near = fogFar * 0.72;
    scene.fog.far = fogFar * 1.02;
  }

  postfx.render(elapsed, underwater);

  const p = player.position;
  hud.textContent =
    `Blokara  ·  seed ${seed}  ·  ${cycle.clockText}${cycle.speed > 1 ? ' ⏩' : ''}\n` +
    `FPS ${fps}  ·  chunks ${world.loadedChunkCount}\n` +
    `x ${p.x.toFixed(1)}  y ${p.y.toFixed(1)}  z ${p.z.toFixed(1)}\n` +
    `Bloc : ${player.selectedBlockName}`;

  requestAnimationFrame(frame);
}
frame();

// --- Utilitaires -------------------------------------------------------------
function findSpawn(world) {
  // Spirale depuis l'origine jusqu'à trouver un sol émergé.
  for (let r = 0; r < 40; r++) {
    for (let i = 0; i < Math.max(1, r * 8); i++) {
      const a = (i / Math.max(1, r * 8)) * Math.PI * 2;
      const x = Math.round(Math.cos(a) * r * 8);
      const z = Math.round(Math.sin(a) * r * 8);
      const h = world.generator.getHeight(x, z);
      if (h > 34) return { x, z, h };
    }
  }
  return { x: 0, z: 0 };
}

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// Pour bidouiller dans la console du navigateur.
window.blokara = { world, player, scene, camera, seed, cycle, renderer, postfx };
