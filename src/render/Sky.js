import * as THREE from 'three';
import { GLSL_NOISE } from './shaderLib.js';

/**
 * Dôme céleste : dégradé zénith/horizon piloté par la hauteur du soleil,
 * disque solaire avec halo, lune, étoiles la nuit.
 */
export class Sky {
  constructor() {
    this.uniforms = {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uSunColor: { value: new THREE.Color() },
      uDaylight: { value: 1 },
      uMoonPhase: { value: 0 },
      // Météo (render/Weather.js) : ciel couvert (soleil, lune et étoiles cachés), éclair.
      uOvercast: { value: 0 },
      uFlash: { value: 0 },
      uFlashDir: { value: new THREE.Vector3(0, 1, 0) },
    };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_Position.z = gl_Position.w; // toujours au fond
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSunColor;
        uniform float uDaylight;
        uniform float uMoonPhase;
        uniform float uOvercast;
        uniform float uFlash;
        uniform vec3 uFlashDir;
        varying vec3 vDir;
        ${GLSL_NOISE}

        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y, -1.0, 1.0);
          // Dégradé : horizon lumineux, zénith plus profond. Sous l'horizon : sombre.
          float t = pow(max(h, 0.0), 0.55);
          vec3 color = mix(uHorizon, uZenith, t);
          // Sous l'horizon : on garde la couleur du brouillard pour une jonction propre
          // avec le terrain, puis on assombrit doucement vers le bas.
          color = mix(color, uHorizon * 0.55, smoothstep(-0.08, -0.6, h));

          // Soleil : disque net + halo large, plus chaud près de l'horizon.
          float sd = dot(d, uSunDir);
          float disc = smoothstep(0.9993, 0.9996, sd);
          float halo = pow(max(sd, 0.0), 24.0) * 0.5 + pow(max(sd, 0.0), 4.0) * 0.12;
          float clear = 1.0 - uOvercast * 0.97;
          color += uSunColor * (disc * 6.0 * clear * clear + halo * (1.0 - uOvercast * 0.7)) * smoothstep(-0.15, 0.05, uSunDir.y + 0.1);

          // Lune à l'opposé du soleil.
          // Lune à l'opposé du soleil, avec 8 phases (terminateur elliptique).
          vec3 moonDir = -uSunDir;
          vec3 tA = normalize(cross(moonDir, vec3(0.0, 0.0, 1.0)));
          vec3 tB = cross(moonDir, tA);
          vec2 mp = vec2(dot(d, tA), dot(d, tB)) / 0.045;
          float md = dot(d, moonDir);
          float inDisc = step(0.0, md) * (1.0 - smoothstep(0.92, 1.0, length(mp)));
          float a = uMoonPhase / 8.0 * 6.2831853;
          float side = uMoonPhase < 4.0 ? 1.0 : -1.0;
          float lit = step(-cos(a) * sqrt(max(0.0, 1.0 - mp.y * mp.y)), mp.x * side);
          float crater = 0.85 + 0.15 * valueNoise(mp * 3.0 + 4.0);
          float moonGlow = pow(max(md, 0.0), 60.0) * 0.25 * (0.3 + 0.7 * cos(a * 0.5) * cos(a * 0.5));
          float moonNight = (1.0 - uDaylight) * clear;
          color = mix(color, color * 0.4 + vec3(0.02), inDisc * moonNight);
          color += vec3(0.85, 0.9, 1.0) * (inDisc * lit * 1.4 * crater + moonGlow) * moonNight;

          // Étoiles : grille de cellules sur la direction, visibles la nuit.
          vec3 sp = d * 260.0;
          vec3 cell = floor(sp);
          float starSeed = hash31(cell);
          // Petit point au centre de la cellule, seulement pour quelques cellules.
          float dist = length(fract(sp) - 0.5);
          float star = step(0.992, starSeed) * smoothstep(0.22, 0.05, dist);
          float twinkle = 0.5 + 0.5 * hash31(cell + 1.0);
          float night = pow(1.0 - uDaylight, 3.0) * clear * clear;
          color += vec3(0.9, 0.95, 1.0) * star * twinkle * 1.6 * night * smoothstep(0.0, 0.15, h);

          // Éclair : tout le ciel s'illumine, surtout du côté de l'impact, à travers des nuées en blocs.
          if (uFlash > 0.001) {
            float toward = pow(max(dot(d, normalize(uFlashDir)), 0.0), 3.0);
            vec2 cellF = floor(vec2(atan(d.z, d.x) * 40.0, h * 40.0));
            float lumpy = 0.65 + 0.35 * hash21(cellF);
            color += vec3(0.62, 0.64, 0.86) * min(uFlash, 1.0) * (0.12 + 0.8 * toward * lumpy) * smoothstep(-0.2, 0.3, h);
          }
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1000;
  }

  update(camera, cycle) {
    this.mesh.position.copy(camera.position);
    this.uniforms.uSunDir.value.copy(cycle.sunDir);
    this.uniforms.uZenith.value.copy(cycle.zenith);
    this.uniforms.uHorizon.value.copy(cycle.horizon);
    this.uniforms.uSunColor.value.copy(cycle.sunColor);
    this.uniforms.uDaylight.value = cycle.daylight;
    this.uniforms.uMoonPhase.value = cycle.moonPhase;
  }
}
