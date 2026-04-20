/* ============================================================
   BEEBA BOYS BARBERSHOP — script.js
   Vanilla JS: Navbar scroll, hamburger menu, scroll-reveal,
   active nav link highlighting, Lucide icons init
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. LUCIDE ICONS ──────────────────────────────────────── */
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  /* ── 2. NAVBAR SCROLL BEHAVIOUR ──────────────────────────── */
  const navbar = document.getElementById('navbar');

  function handleScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run on load

  /* ── 3. HAMBURGER / MOBILE MENU ───────────────────────────── */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function toggleMenu(force) {
    const isOpen = force !== undefined ? force : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    // Prevent body scroll when menu open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMenu());

  // Close menu on mobile link tap
  document.querySelectorAll('.mobile-link, .mobile-cta').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on outside click / ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggleMenu(false);
  });

  /* ── 4. SMOOTH SCROLL FOR ALL ANCHOR LINKS ────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();

      const navHeight  = navbar.offsetHeight;
      const targetTop  = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

  /* ── 5. ACTIVE NAV LINK ON SCROLL ─────────────────────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, {
    rootMargin: `-${navbar.offsetHeight + 10}px 0px -55% 0px`,
    threshold: 0
  });

  sections.forEach(section => sectionObserver.observe(section));

  /* ── 6. SCROLL REVEAL ─────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // fire once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ── 7. GALLERY LIGHTBOX (simple) ────────────────────────── */
  // Create overlay element
  const lightbox = document.createElement('div');
  lightbox.setAttribute('id', 'lightbox');
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Image preview');
  lightbox.innerHTML = `
    <div class="lb-backdrop"></div>
    <div class="lb-content">
      <img class="lb-img" src="" alt="" />
      <button class="lb-close" aria-label="Close preview">✕</button>
    </div>
  `;
  document.body.appendChild(lightbox);

  // Inject lightbox styles
  const lbStyle = document.createElement('style');
  lbStyle.textContent = `
    #lightbox {
      position: fixed; inset: 0; z-index: 9999;
      display: none; align-items: center; justify-content: center;
    }
    #lightbox.open { display: flex; }
    .lb-backdrop {
      position: absolute; inset: 0;
      background: rgba(0,0,0,0.92);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      cursor: pointer;
    }
    .lb-content {
      position: relative; z-index: 2;
      max-width: min(90vw, 900px);
      max-height: 85svh;
    }
    .lb-img {
      width: 100%; height: 100%;
      object-fit: contain;
      border-radius: 8px;
      animation: lbFadeIn 0.25s ease;
    }
    @keyframes lbFadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to   { opacity: 1; transform: scale(1); }
    }
    .lb-close {
      position: absolute; top: -44px; right: 0;
      background: none; border: none; cursor: pointer;
      color: #fff; font-size: 1.4rem; opacity: 0.7;
      transition: opacity 0.2s;
    }
    .lb-close:hover { opacity: 1; }
  `;
  document.head.appendChild(lbStyle);

  const lbImg      = lightbox.querySelector('.lb-img');
  const lbClose    = lightbox.querySelector('.lb-close');
  const lbBackdrop = lightbox.querySelector('.lb-backdrop');

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Attach click to gallery items
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) openLightbox(img.src, img.alt);
    });
    // Keyboard accessibility
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.click();
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });

  /* ── 8. TICKER PAUSE ON HOVER ─────────────────────────────── */
  const tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    tickerTrack.parentElement.addEventListener('mouseenter', () => {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerTrack.parentElement.addEventListener('mouseleave', () => {
      tickerTrack.style.animationPlayState = 'running';
    });
  }

  /* ── 9. CURRENT YEAR IN FOOTER ────────────────────────────── */
  const yearSpan = document.querySelector('.footer-bottom p:first-child');
  if (yearSpan) {
    const currentYear = new Date().getFullYear();
    yearSpan.innerHTML = yearSpan.innerHTML.replace('2025', String(currentYear));
  }

});
