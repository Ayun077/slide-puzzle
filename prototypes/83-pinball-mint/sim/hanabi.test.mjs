// 全服花火：五種效果只算主線、不同種可以同時亮、斷線重問不會多扣也不會漏扣
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { loadShowaHeadless } from './headless.mjs';
const R = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, R), 'utf8');
const G = read('game.js').replace('globalThis.__SHOWA_HEADLESS.api = {', 'globalThis.__SHOWA_HEADLESS.api = { hb, HB_KINDS, hbPoll, hbCharge, hbNext, hbLeft, currentWaveBill, setHbRpc: f => { hbRpc = f; }, getSave: () => save,');
const api = loadShowaHeadless(G, read('index.html'), { save: { tutorialDone: true, playerName: 't', gems: 9e5, clearedStages: [...Array(12).keys()], unlockedMarbles: ['brass'], equippedMarble: 'brass' } });
const { hb, HB_KINDS } = api, save = api.getSave(), on = (...ids) => { hb.lit = Object.fromEntries(ids.map(k => [k, Date.now() + 6e5])); };
const parts = () => Object.values(api.run.inventory).reduce((a, b) => a + b, 0), start = (id = 4, mode = 'campaign') => { api.startStage(id, mode); const r = api.run; return { drops: r.dropsLeft, petals: r.tulipOpen, parts: parts(), relics: r.relics.length, bill: r.hbBill }; };
const many = f => { let s = [0, 0, 0, 0, 0]; for (let i = 0; i < 1500; i++) Object.values(f()).forEach((v, j) => { s[j] += v / 1500; }); return s; }; // 今日規則會隨機加東西，看平均
on(); const base = many(start);
const diff = id => { on(id); return many(start).map((v, i) => +(v - base[i]).toFixed(2)); }, near = (a, b, t) => assert.ok(Math.abs(a - b) < 0.35, `${t}：差 ${a}，應該 ${b}`);
near(diff('kiku')[0], 1, '菊多 1 顆珠'); near(diff('yanagi')[1], 3, '柳多開 3 層花瓣'); near(diff('senrin')[2], 2, '千輪多 2 個零件'); near(diff('shaku')[3], 1, '尺玉多 1 件小物');
on('kingyo'); const cut = start(); assert.equal(cut.bill, 0.95, '飛星帳單 95 折'); on(...HB_KINDS.map(k => k.id)); const all = start(); assert.ok(all.drops >= 6 && all.bill === 0.95 && all.relics >= 1, '不同種同時算');
for (const m of ['daily', 'endless']) { const least = () => Math.min(...Array.from({ length: 20 }, () => start(4, m).drops)); on(); const a = least(); /* 每日約 5% 機率開局多一顆，只比一次會誤報 */ on(...HB_KINDS.map(k => k.id)); const b = start(4, m); assert.ok(least() === a && b.bill === 1, `${m} 不算花火`); }
hb.lit = { kiku: Date.now() - 1 }; assert.equal(start().bill, 1); assert.equal(api.hbLeft('kiku'), 0, '熄了就沒有');
assert.ok(HB_KINDS.length === 5 && HB_KINDS.every(k => k.cost >= 5000 && k.cost <= 20000 && k.seats * 50 * 2 === k.cost), '五種、五千到兩萬、打賞是一半');
// 送出後斷線：伺服器有收到就補扣一次，沒收到就不扣
const now = o => async () => ({ now: new Date().toISOString(), lit: {}, my: [], shots: [], ...o });
save.gems = 28000; save.hanabi = { seen: [], pend: { id: 'a', kind: 'shaku' } }; api.setHbRpc(now({ my: ['a'] })); await api.hbPoll(); assert.equal(save.gems, 8000); await api.hbPoll(); api.hbCharge('a'); assert.equal(save.gems, 8000, '不會扣兩次');
save.hanabi.pend = { id: 'b', kind: 'kiku' }; api.setHbRpc(now({ my: ['a'] })); await api.hbPoll(); assert.ok(save.gems === 8000 && !save.hanabi.pend, '伺服器沒收到就不扣');
save.hanabi.pend = { id: 'c', kind: 'kiku' }; api.setHbRpc(async () => { throw new Error('Failed to fetch'); }); await api.hbPoll().catch(() => {}); assert.ok(save.hanabi.pend && save.gems === 8000, '還連不上就先記著');
// 送出前就在路上的舊回答，不能拿來判定「沒收到」
let back; api.setHbRpc(() => new Promise(r => { back = r; })); save.hanabi.pend = null; const old = api.hbPoll(); save.hanabi.pend = { id: 'd', kind: 'kiku' }; back(await now({})()); await old; assert.ok(save.hanabi.pend, '舊回答不清掉剛送的那一發');
save.gems = 5000; api.setHbRpc(now({ my: ['d'] })); await api.hbPoll(); assert.equal(save.gems, 0);
// 別人放的才看，看過的、自己的、十分鐘前的不看
const shot = (id, o) => ({ id, name: 'x', doll: 'pl01', kind: 'kiku', at: new Date().toISOString(), left: 5, mine: false, took: false, ...o });
save.hanabi = { seen: ['s'], pend: null }; api.setHbRpc(now({ shots: [shot('n'), shot('s'), shot('m', { mine: true }), shot('o', { at: new Date(Date.now() - 7e5).toISOString() })] })); await api.hbPoll(); assert.equal(api.hbNext().id, 'n');
console.log('花火檢查通過');
