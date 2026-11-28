(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const progressBar = document.getElementById('readingProgress');
  const torontoTimeEl = document.getElementById('torontoTime');
  const currentYearEl = document.getElementById('currentYear');
  const toastEl = document.getElementById('toast');

  // 1. Theme (Paper / Ink)
  const syncThemeUI = () => {
    const isInk = root.getAttribute('data-theme') === 'ink';
    if (themeLabel) themeLabel.textContent = isInk ? 'Ink' : 'Paper';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isInk ? '#111110' : '#F6F3EC');
  };

  const toggleTheme = () => {
    const isInk = root.getAttribute('data-theme') === 'ink';
    const next = isInk ? 'paper' : 'ink';
    if (next === 'ink') {
      root.setAttribute('data-theme', 'ink');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem('ic-theme', next);
    } catch (_) {}
    syncThemeUI();
  };

  syncThemeUI();
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // Keyboard shortcut: press "T" to switch Paper / Ink edition
  document.addEventListener('keydown', (event) => {
    if (
      event.key.toLowerCase() === 't' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
    ) {
      toggleTheme();
      showToast(
        root.getAttribute('data-theme') === 'ink'
          ? 'Switched to Ink edition'
          : 'Switched to Paper edition'
      );
    }
  });

  // 2. Live Toronto Clock (America/Toronto)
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

  // 3. Scroll Progress Hairline & Active Navigation Spy
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section || ''))
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    let activeId = sections[0]?.id || '';
    const offset = 140;
    for (const sec of sections) {
      if (sec.offsetTop - offset <= scrollTop) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // 4. Editorial Reveal Observer (also reveals passed elements on fast anchor jumps)
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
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
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    revealNodes.forEach((node) => observer.observe(node));
    window.addEventListener('scroll', revealAboveOrInView, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealAboveOrInView, 120));
    revealAboveOrInView();
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  // 5. Career Ledger Filtering & Stack Drawers
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const ledgerEntries = Array.from(document.querySelectorAll('.ledger-entry'));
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
    });
  });

  const setDrawerState = (toggleBtn, expanded) => {
    const entry = toggleBtn.closest('.ledger-entry');
    const drawer = entry?.querySelector('.ledger-stack-drawer');
    if (!drawer) return;
    toggleBtn.setAttribute('aria-expanded', String(expanded));
    drawer.hidden = !expanded;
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

  // 6. Recommendation Full Letter Toggle
  const endorsementToggle = document.getElementById('endorsementToggle');
  const fullEndorsement = document.getElementById('fullEndorsement');
  if (endorsementToggle && fullEndorsement) {
    endorsementToggle.addEventListener('click', () => {
      const expanded = endorsementToggle.getAttribute('aria-expanded') === 'true';
      endorsementToggle.setAttribute('aria-expanded', String(!expanded));
      fullEndorsement.hidden = expanded;
      endorsementToggle.textContent = expanded ? 'Read full letter' : 'Hide full letter';
    });
  }

  // 7. Copy Email with Editorial Toast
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

  // 8. Subtle Pointer Sheen on Work Plates
  document.querySelectorAll('.work-plate').forEach((plate) => {
    plate.addEventListener('pointermove', (event) => {
      const rect = plate.getBoundingClientRect();
      plate.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      plate.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
})();
