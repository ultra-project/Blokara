// Météo à l'écran (surface seulement) : pluie, neige, sable soufflé, éclairs, ciel couvert, brouillard
// et sol mouillé. L'état du temps vient de gameplay/weather.js ; les sons de audio/weatherSounds.js.
//
// Tout reste en carrés :
//  - gouttes : fines baguettes de lumière qui tombent en biais avec le vent ; flocons : petits cubes
//    qui tournoient ; sable : grains cubiques chassés à l'horizontale ;
//  - les gouttes éclatent en gerbes de carrés au sol ; les flaques (shader du terrain) se rident
//    d'anneaux carrés ; la neige se dépose pixel par pixel sur le dessus des blocs ;
//  - l'éclair descend en marches d'escalier (segments alignés sur les axes) avec ses ramifications,
//    frappe, se rallume deux ou trois fois, et le tonnerre arrive avec le retard du son.
//
// Performance : les précipitations sont entièrement animées dans le shader (aucun calcul par goutte
// sur le processeur, un appel de dessin par couche). Deux petites textures autour du joueur disent
// au GPU où la pluie s'arrête (hauteur du premier bloc de chaque colonne : rien sous un toit) et ce
// qui tombe où (pluie, neige ou sable selon le biome). Elles sont remplies par petits morceaux à
// chaque image. Le nombre de gouttes suit la qualité graphique (render/Quality.js).
import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS } from '../world/blocks.js';
import { BIOMES } from '../world/features/biomes.js';
import { MAX_Y, MIN_Y, CHUNK_SIZE, CHUNK_HEIGHT } from '../world/constants.js';
import { WeatherState, PRECIP, precipitationFor, weatherRef } from '../gameplay/weather.js';
import { SHAPE, FLAG } from './particles.js';

/** Gouttes de pluie affichées au plus fort de l'averse, par niveau de qualité. */
export const PRECIP_BUDGET = { 'tres-bas': 1200, bas: 2400, moyen: 4500, haut: 7000, ultra: 10000 };

const HMAP = 64;          // carte des hauteurs : 64 × 64 colonnes (1 bloc)
const PCELL = 8;          // carte des précipitations : cases de 8 blocs
const PMAP = 32;          // … 32 × 32 cases (256 blocs)
const PSNAP = 64;         // la carte des précipitations se recale tous les 64 blocs
const NO_TOP = -1e4;      // colonne pas encore connue : la pluie tombe jusqu'en bas

/** Blocs qui arrêtent la pluie : tout sauf l'air et les petites plantes qu'elle traverse. */
const STOPS = new Uint8Array(BLOCK_DEFS.length);
for (let i = 1; i < BLOCK_DEFS.length; i++) {
  const d = BLOCK_DEFS[i];
  if (!d) continue;
  STOPS[i] = d.solid || d.liquid || d.pattern === 'leaves' || d.layer === 'translucent' || d.pattern === 'glass' ? 1 : 0;
}
const IS_WATER = new Uint8Array(BLOCK_DEFS.length);
for (let i = 1; i < BLOCK_DEFS.length; i++) if (BLOCK_DEFS[i]?.liquid && BLOCK_DEFS[i].pattern === 'water') IS_WATER[i] = 1;

// --- Précipitations : une couche instanciée animée dans le shader -----------------------------------

const PRECIP_VERTEX = /* glsl */ `
  #include <fog_pars_vertex>
  attribute vec4 aSeed;            // (x, z dans la boîte, phase de chute, tirage)
  uniform float uTime;
  uniform vec3 uCam;
  uniform float uRadius;           // demi-côté de la boîte autour de la caméra
  uniform float uSpan;             // hauteur de la boîte
  uniform float uBelow;            // la boîte commence à uBelow sous la caméra
  uniform float uSpeed;            // vitesse de chute (blocs/s)
  uniform vec2 uWind;              // vent (blocs/s)
  uniform vec3 uSize;              // largeur, longueur, épaisseur
  uniform float uKind;             // 0 pluie, 1 neige, 2 sable
  uniform sampler2D uHeights;      // hauteur du premier bloc de chaque colonne
  uniform vec2 uHOrigin;
  uniform sampler2D uPrecip;       // (pluie, neige, sable) par case de 8 blocs
  uniform vec2 uPOrigin;
  uniform float uPSize;
  uniform vec3 uPEdge;             // valeur hors de la carte
  varying float vFade;
  varying vec3 vN;

  vec2 wrapAround(vec2 base, vec2 cam, float r) {
    return cam - r + mod(base - (cam - r), 2.0 * r);
  }

  void main() {
    float period = uSpan / uSpeed;
    float t = fract(uTime / period + aSeed.z);
    float y = uCam.y - uBelow + uSpan * (1.0 - t);
    vec2 base = aSeed.xy * 2.0 * uRadius + uWind * uTime; // la goutte dérive avec le vent pendant sa chute
    // Flocons : ils flottent et tournoient ; grains de sable : ils sautillent dans le vent.
    if (uKind > 0.5 && uKind < 1.5) {
      base += vec2(sin(uTime * 0.9 + aSeed.w * 40.0), cos(uTime * 0.7 + aSeed.w * 23.0)) * 0.6;
    } else if (uKind > 1.5) {
      y += sin(uTime * 3.0 + aSeed.w * 50.0) * 0.4;
    }
    vec2 xz = wrapAround(base, uCam.xz, uRadius);

    // Où tombe quoi : la case de la carte des précipitations (pluie, neige, sable).
    vec2 puv = (xz - uPOrigin) / uPSize;
    vec3 pc = (puv.x < 0.0 || puv.y < 0.0 || puv.x > 1.0 || puv.y > 1.0) ? uPEdge : texture2D(uPrecip, puv).rgb;
    float share = uKind < 0.5 ? pc.r : uKind < 1.5 ? pc.g : pc.b;
    // Sol de la colonne : la goutte disparaît en touchant le premier bloc (toit, feuillage, eau).
    vec2 cell = floor(xz) - uHOrigin + 0.5;
    float top = -10000.0;
    if (cell.x > 0.0 && cell.y > 0.0 && cell.x < ${HMAP}.0 && cell.y < ${HMAP}.0) top = texture2D(uHeights, cell / ${HMAP}.0).r;
    float alive = step(aSeed.w, share) * step(top, y);

    vec3 p = position * uSize;
    if (uKind < 0.5) {
      p.xz += p.y * (-uWind / uSpeed);   // la goutte s'allonge dans le sens de sa chute
    } else {
      float a = uTime * (uKind < 1.5 ? 1.3 : 5.0) + aSeed.w * 30.0;
      float c = cos(a), s = sin(a);
      p = vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
      if (uKind < 1.5) { float b = a * 0.7; p = vec3(p.x, cos(b) * p.y - sin(b) * p.z, sin(b) * p.y + cos(b) * p.z); }
    }
    vec3 world = vec3(xz.x, y, xz.y) + p * alive;
    vN = normal;
    float d = length(xz - uCam.xz);
    vFade = alive * (1.0 - smoothstep(uRadius * 0.62, uRadius * 0.98, d)) * smoothstep(1.2, 3.2, length(world - uCam))
          * smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.9, t);
    vec4 mvPosition = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    if (alive < 0.5) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    #include <fog_vertex>
  }
`;

const PRECIP_FRAGMENT = /* glsl */ `
  #include <fog_pars_fragment>
  uniform vec3 uColor;
  uniform float uAlpha;
  varying float vFade;
  varying vec3 vN;
  void main() {
    if (vFade < 0.01) discard;
    // Faces éclairées différemment : le cube se lit comme un cube, même tout petit.
    float shade = vN.y > 0.5 ? 1.12 : vN.y < -0.5 ? 0.7 : abs(vN.x) > 0.5 ? 0.92 : 0.82;
    gl_FragColor = vec4(uColor * shade, uAlpha * vFade);
    #include <fog_fragment>
  }
`;

function createPrecipLayer({ kind, capacity, radius, span, below, speed, size, color, alpha, maps }) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = box.index;
  geo.setAttribute('position', box.getAttribute('position'));
  geo.setAttribute('normal', box.getAttribute('normal'));
  const seeds = new Float32Array(capacity * 4);
  for (let i = 0; i < capacity; i++) {
    seeds[i * 4] = Math.random(); seeds[i * 4 + 1] = Math.random();
    seeds[i * 4 + 2] = Math.random(); seeds[i * 4 + 3] = Math.random() * 0.98 + 0.01;
  }
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = 0;
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uCam: { value: new THREE.Vector3() },
    uRadius: { value: radius }, uSpan: { value: span }, uBelow: { value: below }, uSpeed: { value: speed },
    uWind: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector3(...size) }, uKind: { value: kind },
    uHOrigin: { value: new THREE.Vector2() }, uPOrigin: { value: new THREE.Vector2() }, uPSize: { value: PMAP * PCELL },
    uPEdge: { value: new THREE.Vector3() },
    uColor: { value: new THREE.Color(color) }, uAlpha: { value: alpha },
  }]);
  // Les textures sont partagées (pas clonées par merge).
  uniforms.uHeights = { value: maps.heightTex };
  uniforms.uPrecip = { value: maps.precipTex };
  uniforms.uHOrigin.value = maps.hOrigin;
  uniforms.uPOrigin.value = maps.pOrigin;
  uniforms.uPEdge.value = maps.edge;
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: PRECIP_VERTEX, fragmentShader: PRECIP_FRAGMENT,
    transparent: true, depthWrite: false, fog: true,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  mesh.name = `meteo-${['pluie', 'neige', 'sable'][kind]}`;
  return { mesh, uniforms, capacity, geo };
}

// --- Éclairs ----------------------------------------------------------------------------------------

const BOLT_VERTEX = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec3 aHalf;
  attribute vec3 aInfo;      // (ordre de 0 en haut à 1 au sol, ramification ?, éclat)
  uniform float uProgress;
  uniform float uMain;
  uniform float uBranch;
  uniform float uPad;
  varying float vI;
  varying vec3 vLocal;
  void main() {
    float shown = step(aInfo.x, uProgress);
    vI = shown * (aInfo.y > 0.5 ? uBranch : uMain) * aInfo.z;
    vLocal = position;
    vec3 p = aCenter + position * 2.0 * (aHalf + vec3(uPad));
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    if (vI < 0.005) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
  }
`;
const BOLT_CORE_FRAGMENT = /* glsl */ `
  varying float vI;
  void main() {
    if (vI < 0.005) discard;
    gl_FragColor = vec4(mix(vec3(0.8, 0.78, 1.0), vec3(1.0), clamp(vI, 0.0, 1.0)) * (0.8 + vI * 2.6), 1.0);
  }
`;
const BOLT_GLOW_FRAGMENT = /* glsl */ `
  varying float vI;
  varying vec3 vLocal;
  void main() {
    if (vI < 0.005) discard;
    // Halo carré : plus dense au centre de la boîte, en paliers.
    vec3 a = abs(vLocal) * 2.0;
    float edge = 1.0 - max(max(a.x, a.z), 0.0);
    float k = floor(edge * 4.0 + 1.0) / 4.0;
    gl_FragColor = vec4(vec3(0.55, 0.5, 1.0) * vI * 0.6 * k, 1.0);
  }
`;

const BOLT_CAPACITY = 320;

class Bolt {
  constructor(scene) {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = box.index;
    geo.setAttribute('position', box.getAttribute('position'));
    this.center = new Float32Array(BOLT_CAPACITY * 3);
    this.half = new Float32Array(BOLT_CAPACITY * 3);
    this.info = new Float32Array(BOLT_CAPACITY * 3);
    this.attrs = [
      new THREE.InstancedBufferAttribute(this.center, 3), new THREE.InstancedBufferAttribute(this.half, 3),
      new THREE.InstancedBufferAttribute(this.info, 3),
    ];
    geo.setAttribute('aCenter', this.attrs[0]);
    geo.setAttribute('aHalf', this.attrs[1]);
    geo.setAttribute('aInfo', this.attrs[2]);
    geo.instanceCount = 0;
    this.geo = geo;
    const uniforms = () => ({ uProgress: { value: 0 }, uMain: { value: 0 }, uBranch: { value: 0 }, uPad: { value: 0 } });
    this.core = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uniforms(), vertexShader: BOLT_VERTEX, fragmentShader: BOLT_CORE_FRAGMENT }));
    this.glow = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: uniforms(), vertexShader: BOLT_VERTEX, fragmentShader: BOLT_GLOW_FRAGMENT,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.glow.material.uniforms.uPad.value = 0.85;
    for (const m of [this.core, this.glow]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 11; scene.add(m); }
    this.glow.renderOrder = 12;
    this.active = false;
  }

  /** Construit l'éclair de (x, top, z) jusqu'au sol en (gx, ground, gz). */
  build(x, top, z, gx, ground, gz, rng = Math.random) {
    let n = 0;
    const total = Math.max(1, top - ground);
    const seg = (x0, y0, z0, x1, y1, z1, w, branch, bright) => {
      if (n >= BOLT_CAPACITY) return;
      const i = n * 3;
      this.center[i] = (x0 + x1) / 2; this.center[i + 1] = (y0 + y1) / 2; this.center[i + 2] = (z0 + z1) / 2;
      this.half[i] = Math.abs(x1 - x0) / 2 + w; this.half[i + 1] = Math.abs(y1 - y0) / 2 + w; this.half[i + 2] = Math.abs(z1 - z0) / 2 + w;
      this.info[i] = Math.min(1, Math.max(0, (top - Math.max(y0, y1)) / total));
      this.info[i + 1] = branch ? 1 : 0;
      this.info[i + 2] = bright;
      n++;
    };
    // Un trait en marches d'escalier : une descente, un pas de côté, une descente…
    const walk = (sx, sy, sz, tx, tz, stopY, w, branch, bright, depth) => {
      let cx = sx, cy = sy, cz = sz;
      while (cy > stopY && n < BOLT_CAPACITY) {
        const dy = Math.min(cy - stopY, 1.5 + rng() * (branch ? 3 : 4.5));
        seg(cx, cy, cz, cx, cy - dy, cz, w, branch, bright);
        cy -= dy;
        if (cy <= stopY) break;
        // Pas de côté vers la cible, avec des zigzags ; parfois sur les deux axes.
        const lean = Math.min(1, 6 / Math.max(1, cy - stopY));
        const jx = Math.round((tx - cx) * lean * 0.5 + (rng() - 0.5) * 4);
        const jz = Math.round((tz - cz) * lean * 0.5 + (rng() - 0.5) * 4);
        if (jx) { seg(cx, cy, cz, cx + jx, cy, cz, w, branch, bright); cx += jx; }
        if (jz && rng() < 0.7) { seg(cx, cy, cz, cx, cy, cz + jz, w, branch, bright); cz += jz; }
        // Ramifications : plus fines, plus pâles, elles s'arrêtent en l'air.
        if (depth < 2 && rng() < (depth === 0 ? 0.22 : 0.12)) {
          const len = (cy - stopY) * (0.15 + rng() * 0.3);
          const a = rng() * Math.PI * 2, d = 6 + rng() * 14;
          walk(cx, cy, cz, cx + Math.cos(a) * d, cz + Math.sin(a) * d, cy - len, w * 0.55, true, bright * (0.75 - depth * 0.2), depth + 1);
        }
      }
      return { x: cx, z: cz };
    };
    walk(x, top, z, gx, gz, ground, 0.22, false, 1, 0);
    this.count = n;
    this.geo.instanceCount = n;
    for (const a of this.attrs) { a.needsUpdate = true; a.addUpdateRange?.(0, n * 3); }
    this.ground = { x: gx, y: ground, z: gz };
    // Reprises de l'arc : deux ou trois retours du courant dans le même canal.
    this.leader = 0.16 + rng() * 0.08;
    this.strokes = [this.leader];
    const extra = 1 + Math.floor(rng() * 3);
    for (let k = 0, t = this.leader; k < extra; k++) { t += 0.07 + rng() * 0.16; this.strokes.push(t); }
    this.t = 0;
    this.struck = false;
    this.active = true;
    this.core.visible = this.glow.visible = true;
  }

  /** Avance l'animation ; rend l'éclat de l'éclair (0..~1.6) pour la lumière du ciel. */
  update(dt) {
    if (!this.active) return 0;
    this.t += dt;
    const t = this.t;
    let progress, main, branch;
    if (t < this.leader) {
      // Traceur : le canal descend, pâle et hésitant.
      const u = t / this.leader;
      progress = u * u * 0.85 + u * 0.15;
      main = 0.28 + 0.12 * Math.sin(t * 90);
      branch = main;
    } else {
      progress = 1;
      main = 0.05;
      for (const s of this.strokes) if (t >= s) main += 1.5 * Math.exp(-(t - s) * 11) * (s === this.leader ? 1.2 : 0.85);
      main *= Math.max(0, 1 - (t - this.leader) / 1.1);
      branch = main * Math.exp(-(t - this.leader) * 5);
    }
    for (const m of [this.core, this.glow]) {
      const u = m.material.uniforms;
      u.uProgress.value = progress; u.uMain.value = main; u.uBranch.value = branch;
    }
    if (t > this.leader + 1.15) { this.active = false; this.core.visible = this.glow.visible = false; return 0; }
    return t < this.leader ? 0.08 : main;
  }
}

// --- Le système complet ------------------------------------------------------------------------------

export class Weather {
  /**
   * @param o { scene, camera, world, player, cycle, particles, weatherAudio (WeatherAudio), ambience, around (Surroundings),
   *            materials: { solid, water } (uniforms partagés du terrain et de l'eau), sky, clouds,
   *            view (secousse de caméra), events, quality: () => niveau }
   */
  constructor({ scene, camera, world, player, cycle, particles, weatherAudio = null, ambience = null, around = null, materials, sky, clouds, view = null, events = null, quality = () => ({ id: 'moyen' }) }) {
    Object.assign(this, { scene, camera, world, player, cycle, particles, weatherAudio, ambience, around, sky, clouds, view, events, quality });
    this.state = new WeatherState();
    weatherRef.current = this.state;
    this.time = 0;

    // Carte des hauteurs (premier bloc qui arrête la pluie, +1).
    this.heights = new Float32Array(HMAP * HMAP).fill(NO_TOP);
    this.heightKnown = new Uint8Array(HMAP * HMAP);
    this.heightTex = new THREE.DataTexture(this.heights, HMAP, HMAP, THREE.RedFormat, THREE.FloatType);
    this.heightTex.magFilter = this.heightTex.minFilter = THREE.NearestFilter;
    this.heightTex.needsUpdate = true;
    this.hOrigin = new THREE.Vector2(Infinity, Infinity);
    this.hCursor = 0;
    // Carte des précipitations : (pluie, neige, sable) × 255 par case de 8 blocs.
    this.precip = new Uint8Array(PMAP * PMAP * 4);
    this.precipKnown = new Uint8Array(PMAP * PMAP);
    this.precipTex = new THREE.DataTexture(this.precip, PMAP, PMAP, THREE.RGBAFormat);
    this.precipTex.magFilter = this.precipTex.minFilter = THREE.LinearFilter;
    this.precipTex.needsUpdate = true;
    this.pOrigin = new THREE.Vector2(Infinity, Infinity);
    this.pQueue = [];
    this.edge = new THREE.Vector3(1, 0, 0); // ce qui tombe là où la carte ne dit rien : comme chez le joueur
    this.local = { rain: 1, snow: 0, dust: 0 };

    const maps = { heightTex: this.heightTex, precipTex: this.precipTex, hOrigin: this.hOrigin, pOrigin: this.pOrigin, edge: this.edge };
    const cap = PRECIP_BUDGET.ultra;
    this.layers = [
      createPrecipLayer({ kind: 0, capacity: cap, radius: 22, span: 34, below: 10, speed: 15, size: [0.024, 0.62, 0.024], color: 0xffffff, alpha: 0.36, maps }),
      createPrecipLayer({ kind: 1, capacity: Math.round(cap * 0.7), radius: 20, span: 22, below: 6, speed: 1.7, size: [0.075, 0.075, 0.075], color: 0xffffff, alpha: 0.95, maps }),
      createPrecipLayer({ kind: 2, capacity: Math.round(cap * 0.5), radius: 18, span: 9, below: 3, speed: 0.45, size: [0.07, 0.07, 0.07], color: 0xd9b77a, alpha: 0.85, maps }),
    ];
    for (const l of this.layers) scene.add(l.mesh);

    this.bolts = [new Bolt(scene), new Bolt(scene)];
    this.flash = 0;
    this.flashDir = new THREE.Vector3(0, 1, 0);
    this.boltTimeScale = 1; // ralenti des éclairs (captures, débogage)
    this.state.onStrike(() => this.strike());

    // Uniforms du terrain et de l'eau (déclarés dans TerrainMaterial.js et WaterMaterial.js).
    this.materials = materials;
    for (const m of [materials.solid, materials.water]) {
      const u = m.userData.uniforms;
      if (u.uPrecipMap) u.uPrecipMap.value = this.precipTex;
      if (u.uPrecipOrigin) u.uPrecipOrigin.value = this.pOrigin;
      if (u.uPrecipEdge) u.uPrecipEdge.value = this.edge;
    }

    this.splashAcc = 0;
    this.slowTimer = 0;
    this.open = 1;
    this._v = new THREE.Vector3();
    this._grey = new THREE.Color();
    this._c = new THREE.Color();
  }

  /** Objets dont les shaders sont préparés pendant le chargement (pas de gel à la première averse). */
  warmObjects() {
    const out = [];
    for (const l of this.layers) {
      const m = new THREE.Mesh(l.geo.clone(), l.mesh.material);
      m.geometry.instanceCount = 1;
      m.frustumCulled = false;
      out.push(m);
    }
    for (const m of [this.bolts[0].core, this.bolts[0].glow]) {
      const c = new THREE.Mesh(m.geometry, m.material);
      c.frustumCulled = false;
      out.push(c);
    }
    return out;
  }

  /** Ligne de l'écran de débogage (F3). */
  debugLine() {
    const S = this.state, l = this.local, pct = (v) => `${Math.round(v * 100)} %`;
    const here = l.snow > 0.5 ? 'neige' : l.dust > 0.5 ? 'sable' : 'pluie';
    const drops = this.layers.reduce((n, x) => n + x.geo.instanceCount, 0);
    return `Météo ${S.state}${S.locked ? ' (fixée)' : ` (${Math.round(S.timer)} s)`} · ici ${here} · nuages ${pct(S.clouds)} · `
      + `précip. ${pct(S.rain)} · orage ${pct(S.thunder)} · sol mouillé ${pct(S.wet)} · neige ${pct(S.snow)} · ${drops} gouttes`;
  }

  serialize() { return this.state.serialize(); }
  restore(data) { this.state.restore(data); }

  /** Commande /meteo : 'clair', 'pluie' ou 'orage', pour `seconds` (sinon une durée naturelle). */
  set(kind, seconds) {
    const s = this.state;
    s.set(kind, seconds);
    s.locked = false;
  }

  // --- Cartes autour du joueur --------------------------------------------------------------------

  /** Hauteur (+1) du premier bloc qui arrête la pluie dans la colonne (x, z), ou null si inconnu. */
  columnTop(x, z) {
    const w = this.world;
    const cx = Math.floor(x / CHUNK_SIZE), cz = Math.floor(z / CHUNK_SIZE);
    const chunk = w.chunks.get(w.key(cx, cz));
    if (!chunk || !chunk.ready || !chunk.data) return null;
    const lx = x - cx * CHUNK_SIZE, lz = z - cz * CHUNK_SIZE;
    const base = (lx * CHUNK_SIZE + lz) * CHUNK_HEIGHT;
    const data = chunk.data;
    for (let y = MAX_Y - MIN_Y; y >= 0; y--) if (STOPS[data[base + y]]) return y + MIN_Y + 1;
    return MIN_Y;
  }

  /** Bloc juste sous le haut de la colonne (pour savoir si la goutte tombe dans l'eau). */
  topBlock(x, top, z) { return this.world.getBlock(x, top - 1, z); }

  updateHeights(px, pz, budget) {
    const ox = Math.floor(px) - HMAP / 2, oz = Math.floor(pz) - HMAP / 2;
    const sx = Math.floor(ox / 8) * 8, sz = Math.floor(oz / 8) * 8;
    if (sx !== this.hOrigin.x || sz !== this.hOrigin.y) {
      // Recalage : on garde les colonnes déjà connues, seules les nouvelles sont à calculer.
      const old = this.heights.slice(), oldKnown = this.heightKnown.slice();
      const dx = sx - this.hOrigin.x, dz = sz - this.hOrigin.y;
      const shift = Number.isFinite(dx);
      for (let z = 0; z < HMAP; z++) {
        for (let x = 0; x < HMAP; x++) {
          const i = x + z * HMAP;
          const ox2 = x + dx, oz2 = z + dz;
          if (shift && ox2 >= 0 && oz2 >= 0 && ox2 < HMAP && oz2 < HMAP && oldKnown[ox2 + oz2 * HMAP]) {
            this.heights[i] = old[ox2 + oz2 * HMAP]; this.heightKnown[i] = 1;
          } else { this.heights[i] = NO_TOP; this.heightKnown[i] = 0; }
        }
      }
      this.hOrigin.set(sx, sz);
      // Les colonnes inconnues d'abord.
      this.hUnknown = true;
    }
    let changed = false;
    // Colonnes inconnues (après un recalage) : en priorité, avec plus de budget.
    if (this.hUnknown) {
      let left = budget * 2, any = false;
      for (let i = 0; i < HMAP * HMAP && left > 0; i++) {
        if (this.heightKnown[i]) continue;
        any = true;
        const top = this.columnTop(sx + (i % HMAP), sz + Math.floor(i / HMAP));
        left--;
        if (top === null) continue;
        this.heights[i] = top; this.heightKnown[i] = 1; changed = true;
      }
      if (!any || left > 0) this.hUnknown = false;
    }
    // Rafraîchissement continu (blocs posés ou cassés) : quelques colonnes à chaque image.
    for (let k = 0; k < budget; k++) {
      const i = this.hCursor;
      this.hCursor = (this.hCursor + 1) % (HMAP * HMAP);
      const top = this.columnTop(sx + (i % HMAP), sz + Math.floor(i / HMAP));
      if (top === null) continue;
      if (this.heights[i] !== top || !this.heightKnown[i]) { this.heights[i] = top; this.heightKnown[i] = 1; changed = true; }
    }
    if (changed) this.heightTex.needsUpdate = true;
  }

  /** Hauteur connue de la colonne (x, z) (NO_TOP si hors de la carte ou inconnue). */
  heightAt(x, z) {
    const ix = Math.floor(x) - this.hOrigin.x, iz = Math.floor(z) - this.hOrigin.y;
    if (ix < 0 || iz < 0 || ix >= HMAP || iz >= HMAP) return NO_TOP;
    return this.heights[ix + iz * HMAP];
  }

  precipCell(x, z) {
    const g = this.world.generator;
    if (!g?.sample) return PRECIP.RAIN;
    const o = g.sample(x, z);
    return precipitationFor(BIOMES[o.b], o.t, o.h);
  }

  updatePrecip(px, pz, budget) {
    const sx = Math.floor((px - (PMAP * PCELL) / 2) / PSNAP) * PSNAP;
    const sz = Math.floor((pz - (PMAP * PCELL) / 2) / PSNAP) * PSNAP;
    if (sx !== this.pOrigin.x || sz !== this.pOrigin.y) {
      const old = this.precip.slice(), oldKnown = this.precipKnown.slice();
      const dx = (sx - this.pOrigin.x) / PCELL, dz = (sz - this.pOrigin.y) / PCELL;
      const shift = Number.isFinite(dx);
      this.pQueue.length = 0;
      for (let z = 0; z < PMAP; z++) {
        for (let x = 0; x < PMAP; x++) {
          const i = x + z * PMAP, ox = x + dx, oz = z + dz;
          if (shift && ox >= 0 && oz >= 0 && ox < PMAP && oz < PMAP && oldKnown[ox + oz * PMAP]) {
            const j = (ox + oz * PMAP) * 4;
            this.precip.set(old.subarray(j, j + 4), i * 4); this.precipKnown[i] = 1;
          } else { this.precipKnown[i] = 0; this.pQueue.push(i); }
        }
      }
      // Les cases les plus proches du joueur d'abord.
      const cxp = (px - sx) / PCELL, czp = (pz - sz) / PCELL;
      this.pQueue.sort((a, b) => Math.hypot(b % PMAP - cxp, Math.floor(b / PMAP) - czp) - Math.hypot(a % PMAP - cxp, Math.floor(a / PMAP) - czp));
      this.pOrigin.set(sx, sz);
      this.precipTex.needsUpdate = true;
    }
    let n = 0;
    while (this.pQueue.length && n < budget) {
      const i = this.pQueue.pop();
      const x = sx + (i % PMAP) * PCELL + PCELL / 2, z = sz + Math.floor(i / PMAP) * PCELL + PCELL / 2;
      const type = this.precipCell(x, z);
      this.precip[i * 4] = type === PRECIP.RAIN ? 255 : 0;
      this.precip[i * 4 + 1] = type === PRECIP.SNOW ? 255 : 0;
      this.precip[i * 4 + 2] = type === PRECIP.DUST ? 255 : 0;
      this.precip[i * 4 + 3] = 255;
      this.precipKnown[i] = 1;
      n++;
    }
    if (n) this.precipTex.needsUpdate = true;
  }

  /** (pluie, neige, sable) au point (x, z), 0..1, d'après la carte (ou le calcul direct). */
  precipAt(x, z, out = this.local) {
    const ix = Math.floor((x - this.pOrigin.x) / PCELL), iz = Math.floor((z - this.pOrigin.y) / PCELL);
    if (ix >= 0 && iz >= 0 && ix < PMAP && iz < PMAP && this.precipKnown[ix + iz * PMAP]) {
      const i = (ix + iz * PMAP) * 4;
      out.rain = this.precip[i] / 255; out.snow = this.precip[i + 1] / 255; out.dust = this.precip[i + 2] / 255;
    } else {
      const t = this.precipCell(Math.floor(x), Math.floor(z));
      out.rain = t === PRECIP.RAIN ? 1 : 0; out.snow = t === PRECIP.SNOW ? 1 : 0; out.dust = t === PRECIP.DUST ? 1 : 0;
    }
    return out;
  }

  // --- Éclairs -----------------------------------------------------------------------------------

  /** Un éclair tombe quelque part autour du joueur (le plus souvent au loin). */
  strike() {
    const bolt = this.bolts.find((b) => !b.active);
    if (!bolt) return;
    const p = this.player.position;
    const r = Math.random();
    const dist = r < 0.06 ? 10 + Math.random() * 18 : r < 0.3 ? 28 + Math.random() * 50 : r < 0.78 ? 80 + Math.random() * 140 : 230 + Math.random() * 200;
    const a = Math.random() * Math.PI * 2;
    const gx = Math.floor(p.x + Math.cos(a) * dist), gz = Math.floor(p.z + Math.sin(a) * dist);
    let ground = this.heightAt(gx, gz);
    if (ground === NO_TOP) ground = this.columnTop(gx, gz) ?? ((this.world.generator?.getHeight?.(gx, gz) ?? 64) + 1);
    const top = Math.max(ground + 70, 200);
    const sx = gx + (Math.random() - 0.5) * 30, sz = gz + (Math.random() - 0.5) * 30;
    bolt.build(Math.round(sx), top, Math.round(sz), gx + 0.5, ground, gz + 0.5);
    bolt.distance = Math.hypot(gx - p.x, gz - p.z);
    this.flashDir.set(gx - p.x, Math.max(10, top - p.y) * 0.5, gz - p.z).normalize();
  }

  /** Éclair dirigé sur (x, y, z) : trident de Canalisation. */
  strikeAt(x, y, z) {
    const bolt = this.bolts.find((b) => !b.active);
    if (!bolt) return false;
    const gx = Math.floor(x), gz = Math.floor(z);
    const top = Math.max(Math.floor(y) + 70, 200);
    bolt.build(gx + Math.round((Math.random() - 0.5) * 16), top, gz + Math.round((Math.random() - 0.5) * 16), x, y, z);
    bolt.distance = Math.hypot(x - this.player.position.x, z - this.player.position.z);
    this.flashDir.set(x - this.player.position.x, Math.max(10, top - this.player.position.y) * 0.5, z - this.player.position.z).normalize();
    return true;
  }

  /** Le coup de foudre touche le sol : tonnerre, gerbes, feu, secousse. */
  impact(bolt) {
    const g = bolt.ground;
    const cam = this.camera.position;
    const dist = Math.hypot(g.x - cam.x, g.z - cam.z);
    const right = this._v.set(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const pan = ((g.x - cam.x) * right.x + (g.z - cam.z) * right.z) / Math.max(1, dist);
    this.weatherAudio?.thunder(dist, pan);
    this.events?.emit('weather:lightning', { x: g.x, y: g.y, z: g.z, distance: dist });
    if (dist < 50 && this.view) this.view.blastShake = Math.min(1.4, (this.view.blastShake ?? 0) + (1 - dist / 50) * 0.9);
    if (dist > 110) return;
    const P = this.particles, pool = P?.pool;
    if (!pool) return;
    const x = g.x, y = g.y, z = g.z;
    const num = this.world.getBlock(Math.floor(x), y - 1, Math.floor(z));
    // Gerbe d'étincelles blanches et violettes, qui retombent en braises.
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 9;
      pool.spawn(x + (Math.random() - 0.5) * 0.4, y + 0.2, z + (Math.random() - 0.5) * 0.4,
        Math.cos(a) * s, 3 + Math.random() * 10, Math.sin(a) * s, 0.4 + Math.random() * 0.8, 0.06 + Math.random() * 0.08,
        0.85 + Math.random() * 0.15, 0.85, 1, 1, SHAPE.GLOW, 16, 0.4, FLAG.FADE | FLAG.SHRINK | FLAG.COLLIDE);
    }
    // Éclats du bloc frappé, projetés en l'air.
    if (num && BLOCK_DEFS[num]) {
      for (let i = 0; i < 26; i++) {
        P.chip(num, x + (Math.random() - 0.5), y + 0.05, z + (Math.random() - 0.5),
          (Math.random() - 0.5) * 7, 4 + Math.random() * 7, (Math.random() - 0.5) * 7, 0.9, 0.08 + Math.random() * 0.1, 0.8 + Math.random() * 0.8);
      }
    }
    // Onde de choc : un carré de poussière qui s'élargit au ras du sol.
    for (let i = 0; i < 48; i++) {
      const side = i % 4, u = (Math.floor(i / 4) / 12) * 2 - 1;
      const dx = side < 2 ? (side ? 1 : -1) : u, dz = side < 2 ? u : (side === 2 ? 1 : -1);
      pool.spawn(x + dx * 0.3, y + 0.1, z + dz * 0.3, dx * 7, 0.4, dz * 7, 0.55, 0.16,
        0.55, 0.55, 0.6, 0.6, SHAPE.SQUARE, 0, 3.5, FLAG.FADE, 1.2);
    }
    // Fumée qui monte de l'impact.
    for (let i = 0; i < 14; i++) P.smoke?.(x + (Math.random() - 0.5) * 1.2, y + 0.3 + Math.random(), z + (Math.random() - 0.5) * 1.2, 0.28, 0.35, 2.6, 0.25);
    // Le feu prend sur l'herbe et le bois, s'il ne pleut pas trop (la pluie l'éteindra sinon).
    const bx = Math.floor(x), bz = Math.floor(z);
    if (this.world.getBlock(bx, y, bz) === BLOCK.AIR && BLOCK_DEFS[num]?.solid && Math.random() < 0.6 && this.player.mode !== 'creatif') {
      this.world.setBlock(bx, y, bz, BLOCK.FEU);
    }
    // Le joueur trop près est touché.
    const pp = this.player.position;
    if (Math.hypot(pp.x - x, pp.z - z) < 3 && Math.abs(pp.y - y) < 4) {
      this.player.damage?.(5, { source: 'foudre' });
      if (this.player.vitals) this.player.vitals.fire = Math.max(this.player.vitals.fire ?? 0, 6);
    }
    // Les créatures proches aussi.
    for (const m of this.player.entities?.mobs ?? []) {
      if (m.dead) continue;
      const mp = m.position;
      if (Math.hypot(mp.x - x, mp.z - z) < 3 && Math.abs(mp.y - y) < 4) { m.damage?.(5); if (!m.spec?.fireImmune) m.fireTime = 8; }
    }
  }

  // --- Image -------------------------------------------------------------------------------------

  /** À appeler après cycle.update : avance le temps, les cartes, les effets, et assombrit le ciel. */
  update(dt) {
    this.time += dt;
    const S = this.state;
    const p = this.player.position;
    const L = this.quality();
    const local = this.precipAt(p.x, p.z);
    this.edge.set(local.rain, local.snow, local.dust);
    S.update(dt, { daylight: this.cycle.daylight, raining: local.rain > 0.5, snowing: local.snow > 0.5 });

    // Cartes (budget selon la qualité).
    const low = L.id === 'tres-bas' || L.id === 'bas';
    this.updateHeights(p.x, p.z, low ? 128 : 256);
    this.updatePrecip(p.x, p.z, low ? 12 : 24);

    // Précipitations : nombre de gouttes selon l'intensité et la qualité.
    const budget = PRECIP_BUDGET[L.id] ?? PRECIP_BUDGET.moyen;
    const underwater = !!this.player.headInWater;
    const windX = Math.cos(S.windAngle) * S.windSpeed, windZ = Math.sin(S.windAngle) * S.windSpeed;
    const daylight = this.cycle.daylight;
    const light = 0.12 + 0.88 * daylight;
    // Ce qui tombe autour (3 × 3 cases) décide des couches à dessiner.
    let near = [0, 0, 0];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const c = this.precipAt(p.x + dx * PCELL * 2, p.z + dz * PCELL * 2, this._near ??= {});
      near = [Math.max(near[0], c.rain), Math.max(near[1], c.snow), Math.max(near[2], c.dust)];
    }
    const wind = [[windX * 6, windZ * 6], [windX * 3, windZ * 3], [windX * 14, windZ * 14]];
    const share = [1, 0.7, 0.5];
    this.layers.forEach((l, k) => {
      const n = underwater ? 0 : Math.floor(budget * share[k] * S.rain * near[k]);
      l.geo.instanceCount = Math.min(l.capacity, n);
      l.mesh.visible = n > 0;
      if (!n) return;
      const u = l.uniforms;
      u.uTime.value = this.time;
      u.uCam.value.copy(this.camera.position);
      u.uWind.value.set(wind[k][0], wind[k][1]);
      // Les gouttes prennent la couleur du ciel (presque invisibles la nuit, sauf dans l'éclair).
      const c = this._c.copy(this.cycle.horizon).lerp(this._grey.setRGB(1, 1, 1), 0.35).multiplyScalar(light);
      if (k === 0) u.uColor.value.copy(c).multiplyScalar(0.95).add(this._grey.setRGB(0.03, 0.035, 0.05));
      else if (k === 1) u.uColor.value.copy(c).multiplyScalar(1.25);
      else u.uColor.value.setRGB(0.85, 0.7, 0.46).multiplyScalar(0.35 + 0.65 * light);
      if (this.flash > 0.05) u.uColor.value.addScalar(this.flash * 0.6);
    });

    // Éclaboussures en carrés là où tombent les gouttes.
    this.splash(dt, S.rain * near[0] * (underwater ? 0 : 1));

    // Éclairs.
    let flash = 0;
    for (const b of this.bolts) {
      const was = b.active && b.t >= b.leader;
      const k = b.update(dt * this.boltTimeScale);
      if (b.active && !b.struck && b.t >= b.leader) { b.struck = true; this.impact(b); }
      if (!was && !b.active) continue;
      const d = b.distance ?? 100;
      flash = Math.max(flash, k * (d < 60 ? 1 : d < 200 ? 0.7 : 0.4));
    }
    this.flash = flash;
    S.flash = flash;

    this.applyAtmosphere();

    // Deux fois par seconde : ciel ouvert autour (son), feu éteint par la pluie, sons.
    this.slowTimer -= dt;
    if (this.slowTimer <= 0) {
      this.slowTimer = 0.5;
      this.measureOpen();
      if (S.rain > 0.2 && local.rain > 0.5 && this.player.vitals?.fire > 0 && this.heightAt(p.x, p.z) <= p.y + 0.1) this.player.vitals.fire = 0;
    }
    this.weatherAudio?.update(dt, {
      rain: S.rain * local.rain, dust: S.rain * local.dust,
      exposure: this.around?.exposure ?? 1, underground: !!this.around?.underground,
      underwater, open: this.open, gust: S.pulse,
    });
    if (this.ambience) this.ambience.windBoost = S.rain * (local.snow * 0.12 + local.dust * 0.1) + S.thunder * 0.08;
  }

  /** Part des colonnes voisines où la pluie tombe jusqu'à hauteur de tête (pour le son). */
  measureOpen() {
    const p = this.player.position;
    let open = 0, n = 0;
    for (let dz = -6; dz <= 6; dz += 2) for (let dx = -6; dx <= 6; dx += 2) {
      const h = this.heightAt(p.x + dx, p.z + dz);
      n++;
      if (h !== NO_TOP && h <= p.y + 2) open++;
    }
    this.open = n ? open / n : 1;
  }

  splash(dt, rain) {
    const pool = this.particles?.pool;
    if (!pool || rain < 0.03) return;
    this.splashAcc += dt * rain * 110 * pool.density;
    const p = this.player.position;
    const light = 0.25 + 0.75 * this.cycle.daylight;
    while (this.splashAcc >= 1) {
      this.splashAcc -= 1;
      // Plus serré près du joueur (là où l'on voit les gerbes).
      const r = 1 + Math.random() ** 1.6 * 13, a = Math.random() * Math.PI * 2;
      const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      const top = this.heightAt(x, z);
      if (top === NO_TOP || top > p.y + 20 || top < p.y - 14) continue;
      const c = this.precipAt(x, z, this._sp ??= {});
      if (c.rain < 0.5) continue;
      const water = IS_WATER[this.topBlock(Math.floor(x), top, Math.floor(z))];
      const fx = Math.floor(x * 16) / 16, fz = Math.floor(z * 16) / 16; // calées sur les pixels des blocs
      const y = water ? top - 0.12 : top + 0.02;
      const k = light * (0.8 + Math.random() * 0.3);
      const count = water ? 3 : 2 + (Math.random() < 0.4 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const b = Math.random() * Math.PI * 2, s = 0.5 + Math.random() * 1.1;
        pool.spawn(fx, y, fz, Math.cos(b) * s, (water ? 2.2 : 1.4) + Math.random() * 1.6, Math.sin(b) * s,
          0.18 + Math.random() * 0.18, 0.035 + Math.random() * 0.03, 0.7 * k, 0.8 * k, 0.95 * k, 0.75, SHAPE.SQUARE, 18, 0.2, FLAG.SHRINK);
      }
    }
  }

  /** Ciel couvert, lumière grise, éclair qui illumine tout. */
  applyAtmosphere() {
    const S = this.state, cyc = this.cycle;
    const o = S.clouds, th = S.thunder, f = this.flash;
    const day = cyc.daylight;
    const l = this.local;
    // Gris de pluie, blanc de neige, ocre du sable ; noir d'orage.
    const grey = this._grey.setRGB(0.5, 0.54, 0.59)
      .lerp(this._c.setRGB(0.76, 0.79, 0.84), l.snow * S.rain)
      .lerp(this._c.setRGB(0.78, 0.64, 0.45), l.dust * S.rain)
      .lerp(this._c.setRGB(0.19, 0.21, 0.25), th * 0.9)
      .multiplyScalar(0.12 + 0.88 * day);
    if (o > 0.001) {
      cyc.horizon.lerp(grey, o * 0.9);
      cyc.zenith.lerp(this._c.copy(grey).multiplyScalar(0.82), o * 0.92);
      cyc.sunColor.lerp(grey, o * 0.6);
      cyc.sun.intensity *= 1 - 0.85 * o;
      cyc.ambient.intensity *= 1 - 0.28 * o - 0.18 * th;
      cyc.ambient.color.lerp(grey, o * 0.5);
    }
    if (f > 0.01) {
      // L'éclair blanchit le ciel et découpe le paysage d'une lumière froide, sans tout noyer
      // (l'horizon donne aussi sa couleur au brouillard).
      const k = Math.min(1, f);
      cyc.horizon.r += k * 0.2; cyc.horizon.g += k * 0.21; cyc.horizon.b += k * 0.28;
      cyc.zenith.r += k * 0.3; cyc.zenith.g += k * 0.31; cyc.zenith.b += k * 0.42;
      cyc.ambient.intensity += k * 1.1;
      cyc.ambient.color.lerp(this._c.setRGB(0.8, 0.84, 1), k);
    }
    const su = this.sky?.uniforms;
    if (su?.uOvercast) {
      su.uOvercast.value = o;
      su.uFlash.value = f;
      su.uFlashDir.value.copy(this.flashDir);
    }
    const cu = this.clouds?.uniforms;
    if (cu?.uCover) {
      cu.uCover.value = o;
      cu.uStorm.value = th;
      cu.uFlash.value = f;
    }
  }

  /**
   * À appeler après le brouillard et les shaders de la scène : brume de pluie, sol mouillé,
   * neige déposée, vent dans les feuillages.
   */
  postUpdate(fog, inFluid = false) {
    const S = this.state, l = this.local;
    if (!inFluid && fog) {
      const k = S.rain * (l.rain * 0.5 + l.snow * 0.68 + l.dust * 0.72) + S.clouds * 0.08;
      fog.near *= 1 - 0.85 * k;
      fog.far *= 1 - 0.58 * k;
    }
    const t = this.materials.solid.userData.uniforms;
    if (t.uWet) {
      t.uWet.value = S.wet;
      t.uSnowCover.value = S.snow;
      t.uRainAmt.value = S.rain;
      t.uStorm.value = Math.max(0, Math.min(1, (S.windSpeed - 0.15) / 0.85));
      t.uSkyTint.value.copy(this.cycle.horizon);
      t.uDaylight.value *= 1 - 0.3 * S.clouds;
    }
    const w = this.materials.water.userData.uniforms;
    if (w.uRainAmt) w.uRainAmt.value = S.rain;
  }

  dispose() {
    if (weatherRef.current === this.state) weatherRef.current = null;
    for (const l of this.layers) { this.scene.remove(l.mesh); l.geo.dispose(); l.mesh.material.dispose(); }
  }
}
