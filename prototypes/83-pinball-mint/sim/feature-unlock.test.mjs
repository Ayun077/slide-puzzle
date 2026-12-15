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
ok(a0.run.nudgesLeft === 0, '第一關還沒有拍台');
ok(Object.values(a0.run.inventory).reduce((x, y) => x + y, 0) === 2, '第一關只有兩個零件');
let basic = true;
for (let i = 0; i < 60; i++) a0.buildDraftPicks().forEach(p => { if (p.kind === 'relic' || /^wild/.test(p.kind) || (p.kind === 'part' && (p.amt !== 1 || !['gold', 'split', 'mult', 'fan'].includes(p.key)))) basic = false; });
ok(basic, '第一關的補給只有四種基本零件，各 1 個');
const a1 = load(1);
a1.startStage(1, 'campaign');
ok(a1.run.nudgesLeft > 0, '過第一關後可以拍台');

// 老玩家：已達成的不再跳卡；規則改過的兩項再教一次
const old = load(15, { featSeen: ['upgrades', 'marbles'] });
old.featureMigrate();
ok(old.save.featVer === 3 && F.filter(f => f.at <= 15).every(f => old.save.featSeen.includes(f.id)), '老存檔：已達成的全部當作看過');
ok(!old.save.lessonDone.includes('link') && !old.save.lessonDone.includes('family') && !old.save.lessonDone.includes('nudge') && old.save.lessonDone.includes('branch'), '老存檔：只再教拍台、零件搭配與三件成套');
old.startStage(10, 'campaign');
ok(old.run.lesson && old.run.lesson.id === 'nudge', '下一局先補教拍台');
old.save.lessonDone.push('nudge');
const v2 = load(5, { featVer: 2, featSeen: ['nudge', 'relics'], lessonDone: ['nudge', 'relics'] });
v2.featureMigrate(); v2.featureMigrate();
ok(v2.save.featVer === 3 && v2.save.lessonDone.join() === 'relics', '上一版的存檔也補教一次拍台');
old.startStage(10, 'campaign');
ok(old.run.lesson && old.run.lesson.id === 'link' && old.run.lesson.holes.length === 2, '下一局先教零件搭配，標出兩個孔');
ok(old.run.inventory.gold > 0 && old.run.inventory.abacus > 0, '教學要用的零件會送');
const [h1, h2] = old.run.lesson.holes.map(i => old.run.pegs.find(p => p.id === i));
h1.type = 'gold'; h2.type = 'abacus';
const b = { val: 100 };
old.partLink(b, h1); old.partLink(b, h2);
ok(old.run.lesson.until > 0 && old.save.lessonDone.includes('link'), '兩頭都撞到，這一課就過');
old.startStage(10, 'campaign');
ok(old.run.lesson && old.run.lesson.id === 'family', '再下一局教三件成套');
old.startStage(0, 'versus');
ok(!old.run.lesson, '對戰不會跳教學');

ok(Object.values(a0.LESSONS).every(l => l.start && l.text && l.ok), '教學都有開始、提示、完成');
ok(F.every(f => new RegExp(`\\n    ${f.id}\\(c, s\\)`).test(GAME)), '每項都有示範動畫');
const words = JSON.stringify([a0.STORY_PROLOGUE, a0.STORY_EPILOGUE, a0.CHAPTER_STORY, a0.CHAPTER_TALK]);
ok(!/一台一台|打平/.test(words + readFileSync(new URL('story-art.js', R), 'utf8')), '劇情裡沒有難懂的舊台詞');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
