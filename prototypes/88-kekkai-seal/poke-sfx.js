/**
 * 戳墨丸音效：墨丸項圈上的小鈴（不用外部音檔，逐點算出波形）。
 * 2026-12-10 試過喵、呼嚕、鈴鐺、木魚、墨滴五種逐點合成，開發者試聽後只留鈴鐺。
 * 鈴丸在鈴裡亂撞，每下是一組不成整數倍的金屬泛音；摸頭、戳肚子、碰尾巴響的下數不同，
 * 每次播放隨機微調音高與節奏，最後加一點小房間殘響。
 * 純函式：瀏覽器裡由 audio.js 呼叫；Node 裡可 require 後輸出 WAV 試聽。
 */
(function (root) {
  'use strict';

  const ZONE_PITCH = { head: 1, belly: 0.86, tail: 1.16 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  function onePoleLP(cut, sr) {
    const a = Math.exp(-TAU * cut / sr);
    let y = 0;
    return (x) => (y = (1 - a) * x + a * y);
  }
  function onePoleHP(cut, sr) {
    const lp = onePoleLP(cut, sr);
    return (x) => x - lp(x);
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
  // 木魚好認的是「空腔」：布槌軟軟碰上去、音高一開始往下掉一點、帶一點氣聲，木殼的脆響一下就沒了。
  // 第一批（1~4 號：乾淨的泛音疊起來）開發者試聽後說不像，改成這一版；design/mokugyo-sfx.html 可以試聽
  // f 空腔音高、q 餘音秒數、drop 音高下掉的比例、air 氣聲、shell 木殼脆響、soft 槌頭接觸秒數
  const KNOCK_KINDS = [
    { no: 5, name: '寺裡的大木魚', f: 185, q: 0.075, drop: 0.16, air: 0.5, shell: 0.16, soft: 0.005, wet: 0.35 },
    { no: 6, name: '桌上的木魚', f: 285, q: 0.055, drop: 0.14, air: 0.45, shell: 0.22, soft: 0.0035, wet: 0.22 },
    { no: 7, name: '掌心小木魚', f: 470, q: 0.036, drop: 0.1, air: 0.35, shell: 0.25, soft: 0.0022, wet: 0.18 },
    { no: 8, name: '布槌悶敲', f: 235, q: 0.042, drop: 0.2, air: 0.7, shell: 0.05, soft: 0.007, wet: 0.15 },
    { no: 9, name: '硬槌脆敲', f: 330, q: 0.045, drop: 0.12, air: 0.3, shell: 0.6, soft: 0.0016, wet: 0.2 },
    { no: 10, name: '裂了縫的老木魚', f: 250, q: 0.05, drop: 0.12, air: 1.1, shell: 0.35, soft: 0.003, wet: 0.25 }
  ];
  const KNOCK_PICK = 2; // 用第幾種（從 0 算）；開發者選 7 號
  /** 雜訊推一個共鳴腔，得到有音高感的氣聲／木殼聲 */
  function ringNoise(n, sr, f, tau, len) {
    const d = Math.exp(-1 / (tau * sr));
    const b1 = 2 * d * Math.cos(TAU * f / sr);
    const b2 = -d * d;
    const out = new Float32Array(n);
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < n; i++) {
      const y = (Math.random() * 2 - 1) * Math.exp(-i / (len * sr)) + b1 * y1 + b2 * y2;
      y2 = y1;
      y1 = y;
      out[i] = y;
    }
    return normalize(out, 1);
  }
  function genKnock(sr, kind) {
    const k = KNOCK_KINDS[kind === undefined ? KNOCK_PICK : kind];
    const n = Math.floor(sr * 0.34);
    const f = k.f * rnd(0.97, 1.03);
    const x = new Float32Array(n);
    const air = ringNoise(n, sr, f * 1.08, 0.006, 0.02); // 共鳴很寬，聽起來是「噗」不是音
    const shells = [2.76, 4.35, 6.2].map((r, j) => ringNoise(n, sr, Math.min(f * r * rnd(0.97, 1.03), sr * 0.4), 0.007 / (j + 1), 0.0015));
    const lp = onePoleLP(Math.min(9000, 14 / k.soft), sr); // 槌頭越軟，高音越少
    let ph = 0;
    let ph2 = 1.1;
    for (let i = 0; i < n; i++) {
      const s = i / sr;
      const now = f * (1 + k.drop * Math.exp(-s / 0.011));
      ph += TAU * now / sr;
      ph2 += TAU * now * 1.47 / sr;
      const rise = s < k.soft ? 0.5 - 0.5 * Math.cos(Math.PI * s / k.soft) : 1;
      // 先快後慢的衰減，才有「叩」而不是「嘟」
      const env = rise * (0.65 * Math.exp(-s / (k.q * 0.38)) + 0.35 * Math.exp(-s / k.q));
      const cavity = Math.sin(ph) + 0.22 * Math.sin(ph2) * Math.exp(-s / 0.012);
      const shell = shells[0][i] + 0.6 * shells[1][i] + 0.35 * shells[2][i];
      x[i] = lp(Math.tanh(1.5 * (cavity * env + k.air * 0.55 * rise * air[i] + k.shell * shell)));
    }
    return normalize(addRoom(x, sr, k.wet), 1);
  }

  // 播放音量（正規化到峰值 1 之後再乘）
  const LEVEL = 0.15;
  const KNOCK_LEVEL = 0.34;

  const api = {
    level: LEVEL,
    /** 產生一段音效（Float32Array，峰值 1） */
    knockKinds: KNOCK_KINDS,
    knockPick: KNOCK_PICK,
    knockLevel: KNOCK_LEVEL,
    generateKnock: genKnock,
    generate(sr, zone) {
      if (zone === 'knock') return genKnock(sr);
      return genBell(sr, zone || 'head');
    },
    /** 預先算好下一次要播的波形：手機上現算一次要幾十毫秒，戳下去會慢半拍 */
    cache: {},
    warm(sr) {
      ['head', 'belly', 'tail', 'knock'].forEach((z, i) => {
        const key = `${z}|${sr}`;
        if (!api.cache[key]) setTimeout(() => { if (!api.cache[key]) api.cache[key] = api.generate(sr, z); }, 40 * (i + 1));
      });
    },
    /** 在 Web Audio 上播放 */
    play(ctx, out, zone, vol = 1) {
      const z = zone || 'head';
      const sr = ctx.sampleRate;
      const key = `${z}|${sr}`;
      const data = api.cache[key] || api.generate(sr, z);
      api.cache[key] = null;
      // 播完再算下一個（每次都有一點不同）
      setTimeout(() => { api.cache[key] = api.generate(sr, z); }, 60);
      const buf = ctx.createBuffer(1, data.length, sr);
      buf.getChannelData(0).set(data);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = (z === 'knock' ? KNOCK_LEVEL : LEVEL) * vol;
      src.connect(g).connect(out);
      src.start();
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KekkaiPokeSfx = api;
})(typeof window !== 'undefined' ? window : globalThis);
