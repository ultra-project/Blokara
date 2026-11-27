// Fonctions GLSL partagées entre les shaders.
export const GLSL_NOISE = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float hash31(vec3 p) {
  p = fract(p * vec3(443.897, 441.423, 437.195));
  p += dot(p, p.yzx + 19.19);
  return fract((p.x + p.y) * p.z);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * valueNoise(p);
    p = p * 2.03 + vec2(17.1, 9.3);
    a *= 0.5;
  }
  return v;
}
`;

// Lumière du ciel / des blocs (niveaux 0..1 = 0..15 du moteur de lumière, voir world/light.js).
export const GLSL_LIGHT = /* glsl */ `
// Lumière ambiante propre à la dimension (0 en surface ; teinte rouge sourde dans la Fournaise,
// qui n'a ni ciel ni jour : cahier des charges §10.1) et plancher du brouillard.
uniform vec3 uAmbient;
uniform float uFogFloor;
// Minimum de lumière partout : les grottes sont très sombres, jamais totalement noires.
const vec3 LIGHT_FLOOR = vec3(0.022, 0.024, 0.034);
// Teinte chaude des torches et de la lave.
const vec3 BLOCK_LIGHT_COLOR = vec3(1.0, 0.73, 0.45);
// Niveau du ciel la nuit : 4 sur 15 (cahier des charges §10.1).
const float NIGHT_SKY = 4.0 / 15.0;

// Courbe niveau -> luminosité : douce près de la source, longue traîne sombre (0 -> 0, 1 -> 1).
float lightCurve(float l) {
  l = clamp(l, 0.0, 1.0);
  return l / (3.0 - 2.0 * l);
}
// Part de la lumière de bloc qui dépasse la lumière du ciel du moment :
// luminosité totale = max(ciel × jour/nuit, bloc).
vec3 blockGlow(vec2 light, float daylight) {
  float skyNow = lightCurve(light.x * mix(NIGHT_SKY, 1.0, daylight));
  return BLOCK_LIGHT_COLOR * max(lightCurve(light.y) - skyNow, 0.0) * 1.15;
}
`;
