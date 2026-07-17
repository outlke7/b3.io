const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(path.join(dataDir, 'pages.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS pages (
    username    TEXT PRIMARY KEY,
    edit_key    TEXT NOT NULL,
    profile     TEXT NOT NULL,
    theme       TEXT NOT NULL,
    blocks      TEXT NOT NULL,
    views       INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL,
    updated_at  TEXT NOT NULL
  )
`);

module.exports = db;
