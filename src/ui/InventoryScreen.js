// Écrans d'inventaire et de conteneurs (cahier des charges §7.6, §11.2) :
// inventaire (grille 2×2), établi (3×3), fourneau, coffre, onglet Créatif.
// Actions : clic (prendre/poser/échanger/fusionner), clic droit (moitié / un seul),
// Maj+clic (transfert rapide), clic hors du panneau (jeter la pile tenue).
import { stackIconURL } from '../items/stackIcons.js';
import { trimLabel } from '../items/armorTrims.js';
import { PATTERNS, DYE_NAMES } from '../items/bannerPatterns.js';
import { ITEMS, getItem, maxStack, maxDurability, stackExtra, sameExtra } from '../items/items.js';
import { iconURL } from '../items/icons.js';
import { findRecipe, fuelValue, smeltResult, SMELT_SECONDS } from '../gameplay/crafting.js';
import { isBundle, insertInto, takeOut, bundleFill, bundleWeight, BUNDLE_CAPACITY } from '../gameplay/sacs.js';
import { t } from '../i18n.js';
import { CATEGORIES, itemsInCategory, itemCategory, normalize } from '../items/categories.js';
import { ARMOR_SLOTS, SLOT_LABELS, fitsSlot } from '../player/armor.js';
import { icon } from './icons.js';
import { enchantBurstUI, offerRunes } from './enchantFX.js';
import { enchantOffers, applyOffer, applyBook, bookCost, countBookshelves, describeEnchants, enchantLabel, isEnchantable } from '../gameplay/enchanting.js';
import { INGREDIENTS, BREW_SECONDS, FUEL_BREWS, canBrew } from '../gameplay/potions.js';
import { EFFECT_INFO, ROMAN } from '../gameplay/potions.js';
import { PAYMENTS as BEACON_PAYMENTS, POWERS as BEACON_POWERS, SECONDARY as BEACON_SECONDARY, MAX_LEVEL as BEACON_MAX, beaconRange, powersFor, chooseBeaconPowers } from '../gameplay/balise.js';
import { takeFurnaceXp } from '../gameplay/BlockEntities.js';
import { STATIONS, ANVIL_WEAR } from '../gameplay/stations.js';
import { BLOCK_BY_KEY, BLOCK_DEFS } from '../world/blocks.js';
import { events } from '../events.js';
/** Conteneur que l'on voit s'ouvrir et que le joueur fouille (coffres, malle, tonneau). */
import { lang } from '../i18n.js';
import { ItemPreview } from './ItemPreview.js';
import { recipesFor, ingredientItems, droppedBy, dropsItself, craftingSteps } from '../gameplay/recipeBook.js';
import { achievementsHtml, TROPHY } from './AchievementsView.js';

const FAV_KEY = 'blokara.creative.favoris';
const BOOK_KEY = 'blokara.recettes.ouvert';
const BOOK_W = 290; // largeur du livre de recettes (px, avant échelle)
const BOOK_GAP = 14;
const RECENT_KEY = 'blokara.creative.recents';
function loadList(key) {
  try { const v = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function saveList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* stockage indisponible */ }
}
const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[c]);

const CONTAINER_TITLES = { tonneau: 'Tonneau', coffre_elise: 'Coffre d\'Ελίζ', coffre_cuivre: 'Coffre en cuivre', haut_fourneau: 'Haut fourneau', fumoir: 'Fumoir', coffre: 'Coffre', coffre_piege: 'Coffre piégé', malle_voyage: 'Malle de voyage', entonnoir: 'Entonnoir', distributeur: 'Distributeur', lanceur: 'Lanceur' };
const SCREEN_ICONS = { balise: 'sparkle', inventaire: 'cube', creatif: 'sparkle', etabli: 'pick', fourneau: 'flame', coffre: 'chest', enchantement: 'star', alambic: 'flame' };

export function itemName(id) {
  const it = getItem(id);
  if (!it) return id;
  if (it.spawns) return t('item.oeuf_apparition').replace('{mob}', t(`mob.${it.spawns}`));
  return t(it.kind === 'block' ? `block.${id}` : `item.${id}`);
}

const same = (a, b) => a && b && a.id === b.id && !a.damage && !b.damage && !a.ench && !b.ench && sameExtra(a, b);

/** Signature du contenu d'une case (sert à ne réécrire que les cases qui changent). */
const stackSig = (s) => (s ? `${s.id}|${s.count}|${s.damage ?? 0}|${s.ench ? JSON.stringify(s.ench) : ''}|${stackExtra(s) ? JSON.stringify(stackExtra(s)) : ''}` : '-');

/** Contenu HTML d'une case (icône, quantité, barre d'usure). */
export function slotInner(stack) {
  if (!stack) return '';
  const url = stackIconURL(stack);
  let html = `<img src="${url}" draggable="false" alt="">`;
  // Objet enchanté : voile violet découpé à la forme de l'icône, étincelles carrées (style.css).
  if (stack.ench) html += `<span class="glint" style="--icon:url(${url})"></span><i class="glint-spark"></i><i class="glint-spark b"></i>`;
  if (stack.count > 1) html += `<span class="count">${stack.count}</span>`;
  if (isBundle(stack.id) && stack.contents?.length) {
    // Sac : jauge de remplissage (bleue, rouge quand il est plein).
    const f = bundleFill(stack);
    html += `<span class="dura bundle-fill"><span style="width:${Math.round(f * 100)}%;background:${f >= 1 ? '#e05050' : '#6aa8ff'}"></span></span>`;
  }
  const max = maxDurability(stack.id) || getItem(stack.id)?.capacity || 0;
  if (max && stack.damage) {
    const f = Math.max(0, 1 - stack.damage / max);
    html += `<span class="dura"><span style="width:${Math.round(f * 100)}%;background:hsl(${Math.round(f * 120)},80%,45%)"></span></span>`;
  }
  return html;
}

// --- Balise : icônes des pouvoirs (pixels carrés) et petite pyramide par étage ---------------------------------
const POWER_PIX = {
  rapidite: ['.......', '##..##.', '.##..##', '..##..#', '.##..##', '##..##.', '.......'],
  celerite: ['.#####.', '##...##', '...#...', '...#...', '...#...', '...#...', '...#...'],
  resistance: ['#######', '#.....#', '#.###.#', '#.###.#', '.#.#.#.', '..#.#..', '...#...'],
  saut: ['...#...', '..###..', '.#####.', '...#...', '...#...', '.#####.', '.......'],
  force: ['......#', '.....#.', '....#..', '#..#...', '.##....', '.##....', '#..#...'],
  regeneration: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
};
function powerSvg(id) {
  const rows = POWER_PIX[id] ?? [];
  const c = EFFECT_INFO[id]?.color ?? '#fff';
  let r = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  return `<svg viewBox="-0.5 -0.5 8 8" width="30" height="30" shape-rendering="crispEdges"><g fill="${c}" stroke="#0b0f19" stroke-width="0.12">${r}</g></svg>`;
}
function powerButton(id, attr, badge = '') {
  return `<button class="bc-power" ${attr}="${id}" title="${EFFECT_INFO[id]?.name ?? id}">${powerSvg(id)}${badge ? `<b>${badge}</b>` : ''}<span>${EFFECT_INFO[id]?.name ?? id}</span></button>`;
}
function beaconPyramid(tier) {
  let h = '';
  for (let k = 0; k < tier; k++) h += `<i style="width:${(2 * (k + 1) + 1) * 4}px"></i>`;
  return `<span class="bc-pyr">${h}</span>`;
}

/** Teinture d'une boîte à clapet (ou de tout bloc qui garde son contenu) : le contenu suit dans le résultat. */
function keepContents(result, grid) {
  if (!result || !BLOCK_DEFS[BLOCK_BY_KEY[result.id]]?.keepsContents) return result;
  const src = grid.find((st) => st?.contents?.length);
  return src ? { ...result, contents: src.contents } : result;
}

export class InventoryScreen {
  constructor(player) {
    this.player = player;
    this.cursor = null;
    this.kind = null;
    this.be = null;
    this.craft = [];
    this.refs = [];
    this.root = document.createElement('div');
    this.root.id = 'screen';
    this.root.className = 'modal hidden';
    document.body.appendChild(this.root);
    this.cursorEl = document.createElement('div');
    this.cursorEl.id = 'cursor-stack';
    document.body.appendChild(this.cursorEl);
    this.onClose = () => {};

    this.root.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
    this.root.addEventListener('mouseleave', () => this.preview?.hide());
    this.root.addEventListener('mouseover', (e) => {
      if (this.loading) return;
      const el = e.target.closest('[data-ref]');
      const ref = el ? this.refs[Number(el.dataset.ref)] : null;
      if (ref) this.paintOver(Number(el.dataset.ref), e);
      // Créatif : aperçu 3D de l'objet survolé dans la palette (pas pendant qu'on tient une pile).
      if (ref?.group === 'creative' && ref.id && !this.cursor) (this.preview ??= new ItemPreview()).show(ref.id, el, itemName(ref.id));
      else this.preview?.hide();
      this.hovered = ref?.get() ?? null;
      this.renderFooter();
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 2) this.paint = null; });
    window.addEventListener('blur', () => { this.paint = null; });
    window.addEventListener('resize', () => { if (this.isOpen && !this.loading) { this.fit(); this.placeBook(); } });
    document.addEventListener('mousemove', (e) => {
      this.cursorEl.style.left = `${e.clientX}px`;
      this.cursorEl.style.top = `${e.clientY}px`;
    });
  }

  get isOpen() {
    return this.kind !== null;
  }

  open(kind, be = null) {
    this.kind = kind;
    this.root.dataset.kind = kind; // couleur d'accent de l'écran (style.css, #screen[data-kind])
    this.be = be;
    // La recherche prend le focus à l'ouverture : on peut taper tout de suite, « e » compris.
    // Un clic ailleurs dans l'écran la quitte, et la touche d'inventaire referme alors l'écran.
    this.searchActive = true;
    // Table d'enchantement : ses deux cases (objet, lapis ou livre) sont rendues à la fermeture comme la grille.
    this.craft = new Array(kind === 'etabli' ? 9 : kind === 'inventaire' || kind === 'creatif' ? 4 : kind === 'enchantement' ? 2 : kind === 'balise' ? 1 : STATIONS[kind]?.slots ?? 0).fill(null);
    if (kind === 'balise') this.beaconSel = { primary: be?.primary ?? null, secondary: be?.secondary ?? null };
    if (kind === 'enchantement' && be) this.shelves = countBookshelves(this.player.world, be.x, be.y, be.z);
    // Icônes et aperçu 3D pas encore prêts : écran de chargement plutôt qu'un gel du navigateur.
    if (this.prep && !this.prep.finished) this.showLoader();
    else this.build();
    this.root.classList.remove('hidden');
    this.root.classList.add('still'); // les reconstructions suivantes (onglets, recherche) ne rejouent pas l'animation d'ouverture
    // Le livre a été posé pendant build(), quand l'animation d'ouverture rétrécissait encore le cadre :
    // on le replace sur le cadre à sa vraie taille, sinon il se colle à l'inventaire.
    if (!this.loading) this.placeBook();
    document.exitPointerLock();
  }

  /**
   * Chargement : une mosaïque de 5×5 cubes qui se posent un à un en spirale à mesure que la
   * préparation avance, avec un cube qui rebondit au-dessus. La préparation avance plus vite tant
   * que cet écran est ouvert (update), puis l'inventaire s'affiche de lui-même.
   */
  showLoader() {
    this.loading = true;
    this.loaderShown = -1;
    const N = 5, order = [];
    // Spirale depuis le bord : ordre de pose des cubes.
    let x0 = 0, y0 = 0, x1 = N - 1, y1 = N - 1;
    while (x0 <= x1 && y0 <= y1) {
      for (let x = x0; x <= x1; x++) order.push([x, y0]);
      for (let y = y0 + 1; y <= y1; y++) order.push([x1, y]);
      if (y0 < y1) for (let x = x1 - 1; x >= x0; x--) order.push([x, y1]);
      if (x0 < x1) for (let y = y1 - 1; y > y0; y--) order.push([x0, y]);
      x0++; y0++; x1--; y1--;
    }
    const hues = ['#1f5fd1', '#18a57b', '#f5a524', '#e5484d', '#7b5cf0'];
    const cells = order.map(([x, y], i) => `<i class="lc" style="grid-area:${y + 1}/${x + 1};--c:${hues[(x + y) % hues.length]};--d:${(i % 5) * 0.06}s"></i>`).join('');
    this.root.className = 'modal';
    this.root.innerHTML = `<div class="frame panel inv-loader">
      <header class="panel-head"><span class="panel-icon">${icon(SCREEN_ICONS[this.kind] ?? 'cube')}</span><h1>${this.kind === 'creatif' ? 'Créatif' : 'Inventaire'}</h1>
        <button class="close-btn" data-close aria-label="Fermer">${icon('close')}</button></header>
      <section class="panel-body"><div class="loader-stage">
        <div class="loader-hop"><i></i></div>
        <div class="loader-grid">${cells}</div>
        <p class="loader-label">Préparation des objets… <b>0 %</b></p>
      </div></section></div>`;
    this.loaderCells = [...this.root.querySelectorAll('.loader-grid .lc')];
    this.loaderLabel = this.root.querySelector('.loader-label b');
    this.updateLoader();
  }

  updateLoader() {
    const p = this.prep.progress;
    const n = Math.round(p * this.loaderCells.length);
    for (let i = Math.max(0, this.loaderShown); i < n; i++) this.loaderCells[i].classList.add('on');
    this.loaderShown = n;
    this.loaderLabel.textContent = `${Math.round(p * 100)} %`;
  }

  close() {
    if (!this.isOpen) return;
    this.loading = false;
    // Les objets de la grille de fabrication et la pile tenue reviennent dans l'inventaire.
    for (const s of [...this.craft, this.cursor]) {
      if (!s) continue;
      const left = this.player.inventory.add(s.id, s.count, s.damage ?? 0, s.ench, stackExtra(s));
      if (left > 0) this.throwStack({ ...s, count: left });
    }
    this.craft = [];
    this.cursor = null;
    this.achOpen = false; // on rouvre toujours sur l'inventaire
    this.preview?.hide();
    const be = this.be;
    this.kind = null;
    this.be = null;
    events.emit('container:close', { be });
    this.root.className = 'modal hidden';
    this.renderCursor();
    this.onClose();
  }

  throwStack(stack) {
    const p = this.player;
    p.spawnDrop(p.position.x, p.position.y + 1.4, p.position.z, stack, { pickupDelay: 2 });
  }

  // --- Références de cases ---------------------------------------------------

  invRef(i) {
    const inv = this.player.inventory;
    return { group: 'inv', index: i, get: () => inv.get(i), set: (s) => inv.set(i, s), accepts: () => true };
  }

  armorRef(i) {
    const inv = this.player.armor;
    const slot = ARMOR_SLOTS[i];
    return { group: 'armor', index: i, slot, get: () => inv.get(i), set: (s) => inv.set(i, s), accepts: (st) => fitsSlot(st, slot) };
  }

  /** Aperçu du joueur avec les couleurs de l'armure portée, et les 4 emplacements d'armure. */
  avatarHtml(slot) {
    const color = (i) => {
      const s = this.player.armor.get(i);
      return s ? getItem(s.id)?.icon?.color : null;
    };
    const [head, chest, legs, feet] = [0, 1, 2, 3].map(color);
    const ARMOR_ICONS = {
      head: '<path d="M5 13V9a7 7 0 0 1 14 0v4h-3v-3H8v3Z"/>',
      chest: '<path d="M8 3 4 5v6h3v10h10V11h3V5l-4-2a4 4 0 0 1-8 0Z"/>',
      legs: '<path d="M6 3h12v18h-4l-2-10-2 10H6Z"/>',
      feet: '<path d="M5 9h5v6h9v4H5Z"/>',
    };
    const slots = ARMOR_SLOTS.map((name, i) => slot(this.armorRef(i), 'armor-slot',
      `<svg class="keep ghost" viewBox="0 0 24 24" width="22" height="22" fill="#a9b4d6">${ARMOR_ICONS[name]}</svg>`)).join('');
    // Le canevas 3D (ui/AvatarPreview.js) remplace cette silhouette dès qu'il est prêt.
    return `<div class="box avatar" aria-label="Aperçu du personnage"><div class="avatar-figure">
        <div class="head" style="${head ? `box-shadow: inset 0 12px 0 ${head}` : ''}"></div>
        <div class="torso"><div class="arm" style="${chest ? `box-shadow: inset 0 16px 0 ${chest}` : ''}"></div>
          <div class="chest" style="${chest ? `background:${chest}` : ''}"></div>
          <div class="arm" style="${chest ? `box-shadow: inset 0 16px 0 ${chest}` : ''}"></div></div>
        <div class="legs"><div style="${legs ? `background:${legs}` : ''}${feet ? `;box-shadow: inset 0 -10px 0 ${feet}` : ''}"></div>
          <div style="${legs ? `background:${legs}` : ''}${feet ? `;box-shadow: inset 0 -10px 0 ${feet}` : ''}"></div></div>
      </div></div><div class="armor-col">${slots}</div>`;
  }

  arrayRef(group, arr, i, accepts = () => true) {
    const set = (s) => { arr[i] = s && s.count > 0 ? s : null; };
    // Coffre : chaque objet pris ou rangé est un geste de fouille (render/chestAnimations.js, PlayerView.js).
    const rummage = group === 'chest' ? (s) => {
      const before = arr[i];
      set(s);
      const after = arr[i];
      if (before?.id === after?.id && before?.count === after?.count) return;
      events.emit('chest:rummage', { taking: (after?.count ?? 0) < (before?.count ?? 0) || before?.id !== after?.id && !after, id: (after ?? before)?.id });
    } : set;
    return { group, index: i, get: () => arr[i], set: rummage, accepts };
  }

  build() {
    if (this.loading) return; // l'inventaire s'affichera à la fin du chargement
    const k = this.kind;
    this.refs = [];
    const add = (ref) => { this.refs.push(ref); return this.refs.length - 1; };
    const slot = (ref, cls = '', extra = '') => `<div class="slot ${cls}" data-ref="${add(ref)}">${extra}</div>`;
    const grid = (cells, cols, cls = 'inv-grid') => `<div class="${cls}" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${cells.join('')}</div>`;
    const ARROW = `<svg class="arrow-icon" viewBox="0 0 32 24" width="34" height="26"><path fill="#ffc548" stroke="#0b0f19" stroke-width="3" stroke-linejoin="round" d="M3 8h14V3l12 9-12 9v-5H3z"/></svg>`;
    const FLAME = `<svg class="flame-icon" viewBox="0 0 24 24" width="22" height="22"><path fill="#ff7a3c" stroke="#0b0f19" stroke-width="2" stroke-linejoin="round" d="M12 2.5c1 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4 2.4-5.3.3 1.6 1 2.6 2 3 .1-3 .5-5.6 1.1-8.7Z"/><path fill="#ffd36b" d="M12 12c.6 1.6 2.4 2.4 2.4 4.4a2.4 2.4 0 0 1-4.8 0c0-1.4.9-2.4 2.4-4.4Z"/></svg>`;
    const craftOut = (n) => slot({ group: 'craftOut', output: true, get: () => keepContents(findRecipe(this.craft.map((s) => s?.id ?? null), n, n), this.craft), set: () => {}, accepts: () => false }, 'output');

    let title = 'Inventaire', plank = '', subtitle = '', top = '', showBag = true, hint = 'Clic droit : moitié · clic droit glissé : une par case · Maj+clic : ranger';
    let tabs = '';
    let tab = null;
    // Livre de recettes : en Survie, à côté de l'inventaire et de l'établi (posé à gauche, l'inventaire ne bouge pas).
    const bookable = k === 'inventaire' || k === 'etabli';
    if (this.bookOpen === undefined) { try { this.bookOpen = localStorage.getItem(BOOK_KEY) === '1'; } catch { this.bookOpen = false; } }
    // Succès (src/gameplay/achievements.js) : à la place du cadre, tant qu'on ne revient pas à l'inventaire.
    if (bookable && this.achOpen && this.achievements) { this.buildAchievements(); return; }
    if (k === 'creatif') {
      title = 'Créatif';
      tab = this.creativeTab ?? 'tout';
      if (tab !== 'inventaire') { this.buildCreative(add, slot, grid); return; }
      tabs = `<nav class="tabs"><button class="tab back" data-tab="tout">${icon('back')}<span>Retour aux objets</span></button></nav>`;
    }
    if (k === 'inventaire' || k === 'creatif') {
      const cells = this.craft.map((_, i) => slot(this.arrayRef('craft', this.craft, i)));
      top = `<div class="top-row">
        ${this.avatarHtml(slot)}
        <div class="box craft-box"><span class="box-title">Fabrication</span>
          <div class="craft">${grid(cells, 2, 'grid')}${ARROW}<div class="result">${craftOut(2)}<span class="result-name"></span></div></div></div>
      </div>`;
    } else if (k === 'etabli') {
      title = 'Établi'; plank = 'red'; subtitle = 'Fabrication 3×3';
      const cells = this.craft.map((_, i) => slot(this.arrayRef('craft', this.craft, i)));
      top = `<div class="box"><div class="craft">${grid(cells, 3, 'grid')}${ARROW}<div class="result">${craftOut(3)}<span class="result-name"></span></div></div></div>`;
    } else if (STATIONS[k]) {
      // Tailleur de pierre, meule, enclume, table de forge, métier à tisser (src/gameplay/stations.js).
      const st = STATIONS[k];
      title = st.title; hint = st.hint; subtitle = '<span class="station-cost"></span>';
      const ins = this.craft.map((_, i) => slot(this.arrayRef('station', this.craft, i, (x) => st.accepts(i, x))));
      const n = st.outputs ?? 1;
      const outs = Array.from({ length: n }, (_, i) => slot({ group: 'stationOut', index: i, output: true, get: () => this.stationOptions()[i]?.stack ?? null, set: () => {}, accepts: () => false }, 'output'));
      top = `<div class="box station-${k}"><div class="craft">${grid(ins, ins.length, 'grid')}${ARROW}${n > 1 ? grid(outs, 6, 'grid') : `<div class="result">${outs[0]}<span class="result-name"></span></div>`}</div></div>`;
    } else if (k === 'fourneau') {
      title = CONTAINER_TITLES[this.be?.block] ?? 'Fourneau'; plank = 'gold'; subtitle = '<span class="furnace-state"></span>';
      const s = this.be.slots;
      top = `<div class="box"><div class="furnace">
        <div class="col">${slot(this.arrayRef('furnace', s, 0))}${FLAME}${slot(this.arrayRef('furnace', s, 1, (st) => fuelValue(st.id) > 0))}</div>
        <div class="cook"><div class="track"><div class="fill"></div></div><span class="remaining"></span></div>
        <div class="result">${slot({ ...this.arrayRef('furnaceOut', s, 2), output: true, accepts: () => false }, 'output')}<span class="result-name"></span></div>
      </div></div>`;
    } else if (k === 'enchantement') {
      title = 'Table d\'enchantement'; plank = 'violet';
      subtitle = `${this.shelves ?? 0} bibliothèque${(this.shelves ?? 0) > 1 ? 's' : ''} autour · niveau <b class="xp-level"></b>`;
      hint = 'Pose un objet et du lapis, puis choisis un enchantement · un livre enchanté s\'applique ici aussi';
      const c = this.craft;
      top = `<div class="box"><div class="enchant">
        <div class="col">${slot(this.arrayRef('enchant', c, 0, (st) => st.count === 1 || st.id === 'livre'), 'ench-item')}
          ${slot(this.arrayRef('enchant', c, 1, (st) => st.id === 'lapis' || st.id === 'livre_enchante'), 'ench-lapis')}</div>
        <div class="offers"></div></div></div>`;
    } else if (k === 'balise') {
      title = 'Balise'; plank = 'gold';
      subtitle = '<span class="beacon-state"></span>';
      hint = 'Pyramide de blocs de fer, d\'or, d\'émeraude, de diamant ou d\'équitine · ciel dégagé au-dessus';
      const pay = slot(this.arrayRef('beacon', this.craft, 0, (st) => BEACON_PAYMENTS.has(st.id)), 'beacon-pay');
      const tiers = [1, 2, 3].map((tier) => `<div class="bc-tier" data-tier="${tier}">${beaconPyramid(tier)}<div class="bc-powers">${
        BEACON_POWERS.filter((p) => p.tier === tier).map((p) => powerButton(p.id, 'data-power')).join('')}</div></div>`).join('');
      top = `<div class="box"><div class="beacon">
        <div class="bc-col"><span class="box-title">Pouvoir principal</span>${tiers}</div>
        <div class="bc-col"><span class="box-title">Second pouvoir</span>
          <div class="bc-tier" data-tier="4">${beaconPyramid(4)}<div class="bc-powers bc-second"></div></div>
          <div class="bc-pay"><span class="bc-gems">${['lingot_fer', 'lingot_or', 'emeraude', 'diamant', 'eclat_equitine'].map((id) => `<img src="${iconURL(id)}" alt="">`).join('')}</span>
            ${pay}<button class="bc-ok" data-beacon-ok>${icon('sparkle')}<span>Allumer</span></button></div>
          <div class="bc-info"></div></div>
      </div></div>`;
    } else if (k === 'alambic') {
      title = 'Alambic'; plank = 'gold'; subtitle = '<span class="brew-state"></span>';
      hint = 'Fioles d\'eau en bas, ingrédient en haut, poudre de flambeur pour le feu';
      const s = this.be.slots;
      const isPotion = (st) => getItem(st.id)?.kind === 'potion';
      top = `<div class="box"><div class="brewing">
        <div class="col">${slot(this.arrayRef('brew', s, 4, (st) => st.id === 'poudre_flambeur'))}<span class="fuel-left"></span></div>
        <div class="col center">${slot(this.arrayRef('brew', s, 3, (st) => INGREDIENTS.has(st.id)))}
          <div class="cook"><div class="track"><div class="fill"></div></div></div>
          <div class="bottles">${[0, 1, 2].map((i) => slot(this.arrayRef('brew', s, i, isPotion))).join('')}</div></div>
      </div></div>`;
    } else if (k === 'coffre') {
      // Coffre (27 cases), coffre piégé, malle, entonnoir (5), distributeur et lanceur (3×3).
      title = CONTAINER_TITLES[this.be.block] ?? (this.be.block?.startsWith('boite_clapet') ? t(`block.${this.be.block}`) : 'Coffre');
      if (this.be.double) title = this.be.block === 'malle_voyage' ? 'Grande malle' : `Grand ${title.charAt(0).toLowerCase()}${title.slice(1)}`;
      const n = this.be.slots.length;
      const cols = n === 9 ? 3 : n < 9 ? n : 9;
      // Boîte à clapet : on n'y range pas une autre boîte à clapet.
      const inBox = this.be.block?.startsWith('boite_clapet');
      const cells = grid(this.be.slots.map((_, i) => slot(this.arrayRef('chest', this.be.slots, i, (st) => !inBox || !st.id.startsWith('boite_clapet')))), cols);
      top = `<div class="box"><span class="box-title">${title}</span>${n < 27 ? `<div class="small-container" style="width:${cols * 11.1}%;margin:0 auto">${cells}</div>` : cells}</div>`;
    }

    const bag = grid(Array.from({ length: 27 }, (_, i) => slot(this.invRef(9 + i))), 9);
    const hot = grid(Array.from({ length: 9 }, (_, i) => slot(this.invRef(i), '', `<span class="num">${i + 1}</span>`)), 9);

    this.root.className = this.root.classList.contains('still') ? 'modal still' : 'modal';
    this.root.innerHTML = `<div class="frame panel">
      <header class="panel-head"><span class="panel-icon">${icon(SCREEN_ICONS[k] ?? 'cube')}</span><h1>${title}</h1>
        ${subtitle ? `<span class="panel-sub">${subtitle}</span>` : ''}
        ${bookable && this.achievements ? `<button class="head-btn" data-ach-toggle title="Succès">${TROPHY}<span>Succès</span></button>` : ''}
        ${bookable ? `<button class="head-btn${this.bookOpen ? ' on' : ''}" data-rb-toggle title="Livre de recettes">${icon('book')}<span>Recettes</span></button>` : ''}
        <button class="close-btn" data-close aria-label="Fermer">${icon('close')}</button></header>
      <section class="panel-body">
        ${tabs}
        ${top}
        ${showBag ? `<div class="box"><span class="box-title">Sac</span>${bag}<span class="box-title sep">Barre des blocs</span>${hot}</div>` : ''}
        <footer class="inv-footer"><div><span class="name"></span><span class="meta"></span></div>
          <span class="hint">${hint}</span></footer>
      </section></div>
      ${bookable && this.bookOpen ? '<aside class="recipe-book"></aside>' : ''}`;
    this.hovered = null;
    this.render();
    this.fit();
    if (bookable && this.bookOpen) {
      this.renderBook(); this.placeBook();
      // Le cadre peut encore changer de taille après coup (avatar 3D, polices, nom en bas) : le livre suit.
      this.bookRO ??= new ResizeObserver(() => { if (this.isOpen && !this.loading) { this.fit(); this.placeBook(); } });
      this.bookRO.disconnect();
      this.bookRO.observe(this.root.querySelector('.frame'));
    } else this.bookRO?.disconnect();
    const input = this.root.querySelector('.search');
    if (input) {
      input.addEventListener('input', () => { this.search = input.value; this.creativePage = 0; this.build(); });
      input.addEventListener('mousedown', (e) => { e.stopPropagation(); this.searchActive = true; });
      if (this.searchActive) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
  }

  /**
   * Écran Créatif : recherche toujours active, catégories en colonne, objets récents,
   * grille qui défile, fiche de l'objet choisi (prendre ×1, ×64, favori), barre et corbeille.
   */
  buildCreative(add, slot, grid) {
    const tab = this.creativeTab ?? 'tout';
    const q = normalize(this.search ?? '');
    const favs = loadList(FAV_KEY);
    const recents = loadList(RECENT_KEY).filter((id) => ITEMS[id]);
    const match = (id) => !q || normalize(itemName(id)).includes(q) || id.includes(q.replace(/ /g, '_'));
    let keys = tab === 'favoris' ? favs.filter((id) => ITEMS[id]) : itemsInCategory(tab);
    if (q) keys = Object.keys(ITEMS).filter(match); // la recherche porte sur tous les objets
    // Cases de la palette : icône posée directement (chargée seulement quand elle devient visible).
    const pick = (id) => {
      const stack = { id, count: 1 };
      const ref = add({ group: 'creative', id, get: () => stack, set: () => {}, accepts: () => false });
      return `<div class="slot${id === this.creativeSel ? ' sel' : ''}" data-ref="${ref}" data-sig="${stackSig(stack)}"><img src="${iconURL(id)}" draggable="false" alt="" loading="lazy" decoding="async"></div>`;
    };
    const cats = [{ id: 'tout', label: 'Tout' }, { id: 'favoris', label: 'Favoris' }, ...CATEGORIES];
    const count = (id) => (id === 'favoris' ? favs.length : itemsInCategory(id).length);
    const rail = cats.map((c) => `<button class="cat${!q && c.id === tab ? ' on' : ''}" data-tab="${c.id}">
      ${c.icon ? `<img src="${iconURL(c.icon)}" alt="">` : icon(c.id === 'favoris' ? 'star' : 'grid')}<span class="cat-label">${c.label}</span><span class="cat-n">${count(c.id)}</span></button>`).join('')
      + `<button class="cat bag" data-tab="inventaire">${icon('bag')}<span class="cat-label">Mon inventaire</span></button>`;
    const label = q ? `Résultats pour « ${escapeHtml(this.search.trim())} »` : cats.find((c) => c.id === tab)?.label ?? '';
    const filled = (ids, cols) => {
      const cells = ids.map(pick);
      const pad = (cols - (cells.length % cols)) % cols;
      for (let i = 0; i < pad; i++) cells.push('<div class="slot empty ghost-cell"></div>');
      if (cells.length <= cols * 6) return grid(cells, cols);
      // Longue liste : par blocs de 6 lignes, que le navigateur ne met en page qu'une fois visibles.
      const parts = [];
      for (let i = 0; i < cells.length; i += cols * 6) parts.push(grid(cells.slice(i, i + cols * 6), cols, 'inv-grid chunk'));
      return `<div class="chunks">${parts.join('')}</div>`;
    };
    let list = '';
    if (!q && recents.length && tab !== 'favoris') list += `<div class="sec">Récents</div>${filled(recents.slice(0, 10), 10)}`;
    list += `<div class="sec">${label} <small>${keys.length} objet${keys.length > 1 ? 's' : ''}</small></div>`;
    list += keys.length ? filled(keys, 10)
      : `<p class="no-result">${q ? 'Aucun objet ne correspond.' : tab === 'favoris' ? 'Pas encore de favori : choisis un objet puis « Favori ».' : 'Rien ici.'}</p>`;
    const sel = this.creativeSel && ITEMS[this.creativeSel] ? this.creativeSel : null;
    const isFav = sel && favs.includes(sel);
    const catOf = sel ? CATEGORIES.find((c) => c.id === itemCategory(sel))?.label ?? '' : '';
    const detail = sel ? `<div class="big-icon"><img src="${iconURL(sel)}" alt=""></div>
        <p class="dname">${escapeHtml(itemName(sel))}</p><p class="dmeta">${catOf}</p>
        <div class="dbtns">
          <button class="dbtn primary" data-take="1">×1</button>
          ${maxStack(sel) > 1 ? `<button class="dbtn" data-take="${maxStack(sel)}">×${maxStack(sel)}</button>` : ''}
          <button class="dbtn fav${isFav ? ' on' : ''}" data-fav title="${isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${icon('star')}</button>
        </div>`
      : '';
    const hotCells = Array.from({ length: 9 }, (_, i) => slot(this.invRef(i), '', `<span class="num">${i + 1}</span>`));
    const TRASH = `<span class="keep">${icon('trash')}</span>`;
    this.root.className = this.root.classList.contains('still') ? 'modal still' : 'modal';
    this.root.innerHTML = `<div class="frame panel creative-panel">
      <header class="panel-head">
        <label class="search-box">${icon('search')}<input class="search" type="text" placeholder="Rechercher" value="${escapeHtml(this.search ?? '')}"></label>
        <button class="close-btn" data-close aria-label="Fermer">${icon('close')}</button></header>
      <section class="panel-body creative-body">
        <nav class="rail" aria-label="Catégories">${rail}</nav>
        <div class="creative-list">${list}</div>
        <aside class="detail${sel ? '' : ' empty'}">${detail}</aside>
      </section>
      <footer class="creative-foot">
        <div class="hot-row">${grid(hotCells, 9)}${slot({ group: 'trash', get: () => null, set: () => {}, accepts: () => true }, 'trash', TRASH)}</div>
      </footer></div>`;
    this.hovered = null;
    this.render();
    this.fit();
    const list$ = this.root.querySelector('.creative-list');
    list$.scrollTop = this.creativeScroll ?? 0;
    list$.addEventListener('scroll', () => { this.creativeScroll = list$.scrollTop; });
    const input = this.root.querySelector('.search');
    input.addEventListener('input', () => { this.search = input.value; this.creativeScroll = 0; this.build(); });
    input.addEventListener('mousedown', (e) => { e.stopPropagation(); this.searchActive = true; });
    input.addEventListener('keydown', (e) => this.onCreativeKey(e));
    if (this.searchActive) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
  }

  /** Remet le focus dans la recherche (une lettre tapée hors du champ y va). Faux s'il n'y a pas de recherche. */
  focusSearch() {
    const input = this.root.querySelector('.search');
    if (!input) return false;
    this.searchActive = true;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    return true;
  }

  /** 1–9 en survolant un objet de la palette : pile entière dans la case de la barre. */
  onCreativeKey(e) {
    if (!/^Digit[1-9]$/.test(e.code)) return;
    const el = this.root.querySelector('.creative-list [data-ref]:hover');
    const ref = el && this.refs[Number(el.dataset.ref)];
    if (!ref?.id) return;
    e.preventDefault();
    this.player.inventory.set(Number(e.code.slice(5)) - 1, { id: ref.id, count: maxStack(ref.id) });
    this.remember(ref.id);
    this.render();
  }

  /** Objets récents de la palette Créatif (les 10 derniers pris). */
  remember(id) {
    const list = loadList(RECENT_KEY).filter((x) => x !== id);
    list.unshift(id);
    saveList(RECENT_KEY, list.slice(0, 10));
  }

  /** Écran des succès : la liste à obtenir, par catégorie, avec la progression de chacun. */
  buildAchievements() {
    this.root.className = this.root.classList.contains('still') ? 'modal still' : 'modal';
    this.root.innerHTML = achievementsHtml(this.achievements, this.achTab ?? 'tout');
    this.hovered = null;
    this.fit();
    const list = this.root.querySelector('.ach-list');
    list.scrollTop = this.achScroll ?? 0;
    list.addEventListener('scroll', () => { this.achScroll = list.scrollTop; });
  }

  /** Réduit le cadre pour qu'il tienne entièrement dans la fenêtre (jamais de défilement). */
  fit() {
    const frame = this.root.querySelector('.frame');
    if (!frame) return;
    frame.style.transform = '';
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale')) || 1;
    const h = frame.offsetHeight * zoom + 24;
    const w = frame.offsetWidth * zoom + 20;
    let scale = Math.min(1, (window.innerHeight - 24) / h, (window.innerWidth - 24) / w);
    // Livre ouvert : l'inventaire reste centré, on le réduit seulement s'il n'y a pas la place du livre à gauche.
    if (this.root.querySelector('.recipe-book')) scale = Math.min(scale, (window.innerWidth / 2 - 12) / ((frame.offsetWidth / 2 + BOOK_GAP + BOOK_W) * zoom));
    this.fitScale = scale;
    if (scale < 1) frame.style.transform = `scale(${scale})`;
  }

  /** Pose le livre à gauche du cadre, à sa hauteur et à son échelle. */
  placeBook() {
    const book = this.root.querySelector('.recipe-book');
    const frame = this.root.querySelector('.frame');
    if (!book || !frame) return;
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale')) || 1;
    const s = zoom * (this.fitScale ?? 1);
    const r = frame.getBoundingClientRect();
    book.style.transform = `scale(${s})`;
    book.style.left = `${r.left - BOOK_GAP * s - BOOK_W}px`;
    book.style.top = `${r.top}px`;
    book.style.height = `${r.height / s}px`;
  }

  /** Contenu du livre : la liste filtrée, ou la fiche de l'objet choisi. */
  renderBook() {
    const book = this.root.querySelector('.recipe-book');
    if (!book) return;
    const id = this.bookItem && getItem(this.bookItem) ? this.bookItem : null;
    if (!id) {
      book.innerHTML = `<div class="rb-head">${icon('book')}<b>Recettes</b></div>
        <label class="search-box rb-search">${icon('search')}<input class="book-search" type="text" placeholder="Rechercher" value="${escapeHtml(this.bookSearch ?? '')}"></label>
        <div class="rb-list"></div>`;
      const input = book.querySelector('.book-search');
      input.addEventListener('mousedown', (e) => e.stopPropagation());
      input.addEventListener('input', () => { this.bookSearch = input.value; this.bookScroll = 0; this.renderBookList(); });
      this.renderBookList();
      return;
    }
    const recipes = recipesFor(id);
    let body = '';
    if (recipes.length) body += recipes.map((r) => this.recipeHtml(r, id)).join('');
    else {
      const from = droppedBy(id);
      body += '<p class="rb-note">Ne se fabrique pas.</p>';
      if (from.length) body += `<p class="rb-label">S'obtient en cassant</p><div class="rb-cells">${from.map((b) => this.bookCell(b)).join('')}</div>`;
      else if (dropsItself(id)) body += '<p class="rb-note">Se récolte en cassant ce bloc dans le monde.</p>';
      else body += '<p class="rb-note">Se trouve dans le monde : coffres, créatures, échanges…</p>';
    }
    const steps = craftingSteps(id);
    if (steps.length) {
      body += `<p class="rb-label">Avant, fabrique</p>${steps.map((st) => `<div class="rb-step"><span class="rb-step-name">${escapeHtml(itemName(st.id))}</span>${this.recipeHtml(st.recipe, st.id)}</div>`).join('')}`;
    }
    book.innerHTML = `<div class="rb-head"><button class="rb-back" data-rb-back title="Retour">${icon('back')}</button>
        <img src="${iconURL(id)}" alt=""><b>${escapeHtml(itemName(id))}</b></div>
      <div class="rb-body">${body}</div>`;
  }

  renderBookList() {
    const list = this.root.querySelector('.recipe-book .rb-list');
    if (!list) return;
    const q = normalize(this.bookSearch ?? '');
    const ids = itemsInCategory('tout').filter((id) => getItem(id)?.kind !== 'spawn_egg'
      && (!q || normalize(itemName(id)).includes(q) || id.includes(q.replace(/ /g, '_'))));
    list.innerHTML = ids.length ? ids.map((id) => this.bookCell(id)).join('') : '<p class="rb-note">Aucun objet.</p>';
    list.scrollTop = this.bookScroll ?? 0;
    list.onscroll = () => { this.bookScroll = list.scrollTop; };
  }

  /** Case cliquable du livre ; `want` peut être un tag (#planches) : on montre son premier objet. */
  bookCell(want, count = 1, cls = '') {
    if (!want) return `<span class="rb-cell empty ${cls}"></span>`;
    const options = ingredientItems(want);
    const id = options[0];
    if (!id) return `<span class="rb-cell empty ${cls}"></span>`;
    const title = options.length > 1 ? `Au choix : ${options.slice(0, 6).map(itemName).join(', ')}${options.length > 6 ? '…' : ''}` : itemName(id);
    return `<span class="rb-cell ${cls}" data-rb-item="${id}" title="${escapeHtml(title)}"><img src="${iconURL(id)}" alt="" draggable="false">${count > 1 ? `<span class="count">${count}</span>` : ''}${options.length > 1 ? '<i class="rb-any"></i>' : ''}</span>`;
  }

  recipeHtml(r, id) {
    const where = r.kind === 'smelt' ? 'Fourneau' : r.table ? 'Établi' : 'Inventaire';
    const grid = `<div class="rb-grid" style="grid-template-columns:repeat(${r.w},auto)">${r.cells.map((c) => this.bookCell(c)).join('')}</div>`;
    return `<div class="rb-recipe">${grid}<span class="rb-arrow">${r.kind === 'smelt' ? icon('flame') : '→'}</span>${this.bookCell(id, r.count, 'out')}<small class="rb-where">${where}</small></div>`;
  }

  clickBook(e) {
    if (e.target.closest('[data-rb-back]')) { this.bookItem = this.bookTrail?.pop() ?? null; this.renderBook(); return; }
    const cell = e.target.closest('[data-rb-item]');
    if (!cell || cell.dataset.rbItem === this.bookItem) return;
    (this.bookTrail ??= []).push(this.bookItem ?? null);
    this.bookItem = cell.dataset.rbItem;
    this.renderBook();
  }

  render() {
    if (this.loading) return;
    for (const el of this.root.querySelectorAll('[data-ref]')) {
      const ref = this.refs[Number(el.dataset.ref)];
      const s = ref.get();
      // Case inchangée depuis le dernier rendu : rien à réécrire (la palette Créatif en compte des centaines).
      const sig = stackSig(s);
      if (el.dataset.sig === sig) continue;
      el.dataset.sig = sig;
      const num = [...el.querySelectorAll('.num, .keep')].map((n) => n.outerHTML).join('');
      el.innerHTML = num + slotInner(s);
      el.classList.toggle('empty', !s && !ref.output);
      if (s && s === this.bumped) {
        // Sac qui vient d'avaler ou de rendre un objet : il se tasse puis rebondit.
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      }
    }
    this.bumped = null;
    for (const el of this.root.querySelectorAll('.result')) {
      const out = this.refs[Number(el.querySelector('[data-ref]').dataset.ref)].get();
      el.querySelector('.result-name').textContent = out ? itemName(out.id) : '';
    }
    if (this.kind === 'fourneau') this.renderFurnace();
    if (this.kind === 'alambic') this.renderBrewing();
    if (this.kind === 'enchantement') this.renderEnchant();
    if (this.kind === 'balise') this.renderBeacon();
    const costEl = this.root.querySelector('.station-cost');
    if (costEl) { const o = this.stationOptions()[0]; costEl.textContent = o?.cost ? `${o.cost} niveau${o.cost > 1 ? 'x' : ''} · tu as ${this.player.xp.level}` : ''; }
    this.renderFooter();
    this.renderCursor();
  }

  /** Pied de l'écran : objet survolé (sinon objet tenu en main). */
  renderFooter() {
    const name = this.root.querySelector('.inv-footer .name');
    if (!name) return;
    const s = this.hovered ?? this.player.selectedStack;
    const meta = this.root.querySelector('.inv-footer .meta');
    if (!s) { name.textContent = ''; meta.textContent = ''; return; }
    const it = getItem(s.id);
    const kinds = { block: 'Bloc', tool: 'Outil', weapon: 'Arme', food: 'Nourriture', material: 'Matériau', bucket: 'Seau', armor: 'Armure', seed: 'Graines' };
    const max = maxDurability(s.id);
    name.textContent = itemName(s.id);
    const extra = [];
    if (s.ench) extra.push(describeEnchants(s, lang));
    const effect = it?.potion?.effect ?? it?.arrow?.effect;
    if (effect) {
      // Flèche : un huitième de la durée de la potion (src/entity/EntityManager.js, arrowEffect).
      const sec = it.arrow ? Math.max(3, Math.round((effect.seconds ?? 0) / 8)) : effect.seconds ?? 0;
      const lv = ROMAN[effect.level ?? 1] ?? '';
      const time = sec >= 3600 ? `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}:00` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      extra.push(effect.type === 'soin' ? `Soin instantané${effect.amount > 8 ? ' II' : ''}` : effect.type === 'blessure' ? `Blessure instantanée${effect.amount > 6 ? ' II' : ''}` : `${EFFECT_INFO[effect.type]?.name ?? effect.type}${lv} ${time}`);
    }
    if (it?.capacity) extra.push(`eau ${it.capacity - (s.damage ?? 0)}/${it.capacity}`);
    if (it?.bundle) extra.push(`${Math.round(bundleWeight(s))}/${BUNDLE_CAPACITY}`);
    if (s.book?.title) extra.push(`« ${s.book.title} » par ${s.book.author || '?'}`);
    if (s.trim) extra.push(trimLabel(s.trim));
    if (s.banner?.length) extra.push(s.banner.map((l) => `${PATTERNS[l.p]?.name ?? l.p} ${DYE_NAMES[l.c] ?? l.c}`).join(', '));
    if (it?.bannerPattern) extra.push(`Motif : ${PATTERNS[it.bannerPattern]?.name ?? ''}`);
    if (it?.collector) extra.push(`n° ${it.collector}/9 · aucun pouvoir, juste un souvenir`);
    Object.assign(kinds, { potion: 'Potion', rod: 'Outil', book: 'Livre', watering_can: 'Outil', collector: 'Collector' });
    meta.textContent = [kinds[it?.kind] ?? '', max ? `${max - (s.damage ?? 0)}/${max}` : `×${s.count}`, ...extra.filter(Boolean)].join(' · ');
    if ((it?.bundle || it?.kind === 'block') && s.contents?.length) {
      meta.insertAdjacentHTML('beforeend', `<span class="bundle-list">${s.contents.slice(0, 12).map((c) =>
        `<span class="bundle-item"><img src="${iconURL(c.id)}" alt="">${c.count > 1 ? `<b>${c.count}</b>` : ''}</span>`).join('')}${s.contents.length > 12 ? '<span class="bundle-more">…</span>' : ''}</span>`);
    }
  }

  /** Balise : étages allumés, pouvoirs offerts, choix en cours, bouton « Allumer ». */
  renderBeacon() {
    const be = this.be, root = this.root.querySelector('.beacon');
    if (!be || !root) return;
    const level = be.level ?? 0, sel = this.beaconSel ?? (this.beaconSel = { primary: null, secondary: null });
    for (const el of root.querySelectorAll('.bc-tier')) el.classList.toggle('on', Number(el.dataset.tier) <= level);
    for (const b of root.querySelectorAll('[data-power]')) {
      const tier = BEACON_POWERS.find((p) => p.id === b.dataset.power)?.tier ?? 9;
      b.classList.toggle('off', tier > level);
      b.classList.toggle('sel', sel.primary === b.dataset.power);
      b.classList.toggle('cur', be.primary === b.dataset.power);
    }
    const second = root.querySelector('.bc-second');
    const offered = level >= BEACON_MAX && sel.primary ? powersFor(level, sel.primary).secondary : [BEACON_SECONDARY];
    const sig = offered.join() + level;
    if (second.dataset.sig !== sig) {
      second.dataset.sig = sig;
      second.innerHTML = offered.map((id) => powerButton(id, 'data-second', id === sel.primary ? 'II' : '')).join('');
    }
    for (const b of second.querySelectorAll('[data-second]')) {
      b.classList.toggle('off', level < BEACON_MAX || !sel.primary);
      b.classList.toggle('sel', sel.secondary === b.dataset.second);
      b.classList.toggle('cur', be.secondary === b.dataset.second);
    }
    const paid = this.player.creative || !!this.craft[0];
    const changed = sel.primary && (sel.primary !== be.primary || (sel.secondary ?? null) !== (be.secondary ?? null));
    root.querySelector('.bc-ok').classList.toggle('off', !(level > 0 && sel.primary && paid && changed));
    const state = this.root.querySelector('.beacon-state');
    if (state) state.textContent = level === 0 ? 'Pas de pyramide sous la balise'
      : !be.beam && level > 0 ? `Niveau ${level} · le ciel est caché`
        : `Niveau ${level} · portée ${beaconRange(level)} blocs${be.active ? ' · allumée' : ''}`;
    const info = root.querySelector('.bc-info');
    const msg = !sel.primary ? 'Choisis un pouvoir' : !paid ? 'Pose un lingot, une émeraude, un diamant ou un éclat d\'équitine' : !changed ? 'Ces pouvoirs sont déjà actifs' : 'Prêt : clique sur « Allumer »';
    if (info.textContent !== msg) info.textContent = msg;
  }

  /** Clic sur un pouvoir ou sur « Allumer ». */
  clickBeacon(target) {
    const be = this.be, sel = this.beaconSel;
    if (target.dataset.power) { sel.primary = target.dataset.power; if (sel.secondary && sel.secondary !== BEACON_SECONDARY) sel.secondary = null; }
    else if (target.dataset.second) sel.secondary = sel.secondary === target.dataset.second ? null : target.dataset.second;
    else if (target.dataset.beaconOk !== undefined) {
      const pay = this.craft[0];
      if (!this.player.creative && !pay) return;
      if (!chooseBeaconPowers(this.player.world, be, sel.primary, sel.secondary)) return;
      if (!this.player.creative) { pay.count--; if (pay.count <= 0) this.craft[0] = null; }
      this.close(); // on regarde le faisceau s'allumer (render/beaconBeams.js)
      return;
    }
    this.render();
  }

  /** Table d'enchantement : trois offres (ou l'application d'un livre). */
  renderEnchant() {
    const box = this.root.querySelector('.enchant .offers');
    if (!box) return;
    const p = this.player;
    const [item, lapis] = this.craft;
    const lvl = this.root.querySelector('.xp-level');
    if (lvl) lvl.textContent = p.xp.level;
    const can = (cost, lap) => p.creative || (p.xp.level >= cost && (lap === 0 || (lapis?.id === 'lapis' && lapis.count >= lap)));
    let html = '';
    if (item && lapis?.id === 'livre_enchante') {
      const cost = bookCost(lapis);
      const result = applyBook(item, lapis);
      html = `<button class="offer${result && can(cost, 0) ? '' : ' off'}" data-book>
        <span class="offer-cost">${cost}</span><span class="offer-text"><b>Appliquer le livre</b>
        <small>${result ? describeEnchants(result, lang) : 'Rien ne s\'applique à cet objet'}</small></span></button>`;
    } else {
      this.offers = isEnchantable(item) ? enchantOffers(item, this.shelves ?? 0, p.xp.seed) : [];
      html = [0, 1, 2].map((i) => {
        const o = this.offers[i];
        if (!o) return `<button class="offer off" disabled><span class="offer-cost">—</span><span class="offer-text"><small>${i === 0 ? 'Pose un outil, une arme, une armure, une canne ou un livre' : ''}</small></span></button>`;
        const n = Object.keys(o.ench).length;
        return `<button class="offer${can(o.cost, o.lapis) ? '' : ' off'}" data-offer="${i}">
          <span class="offer-cost">${o.cost}</span><span class="offer-text">${offerRunes(i)}<b>${enchantLabel(o.hint.id, o.hint.level, lang)}${n > 1 ? ' …' : ''}</b>
          <small>${o.lapis} lapis · ${o.lapis} niveau${o.lapis > 1 ? 'x' : ''}${n > 1 ? ` · ${n} enchantements` : ''}</small></span></button>`;
      }).join('');
    }
    if (html !== this.lastOffers) { this.lastOffers = html; box.innerHTML = html; }
  }

  /** Clic sur une offre (ou sur « Appliquer le livre »). */
  clickEnchant(target) {
    const p = this.player;
    const [item, lapis] = this.craft;
    let cost;
    if (target.dataset.book !== undefined) {
      cost = bookCost(lapis);
      const result = applyBook(item, lapis);
      if (!result || (!p.creative && !p.xp.spend(cost))) return;
      this.craft[0] = result;
      this.craft[1] = null;
    } else {
      const o = this.offers?.[Number(target.dataset.offer)];
      const result = applyOffer(item, o, p, lapis);
      if (!result) return;
      cost = o.cost;
      this.craft[0] = result;
      if (lapis && lapis.count <= 0) this.craft[1] = null;
      p.xp.reseed();
    }
    // Transe de la table (render/enchantTable.js), son, et gerbe de runes dans l'écran.
    const be = this.be;
    events.emit('player:enchant', { x: be?.x, y: be?.y, z: be?.z, cost });
    this.lastOffers = null;
    const power = Math.min(1, (cost ?? 10) / 30);
    requestAnimationFrame(() => enchantBurstUI(this.root.querySelector('.slot.ench-item'), this.root.querySelector('.frame'), power));
  }

  renderBrewing() {
    const be = this.be;
    const fill = this.root.querySelector('.brewing .fill');
    if (fill) fill.style.width = `${Math.round((be.brew / BREW_SECONDS) * 100)}%`;
    const fuel = this.root.querySelector('.fuel-left');
    if (fuel) fuel.textContent = be.fuel > 0 ? `${be.fuel}/${FUEL_BREWS}` : '';
    const state = this.root.querySelector('.brew-state');
    if (state) state.textContent = canBrew(be) ? (be.fuel > 0 || be.slots[4] ? `Infusion · ${Math.ceil(BREW_SECONDS - be.brew)} s` : 'Il manque de la poudre de flambeur') : 'Fiole d\'eau + verrue ardente pour commencer';
  }

  renderFurnace() {
    const f = this.be;
    const input = f.slots[0];
    const cooking = f.burn > 0 && input && smeltResult(input.id);
    this.root.querySelector('.flame-icon')?.classList.toggle('lit', f.burn > 0);
    const fill = this.root.querySelector('.cook .fill');
    if (fill) fill.style.width = `${Math.round((f.cook / SMELT_SECONDS) * 100)}%`;
    const rem = this.root.querySelector('.cook .remaining');
    if (rem) rem.textContent = cooking ? `${Math.ceil(SMELT_SECONDS - f.cook)} s restantes` : f.burn > 0 ? 'Feu allumé' : 'Éteint';
    const state = this.root.querySelector('.furnace-state');
    if (state) state.textContent = cooking ? 'Cuisson en cours' : 'Mets un objet à cuire et du combustible';
  }

  renderCursor() {
    this.cursorEl.innerHTML = this.cursor ? `<div class="slot">${slotInner(this.cursor)}</div>` : '';
    this.cursorEl.style.display = this.cursor ? 'block' : 'none';
  }

  /** Appelé chaque image : rafraîchit le fourneau (cuisson en cours). */
  update() {
    if (this.loading) {
      this.prep.pump(14);
      if (!this.prep.finished) { this.updateLoader(); return; }
      // Tout est prêt : dernier cube posé, puis l'inventaire.
      this.updateLoader();
      this.loading = false;
      this.root.classList.add('still');
      this.build();
      return;
    }
    // Aperçu 3D du personnage (inventaire de Survie et onglet Inventaire du Créatif).
    if (this.avatar && (this.kind === 'inventaire' || this.kind === 'creatif')) this.avatar.update(this.root);
    if (this.kind === 'enchantement') { this.renderEnchant(); return; }
    if (this.kind === 'alambic') {
      this.renderBrewing();
      const sig = JSON.stringify(this.be.slots);
      if (sig !== this.lastSig) { this.lastSig = sig; this.render(); }
      return;
    }
    if (this.kind !== 'fourneau') return;
    this.renderFurnace();
    const sig = JSON.stringify(this.be.slots);
    if (sig !== this.lastSig) { this.lastSig = sig; this.render(); }
  }

  // --- Interactions ----------------------------------------------------------

  onMouseDown(e) {
    e.preventDefault();
    const search = this.root.querySelector('.search');
    if (search && document.activeElement === search) { this.searchActive = false; search.blur(); }
    if (e.target.closest('[data-close]')) { this.close(); return; }
    if (e.target.closest('[data-rb-toggle]')) {
      this.bookOpen = !this.bookOpen;
      try { localStorage.setItem(BOOK_KEY, this.bookOpen ? '1' : '0'); } catch { /* stockage indisponible */ }
      this.build();
      return;
    }
    if (e.target.closest('.recipe-book')) { this.clickBook(e); return; }
    if (e.target.closest('[data-ach-toggle]')) { this.achOpen = !this.achOpen; this.build(); return; }
    const achTab = e.target.closest('[data-ach-tab]');
    if (achTab) { this.achTab = achTab.dataset.achTab; this.achScroll = 0; this.build(); return; }
    if (e.target.closest('.ach-panel')) return;
    const power = e.target.closest('[data-power], [data-second], [data-beacon-ok]');
    if (power) { if (!power.classList.contains('off')) this.clickBeacon(power); return; }
    const offer = e.target.closest('[data-offer], [data-book]');
    if (offer) { if (!offer.classList.contains('off')) { this.clickEnchant(offer); this.render(); } return; }
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      this.creativeTab = tabBtn.dataset.tab;
      this.creativePage = 0;
      this.creativeScroll = 0;
      this.search = '';
      this.build();
      return;
    }
    const take = e.target.closest('[data-take]');
    if (take && this.creativeSel) {
      this.player.inventory.add(this.creativeSel, Number(take.dataset.take));
      this.remember(this.creativeSel);
      this.build();
      return;
    }
    if (e.target.closest('[data-fav]') && this.creativeSel) {
      const favs = loadList(FAV_KEY);
      const i = favs.indexOf(this.creativeSel);
      if (i >= 0) favs.splice(i, 1); else favs.unshift(this.creativeSel);
      saveList(FAV_KEY, favs);
      this.build();
      return;
    }
    const pageBtn = e.target.closest('[data-page]');
    if (pageBtn) {
      const pages = Number(pageBtn.parentElement.textContent.match(/\/\s*(\d+)/)[1]);
      this.creativePage = ((this.creativePage ?? 0) + Number(pageBtn.dataset.page) + pages) % pages;
      this.build();
      return;
    }
    const armorBefore = JSON.stringify(this.player.armor.slots);
    const el = e.target.closest('[data-ref]');
    if (!el) {
      // Clic hors du panneau : on jette la pile tenue.
      if (!e.target.closest('.frame') && this.cursor) {
        this.throwStack(this.cursor);
        this.cursor = null;
        this.render();
      }
      return;
    }
    const ref = this.refs[Number(el.dataset.ref)];
    if (ref.group === 'creative') {
      if (ref.id && !this.cursor && ref.id !== this.creativeSel) {
        // Choisir un objet : sa fiche s'affiche, et il est pris en main.
        this.creativeSel = ref.id;
        this.clickCreative(ref, e);
        this.remember(ref.id);
        this.build();
        return;
      }
      if (ref.id || this.cursor) {
        const had = !!this.cursor;
        this.clickCreative(ref, e);
        if (ref.id && !had) this.remember(ref.id);
      }
    }
    else if (ref.group === 'trash') {
      // Corbeille : détruit la pile tenue ; Maj+clic vide tout l'inventaire (barre et sac, pas l'armure).
      if (e.shiftKey) this.player.inventory.takeAll();
      this.cursor = null;
    }
    else if (ref.output) this.clickOutput(ref, e.shiftKey);
    else if (e.shiftKey) this.quickMove(ref);
    else {
      const holding = !!this.cursor;
      this.clickSlot(ref, e.button);
      // Clic droit maintenu avec une pile en main : on « peint » une unité dans chaque case survolée.
      if (e.button === 2 && holding) this.paint = new Set([Number(el.dataset.ref)]);
    }
    if (JSON.stringify(this.player.armor.slots) !== armorBefore) this.build();
    else this.render();
  }

  /** Clic droit glissé : pose une unité de la pile tenue dans chaque nouvelle case survolée. */
  paintOver(index, e) {
    if (!this.paint || !this.cursor) return;
    if (!(e.buttons & 2)) { this.paint = null; return; }
    if (this.paint.has(index)) return;
    const ref = this.refs[index];
    if (!ref || ref.output || ref.group === 'creative' || ref.group === 'trash') return;
    this.paint.add(index);
    const armorBefore = JSON.stringify(this.player.armor.slots);
    this.clickSlot(ref, 2);
    if (JSON.stringify(this.player.armor.slots) !== armorBefore) this.build();
    else this.render();
  }

  clickSlot(ref, button) {
    const s = ref.get();
    const c = this.cursor;
    if (button === 0) {
      if (!c) { if (s) { ref.set(null); this.cursor = s; } return; }
      if (!ref.accepts(c)) return;
      if (!s) { ref.set(c); this.cursor = null; return; }
      if (same(s, c)) {
        const n = Math.min(c.count, maxStack(s.id) - s.count);
        s.count += n; c.count -= n;
        ref.set(s);
        if (c.count <= 0) this.cursor = null;
        return;
      }
      ref.set(c); this.cursor = s; // échange
    } else if (button === 2) {
      if (this.bundleClick(ref, s, c)) return;
      if (!c) {
        if (!s) return;
        const half = Math.ceil(s.count / 2);
        this.cursor = { ...s, count: half };
        s.count -= half;
        ref.set(s.count > 0 ? s : null);
        return;
      }
      if (!ref.accepts(c)) return;
      if (!s) ref.set({ ...c, count: 1 });
      else if (same(s, c) && s.count < maxStack(s.id)) { s.count++; ref.set(s); }
      else return;
      c.count--;
      if (c.count <= 0) this.cursor = null;
    }
  }

  /** Clic droit avec un sac (src/gameplay/sacs.js). Retourne true si le geste concerne un sac. */
  bundleClick(ref, s, c) {
    const bump = (stack, kind, id) => {
      this.bumped = stack;
      events.emit(kind, { id });
    };
    if (c && isBundle(c.id)) {
      if (s && s !== c) {
        // Sac tenu sur une case pleine : l'objet de la case entre dans le sac.
        const n = insertInto(c, s);
        if (n) { ref.set(s.count > 0 ? s : null); bump(c, 'bundle:insert', s.id); }
        return true;
      }
      if (!s && c.contents?.length && ref.accepts(c.contents[0])) {
        const out = takeOut(c);
        ref.set(out);
        bump(c, 'bundle:remove', out.id);
        return true;
      }
      return !s;
    }
    if (s && isBundle(s.id)) {
      if (c) {
        // Objet tenu sur un sac : il y entre.
        const n = insertInto(s, c);
        if (n) { ref.set(s); if (c.count <= 0) this.cursor = null; bump(s, 'bundle:insert', c.id); }
        return true;
      }
      if (s.contents?.length) {
        this.cursor = takeOut(s);
        ref.set(s);
        bump(s, 'bundle:remove', this.cursor.id);
        return true;
      }
    }
    return false;
  }

  /** Sorties proposées par le poste ouvert (tailleur, meule, enclume, forge). */
  stationOptions() {
    return STATIONS[this.kind]?.options(this.craft) ?? [];
  }

  clickStation(ref, shift) {
    const o = this.stationOptions()[ref.index];
    if (!o) return;
    const p = this.player, s = o.stack;
    if (!shift && this.cursor && !(same(this.cursor, s) && this.cursor.count + s.count <= maxStack(s.id))) return;
    if (o.cost && !p.creative && !p.xp.spend(o.cost)) return;
    if (shift) { const left = p.inventory.add(s.id, s.count, s.damage ?? 0, s.ench, stackExtra(s)); if (left) this.throwStack({ ...s, count: left }); }
    else if (this.cursor) this.cursor.count += s.count;
    else this.cursor = { ...s };
    o.take(this.craft);
    if (o.xp) events.emit('furnace:take', { xp: o.xp });
    events.emit('station:use', { kind: this.kind, id: s.id, x: this.be?.x, y: this.be?.y, z: this.be?.z });
    // L'enclume s'abîme à l'usage (12 %), jusqu'à casser.
    if (this.kind.startsWith('enclume') && this.be && Math.random() < 0.12) {
      const next = ANVIL_WEAR[this.kind];
      const w = p.world, { x, y, z } = this.be;
      const cur = w.getBlock(x, y, z);
      if (next) w.setBlock(x, y, z, BLOCK_BY_KEY[next] + (cur - BLOCK_BY_KEY[this.kind]));
      else { w.setBlock(x, y, z, 0); this.close(); events.emit('anvil:break', { x, y, z, num: cur }); return; }
      this.kind = next;
    }
  }

  clickOutput(ref, shift) {
    if (ref.group === 'stationOut') { this.clickStation(ref, shift); return; }
    if (ref.group === 'furnaceOut') {
      const s = ref.get();
      if (!s) return;
      // L'expérience de la cuisson est rendue quand on vide la sortie.
      const xp = takeFurnaceXp(this.be);
      if (xp) events.emit('furnace:take', { xp });
      if (shift) {
        const left = this.player.inventory.add(s.id, s.count);
        ref.set(left ? { ...s, count: left } : null);
      } else if (!this.cursor) { this.cursor = s; ref.set(null); }
      else if (same(this.cursor, s) && this.cursor.count + s.count <= maxStack(s.id)) { this.cursor.count += s.count; ref.set(null); }
      return;
    }
    // Sortie de fabrication.
    const n = this.kind === 'etabli' ? 3 : 2;
    const recipe = () => findRecipe(this.craft.map((s) => s?.id ?? null), n, n);
    const consume = () => {
      for (let i = 0; i < this.craft.length; i++) {
        const s = this.craft[i];
        if (!s) continue;
        s.count--;
        if (s.count <= 0) this.craft[i] = null;
      }
    };
    let r = recipe();
    if (!r) return;
    const made = (stack, times = 1) => {
      events.emit('craft:make', { id: stack.id, count: stack.count, kind: this.kind, times });
      this.craftBurst();
    };
    if (shift && !keepContents(r, this.craft)?.contents) {
      // Fabriquer le maximum possible vers l'inventaire.
      const first = r;
      let times = 0;
      for (let guard = 0; r && guard < 64; guard++) {
        if (this.player.inventory.add(r.id, r.count) > 0) break;
        consume();
        times++;
        r = recipe();
      }
      if (times) made(first, times);
      return;
    }
    // Sac teint : il garde son contenu.
    // Boîte à clapet teinte : pareil.
    const carried = isBundle(r.id) ? this.craft.find((x) => x && isBundle(x.id) && x.contents?.length)?.contents
      : keepContents(r, this.craft)?.contents ?? null;
    if (carried) {
      if (this.cursor) return;
      this.cursor = { ...r, contents: structuredClone(carried) };
      consume();
      made(r);
      return;
    }
    if (!this.cursor) this.cursor = { ...r };
    else if (same(this.cursor, r) && this.cursor.count + r.count <= maxStack(r.id)) this.cursor.count += r.count;
    else return;
    consume();
    made(r);
  }

  /**
   * Objet fabriqué : la case du résultat bondit et lâche une gerbe de pixels carrés (copeaux et
   * étincelles dorées) ; l'établi, lui, frappera dans le monde à la fermeture (render/workbenchAnimations.js).
   */
  craftBurst() {
    const out = this.root.querySelector('.result .slot');
    if (!out) return;
    out.classList.remove('crafted');
    void out.offsetWidth; // rejouer l'animation à chaque fabrication
    out.classList.add('crafted');
    const box = out.getBoundingClientRect();
    const colors = ['#f3c35b', '#ffe9a8', '#b07a3e', '#8a5a2b', '#ffffff'];
    for (let i = 0; i < 14; i++) {
      const px = document.createElement('i');
      px.className = 'craft-pixel';
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, d = 26 + Math.random() * 34;
      px.style.left = `${box.left + box.width / 2}px`;
      px.style.top = `${box.top + box.height / 2}px`;
      px.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      px.style.setProperty('--dy', `${Math.sin(a) * d - 12}px`);
      px.style.setProperty('--s', `${3 + Math.floor(Math.random() * 3) * 2}px`);
      px.style.background = colors[i % colors.length];
      document.body.appendChild(px);
      setTimeout(() => px.remove(), 650);
    }
  }

  clickCreative(ref, e) {
    if (this.cursor) { this.cursor = null; return; } // poser une pile sur la palette la détruit
    const max = maxStack(ref.id);
    if (e.shiftKey) this.player.inventory.add(ref.id, max);
    else this.cursor = { id: ref.id, count: e.button === 2 ? 1 : max };
  }

  /** Maj+clic : transfert rapide vers l'autre zone. */
  quickMove(ref) {
    const s = ref.get();
    if (!s) return;
    const inv = this.player.inventory;
    let left = s.count;
    const armorIndex = ARMOR_SLOTS.findIndex((slot) => fitsSlot(s, slot));
    if (ref.group === 'inv' && armorIndex >= 0 && !this.player.armor.get(armorIndex) && (this.kind === 'inventaire' || this.kind === 'creatif')) {
      this.player.armor.set(armorIndex, s);
      left = 0;
    } else if (ref.group !== 'inv') {
      left = inv.add(s.id, s.count, s.damage ?? 0, s.ench);
    } else if (this.kind === 'coffre') {
      left = this.addToArray(this.be.slots, s);
    } else if (this.kind === 'alambic') {
      const slots = this.be.slots;
      const target = s.id === 'poudre_flambeur' && !(slots[3] && slots[4]) ? (slots[4] ? 3 : 4)
        : INGREDIENTS.has(s.id) ? 3 : getItem(s.id)?.kind === 'potion' ? 0 : -1;
      if (target === 0) {
        for (let i = 0; i < 3 && left > 0; i++) if (!slots[i]) { slots[i] = { ...s, count: 1 }; left--; }
      } else if (target >= 0) left = this.addToArray(slots, s, target, target + 1);
    } else if (this.kind === 'enchantement') {
      const i = s.id === 'lapis' || s.id === 'livre_enchante' ? 1 : 0;
      if (!this.craft[i] && (i === 1 || s.count === 1 || s.id === 'livre')) { this.craft[i] = s; left = 0; }
      else if (i === 1 && same(this.craft[1], s)) left = this.addToArray(this.craft, s, 1, 2);
    } else if (this.kind === 'fourneau') {
      const slots = this.be.slots;
      const target = fuelValue(s.id) > 0 && !(smeltResult(s.id) && !slots[0]) ? 1 : smeltResult(s.id) ? 0 : -1;
      if (target >= 0) left = this.addToArray(slots, s, target, target + 1);
    } else {
      // Barre d'action <-> inventaire principal.
      const [from, to] = ref.index < 9 ? [9, 36] : [0, 9];
      left = this.addToArray(inv.slots, s, from, to);
      inv.changed();
    }
    ref.set(left > 0 ? { ...s, count: left } : null);
  }

  addToArray(arr, stack, from = 0, to = arr.length) {
    let left = stack.count;
    const max = maxStack(stack.id);
    for (let i = from; i < to && left > 0; i++) {
      if (same(arr[i], stack) && arr[i].count < max) {
        const n = Math.min(left, max - arr[i].count);
        arr[i].count += n; left -= n;
      }
    }
    for (let i = from; i < to && left > 0; i++) {
      if (!arr[i]) { const n = Math.min(left, max); arr[i] = { ...stack, count: n }; left -= n; }
    }
    return left;
  }
}
