// Pousses d'arbres (cahier des charges §2.6, ticks aléatoires) : une pousse passe du stade 0 au
// stade 1, puis devient un arbre adulte. Les formes sont exactement celles de la génération du
// monde (src/world/features/trees.js), écrites ici via world.getBlock / world.setBlock.
//
// Règles (proches du jeu de référence) :
// - à chaque tick aléatoire, 1 chance sur 7 d'avancer, s'il y a assez de lumière (≥ 9) ;
// - acajou : un carré 2×2 de pousses donne un acajou géant, une pousse seule un acajou ;
// - chêne noir : ne pousse qu'en carré 2×2 ;
// - chêne : 1 fois sur 10 un grand chêne ;
// - l'arbre ne pousse que si la place au-dessus est libre.
import { registerRandomTick } from '../world/behaviors.js';
import { BLOCK, BLOCK_DEFS, stateOf, withState, sameBase } from '../world/blocks.js';
import { TREES, SOFT, growTree, worldIO } from '../world/features/trees.js';

const GROWTH_CHANCE = 1 / 7;
const MIN_LIGHT = 9;

const SAPLINGS = {
  chene: { single: (rng) => (rng() < 0.1 ? 'chene_grand' : 'chene') },
  epicea: { single: () => 'epicea' },
  bouleau: { single: () => 'bouleau' },
  acajou: { single: () => 'acajou', square: () => 'acajou_geant' },
  acacia: { single: () => 'acacia' },
  chene_noir: { square: () => 'chene_noir' },
  cerisier: { single: () => 'cerisier' },
  erable: { single: () => 'erable' },
  saule: { single: () => 'saule' },
  sylvelune: { single: () => 'sylvelune' },
  paletuvier: { single: () => 'paletuvier' },
  chene_pale: { square: () => 'chene_pale' },
  peuplier: { single: () => 'peuplier' },
};

/** Sols sur lesquels une pousse devient un arbre. */
const SOILS = new Set([BLOCK.BLOC_HERBE, BLOCK.TERRE, BLOCK.PODZOL, BLOCK.HERBE_SECHE, BLOCK.MYCELIUM,
  BLOCK.BOUE, BLOCK.TERRE_LABOUREE].filter((n) => n !== undefined));

function lightAt(world, x, y, z) {
  const sky = world.getSkyLight ? world.getSkyLight(x, y, z) : 15;
  const block = world.getBlockLight ? world.getBlockLight(x, y, z) : 0;
  return Math.max(sky ?? 15, block ?? 0);
}

/** Coin (x, z minimaux) d'un carré 2×2 de pousses identiques contenant (x, z), ou null. */
function findSquare(world, x, y, z, num) {
  for (const [ox, oz] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
    const ax = x + ox, az = z + oz;
    let ok = true;
    for (let dx = 0; dx < 2 && ok; dx++) {
      for (let dz = 0; dz < 2 && ok; dz++) ok = sameBase(world.getBlock(ax + dx, y, az + dz), num);
    }
    if (ok) return [ax, az];
  }
  return null;
}

/** La colonne au-dessus de chaque case du tronc est-elle libre sur `h` blocs ? */
function hasRoom(world, cells, y, h) {
  for (const [x, z] of cells) {
    for (let k = 1; k < h; k++) {
      const b = world.getBlock(x, y + k, z);
      if (b !== 0 && !SOFT[b]) return false;
    }
  }
  return true;
}

/**
 * Fait pousser la pousse en (x, y, z) en arbre, si possible. Exporté pour la poudre d'os.
 * Retourne true si un arbre a poussé.
 */
export function growSapling(world, x, y, z, rng = Math.random) {
  const num = world.getBlock(x, y, z);
  const key = BLOCK_DEFS[num]?.key ?? '';
  const def = SAPLINGS[key.replace(/^pousse_/, '')];
  if (!key.startsWith('pousse_') || !def) return false;
  let kind = null, cells = null, ox = x, oz = z;
  const sq = def.square ? findSquare(world, x, y, z, num) : null;
  if (sq) {
    kind = def.square(rng);
    [ox, oz] = sq;
    cells = [[ox, oz], [ox + 1, oz], [ox, oz + 1], [ox + 1, oz + 1]];
  } else if (def.single) {
    kind = def.single(rng);
    cells = [[x, z]];
  }
  if (!kind) return false;
  for (const [cx, cz] of cells) if (!SOILS.has(world.getBlock(cx, y - 1, cz))) return false;
  // Le tronc doit avoir au moins 6 blocs libres (ou sa hauteur s'il est plus petit).
  if (!hasRoom(world, cells, y, Math.min(TREES[kind].height, 6))) return false;
  for (const [cx, cz] of cells) {
    world.setBlock(cx, y, cz, 0);
    if (world.getBlock(cx, y - 1, cz) === BLOCK.BLOC_HERBE) world.setBlock(cx, y - 1, cz, BLOCK.TERRE);
  }
  growTree(kind, worldIO(world), ox, y, oz, Math.floor(rng() * 4294967296));
  return true;
}

for (const essence of Object.keys(SAPLINGS)) {
  registerRandomTick(`pousse_${essence}`, (ctx) => {
    const { world, x, y, z, num } = ctx;
    const rng = typeof ctx.rng === 'function' ? ctx.rng : Math.random;
    if (rng() >= GROWTH_CHANCE) return;
    if (lightAt(world, x, y + 1, z) < MIN_LIGHT) return;
    if ((stateOf(num).stage ?? 0) < 1) {
      world.setBlock(x, y, z, withState(num, { stage: 1 }));
      return;
    }
    growSapling(world, x, y, z, rng);
  });
}
