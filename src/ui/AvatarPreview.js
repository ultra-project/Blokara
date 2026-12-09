// Aperçu 3D du personnage dans l'inventaire : le même modèle que la vue à la 3e personne (F5),
// avec l'armure portée et l'objet tenu. La tête et le buste suivent la souris ; on peut faire
// tourner le personnage en le glissant.
import * as THREE from 'three';
import { buildModel, animateModel } from '../entity/models.js';
import { applyArmor } from '../player/armorModel.js';
import { buildHeldItem, disposeHeldItem } from '../player/heldItem.js';
import { addGlint, glintWarmObject, isEnchanted } from '../render/enchantGlint.js';
import { placeInHand } from '../player/PlayerView.js';
import { guardShaders, warmUp } from '../render/shaderGuard.js';

/** Objets représentatifs (bloc, objet plat, armure) dont les shaders sont préparés d'avance. */
export function previewWarmObjects() {
  const objs = [];
  for (const key of ['pierre', 'verre', 'torche', 'epee_fer', 'arc']) {
    const held = buildHeldItem(key);
    held.setLight?.(1, 0);
    if (held.kind !== 'none') objs.push(held.group);
  }
  objs.push(glintWarmObject()); // lueur des objets enchantés
  const dummy = buildModel('joueur');
  applyArmor(dummy, [{ id: 'casque_fer' }, { id: 'plastron_fer' }, null, null]);
  objs.push(dummy.group);
  return objs;
}

const W = 130, H = 200;

export class AvatarPreview {
  constructor(player) {
    this.player = player;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'avatar-3d';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.renderer = null; // créé à la première ouverture
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(26, W / H, 0.1, 20);
    this.camera.position.set(0, 1.05, 4.6);
    this.camera.lookAt(0, 0.92, 0);
    const hemi = new THREE.HemisphereLight(0xf4f8ff, 0x6a6458, 1.5);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(1.5, 2.5, 3);
    this.scene.add(hemi, sun);
    this.model = buildModel('joueur');
    this.scene.add(this.model.group);
    this.socket = new THREE.Group();
    this.socket.position.set(0, -0.66, 0.02);
    this.model.parts.armR.add(this.socket);
    this.held = null;
    this.heldKey = undefined;
    this.mouse = { x: 0, y: 0 };
    this.spin = 0;           // rotation donnée en glissant le personnage
    this.drag = null;
    this.t0 = performance.now();
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      if (this.drag !== null) this.spin = this.drag.spin + (e.clientX - this.drag.x) * 0.02;
    });
    this.canvas.addEventListener('mousedown', (e) => { this.drag = { x: e.clientX, spin: this.spin }; e.preventDefault(); });
    window.addEventListener('mouseup', () => { this.drag = null; });
  }

  ensureRenderer() {
    if (this.renderer) return true;
    if (this.noWebGL) return false;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    } catch {
      this.noWebGL = true;
      return false;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(W, H, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    guardShaders(this.renderer);
    return true;
  }

  /**
   * Préparation (tâche découpée, voir render/preparation.js) : contexte WebGL et shaders du personnage,
   * de l'armure et des objets tenus, pour que la première ouverture de l'inventaire ne gèle pas.
   */
  *prepare() {
    if (!this.ensureRenderer()) return;
    yield;
    const objs = previewWarmObjects();
    yield;
    yield warmUp(this.renderer, this.scene, this.camera, objs);
    yield this.renderer.compileAsync?.(this.scene, this.camera);
  }

  /** À chaque image, écran d'inventaire ouvert : place le canevas dans son cadre et dessine. */
  update(root) {
    const slot = root.querySelector('.avatar-figure');
    if (!slot) return;
    if (this.canvas.parentElement !== slot) slot.replaceChildren(this.canvas);
    if (!this.ensureRenderer()) return; // pas de WebGL : le cadre reste vide
    const p = this.player;
    applyArmor(this.model, p.armor.slots);
    const key = p.selectedStack?.id ?? null;
    const ench = isEnchanted(p.selectedStack);
    if (key !== this.heldKey || ench !== this.heldEnch) {
      this.heldKey = key;
      this.heldEnch = ench;
      disposeHeldItem(this.held);
      this.held = key ? buildHeldItem(key) : null;
      if (this.held?.kind === 'none') this.held = null;
      if (this.held) { if (ench) addGlint(this.held); placeInHand(this.held); this.socket.add(this.held.group); this.held.setLight?.(1, 0); }
    }

    // La tête suit la souris (repère : centre du canevas), le corps un peu.
    const r = this.canvas.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.22;
    const dx = Math.max(-1, Math.min(1, (this.mouse.x - cx) / 300));
    const dy = Math.max(-1, Math.min(1, (this.mouse.y - cy) / 300));
    const time = (performance.now() - this.t0) / 1000;
    this.model.group.rotation.y = this.spin + dx * 0.35;
    animateModel(this.model, {
      walk: 0, amount: 0, headYaw: dx * 0.55, headPitch: -dy * 0.5, time, attack: 1,
      holding: !!this.held, sneak: p.sneaking ? 1 : 0,
    });
    // Respiration : les bras se balancent à peine.
    this.model.parts.armL.rotation.z -= 0.04 + Math.sin(time * 1.6) * 0.03;
    this.model.parts.armR.rotation.z += 0.04 + Math.sin(time * 1.6) * 0.03;
    this.renderer.render(this.scene, this.camera);
  }
}
