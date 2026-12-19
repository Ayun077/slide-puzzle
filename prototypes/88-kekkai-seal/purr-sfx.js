/**
 * 墨丸的呼嚕聲：一下一下的小震動（每秒二十幾下），跟著吸氣、吐氣起伏，逐點合成成可無縫循環的一段。
 * 舊版是低頻雜音加快速抖動，聽起來像引擎（2026-12-20 換掉）。
 */
(function (root) {
  'use strict';

  // beat：吸氣／吐氣每秒幾下；res：[頻率, 音量, 餘音秒數]
  const KINDS = {
    kitten: { beat: [27, 23], res: [[235, 1, 0.011], [470, 0.55, 0.008], [810, 0.22, 0.005]], air: 0.05 },
    soft: { beat: [22, 19], res: [[185, 1, 0.016], [370, 0.4, 0.011], [560, 0.12, 0.007]], air: 0.09 },
    bell: { beat: [27, 23], res: [[235, 1, 0.011], [470, 0.55, 0.008], [810, 0.22, 0.005]], air: 0.05, bell: true }
  };
  const IN = 1.15;
  const LEN = 2.7;

  function render(rate, kind) {
    const k = KINDS[kind] || KINDS.kitten;
    const n = Math.floor(rate * LEN);
    const out = new Float32Array(n);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // 吸、吐各一個圓弧，中間留一點點換氣
    const breath = (t) => {
      const inhale = t < IN;
      const r = inhale ? t / IN : (t - IN) / (LEN - IN);
      return (inhale ? 0.78 : 1) * (0.12 + 0.88 * Math.pow(Math.sin(Math.PI * r), 0.7));
    };
    for (let t = 0; t < LEN;) {
      const inhale = t < IN;
      const tone = inhale ? 1.1 : 1;
      const amp = breath(t) * (0.85 + rnd() * 0.3);
      const at = Math.floor(t * rate);
      const tail = Math.min(n, Math.floor(rate * 0.09));
      for (let i = 0; i < tail; i++) {
        const s = i / rate;
        const rise = Math.min(1, s / 0.003);
        let v = 0;
        for (const [f, g, d] of k.res) v += g * Math.sin(2 * Math.PI * f * tone * s) * Math.exp(-s / d);
        out[(at + i) % n] += v * rise * amp; // 超過尾端就繞回開頭，循環才沒有接縫
      }
      t += (1 / k.beat[inhale ? 0 : 1]) * (0.96 + rnd() * 0.08);
    }
    // 很輕的鼻息
    let lp = 0;
    for (let i = 0; i < n; i++) {
      lp += (rnd() * 2 - 1 - lp) * 0.12;
      out[i] += lp * k.air * 4 * breath(i / rate);
    }
    if (k.bell) {
      for (const [when, g] of [[0.5, 0.2], [0.62, 0.12]]) {
        const at = Math.floor(when * rate);
        for (let i = 0; i < rate * 0.5; i++) {
          const s = i / rate;
          out[(at + i) % n] += g * Math.min(1, s / 0.002) * (Math.sin(2 * Math.PI * 2850 * s) + 0.4 * Math.sin(2 * Math.PI * 4310 * s)) * Math.exp(-s / 0.09);
        }
      }
    }
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < n; i++) out[i] *= 0.8 / peak;
    return out;
  }

  root.KekkaiPurrSfx = { render, KINDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.KekkaiPurrSfx;
}(typeof window !== 'undefined' ? window : globalThis));
