import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createBrowserEnv } from './dom_harness.mjs';

const ROOT = process.cwd();

test('UNIT: supabase-config.js exposes expected Web3Forms and Supabase configuration', () => {
  const env = createBrowserEnv();
  try {
    env.runScriptFile('assets/js/supabase-config.js');
    const w3 = env.win.JM_WEB3FORMS_CONFIG;
    assert.ok(w3, 'JM_WEB3FORMS_CONFIG should be defined');
    assert.equal(w3.accessKey, '18aa1f27-e406-45a0-970c-8e6c6440ea82');
    assert.equal(w3.hiringAccessKey, '7586d20e-9907-440b-9f58-1bbc2e3b27c4');
    assert.equal(w3.endpoint, 'https://api.web3forms.com/submit');
    assert.equal(w3.fromName, 'JM Vertex Technologies Website');
    assert.equal(w3.primaryRecipient, 'founder@jmvertextechnologies.com');
    assert.equal(w3.ccRecipient, 'founder.cao@jmvertextechnologies.com');

    assert.deepEqual(JSON.parse(JSON.stringify(env.win.JM_SUPABASE_CONFIG)), {
      url: '',
      anonKey: '',
      isConfigured: false,
    });
  } finally {
    env.cleanup();
  }
});

test('UNIT: JM_PUBLIC_API.sanitizeUrl handles protocols, relative paths, and bare domains', () => {
  const env = createBrowserEnv({
    fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) }),
  });
  try {
    env.runScriptFile('assets/js/cyclo-engine.js');
    const { sanitizeUrl } = env.win.JM_PUBLIC_API;

    assert.equal(sanitizeUrl(''), '');
    assert.equal(sanitizeUrl('   '), '');
    assert.equal(sanitizeUrl(null), '');
    assert.equal(sanitizeUrl('https://jmvertextechnologies.com'), 'https://jmvertextechnologies.com');
    assert.equal(sanitizeUrl('http://example.com/demo'), 'http://example.com/demo');
    assert.equal(sanitizeUrl('mailto:founder@jmvertextechnologies.com'), 'mailto:founder@jmvertextechnologies.com');
    assert.equal(sanitizeUrl('tel:+919999999999'), 'tel:+919999999999');
    assert.equal(sanitizeUrl('contact.html'), 'contact.html');
    assert.equal(sanitizeUrl('assets/images/logo.png'), 'assets/images/logo.png');
    assert.equal(sanitizeUrl('#apply'), '#apply');
    assert.equal(sanitizeUrl('/studio.html'), '/studio.html');
    assert.equal(sanitizeUrl('pizzacrave.in'), 'https://pizzacrave.in');
  } finally {
    env.cleanup();
  }
});

test('UNIT: JM_PUBLIC_API filters disabled items, sorts by display_order, and handles fallbacks', async () => {
  const sampleCms = {
    posters: [
      { id: 'p2', title: 'Second', enabled: true, display_order: 2 },
      { id: 'p0', title: 'Disabled', enabled: false, display_order: 0 },
      { id: 'p3', title: 'Unpublished', is_published: false, display_order: 1 },
      { id: 'p1', title: 'First', is_enabled: true, display_order: 1 },
    ],
    studio: [
      { id: 's2', heading: 'Studio B', enabled: true, display_order: 5 },
      { id: 's1', heading: 'Studio A', enabled: true, display_order: 1 },
      { id: 's3', heading: 'Studio Off', enabled: false, display_order: 2 },
    ],
    hirings: [
      { id: 'h2', title: 'Intern', category: 'internship', enabled: true, display_order: 2 },
      { id: 'h1', title: 'FTE', category: 'fulltime', enabled: true, display_order: 1 },
      { id: 'h3', title: 'Hidden', category: 'fulltime', enabled: false, display_order: 0 },
    ],
    works: [
      { id: 'w2', title: 'Work B', enabled: true, display_order: 3 },
      { id: 'w1', title: 'Work A', enabled: true, display_order: 1 },
    ],
    cookie: { enabled: false, text: 'Custom cookie message' },
  };

  const env = createBrowserEnv({
    localStorageSeed: { jm_cms_preview: JSON.stringify(sampleCms) },
  });
  try {
    env.runScriptFile('assets/js/cyclo-engine.js');
    const api = env.win.JM_PUBLIC_API;

    const posters = await api.getPostersData();
    assert.deepEqual(posters.map((x) => x.id), ['p1', 'p2']);

    const studio = await api.getStudioData();
    assert.equal(studio.replaceAll, true);
    assert.deepEqual(studio.items.map((x) => x.id), ['s1', 's2']);

    const hirings = await api.getHiringsData();
    assert.deepEqual(hirings.map((x) => x.id), ['h1', 'h2']);

    const works = await api.getWorksData();
    assert.deepEqual(works.map((x) => x.id), ['w1', 'w2']);

    const cookie = await api.getCookieConfig();
    assert.deepEqual(JSON.parse(JSON.stringify(cookie)), { enabled: false, text: 'Custom cookie message' });
  } finally {
    env.cleanup();
  }
});

test('UNIT: JM_PUBLIC_API returns safe defaults when fetch fails and no local cache exists', async () => {
  const env = createBrowserEnv({
    fetchImpl: async () => { throw new Error('Network down'); },
  });
  try {
    env.runScriptFile('assets/js/cyclo-engine.js');
    const api = env.win.JM_PUBLIC_API;

    assert.deepEqual(JSON.parse(JSON.stringify(await api.getPostersData())), []);
    assert.equal(await api.getStudioData(), null);
    assert.equal(await api.getHiringsData(), null);
    assert.equal(await api.getWorksData(), null);

    const cookie = await api.getCookieConfig();
    assert.equal(cookie.enabled, true);
    assert.match(cookie.text, /essential cookies/i);
  } finally {
    env.cleanup();
  }
});

test('UNIT: cyclo-engine UI controls (tabs, FAQ accordion, Why reveal, mobile menu) update DOM state', () => {
  const html = `<!doctype html><html><body>
    <button class="cy-burger" aria-expanded="false"></button>
    <div id="cy-mobile-menu"><a href="about.html">About</a></div>

    <div data-cy-tabs="#work-grid">
      <button class="cy-tab is-active" data-filter="all">All</button>
      <button class="cy-tab" data-filter="ai">AI</button>
    </div>
    <div id="work-grid">
      <article data-cat="platforms"></article>
      <article data-cat="ai"></article>
    </div>

    <div class="cy-faq-list">
      <div class="cy-faq-item">
        <button class="cy-faq-q" aria-expanded="false">Q1</button>
      </div>
      <div class="cy-faq-item">
        <button class="cy-faq-q" aria-expanded="false">Q2</button>
      </div>
    </div>

    <button data-cy-why-toggle aria-controls="why-panel" aria-expanded="false">
      <span data-cy-why-label>Explore why</span>
      <span data-cy-why-icon>+</span>
    </button>
    <div id="why-panel" aria-hidden="true"></div>
  </body></html>`;

  const env = createBrowserEnv({
    html,
    fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) }),
  });

  try {
    env.runScriptFile('assets/js/cyclo-engine.js');
    const { doc, MockEvent } = env;

    // Mobile menu toggle & Escape close
    const burger = doc.querySelector('.cy-burger');
    const menu = doc.getElementById('cy-mobile-menu');
    burger.click();
    assert.equal(menu.classList.contains('is-open'), true);
    assert.equal(burger.getAttribute('aria-expanded'), 'true');
    doc.dispatchEvent(new MockEvent('keydown', { key: 'Escape' }));
    assert.equal(menu.classList.contains('is-open'), false);

    // Filter tabs
    const aiTab = doc.querySelector('[data-filter="ai"]');
    const tiles = doc.querySelectorAll('#work-grid [data-cat]');
    aiTab.click();
    assert.equal(aiTab.classList.contains('is-active'), true);
    assert.equal(tiles[0].style.display, 'none');
    assert.equal(tiles[1].style.display, '');

    // FAQ accordion mutual exclusion
    const qs = doc.querySelectorAll('.cy-faq-q');
    const items = doc.querySelectorAll('.cy-faq-item');
    qs[0].click();
    assert.equal(items[0].classList.contains('is-open'), true);
    assert.equal(qs[0].getAttribute('aria-expanded'), 'true');
    qs[1].click();
    assert.equal(items[0].classList.contains('is-open'), false);
    assert.equal(items[1].classList.contains('is-open'), true);

    // Why reveal toggle
    const whyBtn = doc.querySelector('[data-cy-why-toggle]');
    const whyPanel = doc.getElementById('why-panel');
    whyBtn.click();
    assert.equal(whyPanel.classList.contains('is-open'), true);
    assert.equal(whyPanel.getAttribute('aria-hidden'), 'false');
    assert.equal(doc.querySelector('[data-cy-why-label]').textContent, 'Close brief');
    assert.equal(doc.querySelector('[data-cy-why-icon]').textContent, '−');
  } finally {
    env.cleanup();
  }
});

test('UNIT: reactbits-animations.js initializes InfiniteSpiral and CircularGallery cleanly', () => {
  const html = `<!doctype html><html><body>
    <section data-cy-infinite-spiral>
      <div class="cy-spiral">
        <div class="cy-spiral__stage">
          <div data-spiral-item data-src="assets/images/site/hero-01-cloud.webp" data-label="Cloud"></div>
          <div data-spiral-item data-src="assets/images/site/hero-02-ai.webp" data-label="AI"></div>
          <div data-spiral-item data-src="assets/images/site/hero-03-fullstack.webp" data-label="Web"></div>
        </div>
        <span class="cy-spiral__counter"></span>
        <span class="cy-spiral__label"></span>
      </div>
    </section>
    <section data-cy-circular-gallery>
      <div class="cy-cgallery">
        <div class="cy-cgallery__track">
          <div data-cg-item data-cat="platforms" data-code="P—01" data-subcat="Web" data-badge="LIVE" data-img="assets/images/site/work-01-pizzacrave.webp" data-title="Pizza Crave" data-desc="Ordering platform" data-metric="98 PageSpeed" data-href="portfolio.html"></div>
          <div data-cg-item data-cat="ai" data-code="P—02" data-subcat="AI" data-badge="AI" data-img="assets/images/site/work-02-secureshield.webp" data-title="SecureShield" data-desc="Threat telemetry" data-metric="96% Accuracy" data-href="contact.html"></div>
        </div>
        <span data-cy-cg-code></span>
        <span data-cy-cg-cat></span>
        <span data-cy-cg-title></span>
        <span data-cy-cg-desc></span>
        <span data-cy-cg-metric></span>
        <a data-cy-cg-link href="portfolio.html">Open</a>
        <button data-cy-cg-prev></button>
        <button data-cy-cg-next></button>
      </div>
    </section>
  </body></html>`;

  const env = createBrowserEnv({ html, prefersReducedMotion: true });
  try {
    env.runScriptFile('assets/js/reactbits-animations.js');
    const { doc } = env;

    // 3 base items * 2 loops = 6 spiral nodes
    const spiralNodes = doc.querySelectorAll('.cy-spiral__item');
    assert.equal(spiralNodes.length, 6);
    assert.match(doc.querySelector('.cy-spiral__counter').textContent, /\/ 03$/);

    // CircularGallery duplicates ringItems until >= 8 cards (2 * 4 = 8)
    const cgNodes = doc.querySelectorAll('.cy-cgallery__card');
    assert.equal(cgNodes.length, 8);
    assert.equal(doc.querySelector('[data-cy-cg-title]').textContent, 'Pizza Crave');
  } finally {
    env.cleanup();
  }
});

test('UNIT: admin-dashboard.js supports static demo sign-in, theme toggle, and CMS item creation', async () => {
  const adminHtml = fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8');
  const seedContent = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-content.json'), 'utf8'));

  const env = createBrowserEnv({
    html: adminHtml,
    url: 'http://127.0.0.1:8000/admin.html',
    fetchImpl: async (u) => {
      if (String(u).includes('api/cms.php')) {
        return { ok: false, status: 404, text: async () => '<html>Not PHP</html>' };
      }
      if (String(u).includes('data/site-content.json')) {
        return { ok: true, status: 200, json: async () => seedContent };
      }
      return { ok: false, status: 404, text: async () => '' };
    },
  });

  try {
    env.runScriptFile('assets/js/supabase-config.js');
    env.runScriptFile('assets/js/cyclo-engine.js');
    env.runScriptFile('assets/js/admin-dashboard.js');

    // Wait for initial boot async fetch('api/cms.php?action=status')
    await new Promise((r) => setTimeout(r, 30));

    const { doc, MockEvent, win } = env;
    // Trigger Demo Mode sign-in
    const demoBtn = doc.getElementById('btn-demo-preview');
    assert.ok(demoBtn, 'Test Dashboard button (#btn-demo-preview) should exist in admin.html');
    demoBtn.click();
    await new Promise((r) => setTimeout(r, 30));

    assert.equal(doc.getElementById('admin-app-view').style.display, 'block');
    assert.equal(doc.getElementById('dash-user-email').textContent, 'test@jmvertextechnologies.com');
    assert.equal(doc.getElementById('stat-studio-active').textContent, '12');
    assert.equal(doc.getElementById('stat-hirings-active').textContent, '07');
    assert.equal(doc.getElementById('stat-works-active').textContent, '08');

    // Theme toggle
    const themeBtn = doc.getElementById('theme-toggle-btn');
    themeBtn.click();
    assert.equal(doc.documentElement.getAttribute('data-theme'), 'dark');
    assert.equal(win.localStorage.getItem('jm_admin_theme'), 'dark');

    // Add a new hiring role via hiring-form and verify localStorage preview update
    doc.getElementById('hiring-title').value = 'QA Automation Engineer';
    doc.getElementById('hiring-description').value = 'Build automated unit, integration, and E2E test suites.';
    doc.getElementById('hiring-features').value = 'Playwright\nNode.js\nCI/CD';
    const submitEv = new MockEvent('submit', { bubbles: true, cancelable: true });
    doc.getElementById('hiring-form').dispatchEvent(submitEv);
    await new Promise((r) => setTimeout(r, 30));

    const saved = JSON.parse(win.localStorage.getItem('jm_cms_preview'));
    assert.ok(saved, 'jm_cms_preview should be persisted to localStorage');
    assert.equal(saved.hirings.length, seedContent.hirings.length + 1);
    assert.ok(saved.hirings.some((h) => h.title === 'QA Automation Engineer'));
  } finally {
    env.cleanup();
  }
});
