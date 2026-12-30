'use strict';
/** 夜巡背景出題：主畫面傳來要載的程式和一題的條件，算好整題傳回去。題目由種子決定，跟在主畫面算的一模一樣。 */
self.onmessage = (ev) => {
  const { scripts, key, run, route } = ev.data;
  if (scripts) { importScripts(...scripts); return; }
  self.postMessage({ key, level: self.KekkaiNight.levelFor(run, route) });
};
