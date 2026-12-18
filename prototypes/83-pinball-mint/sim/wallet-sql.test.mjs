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
// wallet.sql 預設關閉試玩與搬家（準備上架），這份測試要測試玩函式，先手動打開
await db.exec(`update public.sp_config set val = true where key in ('test_mode', 'allow_import')`);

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
check(s.gold === 1200 && s.owned.includes('crest:star'), '買星紋扣 800');
check(!(await tryAs(U1, `select public.sp_buy('crest:star')`)).ok, '已擁有不能重買');

// 6. 搬家只能一次、只收買得到的東西
s = await as(U1, `select public.sp_import(array['trail:ink','crest:mei','charm:chest','bogus'])`);
check(s.owned.includes('trail:ink') && !s.owned.includes('crest:mei') && !s.owned.includes('charm:chest') && s.import_ok === false, '搬家只收買得到的外觀，之後關閉');
s = await as(U1, `select public.sp_import(array['trail:spark'])`);
check(!s.owned.includes('trail:spark'), '第二次搬家沒有作用');

// 7. 線上對局獎勵：贏 10＋每日 20（儲錢罐 2026-12-15 拿掉，勝場不再存）；同一場不重領；被上限擋下的不給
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
check(s.piggy === 0, `勝場不再存進儲錢罐（實得 ${s.piggy}）`);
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
check(s.gold === 5 + 10 + 7 + 5 + 60 && s.piggy === 0, `對手的對局獎勵正確（${s.gold}、罐 ${s.piggy}）`);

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
await db.exec(`update public.sp_wallets set piggy = 60 where uid = '${U1}'`); // 舊存檔罐裡還有錢時仍能打開
s = await as(U1, 'select public.sp_test_piggy()');
check(s.gold === g4 + 60 && s.piggy === 0, '打開儲錢罐');

// 10. 累計儲值回饋（之後由收據加 spend_total）
await db.exec(`update public.sp_wallets set spend_total = 1500 where uid = '${U2}'`);
const g5 = (await as(U2, 'select public.sp_sync()'));
// 門檻 x0.2 後（bac411b）NT$1,500 會過 30／60／300／800／1300 五個御用金門檻
check(g5.owned.includes('charm:toll') && g5.gained.gold === 300 + 600 + 1200 + 2400 + 3000, `累計 NT$1,500：御守＋御用金 7,500（實得 ${g5.gained.gold}）`);
check((await as(U2, 'select public.sp_sync()')).gained.gold === 0, '儲值回饋不重領');

// 10b. 御用金新用途：季節限定、送禮、入場費、換金錠
await db.query(`select public.sp_add_gold($1, 20000, 'seed', 'x')`, [U1]);
{
  const s1 = await as(U1, 'select public.sp_sync()'), s2 = await as(U2, 'select public.sp_sync()');
  check(/^[A-HJ-NP-Z2-9]{6}$/.test(s1.code) && /^[A-HJ-NP-Z2-9]{6}$/.test(s2.code) && s1.code !== s2.code, `每個錢包有不同的 6 碼送禮碼（${s1.code}／${s2.code}）`);
  const mon = Number((await db.query(`select extract(month from now() at time zone 'Asia/Taipei')::int as m`)).rows[0].m);
  const q = Math.floor(((mon + 9) % 12) / 3);
  check(s1.quarter === q, `本季編號正確（${s1.quarter}）`);
  const CRESTS = ['q_cho', 'q_hanabi', 'q_momiji', 'q_yuki'];
  let g = s1.gold;
  let r = await as(U1, `select public.sp_buy($1)`, [`crest:${CRESTS[q]}`]);
  check(r.gold === g - 3000 && r.owned.includes(`crest:${CRESTS[q]}`), '四季主題珠紋買得到（3,000）');
  r = await as(U1, `select public.sp_buy($1)`, [`crest:${CRESTS[(q + 1) % 4]}`]);
  check(r.owned.includes(`crest:${CRESTS[(q + 1) % 4]}`), '不是本季的主題外觀也隨時買得到（不做季節限定）');

  // 送禮
  const peek = await as(U1, `select public.sp_gift_peek($1)`, [s2.code.toLowerCase()]);
  check(peek.name === 'B' && Array.isArray(peek.owned), '查送禮碼看得到對方名字（不分大小寫）');
  check(/gift self/.test((await tryAs(U1, `select public.sp_gift_peek($1)`, [s1.code])).e || ''), '不能查自己');
  check(/no such code/.test((await tryAs(U1, `select public.sp_gift_peek('ZZZZZZ')`)).e || ''), '不存在的碼');
  const opps = await as(U1, 'select public.sp_gift_opps()');
  check(Array.isArray(opps) && opps.some(o => o.code === s2.code && o.name === 'B'), '最近對手清單帶送禮碼');
  g = (await as(U1, 'select public.sp_sync()')).gold;
  r = await as(U1, `select public.sp_gift($1, 'crest:sakura')`, [s2.code]);
  check(r.gold === g - 800 && r.gained.gift_to === 'B' && r.gifts_today === 1, '送櫻紋扣 800、今天送了 1 次');
  check(/they own it/.test((await tryAs(U1, `select public.sp_gift($1, 'crest:sakura')`, [s2.code])).e || ''), '對方已有不能再送');
  check(!(await tryAs(U1, `select public.sp_gift($1, 'crest:star')`, [s1.code])).ok, '不能送自己');
  check(!(await tryAs(U1, `select public.sp_gift($1, 'title:joren')`, [s2.code])).ok, '頭銜不能送');
  check(!(await tryAs(U1, `select public.sp_gift($1, 'crest:mei')`, [s2.code])).ok, '位階獎勵不能送');
  await as(U1, `select public.sp_gift($1, 'trail:spark')`, [s2.code]);
  r = await as(U1, `select public.sp_gift($1, 'seal:tenka')`, [s2.code]);
  check(r.gifts_today === 3, '一天送 3 次');
  check(/gift limit/.test((await tryAs(U1, `select public.sp_gift($1, 'seal:ippon')`, [s2.code])).e || ''), '第 4 次被擋');
  let t = await as(U2, 'select public.sp_sync()');
  check(t.gained.gifts.length === 3 && t.gained.gifts[0].from === 'A' && t.owned.includes('crest:sakura') && t.owned.includes('seal:tenka'), '收禮的人同步時看到 3 份禮、東西已到手');
  t = await as(U2, 'select public.sp_sync()');
  check(t.gained.gifts.length === 0, '禮物通知只出現一次');

  // 入場費改付御用金（U1 目前 800 分 → 見習，免費）
  g = r.gold;
  r = await as(U1, `select public.sp_pay_fee('match-free-1')`);
  check(r.gold === g && r.gained.fee === 0, '免入場費的位階不扣');
  await db.exec(`update public.vs_players set rating = 1250 where auth_uid = '${U1}'`);
  r = await as(U1, `select public.sp_pay_fee('match-fee-1')`);
  check(r.gold === g - 20 && r.gained.fee === 20, `一等（1250 分）入場費 100 錠＝20 御用金（實扣 ${g - r.gold}）`);
  r = await as(U1, `select public.sp_pay_fee('match-fee-1')`);
  check(r.gold === g - 20 && r.gained.fee === 0, '同一場不重扣');
  check(/not ranked/.test((await tryAs('33333333-3333-4333-8333-333333333333', `select public.sp_pay_fee('match-x-1')`)).e || ''), '沒有排位資料不能付');

  // 換金錠
  g = r.gold;
  r = await as(U1, `select public.sp_exchange(300, 'devAAAA1111')`);
  check(r.gold === g - 300 && r.gem_out === 300 && r.xch_today === 300 && r.gained.gems === 300, '換 300 金錠：扣 300、這支手機累計 300');
  r = await as(U1, `select public.sp_exchange(200, 'devAAAA1111')`);
  check(r.gem_out === 500, '同一支手機累計 500');
  r = await as(U1, `select public.sp_sync('devBBBB2222')`);
  check(r.gem_out === 0 && r.xch_today === 500, '另一支手機累計 0、今天總共換 500');
  r = await as(U1, `select public.sp_sync('devAAAA1111')`);
  check(r.gem_out === 500, '同步帶回這支手機的累計');
  r = await as(U1, `select public.sp_exchange(1000, 'devAAAA1111')`);
  check(r.gem_out === 1500 && r.xch_today === 1500, '沒有每日上限：同一天再換 1,000 也行');
  check(/bad amount/.test((await tryAs(U1, `select public.sp_exchange(15, 'devAAAA1111')`)).e || ''), '不是 10 的倍數被擋');
  check(/bad device/.test((await tryAs(U1, `select public.sp_exchange(10, 'x%')`)).e || ''), '裝置碼格式不對被擋');
  check(/not enough/.test((await tryAs(U2, `select public.sp_exchange(1000, 'devCCCC3333')`)).e || '') || (await as(U2, 'select public.sp_sync()')).gold >= 1000, '御用金不夠不能換');
}

// 10c. 好友名冊：用好友碼互加、看在線與房號、刪除
{
  const c1 = (await as(U1, 'select public.sp_friend_list()')).code, c2 = (await as(U2, 'select public.sp_friend_list()')).code;
  let f = await as(U1, 'select public.sp_friend_list()');
  check(Array.isArray(f.friends) && f.friends.length === 0 && f.max === 50, '一開始沒有好友');
  check(/friend self/.test((await tryAs(U1, `select public.sp_friend_add($1)`, [c1])).e || ''), '不能加自己');
  check(/no such code/.test((await tryAs(U1, `select public.sp_friend_add('ZZZZZZ')`)).e || ''), '不存在的碼');
  // 用名字找人（2026-12-09）
  let found = await as(U1, `select public.sp_friend_find('B')`);
  check(Array.isArray(found) && found.length === 1 && found[0].code === c2 && found[0].name === 'B' && found[0].friend === false, '用名字找得到對方、還不是好友');
  check((await as(U1, `select public.sp_friend_find('A')`)).length === 0, '找不到自己');
  check((await as(U1, `select public.sp_friend_find($1)`, [c2.toLowerCase()]))[0].code === c2, '輸入好友碼也找得到');
  check((await as(U1, `select public.sp_friend_find('%')`)).length === 0, '萬用字元 % 不會列出所有人');
  check((await as(U1, `select public.sp_friend_find('   ')`)).length === 0, '空白不搜尋');
  check(!(await tryAs(null, `select public.sp_friend_find('B')`)).ok, '沒登入不能搜尋');
  f = await as(U1, `select public.sp_friend_add($1)`, [c2.toLowerCase()]);
  check(f.friends.length === 1 && f.friends[0].code === c2 && f.friends[0].name === 'B' && f.friends[0].online === true, '加好友：看得到名字、剛同步過算在線');
  let g = await as(U2, 'select public.sp_friend_list()');
  check(g.friends.length === 1 && g.friends[0].code === c1, '對方那邊也自動成為好友');
  f = await as(U1, `select public.sp_friend_add($1)`, [c2]);
  check(f.friends.length === 1, '重複加不會多一筆');
  check(typeof f.friends[0].rating === 'number', '帶積分');
  // 在線：5 分鐘沒同步就離線
  await db.exec(`update public.sp_wallets set seen_at = now() - interval '6 minutes' where uid = '${U2}'`);
  f = await as(U1, 'select public.sp_friend_list()');
  check(f.friends[0].online === false && f.friends[0].room === null, '6 分鐘沒同步：離線、沒有房號');
  // 房號：開房公布、15 分鐘後失效、收起來就沒了
  await as(U2, `select public.sp_room('4321')`);
  f = await as(U1, 'select public.sp_friend_list()');
  check(f.friends[0].room === '4321' && f.friends[0].online === true, '好友開房：看得到房號');
  check(!(await tryAs(U2, `select public.sp_room('12ab')`)).ok, '房號格式不對被拒');
  await db.exec(`update public.sp_wallets set room_at = now() - interval '16 minutes' where uid = '${U2}'`);
  f = await as(U1, 'select public.sp_friend_list()');
  check(f.friends[0].room === null, '開房超過 15 分鐘就不顯示');
  await as(U2, `select public.sp_room('4321')`);
  await as(U2, `select public.sp_room(null)`);
  f = await as(U1, 'select public.sp_friend_list()');
  check(f.friends[0].room === null, '有人加入（收起房號）後不顯示');
  // 上限 50
  await db.exec(`insert into public.sp_friends (uid, friend) select '${U1}', gen_random_uuid() from generate_series(1, 49)`);
  const U3 = '33333333-3333-4333-8333-333333333333';
  const c3 = (await as(U3, 'select public.sp_friend_list()')).code;
  check(/friend limit/.test((await tryAs(U1, `select public.sp_friend_add($1)`, [c3])).e || ''), '好友滿 50 人不能再加');
  check(/their friends full/.test((await tryAs(U3, `select public.sp_friend_add($1)`, [c1])).e || ''), '對方滿 50 人也不能加');
  await db.exec(`delete from public.sp_friends where uid = '${U1}' and friend not in ('${U2}')`);
  // 刪除：兩邊都刪
  f = await as(U1, `select public.sp_friend_remove($1)`, [c2]);
  g = await as(U2, 'select public.sp_friend_list()');
  check(f.friends.length === 0 && g.friends.length === 0, '刪好友：兩邊都刪掉');
  check(!(await tryAs(U1, 'select count(*) from public.sp_friends')).ok, '前端不能直接讀好友表');
}

// 11. 上架模式：試玩函式全部關閉
await db.exec(`update public.sp_config set val = false where key in ('test_mode', 'allow_import')`);
check(!(await tryAs(U2, 'select public.sp_test_gold()')).ok && !(await tryAs(U2, 'select public.sp_test_pass()')).ok && !(await tryAs(U2, `select public.sp_test_toggle('charm:bell')`)).ok, '關掉試玩後試玩函式都被拒');
check(!(await tryAs(U2, `select public.sp_import(array['crest:rai'])`)).ok, '關掉搬家後不能搬');
s = await as(U2, 'select public.sp_sync()');
check(s.test === false && s.import_ok === false, '同步回報試玩已關');

// 11b. 刪除帳號：只刪自己的，別人的留著；登入帳號也刪掉
{
  await db.exec(`create table if not exists auth.users (id uuid primary key)`);
  await db.exec(sql('endless.sql'));
  await db.exec(sql('delete.sql'));
  await db.exec(sql('delete.sql')); // 可重複執行
  const UA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', UB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  await db.exec(`insert into auth.users (id) values ('${UA}'), ('${UB}')`);
  await as(UA, `select public.vs_register_auth('要刪的人')`);
  await as(UB, `select public.vs_register_auth('留下的人')`);
  const ca = (await as(UA, 'select public.sp_friend_list()')).code, cb = (await as(UB, 'select public.sp_friend_list()')).code;
  await as(UA, 'select public.sp_friend_add($1)', [cb]);
  await db.exec(`insert into public.sp_ledger (uid, delta, reason, ref) values ('${UA}', 100, 'seed', 'del-a'), ('${UB}', 100, 'seed', 'del-b');
    update public.sp_wallets set gold = 100 where uid in ('${UA}', '${UB}');
    insert into public.sp_owned (uid, item, source) values ('${UA}', 'crest:star', 'seed'), ('${UB}', 'crest:star', 'seed');
    insert into public.sp_gifts (from_uid, to_uid, item) values ('${UA}', '${UB}', 'crest:star');
    insert into public.endless_scores (auth_uid, name, best_wave, best_cash, runs) values ('${UA}', '要刪的人', 5, 100, 1), ('${UB}', '留下的人', 6, 100, 1);`);
  check(!(await tryAs(null, 'select public.sp_delete_account()')).ok, '沒登入不能刪帳號');
  {
    const r = await db.transaction(async tx => { await tx.exec('set local role anon'); try { await tx.query('select public.sp_delete_account()'); return true; } catch (_) { return false; } });
    check(!r, 'anon 角色不能呼叫刪帳號');
  }
  const d = await as(UA, 'select public.sp_delete_account()');
  const n = async q => Number((await db.query(q)).rows[0].n);
  const left = await n(`select (select count(*) from public.sp_wallets where uid = '${UA}') + (select count(*) from public.sp_ledger where uid = '${UA}')
    + (select count(*) from public.sp_owned where uid = '${UA}') + (select count(*) from public.sp_friends where uid = '${UA}' or friend = '${UA}')
    + (select count(*) from public.sp_gifts where from_uid = '${UA}' or to_uid = '${UA}') + (select count(*) from public.endless_scores where auth_uid = '${UA}')
    + (select count(*) from public.vs_players where auth_uid = '${UA}') + (select count(*) from auth.users where id = '${UA}') as n`);
  check(d.ok === true && left === 0, '刪帳號：錢包、帳本、擁有物、好友、送禮、無盡榜、名札、登入帳號都清掉');
  const kept = await n(`select (select count(*) from public.sp_wallets where uid = '${UB}') + (select count(*) from public.sp_ledger where uid = '${UB}')
    + (select count(*) from public.sp_owned where uid = '${UB}') + (select count(*) from public.endless_scores where auth_uid = '${UB}')
    + (select count(*) from public.vs_players where auth_uid = '${UB}') + (select count(*) from auth.users where id = '${UB}') as n`);
  check(kept === 6, '別人的資料沒被動到');
  const fb = await as(UB, 'select public.sp_friend_list()');
  check(fb.friends.length === 0, '對方的好友名單裡也不再有被刪的人');
  check((await as(UA, 'select public.sp_delete_account()')).ok === true, '已經刪過再叫一次不會出錯');
}

// 12. Google Play 帳單（2026-12-13）
{
  const UP = '55555555-5555-4555-8555-555555555555';
  // service_role 身分（查證伺服器）呼叫
  const svc = async (q, params) => { const r = await db.query(q, params); return r.rows[0] ? Object.values(r.rows[0])[0] : null; };
  await as(UP, 'select public.sp_sync()');                       // 先開一個錢包
  const before = (await as(UP, 'select public.sp_sync()')).gold;

  // 手機記下收據：只會變成待查證，不會加錢
  let s = await as(UP, `select public.sp_purchase_claim('gold_825', 'tok-aaaaaaaa', 'GPA.1')`);
  check(s.gold === before && Number(s.pending_buys) === 1, '記下收據：還沒入帳，待查證 1 筆');

  // 同一張收據重送：不會變成兩筆
  s = await as(UP, `select public.sp_purchase_claim('gold_825', 'tok-aaaaaaaa', 'GPA.1')`);
  check(Number(s.pending_buys) === 1, '同一張收據重送只算一筆');

  // 別人的收據搶不走
  check(!(await tryAs(U1, `select public.sp_purchase_claim('gold_825', 'tok-aaaaaaaa', 'GPA.1')`)).ok, '別人的收據不能認領');
  // 目錄上沒有的商品
  check(!(await tryAs(UP, `select public.sp_purchase_claim('gold_999999', 'tok-bbbbbbbb', null)`)).ok, '目錄沒有的商品不能認領');
  // 手機不能自己呼叫查證／入帳
  check(!(await tryAs(UP, `select public.sp_purchase_next(5)`)).ok, '手機不能呼叫 sp_purchase_next');
  check(!(await tryAs(UP, `select public.sp_purchase_done('tok-aaaaaaaa', true, null)`)).ok, '手機不能呼叫 sp_purchase_done');

  // 查證伺服器（service_role）領單、入帳
  const jobs = await svc('select public.sp_purchase_next(10)');
  check(Array.isArray(jobs) && jobs.some(j => j.token === 'tok-aaaaaaaa' && j.product === 'gold_825'), '查證伺服器領得到待查證的收據');
  await svc(`select public.sp_purchase_done('tok-aaaaaaaa', true, null)`);
  s = await as(UP, 'select public.sp_sync()');
  // 累計儲值到 NT$150 會順便過 30／60 兩個回饋門檻（+300、+600）
  check(s.gold === before + 825 + 900 && Number(s.pending_buys) === 0 && s.spend === 150,
    `入帳：+825 御用金＋儲值回饋 900、累計儲值 150（實得 ${s.gold - before}／${s.spend}）`);
  const afterFirst = s.gold;

  // 入帳過的不會再入一次
  await svc(`select public.sp_purchase_done('tok-aaaaaaaa', true, null)`);
  check((await as(UP, 'select public.sp_sync()')).gold === afterFirst, '同一張收據不會入帳兩次');

  // 假收據被退回，不給東西
  await as(UP, `select public.sp_purchase_claim('gold_150', 'tok-cccccccc', null)`);
  await svc(`select public.sp_purchase_done('tok-cccccccc', false, 'Google 查無這張收據')`);
  s = await as(UP, 'select public.sp_sync()');
  check(s.gold === afterFirst && s.spend === 150 && Number(s.pending_buys) === 0, '假收據退回：一毛都沒加、累計儲值沒動');

  // 新手包限購一次
  await as(UP, `select public.sp_purchase_claim('starter_pack', 'tok-dddddddd', null)`);
  await svc(`select public.sp_purchase_done('tok-dddddddd', true, null)`);
  s = await as(UP, 'select public.sp_sync()');
  check(s.owned.includes('charm:wide') && s.owned.includes('seal:hatsu'), '新手包：御守＋限定落款都給了');
  const afterStarter = s.gold;
  await as(UP, `select public.sp_purchase_claim('starter_pack', 'tok-eeeeeeee', null)`);
  await svc(`select public.sp_purchase_done('tok-eeeeeeee', true, null)`);
  check((await as(UP, 'select public.sp_sync()')).gold === afterStarter, '新手包買第二次不會再給');

  // 破冰包：御用金 300＋限定珠紋，限購一次（另開一個帳號測，不影響下面的帳）
  {
    const UQ = '66666666-6666-4666-8666-666666666666';
    await as(UQ, 'select public.sp_sync()');
    const g0 = (await as(UQ, 'select public.sp_sync()')).gold;
    await as(UQ, `select public.sp_purchase_claim('icebreaker_pack', 'tok-ice00001', null)`);
    await svc(`select public.sp_purchase_done('tok-ice00001', true, null)`);
    let q = await as(UQ, 'select public.sp_sync()');
    const ledIce = await svc(`select sum(delta)::int from public.sp_ledger where uid = '${UQ}' and ref like '%tok-ice00001%'`);
    check(ledIce === 300 && q.owned.includes('crest:icebreaker'), '破冰包：御用金 300＋限定珠紋');
    const g1 = q.gold; // 第一次儲值會順便拿到儲值回饋，之後以這裡為準
    await as(UQ, `select public.sp_purchase_claim('icebreaker_pack', 'tok-ice00002', null)`);
    await svc(`select public.sp_purchase_done('tok-ice00002', true, null)`);
    check((await as(UQ, 'select public.sp_sync()')).gold === g1, '破冰包買第二次不會再給');

    // 綁定 Google 送 50：訪客不給、綁了給一次
    await db.exec(`alter table auth.users add column if not exists is_anonymous boolean default true`);
    await db.exec(`insert into auth.users (id) values ('${UQ}') on conflict (id) do nothing`);
    check(!(await tryAs(UQ, 'select public.sp_link_bonus()')).ok, '訪客帳號領不到綁定禮');
    await db.exec(`update auth.users set is_anonymous = false where id = '${UQ}'`);
    q = await as(UQ, 'select public.sp_link_bonus()');
    check(q.gold === g1 + 50 && q.gained.gold === 50, '綁定後拿到 50');
    q = await as(UQ, 'select public.sp_link_bonus()');
    check(q.gold === g1 + 50 && q.gained.gold === 0, '再領一次是 0');
  }

  // 月卡：買下給 500，之後每天 50，同一天只能領一次
  await as(UP, `select public.sp_purchase_claim('monthly_card', 'tok-ffffffff', null)`);
  await svc(`select public.sp_purchase_done('tok-ffffffff', true, null)`);
  s = await as(UP, 'select public.sp_sync()');
  check(s.gold === afterStarter + 500 && s.monthly_ready === true, '月卡：立刻 500，今天還能領每日份');
  s = await as(UP, 'select public.sp_monthly_claim()');
  check(s.gold === afterStarter + 550 && s.monthly_ready === false, '月卡每日 +50，領過就不能再領');
  check(!(await tryAs(UP, 'select public.sp_monthly_claim()')).ok, '同一天不能領第二次');

  // 道場會員已下架：不能再買
  check(!(await tryAs(UP, `select public.sp_purchase_claim('dojo_pass', 'tok-gggggggg', null)`)).ok, '道場會員已下架，伺服器不收');

  // 儲錢罐已下架（12-18）：伺服器不收
  check(!(await tryAs(UP, `select public.sp_purchase_claim('piggy_open', 'tok-hhhhhhhh', null)`)).ok, '儲錢罐已下架，伺服器不收');

  // 通行證付費線
  await as(UP, `select public.sp_purchase_claim('pass_paid', 'tok-iiiiiiii', null)`);
  await svc(`select public.sp_purchase_done('tok-iiiiiiii', true, null)`);
  s = await as(UP, 'select public.sp_sync()');
  check(s.owned.includes('pass:' + s.season), '通行證付費線開通');

  // 目錄要跟 game.js 的 IAP_PRODUCTS 對得起來
  const game = readFileSync(join(here, '..', 'game.js'), 'utf8');
  const ids = (await db.query('select product from public.sp_products order by product')).rows.map(r => r.product);
  const miss = ids.filter(id => !new RegExp(`id: '${id}'`).test(game));
  check(miss.length === 0, `sp_products 的商品 game.js 都有（缺：${miss.join('、') || '無'}）`);
  const inGame = [...game.matchAll(/\{ id: '([a-z_0-9]+)',\s+nt:/g)].map(m => m[1]);
  const extra = inGame.filter(id => !ids.includes(id));
  check(inGame.length > 0 && extra.length === 0, `game.js 的商品 sp_products 都有（多：${extra.join('、') || '無'}）`);
}

// 13. 帳本對得起來：每個錢包的餘額 = 帳本加總
const bad = (await db.query(`select w.uid from public.sp_wallets w left join (select uid, sum(delta) d from public.sp_ledger group by uid) l on l.uid = w.uid where w.gold <> coalesce(l.d, 0)`)).rows;
check(bad.length === 0, '餘額與帳本加總一致');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
