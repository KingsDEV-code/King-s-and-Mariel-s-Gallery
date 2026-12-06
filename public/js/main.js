/* ==========================================================================
   SecretGallary — Interaction & Motion Layer
   Keeps every behaviour that existed before, adds smoother choreography.
   ========================================================================== */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------
     Shared auth / upload helpers
     ------------------------------------------------------------------ */
  window.apiHeaders = function (extra) {
    var token = localStorage.getItem('sg_token');
    var headers = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
    if (token) headers.Authorization = 'Bearer ' + token;
    return headers;
  };

  window.fileToBase64 = function (file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Redirects anonymous visitors to login and non-admins to the admin portal.
  // Returns false when a redirect was started.
  window.requireAuth = function (adminOnly) {
    var token = localStorage.getItem('sg_token');
    var role = null;
    if (token) {
      try {
        role = JSON.parse(atob(token.split('.')[1])).role;
      } catch (err) {
        role = null;
      }
    }
    var staticMode = /\.html$/.test(window.location.pathname);
    var route = function (name) { return staticMode ? name + '.html' : name; };
    if (!token) {
      window.location.href = route('/login');
      return false;
    }
    if (adminOnly && role !== 'admin') {
      window.location.href = route('/admin-login');
      return false;
    }
    return true;
  };

  /* ------------------------------------------------------------------
     Loading screen
     ------------------------------------------------------------------ */
  function hideLoader() {
    var screen = document.getElementById('loading-screen');
    if (!screen || screen.classList.contains('hidden')) return;
    screen.classList.add('hidden');
    setTimeout(function () {
      if (screen.parentNode) screen.parentNode.removeChild(screen);
    }, 900);
  }

  window.addEventListener('load', function () {
    setTimeout(hideLoader, reduceMotion ? 0 : 450);
  });
  // Safety net: never leave the page behind the curtain.
  setTimeout(hideLoader, 2600);

  /* ------------------------------------------------------------------
     Ambient light motes
     ------------------------------------------------------------------ */
  function createParticles() {
    var container = document.getElementById('particles');
    if (!container || reduceMotion) return;
    var count = window.innerWidth < 720 ? 7 : 14;
    for (var i = 0; i < count; i++) {
      var mote = document.createElement('span');
      mote.className = 'particle';
      var size = 2 + Math.random() * 4;
      mote.style.width = size + 'px';
      mote.style.height = size + 'px';
      mote.style.left = Math.random() * 100 + '%';
      mote.style.top = '100%';
      mote.style.animationDelay = Math.random() * 18 + 's';
      mote.style.animationDuration = 18 + Math.random() * 22 + 's';
      container.appendChild(mote);
    }
  }
  createParticles();

  /* ------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------ */
  var revealSelectors = [
    '.card',
    '.gallery-item',
    '.stat-card',
    '.feature-card',
    '.timeline-item',
    '.form-container',
    '.cta-band',
    '.section-title',
    '.section-subtitle',
    '.hero-stats'
  ].join(',');

  var revealObserver = null;

  function prepareReveal(el) {
    if (!el || el.dataset.revealReady === '1') return;
    if (el.classList.contains('form-container')) return;
    el.dataset.revealReady = '1';
    el.classList.add('reveal');

    var siblings = el.parentElement
      ? Array.prototype.filter.call(el.parentElement.children, function (node) {
          return node.classList && node.classList.contains('reveal');
        })
      : [];
    var index = siblings.indexOf(el);
    if (index > 0) {
      el.style.setProperty('--reveal-delay', Math.min(index * 70, 280) + 'ms');
    }

    if (!revealObserver) {
      el.classList.add('in');
    } else {
      revealObserver.observe(el);
    }
  }

  function tagReveals(root) {
    if (reduceMotion) return;
    var scope = root && root.querySelectorAll ? root : document;
    if (scope.matches && scope.matches(revealSelectors)) prepareReveal(scope);
    var nodes = scope.querySelectorAll(revealSelectors);
    for (var i = 0; i < nodes.length; i++) prepareReveal(nodes[i]);
  }

  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
  }

  document.addEventListener('DOMContentLoaded', function () {
    tagReveals(document);

    // Content injected later (gallery pages, dashboards) reveals as it appears.
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          for (var i = 0; i < mutation.addedNodes.length; i++) {
            var node = mutation.addedNodes[i];
            if (node.nodeType === 1) tagReveals(node);
          }
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  });

  /* ------------------------------------------------------------------
     Navbar
     ------------------------------------------------------------------ */
  var navbar = document.getElementById('navbar');
  var lastScroll = 0;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (navbar) navbar.classList.toggle('scrolled', y > 40);
    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      progressBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    lastScroll = y;
  }

  // Slim reading-progress line
  var progressBar = null;
  if (!reduceMotion) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navScrim = document.createElement('div');
  navScrim.className = 'nav-scrim';
  navScrim.addEventListener('click', closeMenu);
  document.body.appendChild(navScrim);

  function closeMenu() {
    var links = document.getElementById('navLinks');
    if (links) links.classList.remove('active');
    document.body.classList.remove('menu-open');
    var toggle = document.querySelector('.nav-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  window.toggleMobileMenu = function () {
    var links = document.getElementById('navLinks');
    if (!links) return;
    var open = !links.classList.contains('active');
    links.classList.toggle('active', open);
    document.body.classList.toggle('menu-open', open);
    var toggle = document.querySelector('.nav-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  document.addEventListener('click', function (e) {
    var links = document.getElementById('navLinks');
    if (!links || !links.classList.contains('active')) return;
    if (e.target.closest && e.target.closest('#navLinks a')) {
      closeMenu();
      return;
    }
    if (!e.target.closest || !e.target.closest('.navbar')) closeMenu();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMenu();
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------
     Auth-aware navbar (kept from the original behaviour)
     ------------------------------------------------------------------ */
  function updateNavbar() {
    var token = localStorage.getItem('sg_token');
    var navLinks = document.getElementById('navLinks');
    if (!navLinks) return;

    var isLoggedIn = !!token;
    var isAdmin = false;
    if (token) {
      try {
        isAdmin = JSON.parse(atob(token.split('.')[1])).role === 'admin';
      } catch (err) {
        isAdmin = false;
      }
    }

    var path = window.location.pathname.replace(/\/$/, '') || '/';
    // Legacy static pages (deployed by Vercel) need .html targets; the
    // Express-served routes use clean URLs.
    var staticMode = /\.html$/.test(path);
    var href = function (route) {
      if (!staticMode) return route;
      return route === '/' ? '/index.html' : route + '.html';
    };
    var links = [
      { href: href('/'), label: 'Home' },
      { href: href('/about'), label: 'About' },
      { href: href('/personal-info'), label: 'Info' }
    ];

    if (isLoggedIn) {
      links.push({ href: href(isAdmin ? '/admin-dashboard' : '/user-dashboard'), label: 'Dashboard' });
      links.push({ href: href('/gallery'), label: 'Gallery' });
    } else {
      links.push({ href: href('/signup'), label: 'Sign Up' });
      links.push({ href: href('/login'), label: 'Login' });
      links.push({ href: href('/admin-login'), label: 'Admin' });
    }

    var html = links
      .map(function (link) {
        var current = link.href === path ? ' aria-current="page"' : '';
        return '<li><a href="' + link.href + '"' + current + '>' + link.label + '</a></li>';
      })
      .join('');

    if (isLoggedIn) html += '<li><a href="#" onclick="logout()">Logout</a></li>';

    navLinks.innerHTML = html;
  }

  window.addEventListener('DOMContentLoaded', updateNavbar);

  window.logout = function () {
    if (typeof window.clearAuth === 'function') {
      window.clearAuth();
    } else {
      localStorage.removeItem('sg_token');
      localStorage.removeItem('sg_user');
    }
    fetch('/api/auth/logout', { method: 'POST' }).catch(function () {});
    window.location.href = '/';
  };

  /* ------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  var lightboxContent = document.getElementById('lightbox-content');
  var lightboxTimer = null;

  window.openLightbox = function (src, type, title, description) {
    if (!lightbox || !lightboxContent) return;
    clearTimeout(lightboxTimer);
    var safeTitle = title || '';

    if (type === 'video') {
      lightboxContent.innerHTML =
        '<video src="' + src + '" controls autoplay playsinline></video>';
    } else {
      lightboxContent.innerHTML = '<img src="' + src + '" alt="' + safeTitle + '">';
    }

    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeLightbox = function () {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lightboxTimer = setTimeout(function () {
      if (lightboxContent) lightboxContent.innerHTML = '';
    }, 450);
  };

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) window.closeLightbox();
    });
  }

  /* ------------------------------------------------------------------
     Smooth anchors
     ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href === '#' || href === '#!') return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ------------------------------------------------------------------
     Pointer glow + card spotlight (desktop only)
     ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    var glowX = window.innerWidth / 2;
    var glowY = window.innerHeight / 2;
    var targetX = glowX;
    var targetY = glowY;
    var glowActive = false;

    window.addEventListener(
      'pointermove',
      function (e) {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!glowActive) {
          glowActive = true;
          document.body.classList.add('has-cursor');
        }

        var card = e.target.closest ? e.target.closest('.card') : null;
        if (card) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width) * 100 + '%');
          card.style.setProperty('--my', ((e.clientY - rect.top) / rect.height) * 100 + '%');
        }
      },
      { passive: true }
    );

    (function animateGlow() {
      glowX += (targetX - glowX) * 0.12;
      glowY += (targetY - glowY) * 0.12;
      glow.style.transform =
        'translate3d(' + (glowX - 210) + 'px, ' + (glowY - 210) + 'px, 0)';
      requestAnimationFrame(animateGlow);
    })();
  }

  /* ------------------------------------------------------------------
     Hero parallax
     ------------------------------------------------------------------ */
  var hero = document.querySelector('.hero');
  var heroVisual = document.querySelector('.hero-visual');

  if (hero && heroVisual && finePointer && !reduceMotion) {
    var px = 0;
    var py = 0;
    var tx = 0;
    var ty = 0;

    hero.addEventListener(
      'pointermove',
      function (e) {
        var rect = hero.getBoundingClientRect();
        tx = ((e.clientX - rect.left) / rect.width - 0.5) * 26;
        ty = ((e.clientY - rect.top) / rect.height - 0.5) * 22;
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', function () {
      tx = 0;
      ty = 0;
    });

    (function animateHero() {
      px += (tx - px) * 0.08;
      py += (ty - py) * 0.08;
      heroVisual.style.transform = 'translate3d(' + px + 'px, ' + py + 'px, 0)';
      requestAnimationFrame(animateHero);
    })();
  }

  /* ------------------------------------------------------------------
     Download helper (unchanged behaviour)
     ------------------------------------------------------------------ */
  window.downloadMedia = async function (id) {
    try {
      var token = localStorage.getItem('sg_token');
      var res = await fetch('/api/download/' + id, {
        headers: { Authorization: 'Bearer ' + token }
      });
      if (!res.ok) {
        alert('Download failed');
        return;
      }
      var blob = await res.blob();
      var url = window.URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'download_' + Date.now();
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Download failed');
    }
  };

  /* ------------------------------------------------------------------
     Mobile menu closes when a nav link is chosen
     ------------------------------------------------------------------ */
  document.querySelectorAll('.nav-links a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });
})();
