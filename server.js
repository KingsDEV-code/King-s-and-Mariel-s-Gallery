require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Create necessary directories
const dirs = [
  'server/uploads',
  'server/uploads/images',
  'server/uploads/videos',
  'public/css',
  'public/js',
  'public/images',
  'public/videos'
];
dirs.forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'server/uploads')));

// API Routes - try to load the API module
try {
  const apiHandler = require('./api/index');
  app.use('/api', apiHandler);
} catch (err) {
  console.log('API module not available, running in static-only mode:', err.message);
  // Fallback health endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'SecretGallary API is running.' });
  });
}

// EJS view routes
const viewRoutes = [
  { path: '/', view: 'index' },
  { path: '/about', view: 'about' },
  { path: '/personal-info', view: 'personal-info' },
  { path: '/signup', view: 'signup' },
  { path: '/login', view: 'login' },
  { path: '/admin-login', view: 'admin-login' },
  { path: '/user-dashboard', view: 'user-dashboard' },
  { path: '/admin-dashboard', view: 'admin-dashboard' },
  { path: '/gallery', view: 'gallery' }
];

viewRoutes.forEach(route => {
  app.get(route.path, (req, res) => {
    res.render(route.view, { 
      user: null,
      pageTitle: 'SecretGallary',
      pageDescription: 'SecretGallary - Premium Gallery Platform'
    });
  });
});

// Static HTML page routes (fallback for direct .html access)
const staticPages = [
  'index.html', 'about.html', 'personal-info.html', 'signup.html',
  'login.html', 'admin-login.html', 'user-dashboard.html',
  'admin-dashboard.html', 'gallery.html', '404.html'
];
staticPages.forEach(page => {
  app.get('/' + page, (req, res) => {
    res.sendFile(path.join(__dirname, page));
  });
});

// 404 handler
app.get('*', (req, res) => {
  res.status(404).render('404', { 
    user: null,
    pageTitle: '404 - Not Found',
    pageDescription: 'Page not found'
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SecretGallary server running on http://localhost:${PORT}`);
  });
}

module.exports = app;