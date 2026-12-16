/**
 * 平台商業化適配層：CrazyGames Web／Google Play Android（WebView 的 AndroidBridge）／網頁試玩。
 * 遊戲只呼叫 KekkaiPlatform.showRewardedAd(reason)，拿到 Promise<boolean>（true＝看完、發獎勵）。
 * 網頁試玩沒有廣告 SDK，會跳一個標明「模擬」的過場，方便測完整流程；上架時自動換成真廣告。
 */
(function (root) {
  'use strict';

  function detect() {
    if (root.CrazyGames && root.CrazyGames.SDK) return 'crazygames';
    if (root.AndroidBridge && typeof root.AndroidBridge.showRewardedAd === 'function') return 'android';
    // 上架的 App 外殼還沒接 AdMob 與 Google Play 付款（2026-12-09 首版）：
    // 不能跑網頁試玩的「模擬購買／模擬廣告」，改成不賣東西、原本要看廣告的獎勵直接給。
    if (root.Capacitor && typeof root.Capacitor.isNativePlatform === 'function' && root.Capacitor.isNativePlatform()) return 'app-lite';
    return 'web';
  }

  let pendingAndroid = null;
  // Android 端看完廣告後呼叫 window.__kekkaiAdReward(true/false)
  root.__kekkaiAdReward = (ok) => {
    const cb = pendingAndroid;
    pendingAndroid = null;
    if (cb) cb(!!ok);
  };

  function simulate(reason) {
    return new Promise((resolve) => {
      const doc = root.document;
      const wrap = doc.createElement('div');
      wrap.className = 'ad-sim-overlay';
      wrap.innerHTML = `
        <div class="ad-sim-card">
          <div class="ad-sim-kicker">贊助時間</div>
          <div class="ad-sim-title">廣告播放中……</div>
          <div class="ad-sim-note">網頁試玩版的模擬廣告；上架後會換成真正的廣告。</div>
          <div class="ad-sim-bar"><span></span></div>
        </div>`;
      wrap.dataset.reason = reason || '';
      doc.body.appendChild(wrap);
      setTimeout(() => {
        wrap.remove();
        resolve(true);
      }, 1200);
    });
  }

  // ---------- 內購（一次性買斷 remove_ads、消耗型 magatama_*） ----------
  // Android 外殼要提供：
  //   AndroidBridge.purchase(sku)        → 結束後呼叫 window.__kekkaiPurchaseResult(sku, true/false)
  //   AndroidBridge.queryPurchases()     → 查到後呼叫 window.__kekkaiOwned(['remove_ads', ...])；查不到（離線等）就不要呼叫
  //   AndroidBridge.getPrice(sku)        → 同步回傳當地價格字串（例如 "NT$150"），還沒查到回傳 ""
  //   magatama_* 是消耗型：原生端收到款就呼叫 window.__kekkaiGrant(sku, token)，遊戲把勾玉寫進存檔後
  //   才呼叫 AndroidBridge.finishPurchase(token, dup) 讓原生端 consume。中途被關掉的話，
  //   下次 queryPurchases() 會用同一個 token 再送一次，遊戲靠 token 去重，不漏發也不重複發。
  let pendingPurchase = null;
  root.__kekkaiPurchaseResult = (sku, ok) => {
    const p = pendingPurchase;
    if (!p || p.sku !== sku) return;
    pendingPurchase = null;
    p.resolve(!!ok);
  };
  let grantHandler = null;
  root.__kekkaiGrant = (sku, token) => {
    let r = false; // 'new'＝這次入帳、'dup'＝之前入帳過、false＝沒入帳（不確認，下次再送）
    try { if (grantHandler && token) r = grantHandler(String(sku), String(token)); } catch (e) { r = false; }
    if (r === 'new' || r === 'dup') {
      try { root.AndroidBridge.finishPurchase(String(token), r === 'dup'); } catch (e) {}
    }
    root.__kekkaiPurchaseResult(String(sku), r === 'new');
  };
  let pendingOwned = null;
  root.__kekkaiOwned = (list) => {
    const cb = pendingOwned;
    pendingOwned = null;
    if (!cb) return;
    let arr = list;
    if (typeof arr === 'string') {
      try { arr = JSON.parse(arr); } catch (e) { arr = null; }
    }
    cb(Array.isArray(arr) ? arr.map(String) : null);
  };

  function androidCanBuy() {
    return detect() === 'android' && typeof root.AndroidBridge.purchase === 'function';
  }

  function simulatePurchase(label, price) {
    return new Promise((resolve) => {
      const doc = root.document;
      const wrap = doc.createElement('div');
      wrap.className = 'ad-sim-overlay';
      wrap.innerHTML = `
        <div class="ad-sim-card">
          <div class="ad-sim-kicker">模擬購買</div>
          <div class="ad-sim-title"></div>
          <div class="ad-sim-price" data-no-i18n></div>
          <div class="ad-sim-note">網頁試玩版不會真的扣款；上架後會換成 Google Play 的付款畫面。</div>
          <div class="ad-sim-actions">
            <button type="button" class="ad-sim-btn" data-act="cancel">取消</button>
            <button type="button" class="ad-sim-btn primary" data-act="ok">確認購買</button>
          </div>
        </div>`;
      wrap.querySelector('.ad-sim-title').textContent = label;
      wrap.querySelector('.ad-sim-price').textContent = price || '';
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest('.ad-sim-btn');
        if (!b) return;
        wrap.remove();
        resolve(b.dataset.act === 'ok');
      });
      doc.body.appendChild(wrap);
    });
  }

  const api = {
    get env() {
      return detect();
    },

    /** 這個平台能不能賣東西（CrazyGames 版不賣） */
    get canPurchase() {
      const env = detect();
      return env === 'web' || androidCanBuy();
    },

    /** 商店回報的當地價格；查不到回傳空字串，由遊戲顯示預設價 */
    priceOf(sku) {
      try {
        if (androidCanBuy() && typeof root.AndroidBridge.getPrice === 'function') {
          return String(root.AndroidBridge.getPrice(String(sku)) || '');
        }
      } catch (e) {}
      return '';
    },

    /** 消耗型商品入帳：handler(sku, token) 要把東西寫進存檔，回傳 'new'／'dup'／false */
    onGrant(handler) {
      grantHandler = handler;
    },

    /** 買一項商品（買斷或消耗型）：resolve(true) 才算買到 */
    purchase(sku, label, price) {
      if (androidCanBuy()) {
        if (pendingPurchase) return Promise.resolve(false);
        return new Promise((resolve) => {
          pendingPurchase = { sku: String(sku), resolve };
          try {
            root.AndroidBridge.purchase(String(sku));
          } catch (e) {
            root.__kekkaiPurchaseResult(String(sku), false);
          }
        });
      }
      if (detect() === 'web') return simulatePurchase(label || String(sku), price);
      return Promise.resolve(false);
    },

    /** 向商店查已購清單（恢復購買、退款同步）。查不到回傳 null，呼叫端不要改動已購狀態 */
    queryOwned() {
      if (!androidCanBuy() || typeof root.AndroidBridge.queryPurchases !== 'function') return Promise.resolve(null);
      return new Promise((resolve) => {
        let done = false;
        const finish = (v) => { if (!done) { done = true; resolve(v); } };
        pendingOwned = finish;
        setTimeout(() => { if (pendingOwned === finish) pendingOwned = null; finish(null); }, 8000);
        try {
          root.AndroidBridge.queryPurchases();
        } catch (e) {
          pendingOwned = null;
          finish(null);
        }
      });
    },

    /** 激勵廣告：resolve(true) 才發獎勵 */
    showRewardedAd(reason) {
      const env = detect();
      if (env === 'crazygames') {
        return new Promise((resolve) => {
          try {
            root.CrazyGames.SDK.ad.requestAd('rewarded', {
              adFinished: () => resolve(true),
              adError: () => resolve(false)
            });
          } catch (e) {
            resolve(false);
          }
        });
      }
      if (env === 'android') {
        return new Promise((resolve) => {
          pendingAndroid = resolve;
          try {
            root.AndroidBridge.showRewardedAd(String(reason || ''));
          } catch (e) {
            root.__kekkaiAdReward(false);
          }
        });
      }
      if (env === 'app-lite') return Promise.resolve(true); // 首版 App 沒有廣告：直接給獎勵
      return simulate(reason);
    },

    gameplayStart() {
      try { if (detect() === 'crazygames') root.CrazyGames.SDK.game.gameplayStart(); } catch (e) {}
    },
    gameplayStop() {
      try { if (detect() === 'crazygames') root.CrazyGames.SDK.game.gameplayStop(); } catch (e) {}
    },
    happytime() {
      try { if (detect() === 'crazygames') root.CrazyGames.SDK.game.happytime(); } catch (e) {}
    }
  };

  root.KekkaiPlatform = api;

  // ---------- 廣告同意（歐盟／英國等地區，Google UMP；2026-12-10） ----------
  // Android 外殼在啟動時跳同意視窗；這裡只在 Google 說「需要提供重新選擇入口」時，於設定選單顯示「廣告同意」那一列。
  // AndroidBridge.privacyOptionsRequired() → 同步回傳 true/false；AndroidBridge.showPrivacyOptions() → 開 Google 的選項表單
  function refreshAdPrivacyRow() {
    const row = root.document && root.document.getElementById('homeAdPrivacyRow');
    if (!row) return;
    let need = false;
    try {
      need = detect() === 'android' && typeof root.AndroidBridge.privacyOptionsRequired === 'function'
        && String(root.AndroidBridge.privacyOptionsRequired()) === 'true';
    } catch (e) { need = false; }
    row.classList.toggle('hidden', !need);
  }
  if (root.document) {
    root.document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#homeGearBtn')) refreshAdPrivacyRow();
      if (t.closest('#homeAdPrivacyBtn')) {
        try { root.AndroidBridge.showPrivacyOptions(); } catch (err) {}
      }
    }, true);
  }
})(typeof window !== 'undefined' ? window : globalThis);
