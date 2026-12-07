// 對真的 Supabase 測帳號流程（只印結果，不印權杖與金鑰）
import { readFileSync } from 'node:fs';
const cfg = readFileSync('D:/小遊戲/prototypes/83-pinball-mint/net-config.js', 'utf8');
// 檔案註解裡有範例網址，取最後一個（真正的設定）
const url = [...cfg.matchAll(/supabaseUrl:\s*'([^']+)'/g)].pop()[1].replace(/\/$/, '');
const key = [...cfg.matchAll(/anonKey:\s*'([^']+)'/g)].pop()[1];
const call = async (path, body, tok, method = 'POST') => {
  const h = { 'Content-Type': 'application/json', apikey: key };
  if (tok) h.Authorization = `Bearer ${tok}`;
  const r = await fetch(url + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { status: r.status, j };
};
const out = (ok, msg) => console.log(`${ok ? 'OK ' : 'NG '} ${msg}`);
const rpc = (fn, body, tok) => call(`/rest/v1/rpc/${fn}`, body, tok);

// 1. 匿名註冊＋換權杖
const a = await call('/auth/v1/signup', { data: {}, gotrue_meta_security: {} });
out(a.status === 200 && a.j.access_token && a.j.user.is_anonymous, `匿名註冊 [${a.status}] ${a.j && (a.j.error_code || a.j.msg || '')}`);
if (a.status !== 200) process.exit(1);
const ref = await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: a.j.refresh_token });
out(ref.status === 200 && ref.j.access_token && ref.j.user.id === a.j.user.id, `換新權杖、同一個帳號 [${ref.status}]`);
const tokA = ref.j.access_token;

// 2. 新玩家用帳號建排位資料；重複呼叫拿同一筆
const r1 = await rpc('vs_register_auth', { p_name: '帳號測試A' }, tokA);
const r2 = await rpc('vs_register_auth', { p_name: '帳號測試A' }, tokA);
out(r1.status === 200 && r1.j && r1.j.id && r2.j && r2.j.id === r1.j.id, `vs_register_auth 建檔、重複呼叫同一筆 [${r1.status}] ${r1.status !== 200 ? JSON.stringify(r1.j) : ''}`);
const noTok = await rpc('vs_register_auth', { p_name: 'x' });
out(noTok.status >= 400, `沒登入不能用 vs_register_auth [${noTok.status}]`);

// 3. 舊玩家搬家：先用舊方式建一筆（ID＋密鑰），再用另一個新帳號搬
const old = await rpc('vs_register', { p_name: '帳號測試舊' });
const b = await call('/auth/v1/signup', { data: {}, gotrue_meta_security: {} });
const tokB = b.j.access_token;
const before = await rpc('vs_rename', { p_id: old.j.id, p_secret: old.j.secret, p_name: '帳號測試舊' });
out(before.status === 200, `搬家前：舊密鑰可用 [${before.status}]`);
const claim = await rpc('vs_claim', { p_id: old.j.id, p_secret: old.j.secret }, tokB);
out(claim.status === 200 && claim.j.id === old.j.id, `vs_claim 搬家成功 [${claim.status}] ${claim.status !== 200 ? JSON.stringify(claim.j) : ''}`);
const after = await rpc('vs_rename', { p_id: old.j.id, p_secret: old.j.secret, p_name: '偷改' });
out(after.status >= 400, `搬家後：只拿舊密鑰（沒登入）被拒 [${after.status}]`);
const owner = await rpc('vs_rename', { p_id: old.j.id, p_secret: '', p_name: '帳號測試舊' }, tokB);
out(owner.status === 200, `搬家後：本人登入權杖可用，不需密鑰 [${owner.status}]`);
const other = await rpc('vs_rename', { p_id: old.j.id, p_secret: old.j.secret, p_name: '偷改' }, tokA);
out(other.status >= 400, `搬家後：別的帳號拿舊密鑰也被拒 [${other.status}]`);
const again = await rpc('vs_claim', { p_id: r1.j.id, p_secret: 'x' }, tokB);
out(again.status === 200 && again.j.id === old.j.id, `已有排位的帳號再搬：回傳自己原本那筆、不搶別人的 [${again.status}]`);
const steal = await call('/auth/v1/signup', { data: {}, gotrue_meta_security: {} });
const steal2 = await rpc('vs_claim', { p_id: old.j.id, p_secret: old.j.secret }, steal.j.access_token);
out(steal2.status >= 400, `已搬走的資料不能再被搬第二次 [${steal2.status}]`);
console.log('建立的測試排位資料：', [r1.j.id, old.j.id].join(', '));
