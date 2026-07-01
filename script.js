/* ============================================================
   ARSLAN NASIR — PORTFOLIO SCRIPT
   Handles: Grid population, Lightbox, Scroll Reveal,
            Nav scroll state, WhatsApp Contact
   ============================================================ */
'use strict';

/* ── PORTFOLIO DATA ──────────────────────────────────────── */
const PORTFOLIO = {
  liftaxo: {
    gridId:    'liftaxoGrid',
    emptyId:   null,
    cardClass: 'card-liftaxo',
    images: [
      'LIFTEXO/1.png',
      'LIFTEXO/2.jpeg',
      'LIFTEXO/3.png',
      'LIFTEXO/4.png',
      'LIFTEXO/5.jpeg',
      'LIFTEXO/6.png',
    ]
  },
  thumbnails: {
    gridId:    'thumbnailsGrid',
    emptyId:   'thumbnailsEmpty',
    cardClass: 'card-thumbnails',
    images: [
      'Thumbnail/1.avif',
      'Thumbnail/2.avif',
      'Thumbnail/3.avif',
      'Thumbnail/4.jpg',
    ]
  },
  mockups: {
    gridId:    'mockupsGrid',
    emptyId:   'mockupsEmpty',
    cardClass: 'card-mockups',
    images: [
      'Mockups/1.jpeg',
      'Mockups/2.jpg',
      'Mockups/3.jpg',
      'Mockups/4.jpg',
    ]
  },
  cv: {
    gridId:    'cvGrid',
    emptyId:   'cvEmpty',
    cardClass: 'card-cv',
    images: [
      'cv/1.jpg',
      'cv/2.jpg',
      'cv/3.png',
      'cv/4.jpg',
    ]
  },
};

/* ── LIGHTBOX STATE ──────────────────────────────────────── */
let lbGallery   = [];
let lbIndex     = 0;
let touchStartX = null;

/* ── DOM REFS ────────────────────────────────────────────── */
const lightbox  = document.getElementById('lightbox');
const lbImg     = document.getElementById('lbImg');
const lbClose   = document.getElementById('lbClose');
const lbPrev    = document.getElementById('lbPrev');
const lbNext    = document.getElementById('lbNext');
const lbCounter = document.getElementById('lbCounter');

/* ============================================================
   BUILD PORTFOLIO GRIDS
   ============================================================ */
function buildGrids() {
  Object.values(PORTFOLIO).forEach(cat => {
    const grid  = document.getElementById(cat.gridId);
    const empty = cat.emptyId ? document.getElementById(cat.emptyId) : null;
    if (!grid) return;

    const imgs = cat.images.filter(Boolean);

    if (imgs.length === 0) {
      if (empty) empty.classList.add('visible');
      return;
    }
    if (empty) empty.classList.remove('visible');

    imgs.forEach((src, i) => {
      const card = document.createElement('div');
      card.className = `portfolio-card ${cat.cardClass} reveal`;
      card.style.setProperty('--card-i', i);
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View image ${i + 1}`);

      const wrap = document.createElement('div');
      wrap.className = 'card-img-wrap';

      const img = document.createElement('img');
      img.src      = src;
      img.alt      = '';
      img.loading  = 'lazy';
      img.decoding = 'async';

      const overlay = document.createElement('div');
      overlay.className = 'card-overlay';
      const icon = document.createElement('div');
      icon.className = 'card-zoom-icon';
      icon.innerHTML = '⤢';
      overlay.appendChild(icon);

      wrap.appendChild(img);
      card.appendChild(wrap);
      card.appendChild(overlay);
      grid.appendChild(card);

      card.addEventListener('click', () => openLightbox(cat.images, i));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(cat.images, i);
        }
      });
    });
  });
}

/* ============================================================
   LIGHTBOX
   ============================================================ */
function openLightbox(gallery, index) {
  lbGallery = gallery;
  lbIndex   = index;
  showLbImage();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  lbClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showLbImage() {
  lbImg.style.opacity = '0';
  setTimeout(() => {
    lbImg.src = lbGallery[lbIndex];
    if (lbImg.complete) {
      lbImg.style.opacity = '1';
    } else {
      lbImg.onload = () => { lbImg.style.opacity = '1'; };
    }
  }, 120);
  lbCounter.textContent = `${lbIndex + 1} / ${lbGallery.length}`;
  lbPrev.style.display = lbGallery.length > 1 ? 'flex' : 'none';
  lbNext.style.display = lbGallery.length > 1 ? 'flex' : 'none';
}

function lbStep(dir) {
  lbIndex = (lbIndex + dir + lbGallery.length) % lbGallery.length;
  showLbImage();
}

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click',  () => lbStep(-1));
lbNext.addEventListener('click',  () => lbStep(1));

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   lbStep(-1);
  if (e.key === 'ArrowRight')  lbStep(1);
});

lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

lightbox.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
  touchStartX = null;
}, { passive: true });

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ============================================================
   NAVIGATION SCROLL STATE
   ============================================================ */
function initNav() {
  const nav       = document.getElementById('nav');
  const hamburger = document.getElementById('navHamburger');
  const mobileMenu = document.getElementById('navMobile');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    highlightActiveLink();
  }, { passive: true });

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.style.display === 'block';
      mobileMenu.style.display = isOpen ? 'none' : 'block';
      hamburger.setAttribute('aria-expanded', !isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => { mobileMenu.style.display = 'none'; });
    });
  }

  // Active nav link
  function highlightActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY  = window.scrollY + window.innerHeight * 0.35;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelectorAll(`.nav-link[href="#${section.id}"]`).forEach(l => l.classList.add('active'));
      }
    });
  }
}

/* ============================================================
   SMOOTH SCROLL
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 56;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   WHATSAPP CONTACT
   ============================================================ */
function initContact() {
  const form    = document.getElementById('contactForm');
  const sendBtn = document.getElementById('sendBtn');

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name    = document.getElementById('fullName').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    // Validate
    let valid = true;
    if (!name)    { shakeField('fullName'); valid = false; }
    if (!email)   { shakeField('email');   valid = false; }
    if (!message) { shakeField('message'); valid = false; }
    if (!valid) return;

    const waText = encodeURIComponent(
`Hello Arslan,

My Name:
${name}

Email:
${email}

Message:
${message}`
    );

    window.open(`https://wa.me/923127409446?text=${waText}`, '_blank', 'noopener,noreferrer');

    const btnText = sendBtn.querySelector('.btn-send-text');
    btnText.textContent = 'OPENING WHATSAPP…';
    sendBtn.disabled = true;
    setTimeout(() => {
      btnText.textContent = 'SEND MESSAGE';
      sendBtn.disabled = false;
      form.reset();
    }, 3000);
  });

  function shakeField(id) {
    const el = document.getElementById(id);
    el.style.borderColor = '#e05454';
    el.style.animation = 'shake 0.4s ease';
    el.addEventListener('animationend', () => {
      el.style.animation = '';
      el.style.borderColor = '';
    }, { once: true });
  }
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  buildGrids();
  initReveal();   // must come AFTER buildGrids so cards are in DOM
  initNav();
  initSmoothScroll();
  initContact();
});
