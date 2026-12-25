// 在 Discord 回信給玩家（2026-12-25）：長按回饋通知 → 應用程式 → 回信 → 打字送出。
// 整份貼到 Supabase 的 Edge Functions，名稱 discord-reply，關掉 JWT 驗證（Discord 不會帶 Supabase 的登入，改驗 Discord 的簽章）。
// 只要一個 Secret：DISCORD_BOT_TOKEN。它等於密碼，不要寫進這裡。公鑰和「誰是開發者」都拿它去問 Discord。
// 把這個函式的網址存進 Discord 的 Interactions Endpoint URL 時，會順便裝好「回信」選單。

declare const Deno: any;
const API = 'https://discord.com/api/v10';
const env = (k: string): string => (Deno.env.get(k) ?? '').trim();
const json = (data: unknown): Response => Response.json(data);
const bot = (path: string, init: any = {}) =>
  fetch(API + path, { ...init, headers: { authorization: `Bot ${env('DISCORD_BOT_TOKEN')}`, 'content-type': 'application/json' } });

// 回到頻道裡；secret 的只有按的人看得到
const say = (content: string, secret = false) =>
  json({ type: 4, data: { content: content.slice(0, 1900), flags: secret ? 64 : 0, allowed_mentions: { parse: [] } } });

let cached: any = null;
async function app() {
  if (cached) return cached;
  const r = await bot('/applications/@me');
  if (!r.ok) throw new Error(`Discord 不認得 DISCORD_BOT_TOKEN（${r.status}）`);
  return cached = await r.json();
}

const bytes = (hex: string) => new Uint8Array((hex.match(/../g) ?? []).map(h => parseInt(h, 16)));
async function signed(req: Request, body: string, key: string) {
  const sig = req.headers.get('x-signature-ed25519') ?? '', time = req.headers.get('x-signature-timestamp') ?? '';
  if (!/^[0-9a-f]{128}$/i.test(sig) || !time) return false;
  const k = await crypto.subtle.importKey('raw', bytes(key), { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify('Ed25519', k, bytes(sig), new TextEncoder().encode(time + body));
}

// 選單只給伺服器管理員看到；真正的把關在下面比對開發者本人
async function install(id: string) {
  const r = await bot(`/applications/${id}/commands`, { method: 'PUT', body: JSON.stringify([{ name: '回信', type: 3, default_member_permissions: '0', contexts: [0] }]) });
  if (!r.ok) throw new Error(`選單裝不上（${r.status}）`);
}

async function save(code: string, msg: string) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default || '';
  const headers: Record<string, string> = { apikey: key, 'content-type': 'application/json' };
  if (key.startsWith('ey')) headers.authorization = `Bearer ${key}`;   // 新式 sb_secret_ 金鑰只能放 apikey
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/feedback_reply`, { method: 'POST', headers, body: JSON.stringify({ code, msg }) });
  if (r.ok) return;
  const why = await r.json().catch(() => ({}));
  throw new Error(r.status === 404 ? '後台還沒裝回信功能：先跑 feedback-reply.sql' : why.message || `後台沒回應（${r.status}）`);
}

async function handle(req: Request): Promise<Response> {
  if (req.method === 'GET') {
    try { await app(); return new Response('可以用了'); } catch (e: any) { return new Response(e.message, { status: 500 }); }
  }
  const body = await req.text(), me = await app();
  if (!await signed(req, body, me.verify_key)) return new Response('簽章不對', { status: 401 });
  const it = JSON.parse(body);
  if (it.type === 1) { await install(me.id); return json({ type: 1 }); }

  const who = (it.member?.user ?? it.user)?.id;
  if (!who || who !== me.owner?.id) return say('只有開發者能回信', true);

  if (it.type === 2) {
    const text: string = it.data?.resolved?.messages?.[it.data.target_id]?.content ?? '';
    // 取最後一個：玩家自己打的字排在前面，冒充不了。舊通知附的是 SQL 指令，也認得
    const code = [...text.matchAll(/(?:編號：|private\.reply\(')([0-9a-f]{8})(?![0-9a-f])/g)].pop()?.[1];
    if (!code) return say('這則不是回饋通知', true);
    const lang = [...text.matchAll(/\n語言：([\w-]{1,8})/g)].pop()?.[1];
    return json({ type: 9, data: { custom_id: `reply:${code}`, title: '回信給玩家', components: [
      { type: 18, label: lang ? `玩家用的語言：${lang}` : '回信', component: { type: 4, custom_id: 'msg', style: 2, min_length: 1, max_length: 200, required: true } },
    ] } });
  }

  if (it.type === 5 && /^reply:[0-9a-f]{8}$/.test(it.data?.custom_id ?? '')) {
    const code = it.data.custom_id.slice(6);
    const msg: string = (it.data.components ?? []).map((c: any) => c.component ?? c.components?.[0]).find((c: any) => c?.custom_id === 'msg')?.value ?? '';
    try { await save(code, msg); } catch (e: any) { return say(`沒有送出：${e.message}\n你剛剛寫的：\n${msg}`, true); }
    return say(`已回信 ${code}\n${msg}`);
  }
  return say('看不懂這個操作', true);
}

Deno.serve(async (req: Request) => {
  try { return await handle(req); } catch (e: any) { console.error(e.message); return new Response('出錯了', { status: 500 }); }
});
