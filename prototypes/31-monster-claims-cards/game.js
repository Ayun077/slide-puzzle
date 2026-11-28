// 《魔物保險公司：理賠窗口》試玩原型（一週）
// - 每張卡是一位上門的角色＋一句申請，只有左右兩個選擇。
// - 三條量表（魔王的預算、魔物士氣、冒險者公會關係），歸零就被開除；公會關係滿格也會被當成臥底開除。
// - 前面的選擇會改變後面出現的卡（旗標）。
(() => {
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

// ---------- 角色 ----------
const WHO = {
  mimic: { name: '寶箱怪咪咪', glyph: '箱', color: '#e0b25a' },
  mimicUnion: { name: '寶箱怪工會', glyph: '箱', color: '#c9953a' },
  slime: { name: '史萊姆一家', glyph: '史', color: '#62c983' },
  boss: { name: '骷髏將軍', glyph: '骷', color: '#aab3c5' },
  dragon: { name: '惡龍巴洛斯', glyph: '龍', color: '#d65a4a' },
  tavern: { name: '哥布林酒館', glyph: '哥', color: '#93a84a' },
  guild: { name: '冒險者公會', glyph: '公', color: '#6f9fe0' },
  hero: { name: '勇者阿爾文', glyph: '勇', color: '#f0d27a' },
  king: { name: '魔王', glyph: '魔', color: '#9b6fd6' },
  imp: { name: '稽查員小惡魔', glyph: '惡', color: '#e07aa8' }
};

// fx：gold 魔王的預算、morale 魔物士氣、guild 冒險者公會關係
const DAYS = ['週一', '週二', '週三', '週四', '週五'];
const CARDS = [
  // ---- 週一 ----
  { day: 0, who: 'mimic', text: '「我今天被打開了 40 次，申請精神損失。附上我被撬開的蓋子。」',
    left: { label: '駁回', fx: { morale: -1 }, set: 'mimicDenied', after: '咪咪把自己鎖起來哭了一整晚。（終於沒人打得開了）' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, after: '咪咪感動得蓋子一開一闔。下一秒又被盜賊打開了。' } },
  { day: 0, who: 'slime', text: '「冒險者在我家門口排隊刷經驗值，草皮都被踩禿了。可以理賠嗎？」',
    left: { label: '駁回', fx: { morale: -1 }, after: '史萊姆一家默默把門口的草皮換成水泥。' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, after: '新草皮上插了一塊牌子：「請排隊，勿踐踏」。' } },
  { day: 0, who: 'guild', text: '「貴公司的客戶『骷髏將軍』本週擊倒新手冒險者 37 次。請貴公司負擔新手們的復活費。」',
    left: { label: '拒付', fx: { guild: -2 }, after: '公會布告欄貼出：「魔物保險公司拒絕負責」。' },
    right: { label: '付錢', fx: { gold: -1, guild: 1 }, after: '公會寄來一張感謝狀。魔王把它撕了。' } },
  { day: 0, who: 'boss', text: '「我的房間這週又被打爛了，這是本月第 4 次。照片我都洗好了。」',
    left: { label: '駁回', fx: { morale: -1 }, after: '骷髏將軍把照片貼滿房間。下次勇者來會先看到。' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, after: '骷髏將軍用理賠金買了新王座。週五會被打爛。' } },

  // ---- 週二 ----
  { day: 1, who: 'slime', text: '「我被打到分裂成 8 隻了。請問每一隻都可以申請理賠嗎？」',
    left: { label: '一戶只賠一份', fx: { morale: -1 }, after: '8 隻史萊姆排成一排瞪著你。很黏的那種瞪。' },
    right: { label: '每隻都賠', fx: { gold: -2, morale: 2 }, set: 'slimeEight', after: '消息傳開，魔物界掀起一陣「分裂熱」。' } },
  { day: 1, who: 'dragon', text: '「勇者偷走我 3 枚金幣。我有 10 萬枚，但那 3 枚是我最喜歡的。」',
    left: { label: '駁回', fx: { morale: -1 }, set: 'dragonAngry', after: '惡龍說牠會記住你。龍的記性很好。' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, set: 'dragonPaid', after: '惡龍把金幣放回金山上。你完全看不出差別。' } },
  { day: 1, who: 'king', text: '「本季保費收入太低。下週起保費全面調漲三成，你去跟魔物們說。」',
    left: { label: '頂回去', fx: { gold: -1, morale: 1 }, after: '魔王瞇起眼睛：「你很有種。」這可能是稱讚，也可能不是。' },
    right: { label: '照辦', fx: { gold: 2, morale: -2 }, after: '魔物們在公司門口拉布條：「保費漲、良心降」。' } },
  { day: 1, who: 'tavern', text: '「冒險者喝光 12 桶麥酒沒付錢，還說『這是隱藏寶箱裡的道具』。」',
    left: { label: '駁回', fx: { morale: -1 }, after: '酒館貼出新規定：「寶箱裡的道具，先付錢再拿」。' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, after: '哥布林們舉杯敬你。用的是冒險者沒喝完的那一桶。' } },

  // ---- 週三 ----
  { day: 2, who: 'mimicUnion', when: f => f.mimicDenied, text: '「咪咪的事我們都聽說了。全體寶箱怪罷工：從今天起，我們改當普通的箱子。」',
    left: { label: '不讓步', fx: { morale: -2, guild: 1 }, after: '冒險者們歡呼：「終於可以安心開寶箱了！」' },
    right: { label: '補發慰問金', fx: { gold: -2, morale: 2 }, after: '寶箱怪們復工了，咬人的力道比以前更有精神。' } },
  { day: 2, who: 'mimicUnion', when: f => !f.mimicDenied, text: '「咪咪說你們很講理。我們 20 隻寶箱怪想集體投保。」',
    left: { label: '婉拒（風險太高）', fx: { morale: -1 }, after: '寶箱怪工會轉頭去找了魔物互助會。' },
    right: { label: '全部收下', fx: { gold: 2 }, set: 'mimicGroup', after: '20 隻寶箱怪排隊簽約。簽完，每一隻都被盜賊打開了。' } },
  { day: 2, who: 'hero', text: '「你們的寶箱怪咬了我。我要求魔物保險公司賠償。」',
    left: { label: '我們不保勇者', fx: { guild: -1 }, after: '勇者在公會抱怨了一整個下午。' },
    right: { label: '賠你，息事寧人', fx: { gold: -1, guild: 1, morale: -1 }, after: '魔物們很不爽：「保險公司到底站哪邊？」' } },
  { day: 2, who: 'boss', text: '「我想加保『每週被打爛險』。保費月付，用骨頭付。」',
    left: { label: '拒保', fx: { morale: -1 }, after: '骷髏將軍喀啦喀啦地走了。' },
    right: { label: '承保', fx: { gold: 1 }, set: 'bossWeekly', after: '你收到一箱骨頭。會計問你這要怎麼入帳。' } },

  // ---- 週四 ----
  { day: 3, who: 'imp', text: '「報告！有魔物假裝被勇者打，其實是自己摔壞的。要全面嚴查嗎？」',
    left: { label: '全面嚴查', fx: { gold: 1, morale: -1 }, after: '查到 3 件詐保，也誤抓了 5 隻真的被打的。' },
    right: { label: '睜一隻眼閉一隻眼', fx: { gold: -1, morale: 1 }, after: '小惡魔聳聳肩：「反正錢是魔王的。」' } },
  { day: 3, who: 'dragon', when: f => f.dragonAngry, text: '「把那 3 枚金幣賠來。不然我燒掉你們公司。」',
    left: { label: '不賠', fx: { gold: -2 }, after: '檔案室燒掉一半。好消息是，那一半裡有很多還沒結案的申請。' },
    right: { label: '賠', fx: { gold: -1 }, after: '惡龍滿意地離開，順便烤熟了門口的史萊姆。（已復活）' } },
  { day: 3, who: 'dragon', when: f => !f.dragonAngry, text: '「這次勇者偷走我 4 枚金幣……好啦，其實是我自己數錯，但能不能先賠？」',
    left: { label: '不行', fx: { morale: -1 }, after: '惡龍嘆氣：「你真是個認真的保險公司。」' },
    right: { label: '先賠再說', fx: { gold: -1 }, after: '惡龍開心地又數了一次：這次少了 6 枚。' } },
  { day: 3, who: 'guild', text: '「提議合作：勇者打地城前，我們先通知你們；你們分一成保費給公會。」',
    left: { label: '拒絕', fx: { guild: -1 }, after: '公會代表聳聳肩：「那就照舊囉。」' },
    right: { label: '合作', fx: { gold: -1, guild: 2, morale: -1 }, after: '魔物們開始懷疑你是勇者那邊的人。' } },

  // ---- 週五 ----
  { day: 4, who: 'slime', when: f => f.slimeEight, text: '「我們 8 隻又合體了，但合體後好像少了一隻。請問這算死亡理賠嗎？」',
    left: { label: '不算', fx: { morale: -1 }, after: '史萊姆們決定再分裂一次，數清楚到底少了誰。' },
    right: { label: '算', fx: { gold: -1, morale: 1 }, after: '史萊姆們為那一隻辦了告別式。牠在告別式上出現了。' } },
  { day: 4, who: 'slime', when: f => !f.slimeEight, text: '「我們搬家了，新家在冒險者看不到的地方。可以降保費嗎？」',
    left: { label: '不降', fx: { gold: 1, morale: -1 }, after: '史萊姆一家搬回原本的地方，理由是「反正都要付錢」。' },
    right: { label: '降', fx: { gold: -1, morale: 1 }, after: '其他魔物聽說了，開始搶著「搬家」。' } },
  { day: 4, who: 'tavern', text: '「我們推出『勇者半價、喝到飽』，結果被吃垮了。可以理賠嗎？」',
    left: { label: '自己招來的不賠', fx: { morale: -1 }, after: '酒館改推「勇者原價、喝一杯」。冒險者全跑光了。' },
    right: { label: '理賠', fx: { gold: -1, morale: 1 }, after: '酒館用理賠金辦了「勇者半價第二彈」。' } },
  { day: 4, who: 'boss', when: f => f.bossWeekly, text: '「本週被打爛了 7 次。勇者們好像把我當練習木樁。照合約，請理賠。」',
    left: { label: '超出合約次數', fx: { morale: -2 }, after: '骷髏將軍在房門口貼了「本日公休」。勇者照樣進來了。' },
    right: { label: '照賠', fx: { gold: -3, morale: 1 }, after: '會計看著帳本，默默把骨頭箱推回你桌上。' } },
  { day: 4, who: 'boss', when: f => !f.bossWeekly, text: '「沒保險，房間又被打爛了。我能暫時搬去你們公司住嗎？」',
    left: { label: '不行', fx: { morale: -1 }, after: '骷髏將軍搬去跟史萊姆一家住了。' },
    right: { label: '住會議室吧', fx: { gold: -1, morale: 1 }, after: '會議室多了一個王座。開會變得很有壓迫感。' } }
];

const LABEL = { gold: '魔王的預算', morale: '魔物士氣', guild: '冒險者公會關係' };
const FAIL = {
  gold: { title: '💸 預算見底，被開除了', desc: '魔王看著空空的金庫：「保險公司是用來賺錢的，你知道吧？」你被調去當寶箱怪。' },
  morale: { title: '👾 魔物集體退保，被開除了', desc: '魔物們在城門口舉牌：「魔物保險公司只收錢不賠錢」。魔王覺得很丟臉。' },
  guild: { title: '⚔️ 公會派勇者來打保險公司', desc: '冒險者公會把你們列為「討伐目標」。勇者把公司的檔案櫃一個一個打開了。' },
  guildMax: { title: '🕵️ 被懷疑是勇者的臥底', desc: '你跟冒險者公會實在太好了。魔王：「你是不是領兩份薪水？」' }
};

// ---------- 狀態 ----------
let state = null;

function initGame() {
  state = { m: { gold: 6, morale: 6, guild: 6 }, flags: {}, deck: [], i: 0, busy: false, over: false };
  state.deck = CARDS;
  $('endModal').classList.add('hidden');
  renderMeters();
  showCard();
}

function nextCard() {
  while (state.i < state.deck.length) {
    const c = state.deck[state.i];
    if (!c.when || c.when(state.flags)) return c;
    state.i += 1;
  }
  return null;
}

function renderMeters(changed = {}) {
  Object.keys(state.m).forEach(k => {
    const v = state.m[k];
    const bar = $(`m-${k}`);
    bar.style.width = `${v * 10}%`;
    const meter = bar.closest('.meter');
    meter.classList.remove('flash-up', 'flash-down');
    if (changed[k] > 0) meter.classList.add('flash-up');
    if (changed[k] < 0) meter.classList.add('flash-down');
  });
  setTimeout(() => document.querySelectorAll('.meter').forEach(m => m.classList.remove('flash-up', 'flash-down')), 700);
}

function showHint(fx) {
  ['gold', 'morale', 'guild'].forEach(k => {
    const d = fx ? (fx[k] || 0) : 0;
    $(`h-${k}`).className = `hint${d ? (Math.abs(d) >= 2 ? ' big' : ' small') : ''}`;
  });
}

function showCard() {
  const c = nextCard();
  if (!c) { finish(); return; }
  const w = WHO[c.who];
  $('dayText').textContent = DAYS[c.day];
  $('cardAvatar').textContent = w.glyph;
  $('cardAvatar').style.background = w.color;
  $('cardWho').textContent = w.name;
  $('cardText').textContent = c.text;
  $('leftBtn').textContent = `← ${c.left.label}`;
  $('rightBtn').textContent = `${c.right.label} →`;
  $('leftBtn').disabled = false;
  $('rightBtn').disabled = false;
  const card = $('card');
  card.className = 'card';
  state.busy = false;
}

function choose(side) {
  if (state.busy || state.over) return;
  const c = nextCard();
  if (!c) return;
  state.busy = true;
  const opt = c[side];
  const changed = {};
  Object.entries(opt.fx).forEach(([k, d]) => {
    state.m[k] = Math.max(0, Math.min(10, state.m[k] + d));
    changed[k] = d;
  });
  if (opt.set) state.flags[opt.set] = true;
  renderMeters(changed);
  showHint(null);
  $('aftermath').textContent = opt.after;
  $('leftBtn').disabled = true;
  $('rightBtn').disabled = true;
  $('card').className = `card ${side === 'left' ? 'out-left' : 'out-right'}`;
  const down = Object.values(opt.fx).some(d => d < 0);
  playTone(down ? 330 : 560, 0.12);
  state.i += 1;

  const dead = ['gold', 'morale', 'guild'].find(k => state.m[k] <= 0);
  if (dead || state.m.guild >= 10) {
    state.over = true;
    setTimeout(() => lose(dead || 'guildMax'), 900);
    return;
  }
  setTimeout(showCard, 650);
}

function lose(kind) {
  playTone(150, 0.4, 'sawtooth');
  const f = FAIL[kind];
  const c = state.deck[state.i - 1];
  $('endTitle').textContent = f.title;
  $('endDesc').innerHTML = `${f.desc}<br><br>撐到了：<b>${DAYS[c.day]}</b>，處理了 ${countHandled()} 件申請。`;
  $('endModal').classList.remove('hidden');
}

function countHandled() {
  let n = 0;
  for (let i = 0; i < state.i; i++) { const c = state.deck[i]; if (!c.when || c.when(state.flags)) n += 1; }
  return n;
}

function finish() {
  state.over = true;
  const { gold, morale, guild } = state.m;
  let title;
  let desc;
  if (gold >= 6 && morale <= 3) { title = '😈 魔王的愛將（魔物的公敵）'; desc = '金庫滿滿，魔物們在背後叫你「吸血鬼」。真正的吸血鬼表示不滿。'; }
  else if (morale >= 7 && gold <= 3) { title = '👾 魔物之友（魔王的眼中釘）'; desc = '魔物們把你的畫像掛在地城入口。魔王把你的薪水砍了一半。'; }
  else if (guild >= 7) { title = '🤝 公會的好朋友'; desc = '冒險者公會送你一張「榮譽冒險者」證書。你把它藏在抽屜最深處。'; }
  else { title = '📋 平安撐過第一週'; desc = '各方都有點不滿，但也都還能接受。這大概就是保險業吧。'; }
  $('endTitle').textContent = title;
  $('endDesc').innerHTML = `${desc}<br><br>💰 預算 ${gold}／👾 士氣 ${morale}／⚔️ 公會 ${guild}<br><small>（試玩版只有一週。下週預告：寶箱怪工會、分裂熱、惡龍的金幣保衛戰。）</small>`;
  $('endModal').classList.remove('hidden');
  playTone(700, 0.25);
}

// ---------- 事件 ----------
$('leftBtn').addEventListener('click', () => choose('left'));
$('rightBtn').addEventListener('click', () => choose('right'));
['left', 'right'].forEach(side => {
  const btn = $(`${side}Btn`);
  btn.addEventListener('mouseenter', () => {
    const c = nextCard();
    if (!c || state.busy) return;
    showHint(c[side].fx);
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
$('againBtn').addEventListener('click', initGame);

if (new URLSearchParams(location.search).has('debug')) {
  window.__cards = { state: () => state, choose, next: nextCard };
}

initGame();
})();
