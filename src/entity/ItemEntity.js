// Objets lâchés au sol : petit cube (bloc) ou sprite plat (objet pur) qui tourne et flotte.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem, maxStack } from '../items/items.js';
import { buildHeldItem, tintHeldItem, disposeHeldItem } from '../player/heldItem.js';
import { addGlint, isEnchanted } from '../render/enchantGlint.js';

export const ITEM_LIFETIME = 300;      // s : disparition après 5 minutes (§7.3)
export const PICKUP_DELAY_DEFAULT = 0.5;
export const PICKUP_DELAY_PLAYER = 2;  // objet jeté par le joueur
export const MERGE_RADIUS = 1;
const SIZE = 0.25;
const LIGHT_LEVELS = 6;

/** Deux piles peuvent-elles fusionner ? (même objet, empilable, pas d'usure ni d'enchantement) */
export function canMergeStacks(a, b) {
  return a.id === b.id && !a.damage && !b.damage && !a.ench && !b.ench && !a.contents && !b.contents && !a.book && !b.book && maxStack(a.id) > 1;
}

/** Verse `from` dans `into` jusqu'à la taille de pile maximale. Retourne le nombre d'objets déplacés. */
export function mergeStacks(into, from) {
  if (!canMergeStacks(into, from)) return 0;
  const n = Math.min(from.count, maxStack(into.id) - into.count);
  if (n <= 0) return 0;
  into.count += n;
  from.count -= n;
  return n;
}

// --- Apparence ----------------------------------------------------------------------
// Un objet lâché est dessiné exactement comme l'objet tenu en main (player/heldItem.js) : un bloc passe
// par le mailleur et le shader du terrain (mêmes textures, même forme : bambou, escalier, dalle…), un objet
// plat est l'icône de l'inventaire extrudée pixel par pixel. Ce que l'on ramasse ressemble donc à ce que
// l'on a cassé et à ce que l'on voit dans l'inventaire.
const BLOCK_SCALE = 0.25;   // cube plein : 1/4 de bloc
const SHAPED_SCALE = 0.32;  // bloc non plein (bambou, lanterne, enclume…) : un peu plus grand pour rester lisible
const FLAT_SCALE = 0.42;    // objet plat (outil, nourriture, fleur, torche…)

let nextId = 1;

export class ItemEntity {
  constructor(stack, x, y, z, { velocity, pickupDelay = PICKUP_DELAY_DEFAULT, age = 0 } = {}) {
    this.id = nextId++;
    this.stack = { id: stack.id, count: stack.count ?? 1, ...(stack.damage ? { damage: stack.damage } : {}), ...(stack.ench ? { ench: { ...stack.ench } } : {}), ...(stack.contents ? { contents: stack.contents } : {}), ...(stack.book ? { book: stack.book } : {}) };
    this.item = getItem(stack.id);
    this.body = new Body(SIZE, SIZE);
    this.body.bounce = 0.35;
    this.body.position.set(x, y, z);
    this.body.previous.set(x, y, z);
    if (velocity) this.body.velocity.set(velocity.x ?? 0, velocity.y ?? 0, velocity.z ?? 0);
    this.age = age;
    this.pickupDelay = pickupDelay;
    this.removed = false;
    this.spin = Math.random() * Math.PI * 2;
    this.lightLevel = LIGHT_LEVELS - 1;
    this.skyLevel = 1;   // 0..1, pour les blocs dessinés avec le shader du terrain
    this.blockLevel = 0;
    this.models = [];
    this.group = new THREE.Group();
    this.shownCount = -1;
    this.shownLevel = -1;
  }

  get position() {
    return this.body.position;
  }

  tick(reader) {
    this.age += TICK;
    if (this.pickupDelay > 0) this.pickupDelay -= TICK;
    const b = this.body;
    b.step(reader);
    if (b.onGround) { b.velocity.x *= 0.6; b.velocity.z *= 0.6; }
    if (b.inLava || b.position.y < -128 || this.age >= ITEM_LIFETIME) this.removed = true;
    if ((this.id + Math.round(this.age / TICK)) % 20 === 0) {
      const p = b.position;
      const x = Math.floor(p.x), y = Math.floor(p.y + 0.2), z = Math.floor(p.z);
      const sky = reader.skyLight(x, y, z), block = reader.blockLight(x, y, z);
      this.skyLevel = sky / 15;
      this.blockLevel = block / 15;
      this.lightLevel = Math.round((Math.max(sky, block) / 15) * (LIGHT_LEVELS - 1));
    }
  }

  buildMeshes() {
    this.disposeMeshes();
    const copies = this.stack.count > 16 ? 3 : this.stack.count > 1 ? 2 : 1;
    for (let i = 0; i < copies; i++) {
      const model = buildHeldItem(this.stack.id);
      if (model.kind === 'none') break;
      const block = model.kind === 'block';
      const def = block ? BLOCK_DEFS[this.item.block] : null;
      const scale = !block ? FLAT_SCALE : def?.fullCube ? BLOCK_SCALE : SHAPED_SCALE;
      const g = model.group;
      g.scale.setScalar(scale);
      // Le bloc est centré sur l'origine : on le pose sur le sol (le bas du corps est à y = 0).
      if (block) g.position.set(i * 0.07 - (copies - 1) * 0.035, scale / 2 - 0.08 + i * 0.06, i === 1 ? 0.08 : i === 2 ? -0.07 : 0);
      else g.position.set(0, scale / 2 - 0.1 + i * 0.03, i * 0.05);
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      if (isEnchanted(this.stack)) addGlint(model); // objet enchanté : lueur violette, même au sol
      this.group.add(g);
      this.models.push(model);
    }
    this.shownCount = this.stack.count;
    this.shownLevel = -1;
    this.applyLight();
  }

  /** Lumière de la case : niveaux bruts pour le shader du terrain, teinte pour les objets plats. */
  applyLight() {
    for (const m of this.models) {
      if (m.setLight) m.setLight(this.skyLevel, this.blockLevel);
      else tintHeldItem(m, 0.25 + 0.75 * (this.lightLevel / (LIGHT_LEVELS - 1)));
    }
    this.shownLevel = this.lightLevel;
  }

  disposeMeshes() {
    for (const m of this.models) disposeHeldItem(m);
    this.models.length = 0;
    this.group.clear();
  }

  render(alpha, time) {
    if (this.shownCount !== this.stack.count) this.buildMeshes();
    else if (this.shownLevel !== this.lightLevel) this.applyLight();
    const b = this.body;
    this.group.position.lerpVectors(b.previous, b.position, alpha);
    this.group.position.y += 0.22 + Math.sin(time * 2.2 + this.spin) * 0.07;
    this.group.rotation.y = time * 1.4 + this.spin;
  }

  serialize() {
    const p = this.body.position;
    return {
      id: this.stack.id, count: this.stack.count, ...(this.stack.damage ? { damage: this.stack.damage } : {}),
      ...(this.stack.ench ? { ench: this.stack.ench } : {}),
      ...(this.stack.contents ? { contents: this.stack.contents } : {}), ...(this.stack.book ? { book: this.stack.book } : {}),
      x: round2(p.x), y: round2(p.y), z: round2(p.z), age: Math.round(this.age),
    };
  }
}

const round2 = (v) => Math.round(v * 100) / 100;
