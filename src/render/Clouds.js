import * as THREE from 'three';
import { GLSL_NOISE } from './shaderLib.js';

/** Couche de nuages procéduraux qui dérivent lentement, au-dessus du monde. */
export class Clouds {
  constructor(height = 110) {
    this.height = height;
    this.uniforms = {
      uTime: { value: 0 },
      uDaylight: { value: 1 },
      uSunColor: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      // Météo (render/Weather.js) : couverture, orage (nuées sombres), éclair qui les éclaire de l'intérieur.
      uCover: { value: 0 },
      uStorm: { value: 0 },
      uFlash: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uDaylight;
        uniform vec3 uSunColor;
        uniform vec3 uHorizon;
        uniform float uCover;
        uniform float uStorm;
        uniform float uFlash;
        varying vec3 vWorldPos;
        ${GLSL_NOISE}

        void main() {
          vec2 p = vWorldPos.xz * 0.012 + vec2(uTime * 0.012, uTime * 0.004);
          float n = fbm(p);
          // Ciel couvert : les trous se referment (seuil abaissé) ; l'orage roule plus vite.
          if (uStorm > 0.01) { p += vec2(uTime * 0.02, uTime * 0.008) * uStorm; n = mix(n, fbm(p), uStorm); }
          float cover = smoothstep(0.52 - uCover * 0.42, 0.68 - uCover * 0.3, n);
          // Bords pixelisés pour rester dans l'esthétique bloc.
          float shadowSide = fbm(p + vec2(0.04, 0.04));
          vec3 lit = mix(vec3(0.72, 0.76, 0.84), vec3(1.0), smoothstep(0.5, 0.75, shadowSide));
          vec3 color = lit * mix(vec3(0.25, 0.28, 0.38), uSunColor * 0.4 + vec3(0.6), uDaylight);
          // Nuées de pluie : grises, ventre sombre et bosselé ; noires d'orage.
          float belly = uCover > 0.01 ? fbm(p * 2.3 + 7.0) : 0.5;
          color = mix(color, color * mix(vec3(0.58, 0.6, 0.66), vec3(0.3, 0.31, 0.36), uStorm) * (0.8 + 0.35 * belly), uCover);
          color += vec3(0.7, 0.72, 1.0) * min(uFlash, 1.0) * (0.25 + 0.6 * belly);
          float dist = length(vWorldPos.xz - cameraPosition.xz);
          float fade = 1.0 - smoothstep(250.0, 420.0, dist);
          gl_FragColor = vec4(color, cover * mix(0.85, 0.97, uCover) * fade);
        }
      `,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.frustumCulled = false;
  }

  update(camera, cycle, time) {
    this.mesh.position.set(camera.position.x, this.height, camera.position.z);
    this.uniforms.uTime.value = time;
    this.uniforms.uDaylight.value = cycle.daylight;
    this.uniforms.uSunColor.value.copy(cycle.sunColor);
    this.uniforms.uHorizon.value.copy(cycle.horizon);
  }
}
