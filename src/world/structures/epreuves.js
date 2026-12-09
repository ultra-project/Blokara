// Salles des épreuves : une grande salle de tuf et de cuivre enterrée, reliée à la surface par un puits à
// échelle. Deux générateurs des épreuves au sol (src/gameplay/epreuves.js), un coffre-fort et un
// coffre-fort funeste contre le mur du fond, des coffres aux quatre coins.
//
//   vue de dessus (cx, cz au centre, 17 × 17 à l'intérieur) :
//     C . . . . . . . E . . . . . . . C      E : puits et échelle (mur nord)
//     . P . . . . . . . . . . . . . P .      P : piliers de cuivre sculpté
//     . . . . G . . . . . . . G . . . .      G : générateurs des épreuves
//     . P . . . . . . . . . . . . . P .
//     C . . . . . . V . . . v . . . . C      V, v : coffre-fort, coffre-fort funeste (portes au nord)
import { SEA_LEVEL } from '../constants.js';
import { BLOCK, withState } from '../blocks.js';
import { mulberry32, hash2D } from '../noise.js';
import { int, regionSeed } from './common.js';

const K = BLOCK;
export const TRIAL_REGION = 416;
const TRIAL_CHANCE = 0.55;
const HALF = 8; // demi-largeur intérieure
const HEIGHT = 6; // hauteur sous plafond
/** Espèces des générateurs des épreuves (une par générateur, tirée avec la salle). */
export const TRIAL_SPAWNS = ['zombie', 'squelette', 'araignee', 'bourrasque', 'araignee_venimeuse', 'squelette_marais'];

/** Plan de la salle des épreuves de la région (rx, rz), ou null. */
export function planTrialHall(gen, rx, rz) {
  const rng = mulberry32(regionSeed(gen.seed, 57, rx, rz));
  if (rng() >= TRIAL_CHANCE) return null;
  const cx = rx * TRIAL_REGION + 24 + int(rng, TRIAL_REGION - 48);
  const cz = rz * TRIAL_REGION + 24 + int(rng, TRIAL_REGION - 48);
  const h = gen.getHeight(cx, cz - HALF + 2);
  if (h <= SEA_LEVEL + 1) return null; // pas de puits qui se remplirait d'eau
  const y = h - 22 - int(rng, 14);
  if (y < -48) return null;
  const seed = Math.floor(rng() * 4294967296);
  const x0 = cx - HALF, x1 = cx + HALF, z0 = cz - HALF, z1 = cz + HALF;
  const chests = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => ({ x, y, z, loot: 'epreuves', structure: 'epreuves' }));
  const spawners = [
    { x: cx - 4, y, z: cz - 1, block: 'generateur_epreuves', mob: TRIAL_SPAWNS[seed % TRIAL_SPAWNS.length] },
    { x: cx + 4, y, z: cz - 1, block: 'generateur_epreuves', mob: TRIAL_SPAWNS[(seed >>> 8) % TRIAL_SPAWNS.length] },
  ];
  const vaults = [{ x: cx - 2, y, z: z1, funeste: false }, { x: cx + 2, y, z: z1, funeste: true }];
  const sx = cx, sz = z0 + 1; // puits : contre le mur nord, au milieu
  const piece = {
    x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1,
    build(w) {
      w.each(this.x0, this.z0, this.x1, this.z1, (x, z) => {
        const wall = x < x0 || x > x1 || z < z0 || z > z1;
        const dx = Math.abs(x - cx), dz = Math.abs(z - cz);
        for (let yy = y - 1; yy <= y + HEIGHT; yy++) {
          const r = hash2D(x * 31 + yy * 7, z, seed);
          if (yy === y - 1) {
            // Sol : dalles de tuf poli, croisillons de cuivre taillé tous les 4 blocs, losange au centre.
            const grid = dx % 4 === 0 || dz % 4 === 0;
            w.set(x, yy, z, wall ? K.BRIQUES_TUF : dx + dz <= 2 ? K.CUIVRE_TAILLE_TERNI : grid ? K.CUIVRE_TAILLE : K.TUF_POLI);
            continue;
          }
          if (yy === y + HEIGHT) {
            // Plafond : briques de tuf, ampoules de cuivre allumées en quinconce.
            const bulb = !wall && dx % 4 === 2 && dz % 4 === 2;
            w.set(x, yy, z, bulb ? withState(K.AMPOULE_CUIVRE, { lit: true }) : K.BRIQUES_TUF);
            continue;
          }
          if (wall) {
            // Murs : soubassement de tuf poli, bandeau de cuivre sculpté, briques (quelques-unes sculptées).
            const band = yy === y + 2;
            w.set(x, yy, z, yy === y ? K.TUF_POLI : band ? (r < 0.35 ? K.CUIVRE_SCULPTE_TERNI : K.CUIVRE_TAILLE) : r < 0.12 ? K.BRIQUES_TUF_SCULPTEES : K.BRIQUES_TUF);
            continue;
          }
          // Piliers de cuivre sculpté coiffés de grilles.
          const pillar = (dx === 6) && (dz === 6 || dz === 2);
          w.set(x, yy, z, pillar ? (yy === y + HEIGHT - 1 ? K.GRILLE_CUIVRE : K.CUIVRE_SCULPTE) : 0);
        }
      });
      for (const c of chests) if (w.inside(c.x, c.z)) w.set(c.x, c.y, c.z, K.COFFRE);
      for (const s of spawners) if (w.inside(s.x, s.z)) w.set(s.x, s.y, s.z, K.GENERATEUR_EPREUVES);
      for (const v of vaults) {
        if (!w.inside(v.x, v.z)) continue;
        // Niche dans le mur du fond : la porte regarde la salle (au nord).
        w.set(v.x, v.y, v.z, withState(K.COFFRE_FORT, { facing: 'n', funeste: v.funeste }));
        w.set(v.x, v.y + 1, v.z, K.CUIVRE_SCULPTE);
      }
      // Lanternes de cuivre posées au pied des générateurs.
      for (const s of spawners) for (const ox of [-1, 1]) if (w.inside(s.x + ox, s.z + 1)) w.set(s.x + ox, s.y, s.z + 1, K.LANTERNE_CUIVRE);
      // Puits jusqu'à la surface : échelle contre la paroi nord, gaine de briques de tuf.
      const top = w.height(sx, sz);
      for (let yy = y; yy <= top; yy++) {
        if (yy >= y + HEIGHT) {
          for (const [ox, oz] of [[-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [-1, -1], [1, -1]]) {
            if (w.inside(sx + ox, sz + oz) && yy < top) w.set(sx + ox, yy, sz + oz, K.BRIQUES_TUF);
          }
        }
        if (w.inside(sx, sz - 1) && yy >= y + HEIGHT) w.set(sx, yy, sz - 1, K.BRIQUES_TUF);
        if (w.inside(sx, sz)) w.set(sx, yy, sz, withState(K.ECHELLE, { facing: 's' }));
      }
      if (w.inside(sx, sz)) w.set(sx, top + 1, sz, 0);
    },
  };
  return { kind: 'epreuves', cx, cy: y, cz, x0: piece.x0, z0: piece.z0, x1: piece.x1, z1: piece.z1, pieces: [piece], chests, spawners, vaults };
}
