// 補給卡說明的斷行：只能在詞跟詞之間換行，標點、助詞不會掉到行首，字一個都不能少
// node sim/card-wrap.test.mjs
import { readFileSync } from 'node:fs';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url);
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const api = loadShowaHeadless(readFileSync(new URL('game.js', R), 'utf8'), readFileSync(new URL('index.html', R), 'utf8'), { save: { tutorialDone: true, playerName: 't' } });
const plain = h => h.replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' ');
const bits = h => h.split(/<wbr>|<\/span>/).map(x => x.replace(/<[^>]*>/g, '')).filter(Boolean);
const texts = i => [...Object.values(api.DRAFT_FACE).map(f => f[1][i]), ...Object.values(api.RELIC_UP_DESC).flat().filter(Boolean).map(d => d[i]), ...api.RELICS.map(r => [r.desc, r.descJa, r.descEn][i])].filter(Boolean);
[['zh', 0, /^[，、。；：）」的了時]/], ['ja', 1, /^([，、。；：）」をにはがでへ]|と(?!き))/]].forEach(([lang, i, head]) => {
  api.save.settings.lang = lang;
  const all = texts(i), lost = all.filter(t => plain(api.phraseHtml(t)) !== t), heads = all.flatMap(t => bits(api.phraseHtml(t))).filter(b => head.test(b));
  ok(all.length > 60 && !lost.length, `${lang}：${all.length} 句的字都沒少${lost.length ? `：${lost[0]}` : ''}`);
  ok(!heads.length, `${lang}：標點、助詞不會在行首${heads.length ? `：${heads.join('｜')}` : ''}`);
});
api.save.settings.lang = 'zh';
[['大吉才有，小心凶', ['大吉', '小心']], ['撞到細銅釘多 $5', ['細銅釘', '$5']], ['補給四選一，每波第一次重抽免費', ['四選一', '重抽', '免費']], ['每波多 1 顆珠', ['1\u00a0顆']]].forEach(([t, keep]) => {
  const b = bits(api.phraseHtml(t));
  ok(keep.every(k => b.some(x => x.includes(k))), `「${t}」→ ${b.join('｜')}`);
});
// 升級說明：看到的人已經有這個小物，只講變多少；專有名詞、「改為」這種公文字不要再寫回來
const ups = Object.values(api.RELIC_UP_DESC).flatMap(r => [r[1][0], r[2][0]]), wordy = ups.filter(t => t.replace(/（.*?）/, '').length > 20 || /改為|額外|升至|觸發|自帶|贈|幣值|加成/.test(t));
ok(ups.length === 42 && !wordy.length, `升級說明都短、口語${wordy.length ? `：${wordy.join('｜')}` : ''}`);
const jaLong = api.RELICS.filter(r => r.descJa.replace(/（.*?）/, '').length > 30 || /即座|獲得|自動で|付与|衝突|発動。|。$/.test(r.descJa)).map(r => r.descJa);
ok(!jaLong.length, `日文一級說明都短、口語${jaLong.length ? `：${jaLong.join('｜')}` : ''}`);
api.save.settings.lang = 'en';
ok(api.phraseHtml('per brass pin') === 'per brass pin', '英文不動');
ok(!/\(\?<[=!]/.test(readFileSync(new URL('game.js', R), 'utf8')), 'game.js 沒有往回看的正規表達式（iOS 16.4 以前會整支讀不進來）');
console.log(bad ? `FAIL ${bad}` : '全部通過');
process.exit(bad ? 1 : 0);
