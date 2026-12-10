import * as THREE from 'three';
import { GLSL_NOISE, GLSL_LIGHT } from './shaderLib.js';

/**
 * Eau : vagues animées en vertex, normales perturbées, fresnel vers la couleur
 * du ciel, reflet spéculaire du soleil, brouillard de la scène. Assombrie par la lumière du ciel
 * et réchauffée par la lumière des blocs (attribut `lightLevels`), comme le terrain.
 *
 * Cascades (marques du mailleur dans `blockInfo.y`, voir WATER_FALL_FLAG) : les faces d'une colonne
 * qui tombe ruissellent, en traînées blanches d'un pixel de large qui descendent pixel par pixel à des
 * vitesses différentes ; au pied de la chute, la surface bouillonne d'écume en petits carrés.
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
      // Météo (render/Weather.js) : la pluie crible la surface d'anneaux carrés.
      uRainAmt: { value: 0 },
      uPrecipMap: { value: null },
      uPrecipOrigin: { value: new THREE.Vector2(0, 0) },
      uPrecipSize: { value: 256 },
      uPrecipEdge: { value: new THREE.Vector3(1, 0, 0) },
    },
  ]);
  const empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  empty.needsUpdate = true;
  uniforms.uPrecipMap.value = empty;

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
      varying vec3 vNormal;
      attribute vec3 color;
      attribute vec2 lightLevels;
      attribute vec3 blockInfo;
      varying vec2 vLight;
      varying float vFall;
      varying float vFoam;

      float wave(vec2 p, float t) {
        return sin(p.x * 1.3 + t * 1.1) * 0.5 + sin(p.y * 1.7 - t * 0.9) * 0.3 + sin((p.x + p.y) * 0.8 + t * 1.6) * 0.2;
      }

      void main() {
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        float marks = blockInfo.y;
        vFoam = marks >= 31.5 ? 1.0 : 0.0;
        vFall = mod(marks, 32.0) >= 15.5 ? 1.0 : 0.0;
        // La surface ondule : tout sommet posé à une hauteur fractionnaire (coin de surface, qu'il
        // appartienne au dessus ou au haut d'une face de côté). Le déplacement ne dépend que de la
        // position : deux faces qui partagent un coin bougent ensemble, sans fente entre elles. Les
        // sommets à hauteur entière (bas des faces, colonnes qui tombent, coins pleins) ne bougent pas.
        float fy = fract(wp.y);
        float h = step(0.002, fy) * step(fy, 0.998) * wave(wp.xz, uTime) * 0.08;
        vec3 transformed = position + vec3(0.0, h, 0.0);
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vColor = color;
        vNormal = normal;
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
      uniform float uRainAmt;
      uniform sampler2D uPrecipMap;
      uniform vec2 uPrecipOrigin;
      uniform float uPrecipSize;
      uniform vec3 uPrecipEdge;
      varying vec3 vWorldPos;
      varying vec3 vColor;
      varying vec3 vNormal;
      varying vec2 vLight;
      varying float vFall;
      varying float vFoam;
      ${GLSL_NOISE}
      float h12(vec2 p) {
        p = fract(p * vec2(0.1031, 0.1030));
        p += dot(p, p.yx + 33.33);
        return fract((p.x + p.y) * p.x);
      }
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
        vec3 lit = skyC * shade + glow;

        // Pluie : chaque goutte ouvre un anneau carré d'un pixel qui s'élargit (deux couches décalées),
        // et des points d'impact scintillent. Seulement sous le ciel ouvert et là où il pleut.
        if (uRainAmt > 0.01 && vFall < 0.5 && vNormal.y > 0.5) {
          vec2 pUv = (vWorldPos.xz - uPrecipOrigin) / uPrecipSize;
          float pr = (pUv.x < 0.0 || pUv.y < 0.0 || pUv.x > 1.0 || pUv.y > 1.0) ? uPrecipEdge.r : texture2D(uPrecipMap, pUv).r;
          float k = uRainAmt * pr * smoothstep(0.86, 0.985, vLight.x);
          vec2 wPx = floor(vWorldPos.xz * 16.0);
          float rings = 0.0;
          for (int layer = 0; layer < 2; layer++) {
            float off = float(layer) * 4.0;
            vec2 cellR = floor((wPx + off) / 10.0);
            vec2 lp = wPx + off - cellR * 10.0 - 4.5;
            float d = max(abs(lp.x), abs(lp.y));
            float ph = uTime * (1.5 + float(layer) * 0.4) + h12(cellR + off * 3.1) * 9.0;
            float r = fract(ph);
            float on = step(h12(cellR + floor(ph) * 1.37 + off), k * 0.85);
            rings = max(rings, on * step(abs(d - r * 5.0), 0.5) * (1.0 - r));
          }
          float hit = step(0.992 - k * 0.012, h12(wPx + floor(uTime * 14.0) * vec2(3.1, 7.7)));
          color = mix(color, vec3(0.82, 0.9, 1.0) * (skyC * shade + glow), min(1.0, rings * 0.6 + hit * 0.8));
          alpha = min(1.0, alpha + rings * 0.12 + k * 0.05);
        }
        if (vFall > 0.5) {
          // Ruissellement : une colonne de pixels (1/16 de bloc) = une traînée, chacune à sa vitesse ;
          // le défilement avance pixel par pixel, pour rester dans le style tout en carrés.
          vec3 fn = abs(vNormal);
          float u = floor((fn.x > 0.5 ? vWorldPos.z : vWorldPos.x) * 16.0);
          float speed = 2.4 + h12(vec2(u, 3.7)) * 2.6;
          float y16 = floor(vWorldPos.y * 16.0);
          float v1 = floor((y16 + floor(uTime * speed * 16.0)) / 5.0);
          float v2 = floor((y16 + floor(uTime * speed * 26.0)) / 3.0);
          float s1 = step(0.5, h12(vec2(u, v1)));
          float s2 = step(0.82, h12(vec2(u + 57.0, v2)));
          float streak = s1 * 0.5 + s2 * 0.5;
          vec3 body = mix(vColor * 1.1, vec3(0.78, 0.9, 1.0), 0.22 + streak * 0.55);
          color = body * lit;
          alpha = 0.84 + streak * 0.14;
        }
        if (vFoam > 0.5) {
          // Écume : petits carrés (2 pixels) qui naissent et disparaissent, plus serrés près de la chute.
          vec2 q = floor(vWorldPos.xz * 8.0);
          float tick = floor(uTime * 9.0);
          float f1 = step(0.52, h12(q + tick * vec2(1.7, 9.2)));
          float f2 = step(0.7, h12(q * 1.3 + 11.0 + floor(uTime * 5.0) * vec2(4.1, 2.3)));
          float froth = max(f1, f2 * 0.7);
          color = mix(color, vec3(0.9, 0.96, 1.0) * lit, froth * 0.8);
          alpha = max(alpha, 0.75 + froth * 0.2);
        }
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
