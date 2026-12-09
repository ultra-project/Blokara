// Lueur des objets enchantés : un voile violet qui balaie l'objet en diagonale, case par case
// (pixels de 1/16 de bloc, comme les textures), avec des étincelles roses qui s'allument au hasard
// et une respiration violette de fond. Visible même dans le noir : on voit tout de suite qu'une arme,
// un outil ou un livre est enchanté (en main, au sol, dans l'aperçu de l'inventaire).
//
// Chaque maillage de l'objet reçoit un double (même géométrie, même place) dessiné en mélange additif
// par-dessus. Un seul matériau partagé : un seul shader à compiler (préchauffé au chargement), une
// seule horloge à avancer par image (updateGlint).
import * as THREE from 'three';

const uniforms = { uTime: { value: 0 } };

const VERTEX = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vPos;
  varying vec3 vNormal;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  void main() {
    // Case de texture (1/16 de bloc) : tout reste en carrés nets.
    vec3 cell = floor(vPos * 16.0 + 0.001 + vNormal * 0.5);
    float diag = cell.x + cell.y + cell.z;
    // Deux bandes qui balaient l'objet en diagonale, l'une plus fine et plus rapide.
    float b1 = fract((diag * 0.5 - uTime * 7.0) / 22.0);
    float b2 = fract((diag * 0.5 + 9.0 - uTime * 11.0) / 31.0);
    float band = max(step(b1, 0.16) * (0.75 + 0.25 * step(b1, 0.08)), step(b2, 0.07) * 0.6);
    // Respiration de fond, décalée selon la case pour un léger moiré.
    float base = 0.07 + 0.04 * sin(uTime * 2.4 + diag * 0.35);
    // Étincelles : une case sur trente s'allume quelques dixièmes de seconde.
    float tick = floor(uTime * 5.0);
    float spark = step(0.982, hash(cell + tick * 0.173));
    vec3 violet = vec3(0.52, 0.16, 1.0);
    vec3 pink = vec3(1.0, 0.55, 1.0);
    vec3 col = violet * base + mix(violet, pink, 0.35) * band * 0.55 + pink * spark * 0.7;
    gl_FragColor = vec4(col, 1.0);
  }
`;

let material = null;

/** Matériau partagé de la lueur (créé à la première utilisation). */
export function glintMaterial() {
  if (!material) {
    material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthFunc: THREE.LessEqualDepth,
      side: THREE.FrontSide,
      fog: false,
    });
    material.name = 'lueur-enchantement';
  }
  return material;
}

/** Avance l'animation de la lueur (une fois par image, temps en secondes). */
export function updateGlint(time) {
  uniforms.uTime.value = time % 3600;
}

/**
 * Pose la lueur sur un objet construit par buildHeldItem / buildBow ({ group }).
 * Sans effet si elle y est déjà. Rend l'objet.
 */
export function addGlint(held) {
  if (!held?.group || held.glint) return held;
  const meshes = [];
  held.group.traverse((o) => { if (o.isMesh && !o.userData.glint) meshes.push(o); });
  const mat = glintMaterial();
  held.glint = meshes.map((m) => {
    const o = new THREE.Mesh(m.geometry, mat);
    o.userData.glint = true;
    o.castShadow = false;
    o.receiveShadow = false;
    o.renderOrder = (m.renderOrder ?? 0) + 1;
    o.frustumCulled = m.frustumCulled;
    m.add(o);
    return o;
  });
  return held;
}

/** Retire la lueur (géométries et matériau sont partagés : rien à libérer). */
export function removeGlint(held) {
  for (const o of held?.glint ?? []) o.removeFromParent();
  if (held) held.glint = null;
}

/** Une pile porte-t-elle des enchantements ? */
export const isEnchanted = (stack) => !!stack?.ench && Object.keys(stack.ench).length > 0;

/** Objet à préchauffer (shader de la lueur). */
export function glintWarmObject() {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), glintMaterial());
  m.castShadow = false;
  return m;
}
