// 排位說明頁的階梯：七階、上高下低、自己那階標亮、入場費與送外觀寫在各階：node sim/ladder-sheet.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const api = loadShowaHeadless(readFileSync(join(here, '..', 'game.js'), 'utf8'), readFileSync(join(here, '..', 'index.html'), 'utf8'), { save: { tutorialDone: true } });
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); if (!ok) fail++; };

const h = api.ladderTierHtml(1260);
const rows = h.match(/<li[^>]*>/g) || [];
check(rows.length === 7, '七個階級各一列');
check(rows.filter(r => r.includes('cur')).length === 1 && h.indexOf('class="cur"') > h.indexOf('名人') && h.indexOf('class="cur"') < h.indexOf('二等'), '1260 分標亮在一等（上高下低）');
check(h.indexOf('番長') < h.indexOf('見習'), '番長在最上面');
check((h.match(/送外觀/g) || []).length >= 4, '一等以上標「送外觀」');
check(!api.ladderTierHtml(null).includes('class="cur"'), '沒上榜就不標亮');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
