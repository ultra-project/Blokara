// Écrans d'inventaire et de conteneurs (cahier des charges §7.6, §11.2) :
// inventaire (grille 2×2), établi (3×3), fourneau, coffre, onglet Créatif.
// Actions : clic (prendre/poser/échanger/fusionner), clic droit (moitié / un seul),
// Maj+clic (transfert rapide), clic hors du panneau (jeter la pile tenue).
import { ITEMS, getItem, maxStack, maxDurability } from '../items/items.js';
import { iconURL } from '../items/icons.js';
import { findRecipe, fuelValue, smeltResult, SMELT_SECONDS } from '../gameplay/crafting.js';
import { t } from '../i18n.js';

export function itemName(id) {
  const it = getItem(id);
  if (!it) return id;
  return t(it.kind === 'block' ? `block.${id}` : `item.${id}`);
}

const same = (a, b) => a && b && a.id === b.id && !a.damage && !b.damage;

/** Contenu HTML d'une case (icône, quantité, barre d'usure). */
export function slotInner(stack) {
  if (!stack) return '';
  let html = `<img src="${iconURL(stack.id)}" draggable="false" alt="">`;
  if (stack.count > 1) html += `<span class="count">${stack.count}</span>`;
  const max = maxDurability(stack.id);
  if (max && stack.damage) {
    const f = Math.max(0, 1 - stack.damage / max);
    html += `<span class="dura"><span style="width:${Math.round(f * 100)}%;background:hsl(${Math.round(f * 120)},80%,45%)"></span></span>`;
  }
  return html;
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
    this.root.className = 'hidden';
    document.body.appendChild(this.root);
    this.cursorEl = document.createElement('div');
    this.cursorEl.id = 'cursor-stack';
    document.body.appendChild(this.cursorEl);
    this.onClose = () => {};

    this.root.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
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
    this.be = be;
    this.craft = new Array(kind === 'etabli' ? 9 : kind === 'inventaire' ? 4 : 0).fill(null);
    this.build();
    this.root.classList.remove('hidden');
    document.exitPointerLock();
  }

  close() {
    if (!this.isOpen) return;
    // Les objets de la grille de fabrication et la pile tenue reviennent dans l'inventaire.
    for (const s of [...this.craft, this.cursor]) {
      if (!s) continue;
      const left = this.player.inventory.add(s.id, s.count, s.damage ?? 0);
      if (left > 0) this.throwStack({ ...s, count: left });
    }
    this.craft = [];
    this.cursor = null;
    this.kind = null;
    this.be = null;
    this.root.classList.add('hidden');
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

  arrayRef(group, arr, i, accepts = () => true) {
    return { group, index: i, get: () => arr[i], set: (s) => { arr[i] = s && s.count > 0 ? s : null; }, accepts };
  }

  build() {
    const k = this.kind;
    const titles = { inventaire: 'Inventaire', etabli: 'Établi', fourneau: 'Fourneau', coffre: 'Coffre' };
    this.refs = [];
    const add = (ref) => { this.refs.push(ref); return this.refs.length - 1; };
    const slot = (ref, cls = '') => `<div class="slot ${cls}" data-ref="${add(ref)}"></div>`;
    const grid = (refs, cols) => `<div class="grid" style="grid-template-columns:repeat(${cols},40px)">${refs.join('')}</div>`;

    let top = '';
    if (k === 'inventaire' || k === 'etabli') {
      const n = k === 'etabli' ? 3 : 2;
      const cells = this.craft.map((_, i) => slot(this.arrayRef('craft', this.craft, i)));
      const out = slot({ group: 'craftOut', output: true, get: () => findRecipe(this.craft.map((s) => s?.id ?? null), n, n), set: () => {}, accepts: () => false }, 'output');
      top = `<div class="craft">${grid(cells, n)}<div class="arrow">➜</div>${out}</div>`;
    } else if (k === 'fourneau') {
      const s = this.be.slots;
      const input = slot(this.arrayRef('furnace', s, 0));
      const fuel = slot(this.arrayRef('furnace', s, 1, (st) => fuelValue(st.id) > 0));
      const out = slot({ ...this.arrayRef('furnaceOut', s, 2), output: true, accepts: () => false }, 'output');
      top = `<div class="furnace"><div class="col">${input}<div class="flame"><span></span></div>${fuel}</div>
        <div class="progress"><span></span></div>${out}</div>`;
    } else if (k === 'coffre') {
      top = grid(this.be.slots.map((_, i) => slot(this.arrayRef('chest', this.be.slots, i))), 9);
    }

    const main = grid(Array.from({ length: 27 }, (_, i) => slot(this.invRef(9 + i))), 9);
    const hot = grid(Array.from({ length: 9 }, (_, i) => slot(this.invRef(i))), 9);

    let creative = '';
    if (k === 'inventaire' && this.player.creative) {
      const keys = Object.keys(ITEMS);
      creative = `<div class="creative"><h3>Créatif — tous les objets (clic : une pile, Maj+clic : dans l'inventaire, poser une pile ici la détruit)</h3>
        ${grid(keys.map((id) => slot({ group: 'creative', id, get: () => ({ id, count: 1 }), set: () => {}, accepts: () => false })), 9)}</div>`;
    }

    this.root.innerHTML = `<div class="panel inv-panel">
      <h2>${titles[k]}</h2>${top}${creative}<h3>Inventaire</h3>${main}<div class="gap"></div>${hot}</div>`;
    this.render();
  }

  render() {
    for (const el of this.root.querySelectorAll('[data-ref]')) {
      const ref = this.refs[Number(el.dataset.ref)];
      const s = ref.get();
      el.innerHTML = slotInner(s);
      el.title = s ? itemName(s.id) : '';
    }
    if (this.kind === 'fourneau') this.renderFurnace();
    this.renderCursor();
  }

  renderFurnace() {
    const f = this.be;
    const flame = this.root.querySelector('.flame span');
    const prog = this.root.querySelector('.progress span');
    if (flame) flame.style.height = `${f.burnMax ? Math.round((f.burn / f.burnMax) * 100) : 0}%`;
    if (prog) prog.style.width = `${Math.round((f.cook / SMELT_SECONDS) * 100)}%`;
  }

  renderCursor() {
    this.cursorEl.innerHTML = slotInner(this.cursor);
    this.cursorEl.style.display = this.cursor ? 'block' : 'none';
  }

  /** Appelé chaque image : rafraîchit le fourneau (cuisson en cours). */
  update() {
    if (this.kind !== 'fourneau') return;
    this.renderFurnace();
    const sig = JSON.stringify(this.be.slots);
    if (sig !== this.lastSig) { this.lastSig = sig; this.render(); }
  }

  // --- Interactions ----------------------------------------------------------

  onMouseDown(e) {
    e.preventDefault();
    const el = e.target.closest('[data-ref]');
    if (!el) {
      // Clic hors du panneau : on jette la pile tenue.
      if (!e.target.closest('.panel') && this.cursor) {
        this.throwStack(this.cursor);
        this.cursor = null;
        this.render();
      }
      return;
    }
    const ref = this.refs[Number(el.dataset.ref)];
    if (ref.group === 'creative') this.clickCreative(ref, e);
    else if (ref.output) this.clickOutput(ref, e.shiftKey);
    else if (e.shiftKey) this.quickMove(ref);
    else this.clickSlot(ref, e.button);
    this.render();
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

  clickOutput(ref, shift) {
    if (ref.group === 'furnaceOut') {
      const s = ref.get();
      if (!s) return;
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
    if (shift) {
      // Fabriquer le maximum possible vers l'inventaire.
      for (let guard = 0; r && guard < 64; guard++) {
        if (this.player.inventory.add(r.id, r.count) > 0) break;
        consume();
        r = recipe();
      }
      return;
    }
    if (!this.cursor) this.cursor = { ...r };
    else if (same(this.cursor, r) && this.cursor.count + r.count <= maxStack(r.id)) this.cursor.count += r.count;
    else return;
    consume();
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
    if (ref.group !== 'inv') {
      left = inv.add(s.id, s.count, s.damage ?? 0);
    } else if (this.kind === 'coffre') {
      left = this.addToArray(this.be.slots, s);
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
