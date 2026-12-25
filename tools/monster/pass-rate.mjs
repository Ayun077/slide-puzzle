// 模擬老手過關率。改卡片或數值後跑，不在 verify_game 裡（比較久，結果有誤差要自己判讀）
// 用法：node tools/monster/pass-rate.mjs [--vs=D:/bf-master] [--sec=100] [--tabs=3]
//   --vs 另一份專案（通常是線上的 master），兩邊同時跑、直接比較
// 誤差約 ±100/√局數 個百分點；差距比誤差小就不能說有變。各 250 局以上才看得出 9 個百分點的差別。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO, launch, wait } from './lib.mjs';

const opt = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const sec = +opt('sec', 100), tabs = +opt('tabs', 3), vs = opt('vs', '');
const bot = readFileSync(join(REPO, 'tools', 'monster', 'bot.js'), 'utf8');
const sides = [['這份', REPO], ...(vs ? [['對照', vs]] : [])].map(([name, repo]) => ({ name, repo, runs: [], errors: new Set() }));

const chrome = await launch();
try {
  const pages = await Promise.all(sides.flatMap(s => Array.from({ length: tabs }, async () => {
    const p = await chrome.page({ repo: s.repo, w: 450, h: 800, speed: 60, hide3d: true, save: { 'monsterDesk.prologue': '1', 'monsterDesk.onboarded': '1', 'monsterDesk.endings': '["peace"]' } });
    await p.js(`{${bot}}`);
    return [s, p];
  })));
  const end = Date.now() + sec * 1000;
  await Promise.all(pages.map(async ([s, p]) => {
    while (Date.now() < end) {
      const r = await Promise.race([p.js('window.__run()'), wait(Math.max(0, end + 5000 - Date.now()))]);
      if (r) s.runs.push(r);
    }
    p.errors.forEach(e => s.errors.add(e));
  }));
} finally { await chrome.close(); }

let bad = 0;
const rate = [];
for (const s of sides) {
  const n = s.runs.length, stuck = s.runs.filter(r => r.kind === 'STUCK'), win = s.runs.filter(r => !/^fired|STUCK/.test(r.kind)).length;
  if (!n) { console.log(`NG ${s.name} 一局都沒玩完`); bad++; continue; }
  const p = win / n; rate.push([p, n]);
  console.log(`${s.name}：${n} 局，過關 ${(p * 100).toFixed(0)}% ±${(196 * Math.sqrt(p * (1 - p) / n)).toFixed(0)}，藍章每局 ${(s.runs.reduce((a, r) => a + (r.clause || 0), 0) / n).toFixed(1)} 次`);
  const by = {};
  for (const r of s.runs) for (const [k, v] of Object.entries(r.by ?? {})) { by[k] ??= [0, 0, 0, 0]; v.forEach((x, i) => { by[k][i] += x; }); }
  for (const [k, v] of Object.entries(by).sort()) console.log(`   ${k.padEnd(7)} 每局 ${(v[0] / n).toFixed(1)} 張，每張 現金 ${(v[1] / v[0]).toFixed(2)} 保戶 ${(v[2] / v[0]).toFixed(2)} 勇者 ${(v[3] / v[0]).toFixed(2)}`);
  if (stuck.length) { bad++; console.log(`NG ${s.name} 有 ${stuck.length} 局卡住：${stuck[0].at}`); }
  if (s.errors.size) { bad++; [...s.errors].slice(0, 5).forEach(e => console.log(`NG ${s.name} 程式錯誤：${e}`)); }
}
if (rate.length === 2) {
  const [[a, n], [b, m]] = rate, err = 1.96 * Math.sqrt(a * (1 - a) / n + b * (1 - b) / m);
  console.log(`相差 ${((a - b) * 100).toFixed(0)} 個百分點，誤差 ±${(err * 100).toFixed(0)} → ${Math.abs(a - b) > err ? '有差' : '看不出差別'}`);
}
process.exit(bad ? 1 : 0);
