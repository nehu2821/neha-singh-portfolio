// ============================================================
//  Full Stack Developer Portfolio — Backend (Node.js + Express)
// ============================================================
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Load .env manually (no extra dependency needed)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'admin123';
const DATA_DIR = path.join(__dirname, 'data');
const PROFILE_FILE = path.join(DATA_DIR, 'profile.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');

// ---------- tiny JSON "database" helpers ----------
function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return fallback; }
}
function writeJSON(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file); // atomic write
}
if (!fs.existsSync(MESSAGES_FILE)) writeJSON(MESSAGES_FILE, []);
if (!fs.existsSync(STATS_FILE)) writeJSON(STATS_FILE, { visits: 0 });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Request logger
app.use((req, res, next) => {
  const t = Date.now();
  res.on('finish', () => {
    if (req.path.startsWith('/api')) console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - t}ms)`);
  });
  next();
});

// Simple in-memory rate limiter (per IP)
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const rec = hits.get(req.ip) || { count: 0, start: now };
    if (now - rec.start > windowMs) { rec.count = 0; rec.start = now; }
    rec.count++;
    hits.set(req.ip, rec);
    if (rec.count > max) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
    next();
  };
}

function requireAdmin(req, res, next) {
  const key = req.get('x-admin-key') || '';
  const a = Buffer.from(key), b = Buffer.from(ADMIN_KEY);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  next();
}

// ===================== API ROUTES =====================
app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'running', uptime: Math.round(process.uptime()), time: new Date().toISOString() });
});

app.get('/api/profile', (req, res) => {
  const { projects, ...profile } = readJSON(PROFILE_FILE, {});
  res.json(profile);
});

app.get('/api/projects', (req, res) => {
  const { projects = [] } = readJSON(PROFILE_FILE, {});
  const tag = (req.query.tag || '').toLowerCase();
  res.json(tag && tag !== 'all' ? projects.filter(p => p.tags.includes(tag)) : projects);
});

app.post('/api/visit', (req, res) => {
  const stats = readJSON(STATS_FILE, { visits: 0 });
  stats.visits++;
  writeJSON(STATS_FILE, stats);
  res.json({ visits: stats.visits });
});

app.post('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, max: 5 }), (req, res) => {
  const clean = v => String(v ?? '').trim();
  const name = clean(req.body.name), email = clean(req.body.email);
  const subject = clean(req.body.subject), message = clean(req.body.message);

  // Honeypot field for bots
  if (clean(req.body.website)) return res.json({ ok: true, message: 'Thanks!' });

  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) errors.email = 'Please enter a valid email';
  if (subject.length > 120) errors.subject = 'Subject is too long';
  if (message.length < 10 || message.length > 2000) errors.message = 'Message must be 10–2000 characters';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

  const messages = readJSON(MESSAGES_FILE, []);
  const entry = { id: crypto.randomUUID(), name, email, subject: subject || '(no subject)', message, read: false, createdAt: new Date().toISOString() };
  messages.unshift(entry);
  writeJSON(MESSAGES_FILE, messages);
  console.log(`📩 New message from ${name} <${email}>`);
  res.status(201).json({ ok: true, message: `Thanks ${name}! Your message has been received, I'll reply soon.` });
});

// ---------- Admin ----------
app.get('/api/admin/messages', requireAdmin, (req, res) => {
  const messages = readJSON(MESSAGES_FILE, []);
  const stats = readJSON(STATS_FILE, { visits: 0 });
  res.json({ ok: true, total: messages.length, unread: messages.filter(m => !m.read).length, visits: stats.visits, messages });
});

app.patch('/api/admin/messages/:id/read', requireAdmin, (req, res) => {
  const messages = readJSON(MESSAGES_FILE, []);
  const msg = messages.find(m => m.id === req.params.id);
  if (!msg) return res.status(404).json({ ok: false, error: 'Message nahi mila' });
  msg.read = !msg.read;
  writeJSON(MESSAGES_FILE, messages);
  res.json({ ok: true, read: msg.read });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const messages = readJSON(MESSAGES_FILE, []);
  const next = messages.filter(m => m.id !== req.params.id);
  if (next.length === messages.length) return res.status(404).json({ ok: false, error: 'Message nahi mila' });
  writeJSON(MESSAGES_FILE, next);
  res.json({ ok: true });
});

app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'API route not found' }));

// ===================== FRONTEND =====================
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ ok: false, error: err.type === 'entity.parse.failed' ? 'Invalid JSON' : 'Server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Portfolio running →  http://localhost:${PORT}`);
  console.log(`🔐 Admin panel      →  http://localhost:${PORT}/admin`);
  if (!process.env.ADMIN_KEY) console.log('⚠️  ADMIN_KEY set nahi hai — default "admin123" use ho raha hai. .env mein badlein!\n');
});
