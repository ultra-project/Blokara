// Icônes d'objets : chaque objet a un dessin à lui (plus de « caillou » générique pour le papier, le marteau de juge…).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/items/items.js';
import { iconMask, MASK_PALETTE } from '../src/items/icons.js';

const objets = Object.values(ITEMS).filter((it) => it.kind !== 'block' && !it.key.startsWith('oeuf_'));

test('tout objet a un masque dessiné, de 16×16, avec des lettres connues', () => {
  const sans = objets.filter((it) => !iconMask(it.key)).map((it) => `${it.key} (${it.icon?.shape})`);
  assert.deepEqual(sans, []);
  for (const it of objets) {
    const m = iconMask(it.key);
    assert.equal(m.length, 16, it.key);
    for (const row of m) {
      assert.equal(row.length, 16, `${it.key} : ${row}`);
      for (const c of row) assert.ok(MASK_PALETTE.includes(c), `${it.key} : lettre ${c}`);
    }
  }
});

test('les objets reconnaissables ont leur propre forme, pas celle d\'un autre', () => {
  const shape = (k) => ITEMS[k].icon.shape;
  const attendu = {
    papier: 'paper', marteau_juge: 'hammer', dossier: 'folder', sceau_justice: 'seal', mandat_arret: 'document',
    piece_conviction: 'evidence', boulette_papier: 'paper_ball', crane_fletri: 'skull', patte_lapin: 'rabbit_foot',
    anneaux_fer: 'chain', casque_fer: 'casque', plastron_fer: 'plastron', jambieres_fer: 'jambieres', bottes_fer: 'bottes',
    colorant_rouge: 'dye', sucre: 'powder', ble: 'wheat', pain: 'bread', carotte: 'carrot', oeuf: 'egg', cisailles: 'shears',
  };
  for (const [k, s] of Object.entries(attendu)) assert.equal(shape(k), s, k);
  // Silhouettes différentes : aucune forme dédiée n'est la copie d'une autre.
  const vus = new Map();
  for (const s of new Set(objets.map((it) => it.icon.shape))) {
    const sig = iconMask(objets.find((it) => it.icon.shape === s).key).join('');
    assert.ok(!vus.has(sig), `${s} = ${vus.get(sig)}`);
    vus.set(sig, s);
  }
});
