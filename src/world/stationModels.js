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
};

/** Sorte de poste (STATION_MODELS) d'un bloc, d'après son modèle. */
export const stationModel = (def) => STATION_MODELS[def?.model] ?? null;

/** Rôle d'une boîte pour la face f (FACES de mesher.js : 0 dessus, 1 dessous, 2..5 côtés). */
export function stationRole(model, name, f, front, endAxisX) {
  if (f === 0 && model.top?.[name] !== undefined) return model.top[name];
  if (f === front && model.front?.[name] !== undefined) return model.front[name];
  if (model.ends?.[name] !== undefined && (endAxisX ? f === 2 || f === 3 : f === 4 || f === 5)) return model.ends[name];
  return model.roles[name];
}
