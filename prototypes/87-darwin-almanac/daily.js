// 每日一牌：同一天所有人都是同一張、同一面，只能猜一次；兩步都當下存檔，重新整理也不能重猜
// 試玩中：網址帶 ?daily=1 才看得到日曆，?daily=2026-12-25 可以換成那一天。要開放時把 DAILY_TRIAL 改成 false
const DAILY_TRIAL = true;
const DAILY_START = "2026-12-23"; // 從這天開始翻第一輪；正式開放時改成開放日
const DAILY_STORAGE_KEY = "darwin_almanac_v1_daily";

const Daily = (function () {
  const param = new URLSearchParams(location.search).get("daily");
  const btn = document.getElementById("dailyBtn");
  const shareBtn = document.getElementById("dailyShareBtn");
  const DAY = 86400000;

  let records = {}; // { "2026-12-23": { caseId, face, path } }
  try {
    records = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY) || "{}") || {};
  } catch {
    // 忽略讀取失敗
  }
  function save() {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // 忽略寫入失敗
    }
  }

  function today() {
    if (/^\d{4}-\d\d-\d\d$/.test(param || "")) return param;
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  }
  const dayNumber = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / DAY);
  const dateOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);

  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 整副牌洗一次、每天翻一張，翻完再洗；牌數有變動時順序會跟著變
  function cardFor(date) {
    const ids = TAROT_DECK.map((c) => c.caseId).filter(hasFaces);
    const n = dayNumber(date) - dayNumber(DAILY_START);
    const round = Math.floor(n / ids.length);
    const next = seeded(round * 7919 + 87);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return { caseId: ids[n - round * ids.length], face: seeded(n * 31 + 7)() < 0.5 ? "upright" : "reversed" };
  }

  const isDone = (r) => Boolean(r && r.path.length === 2);
  const available = () => (!DAILY_TRIAL || Boolean(param)) && I18N.getLang() === "zh";

  function streak(date) {
    let n = dayNumber(date), count = 0;
    while (isDone(records[dateOf(n)])) {
      count += 1;
      n -= 1;
    }
    return count;
  }

  function enter() {
    const date = today();
    const kept = records[date];
    const pick = kept && hasFaces(kept.caseId) ? kept : { ...cardFor(date), path: [] };
    state.daily = { date, ...pick };
    state.drawnCaseIds = [pick.caseId];
    state.drawFaces = { [pick.caseId]: pick.face };
    state.selectedDrawCaseId = pick.path.length ? pick.caseId : null;
    renderHome(false);
    playDeal();
  }

  function leave() {
    state.daily = null;
    paint();
  }

  // 日曆、單張牌的排法、進場按鈕的字
  function paint() {
    const on = Boolean(state.daily);
    document.body.classList.toggle("is-daily", on);
    btn.classList.toggle("hidden", !available());
    const date = on ? state.daily.date : today();
    btn.querySelector("b").textContent = Number(date.slice(8));
    btn.classList.toggle("is-done", isDone(records[date]));
    dom.enterDrawnCaseBtn.textContent = !on ? I18N.t("enterDrawnCaseBtn") : isDone(state.daily) ? "看今天的成績" : state.daily.path.length ? "接著猜第二步" : "進場，只能猜一次";
    if (on) dom.drawPrompt.textContent = "今天大家都是這一張";
    if (on && isDone(state.daily)) {
      dom.prophecyMeta.textContent = `連續 ${streak(date)} 天，明天換一張`;
      dom.prophecyBadges.innerHTML = "";
    }
  }

  // 猜到一半或猜完了：接著原本的進度。回傳 true 表示已經直接去結局頁
  function resume() {
    const { path, caseId, face } = state.daily;
    if (isDone(state.daily)) {
      state.nineResult = { caseId, path: [...path], face };
      showNineEnding(false);
      return true;
    }
    if (path.length) {
      state.ninePath = [...path];
      state.currentNodeId = "step2";
    }
    return false;
  }

  function paintPlay() {
    dom.backHomeBtn.textContent = "先離開，等一下再猜";
  }

  function savePath(path) {
    const { date, caseId, face } = state.daily;
    state.daily.path = [...path];
    records[date] = { caseId, face, path: [...path] };
    save();
  }

  // 只報幾步，不說哪一步，也不寫案子內容
  function shareText() {
    const { date, caseId, face, path } = state.daily;
    const nine = NINE_CASES[caseId];
    const days = streak(date);
    let score;
    if (face === "upright") {
      const end = nine.endings[path[0]][path[1]];
      score = `我${end && end.alive ? "" : "沒有"}${uprightGoal(caseId).name}`;
    } else {
      const hits = path.filter((p, i) => p === nine.truth[i]).length;
      score = `當年那兩步，我猜中 ${hits} 步 ${"◆".repeat(hits)}${"◇".repeat(2 - hits)}`;
    }
    return [
      `達爾文牌冊　每日一牌 ${Number(date.slice(5, 7))}/${Number(date.slice(8))}`,
      `${viewCase(getCaseById(caseId)).tarot.name}・${face === "upright" ? "正位" : "逆位"}`,
      score,
      ...(days > 1 ? [`連續 ${days} 天`] : []),
      DarwinShareCard.SHARE_URL,
    ].join("\n");
  }

  function paintEnding() {
    const { date } = state.daily;
    dom.endingIdLabel.textContent = `每日一牌 ${Number(date.slice(5, 7))}/${Number(date.slice(8))}　${viewCase(getCaseById(state.daily.caseId)).tarot.name}`;
    shareBtn.textContent = "分享今天的成績";
  }

  async function share() {
    SoundFX.playClick();
    const text = shareText();
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      shareBtn.textContent = "複製好了，貼給朋友";
    } catch {
      window.prompt("複製這段文字", text);
    }
  }

  btn.addEventListener("click", () => {
    SoundFX.playCardFlip();
    enter();
  });
  shareBtn.addEventListener("click", share);

  return { available, cardFor, enter, leave, paint, paintEnding, paintPlay, resume, savePath, shareText, streak };
})();
