// Malédiction du grand veilleur : son visage fantôme (pixels nets, 16 × 16) surgit au centre de
// l'écran, grandit vers le joueur en tremblant, l'œil s'allume puis tout s'efface par paliers.

const CSS = `
.curse-flash { position: fixed; inset: 0; pointer-events: none; z-index: 40; display: grid; place-items: center; }
.curse-flash .veil { position: absolute; inset: 0;
  background: radial-gradient(circle at 50% 50%, rgba(60,90,70,0.0) 20%, rgba(20,40,30,0.55) 80%);
  animation: curse-veil 3s steps(10) forwards; }
.curse-flash canvas { width: 160px; height: 160px; image-rendering: pixelated; opacity: 0;
  animation: curse-face 3s steps(24) forwards; }
@keyframes curse-veil { 0% { opacity: 0 } 15% { opacity: 1 } 70% { opacity: 0.8 } 100% { opacity: 0 } }
@keyframes curse-face {
  0% { transform: scale(0.6); opacity: 0 }
  18% { transform: scale(1.6) translateX(-2px); opacity: 0.75 }
  30% { transform: scale(1.9) translateX(2px); opacity: 0.8 }
  45% { transform: scale(2.2) translateX(-2px); opacity: 0.8 }
  70% { transform: scale(2.8); opacity: 0.55 }
  100% { transform: scale(3.6); opacity: 0 }
}`;

/** Dessine le visage du grand veilleur : peau grise mousseuse, épines claires, grand œil orangé à pupille fendue. */
export function drawCurseFace(ctx) {
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  for (let y = 2; y < 14; y++) {
    for (let x = 2; x < 14; x++) {
      const h = hash(x, y) % 7, edge = x === 2 || x === 13 || y === 2 || y === 13;
      const g = edge ? 120 : 150 + h * 6;
      px(x, y, (h === 0 && !edge) ? '#6e8a5e' : `rgb(${g - 6},${g},${g - 14})`); // taches de mousse
    }
  }
  for (const [x, y] of [[1, 4], [1, 10], [14, 5], [14, 11], [5, 1], [10, 1], [4, 14], [11, 14], [0, 4], [15, 11]]) px(x, y, '#e8e0c8'); // épines
  // Œil : blanc veiné, iris orangé, pupille verticale.
  for (let y = 5; y < 11; y++) for (let x = 4; x < 12; x++) px(x, y, (x === 4 || x === 11) && (y === 5 || y === 10) ? '#9a9a8a' : '#f0ece0');
  for (let y = 6; y < 10; y++) for (let x = 6; x < 10; x++) px(x, y, (x + y) % 3 ? '#e89030' : '#f4b040');
  px(7, 6, '#2a1a10'); px(7, 7, '#2a1a10'); px(7, 8, '#2a1a10'); px(8, 7, '#2a1a10'); px(8, 8, '#2a1a10'); px(8, 9, '#2a1a10');
  px(9, 6, '#fff8e0'); // reflet
  px(5, 9, '#c86a6a'); px(10, 5, '#c86a6a'); // veines
}

export function showCurseFlash() {
  const doc = globalThis.document;
  if (!doc?.body) return;
  if (!doc.getElementById('curse-flash-css')) {
    const st = doc.createElement('style');
    st.id = 'curse-flash-css';
    st.textContent = CSS;
    doc.head.appendChild(st);
  }
  const el = doc.createElement('div');
  el.className = 'curse-flash';
  el.innerHTML = '<div class="veil"></div>';
  const cv = doc.createElement('canvas');
  cv.width = 16; cv.height = 16;
  drawCurseFace(cv.getContext('2d'));
  el.appendChild(cv);
  doc.body.appendChild(el);
  setTimeout(() => el.remove(), 3100);
}
