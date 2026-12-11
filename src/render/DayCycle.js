import * as THREE from 'three';

// Une journée = 30 minutes réelles = 24 000 ticks (allongée de moitié par rapport aux 20 minutes
// du cahier des charges §10.1 : on profite plus longtemps de la lumière).
export const DAY_LENGTH = 1800;

const ZENITH_DAY = new THREE.Color(0x2f6fd6);
const ZENITH_SUNSET = new THREE.Color(0x3a3f8a);
const ZENITH_NIGHT = new THREE.Color(0x05070f);
const HORIZON_DAY = new THREE.Color(0xa7cdf0);
const HORIZON_SUNSET = new THREE.Color(0xff9a5a);
const HORIZON_NIGHT = new THREE.Color(0x101624);
const SUN_DAY = new THREE.Color(0xfff4e0);
const SUN_SUNSET = new THREE.Color(0xff7a2a);
const MOON = new THREE.Color(0x8fa6d6);

/**
 * Cycle jour/nuit : position du soleil, couleurs du ciel, lumière directionnelle
 * (soleil le jour, lune la nuit) et lumière d'ambiance.
 */
export class DayCycle {
  constructor(scene, startTime = 0.3) {
    this.time = startTime * DAY_LENGTH; // 0.3 = milieu de matinée
    this.speed = 1;
    this.sunDir = new THREE.Vector3();
    this.zenith = new THREE.Color();
    this.horizon = new THREE.Color();
    this.sunColor = new THREE.Color();
    this.daylight = 1;

    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const s = 70;
    Object.assign(this.sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 320 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.6;
    scene.add(this.sun);
    scene.add(this.sun.target);

    this.ambient = new THREE.HemisphereLight(0xcfe6ff, 0x5a4a3a, 0.8);
    scene.add(this.ambient);
  }

  /** Phase de lune (0 = pleine lune … 4 = nouvelle lune), change chaque nuit. */
  get moonPhase() {
    return Math.floor(this.time / DAY_LENGTH + 0.5) % 8;
  }

  /** Heure du jeu en ticks (0 = lever du soleil, comme le cahier des charges). */
  get ticks() {
    return Math.floor(((this.dayFraction - 0.25 + 1) % 1) * 24000);
  }

  /** Fraction du jour dans [0, 1[. 0 = minuit, 0.5 = midi. */
  get dayFraction() {
    return (this.time / DAY_LENGTH) % 1;
  }

  update(dt, playerPos) {
    this.time += dt * this.speed;
    const f = this.dayFraction;
    const angle = (f - 0.25) * Math.PI * 2; // lever à 0.25, coucher à 0.75
    this.sunDir.set(Math.cos(angle) * 0.9, Math.sin(angle), Math.cos(angle) * 0.35).normalize();

    const elev = this.sunDir.y;
    this.daylight = THREE.MathUtils.smoothstep(elev, -0.12, 0.2);
    const sunset = 1 - THREE.MathUtils.smoothstep(Math.abs(elev), 0.0, 0.3); // fort près de l'horizon

    this.zenith.copy(ZENITH_NIGHT).lerp(ZENITH_DAY, this.daylight).lerp(ZENITH_SUNSET, sunset * this.daylight * 0.6);
    this.horizon.copy(HORIZON_NIGHT).lerp(HORIZON_DAY, this.daylight).lerp(HORIZON_SUNSET, sunset * this.daylight);
    this.sunColor.copy(SUN_DAY).lerp(SUN_SUNSET, sunset);

    // Soleil le jour, lune la nuit (direction opposée, lumière bleutée faible).
    const sunUp = elev > -0.05;
    const lightDir = sunUp ? this.sunDir : this.sunDir.clone().negate();
    this.sun.position.copy(playerPos).addScaledVector(lightDir, 160);
    this.sun.target.position.copy(playerPos);
    if (sunUp) {
      this.sun.color.copy(this.sunColor);
      this.sun.intensity = 2.4 * this.daylight;
    } else {
      this.sun.color.copy(MOON);
      this.sun.intensity = 0.5 * (1 - this.daylight);
    }

    this.ambient.color.copy(this.horizon).lerp(new THREE.Color(0xffffff), 0.3);
    this.ambient.groundColor.setRGB(0.35, 0.3, 0.25).multiplyScalar(0.4 + 0.6 * this.daylight);
    this.ambient.intensity = 0.45 + 0.7 * this.daylight;
  }

  /** Heure lisible pour le HUD. */
  get clockText() {
    const minutes = Math.floor(this.dayFraction * 24 * 60);
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }
}
