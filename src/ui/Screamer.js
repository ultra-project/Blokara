// Screamer : le visage du monstre (sa vraie face, repeinte en gros carrés) jaillit plein écran, la mâchoire
// se décroche sur une gueule hérissée de crocs, les yeux s'embrasent, tout tremble et se déchire, puis le
// visage s'effrite carré par carré. Rare (gameplay/frissons.js) et désactivable dans les options.
//
// Le visage est composé dans une petite image (un pixel = un carré) puis agrandie sans lissage : une
// image de 40 × 60 pixels par trame, rien de coûteux, aucun gel du navigateur.

const DURATION = 1.45; // s
const CELLS = 30;      // largeur visée du visage, en carrés

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = (x, y, s = 0) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * Prépare la grille du visage hurlant à partir d'une face échantillonnée (entity/models.js, sampleFace).
 * Rend { w, h, jawRow, jawMax, cells: Uint8ClampedArray RVB A (A = 0 vide, 1 peau, 2 œil), eyes: [{ x, y, c }] }.
 */
export function buildScreamerFace(face) {
  const U = Math.max(2, Math.round(CELLS / face.W));
  const w = face.W * U, h = face.H * U;
  const cells = new Uint8ClampedArray(w * h * 4);
  const lit = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.floor(x / U), sy = Math.floor(y / U);
      const [r, g, b, glow] = face.pixels[sy * face.W + sx];
      const i = (y * w + x) * 4;
      if (glow) {
        cells[i] = r; cells[i + 1] = g; cells[i + 2] = b; cells[i + 3] = 2;
        lit.push([x, y]);
        continue;
      }
      // Relief : grain carré, ombre sur les bords, lumière rasante par en dessous (lampe de poche sous le menton).
      const grain = 0.86 + hash(x, y, 7) * 0.22;
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y) / (U * 1.5);
      const ao = 0.55 + 0.45 * clamp(edge, 0, 1);
      const under = 0.62 + 0.55 * (y / h);
      const k = grain * ao * under * 0.78;
      cells[i] = clamp(r * k * 1.02, 0, 255);   // teint cadavérique : un peu de rouge, moins de bleu
      cells[i + 1] = clamp(g * k * 0.92, 0, 255);
      cells[i + 2] = clamp(b * k * 0.8, 0, 255);
      cells[i + 3] = 1;
    }
  }
  // Yeux : un par amas de pixels lumineux (au plus quatre), ou deux yeux rouges inventés si la face n'en a pas.
  const eyes = [];
  for (const [x, y] of lit) {
    const near = eyes.find((e) => Math.abs(e.x - x) <= U * 1.5 && Math.abs(e.y - y) <= U * 1.5);
    if (near) { near.n++; near.sx += x; near.sy += y; } else eyes.push({ n: 1, sx: x, sy: y, x, y });
  }
  for (const e of eyes) { e.x = e.sx / e.n; e.y = e.sy / e.n; }
  eyes.sort((a, b) => b.n - a.n);
  eyes.length = Math.min(eyes.length, 4);
  for (const e of eyes) {
    const i = (Math.round(e.y) * w + Math.round(e.x)) * 4;
    e.c = [cells[i], cells[i + 1], cells[i + 2]];
  }
  if (!eyes.length) {
    for (const fx of [0.3, 0.7]) {
      const x = Math.round(w * fx), y = Math.round(h * 0.42);
      for (let dy = -1; dy <= 0; dy++) for (let dx = -1; dx <= 0; dx++) {
        const i = ((y + dy) * w + x + dx) * 4;
        cells[i] = 255; cells[i + 1] = 40; cells[i + 2] = 30; cells[i + 3] = 2;
      }
      eyes.push({ x: x - 0.5, y: y - 0.5, c: [255, 40, 30] });
    }
  }
  // Mâchoire : sous les yeux, aux deux tiers du visage.
  const eyeLow = Math.max(...eyes.map((e) => e.y));
  const jawRow = clamp(Math.round(Math.max(h * 0.6, eyeLow + U * 1.5)), Math.round(h * 0.5), h - U);
  return { w, h, U, jawRow, jawMax: Math.round(h * 0.55), cells, eyes };
}

/** Compose une trame : visage, gueule ouverte de `open` (0..1), veines, effritement `dissolve` (0..1). */
export function composeScreamer(f, img, ghost, { open, veins, dissolve, seed }) {
  const { w, h, jawRow, cells } = f;
  const gap = Math.round(f.jawMax * open);
  const H = h + f.jawMax;
  const out = img.data, gh = ghost.data;
  out.fill(0); gh.fill(0);
  const put = (x, y, r, g, b) => {
    if (x < 0 || x >= w || y < 0 || y >= H) return;
    if (dissolve > 0 && hash(x, y, 91) < dissolve * 1.15 - (y / H) * 0.15) return; // s'effrite par le haut
    const i = (y * w + x) * 4;
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
    gh[i] = Math.min(255, r * 0.6 + 120); gh[i + 1] = 0; gh[i + 2] = Math.min(255, b * 0.3); gh[i + 3] = 255;
  };
  const mid = w / 2;
  // Gueule : noir au fond, gorge rougeoyante, bords sanglants.
  if (gap > 0) {
    for (let y = jawRow; y < jawRow + gap; y++) {
      const v = (y - jawRow) / gap;
      for (let x = Math.round(f.U * 0.5); x < w - Math.round(f.U * 0.5); x++) {
        const dx = Math.abs(x - mid) / mid, side = dx > 0.82;
        const throat = clamp(1 - Math.hypot(dx * 1.3, (v - 0.55) * 2.2), 0, 1);
        const n = hash(x, y, 33) * 0.25;
        const r = side ? 70 + n * 60 : 18 + throat * 150 + n * 30;
        put(x, y, r, side ? 8 : throat * 18, side ? 12 : 6 + throat * 10);
      }
    }
    // Filets de bave qui s'étirent entre les mâchoires (ils se rompent quand la gueule est grande ouverte).
    for (const fx of [0.28, 0.46, 0.71]) {
      const x = Math.round(w * fx + (hash(fx * 100, 1, seed) - 0.5) * 3);
      if (open > 0.7 && hash(x, 2, seed) > 0.35) continue;
      const cut = jawRow + Math.round(gap * (0.35 + 0.4 * hash(x, 3, seed))); // filet rompu : il pend
      for (let y = jawRow; y < jawRow + gap; y++) if ((y < cut || open < 0.5) && hash(x, y, 5) > 0.2) put(x, y, 150, 104, 104);
    }
  }
  // Visage : le haut fixe, la mâchoire descend de `gap`.
  for (let y = 0; y < h; y++) {
    const dy = y >= jawRow ? gap : 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!cells[i + 3]) continue;
      let r = cells[i], g = cells[i + 1], b = cells[i + 2];
      if (cells[i + 3] === 2) { r = Math.min(255, r + 90); g = Math.min(255, g + 70); b = Math.min(255, b + 60); }
      else if (veins > 0) {
        // Veines sombres qui rampent depuis les yeux.
        let vein = 0;
        for (const e of f.eyes) {
          const ddx = x - e.x, ddy = y - e.y, d = Math.hypot(ddx, ddy);
          const ang = Math.atan2(ddy, ddx);
          const branch = Math.abs(Math.sin(ang * 3 + hash(Math.round(d), 0, seed) * 0.8 + seed));
          if (d < veins * w * 0.55 && branch < 0.12 + 0.06 * hash(x, y, 3)) vein = Math.max(vein, 1 - d / (w * 0.6));
        }
        if (vein > 0) { r = r * 0.35 + 60 * vein; g *= 0.25; b *= 0.3; }
      }
      put(x, y + dy, r, g, b);
    }
  }
  // Crocs : dents irrégulières qui pendent de la mâchoire du haut et montent de celle du bas.
  if (gap > 1) {
    const ivory = (x, y) => { const k = 0.82 + hash(x, y, 77) * 0.25; put(x, y, 236 * k, 226 * k, 196 * k); };
    for (let x = Math.round(f.U * 0.7); x < w - Math.round(f.U * 0.7); x += 2) {
      const lenTop = Math.min(gap - 1, 1 + Math.floor(hash(x, 1, seed) * 4 * (1 - Math.abs(x - mid) / mid * 0.5)));
      const lenBot = Math.min(gap - 1, 1 + Math.floor(hash(x, 2, seed) * 3));
      if (hash(x, 9, seed) > 0.18) for (let k = 0; k < lenTop; k++) ivory(x, jawRow + k);
      if (hash(x, 8, seed) > 0.25) for (let k = 0; k < lenBot; k++) ivory(x + 1, jawRow + gap - 1 - k);
    }
  }
}

const CSS = `
.screamer { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
.screamer canvas { width: 100%; height: 100%; display: block; image-rendering: pixelated; }`;

/**
 * Lance le screamer. `face` : sampleFace(type, clé) ; `o.onDone` : appelé à la fin.
 * Rend { stop() } (ou null si le document n'est pas disponible).
 */
export function showScreamer(face, { onDone = null } = {}) {
  const doc = globalThis.document;
  if (!doc?.body || !face) return null;
  if (!doc.getElementById('screamer-css')) {
    const st = doc.createElement('style');
    st.id = 'screamer-css';
    st.textContent = CSS;
    doc.head.appendChild(st);
  }
  const f = buildScreamerFace(face);
  const H = f.h + f.jawMax;
  const small = doc.createElement('canvas');
  small.width = f.w; small.height = H;
  const sctx = small.getContext('2d');
  const ghostCv = doc.createElement('canvas');
  ghostCv.width = f.w; ghostCv.height = H;
  const gctx = ghostCv.getContext('2d');
  const img = sctx.createImageData(f.w, H), ghost = gctx.createImageData(f.w, H);

  const el = doc.createElement('div');
  el.className = 'screamer';
  const cv = doc.createElement('canvas');
  el.appendChild(cv);
  doc.body.appendChild(el);
  const ctx = cv.getContext('2d');
  const seed = Math.floor(Math.random() * 1000);
  const start = performance.now();
  let raf = 0, done = false;

  const stop = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    el.remove();
    onDone?.();
  };

  const frame = (now) => {
    if (done) return;
    const t = (now - start) / 1000;
    if (t >= DURATION) { stop(); return; }
    const W = Math.round(globalThis.innerWidth * 0.5), Hs = Math.round(globalThis.innerHeight * 0.5); // demi-résolution : les carrés restent nets
    if (cv.width !== W || cv.height !== Hs) { cv.width = W; cv.height = Hs; }
    ctx.imageSmoothingEnabled = false;

    // Phases : coupure noire, ruée, hurlement, effritement.
    const rush = clamp((t - 0.05) / 0.16, 0, 1);
    const fade = clamp((t - 0.95) / (DURATION - 0.95), 0, 1);
    const open = t < 0.05 ? 0 : clamp(easeOut(clamp((t - 0.06) / 0.2, 0, 1)) * (0.86 + 0.14 * Math.sin(t * 38)) - fade * 0.3, 0, 1);
    composeScreamer(f, img, ghost, { open, veins: clamp((t - 0.15) / 0.6, 0, 1), dissolve: easeOut(fade), seed });
    sctx.putImageData(img, 0, 0);
    gctx.putImageData(ghost, 0, 0);

    // Fond : noir, puis voile rouge sang en paliers carrés qui bat avec le cri.
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = t < 0.05 ? '#000' : `rgba(${Math.round(30 + 40 * Math.abs(Math.sin(t * 19)))},0,4,${(0.93 - fade * 0.93).toFixed(3)})`;
    ctx.clearRect(0, 0, W, Hs);
    ctx.fillRect(0, 0, W, Hs);
    if (t < 0.05) { raf = requestAnimationFrame(frame); return; }

    // Taille : le visage fonce vers le joueur et déborde de l'écran.
    const base = Math.min(W, Hs) / f.h;
    const scale = base * (0.4 + 0.62 * easeOut(rush) + 0.16 * t + fade * 0.5);
    const cell = Math.max(1, Math.round(scale));
    const shake = (1 - fade * 0.7) * (rush < 1 ? 0.6 : 1);
    const jx = Math.round((hash(Math.floor(t * 60), 1, seed) - 0.5) * cell * 3.2 * shake);
    const jy = Math.round((hash(Math.floor(t * 60), 2, seed) - 0.5) * cell * 2.4 * shake);
    const fw = f.w * cell, fh = H * cell;
    const gapNow = Math.round(f.jawMax * open);
    const ox = Math.round(W / 2 - fw / 2) + jx, oy = Math.round(Hs / 2 - ((f.h + gapNow) * cell) / 2) + jy;

    // Aberration rouge : le double sanglant décalé de part et d'autre.
    const split = Math.round(cell * (0.6 + 1.4 * Math.abs(Math.sin(t * 23))) * (1 - fade));
    ctx.globalAlpha = 0.5 * (1 - fade);
    ctx.drawImage(ghostCv, ox - split, oy, fw, fh);
    ctx.drawImage(ghostCv, ox + split, oy + Math.round(split / 2), fw, fh);
    ctx.globalAlpha = 1;
    // Visage, en bandes horizontales dont certaines glissent (image déchirée).
    const bands = 9, bandH = Math.ceil(H / bands);
    const tick = Math.floor(t * 24);
    for (let b = 0; b < bands; b++) {
      const r = hash(b, tick, seed);
      const off = r > 0.82 ? Math.round((hash(b, tick, seed + 1) - 0.5) * cell * 8) : 0;
      const sy = b * bandH, sh = Math.min(bandH, H - sy);
      if (sh <= 0) break;
      ctx.drawImage(small, 0, sy, f.w, sh, ox + off, oy + sy * cell, fw, sh * cell);
    }
    // Yeux : halos carrés concentriques en lumière additive, qui palpitent.
    ctx.globalCompositeOperation = 'lighter';
    const flick = 0.75 + 0.25 * Math.sin(t * 47) * Math.sin(t * 13);
    for (const e of f.eyes) {
      const cx = ox + (e.x + 0.5) * cell, cy = oy + (e.y + 0.5) * cell;
      const [r, g, b] = e.c;
      for (const [size, a] of [[1.5, 0.85], [2.8, 0.38], [4.6, 0.14]]) {
        const s = Math.round(size * cell * (1 + open * 0.3));
        ctx.fillStyle = `rgba(${r},${g},${b},${(a * flick * (1 - fade)).toFixed(3)})`;
        ctx.fillRect(Math.round(cx - s / 2), Math.round(cy - s / 2), s, s);
      }
      const core = Math.max(1, Math.round(cell * 0.9));
      ctx.fillStyle = `rgba(255,255,240,${(0.95 * (1 - fade)).toFixed(3)})`;
      ctx.fillRect(Math.round(cx - core / 2), Math.round(cy - core / 2), core, core);
    }
    ctx.globalCompositeOperation = 'source-over';
    // Flash blanc au moment de l'impact.
    if (t < 0.12) {
      ctx.fillStyle = `rgba(255,240,235,${(0.55 * (1 - (t - 0.05) / 0.07)).toFixed(3)})`;
      ctx.fillRect(0, 0, W, Hs);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { stop, duration: DURATION };
}
