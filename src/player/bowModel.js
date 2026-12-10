// Arc en 3D pour les vues du joueur : poignée gainée de cuir, branches en segments qui fléchissent avec
// la tension, pointes recourbées en corne, corde tendue d'une pointe à l'autre en passant par le point
// d'encoche (tiré par la main, puis qui vibre après la décoche), flèche encochée.
// Repère : l'arc est le long de +Y (poignée à l'origine), la corde du côté +Z (vers l'archer), la cible
// vers −Z. Unités : l'arc mesure environ 1,1 de haut.
import * as THREE from 'three';
import { limbBend } from './weaponAnim.js';

const RISER_HALF = 0.11;   // demi-hauteur de la poignée
const LIMB_LEN = 0.44;     // longueur d'une branche
const SEGMENTS = 8;
export const DRAW_LENGTH = 0.46; // allonge : recul du point d'encoche à pleine tension
const ARROW_LEN = 0.62;

const COLORS = {
  wood: 0x8a5a2e, woodDark: 0x6b4322, grip: 0x3a2618, wrap: 0xb08a5a,
  horn: 0xe6d8b8, string: 0xefe8d6, shaft: 0xc7a066, head: 0x9ea5ad, feather: 0xc8412f, featherB: 0xf2efe6,
};

function mat(color) {
  const m = new THREE.MeshLambertMaterial({ color });
  m.userData.base = new THREE.Color(color);
  return m;
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** Points de la branche (repère de l'arc) : la branche part de la poignée et se courbe vers +Z. */
export function limbPoints(bend, sign = 1, out = []) {
  let y = sign * RISER_HALF, z = -0.012, ang = 0.12; // légère réflexe au départ de la branche
  out.length = 0;
  out.push([0, y, z, ang]);
  const step = LIMB_LEN / SEGMENTS;
  for (let i = 0; i < SEGMENTS; i++) {
    // La courbure se concentre vers l'extérieur de la branche (branches effilées).
    const s = (i + 0.5) / SEGMENTS;
    ang = 0.12 + bend * Math.pow(s, 1.35);
    y += sign * Math.cos(ang) * step;
    z += Math.sin(ang) * step;
    out.push([0, y, z, ang]);
  }
  return out;
}

/**
 * Construit l'arc : { group, kind: 'flat', materials, bow: true, update({ draw, vib, arrow, nock }) }.
 * `draw` (0..1) : tension ; `vib` : vibration de la corde (fraction d'allonge) ; `arrow` : flèche
 * encochée visible ; `nock` (THREE.Vector3, repère de l'arc, facultatif) : point où la main tient la corde.
 */
export function buildBow() {
  const group = new THREE.Group();
  const m = {
    wood: mat(COLORS.wood), woodDark: mat(COLORS.woodDark), grip: mat(COLORS.grip), wrap: mat(COLORS.wrap),
    horn: mat(COLORS.horn), string: mat(COLORS.string), shaft: mat(COLORS.shaft), head: mat(COLORS.head),
    feather: mat(COLORS.feather), featherB: mat(COLORS.featherB),
  };
  const materials = Object.values(m);

  // Poignée : bois sombre, gaine de cuir au centre, fils de ligature aux deux bouts, appui-flèche.
  const riser = new THREE.Mesh(box(0.062, RISER_HALF * 2 + 0.02, 0.06), m.woodDark);
  riser.position.z = -0.012;
  const grip = new THREE.Mesh(box(0.068, 0.12, 0.066), m.grip);
  grip.position.set(0, -0.015, -0.012);
  const wrapA = new THREE.Mesh(box(0.07, 0.014, 0.068), m.wrap);
  wrapA.position.set(0, 0.052, -0.012);
  const wrapB = wrapA.clone(); wrapB.position.y = -0.082;
  const shelf = new THREE.Mesh(box(0.02, 0.012, 0.05), m.woodDark);
  shelf.position.set(-0.03, 0.062, -0.012);
  group.add(riser, grip, wrapA, wrapB, shelf);

  // Branches : segments effilés, reliés bout à bout, repositionnés à chaque image.
  const limbs = [1, -1].map((sign) => {
    const segs = [];
    for (let i = 0; i < SEGMENTS; i++) {
      const s = i / SEGMENTS;
      const g = box(0.06 - 0.028 * s, LIMB_LEN / SEGMENTS + 0.006, 0.026 - 0.01 * s);
      const mesh = new THREE.Mesh(g, i % 3 === 1 ? m.woodDark : m.wood);
      group.add(mesh);
      segs.push(mesh);
    }
    // Pointe recourbée en corne (rebroussée vers la cible) avec l'encoche de la corde.
    const tip = new THREE.Group();
    const horn = new THREE.Mesh(box(0.03, 0.06, 0.02), m.horn);
    horn.position.y = sign * 0.026;
    tip.add(horn);
    group.add(tip);
    return { sign, segs, tip, pts: [] };
  });

  // Corde : deux brins (pointe → encoche → pointe).
  const strandGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 4);
  const strands = [new THREE.Mesh(strandGeo, m.string), new THREE.Mesh(strandGeo, m.string)];
  group.add(...strands);
  // Point d'encoche : petit renfort sur la corde.
  const serving = new THREE.Mesh(box(0.012, 0.04, 0.012), m.wrap);
  group.add(serving);

  // Flèche (le long de −Z depuis l'encoche) : fût, pointe d'acier, empennage à trois plumes.
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, ARROW_LEN, 5), m.shaft);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -ARROW_LEN / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.06, 4), m.head);
  head.rotation.x = -Math.PI / 2;
  head.position.z = -ARROW_LEN - 0.025;
  const nockPiece = new THREE.Mesh(box(0.012, 0.012, 0.02), m.featherB);
  nockPiece.position.z = 0.005;
  arrow.add(shaft, head, nockPiece);
  for (let i = 0; i < 3; i++) {
    const vane = new THREE.Mesh(box(0.002, 0.028, 0.1), i === 0 ? m.feather : m.featherB);
    const a = (i / 3) * Math.PI * 2;
    vane.position.set(Math.sin(a) * 0.017, Math.cos(a) * 0.017, -0.08);
    vane.rotation.z = -a;
    arrow.add(vane);
  }
  arrow.visible = false;
  group.add(arrow);

  for (const o of group.children) o.castShadow = true;

  const up = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3(), tipTop = new THREE.Vector3(), tipBot = new THREE.Vector3();
  const nockPos = new THREE.Vector3();
  const rest = new THREE.Vector3(-0.03, 0.075, -0.03); // appui-flèche

  function placeStrand(mesh, a, b) {
    tmp.subVectors(b, a);
    const len = tmp.length();
    mesh.position.addVectors(a, b).multiplyScalar(0.5);
    mesh.scale.set(1, Math.max(1e-3, len), 1);
    mesh.quaternion.setFromUnitVectors(up, tmp.divideScalar(len || 1));
  }

  function update({ draw = 0, vib = 0, arrow: showArrow = false, nock = null } = {}) {
    const bend = limbBend(draw, vib);
    for (const limb of limbs) {
      const pts = limbPoints(bend, limb.sign, limb.pts);
      for (let i = 0; i < SEGMENTS; i++) {
        const [, y0, z0] = pts[i], [, y1, z1, ang] = pts[i + 1];
        const seg = limb.segs[i];
        seg.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2);
        seg.rotation.set(limb.sign * ang, 0, 0);
      }
      const [, ty, tz, ta] = pts[SEGMENTS];
      limb.tip.position.set(0, ty, tz);
      limb.tip.rotation.set(limb.sign * (ta - 0.9), 0, 0); // recourbée vers l'avant
      // Encoche de la corde : au bout de la pointe.
      const tipEnd = limb.sign > 0 ? tipTop : tipBot;
      const r = limb.sign * (ta - 0.9);
      tipEnd.set(0, ty + limb.sign * Math.cos(r) * 0.05, tz + Math.sin(r) * 0.05 * limb.sign);
    }
    const brace = (tipTop.z + tipBot.z) / 2;
    if (nock) nockPos.copy(nock);
    else nockPos.set(0, (tipTop.y + tipBot.y) / 2 + 0.008, brace + DRAW_LENGTH * (draw + vib));
    nockPos.z = Math.max(nockPos.z, brace - 0.05);
    placeStrand(strands[0], tipTop, nockPos);
    placeStrand(strands[1], nockPos, tipBot);
    serving.position.copy(nockPos);
    serving.quaternion.copy(strands[0].quaternion);

    arrow.visible = showArrow;
    if (showArrow) {
      arrow.position.copy(nockPos);
      arrow.quaternion.copy(lookQuat(nockPos, rest));
    }
    return nockPos;
  }

  // Orientation de la flèche : son −Z local va de l'encoche vers l'appui-flèche (repère de l'arc).
  const qTmp = new THREE.Quaternion(), dir = new THREE.Vector3(), negZ = new THREE.Vector3(0, 0, -1);
  function lookQuat(from, to) {
    dir.subVectors(to, from).normalize();
    return qTmp.setFromUnitVectors(negZ, dir);
  }

  update();
  return { group, kind: 'flat', materials, bow: true, update, dispose() {} };
}
