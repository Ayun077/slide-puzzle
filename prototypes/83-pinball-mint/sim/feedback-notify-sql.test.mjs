// 回饋通知 SQL 測試：PGlite 沒有 pg_net，用假的 net.http_post 記下要送出的內容（需要 PGLITE_DIR，沒裝就略過）
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), dir = process.env.PGLITE_DIR;
if (!dir) { console.log('SKIP 沒有設定 PGLITE_DIR'); process.exit(0); }
const { PGlite } = await import(pathToFileURL(join(dir, 'node_modules', '@electric-sql', 'pglite', 'dist', 'index.js')).href);
const db = new PGlite();
const read = f => readFileSync(join(here, '..', 'supabase', f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
await db.exec(`create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated;
  create schema net; create table net.sent (n serial, url text, body jsonb);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
  returns bigint language sql as $$ insert into net.sent (url, body) values (url, body) returning n::bigint $$;`);
await db.exec(read('feedback.sql'));
const raw = read('feedback-notify.sql').replace(/^create extension.*$/m, '');
const HOOK = 'https://discord.com/api/webhooks/123456/abc_DEF-9';
const fails = async q => { try { await db.exec(q); return false; } catch { return true; } };
ok(raw.split('貼在這裡').length === 2, '要填的地方只有一處');
ok(await fails(raw), '沒填網址就跑會擋下');
ok(await fails(raw.replace('貼在這裡', `${HOOK} `)), '網址後面多空白會擋下');
await db.exec(raw.replace('貼在這裡', HOOK)); await db.exec(raw.replace('貼在這裡', HOOK));
const rows = async q => (await db.query(q)).rows;
ok((await rows('select * from net.sent')).length === 2, '每跑一次傳一則測試，可重複執行');
await db.exec('truncate net.sent');
const send = (n, game, stuck = '', wish = '') => db.transaction(async t => { await t.exec('set local role anon'); return (await t.query('select public.submit_feedback($1,$2,$3,$4,$5,$6,$7,$8) r', [`00000000-0000-4000-8000-00000000000${n}`, game, 'zh', '1', '過了 12 關', JSON.stringify({ 好玩嗎: '很好玩', 難度: '太難' }), stuck, wish])).rows[0].r; });
ok(await send(1, 'camp', '@everyone', '貓') === 'ok', '玩家送得出去');
let [m] = await rows('select * from net.sent');
console.log(m.body.content);
ok(m.url === HOOK && /方塊露營.*過了 12 關/.test(m.body.content) && m.body.content.includes('難度：太難') && m.body.content.includes('想要：貓'), '通知內容完整');
ok(JSON.stringify(m.body.allowed_mentions) === '{"parse":[]}', '@everyone 不會真的叫人');
await send(1, 'camp'); ok((await rows('select * from net.sent')).length === 1, '同一張重送不會通知兩次');
await db.exec('drop table net.sent');
ok(await send(2, 'showa') === 'ok' && (await rows('select * from public.feedback')).length === 2, '通知壞掉時回饋照樣存進去');
ok(await fails('set role anon; select url from private.feedback_notify'), '外人讀不到 Webhook 網址');
console.log(bad ? `NG ${bad} 項` : '全部通過'); process.exit(bad ? 1 : 0);
