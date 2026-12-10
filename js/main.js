(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(hero.querySelectorAll('[data-reveal]'));
  const parallaxTarget = hero.querySelector('[data-hero-parallax]');

  // 1. Staggered reveal on load
  if (!prefersReducedMotion && revealItems.length > 0) {
    hero.classList.add('is-animating');

    revealItems.forEach((el, index) => {
      el.style.setProperty('--reveal-delay', `${120 + index * 110}ms`);
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        revealItems.forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
      });
    });
  }

  // 2. Subtle desktop mouse parallax on the right-column visual
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!prefersReducedMotion && supportsFinePointer && parallaxTarget) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const maxOffsetX = 16;
    const maxOffsetY = 12;
    const lerpFactor = 0.08;

    const updateParallax = () => {
      currentX += (targetX - currentX) * lerpFactor;
      currentY += (targetY - currentY) * lerpFactor;

      parallaxTarget.style.setProperty('--parallax-x', `${currentX.toFixed(2)}px`);
      parallaxTarget.style.setProperty('--parallax-y', `${currentY.toFixed(2)}px`);

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(updateParallax);
      } else {
        rafId = null;
      }
    };

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Normalize pointer position from -1 to +1
      const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;

      // Opposite subtle shift for depth
      targetX = -normX * maxOffsetX;
      targetY = -normY * maxOffsetY;

      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    });
  }
})();



// About section code

(() => {
  const aboutSection = document.querySelector('[data-about]');
  if (!aboutSection) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = Array.from(aboutSection.querySelectorAll('[data-about-reveal]'));
  const counters = Array.from(aboutSection.querySelectorAll('[data-counter]'));

  let countersAnimated = false;

  const animateCounters = () => {
    if (countersAnimated || prefersReducedMotion) return;
    countersAnimated = true;

    counters.forEach((counter) => {
      const target = Number(counter.getAttribute('data-counter')) || 0;
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 1200;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);

        counter.textContent = `${current}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    });
  };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    return;
  }

  aboutSection.classList.add('has-reveal');

  revealTargets.forEach((el, index) => {
    el.style.setProperty('--about-delay', `${index * 130}ms`);
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        revealTargets.forEach((el) => el.classList.add('is-visible'));
        animateCounters();
        obs.disconnect();
      });
    },
    {
      threshold: 0.2,
    }
  );

  observer.observe(aboutSection);
})();

// Service section code
(() => {
  const servicesSection = document.querySelector('[data-services]');
  if (!servicesSection) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(servicesSection.querySelectorAll('[data-services-reveal]'));
  const spotlightCards = Array.from(servicesSection.querySelectorAll('[data-spotlight-card]'));

  // 1. Staggered scroll reveal
  if (!prefersReducedMotion && revealItems.length > 0 && 'IntersectionObserver' in window) {
    servicesSection.classList.add('has-reveal');

    revealItems.forEach((el, index) => {
      el.style.setProperty('--service-delay', `${index * 110}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealItems.forEach((el) => el.classList.add('is-visible'));
          obs.disconnect();
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(servicesSection);
  }

  // 2. Cursor-tracking spotlight on desktop pointers
  const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (!prefersReducedMotion && supportsFinePointer) {
    spotlightCards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
      });
    });
  }
})();

// Portfolio code
(() => {
  const section = document.querySelector('[data-portfolio]');
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(section.querySelectorAll('[data-portfolio-reveal]'));
  const filterBtns = Array.from(section.querySelectorAll('[data-filter]'));
  const cards = Array.from(section.querySelectorAll('.project-card'));

  const modal = section.querySelector('[data-project-modal]');
  const openBtns = Array.from(section.querySelectorAll('[data-project-open]'));
  const closeTriggers = Array.from(section.querySelectorAll('[data-project-close]'));

  let lastTrigger = null;

  // 1. Staggered scroll reveal
  if (!prefersReducedMotion && revealItems.length > 0 && 'IntersectionObserver' in window) {
    section.classList.add('has-reveal');

    revealItems.forEach((el, index) => {
      el.style.setProperty('--portfolio-delay', `${index * 100}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealItems.forEach((el) => el.classList.add('is-visible'));
          obs.disconnect();
        });
      },
      { threshold: 0.14 }
    );

    observer.observe(section);
  }

  // 2. Category filtering
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter') || 'all';

      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = selected === 'all' || category === selected;
        card.hidden = !shouldShow;
        if (shouldShow) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // 3. Accessible Case Study Modal
  const openModal = (btn) => {
    if (!modal) return;
    lastTrigger = btn;

    const titleEl = modal.querySelector('[data-modal-title]');
    const categoryEl = modal.querySelector('[data-modal-category]');
    const summaryEl = modal.querySelector('[data-modal-summary]');
    const stackEl = modal.querySelector('[data-modal-stack]');
    const liveEl = modal.querySelector('[data-modal-live]');
    const repoEl = modal.querySelector('[data-modal-repo]');

    if (titleEl) titleEl.textContent = btn.getAttribute('data-title') || '';
    if (categoryEl) categoryEl.textContent = btn.getAttribute('data-category') || '';
    if (summaryEl) summaryEl.textContent = btn.getAttribute('data-summary') || '';
    if (stackEl) stackEl.textContent = btn.getAttribute('data-stack') || '';
    if (liveEl) liveEl.setAttribute('href', btn.getAttribute('data-live') || '#');
    if (repoEl) repoEl.setAttribute('href', btn.getAttribute('data-repo') || '#');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('.project-modal__close');
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  openBtns.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  closeTriggers.forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });
})();

// Contact code
(() => {
  const section = document.querySelector('[data-contact]');
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(section.querySelectorAll('[data-contact-reveal]'));
  const form = section.querySelector('[data-contact-form]');
  const submitBtn = section.querySelector('[data-submit-btn]');
  const feedbackEl = section.querySelector('[data-form-feedback]');

  // 1. Staggered scroll reveal
  if (!prefersReducedMotion && revealItems.length > 0 && 'IntersectionObserver' in window) {
    section.classList.add('has-reveal');

    revealItems.forEach((el, index) => {
      el.style.setProperty('--contact-delay', `${index * 110}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealItems.forEach((el) => el.classList.add('is-visible'));
          obs.disconnect();
        });
      },
      { threshold: 0.14 }
    );

    observer.observe(section);
  }

  // 2. Field validation helpers
  const setFieldError = (input, message) => {
    const field = input.closest('.contact-form__field');
    const errorEl = section.querySelector(`[data-error-for="${input.name}"]`);

    if (field) {
      field.classList.toggle('is-invalid', Boolean(message));
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  };

  const validateField = (input) => {
    const value = input.value.trim();

    if (input.name === 'name') {
      if (!value) {
        setFieldError(input, 'Please enter your name.');
        return false;
      }
      if (value.length < 2) {
        setFieldError(input, 'Name must be at least 2 characters.');
        return false;
      }
      setFieldError(input, '');
      return true;
    }

    if (input.name === 'email') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) {
        setFieldError(input, 'Please enter your email address.');
        return false;
      }
      if (!emailPattern.test(value)) {
        setFieldError(input, 'Please enter a valid email address.');
        return false;
      }
      setFieldError(input, '');
      return true;
    }

    if (input.name === 'message') {
      if (!value) {
        setFieldError(input, 'Please share a few details about your project.');
        return false;
      }
      if (value.length < 10) {
        setFieldError(input, 'Message should be at least 10 characters.');
        return false;
      }
      setFieldError(input, '');
      return true;
    }

    return true;
  };

  if (form) {
    const watchedInputs = Array.from(form.querySelectorAll('input[required], textarea[required]'));

    watchedInputs.forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        const field = input.closest('.contact-form__field');
        if (field && field.classList.contains('is-invalid')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const results = watchedInputs.map((input) => validateField(input));
      const isValid = results.every(Boolean);

      if (!isValid) {
        if (feedbackEl) {
          feedbackEl.textContent = 'Please fix the highlighted fields above.';
          feedbackEl.classList.add('is-error');
        }
        const firstInvalid = form.querySelector('.contact-form__field.is-invalid input, .contact-form__field.is-invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (feedbackEl) {
        feedbackEl.classList.remove('is-error');
        feedbackEl.textContent = 'Sending message...';
      }
      if (submitBtn) submitBtn.disabled = true;

      // Replace this simulated send block with your Formspree / backend fetch() endpoint
      window.setTimeout(() => {
        if (feedbackEl) {
          feedbackEl.classList.remove('is-error');
          feedbackEl.textContent = 'Thanks! Your message has been sent.';
        }
        if (submitBtn) submitBtn.disabled = false;
        form.reset();
        watchedInputs.forEach((input) => setFieldError(input, ''));
      }, 650);
    });
  }
})();

// document.addEventListener('click', (event) => {
//   const scrollTopBtn = event.target.closest('[data-scroll-top]');
//   if (!scrollTopBtn) return;

//   event.preventDefault();

//   // const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
//   // const behavior = prefersReducedMotion ? 'auto' : 'smooth';
//   // const behavior = 'smooth';

//   window.scrollTo({ top: 0, behavior: 'smooth' })

//   if (document.scrollingElement && document.scrollingElement !== document.documentElement) {
//     document.scrollingElement.scrollTo({  left: 0, behavior:'smooth' });
//   }
//   document.documentElement.scrollTop = 0;
//   document.body.scrollTop = 0;
// });


document.addEventListener('click', (event) => {
  const scrollTopBtn = event.target.closest('[data-scroll-top]');
  if (!scrollTopBtn) return;

  event.preventDefault();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const target = document.scrollingElement || document.documentElement;

  target.scrollTo({
    top: 0,
    left: 0,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
});


// Gallery Code
(() => {
  const section = document.querySelector('[data-gallery]');
  if (!section) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from(section.querySelectorAll('[data-gallery-reveal]'));
  const filterBtns = Array.from(section.querySelectorAll('[data-gallery-filter]'));
  const galleryItems = Array.from(section.querySelectorAll('.gallery-item'));
  const triggers = Array.from(section.querySelectorAll('[data-lightbox-open]'));

  const lightbox = section.querySelector('[data-gallery-lightbox]');
  const lightboxImg = lightbox?.querySelector('[data-lightbox-img]');
  const lightboxTitle = lightbox?.querySelector('[data-lightbox-title]');
  const lightboxCaption = lightbox?.querySelector('[data-lightbox-caption]');
  const prevBtn = lightbox?.querySelector('[data-lightbox-prev]');
  const nextBtn = lightbox?.querySelector('[data-lightbox-next]');
  const closeEls = Array.from(lightbox?.querySelectorAll('[data-lightbox-close]') || []);

  let activeIndex = -1;
  let lastTrigger = null;

  // 1. Staggered scroll reveal
  if (!prefersReducedMotion && revealItems.length > 0 && 'IntersectionObserver' in window) {
    section.classList.add('has-reveal');

    revealItems.forEach((el, idx) => {
      el.style.setProperty('--gallery-delay', `${idx * 90}ms`);
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealItems.forEach((el) => el.classList.add('is-visible'));
          obs.disconnect();
        });
      },
      { threshold: 0.14 }
    );

    observer.observe(section);
  }

  // 2. Category filter
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-gallery-filter') || 'all';

      filterBtns.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle('is-active', isSelected);
        b.setAttribute('aria-pressed', String(isSelected));
      });

      galleryItems.forEach((item) => {
        const cat = item.getAttribute('data-gallery-category');
        const show = selected === 'all' || cat === selected;
        item.hidden = !show;
        if (show) item.classList.add('is-visible');
      });
    });
  });

  // 3. Lightbox helpers
  const getVisibleTriggers = () =>
    triggers.filter((btn) => !btn.closest('.gallery-item')?.hidden);

  const renderSlide = (index) => {
    const visible = getVisibleTriggers();
    if (!visible.length || !lightboxImg) return;

    const wrappedIndex = ((index % visible.length) + visible.length) % visible.length;
    activeIndex = wrappedIndex;

    const current = visible[activeIndex];
    const src = current.getAttribute('data-src') || current.querySelector('img')?.getAttribute('src') || '';
    const title = current.getAttribute('data-title') || '';
    const caption = current.getAttribute('data-caption') || '';
    const alt = current.querySelector('img')?.getAttribute('alt') || title;

    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCaption) lightboxCaption.textContent = caption;
  };

  const openLightbox = (trigger) => {
    if (!lightbox) return;
    const visible = getVisibleTriggers();
    const idx = visible.indexOf(trigger);
    if (idx === -1) return;

    lastTrigger = trigger;
    renderSlide(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.gallery-lightbox__close')?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(btn));
  });

  prevBtn?.addEventListener('click', () => renderSlide(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(activeIndex + 1));
  closeEls.forEach((el) => el.addEventListener('click', closeLightbox));

  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderSlide(activeIndex - 1);
    if (event.key === 'ArrowRight') renderSlide(activeIndex + 1);
  });
})();