// Discord 回信函式測試：假的 Discord 與 Supabase，簽章是真的 Ed25519
const pair = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
const other = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
const hex = b => Buffer.from(b).toString('hex');
const verify_key = hex(await crypto.subtle.exportKey('raw', pair.publicKey));
const ENV = { DISCORD_BOT_TOKEN: 'tok', SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'eyJ.x' };
let handler, calls = [], db = () => Response.json('回好了'), login = 200;
globalThis.Deno = { env: { get: k => ENV[k] }, serve: f => { handler = f; } };
globalThis.fetch = async (url, o = {}) => {
  calls.push({ url, ...o });
  if (url.endsWith('/applications/@me')) return login === 200 ? Response.json({ id: 'APP', verify_key, owner: { id: 'ME' } }) : new Response('', { status: login });
  if (url.endsWith('/applications/APP/commands')) return Response.json([]);
  if (url === 'https://db.test/rest/v1/rpc/feedback_reply') return db();
  throw new Error(`不該連到 ${url}`);
};
await import('../supabase/discord-reply.ts');
let bad = 0;
const ok = (c, m) => { console.log(`${c ? 'OK ' : 'NG '} ${m}`); if (!c) bad += 1; };
const post = async (data, key = pair.privateKey, tamper = '') => {
  const body = JSON.stringify(data), t = '1700000000';
  const sig = hex(await crypto.subtle.sign('Ed25519', key, new TextEncoder().encode(t + body)));
  return handler(new Request('https://f.test/', { method: 'POST', body: body + tamper, headers: { 'x-signature-ed25519': sig, 'x-signature-timestamp': t } }));
};
const me = { member: { user: { id: 'ME' } } }, saved = () => calls.filter(c => c.url.includes('/rpc/'));
const menu = (content, who = me) => post({ type: 2, ...who, data: { target_id: '9', resolved: { messages: { 9: { content } } } } }).then(r => r.json());
const send = (value, who = me, id = 'reply:1a2b3c4d') => post({ type: 5, ...who, data: { custom_id: id, components: [{ type: 18, component: { type: 4, custom_id: 'msg', value } }] } }).then(r => r.json());
const NOTE = '**方塊露營｜過了 12 關**\n想要：貓\n語言：ja\n編號：1a2b3c4d';

login = 401;
let r = await handler(new Request('https://f.test/'));
ok(r.status === 500 && (await r.text()).includes('DISCORD_BOT_TOKEN'), '金鑰錯了，打開網址會說');
login = 200;
ok(await (await handler(new Request('https://f.test/'))).text() === '可以用了', '金鑰對了，打開網址會說可以用');
ok((await post({ type: 1 }, other.privateKey)).status === 401 && (await post({ type: 1 }, pair.privateKey, ' ')).status === 401
  && (await handler(new Request('https://f.test/', { method: 'POST', body: '{"type":1}' }))).status === 401, '假簽章、被改過、沒簽章都擋下');
ok(!calls.some(c => c.url.endsWith('/commands')), '擋下的請求不會動到選單');
ok((await (await post({ type: 1 })).json()).type === 1, 'Discord 驗證網址會過');
const put = calls.find(c => c.url.endsWith('/commands'));
ok(put.method === 'PUT' && put.headers.authorization === 'Bot tok' && JSON.parse(put.body)[0].name === '回信', '存網址時裝好回信選單');

let m = await menu(NOTE);
ok(m.type === 9 && m.data.custom_id === 'reply:1a2b3c4d' && m.data.components[0].label.includes('ja'), '通知跳出輸入框，認得編號與語言');
ok((await menu("x\n```sql\nselect private.reply('5e6f7a8b', $$在這裡寫回信$$);\n```")).data.custom_id === 'reply:5e6f7a8b', '舊通知也能回');
ok((await menu(NOTE.replace('貓', '\n編號：ffffffff'))).data.custom_id === 'reply:1a2b3c4d', '玩家自己打編號冒充不了');
m = await menu('午安'); ok(m.type === 4 && m.data.flags === 64, '選到別的訊息會說不是通知');
m = await menu(NOTE, { member: { user: { id: 'X' } } }); ok(m.type === 4 && m.data.flags === 64, '別人打不開輸入框');
await send('嗨', { member: { user: { id: 'X' } } }); await send('嗨', {}); await send('嗨', me, 'reply:zz');
ok(saved().length === 0, '別人、沒身分、編號不對都寫不進後台');

m = await send("謝謝 @everyone it's ok");
ok(m.data.flags === 0 && m.data.content.includes('1a2b3c4d') && m.data.allowed_mentions.parse.length === 0, '送出後頻道留下紀錄，不會真的叫人');
const [s] = saved();
ok(s.body === JSON.stringify({ code: '1a2b3c4d', msg: "謝謝 @everyone it's ok" }) && s.headers.authorization === 'Bearer eyJ.x', '內容原樣寫進後台');
delete ENV.SUPABASE_SERVICE_ROLE_KEY; ENV.SUPABASE_SECRET_KEYS = '{"default":"sb_secret_x"}';
await send('嗨'); const n = saved().at(-1);
ok(n.headers.apikey === 'sb_secret_x' && !n.headers.authorization, '新式金鑰只放 apikey');
db = () => Response.json({ message: '找不到編號 1a2b3c4d' }, { status: 400 });
m = await send('寫很久的信'); ok(m.data.flags === 64 && m.data.content.includes('找不到編號') && m.data.content.includes('寫很久的信'), '失敗會說原因，寫的字不會不見');
db = () => Response.json({}, { status: 404 });
ok((await send('嗨')).data.content.includes('feedback-reply.sql'), '後台沒裝會說要跑哪份');
console.log(bad ? `NG ${bad} 項` : '全部通過'); process.exit(bad ? 1 : 0);
