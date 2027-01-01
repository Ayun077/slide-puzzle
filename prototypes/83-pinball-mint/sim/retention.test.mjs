// 懸賞 18 種、每週蓋章、續局、失敗建議、每日番付提早、加倍帳單、遊玩紀錄
// 用法：node sim/retention.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (n, extra = {}) => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: n > 0, playerName: 't', gems: 9e5, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], lessonDone: ['nudge', 'link', 'branch'], ...extra } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

// ---- 懸賞 ----
const full = load(30, { unlockedMarbles: ['brass', 'iron', 'jade'] }), young = load(2);
ok(full.QUESTS.length >= 15 && new Set(full.QUESTS.map(q => q.id)).size === full.QUESTS.length, `懸賞有 ${full.QUESTS.length} 種`);
const roll = (a, n = 400) => Array.from({ length: n }, (_, i) => a.questRoll(`t${i}`).ids);
const rf = roll(full), ry = roll(young);
ok(new Set(rf.flat()).size === full.QUESTS.length, '全開的玩家每一種都抽得到');
ok(rf.concat(ry).every(x => x.length === 3 && new Set(x).size === 3), '每天三張不重複');
ok(rf.every(x => full.QUESTS.find(q => q.id === x[0]).easy), '第一張一定是照常玩就會完成的');
ok(ry.flat().every(id => { const q = young.QUESTS.find(z => z.id === id); return !q.marble && (!q.need || young.featureOn(q.need)); }), '新玩家只抽得到已開放的');
const q1 = full.getDailyQuests().map(q => q.id).join();
full.save.unlockedMarbles.push('koban');
ok(full.getDailyQuests().map(q => q.id).join() === q1, '同一天不會換題');
full.save.dailyQ = { date: full.save.dailyQ.date, ids: ['q_marble'], mb: 'iron' };
const qm = full.getDailyQuests()[0];
ok(qm.key === 'clr_iron' && /黑鐵/.test(qm.tip[0]), `指定彈珠：${qm.tip[0]}`);
ok(full.QUESTS.every(q => [q.what, q.goal, q.tip].every(x => x.length === 3)), '三語齊全');

// ---- 週章 ----
const w = load(8);
ok(w.weekMonday(new Date(2026, 11, 20)) === '2026-12-14' && w.weekMonday(new Date(2026, 11, 21)) === '2026-12-21', '星期日算同一週、星期一換週');
w.weekStampMark(); w.weekStampMark();
ok(w.weekStamp().days.length === 1 && w.weekStampClaim() === 0, '同一天只蓋一枚，沒滿不能領');
w.save.weekStamp.days = ['a', 'b', 'c', 'd', 'e'];
let g = w.save.gems; const pay = w.weekStampClaim();
ok(pay >= 300 && w.save.gems === g + pay && w.weekStampClaim() === 0, `五枚領 ${pay} 錠，只能領一次`);
w.save.weekStamp = { wk: '2000-01-03', days: ['a', 'b', 'c', 'd', 'e'], got: false }; g = w.save.gems;
ok(w.weekStamp().days.length === 0 && w.save.gems === g + pay, '上週蓋滿沒領，換週補發');

// ---- 續局 ----
const play = (a, n) => { for (let i = 0; i < n && !a.run.gameOver && a.run.dropsLeft > 0 && !a.run.inDraft; i++) { a.launchFromPlunger(0.6); let t = 0; while (a.run.balls.length && t++ < 4000) a.stepPhysics(1 / 60); } };
const r = load(14, { upgrades: { doubleDraft: 2 } });
r.startStage(9, 'campaign');
ok(r.runSnap() && r.runSnap().run.wave === 0, '開局就存了一份');
const paid = r.save.gems;
r.run.cash = 100; r.run.pegs.find(p => p.type === 'empty').type = 'gold';
play(r, 2);
const before = { cash: r.run.cash, left: r.run.dropsLeft, pegs: JSON.stringify(r.run.pegs.map(p => [p.type, p.level])) };
r.resumeRun();
ok(r.run.cash === before.cash && r.run.dropsLeft === before.left && JSON.stringify(r.run.pegs.map(p => [p.type, p.level])) === before.pegs, '接著打：錢、剩幾顆、盤面都一樣');
ok(r.save.gems === paid, '接著打不再收入場費');
r.launchFromPlunger(0.6); for (let t = 0; r.run.balls.length && t < 4000; t++) r.stepPhysics(1 / 60);
ok(Number.isFinite(r.run.cash), '接回來可以繼續發射');
const rnd = Math.random; Math.random = () => 0.95; // 這一波不要跳突發事件
r.run.cash = 9e6; r.run.dropsLeft = 1;
for (let n = 0; n < 8 && r.run.dropsLeft > 0 && !r.run.inDraft; n++) { r.launchFromPlunger(0.6); for (let t = 0; r.run.balls.length && t < 4000; t++) r.stepPhysics(1 / 60); } // 最後一顆偶爾會退回來，要打到真的沒珠
Math.random = rnd;
const tag = o => o && o.map(p => `${p.kind}:${p.key || (p.relic && p.relic.id) || ''}:${p.amt || ''}:${!!p.gold}`).join();
if (r.run.offer) {
  const o1 = tag(r.run.offer), picks = r.run.draftPicks; r.runKeep(); r.resumeRun();
  ok(tag(r.run.offer) === o1 && r.run.draftPicks === picks, '補給挑到一半重開，還是同一批、張數不變');
} else ok(false, '應該要有補給可挑');
const raw = r.runSnap(); r.finishRun(false);
ok(raw && !r.runSnap(), '結算後續局消失');
const c = load(0); c.startStage(0, 'campaign', true); c.runKeep();
ok(!c.runSnap(), '新手導覽不存續局');
const v = load(8); v.startVersus(0); v.runKeep();
ok(!v.runSnap(), '對戰不存續局');
const e = load(30); e.startStage(0, 'endless'); e.launchFromPlunger(0.5);
ok(e.runSnap().run.dropsLeft === e.run.dropsLeft, '無盡：珠子一發射就算用掉，重開不能重打');
for (const [mode, id] of [['daily', 0], ['weekly', 0], ['endless', 0]]) { const a = load(30); a.startStage(id, mode); play(a, 1); const x = [a.run.cash, a.currentWaveBill(), a.run.stage.id]; a.resumeRun(); ok(String([a.run.cash, a.currentWaveBill(), a.run.stage.id]) === String(x), `${mode} 續局帳單與盤面一致`); }

// ---- 失敗建議 ----
const f = load(9); f.startStage(5, 'campaign');
const ids = () => f.failTips().map(t => t.id);
Object.keys(f.run.inventory).forEach(k => { f.run.inventory[k] = 0; });
f.run.inventory.gold = 3;
ok(ids()[0] === 'spare' && /3 個零件/.test(f.failTips()[0].t[0]), '零件沒裝完先提醒');
Object.keys(f.run.inventory).forEach(k => { f.run.inventory[k] = 0; });
f.run.pockets = [1, 5, 1, 4, 1];
ok(ids()[0] === 'mid' && /只進 1 顆/.test(f.failTips()[0].t[0]), f.failTips()[0].t[0]);
f.run.pockets = [5, 1, 2, 0, 4];
ok(ids()[0] === 'side', f.failTips()[0].t[0]);
{ // 整局同一個力道：叫他換；自己有在換的、打不到十顆的不講；重打一局重新算
  const p = load(2), has = () => p.failTips().some(t => t.id === 'power');
  const shots = (n, pw) => { p.startStage(2, 'campaign'); Object.keys(p.run.inventory).forEach(k => { p.run.inventory[k] = 0; }); for (let i = 0; i < n; i++) { p.run.dropsLeft = 5; p.launchFromPlunger(pw(i)); p.run.balls.length = 0; } };
  shots(12, i => 0.5 + (i % 2 ? 0.025 : -0.025)); ok(has() && p.failTips()[0].id === 'power', '整局同一個力道：叫他換大力或小力');
  shots(9, () => 0.5); ok(!has(), '打不到十顆不講，重打也重新算');
  shots(12, i => 0.4 + i * 0.03); ok(!has(), '自己有在換力道的不講');
}
{ // 建議提到的零件，重打那一關的第一次補給一定有，而且只有一次
  for (const [tip, part] of [['mid', 'dohyo'], ['side', 'plank']]) for (let i = 0; i < 40; i++) {
    const a = load(9); a.save.lastRun = { s: 5, won: false, t: 1 }; a.save.lastTip = tip; a.startStage(5, 'campaign');
    const p = a.buildDraftPicks(), mine = p.filter(x => x.key === part);
    if (mine.length !== 1 || !mine[0].tip || p.length !== 3 || a.buildDraftPicks().some(x => x.tip)) { ok(false, `${tip} 第 ${i} 次：${p.map(x => x.key || x.kind)}`); break; }
    if (i === 39) ok(true, `${tip}：40 次都有 ${part}，換一批就不再保證`);
  }
  const no = (set, why, id = 5, mode = 'campaign', done = 9) => { const a = load(done); a.save.lastRun = { s: 5, won: false, t: 1 }; a.save.lastTip = 'mid'; set(a.save); a.startStage(id, mode); ok(!a.tipPart(), why); };
  no(s => { s.lastRun.won = true; }, '過關後不再給');
  no(() => {}, '換別關不給', 4);
  no(s => { s.lastTip = 'star'; }, '建議沒提到零件就不給');
  no(s => { s.lastRun.s = 0; }, '第一關只有四種基本零件，不給', 0, 'campaign', 0);
}
const t1 = f.failTip(), t2 = f.failTip();
ok(t1 !== t2, '連輸兩次不會講同一句');
const f0 = load(1); f0.startStage(1, 'campaign');
ok(f0.failTips().every(t => t.id !== 'link' && t.id !== 'gear'), '沒開放的功能不會提');

{ // 前幾關打不過：帶去齒輪、彈珠頁
  const g = load(2); g.startStage(2, 'campaign');
  g.stuckNote(false);
  ok(!g.featureOn('upgrades') && !g.stuckShops().length, '輸第 1 次：還沒開放的先不開');
  g.stuckNote(false);
  ok(g.featureOn('upgrades') && g.featureOn('marbles') && g.stuckShops().map(x => x.id).join() === 'upgrades,marbles', '同一關連輸 2 次：齒輪和彈珠提早開，結算有兩顆鈕');
  ok(g.failTips().length && g.failTips().every(x => x.id !== 'gear'), '有鈕就不用文字再講一次，而且一定有一句建議');
  g.stuckNote(true);
  ok(g.featureOn('upgrades') && !g.save.stuck, '過關後不會又鎖回去');
  const h = load(1); h.startStage(1, 'campaign'); h.stuckNote(false); h.run.stage = h.STAGES[2]; h.stuckNote(false);
  ok(!h.save.shopEarly, '不同關各輸一次不算');
  const k = load(12); k.startStage(12, 'campaign');
  ok(!k.stuckShops().length, '後面的關卡不放這兩顆鈕');
  k.startStage(0, 'endless');
  ok(!k.stuckShops().length, '只有主線才放');
}

// ---- 每日番付 ----
const d4 = load(4), d5 = load(5), d12 = load(12);
ok(!d4.challengeOpen() && d5.challengeOpen() && !d5.featureOn('challenge') && d12.featureOn('challenge'), '過第 5 關開每日番付，第 12 關才開名台與無盡');
ok(d5.getDailyConfig().stage.id < 5 && d5.getDailyConfig().bills[0] < load(30).getDailyConfig().bills[0], '前面的玩家只抽打過的台、帳單較低');
const dc = d5.getDailyConfig().stage.id; d5.save.clearedStages = [...Array(30).keys()];
ok(d5.getDailyConfig().stage.id === dc, '同一天不會因為過關換台');

// ---- 加倍帳單 ----
const b = load(12);
ok(b.billTierCan(0, 1) && !b.billTierCan(0, 2) && !b.billTierCan(12, 1) && load(13).billTierCan(12, 1) && load(30).billTierCan(29, 1) && !load(10).billTierCan(0, 1), '照順序開、三十關都有、沒過的關不行、過第 11 關才開放');
{ const z = load(30), S = z.STAGES.filter(s => s.id < 30), sum = a => a.reduce((n, s) => n + [1, 2, 3].reduce((m, i) => m + z.billTierReward(s, i), 0), 0);
  ok([[6, '5,12,30'], [8, '5,12,30'], [9, '4,10,20'], [10, '3,5,8'], [11, '3,5,8'], [0, '10,30,80'], [2, '10,30,80'], [3, '5,15,40'], [5, '5,15,40'], [12, '2,3,4']].every(([i, w]) => z.tiersOf(z.STAGES[i]).slice(1).map(x => x.mult).join() === w) && z.tiersOf({ ch: 3 })[2].name[0] === '竹', '第 1～12 關倍率照關調高');
  ok(z.STAGES.filter(s => s.id < 30).every(s => z.tiersOf(s).slice(1).map(x => x.name[0]).join('') === '梅竹松'), '三十關的印都叫梅竹松');
  ok([4, 5, 6, 7].every(ch => z.tiersOf({ ch }).slice(1).map(x => x.mult).join() === '2,3,4') && z.tiersOf({ ch: 8 }).slice(1).map(x => x.mult).join() === '1.5,2,3' && z.tiersOf({ ch: 9 }).slice(1).map(x => x.mult).join() === '1.2,1.5,2', '第 9、10 區倍率另外定');
  const late = sum(S.filter(s => s.id >= 12)); ok(late > 18000 && late < 24000, `第 13～30 關三枚印共 ${late} 錠（約 2.1 萬）`);
  // 帳單會被隨機抽到的「帳單 ×1.12」影響：兩次都拿掉再比，才不會時過時不過
  const bill30 = o => { z.startStage(29, 'campaign', false, o); z.run.mutator = null; return z.currentWaveBill(); };
  const p = bill30(); z.save.stageSeals = { 29: 0 }; const q = bill30({ tier: 1 }); ok(z.run.billTier === 1 && Math.abs(q / p - 1.2) < 0.001, '第 30 關「梅」帳單 1.2 倍');
  z.save.stageSeals = { 27: 3, 28: 3, 29: 3 }; ok(z.vsCosOwned('title', 'g_9') && !z.vsCosOwned('title', 'g_8'), '帝都三關都「松」：頭銜變金色'); }
b.startStage(0, 'campaign'); const b1 = b.currentWaveBill();
b.startStage(0, 'campaign', false, { tier: 1 });
ok(b.currentWaveBill() === b1 * b.tiersOf(b.STAGES[0])[1].mult, '帳單照倍數');
b.startStage(0, 'campaign', false, { tier: 3 });
ok(b.run.billTier === 0, '跳級不給打');
const win = (id, tier) => { b.save.dailyStats = {}; b.startStage(id, 'campaign', false, { tier }); b.run.cash = 100; const g0 = b.save.gems; b.finishRun(true); return b.save.gems - g0; };
const base = win(1, 0), first = win(1, 1), again = win(1, 1);
ok(first === base + b.billTierReward(b.STAGES[1], 1) && again === base && b.stageSeal(1) === 1, `首次蓋印多給 ${first - base} 錠，再打不重給`);
[0, 2].forEach(i => win(i, 1)); [0, 1].forEach(i => win(i, 2));
ok(!b.vsCosOwned('crest', 'k_0'), '差一關還沒有名札花紋');
win(2, 2);
ok(b.vsCosOwned('crest', 'k_0') && !b.vsCosOwned('title', 'g_0'), '一區三關都「竹」：名札花紋到手');
b.save.vsCos.equip[0].title = 'c_0'; [0, 1, 2].forEach(i => win(i, 3));
ok(b.vsCosOwned('title', 'g_0') && b.save.vsCos.equip[0].title === 'g_0', '一區三關都「松」：頭銜變金色，掛著的自動換');
b.startStage(0, 'campaign', false, { tier: 1 }); b.finishRun(false);
ok(b.stageSeal(0) === 3, '輸了不會掉朱印');
ok(['k_0', 'k_1', 'k_2', 'k_3'].every(k => b.KAMON[k]), '四區名札花紋都有圖');
// ---- 存檔：新關號的存檔重開不能再搬關號（2026-12-17 以前第二次開遊戲進度會錯位） ----
{
  const all = [...Array(30).keys()];
  const s2 = loadShowaHeadless(GAME, HTML, { save: { gems: 100, tutorialDone: true, storySeen: { prologue: 1 }, stagesV9Migrated: true, stagesV10Migrated: true, upgradesV10Migrated: true, clearedStages: all } });
  ok(String(s2.save.clearedStages) === String(all), '新存檔重開，過關紀錄不會錯位');
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
