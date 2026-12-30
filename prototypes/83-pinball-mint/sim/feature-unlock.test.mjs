// 功能照通關進度開放：一關最多一項、沒開放前沒效果、老存檔不連跳、第一局教學只教一次
// 用法：node sim/feature-unlock.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const load = (n, extra = {}) => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: n > 0, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(n).keys()], ...extra } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };

const a0 = load(0);
const F = a0.FEATURES;
ok(new Set(F.map(f => f.at)).size === F.length, '一關最多開放一項');
ok(F.every(f => [f.zh, f.ja, f.en].every(x => x.length === 2 && x[0] && x[1])), '每項都有三語招牌與一句話');
ok(F.every(f => f.zh[1].length <= 18), '中文說明都在 18 字內');
ok(F.every(f => !a0.featureOn(f.id)), '新玩家一項都還沒開');
ok(F.every(f => { const b = load(f.at - 1), c = load(f.at); return !b.featureOn(f.id) && c.featureOn(f.id); }), '每一項都在排定的那關開放');

a0.startStage(0, 'campaign', true);
ok(Object.values(a0.run.inventory).reduce((x, y) => x + y, 0) === 2, '第一關只有兩個零件');
let basic = true;
for (let i = 0; i < 60; i++) a0.buildDraftPicks().forEach(p => { if (p.kind === 'relic' || /^wild/.test(p.kind) || (p.kind === 'part' && (p.amt !== 1 || !['gold', 'split', 'mult', 'fan'].includes(p.key)))) basic = false; });
ok(basic, '第一關的補給只有四種基本零件，各 1 個');

// 老玩家：已達成的不再跳卡；規則改過的注連連動再教一次
const old = load(15, { featSeen: ['upgrades', 'marbles'] });
old.featureMigrate();
ok(old.save.featVer === 4 && F.filter(f => f.at <= 15).every(f => old.save.featSeen.includes(f.id)), '老存檔：已達成的全部當作看過');
ok(!old.save.lessonDone.includes('link') && old.save.lessonDone.includes('branch'), '老存檔：清掉舊課，並補教新版注連連動');
const v2 = load(5, { featVer: 3, featSeen: ['nudge', 'relics', 'grow', 'family'], lessonDone: ['nudge', 'relics', 'grow', 'family'] });
v2.featureMigrate(); v2.featureMigrate();
ok(v2.save.featVer === 4 && v2.save.lessonDone.join() === 'relics', '舊版存檔升到 v4，移除已刪除的成長、成套與拍台');
old.startStage(10, 'campaign');
ok(old.run.lesson && old.run.lesson.id === 'link' && old.run.lesson.holes.length === 2, '下一局先教注連連動，標出兩個孔');
ok(old.run.inventory.gold > 0 && old.run.inventory.abacus > 0, '教學要用的零件會送');
const [h1, h2] = old.run.lesson.holes.map(i => old.run.pegs.find(p => p.id === i));
h1.type = 'gold'; h2.type = 'abacus';
const b = { val: 100 };
old.partLink(b, h1); old.partLink(b, h2);
ok(old.run.lesson.until > 0 && old.save.lessonDone.includes('link'), '兩頭都撞到，這一課就過');
{ // 教連動時手快亂裝：不能卡在「裝進發光的孔」卻沒有零件可裝
  const go = () => { const g = load(5, { lessonDone: [], featSeen: ['link'] }); g.startStage(5, 'campaign'); const r = g.run; return { g, r, hs: r.lesson.holes.map(i => r.pegs.find(p => p.id === i)), far: r.pegs.filter(p => p.type === 'empty' && !r.lesson.holes.includes(p.id)) }; };
  const empty = r => Object.keys(r.inventory).forEach(k => { r.inventory[k] = 0; }), sum = r => Object.values(r.inventory).reduce((x, y) => x + y, 0);
  { const { g, r } = go(); empty(r); g.lessonTick(); ok(r.lesson && r.inventory.gold === 1 && r.inventory.abacus === 1, '兩個都裝到別孔：各補一個'); empty(r); g.lessonTick(); ok(!r.lesson && !sum(r) && !g.save.lessonDone.includes('link'), '又裝到別孔：收掉，不再送，下一台再教'); }
  { const { g, r, hs } = go(); hs[0].type = 'gold'; empty(r); g.lessonTick(); ok(r.lesson && sum(r) === 1 && r.inventory.abacus === 1 && r.selectedPeg === 'abacus', '裝好一個、另一個裝錯：補一個不同款，而且已經選好'); }
  { const { g, r, hs } = go(); hs[0].type = 'gold'; r.inventory.gold = 2; r.selectedPeg = 'gold'; g.lessonNextPart(); ok(r.selectedPeg === 'abacus', '手上還有同款也會換選另一款'); }
  { const { g, r, hs } = go(); hs[0].type = hs[1].type = 'gold'; g.lessonTick(); ok(!r.lesson, '兩孔同一款牽不成繩：收掉'); }
  { const { g, r } = go(), n = sum(r); g.lessonTick(); ok(r.lesson && sum(r) === n, '正常裝的時候不會多送'); }
}
old.startStage(0, 'versus');
ok(!old.run.lesson, '對戰不會跳教學');

ok(Object.values(a0.LESSONS).every(l => l.start && l.text && l.ok), '教學都有開始、提示、完成');
ok(F.every(f => new RegExp(`\\n    ${f.id}\\(c, s\\)`).test(GAME)), '每項都有示範動畫');
const words = JSON.stringify([a0.STORY_PROLOGUE, a0.STORY_EPILOGUE, a0.CHAPTER_STORY, a0.CHAPTER_TALK, a0.CHAPTER_PLOT]);
ok(!/一台一台|打平/.test(words + readFileSync(new URL('story-art.js', R), 'utf8')), '劇情裡沒有難懂的舊台詞');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
