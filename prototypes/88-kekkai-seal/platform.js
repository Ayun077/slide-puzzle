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

  const api = {
    get env() {
      return detect();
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
})(typeof window !== 'undefined' ? window : globalThis);
