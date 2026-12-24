// 回饋單 SQL 測試：用 PGlite 真的跑 feedback.sql（需要 PGLITE_DIR，說明見 wallet-sql.test.mjs；沒裝就略過）
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), dir = process.env.PGLITE_DIR;
if (!dir) { console.log('SKIP 沒有設定 PGLITE_DIR'); process.exit(0); }
const { PGlite } = await import(pathToFileURL(join(dir, 'node_modules', '@electric-sql', 'pglite', 'dist', 'index.js')).href);
const db = new PGlite();
const sql = readFileSync(join(here, '..', 'supabase', 'feedback.sql'), 'utf8').replace(/\r\n/g, '\n');
await db.exec(`create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;`); // 跟 Supabase 的預設一樣
await db.exec(sql);
await db.exec(sql); // 可重複執行
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const as = async (role, q, p) => { try { return { v: await db.transaction(async tx => { await tx.exec(`set local role ${role}`); return (await tx.query(q, p)).rows; }) }; } catch (e) { return { e: e.message }; } };
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
const send = (o = {}, role = 'anon') => {
  const r = { p_id: id(), p_game: 'camp', p_lang: 'zh', p_ver: '1', p_progress: '第 3 關', p_answers: { 好玩嗎: '很好玩' }, p_stuck: '', p_wish: '', ...o };
  const k = Object.keys(r);
  return as(role, `select public.submit_feedback(${k.map((x, i) => `${x} => $${i + 1}`).join(', ')}) r`, k.map(x => (x === 'p_answers' ? JSON.stringify(r[x]) : r[x])));
};
const denied = r => /permission denied/.test(r.e || '');
const total = async () => (await db.query('select count(*)::int c from public.feedback')).rows[0].c;
for (const g of ['showa', 'shimenawa', 'monster', 'darwin', 'camp']) ok((await send({ p_game: g })).v?.[0].r === 'ok', `${g} 收得下`);
ok((await send({}, 'authenticated')).v?.[0].r === 'ok', '登入的玩家也能投');
const same = id();
await send({ p_id: same });
const before = await total();
ok((await send({ p_id: same })).v?.[0].r === 'ok' && await total() === before, '同一張重送不會變兩張');
ok((await send({ p_game: 'other' })).e, '不認識的遊戲被拒');
ok((await send({ p_stuck: '字'.repeat(61) })).e && (await send({ p_wish: '字'.repeat(61) })).e, '填空超過 60 字被拒');
ok((await send({ p_stuck: '字'.repeat(60), p_wish: '字'.repeat(60), p_progress: '字'.repeat(40) })).v, '剛好 60 字收得下');
const long = Array.from({ length: 900 }, (_, i) => String.fromCharCode(0x4e00 + i)).join('');
ok((await send({ p_answers: [1] })).e && (await send({ p_answers: { a: long } })).e, '答案不是物件、太大被拒');
for (const role of ['anon', 'authenticated']) {
  ok(denied(await as(role, 'select * from public.feedback')), `${role} 讀不到別人的回饋`);
  ok(denied(await as(role, `update public.feedback set wish = 'x'`)) && denied(await as(role, `insert into public.feedback (id, game) values ('${id()}', 'camp')`)), `${role} 不能直接改表格`);
}
await db.exec(`insert into public.feedback (id, game) select gen_random_uuid(), 'camp' from generate_series(1, 300)`);
ok((await send()).v?.[0].r === 'busy', '一小時超過 300 張就說忙');
await db.exec(`update public.feedback set created_at = now() - interval '2 hours'`);
ok((await send()).v?.[0].r === 'ok', '過一小時又收');
const views = sql.split('\n').filter(l => /^-- (select|from)/.test(l)).map(l => l.slice(3)).join('\n').split(';').filter(s => s.trim());
for (const q of views) ok((await db.query(q)).rows.length > 0, '註解裡看結果的查詢跑得動');
console.log(bad ? `沒過 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
