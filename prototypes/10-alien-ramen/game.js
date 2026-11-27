// 《外星拉麵店：語言破譯》第二版
// - 每局用「密碼」（種子）隨機決定符號的意思，可重玩；同一組密碼大家拿到同一套語言。
// - 每位客人最多帶來 1 個新符號，保證一定推理得出來。
// - 三章：名詞 → 修飾詞（不要／雙倍）→ 由右往左說話的種族。
// - 端出後逐項回饋（湯底、每種配料對或錯），3 次機會。
(() => {
const { makeRng, todaySeed } = window.ProtoAI;

const $ = id => document.getElementById(id);
const canvas = $('alienCanvas');
const ctx = canvas.getContext('2d');

// ---------- 音效 ----------
let audioCtx = null;
function playTone(freq, dur = 0.1, vol = 0.06) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

// ---------- 語言 ----------
const BROTHS = [
  { id: 'clear', name: '清湯' },
  { id: 'spicy', name: '辣湯' },
  { id: 'miso', name: '味噌' }
];
const TOPPINGS = [
  { id: 'pork', name: '叉燒', base: 0 },
  { id: 'egg', name: '溏心蛋', base: 0 },
  { id: 'bamboo', name: '筍乾', base: 0 },
  { id: 'nori', name: '海苔', base: 1 },
  { id: 'onion', name: '蔥花', base: 1 }
];
const MODS = [
  { id: 'NOT', name: '不要（下一個）' },
  { id: 'DBL', name: '雙倍（下一個）' }
];
// 所有「意思」的 id 與顯示名
const MEANINGS = [
  ...BROTHS.map(b => ({ id: b.id, name: `${b.name}（湯底）` })),
  ...TOPPINGS.map(t => ({ id: t.id, name: t.name })),
  ...MODS
];
const GLYPH_POOL = ['◈', '◬', '✦', '◉', '❖', '✕', '✚', '⟁', '⌬', '☍', '⊛', '⧖', '⟡', '♅'];
const MAX_TRIES = 3;
const TIPS = [100, 60, 30];

// 每位客人的「語意」腳本：至多引入 1 個新意思。b1/b2 代表當局隨機挑的兩種基本湯底。
// 'X' 表示從已知的配料中隨機加一項（加強變化，不會帶來新符號）。
const SCRIPT = [
  // 第 1 章：名詞
  { ch: 1, words: ['b1'] },
  { ch: 1, words: ['b1', 'pork'] },
  { ch: 1, words: ['b2', 'pork'] },
  { ch: 1, words: ['b1', 'egg', 'pork'] },
  { ch: 1, words: ['b2', 'bamboo', 'X'] },
  // 第 2 章：修飾詞
  { ch: 2, words: ['b1', 'DBL', 'pork'] },
  { ch: 2, words: ['b2', 'DBL', 'onion'] },
  { ch: 2, words: ['b1', 'DBL', 'nori', 'X'] },
  { ch: 2, words: ['miso', 'X'] },
  { ch: 2, words: ['b2', 'NOT', 'onion', 'X'] },
  { ch: 2, words: ['miso', 'NOT', 'nori', 'DBL', 'X'] },
  // 第 3 章：由右往左說話的種族（rtl）＋綜合
  { ch: 3, words: ['b1', 'DBL', 'egg'], rtl: true },
  { ch: 3, words: ['miso', 'NOT', 'onion', 'X'] },
  { ch: 3, words: ['b2', 'DBL', 'bamboo', 'NOT', 'nori'], rtl: true },
  { ch: 3, words: ['b1', 'X', 'DBL', 'X', 'NOT', 'onion'] },
  { ch: 3, words: ['miso', 'DBL', 'pork', 'egg', 'NOT', 'nori', 'X'], rtl: true }
];

const CHAPTERS = {
  1: { title: '第 1 章：初次見面', desc: '外星客人只會用符號點餐。每碗都要選湯底，配料照著點。<br>端出後客人會用表情告訴你哪裡對、哪裡錯，把推理結果記在右邊的字典裡。' },
  2: { title: '第 2 章：文法登場', desc: '有些符號不是食材，而是修飾「下一個」符號，例如加倍、或是不要。<br>別忘了：招牌拉麵本來就附海苔 1、蔥花 1。' },
  3: { title: '第 3 章：倒著說話的種族', desc: '有些種族由<b>右往左</b>說話（名字旁會標 🔄）。<br>對他們來說，修飾詞會出現在被修飾的符號<b>右邊</b>。' }
};

const SPECIES = [
  { name: '史萊星旅人', color: '#5ce1e6' }, { name: '火蜥蜴船長', color: '#ff7b54' },
  { name: '三眼學者', color: '#c084fc' }, { name: '星際外送員', color: '#fde047' },
  { name: '潔癖貴族', color: '#6ee7b7' }, { name: '辣味狂熱者', color: '#fb7185' },
  { name: '環狀星雲詩人', color: '#38bdf8' }, { name: '小行星礦工', color: '#fdba74' },
  { name: '雙頭外交官', color: '#a3e635' }, { name: '霧行者', color: '#cbd5e1' },
  { name: '月面牧羊人', color: '#f0abfc' }, { name: '量子郵差', color: '#67e8f9' }
];
const RTL_SPECIES = [
  { name: '鏡面族長老', color: '#f87171' }, { name: '逆流星吟遊者', color: '#f472b6' },
  { name: '鏡面族旅客', color: '#fb923c' }
];

// ---------- 局面生成 ----------
function buildRun(seed) {
  const rng = makeRng(`ramen|${seed}`);
  const glyphs = rng.shuffle(GLYPH_POOL);
  const meaningIds = MEANINGS.map(m => m.id);
  const glyphOf = {};
  meaningIds.forEach((id, i) => { glyphOf[id] = glyphs[i]; });
  const [b1, b2] = rng.shuffle(['clear', 'spicy']);
  const known = new Set();
  const normals = rng.shuffle(SPECIES);
  const rtls = rng.shuffle(RTL_SPECIES);
  let ni = 0;
  let ri = 0;

  const customers = SCRIPT.map(step => {
    // 換成實際意思
    let words = step.words.map(w => (w === 'b1' ? b1 : w === 'b2' ? b2 : w));
    // X：挑一個已知、且這句還沒出現的可加配料（pork/egg/bamboo）
    words = words.map(w => {
      if (w !== 'X') return w;
      const opts = ['pork', 'egg', 'bamboo'].filter(t => known.has(t) && !words.includes(t));
      return opts.length ? rng.pick(opts) : null;
    }).filter(Boolean);
    // 若同一配料在 X 補完後重複（例如 DBL X 剛好挑到前面出現過的），去掉重複的那段
    const seen = new Set();
    const clean = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w === 'NOT' || w === 'DBL') {
        const nxt = words[i + 1];
        if (nxt && !seen.has(nxt)) { clean.push(w, nxt); seen.add(nxt); }
        i += 1;
        continue;
      }
      if (!seen.has(w)) { clean.push(w); seen.add(w); }
    }
    clean.forEach(w => known.add(w));
    const sp = step.rtl ? rtls[ri++ % rtls.length] : normals[ni++ % normals.length];
    const need = parseOrder(clean);
    // 書寫順序：一般種族由左往右；倒說種族整句反過來寫（畫面上靠右對齊、從右讀）
    const written = step.rtl ? clean.slice().reverse() : clean.slice();
    return {
      ch: step.ch, rtl: !!step.rtl, name: sp.name, color: sp.color,
      eyes: 1 + Math.floor(rng.next() * 3),
      glyphs: written.map(w => glyphOf[w]),
      need
    };
  });
  return { seed, glyphOf, customers };
}

// 語意順序（由前往後）→ 一碗拉麵
function parseOrder(words) {
  const bowl = { broth: null, tops: {} };
  TOPPINGS.forEach(t => { bowl.tops[t.id] = t.base; });
  let mod = null;
  words.forEach(w => {
    if (w === 'NOT' || w === 'DBL') { mod = w; return; }
    if (BROTHS.some(b => b.id === w)) { bowl.broth = w; mod = null; return; }
    const t = TOPPINGS.find(x => x.id === w);
    if (!t) return;
    if (mod === 'NOT') bowl.tops[w] = 0;
    else if (mod === 'DBL') bowl.tops[w] = 2;
    else bowl.tops[w] = Math.max(bowl.tops[w], 1);
    mod = null;
  });
  return bowl;
}

// ---------- 狀態 ----------
let run = null;
let state = null;

function startRun(seed) {
  run = buildRun(seed);
  state = {
    idx: 0, score: 0, tries: 0, perfect: 0, lost: 0,
    dict: {}, seen: new Set(), shownChapter: 0,
    bowl: null, locked: false
  };
  $('seedText').textContent = seed;
  $('endModal').classList.add('hidden');
  loadCustomer();
}

function freshBowl() {
  const tops = {};
  TOPPINGS.forEach(t => { tops[t.id] = t.base; });
  return { broth: null, tops };
}

// ---------- 畫面 ----------
function drawAlien(c, mood = 'neutral') {
  ctx.clearRect(0, 0, 120, 120);
  ctx.fillStyle = '#120e17';
  ctx.fillRect(0, 0, 120, 120);
  // 觸角：一般種族往左彎，倒說種族往右彎
  const dir = c.rtl ? 1 : -1;
  ctx.strokeStyle = c.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 30);
  ctx.quadraticCurveTo(60, 14, 60 + dir * 16, 10);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(60 + dir * 16, 10, 5, 0, Math.PI * 2); ctx.fill();
  // 頭
  ctx.fillStyle = c.color;
  ctx.beginPath(); ctx.ellipse(60, 68, 34, 38, 0, 0, Math.PI * 2); ctx.fill();
  // 眼睛
  ctx.fillStyle = '#120e17';
  const xs = c.eyes === 1 ? [60] : c.eyes === 2 ? [46, 74] : [42, 60, 78];
  xs.forEach(x => { ctx.beginPath(); ctx.arc(x, 60, c.eyes === 1 ? 8 : 5, 0, Math.PI * 2); ctx.fill(); });
  // 嘴
  ctx.strokeStyle = '#120e17';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mood === 'happy') ctx.arc(60, 76, 12, 0.1 * Math.PI, 0.9 * Math.PI);
  else if (mood === 'sad') ctx.arc(60, 90, 10, 1.1 * Math.PI, 1.9 * Math.PI);
  else if (mood === 'angry') { ctx.moveTo(46, 86); ctx.lineTo(53, 80); ctx.lineTo(60, 86); ctx.lineTo(67, 80); ctx.lineTo(74, 86); }
  else { ctx.moveTo(49, 82); ctx.lineTo(71, 82); }
  ctx.stroke();
}

function renderBowl() {
  const b = state.bowl;
  const brothRow = $('brothRow');
  brothRow.querySelectorAll('.opt-btn').forEach(x => x.remove());
  BROTHS.forEach(br => {
    const btn = document.createElement('button');
    btn.className = `opt-btn${b.broth === br.id ? ' active' : ''}`;
    btn.textContent = br.name;
    btn.addEventListener('click', () => { b.broth = br.id; playTone(520, 0.05, 0.04); renderBowl(); });
    brothRow.appendChild(btn);
  });
  const grid = $('toppingGrid');
  grid.innerHTML = '';
  TOPPINGS.forEach(t => {
    const cell = document.createElement('div');
    cell.className = `top-cell${b.tops[t.id] > 0 ? ' nonzero' : ''}`;
    cell.innerHTML = `<span>${t.name}</span><span class="ctrl"><button data-d="-1">−</button><em>${b.tops[t.id]}</em><button data-d="1">＋</button></span>`;
    cell.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
      b.tops[t.id] = Math.max(0, Math.min(2, b.tops[t.id] + Number(btn.dataset.d)));
      playTone(480, 0.04, 0.04);
      renderBowl();
    }));
    grid.appendChild(cell);
  });
}

function renderDict() {
  const list = $('dictList');
  list.innerHTML = '';
  const order = Object.values(run.glyphOf).filter(g => state.seen.has(g));
  order.forEach(g => {
    const row = document.createElement('div');
    row.className = `dict-row${state.dict[g] ? '' : ' new'}`;
    const span = document.createElement('span');
    span.className = 'dict-glyph';
    span.textContent = g;
    const sel = document.createElement('select');
    sel.className = 'dict-select';
    sel.innerHTML = '<option value="">？ 未破譯</option>' +
      MEANINGS.map(m => `<option value="${m.id}"${state.dict[g] === m.id ? ' selected' : ''}>${m.name}</option>`).join('');
    sel.addEventListener('change', () => { state.dict[g] = sel.value; row.classList.toggle('new', !sel.value); });
    row.append(span, sel);
    list.appendChild(row);
  });
  $('dictScore').textContent = `已看過 ${state.seen.size} / ${MEANINGS.length} 個符號`;
}

function renderPatience() {
  const left = MAX_TRIES - state.tries;
  $('patience').textContent = `耐心 ${'❤'.repeat(left)}${'♡'.repeat(state.tries)}`;
}

function loadCustomer() {
  const c = run.customers[state.idx];
  if (c.ch !== state.shownChapter) {
    state.shownChapter = c.ch;
    $('chapterTitle').textContent = CHAPTERS[c.ch].title;
    $('chapterDesc').innerHTML = CHAPTERS[c.ch].desc;
    $('chapterModal').classList.remove('hidden');
  }
  state.tries = 0;
  state.locked = false;
  state.bowl = freshBowl();
  c.glyphs.forEach(g => state.seen.add(g));
  $('chapterNum').textContent = c.ch;
  $('custNum').textContent = `${state.idx + 1} / ${run.customers.length}`;
  $('scoreVal').textContent = state.score;
  $('alienName').textContent = c.name;
  $('rtlTag').classList.toggle('hidden', !c.rtl);
  const go = $('glyphOrder');
  go.className = `glyph-order${c.rtl ? ' rtl' : ''}`;
  // 倒說種族：written 已經是反過來的順序；畫面用 row-reverse 由右往左排，讀起來從右邊開始
  const shown = c.rtl ? c.glyphs.slice().reverse() : c.glyphs;
  go.innerHTML = shown.map(g => `<span class="g">${g}</span>`).join('');
  $('alienReaction').textContent = c.rtl ? '「……」（牠從右邊開始比劃）' : '「……」（牠指著菜單比劃）';
  $('feedbackRow').classList.add('hidden');
  renderPatience();
  drawAlien(c, 'neutral');
  renderBowl();
  renderDict();
}

function showFeedback(c) {
  const b = state.bowl;
  const n = c.need;
  const items = [];
  items.push({ ok: b.broth === n.broth, text: `湯底 ${b.broth === n.broth ? '✓' : '✗'}` });
  TOPPINGS.forEach(t => {
    const ok = b.tops[t.id] === n.tops[t.id];
    items.push({ ok, text: `${t.name} ${ok ? '✓' : '✗'}` });
  });
  const row = $('feedbackRow');
  row.innerHTML = items.map(it => `<span class="fb ${it.ok ? 'ok' : 'bad'}">${it.text}</span>`).join('');
  row.classList.remove('hidden');
  return items.every(it => it.ok);
}

function describe(bowl) {
  const br = BROTHS.find(x => x.id === bowl.broth)?.name || '？';
  const tops = TOPPINGS.filter(t => bowl.tops[t.id] > 0).map(t => `${t.name}×${bowl.tops[t.id]}`).join('、') || '什麼都不加';
  return `${br}，${tops}`;
}

function serve() {
  if (state.locked) return;
  const c = run.customers[state.idx];
  if (!state.bowl.broth) {
    $('alienReaction').textContent = '「？」客人盯著空碗……先選湯底吧！';
    playTone(220, 0.1, 0.05);
    return;
  }
  const ok = showFeedback(c);
  if (ok) {
    const tip = TIPS[state.tries];
    state.score += tip;
    if (state.tries === 0) state.perfect += 1;
    state.locked = true;
    drawAlien(c, 'happy');
    $('alienReaction').textContent = `「★!!」客人開心地吸光整碗，留下 ${tip} 小費！`;
    playTone(680, 0.16, 0.08);
    setTimeout(nextCustomer, 1300);
    return;
  }
  state.tries += 1;
  renderPatience();
  if (state.tries >= MAX_TRIES) {
    state.locked = true;
    state.lost += 1;
    drawAlien(c, 'angry');
    $('alienReaction').textContent = `「✕✕✕!」客人氣呼呼地走了……牠其實想要：${describe(c.need)}`;
    playTone(140, 0.25, 0.07);
    setTimeout(nextCustomer, 2600);
    return;
  }
  drawAlien(c, 'sad');
  $('alienReaction').textContent = '「✕?!」客人皺眉，指了指碗裡不對的地方（看上面的標記），再試一次！';
  playTone(180, 0.14, 0.07);
}

function nextCustomer() {
  if (state.idx < run.customers.length - 1) {
    state.idx += 1;
    loadCustomer();
    return;
  }
  // 結算：字典正確率
  let right = 0;
  Object.entries(run.glyphOf).forEach(([meaning, g]) => { if (state.dict[g] === meaning) right += 1; });
  const total = run.customers.length;
  const stars = state.score >= total * 85 ? '★★★' : state.score >= total * 60 ? '★★☆' : '★☆☆';
  $('endTitle').textContent = `🎉 今日營業結束 ${stars}`;
  $('endDesc').innerHTML = `服務 ${total} 位客人，一次就做對 ${state.perfect} 碗，氣走 ${state.lost} 位。<br>
    小費 <b>${state.score}</b>，字典破譯正確 <b>${right} / ${MEANINGS.length}</b> 個符號。<br>
    <small>密碼「${run.seed}」：把它分享給朋友，大家拿到的是同一套外星語。</small>`;
  $('endModal').classList.remove('hidden');
}

// ---------- 事件 ----------
$('clearBowlBtn').addEventListener('click', () => { state.bowl = freshBowl(); renderBowl(); });
$('serveBtn').addEventListener('click', serve);
$('chapterGoBtn').addEventListener('click', () => $('chapterModal').classList.add('hidden'));
$('resetBtn').addEventListener('click', () => startRun(randomSeed()));
$('againBtn').addEventListener('click', () => startRun(randomSeed()));
$('dailyBtn').addEventListener('click', () => startRun(todaySeed()));

function randomSeed() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

// 網址加 ?seed=XXXX 可以指定密碼
const urlSeed = new URLSearchParams(location.search).get('seed');
startRun(urlSeed || randomSeed());

// 給除錯／自動測試用（網址加 ?debug=1）：直接把正確的碗放上去
if (new URLSearchParams(location.search).has('debug')) {
  window.__ramenSolve = () => {
    const n = run.customers[state.idx].need;
    state.bowl = { broth: n.broth, tops: { ...n.tops } };
    renderBowl();
    serve();
  };
}

// 給除錯／自動測試用：驗證每位客人最多只帶來 1 個新符號
window.__ramenCheck = seed => {
  const r = buildRun(seed);
  const seen = new Set();
  return r.customers.map(c => {
    const fresh = c.glyphs.filter(g => !seen.has(g));
    c.glyphs.forEach(g => seen.add(g));
    return fresh.length;
  });
};
})();
