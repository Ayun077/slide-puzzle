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

  // ---------- 戳墨丸音效方案（全部即時合成，不用外部音檔） ----------
  const ZONE_PITCH = { head: 1, belly: 0.86, tail: 1.18 };
  function env(ctx, out, t, peak, attack, len) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    g.connect(out);
    return g;
  }
  function noiseBuf(ctx, sec) {
    const n = Math.max(1, Math.floor(ctx.sampleRate * sec));
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  const POKE_SFX = {
    // A 短喵：三角波往上滑再落下
    mew(ctx, out, zone) {
      const t = ctx.currentTime;
      const base = 760 * (ZONE_PITCH[zone] || 1);
      const len = zone === 'tail' ? 0.12 : 0.17;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(base * 0.82, t);
      o.frequency.exponentialRampToValueAtTime(base * 1.25, t + len * 0.35);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + len);
      o.connect(env(ctx, out, t, 0.07, 0.02, len));
      o.start(t); o.stop(t + len + 0.02);
    },
    // B 呼嚕：低頻鋸齒波加每秒 26 下的顫動，像喉嚨在滾
    purr(ctx, out, zone) {
      const t = ctx.currentTime;
      const len = zone === 'tail' ? 0.28 : 0.42;
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(58 * (ZONE_PITCH[zone] || 1), t);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 420;
      const trem = ctx.createGain();
      trem.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 26;
      const lfoAmt = ctx.createGain();
      lfoAmt.gain.value = 0.5;
      lfo.connect(lfoAmt).connect(trem.gain);
      o.connect(lp).connect(trem).connect(env(ctx, out, t, 0.22, 0.05, len));
      o.start(t); lfo.start(t);
      o.stop(t + len + 0.02); lfo.stop(t + len + 0.02);
    },
    // C 項圈鈴：墨丸脖子上的小鈴鐺，兩個高泛音、叮鈴兩下
    bell(ctx, out, zone) {
      const t0 = ctx.currentTime;
      const base = 2350 * (ZONE_PITCH[zone] || 1);
      const hits = zone === 'tail' ? [0, 0.06, 0.12] : [0, 0.075];
      hits.forEach((dt, i) => {
        const t = t0 + dt;
        [1, 1.51, 2.37].forEach((m, j) => {
          const o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(base * m * (i % 2 ? 1.03 : 1), t);
          o.connect(env(ctx, out, t, [0.05, 0.025, 0.012][j], 0.003, 0.32 - j * 0.07));
          o.start(t); o.stop(t + 0.34);
        });
      });
    },
    // D 木魚：短促的木頭聲，正弦掉音高＋一點帶通雜訊當敲擊感
    moku(ctx, out, zone) {
      const t = ctx.currentTime;
      const base = 620 * (ZONE_PITCH[zone] || 1);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 0.78, t + 0.09);
      o.connect(env(ctx, out, t, 0.28, 0.002, 0.13));
      o.start(t); o.stop(t + 0.15);
      const n = ctx.createBufferSource();
      n.buffer = noiseBuf(ctx, 0.03);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = base * 2.2; bp.Q.value = 6;
      n.connect(bp).connect(env(ctx, out, t, 0.18, 0.001, 0.03));
      n.start(t);
    },
    // E 墨滴：水滴「啵」一聲往上彈，配戳擊的墨暈
    ink(ctx, out, zone) {
      const t = ctx.currentTime;
      const base = 380 * (ZONE_PITCH[zone] || 1);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * 3.1, t + 0.07);
      o.connect(env(ctx, out, t, 0.16, 0.004, 0.1));
      o.start(t); o.stop(t + 0.12);
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(base * 2.6, t + 0.05);
      o2.frequency.exponentialRampToValueAtTime(base * 3.6, t + 0.11);
      o2.connect(env(ctx, out, t + 0.05, 0.05, 0.004, 0.09));
      o2.start(t + 0.05); o2.stop(t + 0.15);
    }
  };
  const AUDIO_PREF_KEY = 'kekkai_seal_audio_v1';

  class KekkaiAudioEngine {
    constructor() {
      this.ctx = null;
      this.sfxGain = null;
      this.muted = false;
      this.bgmVolume = 0.72;
      this.sfxVolume = 0.85;
      this.pokeSfx = 'mew';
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
        if (typeof p.pokeSfx === 'string') this.pokeSfx = p.pokeSfx;
      } catch {}
    }

    savePrefs() {
      try {
        if (root.localStorage) {
          root.localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify({
            muted: this.muted,
            bgmVolume: this.bgmVolume,
            sfxVolume: this.sfxVolume,
            pokeSfx: this.pokeSfx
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
     * 戳墨丸的音效：五套方案，玩家在 sfx-lab.html 試聽挑選（存在音效設定裡）。
     * mew 短喵／purr 呼嚕／bell 項圈鈴／moku 木魚／ink 墨滴
     */
    playMew(zone, style) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const st = style || this.pokeSfx || 'mew';
      const fn = POKE_SFX[st] || POKE_SFX.mew;
      fn(ctx, this.sfxGain, zone || 'head');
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

  KekkaiAudioEngine.POKE_SFX_IDS = Object.keys(POKE_SFX);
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
