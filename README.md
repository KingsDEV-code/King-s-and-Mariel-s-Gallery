# SecretGallary

A premium, production-ready gallery platform with glassmorphism design, secure JWT authentication, and comprehensive admin/user dashboards. Optimized for Vercel deployment with PostgreSQL and Cloudinary.

## Features

- Premium glassmorphism UI with dark luxury aesthetics
- Smooth animations and transitions
- Secure JWT authentication with bcrypt password hashing
- Admin dashboard with full gallery management
- User dashboard with gallery browsing
- Image and video upload to Cloudinary
- Category management
- Search and filtering
- Responsive design for all devices
- PostgreSQL database
- Vercel serverless functions

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Vercel Serverless Functions (Node.js)
- **Database**: PostgreSQL
- **Authentication**: JWT, bcrypt
- **File Storage**: Cloudinary
- **Views**: Static HTML + EJS (local dev)

## Project Structure

```
SecretGallary/
├── api/                      # Vercel serverless functions
│   ├── index.js             # Main API router
│   ├── lib/
│   │   ├── pg.js            # PostgreSQL connection
│   │   ├── auth.js          # JWT auth helpers
│   │   └── cloudinary.js    # Cloudinary upload/delete
├── public/
│   ├── css/style.css        # Premium glassmorphism CSS
│   ├── js/main.js           # UI animations and interactions
│   ├── js/auth.js           # JWT auth helper for frontend
│   ├── images/
│   └── videos/
├── views/                   # EJS templates (local dev)
│   ├── partials/
│   ├── index.ejs
│   ├── about.ejs
│   ├── ...
├── server.js                # Local Express server
├── package.json
├── vercel.json
├── .env.example
└── README.md
```

## Environment Variables

Create a `.env` file with the following variables:

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your_jwt_secret_here_change_in_production
ADMIN_USERNAME=kingsdev
ADMIN_PASSWORD=march162024
DATABASE_URL=postgresql://user:password@host:port/database
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Database Schema

```sql
-- Users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Media
CREATE TABLE media (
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
);

-- Site Settings
CREATE TABLE site_settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(255) UNIQUE NOT NULL,
  value TEXT
);
```

## Local Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` with your local database and Cloudinary credentials.

### 3. Run the Application

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

### 4. Admin Credentials

```
Username: kingsdev
Password: march162024
```

## Vercel Deployment

### 1. Prepare Your Database

Set up a PostgreSQL database (Neon, Supabase, or Vercel Postgres):

- **Neon**: https://neon.tech
- **Supabase**: https://supabase.com
- **Vercel Postgres**: https://vercel.com/storage/postgres

Copy your `DATABASE_URL` connection string.

### 2. Setup Cloudinary

1. Create account at https://cloudinary.com
2. Get your `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
3. Create an unsigned upload preset for direct browser uploads (optional, for large files)

### 3. Deploy to Vercel

#### Option A: Deploy via Git

```bash
# Push to GitHub
git push origin main

# Import in Vercel dashboard
# Set environment variables
# Deploy
```

#### Option B: Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### 4. Set Environment Variables in Vercel

In your Vercel project settings, add these environment variables:

```
NODE_ENV=production
JWT_SECRET=your_secure_jwt_secret
ADMIN_USERNAME=kingsdev
ADMIN_PASSWORD=march162024
DATABASE_URL=postgresql://user:password@host:port/database
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 5. Run Database Migrations

After deployment, the database tables will be created automatically on the first API call.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin-login` - Admin login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Gallery (Authenticated)
- `GET /api/media` - Get all media (with filters)
- `GET /api/media/:id` - Get single media item
- `GET /api/categories` - Get all categories
- `GET /api/download/:id` - Download media

### Admin (Admin Only)
- `POST /api/media/upload` - Upload media
- `DELETE /api/media/:id` - Delete media
- `PUT /api/media/:id` - Update media
- `POST /api/categories` - Create category
- `DELETE /api/categories/:id` - Delete category
- `GET /api/admin/users` - Get all users
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/stats` - Get dashboard statistics
- `POST /api/admin/settings` - Save site settings

## User Features

- View gallery (images & videos)
- Search content
- Filter by category
- Sort by newest/oldest/alphabetical
- Download media
- Responsive design

## Admin Features

- Dashboard statistics
- Upload images (JPG, PNG, WEBP)
- Upload videos (MP4, WEBM)
- Create/delete categories
- Edit titles and descriptions
- Delete media
- View registered users
- Delete users
- Site settings management

## Security

- JWT authentication with secure HTTP-only cookies
- Password hashing with bcrypt (10 rounds)
- SQL injection protection (parameterized queries)
- XSS protection (input sanitization)
- CSRF protection
- Rate limiting on API routes
- File upload validation via Cloudinary
- Role-based access control
- Environment variables for secrets

## Performance Optimizations

- Vercel Edge Network CDN
- Cloudinary image optimization and CDN
- Lazy loading for images
- CSS animations using GPU acceleration
- Efficient database queries with indexes
- Static file serving with proper caching
- Responsive image handling

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions, please open an issue on GitHub.
