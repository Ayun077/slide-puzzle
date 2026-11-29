// 《魔物保險公司：理賠窗口》第三版
// - 三條量表：預算（歸零被開除）、投保魔物（決定保費收入）、勇者出動量（決定突襲理賠，滿 10 被打進公司）。
// - 每天打烊：保費收入減掉營運成本（薪水），客戶太少會倒賠。
// - 每局只抽一部分故事線（保險 9 條＋大小事 9 條），每週一有一則《魔界日報》新聞改變規則，每局隨機三個「本局委託」。
// - 故事線的前一張卡會決定下一張；卡片上會寫「上回」是誰、你選了什麼，讓玩家看見因果。
// - 條款被鑽過漏洞才學得到；每週啟用一條要付出代價（條款變嚴，有魔物退保）。
// - 第三週週五勇者打到魔王城，依量表、旗標與最後的選擇進入結局；結局用《魔界日報》頭版呈現，並給考績。
(() => {
// ---------- 多語言：繁中原文就是 key，翻譯放在 i18n/*.js（window.DESK_I18N） ----------
const LANGS = { 'zh-Hant': '繁體中文', 'zh-Hans': '简体中文', en: 'English', ja: '日本語', ko: '한국어' };
const LANG_KEY = 'monsterDesk.lang';
const LANG = (() => {
  let saved = new URLSearchParams(location.search).get('lang');
  try { saved = saved || localStorage.getItem(LANG_KEY); } catch (_) {}
  if (saved && LANGS[saved]) return saved;
  const n = (typeof navigator !== 'undefined' && navigator.language || '').toLowerCase();
  if (!n || n.startsWith('zh')) return /cn|sg|hans/.test(n) ? 'zh-Hans' : 'zh-Hant';
  if (n.startsWith('ja')) return 'ja';
  if (n.startsWith('ko')) return 'ko';
  return 'en';
})();
const DICT = LANG === 'zh-Hant' ? null : ((window.DESK_I18N || {})[LANG] || null);
const HAS_CJK = /[\u3400-\u9fff]/;
// T('第 {0} 週', 2)：先查翻譯，再把 {0}、{1}… 換成參數
function T(s, ...args) {
  let r = (DICT && DICT[s]) || s;
  args.forEach((v, i) => { r = r.split(`{${i}}`).join(v); });
  return r;
}
// 蓋章種類要用中文原文判斷（翻譯後就看不出來了）
function stampOf(label) {
  if (/駁回|拒|不行|不賠|退掉/.test(label)) return 'deny';
  if (/理賠|賠|付錢|錄用|照收|合作|背書|出$/.test(label)) return 'ok';
  return 'neutral';
}
// 把資料裡的中文字串全部換成目前語言（id、角色 key 這類識別用的欄位不換）
const KEEP = new Set(['id', 'who', 'whoKey', 'key', 'next', 'set', 'learn', 'need', 'unlock', 'pic', 'glyph', 'color', 'kind', 'pool', 'k']);
function L(o, k) {
  if (typeof o === 'string') return KEEP.has(k) || !HAS_CJK.test(o) ? o : T(o);
  if (Array.isArray(o)) return o.map(x => L(x));
  if (o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype) {
    const r = {};
    if (typeof o.label === 'string' && !o.stamp) r.stamp = stampOf(o.label);
    for (const [kk, v] of Object.entries(o)) r[kk] = typeof v === 'function' ? v : L(v, kk);
    return r;
  }
  return o;
}
// 網頁上寫死的文字（index.html）
function localizeDom(root) {
  if (!DICT) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    const raw = n.nodeValue, key = raw.trim();
    if (key && HAS_CJK.test(key)) n.nodeValue = raw.replace(key, T(key));
  });
  root.querySelectorAll('[title]').forEach(el => { if (HAS_CJK.test(el.title)) el.title = T(el.title); });
  root.querySelectorAll('[aria-label]').forEach(el => { const v = el.getAttribute('aria-label'); if (HAS_CJK.test(v)) el.setAttribute('aria-label', T(v)); });
}

const DATA = L(window.DESK_DATA);
const EV = L(window.DESK_EVENTS || { WHO: {}, EVENTS: [], ENDINGS: {} });
const { CLAUSES, RAIDS, DIRECTIVES } = DATA;
const WHO = { ...DATA.WHO, ...EV.WHO };
const ARCS = [...DATA.ARCS.map(a => ({ ...a, pool: 'claim' })), ...EV.EVENTS.map(a => ({ ...a, pool: 'event' }))];
const { fired_g, fired_c, fired_t, ...restEndings } = DATA.ENDINGS;
const ENDINGS = { fired_g, fired_c, fired_t, ...EV.ENDINGS, ...restEndings };
const { makeRng } = window.ProtoAI;
const $ = id => document.getElementById(id);

const portrait = (key, mood) => (window.DESK_PORTRAIT && WHO[key] && window.DESK_PORTRAIT(key, WHO[key].color, undefined, mood)) || '';

let audioCtx = null;
// ---------- 背景音樂（Google Flow Music 產生，檔案放在 music/） ----------
// paper：開場、週一早報、結局的報紙畫面；desk：第一、二週上班；tense：第三週（勇者快到了）
const MUSIC_SRC = { paper: './music/paper.mp3', desk: './music/desk.mp3', tense: './music/tense.mp3' };
const MUSIC_KEY = 'monsterDesk.music';
const VOL_KEY = 'monsterDesk.volume';
const SFX_KEY = 'monsterDesk.sfx';
const store = { get: k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} } };
const music = {
  on: store.get(MUSIC_KEY) !== 'off', name: null, el: null, started: false,
  vol: Math.max(0, Math.min(100, Number(store.get(VOL_KEY) ?? 40))) / 100,
  sfx: store.get(SFX_KEY) !== 'off'
};
function fadeTo(el, target, ms, done) {
  if (!el) { if (done) done(); return; }
  const from = el.volume, t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / ms);
    el.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k < 1) requestAnimationFrame(step); else if (done) done();
  };
  requestAnimationFrame(step);
}
function setMusic(name) {
  if (music.name === name) return;
  music.name = name;
  if (!music.started || !music.on || typeof Audio === 'undefined') return;
  const old = music.el;
  fadeTo(old, 0, 700, () => old && old.pause());
  const el = new Audio(MUSIC_SRC[name]);
  el.loop = true; el.volume = 0;
  el.play().then(() => fadeTo(el, music.vol, 900)).catch(() => {});
  music.el = el;
}
// 瀏覽器要等玩家第一次點擊後才能播放聲音
function startMusic() {
  if (music.started) return;
  music.started = true;
  const name = music.name; music.name = null;
  if (name) setMusic(name);
}
function toggleMusic() {
  music.on = !music.on;
  store.set(MUSIC_KEY, music.on ? 'on' : 'off');
  if (!music.on) { fadeTo(music.el, 0, 300, () => music.el && music.el.pause()); music.el = null; }
  else { const name = music.name; music.name = null; setMusic(name || 'paper'); }
}

function setVolume(v) {
  music.vol = v / 100;
  store.set(VOL_KEY, String(v));
  if (music.el) music.el.volume = music.vol;
}

function playTone(freq, dur = 0.1, type = 'triangle', vol = 0.08) {
  if (!music.sfx) return;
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

const DAY_NAMES = L(['週一', '週二', '週三', '週四', '週五']);
const WEEKS = 3;
const START = { g: 10, c: 6, t: 2 };
const SAVE_KEY = 'monsterDesk.endings';
const ID_KEY = 'monsterDesk.identities';

// 開局身份：每種被開除方式第一次發生時，解鎖對應的身份，之後開場可以選
const IDENTITIES = L([
  { id: 'rookie', name: '應屆新人', desc: '沒有特別的優缺點。', fx: {} },
  { id: 'exHero', name: '前勇者', unlock: 'fired_t', desc: '勇者是老同學：勇者 −2；魔物不太信任你：魔物 −1。', fx: { t: -2, c: -1 } },
  { id: 'kin', name: '魔王的遠房親戚', unlock: 'fired_g', desc: '帶著零用錢上班：預算 +2；勇者特別想打你：勇者 +1。', fx: { g: 2, t: 1 } },
  { id: 'mimic', name: '退休寶箱怪', unlock: 'fired_c', desc: '魔物都認識你：魔物 +2；預算拿去買新鎖了：預算 −2。', fx: { c: 2, g: -2 } }
]);
function loadIds() {
  try { return new Set(['rookie', ...JSON.parse(localStorage.getItem(ID_KEY) || '[]')]); } catch (_) { return new Set(['rookie']); }
}
let pickedId = 'rookie';
const ARCS_PER_RUN = { claim: 9, event: 9 };
const METER_NAME = L({ g: '預算', c: '魔物', t: '勇者' });

// 不是魔物（員工、人類、魔王一家）的角色，不會出現在投保魔物欄
const NOT_CLIENT = new Set(['hero', 'guild', 'union', 'mayor', 'tour', 'heroMom', 'isekai', 'bard', 'merchant', 'king', 'mom', 'imp', 'accountant', 'intern', 'chef', 'crow', 'cat', 'reporter']);
const CLIENT_POOL = Object.keys(WHO).filter(k => !NOT_CLIENT.has(k) && k !== 'mimicUnion');

// ---------- 每週一的《魔界日報》新聞：改變本週規則 ----------
const WEEK_NEWS = L([
  { id: 'festival', kicker: '社會', head: '新手村舉辦勇者祭　冒險者傾巢而出', lede: '新手村今年的勇者祭比往年熱鬧，報名的冒險者排到了村口。', body: '突襲門檻降到勇者 4。', mod: { raidOffset: 1 }, pics: ['hero:happy', 'guild:smug'], bg: 'village', cap: '新手村廣場擠滿報名的冒險者。' },
  { id: 'boom', kicker: '財經', head: '魔界景氣回溫　魔物紛紛加買保險', lede: '魔界景氣回溫，魔物們手頭寬裕，紛紛替巢穴加保。', body: '每天保費 +1。', mod: { incomeBonus: 1 }, pics: ['mimic:happy', 'slime:proud'], bg: 'office', cap: '理賠窗口前排隊投保的魔物。' },
  { id: 'gold', kicker: '財經', head: '金價大漲　理賠成本跟著漲', lede: '金價一週內漲了兩成，修繕和理賠的花費都跟著漲。', body: '花預算的選項多花 1。', mod: { payExtra: 1 }, pics: ['dragon:smug'], props: ['coins'], bg: 'dungeon', cap: '惡龍巴洛斯清點金山。' },
  { id: 'recruit', kicker: '冒險', head: '冒險者公會擴大招生　新血湧入', lede: '冒險者公會降低入會門檻，一週內多了上百名新人。', body: '週一勇者 +2。', mod: { mondayT: 2 }, pics: ['guild:proud', 'hero:shock', 'union:nervous'], bg: 'village', cap: '公會招生攤位前大排長龍。' },
  { id: 'audit', kicker: '社會', head: '魔物消費者保護會成立　駁回要小心', lede: '新成立的保護會表示，將逐件檢查保險公司的駁回紀錄。', body: '讓魔物減少的選項多減 1。', mod: { denyExtra: 1 }, pics: ['mimicUnion:angry', 'imp:smug'], bg: 'castle', cap: '寶箱怪工會出席成立大會。' },
  { id: 'clean', kicker: '地方', head: '地城大掃除週　勇者找不到入口', lede: '地城管理處封閉所有入口大掃除，勇者們在外面繞了一整週。', body: '沒有突襲，但每天營運成本 +1。', mod: { noRaids: true, upkeepExtra: 1 }, pics: ['slime:nervous', 'wall:sad'], props: ['mop'], bg: 'dungeon', cap: '史萊姆一家負責拖地。' },
  { id: 'mood', kicker: '城內', head: '魔王親自巡視窗口　本週指令加碼', lede: '魔王本週將親自巡視各窗口。達成指令者另有重賞，未達成者後果自負。', body: '指令達成預算 +4，沒達成 −2。', mod: { directiveBonus: 2 }, pics: ['king:stern'], bg: 'castle', cap: '魔王在王座廳接見本報記者。' },
  { id: 'cold', kicker: '天氣', head: '寒流來襲　勇者窩在被窩裡', lede: '寒流籠罩新手村，勇者們整週不肯出門，魔物們的生意也跟著變冷。', body: '週一勇者 −2，但每天保費 −1。', mod: { mondayT: -2, incomeBonus: -1 }, pics: ['hero:sad'], props: ['blanket'], bg: 'village', snow: true, cap: '勇者阿爾文裹著棉被不出門。' }
]);

// ---------- 本局委託（每局隨機三個） ----------
const GOALS = L([
  { id: 'rich', text: '第三週週五時，預算至少 7', check: s => s.m.g >= 7 },
  { id: 'clients', text: '第三週週五時，投保魔物至少 9 位', check: s => s.m.c >= 9 },
  { id: 'calm', text: '第三週週五時，勇者出動量不超過 3', check: s => s.m.t <= 3 },
  { id: 'clauses', text: '學會至少 3 條條款', check: s => s.learned.size >= 3 },
  { id: 'orders', text: '三週的魔王指令全部達成', check: s => s.directivesDone >= 3 },
  { id: 'quiet', text: '整局的突襲理賠不超過 4 件', check: s => s.raidsSeen <= 4 },
  { id: 'dragon', text: '讓惡龍成為魔王城的盟友', need: 'dragon', check: s => !!s.flags.dragonAlly },
  { id: 'heroMom', text: '幫勇者的媽媽投保', need: 'heroMom', check: s => !!s.flags.momClient },
  { id: 'isekai', text: '錄用轉生勇者', need: 'isekai', check: s => !!s.flags.isekaiHired },
  { id: 'ghost', text: '讓幽靈小姐住進勇者的老家', need: 'ghost', check: s => !!s.flags.ghostSpy },
  { id: 'retire', text: '幫魔王規劃退休金', need: 'retire', check: s => !!s.flags.kingRetire }
]);

// ---------- 狀態 ----------
let state = null;
const mod = k => (state.news && state.news.mod[k]) || 0;

function income() { return (state.m.c >= 7 ? 2 : state.m.c >= 3 ? 1 : 0) + mod('incomeBonus'); }
function upkeep() { return 1 + mod('upkeepExtra'); }
function raidCount() {
  if (mod('noRaids')) return 0;
  const t = state.m.t + mod('raidOffset');
  return t >= 8 ? 2 : t >= 5 ? 1 : 0;
}

// 第一天可以出場的故事（開頭不需要前情、不牽涉既有保戶）；每局從這裡隨機挑，開局才不會老是同一張
const STARTERS = {
  claim: ['mimic', 'slime', 'boss', 'dragon', 'tavern', 'vampire', 'treant', 'ghost', 'trapper', 'wolf', 'dummy'],
  event: ['intern', 'cat', 'reporter', 'canteen', 'flood', 'ledger', 'tour']
};

function pickRunArcs(rng) {
  const take = (pool, must, n) => {
    const list = ARCS.filter(a => a.pool === pool);
    const first = rng.pick(list.filter(a => must.includes(a.id)));
    const rest = rng.shuffle(list.filter(a => a !== first)).slice(0, n - 1);
    return [first, ...rest];
  };
  return [...take('claim', STARTERS.claim, ARCS_PER_RUN.claim), ...take('event', STARTERS.event, ARCS_PER_RUN.event)];
}

function initGame() {
  const seed = new URLSearchParams(location.search).get('seed') || String(Date.now());
  const rng = makeRng(seed);
  const runArcs = pickRunArcs(rng);
  const ids = new Set(runArcs.map(a => a.id));
  const goals = rng.shuffle(GOALS.filter(g => !g.need || ids.has(g.need))).slice(0, 3);
  state = {
    rng, m: { ...START }, flags: {}, learned: new Set(), active: null,
    week: 1, day: 0, queue: [], over: false, busy: false,
    runArcs, goals, news: null, usedNews: [],
    arcs: Object.fromEntries(runArcs.map(a => [a.id, { node: 'start', nextDay: 0, started: false, done: false, prev: null }])),
    raidBag: [], raidsSeen: 0, directive: null, usedDirectives: [], directivesDone: 0,
    weekStart: { ...START }, learnedThisWeek: 0, lastWeekNote: '', formNo: 0,
    clients: rng.shuffle(CLIENT_POOL.filter(k => !['dragon', 'vampire', 'minotaur'].includes(k))).slice(0, START.c)
  };
  ['endModal', 'weekModal'].forEach(id => $(id).classList.add('hidden'));
  $('aftermath').innerHTML = '';
  renderGoals();
  renderMeters();
  startWeek();
}

const dayIndex = () => (state.week - 1) * 5 + state.day;

// ---------- 週與日 ----------
function startWeek() {
  const pool = DIRECTIVES.filter(d => !state.usedDirectives.includes(d));
  state.directive = state.rng.pick(pool);
  state.usedDirectives.push(state.directive);
  state.news = state.rng.pick(WEEK_NEWS.filter(n => !state.usedNews.includes(n.id)));
  state.usedNews.push(state.news.id);
  state.weekStart = { ...state.m };
  state.learnedThisWeek = 0;
  state.active = null;
  state.day = 0;
  state.queue = [];
  const n = state.news;
  $('wkDate').textContent = T('魔王曆 第 {0} 週・{1}', state.week, DAY_NAMES[0]);
  $('wkKicker').textContent = n.kicker;
  $('weekTitle').textContent = n.head;
  $('wkPhoto').innerHTML = newsPhoto(n.pics, n.bg, n.snow, n.props);
  $('wkCaption').textContent = n.cap;
  const story = state.week === WEEKS ? `<p class="warn"><b>${T('本週五，勇者打到城門口。')}</b></p>` : '';
  const bonus = 2 + mod('directiveBonus');
  $('weekBody').innerHTML = `<p>${n.lede}</p>${state.lastWeekNote}<p class="np-lead">${n.body}</p>${story}
    <div class="np-box directive"><b>${T('魔王指令')}</b>　${state.directive.text}${T('（達成：預算 +{0}）', bonus)}</div>`;
  renderClausePicker();
  $('weekModal').classList.remove('hidden');
  $('weekModal').scrollTop = 0;
  setMusic('paper');
  renderTop();
}

function renderClausePicker() {
  const box = $('clausePicker');
  if (!state.learned.size) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `<p><b>${T('啟用條款？')}</b><small>${T('（啟用會有 1 位魔物退保）')}</small></p>`;
  const opts = [...state.learned].map(k => ({ k, name: CLAUSES[k].name }));
  opts.push({ k: null, name: T('不啟用') });
  opts.forEach(o => {
    const b = document.createElement('button');
    b.className = `clause-btn${state.active === o.k ? ' on' : ''}`;
    b.innerHTML = `<b>${o.name}</b>${o.desc ? `<span>${o.desc}</span>` : ''}`;
    b.addEventListener('click', () => { state.active = o.k; playTone(520, 0.05); renderClausePicker(); });
    box.appendChild(b);
  });
}

function beginWeek() {
  const notes = [];
  if (state.active) {
    changeMeters({ c: -1 });
    const gone = (state.clientDelta.removed[0] && WHO[state.clientDelta.removed[0]].name) || T('1 位魔物');
    notes.push(T('啟用「{0}」，{1}嫌條款太嚴，退保了。', CLAUSES[state.active].name, gone));
  }
  if (mod('mondayT')) { changeMeters({ t: mod('mondayT') }); notes.push(T('{0}：勇者出動量 {1}。', state.news.head, (mod('mondayT') > 0 ? '+' : '') + mod('mondayT'))); }
  $('aftermath').innerHTML = notes.map(t => `<span class="night">${t}</span>`).join('<br>');
  if (checkLose()) return;
  startDay();
}

function startDay() {
  const di = dayIndex();
  const q = [];
  // 每個池子各抽 1 條：優先接續進行中的，不夠再開新的；某個池子沒得抽就由另一個補
  const ready = state.runArcs.filter(a => !state.arcs[a.id].done && state.arcs[a.id].nextDay <= di);
  const ordered = pool => {
    let list = ready.filter(a => a.pool === pool);
    if (di === 0) list = list.filter(a => STARTERS[pool].includes(a.id));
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
  state.rng.shuffle(picks).forEach(a => q.push({ kind: 'arc', arc: a }));
  for (let i = 0; i < raidCount(); i++) {
    if (!state.raidBag.length) state.raidBag = state.rng.shuffle(RAIDS);
    q.splice(state.rng.int(0, q.length), 0, { kind: 'raid', card: state.raidBag.pop() });
    state.raidsSeen += 1;
  }
  if (state.week === WEEKS && state.day === 4) q.push({ kind: 'finale' });
  state.queue = q;
  renderTop();
  showCard();
}

function endDay() {
  const inc = income();
  const cost = upkeep();
  const net = inc - cost;
  if (net) changeMeters({ g: net });
  const name = DAY_NAMES[state.day];
  toast(T('{0}打烊：保費收入 +{1}，薪水和營運成本 -{2}，{3}。', name, inc, cost, net >= 0 ? T('今天淨賺 {0}', net) : T('今天倒賠 {0}', -net)));
  if (checkLose()) return;
  state.day += 1;
  if (state.day >= 5) { setTimeout(endWeek, 1100); return; }
  setTimeout(startDay, 1100);
}

function judgeDirective() {
  const ok = state.directive.check(state);
  if (ok) state.directivesDone += 1;
  const bonus = 2 + mod('directiveBonus');
  const penalty = 1 + mod('directiveBonus') / 2;
  changeMeters({ g: ok ? bonus : -penalty });
  return ok
    ? `<p class="good">${T('上週指令達成：預算 +{0}', bonus)}</p>`
    : `<p class="bad">${T('上週指令沒達成：預算 -{0}', penalty)}</p>`;
}

function endWeek() {
  let note = judgeDirective();
  if (checkLose()) return;
  if (state.week < WEEKS) {
    changeMeters({ t: 2 });
    note += `<p>${T('勇者升級：出動量 +2')}</p>`;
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
      whoKey: 'king', mood: 'shock', text: T('「勇者小隊打到城門口了！保險公司有什麼對策？」'),
      left: { label: T('號召投保魔物保衛魔王城'), fx: {}, stamp: 'neutral' },
      right: { label: T('申請魔王城全額理賠'), fx: {}, stamp: 'ok' }
    };
  }
  const a = item.arc;
  const node = a.nodes[state.arcs[a.id].node];
  return { ...node, whoKey: node.who || a.who };
}

// 套用條款與本週新聞後，這個選項實際的效果
function effective(card, side) {
  let opt = card[side];
  if (side === 'right' && card.clause && card.clause.key === state.active) {
    opt = { ...opt, ...card.clause, learn: null, viaClause: true, next: card.clause.next !== undefined ? card.clause.next : opt.next };
  }
  const fx = { ...(opt.fx || {}) };
  if (fx.g < 0 && mod('payExtra')) fx.g -= mod('payExtra');
  if (fx.c < 0 && mod('denyExtra')) fx.c -= mod('denyExtra');
  return { ...opt, fx };
}

function fxText(fx) {
  const parts = ['g', 'c', 't'].filter(k => fx[k]).map(k => {
    const d = fx[k];
    const bad = k === 't' ? d > 0 : d < 0;
    return `<span class="${bad ? 'neg' : 'pos'}">${METER_NAME[k]} ${d > 0 ? '+' : '−'}${Math.abs(d)}</span>`;
  });
  return parts.length ? parts.join('') : `<span class="zero">${T('數值不變')}</span>`;
}

function showCard() {
  if (state.over) return;
  const item = state.queue[0];
  if (!item) { endDay(); return; }
  const card = cardOf(item);
  const w = WHO[card.whoKey];
  const svg = avatarSvg(card.whoKey, card.mood);
  if (svg) { $('cardAvatar').innerHTML = svg; $('cardAvatar').style.background = ''; }
  else { $('cardAvatar').textContent = w.glyph; $('cardAvatar').style.background = w.color; }
  state.formNo += 1;
  $('formNo').textContent = `No.${String(state.formNo).padStart(4, '0')}`;
  $('stamp').className = 'stamp';
  $('cardWho').textContent = w.name;
  $('cardText').textContent = card.text;
  const prev = item.kind === 'arc' && state.arcs[item.arc.id].prev;
  $('cardPrev').classList.toggle('hidden', !prev);
  $('cardPrev').textContent = prev ? T('上回　{0}・{1}', prev.who, prev.label) : '';
  const left = effective(card, 'left');
  const right = effective(card, 'right');
  const finale = item.kind === 'finale';
  $('leftBtn').innerHTML = `<span class="lbl">← ${left.label}</span>${finale ? '' : `<span class="fx">${fxText(left.fx)}</span>`}`;
  $('rightBtn').innerHTML = `<span class="lbl">${right.label} →</span>${finale ? '' : `<span class="fx">${fxText(right.fx)}</span>`}`;
  $('clauseBadge').classList.toggle('hidden', !right.viaClause);
  $('clauseBadge').textContent = right.viaClause ? T('本週條款適用：{0}', CLAUSES[card.clause.key].name) : '';
  const kind = item.kind === 'arc' ? item.arc.pool : item.kind;
  $('kindTag').textContent = T({ raid: '突襲理賠', finale: '決戰', event: '魔界大小事', claim: '理賠申請' }[kind]);
  $('kindTag').className = `kind-tag ${kind}`;
  $('leftBtn').disabled = false;
  $('rightBtn').disabled = false;
  $('card').className = 'card enter';
  state.busy = false;
  renderTop();
}

function choose(side) {
  if (state.busy || state.over || !$('weekModal').classList.contains('hidden') || !$('introModal').classList.contains('hidden')) return;
  const item = state.queue[0];
  if (!item) return;
  state.busy = true;
  $('leftBtn').disabled = true;
  $('rightBtn').disabled = true;
  showHint(null);
  const card = cardOf(item);
  const opt = effective(card, side);
  const mood = reactMood(card, stampCard(opt), opt.fx);
  if (mood !== card.mood) { const svg = avatarSvg(card.whoKey, mood); if (svg) $('cardAvatar').innerHTML = svg; }
  setTimeout(() => { $('card').className = `card ${side === 'left' ? 'out-left' : 'out-right'}`; }, 380);

  if (item.kind === 'finale') { finale(side); return; }

  changeMeters(opt.fx, card.whoKey);
  if (opt.set) state.flags[opt.set] = true;
  let after = (opt.after || '') + clientNote();
  if (opt.learn) {
    if (!state.learned.has(opt.learn)) {
      state.learned.add(opt.learn);
      state.learnedThisWeek += 1;
      after += `<span class="learn">${T('被鑽漏洞了！學到新條款「{0}」，下週一可以啟用。', CLAUSES[opt.learn].name)}</span>`;
    } else if (state.active !== opt.learn) {
      after += `<span class="learn">${T('你學過「{0}」，可惜本週沒有啟用。', CLAUSES[opt.learn].name)}</span>`;
    }
  }
  if (item.kind === 'arc') {
    const st = state.arcs[item.arc.id];
    st.started = true;
    st.prev = { who: WHO[card.whoKey].name, label: opt.label };
    if (opt.next) {
      st.node = opt.next; st.nextDay = dayIndex() + 1;
      after += `<span class="cont">${T('這件事還沒完……')}</span>`;
    } else st.done = true;
  }
  setAftermath(after);
  const down = Object.entries(opt.fx).some(([k, d]) => (k === 't' ? d > 0 : d < 0));
  playTone(down ? 330 : 560, 0.12);
  state.queue.shift();
  if (checkLose()) return;
  setTimeout(showCard, 750);
}

// 依選項內容蓋不同的章：依條款（藍）、駁回（紅）、核准（綠）、其他（棕）
function stampCard(opt) {
  const kind = opt.viaClause ? 'clause' : (opt.stamp || stampOf(opt.label || ''));
  const text = T({ clause: '依條款', deny: '駁回', ok: '核准', neutral: '已辦' }[kind]);
  const cls = { clause: 'clause', deny: '', ok: 'ok', neutral: 'neutral' }[kind];
  const st = $('stamp');
  st.textContent = text;
  st.className = `stamp ${cls}`;
  void st.offsetWidth;
  st.classList.add('show');
  playTone(cls === '' ? 180 : 240, 0.08, 'square', 0.06);
  return kind;
}

// 蓋章那一刻，申請人的表情跟著反應
function reactMood(card, kind, fx = {}) {
  const tough = ['angry', 'stern', 'smug'].includes(card.mood);
  if (card.whoKey === 'king') return { ok: 'smug', deny: 'angry', clause: 'stern' }[kind] || card.mood;
  if (kind === 'ok') return 'happy';
  if (kind === 'deny') return tough ? 'angry' : 'sad';
  if (kind === 'clause') return tough ? 'angry' : 'nervous';
  // 「已辦」：看結果，魔物變多是好事，魔物退保就是被虧待了
  if ((fx.c || 0) > 0) return 'happy';
  if ((fx.c || 0) < 0) return tough ? 'angry' : 'sad';
  return card.mood;
}

// ---------- 量表與投保魔物欄 ----------
function changeMeters(fx, src = null) {
  const changed = {};
  Object.entries(fx).forEach(([k, d]) => {
    if (!d) return;
    state.m[k] = Math.max(0, Math.min(10, state.m[k] + d));
    changed[k] = d;
  });
  syncClients(src, changed.c || 0);
  renderMeters(changed);
}

// 投保魔物欄：數量永遠等於量表；增加時優先放進這張卡的魔物，減少時優先移除這張卡的魔物
// 這張卡本人以外的增減（例如魔王的事件讓別的魔物來投保）記在 clientDelta，卡片結果會寫出是誰，圖示才對得上
function syncClients(src, d) {
  const list = state.clients;
  const before = list.slice();
  state.newClient = null;
  if (d > 0 && src && CLIENT_POOL.includes(src) && !list.includes(src)) { list.push(src); state.newClient = src; }
  if (d < 0 && src && list.includes(src)) list.splice(list.indexOf(src), 1);
  while (list.length < state.m.c) {
    const pool = CLIENT_POOL.filter(k => !list.includes(k));
    const k = pool.length ? state.rng.pick(pool) : CLIENT_POOL[0];
    list.push(k);
    state.newClient = state.newClient || k;
  }
  while (list.length > state.m.c) list.splice(state.rng.int(0, list.length - 1), 1);
  state.clientDelta = {
    added: list.filter(k => !before.includes(k) && k !== src),
    removed: before.filter(k => !list.includes(k) && k !== src)
  };
}

function clientNote() {
  const dl = state.clientDelta || { added: [], removed: [] };
  const names = ks => ks.map(k => WHO[k].name).join(/^(zh|ja)/.test(LANG) ? '、' : ', ');
  let html = '';
  if (dl.added.length) html += `<span class="cl-note cl-add">${T('新保戶：{0}', names(dl.added))}</span>`;
  if (dl.removed.length) html += `<span class="cl-note cl-del">${T('退保：{0}', names(dl.removed))}</span>`;
  return html;
}

function renderClients() {
  $('clients').innerHTML = state.clients.map(k =>
    `<span class="client${k === state.newClient ? ' new' : ''}" title="${WHO[k].name}">${portrait(k)}</span>`).join('')
    || `<span class="muted">${T('沒有任何魔物投保')}</span>`;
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
  const net = income() - upkeep();
  $('e-g').textContent = T('每天打烊{0}・歸零被開除', net >= 0 ? `+${net}` : `−${-net}`);
  $('e-c').textContent = T(state.m.c >= 7 ? '保費收 2・歸零被開除' : state.m.c >= 3 ? '7 位以上保費變 2' : '3 位以下沒有保費');
  const rc = raidCount();
  $('e-t').textContent = rc ? T('每天 {0} 件突襲・滿 10 打進公司', rc) : T('5 以上開始突襲・滿 10 打進公司');
  renderClients();
  setTimeout(() => document.querySelectorAll('.meter').forEach(m => m.classList.remove('flash-up', 'flash-down')), 700);
}

function showHint(fx) {
  ['g', 'c', 't'].forEach(k => {
    const d = fx ? (fx[k] || 0) : 0;
    $(`h-${k}`).className = `hint${d ? (Math.abs(d) >= 2 ? ' big' : ' small') : ''}`;
  });
}

function renderGoals() {
  $('goalsMini').innerHTML = `<b>${T('本局委託')}</b>${state.goals.map(g => `<span>${g.text}</span>`).join('')}`;
}

function renderTop() {
  renderCalendar();
  $('directiveText').textContent = state.directive ? T('魔王指令：{0}', state.directive.text) : '';
  $('newsMini').textContent = state.news ? T('本週新聞：{0}', state.news.body) : '';
  $('activeClause').textContent = state.active ? T('啟用條款：{0}', CLAUSES[state.active].name) : '';
  $('leftToday').textContent = T('今天還有 {0} 件', state.queue.length);
}

// 右上角的小日曆：三張桌曆，每張五格（週一到週五）；過去的天蓋黑、今天紅色、最後一天畫一把劍（勇者到城門口）
function renderCalendar() {
  const today = Math.min(state.day, 4);
  let html = '';
  for (let w = 1; w <= WEEKS; w++) {
    const cls = w < state.week ? 'past' : w === state.week ? 'now' : '';
    let cells = '';
    for (let d = 0; d < 5; d++) {
      const st = w < state.week || (w === state.week && d < today) ? 'done' : (w === state.week && d === today ? 'today' : '');
      const last = w === WEEKS && d === 4;
      cells += `<i class="${st}${last ? ' last' : ''}">${last ? '<svg><use href="#i-sword"/></svg>' : ''}</i>`;
    }
    html += `<span class="cal-page ${cls}"><b></b>${cells}</span>`;
  }
  const label = T('第 {0} 週・{1}', state.week, DAY_NAMES[today]);
  const el = $('calStrip');
  el.innerHTML = html;
  el.title = label;
  el.setAttribute('aria-label', label);
}

// 結果便條高度固定：字太多時自動縮小字級，避免要捲動
function setAftermath(html) {
  const el = $('aftermath');
  el.innerHTML = html;
  el.classList.remove('tight', 'tighter');
  if (el.scrollHeight > el.clientHeight + 1) el.classList.add('tight');
  if (el.scrollHeight > el.clientHeight + 1) el.classList.add('tighter');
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
  setTimeout(() => ending(kind, T('撐到第 {0} 週{1}。', state.week, DAY_NAMES[Math.min(state.day, 4)])), 900);
  return true;
}

function finale(side) {
  judgeDirective();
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
  setTimeout(() => ending(kind, T('撐完了三週。')), 700);
}

function loadEndings() {
  try { return new Set(JSON.parse(localStorage.getItem(SAVE_KEY) || '[]')); } catch (_) { return new Set(); }
}

// ---------- 報紙配圖：橫式新聞照片（背景場景＋登場角色），印成黑白網點 ----------
const PHOTO_BG = {
  castle: '<rect width="160" height="100" fill="#cfc6b0"/><path fill="#6a6258" d="M18 100V46h10v-8h6v8h8v-14h8v14h20V34l10-12 10 12v16h20V32h8v14h8v-8h6v8h10v54z"/><path fill="#4a443c" d="M74 100V74q6-8 12 0v26z"/><rect y="92" width="160" height="8" fill="#8a8170"/>',
  village: '<rect width="160" height="100" fill="#d6cfbb"/><path fill="#7a7062" d="M6 100V62l16-14 16 14v38zM44 100V70l12-10 12 10v30zM104 100V58l18-16 18 16v42zM138 100V72l11-9 11 9v28z"/><path fill="#4e473e" d="M18 100V84h8v16zM118 100V80h8v16z"/><rect y="94" width="160" height="6" fill="#958b78"/>',
  dungeon: '<rect width="160" height="100" fill="#8d8473"/><path fill="#a59b88" d="M0 0h38v14H0zM42 0h38v14H42zM84 0h38v14H84zM126 0h34v14h-34zM20 18h38v14H20zM62 18h38v14H62zM104 18h38v14h-38zM0 36h38v14H0zM42 36h38v14H42zM84 36h38v14H84zM126 36h34v14h-34zM20 54h38v14H20zM104 54h38v14h-38z"/><rect y="86" width="160" height="14" fill="#5e574c"/>',
  office: '<rect width="160" height="100" fill="#d8d0bc"/><rect x="18" y="10" width="44" height="40" fill="#f1ebdc" stroke="#5a5246" stroke-width="3"/><path stroke="#5a5246" stroke-width="2" d="M40 10v40M18 30h44"/><path fill="#9a8f7a" d="M104 8h40v52h-40z"/><path stroke="#6a604f" stroke-width="2" d="M104 22h40M104 36h40M104 50h40"/><rect y="78" width="160" height="22" fill="#7a6a54"/><rect y="76" width="160" height="4" fill="#5a4c3a"/>',
  gate: '<rect width="160" height="100" fill="#cbc2ac"/><path fill="#6e665a" d="M0 100V30h44v-8h8v8h56v-8h8v8h44v70z"/><path fill="#3e3932" d="M56 100V60q24-26 48 0v40z"/><path stroke="#6e665a" stroke-width="2" d="M64 52v48M72 46v54M80 44v56M88 46v54M96 52v48"/><rect y="94" width="160" height="6" fill="#8a8170"/>'
};
// 漫畫符號：依表情畫在角色頭頂右側（x, y 是角色框左上角，z 是邊長）
const MOOD_FX = {
  angry: (x, y, z) => `<g transform="translate(${x + z * .8} ${y + z * .12}) scale(${z / 60})" stroke="#c0392b" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-6 -2 q4 0 4 -4 M2 -6 q0 4 4 4 M6 2 q-4 0 -4 4 M-2 6 q0 -4 -4 -4"/></g>`,
  stern: (x, y, z) => `<g transform="translate(${x + z * .5} ${y + z * .02}) scale(${z / 60})" stroke="#2b2118" stroke-width="2" stroke-linecap="round"><path d="M-14 -2 l-4 -5 M0 -5 v-6 M14 -2 l4 -5"/></g>`,
  nervous: (x, y, z) => `<path transform="translate(${x + z * .82} ${y + z * .24}) scale(${z / 60})" d="M0 -7 q6 8 0 11 q-6 -3 0 -11 z" fill="#8fd0ff" stroke="#2b2118" stroke-width="1.5"/>`,
  shock: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .12}) scale(${z / 60})" fill="#2b2118"><path d="M-3 -11 h5 l-1.5 12 h-2 z"/><circle cx="-.5" cy="5" r="2.2"/><path d="M6 -8 h4 l-1.2 8 h-1.6 z"/></g>`,
  sleepy: (x, y, z) => `<g transform="translate(${x + z * .8} ${y + z * .1}) scale(${z / 60})" fill="none" stroke="#2b2118" stroke-width="2"><path d="M-4 -2 h7 l-7 8 h7"/><path d="M6 -12 h5 l-5 6 h5"/></g>`,
  happy: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .14}) scale(${z / 60})" fill="#f5d35a" stroke="#2b2118" stroke-width="1.2"><path d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/><path transform="translate(-13 7) scale(.55)" d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/></g>`,
  proud: (x, y, z) => `<g transform="translate(${x + z * .84} ${y + z * .14}) scale(${z / 60})" fill="#f5d35a" stroke="#2b2118" stroke-width="1.2"><path d="M0 -8 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/></g>`,
  sad: (x, y, z) => `<g transform="translate(${x + z * .5} ${y + z * .02}) scale(${z / 60})" stroke="#5a6a8a" stroke-width="2" stroke-linecap="round"><path d="M-10 -4 v8 M-3 -6 v10 M4 -4 v8 M11 -6 v8"/></g>`,
};
// 場景道具：畫在照片前景
const PHOTO_PROPS = {
  coins: () => [[14, 96], [22, 96], [30, 96], [18, 91], [26, 91], [22, 86], [120, 96], [128, 96], [136, 96], [144, 96], [124, 91], [132, 91], [140, 91], [128, 86], [136, 86], [132, 81]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.5" fill="#f5d35a" stroke="#2b2118" stroke-width="1"/>`).join(''),
  blanket: () => `<path d="M42 100 Q42 84 60 80 Q80 88 100 80 Q118 84 118 100 Z" fill="#e2556b" stroke="#2b2118" stroke-width="1.5"/><path d="M52 90 h56" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>`,
  mop: () => `<ellipse cx="70" cy="97" rx="40" ry="3" fill="#8fd0ff" opacity=".7"/><path d="M152 34 L132 90" stroke="#8a5a3a" stroke-width="3"/><path d="M122 88 h20 l4 9 h-28 z" fill="#d8ccb0" stroke="#2b2118" stroke-width="1.2"/>`,
  papers: () => [[8, 84, -14], [26, 90, 10], [44, 80, -6], [104, 86, 16], [124, 80, -10], [142, 90, 8]]
    .map(([x, y, r]) => `<rect x="${x}" y="${y}" width="14" height="10" fill="#fff" stroke="#2b2118" stroke-width="1" transform="rotate(${r} ${x + 7} ${y + 5})"/><path d="M${x + 3} ${y + 4} h8 M${x + 3} ${y + 7} h6" stroke="#2b2118" stroke-width=".8" transform="rotate(${r} ${x + 7} ${y + 5})"/>`).join(''),
  fire: () => `<path d="M0 58 Q34 46 46 62 Q34 74 0 78 Z" fill="#ffb03b" stroke="#2b2118" stroke-width="1.2"/><path d="M0 63 Q22 56 32 66 Q22 72 0 73 Z" fill="#ffe27a"/>`,
  ribbon: () => `<path d="M0 74 Q40 82 80 74 Q120 82 160 74" fill="none" stroke="#c0392b" stroke-width="4"/><path d="M74 68 l6 6 l6 -6 l-2 14 l-4 -6 l-4 6 z" fill="#c0392b" stroke="#2b2118" stroke-width="1"/>`,
  bread: () => `<rect x="114" y="78" width="38" height="22" fill="#a5643a" stroke="#2b2118" stroke-width="1.2"/><path d="M118 78 q6 -8 12 0 q6 -8 12 0 q6 -8 8 0" fill="#f0c890" stroke="#2b2118" stroke-width="1.2"/><path d="M8 84 q12 -10 26 0 q-12 8 -26 0 z" fill="#e0a86a" stroke="#2b2118" stroke-width="1.2"/>`,
};
// 申請書上的頭像：角色加上表情符號
function avatarSvg(key, mood) {
  const svg = portrait(key, mood);
  if (!svg || !MOOD_FX[mood]) return svg;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svg.replace('<svg viewBox', '<svg x="0" y="0" width="100" height="100" viewBox')}${MOOD_FX[mood](0, 2, 96)}</svg>`;
}
function newsPhoto(pics, bg = 'castle', snow = false, props = []) {
  const n = pics.length;
  const size = n === 1 ? 76 : n === 2 ? 60 : 50;
  const gap = n === 1 ? 0 : 160 / (n + 1);
  const figs = pics.map((p, i) => {
    const [k, mood] = p.split(':');
    const cx = n === 1 ? 80 : gap * (i + 1);
    // 多人照片高低錯開一點，不要排成一直線
    const x = cx - size / 2, y = 100 - size - 2 - (n > 1 && i % 2 ? 6 : 0);
    const fig = portrait(k, mood).replace('<svg viewBox', `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox`);
    return fig + (MOOD_FX[mood] ? MOOD_FX[mood](x, y, size) : '');
  }).join('');
  const front = (props || []).map(p => PHOTO_PROPS[p] ? PHOTO_PROPS[p]() : '').join('');
  const flakes = snow ? Array.from({ length: 24 }, (_, i) => `<rect x="${(i * 37) % 158}" y="${(i * 23) % 90}" width="2" height="2" fill="#fff"/>`).join('') : '';
  return `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${PHOTO_BG[bg] || PHOTO_BG.castle}${figs}${front}${flakes}</svg>`;
}

// 結局用《魔界日報》頭版呈現：小標、大標題、配圖與圖說
const NEWS = L({
  fired_g: { kicker: '人事異動', head: '理賠專員因金庫見底遭撤職　即日起改任寶箱怪', pics: ['king:angry'], bg: 'castle', cap: '魔王受訪時表示：「保險公司是用來賺錢的。」' },
  fired_c: { kicker: '社會', head: '魔物集體退保　城門口抗議到深夜', pics: ['mimicUnion:angry', 'mimic:sad'], bg: 'gate', cap: '寶箱怪工會在城門口舉牌抗議。' },
  fired_t: { kicker: '突發', head: '勇者打進保險公司　檔案櫃全被打開', pics: ['hero:happy'], bg: 'office', cap: '勇者阿爾文在理賠窗口前留影。' },
  peace: { kicker: '頭條', head: '勇者困在新手村　理賠糾紛報告寫到第三週', pics: ['hero:nervous'], props: ['papers'], bg: 'village', cap: '勇者阿爾文：「表格怎麼這麼多。」' },
  client: { kicker: '頭條', head: '勇者臨陣折返　擔心打壞魔王城保費上漲', pics: ['hero:shock'], props: ['papers'], bg: 'gate', cap: '勇者阿爾文翻看自己的保單。' },
  shield: { kicker: '頭條', head: '投保魔物組人牆　「保單沒到期，魔王不能死」', pics: ['boss:stern', 'slime:angry', 'golem'], bg: 'gate', cap: '骷髏將軍站在人牆第一排。' },
  dragon: { kicker: '頭條', head: '惡龍一口火　勇者小隊被吹回新手村', pics: ['dragon:happy'], props: ['fire'], bg: 'gate', cap: '惡龍巴洛斯：「記得打八折。」' },
  sleepy: { kicker: '頭條', head: '勇者在城門口睡著　魔物輕手輕腳送回家', pics: ['ghost:smug', 'hero:sleepy'], bg: 'gate', cap: '幽靈小姐否認與此事有關。' },
  payout: { kicker: '財經', head: '魔王城全毀　全險理賠蓋新城還加裝電梯', pics: ['king:proud'], props: ['ribbon'], bg: 'castle', cap: '魔王在新城的電梯前剪綵。' },
  broke: { kicker: '財經', head: '魔王城與保險公司同日倒閉', pics: ['accountant:sad'], props: ['papers'], bg: 'office', cap: '會計骷髏：「帳本已經沒有洞可以補了。」' },
  flee: { kicker: '社會', head: '保衛魔王城只來三隻史萊姆　現已分裂成九隻申請理賠', pics: ['slime:nervous', 'slime:shock', 'slime:sad'], bg: 'gate', cap: '史萊姆一家在理賠窗口前排隊。' },
  isekai: { kicker: '頭條', head: '轉生業務員城門口推銷一小時　勇者小隊決定改天再來', pics: ['isekai:happy', 'hero:nervous'], bg: 'gate', cap: '轉生勇者遞出名片。' },
  retire: { kicker: '生活', head: '魔王退休開麵包店　勇者買了一條就回家', pics: ['king:happy'], props: ['bread'], bg: 'village', cap: '魔王推薦招牌：黑麥可頌。' }
});

function grade(kind, stars) {
  if (kind.startsWith('fired')) return T('丁（被開除）');
  return T(['丙', '乙', '甲', '特優'][stars]);
}

function ending(kind, sub) {
  const got = loadEndings();
  const isNew = !got.has(kind);
  got.add(kind);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify([...got])); } catch (_) {}
  const e = ENDINGS[kind];
  const n = NEWS[kind] || { kicker: T('頭條'), head: e.title, pics: ['king'], bg: 'castle', cap: '' };
  state.endingKind = kind;
  const unlocked = loadIds();
  const newId = IDENTITIES.find(i => i.unlock === kind && !unlocked.has(i.id));
  if (newId) { unlocked.add(newId.id); try { localStorage.setItem(ID_KEY, JSON.stringify([...unlocked])); } catch (_) {} }
  const unlockNote = newId ? `<div class="np-unlock">${T('解鎖新身份：')}<b>${newId.name}</b>　${newId.desc}</div>` : '';
  const done = state.goals.map(g => ({ g, ok: !kind.startsWith('fired') && g.check(state) }));
  const stars = done.filter(d => d.ok).length;
  state.grade = grade(kind, stars);
  $('npDate').textContent = T('魔王曆 第 {0} 週・{1}', state.week, DAY_NAMES[Math.min(state.day, 4)]);
  $('npKicker').textContent = n.kicker;
  $('endTitle').textContent = n.head;
  $('npPhoto').innerHTML = newsPhoto(n.pics, n.bg, false, n.props);
  $('npCaption').textContent = n.cap;
  $('endDesc').textContent = e.desc;
  const { g, c, t } = state.m;
  $('npStats').innerHTML = `<div>${sub}</div>
    <div>${METER_NAME.g} <b>${g}</b>・${METER_NAME.c} <b>${c}</b>・${METER_NAME.t} <b>${t}</b></div>
    <div class="np-goals">${done.map(d => `<div>${d.ok ? '■' : '□'} ${d.g.text}</div>`).join('')}</div>
    <div class="np-grade">${T('年度考績')}　<b>${state.grade}</b></div>${unlockNote}`;
  $('npNew').classList.toggle('hidden', !isNew);
  renderGallery(got, kind);
  $('endModal').classList.remove('no-anim');
  setScrap(false);
  $('endModal').classList.remove('hidden');
  setMusic('paper');
}

function renderGallery(got = loadEndings(), current = null) {
  const keys = Object.keys(ENDINGS);
  $('galleryCount').textContent = T('已剪下 {0} / {1} 則', got.size, keys.length);
  $('gallery').innerHTML = keys.map((k, i) => {
    if (!got.has(k)) return `<div class="g-item"><i>?</i><span>${T('還沒剪到')}</span></div>`;
    return `<div class="g-item got${k === current ? ' now' : ''}" style="--r:${(i % 3) - 1}deg"><i>${i + 1}</i><span>${ENDINGS[k].title}</span></div>`;
  }).join('');
}
// 結局畫面：點剪報簿翻開／收起（翻開時報紙收起來，換成每則結局的標題）
function setScrap(open) {
  $('endModal').classList.toggle('scrap-open', open);
  $('scrapArrow').textContent = open ? T('收起') : T('翻開');
}
$('scrapToggle').addEventListener('click', () => { $('endModal').classList.add('no-anim'); setScrap(!$('endModal').classList.contains('scrap-open')); playTone(520, 0.05); });
$('gallery').addEventListener('click', () => { $('endModal').classList.add('no-anim'); setScrap(true); });

// 報紙不捲動：內容比畫面高就整張等比縮小，置中擺好
function fitPaper(m) {
  const w = m.querySelector('.paper-wrap');
  if (!w || m.classList.contains('hidden')) return;
  const cs = getComputedStyle(m);
  const avail = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const h = w.offsetHeight, s = Math.min(1, avail / h);
  w.style.transform = s < 1 ? `scale(${s.toFixed(3)})` : '';
  w.style.marginTop = `${Math.max(0, (avail - h * s) / 2)}px`;
}
document.querySelectorAll('.paper-modal').forEach(m => {
  const ro = new ResizeObserver(() => fitPaper(m));
  ro.observe(m); ro.observe(m.querySelector('.paper-wrap'));
  new MutationObserver(() => fitPaper(m)).observe(m, { attributes: true, attributeFilter: ['class'] });
});

// ---------- 開場 ----------
function renderIntro() {
  $('introPhoto').innerHTML = newsPhoto(['king:stern'], 'office');
  $('introGoals').innerHTML = state.goals.map(g => `<div>□ ${g.text}</div>`).join('');
  const ids = IDENTITIES.filter(i => loadIds().has(i.id));
  if (!ids.some(i => i.id === pickedId)) pickedId = 'rookie';
  $('introIds').classList.toggle('hidden', ids.length < 2);
  $('introIds').innerHTML = ids.length < 2 ? '' : `<div class="np-box-title">${T('應徵身份')}</div>` + ids.map(i =>
    `<button class="clause-btn${i.id === pickedId ? ' on' : ''}" data-id="${i.id}"><b>${i.name}</b><span>${i.desc}</span></button>`).join('');
  $('introIds').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { pickedId = b.dataset.id; renderIntro(); }));
  $('introGallery').textContent = T('剪報簿：已剪下 {0} / {1} 則', loadEndings().size, Object.keys(ENDINGS).length);
}

// ---------- 輸入 ----------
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
  if (e.key === 'ArrowLeft') choose('left');
  if (e.key === 'ArrowRight') choose('right');
});
$('introBtn').addEventListener('click', () => {
  const idf = IDENTITIES.find(i => i.id === pickedId).fx;
  if (Object.keys(idf).length) { changeMeters(idf); state.weekStart = { ...state.m }; }
  state.identity = pickedId;
  $('introModal').classList.add('hidden');
  startMusic();
});
// ---------- 設定 ----------
function renderSettings() {
  $('setMusic').textContent = music.on ? T('開') : T('關');
  $('setMusic').classList.toggle('off', !music.on);
  $('setSfx').textContent = music.sfx ? T('開') : T('關');
  $('setSfx').classList.toggle('off', !music.sfx);
  $('setVol').value = Math.round(music.vol * 100);
  $('setRestart').textContent = T('重新開始這一局');
  $('setRestart').dataset.armed = '';
}
$('gearBtn').addEventListener('click', () => { renderSettings(); $('setModal').classList.remove('hidden'); playTone(520, 0.05); });
$('setClose').addEventListener('click', () => $('setModal').classList.add('hidden'));
$('setModal').addEventListener('click', e => { if (e.target === $('setModal')) $('setModal').classList.add('hidden'); });
$('setMusic').addEventListener('click', () => { startMusic(); toggleMusic(); renderSettings(); });
$('setSfx').addEventListener('click', () => { music.sfx = !music.sfx; store.set(SFX_KEY, music.sfx ? 'on' : 'off'); renderSettings(); playTone(520, 0.05); });
$('setVol').addEventListener('input', e => setVolume(Number(e.target.value)));
// 重新開始要按兩次，避免誤觸
$('setRestart').addEventListener('click', () => {
  const b = $('setRestart');
  if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = T('再按一次確認'); return; }
  $('setModal').classList.add('hidden');
  initGame(); renderIntro(); $('introModal').classList.remove('hidden');
  setMusic('paper');
});
// 玩家第一次點任何地方就開始播放（例如在開場報紙上捲動、點身份）
document.addEventListener('pointerdown', startMusic, { once: true });
$('weekGoBtn').addEventListener('click', () => {
  $('weekModal').classList.add('hidden');
  setMusic(state.week === WEEKS ? 'tense' : 'desk');
  $('aftermath').innerHTML = '';
  beginWeek();
});
$('againBtn').addEventListener('click', () => { initGame(); renderIntro(); $('introModal').classList.remove('hidden'); });
renderGallery();

if (new URLSearchParams(location.search).has('debug')) {
  window.__desk = {
    state: () => state, choose, cardOf, effective, ending,
    go: () => $('weekGoBtn').click(),
    resetEndings: () => localStorage.removeItem(SAVE_KEY), pickId: id => { pickedId = id; }
  };
}

// 固定 450×800 的畫面，依視窗等比縮放（手機版同樣是 9:16）
function fitFrame() {
  const s = Math.min(innerWidth / 450, innerHeight / 800);
  document.documentElement.style.setProperty('--s', s);
}
addEventListener('resize', fitFrame);
fitFrame();

// 語言選單（開場報紙）
document.documentElement.lang = LANG;
localizeDom(document.body);
document.title = T(document.title);
['langSel', 'setLang'].forEach(id => {
  $(id).innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === LANG ? ' selected' : ''}>${v}</option>`).join('');
  $(id).addEventListener('change', e => {
    store.set(LANG_KEY, e.target.value);
    location.reload();
  });
});

initGame();
renderIntro();
})();
