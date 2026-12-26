// 無盡帳單：遊戲與排行榜伺服器的漲幅要一致，不然高波數的正常成績會被擋
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const game = read('game.js').match(/300 \* Math\.pow\(([\d.]+), run\.wave\)/), sql = read('supabase/endless.sql').match(/4 \* 300 \* power\(([\d.]+), p_wave\)/);
assert(game && sql, '找不到無盡帳單公式');
assert.equal(game[1], sql[1], '遊戲與 endless.sql 的漲幅不一樣');
console.log('PASS 無盡帳單漲幅一致：' + game[1]);
