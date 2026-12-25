// 四款網頁遊戲的存檔保護：四份一樣、壞檔換回備份、單一欄位壞只影響那一欄、玩家清除後不會救回來、空間滿與禁止存檔時講一聲；
// 百鬼注連與昭和：進度變少時不自動蓋掉雲端。
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const PROTO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GAMES = { showa: '83-pinball-mint', shimenawa: '88-kekkai-seal', monster: '31-monster-claims-cards', darwin: '87-darwin-almanac' };
const read = (d, f) => readFileSync(join(PROTO, d, f), 'utf8').replace(/\r\n/g, '\n');
let bad = 0;
const ok = (c, m) => { if (!c) bad++; console.log(`${c ? 'OK' : 'NG'} ${m}`); };
const code = read(GAMES.showa, 'save-guard.js');
for (const [g, d] of Object.entries(GAMES)) {
  ok(read(d, 'save-guard.js') === code, `${g} 的 save-guard.js 跟昭和一樣`);
  const tags = [...read(d, 'index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*>/g)].map(m => m[0]);
  ok(tags[1].includes('save-guard.js') && tags[1].includes(`data-game="${g}"`), `${g} 排在第二支、名字正確`);
}

// 假的瀏覽器：store 可以跨次沿用；limit = 最多幾個字；blocked = 禁止存檔
function boot(game, store = new Map(), { limit = Infinity, blocked = false } = {}) {
  const on = {}, said = [];
  class Storage {
    getItem(k) { return store.get(k) ?? null; }
    setItem(k, v) { const n = [...store].reduce((s, [a, b]) => s + (a === k ? 0 : a.length + b.length), 0); if (n + k.length + String(v).length > w.limit) throw new Error('Quota'); store.set(k, String(v)); }
    removeItem(k) { store.delete(k); }
  }
  const listen = (k, f) => { (on[k] ||= []).push(f); };
  const w = {
    limit, navigator: { language: 'zh-TW' }, setTimeout: () => 1, requestAnimationFrame: () => 1, addEventListener: listen,
    document: { currentScript: { dataset: { game } }, documentElement: { lang: 'zh-Hant' }, readyState: 'complete', addEventListener: listen, body: { appendChild: d => said.push(d.textContent) }, createElement: () => ({ style: {}, setAttribute() {}, addEventListener() {}, remove() {} }) }
  };
  const box = new Storage();
  Object.defineProperty(w, 'localStorage', { configurable: true, get() { if (blocked) throw new Error('denied'); return box; } });
  w.window = w;
  vm.runInNewContext(code, w);
  return { store, said, ls: w.localStorage, w, leave: () => on.pagehide.forEach(f => f()) };
}
const J = JSON.stringify;
const SEED = {
  showa: ['pinball_mint_showa_v6', { gems: 1234, clearedStages: [0, 1, 2], upgrades: { nudgeCap: 2 }, unlockedMarbles: ['brass'], stats: { balls: 9 }, _sig: 'abc' }, 'clearedStages'],
  shimenawa: ['kekkai_seal_meta_v1', { magatama: 777, items: { revive: 2 }, sealedYokai: ['a'] }, 'sealedYokai'],
  monster: ['monsterDesk.office', { xp: 50, cash: 200, runs: 10, who: {}, done: ['x'], owned: [] }, 'done'],
  darwin: ['darwin_almanac_v1_sealed', { ids: ['x04_king'], run: 1 }, 'ids']
};
for (const [g, [key, save, field]] of Object.entries(SEED)) {
  const raw = J(save), half = raw.slice(0, raw.length / 2);
  let s = boot(g, new Map([[key, raw]]));
  ok(s.store.get(key) === raw && s.store.get('bak:' + key) === raw && !s.said.length, `${g}：正常存檔一個字都沒變，多留一份`);
  s.ls.setItem(key, half);
  s = boot(g, s.store);
  ok(s.store.get(key) === raw && s.store.get('bad:' + key) === half && s.said.length === 1, `${g}：斷半 → 換回備份、壞檔留著、講一聲`);
  s = boot(g, new Map([[key, half]]));
  ok(!s.store.has(key) && s.store.get('bad:' + key) === half, `${g}：沒有備份 → 從頭開始，壞檔留著`);
  const hurt = { ...save, [field]: 5 };
  s = boot(g, new Map([[key, J(hurt)], ['bak:' + key, raw]]));
  let v = JSON.parse(s.store.get(key));
  ok(Object.keys(save).every(k => k === '_sig' || J(v[k]) === J(save[k])) && !('_sig' in v), `${g}：一欄壞掉 → 只拿備份的那一欄`);
  s = boot(g, new Map([[key, J(hurt)]]));
  v = JSON.parse(s.store.get(key));
  ok(v[field] !== 5 && Object.keys(save).every(k => k === field || k === '_sig' || J(v[k]) === J(save[k])), `${g}：一欄壞掉又沒備份 → 其他欄都還在`);
  s = boot(g, new Map([[key, raw]]));
  s.ls.removeItem(key);
  ok(boot(g, s.store).store.size === 0, `${g}：玩家清除進度 → 備份一起刪`);
  s = boot(g, new Map([[key, raw]]));
  const next = J({ ...save, extra: 'x'.repeat(20) });
  s.w.limit = key.length + next.length + 5;
  s.ls.setItem(key, next);
  ok(s.store.get(key) === next && !s.said.length, `${g}：空間不夠放兩份 → 先存現在的進度`);
  s.w.limit = 10;
  let threw = 0;
  for (let i = 0; i < 2; i++) try { s.ls.setItem(key, next + ' '); } catch (_) { threw++; }
  ok(threw === 2 && s.said.length === 1 && s.store.get(key) === next, `${g}：真的滿了 → 舊進度還在、只講一次`);
  s = boot(g, new Map(), { blocked: true });
  s.ls.setItem(key, raw);
  ok(s.ls.getItem(key) === raw && s.said.length === 1, `${g}：禁止存檔 → 改用記憶體、講一聲`);
}
{
  const s = boot('showa', new Map([['pinball_mint_showa_v6', J({ gems: null, clearedStages: [1] })]]));
  ok(JSON.parse(s.store.get('pinball_mint_showa_v6')).gems === 80, '昭和：金錠欄壞掉 → 給初始值，過關紀錄還在');
}

// ---------- 百鬼注連的雲端：真的跑 cloud.js，只換掉網路 ----------
async function kekkai(local, cloud, sync, act) {
  const store = new Map(Object.entries({ kekkai_auth_v1: J({ access_token: 't', refresh_token: 'r', expires_at: 9e12, email: 'x' }), kekkai_cloud_v1: J(sync), ...local }));
  const calls = [], els = [];
  const el = () => { const e = { style: {}, innerHTML: '', classList: { s: new Set(), add(c) { this.s.add(c); }, remove(c) { this.s.delete(c); }, contains(c) { return this.s.has(c); } }, addEventListener() {}, appendChild() {}, querySelector: () => (e.body ||= { innerHTML: '' }) }; els.push(e); return e; };
  const w = {
    console, setTimeout, setInterval: () => 0, navigator: { onLine: true }, location: { href: 'https://x/?cloud=1', search: '?cloud=1', pathname: '/', reload() { calls.push('換成雲端'); } }, sessionStorage: { getItem: () => null, removeItem() {} },
    localStorage: { get length() { return store.size; }, key: i => [...store.keys()][i] ?? null, getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, createElement: el, body: { appendChild() {} } },
    fetch: async u => { const put = u.endsWith('_put'); if (put) calls.push('上傳'); return { ok: true, status: 200, json: async () => (put ? { rev: 9 } : u.endsWith('_get') ? cloud : {}) }; }
  };
  w.window = w;
  vm.runInNewContext(read(GAMES.shimenawa, 'cloud.js').replace('root.KekkaiCloud = {', 'loadSession(); root.KekkaiCloud = {'), w);
  await act(w.KekkaiCloud);
  if (els.some(e => e.classList.contains('open'))) calls.push('問玩家');
  return calls.join('、');
}
const save = (n, m) => ({ kekkai_seal_cleared_v2: J([...Array(n).keys()]), kekkai_seal_meta_v1: J({ magatama: m, sealedYokai: [] }) });
const cloud = { data: save(60, 777), rev: 7, updated_at: '2026-12-25T00:00:00Z' };
const st = { rev: 7, hash: 'old', sum: { cleared: 60, sealed: 0, magatama: 777 } };
ok(await kekkai(save(0, 0), cloud, st, c => c.reconcile(false)) === '問玩家', '百鬼：開遊戲時歸零 → 問玩家，不上傳');
ok(await kekkai(save(0, 0), cloud, st, c => c.autoSync(true)) === '問玩家', '百鬼：自動備份時歸零 → 問玩家，不上傳');
ok(await kekkai(save(61, 5), cloud, st, c => c.reconcile(false)) === '上傳', '百鬼：正常多過一關、花掉勾玉 → 照常上傳');
ok(await kekkai(save(61, 5), cloud, st, c => c.autoSync(true)) === '上傳', '百鬼：正常的自動備份照舊');

// ---------- 昭和的雲端：抽出那兩個函式來跑 ----------
async function showa(local, cloudN, steps) {
  const src = read(GAMES.showa, 'game.js'), a = src.indexOf('  let cloudSaveAt = 0;'), b = src.indexOf('  // 帳號面板（設定、商店都會開這個）');
  const calls = [];
  const w = {
    calls, console, FULL_TEST: false, run: null, authNotice: '', save: { clearedStages: [...Array(local).keys()] }, document: { hidden: false }, hubView: { classList: { contains: () => true } },
    netHasServer: () => true, authLinked: () => true, defaultSave: () => ({ clearedStages: [] }), persist() {}, walletToast() {}, walletSync: async () => {}, renderHub() {}, L: x => x, openAccountSheet: () => calls.push('問玩家'),
    ladderRpc: async (f, p) => { if (f === 'sp_save_put') { calls.push(`上傳${p.p_cleared}`); return {}; } if (cloudN === 'offline') throw new Error('x'); return cloudN === null ? { found: false } : { found: true, cleared: cloudN, data: { clearedStages: [...Array(cloudN).keys()] } }; }
  };
  vm.createContext(w);
  vm.runInContext(src.slice(a, b), w);
  for (const s of steps) await vm.runInContext(s, w);
  return calls.join('、') + `｜本機${w.save.clearedStages.length}`;
}
ok(await showa(0, 12, ['cloudSavePush(false)']) === '上傳12｜本機12', '昭和：歸零時切到背景 → 先接回雲端，不會傳空的');
ok(await showa(3, 12, ['cloudSavePull(false)', 'cloudSavePush(false)']) === '問玩家｜本機3', '昭和：比雲端少 → 問玩家，不自動上傳');
ok(await showa(3, 12, ['cloudSavePull(false)', 'cloudSavePush(true)']) === '問玩家、上傳3｜本機3', '昭和：玩家自己按備份 → 照做');
ok(await showa(13, 12, ['cloudSavePull(false)', 'cloudSavePush(false)']) === '上傳13｜本機13', '昭和：正常進度照常上傳');
ok(await showa(2, null, ['cloudSavePush(false)']) === '上傳2｜本機2', '昭和：雲端還沒有 → 照常上傳');
ok(await showa(0, 'offline', ['cloudSavePush(false)']) === '｜本機0', '昭和：看不到雲端 → 不上傳');
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
