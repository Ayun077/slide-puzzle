(function () {
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.activeVoices = 0;
      this.maxVoices = 8;
      this.noiseBuffer = null;

      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) {
          this.ctx.suspend().catch(() => {});
        } else if (!this.muted) {
          this.ctx.resume().catch(() => {});
        }
      });
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this._buildNoiseBuffer();
      }
      if (this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (!this.ctx) return;
      if (this.muted) {
        this.ctx.suspend().catch(() => {});
      } else {
        this.ctx.resume().catch(() => {});
      }
    }

    _buildNoiseBuffer() {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.45);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    _jitter(base) {
      return base * (0.92 + Math.random() * 0.16);
    }

    _canPlay() {
      return this.ctx && !this.muted && this.ctx.state === 'running' && this.activeVoices < this.maxVoices;
    }

    _tone({ type = 'triangle', freq = 440, endFreq = null, dur = 0.12, gain = 0.18, delay = 0 }) {
      if (!this._canPlay()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      this.activeVoices++;
      osc.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    _noise({ freq = 1800, q = 2.0, dur = 0.1, gain = 0.16, delay = 0 }) {
      if (!this._canPlay() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, now);
      filter.Q.setValueAtTime(q, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      this.activeVoices++;
      src.onended = () => { this.activeVoices = Math.max(0, this.activeVoices - 1); };
      src.start(now);
      src.stop(now + dur + 0.01);
    }

    playUiClick() {
      this._tone({ type: 'triangle', freq: this._jitter(520), endFreq: 340, dur: 0.055, gain: 0.09 });
    }

    playSheathe() {
      this._tone({ type: 'sine', freq: 980, endFreq: 540, dur: 0.1, gain: 0.1 });
      this._noise({ freq: 2600, q: 4, dur: 0.09, gain: 0.09 });
    }

    playTelegraph(isFeint) {
      this._tone({
        type: 'sine',
        freq: isFeint ? 310 : 380,
        endFreq: isFeint ? 460 : 620,
        dur: 0.22,
        gain: 0.08
      });
    }

    playFeintFlash() {
      this._tone({ type: 'sawtooth', freq: 720, endFreq: 1240, dur: 0.09, gain: 0.12 });
      this._noise({ freq: 3400, q: 5, dur: 0.06, gain: 0.11 });
    }

    playParryPerfect(streak = 1) {
      const pitchBoost = 1 + Math.min(streak - 1, 5) * 0.07;
      this._tone({ type: 'triangle', freq: 1320 * pitchBoost, endFreq: 2180 * pitchBoost, dur: 0.16, gain: 0.24 });
      this._tone({ type: 'sine', freq: 2640 * pitchBoost, endFreq: 1760 * pitchBoost, dur: 0.22, gain: 0.16, delay: 0.02 });
      this._noise({ freq: 4200, q: 3.5, dur: 0.14, gain: 0.2 });
    }

    playParryNormal() {
      this._tone({ type: 'square', freq: this._jitter(340), endFreq: 180, dur: 0.09, gain: 0.13 });
      this._noise({ freq: 1200, q: 1.5, dur: 0.08, gain: 0.12 });
    }

    playParryWhiff() {
      this._tone({ type: 'sine', freq: 220, endFreq: 130, dur: 0.08, gain: 0.08 });
    }

    playHitPlayer() {
      this._tone({ type: 'sawtooth', freq: 150, endFreq: 55, dur: 0.18, gain: 0.22 });
      this._noise({ freq: 650, q: 0.9, dur: 0.16, gain: 0.18 });
    }

    playSlash(connector) {
      const baseMap = { crimson: 520, azure: 740, violet: 420, wild: 880 };
      const f = this._jitter(baseMap[connector] || 560);
      this._noise({ freq: 2800, q: 2.2, dur: 0.11, gain: 0.17 });
      this._tone({ type: 'sawtooth', freq: f, endFreq: f * 0.45, dur: 0.12, gain: 0.14 });
    }

    playOugi(tier = 2) {
      this._noise({ freq: 3600, q: 2.8, dur: 0.24, gain: 0.22 });
      this._tone({ type: 'triangle', freq: 440, endFreq: 880, dur: 0.2, gain: 0.2 });
      if (tier >= 3) {
        this._tone({ type: 'sine', freq: 1180, endFreq: 1760, dur: 0.28, gain: 0.2, delay: 0.06 });
      }
      if (tier >= 4) {
        this._tone({ type: 'triangle', freq: 1760, endFreq: 2640, dur: 0.34, gain: 0.22, delay: 0.12 });
      }
    }

    playSteal() {
      this._tone({ type: 'sine', freq: 660, endFreq: 990, dur: 0.12, gain: 0.12 });
      this._tone({ type: 'sine', freq: 990, endFreq: 1320, dur: 0.15, gain: 0.12, delay: 0.08 });
    }

    playReward() {
      this._tone({ type: 'triangle', freq: 523.25, endFreq: 523.25, dur: 0.12, gain: 0.14 });
      this._tone({ type: 'triangle', freq: 659.25, endFreq: 659.25, dur: 0.12, gain: 0.14, delay: 0.09 });
      this._tone({ type: 'triangle', freq: 783.99, endFreq: 1046.5, dur: 0.22, gain: 0.16, delay: 0.18 });
    }
  }

  window.OnikiriAudio = new AudioEngine();
})();
