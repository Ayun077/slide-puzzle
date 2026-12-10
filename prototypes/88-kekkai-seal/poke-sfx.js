/**
 * 戳墨丸音效（2026-12-10 重寫）：不用外部音檔，逐點算出波形。
 * 舊版直接用振盪器（三角波、正弦波），聽起來太電子；這版改用「聲源＋共鳴」的做法：
 *   喵   ：聲帶脈衝（帶抖音與氣音）→ 嘴型共振峰從「m」張開到「ia」再收成「ow」
 *   呼嚕 ：每秒約 25 下的喉頭拍擊雜訊 → 胸腔低頻共鳴，分吐氣、吸氣兩段
 *   鈴鐺 ：項圈小鈴裡的鈴丸亂撞，每下是一組不成整數倍的金屬泛音
 *   木魚 ：木槌短促敲擊 → 空心木頭的幾個共振模態
 *   墨滴 ：小碰撞聲＋氣泡共振（音高往上滑的短正弦）
 * 每次播放都會隨機微調音高與節奏，最後加一點小房間殘響。
 * 純函式：瀏覽器裡由 audio.js 呼叫；Node 裡可 require 後輸出 WAV 試聽。
 */
(function (root) {
  'use strict';

  const ZONE_PITCH = { head: 1, belly: 0.86, tail: 1.16 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  /** 兩極點共振器（頻率可以每點變動） */
  function resonator() {
    let y1 = 0, y2 = 0;
    return function (x, freq, bw, sr) {
      const r = Math.exp(-Math.PI * bw / sr);
      const c = 2 * r * Math.cos(TAU * freq / sr);
      const y = (1 - r) * x + c * y1 - r * r * y2;
      y2 = y1; y1 = y;
      return y;
    };
  }
  function onePoleLP(cut, sr) {
    const a = Math.exp(-TAU * cut / sr);
    let y = 0;
    return (x) => (y = (1 - a) * x + a * y);
  }
  function onePoleHP(cut, sr) {
    const lp = onePoleLP(cut, sr);
    return (x) => x - lp(x);
  }
  /** 線性內插的包絡：pts = [[時間比例, 值], ...] */
  function curve(pts, u) {
    if (u <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (u <= pts[i][0]) {
        const [t0, v0] = pts[i - 1], [t1, v1] = pts[i];
        const k = (u - t0) / (t1 - t0);
        const s = k * k * (3 - 2 * k); // smoothstep，轉折不生硬
        return v0 + (v1 - v0) * s;
      }
    }
    return pts[pts.length - 1][1];
  }
  /** 小房間殘響：幾道回授梳狀濾波＋低通，讓聲音不像直接從喇叭冒出來 */
  function addRoom(x, sr, wet) {
    const tail = Math.floor(sr * 0.22);
    const out = new Float32Array(x.length + tail);
    out.set(x);
    const combs = [0.0237, 0.0311, 0.0373, 0.0419].map((d) => ({ d: Math.floor(d * sr), buf: null, lp: 0 }));
    combs.forEach((c) => { c.buf = new Float32Array(c.d); c.i = 0; });
    let acc = 0;
    for (let n = 0; n < out.length; n++) {
      const inp = n < x.length ? x[n] : 0;
      acc = 0;
      for (const c of combs) {
        const yd = c.buf[c.i];
        c.lp = 0.55 * yd + 0.45 * c.lp; // 高頻衰得快
        c.buf[c.i] = inp + c.lp * 0.62;
        c.i = (c.i + 1) % c.d;
        acc += yd;
      }
      out[n] += acc * 0.25 * wet;
    }
    return out;
  }
  function normalize(x, peak) {
    let m = 0;
    for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
    if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m;
    // 頭尾各 3ms 淡入淡出，避免爆音
    const f = Math.min(x.length >> 1, 150);
    for (let i = 0; i < f; i++) { const k = i / f; x[i] *= k; x[x.length - 1 - i] *= k; }
    return x;
  }

  // ---------------- 喵 ----------------
  function genMew(sr, zone) {
    const p = (ZONE_PITCH[zone] || 1) * rnd(0.95, 1.05);
    // 摸頭：一般「喵～」；戳肚子：不爽的低沉「喵嗚」；碰尾巴：短促上揚的「咪啪」
    const shape = {
      head:  { len: 0.42, f0: [[0, 520], [0.3, 760], [0.75, 690], [1, 560]], f1: [[0, 420], [0.28, 1050], [0.7, 950], [1, 620]], f2: [[0, 1500], [0.3, 2300], [0.75, 1900], [1, 1300]], trill: 0 },
      belly: { len: 0.56, f0: [[0, 430], [0.25, 560], [0.7, 520], [1, 390]], f1: [[0, 380], [0.3, 900], [0.75, 820], [1, 520]], f2: [[0, 1200], [0.3, 1900], [0.7, 1500], [1, 1000]], trill: 0.35 },
      tail:  { len: 0.24, f0: [[0, 600], [0.5, 760], [1, 820]], f1: [[0, 450], [0.5, 900], [1, 1000]], f2: [[0, 1700], [0.5, 2200], [1, 2500]], trill: 0.55 }
    }[zone] || null;
    const s = shape || { len: 0.42, f0: [[0, 520], [0.3, 760], [1, 560]], f1: [[0, 420], [0.3, 1050], [1, 620]], f2: [[0, 1500], [0.3, 2300], [1, 1300]], trill: 0 };
    const len = s.len * rnd(0.92, 1.08);
    const n = Math.floor(sr * len);
    const x = new Float32Array(n);
    const R1 = resonator(), R2 = resonator(), R3 = resonator();
    const hp = onePoleHP(180, sr);
    let ph = 0;
    const vibRate = rnd(5, 7), vibDepth = rnd(0.008, 0.016);
    let jitter = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, u = i / n;
      jitter = 0.995 * jitter + 0.005 * (Math.random() * 2 - 1);
      const f0 = curve(s.f0, u) * p * (1 + vibDepth * Math.sin(TAU * vibRate * t) + jitter * 0.04);
      ph += f0 / sr; if (ph >= 1) ph -= 1;
      // 聲帶脈衝：泛音 1/k^1.3 遞減，只疊到 5kHz 以下
      let g = 0;
      const kmax = Math.min(12, Math.floor(5000 / f0));
      for (let k = 1; k <= kmax; k++) g += Math.sin(TAU * k * ph) / Math.pow(k, 1.3);
      // 尾音漸漸變成氣音
      const breath = (Math.random() * 2 - 1) * (0.18 + 0.5 * Math.max(0, u - 0.7));
      // 「咪嚕」顫音：開頭一段每秒 28 下的開合
      const trem = s.trill > 0 && u < s.trill ? 0.55 + 0.45 * Math.sin(TAU * 28 * t) : 1;
      const amp = curve([[0, 0], [0.1, 0.75], [0.3, 1], [0.7, 0.85], [1, 0]], u) * trem;
      const src = (g * 0.6 + breath) * amp;
      const F1 = curve(s.f1, u) * p, F2 = curve(s.f2, u) * p;
      const y = R1(src, F1, 130, sr) * 1.0 + R2(src, F2, 200, sr) * 0.7 + R3(src, 3600 * p, 320, sr) * 0.28;
      x[i] = hp(y);
    }
    return normalize(addRoom(x, sr, 0.35), 1);
  }

  // ---------------- 呼嚕 ----------------
  function genPurr(sr, zone) {
    const p = ZONE_PITCH[zone] || 1;
    const rate = { head: 25, belly: 22, tail: 27 }[zone] || 25;
    // [起點, 長度, 音量, 共鳴倍率]：吐氣大聲、吸氣小聲而且稍微尖一點
    const phases = zone === 'tail'
      ? [[0, 0.36, 1, 1]]
      : zone === 'belly'
        ? [[0, 0.55, 1, 0.92], [0.6, 0.42, 0.55, 1.08]]
        : [[0, 0.42, 1, 1], [0.47, 0.32, 0.55, 1.12]];
    const total = phases.reduce((m, ph) => Math.max(m, ph[0] + ph[1]), 0);
    const n = Math.floor(sr * total);
    const x = new Float32Array(n);
    const R1 = resonator(), R2 = resonator(), R3 = resonator();
    const lp = onePoleLP(1400, sr);
    let next = 0, pulseT = 1e9, pulseAmp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const ph = phases.find((q) => t >= q[0] && t < q[0] + q[1]);
      if (ph && t >= next) {
        next = t + (1 / (rate * rnd(0.92, 1.08)));
        pulseT = 0;
        pulseAmp = ph[2] * rnd(0.7, 1);
      }
      let e = 0, res = 1;
      if (ph) {
        const u = (t - ph[0]) / ph[1];
        e = curve([[0, 0], [0.15, 1], [0.8, 0.9], [1, 0]], u);
        res = ph[3];
      }
      // 每下拍擊是 3~6ms 的短雜訊爆發
      const burst = pulseT < 0.012 ? Math.exp(-pulseT / 0.0035) * (Math.random() * 2 - 1) * pulseAmp : 0;
      pulseT += 1 / sr;
      const src = burst * e;
      const y = R1(src, 140 * p * res, 90, sr) * 1.2 + R2(src, 420 * p * res, 220, sr) * 0.9 + R3(src, 950 * p * res, 400, sr) * 0.35;
      x[i] = lp(y);
    }
    return normalize(addRoom(x, sr, 0.2), 1);
  }

  // ---------------- 項圈鈴 ----------------
  function genBell(sr, zone) {
    const p = (ZONE_PITCH[zone] || 1) * rnd(0.97, 1.03);
    const nHits = { head: 4, belly: 2, tail: 6 }[zone] || 4;
    const hits = [];
    let t = 0;
    for (let i = 0; i < nHits; i++) {
      hits.push({ t, a: Math.pow(0.68, i) * rnd(0.75, 1) });
      t += rnd(0.035, 0.075);
    }
    const ratios = [1, 1.47, 2.09, 2.56, 3.41];
    const amps = [1, 0.55, 0.45, 0.3, 0.2];
    const taus = [0.2, 0.13, 0.09, 0.06, 0.04];
    const base = 2600 * p;
    const len = t + 0.45;
    const n = Math.floor(sr * len);
    const x = new Float32Array(n);
    const hp = onePoleHP(1200, sr);
    hits.forEach((h) => {
      const s0 = Math.floor(h.t * sr);
      // 每下撞到的位置不同，各泛音強弱跟著變
      const mix = ratios.map((r, j) => ({ f: base * r * rnd(0.995, 1.005), a: amps[j] * rnd(0.4, 1) * h.a, tau: taus[j] * rnd(0.85, 1.15), d: 1 + rnd(0.002, 0.005) }));
      for (let i = s0; i < n; i++) {
        const tt = (i - s0) / sr;
        if (tt > 0.5) break;
        let v = 0;
        for (const m of mix) {
          const e = Math.exp(-tt / m.tau);
          // 兩個略為走音的分量互相拍頻，聽起來比較像金屬
          v += m.a * e * (Math.sin(TAU * m.f * tt) + 0.5 * Math.sin(TAU * m.f * m.d * tt));
        }
        // 撞擊瞬間的「喀」
        if (tt < 0.002) v += (Math.random() * 2 - 1) * h.a * 0.8 * (1 - tt / 0.002);
        x[i] += v;
      }
    });
    for (let i = 0; i < n; i++) x[i] = hp(x[i]);
    return normalize(addRoom(x, sr, 0.3), 1);
  }

  // ---------------- 木魚 ----------------
  function genMoku(sr, zone) {
    const p = (ZONE_PITCH[zone] || 1) * rnd(0.96, 1.04);
    const base = 540 * p;
    const modes = [
      { f: base, a: 1, tau: 0.075 },
      { f: base * 1.63, a: 0.32, tau: 0.04 },
      { f: base * 2.79, a: 0.26, tau: 0.022 },
      { f: base * 4.32, a: 0.14, tau: 0.012 },
      { f: 170 * p, a: 0.45, tau: 0.03 } // 整塊木頭的低沉「咚」
    ];
    const len = 0.28;
    const n = Math.floor(sr * len);
    const x = new Float32Array(n);
    const exLP = onePoleLP(3500, sr);
    const res = modes.map(() => resonator());
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      // 木槌：1.5ms 的低通雜訊脈衝
      const ex = t < 0.0015 ? exLP((Math.random() * 2 - 1) * (1 - t / 0.0015)) : exLP(0);
      const drop = 1 - 0.03 * Math.min(1, t / 0.02); // 敲下去音高微微往下
      let y = 0;
      modes.forEach((m, j) => {
        const bw = 1 / (Math.PI * m.tau);
        y += res[j](ex, m.f * drop, bw, sr) * m.a * 40;
      });
      x[i] = y;
    }
    return normalize(addRoom(x, sr, 0.3), 1);
  }

  // ---------------- 墨滴 ----------------
  function genInk(sr, zone) {
    const p = (ZONE_PITCH[zone] || 1) * rnd(0.93, 1.07);
    const bubbles = [{ t: 0.004, f: 1150 * p, rise: rnd(14, 20), tau: 0.016, a: 1 }];
    if (zone !== 'tail' || Math.random() < 0.5) bubbles.push({ t: rnd(0.055, 0.09), f: 1650 * p, rise: rnd(16, 24), tau: 0.01, a: 0.32 });
    const len = 0.2;
    const n = Math.floor(sr * len);
    const x = new Float32Array(n);
    const hp = onePoleHP(500, sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let v = 0;
      // 水滴碰到水面的一點點「嗒」
      if (t < 0.004) v += (Math.random() * 2 - 1) * 0.25 * (1 - t / 0.004);
      for (const b of bubbles) {
        const tt = t - b.t;
        if (tt < 0) continue;
        // 氣泡共振：音高隨氣泡上浮往上滑，衰得很快
        const ph = TAU * b.f * (tt + 0.5 * b.rise * tt * tt);
        const e = Math.min(1, tt / 0.0015) * Math.exp(-tt / b.tau);
        v += b.a * e * Math.sin(ph);
      }
      x[i] = hp(v);
    }
    return normalize(addRoom(x, sr, 0.4), 1);
  }

  const GENS = { mew: genMew, purr: genPurr, bell: genBell, moku: genMoku, ink: genInk };
  // 播放音量（各音色正規化到峰值 1 之後再乘），已大致對齊舊版響度
  const LEVEL = { mew: 0.16, purr: 0.34, bell: 0.15, moku: 0.28, ink: 0.22 };

  const api = {
    ids: Object.keys(GENS),
    level: LEVEL,
    /** 產生一段音效（Float32Array，峰值 1） */
    generate(id, sr, zone) {
      const fn = GENS[id] || GENS.mew;
      return fn(sr, zone || 'head');
    },
    /** 預先算好下一次要播的波形：手機上現算一次要幾十毫秒，戳下去會慢半拍 */
    cache: {},
    warm(sr, id) {
      ['head', 'belly', 'tail'].forEach((z, i) => {
        const key = `${id}|${z}|${sr}`;
        if (!api.cache[key]) setTimeout(() => { if (!api.cache[key]) api.cache[key] = api.generate(id, sr, z); }, 40 * (i + 1));
      });
    },
    /** 在 Web Audio 上播放 */
    play(ctx, out, id, zone) {
      const st = GENS[id] ? id : 'mew';
      const z = zone || 'head';
      const sr = ctx.sampleRate;
      const key = `${st}|${z}|${sr}`;
      const data = api.cache[key] || api.generate(st, sr, z);
      api.cache[key] = null;
      // 播完再算下一個（每次都有一點不同）
      setTimeout(() => { api.cache[key] = api.generate(st, sr, z); }, 60);
      const buf = ctx.createBuffer(1, data.length, sr);
      buf.getChannelData(0).set(data);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = LEVEL[st];
      src.connect(g).connect(out);
      src.start();
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KekkaiPokeSfx = api;
})(typeof window !== 'undefined' ? window : globalThis);
