// 加倍帳單量幾倍過得了：跑 bill-fit 的機器人，用同一套 11 倍換算，印各倍率的過關率
// 用法：node sim/bill-tier.bench.mjs <關id,..> <局數> [彈珠] [改造 0～1]，例 node sim/bill-tier.bench.mjs 27,28,29 60 koban
// 改造 1＝全滿、裝魂、彈珠滿級；低於 1＝沒裝魂、彈珠 1 級，剛開放加倍帳單的人約 0.5
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [ids, n, m = 'koban', u = '1'] = process.argv.slice(2), K = { 3: [0.6, 0.85, 1], 4: [0.45, 0.65, 0.85, 1], 5: [0.45, 0.6, 0.75, 0.92, 1] };
const out = execFileSync(process.execPath, [fileURLToPath(new URL('bill-fit.bench.mjs', import.meta.url)), `${m}:${+u < 1 ? 1 : 3}`, ids, n, u], { env: { ...process.env, COMBO: '1', PW: '0.45', PINS: '1', SOULS: +u < 1 ? '' : 'sakura,jade,koban' }, encoding: 'utf8', maxBuffer: 1e8 });
for (const l of out.split('\n').filter(x => x.startsWith('JSON'))) {
  const d = JSON.parse(l.slice(4)), k = K[d.B.length], best = d.outs.map(o => Math.min(...d.B.map((b, w) => 11 * k[w] * o[w] / b)));
  console.log(`第${d.id + 1}關 ` + (process.env.XS || '1,1.2,1.5,2,3,4').split(',').map(Number).map(x => `×${x} ${Math.round(100 * best.filter(v => v >= x).length / best.length)}%`).join('  '));
}
