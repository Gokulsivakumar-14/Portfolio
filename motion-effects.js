(() => {
  'use strict';

                          
              
              
                    
                    
                    
                  
                        
   

                       
                    
               
               
                
                   
                    
                                      
   

  const reducedMotionQuery                 = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery                 = window.matchMedia('(hover: hover) and (pointer: fine)');

  const isReducedMotion = ()          => reducedMotionQuery.matches;
  const hasFinePointer = ()          => finePointerQuery.matches;

  const lerp = (start        , end        , factor        )         => start + (end - start) * factor;
  const clamp = (value        , min        , max        )         => Math.min(max, Math.max(min, value));

  /**
   * Ensures project preview images always render cleanly by falling back to bundled local assets
   * if an external image fails or is blocked.
   */
  function initProjectMediaFallbacks()       {
    const fallbackMap                         = {
      'hospital-management': 'assets/project-hospital.jpg',
      movieflix: 'assets/project-movieflix.jpg',
      'library-management': 'assets/project-library.jpg',
      brainseg: 'assets/project-brainseg.jpg',
    };

    const cards = document.querySelectorAll             ('.project-card[data-project-id]');
    cards.forEach((card) => {
      const id = card.getAttribute('data-project-id') ?? '';
      const fallbackSrc = fallbackMap[id];
      const img = card.querySelector                  ('.project-card__media img');
      if (!img || !fallbackSrc) return;

      const applyFallback = ()       => {
        if (img.dataset.fallbackApplied === 'true') return;
        img.dataset.fallbackApplied = 'true';
        img.src = fallbackSrc;
      };

      img.addEventListener('error', applyFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        applyFallback();
      }
    });
  }

  /**
   * Sliding active indicator inside the desktop pill navigation.
   */
  function initSlidingNavIndicator()       {
    const navList = document.querySelector             ('.nav-pill .nav-list');
    if (!navList) return;

    const glider = document.createElement('span');
    glider.className = 'nav-pill__glider';
    glider.setAttribute('aria-hidden', 'true');
    navList.prepend(glider);

    let rafId = 0;

    const syncGlider = (instant = false)       => {
      const activeLink = navList.querySelector             ('.nav-link.is-active');
      if (!activeLink) {
        glider.style.opacity = '0';
        return;
      }

      const listRect = navList.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      if (listRect.width === 0 || linkRect.width === 0) {
        glider.style.opacity = '0';
        return;
      }

      const left = linkRect.left - listRect.left;
      const top = linkRect.top - listRect.top;

      if (instant) {
        glider.style.transition = 'none';
      }

      glider.style.opacity = '1';
      glider.style.width = `${linkRect.width.toFixed(1)}px`;
      glider.style.height = `${linkRect.height.toFixed(1)}px`;
      glider.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;

      if (instant) {
        void glider.offsetWidth;
        glider.style.transition = '';
      }
    };

    const scheduleSync = ()       => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => syncGlider(false));
    };

    const observer = new MutationObserver(scheduleSync);
    observer.observe(navList, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });

    window.addEventListener('resize', () => syncGlider(true), { passive: true });
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => syncGlider(true));
    }
    syncGlider(true);
  }

  /**
   * Adds staggered entrance indices and builds a dual-track infinite kinetic skill ticker
   * directly from the existing skill chips in the DOM (no new details added).
   */
  function initStaggeredChoreography()       {
    const staggerGroups = [
      '.qualities-wrap .quality-pill',
      '.skills__grid .skill-chip',
      '.cert-grid .cert-card',
      '.strengths-panel__list .strength-pill',
      '.contact-details .contact-details__item',
    ];

    staggerGroups.forEach((selector) => {
      const nodes = document.querySelectorAll             (selector);
      nodes.forEach((node, idx) => {
        node.style.setProperty('--stagger-delay', `${Math.min(idx * 45, 360)}ms`);
      });
    });

    const skillsContainer = document.querySelector             ('#skills .container');
    const sourceChips = Array.from(document.querySelectorAll             ('#skills .skill-chip'));
    if (!skillsContainer || !sourceChips.length) return;

    const tickerWrap = document.createElement('div');
    tickerWrap.className = 'skills-ticker';
    tickerWrap.setAttribute('aria-hidden', 'true');
    tickerWrap.setAttribute('data-reveal', '');

    const createRow = (chips               , reverse         )              => {
      const row = document.createElement('div');
      row.className = `skills-ticker__row ${reverse ? 'skills-ticker__row--reverse' : ''}`;

      const track = document.createElement('div');
      track.className = 'skills-ticker__track';

      for (let repeat = 0; repeat < 3; repeat += 1) {
        chips.forEach((chip) => {
          const clone = chip.cloneNode(true)               ;
          clone.classList.add('skills-ticker__pill');
          clone.removeAttribute('style');
          track.appendChild(clone);
        });
      }

      row.appendChild(track);
      return row;
    };

    const midpoint = Math.ceil(sourceChips.length / 2);
    const firstHalf = sourceChips.slice(0, midpoint);
    const secondHalf = sourceChips.slice(midpoint);

    tickerWrap.appendChild(createRow(firstHalf.concat(secondHalf), false));
    tickerWrap.appendChild(createRow(secondHalf.concat(firstHalf), true));
    skillsContainer.appendChild(tickerWrap);

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      tickerWrap.classList.add('is-in-view');
    } else {
      const revealObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tickerWrap.classList.add('is-in-view');
              obs.unobserve(tickerWrap);
            }
          });
        },
        { threshold: 0.1 }
      );
      revealObs.observe(tickerWrap);
    }
  }

  /**
   * 3D spring-damped perspective tilt + radial cursor spotlight across cards.
   */
  function initCardTiltAndSpotlight()       {
    if (isReducedMotion() || !hasFinePointer()) return;

    const spotlightSelector =
      '.skill-card, .project-card, .exp-card, .edu-card, .cert-card, .strengths-panel, .contact__form-wrap, .contact-details__item';
    const tiltSelector = '.skill-card, .project-card, .exp-card, .cert-card';

    const spotlightEls = document.querySelectorAll             (spotlightSelector);
    const tiltMap = new Map                        ();
    let rafId = 0;

    spotlightEls.forEach((el) => {
      el.classList.add('has-spotlight');
    });

    document.querySelectorAll             (tiltSelector).forEach((el) => {
      el.classList.add('has-tilt');
      const isLarge = el.classList.contains('project-card') || el.classList.contains('exp-card');
      el.dataset.tiltMax = isLarge ? '3.2' : '5.5';
      tiltMap.set(el, {
        el,
        rx: 0,
        ry: 0,
        trx: 0,
        tryVal: 0,
        active: false,
        mediaImg: el.querySelector                  ('.project-card__media img'),
      });
    });

    const stepTilt = ()       => {
      rafId = 0;
      let anyMoving = false;

      tiltMap.forEach((state) => {
        const factor = state.active ? 0.14 : 0.09;
        state.rx = lerp(state.rx, state.trx, factor);
        state.ry = lerp(state.ry, state.tryVal, factor);

        const mag = Math.abs(state.rx) + Math.abs(state.ry);
        if (state.active || mag > 0.02) {
          anyMoving = true;
          state.el.style.setProperty('--tilt-rx', `${state.rx.toFixed(3)}deg`);
          state.el.style.setProperty('--tilt-ry', `${state.ry.toFixed(3)}deg`);
          if (state.mediaImg) {
            const imgX = (-state.ry * 1.6).toFixed(2);
            const imgY = (state.rx * 1.6).toFixed(2);
            state.mediaImg.style.setProperty('--img-tx', `${imgX}px`);
            state.mediaImg.style.setProperty('--img-ty', `${imgY}px`);
          }
        } else {
          state.rx = 0;
          state.ry = 0;
          state.el.style.removeProperty('--tilt-rx');
          state.el.style.removeProperty('--tilt-ry');
          if (state.mediaImg) {
            state.mediaImg.style.removeProperty('--img-tx');
            state.mediaImg.style.removeProperty('--img-ty');
          }
        }
      });

      if (anyMoving) {
        rafId = requestAnimationFrame(stepTilt);
      }
    };

    const wakeTilt = ()       => {
      if (!rafId) rafId = requestAnimationFrame(stepTilt);
    };

    spotlightEls.forEach((el) => {
      el.addEventListener(
        'pointermove',
        (event              ) => {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          const px = event.clientX - rect.left;
          const py = event.clientY - rect.top;
          el.style.setProperty('--mx', `${px.toFixed(1)}px`);
          el.style.setProperty('--my', `${py.toFixed(1)}px`);
          el.style.setProperty('--spot-opacity', '1');

          const tiltState = tiltMap.get(el);
          if (tiltState) {
            const maxDeg = Number(el.dataset.tiltMax || '4');
            const nx = (px / rect.width - 0.5) * 2;
            const ny = (py / rect.height - 0.5) * 2;
            tiltState.trx = clamp(-ny * maxDeg, -maxDeg, maxDeg);
            tiltState.tryVal = clamp(nx * maxDeg, -maxDeg, maxDeg);
            tiltState.active = true;
            wakeTilt();
          }
        },
        { passive: true }
      );

      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--spot-opacity', '0');
        const tiltState = tiltMap.get(el);
        if (tiltState) {
          tiltState.trx = 0;
          tiltState.tryVal = 0;
          tiltState.active = false;
          wakeTilt();
        }
      });
    });
  }

  /**
   * Magnetic pull effect for buttons, social pills, and back-to-top controls.
   */
  function initMagneticElements()       {
    if (isReducedMotion() || !hasFinePointer()) return;

    const targets = document.querySelectorAll             ('.btn, .social-pill, .back-to-top');
    targets.forEach((el) => {
      el.classList.add('is-magnetic');

      el.addEventListener(
        'pointermove',
        (event              ) => {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = clamp((event.clientX - cx) * 0.22, -10, 10);
          const dy = clamp((event.clientY - cy) * 0.26, -8, 8);
          el.style.setProperty('--mag-x', `${dx.toFixed(2)}px`);
          el.style.setProperty('--mag-y', `${dy.toFixed(2)}px`);
        },
        { passive: true }
      );

      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });

      el.addEventListener('click', (event            ) => {
        if (!el.classList.contains('btn')) return;
        const rect = el.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn__ripple';
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;
        el.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 650);
      });
    });
  }

  /**
   * Smooth custom pointer aura ring and follower dot for fine desktop pointers.
   */
  function initCustomCursor()       {
    if (isReducedMotion() || !hasFinePointer()) return;

    const aura = document.getElementById('cursor-aura');
    const dot = document.getElementById('cursor-dot');
    if (!aura || !dot) return;

    const pointer               = {
      x: -200,
      y: -200,
      targetX: -200,
      targetY: -200,
      active: false,
      scale: 1,
      targetScale: 1,
    };

    let dotX = -200;
    let dotY = -200;
    let rafId = 0;

    const interactiveSelector =
      'a, button, input, textarea, .skill-chip, .quality-pill, .strength-pill, .elastic-lettering, .cert-card';

    const loop = ()       => {
      rafId = 0;
      pointer.x = lerp(pointer.x, pointer.targetX, 0.16);
      pointer.y = lerp(pointer.y, pointer.targetY, 0.16);
      pointer.scale = lerp(pointer.scale, pointer.targetScale, 0.18);

      dotX = lerp(dotX, pointer.targetX, 0.45);
      dotY = lerp(dotY, pointer.targetY, 0.45);

      aura.style.transform = `translate3d(${pointer.x.toFixed(1)}px, ${pointer.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${pointer.scale.toFixed(3)})`;
      dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) translate(-50%, -50%)`;

      const settling =
        Math.abs(pointer.x - pointer.targetX) > 0.25 ||
        Math.abs(pointer.y - pointer.targetY) > 0.25 ||
        Math.abs(pointer.scale - pointer.targetScale) > 0.01;

      if (settling) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const wake = ()       => {
      if (!rafId) rafId = requestAnimationFrame(loop);
    };

    window.addEventListener(
      'pointermove',
      (event              ) => {
        if (!pointer.active) {
          pointer.x = event.clientX;
          pointer.y = event.clientY;
          dotX = event.clientX;
          dotY = event.clientY;
          pointer.active = true;
          aura.classList.add('is-visible');
          dot.classList.add('is-visible');
        }

        pointer.targetX = event.clientX;
        pointer.targetY = event.clientY;

        const target = event.target                  ;
        const isInteractive = Boolean(target?.closest(interactiveSelector));
        pointer.targetScale = isInteractive ? 1.75 : 1;
        aura.classList.toggle('is-hovering', isInteractive);
        dot.classList.toggle('is-hovering', isInteractive);
        wake();
      },
      { passive: true }
    );

    window.addEventListener('pointerdown', () => {
      pointer.targetScale = 0.8;
      wake();
    });

    window.addEventListener('pointerup', () => {
      pointer.targetScale = aura.classList.contains('is-hovering') ? 1.75 : 1;
      wake();
    });

    document.documentElement.addEventListener('pointerleave', () => {
      pointer.active = false;
      aura.classList.remove('is-visible');
      dot.classList.remove('is-visible');
    });
  }

  /**
   * Scroll-linked kinematics:
   * - Hero depth parallax
   * - Scroll-drawn timeline progress tracks
   * - Velocity-reactive marquee speed
   * - Subtle ambient orb drift
   */
  function initScrollKinematics()       {
    const heroSection = document.getElementById('home');
    const heroContent = document.querySelector             ('.hero__content');
    const heroAmbient = document.querySelector             ('.hero__ambient');
    const timelines = document.querySelectorAll             ('.timeline');
    const marqueeTrack = document.querySelector             ('.marquee__track');
    const marqueeWrap = document.querySelector             ('.marquee');
    const orbs = document.querySelectorAll             ('.ambient-orb');

    timelines.forEach((timeline) => {
      const progress = document.createElement('span');
      progress.className = 'timeline__progress';
      progress.setAttribute('aria-hidden', 'true');
      timeline.prepend(progress);
    });

    if (isReducedMotion()) {
      document.querySelectorAll             ('.timeline__progress').forEach((bar) => {
        bar.style.transform = 'scaleY(1)';
      });
      return;
    }

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let marqueeOffset = 0;
    let marqueeHovered = false;
    let marqueeWidth = 0;
    let lastTime = performance.now();

    if (marqueeTrack) {
      marqueeTrack.style.animation = 'none';
      const measure = ()       => {
        marqueeWidth = marqueeTrack.scrollWidth / 2;
      };
      measure();
      window.addEventListener('resize', measure, { passive: true });
      marqueeWrap?.addEventListener('mouseenter', () => {
        marqueeHovered = true;
      });
      marqueeWrap?.addEventListener('mouseleave', () => {
        marqueeHovered = false;
      });
    }

    const updateScrollState = ()       => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      scrollVelocity = clamp(scrollVelocity + Math.abs(dy) * 0.45, 0, 22);

      // Hero parallax
      if (heroSection && heroContent) {
        const heroHeight = Math.max(heroSection.offsetHeight, 1);
        const progress = clamp(y / heroHeight, 0, 1.2);
        heroContent.style.transform = `translate3d(0, ${(progress * 34).toFixed(1)}px, 0)`;
        heroContent.style.opacity = `${clamp(1 - progress * 0.65, 0.25, 1).toFixed(3)}`;
        if (heroAmbient) {
          heroAmbient.style.transform = `translate3d(-50%, ${(progress * 48).toFixed(1)}px, 0) scale(${(1 + progress * 0.08).toFixed(3)})`;
        }
      }

      // Timeline vertical draw progress
      const viewportH = window.innerHeight || 800;
      timelines.forEach((timeline) => {
        const bar = timeline.querySelector             ('.timeline__progress');
        if (!bar) return;
        const rect = timeline.getBoundingClientRect();
        const start = viewportH * 0.78;
        const end = viewportH * 0.24;
        const total = rect.height + (start - end);
        const ratio = clamp((start - rect.top) / Math.max(total, 1), 0, 1);
        bar.style.transform = `scaleY(${ratio.toFixed(4)})`;
      });

      // Ambient orbs gentle parallax
      orbs.forEach((orb, idx) => {
        const speed = idx % 2 === 0 ? 0.045 : -0.035;
        orb.style.setProperty('--orb-py', `${(y * speed).toFixed(1)}px`);
      });
    };

    const tick = (now        )       => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (marqueeTrack && marqueeWidth > 0) {
        const baseSpeed = marqueeHovered ? 24 : 74;
        const boost = scrollVelocity * 9;
        marqueeOffset = (marqueeOffset + (baseSpeed + boost) * dt) % marqueeWidth;
        marqueeTrack.style.transform = `translate3d(-${marqueeOffset.toFixed(2)}px, 0, 0)`;
      }

      scrollVelocity = lerp(scrollVelocity, 0, 0.08);
      requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
    requestAnimationFrame(tick);
  }

  /**
   * Smooth count-up animation for Education metrics (7.90, 84.33%, 77.80%)
   * preserving exact numbers and formatting.
   */
  function initMetricCountUp()       {
    const metricEls = document.querySelectorAll             ('.edu-card__metric-value');
    if (!metricEls.length || isReducedMotion() || !('IntersectionObserver' in window)) return;

    const animateMetric = (el             )       => {
      const raw = el.textContent?.trim() ?? '';
      const match = raw.match(/^([\d.]+)(.*)$/);
      if (!match) return;

      const target = parseFloat(match[1]);
      const suffix = match[2] ?? '';
      const decimals = (match[1].split('.')[1] ?? '').length;
      const duration = 1150;
      const startTime = performance.now();

      const step = (now        )       => {
        const t = clamp((now - startTime) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3.2);
        const current = target * eased;
        el.textContent = `${current.toFixed(decimals)}${suffix}`;
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = raw;
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target               ;
            animateMetric(el);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.45 }
    );

    metricEls.forEach((el) => observer.observe(el));
  }

  /**
   * Adds quick one-click copy action pills for phone and email contact items
   * without altering any displayed contact information.
   */
  function initQuickCopyActions()       {
    const items = document.querySelectorAll             ('.contact-details__item');
    items.forEach((item) => {
      const link = item.querySelector                   ('a[href^="mailto:"], a[href^="tel:"]');
      if (!link) return;

      const copyValue = link.textContent?.trim() ?? '';
      if (!copyValue) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-chip';
      btn.setAttribute('aria-label', `Copy ${copyValue}`);
      btn.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span>';

      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(copyValue);
          const span = btn.querySelector('span');
          if (span) span.textContent = 'Copied';
          btn.classList.add('is-copied');

          const toast = document.getElementById('toast');
          if (toast) {
            toast.textContent = `Copied ${copyValue} to clipboard.`;
            toast.hidden = false;
            window.setTimeout(() => {
              toast.hidden = true;
            }, 2600);
          }

          window.setTimeout(() => {
            if (span) span.textContent = 'Copy';
            btn.classList.remove('is-copied');
          }, 1800);
        } catch {
          // Clipboard permission fallback: do nothing disruptive
        }
      });

      const dd = item.querySelector('dd');
      if (dd) {
        dd.classList.add('contact-details__dd--with-copy');
        dd.appendChild(btn);
      }
    });
  }

  /**
   * Subtle floating atmospheric particle canvas across the viewport.
   */
  function initAmbientParticles()       {
    const canvas = document.getElementById('ambient-particles')                            ;
    if (!canvas || isReducedMotion()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

                        
                
                
                 
                 
                
                    
                    
                      
     

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles             = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;

    const createParticles = ()       => {
      const count = clamp(Math.floor((width * height) / 42000), 18, 42);
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(0.12 + Math.random() * 0.3),
        r: 1.1 + Math.random() * 1.9,
        alpha: 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        hueType: idx % 3,
      }));
    };

    const resize = ()       => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const draw = (time        )       => {
      rafId = 0;
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);
      const palette = ['45, 212, 191', '96, 165, 250', '251, 113, 133'];

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.15;
        p.y += p.vy;

        // Subtle pointer avoidance
        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          const force = (1 - dist / 110) * 0.65;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        if (p.y < -12) p.y = height + 12;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0018 + p.phase);
        const color = palette[p.hueType];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      (event              ) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    });

    resize();
    rafId = requestAnimationFrame(draw);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initProjectMediaFallbacks();
    initSlidingNavIndicator();
    initStaggeredChoreography();
    initCardTiltAndSpotlight();
    initMagneticElements();
    initCustomCursor();
    initScrollKinematics();
    initMetricCountUp();
    initQuickCopyActions();
    initAmbientParticles();
  });
})();
