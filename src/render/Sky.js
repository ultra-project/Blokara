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
          color += uSunColor * (disc * 6.0 + halo) * smoothstep(-0.15, 0.05, uSunDir.y + 0.1);

          // Lune à l'opposé du soleil.
          vec3 moonDir = -uSunDir;
          float md = dot(d, moonDir);
          float moon = smoothstep(0.9988, 0.9992, md);
          float moonGlow = pow(max(md, 0.0), 60.0) * 0.25;
          color += vec3(0.85, 0.9, 1.0) * (moon * 1.4 + moonGlow) * (1.0 - uDaylight);

          // Étoiles : grille de cellules sur la direction, visibles la nuit.
          vec3 sp = d * 260.0;
          vec3 cell = floor(sp);
          float starSeed = hash31(cell);
          // Petit point au centre de la cellule, seulement pour quelques cellules.
          float dist = length(fract(sp) - 0.5);
          float star = step(0.992, starSeed) * smoothstep(0.22, 0.05, dist);
          float twinkle = 0.5 + 0.5 * hash31(cell + 1.0);
          float night = pow(1.0 - uDaylight, 3.0);
          color += vec3(0.9, 0.95, 1.0) * star * twinkle * 1.6 * night * smoothstep(0.0, 0.15, h);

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
  }
}
