import * as THREE from 'three';
import { CHUNK_SIZE, CHUNK_HEIGHT, MIN_Y, MAX_Y, blockIndex } from './constants.js';

/**
 * Un chunk : colonne de 16×16 blocs de Y = -64 à 319.
 * États : 'loading' (données en cours de génération / lecture) -> 'ready'.
 * `version` augmente à chaque modification ; le maillage est à refaire si
 * `meshedVersion !== version`.
 */
export class Chunk {
  constructor(cx, cz) {
    this.cx = cx;
    this.cz = cz;
    this.data = null;
    this.light = null;      // ciel << 4 | bloc par cellule (voir light.js)
    this.lit = false;       // lumière raccordée à celle des voisins : le chunk peut être maillé
    this.lightEdges = 0;    // bords touchés par la dernière propagation (LightEngine)
    this.state = 'loading';
    this.version = 0;
    this.meshedVersion = -1;
    this.meshing = false;
    this.modified = false; // modifié par le joueur -> doit être sauvegardé
    this.solidMesh = null;
    this.waterMesh = null;
    this.group = new THREE.Group();
    this.group.position.set(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE);
    this.group.matrixAutoUpdate = false;
    this.group.updateMatrix();
  }

  get ready() {
    return this.state === 'ready';
  }

  get needsMesh() {
    return this.ready && !this.meshing && this.meshedVersion !== this.version;
  }

  setData(data, light) {
    const size = CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT;
    if (data.length !== size || light.length !== size) throw new Error('Taille de chunk invalide');
    this.data = data;
    this.light = light;
    this.state = 'ready';
    this.version++;
  }

  getLocal(x, y, z) {
    if (y < MIN_Y || y > MAX_Y) return 0;
    return this.data[blockIndex(x, y, z)];
  }

  setLocal(x, y, z, id) {
    this.data[blockIndex(x, y, z)] = id;
    this.version++;
    this.modified = true;
  }

  applyMesh(mesh, materials) {
    this.disposeMeshes();
    this.falls = mesh.falls ?? null; // pieds des chutes d'eau et de lave (render/waterfalls.js)
    this.vents = mesh.vents ?? null; // colonnes de bulles du sable des âmes (render/bubbleColumns.js)
    this.solidMesh = makeMesh(mesh.solid, materials.solid);
    this.waterMesh = makeMesh(mesh.water, materials.water);
    if (this.solidMesh) {
      this.solidMesh.castShadow = true;
      this.solidMesh.receiveShadow = true;
      this.group.add(this.solidMesh);
    }
    if (this.waterMesh) this.group.add(this.waterMesh);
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
    this.group.removeFromParent();
  }
}

function makeMesh(buf, material) {
  if (buf.idx.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(buf.nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(buf.col, 3));
  geo.setAttribute('blockInfo', new THREE.BufferAttribute(buf.info, 3));
  geo.setAttribute('lightLevels', new THREE.BufferAttribute(buf.lit, 2));
  geo.setIndex(new THREE.BufferAttribute(buf.idx, 1));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}
