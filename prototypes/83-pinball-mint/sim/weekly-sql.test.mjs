// 本週名台排行榜 SQL 測試：用 PGlite（WASM 版 Postgres）真的跑 ladder.sql → account.sql → wallet.sql → endless.sql → weekly.sql → delete.sql
// 需要 PGlite：在任一資料夾 `npm install @electric-sql/pglite@0.3`，再把那個資料夾給 PGLITE_DIR：
//   PGLITE_DIR=<資料夾> node sim/weekly-sql.test.mjs
// 沒裝就略過（不算失敗）。
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const dir = process.env.PGLITE_DIR;
if (!dir) { console.log('SKIP 沒有設定 PGLITE_DIR'); process.exit(0); }
const base = join(dir, 'node_modules', '@electric-sql', 'pglite', 'dist');
const { PGlite } = await import(pathToFileURL(join(base, 'index.js')).href);
const { pgcrypto } = await import(pathToFileURL(join(base, 'contrib', 'pgcrypto.js')).href);

const db = new PGlite({ extensions: { pgcrypto } });
const sql = f => readFileSync(join(here, '..', 'supabase', f), 'utf8');
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema if not exists extensions;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create table auth.users (id uuid primary key);
  grant usage on schema public, auth, extensions to anon, authenticated, service_role;
`);
for (const f of ['ladder.sql', 'account.sql', 'wallet.sql', 'endless.sql', 'weekly.sql', 'delete.sql']) await db.exec(sql(f));
await db.exec(sql('weekly.sql')); // 可重複執行
await db.exec(sql('delete.sql'));

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const U = n => `${n}${n}${n}${n}${n}${n}${n}${n}-${n}${n}${n}${n}-4${n}${n}${n}-8${n}${n}${n}-${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}${n}`;
const U1 = U(1), U2 = U(2), U3 = U(3);

async function as(uid, q, params) {
  return db.transaction(async tx => {
    await tx.exec(`set local role authenticated; select set_config('test.uid', '${uid || ''}', true);`);
    const r = await tx.query(q, params);
    return r.rows[0] ? Object.values(r.rows[0])[0] : null;
  });
}
async function rows(uid, q, params) {
  return db.transaction(async tx => {
    await tx.exec(`set local role authenticated; select set_config('test.uid', '${uid || ''}', true);`);
    return (await tx.query(q, params)).rows;
  });
}
async function tryAs(uid, q, params) { try { return { ok: true, v: await as(uid, q, params) }; } catch (e) { return { ok: false, e: e.message }; } }
// 直接寫表（繞過限流與週次檢查），用來鋪測試資料
const seed = (uid, week, cash, name, at) => db.exec(
  `insert into public.weekly_scores (week, auth_uid, name, cash, runs, best_at, updated_at)
   values ('${week}', '${uid}', '${name}', ${cash}, 1, now() - interval '${at}', now() - interval '${at}')
   on conflict (week, auth_uid) do update set cash = excluded.cash, name = excluded.name, best_at = excluded.best_at, updated_at = excluded.updated_at`);

const THIS_WEEK = (await db.query('select public.weekly_now() as w')).rows[0].w;
const wk = THIS_WEEK instanceof Date ? THIS_WEEK.toISOString().slice(0, 10) : String(THIS_WEEK).slice(0, 10);
const shift = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const LAST_WEEK = shift(wk, -7);

// ---- 1. 這一週從星期一算起 ----
{
  const dow = new Date(wk + 'T00:00:00Z').getUTCDay();
  check(dow === 1, `weekly_now() 回傳星期一（${wk}，星期 ${dow}）`);
}

// ---- 2. 權限：沒登入不能傳、前端不能直接讀寫表 ----
check(!(await tryAs(null, `select public.weekly_submit('無名', '${wk}', 1000, 120)`)).ok, '沒登入不能回報成績');
check(!(await tryAs(U1, 'select count(*) from public.weekly_scores')).ok, '前端不能直接讀成績表（RLS 擋住）');
check(!(await tryAs(U1, `insert into public.weekly_scores (week, auth_uid, cash) values ('${wk}', '${U1}', 999999)`)).ok, '前端不能直接寫成績表');
{
  const r = await db.transaction(async tx => {
    await tx.exec('set local role anon');
    try { await tx.query(`select public.weekly_submit('x', '${wk}', 1000, 120)`); return true; } catch (_) { return false; }
  });
  check(!r, 'anon 角色沒有回報權限');
  const b = await db.transaction(async tx => {
    await tx.exec('set local role anon');
    try { await tx.query('select * from public.weekly_board(0, 10)'); return true; } catch (_) { return false; }
  });
  check(b, '沒登入也看得到排行榜');
}

// ---- 3. 擋離譜的數字 ----
check(!(await tryAs(U1, `select public.weekly_submit('甲', '${wk}', 2000001, 120)`)).ok, '金額超過上限被擋');
check(!(await tryAs(U1, `select public.weekly_submit('甲', '${wk}', 0, 120)`)).ok, '0 元被擋');
check(!(await tryAs(U1, `select public.weekly_submit('甲', '${wk}', 1000, 29)`)).ok, '不到 30 秒被擋');
check(!(await tryAs(U1, `select public.weekly_submit('甲', '${shift(wk, 7)}', 1000, 120)`)).ok, '下一週的成績被擋');
check(!(await tryAs(U1, `select public.weekly_submit('甲', '${shift(wk, -14)}', 1000, 120)`)).ok, '兩週前的成績被擋');

// ---- 4. 一人一週一筆，只留最高分 ----
{
  const a = await as(U1, `select public.weekly_submit('甲', '${wk}', 5000, 120)`);
  check(a.cash === 5000 && a.rank === 1 && a.total === 1, `第一筆：$${a.cash}、第 ${a.rank} 名、共 ${a.total} 人`);
  // 20 秒限流
  check(!(await tryAs(U1, `select public.weekly_submit('甲', '${wk}', 9000, 120)`)).ok, '20 秒內再傳一次被擋');
  await db.exec(`update public.weekly_scores set updated_at = now() - interval '1 minute' where auth_uid = '${U1}'`);
  const b = await as(U1, `select public.weekly_submit('甲', '${wk}', 9000, 120)`);
  check(b.cash === 9000, `打更高就更新（$${b.cash}）`);
  await db.exec(`update public.weekly_scores set updated_at = now() - interval '1 minute' where auth_uid = '${U1}'`);
  const c = await as(U1, `select public.weekly_submit('甲', '${wk}', 100, 120)`);
  check(c.cash === 9000, '打比較低不會把紀錄洗掉');
  const n = (await db.query(`select count(*)::int as n from public.weekly_scores where auth_uid = '${U1}' and week = '${wk}'`)).rows[0].n;
  check(n === 1, '同一人同一週只有一筆');
  const runs = (await db.query(`select runs from public.weekly_scores where auth_uid = '${U1}' and week = '${wk}'`)).rows[0].runs;
  check(runs === 3, `場次有累計（${runs} 場）`);
}

// ---- 5. 排名：同分先打到的排前面 ----
{
  await seed(U2, wk, 9000, '乙', '2 hours');   // 跟甲同分但更早
  await seed(U3, wk, 12000, '丙', '1 hour');
  const board = await rows(null, 'select * from public.weekly_board(0, 10)');
  check(board.map(r => r.name).join() === '丙,乙,甲', `排行順序：${board.map(r => `${r.name}$${r.cash}`).join(' > ')}`);
  const me = await as(U1, 'select public.weekly_me()');
  check(me.rank === 3 && me.total === 3, `甲是第 ${me.rank} 名（共 ${me.total} 人）`);
}

// ---- 6. 上一週：還查得到，但不再接受新成績（超過換週 30 分鐘）----
{
  await seed(U1, LAST_WEEK, 30000, '甲', '8 days');
  const last = await rows(null, 'select * from public.weekly_board(1, 10)');
  check(last.length === 1 && last[0].cash === 30000, `上一週的榜還查得到（$${last[0] && last[0].cash}）`);
  const cur = await rows(null, 'select * from public.weekly_board(0, 10)');
  check(!cur.some(r => r.cash === 30000), '上一週的成績不會混進這一週');
  const r = await tryAs(U1, `select public.weekly_submit('甲', '${LAST_WEEK}', 40000, 120)`);
  // 只有換週後 30 分鐘內才收上一週；測試時間幾乎一定不在那 30 分鐘內
  const inGrace = (await db.query(`select (now() at time zone 'Asia/Taipei') < public.weekly_now() + interval '30 minutes' as g`)).rows[0].g;
  check(inGrace ? r.ok : !r.ok, inGrace ? '剛換週的 30 分鐘寬限內收上一週' : '過了寬限期不收上一週的成績');
}

// ---- 7. 歷週最佳名次：定案後才算（手機拿它發頭銜）----
{
  const me = await as(U1, 'select public.weekly_me()');
  check(me.best_rank === 1, `上一週定案後最佳名次 = ${me.best_rank}（只有自己一人，第 1 名）`);
  const me3 = await as(U3, 'select public.weekly_me()');
  check(me3.best_rank === null, '這一週還沒定案，不算進最佳名次');
}

// ---- 8. 排位有名札就用名札的名字 ----
{
  await as(U2, `select public.vs_register_auth('名札乙')`);
  await db.exec(`update public.weekly_scores set updated_at = now() - interval '1 minute' where auth_uid = '${U2}'`);
  await as(U2, `select public.weekly_submit('亂打的名字', '${wk}', 9500, 120)`);
  const nm = (await db.query(`select name from public.weekly_scores where auth_uid = '${U2}' and week = '${wk}'`)).rows[0].name;
  check(nm === '名札乙', `用排位名札的名字（${nm}）`);
}

// ---- 9. 刪帳號一併刪掉名台成績 ----
{
  const before = (await db.query(`select count(*)::int as n from public.weekly_scores where auth_uid = '${U1}'`)).rows[0].n;
  await db.exec(`insert into auth.users (id) values ('${U1}') on conflict do nothing`);
  await as(U1, 'select public.sp_delete_account()');
  const after = (await db.query(`select count(*)::int as n from public.weekly_scores where auth_uid = '${U1}'`)).rows[0].n;
  check(before >= 2 && after === 0, `刪帳號把 ${before} 筆名台成績一起刪掉`);
  const others = (await db.query('select count(*)::int as n from public.weekly_scores')).rows[0].n;
  check(others > 0, '別人的成績留著');
}

console.log(fail === 0 ? '\n全部通過' : `\n失敗 ${fail} 項`);
process.exit(fail === 0 ? 0 : 1);
