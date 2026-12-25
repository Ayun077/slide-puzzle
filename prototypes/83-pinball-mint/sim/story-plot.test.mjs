// 主線謎題（十區）：首領敗陣整段只播一次、老闆每關說一句、台子背面的字寫得進木板
// 用法：node sim/story-plot.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
const GAME = readFileSync(new URL('game.js', R), 'utf8'), HTML = readFileSync(new URL('index.html', R), 'utf8');
const api = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9999, storySeen: { prologue: 1 }, clearedStages: [] } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const win = id => { api.startStage(id, 'campaign'); api.run.cash = 1e6; api.finishRun(true); };
win(0); ok(api.save.storySeen.say0 === 1, '過第壹關，老闆說過第一句');
win(1); ok(api.save.storySeen.say1 === 1, '過第貳關，老闆說過第二句');
ok(!api.save.storySeen.after0, '首領還沒打，敗陣劇情沒播過');
win(2); ok(api.save.storySeen.after0 === 1 && api.save.storySeen.prologue === 1, '首領敗陣整段記成看過，序章紀錄還在');
for (const [ch, p] of Object.entries(api.CHAPTER_PLOT)) {
  const all = [...p.say, p.intro, ...p.after];
  ok(all.every(l => l.zh && l.ja && l.en), `第 ${+ch + 1} 區每句都有三種語言`);
  ok(all.every(l => l.zh.replace(/[「」|]/g, '').length <= 32), `第 ${+ch + 1} 區每句 32 字內`);
  const notes = p.after.filter(l => l.by === 'note');
  ok(notes.length === 1 && [notes[0].zh, notes[0].ja].every(t => t.split('|').every(k => k.length <= 6)), `第 ${+ch + 1} 區台子背面一行最多 6 字`);
  ok(!/\|[，。]/.test(notes[0].zh), `第 ${+ch + 1} 區台子背面標點不落在行首`);
  ok(api.chapterAfterLines(+ch).every(l => !l.text.includes('|')), `第 ${+ch + 1} 區對話框沒有換行記號`);
}
ok(Object.keys(api.CHAPTER_PLOT).length === 10 && Object.values(api.CHAPTER_PLOT).every(p => p.say.length === 2), '十區都有劇情，每區兩句過關台詞');
const ART = readFileSync(new URL('story-art.js', R), 'utf8');
const used = [...new Set(JSON.stringify([api.CHAPTER_PLOT, api.STORY_PROLOGUE, api.STORY_EPILOGUE]).match(/"scene":\d+/g).map(x => +x.slice(8)))];
const lost = used.filter(n => !new RegExp(`\\n ${n >= 30 ? n - 20 : n}\\(`).test(ART));
ok(!lost.length, `台詞用到的畫都存在${lost}`);
{ // 舊存檔早就打完三十關：重打帝都第一次也要看得到真相與結局
  const old = loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(30).keys()] } });
  old.startStage(29, 'campaign'); old.run.cash = 1e9; old.finishRun(true);
  ok(old.save.storySeen.after9 === 1, '舊存檔重打帝都，真相會播');
}
{ // 上一段劇情的人不能留到下一段：下一段第一句是旁白時，畫面上不該有人
  const a = loadShowaHeadless(`window.drawStoryPortrait = () => true;\n${GAME}`, HTML, { save: { tutorialDone: true, playerName: 't', gems: 9e6, storySeen: { prologue: 1 }, clearedStages: [...Array(30).keys()] } });
  a.startStage(29, 'campaign'); a.run.cash = 1e9; a.finishRun(true);
  const shown = !a.storyFace.classList.contains('hidden');
  a.startChairs();
  ok(shown && a.storyFace.classList.contains('hidden'), '新劇情從旁白開始，上一段的人物會收掉');
}
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
