// 加倍帳單量幾倍過得了：跑 bill-fit 的機器人，用同一套 11 倍換算，印各倍率的過關率
// 用法：node sim/bill-tier.bench.mjs <關id,..> <局數> [彈珠]，例 node sim/bill-tier.bench.mjs 27,28,29 60 koban
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [ids, n, m = 'koban'] = process.argv.slice(2), K = { 3: [0.6, 0.85, 1], 4: [0.45, 0.65, 0.85, 1], 5: [0.45, 0.6, 0.75, 0.92, 1] };
const out = execFileSync(process.execPath, [fileURLToPath(new URL('bill-fit.bench.mjs', import.meta.url)), `${m}:3`, ids, n, '1'], { env: { ...process.env, COMBO: '1', PW: '0.45', PINS: '1', SOULS: 'sakura,jade,koban' }, encoding: 'utf8', maxBuffer: 1e8 });
for (const l of out.split('\n').filter(x => x.startsWith('JSON'))) {
  const d = JSON.parse(l.slice(4)), k = K[d.B.length], best = d.outs.map(o => Math.min(...d.B.map((b, w) => 11 * k[w] * o[w] / b)));
  console.log(`第${d.id + 1}關 ` + [1, 1.2, 1.5, 2, 3, 4].map(x => `×${x} ${Math.round(100 * best.filter(v => v >= x).length / best.length)}%`).join('  '));
}
