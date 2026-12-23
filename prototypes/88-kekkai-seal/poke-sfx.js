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
  // 短促的敲擊去推幾個共鳴腔（木頭的泛音不成整數倍、衰得很快）；design/mokugyo-sfx.html 可以試聽四種
  const KNOCK_KINDS = [
    { name: '小木魚', f: 620, r: [1, 1.52, 2.44, 3.9], a: [1, 0.42, 0.2, 0.1], q: [0.05, 0.028, 0.014, 0.007], hit: 0.0016, noise: 0.25, wet: 0.2 },
    { name: '大木魚', f: 300, r: [1, 1.62, 2.71, 4.3], a: [1, 0.5, 0.22, 0.1], q: [0.085, 0.045, 0.02, 0.009], hit: 0.0026, noise: 0.2, wet: 0.28 },
    { name: '悶木頭', f: 205, r: [1, 1.83, 2.9], a: [1, 0.35, 0.12], q: [0.045, 0.022, 0.01], hit: 0.0042, noise: 0.35, wet: 0.12 },
    { name: '爪子抓木魚', f: 430, r: [1, 1.57, 2.6, 4.1], a: [1, 0.45, 0.25, 0.14], q: [0.06, 0.03, 0.014, 0.007], hit: 0.0018, noise: 0.3, wet: 0.2, claw: 0.32 }
  ];
  const KNOCK_PICK = 1; // 用第幾種（從 0 算）
  function genKnock(sr, kind) {
    const k = KNOCK_KINDS[kind === undefined ? KNOCK_PICK : kind];
    const lead = k.claw ? 0.05 : 0; // 爪子先刮一下才敲到
    const n = Math.floor(sr * (lead + 0.32));
    const s0 = Math.floor(sr * lead);
    const hitN = Math.max(2, Math.floor(sr * k.hit * rnd(0.9, 1.15)));
    const lp = onePoleLP(k.f * 7, sr);
    const ex = new Float32Array(n);
    for (let i = 0; i < hitN * 3 && s0 + i < n; i++) {
      const push = i < hitN ? Math.sin(Math.PI * i / hitN) : 0;
      ex[s0 + i] = lp(push + (Math.random() * 2 - 1) * k.noise * Math.exp(-i / hitN));
    }
    const pitch = rnd(0.965, 1.035);
    const x = new Float32Array(n);
    k.r.forEach((r, j) => {
      const w = TAU * k.f * r * pitch * rnd(0.994, 1.006) / sr;
      const d = Math.exp(-1 / (k.q[j] * rnd(0.9, 1.1) * sr));
      const b1 = 2 * d * Math.cos(w);
      const b2 = -d * d;
      const g = k.a[j] * rnd(0.8, 1.1) * Math.sin(w);
      let y1 = 0;
      let y2 = 0;
      for (let i = s0; i < n; i++) {
        const y = g * ex[i] + b1 * y1 + b2 * y2;
        y2 = y1;
        y1 = y;
        x[i] += y;
      }
    });
    normalize(x, 1);
    if (k.claw) {
      const hp = onePoleHP(1500, sr);
      const lp2 = onePoleLP(4200, sr);
      const len = Math.floor(sr * 0.085);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const teeth = 0.45 + 0.55 * Math.abs(Math.sin(t * Math.PI * 9)); // 爪尖一格一格卡過木紋
        x[i] += lp2(hp(Math.random() * 2 - 1)) * k.claw * Math.sin(Math.PI * t) * teeth;
      }
    }
    return normalize(addRoom(x, sr, k.wet), 1);
  }

  // 播放音量（正規化到峰值 1 之後再乘）
  const LEVEL = 0.15;
  const KNOCK_LEVEL = 0.34;

  const api = {
    level: LEVEL,
    /** 產生一段音效（Float32Array，峰值 1） */
    knockKinds: KNOCK_KINDS.map((k) => k.name),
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
