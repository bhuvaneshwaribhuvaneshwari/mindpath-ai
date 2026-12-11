const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for better concurrent read/write performance
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    domain TEXT NOT NULL DEFAULT 'AI / ML Engineer',
    meta TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    student_name TEXT NOT NULL DEFAULT 'Aarav Sharma',
    domain TEXT NOT NULL DEFAULT 'AI / ML Engineer',
    level TEXT NOT NULL DEFAULT 'Complete Beginner (0)',
    streak INTEGER NOT NULL DEFAULT 12,
    xp INTEGER NOT NULL DEFAULT 1450,
    puzzles_solved_count INTEGER NOT NULL DEFAULT 0,
    uploaded_file_name TEXT NOT NULL DEFAULT '',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood TEXT NOT NULL,
    reflection TEXT NOT NULL DEFAULT '',
    minutes INTEGER NOT NULL,
    mode TEXT NOT NULL,
    risk TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    domain TEXT NOT NULL DEFAULT 'AI / ML Engineer',
    level TEXT NOT NULL DEFAULT 'Complete Beginner (0)',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.prepare(`
  INSERT OR IGNORE INTO profile (id, student_name, domain, level, streak, xp, puzzles_solved_count, uploaded_file_name)
  VALUES (1, 'Aarav Sharma', 'AI / ML Engineer', 'Complete Beginner (0)', 12, 1450, 0, '')
`).run();

const { userCount } = db.prepare('SELECT COUNT(*) AS userCount FROM users').get();
if (userCount === 0) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync('password123', salt, 64).toString('hex');
  db.prepare(`
    INSERT INTO users (name, email, password_hash, domain, level)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    'Aarav Sharma',
    'aarav.sharma@college.edu',
    `${salt}:${hash}`,
    'AI / ML Engineer',
    'Complete Beginner (0)'
  );
}

const { count } = db.prepare('SELECT COUNT(*) AS count FROM items').get();

if (count === 0) {
  const seed = db.prepare(`
    INSERT INTO items (title, domain, meta, status)
    VALUES (@title, @domain, @meta, @status)
  `);

  const seedRows = [
    {
      title: '1. Python & Data Foundations',
      domain: 'AI / ML Engineer',
      meta: 'Verified Notes • 18/18 Topics',
      status: 'completed',
    },
    {
      title: '2. Supervised ML & Decision Trees',
      domain: 'AI / ML Engineer',
      meta: 'Active Module • 9/14 Topics Covered',
      status: 'active',
    },
  ];

  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      seed.run(row);
    }
  });

  insertMany(seedRows);
}

module.exports = db;
