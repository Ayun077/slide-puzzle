// 對真的 Supabase 驗證伺服器記帳與無盡榜（只印結果，不印權杖與金鑰）：node sim/wallet-live.test.mjs
// 會開一個新的匿名帳號來測；不會往無盡榜寫成績（只測不合理的成績會被擋）。
import { readFileSync } from 'node:fs';
const cfg = readFileSync(new URL('../net-config.js', import.meta.url), 'utf8');
const url = [...cfg.matchAll(/supabaseUrl:\s*'([^']+)'/g)].pop()[1].replace(/\/$/, '');
const key = [...cfg.matchAll(/anonKey:\s*'([^']+)'/g)].pop()[1];
const call = async (path, body, tok) => {
  const h = { 'Content-Type': 'application/json', apikey: key };
  if (tok) h.Authorization = `Bearer ${tok}`;
  else if (/^eyJ/.test(key)) h.Authorization = `Bearer ${key}`;
  const r = await fetch(url + path, { method: 'POST', headers: h, body: JSON.stringify(body || {}) });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { status: r.status, j };
};
const rpc = (fn, body, tok) => call(`/rest/v1/rpc/${fn}`, body, tok);
let fail = 0;
const out = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const why = r => `[${r.status}] ${r.j && (r.j.message || r.j.code || '') || ''}`;

const a = await call('/auth/v1/signup', { data: {}, gotrue_meta_security: {} });
out(a.status === 200 && a.j.access_token, `匿名註冊 ${why(a)}`);
if (a.status !== 200) process.exit(1);
const tok = a.j.access_token;

// 沒登入叫不到
const n = await rpc('sp_sync', {});
out(n.status >= 400, `沒登入 sp_sync 被拒 ${why(n)}`);

// 同步
let r = await rpc('sp_sync', {}, tok);
out(r.status === 200 && r.j.gold === 0 && Array.isArray(r.j.owned), `新帳號同步 ${why(r)}`);
if (r.status !== 200) { console.log('wallet.sql 可能沒有跑成功'); process.exit(1); }
console.log(`   試玩模式 ${r.j.test}・可搬家 ${r.j.import_ok}・季別 ${r.j.season}`);

// 前端讀不到表
const t = await call('/rest/v1/sp_wallets?select=*', null, tok).catch(() => null);
const t2 = await fetch(`${url}/rest/v1/sp_wallets?select=*`, { headers: { apikey: key, Authorization: `Bearer ${tok}` } });
out(t2.status >= 400 || (await t2.json()).length === 0, `前端不能直接讀錢包表 [${t2.status}]`);

// 錢不夠、目錄外
r = await rpc('sp_buy', { p_item: 'crest:star' }, tok);
out(r.status >= 400 && /not enough/.test(r.j && r.j.message), `錢不夠買不了 ${why(r)}`);
r = await rpc('sp_buy', { p_item: 'crest:mei' }, tok);
out(r.status >= 400 && /not for sale/.test(r.j && r.j.message), `位階獎勵買不到 ${why(r)}`);

// 試玩領錢＋買
if (r && (await rpc('sp_sync', {}, tok)).j.test) {
  r = await rpc('sp_test_gold', {}, tok);
  out(r.status === 200 && r.j.gold === 1000, `試玩領 1,000 ${why(r)}`);
  r = await rpc('sp_test_gold', {}, tok);
  out(r.status >= 400 && /too often/.test(r.j && r.j.message), `10 分鐘內不能再領 ${why(r)}`);
  r = await rpc('sp_import', { p_items: [] }, tok);
  r = await rpc('sp_buy', { p_item: 'crest:sakura' }, tok);
  out(r.status === 200 && r.j.gold === 1000 - 1500 + 0 || (r.status >= 400), `1,000 買不起 1,500 的櫻紋 ${why(r)}`);
  r = await rpc('sp_test_toggle', { p_item: 'charm:toll' }, tok);
  out(r.status === 200 && r.j.owned.includes('charm:toll'), `試玩解鎖御守 ${why(r)}`);
  r = await rpc('sp_test_pass', {}, tok);
  const season = r.j && r.j.season;
  out(r.status === 200 && r.j.owned.includes(`pass:${season}`), `試玩開通通行證付費線 ${why(r)}`);
  r = await rpc('sp_pass_claim', { p_season: season, p_track: 'p', p_tier: 0 }, tok);
  out(r.status === 200 && r.j.gold === 1200 && r.j.pass_claims.includes(`${season}:p:0`), `付費線第 1 階 +200 ${why(r)}`);
  r = await rpc('sp_pass_claim', { p_season: season, p_track: 'p', p_tier: 0 }, tok);
  out(r.status === 200 && r.j.gold === 1200, `同一階不重領 ${why(r)}`);
  r = await rpc('sp_buy', { p_item: 'crest:star' }, tok);
  out(r.status >= 400, `1,200 買不起 1,500 的星紋 ${why(r)}`);
} else console.log('   試玩模式已關，略過試玩項目');

// 無盡榜
r = await rpc('endless_board', { p_limit: 5 });
out(r.status === 200 && Array.isArray(r.j), `無盡榜讀得到（${Array.isArray(r.j) ? r.j.length : '?'} 筆）${why(r)}`);
r = await rpc('endless_submit', { p_name: 'x', p_wave: 999, p_cash: 1, p_secs: 99999 }, tok);
out(r.status >= 400 && /bad wave/.test(r.j && r.j.message), `不合理的波數被擋 ${why(r)}`);
r = await rpc('endless_submit', { p_name: 'x', p_wave: 10, p_cash: 1, p_secs: 5 }, tok);
out(r.status >= 400 && /too fast/.test(r.j && r.j.message), `太快打完被擋 ${why(r)}`);
r = await rpc('endless_submit', { p_name: 'x', p_wave: 3, p_cash: 999999999, p_secs: 600 }, tok);
out(r.status >= 400 && /bad cash/.test(r.j && r.j.message), `不合理的營收被擋 ${why(r)}`);
r = await rpc('endless_me', {}, tok);
out(r.status === 200 && r.j === null, `沒上傳過的帳號沒有名次 ${why(r)}`);

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
