const { Readable } = require('stream');
const { requireAuthJWT, requireAdminJWT } = require('./lib/auth');
const { pool, ensureInitialized, hashPassword, comparePassword, signToken } = require('./lib/db');
const { uploadToCloudinary, deleteFromCloudinary } = require('./lib/cloudinary');

ensureInitialized().catch(console.error);

function parseBody(req) {
  return new Promise((resolve, reject) => {
    if (!req.body || req.body === '') {
      return resolve({});
    }
    if (typeof req.body === 'object') {
      return resolve(req.body);
    }
    try {
      resolve(JSON.parse(req.body));
    } catch (e) {
      reject(new Error('Invalid JSON'));
    }
  });
}

module.exports = async (req, res) => {
  const { method, url } = req;
  const path = url.split('?')[0];
  const segments = path.replace(/^\/api\/?/, '').split('/').filter(Boolean);

  // Shorter aliases used by the EJS views and the static .html pages.
  if (method === 'POST' && segments[0] === 'signup') {
    req.body = await parseBody(req);
    return handleSignup(req, res);
  }
  if (method === 'POST' && segments[0] === 'login') {
    req.body = await parseBody(req);
    return handleLogin(req, res);
  }
  if (method === 'POST' && segments[0] === 'admin-login') {
    req.body = await parseBody(req);
    return handleAdminLogin(req, res);
  }
  if (segments[0] === 'admin' && segments[1] === 'upload' && method === 'POST') {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleUpload(req, res);
  }
  if (segments[0] === 'admin' && segments[1] === 'media' && method === 'DELETE' && segments[2]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteMedia(req, res, segments[2]);
  }
  if (segments[0] === 'admin' && segments[1] === 'media' && method === 'PUT' && segments[2]) {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleUpdateMedia(req, res, segments[2]);
  }
  if (segments[0] === 'admin' && segments[1] === 'categories' && method === 'POST') {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleCreateCategory(req, res);
  }
  if (segments[0] === 'admin' && segments[1] === 'categories' && method === 'DELETE' && segments[2]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteCategory(req, res, segments[2]);
  }
  if (segments[0] === 'admin' && segments[1] === 'users' && method === 'DELETE' && segments[2]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteUser(req, res, segments[2]);
  }

  if (segments[0] === 'auth' && method === 'POST' && segments[1] === 'signup') {
    req.body = await parseBody(req);
    return handleSignup(req, res);
  }
  if (segments[0] === 'auth' && method === 'POST' && segments[1] === 'login') {
    req.body = await parseBody(req);
    return handleLogin(req, res);
  }
  if (segments[0] === 'auth' && method === 'POST' && segments[1] === 'admin-login') {
    req.body = await parseBody(req);
    return handleAdminLogin(req, res);
  }
  if (segments[0] === 'auth' && method === 'POST' && segments[1] === 'logout') {
    return handleLogout(req, res);
  }
  if (segments[0] === 'auth' && method === 'GET' && segments[1] === 'me') {
    return handleMe(req, res);
  }
  if (segments[0] === 'media' && method === 'GET' && !segments[1]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    return handleGetMedia(req, res);
  }
  if (segments[0] === 'media' && method === 'GET' && segments[1] && segments[1] !== 'upload') {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    return handleGetMediaById(req, res, segments[1]);
  }
  if (segments[0] === 'media' && method === 'POST' && segments[1] === 'upload') {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleUpload(req, res);
  }
  if (segments[0] === 'media' && method === 'DELETE' && segments[1]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteMedia(req, res, segments[1]);
  }
  if (segments[0] === 'media' && method === 'PUT' && segments[1]) {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleUpdateMedia(req, res, segments[1]);
  }
  if (segments[0] === 'categories' && method === 'GET') {
    return handleGetCategories(req, res);
  }
  if (segments[0] === 'categories' && method === 'POST') {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleCreateCategory(req, res);
  }
  if (segments[0] === 'categories' && method === 'DELETE' && segments[1]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteCategory(req, res, segments[1]);
  }
  if (segments[0] === 'admin' && segments[1] === 'users' && method === 'GET') {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleGetUsers(req, res);
  }
  if (segments[0] === 'admin' && segments[1] === 'users' && method === 'DELETE' && segments[2]) {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleDeleteUser(req, res, segments[2]);
  }
  if (segments[0] === 'admin' && segments[1] === 'stats' && method === 'GET') {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleAdminStats(req, res);
  }
  if (segments[0] === 'admin' && segments[1] === 'settings' && method === 'POST') {
    req.body = await parseBody(req);
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    const adminErr = requireAdminJWT(req, res);
    if (adminErr) return adminErr;
    return handleSaveSettings(req, res);
  }
  if (segments[0] === 'download' && segments[1] && method === 'GET') {
    const authErr = requireAuthJWT(req, res);
    if (authErr) return authErr;
    return handleDownload(req, res, segments[1]);
  }

  return res.status(404).json({ error: 'Not found' });
};

async function handleSignup(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const adminUsername = process.env.ADMIN_USERNAME || 'kingsdev';
    if (String(username).toLowerCase() === adminUsername.toLowerCase()) {
      return res.status(400).json({ error: 'Username not available' });
    }
    const hashed = hashPassword(password);
    const result = await pool.query(
      'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email, role',
      [username, email, hashed]
    );
    const user = result.rows[0];
    const token = signToken({ id: user.id, username: user.username, email: user.email, role: user.role });
    return res.status(201).json({ success: true, token, user, redirect: '/user-dashboard.html' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    return res.status(500).json({ error: 'Registration failed' });
  }
}

async function handleLogin(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];
    if (!user || !comparePassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    const token = signToken({ id: user.id, username: user.username, email: user.email, role: user.role });
    const redirect = user.role === 'admin' ? '/admin-dashboard.html' : '/user-dashboard.html';
    return res.json({ success: true, token, user: { id: user.id, username: user.username, email: user.email, role: user.role }, redirect });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
}

async function handleAdminLogin(req, res) {
  try {
    const { username, password } = req.body;
    const adminUsername = process.env.ADMIN_USERNAME || 'kingsdev';
    const adminPassword = process.env.ADMIN_PASSWORD || 'march162024';
    if (username !== adminUsername || password !== adminPassword) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }
    const hashed = hashPassword(adminPassword);
    let result = await pool.query('SELECT * FROM users WHERE username = $1', [adminUsername]);
    let user = result.rows[0];
    if (!user) {
      result = await pool.query(
        'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role',
        [adminUsername, `${adminUsername}@secretgallary.com`, hashed, 'admin']
      );
      user = result.rows[0];
    } else if (user.role !== 'admin') {
      // Only the configured owner holds the admin role.
      await pool.query('UPDATE users SET role = $1, password = $2 WHERE id = $3', ['admin', hashed, user.id]);
      user.role = 'admin';
    }
    const token = signToken({ id: user.id, username: user.username, email: user.email, role: user.role });
    return res.json({ success: true, token, user: { id: user.id, username: user.username, email: user.email, role: user.role }, redirect: '/admin-dashboard.html' });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
}

async function handleLogout(req, res) {
  return res.json({ success: true, redirect: '/' });
}

async function handleMe(req, res) {
  return res.json({ user: req.user });
}

async function handleGetMedia(req, res) {
  try {
    const { category, search, sort = 'newest', limit = 20, offset = 0 } = req.query;
    let query = `
      SELECT m.*, c.name as category_name, u.username as uploaded_by_name
      FROM media m
      LEFT JOIN categories c ON m.category_id = c.id
      LEFT JOIN users u ON m.uploaded_by = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (category) {
      paramCount++;
      query += ` AND c.name = $${paramCount}`;
      params.push(category);
    }
    if (search) {
      paramCount++;
      query += ` AND (m.title ILIKE $${paramCount} OR m.description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (sort === 'newest') {
      query += ' ORDER BY m.created_at DESC';
    } else if (sort === 'oldest') {
      query += ' ORDER BY m.created_at ASC';
    } else if (sort === 'alpha') {
      query += ' ORDER BY m.title ASC';
    }

    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(parseInt(limit));
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(parseInt(offset));

    const result = await pool.query(query, params);
    return res.json({ media: result.rows, hasMore: result.rows.length === parseInt(limit) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch media' });
  }
}

async function handleGetMediaById(req, res, id) {
  try {
    const result = await pool.query(`
      SELECT m.*, c.name as category_name, u.username as uploaded_by_name
      FROM media m
      LEFT JOIN categories c ON m.category_id = c.id
      LEFT JOIN users u ON m.uploaded_by = u.id
      WHERE m.id = $1
    `, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Media not found' });
    }
    return res.json({ media: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch media' });
  }
}

async function handleGetCategories(req, res) {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    return res.json({ categories: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch categories' });
  }
}

async function handleCreateCategory(req, res) {
  try {
    const { name } = req.body;
    await pool.query('INSERT INTO categories (name) VALUES ($1)', [name]);
    return res.json({ success: true });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Category already exists' });
    }
    return res.status(500).json({ error: 'Failed to create category' });
  }
}

async function handleDeleteCategory(req, res, id) {
  try {
    await pool.query('DELETE FROM categories WHERE id = $1', [id]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Delete failed' });
  }
}

async function handleUpload(req, res) {
  try {
    const { title, description, category_id, images, videos } = req.body;
    const uploaded = [];

    const uploadItems = [
      ...(images || []).map(file => ({ ...file, fieldname: 'image' })),
      ...(videos || []).map(file => ({ ...file, fieldname: 'video' }))
    ];

    for (const file of uploadItems) {
      const base64Data = file.base64.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');
      const folder = file.fieldname === 'image' ? 'secretgallary/images' : 'secretgallary/videos';
      const result = await uploadToCloudinary(buffer, file.filename || `media-${Date.now()}`, folder);
      const relativePath = result.secure_url;
      const publicId = result.public_id;

      await pool.query(
        'INSERT INTO media (title, description, filename, filepath, public_id, filetype, filesize, category_id, uploaded_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [title || file.filename, description || '', file.filename, relativePath, publicId, file.fieldname === 'image' ? 'image' : 'video', buffer.length, category_id || null, req.user.id]
      );
      uploaded.push({ title, description, filepath: relativePath, filetype: file.fieldname === 'image' ? 'image' : 'video' });
    }

    return res.json({ success: true, uploaded });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Upload failed' });
  }
}

async function handleDeleteMedia(req, res, id) {
  try {
    const result = await pool.query('SELECT * FROM media WHERE id = $1', [id]);
    const media = result.rows[0];
    if (!media) {
      return res.status(404).json({ error: 'Media not found' });
    }
    if (media.public_id) {
      try {
        await deleteFromCloudinary(media.public_id, media.filetype === 'video' ? 'video' : 'image');
      } catch (e) {
        console.error('Cloudinary delete error:', e);
      }
    }
    await pool.query('DELETE FROM media WHERE id = $1', [id]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Delete failed' });
  }
}

async function handleUpdateMedia(req, res, id) {
  try {
    const { title, description, category_id } = req.body;
    await pool.query('UPDATE media SET title = $1, description = $2, category_id = $3 WHERE id = $4',
      [title, description, category_id, id]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Update failed' });
  }
}

async function handleGetUsers(req, res) {
  try {
    const result = await pool.query('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC');
    return res.json({ users: result.rows });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
}

async function handleDeleteUser(req, res, id) {
  try {
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Delete failed' });
  }
}

async function handleAdminStats(req, res) {
  try {
    const userCount = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = $1', ['user']);
    const imageCount = await pool.query('SELECT COUNT(*) as count FROM media WHERE filetype = $1', ['image']);
    const videoCount = await pool.query('SELECT COUNT(*) as count FROM media WHERE filetype = $1', ['video']);
    const recentUploads = await pool.query(`
      SELECT m.*, u.username as uploaded_by_name
      FROM media m
      LEFT JOIN users u ON m.uploaded_by = u.id
      ORDER BY m.created_at DESC
      LIMIT 10
    `);

    return res.json({
      stats: {
        totalUsers: parseInt(userCount.rows[0].count),
        totalImages: parseInt(imageCount.rows[0].count),
        totalVideos: parseInt(videoCount.rows[0].count),
        storageUsage: 0
      },
      recentUploads: recentUploads.rows
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
}

async function handleSaveSettings(req, res) {
  try {
    const { site_title, theme_color } = req.body;
    if (site_title) {
      await pool.query('UPDATE site_settings SET value = $1 WHERE key = $2', [site_title, 'site_title']);
    }
    if (theme_color) {
      await pool.query('UPDATE site_settings SET value = $1 WHERE key = $2', [theme_color, 'theme_color']);
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save settings' });
  }
}

async function handleDownload(req, res, id) {
  try {
    const result = await pool.query('SELECT * FROM media WHERE id = $1', [id]);
    const media = result.rows[0];
    if (!media) {
      return res.status(404).json({ error: 'Media not found' });
    }

    // Proxy the file so the browser downloads it without a cross-origin redirect.
    const upstream = await fetch(media.filepath);
    if (!upstream.ok || !upstream.body) {
      return res.status(502).json({ error: 'Download failed' });
    }

    const extMatch = media.filepath.match(/\.([a-z0-9]{2,5})(?:$|\?)/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : (media.filetype === 'video' ? 'mp4' : 'jpg');
    const safeName = (media.title || 'secretgallary')
      .replace(/[^a-z0-9._-]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'secretgallary';

    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}.${ext}"`);
    Readable.fromWeb(upstream.body).pipe(res);
    return;
  } catch (err) {
    return res.status(500).json({ error: 'Download failed' });
  }
}