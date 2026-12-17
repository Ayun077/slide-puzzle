// 展示名札 SQL 測試：用 PGlite 真的跑 plate.sql（需要 PGLITE_DIR，說明見 wallet-sql.test.mjs；沒裝就略過）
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
for (const f of ['ladder', 'account', 'wallet', 'verify', 'season', 'plate', 'plate', 'delete']) await db.exec(sql(f + '.sql'));
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const q = async (s, p) => (await db.query(s, p)).rows;
const as = async (role, uid, s, p) => { try { return { v: await db.transaction(async tx => { await tx.exec(`set local role ${role}; select set_config('test.uid', '${uid || ''}', true);`); return Object.values((await tx.query(s, p)).rows[0] || {})[0]; }) }; } catch (e) { return { e: e.message }; } };
const uid = i => `11111111-1111-4111-8111-${String(i).padStart(12, '0')}`;
const P = [];
for (let i = 0; i < 3; i++) {
  await db.query('insert into auth.users (id) values ($1)', [uid(i)]);
  P.push((await as('authenticated', uid(i), 'select public.vs_register_auth($1)', [`玩家${i}`])).v.id);
  await db.query('insert into sp_wallets (uid) values ($1) on conflict do nothing', [uid(i)]);
}
await db.query('update vs_players set season_games = 3, games = 3, rating = 1100 where id = $1', [P[0]]);
const put = (i, o, who = i) => as('authenticated', uid(who), 'select public.vs_plate_save($1, $2, $3::jsonb)', [P[i], '', JSON.stringify(o)]);
const at = (name, role = 'anon') => as(role, '', 'select public.vs_plate_at($1, $2, $3)', ['ladder', 1, name]);
const row = async i => (await q('select * from vs_plates where player_id = $1', [P[i]]))[0];

ok((await put(0, { plate: 'seto', mar: 'brass' }, 1)).e, '不能替別人換名札');
await put(0, { plate: 'raden', crest: '<img>', title: 'z_fake', mar: 'jade' });
let r = await row(0);
ok(r.plate === 'wood' && r.crest === 'none' && r.title === 'none' && r.mar === 'jade', '沒買的款式、怪字元、沒發過的頭銜一律換回預設');
await db.query(`insert into sp_owned (uid, item, source) values ($1, 'plate:raden', 'test')`, [uid(0)]);
await put(0, { plate: 'raden' });
ok((await row(0)).plate === 'raden', '買過的款式存得進去');
await put(0, { plate: 'seto' });
ok((await row(0)).plate === 'seto', '單機掙來的款式存得進去');
await db.query('update sp_wallets set peak_rating = 1600 where uid = $1', [uid(0)]);
r = (await at('玩家0')).v;
ok(r && r.plate === 'seto' && r.peak === 1600, '排行榜點開看得到款式，最高分由伺服器算');
ok((await at('玩家1')).v === null, '沒上榜的人查不到');
ok((await as('anon', '', 'select public.vs_plate_at($1, $2, $3)', ['weekly', 1, '玩家0'])).v === null, '沒裝週榜也不會出錯');
await db.query(`update sp_wallets set code = 'AB23CD' where uid = $1`, [uid(0)]);
const code = (await q('select code from sp_wallets where uid = $1', [uid(0)]))[0].code;
const friend = i => as('authenticated', uid(i), 'select public.vs_plate_friend($1)', [code]);
ok((await friend(1)).v === null, '不是好友看不到');
await db.query('insert into sp_friends (uid, friend) values ($1, $2), ($2, $1)', [uid(1), uid(0)]);
ok((await friend(1)).v.name === '玩家0', '好友看得到');
ok((await as('anon', '', 'select public.vs_plate_friend($1)', [code])).e, '沒登入不能查好友名札');
ok((await as('anon', '', 'select public.vs_plate_json($1)', [P[0]])).e && (await as('anon', '', 'select * from public.vs_plates')).e, '內部函式與資料表不對外');
await db.query('delete from vs_players where id = $1', [P[0]]);
ok(!(await row(0)), '刪除玩家時名札跟著刪');
console.log(bad ? `${bad} 項失敗` : '全部通過');
process.exit(bad ? 1 : 0);
