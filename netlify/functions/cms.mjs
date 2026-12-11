import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getStore } from '@netlify/blobs';

const CMS_STORE_NAME = 'jm-cms';
const MEDIA_STORE_NAME = 'jm-cms-media';
const AUTH_KEY = 'admin-auth';
const CONTENT_KEY = 'site-content';
const SECRET_KEY = 'session-secret';
const COOKIE_NAME = 'jm_admin_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm']);

const MIME_BY_EXT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
};

const DEFAULT_CONTENT = {
  posters: [],
  studio: [],
  hirings: [],
  works: [],
  cookie: {
    enabled: true,
    text: 'We use essential cookies to keep this site fast and reliable.',
  },
};

function cmsStore() {
  return getStore({ name: CMS_STORE_NAME, consistency: 'strong' });
}

function mediaStore() {
  return getStore({ name: MEDIA_STORE_NAME, consistency: 'strong' });
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...extraHeaders,
    },
  });
}

function parseCookies(req) {
  const header = req.headers.get('cookie') || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function isHttpsRequest(req) {
  const proto = (req.headers.get('x-forwarded-proto') || '').toLowerCase();
  if (proto) return proto === 'https';
  try {
    return new URL(req.url).protocol === 'https:';
  } catch {
    return true;
  }
}

function buildCookieHeader(value, maxAge, isHttps) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAge}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

function constantTimeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derivedHex = crypto.scryptSync(password, salt, 64).toString('hex');
  return constantTimeEqual(derivedHex, expectedHex);
}

async function getSessionSecret() {
  if (process.env.CMS_SESSION_SECRET) {
    return process.env.CMS_SESSION_SECRET;
  }
  const store = cmsStore();
  let secret = await store.get(SECRET_KEY, { type: 'text' });
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    await store.set(SECRET_KEY, secret, { onlyIfNew: true });
    secret = (await store.get(SECRET_KEY, { type: 'text' })) || secret;
  }
  return secret;
}

async function signSessionToken(email) {
  const secret = await getSessionSecret();
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

async function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const secret = await getSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!constantTimeEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || !parsed.email || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return String(parsed.email).trim().toLowerCase();
  } catch {
    return null;
  }
}

async function loadAuthUsers() {
  const data = await cmsStore().get(AUTH_KEY, { type: 'json' });
  return Array.isArray(data) ? data : [];
}

async function saveAuthUsers(users) {
  await cmsStore().setJSON(AUTH_KEY, users);
}

function readBundledSeedContent() {
  const candidates = [
    path.resolve(process.cwd(), 'data', 'site-content.json'),
    path.resolve('/var/task', 'data', 'site-content.json'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // fall through to default
    }
  }
  return DEFAULT_CONTENT;
}

function normalizeContent(c) {
  const src = c && typeof c === 'object' ? c : {};
  return {
    posters: Array.isArray(src.posters) ? src.posters : [],
    studio: Array.isArray(src.studio) ? src.studio : [],
    hirings: Array.isArray(src.hirings) ? src.hirings : [],
    works: Array.isArray(src.works) ? src.works : [],
    cookie:
      src.cookie && typeof src.cookie === 'object'
        ? {
            enabled: src.cookie.enabled !== false,
            text: String(src.cookie.text || DEFAULT_CONTENT.cookie.text),
          }
        : { ...DEFAULT_CONTENT.cookie },
  };
}

async function loadContent() {
  const stored = await cmsStore().get(CONTENT_KEY, { type: 'json' });
  if (stored && typeof stored === 'object') {
    return normalizeContent(stored);
  }
  return normalizeContent(readBundledSeedContent());
}

async function saveContent(content) {
  const normalized = normalizeContent(content);
  await cmsStore().setJSON(CONTENT_KEY, normalized);
  return normalized;
}

function sanitizeUsers(users) {
  return users.map((u) => ({
    email: String(u.email || ''),
    added_by: String(u.added_by || 'system'),
    created_at: u.created_at || null,
  }));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function currentAdminEmail(req, users) {
  const cookies = parseCookies(req);
  const email = await verifySessionToken(cookies[COOKIE_NAME]);
  if (!email) return null;
  const exists = users.some((u) => String(u.email || '').toLowerCase() === email);
  return exists ? email : null;
}

async function readJsonBody(req) {
  try {
    const parsed = await req.json();
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default async (req) => {
  const url = new URL(req.url);
  const action = url.searchParams.get('action') || 'status';
  const https = isHttpsRequest(req);

  if (action === 'public_content') {
    const content = await loadContent();
    return jsonResponse(content, 200);
  }

  if (action === 'media') {
    const key = (url.searchParams.get('key') || '').trim();
    if (!key || key.includes('..') || key.includes('/') || key.includes('\\')) {
      return jsonResponse({ ok: false, error: 'Invalid media key.' }, 400);
    }
    const result = await mediaStore().getWithMetadata(key, { type: 'arrayBuffer' });
    if (!result || !result.data) {
      return jsonResponse({ ok: false, error: 'Media not found.' }, 404);
    }
    const ext = key.split('.').pop()?.toLowerCase() || '';
    const contentType =
      (result.metadata && result.metadata.contentType) ||
      MIME_BY_EXT[ext] ||
      'application/octet-stream';
    return new Response(result.data, {
      status: 200,
      headers: {
        'Content-Type': String(contentType),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const users = await loadAuthUsers();
  const initialized = users.length > 0;

  if (action === 'status') {
    const me = await currentAdminEmail(req, users);
    return jsonResponse({
      ok: true,
      server: true,
      initialized,
      authenticated: me !== null,
      email: me || '',
    });
  }

  if (action === 'setup' && req.method === 'POST') {
    if (initialized) {
      return jsonResponse(
        { ok: false, error: 'Admin access is already configured. Sign in with your email and password.' },
        400
      );
    }
    const body = await readJsonBody(req);
    const setupCode = String(body.setupKey || '').trim();
    const expectedKey = String(process.env.CMS_SETUP_KEY || 'JMVERTEX-SETUP-2026').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!constantTimeEqual(setupCode, expectedKey)) {
      return jsonResponse({ ok: false, error: 'Invalid setup key.' }, 403);
    }
    if (!isValidEmail(email)) {
      return jsonResponse({ ok: false, error: 'Enter a valid email address.' }, 400);
    }
    if (password.length < 6) {
      return jsonResponse({ ok: false, error: 'Password must be at least 6 characters.' }, 400);
    }

    const newUsers = [
      {
        email,
        password_hash: hashPassword(password),
        added_by: 'setup',
        created_at: new Date().toISOString(),
      },
    ];
    await saveAuthUsers(newUsers);
    const token = await signSessionToken(email);
    const content = await loadContent();

    return jsonResponse(
      { ok: true, email, content, users: sanitizeUsers(newUsers) },
      200,
      { 'Set-Cookie': buildCookieHeader(token, SESSION_TTL_SEC, https) }
    );
  }

  if (action === 'login' && req.method === 'POST') {
    if (!initialized) {
      return jsonResponse(
        { ok: false, error: 'Admin account is not set up yet. Complete first-time setup.' },
        400
      );
    }
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    const user = users.find((u) => String(u.email || '').toLowerCase() === email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return jsonResponse({ ok: false, error: 'Invalid email or password.' }, 401);
    }

    const token = await signSessionToken(email);
    const content = await loadContent();
    return jsonResponse(
      { ok: true, email, content, users: sanitizeUsers(users) },
      200,
      { 'Set-Cookie': buildCookieHeader(token, SESSION_TTL_SEC, https) }
    );
  }

  if (action === 'logout') {
    return jsonResponse(
      { ok: true },
      200,
      { 'Set-Cookie': buildCookieHeader('', 0, https) }
    );
  }

  const me = await currentAdminEmail(req, users);
  if (!me) {
    return jsonResponse({ ok: false, error: 'Not authenticated. Please sign in.' }, 401);
  }

  if (action === 'load') {
    const content = await loadContent();
    return jsonResponse({ ok: true, email: me, content, users: sanitizeUsers(users) });
  }

  if (action === 'save_content' && req.method === 'POST') {
    const body = await readJsonBody(req);
    if (!body.content || typeof body.content !== 'object') {
      return jsonResponse({ ok: false, error: 'Invalid content payload.' }, 400);
    }
    const saved = await saveContent(body.content);
    return jsonResponse({ ok: true, content: saved });
  }

  if (action === 'upload' && req.method === 'POST') {
    let formData;
    try {
      formData = await req.formData();
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid multipart upload.' }, 400);
    }
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return jsonResponse({ ok: false, error: 'No valid file uploaded.' }, 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse({ ok: false, error: 'File exceeds 5MB limit.' }, 400);
    }
    const origName = String(file.name || 'upload.png');
    const dotIdx = origName.lastIndexOf('.');
    const ext = dotIdx >= 0 ? origName.slice(dotIdx + 1).toLowerCase() : '';
    if (!ALLOWED_EXTS.has(ext)) {
      return jsonResponse({ ok: false, error: 'Unsupported file format.' }, 400);
    }
    const base = origName
      .slice(0, dotIdx >= 0 ? dotIdx : origName.length)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const filename = `${Date.now()}-${base || 'media'}.${ext}`;
    const contentType = file.type || MIME_BY_EXT[ext] || 'application/octet-stream';
    const buf = await file.arrayBuffer();
    await mediaStore().set(filename, buf, { metadata: { contentType } });
    return jsonResponse({
      ok: true,
      url: `/api/cms?action=media&key=${encodeURIComponent(filename)}`,
    });
  }

  if (action === 'add_user' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!isValidEmail(email)) {
      return jsonResponse({ ok: false, error: 'Enter a valid email address.' }, 400);
    }
    if (password.length < 6) {
      return jsonResponse({ ok: false, error: 'Password must be at least 6 characters.' }, 400);
    }

    const nextUsers = [...users];
    const existingIdx = nextUsers.findIndex((u) => String(u.email || '').toLowerCase() === email);
    if (existingIdx >= 0) {
      nextUsers[existingIdx] = {
        ...nextUsers[existingIdx],
        password_hash: hashPassword(password),
      };
    } else {
      nextUsers.push({
        email,
        password_hash: hashPassword(password),
        added_by: me,
        created_at: new Date().toISOString(),
      });
    }
    await saveAuthUsers(nextUsers);
    return jsonResponse({ ok: true, users: sanitizeUsers(nextUsers) });
  }

  if (action === 'delete_user' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    if (email === me) {
      return jsonResponse({ ok: false, error: 'Cannot remove your own active account.' }, 400);
    }
    const nextUsers = users.filter((u) => String(u.email || '').toLowerCase() !== email);
    await saveAuthUsers(nextUsers);
    return jsonResponse({ ok: true, users: sanitizeUsers(nextUsers) });
  }

  if (action === 'change_password' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const password = String(body.password || '');
    if (password.length < 6) {
      return jsonResponse({ ok: false, error: 'Password must be at least 6 characters.' }, 400);
    }
    const nextUsers = users.map((u) =>
      String(u.email || '').toLowerCase() === me
        ? { ...u, password_hash: hashPassword(password) }
        : u
    );
    await saveAuthUsers(nextUsers);
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ ok: false, error: 'Unknown action.' }, 400);
};
