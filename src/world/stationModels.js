// Postes de travail en 3D (lot « tables ») : table de forge, table de cartographie, table d'archerie,
// métier à tisser. Chaque modèle est une liste de boîtes en seizièmes, décrites pour `facing = n` (façade
// au nord, z = 0) ; le mailleur les tourne (mesher.js rotateAll) et envoie au shader du terrain la
// variante STATION_VARIANT + 16 × sorte + rôle de chaque face (TerrainMaterial.js, stationTexel).
//
// Boîte : [x0, y0, z0, x1, y1, z1, nom]. Le nom donne le rôle (texture) ; `front` remplace le rôle sur la
// façade, `ends` sur les deux bouts (bois de bout, rouleaux), `skip` cache des faces (bit 0 : dessus,
// bit 1 : dessous) collées à une autre pièce.

/** Variante de départ dans le motif « table » (16 à 47 : établi, voir mesher.js WORKBENCH_VARIANT). */
export const STATION_VARIANT = 48;

export const STATION_MODELS = {
  // Table de forge : plateau de chêne noir bardé d'une plaque d'acier rivetée, quatre pieds chaussés de
  // fer, étagère basse avec un seau d'eau de trempe et des lingots ; tas d'acier (bloc à étamper) et
  // marteau de forgeron posés sur la plaque.
  smithing: {
    kind: 0,
    roles: { fwood: 0, fplate: 1, fleg: 2, fapron: 3, fshelf: 4, fbucket: 5, fswage: 7, fhandle: 8, fhead: 9, fingot: 10 },
    front: { fapron: 12 }, top: { fbucket: 6 },
    skip: { fleg: 1, fapron: 1, fbucket: 0, fingot: 2, fswage: 2, fhandle: 2, fhead: 2 },
    boxes: [
      [0, 10, 0, 16, 13, 16, 'fwood'], [0.5, 13, 0.5, 15.5, 14, 15.5, 'fplate'],
      [1, 0, 1, 4, 10, 4, 'fleg'], [12, 0, 1, 15, 10, 4, 'fleg'], [1, 0, 12, 4, 10, 15, 'fleg'], [12, 0, 12, 15, 10, 15, 'fleg'],
      [4, 7, 1, 12, 10, 2, 'fapron'], [4, 7, 14, 12, 10, 15, 'fapron'], [1, 7, 4, 2, 10, 12, 'fapron'], [14, 7, 4, 15, 10, 12, 'fapron'],
      [1.5, 2, 1.5, 14.5, 3, 14.5, 'fshelf'],
      [3, 3, 9, 8, 7, 14, 'fbucket'],
      [9, 3, 4, 13, 4, 6.5, 'fingot'], [9.5, 4, 4.5, 12.5, 5, 6, 'fingot'],
      [9, 14, 2, 14, 16, 6, 'fswage'],
      [3, 14, 8.5, 4, 14.75, 14.5, 'fhandle'], [2, 14, 6.5, 5, 15.5, 8.5, 'fhead'],
    ],
  },
  // Table de cartographie : noyer sombre, carte sur parchemin étalée sur le plateau, boussole de laiton,
  // encrier, règle ; tiroir à étiquette en façade, rouleaux de cartes sur l'étagère du bas.
  cartography: {
    kind: 1,
    roles: { ctop: 0, cleg: 1, capron: 2, cmap: 4, ccompass: 5, cink: 6, cshelf: 7, cscroll: 8, cruler: 10 },
    front: { capron: 3 }, ends: { cscroll: 9 },
    skip: { cleg: 1, capron: 1, cmap: 2, ccompass: 2, cink: 2, cruler: 2, cscroll: 0 },
    boxes: [
      [0, 12, 0, 16, 15, 16, 'ctop'],
      [1, 0, 1, 3.5, 12, 3.5, 'cleg'], [12.5, 0, 1, 15, 12, 3.5, 'cleg'], [1, 0, 12.5, 3.5, 12, 15, 'cleg'], [12.5, 0, 12.5, 15, 12, 15, 'cleg'],
      [3.5, 8, 1.5, 12.5, 12, 14.5, 'capron'], [1.5, 9, 3.5, 2.5, 12, 12.5, 'capron'], [13.5, 9, 3.5, 14.5, 12, 12.5, 'capron'],
      [1.5, 2, 1.5, 14.5, 3, 14.5, 'cshelf'],
      [3, 3, 4, 13, 5, 6, 'cscroll'], [4, 3, 7.5, 14, 5, 9.5, 'cscroll'], [3.5, 5, 5, 12.5, 7, 7, 'cscroll'],
      [1, 15, 1.5, 14, 15.25, 14.5, 'cmap'],
      [10.5, 15.25, 2.5, 13.5, 16, 5.5, 'ccompass'],
      [2, 15.25, 11, 4, 16, 13, 'cink'],
      [5, 15.25, 11.5, 13, 15.5, 12.5, 'cruler'],
    ],
  },
  // Table d'archerie : bouleau clair, cible peinte sur la ceinture, flèches en cours d'empennage (fût,
  // pointe de silex, plumes), tas de plumes et rognon de silex sur le plateau.
  fletching: {
    kind: 2,
    roles: { atop: 0, aleg: 1, aapron: 3, ashaft: 4, ahead: 5, afletch: 6, afeather: 7, aflint: 8 },
    skip: { aleg: 1, aapron: 1, ashaft: 2, ahead: 2, afletch: 2, afeather: 2, aflint: 2 },
    boxes: [
      [0, 11, 0, 16, 14, 16, 'atop'],
      [1, 0, 1, 3, 11, 3, 'aleg'], [13, 0, 1, 15, 11, 3, 'aleg'], [1, 0, 13, 3, 11, 15, 'aleg'], [13, 0, 13, 15, 11, 15, 'aleg'],
      [3, 5, 1.5, 13, 11, 2.5, 'aapron'], [3, 5, 13.5, 13, 11, 14.5, 'aapron'], [1.5, 5, 3, 2.5, 11, 13, 'aapron'], [13.5, 5, 3, 14.5, 11, 13, 'aapron'],
      [4, 14, 3, 12, 14.75, 3.75, 'ashaft'], [12, 14, 2.5, 14, 15, 4.25, 'ahead'], [1.5, 14, 2.5, 4, 15, 4.25, 'afletch'],
      [4, 14, 6, 12, 14.75, 6.75, 'ashaft'], [12, 14, 5.5, 14, 15, 7.25, 'ahead'], [1.5, 14, 5.5, 4, 15, 7.25, 'afletch'],
      [8, 14, 9.5, 13.5, 14.5, 14, 'afeather'],
      [2.5, 14, 10, 6, 15.75, 13.5, 'aflint'],
    ],
  },
  // Métier à tisser : deux montants sur leurs patins, ensouple du haut enroulée de laine, nappe de fils de
  // chaîne (ajourée), tissu déjà tissé et ensouple du bas, battant et navette devant la nappe.
  loom: {
    kind: 3,
    roles: { lfoot: 0, lpost: 0, lbeam: 1, lroll: 2, lwarp: 3, lcloth: 4, lbeater: 5, lshuttle: 6 },
    skip: { lfoot: 0, lpost: 0, lshuttle: 0 },
    boxes: [
      [1, 0, 2, 3, 2, 14, 'lfoot'], [13, 0, 2, 15, 2, 14, 'lfoot'],
      [1, 2, 7, 3, 16, 9, 'lpost'], [13, 2, 7, 15, 16, 9, 'lpost'],
      [3, 13, 6.5, 13, 15, 9.5, 'lbeam'],
      [3, 3, 6.5, 13, 5, 9.5, 'lroll'],
      [3, 8, 7.75, 13, 13, 8.25, 'lwarp'],
      [3, 5, 7.6, 13, 8, 8.4, 'lcloth'],
      [3, 9, 5, 13, 10.5, 6, 'lbeater'],
      [5, 10.5, 5, 9, 11.5, 6, 'lshuttle'],
    ],
  },
  // Enclume : socle de fonte à quatre pattes, taille forgée, corps massif ; table d'acier trempé (trou
  // carré de la tranche, trou rond du poinçon), bigorne effilée côté −x, talon côté +x. L'axe long est
  // en travers du regard. Usure : `offset` décale les rôles (ébréchée +5, endommagée +10 : fissures).
  anvil: {
    kind: 4,
    roles: { kbase: 0, kfoot: 0, kwaist: 1, khole: 1, kbody: 2, kheel: 2, kface: 3, khorn: 4 },
    top: { kheel: 3 },
    skip: { kbody: 1, kface: 2, kwaist: 3 },
    offset: { enclume: 0, enclume_ebrechee: 5, enclume_endommagee: 10 },
    boxes: [
      [2, 0, 3, 14, 2, 13, 'kfoot'],
      [3.5, 2, 4.5, 12.5, 3.5, 11.5, 'kbase'],
      [5, 3.5, 5.5, 11, 9, 10.5, 'kwaist'],
      [3, 9, 4, 13, 14, 12, 'kbody'],
      [3, 14, 4, 13, 15, 12, 'kface'],
      [13, 11, 5, 15, 15, 7.5, 'kheel'], [13, 11, 8.5, 15, 15, 11, 'kheel'],
      [13, 11, 7.5, 13.5, 15, 8.5, 'kheel'], [14.5, 11, 7.5, 15, 15, 8.5, 'kheel'], [13.5, 11, 7.5, 14.5, 13.5, 8.5, 'khole'],
      [1, 11.5, 5.5, 3, 14.5, 10.5, 'khorn'], [0, 12.5, 6.5, 1, 14, 9.5, 'khorn'],
    ],
  },
  // Meule : bâti de chêne sombre (patins, montants, traverse), auge d'eau sous la roue ; roue de grès
  // bombée (disque en escalier de pixels) sur un axe de fer, manivelle côté +x.
  grindstone: {
    kind: 5,
    roles: { gfoot: 0, gleg: 0, gbar: 1, gtray: 2, gwheel: 4, gaxle: 6, gcrank: 7, gknob: 8 },
    top: { gtray: 3 }, ends: { gwheel: 5 }, disc: { gwheel: 'x' },
    skip: { gleg: 3, gbar: 0, gaxle: 0 },
    boxes: [
      [1.5, 0, 4, 4.5, 1.5, 12, 'gfoot'], [11.5, 0, 4, 14.5, 1.5, 12, 'gfoot'],
      [2, 1.5, 6.5, 4, 11, 9.5, 'gleg'], [12, 1.5, 6.5, 14, 11, 9.5, 'gleg'],
      [4, 1.5, 7, 12, 2.5, 9, 'gbar'],
      [4.5, 2.5, 2.5, 11.5, 4, 13.5, 'gtray'],
      [5, 4, 6, 11, 16, 10, 'gwheel'], [5.25, 5, 4, 10.75, 15, 12, 'gwheel'], [5.5, 6, 3, 10.5, 14, 13, 'gwheel'], [5.75, 8, 2, 10.25, 12, 14, 'gwheel'],
      [1.5, 9.25, 7.25, 14.5, 10.75, 8.75, 'gaxle'],
      [14.5, 5.5, 7.4, 15.5, 10.5, 8.6, 'gcrank'], [14, 4, 7, 16, 5.5, 9, 'gknob'],
    ],
  },
  // Tailleur de pierre : socle de pierre taillée cerclé de fer, table d'acier avec sa fente ; lame
  // circulaire dentée (disque en escalier de pixels) à moitié sortie de la table, face au joueur.
  stonecutter: {
    kind: 6,
    roles: { sbody: 0, stop: 1, sblade: 3 },
    top: { stop: 2 }, front: { sbody: 6 }, ends: { sblade: 4 }, disc: { sblade: 'z' },
    skip: { sbody: 1 },
    boxes: [
      [0.5, 0, 0.5, 15.5, 7, 15.5, 'sbody'],
      [0, 7, 0, 16, 9, 16, 'stop'],
      [6, 3, 7.75, 10, 15, 8.25, 'sblade'], [4, 4, 7.7, 12, 14, 8.3, 'sblade'], [3, 5, 7.65, 13, 13, 8.35, 'sblade'], [2, 7, 7.6, 14, 11, 8.4, 'sblade'],
    ],
  },
  // Alambic : foyer de pierre (gueule de braises en façade), cucurbite de cuivre martelé, chapiteau en
  // dôme, col de cygne qui redescend dans un ballon de verre ; trois fioles bouchées sur le rebord.
  alembic: {
    kind: 7,
    roles: { hhearth: 0, hpot: 2, hband: 3, hdome: 4, hneck: 5, hflask: 6, hvial: 8, hcork: 10 },
    front: { hhearth: 1 }, top: { hpot: 11, hflask: 7, hvial: 9 },
    skip: { hpot: 2, hdome: 2, hband: 2, hflask: 2, hvial: 2, hcork: 2 },
    boxes: [
      [1, 0, 1, 15, 4, 15, 'hhearth'],
      [3.5, 4, 5, 11.5, 9.75, 11, 'hpot'], [4.5, 4, 4, 10.5, 10, 12, 'hpot'],
      [3.25, 6, 4.75, 11.75, 7, 11.25, 'hband'],
      [5, 10, 5.5, 10, 12, 10.5, 'hdome'], [6, 12, 6.5, 9, 13, 9.5, 'hdome'],
      [7, 13, 7.5, 8, 14.5, 8.5, 'hneck'], [8, 13.5, 7.5, 13.5, 14.5, 8.5, 'hneck'], [12.5, 8, 7.5, 13.5, 13.5, 8.5, 'hneck'],
      [11.75, 4, 6.5, 14.25, 7.5, 9.5, 'hflask'], [12.25, 7.5, 7, 13.75, 8, 9, 'hflask'],
      [2.5, 4, 1.5, 4.5, 7, 3.5, 'hvial'], [6, 4, 1.5, 8, 7, 3.5, 'hvial'], [11, 4, 1.5, 13, 7, 3.5, 'hvial'],
      [3, 7, 2, 4, 7.75, 3, 'hcork'], [6.5, 7, 2, 7.5, 7.75, 3, 'hcork'], [11.5, 7, 2, 12.5, 7.75, 3, 'hcork'],
    ],
  },
  // Composteur : bac de lattes d'épicéa clouées sur quatre poteaux, fond de planches ; le compost monte
  // avec le niveau (0 à 7), et une fois mûr (8) il se couvre de poudre d'os.
  composter: {
    kind: 8,
    roles: { cpost: 0, cslat: 1, cfloor: 2, cfill: 3, cready: 5 },
    boxesFor: (st) => {
      const out = [[0.5, 0, 0.5, 2.5, 16, 2.5, 'cpost'], [13.5, 0, 0.5, 15.5, 16, 2.5, 'cpost'], [0.5, 0, 13.5, 2.5, 16, 15.5, 'cpost'], [13.5, 0, 13.5, 15.5, 16, 15.5, 'cpost'],
        [1, 0, 1, 15, 1, 15, 'cfloor']];
      for (const [y0, y1] of [[1.5, 5], [6.5, 10], [11.5, 15]]) {
        out.push([2.5, y0, 0.75, 13.5, y1, 1.75, 'cslat'], [2.5, y0, 14.25, 13.5, y1, 15.25, 'cslat'],
          [0.75, y0, 2.5, 1.75, y1, 13.5, 'cslat'], [14.25, y0, 2.5, 15.25, y1, 13.5, 'cslat']);
      }
      const level = st?.level ?? 0;
      if (level > 0) out.push([1.75, 1, 1.75, 14.25, 1 + Math.min(8, level) * 1.75, 14.25, level >= 8 ? 'cready' : 'cfill']);
      return out;
    },
    side: { cfill: 4, cready: 4 },
    skip: { cfill: 2, cready: 2 },
  },
};

/** Sorte de poste (STATION_MODELS) d'un bloc, d'après son modèle. */
export const stationModel = (def) => STATION_MODELS[def?.model] ?? null;

/** Décalage de rôle d'un bloc (usure de l'enclume). */
export const stationOffset = (model, def) => model.offset?.[def?.key] ?? 0;

/**
 * Les bouts (`ends`) d'une boîte sont-ils ses faces ±x (dans le monde) ? Pour un disque (`disc` : axe
 * dans le repère du modèle), l'axe tourné avec le bloc ; sinon, l'axe le plus long de la boîte.
 */
export function stationEndsX(model, name, b, facing) {
  const d = model.disc?.[name];
  if (d) return (facing === 'n' || facing === 's') === (d === 'x');
  return b[3] - b[0] > b[5] - b[2];
}

/** Boîtes d'un poste pour l'état st (repère `facing = n`). */
export const stationBoxes = (model, st) => (model.boxesFor ? model.boxesFor(st) : model.boxes);

/** Rôle d'une boîte pour la face f (FACES de mesher.js : 0 dessus, 1 dessous, 2..5 côtés). */
export function stationRole(model, name, f, front, endAxisX) {
  if (f === 0 && model.top?.[name] !== undefined) return model.top[name];
  if (f > 1 && model.side?.[name] !== undefined) return model.side[name];
  if (f === front && model.front?.[name] !== undefined) return model.front[name];
  if (model.ends?.[name] !== undefined && (endAxisX ? f === 2 || f === 3 : f === 4 || f === 5)) return model.ends[name];
  return model.roles[name];
}
