import * as THREE from 'three';
import { BLOCK, BLOCK_DEFS, isTransparent, isSolid } from './blocks.js';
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

// Luminosité selon le nombre de voisins occultants (occlusion ambiante "voxel").
const AO_LEVELS = [0.42, 0.62, 0.82, 1.0];
const FACE_TYPE = { top: 0, bottom: 1, side: 2 };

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
    const solid = { pos: [], nor: [], col: [], info: [], idx: [] };
    const water = { pos: [], nor: [], col: [], info: [], idx: [] };
    const ox = this.cx * CHUNK_SIZE;
    const oz = this.cz * CHUNK_SIZE;

    // Lecture d'un bloc en coordonnées locales, avec repli sur le monde hors du chunk.
    const sample = (x, y, z) => {
      if (y < 0 || y >= CHUNK_HEIGHT) return BLOCK.AIR;
      if (x < 0 || x >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) return getBlock(ox + x, y, oz + z);
      return this.data[blockIndex(x, y, z)];
    };
    // Les feuilles n'occultent pas : garde les feuillages lumineux.
    const occludes = (x, y, z) => { const b = sample(x, y, z); return isSolid(b) && !isTransparent(b); };
    const ao = [0, 0, 0, 0];

    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        const column = (x * CHUNK_SIZE + z) * CHUNK_HEIGHT;
        // Légère variation de teinte par colonne pour casser l'uniformité.
        const tint = 0.94 + hash2D(ox + x, oz + z, 7) * 0.12;
        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          const id = this.data[column + y];
          if (id === BLOCK.AIR) continue;
          const def = BLOCK_DEFS[id];
          const target = def.liquid ? water : solid;

          for (const face of FACES) {
            const [dx, dy, dz] = face.dir;
            const neighbor = sample(x + dx, y + dy, z + dz);
            // On dessine la face si le voisin laisse voir à travers, sauf
            // entre deux blocs identiques transparents (eau/eau, feuilles/feuilles).
            if (!isTransparent(neighbor) || neighbor === id) continue;
            // L'eau vue depuis sous la surface n'affiche que le dessus.
            if (def.liquid && face.which !== 'top' && neighbor !== BLOCK.AIR) continue;

            const base = def[face.which];
            const s = face.shade * tint;
            const start = target.pos.length / 3;
            // Surface de l'eau légèrement abaissée.
            const yOff = def.liquid && face.which === 'top' ? -0.15 : 0;
            const faceType = FACE_TYPE[face.which];

            for (let ci = 0; ci < 4; ci++) {
              const c = face.corners[ci];
              // Occlusion ambiante : 3 voisins dans le plan de la face, du côté du coin.
              let aoLevel = 3;
              if (!def.liquid) {
                const bx = x + dx, by = y + dy, bz = z + dz;
                // Décalage vers le coin sur les deux axes tangents.
                const tx = dx !== 0 ? 0 : (c[0] ? 1 : -1);
                const ty = dy !== 0 ? 0 : (c[1] ? 1 : -1);
                const tz = dz !== 0 ? 0 : (c[2] ? 1 : -1);
                let s1, s2;
                if (dx !== 0) { s1 = occludes(bx, by + ty, bz); s2 = occludes(bx, by, bz + tz); }
                else if (dy !== 0) { s1 = occludes(bx + tx, by, bz); s2 = occludes(bx, by, bz + tz); }
                else { s1 = occludes(bx + tx, by, bz); s2 = occludes(bx, by + ty, bz); }
                const corner = occludes(bx + tx, by + ty, bz + tz);
                aoLevel = s1 && s2 ? 0 : 3 - ((s1 ? 1 : 0) + (s2 ? 1 : 0) + (corner ? 1 : 0));
              }
              ao[ci] = aoLevel;
              const k = s * AO_LEVELS[aoLevel];
              target.pos.push(x + c[0], y + c[1] + yOff, z + c[2]);
              target.nor.push(dx, dy, dz);
              target.col.push(base[0] * k, base[1] * k, base[2] * k);
              target.info.push(id, faceType);
            }
            // Orientation de la diagonale selon l'AO pour éviter les artefacts d'interpolation.
            if (ao[0] + ao[2] > ao[1] + ao[3]) {
              target.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
            } else {
              target.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
            }
          }
        }
      }
    }

    this.disposeMeshes();
    this.solidMesh = makeMesh(solid, materials.solid);
    this.waterMesh = makeMesh(water, materials.water);
    if (this.solidMesh) {
      this.solidMesh.castShadow = true;
      this.solidMesh.receiveShadow = true;
      this.group.add(this.solidMesh);
    }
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
  geo.setAttribute('blockInfo', new THREE.Float32BufferAttribute(buf.info, 2));
  geo.setIndex(buf.idx);
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}
