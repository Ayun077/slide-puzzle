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
  ok(new RegExp(`\\n ${p.scene}\\(`).test(read('story-art.js')) && read('portraits.js').includes(`${p.face}: {`), `${p.zh}：立繪與劇情畫都在`);
}

// ---- 每位：成功與失敗，實際變化要等於字條寫的 ----
const begin = (id, cash = 9000) => {
  api.startStage(10, 'campaign');
  const run = api.run;
  run.wave = 2; run.cash = cash; run.dropsLeft = 5;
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
    run.balls.length = 0; run.dropsLeft = 0;
    const bill = api.currentWaveBill();
    if (id === 'rival') { // 賭輸：付完帳單才扣，最多扣到剛好付得起
      run.cash = bill + 100; run.relics = []; run.relicLevels = {};
      api.checkWaveAdvance();
      ok(!run.gameOver && run.wave === 3 && Math.round(run.cash) === bill, `賭輸只扣 100，不會害人破產（剩 ${Math.round(run.cash)}／帳單 ${bill}）`);
      const again = begin(id).run; again.balls.length = 0; again.dropsLeft = 0;
      ok(shown.prize < bill, '賭注比帳單小');
    } else { run.cash = bill + 5; api.checkWaveAdvance(); ok(!run.gameOver && run.wave === 3, '沒做到不影響過波'); }
    ok(save.patrons[id].last === 'lose' && save.patrons[id].n === 2, '記下這次沒成');
  }
}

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
ok(!got.guard && got.noodle && got.kid && got.rival && got.null > 120, `不會連兩次同一位，其他三位都會來 ${JSON.stringify(got)}`);
api.startStage(0, 'weekly'); ok([...Array(60)].every(() => !api.patronTurn()), '本週名台不出');

// ---- 店面搭話 ----
save.lastRun = { s: 11, won: false, near: true, t: Date.now() - 864e5 };
const line = api.patronHubLine('noodle');
ok(/昨天第 12 關/.test(line), `聊昨天那一關：${line}`);
for (const r of [null, { s: 3, won: true, t: Date.now() }, { s: 3, won: false, near: false, t: Date.now() - 9e8 }]) {
  save.lastRun = r;
  ok(PATRON_IDS.every(id => [0, 1, 2].every(i => !/[{}]|undefined|NaN/.test(api.patronHubLine(id, i)))), `搭話沒有漏填的字（${r ? (r.won ? '過關' : '很久以前輸') : '沒紀錄'}）`);
}
// ---- 客人會來來去去 ----
save.patrons = Object.fromEntries(PATRON_IDS.map(id => [id, { n: 3, last: 'win' }]));
const crowd = [0, 0, 0], faces = new Set();
for (let i = 0; i < 400; i++) { save.lastRun = { s: 3, won: true, t: 1e12 + i * 98765 }; const h = api.patronHere(); crowd[h.length] += 1; h.forEach(x => faces.add(x)); }
ok(crowd[0] > 110 && crowd[1] > 130 && crowd[2] > 30 && faces.size === 4, `打完一局就換一批：沒人／一位／兩位 ${crowd.join('／')}，四位都會來`);
for (let i = 0; !api.patronHere().length; i++) save.lastRun.t += 1 + i;
const here = api.patronHere(); ok(String(api.patronHere()) === String(here), '同一段時間重畫主頁，客人不會亂跳');
api.patronLeave(here[0]); ok(!api.patronHere().includes(here[0]), '聊完就走，不會馬上又出現');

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
