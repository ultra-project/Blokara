// Structures de la Fournaise (cahier des charges §3.5) : citadelle, vestige de bastion, ruines de
// portail. Même principe que les structures de la surface (../index.js) : un plan par région de la
// grille (fonction pure de la seed, mis en cache), chaque chunk n'écrit que sa partie.
import { CHUNK_SIZE as S } from '../../constants.js';
import { ChunkWriter } from '../common.js';
import { planCitadelle, CITADELLE_REGION, CITADELLE_EXTENT } from './citadelle.js';
import { planBastion, BASTION_REGION, BASTION_EXTENT } from './bastion.js';
import { planRuines, RUINES_REGION, RUINES_EXTENT } from './ruines.js';
import { overlaps } from './common.js';

/**
 * Butin des coffres des structures de la Fournaise (`loot` de chaque coffre), même format que
 * LOOT_TABLES de la surface : rolls [min, max], entrées { item, count [min, max], weight }.
 */
export const NETHER_LOOT_TABLES = {
  citadelle: {
    rolls: [2, 5],
    entries: [
      { item: 'ornement_citadelles', count: [1, 1], weight: 3 },
      { item: 'lingot_or', count: [1, 3], weight: 15 }, { item: 'lingot_fer', count: [1, 5], weight: 6 },
      { item: 'diamant', count: [1, 3], weight: 5 }, { item: 'epee_or', count: [1, 1], weight: 5 },
      { item: 'plastron_or', count: [1, 1], weight: 5 }, { item: 'briquet', count: [1, 1], weight: 5 },
      { item: 'verrue_ardente', count: [3, 7], weight: 6 }, { item: 'obsidienne', count: [2, 4], weight: 2 },
      { item: 'quartz_ardent', count: [2, 8], weight: 5 }, { item: 'brique_ardente', count: [4, 12], weight: 4 },
    ],
  },
  bastion: {
    rolls: [3, 6],
    entries: [
      { item: 'gabarit_equitine', count: [1, 1], weight: 6 }, { item: 'ornement_remparts', count: [1, 1], weight: 3 }, { item: 'motif_couronne', count: [1, 1], weight: 2 },
      { item: 'lingot_or', count: [3, 9], weight: 12 }, { item: 'pepite_or', count: [4, 16], weight: 12 },
      { item: 'bloc_or', count: [1, 1], weight: 3 }, { item: 'pierre_noire_doree', count: [1, 5], weight: 5 },
      { item: 'fragment_scories', count: [1, 2], weight: 2 }, { item: 'diamant', count: [1, 2], weight: 3 },
      { item: 'quartz_ardent', count: [8, 23], weight: 8 }, { item: 'fleche', count: [5, 17], weight: 8 },
      { item: 'pioche_or', count: [1, 1], weight: 4 }, { item: 'hache_or', count: [1, 1], weight: 4 },
      { item: 'obsidienne_pleureuse', count: [1, 5], weight: 5 }, { item: 'lingot_fer', count: [2, 7], weight: 6 },
      { item: 'briquet', count: [1, 1], weight: 3 },
    ],
  },
  ruines_portail: {
    rolls: [4, 8],
    entries: [
      { item: 'ornement_braises', count: [1, 1], weight: 6 },
      { item: 'obsidienne', count: [1, 2], weight: 40 }, { item: 'silex', count: [1, 4], weight: 40 },
      { item: 'briquet', count: [1, 1], weight: 40 }, { item: 'lingot_fer', count: [1, 3], weight: 20 },
      { item: 'pepite_or', count: [4, 24], weight: 15 }, { item: 'lingot_or', count: [2, 8], weight: 15 },
      { item: 'obsidienne_pleureuse', count: [1, 3], weight: 15 }, { item: 'epee_or', count: [1, 1], weight: 15 },
      { item: 'pioche_or', count: [1, 1], weight: 15 }, { item: 'casque_or', count: [1, 1], weight: 15 },
      { item: 'bloc_or', count: [1, 2], weight: 1 },
    ],
  },
};

// Ordre d'écriture : ruines, bastions, citadelles (les dernières l'emportent).
const KINDS = [
  { name: 'ruines_portail', region: RUINES_REGION, extent: RUINES_EXTENT, plan: planRuines },
  { name: 'vestige_bastion', region: BASTION_REGION, extent: BASTION_EXTENT, plan: planBastion },
  { name: 'citadelle', region: CITADELLE_REGION, extent: CITADELLE_EXTENT, plan: planCitadelle },
];
const BY_NAME = Object.fromEntries(KINDS.map((k) => [k.name, k]));

export class NetherStructures {
  constructor(gen) {
    this.gen = gen;
    this.cache = new Map();
  }

  plan(kind, rx, rz) {
    const key = `${kind.name}:${rx},${rz}`;
    let p = this.cache.get(key);
    if (p === undefined) {
      if (this.cache.size > 2048) this.cache.clear();
      p = kind.plan(this.gen, rx, rz);
      this.cache.set(key, p);
    }
    return p;
  }

  plansIn(kind, x0, z0, x1, z1) {
    const out = [];
    const R = kind.region, E = kind.extent;
    for (let rx = Math.floor((x0 - E) / R); rx <= Math.floor((x1 + E) / R); rx++) {
      for (let rz = Math.floor((z0 - E) / R); rz <= Math.floor((z1 + E) / R); rz++) {
        const p = this.plan(kind, rx, rz);
        if (p && p.x1 >= x0 && p.x0 <= x1 && p.z1 >= z0 && p.z0 <= z1) out.push(p);
      }
    }
    return out;
  }

  /** Une structure de type `name` (ses pièces réelles) touche-t-elle la boîte, à `margin` près ? */
  overlapsKind(name, box, margin = 0) {
    const kind = BY_NAME[name];
    for (const p of this.plansIn(kind, box.x0 - margin, box.z0 - margin, box.x1 + margin, box.z1 + margin)) {
      for (const piece of p.pieces) if (!piece.marker && overlaps(piece, box, margin)) return true;
    }
    return false;
  }

  /** Écrit dans le chunk la partie de chaque structure qui le touche. */
  place(ctx) {
    const w = new ChunkWriter(ctx);
    const ox = ctx.ox, oz = ctx.oz;
    for (const kind of KINDS) {
      for (const p of this.plansIn(kind, ox, oz, ox + S - 1, oz + S - 1)) {
        for (const piece of p.pieces) if (w.touches(piece.x0, piece.z0, piece.x1, piece.z1)) piece.build(w);
      }
    }
  }

  /** Coffres de structure du chunk (cx, cz) : [{ x, y, z, loot, structure }] (calcul pur). */
  chestsInChunk(cx, cz) {
    const x0 = cx * S, z0 = cz * S, x1 = x0 + S - 1, z1 = z0 + S - 1;
    const out = [];
    for (const kind of KINDS) {
      for (const p of this.plansIn(kind, x0, z0, x1, z1)) {
        for (const c of p.chests) if (c.x >= x0 && c.x <= x1 && c.z >= z0 && c.z <= z1) out.push(c);
      }
    }
    return out;
  }

  /** Noms des structures dont une pièce contient (x, z) (marge de 2 blocs). */
  namesAt(x, z) {
    const out = [];
    const box = { x0: x, z0: z, x1: x, z1: z };
    for (const kind of KINDS) if (this.overlapsKind(kind.name, box, 2)) out.push(kind.name);
    return out;
  }

  /** Les champignons géants évitent les structures. */
  blocksTree(x, z, r) {
    const box = { x0: x, z0: z, x1: x, z1: z };
    return KINDS.some((k) => this.overlapsKind(k.name, box, r));
  }

  /** Structures de type `name` dont l'emprise touche la boîte (outils, tests). */
  find(name, x0, z0, x1, z1) {
    const kind = BY_NAME[name];
    return kind ? this.plansIn(kind, x0, z0, x1, z1) : [];
  }
}
