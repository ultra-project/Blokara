// Placement des arbres pendant la génération. Les arbres débordent sur les chunks voisins :
// les candidats sont tirés sur une grille monde (une case de 4×4 blocs = au plus un arbre), et
// chaque chunk parcourt aussi les cases de sa marge pour écrire les morceaux qui le touchent.
// La décision (essence, position, forme) est une fonction pure de la seed et de la case.
import { hash2D } from '../noise.js';
import { BLOCK } from '../blocks.js';
import { CHUNK_SIZE as S, MIN_Y, MAX_Y, SEA_LEVEL, blockIndex } from '../constants.js';
import { B } from './biomes.js';
import { TREES, MAX_TREE_RADIUS, growTree } from './trees.js';

const CELL = 4;

/** Par biome : probabilité d'un arbre par case de 4×4, puis essences et poids cumulés. */
const TABLE = [];
function table(biome, density, kinds) {
  let sum = 0;
  for (const k of kinds) sum += k[1];
  let acc = 0;
  TABLE[biome] = { density, kinds: kinds.map(([kind, wgt]) => [kind, (acc += wgt / sum)]) };
}
table(B.PLAINES, 0.05, [['chene', 4], ['chene_grand', 1], ['saule', 0.5], ['peuplier', 0.8]]);
table(B.RIVIERE, 0.06, [['saule', 1], ['peuplier', 0.5]]);
table(B.PLAINES_FLEURIES, 0.035, [['chene', 3], ['bouleau', 2]]);
table(B.FORET, 0.72, [['chene', 14], ['bouleau', 4], ['chene_grand', 1.5], ['erable', 3], ['peuplier', 2]]);
table(B.FORET_BOULEAUX, 0.7, [['bouleau', 19], ['chene', 1], ['erable', 2]]);
table(B.FORET_SOMBRE, 0.95, [['chene_noir', 16], ['chene', 2], ['bouleau', 0.6], ['champignon_rouge', 0.5], ['champignon_brun', 0.5], ['sylvelune', 0.9], ['chene_pale', 3]]);
table(B.BOSQUET_CERISIERS, 0.26, [['cerisier', 1]]);
table(B.TAIGA, 0.68, [['epicea', 30], ['sylvelune', 0.4]]);
table(B.TAIGA_ENNEIGEE, 0.75, [['epicea', 1]]);
table(B.JUNGLE, 0.92, [['acajou', 10], ['acajou_geant', 2.2], ['buisson', 8]]);
table(B.SAVANE, 0.11, [['acacia', 9], ['chene', 1]]);
table(B.MARAIS, 0.3, [['chene_marais', 3], ['saule', 2], ['paletuvier', 2.5]]);
table(B.CHAMPS_CHAMPIGNONS, 0.1, [['champignon_rouge', 1], ['champignon_brun', 1]]);
table(B.PRAIRIE_ALPINE, 0.025, [['epicea', 1]]);
table(B.MONTAGNES, 0.2, [['epicea', 1]]);

/** Sols où un arbre peut prendre racine. La neige n'en fait pas partie : aucun arbre sur la neige. */
function isSoil(block, kind) {
  if (kind === 'champignon_rouge' || kind === 'champignon_brun') {
    return block === BLOCK.MYCELIUM || block === BLOCK.PODZOL || block === BLOCK.BLOC_HERBE;
  }
  return block === BLOCK.BLOC_HERBE || block === BLOCK.PODZOL || block === BLOCK.HERBE_SECHE
    || ((kind === 'chene_marais' || kind === 'saule' || kind === 'paletuvier') && (block === BLOCK.BOUE || block === BLOCK.ARGILE));
}

/**
 * Arbre de la case de grille (gx, gz), ou null. Fonction pure : { kind, x, y, z, seed }.
 * `col` : colonne déjà échantillonnée ({ h, b, t }) si l'appelant la connaît, sinon elle est calculée.
 */
export function treeAt(gen, gx, gz, col) {
  const seed = gen.seed;
  const x = gx * CELL + Math.floor(hash2D(gx, gz, seed + 501) * CELL);
  const z = gz * CELL + Math.floor(hash2D(gx, gz, seed + 502) * CELL);
  const o = col ? col(x, z) : gen.sample(x, z, SCRATCH);
  const entry = TABLE[o.b];
  if (!entry) return null;
  const roll = hash2D(gx, gz, seed + 500);
  if (roll >= entry.density) return null;
  const h = o.h, biome = o.b, t = o.t;
  // Clairières : la densité varie doucement à l'intérieur d'un même biome.
  if (entry.density > 0.2 && entry.density < 0.9) {
    const n = gen.surface.noise2D(x * 0.012 + 77, z * 0.012 - 33);
    if (roll >= entry.density * (0.55 + 0.6 * (n + 1) / 2)) return null;
  }
  const pick = hash2D(gx, gz, seed + 503);
  let kind = entry.kinds[entry.kinds.length - 1][0];
  for (const [k, acc] of entry.kinds) if (pick < acc) { kind = k; break; }
  if (h > MAX_Y - 40) return null;
  if (kind === 'chene_marais' || kind === 'saule' || kind === 'paletuvier' ? h < SEA_LEVEL - 1 : h <= SEA_LEVEL) return null;
  if (!isSoil(gen.surfaceBlock(biome, x, z, h), kind)) return null;
  // Pas d'arbre au-dessus d'une bouche de grotte ni dans une structure.
  if (h > SEA_LEVEL + 1 && gen.isCaveAt(x, h, z, 0)) return null;
  const def = TREES[kind];
  if (gen.structures.blocksTree(x, z, def.radius + 1)) return null;
  // Près de la limite des neiges : le feuillage ne doit pas surplomber un biome enneigé nu.
  if (t < -0.4 || h > 136) {
    const r = def.radius + 1;
    for (let k = 0; k < 8; k++) {
      const dx = k < 3 ? -r : k < 5 ? 0 : r;
      const dz = k === 0 || k === 3 || k === 5 ? -r : k === 1 || k === 6 ? 0 : r;
      const n = gen.sample(x + dx, z + dz, SCRATCH2);
      if (n.b === B.PLAINES_ENNEIGEES || n.b === B.PICS_ENNEIGES) return null;
    }
  }
  return { kind, x, y: h + 1, z, seed: Math.floor(hash2D(gx, gz, seed + 504) * 4294967296) };
}
const SCRATCH = {}, SCRATCH2 = {};

/** Écrit dans le chunk tous les arbres (les siens et ceux des voisins) qui le touchent. */
export function placeTrees(ctx) {
  const { gen, ox, oz, data, heights, biomes, temps } = ctx;
  const io = {
    get(x, y, z) {
      const lx = x - ox, lz = z - oz;
      if (lx < 0 || lx >= S || lz < 0 || lz >= S || y < MIN_Y || y > MAX_Y) return -1;
      return data[blockIndex(lx, y, lz)];
    },
    set(x, y, z, num) {
      const lx = x - ox, lz = z - oz;
      if (lx < 0 || lx >= S || lz < 0 || lz >= S || y < MIN_Y || y > MAX_Y) return;
      data[blockIndex(lx, y, lz)] = num;
    },
  };
  const local = {};
  const col = (x, z) => {
    const lx = x - ox, lz = z - oz;
    if (lx < 0 || lx >= S || lz < 0 || lz >= S) return gen.sample(x, z, SCRATCH);
    const i = lx * S + lz;
    local.h = heights[i]; local.b = biomes[i]; local.t = temps[i];
    return local;
  };
  const R = MAX_TREE_RADIUS + 1;
  const g0x = Math.floor((ox - R) / CELL), g1x = Math.floor((ox + S - 1 + R) / CELL);
  const g0z = Math.floor((oz - R) / CELL), g1z = Math.floor((oz + S - 1 + R) / CELL);
  for (let gx = g0x; gx <= g1x; gx++) {
    for (let gz = g0z; gz <= g1z; gz++) {
      const tree = treeAt(gen, gx, gz, col);
      if (!tree) continue;
      const r = TREES[tree.kind].radius;
      if (tree.x + r < ox || tree.x - r >= ox + S || tree.z + r < oz || tree.z - r >= oz + S) continue;
      // La terre remplace l'herbe sous le tronc (comme un arbre qui a poussé là).
      if (io.get(tree.x, tree.y - 1, tree.z) === BLOCK.BLOC_HERBE) io.set(tree.x, tree.y - 1, tree.z, BLOCK.TERRE);
      growTree(tree.kind, io, tree.x, tree.y, tree.z, tree.seed);
    }
  }
}
