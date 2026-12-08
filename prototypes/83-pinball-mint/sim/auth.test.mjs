// 帳號測試（假的 Supabase，不連網）：node sim/auth.test.mjs
// 1. 第一次開遊戲匿名註冊、session 存起來；再開不會重複註冊
// 2. 權杖快過期會換新；換新被拒就開新的訪客帳號
// 3. 舊排位玩家（ID＋密鑰）登入後搬家一次，之後帶登入權杖、不再搬
// 4. 新玩家用登入帳號建排位資料
// 5. Google 導回來：存下新權杖、讀到 google 身分就算已綁定；綁定失敗會留下提示
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from './headless.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const NET = { supabaseUrl: 'https://test.supabase.co', anonKey: 'sb_publishable_test' };

function fakeServer() {
  const srv = { calls: [], users: 0, refreshOk: true, linked: false };
  srv.fetch = async (url, init = {}) => {
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : {};
    const auth = (init.headers && init.headers.Authorization) || '';
    srv.calls.push({ path: u.pathname + u.search, body, auth });
    const ok = (j, status = 200) => ({ ok: status < 400, status, json: async () => j });
    const user = id => ({ id, is_anonymous: !srv.linked, identities: srv.linked ? [{ provider: 'google' }] : [], email: srv.linked ? 'a@example.com' : '' });
    if (u.pathname === '/auth/v1/signup') {
      srv.users += 1;
      return ok({ access_token: `at-${srv.users}`, refresh_token: `rt-${srv.users}`, expires_in: 3600, user: user(`uid-${srv.users}`) });
    }
    if (u.pathname === '/auth/v1/token') {
      if (!srv.refreshOk) return ok({ error_code: 'refresh_token_not_found' }, 400);
      return ok({ access_token: 'at-new', refresh_token: 'rt-new', expires_in: 3600, user: user('uid-1') });
    }
    if (u.pathname === '/auth/v1/user') return ok(user('uid-g'));
    if (u.pathname === '/rest/v1/rpc/vs_claim') return ok({ id: body.p_id, name: '老玩家', rating: 1234, games: 9, wins: 5 });
    if (u.pathname === '/rest/v1/rpc/vs_register_auth') return ok({ id: '22222222-2222-2222-2222-222222222222', name: body.p_name, rating: 1000, games: 0, wins: 0 });
    if (u.pathname === '/rest/v1/rpc/vs_rename') return ok({ ok: true });
    return ok({ message: 'not found' }, 404);
  };
  return srv;
}
const load = (srv, extra = {}) => loadShowaHeadless(GAME, HTML, { save: { gems: 100, tutorialDone: true, playerName: '測試', ...(extra.save || {}) }, net: NET, fetch: srv.fetch, location: extra.location });

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

// 1
{
  const srv = fakeServer();
  const api = load(srv);
  const s1 = await api.authEnsure();
  const s2 = await api.authEnsure();
  check(s1 && s1.user.id === 'uid-1' && s2 === s1 && srv.users === 1 && !api.authLinked(), '第一次匿名註冊，第二次沿用、未綁定');
}
// 2
{
  const srv = fakeServer();
  const api = load(srv);
  const s = await api.authEnsure();
  s.expires_at = Date.now() / 1000 + 10;
  const r = await api.authEnsure();
  check(r.access_token === 'at-new' && srv.users === 1, '快過期時換新權杖');
  r.expires_at = 0;
  srv.refreshOk = false;
  const n = await api.authEnsure();
  check(n.user.id === 'uid-2' && srv.users === 2, '換新被拒就開新的訪客帳號');
}
// 3
{
  const srv = fakeServer();
  const oldId = '11111111-1111-1111-1111-111111111111';
  const api = load(srv, { save: { ladder: { id: oldId, secret: 'old-secret', name: '測試', rating: 1200, games: 9, wins: 5 } } });
  const lad = await api.ladderEnsure();
  const claim = srv.calls.find(c => c.path.endsWith('/vs_claim'));
  check(claim && claim.body.p_secret === 'old-secret' && claim.auth === 'Bearer at-1', '舊排位搬家：帶密鑰＋登入權杖呼叫 vs_claim');
  check(lad.id === oldId && lad.auth && lad.uid === 'uid-1' && lad.rating === 1234, '搬家後排位綁到帳號、戰績以伺服器為準');
  await api.ladderEnsure();
  check(srv.calls.filter(c => c.path.endsWith('/vs_claim')).length === 1, '只搬一次');
}
// 4
{
  const srv = fakeServer();
  const api = load(srv);
  const lad = await api.ladderEnsure();
  check(lad.auth && lad.secret === '' && lad.id.startsWith('2222') && srv.calls.some(c => c.path.endsWith('/vs_register_auth')) && !srv.calls.some(c => c.path.endsWith('/vs_register')), '新玩家用登入帳號建排位資料（不再拿密鑰）');
}
// 4b. 伺服器還沒跑 account.sql：退回舊的 ID＋密鑰，排位照常
{
  const srv = fakeServer();
  const base = srv.fetch;
  srv.fetch = async (url, init) => {
    const u = new URL(url);
    if (u.pathname === '/rest/v1/rpc/vs_register_auth') return { ok: false, status: 404, json: async () => ({ message: 'not found' }) };
    if (u.pathname === '/rest/v1/rpc/vs_register') return { ok: true, status: 200, json: async () => ({ id: '33333333-3333-3333-3333-333333333333', secret: 'new-secret', rating: 1000 }) };
    return base(url, init);
  };
  const api = load(srv);
  const lad = await api.ladderEnsure();
  check(lad && lad.secret === 'new-secret' && !lad.auth, '伺服器沒有新函式時退回舊註冊');
}
// 5
{
  const srv = fakeServer();
  srv.linked = true;
  const api = load(srv, { location: { hash: '#access_token=at-g&refresh_token=rt-g&expires_in=3600&token_type=bearer' } });
  const back = await api.authHandleCallback();
  check(back && api.authSession.access_token === 'at-g' && api.authLinked() && api.authSession.user.email === 'a@example.com', 'Google 導回：存下權杖、判定已綁定');
  const srv2 = fakeServer();
  const api2 = load(srv2, { location: { hash: '#error=server_error&error_code=identity_already_exists&error_description=Identity+is+already+linked' } });
  const back2 = await api2.authHandleCallback();
  check(back2 && !api2.authSession, 'Google 綁定失敗：不覆蓋帳號');
}
// 6. 刪除帳號：呼叫伺服器、清掉手機上的帳號資料；之後再連線是全新的訪客帳號
{
  const srv = fakeServer();
  const base = srv.fetch;
  srv.fetch = async (url, init) => {
    const u = new URL(url);
    if (u.pathname === '/rest/v1/rpc/sp_delete_account') { await base(url, init); return { ok: true, status: 200, json: async () => ({ ok: true }) }; }
    return base(url, init);
  };
  const api = load(srv);
  await api.ladderEnsure();
  api.walletApply({ gold: 300, piggy: 60, spend: 0, owned: ['crest:star', 'charm:bell'], pass_claims: [], season: '', test: true, code: 'abc234', gem_out: 50 });
  const gems = api.save.gems;
  await api.authDeleteAccount();
  const call = srv.calls.find(c => c.path.endsWith('/sp_delete_account'));
  check(call && call.auth === 'Bearer at-1', '刪帳號：帶登入權杖呼叫 sp_delete_account');
  check(!api.authSession && !api.save.ladder, '刪帳號：手機上的登入資料與排位資料清掉');
  check(api.save.wallet.gold === 0 && api.save.wallet.owned.length === 0 && !api.save.wallet.code && api.save.vsCos.owned.length === 0 && api.save.walletGemIn === 0, '刪帳號：御用金、擁有物、好友碼、換金錠累計歸零');
  check(api.save.gems === gems && api.save.walletImported === true, '刪帳號：金錠留著，殘留外觀不會搬到新帳號');
  const s = await api.authEnsure();
  check(s.user.id === 'uid-2' && srv.users === 2, '刪帳號後再連線：開新的訪客帳號');
}
// 6b. 伺服器刪除失敗：手機上的帳號不動
{
  const srv = fakeServer();
  const api = load(srv);
  await api.authEnsure();
  let threw = false;
  try { await api.authDeleteAccount(); } catch (_) { threw = true; }
  check(threw && api.authSession && api.authSession.user.id === 'uid-1', '伺服器沒刪成功：手機上的帳號保留');
}
process.exit(fail ? 1 : 0);
