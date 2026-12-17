// 替身對局算排位 SQL 測試：用 PGlite 真的跑 season.sql（需要 PGLITE_DIR，說明見 wallet-sql.test.mjs；沒裝就略過）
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
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin; create schema if not exists extensions; create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated, service_role;`);
for (const f of ['ladder.sql', 'account.sql', 'wallet.sql', 'verify.sql', 'season.sql', 'season.sql', 'delete.sql']) await db.exec(sql(f));
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const q = async (s, p) => (await db.query(s, p)).rows;
const as = async (role, uid, s, p) => { try { return { v: await db.transaction(async tx => { await tx.exec(`set local role ${role}; select set_config('test.uid', '${uid || ''}', true);`); return Object.values((await tx.query(s, p)).rows[0] || {})[0]; }) }; } catch (e) { return { e: e.message }; } };
const uid = i => `22222222-2222-4222-8222-${String(i).padStart(12, '0')}`;
const P = [];
for (let i = 0; i < 6; i++) {
  await db.query('insert into auth.users (id) values ($1)', [uid(i)]);
  P.push((await as('authenticated', uid(i), 'select public.vs_register_auth($1)', [`玩家${i}`])).v.id);
}
const me = i => q('select rating, games, wins, losses, season_games from vs_players where id = $1', [P[i]]).then(r => r[0]);
const shadow = i => as('authenticated', uid(i), 'select public.vs_shadow($1, $2)', [P[i], '']);
const start = (i, m) => as('authenticated', uid(i), 'select public.vs_shadow_start($1, $2, $3)', [P[i], '', m]);
const report = (i, m, claim, extra = {}) => as('authenticated', uid(i), 'select public.vs_shadow_report($1, $2, $3, $4::jsonb)', [P[i], '', m, JSON.stringify({ v: 1, seed: 'x', stage: 4, log: [], end: 10, claim, ...extra })]);
const started = (m, mins = 3) => db.query(`update vs_shadow_matches set started_at = now() - make_interval(mins => $2), issued_at = now() - make_interval(mins => $2) where match_id = $1`, [m, mins]);

// 名片：玩家 1 掛一張
await as('authenticated', uid(1), 'select public.vs_queue_poll($1, $2, $3, $4, $5::jsonb)', [P[1], '', 10, true, JSON.stringify({ mar: 'jade', charms: ['toll'] })]);

// ---- 發局 ----
const g = (await shadow(0)).v;
ok(g.match_id && g.match_id.startsWith('s') && g.seed.length === 18 && g.level === 'skilled', `發局：房號、種子、難度（${g.level}）`);
ok(g.name === '玩家1' && g.card.mar === 'jade', '對手是別人的名片');
const row = (await q('select opp_rating, card from vs_shadow_matches where match_id = $1', [g.match_id]))[0];
ok(row.opp_rating === 1050 && row.card.mar === 'jade', '伺服器存下名目分與名片');
ok((await as('anon', '', 'select public.vs_shadow($1, $2)', [P[0], 'x'])).e, '沒有憑證不能發局');
ok((await as('authenticated', uid(2), 'select public.vs_shadow_start($1, $2, $3)', [P[2], '', g.match_id])).v.ok === false, '不能替別人登記開打');
ok((await report(0, g.match_id, 0)).e, '剛發局、沒開打就說打完：不收');

// ---- 結算：贏 ----
await start(0, g.match_id);
await started(g.match_id);
const before = await me(0);
const r1 = (await report(0, g.match_id, 0)).v;
const after = await me(0);
ok(r1.status === 'done' && r1.delta > 0 && after.rating === before.rating + r1.delta, `贏了加分（+${r1.delta}）`);
ok(after.games === 1 && after.wins === 1 && after.season_games === 1, '算場數、勝場、本季場數');
ok((await me(1)).rating === 1000, '名片主人的分數不動');
ok((await report(0, g.match_id, 0)).v.delta === r1.delta && (await me(0)).rating === after.rating, '同一局重報不會重複加分');

// ---- 輸了扣分 ----
const g2 = (await shadow(0)).v;
await start(0, g2.match_id); await started(g2.match_id);
const r2 = (await report(0, g2.match_id, 1)).v;
ok(r2.status === 'done' && r2.delta < 0, `輸了扣分（${r2.delta}）`);
ok((await report(0, g2.match_id, 'x')).v.status === 'done', '結算過的局再報什麼都不變');

// ---- 中途離開判輸 ----
const g3 = (await shadow(0)).v;
await start(0, g3.match_id);
await db.query(`update vs_shadow_matches set started_at = now() - interval '21 minutes' where match_id = $1`, [g3.match_id]);
const l0 = (await me(0)).losses;
await shadow(0); // 下一次發局時順便清逾時
ok((await me(0)).losses === l0 + 1, '開打 20 分鐘沒回報判輸');
// 只發局沒開打：不算
const pend = (await q(`select count(*)::int n from vs_shadow_matches where player_id = $1 and status = 'issued'`, [P[0]]))[0].n;
for (let i = 0; i < 4; i++) await shadow(0);
ok((await q(`select count(*)::int n from vs_shadow_matches where player_id = $1 and status = 'issued'`, [P[0]]))[0].n === 3 && pend >= 1, '沒開打的局最多留 3 局，其他作廢');

// ---- 打電腦不會一路刷上去：名目分固定 ----
await db.query('update vs_players set rating = 1700, games = 50 where id = $1', [P[3]]);
const g4 = (await shadow(3)).v;
ok(g4.level === 'shihan', '高分玩家配到最強難度');
await start(3, g4.match_id); await started(g4.match_id);
const r4 = (await report(3, g4.match_id, 0)).v;
ok(r4.delta >= 0 && r4.delta <= 2, `1700 分打贏最強電腦只加 ${r4.delta} 分`);
const g5 = (await shadow(3)).v;
await start(3, g5.match_id); await started(g5.match_id);
ok((await report(3, g5.match_id, 1)).v.delta <= -20, '輸了扣很多');

// ---- 驗證開著：等重跑 ----
await db.exec(`update sp_config set val = true where key = 'verify_matches'`);
const g6 = (await shadow(4)).v;
await start(4, g6.match_id); await started(g6.match_id);
ok((await report(4, g6.match_id, 0)).v.status === 'verifying', '驗證開著：回報後等重跑');
ok((await me(4)).games === 0, '重跑前不動分數');
const jobs = (await as('service_role', '', 'select public.vs_shadow_verify_next(5)')).v;
const job = jobs.find(j => j.match_id === g6.match_id);
ok(job && job.level === 'skilled' && job.payload.claim === 0 && job.card.mar === 'jade' && Array.isArray(job.owned), '驗證伺服器領得到紀錄、難度、名片');
ok(!(await as('service_role', '', 'select public.vs_shadow_verify_next(5)')).v.some(j => j.match_id === g6.match_id), '領走的不會再被領');
ok((await as('authenticated', uid(4), 'select public.vs_shadow_verify_done($1, $2, $3, $4)', [g6.match_id, 'ok', 0, null])).e, '手機不能自己寫重跑結果');
await as('service_role', '', 'select public.vs_shadow_verify_done($1, $2, $3, $4)', [g6.match_id, 'overturned', 1, 'reported wrong winner']);
const p4 = await me(4);
ok(p4.games === 1 && p4.losses === 1, '謊報贏：照重跑判輸');
ok((await as('authenticated', uid(4), 'select public.vs_shadow_poll($1, $2, $3)', [P[4], '', g6.match_id])).v.winner === 1, '手機問得到重跑後的結果');
const g7 = (await shadow(4)).v;
await start(4, g7.match_id); await started(g7.match_id); await report(4, g7.match_id, 0);
await as('service_role', '', 'select public.vs_shadow_verify_next(5)');
await as('service_role', '', 'select public.vs_shadow_verify_done($1, $2, $3, $4)', [g7.match_id, 'invalid', null, 'bad log']);
{ const p = (await as('authenticated', uid(4), 'select public.vs_shadow_poll($1, $2, $3)', [P[4], '', g7.match_id])).v; const m4 = await me(4); ok(p.status === 'done' && p.winner === 1 && m4.games === 2 && m4.losses === 2, '交壞的紀錄（想作廢輸局）：判輸'); }
await db.exec(`update sp_config set val = false where key = 'verify_matches'`);
// 觀察期：照回報結算，重跑結果只記錄
const g8 = (await shadow(5)).v;
await start(5, g8.match_id); await started(g8.match_id); await report(5, g8.match_id, 0);
await as('service_role', '', 'select public.vs_shadow_verify_next(5)');
await as('service_role', '', 'select public.vs_shadow_verify_done($1, $2, $3, $4)', [g8.match_id, 'overturned', 1, 'x']);
const p5 = await me(5);
ok(p5.wins === 1 && (await q('select verdict from vs_shadow_matches where match_id = $1', [g8.match_id]))[0].verdict === 'overturned', '觀察期：分數照回報，裁定留紀錄');

// ---- 端到端：真的打一局替身 → 交紀錄 → 驗證伺服器透過 SQL 領工作、重跑、寫回 ----
{
  const { loadShowaHeadless } = await import('./headless.mjs');
  const { runOnce } = await import('../verifier/server.mjs');
  const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
  const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
  const load = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true } });
  await db.exec(`update sp_config set val = true where key = 'verify_matches'`);
  const gm = (await shadow(2)).v;
  // 手機：紅方用另一個電腦代打（只是測試用的假玩家），藍方是伺服器指定的難度與名片
  const api = load();
  api.startVersus(7, gm.seed, gm.level, [[], gm.card.charms || []], [{}, {}], { name: 'x', cos: null, mar: gm.card.mar, mid: gm.match_id });
  const red = api.vsMakeBot(0, 'master', 'red-' + gm.seed);
  while (api.run.vs.phase !== 'over' && api.run.vs.step < 120 * 60 * 15) {
    const vs = api.run.vs;
    if (vs.phase === 'round') api.vsAction(0, 'next', {});
    else { const keep = vs.bot; vs.bot = red; api.vsBotThink(red); vs.bot = keep; }
    api.vsSimStep();
  }
  const vs = api.run.vs;
  const win = vs.wins[0] > vs.wins[1] ? 0 : vs.wins[1] > vs.wins[0] ? 1 : -1;
  await start(2, gm.match_id); await started(gm.match_id);
  const lie = win === 1 ? 0 : 1;
  const rp = (await as('authenticated', uid(2), 'select public.vs_shadow_report($1, $2, $3, $4::jsonb)', [P[2], '', gm.match_id,
    JSON.stringify({ v: api.VS_SIM_VER, seed: gm.seed, stage: 7, charms: [], souls: {}, log: vs.log, end: vs.step, claim: lie })])).v;
  const rpc = (fn, body) => {
    const keys = Object.keys(body);
    return as('service_role', null, 'select public.' + fn + '(' + keys.map((k, i) => k + ' => $' + (i + 1)).join(', ') + ')',
      keys.map(k => (body[k] && typeof body[k] === 'object' ? JSON.stringify(body[k]) : body[k]))).then(r => { if (r.e) throw new Error(r.e); return r.v; });
  };
  const res = await runOnce({ rpc, load });
  const mine = res.find(x => x.match_id === gm.match_id);
  const after = (await as('authenticated', uid(2), 'select public.vs_shadow_poll($1, $2, $3)', [P[2], '', gm.match_id])).v;
  ok(rp.status === 'verifying' && mine && mine.status === (win === -1 && lie !== -1 ? 'overturned' : 'overturned') && after.status === 'done' && after.winner === win,
    `端到端：謊報勝負被重跑推翻（${mine && mine.status}，${mine && mine.detail.ms} ms，勝方 ${after.winner}）`);
  await db.exec(`update sp_config set val = false where key = 'verify_matches'`);
}

// ---- 刪帳號 ----
const delOk = await as('authenticated', uid(0), 'select public.sp_delete_account()');
ok(!delOk.e && (await q('select count(*)::int n from vs_shadow_matches where player_id = $1', [P[0]]))[0].n === 0, '刪帳號會一併刪掉替身對局');

console.log(bad ? `${bad} 項沒過` : '全部通過');
process.exit(bad ? 1 : 0);
