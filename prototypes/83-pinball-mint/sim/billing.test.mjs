// Google Play 收據查證測試（不連網，假的 Google 與假的 Supabase）：node sim/billing.test.mjs
// 1. 真的付了 → 入帳並跟 Google 說收到
// 2. 查無收據、退款、取消 → 退回，永遠不給
// 3. Google 暫時答不出來、付款還沒完成 → 這輪不動，下次再問
// 4. 服務帳戶簽 JWT 換 token，一小時內重複用同一張
import { createPrivateKey, generateKeyPairSync } from 'node:crypto';
import { judgePurchase, runBillingOnce, makePlayAuth, makePlayApi } from '../verifier/billing.mjs';

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };

// ---- 1. 判定表 ----
const J = r => judgePurchase(r).act;
check(J({ status: 200, body: { purchaseState: 0 } }) === 'grant',  '付款完成 → 入帳');
check(J({ status: 200, body: { purchaseState: 1 } }) === 'reject', '取消／退款 → 退回');
check(J({ status: 200, body: { purchaseState: 2 } }) === 'wait',   '付款還沒完成 → 等下次');
check(J({ status: 404, body: null }) === 'reject',                 '查無收據 → 退回');
check(J({ status: 400, body: { error: { message: 'bad' } } }) === 'reject', '收據格式錯 → 退回');
check(J({ status: 401, body: null }) === 'wait',                   '沒權限 → 等下次（不要誤殺玩家的購買）');
check(J({ status: 503, body: null }) === 'wait',                   'Google 掛掉 → 等下次');
check(judgePurchase({ status: 200, body: { purchaseState: 0, acknowledgementState: 0 } }).ack === true,  '還沒確認收到 → 要 ack');
check(judgePurchase({ status: 200, body: { purchaseState: 0, acknowledgementState: 1 } }).ack === false, '已經確認過 → 不重複 ack');

// ---- 2. 一輪查證 ----
function fakePlay(table) {
  const acked = [];
  return {
    acked,
    get: async (product, token) => table[token] || { status: 404, body: null },
    ack: async (product, token) => { acked.push(token); return { status: 200, body: {} }; }
  };
}
function fakeRpc(jobs) {
  const calls = [];
  return {
    calls,
    rpc: async (fn, body) => {
      calls.push({ fn, body });
      if (fn === 'sp_purchase_next') return jobs;
      if (fn === 'sp_purchase_done') return { token: body.p_token, status: body.p_ok ? 'granted' : 'rejected' };
      throw new Error(`沒預期的 rpc ${fn}`);
    }
  };
}

{
  const jobs = [
    { token: 'ok1',    product: 'gold_825',     uid: 'u1', tries: 1 },
    { token: 'gone',   product: 'gold_150',     uid: 'u1', tries: 1 },
    { token: 'refund', product: 'starter_pack', uid: 'u2', tries: 1 },
    { token: 'slow',   product: 'gold_1750',    uid: 'u3', tries: 1 },
    { token: 'down',   product: 'gold_3750',    uid: 'u4', tries: 1 }
  ];
  const play = fakePlay({
    ok1:    { status: 200, body: { purchaseState: 0, acknowledgementState: 0, orderId: 'GPA.1' } },
    refund: { status: 200, body: { purchaseState: 1 } },
    slow:   { status: 200, body: { purchaseState: 2 } },
    down:   { status: 503, body: null }
    // gone 沒列：假 Google 回 404
  });
  const { rpc, calls } = fakeRpc(jobs);
  const out = await runBillingOnce({ rpc, play });

  const done = calls.filter(c => c.fn === 'sp_purchase_done');
  check(done.length === 3, `只對有結論的 3 筆寫回結果（實際 ${done.length}）`);
  check(done.some(c => c.body.p_token === 'ok1' && c.body.p_ok === true), '真的付了 → sp_purchase_done(ok)');
  check(done.some(c => c.body.p_token === 'gone' && c.body.p_ok === false), '查無收據 → 退回');
  check(done.some(c => c.body.p_token === 'refund' && c.body.p_ok === false), '退款 → 退回');
  check(!done.some(c => ['slow', 'down'].includes(c.body.p_token)), '待付與 Google 掛掉這兩筆留著下次再問');
  check(play.acked.length === 1 && play.acked[0] === 'ok1', '只對入帳成功的那筆跟 Google 說收到');
  check(out.filter(x => x.act === 'wait').length === 2, '回報兩筆等下次');
}

// 查 Google 時丟例外（網路斷了）不該把購買弄丟
{
  const jobs = [{ token: 'boom', product: 'gold_825', uid: 'u1', tries: 1 }];
  const play = { get: async () => { throw new Error('ECONNRESET'); }, ack: async () => ({ status: 200, body: {} }) };
  const { rpc, calls } = fakeRpc(jobs);
  const out = await runBillingOnce({ rpc, play });
  check(!calls.some(c => c.fn === 'sp_purchase_done'), '連不上 Google 時不寫回結果');
  check(out[0].act === 'wait', '連不上 Google 時留到下次');
}

// ---- 3. 服務帳戶換 token ----
{
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const sa = { client_email: 'robot@example.iam.gserviceaccount.com', private_key: pem };
  let hits = 0, lastBody = '';
  let clock = 1_700_000_000_000;
  const fetchImpl = async (url, init) => {
    hits++; lastBody = String(init.body);
    return { ok: true, status: 200, text: async () => JSON.stringify({ access_token: `tok${hits}`, expires_in: 3600 }) };
  };
  const auth = makePlayAuth({ serviceAccount: sa, fetchImpl, now: () => clock });
  check((await auth()) === 'tok1', '第一次簽 JWT 換到 token');
  check((await auth()) === 'tok1' && hits === 1, '一小時內重複用同一張 token');
  clock += 3500 * 1000;                     // 快到期（剩不到 5 分鐘）
  check((await auth()) === 'tok2' && hits === 2, '快過期就換新的');
  const parts = decodeURIComponent(lastBody.split('assertion=')[1] || '').split('.');
  const head = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
  const claim = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
  check(head.alg === 'RS256', 'JWT 用 RS256 簽');
  check(claim.iss === sa.client_email && claim.scope.includes('androidpublisher'), 'JWT 帶服務帳戶與 androidpublisher 範圍');
  check(parts.length === 3 && parts[2].length > 100, 'JWT 有簽章');
  check(createPrivateKey(pem) != null, '私鑰讀得起來');

  // 網址要帶套件名、商品與收據
  let seen = '';
  const api = makePlayApi({
    serviceAccount: sa, packageName: 'com.shiba077.showaparlor', now: () => clock,
    fetchImpl: async (url) => {
      if (String(url).includes('oauth2')) return { ok: true, status: 200, text: async () => JSON.stringify({ access_token: 'x', expires_in: 3600 }) };
      seen = String(url);
      return { ok: true, status: 200, text: async () => JSON.stringify({ purchaseState: 0 }) };
    }
  });
  await api.get('gold_825', 'tok/with?chars');
  check(seen.includes('/applications/com.shiba077.showaparlor/purchases/products/gold_825/tokens/'), '查證網址帶套件名與商品');
  check(seen.includes('tok%2Fwith%3Fchars'), '收據裡的特殊字元有編碼');
}

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
