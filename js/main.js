/**
 * Interactive Portfolio Engine — Khadijah Mbacké
 * - Priority English (EN) with full French (FR) translation
 * - Editorial "Papier & Encre" Motion Design & Scroll Progress Bar
 * - Scroll-Spy Navigation & Staggered Scroll Reveals
 * - Interactive Case Study Viewer with Hash Deep-Linking (#project/<id>) & Lightbox Zoom
 * - Direct WhatsApp Contact Flow
 */
(function () {
  const data = window.PORTFOLIO_CV;
  if (!data) return;

  // Always start automatically in English on page open (user can toggle to FR anytime)
  let currentLang = 'en';
  let currentFilter = 'all';
  let activeProjectId = null;
  let lastFocusedEl = null;

  const htmlEl = document.documentElement;
  const headerEl = document.getElementById('site-header');
  const progressBarEl = document.getElementById('scroll-progress');
  const langToggleBtn = document.getElementById('lang-toggle');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const caseStudyOverlay = document.getElementById('project-modal');
  const caseStudyBody = document.getElementById('modal-body');
  const caseStudyScroll = document.getElementById('cs-scroll-area');
  const closeBtn = document.getElementById('modal-close');
  const csAskBtn = document.getElementById('cs-ask-btn');
  const prevBtn = document.getElementById('cs-prev-btn');
  const nextBtn = document.getElementById('cs-next-btn');
  const lightboxEl = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxCloseBtn = document.getElementById('lightbox-close');
  const cmdPaletteEl = document.getElementById('cmd-palette');
  const cmdBtn = document.getElementById('cmd-k-btn');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResultsEl = document.getElementById('cmd-results');
  const toastEl = document.getElementById('toast');

  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // IntersectionObserver for all reveal & stagger elements
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
  );

  function observeReveals(root = document) {
    root.querySelectorAll('.reveal, .reveal-rule, .stagger-item, .project-editorial-row').forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        revealObserver.observe(el);
      }
    });
  }

  // Interactive 3D Subtle Tilt on Portrait & Project Browser Cards
  function bindTiltCards(root = document) {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    root.querySelectorAll('[data-tilt]').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(950px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 6.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Subtle Magnetic Pull on Primary CTA Buttons
  function bindMagneticButtons() {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    document.querySelectorAll('.btn-maroon, .btn-outline-maroon, .btn-honey, .header-cta').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 7;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // Toast notification
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3400);
  }

  function getFilteredProjects() {
    return currentFilter === 'all'
      ? data.projects
      : data.projects.filter((p) => p.category === currentFilter);
  }

  // Render static & bilingual editorial copy
  function renderText() {
    const t = data.i18n[currentLang];
    htmlEl.setAttribute('lang', currentLang);
    document.title = t.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.pageDesc);

    if (langToggleBtn) {
      langToggleBtn.querySelector('.lang-code').textContent = currentLang === 'en' ? 'EN / FR' : 'FR / EN';
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) el.textContent = t[key];
    });

    const richHtmlMap = {
      'hero-status': t.heroStatus,
      'hero-title': t.heroTitle,
      'hero-bio': t.heroBio,
      'hero-sticker': t.stickerText,
      'about-title': t.aboutTitle,
      'dossier-note': t.dossierNote,
      'about-p1': t.aboutP1,
      'about-p2': t.aboutP2,
      'about-quote': t.aboutQuote,
      'about-p3': t.aboutP3,
      'work-title': t.workTitle,
      'work-subtitle': t.workSubtitle,
      'design-title': t.designTitle,
      'design-subtitle': t.designSubtitle,
      'journey-title': t.journeyTitle,
      'journey-subtitle': t.journeySubtitle,
      'stack-title': t.stackTitle,
      'stack-subtitle': t.stackSubtitle,
      'principles-title': t.principlesTitle,
      'principles-subtitle': t.principlesSubtitle,
      'contact-title': t.contactTitle,
      'contact-desc': t.contactDesc
    };

    Object.entries(richHtmlMap).forEach(([id, val]) => {
      const node = document.getElementById(id);
      if (node && val) node.innerHTML = val;
    });

    // Sync form placeholders
    const phMap = {
      'sender-name': t.phName,
      'sender-email': t.phEmail,
      'sender-subject': t.phSubject,
      'sender-message': t.phMessage
    };
    Object.entries(phMap).forEach(([id, val]) => {
      const input = document.getElementById(id);
      if (input && val) input.setAttribute('placeholder', val);
    });
  }

  // Render About Me dynamic blocks
  function renderAbout() {
    const t = data.i18n[currentLang];

    const metaEl = document.getElementById('dossier-meta');
    if (metaEl) {
      metaEl.innerHTML = t.dossierMeta
        .map(
          (item) => `
          <li>
            <span class="dossier-k">${item.k}</span>
            <span class="dossier-v">${item.v}</span>
          </li>`
        )
        .join('');
    }

    const dualityEl = document.getElementById('about-duality');
    if (dualityEl) {
      dualityEl.innerHTML = t.aboutDuality
        .map(
          (d) => `
          <div class="duality-block">
            <span class="duality-tag">${d.tag}</span>
            <h3>${d.title}</h3>
            <p>${d.desc}</p>
            ${d.tools ? `<div class="duality-tools">${d.tools}</div>` : ''}
          </div>`
        )
        .join('');
    }

    const workflowEl = document.getElementById('about-workflow');
    if (workflowEl) {
      workflowEl.innerHTML = t.aboutWorkflow
        .map(
          (step, idx) => `
          <div class="workflow-step stagger-item" style="--stagger-delay: ${idx * 80}ms;">
            <span class="workflow-num">${step.num}</span>
            <span class="workflow-label">${step.label}</span>
            <span class="workflow-sub">${step.sub}</span>
          </div>`
        )
        .join('');
      observeReveals(workflowEl);
    }
  }

  // Render Project Filters
  function renderFilters() {
    const el = document.getElementById('project-filters');
    if (!el) return;
    const filters = data.i18n[currentLang].filters;

    el.innerHTML = filters
      .map(
        (f) => `
        <button
          type="button"
          class="filter-tab ${f.id === currentFilter ? 'active' : ''}"
          data-filter="${f.id}"
          role="tab"
          aria-selected="${f.id === currentFilter}"
        >${f.label}</button>`
      )
      .join('');

    el.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.getAttribute('data-filter');
        if (nextFilter === currentFilter) return;
        currentFilter = nextFilter;
        renderFilters();

        const listEl = document.getElementById('projects-list');
        if (listEl) {
          listEl.classList.add('is-switching');
          setTimeout(() => {
            renderProjects();
            listEl.classList.remove('is-switching');
          }, 180);
        } else {
          renderProjects();
        }
      });
    });
  }

  // Render Projects
  function renderProjects() {
    const listEl = document.getElementById('projects-list');
    if (!listEl) return;
    const t = data.i18n[currentLang];
    const filtered = getFilteredProjects();

    listEl.innerHTML = filtered
      .map((proj, idx) => {
        const p = proj[currentLang];
        const reverseClass = idx % 2 === 1 ? 'reverse' : '';

        return `
        <article class="project-editorial-row ${reverseClass}">
          <div class="project-info-col">
            <div class="project-crimson-num">${proj.index}</div>
            <h3 class="project-big-title">${p.title}</h3>
            <div class="project-sub">${p.subtitle}</div>
            <p class="project-desc">${p.desc}</p>

            <div class="project-role-label">${t.myRoleLabel}</div>
            <div class="project-role-val">${p.role}</div>

            <div class="project-tags">
              ${proj.tags.map((tag) => `<span class="project-tag">${tag}</span>`).join('')}
            </div>

            <div class="project-actions-row">
              <button type="button" class="project-case-btn" data-project-id="${proj.id}">
                ${t.viewCaseStudy}
              </button>
              ${proj.demo
            ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="project-demo-link">${t.viewLiveDemo}</a>`
            : ''
          }
            </div>
          </div>

          <div class="project-showcase-col">
            <div class="project-showcase-card" data-project-id="${proj.id}" data-tilt aria-hidden="true">
              <div class="browser-chrome">
                <span class="browser-dot"></span>
                <span class="browser-dot"></span>
                <span class="browser-dot"></span>
                <span class="browser-url">${p.subtitle}</span>
              </div>
              <div class="project-showcase-media">
                ${proj.image
            ? `<img src="${proj.image}" alt="${p.title}" class="project-showcase-img" loading="lazy" decoding="async" />`
            : `<div class="project-showcase-fallback">
                         <span class="fallback-badge">${proj.index} • ${p.role}</span>
                         <div class="fallback-title">${p.title}</div>
                       </div>`
          }
              </div>
            </div>
          </div>
        </article>`;
      })
      .join('');

    listEl.querySelectorAll('[data-project-id]').forEach((el) => {
      el.addEventListener('click', () => openCaseStudy(el.getAttribute('data-project-id')));
    });

    observeReveals(listEl);
    bindTiltCards(listEl);
  }

  // Editorial Page-Load Intro Animation
  function initPreloader() {
    const preloader = document.getElementById('page-preloader');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!preloader || reduced) {
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      if (preloader) preloader.remove();
      return;
    }

    const finishLoad = () => {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      setTimeout(() => preloader.remove(), 820);
    };

    setTimeout(finishLoad, 920);
  }

  // Hand-drawn style SVG icons for "How I Work"
  function getPrincipleIconSvg(key) {
    const icons = {
      users: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="38" r="18" fill="#fff0c1"/>
          <path d="M22 14 L25 20 M32 10 L32 18 M42 14 L39 20" stroke="#f5b800" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="32" cy="31" r="5" stroke="#33201a" stroke-width="2.2"/>
          <path d="M23 47 C23 41, 41 41, 41 47" stroke="#33201a" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="20" cy="34" r="3.2" stroke="#33201a" stroke-width="2"/>
          <path d="M14 46 C14 42, 21 41, 23 43" stroke="#33201a" stroke-width="2" stroke-linecap="round"/>
          <circle cx="44" cy="34" r="3.2" stroke="#33201a" stroke-width="2"/>
          <path d="M50 46 C50 42, 43 41, 41 43" stroke="#33201a" stroke-width="2" stroke-linecap="round"/>
        </svg>`,
      'code-ai': `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="28" cy="36" r="18" fill="#fff0c1"/>
          <path d="M39 16 L43 10 M46 23 L54 19 M49 32 L57 31" stroke="#f5b800" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="27" cy="34" r="11" stroke="#33201a" stroke-width="2.2"/>
          <path d="M35 42 L42 49" stroke="#33201a" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M23 31 L20 34 L23 37 M31 31 L34 34 L31 37 M28.5 30 L25.5 38" stroke="#33201a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
      test: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#fff0c1"/>
          <path d="M22 18 H34 L41 25 V44 H22 Z" stroke="#33201a" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M34 18 V25 H41" stroke="#33201a" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="34" cy="36" r="5" fill="#fff0c1" stroke="#33201a" stroke-width="2.2"/>
          <path d="M38 40 L43 45" stroke="#33201a" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`,
      braces: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="18" fill="#fff0c1"/>
          <path d="M24 22 C20 22, 20 25, 20 28 C20 30, 18 32, 16 32 C18 32, 20 34, 20 36 C20 39, 20 42, 24 42" stroke="#33201a" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M40 22 C44 22, 44 25, 44 28 C44 30, 46 32, 48 32 C46 32, 44 34, 44 36 C44 39, 44 42, 40 42" stroke="#33201a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="27" cy="32" r="1.8" fill="#33201a"/>
          <circle cx="32" cy="32" r="1.8" fill="#33201a"/>
          <circle cx="37" cy="32" r="1.8" fill="#33201a"/>
        </svg>`,
      rocket: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="29" cy="35" r="18" fill="#fff0c1"/>
          <path d="M46 21 L54 16 M49 29 L57 29 M47 38 L55 41" stroke="#f5b800" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M36 22 C31 23, 25 27, 22 33 L29 40 C35 37, 39 31, 40 26 L36 22 Z" stroke="#33201a" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="32" cy="30" r="2.2" fill="#33201a"/>
          <path d="M22 33 L17 34 L20 38 M29 40 L28 45 L24 42" stroke="#33201a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M18 44 L22 40" stroke="#33201a" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`
    };
    return icons[key] || icons.users;
  }

  // Render Journey
  function renderJourney() {
    const el = document.getElementById('journey-cards');
    if (!el) return;

    el.innerHTML = data.journey
      .map((item, idx) => {
        const j = item[currentLang];
        return `
        <div class="sticky-card ${item.color} stagger-item" style="--stagger-delay: ${idx * 90}ms;">
          <div class="sticky-tag">${j.tag}</div>
          <h3 class="sticky-title">${j.title}</h3>
          <div class="sticky-org">${j.org}</div>
          <p class="sticky-desc">${j.desc}</p>
        </div>`;
      })
      .join('');
    observeReveals(el);
  }

  // Minimalist inline SVG icons for protocol / concept stack items
  function getTechSvg(key) {
    const svgs = {
      inertia: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7l5 5-5 5M13 7l5 5-5 5" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      api: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 7l-4 5 4 5M16 7l4 5-4 5M14 5l-4 14" stroke="#a7002c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      shield: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.2 8.8-7 10-3.8-1.2-7-5-7-10V6l7-3z" stroke="#461010" stroke-width="2" stroke-linejoin="round"/></svg>`,
      lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="#461010" stroke-width="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="#a7002c" stroke-width="2"/></svg>`,
      key: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="8" cy="14" r="4" stroke="#461010" stroke-width="2"/><path d="M11.2 11.2L19 4m-3 3l2 2" stroke="#a7002c" stroke-width="2" stroke-linecap="round"/></svg>`,
      webhook: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="6" r="2.5" stroke="#a7002c" stroke-width="2"/><circle cx="6.5" cy="17.5" r="2.5" stroke="#461010" stroke-width="2"/><circle cx="17.5" cy="17.5" r="2.5" stroke="#461010" stroke-width="2"/><path d="M10.8 8.2L7.7 15.2M13.2 8.2l3.1 7M9 17.5h6" stroke="#33201a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
      database: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3" stroke="#461010" stroke-width="2"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" stroke="#461010" stroke-width="2"/></svg>`,
      layers: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4l8 4-8 4-8-4 8-4zM4 12l8 4 8-4M4 16l8 4 8-4" stroke="#a7002c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      schema: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="7" height="6" rx="1.5" stroke="#461010" stroke-width="2"/><rect x="14" y="14" width="7" height="6" rx="1.5" stroke="#461010" stroke-width="2"/><path d="M10 7h4v10" stroke="#a7002c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      sync: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.5-5.7L20 9M20 12a8 8 0 0 1-13.5 5.7L4 15" stroke="#461010" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      bolt: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="#d97706" stroke-width="2" stroke-linejoin="round"/></svg>`,
      check: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#15803d" stroke-width="2"/><path d="M8.5 12.5l2.5 2.5 5-5.5" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      pipeline: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="2.5" stroke="#461010" stroke-width="2"/><circle cx="12" cy="12" r="2.5" stroke="#a7002c" stroke-width="2"/><circle cx="19" cy="12" r="2.5" stroke="#461010" stroke-width="2"/><path d="M7.5 12h2M14.5 12h2" stroke="#33201a" stroke-width="2"/></svg>`
    };
    return svgs[key] || svgs.api;
  }

  function renderTechIcon(tech) {
    if (tech.devicon) {
      const url = `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${tech.devicon}`;
      return `<img src="${url}" alt="" loading="lazy" decoding="async" onerror="this.parentElement.innerHTML='<svg viewBox=\\'0 0 24 24\\' fill=\\'none\\'><circle cx=\\'12\\' cy=\\'12\\' r=\\'8\\' stroke=\\'%23461010\\' stroke-width=\\'2\\'/></svg>'" />`;
    }
    return getTechSvg(tech.svg);
  }

  // Render Technical Stack (Editorial Logo Showcase)
  function renderStack() {
    const el = document.getElementById('stack-grid');
    if (!el) return;

    el.innerHTML = data.stack
      .map((block, idx) => {
        const b = block[currentLang];
        return `
        <article class="stack-row stagger-item" style="--stagger-delay: ${idx * 85}ms;">
          <div class="stack-row-left">
            <span class="stack-row-code">${block.code}</span>
            <h3 class="stack-row-title">${b.title}</h3>
            <p class="stack-row-desc">${b.desc}</p>
          </div>
          <div class="stack-logo-grid">
            ${block.techs
            .map(
              (tech, tIdx) => `
              <div class="stack-logo-tile" style="--tile-delay: ${tIdx * 38}ms;">
                <span class="stack-logo-icon" aria-hidden="true">${renderTechIcon(tech)}</span>
                <span class="stack-logo-name">${tech.name}</span>
              </div>`
            )
            .join('')}
          </div>
        </article>`;
      })
      .join('');
    observeReveals(el);
  }

  // Render Principles ("How I Work" 5 Cards)
  function renderPrinciples() {
    const el = document.getElementById('principles-list');
    if (!el) return;

    el.innerHTML = data.principles
      .map((item, idx) => {
        const p = item[currentLang];
        return `
        <article class="how-card stagger-item" style="--stagger-delay: ${idx * 85}ms;">
          <div class="how-card-num">${item.num}</div>
          <div class="how-card-divider" aria-hidden="true"></div>
          <div class="how-card-content">
            <h3 class="how-card-title">${p.title}</h3>
            <p class="how-card-desc">${p.desc}</p>
          </div>
          <div class="how-card-icon">${getPrincipleIconSvg(item.icon)}</div>
        </article>`;
      })
      .join('');
    observeReveals(el);
  }

  // Lightbox Zoom
  function openLightbox(src, caption) {
    if (!lightboxEl || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    if (lightboxCap) lightboxCap.textContent = caption || '';
    lightboxEl.classList.add('open');
    lightboxEl.setAttribute('aria-hidden', 'false');
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove('open');
    lightboxEl.setAttribute('aria-hidden', 'true');
  }

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxEl) {
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl) closeLightbox();
    });
  }

  // Case Study Viewer
  function renderCaseStudyContent(proj) {
    const p = proj[currentLang];
    const t = data.i18n[currentLang];
    const gallery = proj.gallery && proj.gallery.length ? proj.gallery : proj.image ? [{ src: proj.image, labelEn: p.title, labelFr: p.title }] : [];

    let galleryHtml = '';
    if (gallery.length > 0) {
      const initial = gallery[0];
      const initialLabel = currentLang === 'en' ? initial.labelEn : initial.labelFr;
      galleryHtml = `
        <section class="cs-visual-section">
          <div class="cs-browser-frame">
            <div class="browser-chrome" aria-hidden="true">
              <span class="browser-dot"></span>
              <span class="browser-dot"></span>
              <span class="browser-dot"></span>
              <span class="browser-url" id="cs-active-url">${initialLabel} — ${p.title} (${t.csZoomHint})</span>
            </div>
            <div class="cs-stage-media" id="cs-stage-zoom" title="${t.csZoomHint}">
              <img src="${initial.src}" alt="${p.title}" id="cs-main-img" class="cs-web-main" />
            </div>
          </div>

          ${gallery.length > 1
          ? `<div class="cs-gallery-tabs" role="tablist">
                  ${gallery
            .map((item, i) => {
              const lbl = currentLang === 'en' ? item.labelEn : item.labelFr;
              return `
                    <button
                      type="button"
                      role="tab"
                      aria-selected="${i === 0}"
                      class="cs-gallery-tab ${i === 0 ? 'active' : ''}"
                      data-img-src="${item.src}"
                      data-img-label="${lbl}"
                    >${lbl}</button>`;
            })
            .join('')}
                </div>`
          : ''
        }
          <p class="cs-ui-note">${p.uiNote}</p>
        </section>`;
    }

    const archIcons = {
      client: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/></svg>',
      mobile: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><line x1="11" y1="18" x2="13" y2="18"/></svg>',
      api: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h14m0 0-3-3m3 3-3 3"/><path d="M19 15H5m0 0 3 3m-3-3 3-3"/></svg>',
      auth: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><polyline points="9.5 12 11.2 13.8 14.8 10.2"/></svg>',
      backend: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="1.8"/><rect x="3" y="14" width="18" height="6" rx="1.8"/><circle cx="7" cy="7" r="0.8" fill="currentColor"/><circle cx="7" cy="17" r="0.8" fill="currentColor"/></svg>',
      database: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5"/><path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12"/></svg>',
      payment: '<svg class="arch-node-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.2"/><line x1="2.5" y1="10" x2="21.5" y2="10"/><line x1="6.5" y1="15" x2="11" y2="15"/></svg>'
    };

    caseStudyBody.innerHTML = `
      <header class="cs-header">
        <div class="cs-header-meta">
          <span class="cs-index">${proj.index}</span>
          <span class="cs-category">${p.subtitle}</span>
          ${p.status ? `<span class="cs-status">${p.status}</span>` : ''}
        </div>
        <h2 class="cs-title" id="cs-title">${p.title}</h2>
        <p class="cs-purpose">${p.purpose}</p>
        <div class="cs-header-stack">
          ${proj.tags.map((tag) => `<span class="project-tag">${tag}</span>`).join('')}
        </div>
      </header>

      ${galleryHtml}

      <section class="cs-section">
        <div class="cs-section-label">${t.csSectionOverview}</div>
        <div class="cs-overview-grid">
          <div class="cs-overview-block"><h3>${t.csContext}</h3><p>${p.overview.context}</p></div>
          <div class="cs-overview-block"><h3>${t.csProblem}</h3><p>${p.overview.problem}</p></div>
          <div class="cs-overview-block"><h3>${t.csSolution}</h3><p>${p.overview.solution}</p></div>
          <div class="cs-overview-block"><h3>${t.csUsers}</h3><p>${p.overview.users}</p></div>
        </div>
      </section>

      <section class="cs-section">
        <div class="cs-section-label">${t.csSectionTechnical}</div>
        <div class="cs-tech-grid">
          <div class="cs-tech-block"><h3>${t.csCoreFeatures}</h3><p>${p.technical.features}</p></div>
          <div class="cs-tech-block"><h3>${t.csEngineering}</h3><p>${p.technical.engineering}</p></div>
          <div class="cs-tech-block"><h3>${t.csIntegrations}</h3><p>${p.technical.integrations}</p></div>
          <div class="cs-tech-block"><h3>${t.csSecurity}</h3><p>${p.technical.security}</p></div>
        </div>
      </section>

      <section class="cs-section">
        <div class="cs-section-label">${t.csSectionArch}</div>
        <div class="cs-arch-flow-wrap">
          <div class="cs-arch-flow" role="list">
            ${p.architecture
        .map(
          (row, i) => `
              <button type="button" class="arch-node ${i === 0 ? 'is-active' : ''}" data-arch-idx="${i}" data-arch-kind="${row.kind || 'backend'}">
                <span class="arch-node-head">
                  ${archIcons[row.kind] || archIcons.backend}
                  <span class="arch-node-layer">${row.layer}</span>
                </span>
                <span class="arch-node-tech">${row.tech}</span>
              </button>
              ${i < p.architecture.length - 1
              ? `<div class="arch-connector-wrap" aria-hidden="true">
                       ${row.edge ? `<span class="arch-edge-label">${row.edge}</span>` : ''}
                       <svg class="arch-connector" viewBox="0 0 38 14" fill="none">
                         <line x1="0" y1="7" x2="31" y2="7" stroke="currentColor" stroke-width="2"/>
                         <polyline points="26,2.5 33,7 26,11.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                       </svg>
                     </div>`
              : ''
            }`
        )
        .join('')}
          </div>
          <div class="cs-arch-flow-hint">${t.csArchFlowHint}</div>
        </div>
        <div class="cs-arch-list">
          ${p.architecture
        .map(
          (row, i) => `
            <div class="cs-arch-row ${i === 0 ? 'is-active' : ''}" data-arch-row="${i}">
              <div class="cs-arch-layer">${row.layer}</div>
              <div class="cs-arch-tech">${row.tech}</div>
              <div class="cs-arch-role">${row.role}</div>
            </div>`
        )
        .join('')}
        </div>
      </section>

      <section class="cs-section">
        <div class="cs-section-label">${t.csSectionResults}</div>
        <div class="cs-results-banner">
          <p>${p.results}</p>
          <div class="cs-results-actions">
            ${proj.demo
        ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-maroon">${t.csLiveBtn}</a>`
        : ''
      }
            <a href="${proj.github}" target="_blank" rel="noopener noreferrer" class="btn ${proj.demo ? 'btn-outline-maroon' : 'btn-maroon'}">${t.csGithubBtn}</a>
          </div>
        </div>
      </section>

      <section class="cs-section" id="cs-question-section">
        <div class="cs-section-label">${t.csSectionQuestion}</div>
        <div class="cs-note-card" id="cs-question-note">
          <span class="cs-note-pin">${t.csNotePin}</span>
          <h3 class="cs-note-title">${t.csNoteTitle}</h3>
          <p class="cs-note-sub">${t.csNoteSub}</p>

          <div class="cs-prompt-chips" id="cs-prompt-chips">
            <button type="button" class="cs-prompt-chip" data-prompt="${t.csPromptArchText.replace('{project}', p.title)}">${t.csPromptArch}</button>
            <button type="button" class="cs-prompt-chip" data-prompt="${t.csPromptDemoText.replace('{project}', p.title)}">${t.csPromptDemo}</button>
            <button type="button" class="cs-prompt-chip" data-prompt="${t.csPromptSimilarText.replace('{project}', p.title)}">${t.csPromptSimilar}</button>
          </div>

          <form class="cs-note-form" id="cs-question-form">
            <input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="form-row">
              <div class="form-group">
                <label for="cs-q-name">${t.formName}</label>
                <input type="text" id="cs-q-name" name="name" required placeholder="${t.phName}" />
              </div>
              <div class="form-group">
                <label for="cs-q-email">${t.formEmail}</label>
                <input type="email" id="cs-q-email" name="email" required placeholder="${t.phEmail}" />
              </div>
            </div>
            <div class="form-group">
              <label for="cs-q-message">${t.formMessage}</label>
              <textarea id="cs-q-message" name="message" rows="3" required placeholder="${t.csQuestionPh}"></textarea>
            </div>
            <button type="submit" class="btn btn-maroon" id="cs-q-submit">
              <span class="btn-spinner" aria-hidden="true"></span>
              <span class="btn-label">${t.csQuestionSubmit}</span>
            </button>
          </form>

          <div class="form-feedback-card cs-note-feedback" id="cs-q-feedback" role="status" aria-live="polite" hidden></div>
        </div>
      </section>
    `;

    // Interactive Architecture Flow Diagram sync (hover & click)
    const archNodes = caseStudyBody.querySelectorAll('[data-arch-idx]');
    const archRows = caseStudyBody.querySelectorAll('[data-arch-row]');
    const activateArch = (idxStr) => {
      archNodes.forEach((n) => n.classList.toggle('is-active', n.getAttribute('data-arch-idx') === idxStr));
      archRows.forEach((r) => r.classList.toggle('is-active', r.getAttribute('data-arch-row') === idxStr));
    };
    archNodes.forEach((node) => {
      const idxStr = node.getAttribute('data-arch-idx');
      node.addEventListener('mouseenter', () => activateArch(idxStr));
      node.addEventListener('click', () => activateArch(idxStr));
    });
    archRows.forEach((row) => {
      const idxStr = row.getAttribute('data-arch-row');
      row.addEventListener('mouseenter', () => activateArch(idxStr));
    });

    // Smart Prompt Chips -> auto-fill project question
    const qTextarea = document.getElementById('cs-q-message');
    caseStudyBody.querySelectorAll('.cs-prompt-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        caseStudyBody.querySelectorAll('.cs-prompt-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        if (qTextarea) {
          qTextarea.value = chip.getAttribute('data-prompt') || '';
          qTextarea.focus();
        }
      });
    });

    // Project Question Form submission -> FormSubmit AJAX tagged with project title
    const csForm = document.getElementById('cs-question-form');
    const csSubmit = document.getElementById('cs-q-submit');
    const csFeedback = document.getElementById('cs-q-feedback');

    if (csForm && csFeedback) {
      csForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('cs-q-name').value.trim();
        const email = document.getElementById('cs-q-email').value.trim();
        const message = document.getElementById('cs-q-message').value.trim();
        const honey = csForm.querySelector('input[name="_honey"]')?.value || '';
        if (honey) return;

        const lbl = csSubmit ? csSubmit.querySelector('.btn-label') : null;
        if (csSubmit) csSubmit.classList.add('is-sending');
        if (lbl) lbl.textContent = t.formSending;
        csFeedback.hidden = true;

        const mailtoHref = `mailto:${data.profile.email}?subject=${encodeURIComponent(`[Question — ${p.title}]`)}&body=${encodeURIComponent(`Project: ${p.title}\nFrom: ${name} (${email})\n\n${message}`)}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);

        try {
          const res = await fetch(`https://formsubmit.co/ajax/${data.profile.email}`, {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              project: p.title,
              name,
              email,
              _replyto: email,
              _subject: `[Question — ${p.title}] ${name}`,
              message,
              _captcha: 'false',
              _template: 'table'
            })
          });
          clearTimeout(timer);
          const result = await res.json();
          const msgText = String(result.message || '').toLowerCase();

          if (res.ok && (result.success === 'true' || result.success === true)) {
            csForm.reset();
            csForm.hidden = true;
            const chipsWrap = document.getElementById('cs-prompt-chips');
            if (chipsWrap) chipsWrap.hidden = true;
            csFeedback.className = 'form-feedback-card cs-note-feedback is-success';
            csFeedback.innerHTML = `
              <div class="feedback-head">
                <div class="feedback-icon" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <div>
                  <span class="feedback-tag">${t.csNoteSentTag}</span>
                  <h4 class="feedback-title">${t.csNoteSentTitle.replace('{project}', p.title)}</h4>
                </div>
              </div>
              <p class="feedback-body">${t.csNoteSentBody}</p>
              <div class="feedback-actions">
                <button type="button" class="btn btn-maroon" id="cs-q-again">${t.csNoteAskAgain}</button>
              </div>`;
            csFeedback.hidden = false;
            const againBtn = document.getElementById('cs-q-again');
            if (againBtn) {
              againBtn.addEventListener('click', () => {
                csFeedback.hidden = true;
                csForm.hidden = false;
                if (chipsWrap) chipsWrap.hidden = false;
                caseStudyBody.querySelectorAll('.cs-prompt-chip').forEach((c) => c.classList.remove('active'));
              });
            }
          } else if (msgText.includes('activat') || msgText.includes('confirm')) {
            const isFr = currentLang === 'fr';
            csFeedback.className = 'form-feedback-card cs-note-feedback is-success';
            csFeedback.innerHTML = `
              <div class="feedback-head">
                <div class="feedback-icon" aria-hidden="true">✉</div>
                <div>
                  <span class="feedback-tag">${isFr ? 'Activation Unique ✦' : 'One-Time Activation ✦'}</span>
                  <h4 class="feedback-title">${isFr ? 'Vérifiez votre Gmail !' : 'Check your Gmail inbox!'}</h4>
                </div>
              </div>
              <p class="feedback-body">${isFr ? 'Cliquez une fois sur « Activate Form » dans l’email FormSubmit envoyé à <strong>khadimbacke734@gmail.com</strong>.' : 'Click "Activate Form" once in the email sent by FormSubmit to <strong>khadimbacke734@gmail.com</strong>.'}</p>`;
            csFeedback.hidden = false;
          } else {
            csFeedback.className = 'form-feedback-card cs-note-feedback is-error';
            csFeedback.innerHTML = `
              <div class="feedback-head">
                <div class="feedback-icon" aria-hidden="true">✉</div>
                <div>
                  <span class="feedback-tag">${t.formErrorTag}</span>
                  <h4 class="feedback-title">${t.formErrorTitle}</h4>
                </div>
              </div>
              <p class="feedback-body">${t.formErrorBody}</p>
              <div class="feedback-actions"><a href="${mailtoHref}" class="btn btn-maroon">${t.formMailtoBtn}</a></div>`;
            csFeedback.hidden = false;
          }
        } catch {
          clearTimeout(timer);
          csFeedback.className = 'form-feedback-card cs-note-feedback is-error';
          csFeedback.innerHTML = `
            <div class="feedback-head">
              <div class="feedback-icon" aria-hidden="true">✉</div>
              <div>
                <span class="feedback-tag">${t.formErrorTag}</span>
                <h4 class="feedback-title">${t.formErrorTitle}</h4>
              </div>
            </div>
            <p class="feedback-body">${t.formErrorBody}</p>
            <div class="feedback-actions"><a href="${mailtoHref}" class="btn btn-maroon">${t.formMailtoBtn}</a></div>`;
          csFeedback.hidden = false;
        } finally {
          if (csSubmit) csSubmit.classList.remove('is-sending');
          if (lbl) lbl.textContent = t.csQuestionSubmit;
        }
      });
    }

    // Stage zoom trigger
    const stageEl = document.getElementById('cs-stage-zoom');
    if (stageEl) {
      stageEl.addEventListener('click', () => {
        const img = document.getElementById('cs-main-img');
        const lbl = document.getElementById('cs-active-url');
        if (img) openLightbox(img.src, lbl ? lbl.textContent.replace(` (${t.csZoomHint})`, '') : p.title);
      });
    }

    // Interactive gallery switcher with smooth crossfade
    caseStudyBody.querySelectorAll('.cs-gallery-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        caseStudyBody.querySelectorAll('.cs-gallery-tab').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        const mainImg = document.getElementById('cs-main-img');
        const urlLabel = document.getElementById('cs-active-url');
        const nextSrc = tab.getAttribute('data-img-src');
        const nextLabel = tab.getAttribute('data-img-label');

        if (mainImg) {
          mainImg.classList.add('is-fading');
          setTimeout(() => {
            mainImg.src = nextSrc;
            mainImg.classList.remove('is-fading');
          }, 160);
        }
        if (urlLabel) urlLabel.textContent = `${nextLabel} — ${p.title} (${t.csZoomHint})`;
      });
    });

    if (caseStudyScroll) caseStudyScroll.scrollTop = 0;
  }

  function openCaseStudy(projectId, pushHash = true) {
    const proj = data.projects.find((p) => p.id === projectId);
    if (!proj || !caseStudyOverlay || !caseStudyBody) return;

    lastFocusedEl = document.activeElement;
    activeProjectId = projectId;
    renderCaseStudyContent(proj);
    caseStudyOverlay.classList.add('open');
    caseStudyOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (pushHash && window.location.hash !== `#project/${projectId}`) {
      history.pushState({ projectId }, '', `#project/${projectId}`);
    }
    if (closeBtn) closeBtn.focus();
  }

  function closeCaseStudy(updateHash = true) {
    if (!caseStudyOverlay || !caseStudyOverlay.classList.contains('open')) return;
    caseStudyOverlay.classList.remove('open');
    caseStudyOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeProjectId = null;

    if (updateHash && window.location.hash.startsWith('#project/')) {
      history.pushState(null, '', '#work');
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function stepProject(delta) {
    if (!activeProjectId) return;
    const pool = getFilteredProjects();
    const list = pool.some((p) => p.id === activeProjectId) ? pool : data.projects;
    const idx = list.findIndex((p) => p.id === activeProjectId);
    const nextProj = list[(idx + delta + list.length) % list.length];
    activeProjectId = nextProj.id;
    renderCaseStudyContent(nextProj);
    history.replaceState({ projectId: nextProj.id }, '', `#project/${nextProj.id}`);
  }

  if (closeBtn) closeBtn.addEventListener('click', () => closeCaseStudy(true));
  if (prevBtn) prevBtn.addEventListener('click', () => stepProject(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepProject(1));
  if (csAskBtn) {
    csAskBtn.addEventListener('click', () => {
      const noteEl = document.getElementById('cs-question-note');
      if (noteEl) {
        noteEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        noteEl.classList.remove('is-highlighted');
        void noteEl.offsetWidth;
        noteEl.classList.add('is-highlighted');
        const msgInput = document.getElementById('cs-q-message');
        if (msgInput) setTimeout(() => msgInput.focus({ preventScroll: true }), 450);
      }
    });
  }

  // Browser Back / Deep-link support
  window.addEventListener('popstate', () => {
    const match = window.location.hash.match(/^#project\/(.+)$/);
    if (match) {
      openCaseStudy(match[1], false);
    } else {
      closeCaseStudy(false);
    }
  });

  // =========================================================================
  // EDITORIAL COMMAND PALETTE (Ctrl + K / ⌘K)
  // =========================================================================
  let cmdFlatItems = [];
  let cmdSelectedIdx = 0;

  function buildCommandGroups() {
    const t = data.i18n[currentLang];
    return [
      {
        title: t.cmdGroupProjects,
        items: data.projects.map((proj) => ({
          label: `${proj.index} — ${proj[currentLang].title}`,
          meta: proj.tags.slice(0, 2).join(' · '),
          run: () => openCaseStudy(proj.id)
        }))
      },
      {
        title: t.cmdGroupActions,
        items: [
          {
            label: t.cmdActionLang,
            meta: currentLang === 'en' ? 'FR' : 'EN',
            run: () => {
              currentLang = currentLang === 'en' ? 'fr' : 'en';
              renderAll();
            }
          },
          {
            label: t.cmdActionEmail,
            meta: 'Copy',
            run: async () => {
              try { await navigator.clipboard.writeText(data.profile.email); } catch { }
              showToast(data.i18n[currentLang].copiedToast);
            }
          },
          {
            label: t.cmdActionPhone,
            meta: 'Copy',
            run: async () => {
              try { await navigator.clipboard.writeText(data.profile.phone); } catch { }
              showToast(data.i18n[currentLang].copiedToast);
            }
          },
          {
            label: t.cmdActionGithub,
            meta: 'GitHub',
            run: () => window.open(data.profile.github, '_blank', 'noopener,noreferrer')
          }
        ]
      },
      {
        title: t.cmdGroupSections,
        items: [
          { label: t.navAbout, meta: '#about', run: () => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' }) },
          { label: t.navWork, meta: '#work', run: () => document.querySelector('#work')?.scrollIntoView({ behavior: 'smooth' }) },
          { label: t.navJourney, meta: '#journey', run: () => document.querySelector('#journey')?.scrollIntoView({ behavior: 'smooth' }) },
          { label: t.stackTitle, meta: '#stack', run: () => document.querySelector('#stack')?.scrollIntoView({ behavior: 'smooth' }) },
          { label: t.navPrinciples, meta: '#principles', run: () => document.querySelector('#principles')?.scrollIntoView({ behavior: 'smooth' }) },
          { label: t.navCta, meta: '#contact', run: () => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' }) }
        ]
      }
    ];
  }

  function renderCmdResults(query = '') {
    if (!cmdResultsEl) return;
    const t = data.i18n[currentLang];
    const q = query.trim().toLowerCase();
    const groups = buildCommandGroups();
    cmdFlatItems = [];
    let html = '';

    groups.forEach((grp) => {
      const matched = grp.items.filter(
        (item) => !q || item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q)
      );
      if (!matched.length) return;
      html += `<div class="cmd-group-title">${grp.title}</div>`;
      matched.forEach((item) => {
        const idx = cmdFlatItems.length;
        cmdFlatItems.push(item);
        html += `
          <button type="button" class="cmd-item ${idx === 0 ? 'is-selected' : ''}" data-cmd-idx="${idx}" role="option">
            <span>${item.label}</span>
            <span class="cmd-item-meta">${item.meta}</span>
          </button>`;
      });
    });

    cmdSelectedIdx = 0;
    cmdResultsEl.innerHTML = html || `<div class="cmd-empty">${t.cmdNoResults}</div>`;

    cmdResultsEl.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cmd-idx'));
        executeCmdItem(idx);
      });
      btn.addEventListener('mouseenter', () => {
        cmdSelectedIdx = Number(btn.getAttribute('data-cmd-idx'));
        updateCmdHighlight();
      });
    });
  }

  function updateCmdHighlight() {
    if (!cmdResultsEl) return;
    cmdResultsEl.querySelectorAll('.cmd-item').forEach((btn) => {
      const active = Number(btn.getAttribute('data-cmd-idx')) === cmdSelectedIdx;
      btn.classList.toggle('is-selected', active);
      if (active) btn.scrollIntoView({ block: 'nearest' });
    });
  }

  function executeCmdItem(idx) {
    const item = cmdFlatItems[idx];
    if (!item) return;
    closeCmdPalette();
    item.run();
  }

  function openCmdPalette() {
    if (!cmdPaletteEl) return;
    const t = data.i18n[currentLang];
    if (cmdInput) {
      cmdInput.value = '';
      cmdInput.setAttribute('placeholder', t.cmdPlaceholder);
    }
    renderCmdResults('');
    cmdPaletteEl.classList.add('open');
    cmdPaletteEl.setAttribute('aria-hidden', 'false');
    setTimeout(() => cmdInput && cmdInput.focus(), 40);
  }

  function closeCmdPalette() {
    if (!cmdPaletteEl) return;
    cmdPaletteEl.classList.remove('open');
    cmdPaletteEl.setAttribute('aria-hidden', 'true');
  }

  if (cmdBtn) cmdBtn.addEventListener('click', openCmdPalette);
  if (cmdPaletteEl) {
    cmdPaletteEl.addEventListener('click', (e) => {
      if (e.target === cmdPaletteEl) closeCmdPalette();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', () => renderCmdResults(cmdInput.value));
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdFlatItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdFlatItems.length;
          updateCmdHighlight();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdFlatItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdFlatItems.length) % cmdFlatItems.length;
          updateCmdHighlight();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCmdItem(cmdSelectedIdx);
      }
    });
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPaletteEl && cmdPaletteEl.classList.contains('open')) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (cmdPaletteEl && cmdPaletteEl.classList.contains('open')) {
        closeCmdPalette();
        return;
      }
      if (lightboxEl && lightboxEl.classList.contains('open')) {
        closeLightbox();
        return;
      }
      if (caseStudyOverlay && caseStudyOverlay.classList.contains('open')) {
        closeCaseStudy(true);
        return;
      }
      if (mobileDrawer && mobileDrawer.classList.contains('open')) {
        mobileDrawer.classList.remove('open');
        if (mobileMenuBtn) {
          mobileMenuBtn.classList.remove('is-open');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
      }
    }

    if (caseStudyOverlay && caseStudyOverlay.classList.contains('open') && !(lightboxEl && lightboxEl.classList.contains('open'))) {
      if (e.key === 'ArrowLeft') stepProject(-1);
      if (e.key === 'ArrowRight') stepProject(1);
    }
  });

  // Scroll Progress Bar + Header Elevation + Nav Scroll-Spy
  const navSections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      if (progressBarEl) progressBarEl.style.transform = `scaleX(${progress})`;
      if (headerEl) headerEl.classList.toggle('is-scrolled', scrollTop > 24);

      let activeId = 'hero';
      navSections.forEach((sec) => {
        if (scrollTop >= sec.offsetTop - 180) activeId = sec.id;
      });
      if (activeId === 'stack') activeId = 'journey';
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
      });

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Render All
  function renderAll() {
    renderText();
    renderAbout();
    renderFilters();
    renderProjects();
    renderJourney();
    renderStack();
    renderPrinciples();
    if (activeProjectId) {
      const proj = data.projects.find((p) => p.id === activeProjectId);
      if (proj) renderCaseStudyContent(proj);
    }
  }

  // Language Toggle with smooth fade transition (session-scoped so fresh visits always start in EN)
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      const mainEl = document.querySelector('main');
      currentLang = currentLang === 'en' ? 'fr' : 'en';
      if (mainEl) {
        mainEl.classList.add('is-lang-switching');
        setTimeout(() => {
          renderAll();
          mainEl.classList.remove('is-lang-switching');
        }, 160);
      } else {
        renderAll();
      }
    });
  }

  // Mobile Menu (with click-outside close)
  if (mobileMenuBtn && mobileDrawer) {
    const closeMobileMenu = () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn.classList.remove('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    };

    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mobileDrawer.classList.toggle('open');
      mobileMenuBtn.classList.toggle('is-open', open);
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('click', (e) => {
      if (mobileDrawer.classList.contains('open') && !mobileDrawer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  // Copy buttons
  document.querySelectorAll('.copy-pill[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast(data.i18n[currentLang].copiedToast);
      } catch {
        showToast(val);
      }
    });
  });

  // Automatic Email Contact Form via FormSubmit AJAX + Editorial Branded Feedback
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const feedbackCard = document.getElementById('form-feedback');

  function showFormFeedback(type, mailtoHref = '') {
    if (!feedbackCard) return;
    const t = data.i18n[currentLang];
    feedbackCard.className = `form-feedback-card ${type === 'error' ? 'is-error' : 'is-success'}`;

    if (type === 'success') {
      feedbackCard.innerHTML = `
        <div class="feedback-head">
          <div class="feedback-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div>
            <span class="feedback-tag">${t.formSuccessTag}</span>
            <h3 class="feedback-title">${t.formSuccessTitle}</h3>
          </div>
        </div>
        <p class="feedback-body">${t.formSuccessBody}</p>
        <div class="feedback-actions">
          <button type="button" class="btn btn-maroon" id="feedback-reset-btn">${t.formSendAnother}</button>
        </div>
      `;
      if (contactForm) contactForm.hidden = true;
      feedbackCard.hidden = false;

      const resetBtn = document.getElementById('feedback-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          feedbackCard.hidden = true;
          if (contactForm) {
            contactForm.hidden = false;
            contactForm.reset();
            const firstInput = document.getElementById('sender-name');
            if (firstInput) firstInput.focus();
          }
        });
      }
    } else if (type === 'activation') {
      const isFr = currentLang === 'fr';
      feedbackCard.className = 'form-feedback-card is-success';
      feedbackCard.innerHTML = `
        <div class="feedback-head">
          <div class="feedback-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
          </div>
          <div>
            <span class="feedback-tag">${isFr ? 'Activation Unique ✦' : 'One-Time Activation ✦'}</span>
            <h3 class="feedback-title">${isFr ? 'Vérifiez votre boîte Gmail !' : 'Check your Gmail inbox!'}</h3>
          </div>
        </div>
        <p class="feedback-body">${isFr
          ? 'FormSubmit vient d’envoyer un email d’activation à <strong>khadimbacke734@gmail.com</strong> (vérifiez aussi les Spams). Cliquez une seule fois sur « Activate Form », puis tous les messages arriveront automatiquement.'
          : 'FormSubmit just sent a one-time activation email to <strong>khadimbacke734@gmail.com</strong> (check Spam too). Click "Activate Form" once, and every future message will arrive automatically.'
        }</p>
      `;
      feedbackCard.hidden = false;
    } else {
      feedbackCard.innerHTML = `
        <div class="feedback-head">
          <div class="feedback-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
          </div>
          <div>
            <span class="feedback-tag">${t.formErrorTag}</span>
            <h3 class="feedback-title">${t.formErrorTitle}</h3>
          </div>
        </div>
        <p class="feedback-body">${t.formErrorBody}</p>
        <div class="feedback-actions">
          <a href="${mailtoHref}" class="btn btn-maroon">${t.formMailtoBtn}</a>
        </div>
      `;
      feedbackCard.hidden = false;
    }
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const t = data.i18n[currentLang];
      const name = document.getElementById('sender-name').value.trim();
      const email = document.getElementById('sender-email').value.trim();
      const subject = document.getElementById('sender-subject').value.trim();
      const message = document.getElementById('sender-message').value.trim();
      const honey = contactForm.querySelector('input[name="_honey"]')?.value || '';
      if (honey) return;

      const labelEl = submitBtn ? submitBtn.querySelector('.btn-label') : null;
      if (submitBtn) submitBtn.classList.add('is-sending');
      if (labelEl) labelEl.textContent = t.formSending;
      if (feedbackCard) feedbackCard.hidden = true;

      const mailtoHref = `mailto:${data.profile.email}?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${data.profile.email}`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            _replyto: email,
            _subject: `[Portfolio Khadijah Mbacké] ${subject}`,
            subject,
            message,
            _captcha: 'false',
            _template: 'table'
          })
        });
        clearTimeout(timeoutId);

        const result = await res.json();
        const msgText = String(result.message || '').toLowerCase();
        if (res.ok && (result.success === 'true' || result.success === true)) {
          contactForm.reset();
          showFormFeedback('success');
        } else if (msgText.includes('activat') || msgText.includes('confirm')) {
          showFormFeedback('activation');
        } else {
          showFormFeedback('error', mailtoHref);
        }
      } catch {
        clearTimeout(timeoutId);
        showFormFeedback('error', mailtoHref);
      } finally {
        if (submitBtn) submitBtn.classList.remove('is-sending');
        if (labelEl) labelEl.textContent = data.i18n[currentLang].formSubmit;
      }
    });
  }

  // Initial render, intro animation, interactive motion & deep-link check
  renderAll();
  observeReveals(document);
  bindTiltCards(document);
  bindMagneticButtons();
  onScroll();
  initPreloader();

  const initialHashMatch = window.location.hash.match(/^#project\/(.+)$/);
  if (initialHashMatch) {
    openCaseStudy(initialHashMatch[1], false);
  }
})();
