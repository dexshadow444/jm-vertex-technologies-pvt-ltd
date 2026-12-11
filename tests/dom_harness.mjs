import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight DOM / Browser environment harness for running vanilla frontend
 * scripts in Node.js unit and integration tests without external dependencies.
 */
export function createBrowserEnv(options = {}) {
  const {
    html = '<!doctype html><html><head></head><body></body></html>',
    url = 'http://127.0.0.1:8000/index.html',
    prefersReducedMotion = true,
    finePointer = false,
    fetchImpl = globalThis.fetch,
    localStorageSeed = {},
    sessionStorageSeed = {},
  } = options;

  const timers = new Set();
  const intervals = new Set();

  function makeStorage(seed) {
    const store = new Map(Object.entries(seed).map(([k, v]) => [String(k), String(v)]));
    return {
      getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
      setItem: (k, v) => { store.set(String(k), String(v)); },
      removeItem: (k) => { store.delete(String(k)); },
      clear: () => { store.clear(); },
      get length() { return store.size; },
    };
  }

  class MockEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.bubbles = Boolean(init.bubbles);
      this.cancelable = Boolean(init.cancelable);
      this.defaultPrevented = false;
      this.propagationStopped = false;
      this.target = init.target || null;
      this.currentTarget = null;
      this.relatedTarget = init.relatedTarget || null;
      this.key = init.key || '';
      this.clientX = init.clientX || 0;
      this.clientY = init.clientY || 0;
      this.deltaY = init.deltaY || 0;
      this.deltaMode = init.deltaMode || 0;
      this.ctrlKey = Boolean(init.ctrlKey);
    }
    preventDefault() { this.defaultPrevented = true; }
    stopPropagation() { this.propagationStopped = true; }
  }

  class ClassList {
    constructor(el) {
      this.el = el;
    }
    _tokens() {
      const raw = (this.el.getAttribute('class') || '').trim();
      return raw ? raw.split(/\s+/) : [];
    }
    _save(tokens) {
      this.el._attrs.set('class', tokens.join(' '));
    }
    add(...names) {
      const set = new Set(this._tokens());
      names.forEach((n) => n && set.add(n));
      this._save([...set]);
    }
    remove(...names) {
      const removeSet = new Set(names);
      this._save(this._tokens().filter((t) => !removeSet.has(t)));
    }
    contains(name) {
      return this._tokens().includes(name);
    }
    toggle(name, force) {
      const has = this.contains(name);
      const shouldAdd = force === undefined ? !has : Boolean(force);
      if (shouldAdd) this.add(name);
      else this.remove(name);
      return shouldAdd;
    }
  }

  class MockElement {
    constructor(tagName, ownerDocument) {
      this.tagName = tagName.toUpperCase();
      this.nodeType = 1;
      this.ownerDocument = ownerDocument;
      this.parentNode = null;
      this.childNodes = [];
      this._attrs = new Map();
      this._listeners = new Map();
      this._text = '';
      this.style = {
        _props: new Map(),
        setProperty: (k, v) => { this.style._props.set(k, String(v)); },
        getPropertyValue: (k) => this.style._props.get(k) || '',
      };
      this.classList = new ClassList(this);
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.selected = false;
      this.muted = true;
      this.autoplay = false;
      this.loop = false;
      this.playsInline = false;
      this.width = 0;
      this.height = 0;
      this.clientWidth = 800;
      this.clientHeight = 600;
      this.offsetWidth = 200;
      this.offsetHeight = 140;
    }

    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    get children() { return this.childNodes.filter((c) => c.nodeType === 1); }

    get id() { return this.getAttribute('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get className() { return this.getAttribute('class') || ''; }
    set className(v) { this.setAttribute('class', v); }
    get href() { return this.getAttribute('href') || ''; }
    set href(v) { this.setAttribute('href', v); }
    get src() { return this.getAttribute('src') || ''; }
    set src(v) { this.setAttribute('src', v); }
    get alt() { return this.getAttribute('alt') || ''; }
    set alt(v) { this.setAttribute('alt', v); }
    get name() { return this.getAttribute('name') || ''; }
    set name(v) { this.setAttribute('name', v); }
    get type() { return this.getAttribute('type') || ''; }
    set type(v) { this.setAttribute('type', v); }
    get target() { return this.getAttribute('target') || ''; }
    set target(v) { this.setAttribute('target', v); }
    get rel() { return this.getAttribute('rel') || ''; }
    set rel(v) { this.setAttribute('rel', v); }

    setAttribute(k, v) {
      const key = String(k).toLowerCase();
      const val = String(v);
      this._attrs.set(key, val);
      if (key === 'type' && (val === 'checkbox' || val === 'radio') && !this._attrs.has('value')) {
        this.value = 'on';
      }
      if (key === 'value' && (this.tagName === 'INPUT' || this.tagName === 'TEXTAREA' || this.tagName === 'OPTION')) {
        this.value = val;
      }
      if (key === 'checked') {
        this.checked = val !== 'false';
      }
    }
    getAttribute(k) {
      const key = String(k).toLowerCase();
      return this._attrs.has(key) ? this._attrs.get(key) : null;
    }
    hasAttribute(k) {
      return this._attrs.has(String(k).toLowerCase());
    }
    removeAttribute(k) {
      this._attrs.delete(String(k).toLowerCase());
    }

    appendChild(node) {
      if (!node) return node;
      if (node.nodeType === 11) {
        for (const child of [...node.childNodes]) {
          this.appendChild(child);
        }
        return node;
      }
      if (node.parentNode) {
        const idx = node.parentNode.childNodes.indexOf(node);
        if (idx !== -1) node.parentNode.childNodes.splice(idx, 1);
      }
      node.parentNode = this;
      this.childNodes.push(node);
      if (this.tagName === 'SELECT' && node.tagName === 'OPTION' && this.value === '') {
        this.value = node.value || node.textContent;
      }
      return node;
    }

    insertBefore(newNode, refNode) {
      if (!refNode) return this.appendChild(newNode);
      const idx = this.childNodes.indexOf(refNode);
      if (idx === -1) return this.appendChild(newNode);
      if (newNode.parentNode) {
        const oldIdx = newNode.parentNode.childNodes.indexOf(newNode);
        if (oldIdx !== -1) newNode.parentNode.childNodes.splice(oldIdx, 1);
      }
      newNode.parentNode = this;
      this.childNodes.splice(idx, 0, newNode);
      return newNode;
    }

    removeChild(node) {
      const idx = this.childNodes.indexOf(node);
      if (idx !== -1) {
        this.childNodes.splice(idx, 1);
        node.parentNode = null;
      }
      return node;
    }

    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }

    get textContent() {
      if (this.childNodes.length === 0) return this._text;
      return this.childNodes.map((c) => c.textContent).join('');
    }
    set textContent(v) {
      this.childNodes = [];
      this._text = String(v ?? '');
    }

    get innerHTML() {
      return this.childNodes.map((c) => c.outerHTML || c.textContent).join('');
    }
    set innerHTML(htmlStr) {
      this.childNodes = [];
      this._text = '';
      if (!htmlStr) return;
      parseHtmlInto(String(htmlStr), this, this.ownerDocument);
      if (this.tagName === 'SELECT') {
        const firstOpt = this.querySelector('option[selected]') || this.querySelector('option');
        if (firstOpt) this.value = firstOpt.value || firstOpt.textContent;
      }
    }

    getBoundingClientRect() {
      return { left: 0, top: 0, width: this.offsetWidth || 400, height: this.offsetHeight || 400, right: 400, bottom: 400 };
    }

    getContext() {
      return null; // Canvas 2D is optional in tests; avoids fake pixels masking JS errors
    }

    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      if (!this._listeners.has(type)) return;
      this._listeners.set(type, this._listeners.get(type).filter((f) => f !== fn));
    }
    dispatchEvent(event) {
      if (!event.target) event.target = this;
      let cur = this;
      while (cur) {
        event.currentTarget = cur;
        const fns = cur._listeners ? (cur._listeners.get(event.type) || []) : [];
        for (const fn of [...fns]) {
          fn.call(cur, event);
        }
        if (cur === this && typeof cur['on' + event.type] === 'function') {
          cur['on' + event.type](event);
        }
        if (event.propagationStopped || !event.bubbles) break;
        cur = cur.parentNode;
      }
      if (!event.propagationStopped && event.bubbles && this.ownerDocument) {
        event.currentTarget = this.ownerDocument;
        const docFns = this.ownerDocument._listeners.get(event.type) || [];
        for (const fn of [...docFns]) {
          fn.call(this.ownerDocument, event);
        }
      }
      return !event.defaultPrevented;
    }
    scrollIntoView() {}
    click() {
      const ev = new MockEvent('click', { bubbles: true, cancelable: true, target: this });
      this.dispatchEvent(ev);
    }
    reset() {
      this.querySelectorAll('input, textarea, select').forEach((el) => {
        if (el.type === 'hidden') return;
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = false;
        else if (el.tagName === 'SELECT') {
          const first = el.querySelector('option');
          el.value = first ? (first.value || first.textContent) : '';
        } else {
          el.value = '';
        }
      });
    }

    matches(selector) {
      return matchesSimpleSelector(this, selector);
    }

    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }

    querySelectorAll(selector) {
      const parts = splitSelectorList(selector);
      const out = [];
      const walk = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType === 1) {
            if (parts.some((sel) => matchesComplexSelector(child, sel))) out.push(child);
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
  }

  class MockTextNode {
    constructor(text, ownerDocument) {
      this.nodeType = 3;
      this._text = text;
      this.ownerDocument = ownerDocument;
      this.parentNode = null;
    }
    get textContent() { return this._text; }
    set textContent(v) { this._text = String(v ?? ''); }
  }

  function splitSelectorList(selector) {
    return String(selector).split(',').map((s) => s.trim()).filter(Boolean);
  }

  function matchesComplexSelector(el, sel) {
    const segments = sel.trim().split(/\s+/);
    if (segments.length === 1) return matchesSimpleSelector(el, segments[0]);
    if (!matchesSimpleSelector(el, segments[segments.length - 1])) return false;
    let cur = el.parentNode;
    for (let i = segments.length - 2; i >= 0; i--) {
      while (cur && cur.nodeType === 1 && !matchesSimpleSelector(cur, segments[i])) {
        cur = cur.parentNode;
      }
      if (!cur || cur.nodeType !== 1) return false;
      cur = cur.parentNode;
    }
    return true;
  }

  function matchesSimpleSelector(el, sel) {
    if (!el || el.nodeType !== 1) return false;
    if (sel === '*') return true;
    let rest = sel.trim();
    const notSelectors = [];
    rest = rest.replace(/:not\(([^)]+)\)/g, (_, inner) => {
      notSelectors.push(inner.trim());
      return '';
    });
    const attrMatches = [];
    rest = rest.replace(/\[([^\]=]+)(?:=["']?([^"'\]]*)["']?)?\]/g, (_, k, v) => {
      attrMatches.push([k.trim().toLowerCase(), v]);
      return '';
    });
    const idMatch = rest.match(/#([a-zA-Z0-9_-]+)/);
    if (idMatch) rest = rest.replace(idMatch[0], '');
    const classMatches = [];
    rest = rest.replace(/\.([a-zA-Z0-9_-]+)/g, (_, c) => {
      classMatches.push(c);
      return '';
    });
    const tag = rest.trim().toUpperCase();
    if (tag && el.tagName !== tag) return false;
    if (idMatch && el.id !== idMatch[1]) return false;
    for (const c of classMatches) {
      if (!el.classList.contains(c)) return false;
    }
    for (const [k, v] of attrMatches) {
      if (!el.hasAttribute(k)) return false;
      if (v !== undefined && el.getAttribute(k) !== v) return false;
    }
    for (const ns of notSelectors) {
      if (matchesSimpleSelector(el, ns)) return false;
    }
    return true;
  }

  const VOID_TAGS = new Set(['meta', 'link', 'input', 'img', 'br', 'hr', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr']);

  function decodeEntities(str) {
    return String(str)
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  function parseHtmlInto(htmlStr, rootEl, doc) {
    const cleaned = htmlStr
      .replace(/<!doctype[^>]*>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const stack = [rootEl];
    const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>/g;
    let lastIndex = 0;
    let m;

    while ((m = tokenRe.exec(cleaned)) !== null) {
      if (m.index > lastIndex) {
        const text = decodeEntities(cleaned.slice(lastIndex, m.index));
        if (text) {
          const parent = stack[stack.length - 1];
          if (parent.tagName === 'TEXTAREA') {
            parent.value += text;
          } else if (parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') {
            parent._text += text;
          } else {
            parent.appendChild(new MockTextNode(text, doc));
          }
        }
      }
      lastIndex = tokenRe.lastIndex;

      const isClose = m[1] === '/';
      const tag = m[2].toLowerCase();
      const attrsStr = m[3];
      const selfClose = m[4] === '/' || VOID_TAGS.has(tag);

      if (isClose) {
        for (let i = stack.length - 1; i >= 1; i--) {
          if (stack[i].tagName.toLowerCase() === tag) {
            stack.length = i;
            break;
          }
        }
        continue;
      }

      const el = doc.createElement(tag);
      const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
      let am;
      while ((am = attrRe.exec(attrsStr)) !== null) {
        const aName = am[1];
        const aVal = am[2] ?? am[3] ?? am[4] ?? '';
        el.setAttribute(aName, decodeEntities(aVal));
      }

      const parent = stack[stack.length - 1];
      parent.appendChild(el);

      if (tag === 'script' || tag === 'style') {
        // Consume raw contents until closing tag
        const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
        const rest = cleaned.slice(lastIndex);
        const cm = closeRe.exec(rest);
        if (cm) {
          el._text = rest.slice(0, cm.index);
          lastIndex += cm.index + cm[0].length;
          tokenRe.lastIndex = lastIndex;
        }
        continue;
      }

      if (!selfClose) {
        stack.push(el);
      }
    }

    if (lastIndex < cleaned.length) {
      const tail = decodeEntities(cleaned.slice(lastIndex));
      if (tail) stack[stack.length - 1].appendChild(new MockTextNode(tail, doc));
    }
  }

  class MockFormData {
    constructor(form) {
      this._entries = new Map();
      if (form) {
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          const name = el.getAttribute('name');
          if (!name) return;
          if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
          this._entries.set(name, el.value ?? '');
        });
      }
    }
    get(k) { return this._entries.has(k) ? this._entries.get(k) : null; }
    set(k, v) { this._entries.set(k, String(v)); }
  }

  const doc = {
    nodeType: 9,
    _listeners: new Map(),
    documentElement: null,
    head: null,
    body: null,
    fonts: { ready: Promise.resolve() },
    createElement(tag) { return new MockElement(tag, doc); },
    createDocumentFragment() {
      const frag = new MockElement('#document-fragment', doc);
      frag.nodeType = 11;
      return frag;
    },
    createTextNode(txt) { return new MockTextNode(txt, doc); },
    getElementById(id) {
      return this.documentElement.querySelector('#' + id);
    },
    querySelector(sel) {
      return this.documentElement.querySelector(sel);
    },
    querySelectorAll(sel) {
      return this.documentElement.querySelectorAll(sel);
    },
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      if (!this._listeners.has(type)) return;
      this._listeners.set(type, this._listeners.get(type).filter((f) => f !== fn));
    },
    dispatchEvent(ev) {
      const fns = this._listeners.get(ev.type) || [];
      fns.forEach((fn) => fn.call(doc, ev));
    },
  };

  const root = new MockElement('html', doc);
  doc.documentElement = root;
  parseHtmlInto(html, root, doc);
  doc.head = root.querySelector('head') || root.appendChild(doc.createElement('head'));
  doc.body = root.querySelector('body') || root.appendChild(doc.createElement('body'));

  // Sync <select> initial values to first or selected option
  doc.querySelectorAll('select').forEach((sel) => {
    const opt = sel.querySelector('option[selected]') || sel.querySelector('option');
    if (opt) sel.value = opt.value || opt.textContent;
  });

  const localStorage = makeStorage(localStorageSeed);
  const sessionStorage = makeStorage(sessionStorageSeed);
  const openedUrls = [];

  const parsedUrl = new URL(url);
  const win = {
    document: doc,
    localStorage,
    sessionStorage,
    FormData: MockFormData,
    Event: MockEvent,
    CustomEvent: MockEvent,
    URL,
    URLSearchParams,
    Intl,
    Math,
    Date,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON,
    Promise,
    Error,
    Float32Array,
    console,
    location: {
      href: url,
      origin: parsedUrl.origin,
      pathname: parsedUrl.pathname,
      protocol: parsedUrl.protocol,
      host: parsedUrl.host,
    },
    innerWidth: 1280,
    innerHeight: 800,
    scrollY: 0,
    devicePixelRatio: 1,
    openedUrls,
    open(targetUrl) {
      openedUrls.push(String(targetUrl));
      return {};
    },
    scrollTo(x, y) {
      win.scrollY = typeof x === 'object' ? (x.top || 0) : (y || 0);
    },
    getComputedStyle() {
      return { paddingLeft: '0px', paddingRight: '0px' };
    },
    matchMedia(q) {
      const query = String(q);
      const matches = query.includes('prefers-reduced-motion')
        ? prefersReducedMotion
        : query.includes('pointer: fine')
          ? finePointer
          : false;
      return { matches, media: query, addEventListener() {}, removeEventListener() {} };
    },
    requestAnimationFrame(cb) {
      const id = setTimeout(() => cb(Date.now()), 0);
      timers.add(id);
      return id;
    },
    cancelAnimationFrame(id) { clearTimeout(id); },
    setTimeout(cb, ms) {
      const id = setTimeout(cb, Math.min(ms || 0, 5));
      timers.add(id);
      return id;
    },
    clearTimeout(id) { clearTimeout(id); timers.delete(id); },
    setInterval(cb, ms) {
      // Do not keep event loop alive for background clocks/reels in unit tests
      const id = setInterval(cb, Math.max(ms || 1000, 10000));
      id.unref?.();
      intervals.add(id);
      return id;
    },
    clearInterval(id) { clearInterval(id); intervals.delete(id); },
    addEventListener(type, fn) { doc.addEventListener('win:' + type, fn); },
    removeEventListener(type, fn) { doc.removeEventListener('win:' + type, fn); },
    dispatchEvent(ev) { doc.dispatchEvent({ ...ev, type: 'win:' + ev.type }); },
    fetch(input, init) {
      const resolved = typeof input === 'string' && !/^https?:\/\//i.test(input)
        ? new URL(input, url).toString()
        : input;
      return fetchImpl(resolved, init);
    },
    IntersectionObserver: class {
      constructor(cb) { this.cb = cb; }
      observe(el) { this.cb([{ target: el, isIntersecting: true }]); }
      unobserve() {}
      disconnect() {}
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    performance: { now: () => Date.now() },
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;

  const context = vm.createContext(win);

  function runScriptFile(relPath) {
    const absPath = path.resolve(process.cwd(), relPath);
    const code = fs.readFileSync(absPath, 'utf8');
    vm.runInContext(code, context, { filename: absPath });
  }

  function runInlineCode(code, filename = 'inline.js') {
    vm.runInContext(code, context, { filename });
  }

  function cleanup() {
    for (const id of timers) clearTimeout(id);
    for (const id of intervals) clearInterval(id);
    timers.clear();
    intervals.clear();
  }

  return {
    win,
    doc,
    MockEvent,
    runScriptFile,
    runInlineCode,
    cleanup,
  };
}
