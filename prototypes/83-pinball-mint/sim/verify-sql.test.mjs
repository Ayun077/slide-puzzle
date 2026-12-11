// 賽後驗證 SQL 測試：用 PGlite（WASM 版 Postgres）真的跑 ladder.sql → account.sql → wallet.sql → verify.sql
// 需要 PGlite：在任一資料夾 `npm install @electric-sql/pglite@0.3`，再把那個資料夾給 PGLITE_DIR：
//   PGLITE_DIR=<資料夾> node sim/verify-sql.test.mjs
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
  grant usage on schema public, auth, extensions to anon, authenticated, service_role;
`);
for (const f of ['ladder.sql', 'account.sql', 'wallet.sql', 'verify.sql']) await db.exec(sql(f));
await db.exec(sql('verify.sql')); // 可重複執行

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
async function as(role, uid, q, params) {
  return db.transaction(async tx => {
    await tx.exec(`set local role ${role}; select set_config('test.uid', '${uid || ''}', true);`);
    const r = await tx.query(q, params);
    return r.rows[0] ? Object.values(r.rows[0])[0] : null;
  });
}
async function tryAs(role, uid, q, params) { try { return { ok: true, v: await as(role, uid, q, params) }; } catch (e) { return { ok: false, e: e.message }; } }
const one = async (q, p) => { const r = await db.query(q, p); return r.rows[0] ? Object.values(r.rows[0])[0] : null; };
const setVerify = on => db.exec(`update public.sp_config set val = ${on} where key = 'verify_matches'`);

// 玩家：舊式 ID＋密鑰（anon 就能用）
async function player(name) { return as('anon', null, 'select public.vs_register($1)', [name]); }
const P = { a: await player('房主甲'), b: await player('客人乙'), c: await player('房主丙'), d: await player('客人丁') };
const start = (m, me, opp) => as('anon', null, 'select public.vs_start($1, $2, $3, $4)', [m, me.id, me.secret, opp.id]);
const report = (m, me, opp, win) => as('anon', null, 'select public.vs_report($1, $2, $3, $4, $5)', [m, me.id, me.secret, opp.id, win ? win.id : null]);
const upload = (m, me, role, payload) => tryAs('anon', null, 'select public.vs_upload_log($1, $2, $3, $4, $5)', [m, me.id, me.secret, role, JSON.stringify(payload)]);
const next = () => as('service_role', null, 'select public.vs_verify_next(5)');
const done = (m, st, w, c, reason) => as('service_role', null, 'select public.vs_verify_done($1, $2, $3, $4, $5, $6)', [m, st, w, c, reason || null, '{}']);
const HOST_LOG = { v: 1, seed: 'abc', stage: 7, charms: [[], []], log: [], end: 100, claim: 0 };
const GUEST_LOG = { v: 1, acts: [], charms: [] };
let n = 0;
async function newMatch(h, g) {
  const m = `room-${++n}-xyz`;
  await start(m, h, g); await start(m, g, h);
  return m;
}

// 1. 開關預設關閉：照舊雙方回報一致就計分
check((await one(`select val from public.sp_config where key = 'verify_matches'`)) === false, '驗證開關預設關閉');
{
  const m = await newMatch(P.a, P.b);
  await report(m, P.a, P.b, P.a);
  const r = await report(m, P.b, P.a, P.a);
  check(r.status === 'done' && r.winner === P.a.id, '關閉時雙方回報一致直接計分，結果附上勝者');
}

// 2. 上傳紀錄的限制
{
  const m = `room-nostart-${++n}`;
  check(!(await upload(m, P.a, 'host', HOST_LOG)).ok, '沒登記開打不能上傳紀錄');
  const m2 = await newMatch(P.a, P.b);
  check((await upload(m2, P.a, 'host', HOST_LOG)).ok, '登記開打後房主可以上傳');
  check(!(await upload(m2, P.b, 'host', HOST_LOG)).ok, '同一場不能有兩個房主');
  check(!(await tryAs('anon', null, 'select public.vs_upload_log($1, $2, $3, $4, $5)', [m2, P.b.id, 'wrong', 'guest', '{}'])).ok, '密鑰錯誤不能上傳');
  check(!(await upload(m2, P.b, 'guest', { big: 'x'.repeat(500000) })).ok, '紀錄太大被拒');
  check(!(await tryAs('anon', null, 'select public.vs_verify_next(5)')).ok, '前端叫不到 vs_verify_next');
  check(!(await tryAs('authenticated', null, `select public.vs_verify_done('x', 'ok', 0, null, null, '{}')`)).ok, '前端叫不到 vs_verify_done');
  check(!(await tryAs('anon', null, 'select count(*) from public.vs_logs')).ok, '前端讀不到紀錄表');
}

// 2b. 觀察期：開關關著時伺服器照樣重跑、記下裁定，但不動計分
{
  const m = await newMatch(P.c, P.d);
  await upload(m, P.c, 'host', HOST_LOG);
  await report(m, P.c, P.d, P.c);
  const r = await report(m, P.d, P.c, P.c);
  check(r.status === 'done' && r.winner === P.c.id, '觀察期：照舊雙方回報一致就計分');
  const j = (await next()).find(x => x.match_id === m);
  check(!!j, '觀察期：已結算的對局也會被領去驗證');
  const d = await done(m, 'overturned', 1, 0, 'host reported wrong winner');
  check(d.shadow === true && (await one('select winner_id from public.vs_matches where match_id = $1', [m])) === P.c.id, '觀察期：裁定推翻也不改已結算的結果');
  check((await one('select status from public.vs_verdicts where match_id = $1', [m])) === 'overturned', '觀察期：裁定有記下來');
  check(!(await next()).some(x => x.match_id === m), '觀察期：驗過的不會再領');
}

await setVerify(true);
await db.exec('delete from public.vs_verdicts; delete from public.vs_logs;');

// 3. 開啟後：雙方回報一致也要等伺服器重跑
let mOk;
{
  mOk = await newMatch(P.a, P.b);
  await upload(mOk, P.a, 'host', HOST_LOG);
  await upload(mOk, P.b, 'guest', GUEST_LOG);
  const r1 = await report(mOk, P.a, P.b, P.a);
  const r2 = await report(mOk, P.b, P.a, P.a);
  check(r1.status === 'verifying' && r2.status === 'verifying', '開啟後雙方回報一致 → 驗證中，不直接計分');
  check((await one('select count(*)::int from public.vs_matches where match_id = $1', [mOk])) === 0, '還沒寫進 vs_matches');
  const jobs = await next();
  const j = jobs.find(x => x.match_id === mOk);
  check(j && j.host.seed === 'abc' && j.guest && j.host_claim === P.a.id && j.guest_claim === P.a.id && j.host_reported === true
    && j.host_id === P.a.id && j.guest_id === P.b.id && Array.isArray(j.owned) && j.owned.length === 2, '驗證伺服器領到這場（雙方紀錄、回報、擁有物）');
  check(!(await next()).some(x => x.match_id === mOk), '領走後別的伺服器不會重複領');
  // 重跑結果是加入者贏：推翻房主
  await done(mOk, 'overturned', 1, 0, 'host reported wrong winner');
  const r3 = await report(mOk, P.a, P.b, P.a);
  check(r3.status === 'done' && r3.winner === P.b.id && r3.delta < 0, '推翻後照重跑結算：加入者贏、房主扣分');
  const ch = await one('select count(*)::int from public.vs_cheaters where player_id = $1', [P.a.id]);
  check(ch === 1, '作弊名單記下房主');
}

// 4. 作廢
{
  const m = await newMatch(P.c, P.d);
  await upload(m, P.c, 'host', HOST_LOG);
  await report(m, P.c, P.d, P.c); await report(m, P.d, P.c, P.c);
  await next();
  await done(m, 'invalid', null, 0, 'host inserted guest action');
  const r = await report(m, P.d, P.c, P.c);
  check(r.status === 'void' && (await one('select count(*)::int from public.vs_matches where match_id = $1', [m])) === 0, '紀錄被竄改 → 作廢不計分');
  const m2 = await newMatch(P.c, P.d);
  await upload(m2, P.c, 'host', HOST_LOG);
  await report(m2, P.c, P.d, P.c); await report(m2, P.d, P.c, P.c);
  await next();
  await done(m2, 'incomplete', null, null, 'replay did not finish');
  check((await report(m2, P.c, P.d, P.c)).status === 'void', '紀錄重跑打不完 → 作廢');
}

// 5. 房主不交紀錄 3 分鐘 → 判負
{
  const m = await newMatch(P.c, P.d);
  await upload(m, P.d, 'guest', GUEST_LOG);
  await report(m, P.c, P.d, P.c);
  const r0 = await report(m, P.d, P.c, P.c);
  check(r0.status === 'verifying', '加入者交了、房主還沒交 → 等待');
  await db.query(`update public.vs_logs set created_at = now() - interval '4 minutes' where match_id = $1`, [m]);
  const r = await report(m, P.d, P.c, P.c);
  const v = await one('select status from public.vs_verdicts where match_id = $1', [m]);
  check(r.status === 'done' && r.winner === P.d.id && v === 'forfeit', '房主 3 分鐘沒交紀錄 → 房主判負');
}

// 6. 雙方都沒交紀錄（舊版手機）
{
  const m = await newMatch(P.c, P.d);
  check((await report(m, P.c, P.d, P.c)).status === 'pending', '舊版手機：只有一方回報 → 等對方');
  check((await report(m, P.d, P.c, P.c)).status === 'pending', '舊版手機：雙方回報了但沒紀錄 → 先等一下');
  await db.query(`update public.vs_reports set created_at = now() - interval '2 minutes' where match_id = $1`, [m]);
  const r = await report(m, P.d, P.c, P.c);
  check(r.status === 'disputed' && (await one('select count(*)::int from public.vs_matches where match_id = $1', [m])) === 0, '舊版手機：1 分鐘後還是沒紀錄 → 不計分');
}

// 7. 中途斷線（沒人交紀錄、只有一方回報）照舊 3 分鐘後結算
{
  const m = await newMatch(P.c, P.d);
  await report(m, P.d, P.c, P.d);
  await db.query(`update public.vs_reports set created_at = now() - interval '4 minutes' where match_id = $1`, [m]);
  await report(`room-other-${++n}`, P.a, P.b, P.a).catch(() => {}); // 任何一次回報都會順便清逾時
  check((await one('select winner_id from public.vs_matches where match_id = $1', [m])) === P.d.id, '中途斷線：3 分鐘後以唯一的回報結算');
}

// 8. 模擬版本不同：雙方回報一致才計分
{
  const m = await newMatch(P.a, P.d);
  await upload(m, P.a, 'host', HOST_LOG);
  await report(m, P.a, P.d, P.d); await report(m, P.d, P.a, P.d);
  await next();
  await done(m, 'version', null, null, 'sim version');
  check((await one('select winner_id from public.vs_matches where match_id = $1', [m])) === P.d.id, '版本不同、雙方回報一致 → 照回報計分');
  const m2 = await newMatch(P.a, P.d);
  await upload(m2, P.a, 'host', HOST_LOG);
  await report(m2, P.a, P.d, P.a); await report(m2, P.d, P.a, P.d);
  await next();
  await done(m2, 'version', null, null, 'sim version');
  check((await one('select count(*)::int from public.vs_matches where match_id = $1', [m2])) === 0, '版本不同、雙方回報不一致 → 不計分');
  check((await report(m2, P.a, P.d, P.a)).status === 'disputed', '版本不同、回報不一致 → 手機看到不一致');
}

// 9. 重跑出錯可以重試三次；伺服器當掉 2 分鐘後別台可以接手
{
  const m = await newMatch(P.b, P.c);
  await upload(m, P.b, 'host', HOST_LOG);
  await report(m, P.b, P.c, P.b); await report(m, P.c, P.b, P.b);
  let picked = 0;
  for (let i = 0; i < 5; i++) {
    if ((await next()).some(x => x.match_id === m)) { picked++; await done(m, 'error', null, null, 'boom'); }
  }
  check(picked === 3, `重跑出錯最多重領 3 次（實際 ${picked}）`);
  const m2 = await newMatch(P.b, P.c);
  await upload(m2, P.b, 'host', HOST_LOG);
  await report(m2, P.b, P.c, P.b); await report(m2, P.c, P.b, P.b);
  check((await next()).some(x => x.match_id === m2), '領走');
  check(!(await next()).some(x => x.match_id === m2), '2 分鐘內不會再被領');
  await db.query(`update public.vs_verdicts set claimed_at = now() - interval '3 minutes' where match_id = $1`, [m2]);
  check((await next()).some(x => x.match_id === m2), '領走的伺服器 2 分鐘沒回報 → 可以再被領');
  await done(m2, 'ok', 0, null, null);
  check((await report(m2, P.c, P.b, P.b)).winner === P.b.id, '正常裁定 → 結算');
}

// 10. 只有房主回報、紀錄放了 1 分鐘以上：也會被領去驗證
{
  const m = await newMatch(P.a, P.c);
  await upload(m, P.a, 'host', HOST_LOG);
  await report(m, P.a, P.c, P.a);
  check(!(await next()).some(x => x.match_id === m), '只有房主回報、紀錄剛交 → 先等加入者');
  await db.query(`update public.vs_logs set created_at = now() - interval '90 seconds' where match_id = $1`, [m]);
  const j = (await next()).find(x => x.match_id === m);
  check(j && j.guest === null && j.guest_claim === null, '等 1 分鐘後照樣驗證（沒有加入者的紀錄與回報）');
}

// 11. 綁了帳號的玩家：擁有物會帶給驗證伺服器
{
  const U = '33333333-3333-4333-8333-333333333333';
  const me = await as('authenticated', U, 'select public.vs_register_auth($1)', ['帳號玩家']);
  await db.query(`insert into public.sp_owned (uid, item, source) values ($1, 'charm:toll', 'test'), ($1, 'crest:star', 'test')`, [U]);
  const m = `room-auth-${++n}`;
  await as('authenticated', U, 'select public.vs_start($1, $2, $3, $4)', [m, me.id, '', P.b.id]);
  await start(m, P.b, { id: me.id });
  await as('authenticated', U, 'select public.vs_upload_log($1, $2, $3, $4, $5)', [m, me.id, '', 'host', JSON.stringify(HOST_LOG)]);
  await as('authenticated', U, 'select public.vs_report($1, $2, $3, $4, $5)', [m, me.id, '', P.b.id, me.id]);
  await report(m, P.b, { id: me.id }, { id: me.id });
  const j = (await next()).find(x => x.match_id === m);
  check(j && JSON.stringify(j.owned[0]) === '["charm:toll"]' && j.owned[1].length === 0, '擁有物只帶御守與回饋零件；舊式密鑰玩家沒有');
}

// 12. 端到端：真的打一場 → 雙方上傳紀錄 → 驗證伺服器透過 SQL 領工作、重跑、寫回 → 照重跑結算
{
  const { loadShowaHeadless } = await import('./headless.mjs');
  const { playScripted } = await import('./vs-driver.mjs');
  const { runOnce } = await import('../verifier/server.mjs');
  const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
  const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
  const load = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true } });
  const live = playScripted(load(), 10, 'e2e-1', { guestHold: false });
  const host = { v: load().VS_SIM_VER, seed: 'e2e-1', stage: 10, charms: [[], []], log: live.log, end: live.result.step, claim: live.result.winner };
  const guest = { v: host.v, charms: [], acts: live.log.filter(a => a.o === 1).map(a => ({ s: Math.max(0, a.s - 10), type: a.type, data: a.data })) };
  const real = live.result.winner === 0 ? P.c : P.d;
  const lie = live.result.winner === 0 ? P.d : P.c;
  const m = await newMatch(P.c, P.d);
  await upload(m, P.c, 'host', host);
  await upload(m, P.d, 'guest', guest);
  await report(m, P.c, P.d, lie);  // 房主謊報
  await report(m, P.d, P.c, lie);  // 加入者看的是房主的畫面，也跟著報錯
  // 用 service_role 呼叫具名參數的 SQL 函式，模擬伺服器打 Supabase REST
  const rpc = (fn, body) => {
    const keys = Object.keys(body);
    const args = keys.map((k, i) => k + ' => $' + (i + 1)).join(', ');
    const vals = keys.map(k => (body[k] && typeof body[k] === 'object' ? JSON.stringify(body[k]) : body[k]));
    return as('service_role', null, 'select public.' + fn + '(' + args + ')', vals);
  };
  const res = await runOnce({ rpc, load });
  const mine = res.find(x => x.match_id === m);
  check(mine && mine.status === 'overturned', `驗證伺服器重跑真實對局 → 推翻房主謊報（${mine && mine.status}，${mine && mine.detail.ms} ms）`);
  const r = await report(m, P.d, P.c, lie);
  check(r.status === 'done' && r.winner === real.id, '排位照重跑結果結算，手機收到真正的勝者');
}

console.log(fail ? `${fail} 項失敗` : '全部通過');
process.exit(fail ? 1 : 0);
