// Modèles des créatures d'Άβυσσος, tout en pavés peints comme le reste du jeu. Dans le noir des abysses,
// ce sont leurs pixels lumineux (bioluminescence) qui les dessinent : yeux, lignes latérales, canaux de la
// méduse, coraux qui poussent sur le dos du colosse, rayures du Léviathan.
//
// Le module ne dépend pas de models.js : celui-ci lui passe sa boîte à outils (`kit`) et ajoute les
// définitions rendues à sa table ; les animations passent par `animateAbyss`.
//   traqueur        anguille-chasseresse noire, yeux cyan, mâchoire de crocs, ondulation
//   meduse_royale   cloche couronnée, canaux lumineux, 4 bras oraux et 8 filaments articulés
//   colosse         bête cuirassée couverte de coraux et d'anatifes, paupières closes quand elle dort
//   sirene_dechue   buste, chevelure d'algues, couronne ternie, longue queue ; son vrai visage se montre
//   leviathan       tête du serpent de mer (le corps : `leviathan_anneau` et `leviathan_queue`, posés par
//                   render/abyssFX.js le long de la trace de la tête)
//   jet_pression    jet d'eau comprimée craché par le Léviathan

/**
 * @param kit { rgb, mix, mul, hash, vnoise }
 * @returns { type: (key) => définition }
 */
export function abyssModels(kit) {
  const { rgb, mix, mul, hash, vnoise } = kit;
  const lit = (c, k = 1) => [c[0] * k, c[1] * k, c[2] * k, 1];
  const n3 = (p, f, s) => vnoise(p.mx * f, p.my * f, p.mz * f, s);
  const px = (p, f, s) => hash(Math.round(p.mx * f), Math.round(p.my * f), Math.round(p.mz * f), s);
  const side = (p) => p.face === 'px' || p.face === 'nx';

  // --- Traqueur -----------------------------------------------------------------------------------

  function traqueur() {
    const ink = rgb(0x08121a), skin = rgb(0x0e1d27), mottled = rgb(0x173040), belly = rgb(0x22343a);
    const glowC = rgb(0x5ff0e8), tooth = rgb(0xdfe6d6), gum = rgb(0x4a1420);
    const hide = (p) => {
      // Peau sombre, marbrée, ventre plus pâle ; ligne latérale de points cyan sur les flancs.
      if (side(p) && Math.abs(p.my - 0.45) < 0.035 && Math.round(p.mz * 14) % 2 === 0) return lit(glowC, 0.75);
      if (p.face === 'ny' || p.my < 0.28) return mix(belly, skin, n3(p, 9, 501) * 0.5);
      const n = n3(p, 7, 503);
      return n > 0.62 ? mottled : n < 0.25 ? ink : skin;
    };
    const head = (p) => {
      // Deux yeux cyan bien écartés, sur l'avant des flancs : ce qu'on voit d'abord dans le noir.
      if (side(p) && p.z > 0.1 && p.z < 0.24 && p.y > 0.02 && p.y < 0.16) {
        return p.z > 0.15 && p.y > 0.06 && p.y < 0.12 ? lit([235, 255, 255]) : lit(glowC);
      }
      if (p.face === 'pz' && p.y < -0.16) {
        // Crocs du haut, en dents de scie.
        const k = Math.round((p.x + 0.4) * 22) % 2;
        return k ? tooth : gum;
      }
      if (p.face === 'ny' && p.z > 0.2) return Math.round((p.x + 0.4) * 22) % 2 ? tooth : gum;
      return hide(p);
    };
    const jaw = (p) => {
      if (p.face === 'py') return p.z > 0.2 || Math.abs(p.x) > 0.22 ? (Math.round((p.x + p.z + 1) * 22) % 2 ? tooth : gum) : gum;
      if (p.face === 'pz' && p.y > 0.02) return Math.round((p.x + 0.4) * 22) % 2 ? tooth : gum;
      return mix(belly, skin, 0.4);
    };
    const fin = (p) => {
      const ray = Math.round((p.mz + 4) * 16) % 3 === 0;
      if (p.y > 0.12 && ray) return lit(glowC, 0.45);
      return ray ? mottled : mul(skin, 0.85);
    };
    return {
      kind: 'traqueur', density: 22, atlas: 256,
      parts: [
        { name: 'body', size: [0.66, 0.56, 1.1], pivot: [0, 0.45, 0], paint: hide },
        { name: 'head', parent: 'body', size: [0.6, 0.46, 0.56], pivot: [0, 0.03, 0.55], center: [0, 0, 0.28], paint: head },
        { name: 'jaw', parent: 'head', size: [0.54, 0.14, 0.56], pivot: [0, -0.23, 0.02], center: [0, -0.06, 0.27], paint: jaw },
        { name: 'tail1', parent: 'body', size: [0.48, 0.42, 0.66], pivot: [0, 0, -0.55], center: [0, 0, -0.33], paint: hide },
        { name: 'tail2', parent: 'tail1', size: [0.3, 0.3, 0.6], pivot: [0, 0, -0.66], center: [0, 0, -0.3], paint: hide },
        { name: 'tail3', parent: 'tail2', size: [0.18, 0.2, 0.5], pivot: [0, 0, -0.6], center: [0, 0, -0.25], paint: hide },
        { name: 'fin', parent: 'tail3', size: [0.05, 0.62, 0.42], pivot: [0, 0, -0.48], center: [0, 0, -0.2], paint: fin },
        { name: 'dorsal', parent: 'body', size: [0.05, 0.28, 0.9], pivot: [0, 0.28, -0.1], center: [0, 0.14, 0], paint: fin },
        { name: 'finL', parent: 'body', geo: 'pectorale', size: [0.42, 0.04, 0.26], pivot: [0.33, -0.16, 0.28], center: [0.2, 0, -0.06], rot: [0, 0, -0.3], paint: fin },
        { name: 'finR', parent: 'body', geo: 'pectorale', size: [0.42, 0.04, 0.26], pivot: [-0.33, -0.16, 0.28], center: [-0.2, 0, -0.06], rot: [0, 0, 0.3] },
      ],
    };
  }

  // --- Méduse royale ------------------------------------------------------------------------------

  function meduse_royale() {
    const violet = rgb(0x8a4ad8), rose = rgb(0xe878d8), cyan = rgb(0x6af0ff), gold = rgb(0xffd060), deep = rgb(0x3a1a78);
    const bell = (p) => {
      // Huit canaux radiaires lumineux sur la cloche, anneau d'or sous la couronne, gonades en trèfle.
      const a = Math.atan2(p.mz, p.mx), r = Math.hypot(p.mx, p.mz);
      const canal = Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) < 0.09;
      if (p.face === 'py') {
        if (r < 0.16) return lit(gold, 0.9);
        if (canal) return lit(cyan, 0.9);
        const clover = Math.abs(Math.sin(a * 2)) > 0.75 && r > 0.22 && r < 0.42;
        return clover ? lit(rose, 0.95) : lit(mix(violet, rose, n3(p, 5, 601) * 0.6), 0.55);
      }
      if (p.face === 'ny') return lit(r < 0.2 ? rose : canal ? cyan : deep, r < 0.2 ? 0.8 : canal ? 0.8 : 0.4);
      if (canal || p.j % 4 === 0) return lit(cyan, 0.6 + 0.3 * n3(p, 9, 603));
      return lit(mix(violet, rose, 0.25 + 0.5 * n3(p, 6, 605)), 0.5);
    };
    const dome = (p) => (p.face === 'py' && p.i % 3 === 1 && p.j % 3 === 1 ? lit([255, 255, 255]) : lit(mix(rose, violet, n3(p, 7, 607)), 0.7));
    const rim = (p) => (p.i % 3 === 0 ? lit(cyan) : lit(mix(cyan, violet, 0.5), 0.7));
    const spike = (p) => (p.y > 0.06 ? lit([255, 250, 220]) : lit(gold, 0.95));
    const arm = (p) => {
      const frill = (p.j + (p.face === 'px' ? 1 : 0)) % 3 === 0;
      return frill ? lit(rose) : lit(mix(rose, violet, 0.4 + 0.2 * Math.sin(p.my * 20)), 0.75);
    };
    const tent = (p) => (p.j % 3 === 0 ? lit(cyan, 0.95) : lit(mix(cyan, violet, 0.55), 0.6));
    const tip = (p) => (p.j >= p.H - 2 ? lit([230, 255, 255]) : tent(p));
    const parts = [
      { name: 'bell', size: [1.2, 0.56, 1.2], pivot: [0, 1.48, 0], paint: bell },
      { name: 'dome', parent: 'bell', size: [0.8, 0.28, 0.8], pivot: [0, 0.42, 0], paint: dome },
      { name: 'rim', parent: 'bell', size: [1.36, 0.14, 1.36], pivot: [0, -0.3, 0], shell: true, paint: rim },
      { name: 'gem', parent: 'dome', size: [0.18, 0.18, 0.18], pivot: [0, 0.23, 0], rot: [0.6, 0.78, 0], paint: () => lit([255, 230, 140]) },
    ];
    // Couronne : huit pointes d'or tout autour du dôme.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      parts.push({
        name: `pointe${k}`, parent: 'dome', geo: 'pointe', size: [0.09, 0.2, 0.09], pivot: [Math.cos(a) * 0.34, 0.14, Math.sin(a) * 0.34],
        center: [0, 0.1, 0], rot: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], paint: spike,
      });
    }
    // Bras oraux (au centre) et filaments (sur le pourtour), en trois tronçons articulés.
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      parts.push({ name: `bras${k}`, parent: 'bell', geo: 'bras', size: [0.16, 0.62, 0.16], pivot: [Math.cos(a) * 0.16, -0.3, Math.sin(a) * 0.16], center: [0, -0.31, 0], paint: arm });
      parts.push({ name: `bras${k}b`, parent: `bras${k}`, geo: 'brasb', size: [0.12, 0.5, 0.12], pivot: [0, -0.6, 0], center: [0, -0.25, 0], paint: arm });
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      parts.push({ name: `fil${k}a`, parent: 'bell', geo: 'fila', size: [0.06, 0.42, 0.06], pivot: [Math.cos(a) * 0.58, -0.34, Math.sin(a) * 0.58], center: [0, -0.21, 0], paint: tent });
      parts.push({ name: `fil${k}b`, parent: `fil${k}a`, geo: 'fila', size: [0.06, 0.42, 0.06], pivot: [0, -0.42, 0], center: [0, -0.21, 0] });
      parts.push({ name: `fil${k}c`, parent: `fil${k}b`, geo: 'filc', size: [0.05, 0.4, 0.05], pivot: [0, -0.42, 0], center: [0, -0.2, 0], paint: tip });
    }
    return { kind: 'meduse_royale', density: 20, atlas: 256, parts };
  }

  // --- Colosse ------------------------------------------------------------------------------------

  function colosse() {
    const hide = rgb(0x2c3b3c), plate = rgb(0x3c4c48), dark = rgb(0x18221f), silt = rgb(0x5a5a48), barn = rgb(0xc8c4b0);
    const amber = rgb(0xffa040), tusk = rgb(0xe6dcc0), mouth = rgb(0x3a0e10);
    const corals = [rgb(0x3ae8e0), rgb(0xff58c8), rgb(0xffc040)];
    const skin = (p) => {
      const n = n3(p, 3.2, 701), fine = px(p, 24, 703);
      if (fine > 0.965) return barn;                                   // anatifes
      if (fine < 0.02) return lit(corals[Math.floor(fine * 150) % 3], 0.8); // polypes lumineux
      return n > 0.62 ? plate : n < 0.3 ? dark : hide;
    };
    const shell = (p) => {
      // Carapace en plaques (joints sombres), envasée, couverte d'anatifes et de touffes de corail.
      if (p.face === 'py' || p.face === 'ny') {
        const gx = Math.floor((p.mx + 3) * 3.2), gz = Math.floor((p.mz + 3) * 3.2);
        const fx = (p.mx + 3) * 3.2 - gx, fz = (p.mz + 3) * 3.2 - gz;
        if (fx < 0.1 || fz < 0.1) return dark;
        const h = hash(gx, 0, gz, 707);
        const fine = px(p, 24, 709);
        if (fine > 0.94) return barn;
        if (h > 0.8 && fine < 0.25) return lit(corals[Math.floor(h * 30) % 3], 0.85);
        return mix(plate, silt, h * 0.6);
      }
      return skin(p);
    };
    const head = (p) => {
      if (p.face === 'pz') {
        // Yeux : deux fentes ambrées (couvertes par les paupières quand il dort).
        if (Math.abs(Math.abs(p.x) - 0.28) < 0.1 && p.y > 0.08 && p.y < 0.2) return Math.abs(Math.abs(p.x) - 0.28) < 0.04 ? lit([255, 240, 200]) : lit(amber);
        if (p.y < -0.2) return mouth;
      }
      return skin(p);
    };
    const jaw = (p) => (p.face === 'py' ? (Math.round((p.x + 1) * 18) % 3 === 0 && p.z > 0.1 ? tusk : mouth) : skin(p));
    const lid = (p) => mix(hide, dark, n3(p, 30, 711));
    const coral = (k) => (p) => (p.j % 2 === 0 || p.y > 0.12 ? lit(corals[k]) : lit(corals[k], 0.6));
    const flipper = (p) => (Math.round(p.mz * 12) % 3 === 0 ? dark : skin(p));
    return {
      kind: 'colosse', density: 16, atlas: 256,
      parts: [
        { name: 'body', size: [1.7, 0.9, 1.9], pivot: [0, 0.68, 0], paint: skin },
        { name: 'shell', parent: 'body', size: [1.86, 0.34, 2.04], pivot: [0, 0.5, -0.04], paint: shell },
        { name: 'bosse', parent: 'shell', size: [1.1, 0.26, 1.2], pivot: [0, 0.28, -0.1], paint: shell },
        { name: 'corail0', parent: 'bosse', geo: 'corail0', size: [0.2, 0.42, 0.2], pivot: [0.32, 0.12, 0.25], center: [0, 0.2, 0], rot: [0.1, 0, -0.2], paint: coral(0) },
        { name: 'corail1', parent: 'bosse', geo: 'corail1', size: [0.16, 0.32, 0.16], pivot: [-0.38, 0.12, -0.2], center: [0, 0.16, 0], rot: [-0.15, 0, 0.25], paint: coral(1) },
        { name: 'corail2', parent: 'shell', geo: 'corail2', size: [0.18, 0.28, 0.18], pivot: [0.6, 0.16, -0.65], center: [0, 0.14, 0], rot: [0, 0, -0.35], paint: coral(2) },
        { name: 'corail3', parent: 'shell', geo: 'corail0', size: [0.2, 0.42, 0.2], pivot: [-0.55, 0.16, 0.55], center: [0, 0.2, 0], rot: [0.2, 0, 0.3] },
        { name: 'head', parent: 'body', size: [1.0, 0.74, 0.76], pivot: [0, -0.02, 0.95], center: [0, 0, 0.36], paint: head },
        { name: 'jaw', parent: 'head', size: [0.92, 0.24, 0.72], pivot: [0, -0.36, 0.04], center: [0, -0.1, 0.34], paint: jaw },
        { name: 'tuskL', parent: 'jaw', geo: 'defense', size: [0.12, 0.42, 0.12], pivot: [0.36, 0.02, 0.62], center: [0, 0.18, 0], rot: [0.25, 0, -0.15], paint: () => tusk },
        { name: 'tuskR', parent: 'jaw', geo: 'defense', size: [0.12, 0.42, 0.12], pivot: [-0.36, 0.02, 0.62], center: [0, 0.18, 0], rot: [0.25, 0, 0.15] },
        { name: 'lidL', parent: 'head', geo: 'paupiere', size: [0.24, 0.16, 0.04], pivot: [0.28, 0.14, 0.75], paint: lid },
        { name: 'lidR', parent: 'head', geo: 'paupiere', size: [0.24, 0.16, 0.04], pivot: [-0.28, 0.14, 0.75] },
        { name: 'flipFL', parent: 'body', geo: 'nageoireA', size: [0.8, 0.16, 0.5], pivot: [0.82, -0.3, 0.55], center: [0.38, 0, 0], paint: flipper },
        { name: 'flipFR', parent: 'body', geo: 'nageoireA', size: [0.8, 0.16, 0.5], pivot: [-0.82, -0.3, 0.55], center: [-0.38, 0, 0] },
        { name: 'flipBL', parent: 'body', geo: 'nageoireB', size: [0.56, 0.14, 0.4], pivot: [0.78, -0.34, -0.7], center: [0.26, 0, 0], paint: flipper },
        { name: 'flipBR', parent: 'body', geo: 'nageoireB', size: [0.56, 0.14, 0.4], pivot: [-0.78, -0.34, -0.7], center: [-0.26, 0, 0] },
        { name: 'tail', parent: 'body', size: [0.6, 0.4, 0.8], pivot: [0, -0.1, -0.95], center: [0, 0, -0.38], paint: skin },
      ],
    };
  }

  // --- Sirène déchue ------------------------------------------------------------------------------

  function sirene_dechue() {
    const skin = rgb(0x9ac4bc), shade = rgb(0x6e9a94), hair = rgb(0x1e3a2e), kelp = rgb(0x2e5a3a);
    const scaleA = rgb(0x2a8a86), scaleB = rgb(0x175a5e), scaleC = rgb(0x0e3a40), crown = rgb(0x8a7a4a), verdigris = rgb(0x4aa08a);
    const eye = rgb(0xb8fff0), pearl = rgb(0xf0ece0);
    const scales = (p) => {
      // Écailles en quinconce, plus sombres vers la nageoire, quelques-unes arrachées.
      const row = Math.floor(p.my * 22), col = Math.floor((p.mx + p.mz) * 22 + (row % 2) * 0.5);
      const h = hash(row, col, 0, 801);
      const base = mix(scaleA, scaleC, Math.min(1, Math.max(0, (1.05 - p.my) * 1.1)));
      if (h > 0.93) return mul(scaleC, 0.7);
      if (((p.my * 22) % 1) < 0.25) return mul(base, 0.78);
      return h > 0.6 ? mix(base, scaleB, 0.5) : base;
    };
    const nacre = rgb(0xe8d0d8), nacreDark = rgb(0xb89aa8);
    const torso = (p) => {
      // Collier de perles au ras du cou, deux coquilles Saint-Jacques nacrées en guise de bustier.
      if (p.face === 'pz' && p.y > 0.15 && p.y < 0.19 && Math.abs(p.x) < 0.14) return Math.round(p.x * 50) % 2 ? lit(pearl, 0.8) : mix(skin, shade, 0.4);
      if (p.face === 'pz' && p.y < 0.06 && p.y > -0.08) {
        const cx = Math.abs(p.x) - 0.095;
        if (Math.abs(cx) < 0.075 - Math.max(0, p.y + 0.08) * 0.35) {
          const rib = Math.round(Math.atan2(cx, -(p.y + 0.09)) * 5) % 2 === 0;           // côtes rayonnantes
          return rib ? nacre : nacreDark;
        }
      }
      if (p.face === 'pz' && Math.abs(p.y + 0.02) < 0.012 && Math.abs(p.x) < 0.2) return mix(kelp, hair, 0.5); // cordon d'algue
      return mix(skin, shade, n3(p, 10, 805) * 0.6);
    };
    const face = (p) => {
      if (p.face !== 'pz') return p.face === 'nz' || p.face === 'py' ? mix(hair, kelp, n3(p, 14, 807)) : mix(skin, shade, 0.3);
      // Beau visage : grands yeux pâles et lumineux, lèvres sombres.
      if (p.y > 0.0 && p.y < 0.07 && Math.abs(Math.abs(p.x) - 0.08) < 0.04) return Math.abs(Math.abs(p.x) - 0.08) < 0.015 ? lit([255, 255, 255]) : lit(eye);
      if (p.y < -0.08 && p.y > -0.12 && Math.abs(p.x) < 0.05) return rgb(0x3a5a64);
      if (p.y > 0.12) return mix(hair, kelp, n3(p, 14, 807));
      return mix(skin, shade, n3(p, 12, 809) * 0.4);
    };
    const horror = (p) => {
      // Vrai visage : orbites creuses au fond rouge, bouche fendue jusqu'aux oreilles, dents en aiguilles.
      if (p.y > -0.02 && p.y < 0.09 && Math.abs(Math.abs(p.x) - 0.08) < 0.05) return Math.abs(Math.abs(p.x) - 0.08) < 0.02 && p.y > 0.02 && p.y < 0.06 ? lit([255, 60, 60]) : rgb(0x050808);
      if (p.y < -0.04 && p.y > -0.16 && Math.abs(p.x) < 0.15) {
        if ((p.y > -0.07 || p.y < -0.13) && Math.round(p.x * 60) % 2 === 0) return rgb(0xe8e8d8);
        return rgb(0x180406);
      }
      if (p.y > 0.12) return mix(hair, kelp, n3(p, 14, 807));
      return mix(rgb(0x5a7a74), rgb(0x2a3a3a), n3(p, 16, 811));
    };
    const hairPaint = (p) => {
      const n = n3(p, 18, 813);
      if (px(p, 30, 815) > 0.97) return lit(verdigris, 0.7);   // petits coquillages luisants dans la chevelure
      return n > 0.6 ? kelp : n < 0.25 ? mul(hair, 0.7) : hair;
    };
    const crownPaint = (p) => {
      if (p.face === 'pz' && p.y > -0.01 && Math.abs(p.x) < 0.04) return lit(rgb(0x7af0d8));  // gemme
      if (p.j === 0 && p.i % 3 === 1) return mix(crown, verdigris, 0.3);
      return n3(p, 26, 817) > 0.55 ? verdigris : crown;                                    // bronze vert-de-grisé
    };
    const fluke = (p) => {
      const ray = Math.round(p.mx * 30) % 3 === 0;
      if (px(p, 20, 819) > 0.88 && p.y < 0) return mul(scaleC, 0.5);                  // déchirures
      return ray ? lit(rgb(0x4ae0c8), 0.55) : mix(scaleB, scaleC, 0.5);
    };
    const arm = (p) => (p.y < -0.14 ? mix(shade, scaleC, 0.4) : mix(skin, shade, n3(p, 10, 821) * 0.5));
    return {
      kind: 'sirene', density: 32, atlas: 256,
      parts: [
        { name: 'hips', size: [0.38, 0.28, 0.26], pivot: [0, 1.05, 0], paint: scales },
        { name: 'torso', parent: 'hips', size: [0.42, 0.44, 0.22], pivot: [0, 0.14, 0], center: [0, 0.22, 0], paint: torso },
        { name: 'head', parent: 'torso', size: [0.34, 0.34, 0.32], pivot: [0, 0.44, 0], center: [0, 0.17, 0], paint: face },
        { name: 'visage', parent: 'head', size: [0.34, 0.34, 0.02], pivot: [0, 0.17, 0.17], paint: horror },
        { name: 'crown', parent: 'head', size: [0.36, 0.1, 0.34], pivot: [0, 0.38, 0], paint: crownPaint },
        { name: 'hair', parent: 'head', size: [0.4, 0.46, 0.12], pivot: [0, 0.3, -0.17], center: [0, -0.2, 0], paint: hairPaint },
        { name: 'meche0', parent: 'hair', geo: 'meche', size: [0.12, 0.56, 0.06], pivot: [0.12, -0.42, -0.02], center: [0, -0.28, 0], paint: hairPaint },
        { name: 'meche1', parent: 'hair', geo: 'meche', size: [0.12, 0.56, 0.06], pivot: [-0.1, -0.42, -0.02], center: [0, -0.28, 0] },
        { name: 'meche2', parent: 'hair', geo: 'meche', size: [0.12, 0.56, 0.06], pivot: [0.01, -0.44, -0.04], center: [0, -0.28, 0] },
        { name: 'hairL', parent: 'head', geo: 'mecheCote', size: [0.06, 0.5, 0.2], pivot: [0.2, 0.3, -0.02], center: [0, -0.25, 0], paint: hairPaint },
        { name: 'hairR', parent: 'head', geo: 'mecheCote', size: [0.06, 0.5, 0.2], pivot: [-0.2, 0.3, -0.02], center: [0, -0.25, 0] },
        { name: 'armL', parent: 'torso', geo: 'bras', size: [0.1, 0.42, 0.1], pivot: [0.26, 0.4, 0], center: [0, -0.2, 0], rot: [0, 0, 0.15], paint: arm },
        { name: 'armR', parent: 'torso', geo: 'bras', size: [0.1, 0.42, 0.1], pivot: [-0.26, 0.4, 0], center: [0, -0.2, 0], rot: [0, 0, -0.15] },
        { name: 'tail1', parent: 'hips', size: [0.32, 0.4, 0.24], pivot: [0, -0.12, 0], center: [0, -0.2, 0], paint: scales },
        { name: 'tail2', parent: 'tail1', size: [0.24, 0.36, 0.2], pivot: [0, -0.38, 0], center: [0, -0.18, 0], rot: [-0.35, 0, 0], paint: scales },
        { name: 'tail3', parent: 'tail2', size: [0.16, 0.3, 0.16], pivot: [0, -0.34, 0], center: [0, -0.15, 0], rot: [-0.45, 0, 0], paint: scales },
        { name: 'fluke', parent: 'tail3', size: [0.56, 0.22, 0.04], pivot: [0, -0.28, 0], center: [0, -0.1, 0], paint: fluke },
      ],
    };
  }

  // --- Le Léviathan -------------------------------------------------------------------------------

  const LEV = {
    scale: rgb(0x175a5a), scaleDark: rgb(0x0a2e34), plate: rgb(0x2a7466), belly: rgb(0x9ab89a),
    bone: rgb(0xe0d6b8), glowC: rgb(0x38f0c8), eye: rgb(0x8afff0), gum: rgb(0x5a1620), deep: rgb(0x061418),
  };
  /** Écailles du Léviathan : rangées imbriquées, crêtes plus claires, rayures lumineuses tous les ~3 blocs. */
  function levScales(p, stripe = true) {
    const row = Math.floor(p.my * 14 + 0.5), col = Math.floor((p.mx + p.mz) * 14 + (row % 2) * 0.5);
    const h = hash(row, col, 3, 901);
    if (stripe && (p.face === 'px' || p.face === 'nx') && Math.abs(p.y) < 0.05 && Math.round(p.mz * 10) % 3 === 0) return lit(LEV.glowC, 0.9);
    if (p.face === 'ny') return mix(LEV.belly, LEV.scale, (Math.round(p.mz * 12) % 2) * 0.25);
    const edge = ((p.my * 14 + 0.5) % 1) < 0.22;
    const base = h > 0.7 ? LEV.plate : h < 0.15 ? LEV.scaleDark : LEV.scale;
    return edge ? mul(base, 0.7) : base;
  }

  function leviathan() {
    const head = (p) => {
      if (side(p) && p.z > 0.06 && p.z < 0.3 && p.y > 0.02 && p.y < 0.2) {
        const core = p.z > 0.14 && p.z < 0.22 && p.y > 0.07 && p.y < 0.15;
        return core ? lit([240, 255, 250]) : lit(LEV.eye);
      }
      if (side(p) && p.z > -0.02 && p.z < 0.38 && p.y > 0.2) return LEV.deep;          // arcade sourcilière
      if (p.face === 'py' && Math.abs(p.x) < 0.06) return lit(LEV.glowC, 0.8);          // ligne de crête
      return levScales(p, false);
    };
    const snout = (p) => {
      if (p.face === 'ny' || (p.face === 'pz' && p.y < -0.12)) return Math.round((p.x + 1) * 26) % 2 ? LEV.bone : LEV.gum; // crocs
      if (p.face === 'pz' && p.y > 0.04 && Math.abs(Math.abs(p.x) - 0.18) < 0.05) return LEV.deep; // naseaux
      if (p.face === 'py' && Math.abs(p.x) < 0.05) return lit(LEV.glowC, 0.8);
      return levScales(p, false);
    };
    const jaw = (p) => {
      if (p.face === 'py') {
        const edge = Math.abs(p.x) > 0.3 || p.z > 0.58;
        return edge ? (Math.round((p.x + p.z + 2) * 26) % 2 ? LEV.bone : LEV.gum) : mix(LEV.gum, LEV.deep, n3(p, 10, 903));
      }
      if (side(p) && p.y > -0.02 && Math.round(p.mz * 10) % 2 === 0) return lit(LEV.glowC, 0.85); // pointillés lumineux sur la mâchoire
      return p.face === 'ny' ? LEV.belly : levScales(p, false);
    };
    const horn = (p) => mix(LEV.bone, rgb(0x8a8068), Math.min(1, Math.max(0, -p.z * 1.2 + 0.3)) * 0.8 + n3(p, 30, 905) * 0.2);
    const frill = (p) => {
      const ray = Math.round(p.mz * 26) % 3 === 0 || Math.round(p.my * 26) % 4 === 0;
      return ray ? lit(LEV.glowC, 0.75) : mix(LEV.scaleDark, LEV.plate, 0.4);
    };
    const barbel = (p) => (p.z < -0.18 ? lit(LEV.glowC) : mix(LEV.plate, LEV.bone, 0.3));
    return {
      kind: 'leviathan', density: 18, atlas: 256,
      parts: [
        { name: 'neck', size: [0.92, 0.82, 0.8], pivot: [0, 0.56, -0.2], paint: (p) => levScales(p) },
        { name: 'head', parent: 'neck', size: [1.0, 0.62, 0.96], pivot: [0, 0.08, 0.34], center: [0, 0, 0.48], paint: head },
        { name: 'snout', parent: 'head', size: [0.7, 0.4, 0.64], pivot: [0, 0, 0.96], center: [0, -0.02, 0.32], paint: snout },
        { name: 'jaw', parent: 'head', size: [0.84, 0.22, 1.5], pivot: [0, -0.3, 0.12], center: [0, -0.06, 0.72], paint: jaw },
        { name: 'fangL', parent: 'snout', geo: 'croc', size: [0.08, 0.24, 0.08], pivot: [0.26, -0.22, 0.5], center: [0, -0.1, 0], paint: () => LEV.bone },
        { name: 'fangR', parent: 'snout', geo: 'croc', size: [0.08, 0.24, 0.08], pivot: [-0.26, -0.22, 0.5], center: [0, -0.1, 0] },
        { name: 'hornL', parent: 'head', geo: 'corne', size: [0.18, 0.18, 1.0], pivot: [0.36, 0.28, 0.2], center: [0, 0, -0.5], rot: [0.55, 0.3, 0], paint: horn },
        { name: 'hornR', parent: 'head', geo: 'corne', size: [0.18, 0.18, 1.0], pivot: [-0.36, 0.28, 0.2], center: [0, 0, -0.5], rot: [0.55, -0.3, 0] },
        { name: 'hornTipL', parent: 'hornL', geo: 'cornePointe', size: [0.1, 0.1, 0.6], pivot: [0, 0, -0.95], center: [0, 0, -0.3], rot: [0.5, 0, 0], paint: horn },
        { name: 'hornTipR', parent: 'hornR', geo: 'cornePointe', size: [0.1, 0.1, 0.6], pivot: [0, 0, -0.95], center: [0, 0, -0.3], rot: [0.5, 0, 0] },
        { name: 'horn2L', parent: 'head', geo: 'corne2', size: [0.1, 0.1, 0.5], pivot: [0.46, 0.12, 0.3], center: [0, 0, -0.25], rot: [0.2, 0.5, 0], paint: horn },
        { name: 'horn2R', parent: 'head', geo: 'corne2', size: [0.1, 0.1, 0.5], pivot: [-0.46, 0.12, 0.3], center: [0, 0, -0.25], rot: [0.2, -0.5, 0] },
        { name: 'crest', parent: 'head', size: [0.05, 0.36, 1.0], pivot: [0, 0.31, 0.2], center: [0, 0.16, -0.3], paint: frill },
        { name: 'frillL', parent: 'head', geo: 'collerette', size: [0.04, 0.56, 0.46], pivot: [0.5, 0, 0.08], center: [0, 0, -0.22], rot: [0, 0.55, 0], paint: frill },
        { name: 'frillR', parent: 'head', geo: 'collerette', size: [0.04, 0.56, 0.46], pivot: [-0.5, 0, 0.08], center: [0, 0, -0.22], rot: [0, -0.55, 0] },
        { name: 'barbelL', parent: 'snout', geo: 'barbillon', size: [0.04, 0.04, 0.7], pivot: [0.32, -0.12, 0.3], center: [0, 0, -0.35], rot: [0.15, 0.35, 0], paint: barbel },
        { name: 'barbelR', parent: 'snout', geo: 'barbillon', size: [0.04, 0.04, 0.7], pivot: [-0.32, -0.12, 0.3], center: [0, 0, -0.35], rot: [0.15, -0.35, 0] },
      ],
    };
  }

  /** Anneau du corps du Léviathan (posé par render/abyssFX.js) : plaques, nageoire dorsale, ailerons. */
  function leviathan_anneau() {
    const fin = (p) => (Math.round(p.mz * 26) % 3 === 0 ? lit(LEV.glowC, 0.7) : mix(LEV.scaleDark, LEV.plate, 0.35));
    const spine = (p) => mix(LEV.bone, rgb(0x8a8068), Math.max(0, p.y * 2));
    return {
      kind: 'leviathan_corps', density: 18, atlas: 256,
      parts: [
        { name: 'body', size: [0.9, 0.8, 1.0], pivot: [0, 0, 0], paint: (p) => levScales(p) },
        { name: 'dorsal', parent: 'body', size: [0.05, 0.42, 0.8], pivot: [0, 0.4, -0.05], center: [0, 0.2, 0], rot: [-0.25, 0, 0], paint: fin },
        { name: 'epine', parent: 'body', size: [0.12, 0.3, 0.12], pivot: [0, 0.4, 0.3], center: [0, 0.14, 0], rot: [-0.4, 0, 0], paint: spine },
        { name: 'finL', parent: 'body', geo: 'aileron', size: [0.5, 0.04, 0.42], pivot: [0.45, -0.2, 0.1], center: [0.24, 0, -0.1], rot: [0, 0, -0.35], paint: fin },
        { name: 'finR', parent: 'body', geo: 'aileron', size: [0.5, 0.04, 0.42], pivot: [-0.45, -0.2, 0.1], center: [-0.24, 0, -0.1], rot: [0, 0, 0.35] },
      ],
    };
  }

  /** Bout de la queue du Léviathan : nageoire caudale en éventail, lumineuse. */
  function leviathan_queue() {
    const fan = (p) => {
      const ray = Math.round((Math.atan2(p.y, -p.z) + 2) * 9) % 2 === 0;
      return ray ? lit(LEV.glowC, 0.85) : mix(LEV.scaleDark, LEV.plate, 0.4 + 0.3 * n3(p, 16, 907));
    };
    return {
      kind: 'leviathan_corps', density: 18, atlas: 256,
      parts: [
        { name: 'body', size: [0.6, 0.56, 1.0], pivot: [0, 0, 0], paint: (p) => levScales(p) },
        { name: 'dorsal', parent: 'body', size: [0.05, 1.3, 0.9], pivot: [0, 0, -0.5], center: [0, 0, -0.42], paint: fan },
        { name: 'epine', parent: 'body', size: [0.04, 0.2, 0.6], pivot: [0, 0.3, 0], center: [0, 0.08, 0], paint: fan },
      ],
    };
  }

  /** Jet de pression : eau comprimée, cœur blanc, coque translucide, filets d'écume. */
  function jet_pression() {
    const core = (p) => (p.face === 'pz' && p.i === 1 ? lit([255, 255, 255]) : lit(rgb(0xc8f8ff), 0.95));
    return {
      kind: 'projectile', density: 24,
      parts: [
        { name: 'ball', size: [0.3, 0.3, 0.3], pivot: [0, 0, 0], paint: core },
        { name: 'halo', size: [0.52, 0.52, 0.52], pivot: [0, 0, 0], shell: true, paint: (p) => lit(p.i % 2 ? rgb(0x6ad8ff) : rgb(0x3aa0e0), 0.8) },
        { name: 'ecume', size: [0.14, 0.14, 0.14], pivot: [0.18, 0.2, -0.1], paint: () => lit([240, 255, 255]) },
      ],
    };
  }

  return { traqueur, meduse_royale, colosse, sirene_dechue, leviathan, leviathan_anneau, leviathan_queue, jet_pression };
}

/** Animations propres aux créatures des abysses. Rend true si le modèle a été animé. */
export function animateAbyss(model, s, P, swing, hit) {
  const t = s.time ?? 0;
  const pitch = (k = 0.18) => Math.max(-0.6, Math.min(0.6, -(s.vy ?? 0) * k));
  switch (model.kind) {
    case 'traqueur': {
      // Ondulation d'anguille : l'onde court de la tête à la nageoire, plus ample et plus vive en chasse.
      const sp = 3 + (s.amount ?? 0) * 6, amp = 0.18 + (s.amount ?? 0) * 0.25;
      P.body.rotation.y = Math.sin(t * sp) * amp * 0.25;
      P.body.rotation.x = pitch();
      P.tail1.rotation.y = Math.sin(t * sp - 0.9) * amp;
      P.tail2.rotation.y = Math.sin(t * sp - 1.8) * amp * 1.3;
      P.tail3.rotation.y = Math.sin(t * sp - 2.7) * amp * 1.6;
      P.fin.rotation.y = Math.sin(t * sp - 3.4) * amp * 1.2;
      P.head.rotation.y = -P.body.rotation.y * 0.8 + (s.headYaw ?? 0) * 0.4;
      P.jaw.rotation.x = 0.08 + hit * 0.9 + Math.max(0, Math.sin(t * 0.7)) ** 8 * 0.3;
      P.finL.rotation.z = -0.3 + Math.sin(t * 4) * 0.25;
      P.finR.rotation.z = 0.3 - Math.sin(t * 4) * 0.25;
      P.dorsal.rotation.z = Math.sin(t * sp - 0.5) * 0.12;
      return true;
    }
    case 'meduse_royale': {
      // Pulsation : la cloche se contracte d'un coup (poussée), puis se relâche lentement ; les filaments
      // traînent derrière avec un retard qui grandit vers leurs pointes.
      const ph = (t * 0.55) % 1;
      const c = ph < 0.25 ? Math.sin((ph / 0.25) * Math.PI / 2) : Math.cos(((ph - 0.25) / 0.75) * Math.PI / 2);
      P.bell.scale.set(1 - c * 0.16, 1 + c * 0.12, 1 - c * 0.16);
      P.bell.position.y = P.bell.userData.pos[1] + Math.sin(t * 0.8) * 0.06;
      P.rim.scale.set(1 - c * 0.2, 1, 1 - c * 0.2);
      P.dome.rotation.y = t * 0.3;
      P.gem.rotation.y = t * 1.6;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2, w = t * 1.7 + k * 0.8;
        const out = 0.12 + c * 0.25;
        P[`fil${k}a`].rotation.set(Math.sin(a) * out + Math.sin(w) * 0.12, 0, -Math.cos(a) * out + Math.cos(w) * 0.12);
        P[`fil${k}b`].rotation.set(Math.sin(w - 0.8) * 0.25, 0, Math.cos(w - 0.8) * 0.25);
        P[`fil${k}c`].rotation.set(Math.sin(w - 1.6) * 0.35 + hit * 0.4, 0, Math.cos(w - 1.6) * 0.35);
      }
      for (let k = 0; k < 4; k++) {
        const w = t * 1.2 + k * 1.6;
        P[`bras${k}`].rotation.set(Math.sin(w) * 0.15, w * 0.2, Math.cos(w) * 0.15);
        P[`bras${k}b`].rotation.set(Math.sin(w - 1) * 0.3, 0, Math.cos(w - 1) * 0.3);
      }
      return true;
    }
    case 'colosse': {
      const sleep = s.sleep ?? 0, cast = s.cast ?? 0;
      const breath = Math.sin(t * 0.9);
      P.body.scale.set(1 + breath * 0.015, 1 + breath * 0.03, 1);
      P.body.rotation.x = sleep ? 0 : pitch(0.08) - cast * 0.25;
      // Paupières : closes en dormant (et un battement de temps en temps quand il est éveillé).
      const blink = sleep ? 1 : (Math.sin(t * 0.5) > 0.985 ? 1 : 0);
      P.lidL.scale.y = P.lidR.scale.y = Math.max(0.01, blink);
      P.head.rotation.x = sleep ? 0.28 + breath * 0.03 : -cast * 0.5 + (s.headPitch ?? 0) * -0.3;
      P.head.rotation.y = sleep ? 0 : (s.headYaw ?? 0) * 0.5;
      P.jaw.rotation.x = sleep ? 0.02 : 0.1 + hit * 0.7 + cast * 0.5;
      // Brasse lente des nageoires (immobiles quand il dort), bras levés pour l'onde de choc.
      const stroke = sleep ? 0 : Math.sin(t * (1.6 + (s.amount ?? 0) * 1.5)) * (0.35 + (s.amount ?? 0) * 0.3);
      P.flipFL.rotation.z = stroke + cast * 0.9 - (sleep ? 0.15 : 0);
      P.flipFR.rotation.z = -stroke - cast * 0.9 + (sleep ? 0.15 : 0);
      P.flipFL.rotation.y = P.flipFR.rotation.y = 0;
      P.flipBL.rotation.z = -stroke * 0.7;
      P.flipBR.rotation.z = stroke * 0.7;
      P.tail.rotation.y = sleep ? Math.sin(t * 0.4) * 0.05 : Math.sin(t * 1.4) * 0.3;
      for (const [k, name] of ['corail0', 'corail1', 'corail2', 'corail3'].entries()) {
        const r = P[name].userData.rest;
        P[name].rotation.z = r[2] + Math.sin(t * 1.1 + k * 1.7) * 0.08;
      }
      return true;
    }
    case 'sirene': {
      // Elle ondule debout dans l'eau ; la queue bat, la chevelure flotte. Quand elle chante, les bras
      // s'ouvrent ; son vrai visage apparaît quand elle se dévoile (anger).
      const reveal = (s.anger ?? 0) > 0.5, lure = s.lure ?? 0;
      const w = t * 2.2;
      P.hips.position.y = P.hips.userData.pos[1] + Math.sin(t * 1.3) * 0.06;
      P.hips.rotation.x = pitch(0.1) + Math.sin(w) * 0.05;
      P.tail1.rotation.x = Math.sin(w - 0.6) * 0.18;
      P.tail2.rotation.x = -0.35 + Math.sin(w - 1.2) * 0.3;
      P.tail3.rotation.x = -0.45 + Math.sin(w - 1.8) * 0.4;
      P.fluke.rotation.x = Math.sin(w - 2.4) * 0.5;
      P.torso.rotation.x = -Math.sin(w) * 0.05 + (reveal ? 0.25 : 0);
      P.head.rotation.x = (reveal ? -0.2 : 0) - (s.headPitch ?? 0) * 0.6;
      P.head.rotation.y = (s.headYaw ?? 0) * 0.8;
      P.hair.rotation.x = 0.35 + Math.sin(t * 1.1) * 0.15 + (reveal ? 0.5 : 0);
      for (let k = 0; k < 3; k++) {
        P[`meche${k}`].rotation.x = Math.sin(t * 1.4 + k) * 0.25 + (reveal ? 0.4 : 0);
        P[`meche${k}`].rotation.z = Math.sin(t * 0.9 + k * 2) * 0.2 + (reveal ? (k - 1) * 0.5 : 0);
      }
      const open = Math.max(lure, reveal ? 1 : 0);
      P.armL.rotation.z = 0.15 + open * (0.9 + Math.sin(t * 2) * 0.15);
      P.armR.rotation.z = -0.15 - open * (0.9 + Math.sin(t * 2 + 1) * 0.15);
      P.armL.rotation.x = P.armR.rotation.x = -hit * 1.6 - (reveal ? 0.5 : 0);
      P.visage.scale.setScalar(reveal ? 1 : 0.001);
      P.hairL.rotation.z = 0.08 + Math.sin(t * 1.2) * 0.08 + (reveal ? 0.6 : 0);
      P.hairR.rotation.z = -0.08 - Math.sin(t * 1.2 + 1) * 0.08 - (reveal ? 0.6 : 0);
      P.crown.rotation.z = Math.sin(t * 0.7) * 0.05 + 0.08;
      return true;
    }
    case 'leviathan': {
      // Tête : gueule qui s'ouvre (attaque, rugissement, élan de charge), collerettes qui battent,
      // barbillons qui flottent, crête qui ondule.
      const roar = Math.max(hit, s.cast ?? 0, s.roar ?? 0);
      P.neck.rotation.x = pitch(0.06);
      P.jaw.rotation.x = 0.06 + roar * 0.75 + Math.sin(t * 0.8) * 0.03;
      P.head.rotation.x = -roar * 0.25;
      P.head.rotation.y = (s.headYaw ?? 0) * 0.3;
      P.frillL.rotation.y = 0.55 + Math.sin(t * 3) * 0.18 + roar * 0.4;
      P.frillR.rotation.y = -0.55 - Math.sin(t * 3) * 0.18 - roar * 0.4;
      P.barbelL.rotation.y = 0.35 + Math.sin(t * 1.7) * 0.25;
      P.barbelR.rotation.y = -0.35 - Math.sin(t * 1.7 + 0.5) * 0.25;
      P.barbelL.rotation.x = P.barbelR.rotation.x = 0.15 + Math.sin(t * 1.3) * 0.2;
      P.crest.rotation.z = Math.sin(t * 2.4) * 0.08;
      return true;
    }
    case 'leviathan_corps': {
      if (P.finL) {
        P.finL.rotation.z = -0.35 + Math.sin(t * 2.2) * 0.3;
        P.finR.rotation.z = 0.35 - Math.sin(t * 2.2) * 0.3;
      }
      if (P.dorsal) P.dorsal.rotation.y = Math.sin(t * 2.6) * 0.15;
      return true;
    }
    default:
      return false;
  }
}
