import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createBrowserEnv } from './dom_harness.mjs';

const ROOT = process.cwd();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const abs = path.resolve(ROOT, rel);
      if (!abs.startsWith(ROOT) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(abs).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(abs).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function startMockWeb3FormsServer() {
  const captured = [];
  let mode = 'success';

  const server = http.createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/submit') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Not found' }));
      return;
    }
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      const parsed = JSON.parse(body || '{}');
      captured.push({ headers: req.headers, body: parsed });

      if (mode === 'api_error') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Invalid access key test error' }));
        return;
      }
      if (mode === 'server_crash') {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal error');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, message: 'Form submitted successfully' }));
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        endpoint: `http://127.0.0.1:${port}/submit`,
        captured,
        setMode: (next) => { mode = next; },
      });
    });
  });
}

test('INTEGRATION: contact.html + hiring.html forms send exact Web3Forms keys and handle all response states', async () => {
  const staticSrv = await startStaticServer();
  const w3Srv = await startMockWeb3FormsServer();

  try {
    // 1. Contact Form End-to-End Flow
    const contactHtml = fs.readFileSync(path.join(ROOT, 'contact.html'), 'utf8');
    const cEnv = createBrowserEnv({
      html: contactHtml,
      url: `${staticSrv.baseUrl}/contact.html`,
      localStorageSeed: { jm_cookie_consent: '1' },
      sessionStorageSeed: { jm_posters_dismissed: '1' },
    });

    try {
      cEnv.runScriptFile('assets/js/supabase-config.js');
      const form = cEnv.doc.querySelector('[data-cy-email-form]');
      assert.ok(form, 'contact.html must have [data-cy-email-form]');
      assert.equal(form.getAttribute('action'), 'https://api.web3forms.com/submit');

      // Point form action to local mock Web3Forms server while leaving hidden access_key untouched
      form.setAttribute('action', w3Srv.endpoint);
      cEnv.runScriptFile('assets/js/cyclo-engine.js');

      cEnv.doc.getElementById('c-name').value = 'Darsan R';
      cEnv.doc.getElementById('c-email').value = 'darsan@example.com';
      cEnv.doc.getElementById('c-subj').value = 'AI & ML Automation System';
      cEnv.doc.getElementById('c-body').value = 'Need an enterprise automation pipeline.';

      form.dispatchEvent(new cEnv.MockEvent('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 80));

      assert.equal(w3Srv.captured.length, 1);
      const sent = w3Srv.captured[0].body;
      assert.equal(sent.access_key, '18aa1f27-e406-45a0-970c-8e6c6440ea82');
      assert.equal(sent.from_name, 'JM Vertex Technologies Website');
      assert.equal(sent.cc, 'founder.cao@jmvertextechnologies.com');
      assert.equal(sent.replyto, 'darsan@example.com');
      assert.equal(sent.subject, 'Project Inquiry: AI & ML Automation System — Darsan R');
      assert.equal(sent.engagement, 'AI & ML Automation System');
      assert.equal(sent.message, 'Need an enterprise automation pipeline.');

      const status = form.querySelector('[data-cy-form-status]') || form.querySelector('.cy-form-status');
      assert.ok(status.classList.contains('is-success'));
      assert.match(status.textContent, /darsan@example\.com/);
      assert.equal(cEnv.doc.getElementById('c-name').value, '', 'Form should reset after success');

      // Botcheck trap: should NOT trigger network request
      form.querySelector('input[name="botcheck"]').checked = true;
      cEnv.doc.getElementById('c-name').value = 'Bot User';
      form.dispatchEvent(new cEnv.MockEvent('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 40));
      assert.equal(w3Srv.captured.length, 1, 'Botcheck should block submission');
      form.querySelector('input[name="botcheck"]').checked = false;

      // API failure should display error + mailto fallback
      w3Srv.setMode('api_error');
      cEnv.doc.getElementById('c-name').value = 'Retry User';
      cEnv.doc.getElementById('c-email').value = 'retry@example.com';
      cEnv.doc.getElementById('c-body').value = 'Testing error fallback.';
      form.dispatchEvent(new cEnv.MockEvent('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 80));
      assert.equal(status.classList.contains('is-error'), true);
      const fallbackLink = status.querySelector('a');
      assert.ok(fallbackLink && fallbackLink.href.startsWith('mailto:founder@jmvertextechnologies.com'));
      assert.equal(form.querySelector('button[type="submit"]').disabled, false);
    } finally {
      cEnv.cleanup();
    }

    // 2. Hiring Form End-to-End Flow
    w3Srv.setMode('success');
    const hiringHtml = fs.readFileSync(path.join(ROOT, 'hiring.html'), 'utf8');
    const hEnv = createBrowserEnv({
      html: hiringHtml,
      url: `${staticSrv.baseUrl}/hiring.html`,
      localStorageSeed: { jm_cookie_consent: '1' },
      sessionStorageSeed: { jm_posters_dismissed: '1' },
    });

    try {
      hEnv.runScriptFile('assets/js/supabase-config.js');
      const form = hEnv.doc.querySelector('[data-cy-email-form]');
      assert.ok(form, 'hiring.html must have [data-cy-email-form]');
      form.setAttribute('action', w3Srv.endpoint);
      hEnv.runScriptFile('assets/js/cyclo-engine.js');

      hEnv.doc.getElementById('hire-name').value = 'Ananya K';
      hEnv.doc.getElementById('hire-email').value = 'ananya@example.com';
      hEnv.doc.getElementById('hire-phone').value = '+91 98765 00000';
      hEnv.doc.getElementById('hire-college').value = 'PSG Tech';
      hEnv.doc.getElementById('hire-role').value = 'Backend Engineer Role';
      hEnv.doc.getElementById('hire-msg').value = 'https://github.com/ananya';

      form.dispatchEvent(new hEnv.MockEvent('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 80));

      const lastSent = w3Srv.captured[w3Srv.captured.length - 1].body;
      assert.equal(lastSent.access_key, '7586d20e-9907-440b-9f58-1bbc2e3b27c4');
      assert.equal(lastSent.subject, 'Careers Application: Backend Engineer Role — Ananya K');
      assert.equal(lastSent.phone, '+91 98765 00000');
      assert.equal(lastSent.institution, 'PSG Tech');
      assert.equal(lastSent.cc, 'founder.cao@jmvertextechnologies.com');
      assert.equal(lastSent.message, 'https://github.com/ananya');

      const status = form.querySelector('.cy-form-status');
      assert.equal(status.classList.contains('is-success'), true);
    } finally {
      hEnv.cleanup();
    }

    // 3. Missing key guard (when both hidden input and config key are empty)
    const bareHtml = `<!doctype html><html><body>
      <form data-cy-email-form>
        <input type="hidden" name="access_key" value="">
        <input type="text" name="name" value="No Key">
        <input type="email" name="email" value="nokey@example.com">
        <textarea name="body">Hello</textarea>
        <button type="submit">Send</button>
      </form>
    </body></html>`;
    const mEnv = createBrowserEnv({ html: bareHtml, url: `${staticSrv.baseUrl}/contact.html` });
    try {
      const beforeCount = w3Srv.captured.length;
      mEnv.runScriptFile('assets/js/cyclo-engine.js');
      const form = mEnv.doc.querySelector('[data-cy-email-form]');
      form.dispatchEvent(new mEnv.MockEvent('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 40));
      assert.equal(w3Srv.captured.length, beforeCount, 'Should not POST without access_key');
      const status = form.querySelector('.cy-form-status');
      assert.equal(status.classList.contains('is-error'), true);
      assert.match(status.textContent, /not configured/i);
    } finally {
      mEnv.cleanup();
    }
  } finally {
    staticSrv.server.close();
    w3Srv.server.close();
  }
});

test('INTEGRATION: live HTTP hydration of hiring.html and portfolio.html from data/site-content.json', async () => {
  const staticSrv = await startStaticServer();
  const seedContent = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-content.json'), 'utf8'));
  const enabledHirings = seedContent.hirings.filter((h) => h.enabled !== false);
  const enabledWorks = seedContent.works.filter((w) => w.enabled !== false);

  try {
    // 1. Hiring page hydration & role auto-selection
    const hiringHtml = fs.readFileSync(path.join(ROOT, 'hiring.html'), 'utf8');
    const hEnv = createBrowserEnv({
      html: hiringHtml,
      url: `${staticSrv.baseUrl}/hiring.html`,
      localStorageSeed: { jm_cookie_consent: '1' },
      sessionStorageSeed: { jm_posters_dismissed: '1' },
    });

    try {
      hEnv.runScriptFile('assets/js/cyclo-engine.js');
      await new Promise((r) => setTimeout(r, 120));

      const cards = hEnv.doc.querySelectorAll('#vacancy-board .cy-plan');
      assert.equal(cards.length, enabledHirings.length);

      const roleSelect = hEnv.doc.getElementById('hire-role');
      assert.equal(roleSelect.querySelectorAll('option').length, enabledHirings.length + 1);

      // Click "Apply" CTA on an internship card and verify #hire-role updates
      const internBtn = hEnv.doc.querySelector('#vacancy-board [data-cat="internship"] [data-apply-role]');
      assert.ok(internBtn);
      const expectedRole = internBtn.getAttribute('data-apply-role');
      internBtn.click();
      assert.equal(roleSelect.value, expectedRole);

      // Filter tabs on vacancy-board
      const internTab = hEnv.doc.querySelector('[data-cy-tabs="#vacancy-board"] [data-filter="internship"]');
      internTab.click();
      const hiddenCards = [...cards].filter((c) => c.style.display === 'none');
      const visibleCards = [...cards].filter((c) => c.style.display !== 'none');
      assert.equal(visibleCards.length, enabledHirings.filter((h) => h.category === 'internship').length);
      assert.equal(hiddenCards.length, enabledHirings.filter((h) => h.category !== 'internship').length);
    } finally {
      hEnv.cleanup();
    }

    // 2. Portfolio page hydration & filtering
    const portfolioHtml = fs.readFileSync(path.join(ROOT, 'portfolio.html'), 'utf8');
    const pEnv = createBrowserEnv({
      html: portfolioHtml,
      url: `${staticSrv.baseUrl}/portfolio.html`,
      localStorageSeed: { jm_cookie_consent: '1' },
      sessionStorageSeed: { jm_posters_dismissed: '1' },
    });

    try {
      pEnv.runScriptFile('assets/js/cyclo-engine.js');
      await new Promise((r) => setTimeout(r, 120));

      const tiles = pEnv.doc.querySelectorAll('#portfolio-grid .cy-work-tile');
      assert.equal(tiles.length, enabledWorks.length);

      const aiTab = pEnv.doc.querySelector('[data-cy-tabs="#portfolio-grid"] [data-filter="ai"]');
      aiTab.click();
      const visibleAi = [...tiles].filter((t) => t.style.display !== 'none');
      assert.equal(visibleAi.length, enabledWorks.filter((w) => w.category === 'ai').length);
    } finally {
      pEnv.cleanup();
    }
  } finally {
    staticSrv.server.close();
  }
});

test('INTEGRATION: cookie banner, poster preview overlay, and feedback.html review persistence', async () => {
  const staticSrv = await startStaticServer();
  try {
    // 1. Cookie banner & Poster Preview integration
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const iEnv = createBrowserEnv({
      html: indexHtml,
      url: `${staticSrv.baseUrl}/index.html`,
    });

    try {
      iEnv.runScriptFile('assets/js/cyclo-engine.js');
      await new Promise((r) => setTimeout(r, 120));

      const cookieBanner = iEnv.doc.querySelector('.cy-cookie');
      assert.ok(cookieBanner, 'Cookie banner should render when consent is not stored');
      cookieBanner.querySelector('.cy-cookie__accept').click();
      assert.equal(iEnv.win.localStorage.getItem('jm_cookie_consent'), '1');

      // Trigger poster preview API
      iEnv.win.JM_SHOW_POSTER_PREVIEW({
        title: 'Launch Special',
        media_type: 'image',
        media_url: 'assets/images/site/hero-01-cloud.webp',
        link_url: 'contact.html',
        position: 'center',
        size_preset: 'md',
      });
      const posterLayer = iEnv.doc.querySelector('.cy-poster-layer');
      assert.ok(posterLayer, 'Poster modal should render via JM_SHOW_POSTER_PREVIEW');
      assert.equal(posterLayer.querySelector('.cy-poster-title').textContent, 'Launch Special');
      posterLayer.querySelector('.cy-poster-close').click();
      assert.equal(posterLayer.classList.contains('is-open'), false);
    } finally {
      iEnv.cleanup();
    }

    // 2. Feedback page inline script integration (publish + persistence)
    const feedbackHtml = fs.readFileSync(path.join(ROOT, 'feedback.html'), 'utf8');
    const fEnv = createBrowserEnv({
      html: feedbackHtml,
      url: `${staticSrv.baseUrl}/feedback.html`,
      localStorageSeed: { jm_cookie_consent: '1' },
      sessionStorageSeed: { jm_posters_dismissed: '1' },
    });

    try {
      const inlineScripts = fEnv.doc.querySelectorAll('script:not([src])');
      inlineScripts.forEach((s) => {
        if ((s.getAttribute('type') || '') === 'application/ld+json') return;
        fEnv.runInlineCode(s.textContent, 'feedback-inline.js');
      });

      fEnv.doc.getElementById('fb-name').value = 'Karthik S';
      fEnv.doc.getElementById('fb-entity').value = 'Vertex Labs';
      fEnv.doc.getElementById('fb-track').value = 'SaaS / AI Platform';
      fEnv.doc.getElementById('fb-rating').value = '5';
      fEnv.doc.getElementById('fb-msg').value = 'Clean architecture and fast delivery.';

      fEnv.doc.getElementById('feedback-page-form').dispatchEvent(
        new fEnv.MockEvent('submit', { bubbles: true, cancelable: true })
      );

      const savedReviews = JSON.parse(fEnv.win.localStorage.getItem('jm_vertex_reviews_v1'));
      assert.equal(savedReviews.length, 1);
      assert.equal(savedReviews[0].name, 'Karthik S');
      assert.equal(fEnv.doc.querySelectorAll('#reviews-grid .cy-review-card').length, 1);
    } finally {
      fEnv.cleanup();
    }
  } finally {
    staticSrv.server.close();
  }
});
