import * as THREE from 'three';
import { World } from './world/World.js';
import { Player } from './player/Player.js';
import { CHUNK_SIZE, RENDER_DISTANCE } from './world/constants.js';

// --- Rendu -------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const SKY = new THREE.Color(0x87b7e8);
scene.background = SKY;
const fogFar = RENDER_DISTANCE * CHUNK_SIZE;
scene.fog = new THREE.Fog(SKY, fogFar * 0.6, fogFar);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 600);

// Lumière : hémisphère (ciel/sol) + soleil directionnel.
scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x5a4a3a, 0.9));
const sun = new THREE.DirectionalLight(0xfff2d8, 1.1);
sun.position.set(0.6, 1, 0.3).normalize();
scene.add(sun);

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

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Boucle ------------------------------------------------------------------
const clock = new THREE.Clock();
let fps = 0, frames = 0, fpsTimer = 0;

function frame() {
  const dt = clock.getDelta();
  frames++; fpsTimer += dt;
  if (fpsTimer >= 0.5) { fps = Math.round(frames / fpsTimer); frames = 0; fpsTimer = 0; }

  player.update(dt);
  world.update(player.position);

  // Teinte sous l'eau.
  const underwater = player.headInWater;
  scene.background = underwater ? new THREE.Color(0x1d4f9c) : SKY;
  scene.fog.color.copy(scene.background);
  scene.fog.near = underwater ? 2 : fogFar * 0.6;
  scene.fog.far = underwater ? 24 : fogFar;

  renderer.render(scene, camera);

  const p = player.position;
  hud.textContent =
    `Blokara  ·  seed ${seed}\n` +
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
window.blokara = { world, player, scene, camera, seed };
