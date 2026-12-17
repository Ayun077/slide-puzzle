// 昭和遊技場 · 排位賽後驗證伺服器
// 每隔幾秒向 Supabase 領一批待驗證的對局（vs_verify_next），用跟手機同一份 game.js 重跑，
// 把結果寫回去（vs_verify_done）。不對外開放網址，只往外連 Supabase，所以不用處理登入與防灌。
//
// 環境變數：
//   SUPABASE_URL                 例如 https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    Supabase 後台 → Project Settings → API Keys 的 service_role（或 sb_secret_ 開頭的 Secret key）
//                                這把鑰匙權限很大，只能放在伺服器的環境變數，不能進 git、不能放進遊戲
//   POLL_MS                      多久問一次，預設 3000
//   PORT                         有設就開一個健康檢查網址（Render 之類的平台需要）
//   PLAY_SERVICE_ACCOUNT         （選用）Google Play 服務帳戶金鑰 JSON；有設才會順便查證內購收據，
//                                見 verifier/billing.mjs 與 README 的「Google Play 帳單」一節
//
// 本機試跑：SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node verifier/server.mjs
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless } from '../sim/headless.mjs';
import { verifyMatch, verifyShadow } from '../sim/verify-core.mjs';
import { runBillingOnce, playFromEnv } from './billing.mjs';

const here = dirname(fileURLToPath(import.meta.url));

export function makeLoader(root = join(here, '..')) {
  const GAME = readFileSync(join(root, 'game.js'), 'utf8');
  const HTML = readFileSync(join(root, 'index.html'), 'utf8');
  return () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true } });
}

export function makeRpc({ url, key, fetchImpl = fetch }) {
  const base = String(url || '').replace(/\/$/, '');
  const headers = { 'Content-Type': 'application/json', apikey: key };
  if (/^eyJ/.test(key)) headers.Authorization = `Bearer ${key}`; // 舊式 JWT service_role 才帶 Bearer
  return async (fn, body) => {
    const res = await fetchImpl(`${base}/rest/v1/rpc/${fn}`, { method: 'POST', headers, body: JSON.stringify(body || {}) });
    const text = await res.text();
    if (!res.ok) throw new Error(`${fn} ${res.status} ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : null;
  };
}

// 跑一輪：領一批、逐場重跑、寫回。回傳這輪處理的結果（測試用）
export async function runOnce({ rpc, load, log = () => {}, limit = 5 }) {
  const jobs = (await rpc('vs_verify_next', { p_limit: limit })) || [];
  const done = [];
  for (const job of jobs) {
    let v;
    try {
      v = verifyMatch(job, load);
    } catch (e) {
      v = { status: 'error', winnerSide: null, cheaterSide: null, reason: String(e && e.message || e).slice(0, 200), detail: {} };
    }
    await rpc('vs_verify_done', {
      p_match: job.match_id, p_status: v.status, p_winner_side: v.winnerSide, p_cheater_side: v.cheaterSide,
      p_reason: v.reason || null, p_detail: v.detail || {}
    });
    log(`${job.match_id} ${v.status}${v.reason ? ` (${v.reason})` : ''}${v.detail && v.detail.ms != null ? ` ${v.detail.ms}ms` : ''}`);
    done.push({ match_id: job.match_id, ...v });
  }
  // 替身對局（2026-12-18 起算排位）：伺服器還沒重跑新版 season.sql 時這支不存在，跳過
  let shadows = [];
  try { const got = await rpc('vs_shadow_verify_next', { p_limit: limit }); shadows = Array.isArray(got) ? got : []; }
  catch (e) { if (!/404|PGRST202|does not exist/.test(String(e && e.message))) throw e; }
  for (const job of shadows) {
    let v;
    try {
      v = verifyShadow(job, load);
    } catch (e) {
      v = { status: 'error', winnerSide: null, reason: String(e && e.message || e).slice(0, 200), detail: {} };
    }
    await rpc('vs_shadow_verify_done', { p_match: job.match_id, p_status: v.status, p_winner_side: v.winnerSide, p_reason: v.reason || null });
    log(`${job.match_id} ${v.status}${v.reason ? ` (${v.reason})` : ''}${v.detail && v.detail.ms != null ? ` ${v.detail.ms}ms` : ''}`);
    done.push({ match_id: job.match_id, ...v });
  }
  return done;
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) { console.error('缺少 SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY'); process.exit(1); }
  const pollMs = Math.max(1000, Number(process.env.POLL_MS) || 3000);
  const rpc = makeRpc({ url, key });
  const load = makeLoader();
  const stats = { started: new Date().toISOString(), rounds: 0, verified: 0, errors: 0, lastOk: null, lastError: null,
                  billing: 'off', purchases: 0, billingErrors: 0, lastBillingError: null };
  const log = msg => console.log(new Date().toISOString(), msg);

  // 內購收據查證：沒設服務帳戶就不跑，排位驗證照常
  let play = null;
  try { play = playFromEnv(); } catch (e) { log(`帳單設定讀不出來，先跳過：${e && e.message}`); }
  if (play) { stats.billing = 'on'; log('帳單查證已開啟'); }
  else log('沒有 PLAY_SERVICE_ACCOUNT，這輪不查內購收據');
  const billingMs = Math.max(3000, Number(process.env.BILLING_POLL_MS) || 10000);
  let billingAt = 0;

  if (process.env.PORT) {
    createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(stats));
    }).listen(Number(process.env.PORT), () => log(`health on :${process.env.PORT}`));
  }

  log(`verifier started, polling every ${pollMs}ms`);
  for (;;) {
    let n = 0;
    try {
      const done = await runOnce({ rpc, load, log });
      n = done.length;
      stats.rounds++;
      stats.verified += n;
      stats.lastOk = new Date().toISOString();
    } catch (e) {
      stats.errors++;
      stats.lastError = `${new Date().toISOString()} ${e && e.message}`;
      log(`poll failed: ${e && e.message}`);
    }
    // 內購收據：自己一套節奏，不跟著排位驗證的頻率
    if (play && Date.now() - billingAt >= billingMs) {
      billingAt = Date.now();
      try {
        const got = await runBillingOnce({ rpc, play, log });
        stats.purchases += got.filter(x => x.act === 'grant').length;
      } catch (e) {
        stats.billingErrors++;
        stats.lastBillingError = `${new Date().toISOString()} ${e && e.message}`;
        log(`帳單查證失敗：${e && e.message}`);
      }
    }
    // 這輪有領到就馬上再問一次（可能還有排隊的），沒有才等
    if (!n) await new Promise(r => setTimeout(r, pollMs));
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
