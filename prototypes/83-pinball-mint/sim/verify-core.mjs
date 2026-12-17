// 排位賽後驗證的裁定邏輯：驗證伺服器（verifier/server.mjs）和自動測試共用。
// 輸入是 vs_verify_next 回傳的一筆對局（雙方上傳的紀錄、雙方回報、伺服器上的擁有物），
// 用跟手機同一份 game.js 重跑，回傳要寫進 vs_verify_done 的結果。
//
// 裁定規則：
//   * 紀錄格式壞掉、加入者的操作被房主插入或改過、房主自己的發射帶了只有加入者才會帶的力道、
//     延遲補償超過上限、雙方帶了伺服器上沒有的御守 → invalid（作廢），記下是誰。
//   * 房主套用加入者操作拖太久（超過 DELAY_LIMIT 步）→ invalid，但網路卡也可能造成，不記作弊。
//   * 重跑打不完 → incomplete（作廢）。
//   * 重跑勝負跟房主回報不同 → overturned：照重跑結算，記房主作弊。
//   * 模擬版本跟伺服器不同 → version：不重跑，退回雙方回報一致才計分。
import { replayVersus } from './headless.mjs';

export const MAX_STEPS = 120 * 60 * 15;      // 最長 15 分鐘
export const MAX_LOG = 20000;                // 一場最多幾筆操作
export const DELAY_LIMIT = 600;              // 加入者的操作最晚幾步內要被套用（5 秒）
export const HOLD_LIMIT = 30;                // 房主延遲補償最多 0.25 秒（跟 game.js 的 250ms 上限一致）
export const MISSING_LIMIT = 5;              // 加入者送出、房主沒收到的操作最多幾筆（網路掉包、打完後才送到）
const GUEST_TYPES = new Set(['chargeStart', 'chargeEnd', 'place', 'ready', 'next', 'rematch', 'pick', 'marble']);

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const key = a => `${a.type}|${JSON.stringify(a.data || {})}`;

function result(status, extra = {}) {
  return { status, winnerSide: null, cheaterSide: null, reason: '', detail: {}, ...extra };
}

// 紀錄裡的御守清單 → [[id…], [id…]]
function charmIds(charms) {
  if (!Array.isArray(charms)) return [[], []];
  return [0, 1].map(i => (Array.isArray(charms[i]) ? charms[i] : []).map(x => (typeof x === 'string' ? x : x && x.id)).filter(x => typeof x === 'string'));
}

// 檢查一方帶的御守與回饋零件是否都擁有（試玩模式不檢查）
function unownedItems(api, ids, owned) {
  const have = new Set(Array.isArray(owned) ? owned : []);
  return ids.filter(id => {
    const ch = api.VS_CHARMS[id];
    if (ch) return (ch.spend || 0) > 0 && !have.has(`charm:${id}`);
    if (api.GIFT_PART_BASE[id]) return !have.has(`gpart:${id}`);
    return false; // 不認得的 id 重跑時會被濾掉，不影響結果
  });
}

// job：vs_verify_next 回傳的一筆；load：回傳一份全新 game.js 無畫面介面的函式
export function verifyMatch(job, load) {
  const host = job && job.host;
  if (!isObj(host) || !Array.isArray(host.log) || typeof host.seed !== 'string' || !host.seed
      || !Number.isInteger(host.stage) || !Number.isInteger(host.end) || host.end < 0) {
    return result('invalid', { cheaterSide: 0, reason: 'bad host log' });
  }
  const api = load();
  if (host.v !== api.VS_SIM_VER) {
    return result('version', { reason: `sim version ${host.v} != ${api.VS_SIM_VER}` });
  }
  if (host.log.length > MAX_LOG || host.end > MAX_STEPS) return result('invalid', { cheaterSide: 0, reason: 'log too long' });

  // 1. 紀錄格式
  let prevS = 0;
  for (const a of host.log) {
    if (!isObj(a) || !Number.isInteger(a.s) || a.s < prevS || a.s > host.end || (a.o !== 0 && a.o !== 1)
        || typeof a.type !== 'string' || (a.data != null && !isObj(a.data))) {
      return result('invalid', { cheaterSide: 0, reason: 'malformed log entry' });
    }
    prevS = a.s;
    // 2. 房主自己的操作：只有加入者的放開會附力道；延遲補償不能超過上限
    if (a.o === 0 && a.type === 'chargeEnd' && a.data && 'pwr' in a.data) {
      return result('invalid', { cheaterSide: 0, reason: 'host chargeEnd with pwr' });
    }
    if (a.o === 0 && a.type === 'chargeHold' && !((a.data && a.data.steps | 0) <= HOLD_LIMIT)) {
      return result('invalid', { cheaterSide: 0, reason: 'host hold too long' });
    }
    if (a.o === 1 && !GUEST_TYPES.has(a.type)) {
      return result('invalid', { cheaterSide: 0, reason: `guest action type ${a.type}` });
    }
  }

  // 3. 加入者的操作：房主紀錄裡加入者那一方的操作，必須依序出現在加入者自己上傳的清單裡
  const guest = job.guest;
  let maxDelay = 0;
  let missing = 0;
  if (isObj(guest) && Array.isArray(guest.acts)) {
    const sent = guest.acts.filter(isObj);
    let j = 0;
    for (const a of host.log) {
      if (a.o !== 1) continue;
      const k = key(a);
      let found = -1;
      // 加入者送出的時間點（看到房主第幾步）一定不晚於房主套用的步數；比這更晚送的不可能是它
      for (let t = j; t < sent.length; t++) {
        const seen = Number.isInteger(sent[t].s) ? sent[t].s : null;
        if (seen != null && seen > a.s) break;
        if (key(sent[t]) === k) { found = t; break; }
      }
      if (found < 0) return result('invalid', { cheaterSide: 0, reason: 'host inserted guest action', detail: { at: a.s, type: a.type } });
      missing += found - j;
      const seen = Number.isInteger(sent[found].s) ? sent[found].s : null;
      if (seen != null) maxDelay = Math.max(maxDelay, a.s - seen);
      j = found + 1;
    }
    missing += sent.length - j;
    if (missing > MISSING_LIMIT) return result('invalid', { cheaterSide: 0, reason: 'host dropped guest actions', detail: { missing } });
    if (maxDelay > DELAY_LIMIT) return result('invalid', { reason: 'guest actions applied too late', detail: { maxDelay } });
  }

  // 4. 御守：加入者自己上傳的清單要跟房主紀錄裡的一致；正式上架後雙方都要在伺服器上擁有
  const ids = charmIds(host.charms);
  if (isObj(guest) && Array.isArray(guest.charms)) {
    const mine = charmIds([[], guest.charms])[1].filter(id => api.VS_CHARMS[id] || api.GIFT_PART_BASE[id]).sort().join(',');
    const inLog = ids[1].filter(id => api.VS_CHARMS[id] || api.GIFT_PART_BASE[id]).sort().join(',');
    if (mine !== inLog) return result('invalid', { cheaterSide: 0, reason: 'guest charms changed by host', detail: { mine, inLog } });
  }
  // 魂：研磨紀錄只在手機上，伺服器查不到是否真的擁有；只擋房主竄改加入者的魂，裝法合不合規由重跑時過濾
  if (isObj(guest) && isObj(guest.souls)) {
    const norm = s => JSON.stringify(Object.entries(api.vsSoulSanitize([s])[0]).map(([id, f]) => [id, f.slice().sort()]));
    const mine = norm(guest.souls), inLog = norm(Array.isArray(host.souls) ? host.souls[1] : {});
    if (mine !== inLog) return result('invalid', { cheaterSide: 0, reason: 'guest souls changed by host', detail: { mine, inLog } });
  }
  if (!job.test_mode) {
    const owned = Array.isArray(job.owned) ? job.owned : [[], []];
    for (const side of [0, 1]) {
      const bad = unownedItems(api, ids[side], owned[side]);
      if (bad.length) return result('invalid', { cheaterSide: side, reason: 'unowned charms', detail: { side, bad } });
    }
  }

  // 5. 重跑
  const t0 = Date.now();
  const r = replayVersus(api, { stageId: host.stage, seed: host.seed, log: host.log, endStep: host.end, charms: host.charms, souls: host.souls });
  const detail = { wins: r.wins, cash: r.cash.map(Math.round), step: r.step, ms: Date.now() - t0, maxDelay, missing };
  if (r.phase !== 'over' || r.winner == null) return result('incomplete', { reason: 'replay did not finish', detail });

  // 6. 跟雙方回報比對（回報是 uuid，換成 0 房主／1 加入者／-1 和局）
  const side = id => (id == null ? -1 : id === job.host_id ? 0 : id === job.guest_id ? 1 : -2);
  const hostClaim = job.host_reported ? side(job.host_claim) : null;
  detail.hostClaim = hostClaim;
  detail.guestClaim = job.guest_claim !== undefined && job.guest_claim !== null ? side(job.guest_claim) : null;
  if (hostClaim != null && hostClaim !== r.winner) {
    return result('overturned', { winnerSide: r.winner, cheaterSide: 0, reason: 'host reported wrong winner', detail });
  }
  return result('ok', { winnerSide: r.winner, detail });
}

// ---- 替身對局（藍方是電腦照別人的出場名片打，算排位）----
// job：vs_shadow_verify_next 回傳的一筆 { match_id, level, card, payload, owned, test_mode }
//   level、card 是伺服器發局時存下的，手機改不了；payload 是手機交的紀錄 { v, seed, stage, charms, souls, log, end, claim }
//   seed 也要跟伺服器發的一樣（job.seed）。
// 電腦那一方的操作不看紀錄、重跑時自己重新思考，所以手機只能交自己的操作。
export const SHADOW_LEVELS = new Set(['novice', 'skilled', 'master', 'shihan']);
export function verifyShadow(job, load) {
  const p = job && job.payload;
  if (!isObj(p) || !Array.isArray(p.log) || typeof p.seed !== 'string' || !p.seed
      || !Number.isInteger(p.stage) || !Number.isInteger(p.end) || p.end < 0) {
    return result('invalid', { cheaterSide: 0, reason: 'bad log' });
  }
  if (job.seed != null && job.seed !== p.seed) return result('invalid', { cheaterSide: 0, reason: 'seed changed' });
  if (!SHADOW_LEVELS.has(job.level)) return result('invalid', { reason: 'bad level' });
  const api = load();
  if (p.v !== api.VS_SIM_VER) return result('version', { reason: `sim version ${p.v} != ${api.VS_SIM_VER}` });
  if (p.log.length > MAX_LOG || p.end > MAX_STEPS) return result('invalid', { cheaterSide: 0, reason: 'log too long' });
  const st = api.STAGES.find(s => s.id === p.stage);
  if (!st || st.boss || st.id === 0) return result('invalid', { cheaterSide: 0, reason: 'bad stage' });
  let prevS = 0;
  for (const a of p.log) {
    if (!isObj(a) || !Number.isInteger(a.s) || a.s < prevS || a.s > p.end || (a.o !== 0 && a.o !== 1)
        || typeof a.type !== 'string' || (a.data != null && !isObj(a.data))) {
      return result('invalid', { cheaterSide: 0, reason: 'malformed log entry' });
    }
    prevS = a.s;
    // 單機沒有延遲補償，也沒有「加入者附力道」：出現就是改過的紀錄
    if (a.o === 0 && (a.type === 'chargeHold' || (a.type === 'chargeEnd' && a.data && 'pwr' in a.data))) {
      return result('invalid', { cheaterSide: 0, reason: 'net-only action' });
    }
  }
  const card = isObj(job.card) ? job.card : {};
  const mine = charmIds([Array.isArray(p.charms) ? p.charms : [], []])[0];
  if (!job.test_mode) {
    const bad = unownedItems(api, mine, job.owned);
    if (bad.length) return result('invalid', { cheaterSide: 0, reason: 'unowned charms', detail: { bad } });
  }
  const t0 = Date.now();
  const r = replayVersus(api, {
    stageId: p.stage, seed: p.seed, log: p.log, endStep: p.end, bot: job.level,
    charms: [mine, Array.isArray(card.charms) ? card.charms : []],
    souls: [isObj(p.souls) ? p.souls : {}, isObj(card.souls) ? card.souls : {}],
    shadow: { name: '', cos: card.cos || null, mar: card.mar }
  });
  const detail = { wins: r.wins, cash: r.cash.map(Math.round), step: r.step, ms: Date.now() - t0, claim: p.claim };
  if (r.phase !== 'over' || r.winner == null) return result('incomplete', { reason: 'replay did not finish', detail });
  if (p.claim !== r.winner) return result('overturned', { winnerSide: r.winner, cheaterSide: 0, reason: 'reported wrong winner', detail });
  return result('ok', { winnerSide: r.winner, detail });
}
