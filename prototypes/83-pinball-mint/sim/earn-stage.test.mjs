// 先打後付：錢不夠付最新一關時，推薦的那關免費入場，過關才扣門票，沒過就 0 錠
// node sim/earn-stage.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const api = loadShowaHeadless(read('game.js'), read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 0, storySeen: { prologue: 1 } } });
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const s = api.save, last = id => api.STAGES[id].bills.at(-1);
const at = (n, gems, k = 2) => { s.clearedStages = [...Array(n).keys()]; s.bestScores = Object.fromEntries(s.clearedStages.map(i => [i, last(i) * k])); s.gems = gems; s.lastWon = []; return api.earnStage(); };
ok(at(1, 0) === null, '只過第壹關：沒得推薦，退回第壹關');
ok([...Array(29).keys()].every(i => { const st = at(i + 2, 0); return st && !st.boss && s.clearedStages.includes(st.id); }), '過第 2 關以後，0 錠也有推薦，都是過過的、不是首領');
ok(at(20, 0, 1).id < at(20, 0, 3).id, '勉強過的人推薦舊一點的關');
const st = at(20, 0), fee = api.stageEntryFee(st);
api.startStage(st.id, 'campaign');
ok(api.run && s.gems === 0 && api.run.lateFee === fee && api.run.entryFee === 0, `0 錠進得了第 ${st.id + 1} 關，記著門票 ${fee}`);
api.run.cash = last(st.id);
const shown = api.closeReward();
api.finishRun(true);
ok(s.gems === shown && s.gems >= api.repeatReward(st) - fee && s.gems > 0, `過關入帳 ${s.gems}，跟提早打烊寫的一樣`);
at(20, 0); api.startStage(st.id, 'campaign'); api.run.wave = 3; api.finishRun(false);
ok(s.gems === 0, '沒過關：0 錠，不欠錢也不退票');
at(20, 0); api.startStage(st.id, 'campaign', false, { tier: 1 });
ok(s.gems === 0 && (!api.run || !api.run.lateFee), '加倍帳單不能先打後付');
// 過一次就換一關，三關輪完再回頭；沒過關不換
at(20, 0);
const seen = [];
for (let i = 0; i < 6; i++) {
  s.gems = 0; const e = api.earnStage(); seen.push(e.id + 1);
  api.startStage(e.id, 'campaign'); api.run.wave = 2; api.finishRun(false);
  if (api.earnStage() !== e) ok(false, '沒過關不該換');
  s.gems = 0; api.startStage(e.id, 'campaign'); api.run.cash = last(e.id); api.finishRun(true);
  s.gems = 0; if (!api.payLater(e)) ok(false, '剛過的那關按「再打一次」要照樣免費入場');
}
ok(new Set(seen.slice(0, 3)).size === 3 && seen.slice(3).join() === seen.slice(0, 3).join(), `輪流推薦：第 ${seen.join('、')} 關`);
ok([...Array(27).keys()].every(i => { at(i + 4, 0); return api.earnPool().length >= 2; }), '過第 4 關以後都有得輪');
at(20, 0); s.lastWon = 'x'; ok(!!api.earnStage(), '存檔壞掉也推薦得出來');
at(20, 0);
const other = api.STAGES.find(x => x.id > 0 && !x.boss && !api.earnPool().includes(x));
ok(!api.payLater(other), '沒被推薦的關照常收門票');
at(20, 5000); api.startStage(st.id, 'campaign');
ok(s.gems === 5000 - fee && !api.run.lateFee, '錢夠付最新一關的人照常先付');
console.log(bad ? 'FAIL' : 'PASS');
process.exit(bad ? 1 : 0);
