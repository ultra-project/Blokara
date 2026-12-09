// Lot 5e : sacs (et sacs teints), livre et plume, livre écrit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import '../src/gameplay/index.js';
import { findRecipe } from '../src/gameplay/crafting.js';
import { useItem } from '../src/gameplay/itemUse.js';
import { BUNDLE_CAPACITY, weightOf, bundleWeight, insertInto, takeOut, bundleFill, isBundle } from '../src/gameplay/sacs.js';
import { signBook, saveDraft, cleanPages, BOOK_PAGES, PAGE_CHARS } from '../src/gameplay/livres.js';
import { Inventory } from '../src/items/Inventory.js';
import { getItem } from '../src/items/items.js';
import { itemCategory } from '../src/items/categories.js';
import { spritePixels } from '../src/items/icons.js';
import { ItemEntity, canMergeStacks } from '../src/entity/ItemEntity.js';
import { events } from '../src/events.js';
import fr from '../src/lang/fr.json' with { type: 'json' };
import en from '../src/lang/en.json' with { type: 'json' };

const COLORS = ['blanc', 'gris_clair', 'gris', 'noir', 'marron', 'rouge', 'orange', 'jaune', 'vert_clair', 'vert', 'cyan', 'bleu_clair', 'bleu', 'violet', 'magenta', 'rose'];

test('lot 5e : objets, noms, icônes, catégories et recettes', () => {
  for (const id of ['sac', ...COLORS.map((c) => `sac_${c}`), 'livre_plume', 'livre_ecrit']) {
    assert.ok(getItem(id), id);
    assert.ok(fr[`item.${id}`] && en[`item.${id}`], `nom de ${id}`);
    assert.ok(spritePixels(id), `icône de ${id}`);
    assert.equal(itemCategory(id), 'outils', id);
  }
  assert.equal(fr['item.sac_bleu_clair'], 'Sac bleu clair');
  assert.equal(findRecipe(['ficelle', 'cuir'], 1, 2)?.id, 'sac');
  for (const c of COLORS) {
    assert.equal(findRecipe(['sac', `colorant_${c}`], 2, 1)?.id, `sac_${c}`, c);
    assert.equal(findRecipe(['sac_rouge', `colorant_${c}`], 2, 1)?.id, `sac_${c}`, `${c} depuis un sac teint`);
  }
  assert.equal(findRecipe(['livre', 'poche_encre', 'plume'], 3, 1)?.id, 'livre_plume');
  assert.equal(itemCategory('fleche_poison'), 'combat');
});

test('sacs : 64 places, poids selon la taille des piles, dernier rangé sorti en premier', () => {
  const bag = { id: 'sac', count: 1 };
  assert.ok(isBundle('sac') && isBundle('sac_vert'));
  assert.equal(weightOf({ id: 'pierre', count: 10 }), 10);
  assert.equal(weightOf({ id: 'epee_fer', count: 1 }), BUNDLE_CAPACITY);
  const stone = { id: 'pierre', count: 40 };
  assert.equal(insertInto(bag, stone), 40);
  assert.equal(stone.count, 0);
  const dirt = { id: 'terre', count: 64 };
  assert.equal(insertInto(bag, dirt), 24, 'il reste 24 places');
  assert.equal(dirt.count, 40);
  assert.equal(bundleWeight(bag), 64);
  assert.equal(bundleFill(bag), 1);
  assert.equal(insertInto(bag, { id: 'pomme', count: 1 }), 0, 'plein');
  assert.deepEqual(takeOut(bag), { id: 'terre', count: 24 });
  // Même objet : la pile se regroupe et remonte en tête.
  insertInto(bag, { id: 'pierre', count: 5 });
  assert.equal(bag.contents.length, 1);
  assert.equal(bag.contents[0].count, 45);
  // Un outil seul prend tout le sac ; un sac dans lui-même, jamais.
  const bag2 = { id: 'sac_bleu', count: 1 };
  assert.equal(insertInto(bag2, { id: 'epee_fer', count: 1, damage: 3 }), 1);
  assert.equal(bag2.contents[0].damage, 3, 'l\'usure est gardée');
  assert.equal(insertInto(bag2, bag2), 0);
  // Un sac vide entre dans un autre (4 places).
  const outer = { id: 'sac', count: 1 };
  assert.equal(insertInto(outer, { id: 'sac_rose', count: 1 }), 1);
  assert.equal(bundleWeight(outer), 4);
  takeOut(outer);
  assert.equal(outer.contents, undefined, 'vide : plus de contenu');
});

test('sacs : en main, clic droit les vide en gerbe devant le joueur', () => {
  const inventory = new Inventory();
  inventory.set(0, { id: 'sac', count: 1, contents: [{ id: 'pierre', count: 12 }, { id: 'pomme', count: 3 }] });
  const drops = [];
  const player = {
    position: new THREE.Vector3(0, 10, 0), yaw: 0, inventory, selected: 0,
    get selectedStack() { return inventory.get(0); },
    spawnDrop: (x, y, z, stack, opts) => drops.push({ stack, opts }),
  };
  let fx = null;
  const off = events.on('bundle:empty', (e) => { fx = e; });
  assert.ok(useItem({ player, item: getItem('sac'), target: null }));
  off();
  assert.equal(drops.length, 2);
  assert.deepEqual(drops.map((d) => d.stack.id).sort(), ['pierre', 'pomme']);
  assert.ok(drops.every((d) => d.opts.velocity.z < 0), 'lancés devant (regard vers −Z)');
  assert.ok(!inventory.get(0).contents, 'sac vide');
  assert.ok(fx && fx.ids.length === 2);
  assert.ok(!useItem({ player, item: getItem('sac'), target: null }), 'rien à vider');
});

test('sacs et livres : le contenu suit la pile au sol, à la sauvegarde, et ne fusionne pas', () => {
  const stack = { id: 'sac', count: 1, contents: [{ id: 'pierre', count: 3 }] };
  const it = new ItemEntity(stack, 0, 5, 0);
  assert.deepEqual(it.stack.contents, [{ id: 'pierre', count: 3 }]);
  assert.deepEqual(it.serialize().contents, [{ id: 'pierre', count: 3 }]);
  const book = new ItemEntity({ id: 'livre_ecrit', count: 1, book: { title: 'A', author: 'B', pages: ['x'] } }, 0, 5, 0);
  assert.equal(book.serialize().book.title, 'A');
  assert.ok(!canMergeStacks({ id: 'pierre', count: 1, contents: [] }, { id: 'pierre', count: 1 }));
});

test('livres : brouillon, signature, pages limitées', () => {
  const stack = { id: 'livre_plume', count: 1 };
  saveDraft(stack, ['Il était une fois', 'la fin']);
  assert.deepEqual(stack.book.pages, ['Il était une fois', 'la fin']);
  assert.equal(signBook(stack, { title: '   ', author: 'Nath' }), null, 'un titre est obligatoire');
  assert.equal(stack.id, 'livre_plume');
  signBook(stack, { title: 'Contes de Blokara', author: '' });
  assert.equal(stack.id, 'livre_ecrit');
  assert.equal(stack.book.title, 'Contes de Blokara');
  assert.equal(stack.book.author, 'Anonyme');
  assert.deepEqual(stack.book.pages, ['Il était une fois', 'la fin']);
  const many = cleanPages(Array.from({ length: 80 }, () => 'x'.repeat(400)));
  assert.equal(many.length, BOOK_PAGES);
  assert.equal(many[0].length, PAGE_CHARS);
  assert.deepEqual(cleanPages([]), ['']);
});

test('livres : clic droit ouvre l\'écriture ou la lecture', () => {
  const inventory = new Inventory();
  inventory.set(0, { id: 'livre_plume', count: 1 });
  const player = { inventory, selected: 0, get selectedStack() { return inventory.get(0); } };
  let opened = null;
  const off = events.on('book:open', (e) => { opened = e; });
  assert.ok(useItem({ player, item: getItem('livre_plume'), target: null }));
  assert.equal(opened.mode, 'edit');
  opened.save(['Bonjour']);
  assert.deepEqual(inventory.get(0).book.pages, ['Bonjour']);
  assert.ok(opened.sign({ title: 'Mon livre', author: 'Moi', pages: ['Bonjour', 'Page 2'] }));
  assert.equal(inventory.get(0).id, 'livre_ecrit');
  assert.ok(useItem({ player, item: getItem('livre_ecrit'), target: null }));
  off();
  assert.equal(opened.mode, 'read');
  assert.equal(opened.title, 'Mon livre');
  assert.deepEqual(opened.pages, ['Bonjour', 'Page 2']);
});
