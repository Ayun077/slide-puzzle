(function (root) {
  'use strict';

  const BGM_TRACKS = {
    home: 'assets/bgm.m4a',
    ch1: 'assets/bgm_ch1.m4a',
    ch2: 'assets/bgm_ch2.m4a',
    ch3: 'assets/bgm_ch3.m4a',
    vol4: 'assets/bgm_vol4.m4a',
    vol5: 'assets/bgm_vol5.m4a',
    vol6: 'assets/bgm_vol6.m4a',
    vol7: 'assets/bgm_vol7.m4a',
    vol8: 'assets/bgm_vol8.m4a',
    vol9: 'assets/bgm_vol9.m4a',
    vol10: 'assets/bgm_vol10.m4a',
    boss: 'assets/bgm_boss.m4a'
  };
  const BGM_MAX_VOLUME = 0.45;

  // 戳墨丸的音效在 poke-sfx.js（KekkaiPokeSfx）：項圈小鈴，逐點合成
  const AUDIO_PREF_KEY = 'kekkai_seal_audio_v1';

  class KekkaiAudioEngine {
    constructor() {
      this.ctx = null;
      this.sfxGain = null;
      this.muted = false;
      this.bgmVolume = 0.72;
      this.sfxVolume = 0.85;
      this.bgmPool = {};
      this.currentTrack = 'home';
      this.fadeTimer = null;
      this.bgmStarted = false;
      this.loadPrefs();
    }

    loadPrefs() {
      try {
        const raw = root.localStorage && root.localStorage.getItem(AUDIO_PREF_KEY);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.muted === 'boolean') this.muted = p.muted;
        if (typeof p.bgmVolume === 'number') this.bgmVolume = Math.max(0, Math.min(1, p.bgmVolume));
        if (typeof p.sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, p.sfxVolume));
      } catch {}
    }

    savePrefs() {
      try {
        if (root.localStorage) {
          root.localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify({
            muted: this.muted,
            bgmVolume: this.bgmVolume,
            sfxVolume: this.sfxVolume
          }));
        }
      } catch {}
    }

    effectiveBgmVolume() {
      return BGM_MAX_VOLUME * this.bgmVolume;
    }

    getBgmVolume() {
      return this.bgmVolume;
    }

    setBgmVolume(v) {
      const clamped = Math.max(0, Math.min(1, Number(v) || 0));
      this.bgmVolume = clamped;
      this.savePrefs();
      const target = this.effectiveBgmVolume();
      const cur = this.bgmPool[this.currentTrack];
      if (!this.muted && cur && !cur.paused && !this.fadeTimer) {
        cur.volume = target;
      }
    }

    getSfxVolume() {
      return this.sfxVolume;
    }

    setSfxVolume(v) {
      const clamped = Math.max(0, Math.min(1, Number(v) || 0));
      this.sfxVolume = clamped;
      this.savePrefs();
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
      }
    }

    getTrackAudio(trackKey) {
      const key = BGM_TRACKS[trackKey] ? trackKey : 'home';
      if (this.bgmPool[key]) return this.bgmPool[key];
      if (typeof root.Audio !== 'function') return null;
      const audio = new root.Audio(BGM_TRACKS[key]);
      audio.loop = true;
      audio.volume = 0;
      audio.preload = key === 'home' ? 'auto' : 'none';
      this.bgmPool[key] = audio;
      return audio;
    }

    initBgm() {
      return this.getTrackAudio(this.currentTrack);
    }

    startBgmIfNeeded() {
      if (this.muted) return;
      const audio = this.getTrackAudio(this.currentTrack);
      if (audio && audio.paused) {
        audio.volume = this.effectiveBgmVolume();
        audio.play().then(() => {
          this.bgmStarted = true;
        }).catch(() => {});
      }
    }

    /** 現在這張唱片播到第幾秒；沒在播回傳 -1 */
    bgmTime() {
      const cur = this.bgmPool[this.currentTrack];
      return !this.muted && cur && !cur.paused ? cur.currentTime : -1;
    }

    /** 唱片刮傷：同一小段跳回去三次，每次「喀」一聲，然後繼續播 */
    skipNeedle(done) {
      const key = this.currentTrack;
      const cur = this.bgmPool[key];
      if (!cur) return;
      const from = cur.currentTime;
      let n = 0;
      const jump = () => {
        if (this.muted || this.currentTrack !== key || cur.paused) { done(); return; }
        if (n++ === 3) { done(); return; }
        cur.currentTime = from;
        this.playNeedleTick();
        setTimeout(jump, 620);
      };
      jump();
    }

    playNeedleTick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * 0.05);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.12));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1700;
      const g = ctx.createGain();
      g.gain.value = 0.35;
      src.connect(bp).connect(g).connect(this.sfxGain);
      src.start();
    }

    setBgmTrack(trackKey) {
      const nextKey = BGM_TRACKS[trackKey] ? trackKey : 'home';
      const prevKey = this.currentTrack;
      if (nextKey === prevKey) {
        const cur = this.bgmPool[nextKey];
        if (!this.muted && cur && cur.paused && this.bgmStarted) {
          this.startBgmIfNeeded();
        }
        return;
      }
      this.currentTrack = nextKey;
      if (this.muted) return;

      const nextAudio = this.getTrackAudio(nextKey);
      const prevAudio = this.bgmPool[prevKey];
      if (!nextAudio) return;

      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      // 確保其他非目標音軌停止
      Object.keys(this.bgmPool).forEach((k) => {
        if (k !== nextKey && k !== prevKey) {
          const a = this.bgmPool[k];
          if (a && !a.paused) { a.pause(); a.volume = 0; }
        }
      });

      const startPrevVol = prevAudio && !prevAudio.paused ? prevAudio.volume : 0;
      nextAudio.volume = 0;
      nextAudio.play().then(() => {
        this.bgmStarted = true;
      }).catch(() => {});

      const steps = 14;
      const stepMs = 40; // ~560ms smooth crossfade
      let step = 0;
      this.fadeTimer = setInterval(() => {
        step++;
        const t = Math.min(1, step / steps);
        if (prevAudio && startPrevVol > 0) {
          prevAudio.volume = Math.max(0, startPrevVol * (1 - t));
        }
        nextAudio.volume = this.effectiveBgmVolume() * t;
        if (step >= steps) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          if (prevAudio) {
            prevAudio.pause();
            prevAudio.volume = 0;
          }
          nextAudio.volume = this.effectiveBgmVolume();
        }
      }, stepMs);
    }

    ensureContext() {
      if (this.muted) return null;
      this.startBgmIfNeeded();
      if (!this.ctx) {
        const AudioCtx = root.AudioContext || root.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.ctx.destination);
        // 每個音效自動帶一點隨機音高（50ms 內同一個音效的幾個音共用同一個偏移，約 ±10%），連點不會像同一顆錄音
        const makeOsc = this.ctx.createOscillator.bind(this.ctx);
        let jitter = { at: -1, cents: 0 };
        this.ctx.createOscillator = () => {
          const o = makeOsc();
          const t = (root.performance && root.performance.now) ? root.performance.now() : Date.now();
          if (t - jitter.at > 50) jitter = { at: t, cents: (Math.random() * 2 - 1) * 160 };
          o.detune.value = jitter.cents;
          return o;
        };
        // 戳擊音先算好，第一下就不會慢半拍
        if (root.KekkaiPokeSfx) root.KekkaiPokeSfx.warm(this.ctx.sampleRate);
      }
      if (!this.sfxGain && this.ctx) {
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = !!muted;
      this.savePrefs();
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      if (this.muted) {
        Object.values(this.bgmPool).forEach((a) => {
          if (a && !a.paused) a.pause();
        });
      } else {
        this.startBgmIfNeeded();
      }
    }

    isMuted() {
      return this.muted;
    }

    /** 蓋印：低沉的一聲悶響＋紙張摩擦的短噪音 */
    playStamp() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g).connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.28);

      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let seed = 1;
      for (let i = 0; i < len; i++) {
        // 固定種子的簡單雜訊（不使用 Math.random）
        seed = (seed * 16807) % 2147483647;
        data[i] = ((seed / 2147483647) * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      const ng = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      src.buffer = buf;
      ng.gain.setValueAtTime(0.12, now);
      src.connect(lp).connect(ng).connect(this.sfxGain);
      src.start(now);
    }

    /** Crisp wooden clack + subtle crimson low-end resonance */
    playSeal() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Wooden clack transient
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(520, now);
      osc1.frequency.exponentialRampToValueAtTime(170, now + 0.045);
      gain1.gain.setValueAtTime(0.18, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc1.connect(gain1).connect(this.sfxGain);
      osc1.start(now);
      osc1.stop(now + 0.06);

      // Subtle crimson resonance
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(140, now);
      osc2.frequency.exponentialRampToValueAtTime(95, now + 0.14);
      gain2.gain.setValueAtTime(0.09, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc2.connect(gain2).connect(this.sfxGain);
      osc2.start(now);
      osc2.stop(now + 0.16);
    }

    /** Soft muted stone tap */
    playSafe() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.05);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain).connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    /** Light airy brush tick */
    playClear() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.035);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain).connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.045);
    }

    /** 戳墨丸：短短一聲貓叫似的滑音（摸頭高一點、扯尾巴急一點） */
    /**
     * 戳墨丸的音效：墨丸項圈上的小鈴（2026-12-10 開發者試聽後只留鈴鐺）
     */
    playMew(zone) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const P = typeof window !== 'undefined' ? window.KekkaiPokeSfx : null;
      if (!P) return;
      P.play(ctx, this.sfxGain, zone || 'head');
    }

    /** 滑動撫摸墨丸：低沉的呼嚕（濾波噪音＋每秒約 24 下的起伏），startPurr／stopPurr 成對使用 */
    startPurr() {
      const ctx = this.ensureContext();
      if (!ctx || this._purr) return;
      const len = Math.floor(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;
      const amp = ctx.createGain();
      amp.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 23;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.5;
      lfo.connect(lfoGain).connect(amp.gain);
      const out = ctx.createGain();
      const now = ctx.currentTime;
      out.gain.setValueAtTime(0.0001, now);
      out.gain.exponentialRampToValueAtTime(0.5, now + 0.35);
      src.connect(lp).connect(amp).connect(out).connect(this.sfxGain);
      src.start(now);
      lfo.start(now);
      this._purr = { src, lfo, out };
    }

    stopPurr() {
      const p = this._purr;
      if (!p) return;
      this._purr = null;
      const ctx = this.ctx;
      if (!ctx) return;
      const now = ctx.currentTime;
      p.out.gain.cancelScheduledValues(now);
      p.out.gain.setValueAtTime(Math.max(0.0001, p.out.gain.value), now);
      p.out.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      p.src.stop(now + 0.32);
      p.lfo.stop(now + 0.32);
    }

    /** Low muted taiko thud */
    playError() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    /** Crystalline high bell ping */
    playHint() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const freqs = [1174.66, 1760.0]; // D6, A6
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        gain.gain.setValueAtTime(0.001, now + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.11, now + i * 0.06 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
        osc.connect(gain).connect(this.sfxGain);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.36);
      });
    }

    /**
     * Pentatonic Yo-scale talisman stamp chime (D5, E5, G5, A5, B5, D6, E6)
     */
    playTalismanChime(comboIdx = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51];
      const idx = Math.max(0, Math.min(scale.length - 1, comboIdx));
      const freq = scale[idx];

      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const hGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      hGain.gain.setValueAtTime(0.001, now);
      hGain.gain.linearRampToValueAtTime(0.032, now + 0.008);
      hGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.22);

      osc.connect(gain).connect(this.sfxGain);
      harm.connect(hGain).connect(this.sfxGain);
      osc.start(now);
      harm.start(now);
      osc.stop(now + 0.34);
      harm.stop(now + 0.24);
    }

    /**
     * Subtle resonant bell chord when all conditions are ready to cast
     */
    playSealReady() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 880.0].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.38);
        osc.connect(gain).connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }

    /**
     * Layered Kagura bell shimmer + Japanese Yo-scale pentatonic chime arpeggio
     * (D5, E5, G5, A5, B5, D6)
     */
    playVictory() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Kagura bell metallic shimmer (two shakes)
      [0, 0.16].forEach((offset) => {
        const t = now + offset;
        // High metallic harmonics
        [2489, 3136, 4186].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.055 / (idx + 1), t + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
          osc.connect(gain).connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + 0.44);
        });

        // Filtered noise burst for bell rattle
        const bufSize = Math.floor(ctx.sampleRate * 0.14);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(5200, t);
        filter.Q.setValueAtTime(4.0, t);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.08, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        noise.connect(filter).connect(nGain).connect(this.sfxGain);
        noise.start(t);
      });

      // 2. Yo-scale pentatonic chime arpeggio: D5, E5, G5, A5, B5, D6
      const notes = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];
      notes.forEach((freq, i) => {
        const t = now + 0.12 + i * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.connect(gain).connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.56);
      });
    }
  }

  root.KekkaiAudio = new KekkaiAudioEngine();

  // 切到別的分頁／App 退到背景：音樂停下，回來再接著播
  if (root.document && typeof root.document.addEventListener === 'function') {
    root.document.addEventListener('visibilitychange', () => {
      const eng = root.KekkaiAudio;
      if (root.document.hidden) {
        if (eng.fadeTimer) { clearInterval(eng.fadeTimer); eng.fadeTimer = null; }
        Object.values(eng.bgmPool).forEach((a) => { if (a && !a.paused) a.pause(); });
        if (eng.ctx && eng.ctx.state === 'running') eng.ctx.suspend().catch(() => {});
      } else if (!eng.muted) {
        if (eng.ctx && eng.ctx.state === 'suspended') eng.ctx.resume().catch(() => {});
        if (eng.bgmStarted) eng.startBgmIfNeeded();
      }
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
