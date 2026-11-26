import * as THREE from 'three';
import { GLSL_NOISE, GLSL_LIGHT } from './shaderLib.js';
import { PATTERNS } from '../world/blocks.js';

// Constantes GLSL générées depuis la liste des motifs (blocks.js) : P_STONE, P_GRASS…
const PATTERN_DEFINES = PATTERNS.map((p, i) => `#define P_${p.toUpperCase()} ${i}.0`).join('\n');

/**
 * Matériau du terrain : MeshStandardMaterial (PBR, ombres, brouillard) enrichi par injection :
 *  - motifs pixel-art 16×16 calculés en espace monde (pas d'atlas pour l'instant)
 *  - éclairage par sommet (ombrage directionnel × occlusion ambiante) cuit par le mailleur
 *  - feuilles animées par le vent, lave animée et émissive, flamme des torches
 *  - lumière du ciel et des blocs (attribut `lightLevels`, 0..1 par sommet, lissée par le mailleur) :
 *      · le soleil/la lune (lumière directe + ombres portées) et l'ambiance hémisphérique sont
 *        modulés par la lumière du ciel du sommet : une grotte reste sombre en plein jour ;
 *      · la lumière des blocs (torches, lave) s'ajoute en teinte chaude, seulement pour la part qui
 *        dépasse la lumière du ciel du moment : luminosité = max(ciel × jour/nuit, bloc) ;
 *      · un minimum très faible évite le noir total ;
 *      · sous terre, le brouillard tire vers le noir et non vers la couleur du ciel.
 */
export function createTerrainMaterial() {
  const uniforms = { uTime: { value: 0 }, uDaylight: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        ${PATTERN_DEFINES}
        attribute vec3 blockInfo; // (motif, type de face : 0 dessus 1 dessous 2 côté 3 flamme, ombrage × AO)
        attribute vec2 lightLevels; // (lumière du ciel, lumière des blocs) du sommet, 0..1
        varying vec2 vLight;
        varying vec3 vWorldPos;
        varying vec3 vBlockInfo;
        varying vec3 vFaceNormal;
        uniform float uTime;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        vec3 transformed = vec3(position);
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        if (abs(blockInfo.x - P_LEAVES) < 0.5) {
          float sway = sin(uTime * 1.6 + wp.x * 0.5 + wp.z * 0.3) * 0.05
                     + sin(uTime * 2.7 + wp.y * 0.8) * 0.025;
          transformed.x += sway;
          transformed.z += sway * 0.6;
        }
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vBlockInfo = blockInfo;
        vLight = lightLevels;
        vFaceNormal = normal;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        ${PATTERN_DEFINES}
        varying vec3 vWorldPos;
        varying vec3 vBlockInfo;
        varying vec3 vFaceNormal;
        varying vec2 vLight;
        uniform float uTime;
        uniform float uDaylight;
        ${GLSL_NOISE}
        ${GLSL_LIGHT}

        vec2 facePlane(vec3 p, vec3 n) {
          vec3 a = abs(n);
          if (a.y > 0.5) return p.xz;
          if (a.x > 0.5) return vec2(p.z, p.y);
          return vec2(p.x, p.y);
        }
        bool inRect(vec2 f, vec2 lo, vec2 hi) {
          return f.x > lo.x && f.x < hi.x && f.y > lo.y && f.y < hi.y;
        }
        float cobble(vec2 plane, vec2 cell, float grain) {
          vec2 q = plane * 4.0;
          q.x += mod(floor(q.y), 2.0) * 0.5;
          vec2 f = fract(q);
          float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
          float stone = 0.78 + 0.36 * hash21(floor(q) + cell * 7.0);
          return stone * (edge < 0.13 ? 0.62 : 1.0) * mix(0.93, 1.07, grain);
        }
      `)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        // Les valeurs interpolées ne sont pas exactement entières sur tous les GPU : on arrondit.
        float bPat = floor(vBlockInfo.x + 0.5);
        float bFace = floor(vBlockInfo.y + 0.5);
        float bLight = vBlockInfo.z;
        {
          vec2 plane = facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal);
          vec2 texel = floor(plane * 16.0) / 16.0;
          vec2 cell = floor(plane);
          vec2 f = fract(plane);
          float grain = hash21(texel);
          float coarse = hash21(floor(plane * 4.0) / 4.0);
          vec3 col = diffuseColor.rgb;
          float detail = mix(0.9, 1.1, grain);

          if (bPat == P_STONE) {
            detail *= 0.86 + 0.28 * coarse;
            detail *= 1.0 - step(0.965, hash21(texel + 7.0)) * 0.35;
          } else if (bPat == P_BEDROCK) {
            detail = mix(0.45, 1.7, hash21(floor(plane * 8.0) / 8.0));
          } else if (bPat == P_COBBLE) {
            detail = cobble(plane, cell, grain);
          } else if (bPat == P_DEEPSLATE) {
            detail = mix(0.8, 1.15, hash21(vec2(floor(texel.x * 4.0), texel.y))) * mix(0.95, 1.05, grain);
          } else if (bPat == P_SPECKLE) {
            detail = mix(0.72, 1.22, grain) * (0.9 + 0.2 * coarse);
          } else if (bPat == P_DIRT) {
            detail = mix(0.84, 1.12, grain) * (0.95 + 0.1 * coarse);
          } else if (bPat == P_GRASS) {
            float tuft = valueNoise(plane * 1.5);
            col *= mix(vec3(0.92, 1.0, 0.88), vec3(1.05, 1.0, 0.95), tuft);
            if (bFace == 2.0) {
              float edge = 1.0 - (2.0 + floor(hash21(vec2(texel.x, cell.y)) * 3.0)) / 16.0;
              if (f.y > edge) col = vec3(0.37, 0.68, 0.23);
            }
            detail = mix(0.93, 1.07, grain);
          } else if (bPat == P_FARMLAND) {
            detail = mix(0.88, 1.1, grain);
            if (bFace == 0.0 && fract(plane.y * 4.0) < 0.25) detail *= 0.7;
          } else if (bPat == P_SAND) {
            detail = mix(0.94, 1.06, grain) * (0.96 + 0.08 * valueNoise(plane * 3.0));
          } else if (bPat == P_SANDSTONE) {
            detail = mix(0.95, 1.05, grain);
            if (bFace == 2.0 && fract(plane.y * 4.0) < 0.14) detail *= 0.86;
          } else if (bPat == P_GRAVEL) {
            detail = mix(0.62, 1.28, hash21(floor(plane * 5.0) / 5.0 + cell)) * mix(0.92, 1.08, grain);
          } else if (bPat == P_CLAY) {
            detail = mix(0.96, 1.04, grain);
          } else if (bPat == P_ORE || bPat == P_ORE_DEEP) {
            vec3 host = bPat == P_ORE ? vec3(0.518) : vec3(0.306, 0.306, 0.341);
            float hostDetail = bPat == P_ORE ? (0.86 + 0.28 * coarse) * mix(0.9, 1.1, grain)
                                             : mix(0.8, 1.15, hash21(vec2(floor(texel.x * 4.0), texel.y)));
            // Amas de pépites sur une grille 5×5 par face.
            vec2 q = plane * 5.0;
            float nug = step(0.6, hash21(floor(q) + cell * 3.1)) * step(0.28, hash21(texel + 11.0));
            col = mix(host * hostDetail, col * mix(0.85, 1.15, grain), nug);
            detail = 1.0;
          } else if (bPat == P_LOG) {
            if (bFace == 2.0) detail = 0.8 + 0.4 * hash21(vec2(texel.x, cell.y));
            else detail = 0.9 + 0.12 * sin(length(f - 0.5) * 28.0);
          } else if (bPat == P_PLANKS) {
            float gap = step(fract(plane.y * 2.0), 0.06);
            detail = (0.9 + 0.2 * hash21(vec2(texel.x, floor(plane.y * 2.0)))) * (1.0 - gap * 0.5);
          } else if (bPat == P_LEAVES) {
            detail = mix(0.72, 1.18, grain);
            if (grain > 0.92) detail *= 0.5;
          } else if (bPat == P_LAVA) {
            float n = fbm(plane * 1.2 + vec2(uTime * 0.12, -uTime * 0.08));
            col = mix(vec3(0.6, 0.06, 0.0), vec3(1.0, 0.55, 0.08), smoothstep(0.3, 0.72, n));
            detail = 1.0;
          } else if (bPat == P_TABLE) {
            float plank = 0.9 + 0.2 * hash21(vec2(texel.x, floor(plane.y * 2.0)));
            if (bFace == 0.0) {
              vec2 g = fract(plane * 2.0);
              detail = plank * ((g.x < 0.08 || g.y < 0.08) ? 0.6 : 1.0);
            } else {
              detail = plank;
              if (inRect(f, vec2(0.2, 0.5), vec2(0.42, 0.85))) col = vec3(0.35);         // scie
              if (inRect(f, vec2(0.58, 0.45), vec2(0.66, 0.85))) col = vec3(0.25, 0.15, 0.07); // manche
            }
          } else if (bPat == P_FURNACE) {
            detail = cobble(plane, cell, grain);
            if (bFace == 2.0 && inRect(f, vec2(0.25, 0.12), vec2(0.75, 0.5))) { col = vec3(0.02); detail = 1.0; }
            if (bFace == 0.0) detail = mix(0.92, 1.05, grain);
          } else if (bPat == P_CHEST) {
            float gap = step(fract(plane.y * 2.0), 0.05);
            detail = (0.9 + 0.2 * hash21(vec2(texel.x, floor(plane.y * 2.0)))) * (1.0 - gap * 0.4);
            if (bFace == 2.0) {
              if (f.y > 0.56 && f.y < 0.63) detail *= 0.55;
              if (inRect(f, vec2(0.44, 0.45), vec2(0.56, 0.68))) { col = vec3(0.6, 0.6, 0.65); detail = 1.0; }
            }
          } else if (bPat == P_SNOW) {
            // Neige : congères douces, creux légèrement bleutés, grains fins et quelques cristaux brillants.
            float drift = valueNoise(plane * 1.7 + cell * 0.31);
            float fineN = hash21(floor(plane * 8.0) / 8.0 + cell);
            col *= mix(vec3(0.74, 0.82, 0.98), vec3(1.0), smoothstep(0.15, 0.85, drift));
            detail = mix(0.95, 1.04, grain) * mix(0.95, 1.03, fineN);
            if (bFace == 2.0) {
              // Côtés : strates de neige tassée, plus marquées vers le bas du bloc.
              float layer = fract(plane.y * 4.0 + hash21(vec2(cell.x + cell.y * 7.0, 1.0)) * 0.5);
              detail *= layer < 0.12 ? 0.9 : 1.0;
              detail *= mix(0.94, 1.0, f.y);
            }
            detail += step(0.988, hash21(texel + 3.0)) * 0.35 + step(0.996, hash21(texel + 9.0)) * 0.4;
          } else if (bPat == P_BRICK) {
            float row = floor(plane.y * 4.0);
            vec2 b = fract(vec2(plane.x * 2.0 + mod(row, 2.0) * 0.5, plane.y * 4.0));
            float mortar = clamp(step(b.x, 0.08) + step(b.y, 0.12), 0.0, 1.0);
            detail = mix(detail, 1.35, mortar);
            col *= mix(vec3(1.0), vec3(0.75, 0.72, 0.7), mortar);
          }
          if (bFace == 3.0) {
            // Flamme de torche : dégradé jaune -> orange qui vacille, non éclairé (émissif plus bas).
            float flick = 0.85 + 0.15 * sin(uTime * 11.0 + cell.x * 3.1 + cell.y * 1.7) * sin(uTime * 6.3 + 1.3);
            col = mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.86, 0.4), grain) * flick;
            detail = 1.0;
          }
          diffuseColor.rgb = col * detail * (bPat == P_LAVA ? 1.0 : bLight);
        }
      `)
      .replace('#include <emissivemap_fragment>', /* glsl */ `
        #include <emissivemap_fragment>
        if (bPat == P_LAVA) totalEmissiveRadiance += diffuseColor.rgb * 1.6;
        if (bFace == 3.0) totalEmissiveRadiance += diffuseColor.rgb * 2.2;
      `)
      .replace('#include <lights_fragment_end>', /* glsl */ `
        #include <lights_fragment_end>
        {
          float skyC = lightCurve(vLight.x);
          // Soleil et lune n'atteignent que ce qui voit le ciel (les ombres portées font le reste).
          float sunMask = smoothstep(0.3, 0.85, vLight.x);
          reflectedLight.directDiffuse *= sunMask;
          reflectedLight.directSpecular *= sunMask;
          reflectedLight.indirectDiffuse *= skyC;
          reflectedLight.indirectSpecular *= skyC;
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (blockGlow(vLight, uDaylight) + LIGHT_FLOOR);
        }
      `)
      .replace('#include <fog_fragment>', /* glsl */ `
        #ifdef USE_FOG
          #ifdef FOG_EXP2
            float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
          #else
            float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
          #endif
          // Sous terre, le lointain se perd dans le noir, pas dans la couleur du ciel.
          gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * max(lightCurve(vLight.x), 0.02), fogFactor);
        #endif
      `);
  };

  material.customProgramCacheKey = () => 'blokara-terrain-v3';
  material.userData.uniforms = uniforms;
  return material;
}
