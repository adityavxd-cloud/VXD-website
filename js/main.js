// ===== VisionXD Digital — Main JS =====

// Navbar scroll effect
document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    const mobileNav = window.matchMedia('(max-width: 900px)');
    const setMenuOpen = (open, focus = false) => {
      const isOpen = mobileNav.matches && open;
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-controls', navLinks.id);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      navLinks.classList.toggle('open', isOpen);
      navLinks.inert = mobileNav.matches && !isOpen;
      if (mobileNav.matches) navLinks.setAttribute('aria-hidden', String(!isOpen));
      else navLinks.removeAttribute('aria-hidden');
      if (focus && isOpen) {
        const firstLink = navLinks.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    };

    setMenuOpen(false);
    hamburger.addEventListener('click', () => {
      const isOpen = !navLinks.classList.contains('open');
      setMenuOpen(isOpen, isOpen);
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });
    mobileNav.addEventListener('change', () => setMenuOpen(false));
  }

  // Scroll reveal animations
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => observer.observe(el));

  // Animated counters
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.count;
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObserver.observe(el));

  // Footer year
  const year = new Date().getFullYear();
  const yearEl = document.getElementById('year') || document.querySelector('.year');
  if (yearEl) yearEl.textContent = year;

  // Theme toggle (day / night)
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('vxd-theme-v2');
  if (savedTheme) root.dataset.theme = savedTheme;
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    themeToggle.addEventListener('click', () => {
      const isLight = root.dataset.theme === 'light';
      const next = isLight ? 'dark' : 'light';
      root.dataset.theme = next;
      themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
      localStorage.setItem('vxd-theme-v2', next);
    });
  }

  // Hero typewriter
  const typewriter = document.getElementById('typewriter');
  if (typewriter) {
    const phrases = [
      'Engineering at Heart.',
      'Innovation at Core.',
      'Excellence in Execution.',
      'Future-Ready by Design.'
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    const typeTick = () => {
      const phrase = phrases[phraseIndex];
      charIndex += deleting ? -1 : 1;
      typewriter.textContent = phrase.slice(0, charIndex);
      let delay = deleting ? 45 : 95;
      if (!deleting && charIndex === phrase.length) {
        delay = 1800;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 450;
      }
      setTimeout(typeTick, delay);
    };
    typeTick();
  }

  // Contact form (frontend only — demo submit)
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) return;
    status.textContent = 'Thank you! Your message has been noted. We will get back to you soon.';
    form.reset();
    setTimeout(() => { status.textContent = ''; }, 6000);
  });
});
