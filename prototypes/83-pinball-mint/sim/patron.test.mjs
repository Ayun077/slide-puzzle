// 常客：請求用彈珠完成、三次見面、送爺爺的東西、店面搭話。對戰與本週名台不出
// 用法：node sim/patron.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, seenUnlockedChapters: [...Array(10).keys()], clearedStages: [...Array(29).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const num = el => Number((el.innerHTML.match(/<b[^>]*>(.*?)<\/b>/)[1].match(/[\d,]+/) || ['0'])[0].replace(/,/g, ''));
const { PATRONS, PATRON_IDS, save } = api, dom = api.eventDom;

// ---- 台詞 ----
for (const id of PATRON_IDS) {
  const p = PATRONS[id];
  const talk = [p.talk[0], p.talk[1].win, p.talk[1].lose, p.talk[2].win, p.talk[2].lose, p.again, ...p.end, ...Object.values(p.hub)];
  ok([...talk, p.gift, p.hit, p.near, p.win, p.lose].every(t => t.length === 3 && t.every(Boolean)), `${p.zh}：每句都有三種語言`);
  const long = talk.flatMap(t => t[0].split('|')).filter(t => t.replace(/[「」]/g, '').length > 32);
  ok(!long.length, `${p.zh}：每句 32 字內 ${long}`);
  ok(!/保人|社長|借據|總裁/.test(JSON.stringify(p)), `${p.zh}：沒有洩漏主線答案`);
  ok(new RegExp(`\\n ${p.scene}\\(`).test(read('story-art.js')) && read('portraits.js').includes(`${p.face}() {`), `${p.zh}：立繪與劇情畫都在`);
}

// ---- 每位：成功與失敗，實際變化要等於字條寫的 ----
const begin = (id, cash = 9000) => {
  api.startStage(10, 'campaign');
  const run = api.run;
  run.wave = 2; run.cash = cash; run.dropsLeft = 5;
  if (id === 'nail') { const e = run.pegs.filter(p => p.type === 'empty')[0]; e.type = 'gold'; e.level = 1; run.hitLog = [6, 9, 9, 12]; }
  let went = 0;
  api.openPatron(id, () => { went += 1; });
  const shown = { goal: num(dom.get), prize: num(dom.cost) };
  dom.accept.onclick();
  ok(went === 1 && run.patron && run.patron.id === id, `${PATRONS[id].zh}：接了就坐下來看`);
  return { run, shown };
};
const parts = run => Object.values(run.inventory).reduce((a, b) => a + (b || 0), 0);
for (const id of PATRON_IDS) {
  save.patrons = {}; save.storySeen = { prologue: 1 };
  { const { run, shown } = begin(id), b = { cash: run.cash, balls: run.dropsLeft, parts: parts(run) };
    if (id === 'noodle') { api.patronLand(1); api.patronLand(3); api.patronLand(0); api.patronLand(1); ok(!run.patron.done, '打進三次還不算'); api.patronLand(0); ok(run.dropsLeft - b.balls === shown.prize, `珠 +${run.dropsLeft - b.balls}`); }
    if (id === 'guard') { api.patronLand(2); api.patronLand(1); ok(!run.patron.done, '大當一次還不算'); api.patronLand(2); ok(run.cash - b.cash === shown.prize, `現金 +${run.cash - b.cash}`); }
    if (id === 'nail') {
      const st = run.pegs.filter(p => p.type === 'gold' && p.level === 2).length;
      ok(run.patron.hits === 9, '標準跟著最近的珠子走');
      api.patronLand(0, 9); api.patronLand(2, 8); api.patronLand(1, 20); ok(!run.patron.done && run.patron.got === 2, '少一下不算'); api.patronLand(2, 9);
      ok(run.pegs.filter(p => p.type === 'gold' && p.level === 2).length === st + 1, '★1 零件升 ★2');
    }
    if (id === 'broker') {
      const d = run.patron, peg = run.pegs.find(p => p.id === d.peg);
      ok(peg.type === d.part && peg.level === 2 && d.goal === Math.max(api.currentWaveBill(), b.cash) + d.cash, '接了就先裝上 ★2');
      run.cash = d.goal - 1; api.patronLand(1, 5); ok(!d.done, '差一塊還不付'); run.cash = d.goal; api.patronLand(1, 5);
      ok(d.goal - run.cash === shown.prize && run.cash >= api.currentWaveBill() && peg.type === d.part, `付清 ${shown.prize}，零件留著，帳單還付得起`);
    }
    if (id === 'rival') { run.cash = shown.goal - 1; api.patronLand(1); ok(!run.patron.done, '差一塊還不算'); run.cash = shown.goal; api.patronLand(1); ok(run.cash - shown.goal === shown.prize, `賭贏 +${run.cash - shown.goal}`); }
    if (id === 'kid') {
      run.pegs = []; run.movers = []; run.boardEv = null;
      api.launchFromPlunger(0.5);
      ok(run.boardEv && run.boardEv.kind === 'neko', '小學生在看：一發射就有招財貓');
      for (let hit = 1; hit <= run.patron.need; hit++) {
        if (hit > 1) { run.balls.length = 0; run.boardEv = null; api.launchFromPlunger(0.5); }
        const ev = run.boardEv, ball = run.balls[0];
        Object.assign(ball, { x: ev.x, y: ev.y - ev.r - 4, vx: 0, vy: 200, inPlay: true }); ev.vx = 0;
        for (let i = 0; i < 120 && run.patron.got < hit; i++) api.stepPhysics(1 / 120);
        ok(run.patron.got === hit, `打到貓第 ${hit} 次`);
      }
      ok(parts(run) - b.parts === shown.prize, `零件 +${parts(run) - b.parts}`);
    }
    ok(run.patron.done === 'win' && save.patrons[id].n === 1 && save.patrons[id].last === 'win', '記下這次成功');
  }
  { const { run, shown } = begin(id);
    const loan = id === 'broker' && run.pegs.find(p => p.id === run.patron.peg);
    if (loan) { loan.level = 3; run.inventory[run.patron.part] = 0; }
    const loanPart = run.patron.part;
    run.balls.length = 0; run.dropsLeft = 0;
    const bill = api.currentWaveBill();
    if (id === 'rival') { // 賭輸：付完帳單才扣，最多扣到剛好付得起
      run.cash = bill + 100; run.relics = []; run.relicLevels = {};
      api.checkWaveAdvance();
      ok(!run.gameOver && run.wave === 3 && Math.round(run.cash) === bill, `賭輸只扣 100，不會害人破產（剩 ${Math.round(run.cash)}／帳單 ${bill}）`);
      const again = begin(id).run; again.balls.length = 0; again.dropsLeft = 0;
      ok(shown.prize < bill, '賭注比帳單小');
    } else { run.cash = bill + 5; api.checkWaveAdvance(); ok(!run.gameOver && run.wave === 3, '沒做到不影響過波'); }
    if (loan) { // 拆走收工錢：付完帳單才扣，最多扣到剛好付得起
      ok(Math.round(run.cash) === bill, `只多 5 塊就只收 5 塊（剩 ${Math.round(run.cash)}／帳單 ${bill}）`);
      const pay = (cash, old) => { const r = begin(id).run, d = r.patron; if (old) delete d.labor; d.done = 'lose'; r.cash = cash; return [api.patronWaveEnd(), d.labor, r.cash]; };
      const [got, labor, left] = pay(bill * 3); ok(labor > 0 && got === labor && left === bill * 3 - labor, `錢夠就收足工錢 ${labor}`);
      const [none, , same] = pay(bill * 3, true); ok(none === 0 && same === bill * 3, '舊的續局沒寫工錢：不收');
    }
    if (loan) ok(loan.type === 'empty' && loan.level === 1 && run.inventory[loanPart] === 1, '沒付清：拆走，玩家自己疊的那一個還他');
    ok(save.patrons[id].last === 'lose' && save.patrons[id].n === 2, '記下這次沒成');
  }
}

// ---- 黑市商人挑孔：珠子最常經過的那個空孔 ----
{ save.patrons = {}; api.startStage(10, 'campaign'); const run = api.run; run.wave = 2;
  const holes = run.pegs.filter(p => p.type === 'empty'), hot = holes[holes.length - 1];
  run.holeBy = { [holes[0].id]: 2, [hot.id]: 9, 9999: 50 };
  ok([...Array(20)].every(() => api.patronDeal('broker').peg === hot.id), '裝在珠子最常走的空孔');
  run.holeBy = undefined; const any = api.patronDeal('broker').peg; ok(holes.some(p => p.id === any), '沒有紀錄（舊的續局）：照樣挑得到空孔');
  run.holeBy = {}; run.balls.length = 0; api.launchFromPlunger(0.6);
  Object.assign(run.balls[0], { x: hot.x, y: hot.y - 8, vx: 0, vy: 60, inPlay: true }); for (let i = 0; i < 30; i++) api.stepPhysics(1 / 120);
  ok(run.holeBy[hot.id] === 1, '珠子經過空孔會記一次，不重複算'); }

// ---- 三次見面 → 送東西 → 之後只說 again ----
save.patrons = {}; save.storySeen = { prologue: 1 };
const said = [];
for (let k = 0; k < 3; k++) { said.push(api.patronSay('noodle').join('')); const { run } = begin('noodle'); for (let i = 0; i < run.patron.need; i++) api.patronLand(0); ok(run.patron.done === 'win', `第 ${k + 1} 次見面`); }
ok(new Set(said).size === 3, '三次見面說的話都不同');
ok(api.patronDue() === 'noodle', '第三次見完，輪到送東西');
api.run.balls.length = 0; api.run.dropsLeft = 0; api.run.cash = 1e7; api.checkWaveAdvance();
ok(save.storySeen.pt_noodle === 1 && !api.patronDue(), '過波時播送東西那一段，只播一次');
ok(api.patronSay('noodle').join('') === PATRONS.noodle.again[0], '之後再來只說一句');
save.patrons = { kid: { n: 1, last: 'win' } }; const w = api.patronSay('kid')[0]; save.patrons = { kid: { n: 1, last: 'lose' } };
ok(api.patronSay('kid')[0] !== w, '上次成不成功，開場不一樣');

// ---- 拒絕、一局一位、不連續同一位、不出現的模式 ----
save.patrons = {};
api.startStage(10, 'campaign'); api.run.wave = 2; api.openPatron('guard', () => {}); dom.decline.onclick();
ok(!api.run.patron && !save.patrons.guard, '說下次吧：不算見過');
ok([...Array(60)].every(() => !api.patronTurn()), '同一局不會再來第二位');
api.startStage(10, 'campaign'); api.run.wave = 2;
const got = {}; for (let i = 0; i < 400; i++) { const t = api.patronTurn(); got[t] = (got[t] || 0) + 1; }
ok(!got.guard && got.noodle && got.kid && got.rival && got.null > 120, `不會連兩次同一位，其他人都會來 ${JSON.stringify(got)}`);
api.startStage(0, 'weekly'); ok([...Array(60)].every(() => !api.patronTurn()), '本週名台不出');

// ---- 店面搭話 ----
save.lastRun = { s: 11, won: false, near: true, t: Date.now() - 864e5 };
const turns = (id, i, n) => [...Array(n)].map((_, k) => { save.lastRun = { ...save.lastRun, t: save.lastRun.t + 1 }; return api.patronHubLine(id, i); }); // 換一批客人就換下一句
const near = turns('noodle', 0, 2);
ok(near.some(t => /昨天第 12 關/.test(t)) && near.every(t => /第 12 關/.test(t)) && near[0] !== near[1], `聊昨天那一關，兩次不同句：${near.join('')}`);
for (const id of PATRON_IDS) { const all = turns(id, 1, 5); ok(new Set(all).size === 5 && all.every(t => t && !/[{}]|undefined|NaN/.test(t)), `${id}：五句平常話輪完才重來`); }
ok(api.patronHubLine('kid', 1) === api.patronHubLine('kid', 1), '同一批客人重畫主頁，不會換句');
for (const r of [null, { s: 3, won: true, t: Date.now() }, { s: 3, won: false, near: false, t: Date.now() - 9e8 }]) {
  save.lastRun = r;
  ok(PATRON_IDS.every(id => [0, 1, 2].every(i => !/[{}]|undefined|NaN/.test(api.patronHubLine(id, i)))), `搭話沒有漏填的字（${r ? (r.won ? '過關' : '很久以前輸') : '沒紀錄'}）`);
}
// ---- 客人會來來去去 ----
save.patrons = Object.fromEntries(PATRON_IDS.map(id => [id, { n: 3, last: 'win' }]));
save.brokerBox = { d: api.getTodayKey(), k: 'oni_gawara', held: false }; // 黑市商人沒貨時的平常樣子；有貨時見 broker.test
save.kidLoan = { d: api.getTodayKey(), id: 'glass', st: 'done' }; // 小學生今天借過了；能借時見 kid-loan.test
save.bowl = { d: api.getTodayKey() }; save.rivalBet = { d: api.getTodayKey(), s: 3, pay: 50, st: 'done' }; save.trainDay = { d: api.getTodayKey(), paid: true }; // 其他四位今天也沒事；有事時見 patron-hub.test
save.eggs = { negi: 1 }; // 蔥已經挑完；還沒挑完時見下面
const crowd = [0, 0, 0], faces = new Set();
for (let i = 0; i < 400; i++) { save.lastRun = { s: 3, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); crowd[h.length] += 1; h.forEach(x => faces.add(x)); }
ok(crowd[0] > 110 && crowd[1] > 130 && crowd[2] > 30 && faces.size === 6, `打完一局就換一批：沒人／一位／兩位 ${crowd.join('／')}，六位都會來`);
for (let i = 0; !api.patronHere().length; i++) save.lastRun.t += 1 + i;
const here = api.patronHere(); ok(String(api.patronHere()) === String(here), '同一段時間重畫主頁，客人不會亂跳');
api.patronLeave(here[0]); ok(!api.patronHere().includes(here[0]), '聊完就走，不會馬上又出現');
// 挑蔥：送了碗之後第一次一定在、之後常來、第一句給線索；挑完恢復平常
{
  const keep = [save.patrons, save.lastRun, save.guestGone, save.eggs, (save.storySeen || {}).pt_noodle];
  save.patrons = Object.fromEntries(PATRON_IDS.map(id => [id, { n: 3, last: 'win' }])); save.guestGone = null; save.storySeen.pt_noodle = 1;
  const rate = () => { let n = 0; for (let i = 0; i < 1000; i++) { save.lastRun = { s: 3, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); if (h.length > 2 || new Set(h).size !== h.length) return NaN; if (h.includes('noodle')) n += 1; } return n / 10; };
  save.eggs = {}; const first = rate(), clue = api.patronHubLine('noodle', 0);
  save.eggs = { bowl: 1 }; const often = rate();
  save.eggs = { bowl: 1, negi: 1 }; const usual = rate();
  ok(first === 100, `送碗後第一次阿伯一定在（${first}%）`);
  ok(often > usual + 15 && often < 70, `蔥還沒挑完比較常來（${often}%，平常 ${usual}%）`);
  ok(clue === PATRONS.noodle.hub.negi[0] && api.patronHubLine('noodle', 0) !== clue, '挑完前第一句是線索，挑完就不再講');
  [save.patrons, save.lastRun, save.guestGone, save.eggs] = keep; if (keep[4] === undefined) delete save.storySeen.pt_noodle; else save.storySeen.pt_noodle = keep[4];
}

// ---- 釘師傅沒 ★1 零件、黑市商人沒空孔就不來 ----
save.patrons = {}; api.startStage(10, 'campaign'); api.run.wave = 2;
api.run.pegs.forEach(p => { if (p.type === 'empty') { p.type = 'gold'; p.level = 2; } else if (p.level === 1 && !['pin', 'basic', 'plank'].includes(p.type)) p.level = 2; });
ok([...Array(300)].every(() => !['nail', 'broker'].includes(api.patronTurn())), '做不成的請求不會出現');

// ---- 千兩錢袋：照帳單給 ----
for (const [lv, pct] of [[1, 15], [2, 25], [3, 35]]) {
  api.startStage(29, 'campaign'); const run = api.run;
  run.wave = 2; run.relics = ['koban_pouch']; run.relicLevels = { koban_pouch: lv }; run.dropsLeft = 0; run.balls.length = 0;
  const bill = api.currentWaveBill(); run.cash = bill; run.patron = null;
  api.checkWaveAdvance();
  ok(Math.round(run.cash) === bill + Math.round(bill * pct / 100), `錢袋 ${lv} 級：帳單 ${bill} 多給 ${Math.round(run.cash) - bill}`);
  const say = lv === 1 ? api.RELICS.find(x => x.id === 'koban_pouch').desc : api.RELIC_UP_DESC.koban_pouch[lv - 1][0];
  ok(say.includes(`${pct}%`), `說明寫的也是 ${pct}%`);
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
