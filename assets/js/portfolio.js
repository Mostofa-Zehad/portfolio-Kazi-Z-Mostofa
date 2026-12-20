/* ============================================================
   portfolio.js — Kazi Zehad Mostofa Portfolio
   Minimal vanilla JS: fade-in, nav highlighting, mobile menu
   ============================================================ */

(function () {
  'use strict';

  /* ── 0. Dispatch-network background (canvas particle grid) ─ */
  var netCanvas = document.getElementById('bg-network');

  if (netCanvas) {
    var ctx = netCanvas.getContext('2d');
    var netReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var W = 0, H = 0;
    var netRunning = true;

    var ACCENT = '41, 121, 255';
    var ACCENT_2 = '94, 151, 255';
    var LINK_DIST = 140;

    function resizeNet() {
      W = window.innerWidth;
      H = window.innerHeight;
      netCanvas.width = W * dpr;
      netCanvas.height = H * dpr;
      netCanvas.style.width = W + 'px';
      netCanvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.min(70, Math.max(28, Math.round((W * H) / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() < 0.12 ? 2.4 : 1.4,
          accent2: Math.random() < 0.18
        });
      }
    }

    function stepNet() {
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0) n.x = W; else if (n.x > W) n.x = 0;
        if (n.y < 0) n.y = H; else if (n.y > H) n.y = 0;
      }

      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var dx = nodes[a].x - nodes[b].x;
          var dy = nodes[a].y - nodes[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            var alpha = (1 - dist / LINK_DIST) * 0.18;
            ctx.strokeStyle = 'rgba(' + ACCENT + ', ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[a].x, nodes[a].y);
            ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.stroke();
          }
        }
      }

      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        ctx.fillStyle = 'rgba(' + (node.accent2 ? ACCENT_2 : ACCENT) + ', 0.55)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (netRunning && !netReducedMotion) {
        window.requestAnimationFrame(stepNet);
      }
    }

    document.addEventListener('visibilitychange', function () {
      netRunning = document.visibilityState === 'visible';
      if (netRunning && !netReducedMotion) {
        window.requestAnimationFrame(stepNet);
      }
    });

    var resizeNetTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeNetTimer);
      resizeNetTimer = window.setTimeout(function () {
        resizeNet();
        if (netReducedMotion) stepNet();
      }, 200);
    });

    resizeNet();
    stepNet();
  }

  /* ── 1. Scroll-based fade-in via IntersectionObserver ─── */
  const fadeEls = document.querySelectorAll('.fade-in');

  if (fadeEls.length > 0) {
    const fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    fadeEls.forEach(function (el) {
      fadeObserver.observe(el);
    });
  }

  /* ── 2. Navbar active section highlighting ─────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('#navbar .nav-links a, #nav-mobile a');

  if (sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              link.classList.remove('active');
              var href = link.getAttribute('href');
              if (href === '#' + id || href === 'index.html#' + id) {
                link.classList.add('active');
              }
            });
          }
        });
      },
      {
        threshold: 0.25,
        rootMargin: '-60px 0px -40% 0px'
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ── 3. Mobile nav toggle ──────────────────────────────── */
  var hamburger = document.getElementById('nav-hamburger');
  var mobileNav = document.getElementById('nav-mobile');

  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close mobile nav when a link is clicked
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

})();
