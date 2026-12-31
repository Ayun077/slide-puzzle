// 無盡帳單：整數好讀、每波都漲、結算金額不會被排行榜伺服器擋下
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const src = read('game.js').match(/const endlessBill = (w => \{.*?\});/), sql = read('supabase/endless.sql').match(/4 \* 300 \* power\(([\d.]+), p_wave\)/);
assert(src && sql, '找不到無盡帳單公式');
const bill = new Function('return ' + src[1])(), cap = w => 1200 * Math.pow(+sql[1], w);
assert(read('game.js').includes(`Math.min(cash, Math.floor(1200 * Math.pow(${sql[1]}, wave)))`), '上傳的金額要壓在伺服器上限內');
for (let w = 0; w < 60; w++) {
  assert(/^\d{1,2}0+$/.test(String(bill(w))), `第 ${w + 1} 波有零頭：${bill(w)}`);
  assert(bill(w + 1) / bill(w) > 1.45 && bill(w + 1) / bill(w) < 1.66, `第 ${w + 2} 波漲太多或太少`);
  if (w > 1) assert(bill(w) * 1.12 < cap(w), `第 ${w + 1} 波正常成績會被伺服器擋`);
}
console.log('PASS 無盡帳單：' + Array.from({ length: 12 }, (_, w) => bill(w)).join('、'));
