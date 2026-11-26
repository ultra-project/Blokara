import * as THREE from 'three';
import { GLSL_NOISE } from './shaderLib.js';

/**
 * Matériau du terrain : MeshStandardMaterial (éclairage PBR, ombres, brouillard
 * gérés par Three.js) enrichi par injection de shader :
 *  - textures procédurales "pixel-art" calculées en espace monde (pas d'atlas)
 *  - herbe qui déborde sur les côtés des blocs, stries du bois, taches de pierre
 *  - feuilles animées par le vent
 *  - occlusion ambiante déjà cuite dans les couleurs de sommets (voir Chunk.js)
 */
export function createTerrainMaterial() {
  const uniforms = { uTime: { value: 0 } };

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.0,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        attribute vec2 blockInfo;      // (id du bloc, type de face : 0 dessus, 1 dessous, 2 côté)
        varying vec3 vWorldPos;
        varying vec2 vBlockInfo;
        varying vec3 vFaceNormal;
        uniform float uTime;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        vec3 transformed = vec3(position);
        vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
        if (blockInfo.x == 7.0) {
          // Feuilles : léger balancement, plus fort en haut de l'arbre.
          float sway = sin(uTime * 1.6 + wp.x * 0.5 + wp.z * 0.3) * 0.06
                     + sin(uTime * 2.7 + wp.y * 0.8) * 0.03;
          transformed.x += sway;
          transformed.z += sway * 0.6;
        }
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vBlockInfo = blockInfo;
        vFaceNormal = normal;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec3 vWorldPos;
        varying vec2 vBlockInfo;
        varying vec3 vFaceNormal;
        uniform float uTime;
        ${GLSL_NOISE}

        // Coordonnées 2D sur le plan de la face (en unités bloc).
        vec2 facePlane(vec3 p, vec3 n) {
          vec3 a = abs(n);
          if (a.y > 0.5) return p.xz;
          if (a.x > 0.5) return vec2(p.z, p.y);
          return vec2(p.x, p.y);
        }
      `)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        {
          // Arrondi : une varying interpolée n'est pas exactement entière sur tous les GPU.
          float id = floor(vBlockInfo.x + 0.5);
          float face = floor(vBlockInfo.y + 0.5);
          // Petit décalage pour échantillonner au centre du texel et éviter les artefacts aux arêtes.
          vec2 plane = facePlane(vWorldPos - vFaceNormal * 0.01, vFaceNormal);
          vec2 texel = floor(plane * 16.0) / 16.0;        // 16 texels par bloc, façon pixel-art
          vec2 blockCell = floor(plane);
          float grain = hash21(texel);
          float coarse = hash21(floor(plane * 4.0) / 4.0);
          float detail = mix(0.90, 1.10, grain);

          if (id == 1.0 || id == 9.0 || id == 10.0) {
            // Pierre / gravier / bedrock : taches et fissures.
            detail *= 0.86 + 0.28 * coarse;
            float crack = step(0.965, hash21(texel + 7.0));
            detail *= 1.0 - crack * 0.35;
          } else if (id == 3.0) {
            // Herbe : variations de teinte par touffes.
            float tuft = valueNoise(plane * 1.5);
            diffuseColor.rgb *= mix(vec3(0.92, 1.0, 0.88), vec3(1.05, 1.0, 0.95), tuft);
            if (face == 2.0) {
              // Débordement de l'herbe sur les côtés.
              // Frange de 2 à 4 texels selon la colonne.
              float edge = 1.0 - (2.0 + floor(hash21(vec2(texel.x, blockCell.y)) * 3.0)) / 16.0;
              if (fract(plane.y) > edge) diffuseColor.rgb = vec3(0.37, 0.68, 0.23) * mix(0.9, 1.08, grain);
            }
            detail = mix(0.93, 1.07, grain);
          } else if (id == 6.0) {
            // Bois : stries verticales sur les côtés, cernes dessus.
            if (face == 2.0) detail = 0.8 + 0.4 * hash21(vec2(texel.x, blockCell.y));
            else {
              vec2 c = fract(plane) - 0.5;
              float ring = sin(length(c) * 28.0);
              detail = 0.9 + 0.12 * ring;
            }
          } else if (id == 7.0) {
            // Feuilles : fort contraste pour un feuillage touffu.
            detail = mix(0.72, 1.18, grain);
          } else if (id == 8.0) {
            // Neige : quelques texels scintillants.
            detail = mix(0.96, 1.02, grain) + step(0.985, hash21(texel + 3.0)) * 0.25;
          } else if (id == 4.0) {
            detail = mix(0.94, 1.06, grain) * (0.96 + 0.08 * valueNoise(plane * 3.0));
          } else if (id == 12.0) {
            // Briques.
            float row = floor(plane.y * 4.0);
            float offset = mod(row, 2.0) * 0.5;
            vec2 b = fract(vec2(plane.x * 2.0 + offset, plane.y * 4.0));
            float mortar = step(b.x, 0.08) + step(b.y, 0.12);
            detail = mix(detail, 1.35, clamp(mortar, 0.0, 1.0));
            diffuseColor.rgb *= mix(vec3(1.0), vec3(0.75, 0.72, 0.7), clamp(mortar, 0.0, 1.0));
          } else if (id == 11.0) {
            // Planches.
            float plank = fract(plane.y * 2.0);
            float gap = step(plank, 0.06);
            detail = (0.9 + 0.2 * hash21(vec2(texel.x, floor(plane.y * 2.0)))) * (1.0 - gap * 0.5);
          }
          diffuseColor.rgb *= detail;
        }
      `);
  };

  material.customProgramCacheKey = () => 'blokara-terrain';
  material.userData.uniforms = uniforms;
  return material;
}
