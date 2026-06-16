(function () {
  document.body.classList.add('js-enabled');

  try {
    localStorage.removeItem('theme');
  } catch (error) {
    // Ignore storage restrictions; the public site defaults to the light presentation.
  }

  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const body = document.body;
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const mobileNavQuery = window.matchMedia ? window.matchMedia('(max-width: 1100px)') : null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (navToggle && siteNav) {
    const applyNavState = (isOpen = body.classList.contains('nav-open')) => {
      const isMobile = mobileNavQuery ? mobileNavQuery.matches : window.innerWidth <= 1100;

      if (!isMobile) {
        body.classList.remove('nav-open');
        navToggle.classList.remove('is-open');
        siteNav.classList.remove('is-open');
        siteNav.removeAttribute('style');
        siteNav.setAttribute('aria-hidden', 'false');
        navToggle.setAttribute('aria-expanded', 'false');
        return;
      }

      body.classList.toggle('nav-open', isOpen);
      navToggle.classList.toggle('is-open', isOpen);
      siteNav.classList.toggle('is-open', isOpen);
      siteNav.setAttribute('aria-hidden', String(!isOpen));
      navToggle.setAttribute('aria-expanded', String(isOpen));
      siteNav.style.transform = isOpen ? 'translateY(0)' : 'translateY(-12px)';
      siteNav.style.opacity = isOpen ? '1' : '0';
      siteNav.style.pointerEvents = isOpen ? 'auto' : 'none';
    };

    applyNavState(false);

    navToggle.addEventListener('click', () => {
      applyNavState(!siteNav.classList.contains('is-open'));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        applyNavState(false);
      });
    });

    if (mobileNavQuery) {
      mobileNavQuery.addEventListener('change', () => applyNavState(false));
    }
  }

  if (form && formStatus) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      formStatus.textContent = 'Richiesta registrata. Ti ricontatto con i prossimi passi.';
      form.reset();
    });
  }

  const revealWithoutGsap = (animateHero = true) => {
    if (animateHero) {
      body.classList.add('no-gsap');
      requestAnimationFrame(() => {
        body.classList.add('hero-loaded');
      });
    }

    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.16,
      rootMargin: '0px 0px -8% 0px',
    });

    revealItems.forEach((item) => observer.observe(item));
  };

  if (reducedMotionQuery && reducedMotionQuery.matches) {
    body.classList.add('hero-loaded');
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  if (!window.gsap) {
    revealWithoutGsap();
    return;
  }

  body.classList.add('gsap-enabled');

  const { gsap } = window;
  const heroCopyItems = '.hero .eyebrow, .hero h1, .hero-lead, .hero-actions';
  const heroProofItems = '.hero-proof div';

  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  gsap.set(heroCopyItems, { autoAlpha: 0, y: 34 });
  gsap.set(heroProofItems, { autoAlpha: 0, y: 22 });
  gsap.set(revealItems, { autoAlpha: 0, y: 34 });

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .fromTo('.hero-image', { autoAlpha: 0.86, scale: 1.055 }, { autoAlpha: 1, scale: 1, duration: 1.55, ease: 'power2.out' }, 0)
    .fromTo('.hero-overlay', { autoAlpha: 0.72 }, { autoAlpha: 1, duration: 1.05, ease: 'power2.out' }, 0.05)
    .from('.site-header', { autoAlpha: 0, y: -16, duration: 0.58 }, 0.12)
    .to(heroCopyItems, { autoAlpha: 1, y: 0, duration: 0.92, stagger: 0.1 }, 0.28)
    .to(heroProofItems, { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.08 }, 0.82)
    .call(() => body.classList.add('hero-loaded'));

  if (!window.ScrollTrigger) {
    gsap.set(revealItems, { clearProps: 'opacity,visibility,transform' });
    revealWithoutGsap(false);
    return;
  }

  revealItems.forEach((item) => {
    gsap.to(item, {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 88%',
        once: true,
      },
    });
  });
})();
