(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const soundToggle = document.getElementById('soundToggle');
  const soundLabel = document.getElementById('soundLabel');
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
    }, 2400);
  }

  // --------------------------------------------------------------------------
  // 2. Synthesized Web Audio UI Cues (bencho.dev-inspired, zero audio files)
  // --------------------------------------------------------------------------
  let soundEnabled = false;
  let audioCtx = null;

  const ensureAudio = () => {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  };

  const playCue = (kind = 'tick') => {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (kind === 'chime') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    if (kind === 'pop') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.05);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.065);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      return;
    }

    // Default crisp tactile tick
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.028);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  };

  const toggleSound = () => {
    soundEnabled = !soundEnabled;
    if (soundToggle) soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    if (soundLabel) soundLabel.textContent = soundEnabled ? 'Sound' : 'Muted';
    if (soundEnabled) {
      playCue('chime');
      showToast('Tactile UI sound enabled');
    } else {
      showToast('UI sound muted');
    }
  };

  if (soundToggle) {
    soundToggle.addEventListener('click', toggleSound);
  }

  // --------------------------------------------------------------------------
  // 3. System-Adaptive Auto Light / Dark Theme (Live OS Reactive)
  // --------------------------------------------------------------------------
  const STORAGE_KEY = 'ic-theme-mode';

  const getSavedMode = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'auto') return saved;
      if (saved === 'paper') return 'light';
      if (saved === 'ink') return 'dark';
    } catch (_) {}
    return 'auto';
  };

  const resolveTheme = (mode) => {
    if (mode === 'light' || mode === 'dark') return mode;
    return systemDarkQuery && systemDarkQuery.matches ? 'dark' : 'light';
  };

  const applyThemeDOM = (mode) => {
    const resolved = resolveTheme(mode);
    root.setAttribute('data-theme-mode', mode);
    if (resolved === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (themeLabel) {
      const name = resolved === 'dark' ? 'Dark' : 'Light';
      themeLabel.textContent = mode === 'auto' ? `Auto · ${name}` : name;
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

    const run = () => applyThemeDOM(nextMode);
    if (triggerEvent && !reducedMotion && typeof document.startViewTransition === 'function') {
      const rect = themeToggle ? themeToggle.getBoundingClientRect() : null;
      root.style.setProperty('--vt-x', rect ? `${Math.round(rect.left + rect.width / 2)}px` : '90%');
      root.style.setProperty('--vt-y', rect ? `${Math.round(rect.top + rect.height / 2)}px` : '32px');
      document.startViewTransition(run);
    } else {
      run();
    }
  };

  const cycleThemeMode = (triggerEvent) => {
    playCue('pop');
    const currentMode = getSavedMode();
    const currentResolved = resolveTheme(currentMode);

    let nextMode = 'auto';
    if (currentMode === 'auto') {
      nextMode = currentResolved === 'light' ? 'dark' : 'light';
    } else if (
      (currentMode === 'dark' && systemDarkQuery && !systemDarkQuery.matches) ||
      (currentMode === 'light' && systemDarkQuery && systemDarkQuery.matches)
    ) {
      nextMode = currentMode === 'dark' ? 'light' : 'dark';
    } else {
      nextMode = 'auto';
    }

    setThemeMode(nextMode, triggerEvent);
    const nextResolved = resolveTheme(nextMode);
    if (nextMode === 'auto') {
      showToast(`Following system (${nextResolved === 'dark' ? 'Obsidian Dark' : 'Gallery Light'})`);
    } else {
      showToast(`Pinned ${nextMode === 'dark' ? 'Obsidian Dark' : 'Gallery Light'}`);
    }
  };

  applyThemeDOM(getSavedMode());

  if (systemDarkQuery) {
    const onSystemThemeChange = () => {
      if (getSavedMode() === 'auto') {
        applyThemeDOM('auto');
      }
    };
    if (typeof systemDarkQuery.addEventListener === 'function') {
      systemDarkQuery.addEventListener('change', onSystemThemeChange);
    } else if (typeof systemDarkQuery.addListener === 'function') {
      systemDarkQuery.addListener(onSystemThemeChange);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', (e) => cycleThemeMode(e));
  }

  // --------------------------------------------------------------------------
  // 4. Live Toronto Clock (America/Toronto)
  // --------------------------------------------------------------------------
  const updateClock = () => {
    if (!torontoTimeEl) return;
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      torontoTimeEl.textContent = fmt.format(new Date());
    } catch (_) {
      torontoTimeEl.textContent = 'Toronto';
    }
  };
  updateClock();
  setInterval(updateClock, 30000);

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // 5. Zero-Reflow Scroll Loop (Cached Layout Metrics + GPU Transforms Only)
  // --------------------------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll('.nav-pill[data-section]'));
  const sections = navLinks.map((a) => document.getElementById(a.dataset.section || '')).filter(Boolean);
  const ledgerCards = Array.from(document.querySelectorAll('.ledger-card'));
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  const revealNodes = Array.from(document.querySelectorAll('.rv'));

  let layout = {
    vh: window.innerHeight,
    docHeight: 1,
    profileBottom: 900,
    sectionTops: [],
    ledgerTop: 0,
    ledgerHeight: 1,
    cardTops: [],
    parallaxItems: [],
  };

  function measureLayout() {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
    const sectionTops = sections.map((sec) => ({
      id: sec.id,
      top: sec.getBoundingClientRect().top + sy,
      height: sec.offsetHeight,
    }));
    const profileEntry = sectionTops.find((s) => s.id === 'profile');
    const profileBottom = profileEntry ? profileEntry.top + profileEntry.height : 900;

    let ledgerTop = 0;
    let ledgerHeight = 1;
    if (careerLedger) {
      const lr = careerLedger.getBoundingClientRect();
      ledgerTop = lr.top + sy;
      ledgerHeight = Math.max(1, lr.height);
    }

    const cardTops = ledgerCards.map((card) => ({
      el: card,
      hidden: card.classList.contains('is-filtered-out'),
      top: card.classList.contains('is-filtered-out') ? Infinity : card.getBoundingClientRect().top + sy,
    }));

    const parallaxItems = parallaxNodes.map((img) => {
      const parent = img.parentElement;
      const pr = parent ? parent.getBoundingClientRect() : null;
      return {
        img,
        speed: Number(img.dataset.parallax || 12),
        center: pr ? pr.top + sy + pr.height / 2 : 0,
        top: pr ? pr.top + sy : 0,
        bottom: pr ? pr.bottom + sy : 0,
      };
    });

    layout = { vh, docHeight, profileBottom, sectionTops, ledgerTop, ledgerHeight, cardTops, parallaxItems };
  }

  let lastActiveId = '';
  let lastBelowProfile = false;
  let ticking = false;

  const updateScroll = () => {
    ticking = false;
    const sy = window.scrollY;
    const { vh, docHeight, profileBottom, sectionTops, ledgerTop, ledgerHeight, cardTops, parallaxItems } = layout;

    // GPU-only scroll progress meter
    if (progressBar) {
      const pct = Math.min(1, Math.max(0, sy / docHeight));
      progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }

    // Active section nav spy (zero DOM reads)
    let activeId = sectionTops[0]?.id || '';
    for (let i = 0; i < sectionTops.length; i++) {
      if (sectionTops[i].top - 150 <= sy) {
        activeId = sectionTops[i].id;
      }
    }
    if (activeId !== lastActiveId) {
      lastActiveId = activeId;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === activeId);
      });
    }

    // Portrait stays colorful in #profile, grays out only below #profile
    const below = sy >= profileBottom - 150;
    if (below !== lastBelowProfile) {
      lastBelowProfile = below;
      document.body.classList.toggle('is-below-profile', below);
    }

    // Career Ledger GPU-only timeline rail
    const focusY = sy + vh * 0.58;
    if (timelineFill && ledgerHeight > 1) {
      const pct = Math.min(1, Math.max(0, (focusY - ledgerTop) / ledgerHeight));
      timelineFill.style.transform = `scaleY(${pct.toFixed(4)})`;
      for (let i = 0; i < cardTops.length; i++) {
        const c = cardTops[i];
        if (!c.hidden) {
          c.el.classList.toggle('is-passed', c.top <= focusY);
        }
      }
    }

    // Pure math parallax (zero getBoundingClientRect during scroll!)
    if (!reducedMotion) {
      const viewCenter = sy + vh / 2;
      for (let i = 0; i < parallaxItems.length; i++) {
        const p = parallaxItems[i];
        if (p.bottom >= sy - 60 && p.top <= sy + vh + 60) {
          const offset = (p.center - viewCenter) / vh;
          const shift = Math.max(-p.speed, Math.min(p.speed, offset * -p.speed * 1.25));
          p.img.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
        }
      }
    }
  };

  const requestScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScroll);
    }
  };

  const refreshMetricsAndScroll = () => {
    measureLayout();
    requestScroll();
  };

  let resizeTimer = null;
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      refreshMetricsAndScroll();
      positionFilterThumb();
    }, 120);
  }, { passive: true });

  window.addEventListener('hashchange', () => {
    setTimeout(() => {
      const limit = window.innerHeight * 0.98;
      revealNodes.forEach((n) => {
        if (!n.classList.contains('in') && n.getBoundingClientRect().top <= limit) {
          n.classList.add('in');
        }
      });
      refreshMetricsAndScroll();
    }, 120);
  });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );
    revealNodes.forEach((n) => {
      if (!n.classList.contains('in')) obs.observe(n);
    });
  } else {
    revealNodes.forEach((n) => n.classList.add('in'));
  }

  window.addEventListener('load', refreshMetricsAndScroll, { once: true });
  measureLayout();

  // --------------------------------------------------------------------------
  // 6. Animated Tabular Metric Counters
  // --------------------------------------------------------------------------
  const counters = Array.from(document.querySelectorAll('[data-count-to]'));
  const runCounter = (el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || '';
    const pad = Number(el.dataset.countPad || 0);
    if (reducedMotion || !target) {
      el.textContent = `${String(target).padStart(pad, '0')}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 820;
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.max(1, Math.round(eased * target));
      el.textContent = `${String(val).padStart(pad, '0')}${suffix}`;
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = `${String(target).padStart(pad, '0')}${suffix}`;
    };
    requestAnimationFrame(frame);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const cObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCounter(e.target);
            cObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  // --------------------------------------------------------------------------
  // 7. Segmented Sliding Filter Thumb + Career Stack Drawers
  // --------------------------------------------------------------------------
  const filterTrack = document.getElementById('filterTrack');
  const filterThumb = document.getElementById('filterThumb');
  const segButtons = Array.from(document.querySelectorAll('.seg-btn'));
  const stackButtons = Array.from(document.querySelectorAll('.stack-pill'));
  const toggleAllBtn = document.getElementById('toggleAllStacks');

  function positionFilterThumb() {
    if (!filterTrack || !filterThumb) return;
    const active = filterTrack.querySelector('.seg-btn.is-active');
    if (!active) return;
    const trackRect = filterTrack.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    if (btnRect.width === 0) return;
    const left = btnRect.left - trackRect.left - 4;
    filterThumb.style.width = `${btnRect.width}px`;
    filterThumb.style.transform = `translateX(${left}px)`;
  }

  segButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      playCue('tick');
      const filter = btn.dataset.filter || 'all';
      segButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      positionFilterThumb();
      ledgerCards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/);
        card.classList.toggle('is-filtered-out', !(filter === 'all' || tags.includes(filter)));
      });
      refreshMetricsAndScroll();
    });
  });

  // Initial sliding thumb placement once fonts settle
  requestAnimationFrame(positionFilterThumb);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      positionFilterThumb();
      refreshMetricsAndScroll();
    });
  }

  const setDrawer = (btn, open) => {
    const card = btn.closest('.ledger-card');
    const drawer = card?.querySelector('.stack-drawer');
    if (!drawer) return;
    btn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.classList.toggle('is-open', open);
    setTimeout(refreshMetricsAndScroll, 400);
  };

  stackButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      playCue('tick');
      setDrawer(btn, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      playCue('pop');
      const expand = toggleAllBtn.getAttribute('aria-expanded') !== 'true';
      toggleAllBtn.setAttribute('aria-expanded', String(expand));
      toggleAllBtn.textContent = expand ? 'Collapse all stacks' : 'Expand all stacks';
      stackButtons.forEach((btn) => setDrawer(btn, expand));
    });
  }

  // --------------------------------------------------------------------------
  // 8. Endorsement Full Letter Drawer
  // --------------------------------------------------------------------------
  const endorsementToggle = document.getElementById('endorsementToggle');
  const fullEndorsement = document.getElementById('fullEndorsement');
  if (endorsementToggle && fullEndorsement) {
    endorsementToggle.addEventListener('click', () => {
      playCue('tick');
      const next = endorsementToggle.getAttribute('aria-expanded') !== 'true';
      endorsementToggle.setAttribute('aria-expanded', String(next));
      fullEndorsement.setAttribute('aria-hidden', String(!next));
      fullEndorsement.classList.toggle('is-open', next);
      endorsementToggle.textContent = next ? 'Hide full letter' : 'Read full letter';
    });
  }

  // --------------------------------------------------------------------------
  // 9. Copy Email (Instant Badge Swap + Toast)
  // --------------------------------------------------------------------------
  const copyEmailHero = document.getElementById('copyEmailHero');
  const copyEmailBadge = document.getElementById('copyEmailBadge');
  const copyEmailFooter = document.getElementById('copyEmailFooter');

  async function copyEmail() {
    playCue('chime');
    const email = 'ivorchen0810@hotmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
      if (copyEmailHero && copyEmailBadge) {
        copyEmailHero.classList.add('is-copied');
        copyEmailBadge.textContent = 'Copied';
        setTimeout(() => {
          copyEmailHero.classList.remove('is-copied');
          copyEmailBadge.textContent = 'Copy';
        }, 2000);
      }
    } catch (_) {
      window.location.href = `mailto:${email}`;
    }
  }

  if (copyEmailHero) copyEmailHero.addEventListener('click', copyEmail);
  if (copyEmailFooter) copyEmailFooter.addEventListener('click', copyEmail);

  // --------------------------------------------------------------------------
  // 10. rAF-Throttled Pointer Spotlight & Subtle 3D Tilt
  // --------------------------------------------------------------------------
  document.querySelectorAll('.work-card').forEach((card) => {
    let raf = 0;
    let lastX = 0;
    let lastY = 0;
    card.addEventListener('pointermove', (event) => {
      lastX = event.clientX;
      lastY = event.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(lastX - rect.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(lastY - rect.top).toFixed(0)}px`);
      });
    }, { passive: true });
  });

  if (!reducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const maxTilt = Number(card.dataset.tilt || 5);
      let raf = 0;
      let lastX = 0;
      let lastY = 0;
      card.addEventListener('pointermove', (event) => {
        lastX = event.clientX;
        lastY = event.clientY;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const rect = card.getBoundingClientRect();
          const px = (lastX - rect.left) / rect.width - 0.5;
          const py = (lastY - rect.top) / rect.height - 0.5;
          card.style.transform = `rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg)`;
        });
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. Private Repository Gallery Inspector Modal
  // --------------------------------------------------------------------------
  const PRIVATE_REPOS = {
    'hft-research-platform': {
      title: 'HFT Research Platform',
      slug: 'ivorchen/hft-research-platform',
      lang: 'Rust',
      summary: 'Deterministic Rust research platform built for market replay, risk controls, execution simulation, and fine-grained latency measurement.',
      points: [
        'Deterministic event replay engine for reproducible strategy backtesting and latency profiling.',
        'Pre-trade risk controls and order-book execution simulation written in zero-overhead Rust.',
        'Designed for microsecond-level timing instrumentation and clean separation of simulation vs. strategy logic.',
      ],
    },
    'probgraph': {
      title: 'ProbGraph',
      slug: 'ivorchen/probgraph',
      lang: 'TypeScript',
      summary: 'Read-only prediction-market and macro-probability consistency explorer designed to surface structural mispricings and cross-market implied odds.',
      points: [
        'Maps implied probabilities across related prediction markets and macro outcome graphs.',
        'Read-only analytical interface highlighting cross-contract consistency and arbitrage bounds.',
        'Built with strongly typed TypeScript models for clean probability graph evaluation.',
      ],
    },
    'internal-deepwiki': {
      title: 'Internal DeepWiki',
      slug: 'ivorchen/internal-deepwiki',
      lang: 'Python · FastAPI · Next.js',
      summary: 'Internal DeepWiki-style documentation and cited Q&A site for Git repositories.',
      points: [
        'Indexes codebases with tree-sitter for structure-aware symbol and file navigation.',
        'Hybrid lexical + embedding semantic search with extractive and Claude-generated cited Q&A.',
        'Post-validates file-and-line citations automatically; FastAPI backend + Next.js 16 Tailwind frontend.',
      ],
    },
    'one-tap-flying-game': {
      title: 'One-Tap Flying Game',
      slug: 'ivorchen/one-tap-flying-game',
      lang: 'HTML5 · Canvas',
      summary: 'One-tap paper plane flying game set in a hand-drawn notebook world.',
      points: [
        'Lightweight single-input flight physics tuned for immediate feel and crisp frame pacing.',
        'Hand-drawn ruled-notebook visual aesthetic rendered directly on HTML5 Canvas.',
        'Zero-dependency web build focused on tactile responsiveness across desktop and touch.',
      ],
    },
  };

  const inspectBackdrop = document.getElementById('inspectBackdrop');
  const inspectClose = document.getElementById('inspectClose');
  const inspectLang = document.getElementById('inspectLang');
  const inspectTitle = document.getElementById('inspectTitle');
  const inspectSlug = document.getElementById('inspectSlug');
  const inspectSummary = document.getElementById('inspectSummary');
  const inspectPoints = document.getElementById('inspectPoints');
  const inspectMailLink = document.getElementById('inspectMailLink');
  const inspectCopyEmail = document.getElementById('inspectCopyEmail');

  const openInspector = (repoKey) => {
    const data = PRIVATE_REPOS[repoKey];
    if (!data || !inspectBackdrop) return;
    playCue('pop');
    inspectLang.textContent = data.lang;
    inspectTitle.textContent = data.title;
    inspectSlug.textContent = data.slug;
    inspectSummary.textContent = data.summary;
    inspectPoints.innerHTML = data.points.map((p) => `<li>${p}</li>`).join('');
    if (inspectMailLink) {
      const subject = encodeURIComponent(`Project Inquiry: ${data.title} (${data.slug})`);
      const body = encodeURIComponent(
        `Hi Ivor,\n\nI saw ${data.title} (${data.slug}) on your personal site and would love to ask about the project details and architecture.\n\nBest,`
      );
      inspectMailLink.href = `mailto:ivorchen0810@hotmail.com?subject=${subject}&body=${body}`;
    }
    inspectBackdrop.hidden = false;
    inspectClose?.focus();
  };

  if (inspectCopyEmail) {
    inspectCopyEmail.addEventListener('click', copyEmail);
  }

  const closeInspector = () => {
    if (!inspectBackdrop || inspectBackdrop.hidden) return;
    playCue('tick');
    inspectBackdrop.hidden = true;
  };

  document.querySelectorAll('[data-inspect-repo]').forEach((btn) => {
    btn.addEventListener('click', () => openInspector(btn.dataset.inspectRepo || ''));
  });
  if (inspectClose) inspectClose.addEventListener('click', closeInspector);
  if (inspectBackdrop) {
    inspectBackdrop.addEventListener('click', (e) => {
      if (e.target === inspectBackdrop) closeInspector();
    });
  }

  // --------------------------------------------------------------------------
  // 12. Command Palette (⌘K / Ctrl+K) + Tactile Keycap Shortcuts
  // --------------------------------------------------------------------------
  const cmdBackdrop = document.getElementById('cmdBackdrop');
  const cmdTrigger = document.getElementById('cmdTrigger');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');

  const COMMANDS = [
    { label: 'Jump to 01 · Profile', hint: '#profile', run: () => { location.hash = '#profile'; } },
    { label: 'Jump to 02 · Career Ledger', hint: '#career', run: () => { location.hash = '#career'; } },
    { label: 'Jump to 03 · Technical Taxonomy', hint: '#craft', run: () => { location.hash = '#craft'; } },
    { label: 'Jump to 04 · Selected Repositories', hint: '#works', run: () => { location.hash = '#works'; } },
    { label: 'Jump to 05 · Education & Peer Note', hint: '#foundations', run: () => { location.hash = '#foundations'; } },
    { label: 'Cycle Appearance (Auto / Light / Dark)', hint: 'T', run: (e) => cycleThemeMode(e) },
    { label: 'Toggle Synthesized UI Sound', hint: 'S', run: () => toggleSound() },
    { label: 'Copy Email Address', hint: 'C', run: () => copyEmail() },
    { label: 'Open LinkedIn Profile', hint: '↗', run: () => window.open('https://www.linkedin.com/in/ivor-chen-9380a64b/', '_blank', 'noopener') },
    { label: 'Open GitHub (@ivorchen)', hint: '↗', run: () => window.open('https://github.com/ivorchen', '_blank', 'noopener') },
    { label: 'Open ui-design-craft Repo', hint: '↗', run: () => window.open('https://github.com/ivorchen/ui-design-craft', '_blank', 'noopener') },
    { label: 'Open DesignMD Studio (Live)', hint: '↗', run: () => window.open('https://designmd.mem-dev.work/', '_blank', 'noopener') },
    { label: 'Open DesignMDPlayground Repo', hint: '↗', run: () => window.open('https://github.com/ivorchen/DesignMDPlayground', '_blank', 'noopener') },
  ];

  let cmdIndex = 0;
  let filteredCmds = COMMANDS.slice();

  const renderCommands = () => {
    if (!cmdList) return;
    const q = (cmdInput?.value || '').trim().toLowerCase();
    filteredCmds = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdIndex = Math.min(cmdIndex, Math.max(0, filteredCmds.length - 1));
    cmdList.innerHTML = filteredCmds
      .map(
        (cmd, idx) =>
          `<li class="cmd-item${idx === cmdIndex ? ' is-selected' : ''}" role="option" data-cmd-idx="${idx}">
            <span>${cmd.label}</span>
            <span class="cmd-item-hint">${cmd.hint}</span>
          </li>`
      )
      .join('');
  };

  const openCmd = () => {
    if (!cmdBackdrop) return;
    playCue('pop');
    cmdBackdrop.hidden = false;
    if (cmdInput) cmdInput.value = '';
    cmdIndex = 0;
    renderCommands();
    requestAnimationFrame(() => cmdInput?.focus());
  };

  const closeCmd = () => {
    if (!cmdBackdrop || cmdBackdrop.hidden) return;
    playCue('tick');
    cmdBackdrop.hidden = true;
  };

  const executeCmd = (idx, event) => {
    const cmd = filteredCmds[idx];
    if (!cmd) return;
    closeCmd();
    cmd.run(event);
  };

  if (cmdTrigger) cmdTrigger.addEventListener('click', openCmd);
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      cmdIndex = 0;
      renderCommands();
    });
  }
  if (cmdList) {
    cmdList.addEventListener('click', (e) => {
      const item = e.target.closest('.cmd-item');
      if (item) executeCmd(Number(item.dataset.cmdIdx || 0), e);
    });
  }
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) closeCmd();
    });
  }

  // Tactile keycap click handlers
  document.querySelectorAll('.keycap-btn[data-shortcut]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const k = btn.dataset.shortcut;
      if (k === 'k') openCmd();
      else if (k === 't') cycleThemeMode(e);
      else if (k === 's') toggleSound();
      else if (k === 'c') copyEmail();
    });
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (cmdBackdrop && !cmdBackdrop.hidden) closeCmd();
      else openCmd();
      return;
    }

    if (event.key === 'Escape') {
      closeCmd();
      closeInspector();
      return;
    }

    if (cmdBackdrop && !cmdBackdrop.hidden) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        cmdIndex = (cmdIndex + 1) % Math.max(1, filteredCmds.length);
        renderCommands();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        cmdIndex = (cmdIndex - 1 + Math.max(1, filteredCmds.length)) % Math.max(1, filteredCmds.length);
        renderCommands();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        executeCmd(cmdIndex, event);
      }
      return;
    }

    if (
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
    ) {
      const key = event.key.toLowerCase();
      const pulseKeycap = (short) => {
        const el = document.querySelector(`.keycap-btn[data-shortcut="${short}"]`);
        if (el) {
          el.classList.add('is-pressed');
          setTimeout(() => el.classList.remove('is-pressed'), 160);
        }
      };

      if (key === 't') {
        pulseKeycap('t');
        cycleThemeMode(event);
      } else if (key === 's') {
        pulseKeycap('s');
        toggleSound();
      } else if (key === 'c') {
        pulseKeycap('c');
        copyEmail();
      }
    }
  });

  // Ensure clicking the brand pill ("#top") always scrolls cleanly to y = 0
  document.querySelectorAll('a[href="#top"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      event.preventDefault();
      playCue('tick');
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      if (history.replaceState) {
        history.replaceState(null, '', '#top');
      }
    });
  });

  updateScroll();
})();
