// 遮罩導覽：文字齊全、舊存檔不會被一次轟炸、每個目標都真的存在
// 用法：node sim/tour.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = n => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: n > 0, playerName: 't', gems: 100, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const a = load(0);
a.startStage(0, 'campaign', true);
const all = a.HUB_TOURS.concat(a.RUN_TOURS), steps = all.flatMap(t => t.steps());
ok(new Set(all.map(t => t.id)).size === all.length, '每段的代號不重複');
ok(steps.every(s => s.title && s.title.length <= 18 && s.body.split('\n').every(x => x.length <= 24)), '標題 18 字內、說明一行 24 字內');
ok(all.every(t => t.steps().length <= 4), '一段最多四步');
ok(steps.every(s => (s.target.match(/[#.][\w-]+|data-\w+/g) || []).every(x => (GAME + HTML).replace(`target: '${s.target}'`, '').includes(x.replace(/^[#.]/, '').replace('data-mode', 'dataset.mode')))), '每個要亮的地方都存在');
a.tourMigrate();
ok(load(0).save.tours.length === 0, '新玩家全部都會講');
const old = load(15);
ok(a.RUN_TOURS.every(t => old.save.tours.includes(t.id)) && old.save.tours.includes('home') && !old.save.tours.includes('upgrades'), '舊存檔：基本操作不重教，各分頁還是會講一次');
{ // 玩家回饋（2027-01-02）：「每次更新都要重新看教學很煩」
  const seen = (n, tours) => { const g = load(n); g.save.tours = tours; return g; };
  const vet = seen(26, ['home', 'codex']);
  ok(a.RUN_TOURS.every(t => vet.tourSeen(t.id)) && ['map', 'arrows', 'replay', 'region', 'move'].every(vet.tourSeen), '打到 26 關、看過的記號不齊：基本教學一段都不補播');
  ok(a.RUN_TOURS.every(t => a.TOUR_OLD[t.id.split(':')[0]]), '每段局內教學都填了「過幾關就不用教」');
  const two = seen(2, []);
  ok(a.RUN_TOURS.concat(a.HUB_TOURS).every(t => !two.tourSeen(t.id)), '只過 2 關的新玩家：每段都還會教');
  ok(!seen(8, []).tourSeen('relic') && !seen(8, []).tourSeen('pt:gong'), '第 7 關才開放的小物、剛換的流派，剛碰到的人還是會教');
  ok(!vet.tourSeen('weekly') && !vet.tourSeen('rank'), '沒打開過的分頁，第一次打開還是講一句');
}
{ // 流派第一次由釘師傅來講
  const g = load(2), i = g.RUN_TOURS.findIndex(x => x.id === 'sect1'), T1 = g.RUN_TOURS[i];
  g.startStage(1, 'campaign'); g.run.offer = g.buildDraftPicks();
  ok(T1.when(g.run) && T1.steps()[0].face === 'pt4', '第一次出現流派牌：釘師傅來講');
  ok(T1.steps()[0].duo.length === 2 && new Set(T1.steps()[0].duo).size === 2, '第一次出現流派牌：補給上的兩派並排各演一次');
  ok(g.patronSay('nail')[0].startsWith('「我釘了'), '沒聽過介紹：照原本的自我介紹');
  g.save.nailMet = 1;
  ok(g.patronSay('nail')[0].startsWith('「又是我'), '聽過介紹：之後來店裡改說「又是我」');
  g.run.sect = 'split';
  ok(!T1.when(g.run), '已經選了派就不講');
  ok(!g.RUN_TOURS.some(x => x.draft && x.when(g.run) && !['draft'].includes(x.id)), '選派之後的補給不再跳提示');
  g.run.sect = ''; g.save.tours.push('sect2');
  ok(!T1.when(g.run), '老玩家不補講');
  const z = load(0); z.startStage(0, 'campaign', true); z.run.offer = z.buildDraftPicks();
  ok(!T1.when(z.run) && !z.RUN_TOURS[i].when(z.run), '第一關沒有流派，不講');
  Object.assign(z.run, { coachStep: 0, handShots: 9, relics: [{ id: 'maneki', lv: 1 }], wave: 2 });
  ok(z.RUN_TOURS.filter(x => x.when(z.run)).map(x => x.id).join() === 'auto' && z.RUN_TOURS.find(x => x.id === 'auto').steps().length === 1, '第一關要按「知道了」的只有連發一張');
}
{ // 六位常客各教一派
  const g = load(4), pt = g.RUN_TOURS.filter(x => x.sect);
  g.startStage(3, 'campaign'); g.run.coachStep = 0;
  ok(pt.map(x => x.sect).sort().join() === Object.keys(g.SECTS).sort().join(), '六派都有人教');
  ok(new Set(pt.map(x => x.steps()[0].face)).size === 6 && pt.every(x => x.steps().length === 1 && !x.steps()[0].body), '六位常客各教一派，每人只講一句');
  g.run.sect = '';
  ok(pt.every(x => !x.when(g.run)), '還沒選派沒有人來');
  ok(pt.every(x => { g.run.sect = x.sect; return pt.filter(y => y.when(g.run)).length === 1 && x.when(g.run); }), '選了哪派，只有那一位來');
  g.run.sect = ''; g.run.wave = 1;
  g.applyDraftPick({ kind: 'part', key: 'split', amt: 2, road: 'split' });
  const kid = pt.find(x => x.sect === 'split');
  ok(!kid.when(g.run), '剛選完那一波常客先不來');
  g.run.wave = 2;
  g.applyDraftPick({ kind: 'part', key: 'split', amt: 2, road: 'split' });
  ok(g.run.sectWave === 1 && kid.when(g.run), '下一波才來，再拿同一派也不會往後延');
}
for (const s of a.ARTIFACT_SETS) for (const p of s.pieces) { const b = a.STAGES[p.stageId].bills.at(-1); ok(p.minScore > b * 1.25 && p.minScore < b * 1.45, `${p.name}：帳單 ${b} → 要 ${p.minScore}`); }
{ // 簽到不接在第一次的主頁導覽後面（2026-12-23）
  const one = load(1), today = one.getTodayKey();
  ok(one.loginBonusDue(), '隔天再來（或舊存檔）只過第 1 關，照樣簽到');
  one.save.homeDay = today;
  ok(!one.loginBonusDue(), '第一次回店面當天，過第 1 關先不跳簽到');
  one.save.clearedStages = [0, 1];
  ok(one.loginBonusDue(), '過第 2 關就可以簽到');
  one.save.login = { d: today, n: 1 };
  ok(!one.loginBonusDue(), '今天蓋過就不再跳');
}
ok(a.STORY_PROLOGUE.length <= 7 && a.STORY_PROLOGUE.every(l => l.zh && l.ja && l.en && l.zh.replace(/[「」\n]/g, '').length <= 36), '序章動畫最多 7 句字幕、每句 36 字內、三語齊全');
{ // 過第 1 關回主頁：主頁、選關頁各只講一步，其餘用到才講（2026-12-25）
  const T = id => a.HUB_TOURS.find(t => t.id === id), src = id => T(id).when.toString();
  ok(/!runSnap\(\)/.test(src('home')), '有打到一半的局：先不照亮「開始」，照著點會丟掉那一局');
  ok(T('home').steps().length === 1 && T('region').steps().length === 1, '主頁和選關頁第一次各只講一步');
  ok(['map', 'arrows'].every(id => src(id).includes('>= 3')) && src('replay').includes('nextFeeShort'), '地圖與換區等打通第一區，免費入場等付不起才講');
  ok(['map', 'replay', 'arrows'].every(id => T(id).steps().length === 1), '延後的每段也只有一步');
}
process.exit(bad ? 1 : 0);
