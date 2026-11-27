// 《外星拉麵店：語言破譯》第三版（經營壓力）
// - 每局用「密碼」（種子）隨機決定符號的意思，可重玩；同一組密碼大家拿到同一套語言。
// - 每位客人最多帶來 1 個新符號，保證一定推理得出來。
// - 三章：名詞 → 修飾詞（不要／雙倍）→ 由右往左說話的種族。
// - 端出後逐項回饋（湯底、每種配料對或錯）。
// - 經營：客人即時排隊、耐心會流失；每碗有食材成本、打烊扣房租；評價歸零或付不出房租就倒店。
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
// ---------- 經營數值 ----------
const START_CASH = 100;
const PRICE = 60;            // 每碗售價
const TIP_MAX = 40;          // 越快端出小費越多
const COST_BROTH = 6;        // 湯底成本
const COST_TOPPING = 3;      // 每份配料成本（招牌附的海苔、蔥花也算）
const WRONG_PENALTY = 12;    // 端錯一次，客人少 12 秒耐心
const WAIT_DRAIN = 0.5;      // 還在排隊的客人，耐心流失速度是櫃台前的一半
const QUEUE_MAX = 3;
const MAX_STARS = 5;
const DAY_RULES = {          // 每天：耐心秒數、來客間隔秒數、房租
  1: { patience: 100, gap: 34, rent: 150 },
  2: { patience: 75, gap: 24, rent: 260 },
  3: { patience: 70, gap: 20, rent: 260 }
};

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
  1: { title: '第 1 天：初次見面', desc: '客人會<b>即時排隊</b>，等太久會氣走、扣評價。每碗都有食材成本，打烊要付房租。<br>外星客人只會用符號點餐。每碗都要選湯底，配料照著點。<br>端出後客人會用表情告訴你哪裡對、哪裡錯，把推理結果記在右邊的字典裡。' },
  2: { title: '第 2 天：文法登場', desc: '有些符號不是食材，而是修飾「下一個」符號，例如加倍、或是不要。<br>別忘了：招牌拉麵本來就附海苔 1、蔥花 1。' },
  3: { title: '第 3 天：倒著說話的種族', desc: '有些種族由<b>右往左</b>說話（名字旁會標 🔄）。<br>對他們來說，修飾詞會出現在被修飾的符號<b>右邊</b>。' }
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
let tickTimer = null;

function startRun(seed) {
  run = buildRun(seed);
  state = {
    day: 0, cash: START_CASH, stars: MAX_STARS,
    dict: {}, seen: new Set(),
    queue: [], current: null, nextArrive: 0, dayList: [], arriveTimer: 0,
    bowl: freshBowl(), locked: false, running: false, paused: false, over: false,
    stats: null, total: { served: 0, lost: 0 }
  };
  $('seedText').textContent = seed;
  $('endModal').classList.add('hidden');
  $('dayModal').classList.add('hidden');
  $('pauseModal').classList.add('hidden');
  startDay(1);
  if (!tickTimer) tickTimer = setInterval(tick, 100);
}

function startDay(day) {
  state.day = day;
  state.dayList = run.customers.map((c, i) => (c.ch === day ? i : -1)).filter(i => i >= 0);
  state.nextArrive = 0;
  state.arriveTimer = 0;
  state.queue = [];
  state.current = null;
  state.locked = false;
  state.stats = { served: 0, lost: 0, revenue: 0, tips: 0, cost: 0 };
  state.running = false;
  const rule = DAY_RULES[day];
  $('chapterTitle').textContent = CHAPTERS[day].title;
  $('chapterDesc').innerHTML = `${CHAPTERS[day].desc}<br><br>今天的房租：<b>${rule.rent}</b>　・　客人耐心：約 <b>${rule.patience}</b> 秒　・　目前現金：<b>${state.cash}</b>`;
  $('chapterModal').classList.remove('hidden');
  state.bowl = freshBowl();
  renderAll();
}

function freshBowl() {
  const tops = {};
  TOPPINGS.forEach(t => { tops[t.id] = t.base; });
  return { broth: null, tops };
}

function bowlCost(b) {
  return (b.broth ? COST_BROTH : 0) + TOPPINGS.reduce((a, t) => a + b.tops[t.id] * COST_TOPPING, 0);
}

// ---------- 時間推進 ----------
function tick() {
  if (!state || !state.running || state.paused || state.over) return;
  const dt = 0.1;
  const rule = DAY_RULES[state.day];
  // 來客
  state.arriveTimer -= dt;
  const nobody = !state.current && state.queue.length === 0;
  if (state.nextArrive < state.dayList.length && state.queue.length < QUEUE_MAX && (state.arriveTimer <= 0 || nobody)) {
    const idx = state.dayList[state.nextArrive++];
    run.customers[idx].glyphs.forEach(g => state.seen.add(g));
    state.queue.push({ idx, patience: rule.patience, max: rule.patience });
    state.arriveTimer = rule.gap;
    playTone(900, 0.06, 0.04);
    renderDict();
    renderHud();
  }
  // 叫下一位到櫃台
  if (!state.current && !state.locked && state.queue.length) {
    state.current = state.queue.shift();
    state.bowl = freshBowl();
    loadCurrent();
  }
  // 耐心流失
  if (state.current && !state.locked) {
    state.current.patience -= dt;
    if (state.current.patience <= 0) { customerLeaves(); if (state.over) return; }
  }
  for (let i = state.queue.length - 1; i >= 0; i--) {
    const q = state.queue[i];
    q.patience -= dt * WAIT_DRAIN;
    if (q.patience <= 0) {
      state.queue.splice(i, 1);
      loseCustomer(run.customers[q.idx], true);
      if (state.over) return;
    }
  }
  // 打烊
  if (state.nextArrive >= state.dayList.length && !state.current && !state.queue.length && !state.locked) {
    endDay();
    return;
  }
  renderTimers();
}

function loseCustomer(c, fromQueue) {
  state.stats.lost += 1;
  state.total.lost += 1;
  state.stars = Math.max(0, state.stars - 1);
  if (fromQueue) {
    $('alienReaction').textContent = `😤 排隊的「${c.name}」等不下去，走掉了！（評價 -1）`;
    playTone(160, 0.2, 0.06);
  }
  renderHud();
  if (state.stars <= 0) gameOver('評價掉到零，再也沒有外星人上門了……');
}

function customerLeaves() {
  const c = run.customers[state.current.idx];
  state.locked = true;
  drawAlien(c, 'angry');
  $('alienReaction').textContent = `「✕✕✕!」等太久，客人氣呼呼地走了（評價 -1）……其實想要：${describe(c.need)}`;
  playTone(140, 0.25, 0.07);
  loseCustomer(c, false);
  setTimeout(() => { state.current = null; state.locked = false; renderAll(); }, 2600);
}

// ---------- 畫面 ----------
function drawAlien(c, mood = 'neutral') {
  ctx.clearRect(0, 0, 120, 120);
  ctx.fillStyle = '#120e17';
  ctx.fillRect(0, 0, 120, 120);
  if (!c) return;
  const dir = c.rtl ? 1 : -1;
  ctx.strokeStyle = c.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 30);
  ctx.quadraticCurveTo(60, 14, 60 + dir * 16, 10);
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(60 + dir * 16, 10, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = c.color;
  ctx.beginPath(); ctx.ellipse(60, 68, 34, 38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#120e17';
  const xs = c.eyes === 1 ? [60] : c.eyes === 2 ? [46, 74] : [42, 60, 78];
  xs.forEach(x => { ctx.beginPath(); ctx.arc(x, 60, c.eyes === 1 ? 8 : 5, 0, Math.PI * 2); ctx.fill(); });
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
  $('costLine').textContent = `這碗食材成本 ${bowlCost(b)}・售價 ${PRICE}＋小費（越快端出越多）・端錯一樣要付食材錢`;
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

function renderHud() {
  $('chapterNum').textContent = state.day;
  const done = state.stats.served + state.stats.lost;
  $('custNum').textContent = `${done} / ${state.dayList.length}`;
  $('cashVal').textContent = state.cash;
  $('cashVal').style.color = state.cash < DAY_RULES[state.day].rent ? '#f87171' : '';
  $('repVal').textContent = '★'.repeat(state.stars) + '☆'.repeat(MAX_STARS - state.stars);
}

function barColor(r) { return r > 0.5 ? '#4ade80' : r > 0.25 ? '#facc15' : '#f87171'; }

function renderTimers() {
  const fill = $('patienceFill');
  if (state.current) {
    const r = Math.max(0, state.current.patience / state.current.max);
    fill.style.width = `${r * 100}%`;
    fill.style.background = barColor(r);
  } else {
    fill.style.width = '0%';
  }
  const list = $('queueList');
  list.innerHTML = state.queue.map(q => {
    const c = run.customers[q.idx];
    const r = Math.max(0, q.patience / q.max);
    return `<div class="q-item" title="${c.name}"><span class="q-dot" style="background:${c.color}"></span>
      <span class="q-bar"><i style="width:${r * 100}%;background:${barColor(r)}"></i></span></div>`;
  }).join('') || '<span class="door-text">沒有人在排隊</span>';
  const left = state.dayList.length - state.nextArrive;
  $('doorText').textContent = left > 0 ? `門外還有 ${left} 位` : '今天的客人都到了';
}

function loadCurrent() {
  const c = run.customers[state.current.idx];
  $('alienName').textContent = c.name;
  $('rtlTag').classList.toggle('hidden', !c.rtl);
  const go = $('glyphOrder');
  go.className = `glyph-order${c.rtl ? ' rtl' : ''}`;
  const shown = c.rtl ? c.glyphs.slice().reverse() : c.glyphs;
  go.innerHTML = shown.map(g => `<span class="g">${g}</span>`).join('');
  $('alienReaction').textContent = c.rtl ? '「……」（從右邊開始比劃）' : '「……」（指著菜單比劃）';
  $('feedbackRow').classList.add('hidden');
  drawAlien(c, 'neutral');
  renderBowl();
  renderTimers();
  renderHud();
}

function renderAll() {
  renderHud();
  renderDict();
  renderBowl();
  renderTimers();
  if (!state.current) {
    $('alienName').textContent = '（櫃台空著）';
    $('rtlTag').classList.add('hidden');
    $('glyphOrder').innerHTML = '';
    $('feedbackRow').classList.add('hidden');
    drawAlien(null);
  }
}

function showFeedback(c) {
  const b = state.bowl;
  const n = c.need;
  const items = [{ ok: b.broth === n.broth, text: `湯底 ${b.broth === n.broth ? '✓' : '✗'}` }];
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
  const br = (BROTHS.find(x => x.id === bowl.broth) || {}).name || '？';
  const tops = TOPPINGS.filter(t => bowl.tops[t.id] > 0).map(t => `${t.name}×${bowl.tops[t.id]}`).join('、') || '什麼都不加';
  return `${br}，${tops}`;
}

function serve() {
  if (state.locked || !state.current || !state.running || state.paused) return;
  const cur = state.current;
  const c = run.customers[cur.idx];
  if (!state.bowl.broth) {
    $('alienReaction').textContent = '「？」客人盯著空碗……先選湯底吧！';
    playTone(220, 0.1, 0.05);
    return;
  }
  const cost = bowlCost(state.bowl);
  state.cash -= cost;
  state.stats.cost += cost;
  const ok = showFeedback(c);
  if (ok) {
    const tip = Math.round(TIP_MAX * Math.max(0, cur.patience / cur.max));
    state.cash += PRICE + tip;
    state.stats.revenue += PRICE;
    state.stats.tips += tip;
    state.stats.served += 1;
    state.total.served += 1;
    state.locked = true;
    drawAlien(c, 'happy');
    $('alienReaction').textContent = `「★!!」整碗吸光，付了 ${PRICE} 還多給 ${tip} 小費！`;
    playTone(680, 0.16, 0.08);
    renderHud();
    setTimeout(() => { state.current = null; state.locked = false; renderAll(); }, 1100);
    return;
  }
  cur.patience -= WRONG_PENALTY;
  drawAlien(c, 'sad');
  $('alienReaction').textContent = `「✕?!」不對！（浪費食材 ${cost}，客人少了 ${WRONG_PENALTY} 秒耐心）看上面的標記再試一次。`;
  playTone(180, 0.14, 0.07);
  renderHud();
  renderTimers();
  if (cur.patience <= 0) customerLeaves();
}

// ---------- 打烊與結算 ----------
function endDay() {
  state.running = false;
  const rule = DAY_RULES[state.day];
  const st = state.stats;
  state.cash -= rule.rent;
  const net = st.revenue + st.tips - st.cost - rule.rent;
  renderHud();
  const row = (k, v, cls = '') => `<div class="row ${cls}"><span>${k}</span><span>${v}</span></div>`;
  $('dayTitle').textContent = `🌙 第 ${state.day} 天打烊`;
  $('dayBody').innerHTML =
    row('服務／氣走', `${st.served} 位 ／ ${st.lost} 位`) +
    row('拉麵收入', `+${st.revenue}`, 'pos') +
    row('小費', `+${st.tips}`, 'pos') +
    row('食材成本', `-${st.cost}`, 'neg') +
    row('房租', `-${rule.rent}`, 'neg') +
    row('今日淨利', `${net >= 0 ? '+' : ''}${net}`, net >= 0 ? 'pos' : 'neg') +
    row('現金', `${state.cash}`, 'total');
  if (state.cash < 0) {
    gameOver(`第 ${state.day} 天付不出房租（差 ${-state.cash}），拉麵店倒閉了……`);
    return;
  }
  $('dayNextBtn').textContent = state.day >= 3 ? '看最終成績' : '明天繼續營業';
  $('dayModal').classList.remove('hidden');
}

function finalScreen(title, extra = '') {
  state.running = false;
  state.over = true;
  let right = 0;
  Object.entries(run.glyphOf).forEach(([meaning, g]) => { if (state.dict[g] === meaning) right += 1; });
  $('endTitle').textContent = title;
  $('endDesc').innerHTML = `${extra}服務 ${state.total.served} 位、氣走 ${state.total.lost} 位，評價 ${'★'.repeat(state.stars)}${'☆'.repeat(MAX_STARS - state.stars)}。<br>
    最終現金 <b>${state.cash}</b>，字典破譯正確 <b>${right} / ${MEANINGS.length}</b> 個符號。<br>
    <small>密碼「${run.seed}」：分享給朋友，大家拿到的是同一套外星語，比比看誰賺得多。</small>`;
  $('endModal').classList.remove('hidden');
}

function gameOver(why) {
  $('dayModal').classList.add('hidden');
  finalScreen('💸 拉麵店倒閉了', `${why}<br>`);
}

// ---------- 事件 ----------
$('clearBowlBtn').addEventListener('click', () => { state.bowl = freshBowl(); renderBowl(); });
$('serveBtn').addEventListener('click', serve);
$('chapterGoBtn').addEventListener('click', () => {
  $('chapterModal').classList.add('hidden');
  state.running = true;
});
$('dayNextBtn').addEventListener('click', () => {
  $('dayModal').classList.add('hidden');
  if (state.day >= 3) {
    const grade = state.cash >= 500 ? '★★★' : state.cash >= 250 ? '★★☆' : '★☆☆';
    finalScreen(`🎉 三天營業結束 ${grade}`, '<small>（★★★ 需要最終現金 500 以上）</small><br>');
  } else {
    startDay(state.day + 1);
  }
});
$('pauseBtn').addEventListener('click', () => {
  if (!state.running || state.over) return;
  state.paused = true;
  $('pauseModal').classList.remove('hidden');
});
$('resumeBtn').addEventListener('click', () => {
  state.paused = false;
  $('pauseModal').classList.add('hidden');
});
$('resetBtn').addEventListener('click', () => startRun(randomSeed()));
$('againBtn').addEventListener('click', () => startRun(randomSeed()));
$('dailyBtn').addEventListener('click', () => startRun(todaySeed()));

function randomSeed() {
  return Math.random().toString(36).slice(2, 7).toUpperCase();
}

// 網址加 ?seed=XXXX 可以指定密碼
const params = new URLSearchParams(location.search);
startRun(params.get('seed') || randomSeed());

// 給除錯／自動測試用（網址加 ?debug=1）
if (params.has('debug')) {
  window.__ramen = {
    solve() {
      if (!state.current || state.locked) return false;
      const n = run.customers[state.current.idx].need;
      state.bowl = { broth: n.broth, tops: { ...n.tops } };
      renderBowl();
      serve();
      return true;
    },
    unlock() { state.locked = false; state.current = null; },
    state: () => state,
    tick
  };
}

// 驗證每位客人最多只帶來 1 個新符號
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
