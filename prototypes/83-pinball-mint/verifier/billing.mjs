// 昭和遊技場 · Google Play 收據查證
//
// 手機付完款只會呼叫 sp_purchase_claim 把 purchaseToken 記成「待查證」，一毛錢都不加。
// 這支程式向 Google Play Developer API 核對那張收據是真的、是這個商品、而且真的付了錢，
// 才呼叫 sp_purchase_done 入帳。改存檔、改程式、重送同一張收據都拿不到東西。
//
// 環境變數（跟 server.mjs 共用）：
//   PLAY_PACKAGE                 Android 套件名，預設 com.shiba077.showaparlor
//   PLAY_SERVICE_ACCOUNT         服務帳戶金鑰 JSON 的「整份內容」（Google Cloud 下載的那個檔）
//                                或 PLAY_SERVICE_ACCOUNT_B64（同一份做 base64，貼進 Fly secrets 比較不會斷行）
//                                這把鑰匙可以查全部交易，只能放環境變數，不能進 git。
//   BILLING_POLL_MS              多久查一次，預設 10000
//
// 沒有設 PLAY_SERVICE_ACCOUNT 時這支不會啟動，排位驗證照常跑。
import { createSign } from 'node:crypto';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_BASE  = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
const SCOPE     = 'https://www.googleapis.com/auth/androidpublisher';

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// 用服務帳戶的私鑰簽一張 JWT，換 access token（有效 1 小時，過期前 5 分鐘換新的）
export function makePlayAuth({ serviceAccount, fetchImpl = fetch, now = () => Date.now() }) {
  const sa = typeof serviceAccount === 'string' ? JSON.parse(serviceAccount) : serviceAccount;
  if (!sa || !sa.client_email || !sa.private_key) throw new Error('服務帳戶 JSON 缺 client_email 或 private_key');
  let cached = { token: '', exp: 0 };
  return async function accessToken() {
    if (cached.token && now() < cached.exp - 300000) return cached.token;
    const iat = Math.floor(now() / 1000);
    const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const body = b64url(JSON.stringify({ iss: sa.client_email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 }));
    const sign = createSign('RSA-SHA256');
    sign.update(`${head}.${body}`);
    const jwt = `${head}.${body}.${b64url(sign.sign(sa.private_key))}`;
    const res = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString()
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`拿 access token 失敗 ${res.status} ${text.slice(0, 200)}`);
    const j = JSON.parse(text);
    cached = { token: j.access_token, exp: now() + (Number(j.expires_in) || 3600) * 1000 };
    return cached.token;
  };
}

export function makePlayApi({ serviceAccount, packageName, fetchImpl = fetch, now = () => Date.now() }) {
  const auth = makePlayAuth({ serviceAccount, fetchImpl, now });
  const pkg = packageName || 'com.shiba077.showaparlor';
  async function call(path, init) {
    const token = await auth();
    const res = await fetchImpl(`${API_BASE}/${pkg}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init && init.headers) }
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }
  return {
    // 查一筆一次性商品的收據
    get: (product, token) => call(`/purchases/products/${encodeURIComponent(product)}/tokens/${encodeURIComponent(token)}`),
    // 確認收到（沒有在 3 天內確認，Google 會自動退款給玩家）
    ack: (product, token) => call(`/purchases/products/${encodeURIComponent(product)}/tokens/${encodeURIComponent(token)}:acknowledge`,
      { method: 'POST', body: '{}' })
  };
}

// 判斷一張收據該怎麼處理。回傳 { act: 'grant' | 'reject' | 'wait', reason }
//   grant  真的付了錢 → 入帳
//   reject 假的、退款了、取消了 → 記成 rejected，永遠不給
//   wait   Google 暫時答不出來（網路、5xx）或付款還沒完成（超商代碼之類）→ 這輪先不動，下次再問
export function judgePurchase({ status, body }) {
  if (status === 404) return { act: 'reject', reason: 'Google 查無這張收據' };
  if (status === 400) return { act: 'reject', reason: `收據格式有問題 ${JSON.stringify(body && body.error && body.error.message || '')}`.slice(0, 180) };
  if (status === 401 || status === 403) return { act: 'wait', reason: '服務帳戶沒有權限（檢查 Play Console 的 API 存取權）' };
  if (status !== 200) return { act: 'wait', reason: `Google 回 ${status}` };
  const st = body && body.purchaseState;
  if (st === 0) return { act: 'grant', reason: '', ack: body.acknowledgementState === 0, order: body.orderId || null };
  if (st === 2) return { act: 'wait', reason: '付款還沒完成' };
  return { act: 'reject', reason: st === 1 ? '這筆已取消或退款' : `purchaseState=${st}` };
}

// 跑一輪：領一批待查證的購買、逐筆問 Google、寫回結果。回傳這輪的處理結果（測試用）
export async function runBillingOnce({ rpc, play, log = () => {}, limit = 10 }) {
  const jobs = (await rpc('sp_purchase_next', { p_limit: limit })) || [];
  const done = [];
  for (const job of jobs) {
    let verdict;
    try {
      verdict = judgePurchase(await play.get(job.product, job.token));
    } catch (e) {
      verdict = { act: 'wait', reason: String((e && e.message) || e).slice(0, 180) };
    }
    if (verdict.act === 'wait') {
      log(`${job.product} 等下次：${verdict.reason}`);
      done.push({ token: job.token, act: 'wait', reason: verdict.reason });
      continue;
    }
    const ok = verdict.act === 'grant';
    await rpc('sp_purchase_done', { p_token: job.token, p_ok: ok, p_reason: ok ? null : verdict.reason });
    // 入帳了就跟 Google 說收到（手機那邊 finish() 通常已經做過，這裡是補保險）
    if (ok && verdict.ack) {
      try { await play.ack(job.product, job.token); } catch (e) { log(`ack 失敗 ${job.product}：${e && e.message}`); }
    }
    log(`${job.product} ${ok ? '入帳' : `退回（${verdict.reason}）`}`);
    done.push({ token: job.token, act: verdict.act, reason: verdict.reason });
  }
  return done;
}

// 從環境變數組出 play api；沒設定就回 null（查證伺服器照常只跑排位驗證）
export function playFromEnv(env = process.env) {
  const raw = env.PLAY_SERVICE_ACCOUNT
    || (env.PLAY_SERVICE_ACCOUNT_B64 ? Buffer.from(env.PLAY_SERVICE_ACCOUNT_B64, 'base64').toString('utf8') : '');
  if (!raw) return null;
  return makePlayApi({ serviceAccount: raw, packageName: env.PLAY_PACKAGE });
}
