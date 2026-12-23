// Minimal zero-dependency DOM/event harness tailored for exercising view/app.js
// behaviorally in node:test without external packages or filesystem writes.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = join(__dirname, '..', '..');

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };

function decodeHtml(str) {
  return String(str ?? '').replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, ent) => {
    if (ent[0] === '#') {
      const code = ent[1] === 'x' || ent[1] === 'X' ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return NAMED_ENTITIES[ent] ?? m;
  });
}

function escapeHtmlAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function attrToDatasetKey(attr) {
  return attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function datasetKeyToAttr(key) {
  return `data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

class MiniEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.bubbles = Boolean(init.bubbles);
    this.cancelable = Boolean(init.cancelable);
    this.defaultPrevented = false;
    this.propagationStopped = false;
    this.target = null;
    this.currentTarget = null;
  }
  preventDefault() {
    if (this.cancelable) this.defaultPrevented = true;
  }
  stopPropagation() {
    this.propagationStopped = true;
  }
}

class MiniKeyboardEvent extends MiniEvent {
  constructor(type, init = {}) {
    super(type, init);
    this.key = init.key || '';
    this.code = init.code || '';
    this.metaKey = Boolean(init.metaKey);
    this.ctrlKey = Boolean(init.ctrlKey);
    this.shiftKey = Boolean(init.shiftKey);
    this.altKey = Boolean(init.altKey);
    this.isComposing = Boolean(init.isComposing);
    this.keyCode = init.keyCode || 0;
  }
}

class MiniEventTarget {
  constructor() {
    this._listeners = new Map();
  }
  addEventListener(type, fn) {
    if (typeof fn !== 'function') return;
    let list = this._listeners.get(type);
    if (!list) {
      list = [];
      this._listeners.set(type, list);
    }
    if (!list.includes(fn)) list.push(fn);
  }
  removeEventListener(type, fn) {
    const list = this._listeners.get(type);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx >= 0) list.splice(idx, 1);
  }
  _invokeListeners(event) {
    const list = this._listeners.get(event.type);
    if (!list) return;
    for (const fn of [...list]) {
      fn.call(this, event);
    }
  }
}

class MiniClassList {
  constructor(el) {
    this._el = el;
  }
  _list() {
    const raw = this._el._attrs.get('class') || '';
    return raw.split(/\s+/).filter(Boolean);
  }
  _write(arr) {
    const unique = [...new Set(arr)];
    if (unique.length === 0) this._el._attrs.delete('class');
    else this._el._attrs.set('class', unique.join(' '));
  }
  contains(cls) {
    return this._list().includes(cls);
  }
  add(...tokens) {
    this._write([...this._list(), ...tokens.filter(Boolean)]);
  }
  remove(...tokens) {
    const rm = new Set(tokens);
    this._write(this._list().filter((c) => !rm.has(c)));
  }
  toggle(cls, force) {
    const has = this.contains(cls);
    const next = force === undefined ? !has : Boolean(force);
    if (next && !has) this.add(cls);
    else if (!next && has) this.remove(cls);
    return next;
  }
}

class MiniNode extends MiniEventTarget {
  constructor(ownerDocument) {
    super();
    this.ownerDocument = ownerDocument;
    this.parentNode = null;
    this.childNodes = [];
  }
  get parentElement() {
    return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
  }
  appendChild(child) {
    if (!child) return child;
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) {
      const removed = this.childNodes.splice(idx, 1)[0];
      removed.parentNode = null;
      this.ownerDocument?._notifyDetached(removed);
    }
    return child;
  }
  remove() {
    if (this.parentNode) this.parentNode.removeChild(this);
  }
  replaceWith(nextNode) {
    const parent = this.parentNode;
    if (!parent) return;
    const idx = parent.childNodes.indexOf(this);
    if (idx < 0) return;
    if (nextNode.parentNode) nextNode.parentNode.removeChild(nextNode);
    nextNode.parentNode = parent;
    parent.childNodes[idx] = nextNode;
    this.parentNode = null;
    this.ownerDocument?._notifyDetached(this);
  }
  contains(node) {
    let cur = node;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }
  get firstElementChild() {
    return this.childNodes.find((c) => c.nodeType === 1) || null;
  }
  get children() {
    return this.childNodes.filter((c) => c.nodeType === 1);
  }
  get textContent() {
    return this.childNodes.map((c) => c.textContent).join('');
  }
  set textContent(val) {
    const old = [...this.childNodes];
    this.childNodes = [];
    for (const c of old) {
      c.parentNode = null;
      this.ownerDocument?._notifyDetached(c);
    }
    if (val !== null && val !== undefined && String(val) !== '') {
      this.appendChild(new MiniText(this.ownerDocument, String(val)));
    }
  }
}

class MiniText extends MiniNode {
  constructor(ownerDocument, data) {
    super(ownerDocument);
    this.nodeType = 3;
    this._data = String(data ?? '');
  }
  get textContent() {
    return this._data;
  }
  set textContent(val) {
    this._data = String(val ?? '');
  }
}

function splitTopLevel(str, sep) {
  const out = [];
  let depthParen = 0;
  let depthBrack = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBrack++;
    else if (ch === ']') depthBrack--;
    else if (ch === sep && depthParen === 0 && depthBrack === 0) {
      out.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = str.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function parseCombinatorParts(selector) {
  const tokens = [];
  let i = 0;
  const n = selector.length;
  const readSimple = () => {
    let start = i;
    let dp = 0;
    let db = 0;
    let quote = '';
    while (i < n) {
      const ch = selector[i];
      if (quote) {
        if (ch === '\\') i++;
        else if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '(') dp++;
      else if (ch === ')') dp--;
      else if (ch === '[') db++;
      else if (ch === ']') db--;
      else if (dp === 0 && db === 0 && (ch === ' ' || ch === '\t' || ch === '\n' || ch === '>')) break;
      i++;
    }
    return selector.slice(start, i).trim();
  };
  while (i < n) {
    while (i < n && /\s/.test(selector[i])) i++;
    if (i >= n) break;
    let comb = ' ';
    if (selector[i] === '>') {
      comb = '>';
      i++;
      while (i < n && /\s/.test(selector[i])) i++;
    } else if (tokens.length === 0) {
      comb = '';
    }
    const simple = readSimple();
    if (simple) tokens.push({ comb, simple });
  }
  return tokens;
}

function matchesSimple(el, simple) {
  if (!el || el.nodeType !== 1) return false;
  let i = 0;
  const n = simple.length;
  while (i < n) {
    const ch = simple[i];
    if (ch === '*') {
      i++;
    } else if (ch === '#') {
      i++;
      const s = i;
      while (i < n && /[a-zA-Z0-9_-]/.test(simple[i])) i++;
      if (el.id !== simple.slice(s, i)) return false;
    } else if (ch === '.') {
      i++;
      const s = i;
      while (i < n && /[a-zA-Z0-9_-]/.test(simple[i])) i++;
      if (!el.classList.contains(simple.slice(s, i))) return false;
    } else if (ch === '[') {
      i++;
      const s = i;
      let quote = '';
      while (i < n) {
        const c = simple[i];
        if (quote) {
          if (c === '\\') i++;
          else if (c === quote) quote = '';
        } else if (c === '"' || c === "'") quote = c;
        else if (c === ']') break;
        i++;
      }
      const expr = simple.slice(s, i).trim();
      i++; // skip ']'
      const eq = expr.indexOf('=');
      if (eq < 0) {
        if (!el.hasAttribute(expr)) return false;
      } else {
        const attr = expr.slice(0, eq).trim();
        let val = expr.slice(eq + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (el.getAttribute(attr) !== val) return false;
      }
    } else if (ch === ':') {
      i++;
      const s = i;
      while (i < n && /[a-zA-Z-]/.test(simple[i])) i++;
      const pseudo = simple.slice(s, i);
      if (pseudo === 'not' && simple[i] === '(') {
        i++;
        let depth = 1;
        const innerStart = i;
        while (i < n && depth > 0) {
          if (simple[i] === '(') depth++;
          else if (simple[i] === ')') depth--;
          i++;
        }
        const inner = simple.slice(innerStart, i - 1);
        if (matchesSelector(el, inner)) return false;
      } else if (pseudo === 'disabled') {
        if (!el.disabled) return false;
      } else {
        return false;
      }
    } else {
      const s = i;
      while (i < n && /[a-zA-Z0-9_-]/.test(simple[i])) i++;
      if (el.tagName.toLowerCase() !== simple.slice(s, i).toLowerCase()) return false;
    }
  }
  return true;
}

function matchesSelector(el, selector) {
  if (!el || el.nodeType !== 1 || !selector) return false;
  for (const branch of splitTopLevel(selector, ',')) {
    const parts = parseCombinatorParts(branch);
    if (parts.length === 0) continue;
    const matchFrom = (node, idx) => {
      if (!matchesSimple(node, parts[idx].simple)) return false;
      if (idx === 0) return true;
      const comb = parts[idx].comb;
      if (comb === '>') return matchFrom(node.parentElement, idx - 1);
      let anc = node.parentElement;
      while (anc) {
        if (matchFrom(anc, idx - 1)) return true;
        anc = anc.parentElement;
      }
      return false;
    };
    if (matchFrom(el, parts.length - 1)) return true;
  }
  return false;
}

function parseHtml(doc, html) {
  const root = [];
  const stack = [{ childNodes: root, tagName: '#root' }];
  const s = String(html ?? '');
  let i = 0;
  const n = s.length;

  const appendNode = (parent, node) => {
    if (parent.tagName === '#root') {
      root.push(node);
    } else {
      node.parentNode = parent;
      parent.childNodes.push(node);
    }
  };

  while (i < n) {
    const lt = s.indexOf('<', i);
    if (lt < 0) {
      const text = decodeHtml(s.slice(i));
      if (text) appendNode(stack[stack.length - 1], new MiniText(doc, text));
      break;
    }
    if (lt > i) {
      const text = decodeHtml(s.slice(i, lt));
      if (text) appendNode(stack[stack.length - 1], new MiniText(doc, text));
    }
    if (s.startsWith('<!--', lt)) {
      const end = s.indexOf('-->', lt + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (s.startsWith('<!', lt)) {
      const end = s.indexOf('>', lt + 2);
      i = end < 0 ? n : end + 1;
      continue;
    }
    if (s[lt + 1] === '/') {
      const end = s.indexOf('>', lt + 2);
      const closeTag = (end < 0 ? s.slice(lt + 2) : s.slice(lt + 2, end)).trim().toLowerCase();
      for (let k = stack.length - 1; k >= 1; k--) {
        if (stack[k].tagName.toLowerCase() === closeTag) {
          stack.length = k;
          break;
        }
      }
      i = end < 0 ? n : end + 1;
      continue;
    }
    // Opening tag
    let j = lt + 1;
    while (j < n && /[a-zA-Z0-9:-]/.test(s[j])) j++;
    const tag = s.slice(lt + 1, j).toLowerCase();
    if (!tag) {
      i = lt + 1;
      continue;
    }
    const el = doc.createElement(tag);
    let selfClosing = false;
    while (j < n) {
      while (j < n && /\s/.test(s[j])) j++;
      if (s[j] === '>' || j >= n) break;
      if (s[j] === '/' && s[j + 1] === '>') {
        selfClosing = true;
        j++;
        break;
      }
      const aStart = j;
      while (j < n && !/[\s=/>]/.test(s[j])) j++;
      const attrName = s.slice(aStart, j).toLowerCase();
      if (!attrName) {
        j++;
        continue;
      }
      while (j < n && /\s/.test(s[j])) j++;
      let attrVal = '';
      if (s[j] === '=') {
        j++;
        while (j < n && /\s/.test(s[j])) j++;
        if (s[j] === '"' || s[j] === "'") {
          const q = s[j++];
          const vStart = j;
          while (j < n && s[j] !== q) j++;
          attrVal = decodeHtml(s.slice(vStart, j));
          if (s[j] === q) j++;
        } else {
          const vStart = j;
          while (j < n && !/[\s>]/.test(s[j])) j++;
          attrVal = decodeHtml(s.slice(vStart, j));
        }
      }
      el.setAttribute(attrName, attrVal);
    }
    if (s[j] === '>') j++;
    i = j;

    // Raw text content for textarea/script/style
    if (tag === 'textarea' || tag === 'script' || tag === 'style') {
      const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
      const rest = s.slice(i);
      const m = closeRe.exec(rest);
      const raw = m ? rest.slice(0, m.index) : rest;
      if (raw) {
        const txt = tag === 'textarea' ? decodeHtml(raw) : raw;
        el.appendChild(new MiniText(doc, txt));
      }
      el._initDefaultValue();
      appendNode(stack[stack.length - 1], el);
      i = m ? i + m.index + m[0].length : n;
      continue;
    }

    appendNode(stack[stack.length - 1], el);
    if (!selfClosing && !VOID_TAGS.has(tag)) {
      stack.push(el);
    }
  }

  // Finalize select default values after options are parsed.
  const initSelects = (node) => {
    if (node.nodeType === 1) {
      if (node.tagName === 'SELECT') node._initDefaultValue();
      for (const c of node.childNodes) initSelects(c);
    }
  };
  for (const r of root) initSelects(r);
  return root;
}

class MiniElement extends MiniNode {
  constructor(ownerDocument, tagName) {
    super(ownerDocument);
    this.nodeType = 1;
    this.tagName = tagName.toUpperCase();
    this._attrs = new Map();
    this.style = {};
    this.classList = new MiniClassList(this);
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.selectionStart = 0;
    this.selectionEnd = 0;
    this._valueSet = false;
    this._value = '';
    const el = this;
    this.dataset = new Proxy({}, {
      get(_, prop) {
        if (typeof prop !== 'string') return undefined;
        return el._attrs.get(datasetKeyToAttr(prop));
      },
      set(_, prop, val) {
        if (typeof prop !== 'string') return true;
        el._attrs.set(datasetKeyToAttr(prop), String(val));
        return true;
      },
      deleteProperty(_, prop) {
        if (typeof prop !== 'string') return true;
        el._attrs.delete(datasetKeyToAttr(prop));
        return true;
      },
    });
  }
  get id() {
    return this._attrs.get('id') || '';
  }
  set id(v) {
    this.setAttribute('id', v);
  }
  get className() {
    return this._attrs.get('class') || '';
  }
  set className(v) {
    this.setAttribute('class', v);
  }
  get lang() {
    return this._attrs.get('lang') || '';
  }
  set lang(v) {
    this.setAttribute('lang', v);
  }
  get placeholder() {
    return this._attrs.get('placeholder') || '';
  }
  set placeholder(v) {
    this.setAttribute('placeholder', v);
  }
  get name() {
    return this._attrs.get('name') || '';
  }
  get disabled() {
    return this._attrs.has('disabled');
  }
  set disabled(v) {
    if (v) this._attrs.set('disabled', '');
    else this._attrs.delete('disabled');
  }
  get readOnly() {
    return this._attrs.has('readonly');
  }
  set readOnly(v) {
    if (v) this._attrs.set('readonly', '');
    else this._attrs.delete('readonly');
  }
  get hidden() {
    return this._attrs.has('hidden');
  }
  set hidden(v) {
    if (v) this._attrs.set('hidden', '');
    else this._attrs.delete('hidden');
  }
  get inert() {
    return this._attrs.has('inert');
  }
  set inert(v) {
    if (v) this._attrs.set('inert', '');
    else this._attrs.delete('inert');
  }
  getAttribute(name) {
    const k = String(name).toLowerCase();
    return this._attrs.has(k) ? this._attrs.get(k) : null;
  }
  hasAttribute(name) {
    return this._attrs.has(String(name).toLowerCase());
  }
  setAttribute(name, val) {
    const k = String(name).toLowerCase();
    this._attrs.set(k, String(val ?? ''));
    if (k === 'value' && !this._valueSet && this.tagName === 'INPUT') {
      this._value = String(val ?? '');
    }
  }
  removeAttribute(name) {
    this._attrs.delete(String(name).toLowerCase());
  }
  _initDefaultValue() {
    if (this._valueSet) return;
    if (this.tagName === 'TEXTAREA') {
      this._value = this.textContent;
    } else if (this.tagName === 'INPUT') {
      this._value = this._attrs.get('value') || '';
    } else if (this.tagName === 'SELECT') {
      const opts = this.querySelectorAll('option');
      const sel = opts.find((o) => o.hasAttribute('selected')) || opts[0];
      this._value = sel ? (sel.getAttribute('value') ?? sel.textContent) : '';
    }
  }
  get value() {
    if (this.tagName === 'INPUT' || this.tagName === 'TEXTAREA' || this.tagName === 'SELECT') {
      if (!this._valueSet) this._initDefaultValue();
      return this._value;
    }
    return this._attrs.get('value') || '';
  }
  set value(v) {
    this._valueSet = true;
    this._value = String(v ?? '');
    if (this.tagName === 'TEXTAREA' || this.tagName === 'INPUT') {
      this.selectionStart = this._value.length;
      this.selectionEnd = this._value.length;
    }
  }
  setSelectionRange(start, end) {
    this.selectionStart = start;
    this.selectionEnd = end;
  }
  focus() {
    if (this.ownerDocument && !this.disabled && !this.closest('[inert]')) {
      const prev = this.ownerDocument._activeElement;
      this.ownerDocument._activeElement = this;
      if (prev !== this) {
        this.dispatchEvent(new MiniEvent('focusin', { bubbles: true }));
      }
    }
  }
  blur() {
    if (this.ownerDocument?._activeElement === this) {
      this.ownerDocument._activeElement = this.ownerDocument.body;
    }
  }
  scrollIntoView() {}
  select() {}
  click() {
    if (this.disabled) return;
    this.dispatchEvent(new MiniEvent('click', { bubbles: true, cancelable: true }));
  }
  dispatchEvent(event) {
    return this.ownerDocument?._dispatch(this, event) ?? true;
  }
  closest(selector) {
    let cur = this;
    while (cur && cur.nodeType === 1) {
      if (matchesSelector(cur, selector)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  querySelectorAll(selector) {
    const out = [];
    const walk = (node) => {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (matchesSelector(child, selector)) out.push(child);
          walk(child);
        }
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
  get innerHTML() {
    return this.childNodes
      .map((c) => {
        if (c.nodeType === 3) return c.textContent;
        const attrs = [...c._attrs.entries()].map(([k, v]) => ` ${k}="${escapeHtmlAttr(v)}"`).join('');
        const tag = c.tagName.toLowerCase();
        if (VOID_TAGS.has(tag)) return `<${tag}${attrs}>`;
        return `<${tag}${attrs}>${c.innerHTML}</${tag}>`;
      })
      .join('');
  }
  set innerHTML(html) {
    const old = [...this.childNodes];
    this.childNodes = [];
    for (const c of old) {
      c.parentNode = null;
      this.ownerDocument?._notifyDetached(c);
    }
    const parsed = parseHtml(this.ownerDocument, html);
    for (const node of parsed) {
      this.appendChild(node);
    }
  }
}

class MiniHTMLElement extends MiniElement {}
class MiniHTMLFormElement extends MiniHTMLElement {}
class MiniHTMLAnchorElement extends MiniHTMLElement {}

class MiniFormData {
  constructor(form) {
    this._map = new Map();
    for (const el of form.querySelectorAll('input, textarea, select')) {
      if (el.name && !el.disabled) {
        this._map.set(el.name, el.value);
      }
    }
  }
  get(key) {
    return this._map.has(key) ? this._map.get(key) : null;
  }
}

class MiniDocument extends MiniEventTarget {
  constructor(windowRef) {
    super();
    this._window = windowRef;
    this.documentElement = new MiniHTMLElement(this, 'html');
    this.head = new MiniHTMLElement(this, 'head');
    this.body = new MiniHTMLElement(this, 'body');
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this._activeElement = this.body;
  }
  get activeElement() {
    return this._activeElement || this.body;
  }
  _notifyDetached(node) {
    if (this._activeElement && node.contains(this._activeElement)) {
      this._activeElement = this.body;
    }
  }
  createElement(tag) {
    const t = String(tag).toLowerCase();
    if (t === 'form') return new MiniHTMLFormElement(this, t);
    if (t === 'a') return new MiniHTMLAnchorElement(this, t);
    return new MiniHTMLElement(this, t);
  }
  getElementById(id) {
    if (!id) return null;
    const target = String(id);
    const walk = (node) => {
      for (const c of node.childNodes) {
        if (c.nodeType === 1) {
          if (c.id === target) return c;
          const found = walk(c);
          if (found) return found;
        }
      }
      return null;
    };
    return walk(this.documentElement);
  }
  querySelectorAll(selector) {
    return this.documentElement.querySelectorAll(selector);
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
  contains(node) {
    return this.documentElement.contains(node);
  }
  execCommand() {
    return false;
  }
  dispatchEvent(event) {
    return this._dispatch(this, event);
  }
  _dispatch(target, event) {
    event.target = target;
    const path = [];
    if (target instanceof MiniNode) {
      let cur = target;
      while (cur) {
        path.push(cur);
        cur = cur.parentNode;
      }
    } else if (target) {
      path.push(target);
    }
    if (target !== this && target !== this._window) path.push(this);
    if (target !== this._window) path.push(this._window);

    // Trigger capturing listeners registered on document/window only for scroll sync (unused in tests).
    for (const node of path) {
      event.currentTarget = node;
      node._invokeListeners?.(event);
      if (event.propagationStopped || !event.bubbles) break;
    }
    return !event.defaultPrevented;
  }
}

class MiniWindow extends MiniEventTarget {
  constructor() {
    super();
    this.document = new MiniDocument(this);
    this.orca = null;
  }
  open() {}
  dispatchEvent(event) {
    return this.document._dispatch(this, event);
  }
}

const NATIVE_SET_TIMEOUT = globalThis.setTimeout;

export async function flushMicrotasks(turns = 12) {
  for (let i = 0; i < turns; i++) {
    await Promise.resolve();
  }
  await new Promise((r) => NATIVE_SET_TIMEOUT(r, 0));
}

let mountSeq = 0;

export async function mountController({
  mode = 'panel',
  handler,
  saveAsImpl = null,
  openExternalImpl = null,
  withFiles = true,
  withShell = true,
  locale = 'en',
} = {}) {
  const htmlPath = join(REPO_ROOT, mode === 'tab' ? 'view/editor.html' : 'view/index.html');
  const rawHtml = readFileSync(htmlPath, 'utf8');
  const bodyMatch = rawHtml.match(/<body([^>]*)>([\s\S]*?)<\/body>/i);

  const win = new MiniWindow();
  const doc = win.document;
  if (bodyMatch) {
    const modeMatch = bodyMatch[1].match(/data-mode="([^"]+)"/i);
    if (modeMatch) doc.body.dataset.mode = modeMatch[1];
    doc.body.innerHTML = bodyMatch[2].replace(/<script[\s\S]*?<\/script>/gi, '');
  } else {
    doc.body.dataset.mode = mode;
  }

  const requests = [];
  const saves = [];
  const downloads = [];
  const openedUrls = [];
  const realCreateElement = doc.createElement.bind(doc);
  doc.createElement = (tag) => {
    const el = realCreateElement(tag);
    if (el.tagName === 'A') {
      el.click = () => downloads.push(el.download || el.getAttribute('download') || '');
    }
    return el;
  };

  const pluginListeners = new Map();
  win.orca = {
    locale,
    on: () => ({ dispose() {} }),
    plugin: {
      on(event, fn) {
        if (!pluginListeners.has(event)) pluginListeners.set(event, new Set());
        pluginListeners.get(event).add(fn);
        return { dispose() { pluginListeners.get(event)?.delete(fn); } };
      },
      async request(name, input) {
        requests.push({ name, input });
        return handler ? handler(name, input) : { ok: true };
      },
    },
    ...(withFiles
      ? {
          files: {
            async saveAs(args) {
              saves.push(args);
              return saveAsImpl ? saveAsImpl(args) : { status: 'saved' };
            },
          },
        }
      : {}),
    ...(withShell
      ? {
          shell: {
            async openExternal(url) {
              openedUrls.push(url);
              return openExternalImpl ? openExternalImpl(url) : { opened: true };
            },
          },
        }
      : {}),
  };

  const prevGlobals = {
    window: globalThis.window,
    document: globalThis.document,
    Element: globalThis.Element,
    HTMLElement: globalThis.HTMLElement,
    HTMLFormElement: globalThis.HTMLFormElement,
    FormData: globalThis.FormData,
    Event: globalThis.Event,
    KeyboardEvent: globalThis.KeyboardEvent,
    URL: globalThis.URL,
    navigator: globalThis.navigator,
  };
  const prevCreateObjUrl = globalThis.URL?.createObjectURL;
  const prevRevokeObjUrl = globalThis.URL?.revokeObjectURL;

  const setGlobal = (key, val) => {
    Object.defineProperty(globalThis, key, { value: val, configurable: true, writable: true });
  };

  setGlobal('window', win);
  setGlobal('document', doc);
  setGlobal('Element', MiniElement);
  setGlobal('HTMLElement', MiniHTMLElement);
  setGlobal('HTMLFormElement', MiniHTMLFormElement);
  setGlobal('FormData', MiniFormData);
  setGlobal('Event', MiniEvent);
  setGlobal('KeyboardEvent', MiniKeyboardEvent);
  setGlobal('navigator', { language: locale });
  if (globalThis.URL) {
    globalThis.URL.createObjectURL = () => 'blob:mini-dom-test';
    globalThis.URL.revokeObjectURL = () => {};
  }

  // Track active timers created by view/app.js toast/copy feedback so cleanup leaves zero open handles.
  const origSetTimeout = globalThis.setTimeout;
  const activeTimers = new Set();
  globalThis.setTimeout = (...args) => {
    const t = origSetTimeout(...args);
    t.unref?.();
    activeTimers.add(t);
    return t;
  };

  await import(`../../view/app.js?case=${++mountSeq}`);
  await flushMicrotasks();

  const click = (sel) => {
    const el = doc.querySelector(sel);
    if (!el) throw new Error(`Missing click target: ${sel}`);
    el.click();
    return el;
  };
  const input = (sel, value) => {
    const el = doc.querySelector(sel);
    if (!el) throw new Error(`Missing input target: ${sel}`);
    el.value = value;
    el.dispatchEvent(new MiniEvent('input', { bubbles: true }));
    return el;
  };
  const keydown = (target, key, opts = {}) => {
    const el = typeof target === 'string' ? doc.querySelector(target) : target;
    if (!el) throw new Error(`Missing keydown target: ${target}`);
    const ev = new MiniKeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts });
    el.dispatchEvent(ev);
    return ev;
  };
  const submit = (sel = '#custom-prompt-form') => {
    const form = doc.querySelector(sel);
    if (!form) throw new Error(`Missing form: ${sel}`);
    const ev = new MiniEvent('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(ev);
    return ev;
  };

  const cleanup = () => {
    win.dispatchEvent(new MiniEvent('pagehide'));
    for (const t of activeTimers) clearTimeout(t);
    activeTimers.clear();
    globalThis.setTimeout = origSetTimeout;
    if (globalThis.URL) {
      if (prevCreateObjUrl) globalThis.URL.createObjectURL = prevCreateObjUrl;
      if (prevRevokeObjUrl) globalThis.URL.revokeObjectURL = prevRevokeObjUrl;
    }
    for (const [k, v] of Object.entries(prevGlobals)) {
      if (v === undefined) delete globalThis[k];
      else setGlobal(k, v);
    }
  };

  const emitPlugin = (event, payload) => {
    for (const fn of [...(pluginListeners.get(event) || [])]) fn(payload);
  };

  return { window: win, document: doc, requests, saves, downloads, openedUrls, click, input, keydown, submit, emitPlugin, flush: flushMicrotasks, cleanup };
}

export function makeBootstrap({
  customPrompts = [],
  customTotal = customPrompts.length,
  targets = [{ terminalId: 'term-1', label: 'Claude Code', state: 'waiting', kind: 'agent', supportsBracketedPaste: true }],
  workspace = { id: 'ws-1', name: 'orc-prompt-atlas' },
  seq = 1,
} = {}) {
  return {
    ok: true,
    seq,
    settings: { language: 'en', theme: 'auto', defaultStyle: 'claude-xml', pasteMode: 'auto', aiPolishCli: 'off', aiSuggestCli: 'off' },
    capabilities: { canSend: true, canLaunch: true },
    workspace,
    targets,
    customPrompts,
    customTotal,
    customStorageUnavailable: false,
    packPrompts: [],
    packTotal: 0,
    packWarnings: [],
    truncatedForIpc: false,
    favorites: [],
    recents: [],
  };
}
