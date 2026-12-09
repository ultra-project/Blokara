// Lot 6 : motifs de bannière (métier à tisser, toile tissée) et ornements d'armure (table de forge).
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.document ??= { addEventListener() {} };
globalThis.window ??= { addEventListener() {} };
const P = await import('../src/items/bannerPatterns.js');
const T = await import('../src/items/armorTrims.js');
const { getItem, ITEMS, stackExtra, sameExtra } = await import('../src/items/items.js');
const { STATIONS, smithingResult, loomOptions, stationOf } = await import('../src/gameplay/stations.js');
const { findRecipe } = await import('../src/gameplay/crafting.js');
const { BlockEntities, CONTAINER_TYPES } = await import('../src/gameplay/BlockEntities.js');
const { BLOCK_BY_KEY } = await import('../src/world/blocks.js');
const { rowsAt, clothRect, WEAVE } = await import('../src/render/bannerCloth.js');
const { applyArmor } = await import('../src/player/armorModel.js');
const { buildModel } = await import('../src/entity/models.js');
const fr = (await import('../src/lang/fr.json', { with: { type: 'json' } })).default;
const en = (await import('../src/lang/en.json', { with: { type: 'json' } })).default;

const MOTIFS = Object.keys(P.ITEM_PATTERNS);
const TRIMS = T.TRIM_KEYS;

test('dix motifs à gabarit et seize ornements, nommés en français et en anglais', () => {
  assert.equal(MOTIFS.length, 10);
  assert.ok(TRIMS.length >= 16);
  for (const m of MOTIFS) {
    const it = getItem(`motif_${m}`);
    assert.equal(it?.bannerPattern, m);
    assert.ok(fr[`item.motif_${m}`]?.startsWith('Motif'), m);
    assert.ok(en[`item.motif_${m}`], m);
  }
  for (const t of TRIMS) {
    assert.equal(getItem(`ornement_${t}`)?.trimTemplate, t);
    assert.ok(fr[`item.ornement_${t}`]?.startsWith('Ornement'), t);
    assert.ok(en[`item.ornement_${t}`], t);
  }
  assert.ok(getItem('gabarit_equitine'));
  // Aucun nom repris tel quel d'un autre jeu.
  for (const k of Object.keys(fr)) if (/^item\.(motif|ornement)_/.test(k)) assert.ok(!/creeper|piglin|mojang|wither|vex|ward|sentinel/i.test(fr[k] + en[k]), k);
});

test('chaque motif dessine quelque chose de différent sur la toile 14 × 26', () => {
  const sigs = new Set();
  for (const [k, p] of Object.entries(P.PATTERNS)) {
    let n = 0, s = '';
    for (let y = 0; y < P.BANNER_H; y++) for (let x = 0; x < P.BANNER_W; x++) { const a = p.f(x, y); n += a > 0 ? 1 : 0; s += a > 0.5 ? '#' : '.'; }
    assert.ok(n > 6 && n < P.BANNER_W * P.BANNER_H, `${k} couvre ${n} pixels`);
    assert.ok(!sigs.has(s), `${k} copie un autre motif`);
    sigs.add(s);
  }
});

test('ornements : motifs distincts sur une face 16 × 16, gravure en relief', () => {
  const sigs = new Set();
  for (const t of TRIMS) {
    let s = '', n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const on = T.trimAt(t, x, y); s += on ? '#' : '.'; n += on ? 1 : 0; }
    assert.ok(n >= 20 && n <= 200, `${t} : ${n}`);
    assert.ok(!sigs.has(s), t);
    sigs.add(s);
    const px = T.trimPixels(t);
    const shades = new Set();
    for (let i = 0; i < 256; i++) if (px[i * 4 + 3]) shades.add(px[i * 4] >> 4);
    assert.ok(shades.size >= 3, `${t} : relief`);
  }
});

test('toile : laine tissée (relief, grain), couches par-dessus, tissage rangée par rangée', () => {
  const plain = P.composeBanner('#a42a24', []);
  const tones = new Set();
  for (let i = 0; i < plain.length; i += 4) tones.add(plain[i]);
  assert.ok(tones.size > 12, 'grain de la laine');
  const cross = P.composeBanner('#eeeeea', [{ p: 'croix', c: 'bleu' }]);
  const at = (pix, x, y) => [...pix.subarray((y * P.BANNER_W + x) * 4, (y * P.BANNER_W + x) * 4 + 3)];
  assert.ok(at(cross, 6, 12)[2] > at(cross, 6, 12)[0] + 40, 'croix bleue au centre');
  assert.ok(at(cross, 1, 3)[0] > 150, 'fond blanc dans un coin');
  const half = P.composeBanner('#eeeeea', [{ p: 'pal', c: 'noir' }], { reveal: 0.5 });
  assert.ok(at(half, 6, 3)[0] < 60 && at(half, 6, 22)[0] > 150, 'la moitié haute est tissée, pas le bas');
  assert.equal(rowsAt(0), 0);
  assert.equal(rowsAt(WEAVE.rows), P.BANNER_H);
  assert.ok(WEAVE.end > WEAVE.rows);
  assert.equal(clothRect({ mur: true }).h, 26);
});

test('métier à tisser : bannière + colorant → motifs simples ; avec un gabarit, le sien seulement', () => {
  assert.equal(stationOf(BLOCK_BY_KEY.metier_a_tisser), 'metier_a_tisser');
  const st = STATIONS.metier_a_tisser;
  assert.equal(st.slots, 3);
  assert.ok(st.accepts(0, { id: 'banniere_rouge' }) && !st.accepts(0, { id: 'laine_rouge' }));
  assert.ok(st.accepts(1, { id: 'colorant_jaune' }) && st.accepts(2, { id: 'motif_crane' }) && !st.accepts(2, { id: 'papier' }));
  const opts = loomOptions([{ id: 'banniere_blanche', count: 1 }, { id: 'colorant_rouge', count: 3 }, null]);
  assert.equal(opts.length, Object.keys(P.BASIC_PATTERNS).length);
  assert.ok(opts.length <= st.outputs);
  assert.deepEqual(opts[0].banner, [{ p: Object.keys(P.BASIC_PATTERNS)[0], c: 'rouge' }]);
  const one = loomOptions([{ id: 'banniere_noire', count: 1, banner: [{ p: 'bordure', c: 'jaune' }] }, { id: 'colorant_blanc', count: 1 }, { id: 'motif_loup', count: 1 }]);
  assert.equal(one.length, 1);
  assert.deepEqual(one[0].banner, [{ p: 'bordure', c: 'jaune' }, { p: 'loup', c: 'blanc' }]);
  // Six couches au plus.
  const full = Array.from({ length: P.MAX_LAYERS }, () => ({ p: 'pal', c: 'rouge' }));
  assert.equal(loomOptions([{ id: 'banniere_blanche', count: 1, banner: full }, { id: 'colorant_bleu', count: 1 }, null]).length, 0);
  // Prendre le résultat consomme une bannière et un colorant, pas le gabarit.
  const craft = [{ id: 'banniere_blanche', count: 2 }, { id: 'colorant_rouge', count: 1 }, { id: 'motif_crane', count: 1 }];
  const o = st.options(craft)[0];
  o.take(craft);
  assert.equal(craft[0].count, 1);
  assert.equal(craft[1], null);
  assert.equal(craft[2].id, 'motif_crane');
  assert.equal(P.bannerDye('banniere_grise'), 'gris');
  assert.equal(P.bannerDye('banniere_bleu_clair'), 'bleu_clair');
});

test('table de forge : gabarit + pièce + matériau → pièce ornée ; amélioration en équitine', () => {
  const st = STATIONS.table_forge;
  assert.equal(st.slots, 3);
  const r = smithingResult([{ id: 'ornement_bourgs', count: 1 }, { id: 'plastron_fer', count: 1, damage: 12, ench: { protection: 2 } }, { id: 'lingot_or', count: 4 }]);
  assert.deepEqual(r.stack.trim, { p: 'bourgs', m: 'lingot_or' });
  assert.equal(r.stack.damage, 12);
  assert.deepEqual(r.stack.ench, { protection: 2 });
  assert.equal(smithingResult([{ id: 'ornement_bourgs', count: 1 }, { id: 'elytres', count: 1 }, { id: 'lingot_or', count: 1 }]), null);
  assert.equal(smithingResult([{ id: 'ornement_bourgs', count: 1 }, { id: 'pioche_fer', count: 1 }, { id: 'lingot_or', count: 1 }]), null);
  assert.equal(smithingResult([{ id: 'ornement_bourgs', count: 1 }, { id: 'casque_fer', count: 1 }, { id: 'charbon', count: 1 }]), null);
  const up = smithingResult([{ id: 'gabarit_equitine', count: 1 }, { id: 'plastron_diamant', count: 1, trim: { p: 'runes', m: 'emeraude' } }, { id: 'eclat_equitine', count: 1 }]);
  assert.equal(up.stack.id, 'plastron_equitine');
  assert.deepEqual(up.stack.trim, { p: 'runes', m: 'emeraude' });
  // Le gabarit et une unité de matériau partent.
  const craft = [{ id: 'ornement_vents', count: 2 }, { id: 'bottes_cuir', count: 1 }, { id: 'diamant', count: 3 }];
  st.options(craft)[0].take(craft);
  assert.equal(craft[0].count, 1);
  assert.equal(craft[1], null);
  assert.equal(craft[2].count, 2);
  assert.equal(T.trimLabel({ p: 'bourgs', m: 'lingot_or' }), 'Ornement des bourgs (or)');
});

test('recettes : motifs au papier, copie des gabarits au diamant', () => {
  const shapeless = (a, b) => findRecipe([a, b, null, null], 2, 2)?.id;
  assert.equal(shapeless('papier', 'crane_fletri'), 'motif_crane');
  assert.equal(shapeless('papier', 'briques'), 'motif_maconnerie');
  const r = findRecipe(['diamant', 'ornement_sables', 'diamant', 'diamant', 'gres', 'diamant', 'diamant', 'diamant', 'diamant'], 3, 3);
  assert.equal(r?.id, 'ornement_sables');
  assert.equal(r?.count, 2);
});

test('les piles gardent leurs motifs et ornements ; elles ne s\'empilent qu\'avec leurs pareilles', () => {
  const a = { id: 'banniere_rouge', count: 1, banner: [{ p: 'croix', c: 'blanc' }] };
  assert.deepEqual(stackExtra(a), { banner: [{ p: 'croix', c: 'blanc' }] });
  assert.equal(stackExtra({ id: 'pierre', count: 3 }), null);
  assert.ok(!sameExtra(a, { id: 'banniere_rouge', count: 1 }));
  assert.ok(sameExtra(a, { ...a }));
});

test('bannière posée : une entité garde ses couches, sans écran', () => {
  const n = BLOCK_BY_KEY.banniere_bleue;
  assert.equal(CONTAINER_TYPES[n], 'banniere');
  const bes = new BlockEntities();
  const be = bes.ensure(1, 2, 3, n, { placed: true });
  assert.deepEqual(be.banner, []);
  be.banner = [{ p: 'losange', c: 'jaune' }];
  const back = new BlockEntities();
  back.restore(bes.serialize());
  assert.deepEqual(back.get(1, 2, 3).banner, [{ p: 'losange', c: 'jaune' }]);
});

test('armure ornée : une coque gravée par pièce, teinte du matériau', () => {
  const model = buildModel('joueur');
  applyArmor(model, [null, { id: 'plastron_fer', count: 1, trim: { p: 'galeries', m: 'lingot_or' } }, null, null]);
  const trims = model.armorMeshes.filter((m) => m.userData.trim);
  assert.equal(trims.length, 3);
  assert.ok(trims[0].material.alphaTest > 0);
  assert.equal(`#${trims[0].material.color.getHexString()}`, T.TRIM_MATERIALS.lingot_or.color);
  // Même pièce sans ornement : la signature change, la coque disparaît.
  assert.ok(applyArmor(model, [null, { id: 'plastron_fer', count: 1 }, null, null]));
  assert.equal(model.armorMeshes.filter((m) => m.userData.trim).length, 0);
});

test('on trouve tous les gabarits et motifs qui ne se fabriquent pas', () => {
  for (const k of Object.keys(ITEMS).filter((x) => /^(ornement_|motif_|gabarit_)/.test(x))) assert.ok(getItem(k), k);
});
