// 單機進度雲端備份 SQL 測試：用 PGlite 真的跑 cloud-save.sql（需要 PGLITE_DIR，說明見 wallet-sql.test.mjs；沒裝就略過）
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
for (const f of ['ladder', 'account', 'wallet', 'cloud-save', 'cloud-save', 'delete']) await db.exec(sql(f + '.sql'));
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const as = async (role, uid, s, p) => { try { return { v: await db.transaction(async tx => { await tx.exec(`set local role ${role}; select set_config('test.uid', '${uid || ''}', true);`); return Object.values((await tx.query(s, p)).rows[0] || {})[0]; }) }; } catch (e) { return { e: e.message }; } };
const uid = i => `22222222-2222-4222-8222-${String(i).padStart(12, '0')}`;
for (let i = 0; i < 2; i++) await db.query('insert into auth.users (id) values ($1)', [uid(i)]);

ok((await as('anon', '', 'select public.sp_save_get()')).e, '沒登入叫不到');
ok((await as('authenticated', uid(0), 'select public.sp_save_get()')).v.found === false, '還沒備份：found=false');
await as('authenticated', uid(0), 'select public.sp_save_put($1::jsonb, $2)', [JSON.stringify({ gems: 500, clearedStages: [0, 1, 2] }), 3]);
let g = (await as('authenticated', uid(0), 'select public.sp_save_get()')).v;
ok(g.found && g.cleared === 3 && g.data.gems === 500, '存進去拿得回來');
await as('authenticated', uid(0), 'select public.sp_save_put($1::jsonb, $2)', [JSON.stringify({ gems: 80, clearedStages: [0, 1, 2, 3] }), 4]);
g = (await as('authenticated', uid(0), 'select public.sp_save_get()')).v;
ok(g.cleared === 4 && g.data.gems === 80, '再存一次會蓋過去');
ok((await as('authenticated', uid(1), 'select public.sp_save_get()')).v.found === false, '別人拿不到我的備份');
await db.exec('grant select on public.sp_saves to authenticated'); // Supabase 預設就給，靠 RLS 擋
ok((await as('authenticated', uid(1), 'select count(*) from public.sp_saves')).v == 0, '直接查表也只看得到自己的');
ok((await as('authenticated', uid(0), 'select public.sp_save_put($1::jsonb, 0)', ['[1,2]'])).e, '不是物件不收');
ok((await as('authenticated', uid(0), 'select public.sp_save_put($1::jsonb, 0)', [JSON.stringify({ pad: 'x'.repeat(210000) })])).e, '太大不收');
await as('authenticated', uid(0), 'select public.sp_delete_account()');
ok((await db.query('select count(*)::int n from public.sp_saves')).rows[0].n === 0, '刪除帳號會一起刪掉備份');
console.log(bad ? `${bad} 項沒過` : '全部通過');
process.exit(bad ? 1 : 0);
