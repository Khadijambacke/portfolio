/**
 * Sound FX & Audio Synthesizer (Web Audio API)
 * 100% autonome, zéro fichier audio externe lourd, zéro latence.
 */

class PortfolioAudio {
  constructor() {
    this.audioCtx = null;
    this.enabled = localStorage.getItem("portfolio_audio_enabled") === "true";
    this.volume = 0.25;
    this.synthOsc = null;
    this.synthGain = null;
  }

  init() {
    if (!this.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem("portfolio_audio_enabled", this.enabled);
    if (this.enabled) {
      this.init();
      this.playChime(520, 0.15, 'sine');
    }
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.04);

      gain.gain.setValueAtTime(this.volume * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  playHover() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);

      gain.gain.setValueAtTime(this.volume * 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }

  playChime(freq = 587.33, duration = 0.25, type = 'sine') {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);

      gain.gain.setValueAtTime(this.volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  playTransition() {
    if (!this.enabled) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.3);

      gain.gain.setValueAtTime(this.volume * 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.32);
    } catch (e) {}
  }

  // Interactive Live Synth for the Laboratory Experiment
  startLiveSynth(freq = 440, waveform = 'sine') {
    this.init();
    if (!this.audioCtx) return;

    if (this.synthOsc) {
      this.stopLiveSynth();
    }

    try {
      const now = this.audioCtx.currentTime;
      this.synthOsc = this.audioCtx.createOscillator();
      this.synthGain = this.audioCtx.createGain();

      this.synthOsc.type = waveform;
      this.synthOsc.frequency.setValueAtTime(freq, now);

      this.synthGain.gain.setValueAtTime(0.001, now);
      this.synthGain.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.05);

      this.synthOsc.connect(this.synthGain);
      this.synthGain.connect(this.audioCtx.destination);

      this.synthOsc.start(now);
    } catch (e) {}
  }

  updateLiveSynth(freq) {
    if (this.synthOsc && this.audioCtx) {
      this.synthOsc.frequency.setTargetAtTime(freq, this.audioCtx.currentTime, 0.03);
    }
  }

  stopLiveSynth() {
    if (this.synthOsc && this.audioCtx) {
      try {
        const now = this.audioCtx.currentTime;
        this.synthGain.gain.linearRampToValueAtTime(0.0001, now + 0.05);
        this.synthOsc.stop(now + 0.06);
      } catch (e) {}
      this.synthOsc = null;
      this.synthGain = null;
    }
  }
}

window.soundSystem = new PortfolioAudio();
