// 開店招呼：每次打開遊戲，主頁有一位熟人說兩句（閒聊昭和的事，或打招呼＋提醒一件能做的事）
// 用法：node sim/greet.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 60, storySeen: { prologue: 1 }, clearedStages: [0] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const { HOST_HI, GREET_CHAT, PATRON_IDS, STAGES, save, greetPick, greetPeople, greetTips } = api;
const NOON = new Date(2027, 0, 5, 12).getTime(), DAY = 864e5;

// ---- 台詞 ----
const everyone = [...Array(10).keys()].map(i => `sp${i}`).concat(PATRON_IDS);
ok(everyone.every(id => GREET_CHAT[id] && GREET_CHAT[id].length >= 5) && HOST_HI.length === 10, '十位老闆、六位常客都至少五個閒聊話題');
const chats = Object.values(GREET_CHAT).flat(), all = chats.concat(HOST_HI.flat());
ok(all.every(t => t.length === 3 && t.every(Boolean)), '每句都有三種語言');
ok(chats.every(t => t.every(x => x.split('|').length === 2)), '閒聊都分前後兩句');
const long = all.flatMap(t => t[0].split('|')).filter(t => t.replace(/[「」]/g, '').length > 24);
ok(!long.length, `中文每句 24 字內 ${long}`);
ok(!/保人|借據|保証人|借用書/.test(JSON.stringify(all)), '沒有洩漏主線答案');

ok(new Set(chats.map(t => t[0])).size === chats.length, '話題沒有重複');
{ // 只有一位熟人時最容易重複：同一位的話題要全部講過一輪才重來
  save.greet = {}; const heard = [];
  for (let i = 0; i < 60 && heard.length < GREET_CHAT.sp0.length; i++) { const g = greetPick(NOON); if (!g.tip && GREET_CHAT.sp0.some(t => t[0] === g.lines.join('|'))) heard.push(g.lines[0]); }
  ok(heard.length === GREET_CHAT.sp0.length && new Set(heard).size === heard.length, `同一位連講 ${heard.length} 段都不一樣`);
  save.greet = {};
}

// ---- 誰會來 ----
ok(String(greetPeople()) === 'sp0', '剛開始只有博多老闆');
save.clearedStages = [...Array(29).keys()];
ok(!greetPeople().includes('sp9') && greetPeople().includes('sp8'), '還沒還清：社長不會來串門子');
save.clearedStages = [...Array(30).keys()];
save.patrons = Object.fromEntries(PATRON_IDS.map(id => [id, { n: 1, last: 'win' }]));
ok(greetPeople().length === 16, '全部還清：十位老闆＋六位常客');

// ---- 連開很多次 ----
save.claimedDailyQuests = []; save.dailyStats = {}; save.gems = 60;
let prev = '', twice = 0, chat = 0, odd = 0; const seen = new Set();
const must0 = greetTips().some(t => t.must);
if (must0) { api.achClaimAll(); }
const box0 = api.save.brokerBox; api.save.brokerBox = { d: api.getTodayKey(), k: 'oni_gawara', held: false }; // 量平常的比例：黑市商人有貨時一定推銷，會擠掉閒聊
const kid0 = api.save.kidLoan; api.save.kidLoan = { d: api.getTodayKey(), id: 'koban', st: 'done' }; // 小學生能借時也一定問：當成今天借過了
for (let i = 0; i < 300; i++) {
  const g = greetPick(NOON + i * 36e5 % (DAY / 3));
  if (g.id === prev) twice += 1;
  prev = g.id; seen.add(g.id);
  if (!g.tip) chat += 1;
  if (!g.lines.length || g.lines.some(l => !l || /undefined|NaN|[{}|]/.test(l))) odd += 1;
}
api.save.brokerBox = box0; api.save.kidLoan = kid0;
ok(!twice, '不會連兩次同一位');
ok(seen.size === 16, `每個人都輪得到（${seen.size} 位）`);
ok(!odd, '沒有漏填的字');
ok(chat >= 180 && chat <= 220, `約三分之二是閒聊（${chat}／300）`);

// ---- 特別的時候 ----
save.greet = { t: NOON - 5 * DAY, n: 0 };
ok(/好幾天沒看到你/.test(greetPick(NOON).lines[0]), '五天沒來：先關心一下');
save.greet = { t: NOON, n: 2 };
ok(/這麼晚/.test(greetPick(new Date(2027, 0, 6, 2).getTime()).lines[0]), '半夜兩點：叫你早點睡');
const q = api.getDailyQuests()[0]; save.dailyStats[q.key] = q.target;
save.greet = { t: NOON, n: 0 };
{ // 有獎沒領：這次提醒、下次純聊天，提醒前有時先聊一段（2027-01-02 使用者同意；以前每次都提醒，閒聊完全聽不到）
  api.save.kidLoan = { d: api.getTodayKey(), id: 'koban', st: 'done' }; api.save.brokerBox = { d: api.getTodayKey(), k: 'oni_gawara', held: false };
  const g = [...Array(40)].map(() => greetPick(NOON)), ask = g.filter(x => x.tip && x.tip.id === 'quest');
  ok(g[0].tip && g[0].tip.id === 'quest' && /懸賞/.test(g[0].lines.at(-1)), '懸賞沒領：第一次一定提醒');
  ok(ask.length === 20 && g.every((x, i) => i % 2 || x.tip), `之後隔一次才提醒（40 次講 ${ask.length} 次）`);
  ok(ask.some(x => x.lines.length === 3) && ask.some(x => x.lines.length === 2), '提醒前有時聊一段、有時打聲招呼');
  ok(new Set(g.map(x => x.lines.join())).size >= 30, `40 次有 ${new Set(g.map(x => x.lines.join())).size} 種`);
}
{ // 老闆跟你有關的話：三種語言、24 字內、條件對了才說
  const me = api.HOST_ME;
  ok(me.length === 10 && me.every(h => h.length === 3 && h.every(t => t.length === 3 && t.every(Boolean))), '十位老闆各三句，三種語言');
  ok(me.flat().every(t => t[0].replace(/[「」]/g, '').length <= 24), '每句 24 字內');
  const was = save.clearedStages, lr = save.lastRun;
  save.clearedStages = [0, 1]; save.lastRun = null; ok(!api.hostSays(0)[0] && !api.hostSays(0)[1] && !api.hostSays(0)[2], '沒還清、還沒見過隔壁老闆：都不會亂講');
  save.clearedStages = [0, 1, 2]; ok(api.hostSays(0)[0] && !api.hostSays(0)[1] && api.hostSays(0)[2], '還清了：講還清和隔壁老闆');
  save.clearedStages = [...Array(9).keys()]; save.lastRun = { s: 8, t: 0 }; ok(api.hostSays(0)[1] && !api.hostSays(2)[1], '進到後面兩區、上一局在別家：才說你都在別家打');
  save.clearedStages = was; save.lastRun = lr;
}
save.claimedDailyQuests = [q.id];
ok(!greetTips().some(t => t.id === 'quest'), '領過就不再提醒');

// ---- 提醒要是真的 ----
save.gems = 0;
ok(!greetTips().some(t => t.id === 'gear' || t.id === 'next'), '沒錢時不叫人去改造或打下一關');
save.clearedStages = [0, 1]; save.gems = 5000;
ok(!greetTips().some(t => ['gear', 'daily', 'train'].includes(t.id)), '還沒開放的功能不會提到');
const nx = greetTips().find(t => t.id === 'next');
ok(nx && /再過 1 關/.test(nx.say), `關數正確：${nx && nx.say}`);

// ---- 店長回信（2027-01-02）----
{
  const { doc, win } = api.mailEnv();
  doc.documentElement.classList.add('fb-mail'); win.GameFeedback = { open() {} };
  save.greet = {}; const g = [...Array(20)].map(() => greetPick(NOON));
  ok(g.every(x => x.lines.length === 1 && /回信了/.test(x.lines[0]) && x.tip.btn === '看信'), '有沒看過的回信：不管誰來都只講這件');
  doc.documentElement.classList.remove('fb-mail');
  ok(!greetTips().some(t => t.id === 'mail'), '看過就不再講');
}

console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
