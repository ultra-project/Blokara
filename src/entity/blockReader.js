// Lecture rapide des blocs pour les entités : la physique et l'A* lisent des milliers de blocs par tick,
// on évite donc les clés texte de World.getBlock en gardant le dernier chunk consulté.
import { BLOCK, BLOCK_DEFS, BLOCK_COUNT } from '../world/blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, MIN_Y, MAX_Y } from '../world/constants.js';
import { collisionBoxes, FULL } from '../world/behaviors.js';

export const SOLID = new Uint8Array(BLOCK_COUNT);
export const LIQUID = new Uint8Array(BLOCK_COUNT);
export const OPAQUE = new Uint8Array(BLOCK_COUNT); // arrête la lumière du ciel
export const IS_LAVA = new Uint8Array(BLOCK_COUNT); // tous les états de la lave (niveaux d'écoulement)
export const IS_WATER = new Uint8Array(BLOCK_COUNT);
// Eau, ou bloc baigné d'eau (algues, varech, coraux, gorgones) : un poisson y nage, il ne s'y asphyxie pas.
export const WET = new Uint8Array(BLOCK_COUNT);
for (const d of BLOCK_DEFS) {
  IS_LAVA[d.num] = d.key === 'lave' ? 1 : 0;
  IS_WATER[d.num] = d.liquid && d.key !== 'lave' ? 1 : 0;
  SOLID[d.num] = d.solid ? 1 : 0;
  LIQUID[d.num] = d.liquid ? 1 : 0;
  WET[d.num] = d.liquid || d.waterlogged ? 1 : 0;
  OPAQUE[d.num] = d.lightOpacity >= 15 ? 1 : 0;
}

/**
 * Hauteur du haut de la collision d'un bloc, d'après ses boîtes exactes (src/world/behaviors.js) :
 * 0 = on le traverse, 0,5 = dalle basse, 1 = cube, 1,5 = barrière.
 */
export function blockTop(num) {
  if (!SOLID[num]) return 0;
  const boxes = collisionBoxes(num);
  if (boxes === FULL) return 1;
  let top = 0;
  for (let i = 0; i < boxes.length; i++) if (boxes[i][4] > top) top = boxes[i][4];
  return top;
}

/** Le bloc porte-t-il une créature debout sur sa face supérieure (cube, dalle haute, chemin…) ? */
export function supports(num) {
  if (!SOLID[num]) return false;
  const top = blockTop(num);
  return top >= 0.9 && top <= 1;
}

export const LAVA = BLOCK.LAVE;
export const WATER = BLOCK.EAU;

const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class BlockReader {
  /** @param world World du jeu, ou tout objet avec getBlock(x, y, z) (tests). */
  constructor(world) {
    this.world = world;
    this.fast = world.chunks instanceof Map;
    this.lookup = (x, y, z) => this.get(x, y, z); // même lecture, en fonction libre
    this.reset();
  }

  /** À appeler à chaque tick : un chunk a pu être déchargé entre-temps. */
  reset() {
    this._cx = NaN;
    this._cz = NaN;
    this._data = null;
  }

  _load(cx, cz) {
    this._cx = cx;
    this._cz = cz;
    const chunk = this.world.chunks.get(cx + ',' + cz);
    this._data = chunk && chunk.ready ? chunk.data : null;
    return this._data;
  }

  /** Bloc aux coordonnées entières (x, y, z). Air hors du monde ou dans un chunk absent. */
  get(x, y, z) {
    if (y < MIN_Y || y > MAX_Y) return 0;
    if (!this.fast) return this.world.getBlock(x, y, z);
    const cx = x >> 4, cz = z >> 4;
    const data = cx === this._cx && cz === this._cz ? this._data : this._load(cx, cz);
    if (!data) return 0;
    return data[((x - (cx << 4)) * S + (z - (cz << 4))) * H + (y - MIN_Y)];
  }

  solid(x, y, z) { return SOLID[this.get(x, y, z)] === 1; }
  /** Haut de la collision du bloc (0 à 1,5), voir blockTop. */
  top(x, y, z) { return blockTop(this.get(x, y, z)); }
  liquid(x, y, z) { return LIQUID[this.get(x, y, z)] === 1; }

  /** Le chunk contenant (x, z) a-t-il ses données ? */
  ready(x, z) {
    x = Math.floor(x); z = Math.floor(z);
    if (!this.fast) return this.world.isChunkReadyAt ? this.world.isChunkReadyAt(x, z) : true;
    const cx = x >> 4, cz = z >> 4;
    return (cx === this._cx && cz === this._cz ? this._data : this._load(cx, cz)) !== null;
  }

  /** Lumière des blocs (torches…) 0–15 ; 0 tant que le moteur de lumière n'existe pas. */
  blockLight(x, y, z) {
    const fn = this.world.getBlockLight;
    return fn ? fn.call(this.world, x, y, z) : 0;
  }

  /** Lumière du ciel 0–15 (sans tenir compte de l'heure). */
  skyLight(x, y, z) {
    const fn = this.world.getSkyLight;
    return fn ? fn.call(this.world, x, y, z) : this.fallbackSkyLight(x, y, z);
  }

  /** Vrai si rien n'arrête le soleil au-dessus de (x, y, z). */
  exposedToSky(x, y, z) {
    return this.skyLight(x, y, z) >= 15;
  }

  /**
   * Repli sans moteur de lumière : 15 à ciel ouvert, atténué sous les feuilles et l'eau, 0 sous un toit,
   * avec un dégradé de quelques blocs depuis les colonnes voisines à ciel ouvert (entrées de grotte).
   */
  fallbackSkyLight(x, y, z) {
    let best = this.columnSky(x, y, z);
    if (best >= 15) return 15;
    for (const [dx, dz] of DIRS4) {
      for (let d = 1; d <= 4; d++) {
        const nx = x + dx * d, nz = z + dz * d;
        if (OPAQUE[this.get(nx, y, nz)]) break;
        const l = this.columnSky(nx, y, nz) - d;
        if (l > best) best = l;
      }
    }
    return best;
  }

  columnSky(x, y, z) {
    let light = 15;
    for (let yy = y; yy <= MAX_Y; yy++) {
      const id = this.get(x, yy, z);
      if (id === 0) continue;
      if (OPAQUE[id]) return 0;
      if (SOLID[id] || LIQUID[id]) {
        light -= LIQUID[id] ? 2 : 1;
        if (light <= 0) return 0;
      }
    }
    return light;
  }
}
