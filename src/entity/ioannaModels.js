// Modèles des créatures d'Ιωάννa (dimension des neuf biomes). Chaque créature cache une référence à la
// chanteuse : chiens Toulouse et Myron, cochon Piggy Smallz, lapin masqué de « dangerous woman », livre
// rancunier de « thank u, next », casque de Lacuna (« eternal sunshine »), bulle de Glinda, singe ailé
// d'Oz, la grand-mère Nonna, Clémentine aux cheveux bleus… Tout en pavés peints, comme le reste du jeu.
//
// Le module ne dépend pas de models.js : celui-ci lui passe sa boîte à outils (`kit`) et ajoute les
// définitions rendues à sa table ; les animations propres (`disque`, `nuage_pleurs`, `bulle`, `comete`,
// `diva`, `epine`, `projectile`) passent par `animateIoanna`.

/**
 * @param kit { rgb, mix, mul, hash, vnoise, eyes, glow, headPainter, legPainter, armPainter, person, quadAnimal, SKINS }
 * @returns { type: (key) => définition }
 */
export function ioannaModels(kit) {
  const { rgb, mix, mul, hash, vnoise, eyes, glow, headPainter, legPainter, armPainter, person, quadAnimal, SKINS } = kit;
  const lit = (c, k = 1) => [c[0] * k, c[1] * k, c[2] * k, 1];
  const fur = (c, seed, k = 0.9, f = 9) => (p) => (vnoise(p.mx * f, p.my * f, p.mz * f, seed) > 0.68 ? mul(c, k) : c);

  // --- Gentils ----------------------------------------------------------------------------------

  /** Toulouse : petit chien tricolore (beagle et chihuahua), oreilles tombantes, médaille cœur rose. */
  function toulouse() {
    const tan = rgb(0xc8884a), white = rgb(0xf4eee4), black = rgb(0x2a2220), pink = rgb(0xf08ab0);
    const coat = (p) => {
      if (p.my < 0.3 || (p.face === 'pz' && p.my < 0.42)) return white;                      // ventre, poitrail
      if (p.face === 'py' && p.mz < 0.08 && p.mz > -0.2) return black;                       // selle noire
      if ((p.face === 'px' || p.face === 'nx') && p.my > 0.38 && p.mz < 0.06 && p.mz > -0.18) return mul(black, 1.2);
      return fur(tan, 1101)(p);
    };
    return quadAnimal({
      density: 32, bodyY: 0.36, body: [0.24, 0.22, 0.46], head: [0.22, 0.2, 0.2], headAt: [0.5, 0.2],
      leg: [0.07, 0.26], legX: 0.07, legZ: 0.16, coat, eye: rgb(0x1a1210), eyeRow: 2,
      headPaint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.035 ? white : p.face === 'py' && Math.abs(p.x) < 0.03 ? white : tan),
      snout: [0.1, 0.08, 0.08], snoutY: -0.04, snoutPaint: (p) => (p.face === 'pz' && p.y > 0.01 ? black : white),
      legPaint: (p) => (p.y < -0.18 ? white : tan),
      tail: [0.05, 0.2, 0.05], tailRot: -0.7, tailY: 0.44, tailPaint: (p) => (p.y < -0.12 ? white : tan),
      extras: [
        { name: 'earL', parent: 'head', geo: 'oreille', size: [0.04, 0.16, 0.1], pivot: [0.12, 0.06, 0.04], center: [0, -0.07, 0], rot: [0, 0, 0.15], paint: () => mul(tan, 0.75) },
        { name: 'earR', parent: 'head', geo: 'oreille', size: [0.04, 0.16, 0.1], pivot: [-0.12, 0.06, 0.04], center: [0, -0.07, 0], rot: [0, 0, -0.15] },
        { name: 'collier', parent: 'body', size: [0.26, 0.05, 0.06], pivot: [0, 0.07, 0.21], paint: () => pink },
        { name: 'medaille', parent: 'collier', size: [0.05, 0.05, 0.02], pivot: [0, -0.05, 0.04], paint: (p) => (p.face === 'pz' && p.j === 0 && p.i !== 1 ? lit(pink, 1.2) : lit(rgb(0xffd0e0))) },
      ],
    });
  }

  /** Myron : petit chien blanc tout bouclé, nœud lilas sur la tête, médaille dorée. */
  function myron() {
    const white = rgb(0xf6f2ec), cream = rgb(0xe8dccb), lilac = rgb(0xc8a0f0), gold = rgb(0xf0c850);
    const curls = (p) => {
      const n = vnoise(p.mx * 26, p.my * 26, p.mz * 26, 1111);
      return n > 0.66 ? cream : n < 0.2 ? mul(white, 1.03) : white;
    };
    return quadAnimal({
      density: 32, bodyY: 0.32, body: [0.26, 0.24, 0.4], head: [0.24, 0.22, 0.22], headAt: [0.48, 0.18],
      leg: [0.08, 0.22], legX: 0.08, legZ: 0.13, coat: curls, eye: rgb(0x14100c), eyeRow: 3, eyeInset: 1,
      snout: [0.1, 0.07, 0.06], snoutPaint: (p) => (p.face === 'pz' && p.y > 0.01 && Math.abs(p.x) < 0.02 ? rgb(0x2a2220) : curls(p)),
      ear: [0.08, 0.14, 0.06], earTilt: 2.6, earPaint: curls,
      tail: [0.08, 0.14, 0.08], tailRot: -1.1, tailY: 0.42, tailPaint: curls,
      extras: [
        { name: 'noeud', parent: 'head', size: [0.16, 0.06, 0.05], pivot: [0.05, 0.12, 0.02], rot: [0, 0, 0.2], paint: (p) => (Math.abs(p.x) < 0.02 ? mul(lilac, 0.8) : lilac) },
        { name: 'collier', parent: 'body', size: [0.28, 0.04, 0.05], pivot: [0, 0.08, 0.19], paint: () => mul(lilac, 0.75) },
        { name: 'medaille', parent: 'collier', size: [0.05, 0.05, 0.02], pivot: [0, -0.04, 0.03], paint: (p) => lit(gold, p.i === 1 && p.j === 1 ? 1.2 : 0.95) },
      ],
    });
  }

  /** Cochonnet Smallz : mini cochon rose tacheté, groin tout rond, petite couronne d'or penchée. */
  function cochonnet_smallz() {
    const pink = rgb(0xf4b0b8), dark = rgb(0x8a5a5e), snout = rgb(0xf08a98), gold = rgb(0xf4cc4a);
    const coat = (p) => (vnoise(p.mx * 7 + 4, p.my * 7, p.mz * 7, 1121) > 0.74 ? dark : vnoise(p.mx * 20, p.my * 20, p.mz * 20, 1123) > 0.7 ? mul(pink, 0.94) : pink);
    return quadAnimal({
      density: 32, bodyY: 0.24, body: [0.3, 0.24, 0.42], head: [0.24, 0.22, 0.18], headAt: [0.3, 0.2],
      leg: [0.07, 0.14], legX: 0.09, legZ: 0.14, coat, eye: rgb(0x1a1010), eyeRow: 2, eyeInset: 1,
      snout: [0.12, 0.09, 0.05], snoutPaint: (p) => (p.face === 'pz' && p.j === 1 && (p.i === 1 || p.i === p.W - 2) ? rgb(0x6a2a32) : snout),
      ear: [0.07, 0.08, 0.03], earTilt: 0.6, earPaint: () => mul(pink, 0.9),
      tail: [0.03, 0.08, 0.03], tailRot: -0.9, tailY: 0.3, tailPaint: () => snout,
      legPaint: (p) => (p.y < -0.1 ? rgb(0x6a4448) : pink),
      extras: [
        {
          name: 'couronne', parent: 'head', size: [0.12, 0.06, 0.1], pivot: [0.04, 0.13, 0.04], rot: [0, 0.3, 0.25],
          paint: (p) => (p.face === 'pz' && p.j === 0 && p.i % 2 === 0 ? lit(rgb(0xff5a8a)) : p.face === 'py' ? mul(gold, 0.7) : lit(gold, 0.95)),
        },
      ],
    });
  }

  /** Chat de velours : chat bordeaux au pelage velouté, serre-tête à nœud lilas et collier de perles. */
  function chat_velours() {
    const velvet = rgb(0x6a1e34), sheen = rgb(0x9a3a54), lilac = rgb(0xd0b0f4), pearl = rgb(0xf4eee8);
    const coat = (p) => {
      const n = vnoise(p.mx * 6, p.my * 18, p.mz * 6, 1131);
      return p.face === 'py' && n > 0.5 ? sheen : n > 0.78 ? mix(velvet, sheen, 0.6) : velvet;
    };
    return quadAnimal({
      density: 32, bodyY: 0.34, body: [0.22, 0.22, 0.56], head: [0.22, 0.2, 0.2], headAt: [0.46, 0.26],
      ear: [0.06, 0.08, 0.03], earTilt: 0.15, earPaint: (p) => (p.face === 'pz' ? rgb(0xe8a0b4) : velvet),
      leg: [0.07, 0.24], legX: 0.07, legZ: 0.2, coat, eye: rgb(0xf0c040),
      snout: [0.1, 0.06, 0.04], snoutPaint: (p) => (p.face === 'pz' && p.j === 0 && Math.abs(p.x) < 0.02 ? rgb(0xf08aa8) : mix(velvet, sheen, 0.4)),
      tail: [0.05, 0.42, 0.05], tailRot: -0.9, tailY: 0.4, tailPaint: coat,
      extras: [
        { name: 'serre_tete', parent: 'head', size: [0.24, 0.025, 0.04], pivot: [0, 0.11, 0.02], paint: () => lilac },
        { name: 'noeud', parent: 'serre_tete', size: [0.12, 0.05, 0.03], pivot: [-0.07, 0.02, 0.01], rot: [0, 0, -0.3], paint: (p) => (Math.abs(p.x) < 0.015 ? mul(lilac, 0.8) : lilac) },
        { name: 'perles', parent: 'body', size: [0.24, 0.04, 0.05], pivot: [0, 0.06, 0.27], paint: (p) => (p.i % 2 === 0 ? lit(pearl, 0.9) : mul(pearl, 0.8)) },
      ],
    });
  }

  /** Lapin « bunny hop » : lapin noir et blanc comme une photo argentique, une fleur rose à l'oreille. */
  function lapin_bunny_hop() {
    const black = rgb(0x1e1c1e), white = rgb(0xf2f0ec), grey = rgb(0x8a888a), pink = rgb(0xf47aa8);
    const coat = (p) => {
      if (p.mx > 0.02 && p.face !== 'nx') return vnoise(p.mx * 8, p.my * 8, p.mz * 8, 1141) > 0.7 ? grey : white;
      return black;
    };
    return {
      kind: 'rabbit', density: 32, legSwing: 0.5,
      parts: [
        { name: 'body', size: [0.28, 0.24, 0.4], pivot: [0, 0.22, -0.02], rot: [-0.12, 0, 0], paint: coat },
        {
          name: 'head', size: [0.22, 0.2, 0.2], pivot: [0, 0.3, 0.16], center: [0, 0.04, 0.08],
          paint: (p) => eyes(p, 2, 1, p.i < 3 ? rgb(0xf0f0f0) : rgb(0x101010)) ?? (p.face === 'pz' && p.j === 4 && Math.abs(p.x) < 0.03 ? rgb(0xe8a0a8) : coat(p)),
        },
        { name: 'earL', parent: 'head', geo: 'ear', size: [0.06, 0.24, 0.035], pivot: [0.05, 0.13, 0.03], center: [0, 0.12, 0], rot: [-0.25, 0, -0.12], paint: (p) => (p.face === 'pz' && Math.abs(p.y) < 0.08 ? grey : p.mx > 0 ? white : black) },
        { name: 'earR', parent: 'head', geo: 'ear', size: [0.06, 0.24, 0.035], pivot: [-0.05, 0.13, 0.03], center: [0, 0.12, 0], rot: [-0.25, 0, 0.12] },
        { name: 'fleur', parent: 'earL', size: [0.08, 0.08, 0.04], pivot: [0.02, 0.08, 0.02], rot: [0, 0, 0.6], paint: (p) => (p.i === 1 && p.j === 1 ? lit(rgb(0xffe070)) : lit(pink, 0.95)) },
        { name: 'tail', size: [0.1, 0.1, 0.08], pivot: [0, 0.28, -0.24], paint: () => white },
        { name: 'legFL', geo: 'leg', size: [0.05, 0.14, 0.05], pivot: [0.07, 0.13, 0.12], center: [0, -0.065, 0], paint: coat },
        { name: 'legFR', geo: 'leg', size: [0.05, 0.14, 0.05], pivot: [-0.07, 0.13, 0.12], center: [0, -0.065, 0] },
        { name: 'legBL', geo: 'haunch', size: [0.08, 0.12, 0.2], pivot: [0.12, 0.12, -0.12], center: [0, -0.06, 0.03], paint: coat },
        { name: 'legBR', geo: 'haunch', size: [0.08, 0.12, 0.2], pivot: [-0.12, 0.12, -0.12], center: [0, -0.06, 0.03] },
      ],
    };
  }

  /** Phalène rose : ailes poudrées à motif de dentelle noire, corps velu, antennes plumeuses. */
  function phalene_rose() {
    const pink = rgb(0xf4a8c8), deep = rgb(0xc8507e), lace = rgb(0x2a1a22), cream = rgb(0xfff0f4), body = rgb(0x6a4050);
    const wing = (p) => {
      const ax = Math.abs(p.mx), z = p.mz;
      if (ax > 0.21 || Math.abs(z) > 0.115) return lace;
      const r = Math.hypot(ax - 0.12, z);
      if (Math.abs(r - 0.05) < 0.008) return lace;                               // œil de dentelle
      if (r < 0.03) return lit(cream, 0.9);
      if (hash(Math.round(p.mx * 80), 0, Math.round(p.mz * 80), 1151) > 0.88) return mix(pink, lace, 0.5);
      return mix(deep, pink, Math.min(1, ax * 6));
    };
    return {
      kind: 'butterfly', density: 64,
      parts: [
        { name: 'body', size: [0.05, 0.05, 0.18], pivot: [0, 0.12, 0], paint: (p) => (p.j % 2 ? mul(body, 0.85) : body) },
        { name: 'head', size: [0.06, 0.06, 0.05], pivot: [0, 0.13, 0.1], paint: (p) => eyes(p, 1, 0, rgb(0x101010)) ?? body },
        { name: 'antL', parent: 'head', geo: 'ant', size: [0.03, 0.01, 0.1], pivot: [0.015, 0.02, 0.02], center: [0, 0, 0.05], rot: [-0.6, 0.3, 0], paint: () => cream },
        { name: 'antR', parent: 'head', geo: 'ant', size: [0.03, 0.01, 0.1], pivot: [-0.015, 0.02, 0.02], center: [0, 0, 0.05], rot: [-0.6, -0.3, 0] },
        { name: 'wingL', size: [0.24, 0.01, 0.24], pivot: [0.02, 0.13, 0], center: [0.12, 0, 0], paint: wing },
        { name: 'wingR', size: [0.24, 0.01, 0.24], pivot: [-0.02, 0.13, 0], center: [-0.12, 0, 0], paint: wing },
      ],
    };
  }

  /** Bulle de Glinda : sphère irisée (en pavés) qui flotte, une baguette étoilée et des paillettes dedans. */
  function bulle_glinda() {
    const film = (p) => {
      const a = Math.atan2(p.mz, p.mx) * 2 + p.my * 6;
      const c = [255 * (0.75 + 0.25 * Math.sin(a)), 200 + 40 * Math.sin(a + 2), 235 + 20 * Math.sin(a + 4)];
      if (p.face === 'py' && p.i > p.W * 0.55 && p.j < p.H * 0.4) return lit([255, 255, 255]); // reflet
      return hash(p.i, p.j, p.face.charCodeAt(1), 1161) > 0.97 ? lit([255, 240, 250]) : c;
    };
    const gold = rgb(0xf4d060), pink = rgb(0xff90c8);
    return {
      kind: 'bulle', density: 20,
      parts: [
        { name: 'coeur', size: [0.08, 0.36, 0.08], pivot: [0, 0.45, 0], rot: [0, 0, 0.4], paint: (p) => (p.y > 0.12 ? lit(gold) : rgb(0xf4f0f8)) },
        { name: 'etoile', parent: 'coeur', size: [0.2, 0.2, 0.05], pivot: [0, 0.22, 0], paint: (p) => ((p.i + p.j) % 2 ? lit(pink) : lit(gold, 1.1)) },
        { name: 'shellA', size: [0.86, 0.6, 0.86], pivot: [0, 0.45, 0], shell: true, paint: film },
        { name: 'shellB', size: [0.6, 0.86, 0.6], pivot: [0, 0.45, 0], shell: true, paint: film },
        { name: 'shellC', size: [0.72, 0.74, 0.72], pivot: [0, 0.45, 0], shell: true, paint: film },
      ],
    };
  }

  /** Ancien amour : blouson universitaire rose aux manches blanches, un carnet rose « merci » à la main. */
  function ancien_amour() {
    const pink = rgb(0xf08ab4), white = rgb(0xf6f2ec);
    const jacket = (p) => {
      if (p.face === 'pz' && Math.abs(p.x) < 0.015) return rgb(0xd8d0c0);                         // pressions
      if (Math.abs(p.my - 0.74) < 0.03) return mix(pink, white, 0.6);                              // bord-côte
      if (p.face === 'pz' && p.x > 0.06 && p.x < 0.18 && p.y > 0.06 && p.y < 0.2) {
        // Écusson : un cœur blanc, à peine recousu.
        const hx = (p.x - 0.12) / 0.06, hy = (p.y - 0.13) / 0.06;
        if (hx * hx + (hy - Math.abs(hx) * 0.6) ** 2 < 0.6) return Math.abs(hx) < 0.1 ? pink : white;
      }
      return pink;
    };
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.5,
      parts: person({
        legPaint: legPainter(0x4a6a9a, 0xf4f4f4),
        torsoPaint: jacket,
        armPaint: armPainter((p) => (Math.abs(p.y + 0.22) < 0.025 ? pink : white), SKINS[1]),
        headPaint: headPainter({ skin: SKINS[1], hair: 0x5a3a22, style: 'court', blush: true }),
        extras: [
          { name: 'carnet', parent: 'armR', size: [0.04, 0.22, 0.16], pivot: [-0.04, -0.56, 0.08], paint: (p) => (p.face === 'nx' && p.j % 3 === 1 ? white : lit(pink, 0.9)) },
        ],
      }),
    };
  }

  /** Clémentine : cheveux teints bleu vif, sweat orange à capuche, écharpe rayée, sac de toile. */
  function clementine() {
    const orange = rgb(0xe8762a), blue = 0x2a6ae0;
    const sweat = (p) => (p.face === 'nz' && p.y > 0.2 ? mul(orange, 0.8) : vnoise(p.mx * 9, p.my * 9, p.mz * 9, 1171) > 0.72 ? mul(orange, 0.9) : orange);
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.5,
      parts: person({
        legPaint: legPainter(0x2a2a3a, 0x8a3a2a),
        torsoPaint: sweat,
        armPaint: armPainter(sweat, SKINS[0]),
        headPaint: headPainter({ skin: SKINS[0], hair: blue, style: 'long', eye: 0x3a6a8a, blush: true }),
        extras: [
          { name: 'echarpe', parent: 'torso', size: [0.46, 0.08, 0.32], pivot: [0, 0.62, 0], paint: (p) => (p.i % 4 < 2 ? rgb(0xd83a3a) : rgb(0xf0e0a0)) },
          { name: 'pan', parent: 'echarpe', size: [0.08, 0.3, 0.03], pivot: [0.12, -0.15, 0.17], paint: (p) => (p.j % 4 < 2 ? rgb(0xd83a3a) : rgb(0xf0e0a0)) },
          { name: 'sac', parent: 'torso', size: [0.08, 0.3, 0.26], pivot: [-0.3, 0.2, 0], paint: () => rgb(0xc8b890) },
        ],
      }),
    };
  }

  /** Nonna : chignon gris, lunettes, gilet framboise sur un tablier blanc, cuillère en bois à la main. */
  function nonna() {
    const cardigan = rgb(0xb03a5a), apron = rgb(0xf6f2ea), wood = rgb(0xb07a44);
    const torsoPaint = (p) => {
      if (p.face === 'pz' && Math.abs(p.x) < 0.16 && p.y < 0.48) {
        if (Math.abs(p.y - 0.18) < 0.02) return rgb(0xd8566e);                                      // liseré du tablier
        return hash(Math.round(p.mx * 30), Math.round(p.my * 30), 3, 1181) > 0.92 ? rgb(0xe8a0b0) : apron;
      }
      return vnoise(p.mx * 30, p.my * 30, p.mz * 30, 1183) > 0.66 ? mul(cardigan, 0.86) : cardigan;
    };
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.35,
      parts: person({
        legPaint: legPainter(0x5a4a5a, 0x3a2a2a),
        torsoPaint, torsoW: 0.52,
        armPaint: armPainter((p) => torsoPaint({ ...p, face: 'px' }), SKINS[0]),
        headPaint: headPainter({ skin: SKINS[0], hair: 0xd8d4d0, style: 'chignon', glasses: 0x8a6a3a, mouth: 0xc0606a, blush: true }),
        gown: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.16 ? apron : mul(rgb(0x5a4a5a), 1.05)), gownLen: 0.38,
        extras: [
          { name: 'bun', parent: 'head', size: [0.2, 0.16, 0.14], pivot: [0, 0.38, -0.18], paint: () => rgb(0xd8d4d0) },
          { name: 'cuillere', parent: 'armR', size: [0.04, 0.42, 0.04], pivot: [0, -0.62, 0.06], rot: [1.2, 0, 0], paint: (p) => (p.y > 0.14 ? mul(wood, 0.85) : wood) },
        ],
      }),
    };
  }

  /** Garde du cabinet : costume sombre, lunettes noires, oreillette spiralée, insigne d'or au revers. */
  function garde_du_cabinet() {
    const suit = rgb(0x1e2230), shirt = rgb(0xf4f4f0), tie = rgb(0x2a3a6a), gold = rgb(0xf0c850);
    const torsoPaint = (p) => {
      if (p.face === 'pz' && Math.abs(p.x) < 0.08 && p.y > 0.1) return Math.abs(p.x) < 0.025 ? tie : shirt;
      if (p.face === 'pz' && p.x > 0.12 && p.x < 0.16 && p.y > 0.42 && p.y < 0.47) return lit(gold);
      return suit;
    };
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.45,
      parts: person({
        legPaint: legPainter(0x1e2230, 0x0e0e12),
        torsoPaint, armPaint: armPainter(suit, SKINS[4]),
        headPaint: headPainter({ skin: SKINS[4], hair: 0x16120e, style: 'court', glasses: 0x0a0a0a }),
        extras: [
          { name: 'verres', parent: 'head', size: [0.4, 0.07, 0.02], pivot: [0, 0.22, 0.22], paint: (p) => (Math.abs(p.x) < 0.04 ? rgb(0x101010) : p.i % 5 === 1 ? lit(rgb(0x6080a0), 0.4) : rgb(0x0a0a10)) },
          { name: 'oreillette', parent: 'head', size: [0.02, 0.18, 0.02], pivot: [-0.24, 0.08, -0.04], paint: () => rgb(0xd0d4d8) },
        ],
      }),
    };
  }

  // --- Hostiles ---------------------------------------------------------------------------------

  /** Lapin masqué : combinaison de latex noir aux reflets, masque de lapin lacé, yeux qui luisent. */
  function lapin_masque() {
    const latex = rgb(0x121014), shine = rgb(0x6a6470);
    const gloss = (p) => {
      const band = Math.sin(p.mx * 18 + p.my * 7 + p.mz * 12);
      return band > 0.93 ? mix(latex, shine, 0.8) : band > 0.8 ? mix(latex, shine, 0.35) : latex;
    };
    const head = (p) => {
      if (p.face === 'pz') {
        const ax = Math.abs(p.x);
        if (Math.abs(ax - 0.11) < 0.05 && Math.abs(p.y) < 0.03) return Math.abs(ax - 0.11) < 0.025 ? lit(rgb(0xff4070)) : rgb(0x2a0a14); // fentes
        if (p.y < -0.08 && ax < 0.08) return p.y < -0.13 && ax < 0.05 ? rgb(0xb0203a) : SKIN; // bouche découverte
      }
      return gloss(p);
    };
    const SKIN = rgb(SKINS[1]);
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.55,
      parts: person({
        legPaint: (p) => (p.y < -0.29 ? rgb(0x0a0a0a) : gloss(p)),
        torsoPaint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.015 && p.y > 0.2 ? rgb(0x3a3640) : gloss(p)),
        armPaint: gloss, headPaint: head, torsoW: 0.46,
        extras: [
          { name: 'oreilleL', parent: 'head', geo: 'oreille_masque', size: [0.09, 0.42, 0.05], pivot: [0.1, 0.42, 0], center: [0, 0.2, 0], rot: [-0.1, 0, -0.1], paint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.02 && p.y > -0.15 ? rgb(0x2a2630) : gloss(p)) },
          { name: 'oreilleR', parent: 'head', geo: 'oreille_masque', size: [0.09, 0.42, 0.05], pivot: [-0.1, 0.42, 0], center: [0, 0.2, 0], rot: [-0.1, 0, 0.1] },
          { name: 'col', parent: 'torso', size: [0.3, 0.06, 0.3], pivot: [0, 0.66, 0], paint: gloss },
        ],
      }),
    };
  }

  /** Livre rancunier : carnet rose pailleté qui vole en battant de ses pages, ruban marque-page en queue. */
  function livre_rancunier() {
    const cover = rgb(0xf27ab0), dark = rgb(0x8a2a5a), page = rgb(0xf8f2e6), ink = rgb(0x3a1a2a), gold = rgb(0xf4d060);
    const sparkle = (p) => hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1191) > 0.93;
    const coverPaint = (p) => {
      if (sparkle(p)) return lit(rgb(0xffd0e8));
      if (p.face === 'pz') {
        const { i, j, W } = p;
        if (j === 4 && (i === 2 || i === W - 3)) return lit(rgb(0xff3060));                    // yeux rancuniers
        if (j === 3 && (i === 1 || i === 2 || i === W - 2 || i === W - 3)) return ink;          // sourcils
        if (j === 8 && i >= 3 && i <= W - 4) return ink;
        if (j === 9 && (i === 2 || i === W - 3)) return ink;
        if (j >= 1 && j <= 10 && (i === 0 || i === W - 1)) return gold;                         // filet doré
      }
      if (p.face === 'nz') return dark;
      return p.face === 'py' || p.face === 'ny' ? page : cover;
    };
    const pagePaint = (p) => (p.face === 'pz' && p.j % 3 === 1 && p.i > 0 && p.i < p.W - 1 ? (hash(p.i, p.j, 1, 1193) > 0.5 ? ink : mix(page, ink, 0.4)) : p.face === 'pz' || p.face === 'nz' ? page : cover);
    return {
      kind: 'feuille', density: 24,
      parts: [
        { name: 'body', size: [0.46, 0.56, 0.1], pivot: [0, 0.4, 0], paint: coverPaint },
        { name: 'wingL', parent: 'body', geo: 'page', size: [0.36, 0.5, 0.025], pivot: [0.22, 0, -0.03], center: [0.18, 0, 0], rot: [0, 0.6, 0.03], paint: pagePaint },
        { name: 'wingR', parent: 'body', geo: 'page', size: [0.36, 0.5, 0.025], pivot: [-0.22, 0, -0.03], center: [-0.18, 0, 0], rot: [0, -0.6, -0.03] },
        { name: 'cadenas', parent: 'body', size: [0.08, 0.1, 0.06], pivot: [0.24, 0, 0.04], paint: (p) => lit(gold, p.j === 1 ? 0.7 : 1) },
        { name: 'flap', parent: 'body', size: [0.05, 0.36, 0.02], pivot: [0.08, -0.3, 0], center: [0, -0.12, 0], rot: [0.4, 0, 0.1], paint: () => rgb(0xd02a5a) },
      ],
    };
  }

  /** Nuage en pleurs : gros cumulus gris-bleu à la mine triste, larmes suspendues sous lui. */
  function nuage_en_pleurs() {
    const grey = rgb(0x9aa6b8), light = rgb(0xd8dfe8), dark = rgb(0x6a7488), tear = rgb(0x6ab8f0);
    const puff = (seed) => (p) => {
      const n = vnoise(p.mx * 5, p.my * 5, p.mz * 5, seed);
      if (p.face === 'py') return n > 0.5 ? light : mix(grey, light, 0.6);
      if (p.face === 'ny') return dark;
      return n > 0.7 ? mix(grey, light, 0.4) : n < 0.25 ? mix(grey, dark, 0.4) : grey;
    };
    const face = (p) => {
      if (p.face === 'pz') {
        const x = p.x, y = p.y, ax = Math.abs(x);
        if (Math.abs(ax - 0.18) < 0.05 && Math.abs(y - 0.04) < 0.035) return y > 0.05 ? rgb(0x2a3040) : lit(rgb(0x14182a), 0.6); // yeux tombants
        if (Math.abs(ax - 0.18) < 0.07 && Math.abs(y - 0.1 + (ax - 0.18) * 0.6) < 0.015) return rgb(0x3a4050);                // sourcils tristes
        if (ax < 0.1 && Math.abs(y + 0.12 - ax * ax * 6) < 0.02) return rgb(0x3a4050);                                        // bouche à l'envers
        if (Math.abs(ax - 0.19) < 0.02 && y < 0 && y > -0.18) return lit(tear, 0.95);                                         // larmes qui coulent
      }
      return puff(1201)(p);
    };
    const drop = (p) => (p.j === 0 ? lit(rgb(0xd0f0ff)) : lit(tear, 0.85));
    return {
      kind: 'nuage_pleurs', density: 20,
      parts: [
        { name: 'body', size: [1.0, 0.5, 0.7], pivot: [0, 0.5, 0], paint: face },
        { name: 'puffL', parent: 'body', size: [0.46, 0.42, 0.56], pivot: [0.46, 0.06, -0.04], paint: puff(1203) },
        { name: 'puffR', parent: 'body', size: [0.42, 0.38, 0.52], pivot: [-0.48, 0.02, 0.02], paint: puff(1205) },
        { name: 'puffT', parent: 'body', size: [0.5, 0.3, 0.46], pivot: [0.1, 0.32, -0.04], paint: puff(1207) },
        { name: 'goutte0', parent: 'body', geo: 'goutte', size: [0.06, 0.1, 0.06], pivot: [0.24, -0.36, 0.1], paint: drop },
        { name: 'goutte1', parent: 'body', geo: 'goutte', size: [0.06, 0.1, 0.06], pivot: [-0.12, -0.42, -0.08] },
        { name: 'goutte2', parent: 'body', geo: 'goutte', size: [0.06, 0.1, 0.06], pivot: [-0.36, -0.34, 0.14] },
        { name: 'goutte3', parent: 'body', geo: 'goutte', size: [0.06, 0.1, 0.06], pivot: [0.04, -0.4, 0.2] },
      ],
    };
  }

  /** Disque rayé : vinyle noir dressé sur la tranche, étiquette rose à pois, rayure qui luit, petites jambes. */
  function disque_raye() {
    const vinyl = rgb(0x141216), groove = rgb(0x2a262c), pink = rgb(0xf490b8), cream = rgb(0xfff2e0);
    const disc = (p) => {
      if (p.face !== 'pz' && p.face !== 'nz') return groove;
      const r = Math.hypot(p.x, p.y - 0);
      if (r > 0.46) return rgb(0x050405);
      if (r < 0.028) return rgb(0x050405);                                         // trou central
      if (r < 0.16) {
        if (p.face === 'pz' && Math.abs(p.y) < 0.04 && Math.abs(p.x) > 0.05) return lit(rgb(0xffffff)); // yeux en forme d'étiquette
        return hash(Math.round(p.x * 60), Math.round(p.y * 60), 1, 1211) > 0.8 ? cream : pink;
      }
      if (Math.abs(p.x - p.y * 0.4 - 0.2) < 0.012 && p.y > -0.3 && p.y < 0.2) return lit(rgb(0xff6aa0), 0.9); // la rayure
      const ring = Math.sin(r * 180);
      const sheen = Math.max(0, Math.cos(Math.atan2(p.y, p.x) * 2 - 0.8));
      return ring > 0.6 ? mix(vinyl, groove, 0.7 + sheen * 0.3) : mix(vinyl, rgb(0x5a5660), sheen * sheen * 0.35);
    };
    const leg = (p) => (p.y < -0.12 ? rgb(0xf4f0f4) : rgb(0x2a2430));
    return {
      kind: 'disque', density: 28, legSwing: 0.7,
      parts: [
        { name: 'body', size: [0.94, 0.94, 0.06], pivot: [0, 0.62, 0], paint: disc },
        { name: 'legL', geo: 'jambe', size: [0.08, 0.2, 0.08], pivot: [0.12, 0.2, 0], center: [0, -0.1, 0], paint: leg },
        { name: 'legR', geo: 'jambe', size: [0.08, 0.2, 0.08], pivot: [-0.12, 0.2, 0], center: [0, -0.1, 0] },
        { name: 'saut', size: [0.12, 0.04, 0.16], pivot: [0.12, 0.02, 0.04], paint: () => rgb(0xf4f0f4) },
      ],
    };
  }

  /** Comète errante : noyau de glace étoilée qui brûle bleu et rose, longue chevelure de lumière. */
  function comete_errante() {
    const core = (p) => {
      const n = vnoise(p.mx * 14, p.my * 14, p.mz * 14, 1221);
      if (p.face === 'pz' && p.j === 2 && (p.i === 1 || p.i === p.W - 2)) return lit(rgb(0x2a1050));
      return lit(n > 0.6 ? rgb(0xffffff) : n > 0.35 ? rgb(0xc8e4ff) : rgb(0x8ab8ff), 1);
    };
    const tail = (seed, a, b) => (p) => lit(mix(rgb(a), rgb(b), Math.min(1, Math.max(0, -p.z * 2.4))), 0.9 + vnoise(p.mx * 9, p.my * 9, p.mz * 9, seed) * 0.2);
    return {
      kind: 'comete', density: 20,
      parts: [
        { name: 'body', size: [0.4, 0.4, 0.4], pivot: [0, 0.4, 0], paint: core },
        { name: 'halo', parent: 'body', size: [0.56, 0.56, 0.3], pivot: [0, 0, -0.06], shell: true, paint: () => lit(rgb(0xb0d0ff), 0.7) },
        { name: 'queue0', parent: 'body', size: [0.32, 0.32, 0.5], pivot: [0, 0, -0.4], paint: tail(1223, 0xc8e0ff, 0xf090d8) },
        { name: 'queue1', parent: 'queue0', size: [0.22, 0.22, 0.46], pivot: [0, 0.02, -0.44], paint: tail(1225, 0xf0a0e0, 0xa070f0) },
        { name: 'queue2', parent: 'queue1', size: [0.12, 0.12, 0.42], pivot: [0, 0.02, -0.4], paint: tail(1227, 0xb080f8, 0x6a50d0) },
      ],
    };
  }

  /** Effaceur de Lacuna : blouse grise, casque métallique hérissé de fils, lampe rouge sur le front. */
  function effaceur_lacuna() {
    const coat = rgb(0xd8dade), metal = rgb(0x8a929a), wire = [rgb(0xd83a3a), rgb(0x3a8ad8), rgb(0xe8c83a)];
    const torsoPaint = (p) => {
      if (p.face === 'pz' && Math.abs(p.x) < 0.012) return rgb(0xa8aab0);
      if (p.face === 'pz' && p.x < -0.1 && p.x > -0.2 && p.y > 0.36 && p.y < 0.44) return rgb(0x2a4a8a);   // badge Lacuna
      return vnoise(p.mx * 12, p.my * 12, p.mz * 12, 1231) > 0.72 ? mul(coat, 0.92) : coat;
    };
    const helmet = (p) => {
      if (p.face === 'pz' && p.j === p.H - 1) return rgb(0x3a3e44);
      const n = hash(Math.round(p.mx * 30), Math.round(p.my * 30), Math.round(p.mz * 30), 1233);
      return n > 0.85 ? rgb(0x5a6068) : n < 0.1 ? lit(rgb(0x80ff9a), 0.6) : metal;
    };
    return {
      kind: 'human', density: 32, legacy: 16, atlas: 256, legSwing: 0.45,
      parts: person({
        legPaint: legPainter(0x3a3e48, 0x1a1a1e),
        torsoPaint, armPaint: armPainter(coat, SKINS[2], { glove: 0x7ac0a0 }),
        headPaint: headPainter({ skin: SKINS[2], hair: 0x2a2018, style: 'aucun', glasses: 0x3a3e44 }),
        gown: torsoPaint, gownLen: 0.4,
        extras: [
          { name: 'casque', parent: 'head', size: [0.5, 0.2, 0.48], pivot: [0, 0.48, 0], paint: helmet },
          { name: 'lampe', parent: 'casque', size: [0.08, 0.06, 0.04], pivot: [0, 0.02, 0.25], paint: () => lit(rgb(0xff3030)) },
          { name: 'fil0', parent: 'casque', geo: 'fil', size: [0.03, 0.3, 0.03], pivot: [0.14, 0.1, -0.1], center: [0, 0.15, 0], rot: [-0.5, 0, -0.4], paint: () => wire[0] },
          { name: 'fil1', parent: 'casque', geo: 'fil1', size: [0.03, 0.34, 0.03], pivot: [-0.12, 0.1, -0.14], center: [0, 0.17, 0], rot: [-0.7, 0, 0.5], paint: () => wire[1] },
          { name: 'fil2', parent: 'casque', geo: 'fil2', size: [0.03, 0.26, 0.03], pivot: [0, 0.1, -0.2], center: [0, 0.13, 0], rot: [-1.1, 0, 0], paint: () => wire[2] },
        ],
      }),
    };
  }

  /** Singe ailé : fourrure gris-bleu, gilet rouge à boutons d'or, grandes ailes emplumées. */
  function singe_aile() {
    const furC = rgb(0x5a6478), face = rgb(0xc8a890), vest = rgb(0xa8242a), gold = rgb(0xf0c850), feather = rgb(0x3a4252);
    const coat = fur(furC, 1241, 0.85, 14);
    const wing = (p) => {
      const k = Math.floor(Math.abs(p.mx) * 14);
      return k % 2 ? feather : mix(feather, rgb(0x8a94a8), 0.3 + (p.y < -0.1 ? 0.2 : 0));
    };
    return {
      kind: 'bird', density: 28, legSwing: 0.6,
      parts: [
        {
          name: 'body', size: [0.36, 0.42, 0.26], pivot: [0, 0.56, 0], rot: [0.2, 0, 0],
          paint: (p) => (p.face === 'pz' && Math.abs(p.x) < 0.02 && p.j % 3 === 0 ? lit(gold) : p.face === 'pz' && Math.abs(p.x) < 0.14 ? (p.y > 0.12 ? coat(p) : vest) : p.face === 'nz' ? coat(p) : vest),
        },
        {
          name: 'head', size: [0.3, 0.28, 0.26], pivot: [0, 0.8, 0.04], center: [0, 0.12, 0.04],
          paint: (p) => {
            if (p.face === 'pz') {
              const ax = Math.abs(p.x);
              if (p.y < 0.06 && ax < 0.12) {
                if (Math.abs(ax - 0.06) < 0.025 && Math.abs(p.y - 0.0) < 0.022) return lit(rgb(0xf0d040), 0.9);
                if (p.y < -0.08 && ax < 0.05) return rgb(0x3a2020);
                return face;
              }
            }
            return coat(p);
          },
        },
        { name: 'chapeau', parent: 'head', size: [0.14, 0.08, 0.14], pivot: [0.04, 0.3, 0.02], rot: [0, 0, 0.2], paint: (p) => (p.j === 1 ? lit(gold) : vest) },
        { name: 'wingL', geo: 'wing', size: [0.06, 0.5, 0.36], pivot: [0.18, 0.72, -0.12], center: [0, -0.18, -0.06], rot: [0, 0, 0.3], paint: wing },
        { name: 'wingR', geo: 'wing', size: [0.06, 0.5, 0.36], pivot: [-0.18, 0.72, -0.12], center: [0, -0.18, -0.06], rot: [0, 0, -0.3] },
        { name: 'tail', size: [0.06, 0.06, 0.4], pivot: [0, 0.4, -0.12], center: [0, 0, -0.2], rot: [0.8, 0, 0], paint: coat },
        { name: 'legL', geo: 'leg', size: [0.1, 0.36, 0.1], pivot: [0.1, 0.36, 0.02], center: [0, -0.18, 0], paint: (p) => (p.y < -0.14 ? face : coat(p)) },
        { name: 'legR', geo: 'leg', size: [0.1, 0.36, 0.1], pivot: [-0.1, 0.36, 0.02], center: [0, -0.18, 0] },
      ],
    };
  }

  /** Épine froide : roncier de pierre noire et de givre qui rampe, une seule fleur rose a percé au sommet. */
  function epine_froide() {
    const stone = rgb(0x2a2a30), frost = rgb(0xc8d4e4), thorn = rgb(0x14141a), pink = rgb(0xff7ab0);
    const rock = (p) => {
      const n = vnoise(p.mx * 10, p.my * 10, p.mz * 10, 1251);
      if (p.face === 'py' && n > 0.55) return mix(stone, frost, 0.7);
      if (Math.abs(n - 0.5) < 0.03) return lit(rgb(0x8ab0e0), 0.35);                       // fissures de givre
      return n > 0.72 ? mul(stone, 1.3) : stone;
    };
    const spike = (p) => (p.y > 0.06 ? mix(thorn, frost, 0.5) : thorn);
    const parts = [
      {
        name: 'body', size: [0.8, 0.46, 0.76], pivot: [0, 0.42, 0],
        paint: (p) => (p.face === 'pz' && Math.abs(Math.abs(p.x) - 0.18) < 0.05 && Math.abs(p.y) < 0.04 ? lit(rgb(0x9ad8ff)) : rock(p)),
      },
      { name: 'head', parent: 'body', size: [0.01, 0.01, 0.01], pivot: [0, 0.1, 0.38], paint: rock },
    ];
    const SP = [[0.3, 0.26, 0.2, -0.4, 0.5], [-0.28, 0.26, 0.24, 0.3, -0.5], [0.12, 0.28, -0.26, 0.6, 0.2], [-0.14, 0.27, -0.1, -0.5, -0.3],
      [0.36, 0.08, -0.3, 0.2, 1.1], [-0.38, 0.06, -0.24, -0.2, -1.1], [0.36, 0.1, 0.3, -0.6, 1.0], [-0.36, 0.12, 0.34, 0.5, -1.0]];
    SP.forEach(([x, y, z, rx, rz], k) => parts.push({ name: `epine${k}`, parent: 'body', geo: k < 4 ? 'epine' : 'epine_c', size: k < 4 ? [0.08, 0.34, 0.08] : [0.06, 0.24, 0.06], pivot: [x, y, z], center: [0, 0.12, 0], rot: [rx, 0, rz], paint: spike }));
    parts.push(
      { name: 'tige', parent: 'body', size: [0.04, 0.3, 0.04], pivot: [0.04, 0.24, 0.06], center: [0, 0.15, 0], rot: [0.1, 0, 0.12], paint: () => rgb(0x3a6a3a) },
      { name: 'fleur', parent: 'tige', size: [0.18, 0.06, 0.18], pivot: [0, 0.32, 0], paint: (p) => (p.face === 'py' && p.i > 1 && p.i < p.W - 2 && p.j > 1 && p.j < p.H - 2 ? lit(rgb(0xffe070)) : lit(pink, 0.9)) },
    );
    const leg = (p) => (p.y < -0.12 ? mix(thorn, frost, 0.3) : thorn);
    for (const [n, x, z] of [['legFL', 0.3, 0.26], ['legFR', -0.3, 0.26], ['legBL', 0.3, -0.26], ['legBR', -0.3, -0.26]]) {
      parts.push({ name: n, geo: 'patte', size: [0.1, 0.24, 0.1], pivot: [x, 0.22, z], center: [0, -0.1, 0], rot: [0, 0, x > 0 ? -0.35 : 0.35], paint: leg });
    }
    return { kind: 'epine', density: 24, legSwing: 0.5, parts };
  }

  // --- Boss ------------------------------------------------------------------------------------

  /**
   * Grande Diva : longue queue de cheval haute nouée d'un nœud, serre-tête à oreilles de chat, mini-robe
   * lilas à jupe de tulle étagée, longues cuissardes, micro doré, tiare d'étoiles qui luit. Construite
   * à taille humaine, agrandie par `modelScale` (species.js).
   */
  function grande_diva() {
    const skin = SKINS[1], hair = rgb(0x8a5a32), hairL = rgb(0xb07a44), lilac = rgb(0xc8a8f0), lilacD = rgb(0x9a76d0);
    const tulle = rgb(0xe8d4fa), boot = rgb(0xf4eee8), gold = rgb(0xf4d060), pink = rgb(0xff8ac8);
    const dress = (p) => {
      if (hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), 1261) > 0.94) return lit(rgb(0xfff0ff), 0.9); // strass
      return p.face === 'pz' && Math.abs(p.x) < 0.02 ? lilacD : vnoise(p.mx * 10, p.my * 20, p.mz * 10, 1263) > 0.66 ? mix(lilac, lilacD, 0.5) : lilac;
    };
    const tull = (seed) => (p) => {
      const pleat = Math.sin(Math.atan2(p.mz, p.mx) * 14) > 0.4;
      if (hash(Math.round(p.mx * 40), Math.round(p.my * 40), Math.round(p.mz * 40), seed) > 0.95) return lit(rgb(0xffffff), 0.9);
      return pleat ? mix(tulle, lilac, 0.35) : tulle;
    };
    const ponytail = (p) => (vnoise(p.mx * 4, p.my * 30, p.mz * 4, 1265) > 0.55 ? hairL : hair);
    const head = headPainter({ skin, hair: 0x8a5a32, style: 'chignon', eye: 0x4a2a1a, brows: 0x4a2a1a, mouth: 0xd0587a, blush: true });
    const headPaint = (p) => {
      // Trait d'eye-liner « œil de biche » qui remonte vers l'extérieur.
      if (p.face === 'pz') {
        const ax = Math.abs(p.x);
        if (ax > 0.15 && ax < 0.19 && Math.abs(p.y - 0.022 - (ax - 0.15) * 0.6) < 0.008) return rgb(0x14100c);
      }
      return head(p);
    };
    const parts = person({
      legPaint: (p) => (p.y > -0.02 ? rgb(skin) : p.face === 'pz' && p.y < -0.3 ? mul(boot, 0.9) : boot),
      torsoPaint: dress, torsoW: 0.46,
      armPaint: armPainter(skin, skin, { sleeveLen: 0.02 }),
      headPaint,
      gown: tull(1267), gownLen: 0.26,
      extras: [
        { name: 'jupon', parent: 'gown', size: [0.66, 0.16, 0.48], pivot: [0, -0.2, 0], paint: tull(1269) },
        { name: 'queue', parent: 'head', size: [0.16, 0.2, 0.16], pivot: [0, 0.48, -0.12], paint: (p) => (p.my < 0.02 ? lit(pink, 0.9) : ponytail(p)) },
        { name: 'cheveux0', parent: 'queue', geo: 'meche0', size: [0.18, 0.5, 0.18], pivot: [0, 0.02, -0.1], center: [0, -0.24, 0], rot: [0.5, 0, 0], paint: ponytail },
        { name: 'cheveux1', parent: 'cheveux0', geo: 'meche1', size: [0.14, 0.5, 0.14], pivot: [0, -0.48, 0], center: [0, -0.24, 0], rot: [-0.35, 0, 0], paint: ponytail },
        { name: 'cheveux2', parent: 'cheveux1', geo: 'meche2', size: [0.1, 0.36, 0.1], pivot: [0, -0.48, 0], center: [0, -0.16, 0], rot: [-0.2, 0, 0], paint: (p) => (p.y < -0.12 ? hairL : ponytail(p)) },
        { name: 'noeud', parent: 'queue', size: [0.34, 0.12, 0.06], pivot: [0, -0.06, -0.08], paint: (p) => (Math.abs(p.x) < 0.04 ? lit(mul(pink, 0.8)) : lit(pink, 0.95)) },
        { name: 'oreilleL', parent: 'head', geo: 'chat', size: [0.1, 0.12, 0.04], pivot: [0.13, 0.46, 0.02], rot: [0, 0, -0.25], paint: (p) => (p.face === 'pz' && p.i > 0 && p.i < p.W - 1 && p.j > 0 ? lit(pink, 0.8) : rgb(0x1a1418)) },
        { name: 'oreilleR', parent: 'head', geo: 'chat', size: [0.1, 0.12, 0.04], pivot: [-0.13, 0.46, 0.02], rot: [0, 0, 0.25] },
        { name: 'tiare', parent: 'head', size: [0.36, 0.06, 0.03], pivot: [0, 0.45, 0.14], paint: (p) => ((p.i % 3 === 1) ? lit(rgb(0xffffff)) : lit(gold)) },
        { name: 'micro', parent: 'armR', size: [0.06, 0.3, 0.06], pivot: [0, -0.6, 0.1], rot: [1.3, 0, 0], center: [0, 0.1, 0], paint: (p) => (p.y > 0.2 ? lit(rgb(0xe0e0e8), 0.9) : lit(gold, 0.85)) },
        { name: 'grille', parent: 'micro', size: [0.1, 0.1, 0.1], pivot: [0, 0.28, 0], paint: (p) => ((p.i + p.j) % 2 ? lit(rgb(0xd0d0d8), 0.8) : rgb(0x5a5a62)) },
      ],
    });
    return { kind: 'diva', density: 32, legacy: 16, atlas: 256, legSwing: 0.4, parts };
  }

  // --- Projectiles -----------------------------------------------------------------------------

  /** Larme : goutte d'eau en trois paliers, reflet blanc. */
  function larme() {
    const blue = rgb(0x5ab0f0), deep = rgb(0x2a70c8);
    const drop = (p) => (p.face === 'pz' && p.i === 1 && p.j === 1 ? lit([255, 255, 255]) : lit(p.y < 0 ? deep : blue, 0.85));
    return {
      kind: 'projectile', density: 40,
      parts: [
        { name: 'ball', size: [0.18, 0.16, 0.18], pivot: [0, 0, 0], paint: drop },
        { name: 'col', size: [0.12, 0.1, 0.12], pivot: [0, 0.11, 0], paint: drop },
        { name: 'pointe', size: [0.06, 0.08, 0.06], pivot: [0, 0.18, 0], paint: drop },
      ],
    };
  }

  /** Croche : note de musique lumineuse (tête, hampe, crochet), lilas et or. */
  function note_musique() {
    const c = rgb(0xc8a0ff), g = rgb(0xffd870);
    return {
      kind: 'projectile', density: 40,
      parts: [
        { name: 'ball', size: [0.2, 0.15, 0.1], pivot: [-0.06, -0.12, 0], rot: [0, 0, 0.35], paint: (p) => (p.face === 'pz' && p.i === 2 && p.j === 1 ? lit([255, 255, 255]) : lit(c)) },
        { name: 'hampe', size: [0.04, 0.4, 0.04], pivot: [0.03, 0.08, 0], paint: () => lit(c, 0.95) },
        { name: 'crochet', size: [0.14, 0.05, 0.04], pivot: [0.09, 0.25, 0], rot: [0, 0, -0.6], paint: () => lit(g) },
      ],
    };
  }

  return {
    toulouse, myron, cochonnet_smallz, chat_velours, lapin_bunny_hop, phalene_rose, bulle_glinda,
    ancien_amour, clementine, nonna, garde_du_cabinet,
    lapin_masque, livre_rancunier, nuage_en_pleurs, disque_raye, comete_errante, effaceur_lacuna, singe_aile, epine_froide,
    grande_diva, larme, note_musique,
  };
}

/**
 * Animations propres aux créatures d'Ιωάννα. `swing` : balancement des jambes ; `hit` : 0..1 au milieu
 * d'un coup. Rend true si le modèle a été animé.
 */
export function animateIoanna(model, s, P, swing, hit) {
  switch (model.kind) {
    case 'disque': {
      // Le disque roule sur lui-même en marchant (plus vite quand il fonce) et saute comme un diamant rayé.
      const spin = (s.time * (1.2 + s.amount * 5)) % (Math.PI * 2);
      P.body.rotation.z = spin;
      const skip = Math.abs(Math.sin(s.time * 7)) ** 6 * 0.08;
      P.body.position.y = P.body.userData.pos[1] + skip + Math.abs(Math.sin(s.walk)) * 0.04 * s.amount;
      P.body.rotation.x = -hit * 0.5;
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      P.saut.position.z = P.saut.userData.pos[2] + Math.sin(s.walk) * 0.05 * s.amount;
      return true;
    }
    case 'nuage_pleurs': {
      // Le nuage gonfle et se dégonfle comme un sanglot ; les gouttes perlent et tombent en boucle.
      const sob = Math.sin(s.time * 2.4) * 0.5 + 0.5, ch = Math.min(1, s.charge ?? 0);
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 1.6) * 0.08;
      P.body.scale.set(1 + sob * 0.04 + ch * 0.1, 1 - sob * 0.05 - ch * 0.08, 1 + sob * 0.03);
      P.body.rotation.z = Math.sin(s.time * 0.9) * 0.06;
      P.puffL.scale.setScalar(1 + Math.sin(s.time * 2 + 1) * 0.05);
      P.puffR.scale.setScalar(1 + Math.sin(s.time * 2.2 + 2) * 0.05);
      for (let k = 0; k < 4; k++) {
        const g = P[`goutte${k}`];
        const t = (s.time * (0.7 + k * 0.13) + k * 0.37) % 1;
        g.position.y = g.userData.pos[1] - t * t * 0.9;
        g.scale.setScalar(t > 0.85 ? 0.001 : 0.6 + t * 0.6);
      }
      return true;
    }
    case 'bulle': {
      // La bulle tremble comme un film de savon ; à l'intérieur, la baguette tourne lentement.
      const w = s.time * 3.1;
      P.shellA.scale.set(1 + Math.sin(w) * 0.05, 1 - Math.sin(w) * 0.05, 1 + Math.cos(w * 1.3) * 0.04);
      P.shellB.scale.set(1 - Math.sin(w + 1) * 0.05, 1 + Math.sin(w + 1) * 0.05, 1 - Math.cos(w * 1.1) * 0.04);
      P.shellC.rotation.y = s.time * 0.6;
      P.shellC.rotation.x = Math.sin(s.time * 0.8) * 0.3;
      P.coeur.rotation.y = s.time * 1.4;
      P.coeur.position.y = P.coeur.userData.pos[1] + Math.sin(s.time * 2) * 0.05;
      return true;
    }
    case 'comete': {
      // Le noyau tourne sur lui-même, la chevelure ondule derrière lui, le halo pulse.
      P.body.rotation.z = s.time * 2.2;
      P.body.position.y = P.body.userData.pos[1] + Math.sin(s.time * 3) * 0.06;
      P.halo.scale.setScalar(1 + Math.sin(s.time * 8) * 0.12 + Math.min(1, s.charge ?? 0) * 0.4);
      P.queue0.rotation.set(Math.sin(s.time * 2.6) * 0.18, Math.sin(s.time * 2.1) * 0.25, -P.body.rotation.z);
      P.queue1.rotation.set(Math.sin(s.time * 2.6 - 0.8) * 0.22, Math.sin(s.time * 2.1 - 0.8) * 0.3, 0);
      P.queue2.rotation.set(Math.sin(s.time * 2.6 - 1.6) * 0.26, Math.sin(s.time * 2.1 - 1.6) * 0.36, 0);
      return true;
    }
    case 'epine': {
      // Rampe à pas lents d'araignée, les épines frissonnent, la fleur se balance (et se replie à l'attaque).
      P.legFL.rotation.x = swing; P.legBR.rotation.x = swing;
      P.legFR.rotation.x = -swing; P.legBL.rotation.x = -swing;
      P.body.position.y = P.body.userData.pos[1] + Math.abs(Math.sin(s.walk)) * 0.03 * s.amount;
      P.body.rotation.x = -hit * 0.35;
      for (let k = 0; k < 8; k++) {
        const e = P[`epine${k}`], r = e.userData.rest;
        e.rotation.x = r[0] + Math.sin(s.time * 9 + k * 1.7) * 0.04 + hit * 0.3;
      }
      P.tige.rotation.z = P.tige.userData.rest[2] + Math.sin(s.time * 1.3) * 0.15;
      P.fleur.scale.setScalar(1 - hit * 0.6);
      return true;
    }
    case 'diva': {
      // Démarche de scène, queue de cheval qui fouette ; le micro levé pour la note sifflée (cast), la
      // main tendue pour lancer les croches (attaque), les deux bras au ciel en phase 2.
      const cast = s.cast ?? 0, rage = s.enraged ?? 0;
      P.legL.rotation.x = swing; P.legR.rotation.x = -swing;
      const sway = Math.sin(s.walk) * 0.08 * s.amount + Math.sin(s.time * 1.2) * 0.03;
      P.torso.rotation.z = sway;
      P.armL.rotation.x = -swing * 0.6 - hit * 1.2 - cast * 0.4;
      P.armL.rotation.z = -0.15 - cast * 0.9 - rage * Math.max(0, Math.sin(s.time * 2)) * 0.6;
      P.armR.rotation.x = swing * 0.6 - cast * 2.2 - hit * 0.4 - 0.3;
      P.armR.rotation.z = 0.12 + cast * 0.1;
      if (P.head) P.head.rotation.x -= cast * 0.35;
      const whip = Math.sin(s.time * 3.2 + s.walk) * (0.18 + s.amount * 0.2 + cast * 0.3);
      P.cheveux0.rotation.z = whip;
      P.cheveux1.rotation.z = Math.sin(s.time * 3.2 + s.walk - 0.7) * (0.22 + s.amount * 0.22);
      P.cheveux2.rotation.z = Math.sin(s.time * 3.2 + s.walk - 1.4) * (0.26 + s.amount * 0.25);
      P.cheveux0.rotation.x = P.cheveux0.userData.rest[0] + s.amount * 0.25 + cast * 0.2;
      if (P.gown) P.gown.rotation.x = Math.abs(swing) * 0.15;
      P.jupon.scale.set(1 + Math.abs(sway) * 0.4, 1, 1 + Math.abs(sway) * 0.3);
      P.tiare.scale.setScalar(1 + cast * 0.25 + rage * 0.15);
      return true;
    }
    case 'projectile':
      return true;
    default:
      return false;
  }
}
