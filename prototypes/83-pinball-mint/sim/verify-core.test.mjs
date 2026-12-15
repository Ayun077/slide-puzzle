// 賽後驗證裁定測試：node sim/verify-core.test.mjs
// 用假玩家打一場，組成伺服器會拿到的資料，再逐一竄改，看裁定對不對。不連網、不需要資料庫。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadShowaHeadless, replayVersus } from './headless.mjs';
import { playScripted, driverRng } from './vs-driver.mjs';
import { verifyMatch, DELAY_LIMIT } from './verify-core.mjs';
import { runOnce } from '../verifier/server.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const GAME = readFileSync(join(here, '..', 'game.js'), 'utf8');
const HTML = readFileSync(join(here, '..', 'index.html'), 'utf8');
const load = () => loadShowaHeadless(GAME, HTML, { save: { tutorialDone: true } });
const H = 'aaaaaaaa-0000-4000-8000-000000000001';
const G = 'bbbbbbbb-0000-4000-8000-000000000002';

let fail = 0;
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'OK ' : 'NG '} ${msg}`); };
const clone = x => JSON.parse(JSON.stringify(x));

// 打一場、組出誠實的資料（雙方每顆珠都裝了魂）
const SOULS = [{ brass: ['koban'], glass: ['koban'], iron: ['koban'], taichi: ['koban'], koban: ['sakura', 'iron'], amber: ['sakura', 'koban'], jade: ['taichi', 'koban'], sakura: ['lucky7', 'jade'], lucky7: ['jade', 'iron', 'koban'], shogun: ['sakura', 'jade', 'koban'] },
  { brass: ['taichi'], glass: ['taichi'], iron: ['taichi'], taichi: ['jade'], koban: ['taichi', 'jade'], amber: ['jade', 'glass'], jade: ['iron', 'glass'], sakura: ['iron', 'taichi'], lucky7: ['taichi', 'amber', 'glass'], shogun: ['lucky7', 'glass', 'amber'] }];
const live = playScripted(load(), 7, 'verify-1', { guestHold: false, souls: SOULS });
const SIM_VER = load().VS_SIM_VER;
const winnerId = s => (s === 0 ? H : s === 1 ? G : null);
const r = driverRng('guest-seen');
const honest = {
  match_id: 'room-test-1',
  host_id: H,
  guest_id: G,
  host: { v: SIM_VER, seed: 'verify-1', stage: 7, charms: [[], []], souls: SOULS, log: live.log, end: live.result.step, claim: live.result.winner },
  // 加入者看到的步數比房主套用時早一點（網路延遲）
  guest: { v: SIM_VER, charms: [], souls: SOULS[1], acts: live.log.filter(a => a.o === 1).map(a => ({ s: Math.max(0, a.s - Math.floor(r() * 40)), type: a.type, data: clone(a.data || {}) })) },
  host_reported: true,
  host_claim: winnerId(live.result.winner),
  guest_claim: winnerId(live.result.winner),
  test_mode: false,
  owned: [[], []]
};
check(live.result.phase === 'over' && honest.guest.acts.length > 5, `假玩家打完一場（${live.log.length} 筆操作，其中加入者 ${honest.guest.acts.length} 筆）`);

let v = verifyMatch(clone(honest), load);
check(v.status === 'ok' && v.winnerSide === live.result.winner && v.cheaterSide == null, `誠實對局 → ok，勝方 ${v.winnerSide}（重跑 ${v.detail.ms} ms）`);

// 房主謊報勝負
{
  const j = clone(honest);
  const lie = live.result.winner === 0 ? 1 : 0;
  j.host_claim = winnerId(lie);
  v = verifyMatch(j, load);
  check(v.status === 'overturned' && v.winnerSide === live.result.winner && v.cheaterSide === 0, '房主謊報勝負 → 推翻，照重跑結算並記房主作弊');
}
// 房主插入加入者沒送過的操作
{
  const j = clone(honest);
  const i = j.host.log.findIndex(a => a.o === 1 && a.type === 'chargeEnd');
  j.host.log.splice(i, 0, { s: j.host.log[i].s, o: 1, type: 'ready', data: {} });
  v = verifyMatch(j, load);
  check(v.status === "invalid" && v.cheaterSide === 0 && /inserted/.test(v.reason), `房主插入加入者的操作 → 作廢、記房主（${v.status} ${v.reason}）`);
}
// 房主竄改加入者的力道
{
  const j = clone(honest);
  const a = j.host.log.find(x => x.o === 1 && x.type === 'chargeEnd');
  a.data = { pwr: 0.123 };
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide === 0, '房主改了加入者的發射力道 → 作廢、記房主');
}
// 操作在加入者送出之前就被套用
{
  const j = clone(honest);
  const k = j.guest.acts.findIndex(x => x.type === 'chargeEnd');
  j.guest.acts[k].s += 500;
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide === 0, '加入者的操作比送出時間還早套用 → 作廢、記房主');
}
// 套用拖太久：作廢但不記作弊（可能是網路）
{
  const j = clone(honest);
  const k = j.guest.acts.findIndex(x => x.type === 'chargeEnd' && x.s > DELAY_LIMIT + 50);
  j.guest.acts[k].s -= DELAY_LIMIT + 50;
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide == null && /late/.test(v.reason), '加入者的操作拖了 5 秒以上才套用 → 作廢，不記作弊');
}
// 房主吞掉加入者的操作：少量容許（掉包、打完才到），大量作廢
{
  const j = clone(honest);
  j.guest.acts.push({ s: j.host.end, type: 'next', data: {} }, { s: j.host.end, type: 'rematch', data: {} });
  v = verifyMatch(j, load);
  check(v.status === 'ok', '加入者有 2 個操作房主沒收到（打完才送到）→ 照樣 ok');
  const j2 = clone(honest);
  for (let n = 0; n < 6; n++) j2.guest.acts.splice(3, 0, { s: j2.guest.acts[3].s, type: 'chargeStart', data: {} });
  v = verifyMatch(j2, load);
  check(v.status === 'invalid' && /dropped/.test(v.reason), '加入者有 6 個操作被房主吞掉 → 作廢');
}
// 房主自己的放開帶力道（只有加入者會帶）、延遲補償超過上限
{
  const j = clone(honest);
  j.host.log.find(x => x.o === 0 && x.type === 'chargeEnd').data = { pwr: 0.6 };
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide === 0, '房主自己的發射指定力道 → 作廢、記房主');
  const j2 = clone(honest);
  const a = j2.host.log.find(x => x.o === 0 && x.type === 'chargeEnd');
  a.type = 'chargeHold'; a.data = { steps: 90 };
  v = verifyMatch(j2, load);
  check(v.status === 'invalid' && /hold/.test(v.reason), '房主延遲補償超過 0.25 秒 → 作廢');
}
// 御守
{
  const j = clone(honest);
  j.host.charms = [[{ id: 'toll' }], []];
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide === 0 && /unowned/.test(v.reason), '房主帶了伺服器上沒有的收租印 → 作廢、記房主');
  j.owned = [['charm:toll'], []];
  v = verifyMatch(j, load);
  check(v.status !== 'invalid', `房主有買收租印 → 通過檢查（${v.status}）`);
  const j2 = clone(honest);
  j2.host.charms = [[], [{ id: 'senryo' }]];
  j2.guest.charms = ['senryo'];
  v = verifyMatch(j2, load);
  check(v.status === 'invalid' && v.cheaterSide === 1, '加入者帶了沒有的回饋零件 → 作廢、記加入者');
  j2.test_mode = true;
  v = verifyMatch(j2, load);
  check(v.status !== 'invalid', '試玩模式不檢查擁有權');
  const j3 = clone(honest);
  j3.guest.charms = ['wide'];
  v = verifyMatch(j3, load);
  check(v.status === 'invalid' && v.cheaterSide === 0 && /changed/.test(v.reason), '房主拿掉加入者帶的寬口拉桿 → 作廢、記房主');
}
// 魂
{
  const j = clone(honest);
  j.host.souls[1].shogun = ['lucky7'];
  v = verifyMatch(j, load);
  check(v.status === 'invalid' && v.cheaterSide === 0 && /souls/.test(v.reason), '房主改掉加入者的魂 → 作廢、記房主');
  const j2 = clone(honest);
  Object.values(j2.guest.souls).forEach(f => f.reverse());
  check(verifyMatch(j2, load).status === 'ok', '魂的排列順序不同不算竄改');
  const rr = s => JSON.stringify(replayVersus(load(), { stageId: 7, seed: 'verify-1', log: live.log, endStep: live.result.step, souls: s }).cash);
  check(rr(SOULS) === JSON.stringify(live.result.cash) && rr(null) !== rr(SOULS), '魂真的算進對戰，重跑營收一致');
}
// 版本不同、紀錄沒打完、格式壞掉
{
  const j = clone(honest);
  j.host.v = SIM_VER + 1;
  v = verifyMatch(j, load);
  check(v.status === 'version', '模擬版本不同 → 不重跑，退回雙方回報');
  const j2 = clone(honest);
  j2.host.end = Math.floor(j2.host.end / 2);
  j2.host.log = j2.host.log.filter(a => a.s <= j2.host.end);
  j2.guest.acts = j2.guest.acts.slice(0, j2.host.log.filter(a => a.o === 1).length);
  v = verifyMatch(j2, load);
  check(v.status === 'incomplete', '紀錄只到一半 → 打不完，作廢');
  const j3 = clone(honest);
  delete j3.host.seed;
  v = verifyMatch(j3, load);
  check(v.status === 'invalid' && v.cheaterSide === 0, '紀錄缺種子 → 作廢、記房主');
  const j4 = clone(honest);
  j4.host.log[5].s = j4.host.log[4].s - 1;
  v = verifyMatch(j4, load);
  check(v.status === 'invalid', '紀錄步數倒退 → 作廢');
}
// 加入者沒交紀錄（打完就離線）：照樣能裁定
{
  const j = clone(honest);
  j.guest = null; j.guest_claim = null;
  v = verifyMatch(j, load);
  check(v.status === 'ok' && v.winnerSide === live.result.winner, '加入者沒交紀錄 → 只靠房主紀錄重跑，ok');
}

// 驗證伺服器跑一輪：領工作 → 重跑 → 寫回
{
  const calls = [];
  const rpc = async (fn, body) => {
    calls.push({ fn, body });
    if (fn === 'vs_verify_next') return [clone(honest), { ...clone(honest), match_id: 'room-test-2', host: { ...clone(honest.host), v: -1 } }];
    return { ok: true };
  };
  const done = await runOnce({ rpc, load });
  const w = calls.filter(c => c.fn === 'vs_verify_done');
  check(done.length === 2 && w.length === 2
    && w[0].body.p_match === 'room-test-1' && w[0].body.p_status === 'ok' && w[0].body.p_winner_side === live.result.winner
    && w[1].body.p_status === 'version', '驗證伺服器一輪：兩場都寫回（ok、版本不同）');
  const rpcBad = async fn => (fn === 'vs_verify_next' ? [{ match_id: 'x', host: { v: SIM_VER, seed: 's', stage: 999999, charms: [], log: [], end: 10 } }] : { ok: true });
  const d2 = await runOnce({ rpc: rpcBad, load });
  check(d2.length === 1 && ['error', 'incomplete', 'invalid'].includes(d2[0].status), `重跑出錯不會讓伺服器當掉（${d2[0].status}）`);
}

console.log(fail ? `失敗 ${fail}` : '全部通過');
process.exit(fail ? 1 : 0);
