// SecretGallary Main JavaScript

// Loading Screen
window.addEventListener('load', () => {
  setTimeout(() => {
    const screen = document.getElementById('loading-screen');
    if (screen) screen.classList.add('hidden');
  }, 1000);
});

// Floating Particles
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const particleCount = 50;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 20 + 's';
    particle.style.animationDuration = (Math.random() * 20 + 10) + 's';
    container.appendChild(particle);
  }
}
createParticles();

// Navbar scroll effect
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Auth-aware navbar
function updateNavbar() {
  const token = localStorage.getItem('sg_token');
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  const isLoggedIn = !!token;
  const isAdmin = token ? (() => { try { const payload = JSON.parse(atob(token.split('.')[1])); return payload.role === 'admin'; } catch (e) { return false; } })() : false;

  let html = '';
  if (isLoggedIn) {
    html += `<li><a href="index.html">Home</a></li>`;
    html += `<li><a href="about.html">About</a></li>`;
    html += `<li><a href="personal-info.html">Info</a></li>`;
    if (isAdmin) {
      html += `<li><a href="admin-dashboard.html">Dashboard</a></li>`;
      html += `<li><a href="gallery.html">Gallery</a></li>`;
    } else {
      html += `<li><a href="user-dashboard.html">Dashboard</a></li>`;
      html += `<li><a href="gallery.html">Gallery</a></li>`;
    }
    html += `<li><a href="#" onclick="logout()">Logout</a></li>`;
  } else {
    html += `<li><a href="index.html">Home</a></li>`;
    html += `<li><a href="about.html">About</a></li>`;
    html += `<li><a href="personal-info.html">Info</a></li>`;
    html += `<li><a href="signup.html">Sign Up</a></li>`;
    html += `<li><a href="login.html">Login</a></li>`;
    html += `<li><a href="admin-login.html">Admin</a></li>`;
  }
  navLinks.innerHTML = html;
}

window.addEventListener('DOMContentLoaded', updateNavbar);

function logout() {
  if (typeof clearAuth === 'function') {
    clearAuth();
  } else {
    localStorage.removeItem('sg_token');
    localStorage.removeItem('sg_user');
  }
  window.location.href = 'index.html';
}

// Lightbox
function openLightbox(src, type, title, description) {
  const lightbox = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  content.innerHTML = '';

  if (type === 'image') {
    content.innerHTML = `<img src="${src}" alt="${title}">`;
  } else if (type === 'video') {
    content.innerHTML = `<video src="${src}" controls autoplay style="max-width: 100%; max-height: 85vh; border-radius: 12px;"></video>`;
  }

  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  lightbox.classList.remove('active');
  content.innerHTML = '';
  document.body.style.overflow = 'auto';
}

document.getElementById('lightbox').addEventListener('click', (e) => {
  if (e.target === document.getElementById('lightbox')) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Intersection Observer for scroll animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.card, .gallery-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
});

// Download functionality
async function downloadMedia(id) {
  try {
    const token = localStorage.getItem('sg_token');
    const res = await fetch(`/api/download/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `download_${Date.now()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } else {
      alert('Download failed');
    }
  } catch (err) {
    alert('Download failed');
  }
}

// Mobile menu close on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    const nav = document.getElementById('navLinks');
    if (nav) nav.classList.remove('active');
  });
});

// Floating Particles
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const particleCount = 50;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 20 + 's';
    particle.style.animationDuration = (Math.random() * 20 + 10) + 's';
    container.appendChild(particle);
  }
}
createParticles();

// Navbar scroll effect
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Lightbox
function openLightbox(src, type, title, description) {
  const lightbox = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  content.innerHTML = '';

  if (type === 'image') {
    content.innerHTML = `<img src="${src}" alt="${title}">`;
  } else if (type === 'video') {
    content.innerHTML = `<video src="${src}" controls autoplay style="max-width: 100%; max-height: 85vh; border-radius: 12px;"></video>`;
  }

  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  const content = document.getElementById('lightbox-content');
  lightbox.classList.remove('active');
  content.innerHTML = '';
  document.body.style.overflow = 'auto';
}

document.getElementById('lightbox').addEventListener('click', (e) => {
  if (e.target === document.getElementById('lightbox')) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Intersection Observer for scroll animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.card, .gallery-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
});

// Download functionality
async function downloadMedia(id) {
  try {
    const token = localStorage.getItem('sg_token');
    const res = await fetch(`/api/download/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `download_${Date.now()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } else {
      alert('Download failed');
    }
  } catch (err) {
    alert('Download failed');
  }
}

// Mobile menu close on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    const nav = document.getElementById('navLinks');
    if (nav) nav.classList.remove('active');
  });
});
