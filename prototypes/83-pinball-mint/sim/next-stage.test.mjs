// 過關後的「下一關」：該出現時才出現，買不起、沒過、不是主線都不給
import fs from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const hook = '  if (FULL_TEST) fillFullSave();';
const src = read('game.js');
if (!src.includes(hook)) throw new Error('找不到掛勾');
const api = loadShowaHeadless(src.replace(hook, '  save.__t = { startStage, finishRun, nextStageOf, stageEntryFee, STAGES, run: () => run };\n' + hook), read('index.html'));
const t = api.save.__t, s = api.save;
let bad = 0;
const ok = (c, m) => { console.log((c ? 'OK  ' : 'NG  ') + m); if (!c) bad++; };
const play = (id, won, gems, done, mode = 'campaign') => {
  s.clearedStages = done.slice(); s.gems = 9999; t.startStage(id, mode);
  const r = t.run(); r.cash = 1e6; t.finishRun(won); s.gems = gems;
  return t.nextStageOf(r);
};
ok(play(0, true, 9999, [])?.id === 1, '過第 1 關 → 第 2 關');
ok(play(2, true, 9999, [0, 1])?.id === 3, '過首領 → 下一區');
ok(play(0, true, t.stageEntryFee(t.STAGES[1]) - 1, []) === null, '付不起入場費就不出現');
ok(play(0, true, t.stageEntryFee(t.STAGES[1]), [])?.id === 1, '剛好付得起就出現');
ok(play(1, false, 9999, [0]) === null, '沒過關不出現');
ok(play(29, true, 9999, [...Array(29).keys()]) === null, '主線最後一關沒有下一關');
ok(play(0, true, 9999, [0], 'daily') === null, '每日番付不出現');
console.log(bad ? 'FAIL' : 'PASS');
process.exit(bad ? 1 : 0);
