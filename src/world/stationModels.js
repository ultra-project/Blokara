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

/**
 * Disque en pixels (plateau, vinyle, étiquette) : bandes de 1/16 le long de z, centrées en (cx, cz),
 * fusionnées quand deux rangées ont la même largeur (pas de faces superposées).
 */
export function pixelDisc(cx, cz, r, y0, y1, name) {
  const out = [];
  for (let z = -r; z < r; z++) {
    const zc = z + 0.5;
    const hw = Math.round(Math.sqrt(Math.max(0, r * r - zc * zc)));
    const last = out[out.length - 1];
    if (last && last[3] - last[0] === 2 * hw) last[5] = cz + z + 1;
    else out.push([cx - hw, y0, cz + z, cx + hw, y1, cz + z + 1, name]);
  }
  return out.filter((b) => b[3] > b[0]);
}

/** Bits de connexion de la lyrette (voisines de lyrette, sol porteur dessous). */
export const LYRETTE_CONN = { n: 1, e: 2, s: 4, w: 8, up: 16, down: 32 };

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
  // Pupitre : socle de chêne mouluré, colonne tournée cerclée de deux bagues, pupitre incliné (en
  // gradins de pixels) avec son rebord ; livre ouvert posé dessus quand il y en a un.
  lectern: {
    kind: 9,
    roles: { pbase: 0, pcol: 1, pring: 2, pdesk: 3, ptop: 4, plip: 5, pbook: 6 },
    top: { pbook: 7 },
    skip: { pcol: 3, pring: 0, ptop: 2, pbook: 2, plip: 2 },
    boxesFor: (st) => {
      const out = [[1, 0, 2, 15, 1.5, 14, 'pbase'], [2.5, 1.5, 3.5, 13.5, 2.5, 12.5, 'pbase'],
        [5.5, 2.5, 5.5, 10.5, 11.5, 10.5, 'pcol'], [5, 2.5, 5, 11, 3.5, 11, 'pring'], [5, 10, 5, 11, 11, 11, 'pring'],
        [3, 11.5, 4, 13, 12.5, 12, 'pdesk'],
        [1, 12.5, 1, 15, 13, 4.5, 'ptop'], [1, 12.5, 4.5, 15, 13.75, 8, 'ptop'], [1, 12.5, 8, 15, 14.5, 11.5, 'ptop'], [1, 12.5, 11.5, 15, 15.25, 15, 'ptop'],
        [1, 12.5, 0.25, 15, 14, 1, 'plip']];
      if (st?.livre) out.push([2.5, 13, 1.25, 13.5, 13.75, 4.5, 'pbook'], [2.5, 13.75, 4.5, 13.5, 14.5, 8, 'pbook'], [2.5, 14.5, 8, 13.5, 15.25, 11.5, 'pbook'], [2.5, 15.25, 11.5, 13.5, 16, 14, 'pbook']);
      return out;
    },
  },
  // Chaudron : marmite de fonte aux parois arrondies (coins en pixels), lèvre épaisse, deux oreilles,
  // quatre pieds trapus ; l'eau ou la lave (styles habituels, lumineux) dedans.
  cauldron: {
    kind: 10,
    roles: { cwall: 0, ccorner: 0, cfloor: 1, cleg: 2, cear: 3 },
    top: { cwall: 4, ccorner: 4 },
    boxesFor: (st) => {
      const out = [[3, 3, 1, 13, 15, 3, 'cwall'], [3, 3, 13, 13, 15, 15, 'cwall'], [1, 3, 3, 3, 15, 13, 'cwall'], [13, 3, 3, 15, 15, 13, 'cwall'],
        [2, 3, 2, 3, 15, 3, 'ccorner'], [13, 3, 2, 14, 15, 3, 'ccorner'], [2, 3, 13, 3, 15, 14, 'ccorner'], [13, 3, 13, 14, 15, 14, 'ccorner'],
        [3, 4, 3, 4, 15, 4, 'ccorner'], [12, 4, 3, 13, 15, 4, 'ccorner'], [3, 4, 12, 4, 15, 13, 'ccorner'], [12, 4, 12, 13, 15, 13, 'ccorner'],
        [3, 2, 3, 13, 4, 13, 'cfloor'],
        [2, 0, 2, 5, 3, 5, 'cleg'], [11, 0, 2, 14, 3, 5, 'cleg'], [2, 0, 11, 5, 3, 14, 'cleg'], [11, 0, 11, 14, 3, 14, 'cleg'],
        [7, 11, 0, 9, 14, 1, 'cear'], [7, 11, 15, 9, 14, 16, 'cear']];
      if (st?.lave) out.push([3, 4, 3, 13, 14, 13, 'lava']);
      else if (st?.level > 0) out.push([3, 4, 3, 13, 4 + 3.4 * st.level, 13, 'water']);
      return out;
    },
  },
  // Cloche : deux poteaux de chêne sombre sur socles de pierre, traverse, joug de fer ; cloche de bronze
  // évasée (couronne, robe en gradins, lèvre) et son battant.
  bell: {
    kind: 11,
    roles: { bfoot: 0, bpost: 1, bbeam: 2, byoke: 3, bbell: 4, blip: 5, bclap: 3 },
    skip: { bpost: 2 },
    boxes: [
      [0, 0, 5.5, 3, 2, 10.5, 'bfoot'], [13, 0, 5.5, 16, 2, 10.5, 'bfoot'],
      [0.5, 2, 6.5, 2.5, 16, 9.5, 'bpost'], [13.5, 2, 6.5, 15.5, 16, 9.5, 'bpost'],
      [2.5, 13, 7, 13.5, 15, 9, 'bbeam'],
      [6.5, 12, 7.25, 9.5, 13, 8.75, 'byoke'],
      [7, 11, 7, 9, 12, 9, 'bbell'], [6, 9, 6, 10, 11, 10, 'bbell'], [5.5, 6, 5.5, 10.5, 9, 10.5, 'bbell'], [4.75, 4, 4.75, 11.25, 6, 11.25, 'bbell'],
      [4.25, 3.25, 4.25, 11.75, 4, 11.75, 'blip'],
      [7.5, 2.25, 7.5, 8.5, 3.25, 8.5, 'bclap'],
    ],
  },
  // Feu de camp : cercle de galets, bûches d'écorce croisées aux bouts sciés, lit de braises ; flammes et
  // braises gardent leur style lumineux.
  campfire: {
    kind: 12,
    roles: { fstone: 0, flog: 1 },
    ends: { flog: 2 },
    boxesFor: (st) => {
      const out = [[1, 0, 0, 5, 4, 16, 'flog'], [11, 0, 0, 15, 4, 16, 'flog'], [0, 3, 1, 16, 7, 5, 'flog'], [0, 3, 11, 16, 7, 15, 'flog'],
        [5, 0, 5, 11, 1, 11, 'ember'],
        [5.5, 0, 0, 7.5, 1.5, 1.5, 'fstone'], [8.5, 0, 14.5, 10.5, 1.25, 16, 'fstone'], [0, 0, 6, 1, 1.5, 8, 'fstone'], [15, 0, 8.5, 16, 1.25, 10.5, 'fstone']];
      if (st?.lit !== false) out.push([4, 1, 7.5, 12, 13, 8.5, 'flame'], [7.5, 1, 4, 8.5, 13, 12, 'flame']);
      return out;
    },
  },

  // Générateur de créatures : cage de fer forgé noirci, socle et chapeau rivetés, poteaux d'angle, barreaux
  // et ceinture à mi-hauteur ; ajourée, pour qu'on voie tourner la créature en miniature et les flammes
  // dedans (src/render/trialFX.js).
  spawner: {
    kind: 17,
    roles: { sbase: 0, scap: 1, spost: 2, sbar: 3, sbelt: 4 },
    top: { scap: 5 }, side: { sbase: 6 },
    skip: { spost: 3, sbar: 3 },
    boxesFor: () => {
      const out = [[0, 0, 0, 16, 2, 16, 'sbase'], [0, 14, 0, 16, 16, 16, 'scap'],
        [0, 2, 0, 2, 14, 2, 'spost'], [14, 2, 0, 16, 14, 2, 'spost'], [0, 2, 14, 2, 14, 16, 'spost'], [14, 2, 14, 16, 14, 16, 'spost']];
      for (const u of [4.5, 7.5, 10.5]) {
        out.push([u, 2, 0.25, u + 1, 14, 1.25, 'sbar'], [u, 2, 14.75, u + 1, 14, 15.75, 'sbar'],
          [0.25, 2, u, 1.25, 14, u + 1, 'sbar'], [14.75, 2, u, 15.75, 14, u + 1, 'sbar']);
      }
      out.push([2, 7.5, 0, 14, 8.5, 1.5, 'sbelt'], [2, 7.5, 14.5, 14, 8.5, 16, 'sbelt'], [0, 7.5, 2, 1.5, 8.5, 14, 'sbelt'], [14.5, 7.5, 2, 16, 8.5, 14, 'sbelt']);
      return out;
    },
  },
  // Générateur des épreuves : socle de briques de tuf, liseré de cuivre patiné, cage de barreaux de cuivre
  // et chapeau de cuivre percé d'un œil. L'œil change selon l'état : endormi, ouvert et orangé pendant
  // l'épreuve, éteint au repos ; bleu glacé quand l'épreuve est funeste (la nuit).
  trial_spawner: {
    kind: 18,
    roles: { tbase: 0, trim: 1, tpost: 2, tbar: 3, tcap: 4, tbarF: 9, trimF: 10 },
    top: { tcap: 5 },
    skip: { tpost: 3, tbar: 3, tbarF: 3 },
    boxesFor: (st) => {
      const f = st?.funeste, bar = f ? 'tbarF' : 'tbar', rim = f ? 'trimF' : 'trim';
      const out = [[0, 0, 0, 16, 5, 16, 'tbase'], [0, 5, 0, 16, 6.5, 16, rim], [0, 14, 0, 16, 16, 16, 'tcap'],
        [0, 6.5, 0, 2, 14, 2, 'tpost'], [14, 6.5, 0, 16, 14, 2, 'tpost'], [0, 6.5, 14, 2, 14, 16, 'tpost'], [14, 6.5, 14, 16, 14, 16, 'tpost']];
      for (const u of [5, 10]) {
        out.push([u, 6.5, 0.25, u + 1, 14, 1.25, bar], [u, 6.5, 14.75, u + 1, 14, 15.75, bar],
          [0.25, 6.5, u, 1.25, 14, u + 1, bar], [14.75, 6.5, u, 15.75, 14, u + 1, bar]);
      }
      return out;
    },
    // Œil du chapeau (dessus) : 5 endormi, 6 ouvert, 7 éteint ; +3 funeste (8, 11, 12).
    topFor: (st) => ({ tcap: (st?.etat === 'actif' ? 6 : st?.etat === 'repos' ? 7 : 5) + (st?.funeste ? (st?.etat === 'actif' ? 5 : st?.etat === 'repos' ? 5 : 3) : 0) }),
  },
  // Coffre-fort des épreuves : caisson de briques de tuf cerclé de cuivre, pieds de cuivre, porte blindée
  // à grille et serrure en façade ; la porte s'illumine ouverte, s'éteint vide. Funeste : tuf bleui,
  // serrure en os.
  vault: {
    kind: 19,
    roles: { vbody: 0, vcorner: 3, vfoot: 4, vtop: 2, vbodyF: 10, vcornerF: 11 },
    skip: { vcorner: 3, vcornerF: 3 },
    boxesFor: (st) => {
      const f = st?.funeste, body = f ? 'vbodyF' : 'vbody', corner = f ? 'vcornerF' : 'vcorner';
      return [[0, 0, 0, 16, 1.5, 16, 'vfoot'], [1, 1.5, 1, 15, 14.5, 15, body], [0.5, 14.5, 0.5, 15.5, 16, 15.5, 'vtop'],
        [0.5, 1.5, 0.5, 2.5, 14.5, 2.5, corner], [13.5, 1.5, 0.5, 15.5, 14.5, 2.5, corner], [0.5, 1.5, 13.5, 2.5, 14.5, 15.5, corner], [13.5, 1.5, 13.5, 15.5, 14.5, 15.5, corner]];
    },
    // Façade (porte) : 1 fermée, 5 ouverte, 6 vide ; funeste 7, 8, 9.
    frontFor: (st) => {
      const r = st?.etat === 'ouvert' ? 5 : st?.etat === 'vide' ? 6 : 1;
      const k = st?.funeste ? { 1: 7, 5: 8, 6: 9 }[r] : r;
      return { vbody: k, vbodyF: k };
    },
  },  // Lyrette (src/gameplay/lyrette.js) : tige charnue d'un violet grisé, piquetée de lenticelles pâles, qui
  // pousse des bras vers ses voisines (connexions calculées par le mailleur, `conn` : LYRETTE_CONN) ; fleur
  // en coupe de pétales nacrés autour d'un bouton, qui se fane (âge 5) en coupe brune et sèche.
  lyrette: {
    kind: 22,
    roles: { lstem: 0, lflower: 2, lbud: 3, lflowerD: 4, lbudD: 5 },
    top: { lstem: 1 },
    boxesFor: (st, conn = LYRETTE_CONN.down | LYRETTE_CONN.up) => {
      if (st?.age !== undefined) {
        const dead = st.age >= 5, f = dead ? 'lflowerD' : 'lflower', b = dead ? 'lbudD' : 'lbud';
        return [[2, 0, 2, 14, 12, 14, f], [4, 12, 4, 12, 15, 12, b], [6, 15, 6, 10, 16, 10, b]];
      }
      const out = [[4, 4, 4, 12, 12, 12, 'lstem']];
      if (conn & LYRETTE_CONN.n) out.push([4, 4, 0, 12, 12, 4, 'lstem']);
      if (conn & LYRETTE_CONN.s) out.push([4, 4, 12, 12, 12, 16, 'lstem']);
      if (conn & LYRETTE_CONN.w) out.push([0, 4, 4, 4, 12, 12, 'lstem']);
      if (conn & LYRETTE_CONN.e) out.push([12, 4, 4, 16, 12, 12, 'lstem']);
      if (conn & LYRETTE_CONN.up) out.push([4, 12, 4, 12, 16, 12, 'lstem']);
      if (conn & LYRETTE_CONN.down) out.push([4, 0, 4, 12, 4, 12, 'lstem']);
      return out;
    },
  },
  // Cristal d'Élise : socle d'obsidienne polie cerclé d'or ; le cristal qui flotte et tourne au-dessus
  // (cages de verre et cœur) est dessiné par src/render/passageFX.js.
  cristal: {
    kind: 23,
    roles: { cbase: 0, crim: 1 },
    top: { cbase: 2 },
    boxes: [[1, 0, 1, 15, 2.5, 15, 'cbase'], [3, 2.5, 3, 13, 3.5, 13, 'crim']],
  },

  // Tourne-disque : meuble de noyer ronceux verni sur pieds noirs, façade à toile de haut-parleur tressée
  // et filet de laiton, deux boutons moletés ; platine noire cerclée de laiton, plateau d'aluminium à
  // points stroboscopiques, tapis de caoutchouc ou disque (sillons, étiquette, axe), bras de lecture chromé
  // sur son socle de laiton avec contrepoids et tête. Le plateau tourne pendant la lecture.
  jukebox: {
    kind: 13,
    roles: { jcase: 0, jdeck: 3, jplatter: 4, jmat: 5, jvinyl: 6, jlabel: 7, jspindle: 8, jarm: 8, jpivot: 8, jrest: 8, jbase: 9, jweight: 10, jknob: 11, jfoot: 12, jhead: 13 },
    front: { jcase: 2 }, side: { jdeck: 1 },
    skip: { jcase: 1, jplatter: 2, jmat: 2, jvinyl: 2, jlabel: 2, jspindle: 2, jbase: 2 },
    boxesFor: (st) => {
      const out = [
        [1, 0, 1.5, 3, 1, 3.5, 'jfoot'], [13, 0, 1.5, 15, 1, 3.5, 'jfoot'], [1, 0, 13, 3, 1, 15, 'jfoot'], [13, 0, 13, 15, 1, 15, 'jfoot'],
        [0.5, 1, 1, 15.5, 10, 15.5, 'jcase'],
        [0, 10, 0, 16, 11, 16, 'jdeck'],
        [3, 1.75, 0.25, 5, 3.75, 1, 'jknob'], [11, 1.75, 0.25, 13, 3.75, 1, 'jknob'],
        ...pixelDisc(8, 8, 6, 11, 12, 'jplatter'),
        // Bras de lecture : socle, pilier, contrepoids, bras, repose-bras, tête.
        [0.25, 11, 11, 3, 12, 14.5, 'jbase'], [0.75, 12, 12, 1.75, 14.25, 13, 'jpivot'],
        [0.5, 13, 13, 2, 14.5, 15, 'jweight'],
        [0.9, 13.25, 3.5, 1.6, 13.9, 12, 'jarm'],
        [0.75, 11, 4.5, 1.75, 13.25, 5.5, 'jrest'],
        [0.5, 12.75, 1.5, 2.75, 13.5, 3.5, 'jhead'],
      ];
      if (st?.disque) out.push(...pixelDisc(8, 8, 6, 12, 12.5, 'jvinyl'), ...pixelDisc(8, 8, 2, 12.5, 12.75, 'jlabel'), [7.5, 12, 7.5, 8.5, 13.25, 8.5, 'jspindle']);
      else out.push(...pixelDisc(8, 8, 5, 12, 12.25, 'jmat'), [7.5, 12, 7.5, 8.5, 12.75, 8.5, 'jspindle']);
      return out;
    },
  },
  // Table d'enchantement : socle et corps d'obsidienne (reflets violets, runes gravées qui luisent),
  // piliers de diamant aux coins, nappe de velours rouge brodée d'or et ses quatre pans à franges,
  // améthystes aux coins. Le livre flottant, le sceau et la colonne violette sont dans enchantTable.js.
  enchanting: {
    kind: 14,
    roles: { eobs: 0, ediam: 1, ecloth: 2, eflap: 3, egem: 4 },
    skip: { ediam: 3, eflap: 0, egem: 2 },
    boxes: [
      [0, 0, 0, 16, 2, 16, 'eobs'], [1, 2, 1, 15, 3, 15, 'eobs'], [2, 3, 2, 14, 10, 14, 'eobs'],
      [1, 3, 1, 4, 10, 4, 'ediam'], [12, 3, 1, 15, 10, 4, 'ediam'], [1, 3, 12, 4, 10, 15, 'ediam'], [12, 3, 12, 15, 10, 15, 'ediam'],
      [0.5, 10, 0.5, 15.5, 12, 15.5, 'ecloth'],
      [5, 6, 0, 11, 10, 0.5, 'eflap'], [5, 6, 15.5, 11, 10, 16, 'eflap'], [0, 6, 5, 0.5, 10, 11, 'eflap'], [15.5, 6, 5, 16, 10, 11, 'eflap'],
      [1, 12, 1, 3, 13.5, 3, 'egem'], [13, 12, 1, 15, 13.5, 3, 'egem'], [1, 12, 13, 3, 13.5, 15, 'egem'], [13, 12, 13, 15, 13.5, 15, 'egem'],
    ],
  },
  // Conduit : cage de laiton aux arêtes vert-de-grisées, coins en nacre de coquillage, et au centre le
  // cœur qui flotte, un œil d'océan qui luit, pulse et cligne (TerrainMaterial.js).
  conduit: {
    kind: 16,
    roles: { cedge: 0, ccorner: 1, cheart: 2 },
    boxes: (() => {
      const out = [];
      const lo = 2.5, hi = 11.5, k = 2; // coins de 2 px de lo à lo + k, et de hi à hi + k
      for (const x of [lo, hi]) for (const y of [lo, hi]) for (const z of [lo, hi]) out.push([x, y, z, x + k, y + k, z + k, 'ccorner']);
      const a = lo + 0.5, b = hi + 0.5;
      for (const u of [a, b]) for (const v of [a, b]) {
        out.push([lo + k, u, v, hi, u + 1, v + 1, 'cedge']);
        out.push([u, lo + k, v, u + 1, hi, v + 1, 'cedge']);
        out.push([u, v, lo + k, u + 1, v + 1, hi, 'cedge']);
      }
      out.push([6, 6, 6, 10, 10, 10, 'cheart'], [6.5, 5.5, 6.5, 9.5, 6, 9.5, 'cheart'], [6.5, 10, 6.5, 9.5, 10.5, 9.5, 'cheart']);
      return out;
    })(),
  },
  // Ruche : caisse de bois à deux hausses (poignées creusées, joint de cire et coulures de miel), toit
  // couvert de tôle galvanisée qui déborde, plateau d'envol devant le trou de vol, sur quatre pieds.
  beehive: {
    kind: 17,
    roles: { hleg: 0, hboard: 0, hbox: 1, hbox2: 1, hroof: 3, hridge: 3 },
    front: { hbox: 2, hbox2: 4 },
    skip: { hbox: 3, hbox2: 2, hleg: 1 },
    boxes: [
      [1, 0, 1, 3, 2, 3, 'hleg'], [13, 0, 1, 15, 2, 3, 'hleg'], [1, 0, 13, 3, 2, 15, 'hleg'], [13, 0, 13, 15, 2, 15, 'hleg'],
      [0.5, 2, 0, 15.5, 3, 15.5, 'hboard'],
      [1, 3, 1, 15, 8, 15, 'hbox'], [1, 8, 1, 15, 13, 15, 'hbox2'],
      [0, 13, 0, 16, 14.5, 16, 'hroof'], [1, 14.5, 1, 15, 15, 15, 'hridge'],
    ],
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
export const stationBoxes = (model, st, conn) => (model.boxesFor ? model.boxesFor(st, conn || undefined) : model.boxes);

/** Rôle d'une boîte pour la face f (FACES de mesher.js : 0 dessus, 1 dessous, 2..5 côtés). */
export function stationRole(model, name, f, front, endAxisX, st = null) {
  if (f === 0 && model.topFor) { const r = model.topFor(st)[name]; if (r !== undefined) return r; }
  if (f === front && model.frontFor) { const r = model.frontFor(st)[name]; if (r !== undefined) return r; }
  if (f === 0 && model.top?.[name] !== undefined) return model.top[name];
  if (f > 1 && model.side?.[name] !== undefined) return model.side[name];
  if (f === front && model.front?.[name] !== undefined) return model.front[name];
  if (model.ends?.[name] !== undefined && (endAxisX ? f === 2 || f === 3 : f === 4 || f === 5)) return model.ends[name];
  return model.roles[name];
}
