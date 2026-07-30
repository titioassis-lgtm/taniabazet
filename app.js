const progressBar = document.getElementById('progressBar');
const progressTrack = progressBar?.parentElement;
const siteHeader = document.getElementById('siteHeader');
const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
const heroScroll = document.getElementById('heroScroll');
const mobileCta = document.querySelector('.mobile-cta');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');

let ticking = false;

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function updateParallax() {
  if (prefersReducedMotion.matches) return;
  document.querySelectorAll('.parallax-media').forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const center = rect.top + rect.height / 2;
    const offset = (center - window.innerHeight / 2) / window.innerHeight;
    const amount = window.innerWidth <= 820 ? -8 : -16;
    element.style.transform = `translate3d(0, ${offset * amount}px, 0)`;
  });
}

function updateScrollUI() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  if (progressBar) progressBar.style.width = `${progress}%`;
  if (siteHeader) {
    const headerThreshold = heroScroll ? Math.max(heroScroll.offsetHeight - 120, 40) : 40;
    const showHeader = window.scrollY > headerThreshold;
    siteHeader.classList.toggle('after-hero', showHeader);
    siteHeader.classList.toggle('scrolled', showHeader);
    progressTrack?.classList.toggle('after-hero', showHeader);
  }

  if (mobileCta && heroScroll) {
    const trigger = heroScroll.offsetTop + heroScroll.offsetHeight * 0.78;
    mobileCta.classList.toggle('visible', window.innerWidth <= 820 && window.scrollY > trigger - window.innerHeight);
  }

  updateParallax();
  ticking = false;
}

function requestUpdate() {
  if (!ticking) {
    requestAnimationFrame(updateScrollUI);
    ticking = true;
  }
}

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
window.addEventListener('load', requestUpdate);
prefersReducedMotion.addEventListener?.('change', requestUpdate);

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('open');
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.13, rootMargin: '0px 0px -35px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((item) => revealObserver.observe(item));

const videoObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const video = entry.target;
    if (entry.isIntersecting) {
      const promise = video.play();
      promise?.catch?.(() => {});
    } else {
      video.pause();
    }
  });
}, { rootMargin: '180px 0px', threshold: 0.08 });

document.querySelectorAll('video').forEach((video) => videoObserver.observe(video));

function setupTiltCards() {
  if (!finePointer.matches || prefersReducedMotion.matches) return;

  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--ry', `${x * 4.5}deg`);
      card.style.setProperty('--rx', `${y * -4}deg`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  });
}

function setupMagneticButtons() {
  if (!finePointer.matches || prefersReducedMotion.matches) return;

  document.querySelectorAll('.magnetic').forEach((button) => {
    button.addEventListener('mousemove', (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.08;
      button.style.transform = `translate3d(${x}px, ${y - 2}px, 0)`;
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = '';
    });
  });
}

function setupTouchFeedback() {
  document.querySelectorAll('.button, .motion-card, .faq-list details').forEach((element) => {
    element.addEventListener('touchstart', () => element.classList.add('touch-active'), { passive: true });
    element.addEventListener('touchend', () => setTimeout(() => element.classList.remove('touch-active'), 120), { passive: true });
  });
}

setupTiltCards();
setupMagneticButtons();
setupTouchFeedback();

// Hero motion clean: entrada, luz responsiva e microinteração — sem escala/zoom.
function setupHeroPosterMotion() {
  const hero = document.querySelector('.hero-poster');
  const image = hero?.querySelector('.hero-poster-picture img');
  if (!hero || !image) return;

  const revealHero = () => requestAnimationFrame(() => hero.classList.add('hero-ready'));

  if (image.complete) {
    if (typeof image.decode === 'function') {
      image.decode().catch(() => {}).finally(revealHero);
    } else {
      revealHero();
    }
  } else {
    image.addEventListener('load', revealHero, { once: true });
    image.addEventListener('error', revealHero, { once: true });
  }

  if (!finePointer.matches || prefersReducedMotion.matches) return;

  let pointerFrame = 0;
  hero.addEventListener('pointermove', (event) => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--hero-pointer-x', `${Math.min(92, Math.max(8, x))}%`);
      hero.style.setProperty('--hero-pointer-y', `${Math.min(88, Math.max(12, y))}%`);
    });
  });

  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--hero-pointer-x', '72%');
    hero.style.setProperty('--hero-pointer-y', '28%');
  });
}

setupHeroPosterMotion();
