// Construction du maillage d'un chunk (exécuté dans un Web Worker).
// Entrée : volume "rembourré" de 18×18 colonnes (le chunk + 1 colonne de chaque voisin),
// pour le culling des faces en bordure, l'occlusion ambiante et la lumière douce par sommet.
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT } from './blocks.js';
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
const TRANSPARENT = new Uint8Array(BLOCK_COUNT);
const OCCLUDES = new Uint8Array(BLOCK_COUNT);
for (let i = 0; i < BLOCK_COUNT; i++) {
  const d = BLOCK_DEFS[i];
  TRANSPARENT[i] = d.transparent ? 1 : 0;
  OCCLUDES[i] = d.fullCube && d.layer === 'opaque' ? 1 : 0;
}

function makeBuffer() {
  return { pos: [], nor: [], col: [], info: [], lit: [], idx: [] };
}

// Type de face envoyé au shader : 0 dessus, 1 dessous, 2 côté, 3 flamme (émissive).
const FACE_FLAME = 3;

/**
 * @param {Uint8Array} padded volume PAD×PAD×H des blocs
 * @param {number} cx, cz coordonnées du chunk (pour la teinte par colonne)
 * @param {Uint8Array} [paddedLight] volume PAD×PAD×H de lumière (ciel << 4 | bloc, voir light.js) ;
 *   absent = plein ciel partout
 * @returns {{solid, water}} tableaux typés prêts pour BufferGeometry (coordonnées locales au chunk, Y monde)
 */
export function buildChunkMesh(padded, cx, cz, paddedLight = null) {
  const solid = makeBuffer();
  const water = makeBuffer();
  const ox = cx * S, oz = cz * S;
  const at = (x, y, z) => (y < MIN_Y || y >= MIN_Y + H ? BLOCK.AIR : padded[paddedIndex(x, y, z)]);
  // Lumière d'une cellule (octet ciel|bloc) ; plein ciel au-dessus du monde, noir en dessous.
  const lightAt = (x, y, z) => {
    if (y >= MIN_Y + H) return 0xf0;
    if (y < MIN_Y) return 0;
    return paddedLight ? paddedLight[paddedIndex(x, y, z)] : 0xf0;
  };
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
        if (def.model === 'torch') {
          pushTorch(solid, def, x, y, z, paddedLight ? paddedLight[column + yi] : 0xf0);
          continue;
        }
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
          // Lumière de la cellule devant la face : c'est elle qui éclaire la face.
          const front = lightAt(bx, by, bz);

          for (let ci = 0; ci < 4; ci++) {
            const c = face.corners[ci];
            const tx = dx !== 0 ? 0 : (c[0] ? 1 : -1);
            const ty = dy !== 0 ? 0 : (c[1] ? 1 : -1);
            const tz = dz !== 0 ? 0 : (c[2] ? 1 : -1);
            // Les trois autres cellules qui touchent ce sommet dans le plan devant la face.
            let x1, y1, z1, x2, y2, z2;
            if (dx !== 0) { x1 = bx; y1 = by + ty; z1 = bz; x2 = bx; y2 = by; z2 = bz + tz; }
            else if (dy !== 0) { x1 = bx + tx; y1 = by; z1 = bz; x2 = bx; y2 = by; z2 = bz + tz; }
            else { x1 = bx + tx; y1 = by; z1 = bz; x2 = bx; y2 = by + ty; z2 = bz; }
            const s1 = OCCLUDES[at(x1, y1, z1)] === 1;
            const s2 = OCCLUDES[at(x2, y2, z2)] === 1;
            const corner = OCCLUDES[at(bx + tx, by + ty, bz + tz)] === 1;
            const level = def.liquid ? 3 : s1 && s2 ? 0 : 3 - ((s1 ? 1 : 0) + (s2 ? 1 : 0) + (corner ? 1 : 0));
            // Lumière douce : moyenne des 4 cellules autour du sommet. Une cellule opaque (ou cachée
            // derrière deux cellules opaques) ne contient pas de lumière : elle prend la valeur de face,
            // l'assombrissement des coins restant le rôle de l'occlusion ambiante.
            const l1 = s1 ? front : lightAt(x1, y1, z1);
            const l2 = s2 ? front : lightAt(x2, y2, z2);
            const l3 = corner || (s1 && s2) ? front : lightAt(bx + tx, by + ty, bz + tz);
            const sky = ((front >> 4) + (l1 >> 4) + (l2 >> 4) + (l3 >> 4)) / 60;
            const blk = ((front & 15) + (l1 & 15) + (l2 & 15) + (l3 & 15)) / 60;
            ao[ci] = AO_LEVELS[level] * (0.25 + Math.max(sky, blk));
            target.pos.push(x + c[0], y + c[1] + yOff, z + c[2]);
            target.nor.push(dx, dy, dz);
            target.col.push(base[0], base[1], base[2]);
            target.info.push(def.patternId, face.type, face.shade * tint * AO_LEVELS[level]);
            target.lit.push(sky, blk);
          }
          // Diagonale orientée selon la luminosité (AO × lumière) pour éviter les artefacts d'interpolation.
          if (ao[0] + ao[2] > ao[1] + ao[3]) target.idx.push(start + 1, start + 2, start + 3, start + 1, start + 3, start);
          else target.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
        }
      }
    }
  }
  return { solid: toTyped(solid), water: toTyped(water) };
}

// Torche : bâton de 2/16 de large et 10/16 de haut, centré, dont les 2/16 du haut sont la flamme.
const T_MIN = 7 / 16, T_MAX = 9 / 16, T_STICK = 8 / 16, T_TOP = 10 / 16;

function pushTorch(target, def, x, y, z, light) {
  const sky = (light >> 4) / 15, blk = (light & 15) / 15;
  const box = (y0, y1, color, type, withTop) => {
    for (let f = 0; f < 6; f++) {
      const face = FACES[f];
      if (f === 1 || (f === 0 && !withTop)) continue; // jamais de dessous, dessus seulement pour la flamme
      const start = target.pos.length / 3;
      for (const c of face.corners) {
        target.pos.push(x + (c[0] ? T_MAX : T_MIN), y + (c[1] ? y1 : y0), z + (c[2] ? T_MAX : T_MIN));
        target.nor.push(face.dir[0], face.dir[1], face.dir[2]);
        target.col.push(color[0], color[1], color[2]);
        target.info.push(def.patternId, type, type === FACE_FLAME ? 1 : face.shade);
        target.lit.push(sky, blk);
      }
      target.idx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  };
  box(0, T_STICK, def.side, 2, false);
  box(T_STICK, T_TOP, def.top, FACE_FLAME, true);
}

function toTyped(b) {
  return {
    pos: new Float32Array(b.pos),
    nor: new Float32Array(b.nor), // Int8 normalisé mal interprété par certains pilotes : on reste en flottants
    col: new Float32Array(b.col),
    info: new Float32Array(b.info),
    lit: new Float32Array(b.lit), // (ciel, bloc) du sommet, 0..1
    idx: new Uint32Array(b.idx),
  };
}

export function transferList(mesh) {
  const out = [];
  for (const part of [mesh.solid, mesh.water]) for (const k in part) out.push(part[k].buffer);
  return out;
}
