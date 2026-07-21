/**
 * MovieVerse / CHITRAMEE — Premium UI System v5
 * Custom cursor · Page loader · Hero slider · 3D cards · Scroll FX
 */
;(function() {
  'use strict';

  /* ── Helpers ───────────────────────────────────────────── */
  const qs  = (s, ctx = document) => ctx.querySelector(s);
  const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const on  = (el, ev, fn) => el && el.addEventListener(ev, fn, { passive: true });

  /* ── 1. INJECT BACKGROUND LAYERS ───────────────────────── */
  function injectBg() {
    // Aurora bg
    const aurora = document.createElement('div');
    aurora.className = 'pm-aurora-bg';
    document.body.insertBefore(aurora, document.body.firstChild);

    // Noise overlay
    const noise = document.createElement('div');
    noise.className = 'pm-noise-overlay';
    document.body.insertBefore(noise, document.body.firstChild);

    // Blobs
    [1,2,3].forEach(i => {
      const b = document.createElement('div');
      b.className = `pm-blob pm-blob-${i}`;
      document.body.insertBefore(b, document.body.firstChild);
    });
  }

  /* ── 2. PAGE LOADER ────────────────────────────────────── */
  function initLoader() {
    const loader = document.createElement('div');
    loader.id = 'pm-loader';
    loader.innerHTML = `
      <div class="pm-loader-reel">
        <i class="ri-film-fill pm-loader-icon"></i>
      </div>
      <div class="pm-loader-bar"><div class="pm-loader-bar-fill"></div></div>
      <span class="pm-loader-text">Loading Cinema</span>
    `;
    document.body.insertBefore(loader, document.body.firstChild);

    const hideLoader = () => {
      setTimeout(() => loader.classList.add('hidden'), 500);
      setTimeout(() => loader.remove(), 1200);
    };

    if (document.readyState === 'complete') {
      hideLoader();
    } else {
      window.addEventListener('load', hideLoader);
      setTimeout(hideLoader, 3000); // Failsafe timeout
    }
  }

  /* ── 3. CUSTOM CURSOR ──────────────────────────────────── */
  function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot  = document.createElement('div');
    const ring = document.createElement('div');
    dot.className  = 'pm-cursor-dot';
    ring.className = 'pm-cursor-ring';
    document.body.append(dot, ring);

    let mx = 0, my = 0, rx = 0, ry = 0;

    on(document, 'mousemove', e => { mx = e.clientX; my = e.clientY; });

    function tick() {
      dot.style.left  = mx + 'px';
      dot.style.top   = my + 'px';
      rx += (mx - rx) * .14;
      ry += (my - ry) * .14;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(tick);
    }
    tick();

    // Cursor state changes
    on(document, 'mousedown', () => dot.style.transform  = 'translate(-50%,-50%) scale(.6)');
    on(document, 'mouseup',   () => dot.style.transform  = 'translate(-50%,-50%) scale(1)');
  }

  /* ── 4. NAVBAR SCROLL BEHAVIOR ─────────────────────────── */
  function initNavbar() {
    const navbar = qs('.pm-navbar') || qs('.navbar') || qs('.ott-header');
    if (!navbar) return;
    navbar.classList.add('pm-navbar');

    on(window, 'scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  /* ── 5. HERO CINEMATIC SLIDER ──────────────────────────── */
  function initHeroSlider() {
    const slides   = qsa('.pm-hero-slide');
    const dots     = qsa('.pm-dot');
    if (!slides.length) return;

    let cur = 0, timer;

    function goTo(i) {
      slides[cur].classList.remove('active');
      dots[cur]?.classList.remove('active');
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add('active');
      dots[cur]?.classList.add('active');
    }

    function next() { goTo(cur + 1); }

    function start() { timer = setInterval(next, 6000); }
    function stop()  { clearInterval(timer); }

    dots.forEach((d, i) => on(d, 'click', () => { stop(); goTo(i); start(); }));

    const heroEl = qs('.pm-hero');
    if (heroEl) {
      on(heroEl, 'mouseenter', stop);
      on(heroEl, 'mouseleave', start);
    }

    goTo(0);
    start();
  }

  /* ── 6. 3D CARD TILT ────────────────────────────────────── */
  function initCardTilt() {
    const MAX = 12;

    function applyTilt(card) {
      on(card, 'mousemove', e => {
        const r   = card.getBoundingClientRect();
        const x   = ((e.clientX - r.left) / r.width  - .5) * 2;
        const y   = ((e.clientY - r.top)  / r.height - .5) * 2;
        card.style.transform = `perspective(800px) rotateY(${x * MAX}deg) rotateX(${-y * MAX * .6}deg) translateY(-10px) scale(1.02)`;
        card.style.boxShadow = `${-x * 12}px ${y * 12}px 40px rgba(0,0,0,.5), 0 0 30px rgba(59,130,246,.15)`;
      });

      on(card, 'mouseleave', () => {
        card.style.transform  = '';
        card.style.boxShadow  = '';
      });
    }

    // Apply to existing + future cards
    function attachAll() {
      qsa('.pm-card, .movie-card, .card').forEach(c => {
        if (!c.dataset.tilt) { c.dataset.tilt = '1'; applyTilt(c); }
      });
    }

    attachAll();
    const obs = new MutationObserver(attachAll);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ── 7. SCROLL REVEAL ───────────────────────────────────── */
  function initScrollReveal() {
    const items = qsa('[data-pm-reveal]');
    if (!items.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('pm-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    items.forEach(el => {
      el.style.opacity    = '0';
      el.style.transform  = 'translateY(24px)';
      el.style.transition = 'opacity .6s ease, transform .6s ease';
      el.style.transitionDelay = (el.dataset.pmDelay || '0') + 'ms';
      io.observe(el);
    });

    document.addEventListener('pm-reveal-update', () => {
      qsa('[data-pm-reveal]:not([data-observed])').forEach(el => {
        el.dataset.observed = '1';
        el.style.opacity    = '0';
        el.style.transform  = 'translateY(24px)';
        el.style.transition = 'opacity .6s ease, transform .6s ease';
        io.observe(el);
      });
    });
  }

  // CSS for pm-visible
  document.head.insertAdjacentHTML('beforeend', `<style>
    .pm-visible { opacity: 1 !important; transform: none !important; }
  </style>`);

  /* ── 8. PREMIUM TOAST ───────────────────────────────────── */
  window.pmToast = function(msg, type = 'info', duration = 3500) {
    let box = qs('.pm-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'pm-toasts'; document.body.append(box); }

    const icons = { success: 'ri-checkbox-circle-line', error: 'ri-error-warning-line', info: 'ri-information-line', warning: 'ri-alert-line' };
    const t = document.createElement('div');
    t.className = `pm-toast ${type}`;
    t.innerHTML = `<div class="pm-toast-icon"><i class="${icons[type] || icons.info}"></i></div><span>${msg}</span>`;
    box.append(t);

    setTimeout(() => {
      t.classList.add('leaving');
      setTimeout(() => t.remove(), 350);
    }, duration);
  };

  /* ── 9. SEARCH SUGGESTIONS GLASS ──────────────────────── */
  function initSearch() {
    const input = qs('.pm-search-input') || qs('#globalSearch') || qs('.search-input');
    if (!input) return;

    let dropdown = qs('.pm-search-dropdown');
    if (!dropdown) {
      dropdown = document.createElement('div');
      dropdown.className = 'pm-search-dropdown';
      dropdown.style.cssText = `
        position:absolute; top:calc(100% + 8px); left:0; right:0;
        background:rgba(11,17,32,.96); border:1px solid rgba(255,255,255,.1);
        border-radius:16px; backdrop-filter:blur(24px);
        overflow:hidden; display:none; z-index:600;
        box-shadow:0 20px 60px rgba(0,0,0,.6);
      `;
      (input.closest('.pm-search-wrap') || input.parentElement).style.position = 'relative';
      (input.closest('.pm-search-wrap') || input.parentElement).append(dropdown);
    }

    on(input, 'input', () => {
      dropdown.style.display = input.value.length > 1 ? 'block' : 'none';
    });

    document.addEventListener('click', e => {
      if (!input.contains(e.target)) dropdown.style.display = 'none';
    });
  }

  /* ── 10. RIPPLE EFFECT ON BUTTONS ─────────────────────── */
  function initRipple() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('.pm-btn, .pm-btn-play, .pm-btn-glass');
      if (!btn) return;

      const r = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(r.width, r.height) * 2;
      ripple.style.cssText = `
        position:absolute; border-radius:50%; pointer-events:none;
        width:${size}px; height:${size}px;
        left:${e.clientX - r.left - size/2}px;
        top:${e.clientY  - r.top  - size/2}px;
        background:rgba(255,255,255,.25);
        transform:scale(0); animation:pm-ripple .6s ease forwards;
      `;
      btn.style.position   = 'relative';
      btn.style.overflow   = 'hidden';
      btn.append(ripple);
      setTimeout(() => ripple.remove(), 700);
    });

    document.head.insertAdjacentHTML('beforeend', `<style>
      @keyframes pm-ripple { to { transform:scale(1); opacity:0; } }
    </style>`);
  }

  /* ── 11. MOUSE SPOTLIGHT ────────────────────────────────── */
  function initSpotlight() {
    const hero = qs('.pm-hero') || qs('.hero-banner') || qs('#hero-banner');
    if (!hero) return;

    on(hero, 'mousemove', e => {
      const r = hero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width)  * 100;
      const y = ((e.clientY - r.top)  / r.height) * 100;
      hero.style.setProperty('--mx', x + '%');
      hero.style.setProperty('--my', y + '%');
    });

    hero.style.setProperty('--mx', '50%');
    hero.style.setProperty('--my', '50%');

    document.head.insertAdjacentHTML('beforeend', `<style>
      .pm-hero::after {
        content:''; position:absolute; inset:0; z-index:1; pointer-events:none;
        background: radial-gradient(circle 600px at var(--mx,50%) var(--my,50%),
          rgba(59,130,246,.07) 0%, transparent 70%);
        transition: background .1s;
      }
    </style>`);
  }

  /* ── 12. UPGRADE EXISTING NAVBAR ────────────────────────── */
  function upgradeNavbar() {
    const existing = qs('.navbar') || qs('.ott-header');
    if (!existing || existing.classList.contains('pm-navbar')) return;
    existing.classList.add('pm-navbar');

    on(window, 'scroll', () => {
      existing.classList.toggle('scrolled', window.scrollY > 60);
    });
  }

  /* ── INIT ───────────────────────────────────────────────── */
  function init() {
    injectBg();
    initLoader();
    initCursor();
    upgradeNavbar();
    initHeroSlider();
    initCardTilt();
    initScrollReveal();
    initSearch();
    initRipple();
    initSpotlight();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
