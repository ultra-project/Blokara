import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, isTransparent } from './blocks.js';
import { CHUNK_SIZE, CHUNK_HEIGHT } from './constants.js';
import { hash2D } from './noise.js';

// Les 6 faces d'un cube : direction, 4 sommets (ordre CCW vu de l'extérieur), ombrage.
const FACES = [
  { dir: [0, 1, 0],  shade: 1.0,  corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], which: 'top' },
  { dir: [0, -1, 0], shade: 0.5,  corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], which: 'bottom' },
  { dir: [1, 0, 0],  shade: 0.8,  corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], which: 'side' },
  { dir: [-1, 0, 0], shade: 0.75, corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], which: 'side' },
  { dir: [0, 0, 1],  shade: 0.85, corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], which: 'side' },
  { dir: [0, 0, -1], shade: 0.7,  corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], which: 'side' },
];

export function blockIndex(x, y, z) {
  return (x * CHUNK_SIZE + z) * CHUNK_HEIGHT + y;
}

export class Chunk {
  constructor(cx, cz) {
    this.cx = cx;
    this.cz = cz;
    this.data = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT);
    this.hasData = false;
    this.dirty = true;         // doit être (re)maillé
    this.solidMesh = null;
    this.waterMesh = null;
    this.group = new THREE.Group();
    this.group.position.set(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE);
  }

  getLocal(x, y, z) {
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCK.AIR;
    return this.data[blockIndex(x, y, z)];
  }

  setLocal(x, y, z, id) {
    this.data[blockIndex(x, y, z)] = id;
    this.dirty = true;
  }

  /**
   * Construit les meshes. `getBlock(wx, wy, wz)` lit dans le monde (pour les
   * faces en bordure de chunk).
   */
  buildMesh(getBlock, materials) {
    const solid = { pos: [], nor: [], col: [], idx: [] };
    const water = { pos: [], nor: [], col: [], idx: [] };
    const ox = this.cx * CHUNK_SIZE;
    const oz = this.cz * CHUNK_SIZE;

    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        const column = (x * CHUNK_SIZE + z) * CHUNK_HEIGHT;
        // Légère variation de teinte par colonne pour casser l'uniformité.
        const tint = 0.92 + hash2D(ox + x, oz + z, 7) * 0.16;
        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          const id = this.data[column + y];
          if (id === BLOCK.AIR) continue;
          const def = BLOCK_DEFS[id];
          const target = def.liquid ? water : solid;

          for (const face of FACES) {
            const nx = x + face.dir[0], ny = y + face.dir[1], nz = z + face.dir[2];
            let neighbor;
            if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) {
              neighbor = getBlock(ox + nx, ny, oz + nz);
            } else {
              neighbor = this.getLocal(nx, ny, nz);
            }
            // On dessine la face si le voisin laisse voir à travers, sauf
            // entre deux blocs identiques transparents (eau/eau, feuilles/feuilles).
            if (!isTransparent(neighbor) || neighbor === id) continue;
            // L'eau vue depuis sous la surface n'affiche que le dessus.
            if (def.liquid && face.which !== 'top' && neighbor !== BLOCK.AIR) continue;

            const base = def[face.which];
            const s = face.shade * tint;
            const r = base[0] * s, g = base[1] * s, b = base[2] * s;
            const start = target.pos.length / 3;
            // Surface de l'eau légèrement abaissée.
            const yOff = def.liquid && face.which === 'top' ? -0.15 : 0;
            for (const c of face.corners) {
              target.pos.push(x + c[0], y + c[1] + yOff, z + c[2]);
              target.nor.push(face.dir[0], face.dir[1], face.dir[2]);
              target.col.push(r, g, b);
            }
            target.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
          }
        }
      }
    }

    this.disposeMeshes();
    this.solidMesh = makeMesh(solid, materials.solid);
    this.waterMesh = makeMesh(water, materials.water);
    if (this.solidMesh) this.group.add(this.solidMesh);
    if (this.waterMesh) this.group.add(this.waterMesh);
    this.dirty = false;
  }

  disposeMeshes() {
    for (const m of [this.solidMesh, this.waterMesh]) {
      if (!m) continue;
      this.group.remove(m);
      m.geometry.dispose();
    }
    this.solidMesh = null;
    this.waterMesh = null;
  }

  dispose() {
    this.disposeMeshes();
  }
}

function makeMesh(buf, material) {
  if (buf.idx.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
  geo.setIndex(buf.idx);
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}
