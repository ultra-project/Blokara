import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Étalonnage final : vignette, saturation, ondulation et teinte sous l'eau. */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uUnderwater: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uUnderwater;
    varying vec2 vUv;
    void main() {
      vec2 uv = vUv;
      if (uUnderwater > 0.0) {
        uv += vec2(sin(uv.y * 18.0 + uTime * 2.2), cos(uv.x * 16.0 + uTime * 1.8)) * 0.004 * uUnderwater;
      }
      vec4 c = texture2D(tDiffuse, uv);
      // Saturation légèrement poussée.
      float luma = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(luma), c.rgb, 1.15);
      // Teinte sous l'eau.
      c.rgb = mix(c.rgb, c.rgb * vec3(0.55, 0.75, 1.0), uUnderwater * 0.6);
      // Vignette douce.
      float d = distance(uv, vec2(0.5));
      c.rgb *= 1.0 - smoothstep(0.45, 0.95, d) * 0.45;
      gl_FragColor = c;
    }
  `,
};

/**
 * Nettoyage avant le halo : une seule valeur infinie ou indéfinie (NaN) dans l'image se propage
 * dans le flou du bloom et noircit de grandes zones. On borne la couleur et on remplace les NaN.
 */
const SanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    float fix(float v) { return (v != v || v > 1e4 || v < -1e4) ? 0.0 : v; }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      c = vec4(fix(c.r), fix(c.g), fix(c.b), fix(c.a));
      gl_FragColor = clamp(c, 0.0, 32.0);
    }
  `,
};

export class PostFX {
  constructor(renderer, scene, camera) {
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));
    this.overlayIndex = 1; // les calques (main à la 1re personne) s'insèrent juste après le rendu du monde
    this.sanitize = new ShaderPass(SanitizeShader);
    this.composer.addPass(this.sanitize);
    const size = new THREE.Vector2();
    renderer.getSize(size);
    this.bloom = new UnrealBloomPass(size, 0.45, 0.7, 0.88);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
  }

  /**
   * Ajoute une scène dessinée par-dessus le monde (profondeur effacée), avant le bloom et
   * l'étalonnage : elle reçoit exactement le même traitement d'image que le monde.
   */
  addOverlay(scene, camera) {
    const pass = new RenderPass(scene, camera);
    pass.clear = false;
    pass.clearDepth = true;
    pass.enabled = false;
    this.composer.insertPass(pass, this.overlayIndex++);
    return pass;
  }

  setSize(w, h) {
    this.composer.setSize(w, h);
  }

  /**
   * Qualité (render/Quality.js) : halo coupé sur les petites machines (il coûte plusieurs passes
   * plein écran), résolution des images intermédiaires alignée sur celle du rendu.
   */
  setQuality({ bloom, pixelRatio }) {
    this.bloom.enabled = bloom;
    this.sanitize.enabled = bloom; // le nettoyage ne sert qu'à protéger le halo
    if (pixelRatio && this.composer._pixelRatio !== pixelRatio) this.composer.setPixelRatio(pixelRatio);
  }

  render(time, underwater) {
    this.grade.uniforms.uTime.value = time;
    this.grade.uniforms.uUnderwater.value += ((underwater ? 1 : 0) - this.grade.uniforms.uUnderwater.value) * 0.2;
    this.composer.render();
  }
}
