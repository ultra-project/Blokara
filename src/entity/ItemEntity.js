// Objets lâchés au sol : petit cube (bloc) ou sprite plat (objet pur) qui tourne et flotte.
import * as THREE from 'three';
import { Body, TICK } from './Body.js';
import { BLOCK_DEFS } from '../world/blocks.js';
import { getItem, maxStack } from '../items/items.js';

export const ITEM_LIFETIME = 300;      // s : disparition après 5 minutes (§7.3)
export const PICKUP_DELAY_DEFAULT = 0.5;
export const PICKUP_DELAY_PLAYER = 2;  // objet jeté par le joueur
export const MERGE_RADIUS = 1;
const SIZE = 0.25;
const LIGHT_LEVELS = 6;

/** Deux piles peuvent-elles fusionner ? (même objet, empilable, pas d'usure ni d'enchantement) */
export function canMergeStacks(a, b) {
  return a.id === b.id && !a.damage && !b.damage && !a.ench && !b.ench && maxStack(a.id) > 1;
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

// --- Icônes 8×8 des objets purs ---------------------------------------------------
// '#' couleur de l'objet, '+' plus clair, '-' plus sombre, 'h' manche en bois, 'o' ivoire, 's' corde.
const ICONS = {
  meat: ['........', '..####..', '.#+####.', '##+####o', '######oo', '.####oo.', '..---...', '........'],
  drumstick: ['.###....', '#+###...', '#+###...', '.####...', '..-##o..', '.....oo.', '.....o.o', '........'],
  flesh: ['........', '.##.#...', '#+###...', '.#-###..', '.###-##.', '..#####.', '...#.#..', '........'],
  leather: ['.#.##.#.', '########', '.#++++#.', '.#+###-.', '.#+###-.', '########', '.#.--.#.', '........'],
  feather: ['.....##.', '....#+#.', '...#+#..', '..#+#...', '.-##....', '.-#.....', '-.......', '........'],
  bone: ['.....#.#', '.....###', '....#+..', '...#+...', '..#+....', '###.....', '#.#.....', '........'],
  arrow: ['.....###', '......##', '.....h.#', '....h...', '...h....', '.+h.....', '++......', '.+......'],
  string: ['.##.....', '#..#....', '#...#...', '.#...#..', '..#..#..', '...##.#.', '.......#', '........'],
  stick: ['......#.', '.....#..', '....#...', '...#....', '..#.....', '.#......', '#.......', '........'],
  lump: ['........', '..##....', '.#++#...', '.#+###..', '######..', '.###-...', '..--....', '........'],
  ingot: ['........', '........', '.#####..', '#+++++#.', '#######.', '.-----..', '........', '........'],
  gem: ['........', '..###...', '.#+++#..', '#+###+#.', '.#+##-..', '..#--...', '...#....', '........'],
  apple: ['....h...', '...h....', '.##.##..', '#######.', '#+#####.', '#######.', '.#####..', '..-.-...'],
  bow: ['..###...', '.#..s...', '#...s...', '#...s...', '#...s...', '#...s...', '.#..s...', '..###...'],
  sword: ['......##', '.....#+#', '....#+#.', '...#+#..', 'h.#+#...', '.h##....', '.hh.....', 'h..h....'],
  pickaxe: ['..####..', '.#..h.#.', '#...h..#', '....h...', '...h....', '...h....', '..h.....', '..h.....'],
  shovel: ['.....##.', '....#+#.', '....##..', '...h....', '..h.....', '.h......', 'h.......', '........'],
  axe: ['..##....', '.#+#h...', '.##h....', '..#h....', '...h....', '..h.....', '..h.....', '.h......'],
  hoe: ['.###....', '...h#...', '...h....', '..h.....', '..h.....', '.h......', '.h......', 'h.......'],
  blob: ['........', '..###...', '.#+###..', '.#+###..', '.#####..', '..---...', '........', '........'],
};
const FIXED = { h: [122, 86, 48], o: [236, 230, 210], s: [221, 221, 212] };

const textures = new Map();
function iconTexture(item) {
  const key = item.key;
  let tex = textures.get(key);
  if (tex) return tex;
  const rows = ICONS[item.icon?.shape] ?? ICONS.blob;
  const n = parseInt((item.icon?.color ?? '#b0b0b0').slice(1), 16);
  const base = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const data = new Uint8Array(8 * 8 * 4);
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 8; i++) {
      const ch = rows[j][i];
      if (ch === '.') continue;
      const c = FIXED[ch] ?? base.map((v) => v * (ch === '+' ? 1.3 : ch === '-' ? 0.68 : 1));
      const k = ((7 - j) * 8 + i) * 4; // ligne 0 de la texture = bas de l'image
      data[k] = Math.min(255, c[0]); data[k + 1] = Math.min(255, c[1]); data[k + 2] = Math.min(255, c[2]);
      data[k + 3] = 255;
    }
  }
  tex = new THREE.DataTexture(data, 8, 8, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  textures.set(key, tex);
  return tex;
}

const geometries = new Map();
function blockGeometry(num) {
  let geo = geometries.get(num);
  if (geo) return geo;
  const def = BLOCK_DEFS[num];
  geo = new THREE.BoxGeometry(SIZE, SIZE, SIZE);
  const colors = new Float32Array(24 * 3);
  const faces = [def.side, def.side, def.top, def.bottom, def.side, def.side];
  const c = new THREE.Color();
  for (let f = 0; f < 6; f++) {
    c.setRGB(faces[f][0], faces[f][1], faces[f][2], THREE.SRGBColorSpace);
    for (let k = 0; k < 4; k++) colors.set([c.r, c.g, c.b], (f * 4 + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  softenNormals(geo);
  geometries.set(num, geo);
  return geo;
}
let spriteGeo = null;

/** Normales tirées vers le haut : un petit objet reste lisible quelle que soit sa rotation face au soleil. */
function softenNormals(geo) {
  const n = geo.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(n, i).multiplyScalar(0.45);
    v.y += 0.9;
    v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
}

/** Sprite plat à deux faces (deux quadrilatères dos à dos, éclairés comme une surface tournée vers le ciel). */
function spriteGeometry() {
  const front = new THREE.PlaneGeometry(0.4, 0.4);
  const geo = new THREE.BufferGeometry();
  const pos = front.attributes.position.array, uv = front.attributes.uv.array;
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...pos, ...pos]), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([...uv, ...uv]), 2));
  const normals = new Float32Array(8 * 3);
  for (let i = 0; i < 8; i++) { normals[i * 3] = 0; normals[i * 3 + 1] = 0.9; normals[i * 3 + 2] = i < 4 ? 0.43 : -0.43; }
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  const idx = [...front.index.array];
  geo.setIndex([...idx, ...idx.map((_, k) => 4 + idx[k - (k % 3) + [0, 2, 1][k % 3]])]);
  return geo;
}

// Matériaux partagés, un par niveau de luminosité (les objets s'assombrissent dans les grottes).
const materials = new Map();
function material(key, level, make) {
  const k = key + ':' + level;
  let m = materials.get(k);
  if (!m) {
    m = make();
    m.color.setScalar(0.25 + 0.75 * (level / (LIGHT_LEVELS - 1)));
    materials.set(k, m);
  }
  return m;
}

let nextId = 1;

export class ItemEntity {
  constructor(stack, x, y, z, { velocity, pickupDelay = PICKUP_DELAY_DEFAULT, age = 0 } = {}) {
    this.id = nextId++;
    this.stack = { id: stack.id, count: stack.count ?? 1, ...(stack.damage ? { damage: stack.damage } : {}), ...(stack.ench ? { ench: { ...stack.ench } } : {}), ...(stack.contents ? { contents: stack.contents } : {}) };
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
      const light = Math.max(reader.skyLight(x, y, z), reader.blockLight(x, y, z)) / 15;
      this.lightLevel = Math.round(light * (LIGHT_LEVELS - 1));
    }
  }

  buildMeshes() {
    this.group.clear();
    const copies = this.stack.count > 16 ? 3 : this.stack.count > 1 ? 2 : 1;
    const isBlock = this.item?.kind === 'block';
    for (let i = 0; i < copies; i++) {
      let mesh;
      if (isBlock) {
        mesh = new THREE.Mesh(
          blockGeometry(this.item.block),
          material('bloc', this.lightLevel, () => new THREE.MeshLambertMaterial({ vertexColors: true })),
        );
        mesh.position.set(i * 0.07 - (copies - 1) * 0.035, i * 0.06, i === 1 ? 0.08 : i === 2 ? -0.07 : 0);
      } else {
        spriteGeo ??= spriteGeometry();
        const item = this.item ?? { key: '?', icon: null };
        mesh = new THREE.Mesh(spriteGeo, material(item.key, this.lightLevel, () => new THREE.MeshLambertMaterial({
          map: iconTexture(item), alphaTest: 0.5,
        })));
        mesh.position.set(0, 0.06 + i * 0.03, i * 0.04);
      }
      mesh.castShadow = true;
      this.group.add(mesh);
    }
    this.shownCount = this.stack.count;
    this.shownLevel = this.lightLevel;
  }

  render(alpha, time) {
    if (this.shownCount !== this.stack.count || this.shownLevel !== this.lightLevel) this.buildMeshes();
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
      x: round2(p.x), y: round2(p.y), z: round2(p.z), age: Math.round(this.age),
    };
  }
}

const round2 = (v) => Math.round(v * 100) / 100;
