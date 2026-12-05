/**
 * Museum Exhibition Engine & Modal Deep-Dive
 * Gère le rendu des salles de projets, les effets 3D Tilt et les dossiers d'ingénierie détaillés.
 */

class MuseumEngine {
  constructor() {
    this.projectsContainer = document.getElementById('museum-grid');
    this.modal = document.getElementById('project-modal');
    this.modalContent = document.getElementById('modal-body-content');
    this.modalCloseBtn = document.getElementById('modal-close-btn');
    this.currentOpenProject = null;

    this.init();
  }

  init() {
    this.renderProjects();
    this.setupEventListeners();
    this.setupCardTilt();
  }

  renderProjects() {
    if (!this.projectsContainer || !window.PORTFOLIO_DATA) return;

    const rooms = window.PORTFOLIO_DATA.museumRooms;
    this.projectsContainer.innerHTML = rooms.map((room, index) => {
      const metricsHtml = room.metrics.map(m => `
        <div class="metric-pill">
          <span class="metric-value">${m.value}</span>
          <span class="metric-label">${m.label}</span>
          <span class="metric-badge">${m.change}</span>
        </div>
      `).join('');

      const tagsHtml = room.tags.map(t => `<span class="tech-tag">${t}</span>`).join('');

      return `
        <article class="museum-card" data-project-id="${room.id}" data-index="${index}">
          <div class="card-glow-overlay"></div>
          
          <div class="card-header-bar">
            <div class="room-indicator">
              <span class="room-pulse-dot"></span>
              <span class="room-label">SALLE ${room.roomNumber}</span>
            </div>
            <span class="room-category">${room.category}</span>
          </div>

          <div class="card-media-wrapper">
            <img src="${room.image}" alt="${room.title}" class="project-img" loading="lazy" />
            <div class="media-overlay-gradient"></div>
            <div class="media-badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="10 8 16 12 10 16 10 8"></polygon>
              </svg>
              EXPÉRIENCE VIRTUALISÉE
            </div>
          </div>

          <div class="card-body">
            <h3 class="project-title">${room.title}</h3>
            <p class="project-tagline">${room.tagline}</p>
            
            <div class="project-metrics-row">
              ${metricsHtml}
            </div>

            <div class="project-tags-wrap">
              ${tagsHtml}
            </div>

            <div class="card-footer-actions">
              <button class="btn btn-primary open-dossier-btn" data-project-id="${room.id}">
                <span>Explorer le Dossier d'Ingénierie</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <a href="#lab" class="btn btn-secondary jump-lab-btn" title="Tester dans le laboratoire">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M10 2v7.31M14 9.3V1.99M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"/>
                </svg>
                <span>Labo</span>
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  setupCardTilt() {
    const cards = document.querySelectorAll('.museum-card');
    cards.forEach(card => {
      const glow = card.querySelector('.card-glow-overlay');

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        
        if (glow) {
          glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 240, 255, 0.18), transparent 70%)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        if (glow) {
          glow.style.background = 'transparent';
        }
      });

      card.addEventListener('mouseenter', () => {
        if (window.soundSystem) window.soundSystem.playHover();
      });
    });
  }

  setupEventListeners() {
    // Delegation for opening dossier modal
    this.projectsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.open-dossier-btn');
      if (btn) {
        const id = btn.getAttribute('data-project-id');
        this.openDossier(id);
      }
    });

    if (this.modalCloseBtn) {
      this.modalCloseBtn.addEventListener('click', () => this.closeDossier());
    }

    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal || e.target.classList.contains('modal-backdrop')) {
          this.closeDossier();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.closeDossier();
      }
    });
  }

  openDossier(projectId) {
    const room = window.PORTFOLIO_DATA.museumRooms.find(r => r.id === projectId);
    if (!room || !this.modal || !this.modalContent) return;

    this.currentOpenProject = room;
    if (window.soundSystem) window.soundSystem.playClick();

    const d = room.dossier;

    this.modalContent.innerHTML = `
      <div class="dossier-header">
        <div class="dossier-meta">
          <span class="dossier-room-pill">SALLE ${room.roomNumber} // ${room.roomTitle}</span>
          <span class="dossier-category">${room.category}</span>
        </div>
        <h2 class="dossier-title">${room.title}</h2>
        <p class="dossier-subtitle">${room.subtitle}</p>
      </div>

      <div class="dossier-hero-media">
        <img src="${room.image}" alt="${room.title}" class="dossier-image" />
        <div class="dossier-metrics-banner">
          ${room.metrics.map(m => `
            <div class="banner-stat">
              <span class="banner-stat-value">${m.value}</span>
              <span class="banner-stat-label">${m.label} (${m.change})</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="dossier-sections-grid">
        <!-- Section 1 : Le Problème -->
        <div class="dossier-card problem-card">
          <div class="section-badge">
            <span class="badge-num">01</span>
            <h4>LE PROBLÈME & CONTEXTE</h4>
          </div>
          <p class="section-text">${d.problem}</p>
        </div>

        <!-- Section 2 : Les Hypothèses -->
        <div class="dossier-card hypothesis-card">
          <div class="section-badge">
            <span class="badge-num">02</span>
            <h4>HYPOTHÈSES & VISION</h4>
          </div>
          <p class="section-text">${d.hypotheses}</p>
        </div>

        <!-- Section 3 : Architecture & Technologies -->
        <div class="dossier-card arch-card">
          <div class="section-badge">
            <span class="badge-num">03</span>
            <h4>ARCHITECTURE & TECHNOLOGIES CHOISIES</h4>
          </div>
          <p class="section-text">${d.architecture}</p>
          <div class="dossier-tags">
            ${room.tags.map(t => `<span class="tech-pill-solid">${t}</span>`).join('')}
          </div>
        </div>

        <!-- Section 4 : Résultats & Métriques -->
        <div class="dossier-card results-card">
          <div class="section-badge">
            <span class="badge-num">04</span>
            <h4>RÉSULTATS & MÉTRIQUES CLÉS</h4>
          </div>
          <p class="section-text">${d.results}</p>
        </div>

        <!-- Section 5 : Roadmap -->
        <div class="dossier-card roadmap-card">
          <div class="section-badge">
            <span class="badge-num">05</span>
            <h4>PROCHAINES ÉVOLUTIONS & ROADMAP</h4>
          </div>
          <p class="section-text">${d.roadmap}</p>
        </div>
      </div>

      <div class="dossier-footer">
        <div class="dossier-actions">
          <a href="#lab" class="btn btn-primary close-and-jump" onclick="window.museumApp.closeDossier();">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            <span>Tester dans le Laboratoire Interactif</span>
          </a>
          <a href="${room.links.code}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
            <span>Repository GitHub</span>
          </a>
          <a href="#contact" class="btn btn-outline close-and-jump" onclick="window.museumApp.closeDossier();">
            <span>Discuter de cette architecture</span>
          </a>
        </div>
      </div>
    `;

    this.modal.classList.add('active');
    document.body.classList.add('modal-open');
  }

  closeDossier() {
    if (!this.modal) return;
    if (window.soundSystem) window.soundSystem.playClick();
    this.modal.classList.remove('active');
    document.body.classList.remove('modal-open');
    this.currentOpenProject = null;
  }
}

window.MuseumEngine = MuseumEngine;
