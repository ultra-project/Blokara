import * as THREE from 'three';
import { GLSL_NOISE, GLSL_LIGHT } from './shaderLib.js';

/**
 * Eau : vagues animées en vertex, normales perturbées, fresnel vers la couleur
 * du ciel, reflet spéculaire du soleil, brouillard de la scène. Assombrie par la lumière du ciel
 * et réchauffée par la lumière des blocs (attribut `lightLevels`), comme le terrain.
 */
export function createWaterMaterial() {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color(1, 1, 1) },
      uSkyColor: { value: new THREE.Color(0x87b7e8) },
      uDaylight: { value: 1 },
      uAmbient: { value: new THREE.Color(0, 0, 0) },
      uFogFloor: { value: 0.02 },
    },
  ]);

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    fog: true,
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vColor;
      attribute vec3 color;
      attribute vec2 lightLevels;
      varying vec2 vLight;

      float wave(vec2 p, float t) {
        return sin(p.x * 1.3 + t * 1.1) * 0.5 + sin(p.y * 1.7 - t * 0.9) * 0.3 + sin((p.x + p.y) * 0.8 + t * 1.6) * 0.2;
      }

      void main() {
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        // Seule la surface (normale vers le haut) ondule.
        float h = normal.y > 0.5 ? wave(wp.xz, uTime) * 0.08 : 0.0;
        vec3 transformed = position + vec3(0.0, h, 0.0);
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vColor = color;
        vLight = lightLevels;
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform float uDaylight;
      varying vec3 vWorldPos;
      varying vec3 vColor;
      varying vec2 vLight;
      ${GLSL_NOISE}
      ${GLSL_LIGHT}

      void main() {
        // Normale perturbée par deux couches de bruit qui défilent.
        vec2 p = vWorldPos.xz;
        float n1 = valueNoise(p * 0.9 + vec2(uTime * 0.25, uTime * 0.18));
        float n2 = valueNoise(p * 2.1 - vec2(uTime * 0.31, -uTime * 0.22));
        vec3 N = normalize(vec3((n1 - 0.5) * 0.35 + (n2 - 0.5) * 0.2, 1.0, (n2 - 0.5) * 0.35 + (n1 - 0.5) * 0.15));

        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 deep = vColor * 0.45;
        vec3 shallow = vColor * 0.95;
        // La nuit, l'eau s'assombrit comme le terrain (reflet bleuté de la lune seulement).
        float shade = mix(0.13, 1.0, uDaylight);
        vec3 base = mix(deep, shallow, n1 * 0.6 + 0.2) * shade;

        // Reflet du ciel + éclat du soleil (Blinn-Phong).
        // Lumière du ciel et des blocs au sommet : une nappe souterraine reste sombre.
        float skyC = lightCurve(vLight.x);
        vec3 glow = blockGlow(vLight, uDaylight) + LIGHT_FLOOR + uAmbient;
        base = base * skyC + mix(deep, shallow, 0.5) * glow;
        vec3 color = mix(base, uSkyColor * (0.35 + 0.45 * uDaylight) * skyC, fresnel * 0.55);
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 220.0) * 1.6 * max(uSunDir.y, 0.0);
        color += uSunColor * spec * smoothstep(0.3, 0.85, vLight.x);

        // Écume : crêtes claires selon le bruit.
        float foam = smoothstep(0.86, 0.95, n2 * 0.6 + n1 * 0.5);
        color = mix(color, vec3(0.8, 0.9, 1.0) * shade * (skyC + glow), foam * 0.18);

        float alpha = 0.7 + fresnel * 0.25;
        gl_FragColor = vec4(color, alpha);
        #ifdef USE_FOG
          float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * max(skyC, uFogFloor), fogFactor);
        #endif
      }
    `,
  });

  material.userData.uniforms = uniforms;
  return material;
}
