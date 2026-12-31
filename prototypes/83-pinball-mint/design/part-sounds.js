// 零件音效試聽：每種零件一個聲音。做法和遊戲的敲擊聲同一套（一次撞擊＋好幾個各自衰減的共振），多了三種：
// bend＝音高往上或往下滑（彈簧、鼓皮），air＝一陣風聲，hits 可以一次敲好幾下（算盤、籤筒）
(() => {
  'use strict';
  const BOX = [[205, 0.075, 1], [372, 0.055, 0.8], [655, 0.038, 0.5], [1080, 0.024, 0.28]];
  // [零件, 名字, 像什麼, 音量, 做法]
  const S = window.PART_SOUNDS = [
    ['gold', '小判砧', '金幣敲鐵砧', 0.27, { modes: [[1460, 0.24, 1], [2345, 0.2, 0.85], [3905, 0.13, 0.6], [5680, 0.08, 0.4]], hits: [[0, 1]], soft: 0.06, wood: 0.3, grit: 0.3 }],
    ['senryo', '千兩砧', '一疊金幣', 0.27, { modes: [[1130, 0.34, 1], [1980, 0.28, 0.85], [3260, 0.2, 0.6], [4870, 0.12, 0.45], [6900, 0.07, 0.25]], hits: [[0, 1], [0.05, 0.6, 1.07], [0.095, 0.4, 1.13]], soft: 0.06, wood: 0.4, grit: 0.35 }],
    ['mult', '太鼓反彈', '小太鼓', 0.42, { modes: [[172, 0.17, 1], [274, 0.12, 0.7], [368, 0.09, 0.5], [610, 0.05, 0.35]], hits: [[0, 1]], bend: [0.22, 0.03], soft: 0.4, wood: 0.3, grit: 0.5 }],
    ['raiko', '雷神太鼓', '大太鼓連兩下', 0.36, { modes: [[88, 0.34, 1], [141, 0.25, 0.8], [189, 0.18, 0.6], [288, 0.11, 0.4]], hits: [[0, 1], [0.1, 0.6, 1.04]], bend: [0.25, 0.04], soft: 0.5, wood: 0.35, grit: 0.7 }],
    ['split', '六葉風車', '紙風車轉', 0.36, { modes: [[1850, 0.012, 1], [3100, 0.009, 0.7], [890, 0.016, 0.5]], hits: [[0, 1], [0.028, 0.85], [0.058, 0.7], [0.092, 0.55], [0.132, 0.4], [0.18, 0.28]], soft: 0.09, wood: 0.2, grit: 1.1, air: [0.2, 0.25] }],
    ['piggy', '達摩甕', '敲陶甕', 0.34, { modes: [[318, 0.17, 1], [742, 0.1, 0.6], [1290, 0.06, 0.4], [2110, 0.03, 0.25]], hits: [[0, 1], [0.12, 0.3, 0.97]], soft: 0.2, wood: 0.35, grit: 0.35 }],
    ['magnet', '吸金磁石', '鐵片吸上去', 0.26, { modes: [[540, 0.07, 1], [1215, 0.09, 0.8], [2480, 0.07, 0.6], [4020, 0.04, 0.35]], hits: [[0, 0.35, 1.2], [0.045, 1]], soft: 0.1, wood: 0.7, grit: 0.4 }],
    ['recycle', '返魂彈簧', '彈簧彈開', 0.27, { modes: [[245, 0.26, 1], [492, 0.22, 0.75], [741, 0.16, 0.5], [1480, 0.08, 0.3]], hits: [[0, 1]], bend: [-0.42, 0.11], wob: 26, soft: 0.12, wood: 0.35, grit: 0.35 }],
    ['gong', '開運銅鑼', '銅鑼', 0.22, { modes: [[196, 0.8, 0.8], [311, 0.72, 1], [467, 0.6, 0.8], [702, 0.48, 0.6], [1088, 0.36, 0.4], [1690, 0.22, 0.25]], hits: [[0, 1]], soft: 0.32, wood: 0.05, grit: 0.25 }],
    ['abacus', '算盤珠夾', '撥算盤', 0.36, { modes: [[1520, 0.022, 1], [2630, 0.016, 0.7], [4080, 0.01, 0.4]], hits: [[0, 1], [0.034, 0.8, 1.06], [0.066, 0.62, 1.12]], soft: 0.08, wood: 0.7, grit: 0.4 }],
    ['fan', '招財團扇', '扇一下風', 0.17, { modes: [[610, 0.018, 0.5], [1240, 0.012, 0.3]], hits: [[0, 0.5]], soft: 0.3, wood: 0.25, grit: 0.4, air: [0.26, 1] }],
    ['torii', '朱鳥居', '兩聲拍木', 0.33, { modes: [[1080, 0.05, 1], [1870, 0.038, 0.8], [3240, 0.022, 0.5]], hits: [[0, 0.75], [0.105, 1, 1.02]], soft: 0.09, wood: 0.55, grit: 0.3 }],
    ['omikuji', '御神籤', '搖籤筒', 0.36, { modes: [[1290, 0.016, 1], [2210, 0.013, 0.7], [3420, 0.008, 0.4]], hits: [[0, 0.6, 0.94], [0.03, 0.5, 1.13], [0.055, 0.7], [0.09, 0.45, 1.2], [0.15, 1, 0.82]], soft: 0.09, wood: 0.9, grit: 0.7 }],
    ['saisen', '賽錢箱', '銅板掉進木箱', 0.32, { modes: [[2050, 0.1, 1], [3380, 0.08, 0.7], [5100, 0.05, 0.4]], hits: [[0, 1], [0.082, 0.55, 0.96], [0.14, 0.4, 1.03]], soft: 0.06, wood: 1.5, grit: 0.3 }],
    ['dohyo', '土俵', '踏在土上', 0.5, { modes: [[104, 0.09, 1], [187, 0.06, 0.7], [330, 0.035, 0.35]], hits: [[0, 1]], bend: [0.3, 0.025], soft: 0.6, wood: 0.25, grit: 1, air: [0.12, 0.04] }],
    ['lantern', '赤提燈', '小風鈴', 0.17, { modes: [[2480, 0.4, 1], [2494, 0.36, 0.5], [5210, 0.2, 0.35], [7050, 0.1, 0.2]], hits: [[0, 1]], soft: 0.07, wood: 0.05, grit: 0.12 }]
  ];
  // 第二輪（2026-12-31 使用者聽完：5、10、11、13 重做）。第一版一次敲五六下、雜訊又多，聽起來碎；改成最多三下、聽得出音高
  const wood = (f, d) => [[f, d, 1], [f * 2.76, d * 0.5, 0.4], [f * 5.4, d * 0.25, 0.15]];
  const REDO = window.PART_REDO = {
    split: [['竹片輕敲兩下', 0.3, { modes: wood(620, 0.11), hits: [[0, 1], [0.075, 0.6, 1.19]], soft: 0.16, wood: 0.25, grit: 0.12 }],
      ['木琴往上三聲', 0.27, { modes: [[523, 0.2, 1], [2050, 0.05, 0.3]], hits: [[0, 0.8], [0.065, 0.85, 1.25], [0.13, 1, 1.5]], soft: 0.2, wood: 0.12, grit: 0.08 }],
      ['風車頓一下', 0.34, { modes: wood(410, 0.13), hits: [[0, 1]], bend: [0.18, 0.04], soft: 0.22, wood: 0.4, grit: 0.15 }]],
    abacus: [['一顆木珠扣上', 0.32, { modes: wood(880, 0.075), hits: [[0, 1]], soft: 0.14, wood: 0.45, grit: 0.12 }],
      ['兩顆木珠相碰', 0.3, { modes: wood(740, 0.08), hits: [[0, 0.7, 1.12], [0.07, 1]], soft: 0.15, wood: 0.4, grit: 0.12 }],
      ['推到底扣住', 0.32, { modes: wood(560, 0.09), hits: [[0, 0.4, 1.5], [0.05, 0.5, 1.33], [0.11, 1, 0.9]], soft: 0.17, wood: 0.6, grit: 0.15 }]],
    fan: [['扇子啪地合上', 0.34, { modes: wood(470, 0.06), hits: [[0, 0.35, 1.3], [0.022, 1]], soft: 0.14, wood: 0.6, grit: 0.3 }],
      ['扇面拍手心', 0.42, { modes: [[235, 0.09, 1], [410, 0.06, 0.6], [760, 0.03, 0.3]], hits: [[0, 1]], bend: [0.2, 0.02], soft: 0.3, wood: 0.3, grit: 0.4 }],
      ['招財小鈴', 0.17, { modes: [[1568, 0.3, 1], [1574, 0.26, 0.4], [4230, 0.1, 0.22]], hits: [[0, 0.7], [0.085, 1, 1.335]], soft: 0.12, wood: 0.1, grit: 0.06 }]],
    omikuji: [['籤筒搖兩下', 0.34, { modes: wood(345, 0.12), hits: [[0, 0.75], [0.12, 1, 1.12]], soft: 0.2, wood: 0.5, grit: 0.25 }],
      ['竹籤掉出來', 0.3, { modes: wood(1010, 0.09), hits: [[0, 1], [0.13, 0.4, 1.06]], soft: 0.13, wood: 0.3, grit: 0.1 }],
      ['神社鈴', 0.17, { modes: [[1180, 0.24, 1], [1765, 0.2, 0.6], [2950, 0.12, 0.3]], hits: [[0, 0.8], [0.09, 0.6, 1.12], [0.17, 1, 0.94]], soft: 0.12, wood: 0.1, grit: 0.1 }]]
  };
  const bufs = {};
  function build(ac, k, s) {
    if (bufs[k]) return bufs[k];
    const sr = ac.sampleRate, ring = Math.max(0.08, ...s.modes.map(m => m[1])) * 1.4, n = Math.ceil(sr * (Math.max(s.hits.at(-1)[0] + ring, s.air ? s.air[0] : 0) + 0.03)), d = new Float32Array(n);
    let q = 7; const rnd = () => ((q = Math.imul(q, 1103515245) + 12345 & 0x7fffffff) / 0x7fffffff) * 2 - 1, dull = f => 1 / (1 + Math.pow(f * s.soft / 1000 * 1.6, 2));
    const add = (t0, f, t60, a, own) => { if (f > sr * 0.45 || a < 5e-4) return; const o = Math.floor(t0 * sr), m = Math.min(n - o, Math.ceil(t60 * 1.5 * sr)); let ph = 0; for (let i = 0; i < m; i++) { const t = i / sr; ph += Math.PI * 2 * f * (own && s.bend ? 1 + s.bend[0] * Math.exp(-t / s.bend[1]) : 1) * (own && s.wob ? 1 + 0.035 * Math.sin(t * Math.PI * 2 * s.wob) : 1) / sr; d[o + i] += Math.sin(ph) * a * Math.exp(-6.9 * t / t60); } };
    s.hits.forEach(([t, v, p = 1]) => { s.modes.forEach(([f, dec, a]) => { add(t, f * p, dec, a * v * dull(f), 1); add(t, f * p * 1.0023, dec * 0.8, a * v * 0.35 * dull(f), 1); }); BOX.forEach(([f, dec, a]) => add(t, f, dec, a * v * s.wood * 0.55)); const o = Math.floor(t * sr), m = Math.min(n - o, Math.floor(sr * 0.006)); let lp = 0; const c = Math.min(0.9, 0.12 / (s.soft + 0.05)); for (let i = 0; i < m; i++) { lp += (rnd() - lp) * c; d[o + i] += lp * Math.pow(1 - i / m, 3) * s.grit * v * 1.6; } });
    if (s.air) { let a = 0, b = 0; const m = Math.floor(s.air[0] * sr); for (let i = 0; i < m; i++) { const u = i / m, c = 0.06 + 0.2 * Math.sin(u * Math.PI); a += (rnd() - a) * c; b += (a - b) * 0.02; d[i] += (a - b) * Math.pow(Math.sin(Math.pow(u, 0.6) * Math.PI), 2) * s.air[1] * 2.2; } }
    const dry = d.slice(); [[0.0071, 0.2], [0.0127, 0.14], [0.0213, 0.09]].forEach(([t, g]) => { const o = Math.floor(t * sr); let lp = 0; for (let i = o; i < n; i++) { lp += (dry[i - o] - lp) * 0.35; d[i] += lp * g; } });
    let pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x)); const tail = sr * 0.02; for (let i = 0; i < n; i++) d[i] *= 0.95 / pk * Math.min(1, (n - 1 - i) / tail);
    const B = ac.createBuffer(1, n, sr); B.getChannelData(0).set(d); return bufs[k] = B;
  }
  window.buildPartSound = build;
  const app = document.getElementById('app'); if (!app) return;
  let ac = null, busy = 0; const KEY = 'showa-part-sounds-2', NO = 3, WORD = ['甲', '乙', '丙'];
  let pick = {}; try { pick = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 存檔壞了就重選 */ }
  const AC = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
  const ring = (key, v, s, when = 0, rate = 1, vol = 1) => { const a = AC(), n = a.createBufferSource(), g = a.createGain(); n.buffer = build(a, key, s); n.playbackRate.value = rate; g.gain.value = v * vol * 1.6; n.connect(g); g.connect(a.destination); n.start(a.currentTime + when); };
  const play = (i, when, rate, vol) => { const [k, , , v, s] = S[i], r = REDO[k]; if (!r) { ring(k, v, s, when, rate, vol); return; } const j = pick[k] < NO ? pick[k] : 0; ring(k + j, r[j][1], r[j][2], when, rate, vol); };
  const rows = document.getElementById('rows'), mix = document.getElementById('mix'), out = document.getElementById('out'), nums = Object.keys(REDO).map(k => [k, S.findIndex(s => s[0] === k)]);
  const flash = (e, when = 0) => setTimeout(() => { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }, when * 1000);
  const paint = () => { nums.forEach(([k], r) => [...rows.children[r].querySelectorAll('button')].forEach((b, j) => { b.classList.toggle('on', pick[k] === j); b.setAttribute('aria-pressed', pick[k] === j); })); const got = nums.filter(([k]) => k in pick).map(([k, i]) => `${i + 1}${pick[k] === NO ? '都不行' : WORD[pick[k]]}`); out.textContent = got.length ? got.join('、') : '點了就播，最後點的就是你選的'; localStorage.setItem(KEY, JSON.stringify(pick)); };
  nums.forEach(([k, i]) => { const e = document.createElement('section'); e.innerHTML = `<div class="who"><img src="./part-sounds/${k}.webp" alt=""><b>${i + 1} ${S[i][1]}</b></div><div class="opts">${REDO[k].map((o, j) => `<button type="button"><b>${WORD[j]}</b><span>${o[0]}</span></button>`).join('')}<button type="button" class="none">都不行</button></div>`;
    [...e.querySelectorAll('button')].forEach((b, j) => { b.onclick = () => { pick[k] = j; if (j < NO) { ring(k + j, REDO[k][j][1], REDO[k][j][2]); flash(e.querySelector('img')); } paint(); }; }); rows.appendChild(e); });
  mix.onclick = () => { if (busy > Date.now()) return; let t = 0; for (let j = 0; j < 26; j++) { const r = Math.random() < 0.5 ? nums[Math.floor(Math.random() * 4)] : null, i = r ? r[1] : Math.floor(Math.random() * 16); play(i, t, 0.97 + Math.random() * 0.06, 0.85); const q = nums.findIndex(n => n[1] === i); if (q >= 0) flash(rows.children[q].querySelector('img'), t); t += 0.09 + Math.random() * 0.22; } busy = Date.now() + t * 1000; };
  paint();
})();
