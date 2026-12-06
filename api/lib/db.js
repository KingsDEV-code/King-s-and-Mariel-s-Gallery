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

async function initAdmin() {
  const adminUsername = process.env.ADMIN_USERNAME || 'kingsdev';
  const adminPassword = process.env.ADMIN_PASSWORD || 'march162024';
  const result = await pool.query('SELECT id, role FROM users WHERE username = $1', [adminUsername]);
  if (result.rows.length === 0) {
    const hashedPassword = hashPassword(adminPassword);
    await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4)',
      [adminUsername, `${adminUsername}@secretgallary.com`, hashedPassword, 'admin']
    );
    console.log('Admin account initialized');
  } else if (result.rows[0].role !== 'admin') {
    await pool.query('UPDATE users SET role = $1 WHERE id = $2', ['admin', result.rows[0].id]);
    console.log('Admin account promoted');
  }

  // Only the configured owner keeps admin access.
  await pool.query("UPDATE users SET role = 'user' WHERE role = 'admin' AND username <> $1", [adminUsername]);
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
  requireAuthJWT,
  requireAdminJWT,
  hashPassword,
  comparePassword,
  signToken
};
