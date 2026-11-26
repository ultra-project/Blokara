// Système de lumière (cahier des charges §2.3, §2.6) : lumière du ciel et lumière des blocs, 0–15,
// propagées par parcours en largeur (BFS) avec ajout ET retrait.
//
// ARCHITECTURE — tableaux persistants par chunk + BFS incrémental (plutôt qu'un recalcul complet
// sur un voisinage 3×3 dans le worker à chaque maillage) :
//  1. Chaque chunk possède un Uint8Array « light » : 4 bits de ciel (poids fort) + 4 bits de bloc
//     (poids faible) par cellule, même index que les blocs.
//  2. À la création d'un chunk, `computeChunkLight` calcule sa lumière ISOLÉE dans le Web Worker
//     (colonnes de ciel + BFS interne) : c'est le gros du travail, hors du fil principal.
//  3. Quand le chunk arrive sur le fil principal, `LightEngine.stitch` compare ses 4 bordures avec
//     les voisins déjà là et ne propage que les différences (surplombs, entrées de grottes, lave ou
//     torches près d'un bord) : quelques dixièmes de milliseconde en moyenne.
//  4. Poser/casser un bloc appelle `LightEngine.onBlockChanged` : retrait BFS de la lumière qui
//     dépendait de la cellule, puis re-propagation depuis les sources restantes. Le travail est
//     borné par la portée de la lumière (15 blocs), donc synchrone sans gêner la fluidité.
// Avantages : `getSkyLight` / `getBlockLight` répondent immédiatement et exactement ce qui est
// affiché (apparition des monstres, cultures…), chaque chunk n'est éclairé qu'une fois (pas 9),
// et une modification ne recalcule que la zone touchée.
//
// Règles : −1 par bloc traversé ; la lumière du ciel à 15 descend sans perte dans l'air ; feuilles
// et eau (opacité 1) lui font perdre 1 par bloc en descendant ; les blocs opaques arrêtent tout.
// Ce module ne dépend ni de Three.js ni du DOM : il tourne dans le worker, le fil principal et Node.
import { BLOCK_DEFS } from './blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y } from './constants.js';

const N = S * S * H;
const XSTEP = S * H; // décalage d'index pour ±1 en X
const ZSTEP = H;     // décalage d'index pour ±1 en Z

/** Opacité à la lumière : 0 = air/torche, 1 = feuilles/eau, 15 = opaque (lave comprise). */
export const OPACITY = new Uint8Array(256);
/** Lumière de bloc émise (0–15). */
export const EMISSION = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const d = BLOCK_DEFS[i];
  if (!d || d.num === 0) continue;
  EMISSION[i] = d.light ?? 0;
  if (d.model) OPACITY[i] = 0; // modèles non cubiques (torche) : laissent tout passer
  else if (d.layer === 'cutout' || d.layer === 'liquid') OPACITY[i] = 1;
  else OPACITY[i] = 15;
}

export const SKY_FULL = 0xf0; // octet d'une cellule à ciel ouvert, sans lumière de bloc

/**
 * Lumière d'un chunk isolé (sans ses voisins) : à appeler dans le worker après la génération.
 * @param {Uint8Array} data blocs du chunk
 * @param {Uint8Array} [light] tableau à remplir
 * @returns {Uint8Array} ciel << 4 | bloc
 */
export function computeChunkLight(data, light = new Uint8Array(N)) {
  light.fill(0);
  // 1. Colonnes de ciel : 15 du haut du monde jusqu'au premier bloc non transparent.
  const tops = new Int16Array(S * S); // index Y de la cellule à 15 la plus basse (H si aucune)
  for (let col = 0; col < S * S; col++) {
    const base = col * H;
    let yi = H - 1;
    while (yi >= 0 && OPACITY[data[base + yi]] === 0) light[base + yi--] = SKY_FULL;
    tops[col] = yi + 1;
  }
  // 2. Graines du ciel : seules les cellules à 15 voisines d'une colonne moins éclairée (ou au pied
  //    de leur colonne) peuvent propager quelque chose ; inutile d'enfiler tout le ciel.
  const queue = [];
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const col = lx * S + lz;
      const top = tops[col];
      if (top >= H) continue;
      let high = top + 1;
      if (lx > 0 && tops[col - S] > high) high = tops[col - S];
      if (lx < S - 1 && tops[col + S] > high) high = tops[col + S];
      if (lz > 0 && tops[col - 1] > high) high = tops[col - 1];
      if (lz < S - 1 && tops[col + 1] > high) high = tops[col + 1];
      if (high > H) high = H;
      for (let yi = top; yi < high; yi++) queue.push(col * H + yi);
    }
  }
  floodLocal(data, light, queue, 4);
  // 3. Sources de lumière de bloc (lave, torches).
  queue.length = 0;
  for (let i = 0; i < N; i++) {
    const e = EMISSION[data[i]];
    if (e > 0) {
      light[i] |= e;
      queue.push(i);
    }
  }
  floodLocal(data, light, queue, 0);
  return light;
}

/** BFS d'ajout limité à un chunk. `shift` = 4 pour le ciel, 0 pour les blocs. */
function floodLocal(data, light, queue, shift) {
  const sky = shift === 4;
  const keep = sky ? 0x0f : 0xf0;
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head];
    const v = (light[i] >> shift) & 15;
    if (v <= 1) continue;
    const yi = i % H;
    const col = (i - yi) / H;
    const lx = col >> 4, lz = col & 15;
    for (let d = 0; d < 6; d++) {
      let n;
      if (d === 0) { if (yi === 0) continue; n = i - 1; }
      else if (d === 1) { if (yi === H - 1) continue; n = i + 1; }
      else if (d === 2) { if (lx === 0) continue; n = i - XSTEP; }
      else if (d === 3) { if (lx === S - 1) continue; n = i + XSTEP; }
      else if (d === 4) { if (lz === 0) continue; n = i - ZSTEP; }
      else { if (lz === S - 1) continue; n = i + ZSTEP; }
      const o = OPACITY[data[n]];
      if (o >= 15) continue;
      const nv = sky && d === 0 && v === 15 && o === 0 ? 15 : v - 1;
      const ln = light[n];
      if (nv > ((ln >> shift) & 15)) {
        light[n] = (ln & keep) | (nv << shift);
        queue.push(n);
      }
    }
  }
}

// Bits de `chunk.lightEdges` : colonnes de bord touchées (les voisins doivent être remaillés).
export const EDGE_XM = 1, EDGE_XP = 2, EDGE_ZM = 4, EDGE_ZP = 8;
const TOUCHED = 16;

const DX = [0, 0, -1, 1, 0, 0];
const DY = [-1, 1, 0, 0, 0, 0];
const DZ = [0, 0, 0, 0, -1, 1];

/**
 * Propagation de la lumière entre chunks chargés, en coordonnées monde (fil principal).
 * `getChunk(cx, cz)` doit rendre un objet { data, light } (tous deux Uint8Array) ou rien si le
 * chunk n'est pas disponible : la lumière s'arrête alors à la frontière et sera raccordée par
 * `stitch` à l'arrivée du chunk.
 * Les chunks dont la lumière a changé sont ajoutés à `dirty` ; leur champ `lightEdges` indique
 * quels bords ont été touchés. L'appelant vide `dirty` et remet `lightEdges` à 0.
 */
export class LightEngine {
  constructor(getChunk) {
    this.getChunk = getChunk;
    this.dirty = new Set();
    this._chunk = null;
    this._cx = 0;
    this._cz = 0;
    this._has = false;
    this._add = [];    // x, y, z
    this._remove = []; // x, y, z, niveau retiré
  }

  /** Chunk contenant la colonne (x, z), avec un cache d'une entrée (les BFS sont très locaux). */
  _at(x, z) {
    const cx = x >> 4, cz = z >> 4;
    if (this._has && cx === this._cx && cz === this._cz) return this._chunk;
    const c = this.getChunk(cx, cz);
    this._chunk = c && c.light && c.data ? c : null;
    this._cx = cx;
    this._cz = cz;
    this._has = true;
    return this._chunk;
  }

  /** À appeler quand l'ensemble des chunks change (chargement, déchargement). */
  invalidateCache() {
    this._has = false;
    this._chunk = null;
  }

  _touch(chunk, lx, lz) {
    let e = chunk.lightEdges | 0;
    if (!(e & TOUCHED)) this.dirty.add(chunk);
    e |= TOUCHED;
    if (lx === 0) e |= EDGE_XM; else if (lx === S - 1) e |= EDGE_XP;
    if (lz === 0) e |= EDGE_ZM; else if (lz === S - 1) e |= EDGE_ZP;
    chunk.lightEdges = e;
  }

  _raw(x, y, z) {
    const c = this._at(x, z);
    return c ? c.light[((x & 15) * S + (z & 15)) * H + (y - MIN_Y)] : -1;
  }

  /**
   * Lumière du ciel (0–15) en coordonnées monde entières. Au-dessus du monde : 15 ; sous le
   * monde : 0. Chunk non chargé (ou pas encore éclairé) : 15, faute de mieux — on ne sait pas où
   * est le sol ; l'appelant qui a besoin d'une valeur sûre doit tester `isChunkReadyAt` avant.
   */
  getSkyLight(x, y, z) {
    if (y > MAX_Y) return 15;
    if (y < MIN_Y) return 0;
    const v = this._raw(x, y, z);
    return v < 0 ? 15 : v >> 4;
  }

  /** Lumière de bloc (0–15) en coordonnées monde entières ; 0 hors du monde ou chunk non chargé. */
  getBlockLight(x, y, z) {
    if (y > MAX_Y || y < MIN_Y) return 0;
    const v = this._raw(x, y, z);
    return v < 0 ? 0 : v & 15;
  }

  /** BFS d'ajout depuis les cellules de `this._add`. */
  _flood(shift) {
    const q = this._add;
    const sky = shift === 4;
    const keep = sky ? 0x0f : 0xf0;
    for (let head = 0; head < q.length; head += 3) {
      const x = q[head], y = q[head + 1], z = q[head + 2];
      const c = this._at(x, z);
      if (!c) continue;
      const v = (c.light[((x & 15) * S + (z & 15)) * H + (y - MIN_Y)] >> shift) & 15;
      if (v <= 1) continue;
      for (let d = 0; d < 6; d++) {
        const ny = y + DY[d];
        if (ny < MIN_Y || ny > MAX_Y) continue;
        const nx = x + DX[d], nz = z + DZ[d];
        const nc = this._at(nx, nz);
        if (!nc) continue;
        const lx = nx & 15, lz = nz & 15;
        const ni = (lx * S + lz) * H + (ny - MIN_Y);
        const o = OPACITY[nc.data[ni]];
        if (o >= 15) continue;
        const nv = sky && d === 0 && v === 15 && o === 0 ? 15 : v - 1;
        const ln = nc.light[ni];
        if (nv > ((ln >> shift) & 15)) {
          nc.light[ni] = (ln & keep) | (nv << shift);
          this._touch(nc, lx, lz);
          q.push(nx, ny, nz);
        }
      }
    }
    q.length = 0;
  }

  /**
   * BFS de retrait : éteint tout ce qui dépendait des cellules de `this._remove` et met dans
   * `this._add` les sources restantes (cellules au moins aussi lumineuses, émetteurs) d'où
   * repartira la propagation.
   */
  _unflood(shift) {
    const q = this._remove;
    const add = this._add;
    const sky = shift === 4;
    const keep = sky ? 0x0f : 0xf0;
    for (let head = 0; head < q.length; head += 4) {
      const x = q[head], y = q[head + 1], z = q[head + 2], level = q[head + 3];
      for (let d = 0; d < 6; d++) {
        const ny = y + DY[d];
        if (ny < MIN_Y || ny > MAX_Y) continue;
        const nx = x + DX[d], nz = z + DZ[d];
        const nc = this._at(nx, nz);
        if (!nc) continue;
        const lx = nx & 15, lz = nz & 15;
        const ni = (lx * S + lz) * H + (ny - MIN_Y);
        const ln = nc.light[ni];
        const cur = (ln >> shift) & 15;
        if (cur === 0) continue;
        // Une cellule plus sombre dépendait (peut-être) de nous ; un 15 de ciel juste en dessous
        // d'un 15 retiré en dépendait forcément (descente sans perte).
        if (cur < level || (sky && d === 0 && level === 15)) {
          const e = sky ? 0 : EMISSION[nc.data[ni]];
          nc.light[ni] = (ln & keep) | (e << shift);
          this._touch(nc, lx, lz);
          q.push(nx, ny, nz, cur);
          if (e > 0) add.push(nx, ny, nz); // un émetteur garde sa propre lumière
        } else {
          add.push(nx, ny, nz);
        }
      }
    }
    q.length = 0;
  }

  /**
   * Met à jour la lumière après le remplacement du bloc en (x, y, z) par `id` (les données du
   * chunk doivent déjà contenir `id`). Sans effet si le chunk n'est pas disponible.
   */
  onBlockChanged(x, y, z, id) {
    if (y < MIN_Y || y > MAX_Y) return;
    const c = this._at(x, z);
    if (!c) return;
    const lx = x & 15, lz = z & 15;
    const i = (lx * S + lz) * H + (y - MIN_Y);
    const old = c.light[i];
    const opacity = OPACITY[id];
    const emission = EMISSION[id];
    this._touch(c, lx, lz);

    for (const shift of [0, 4]) {
      const sky = shift === 4;
      const before = (old >> shift) & 15;
      // Ce que vaut la cellule par elle-même : son émission, ou 15 de ciel tout en haut du monde.
      const own = sky ? (y === MAX_Y && opacity === 0 ? 15 : 0) : emission;
      c.light[i] = (c.light[i] & (sky ? 0x0f : 0xf0)) | (own << shift);
      if (before > 0) {
        this._remove.push(x, y, z, before);
        this._unflood(shift);
      }
      // La cellule (si elle émet) et ses 6 voisines relancent la propagation : c'est ce qui fait
      // entrer la lumière dans un trou qu'on vient d'ouvrir.
      this._add.push(x, y, z);
      for (let d = 0; d < 6; d++) this._add.push(x + DX[d], y + DY[d], z + DZ[d]);
      this._flood(shift);
    }
  }

  /**
   * Raccorde la lumière du chunk (cx, cz), calculée isolément, à celle des voisins indiqués
   * (liste de [dx, dz] parmi les 4 côtés) : la lumière passe dans les deux sens.
   */
  stitch(cx, cz, sides = [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    this.invalidateCache();
    const a = this._at(cx * S, cz * S);
    if (!a) return;
    for (const shift of [4, 0]) {
      const add = this._add;
      for (const [dx, dz] of sides) {
        const b = this._at((cx + dx) * S, (cz + dz) * S);
        if (!b) continue;
        for (let t = 0; t < S; t++) {
          // Cellules face à face de part et d'autre de la frontière.
          const alx = dx === 0 ? t : dx < 0 ? 0 : S - 1, alz = dz === 0 ? t : dz < 0 ? 0 : S - 1;
          const blx = dx === 0 ? t : dx < 0 ? S - 1 : 0, blz = dz === 0 ? t : dz < 0 ? S - 1 : 0;
          const ai = (alx * S + alz) * H, bi = (blx * S + blz) * H;
          const ax = cx * S + alx, az = cz * S + alz;
          const al = a.light, bl = b.light;
          for (let yi = 0; yi < H; yi++) {
            const la = (al[ai + yi] >> shift) & 15, lb = (bl[bi + yi] >> shift) & 15;
            if (la === lb) continue;
            if (la > lb + 1) { if (OPACITY[b.data[bi + yi]] < 15) add.push(ax, yi + MIN_Y, az); }
            else if (lb > la + 1 && OPACITY[a.data[ai + yi]] < 15) add.push(ax + dx, yi + MIN_Y, az + dz);
          }
        }
      }
      this._flood(shift);
    }
  }
}
