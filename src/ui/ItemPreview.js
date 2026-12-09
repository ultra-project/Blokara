// Aperçu 3D au survol d'un objet de la palette Créatif : le bloc (ou l'objet) qui tourne lentement,
// ou la créature d'un œuf d'apparition, qui marche sur place. Petite carte de verre posée à côté
// de la case survolée. Un seul rendu WebGL, créé au premier survol puis réutilisé.
import * as THREE from 'three';
import { getItem } from '../items/items.js';
import { buildHeldItem, disposeHeldItem } from '../player/heldItem.js';
import { buildModel, disposeModel, animateModel } from '../entity/models.js';
import { ALL_TYPES } from '../entity/species.js';
import { guardShaders, warmUp } from '../render/shaderGuard.js';
import { previewWarmObjects } from './AvatarPreview.js';

const SIZE = 168;

export class ItemPreview {
  constructor() {
    this.el = document.createElement('div');
    this.el.id = 'item-preview';
    this.el.className = 'hidden';
    this.el.innerHTML = '<div class="ip-view"></div><p class="ip-name"></p><p class="ip-sub"></p>';
    document.body.appendChild(this.el);
    this.key = null;
    this.obj = null;
    this.raf = 0;
  }

  init() {
    if (this.renderer) return true;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return false; // pas de WebGL : la carte garde juste le nom
    }
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(SIZE, SIZE);
    this.renderer.setClearColor(0x000000, 0);
    this.el.querySelector('.ip-view').appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9bb5, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(3, 5, 4);
    this.scene.add(sun);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);
    guardShaders(this.renderer);
    return true;
  }

  /** Préparation découpée : contexte WebGL et shaders des objets et créatures, avant le premier survol. */
  *prepare() {
    if (!this.init()) return;
    yield;
    const objs = previewWarmObjects();
    // Un modèle de créature, puis un à pièces translucides (gelée) : les deux shaders des créatures.
    for (const t of ALL_TYPES) {
      let m = null;
      try { m = buildModel(t); } catch { /* espèce sans modèle */ }
      yield;
      if (!m) continue;
      if (!objs.some((o) => o.userData.creature) || m.shell) { m.group.userData.creature = true; objs.push(m.group); }
      if (m.shell) break;
    }
    yield warmUp(this.renderer, this.scene, this.camera, objs);
  }

  /** Montre l'aperçu de `key` (nom affiché : `name`) à côté de l'élément `anchor` (case survolée). */
  show(key, anchor, name) {
    if (!key) { this.hide(); return; }
    const item = getItem(key);
    if (!item) { this.hide(); return; }
    if (key !== this.key) {
      this.key = key;
      this.el.querySelector('.ip-name').textContent = name ?? key;
      this.el.querySelector('.ip-sub').textContent = item.spawns ? 'Créature' : item.kind === 'block' ? 'Bloc' : '';
      this.el.classList.toggle('no-3d', !this.init());
      if (this.renderer) this.setObject(item, key);
    }
    this.place(anchor);
    this.el.classList.remove('hidden');
    if (this.renderer && !this.raf) { this.t0 = performance.now(); this.loop(); }
  }

  place(anchor) {
    const w = this.el.offsetWidth || SIZE + 24, h = this.el.offsetHeight || SIZE + 60;
    // Dans la palette Créatif, la carte se pose sur le panneau de droite (la fiche) pour ne rien cacher de la grille.
    const side = anchor.closest('.creative-panel')?.querySelector('.detail');
    const d = side?.getBoundingClientRect();
    if (d && d.width > 0) {
      this.el.style.left = `${Math.round(d.left + (d.width - w) / 2)}px`;
      this.el.style.top = `${Math.round(d.top + 12)}px`;
      return;
    }
    const r = anchor.getBoundingClientRect();
    let x = r.right + 12;
    if (x + w > window.innerWidth - 8) x = r.left - w - 12;
    let y = r.top + r.height / 2 - h / 2;
    y = Math.max(8, Math.min(window.innerHeight - h - 8, y));
    this.el.style.left = `${Math.round(x)}px`;
    this.el.style.top = `${Math.round(y)}px`;
  }

  setObject(item, key) {
    this.clear();
    let obj = null;
    if (item.spawns) {
      try {
        const model = buildModel(item.spawns);
        obj = { group: model.group, model, entity: true };
      } catch { obj = null; } // espèce sans modèle : on retombe sur l'œuf
    }
    if (!obj) {
      const held = buildHeldItem(key);
      held.setLight?.(1, 0); // bloc dessiné comme dans le monde, en plein jour
      obj = { group: held.group, held };
    }
    this.obj = obj;
    // Centre l'objet et cadre la caméra sur sa taille.
    const box = new THREE.Box3().setFromObject(obj.group);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const holder = new THREE.Group();
    obj.group.position.sub(center);
    holder.add(obj.group);
    this.pivot.add(holder);
    obj.holder = holder;
    const radius = Math.max(0.35, obj.entity ? Math.max(size.x, size.y, size.z) * 0.55 : size.length() / 2);
    const dist = radius / Math.sin(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 1.02;
    this.camera.position.set(0, dist * 0.42, dist * 0.91);
    this.camera.lookAt(0, 0, 0);
    this.pivot.rotation.set(0, obj.entity ? 0.6 : Math.PI / 4, 0);
    this.pivot.rotation.x = obj.entity || obj.held?.kind !== 'flat' ? 0 : -0.15;
  }

  clear() {
    if (!this.obj) return;
    this.obj.holder.removeFromParent();
    if (this.obj.model) disposeModel(this.obj.model);
    if (this.obj.held) disposeHeldItem(this.obj.held);
    this.obj = null;
  }

  loop() {
    this.raf = requestAnimationFrame(() => this.loop());
    const t = (performance.now() - this.t0) / 1000;
    if (!this.obj) return;
    this.pivot.rotation.y += 0.012;
    if (this.obj.model) {
      animateModel(this.obj.model, { walk: t * 6, amount: 0.6, headYaw: Math.sin(t * 0.8) * 0.3, headPitch: 0, time: t, speed: 1 });
    }
    this.renderer.render(this.scene, this.camera);
  }

  hide() {
    this.el.classList.add('hidden');
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
}
