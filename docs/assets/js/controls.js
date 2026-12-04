// Custom controls of the studio site (docs/DESIGN.md, "Controls").
//
// No browser default control is shown: every <select> becomes a select only
// combobox with a listbox, every color input a swatch picker, and number
// inputs get stepper buttons. The select and color pickers are Voodoo.js
// islands (https://github.com/kwy404/Voodoo.js, pinned on jsDelivr and loaded
// only when the page has such a control). The native element stays in the
// page, hidden, as the source of truth: the custom part writes its value and
// fires the same input and change events, and follows it when a script sets
// it, so every tool that reads or writes the native control keeps working.
// Without JavaScript, or if the CDN cannot be reached, the restyled native
// controls remain.

const VOODOO = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.core.min.js';
const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
// Riso inks first, then neutrals and a few common brand hues.
const SWATCHES = ['#ff6a13', '#f2479b', '#2f4fd8', '#ffc21a', '#0d8f86', '#7c5cff', '#e5352b', '#16794a', '#1c1a22', '#45404f', '#8c8796', '#f1ebdf', '#ffffff', '#14112b', '#0ea5e9', '#a3e635'];

let uid = 0;
const nextId = (p) => `${p}-${++uid}`;
let voodoo = null;

function loadVoodoo() {
  if (voodoo) return voodoo;
  voodoo = new Promise((resolve, reject) => {
    if (window.V && window.V.start) return resolve(window.V);
    const s = document.createElement('script');
    s.src = VOODOO;
    s.crossOrigin = 'anonymous';
    s.charset = 'utf-8';
    for (const a of ['data-manual', 'data-no-observer', 'data-no-styles']) s.setAttribute(a, '');
    s.onload = () => (window.V && window.V.start ? resolve(window.V) : reject(new Error('Voodoo.js did not load')));
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return voodoo;
}

const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));

/** Calls fn whenever a script sets el[prop], keeping the native behavior. */
function watchProp(el, prop, fn) {
  const proto = Object.getPrototypeOf(el);
  const desc = Object.getOwnPropertyDescriptor(proto, prop) || Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
  if (!desc || !desc.set) return;
  Object.defineProperty(el, prop, {
    configurable: true,
    get() {
      return desc.get.call(this);
    },
    set(v) {
      desc.set.call(this, v);
      fn();
    },
  });
}

/** The visible name of a native control: its aria-label or the text of its label. */
function labelOf(native) {
  const aria = native.getAttribute('aria-label');
  if (aria) return { text: aria };
  const label = native.labels && native.labels[0];
  if (!label) return { text: native.name || '' };
  const span = label.querySelector(':scope > span') || label;
  if (!span.id) span.id = nextId('gf-label');
  return { id: span.id, text: span.textContent.trim() };
}

/**
 * Hides the native control and puts the island after it. When both sit in a <label>, a click on
 * the island must not activate the label (that would open or focus the hidden native control),
 * and a click on the label text focuses the island's button instead.
 */
function place(native, island) {
  native.classList.add('gf-native');
  native.setAttribute('tabindex', '-1');
  native.setAttribute('aria-hidden', 'true');
  native.insertAdjacentElement('afterend', island);
  const label = island.closest('label');
  if (!label || label.dataset.gfGuard) return;
  label.dataset.gfGuard = '1';
  label.addEventListener('click', (event) => {
    const inIsland = event.target.closest('.gf-select, .gf-color');
    if (inIsland) {
      // Keep the island's own handlers, stop only the label's default activation.
      if (!event.target.closest('input, button')) event.preventDefault();
      return;
    }
    if (event.target.closest('input, select, textarea, button, a')) return;
    const button = label.querySelector('.gf-select-btn, .gf-color-btn');
    if (button) {
      event.preventDefault();
      button.focus();
    }
  });
}

// Select: the select only combobox pattern of the WAI-ARIA practices.

function selectFactory(native) {
  const listId = nextId('gf-list');
  const label = labelOf(native);
  let typed = '';
  let typedAt = 0;
  return {
    opts: [],
    value: native.value,
    open: false,
    act: -1,
    up: false,
    disabled: native.disabled,
    listId,
    labelId: label.id || '',
    labelText: label.id ? '' : label.text,
    get current() {
      const o = this.opts.find((x) => x.value === this.value);
      return o ? o.text : '';
    },
    optId(i) {
      return `${listId}-${i}`;
    },
    sync() {
      this.opts = Array.from(native.options, (o) => ({ value: o.value, text: o.textContent.trim(), disabled: o.disabled }));
      this.value = native.value;
      this.disabled = native.disabled;
    },
    init(el) {
      this.root = el;
      this.sync();
      new MutationObserver(() => this.sync()).observe(native, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected', 'label'] });
      native.addEventListener('change', () => this.sync());
      watchProp(native, 'value', () => this.sync());
      watchProp(native, 'selectedIndex', () => this.sync());
      document.addEventListener('pointerdown', (e) => {
        if (this.open && !el.contains(e.target)) this.close(false);
      });
    },
    show() {
      if (this.disabled) return;
      this.sync();
      const r = this.root.getBoundingClientRect();
      this.up = window.innerHeight - r.bottom < 240 && r.top > window.innerHeight - r.bottom;
      this.act = Math.max(0, this.opts.findIndex((o) => o.value === this.value));
      this.open = true;
      requestAnimationFrame(() => this.reveal());
    },
    close(focus = true) {
      this.open = false;
      if (focus) this.root.querySelector('button').focus();
    },
    toggle() {
      if (this.open) this.close();
      else this.show();
    },
    reveal() {
      const li = this.root.querySelector(`#${this.optId(this.act)}`);
      if (li) li.scrollIntoView({ block: 'nearest' });
    },
    move(to) {
      const n = this.opts.length;
      if (!n) return;
      let i = Math.max(0, Math.min(n - 1, to));
      const step = to < this.act ? -1 : 1;
      while (this.opts[i] && this.opts[i].disabled && i + step >= 0 && i + step < n) i += step;
      if (this.opts[i] && !this.opts[i].disabled) this.act = i;
      requestAnimationFrame(() => this.reveal());
    },
    pick(i) {
      const o = this.opts[i];
      if (!o || o.disabled) return;
      const changed = native.value !== o.value;
      native.value = o.value;
      this.value = o.value;
      if (changed) {
        fire(native, 'input');
        fire(native, 'change');
      }
      this.close();
    },
    key(e) {
      const k = e.key;
      if (!this.open) {
        if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') {
          e.preventDefault();
          this.show();
        } else if (k === 'Home' || k === 'End') {
          e.preventDefault();
          this.show();
          this.move(k === 'Home' ? 0 : this.opts.length - 1);
        } else if (k.length === 1) this.typeahead(k);
        return;
      }
      if (k === 'ArrowDown') this.move(this.act + 1);
      else if (k === 'ArrowUp') this.move(this.act - 1);
      else if (k === 'Home') this.move(0);
      else if (k === 'End') this.move(this.opts.length - 1);
      else if (k === 'PageDown') this.move(this.act + 8);
      else if (k === 'PageUp') this.move(this.act - 8);
      else if (k === 'Enter' || k === ' ') this.pick(this.act);
      else if (k === 'Escape') this.close();
      else if (k === 'Tab') {
        this.pick(this.act);
        return;
      } else if (k.length === 1) return this.typeahead(k);
      else return;
      e.preventDefault();
    },
    typeahead(ch) {
      const now = Date.now();
      typed = now - typedAt > 600 ? ch.toLowerCase() : typed + ch.toLowerCase();
      typedAt = now;
      const start = this.open ? this.act : this.opts.findIndex((o) => o.value === this.value);
      const n = this.opts.length;
      for (let k = 1; k <= n; k++) {
        const i = (start + (typed.length > 1 ? 0 : k) + n) % n;
        if (this.opts[i].text.toLowerCase().startsWith(typed) && !this.opts[i].disabled) {
          if (this.open) this.move(i);
          else this.pick(i);
          return;
        }
      }
    },
  };
}

const SELECT_TEMPLATE = `
<button type="button" class="gf-select-btn" role="combobox" aria-haspopup="listbox"
  :aria-expanded="String(open)" :aria-controls="listId" :disabled="disabled"
  :aria-labelledby="labelId || null" :aria-label="labelText || null"
  :aria-activedescendant="open && act >= 0 ? optId(act) : null"
  @click="toggle()" @keydown="key($event)">
  <span>{ current }</span>${CHEVRON}
</button>
<ul class="gf-listbox" role="listbox" tabindex="-1" :id="listId" :class="{ up: up }" v-show="open"
  :aria-labelledby="labelId || null" :aria-label="labelText || null">
  <li v-for="(o, i) in opts" :key="i" role="option" :id="optId(i)"
    :aria-selected="String(o.value === value)" :aria-disabled="o.disabled ? 'true' : null"
    :class="{ active: i === act }" @pointermove="act = i" @pointerdown.prevent @click="pick(i)">{ o.text }</li>
</ul>`;

// Color: a swatch button that opens a picker with a saturation and value
// area, a hue strip (both sliders for the keyboard), ink swatches and a hex field.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hexToHsv(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const n = m ? parseInt(m[1], 16) : 0xff6a13;
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round((h * 60 + 360) % 360), s: max ? d / max : 0, v: max };
}
function hsvToHex({ h, s, v }) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return '#' + [f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function colorFactory(native) {
  const label = labelOf(native);
  const dialogId = nextId('gf-picker');
  return {
    hex: native.value || '#000000',
    h: 0,
    s: 0,
    v: 0,
    open: false,
    up: false,
    right: false,
    dialogId,
    swatches: SWATCHES,
    label: label.text,
    draft: native.value || '#000000',
    sync() {
      this.hex = (native.value || '#000000').toLowerCase();
      this.draft = this.hex;
      Object.assign(this, hexToHsv(this.hex));
    },
    init(el) {
      this.root = el;
      this.sync();
      native.addEventListener('input', () => this.sync());
      native.addEventListener('change', () => this.sync());
      watchProp(native, 'value', () => this.sync());
      document.addEventListener('pointerdown', (e) => {
        if (this.open && !el.contains(e.target)) this.close(false);
      });
    },
    set(hex, commit) {
      hex = hex.toLowerCase();
      const changed = hex !== native.value.toLowerCase();
      native.value = hex;
      this.hex = hex;
      this.draft = hex;
      if (changed) fire(native, 'input');
      if (commit && (changed || this.dirty)) fire(native, 'change');
      this.dirty = !commit && (this.dirty || changed);
    },
    fromHsv(commit) {
      this.set(hsvToHex({ h: this.h, s: this.s, v: this.v }), commit);
    },
    toggle() {
      if (this.open) return this.close();
      const r = this.root.getBoundingClientRect();
      this.up = window.innerHeight - r.bottom < 330 && r.top > 330;
      this.right = r.left + 260 > window.innerWidth;
      this.open = true;
      requestAnimationFrame(() => this.root.querySelector('.gf-sv').focus());
    },
    close(focus = true) {
      if (!this.open) return;
      this.open = false;
      if (this.dirty) {
        this.dirty = false;
        fire(native, 'change');
      }
      if (focus) this.root.querySelector('.gf-color-btn').focus();
    },
    drag(e, kind) {
      const box = e.currentTarget;
      const apply = (ev) => {
        const r = box.getBoundingClientRect();
        const x = clamp((ev.clientX - r.left) / r.width, 0, 1);
        if (kind === 'hue') this.h = Math.round(x * 360) % 360;
        else {
          this.s = x;
          this.v = 1 - clamp((ev.clientY - r.top) / r.height, 0, 1);
        }
        this.fromHsv(false);
      };
      box.setPointerCapture(e.pointerId);
      apply(e);
      const up = () => {
        box.removeEventListener('pointermove', apply);
        box.removeEventListener('pointerup', up);
        this.dirty = false;
        fire(native, 'change');
      };
      box.addEventListener('pointermove', apply);
      box.addEventListener('pointerup', up);
    },
    keySv(e) {
      const step = e.shiftKey ? 0.1 : 0.02;
      const k = e.key;
      if (k === 'ArrowLeft') this.s = clamp(this.s - step, 0, 1);
      else if (k === 'ArrowRight') this.s = clamp(this.s + step, 0, 1);
      else if (k === 'ArrowUp') this.v = clamp(this.v + step, 0, 1);
      else if (k === 'ArrowDown') this.v = clamp(this.v - step, 0, 1);
      else return this.keyCommon(e);
      e.preventDefault();
      this.fromHsv(false);
    },
    keyHue(e) {
      const step = e.shiftKey ? 15 : 3;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowDown') this.h = (this.h - step + 360) % 360;
      else if (k === 'ArrowRight' || k === 'ArrowUp') this.h = (this.h + step) % 360;
      else if (k === 'Home') this.h = 0;
      else if (k === 'End') this.h = 359;
      else return this.keyCommon(e);
      e.preventDefault();
      this.fromHsv(false);
    },
    keyCommon(e) {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        this.close();
      }
    },
    typed(value) {
      this.draft = value;
      const v = value.trim().replace(/^#?/, '#');
      const full = /^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v;
      if (/^#[0-9a-f]{6}$/i.test(full)) {
        Object.assign(this, hexToHsv(full));
        this.set(full, false);
      }
    },
    swatch(c) {
      Object.assign(this, hexToHsv(c));
      this.set(c, true);
    },
  };
}

const COLOR_TEMPLATE = `
<button type="button" class="gf-color-btn" aria-haspopup="dialog" :aria-expanded="String(open)" :aria-controls="dialogId"
  :aria-label="label + ': ' + hex" @click="toggle()" @keydown.esc="close()">
  <i :style="{ '--c': hex }"></i><span translate="no">{ hex }</span>
</button>
<div class="gf-picker" role="dialog" :id="dialogId" :aria-label="label" :class="{ up: up, right: right }" v-show="open" @keydown.esc.stop="close()">
  <div class="gf-sv" tabindex="0" role="slider" :aria-label="label" aria-valuemin="0" aria-valuemax="100"
    :aria-valuenow="Math.round(s * 100)" :aria-valuetext="hex" :style="{ '--h': h }"
    @pointerdown.prevent="drag($event, 'sv')" @keydown="keySv($event)">
    <span class="gf-knob" :style="{ left: (s * 100) + '%', top: ((1 - v) * 100) + '%', background: hex }"></span>
  </div>
  <div class="gf-hue" tabindex="0" role="slider" aria-label="Hue" aria-valuemin="0" aria-valuemax="359" :aria-valuenow="h"
    @pointerdown.prevent="drag($event, 'hue')" @keydown="keyHue($event)">
    <span class="gf-knob" :style="{ left: (h / 3.6) + '%', background: 'hsl(' + h + ' 100% 50%)' }"></span>
  </div>
  <div class="gf-swatches">
    <button v-for="c in swatches" :key="c" type="button" :style="{ '--c': c }" :aria-label="c" :aria-pressed="String(c === hex)" @click="swatch(c)" @keydown="keyCommon($event)"></button>
  </div>
  <label class="gf-hex"><span>HEX</span><input class="input" spellcheck="false" autocomplete="off" maxlength="7" translate="no" :value="draft" @input="typed($event.target.value)" @keydown="keyCommon($event)"></label>
</div>`;

// Number: stepper buttons around the field (the field keeps the arrow keys).

function stepper(native) {
  if (native.closest('.gf-step')) return;
  const wrap = document.createElement('span');
  wrap.className = 'gf-step';
  const make = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true');
    b.textContent = dir > 0 ? '+' : '-';
    b.addEventListener('click', () => {
      if (native.disabled || native.readOnly) return;
      if (native.value === '') native.value = native.min || '0';
      else if (dir > 0) native.stepUp();
      else native.stepDown();
      fire(native, 'input');
      fire(native, 'change');
      native.focus();
    });
    return b;
  };
  native.replaceWith(wrap);
  wrap.append(make(-1), native, make(1));
}

async function mount(native, factory, template, cls) {
  const V = await loadVoodoo();
  const island = document.createElement('div');
  island.className = cls;
  const name = `gf${++uid}`;
  V.config.globals[name] = () => factory(native);
  island.setAttribute('v-data', `${name}()`);
  island.setAttribute('v-init', 'init($el)');
  island.innerHTML = template;
  place(native, island);
  V.start(island);
  native.dataset.gfEnhanced = '1';
}

/** Upgrades every native control under root (the whole page by default). */
export function setupControls(root = document) {
  for (const n of root.querySelectorAll('input[type="number"]')) stepper(n);
  const selects = [...root.querySelectorAll('select:not([multiple]):not([data-gf-enhanced])')];
  const colors = [...root.querySelectorAll('input[type="color"]:not([data-gf-enhanced])')];
  if (!selects.length && !colors.length) return Promise.resolve();
  const jobs = [
    ...selects.map((s) => mount(s, selectFactory, SELECT_TEMPLATE, 'gf-select')),
    ...colors.map((c) => mount(c, colorFactory, COLOR_TEMPLATE, 'gf-color')),
  ];
  return Promise.all(jobs).catch(() => {
    // Offline or blocked CDN: the restyled native controls stay.
  });
}
