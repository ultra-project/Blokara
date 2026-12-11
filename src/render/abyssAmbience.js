// Ambiance sous-marine d'Άβυσσος : couleur et portée du brouillard selon la zone traversée et la profondeur.
// Plus on descend, plus l'eau s'assombrit ; les eaux noires ne laissent voir qu'à quelques blocs ; les
// ténèbres du Léviathan (phase 2) referment encore l'eau autour du joueur. Fonctions pures (tests).

/** Brouillard de chaque zone : couleur (eau vue de près) et portée (blocs). */
export const ABYSS_FOG = {
  abysses_cloche: { color: 0x0f5c7a, far: 46 },
  abysses_coraux: { color: 0x0c5268, far: 42 },
  abysses_plaine: { color: 0x0a3c5a, far: 34 },
  abysses_cite: { color: 0x0a3652, far: 32 },
  abysses_ruines: { color: 0x0c3048, far: 26 },
  abysses_volcans: { color: 0x2a1c16, far: 24 },
  abysses_grottes: { color: 0x05141e, far: 18 },
  abysses_noir: { color: 0x010509, far: 8 },
  abysses_fosse: { color: 0x02090f, far: 14 },
};
const DEFAULT = ABYSS_FOG.abysses_plaine;
const clamp01 = (t) => Math.max(0, Math.min(1, t));

/**
 * Brouillard visé : { r, g, b (0..1), near, far }.
 * @param y        hauteur des yeux
 * @param biome    zone (getBiome3D)
 * @param darkness ténèbres du Léviathan, 0 à 1
 * @param inAir    la tête hors de l'eau (dans la Cloche) : on voit plus loin à travers le verre
 */
export function abyssFog(y, biome, darkness = 0, inAir = false) {
  const z = ABYSS_FOG[biome] ?? DEFAULT;
  const c = z.color;
  // L'eau s'éclaircit un peu vers le haut (une lueur lointaine filtre de très haut), et noircit au fond.
  const lift = biome === 'abysses_noir' || biome === 'abysses_fosse' ? 0.5 : 0.45 + 0.55 * clamp01((y + 30) / 150);
  let r = ((c >> 16) & 255) / 255 * lift, g = ((c >> 8) & 255) / 255 * lift, b = (c & 255) / 255 * lift;
  let far = z.far * (inAir ? 1.6 : 1);
  const d = clamp01(darkness);
  far = far + (4 - far) * d;
  r *= 1 - d * 0.9; g *= 1 - d * 0.9; b *= 1 - d * 0.85;
  return { r, g, b, near: Math.min(2, far * 0.1), far };
}

/** Rapproche `cur` de `target` (brouillard qui change en douceur), k = part du chemin faite. */
export function blendFog(cur, target, k) {
  const t = clamp01(k);
  for (const key of ['r', 'g', 'b', 'near', 'far']) cur[key] += (target[key] - cur[key]) * t;
  return cur;
}
