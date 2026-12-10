// Structures déterministes posées sur une grille de régions (cahier des charges §3.5) :
// villages, temples, carrières, puits de mine et pyramides du désert (surface), mines abandonnées et donjons (souterrain). Chaque structure peut chevaucher
// plusieurs chunks : son plan est calculé une fois par région (fonction pure de la seed, mis en
// cache), et chaque chunk n'en écrit que la partie qui le concerne.
import { CHUNK_SIZE as S } from '../constants.js';
import { ChunkWriter } from './common.js';
import { planVillage, VILLAGE_REGION } from './village.js';
import { planMine, planDungeon, MINE_REGION, MINE_EXTENT, DUNGEON_REGION } from './underground.js';
import { planQuarry, planShaft, QUARRY_REGION, QUARRY_EXTENT, SHAFT_REGION } from './quarries.js';
import { planPyramid, PYRAMID_REGION, PYRAMID_EXTENT } from './pyramid.js';
import { planTemple, TEMPLE_REGION, TEMPLE_EXTENT } from './asie.js';
import { planTreasure, TREASURE_REGION } from './tresor.js';
import { planTrialHall, TRIAL_REGION } from './epreuves.js';

/**
 * Butin souhaité des coffres de structure, par type (`loot` de chaque coffre). Ce module ne remplit
 * pas les coffres : il pose le bloc `coffre` et décrit ici ce qu'il devrait contenir.
 * rolls : nombre de tirages [min, max] ; chaque entrée : objet, quantité [min, max], poids.
 */
export const LOOT_TABLES = {
  epreuves: {
    rolls: [3, 6],
    entries: [
      { item: 'fleche', count: [4, 12], weight: 12 }, { item: 'pain', count: [1, 4], weight: 10 },
      { item: 'charge_vent', count: [2, 6], weight: 8 }, { item: 'lingot_cuivre', count: [2, 6], weight: 10 },
      { item: 'lingot_fer', count: [1, 3], weight: 6 }, { item: 'emeraude', count: [1, 4], weight: 6 },
      { item: 'cle_epreuves', count: [1, 1], weight: 3 }, { item: 'pomme_doree', count: [1, 1], weight: 2 },
      { item: 'fiole_funeste_iv', count: [1, 1], weight: 1 }, { item: 'fiole_funeste_v', count: [1, 1], weight: 1 },
      { item: 'potion_plume', count: [1, 1], weight: 2 }, { item: 'fleche_lenteur', count: [2, 6], weight: 3 },
      { item: 'motif_bourrasque', count: [1, 1], weight: 1 }, { item: 'ornement_vents', count: [1, 1], weight: 1 },
      { item: 'carte_epreuves', count: [1, 1], weight: 1 },
    ],
  },
  tresor: {
    rolls: [5, 9],
    entries: [
      { item: 'diamant', count: [1, 2], weight: 5 }, { item: 'emeraude', count: [3, 9], weight: 8 },
      { item: 'lingot_or', count: [2, 7], weight: 10 }, { item: 'lingot_fer', count: [3, 8], weight: 12 },
      { item: 'coeur_pesant', count: [1, 1], weight: 2 }, { item: 'dynamite', count: [1, 2], weight: 4 },
      { item: 'morue_cuite', count: [2, 5], weight: 8 }, { item: 'saumon_cuit', count: [2, 5], weight: 8 },
      { item: 'epee_fer', count: [1, 1], weight: 4 }, { item: 'plastron_mailles', count: [1, 1], weight: 3 },
      { item: 'poudre_voltite', count: [3, 8], weight: 6 }, { item: 'ornement_marees', count: [1, 1], weight: 2 },
      { item: 'eclat_recifite', count: [2, 6], weight: 5 },
    ],
  },
  village: {
    rolls: [3, 7],
    entries: [
      { item: 'carte_tresor', count: [1, 1], weight: 2 },
      { item: 'ornement_bourgs', count: [1, 1], weight: 2 }, { item: 'motif_soleil', count: [1, 1], weight: 1 },
      { item: 'disque_horizon', count: [1, 1], weight: 1 },
      { item: 'barde_cuir', count: [1, 1], weight: 3 }, { item: 'barde_fer', count: [1, 1], weight: 2 }, { item: 'barde_or', count: [1, 1], weight: 1 },
      { item: 'pain', count: [1, 4], weight: 15 }, { item: 'pomme', count: [1, 5], weight: 15 },
      { item: 'ble', count: [2, 8], weight: 10 }, { item: 'graines_ble', count: [2, 6], weight: 10 },
      { item: 'carotte', count: [1, 4], weight: 8 }, { item: 'pomme_de_terre', count: [1, 4], weight: 8 },
      { item: 'lingot_fer', count: [1, 3], weight: 5 }, { item: 'emeraude', count: [1, 2], weight: 3 },
      { item: 'cuir', count: [1, 3], weight: 5 }, { item: 'pousse_chene', count: [1, 3], weight: 5 },
      { item: 'graines_betterave', count: [2, 6], weight: 6 }, { item: 'betterave', count: [1, 4], weight: 6 },
    ],
  },
  mine: {
    rolls: [3, 6],
    entries: [
      { item: 'ornement_galeries', count: [1, 1], weight: 3 },
      { item: 'disque_meandres', count: [1, 1], weight: 1 },
      { item: 'fragment_disque', count: [1, 3], weight: 3 },
      { item: 'pain', count: [1, 3], weight: 15 }, { item: 'charbon', count: [3, 8], weight: 10 },
      { item: 'lingot_fer', count: [1, 5], weight: 10 }, { item: 'lingot_or', count: [1, 3], weight: 5 },
      { item: 'poudre_voltite', count: [4, 9], weight: 5 }, { item: 'lapis', count: [4, 9], weight: 5 },
      { item: 'diamant', count: [1, 2], weight: 3 }, { item: 'pioche_fer', count: [1, 1], weight: 1 },
      { item: 'torche', count: [4, 12], weight: 10 },
    ],
  },
  carriere: {
    rolls: [3, 6],
    entries: [
      { item: 'carte_tresor', count: [1, 1], weight: 2 },
      { item: 'ornement_carriers', count: [1, 1], weight: 3 }, { item: 'motif_loup', count: [1, 1], weight: 2 },
      { item: 'disque_vertige', count: [1, 1], weight: 1 },
      { item: 'pioche_pierre', count: [1, 1], weight: 10 }, { item: 'pioche_fer', count: [1, 1], weight: 3 },
      { item: 'pelle_pierre', count: [1, 1], weight: 6 }, { item: 'torche', count: [4, 16], weight: 14 },
      { item: 'charbon', count: [2, 8], weight: 12 }, { item: 'fer_brut', count: [1, 5], weight: 10 },
      { item: 'cuivre_brut', count: [2, 7], weight: 8 }, { item: 'or_brut', count: [1, 3], weight: 3 },
      { item: 'pain', count: [1, 3], weight: 12 }, { item: 'echelle', count: [2, 8], weight: 6 },
    ],
  },
  temple: {
    rolls: [4, 8],
    entries: [
      { item: 'carte_tresor', count: [1, 1], weight: 2 },
      { item: 'ornement_pagodes', count: [1, 1], weight: 3 }, { item: 'motif_tourbillon', count: [1, 1], weight: 2 },
      { item: 'disque_pollen', count: [1, 1], weight: 1 },
      { item: 'riz', count: [2, 6], weight: 12 }, { item: 'grains_riz', count: [2, 6], weight: 12 },
      { item: 'bol_riz', count: [1, 2], weight: 8 }, { item: 'papier', count: [2, 8], weight: 10 },
      { item: 'lanterne_papier', count: [1, 3], weight: 8 }, { item: 'bambou', count: [2, 8], weight: 10 },
      { item: 'emeraude', count: [1, 3], weight: 6 }, { item: 'lingot_or', count: [1, 3], weight: 5 },
      { item: 'livre', count: [1, 2], weight: 6 }, { item: 'pousse_cerisier', count: [1, 2], weight: 6 },
      { item: 'colorant_rouge', count: [1, 4], weight: 6 }, { item: 'diamant', count: [1, 1], weight: 2 },
    ],
  },
  pyramide: {
    rolls: [3, 6],
    entries: [
      { item: 'carte_tresor', count: [1, 1], weight: 3 },
      { item: 'ornement_sables', count: [1, 1], weight: 3 },
      { item: 'disque_dune', count: [1, 1], weight: 1 },
      { item: 'selle', count: [1, 1], weight: 4 }, { item: 'etiquette', count: [1, 1], weight: 3 },
      { item: 'barde_fer', count: [1, 1], weight: 3 }, { item: 'barde_or', count: [1, 1], weight: 2 }, { item: 'barde_diamant', count: [1, 1], weight: 1 },
      { item: 'os', count: [2, 7], weight: 15 }, { item: 'chair_putrefiee', count: [2, 7], weight: 15 },
      { item: 'pepite_or', count: [3, 12], weight: 14 }, { item: 'lingot_or', count: [1, 4], weight: 10 },
      { item: 'lingot_fer', count: [1, 4], weight: 8 }, { item: 'emeraude', count: [1, 3], weight: 6 },
      { item: 'ficelle', count: [1, 6], weight: 8 }, { item: 'pain', count: [1, 3], weight: 8 },
      { item: 'livre', count: [1, 2], weight: 4 }, { item: 'diamant', count: [1, 2], weight: 3 },
    ],
  },
  pyramide_crypte: {
    rolls: [4, 7],
    entries: [
      { item: 'ornement_cryptes', count: [1, 1], weight: 4 },
      { item: 'talisman_survie', count: [1, 1], weight: 2 }, { item: 'elytres', count: [1, 1], weight: 2 }, { item: 'coeur_pesant', count: [1, 1], weight: 1 },
      { item: 'disque_eclipse', count: [1, 1], weight: 1 },
      { item: 'disque_nebuleuse', count: [1, 1], weight: 1 },
      { item: 'lingot_or', count: [2, 6], weight: 15 }, { item: 'bloc_or', count: [1, 1], weight: 3 },
      { item: 'emeraude', count: [2, 5], weight: 10 }, { item: 'diamant', count: [1, 3], weight: 6 },
      { item: 'pomme_doree', count: [1, 1], weight: 5 }, { item: 'casque_or', count: [1, 1], weight: 3 },
      { item: 'plastron_or', count: [1, 1], weight: 2 }, { item: 'epee_or', count: [1, 1], weight: 3 },
      { item: 'livre_enchante', count: [1, 1], weight: 2 }, { item: 'os', count: [2, 6], weight: 10 },
    ],
  },
  donjon: {
    rolls: [4, 8],
    entries: [
      { item: 'ornement_cachots', count: [1, 1], weight: 3 },
      { item: 'talisman_survie', count: [1, 1], weight: 1 }, { item: 'coeur_pesant', count: [1, 1], weight: 1 },
      { item: 'selle', count: [1, 1], weight: 5 }, { item: 'etiquette', count: [1, 1], weight: 4 },
      { item: 'barde_fer', count: [1, 1], weight: 4 }, { item: 'barde_or', count: [1, 1], weight: 2 }, { item: 'barde_diamant', count: [1, 1], weight: 1 },
      { item: 'laisse', count: [1, 2], weight: 3 },
      { item: 'disque_aube', count: [1, 1], weight: 1 },
      { item: 'disque_braise', count: [1, 1], weight: 1 },
      { item: 'disque_cascade', count: [1, 1], weight: 1 },
      { item: 'disque_crepuscule', count: [1, 1], weight: 1 },
      { item: 'disque_echo', count: [1, 1], weight: 1 },
      { item: 'disque_ecume', count: [1, 1], weight: 1 },
      { item: 'disque_givre', count: [1, 1], weight: 1 },
      { item: 'disque_lucioles', count: [1, 1], weight: 1 },
      { item: 'disque_marees', count: [1, 1], weight: 1 },
      { item: 'disque_orage', count: [1, 1], weight: 1 },
      { item: 'disque_rosee', count: [1, 1], weight: 1 },
      { item: 'disque_sillage', count: [1, 1], weight: 1 },
      { item: 'disque_zephyr', count: [1, 1], weight: 1 },
      { item: 'disque_joan', count: [1, 1], weight: 1 },
      { item: 'fragment_disque', count: [1, 3], weight: 3 },
      { item: 'os', count: [1, 8], weight: 10 }, { item: 'chair_putrefiee', count: [1, 8], weight: 10 },
      { item: 'ficelle', count: [1, 8], weight: 10 }, { item: 'pain', count: [1, 1], weight: 15 },
      { item: 'ble', count: [1, 4], weight: 10 }, { item: 'lingot_fer', count: [1, 4], weight: 10 },
      { item: 'lingot_or', count: [1, 4], weight: 5 }, { item: 'poudre_voltite', count: [1, 4], weight: 15 },
      { item: 'seau', count: [1, 1], weight: 10 }, { item: 'diamant', count: [1, 1], weight: 2 },
    ],
  },
};

/**
 * Coffres de structure posés par les générations faites dans ce fil d'exécution (Node, fil
 * principal) : { x, y, z, loot, structure }. Les chunks générés dans un Worker n'y figurent pas ;
 * sur le fil principal, `world.generator.structures.chestsInChunk(cx, cz)` donne la même liste
 * pour n'importe quel chunk (calcul pur, sans générer le chunk).
 */
export const STRUCTURE_CHESTS = [];
const recorded = new Set();

const KINDS = [
  // Ordre d'écriture : mines et puits de mine (creusés puis étayés), donjons, carrières, pyramides, villages, temples.
  { name: 'mine', region: MINE_REGION, extent: MINE_EXTENT, plan: planMine, twoPass: true },
  { name: 'puits', region: SHAFT_REGION, extent: MINE_EXTENT, plan: planShaft, twoPass: true },
  { name: 'donjon', region: DUNGEON_REGION, extent: 8, plan: planDungeon },
  { name: 'carriere', region: QUARRY_REGION, extent: QUARRY_EXTENT, plan: planQuarry },
  { name: 'pyramide', region: PYRAMID_REGION, extent: PYRAMID_EXTENT, plan: planPyramid },
  { name: 'village', region: VILLAGE_REGION, extent: 64, plan: planVillage },
  { name: 'temple', region: TEMPLE_REGION, extent: TEMPLE_EXTENT, plan: planTemple },
  { name: 'tresor', region: TREASURE_REGION, extent: 1, plan: planTreasure },
  { name: 'epreuves', region: TRIAL_REGION, extent: 10, plan: planTrialHall },
];

// Structures de surface : leur zone `clear` (ou leur emprise) reste sans arbres. Leur emprise de
// surface tient dans leur région, une seule région à consulter par point.
const SURFACE_KINDS = KINDS.filter((k) => ['village', 'carriere', 'puits', 'pyramide', 'temple'].includes(k.name));

export class Structures {
  constructor(gen) {
    this.gen = gen;
    this.cache = new Map();
  }

  /** Plan (ou null) de la structure de type `kind` dans la région (rx, rz), mis en cache. */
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

  /** Plans de type `kind` dont l'emprise touche la boîte [x0..x1]×[z0..z1]. */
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

  /** Écrit dans le chunk la partie de chaque structure qui le touche. */
  place(ctx) {
    const w = new ChunkWriter(ctx);
    const ox = ctx.ox, oz = ctx.oz;
    for (const kind of KINDS) {
      const plans = this.plansIn(kind, ox, oz, ox + S - 1, oz + S - 1);
      if (!plans.length) continue;
      const pieces = [];
      for (const p of plans) for (const piece of p.pieces) if (w.touches(piece.x0, piece.z0, piece.x1, piece.z1)) pieces.push(piece);
      if (kind.twoPass) {
        // Toutes les galeries sont creusées avant d'être étayées : un croisement ne détruit pas un étai.
        for (const piece of pieces) piece.carve(w);
        for (const piece of pieces) piece.decorate(w);
      } else {
        for (const piece of pieces) piece.build(w);
      }
      for (const p of plans) {
        for (const c of p.chests) {
          if (!w.inside(c.x, c.z)) continue;
          const k = `${c.x},${c.y},${c.z}`;
          if (recorded.has(k)) continue;
          recorded.add(k);
          STRUCTURE_CHESTS.push(c);
        }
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

  /** Les arbres évitent les villages, les carrières et les chevalements (zones dégagées). */
  blocksTree(x, z, r) {
    for (const kind of SURFACE_KINDS) {
      const p = this.plan(kind, Math.floor(x / kind.region), Math.floor(z / kind.region));
      if (!p) continue;
      const [x0, z0, x1, z1] = p.clear ?? [p.x0, p.z0, p.x1, p.z1];
      if (x + r >= x0 && x - r <= x1 && z + r >= z0 && z - r <= z1) return true;
    }
    return false;
  }

  /** Structures dont l'emprise touche la boîte donnée (outils, tests) : { kind, cx, cz, ... }. */
  find(name, x0, z0, x1, z1) {
    const kind = KINDS.find((k) => k.name === name);
    return kind ? this.plansIn(kind, x0, z0, x1, z1) : [];
  }
}
