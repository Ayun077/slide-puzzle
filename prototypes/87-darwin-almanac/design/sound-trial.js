// 音效三套試聽：由 sound-compare.html 塞進遊戲裡，換掉 SoundFX 的四種聲音。遊戲本身沒改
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
    // 木頭裂開與碎屑：一串越來越稀的小碎聲
    splinter(t, len, count, vol) {
      for (let i = 0; i < count; i++) {
        const u = Math.pow(rnd(), 2.1), f = 600 + rnd() * 2600, a = vol * (1 - u * 0.8) * (0.3 + rnd() * 0.7);
        B.hit(t + u * len, [[f, 0.018 + rnd() * 0.03, 1], [f * 1.73, 0.014, 0.6], [f * 0.52, 0.03, 0.5]], a, { soft: 0.05, grit: 0.7 });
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

(() => {
  const WOOD = [[310, 0.07, 1], [545, 0.05, 0.7], [930, 0.03, 0.4], [1610, 0.018, 0.2]];
  const TABLE = [[104, 0.16, 1], [187, 0.12, 0.8], [322, 0.08, 0.5], [590, 0.04, 0.25]];
  const KEY = [[1260, 0.035, 0.7], [2140, 0.028, 1], [3480, 0.02, 0.5], [420, 0.03, 0.6]];
  const BELL = [[2090, 0.9, 1], [4230, 0.5, 0.45], [5710, 0.3, 0.25], [1046, 0.5, 0.15]];
  const sheet = (b, t, len, v, hi = 6000) => b.noise(t, len, { lo: 900, hi, hi2: hi * 0.5, vol: v, att: len * 0.3, curve: 1.4, wob: 0.8, wobHz: 90 });
  // 每一聲：[秒數, 做法, 最大音量]
  const SETS = {
    1: { // 木刻：木塊、木桌、厚紙牌
      click: [0.2, (b) => b.hit(0.005, WOOD, 1, { soft: 0.2, grit: 0.3 }), 0.22],
      flip: [0.35, (b) => { sheet(b, 0.005, 0.13, 0.5); b.hit(0.14, WOOD, 0.45, { soft: 0.5, p: 0.8, grit: 0.5 }); }, 0.24],
      stamp: [0.5, (b) => b.hit(0.005, TABLE, 1, { soft: 0.5, grit: 0.6, bend: 0.3 }), 0.5],
      hit: [0.9, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.4, grit: 0.7, bend: 0.3 }); b.hit(0.24, WOOD, 0.55, { p: 1 }); b.hit(0.36, WOOD, 0.75, { p: 1.34 }); b.room(0.7, 0.35); }, 0.5],
      miss: [0.6, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.9, grit: 0.25, bend: 0.3 }); b.hit(0.007, WOOD, 0.6, { soft: 0.8, p: 0.8, grit: 0.1 }); }, 0.36],
    },
    2: { // 紙本：翻紙、橡皮章，最安靜
      click: [0.14, (b) => { sheet(b, 0.004, 0.035, 0.7, 4200); b.hit(0.004, WOOD, 0.3, { soft: 0.9, p: 0.7 }); }, 0.17],
      flip: [0.4, (b) => { sheet(b, 0.005, 0.2, 0.7, 7000); sheet(b, 0.19, 0.06, 0.5, 3200); }, 0.24],
      stamp: [0.4, (b) => { b.hit(0.005, TABLE, 1, { soft: 1.1, grit: 0.9, p: 1.15 }); sheet(b, 0.14, 0.05, 0.25, 3000); }, 0.4],
      hit: [0.9, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.9, grit: 0.9, p: 1.15 }); sheet(b, 0.24, 0.34, 0.75, 7500); b.hit(0.56, WOOD, 0.3, { soft: 0.5 }); }, 0.42],
      miss: [0.5, (b) => { sheet(b, 0.005, 0.2, 0.55, 2200); b.hit(0.2, TABLE, 0.5, { soft: 1.6, p: 0.9 }); }, 0.28],
    },
    3: { // 報社打字機：鉛字鍵、換行鈴
      click: [0.16, (b) => b.hit(0.005, KEY, 1, { soft: 0.06, grit: 0.5 }), 0.18],
      flip: [0.4, (b) => { for (let i = 0; i < 5; i++) b.hit(0.005 + i * 0.03, KEY, 0.35 + i * 0.05, { soft: 0.1, p: 0.8, grit: 0.3 }); sheet(b, 0.02, 0.19, 0.35); }, 0.22],
      stamp: [0.4, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.4, p: 1.2, grit: 0.6 }); b.hit(0.007, KEY, 0.5, { soft: 0.08 }); }, 0.42],
      hit: [1.5, (b) => { b.hit(0.005, TABLE, 1, { soft: 0.4, p: 1.2, grit: 0.6 }); b.hit(0.007, KEY, 0.5, { soft: 0.08 }); b.hit(0.2, BELL, 0.5, { soft: 0.03, grit: 0.05 }); }, 0.42],
      miss: [0.5, (b) => { b.hit(0.005, KEY, 0.5, { soft: 0.4, p: 0.55 }); b.hit(0.09, TABLE, 0.9, { soft: 1.1, p: 1.1, grit: 0.3 }); }, 0.3],
    },
  };
  window.SoundTrial = { SETS, bake(set, name, sr, seed = 7) { const [dur, make, level] = SETS[set][name]; const b = Bake(sr, dur, seed); make(b); return b.done(level); } };

  const set = document.documentElement.dataset.sound;
  if (typeof SoundFX === "undefined" || !SETS[set]) return;
  let ctx;
  const cache = {};
  const play = (name) => {
    const level = SoundFX.getVolume();
    if (level <= 0) return;
    ctx ||= new AudioContext();
    ctx.resume();
    const take = Math.floor(Math.random() * 3); // 三個略有不同的錄音輪著用，連點不會像同一聲
    const key = name + take;
    if (!cache[key]) {
      const wave = SoundTrial.bake(set, name, ctx.sampleRate, 7 + take * 31);
      cache[key] = ctx.createBuffer(1, wave.length, ctx.sampleRate);
      cache[key].copyToChannel(wave, 0);
    }
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = cache[key];
    src.playbackRate.value = 0.97 + Math.random() * 0.06;
    gain.gain.value = level;
    src.connect(gain).connect(ctx.destination);
    src.start();
  };
  SoundFX.playClick = SoundFX.playTag = () => play("click");
  SoundFX.playCardFlip = () => play("flip");
  SoundFX.playStamp = (cat) => play(cat === "winner" || cat === "legend" ? "hit" : cat === "honorable" ? "miss" : "stamp");
})();
