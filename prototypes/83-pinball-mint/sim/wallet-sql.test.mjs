// 伺服器記帳 SQL 測試：用 PGlite（WASM 版 Postgres）真的跑 ladder.sql → account.sql → wallet.sql
// 需要 PGlite：在任一資料夾 `npm install @electric-sql/pglite@0.3`，再把那個資料夾給 PGLITE_DIR：
//   PGLITE_DIR=<資料夾> node sim/wallet-sql.test.mjs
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

// 模擬 Supabase：anon / authenticated 角色、auth.uid() 讀目前設定的使用者
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema if not exists extensions;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated;
`);
for (const f of ['ladder.sql', 'account.sql', 'wallet.sql']) await db.exec(sql(f));
await db.exec(sql('wallet.sql')); // 可重複執行

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const U1 = '11111111-1111-4111-8111-111111111111', U2 = '22222222-2222-4222-8222-222222222222';
// 以某個登入使用者身分呼叫（一個交易裡切成 authenticated 角色）
async function as(uid, q, params) {
  return db.transaction(async tx => {
    await tx.exec(`set local role authenticated; select set_config('test.uid', '${uid || ''}', true);`);
    const r = await tx.query(q, params);
    return r.rows[0] ? Object.values(r.rows[0])[0] : null;
  });
}
async function tryAs(uid, q, params) { try { return { ok: true, v: await as(uid, q, params) }; } catch (e) { return { ok: false, e: e.message }; } }

// 1. 沒登入不能用；anon 叫不到
check(!(await tryAs(null, 'select public.sp_sync()')).ok, '沒登入 sp_sync 被拒');
{
  const r = await db.transaction(async tx => { await tx.exec('set local role anon'); try { await tx.query('select public.sp_sync()'); return true; } catch (_) { return false; } });
  check(!r, 'anon 角色沒有執行權限');
}
// 2. 前端讀不到表
check(!(await tryAs(U1, 'select count(*) from public.sp_wallets')).ok, '前端不能直接讀錢包表');

// 3. 新帳號同步：空錢包、試玩模式開著
let s = await as(U1, 'select public.sp_sync()');
check(s.gold === 0 && s.owned.length === 0 && s.test === true && s.import_ok === true, '新帳號錢包是空的、試玩與搬家開著');

// 4. 錢不夠買不了；目錄外、位階獎勵買不了
check(!(await tryAs(U1, `select public.sp_buy('crest:star')`)).ok, '御用金不夠不能買');
check(!(await tryAs(U1, `select public.sp_buy('crest:mei')`)).ok, '位階獎勵買不到');
check(!(await tryAs(U1, `select public.sp_buy('crest:fake')`)).ok, '目錄外的東西買不到');

// 5. 試玩領錢、買東西、不能重買、10 分鐘內不能再領
s = await as(U1, 'select public.sp_test_gold()');
check(s.gold === 1000, '試玩領 1,000');
check(!(await tryAs(U1, 'select public.sp_test_gold()')).ok, '10 分鐘內不能再領');
await db.exec(`update public.sp_ledger set created_at = now() - interval '11 minutes' where reason = 'test'`);
s = await as(U1, 'select public.sp_test_gold()');
s = await as(U1, `select public.sp_buy('crest:star')`);
check(s.gold === 500 && s.owned.includes('crest:star'), '買星紋扣 1,500');
check(!(await tryAs(U1, `select public.sp_buy('crest:star')`)).ok, '已擁有不能重買');

// 6. 搬家只能一次、只收買得到的東西
s = await as(U1, `select public.sp_import(array['trail:ink','crest:mei','charm:chest','bogus'])`);
check(s.owned.includes('trail:ink') && !s.owned.includes('crest:mei') && !s.owned.includes('charm:chest') && s.import_ok === false, '搬家只收買得到的外觀，之後關閉');
s = await as(U1, `select public.sp_import(array['trail:spark'])`);
check(!s.owned.includes('trail:spark'), '第二次搬家沒有作用');

// 7. 線上對局獎勵：贏 10＋每日 20、儲錢罐 60；同一場不重領；被上限擋下的不給
await db.exec(`
  insert into public.vs_players (id, name, secret_hash, auth_uid, rating, games, wins) values
    ('aaaaaaaa-0000-4000-8000-000000000001', 'A', 'x', '${U1}', 1250, 12, 7),
    ('aaaaaaaa-0000-4000-8000-000000000002', 'B', 'x', '${U2}', 980, 12, 5);
  insert into public.vs_matches (match_id, player_a, player_b, winner_id, rating_a_before, rating_b_before, delta_a, delta_b, capped) values
    ('m1', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 1000, 1000, 20, -20, false),
    ('m2', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000002', 1000, 1000, -20, 20, false),
    ('m3', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', null, 1000, 1000, 0, 0, false),
    ('m4', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 1000, 1000, 20, -20, false),
    ('m5', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 1000, 1000, 0, 0, true);
`);
const before = s.gold;
s = await as(U1, 'select public.sp_sync()');
// m1 贏 10、m2 輸 5、m3 和 7、m4 贏 10；前三場各 +20
check(s.gold - before === 10 + 5 + 7 + 10 + 60 && s.gained.gold === 92, `對局獎勵 +92（實得 ${s.gold - before}）`);
check(s.piggy === 120, `兩場勝利存進儲錢罐 120（實得 ${s.piggy}）`);
// 位階：1250 分 = 一等（索引 3）→ 一等落款與頭銜；12 場 → 常連客；7 勝 < 20 → 沒有看板打手
check(s.owned.includes('seal:r_itto') && s.owned.includes('title:t_itto') && !s.owned.includes('crest:mei'), '一等位階獎勵有、名人的沒有');
check(s.owned.includes('title:joren') && !s.owned.includes('title:kanban'), '場數成就頭銜有、勝場不夠的沒有');
const g2 = s.gold;
s = await as(U1, 'select public.sp_sync()');
check(s.gold === g2 && s.gained.gold === 0, '再同步不會重領');
// 掉分後位階獎勵不收回
await db.exec(`update public.vs_players set rating = 800 where id = 'aaaaaaaa-0000-4000-8000-000000000001'`);
s = await as(U1, 'select public.sp_sync()');
check(s.owned.includes('seal:r_itto') && s.peak === 1250, '掉分不收回位階獎勵');
// 對手那邊：輸 m1/m4/m5(capped)、贏 m2、和 m3
s = await as(U2, 'select public.sp_sync()');
check(s.gold === 5 + 10 + 7 + 5 + 60 && s.piggy === 60, `對手的對局獎勵正確（${s.gold}、罐 ${s.piggy}）`);

// 8. 通行證：免費線只有第 5、10 階給御用金；付費線要先開通；同一階不重領；過季不能領
const season = (await db.query(`select public.sp_season() as s`)).rows[0].s;
s = await as(U1, `select public.sp_pass_claim($1, 'f', 4)`, [season]);
const g3 = s.gold;
check(s.pass_claims.includes(`${season}:f:4`), '免費線第 5 階領到');
s = await as(U1, `select public.sp_pass_claim($1, 'f', 4)`, [season]);
check(s.gold === g3, '同一階不重領');
check(!(await tryAs(U1, `select public.sp_pass_claim($1, 'f', 0)`, [season])).ok, '免費線第 1 階不是御用金');
check(!(await tryAs(U1, `select public.sp_pass_claim($1, 'p', 0)`, [season])).ok, '沒開通付費線不能領');
check(!(await tryAs(U1, `select public.sp_pass_claim('2000-01', 'f', 4)`)).ok, '過季不能領');
await as(U1, 'select public.sp_test_pass()');
s = await as(U1, `select public.sp_pass_claim($1, 'p', 0)`, [season]);
check(s.gold === g3 + 200, '付費線第 1 階 +200');
s = await as(U1, `select public.sp_pass_claim($1, 'p', 9)`, [season]);
const mon = String(Number(season.split('-')[1])).padStart(2, '0');
check(s.owned.includes(`title:s_${mon}`) && s.pass_claims.includes(`${season}:p:9`), '付費線滿階送當月頭銜');

// 9. 試玩：御守切換、儲錢罐
s = await as(U1, `select public.sp_test_toggle('charm:toll')`);
check(s.owned.includes('charm:toll'), '試玩解鎖御守');
s = await as(U1, `select public.sp_test_toggle('charm:toll')`);
check(!s.owned.includes('charm:toll'), '試玩收回御守');
check(!(await tryAs(U1, `select public.sp_test_toggle('crest:rai')`)).ok, '試玩切換不能拿外觀');
const g4 = s.gold;
s = await as(U1, 'select public.sp_test_piggy()');
check(s.gold === g4 + 120 && s.piggy === 0, '打開儲錢罐');

// 10. 累計儲值回饋（之後由收據加 spend_total）
await db.exec(`update public.sp_wallets set spend_total = 1500 where uid = '${U2}'`);
const g5 = (await as(U2, 'select public.sp_sync()'));
check(g5.owned.includes('charm:toll') && g5.gained.gold === 300 + 600 + 1200, `累計 NT$1,500：御守＋御用金 2,100（實得 ${g5.gained.gold}）`);
check((await as(U2, 'select public.sp_sync()')).gained.gold === 0, '儲值回饋不重領');

// 11. 上架模式：試玩函式全部關閉
await db.exec(`update public.sp_config set val = false where key in ('test_mode', 'allow_import')`);
check(!(await tryAs(U2, 'select public.sp_test_gold()')).ok && !(await tryAs(U2, 'select public.sp_test_pass()')).ok && !(await tryAs(U2, `select public.sp_test_toggle('charm:bell')`)).ok, '關掉試玩後試玩函式都被拒');
check(!(await tryAs(U2, `select public.sp_import(array['crest:rai'])`)).ok, '關掉搬家後不能搬');
s = await as(U2, 'select public.sp_sync()');
check(s.test === false && s.import_ok === false, '同步回報試玩已關');

// 12. 帳本對得起來：每個錢包的餘額 = 帳本加總
const bad = (await db.query(`select w.uid from public.sp_wallets w left join (select uid, sum(delta) d from public.sp_ledger group by uid) l on l.uid = w.uid where w.gold <> coalesce(l.d, 0)`)).rows;
check(bad.length === 0, '餘額與帳本加總一致');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
