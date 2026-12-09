// Textures des cinq gros explosifs (motif 'dynamite', variantes 1 à 5 ; la variante 0 est la dynamite).
// Le même dessin existe deux fois : en JavaScript pour les icônes (explosivePixel) et en GLSL pour le
// terrain (EXPLOSIVE_GLSL, appelé par render/TerrainMaterial.js). Toute retouche se fait des deux côtés.
//
//  1. Baril de poudre noire : douelles de chêne bombées, cercles de fer rivetés, étiquette de papier,
//     couvercle en planches avec sa bonde et de la poudre renversée autour.
//  2. Caisse de nitroglycérine : caisse de pin cloutée, losange rouge peint au pochoir ; entre les
//     lattes, la paille et les bonbonnes de verre au liquide jaune huileux, bouchons de liège dessus.
//  3. Charge de plastic : quatre pains enveloppés de film kaki, étiquettes, ruban adhésif noir, deux
//     détonateurs reliés par des fils rouge et bleu à un minuteur à afficheur rouge allumé.
//  4. Bombe à sous-munitions : coque d'acier kaki usée, joint de la coquille, rivets, bande jaune
//     d'explosif ; dessus, l'hélice d'armement de la fusée ; dessous, l'empennage en croix.
//  5. Bombe atomique : acier peint en jaune, écaillé, trèfle de radioactivité, chevrons noirs et jaunes,
//     trappe boulonnée sur le dessus.
//
// `face` : 0 dessus, 1 dessous, 2 côté ; (px, py) de 0 à 15, py = 15 en haut. Rend [[r, g, b], k, émission].

const fract = (x) => x - Math.floor(x);
/** Même hachage que hash21 du shader (approché : seul l'aspect compte, pas l'égalité au bit près). */
export function hash2(x, y) {
  let px = fract(x * 123.34), py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  px += d; py += d;
  return fract(px * py);
}
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

const OAK = [0.5, 0.32, 0.18];
const IRON = [0.17, 0.17, 0.19];
const PINE = [0.78, 0.62, 0.4];
const FILM = [0.36, 0.38, 0.24];
const CASE = [0.33, 0.36, 0.25];
const YEL = [0.83, 0.66, 0.13];
const BLACK = [0.07, 0.07, 0.07];

export function explosivePixel(v, face, px, py, g = 0.5) {
  const top = face === 0, side = face === 2;
  const dx = px - 7.5, dy = py - 7.5, d = Math.hypot(dx, dy);
  const h = hash2(px + v * 17, py + face * 31);

  if (v === 1) { // --- Baril de poudre noire
    if (side) {
      const lx = px % 4, stave = Math.floor(px / 4);
      if (py === 1 || py === 2 || py === 13 || py === 14 || py === 5 || py === 10) {
        if (lx === 2 && (py === 2 || py === 14)) return [[0.46, 0.44, 0.41], 1, 0];       // rivet
        if (h > 0.86) return [[0.36, 0.19, 0.09], 1, 0];                                     // rouille
        return [IRON, (py === 2 || py === 14 ? 1.3 : py === 5 || py === 10 ? 1.05 : 0.8) * (0.92 + 0.16 * g), 0];
      }
      if (px >= 5 && px <= 10 && py >= 6 && py <= 9) {                                        // étiquette
        if ((py === 8 && (px === 6 || px === 7 || px === 9)) || (py === 7 && (px === 6 || px === 8 || px === 9))) return [[0.16, 0.13, 0.1], 1, 0]; // texte
        const edge = px === 5 || px === 10 || py === 6 || py === 9;
        return [[0.86, 0.8, 0.62], (edge ? 0.82 : 1) * (0.9 + 0.1 * g), 0];
      }
      if (py <= 3 && h > 0.8) return [BLACK, 1, 0];                                          // poudre qui a fui
      const bulge = 0.78 + 0.3 * (1 - Math.abs(py - 7.5) / 7.5);
      let k = bulge * [0.62, 1.06, 1.0, 0.88][lx] * [1, 0.92, 1.06, 0.96][stave] * (0.92 + 0.16 * g);
      if (hash2(px, Math.floor(py / 3) + stave * 7) > 0.8) k *= 0.85;                        // fil du bois
      return [OAK, k, 0];
    }
    if (d > 7.3) return [mul(OAK, 0.55), 0.85 + 0.25 * g, 0];                                 // bouts des douelles
    if (d > 6.2) return [IRON, d > 6.8 ? 1.15 : 0.85, 0];                                    // cercle
    if (top) {
      const b = Math.hypot(px - 10.5, py - 5.5);
      if (b < 1.3) return [[0.06, 0.05, 0.04], 1, 0];                                         // bonde
      if (b < 2.2) return [[0.3, 0.2, 0.12], 1, 0];
      if (b < 4.2 && h > 0.72) return [BLACK, 1, 0];                                          // poudre renversée
    }
    const ly = py % 4, board = Math.floor(py / 4);
    return [OAK, [0.66, 1.05, 1.0, 0.9][ly] * [1, 0.94, 1.05, 0.97][board] * (0.9 + 0.18 * g), 0];
  }

  if (v === 2) { // --- Caisse de nitroglycérine
    const frame = px <= 1 || px >= 14 || py <= 1 || py >= 14;
    if (frame) {
      if ((px === 1 || px === 14) && (py === 1 || py === 14)) return [[0.32, 0.32, 0.34], 1.1, 0]; // clou
      const edge = px === 0 || px === 15 || py === 0 || py === 15;
      return [PINE, (edge ? 0.68 : 0.92) * (0.9 + 0.16 * g), 0];
    }
    if (side) {
      const slat = (py >= 2 && py <= 5) || (py >= 9 && py <= 11);
      if (slat) {
        const dd = Math.abs(dx) + Math.abs(dy);
        if (dd >= 3.5 && dd <= 4.6 && g < 0.9) return [[0.72, 0.12, 0.08], 0.92 + 0.12 * g, 0]; // losange rouge
        let k = (0.9 + 0.16 * g) * (py === 5 || py === 11 ? 0.8 : py === 2 || py === 9 ? 1.08 : 1);
        if (hash2(Math.floor(px / 3), py) > 0.85) k *= 0.88;
        return [PINE, k, 0];
      }
      if ((py === 6 || py === 13) && h > 0.4) return [[0.75, 0.62, 0.28], 0.9 + 0.2 * g, 0]; // paille
      const lx = px % 5;
      if (lx >= 1 && lx <= 3) return [[0.66, 0.62, 0.3], lx === 1 ? 1.35 : lx === 2 ? 1 : 0.7, 0.12]; // bonbonne
      return [[0.1, 0.08, 0.05], 1, 0];
    }
    if (top) {
      const slat = (py >= 2 && py <= 4) || (py >= 7 && py <= 8) || (py >= 11 && py <= 13);
      if (!slat) {
        const cy = py <= 6 ? 5.5 : 9.5;
        const b = Math.min(Math.hypot(px - 4, py - cy), Math.hypot(px - 8, py - cy), Math.hypot(px - 12, py - cy));
        if (b < 0.9) return [[0.55, 0.38, 0.22], 1, 0];                                       // liège
        if (b < 1.7) return [[0.85, 0.82, 0.45], 1.1, 0.15];                                 // goulot
        return h > 0.45 ? [[0.75, 0.62, 0.28], 0.85 + 0.2 * g, 0] : [[0.12, 0.09, 0.05], 1, 0];
      }
    }
    return [PINE, (py % 4 === 0 ? 0.75 : 1) * (0.9 + 0.16 * g), 0];
  }

  if (v === 3) { // --- Charge de plastic
    if (top) {
      if (px >= 3 && px <= 12 && py >= 5 && py <= 10) {                                      // minuteur
        if (px >= 4 && px <= 11 && py >= 7 && py <= 9) {
          const lit = (px + py * 3) % 3 !== 0 && px !== 7 && px !== 8 ? 1 : 0;
          if ((px === 7 || px === 8) && py === 8) return [[1, 0.14, 0.08], 1, 0.9];           // deux-points
          return lit ? [[1, 0.12, 0.08], 1, 0.9] : [[0.14, 0.02, 0.02], 1, 0];
        }
        if (py === 6 && (px === 5 || px === 7 || px === 9)) return [[0.42, 0.42, 0.44], 1, 0]; // touches
        const edge = px === 3 || px === 12 || py === 5 || py === 10;
        return [[0.08, 0.08, 0.09], edge ? 1.9 : 1, 0];
      }
      if (px === 3 && py >= 11) return [[0.72, 0.08, 0.06], 1, 0];                            // fil rouge
      if (px === 12 && py >= 11) return [[0.1, 0.2, 0.62], 1, 0];                             // fil bleu
    }
    if (side) {
      if (px === 3 && py >= 9) return py <= 10 ? [[0.62, 0.62, 0.64], py === 10 ? 1.2 : 0.9, 0] : [[0.72, 0.08, 0.06], 1, 0];
      if (px === 12 && py >= 11) return py <= 12 ? [[0.62, 0.62, 0.64], py === 12 ? 1.2 : 0.9, 0] : [[0.1, 0.2, 0.62], 1, 0];
      if (py === 8) return [[0.18, 0.19, 0.12], 1, 0];                                       // joint entre pains
      // Marquage imprimé en lignes claires sur le film.
      if ((py === 4 || py === 12) && ((px >= 1 && px <= 5) || (px >= 10 && px <= 14)) && (px + py) % 3 !== 0) return [[0.78, 0.72, 0.52], 0.92 + 0.1 * g, 0];
      if ((py === 3 || py === 11) && ((px >= 2 && px <= 4) || (px >= 11 && px <= 13))) return [[0.7, 0.64, 0.46], 0.9 + 0.1 * g, 0];
    }
    if (px === 7 || px === 8) return [[0.1, 0.1, 0.11], px === 7 ? 1.35 : 1, 0];            // ruban adhésif
    let k = (0.92 + 0.12 * g) * (py === 7 && side ? 0.75 : 1);
    if (hash2(px, Math.floor(py / 2)) > 0.85) k *= 1.14;                                     // plis du film
    return [FILM, k, 0];
  }

  if (v === 4) { // --- Bombe à sous-munitions
    if (side) {
      if (px === 7) return [[0.12, 0.13, 0.1], 1, 0];                                         // joint de la coquille
      if ((px === 1 || px === 14 || ((px === 6 || px === 9) && py >= 4 && py <= 10)) && py % 3 === 1 && py !== 13) return [[0.5, 0.52, 0.42], 1, 0]; // rivets
      if (py === 12 || py === 13) return [[0.82, 0.68, 0.12], 0.92 + 0.1 * g, 0];           // bande jaune
      if (py === 9 && ((px >= 2 && px <= 5) || (px >= 10 && px <= 13)) && px % 2 === 0) return [[0.08, 0.08, 0.07], 1, 0];
      if (h > 0.93) return [[0.44, 0.44, 0.43], 1, 0];                                       // peinture écaillée
      let k = (0.9 + 0.14 * g) * (px === 8 ? 1.15 : px === 0 || px === 15 ? 0.7 : 1);
      if (py === 2 || py === 3) k *= 0.75;                                                    // sangle
      if ((py === 2 || py === 3) && (px === 3 || px === 12)) return [[0.5, 0.5, 0.46], 1, 0];
      return [CASE, k, 0];
    }
    if (top) {
      const a = Math.atan2(dy, dx);
      if (d >= 5.2 && d <= 6.4) {
        const bolt = Math.abs(fract(a / (Math.PI / 3) + 0.5) - 0.5) < 0.12;
        return [[0.45, 0.46, 0.44], bolt ? 1.45 : 0.9 + 0.12 * g, 0];
      }
      if (d < 5.2) {
        if (d < 1.2) return [[0.75, 0.58, 0.25], 1.1, 0];                                    // moyeu
        if (d <= 4.8 && (Math.abs(dx - dy) <= 1 || Math.abs(dx + dy) <= 1)) return [[0.55, 0.55, 0.52], dx > 0 ? 1.1 : 0.85, 0]; // hélice
        return [[0.16, 0.17, 0.15], 1, 0];
      }
    } else if (Math.abs(dx - dy) <= 0.8 || Math.abs(dx + dy) <= 0.8) return [[0.2, 0.22, 0.16], 1, 0]; // empennage
    return [CASE, (0.88 + 0.14 * g) * (px === 0 || px === 15 || py === 0 || py === 15 ? 0.7 : 1), 0];
  }

  // --- Bombe atomique
  const hazard = (x, y) => ((x + y) % 6 + 6) % 6 < 3;
  if (side) {
    if (py <= 2) return hazard(px, py) ? [BLACK, 1, 0] : [YEL, 1.08, 0];                     // chevrons
    if (py === 3) return [YEL, 0.6, 0];
    const tx = px - 7.5, ty = py - 8.5, td = Math.hypot(tx, ty);
    if (td <= 1.3) return [BLACK, 1, 0];
    if (td >= 2.2 && td <= 5.6) {
      const deg = (Math.atan2(ty, tx) * 180 / Math.PI + 360) % 360;
      const m = ((deg - 30) % 120 + 120) % 120;
      if (m < 30 || m > 90) return [BLACK, 1, 0];                                            // trèfle
    }
    if (py === 14 && px % 3 === 1) return [[0.95, 0.8, 0.25], 1.1, 0];                      // rivets
    if (h > 0.95) return [[0.5, 0.5, 0.5], 1, 0];                                            // éclats de peinture
    let k = (0.9 + 0.12 * g) * (px === 0 || px === 15 ? 0.7 : 1) * (py <= 5 ? 0.88 : 1);
    if (hash2(Math.floor(px / 2), Math.floor(py / 3)) > 0.9) k *= 0.86;                     // salissures
    return [YEL, k, 0];
  }
  if (!top) return hazard(px, py) ? [BLACK, 1, 0] : [YEL, 1.04, 0];
  if (d <= 6.5) {
    const a = Math.atan2(dy, dx);
    if (d >= 5.4 && Math.abs(fract(a / (Math.PI / 4) + 0.5) - 0.5) < 0.14) return [[0.66, 0.66, 0.64], 1.2, 0]; // boulons
    if (d >= 5.4) return [[0.38, 0.39, 0.4], 0.78, 0];
    if (px >= 6 && px <= 9 && py >= 7 && py <= 8) return [[0.3, 0.31, 0.32], py === 8 ? 1.4 : 0.9, 0]; // anneau de levage
    return [[0.38, 0.39, 0.4], 0.9 + 0.16 * g, 0];
  }
  return [YEL, (0.9 + 0.12 * g) * (px === 0 || px === 15 || py === 0 || py === 15 ? 0.7 : 1), 0];
}

/**
 * Même dessin en GLSL. `explosiveTexel(v, face, p, g)` rend vec4(couleur × détail, émission).
 * Les fonctions hash21 et le reste du shader de terrain sont disponibles.
 */
export const EXPLOSIVE_GLSL = /* glsl */ `
  vec3 exMul(vec3 c, float k) { return c * k; }
  float exHash(float x, float y) {
    vec2 q = fract(vec2(x * 123.34, y * 456.21));
    q += dot(q, q + 45.32);
    return fract(q.x * q.y);
  }
  bool exHaz(float x, float y) { return mod(x + y, 6.0) < 3.0; }
  vec4 explosiveTexel(float v, float face, vec2 p, float g) {
    float px = p.x, py = p.y;
    bool top = face == 0.0, side = face == 2.0;
    float dx = px - 7.5, dy = py - 7.5, d = length(vec2(dx, dy));
    float h = exHash(px + v * 17.0, py + face * 31.0);
    vec3 OAK = vec3(0.5, 0.32, 0.18), IRON = vec3(0.17, 0.17, 0.19), PINE = vec3(0.78, 0.62, 0.4);
    vec3 FILM = vec3(0.36, 0.38, 0.24), CASEC = vec3(0.33, 0.36, 0.25), YEL = vec3(0.83, 0.66, 0.13), BLK = vec3(0.07);

    if (v == 1.0) {
      if (side) {
        float lx = mod(px, 4.0), stave = floor(px / 4.0);
        if (py == 1.0 || py == 2.0 || py == 13.0 || py == 14.0 || py == 5.0 || py == 10.0) {
          if (lx == 2.0 && (py == 2.0 || py == 14.0)) return vec4(0.46, 0.44, 0.41, 0.0);
          if (h > 0.86) return vec4(0.36, 0.19, 0.09, 0.0);
          float k = (py == 2.0 || py == 14.0 ? 1.3 : (py == 5.0 || py == 10.0) ? 1.05 : 0.8) * (0.92 + 0.16 * g);
          return vec4(IRON * k, 0.0);
        }
        if (px >= 5.0 && px <= 10.0 && py >= 6.0 && py <= 9.0) {
          if ((py == 8.0 && (px == 6.0 || px == 7.0 || px == 9.0)) || (py == 7.0 && (px == 6.0 || px == 8.0 || px == 9.0))) return vec4(0.16, 0.13, 0.1, 0.0);
          bool edge = px == 5.0 || px == 10.0 || py == 6.0 || py == 9.0;
          return vec4(vec3(0.86, 0.8, 0.62) * (edge ? 0.82 : 1.0) * (0.9 + 0.1 * g), 0.0);
        }
        if (py <= 3.0 && h > 0.8) return vec4(BLK, 0.0);
        float bulge = 0.78 + 0.3 * (1.0 - abs(py - 7.5) / 7.5);
        float sh = lx == 0.0 ? 0.62 : lx == 1.0 ? 1.06 : lx == 2.0 ? 1.0 : 0.88;
        float st = stave == 0.0 ? 1.0 : stave == 1.0 ? 0.92 : stave == 2.0 ? 1.06 : 0.96;
        float k = bulge * sh * st * (0.92 + 0.16 * g);
        if (exHash(px, floor(py / 3.0) + stave * 7.0) > 0.8) k *= 0.85;
        return vec4(OAK * k, 0.0);
      }
      if (d > 7.3) return vec4(OAK * 0.55 * (0.85 + 0.25 * g), 0.0);
      if (d > 6.2) return vec4(IRON * (d > 6.8 ? 1.15 : 0.85), 0.0);
      if (top) {
        float b = length(vec2(px - 10.5, py - 5.5));
        if (b < 1.3) return vec4(0.06, 0.05, 0.04, 0.0);
        if (b < 2.2) return vec4(0.3, 0.2, 0.12, 0.0);
        if (b < 4.2 && h > 0.72) return vec4(BLK, 0.0);
      }
      float ly = mod(py, 4.0), board = floor(py / 4.0);
      float sh = ly == 0.0 ? 0.66 : ly == 1.0 ? 1.05 : ly == 2.0 ? 1.0 : 0.9;
      float bt = board == 0.0 ? 1.0 : board == 1.0 ? 0.94 : board == 2.0 ? 1.05 : 0.97;
      return vec4(OAK * sh * bt * (0.9 + 0.18 * g), 0.0);
    }

    if (v == 2.0) {
      bool frame = px <= 1.0 || px >= 14.0 || py <= 1.0 || py >= 14.0;
      if (frame) {
        if ((px == 1.0 || px == 14.0) && (py == 1.0 || py == 14.0)) return vec4(vec3(0.32, 0.32, 0.34) * 1.1, 0.0);
        bool edge = px == 0.0 || px == 15.0 || py == 0.0 || py == 15.0;
        return vec4(PINE * (edge ? 0.68 : 0.92) * (0.9 + 0.16 * g), 0.0);
      }
      if (side) {
        bool slat = (py >= 2.0 && py <= 5.0) || (py >= 9.0 && py <= 11.0);
        if (slat) {
          float dd = abs(dx) + abs(dy);
          if (dd >= 3.5 && dd <= 4.6 && g < 0.9) return vec4(vec3(0.72, 0.12, 0.08) * (0.92 + 0.12 * g), 0.0);
          float k = (0.9 + 0.16 * g) * ((py == 5.0 || py == 11.0) ? 0.8 : (py == 2.0 || py == 9.0) ? 1.08 : 1.0);
          if (exHash(floor(px / 3.0), py) > 0.85) k *= 0.88;
          return vec4(PINE * k, 0.0);
        }
        if ((py == 6.0 || py == 13.0) && h > 0.4) return vec4(vec3(0.75, 0.62, 0.28) * (0.9 + 0.2 * g), 0.0);
        float lx = mod(px, 5.0);
        if (lx >= 1.0 && lx <= 3.0) return vec4(vec3(0.66, 0.62, 0.3) * (lx == 1.0 ? 1.35 : lx == 2.0 ? 1.0 : 0.7), 0.12);
        return vec4(0.1, 0.08, 0.05, 0.0);
      }
      if (top) {
        bool slat = (py >= 2.0 && py <= 4.0) || (py >= 7.0 && py <= 8.0) || (py >= 11.0 && py <= 13.0);
        if (!slat) {
          float cy = py <= 6.0 ? 5.5 : 9.5;
          float b = min(min(length(vec2(px - 4.0, py - cy)), length(vec2(px - 8.0, py - cy))), length(vec2(px - 12.0, py - cy)));
          if (b < 0.9) return vec4(0.55, 0.38, 0.22, 0.0);
          if (b < 1.7) return vec4(vec3(0.85, 0.82, 0.45) * 1.1, 0.15);
          return h > 0.45 ? vec4(vec3(0.75, 0.62, 0.28) * (0.85 + 0.2 * g), 0.0) : vec4(0.12, 0.09, 0.05, 0.0);
        }
      }
      return vec4(PINE * (mod(py, 4.0) == 0.0 ? 0.75 : 1.0) * (0.9 + 0.16 * g), 0.0);
    }

    if (v == 3.0) {
      if (top) {
        if (px >= 3.0 && px <= 12.0 && py >= 5.0 && py <= 10.0) {
          if (px >= 4.0 && px <= 11.0 && py >= 7.0 && py <= 9.0) {
            if ((px == 7.0 || px == 8.0) && py == 8.0) return vec4(1.0, 0.14, 0.08, 0.9);
            bool lit = mod(px + py * 3.0, 3.0) != 0.0 && px != 7.0 && px != 8.0;
            return lit ? vec4(1.0, 0.12, 0.08, 0.9) : vec4(0.14, 0.02, 0.02, 0.0);
          }
          if (py == 6.0 && (px == 5.0 || px == 7.0 || px == 9.0)) return vec4(0.42, 0.42, 0.44, 0.0);
          bool edge = px == 3.0 || px == 12.0 || py == 5.0 || py == 10.0;
          return vec4(vec3(0.08, 0.08, 0.09) * (edge ? 1.9 : 1.0), 0.0);
        }
        if (px == 3.0 && py >= 11.0) return vec4(0.72, 0.08, 0.06, 0.0);
        if (px == 12.0 && py >= 11.0) return vec4(0.1, 0.2, 0.62, 0.0);
      }
      if (side) {
        if (px == 3.0 && py >= 9.0) return py <= 10.0 ? vec4(vec3(0.62, 0.62, 0.64) * (py == 10.0 ? 1.2 : 0.9), 0.0) : vec4(0.72, 0.08, 0.06, 0.0);
        if (px == 12.0 && py >= 11.0) return py <= 12.0 ? vec4(vec3(0.62, 0.62, 0.64) * (py == 12.0 ? 1.2 : 0.9), 0.0) : vec4(0.1, 0.2, 0.62, 0.0);
        if (py == 8.0) return vec4(0.18, 0.19, 0.12, 0.0);
        if ((py == 4.0 || py == 12.0) && ((px >= 1.0 && px <= 5.0) || (px >= 10.0 && px <= 14.0)) && mod(px + py, 3.0) != 0.0) return vec4(vec3(0.78, 0.72, 0.52) * (0.92 + 0.1 * g), 0.0);
        if ((py == 3.0 || py == 11.0) && ((px >= 2.0 && px <= 4.0) || (px >= 11.0 && px <= 13.0))) return vec4(vec3(0.7, 0.64, 0.46) * (0.9 + 0.1 * g), 0.0);
      }
      if (px == 7.0 || px == 8.0) return vec4(vec3(0.1, 0.1, 0.11) * (px == 7.0 ? 1.35 : 1.0), 0.0);
      float k = (0.92 + 0.12 * g) * ((py == 7.0 && side) ? 0.75 : 1.0);
      if (exHash(px, floor(py / 2.0)) > 0.85) k *= 1.14;
      return vec4(FILM * k, 0.0);
    }

    if (v == 4.0) {
      if (side) {
        if (px == 7.0) return vec4(0.12, 0.13, 0.1, 0.0);
        if ((px == 1.0 || px == 14.0 || ((px == 6.0 || px == 9.0) && py >= 4.0 && py <= 10.0)) && mod(py, 3.0) == 1.0 && py != 13.0) return vec4(0.5, 0.52, 0.42, 0.0);
        if (py == 12.0 || py == 13.0) return vec4(vec3(0.82, 0.68, 0.12) * (0.92 + 0.1 * g), 0.0);
        if (py == 9.0 && ((px >= 2.0 && px <= 5.0) || (px >= 10.0 && px <= 13.0)) && mod(px, 2.0) == 0.0) return vec4(0.08, 0.08, 0.07, 0.0);
        if (h > 0.93) return vec4(0.44, 0.44, 0.43, 0.0);
        if ((py == 2.0 || py == 3.0) && (px == 3.0 || px == 12.0)) return vec4(0.5, 0.5, 0.46, 0.0);
        float k = (0.9 + 0.14 * g) * (px == 8.0 ? 1.15 : (px == 0.0 || px == 15.0) ? 0.7 : 1.0);
        if (py == 2.0 || py == 3.0) k *= 0.75;
        return vec4(CASEC * k, 0.0);
      }
      if (top) {
        float a = atan(dy, dx);
        if (d >= 5.2 && d <= 6.4) {
          bool bolt = abs(fract(a / (3.14159265 / 3.0) + 0.5) - 0.5) < 0.12;
          return vec4(vec3(0.45, 0.46, 0.44) * (bolt ? 1.45 : 0.9 + 0.12 * g), 0.0);
        }
        if (d < 5.2) {
          if (d < 1.2) return vec4(vec3(0.75, 0.58, 0.25) * 1.1, 0.0);
          if (d <= 4.8 && (abs(dx - dy) <= 1.0 || abs(dx + dy) <= 1.0)) return vec4(vec3(0.55, 0.55, 0.52) * (dx > 0.0 ? 1.1 : 0.85), 0.0);
          return vec4(0.16, 0.17, 0.15, 0.0);
        }
      } else if (abs(dx - dy) <= 0.8 || abs(dx + dy) <= 0.8) return vec4(0.2, 0.22, 0.16, 0.0);
      return vec4(CASEC * (0.88 + 0.14 * g) * ((px == 0.0 || px == 15.0 || py == 0.0 || py == 15.0) ? 0.7 : 1.0), 0.0);
    }

    if (side) {
      if (py <= 2.0) return exHaz(px, py) ? vec4(BLK, 0.0) : vec4(YEL * 1.08, 0.0);
      if (py == 3.0) return vec4(YEL * 0.6, 0.0);
      float tx = px - 7.5, ty = py - 8.5, td = length(vec2(tx, ty));
      if (td <= 1.3) return vec4(BLK, 0.0);
      if (td >= 2.2 && td <= 5.6) {
        float deg = mod(degrees(atan(ty, tx)) + 360.0, 360.0);
        float m = mod(deg - 30.0 + 360.0, 120.0);
        if (m < 30.0 || m > 90.0) return vec4(BLK, 0.0);
      }
      if (py == 14.0 && mod(px, 3.0) == 1.0) return vec4(vec3(0.95, 0.8, 0.25) * 1.1, 0.0);
      if (h > 0.95) return vec4(0.5, 0.5, 0.5, 0.0);
      float k = (0.9 + 0.12 * g) * ((px == 0.0 || px == 15.0) ? 0.7 : 1.0) * (py <= 5.0 ? 0.88 : 1.0);
      if (exHash(floor(px / 2.0), floor(py / 3.0)) > 0.9) k *= 0.86;
      return vec4(YEL * k, 0.0);
    }
    if (!top) return exHaz(px, py) ? vec4(BLK, 0.0) : vec4(YEL * 1.04, 0.0);
    if (d <= 6.5) {
      float a = atan(dy, dx);
      if (d >= 5.4 && abs(fract(a / (3.14159265 / 4.0) + 0.5) - 0.5) < 0.14) return vec4(vec3(0.66, 0.66, 0.64) * 1.2, 0.0);
      if (d >= 5.4) return vec4(vec3(0.38, 0.39, 0.4) * 0.78, 0.0);
      if (px >= 6.0 && px <= 9.0 && py >= 7.0 && py <= 8.0) return vec4(vec3(0.3, 0.31, 0.32) * (py == 8.0 ? 1.4 : 0.9), 0.0);
      return vec4(vec3(0.38, 0.39, 0.4) * (0.9 + 0.16 * g), 0.0);
    }
    return vec4(YEL * (0.9 + 0.12 * g) * ((px == 0.0 || px == 15.0 || py == 0.0 || py == 15.0) ? 0.7 : 1.0), 0.0);
  }
`;
