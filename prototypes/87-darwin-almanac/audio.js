/**
 * 達爾文檔案館 - 程式化音效與場景背景音樂模組 (Web Audio API + HTML5 Audio)
 */
const SoundFX = (() => {
  const BGM_MAP = {
    home: "./assets/audio/bgm_01.mp3?v=3",   // 介紹頁 / 主頁抽塔羅 / 3×4 牌冊
    play: "./assets/audio/bgm_02.mp3?v=2",   // 事件決策中
    ending: "./assets/audio/bgm_03.mp3?v=2", // 結案證書與歷史檔案揭曉
  };
  const BGM_VOLUME = 0.36;

  let ctx = null;
  let master = null; // 全部音效先過這顆總音量
  const VOLUME_KEY = "darwin_almanac_v1_volume";
  let level = (() => {
    const v = parseFloat(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8;
  })();
  let muted = level <= 0;

  const bgmPool = {};
  const fadeTimers = {};
  let currentScene = "home";
  let audioUnlocked = false;
  let unlockBound = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = level;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // 同一個音效（50ms 內連發的幾個音）共用一個隨機音高偏移（約 ±10%），連續翻牌不會像同一顆錄音
  let jitter = { at: -1, cents: 0 };
  function sfxDetune() {
    const t = performance.now();
    if (t - jitter.at > 50) jitter = { at: t, cents: (Math.random() * 2 - 1) * 160 };
    return jitter.cents;
  }

  function playTone(freq, duration, type = "triangle", gainPeak = 0.08, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(sfxDetune(), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(master);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(520, 0.055, "triangle", 0.06);
  }

  function playTag() {
    playTone(587.33, 0.09, "sine", 0.06, 0);
    playTone(880, 0.14, "sine", 0.06, 0.07);
  }

  function playStamp(category) {
    // 蓋章低音悶響
    playTone(110, 0.14, "sawtooth", 0.09, 0);

    if (category === "winner") {
      playTone(392, 0.12, "square", 0.05, 0.08);
      playTone(311.13, 0.24, "sawtooth", 0.06, 0.18);
    } else if (category === "honorable") {
      playTone(440, 0.11, "triangle", 0.07, 0.08);
      playTone(554.37, 0.22, "triangle", 0.07, 0.18);
    } else if (category === "legend") {
      playTone(493.88, 0.12, "sine", 0.07, 0.08);
      playTone(659.25, 0.22, "sine", 0.07, 0.18);
    } else {
      playTone(523.25, 0.1, "sine", 0.06, 0.08);
      playTone(659.25, 0.18, "sine", 0.06, 0.16);
    }
  }

  function playCardFlip() {
    const audio = ensureContext();
    if (!audio) return;
    // 輕柔紙牌摩擦雜訊 + 豎琴撥弦
    const dur = 0.08;
    const buf = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const noise = audio.createBufferSource();
    noise.buffer = buf;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    const g = audio.createGain();
    g.gain.value = 0.06;
    noise.connect(filter);
    filter.connect(g);
    g.connect(master);
    noise.start();

    playTone(523.25, 0.14, "sine", 0.04, 0.03);
    playTone(659.25, 0.16, "sine", 0.04, 0.09);
    playTone(783.99, 0.2, "sine", 0.04, 0.15);
  }

  function ensureSceneTrack(sceneKey) {
    if (!bgmPool[sceneKey]) {
      const audio = new Audio(BGM_MAP[sceneKey]);
      audio.preload = "auto";
      audio.loop = true;
      audio.volume = 0;
      bgmPool[sceneKey] = audio;
    }
    return bgmPool[sceneKey];
  }

  function fadeTrack(key, targetVol, durationMs = 750, pauseOnZero = false) {
    const audio = bgmPool[key];
    if (!audio) return;
    if (fadeTimers[key]) {
      clearInterval(fadeTimers[key]);
      delete fadeTimers[key];
    }

    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    const startVol = audio.volume;
    const stepMs = 30;
    const steps = Math.max(1, Math.round(durationMs / stepMs));
    let currentStep = 0;

    fadeTimers[key] = setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * ratio));
      if (ratio >= 1) {
        clearInterval(fadeTimers[key]);
        delete fadeTimers[key];
        if (pauseOnZero && clampedTarget <= 0) {
          audio.pause();
        }
      }
    }, stepMs);
  }

  function playSceneTrack(sceneKey, resetTime = false, onSuccess) {
    if (muted) return;
    const audio = ensureSceneTrack(sceneKey);
    if (resetTime) {
      try {
        audio.currentTime = 0;
      } catch {
        // 忽略尚未載入 metadata 時的 currentTime 設定
      }
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          audioUnlocked = true;
          fadeTrack(sceneKey, BGM_VOLUME * level, 750, false);
          if (onSuccess) onSuccess();
        })
        .catch(() => {});
    } else {
      audioUnlocked = true;
      fadeTrack(sceneKey, BGM_VOLUME * level, 750, false);
      if (onSuccess) onSuccess();
    }
  }

  function setBGMScene(sceneKey) {
    const nextKey = BGM_MAP[sceneKey] ? sceneKey : "home";
    if (nextKey === currentScene) {
      if (!muted && audioUnlocked) {
        const currentAudio = ensureSceneTrack(currentScene);
        if (currentAudio.paused) {
          playSceneTrack(currentScene, false);
        }
      }
      return;
    }

    const prevScene = currentScene;
    currentScene = nextKey;

    if (bgmPool[prevScene]) {
      fadeTrack(prevScene, 0, 550, true);
    }
    if (!muted && audioUnlocked) {
      playSceneTrack(currentScene, currentScene !== "home");
    }
  }

  function startBGM(onSuccess) {
    if (muted) return;
    playSceneTrack(currentScene, false, onSuccess);
  }

  function initBGM() {
    if (unlockBound) return;
    unlockBound = true;

    const cleanup = () => {
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
    };

    function onFirstGesture(e) {
      if (muted) return;
      if (e && e.target && typeof e.target.closest === "function" && e.target.closest("#muteBtn")) {
        return;
      }
      startBGM(cleanup);
    }

    document.addEventListener("pointerdown", onFirstGesture);
    document.addEventListener("keydown", onFirstGesture);
    // 音樂檔比整個畫面還大，等畫面載完才開始抓；玩家先點了就當下開始
    const auto = () => { if (!audioUnlocked) startBGM(cleanup); };
    if (document.readyState === "complete") auto();
    else window.addEventListener("load", auto, { once: true });
  }

  function toggleMute() {
    muted = !muted;
    if (muted) {
      Object.keys(fadeTimers).forEach((k) => {
        clearInterval(fadeTimers[k]);
        delete fadeTimers[k];
      });
      Object.values(bgmPool).forEach((audio) => {
        audio.pause();
      });
    } else {
      startBGM();
    }
    return muted;
  }

  // 音量 0～1；拉到 0 等於靜音，從 0 拉上來會自動恢復
  function setVolume(v) {
    level = Math.max(0, Math.min(1, v));
    try { localStorage.setItem(VOLUME_KEY, String(level)); } catch {}
    if (master) master.gain.value = level;
    if (level <= 0 && !muted) toggleMute();
    else if (level > 0 && muted) toggleMute();
    else if (!muted) {
      const a = bgmPool[currentScene];
      if (a && !fadeTimers[currentScene]) a.volume = BGM_VOLUME * level;
    }
    return level;
  }

  function getVolume() {
    return level;
  }

  function isMuted() {
    return muted;
  }

  // 切到別的分頁／App 退到背景：音樂停下，回來再接著播
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      Object.keys(fadeTimers).forEach((k) => { clearInterval(fadeTimers[k]); delete fadeTimers[k]; });
      Object.values(bgmPool).forEach((a) => a.pause());
      if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    } else {
      if (ctx && ctx.state === "suspended" && !muted) ctx.resume().catch(() => {});
      if (!muted && audioUnlocked) playSceneTrack(currentScene, false);
    }
  });

  return {
    playClick,
    playTag,
    playStamp,
    playCardFlip,
    initBGM,
    startBGM,
    setBGMScene,
    toggleMute,
    isMuted,
    setVolume,
    getVolume,
  };
})();
