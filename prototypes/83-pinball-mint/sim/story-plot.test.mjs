// 主線謎題（第一區）：首領敗陣整段只播一次、老闆每關說一句、台子背面的字寫得進木板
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
  ok(all.every(l => l.zh.replace(/[「」|]/g, '').length <= 26), `第 ${+ch + 1} 區每句 26 字內`);
  const notes = p.after.filter(l => l.by === 'note');
  ok(notes.length === 1 && [notes[0].zh, notes[0].ja].every(t => t.split('|').every(k => k.length <= 5)), `第 ${+ch + 1} 區台子背面一行最多 5 字`);
  ok(api.chapterAfterLines(+ch).every(l => !l.text.includes('|')), `第 ${+ch + 1} 區對話框沒有換行記號`);
}
ok(api.chapterAfterLines(1).length === 1, '還沒改的地區照舊只有一句');
console.log(bad ? `\n${bad} 項沒過` : '\n全部通過');
process.exit(bad ? 1 : 0);
