const pool = require('./pg');
const { requireAuthJWT, requireAdminJWT, hashPassword, comparePassword, signToken } = require('./auth');

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS media (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      filename VARCHAR(255) NOT NULL,
      filepath TEXT NOT NULL,
      public_id TEXT,
      filetype VARCHAR(50) NOT NULL,
      filesize INTEGER,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      key VARCHAR(255) UNIQUE NOT NULL,
      value TEXT
    )
  `);
}

function adminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || 'kingsdev',
    password: process.env.ADMIN_PASSWORD || 'march162024'
  };
}

// Creates or promotes the configured owner account. Safe to run on every boot:
// it never throws when the seeded email is already taken by another account.
async function ensureAdminUser() {
  const { username, password } = adminCredentials();
  const existing = await pool.query('SELECT id, role FROM users WHERE username = $1', [username]);
  if (existing.rows.length > 0) {
    if (existing.rows[0].role !== 'admin') {
      await pool.query('UPDATE users SET role = $1 WHERE id = $2', ['admin', existing.rows[0].id]);
      return { created: false, promoted: true };
    }
    return { created: false, promoted: false };
  }

  const email = `${username}@secretgallary.com`;
  const taken = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
  const adminEmail = taken.rowCount > 0 ? `${username}.admin@secretgallary.com` : email;

  const inserted = await pool.query(
    `INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING id`,
    [username, adminEmail, hashPassword(password), 'admin']
  );
  return { created: inserted.rowCount > 0, promoted: false };
}

async function initAdmin() {
  const { created, promoted } = await ensureAdminUser();
  if (created) console.log('Admin account initialized');
  else if (promoted) console.log('Admin account promoted');

  // Only the configured owner keeps admin access.
  await pool.query("UPDATE users SET role = 'user' WHERE role = 'admin' AND username <> $1", [adminCredentials().username]);
}

async function initCategories() {
  const defaultCategories = ['Nature', 'Portrait', 'Urban', 'Abstract', 'Travel'];
  for (const cat of defaultCategories) {
    try {
      await pool.query('INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [cat]);
    } catch (e) {}
  }
}

async function initSettings() {
  const defaultSettings = [
    ['site_title', 'SecretGallary'],
    ['site_logo', ''],
    ['theme_color', '#8b5cf6']
  ];
  for (const [key, value] of defaultSettings) {
    try {
      await pool.query('INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [key, value]);
    } catch (e) {}
  }
}

async function ensureInitialized() {
  await initDatabase();
  await initAdmin();
  await initCategories();
  await initSettings();
}

module.exports = {
  pool,
  ensureInitialized,
  ensureAdminUser,
  adminCredentials,
  requireAuthJWT,
  requireAdminJWT,
  hashPassword,
  comparePassword,
  signToken
};
