// 排位入場費：手機端與伺服器（wallet.sql）的價目、階級門檻要一致；新手階級免費
// node sim/ladder-fee.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const game = readFileSync(join(root, 'game.js'), 'utf8');
const sql = readFileSync(join(root, 'supabase', 'wallet.sql'), 'utf8');
let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const nums = s => s.split(',').map(Number);
const fees = nums(game.match(/LADDER_FEES = \[([^\]]+)\]/)[1]);
const tiers = [...game.match(/LADDER_TIERS = \[([\s\S]*?)\];/)[1].matchAll(/min: (\d+)/g)].map(m => +m[1]);
check(fees.length === tiers.length, '每個階級都有價目');
check(String(nums(sql.match(/v_fees\s+int\[\] := array\[([^\]]+)\]/)[1])) === String(fees), `伺服器價目一致：${fees.join('／')}`);
check(String(nums(sql.match(/v_tiers\s+int\[\] := array\[([^\]]+)\]/)[1])) === String(tiers), '伺服器階級門檻一致');
check(tiers.every((t, i) => t > 1000 || fees[i] === 0), '起始 1000 分以下免費，新玩家一定打得了');
check(fees.every((f, i) => !i || f >= fees[i - 1]) && fees.every(f => f % 5 === 0), '隨階級調高，且換算御用金是整數');
process.exit(fail ? 1 : 0);
