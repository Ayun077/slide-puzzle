/**
 * 存檔保護。四款網頁遊戲各放一份、內容必須一模一樣（昭和的 sim/save-guard.test.mjs 會比對）。
 * 要放在 report.js 後面、遊戲程式前面：<script src="./save-guard.js?v=1" data-game="showa"></script>
 * - 每次開遊戲、離開畫面時，把好的存檔多留一份（bak:）；存檔壞掉就換回備份，壞的那份留在 bad:。
 * - 只有某一欄型別不對：那一欄拿備份的，沒有備份就拿掉，讓遊戲自己補預設值，其他進度不動。
 * - 玩家自己清除進度（removeItem）時備份一起刪，不會又被救回來。
 * - 存不進去、瀏覽器禁止存檔時講一句；禁止存檔時改存在記憶體，遊戲照樣能玩。
 * 新增重要的存檔鍵或欄位時，要加進下面的 GAMES。
 */
(function (root) {
  'use strict';
  const A = 'array', O = 'object', N = 'number';
  // 鍵: 整份的型別，或 { 欄位: 型別 }；型別寫成 [型別, 值] 表示沒有備份時用這個值
  const GAMES = {
    showa: {
      pinball_mint_showa_v6: {
        gems: [N, 80], clearedStages: A, bestScores: O, upgrades: O, stats: O, settings: O,
        unlockedMarbles: A, marbleLv: O, marbleSouls: O, marbleUses: O, soulSeen: A, mainCharms: A,
        unlockedThemes: A, unlockedRecords: A, vsCos: O, seenUnlockedChapters: A, discoveredRelics: A, artifacts: A,
        claimedAch: A, dailyBest: O, dailyStats: O, claimedDailyQuests: A, storySeen: O, tours: A
      }
    },
    shimenawa: {
      kekkai_seal_cleared_v2: A, kekkai_seal_story_seen_v1: A, kekkai_seal_tips_v1: A,
      kekkai_seal_meta_v1: {
        magatama: N, shrine: O, items: O, cat: O, daily: O, endless: O, adDaily: O, look: O, perks: O, omikuji: O,
        flawless: A, sealedYokai: A, flawlessYokai: A, chapterClaims: A, gaiden: A, clients: A, paidTokens: A
      }
    },
    monster: {
      'monsterDesk.office': { xp: N, cash: N, runs: N, who: O, done: A, cases: O, used: O, owned: A, on: O, term: O },
      'monsterDesk.endings': A, 'monsterDesk.identities': A, 'monsterDesk.seenCounts': O
    },
    darwin: {
      darwin_almanac_v1_unlocked: A, darwin_almanac_v1_nine: O, darwin_almanac_v1_upright: A, darwin_almanac_v1_guess: O,
      darwin_almanac_v1_daily_extra: O, darwin_almanac_v1_sealed: { ids: [A, []], run: [N, 0] }, darwin_almanac_v1_run_days: O
    }
  };
  const TEXT = {
    full: { 'zh-Hant': '空間不足，進度沒存到', 'zh-Hans': '空间不足，进度没存到', ja: '空き容量が足りず、セーブできませんでした', ko: '저장 공간이 부족해서 저장하지 못했어요', en: 'Storage is full. Progress was not saved.' },
    blocked: { 'zh-Hant': '瀏覽器禁止存檔，關掉後進度會消失', 'zh-Hans': '浏览器禁止存档，关掉后进度会消失', ja: 'ブラウザがセーブを禁止しています。閉じると進行は消えます', ko: '브라우저가 저장을 막고 있어요. 닫으면 진행이 사라져요', en: 'Your browser blocks saving. Progress is lost when you close this.' },
    restored: { 'zh-Hant': '存檔壞了，已換回上次的備份', 'zh-Hans': '存档坏了，已换回上次的备份', ja: 'セーブが壊れていたため、前回の控えに戻しました', ko: '저장이 망가져서 지난번 백업으로 되돌렸어요', en: 'Your save was damaged. Restored the last backup.' }
  };
  const doc = root.document, keys = GAMES[doc.currentScript.dataset.game];
  const said = {};

  function lang() {
    const l = String(doc.documentElement.lang || root.navigator.language || '').toLowerCase();
    if (/^zh/.test(l)) return /cn|sg|hans/.test(l) ? 'zh-Hans' : 'zh-Hant';
    return /^ja/.test(l) ? 'ja' : /^ko/.test(l) ? 'ko' : 'en';
  }
  function say(what) {
    if (said[what]) return;
    said[what] = true;
    const show = () => {
      const d = doc.createElement('div');
      d.setAttribute('role', 'status');
      d.textContent = TEXT[what][lang()];
      d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483000;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:#2b2118;color:#f6ecd8;font:15px/1.5 system-ui,sans-serif;text-align:center';
      const close = () => d.remove();
      d.addEventListener('click', close);
      doc.body.appendChild(d);
      // 開場常忙著畫圖：真的畫到螢幕上之後才開始算時間，不然還沒看到就收掉了
      root.requestAnimationFrame(() => root.requestAnimationFrame(() => setTimeout(close, 6000)));
    };
    // 等遊戲把語言設好再顯示
    if (doc.readyState === 'complete') show(); else root.addEventListener('load', () => setTimeout(show, 300));
  }

  // ---------- 瀏覽器禁止存檔：改存在記憶體 ----------
  let ls = null;
  try { ls = root.localStorage; ls.getItem('x'); } catch (_) { ls = null; }
  if (!ls) {
    const m = new Map();
    const mem = {
      getItem: k => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => { m.set(String(k), String(v)); },
      removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; }
    };
    try { Object.defineProperty(root, 'localStorage', { value: mem, configurable: true }); } catch (_) {}
    say('blocked');
    return;
  }

  const proto = Object.getPrototypeOf(ls), rawSet = proto.setItem, rawRemove = proto.removeItem;
  const put = (k, v) => { try { rawSet.call(ls, k, v); return true; } catch (_) { return false; } };
  const drop = k => { try { rawRemove.call(ls, k); } catch (_) {} };
  const type = v => (Array.isArray(v) ? A : v === null ? 'null' : typeof v);
  const parse = s => { try { return s == null ? undefined : JSON.parse(s); } catch (_) { return undefined; } };
  const rootType = rule => (typeof rule === 'string' ? rule : O);
  const badFields = (v, rule) => (typeof rule === 'string' ? [] : Object.keys(rule).filter(f => f in v && type(v[f]) !== [].concat(rule[f])[0]));
  const good = (v, rule) => type(v) === rootType(rule) && !badFields(v, rule).length;

  // ---------- 開遊戲時檢查 ----------
  function check(key, rule) {
    const raw = ls.getItem(key);
    if (raw === null) return;
    const v = parse(raw);
    if (good(v, rule)) { backup(key, rule); return; }
    put('bad:' + key, raw);
    const bak = parse(ls.getItem('bak:' + key)), bakOk = good(bak, rule);
    if (type(v) !== rootType(rule)) {
      if (bakOk) { put(key, JSON.stringify(bak)); say('restored'); } else drop(key);
      return;
    }
    badFields(v, rule).forEach(f => {
      const r = rule[f];
      if (bakOk && f in bak) v[f] = bak[f];
      else if (Array.isArray(r)) v[f] = r[1];
      else delete v[f];
    });
    delete v._sig; // 昭和的存檔簽章：我們自己改的，不能被當成竄改
    put(key, JSON.stringify(v));
  }
  function backup(key, rule) {
    const raw = ls.getItem(key);
    if (raw !== null && raw !== ls.getItem('bak:' + key) && good(parse(raw), rule)) put('bak:' + key, raw);
  }
  const each = f => Object.keys(keys).forEach(k => { try { f(k, keys[k]); } catch (_) {} });
  each(check);
  root.addEventListener('pagehide', () => each(backup));
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) each(backup); });

  // ---------- 之後每次存檔 ----------
  proto.setItem = function (k, v) {
    try { return rawSet.call(this, k, v); } catch (e) {
      if (this !== ls || !(k in keys)) throw e;
      Object.keys(keys).forEach(x => { drop('bad:' + x); drop('bak:' + x); }); // 備份先讓位給現在的進度
      if (put(k, v)) return undefined;
      say('full');
      throw e;
    }
  };
  proto.removeItem = function (k) {
    if (this === ls && k in keys) { drop('bak:' + k); drop('bad:' + k); }
    return rawRemove.call(this, k);
  };
})(window);
