/**
 * Code Laboratory & Interactive R&D Playground
 * Modules : Nexus Particulaire (Canvas), Terminal Cyberspace CLI, Synthétiseur Harmonique
 */

class CodeLaboratory {
  constructor() {
    this.initParticleNexus();
    this.initCyberTerminal();
    this.initSoundLab();
  }

  /* ==========================================================================
     1. Nexus Particulaire (Canvas Gravitationnel & Vortex)
     ========================================================================== */
  initParticleNexus() {
    const canvas = document.getElementById('lab-particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement.clientWidth || 600;
    let height = canvas.height = canvas.parentElement.clientHeight || 350;

    let particles = [];
    const maxParticles = 140;
    let mode = 'vortex'; // 'vortex', 'gravity', 'wander'
    let mouse = { x: width / 2, y: height / 2, isDown: false };

    class LabParticle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5;
        this.radius = Math.random() * 2.5 + 1.2;
        this.baseHue = Math.random() * 60 + 175; // Cyan to purple
        this.hue = this.baseHue;
        this.life = 0;
      }

      update() {
        this.life += 0.02;
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        if (mode === 'vortex') {
          // Circular force + pull towards mouse
          const angle = Math.atan2(dy, dx);
          const force = Math.min(200 / dist, 2.5);
          this.vx += Math.cos(angle + Math.PI / 2) * force * 0.8 + (dx / dist) * force * 0.3;
          this.vy += Math.sin(angle + Math.PI / 2) * force * 0.8 + (dy / dist) * force * 0.3;
        } else if (mode === 'gravity') {
          // Direct pull or push
          const sign = mouse.isDown ? -1 : 1;
          const force = Math.min(180 / dist, 3) * sign;
          this.vx += (dx / dist) * force * 0.4;
          this.vy += (dy / dist) * force * 0.4;
        }

        // Friction
        this.vx *= 0.95;
        this.vy *= 0.95;

        this.x += this.vx;
        this.y += this.vy;

        // Wrap around bounds
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 90%, 65%, 0.85)`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `hsla(${this.hue}, 90%, 60%, 0.8)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    for (let i = 0; i < maxParticles; i++) {
      particles.push(new LabParticle());
    }

    const render = () => {
      ctx.fillStyle = 'rgba(10, 14, 26, 0.22)';
      ctx.fillRect(0, 0, width, height);

      // Connect nearby particles with subtle glowing lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 65) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.28 * (1 - dist / 65)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(render);
    };

    render();

    // Event listeners
    window.addEventListener('resize', () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth || 600;
      height = canvas.height = canvas.parentElement.clientHeight || 350;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', () => { mouse.isDown = true; });
    canvas.addEventListener('mouseup', () => { mouse.isDown = false; });

    // Mode buttons
    const modeBtns = document.querySelectorAll('.nexus-mode-btn');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.getAttribute('data-mode');
        if (window.soundSystem) window.soundSystem.playClick();
      });
    });
  }

  /* ==========================================================================
     2. Cyberspace Terminal CLI
     ========================================================================== */
  initCyberTerminal() {
    const input = document.getElementById('terminal-cli-input');
    const output = document.getElementById('terminal-output');
    const termContainer = document.getElementById('terminal-container');
    if (!input || !output) return;

    const printLine = (text, type = 'normal') => {
      const line = document.createElement('div');
      line.className = `term-line term-${type}`;
      line.innerHTML = text;
      output.appendChild(line);
      output.scrollTop = output.scrollHeight;
    };

    const commands = {
      help: () => {
        printLine("<span class='hl-cyan'>=== COMMANDES SYSTÈME DISPONIBLES ===</span>");
        printLine("<span class='hl-green'>projects</span>    : Affiche les projets du musée et leurs dossiers");
        printLine("<span class='hl-green'>skills</span>      : Affiche l'analyse télémétrique des compétences");
        printLine("<span class='hl-green'>bio</span>         : Affiche la note biographique de l'ingénieur");
        printLine("<span class='hl-green'>matrix</span>      : Active l'injection cyber-pluie");
        printLine("<span class='hl-green'>synth</span>       : Joue un accord harmonique de test (Web Audio)");
        printLine("<span class='hl-green'>contact</span>     : Coordonnées et canaux de transmission chiffrés");
        printLine("<span class='hl-green'>clear</span>       : Efface l'écran du terminal");
        printLine("<span class='hl-green'>sudo hire</span>   : Initier protocole de collaboration immédiat");
      },

      projects: () => {
        const rooms = window.PORTFOLIO_DATA.museumRooms;
        printLine("<span class='hl-cyan'>[SALLES D'EXPOSITION DU MUSÉE]</span>");
        rooms.forEach(r => {
          printLine(`-> <span class='hl-purple'>[SALLE ${r.roomNumber}]</span> <strong>${r.title}</strong> — ${r.category}`);
          printLine(`   <em>Impact : ${r.metrics[0].label} (${r.metrics[0].value}) | ${r.metrics[1].label} (${r.metrics[1].value})</em>`);
        });
        printLine("<span class='hl-yellow'>Astuce : Cliquez sur les cartes dans le Musée pour ouvrir le dossier complet.</span>");
      },

      skills: () => {
        printLine("<span class='hl-cyan'>[TÉLÉMÉTRIE D'EXPERTISE TECHNIQUE]</span>");
        window.PORTFOLIO_DATA.blueprintSkills.forEach(cat => {
          printLine(`<strong>:: ${cat.category} ::</strong>`);
          cat.items.forEach(item => {
            const barLen = Math.round(item.level / 10);
            const bar = '■'.repeat(barLen) + '□'.repeat(10 - barLen);
            printLine(`  [${bar}] ${item.level}% | <span class='hl-cyan'>${item.name}</span> — <em>${item.note}</em>`);
          });
        });
      },

      bio: () => {
        const p = window.PORTFOLIO_DATA.profile;
        printLine(`<span class='hl-cyan'>[DOSSIER : ${p.name.toUpperCase()}]</span>`);
        printLine(`Rôle : <strong>${p.title}</strong>`);
        printLine(`Localisation : ${p.location} | Statut : <span class='hl-green'>${p.status}</span>`);
        p.bio.forEach(b => printLine(`> ${b}`));
      },

      matrix: () => {
        printLine("<span class='hl-green'>INITIALISATION DU FLUX CYBER-MATRIX...</span>", 'system');
        let count = 0;
        const matrixInterval = setInterval(() => {
          const chars = "01010101011001011001001011010010101010100101010101011010101101010";
          let line = "";
          for (let i = 0; i < 40; i++) {
            line += chars[Math.floor(Math.random() * chars.length)];
          }
          printLine(`<span class='matrix-code'>${line}</span>`);
          count++;
          if (count > 8) {
            clearInterval(matrixInterval);
            printLine("<span class='hl-green'>Flux stabilisé. Connexion au réseau neuronal active.</span>");
          }
        }, 120);
      },

      synth: () => {
        if (window.soundSystem) {
          window.soundSystem.playChime(440, 0.4, 'sine');
          setTimeout(() => window.soundSystem.playChime(554.37, 0.4, 'sine'), 150);
          setTimeout(() => window.soundSystem.playChime(659.25, 0.5, 'triangle'), 300);
          printLine("<span class='hl-cyan'>[DSP AUDIO] Accord majeur A4 (440Hz -> 554Hz -> 659Hz) généré avec succès.</span>");
        } else {
          printLine("Système audio inactif.");
        }
      },

      contact: () => {
        const p = window.PORTFOLIO_DATA.profile;
        printLine("<span class='hl-cyan'>[CANAUX DE TRANSMISSION SÉCURISÉS]</span>");
        printLine(`Email : <a href="mailto:${p.email}" class="term-link">${p.email}</a>`);
        printLine(`GitHub : <a href="${p.socials.github}" target="_blank" class="term-link">${p.socials.github}</a>`);
        printLine(`LinkedIn : <a href="${p.socials.linkedin}" target="_blank" class="term-link">${p.socials.linkedin}</a>`);
        printLine("<span class='hl-green'>Vous pouvez également utiliser le formulaire de transmission dans la Salle 04.</span>");
      },

      clear: () => {
        output.innerHTML = '';
      },

      'sudo hire': () => {
        printLine("<span class='hl-green'>[ACCÈS PRIVILÉGIÉ ACCORDÉ]</span>", 'system');
        printLine("Félicitations. Vous venez de déclencher la procédure prioritaire.");
        printLine("Un créatif d'exception répond en moins de 24 heures.");
        printLine("Redirection vers la console de transmission...");
        setTimeout(() => {
          const contactSec = document.getElementById('contact');
          if (contactSec) contactSec.scrollIntoView({ behavior: 'smooth' });
        }, 800);
      }
    };

    // Print welcome banner
    printLine("<span class='hl-cyan'>Nexus Terminal OS v4.2.0 [Session Sécurisée]</span>");
    printLine("Tapez <span class='hl-green'>'help'</span> pour découvrir les commandes ou explorez les projets.");

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = input.value.trim().toLowerCase();
        if (!val) return;

        printLine(`<span class='term-prompt'>engineer@portfolio:~$</span> ${input.value}`);
        if (window.soundSystem) window.soundSystem.playClick();

        if (commands[val]) {
          commands[val]();
        } else {
          printLine(`Commande inconnue : '<span class='hl-yellow'>${val}</span>'. Tapez <span class='hl-green'>'help'</span>.`, 'error');
        }

        input.value = '';
      }
    });

    if (termContainer) {
      termContainer.addEventListener('click', () => input.focus());
    }
  }

  /* ==========================================================================
     3. Synthétiseur Audio & Waveform Dynamique
     ========================================================================== */
  initSoundLab() {
    const playBtn = document.getElementById('synth-play-toggle');
    const freqSlider = document.getElementById('synth-freq-slider');
    const freqDisplay = document.getElementById('synth-freq-display');
    const waveBtns = document.querySelectorAll('.synth-wave-btn');
    const canvas = document.getElementById('synth-wave-canvas');
    if (!playBtn || !freqSlider || !canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = canvas.parentElement.clientWidth || 300;
    let height = canvas.height = canvas.parentElement.clientHeight || 120;
    let isPlaying = false;
    let currentWave = 'sine';
    let phase = 0;

    const renderWave = () => {
      ctx.fillStyle = 'rgba(6, 8, 16, 0.3)';
      ctx.fillRect(0, 0, width, height);

      const freq = parseFloat(freqSlider.value) || 440;
      const centerY = height / 2;
      const amplitude = isPlaying ? (height * 0.35) : 8;

      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isPlaying ? '#00f0ff' : 'rgba(0, 240, 255, 0.3)';
      ctx.shadowBlur = isPlaying ? 10 : 0;
      ctx.shadowColor = '#00f0ff';

      for (let x = 0; x < width; x++) {
        const t = (x / width) * Math.PI * 4 * (freq / 300) + phase;
        let y = centerY;

        if (currentWave === 'sine') {
          y += Math.sin(t) * amplitude;
        } else if (currentWave === 'square') {
          y += (Math.sin(t) >= 0 ? 1 : -1) * amplitude;
        } else if (currentWave === 'sawtooth') {
          y += ((t % (Math.PI * 2)) / Math.PI - 1) * amplitude;
        } else if (currentWave === 'triangle') {
          y += (2 * Math.abs(2 * ((t / (Math.PI * 2)) - Math.floor((t / (Math.PI * 2)) + 0.5))) - 1) * amplitude;
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (isPlaying) {
        phase += 0.08;
      } else {
        phase += 0.015;
      }

      requestAnimationFrame(renderWave);
    };

    renderWave();

    window.addEventListener('resize', () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth || 300;
      height = canvas.height = canvas.parentElement.clientHeight || 120;
    });

    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.classList.toggle('active', isPlaying);
      playBtn.innerHTML = isPlaying 
        ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg> Couper l'Onde`
        : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> Émettre l'Onde (Web Audio)`;

      if (isPlaying) {
        window.soundSystem.startLiveSynth(parseFloat(freqSlider.value), currentWave);
      } else {
        window.soundSystem.stopLiveSynth();
      }
    });

    freqSlider.addEventListener('input', () => {
      const val = freqSlider.value;
      if (freqDisplay) freqDisplay.textContent = `${val} Hz`;
      if (isPlaying) {
        window.soundSystem.updateLiveSynth(parseFloat(val));
      }
    });

    waveBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        waveBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentWave = btn.getAttribute('data-wave');
        if (isPlaying) {
          window.soundSystem.startLiveSynth(parseFloat(freqSlider.value), currentWave);
        }
      });
    });
  }
}

window.CodeLaboratory = CodeLaboratory;
