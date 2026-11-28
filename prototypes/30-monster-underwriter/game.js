// 《魔物保險公司：經營版》試玩原型（一週）
// - 週一～週三：5 位魔物來投保，玩家決定保費與排除條款；條款太嚴客戶會走。
// - 週四～週五：冒險者小隊出動（自動演出），隨機決定哪些客戶出事。
// - 週末理賠日：魔物拿申請上門，合約沒排除的項目一定會被鑽漏洞；可以照合約賠或通融全賠。
// - 週報：損益對照魔王的業績目標，加上魔物口碑。
(() => {
const { makeRng } = window.ProtoAI;
const $ = id => document.getElementById(id);

// ---------- 音效 ----------
let audioCtx = null;
function playTone(freq, dur = 0.1, type = 'triangle', vol = 0.08) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

// ---------- 資料 ----------
const CLAUSES = {
  K1: { name: '每戶只賠一份', desc: '不管被打幾次、分裂成幾隻，一戶只賠一份。' },
  K2: { name: '被打開不算損害', desc: '寶箱、門、櫃子「被打開」本身不算損害。' },
  K3: { name: '不賠精神損失', desc: '心靈受創、尊嚴受損、被看到睡臉，一律不賠。' },
  K4: { name: '不賠復活費用', desc: '被打倒後的復活費自理。' },
  K5: { name: '自己招來的不賠', desc: '自己招惹、吸引冒險者造成的損害，不賠。' }
};
const PREMIUMS = [
  { label: '便宜 80 G', value: 80 },
  { label: '標準 150 G', value: 150 },
  { label: '高價 250 G', value: 250 }
];
const MAX_TRIES = 2;
const TARGET = 300;

const CLIENTS = [
  {
    id: 'mimic', name: '寶箱怪咪咪', glyph: '箱', color: '#e0b25a',
    pitch: '「我一天被打開 40 次，每次都很痛。我想保個險。」',
    ask: { q: '你一天大概被打開幾次？', a: '「平日 40 次，週末 80 次。盜賊特別愛開我，因為他們不相信裡面真的是空的。」' },
    maxPremium: 150, maxClauses: 3, refuse: ['K2'],
    lines: {
      K2: '「被打開不算損害？那我保這個險要幹嘛！」',
      premium: '「太貴了啦，我裡面是空的，你知道吧？」',
      many: '「條款也太多了吧……你是不是不想賠？」',
      ok: '「好耶！以後被打開也不怕了！」',
      leave: '「算了，我去隔壁的魔物互助會問問看。」'
    },
    chance: 1,
    incident: {
      text: '盜賊不相信寶箱是空的，把咪咪連續打開了 6 次，最後一次還用撬棍。',
      count: 6, countWord: '次',
      items: [
        { label: '蓋子鉸鏈損壞', amount: 40, tags: ['K2'] },
        { label: '被強行打開的精神損失', amount: 120, tags: ['K2', 'K3'] }
      ],
      argue: '「每一次打開都是獨立的傷害！一共 6 次！帳單我已經乘好了！」'
    }
  },
  {
    id: 'slime', name: '史萊姆一家', glyph: '史', color: '#62c983',
    pitch: '「我家門口每天都有冒險者排隊刷經驗值……我們只是想好好過日子。」',
    ask: { q: '你們家有幾口人？', a: '「目前是 1 隻。被打的話……就不一定了。」' },
    maxPremium: 80, maxClauses: 2, refuse: ['K4'],
    lines: {
      K4: '「復活費不賠？我們一天要復活 30 次耶！」',
      premium: '「我們是史萊姆，身上連口袋都沒有……」',
      many: '「條款好多，我們看不懂……黏黏的。」',
      ok: '「謝謝你！我們全家都會記得你的（如果沒被打散的話）。」',
      leave: '「好吧……我們繼續裸保。」'
    },
    chance: 0.9,
    incident: {
      text: '新手冒險者在史萊姆家門口排隊刷經驗，史萊姆被打到分裂成 8 隻。',
      count: 8, countWord: '隻',
      items: [
        { label: '家門口草皮', amount: 30, tags: [] },
        { label: '復活費', amount: 50, tags: ['K4'] }
      ],
      argue: '「我們現在有 8 隻了，每一隻都是獨立的投保人！」'
    }
  },
  {
    id: 'boss', name: '骷髏將軍', glyph: '骷', color: '#aab3c5',
    pitch: '「我的頭目房間每週五晚上固定被打爛。我想加保。」',
    ask: { q: '房間多久被打爛一次？', a: '「照理說一週一次。實際上……這週已經第 3 次了。勇者把我當練習木樁。」' },
    maxPremium: 250, maxClauses: 3, refuse: ['K4'],
    lines: {
      K4: '「復活費是我最大的開銷！不保這個，我找別家。」',
      premium: '「這價錢，我寧可自己修。」',
      many: '「你這是保險還是免責聲明？」',
      ok: '「成交。週五見……不對，週五我會死。週六見。」',
      leave: '「哼，等我復活了再來找你算帳。」'
    },
    chance: 1,
    incident: {
      text: '勇者小隊把頭目房間打爛了 3 次（其中一次是迷路繞回來，又打了一次）。',
      count: 3, countWord: '次',
      items: [
        { label: '房間修繕', amount: 150, tags: [] },
        { label: '復活費', amount: 100, tags: ['K4'] },
        { label: '王者尊嚴受損', amount: 120, tags: ['K3'] }
      ],
      argue: '「被打爛 3 次，就是 3 張帳單。合約又沒說只賠一次。」'
    }
  },
  {
    id: 'dragon', name: '惡龍巴洛斯', glyph: '龍', color: '#d65a4a',
    pitch: '「我是很低調的龍。住在山洞裡，平常不太出門。保個基本的就好。」',
    ask: { q: '山洞裡有什麼值錢的東西嗎？', a: '「沒、沒什麼啦。就……10 萬枚金幣、一座金山，還有一塊寫著『這裡有寶藏』的招牌。」' },
    maxPremium: 250, maxClauses: 5, refuse: [],
    lines: {
      premium: '「……」',
      many: '「……」',
      ok: '「呵呵，條款寫得真仔細。（反正我也不看）」',
      leave: '「哼。」'
    },
    chance: 1,
    incident: {
      text: '勇者看到「這裡有寶藏」的招牌，衝進山洞搬走 3 箱金幣，還看到惡龍的睡臉。',
      count: 1, countWord: '次',
      items: [
        { label: '金幣 3 箱', amount: 900, tags: ['K5'] },
        { label: '被看到睡臉的精神損失', amount: 100, tags: ['K3'] }
      ],
      argue: '「那塊招牌只是裝飾！我從來沒有招惹任何人！」'
    }
  },
  {
    id: 'tavern', name: '哥布林酒館', glyph: '哥', color: '#93a84a',
    pitch: '「我們酒館很歡迎冒險者喔！生意很好，只是偶爾有人喝醉鬧事。」',
    ask: { q: '你們最近有什麼促銷嗎？', a: '「有啊！『勇者半價、喝到飽』，很划算吧？」' },
    maxPremium: 150, maxClauses: 3, refuse: ['K5'],
    lines: {
      K5: '「自己招來的不賠？我們的招牌就是『勇者半價』耶！」',
      premium: '「這價錢，我得把麥酒再摻一半的水。」',
      many: '「條款比我們的菜單還長。」',
      ok: '「乾杯！保單我貼在吧台上。」',
      leave: '「沒關係，我們酒館靠的是運氣！」'
    },
    chance: 0.6,
    incident: {
      text: '「勇者半價、喝到飽」之夜，冒險者喝光 12 桶麥酒，還把桌子當成隱藏寶箱劈開。',
      count: 1, countWord: '次',
      items: [
        { label: '麥酒 12 桶', amount: 240, tags: ['K5'] },
        { label: '被劈開的桌子', amount: 80, tags: [] },
        { label: '老闆的玻璃心', amount: 60, tags: ['K3'] }
      ],
      argue: '「是他們自己要來喝的！我們只是很好客而已！」'
    }
  }
];

const PARTY = [
  { name: '戰', color: '#c0392b' }, { name: '法', color: '#2e6fd8' },
  { name: '盜', color: '#6c4bb4' }, { name: '弓', color: '#2f9a55' }
];

// ---------- 狀態 ----------
let state = null;

function initGame() {
  const params = new URLSearchParams(location.search);
  const seed = params.get('seed') || String(Date.now());
  const rng = makeRng(seed);
  state = {
    rng, idx: 0, net: 0, rep: 50,
    premiumIdx: 1, clauses: new Set(), tries: 0, asked: false,
    contracts: {}, // id -> { premium, clauses:Set } 或 null（沒簽）
    // 出事與否在開局就決定（同一個 seed 結果相同）
    incidents: Object.fromEntries(CLIENTS.map(c => [c.id, rng.next() < c.chance])),
    claims: [], claimIdx: 0, log: []
  };
  $('reportModal').classList.add('hidden');
  ['raidView', 'claimView'].forEach(v => $(v).classList.add('hidden'));
  $('signView').classList.remove('hidden');
  $('phasePill').textContent = '週一～週三：簽約';
  renderHud();
  loadClient();
}

function renderHud() {
  $('netVal').textContent = (state.net >= 0 ? '+' : '') + state.net;
  $('netVal').style.color = state.net >= 0 ? 'var(--good)' : 'var(--bad)';
  $('repVal').textContent = state.rep;
}

function avatar(el, c) {
  el.textContent = c.glyph;
  el.style.background = c.color;
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

// ---------- 簽約 ----------
function curClient() { return CLIENTS[state.idx]; }

function loadClient() {
  const c = curClient();
  state.premiumIdx = 1;
  state.clauses = new Set();
  state.tries = 0;
  state.asked = false;
  $('clientProgress').textContent = `客戶 ${state.idx + 1} / ${CLIENTS.length}`;
  avatar($('clientAvatar'), c);
  $('clientName').textContent = c.name;
  $('clientPitch').textContent = c.pitch;
  $('askBtn').textContent = `💬 ${c.ask.q}`;
  $('askBtn').disabled = false;
  $('clientAnswer').classList.add('hidden');
  $('clientReaction').textContent = '';
  $('clientReaction').className = 'reaction';
  $('offerBtn').disabled = false;
  $('skipBtn').disabled = false;
  renderContract();
  renderSigned();
}

function renderContract() {
  const row = $('premiumRow');
  row.innerHTML = '';
  PREMIUMS.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = `btn${state.premiumIdx === i ? ' active' : ''}`;
    b.textContent = p.label;
    b.addEventListener('click', () => { state.premiumIdx = i; playTone(520, 0.05); renderContract(); });
    row.appendChild(b);
  });
  const list = $('clauseList');
  list.innerHTML = '';
  Object.entries(CLAUSES).forEach(([k, cl]) => {
    const d = document.createElement('div');
    d.className = `clause${state.clauses.has(k) ? ' on' : ''}`;
    d.innerHTML = `<input type="checkbox" ${state.clauses.has(k) ? 'checked' : ''} tabindex="-1"><div><b>${cl.name}</b><span>${cl.desc}</span></div>`;
    d.addEventListener('click', () => {
      if (state.clauses.has(k)) state.clauses.delete(k); else state.clauses.add(k);
      playTone(460, 0.04);
      renderContract();
    });
    list.appendChild(d);
  });
  $('triesText').textContent = `還可以提案 ${MAX_TRIES - state.tries} 次，被拒絕 ${MAX_TRIES} 次客戶就會走。`;
}

function renderSigned() {
  const ul = $('signedList');
  const items = CLIENTS.slice(0, state.idx).map(c => {
    const k = state.contracts[c.id];
    if (!k) return `<li class="no">${c.name}：沒簽</li>`;
    const tags = [...k.clauses].map(x => `<span class="tag">${CLAUSES[x].name}</span>`).join('') || '<span class="tag">無排除條款</span>';
    return `<li><b>${c.name}</b>　${k.premium} G<br>${tags}</li>`;
  });
  ul.innerHTML = items.join('') || '<li class="no">還沒有合約。</li>';
}

function offer() {
  const c = curClient();
  const premium = PREMIUMS[state.premiumIdx].value;
  const refused = c.refuse.find(k => state.clauses.has(k));
  let reason = null;
  if (refused) reason = c.lines[refused];
  else if (premium > c.maxPremium) reason = c.lines.premium;
  else if (state.clauses.size > c.maxClauses) reason = c.lines.many;

  const r = $('clientReaction');
  if (!reason) {
    state.contracts[c.id] = { premium, clauses: new Set(state.clauses) };
    state.net += premium;
    r.textContent = `${c.lines.ok}（保費 +${premium} G）`;
    r.className = 'reaction good';
    playTone(700, 0.15);
    finishClient();
    return;
  }
  state.tries += 1;
  shake($('clientAvatar'));
  playTone(200, 0.15, 'sine');
  if (state.tries >= MAX_TRIES) {
    state.contracts[c.id] = null;
    r.textContent = `${reason}　${c.lines.leave}`;
    r.className = 'reaction bad';
    finishClient();
  } else {
    r.textContent = reason;
    r.className = 'reaction bad';
    renderContract();
  }
}

function skip() {
  const c = curClient();
  state.contracts[c.id] = null;
  $('clientReaction').textContent = `你婉拒了${c.name}。${c.lines.leave}`;
  $('clientReaction').className = 'reaction';
  finishClient();
}

function finishClient() {
  renderHud();
  $('offerBtn').disabled = true;
  $('skipBtn').disabled = true;
  $('askBtn').disabled = true;
  setTimeout(() => {
    state.idx += 1;
    if (state.idx >= CLIENTS.length) startRaid();
    else loadClient();
  }, 1600);
}

// ---------- 勇者週 ----------
let raidTimer = null;

function startRaid() {
  $('signView').classList.add('hidden');
  $('raidView').classList.remove('hidden');
  $('phasePill').textContent = '週四～週五：冒險者出動';
  $('toClaimsBtn').classList.add('hidden');
  $('raidSkipBtn').classList.remove('hidden');
  const map = $('raidMap');
  map.innerHTML = CLIENTS.map(c => `<div class="spot" id="spot-${c.id}" style="background:${c.color}">
    <span class="glyph">${c.glyph}</span>${c.name}<small>${state.contracts[c.id] ? '✅ 有保' : '— 沒保'}</small></div>`).join('');
  $('raidLog').innerHTML = '';
  const steps = [{ text: '🗡️ 冒險者小隊（戰士、法師、盜賊、弓手）從新手村出發了。' }];
  CLIENTS.forEach(c => {
    if (state.incidents[c.id]) steps.push({ id: c.id, text: `💥 ${c.incident.text}` });
    else steps.push({ id: c.id, safe: true, text: `😮‍💨 小隊路過${c.name}，但被路邊的史萊姆分心了。平安無事。` });
  });
  steps.push({ text: '🍺 小隊回到新手村，在酒館吹噓自己這週有多英勇。' });
  let i = 0;
  const step = () => {
    if (i >= steps.length) { endRaid(); return; }
    const s = steps[i++];
    document.querySelectorAll('.spot .party').forEach(p => p.remove());
    if (s.id) {
      const spot = $(`spot-${s.id}`);
      spot.classList.add(s.safe ? 'safe' : 'hit');
      const party = document.createElement('div');
      party.className = 'party';
      party.innerHTML = PARTY.map(p => `<i style="background:${p.color}">${p.name}</i>`).join('');
      spot.appendChild(party);
      playTone(s.safe ? 400 : 160, 0.15, s.safe ? 'triangle' : 'sawtooth', 0.06);
    }
    const li = document.createElement('li');
    li.textContent = s.text;
    $('raidLog').appendChild(li);
    raidTimer = setTimeout(step, 1400);
  };
  state.raidSteps = { all: () => { clearTimeout(raidTimer); while (i < steps.length) { const s = steps[i++]; if (s.id) $(`spot-${s.id}`).classList.add(s.safe ? 'safe' : 'hit'); const li = document.createElement('li'); li.textContent = s.text; $('raidLog').appendChild(li); } endRaid(); } };
  step();
}

function endRaid() {
  $('raidSkipBtn').classList.add('hidden');
  $('toClaimsBtn').classList.remove('hidden');
}

// ---------- 理賠日 ----------
function computeClaim(c, k) {
  const inc = c.incident;
  const perOne = k.clauses.has('K1');
  const count = perOne ? 1 : inc.count;
  const rows = inc.items.map(it => {
    const by = it.tags.find(t => k.clauses.has(t));
    return { ...it, blockedBy: by || null, total: it.amount * inc.count, pay: by ? 0 : it.amount * count };
  });
  const full = rows.reduce((a, r) => a + r.total, 0);
  const contract = rows.reduce((a, r) => a + r.pay, 0);
  return { rows, full, contract, perOne, count };
}

function startClaims() {
  $('raidView').classList.add('hidden');
  $('claimView').classList.remove('hidden');
  $('phasePill').textContent = '週末：理賠日';
  state.claims = CLIENTS.filter(c => state.incidents[c.id] && state.contracts[c.id]);
  state.uninsuredHit = CLIENTS.filter(c => state.incidents[c.id] && !state.contracts[c.id]);
  state.claimIdx = 0;
  state.paid = [];
  if (!state.claims.length) { report(); return; }
  loadClaim();
}

function loadClaim() {
  const c = state.claims[state.claimIdx];
  const k = state.contracts[c.id];
  const cl = computeClaim(c, k);
  state.cur = cl;
  $('claimProgress').textContent = `理賠 ${state.claimIdx + 1} / ${state.claims.length}`;
  avatar($('claimAvatar'), c);
  $('claimName').textContent = c.name;
  $('claimSub').textContent = `保費 ${k.premium} G・排除條款：${[...k.clauses].map(x => CLAUSES[x].name).join('、') || '無'}`;
  $('claimIncident').textContent = c.incident.text;
  $('claimArgue').textContent = c.incident.argue;
  const inc = c.incident;
  const rows = cl.rows.map(r => {
    const mult = inc.count > 1 ? `${r.amount} × ${inc.count}${inc.countWord}` : `${r.amount}`;
    let note;
    if (r.blockedBy) note = `<span class="why">✂️ 合約排除：${CLAUSES[r.blockedBy].name}</span>`;
    else if (inc.count > 1 && cl.perOne) note = '<span class="why">✂️ 每戶只賠一份：× 1</span>';
    else if (inc.count > 1) note = `<span class="loop">⚠️ 合約沒寫「每戶只賠一份」，${inc.count}${inc.countWord}都要賠</span>`;
    else note = '<span class="loop">⚠️ 合約沒有排除這一項</span>';
    return `<tr class="${r.blockedBy ? 'blocked' : ''}"><td>${r.label}${note}</td><td class="num amt">${mult}</td><td class="num">${r.pay} G</td></tr>`;
  }).join('');
  $('claimBill').innerHTML = `<tr><td><b>申請項目</b></td><td class="num"><b>申請金額</b></td><td class="num"><b>照合約</b></td></tr>${rows}
    <tr class="total"><td>合計</td><td class="num">${cl.full} G</td><td class="num">${cl.contract} G</td></tr>`;
  $('payContractBtn').textContent = `📜 照合約賠 ${cl.contract} G`;
  $('payAllBtn').textContent = `🤝 通融全賠 ${cl.full} G`;
  $('payAllBtn').classList.toggle('hidden', cl.full === cl.contract);
  $('payContractBtn').disabled = false;
  $('payAllBtn').disabled = false;
  $('claimReaction').textContent = '';
  $('claimReaction').className = 'reaction';
  $('nextClaimBtn').classList.add('hidden');
}

function pay(all) {
  const c = state.claims[state.claimIdx];
  const cl = state.cur;
  const amount = all ? cl.full : cl.contract;
  state.net -= amount;
  let line;
  if (all && cl.full > cl.contract) {
    state.rep = Math.min(100, state.rep + 6);
    line = `「你、你人真好！」${c.name}到處說魔物保險公司很講義氣。（口碑 +6）`;
    playTone(660, 0.15);
  } else if (cl.contract < cl.full) {
    state.rep = Math.max(0, state.rep - 3);
    line = `「條款寫這麼細，算你狠……」${c.name}心不甘情不願地收下 ${amount} G。（口碑 -3）`;
    playTone(300, 0.15, 'sine');
  } else {
    line = `${c.name}收下 ${amount} G。合約沒排除的，只好照付。`;
    playTone(amount > 300 ? 150 : 400, 0.2, amount > 300 ? 'sawtooth' : 'triangle');
  }
  state.paid.push({ c, amount, full: cl.full });
  $('claimReaction').textContent = line;
  $('claimReaction').className = `reaction ${amount > 300 ? 'bad' : ''}`;
  $('payContractBtn').disabled = true;
  $('payAllBtn').disabled = true;
  $('nextClaimBtn').textContent = state.claimIdx < state.claims.length - 1 ? '下一件 →' : '📊 看週報 →';
  $('nextClaimBtn').classList.remove('hidden');
  renderHud();
}

function nextClaim() {
  state.claimIdx += 1;
  if (state.claimIdx >= state.claims.length) report();
  else loadClaim();
}

// ---------- 週報 ----------
function report() {
  const prem = CLIENTS.reduce((a, c) => a + (state.contracts[c.id] ? state.contracts[c.id].premium : 0), 0);
  const paid = state.paid.reduce((a, p) => a + p.amount, 0);
  const row = (k, v, cls = '') => `<div class="row"><span>${k}</span><span class="${cls}">${v}</span></div>`;
  let verdict;
  if (state.net >= TARGET) verdict = `😈 魔王：「不錯。下週給你加薪……加一顆骷髏頭。」<br>你達成了 ${TARGET} G 的業績目標！`;
  else if (state.net >= 0) verdict = `😐 魔王：「有賺，但不夠。下週再沒達標，你就去當史萊姆。」`;
  else verdict = '💀 魔王：「保險公司虧錢？你被調去當新的頭目了，每週五晚上記得待在房間裡。」';
  const missed = state.uninsuredHit.map(c => `<li>${c.name}出事了但沒保險：「早知道就保了……」</li>`).join('');
  const quiet = CLIENTS.filter(c => state.contracts[c.id] && !state.incidents[c.id]).map(c => `<li>${c.name}這週平安無事，保費白賺。</li>`).join('');
  $('reportTitle').textContent = '📊 第 1 週週報';
  $('reportBody').innerHTML =
    row('收到保費', `+${prem} G`, 'pos') +
    row('理賠支出', `-${paid} G`, 'neg') +
    row('本週損益', `${state.net >= 0 ? '+' : ''}${state.net} G`, state.net >= 0 ? 'pos' : 'neg') +
    row('魔物口碑', state.rep) +
    `<div class="verdict">${verdict}</div>` +
    (missed || quiet ? `<p style="margin-top:10px"><b>其他消息</b></p><ul>${quiet}${missed}</ul>` : '') +
    '<p style="margin-top:10px;color:var(--muted)">（試玩版只有一週。下週預告：骷髏將軍想加保「每週被打爛險」、寶箱怪工會考慮集體投保。）</p>';
  $('reportModal').classList.remove('hidden');
}

// ---------- 事件 ----------
$('introBtn').addEventListener('click', () => $('introModal').classList.add('hidden'));
$('askBtn').addEventListener('click', () => {
  const c = curClient();
  $('clientAnswer').textContent = c.ask.a;
  $('clientAnswer').classList.remove('hidden');
  $('askBtn').disabled = true;
  playTone(480, 0.06);
});
$('offerBtn').addEventListener('click', offer);
$('skipBtn').addEventListener('click', skip);
$('raidSkipBtn').addEventListener('click', () => state.raidSteps && state.raidSteps.all());
$('toClaimsBtn').addEventListener('click', startClaims);
$('payContractBtn').addEventListener('click', () => pay(false));
$('payAllBtn').addEventListener('click', () => pay(true));
$('nextClaimBtn').addEventListener('click', nextClaim);
$('againBtn').addEventListener('click', () => { clearTimeout(raidTimer); initGame(); });

if (new URLSearchParams(location.search).has('debug')) {
  window.__uw = {
    state: () => state,
    set(premiumIdx, clauses) { state.premiumIdx = premiumIdx; state.clauses = new Set(clauses); renderContract(); },
    clients: CLIENTS
  };
}

initGame();
})();
