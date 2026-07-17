const express = require('express');
const path = require('path');
const db = require('./db');
const { renderPublicPage } = require('./render');

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

const USERNAME_RE = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

function now() {
  return new Date().toISOString();
}

// ---------- توفر اسم المستخدم ----------
app.get('/api/availability/:username', (req, res) => {
  const username = req.params.username.toLowerCase();
  if (!USERNAME_RE.test(username)) {
    return res.json({ available: false, reason: 'صيغة الاسم غير صالحة (٣-٣٠ حرفًا، إنجليزي صغير وأرقام وشرطات فقط)' });
  }
  const row = db.prepare('SELECT username FROM pages WHERE username = ?').get(username);
  res.json({ available: !row });
});

// ---------- إنشاء صفحة جديدة ----------
app.post('/api/pages', (req, res) => {
  const { username, editKey, profile, theme, blocks } = req.body || {};
  const uname = String(username || '').toLowerCase();

  if (!USERNAME_RE.test(uname)) {
    return res.status(400).json({ error: 'اسم المستخدم غير صالح' });
  }
  if (!editKey || String(editKey).length < 4) {
    return res.status(400).json({ error: 'رمز التعديل يجب أن يكون ٤ أحرف على الأقل' });
  }
  const existing = db.prepare('SELECT username FROM pages WHERE username = ?').get(uname);
  if (existing) {
    return res.status(409).json({ error: 'اسم المستخدم هذا محجوز بالفعل' });
  }

  const ts = now();
  db.prepare(`
    INSERT INTO pages (username, edit_key, profile, theme, blocks, views, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 0, ?, ?)
  `).run(uname, String(editKey), JSON.stringify(profile), JSON.stringify(theme), JSON.stringify(blocks), ts, ts);

  res.status(201).json({ ok: true, username: uname, url: `/${uname}` });
});

// ---------- تحديث صفحة موجودة (يتطلب رمز التعديل) ----------
app.put('/api/pages/:username', (req, res) => {
  const uname = req.params.username.toLowerCase();
  const { editKey, profile, theme, blocks } = req.body || {};

  const row = db.prepare('SELECT edit_key FROM pages WHERE username = ?').get(uname);
  if (!row) return res.status(404).json({ error: 'الصفحة غير موجودة' });
  if (row.edit_key !== String(editKey || '')) {
    return res.status(403).json({ error: 'رمز التعديل غير صحيح' });
  }

  db.prepare(`
    UPDATE pages SET profile = ?, theme = ?, blocks = ?, updated_at = ?
    WHERE username = ?
  `).run(JSON.stringify(profile), JSON.stringify(theme), JSON.stringify(blocks), now(), uname);

  res.json({ ok: true, username: uname, url: `/${uname}` });
});

// ---------- جلب بيانات صفحة للتعديل (يتطلب رمز التعديل) ----------
app.get('/api/pages/:username/edit', (req, res) => {
  const uname = req.params.username.toLowerCase();
  const editKey = req.query.editKey;

  const row = db.prepare('SELECT * FROM pages WHERE username = ?').get(uname);
  if (!row) return res.status(404).json({ error: 'الصفحة غير موجودة' });
  if (row.edit_key !== String(editKey || '')) {
    return res.status(403).json({ error: 'رمز التعديل غير صحيح' });
  }

  res.json({
    username: row.username,
    profile: JSON.parse(row.profile),
    theme: JSON.parse(row.theme),
    blocks: JSON.parse(row.blocks),
    views: row.views,
  });
});

// ---------- الصفحة العامة المنشورة ----------
app.get('/:username', (req, res, next) => {
  const uname = req.params.username.toLowerCase();
  if (!USERNAME_RE.test(uname)) return next();

  const row = db.prepare('SELECT * FROM pages WHERE username = ?').get(uname);
  if (!row) return res.status(404).send('<h1 style="font-family:sans-serif;text-align:center;margin-top:80px">٤٠٤ — هذه الصفحة غير موجودة</h1>');

  db.prepare('UPDATE pages SET views = views + 1 WHERE username = ?').run(uname);

  const html = renderPublicPage({
    username: row.username,
    profile: JSON.parse(row.profile),
    theme: JSON.parse(row.theme),
    blocks: JSON.parse(row.blocks),
  });
  res.set('Content-Type', 'text/html; charset=utf-8').send(html);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ الخادم يعمل على http://localhost:${PORT}`);
});
