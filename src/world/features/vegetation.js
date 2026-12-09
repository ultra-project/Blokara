// Petite végétation (1 ou 2 blocs de haut, toujours dans sa colonne : aucun débordement entre
// chunks) et décor des biomes de grotte. Tout est tiré d'un hachage de la position monde.
import { hash2D } from '../noise.js';
import { BLOCK, BLOCK_DEFS, withState } from '../blocks.js';
import { CHUNK_SIZE as S, CHUNK_HEIGHT as H, SEA_LEVEL, blockIndex } from '../constants.js';
import { B } from './biomes.js';

const upper = (num) => withState(num, { half: 'upper' });
const K = BLOCK;

// Par biome : [fleurs, fleurs en massif, fleurs hautes, herbe, fougère, grande herbe, champignons].
const VEG = [];
const FLOWERS = [];
const TALL_FLOWERS = [];
function veg(biome, probs, flowers = [], tall = []) {
  VEG[biome] = probs; FLOWERS[biome] = flowers; TALL_FLOWERS[biome] = tall;
}
veg(B.PLAINES, [0.008, 0.1, 0.003, 0.22, 0, 0.03, 0],
  [K.PISSENLIT, K.COQUELICOT, K.BLEUET, K.MARGUERITE, K.HOUSTONIE, K.TULIPE_ROUGE, K.TULIPE_ORANGE, K.LAVANDE, K.CHARDON, K.FLEURS_SAUVAGES, K.BUISSON], [K.TOURNESOL]);
veg(B.PLAINES_FLEURIES, [0.2, 0.26, 0.04, 0.2, 0, 0.03, 0],
  [K.TULIPE_ROUGE, K.TULIPE_ORANGE, K.TULIPE_BLANCHE, K.TULIPE_ROSE, K.ALLIUM, K.HOUSTONIE, K.MARGUERITE,
    K.BLEUET, K.PISSENLIT, K.COQUELICOT, K.LAVANDE, K.MYOSOTIS, K.IRIS], [K.LILAS, K.ROSIER, K.PIVOINE, K.TOURNESOL]);
veg(B.FORET, [0.01, 0.05, 0.01, 0.1, 0.02, 0.01, 0.003],
  [K.PISSENLIT, K.COQUELICOT, K.MUGUET, K.ALLIUM, K.MYOSOTIS, K.CAMPANULE, K.PETALES_ROSES, K.TAS_FEUILLES, K.BUISSON], [K.LILAS, K.ROSIER, K.PIVOINE]);
veg(B.FORET_BOULEAUX, [0.014, 0.06, 0.012, 0.12, 0.01, 0.02, 0.002],
  [K.MUGUET, K.PISSENLIT, K.MARGUERITE, K.ALLIUM, K.CAMPANULE, K.TAS_FEUILLES, K.FLEURS_SAUVAGES], [K.LILAS, K.PIVOINE]);
veg(B.FORET_SOMBRE, [0.008, 0, 0.004, 0.04, 0.02, 0, 0.03], [K.MUGUET, K.FLEUR_DE_LUNE, K.ROSE_NOIRE, K.OEIL_DE_NUIT_FERME, K.OEIL_DE_NUIT_OUVERT, K.TAS_FEUILLES], [K.ROSIER]);
veg(B.BOSQUET_CERISIERS, [0.05, 0.12, 0.01, 0.2, 0, 0.02, 0],
  [K.TULIPE_ROSE, K.HOUSTONIE, K.ALLIUM, K.TULIPE_BLANCHE, K.PETALES_ROSES], [K.PIVOINE, K.LILAS]);
veg(B.TAIGA, [0.004, 0.02, 0.01, 0.06, 0.16, 0, 0.012], [K.PISSENLIT, K.COQUELICOT, K.CAMPANULE, K.FLEUR_DE_LUNE], [K.GRANDE_FOUGERE]);
veg(B.TAIGA_ENNEIGEE, [0, 0, 0, 0.02, 0.1, 0, 0.006]);
veg(B.JUNGLE, [0.006, 0.03, 0.004, 0.22, 0.14, 0.06, 0.002], [K.COQUELICOT, K.ALLIUM, K.PISSENLIT, K.BUISSON], [K.ROSIER, K.GRANDE_FOUGERE, K.NEPENTHES]);
veg(B.SAVANE, [0.004, 0, 0, 0.28, 0, 0.12, 0], [K.PISSENLIT, K.CHARDON, K.FLAMMECHE]);
veg(B.MARAIS, [0.02, 0.05, 0.006, 0.18, 0.04, 0.04, 0.02], [K.ORCHIDEE_BLEUE, K.IRIS, K.MYOSOTIS, K.BUISSON_LUCIOLES], [K.NEPENTHES]);
veg(B.CHAMPS_CHAMPIGNONS, [0, 0, 0, 0, 0, 0, 0.06]);
veg(B.PRAIRIE_ALPINE, [0.05, 0.12, 0, 0.22, 0, 0.02, 0],
  [K.BLEUET, K.PISSENLIT, K.MARGUERITE, K.ALLIUM, K.HOUSTONIE, K.COQUELICOT, K.EDELWEISS, K.LAVANDE]);
veg(B.MONTAGNES, [0.016, 0, 0, 0.1, 0, 0, 0], [K.PISSENLIT, K.EDELWEISS]);

/** Probabilité d'un buisson de baies / d'une touffe de trèfle par colonne, selon le biome. */
const BERRY_BIOMES = { [B.TAIGA]: 0.012, [B.TAIGA_ENNEIGEE]: 0.006, [B.FORET]: 0.004, [B.FORET_BOULEAUX]: 0.004, [B.PRAIRIE_ALPINE]: 0.003 };
const CLOVER_BIOMES = { [B.PLAINES]: 0.08, [B.PLAINES_FLEURIES]: 0.1, [B.FORET]: 0.05, [B.BOSQUET_CERISIERS]: 0.08, [B.PRAIRIE_ALPINE]: 0.06 };

const GREEN_SOIL = new Uint8Array(BLOCK_DEFS.length);
for (const k of [K.BLOC_HERBE, K.PODZOL, K.HERBE_SECHE, K.TERRE, K.BOUE]) GREEN_SOIL[k] = 1;
const SEABED = new Uint8Array(BLOCK_DEFS.length);
for (const k of [K.SABLE, K.GRAVIER, K.ARGILE, K.BOUE, K.TERRE]) SEABED[k] = 1;

/** Coraux des récifs : [bloc, plante]. Les récifs poussent dans les océans plus chauds que CORAL_TEMP. */
const CORALS = ['tubulaire', 'cerveau', 'bulles', 'feu', 'corne'].map((c) => [K[`BLOC_CORAIL_${c.toUpperCase()}`], K[`CORAIL_${c.toUpperCase()}`]]);
const CORAL_TEMP = 0.2;
/** Gorgones, et coraux ou gorgones morts (quelques-uns, au bord des récifs). */
const FANS = ['tubulaire', 'cerveau', 'bulles', 'feu', 'corne'].map((c) => K[`GORGONE_${c.toUpperCase()}`]);
const DEAD_PLANTS = ['tubulaire', 'cerveau', 'bulles', 'feu', 'corne'].map((c, i) => (i % 2 ? K[`GORGONE_${c.toUpperCase()}_MORTE`] : K[`CORAIL_${c.toUpperCase()}_MORT`]));

/** Herbes, fleurs, cactus, canne à sucre, nénuphars, algues, varech, coraux, citrouilles et pastèques. */
export function placeVegetation(ctx) {
  const { gen, ox, oz, data, heights, biomes } = ctx;
  const seed = gen.seed;
  const heightAt = (lx, lz) => (lx >= 0 && lx < S && lz >= 0 && lz < S
    ? heights[lx * S + lz] : gen.getHeight(ox + lx, oz + lz));

  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const i = lx * S + lz;
      const h = heights[i], biome = biomes[i];
      const wx = ox + lx, wz = oz + lz;
      const gi = blockIndex(lx, h, lz);
      const ground = data[gi];
      const r = hash2D(wx, wz, seed + 700);

      // --- Sous l'eau ---------------------------------------------------------------------
      if (h < SEA_LEVEL) {
        if (!SEABED[ground] || data[gi + 1] !== K.EAU) continue;
        const depth = SEA_LEVEL - h;
        const swamp = biome === B.MARAIS;
        const surfaceI = gi + depth;
        if ((swamp ? r > 0.9 : biome === B.RIVIERE && r > 0.985) && data[surfaceI] === K.EAU && data[surfaceI + 1] === 0) {
          data[surfaceI + 1] = K.NENUPHAR;
        }
        // Récifs de corail : océans chauds peu profonds, par plaques.
        if (biome === B.OCEAN && depth >= 3 && depth <= 14 && ctx.temps[i] > CORAL_TEMP
          && gen.surface.noise2D(wx * 0.05 + 400, wz * 0.05 - 300) > 0.15) {
          const kind = Math.floor(hash2D(wx >> 2, wz >> 2, seed + 703) * CORALS.length);
          data[gi] = CORALS[kind][0];
          const pick = Math.floor(r * 1000) % CORALS.length;
          if (r < 0.3) data[gi + 1] = CORALS[pick][1];
          else if (r < 0.42) data[gi + 1] = FANS[pick];
          else if (r < 0.45) data[gi + 1] = DEAD_PLANTS[pick];
          else if (r < 0.48) data[gi + 1] = withState(K.CORNICHON_MER, { count: 1 + Math.floor(r * 1e4) % 4 });
          continue;
        }
        if ((biome === B.OCEAN || biome === B.OCEAN_PROFOND) && depth >= 5 && r < 0.2
          && gen.surface.noise2D(wx * 0.03 + 200, wz * 0.03) > 0.25) {
          // Varech : colonne qui monte vers la surface sans l'atteindre.
          const len = Math.min(depth - 2, 2 + Math.floor(hash2D(wx, wz, seed + 701) * Math.min(depth - 3, 12)));
          for (let k = 1; k <= len; k++) {
            data[gi + k] = k === len ? withState(K.VARECH, { age: Math.floor(r * 20) % 4 }) : K.VARECH;
          }
        } else if (r < (swamp || biome === B.RIVIERE ? 0.2 : biome === B.OCEAN_PROFOND ? 0.05 : 0.12) && biome !== B.OCEAN_GELE) {
          data[gi + 1] = hash2D(wx, wz, seed + 704) < 0.4 ? K.HERBE_AQUATIQUE : K.ALGUES;
        }
        continue;
      }

      if (data[gi + 1] !== 0) continue;

      // --- Canne à sucre : au niveau de l'eau, contre une colonne d'eau libre -----------------
      if (h === SEA_LEVEL && r < 0.16 && (ground === K.SABLE || GREEN_SOIL[ground]) && ctx.temps[i] > -0.45
        && gen.surface.noise2D(wx * 0.06 - 90, wz * 0.06) > -0.1
        && (heightAt(lx + 1, lz) < h || heightAt(lx - 1, lz) < h || heightAt(lx, lz + 1) < h || heightAt(lx, lz - 1) < h)) {
        const len = 1 + Math.floor(hash2D(wx, wz, seed + 702) * 3);
        for (let k = 1; k <= len; k++) data[gi + k] = K.CANNE_A_SUCRE;
        continue;
      }

      // --- Roseaux : au bord de l'eau, en touffes (marais, rivières, plaines, forêts) ---------------
      if (h === SEA_LEVEL && (GREEN_SOIL[ground] || ground === K.SABLE) && data[gi + 2] === 0
        && (biome === B.MARAIS || biome === B.RIVIERE || biome === B.PLAINES || biome === B.FORET || biome === B.PLAINES_FLEURIES)
        && hash2D(wx, wz, seed + 705) < (biome === B.MARAIS ? 0.3 : 0.12)
        && gen.surface.noise2D(wx * 0.08 + 410, wz * 0.08) > 0.1
        && (heightAt(lx + 1, lz) < h || heightAt(lx - 1, lz) < h || heightAt(lx, lz + 1) < h || heightAt(lx, lz - 1) < h)) {
        data[gi + 1] = K.ROSEAU; data[gi + 2] = upper(K.ROSEAU);
        continue;
      }

      // --- Désert et badlands ------------------------------------------------------------
      if (biome === B.DESERT || biome === B.BADLANDS) {
        const sand = ground === K.SABLE || ground === K.SABLE_ROUGE;
        if (r < 0.004 && sand && lx > 0 && lx < S - 1 && lz > 0 && lz < S - 1
          && heights[i + 1] <= h && heights[i - 1] <= h && heights[i + S] <= h && heights[i - S] <= h) {
          // Cactus : jamais collé à un bloc plein.
          const len = 1 + Math.floor(hash2D(wx, wz, seed + 702) * 3);
          for (let k = 1; k <= len; k++) data[gi + k] = K.CACTUS;
          if (hash2D(wx, wz, seed + 712) < 0.25) data[gi + len + 1] = K.FLEUR_CACTUS;
        } else if (r > 0.99 && (sand || ground === K.TERRE_CUITE || ground === K.TERRE_STERILE)) {
          data[gi + 1] = K.BUISSON_MORT;
        } else if (r > 0.9865 && sand) {
          data[gi + 1] = K.ROSE_DES_SABLES;
        } else if (r > 0.96 && (sand || ground === K.TERRE_CUITE)) {
          data[gi + 1] = K.HERBE_COURTE_SECHE;
        }
        continue;
      }

      // Neige poudreuse : des plaques dans la neige des montagnes et des taïgas enneigées.
      if (ground === K.BLOC_NEIGE && (biome === B.PICS_ENNEIGES || biome === B.TAIGA_ENNEIGEE || biome === B.MONTAGNES) && gen.surface.noise2D(wx * 0.09 - 60, wz * 0.09 + 30) > 0.55) { data[gi] = K.NEIGE_POUDREUSE; continue; }
      // Herbes sèches de la savane.
      if (biome === B.SAVANE && GREEN_SOIL[ground] && hash2D(wx, wz, seed + 713) < 0.06) {
        if (data[gi + 2] === 0 && hash2D(wx, wz, seed + 714) < 0.4) { data[gi + 1] = K.HAUTES_HERBES_SECHES; data[gi + 2] = upper(K.HAUTES_HERBES_SECHES); }
        else data[gi + 1] = K.HERBE_COURTE_SECHE;
        continue;
      }
      // Forêt sombre : tapis de mousse pâle.
      if (biome === B.FORET_SOMBRE && GREEN_SOIL[ground] && gen.surface.noise2D(wx * 0.05 + 77, wz * 0.05 - 13) > 0.45) {
        data[gi] = K.MOUSSE_PALE;
        if (r < 0.35) data[gi + 1] = K.TAPIS_MOUSSE_PALE;
        continue;
      }
      const probs = VEG[biome];
      if (!probs) continue;
      if (biome === B.CHAMPS_CHAMPIGNONS) {
        if (ground === K.MYCELIUM && r < probs[6]) data[gi + 1] = r < probs[6] / 2 ? K.CHAMPIGNON_ROUGE : K.CHAMPIGNON_BRUN;
        continue;
      }
      // Rien de vert sur la neige, la pierre ou le sable.
      if (!GREEN_SOIL[ground] || ground === K.TERRE) continue;

      // Bambouseraies (jungle, bosquets de cerisiers) : des plaques de hautes tiges serrées.
      if ((biome === B.JUNGLE || biome === B.BOSQUET_CERISIERS)
        && gen.surface.noise2D(wx * 0.03 + 900, wz * 0.03 - 450) > (biome === B.JUNGLE ? 0.3 : 0.45)
        && hash2D(wx, wz, seed + 709) < 0.3) {
        const len = 5 + Math.floor(hash2D(wx, wz, seed + 710) * 8);
        for (let k = 1; k <= len && data[gi + k] === 0; k++) data[gi + k] = K.BAMBOU;
        continue;
      }

      // Citrouilles (climats tempérés et froids) et pastèques (jungle), rares.
      if (r > 0.9994 && (biome === B.PLAINES || biome === B.FORET || biome === B.TAIGA || biome === B.FORET_BOULEAUX)) {
        data[gi + 1] = K.CITROUILLE; continue;
      }
      if (r > 0.997 && biome === B.JUNGLE) { data[gi + 1] = K.PASTEQUE; continue; }

      // Buissons de baies sauvages (forêts et taïgas), mûrs ou presque ; tapis de trèfle dans l'herbe.
      const r2 = hash2D(wx, wz, seed + 706);
      if (r2 < (BERRY_BIOMES[biome] ?? 0)) { data[gi + 1] = withState(K.BUISSON_BAIES, { age: 1 + Math.floor(r2 * 1e4) % 3 }); continue; }
      if (r2 > 1 - (CLOVER_BIOMES[biome] ?? 0) && gen.surface.noise2D(wx * 0.07 - 520, wz * 0.07) > 0.3) { data[gi + 1] = K.TREFLE; continue; }

      let p = probs[0];
      const patch = gen.surface.noise2D(wx * 0.045 + 300, wz * 0.045);
      if (probs[1] > 0 && patch > 0.35) p += probs[1];
      const flowers = FLOWERS[biome];
      if (r < p && flowers.length) {
        // Massifs : une espèce dominante par zone, quelques intruses.
        const zone = (gen.surface.noise2D(wx * 0.02 - 300, wz * 0.02) + 1) / 2;
        const mix = hash2D(wx, wz, seed + 703);
        const k = Math.floor(zone * flowers.length * 1.999 + (mix < 0.3 ? mix * 20 : 0)) % flowers.length;
        data[gi + 1] = flowers[k];
        continue;
      }
      p += probs[2];
      if (r < p && TALL_FLOWERS[biome].length && data[gi + 2] === 0) {
        const tall = TALL_FLOWERS[biome];
        const num = tall[Math.floor(hash2D(wx, wz, seed + 703) * tall.length)];
        data[gi + 1] = num; data[gi + 2] = upper(num);
        continue;
      }
      p += probs[3];
      if (r < p) { data[gi + 1] = K.HERBE_HAUTE; continue; }
      p += probs[4];
      if (r < p) { data[gi + 1] = K.FOUGERE; continue; }
      p += probs[5];
      if (r < p && data[gi + 2] === 0) { data[gi + 1] = K.GRANDE_HERBE; data[gi + 2] = upper(K.GRANDE_HERBE); continue; }
      p += probs[6];
      if (r < p) data[gi + 1] = hash2D(wx, wz, seed + 703) < 0.5 ? K.CHAMPIGNON_ROUGE : K.CHAMPIGNON_BRUN;
    }
  }
}

// --- Biomes de grotte ----------------------------------------------------------------------------

const CAVE_ROCK = new Uint8Array(BLOCK_DEFS.length);
for (const k of [K.PIERRE, K.ARDOISOMBRE, K.GRANITE, K.DIORITE, K.ANDESITE, K.TUF, K.CALCITE, K.GRAVIER, K.TERRE]) CAVE_ROCK[k] = 1;
const VINE_E = withState(K.LIANES, { facing: 'e' }), VINE_W = withState(K.LIANES, { facing: 'w' });
const VINE_S = withState(K.LIANES, { facing: 's' }), VINE_N = withState(K.LIANES, { facing: 'n' });
const LUSH_FLOWERS = [K.ORCHIDEE_BLEUE, K.ALLIUM, K.MUGUET, K.HOUSTONIE];
const TIP_UP = withState(K.POINTE_CONCRETION, { sens: 'haut' }), TIP_DOWN = withState(K.POINTE_CONCRETION, { sens: 'bas' });
const AMETHYST = [K.CRISTAL_AMETHYSTE, K.GRAND_CRISTAL_AMETHYSTE, K.CRISTAL_MOYEN_AMETHYSTE, K.PETIT_CRISTAL_AMETHYSTE];

/**
 * Grottes luxuriantes (sol d'herbe, d'argile et de pierre moussue, plantes, lianes sur les parois,
 * pierre lumineuse au plafond) et grottes à concrétions (sols et plafonds en concrétion,
 * stalagmites et stalactites). Ne modifie que des colonnes du chunk, à partir de leur seul contenu.
 */
export function decorateCaves(ctx) {
  const { gen, ox, oz, data, heights, caveBiomes } = ctx;
  const seed = gen.seed;
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const ci = lx * S + lz;
      const cb = caveBiomes[ci];
      if (!cb) continue;
      const wx = ox + lx, wz = oz + lz;
      const yMax = Math.min(heights[ci] - 15, 51);
      const base = blockIndex(lx, 0, lz);
      const lush = cb === B.GROTTES_LUXURIANTES;
      const clay = lush && gen.surface.noise2D(wx * 0.08 + 700, wz * 0.08) > 0.4;
      for (let y = -55; y <= yMax; y++) {
        const i = base + y;
        if (data[i] !== 0) continue;
        const below = data[i - 1], above = data[i + 1];
        const r = hash2D(wx * 31 + y, wz, seed + 800);
        if (lush) {
          if (CAVE_ROCK[below]) {
            data[i - 1] = clay ? K.ARGILE : r > 0.88 ? K.PIERRE_MOUSSUE_TAILLEE : r > 0.7 ? K.BLOC_MOUSSE : K.BLOC_HERBE;
            if (!clay && r <= 0.88) {
              if (r < 0.26) data[i] = K.HERBE_HAUTE;
              else if (r < 0.36) data[i] = K.FOUGERE;
              else if (r < 0.41) data[i] = LUSH_FLOWERS[Math.floor(r * 1000) % LUSH_FLOWERS.length];
              else if (r < 0.46 && above === 0) { data[i] = K.GRANDE_HERBE; data[i + 1] = upper(K.GRANDE_HERBE); y++; }
              // Feuilles-pluie, petits buissons d'azalée, buissons de feuillage sur la mousse.
              else if (r < 0.5 && above === 0) { data[i] = K.FEUILLE_PLUIE_PETITE; data[i + 1] = upper(K.FEUILLE_PLUIE_PETITE); y++; }
              else if (r < 0.53) data[i] = K.FEUILLE_PLUIE_GRANDE;
              else if (r > 0.82 && r <= 0.84) data[i] = r > 0.83 ? K.AZALEE_FLEURIE : K.AZALEE;
              else if (r > 0.84) data[i] = r > 0.865 ? K.FEUILLES_AZALEE_FLEURIE : K.FEUILLES_AZALEE;
            }
          } else if (CAVE_ROCK[above]) {
            if (r < 0.03) data[i + 1] = K.PIERRE_LUMINEUSE;
            else if (r < 0.2) { data[i + 1] = K.TERRE_RACINES; if (r < 0.09) data[i] = K.RACINES_SUSPENDUES; }
            else if (r < 0.215) data[i] = K.FLEUR_SPORIFERE;
          } else if (r < 0.1) {
            // Liane plaquée contre une paroi du chunk.
            const num = lx > 0 && CAVE_ROCK[data[i - S * H]] ? VINE_E
              : lx < S - 1 && CAVE_ROCK[data[i + S * H]] ? VINE_W
                : lz > 0 && CAVE_ROCK[data[i - H]] ? VINE_S
                  : lz < S - 1 && CAVE_ROCK[data[i + H]] ? VINE_N : 0;
            if (num) data[i] = r < 0.03 ? withState(K.LICHEN_LUMINEUX, { facing: BLOCK_DEFS[num].state.facing }) : num;
          }
        } else if (CAVE_ROCK[below]) {
          if (r < 0.8) data[i - 1] = K.BLOC_CONCRETION;
          else if (r > 0.985) { // amas d'améthyste : une druse et ses cristaux
            data[i - 1] = r > 0.993 ? K.DRUSE_AMETHYSTE : K.BLOC_AMETHYSTE;
            data[i] = AMETHYST[Math.floor(r * 1e5) % AMETHYST.length];
          }
          if (r < 0.14) {
            // Stalagmite.
            const len = 1 + Math.floor(r * 28);
            let k = 0;
            for (; k < len && data[i + k] === 0; k++) data[i + k] = K.BLOC_CONCRETION;
            if (data[i + k] === 0) data[i + k] = TIP_UP; // pointe au sommet de la stalagmite
          }
        } else if (CAVE_ROCK[above]) {
          data[i + 1] = K.BLOC_CONCRETION;
          if (r < 0.16) {
            // Stalactite : on s'arrête au-dessus du sol pour laisser le passage.
            const len = 1 + Math.floor(r * 25);
            let k = 0;
            for (; k < len && data[i - k] === 0 && data[i - k - 1] === 0; k++) data[i - k] = K.BLOC_CONCRETION;
            if (data[i - k] === 0 && data[i - k - 1] === 0) data[i - k] = TIP_DOWN; // pointe au bout de la stalactite
          }
        }
      }
    }
  }
}

// --- Profondeurs : écholithe --------------------------------------------------------------------

const ECHO_TOP = -34;
/**
 * Plaques d'écholithe sur les sols des grottes profondes (sous y = −34), avec des veines sur les
 * parois, et de loin en loin un catalyseur, un hurleur ou un capteur. Colonne par colonne.
 */
export function decorateDeep(ctx) {
  const { gen, ox, oz, data } = ctx;
  const seed = gen.seed;
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const wx = ox + lx, wz = oz + lz;
      if (gen.surface.noise2D(wx * 0.04 + 1300, wz * 0.04 - 900) < 0.35) continue;
      const base = blockIndex(lx, 0, lz);
      for (let y = -58; y <= ECHO_TOP; y++) {
        const i = base + y;
        if (data[i] !== 0 || !CAVE_ROCK[data[i - 1]]) continue;
        const r = hash2D(wx * 17 + y, wz, seed + 900);
        data[i - 1] = r < 0.012 ? K.CATALYSEUR_ECHOLITHE : K.BLOC_ECHOLITHE;
        if (r > 0.985) data[i] = K.HURLEUR_ECHOLITHE;
        else if (r > 0.97) data[i] = K.CAPTEUR_ECHOLITHE;
        else if (r > 0.9) {
          // Veine contre une paroi voisine (dans le chunk).
          const f = lx > 0 && CAVE_ROCK[data[i - S * H]] ? 'e' : lx < S - 1 && CAVE_ROCK[data[i + S * H]] ? 'w'
            : lz > 0 && CAVE_ROCK[data[i - H]] ? 's' : lz < S - 1 && CAVE_ROCK[data[i + H]] ? 'n' : null;
          if (f) data[i] = withState(K.VEINE_ECHOLITHE, { facing: f });
        }
      }
    }
  }
}

// --- Poches de soufre et de cinabre -------------------------------------------------------------------

const SULFUR_TIP_UP = withState(K.POINTE_SOUFRE, { sens: 'haut' }), SULFUR_TIP_DOWN = withState(K.POINTE_SOUFRE, { sens: 'bas' });
/**
 * Grottes soufrées, entre y = −30 et y = 20 : sols et plafonds de soufre veinés de cinabre, amas de
 * soufre concentré, pointes de soufre dressées ou pendantes. Colonne par colonne.
 */
export function decorateSulfur(ctx) {
  const { gen, ox, oz, data } = ctx;
  const seed = gen.seed;
  for (let lx = 0; lx < S; lx++) {
    for (let lz = 0; lz < S; lz++) {
      const wx = ox + lx, wz = oz + lz;
      if (gen.surface.noise2D(wx * 0.03 - 2100, wz * 0.03 + 1700) < 0.45) continue;
      const cinnabar = gen.surface.noise2D(wx * 0.11 + 400, wz * 0.11 - 250) > 0.25;
      const base = blockIndex(lx, 0, lz);
      for (let y = -30; y <= 20; y++) {
        const i = base + y;
        if (data[i] !== 0) continue;
        const r = hash2D(wx * 13 + y, wz, seed + 950);
        if (CAVE_ROCK[data[i - 1]]) {
          data[i - 1] = r > 0.96 ? K.SOUFRE_CONCENTRE : cinnabar ? K.CINABRE : K.SOUFRE;
          if (r < 0.07) data[i] = SULFUR_TIP_UP;
        } else if (CAVE_ROCK[data[i + 1]]) {
          data[i + 1] = cinnabar && r > 0.5 ? K.CINABRE : K.SOUFRE;
          if (r < 0.09 && data[i - 1] === 0) data[i] = SULFUR_TIP_DOWN;
        }
      }
    }
  }
}
