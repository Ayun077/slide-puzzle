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
      warmUp();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // ---- 音效：木刻（2027-01-02 開發者選定）----
  // 撞擊模型：每一聲＝幾個各自衰減的共振＋碰到瞬間的摩擦，先算成波形再播
  function Bake(sr, dur, seed) {
    const n = Math.ceil(sr * dur), d = new Float32Array(n);
    let h = seed >>> 0;
    const rnd = () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const B = {
      d, rnd,
      // modes：[頻率, 餘音秒, 音量]；soft：接觸毫秒，越大越悶；bend：開頭音高往下掉多少（大型木頭才用）
      hit(t, modes, vol = 1, { soft = 0.2, grit = 0.4, p = 1, bend = 0 } = {}) {
        const s = Math.floor(t * sr);
        modes.forEach(([f0, dec, a]) => {
          [[1, 1], [1.0031, 0.4]].forEach(([dt, g]) => {
            const f = f0 * p * dt * (0.994 + rnd() * 0.012);
            if (f > sr * 0.45) return;
            const amp = a * g * vol / (1 + Math.pow(f * soft / 1000 * 1.6, 2)), k = 6.9 / dec, m = Math.min(n - s, Math.ceil(dec * 1.4 * sr));
            let ph = 0;
            for (let i = 0; i < m; i++) { const x = i / sr; ph += 2 * Math.PI * f * (1 + bend * Math.exp(-x * 45)) / sr; d[s + i] += Math.sin(ph) * Math.exp(-k * x) * Math.min(1, i / (sr * 0.0007)) * amp; }
          });
        });
        B.noise(t, 0.012 + soft * 0.02, { lo: 200, hi: Math.min(9000, 2600 / (soft + 0.12)), vol: grit * vol, att: 0.0004, curve: 3 });
      },
      // 帶狀噪音：lo～hi 之間，hi 可滑到 hi2；wob 讓強弱亂抖（紙、碎屑用）
      noise(t, len, { lo = 100, hi = 4000, hi2 = null, vol = 0.5, att = 0.002, curve = 2, wob = 0, wobHz = 60 } = {}) {
        const s = Math.floor(t * sr), m = Math.min(n - s, Math.floor(len * sr));
        let l1 = 0, l2 = 0, b1 = 0, b2 = 0, w = 1, wt = 1;
        const kl = 1 - Math.exp(-2 * Math.PI * lo / sr), gain = vol * 1.9, step = Math.max(1, Math.floor(sr / wobHz));
        for (let i = 0; i < m; i++) {
          const x = i / m, f = hi2 ? hi * Math.pow(hi2 / hi, x) : hi, kh = 1 - Math.exp(-2 * Math.PI * f / sr);
          const v = rnd() * 2 - 1;
          l1 += (v - l1) * kh; l2 += (l1 - l2) * kh; b1 += (l2 - b1) * kl; b2 += (b1 - b2) * kl;
          if (wob && i % step === 0) wt = 1 - wob + rnd() * wob * 1.6;
          w += (wt - w) * 0.01;
          d[s + i] += (l2 - b2) * Math.min(1, i / (att * sr)) * Math.pow(1 - x, curve) * gain * w;
        }
      },
      // 回音：size 大＝石造大廳，小＝房間
      room(size, wet) {
        const dry = d.slice(), out = new Float32Array(n);
        [0.0297, 0.0371, 0.0411, 0.0437].forEach((dl, j) => {
          const L = Math.floor(dl * size * sr), buf = new Float32Array(L), fb = 0.62 + size * 0.1; let lp = 0, p = 0;
          for (let i = 0; i < n; i++) { const o = buf[p]; lp += (o - lp) * 0.34; buf[p] = dry[i] + lp * fb; out[i] += o * (j % 2 ? -1 : 1); p = (p + 1) % L; }
        });
        [0.005, 0.0017].forEach(dl => { const L = Math.floor(dl * size * sr) || 1, buf = new Float32Array(L); let p = 0; for (let i = 0; i < n; i++) { const o = buf[p], v = out[i] + o * 0.7; buf[p] = v; out[i] = o - v * 0.7; p = (p + 1) % L; } });
        for (let i = 0; i < n; i++) d[i] += out[i] * wet * 0.3;
      },
      done(level) {
        let pk = 0, dc = 0, x1 = 0;
        for (let i = 0; i < n; i++) { const y = d[i] - x1 + 0.9985 * dc; x1 = d[i]; dc = y; d[i] = y; }   // 去掉聽不到的超低頻
        for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
        const tail = Math.floor(sr * 0.03);
        for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / pk * 1.5) / Math.tanh(1.5) * level * Math.min(1, (n - i) / tail);
        return d;
      }
    };
    return B;
  }
  const WOOD = [[310, 0.07, 1], [545, 0.05, 0.7], [930, 0.03, 0.4], [1610, 0.018, 0.2]];
  const TABLE = [[104, 0.16, 1], [187, 0.12, 0.8], [322, 0.08, 0.5], [590, 0.04, 0.25]];
  // 每一聲：[秒數, 做法, 最大音量]。開發者嫌過太大聲，整組是試聽時的四成左右
  const SOUNDS = {
    click: [0.2, (b) => b.hit(0.005, WOOD, 1, { soft: 0.2, grit: 0.3 }), 0.09],
    flip: [0.35, (b) => { b.noise(0.005, 0.13, { lo: 900, hi: 6000, hi2: 3000, vol: 0.5, att: 0.039, curve: 1.4, wob: 0.8, wobHz: 90 }); b.hit(0.14, WOOD, 0.45, { soft: 0.5, p: 0.8, grit: 0.5 }); }, 0.1],
    stamp: [0.5, (b) => b.hit(0.005, TABLE, 1, { soft: 0.5, grit: 0.6, bend: 0.3 }), 0.17],
    hit: [0.9, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.4, grit: 0.7, bend: 0.3 }); b.hit(0.24, WOOD, 0.55); b.hit(0.36, WOOD, 0.75, { p: 1.34 }); b.room(0.7, 0.35); }, 0.17],
    miss: [0.6, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.9, grit: 0.25, bend: 0.3 }); b.hit(0.007, WOOD, 0.6, { soft: 0.8, p: 0.8, grit: 0.1 }); }, 0.14],
  };
  const waves = {};
  const TAKES = 3; // 三個略有不同的錄音輪著用，連點不會像同一聲
  function waveOf(name, take) {
    const key = name + take;
    if (!waves[key]) {
      const [dur, make, peak] = SOUNDS[name];
      const b = Bake(ctx.sampleRate, dur, 7 + take * 31);
      make(b);
      const wave = b.done(peak);
      waves[key] = ctx.createBuffer(1, wave.length, ctx.sampleRate);
      waves[key].copyToChannel(wave, 0);
    }
    return waves[key];
  }
  // 玩家點了第一下之後，趁空檔一個一個先算好，免得猜中那一刻才算、手機頓一下
  function warmUp() {
    const todo = Object.keys(SOUNDS).flatMap((name) => Array.from({ length: TAKES }, (_, take) => [name, take]));
    const step = () => {
      if (!todo.length) return;
      waveOf(...todo.shift());
      setTimeout(step, 60);
    };
    setTimeout(step, 600);
  }
  function play(name) {
    const audio = ensureContext();
    if (!audio) return;
    const src = audio.createBufferSource();
    src.buffer = waveOf(name, Math.floor(Math.random() * TAKES));
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    src.connect(master);
    src.start();
  }
  const playClick = () => play("click");
  const playTag = playClick;
  const playCardFlip = () => play("flip");
  // 猜中：蓋章後兩聲往上的木頭；沒中：悶悶一聲；其他：只有蓋章
  const playStamp = (cat) => play(cat === "winner" || cat === "legend" ? "hit" : cat === "honorable" ? "miss" : "stamp");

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
