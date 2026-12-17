// 配對與賽季 SQL 測試：用 PGlite 真的跑 season.sql（需要 PGLITE_DIR，說明見 wallet-sql.test.mjs；沒裝就略過）
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), dir = process.env.PGLITE_DIR;
if (!dir) { console.log('SKIP 沒有設定 PGLITE_DIR'); process.exit(0); }
const base = join(dir, 'node_modules', '@electric-sql', 'pglite', 'dist');
const { PGlite } = await import(pathToFileURL(join(base, 'index.js')).href);
const { pgcrypto } = await import(pathToFileURL(join(base, 'contrib', 'pgcrypto.js')).href);
const db = new PGlite({ extensions: { pgcrypto } });
const sql = f => readFileSync(join(here, '..', 'supabase', f), 'utf8');
await db.exec(`create role anon nologin; create role authenticated nologin; create schema if not exists extensions; create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated;`);
for (const f of ['ladder.sql', 'account.sql', 'wallet.sql', 'verify.sql']) await db.exec(sql(f));
// 安裝前已經打過的本月場次要算進這一季
await db.exec(`insert into public.vs_players (id, name, secret_hash, rating, games) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'OLD1', 'x', 1200, 9), ('aaaaaaaa-0000-4000-8000-000000000002', 'OLD2', 'x', 1100, 9);
  insert into public.vs_matches (match_id, player_a, player_b, winner_id, rating_a_before, rating_b_before, delta_a, delta_b)
  values ('old-1', 'aaaaaaaa-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000002', null, 1, 1, 0, 0);`);
await db.exec(sql('season.sql'));
await db.exec(sql('season.sql')); // 可重複執行
await db.exec(sql('delete.sql'));
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const q = async (s, p) => (await db.query(s, p)).rows;
const as = async (role, uid, s, p) => { try { return { v: await db.transaction(async tx => { await tx.exec(`set local role ${role}; select set_config('test.uid', '${uid || ''}', true);`); return Object.values((await tx.query(s, p)).rows[0] || {})[0]; }) }; } catch (e) { return { e: e.message }; } };
ok((await q(`select season_games from vs_players where name = 'OLD1'`))[0].season_games === 1, '安裝前本月打過的場次算進這一季');
await db.exec('delete from public.vs_matches; delete from public.vs_players;');
const uid = i => `11111111-1111-4111-8111-${String(i).padStart(12, '0')}`;
const P = [];
for (let i = 0; i < 24; i++) {
  await db.query('insert into auth.users (id) values ($1)', [uid(i)]);
  const r = (await as('authenticated', uid(i), 'select public.vs_register_auth($1)', [`玩家${i}`])).v;
  P.push(r.id);
}
const poll = (i, o = {}) => as('authenticated', uid(i), 'select public.vs_queue_poll($1, $2, $3, $4, $5::jsonb)', [P[i], '', o.ver || 10, !!o.fresh, o.card ? JSON.stringify(o.card) : null]);
const age = (i, s) => db.query(`update vs_queue set joined_at = joined_at - make_interval(secs => $2) where player_id = $1`, [P[i], s]);

// ---- 配對 ----
ok((await as('anon', '', 'select public.vs_queue_poll($1, $2, 10)', [P[0], 'x'])).e, '沒有憑證不能排隊');
ok((await as('authenticated', uid(1), 'select public.vs_queue_poll($1, $2, 10)', [P[0], ''])).e, '不能替別人排隊');
ok((await poll(0, { fresh: true })).v.status === 'waiting', '一個人：等待');
const m1 = (await poll(1, { fresh: true })).v, m0 = (await poll(0)).v;
ok(m1.status === 'matched' && m0.status === 'matched' && m0.room === m1.room && m0.role === 'host' && m1.role === 'guest', '兩個人配到同一間、一主一客');
ok(m0.room.length === 33 && m0.name === '玩家1' && m1.name === '玩家0', '房號猜不到，帶對手名字');
ok((await poll(0)).v.room === m0.room, '回應掉了再問一次，還是同一間');
ok((await poll(2, { fresh: true })).v.status === 'waiting', '已經配走的人不會再被配到');
await db.query('update vs_players set rating = 1500 where id = $1', [P[3]]);
ok((await poll(3, { fresh: true })).v.status === 'waiting', '分差太大先不配');
await age(2, 10);
ok((await poll(3)).v.status === 'matched', '等久了放寬分差');
await poll(4, { fresh: true });
ok((await poll(5, { fresh: true, ver: 9 })).v.status === 'waiting', '模擬版本不同不互配');
await db.query(`update vs_queue set seen_at = now() - interval '6 seconds' where player_id = $1`, [P[4]]);
ok((await poll(6, { fresh: true })).v.status === 'waiting', '離開的人不會被配到');
await as('authenticated', uid(6), 'select public.vs_queue_leave($1, $2)', [P[6], '']);
ok((await poll(7, { fresh: true })).v.status === 'waiting', '取消後不在隊伍裡');
for (let i = 0; i < 5; i++) await db.query(`insert into vs_matches (match_id, player_a, player_b, winner_id, rating_a_before, rating_b_before, delta_a, delta_b) values ($1, least($2::uuid, $3::uuid), greatest($2::uuid, $3::uuid), null, 1, 1, 0, 0)`, ['cap-' + i, P[7], P[8]]);
ok((await poll(8, { fresh: true })).v.status === 'waiting', '同一對當天打滿 5 場不再互配');

// ---- 名片與替身 ----
await db.exec('delete from vs_queue; delete from vs_matches;');
{ const e = (await as('authenticated', uid(0), 'select public.vs_shadow($1, $2)', [P[0], ''])).v; ok(e && e.card === null && e.match_id && e.level, '沒有名片時照樣發局（電腦當店內師傅）'); }
await poll(1, { fresh: true, card: { cos: { title: 'z_202612_9', crest: 'm_12', trail: 'ink', seal: 'win' }, mar: 'jade' } });
const sh = (await as('authenticated', uid(0), 'select public.vs_shadow($1, $2)', [P[0], ''])).v;
ok(sh.name === '玩家1' && sh.card.mar === 'jade', '替身拿得到別人的名片');
ok(sh.card.cos.title === 'none' && sh.card.cos.crest === 'none' && sh.card.cos.trail === 'ink', '沒拿過的季末外觀掛不上去');
ok((await as('authenticated', uid(1), 'select public.vs_shadow($1, $2)', [P[1], ''])).v.card === null, '不會配到自己的替身');
await poll(1, { card: { junk: 'x'.repeat(5000) } });
ok((await q('select card from vs_cards where player_id = $1', [P[1]]))[0].card.mar === 'jade', '太大的名片不收');

// ---- 打贏替身加一點分 ----
{
  const win = i => as('authenticated', uid(i), 'select public.vs_shadow_win($1, $2)', [P[i], '']);
  const meet = async (i, s = 120) => { await as('authenticated', uid(i), 'select public.vs_shadow($1, $2)', [P[i], '']); await db.query(`update vs_shadow_days set issued_at = now() - make_interval(secs => $2) where player_id = $1`, [P[i], s]); };
  ok((await win(20)).v.delta === 0, '沒配過替身就說贏：不給');
  await meet(20, 5); ok((await win(20)).v.delta === 0, '才開打 5 秒就說贏：不給');
  await meet(20); const a = (await win(20)).v; ok(a.delta === 5 && a.rating === 1005 && a.left === 2, '贏了加 5 分');
  ok((await win(20)).v.delta === 0, '同一場不能領兩次');
  await meet(20); await win(20); await meet(20); ok((await win(20)).v.left === 0, '第 3 場還有');
  await meet(20); const c = (await win(20)).v; ok(c.delta === 0 && c.why === 'day' && c.rating === 1015, '一天最多 3 場');
  await db.query(`update vs_shadow_days set day = day - 1 where player_id = $1`, [P[20]]); await meet(20); ok((await win(20)).v.delta === 5, '隔天重新算');
  const p = (await q('select games, wins, season_games from vs_players where id = $1', [P[20]]))[0]; ok(p.games === 0 && p.wins === 0 && p.season_games === 0, '不算場數、不算賽季');
  await db.query('update vs_players set rating = 1197 where id = $1', [P[20]]); await meet(20); ok((await win(20)).v.rating === 1199, '只加到一等前');
  await meet(20); ok((await win(20)).v.why === 'high', '到頂就不再加');
  ok((await as('authenticated', uid(0), 'select public.vs_shadow_win($1, $2)', [P[20], ''])).e, '不能替別人領');
  ok((await as('authenticated', uid(0), 'select * from public.vs_shadow_days')).e, '玩家讀不到替身紀錄');
  await db.query('update vs_players set rating = 1000 where id = $1', [P[20]]);
}

// ---- 賽季 ----
await db.exec('delete from vs_queue');
const beat = (id, a, b) => db.query('select public.vs_finalize($1, $2, $2, $3)', [id, P[a], P[b]]);
for (let i = 0; i < 5; i++) await beat('s-' + i, 0, 1);
const r0 = (await q('select * from vs_players where id = $1', [P[0]]))[0];
ok(r0.season_games === 5 && r0.season_peak === r0.rating && r0.rating > 1000, '打完會記本季場數與最高分');
await db.query('update vs_players set rating = 1340, season_peak = 1360 where id = $1', [P[0]]);
await db.query('update vs_players set rating = 1720, season_peak = 1720, season_games = 4, games = 4 where id = $1', [P[2]]);
const season = (await q('select public.sp_season() s'))[0].s;
await db.exec(`update vs_season_state set season = '2026-11'`);
const me = (await as('anon', '', 'select public.vs_me($1)', [P[0]])).v;
ok(me.season === season && me.last.season === '2026-11' && me.last.peak === 1360 && me.last.rank === 2, '換季後第一次查詢就結算，看得到上季名次');
ok(me.rating === 1170 && me.s_games === 0 && me.rank === null, '積分往 1000 拉近一半、本季重新開始');
ok(me.ends > Date.now() / 1000 && me.ends < Date.now() / 1000 + 32 * 86400, '季末時間正確');
const own = async i => (await q(`select item from sp_owned where uid = $1 and source = 'season' order by item`, [uid(i)])).map(x => x.item).join();
ok(await own(0) === 'crest:m_11,title:z_202611_4', '最高到過名人：當季頭銜＋花札珠紋（看最高分，不看最後分數）');
ok(await own(2) === '', '沒打滿 5 場不發');
ok(await own(1) === '', '二等以下不發，人數不到 20 也沒有十傑');
await as('anon', '', 'select public.vs_me($1)', [P[0]]);
ok((await q('select rating from vs_players where id = $1', [P[0]]))[0].rating === 1170, '同一季不會重複結算');
ok((await as('authenticated', uid(0), 'select public.sp_sync($1)', ['dev'])).v.owned.includes('crest:m_11'), '錢包同步拿得到季末外觀');
ok((await as('authenticated', uid(0), 'select public.sp_buy($1)', ['crest:m_11'])).e, '季末外觀買不到');
for (let i = 0; i < 24; i++) await db.query('update vs_players set games = 9, rating = $2::int, season_games = 6, season_peak = $2::int where id = $1', [P[i], 1400 - i]);
await db.query('update vs_players set season_games = 6 where true');
await db.exec(`update vs_season_state set season = '2026-12'; `);
await db.exec(`create or replace function public.sp_season() returns text language sql stable as $f$ select '2027-01'::text $f$`);
await beat('cross', 0, 2);
ok((await own(0)).includes('title:z_202612_9') && (await own(9)).includes('title:z_202612_8') && !(await own(10)).includes('_8'), '20 人以上：第 1 名優勝、2～10 名十傑');
const c0 = (await q('select * from vs_players where id = $1', [P[0]]))[0];
ok(c0.season_games === 1 && c0.rating > 1200 && c0.rating < 1225, '跨零點才結算的那場算新的一季');
const bd = (await as('anon', '', 'select public.vs_board(10)')).v;
ok(bd.length === 2 && bd[0].name === '玩家0', '排行只列本季打過的人');
for (const t of ['vs_queue', 'vs_cards', 'vs_season_results']) ok((await as('authenticated', uid(0), `select count(*) from ${t}`)).e, `玩家讀不到 ${t}`);
for (const f of ['vs_season_roll()', `vs_card_save('${P[0]}', '{}')`]) ok((await as('authenticated', uid(0), `select public.${f}`)).e, `玩家叫不到 ${f.split('(')[0]}`);
await as('authenticated', uid(1), 'select public.sp_delete_account()');
ok((await q('select (select count(*) from vs_cards where player_id = $1) + (select count(*) from vs_season_results where player_id = $1) n', [P[1]]))[0].n == 0, '刪除帳號會一併刪掉名片與賽季紀錄');
console.log(bad ? `${bad} 項沒過` : '全部通過');
process.exit(bad ? 1 : 0);
