// 《魔物保險公司：理賠窗口》第二版（三週主線＋魔界大小事）
// - 三條量表互相牽動：投保魔物決定每天的保費收入，勇者出動量決定每天多幾件突襲理賠。
// - 每位魔物有自己的故事線，選擇會決定下一張卡；每局隨機抽出不同的故事線。
// - 條款要「被鑽漏洞」才學得到，每週一挑一條啟用。
// - 魔王每週給一個指令；第三週週五勇者打到魔王城，依你的經營結果進入不同結局，結局會收進圖鑑。
(() => {
const DATA = window.DESK_DATA;
const EV = window.DESK_EVENTS || { WHO: {}, EVENTS: [], ENDINGS: {} };
const { CLAUSES, RAIDS, DIRECTIVES } = DATA;
const WHO = { ...DATA.WHO, ...EV.WHO };
// 每天抽 1 條保險故事線＋1 條魔界大小事
const ARCS = [...DATA.ARCS.map(a => ({ ...a, pool: 'claim' })), ...EV.EVENTS.map(a => ({ ...a, pool: 'event' }))];
const { fired_g, fired_c, fired_t, ...restEndings } = DATA.ENDINGS;
const ENDINGS = { fired_g, fired_c, fired_t, ...EV.ENDINGS, ...restEndings };
const { makeRng } = window.ProtoAI;
const $ = id => document.getElementById(id);

let audioCtx = null;
function playTone(freq, dur = 0.1, type = 'triangle', vol = 0.08) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

const DAY_NAMES = ['週一', '週二', '週三', '週四', '週五'];
const WEEKS = 3;
const START = { g: 6, c: 6, t: 3 };
const SAVE_KEY = 'monsterDesk.endings';

function income(c) { return c >= 8 ? 2 : c >= 4 ? 1 : 0; }
function raidCount(t) { return t >= 8 ? 2 : t >= 5 ? 1 : 0; }

// ---------- 狀態 ----------
let state = null;

function initGame() {
  const seed = new URLSearchParams(location.search).get('seed') || String(Date.now());
  const rng = makeRng(seed);
  state = {
    rng, m: { ...START }, flags: {}, learned: new Set(), active: null,
    week: 1, day: 0, queue: [], over: false, busy: false,
    arcs: Object.fromEntries(ARCS.map(a => [a.id, { node: 'start', nextDay: 0, started: false, done: false }])),
    raidBag: [], directive: null, usedDirectives: [], weekStart: { ...START }, learnedThisWeek: 0, lastWeekNote: ''
  };
  ['endModal', 'weekModal'].forEach(id => $(id).classList.add('hidden'));
  $('aftermath').innerHTML = '';
  renderMeters();
  startWeek();
}

const dayIndex = () => (state.week - 1) * 5 + state.day;

// ---------- 週與日 ----------
function startWeek() {
  const pool = DIRECTIVES.filter(d => !state.usedDirectives.includes(d));
  state.directive = state.rng.pick(pool);
  state.usedDirectives.push(state.directive);
  state.weekStart = { ...state.m };
  state.learnedThisWeek = 0;
  state.active = null;
  state.day = 0;
  state.queue = [];
  $('weekTitle').textContent = `第 ${state.week} 週・週一早上`;
  const story = state.week === WEEKS
    ? '<b class="warn">勇者小隊已經逼近魔王城，本週五就會打到城門口。</b>'
    : `勇者小隊離魔王城還有 ${WEEKS - state.week + 1} 週的路。`;
  $('weekBody').innerHTML = `${state.lastWeekNote}<p>${story}</p>
    <div class="directive"><b>魔王的指令：</b>${state.directive.text}<br><small>達成：預算 +2；沒達成：預算 -1</small></div>`;
  renderClausePicker();
  $('weekModal').classList.remove('hidden');
  renderTop();
}

function renderClausePicker() {
  const box = $('clausePicker');
  if (!state.learned.size) {
    box.innerHTML = '<p class="muted">還沒學到任何條款。被魔物鑽漏洞時，就會學到一條。</p>';
    return;
  }
  box.innerHTML = '<p><b>本週要啟用哪一條條款？</b>（一次只能一條）</p>';
  const opts = [...state.learned].map(k => ({ k, name: CLAUSES[k].name, desc: CLAUSES[k].desc }));
  opts.push({ k: null, name: '不啟用', desc: '' });
  opts.forEach(o => {
    const b = document.createElement('button');
    b.className = `clause-btn${state.active === o.k ? ' on' : ''}`;
    b.innerHTML = `<b>${o.name}</b>${o.desc ? `<span>${o.desc}</span>` : ''}`;
    b.addEventListener('click', () => { state.active = o.k; playTone(520, 0.05); renderClausePicker(); });
    box.appendChild(b);
  });
}

function startDay() {
  const di = dayIndex();
  const q = [];
  // 每個池子各抽 1 條：優先接續進行中的，不夠再開新的；某個池子沒得抽就由另一個補
  const ready = ARCS.filter(a => !state.arcs[a.id].done && state.arcs[a.id].nextDay <= di);
  const ordered = pool => {
    let list = ready.filter(a => a.pool === pool);
    if (di === 0 && pool === 'claim') list = list.filter(a => a.id === 'mimic' || a.id === 'slime');
    if (di === 0 && pool === 'event') list = list.filter(a => a.id === 'intern' || a.id === 'cat');
    const ongoing = state.rng.shuffle(list.filter(a => state.arcs[a.id].started));
    const fresh = state.rng.shuffle(list.filter(a => !state.arcs[a.id].started));
    return [...ongoing, ...fresh];
  };
  const claims = ordered('claim');
  const events = ordered('event');
  const picks = [];
  if (claims.length) picks.push(claims.shift());
  if (events.length) picks.push(events.shift());
  const spare = [...claims, ...events];
  while (picks.length < 2 && spare.length) picks.push(spare.shift());
  picks.forEach(a => q.push({ kind: 'arc', arc: a }));
  // 突襲理賠
  for (let i = 0; i < raidCount(state.m.t); i++) {
    if (!state.raidBag.length) state.raidBag = state.rng.shuffle(RAIDS);
    q.splice(state.rng.int(0, q.length), 0, { kind: 'raid', card: state.raidBag.pop() });
  }
  if (state.week === WEEKS && state.day === 4) q.push({ kind: 'finale' });
  state.queue = q;
  renderTop();
  showCard();
}

function endDay() {
  const inc = income(state.m.c);
  const name = DAY_NAMES[state.day];
  if (inc) changeMeters({ g: inc });
  const note = inc > 0 ? `保費收入 +${inc}` : '客戶太少，今天沒有保費收入';
  toast(`${name}打烊：${note}`);
  if (checkLose()) return;
  state.day += 1;
  if (state.day >= 5) { setTimeout(endWeek, 900); return; }
  setTimeout(startDay, 900);
}

function endWeek() {
  const ok = state.directive.check(state);
  changeMeters({ g: ok ? 2 : -1 });
  let note = ok
    ? '<p class="good">上週的魔王指令達成了，預算 +2。</p>'
    : '<p class="bad">上週的魔王指令沒達成。魔王扣了你的薪水，預算 -1。</p>';
  if (checkLose()) return;
  if (state.week < WEEKS) {
    changeMeters({ t: 3 });
    note += '<p>勇者們升級了，出動量 +3。</p>';
    if (checkLose()) return;
  }
  state.lastWeekNote = note;
  state.week += 1;
  startWeek();
}

// ---------- 卡片 ----------
function cardOf(item) {
  if (item.kind === 'raid') return { ...item.card, whoKey: item.card.who };
  if (item.kind === 'finale') {
    return {
      whoKey: 'king', text: '「勇者小隊打到城門口了！保險公司有什麼對策？」',
      left: { label: '號召投保魔物保衛魔王城', fx: {} },
      right: { label: '申請魔王城全額理賠', fx: {} }
    };
  }
  const a = item.arc;
  const node = a.nodes[state.arcs[a.id].node];
  return { ...node, whoKey: node.who || a.who };
}

function effective(card, side) {
  const opt = card[side];
  if (side === 'right' && card.clause && card.clause.key === state.active) {
    return { ...opt, ...card.clause, learn: null, viaClause: true, next: card.clause.next !== undefined ? card.clause.next : opt.next };
  }
  return opt;
}

function showCard() {
  if (state.over) return;
  const item = state.queue[0];
  if (!item) { endDay(); return; }
  const card = cardOf(item);
  const w = WHO[card.whoKey];
  const svg = window.DESK_PORTRAIT && window.DESK_PORTRAIT(card.whoKey, w.color);
  if (svg) { $('cardAvatar').innerHTML = svg; $('cardAvatar').style.background = ''; }
  else { $('cardAvatar').textContent = w.glyph; $('cardAvatar').style.background = w.color; }
  state.formNo = (state.formNo || 0) + 1;
  $('formNo').textContent = `No.${String(state.formNo).padStart(4, '0')}`;
  $('stamp').className = 'stamp';
  $('cardWho').textContent = w.name;
  $('cardText').textContent = card.text;
  const left = effective(card, 'left');
  const right = effective(card, 'right');
  $('leftBtn').textContent = `← ${left.label}`;
  $('rightBtn').textContent = `${right.label} →`;
  $('clauseBadge').classList.toggle('hidden', !right.viaClause);
  $('clauseBadge').textContent = right.viaClause ? `本週條款適用：${CLAUSES[card.clause.key].name}` : '';
  const kind = item.kind === 'arc' ? item.arc.pool : item.kind;
  $('kindTag').textContent = { raid: '突襲理賠', finale: '決戰', event: '魔界大小事', claim: '理賠申請' }[kind];
  $('kindTag').className = `kind-tag ${kind}`;
  $('leftBtn').disabled = false;
  $('rightBtn').disabled = false;
  $('card').className = 'card enter';
  state.busy = false;
  renderTop();
}

function choose(side) {
  if (state.busy || state.over || !$('weekModal').classList.contains('hidden')) return;
  const item = state.queue[0];
  if (!item) return;
  state.busy = true;
  $('leftBtn').disabled = true;
  $('rightBtn').disabled = true;
  showHint(null);
  const card = cardOf(item);
  const opt = effective(card, side);
  stampCard(opt);
  setTimeout(() => { $('card').className = `card ${side === 'left' ? 'out-left' : 'out-right'}`; }, 380);

  if (item.kind === 'finale') { finale(side); return; }

  changeMeters(opt.fx || {});
  if (opt.set) state.flags[opt.set] = true;
  let after = opt.after || '';
  if (opt.learn) {
    if (!state.learned.has(opt.learn)) {
      state.learned.add(opt.learn);
      state.learnedThisWeek += 1;
      after += `<span class="learn">被鑽漏洞了！學到新條款「${CLAUSES[opt.learn].name}」，下週一可以啟用。</span>`;
    } else if (state.active !== opt.learn) {
      after += `<span class="learn">你學過「${CLAUSES[opt.learn].name}」，可惜本週沒有啟用。</span>`;
    }
  }
  if (item.kind === 'arc') {
    const st = state.arcs[item.arc.id];
    st.started = true;
    if (opt.next) { st.node = opt.next; st.nextDay = dayIndex() + 1; } else st.done = true;
  }
  $('aftermath').innerHTML = after;
  const down = Object.entries(opt.fx || {}).some(([k, d]) => (k === 't' ? d > 0 : d < 0));
  playTone(down ? 330 : 560, 0.12);
  state.queue.shift();
  if (checkLose()) return;
  setTimeout(showCard, 750);
}

// 依選項內容蓋不同的章：依條款（藍）、駁回（紅）、核准（綠）、其他（棕）
function stampCard(opt) {
  const label = opt.label || '';
  let text = '已辦', cls = 'neutral';
  if (opt.viaClause) { text = '依條款'; cls = 'clause'; }
  else if (/駁回|拒|不行|不賠|退掉/.test(label)) { text = '駁回'; cls = ''; }
  else if (/理賠|賠|付錢|錄用|照收|合作|背書|出$/.test(label)) { text = '核准'; cls = 'ok'; }
  const st = $('stamp');
  st.textContent = text;
  st.className = `stamp ${cls}`;
  void st.offsetWidth;
  st.classList.add('show');
  playTone(cls === '' ? 180 : 240, 0.08, 'square', 0.06);
}

// ---------- 量表 ----------
function changeMeters(fx) {
  const changed = {};
  Object.entries(fx).forEach(([k, d]) => {
    if (!d) return;
    state.m[k] = Math.max(0, Math.min(10, state.m[k] + d));
    changed[k] = d;
  });
  renderMeters(changed);
}

function renderMeters(changed = {}) {
  ['g', 'c', 't'].forEach(k => {
    const v = state.m[k];
    $(`m-${k}`).style.width = `${v * 10}%`;
    $(`v-${k}`).textContent = v;
    const meter = $(`m-${k}`).closest('.meter');
    meter.classList.remove('flash-up', 'flash-down');
    const d = changed[k];
    if (d) meter.classList.add((k === 't' ? d < 0 : d > 0) ? 'flash-up' : 'flash-down');
  });
  const inc = income(state.m.c);
  $('e-g').textContent = '歸零就被開除';
  $('e-c').textContent = inc >= 2 ? '每天保費 +2' : inc === 1 ? '每天保費 +1（8 位以上 +2）' : '每天保費 0（客戶太少，4 位以上才有收入）';
  const rc = raidCount(state.m.t);
  $('e-t').textContent = rc ? `每天多 ${rc} 件突襲理賠・滿 10 會打進公司` : '勇者很安分（5 以上開始突襲）';
  setTimeout(() => document.querySelectorAll('.meter').forEach(m => m.classList.remove('flash-up', 'flash-down')), 700);
}

function showHint(fx) {
  ['g', 'c', 't'].forEach(k => {
    const d = fx ? (fx[k] || 0) : 0;
    $(`h-${k}`).className = `hint${d ? (Math.abs(d) >= 2 ? ' big' : ' small') : ''}`;
  });
}

function renderTop() {
  $('dayText').textContent = `第 ${state.week} 週・${DAY_NAMES[Math.min(state.day, 4)]}`;
  $('directiveText').textContent = state.directive ? `魔王指令｜${state.directive.text}` : '';
  $('activeClause').textContent = state.active ? `啟用條款｜${CLAUSES[state.active].name}` : '未啟用條款';
  $('leftToday').textContent = `今天還有 ${state.queue.length} 件`;
}

function toast(text) {
  $('aftermath').innerHTML = `<span class="night">${text}</span>`;
}

// ---------- 結束 ----------
function checkLose() {
  let kind = null;
  if (state.m.g <= 0) kind = 'fired_g';
  else if (state.m.c <= 0) kind = 'fired_c';
  else if (state.m.t >= 10) kind = 'fired_t';
  if (!kind) return false;
  state.over = true;
  setTimeout(() => ending(kind, `撐到第 ${state.week} 週${DAY_NAMES[Math.min(state.day, 4)]}。`), 900);
  return true;
}

function finale(side) {
  const { g, c, t } = state.m;
  let kind;
  if (state.flags.heroClient) kind = 'client';
  else if (t <= 2) kind = 'peace';
  else if (state.flags.isekaiHired && side === 'right') kind = 'isekai';
  else if (state.flags.kingRetire && side === 'left') kind = 'retire';
  else if (state.flags.ghostSpy && t <= 5) kind = 'sleepy';
  else if (side === 'left') kind = c >= 7 ? 'shield' : state.flags.dragonAlly ? 'dragon' : 'flee';
  else kind = g >= 6 ? 'payout' : 'broke';
  state.over = true;
  playTone(700, 0.3);
  setTimeout(() => ending(kind, '撐完了三週！'), 700);
}

function loadEndings() {
  try { return new Set(JSON.parse(localStorage.getItem(SAVE_KEY) || '[]')); } catch (_) { return new Set(); }
}

// 結局用《魔界日報》頭版呈現：小標、大標題、配圖與圖說
const NEWS = {
  fired_g: { kicker: '人事異動', head: '理賠專員因金庫見底遭撤職　即日起改任寶箱怪', pic: 'king', cap: '魔王受訪時表示：「保險公司是用來賺錢的。」' },
  fired_c: { kicker: '社會', head: '魔物集體退保　城門口抗議到深夜', pic: 'mimicUnion', cap: '寶箱怪工會在城門口舉牌抗議。' },
  fired_t: { kicker: '突發', head: '勇者打進保險公司　檔案櫃全被打開', pic: 'hero', cap: '勇者阿爾文在理賠窗口前留影。' },
  peace: { kicker: '頭條', head: '勇者困在新手村　理賠糾紛報告寫到第三週', pic: 'hero', cap: '勇者阿爾文：「表格怎麼這麼多。」' },
  client: { kicker: '頭條', head: '勇者臨陣折返　擔心打壞魔王城保費上漲', pic: 'hero', cap: '勇者阿爾文翻看自己的保單。' },
  shield: { kicker: '頭條', head: '投保魔物組人牆　「保單沒到期，魔王不能死」', pic: 'boss', cap: '骷髏將軍站在人牆第一排。' },
  dragon: { kicker: '頭條', head: '惡龍一口火　勇者小隊被吹回新手村', pic: 'dragon', cap: '惡龍巴洛斯：「記得打八折。」' },
  sleepy: { kicker: '頭條', head: '勇者在城門口睡著　魔物輕手輕腳送回家', pic: 'ghost', cap: '幽靈小姐否認與此事有關。' },
  payout: { kicker: '財經', head: '魔王城全毀　全險理賠蓋新城還加裝電梯', pic: 'king', cap: '魔王在新城的電梯前剪綵。' },
  broke: { kicker: '財經', head: '魔王城與保險公司同日倒閉', pic: 'accountant', cap: '會計骷髏：「帳本已經沒有洞可以補了。」' },
  flee: { kicker: '社會', head: '保衛魔王城只來三隻史萊姆　現已分裂成九隻申請理賠', pic: 'slime', cap: '史萊姆一家在理賠窗口前排隊。' },
  isekai: { kicker: '頭條', head: '轉生業務員城門口推銷一小時　勇者小隊決定改天再來', pic: 'isekai', cap: '轉生勇者遞出名片。' },
  retire: { kicker: '生活', head: '魔王退休開麵包店　勇者買了一條就回家', pic: 'king', cap: '魔王推薦招牌：黑麥可頌。' }
};

function ending(kind, sub) {
  const got = loadEndings();
  const isNew = !got.has(kind);
  got.add(kind);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify([...got])); } catch (_) {}
  const e = ENDINGS[kind];
  const n = NEWS[kind] || { kicker: '頭條', head: e.title, pic: 'king', cap: '' };
  state.endingKind = kind;
  $('npDate').textContent = `魔王曆 第 ${state.week} 週・${DAY_NAMES[Math.min(state.day, 4)]}`;
  $('npKicker').textContent = n.kicker;
  $('endTitle').textContent = n.head;
  const w = WHO[n.pic];
  $('npPhoto').innerHTML = (window.DESK_PORTRAIT && window.DESK_PORTRAIT(n.pic, w.color)) || '';
  $('npCaption').textContent = n.cap;
  $('endDesc').textContent = e.desc;
  const { g, c, t } = state.m;
  $('npStats').innerHTML = `<div>${sub}</div>
    <div>金庫預算　<b>${g}</b></div><div>投保魔物　<b>${c}</b></div><div>勇者出動量　<b>${t}</b></div>
    <div>學到條款　<b>${state.learned.size} / ${Object.keys(CLAUSES).length}</b></div><div>經手申請書　<b>${state.formNo || 0}</b> 份</div>`;
  $('npNew').classList.toggle('hidden', !isNew);
  renderGallery(got, kind);
  $('endModal').classList.remove('hidden');
  $('endModal').scrollTop = 0;
}

function renderGallery(got = loadEndings(), current = null) {
  const keys = Object.keys(ENDINGS);
  $('galleryCount').textContent = `已剪下 ${got.size} / ${keys.length} 則`;
  $('gallery').innerHTML = keys.map((k, i) => {
    if (!got.has(k)) return `<div class="g-item" style="--r:${(i % 3) - 1}deg">還沒剪到</div>`;
    return `<div class="g-item got${k === current ? ' now' : ''}" style="--r:${(i % 3) - 1}deg">${ENDINGS[k].title}</div>`;
  }).join('');
}

// ---------- 事件 ----------
$('leftBtn').addEventListener('click', () => choose('left'));
$('rightBtn').addEventListener('click', () => choose('right'));
['left', 'right'].forEach(side => {
  const btn = $(`${side}Btn`);
  btn.addEventListener('mouseenter', () => {
    const item = state.queue[0];
    if (!item || state.busy || item.kind === 'finale') return;
    showHint(effective(cardOf(item), side).fx);
    $('card').className = `card tilt-${side}`;
  });
  btn.addEventListener('mouseleave', () => { showHint(null); if (!state.busy) $('card').className = 'card'; });
});
document.addEventListener('keydown', e => {
  if (!$('introModal').classList.contains('hidden')) return;
  if (e.key === 'ArrowLeft') choose('left');
  if (e.key === 'ArrowRight') choose('right');
});
$('introBtn').addEventListener('click', () => $('introModal').classList.add('hidden'));
$('weekGoBtn').addEventListener('click', () => {
  $('weekModal').classList.add('hidden');
  $('aftermath').innerHTML = '';
  startDay();
});
$('againBtn').addEventListener('click', initGame);
renderGallery();
$('introGallery').textContent = `人事檔案：剪報 ${loadEndings().size} / ${Object.keys(ENDINGS).length} 則`;

if (new URLSearchParams(location.search).has('debug')) {
  window.__desk = {
    state: () => state, choose, cardOf, effective, ending,
    go: () => $('weekGoBtn').click(),
    resetEndings: () => localStorage.removeItem(SAVE_KEY)
  };
}

initGame();
})();
