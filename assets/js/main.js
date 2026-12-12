/* Sean Dinwiddie · Portfolio interactions */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ---------- Theme ---------- */
  const themeBtn = $('[data-theme-toggle]');
  const themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const light = root.dataset.theme === 'light';
    themeBtn?.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    themeMeta?.setAttribute('content', light ? '#f4f2ec' : '#060a09');
  };
  themeBtn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage unavailable */ }
    syncTheme();
  });
  syncTheme();

  /* ---------- Header state, progress bar, back-to-top ---------- */
  const header = $('[data-header]');
  const progress = $('.progress');
  const toTop = $('[data-to-top]');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle('is-scrolled', y > 12);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    toTop?.classList.toggle('is-visible', y > 900);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('[data-menu-toggle]');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    menu?.classList.toggle('is-open', open);
    menuBtn?.setAttribute('aria-expanded', String(open));
    menuBtn?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn?.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('a', menu || document.createElement('div')).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => {
    if (menu?.classList.contains('is-open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });

  /* ---------- Active nav link ---------- */
  const navLinks = $$('.nav__links a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Count-up numbers ---------- */
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Progress rings ---------- */
  const CIRCUMFERENCE = 2 * Math.PI * 52;
  const fillRing = (ring) => {
    const bar = $('.ring__bar', ring);
    const value = Math.max(0, Math.min(100, parseFloat(ring.dataset.ring)));
    if (bar) bar.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - value / 100));
  };

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  const counters = $$('[data-count]');
  const rings = $$('[data-ring]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    counters.forEach((el) => { el.textContent = (0).toFixed(parseInt(el.dataset.decimals || '0', 10)); });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('reveal')) el.classList.add('is-visible');
        if (el.hasAttribute('data-count')) countUp(el);
        if (el.hasAttribute('data-ring')) fillRing(el);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    [...revealEls, ...counters, ...rings].forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    rings.forEach(fillRing);
  }

  /* ---------- Hero word rotator ---------- */
  const rotator = $('[data-rotator]');
  if (rotator && !reduceMotion) {
    const words = $$('.rotator__word', rotator);
    let index = 0;
    setInterval(() => {
      const current = words[index];
      index = (index + 1) % words.length;
      const next = words[index];
      current.classList.remove('is-active');
      current.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');
      setTimeout(() => current.classList.remove('is-leaving'), 600);
    }, 2600);
  }

  /* ---------- Marquees (duplicate content for a seamless loop) ---------- */
  $$('[data-marquee]').forEach((track) => {
    [...track.children].forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

  /* ---------- Project filters ---------- */
  const filterBtns = $$('[data-filter]');
  const projects = $$('[data-projects] .project');
  filterBtns.forEach((btn) => {
    const key = btn.dataset.filter;
    const count = key === 'all' ? projects.length : projects.filter((p) => p.dataset.cat === key).length;
    const badge = $('.filter__count', btn);
    if (badge) badge.textContent = count;
    if (!count && key !== 'all') btn.hidden = true;

    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projects.forEach((p) => {
        const show = key === 'all' || p.dataset.cat === key;
        p.classList.toggle('is-hidden', !show);
        p.classList.remove('is-entering');
        if (show && !reduceMotion) {
          void p.offsetWidth; // restart the entry animation
          p.classList.add('is-entering');
        }
        p.classList.add('is-visible');
      });
    });
  });

  /* ---------- Project details dialog ---------- */
  const modal = $('#project-modal');
  if (modal && typeof modal.showModal === 'function') {
    const mImg = $('[data-modal-img]', modal);
    const mMeta = $('[data-modal-meta]', modal);
    const mTitle = $('[data-modal-title]', modal);
    const mDesc = $('[data-modal-desc]', modal);
    const mMetrics = $('[data-modal-metrics]', modal);
    const mMore = $('[data-modal-more]', modal);
    let lastTrigger = null;

    const openProject = (card, trigger) => {
      const img = $('.project__media img', card);
      mImg.src = img.getAttribute('src');
      mImg.alt = img.alt;
      const cat = $('.project__cat', card).textContent;
      mMeta.innerHTML = `<span>${cat}</span>` + $('.project__meta', card).innerHTML;
      mTitle.textContent = $('h3', card).textContent;
      mDesc.textContent = $('.project__desc', card).textContent;
      mMetrics.innerHTML = $('.metrics', card).innerHTML;
      mMore.replaceChildren();
      const more = $('template.project__more', card);
      if (more) mMore.appendChild(more.content.cloneNode(true));
      lastTrigger = trigger;
      modal.showModal();
      document.body.style.overflow = 'hidden';
      modal.scrollTop = 0;
    };

    $$('.project__btn').forEach((btn) => btn.addEventListener('click', () => openProject(btn.closest('.project'), btn)));
    $$('[data-modal-close]', modal).forEach((btn) => btn.addEventListener('click', () => modal.close()));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', () => {
      document.body.style.overflow = '';
      lastTrigger?.focus({ preventScroll: true });
    });
  }

  /* ---------- Pointer spotlight on cards ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.card, .project').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    /* Gentle 3D tilt on the hero portrait */
    const tilt = $('[data-tilt]');
    const portrait = tilt && $('.portrait', tilt);
    if (portrait && !reduceMotion) {
      tilt.addEventListener('pointermove', (e) => {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        portrait.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      tilt.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
    }
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
