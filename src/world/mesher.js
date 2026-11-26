// Construction du maillage d'un chunk (exécuté dans un Web Worker).
// Entrée : volume "rembourré" de 18×18 colonnes (le chunk + 1 colonne de chaque voisin),
// pour le culling des faces en bordure et l'occlusion ambiante.
import { BLOCK, BLOCK_DEFS } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y } from './constants.js';
import { hash2D } from './noise.js';

export const PAD = S + 2;

export function paddedIndex(x, y, z) {
  // x, z dans -1..16 ; y en coordonnées monde
  return ((x + 1) * PAD + (z + 1)) * H + (y - MIN_Y);
}

// Les 6 faces : direction, 4 sommets (CCW vu de l'extérieur), ombrage directionnel.
const FACES = [
  { dir: [0, 1, 0], shade: 1.0, corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], which: 'top', type: 0 },
  { dir: [0, -1, 0], shade: 0.55, corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], which: 'bottom', type: 1 },
  { dir: [1, 0, 0], shade: 0.8, corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], which: 'side', type: 2 },
  { dir: [-1, 0, 0], shade: 0.75, corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], which: 'side', type: 2 },
  { dir: [0, 0, 1], shade: 0.85, corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], which: 'side', type: 2 },
  { dir: [0, 0, -1], shade: 0.7, corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], which: 'side', type: 2 },
];
const AO_LEVELS = [0.42, 0.62, 0.82, 1.0];

// Tables précalculées pour la boucle chaude.
const TRANSPARENT = new Uint8Array(256);
const OCCLUDES = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const d = BLOCK_DEFS[i];
  TRANSPARENT[i] = d ? (d.transparent ? 1 : 0) : 1;
  OCCLUDES[i] = d && d.layer === 'opaque' ? 1 : 0;
}

function makeBuffer() {
  return { pos: [], nor: [], col: [], info: [], idx: [] };
}

/**
 * @param {Uint8Array} padded volume PAD×PAD×H
 * @param {number} cx, cz coordonnées du chunk (pour la teinte par colonne)
 * @returns {{solid, water}} tableaux typés prêts pour BufferGeometry (coordonnées locales au chunk, Y monde)
 */
export function buildChunkMesh(padded, cx, cz) {
  const solid = makeBuffer();
  const water = makeBuffer();
  const ox = cx * S, oz = cz * S;
  const at = (x, y, z) => (y < MIN_Y || y >= MIN_Y + H ? BLOCK.AIR : padded[paddedIndex(x, y, z)]);
  const occ = (x, y, z) => OCCLUDES[at(x, y, z)] === 1;
  const ao = [0, 0, 0, 0];

  for (let x = 0; x < S; x++) {
    for (let z = 0; z < S; z++) {
      const column = paddedIndex(x, MIN_Y, z);
      const tint = 0.94 + hash2D(ox + x, oz + z, 7) * 0.12;
      for (let yi = 0; yi < H; yi++) {
        const id = padded[column + yi];
        if (id === 0) continue;
        const y = yi + MIN_Y;
        const def = BLOCK_DEFS[id];
        const isWater = def.layer === 'liquid';
        const target = isWater ? water : solid;

        for (let f = 0; f < 6; f++) {
          const face = FACES[f];
          const dx = face.dir[0], dy = face.dir[1], dz = face.dir[2];
          const neighbor = at(x + dx, y + dy, z + dz);
          if (!TRANSPARENT[neighbor] || neighbor === id) continue;
          if (isWater && face.type !== 0 && neighbor !== BLOCK.AIR) continue;

          const base = def[face.which];
          const start = target.pos.length / 3;
          const yOff = isWater && face.type === 0 ? -0.12 : 0;
          const bx = x + dx, by = y + dy, bz = z + dz;

          for (let ci = 0; ci < 4; ci++) {
            const c = face.corners[ci];
            let level = 3;
            if (!def.liquid) {
              const tx = dx !== 0 ? 0 : (c[0] ? 1 : -1);
              const ty = dy !== 0 ? 0 : (c[1] ? 1 : -1);
              const tz = dz !== 0 ? 0 : (c[2] ? 1 : -1);
              let s1, s2;
              if (dx !== 0) { s1 = occ(bx, by + ty, bz); s2 = occ(bx, by, bz + tz); }
              else if (dy !== 0) { s1 = occ(bx + tx, by, bz); s2 = occ(bx, by, bz + tz); }
              else { s1 = occ(bx + tx, by, bz); s2 = occ(bx, by + ty, bz); }
              const corner = occ(bx + tx, by + ty, bz + tz);
              level = s1 && s2 ? 0 : 3 - ((s1 ? 1 : 0) + (s2 ? 1 : 0) + (corner ? 1 : 0));
            }
            ao[ci] = level;
            target.pos.push(x + c[0], y + c[1] + yOff, z + c[2]);
            target.nor.push(dx, dy, dz);
            target.col.push(base[0], base[1], base[2]);
            target.info.push(def.patternId, face.type, face.shade * tint * AO_LEVELS[level]);
          }
          // Diagonale orientée selon l'AO pour éviter les artefacts d'interpolation.
          if (ao[0] + ao[2] > ao[1] + ao[3]) target.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
          else target.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
        }
      }
    }
  }
  return { solid: toTyped(solid), water: toTyped(water) };
}

function toTyped(b) {
  return {
    pos: new Float32Array(b.pos),
    nor: new Float32Array(b.nor), // Int8 normalisé mal interprété par certains pilotes : on reste en flottants
    col: new Float32Array(b.col),
    info: new Float32Array(b.info),
    idx: new Uint32Array(b.idx),
  };
}

export function transferList(mesh) {
  const out = [];
  for (const part of [mesh.solid, mesh.water]) for (const k in part) out.push(part[k].buffer);
  return out;
}
