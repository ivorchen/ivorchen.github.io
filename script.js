(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const progressBar = document.getElementById('readingProgress');
  const torontoTimeEl = document.getElementById('torontoTime');
  const currentYearEl = document.getElementById('currentYear');
  const toastEl = document.getElementById('toast');
  const timelineFill = document.getElementById('timelineFill');
  const careerLedger = document.getElementById('careerLedger');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const systemDarkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  // --------------------------------------------------------------------------
  // 1. Toast Notification
  // --------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // 2. System-Adaptive Paper / Ink Theme (Live OS Reactive + View Transition)
  // --------------------------------------------------------------------------
  const STORAGE_KEY = 'ic-theme-mode';

  const getSavedMode = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'paper' || saved === 'ink' || saved === 'auto') return saved;
    } catch (_) {}
    return 'auto';
  };

  const resolveTheme = (mode) => {
    if (mode === 'paper' || mode === 'ink') return mode;
    return systemDarkQuery && systemDarkQuery.matches ? 'ink' : 'paper';
  };

  const applyThemeDOM = (mode) => {
    const resolved = resolveTheme(mode);
    root.setAttribute('data-theme-mode', mode);
    if (resolved === 'ink') {
      root.setAttribute('data-theme', 'ink');
    } else {
      root.removeAttribute('data-theme');
    }

    if (themeLabel) {
      const labelName = resolved === 'ink' ? 'Ink' : 'Paper';
      themeLabel.textContent = mode === 'auto' ? `Auto · ${labelName}` : labelName;
    }
  };

  const setThemeMode = (nextMode, triggerEvent) => {
    try {
      if (nextMode === 'auto') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextMode);
      }
    } catch (_) {}

    const runUpdate = () => applyThemeDOM(nextMode);

    // Smooth circular ink-wash transition when user clicks toggle
    if (
      triggerEvent &&
      !reducedMotion &&
      typeof document.startViewTransition === 'function'
    ) {
      const rect = themeToggle ? themeToggle.getBoundingClientRect() : null;
      const x = rect ? `${Math.round(rect.left + rect.width / 2)}px` : '90%';
      const y = rect ? `${Math.round(rect.top + rect.height / 2)}px` : '34px';
      root.style.setProperty('--vt-x', x);
      root.style.setProperty('--vt-y', y);
      document.startViewTransition(runUpdate);
    } else {
      runUpdate();
    }
  };

  const cycleThemeMode = (triggerEvent) => {
    const currentMode = getSavedMode();
    const currentResolved = resolveTheme(currentMode);

    // Smart cycle: first click from Auto flips to the opposite theme immediately,
    // second click flips to the other manual theme, third click returns to Auto (System).
    let nextMode = 'auto';
    if (currentMode === 'auto') {
      nextMode = currentResolved === 'paper' ? 'ink' : 'paper';
    } else if (
      (currentMode === 'ink' && systemDarkQuery && !systemDarkQuery.matches) ||
      (currentMode === 'paper' && systemDarkQuery && systemDarkQuery.matches)
    ) {
      nextMode = currentMode === 'ink' ? 'paper' : 'ink';
    } else {
      nextMode = 'auto';
    }

    setThemeMode(nextMode, triggerEvent);

    const nextResolved = resolveTheme(nextMode);
    if (nextMode === 'auto') {
      showToast(`Following system (${nextResolved === 'ink' ? 'Ink' : 'Paper'})`);
    } else {
      showToast(`Pinned ${nextMode === 'ink' ? 'Ink' : 'Paper'} edition`);
    }
  };

  // Initialize from system or saved override
  applyThemeDOM(getSavedMode());

  // Live listen to OS appearance switches (macOS / Windows / iOS / browser)
  if (systemDarkQuery) {
    const handleSystemChange = () => {
      if (getSavedMode() === 'auto') {
        applyThemeDOM('auto');
      }
    };
    if (typeof systemDarkQuery.addEventListener === 'function') {
      systemDarkQuery.addEventListener('change', handleSystemChange);
    } else if (typeof systemDarkQuery.addListener === 'function') {
      systemDarkQuery.addListener(handleSystemChange);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', (event) => cycleThemeMode(event));
  }

  // Keyboard shortcut: press "T" to cycle Auto / Ink / Paper
  document.addEventListener('keydown', (event) => {
    if (
      event.key.toLowerCase() === 't' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
    ) {
      cycleThemeMode(event);
    }
  });

  // --------------------------------------------------------------------------
  // 3. Live Toronto Clock (America/Toronto)
  // --------------------------------------------------------------------------
  const updateTorontoClock = () => {
    if (!torontoTimeEl) return;
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZoneName: 'short',
      });
      torontoTimeEl.textContent = formatter.format(new Date());
    } catch (_) {
      torontoTimeEl.textContent = 'Toronto';
    }
  };
  updateTorontoClock();
  setInterval(updateTorontoClock, 30000);

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // 4. Scroll Progress, Active Nav Spy, Career Timeline Rail & Subtle Parallax
  // --------------------------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section || ''))
    .filter(Boolean);
  const ledgerEntries = Array.from(document.querySelectorAll('.ledger-entry'));
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  const revealNodes = Array.from(document.querySelectorAll('.reveal, .reveal-plate'));

  const revealAboveOrInView = () => {
    const thresholdY = window.innerHeight * 0.98;
    revealNodes.forEach((node) => {
      if (!node.classList.contains('is-visible')) {
        const rect = node.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          node.classList.add('is-visible');
        }
      }
    });
  };

  let ticking = false;
  const updateScrollEffects = () => {
    ticking = false;
    const scrollTop = window.scrollY;
    const vh = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight - vh;

    // Reading progress hairline
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    // Active section nav spy
    let activeId = sections[0]?.id || '';
    const offset = 150;
    for (const sec of sections) {
      if (sec.offsetTop - offset <= scrollTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });

    // Gray out portrait only after scrolling below the Profile section
    const profileSection = sections[0];
    if (profileSection && profileSection.id === 'profile') {
      const belowProfile = scrollTop >= profileSection.offsetTop + profileSection.offsetHeight - 150;
      document.body.classList.toggle('is-below-profile', belowProfile);
    }

    // Career Ledger scroll-drawn timeline rail & active nodes
    if (careerLedger && timelineFill) {
      const ledgerRect = careerLedger.getBoundingClientRect();
      const focusLine = vh * 0.58;
      const pct = Math.min(1, Math.max(0, (focusLine - ledgerRect.top) / Math.max(1, ledgerRect.height)));
      timelineFill.style.height = `${(pct * 100).toFixed(2)}%`;

      ledgerEntries.forEach((entry) => {
        if (entry.classList.contains('is-filtered-out')) return;
        const rect = entry.getBoundingClientRect();
        entry.classList.toggle('is-passed', rect.top <= focusLine);
      });
    }

    // Subtle editorial parallax on monograph plates
    if (!reducedMotion) {
      parallaxNodes.forEach((img) => {
        const speed = Number(img.dataset.parallax || 16);
        const parent = img.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom >= -50 && rect.top <= vh + 50) {
          const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
          const shift = Math.max(-speed, Math.min(speed, centerOffset * -speed * 1.4));
          img.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
        }
      });
    }

    revealAboveOrInView();
  };

  const requestScrollUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  };

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(requestScrollUpdate, 120));

  // IntersectionObserver for smooth editorial reveals
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  updateScrollEffects();

  // --------------------------------------------------------------------------
  // 5. Animated Lining-Numeral Metric Counters
  // --------------------------------------------------------------------------
  const metricCounters = Array.from(document.querySelectorAll('[data-count-to]'));
  const animateCounter = (el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || '';
    const pad = Number(el.dataset.countPad || 0);
    if (reducedMotion || !target) {
      el.textContent = `${String(target).padStart(pad, '0')}${suffix}`;
      return;
    }
    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.max(1, Math.round(eased * target));
      el.textContent = `${String(val).padStart(pad, '0')}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${String(target).padStart(pad, '0')}${suffix}`;
      }
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && metricCounters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    metricCounters.forEach((el) => counterObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 6. Career Ledger Filtering & Smooth Animated Stack Drawers
  // --------------------------------------------------------------------------
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const stackToggles = Array.from(document.querySelectorAll('.stack-toggle'));
  const toggleAllBtn = document.getElementById('toggleAllStacks');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      ledgerEntries.forEach((entry) => {
        const tags = (entry.dataset.tags || '').split(/\s+/);
        const visible = filter === 'all' || tags.includes(filter);
        entry.classList.toggle('is-filtered-out', !visible);
      });
      requestScrollUpdate();
    });
  });

  const setDrawerState = (toggleBtn, expanded) => {
    const entry = toggleBtn.closest('.ledger-entry');
    const drawer = entry?.querySelector('.ledger-stack-drawer');
    if (!drawer) return;
    toggleBtn.setAttribute('aria-expanded', String(expanded));
    drawer.setAttribute('aria-hidden', String(!expanded));
    drawer.classList.toggle('is-open', expanded);
  };

  stackToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextState = btn.getAttribute('aria-expanded') !== 'true';
      setDrawerState(btn, nextState);
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const expand = toggleAllBtn.getAttribute('aria-expanded') !== 'true';
      toggleAllBtn.setAttribute('aria-expanded', String(expand));
      toggleAllBtn.textContent = expand ? 'Collapse all stacks' : 'Expand all stacks';
      stackToggles.forEach((btn) => setDrawerState(btn, expand));
    });
  }

  // --------------------------------------------------------------------------
  // 7. Recommendation Full Letter Toggle
  // --------------------------------------------------------------------------
  const endorsementToggle = document.getElementById('endorsementToggle');
  const fullEndorsement = document.getElementById('fullEndorsement');
  if (endorsementToggle && fullEndorsement) {
    endorsementToggle.addEventListener('click', () => {
      const expanded = endorsementToggle.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      endorsementToggle.setAttribute('aria-expanded', String(next));
      fullEndorsement.setAttribute('aria-hidden', String(!next));
      fullEndorsement.classList.toggle('is-open', next);
      endorsementToggle.textContent = next ? 'Hide full letter' : 'Read full letter';
    });
  }

  // --------------------------------------------------------------------------
  // 8. Copy Email with Editorial Toast
  // --------------------------------------------------------------------------
  const copyBtn = document.getElementById('copyEmailHero');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || '';
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // --------------------------------------------------------------------------
  // 9. Subtle Pointer Sheen on Work Plates
  // --------------------------------------------------------------------------
  document.querySelectorAll('.work-plate').forEach((plate) => {
    plate.addEventListener('pointermove', (event) => {
      const rect = plate.getBoundingClientRect();
      plate.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      plate.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
})();
