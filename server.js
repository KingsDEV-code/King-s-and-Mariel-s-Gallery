require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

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

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'server/uploads')));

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

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SecretGallary API is running. Deploy to Vercel for full functionality.' });
});

app.get('*', (req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SecretGallary static server running on http://localhost:${PORT}`);
    console.log('For full API functionality, deploy to Vercel or run: vercel dev');
  });
}

module.exports = app;
