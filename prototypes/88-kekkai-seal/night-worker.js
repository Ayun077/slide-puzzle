'use strict';
/** 夜巡、每日急件的背景出題：主畫面傳來要載的程式和一題的條件，算好整題傳回去。題目由種子決定，跟在主畫面算的一模一樣。 */
self.onmessage = (ev) => {
  const { scripts, key, run, route, daily } = ev.data;
  if (scripts) { importScripts(...scripts); return; }
  if (daily) { self.postMessage({ key, daily, level: self.KekkaiDaily.buildDailyLevel(null, daily).level }); return; }
  self.postMessage({ key, level: self.KekkaiNight.levelFor(run, route) });
};
