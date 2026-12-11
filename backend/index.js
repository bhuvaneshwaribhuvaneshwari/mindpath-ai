const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Fetch all items ordered by newest first
app.get('/api/items', (req, res) => {
  try {
    const items = db
      .prepare('SELECT * FROM items ORDER BY created_at DESC, id DESC')
      .all();
    res.json(items);
  } catch (err) {
    console.error('Error fetching items:', err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

// Create a new item
app.post('/api/items', (req, res) => {
  const { title, domain, meta, status } = req.body || {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO items (title, domain, meta, status)
      VALUES (?, ?, ?, ?)
    `);

    const info = stmt.run(
      title.trim(),
      typeof domain === 'string' && domain.trim() ? domain.trim() : 'AI / ML Engineer',
      typeof meta === 'string' ? meta.trim() : '',
      typeof status === 'string' && status.trim() ? status.trim() : 'active'
    );

    const created = db
      .prepare('SELECT * FROM items WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    console.error('Error creating item:', err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// Delete an item by ID
app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  try {
    const info = db.prepare('DELETE FROM items WHERE id = ?').run(id);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error('Error deleting item:', err);
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

// Helper to map profile row to camelCase JSON
function formatProfile(row) {
  return {
    studentName: row.student_name,
    domain: row.domain,
    level: row.level,
    streak: row.streak,
    xp: row.xp,
    puzzlesSolvedCount: row.puzzles_solved_count,
    uploadedFileName: row.uploaded_file_name,
    updatedAt: row.updated_at,
  };
}

// Get learner profile
app.get('/api/profile', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(formatProfile(row));
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update learner profile
app.put('/api/profile', (req, res) => {
  const body = req.body || {};
  try {
    const current = db.prepare('SELECT * FROM profile WHERE id = 1').get();

    const studentName =
      typeof body.studentName === 'string' && body.studentName.trim()
        ? body.studentName.trim()
        : current.student_name;
    const domain =
      typeof body.domain === 'string' && body.domain.trim()
        ? body.domain.trim()
        : current.domain;
    const level =
      typeof body.level === 'string' && body.level.trim()
        ? body.level.trim()
        : current.level;
    const streak = Number.isInteger(body.streak) ? body.streak : current.streak;
    const xp = Number.isInteger(body.xp) ? body.xp : current.xp;
    const puzzlesSolvedCount = Number.isInteger(body.puzzlesSolvedCount)
      ? body.puzzlesSolvedCount
      : current.puzzles_solved_count;
    const uploadedFileName =
      typeof body.uploadedFileName === 'string'
        ? body.uploadedFileName.trim()
        : current.uploaded_file_name;

    db.prepare(`
      UPDATE profile
      SET student_name = ?, domain = ?, level = ?, streak = ?, xp = ?, puzzles_solved_count = ?, uploaded_file_name = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(studentName, domain, level, streak, xp, puzzlesSolvedCount, uploadedFileName);

    const updated = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(formatProfile(updated));
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Record solved puzzle (+25 XP, +1 solved, +1 streak at 3 solved)
app.post('/api/profile/puzzle-solved', (req, res) => {
  try {
    const current = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    const nextSolved = current.puzzles_solved_count + 1;
    const nextXp = current.xp + 25;
    const nextStreak = nextSolved === 3 ? current.streak + 1 : current.streak;

    db.prepare(`
      UPDATE profile
      SET xp = ?, puzzles_solved_count = ?, streak = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(nextXp, nextSolved, nextStreak);

    const updated = db.prepare('SELECT * FROM profile WHERE id = 1').get();
    res.json(formatProfile(updated));
  } catch (err) {
    console.error('Error recording solved puzzle:', err);
    res.status(500).json({ error: 'Failed to update puzzle progress' });
  }
});

// Get check-ins ordered newest first
app.get('/api/checkins', (req, res) => {
  try {
    const rows = db
      .prepare('SELECT * FROM checkins ORDER BY created_at DESC, id DESC')
      .all();
    res.json(rows);
  } catch (err) {
    console.error('Error fetching check-ins:', err);
    res.status(500).json({ error: 'Failed to fetch check-ins' });
  }
});

// Analyze and save a daily check-in
app.post('/api/checkins', (req, res) => {
  const { mood, reflection, minutes } = req.body || {};

  if (typeof mood !== 'string' || !mood.trim()) {
    return res.status(400).json({ error: 'mood is required' });
  }

  const parsedMinutes = Number(minutes);
  if (!Number.isFinite(parsedMinutes) || parsedMinutes <= 0) {
    return res.status(400).json({ error: 'minutes must be a positive number' });
  }

  let mode = 'NORMAL FOCUS MODE';
  let risk = 'Burnout Risk: 18% (LOW)';
  let reason = `Great focus and ${parsedMinutes} mins available! Assigned full Supervised ML notes + hands-on Decision Tree lab.`;

  if (parsedMinutes <= 25 || mood === 'Exhausted' || mood === 'Stressed') {
    mode = 'BOUNCE-BACK MODE';
    risk = 'Burnout Risk: 78% (HIGH)';
    reason = `Detected "${mood}" with ${parsedMinutes} mins available. Switching to a 12-min Note-to-Puzzle game so you keep your streak without burnout.`;
  } else if (mood === 'Career_Confused') {
    mode = 'GUIDED CLARITY MODE';
    risk = 'Burnout Risk: 32% (LOW)';
    reason =
      'Skill-gap anxiety detected. Highlighting your next milestone (Supervised ML) and 1 resume-ready mini-project.';
  }

  try {
    const info = db
      .prepare(`
        INSERT INTO checkins (mood, reflection, minutes, mode, risk, reason)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        mood.trim(),
        typeof reflection === 'string' ? reflection.trim() : '',
        parsedMinutes,
        mode,
        risk,
        reason
      );

    const created = db
      .prepare('SELECT * FROM checkins WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    console.error('Error saving check-in:', err);
    res.status(500).json({ error: 'Failed to save check-in' });
  }
});

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function formatUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    domain: row.domain,
    level: row.level,
    createdAt: row.created_at,
  };
}

// Sign up with name, email, and password
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, domain, level } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Full name is required' });
  }
  if (typeof email !== 'string' || !email.trim().includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }
  if (typeof password !== 'string' || password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = hashPassword(password);
    const userDomain =
      typeof domain === 'string' && domain.trim() ? domain.trim() : 'AI / ML Engineer';
    const userLevel =
      typeof level === 'string' && level.trim() ? level.trim() : 'Complete Beginner (0)';

    const info = db
      .prepare(`
        INSERT INTO users (name, email, password_hash, domain, level)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(name.trim(), normalizedEmail, passwordHash, userDomain, userLevel);

    const created = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);

    res.status(201).json({
      message: 'Successfully signed in',
      user: formatUser(created),
    });
  } catch (err) {
    console.error('Error during signup:', err);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Login with email and password
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ error: 'Email address is required' });
  }
  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Sync active profile with the signed-in user's details
    db.prepare(`
      UPDATE profile
      SET student_name = ?, domain = ?, level = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(user.name, user.domain, user.level);

    res.json({
      message: 'Login successful',
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Error during login:', err);
    res.status(500).json({ error: 'Failed to login' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
