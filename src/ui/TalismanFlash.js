// Talisman de survie : l'icône du talisman jaillit au centre de l'écran, grossit en tournant
// (pixels nets, style tout en carrés), sur un éclair vert et or qui s'éteint par paliers.
import { iconURL } from '../items/icons.js';

const CSS = `
.talisman-flash { position: fixed; inset: 0; pointer-events: none; z-index: 40; display: grid; place-items: center; }
.talisman-flash .glow { position: absolute; inset: 0;
  background: radial-gradient(circle at 50% 50%, rgba(255,226,90,0.55), rgba(70,210,110,0.35) 38%, rgba(0,0,0,0) 72%);
  animation: talisman-glow 1.6s steps(8) forwards; }
.talisman-flash img { width: 64px; height: 64px; image-rendering: pixelated;
  filter: drop-shadow(0 0 0 #fff8) drop-shadow(4px 4px 0 rgba(40,30,0,0.45));
  animation: talisman-pop 1.9s cubic-bezier(.2,.9,.25,1) forwards; }
@keyframes talisman-glow { 0% { opacity: 0 } 12% { opacity: 1 } 100% { opacity: 0 } }
@keyframes talisman-pop {
  0% { transform: scale(0.4) rotateY(0deg); opacity: 0 }
  14% { transform: scale(3.2) rotateY(180deg); opacity: 1 }
  55% { transform: scale(3.8) rotateY(540deg); opacity: 1 }
  100% { transform: scale(5.5) rotateY(720deg) translateY(-14px); opacity: 0 }
}`;

export function showTalismanFlash() {
  const doc = globalThis.document;
  if (!doc?.body) return;
  if (!doc.getElementById('talisman-flash-css')) {
    const st = doc.createElement('style');
    st.id = 'talisman-flash-css';
    st.textContent = CSS;
    doc.head.appendChild(st);
  }
  const el = doc.createElement('div');
  el.className = 'talisman-flash';
  el.innerHTML = `<div class="glow"></div><img alt="" src="${iconURL('talisman_survie')}">`;
  doc.body.appendChild(el);
  setTimeout(() => el.remove(), 2100);
}
