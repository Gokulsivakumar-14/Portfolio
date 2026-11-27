'use strict';

/**
 * Configurable Portfolio Links & Metadata
 * Update these values to attach your LinkedIn URL, verified project tags,
 * GitHub repository URLs, or live demo links without modifying HTML.
 */
const PORTFOLIO_CONFIG = {
  email: 'gokul60714@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/gokul-s-28762632b',
  projects: {
    'hospital-management': {
      tags: [], // Add verified stack tags here later if desired
      githubUrl: '',
      demoUrl: '',
    },
    movieflix: {
      tags: [],
      githubUrl: '',
      demoUrl: '',
    },
    'library-management': {
      tags: [],
      githubUrl: '',
      demoUrl: '',
    },
    brainseg: {
      tags: ['Deep Learning', 'Image Processing', 'Image Segmentation'],
      githubUrl: '',
      demoUrl: '',
    },
  },
};

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollHeaderAndProgress();
  initMobileMenu();
  initActiveSectionObserver();
  initAboutTextReveal();
  initRevealObserver();
  initConfigurableLinks();
  initContactForm();
  initBackToTop();
  initHeroWaveDots();
});

/**
 * Manages Light / Dark theme switching with localStorage persistence.
 */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (!toggleBtn) return;

  const STORAGE_KEY = 'gokul-portfolio-theme';

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    toggleBtn.setAttribute('aria-checked', String(isDark));
    toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#041d1b' : '#f0ede4');
    }
  };

  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      savedTheme = stored;
    }
  } catch (_) {
    // Ignore storage errors in restricted browsing modes
  }

  applyTheme(savedTheme);

  toggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }
  });
}

/**
 * Splits the About editorial statement into staggered word spans for smooth scroll reveal.
 */
function initAboutTextReveal() {
  const statement = document.getElementById('about-statement');
  if (!statement) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const words = statement.textContent.trim().split(/\s+/);
  statement.textContent = '';

  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'word-reveal';
    span.textContent = word;
    span.style.transitionDelay = `${Math.min(index * 28, 420)}ms`;
    statement.appendChild(span);

    if (index < words.length - 1) {
      statement.appendChild(document.createTextNode(' '));
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          statement.classList.add('is-in-view');
          obs.unobserve(statement);
        }
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(statement);
}

/**
 * Updates sticky header backdrop and top scroll progress bar.
 */
function initScrollHeaderAndProgress() {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');

  const updateOnScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();
}

/**
 * Manages mobile drawer navigation, focus safety, and Escape key closing.
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  if (!toggleBtn || !mobileMenu) return;

  const setMenuState = (open) => {
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });
}

/**
 * Highlights the active navigation item as sections enter the viewport.
 */
function initActiveSectionObserver() {
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const mobileLinks = document.querySelectorAll('.mobile-menu__link');
  const sections = document.querySelectorAll('main section[id]');

  if (!sections.length) return;

  const setActiveNav = (sectionId) => {
    const targetId = mapSectionToNavId(sectionId);

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-link') === targetId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    mobileLinks.forEach((link) => {
      const hrefId = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('is-active', hrefId === targetId);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    {
      rootMargin: '-35% 0px -50% 0px',
      threshold: 0.05,
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Maps secondary timeline/credential sections to their parent nav anchor.
 */
function mapSectionToNavId(sectionId) {
  if (sectionId === 'education' || sectionId === 'certifications') {
    return 'experience';
  }
  return sectionId;
}

/**
 * Triggers entrance animations once elements enter the viewport.
 */
function initRevealObserver() {
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (!revealNodes.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

/**
 * Hydrates configurable LinkedIn and project repository/demo links.
 */
function initConfigurableLinks() {
  const linkedinLinks = document.querySelectorAll('[data-linkedin-link]');
  const configuredLinkedin = PORTFOLIO_CONFIG.linkedinUrl.trim();

  linkedinLinks.forEach((link) => {
    if (configuredLinkedin) {
      link.setAttribute('href', configuredLinkedin);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
      const label = link.querySelector('[data-linkedin-label]');
      if (label) label.textContent = 'LinkedIn Profile';
    } else {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        showToast('LinkedIn profile link coming soon — configurable in script.js.');
      });
    }
  });

  Object.entries(PORTFOLIO_CONFIG.projects).forEach(([projectId, config]) => {
    const tagsContainer = document.querySelector(`[data-project-tags="${projectId}"]`);
    const actionsContainer = document.querySelector(`[data-project-actions="${projectId}"]`);

    if (tagsContainer && Array.isArray(config.tags) && config.tags.length > 0) {
      tagsContainer.hidden = false;
      tagsContainer.innerHTML = '';
      config.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'project-tag';
        span.textContent = tag;
        tagsContainer.appendChild(span);
      });
    }

    if (actionsContainer) {
      const hasGithub = Boolean(config.githubUrl && config.githubUrl.trim());
      const hasDemo = Boolean(config.demoUrl && config.demoUrl.trim());

      if (hasGithub || hasDemo) {
        actionsContainer.hidden = false;
        actionsContainer.innerHTML = '';
        if (hasDemo) {
          actionsContainer.appendChild(createActionLink(config.demoUrl, 'View Project', 'btn btn--primary'));
        }
        if (hasGithub) {
          actionsContainer.appendChild(createActionLink(config.githubUrl, 'GitHub Repository', 'btn btn--secondary'));
        }
      }
    }
  });
}

function createActionLink(url, text, className) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = className;
  anchor.textContent = text;
  return anchor;
}

/**
 * Handles frontend-only contact form submission via mailto:.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-form-status');
  if (!form || !statusEl) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      statusEl.hidden = false;
      statusEl.textContent = 'Please fill in your name, email address, and message before sending.';
      statusEl.className = 'contact-form__note is-error';
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      statusEl.hidden = false;
      statusEl.textContent = 'Please enter a valid email address.';
      statusEl.className = 'contact-form__note is-error';
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailtoUri = `mailto:${PORTFOLIO_CONFIG.email}?subject=${subject}&body=${body}`;

    statusEl.hidden = false;
    statusEl.textContent = 'Opening your email client with your pre-filled message...';
    statusEl.className = 'contact-form__note is-success';
    window.location.href = mailtoUri;
  });
}

/**
 * Smoothly scrolls back to the top of the page.
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener('click', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  });
}

/**
 * Renders a live, undulating dot-matrix wave animation on the #home canvas.
 */
function initHeroWaveDots() {
  const canvas = document.getElementById('hero-wave-canvas');
  const hero = document.getElementById('home');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spacing = 26;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let startTime = performance.now();

  const resizeCanvas = () => {
    width = hero.clientWidth;
    height = hero.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawFrame = (now) => {
    const t = reducedMotion ? 0 : (now - startTime) * 0.0012;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    ctx.clearRect(0, 0, width, height);

    const cols = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    const offsetX = ((width % spacing) * 0.5) - spacing * 0.5;
    const offsetY = ((height % spacing) * 0.5) - spacing * 0.5;

    for (let r = 0; r < rows; r++) {
      const gy = offsetY + r * spacing;
      for (let c = 0; c < cols; c++) {
        const gx = offsetX + c * spacing;
        const waveA = Math.sin(gx * 0.014 - t * 1.45 + gy * 0.008);
        const waveB = Math.cos(gy * 0.017 + t * 1.05 - gx * 0.006);
        const wave = (waveA + waveB) * 0.5;

        const x = gx + waveA * 2.2;
        const y = gy + wave * 6.5;
        const radius = 1.25 + (wave + 1) * 0.58;
        const alpha = 0.2 + (wave + 1) * 0.16;

        if (isDark) {
          ctx.fillStyle =
            wave > 0.35
              ? `rgba(240, 237, 228, ${alpha.toFixed(2)})`
              : `rgba(94, 234, 212, ${(alpha * 0.85).toFixed(2)})`;
        } else {
          ctx.fillStyle =
            wave > 0.35
              ? `rgba(13, 148, 136, ${(alpha + 0.06).toFixed(2)})`
              : `rgba(0, 71, 65, ${alpha.toFixed(2)})`;
        }

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!reducedMotion && isVisible) {
      rafId = window.requestAnimationFrame(drawFrame);
    } else {
      rafId = null;
    }
  };

  const startLoop = () => {
    if (!reducedMotion && isVisible && rafId === null) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  };

  resizeCanvas();
  drawFrame(performance.now());

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      if (reducedMotion || !isVisible) {
        drawFrame(performance.now());
      }
    });
    ro.observe(hero);
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoop();
          } else if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        });
      },
      { threshold: 0.02 }
    );
    io.observe(hero);
  }

  startLoop();
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}
